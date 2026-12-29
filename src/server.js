// Zero-dependency HTTP server: chat UI + JSON chat API.
// On a Fly.io Sprite, register this as the `http` service (see README).

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { createSession, handleMessage } from './agent.js';
import { fileLeadAsIssue, connectorConfig } from './github.js';

const here = dirname(fileURLToPath(import.meta.url));
const indexHtml = await readFile(join(here, '..', 'public', 'index.html'), 'utf8');

const sessions = new Map();
const SESSION_TTL_MS = 30 * 60 * 1000;
const localLeads = [];

function getSession(id) {
  const now = Date.now();
  for (const [key, entry] of sessions) {
    if (now - entry.touched > SESSION_TTL_MS) sessions.delete(key);
  }
  if (id && sessions.has(id)) {
    const entry = sessions.get(id);
    entry.touched = now;
    return { id, session: entry.session };
  }
  const newId = randomUUID();
  const session = createSession();
  sessions.set(newId, { session, touched: now });
  return { id: newId, session };
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(body),
  });
  res.end(body);
}

async function readJsonBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 16 * 1024) throw new Error('body_too_large');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

export function createAppServer({ env = process.env, fetchImpl = fetch } = {}) {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');

      if (req.method === 'GET' && url.pathname === '/') {
        res.writeHead(200, {
          'content-type': 'text/html; charset=utf-8',
          'content-length': Buffer.byteLength(indexHtml),
        });
        res.end(indexHtml);
        return;
      }

      if (req.method === 'GET' && url.pathname === '/health') {
        const cfg = connectorConfig(env);
        sendJson(res, 200, {
          ok: true,
          service: 'vera-wholesale-agent',
          githubConnectorConfigured: Boolean((cfg.connectorUrl || cfg.token) && cfg.repo),
          leadsCaptured: localLeads.length,
        });
        return;
      }

      if (req.method === 'POST' && url.pathname === '/api/chat') {
        const body = await readJsonBody(req);
        const message = typeof body.message === 'string' ? body.message : '';
        const { id, session } = getSession(body.sessionId);
        const result = await handleMessage(session, message, async (lead) => {
          const status = await fileLeadAsIssue(lead, { env, fetchImpl });
          if (!status.filed) localLeads.push(lead);
          return status;
        });
        sendJson(res, 200, {
          sessionId: id,
          reply: result.reply,
          language: session.language,
          lead: result.lead ?? null,
          leadStatus: result.leadStatus ?? null,
        });
        return;
      }

      sendJson(res, 404, { error: 'not_found' });
    } catch (err) {
      sendJson(res, err.message === 'body_too_large' ? 413 : 400, { error: 'bad_request' });
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 8080);
  createAppServer().listen(port, () => {
    console.log(`vera-wholesale-agent listening on :${port}`);
  });
}

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileLeadAsIssue, leadIssueTitle, leadIssueBody } from '../src/github.js';

const lead = {
  name: 'Adaeze', location: 'Lagos, Nigeria', whatsapp: '+2348012345678',
  category: 'kids', quantity: 500, hasForwarder: false,
  language: 'en', capturedAt: '2026-12-29T14:00:00.000Z',
};

test('issue title/body carry the structured lead', () => {
  assert.match(leadIssueTitle(lead), /Adaeze — kids x500/);
  assert.match(leadIssueBody(lead), /\+2348012345678/);
  assert.match(leadIssueBody(lead), /may need help finding one/);
});

test('unconfigured connector degrades gracefully to local', async () => {
  const r = await fileLeadAsIssue(lead, { env: {}, fetchImpl: async () => { throw new Error('must not fetch'); } });
  assert.deepEqual([r.filed, r.via, r.reason], [false, 'local', 'connector_not_configured']);
});

test('sprites connector URL is used without any GitHub token', async () => {
  let seen;
  const fetchImpl = async (url, opts) => {
    seen = { url, opts };
    return { ok: true, status: 201, json: async () => ({ html_url: 'https://github.com/vera/leads/issues/7' }) };
  };
  const r = await fileLeadAsIssue(lead, {
    env: { GITHUB_CONNECTOR_URL: 'https://connector.example/gh/', GITHUB_REPO: 'vera/leads' },
    fetchImpl,
  });
  assert.equal(r.filed, true);
  assert.equal(r.via, 'sprites_github_connector');
  assert.equal(seen.url, 'https://connector.example/gh/repos/vera/leads/issues');
  assert.equal(seen.opts.headers.authorization, undefined);
  assert.match(JSON.parse(seen.opts.body).title, /\[Lead\]/);
});

test('connector failure falls back to local instead of throwing', async () => {
  const r = await fileLeadAsIssue(lead, {
    env: { GITHUB_CONNECTOR_URL: 'https://connector.example', GITHUB_REPO: 'vera/leads' },
    fetchImpl: async () => ({ ok: false, status: 502, json: async () => ({}) }),
  });
  assert.deepEqual([r.filed, r.via], [false, 'local']);
});

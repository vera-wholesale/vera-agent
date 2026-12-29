import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createAppServer } from '../src/server.js';

let server;
let base;

before(async () => {
  server = createAppServer({ env: {} });
  await new Promise((resolve) => server.listen(0, resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

test('GET / serves the chat UI and /health reports connector state', async () => {
  const home = await fetch(`${base}/`);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /Vera Wholesale Assistant/);

  const health = await (await fetch(`${base}/health`)).json();
  assert.equal(health.ok, true);
  assert.equal(health.githubConnectorConfigured, false);
});

test('POST /api/chat keeps session state across turns', async () => {
  const post = async (body) => (await fetch(`${base}/api/chat`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })).json();

  const first = await post({ message: 'Kids clothes, 500 pcs to Lagos — price?' });
  assert.ok(first.sessionId);
  assert.match(first.reply, /5 cartons/);

  const second = await post({ sessionId: first.sessionId, message: 'Adaeze' });
  assert.match(second.reply, /country and city/i);
});

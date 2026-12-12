/**
 * @fileoverview Tests for Render production SPA serving, React Router refresh fallback,
 * HTTP security headers, and ADMIN_API_KEY protection on DELETE/reset/settings routes.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');

const { initializeDatabase } = require('../src/database/schema');
const { closeDb } = require('../src/database/db');
const { createApp } = require('../src/app');

test('Render Readiness: Security headers, Admin key guard (DELETE/reset/settings), and SPA fallback', async () => {
  const prevAdminKey = process.env.ADMIN_API_KEY;
  const prevNodeEnv = process.env.NODE_ENV;
  const tempDist = fs.mkdtempSync(path.join(os.tmpdir(), 'aquatrack-dist-'));

  fs.writeFileSync(
    path.join(tempDist, 'index.html'),
    '<!doctype html><html><body><div id="root">AquaTrack SPA</div></body></html>',
    'utf8'
  );

  closeDb();
  initializeDatabase(':memory:');

  const app = createApp({ clientDistDir: tempDist });
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    // 1. Security headers + health flag
    process.env.ADMIN_API_KEY = 'render-secret-123';
    process.env.NODE_ENV = 'production';

    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(healthRes.headers.get('x-frame-options'), 'SAMEORIGIN');
    assert.equal(healthRes.headers.get('x-powered-by'), null);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.data.adminProtectionEnabled, true);

    // 2. Protected routes reject missing or invalid x-admin-key
    const unauthSettings = await fetch(`${baseUrl}/api/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ daily_limit: 400 }),
    });
    assert.equal(unauthSettings.status, 401);

    const wrongReset = await fetch(`${baseUrl}/api/simulation/reset`, {
      method: 'POST',
      headers: { 'x-admin-key': 'wrong-key' },
    });
    assert.equal(wrongReset.status, 403);

    const unauthDelete = await fetch(`${baseUrl}/api/usage/1`, { method: 'DELETE' });
    assert.equal(unauthDelete.status, 401);

    // 3. Valid x-admin-key authorizes reset, settings, and delete
    const okReset = await fetch(`${baseUrl}/api/simulation/reset`, {
      method: 'POST',
      headers: { 'x-admin-key': 'render-secret-123' },
    });
    assert.equal(okReset.status, 200);

    const okSettings = await fetch(`${baseUrl}/api/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-key': 'render-secret-123',
      },
      body: JSON.stringify({ daily_limit: 450 }),
    });
    assert.equal(okSettings.status, 200);

    // 4. Production fail-closed if ADMIN_API_KEY is missing
    process.env.ADMIN_API_KEY = '';
    const failClosed = await fetch(`${baseUrl}/api/simulation/reset`, { method: 'POST' });
    assert.equal(failClosed.status, 503);

    // 5. SPA static serving & React Router refresh fallback vs /api 404 JSON
    const rootRes = await fetch(`${baseUrl}/`);
    assert.equal(rootRes.status, 200);
    assert.match(await rootRes.text(), /AquaTrack SPA/);

    const deepRouteRes = await fetch(`${baseUrl}/monitoring`);
    assert.equal(deepRouteRes.status, 200);
    assert.match(await deepRouteRes.text(), /AquaTrack SPA/);

    const apiMissing = await fetch(`${baseUrl}/api/nonexistent-endpoint`);
    assert.equal(apiMissing.status, 404);
    const apiMissingJson = await apiMissing.json();
    assert.equal(apiMissingJson.success, false);
  } finally {
    if (prevAdminKey === undefined) delete process.env.ADMIN_API_KEY;
    else process.env.ADMIN_API_KEY = prevAdminKey;
    if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prevNodeEnv;

    await new Promise((resolve) => {
      server.closeAllConnections?.();
      server.close(resolve);
    });
    closeDb();
    fs.rmSync(tempDist, { recursive: true, force: true });
  }
});

/**
 * @fileoverview Integration tests for AquaTrack server startup, Health API, Dashboard API,
 * SQLite persistence across restarts, and centralized error handling.
 * Owner: Member 1 — THARUN M (Team Leader)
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

function createTempDbPath() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'aquatrack-int-'));
  return { dir, dbPath: path.join(dir, 'test.db') };
}

test('Member 1 Integration: Server startup, health, dashboard, 404 handling, and SQLite persistence after restart', async () => {
  const { dir, dbPath } = createTempDbPath();

  try {
    initializeDatabase(dbPath);
    const app = createApp();
    const server = http.createServer(app);

    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const port = server.address().port;
    const baseUrl = `http://127.0.0.1:${port}`;

    // 1. Health check
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.success, true);
    assert.equal(healthJson.data.status, 'ok');
    assert.equal(healthJson.data.database, 'connected');

    // 2. Dashboard aggregation
    const dashRes = await fetch(`${baseUrl}/api/dashboard`);
    assert.equal(dashRes.status, 200);
    const dashJson = await dashRes.json();
    assert.equal(dashJson.success, true);
    assert.equal(typeof dashJson.data.todayConsumption, 'number');
    assert.equal(typeof dashJson.data.weeklyConsumption, 'number');
    assert.equal(typeof dashJson.data.tankCapacity, 'number');
    assert.equal(Array.isArray(dashJson.data.weeklyChart), true);
    assert.equal(dashJson.data.weeklyChart.length, 7);

    // 3. Unknown route returns 404 JSON error
    const notFoundRes = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(notFoundRes.status, 404);
    const notFoundJson = await notFoundRes.json();
    assert.equal(notFoundJson.success, false);

    // 4. Create record, close server & DB, reopen and verify persistence across restart
    const createRes = await fetch(`${baseUrl}/api/usage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Persistence Verification Record',
        category: 'Kitchen',
        amount_litres: 42.5,
      }),
    });
    assert.equal(createRes.status, 201);

    await new Promise((resolve) => {
      server.closeAllConnections?.();
      server.close(resolve);
    });
    closeDb();

    // Simulated restart with same SQLite file
    initializeDatabase(dbPath);
    const app2 = createApp();
    const server2 = http.createServer(app2);
    await new Promise((resolve) => server2.listen(0, '127.0.0.1', resolve));
    const port2 = server2.address().port;

    const listRes = await fetch(`http://127.0.0.1:${port2}/api/usage?search=Persistence`);
    assert.equal(listRes.status, 200);
    const listJson = await listRes.json();
    assert.equal(listJson.data.records.length, 1);
    assert.equal(listJson.data.records[0].amount_litres, 42.5);

    await new Promise((resolve) => {
      server2.closeAllConnections?.();
      server2.close(resolve);
    });
    closeDb();
  } finally {
    closeDb();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

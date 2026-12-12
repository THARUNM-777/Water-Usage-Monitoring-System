/**
 * @fileoverview Tests for Settings persistence/validation and Alert generation, filtering, and read state.
 * Owner: Member 5 — Alerts and Settings Developer
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const { initializeDatabase } = require('../src/database/schema');
const { closeDb, runStatement } = require('../src/database/db');
const { createApp } = require('../src/app');
const { evaluateSensorAlerts } = require('../src/services/alertService');

test('Member 5: Settings persistence, daily usage alert, low tank alert, leak alert, and mark-as-read', async () => {
  closeDb();
  initializeDatabase(':memory:');
  runStatement('DELETE FROM alerts');
  runStatement('DELETE FROM usage_records');

  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    // 1. Update settings and verify persistence
    const putRes = await fetch(`${baseUrl}/api/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        daily_limit: 200,
        tank_capacity: 1000,
        low_water_threshold: 25,
        high_flow_threshold: 20,
        simulation_interval_ms: 1500,
        theme: 'dark',
      }),
    });
    assert.equal(putRes.status, 200);
    const updated = (await putRes.json()).data;
    assert.equal(updated.daily_limit, 200);
    assert.equal(updated.theme, 'dark');

    // Invalid theme rejected with 400
    const badSettings = await fetch(`${baseUrl}/api/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ theme: 'neon' }),
    });
    assert.equal(badSettings.status, 400);

    // 2. Daily consumption limit alert triggered on POST /api/usage
    const usageRes = await fetch(`${baseUrl}/api/usage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Large Tanker Fill',
        category: 'Garden',
        amount_litres: 250,
      }),
    });
    assert.equal(usageRes.status, 201);
    const usageJson = await usageRes.json();
    assert.equal(usageJson.triggeredAlert.type, 'daily_limit');

    // 3. Low tank, high flow, and continuous flow leakage alerts
    const sensorAlerts = evaluateSensorAlerts(
      {
        flow_rate_lpm: 24,
        tank_percentage: 15,
        tank_level_litres: 150,
        continuous_flow_seconds: 25,
        is_simulated: true,
      },
      { cooldownMs: 0 }
    );
    const types = sensorAlerts.map((a) => a.type);
    assert.equal(types.includes('low_tank'), true);
    assert.equal(types.includes('high_flow'), true);
    assert.equal(types.includes('possible_leak'), true);

    // 4. Filter alerts and mark one as read
    const alertsRes = await fetch(`${baseUrl}/api/alerts?type=low_tank&status=unread`);
    assert.equal(alertsRes.status, 200);
    const alertsData = (await alertsRes.json()).data;
    assert.equal(alertsData.alerts.length, 1);

    const lowAlertId = alertsData.alerts[0].id;
    const readRes = await fetch(`${baseUrl}/api/alerts/${lowAlertId}/read`, { method: 'PATCH' });
    assert.equal(readRes.status, 200);
    assert.equal((await readRes.json()).data.is_read, 1);
  } finally {
    await new Promise((resolve) => {
      server.closeAllConnections?.();
      server.close(resolve);
    });
    closeDb();
  }
});

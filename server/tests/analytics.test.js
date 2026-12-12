/**
 * @fileoverview Tests for Analytics aggregations (daily, weekly, monthly, categories) and CSV export.
 * Owner: Member 4 — Analytics Developer
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const { initializeDatabase } = require('../src/database/schema');
const { closeDb, runStatement } = require('../src/database/db');
const { createApp } = require('../src/app');

test('Member 4: Analytics calculations from SQLite records and CSV export escaping', async () => {
  closeDb();
  initializeDatabase(':memory:');
  runStatement('DELETE FROM usage_records');

  const today = new Date().toISOString().slice(0, 10);
  const yesterdayDate = new Date();
  yesterdayDate.setUTCDate(yesterdayDate.getUTCDate() - 1);
  const yesterday = yesterdayDate.toISOString().slice(0, 10);

  runStatement(
    `INSERT INTO usage_records (title, category, amount_litres, recorded_at, notes, source)
     VALUES (?, ?, ?, ?, ?, ?)`,
    ['Day 1 Kitchen, "Special"', 'Kitchen', 100, `${today}T09:00:00.000Z`, 'Note, A', 'manual']
  );
  runStatement(
    `INSERT INTO usage_records (title, category, amount_litres, recorded_at, notes, source)
     VALUES (?, ?, ?, ?, ?, ?)`,
    ['Day 1 Bath', 'Bathroom', 200, `${today}T10:00:00.000Z`, '', 'manual']
  );
  runStatement(
    `INSERT INTO usage_records (title, category, amount_litres, recorded_at, notes, source)
     VALUES (?, ?, ?, ?, ?, ?)`,
    ['Day 2 Garden', 'Garden', 50, `${yesterday}T11:00:00.000Z`, '', 'manual']
  );

  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    // Daily analytics over 7 days
    const dailyRes = await fetch(`${baseUrl}/api/analytics/daily?days=7`);
    assert.equal(dailyRes.status, 200);
    const daily = (await dailyRes.json()).data;
    assert.equal(daily.summary.totalLitres, 350);
    assert.equal(daily.summary.averageDailyLitres, 50);
    assert.equal(daily.summary.highestDay.date, today);
    assert.equal(daily.summary.highestDay.totalLitres, 300);

    // Weekly & Monthly endpoints
    const weeklyRes = await fetch(`${baseUrl}/api/analytics/weekly?weeks=4`);
    assert.equal(weeklyRes.status, 200);
    assert.equal((await weeklyRes.json()).data.summary.totalLitres, 350);

    const monthlyRes = await fetch(`${baseUrl}/api/analytics/monthly?months=3`);
    assert.equal(monthlyRes.status, 200);
    assert.equal((await monthlyRes.json()).data.summary.totalLitres, 350);

    // Category breakdown
    const catRes = await fetch(`${baseUrl}/api/analytics/categories`);
    assert.equal(catRes.status, 200);
    const catData = (await catRes.json()).data;
    assert.equal(catData.totalLitres, 350);
    const bathroom = catData.categories.find((c) => c.category === 'Bathroom');
    assert.equal(bathroom.totalLitres, 200);

    // CSV export
    const csvRes = await fetch(`${baseUrl}/api/analytics/export`);
    assert.equal(csvRes.status, 200);
    assert.match(csvRes.headers.get('content-type'), /text\/csv/);
    const csvBody = await csvRes.text();
    assert.match(csvBody, /^ID,Title,Category,Amount \(Litres\),Recorded At,Source,Notes/);
    assert.match(csvBody, /"Day 1 Kitchen, ""Special"""/);
  } finally {
    await new Promise((resolve) => {
      server.closeAllConnections?.();
      server.close(resolve);
    });
    closeDb();
  }
});

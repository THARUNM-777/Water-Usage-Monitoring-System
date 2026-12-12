/**
 * @fileoverview Dashboard aggregation service combining usage, sensor, alert, and settings data.
 * Owner: Member 1 — THARUN M (Team Leader)
 */
const { queryAll, queryOne } = require('../database/db');

/**
 * Return YYYY-MM-DD string shifted by offset days in UTC.
 * @param {number} daysOffset
 * @returns {string}
 */
function getDateKey(daysOffset = 0) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysOffset);
  return d.toISOString().slice(0, 10);
}

/**
 * Format YYYY-MM-DD into short weekday label (e.g., "Mon").
 * @param {string} dateStr
 * @returns {string}
 */
function formatShortDay(dateStr) {
  const d = new Date(`${dateStr}T00:00:00.000Z`);
  return d.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
}

/**
 * Aggregate metrics for the main Dashboard page.
 * @param {{ isRunning?: boolean }} [simulationState]
 */
function getDashboardSummary(simulationState = {}) {
  const settings = queryOne('SELECT * FROM settings WHERE id = 1') || {
    daily_limit: 500,
    tank_capacity: 2000,
    low_water_threshold: 20,
    high_flow_threshold: 25,
    simulation_interval_ms: 2000,
    theme: 'light',
  };

  const todayKey = getDateKey(0);
  const weekStartKey = getDateKey(-6);

  const todayRow = queryOne(
    `SELECT COALESCE(SUM(amount_litres), 0) AS total
     FROM usage_records
     WHERE substr(recorded_at, 1, 10) = ?`,
    [todayKey]
  );

  const weeklyRow = queryOne(
    `SELECT COALESCE(SUM(amount_litres), 0) AS total
     FROM usage_records
     WHERE substr(recorded_at, 1, 10) >= ? AND substr(recorded_at, 1, 10) <= ?`,
    [weekStartKey, todayKey]
  );

  const dailyBuckets = queryAll(
    `SELECT substr(recorded_at, 1, 10) AS day, COALESCE(SUM(amount_litres), 0) AS total
     FROM usage_records
     WHERE substr(recorded_at, 1, 10) >= ? AND substr(recorded_at, 1, 10) <= ?
     GROUP BY substr(recorded_at, 1, 10)
     ORDER BY day ASC`,
    [weekStartKey, todayKey]
  );

  const bucketMap = new Map(dailyBuckets.map((row) => [row.day, Number(row.total)]));
  const weeklyChart = [];
  for (let offset = -6; offset <= 0; offset += 1) {
    const key = getDateKey(offset);
    weeklyChart.push({
      date: key,
      label: formatShortDay(key),
      litres: Math.round((bucketMap.get(key) || 0) * 100) / 100,
    });
  }

  const latestSensor = queryOne(
    `SELECT * FROM sensor_readings ORDER BY id DESC LIMIT 1`
  );

  const tankCapacity = Number(settings.tank_capacity);
  const remainingWater = latestSensor
    ? Math.min(tankCapacity, Math.max(0, Number(latestSensor.tank_level_litres)))
    : tankCapacity;
  const tankPercentage = tankCapacity > 0
    ? Math.round((remainingWater / tankCapacity) * 1000) / 10
    : 0;

  const recentUsage = queryAll(
    `SELECT id, title, category, amount_litres, recorded_at, notes, source
     FROM usage_records
     ORDER BY recorded_at DESC, id DESC
     LIMIT 5`
  );

  const currentAlerts = queryAll(
    `SELECT id, type, severity, title, message, metric_value, threshold_value, is_read, is_simulated, created_at
     FROM alerts
     ORDER BY is_read ASC, id DESC
     LIMIT 5`
  );

  const unreadRow = queryOne(`SELECT COUNT(*) AS count FROM alerts WHERE is_read = 0`);

  return {
    todayConsumption: Math.round(Number(todayRow?.total || 0) * 100) / 100,
    weeklyConsumption: Math.round(Number(weeklyRow?.total || 0) * 100) / 100,
    tankCapacity,
    remainingWater: Math.round(remainingWater * 100) / 100,
    tankPercentage,
    flowRate: latestSensor ? Math.round(Number(latestSensor.flow_rate_lpm) * 100) / 100 : 0,
    dailyTarget: Number(settings.daily_limit),
    lowWaterThreshold: Number(settings.low_water_threshold),
    highFlowThreshold: Number(settings.high_flow_threshold),
    isSimulated: latestSensor ? Boolean(latestSensor.is_simulated) : true,
    simulationRunning: Boolean(simulationState.isRunning),
    recentUsage,
    weeklyChart,
    currentAlerts,
    unreadAlertsCount: Number(unreadRow?.count || 0),
    generatedAt: new Date().toISOString(),
  };
}

module.exports = {
  getDashboardSummary,
};

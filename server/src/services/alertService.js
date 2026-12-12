/**
 * @fileoverview Alert detection, cooldown deduplication, history filtering, and read-state service.
 * Owner: Member 5 — Alerts and Settings Developer
 */
const { queryAll, queryOne, runStatement } = require('../database/db');
const { AppError } = require('../middleware/errorHandler');
const { getSettings } = require('./settingsService');

const ALERT_TYPES = ['daily_limit', 'low_tank', 'high_flow', 'possible_leak'];
const ALERT_SEVERITIES = ['info', 'warning', 'critical'];

// Minimum cooldown (in ms) before emitting another identical alert type to avoid alert spam
const DEFAULT_COOLDOWN_MS = 60 * 1000;

/**
 * Create an alert if no identical unread/recent alert was created within cooldownMs.
 * @param {object} alertInput
 * @param {number} [cooldownMs]
 * @returns {Record<string, any> | null}
 */
function createAlertWithCooldown(alertInput, cooldownMs = DEFAULT_COOLDOWN_MS) {
  const {
    type,
    severity,
    title,
    message,
    metric_value = null,
    threshold_value = null,
    is_simulated = 0,
  } = alertInput;

  if (!ALERT_TYPES.includes(type)) {
    throw new AppError(`Invalid alert type: ${type}`, 400);
  }
  if (!ALERT_SEVERITIES.includes(severity)) {
    throw new AppError(`Invalid alert severity: ${severity}`, 400);
  }

  if (cooldownMs > 0) {
    const latestSameType = queryOne(
      `SELECT id, created_at, is_read FROM alerts WHERE type = ? ORDER BY id DESC LIMIT 1`,
      [type]
    );
    if (latestSameType && latestSameType.created_at) {
      const ageMs = Date.now() - new Date(latestSameType.created_at).getTime();
      if (Number.isFinite(ageMs) && ageMs < cooldownMs) {
        return null;
      }
    }
  }

  const nowIso = new Date().toISOString();
  const result = runStatement(
    `INSERT INTO alerts (type, severity, title, message, metric_value, threshold_value, is_read, is_simulated, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)`,
    [type, severity, title, message, metric_value, threshold_value, is_simulated ? 1 : 0, nowIso]
  );

  return queryOne('SELECT * FROM alerts WHERE id = ?', [Number(result.lastInsertRowid)]);
}

/**
 * Evaluate today's total usage against configured daily_limit.
 * @param {{ cooldownMs?: number }} [options]
 * @returns {Record<string, any> | null}
 */
function checkDailyUsageAlert(options = {}) {
  const settings = getSettings();
  const todayKey = new Date().toISOString().slice(0, 10);
  const row = queryOne(
    `SELECT COALESCE(SUM(amount_litres), 0) AS total
     FROM usage_records
     WHERE substr(recorded_at, 1, 10) = ?`,
    [todayKey]
  );

  const totalToday = Math.round(Number(row?.total || 0) * 100) / 100;
  const limit = Number(settings.daily_limit);

  if (totalToday >= limit) {
    return createAlertWithCooldown(
      {
        type: 'daily_limit',
        severity: totalToday >= limit * 1.2 ? 'critical' : 'warning',
        title: 'Daily Consumption Limit Exceeded',
        message: `Today's water usage (${totalToday} L) has reached or exceeded your daily limit of ${limit} L.`,
        metric_value: totalToday,
        threshold_value: limit,
        is_simulated: 0,
      },
      options.cooldownMs ?? DEFAULT_COOLDOWN_MS
    );
  }

  return null;
}

/**
 * Evaluate simulated or hardware sensor metrics for low tank level, high flow, and continuous flow leakage.
 * @param {{ flow_rate_lpm: number, tank_percentage: number, tank_level_litres: number, continuous_flow_seconds?: number, is_simulated?: boolean }} reading
 * @param {{ cooldownMs?: number }} [options]
 * @returns {Array<Record<string, any>>}
 */
function evaluateSensorAlerts(reading, options = {}) {
  const settings = getSettings();
  const cooldownMs = options.cooldownMs ?? DEFAULT_COOLDOWN_MS;
  const created = [];
  const isSimulatedFlag = reading.is_simulated !== false ? 1 : 0;

  if (reading.tank_percentage <= Number(settings.low_water_threshold)) {
    const alert = createAlertWithCooldown(
      {
        type: 'low_tank',
        severity: reading.tank_percentage <= 10 ? 'critical' : 'warning',
        title: 'Low Tank Water Level',
        message: `Tank level dropped to ${reading.tank_percentage.toFixed(1)}% (${reading.tank_level_litres.toFixed(1)} L), below the ${settings.low_water_threshold}% threshold.`,
        metric_value: Number(reading.tank_percentage.toFixed(2)),
        threshold_value: Number(settings.low_water_threshold),
        is_simulated: isSimulatedFlag,
      },
      cooldownMs
    );
    if (alert) created.push(alert);
  }

  if (reading.flow_rate_lpm >= Number(settings.high_flow_threshold)) {
    const alert = createAlertWithCooldown(
      {
        type: 'high_flow',
        severity: 'warning',
        title: 'High Water Flow Detected',
        message: `Current flow rate (${reading.flow_rate_lpm.toFixed(1)} L/min) exceeded threshold (${settings.high_flow_threshold} L/min).`,
        metric_value: Number(reading.flow_rate_lpm.toFixed(2)),
        threshold_value: Number(settings.high_flow_threshold),
        is_simulated: isSimulatedFlag,
      },
      cooldownMs
    );
    if (alert) created.push(alert);
  }

  // Detect simulated possible leakage: steady continuous flow (> 0.5 L/min) for >= 20s without stopping
  if (
    reading.continuous_flow_seconds !== undefined &&
    reading.continuous_flow_seconds >= 20 &&
    reading.flow_rate_lpm >= 0.5
  ) {
    const alert = createAlertWithCooldown(
      {
        type: 'possible_leak',
        severity: 'critical',
        title: 'Simulated Possible Leakage Alert',
        message: `Continuous water flow (${reading.flow_rate_lpm.toFixed(1)} L/min) sustained for ${Math.round(reading.continuous_flow_seconds)}s. Inspect valves or simulated fixture.`,
        metric_value: Number(reading.continuous_flow_seconds.toFixed(1)),
        threshold_value: 20,
        is_simulated: isSimulatedFlag,
      },
      cooldownMs
    );
    if (alert) created.push(alert);
  }

  return created;
}

/**
 * Query alerts with optional filters (type, status: read/unread, severity).
 * @param {{ type?: string, status?: string, severity?: string }} [filters]
 */
function listAlerts(filters = {}) {
  const conditions = [];
  const params = [];

  if (filters.type && filters.type !== 'all') {
    if (!ALERT_TYPES.includes(filters.type)) {
      throw new AppError(`Invalid alert type filter: ${filters.type}`, 400);
    }
    conditions.push('type = ?');
    params.push(filters.type);
  }

  if (filters.severity && filters.severity !== 'all') {
    if (!ALERT_SEVERITIES.includes(filters.severity)) {
      throw new AppError(`Invalid severity filter: ${filters.severity}`, 400);
    }
    conditions.push('severity = ?');
    params.push(filters.severity);
  }

  if (filters.status === 'unread') {
    conditions.push('is_read = 0');
  } else if (filters.status === 'read') {
    conditions.push('is_read = 1');
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const alerts = queryAll(
    `SELECT * FROM alerts ${whereClause} ORDER BY is_read ASC, id DESC`,
    params
  );

  const unreadRow = queryOne('SELECT COUNT(*) AS count FROM alerts WHERE is_read = 0');
  return {
    alerts,
    unreadCount: Number(unreadRow?.count || 0),
  };
}

/**
 * Mark a specific alert as read.
 * @param {number} id
 */
function markAlertAsRead(id) {
  const existing = queryOne('SELECT * FROM alerts WHERE id = ?', [id]);
  if (!existing) {
    throw new AppError(`Alert with ID ${id} not found`, 404);
  }

  runStatement('UPDATE alerts SET is_read = 1 WHERE id = ?', [id]);
  return queryOne('SELECT * FROM alerts WHERE id = ?', [id]);
}

module.exports = {
  ALERT_TYPES,
  ALERT_SEVERITIES,
  createAlertWithCooldown,
  checkDailyUsageAlert,
  evaluateSensorAlerts,
  listAlerts,
  markAlertAsRead,
};

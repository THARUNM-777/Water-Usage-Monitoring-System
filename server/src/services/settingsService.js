/**
 * @fileoverview Monitoring settings persistence service (SQLite-backed).
 * Owner: Member 5 — Alerts and Settings Developer
 */
const { queryOne, runStatement } = require('../database/db');
const { AppError } = require('../middleware/errorHandler');
const { validateNumber } = require('../middleware/validateRequest');

const ALLOWED_THEMES = ['light', 'dark'];

/**
 * Retrieve the single active configuration record.
 */
function getSettings() {
  const row = queryOne('SELECT * FROM settings WHERE id = 1');
  if (!row) {
    throw new AppError('Settings record not initialized', 500);
  }
  return row;
}

/**
 * Validate and update monitoring settings in SQLite.
 * @param {Record<string, any>} payload
 */
function updateSettings(payload) {
  if (!payload || typeof payload !== 'object') {
    throw new AppError('Request body must be a JSON object', 400);
  }

  const current = getSettings();

  const dailyLimit =
    payload.daily_limit !== undefined
      ? validateNumber(payload.daily_limit, 'daily_limit', { min: 10, max: 100000 })
      : current.daily_limit;

  const tankCapacity =
    payload.tank_capacity !== undefined
      ? validateNumber(payload.tank_capacity, 'tank_capacity', { min: 50, max: 1000000 })
      : current.tank_capacity;

  const lowWaterThreshold =
    payload.low_water_threshold !== undefined
      ? validateNumber(payload.low_water_threshold, 'low_water_threshold', { min: 1, max: 95 })
      : current.low_water_threshold;

  const highFlowThreshold =
    payload.high_flow_threshold !== undefined
      ? validateNumber(payload.high_flow_threshold, 'high_flow_threshold', { min: 1, max: 500 })
      : current.high_flow_threshold;

  const simulationIntervalMs =
    payload.simulation_interval_ms !== undefined
      ? Math.round(
          validateNumber(payload.simulation_interval_ms, 'simulation_interval_ms', {
            min: 500,
            max: 60000,
          })
        )
      : current.simulation_interval_ms;

  let theme = current.theme;
  if (payload.theme !== undefined) {
    if (!ALLOWED_THEMES.includes(payload.theme)) {
      throw new AppError("theme must be 'light' or 'dark'", 400);
    }
    theme = payload.theme;
  }

  runStatement(
    `UPDATE settings
     SET daily_limit = ?,
         tank_capacity = ?,
         low_water_threshold = ?,
         high_flow_threshold = ?,
         simulation_interval_ms = ?,
         theme = ?,
         updated_at = ?
     WHERE id = 1`,
    [
      dailyLimit,
      tankCapacity,
      lowWaterThreshold,
      highFlowThreshold,
      simulationIntervalMs,
      theme,
      new Date().toISOString(),
    ]
  );

  return getSettings();
}

module.exports = {
  getSettings,
  updateSettings,
};

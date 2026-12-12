/**
 * @fileoverview SQLite schema definition, initialization, and realistic initial seeding.
 * Owner: Member 1 — THARUN M (Team Leader)
 */
const { getDb, queryOne, runStatement } = require('./db');

const SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    daily_limit REAL NOT NULL DEFAULT 500 CHECK (daily_limit > 0),
    tank_capacity REAL NOT NULL DEFAULT 2000 CHECK (tank_capacity > 0),
    low_water_threshold REAL NOT NULL DEFAULT 20 CHECK (low_water_threshold >= 1 AND low_water_threshold <= 95),
    high_flow_threshold REAL NOT NULL DEFAULT 25 CHECK (high_flow_threshold > 0),
    simulation_interval_ms INTEGER NOT NULL DEFAULT 2000 CHECK (simulation_interval_ms >= 500 AND simulation_interval_ms <= 60000),
    theme TEXT NOT NULL DEFAULT 'light' CHECK (theme IN ('light', 'dark')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS usage_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('Kitchen', 'Bathroom', 'Garden', 'Washing', 'Other')),
    amount_litres REAL NOT NULL CHECK (amount_litres > 0),
    recorded_at TEXT NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL DEFAULT 'manual' CHECK (source IN ('manual', 'simulated', 'esp32')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_usage_recorded_at ON usage_records(recorded_at);
  CREATE INDEX IF NOT EXISTS idx_usage_category ON usage_records(category);

  CREATE TABLE IF NOT EXISTS sensor_readings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    flow_rate_lpm REAL NOT NULL CHECK (flow_rate_lpm >= 0),
    tank_level_litres REAL NOT NULL CHECK (tank_level_litres >= 0),
    tank_percentage REAL NOT NULL CHECK (tank_percentage >= 0 AND tank_percentage <= 100),
    delta_consumption_litres REAL NOT NULL DEFAULT 0 CHECK (delta_consumption_litres >= 0),
    cumulative_consumption_litres REAL NOT NULL DEFAULT 0 CHECK (cumulative_consumption_litres >= 0),
    is_simulated INTEGER NOT NULL DEFAULT 1 CHECK (is_simulated IN (0, 1)),
    device_id TEXT NOT NULL DEFAULT 'SIM-ESP32-01',
    recorded_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_sensor_recorded_at ON sensor_readings(recorded_at);

  CREATE TABLE IF NOT EXISTS alerts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL CHECK (type IN ('daily_limit', 'low_tank', 'high_flow', 'possible_leak')),
    severity TEXT NOT NULL CHECK (severity IN ('info', 'warning', 'critical')),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    metric_value REAL,
    threshold_value REAL,
    is_read INTEGER NOT NULL DEFAULT 0 CHECK (is_read IN (0, 1)),
    is_simulated INTEGER NOT NULL DEFAULT 0 CHECK (is_simulated IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_alerts_created_at ON alerts(created_at);
  CREATE INDEX IF NOT EXISTS idx_alerts_is_read ON alerts(is_read);
`;

/**
 * Format a Date as YYYY-MM-DDTHH:MM:SS.000Z shifted by daysOffset from today.
 * @param {number} daysOffset
 * @param {number} hour
 * @param {number} minute
 * @returns {string}
 */
function buildIsoOffset(daysOffset, hour, minute = 0) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysOffset);
  d.setUTCHours(hour, minute, 0, 0);
  return d.toISOString();
}

/**
 * Seed initial settings, realistic historical usage records, baseline sensor state,
 * and starter alerts if the database tables are empty.
 */
function seedInitialData() {
  const existingSettings = queryOne('SELECT id FROM settings WHERE id = 1');
  if (!existingSettings) {
    runStatement(
      `INSERT INTO settings (id, daily_limit, tank_capacity, low_water_threshold, high_flow_threshold, simulation_interval_ms, theme)
       VALUES (1, 500, 2000, 20, 25, 2000, 'light')`
    );
  }

  const usageCount = queryOne('SELECT COUNT(*) AS count FROM usage_records');
  if (usageCount && usageCount.count === 0) {
    const sampleUsage = [
      ['Morning Dishwashing & Cooking', 'Kitchen', 68, buildIsoOffset(0, 7, 30), 'Breakfast prep and sink rinse', 'manual'],
      ['Morning Shower Cycle', 'Bathroom', 112, buildIsoOffset(0, 8, 15), 'Family bathroom morning use', 'manual'],
      ['Washing Machine Eco Load', 'Washing', 85, buildIsoOffset(0, 10, 0), 'Weekly cotton cycle', 'manual'],
      ['Balcony & Lawn Drip', 'Garden', 54, buildIsoOffset(0, 11, 20), 'Scheduled morning watering', 'manual'],
      ['RO Filter & Drinking Refill', 'Kitchen', 24, buildIsoOffset(0, 12, 10), 'Drinking water storage refill', 'manual'],

      ['Evening Kitchen Cleanup', 'Kitchen', 75, buildIsoOffset(-1, 19, 30), 'Dinner cleanup', 'manual'],
      ['Bathroom & Laundry Rinse', 'Bathroom', 130, buildIsoOffset(-1, 8, 45), 'Morning showers', 'manual'],
      ['Garden Sprinkler Run', 'Garden', 110, buildIsoOffset(-1, 17, 15), 'Front lawn irrigation', 'manual'],
      ['Heavy Linen Wash', 'Washing', 98, buildIsoOffset(-1, 11, 0), 'Two-cycle wash', 'manual'],

      ['Kitchen Prep & Steam', 'Kitchen', 64, buildIsoOffset(-2, 13, 0), 'Lunch preparation', 'manual'],
      ['Bathroom Morning Peak', 'Bathroom', 142, buildIsoOffset(-2, 7, 45), 'Three showers', 'manual'],
      ['Terrace Cleaning', 'Other', 58, buildIsoOffset(-2, 16, 30), 'Floor & utility wash', 'manual'],

      ['Kitchen Daily Total', 'Kitchen', 82, buildIsoOffset(-3, 12, 30), 'Cooking and utensils', 'manual'],
      ['Bathroom Daily Use', 'Bathroom', 124, buildIsoOffset(-3, 8, 0), 'Morning & evening baths', 'manual'],
      ['Denim & Sportswear Wash', 'Washing', 92, buildIsoOffset(-3, 15, 10), 'Full load', 'manual'],
      ['Backyard Plant Watering', 'Garden', 88, buildIsoOffset(-3, 18, 0), 'Manual hose watering', 'manual'],

      ['Kitchen Utility', 'Kitchen', 71, buildIsoOffset(-4, 9, 20), 'Standard kitchen use', 'manual'],
      ['Bathroom Utility', 'Bathroom', 118, buildIsoOffset(-4, 20, 15), 'Evening showers', 'manual'],
      ['Car & Driveway Rinse', 'Other', 95, buildIsoOffset(-4, 16, 40), 'Weekend exterior wash', 'manual'],

      ['Weekend Kitchen Batch', 'Kitchen', 94, buildIsoOffset(-5, 11, 45), 'Meal prep', 'manual'],
      ['Weekend Laundry', 'Washing', 135, buildIsoOffset(-5, 10, 15), 'Two laundry loads', 'manual'],
      ['Garden Deep Soak', 'Garden', 126, buildIsoOffset(-5, 17, 30), 'Deep root watering', 'manual'],
      ['Bathroom Family Use', 'Bathroom', 158, buildIsoOffset(-5, 8, 30), 'High weekend consumption', 'manual'],

      ['Kitchen & Drinking', 'Kitchen', 62, buildIsoOffset(-6, 13, 20), 'Routine kitchen supply', 'manual'],
      ['Bathroom Morning', 'Bathroom', 109, buildIsoOffset(-6, 7, 50), 'Morning routine', 'manual'],
      ['Garden Mist', 'Garden', 64, buildIsoOffset(-6, 18, 10), 'Evening misting', 'manual'],

      ['Earlier Week Kitchen', 'Kitchen', 79, buildIsoOffset(-9, 12, 0), 'Mid-month kitchen log', 'manual'],
      ['Earlier Week Washing', 'Washing', 105, buildIsoOffset(-10, 14, 0), 'Mid-month laundry', 'manual'],
      ['Earlier Week Bathroom', 'Bathroom', 136, buildIsoOffset(-12, 8, 0), 'Mid-month bathroom log', 'manual'],
      ['Earlier Week Garden', 'Garden', 96, buildIsoOffset(-14, 17, 0), 'Mid-month garden log', 'manual'],
    ];

    const insertSql = `
      INSERT INTO usage_records (title, category, amount_litres, recorded_at, notes, source)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    for (const row of sampleUsage) {
      runStatement(insertSql, row);
    }
  }

  const sensorCount = queryOne('SELECT COUNT(*) AS count FROM sensor_readings');
  if (sensorCount && sensorCount.count === 0) {
    runStatement(
      `INSERT INTO sensor_readings (
        flow_rate_lpm, tank_level_litres, tank_percentage,
        delta_consumption_litres, cumulative_consumption_litres,
        is_simulated, device_id, recorded_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [0, 1620, 81, 0, 0, 1, 'SIM-ESP32-01', new Date().toISOString()]
    );
  }

  const alertsCount = queryOne('SELECT COUNT(*) AS count FROM alerts');
  if (alertsCount && alertsCount.count === 0) {
    runStatement(
      `INSERT INTO alerts (type, severity, title, message, metric_value, threshold_value, is_read, is_simulated, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'daily_limit',
        'warning',
        'Weekend Peak Notice',
        'Historical usage reached 513 L five days ago, exceeding the 500 L daily target.',
        513,
        500,
        1,
        0,
        buildIsoOffset(-5, 19, 0),
      ]
    );
    runStatement(
      `INSERT INTO alerts (type, severity, title, message, metric_value, threshold_value, is_read, is_simulated, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'low_tank',
        'info',
        'Monitoring System Ready',
        'AquaTrack initialized with 2000 L tank capacity and 20% low-level threshold.',
        81,
        20,
        0,
        1,
        new Date().toISOString(),
      ]
    );
  }
}

/**
 * Initialize SQLite database tables and seed initial data if empty.
 * @param {string} [customDbPath] Optional path override for isolated tests.
 */
function initializeDatabase(customDbPath) {
  const db = getDb(customDbPath);
  db.exec(SCHEMA_SQL);
  seedInitialData();
  return db;
}

module.exports = {
  initializeDatabase,
  seedInitialData,
};

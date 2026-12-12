/**
 * @fileoverview Virtual Water Sensor Simulator & ESP32-extensible telemetry engine.
 * Computes consumption using flowRateLpm * (elapsedMs / 60000) with monotonic timestamps
 * so consumption is never double-counted, and clamps tank level strictly within [0, capacity].
 * Owner: Member 3 — Monitoring and Usage Developer
 */
const { queryAll, queryOne, runStatement } = require('../database/db');
const { getSettings } = require('../services/settingsService');
const { evaluateSensorAlerts } = require('../services/alertService');

class SensorSimulator {
  constructor() {
    this.isRunning = false;
    this.timer = null;
    this.io = null;
    this.lastTickAt = null;
    this.tankLevelLitres = 1620;
    this.flowRateLpm = 0;
    this.cumulativeConsumptionLitres = 0;
    this.continuousFlowSeconds = 0;
    this.deviceId = 'SIM-ESP32-01';
    this.isSimulated = true;
    this.leakSimulationMode = false;
  }

  /**
   * Bind Socket.IO instance and hydrate state from latest SQLite sensor reading.
   * @param {import('socket.io').Server | null} io
   */
  init(io = null) {
    this.io = io;
    const settings = getSettings();
    const latest = queryOne('SELECT * FROM sensor_readings ORDER BY id DESC LIMIT 1');
    if (latest) {
      this.tankLevelLitres = Math.min(
        Number(settings.tank_capacity),
        Math.max(0, Number(latest.tank_level_litres))
      );
      this.cumulativeConsumptionLitres = Math.max(
        0,
        Number(latest.cumulative_consumption_litres || 0)
      );
      this.flowRateLpm = 0;
    } else {
      this.tankLevelLitres = Math.round(Number(settings.tank_capacity) * 0.8);
      this.cumulativeConsumptionLitres = 0;
      this.flowRateLpm = 0;
    }
    this.continuousFlowSeconds = 0;
    this.lastTickAt = null;
  }

  /**
   * Attach or update the Socket.IO server instance.
   * @param {import('socket.io').Server | null} io
   */
  attachSocket(io) {
    this.io = io;
  }

  /**
   * Return current live sensor snapshot and simulation state.
   */
  getStatus() {
    const settings = getSettings();
    const capacity = Number(settings.tank_capacity);
    const clampedLevel = Math.min(capacity, Math.max(0, this.tankLevelLitres));
    const tankPercentage = capacity > 0 ? Math.round((clampedLevel / capacity) * 1000) / 10 : 0;

    return {
      isRunning: this.isRunning,
      isSimulated: this.isSimulated,
      deviceId: this.deviceId,
      flowRateLpm: Math.round(this.flowRateLpm * 100) / 100,
      tankLevelLitres: Math.round(clampedLevel * 100) / 100,
      tankCapacityLitres: capacity,
      tankPercentage,
      cumulativeConsumptionLitres: Math.round(this.cumulativeConsumptionLitres * 100) / 100,
      continuousFlowSeconds: Math.round(this.continuousFlowSeconds * 10) / 10,
      intervalMs: Number(settings.simulation_interval_ms),
      leakSimulationMode: this.leakSimulationMode,
      recordedAt: new Date().toISOString(),
    };
  }

  /**
   * Generate a realistic simulated flow rate in L/min.
   * @param {number} tankLevel
   * @returns {number}
   */
  generateSimulatedFlowRate(tankLevel) {
    if (tankLevel <= 0) {
      return 0;
    }
    if (this.leakSimulationMode) {
      // Steady low-to-moderate continuous leak flow (2.2 - 3.4 L/min)
      return Number((2.2 + Math.random() * 1.2).toFixed(2));
    }
    // Realistic domestic flow: idle/trickle/tap/shower/high burst
    const roll = Math.random();
    if (roll < 0.12) {
      return 0;
    }
    if (roll < 0.65) {
      // Normal tap/sink/utility flow: 3 - 11 L/min
      return Number((3 + Math.random() * 8).toFixed(2));
    }
    if (roll < 0.9) {
      // Shower / washing machine fill: 11 - 22 L/min
      return Number((11 + Math.random() * 11).toFixed(2));
    }
    // High flow spike: 22 - 31 L/min
    return Number((22 + Math.random() * 9).toFixed(2));
  }

  /**
   * Advance the simulation by one step using explicit elapsed time.
   * Guarantees no double-counting by advancing lastTickAt atomically.
   * @param {{ elapsedMs?: number, flowRateLpm?: number }} [override] Deterministic overrides for unit tests.
   */
  step(override = {}) {
    const settings = getSettings();
    const capacity = Number(settings.tank_capacity);

    const now = Date.now();
    let elapsedMs = override.elapsedMs;
    if (elapsedMs === undefined) {
      elapsedMs = this.lastTickAt !== null ? Math.max(0, now - this.lastTickAt) : Number(settings.simulation_interval_ms);
      // Cap single-step elapsed time to 15s to prevent anomalous spikes after OS sleep
      elapsedMs = Math.min(elapsedMs, 15000);
    }
    this.lastTickAt = now;

    // Clamp existing level to current configured capacity (in case capacity was lowered in Settings)
    this.tankLevelLitres = Math.min(capacity, Math.max(0, this.tankLevelLitres));

    const nextFlow =
      override.flowRateLpm !== undefined
        ? Math.max(0, Number(override.flowRateLpm))
        : this.generateSimulatedFlowRate(this.tankLevelLitres);

    this.flowRateLpm = this.tankLevelLitres <= 0 ? 0 : nextFlow;

    // Calculate consumption from flow rate and elapsed time: (L/min) * (ms / 60000)
    const rawDelta = this.flowRateLpm * (elapsedMs / 60000);
    const deltaConsumption = Math.min(rawDelta, this.tankLevelLitres);

    this.tankLevelLitres = Math.max(0, Math.min(capacity, this.tankLevelLitres - deltaConsumption));
    this.cumulativeConsumptionLitres += deltaConsumption;

    if (this.flowRateLpm >= 0.5 && this.tankLevelLitres > 0) {
      this.continuousFlowSeconds += elapsedMs / 1000;
    } else {
      this.continuousFlowSeconds = 0;
    }

    const tankPercentage = capacity > 0 ? Math.round((this.tankLevelLitres / capacity) * 1000) / 10 : 0;
    const recordedAt = new Date().toISOString();

    const reading = this.persistAndBroadcast({
      flow_rate_lpm: Math.round(this.flowRateLpm * 100) / 100,
      tank_level_litres: Math.round(this.tankLevelLitres * 100) / 100,
      tank_percentage: tankPercentage,
      delta_consumption_litres: Math.round(deltaConsumption * 1000) / 1000,
      cumulative_consumption_litres: Math.round(this.cumulativeConsumptionLitres * 100) / 100,
      is_simulated: 1,
      device_id: this.deviceId,
      recorded_at: recordedAt,
    });

    return reading;
  }

  /**
   * Extensible ingestion method for future real ESP32 hardware water flow sensors.
   * Accepts an external reading payload and runs the same storage, alert, and Socket.IO pipeline.
   * @param {{ flowRateLpm: number, tankLevelLitres?: number, deltaConsumptionLitres?: number, deviceId?: string }} payload
   */
  ingestExternalReading(payload) {
    const settings = getSettings();
    const capacity = Number(settings.tank_capacity);

    const flowRate = Math.max(0, Number(payload.flowRateLpm || 0));
    const delta = Math.max(0, Number(payload.deltaConsumptionLitres || 0));
    const nextLevel =
      payload.tankLevelLitres !== undefined
        ? Math.min(capacity, Math.max(0, Number(payload.tankLevelLitres)))
        : Math.max(0, Math.min(capacity, this.tankLevelLitres - delta));

    this.tankLevelLitres = nextLevel;
    this.flowRateLpm = flowRate;
    this.cumulativeConsumptionLitres += delta;

    const tankPercentage = capacity > 0 ? Math.round((nextLevel / capacity) * 1000) / 10 : 0;

    return this.persistAndBroadcast({
      flow_rate_lpm: Math.round(flowRate * 100) / 100,
      tank_level_litres: Math.round(nextLevel * 100) / 100,
      tank_percentage: tankPercentage,
      delta_consumption_litres: Math.round(delta * 1000) / 1000,
      cumulative_consumption_litres: Math.round(this.cumulativeConsumptionLitres * 100) / 100,
      is_simulated: 0,
      device_id: payload.deviceId || 'ESP32-EXT-01',
      recorded_at: new Date().toISOString(),
    });
  }

  /**
   * Persist reading into SQLite, evaluate threshold/leak alerts, and broadcast over Socket.IO.
   * @param {object} row
   */
  persistAndBroadcast(row) {
    const res = runStatement(
      `INSERT INTO sensor_readings (
        flow_rate_lpm, tank_level_litres, tank_percentage,
        delta_consumption_litres, cumulative_consumption_litres,
        is_simulated, device_id, recorded_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        row.flow_rate_lpm,
        row.tank_level_litres,
        row.tank_percentage,
        row.delta_consumption_litres,
        row.cumulative_consumption_litres,
        row.is_simulated,
        row.device_id,
        row.recorded_at,
      ]
    );

    const savedReading = queryOne('SELECT * FROM sensor_readings WHERE id = ?', [
      Number(res.lastInsertRowid),
    ]);

    const newAlerts = evaluateSensorAlerts({
      flow_rate_lpm: row.flow_rate_lpm,
      tank_percentage: row.tank_percentage,
      tank_level_litres: row.tank_level_litres,
      continuous_flow_seconds: this.continuousFlowSeconds,
      is_simulated: Boolean(row.is_simulated),
    });

    if (this.io) {
      this.io.emit('sensor:update', {
        ...this.getStatus(),
        latestReading: savedReading,
      });
      for (const alert of newAlerts) {
        this.io.emit('alert:new', alert);
      }
    }

    return { reading: savedReading, alerts: newAlerts };
  }

  /**
   * Start background simulation loop using current settings interval.
   * @param {{ leakMode?: boolean }} [options]
   */
  start(options = {}) {
    if (options.leakMode !== undefined) {
      this.leakSimulationMode = Boolean(options.leakMode);
    }
    if (this.isRunning) {
      return this.getStatus();
    }

    const settings = getSettings();
    const intervalMs = Math.max(500, Number(settings.simulation_interval_ms) || 2000);

    this.isRunning = true;
    this.lastTickAt = Date.now();
    this.timer = setInterval(() => {
      try {
        // Re-read interval if changed dynamically? Keep predictable, or reschedule on settings change
        this.step();
      } catch (err) {
        console.error('[SensorSimulator] Tick error:', err.message);
      }
    }, intervalMs);

    if (this.io) {
      this.io.emit('simulation:status', this.getStatus());
    }
    return this.getStatus();
  }

  /**
   * Stop the simulation loop cleanly.
   */
  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.isRunning = false;
    this.flowRateLpm = 0;
    this.lastTickAt = null;
    this.continuousFlowSeconds = 0;
    this.leakSimulationMode = false;

    if (this.io) {
      this.io.emit('simulation:status', this.getStatus());
    }
    return this.getStatus();
  }

  /**
   * Reset tank level back to full configured capacity and zero cumulative counters.
   */
  reset() {
    this.stop();
    const settings = getSettings();
    const capacity = Number(settings.tank_capacity);

    this.tankLevelLitres = capacity;
    this.flowRateLpm = 0;
    this.cumulativeConsumptionLitres = 0;
    this.continuousFlowSeconds = 0;
    this.leakSimulationMode = false;

    this.persistAndBroadcast({
      flow_rate_lpm: 0,
      tank_level_litres: capacity,
      tank_percentage: 100,
      delta_consumption_litres: 0,
      cumulative_consumption_litres: 0,
      is_simulated: 1,
      device_id: this.deviceId,
      recorded_at: new Date().toISOString(),
    });

    if (this.io) {
      this.io.emit('simulation:status', this.getStatus());
    }
    return this.getStatus();
  }

  /**
   * Return the latest sensor reading from SQLite.
   */
  getLatestReading() {
    const latest = queryOne('SELECT * FROM sensor_readings ORDER BY id DESC LIMIT 1');
    return {
      ...this.getStatus(),
      latestReading: latest,
    };
  }

  /**
   * Return recent sensor readings history from SQLite.
   * @param {number} [limit=50]
   */
  getHistory(limit = 50) {
    const safeLimit = Math.min(200, Math.max(1, Number(limit) || 50));
    const rows = queryAll(
      `SELECT * FROM sensor_readings ORDER BY id DESC LIMIT ?`,
      [safeLimit]
    );
    return rows.reverse();
  }
}

module.exports = new SensorSimulator();
module.exports.SensorSimulator = SensorSimulator;

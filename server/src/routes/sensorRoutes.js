/**
 * @fileoverview Sensor telemetry and simulation control REST endpoints.
 * Owner: Member 3 — Monitoring and Usage Developer
 */
const express = require('express');
const sensorSimulator = require('../services/sensorSimulator');
const { requireAdminKey } = require('../middleware/security');

const router = express.Router();

router.get('/sensors/latest', (req, res, next) => {
  try {
    res.json({
      success: true,
      data: sensorSimulator.getLatestReading(),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/sensors/history', (req, res, next) => {
  try {
    const limit = Number.parseInt(req.query.limit || '50', 10);
    const history = sensorSimulator.getHistory(limit);
    res.json({
      success: true,
      data: history,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/simulation/start', (req, res, next) => {
  try {
    const leakMode = req.body && typeof req.body.leakMode === 'boolean' ? req.body.leakMode : undefined;
    const status = sensorSimulator.start({ leakMode });
    res.json({
      success: true,
      data: status,
      message: 'Simulated sensor stream started',
    });
  } catch (err) {
    next(err);
  }
});

router.post('/simulation/stop', (req, res, next) => {
  try {
    const status = sensorSimulator.stop();
    res.json({
      success: true,
      data: status,
      message: 'Simulated sensor stream stopped',
    });
  } catch (err) {
    next(err);
  }
});

router.post('/simulation/reset', requireAdminKey, (req, res, next) => {
  try {
    const status = sensorSimulator.reset();
    res.json({
      success: true,
      data: status,
      message: 'Tank level reset to full capacity and counters cleared',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

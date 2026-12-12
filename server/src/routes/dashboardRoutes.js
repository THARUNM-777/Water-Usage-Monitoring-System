/**
 * @fileoverview Dashboard summary endpoint.
 * Owner: Member 1 — THARUN M (Team Leader)
 */
const express = require('express');
const { getDashboardSummary } = require('../services/dashboardService');
const sensorSimulator = require('../services/sensorSimulator');

const router = express.Router();

/**
 * GET /api/dashboard
 * Returns aggregated KPIs, recent usage, 7-day chart series, and current alerts.
 */
router.get('/', (req, res, next) => {
  try {
    const summary = getDashboardSummary(sensorSimulator.getStatus());
    res.json({
      success: true,
      data: summary,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

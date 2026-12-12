/**
 * @fileoverview Analytics & CSV Export REST endpoints.
 * Owner: Member 4 — Analytics Developer
 */
const express = require('express');
const {
  getDailyAnalytics,
  getWeeklyAnalytics,
  getMonthlyAnalytics,
  getCategoryBreakdown,
} = require('../services/analyticsService');
const { generateUsageCsv } = require('../services/csvExportService');

const router = express.Router();

router.get('/daily', (req, res, next) => {
  try {
    const days = Number.parseInt(req.query.days || '14', 10);
    res.json({ success: true, data: getDailyAnalytics(days) });
  } catch (err) {
    next(err);
  }
});

router.get('/weekly', (req, res, next) => {
  try {
    const weeks = Number.parseInt(req.query.weeks || '8', 10);
    res.json({ success: true, data: getWeeklyAnalytics(weeks) });
  } catch (err) {
    next(err);
  }
});

router.get('/monthly', (req, res, next) => {
  try {
    const months = Number.parseInt(req.query.months || '6', 10);
    res.json({ success: true, data: getMonthlyAnalytics(months) });
  } catch (err) {
    next(err);
  }
});

router.get('/categories', (req, res, next) => {
  try {
    res.json({ success: true, data: getCategoryBreakdown() });
  } catch (err) {
    next(err);
  }
});

router.get('/export', (req, res, next) => {
  try {
    const { startDate, endDate, category } = req.query;
    const csv = generateUsageCsv({ startDate, endDate, category });
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="aquatrack-water-report-${new Date().toISOString().slice(0, 10)}.csv"`
    );
    res.status(200).send(csv);
  } catch (err) {
    next(err);
  }
});

module.exports = router;

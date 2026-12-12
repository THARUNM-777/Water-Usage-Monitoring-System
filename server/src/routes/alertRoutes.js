/**
 * @fileoverview Alerts REST endpoints (GET /api/alerts, PATCH /api/alerts/:id/read).
 * Owner: Member 5 — Alerts and Settings Developer
 */
const express = require('express');
const { listAlerts, markAlertAsRead } = require('../services/alertService');
const { parsePositiveIntId } = require('../middleware/validateRequest');

const router = express.Router();

router.get('/', (req, res, next) => {
  try {
    const { type, status, severity } = req.query;
    const result = listAlerts({ type, status, severity });
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/read', (req, res, next) => {
  try {
    const id = parsePositiveIntId(req.params.id, 'alert ID');
    const updated = markAlertAsRead(id);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

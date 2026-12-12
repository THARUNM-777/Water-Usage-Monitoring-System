/**
 * @fileoverview Settings REST endpoints (GET / PUT /api/settings).
 * Owner: Member 5 — Alerts and Settings Developer
 */
const express = require('express');
const { getSettings, updateSettings } = require('../services/settingsService');
const { requireAdminKey } = require('../middleware/security');

const router = express.Router();

router.get('/', (req, res, next) => {
  try {
    const settings = getSettings();
    res.json({ success: true, data: settings });
  } catch (err) {
    next(err);
  }
});

router.put('/', requireAdminKey, (req, res, next) => {
  try {
    const updated = updateSettings(req.body);
    res.json({ success: true, data: updated, message: 'Settings updated successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

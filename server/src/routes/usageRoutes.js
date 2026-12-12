/**
 * @fileoverview Usage records REST endpoints (GET, POST, PUT, DELETE /api/usage).
 * Owner: Member 3 — Monitoring and Usage Developer
 */
const express = require('express');
const {
  listUsageRecords,
  createUsageRecord,
  updateUsageRecord,
  deleteUsageRecord,
} = require('../services/usageService');
const { parsePositiveIntId } = require('../middleware/validateRequest');
const { requireAdminKey } = require('../middleware/security');

const router = express.Router();

router.get('/', (req, res, next) => {
  try {
    const { search, category, startDate, endDate, limit } = req.query;
    const data = listUsageRecords({ search, category, startDate, endDate, limit });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.post('/', (req, res, next) => {
  try {
    const result = createUsageRecord(req.body);
    const io = req.app.get('io');
    if (io && result.triggeredAlert) {
      io.emit('alert:new', result.triggeredAlert);
    }
    res.status(201).json({
      success: true,
      data: result.record,
      triggeredAlert: result.triggeredAlert,
    });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', (req, res, next) => {
  try {
    const id = parsePositiveIntId(req.params.id, 'usage record ID');
    const result = updateUsageRecord(id, req.body);
    const io = req.app.get('io');
    if (io && result.triggeredAlert) {
      io.emit('alert:new', result.triggeredAlert);
    }
    res.json({
      success: true,
      data: result.record,
      triggeredAlert: result.triggeredAlert,
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAdminKey, (req, res, next) => {
  try {
    const id = parsePositiveIntId(req.params.id, 'usage record ID');
    const deleted = deleteUsageRecord(id);
    res.json({
      success: true,
      data: deleted,
      message: 'Usage record deleted successfully',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

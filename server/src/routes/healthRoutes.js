/**
 * @fileoverview Health check endpoint for monitoring backend and SQLite availability.
 * Owner: Member 1 — THARUN M (Team Leader)
 */
const express = require('express');
const { queryOne } = require('../database/db');
const { getAdminApiKey, isProduction } = require('../config/env');

const router = express.Router();

/**
 * GET /api/health
 * Returns server status, database health, uptime, and timestamp.
 */
router.get('/', (req, res, next) => {
  try {
    const dbCheck = queryOne('SELECT 1 AS ok');
    res.json({
      success: true,
      data: {
        status: 'ok',
        service: 'AquaTrack API',
        database: dbCheck && dbCheck.ok === 1 ? 'connected' : 'error',
        adminProtectionEnabled: Boolean(getAdminApiKey() || isProduction()),
        uptimeSeconds: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

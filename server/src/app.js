/**
 * @fileoverview Express application factory assembling middleware and all member API routes.
 * Owner: Member 1 — THARUN M (Team Leader)
 */
const express = require('express');
const cors = require('cors');
const { CLIENT_ORIGIN } = require('./config/env');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const healthRoutes = require('./routes/healthRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const usageRoutes = require('./routes/usageRoutes');
const sensorRoutes = require('./routes/sensorRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const alertRoutes = require('./routes/alertRoutes');
const settingsRoutes = require('./routes/settingsRoutes');

/**
 * Build and configure the Express application instance.
 * @returns {import('express').Express}
 */
function createApp() {
  const app = express();

  app.use(
    cors({
      origin: [CLIENT_ORIGIN, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.use('/api/health', healthRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/usage', usageRoutes);
  app.use('/api', sensorRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/alerts', alertRoutes);
  app.use('/api/settings', settingsRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = {
  createApp,
};

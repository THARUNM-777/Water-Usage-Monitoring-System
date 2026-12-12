/**
 * @fileoverview Express application factory assembling security middleware, API routes,
 * and compiled React SPA serving from client/dist for single-service Render deployment.
 * Owner: Member 1 — THARUN M (Team Leader)
 */
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const cors = require('cors');
const { corsOriginValidator } = require('./config/env');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const { securityHeaders, createRateLimiter } = require('./middleware/security');

const healthRoutes = require('./routes/healthRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const usageRoutes = require('./routes/usageRoutes');
const sensorRoutes = require('./routes/sensorRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const alertRoutes = require('./routes/alertRoutes');
const settingsRoutes = require('./routes/settingsRoutes');

const DEFAULT_CLIENT_DIST = path.resolve(__dirname, '../../client/dist');

/**
 * Build and configure the Express application instance.
 * @param {{ clientDistDir?: string }} [options]
 * @returns {import('express').Express}
 */
function createApp(options = {}) {
  const app = express();
  const clientDistDir = options.clientDistDir || DEFAULT_CLIENT_DIST;
  const indexHtmlPath = path.join(clientDistDir, 'index.html');

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(securityHeaders);

  app.use(
    cors({
      origin: corsOriginValidator,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  // Apply per-IP rate limiting on all API routes
  app.use('/api', createRateLimiter({ windowMs: 60 * 1000, max: 240 }));

  app.use('/api/health', healthRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/usage', usageRoutes);
  app.use('/api', sensorRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/alerts', alertRoutes);
  app.use('/api/settings', settingsRoutes);

  // Unknown API paths always return JSON 404 instead of SPA HTML
  app.use('/api', notFoundHandler);

  // Serve compiled React frontend and support React Router refreshes in production
  if (fs.existsSync(indexHtmlPath)) {
    app.use(
      express.static(clientDistDir, {
        maxAge: '1h',
        index: false,
      })
    );
    app.get('*', (req, res, next) => {
      if (req.method !== 'GET') return next();
      return res.sendFile(indexHtmlPath);
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = {
  createApp,
};

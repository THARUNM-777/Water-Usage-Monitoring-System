/**
 * @fileoverview API security middleware: HTTP security headers, rate limiting, and Admin API key guard.
 * Protects destructive/configuration endpoints (DELETE, tank reset, settings updates) in public deployments.
 */
const crypto = require('node:crypto');
const { getAdminApiKey, isProduction } = require('../config/env');
const { AppError } = require('./errorHandler');

/**
 * Attach standard HTTP security headers on all responses.
 */
function securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('X-XSS-Protection', '0');
  next();
}

/**
 * Create a lightweight in-memory sliding-window rate limiter keyed by client IP.
 * @param {{ windowMs?: number, max?: number }} [options]
 */
function createRateLimiter(options = {}) {
  const windowMs = options.windowMs || 60 * 1000;
  const max = options.max || 180;
  const hits = new Map();

  return function rateLimiter(req, res, next) {
    const now = Date.now();
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    let entry = hits.get(key);

    if (!entry || now > entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }

    entry.count += 1;

    // Periodic lazy pruning to keep memory bounded
    if (hits.size > 2000) {
      for (const [ip, record] of hits.entries()) {
        if (now > record.resetAt) hits.delete(ip);
      }
    }

    if (entry.count > max) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return next(new AppError('Too many requests. Please slow down and try again shortly.', 429));
    }

    return next();
  };
}

/**
 * Constant-time string comparison to avoid timing side-channels when checking admin keys.
 * @param {string} supplied
 * @param {string} expected
 * @returns {boolean}
 */
function safeCompare(supplied, expected) {
  const a = Buffer.from(supplied, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Protect sensitive administrative endpoints (DELETE usage, simulation reset, settings update).
 * - If ADMIN_API_KEY is configured: requires matching `x-admin-key` header (or `Authorization: Bearer <key>`).
 * - In production without ADMIN_API_KEY: fails closed (503) so destructive endpoints are never exposed publicly.
 * - In local development/test without ADMIN_API_KEY: allows seamless local execution.
 */
function requireAdminKey(req, res, next) {
  const expectedKey = getAdminApiKey();

  if (!expectedKey) {
    if (isProduction()) {
      return next(
        new AppError(
          'Admin protection is not configured on the server (missing ADMIN_API_KEY).',
          503
        )
      );
    }
    return next();
  }

  const headerKey = req.get('x-admin-key');
  const authHeader = req.get('authorization');
  const bearerKey =
    authHeader && authHeader.toLowerCase().startsWith('bearer ')
      ? authHeader.slice(7).trim()
      : '';
  const supplied = (headerKey || bearerKey || '').trim();

  if (!supplied) {
    return next(
      new AppError(
        'Admin authorization required. Click the Admin Unlock button in the header and enter ADMIN_API_KEY.',
        401
      )
    );
  }

  if (!safeCompare(supplied, expectedKey)) {
    return next(new AppError('Invalid Admin API key.', 403));
  }

  return next();
}

module.exports = {
  securityHeaders,
  createRateLimiter,
  requireAdminKey,
};

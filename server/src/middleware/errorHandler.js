/**
 * @fileoverview Centralized Express error classes, 404 handler, and error middleware.
 * Owner: Member 1 — THARUN M (Team Leader)
 */

class AppError extends Error {
  /**
   * @param {string} message
   * @param {number} [statusCode=500]
   * @param {any} [details]
   */
  constructor(message, statusCode = 500, details = undefined) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

/**
 * Handle unmatched API routes with a clean 404 JSON payload.
 */
function notFoundHandler(req, res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

/**
 * Centralized Express error-handling middleware.
 */
function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || 500;
  const payload = {
    success: false,
    error: {
      message: err.message || 'Internal server error',
      statusCode,
    },
  };

  if (err.details !== undefined) {
    payload.error.details = err.details;
  }

  if (process.env.NODE_ENV !== 'production' && statusCode >= 500 && err.stack) {
    payload.error.stack = err.stack;
  }

  res.status(statusCode).json(payload);
}

module.exports = {
  AppError,
  notFoundHandler,
  errorHandler,
};

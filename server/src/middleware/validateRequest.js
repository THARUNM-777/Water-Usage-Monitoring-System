/**
 * @fileoverview Shared input validation helpers for API route handlers.
 * Owner: Member 1 — THARUN M (Team Leader)
 */
const { AppError } = require('./errorHandler');

/**
 * Parse and validate a positive integer ID route parameter.
 * @param {string} rawId
 * @param {string} [label='ID']
 * @returns {number}
 */
function parsePositiveIntId(rawId, label = 'ID') {
  const parsed = Number(rawId);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new AppError(`Invalid ${label}: must be a positive integer`, 400);
  }
  return parsed;
}

/**
 * Validate that a value is a finite number within optional bounds.
 * @param {any} value
 * @param {string} fieldName
 * @param {{ min?: number, max?: number, allowZero?: boolean }} [options]
 * @returns {number}
 */
function validateNumber(value, fieldName, options = {}) {
  const num = Number(value);
  if (value === undefined || value === null || value === '' || !Number.isFinite(num)) {
    throw new AppError(`${fieldName} must be a valid number`, 400);
  }
  if (options.allowZero === false && num <= 0) {
    throw new AppError(`${fieldName} must be greater than 0`, 400);
  }
  if (options.min !== undefined && num < options.min) {
    throw new AppError(`${fieldName} must be at least ${options.min}`, 400);
  }
  if (options.max !== undefined && num > options.max) {
    throw new AppError(`${fieldName} must be at most ${options.max}`, 400);
  }
  return num;
}

/**
 * Validate that a string is non-empty after trimming.
 * @param {any} value
 * @param {string} fieldName
 * @param {number} [maxLen=200]
 * @returns {string}
 */
function validateNonEmptyString(value, fieldName, maxLen = 200) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new AppError(`${fieldName} is required and cannot be empty`, 400);
  }
  const trimmed = value.trim();
  if (trimmed.length > maxLen) {
    throw new AppError(`${fieldName} must be at most ${maxLen} characters`, 400);
  }
  return trimmed;
}

/**
 * Validate an ISO-8601 date/datetime string.
 * @param {any} value
 * @param {string} fieldName
 * @returns {string}
 */
function validateIsoDate(value, fieldName) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new AppError(`${fieldName} must be a valid ISO date string`, 400);
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new AppError(`${fieldName} is not a valid date`, 400);
  }
  return date.toISOString();
}

module.exports = {
  parsePositiveIntId,
  validateNumber,
  validateNonEmptyString,
  validateIsoDate,
};

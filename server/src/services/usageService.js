/**
 * @fileoverview Water Usage Records CRUD, search, and category filtering service.
 * Owner: Member 3 — Monitoring and Usage Developer
 */
const { queryAll, queryOne, runStatement } = require('../database/db');
const { AppError } = require('../middleware/errorHandler');
const {
  validateNumber,
  validateNonEmptyString,
  validateIsoDate,
} = require('../middleware/validateRequest');
const { checkDailyUsageAlert } = require('./alertService');

const ALLOWED_CATEGORIES = ['Kitchen', 'Bathroom', 'Garden', 'Washing', 'Other'];
const ALLOWED_SOURCES = ['manual', 'simulated', 'esp32'];

/**
 * Validate usage record payload for create or update.
 */
function validateUsagePayload(payload, isUpdate = false) {
  if (!payload || typeof payload !== 'object') {
    throw new AppError('Request body must be a JSON object', 400);
  }

  const result = {};

  if (!isUpdate || payload.title !== undefined) {
    result.title = validateNonEmptyString(payload.title, 'title', 120);
  }

  if (!isUpdate || payload.category !== undefined) {
    if (!ALLOWED_CATEGORIES.includes(payload.category)) {
      throw new AppError(
        `category must be one of: ${ALLOWED_CATEGORIES.join(', ')}`,
        400
      );
    }
    result.category = payload.category;
  }

  if (!isUpdate || payload.amount_litres !== undefined) {
    result.amount_litres = validateNumber(payload.amount_litres, 'amount_litres', {
      allowZero: false,
      min: 0.1,
      max: 100000,
    });
  }

  if (!isUpdate || payload.recorded_at !== undefined) {
    result.recorded_at =
      payload.recorded_at !== undefined
        ? validateIsoDate(payload.recorded_at, 'recorded_at')
        : new Date().toISOString();
  }

  if (payload.notes !== undefined) {
    if (typeof payload.notes !== 'string') {
      throw new AppError('notes must be a string', 400);
    }
    result.notes = payload.notes.trim().slice(0, 500);
  } else if (!isUpdate) {
    result.notes = '';
  }

  if (payload.source !== undefined) {
    if (!ALLOWED_SOURCES.includes(payload.source)) {
      throw new AppError(`source must be one of: ${ALLOWED_SOURCES.join(', ')}`, 400);
    }
    result.source = payload.source;
  } else if (!isUpdate) {
    result.source = 'manual';
  }

  return result;
}

/**
 * List usage records with optional search, category, and date range filters.
 * @param {{ search?: string, category?: string, startDate?: string, endDate?: string, limit?: number }} [filters]
 */
function listUsageRecords(filters = {}) {
  const conditions = [];
  const params = [];

  if (filters.category && filters.category !== 'All') {
    if (!ALLOWED_CATEGORIES.includes(filters.category)) {
      throw new AppError(`Invalid category filter: ${filters.category}`, 400);
    }
    conditions.push('category = ?');
    params.push(filters.category);
  }

  if (filters.search && filters.search.trim().length > 0) {
    const term = `%${filters.search.trim()}%`;
    conditions.push('(title LIKE ? OR notes LIKE ?)');
    params.push(term, term);
  }

  if (filters.startDate) {
    conditions.push('substr(recorded_at, 1, 10) >= ?');
    params.push(filters.startDate.slice(0, 10));
  }

  if (filters.endDate) {
    conditions.push('substr(recorded_at, 1, 10) <= ?');
    params.push(filters.endDate.slice(0, 10));
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const limit = Math.min(500, Math.max(1, Number(filters.limit) || 200));

  const records = queryAll(
    `SELECT * FROM usage_records ${whereClause} ORDER BY recorded_at DESC, id DESC LIMIT ?`,
    [...params, limit]
  );

  const summary = queryOne(
    `SELECT COUNT(*) AS count, COALESCE(SUM(amount_litres), 0) AS totalLitres
     FROM usage_records ${whereClause}`,
    params
  );

  return {
    records,
    totalCount: Number(summary?.count || 0),
    totalLitres: Math.round(Number(summary?.totalLitres || 0) * 100) / 100,
  };
}

/**
 * Create a new water usage record and evaluate daily consumption alert.
 * @param {Record<string, any>} payload
 */
function createUsageRecord(payload) {
  const data = validateUsagePayload(payload, false);
  const nowIso = new Date().toISOString();

  const res = runStatement(
    `INSERT INTO usage_records (title, category, amount_litres, recorded_at, notes, source, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.title,
      data.category,
      data.amount_litres,
      data.recorded_at,
      data.notes,
      data.source,
      nowIso,
      nowIso,
    ]
  );

  const created = queryOne('SELECT * FROM usage_records WHERE id = ?', [Number(res.lastInsertRowid)]);
  const alert = checkDailyUsageAlert();

  return { record: created, triggeredAlert: alert };
}

/**
 * Update an existing water usage record by ID.
 * @param {number} id
 * @param {Record<string, any>} payload
 */
function updateUsageRecord(id, payload) {
  const existing = queryOne('SELECT * FROM usage_records WHERE id = ?', [id]);
  if (!existing) {
    throw new AppError(`Usage record with ID ${id} not found`, 404);
  }

  const updates = validateUsagePayload(payload, true);
  const merged = {
    title: updates.title ?? existing.title,
    category: updates.category ?? existing.category,
    amount_litres: updates.amount_litres ?? existing.amount_litres,
    recorded_at: updates.recorded_at ?? existing.recorded_at,
    notes: updates.notes ?? existing.notes,
    source: updates.source ?? existing.source,
  };

  runStatement(
    `UPDATE usage_records
     SET title = ?, category = ?, amount_litres = ?, recorded_at = ?, notes = ?, source = ?, updated_at = ?
     WHERE id = ?`,
    [
      merged.title,
      merged.category,
      merged.amount_litres,
      merged.recorded_at,
      merged.notes,
      merged.source,
      new Date().toISOString(),
      id,
    ]
  );

  const updated = queryOne('SELECT * FROM usage_records WHERE id = ?', [id]);
  const alert = checkDailyUsageAlert();
  return { record: updated, triggeredAlert: alert };
}

/**
 * Delete a water usage record by ID.
 * @param {number} id
 */
function deleteUsageRecord(id) {
  const existing = queryOne('SELECT * FROM usage_records WHERE id = ?', [id]);
  if (!existing) {
    throw new AppError(`Usage record with ID ${id} not found`, 404);
  }

  runStatement('DELETE FROM usage_records WHERE id = ?', [id]);
  return existing;
}

module.exports = {
  ALLOWED_CATEGORIES,
  listUsageRecords,
  createUsageRecord,
  updateUsageRecord,
  deleteUsageRecord,
};

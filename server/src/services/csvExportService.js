/**
 * @fileoverview RFC-4180 compliant CSV export builder for stored water usage records.
 * Owner: Member 4 — Analytics Developer
 */
const { queryAll } = require('../database/db');

/**
 * Escape a single CSV cell value safely.
 * @param {any} value
 * @returns {string}
 */
function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Generate a full CSV report string of usage records.
 * @param {{ startDate?: string, endDate?: string, category?: string }} [filters]
 * @returns {string}
 */
function generateUsageCsv(filters = {}) {
  const conditions = [];
  const params = [];

  if (filters.category && filters.category !== 'All') {
    conditions.push('category = ?');
    params.push(filters.category);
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
  const rows = queryAll(
    `SELECT id, title, category, amount_litres, recorded_at, source, notes
     FROM usage_records
     ${whereClause}
     ORDER BY recorded_at DESC, id DESC`,
    params
  );

  const headers = ['ID', 'Title', 'Category', 'Amount (Litres)', 'Recorded At', 'Source', 'Notes'];
  const lines = [headers.map(escapeCsvCell).join(',')];

  for (const row of rows) {
    lines.push(
      [
        row.id,
        row.title,
        row.category,
        row.amount_litres,
        row.recorded_at,
        row.source,
        row.notes,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  return lines.join('\r\n');
}

module.exports = {
  escapeCsvCell,
  generateUsageCsv,
};

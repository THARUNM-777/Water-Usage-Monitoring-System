/**
 * @fileoverview SQLite database connection manager using Node.js built-in node:sqlite.
 * Uses parameterized prepared statements to prevent SQL injection.
 * Owner: Member 1 — THARUN M (Team Leader)
 */
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { DB_PATH } = require('../config/env');

let dbInstance = null;

/**
 * Normalize rows returned by node:sqlite (null-prototype objects) into plain JS objects.
 * @param {any} row
 * @returns {any}
 */
function normalizeRow(row) {
  if (!row || typeof row !== 'object') return row;
  return { ...row };
}

/**
 * Initialize and return the singleton SQLite database connection.
 * @param {string} [customPath] Optional override path (used in tests, e.g. ':memory:' or temp file).
 * @returns {DatabaseSync}
 */
function getDb(customPath) {
  if (dbInstance) {
    return dbInstance;
  }

  const targetPath = customPath || DB_PATH;
  if (targetPath !== ':memory:') {
    const dir = path.dirname(targetPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  dbInstance = new DatabaseSync(targetPath);
  if (targetPath !== ':memory:') {
    dbInstance.exec('PRAGMA journal_mode = WAL;');
  }
  dbInstance.exec('PRAGMA foreign_keys = ON;');
  return dbInstance;
}

/**
 * Execute a SELECT query returning all matching rows as plain objects.
 * @param {string} sql
 * @param {Array<any>} [params]
 * @returns {Array<Record<string, any>>}
 */
function queryAll(sql, params = []) {
  const db = getDb();
  const stmt = db.prepare(sql);
  return stmt.all(...params).map(normalizeRow);
}

/**
 * Execute a SELECT query returning the first matching row or null.
 * @param {string} sql
 * @param {Array<any>} [params]
 * @returns {Record<string, any> | null}
 */
function queryOne(sql, params = []) {
  const db = getDb();
  const stmt = db.prepare(sql);
  const row = stmt.get(...params);
  return row ? normalizeRow(row) : null;
}

/**
 * Execute an INSERT, UPDATE, or DELETE statement with bound parameters.
 * @param {string} sql
 * @param {Array<any>} [params]
 * @returns {{ changes: number, lastInsertRowid: number | bigint }}
 */
function runStatement(sql, params = []) {
  const db = getDb();
  const stmt = db.prepare(sql);
  return stmt.run(...params);
}

/**
 * Close the active database connection cleanly (used during graceful shutdown & tests).
 */
function closeDb() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

module.exports = {
  getDb,
  queryAll,
  queryOne,
  runStatement,
  closeDb,
};

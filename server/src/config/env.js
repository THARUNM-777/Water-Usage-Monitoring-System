/**
 * @fileoverview Centralized environment configuration for AquaTrack backend.
 * Owner: Member 1 — THARUN M (Team Leader)
 */
const path = require('node:path');
const dotenv = require('dotenv');

const rootEnvPath = path.resolve(__dirname, '../../../.env');
dotenv.config({ path: rootEnvPath });

const parsedPort = Number.parseInt(process.env.PORT || '3001', 10);
const PORT = Number.isNaN(parsedPort) ? 3001 : parsedPort;
const HOST = process.env.HOST || '0.0.0.0';
const NODE_ENV = process.env.NODE_ENV || 'development';
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const DB_PATH = process.env.DB_PATH
  ? path.resolve(process.cwd(), process.env.DB_PATH)
  : path.resolve(__dirname, '../../data/aquatrack.db');
const SIMULATION_AUTO_START = process.env.SIMULATION_AUTO_START === 'true';

/**
 * Build the list of allowed CORS origins from CLIENT_ORIGIN, RENDER_EXTERNAL_URL, and local dev hosts.
 * @returns {string[]}
 */
function getAllowedOrigins() {
  const configured = (process.env.CLIENT_ORIGIN || CLIENT_ORIGIN)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  const defaults = ['http://localhost:5173', 'http://127.0.0.1:5173'];
  if (process.env.RENDER_EXTERNAL_URL) {
    defaults.push(process.env.RENDER_EXTERNAL_URL.trim());
  }

  return Array.from(new Set([...configured, ...defaults]));
}

/**
 * Dynamic CORS origin validator supporting same-origin/non-browser calls and configured origins.
 */
function corsOriginValidator(origin, callback) {
  if (!origin) {
    return callback(null, true);
  }
  const allowed = getAllowedOrigins();
  if (allowed.includes(origin)) {
    return callback(null, true);
  }
  return callback(null, false);
}

function getAdminApiKey() {
  return (process.env.ADMIN_API_KEY || '').trim();
}

function isProduction() {
  return (process.env.NODE_ENV || NODE_ENV) === 'production';
}

module.exports = {
  PORT,
  HOST,
  NODE_ENV,
  CLIENT_ORIGIN,
  DB_PATH,
  SIMULATION_AUTO_START,
  getAllowedOrigins,
  corsOriginValidator,
  getAdminApiKey,
  isProduction,
};

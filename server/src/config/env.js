/**
 * @fileoverview Centralized environment configuration for AquaTrack backend.
 * Owner: Member 1 — THARUN M (Team Leader)
 */
const path = require('node:path');
const dotenv = require('dotenv');

const rootEnvPath = path.resolve(__dirname, '../../../.env');
dotenv.config({ path: rootEnvPath });

const PORT = Number.parseInt(process.env.PORT || '3001', 10);
const NODE_ENV = process.env.NODE_ENV || 'development';
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const DB_PATH = process.env.DB_PATH
  ? path.resolve(process.cwd(), process.env.DB_PATH)
  : path.resolve(__dirname, '../../data/aquatrack.db');
const SIMULATION_AUTO_START = process.env.SIMULATION_AUTO_START === 'true';

module.exports = {
  PORT: Number.isNaN(PORT) ? 3001 : PORT,
  NODE_ENV,
  CLIENT_ORIGIN,
  DB_PATH,
  SIMULATION_AUTO_START,
};

/**
 * @fileoverview HTTP + Socket.IO server entry point with SQLite initialization and graceful shutdown.
 * Owner: Member 1 — THARUN M (Team Leader)
 */
const http = require('node:http');
const { Server } = require('socket.io');
const { PORT, CLIENT_ORIGIN, SIMULATION_AUTO_START } = require('./config/env');
const { initializeDatabase } = require('./database/schema');
const { closeDb } = require('./database/db');
const { createApp } = require('./app');
const { initSensorSocket } = require('./sockets/sensorSocket');
const sensorSimulator = require('./services/sensorSimulator');

function startServer() {
  initializeDatabase();

  const app = createApp();
  const server = http.createServer(app);

  const io = new Server(server, {
    cors: {
      origin: [CLIENT_ORIGIN, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    },
  });

  app.set('io', io);

  sensorSimulator.init(io);
  initSensorSocket(io);

  if (SIMULATION_AUTO_START) {
    sensorSimulator.start();
  }

  server.listen(PORT, () => {
    console.log(`[AquaTrack API] Listening on http://localhost:${PORT}`);
  });

  let isShuttingDown = false;
  const shutdown = (signal) => {
    if (isShuttingDown) return;
    isShuttingDown = true;
    console.log(`\n[AquaTrack API] Received ${signal}. Shutting down gracefully...`);

    sensorSimulator.stop();
    io.close(() => {
      server.close(() => {
        closeDb();
        console.log('[AquaTrack API] Server and SQLite closed cleanly.');
        process.exit(0);
      });
    });

    setTimeout(() => {
      closeDb();
      process.exit(1);
    }, 5000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  return { app, server, io };
}

if (require.main === module) {
  startServer();
}

module.exports = {
  startServer,
};

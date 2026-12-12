/**
 * @fileoverview Socket.IO event wiring for real-time simulated/hardware water telemetry.
 * Owner: Member 3 — Monitoring and Usage Developer
 */
const sensorSimulator = require('../services/sensorSimulator');

/**
 * Initialize Socket.IO connection handlers and bind simulator broadcasts.
 * @param {import('socket.io').Server} io
 */
function initSensorSocket(io) {
  sensorSimulator.attachSocket(io);

  io.on('connection', (socket) => {
    // Send immediate snapshot upon client connection
    socket.emit('sensor:update', sensorSimulator.getLatestReading());
    socket.emit('simulation:status', sensorSimulator.getStatus());

    socket.on('sensor:request_snapshot', () => {
      socket.emit('sensor:update', sensorSimulator.getLatestReading());
    });
  });
}

module.exports = {
  initSensorSocket,
};

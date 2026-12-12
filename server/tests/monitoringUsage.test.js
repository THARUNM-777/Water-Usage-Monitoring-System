/**
 * @fileoverview Tests for Usage CRUD, validation, sensor consumption math, tank clamping,
 * simulation API controls, and Socket.IO WebSocket connectivity.
 * Owner: Member 3 — Monitoring and Usage Developer
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { Server } = require('socket.io');
const { io: ClientIo } = require('socket.io-client');

const { initializeDatabase } = require('../src/database/schema');
const { closeDb } = require('../src/database/db');
const { createApp } = require('../src/app');
const { initSensorSocket } = require('../src/sockets/sensorSocket');
const sensorSimulator = require('../src/services/sensorSimulator');

test('Member 3: Usage CRUD, validation, simulator math (no double-count), clamping, and Socket.IO', async () => {
  closeDb();
  initializeDatabase(':memory:');
  sensorSimulator.init(null);

  const app = createApp();
  const server = http.createServer(app);
  const io = new Server(server);
  app.set('io', io);
  initSensorSocket(io);

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. Invalid usage input returns 400
    const badRes = await fetch(`${baseUrl}/api/usage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '', category: 'InvalidCat', amount_litres: -5 }),
    });
    assert.equal(badRes.status, 400);

    // 2. Create, Update, Filter, Delete usage record
    const createRes = await fetch(`${baseUrl}/api/usage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Unit Test Washing Cycle',
        category: 'Washing',
        amount_litres: 75,
        notes: 'Eco cycle',
      }),
    });
    assert.equal(createRes.status, 201);
    const created = (await createRes.json()).data;
    assert.equal(created.category, 'Washing');

    const updateRes = await fetch(`${baseUrl}/api/usage/${created.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount_litres: 80 }),
    });
    assert.equal(updateRes.status, 200);
    assert.equal((await updateRes.json()).data.amount_litres, 80);

    const filterRes = await fetch(`${baseUrl}/api/usage?category=Washing&search=Unit%20Test`);
    assert.equal(filterRes.status, 200);
    const filtered = await filterRes.json();
    assert.equal(filtered.data.records.length, 1);

    const delRes = await fetch(`${baseUrl}/api/usage/${created.id}`, { method: 'DELETE' });
    assert.equal(delRes.status, 200);

    // 3. Sensor simulator math: 12 L/min for 30,000 ms (0.5 min) => exactly 6.0 L, no double-count
    sensorSimulator.reset();
    const initialLevel = sensorSimulator.getStatus().tankLevelLitres;
    assert.equal(initialLevel, 2000);

    sensorSimulator.step({ flowRateLpm: 12, elapsedMs: 30000 });
    const afterOne = sensorSimulator.getStatus();
    assert.equal(afterOne.cumulativeConsumptionLitres, 6);
    assert.equal(afterOne.tankLevelLitres, 1994);

    sensorSimulator.step({ flowRateLpm: 12, elapsedMs: 30000 });
    const afterTwo = sensorSimulator.getStatus();
    assert.equal(afterTwo.cumulativeConsumptionLitres, 12);
    assert.equal(afterTwo.tankLevelLitres, 1988);

    // 4. Tank clamping: level never drops below 0
    sensorSimulator.step({ flowRateLpm: 50000, elapsedMs: 60000 });
    const afterDrain = sensorSimulator.getStatus();
    assert.equal(afterDrain.tankLevelLitres, 0);
    assert.equal(afterDrain.tankPercentage, 0);

    // 5. Simulation REST start/stop/reset + Socket.IO connectivity
    const socket = ClientIo(baseUrl, { transports: ['websocket'], reconnection: false });
    const receivedUpdate = await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Socket timeout')), 4000);
      socket.on('sensor:update', (payload) => {
        clearTimeout(timeout);
        resolve(payload);
      });
      socket.on('connect_error', (err) => {
        clearTimeout(timeout);
        reject(err);
      });
    });
    assert.equal(receivedUpdate.isSimulated, true);
    socket.disconnect();

    const startRes = await fetch(`${baseUrl}/api/simulation/start`, { method: 'POST' });
    assert.equal(startRes.status, 200);
    assert.equal((await startRes.json()).data.isRunning, true);

    const stopRes = await fetch(`${baseUrl}/api/simulation/stop`, { method: 'POST' });
    assert.equal(stopRes.status, 200);
    assert.equal((await stopRes.json()).data.isRunning, false);

    const resetRes = await fetch(`${baseUrl}/api/simulation/reset`, { method: 'POST' });
    assert.equal(resetRes.status, 200);
    assert.equal((await resetRes.json()).data.tankLevelLitres, 2000);
  } finally {
    sensorSimulator.stop();
    await new Promise((resolve) => io.close(resolve));
    await new Promise((resolve) => {
      server.closeAllConnections?.();
      server.close(resolve);
    });
    closeDb();
  }
});

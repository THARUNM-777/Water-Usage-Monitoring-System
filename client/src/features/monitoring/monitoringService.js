/**
 * @fileoverview Frontend REST + Socket.IO client service for Live Water Sensor Monitoring.
 * Owner: Member 3 — Monitoring and Usage Developer
 */
import { io } from 'socket.io-client';
import { apiRequest } from '../../services/apiClient';

export async function getLatestSensorStatus() {
  const res = await apiRequest('/api/sensors/latest');
  return res.data;
}

export async function getSensorHistory(limit = 30) {
  const res = await apiRequest(`/api/sensors/history?limit=${limit}`);
  return res.data;
}

export async function startSimulation(leakMode = false) {
  const res = await apiRequest('/api/simulation/start', {
    method: 'POST',
    body: JSON.stringify({ leakMode }),
  });
  return res.data;
}

export async function stopSimulation() {
  const res = await apiRequest('/api/simulation/stop', {
    method: 'POST',
  });
  return res.data;
}

export async function resetSimulation() {
  const res = await apiRequest('/api/simulation/reset', {
    method: 'POST',
  });
  return res.data;
}

/**
 * Create a Socket.IO connection to the backend telemetry channel.
 */
export function createSensorSocket() {
  return io('/', {
    path: '/socket.io',
    transports: ['websocket', 'polling'],
  });
}

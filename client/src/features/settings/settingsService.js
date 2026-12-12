/**
 * @fileoverview Frontend REST client for loading and saving AquaTrack settings.
 * Owner: Member 5 — Alerts and Settings Developer
 */
import { apiRequest } from '../../services/apiClient';

export async function fetchSettings() {
  const res = await apiRequest('/api/settings');
  return res.data;
}

export async function saveSettings(payload) {
  const res = await apiRequest('/api/settings', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return res.data;
}

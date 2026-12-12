/**
 * @fileoverview Frontend REST client for Alerts retrieval and read-status updates.
 * Owner: Member 5 — Alerts and Settings Developer
 */
import { apiRequest } from '../../services/apiClient';

export async function fetchAlerts(filters = {}) {
  const params = new URLSearchParams();
  if (filters.type && filters.type !== 'all') params.set('type', filters.type);
  if (filters.status && filters.status !== 'all') params.set('status', filters.status);
  if (filters.severity && filters.severity !== 'all') params.set('severity', filters.severity);

  const query = params.toString();
  const res = await apiRequest(`/api/alerts${query ? `?${query}` : ''}`);
  return res.data;
}

export async function markAlertRead(id) {
  const res = await apiRequest(`/api/alerts/${id}/read`, {
    method: 'PATCH',
  });
  return res.data;
}

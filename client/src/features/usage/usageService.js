/**
 * @fileoverview Frontend REST client for Water Usage Records CRUD and filtering.
 * Owner: Member 3 — Monitoring and Usage Developer
 */
import { apiRequest } from '../../services/apiClient';

export async function fetchUsageRecords(filters = {}) {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.category && filters.category !== 'All') params.set('category', filters.category);
  if (filters.startDate) params.set('startDate', filters.startDate);
  if (filters.endDate) params.set('endDate', filters.endDate);

  const query = params.toString();
  const res = await apiRequest(`/api/usage${query ? `?${query}` : ''}`);
  return res.data;
}

export async function createUsage(payload) {
  return apiRequest('/api/usage', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateUsage(id, payload) {
  return apiRequest(`/api/usage/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteUsage(id) {
  return apiRequest(`/api/usage/${id}`, {
    method: 'DELETE',
  });
}

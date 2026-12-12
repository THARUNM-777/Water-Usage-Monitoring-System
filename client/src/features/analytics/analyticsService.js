/**
 * @fileoverview Frontend client service for Analytics endpoints and CSV report downloads.
 * Owner: Member 4 — Analytics Developer
 */
import { apiRequest } from '../../services/apiClient';

export async function fetchDailyAnalytics(days = 14) {
  const res = await apiRequest(`/api/analytics/daily?days=${days}`);
  return res.data;
}

export async function fetchWeeklyAnalytics(weeks = 8) {
  const res = await apiRequest(`/api/analytics/weekly?weeks=${weeks}`);
  return res.data;
}

export async function fetchMonthlyAnalytics(months = 6) {
  const res = await apiRequest(`/api/analytics/monthly?months=${months}`);
  return res.data;
}

export async function fetchCategoryAnalytics() {
  const res = await apiRequest('/api/analytics/categories');
  return res.data;
}

export async function downloadAnalyticsCsv(filters = {}) {
  const params = new URLSearchParams();
  if (filters.category && filters.category !== 'All') params.set('category', filters.category);
  const query = params.toString();
  const csvText = await apiRequest(`/api/analytics/export${query ? `?${query}` : ''}`);

  const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `aquatrack-water-report-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

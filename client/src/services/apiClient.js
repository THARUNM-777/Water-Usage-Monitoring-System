/**
 * @fileoverview Shared HTTP API client using relative /api path (proxied in dev by Vite).
 * Owner: Member 2 — Dashboard and Frontend Developer
 */

/**
 * Execute an HTTP request against the AquaTrack REST API and return parsed JSON.
 * @param {string} endpoint Path starting with /api/...
 * @param {RequestInit} [options]
 */
export async function apiRequest(endpoint, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(endpoint, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      signal: controller.signal,
      ...options,
    });

    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('text/csv')) {
      if (!response.ok) {
        throw new Error(`Export failed (${response.status})`);
      }
      return await response.text();
    }

    const payload = await response.json().catch(() => ({}));
    if (!response.ok || payload.success === false) {
      const msg =
        payload?.error?.message ||
        payload?.message ||
        `Request failed with status ${response.status}`;
      throw new Error(msg);
    }

    return payload;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. Please verify the backend server is running.');
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

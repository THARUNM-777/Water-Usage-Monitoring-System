/**
 * @fileoverview Shared HTTP API client using relative /api path (proxied in dev by Vite,
 * served directly by Express in production) with optional Admin API key header support.
 * Owner: Member 2 — Dashboard and Frontend Developer
 */

const ADMIN_KEY_STORAGE = 'aquatrack_admin_key';

export function getStoredAdminKey() {
  try {
    return sessionStorage.getItem(ADMIN_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function setStoredAdminKey(key) {
  try {
    const trimmed = (key || '').trim();
    if (trimmed) {
      sessionStorage.setItem(ADMIN_KEY_STORAGE, trimmed);
    } else {
      sessionStorage.removeItem(ADMIN_KEY_STORAGE);
    }
  } catch {
    // Ignore storage restriction errors
  }
}

/**
 * Execute an HTTP request against the AquaTrack REST API and return parsed JSON.
 * @param {string} endpoint Path starting with /api/...
 * @param {RequestInit} [options]
 */
export async function apiRequest(endpoint, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  const adminKey = getStoredAdminKey();

  try {
    const response = await fetch(endpoint, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(adminKey ? { 'x-admin-key': adminKey } : {}),
        ...(options.headers || {}),
      },
      signal: controller.signal,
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

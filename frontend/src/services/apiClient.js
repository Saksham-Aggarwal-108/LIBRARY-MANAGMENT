/**
 * Core Promise-based API Client for BookNest Express Backend
 * Explicitly utilizes new Promise, fetch, async/await, .then(), .catch(), and error propagation.
 */

const RAW_BASE_URL =
  typeof __API_BASE_URL__ !== 'undefined' ? __API_BASE_URL__ : '/api';
const BASE_URL = String(RAW_BASE_URL || '/api').replace(/\/+$/, '');

const TOKEN_KEY = 'bn_session_token';

export function getToken() {
  if (typeof window === 'undefined') return null;
  return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
}

export function setToken(token, persist = false) {
  if (typeof window === 'undefined') return;
  if (persist) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    sessionStorage.setItem(TOKEN_KEY, token);
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function removeToken() {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(TOKEN_KEY);
}

export function request(endpoint, options = {}) {
  return new Promise((resolve, reject) => {
    const url = `${BASE_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };

    const token = getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    fetch(url, { ...options, headers })
      .then(async (response) => {
        let json;
        try {
          json = await response.json();
        } catch (e) {
          json = {
            success: false,
            message: response.statusText || 'Invalid response from server'
          };
        }

        if (response.ok && json.success !== false) {
          resolve(json);
        } else {
          if (response.status === 401) {
            removeToken();
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new CustomEvent('auth:expired', { detail: json }));
            }
          }
          const err = new Error(json.message || `Request failed with status ${response.status}`);
          err.status = response.status;
          err.data = json;
          reject(err);
        }
      })
      .catch((error) => {
        const message =
          error && error.message && error.message.includes('Failed to fetch')
            ? 'Unable to connect to BookNest backend server. Please verify the server is running.'
            : (error && error.message) || 'Network error';
        reject(new Error(message));
      });
  });
}

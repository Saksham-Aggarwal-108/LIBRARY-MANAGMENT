/**
 * Reusable Local Storage Utility for BookNest
 * Safely serializes/deserializes client-side preferences with JSON.stringify / JSON.parse.
 */

export const STORAGE_KEYS = {
  THEME: 'theme',
  THEME_PREFS: 'bn_theme_prefs',
  VIEW_MODE: 'bn_view_mode',
  CATALOG_PREFS: 'bn_catalog_prefs',
  RECENTLY_VIEWED: 'bn_recently_viewed',
  DISMISSED_ANNOUNCEMENTS: 'bn_dismissed_announcements',
  FAVORITES: 'bn_favorites',
  SESSION_TOKEN: 'bn_session_token'
};

export function setItem(key, value, { raw = false } = {}) {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    const serialized = raw && typeof value === 'string' ? value : JSON.stringify(value);
    window.localStorage.setItem(key, serialized);
    return true;
  } catch (err) {
    return false;
  }
}

export function getItem(key, defaultValue = null) {
  if (typeof window === 'undefined' || !window.localStorage) return defaultValue;
  try {
    const stored = window.localStorage.getItem(key);
    if (stored === null || stored === undefined) return defaultValue;
    try {
      return JSON.parse(stored);
    } catch (_parseErr) {
      return stored;
    }
  } catch (err) {
    return defaultValue;
  }
}

export function removeItem(key) {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    window.localStorage.removeItem(key);
    return true;
  } catch (err) {
    return false;
  }
}

export function clearStorage() {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    window.localStorage.clear();
    return true;
  } catch (err) {
    return false;
  }
}

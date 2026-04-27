export const FAVORITES_KEY = "moris_favorites_v1";
export const BUSINESSES_KEY = "moris_businesses_v1";

export function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFavorites(ids) {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
  } catch {}
}

export function loadBusinesses(seed) {
  try {
    const raw = localStorage.getItem(BUSINESSES_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {}
  return seed;
}

export function saveBusinesses(list) {
  try {
    localStorage.setItem(BUSINESSES_KEY, JSON.stringify(list));
  } catch {}
}


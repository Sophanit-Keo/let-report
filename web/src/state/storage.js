// Per-browser preferences (language), and a saved copy of the last loaded data (below).
// Reports and everything shared live in Supabase.
const KEY = 'let-report:prefs';

export function loadPrefs() {
  try { return JSON.parse(window.localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
}

export function savePrefs(patch) {
  try { window.localStorage.setItem(KEY, JSON.stringify({ ...loadPrefs(), ...patch })); } catch (e) { /* storage blocked */ }
}

// ───── Saved copy of the last loaded data, so the app opens instantly ─────
// One copy per signed-in person (never shown to anyone else), wiped on sign-out.
// The app shows it at once and then loads the live data from Supabase in the background.
const CACHE = 'let-report:cache:';
const CACHE_VERSION = 1;
const MAX_AGE_MS = 7 * 24 * 3600 * 1000;   // older than a week: start fresh instead

export function loadCache(userId) {
  if (!userId) return null;
  try {
    const c = JSON.parse(window.localStorage.getItem(CACHE + userId));
    if (!c || c.v !== CACHE_VERSION || Date.now() - c.at > MAX_AGE_MS) return null;
    return c;
  } catch (e) { return null; }
}

export function saveCache(userId, data) {
  if (!userId) return;
  try { window.localStorage.setItem(CACHE + userId, JSON.stringify({ v: CACHE_VERSION, at: Date.now(), ...data })); }
  catch (e) { clearCache(); }   // storage full or blocked: no saved copy, the app just loads as before
}

export function clearCache() {
  try {
    const ls = window.localStorage;
    for (let i = ls.length - 1; i >= 0; i--) { const k = ls.key(i); if (k && k.startsWith(CACHE)) ls.removeItem(k); }
  } catch (e) { /* storage blocked */ }
}

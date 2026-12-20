import { DEMO } from '../core/demo.js';

const LOCAL = ['localhost', '127.0.0.1', '[::1]', '::1'];
let basePromise = null;

/**
 * The address other devices on the Wi-Fi should use. If this page was opened as "localhost",
 * ask the server for the computer's real network address (localhost means nothing to a phone).
 */
export function lanBase() {
  if (DEMO || !LOCAL.includes(location.hostname)) return Promise.resolve(location.origin);
  basePromise ??= fetch('/api/lan')
    .then((r) => r.json())
    .then((j) => j.urls?.[0] ?? location.origin)
    .catch(() => location.origin);
  return basePromise;
}

/** Where the game lives: '/' at home, '/play/' in the web demo (which has its own page at '/'). */
export const HOME = import.meta.env?.BASE_URL ?? '/';

export const packPath = (code) => `${HOME}pack/${encodeURIComponent(code)}`;
export async function packLink(code) { return `${await lanBase()}${packPath(code)}`; }

/** Read a pack code from a /pack/CODE link (or the old ?room=CODE style). */
export function packCodeFromUrl() {
  const path = location.pathname.startsWith(HOME) ? location.pathname.slice(HOME.length - 1) : location.pathname;
  const m = path.match(/^\/pack\/([A-Za-z]{4}-?\d{2})\/?$/);
  if (m) return decodeURIComponent(m[1]).toUpperCase();
  return new URLSearchParams(location.search).get('room')?.toUpperCase() ?? null;
}

/** School Games Hub: no share links or QR codes (pupils play on their own). Leaves `container` empty and hidden. */
export async function fillShareBox(container) {
  container.innerHTML = '';
  container.classList.add('hidden');
}

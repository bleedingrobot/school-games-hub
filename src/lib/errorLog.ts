/**
 * Site health (James, 9 Dec 2026 NZ: "problems on pupils' screens aren't logged anywhere"). Catches what goes wrong in the
 * browser and sends it to log_site_errors() (migration 20261209162007), for Admin -> Site health (src/teacher/AdminHealth.tsx):
 *   - 'error'   an uncaught error (window error event)
 *   - 'promise' a promise that failed with nobody to catch it
 *   - 'crash'   a page that broke while drawing (the crash screen caught it)
 *   - 'call'    a server function that answered 500 or more (callGameFunction)
 *
 * Kept tiny for the database: the same error on one page load is sent once with a count, at most 20 different errors a page
 * load, sent in one batch a few seconds after the first. Noise (browser extensions, "ResizeObserver loop", cross-origin
 * "Script error.", no internet) is left out. Only the person's id goes with it (added by the server), never names or
 * answers. Nothing here ever shows an error or throws.
 */
import { supabase } from './supabase';
import { gameFromHash } from '../data/questionLog';

export type ErrorKind = 'error' | 'promise' | 'crash' | 'call';

export interface ErrorNote {
  kind: ErrorKind;
  page: string;
  message: string;
  source: string;
  browser: string;
  times: number;
}

/** Different errors kept per page load. */
export const MAX_PER_LOAD = 20;
/** The most sent in one request (the database refuses more). */
export const BATCH = 10;
/** Wait this long after the first error before sending, so a burst goes as one request. */
export const SEND_AFTER_MS = 4000;

const NOISE = [
  /ResizeObserver loop/i,
  /^Script error\.?$/i,
  /chrome-extension:|moz-extension:|safari-(web-)?extension:/i,
  /Failed to fetch$|NetworkError when attempting|Load failed$|The Internet connection appears to be offline|network error/i,
  /AbortError|The operation was aborted|signal is aborted|TimeoutError/i,
  /Non-Error promise rejection captured/i,
];

export function isNoise(message: string, source = ''): boolean {
  return NOISE.some((r) => r.test(message) || r.test(source));
}

/** Numbers and ids in a message change every time; this makes the same error read the same, so it counts as one. */
export function tidyMessage(message: string): string {
  return message
    .replace(/\s+/g, ' ')
    .replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '<id>')
    .replace(/https?:\/\/[^\s)'"]+/g, (url) => shortUrl(url))
    .trim()
    .slice(0, 300);
}

/** A file in the code without the site address, query or hash: "/assets/Marble-abc123.js:1:2345". */
function shortUrl(url: string): string {
  try {
    const u = new URL(url);
    return u.origin === (typeof location === 'undefined' ? '' : location.origin) ? u.pathname : `${u.host}${u.pathname}`;
  } catch {
    return url;
  }
}

/** Where in the code: the first line of the stack that names a file, as file:line:column. */
export function sourceOf(stack: string | undefined, fallback = ''): string {
  for (const line of (stack ?? '').split('\n')) {
    const m = /((?:https?:\/\/)?[^\s()@]+?):(\d+):(\d+)\)?\s*$/.exec(line);
    if (m) return `${shortUrl(m[1])}:${m[2]}:${m[3]}`.slice(0, 200);
  }
  return fallback.slice(0, 200);
}

const DEVICES: [RegExp, string][] = [
  [/iPad|Macintosh.*Mobile/, 'iPad'],
  [/iPhone/, 'iPhone'],
  [/Android/, 'Android'],
  [/CrOS/, 'Chromebook'],
  [/Windows/, 'Windows'],
  [/Mac OS X/, 'Mac'],
  [/Linux/, 'Linux'],
];
const BROWSERS: [RegExp, string][] = [
  [/Edg\/(\d+)/, 'Edge'],
  [/(?:Chrome|CriOS)\/(\d+)/, 'Chrome'],
  [/(?:Firefox|FxiOS)\/(\d+)/, 'Firefox'],
  [/Version\/(\d+).*Safari/, 'Safari'],
];

/** A short browser name with only the main version: "iPad Safari 17", "Windows Chrome 131". */
export function browserName(ua: string): string {
  const device = DEVICES.find(([r]) => r.test(ua))?.[1] ?? '';
  let browser = 'Other';
  for (const [r, name] of BROWSERS) {
    const m = r.exec(ua);
    if (m) {
      browser = `${name} ${m[1]}`;
      break;
    }
  }
  return `${device} ${browser}`.trim().slice(0, 40);
}

/** The per-page-load counter and sender, kept apart from the page so it can be tested. */
export function createErrorLog(opts: { send: (items: ErrorNote[]) => Promise<boolean>; page: () => string; browser: string; schedule?: (fn: () => void, ms: number) => void }) {
  const seen = new Map<string, ErrorNote>();
  const waiting = new Map<string, ErrorNote>();
  let timer = false;
  const schedule = opts.schedule ?? ((fn, ms) => void setTimeout(fn, ms));

  const flush = async () => {
    timer = false;
    const items = [...waiting.values()].slice(0, BATCH);
    if (!items.length) return;
    for (const n of items) waiting.delete(key(n));
    const ok = await opts.send(items.map((n) => ({ ...n })));
    if (!ok) return; // Dropped: an error log must never pile up or retry in a loop.
    for (const n of items) n.times = 0;
    if (waiting.size) later();
  };
  const later = () => {
    if (timer) return;
    timer = true;
    schedule(() => void flush(), SEND_AFTER_MS);
  };
  const key = (n: Pick<ErrorNote, 'kind' | 'page' | 'message' | 'source'>) => `${n.kind}|${n.page}|${n.message}|${n.source}`;

  return {
    note(kind: ErrorKind, rawMessage: string, source = '') {
      const message = tidyMessage(rawMessage);
      if (!message || isNoise(message, source)) return;
      const n = { kind, page: opts.page(), message, source, browser: opts.browser, times: 1 };
      const k = key(n);
      const had = seen.get(k);
      if (had) {
        // Counted, and sent again (with the extra count) only when it hasn't gone yet or 10 more have piled up.
        had.times += 1;
        if (waiting.has(k) || had.times >= 10) {
          waiting.set(k, had);
          later();
        }
        return;
      }
      if (seen.size >= MAX_PER_LOAD) return;
      seen.set(k, n);
      waiting.set(k, n);
      later();
    },
    flush,
  };
}

let log: ReturnType<typeof createErrorLog> | null = null;

function messageOf(reason: unknown): { message: string; stack?: string } {
  if (reason instanceof Error) return { message: `${reason.name}: ${reason.message}`, stack: reason.stack };
  if (typeof reason === 'string') return { message: reason };
  try {
    return { message: JSON.stringify(reason) ?? String(reason) };
  } catch {
    return { message: String(reason) };
  }
}

/** Notes an error from anywhere in the site (the crash screen, a failed server call). Never throws. */
export function reportError(kind: ErrorKind, error: unknown, source?: string): void {
  try {
    if (!log) return;
    const { message, stack } = messageOf(error);
    log.note(kind, message, source ?? sourceOf(stack));
  } catch {
    // Never let the error log break the page.
  }
}

/** Called once when the site starts. Signed-out visitors' errors are not sent (the server needs a school account). */
export function startErrorLog(): void {
  if (log || typeof window === 'undefined') return;
  log = createErrorLog({
    page: () => gameFromHash(window.location.hash),
    browser: browserName(navigator.userAgent),
    send: async (items) => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!data.session) return false;
        const { error } = await supabase.rpc('log_site_errors', { items });
        return !error;
      } catch {
        return false;
      }
    },
  });
  window.addEventListener('error', (e) => {
    // A picture or script that failed to load fires this too, with no message: left out.
    if (!e.message && !e.error) return;
    const { message, stack } = e.error ? messageOf(e.error) : { message: e.message, stack: undefined };
    const at = e.filename ? `${shortUrl(e.filename)}:${e.lineno}:${e.colno}` : '';
    log?.note('error', message, sourceOf(stack, at));
  });
  window.addEventListener('unhandledrejection', (e) => {
    const { message, stack } = messageOf(e.reason);
    log?.note('promise', message, sourceOf(stack));
  });
}

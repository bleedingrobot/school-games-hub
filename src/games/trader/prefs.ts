/** Star Trader's picture settings, kept on this device (never on the server). */
const KEY = 'sgh-trader-prefs';

export interface TraderPrefs {
  /** "Less motion": still planets, no shaking, short effects. Follows the device unless the pupil chose. */
  lessMotion: boolean | null;
  simple: boolean;
  /** "Let Bolt fly" (docs/plans/trader-flight/PLAN.md rule 5): junk and fights played the old way, until the pupil takes the controls. */
  autopilot?: boolean;
}

export function loadPrefs(): TraderPrefs {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<TraderPrefs> | null;
    return { lessMotion: typeof raw?.lessMotion === 'boolean' ? raw.lessMotion : null, simple: raw?.simple === true, autopilot: raw?.autopilot === true };
  } catch {
    return { lessMotion: null, simple: false };
  }
}

export function savePrefs(p: TraderPrefs): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // Not remembered, that's all.
  }
}

export function wantsLessMotion(p: TraderPrefs): boolean {
  if (p.lessMotion !== null) return p.lessMotion;
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/** The Century Comet ship paint (Century Club look): only a look, picked on this device. Locked days fall back to plain paint. */
const COMET_KEY = 'sgh-trader-comet';

export function loadComet(): boolean {
  try {
    return localStorage.getItem(COMET_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveComet(on: boolean): void {
  try {
    localStorage.setItem(COMET_KEY, on ? '1' : '0');
  } catch {
    // Not remembered, that's all.
  }
}

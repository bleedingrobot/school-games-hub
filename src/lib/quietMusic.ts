/**
 * Music drops to 10% while a voice is talking: "Hear it", Help me, Watch it, Bella's calls in a game, the device's own
 * voice (James, 27 Dec 2026). Done here once, by watching what the page plays, so no game has to do anything:
 *
 * - A voice is any clip from a `/voice/` folder, or the device's voice (src/speech.ts says when it starts and stops).
 * - Music is any looping player, or one marked `data-music` (tracks that loop by overlapping two copies).
 * - Games in a frame are watched too. A frame whose tune is made inside the game with Web Audio (no music player to turn
 *   down) says so with `data-own-music` on its <iframe>: everything it plays drops, effects included.
 * - A game on the page that makes its own tune sends it through `underVoice(ctx)`.
 *
 * iPads and iPhones fix a page's volume at full, so a music player there is muted while the voice talks instead.
 */
const LOW = 0.1;
const DOWN_MS = 150;
const UP_MS = 500;
/** Clips are often said one after another: the music stays down through the breath between them. */
const HOLD_MS = 700;
const STEP_MS = 30;
/** While a voice talks, how often to check it really still is (its game may have closed without a word). */
const CHECK_MS = 500;

type Page = Window & typeof globalThis;

/** What is talking now: a clip's player, or a token for the device's own voice. */
const voices = new Set<object>();
/** Music players now playing, with the volume their game asked for (kept only while turned down). */
const players = new Map<HTMLMediaElement, number | null>();
const gains = new Set<GainNode>();
let level = 1;
let holdUntil = 0;
let ramp: ReturnType<typeof setInterval> | undefined;
let check: ReturnType<typeof setInterval> | undefined;

/** The browser's own volume switch, before `watchSound` wraps it. */
let volumeOf: { get(this: HTMLMediaElement): number; set(this: HTMLMediaElement, v: number): void } | undefined;
let volumeWorks = true;

const isPlayer = (v: object): v is HTMLMediaElement => 'currentSrc' in v;
const isVoice = (el: HTMLMediaElement) => /\/voice\//.test(el.currentSrc || el.src);
const isMusic = (el: HTMLMediaElement) => el.loop || 'music' in el.dataset;
/** Its page is gone (a closed frame): it can't be heard any more. */
const gone = (el: HTMLMediaElement) => !el.ownerDocument.defaultView;

/** How loud music may be now, 0.1 to 1: for a game that sets its own tune's volume every frame. */
export const musicLevel = (): number => level;

function apply() {
  for (const [el, asked] of players) {
    if (gone(el)) {
      players.delete(el);
      continue;
    }
    if (!volumeWorks) {
      quiet(el, level < 1);
      continue;
    }
    const want = asked ?? volumeOf!.get.call(el);
    players.set(el, level < 1 ? want : null);
    volumeOf!.set.call(el, want * level);
  }
  for (const g of gains) {
    if (g.context.state === 'closed') gains.delete(g);
    else g.gain.value = level;
  }
}

const mutedByUs = new WeakSet<HTMLMediaElement>();
function quiet(el: HTMLMediaElement, on: boolean) {
  if (on && !el.muted) {
    mutedByUs.add(el);
    el.muted = true;
  } else if (!on && mutedByUs.delete(el)) {
    el.muted = false;
    // Safari may stop a player that gets its sound back without a tap: start it again.
    if (el.paused) void el.play().catch(() => undefined);
  }
}

function step() {
  const talking = voices.size > 0;
  if (!talking && Date.now() < holdUntil) return;
  level = talking ? Math.max(LOW, level - ((1 - LOW) * STEP_MS) / DOWN_MS) : Math.min(1, level + ((1 - LOW) * STEP_MS) / UP_MS);
  apply();
  if (level === (talking ? LOW : 1)) {
    clearInterval(ramp);
    ramp = undefined;
  }
}

function changed() {
  ramp ??= setInterval(step, STEP_MS);
  if (voices.size && !check) {
    check = setInterval(() => {
      for (const v of voices) if (isPlayer(v) && (v.paused || v.ended || gone(v))) voiceStops(v);
    }, CHECK_MS);
  } else if (!voices.size) {
    clearInterval(check);
    check = undefined;
  }
}

/** Something starts talking: music goes down until `voiceStops` is called with the same object. */
export function voiceStarts(voice: object): void {
  if (voices.has(voice)) return;
  voices.add(voice);
  changed();
}

export function voiceStops(voice: object): void {
  if (!voices.delete(voice)) return;
  if (!voices.size) holdUntil = Date.now() + HOLD_MS;
  changed();
}

/** Where a game's own Web Audio tune plugs in, instead of its next stop: `tune.connect(underVoice(ctx)).connect(out)`. */
export function underVoice(ctx: BaseAudioContext): GainNode {
  const g = ctx.createGain();
  g.gain.value = level;
  gains.add(g);
  return g;
}

const heard = new WeakSet<HTMLMediaElement>();
function listen(el: HTMLMediaElement) {
  if (heard.has(el)) return;
  heard.add(el);
  const on = () => {
    if (isVoice(el)) {
      if (!el.muted) voiceStarts(el);
    } else if (isMusic(el) && !players.has(el)) {
      players.set(el, null);
      if (level < 1) apply();
    }
  };
  const off = () => {
    voiceStops(el);
    const asked = players.get(el);
    players.delete(el);
    if (typeof asked === 'number') volumeOf!.set.call(el, asked);
    if (mutedByUs.delete(el)) el.muted = false;
  };
  // `play` comes before the first sound, so a tune that starts under a voice never blares.
  el.addEventListener('play', () => { if (!isVoice(el)) on(); });
  el.addEventListener('playing', on);
  el.addEventListener('volumechange', () => { if (isVoice(el) && !el.paused) { if (el.muted) voiceStops(el); else voiceStarts(el); } });
  for (const name of ['pause', 'ended', 'error', 'emptied']) el.addEventListener(name, off);
}

const watched = new WeakSet<object>();

/** Watches everything `page` plays: the hub page itself, or a game's frame. */
function watchPage(page: Page, ownMusic: boolean): void {
  const Media = page.HTMLMediaElement?.prototype;
  if (!Media || watched.has(Media)) return;
  watched.add(Media);
  const own = Object.getOwnPropertyDescriptor(Media, 'volume');
  if (!own?.get || !own.set) return;
  volumeOf ??= own as unknown as typeof volumeOf;
  const play = Media.play;
  Media.play = function (this: HTMLMediaElement) {
    listen(this);
    return play.call(this);
  };
  // While a tune is turned down, its game still sees and sets the volume it asked for.
  Object.defineProperty(Media, 'volume', {
    ...own,
    get(this: HTMLMediaElement) {
      return players.get(this) ?? own.get!.call(this);
    },
    set(this: HTMLMediaElement, v: number) {
      if (typeof players.get(this) === 'number' && v >= 0 && v <= 1) {
        players.set(this, v);
        own.set!.call(this, v * level);
      } else own.set!.call(this, v);
    },
  });
  if (ownMusic && page.AudioNode && page.AudioContext) lowerAll(page);
}

/** A frame that makes its own music: everything it sends to the speakers goes through one volume of ours. */
function lowerAll(page: Page): void {
  const Node = page.AudioNode.prototype;
  const { connect, disconnect } = Node;
  const doors = new WeakMap<BaseAudioContext, GainNode>();
  const door = (to: unknown): unknown => {
    if (!(to instanceof page.AudioDestinationNode) || !(to.context instanceof page.AudioContext)) return to;
    let g = doors.get(to.context);
    if (!g) {
      g = underVoice(to.context);
      doors.set(to.context, g);
      (connect as (d: unknown) => void).call(g, to);
    }
    return g;
  };
  Node.connect = function (this: AudioNode, to: unknown, ...rest: number[]) {
    (connect as (...a: unknown[]) => void).call(this, door(to), ...rest);
    return to;
  } as typeof connect;
  Node.disconnect = function (this: AudioNode, ...a: unknown[]) {
    (disconnect as (...b: unknown[]) => void).apply(this, a.length ? [door(a[0]), ...a.slice(1)] : a);
  } as typeof disconnect;
}

/** Watches a frame's game as soon as its page is there, before its scripts run where it can. Other sites' frames are left alone. */
function watchFrame(frame: HTMLIFrameElement): void {
  const pageReady = (): boolean => {
    try {
      const doc = frame.contentDocument;
      if (!doc) return true; // Another site (a lesson video).
      if (doc.URL === 'about:blank') return false;
      watchPage(frame.contentWindow as Page, 'ownMusic' in frame.dataset);
      return true;
    } catch {
      return true;
    }
  };
  frame.addEventListener('load', pageReady);
  const wait = setInterval(() => { if (!frame.isConnected || pageReady()) clearInterval(wait); }, 5);
}

/** Starts it, once, as the site opens. */
export function startQuietMusic(): void {
  if (typeof Audio === 'undefined' || typeof MutationObserver === 'undefined') return;
  try {
    const a = new Audio();
    a.volume = 0.5;
    volumeWorks = a.volume === 0.5;
  } catch {
    volumeWorks = false;
  }
  watchPage(window as Page, false);
  const frames = document.getElementsByTagName('iframe');
  const seen = new WeakSet<HTMLIFrameElement>();
  new MutationObserver(() => {
    for (const f of frames) if (!seen.has(f)) { seen.add(f); watchFrame(f); }
  }).observe(document.documentElement, { childList: true, subtree: true });
}

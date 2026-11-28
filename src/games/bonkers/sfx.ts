/**
 * Smash Quest's sound effects (James, 29 Nov 2026 NZ: "make the sound much more varied and interesting, needs a victory
 * sound as well"). All made in the browser (no files), cartoon style, and never quite the same twice: every sound picks
 * one of a few versions (never the last one again) and nudges its pitch and timing.
 *
 * - Each hero class smashes with its own sound: the Kitchen Knight clangs a saucepan, the Disco Dazzler zaps, Pirate
 *   Granny boings and whumps, the Bin Ninja swishes and chops.
 * - Each monster has its own voice (a growl pitched from its name; big ones are deeper), heard when it turns up and
 *   when it smashes back.
 * - Bigger boosts sound bigger: ×2 a boom, ×3 a brass stab, ×10 an air horn and an explosion.
 * - Victory, a big victory (trainer, big monster, class boss), losing, the chest, levelling up and the shop each have
 *   their own. Victory and losing play a recorded stinger from ./sound/ when one is there (made on James's PC with
 *   ACE-Step, 29 Nov 2026 NZ, prompts and seeds in sound/MAKING.json), else a synth fanfare. The same batch made the
 *   music: src/games/classlive/music/game-bonkers.mp3 (home, MAKING name bq-home), game-bonkers-fight.mp3 and
 *   game-bonkers-boss.mp3, played by BonkersGame.
 *
 * Only played with the game's sound switch on.
 */
import type { HeroClass } from '../../../shared/bonkers/content';

export type BqSound =
  | 'tap' | 'pick' | 'smash' | 'big' | 'mega' | 'special' | 'swing' | 'ouch' | 'miss' | 'boost' | 'appear' | 'trainer'
  | 'win' | 'win-big' | 'lose' | 'chest' | 'levelup' | 'buy' | 'wear';

export interface BqCue {
  hero?: HeroClass;
  /** The monster's name: its voice. */
  foe?: string;
  big?: boolean;
  /** The boost (×2, ×3, ×10). */
  times?: number;
}

const STINGERS = import.meta.glob('./sound/*.mp3', { eager: true, import: 'default' }) as Record<string, string>;
const stinger = (name: string): string | undefined => STINGERS[`./sound/${name}.mp3`];

/** Everything starts a moment from now, so the first edge of a sound is never cut off. */
const LEAD = 0.02;

let ctx: AudioContext | null = null;
let out: AudioNode | null = null;
let noiseBuf: AudioBuffer | null = null;

function audio(): { c: AudioContext; o: AudioNode } | null {
  try {
    if (typeof AudioContext === 'undefined') return null;
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    if (!out) {
      // A gentle limiter so a pile of layered sounds never clips.
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -8;
      comp.ratio.value = 4;
      comp.knee.value = 6;
      const master = ctx.createGain();
      master.gain.value = 0.8;
      comp.connect(master).connect(ctx.destination);
      out = comp;
    }
    return { c: ctx, o: out };
  } catch {
    return null;
  }
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const jitter = (x: number, by = 0.08) => x * rand(1 - by, 1 + by);

/** One of n versions, never the same as last time for that sound. */
const lastPick = new Map<string, number>();
function pick(key: string, n: number): number {
  const prev = lastPick.get(key) ?? -1;
  let i = Math.floor(Math.random() * n);
  if (n > 1 && i === prev) i = (i + 1 + Math.floor(Math.random() * (n - 1))) % n;
  lastPick.set(key, i);
  return i;
}

function envelope(c: AudioContext, t: number, vol: number, attack: number, dur: number): GainNode {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  return g;
}

interface Tone { type?: OscillatorType; f: number; to?: number; dur: number; vol: number; at?: number; attack?: number; wobble?: number; wobbleHz?: number; lowpass?: number }

/** One note, sliding from f to `to`, with an optional wobble (vibrato) and a soft top cut. */
function tone(a: { c: AudioContext; o: AudioNode }, p: Tone) {
  const { c, o } = a;
  const t = c.currentTime + LEAD + (p.at ?? 0);
  const osc = c.createOscillator();
  osc.type = p.type ?? 'sine';
  osc.frequency.setValueAtTime(p.f, t);
  if (p.to && p.to !== p.f) osc.frequency.exponentialRampToValueAtTime(p.to, t + p.dur);
  let node: AudioNode = osc;
  if (p.lowpass) {
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = p.lowpass;
    node = node.connect(lp);
  }
  const g = envelope(c, t, p.vol, p.attack ?? 0.005, p.dur);
  node.connect(g).connect(o);
  osc.start(t);
  osc.stop(t + p.dur + 0.05);
  if (p.wobble) {
    const lfo = c.createOscillator();
    const depth = c.createGain();
    lfo.frequency.value = p.wobbleHz ?? 7;
    depth.gain.value = p.wobble;
    lfo.connect(depth).connect(osc.frequency);
    lfo.start(t);
    lfo.stop(t + p.dur + 0.05);
  }
}

interface Noise { dur: number; vol: number; at?: number; type?: BiquadFilterType; f: number; to?: number; q?: number; attack?: number }

/** A burst of filtered noise (thuds, whooshes, crashes), its filter sliding from f to `to`. */
function noise(a: { c: AudioContext; o: AudioNode }, p: Noise) {
  const { c, o } = a;
  const t = c.currentTime + LEAD + (p.at ?? 0);
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const src = c.createBufferSource();
  src.buffer = noiseBuf;
  const f = c.createBiquadFilter();
  f.type = p.type ?? 'lowpass';
  f.Q.value = p.q ?? 1;
  f.frequency.setValueAtTime(p.f, t);
  if (p.to && p.to !== p.f) f.frequency.exponentialRampToValueAtTime(p.to, t + p.dur);
  const g = envelope(c, t, p.vol, p.attack ?? 0.003, p.dur);
  src.connect(f).connect(g).connect(o);
  src.start(t, Math.random() * 1.5);
  src.stop(t + p.dur + 0.05);
}

type A = { c: AudioContext; o: AudioNode };

// ——— Building blocks ———

const thud = (a: A, at = 0, k = 1) => {
  tone(a, { f: jitter(150) * k, to: 42, dur: 0.22, vol: 0.9, at });
  noise(a, { f: 2200, to: 160, dur: 0.12, vol: 0.7, at });
};
const whoosh = (a: A, at = 0, dur = 0.18, up = true, vol = 0.3) =>
  noise(a, { type: 'bandpass', f: up ? 400 : 2600, to: up ? 3200 : 300, q: 1.4, dur, vol, at, attack: dur * 0.6 });
const sparkle = (a: A, at = 0, n = 5, vol = 0.12) => {
  const notes = [1568, 1760, 2093, 2349, 2637, 3136, 3520];
  for (let i = 0; i < n; i++) tone(a, { f: notes[Math.floor(Math.random() * notes.length)], dur: 0.22, vol, at: at + i * rand(0.035, 0.07) });
};
const boom = (a: A, at = 0, size = 1) => {
  noise(a, { f: 1800, to: 60, dur: 0.6 * size, vol: 0.6, at });
  tone(a, { f: 70, to: 28, dur: 0.5 * size, vol: 0.8, at });
};
const crash = (a: A, at = 0, dur = 1.2, vol = 0.18) => noise(a, { type: 'highpass', f: 5000, to: 3000, dur, vol, at });
/** A brassy note: two detuned saws through a filter. */
const brass = (a: A, f: number, at: number, dur: number, vol = 0.12, wobble = 0) => {
  tone(a, { type: 'sawtooth', f, dur, vol, at, attack: 0.03, lowpass: 2400, wobble, wobbleHz: 5.5 });
  tone(a, { type: 'sawtooth', f: f * 1.006, dur, vol: vol * 0.8, at, attack: 0.03, lowpass: 2000 });
  tone(a, { type: 'square', f: f / 2, dur, vol: vol * 0.35, at, attack: 0.03, lowpass: 900 });
};
const slideWhistle = (a: A, from: number, to: number, at = 0, dur = 0.45, vol = 0.12) =>
  tone(a, { f: from, to, dur, vol, at, attack: 0.02, wobble: 6, wobbleHz: 9 });

/** A number from a name, so each monster always has the same voice. */
function hash(s: string): number {
  let h = 7;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 100003;
  return h;
}

/** The monster's growl, squeak or grumble: pitch and wobble from its name, deeper for big ones. */
function growl(a: A, cue: BqCue, at = 0, long = false) {
  const h = hash(cue.foe ?? 'monster');
  const base = (cue.big ? 55 : 90) + (h % 7) * (cue.big ? 9 : 22);
  const kind = h % 3;
  const dur = (long ? 0.6 : 0.32) * rand(0.9, 1.15);
  const up = kind === 1;
  tone(a, { type: 'sawtooth', f: jitter(base), to: jitter(base * (up ? 1.6 : 0.7)), dur, vol: 0.28, at, attack: 0.04, wobble: base * 0.12, wobbleHz: 14 + (h % 9), lowpass: 1400 });
  tone(a, { type: kind === 2 ? 'square' : 'triangle', f: jitter(base * 2.01), to: base * (up ? 2.8 : 1.3), dur, vol: 0.1, at, attack: 0.04, lowpass: 2200 });
  if (cue.big) noise(a, { type: 'bandpass', f: 300, q: 2, dur, vol: 0.12, at, attack: 0.05 });
}

// ——— Each hero's smash ———

const SMASHES: Record<HeroClass, ((a: A, k: number) => void)[]> = {
  // A saucepan clang over a rolling-pin thud.
  knight: [
    (a, k) => { thud(a, 0, k); [523, 1361, 2143].forEach((f) => tone(a, { type: 'square', f: jitter(f, 0.04) * k, dur: 0.35, vol: 0.05, at: 0.005, lowpass: 5000 })); },
    (a, k) => { thud(a, 0, k); tone(a, { type: 'triangle', f: jitter(880) * k, to: 860 * k, dur: 0.5, vol: 0.12, wobble: 12, wobbleHz: 30 }); },
    (a, k) => { noise(a, { type: 'bandpass', f: 900 * k, q: 6, dur: 0.15, vol: 0.5 }); thud(a, 0.02, k * 0.8); },
  ],
  // Disco zaps and a twinkle.
  dazzler: [
    (a, k) => { tone(a, { type: 'sawtooth', f: jitter(1800) * k, to: 180, dur: 0.16, vol: 0.12, lowpass: 4000 }); thud(a, 0.03, k); sparkle(a, 0.05, 2); },
    (a, k) => { tone(a, { type: 'square', f: jitter(600) * k, to: 2400, dur: 0.09, vol: 0.07 }); tone(a, { type: 'square', f: 2400, to: 300, dur: 0.12, vol: 0.07, at: 0.09 }); thud(a, 0.08, k); },
    (a, k) => { thud(a, 0, k); [784, 988, 1175].forEach((f, i) => tone(a, { type: 'triangle', f: f * k, dur: 0.12, vol: 0.09, at: 0.03 + i * 0.04 })); },
  ],
  // Boings and soft whumps.
  granny: [
    (a, k) => { thud(a, 0, k); tone(a, { f: jitter(220) * k, to: 330 * k, dur: 0.35, vol: 0.2, wobble: 60, wobbleHz: 16, at: 0.02 }); },
    (a, k) => { noise(a, { f: 600, to: 120, dur: 0.2, vol: 0.6 }); tone(a, { f: jitter(110) * k, to: 55, dur: 0.25, vol: 0.6 }); },
    (a, k) => { thud(a, 0, k); tone(a, { type: 'triangle', f: jitter(300) * k, to: 150, dur: 0.3, vol: 0.18, wobble: 40, wobbleHz: 12, at: 0.03 }); },
  ],
  // A swish then a sharp chop.
  ninja: [
    (a, k) => { whoosh(a, 0, 0.12, true, 0.35); noise(a, { type: 'bandpass', f: 3200 * k, q: 3, dur: 0.05, vol: 0.6, at: 0.11 }); thud(a, 0.11, k); },
    (a, k) => { whoosh(a, 0, 0.09, false, 0.3); whoosh(a, 0.08, 0.09, true, 0.3); thud(a, 0.16, k); },
    (a, k) => { noise(a, { type: 'highpass', f: 2500, dur: 0.04, vol: 0.5 }); thud(a, 0.01, k); tone(a, { type: 'square', f: 1200 * k, to: 600, dur: 0.05, vol: 0.05 }); },
  ],
};

/** Each hero's special move. */
const SPECIALS: Record<HeroClass, (a: A) => void> = {
  // Mighty Whack: a huge gong.
  knight: (a) => { boom(a, 0, 1.4); [196, 393, 589, 911].forEach((f, i) => tone(a, { type: 'sine', f, dur: 2.2, vol: 0.18 / (i + 1), at: 0.01, wobble: 2, wobbleHz: 4 })); crash(a, 0, 1.6); },
  // Dazzle Dance: a disco run and a glitter shower.
  dazzler: (a) => { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(a, { type: 'square', f, dur: 0.12, vol: 0.06, at: i * 0.06 })); sparkle(a, 0.3, 10, 0.07); boom(a, 0.4); },
  // Wool Whirlwind: a whirling whoosh up and down.
  granny: (a) => { for (let i = 0; i < 4; i++) whoosh(a, i * 0.16, 0.16, i % 2 === 0, 0.32); slideWhistle(a, 400, 1600, 0, 0.6); thud(a, 0.65); },
  // Banana Peel: slide whistle down and a splat.
  ninja: (a) => { slideWhistle(a, 1500, 300, 0, 0.5, 0.14); noise(a, { f: 900, to: 200, dur: 0.25, vol: 0.6, at: 0.5 }); boom(a, 0.5, 0.8); sparkle(a, 0.7, 3); },
};

// ——— Fanfares (used when no recorded stinger is there) ———

const C = { G3: 196, C4: 262, E4: 330, G4: 392, A4: 440, C5: 523, D5: 587, E5: 659, G5: 784, C6: 1047 };

function fanfare(a: A, big: boolean) {
  const n = pick('fanfare', 2);
  const runs = [
    [[C.G4, 0, 0.12], [C.G4, 0.13, 0.12], [C.G4, 0.26, 0.12], [C.C5, 0.4, 0.9]],
    [[C.C5, 0, 0.14], [C.E5, 0.15, 0.14], [C.G5, 0.3, 0.14], [C.E5, 0.45, 0.12], [C.G5, 0.58, 0.9]],
  ][n];
  runs.forEach(([f, at, d]) => brass(a, f, at, d, 0.13));
  const end = runs.at(-1)![1];
  [C.C4, C.E4, C.G4].forEach((f) => brass(a, f, end, 1.2, 0.07));
  boom(a, end, 0.7);
  crash(a, end, 1.4);
  for (let i = 0; i < 6; i++) noise(a, { type: 'bandpass', f: 180, q: 1, dur: 0.07, vol: 0.25, at: end - 0.35 + i * 0.05 });
  if (big) {
    [C.C5, C.E5, C.G5, C.C6].forEach((f, i) => brass(a, f, end + 1.0 + i * 0.12, i === 3 ? 1.4 : 0.11, 0.12));
    [C.C4, C.E4, C.G4, C.C5].forEach((f) => brass(a, f, end + 1.36, 1.6, 0.06));
    boom(a, end + 1.36, 1.2);
    crash(a, end + 1.36, 2);
    sparkle(a, end + 1.4, 12, 0.06);
  } else sparkle(a, end + 0.1, 6, 0.06);
}

function sadTrombone(a: A) {
  [[233, 0, 0.32], [220, 0.36, 0.32], [208, 0.72, 0.32], [196, 1.08, 1.0]].forEach(([f, at, d], i) => brass(a, f, at, d, 0.22, i === 3 ? 8 : 0));
}

let stingerEl: HTMLAudioElement | null = null;
/** Plays a recorded stinger if there is one; false when there isn't (or it can't play). */
function playStinger(name: string): boolean {
  const url = stinger(name);
  if (!url || typeof Audio === 'undefined') return false;
  try {
    stingerEl?.pause();
    const el = new Audio(url);
    el.volume = 0.8;
    stingerEl = el;
    const p = el.play() as Promise<void> | undefined;
    p?.catch?.(() => undefined);
    return true;
  } catch {
    return false;
  }
}

/** Plays one of Smash Quest's sounds. */
export function playBq(sound: BqSound, cue: BqCue = {}): void {
  if (sound === 'win' || sound === 'win-big') {
    if (playStinger(sound === 'win-big' ? 'bq-victory-big' : 'bq-victory')) return;
  }
  if (sound === 'lose' && playStinger('bq-defeat')) return;
  const a = audio();
  if (!a) return;
  try {
    const hero = cue.hero ?? 'knight';
    const times = cue.times ?? 1;
    switch (sound) {
      case 'tap': {
        const v = pick('tap', 3);
        tone(a, { type: v === 2 ? 'triangle' : 'sine', f: jitter([520, 700, 880][v]), to: [1040, 1100, 1320][v], dur: 0.07, vol: 0.3 });
        break;
      }
      case 'pick':
        [C.C5, C.E5, C.G5].forEach((f, i) => tone(a, { type: 'triangle', f, dur: 0.14, vol: 0.22, at: i * 0.06 }));
        sparkle(a, 0.2, 3);
        break;
      case 'smash': {
        const fns = SMASHES[hero];
        fns[pick(`smash-${hero}`, fns.length)](a, rand(0.9, 1.15));
        break;
      }
      case 'big': {
        const fns = SMASHES[hero];
        whoosh(a, 0, 0.14, true, 0.3);
        fns[pick(`smash-${hero}`, fns.length)](a, 0.8);
        boom(a, 0.08, times >= 3 ? 1.1 : 0.8);
        if (times >= 3) [C.C4, C.E4, C.G4].forEach((f) => brass(a, f * 2, 0.1, 0.35, 0.08));
        sparkle(a, 0.15, times >= 3 ? 6 : 3);
        break;
      }
      case 'mega':
        whoosh(a, 0, 0.25, true, 0.4);
        [466, 554, 698].forEach((f) => { brass(a, f, 0.05, 0.22, 0.07); brass(a, f, 0.32, 0.22, 0.07); brass(a, f, 0.6, 0.5, 0.08); });
        boom(a, 0.25, 1.6);
        crash(a, 0.25, 1.8, 0.22);
        sparkle(a, 0.5, 10, 0.07);
        break;
      case 'special':
        SPECIALS[hero](a);
        break;
      case 'swing': {
        const v = pick('swing', 3);
        whoosh(a, 0, 0.16, v !== 1, 0.32);
        growl(a, cue, 0.02);
        thud(a, 0.18, cue.big ? 0.6 : 0.85);
        if (v === 2) tone(a, { f: 900, to: 300, dur: 0.2, vol: 0.08, at: 0.2 });
        break;
      }
      case 'ouch': {
        // The hero gets smashed: a thump and a cartoon "boing-oof".
        const v = pick('ouch', 3);
        thud(a, 0, 0.8);
        if (v === 0) tone(a, { f: 600, to: 150, dur: 0.4, vol: 0.14, wobble: 50, wobbleHz: 18, at: 0.05 });
        if (v === 1) slideWhistle(a, 1200, 350, 0.05, 0.35);
        if (v === 2) [880, 660, 440].forEach((f, i) => tone(a, { type: 'triangle', f, dur: 0.12, vol: 0.1, at: 0.08 + i * 0.09 }));
        growl(a, cue, 0.1);
        break;
      }
      case 'miss': {
        const v = pick('miss', 2);
        whoosh(a, 0, 0.2, v === 0, 0.45);
        slideWhistle(a, v === 0 ? 900 : 700, v === 0 ? 260 : 200, 0.12, 0.5, 0.2);
        break;
      }
      case 'boost':
        if (times >= 10) {
          // ABSURD: three air horn blasts.
          [0, 0.22, 0.44].forEach((at, i) => [466, 554, 698].forEach((f) => brass(a, f, at, i === 2 ? 0.6 : 0.18, 0.07)));
          sparkle(a, 0.5, 8);
        } else if (times >= 3) {
          for (let i = 0; i < 10; i++) noise(a, { type: 'bandpass', f: 220, dur: 0.06, vol: 0.18 + i * 0.02, at: i * 0.045 });
          [C.G4, C.C5, C.E5].forEach((f, i) => brass(a, f, 0.45 + i * 0.09, i === 2 ? 0.4 : 0.09, 0.09));
        } else if (times >= 2) {
          [C.C5, C.G5].forEach((f, i) => tone(a, { type: 'triangle', f, dur: 0.18, vol: 0.22, at: i * 0.1 }));
          sparkle(a, 0.15, 3);
        } else {
          tone(a, { type: 'triangle', f: jitter(C.G5, 0.03), dur: 0.15, vol: 0.1 });
        }
        break;
      case 'appear':
        whoosh(a, 0, 0.25, false, 0.25);
        growl(a, cue, 0.15, true);
        if (cue.big) boom(a, 0.1, 1);
        break;
      case 'trainer':
        for (let i = 0; i < 14; i++) noise(a, { type: 'bandpass', f: 160, dur: 0.06, vol: 0.15 + i * 0.015, at: i * 0.05 });
        boom(a, 0.75, 1.2);
        [C.G3, C.C4].forEach((f, i) => brass(a, f, 0.75 + i * 0.25, i ? 0.7 : 0.22, 0.12));
        growl(a, { ...cue, big: true }, 1.4, true);
        break;
      case 'win':
      case 'win-big':
        fanfare(a, sound === 'win-big');
        break;
      case 'lose':
        sadTrombone(a);
        break;
      case 'chest':
        // A creaky lid, then coins and a twinkle.
        tone(a, { type: 'sawtooth', f: 110, to: 170, dur: 0.45, vol: 0.06, wobble: 25, wobbleHz: 23, lowpass: 900 });
        for (let i = 0; i < 9; i++) tone(a, { type: 'square', f: jitter(i % 2 ? 1976 : 1480, 0.03), dur: 0.09, vol: 0.08, at: 0.5 + i * rand(0.05, 0.09), lowpass: 6000 });
        sparkle(a, 0.6, 8);
        break;
      case 'levelup':
        [C.C5, C.E5, C.G5, C.C6, C.E5, C.G5, C.C6].forEach((f, i) => tone(a, { type: 'square', f, dur: 0.1, vol: 0.05, at: i * 0.07, lowpass: 5000 }));
        [C.C4, C.E4, C.G4, C.C5].forEach((f) => brass(a, f, 0.5, 1.0, 0.06));
        crash(a, 0.5, 1.2, 0.12);
        sparkle(a, 0.55, 8);
        break;
      case 'buy':
        tone(a, { type: 'square', f: 988, dur: 0.07, vol: 0.11, lowpass: 6000 });
        tone(a, { type: 'square', f: 1319, dur: 0.3, vol: 0.11, at: 0.07, lowpass: 6000 });
        sparkle(a, 0.12, 4);
        break;
      case 'wear': {
        const v = pick('wear', 2);
        whoosh(a, 0, 0.12, v === 0, 0.35);
        tone(a, { type: 'triangle', f: v ? C.E5 : C.G5, dur: 0.18, vol: 0.2, at: 0.1 });
        break;
      }
    }
  } catch {
    // No sound on this device. That's fine.
  }
}

/**
 * Iron Thunder's sounds, made in the browser (no files: Stage 5 adds music and Chief's voice), played only with the sound
 * switch on: a V8 rumble that rises with speed (deeper for heavy cars), countdown beeps, boost whooshes, bumps, scrapes,
 * landings and the tow crane.
 */
let context: AudioContext | null = null;
const ctx = (): AudioContext | null => {
  try {
    context ??= new AudioContext();
    if (context.state === 'suspended') void context.resume();
    return context;
  } catch {
    return null;
  }
};

function note(from: number, to: number, seconds: number, volume: number, type: OscillatorType, delay = 0) {
  const c = ctx();
  if (!c) return;
  const at = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), at + seconds);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + Math.min(0.02, seconds / 4));
  gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  osc.connect(gain).connect(c.destination);
  osc.start(at);
  osc.stop(at + seconds + 0.02);
}

let noiseBuffer: AudioBuffer | null = null;
function noise(seconds: number, volume: number, fromHz: number, toHz: number, delay = 0, type: BiquadFilterType = 'bandpass') {
  const c = ctx();
  if (!c) return;
  const at = c.currentTime + delay;
  if (!noiseBuffer) {
    noiseBuffer = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const src = c.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = c.createBiquadFilter();
  filter.type = type;
  filter.Q.value = 1.2;
  filter.frequency.setValueAtTime(fromHz, at);
  filter.frequency.exponentialRampToValueAtTime(toHz, at + seconds);
  const gain = c.createGain();
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  src.connect(filter).connect(gain).connect(c.destination);
  src.start(at);
  src.stop(at + seconds);
}

export type IronSound =
  | 'beep' | 'go' | 'launch' | 'stall' | 'boost-blue' | 'boost-orange' | 'pad' | 'can' | 'slip' | 'bump' | 'scrape'
  | 'crash' | 'land' | 'tow' | 'lap' | 'finish' | 'click';

export function ironSound(s: IronSound): void {
  switch (s) {
    case 'beep': return note(520, 520, 0.22, 0.18, 'square');
    case 'go': return note(1040, 1040, 0.5, 0.2, 'square');
    case 'launch': noise(0.6, 0.35, 400, 3000); return note(90, 260, 0.5, 0.16, 'sawtooth');
    case 'stall': note(120, 40, 0.5, 0.2, 'sawtooth'); return noise(0.3, 0.2, 300, 120);
    case 'boost-blue': noise(0.7, 0.3, 600, 2600); return note(300, 700, 0.4, 0.08, 'sawtooth');
    case 'boost-orange': noise(1, 0.4, 500, 3500); note(200, 900, 0.6, 0.1, 'sawtooth'); return note(400, 1200, 0.4, 0.06, 'square', 0.1);
    case 'pad': noise(0.5, 0.3, 800, 4000); return note(400, 1000, 0.3, 0.08, 'triangle');
    case 'can': note(880, 1320, 0.12, 0.12, 'triangle'); return note(1320, 1760, 0.12, 0.1, 'triangle', 0.08);
    case 'slip': return noise(0.8, 0.25, 2000, 500);
    case 'bump': note(90, 40, 0.25, 0.35, 'sine'); return noise(0.15, 0.3, 900, 300);
    case 'scrape': return noise(0.25, 0.15, 3500, 2000, 0, 'highpass');
    case 'crash': note(70, 30, 0.5, 0.45, 'sine'); noise(0.5, 0.45, 1500, 200); return noise(0.3, 0.2, 5000, 3000, 0.05, 'highpass');
    case 'land': note(80, 35, 0.3, 0.35, 'sine'); return noise(0.2, 0.2, 500, 150);
    case 'tow': note(200, 600, 1.1, 0.08, 'triangle'); return noise(1.1, 0.08, 300, 900);
    case 'lap': note(660, 660, 0.12, 0.12, 'square'); return note(990, 990, 0.2, 0.12, 'square', 0.12);
    case 'finish': [523, 659, 784, 1047].forEach((f, i) => note(f, f, 0.35, 0.14, 'square', i * 0.12)); return;
    case 'click': return note(700, 900, 0.06, 0.08, 'triangle');
  }
}

/** The player's engine: a growl from two detuned saws through a low-pass, pitched by speed. */
export interface Engine {
  update(speed: number, throttle: number, boost: number): void;
  stop(): void;
}

export function makeEngine(heavy: boolean, muscle: boolean): Engine | null {
  const c = ctx();
  if (!c) return null;
  const base = heavy ? 38 : muscle ? 48 : 62;
  const a = c.createOscillator();
  const b = c.createOscillator();
  const sub = c.createOscillator();
  a.type = 'sawtooth';
  b.type = 'sawtooth';
  sub.type = 'square';
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 400;
  filter.Q.value = 4;
  const gain = c.createGain();
  gain.gain.value = 0;
  a.connect(filter);
  b.connect(filter);
  sub.connect(filter);
  filter.connect(gain).connect(c.destination);
  a.start();
  b.start();
  sub.start();
  let stopped = false;
  return {
    update(speed, throttle, boost) {
      if (stopped) return;
      const t = c.currentTime;
      const v = Math.abs(speed);
      // Gears: the pitch climbs and drops back as the speed passes each shift point.
      const gear = Math.min(4, Math.floor(v / 8));
      const inGear = (v - gear * 8) / 8;
      const f = base * (1 + gear * 0.35 + inGear * 0.9) + boost * 4;
      a.frequency.setTargetAtTime(f, t, 0.05);
      b.frequency.setTargetAtTime(f * 1.012, t, 0.05);
      sub.frequency.setTargetAtTime(f / 2, t, 0.05);
      filter.frequency.setTargetAtTime(300 + v * 40 + (throttle > 0 ? 500 : 0) + boost * 120, t, 0.08);
      gain.gain.setTargetAtTime(0.05 + (throttle > 0 ? 0.05 : 0.015) + Math.min(0.04, boost * 0.005), t, 0.1);
    },
    stop() {
      if (stopped) return;
      stopped = true;
      gain.gain.setTargetAtTime(0, c.currentTime, 0.05);
      const end = c.currentTime + 0.3;
      a.stop(end);
      b.stop(end);
      sub.stop(end);
    },
  };
}

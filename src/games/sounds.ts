/**
 * Tiny move and capture sounds, made in the browser (no sound files to download).
 * Only played when the student has switched sound on with the mute button.
 */
import { sharedAudio } from '../lib/audio';

let context: AudioContext | null = null;

/** One note that slides from `frequency` to `frequency * slide` (0.6 is a gentle drop). */
function tone(frequency: number, duration: number, volume: number, type: OscillatorType, slide = 0.6) {
  try {
    context = sharedAudio();
    if (!context) return;
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * slide, now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + duration);
  } catch {
    // No sound available on this device. That's fine.
  }
}

/**
 * Star Trader's warp jump (about 1.6 s, the length of the warp picture): a rushing whoosh of noise that sweeps up,
 * an engine note climbing under it, then a bright shimmer as the ship drops out at the new planet.
 */
function warp() {
  try {
    context = sharedAudio();
    if (!context) return;
    const ctx = context;
    const now = ctx.currentTime;
    const len = 1.5;
    // The rush: white noise through a band-pass filter that sweeps from low to high.
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 2.5;
    filter.frequency.setValueAtTime(200, now);
    filter.frequency.exponentialRampToValueAtTime(4000, now + len * 0.85);
    const rush = ctx.createGain();
    rush.gain.setValueAtTime(0.001, now);
    rush.gain.exponentialRampToValueAtTime(0.35, now + len * 0.7);
    rush.gain.exponentialRampToValueAtTime(0.001, now + len);
    noise.connect(filter).connect(rush).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + len);
    // The engine: a low note climbing up and up, with a fast wobble.
    const engine = ctx.createOscillator();
    engine.type = 'sawtooth';
    engine.frequency.setValueAtTime(70, now);
    engine.frequency.exponentialRampToValueAtTime(900, now + len * 0.9);
    const wobble = ctx.createOscillator();
    wobble.frequency.setValueAtTime(6, now);
    wobble.frequency.linearRampToValueAtTime(30, now + len);
    const depth = ctx.createGain();
    depth.gain.value = 25;
    wobble.connect(depth).connect(engine.frequency);
    const hum = ctx.createGain();
    hum.gain.setValueAtTime(0.001, now);
    hum.gain.exponentialRampToValueAtTime(0.09, now + len * 0.5);
    hum.gain.exponentialRampToValueAtTime(0.001, now + len * 0.95);
    engine.connect(hum).connect(ctx.destination);
    engine.start(now);
    wobble.start(now);
    engine.stop(now + len);
    wobble.stop(now + len);
  } catch {
    // No sound available on this device. That's fine.
  }
  // Out of warp: a quick shimmer.
  [1568, 2093, 2637, 3136].forEach((f, i) => setTimeout(() => tone(f, 0.25, 0.07, 'sine', 0.98), 1350 + i * 45));
}

/**
 * 'warp' is Star Trader's jump between planets.
 * 'alert' is check in chess, and a new king in checkers. 'dice' to 'cosmic' are for
 * Wormholes & Black Holes; 'flick', 'tap' and 'knock' are for 101. 'door' to 'chest' are for
 * the Maths Monsters map: a door, a talk blip, the wild-battle flash, the healing jingle,
 * the badge fanfare and a chest. 'medal' is the chime for a new achievement (the earn moment).
 */
export type GameSound =
  | 'move'
  | 'capture'
  | 'alert'
  | 'win'
  | 'end'
  | 'dice'
  | 'hop'
  | 'wormhole'
  | 'black-hole'
  | 'item'
  | 'zap'
  | 'shield'
  | 'cosmic'
  | 'flick'
  | 'tap'
  | 'knock'
  | 'door'
  | 'blip'
  | 'flash'
  | 'heal'
  | 'badge'
  | 'chest'
  | 'freeze'
  | 'boom'
  | 'swap'
  | 'portal'
  | 'wheel'
  | 'rewind'
  | 'chaos'
  | 'draw'
  | 'medal'
  | 'warp'
  | 'rare'
  | 'ultra'
  | 'shiny'
  | 'shiny-max'
  | 'siren';

export function playSound(sound: GameSound) {
  switch (sound) {
    case 'move':
      return tone(520, 0.08, 0.15, 'triangle');
    case 'capture':
      return tone(240, 0.16, 0.25, 'square');
    case 'alert':
      tone(700, 0.1, 0.15, 'triangle');
      return setTimeout(() => tone(900, 0.12, 0.15, 'triangle'), 110);
    case 'win':
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.18, 0.18, 'triangle'), i * 120));
      return;
    case 'end':
      return tone(330, 0.3, 0.18, 'sine');
    case 'dice':
      // A quick rattle: four short clicks.
      [0, 50, 105, 165].forEach((ms, i) => setTimeout(() => tone(300 + i * 60, 0.04, 0.12, 'square', 0.9), ms));
      return;
    case 'hop':
      return tone(660, 0.05, 0.07, 'triangle', 1.3);
    case 'wormhole':
      // Up and away.
      return tone(260, 0.55, 0.16, 'sine', 4);
    case 'black-hole':
      // Down the drain.
      return tone(520, 0.7, 0.18, 'sawtooth', 0.2);
    case 'item':
      [880, 1175, 1568].forEach((f, i) => setTimeout(() => tone(f, 0.12, 0.12, 'triangle', 1), i * 70));
      return;
    case 'zap':
      return tone(1200, 0.18, 0.12, 'square', 0.3);
    case 'siren':
      // Star Trader's alien alarm: two rising-and-falling wails.
      [0, 900].forEach((ms) => {
        setTimeout(() => tone(480, 0.45, 0.1, 'sawtooth', 1.8), ms);
        setTimeout(() => tone(860, 0.45, 0.1, 'sawtooth', 0.56), ms + 450);
      });
      return;
    case 'shield':
      tone(440, 0.3, 0.14, 'sine', 1.5);
      return setTimeout(() => tone(660, 0.25, 0.12, 'sine', 1.5), 90);
    case 'cosmic':
      [392, 523, 659].forEach((f, i) => setTimeout(() => tone(f, 0.35, 0.12, 'sine', 1.02), i * 140));
      return;
    case 'flick':
      // A card slid off a pile.
      return tone(900, 0.06, 0.08, 'triangle', 1.6);
    case 'tap':
      // A card put down.
      return tone(330, 0.07, 0.14, 'triangle', 0.7);
    case 'knock':
      // Knock knock.
      tone(180, 0.09, 0.3, 'square', 0.5);
      return setTimeout(() => tone(180, 0.09, 0.3, 'square', 0.5), 170);
    case 'door':
      // A latch, then the door swinging.
      tone(200, 0.07, 0.2, 'square', 0.6);
      return setTimeout(() => tone(150, 0.16, 0.14, 'triangle', 1.5), 80);
    case 'blip':
      // A tiny voice blip for each line of talk.
      return tone(720, 0.04, 0.07, 'square', 1.15);
    case 'flash':
      // A wild monster! Up and up.
      return [0, 90, 180].forEach((ms, i) => setTimeout(() => tone(330 + i * 140, 0.14, 0.14, 'square', 1.4), ms));
    case 'heal':
      [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => tone(f, 0.22, 0.14, 'triangle', 1.01), i * 95));
      return;
    case 'badge':
      // A short fanfare: three quick notes, then up to the top.
      [[523, 0, 0.12], [523, 120, 0.12], [523, 240, 0.12], [659, 380, 0.2], [784, 580, 0.2], [1047, 780, 0.55]].forEach(([f, ms, len]) => setTimeout(() => tone(f, len, 0.18, 'triangle', 1.01), ms));
      return;
    case 'chest':
      // The lid creaks open, then a sparkle.
      tone(140, 0.18, 0.18, 'square', 0.55);
      return [880, 1175, 1568, 2093].forEach((f, i) => setTimeout(() => tone(f, 0.14, 0.1, 'triangle', 1), 200 + i * 70));
    case 'freeze':
      // Icy twinkle going up.
      [1568, 2093, 2637].forEach((f, i) => setTimeout(() => tone(f, 0.12, 0.08, 'sine', 0.9), i * 60));
      return;
    case 'boom':
      tone(120, 0.35, 0.3, 'sawtooth', 0.3);
      return setTimeout(() => tone(70, 0.3, 0.3, 'square', 0.5), 60);
    case 'swap':
      // Whoosh up, whoosh down.
      tone(300, 0.18, 0.12, 'sine', 2.5);
      return setTimeout(() => tone(750, 0.18, 0.12, 'sine', 0.4), 150);
    case 'portal':
      // A swirl: up, down, up.
      tone(280, 0.2, 0.12, 'sine', 2);
      setTimeout(() => tone(700, 0.2, 0.12, 'sine', 0.5), 130);
      return setTimeout(() => tone(380, 0.25, 0.12, 'sine', 2), 260);
    case 'wheel':
      // A roulette wheel slowing down: clicks further and further apart, then a ding.
      [0, 70, 150, 250, 380, 540].forEach((ms) => setTimeout(() => tone(500, 0.03, 0.1, 'square', 1), ms));
      return setTimeout(() => tone(1175, 0.25, 0.14, 'triangle', 1), 700);
    case 'rewind':
      // A tape rewinding: a fast sweep down.
      return tone(900, 0.6, 0.14, 'sawtooth', 0.15);
    case 'chaos':
      // A rumble, then a surprised ding.
      tone(90, 0.4, 0.25, 'sawtooth', 0.7);
      return setTimeout(() => tone(988, 0.2, 0.12, 'triangle', 1), 300);
    case 'draw':
      return tone(392, 0.4, 0.14, 'sine', 0.8);
    case 'warp':
      return warp();
    case 'medal':
      // A bright chime: a quick sparkle up, then a ringing top note.
      [1047, 1319, 1568].forEach((f, i) => setTimeout(() => tone(f, 0.12, 0.12, 'triangle', 1), i * 70));
      return setTimeout(() => tone(2093, 0.7, 0.1, 'sine', 1), 220);
    case 'rare':
      // Maths Monsters: a rare monster! A swoosh up, a quick run of notes and a ringing top.
      tone(300, 0.25, 0.12, 'sine', 3);
      [659, 880, 1175].forEach((f, i) => setTimeout(() => tone(f, 0.12, 0.14, 'triangle', 1), 120 + i * 80));
      return setTimeout(() => tone(1568, 0.6, 0.12, 'triangle', 1), 380);
    case 'ultra':
      // An ultra rare: a boom, then a bright fanfare to a long top note.
      tone(110, 0.4, 0.25, 'sawtooth', 0.4);
      [[523, 120, 0.12], [659, 220, 0.12], [784, 320, 0.12], [1047, 440, 0.18], [784, 620, 0.1], [1047, 720, 0.7]].forEach(([f, ms, len]) => setTimeout(() => tone(f, len, 0.17, 'triangle', 1.01), ms));
      return setTimeout(() => tone(2093, 0.6, 0.06, 'sine', 1), 760);
    case 'shiny':
      // A shiny: a twinkly glissando up, twice, then a sparkling chord.
      [1319, 1568, 1976, 2349, 2637, 3136].forEach((f, i) => setTimeout(() => tone(f, 0.1, 0.08, 'sine', 1), i * 45));
      [1568, 1976, 2349, 2637, 3136, 3951].forEach((f, i) => setTimeout(() => tone(f, 0.1, 0.07, 'sine', 1), 320 + i * 45));
      return [1047, 1319, 1568, 2093].forEach((f) => setTimeout(() => tone(f, 0.8, 0.06, 'triangle', 1), 640));
    case 'shiny-max':
      // Shiny and rare: the boom and fanfare with the twinkles over the top.
      playSound('ultra');
      [2349, 2637, 3136, 3520, 3951].forEach((f, i) => setTimeout(() => tone(f, 0.1, 0.06, 'sine', 1), 300 + i * 50));
      return [2637, 3136, 3951, 4699].forEach((f, i) => setTimeout(() => tone(f, 0.12, 0.06, 'sine', 1), 900 + i * 50));
  }
}

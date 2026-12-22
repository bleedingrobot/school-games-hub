/** Delivery Dash's sounds, made in the browser (no files): the engine and tyres (from the original), bumps, gates and cheers. */
import { sharedAudio } from '../../lib/audio';
import { BOOST_MAX_SPEED } from '../../../shared/dash/city/vehicle';
import { drivingTelemetry, impact, ownPose } from './city3d/driving-state';
import type { LiveSound } from './city3d/live';

export type DashSound = LiveSound | 'win' | 'lose' | 'reward';

let noise: AudioBuffer | null = null;
function hiss(ac: AudioContext): AudioBuffer {
  if (noise) return noise;
  noise = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.4), ac.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noise;
}
function tone(ac: AudioContext, from: number, to: number, secs: number, loud: number, type: OscillatorType = 'triangle', wait = 0) {
  const t = ac.currentTime + wait;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + secs);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(loud, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + secs);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + secs + 0.02);
}
const MAKE: Record<DashSound, (ac: AudioContext) => void> = {
  gate: (a) => { tone(a, 660, 660, 0.1, 0.16); tone(a, 990, 990, 0.2, 0.16, 'triangle', 0.08); },
  pickup: (a) => { tone(a, 300, 620, 0.14, 0.18); tone(a, 780, 780, 0.12, 0.12, 'triangle', 0.12); },
  dropoff: (a) => [660, 830, 990].forEach((f, i) => tone(a, f, f, 0.16, 0.16, 'triangle', i * 0.08)),
  count: (a) => tone(a, 440, 440, 0.14, 0.2),
  go: (a) => tone(a, 880, 880, 0.4, 0.24),
  cell: (a) => tone(a, 180, 900, 0.35, 0.12, 'sawtooth'),
  reward: (a) => tone(a, 320 + drivingTelemetry.rewardTier * 70, 520 + drivingTelemetry.rewardTier * 150, 0.18, 0.07, 'square'),
  win: (a) => [523, 659, 784, 1047].forEach((f, i) => tone(a, f, f, 0.24, 0.2, 'triangle', i * 0.11)),
  lose: (a) => [392, 349, 330].forEach((f, i) => tone(a, f, f, 0.26, 0.14, 'triangle', i * 0.16)),
};

export function play(name: DashSound) {
  const ac = sharedAudio();
  if (ac && ac.state === 'running') MAKE[name](ac);
}

function bump(ac: AudioContext) {
  const t = ac.currentTime;
  const s = ac.createBufferSource();
  s.buffer = hiss(ac);
  const f = ac.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.setValueAtTime(impact.landing ? 320 : 1200 + impact.strength * 3700, t);
  f.frequency.exponentialRampToValueAtTime(105, t + 0.16);
  const g = ac.createGain();
  g.gain.setValueAtTime(impact.strength * 0.24, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.29);
  s.connect(f).connect(g).connect(ac.destination);
  s.start(t);
}

/** The engine, tyres and bumps, until it is stopped. `on`: the car is on the road and the sound is on. */
export function startEngine(on: () => boolean): () => void {
  let parts: { engine: OscillatorNode; filter: BiquadFilterNode; loud: GainNode; tyre: OscillatorNode; squeal: GainNode } | null = null;
  let heardBump = impact.sequence;
  let heardReward = drivingTelemetry.rewardSequence;
  const timer = window.setInterval(() => {
    const ac = sharedAudio();
    if (!ac || ac.state !== 'running') return;
    const now = ac.currentTime;
    if (!parts) {
      const engine = ac.createOscillator();
      engine.type = 'sawtooth';
      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      const loud = ac.createGain();
      loud.gain.value = 0;
      engine.connect(filter).connect(loud).connect(ac.destination);
      engine.start();
      const tyre = ac.createOscillator();
      tyre.type = 'triangle';
      const squeal = ac.createGain();
      squeal.gain.value = 0;
      tyre.connect(squeal).connect(ac.destination);
      tyre.start();
      parts = { engine, filter, loud, tyre, squeal };
    }
    const playing = on();
    const fast = Math.min(1, ownPose.speed / BOOST_MAX_SPEED);
    parts.engine.frequency.setTargetAtTime(48 + fast * 96, now, 0.045);
    parts.filter.frequency.setTargetAtTime(260 + fast * 920 + (drivingTelemetry.boosting ? 420 : 0) + drivingTelemetry.rushTier * 160, now, 0.04);
    parts.loud.gain.setTargetAtTime(playing ? 0.012 + fast * 0.018 : 0, now, 0.08);
    parts.tyre.frequency.setTargetAtTime(360 + fast * 190, now, 0.035);
    parts.squeal.gain.setTargetAtTime(playing && drivingTelemetry.drifting ? 0.008 : 0, now, 0.035);
    if (impact.sequence !== heardBump) {
      heardBump = impact.sequence;
      if (playing) bump(ac);
    }
    if (heardReward !== drivingTelemetry.rewardSequence) {
      heardReward = drivingTelemetry.rewardSequence;
      if (playing) play('reward');
    }
  }, 50);
  return () => {
    window.clearInterval(timer);
    parts?.engine.stop();
    parts?.tyre.stop();
  };
}

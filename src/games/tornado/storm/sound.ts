// Wind beds that cross-fade with the storm's size, one-shots for what breaks, distant thunder and two music loops. Games Hub: on plain Web
// Audio (the original used Babylon's), started by the first tap, with the loops' ends blended into their starts so they never click.
import { assetUrl } from "./engine/assets";
import { tuning } from "./engine/tuning";

type Bed = "wind-small" | "wind-medium" | "wind-huge" | "debris-swirl" | "rain";
const BEDS: Bed[] = ["wind-small", "wind-medium", "wind-huge", "debris-swirl", "rain"];
/** Shots by group: files, loudness, shortest gap between two in seconds. */
const SHOTS = {
  wood: { files: ["wood-1", "wood-2", "wood-3", "wood-4"], gain: 0.5, gap: 0.07 },
  metal: { files: ["metal-1", "metal-2", "metal-3", "metal-4"], gain: 0.42, gap: 0.1 },
  glass: { files: ["glass-1", "glass-2"], gain: 0.45, gap: 0.12 },
  brick: { files: ["brick-1", "collapse-1"], gain: 0.5, gap: 0.12 },
  collapse: { files: ["collapse-1", "collapse-2"], gain: 0.9, gap: 0.3 },
  huge: { files: ["collapse-huge"], gain: 1, gap: 0.6 },
  thud: { files: ["thud-1", "thud-3"], gain: 0.4, gap: 0.12 },
  crash: { files: ["thud-2"], gain: 0.55, gap: 0.2 },
  whoosh: { files: ["whoosh-1", "whoosh-2"], gain: 0.35, gap: 0.16 },
  zap: { files: ["zap"], gain: 0.55, gap: 0.15 },
  thunder: { files: ["thunder-1", "thunder-3"], gain: 0.5, gap: 0.5 },
  crack: { files: ["thunder-2"], gain: 0.45, gap: 0.5 },
  siren: { files: ["siren"], gain: 0.14, gap: 5 },
  surge: { files: ["surge"], gain: 0.95, gap: 0.5 },
  ready: { files: ["surge-ready"], gain: 0.5, gap: 0.5 },
  grow: { files: ["grow"], gain: 0.8, gap: 0.5 },
  tap: { files: ["ui-tap"], gain: 0.5, gap: 0.04 },
  star: { files: ["star"], gain: 0.5, gap: 0.05 },
  end: { files: ["end"], gain: 0.8, gap: 1 },
} as const;
export type Shot = keyof typeof SHOTS;
type Track = "menu" | "chase" | "";

interface Loop { gain: GainNode; source: AudioBufferSourceNode; level: number }
const BLEND = 0.5;

export class StormSound {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private beds = new Map<string, Loop>();
  private shots = new Map<string, AudioBuffer>();
  private last = new Map<Shot, number>();
  private playing: Track = "";
  private clock = 0;
  private since = 0;
  private surging = false;
  private on = true;
  music = true;

  constructor() {
    const start = () => {
      if (!this.context) void this.load();
      else if (this.context.state !== "running" && !document.hidden) void this.context.resume();
    };
    for (const type of ["pointerdown", "keydown", "touchend"]) window.addEventListener(type, start, { capture: true });
    document.addEventListener("visibilitychange", () => {
      if (!this.context) return;
      if (document.hidden) void this.context.suspend();
      else void this.context.resume();
    });
  }

  setOn(on: boolean) {
    this.on = on;
    if (this.master && this.context) this.master.gain.setTargetAtTime(on ? 1 : 0, this.context.currentTime, 0.05);
  }

  private async load() {
    const context = (this.context = new AudioContext());
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.ratio.value = 8;
    this.master = context.createGain();
    this.master.gain.value = this.on ? 1 : 0;
    this.master.connect(limiter).connect(context.destination);
    const get = async (path: string) => context.decodeAudioData(await (await fetch(assetUrl(path))).arrayBuffer());
    const quietly = (work: Promise<unknown>) => work.catch((error) => console.warn("sound", error));
    const loop = async (name: string, path: string) => {
      const source = context.createBufferSource();
      source.buffer = seamless(context, await get(path));
      source.loop = true;
      const gain = context.createGain();
      gain.gain.value = 0;
      source.connect(gain).connect(this.master!);
      source.start();
      this.beds.set(name, { gain, source, level: 0 });
    };
    // What is heard first comes first.
    await Promise.all(["ui-tap", "siren"].map((name) => quietly(get(`sfx/${name}.mp3`).then((b) => this.shots.set(name, b)))));
    await quietly(loop("menu", "music/menu.mp3"));
    await Promise.all(BEDS.map((name) => quietly(loop(name, `sfx/${name}.mp3`))));
    await Promise.all([...new Set(Object.values(SHOTS).flatMap((s) => [...s.files]))].map((name) => quietly(get(`sfx/${name}.mp3`).then((b) => this.shots.set(name, b)))));
    await quietly(loop("chase", "music/chase.mp3"));
  }

  play(name: Shot, volume = 1, rate = 1) {
    const { context, master } = this;
    if (!context || !master || !this.on || context.state !== "running") return;
    const shot = SHOTS[name];
    const now = context.currentTime;
    if (now - (this.last.get(name) ?? -9) < shot.gap) return;
    this.last.set(name, now);
    const buffer = this.shots.get(shot.files[Math.floor(Math.random() * shot.files.length)]);
    if (!buffer) return;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate * (0.92 + Math.random() * 0.16);
    const gain = context.createGain();
    gain.gain.value = Math.min(1, shot.gain * volume);
    source.connect(gain).connect(master);
    source.start();
  }

  track(name: Track) {
    this.playing = name;
  }

  private fade(name: string, target: number, k: number) {
    const loop = this.beds.get(name);
    if (!loop || !this.context) return;
    const next = loop.level + (target - loop.level) * k;
    if (Math.abs(next - loop.level) < 0.001) return;
    loop.level = next;
    loop.gain.gain.setTargetAtTime(next, this.context.currentTime, 0.06);
  }

  update(dt: number, growth: number, activity: number, surge: boolean, loud: number) {
    this.clock += dt;
    this.since += dt;
    if (this.since < 0.12) return;
    const k = 1 - Math.exp(-this.since * 2.2);
    this.since = 0;
    const g = growth + (surge ? 0.25 : 0);
    const v = tuning.number("wind_volume", 0.75) * loud;
    const bell = (c: number, w: number) => Math.max(0, 1 - Math.abs(g - c) / w);
    this.fade("wind-small", v * (0.5 * bell(0, 0.5) + 0.12), k);
    this.fade("wind-medium", v * (0.2 + 0.6 * bell(0.4, 0.5)), k);
    this.fade("wind-huge", v * Math.min(1, Math.max(0.08, (g - 0.15) * 1.25)), k);
    this.fade("debris-swirl", v * 0.6 * Math.min(1, activity), k);
    this.fade("rain", v * 0.12, k);
    const music = this.music ? tuning.number("music_volume", 0.34) : 0;
    for (const name of ["menu", "chase"]) this.fade(name, name === this.playing ? music : 0, k * 0.6);
    if (surge === this.surging) return;
    this.surging = surge;
    for (const name of ["wind-small", "wind-medium", "wind-huge"]) {
      const bed = this.beds.get(name);
      if (bed && this.context) bed.source.playbackRate.setTargetAtTime(surge ? 1.14 : 1, this.context.currentTime, 0.2);
    }
  }
}

/** The last half second blended over the first, and cut off: the loop then has no seam. */
function seamless(context: AudioContext, b: AudioBuffer) {
  const n = Math.min(Math.floor(BLEND * b.sampleRate), Math.floor(b.length / 4));
  const out = context.createBuffer(b.numberOfChannels, b.length - n, b.sampleRate);
  for (let c = 0; c < b.numberOfChannels; c++) {
    const from = b.getChannelData(c);
    const to = out.getChannelData(c);
    to.set(from.subarray(0, b.length - n));
    for (let i = 0; i < n; i++) to[i] = from[i] * Math.sin((i / n) * 1.5708) + from[b.length - n + i] * Math.cos((i / n) * 1.5708);
  }
  return out;
}

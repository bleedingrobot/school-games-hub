// Cranky Coop by John Houser (MIT licence, see LICENSE.txt): github.com/john-c-houser-tech/cranky-coop. Games Hub
// changes: Matter.js and the fonts are bundled (no network), the save lives with the hub (hub.js), a few jokes are
// softened, 12 more levels, hats for the hens, and four maths moments (spare hen, bonus hen, egg bonus, new hat) that
// ask the hub for a ladder question.
import { HUB, ask, load, store, ready } from './hub.js';

ready(() => {
  'use strict';
  if (!window.Matter) { document.getElementById('nolib').hidden = false; return; }
  const { Engine, Bodies, Body, Composite, Events } = window.Matter;

  // ---------- constants ----------
  const TAU = Math.PI * 2;
  const G = 900;                 // ground surface (world y)
  const VIEW_H = 1000;           // world units of height always on screen
  const STEP = 1000 / 60;
  const GRAV = 0.001 * STEP * STEP;   // px/step² that Matter applies at gravity.y = 1
  const MAXPULL = 150, POWER = 0.15;
  const SLING = { x: 250, y: 738 };
  const IMPACT_MIN = 2.4;        // relative speed below which contacts do no damage
  const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function seeded(seed) {
    return () => {
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const MATS = {
    wood:  { density: 0.0012, hp: 45,  score: 500, friction: 0.8, restitution: 0.05 },
    glass: { density: 0.0010, hp: 16,  score: 300, friction: 0.4, restitution: 0.05 },
    stone: { density: 0.0035, hp: 150, score: 800, friction: 0.9, restitution: 0.02 },
  };
  const COONS = {
    // Games Hub: a little softer than the original (12, 30, 70) for younger players.
    coon: { r: 22, hp: 9, score: 5000 },
    hat:  { r: 24, hp: 22, score: 7000 },
    king: { r: 38, hp: 55, score: 15000 },
  };
  const HENS = {
    red:  { r: 22, density: 0.005, name: 'Clucky', tip: 'No special power. Just pure, uncut rage.',
            pal: { body: '#e0433a', dark: '#a82a24', belly: '#f8dcb4', line: '#4a1712' },
            launch: ['BAWK!', 'For the coop!', 'This one\'s for the omelettes!', 'Tell my eggs I love them!', 'WHO NEEDS WINGS?!', 'Eggs-cuse me, coming through!'] },
    zip:  { r: 18, density: 0.004, name: 'Zippy', tip: 'Tap mid-flight to dash. Great on wood.', woodBonus: 1.8,
            pal: { body: '#f5c518', dark: '#c99a0a', belly: '#fff3c0', line: '#5a3e05' },
            launch: ['Zoom zoom!', 'Gotta go fast!', 'Peep peep, baby!', 'Hold my feed!'] },
    boom: { r: 25, density: 0.006, name: 'Big Bertha', tip: 'Tap mid-flight to explode. Or just wait.',
            pal: { body: '#34303a', dark: '#1d1a22', belly: '#5d5666', line: '#0d0b10' },
            launch: ['I\'m gonna be eggs-plosive!', 'Fuse is lit, sweetie!', 'Somebody hold my bonnet!', 'BERTHA SMASH!'] },
    trip: { r: 16, density: 0.004, name: 'The Triplets', tip: 'Tap mid-flight to split into three. Glass hates them.', glassBonus: 2.2,
            pal: { body: '#4d8fe8', dark: '#2c62b5', belly: '#dcefff', line: '#122a52' },
            launch: ['Group project!', 'We\'re a package deal!', 'Three\'s a crowd!', 'Wheee times three!'] },
  };
  const ABILITY_SHOUT = { red: ['BAWK!!', 'BAAAWK!', 'I have no powers but I am FURIOUS'], zip: ['NYOOOM!', 'TURBO PEEP!'], boom: ['KA-BAWK!'], trip: ['SPLIT UP, GANG!', 'Scatter!'] };

  const TAUNTS = [
    'Nice coop. Shame if someone… ate it.', 'We\'re not stealing, we\'re recycling.', 'Bawk bawk, nugget!',
    'Your eggs were delicious. Four stars.', 'Trash is a lifestyle.', 'You call that a fort? We call it Tuesday.',
    'Come at me, drumstick.', 'Is that a bird or a throw pillow?', 'Finders keepers!',
  ];
  const MISS = ['Missed me!', 'Was that a warning shot?', 'Tickles.', 'My grandma throws better hens.', 'Wow. Riveting.', 'Did a pillow just fly by?'];
  const HURT = ['Ow, my dignity!', 'Rude!', 'I just had this fur done!', 'Okay, OKAY!', 'Hey, watch the tail!', 'My snacks!'];
  const LAST_WORDS = ['I\'m outta here!', 'Back to the bins!', 'Okay, okay, I\'m going!', 'Nooo, my leftovers!', 'Run away!', 'Worth it.'];
  const WIN_TITLES = ['Coop Justice!', 'Eggs-cellent!', 'Feathers 1, Raccoons 0', 'Fowl Play Rewarded!', 'Poultry in Motion!'];
  const WIN_SUBS = ['The raccoons have been returned to sender.', 'The henhouse is safe. For now.', 'Somewhere, an egg sheds a single tear of joy.', 'Not a single feather out of place. Okay, lots of feathers out of place.'];
  const LOSE_SUBS = ['They\'re eating your eggs with tiny forks.', 'Somewhere, a raccoon is doing a victory lap.', 'The raccoons have started a podcast about this.', 'The hens need a nap. Try again.'];

  // ---------- levels ----------
  // Builders take a bottom y ("base") so stacks read top-down like a blueprint.
  const LEVELS = [
    { name: 'Snack Shack', hens: ['red', 'red', 'red'], build(b) {
      const t = b.hut('wood', 1250, G, 150, 100);
      b.coon(1250, G); b.coon(1250, t);
      let c = b.crate('glass', 1480, G, 50); c = b.crate('glass', 1480, c, 50); b.coon(1480, c);
      b.post('wood', 1080, G, 70);
    } },
    { name: 'Greenhouse Heist', hens: ['zip', 'red', 'zip'], build(b) {
      const t1 = b.hut('glass', 1150, G, 150, 100); b.coon(1150, G);
      const t2 = b.hut('glass', 1150, t1, 150, 100); b.coon(1150, t1);
      b.coon(1150, t2);
      const t3 = b.hut('wood', 1460, G, 170, 120); b.coon(1460, G, 'hat');
      const t4 = b.hut('wood', 1460, t3, 110, 80); b.coon(1460, t3);
      b.beam('glass', 1460, t4, 110);
    } },
    { name: 'Rock Bottom', hens: ['boom', 'red', 'boom'], build(b) {
      b.post('stone', 980, G, 140, 30);
      const a = b.hut('stone', 1250, G, 190, 110); b.coon(1250, G, 'hat');
      const c = b.hut('wood', 1250, a, 190, 100); b.coon(1250, a);
      b.beam('glass', 1250, c, 120); b.coon(1250, c - 20);
      b.post('stone', 1520, G, 160); b.post('stone', 1640, G, 160);
      b.beam('wood', 1580, G - 160, 170); b.coon(1580, G - 180); b.coon(1580, G);
    } },
    { name: 'Trash Tower', hens: ['trip', 'zip', 'red', 'trip'], build(b) {
      let t = G;
      const mats = ['wood', 'glass', 'wood', 'glass'];
      mats.forEach((m, i) => { const base = t; t = b.hut(m, 1350, base, 160, 100); b.coon(1350, base, i === 3 ? 'hat' : 'coon'); });
      b.coon(1350, t);
      let c = b.crate('wood', 1620, G, 60); c = b.crate('wood', 1620, c, 60); b.coon(1620, c);
      b.crate('glass', 1100, G, 50); b.crate('glass', 1150, G, 50); b.crate('glass', 1125, G - 50, 50);
    } },
    { name: 'King of the Hill', hens: ['red', 'boom', 'zip', 'trip'], build(b) {
      const top = b.hay(1350, G, 420, 140);
      b.hut('stone', 1270, top, 140, 100); b.coon(1270, top, 'hat');
      b.hut('wood', 1430, top, 140, 100); b.coon(1430, top);
      b.beam('wood', 1350, top - 120, 300); b.coon(1350, top - 140);
      b.post('glass', 1040, G, 90); b.coon(1085, G);
      const s = b.hut('wood', 1660, G, 130, 90); b.coon(1660, G); b.beam('glass', 1660, s, 90);
    } },
    { name: 'The Raccoon King', hens: ['boom', 'trip', 'zip', 'red', 'boom'], build(b) {
      for (const x of [1060, 1640]) {
        const a = b.hut('stone', x, G, 120, 130); b.coon(x, G);
        const c = b.hut('wood', x, a, 120, 90); b.coon(x, a, 'hat');
        b.beam('glass', x, c, 80);
      }
      const k = b.hut('wood', 1350, G, 240, 150); b.coon(1350, G, 'king');
      const k2 = b.hut('glass', 1350, k, 180, 100); b.coon(1320, k); b.coon(1380, k);
      b.beam('stone', 1350, k2, 120); b.coon(1350, k2 - 20, 'hat');
    } },
    // ---- Games Hub levels 7 to 18 ----
    { name: 'Bin Day', hens: ['red', 'zip', 'red', 'zip'], build(b) {
      for (const x of [1100, 1300, 1500]) { b.hut('wood', x, G, 130, 90); b.coon(x, G); }
      const t = G - 110; b.beam('glass', 1300, t, 160); b.coon(1300, t - 20);
    } },
    { name: 'Glass Act', hens: ['trip', 'trip', 'red'], build(b) {
      const a = b.hut('glass', 1250, G, 150, 100); b.coon(1250, G);
      const c = b.hut('glass', 1250, a, 150, 100); b.coon(1250, a); b.coon(1250, c);
      for (const x of [1500, 1550, 1600]) b.crate('glass', x, G, 50);
      b.crate('glass', 1525, G - 50, 50); b.crate('glass', 1575, G - 50, 50); b.coon(1550, G - 100);
    } },
    { name: 'Stone Cold', hens: ['boom', 'boom', 'red', 'zip'], build(b) {
      const a = b.hut('stone', 1200, G, 160, 110); b.coon(1200, G, 'hat');
      b.hut('wood', 1200, a, 120, 80); b.coon(1200, a);
      const c = b.hut('stone', 1520, G, 160, 110); b.coon(1520, G);
      b.beam('wood', 1520, c, 140); b.coon(1520, c - 20, 'hat');
    } },
    { name: 'Hay Day', hens: ['zip', 'red', 'trip', 'boom'], build(b) {
      const top = b.hay(1480, G, 300, 120);
      const t = b.hut('wood', 1480, top, 170, 100); b.coon(1440, top); b.coon(1520, top); b.coon(1480, t);
      let c = b.crate('glass', 1130, G, 50); b.coon(1130, c);
      c = b.crate('glass', 1210, G, 50); c = b.crate('glass', 1210, c, 50); b.coon(1210, c);
    } },
    { name: 'Wobbly Bridge', hens: ['red', 'zip', 'trip', 'red'], build(b) {
      for (const x of [1120, 1340, 1560]) b.post('wood', x, G, 140);
      b.beam('wood', 1230, G - 140, 240); b.beam('glass', 1450, G - 140, 240);
      b.coon(1230, G - 160); b.coon(1450, G - 160, 'hat');
      b.coon(1230, G); b.coon(1450, G);
    } },
    { name: 'Midnight Feast', hens: ['boom', 'trip', 'zip', 'red', 'boom'], build(b) {
      const a = b.hut('wood', 1150, G, 140, 110); b.coon(1150, G);
      b.beam('glass', 1150, a, 110); b.coon(1150, a - 20);
      const k = b.hut('stone', 1420, G, 200, 120); b.coon(1390, G, 'hat'); b.coon(1450, G);
      const k2 = b.hut('wood', 1420, k, 160, 100); b.coon(1420, k);
      b.beam('glass', 1420, k2, 120); b.coon(1420, k2 - 20);
      b.post('stone', 1650, G, 120, 30);
    } },
    { name: 'Crate Pyramid', hens: ['red', 'red', 'zip', 'boom'], build(b) {
      const s = 60, x0 = 1350;
      for (let row = 0; row < 4; row++) {
        const n = 4 - row, base = G - row * s;
        for (let i = 0; i < n; i++) b.crate('wood', x0 + (i - (n - 1) / 2) * s, base, s);
      }
      b.coon(x0, G - 4 * s, 'hat'); b.coon(1130, G); b.coon(1580, G);
    } },
    { name: 'Twin Silos', hens: ['trip', 'zip', 'boom', 'red'], build(b) {
      for (const [x, mats] of [[1200, ['wood', 'glass', 'wood']], [1540, ['stone', 'wood', 'glass']]]) {
        let t = G;
        mats.forEach((m, i) => { const base = t; t = b.hut(m, x, base, 130, 90); b.coon(x, base, i === 0 && m === 'stone' ? 'hat' : 'coon'); });
      }
    } },
    { name: 'Sky Shack', hens: ['zip', 'zip', 'trip', 'red'], build(b) {
      const top = b.hay(1520, G, 150, 260);
      const t = b.hut('glass', 1520, top, 130, 90); b.coon(1520, top); b.beam('wood', 1520, t, 100);
      b.hut('wood', 1180, G, 140, 100); b.coon(1180, G);
      b.crate('wood', 1700, G, 60); b.coon(1700, G - 60);
    } },
    { name: 'Raccoon Ridge', hens: ['boom', 'red', 'trip', 'zip', 'boom'], build(b) {
      [[1180, 80, 'wood'], [1400, 160, 'glass'], [1620, 240, 'stone']].forEach(([x, h, m]) => {
        const top = b.hay(x, G, 200, h);
        b.hut(m, x, top, 130, 90); b.coon(x, top, m === 'stone' ? 'hat' : 'coon');
      });
      b.coon(1290, G);
    } },
    { name: 'Stone Fortress', hens: ['boom', 'boom', 'trip', 'zip', 'red'], build(b) {
      b.post('stone', 1060, G, 160, 30); b.post('stone', 1110, G, 120, 30);
      const a = b.hut('stone', 1330, G, 180, 120); b.coon(1300, G); b.coon(1360, G, 'hat');
      const c = b.hut('wood', 1330, a, 150, 100); b.coon(1330, a);
      b.beam('glass', 1330, c, 110); b.coon(1330, c - 20);
      const d = b.hut('stone', 1600, G, 150, 110); b.coon(1600, G); b.beam('wood', 1600, d, 130); b.coon(1600, d - 20, 'hat');
    } },
    { name: 'Return of the King', hens: ['boom', 'trip', 'zip', 'red', 'boom', 'trip'], build(b) {
      const top = b.hay(1380, G, 380, 120);
      const k = b.hut('stone', 1380, top, 220, 140); b.coon(1380, top, 'king');
      const k2 = b.hut('glass', 1380, k, 170, 90); b.coon(1350, k); b.coon(1410, k);
      b.beam('wood', 1380, k2, 120); b.coon(1380, k2 - 20, 'hat');
      for (const x of [1060, 1700]) { const a = b.hut('wood', x, G, 120, 110); b.coon(x, G, 'hat'); b.beam('glass', x, a, 90); b.coon(x, a - 20); }
    } },
  ];
  // Games Hub: one more Clucky in every line, so younger players get a fair go (spare hens still score at the end).
  for (const L of LEVELS) L.hens = [...L.hens, 'red'];
  const LEVEL_W = 1900;

  // ---------- persistence: with the hub (the school's server) inside Games Hub, else this browser ----------
  const SAVE_KEY = 'cranky-save';
  let save = { unlocked: 0, stars: {}, best: {}, muted: false, hat: 0, tried: [0] };
  try { const raw = load(SAVE_KEY); if (raw) save = Object.assign(save, JSON.parse(raw)); } catch { /* a broken save: start fresh */ }
  if (!Array.isArray(save.tried)) save.tried = [0];
  save.unlocked = clamp(Math.floor(Number(save.unlocked) || 0), 0, 17);
  // Games Hub (James, 21 Dec 2026): new levels a NZ day; levels already won are free to replay. The school's server sends
  // today's allowance (doubled on a Double Turns Day, null on an Unlimited today day) and today's date; the count is in the save.
  const TODAY = HUB.on && HUB.today ? HUB.today : new Date().toISOString().slice(0, 10);
  const NEW_A_DAY = HUB.on && typeof HUB.newLevels === 'number' ? HUB.newLevels : null;
  if (!save.day || save.day.date !== TODAY || !(save.day.n >= 0)) save.day = { date: TODAY, n: 0 };
  const newLeft = () => (NEW_A_DAY === null ? Infinity : Math.max(0, NEW_A_DAY - save.day.n));
  const wonBefore = (i) => (save.stars[i] || 0) > 0;
  /** Playable now: open by the level rules, and either won before or a new level is still allowed today. */
  const canPlay = (i) => i <= save.unlocked && (wonBefore(i) || newLeft() > 0);
  function persist(now) { store(SAVE_KEY, JSON.stringify(save), now); }
  const totalStars = () => Object.values(save.stars).reduce((n, v) => n + (Number(v) || 0), 0);

  // ---------- hats (Games Hub): unlocked by stars; the first wear asks for a maths answer ----------
  const HATS = [
    { id: 'none', name: 'No hat', stars: 0 },
    { id: 'straw', name: 'Straw hat', stars: 4 },
    { id: 'party', name: 'Party hat', stars: 9 },
    { id: 'beanie', name: 'Woolly beanie', stars: 15 },
    { id: 'cowboy', name: 'Cowboy hat', stars: 21 },
    { id: 'flower', name: 'Flower crown', stars: 28 },
    { id: 'top', name: 'Top hat', stars: 36 },
    { id: 'chef', name: 'Chef hat', stars: 45 },
  ];
  if (!(save.hat >= 0 && save.hat < HATS.length) || totalStars() < HATS[save.hat].stars) save.hat = 0;

  // ---------- sound (all synthesized) ----------
  const Sfx = {
    ctx: null, master: null, noise: null, muted: HUB.on ? HUB.muted : save.muted, lastThud: 0,
    init() {
      if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.master = this.ctx.createGain(); this.master.gain.value = this.muted ? 0 : 0.55;
        this.master.connect(this.ctx.destination);
        const len = this.ctx.sampleRate;
        this.noise = this.ctx.createBuffer(1, len, len);
        const d = this.noise.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      } catch { this.ctx = null; }
    },
    setMuted(m) { this.muted = m; if (this.master) this.master.gain.value = m ? 0 : 0.55; },
    ok() { return this.ctx && !this.muted; },
    voice(type, pts, vol, { filter = 'lowpass', freq = 4000, q = 1, vib = 0, vibRate = 0, delay = 0, attack = 0.01 } = {}) {
      if (!this.ok()) return;
      const c = this.ctx, t0 = c.currentTime + delay, end = t0 + pts[pts.length - 1][0];
      const o = c.createOscillator(); o.type = type;
      o.frequency.setValueAtTime(pts[0][1], t0);
      for (const [t, f] of pts.slice(1)) o.frequency.exponentialRampToValueAtTime(f, t0 + t);
      if (vib) {
        const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = vibRate; lg.gain.value = vib;
        l.connect(lg); lg.connect(o.frequency); l.start(t0); l.stop(end + 0.05);
      }
      const f = c.createBiquadFilter(); f.type = filter; f.frequency.value = freq; f.Q.value = q;
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
      g.gain.setValueAtTime(vol, Math.max(t0 + attack, end - 0.06));
      g.gain.exponentialRampToValueAtTime(0.0001, end);
      o.connect(f); f.connect(g); g.connect(this.master); o.start(t0); o.stop(end + 0.05);
    },
    hiss(dur, vol, { filter = 'lowpass', freq = 1000, freqEnd = null, q = 0.8, delay = 0 } = {}) {
      if (!this.ok()) return;
      const c = this.ctx, t0 = c.currentTime + delay;
      const s = c.createBufferSource(); s.buffer = this.noise; s.loop = true;
      const f = c.createBiquadFilter(); f.type = filter; f.frequency.setValueAtTime(freq, t0); f.Q.value = q;
      if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur);
      const g = c.createGain(); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      s.connect(f); f.connect(g); g.connect(this.master); s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.02);
    },
    squawk(p = 1, vol = 0.22) {
      p *= rand(0.9, 1.12);
      this.voice('sawtooth', [[0, 520 * p], [0.05, 1150 * p], [0.12, 900 * p], [0.3, 430 * p]], vol, { filter: 'bandpass', freq: 1600 * p, q: 1.6, vib: 60, vibRate: 32 });
      this.voice('square', [[0, 380 * p], [0.07, 760 * p], [0.18, 300 * p]], vol * 0.35, { filter: 'bandpass', freq: 1100, q: 2, delay: 0.02 });
    },
    peep() { this.voice('sine', [[0, 1800], [0.06, 2600], [0.12, 1900]], 0.18); this.voice('sine', [[0, 1900], [0.06, 2700], [0.1, 2000]], 0.14, { delay: 0.15 }); },
    stretch() { this.voice('sawtooth', [[0, 90], [0.25, 140]], 0.06, { freq: 600 }); },
    boing() { this.voice('triangle', [[0, 180], [0.08, 620], [0.3, 380]], 0.3, { vib: 30, vibRate: 18 }); this.hiss(0.12, 0.15, { filter: 'highpass', freq: 2500 }); },
    zoom() { this.voice('sawtooth', [[0, 300], [0.35, 1600]], 0.12, { freq: 2500 }); this.hiss(0.35, 0.2, { filter: 'bandpass', freq: 800, freqEnd: 5000, q: 2 }); },
    thud(v) {
      const now = performance.now(); if (now - this.lastThud < 40) return; this.lastThud = now;
      const vol = clamp(v / 18, 0.05, 0.4);
      this.hiss(0.18, vol, { freq: 380 }); this.voice('sine', [[0, 120], [0.15, 50]], vol * 0.8);
    },
    crack(mat) {
      if (mat === 'glass') {
        for (let i = 0; i < 4; i++) this.voice('sine', [[0, rand(2400, 4800)], [0.25, rand(1800, 3600)]], 0.07, { delay: i * 0.03 });
        this.hiss(0.3, 0.25, { filter: 'highpass', freq: 3500 });
      } else if (mat === 'stone') {
        this.hiss(0.45, 0.4, { freq: 600, freqEnd: 150 }); this.voice('sine', [[0, 90], [0.3, 40]], 0.3);
      } else {
        this.hiss(0.25, 0.35, { filter: 'bandpass', freq: 1300, q: 1.5 }); this.voice('square', [[0, 180], [0.12, 70]], 0.12, { freq: 900 });
      }
    },
    chitter() { for (let i = 0; i < 4; i++) this.voice('square', [[0, rand(900, 1400)], [0.05, rand(600, 900)]], 0.06, { delay: i * 0.06, freq: 2200 }); },
    raccoonDown() { this.voice('triangle', [[0, 1400], [0.7, 220]], 0.18, { vib: 40, vibRate: 9 }); this.hiss(0.4, 0.2, { freq: 1800, freqEnd: 300 }); },
    poof() { this.hiss(0.3, 0.15, { filter: 'bandpass', freq: 2500, freqEnd: 500, q: 1.2 }); },
    boom() {
      this.hiss(1.2, 0.8, { freq: 1500, freqEnd: 60 }); this.voice('sine', [[0, 140], [0.8, 30]], 0.6);
      this.voice('sawtooth', [[0, 80], [0.5, 35]], 0.25, { freq: 300 });
    },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => this.voice('square', [[0, f], [0.16, f]], 0.12, { delay: i * 0.12, freq: 3000 }));
      this.voice('square', [[0, 1047], [0.5, 1047]], 0.12, { delay: 0.48, freq: 3000, vib: 12, vibRate: 7 });
      setTimeout(() => this.squawk(1.2, 0.25), 900);
    },
    trombone() {
      const notes = [293.7, 277.2, 261.6];
      notes.forEach((f, i) => this.voice('sawtooth', [[0, f], [0.42, f * 0.98]], 0.2, { delay: i * 0.5, freq: 1100, attack: 0.04 }));
      this.voice('sawtooth', [[0, 247], [1.4, 236]], 0.2, { delay: 1.5, freq: 1100, vib: 7, vibRate: 5.5, attack: 0.04 });
    },
    coin() { this.voice('square', [[0, 988], [0.07, 988], [0.08, 1319], [0.3, 1319]], 0.08, { freq: 4000 }); },
  };

  // ---------- canvas & camera ----------
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, DPR = 1, zoom = 1, camX = 0;
  let sceneryDirty = true;
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    zoom = Math.min(W / LEVEL_W, H / VIEW_H);
    camX = LEVEL_W / 2 - W / (2 * zoom);
    sceneryDirty = true;
  }
  window.addEventListener('resize', resize);
  resize();
  const offY = () => H - VIEW_H * zoom;
  const toScreen = (x, y) => ({ x: (x - camX) * zoom, y: y * zoom + offY() });
  const toWorld = (sx, sy) => ({ x: sx / zoom + camX, y: (sy - offY()) / zoom });

  // ---------- physics world ----------
  const engine = Engine.create({ positionIterations: 10, velocityIterations: 8 });
  engine.gravity.y = 1;
  const world = engine.world;

  // ---------- game state ----------
  let levelIdx = 0, level = null;
  let ents = [];              // blocks, raccoons, flying hens: { kind, body, ... }
  let queue = [];             // hen types still waiting
  let loaded = null;          // hen sitting in the sling: { type, anim }
  let flying = [];            // hens in the air this shot
  let state = 'menu';         // menu | intro | loading | aim | flying | settling | winning | lost | over
  let stateT = 0, grace = 0, score = 0, shownScore = 0, killsThisShot = 0;
  let pull = { x: 0, y: 0 }, dragging = false;
  let trail = [], prevTrail = [];
  let particles = [], popups = [], bubbles = [];
  let removals = [];
  let shake = 0, time = 0, firstShotDone = false;
  let lineHens = [];          // decorative state for hens waiting in line
  let rescueUsed = false, bonusHenUsed = false, eggUsed = false, asking = false;   // Games Hub maths moments, once a level

  function makeBuilder() {
    function block(mat, x, y, w, h, angle = 0) {
      const M = MATS[mat];
      const body = Bodies.rectangle(x, y, w, h, { angle, density: M.density, friction: M.friction, restitution: M.restitution, frictionStatic: 1, chamfer: { radius: 2 } });
      const hp = M.hp * Math.sqrt((w * h) / 2400);
      const rnd = seeded(Math.floor(x * 31 + y * 17 + w));
      const cracks = [];
      for (let i = 0; i < 4; i++) {
        let cx = (rnd() - 0.5) * w * 0.8, cy = (rnd() - 0.5) * h * 0.8;
        const pts = [[cx, cy]];
        for (let j = 0; j < 3; j++) { cx += (rnd() - 0.5) * Math.min(w, 40); cy += (rnd() - 0.5) * Math.min(h, 40); pts.push([clamp(cx, -w / 2 + 2, w / 2 - 2), clamp(cy, -h / 2 + 2, h / 2 - 2)]); }
        cracks.push(pts);
      }
      const e = { kind: 'block', mat, w, h, hp, maxHp: hp, body, cracks, seed: rnd() * 1000 };
      body.ent = e; ents.push(e); Composite.add(world, body);
      return e;
    }
    return {
      block,
      post(mat, x, base, h = 100, w = 20) { block(mat, x, base - h / 2, w, h); return base - h; },
      beam(mat, x, base, w = 140, h = 20) { block(mat, x, base - h / 2, w, h); return base - h; },
      crate(mat, x, base, s = 40) { block(mat, x, base - s / 2, s, s); return base - s; },
      hut(mat, cx, base, w = 140, h = 100) {
        block(mat, cx - w / 2 + 10, base - h / 2, 20, h);
        block(mat, cx + w / 2 - 10, base - h / 2, 20, h);
        block(mat, cx, base - h - 10, w, 20);
        return base - h - 20;
      },
      hay(cx, base, w, h) {
        const body = Bodies.rectangle(cx, base - h / 2, w, h, { isStatic: true, friction: 1 });
        const e = { kind: 'hay', w, h, body }; body.ent = e; ents.push(e); Composite.add(world, body);
        return base - h;
      },
      coon(x, base, type = 'coon') {
        const C = COONS[type];
        const body = Bodies.polygon(x, base - C.r * Math.cos(Math.PI / 8) - 0.5, 8, C.r, { density: 0.0015, friction: 0.9, frictionAir: 0.01, restitution: 0.1 });
        const e = { kind: 'coon', type, r: C.r, hp: C.hp, maxHp: C.hp, body, seed: Math.random() * 100, hurtT: 0, blinkT: rand(1, 4) };
        body.ent = e; ents.push(e); Composite.add(world, body);
        return e;
      },
    };
  }

  function loadLevel(i) {
    levelIdx = i; level = LEVELS[i];
    theme = THEMES[LEVEL_THEMES[i % LEVEL_THEMES.length]]; sceneryDirty = true;
    rescueUsed = false; bonusHenUsed = false; eggUsed = false;
    Composite.clear(world, false);
    ents = []; flying = []; particles = []; popups = []; bubbles = []; removals = []; trail = []; prevTrail = [];
    const ground = Bodies.rectangle(LEVEL_W / 2, G + 100, LEVEL_W * 5, 200, { isStatic: true, friction: 1, label: 'ground' });
    Composite.add(world, ground);
    level.build(makeBuilder());
    level.coonTotal = ents.filter((e) => e.kind === 'coon').reduce((n, e) => n + COONS[e.type].score, 0);
    queue = level.hens.slice();
    lineHens = queue.map(() => ({ hop: 0, hopV: 0, blink: rand(0, 3) }));
    loaded = null; score = 0; shownScore = 0; grace = 100; pull = { x: 0, y: 0 }; dragging = false;
    setState('intro');
    updateHud();
  }
  function setState(s) { state = s; stateT = 0; }
  const coonsAlive = () => ents.filter((e) => e.kind === 'coon' && !e.dead);

  // ---------- hens ----------
  function makeHenBody(type, x, y) {
    const H_ = HENS[type];
    const opts = { density: H_.density, friction: 0.5, restitution: 0.35, frictionAir: 0 };
    if (type === 'trip') opts.collisionFilter = { group: -1, category: 1, mask: 0xFFFFFFFF };
    const body = Bodies.circle(x, y, H_.r, opts);
    Composite.add(world, body);
    return body;
  }
  function nextHen() {
    if (!queue.length) return false;
    loaded = { type: queue.shift(), anim: 0 };
    lineHens.shift();
    setState('loading');
    return true;
  }
  function launch() {
    const type = loaded.type;
    const x = SLING.x + pull.x, y = SLING.y + pull.y;
    const body = makeHenBody(type, x, y);
    Body.setVelocity(body, { x: -pull.x * POWER, y: -pull.y * POWER });
    Body.setAngularVelocity(body, -pull.x * 0.0012);
    const h = { kind: 'hen', type, r: HENS[type].r, body, t: 0, still: 0, hit: false, used: false, primary: true };
    body.ent = h; ents.push(h); flying = [h];
    loaded = null; pull = { x: 0, y: 0 };
    prevTrail = trail; trail = [];
    killsThisShot = 0; firstShotDone = true;
    say(h, pick(HENS[type].launch), 1.6);
    Sfx.boing(); type === 'zip' || type === 'trip' ? Sfx.peep() : Sfx.squawk(type === 'boom' ? 0.75 : 1);
    for (let i = 0; i < 6; i++) particles.push(feather(x, y, HENS[type].pal.body));
    setState('flying');
  }
  function useAbility() {
    const h = flying.find((f) => f.primary && !f.done);
    if (!h || h.used || (h.hit && h.type !== 'boom')) return;
    h.used = true;
    const b = h.body;
    say(h, pick(ABILITY_SHOUT[h.type]), 1.2);
    if (h.type === 'red') {
      Sfx.squawk(1.3, 0.3);
      for (let i = 0; i < 8; i++) particles.push(feather(b.position.x, b.position.y, HENS.red.pal.body));
    } else if (h.type === 'zip') {
      const sp = Math.max(b.speed, 1), k = 30 / sp;
      Body.setVelocity(b, { x: b.velocity.x * k, y: b.velocity.y * k });
      Sfx.zoom();
      for (let i = 0; i < 14; i++) particles.push({ type: 'line', x: b.position.x, y: b.position.y, vx: -b.velocity.x * rand(2, 6), vy: -b.velocity.y * rand(2, 6) + rand(-60, 60), life: 0.4, t: 0 });
    } else if (h.type === 'boom') {
      explode(b.position.x, b.position.y, h);
    } else if (h.type === 'trip') {
      const v = b.velocity, sp = Math.hypot(v.x, v.y), ang = Math.atan2(v.y, v.x);
      Sfx.peep();
      for (const da of [-0.2, 0.2]) {
        const nx = b.position.x - Math.sin(ang) * da * 120, ny = b.position.y + Math.cos(ang) * da * 120;
        const nb = makeHenBody('trip', nx, ny);
        Body.setVelocity(nb, { x: Math.cos(ang + da) * sp, y: Math.sin(ang + da) * sp });
        const nh = { kind: 'hen', type: 'trip', r: HENS.trip.r, body: nb, t: h.t, still: 0, hit: false, used: true, primary: false };
        nb.ent = nh; ents.push(nh); flying.push(nh);
      }
      for (let i = 0; i < 10; i++) particles.push(feather(b.position.x, b.position.y, HENS.trip.pal.body));
    }
  }
  function retireHen(h) {
    if (h.done) return;
    h.done = true;
    const p = h.body.position;
    for (let i = 0; i < 12; i++) particles.push(feather(p.x, p.y, HENS[h.type].pal.body));
    particles.push({ type: 'smoke', x: p.x, y: p.y, vx: 0, vy: -20, r: h.r, life: 0.6, t: 0 });
    Sfx.poof();
    removals.push(h.body);
  }

  function explode(x, y, h) {
    const R = 190;
    shake = 24; Sfx.boom();
    if (h) retireHen(h);
    for (let i = 0; i < 26; i++) { const a = rand(0, TAU), s = rand(80, 520); particles.push({ type: 'fire', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: rand(10, 26), life: rand(0.35, 0.7), t: 0 }); }
    for (let i = 0; i < 16; i++) { const a = rand(0, TAU), s = rand(30, 160); particles.push({ type: 'smoke', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, r: rand(20, 40), life: rand(0.9, 1.6), t: 0 }); }
    for (let i = 0; i < 14; i++) particles.push(feather(x, y, HENS.boom.pal.body, 500));
    particles.push({ type: 'ring', x, y, r: R, life: 0.35, t: 0 });
    for (const e of ents) {
      if (e.dead || e.kind === 'hen' || e.kind === 'hay') continue;
      const b = e.body, dx = b.position.x - x, dy = b.position.y - y, d = Math.hypot(dx, dy) || 1;
      if (d > R) continue;
      const f = 1 - d / R, dv = 16 * f * Math.min(1.5, Math.sqrt(4 / b.mass));
      Body.setVelocity(b, { x: b.velocity.x + (dx / d) * dv, y: b.velocity.y + (dy / d) * dv - 2 * f });
      Body.setAngularVelocity(b, b.angularVelocity + rand(-0.15, 0.15) * f);
      hurt(e, (e.kind === 'coon' ? 55 : e.mat === 'stone' ? 170 : 110) * f);
    }
  }

  // ---------- damage ----------
  function onImpact(a, b, rv) {
    const ea = a.ent, eb = b.ent;
    for (const [h, other] of [[ea, eb], [eb, ea]]) {
      if (h && h.kind === 'hen' && !h.hit && rv > 2) {
        h.hit = true;
        const p = h.body.position;
        for (let i = 0; i < 7; i++) particles.push(feather(p.x, p.y, HENS[h.type].pal.body));
        h.type === 'zip' || h.type === 'trip' ? Sfx.peep() : Sfx.squawk(h.type === 'boom' ? 0.75 : 1, 0.15);
        if (!other || other.kind === 'hay') particles.push(dust(p.x, p.y + h.r));
      }
    }
    if (grace > 0 || rv < IMPACT_MIN) return;
    const ma = a.isStatic ? Infinity : a.mass, mb = b.isStatic ? Infinity : b.mass;
    const red = Number.isFinite(ma) && Number.isFinite(mb) ? (ma * mb) / (ma + mb) : Number.isFinite(ma) ? ma : mb;
    const dmg = (rv - IMPACT_MIN) * red * 1.5;
    hurt(ea, dmg * henBonus(eb, ea)); hurt(eb, dmg * henBonus(ea, eb));
    if (rv > 4) Sfx.thud(rv * Math.sqrt(red));
  }
  function henBonus(src, target) {
    if (!src || src.kind !== 'hen' || !target) return 1;
    if (target.kind === 'coon') return 2;
    if (target.kind !== 'block') return 1;
    const H_ = HENS[src.type];
    if (target.mat === 'wood' && H_.woodBonus) return H_.woodBonus;
    if (target.mat === 'glass' && H_.glassBonus) return H_.glassBonus;
    return 1;
  }
  function hurt(e, d) {
    if (!e || e.dead || d <= 0.3) return;
    if (e.kind === 'block') {
      e.hp -= d; addScore(Math.round(Math.min(d, e.hp + d) * 10));
      if (e.hp <= 0) destroyBlock(e);
    } else if (e.kind === 'coon') {
      e.hp -= d;
      if (d > 1.5) e.hurtT = 1.2;
      if (e.hp <= 0) killCoon(e);
      else if (d > 2 && Math.random() < 0.45) { say(e, pick(HURT), 1.6); Sfx.chitter(); }
    }
  }
  function destroyBlock(e) {
    if (e.dead) return;
    e.dead = true; removals.push(e.body);
    const p = e.body.position, n = Math.round(clamp((e.w * e.h) / 150, 6, 22));
    for (let i = 0; i < n; i++) {
      const lx = rand(-e.w / 2, e.w / 2), ly = rand(-e.h / 2, e.h / 2), c = Math.cos(e.body.angle), s = Math.sin(e.body.angle);
      const x = p.x + lx * c - ly * s, y = p.y + lx * s + ly * c;
      particles.push({ type: e.mat, x, y, vx: rand(-160, 160) + e.body.velocity.x * 30, vy: rand(-260, 40), rot: rand(0, TAU), vr: rand(-8, 8), s: rand(4, 10), life: rand(0.7, 1.3), t: 0 });
    }
    particles.push(dust(p.x, p.y));
    Sfx.crack(e.mat);
    popup(p.x, p.y, MATS[e.mat].score, '#fff4dc');
    addScore(MATS[e.mat].score);
  }
  function killCoon(e) {
    if (e.dead) return;
    e.dead = true; removals.push(e.body); killsThisShot++;
    save.bonked = (Number(save.bonked) || 0) + 1;   // Games Hub: leaderboard
    const p = e.body.position;
    for (let i = 0; i < 10; i++) { const a = rand(0, TAU), s = rand(30, 140); particles.push({ type: 'smoke', x: p.x, y: p.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, r: rand(e.r * 0.5, e.r), life: rand(0.6, 1.1), t: 0, col: '#c9c4cf' }); }
    if (e.type !== 'coon') particles.push({ type: e.type === 'king' ? 'crown' : 'helmet', x: p.x, y: p.y - e.r, vx: rand(-120, 120), vy: -420, rot: 0, vr: rand(-10, 10), life: 2, t: 0 });
    if (!bubbles.some((b) => !b.ent)) bubbles.push({ text: pick(LAST_WORDS), x: p.x, y: p.y - e.r, t: 0, life: 1.8 });
    Sfx.raccoonDown();
    popup(p.x, p.y - 10, COONS[e.type].score, '#f4c24d', 1.4);
    addScore(COONS[e.type].score);
    shake = Math.max(shake, 6);
  }
  function addScore(n) { score += n; }

  Events.on(engine, 'collisionStart', (ev) => {
    for (const pair of ev.pairs) {
      const a = pair.bodyA, b = pair.bodyB, n = pair.collision.normal;
      const rv = Math.abs((a.velocity.x - b.velocity.x) * n.x + (a.velocity.y - b.velocity.y) * n.y);
      onImpact(a, b, rv);
    }
  });

  // ---------- particles, popups, bubbles ----------
  function feather(x, y, col, spd = 260) {
    const a = rand(0, TAU), s = rand(40, spd);
    return { type: 'feather', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, rot: rand(0, TAU), vr: rand(-6, 6), life: rand(1.2, 2.2), t: 0, col: Math.random() < 0.4 ? '#ffffff' : col, sway: rand(0, TAU) };
  }
  function dust(x, y) { return { type: 'dustburst', x, y, life: 0.6, t: 0 }; }
  function popup(x, y, n, col, scale = 1) { popups.push({ x, y, text: n.toLocaleString(), col, t: 0, life: 1.3, scale }); }
  function say(e, text, life = 2) {
    bubbles = bubbles.filter((b) => b.ent !== e);
    bubbles.push({ ent: e, text, t: 0, life });
  }

  function stepParticles(dt) {
    for (const p of particles) {
      p.t += dt;
      if (p.type === 'feather') {
        p.vx *= 1 - 2.2 * dt; p.vy = p.vy * (1 - 2.2 * dt) + 140 * dt;
        p.x += (p.vx + Math.sin(p.t * 5 + p.sway) * 40) * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      } else if (p.type === 'smoke' || p.type === 'fire') {
        p.vx *= 1 - 3 * dt; p.vy *= 1 - 3 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      } else if (p.type === 'line') {
        p.x += p.vx * dt; p.y += p.vy * dt;
      } else if (p.type !== 'ring' && p.type !== 'dustburst') {
        p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        if (p.y > G - 2 && p.type !== 'crown' && p.type !== 'helmet') { p.y = G - 2; p.vy *= -0.3; p.vx *= 0.6; p.vr *= 0.5; }
        if ((p.type === 'crown' || p.type === 'helmet') && p.y > G - 8) { p.y = G - 8; p.vy *= -0.4; p.vx *= 0.7; p.vr *= 0.6; }
      }
    }
    particles = particles.filter((p) => p.t < p.life);
    if (particles.length > 600) particles.splice(0, particles.length - 600);
    for (const p of popups) { p.t += dt; p.y -= 40 * dt; }
    popups = popups.filter((p) => p.t < p.life);
    for (const b of bubbles) b.t += dt;
    bubbles = bubbles.filter((b) => b.t < b.life && !(b.ent && b.ent.dead && b.ent.kind === 'coon') && !(b.ent && b.ent.done));
  }

  // ---------- simulation step ----------
  function fixedStep() {
    Engine.update(engine, STEP);
    if (grace > 0) grace--;
    for (const b of removals) Composite.remove(world, b);
    if (removals.length) ents = ents.filter((e) => !(e.dead || e.done));
    removals = [];

    // out of bounds
    for (const e of ents) {
      if (e.dead || e.done) continue;
      const p = e.body.position;
      if (p.y > G + 400 || p.x < -700 || p.x > LEVEL_W + 900) {
        if (e.kind === 'coon') killCoon(e);
        else if (e.kind === 'block') { e.dead = true; removals.push(e.body); }
        else if (e.kind === 'hen') retireHen(e);
      }
    }

    for (const h of flying) {
      if (h.done) continue;
      const b = h.body;
      h.t++;
      if (h.primary && h.t % 3 === 0 && !h.hit) trail.push({ x: b.position.x, y: b.position.y, big: h.t % 15 === 0 });
      if (h.hit) { b.frictionAir = 0.02; Body.setAngularVelocity(b, b.angularVelocity * 0.97); }
      h.still = b.speed < 0.35 && h.t > 30 ? h.still + 1 : 0;
      if (h.type === 'boom' && h.hit && !h.used) { h.fuse = (h.fuse ?? 90) - 1; if (h.fuse <= 0) { h.used = true; explode(b.position.x, b.position.y, h); continue; } }
      if (h.still > 45 || h.t > 660) {
        if (h.type === 'boom' && !h.used) { h.used = true; explode(b.position.x, b.position.y, h); } else retireHen(h);
      }
    }

    stateT++;
    const alive = coonsAlive().length;
    if (alive === 0 && ['flying', 'settling', 'aim', 'loading'].includes(state)) { setState('winning'); }

    switch (state) {
      case 'intro':
        if (stateT === 20) { const cs = coonsAlive(); if (cs.length) say(pick(cs), pick(TAUNTS), 2.6); }
        if (stateT > 70) nextHen();
        break;
      case 'loading':
        loaded.anim = Math.min(1, stateT / 26);
        if (stateT >= 26) setState('aim');
        break;
      case 'flying':
        if (flying.every((f) => f.done)) setState('settling');
        break;
      case 'settling':
        if (stateT > 40 && (worldSettled() || stateT > 300)) {
          if (!queue.length && !rescueUsed && HUB.on) { rescueUsed = true; setState('rescue'); $('rescue').hidden = false; }
          else if (!queue.length) loseLevel();
          else {
            if (killsThisShot === 0) { const cs = coonsAlive(); if (cs.length) say(pick(cs), pick(MISS), 2); }
            nextHen();
          }
        }
        break;
      case 'winning':
        if (stateT === 60) Sfx.win();
        if (stateT > 80 && stateT % 30 === 0) {
          if (loaded || queue.length) {
            // spare hens cash out one at a time
            const x = loaded ? SLING.x : lineX(0), y = loaded ? SLING.y : G - 22;
            if (loaded) loaded = null; else { queue.shift(); lineHens.shift(); }
            popup(x, y - 40, 10000, '#f4c24d', 1.3); addScore(10000); Sfx.coin();
            for (let i = 0; i < 8; i++) particles.push(feather(x, y, '#ffffff'));
          } else if (stateT > 140) showResult(true);
        }
        break;
      case 'lost':
        if (stateT === 150) showResult(false);
        break;
    }
  }
  function loseLevel() {
    persist(); setState('lost'); Sfx.trombone(); const cs = coonsAlive(); if (cs.length) say(pick(cs), 'Better luck next time, nuggets!', 3);
  }
  function addHen(type) {
    queue.push(type); lineHens.push({ hop: 0, hopV: 200, blink: rand(0, 3) });
    const x = lineX(queue.length - 1);
    for (let i = 0; i < 10; i++) particles.push(feather(x, G - 30, HENS[type].pal.body));
    Sfx.coin();
  }
  function worldSettled() {
    return ents.every((e) => e.dead || e.body.isStatic || (e.body.speed < 0.25 && e.body.angularSpeed < 0.01));
  }
  const lineX = (i) => SLING.x - 70 - i * 42;

  // ---------- drawing helpers ----------
  function ell(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); }
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); }

  function drawHen(c, type, x, y, ang, o = {}) {
    const H_ = HENS[type], P = H_.pal, r = o.r || H_.r;
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(r / 22, r / 22);
    if (o.squash) c.scale(1 + o.squash, 1 - o.squash);
    // feet
    if (o.feet) {
      c.strokeStyle = '#e08a12'; c.lineWidth = 3; c.lineCap = 'round';
      for (const fx of [-6, 6]) { c.beginPath(); c.moveTo(fx, 18); c.lineTo(fx, 26); c.moveTo(fx - 4, 26); c.lineTo(fx + 5, 26); c.stroke(); }
    }
    // tail feathers
    c.fillStyle = P.dark; c.strokeStyle = P.line; c.lineWidth = 1.2;
    for (let i = 0; i < 3; i++) { c.save(); c.translate(-17, -8 + i * 5); c.rotate(-0.9 + i * 0.45); ell(c, -7, 0, 11, 4.5); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-15, 0); c.lineTo(1, 0); c.stroke(); c.restore(); }
    // body
    const g = c.createRadialGradient(-7, -9, 3, 0, 0, 24);
    g.addColorStop(0, '#ffffff55'); g.addColorStop(0.25, P.body); g.addColorStop(1, P.dark);
    circ(c, 0, 0, 22); c.fillStyle = g; c.fill();
    c.save(); circ(c, 0, 0, 22); c.clip();
    c.fillStyle = P.belly; ell(c, 5, 14, 17, 11); c.fill();
    c.strokeStyle = P.dark; c.globalAlpha = 0.4; c.lineWidth = 1.3;
    for (const [fx, fy] of [[-14, -6], [-8, -10], [-2, -13], [-16, 2], [-10, -2], [-4, -5], [-12, 9]]) { c.beginPath(); c.arc(fx, fy, 4, 0.2, Math.PI - 0.2); c.stroke(); }
    c.strokeStyle = shade(P.belly, -0.22); c.globalAlpha = 0.75;
    for (const [fx, fy] of [[0, 10], [7, 9], [14, 7], [3, 16], [10, 15]]) { c.beginPath(); c.arc(fx, fy, 3.5, 0.2, Math.PI - 0.2); c.stroke(); }
    c.globalAlpha = 1;
    c.fillStyle = 'rgba(255,255,255,.18)'; ell(c, -8, -12, 7, 3.5, -0.5); c.fill();
    c.restore();
    c.lineWidth = 2.2; c.strokeStyle = P.line; circ(c, 0, 0, 22); c.stroke();
    // head decor
    if (type === 'trip') {
      c.fillStyle = P.dark;
      for (let i = 0; i < 3; i++) { c.save(); c.translate(-2 + i * 5, -20); c.rotate(-0.5 + i * 0.35); ell(c, 0, -5, 3, 7); c.fill(); c.restore(); }
    } else {
      c.fillStyle = type === 'red' ? '#b81d1d' : '#d62828'; c.strokeStyle = P.line; c.lineWidth = 1.5;
      for (const [cx, cy, cr] of [[-6, -21, 5], [0, -24, 6], [7, -21, 5]]) { circ(c, cx, cy, cr); c.fill(); c.stroke(); }
      c.fillStyle = type === 'red' ? '#b81d1d' : '#d62828';
      ell(c, 0, -19, 11, 4); c.fill();
    }
    if (type === 'boom') {
      c.strokeStyle = '#c9b48a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-12, -16); c.quadraticCurveTo(-20, -26, -16, -34); c.stroke();
      if (o.armed) {
        const fl = 4 + Math.sin(time * 40) * 2;
        c.fillStyle = '#ffd23f'; circ(c, -16, -35, fl); c.fill(); c.fillStyle = '#ff6a1a'; circ(c, -16, -35, fl * 0.5); c.fill();
      }
    }
    // wing
    c.save(); c.translate(-6, 5); c.rotate(-0.25 + (o.flap ? Math.sin(o.flap) * 0.6 : 0));
    c.fillStyle = P.dark; ell(c, 0, 0, 10, 6.5); c.fill(); c.strokeStyle = P.line; c.lineWidth = 1.2; c.stroke(); c.restore();
    // beak
    c.fillStyle = '#f39a1e'; c.strokeStyle = '#a85d0a'; c.lineWidth = 1.5;
    if (o.open) {
      c.beginPath(); c.moveTo(15, -7); c.lineTo(30, -6); c.lineTo(16, -1); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(16, 1); c.lineTo(28, 6); c.lineTo(15, 5); c.closePath(); c.fill(); c.stroke();
    } else {
      c.beginPath(); c.moveTo(15, -6); c.lineTo(30, -1); c.lineTo(15, 4); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(16, -1); c.lineTo(25, -1); c.stroke();
    }
    c.fillStyle = '#d62828'; ell(c, 17, 9, 3, 5); c.fill();
    c.fillStyle = 'rgba(255,110,130,.45)'; ell(c, 5, 4, 4, 2.4); c.fill();
    // eye
    const ex = 8, ey = -7;
    if (type === 'zip') { c.fillStyle = 'rgba(180,230,255,.45)'; circ(c, ex, ey, 9); c.fill(); }
    if (o.mood === 'dizzy') {
      c.strokeStyle = P.line; c.lineWidth = 1.8; c.fillStyle = '#fff'; circ(c, ex, ey, 6.5); c.fill();
      c.beginPath(); for (let a = 0; a < 10; a += 0.4) { const rr = a * 0.55; c.lineTo(ex + Math.cos(a + time * 8) * rr, ey + Math.sin(a + time * 8) * rr); } c.stroke();
    } else if (o.blink) {
      c.strokeStyle = P.line; c.lineWidth = 2; c.beginPath(); c.moveTo(ex - 5, ey); c.lineTo(ex + 5, ey); c.stroke();
    } else {
      c.fillStyle = '#fff'; circ(c, ex, ey, 6.5); c.fill(); c.strokeStyle = P.line; c.lineWidth = 1.2; c.stroke();
      const lx = o.look ? o.look.x * 2.5 : 1.5, ly = o.look ? o.look.y * 2.5 : 0;
      c.fillStyle = '#1a1020'; circ(c, ex + lx, ey + ly, 3); c.fill();
      c.fillStyle = '#fff'; circ(c, ex + lx + 1, ey + ly - 1, 1); c.fill();
    }
    if (type === 'zip') { c.strokeStyle = '#7a5230'; c.lineWidth = 3; circ(c, ex, ey, 9); c.stroke(); c.beginPath(); c.moveTo(ex - 9, ey - 2); c.lineTo(-20, ey - 6); c.stroke(); }
    // brow
    if (o.mood !== 'dizzy') {
      c.strokeStyle = P.line; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath();
      if (o.mood === 'angry') { c.moveTo(1, -18); c.lineTo(15, -11); } else { c.moveTo(2, -16); c.lineTo(14, -15); }
      c.stroke();
    }
    if (save.hat) drawHat(c, HATS[save.hat].id);
    c.restore();
    if (o.mood === 'dizzy') {
      for (let i = 0; i < 3; i++) {
        const a = time * 4 + (i * TAU) / 3;
        drawStar(c, x + Math.cos(a) * r * 0.9, y - r * 1.3 + Math.sin(a) * r * 0.25, 5, '#ffd23f');
      }
    }
  }
  // Games Hub hats, in the hen's own coordinates (radius 22, head top near y = -22).
  function drawHat(c, id) {
    c.save(); c.lineWidth = 1.6; c.strokeStyle = '#2b2140'; c.lineJoin = 'round';
    if (id === 'straw') {
      c.fillStyle = '#e9c46a'; ell(c, 0, -22, 22, 5); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-11, -22); c.quadraticCurveTo(-10, -36, 0, -36); c.quadraticCurveTo(10, -36, 11, -22); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#d62828'; c.fillRect(-11, -27, 22, 4);
    } else if (id === 'party') {
      c.fillStyle = '#7b5cff'; c.beginPath(); c.moveTo(-10, -20); c.lineTo(2, -46); c.lineTo(12, -20); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#ffd23f'; for (const [dx, dy] of [[-3, -26], [4, -32], [1, -38], [7, -25]]) { circ(c, dx, dy, 1.8); c.fill(); }
      c.fillStyle = '#ff5fa2'; circ(c, 2, -47, 4); c.fill(); c.stroke();
    } else if (id === 'beanie') {
      c.fillStyle = '#2a9d8f'; c.beginPath(); c.arc(0, -20, 14, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#e9f5f2'; c.fillRect(-15, -22, 30, 5); c.strokeRect(-15, -22, 30, 5);
      c.fillStyle = '#f4a261'; circ(c, 0, -36, 5); c.fill(); c.stroke();
    } else if (id === 'cowboy') {
      c.fillStyle = '#8d5a2b'; c.beginPath(); c.moveTo(-26, -24); c.quadraticCurveTo(0, -14, 26, -24); c.quadraticCurveTo(0, -20, -26, -24); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-12, -21); c.lineTo(-10, -38); c.quadraticCurveTo(0, -33, 10, -38); c.lineTo(12, -21); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#3d2412'; c.fillRect(-11, -26, 22, 3);
    } else if (id === 'flower') {
      const cols = ['#ff5fa2', '#ffd23f', '#ffffff', '#7bdff2', '#ff8a3d'];
      for (let i = 0; i < 5; i++) { const a = Math.PI + (i + 0.5) * (Math.PI / 5); c.fillStyle = cols[i]; circ(c, Math.cos(a) * 15, -16 + Math.sin(a) * 12, 4.5); c.fill(); c.stroke(); }
      c.fillStyle = '#5fb544'; for (const dx of [-17, 17]) { ell(c, dx, -15, 4, 2); c.fill(); }
    } else if (id === 'top') {
      c.fillStyle = '#1f1b24'; ell(c, 0, -22, 18, 4); c.fill(); c.stroke();
      c.fillRect(-10, -46, 20, 24); c.strokeRect(-10, -46, 20, 24);
      c.fillStyle = '#d62828'; c.fillRect(-10, -28, 20, 4);
    } else if (id === 'chef') {
      c.fillStyle = '#ffffff'; c.fillRect(-11, -27, 22, 8); c.strokeRect(-11, -27, 22, 8);
      for (const [dx, dy, r] of [[-8, -33, 7], [0, -37, 8], [8, -33, 7]]) { circ(c, dx, dy, r); c.fill(); c.stroke(); }
      c.fillRect(-10, -33, 20, 7);
    }
    c.restore();
  }
  function drawStar(c, x, y, r, col) {
    c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = '#7a5a00'; c.lineWidth = 1; c.stroke();
  }

  function drawCoon(c, e, target) {
    const b = e.body, x = b.position.x, y = b.position.y;
    c.save(); c.translate(x, y); c.rotate(b.angle); c.scale(e.r / 22, e.r / 22);
    const bob = Math.sin(time * 2 + e.seed) * 0.6;
    // tail
    c.save(); c.translate(-14, 10); c.rotate(-0.5 + Math.sin(time * 2.5 + e.seed) * 0.25);
    for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#2f3138' : '#8a8f99'; ell(c, -6 - i * 5, -i * 3, 7 - i * 0.6, 6 - i * 0.5); c.fill(); }
    c.restore();
    if (e.type === 'king') {
      c.fillStyle = '#b3263a'; c.strokeStyle = '#5a0f1c'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(-18, -6); c.lineTo(-29, 21); c.quadraticCurveTo(0, 27, 29, 21); c.lineTo(18, -6); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#fff8ec'; c.beginPath(); c.moveTo(-30, 18); c.quadraticCurveTo(0, 25, 30, 18); c.lineTo(29, 24); c.quadraticCurveTo(0, 31, -29, 24); c.closePath(); c.fill();
      c.fillStyle = '#16131c'; for (const kx of [-20, -8, 4, 16]) c.fillRect(kx, 22, 2, 4);
    }
    c.fillStyle = '#8a8f99'; c.strokeStyle = '#2a2c33'; c.lineWidth = 1.6;
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 17, -2); c.lineTo(s * 27, 3); c.lineTo(s * 20, 5); c.lineTo(s * 26, 10); c.lineTo(s * 16, 11); c.closePath(); c.fill(); c.stroke(); }
    // ears
    for (const s of [-1, 1]) {
      c.fillStyle = '#6e737d'; c.strokeStyle = '#2a2c33'; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(s * 7, -17); c.lineTo(s * 17, -27 + bob); c.lineTo(s * 19, -11); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#e9a3a8'; c.beginPath(); c.moveTo(s * 10, -16); c.lineTo(s * 16, -23 + bob); c.lineTo(s * 17, -13); c.closePath(); c.fill();
    }
    // head
    const g = c.createRadialGradient(-6, -8, 3, 0, 0, 24);
    g.addColorStop(0, '#c3c7cf'); g.addColorStop(0.5, '#9a9fa9'); g.addColorStop(1, '#6a6f79');
    circ(c, 0, 0, 22); c.fillStyle = g; c.fill(); c.strokeStyle = '#2a2c33'; c.lineWidth = 2.2; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.2; c.beginPath();
    for (const fx of [-7, -3, 1, 5]) { c.moveTo(fx, -20); c.lineTo(fx + 1.5, -15.5); }
    c.stroke();
    // muzzle + mask
    c.fillStyle = '#f2efe9'; ell(c, 0, 9, 13, 9); c.fill();
    c.fillStyle = '#ece7df'; ell(c, -10, -9, 6, 4, -0.4); c.fill(); ell(c, 10, -9, 6, 4, 0.4); c.fill();
    c.fillStyle = '#2b2d33';
    c.beginPath(); c.moveTo(-20, -2); c.quadraticCurveTo(-12, -12, 0, -4); c.quadraticCurveTo(12, -12, 20, -2); c.quadraticCurveTo(12, 6, 0, 1); c.quadraticCurveTo(-12, 6, -20, -2); c.fill();
    // eyes
    const scared = flying.some((h) => !h.done && Math.hypot(h.body.position.x - x, h.body.position.y - y) < 260);
    const hurtNow = e.hurtT > 0;
    e.blinkT -= 1 / 60; if (e.blinkT < -0.12) e.blinkT = rand(2, 5);
    let lx = 0, ly = 0;
    if (target) { const dx = target.x - x, dy = target.y - y, d = Math.hypot(dx, dy) || 1, ca = Math.cos(-b.angle), sa = Math.sin(-b.angle); lx = ((dx * ca - dy * sa) / d) * 2; ly = ((dx * sa + dy * ca) / d) * 2; }
    for (const s of [-1, 1]) {
      const ex = s * 8, ey = -3;
      if (hurtNow) {
        c.strokeStyle = '#fff'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(ex - 3.5, ey - 3.5); c.lineTo(ex + 3.5, ey + 3.5); c.moveTo(ex + 3.5, ey - 3.5); c.lineTo(ex - 3.5, ey + 3.5); c.stroke();
      } else if (e.blinkT < 0) {
        c.strokeStyle = '#fff'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(ex - 4, ey); c.lineTo(ex + 4, ey); c.stroke();
      } else {
        const er = scared ? 5.5 : 4.4;
        c.fillStyle = '#fff'; circ(c, ex, ey, er); c.fill();
        c.fillStyle = '#16131c'; circ(c, ex + lx, ey + ly, scared ? 1.8 : 2.4); c.fill();
        if (!scared) { c.fillStyle = '#2b2d33'; c.fillRect(ex - 5, ey - 5.5, 10, 4.2); } // smug half-lids
      }
    }
    // nose, mouth
    c.fillStyle = '#16131c'; ell(c, 0, 5, 3.6, 2.6); c.fill();
    c.fillStyle = 'rgba(255,255,255,.6)'; ell(c, -1, 4, 1.2, 0.7); c.fill();
    c.strokeStyle = 'rgba(30,30,36,.55)'; c.lineWidth = 0.8; c.beginPath();
    for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { c.moveTo(s * 7, 8 + k); c.lineTo(s * 19, 6 + k * 3.5); }
    c.stroke();
    c.strokeStyle = '#16131c'; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath();
    if (scared || hurtNow) { ell(c, 0, 12.5, 3.2, 3.6); c.fillStyle = '#5a1f2a'; c.fill(); c.stroke(); }
    else {
      c.moveTo(-6, 10); c.quadraticCurveTo(1, 15, 8, 9); c.stroke();
      c.fillStyle = '#fff'; c.fillRect(1.5, 11.2, 2.6, 2.6);
    }
    if (scared && !hurtNow) { c.fillStyle = '#9fd8ff'; c.beginPath(); c.moveTo(18, -16); c.quadraticCurveTo(22, -9, 18, -7); c.quadraticCurveTo(14, -9, 18, -16); c.fill(); }
    c.fillStyle = '#7d828c'; c.strokeStyle = '#2a2c33'; c.lineWidth = 1.4;
    for (const s of [-1, 1]) { ell(c, s * 9, 19, 5.5, 3.6); c.fill(); c.stroke(); c.beginPath(); c.moveTo(s * 9 - 1.5, 17.5); c.lineTo(s * 9 - 1.5, 20.5); c.moveTo(s * 9 + 1.5, 17.5); c.lineTo(s * 9 + 1.5, 20.5); c.stroke(); }
    // headwear
    if (e.type === 'hat') drawHelmet(c, 0, -15, (e.hp / e.maxHp) < 0.5);
    if (e.type === 'king') drawCrown(c, 0, -19);
    c.restore();
  }
  function drawHelmet(c, x, y, dented) {
    c.save(); c.translate(x, y);
    c.fillStyle = '#f2b705'; c.strokeStyle = '#6b4d00'; c.lineWidth = 1.8;
    c.beginPath(); c.arc(0, 2, 16, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
    c.fillRect(-21, 0, 42, 5); c.strokeRect(-21, 0, 42, 5);
    c.fillStyle = '#ffd84d'; c.fillRect(-3, -13, 6, 13);
    c.fillStyle = '#6b4d00'; circ(c, 0, -5, 4.2); c.fill(); c.fillStyle = '#fff6c2'; circ(c, 0, -5, 3); c.fill();
    if (theme.lights) { const gl = c.createRadialGradient(0, -5, 1, 0, -5, 22); gl.addColorStop(0, 'rgba(255,240,170,.6)'); gl.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = gl; c.fillRect(-22, -27, 44, 44); }
    if (dented) { c.strokeStyle = '#6b4d00'; c.beginPath(); c.moveTo(-9, -9); c.lineTo(-4, -4); c.lineTo(-8, -1); c.stroke(); }
    c.restore();
  }
  function drawCrown(c, x, y) {
    c.save(); c.translate(x, y);
    c.fillStyle = '#f4c24d'; c.strokeStyle = '#7a5a00'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(-13, 4); c.lineTo(-15, -10); c.lineTo(-7, -3); c.lineTo(0, -14); c.lineTo(7, -3); c.lineTo(15, -10); c.lineTo(13, 4); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#d9304a'; circ(c, 0, -1, 2.4); c.fill(); c.fillStyle = '#3aa0d9'; circ(c, -8, 0, 1.8); c.fill(); circ(c, 8, 0, 1.8); c.fill();
    c.restore();
  }

  function drawBlock(c, e) {
    const b = e.body;
    c.save(); c.translate(b.position.x, b.position.y); c.rotate(b.angle);
    if (e.mat === 'wood') drawWood(c, e); else if (e.mat === 'glass') drawGlass(c, e); else drawStone(c, e);
    const dmg = 1 - e.hp / e.maxHp;
    if (dmg > 0.12) {
      const n = Math.min(4, Math.ceil(dmg * 4));
      for (const [col, lw, off] of [[e.mat === 'glass' ? 'rgba(40,110,150,.6)' : 'rgba(255,255,255,.25)', 2.6, 0.8], [e.mat === 'glass' ? 'rgba(255,255,255,.95)' : e.mat === 'wood' ? '#4a2508' : '#2c3035', 1.6, 0]]) {
        c.strokeStyle = col; c.lineWidth = lw;
        for (let i = 0; i < n; i++) { c.beginPath(); for (const [px, py] of e.cracks[i]) c.lineTo(px + off, py + off); c.stroke(); }
      }
    }
    c.restore();
  }
  // Wood and stone are drawn with their long side along x.
  function longAxis(c, e) {
    let w = e.w, h = e.h;
    if (h > w) { c.rotate(Math.PI / 2); [w, h] = [h, w]; }
    return [w, h];
  }
  function drawWood(c, e) {
    c.save();
    const [w, h] = longAxis(c, e);
    c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 3);
    const g = c.createLinearGradient(0, -h / 2, 0, h / 2);
    g.addColorStop(0, '#e6b073'); g.addColorStop(0.5, '#c88b4c'); g.addColorStop(1, '#9a5d2a');
    c.fillStyle = g; c.fill();
    c.save(); c.clip();
    c.strokeStyle = 'rgba(95,50,18,.38)'; c.lineWidth = 1.1;
    for (let i = 1; i <= 3; i++) {
      c.beginPath();
      for (let t = -w / 2; t <= w / 2; t += 5) c.lineTo(t, -h / 2 + (h * i) / 4 + Math.sin(t * 0.07 + e.seed + i * 2) * 1.6 + Math.sin(t * 0.21 + i) * 0.6);
      c.stroke();
    }
    if (w > 45) {
      const kx = (((e.seed * 37) % 1) - 0.5) * w * 0.6;
      c.fillStyle = 'rgba(90,45,15,.55)'; ell(c, kx, 0, 4, 2.2); c.fill();
      c.strokeStyle = 'rgba(90,45,15,.35)'; ell(c, kx, 0, 7.5, 3.8); c.stroke();
    }
    if (Math.abs(e.w - e.h) < 4) {
      // crate: inner frame and a diagonal brace
      c.strokeStyle = 'rgba(80,40,12,.55)'; c.lineWidth = 2;
      c.strokeRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10);
      c.lineWidth = 5; c.strokeStyle = '#b97a3e'; c.beginPath(); c.moveTo(-w / 2 + 7, h / 2 - 7); c.lineTo(w / 2 - 7, -h / 2 + 7); c.stroke();
      c.lineWidth = 1; c.strokeStyle = 'rgba(80,40,12,.6)'; c.stroke();
    } else {
      c.fillStyle = 'rgba(90,45,15,.22)'; c.fillRect(-w / 2, -h / 2, 5, h); c.fillRect(w / 2 - 5, -h / 2, 5, h);
    }
    c.fillStyle = 'rgba(255,238,205,.4)'; c.fillRect(-w / 2, -h / 2, w, 2.5);
    c.fillStyle = 'rgba(60,30,10,.28)'; c.fillRect(-w / 2, h / 2 - 3, w, 3);
    c.restore();
    c.strokeStyle = '#5e3412'; c.lineWidth = 2; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 3); c.stroke();
    if (w > 40 && Math.abs(e.w - e.h) >= 4) {
      for (const nx of [-w / 2 + 9, w / 2 - 9]) {
        c.fillStyle = '#5d6066'; circ(c, nx, 0, 2.3); c.fill();
        c.fillStyle = 'rgba(255,255,255,.65)'; circ(c, nx - 0.7, -0.7, 0.8); c.fill();
      }
    }
    c.restore();
  }
  function drawGlass(c, e) {
    const w = e.w, h = e.h;
    c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 2);
    const g = c.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
    g.addColorStop(0, 'rgba(232,250,255,.8)'); g.addColorStop(0.5, 'rgba(160,220,245,.45)'); g.addColorStop(1, 'rgba(110,190,228,.65)');
    c.fillStyle = g; c.fill();
    c.save(); c.clip();
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3;
    const m = Math.min(w, h);
    c.beginPath(); c.moveTo(-w / 2 + 6, h / 2); c.lineTo(-w / 2 + 6 + m * 1.2, -h / 2); c.stroke();
    c.lineWidth = 1.5; c.beginPath(); c.moveTo(-w / 2 + 14, h / 2); c.lineTo(-w / 2 + 14 + m * 1.2, -h / 2); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-w / 2, -h / 2, w, Math.min(4, h * 0.2));
    c.restore();
    if (w > 12 && h > 12) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.2; c.strokeRect(-w / 2 + 3.5, -h / 2 + 3.5, w - 7, h - 7); }
    c.strokeStyle = 'rgba(45,125,170,.95)'; c.lineWidth = 2; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 2); c.stroke();
    const tw = Math.sin(time * 1.7 + e.seed * 10);
    if (tw > 0.9) sparkle(c, -w / 2 + 6, -h / 2 + 6, 7 * (tw - 0.9) / 0.1);
  }
  function sparkle(c, x, y, s) {
    c.fillStyle = '#ffffff'; c.beginPath();
    c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s); c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s);
    c.fill();
  }
  function drawStone(c, e) {
    c.save();
    const [w, h] = longAxis(c, e);
    c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 3);
    c.fillStyle = '#5f656c'; c.fill();
    c.save(); c.clip();
    const rows = Math.max(1, Math.round(h / 20)), rh = h / rows, rnd = seeded(Math.floor(e.seed * 1000));
    const tones = ['#adb3ba', '#9ca3aa', '#b8bec4', '#a3a59c'];
    for (let r = 0; r < rows; r++) {
      for (let x = -w / 2 - (r % 2 ? 14 : 0); x < w / 2;) {
        const bl = 24 + rnd() * 12, bx = x + 1.3, by = -h / 2 + r * rh + 1.3, bw = bl - 2.6, bh = rh - 2.6;
        c.fillStyle = tones[Math.floor(rnd() * tones.length)];
        c.beginPath(); c.roundRect(bx, by, bw, bh, 3); c.fill();
        c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(bx + 2, by + 1, bw - 4, 1.6);
        c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(bx + 2, by + bh - 2, bw - 4, 1.6);
        c.fillStyle = 'rgba(55,60,66,.35)';
        for (let k = 0; k < 3; k++) { circ(c, bx + rnd() * bw, by + rnd() * bh, 0.6 + rnd() * 1.2); c.fill(); }
        if (rnd() < 0.18) { c.fillStyle = 'rgba(110,150,70,.55)'; ell(c, bx + bw * 0.3, by + bh - 2, 5, 2.4); c.fill(); }
        x += bl;
      }
    }
    c.restore();
    c.strokeStyle = '#41464c'; c.lineWidth = 2.2; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 3); c.stroke();
    c.restore();
  }

  function drawHay(c, e) {
    const b = e.body, w = e.w, h = e.h, x0 = b.position.x - w / 2, y0 = b.position.y - h / 2;
    const rows = Math.round(h / 70), bh = h / rows;
    for (let r = 0; r < rows; r++) {
      const off = r % 2 ? bh * 0.8 : 0, y = y0 + r * bh;
      for (let x = x0 - off; x < x0 + w; x += bh * 1.6) {
        const bx = Math.max(x, x0), bw = Math.min(x + bh * 1.6, x0 + w) - bx;
        const g = c.createLinearGradient(0, y, 0, y + bh); g.addColorStop(0, '#f6d77a'); g.addColorStop(1, '#d4a640');
        c.fillStyle = g; c.beginPath(); c.roundRect(bx + 1, y + 1, bw - 2, bh - 2, 6); c.fill();
        c.strokeStyle = '#9a7020'; c.lineWidth = 2; c.stroke();
        c.strokeStyle = 'rgba(154,112,32,.45)'; c.lineWidth = 1;
        for (let k = 0; k < bw / 7; k++) { const sx = bx + 4 + k * 7; c.beginPath(); c.moveTo(sx, y + 5); c.lineTo(sx + 3, y + bh - 5); c.stroke(); }
        c.strokeStyle = '#8b3a2a'; c.lineWidth = 2.5;
        for (const t of [0.3, 0.7]) { c.beginPath(); c.moveTo(bx + bw * t, y + 2); c.lineTo(bx + bw * t, y + bh - 2); c.stroke(); }
      }
    }
  }

  // ---------- scenery: one time of day per level, static layers cached ----------
  const LEVEL_THEMES = ['morning', 'noon', 'golden', 'sunset', 'dusk', 'night'];
  const THEMES = {
    morning: { sky: ['#5fb8ec', '#a9def6', '#fde8bd'], body: 'sun', at: [0.84, 0.17], sun: ['#ffd84d', '#e8a417'], mount: ['#a9c7df', '#8fb3cf'], hills: ['#a8d98a', '#86c66a'], field: ['#c4dc84', '#a9cf6a'], haze: 'rgba(253,232,189,.6)', cloud: ['#ffffff', '#cfe1ef'], grass: '#5fb544', dim: 0, tint: null, birds: true, bugs: true },
    noon: { sky: ['#3d9fe6', '#86cdf2', '#d8f0fb'], body: 'sun', at: [0.6, 0.11], sun: ['#ffe066', '#f0b21c'], mount: ['#9fc1dc', '#86aecb'], hills: ['#9fd47c', '#7cc061'], field: ['#d8e27a', '#b9d35f'], haze: 'rgba(216,240,251,.6)', cloud: ['#ffffff', '#c9dff0'], grass: '#58b23f', dim: 0, tint: null, birds: true, bugs: true },
    golden: { sky: ['#6aa6d6', '#f1d8a6', '#f6b46c'], body: 'sun', at: [0.8, 0.32], sun: ['#ffcf4d', '#e09417'], rays: 0.1, mount: ['#c7b2a0', '#ad967f'], hills: ['#bccb6e', '#97b252'], field: ['#e6c65a', '#d1aa3c'], haze: 'rgba(246,180,108,.55)', cloud: ['#fff1dc', '#e3b38c'], grass: '#78a83a', dim: 0.05, tint: 'rgba(255,160,50,0.07)', birds: true, bugs: true },
    sunset: { sky: ['#463c8c', '#df6a8c', '#ffb56a'], body: 'sun', at: [0.76, 0.5], big: 1.5, sun: ['#ffa94d', '#d9661f'], rays: 0.14, mount: ['#8c5f8f', '#704c7d'], hills: ['#7b8f52', '#5e7840'], field: ['#b0934a', '#94803c'], haze: 'rgba(255,170,120,.55)', cloud: ['#ffd2b8', '#b9708f'], grass: '#5d8a3a', dim: 0.12, tint: 'rgba(255,100,60,0.09)', birds: true },
    dusk: { sky: ['#1e2456', '#5b4a8f', '#e0928a'], body: 'moon', at: [0.74, 0.26], stars: 0.5, mount: ['#4d4a74', '#3e3c62'], hills: ['#4e6c4e', '#3f5b3f'], field: ['#5f6e3d', '#505e33'], haze: 'rgba(224,146,138,.4)', cloud: ['#c9b5d8', '#6b5a8f'], grass: '#3f6e45', dim: 0.28, tint: 'rgba(60,50,140,0.14)', lights: true, bats: true },
    night: { sky: ['#0a0f2e', '#1b2858', '#34477a'], body: 'moon', at: [0.82, 0.16], stars: 1, mount: ['#2b355c', '#232c4d'], hills: ['#2f4c47', '#26403b'], field: ['#35523f', '#2d4637'], haze: 'rgba(80,100,170,.35)', cloud: ['#56628e', '#2b3358'], grass: '#2e5a46', dim: 0.42, tint: 'rgba(30,40,110,0.2)', lights: true, bats: true, fireflies: true },
  };
  let theme = THEMES.morning;
  const skyCv = document.createElement('canvas'), landCv = document.createElement('canvas');
  let vignette = null;
  const windmill = { x: 380, y: 700 }, chimney = { x: 480, y: 640 };

  // hex in, hex out; amt > 0 mixes toward white, < 0 toward black
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16), t = amt < 0 ? 0 : 255, k = Math.abs(amt);
    const f = (v) => Math.round(v + (t - v) * k);
    return '#' + ((1 << 24) + (f(n >> 16) << 16) + (f((n >> 8) & 255) << 8) + f(n & 255)).toString(16).slice(1);
  }
  const clearOf = (rgba) => rgba.replace(/[\d.]+\)$/, '0)');
  const farHillY = (x) => G - 150 - 70 * Math.sin(x * 0.0035) - 35 * Math.sin(x * 0.011 + 1);
  const nearHillY = (x) => G - 60 - 40 * Math.sin(x * 0.006 + 2);
  const tri = (x) => Math.abs((((x % 2) + 2) % 2) - 1);

  const clouds = Array.from({ length: 7 }, (_, i) => ({ x: Math.random(), y: 0.06 + Math.random() * 0.3, s: 0.6 + Math.random() * 0.8, v: 0.004 + Math.random() * 0.006, seed: i, sprite: null }));
  const flyers = Array.from({ length: 5 }, () => ({ x: Math.random() * 1.3, y: rand(0.1, 0.34), v: rand(0.012, 0.022), ph: rand(0, TAU), s: rand(0.7, 1.2) }));
  const butterflies = Array.from({ length: 4 }, () => ({ x: rand(350, 1600), y: rand(G - 140, G - 40), ph: rand(0, TAU), col: pick(['#ffd23f', '#ff8fb1', '#ffffff', '#9fd8ff']) }));
  const fireflies = Array.from({ length: 34 }, () => ({ x: rand(-100, LEVEL_W + 100), y: rand(G - 260, G - 10), ph: rand(0, TAU), sp: rand(0.3, 0.9) }));
  const frontGrass = Array.from({ length: 760 }, () => ({ x: rand(-500, LEVEL_W + 500), h: rand(5, 14), lean: rand(-5, 5), light: Math.random() < 0.5 }));
  const frontFlowers = Array.from({ length: 34 }, () => ({ x: rand(-400, LEVEL_W + 400), h: rand(10, 20), c: pick(['#ffffff', '#ffd23f', '#ff8fb1', '#b89cff']) }));
  const TREES = [[-330, 1, 'round'], [-200, 0.85, 'pine'], [-60, 0.7, 'poplar'], [640, 1.1, 'round'], [730, 0.8, 'pine'], [870, 0.9, 'poplar'], [1960, 1.1, 'round'], [2070, 0.9, 'pine'], [2230, 1.2, 'round']];

  function buildScenery() {
    for (const cv of [skyCv, landCv]) { cv.width = canvas.width; cv.height = canvas.height; }
    const s = skyCv.getContext('2d'); s.setTransform(DPR, 0, 0, DPR, 0, 0); paintSky(s);
    const l = landCv.getContext('2d'); l.setTransform(DPR * zoom, 0, 0, DPR * zoom, -camX * zoom * DPR, offY() * DPR); paintLand(l);
    for (const cl of clouds) cl.sprite = makeCloudSprite(cl.s * Math.max(40, H * 0.06), cl.seed);
    vignette = ctx.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.35, W / 2, H * 0.5, Math.max(W, H) * 0.78);
    vignette.addColorStop(0, 'rgba(25,15,45,0)'); vignette.addColorStop(1, theme.stars ? 'rgba(5,5,20,.45)' : 'rgba(25,15,45,.26)');
    sceneryDirty = false;
  }

  function paintSky(c) {
    const T = theme;
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, T.sky[0]); g.addColorStop(0.55, T.sky[1]); g.addColorStop(1, T.sky[2]);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (T.stars) {
      const rnd = seeded(7);
      c.fillStyle = '#ffffff';
      for (let i = 0; i < 260; i++) {
        const x = rnd() * W, y = rnd() * H * 0.72, r = rnd() * 1.3 + 0.3;
        c.globalAlpha = T.stars * Math.max(0, 1 - y / (H * 0.78)) * (0.35 + rnd() * 0.65);
        circ(c, x, y, r); c.fill();
      }
      // a faint milky band
      c.globalAlpha = 0.07 * T.stars; c.fillStyle = '#c9d4ff';
      c.save(); c.translate(W * 0.3, H * 0.05); c.rotate(0.35); ell(c, 0, 0, W * 0.6, H * 0.06); c.fill(); c.restore();
      c.globalAlpha = 1;
    }
    const sx = T.at[0] * W, sy = T.at[1] * H, sr = Math.min(W, H) * 0.065 * (T.big || 1);
    const glow = c.createRadialGradient(sx, sy, sr * 0.5, sx, sy, sr * (T.body === 'moon' ? 4 : 6));
    glow.addColorStop(0, T.body === 'moon' ? 'rgba(220,230,255,.35)' : 'rgba(255,240,170,.65)'); glow.addColorStop(1, 'rgba(255,240,170,0)');
    c.fillStyle = glow; c.fillRect(0, 0, W, H);
    if (T.rays) {
      const L = Math.max(W, H) * 1.3;
      c.save(); c.translate(sx, sy); c.fillStyle = `rgba(255,240,200,${T.rays})`;
      for (let i = 0; i < 14; i++) { c.rotate(TAU / 14); c.beginPath(); c.moveTo(0, 0); c.lineTo(L, -L * 0.05); c.lineTo(L, L * 0.05); c.closePath(); c.fill(); }
      c.restore();
    }
  }

  function makeCloudSprite(s, seed) {
    const T = theme, rnd = seeded(seed * 97 + 3), n = 5 + Math.floor(rnd() * 3), puffs = [];
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      puffs.push([(t - 0.5) * s * 2.6 + (rnd() - 0.5) * s * 0.3, -Math.sin(t * Math.PI) * s * 0.55 + (rnd() - 0.5) * s * 0.2, s * (0.42 + Math.sin(t * Math.PI) * 0.45 + rnd() * 0.12)]);
    }
    const w = s * 5.2, h = s * 2.8, cv = document.createElement('canvas');
    cv.width = Math.ceil(w * DPR); cv.height = Math.ceil(h * DPR);
    const c = cv.getContext('2d'); c.scale(DPR, DPR); c.translate(w / 2, h * 0.64);
    c.fillStyle = T.cloud[1];
    for (const [x, y, r] of puffs) { circ(c, x, y + s * 0.12, r); c.fill(); }
    const g = c.createLinearGradient(0, -s * 1.2, 0, s * 0.35);
    g.addColorStop(0, shade(T.cloud[0], T.stars ? 0.25 : 0.6)); g.addColorStop(0.5, T.cloud[0]); g.addColorStop(1, T.cloud[1]);
    c.fillStyle = g;
    for (const [x, y, r] of puffs) { circ(c, x, y, r); c.fill(); }
    const hl = c.createRadialGradient(-s * 0.4, -s * 0.9, 0, -s * 0.4, -s * 0.9, s * 1.4);
    hl.addColorStop(0, 'rgba(255,255,255,.35)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
    c.globalCompositeOperation = 'source-atop'; c.fillStyle = hl; c.fillRect(-w / 2, -h, w, h * 2);
    return { cv, w, h };
  }

  function ridge(c, x0, x1, fy, step = 20) {
    c.beginPath(); c.moveTo(x0, G + 10);
    for (let x = x0; x <= x1 + step; x += step) c.lineTo(x, fy(x));
    c.lineTo(x1 + step, G + 10); c.closePath();
  }

  function paintLand(c) {
    const T = theme, d = T.dim, x0 = camX - 160, x1 = camX + W / zoom + 160;
    let g;
    // far range with snow caps
    const m1 = (x) => { const n = 0.5 + 0.28 * Math.sin(x * 0.0042 + 1.3) + 0.14 * Math.sin(x * 0.0113 + 4) + 0.08 * Math.sin(x * 0.031); return G - 200 - 230 * Math.pow(Math.max(0, n), 1.6) - tri(x / 90) * 14; };
    ridge(c, x0, x1, m1, 15);
    g = c.createLinearGradient(0, G - 470, 0, G - 160); g.addColorStop(0, shade(T.mount[0], 0.1)); g.addColorStop(1, T.mount[0]);
    c.fillStyle = g; c.fill();
    c.save(); c.clip();
    c.fillStyle = T.stars ? 'rgba(210,220,255,.7)' : 'rgba(255,255,255,.92)';
    c.beginPath(); c.moveTo(x0, G - 800); c.lineTo(x1 + 20, G - 800);
    for (let x = x1 + 20; x >= x0; x -= 15) c.lineTo(x, G - 350 + Math.sin(x * 0.06) * 7 + Math.sin(x * 0.17) * 4);
    c.closePath(); c.fill();
    c.restore();
    // nearer range
    const m2 = (x) => G - 170 - 110 * (0.5 + 0.3 * Math.sin(x * 0.0061 + 0.4) + 0.2 * Math.sin(x * 0.017 + 2)) - tri(x / 70) * 8;
    ridge(c, x0, x1, m2, 14); c.fillStyle = T.mount[1]; c.fill();
    // haze over the ranges
    g = c.createLinearGradient(0, G - 340, 0, G - 120); g.addColorStop(0, clearOf(T.haze)); g.addColorStop(1, T.haze);
    c.fillStyle = g; c.fillRect(x0, G - 340, x1 - x0 + 20, 220);

    // far hill: a patchwork of fields with hedgerows
    ridge(c, x0, x1, farHillY); c.fillStyle = T.hills[0]; c.fill();
    c.save(); c.clip();
    const rnd = seeded(31);
    for (let px = x0; px < x1;) {
      const pw = 130 + rnd() * 170, kind = Math.floor(rnd() * 3);
      if (kind < 2) {
        for (let k = 1; k < 15; k++) {
          c.strokeStyle = k % 2 ? T.field[kind] : T.field[1 - kind]; c.lineWidth = 6; c.beginPath();
          for (let x = px; x <= px + pw; x += 10) c.lineTo(x, farHillY(x) + k * 9 + 4);
          c.stroke();
        }
      } else {
        c.fillStyle = shade(T.hills[0], -0.2);
        for (let y = 14; y < 130; y += 15) for (let x = px + 8; x < px + pw - 6; x += 18) { circ(c, x + ((y / 15) % 2 ? 9 : 0), farHillY(x) + y, 4.5); c.fill(); }
      }
      c.fillStyle = shade(T.hills[0], -0.32);
      for (let y = 0; y < 150; y += 6) { circ(c, px + Math.sin(y * 0.3) * 2, farHillY(px) + y, 4); c.fill(); }
      px += pw;
    }
    c.restore();
    for (let x = x0 + 30; x < x1; x += 70 + ((x * 13) % 50)) {
      if (x > 330 && x < 560) continue;
      c.fillStyle = shade(T.hills[0], -0.3); circ(c, x, farHillY(x) - 8, 9); c.fill(); circ(c, x + 7, farHillY(x) - 4, 6); c.fill();
    }
    drawFarm(c);

    // near hill with grass texture, trees and bushes
    ridge(c, x0, x1, nearHillY);
    g = c.createLinearGradient(0, G - 110, 0, G); g.addColorStop(0, T.hills[1]); g.addColorStop(1, shade(T.hills[1], -0.15));
    c.fillStyle = g; c.fill();
    c.strokeStyle = shade(T.hills[1], 0.14); c.lineWidth = 1.3; c.beginPath();
    const r2 = seeded(5);
    for (let i = 0; i < 420; i++) { const x = x0 + r2() * (x1 - x0), top = nearHillY(x), y = top + 4 + r2() * (G - top); c.moveTo(x, y); c.lineTo(x + 2, y - 5); }
    c.stroke();
    for (const [tx, s, kind] of TREES) if (tx > x0 - 100 && tx < x1 + 100) drawTree(c, tx, nearHillY(tx) + 8, s, kind);
    for (const [bx, s] of [[300, 1], [520, 0.8], [900, 1.1], [1480, 0.9], [1880, 1]]) drawBush(c, bx, G - 2, s);

    drawBarn(c, 20, G);
    drawFence(c, x0, x1);
    drawSign(c, LEVEL_W - 140, G);
    drawTrashCan(c, LEVEL_W - 50, G);
    drawSoil(c, x0, x1);
    // slingshot shadow
    c.fillStyle = 'rgba(30,20,40,.25)'; ell(c, SLING.x + 6, G + 3, 22, 5); c.fill();
  }

  function drawTree(c, x, y, s, kind) {
    const T = theme, leaf = shade(T.hills[1], -0.22), light = shade(T.hills[1], 0.08), dark = shade(T.hills[1], -0.45), trunk = shade('#6b4a2b', -T.dim);
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = 'rgba(30,20,40,.18)'; ell(c, 8, 0, 34, 6); c.fill();
    c.fillStyle = trunk; c.beginPath(); c.moveTo(-6, 0); c.lineTo(-4, -46); c.lineTo(4, -46); c.lineTo(7, 0); c.quadraticCurveTo(0, 3, -6, 0); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-1, -6); c.lineTo(-1, -30); c.moveTo(3, -12); c.lineTo(2, -36); c.stroke();
    if (kind === 'pine') {
      for (let i = 0; i < 3; i++) {
        const ty = -30 - i * 24, tw = 34 - i * 8;
        c.fillStyle = leaf; c.beginPath(); c.moveTo(-tw, ty); c.lineTo(0, ty - 38); c.lineTo(tw, ty); c.closePath(); c.fill();
        c.fillStyle = dark; c.beginPath(); c.moveTo(0, ty - 38); c.lineTo(tw, ty); c.lineTo(4, ty); c.closePath(); c.fill();
        c.fillStyle = light; c.beginPath(); c.moveTo(0, ty - 38); c.lineTo(-tw * 0.6, ty - 12); c.lineTo(-tw * 0.3, ty - 12); c.closePath(); c.fill();
      }
    } else if (kind === 'poplar') {
      c.fillStyle = dark; ell(c, 4, -82, 20, 50); c.fill();
      c.fillStyle = leaf; ell(c, 0, -84, 18, 48); c.fill();
      c.fillStyle = light; ell(c, -6, -98, 8, 26, -0.1); c.fill();
    } else {
      const puffs = [[0, -78, 30], [-24, -58, 22], [24, -60, 24], [0, -50, 26], [-14, -94, 18], [15, -92, 19]];
      c.fillStyle = dark; for (const [px, py, r] of puffs) { circ(c, px + 5, py + 5, r); c.fill(); }
      c.fillStyle = leaf; for (const [px, py, r] of puffs) { circ(c, px, py, r); c.fill(); }
      c.fillStyle = light; for (const [px, py, r] of puffs) { circ(c, px - r * 0.3, py - r * 0.35, r * 0.45); c.fill(); }
      if (!T.stars) { c.fillStyle = '#e0433a'; for (const [ax, ay] of [[-16, -66], [12, -82], [20, -54], [-4, -98], [2, -58]]) { circ(c, ax, ay, 3); c.fill(); } }
    }
    c.restore();
  }
  function drawBush(c, x, y, s) {
    const T = theme, base = shade(T.hills[1], -0.18);
    c.save(); c.translate(x, y); c.scale(s, s);
    const puffs = [[-22, -10, 14], [0, -16, 18], [22, -10, 14], [-10, -4, 12], [12, -4, 12]];
    c.fillStyle = shade(T.hills[1], -0.4); for (const [px, py, r] of puffs) { circ(c, px + 3, py + 3, r); c.fill(); }
    c.fillStyle = base; for (const [px, py, r] of puffs) { circ(c, px, py, r); c.fill(); }
    c.fillStyle = shade(T.hills[1], 0.1); for (const [px, py, r] of puffs) { circ(c, px - r * 0.3, py - r * 0.35, r * 0.4); c.fill(); }
    if (!T.stars) { c.fillStyle = '#ffffff'; for (const [fx, fy] of [[-14, -16], [6, -26], [18, -14]]) { circ(c, fx, fy, 2.2); c.fill(); } }
    c.restore();
  }

  function drawFarm(c) {
    const T = theme, d = T.dim, line = shade('#5a4a3a', -d);
    // windmill
    const wx = 380, wy = farHillY(wx) + 8;
    c.fillStyle = shade('#d9c7a5', -d); c.strokeStyle = line; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(wx - 13, wy); c.lineTo(wx - 5, wy - 78); c.lineTo(wx + 5, wy - 78); c.lineTo(wx + 13, wy); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); for (let k = 0; k < 4; k++) { const y1 = wy - k * 19, y2 = wy - (k + 1) * 19, w1 = 13 - k * 2, w2 = 13 - (k + 1) * 2; c.moveTo(wx - w1, y1); c.lineTo(wx + w2, y2); c.moveTo(wx + w1, y1); c.lineTo(wx - w2, y2); } c.stroke();
    c.fillStyle = shade('#8e3b2f', -d); c.beginPath(); c.moveTo(wx - 9, wy - 76); c.lineTo(wx, wy - 88); c.lineTo(wx + 9, wy - 76); c.closePath(); c.fill();
    windmill.x = wx; windmill.y = wy - 80;
    // farmhouse
    const fx = 470, fy = farHillY(fx) + 8;
    c.fillStyle = shade('#f1e6d0', -d); c.fillRect(fx - 28, fy - 28, 56, 28);
    c.fillStyle = shade('#b8392b', -d); c.beginPath(); c.moveTo(fx - 34, fy - 26); c.lineTo(fx, fy - 50); c.lineTo(fx + 34, fy - 26); c.closePath(); c.fill();
    c.fillStyle = shade('#6b4a3a', -d); c.fillRect(fx + 10, fy - 54, 7, 16);
    chimney.x = fx + 13; chimney.y = fy - 56;
    c.fillStyle = T.lights ? '#ffd27a' : shade('#5b7fa8', -d);
    c.fillRect(fx - 20, fy - 21, 9, 9); c.fillRect(fx + 11, fy - 21, 9, 9);
    if (T.lights) { const gl = c.createRadialGradient(fx, fy - 16, 2, fx, fy - 16, 40); gl.addColorStop(0, 'rgba(255,200,110,.35)'); gl.addColorStop(1, 'rgba(255,200,110,0)'); c.fillStyle = gl; c.fillRect(fx - 40, fy - 56, 80, 80); }
    c.fillStyle = shade('#7a4a2a', -d); c.fillRect(fx - 4, fy - 14, 8, 14);
    // silo
    const sx = 525, sy = farHillY(sx) + 10;
    const sg = c.createLinearGradient(sx - 11, 0, sx + 11, 0); sg.addColorStop(0, shade('#c9ced6', -d)); sg.addColorStop(1, shade('#7f8792', -d));
    c.fillStyle = sg; c.fillRect(sx - 11, sy - 62, 22, 62);
    c.beginPath(); c.arc(sx, sy - 62, 11, Math.PI, 0); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1; for (let k = 1; k < 6; k++) { c.beginPath(); c.moveTo(sx - 11, sy - k * 11); c.lineTo(sx + 11, sy - k * 11); c.stroke(); }
  }

  function drawBarn(c, x, base) {
    const T = theme, d = T.dim, w = 150, h = 112;
    const red = shade('#c0402f', -d), redD = shade('#842519', -d), trim = shade('#fff4dc', -d * 0.8), roof = shade('#4f4049', -d);
    c.fillStyle = 'rgba(30,20,40,.22)'; ell(c, x + w / 2 + 10, base + 3, w * 0.64, 8); c.fill();
    const P = [[x, base], [x, base - h], [x + 18, base - h - 42], [x + w / 2, base - h - 64], [x + w - 18, base - h - 42], [x + w, base - h], [x + w, base]];
    c.beginPath(); P.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.closePath();
    const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, shade(red, 0.08)); g.addColorStop(1, redD);
    c.fillStyle = g; c.fill();
    c.save(); c.clip();
    for (let bx = x + 12; bx < x + w; bx += 12) {
      c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(bx, base - h - 70); c.lineTo(bx, base); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.moveTo(bx + 1.5, base - h - 70); c.lineTo(bx + 1.5, base); c.stroke();
    }
    const rnd = seeded(11); c.fillStyle = 'rgba(255,235,220,.12)';
    for (let i = 0; i < 26; i++) { c.fillRect(x + rnd() * w, base - rnd() * (h + 50), 2, 6 + rnd() * 12); }
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x, base - 10, w, 10);
    c.restore();
    c.lineJoin = 'round'; c.lineCap = 'round';
    const roofLine = () => { c.beginPath(); c.moveTo(x - 7, base - h + 5); c.lineTo(x + 15, base - h - 40); c.lineTo(x + w / 2, base - h - 67); c.lineTo(x + w - 15, base - h - 40); c.lineTo(x + w + 7, base - h + 5); };
    c.strokeStyle = roof; c.lineWidth = 11; roofLine(); c.stroke();
    c.strokeStyle = shade(roof, 0.25); c.lineWidth = 2; c.setLineDash([5, 6]); roofLine(); c.stroke(); c.setLineDash([]);
    c.strokeStyle = trim; c.lineWidth = 4;
    c.beginPath(); c.moveTo(x + 2, base); c.lineTo(x + 2, base - h); c.moveTo(x + w - 2, base); c.lineTo(x + w - 2, base - h); c.moveTo(x, base - h + 1); c.lineTo(x + w, base - h + 1); c.stroke();
    // hayloft with the empty nest (the whole motive)
    const lx = x + w / 2, ly = base - h - 18;
    c.beginPath(); c.moveTo(lx - 17, ly + 16); c.lineTo(lx - 17, ly - 6); c.lineTo(lx, ly - 20); c.lineTo(lx + 17, ly - 6); c.lineTo(lx + 17, ly + 16); c.closePath();
    c.fillStyle = T.lights ? '#ffcf6b' : '#2b2140'; c.fill(); c.strokeStyle = trim; c.lineWidth = 3; c.stroke();
    c.fillStyle = shade('#d4a640', -d * 0.5); ell(c, lx, ly + 12, 13, 4.5); c.fill();
    c.strokeStyle = shade('#a87d22', -d * 0.5); c.lineWidth = 1; c.beginPath(); for (let k = -10; k <= 10; k += 4) { c.moveTo(lx + k, ly + 13); c.lineTo(lx + k + 5, ly + 7); } c.stroke();
    if (T.lights) { const gl = c.createRadialGradient(lx, ly, 4, lx, ly, 70); gl.addColorStop(0, 'rgba(255,200,100,.35)'); gl.addColorStop(1, 'rgba(255,200,100,0)'); c.fillStyle = gl; c.fillRect(lx - 70, ly - 70, 140, 140); }
    // big doors
    const dx = x + 40, dw = 70, dh = 74;
    c.fillStyle = redD; c.fillRect(dx, base - dh, dw, dh);
    c.strokeStyle = trim; c.lineWidth = 4; c.strokeRect(dx, base - dh, dw, dh);
    c.lineWidth = 3; c.beginPath();
    for (const ox of [dx, dx + dw / 2]) { c.moveTo(ox, base - dh); c.lineTo(ox + dw / 2, base); c.moveTo(ox + dw / 2, base - dh); c.lineTo(ox, base); }
    c.moveTo(dx + dw / 2, base - dh); c.lineTo(dx + dw / 2, base); c.stroke();
    c.fillStyle = shade('#3a3340', -d); circ(c, dx + dw / 2 - 5, base - dh / 2, 2.2); c.fill(); circ(c, dx + dw / 2 + 5, base - dh / 2, 2.2); c.fill();
    c.fillStyle = trim; c.beginPath(); c.roundRect(lx - 26, base - dh - 20, 52, 16, 3); c.fill();
    c.fillStyle = red; c.font = '13px "Titan One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('COOP', lx, base - dh - 11.5);
    // lantern
    const nx = x + w - 14, ny = base - 64;
    c.strokeStyle = shade('#2b2140', -d); c.lineWidth = 2; c.beginPath(); c.moveTo(nx + 10, ny - 10); c.lineTo(nx, ny - 10); c.lineTo(nx, ny - 4); c.stroke();
    c.fillStyle = T.lights ? '#ffd76a' : '#f4e7b8'; c.fillRect(nx - 5, ny - 4, 10, 13); c.strokeRect(nx - 5, ny - 4, 10, 13);
    if (T.lights) { const gl = c.createRadialGradient(nx, ny + 2, 2, nx, ny + 2, 46); gl.addColorStop(0, 'rgba(255,210,110,.5)'); gl.addColorStop(1, 'rgba(255,210,110,0)'); c.fillStyle = gl; c.fillRect(nx - 46, ny - 44, 92, 92); }
    // weathervane rooster
    const vx = lx, vy = base - h - 72;
    c.strokeStyle = shade('#3a3340', -d); c.fillStyle = shade('#3a3340', -d); c.lineWidth = 2;
    c.beginPath(); c.moveTo(vx, vy + 6); c.lineTo(vx, vy - 30); c.moveTo(vx - 12, vy - 12); c.lineTo(vx + 12, vy - 12); c.stroke();
    c.font = 'bold 7px sans-serif'; c.fillText('W', vx - 15, vy - 12); c.fillText('E', vx + 15, vy - 12);
    ell(c, vx, vy - 36, 7, 5); c.fill(); circ(c, vx + 7, vy - 42, 3.5); c.fill();
    c.beginPath(); c.moveTo(vx - 5, vy - 38); c.lineTo(vx - 14, vy - 48); c.lineTo(vx - 9, vy - 36); c.fill();
    c.beginPath(); c.moveTo(vx + 10, vy - 42); c.lineTo(vx + 14, vy - 41); c.lineTo(vx + 10, vy - 40); c.fill();
  }

  function drawFence(c, x0, x1) {
    const d = theme.dim, wood = shade('#efe2c4', -d), woodD = shade('#c9b48f', -d), line = shade('#8c7650', -d);
    c.fillStyle = 'rgba(30,20,40,.14)'; c.fillRect(x0, G - 3, x1 - x0, 5);
    for (const ry of [G - 58, G - 32]) {
      c.fillStyle = wood; c.fillRect(x0, ry, x1 - x0, 8);
      c.fillStyle = woodD; c.fillRect(x0, ry + 5, x1 - x0, 3);
      c.strokeStyle = line; c.lineWidth = 1.5; c.strokeRect(x0, ry, x1 - x0, 8);
    }
    for (let x = Math.floor(x0 / 80) * 80; x < x1; x += 80) {
      c.beginPath(); c.moveTo(x - 6, G); c.lineTo(x - 6, G - 66); c.lineTo(x, G - 74); c.lineTo(x + 6, G - 66); c.lineTo(x + 6, G); c.closePath();
      c.fillStyle = wood; c.fill();
      c.fillStyle = woodD; c.fillRect(x + 2, G - 66, 4, 66);
      c.strokeStyle = line; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = shade('#6d6f75', -d); circ(c, x, G - 54, 1.4); c.fill(); circ(c, x, G - 28, 1.4); c.fill();
    }
  }

  function drawSign(c, x, base) {
    const d = theme.dim, wood = shade('#b88350', -d);
    c.fillStyle = shade('#7a5230', -d); c.fillRect(x - 3, base - 70, 6, 70);
    c.save(); c.translate(x, base - 74); c.rotate(-0.06);
    c.fillStyle = wood; c.strokeStyle = shade('#5e3412', -d); c.lineWidth = 2;
    c.beginPath(); c.roundRect(-38, -18, 76, 30, 3); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(80,40,10,.3)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-36, -4); c.lineTo(36, -4); c.stroke();
    c.fillStyle = shade('#f4ead2', -d); c.font = '11px "Titan One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('ALLOWED', 0, 4); c.fillStyle = '#e8402f'; c.fillText('NO HENS', 0, -9);
    c.restore();
  }

  function drawTrashCan(c, x, base) {
    const d = theme.dim, metal = shade('#a4adb7', -d), metalD = shade('#5d656e', -d), line = shade('#353a40', -d * 0.5);
    c.fillStyle = 'rgba(30,20,40,.25)'; ell(c, x + 4, base + 3, 36, 6); c.fill();
    // a pizza box leaning on it
    c.save(); c.translate(x - 38, base); c.rotate(-0.25);
    c.fillStyle = shade('#d8b483', -d); c.strokeStyle = shade('#8a6a3c', -d); c.lineWidth = 1.5; c.fillRect(-4, -40, 8, 40); c.strokeRect(-4, -40, 8, 40);
    c.restore();
    c.beginPath(); c.moveTo(x - 30, base - 80); c.lineTo(x + 30, base - 80); c.lineTo(x + 25, base); c.lineTo(x - 25, base); c.closePath();
    const g = c.createLinearGradient(x - 30, 0, x + 30, 0); g.addColorStop(0, metalD); g.addColorStop(0.35, metal); g.addColorStop(0.55, shade(metal, 0.15)); g.addColorStop(1, metalD);
    c.fillStyle = g; c.fill(); c.strokeStyle = line; c.lineWidth = 2.5; c.stroke();
    c.save(); c.clip();
    c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 1.5;
    for (const dx of [-18, -9, 0, 9, 18]) { c.beginPath(); c.moveTo(x + dx, base - 76); c.lineTo(x + dx * 0.85, base - 4); c.stroke(); }
    for (const yy of [base - 62, base - 24]) { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x - 32, yy, 64, 6); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x - 32, yy, 64, 2); }
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.5; c.beginPath(); c.arc(x + 8, base - 42, 7, 0.2, 2.6); c.stroke();
    c.restore();
    // garbage on top and the lid flipped open
    c.strokeStyle = shade('#efe9dc', -d); c.lineWidth = 2; c.beginPath(); c.moveTo(x - 22, base - 86); c.lineTo(x + 4, base - 86);
    for (let i = 0; i < 4; i++) { c.moveTo(x - 18 + i * 6, base - 91); c.lineTo(x - 18 + i * 6, base - 81); }
    c.stroke(); c.beginPath(); c.moveTo(x + 4, base - 86); c.lineTo(x + 10, base - 92); c.lineTo(x + 10, base - 80); c.closePath(); c.stroke();
    c.fillStyle = shade('#c94a3a', -d); circ(c, x - 6, base - 84, 4); c.fill();
    c.save(); c.translate(x + 26, base - 84); c.rotate(0.5); c.fillStyle = metal; c.strokeStyle = line; c.lineWidth = 2;
    c.beginPath(); c.roundRect(-36, -6, 72, 9, 4); c.fill(); c.stroke(); c.fillRect(-8, -12, 16, 6); c.strokeRect(-8, -12, 16, 6);
    c.restore();
    c.fillStyle = shade('#f2d43a', -d); c.beginPath(); c.moveTo(x - 58, base); c.quadraticCurveTo(x - 54, base - 14, x - 46, base - 4); c.quadraticCurveTo(x - 52, base - 6, x - 52, base); c.fill();
  }

  function drawSoil(c, x0, x1) {
    const T = theme, d = T.dim, grass = T.grass;
    let g = c.createLinearGradient(0, G, 0, G + 260); g.addColorStop(0, shade('#93603a', -d)); g.addColorStop(1, shade('#4f3219', -d));
    c.fillStyle = g; c.fillRect(x0, G, x1 - x0, 700);
    for (let k = 0; k < 5; k++) {
      c.fillStyle = k % 2 ? 'rgba(0,0,0,.09)' : 'rgba(255,220,170,.06)';
      c.beginPath(); c.moveTo(x0, G + 40 + k * 45);
      for (let x = x0; x <= x1 + 30; x += 30) c.lineTo(x, G + 40 + k * 45 + Math.sin(x * 0.01 + k) * 8);
      for (let x = x1 + 30; x >= x0; x -= 30) c.lineTo(x, G + 64 + k * 45 + Math.sin(x * 0.013 + k * 2) * 8);
      c.fill();
    }
    const rnd = seeded(77);
    for (let i = 0; i < 170; i++) {
      const x = x0 + rnd() * (x1 - x0), y = G + 24 + rnd() * 300, rx = 2 + rnd() * 6, ry = rx * (0.5 + rnd() * 0.3);
      c.fillStyle = shade('#8a7d70', -d - rnd() * 0.25); ell(c, x, y, rx, ry); c.fill();
      c.fillStyle = 'rgba(255,255,255,.22)'; ell(c, x - rx * 0.3, y - ry * 0.35, rx * 0.4, ry * 0.3); c.fill();
    }
    c.strokeStyle = shade('#4a2f17', -d); c.lineWidth = 1.4;
    for (let i = 0; i < 46; i++) {
      const x = x0 + rnd() * (x1 - x0), len = 18 + rnd() * 40;
      c.beginPath(); c.moveTo(x, G + 10); c.bezierCurveTo(x + 8, G + 10 + len * 0.3, x - 8, G + 10 + len * 0.6, x + (rnd() - 0.5) * 12, G + 10 + len); c.stroke();
    }
    drawBone(c, 690, G + 62); drawEggshell(c, 1180, G + 50); drawWorm(c, 430, G + 44);
    g = c.createLinearGradient(0, G - 4, 0, G + 16); g.addColorStop(0, shade(grass, 0.18)); g.addColorStop(0.5, grass); g.addColorStop(1, shade(grass, -0.2));
    c.fillStyle = shade(grass, -0.4); for (let x = x0; x < x1; x += 12) { ell(c, x + 6, G + 16, 7, 4); c.fill(); }
    c.fillStyle = shade(grass, -0.18); for (let x = x0; x < x1; x += 12) { ell(c, x + 6, G + 13, 7, 4); c.fill(); }
    c.fillStyle = g; c.fillRect(x0, G - 3, x1 - x0, 16);
    c.strokeStyle = shade(grass, -0.22); c.lineWidth = 1.6; c.beginPath();
    for (let i = 0; i < 1500; i++) { const x = x0 + rnd() * (x1 - x0), h = 4 + rnd() * 9; c.moveTo(x, G + 3); c.lineTo(x + (rnd() - 0.5) * 6, G + 3 - h); }
    c.stroke();
  }
  function drawBone(c, x, y) {
    c.save(); c.translate(x, y); c.rotate(0.3); c.fillStyle = shade('#efe6d2', -theme.dim);
    c.fillRect(-16, -3, 32, 6); for (const [bx, by] of [[-17, -4], [-17, 4], [17, -4], [17, 4]]) { circ(c, bx, by, 5); c.fill(); }
    c.restore();
  }
  function drawEggshell(c, x, y) {
    c.fillStyle = shade('#fbf3e2', -theme.dim); c.strokeStyle = shade('#c9b89a', -theme.dim); c.lineWidth = 1.2;
    for (const [ox, rot] of [[0, -0.3], [22, 0.4]]) {
      c.save(); c.translate(x + ox, y); c.rotate(rot);
      c.beginPath(); c.moveTo(-9, 0); c.lineTo(-6, -4); c.lineTo(-3, 0); c.lineTo(0, -5); c.lineTo(3, 0); c.lineTo(6, -4); c.lineTo(9, 0); c.arc(0, 0, 9, 0, Math.PI); c.closePath(); c.fill(); c.stroke();
      c.restore();
    }
  }
  function drawWorm(c, x, y) {
    c.strokeStyle = shade('#e88a9e', -theme.dim); c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - 16, y); c.bezierCurveTo(x - 8, y - 10, x, y + 10, x + 10, y - 2); c.stroke();
    c.fillStyle = '#2b2140'; circ(c, x + 10, y - 3, 1.2); c.fill();
  }

  // ---------- live ambience ----------
  function drawCelestial(c) {
    const T = theme, sr = Math.min(W, H) * 0.065 * (T.big || 1), sx = T.at[0] * W, sy = T.at[1] * H;
    if (T.body === 'moon') { drawMoon(c, sx, sy, sr); return; }
    // the sun is cooler than you
    c.save(); c.translate(sx, sy); c.rotate(time * 0.15);
    c.fillStyle = T.sun[0];
    for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(sr * 1.05, -sr * 0.14); c.lineTo(sr * 1.45, 0); c.lineTo(sr * 1.05, sr * 0.14); c.fill(); }
    c.restore();
    const g = c.createRadialGradient(sx - sr * 0.3, sy - sr * 0.3, sr * 0.1, sx, sy, sr);
    g.addColorStop(0, shade(T.sun[0], 0.35)); g.addColorStop(1, T.sun[0]);
    circ(c, sx, sy, sr); c.fillStyle = g; c.fill(); c.strokeStyle = T.sun[1]; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#1f1a2b';
    c.beginPath(); c.roundRect(sx - sr * 0.72, sy - sr * 0.28, sr * 0.62, sr * 0.38, sr * 0.12); c.fill();
    c.beginPath(); c.roundRect(sx + sr * 0.1, sy - sr * 0.28, sr * 0.62, sr * 0.38, sr * 0.12); c.fill();
    c.fillRect(sx - sr * 0.12, sy - sr * 0.22, sr * 0.24, sr * 0.07);
    c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(sx - sr * 0.6, sy - sr * 0.2, sr * 0.14, sr * 0.08); c.fillRect(sx + sr * 0.22, sy - sr * 0.2, sr * 0.14, sr * 0.08);
    c.fillStyle = 'rgba(255,120,90,.35)'; ell(c, sx - sr * 0.55, sy + sr * 0.25, sr * 0.14, sr * 0.08); c.fill(); ell(c, sx + sr * 0.6, sy + sr * 0.25, sr * 0.14, sr * 0.08); c.fill();
    c.strokeStyle = shade(T.sun[1], -0.35); c.lineWidth = Math.max(2, sr * 0.07); c.lineCap = 'round';
    c.beginPath(); c.arc(sx + sr * 0.05, sy + sr * 0.25, sr * 0.35, 0.3, Math.PI - 0.6); c.stroke();
  }
  function drawMoon(c, x, y, r) {
    // a sleepy moon in a nightcap
    const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    g.addColorStop(0, '#fffbe8'); g.addColorStop(1, '#e6dfbf');
    circ(c, x, y, r); c.fillStyle = g; c.fill(); c.strokeStyle = '#bdb48f'; c.lineWidth = 2; c.stroke();
    c.fillStyle = 'rgba(160,150,110,.35)';
    for (const [cx, cy, cr] of [[-0.4, 0.45, 0.16], [0.45, 0.4, 0.12], [0.1, 0.6, 0.08], [-0.55, -0.05, 0.08]]) { circ(c, x + cx * r, y + cy * r, cr * r); c.fill(); }
    c.fillStyle = '#5b4a9a'; c.beginPath(); c.roundRect(x - r * 0.85, y - r * 0.3, r * 1.7, r * 0.42, r * 0.2); c.fill();
    c.strokeStyle = '#fff4dc'; c.lineWidth = Math.max(1.5, r * 0.05); c.lineCap = 'round';
    for (const ex of [-0.38, 0.38]) { c.beginPath(); c.arc(x + ex * r, y - r * 0.12, r * 0.14, 0.2, Math.PI - 0.2); c.stroke(); }
    c.strokeStyle = '#8a7a50'; c.beginPath(); c.arc(x + r * 0.05, y + r * 0.3, r * 0.16, 0.3, Math.PI - 0.3); c.stroke();
    c.fillStyle = '#4f8fe8'; c.beginPath(); c.moveTo(x - r * 0.9, y - r * 0.45); c.quadraticCurveTo(x - r * 0.2, y - r * 1.5, x + r * 0.95, y - r * 1.15); c.quadraticCurveTo(x + r * 0.5, y - r * 0.9, x + r * 0.75, y - r * 0.5); c.closePath(); c.fill();
    c.fillStyle = '#fff4dc'; c.beginPath(); c.roundRect(x - r * 0.95, y - r * 0.6, r * 1.75, r * 0.22, r * 0.11); c.fill();
    circ(c, x + r * 0.98, y - r * 1.12, r * 0.16); c.fill();
    c.fillStyle = '#fff4dc'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < 3; i++) {
      const a = (time * 0.35 + i / 3) % 1;
      c.globalAlpha = Math.sin(a * Math.PI); c.font = `${Math.round(r * (0.3 + a * 0.35))}px "Titan One", sans-serif`;
      c.fillText('z', x + r * (1.1 + a * 0.9), y - r * (0.2 + a * 1.4));
    }
    c.globalAlpha = 1;
    if (theme.stars) {
      for (let i = 0; i < 14; i++) {
        const sx = ((i * 0.6180339) % 1) * W, sy = ((i * 0.41421) % 1) * H * 0.5, a = Math.max(0, Math.sin(time * (1 + i % 3) + i * 2));
        c.globalAlpha = a * theme.stars; c.strokeStyle = '#ffffff'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(sx - 4, sy); c.lineTo(sx + 4, sy); c.moveTo(sx, sy - 4); c.lineTo(sx, sy + 4); c.stroke();
      }
      c.globalAlpha = 1;
    }
  }
  function drawClouds(c) {
    for (const cl of clouds) {
      if (!REDUCED_MOTION) cl.x += cl.v / 60;
      if (cl.x > 1.3) cl.x = -0.3;
      if (!cl.sprite) continue;
      c.globalAlpha = theme.stars ? 0.75 : 1;
      c.drawImage(cl.sprite.cv, cl.x * W - cl.sprite.w / 2, cl.y * H - cl.sprite.h * 0.64, cl.sprite.w, cl.sprite.h);
    }
    c.globalAlpha = 1;
  }
  function drawFlyers(c) {
    if (!theme.birds && !theme.bats) return;
    for (const b of flyers) {
      const x = ((((b.x - time * b.v) % 1.3) + 1.3) % 1.3 - 0.15) * W, y = b.y * H + Math.sin(time + b.ph) * 6, s = b.s * Math.max(6, H * 0.009);
      const f = Math.sin(time * (theme.bats ? 16 : 8) + b.ph);
      c.strokeStyle = theme.bats ? '#141026' : 'rgba(43,33,64,.7)'; c.fillStyle = '#141026'; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round';
      if (theme.bats) {
        c.beginPath(); c.moveTo(x - s * 2, y - f * s); c.lineTo(x - s * 1.3, y - f * s * 0.3 + s * 0.4); c.lineTo(x - s * 0.8, y + s * 0.1); c.lineTo(x, y + s * 0.4); c.lineTo(x + s * 0.8, y + s * 0.1); c.lineTo(x + s * 1.3, y - f * s * 0.3 + s * 0.4); c.lineTo(x + s * 2, y - f * s); c.lineTo(x, y - s * 0.4); c.closePath(); c.fill();
      } else {
        c.beginPath(); c.moveTo(x - s * 1.6, y - f * s); c.quadraticCurveTo(x - s * 0.6, y - s * 0.6, x, y); c.quadraticCurveTo(x + s * 0.6, y - s * 0.6, x + s * 1.6, y - f * s); c.stroke();
      }
    }
  }
  function drawAmbientBack(c) {
    const d = theme.dim;
    c.save(); c.translate(windmill.x, windmill.y); c.rotate(REDUCED_MOTION ? 0.4 : time * 0.9);
    c.fillStyle = shade('#efe2c4', -d); c.strokeStyle = shade('#6b5a44', -d); c.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      c.rotate(TAU / 4);
      c.fillRect(5, -1, 40, 9); c.strokeRect(5, -1, 40, 9);
      c.beginPath(); for (let k = 12; k < 45; k += 7) { c.moveTo(k, -1); c.lineTo(k, 8); } c.moveTo(0, 0); c.lineTo(46, 0); c.stroke();
    }
    c.fillStyle = shade('#6b5a44', -d); circ(c, 0, 0, 3.5); c.fill();
    c.restore();
    for (let i = 0; i < 6; i++) {
      const a = (time * 0.3 + i / 6) % 1;
      c.fillStyle = `rgba(235,235,242,${0.45 * (1 - a)})`;
      circ(c, chimney.x + a * 28 + Math.sin(a * 6 + i) * 3, chimney.y - a * 75, 3 + a * 10); c.fill();
    }
    const tx = LEVEL_W - 50, ty = G - 108;
    for (let i = 0; i < 3; i++) {
      const a = time * (2.4 + i * 0.9) + i * 2, fx = tx + Math.cos(a) * (16 + i * 7), fy = ty + Math.sin(a * 1.7) * 10;
      c.fillStyle = 'rgba(255,255,255,.6)'; ell(c, fx - 1, fy - 2.5, 2.4, 1.3, Math.sin(time * 70 + i)); c.fill();
      c.fillStyle = '#1d1a22'; circ(c, fx, fy, 1.8); c.fill();
    }
    if (theme.bugs) {
      for (const b of butterflies) {
        const x = b.x + Math.sin(time * 0.35 + b.ph) * 180, y = b.y + Math.sin(time * 1.4 + b.ph) * 26 + Math.sin(time * 3.1 + b.ph) * 8;
        const f = Math.abs(Math.sin(time * 14 + b.ph)) * 0.8 + 0.2, dir = Math.cos(time * 0.35 + b.ph) >= 0 ? 1 : -1;
        c.save(); c.translate(x, y); c.scale(dir, 1);
        c.fillStyle = b.col; c.strokeStyle = 'rgba(43,33,64,.7)'; c.lineWidth = 0.8;
        ell(c, -3 * f, -4, 5 * f, 4.5, -0.4); c.fill(); c.stroke(); ell(c, -2.5 * f, 3, 3.5 * f, 3, 0.4); c.fill(); c.stroke();
        c.strokeStyle = '#2b2140'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-1, -4); c.lineTo(1, 5); c.stroke();
        c.restore();
      }
    }
  }
  function drawFireflies(c) {
    if (!theme.fireflies) return;
    c.globalCompositeOperation = 'lighter';
    for (const f of fireflies) {
      const a = Math.pow(Math.max(0, Math.sin(time * f.sp * 2 + f.ph)), 3);
      if (a < 0.02) continue;
      const x = f.x + Math.sin(time * f.sp + f.ph) * 30, y = f.y + Math.sin(time * f.sp * 1.3 + f.ph * 2) * 18;
      c.globalAlpha = 0.9 * a; c.drawImage(glowSprite, x - 14, y - 14, 28, 28);
    }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  }
  const glowSprite = (() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 56;
    const c = cv.getContext('2d'), g = c.createRadialGradient(28, 28, 0, 28, 28, 28);
    g.addColorStop(0, 'rgba(230,255,140,1)'); g.addColorStop(0.25, 'rgba(230,255,140,.6)'); g.addColorStop(1, 'rgba(230,255,140,0)');
    c.fillStyle = g; c.fillRect(0, 0, 56, 56);
    return cv;
  })();
  function drawShadows(c) {
    c.fillStyle = 'rgb(30,20,40)';
    const blob = (cx, w, hgt) => { if (hgt > 420) return; const k = 1 - Math.max(0, hgt) / 420; c.globalAlpha = 0.24 * k; ell(c, cx, G + 3, (w / 2) * (0.55 + 0.45 * k), 3 + 4 * k); c.fill(); };
    for (const e of ents) {
      if (e.dead || e.done || e.kind === 'hay') continue;
      const bd = e.body.bounds;
      blob((bd.min.x + bd.max.x) / 2, bd.max.x - bd.min.x, G - bd.max.y);
    }
    for (const h of ents) if (h.kind === 'hay') { c.globalAlpha = 0.25; c.fillRect(h.body.bounds.min.x - 6, G - 2, h.w + 12, 6); }
    queue.forEach((type, i) => blob(lineX(i), HENS[type].r * 2, (lineHens[i]?.hop || 0)));
    c.globalAlpha = 1;
  }
  function drawFrontGrass(c) {
    const g = theme.grass;
    c.lineCap = 'round'; c.lineWidth = 2;
    for (const light of [false, true]) {
      c.strokeStyle = light ? shade(g, 0.2) : shade(g, -0.12); c.beginPath();
      for (const b of frontGrass) {
        if (b.light !== light) continue;
        const sway = REDUCED_MOTION ? 0 : Math.sin(time * 1.6 + b.x * 0.05) * 1.6;
        c.moveTo(b.x, G + 5); c.quadraticCurveTo(b.x + b.lean * 0.3, G - b.h * 0.5, b.x + b.lean + sway, G - b.h);
      }
      c.stroke();
    }
    for (const f of frontFlowers) {
      const sway = REDUCED_MOTION ? 0 : Math.sin(time * 1.4 + f.x) * 1.5, fx = f.x + sway, fy = G - f.h;
      c.strokeStyle = shade(g, -0.2); c.lineWidth = 1.4; c.beginPath(); c.moveTo(f.x, G + 4); c.quadraticCurveTo(f.x, G - f.h * 0.5, fx, fy); c.stroke();
      c.fillStyle = theme.stars ? shade(f.c, -0.35) : f.c;
      for (let k = 0; k < 5; k++) { const a = (k * TAU) / 5; circ(c, fx + Math.cos(a) * 3, fy + Math.sin(a) * 3, 2.2); c.fill(); }
      c.fillStyle = '#f39a1e'; circ(c, fx, fy, 1.7); c.fill();
    }
  }

  function drawSling(c, front) {
    const x = SLING.x, d = theme.dim;
    const bark = shade('#8a5428', -d), barkD = shade('#4a2a10', -d);
    const wood = (x1, y1, x2, y2, w) => {
      c.lineCap = 'round'; c.strokeStyle = barkD; c.lineWidth = w + 4; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      c.strokeStyle = bark; c.lineWidth = w; c.stroke();
      c.strokeStyle = 'rgba(255,220,170,.35)'; c.lineWidth = w * 0.28; c.beginPath(); c.moveTo(x1 - w * 0.22, y1); c.lineTo(x2 - w * 0.22, y2); c.stroke();
      const len = Math.hypot(x2 - x1, y2 - y1), nx = (x2 - x1) / len, ny = (y2 - y1) / len;
      c.strokeStyle = 'rgba(55,28,8,.55)'; c.lineWidth = 1.6;
      for (let t = 10; t < len - 6; t += 12) {
        const px = x1 + nx * t, py = y1 + ny * t, o = ((t * 7) % 5) - 2.5;
        c.beginPath(); c.moveTo(px - ny * w * 0.35 + nx * o, py + nx * w * 0.35 + ny * o); c.lineTo(px + ny * w * 0.05 + nx * (o + 3), py - nx * w * 0.05 + ny * (o + 3)); c.stroke();
      }
    };
    const hp = loaded ? henPos() : null;
    const tip = front ? { x: x + 20, y: SLING.y - 2 } : { x: x - 18, y: SLING.y - 4 };
    if (!front) {
      wood(x, G, x, SLING.y + 62, 20);
      c.fillStyle = 'rgba(55,28,8,.6)'; ell(c, x + 3, SLING.y + 110, 3, 4.5); c.fill();
      wood(x, SLING.y + 66, tip.x, tip.y, 13);
    }
    const len = Math.hypot(pull.x, pull.y);
    const pouch = hp && (state === 'aim' || state === 'loading') && loaded.anim >= 1
      ? { x: hp.x - (len ? pull.x / len : 0) * HENS[loaded.type].r * 0.9, y: hp.y - (len ? pull.y / len : 0) * HENS[loaded.type].r * 0.9 }
      : { x: x + 1, y: SLING.y + 2 };
    c.lineCap = 'round';
    c.strokeStyle = '#3d170c'; c.lineWidth = front ? 8 : 9; c.beginPath(); c.moveTo(tip.x, tip.y); c.lineTo(pouch.x, pouch.y); c.stroke();
    c.strokeStyle = 'rgba(255,170,140,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(tip.x, tip.y - 2); c.lineTo(pouch.x, pouch.y - 2); c.stroke();
    if (!front) {
      c.save(); c.translate(pouch.x, pouch.y); c.rotate(Math.atan2(pull.y, pull.x));
      c.fillStyle = shade('#6b3a1f', -d); ell(c, 0, 0, 9, 14); c.fill();
      c.strokeStyle = 'rgba(255,225,190,.65)'; c.lineWidth = 1; c.setLineDash([2, 3]); ell(c, 0, 0, 6, 11); c.stroke(); c.setLineDash([]);
      c.restore();
    }
    if (front) {
      wood(x, SLING.y + 66, tip.x, tip.y, 13);
      c.strokeStyle = shade('#d9c38f', -d); c.lineWidth = 3;
      for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(tip.x - 8, tip.y + 6 + i * 5); c.lineTo(tip.x + 8, tip.y + 2 + i * 5); c.stroke(); }
    }
  }

  function henPos() {
    if (!loaded) return null;
    if (loaded.anim < 1) {
      const t = loaded.anim, sx = lineX(0), sy = G - HENS[loaded.type].r;
      return { x: sx + (SLING.x - sx) * t, y: sy + (SLING.y - sy) * t - Math.sin(t * Math.PI) * 120 };
    }
    return { x: SLING.x + pull.x, y: SLING.y + pull.y };
  }

  function drawParticles(c) {
    for (const p of particles) {
      const k = p.t / p.life, a = 1 - k;
      c.globalAlpha = clamp(a * 1.5, 0, 1);
      if (p.type === 'feather') {
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.col; ell(c, 0, 0, 8, 3); c.fill();
        c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-9, 0); c.lineTo(7, 0); c.stroke(); c.restore();
      } else if (p.type === 'smoke') {
        c.fillStyle = p.col || '#ece8f0'; c.globalAlpha = a * 0.8; circ(c, p.x, p.y, p.r * (0.6 + k)); c.fill();
      } else if (p.type === 'fire') {
        c.globalCompositeOperation = 'lighter'; c.fillStyle = k < 0.3 ? '#fff3a0' : k < 0.6 ? '#ffb23f' : '#ff5a1f'; circ(c, p.x, p.y, p.r * (1 - k * 0.5)); c.fill(); c.globalCompositeOperation = 'source-over';
      } else if (p.type === 'ring') {
        c.strokeStyle = '#fff3a0'; c.lineWidth = 10 * a; circ(c, p.x, p.y, p.r * (0.3 + k * 0.8)); c.stroke();
      } else if (p.type === 'dustburst') {
        c.fillStyle = '#d9c6a3';
        for (let i = 0; i < 6; i++) { const dx = (i - 2.5) * 14 * (1 + k * 2); circ(c, p.x + dx, p.y - k * 10, 10 * (1 + k)); c.fill(); }
      } else if (p.type === 'line') {
        c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 0.05, p.y - p.vy * 0.05); c.stroke();
      } else if (p.type === 'wood') {
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = '#b8783e'; c.fillRect(-p.s, -p.s * 0.3, p.s * 2, p.s * 0.6); c.restore();
      } else if (p.type === 'glass') {
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = 'rgba(200,238,255,.9)'; c.strokeStyle = 'rgba(60,140,185,.9)'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(0, -p.s); c.lineTo(p.s * 0.7, p.s * 0.6); c.lineTo(-p.s * 0.6, p.s * 0.4); c.closePath(); c.fill(); c.stroke(); c.restore();
      } else if (p.type === 'stone') {
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = '#8d939a'; c.beginPath();
        for (let i = 0; i < 5; i++) { const aa = (i * TAU) / 5; c.lineTo(Math.cos(aa) * p.s * (0.7 + (i % 2) * 0.3), Math.sin(aa) * p.s * (0.7 + (i % 2) * 0.3)); }
        c.fill(); c.restore();
      } else if (p.type === 'helmet' || p.type === 'crown') {
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot); p.type === 'helmet' ? drawHelmet(c, 0, 0, true) : drawCrown(c, 0, 0); c.restore();
      }
    }
    c.globalAlpha = 1;
  }

  function drawTrajectory(c) {
    if (!(state === 'aim' && dragging) || Math.hypot(pull.x, pull.y) < 10) return;
    let x = SLING.x + pull.x, y = SLING.y + pull.y, vx = -pull.x * POWER, vy = -pull.y * POWER;
    c.fillStyle = 'rgba(255,255,255,.9)';
    for (let i = 1; i <= 90; i++) {
      vy += GRAV; x += vx; y += vy;
      if (y > G) break;
      if (i % 4 === 0) { circ(c, x, y, Math.max(1.5, 5 - i * 0.04)); c.fill(); }
    }
  }
  function drawTrail(c, pts, alpha) {
    c.fillStyle = `rgba(255,255,255,${alpha})`;
    for (const p of pts) { circ(c, p.x, p.y, p.big ? 6 : 3); c.fill(); }
  }

  function drawBubbles(c) {
    const fs = clamp(15 * Math.sqrt(zoom * 1.6), 12, 18);
    c.font = `800 ${fs}px Nunito, system-ui, sans-serif`;
    c.textAlign = 'left'; c.textBaseline = 'top';
    for (const b of bubbles) {
      let wx, wy;
      if (b.ent) { const p = b.ent.body.position; wx = p.x; wy = p.y - b.ent.r - 8; } else { wx = b.x; wy = b.y; }
      const s = toScreen(wx, wy);
      const pop = Math.min(1, b.t * 8), fade = Math.min(1, (b.life - b.t) * 4);
      const words = b.text.split(' '), lines = []; let line = '';
      for (const w of words) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > 190 && line) { lines.push(line); line = w; } else line = t; }
      lines.push(line);
      const lh = fs * 1.25;
      const bw = Math.max(...lines.map((l) => c.measureText(l).width)) + 20, bh = lines.length * lh + 14;
      const bx = clamp(s.x - bw / 2, 8, W - bw - 8), by = clamp(s.y - bh - 14, 64, H - bh - 8);
      c.save(); c.globalAlpha = fade; c.translate(s.x, s.y); c.scale(pop, pop); c.translate(-s.x, -s.y);
      c.fillStyle = '#fffdf6'; c.strokeStyle = '#2b2140'; c.lineWidth = 2.5;
      c.beginPath(); c.roundRect(bx, by, bw, bh, 12); c.fill(); c.stroke();
      const tx = clamp(s.x, bx + 14, bx + bw - 14);
      c.beginPath(); c.moveTo(tx - 7, by + bh - 1); c.lineTo(s.x, Math.min(by + bh + 12, s.y)); c.lineTo(tx + 7, by + bh - 1); c.fill();
      c.beginPath(); c.moveTo(tx - 7, by + bh); c.lineTo(s.x, Math.min(by + bh + 12, s.y)); c.lineTo(tx + 7, by + bh); c.stroke();
      c.fillStyle = '#2b2140'; lines.forEach((l, i) => c.fillText(l, bx + 10, by + 7 + i * lh));
      c.restore();
    }
  }
  function drawPopups(c) {
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const p of popups) {
      const s = toScreen(p.x, p.y), k = p.t / p.life, sz = clamp(28 * zoom * 1.4, 16, 34) * p.scale * (k < 0.15 ? k / 0.15 : 1);
      c.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
      c.font = `${sz}px "Titan One", sans-serif`; c.lineWidth = 5; c.strokeStyle = '#2b2140'; c.strokeText(p.text, s.x, s.y); c.fillStyle = p.col; c.fillText(p.text, s.x, s.y);
    }
    c.globalAlpha = 1;
  }
  function drawOffscreen(c) {
    const topY = VIEW_H - H / zoom;
    for (const h of flying) {
      if (h.done) continue;
      const p = h.body.position;
      if (p.y < topY - h.r) {
        const s = toScreen(p.x, topY);
        c.fillStyle = HENS[h.type].pal.body; c.strokeStyle = '#2b2140'; c.lineWidth = 2.5;
        c.beginPath(); c.moveTo(s.x, 6); c.lineTo(s.x - 10, 22); c.lineTo(s.x + 10, 22); c.closePath(); c.fill(); c.stroke();
        c.font = '800 12px Nunito, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#2b2140'; c.fillText(`${Math.round(topY - p.y)}`, s.x, 34);
      }
    }
  }

  // ---------- frame ----------
  function render() {
    if (sceneryDirty) buildScenery();
    const sx = shake && !REDUCED_MOTION ? rand(-shake, shake) : 0, sy = shake && !REDUCED_MOTION ? rand(-shake, shake) : 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(skyCv, 0, 0);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    drawCelestial(ctx);
    drawClouds(ctx);
    drawFlyers(ctx);
    ctx.fillStyle = shade('#4f3219', -theme.dim); ctx.fillRect(0, H - 30, W, 30);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(landCv, Math.round(sx * DPR), Math.round(sy * DPR));
    ctx.setTransform(DPR * zoom, 0, 0, DPR * zoom, DPR * (-camX * zoom + sx), DPR * (offY() + sy));
    drawAmbientBack(ctx);
    drawShadows(ctx);
    drawTrail(ctx, prevTrail, 0.35); drawTrail(ctx, trail, 0.85);
    drawSling(ctx, false);
    const target = flying.find((h) => !h.done)?.body.position || henPos() || SLING;
    for (const e of ents) if (e.kind === 'hay') drawHay(ctx, e);
    for (const e of ents) if (e.kind === 'block' && !e.dead) drawBlock(ctx, e);
    for (const e of ents) if (e.kind === 'coon' && !e.dead) drawCoon(ctx, e, target);
    for (const h of flying) {
      if (h.done) continue;
      const b = h.body;
      drawHen(ctx, h.type, b.position.x, b.position.y, b.angle, { mood: h.hit ? 'dizzy' : 'angry', flap: h.hit ? 0 : time * 30, open: !h.hit && h.t < 50, armed: h.type === 'boom' && !h.used, look: { x: 1, y: 0 } });
    }
    if (loaded) {
      const p = henPos(), pulling = dragging && Math.hypot(pull.x, pull.y) > 10;
      drawHen(ctx, loaded.type, p.x, p.y, 0, { mood: 'angry', open: pulling, armed: loaded.type === 'boom', look: { x: 1, y: -0.2 }, squash: state === 'aim' && !dragging ? Math.sin(time * 4) * 0.03 : 0 });
    }
    drawSling(ctx, true);
    drawTrajectory(ctx);
    queue.forEach((type, i) => {
      const lh = lineHens[i]; if (!lh) return;
      const r = HENS[type].r;
      drawHen(ctx, type, lineX(i), G - r - 6 - lh.hop, 0, { feet: true, mood: 'idle', blink: lh.blink < 0.12, look: { x: 1, y: 0 }, squash: lh.hop > 0 ? -0.05 : 0 });
    });
    drawFrontGrass(ctx);
    drawParticles(ctx);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (theme.tint) { ctx.fillStyle = theme.tint; ctx.fillRect(0, 0, W, H); }
    ctx.setTransform(DPR * zoom, 0, 0, DPR * zoom, DPR * (-camX * zoom + sx), DPR * (offY() + sy));
    drawFireflies(ctx);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (vignette) { ctx.fillStyle = vignette; ctx.fillRect(0, 0, W, H); }
    drawPopups(ctx);
    drawBubbles(ctx);
    drawOffscreen(ctx);
  }

  let last = performance.now(), acc = 0;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    time += dt;
    if (state !== 'menu') {
      acc += dt * 1000;
      let n = 0;
      while (acc >= STEP && n < 4) { fixedStep(); acc -= STEP; n++; }
      if (n === 4) acc = 0;
    }
    for (const e of ents) if (e.kind === 'coon' && e.hurtT > 0) e.hurtT -= dt;
    for (const lh of lineHens) {
      lh.blink -= dt; if (lh.blink < -0.1) lh.blink = rand(1.5, 4);
      if (lh.hop <= 0 && lh.hopV === 0 && Math.random() < dt * 0.25) lh.hopV = rand(160, 260);
      if (lh.hopV !== 0) { lh.hop += lh.hopV * dt; lh.hopV -= 900 * dt; if (lh.hop <= 0) { lh.hop = 0; lh.hopV = 0; } }
    }
    shake = Math.max(0, shake - dt * 40);
    stepParticles(dt);
    shownScore += (score - shownScore) * Math.min(1, dt * 10);
    if (Math.abs(score - shownScore) < 1) shownScore = score;
    updateHud();
    render();
    requestAnimationFrame(frame);
  }

  // ---------- UI ----------
  const $ = (id) => document.getElementById(id);
  const hud = $('hud'), tip = $('tip'), hint = $('hint'), menu = $('menu'), result = $('result');
  const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.8 6.1 6.7.7-5 4.5 1.4 6.6L12 17l-5.9 3.4 1.4-6.6-5-4.5 6.7-.7z"/></svg>';
  const starsHtml = (n) => [0, 1, 2].map((i) => STAR.replace('<svg', `<svg class="${i < n ? 'on' : ''}"`)).join('');
  let lastHud = '';
  function updateHud() {
    const key = `${Math.round(shownScore)}|${levelIdx}|${state}|${loaded?.type}|${dragging}|${loaded && loaded.tipAt !== undefined && time - loaded.tipAt < 4}`;
    if (key === lastHud) return; lastHud = key;
    $('score').textContent = Math.round(shownScore).toLocaleString();
    $('best').textContent = `Best ${(save.best[levelIdx] || 0).toLocaleString()}`;
    $('lvl-num').textContent = `Level ${levelIdx + 1}`;
    $('lvl-name').textContent = LEVELS[levelIdx].name;
    if (loaded && state === 'aim' && loaded.tipAt === undefined) loaded.tipAt = time;
    const showTip = state === 'aim' && loaded && !dragging && time - loaded.tipAt < 4;
    tip.hidden = !showTip;
    if (showTip) tip.innerHTML = `<b>${HENS[loaded.type].name}</b>${HENS[loaded.type].tip}`;
    hint.hidden = !(state === 'aim' && !firstShotDone && !dragging);
  }
  function soundIcon() { const svg = $('ico-sound'); svg.querySelector('.wave').style.display = Sfx.muted ? 'none' : ''; svg.querySelector('.cross').style.display = Sfx.muted ? '' : 'none'; }
  soundIcon();

  function renderLevels() {
    const grid = $('levels'); grid.innerHTML = '';
    LEVELS.forEach((L, i) => {
      const b = document.createElement('button');
      b.className = 'lvl'; b.id = `lvl-${i}`; b.disabled = !canPlay(i);
      b.innerHTML = `<span class="num">${i + 1}</span><span class="name">${L.name}</span><span class="stars">${starsHtml(save.stars[i] || 0)}</span>${i > save.unlocked ? '<span class="lock">Locked</span>' : !canPlay(i) ? '<span class="lock">🌙 Tomorrow</span>' : ''}`;
      b.addEventListener('click', () => { Sfx.init(); startLevel(i); });
      grid.append(b);
    });
    const line = $('today-line');
    line.hidden = NEW_A_DAY === null;
    line.textContent = NEW_A_DAY === null ? '' : newLeft() === 0
      ? `🌙 That's ${NEW_A_DAY} new levels today! Replay any level you've won, or come back tomorrow for more.`
      : `New levels today: ${newLeft()} of ${NEW_A_DAY} left`;
  }
  function showMenu() {
    renderLevels(); renderHats(); $('rescue').hidden = true; $('btn-bonushen').hidden = true; menu.hidden = false; result.hidden = true; hud.hidden = true; tip.hidden = true; hint.hidden = true;
    if (!level) loadLevel(0);
    setState('menu');
    const first = $(`lvl-${Math.min(save.unlocked, LEVELS.length - 1)}`); if (first) first.focus({ preventScroll: true });
  }
  function startLevel(i) {
    if (!canPlay(i)) { showMenu(); return; }
    menu.hidden = true; result.hidden = true; hud.hidden = false; $('rescue').hidden = true;
    loadLevel(i);
    $('btn-bonushen').hidden = !HUB.on;
    const bn = $('banner'); $('banner-num').textContent = `Level ${i + 1}`; $('banner-name').textContent = LEVELS[i].name;
    bn.classList.remove('show'); void bn.offsetWidth; bn.classList.add('show');
  }
  let resultPrevBest = 0;
  function showResult(won) {
    setState('over');
    resultPrevBest = save.best[levelIdx] || 0;
    renderResult(won);
    $('res-bonus').hidden = !(won && HUB.on && !eggUsed);
    if (won) {
      const at = levelIdx;
      autoOffer(() => (state === 'over' && levelIdx === at && !asking && !result.hidden && !$('res-bonus').hidden ? $('res-bonus') : null));
    }
  }
  function renderResult(won) {
    const coonTotal = level.coonTotal;
    const stars = won ? 1 + (score >= coonTotal + 9000 ? 1 : 0) + (score >= coonTotal + 22000 ? 1 : 0) : 0;
    const prevBest = resultPrevBest;
    if (won) {
      if (!wonBefore(levelIdx)) save.day = { date: TODAY, n: (save.day.date === TODAY ? save.day.n : 0) + 1 };
      save.stars[levelIdx] = Math.max(save.stars[levelIdx] || 0, stars);
      save.best[levelIdx] = Math.max(save.best[levelIdx] || 0, score);
      save.unlocked = Math.max(save.unlocked, Math.min(levelIdx + 1, LEVELS.length - 1));
      persist(true);
    }
    const last = levelIdx === LEVELS.length - 1;
    $('res-eyebrow').textContent = `Level ${levelIdx + 1} · ${level.name}`;
    $('res-title').textContent = won ? (last ? 'The King Has Fallen!' : pick(WIN_TITLES)) : 'The Raccoons Win This Round';
    $('res-stars').innerHTML = starsHtml(stars);
    $('res-stars').querySelectorAll('svg.on').forEach((s, i) => { s.style.animationDelay = `${0.15 + i * 0.25}s`; });
    $('res-score').textContent = score.toLocaleString();
    $('res-best').textContent = won && score > prevBest ? 'New best!' : `Best ${(save.best[levelIdx] || 0).toLocaleString()}`;
    $('res-sub').textContent = won ? (last ? 'The eggs are avenged. The henhouse throws a party. Nobody invites the raccoons.' : pick(WIN_SUBS)) : pick(LOSE_SUBS);
    $('res-next').hidden = !won || last || !canPlay(levelIdx + 1);
    $('res-sub').textContent += won && !last && !canPlay(levelIdx + 1) && NEW_A_DAY !== null && levelIdx + 1 <= save.unlocked ? ' 🌙 Come back tomorrow for the next level.' : '';
    result.hidden = false; tip.hidden = true; hint.hidden = true; $('btn-bonushen').hidden = true;
    ($('res-next').hidden ? $('res-retry') : $('res-next')).focus({ preventScroll: true });
  }
  // ---- Games Hub maths moments ----
  // After a win the gold reward's question opens by itself, at most one every 2 minutes (James, 23 Dec 2026).
  const AUTO_OFFER_GAP_MS = 120_000;
  let offeredAt = -Infinity;
  /** `pick` gives the gold button, or nothing if the pupil has left the card, used it, or something else is up. */
  function autoOffer(pick) {
    setTimeout(() => {
      const b = pick();
      if (!b || document.hidden || Date.now() - offeredAt < AUTO_OFFER_GAP_MS) return;
      offeredAt = Date.now();
      b.click();
    }, 1000);
  }
  async function moment(what, name) {
    if (asking) return false;
    asking = true;
    try { return await ask(what, name ? { name } : undefined); } finally { asking = false; }
  }
  $('rescue-yes').addEventListener('click', async () => {
    if (state !== 'rescue') return;
    const ok = await moment('rescue');
    $('rescue').hidden = true;
    if (state !== 'rescue') return;
    if (ok) { addHen('red'); nextHen(); } else loseLevel();
  });
  $('rescue-no').addEventListener('click', () => { if (state !== 'rescue') return; $('rescue').hidden = true; loseLevel(); });
  $('btn-bonushen').addEventListener('click', async () => {
    if (bonusHenUsed || !['intro', 'loading', 'aim', 'flying', 'settling'].includes(state)) return;
    bonusHenUsed = true; $('btn-bonushen').hidden = true;
    const at = levelIdx;
    const ok = await moment('lucky');
    if (ok && at === levelIdx && !['over', 'lost', 'winning', 'menu'].includes(state)) addHen(pick(['zip', 'boom', 'trip']));
  });
  $('res-bonus').addEventListener('click', async () => {
    if (state !== 'over' || eggUsed) return;
    eggUsed = true; $('res-bonus').hidden = true;
    const at = levelIdx, ok = await moment('bonus');
    if (at !== levelIdx || state !== 'over') return;
    if (ok === null) { eggUsed = false; $('res-bonus').hidden = false; return; } // "Not now": the button stays
    if (ok) {
      const pct = Number(HUB.config.bonusPercent) || 20;
      score += Math.round((score * pct) / 100); shownScore = score;
      Sfx.coin(); renderResult(true);
    }
  });
  function renderHats() {
    const box = $('hats'); box.innerHTML = '';
    const have = totalStars();
    $('hat-stars').textContent = `You have ${have} star${have === 1 ? '' : 's'}.`;
    HATS.forEach((h, i) => {
      const b = document.createElement('button');
      const locked = have < h.stars;
      b.type = 'button'; b.className = `hat${i === save.hat ? ' on' : ''}${locked ? ' locked' : ''}`;
      b.title = locked ? `${h.name}: ${h.stars} stars` : h.name;
      b.setAttribute('aria-label', b.title);
      const cv = document.createElement('canvas'); cv.width = 112; cv.height = 112;
      const c = cv.getContext('2d'); c.scale(2, 2); c.translate(28, 34);
      const keep = save.hat; save.hat = i; drawHen(c, 'red', 0, 0, 0, { mood: 'idle', look: { x: 1, y: 0 } }); save.hat = keep;
      b.append(cv);
      if (locked) { const t = document.createElement('span'); t.className = 'hat-lock'; t.textContent = `★${h.stars}`; b.append(t); }
      b.addEventListener('click', async () => {
        if (locked) { $('hat-note').textContent = `${h.name} unlocks at ${h.stars} stars.`; return; }
        if (!save.tried.includes(i) && HUB.on) {
          const ok = await moment('wear', h.name);
          if (!ok) { $('hat-note').textContent = `Answer a maths question right to try the ${h.name.toLowerCase()}.`; return; }
        }
        if (!save.tried.includes(i)) save.tried.push(i);
        save.hat = i; persist(true); $('hat-note').textContent = `Your hens are wearing: ${h.name.toLowerCase()}.`; renderHats();
      });
      box.append(b);
    });
  }
  if (HUB.on) {
    $('btn-sound').hidden = true;
    HUB.onMute = (m) => Sfx.setMuted(m);
  }

  $('btn-levels').addEventListener('click', showMenu);
  $('btn-restart').addEventListener('click', () => startLevel(levelIdx));
  $('btn-sound').addEventListener('click', () => { if (HUB.on) return; Sfx.init(); Sfx.setMuted(!Sfx.muted); save.muted = Sfx.muted; persist(); soundIcon(); });
  $('res-levels').addEventListener('click', showMenu);
  $('res-retry').addEventListener('click', () => startLevel(levelIdx));
  $('res-next').addEventListener('click', () => startLevel(Math.min(levelIdx + 1, LEVELS.length - 1)));

  function pointerWorld(e) { const r = canvas.getBoundingClientRect(); return toWorld(e.clientX - r.left, e.clientY - r.top); }
  function setPull(p) {
    let dx = p.x - SLING.x, dy = p.y - SLING.y;
    const d = Math.hypot(dx, dy);
    if (d > MAXPULL) { dx *= MAXPULL / d; dy *= MAXPULL / d; }
    pull = { x: dx, y: Math.min(dy, G - 20 - SLING.y) };
  }
  canvas.addEventListener('pointerdown', (e) => {
    Sfx.init();
    const p = pointerWorld(e);
    if (state === 'aim') {
      if (Math.hypot(p.x - SLING.x, p.y - SLING.y) < 170 || p.x < SLING.x + 120) {
        dragging = true; canvas.setPointerCapture(e.pointerId); setPull(p); Sfx.stretch(); canvas.className = 'grabbing';
      }
    } else if (state === 'flying') useAbility();
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = pointerWorld(e);
    if (dragging) setPull(p);
    else canvas.className = state === 'aim' && (Math.hypot(p.x - SLING.x, p.y - SLING.y) < 170 || p.x < SLING.x + 120) ? 'grab' : '';
  });
  const release = () => {
    if (!dragging) return;
    dragging = false; canvas.className = '';
    if (state === 'aim' && Math.hypot(pull.x, pull.y) > 25) launch(); else pull = { x: 0, y: 0 };
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', () => { dragging = false; pull = { x: 0, y: 0 }; });
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.code === 'Space' && state === 'flying') { e.preventDefault(); useAbility(); }
    else if (asking || state === 'rescue') return;
    else if (e.key === 'r' || e.key === 'R') { if (state !== 'menu') startLevel(levelIdx); }
    else if (e.key === 'm' || e.key === 'M') $('btn-sound').click();
    else if (e.key === 'Escape') { if (state !== 'menu') showMenu(); }
  });

  // read-only probe for automated play-testing
  window.crankyCoop = { status: () => ({ state, level: levelIdx, score, raccoons: coonsAlive().length, hens: queue.length + (loaded ? 1 : 0) }), levels: LEVELS.length,
    // For the level check script (docs/CRANKY-PLAN.md "Levels"): start a level, shoot with a pull, use a power, run steps.
    dev: { start: (i) => { menu.hidden = true; loadLevel(i); }, shoot: (dx, dy) => { if (state !== 'aim') return false; setPull({ x: SLING.x + dx, y: SLING.y + dy }); launch(); return true; }, power: useAbility, coons: () => coonsAlive().map((e) => ({ x: e.body.position.x, y: e.body.position.y })), sling: SLING, grav: GRAV, power0: POWER * MAXPULL, step: (n) => { for (let k = 0; k < n; k++) fixedStep(); } } };
  showMenu();
  requestAnimationFrame(frame);
});

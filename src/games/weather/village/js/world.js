/** Tiny Weather's rules, with no drawing: the cloud, the weather, wishes, the wind on loose things, Grumbo the storm cloud. */
import { VILLAGES } from './places.js';

export const DT = 1 / 60;
/** The village upright (phones) and lying down (tablets and laptops). `at` puts a spot of the village's plan (a across, b down) on it. */
export const TALL = { tall: true, W: 400, H: 620, x0: 8, x1: 392, y0: 84, y1: 606, at: (a, b) => [a, b], back: (x, y) => [x, y] };
export const WIDE = { tall: false, W: 740, H: 430, x0: 8, x1: 732, y0: 96, y1: 424, at: (a, b) => [30 + (b - 84) * 1.3, 90 + a * 0.84], back: (x, y) => [(y - 90) / 0.84, (x - 30) / 1.3 + 84] };

export const UP = 80; // how high the cloud floats over the spot it waters
export const REACH = 47;
const START = 60, HAPPY = 6, QUICK = 9, CROSS = 15;

/** What each kind of place wants, what spoils it, and how long it takes. push: loose things the wind must blow home. */
export const KIND = {
  carrots: { need: 'rain', hates: ['frost', 'zap'], secs: 2.1, yay: 'Crunchy!' },
  flowers: { need: 'rain', hates: ['frost', 'zap'], secs: 2.1, yay: 'So pretty!' },
  pumpkins: { need: 'rain', hates: ['frost', 'zap'], secs: 2.1, yay: 'Whoppers!' },
  barbecue: { need: 'rain', hates: ['wind', 'zap'], secs: 1.7, wait: 0.85, yay: 'Phew!', boo: 'Burnt sausages!' },
  washing: { need: 'wind', hates: ['rain', 'frost', 'zap'], secs: 2.6, yay: 'All dry!' },
  windmill: { need: 'wind', hates: ['frost', 'zap'], secs: 2.2, yay: 'Bread time!' },
  hat: { need: 'wind', hates: [], push: 1, wait: 1.35, yay: 'My hat!' },
  boat: { need: 'wind', hates: ['frost', 'zap'], push: 1, sea: true, wait: 1.45, yay: 'Home!' },
  pond: { need: 'frost', hates: ['rain'], secs: 2.3, yay: 'Skates on!' },
  snowman: { need: 'frost', hates: ['rain', 'zap'], secs: 2.5, yay: 'Hello, Snowy!' },
  nana: { need: 'shade', hates: ['rain', 'frost', 'zap'], secs: 3, yay: 'Ahh, lovely.' },
  icecream: { need: 'shade', hates: ['rain', 'wind', 'zap'], secs: 3, yay: 'Still frozen!' },
  // Buttercup Farm
  corn: { need: 'rain', hates: ['frost', 'zap'], secs: 2.1, yay: 'Popping up!' },
  mud: { need: 'rain', hates: ['frost'], secs: 2, yay: 'Oink! Mud!' },
  crows: { need: 'wind', hates: [], secs: 1.7, wait: 0.95, yay: 'Shoo!', boo: 'They ate the lot!' },
  apples: { need: 'wind', hates: ['frost', 'zap'], secs: 2.3, yay: 'Apple pie!' },
  sheep: { need: 'wind', hates: ['zap'], push: 3, wait: 1.9, yay: 'All in! Baa!' },
  cow: { need: 'shade', hates: ['rain', 'zap'], secs: 3, yay: 'Moo-licious!' },
  bonfire: { need: 'rain', hates: ['wind', 'zap'], secs: 1.9, wait: 0.85, yay: 'Fire’s out!', boo: 'Too hot!' },
  // Frosty Peak
  ski: { need: 'frost', hates: ['rain', 'zap'], secs: 2.4, yay: 'Wheeee!' },
  yeti: { need: 'frost', hates: ['rain', 'zap'], secs: 2.2, yay: 'Yum! Snow!' },
  chimney: { need: 'rain', hates: ['wind', 'zap'], secs: 1.7, wait: 0.85, yay: 'Cosy again!', boo: 'Smoky soup!' },
  saplings: { need: 'rain', hates: ['frost', 'zap'], secs: 2.1, yay: 'Growing!' },
  kite: { need: 'wind', hates: ['rain', 'zap'], secs: 2.4, yay: 'Up it goes!' },
  balloon: { need: 'wind', hates: ['rain', 'zap'], push: 1, wait: 1.45, yay: 'Landed!' },
  // Tram Town
  clock: { need: 'zap', hates: ['frost'], secs: 1.4, yay: 'Bong! Bong!' },
  tram: { need: 'zap', hates: ['frost'], secs: 1.4, yay: 'All aboard!' },
  robot: { need: 'zap', hates: ['rain'], secs: 1.4, yay: 'Beep! Hello!' },
  fountain: { need: 'rain', hates: ['frost', 'zap'], secs: 2, yay: 'Splash!' },
  // Puffin Island
  volcano: { need: 'rain', hates: ['wind', 'zap'], secs: 2.4, wait: 0.95, yay: 'Asleep again!', boo: 'Ash everywhere!' },
  palms: { need: 'rain', hates: ['frost', 'zap'], secs: 2.1, yay: 'Coconuts!' },
  hammock: { need: 'shade', hates: ['rain', 'wind', 'zap'], secs: 3, yay: 'Zzz… bliss.' },
  turtles: { need: 'wind', hates: ['frost', 'zap'], push: 3, wait: 1.9, yay: 'Little swimmers!' },
  lighthouse: { need: 'zap', hates: ['frost'], secs: 1.4, yay: 'Ships are safe!' },
  ship: { need: 'wind', hates: ['frost', 'zap'], push: 1, sea: true, wait: 1.45, yay: 'Arrr! Home!' },
  iceslide: { need: 'frost', hates: ['rain', 'zap'], secs: 2.3, yay: 'Slippery!' },
  // Starlight Carnival
  fireworks: { need: 'zap', hates: ['rain'], secs: 1.4, yay: 'Ooooh!' },
  ferris: { need: 'zap', hates: ['frost'], secs: 1.4, yay: 'Round we go!' },
  bouncy: { need: 'wind', hates: ['zap', 'frost'], secs: 2.6, yay: 'Boing!' },
  candyfloss: { need: 'shade', hates: ['rain', 'wind', 'zap'], secs: 3, yay: 'So fluffy!' },
  lanterns: { need: 'wind', hates: ['rain', 'zap'], secs: 2.3, yay: 'Make a wish!' },
  popcorn: { need: 'rain', hates: ['wind', 'zap'], secs: 1.7, wait: 0.85, yay: 'Not burnt!', boo: 'Burnt popcorn!' },
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (o, x, y) => Math.hypot(o.x - x, (o.y - y) * 1.15);

/** Opens a forecast (days.js) on a layout (TALL or WIDE). */
export function open(day, g, random = Math.random) {
  const V = VILLAGES[day.village];
  const spots = { ...V.spots };
  const [cx, cy] = g.at(200, 388);
  const w = {
    g, day, V, random, t: 0, next: 1, queue: [...(day.first || [])], recent: [], events: [], over: '',
    cl: { x: cx, y: cy, vx: 0, vy: 0, water: 0.75, blow: 0, look: 0, joy: 0, sad: 0, dry: 0, drink: false, zap: 0 },
    want: [cx, cy], held: null, power: null,
    mood: START, happy: 0, grumps: 0, row: 0, bestRow: 0, gold: 0, shoos: 0,
    full: 0, bow: 0, grumbo: null, grumboIn: day.grumbo ? 9 : Infinity, rushed: false, secret: null,
    places: Object.entries(spots).map(([id, [a, b]]) => {
      const [x, y] = g.at(a, b);
      return { id, x, y, K: KIND[id], on: false, pr: 0, left: 0, full: 1, cool: 0, glow: 0, act: 0, items: [], gold: false, used: day.places.includes(id) };
    }),
  };
  if (day.critter) {
    const [x, y] = g.at(...day.critter.at);
    w.secret = { x, y, need: day.critter.need, pr: 0, done: 0, who: day.critter.who };
  }
  return w;
}

/** The screen was turned round in the middle of a go: everything moves to the same spot of the other layout. */
export function turn(w, g) {
  if (w.g === g) return;
  const old = w.g, move = (o) => { [o.x, o.y] = g.at(...old.back(o.x, o.y)); };
  for (const p of w.places) {
    const { x, y } = p;
    move(p);
    for (const o of p.items) if (p.K.sea) move(o); else { o.x += p.x - x; o.y += p.y - y; }
  }
  move(w.cl); w.want = [w.cl.x, w.cl.y];
  if (w.secret) move(w.secret);
  if (w.grumbo) move(w.grumbo);
  w.g = g;
}

export const live = (w) => w.places.filter((p) => p.on);
const pace = (w) => (typeof w.day.pace === 'function' ? w.day.pace(w.t) : w.day);
export const over = (w, x, y) => w.V.drink.some((d) => { const [a, b] = w.g.back(x, y); return d.b ? b > d.b : ((a - d.a) / d.ra) ** 2 + ((b - d.c) / d.rb) ** 2 < 1; });

function wish(w, extra = 0) {
  const P = pace(w);
  if (live(w).length >= P.max + extra) return false;
  let p = null;
  while (w.queue.length && !p) { const id = w.queue.shift(); p = w.places.find((q) => q.id === id && !q.on); }
  if (!p) {
    const ok = w.places.filter((q) => q.used && !q.on && q.cool <= 0), fresh = ok.filter((q) => !w.recent.includes(q.id));
    const from = fresh.length ? fresh : ok;
    if (!from.length) return false;
    p = from[Math.floor(w.random() * from.length)];
  }
  w.recent = [...w.recent, p.id].slice(-3);
  Object.assign(p, { on: true, pr: 0, glow: 0, act: 0, items: [] });
  p.full = p.left = P.wait * (p.K.wait || 1);
  p.gold = w.day.n > 2 && w.happy > 2 && w.random() < 0.12;
  const n = p.K.push || 0, turn = w.random() * 6.3;
  for (let i = 0; i < n; i++) {
    let x, y;
    if (p.K.sea) [x, y] = w.g.at(255 + w.random() * 50, 552 + w.random() * 24);
    else {
      // Somewhere round its home, never off the edge of the village.
      let a = turn + i * 0.55;
      for (let k = 0; k < 12; k++, a += 0.55) {
        x = p.x + Math.cos(a) * (n > 1 ? 74 : 92); y = p.y + Math.sin(a) * (n > 1 ? 52 : 62);
        if (x > w.g.x0 + 34 && x < w.g.x1 - 34 && y > w.g.y0 + 24 && y < w.g.y1 - 30) break;
      }
    }
    p.items.push({ x, y, vx: 0, vy: 0, home: false, far: Math.max(30, Math.hypot(x - p.x, y - p.y)) });
  }
  w.events.push({ e: 'wish', p });
  return true;
}

function pleased(w, p) {
  const quick = p.left / p.full > 0.55;
  Object.assign(p, { on: false, glow: 7, cool: 9, items: [] });
  w.happy++; w.row++; w.bestRow = Math.max(w.bestRow, w.row);
  if (p.gold) w.gold++;
  w.mood = Math.min(100, w.mood + (quick ? QUICK : HAPPY));
  w.cl.joy = 1.4;
  w.events.push({ e: 'happy', p, quick, gold: p.gold });
}
function cross(w, p) {
  Object.assign(p, { on: false, cool: 8, items: [], glow: 0, pr: 0 });
  w.grumps++; w.row = 0; w.mood -= CROSS; w.cl.sad = 1.6;
  w.events.push({ e: 'cross', p });
  if (w.mood <= 0) { w.mood = 0; w.over = 'inside'; w.events.push({ e: 'over' }); }
}
/** One more chance: the village comes back out, half happy. */
export function comeBack(w) { w.over = ''; w.mood = 50; w.bow = 6; for (const p of live(w)) p.left = p.full; }
export function bigDrink(w) { w.full = 15; w.cl.water = 1; }
export function rainbow(w) { w.bow = 9; w.mood = Math.min(100, w.mood + 12); for (const p of live(w)) p.left = p.full; }

function shove(w, o, force, reach = 78) {
  if (w.power !== 'wind') return;
  const dx = o.x - w.cl.x, dy = o.y - w.cl.y, d = Math.hypot(dx, dy) || 1;
  if (d < reach) { const k = force * (1 - (d / reach) * 0.6) * DT; o.vx += (dx / d) * k; o.vy += (dy / d) * k; }
}
function roll(w, p) {
  const big = p.K.sea || p.id === 'balloon', herd = p.K.push > 1;
  for (const o of p.items) {
    if (o.home) continue;
    shove(w, o, big ? 215 : herd ? 250 : 270);
    if (w.day.windy) o.vx += Math.sin(w.t * 0.5) * 5 * DT;
    // A little help: a push that is nearly right bends towards home.
    const hx = p.x - o.x, hy = p.y - o.y, hd = Math.hypot(hx, hy) || 1, sp = Math.hypot(o.vx, o.vy);
    if (sp > 8 && (o.vx * hx + o.vy * hy) / (sp * hd) > 0.45) { o.vx += ((hx / hd) * sp - o.vx) * DT * 2.2; o.vy += ((hy / hd) * sp - o.vy) * DT * 2.2; }
    const f = Math.exp(-DT * (big ? 1.3 : 2.3));
    o.vx *= f; o.vy *= f; o.x += o.vx * DT; o.y += o.vy * DT;
    // It stays near its own place (a boat stays on the water).
    let x0 = Math.max(w.g.x0 + 18, p.x - 125), x1 = Math.min(w.g.x1 - 18, p.x + 125), y0 = Math.max(w.g.y0 + 14, p.y - 82), y1 = Math.min(w.g.y1 - 14, p.y + 82);
    if (p.K.sea) { const s = w.g.at(30, 545), e = w.g.at(372, 592); [x0, y0] = s; [x1, y1] = e; }
    if (o.x < x0 || o.x > x1) { o.x = clamp(o.x, x0, x1); o.vx *= -0.4; }
    if (o.y < y0 || o.y > y1) { o.y = clamp(o.y, y0, y1); o.vy *= -0.4; }
    if (Math.hypot(o.x - p.x, o.y - p.y) < 23) { o.home = true; o.x = p.x + (p.items.indexOf(o) - 1) * 12; o.y = p.y + (herd ? 3 : 0); w.events.push({ e: 'in' }); }
  }
  p.pr = p.items.reduce((s, o) => s + (o.home ? 1 : clamp(1 - (Math.hypot(o.x - p.x, o.y - p.y) - 23) / (o.far - 23), 0, 0.9)), 0) / p.items.length;
}

function moveCloud(w) {
  const c = w.cl, g = w.g;
  w.want[0] = clamp(w.want[0], g.x0, g.x1); w.want[1] = clamp(w.want[1], g.y0, g.y1);
  const top = (g.tall ? 300 : 335) - c.water * 50, dx = w.want[0] - c.x, dy = w.want[1] - c.y, d = Math.hypot(dx, dy) || 1, v = Math.min(top, d * 7), e = 1 - Math.exp(-DT * 11);
  c.vx += ((dx / d) * v - c.vx) * e; c.vy += ((dy / d) * v - c.vy) * e;
  c.x += c.vx * DT; c.y += c.vy * DT;
  if (w.day.windy) { const push = Math.sin(w.t * 0.5) * 34 * DT; c.x = clamp(c.x + push, g.x0, g.x1); w.want[0] = clamp(w.want[0] + push, g.x0, g.x1); }
  c.look += (clamp(c.vx / 90, -1, 1) - c.look) * DT * 8; c.joy -= DT; c.sad -= DT;
}
function weather(w) {
  const c = w.cl;
  w.power = w.held;
  if (w.full > 0) { w.full -= DT; c.water = 1; }
  if (w.power && w.power !== 'wind' && c.water <= 0) { w.power = null; c.dry = 1; } else c.dry = Math.max(0, c.dry - DT);
  c.blow += ((w.power === 'wind' ? 1 : 0) - c.blow) * DT * 10;
  c.drink = !w.power && c.water < 1 && over(w, c.x, c.y);
  const hot = w.day.hot ? 1.25 : 1;
  if (w.power === 'rain') c.water -= (DT / 8.5) * hot;
  if (w.power === 'frost') c.water -= (DT / 11) * hot;
  if (w.day.hot && !c.drink) c.water -= DT / 45;
  // Lightning needs a moment to crackle up; each strike is one flash.
  if (w.power === 'zap') { c.zap += DT / 0.55; if (c.zap >= 1) { c.zap = 0; c.water -= 0.06; strike(w); } } else c.zap = 0;
  if (c.drink) { c.water += DT / 2.4; if (c.water >= 1) w.events.push({ e: 'full' }); }
  c.water = clamp(c.water, 0, 1);
}
function strike(w) {
  const c = w.cl;
  w.events.push({ e: 'zap', x: c.x, y: c.y });
  for (const p of live(w)) {
    if (p.K.need === 'zap' && dist(p, c.x, c.y) < REACH + 4) p.pr += 0.5;
    else if (p.K.hates.includes('zap') && dist(p.items.find((o) => !o.home) || p, c.x, c.y) < 42) { p.left -= 2.6; p.act = 1; }
  }
  const s = w.secret;
  if (s && !s.done && s.need === 'zap' && dist(s, c.x, c.y) < 42) s.pr += 0.5;
  const G = w.grumbo;
  if (G && dist(G, c.x, c.y) < 60) { G.fear = 1; G.vx += Math.sign(G.x - c.x || 1) * 90; }
}

/** Grumbo drifts from wish to wish and rains on them. Wind sends him packing; off the edge he goes, and later he sneaks back. */
function grumbo(w) {
  const g = w.g;
  if (!w.grumbo) {
    w.grumboIn -= DT;
    if (w.grumboIn <= 0 && live(w).length) {
      const left = w.random() < 0.5;
      w.grumbo = { x: left ? -50 : g.W + 50, y: g.y0 + 60 + w.random() * (g.y1 - g.y0 - 160), vx: 0, vy: 0, raining: false, fear: 0, aim: null, in: false };
      w.events.push({ e: 'grumbo' });
    }
    return;
  }
  const G = w.grumbo;
  G.fear = Math.max(0, G.fear - DT);
  const near = G.fear < 0.05 && live(w).sort((a, b) => Math.hypot(a.x - G.x, a.y - G.y) - Math.hypot(b.x - G.x, b.y - G.y));
  if (!G.aim || !G.aim.on) G.aim = near && near[0];
  if (G.fear <= 0 && G.aim) {
    const dx = G.aim.x - G.x, dy = G.aim.y - G.y, d = Math.hypot(dx, dy) || 1, sp = Math.min(40, d * 2);
    G.vx += ((dx / d) * sp - G.vx) * DT * 1.6; G.vy += ((dy / d) * sp - G.vy) * DT * 1.6;
  }
  if (w.power === 'wind' && Math.hypot(G.x - w.cl.x, G.y - w.cl.y) < 100) { shove(w, G, 620, 105); G.fear = 0.9; }
  const f = Math.exp(-DT * (G.fear > 0 ? 0.9 : 0.4));
  G.vx *= f; G.vy *= f; G.x += G.vx * DT; G.y += G.vy * DT;
  if (G.x > g.x0 && G.x < g.x1) G.in = true;
  G.raining = !!G.aim && G.aim.on && G.fear <= 0 && Math.hypot(G.aim.x - G.x, G.aim.y - G.y) < 34;
  if (G.raining) { G.aim.left -= DT * 1.7; G.aim.act = Math.max(G.aim.act, 0.6); if (G.aim.K.hates.includes('rain') && !G.aim.K.push) G.aim.pr = Math.max(0, G.aim.pr - DT * 0.25); }
  if (G.in && (G.x < -28 || G.x > g.W + 28 || G.y < g.y0 - 50 || G.y > g.H + 28)) { w.grumbo = null; w.grumboIn = 11 + w.random() * 5; w.shoos++; w.events.push({ e: 'shoo' }); }
}

export function tick(w) {
  moveCloud(w); weather(w);
  for (const p of w.places) { p.glow = Math.max(0, p.glow - DT); p.cool -= DT; p.act = Math.max(0, p.act - DT * 3); }
  if (w.over) return;
  w.t += DT; w.next -= DT; w.bow = Math.max(0, w.bow - DT);
  const P = pace(w), c = w.cl;
  if (w.day.rush && !w.rushed && w.t > w.day.len * 0.45) { w.rushed = true; w.events.push({ e: 'rush' }); for (let i = 0; i < 3; i++) wish(w, 2); }
  if (w.next <= 0) w.next = wish(w) ? P.gap : 0.4;
  else if (!live(w).length) w.next = Math.min(w.next, 1.2);
  if (w.day.grumbo && w.t > (w.day.grumboFrom || 0)) grumbo(w);
  for (const p of live(w)) {
    const K = p.K;
    let served = false;
    if (K.push) { roll(w, p); served = w.power === 'wind' && p.items.some((o) => !o.home && Math.hypot(o.x - c.x, o.y - c.y) < 75); }
    else if (dist(p, c.x, c.y) < REACH) {
      if (K.need === 'shade' ? !w.power || !(K.hates.includes(w.power) || w.power === 'rain' || w.power === 'frost') : w.power === K.need) {
        if (K.need !== 'zap') p.pr += (DT / K.secs) * (K.need === 'shade' ? 0.65 + 0.45 * c.water : 1);
        served = true;
      }
    }
    if (w.power && w.power !== 'zap' && K.hates.includes(w.power) && dist(p.items.find((o) => !o.home) || p, c.x, c.y) < 42) {
      p.left -= DT * 4; p.act = 1;
      if (!K.push) p.pr = Math.max(0, p.pr - DT * 0.5);
    }
    if (p.pr >= 0.999) { pleased(w, p); continue; }
    if (!served && w.bow <= 0) p.left -= DT;
    if (p.left <= 0) cross(w, p);
    if (w.over) return;
  }
  const s = w.secret;
  if (s && !s.done) {
    const still = Math.hypot(c.vx, c.vy) < 30;
    if (dist(s, c.x, c.y) < 40 && s.need !== 'zap' && (s.need === 'shade' ? !w.power && still : w.power === s.need)) s.pr += DT / 1.8;
    if (s.pr >= 0.999) { s.done = w.t; c.joy = 2; w.events.push({ e: 'critter', s }); }
  }
  if (w.day.len && w.t >= w.day.len) { w.over = 'done'; w.events.push({ e: 'over' }); }
}

/** Suns for a finished forecast: 3 with no grumbles, 2 with one or two, else 1. */
export const sunsFor = (grumps) => (grumps === 0 ? 3 : grumps <= 2 ? 2 : 1);

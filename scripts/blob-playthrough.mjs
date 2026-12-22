#!/usr/bin/env node
/**
 * Pretend pupils play every floor of Blob Knight (public/blob/js/{data,engine}.js), without any maths moments, to show that
 * each floor can be finished and is about right. Run it after changing data.js or engine.js:
 *
 *   node scripts/blob-playthrough.mjs            all 32 floors, each kind of player, 6 goes each
 *   node scripts/blob-playthrough.mjs 20         only floor 20
 *   node scripts/blob-playthrough.mjs dive       how deep each player gets in Deep Dive
 *
 * `steady` reacts like an ordinary pupil, `new` is slow and often stands still. Each has the kit a pupil would have by then,
 * bought with coins won on the way. A floor is retried from the wave it went wrong on, as in the game.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const read = (f) => readFileSync(new URL(`../public/blob/js/${f}`, import.meta.url), 'utf8');
const { BK, Arena, divePlan, easing } = vm.runInThisContext(`(() => {${read('data.js')}\n${read('engine.js')}\nreturn { BK, Arena, divePlan, easing };})()`);
export { BK, Arena };

const PLAYERS = {
  steady: { see: 0.3, dodge: 0.82, still: 0.04, dash: 0.5 },
  new: { see: 0.55, dodge: 0.45, still: 0.22, dash: 0.12 },
};

function random(seed) { let s = (seed * 16807 + 11) % 2147483647; return () => { s = (s * 48271) % 2147483647; return s / 2147483647; }; }

/** The kit a pupil could have bought by this floor, spending on whatever is cheapest next. */
function kitFor(n, who = 'knight') {
  let coins = 0; for (let f = 1; f < n; f++) coins += 38 + f * 3;
  const up = {}, kit = { hero: who, melee: 'sword', ranged: 'wave', gadget: 'bomb', up, badges: [], can: { ranged: n >= 2, hook: n >= 3, gadget: n >= 5 } };
  const wants = [];
  for (const [k, u] of Object.entries(BK.upgrades)) u.costs.forEach((c, i) => wants.push([c, () => { up[k] = i + 1; }]));
  for (const [k, w] of Object.entries(BK.melee)) if (w.cost) wants.push([w.cost, () => { kit.melee = k; }]);
  for (const [k, w] of Object.entries(BK.ranged)) if (w.cost) wants.push([w.cost, () => { kit.ranged = k; }]);
  wants.sort((a, b) => a[0] - b[0]);
  for (const [c, buy] of wants) { if (c > coins) break; coins -= c; buy(); }
  const won = Math.floor((n - 1) / 2);
  for (let b = Math.max(1, won - 1); b <= won; b++) kit.badges.push(b);
  return kit;
}

/** What this player does right now: keep near enough to bop, step out of warnings and shots, sip when low. */
function brain(g, how, r) {
  let at = 0, now = { x: 0, y: 0 };
  return () => {
    if (g.time < at) return now;
    at = g.time + how.see * (0.6 + r() * 0.8);
    const p = g.p, foes = g.foes.filter((e) => !e.under);
    const i = { x: 0, y: 0, attack: false, shoot: true, dash: false, hook: r() < 0.15, gadget: true, potion: p.hp < p.max * 0.45, aim: null };
    now = i;
    if (r() < how.still) return i;
    const near = foes.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    const reach = (BK.melee[g.kit.melee]).reach;
    const add = (dx, dy, k) => { const d = Math.hypot(dx, dy) || 1; i.x += (dx / d) * k; i.y += (dy / d) * k; };
    let goal = near;
    if (g.floor.goal === 'chase') goal = foes.find((e) => e.kind === 'gilded_mimic') || near;
    const lamp = g.lamps.filter((l) => l.lit < 1).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    if (lamp && (!near || Math.hypot(near.x - p.x, near.y - p.y) > 90)) goal = { ...lamp, r: 0 };
    if (goal) { const d = Math.hypot(goal.x - p.x, goal.y - p.y) - (goal.r || 0); if (d > reach * 0.7) add(goal.x - p.x, goal.y - p.y, 1); else if (d < 12 && goal.dmg) add(p.x - goal.x, p.y - goal.y, 0.5); }
    if (near) i.attack = Math.hypot(near.x - p.x, near.y - p.y) - near.r < reach + 25;
    if (r() < how.dodge) {
      let danger = 0;
      for (const z of g.zones) if (!z.mine && z.dmg) { if (z.w) { const dx = p.x - z.x, dy = p.y - z.y; if (Math.abs(dx) < z.w / 2 + 14 && Math.abs(dy) < z.h / 2 + 14) { danger = 1; if (z.w < z.h) add(dx || 1, 0, 3); else add(0, dy || 1, 3); } } else { const d = Math.hypot(p.x - z.x, p.y - z.y); if (d < z.r + 22) { danger = 1; add(p.x - z.x || 1, p.y - z.y, 3); } } }
      for (const s of g.shots) if (!s.mine) { const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy), v = Math.hypot(s.vx, s.vy) || 1; if (d < 130 && (dx * s.vx + dy * s.vy) / (d * v) > 0.8) { danger = 1; const side = dx * s.vy - dy * s.vx > 0 ? 1 : -1; add(s.vy * side, -s.vx * side, 2); } }
      for (const b of g.beams) { const d = Math.hypot(p.x - b.x, p.y - b.y), off = Math.atan2(Math.sin(Math.atan2(p.y - b.y, p.x - b.x) - b.dir), Math.cos(Math.atan2(p.y - b.y, p.x - b.x) - b.dir)); if (d < b.len && Math.abs(off) < 1.2 && Math.abs(Math.sin(off)) * d < b.w / 2 + 34) { danger = 1; const s = (b.spin || 0) > 0.01 ? -1 : off > 0 ? 1 : -1; add(-Math.sin(b.dir) * s, Math.cos(b.dir) * s, 3); } }
      for (const q of g.rings) if (!q.mine) { const gap = Math.hypot(p.x - q.x, p.y - q.y) - q.r; if (gap > 0 && gap < 60 && r() < how.dash + 0.25) { i.dash = true; i.x = q.x - p.x; i.y = q.y - p.y; } }
      if (danger && r() < how.dash) i.dash = true;
    }
    return i;
  };
}

/** Plays one floor to the end. Returns { tries, secs, coins, hp } (tries 1: never knocked out), or null if it can't be done. */
export function play(floor, kit, how, seed) {
  const r = random(seed);
  let wave = 0, secs = 0, coins = 0;
  for (let tries = 1; tries <= 9; tries++) {
    let out = null;
    const g = new Arena(floor, (n, d) => { if (n === 'wave') wave = d; if (n === 'won') out = 'won'; if (n === 'knocked') out = 'knocked'; }, { ...kit, ease: easing(tries - 1), wave }, r);
    const think = brain(g, how, r);
    while (!out && g.time < 420) g.step(1 / 60, think());
    secs += g.time; coins += g.coins;
    if (out === 'won') return { tries, secs, coins, hp: g.p.hp / g.p.max, best: g.best };
    if (!out) return null;
  }
  return null;
}

/** Every floor (or one), each player, `goes` times. */
export function playAll({ floors = BK.floors, goes = 6, players = Object.keys(PLAYERS) } = {}) {
  return floors.map((f) => ({ n: f.n, name: f.name, goal: f.goal, ...Object.fromEntries(players.map((who) => {
    const got = Array.from({ length: goes }, (_, i) => play(f, kitFor(f.n), PLAYERS[who], f.n * 100 + i));
    const done = got.filter(Boolean), mid = (k) => done.map((g) => g[k]).sort((a, b) => a - b)[Math.floor(done.length / 2)];
    return [who, { stuck: goes - done.length, tries: done.reduce((n, g) => n + g.tries, 0) / (done.length || 1), secs: Math.round(mid('secs')), hp: Math.round(mid('hp') * 100), coins: mid('coins') }];
  })) }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const only = process.argv[2];
  if (only === 'dive') {
    for (const [who, how] of Object.entries(PLAYERS)) for (const n of [6, 16, 32]) {
      const deep = Array.from({ length: 6 }, (_, i) => {
        const r = random(i + n), kit = { ...kitFor(n), perks: {}, can: { ranged: true, hook: true, gadget: true } };
        for (let d = 1; ; d++) {
          let out = null; const g = new Arena(divePlan(d, n, r), (e) => { if (e === 'won' || e === 'knocked') out = e; }, kit, r), think = brain(g, how, r);
          while (!out && g.time < 300) g.step(1 / 60, think());
          if (out !== 'won' || d > 60) return d - 1;
          kit.hp = Math.min(g.p.max, g.p.hp + g.p.max * 0.12); kit.potions = g.p.potions;
          const ids = Object.keys(BK.perks).filter((k) => (kit.perks[k] || 0) < BK.perks[k].max), pick = ids[Math.floor(r() * ids.length)];
          if (pick) kit.perks = { ...kit.perks, [pick]: (kit.perks[pick] || 0) + 1 };
        }
      });
      console.log(who.padEnd(7), `after floor ${n}:`, deep.sort((a, b) => a - b).join(' '));
    }
  } else {
    const rows = playAll(only ? { floors: [BK.floors[only - 1]], goes: 12 } : {});
    for (const q of rows) console.log(String(q.n).padStart(2), q.name.padEnd(22), q.goal.padEnd(6), ...Object.keys(PLAYERS).map((w) => `${w}: ${q[w].stuck ? `STUCK ${q[w].stuck}` : ''} tries ${q[w].tries.toFixed(1)}, ${q[w].secs} s, ${q[w].hp}% left, ${q[w].coins} coins |`));
    if (rows.some((q) => Object.keys(PLAYERS).some((w) => q[w].stuck))) process.exitCode = 1;
  }
}

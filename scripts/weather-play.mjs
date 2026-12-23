#!/usr/bin/env node
/**
 * Pretend pupils play every Tiny Weather forecast, upright and lying down, and Forever Day (docs/WEATHER-PLAN.md). Run it
 * after changing a rule, a place or a forecast: `node scripts/weather-play.mjs [forecast]`. The test runs check().
 * quick: thinks 0.3 s between jobs and looks for the critter (sharp doesn't look). steady: 1.1 s. new: 2.2 s. idle: does nothing.
 */
import { fileURLToPath } from 'node:url';
import { DAYS, forever } from '../src/games/weather/village/js/days.js';
import { ORDER } from '../src/games/weather/village/js/places.js';
import { DT, TALL, WIDE, live, open, sunsFor, tick } from '../src/games/weather/village/js/world.js';

export const PUPILS = { quick: { think: 0.3, looks: true }, sharp: { think: 0.3 }, steady: { think: 1.1 }, new: { think: 2.2 }, idle: { idle: true } };
function seeded(s) { return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export function play(day, g, who, seed = 1, most = 600) {
  const w = open(day, g, seeded(seed * 977 + day.n)), P = PUPILS[who];
  let job = null, wait = P.think;
  const sip = w.V.drink.map((d) => (d.b ? g.at(200, 562) : g.at(d.a, d.c)));
  while (!w.over && w.t < most) {
    if (!P.idle) {
      const c = w.cl;
      wait -= DT;
      if (job?.p && !job.p.on) { job = null; wait = P.think; }
      if (job?.sip && c.water > 0.96) job = null;
      if (job?.secret && w.secret.done) job = null;
      if (job?.shoo && !w.grumbo) { job = null; wait = P.think; }
      if (!job && wait <= 0) {
        const all = live(w).sort((a, b) => a.left - b.left);
        const near = [...sip].sort((a, b) => Math.hypot(a[0] - c.x, a[1] - c.y) - Math.hypot(b[0] - c.x, b[1] - c.y))[0];
        if (c.water < 0.27) job = { sip: near };
        else if (w.grumbo?.raining && w.day.powers.includes('wind')) job = { shoo: true };
        else if (P.looks && w.secret && !w.secret.done && w.t > 10 && (!all[0] || all[0].left > 8)) job = { secret: true };
        else if (all.length) job = { p: all[0] };
        else if (c.water < 0.75) job = { sip: near };
      }
      let to = null, power = null, close = 28;
      if (job?.sip) to = job.sip;
      else if (job?.secret) { to = [w.secret.x, w.secret.y]; power = w.secret.need; close = 20; }
      else if (job?.shoo) { const G = w.grumbo, s = G.x < g.W / 2 ? 1 : -1; to = [G.x + s * 45, G.y]; power = 'wind'; close = 45; }
      else if (job?.p) {
        const p = job.p, o = p.items.find((i) => !i.home);
        to = [p.x, p.y]; power = p.K.need;
        if (o) { const dx = o.x - p.x, dy = o.y - p.y, d = Math.hypot(dx, dy) || 1; to = [o.x + (dx / d) * 26, o.y + (dy / d) * 26]; close = 15; }
      }
      if (to) w.want = [...to];
      w.held = to && power && power !== 'shade' && Math.hypot(Math.max(g.x0, Math.min(g.x1, to[0])) - c.x, Math.max(g.y0, Math.min(g.y1, to[1])) - c.y) < close ? power : null;
    }
    tick(w);
    w.events.length = 0;
  }
  return { happy: w.happy, grumps: w.grumps, done: w.over === 'done', critter: !!w.secret?.done, t: w.t, suns: w.over === 'done' ? sunsFor(w.grumps) : 0, shoos: w.shoos };
}

/** Everything wrong with the forecasts: [] when every one can be finished, won and has a critter to find. */
export function check(seeds = 2) {
  const bad = [];
  for (const day of DAYS) for (const g of [TALL, WIDE]) {
    const runs = (who) => Array.from({ length: seeds }, (_, i) => play(day, g, who, i + 1));
    const tag = `forecast ${day.n} ${g.tall ? 'upright' : 'wide'}`;
    const q = runs('quick'), s = runs('steady');
    if (![...q, ...runs('sharp')].some((r) => r.suns === 3)) bad.push(`${tag}: nobody gets 3 suns`);
    if (!q.some((r) => r.critter)) bad.push(`${tag}: the critter is never found`);
    if (!s.every((r) => r.done)) bad.push(`${tag}: a steady pupil can lose`);
    if (play(day, g, 'idle').done) bad.push(`${tag}: doing nothing wins`);
  }
  return bad;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const only = Number(process.argv[2]) || 0, n = 8;
  for (const day of DAYS) {
    if (only && day.n !== only) continue;
    const cells = [TALL, WIDE].map((g) => ['quick', 'steady', 'new'].map((who) => {
      const r = Array.from({ length: n }, (_, i) => play(day, g, who, i + 1)), avg = (k) => (r.reduce((s, x) => s + x[k], 0) / n).toFixed(1);
      return `${who[0]} ${avg('happy')}/${avg('grumps')}${who === 'quick' ? ` c${r.filter((x) => x.critter).length}` : ''} won${r.filter((x) => x.done).length}`;
    }).join('  ')).join('  |  ');
    console.log(`${String(day.n).padStart(2)} ${day.name.padEnd(22)} ${cells}`);
  }
  if (!only) {
    for (const v of ORDER) console.log(`Forever ${v.padEnd(9)}`, ['quick', 'steady', 'new'].map((who) => [TALL, WIDE].map((g) => { const r = [1, 2, 3].map((s) => play(forever(v, ['rain', 'wind', 'frost', 'zap']), g, who, s)); return `${who} ${r.map((x) => `${x.happy} in ${Math.round(x.t)}s`).join(', ')}`; }).join(' | ')).join('  '));
    console.log(check().join('\n') || 'Every forecast can be won.');
  }
}

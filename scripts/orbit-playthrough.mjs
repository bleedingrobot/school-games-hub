#!/usr/bin/env node
/**
 * Pretend pupils play every night of Spellbound Orbit (public/orbit/js/), without any maths moments, to show that each night
 * can be won and is about right. Run it after changing data.js, nights.js, game.js or spells.js:
 *
 *   node scripts/orbit-playthrough.mjs            all 20 nights, each kind of player, 12 goes each
 *   node scripts/orbit-playthrough.mjs 12         only night 12        (add `hard` for Hard)
 *   node scripts/orbit-playthrough.mjs long       how far each player gets in the Long Night
 *
 * `steady` is an ordinary pupil, `new` casts late and misses, spends at random and forgets, `idle` only presses Start and
 * Spend it for me (it shouldn't get far). Each has the wizards and about the Spellbook a pupil would have by then.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const read = (f) => readFileSync(new URL(`../public/orbit/js/${f}`, import.meta.url), 'utf8');
/** Enough of a page for the drawing code to load: nothing is ever drawn. */
const anything = () => new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 0 : anything()), set: () => true, apply: () => anything() });
const context2d = () => new Proxy({}, { get: (_t, k) => (k === 'createImageData' || k === 'getImageData' ? (...a) => { const [w, h] = a.slice(-2); return { data: new Uint8ClampedArray(w * h * 4) }; } : typeof k === 'string' ? () => {} : undefined), set: () => true });
const canvas = () => ({ width: 0, height: 0, getContext: context2d });

export function loadGame() {
  const ui = new Proxy({}, { get: (t, k) => t[k] ?? (() => {}), set: (t, k, v) => { t[k] = v; return true; } });
  const make = vm.runInNewContext(`(function (document, localStorage, UI, sfx, Image) {${['data.js', 'nights.js', 'sprites.js', 'game.js', 'spells.js'].map(read).join('\n')}
    return { G, HEROES, HERO_ORDER, NIGHTS, GOALS, PERKS, SAVE, LONG_WAVES, newRun, startWave, update, castSpell, castUlt, bestSpot, takeRelic, rollCards, spendForMe, goalNow, die, dawn, packRun, hireHero, upgradeHero, buySum, allyCandidates, collectPickup, upCost, repair };
  })`, { Math, Object, Array, Number, JSON, String, Set, Promise, console });
  const g = make({ createElement: canvas, getElementById: canvas }, { getItem: () => null, setItem() {} }, ui, () => {}, class {});
  g.UI = ui;
  return g;
}

export const PLAYERS = {
  steady: { cast: 3, aim: 14, bang: 5, catch: 0.7, spend: 'smart' },
  new: { cast: 11, aim: 45, bang: 18, catch: 0.3, spend: 'random' },
  idle: { cast: 0, spend: 'auto' },
};

function spend(g, how) {
  const { G } = g;
  if (how === 'auto') return g.spendForMe();
  if (how === 'smart') { if (G.earth.hp < G.earth.max * 0.5) g.repair(); return g.spendForMe(); }
  for (let k = 0; k < 40; k++) {
    if (Math.random() < 0.03) return; // forgets to spend the rest
    const c = g.allyCandidates(), r = Math.random(), i = Math.floor(Math.random() * G.heroes.length);
    if (r < 0.3 && c.length) g.hireHero(c[Math.floor(Math.random() * c.length)]);
    else if (r < 0.8) g.upgradeHero(i);
    else g.buySum(i, ['pwr', 'num', 'skill'][Math.floor(Math.random() * 3)]);
  }
}

/** Plays one go. Returns { won, wave, secs, hp, goal, popped }. `help`: use Second Dawn once, as a right answer would. */
export function play(g, o, who, help = false) {
  const { G } = g, P = PLAYERS[who];
  let out = null, dawns = help ? 1 : 0;
  g.UI.over = (won) => { out = won ? 'won' : 'lost'; };
  g.UI.fallen = () => { if (dawns-- > 0) g.dawn(); else g.die(); };
  g.UI.cards = (list) => { G.cardsPending = false; g.takeRelic(list[Math.floor(Math.random() * list.length)]); };
  g.newRun(o, g.SAVE.heroes[Math.floor(Math.random() * g.SAVE.heroes.length)]);
  const ready = {}; let bangAt = 0, guard = 0;
  while (!out && guard++ < 60 * 3600) {
    if (G.phase === 'inter' && !G.cardsPending && !G.won && !G.over) { spend(g, P.spend); g.startWave(); }
    g.update(1 / 60);
    if (!P.cast || G.phase !== 'wave' || G.over) continue;
    G.heroes.forEach((h, i) => {
      if (h.scd > 0) { ready[i] = 0; return; }
      ready[i] ||= G.t + Math.random() * P.cast;
      if (G.t < ready[i] || G.enemies.length < 3) return;
      const c = g.bestSpot(); if (c) { const m = () => (Math.random() - 0.5) * 2 * P.aim; g.castSpell(i, c.x + m(), c.y + m()); ready[i] = 0; }
    });
    if (G.ult >= 100) { bangAt ||= G.t + Math.random() * P.bang; if (G.t > bangAt) { g.castUlt(); bangAt = 0; } }
    for (const k of G.pickups) if (k.t > 1.5 && !k.tried) { k.tried = true; if (Math.random() < P.catch) g.collectPickup(k, true); }
  }
  return { won: out === 'won', wave: G.wave, secs: Math.round(G.fight), hp: Math.round((100 * G.earth.hp) / G.earth.max), goal: G.N ? g.goalNow().done : false, popped: G.kills };
}

/** The wizards and Spellbook a pupil has when they first reach this night. */
export function kitFor(g, night) {
  g.SAVE.heroes = g.HERO_ORDER.filter((id) => g.HEROES[id].after < night);
  let crystals = 0; for (let n = 1; n < night; n++) crystals += 10 + n + 10;
  for (const p of g.PERKS) g.SAVE.perks[p.id] = 0;
  for (;;) {
    const p = g.PERKS.filter((x) => g.SAVE.perks[x.id] < x.max).sort((a, b) => a.cost(g.SAVE.perks[a.id]) - b.cost(g.SAVE.perks[b.id]))[0];
    if (!p || p.cost(g.SAVE.perks[p.id]) > crystals) return;
    crystals -= p.cost(g.SAVE.perks[p.id]); g.SAVE.perks[p.id]++;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), g = loadGame(), GOES = Number(args.find((a) => a.startsWith('x'))?.slice(1)) || 12;
  if (args.includes('long')) {
    for (const who of Object.keys(PLAYERS)) for (const night of [4, 21]) {
      kitFor(g, night);
      const got = Array.from({ length: 5 }, () => play(g, { long: true }, who));
      console.log(who.padEnd(7), `after night ${night - 1}:`, 'waves', got.map((x) => x.wave).sort((a, b) => a - b).join(' '), ' minutes', got.map((x) => Math.round(x.secs / 60)).join(' '));
    }
  } else {
    const only = Number(args.find((a) => /^\d+$/.test(a))) || 0, hard = args.includes('hard');
    let bad = 0;
    for (let n = 1; n <= g.NIGHTS.length; n++) {
      if (only && n !== only) continue;
      kitFor(g, hard ? 21 : n);
      const line = [];
      for (const who of Object.keys(PLAYERS)) {
        // Like a pupil: go again (a little gentler each time) until it's won.
        const tries = [], first = [];
        for (let i = 0; i < GOES; i++) {
          let k = 0, r;
          do { g.SAVE.losses[n] = k; r = play(g, { night: n, hard }, who); if (!k) first.push(r); k++; } while (!r.won && k < 8);
          tries.push(r.won ? k : 99);
        }
        g.SAVE.losses[n] = 0;
        const won = first.filter((r) => r.won), avg = (f, l = first) => Math.round(l.reduce((a, r) => a + f(r), 0) / (l.length || 1));
        line.push(`${who} ${String(won.length).padStart(2)}/${GOES} first go, worst ${Math.max(...tries)}, ${avg((r) => r.secs)}s, planet ${avg((r) => r.hp, won)}%, goal ${first.filter((r) => r.goal).length}`);
        if (who !== 'idle' && !hard && Math.max(...tries) > 6) bad++;
      }
      console.log(`${String(n).padStart(2)} ${g.NIGHTS[n - 1].name.padEnd(18)} ${line.join(' | ')}`);
    }
    if (bad) { console.error('Some nights are too hard.'); process.exit(1); }
  }
}

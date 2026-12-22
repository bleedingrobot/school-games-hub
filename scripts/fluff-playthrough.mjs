/**
 * Plays every level of Fists of Fluff with a so-so player (public/fluff/js/engine.js, the very code the game runs): is each one
 * beatable, and how hard is it? The bot thinks five times a second, dodges only some of the time, never answers a maths
 * question (so no Super Fluff, patch up or standing up) and buys workshop upgrades with the buttons one play of each level
 * gives.  node scripts/fluff-playthrough.mjs [plays per level, default 12] [first] [last]
 */
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const dir = new URL('../public/fluff/js/', import.meta.url);
const box = vm.createContext({ console, Math });
for (const f of ['levels.js', 'engine.js']) vm.runInContext(readFileSync(new URL(f, dir), 'utf8').replace(/^const FO/m, 'var FO'), box);
export const { FO, Belt } = box;

/** A small seeded random, so a run can be repeated. */
const seeded = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export function playLevel(n, { seed = 1, up = {}, hero = 'bear', dodge = 0.35, slow = 12, maxSeconds = 420 } = {}) {
  const rnd = seeded(seed * 7919 + n);
  const out = { won: false, knocks: 0, seconds: 0, buttons: 0, gold: false, hp: 0 };
  let wave = 0, over = null, g;
  const start = () => { over = null; g = new Belt(FO.levels[n - 1], (name) => { if (name === 'knocked') over = 'knocked'; else if (name === 'box') over = 'box'; }, { hero, up, wave, gold: out.gold, random: rnd }); };
  start();
  const keys = new Set();
  let think = 0;
  for (let t = 0; t < maxSeconds * 60; t++) {
    out.seconds = t / 60;
    if (--think <= 0) {
      think = slow;
      keys.clear();
      const p = g.p, foes = g.enemies.filter((e) => e.hp > 0);
      const scary = foes.find((e) => e.windUp > 0 && e.windUp < 0.3 && Math.abs(e.x - p.x) < e.reach + 40 && Math.abs(e.y - p.y) < 45);
      const train = g.train && Math.abs(p.y - g.train.y) < 40 && g.train.x > p.x - 100;
      if (p.hp < p.max * 0.5 && p.thread && (!foes.length || rnd() < 0.5)) g.queueAction('repair');
      else if (scary && rnd() < dodge) g.queueAction('dodge');
      else if (train) keys.add(g.train.y > 580 ? 'up' : 'down');
      else if (p.meter >= 100 && foes.filter((e) => Math.abs(e.x - p.x) < 200).length) g.queueAction('spin');
      else if (g.holding) g.queueAction('punch');
      else {
        const things = g.props.filter((o) => o.hp > 0 && (o.type === 'cage' || o.type === 'machine' || o.type === 'box' ? !foes.length && g.wave === 2 || (o.type === 'cage' && !foes.length) : !foes.length && Math.abs(o.x - p.x) < 260));
        const near = (l) => l.sort((a, b) => Math.abs(a.x - p.x) + Math.abs(a.y - p.y) - Math.abs(b.x - p.x) - Math.abs(b.y - p.y))[0];
        const must = things.filter((o) => o.type !== 'box');
        const aim = near(foes) || near(must) || things[0];
        if (!aim) keys.add('right');
        else {
          const dx = aim.x - p.x, dy = aim.y - p.y;
          if (Math.abs(dy) > 16) keys.add(dy > 0 ? 'down' : 'up');
          if (Math.abs(dx) > 88) keys.add(dx > 0 ? 'right' : 'left');
          else if (dx * p.face < 0) keys.add(dx > 0 ? 'right' : 'left');
          if (Math.abs(dx) < 128 && Math.abs(dy) < 50) g.queueAction(rnd() < 0.12 && !aim.type.match(/box|cage|machine/) ? 'grab' : rnd() < 0.3 || aim.tin ? 'kick' : 'punch');
        }
      }
    }
    if (over === 'box') { out.won = true; break; }
    if (over === 'knocked') { out.knocks++; wave = g.wave; if (out.knocks >= 12) break; start(); }
    g.step(1 / 60, keys);
    out.gold ||= g.gold;
  }
  out.buttons = g.buttons; out.hp = Math.round((g.p.hp / g.p.max) * 100);
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const plays = Number(process.argv[2] || 12), first = Number(process.argv[3] || 1), last = Number(process.argv[4] || 36);
  const up = {};
  let purse = 0;
  for (let n = 1; n <= last; n++) {
    const runs = Array.from({ length: n < first ? 1 : plays }, (_, i) => playLevel(n, { seed: i + 1, up }));
    const avg = (f) => runs.reduce((a, r) => a + f(r), 0) / runs.length;
    const bought = JSON.stringify(up);
    purse += avg((r) => r.buttons) * (1 + 0.15 * (up.lucky || 0)) + 30;
    // Buys whatever is cheapest, paws and stuffing first.
    for (let more = true; more;) {
      more = false;
      const next = Object.entries(FO.upgrades).map(([k, u]) => [k, u.costs[up[k] || 0]]).filter(([, c]) => c && c <= purse).sort((a, b) => a[1] - b[1])[0];
      if (next) { purse -= next[1]; up[next[0]] = (up[next[0]] || 0) + 1; more = true; }
    }
    // The same level for a child who has just started: half as quick, hardly ever rolls out of the way.
    const young = n < first ? [] : Array.from({ length: plays }, (_, i) => playLevel(n, { seed: i + 101, up: JSON.parse(bought), dodge: 0.08, slow: 26 }));
    if (n >= first) console.log(`${String(n).padStart(2)} ${FO.levels[n - 1].name.padEnd(28)} won ${runs.filter((r) => r.won).length}/${runs.length}  knocks ${avg((r) => r.knocks).toFixed(1)}  ${Math.round(avg((r) => r.seconds))}s  left ${Math.round(avg((r) => r.hp))}%  gold ${runs.filter((r) => r.gold).length}  buttons ${Math.round(avg((r) => r.buttons))} | beginner won ${young.filter((r) => r.won).length} knocks ${(young.reduce((a, r) => a + r.knocks, 0) / plays).toFixed(1)} ${Math.round(young.reduce((a, r) => a + r.seconds, 0) / plays)}s | ${bought.replace(/[{}"]/g, '')}`);
  }
}

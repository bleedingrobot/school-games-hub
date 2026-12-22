#!/usr/bin/env node
/**
 * Three pretend pupils play every tray of Bite's Sweet Road in the real page, with its clock stepped by hand, to check every
 * tray can be cleared and how many goes it takes. Run after changing js/19-road.js, 09-bots.js, 02-tuning.js or the bites:
 *   node scripts/bite-tray.mjs && node scripts/bite-play.mjs [goes each, 3] [first tray] [last tray]
 * It ends with an error if a slow player can't clear a tray in 5 goes, or a tray is over in a flash.
 */
import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  ({ chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'));
}
const PUBLIC = join(dirname(fileURLToPath(import.meta.url)), '../public');
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css' };
const GOES = Number(process.argv[2] || 3);
const FROM = Number(process.argv[3] || 1);
const TO = Number(process.argv[4] || 20);

const server = createServer((req, res) => {
  const path = join(PUBLIC, req.url.split('?')[0]);
  if (!existsSync(path)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': TYPES[path.split('.').pop()] || 'application/octet-stream' });
  res.end(readFileSync(path));
});
await new Promise((ok) => server.listen(0, ok));
const browser = await chromium.launch();

/** One go at a tray in the page: who = how quick and careful the pupil is. */
function go({ tray, who, misses }) {
  const B = window.__bite;
  B.road.stars = Object.fromEntries(Array.from({ length: tray }, (_, i) => [i, [1, 0, 0]]));
  B.road.misses = misses ? { [tray]: misses } : {};
  B.play('road', tray);
  B.halt(true);
  const goal = B.ROAD[tray].goal[0];
  const wants = [goal, B.ROAD[tray].bonus[0]];
  let clearAt = null;
  let deaths = 0;
  let wasAlive = true;
  const start = B.timeLeft();
  let aim = 0;
  let thinkT = 0;
  for (let i = 0; i < 60 * 320 && B.state() !== 'won' && B.state() !== 'over'; i++) {
    const p = B.player();
    if (p && p.alive && !p.ai) p.ai = Object.assign(B.newAI(), { react: who.react, aggro: who.aggro, fear: who.fear });
    if (p && p.alive && p.ai) {
      thinkT -= 1 / 60;
      const r = B.run().road;
      const want = r && r.clear ? wants[1] : wants[0];
      if (thinkT <= 0) {
        thinkT = who.react + 0.25;
        // what the tray asks for, when it is near: a pupil reads the goal
        aim = null;
        let best = 1100;
        const near = (o, bonus = 0) => {
          const d = Math.hypot(o.x - p.x, o.y - p.y) - bonus;
          if (d < best) { best = d; aim = o; }
        };
        if (want === 'pickup') for (const f of B.foods()) if (f.kind) near(f);
        if (['hedge', 'piranha', 'cake'].includes(want)) {
          const kind = want === 'hedge' ? 'hedgehog' : want;
          for (const o of B.blobs()) if (o.alive && o.kind === kind) near(o);
          // the cherry sits on the back of a cake
          if (aim && kind === 'cake') aim = { x: aim.x - Math.cos(aim.face) * aim.Rs, y: aim.y - Math.sin(aim.face) * aim.Rs, alive: true };
        }
        if (want === 'tongue' && Math.random() < who.skill) {
          for (const o of B.blobs()) if (o !== p && o.alive && o.mass < p.mass * 0.8) near(o);
          if (aim && best < 260 + p.Rs) B.lick();
          aim = null;
        }
      }
      if (aim && aim.alive !== false && p.ai.mode !== 'flee') {
        p.ai.mode = 'food';
        p.ai.food = aim;
        p.ai.think = 0.2;
      }
    }
    if (p) {
      if (wasAlive && !p.alive) deaths++;
      wasAlive = p.alive;
    }
    if (B.rushReady() && Math.random() < who.maths / 600) B.rush();
    B.update(1 / 60);
    const r = B.run().road;
    if (r && r.clear && clearAt === null) clearAt = start - B.timeLeft();
  }
  const r = B.run().road;
  const out = { clear: !!(r && r.clear), at: clearAt, bonus: !!(r && r.clear && r.bonus >= r.tray.bonus[1]), deaths, got: r && r.goal, state: B.state() };
  B.toMenu();
  return out;
}

const PUPILS = {
  learner: { react: 0.8, aggro: 0.6, fear: 0.6, skill: 0.35, maths: 0.3 },
  steady: { react: 0.45, aggro: 0.9, fear: 0.9, skill: 0.6, maths: 0.6 },
  keen: { react: 0.2, aggro: 1.2, fear: 1.1, skill: 0.9, maths: 1 },
};
const trays = Array.from({ length: TO - FROM + 1 }, (_, i) => FROM - 1 + i);
const bad = [];
async function worker() {
  const page = await browser.newPage({ viewport: { width: 1000, height: 640 } });
  page.on('pageerror', (e) => bad.push(`page error: ${e.message}`));
  await page.goto(`http://localhost:${server.address().port}/bite/index.html?debug`);
  await page.waitForFunction(() => window.__bite);
  for (let tray = trays.shift(); tray !== undefined; tray = trays.shift()) {
    const cells = [];
    for (const [name, who] of Object.entries(PUPILS)) {
      const goes = [];
      const at = [];
      let bonus = 0;
      let deaths = 0;
      let got = 0;
      for (let k = 0; k < GOES; k++) {
        let misses = 0;
        for (; misses < 6; misses++) {
          const r = await page.evaluate(go, { tray, who, misses });
          deaths += r.deaths;
          got = Math.max(got, r.got || 0);
          if (r.clear) {
            at.push(r.at);
            bonus += r.bonus ? 1 : 0;
            break;
          }
        }
        goes.push(misses + 1);
      }
      const mean = at.reduce((a, b) => a + b, 0) / (at.length || 1);
      if (Math.max(...goes) > 5) bad.push(`tray ${tray + 1}: ${name} needed more than 5 goes (best ${got})`);
      if (mean < 8) bad.push(`tray ${tray + 1}: ${name} cleared it in ${mean.toFixed(0)} s`);
      cells.push(`${name} goes ${goes.join(',')} at ${mean.toFixed(0)}s bonus ${bonus}/${GOES} deaths ${deaths}`);
    }
    console.log(`${tray + 1}: ${cells.join(' | ')}`);
  }
  await page.close();
}
const t0 = Date.now();
await Promise.all(Array.from({ length: Math.min(4, trays.length) }, worker));
console.log(`${((Date.now() - t0) / 1000).toFixed(0)} s`);
for (const b of new Set(bad)) console.log(`PROBLEM ${b}`);
await browser.close();
server.close();
process.exit(bad.length ? 1 : 0);

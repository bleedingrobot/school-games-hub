#!/usr/bin/env node
/**
 * Plays Slime Tamer in a real browser, through its own screens: the gate list, tapping to walk, golden chests, battles
 * with Wobble Power, making friends, the stairs, every guardian and the story pages. Every maths moment says yes (the
 * game is opened on its own, with no hub around it). Fails on a page error, a floor it can't finish or a stuck team.
 *
 *   node scripts/slime-tamer.mjs                              build the game first
 *   SAVES=/tmp/slime node scripts/slime-playthrough.mjs 1     a save for the start of each gate
 *   NODE_PATH=$(npm root -g) node scripts/slime-bot.mjs /tmp/slime [gates=1,2,3] [shots folder]
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join } from 'node:path';
import { GATES } from '../src/games/slime/tamer/js/rules.js';
import { lastStep } from '../src/games/slime/tamer/js/road.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const [saves, gates = GATES.map((g) => g.id).join(','), shots] = process.argv.slice(2);
const ROOT = new URL('../public', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const MINUTES_A_GATE = 6;

const server = createServer((q, r) => {
  const p = join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!existsSync(p)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'Content-Type': TYPES[extname(p)] ?? 'application/octet-stream' });
  createReadStream(p).pipe(r);
}).listen(0);
const url = `http://localhost:${server.address().port}/slime/index.html`;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

/** One go at whatever is on the screen. Runs in the page. */
function step() {
  const G = window.GAME, bot = (window.bot ??= { fought: 0, at: '', asked: null, tries: 0 });
  const click = (sel) => { const b = document.querySelector(sel); if (b && !b.disabled) { b.click(); return true; } return false; };
  if (click('.askwrap .gold') || click('.askwrap .primary') || click('.askwrap .btn')) return 'card';
  if (click('.book .bfoot .primary')) return 'book';
  if (click('.theend .btn')) return 'end';
  const s = G.state;
  if (G.mode === 'title') { click('.tfoot .primary'); return 'title'; }
  if (G.mode === 'town') {
    const next = G.road.level + 1;
    if (!document.querySelector('.panelwrap')) { document.querySelector('.b-gate').click(); return 'gates'; }
    for (const b of document.querySelectorAll('.panel [data-gate][data-floor]')) {
      const floor = Number(b.dataset.floor), id = Number(b.dataset.gate);
      if (G.step.stepOf(id, floor) === next && !b.disabled) { bot.tries++; b.click(); return 'enter'; }
    }
    return 'no way in';
  }
  if (G.mode === 'dungeon') {
    const d = G.dungeon, P = d.P, at = `${G.cur.gate}-${G.cur.floor}-${G.cur.visit}`;
    if (!d.active) return 'waiting';
    if (bot.at !== at) { bot.at = at; bot.fought = 0; }
    const near = (list) => list.slice().sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0];
    const chest = near(d.chests.filter((c) => !c.open)), wild = near(d.wilds);
    const goal = chest ? [chest.x, chest.z] : wild && bot.fought < 3 ? [wild.x, wild.z] : d.stairsPos ?? [d.boss.x, d.boss.z + 1.6];
    if (!d.goTo(goal[0], goal[1])) d.goTo(goal[0], goal[1] + 1);
    for (let i = 0; i < 12 && G.mode === 'dungeon' && d.active && !document.querySelector('.askwrap'); i++) d.update(0.05, performance.now() / 1000);
    return 'walk';
  }
  if (G.mode === 'battle') {
    if (document.querySelector('#battle .cmd.busy')) return 'busy';
    const b = G.bview.b;
    if (click('#battle .result .gold')) { bot.rescued = (bot.rescued ?? 0) + 1; return 'rescue'; }
    if (click('#battle .result .big')) { bot.fought++; return 'result'; }
    if (click('#battle .cmd.list .gold')) return 'treat';
    if (document.querySelector('#battle .cmd.list')) return click('#battle .cmd.list .btn.wide:not(:disabled)') ? 'ask' : (click('#battle .cmd.list .ghost'), 'back');
    if (click('#battle .cmd.main .gold')) return 'power';
    if (!b.boss && bot.asked !== b && G.B.alive(b.enemies).some((u) => !s.owned[u.sid])) { bot.asked = b; click('.c-scout'); return 'friends'; }
    click('.c-fight');
    return 'fight';
  }
  return G.mode;
}

async function playGate(id) {
  const from = id === 1 ? 0 : lastStep(id - 1), to = lastStep(id), errors = [], seen = {};
  const context = await browser.newContext({ viewport: { width: 480, height: 270 } });
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(String(e.stack ?? e)));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) errors.push(m.text()); });
  await page.addInitScript((text) => { if (!localStorage.getItem('slime.save')) localStorage.setItem('slime.save', text); }, readFileSync(join(saves, `gate${id}.json`), 'utf8'));
  await page.goto(`${url}?debug&level=${from}`);
  await page.waitForFunction(() => window.GAME?.mode === 'title');
  await page.evaluate(() => { window.GAME.bview.fast = true; });
  const start = Date.now();
  let state = null, last = '', lastAt = Date.now();
  while (Date.now() - start < MINUTES_A_GATE * 60_000) {
    const did = await page.evaluate(step);
    seen[did] = (seen[did] ?? 0) + 1;
    state = await page.evaluate(() => { const G = window.GAME, s = G.state; return { mode: G.mode, level: G.road.level, floor: G.cur?.floor, battles: s?.battles ?? 0, won: s?.won ?? 0, friends: s ? Object.keys(s.owned).length : 0, tries: window.bot.tries, x: G.dungeon?.P.x | 0, z: G.dungeon?.P.z | 0, cards: !!document.querySelector('.askwrap, .book, .theend') }; });
    if (state.level >= to && state.mode === 'town' && !state.cards) break;
    const now = JSON.stringify([state, did]);
    if (now !== last) { last = now; lastAt = Date.now(); } else if (Date.now() - lastAt > 30_000) { errors.push(`stuck: ${now}`); break; }
    if (errors.length) break;
    await page.waitForTimeout(did === 'walk' ? 5 : 40);
  }
  if (shots) await page.screenshot({ path: join(shots, `gate${id}.png`) });
  const ok = !errors.length && state.level >= to;
  console.log(`gate ${id}: ${ok ? 'done' : 'NOT DONE'} in ${Math.round((Date.now() - start) / 1000)} s, floors ${from + 1}-${state.level}, trips ${state.tries}, battles ${state.battles}, friends ${state.friends}`, JSON.stringify(seen));
  for (const e of errors) console.log('  ', e);
  await context.close();
  return ok;
}

let good = true;
for (const id of gates.split(',').map(Number)) good = (await playGate(id)) && good;
await browser.close();
server.close();
process.exit(good ? 0 : 1);

#!/usr/bin/env node
/**
 * Pretend pupils play Barrelwing (public/barrelwing, so build first: node scripts/barrelwing-engine.mjs).
 *
 *   node scripts/barrelwing-play.mjs                 every stage, a few brawls and sprints, by a quick, an ordinary and a slow pupil
 *   node scripts/barrelwing-play.mjs --stages=5,9 --who=slow --log
 *
 * They only press keys, as a pupil does: they see where things are, and never move anybody, win powers or skip a gate. The
 * game's clock is run by hand with nothing drawn, so a stage takes seconds. Prints TOO HARD and exits 1 when a stage isn't
 * cleared, or takes the ordinary pupil more than two goes past a game over (the slow one four). Adapted from the original's scripts/validate-routes.ts (MIT, lukifer23).
 */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cpus } from 'node:os';

const { chromium } = createRequire('/')('playwright');
const OUT = join(dirname(fileURLToPath(import.meta.url)), '../public/barrelwing');
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')).map(([k, v]) => [k, v ?? true]));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
/** How many frames pass between looks (a slow pupil sees things late), and the most game overs allowed. */
const PUPILS = { quick: { look: 3, overs: 1 }, ordinary: { look: 7, overs: 2 }, slow: { look: 12, overs: 4 } };

const server = createServer((q, r) => {
  const p = join(OUT, decodeURIComponent(q.url.split('?')[0]));
  if (!p.startsWith(OUT) || !existsSync(p)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': TYPES[extname(p)] ?? 'text/plain' }); r.end(readFileSync(p));
}).listen(0);
await new Promise((done) => server.on('listening', done));
const url = `http://localhost:${server.address().port}/index.html?debug`;
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });

/** Runs in the page: the clock by hand, and the players. */
function install() {
  const { game, Shell, SaveManager, alone } = window.__bw;
  game.loop.stop();
  let now = performance.now();
  const frame = () => { now += 1000 / 60; game.headlessStep(now, 1000 / 60); };
  const held = new Set();
  const press = (code, down) => {
    if (down === held.has(code)) return;
    if (down) held.add(code); else held.delete(code);
    window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, key: code }));
  };
  const letGo = () => { for (const code of [...held]) press(code, false); };
  const click = (what) => { const b = document.querySelector(`[data-do="${what}"]`); b?.click(); return !!b; };
  const F = { minFlapGapMs: 150, forwardSpeed: 128, maxRise: -250, flapImpulse: -214, gravity: 620, maxFall: 420 };

  const see = (scene) => {
    const p = scene.player, ts = scene.level.tile;
    const kids = (g) => [...g.children];
    const gems = kids(scene.gems).filter((g) => g.active && !g.getData('wind'));
    const zone = scene.flightZones.find((z) => z.active);
    const gate = zone?.gates.find((g) => g.rectTop.right + 6 > p.body.left);
    const flag = kids(scene.checkpoints).find((c) => !c.getData('active') && c.x >= p.x - 25 && c.x < p.x + 100 && Math.abs(c.getData('y') - p.y) < 150);
    return {
      ts, nextSwitch: scene.switches.filter((s) => !s.used && s.sprite.x > p.x - 150 && s.sprite.x < p.x + 105).map((s) => ({ x: s.sprite.x, y: s.sprite.y }))[0] ?? null,
      flagAhead: flag ? { x: flag.x, y: flag.getData('y') } : null, blockedSide: p.body.blocked.right || p.body.blocked.left,
      x: p.x, y: p.y, vy: p.body.velocity.y, mode: p.mode, grounded: p.grounded, flaps: p.flapCharges, dashReady: p.dashReady, time: p.now, lastFlap: p.lastFlapAt,
      nearbyEnemy: kids(scene.enemies).some((e) => e.active && !e.defeated && Math.abs(e.y - p.y) < 42 && Math.abs(e.x - p.x) < 70),
      zone: zone ? { top: zone.bounds.top, bottom: zone.bounds.bottom, right: zone.bounds.right } : null,
      gates: zone?.gates.filter((g) => g.rectTop.right >= p.body.left && g.rectTop.left < p.x + 220).map((g) => ({ x: g.rectTop.centerX, center: g.gap, size: g.size, amplitude: g.amp, speed: g.speed, phase: g.phase })) ?? [],
      gate: gate ? { x: gate.rectTop.centerX, top: gate.rectTop.bottom, bottom: gate.rectBottom.top } : null,
      groundGem: gems[0] ? { x: gems[0].x, y: gems[0].y } : null,
      nextGem: gems.filter((g) => g.x >= p.x - 12).sort((a, b) => a.x - b.x).map((g) => ({ x: g.x, y: g.y }))[0] ?? null,
      boss: scene.boss && scene.boss.bossActive ? { x: scene.boss.body.center.x, state: scene.boss.bossState, engaged: scene.boss.engaged } : null,
    };
  };

  /** Tries short runs of flaps through the gaps it can see, and says whether to flap now. */
  const flapNow = (s, target) => {
    if (!s.zone || s.time - s.lastFlap <= F.minFlapGapMs) return false;
    const { top, bottom } = s.zone;
    const path = Array.from({ length: 80 }, (_, i) => {
      const t = (i + 1) / 60, x = s.x + F.forwardSpeed * t, g = s.gates.find((o) => o.x + 20 > x);
      if (!g) return { goal: target, crossing: false, min: top, max: bottom };
      const half = g.size / 2;
      const c = Math.max(top + half + 4, Math.min(bottom - half - 4, g.center + Math.sin((s.time / 1000 + t) * g.speed + g.phase) * g.amplitude));
      return { goal: c + 12, crossing: Math.abs(g.x - x) < 20, min: c - half + 26, max: c + half - 3 };
    });
    let best = Infinity, first = false;
    const visit = (step, y, vy, cost, tapFirst) => {
      if (cost >= best) return;
      if (step === 8) { best = cost; first = tapFirst; return; }
      for (const tap of [false, true]) {
        let h = y, v = tap ? Math.max(F.maxRise, vy + F.flapImpulse) : vy, next = cost + (tap ? 6 : 0);
        for (let f = 1; f <= 10; f++) {
          const o = path[step * 10 + f - 1];
          v = Math.min(F.maxFall, v + F.gravity / 60); h += v / 60;
          if (h < top + 24) { h = top + 24; v = Math.max(0, v); }
          if (h > bottom - 4) { h = bottom - 4; v = Math.min(0, v); }
          next += (h - o.goal) ** 2 * 0.001;
          if (o.crossing) { const miss = Math.max(0, o.min - h, h - o.max); next += miss * miss * 3; }
        }
        visit(step + 1, h, v, next, step === 0 ? tap : tapFirst);
      }
    };
    visit(0, s.y, s.vy, 0, false);
    return first;
  };

  /** One stage, from its card to its results. */
  const stage = (id, { look, gems = false, character = 'pip', help = false, minutes = 12, log = false }) => {
    letGo();
    SaveManager.get().couriers = ['pip', 'fenn', 'mallow', 'reed', 'clover'];
    SaveManager.selectCharacter(character);
    SaveManager.saveRun(null);
    alone.answer = help;
    Shell.startStage(id);
    const scene = game.scene.getScene('Game');
    for (let i = 0; i < 20 && !(scene.scene.isActive() && scene.level?.id === id && scene.player?.active); i++) frame();
    const level = scene.level, ts = level.tile;
    const exit = level.objects.find((o) => o.t === 'exit'), exitX = (exit.x + 0.5) * ts;
    const solid = level.terrain.filter((t) => !t.decor);
    const floorGates = level.objects.filter((o) => o.t === 'gate' && solid.some((t) => t.x <= o.x && t.x + t.w >= o.x && t.y >= o.y + o.h && t.y - (o.y + o.h) <= 1.4));
    const levers = new Set(level.objects.filter((o) => o.t === 'switch' && floorGates.some((g) => g.id === o.id)).map((o) => (o.x + 0.5) * ts));
    const ladders = level.objects.filter((o) => o.t === 'ladder').sort((a, b) => b.y - a.y);
    const vertical = ladders.length > 3;
    const climbed = new Set(), passedFlags = new Set();
    let overs = 0, frames = 0, jumpAt = -9999, jumpUntil = 0, dashUntil = 0, wasDown = false, step, stuck = 0, far = 0, high = 1e9;
    const notes = [];
    const spots = [], fell = [];
    let down0 = false, lastDeaths = 0, lastDamage = 0;
    while (frames < minutes * 3600 && !scene.levelDone) {
      if (Shell.up) { // out of lives: the free way on
        overs++; letGo(); frame(); if (overs > 12) break;
        if (!click(help && document.querySelector('[data-do=yes]') ? 'yes' : 'on')) break;
        for (let i = 0; i < 5; i++) frame();
        climbed.clear(); passedFlags.clear(); step = undefined;
      }
      frame(); frames++;
      const p = scene.player;
      if (p.y > scene.killY && !down0) fell.push(p.x);
      down0 = p.dead || scene.respawning;
      if (scene.deaths > lastDeaths || scene.damageTaken > lastDamage) { spots.push(`${Math.round(p.x / ts)},${Math.round(p.y / ts)}${scene.deaths > lastDeaths ? '!' : ''}`); lastDeaths = scene.deaths; lastDamage = scene.damageTaken; }
      const t = p.now;
      if (t >= jumpUntil) press('Space', false);
      if (t >= dashUntil) press('KeyJ', false);
      const down = p.dead || scene.respawning;
      if (down) { if (!wasDown) { letGo(); step = undefined; climbed.clear(); passedFlags.clear(); jumpUntil = 0; dashUntil = 0; far = 0; high = 1e9; } wasDown = true; stuck = 0; continue; }
      wasDown = false;
      if (frames % (p.mode === 'flight' ? Math.min(3, look) : look)) continue;
      const s = see(scene);
      if (s.x > far + 20 || s.y < high - 20) { far = Math.max(far, s.x); high = Math.min(high, s.y); stuck = 0; }
      stuck += look;
      if (log && frames % 120 < look) notes.push(`${Math.round(frames / 60)}s ${Math.round(s.x / ts)},${Math.round(s.y / ts)} ${s.mode} ${p.hearts}h ${scene.lives}l ${s.boss?.engaged ? `boss ${scene.boss.hp} ${s.boss.state}` : ''}`);
      ladders.forEach((l, i) => { if (s.grounded && s.y > l.y * ts + 26) climbed.delete(i); if (s.y <= l.y * ts + 6) climbed.add(i); });
      const ladder = vertical ? ladders.find((_, i) => !climbed.has(i)) : undefined;
      let targetX = ladder ? (ladder.x + 0.5) * ts : exitX;
      const ahead = s.flagAhead;
      if (ahead && s.grounded && s.y < ahead.y - 26 && Math.abs(s.x - ahead.x) < 30) passedFlags.add(ahead.x);
      const flag = !vertical && s.mode !== 'flight' && ahead && !passedFlags.has(ahead.x) ? ahead : null;
      if (flag) targetX = flag.x;
      const lever = !vertical && s.mode !== 'flight' && s.nextSwitch && levers.has(s.nextSwitch.x) ? s.nextSwitch : null;
      if (lever) targetX = lever.x;
      const gem = gems && !vertical && !lever && s.mode === 'normal' && stuck < 1500 ? s.groundGem : null;
      if (step && (!gem || gem.x !== step.gemX || (s.grounded && s.y <= step.y + 5))) step = undefined;
      if (gem && !step && s.grounded && s.y - gem.y > 110) {
        const shelves = solid.map((r) => ({ x: Math.max((r.x + 0.5) * ts, Math.min((r.x + r.w - 0.5) * ts, gem.x)), y: r.y * ts, gemX: gem.x }))
          .filter((r) => r.y < s.y - 18 && r.y >= s.y - 98 && r.y >= gem.y && Math.abs(r.x - gem.x) < 320 && Math.abs(r.x - s.x) < 340);
        const cost = (a) => Math.abs(a.x - s.x) + Math.abs(a.x - gem.x) + a.y;
        step = shelves.sort((a, b) => cost(a) - cost(b))[0];
      }
      const aim = step ?? gem, aiming = aim && Math.abs(aim.x - s.x) < 125;
      if (aim) targetX = aim.x;
      const fighting = s.boss && (s.boss.engaged || Math.abs(s.boss.x - s.x) < 230);
      if (fighting) targetX = s.boss.state === 'vulnerable' ? s.boss.x : s.boss.x + (s.x < s.boss.x ? -90 : 90);
      const close = Math.abs(targetX - s.x) < (ladder ? 15 : 10);
      press('ArrowLeft', !close && targetX < s.x);
      press('ArrowRight', !close && targetX > s.x);
      press('ArrowUp', s.mode === 'climb' || (!!ladder && close && s.mode !== 'flight'));
      press('ArrowDown', (!!lever && close && s.y < lever.y - 12) || (!!aiming && !step && close && s.grounded && s.y < aim.y - 12));
      if (s.mode === 'flight' && s.zone) {
        let y = s.gate ? (s.gate.top + s.gate.bottom) / 2 + 12 : s.zone.top + (s.zone.bottom - s.zone.top) * 0.45;
        if (gems && s.nextGem && s.nextGem.x - s.x < 95) {
          y = s.nextGem.y + 12;
          if (s.gate && s.gate.x - s.x < 38 && s.gate.x <= s.nextGem.x + 18) y = Math.max(s.gate.top + 26, Math.min(s.gate.bottom - 3, y));
        }
        if (!s.gate) {
          const land = solid.filter((r) => r.x * ts <= s.zone.right + 64 && (r.x + r.w) * ts > s.zone.right + 16 && r.y * ts >= s.zone.top && r.y * ts <= s.zone.bottom).sort((a, b) => a.y - b.y)[0];
          if (land) y = land.y * ts - 30;
        }
        y = Math.max(s.zone.top + 28, Math.min(s.zone.bottom - 12, y));
        if (t - jumpAt > F.minFlapGapMs && flapNow(s, y)) { jumpAt = t; jumpUntil = t + 50; }
      } else if (s.mode !== 'climb') {
        const nearExit = !ladder && !fighting && Math.abs(exitX - s.x) < 48 && Math.abs(s.y - exit.y * ts) < 24;
        const canJump = s.grounded || (s.flaps > 0 && s.vy > -60);
        const dir = Math.sign(targetX - s.x);
        const on = solid.find((r) => s.x >= r.x * ts - 2 && s.x <= (r.x + r.w) * ts + 2 && Math.abs(r.y * ts - s.y) < 5);
        const edge = on ? (dir > 0 ? (on.x + on.w) * ts - s.x : s.x - on.x * ts) : 0;
        // Fallen here twice before: run up to the edge and jump there, as anyone would.
        const careful = fell.filter((x) => Math.abs(x - s.x) < 260).length > 1;
        const wants = (!flag || !!lever || s.y > flag.y + 12 || fighting) && (!close || fighting || !!lever || s.blockedSide)
          && (!(vertical || careful) || !s.grounded || edge < 30 || s.blockedSide || s.nearbyEnemy || fighting);
        const go = lever && s.y < lever.y + 5 ? false : aiming && !fighting ? s.y > aim.y + (step ? 4 : 20) || (!close && s.y > aim.y - 16 && !s.grounded) : wants;
        if (go && !nearExit && canJump && t - jumpAt > 360) { jumpAt = t; jumpUntil = t + 270; }
        const crossing = vertical && !close && !s.grounded && Math.abs(targetX - s.x) > 100 && s.vy > -100
          && !solid.some((r) => s.x >= r.x * ts && s.x <= (r.x + r.w) * ts && r.y * ts >= s.y - 4 && r.y * ts < s.y + 76);
        if (s.dashReady && (crossing || s.nearbyEnemy || (fighting && s.boss.state === 'vulnerable'))) dashUntil = t + 60;
      }
      press('Space', s.mode !== 'climb' && t < jumpUntil);
      press('KeyJ', t < dashUntil);
      if (stuck > 60 * 60 && !fighting) { notes.push(`stuck at ${Math.round(s.x / ts)},${Math.round(s.y / ts)}`); break; }
    }
    letGo();
    const out = { id, name: level.name, done: scene.levelDone, seconds: Math.round(scene.elapsedMs / 1000), overs, deaths: scene.deaths, hits: scene.damageTaken, gems: scene.gemsCollected.filter(Boolean).length, score: scene.score, acorns: scene.coinsCollected, thresholds: level.thresholds, par: level.parTime, spots: spots.join(' '), notes };
    for (let i = 0; i < 150; i++) frame();
    if (out.done && !click('no')) out.notes.push('no results card');
    out.after = document.querySelector('#shell h2')?.textContent;
    out.rating = SaveManager.get().levels[id].rating;
    Shell.home();
    for (let i = 0; i < 5; i++) frame();
    return out;
  };

  /** A Sky Sprint: keeps to the middle of the next gap, and hops the spikes. */
  const sprint = (sprintClass, { look, help = false }) => {
    letGo(); alone.answer = help;
    Shell.startSprint(sprintClass);
    const scene = game.scene.getScene('SkySprint');
    for (let i = 0; i < 5; i++) frame();
    press('Space', true); frame(); press('Space', false);
    let n = 0;
    while (n++ < 5 * 3600 && scene.state !== 'over') {
      if (Shell.up) { frame(); if (!click(help ? 'yes' : 'no')) break; }
      const run = scene.run;
      if (run && n % look === 0) {
        const g = run.gates.find((o) => o.x - run.distance > 80);
        const spikes = run.gates.some((o) => o.spikes && !o.spikeHit && o.x + 96 - 112 - run.distance > -30 && o.x + 96 - 112 - run.distance < 60);
        const goal = Math.min(g ? g.gapY + 14 : 150, spikes ? 185 : 226);
        press('Space', run.y > goal);
      }
      frame();
    }
    letGo();
    const out = { sprint: sprintClass, score: scene.score, metres: Math.floor(scene.distance / 10), seconds: Math.round(n / 60) };
    for (let i = 0; i < 60; i++) frame();
    click('no'); out.after = document.querySelector('#shell h2')?.textContent;
    Shell.home(); for (let i = 0; i < 5; i++) frame();
    return out;
  };

  /** A Barrel Brawl: walks up and hits, and jumps back when knocked off. */
  const brawl = (options, { look, help = false }) => {
    letGo(); alone.answer = help;
    Shell.startBrawl(options);
    const scene = game.scene.getScene('Brawl');
    for (let i = 0; i < 5; i++) frame();
    let n = 0, hops = 0;
    while (n++ < 5 * 3600 && !scene.ended) {
      frame();
      if (n % look) continue;
      const a = scene.human, b = scene.cpu, base = scene.plates[0].sprite;
      const l = base.x - base.width / 2 + 12, r = base.x + base.width / 2 - 12;
      const off = a.x < l || a.x > r || a.y > scene.floor + 15;
      const goal = off ? scene.W / 2 : b.x < l ? l + 10 : b.x > r ? r - 10 : b.x + (a.x < b.x ? -26 : 26);
      press('ArrowLeft', goal < a.x - 6); press('ArrowRight', goal > a.x + 6);
      press('Space', false); press('KeyJ', false); press('ArrowUp', false);
      if (off && a.y > scene.floor + 70 && a.canLift) { press('ArrowUp', true); press('KeyJ', true); }
      else if ((off && a.body.velocity.y > 0) || (b.y < a.y - 40 && hops++ % 3 === 0)) press('Space', true);
      press('KeyK', !off && Math.abs(b.x - a.x) < 62 && Math.abs(b.y - a.y) < 45 && n % (look * 2) < look);
    }
    letGo();
    const out = { brawl: `${options.difficulty} ${options.cpu} ${options.arena} ${options.rules}`, us: scene.knockedOut, them: scene.cpuKOs, seconds: Math.round(scene.elapsedMs / 1000), done: scene.ended };
    for (let i = 0; i < 80; i++) frame();
    click('no'); out.after = document.querySelector('#shell h2')?.textContent;
    Shell.home(); for (let i = 0; i < 5; i++) frame();
    return out;
  };
  window.__play = { stage, sprint, brawl };
}

const ids = args.stages ? String(args.stages).split(',').map(Number) : [1, 2, 3, 19, 4, 5, 6, 20, 7, 8, 21, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
const who = args.who ? String(args.who).split(',') : Object.keys(PUPILS);
const jobs = who.flatMap((name) => ids.map((id) => ({ name, id })));
if (!args.stages || args.extras) {
  for (const name of who) {
    for (const c of ['classic', 'gale']) jobs.push({ name, sprint: c });
    for (const [i, difficulty] of ['easy', 'normal', 'hard'].entries()) jobs.push({ name, brawl: { player: 'pip', cpu: ['fenn', 'mallow', 'reed'][i], difficulty, arena: ['forest', 'factory', 'storm'][i], rules: i === 1 ? 'timed' : 'stock' } });
  }
}
let bad = 0;
async function worker() {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 640 } })).newPage();
  page.on('pageerror', (e) => { bad++; console.log('ERROR', e.stack?.slice(0, 600)); });
  await page.goto(url);
  await page.waitForFunction(() => window.__bw && !document.getElementById('shell').hidden, null, { timeout: 60000 });
  await page.evaluate(install);
  for (let job; (job = jobs.shift());) {
    const o = { look: PUPILS[job.name].look, gems: args.gems === true, help: args.help === true, character: args.character ?? 'pip', log: args.log === true };
    const r = await page.evaluate(([j, opts]) => (j.sprint ? window.__play.sprint(j.sprint, opts) : j.brawl ? window.__play.brawl(j.brawl, opts) : window.__play.stage(j.id, opts)), [job, o]);
    const hard = job.id && (!r.done || r.overs > PUPILS[job.name].overs);
    if (hard) bad++;
    const { notes, ...rest } = r;
    console.log(`${hard ? 'TOO HARD ' : ''}${job.name} ${JSON.stringify(rest)}`);
    if (args.log || hard) for (const line of (notes ?? []).slice(-40)) console.log('   ', line);
  }
}
await Promise.all(Array.from({ length: Math.min(jobs.length, Math.max(1, cpus().length - 1)) }, worker));
await browser.close();
server.close();
console.log(bad ? `${bad} to look at` : 'All played through.');
process.exit(bad ? 1 : 0);

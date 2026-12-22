/**
 * Plays Carrot Heist in real browsers with an autopilot at the controls (the computer rabbit's own brain, choosing from what the
 * page shows), to check every garden can be finished on the real screen. Start the preview first (preview/heist/main.tsx), then:
 *
 *   node scripts/heist-play.mjs 1-30                 each garden with the computer's rabbit (0: Midnight Raid)
 *   node scripts/heist-play.mjs duo 1,8,16 [off]     two browsers through the rooms (the second on slow wifi, port 8788)
 *
 * With `off`, the second browser's wifi is cut for six seconds half way. SHOTS=<folder> keeps a picture every few seconds.
 * SIZE=1366x640 sets the window. PORT is the preview's port (5173).
 */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const [first = '1', second, third] = process.argv.slice(2);
const duo = first === 'duo';
const list = (duo ? second : first).split(',').flatMap((p) => { const [a, z = a] = p.split('-').map(Number); return Array.from({ length: z - a + 1 }, (_, i) => a + i); });
const [width, height] = (process.env.SIZE ?? '1100x540').split('x').map(Number);
const at = `http://localhost:${process.env.PORT ?? 5173}/`;
const shots = process.env.SHOTS;
const browser = await chromium.launch({ args: ['--mute-audio'] });

/** Puts the computer's brain at this page's controls, with only what the picture says to go by. */
const autopilot = async (page) => page.evaluate(async (root) => {
  const load = (p) => import(/* @vite-ignore */ `${root}${p}`);
  const { choose, drive, newPilot } = await load('/shared/heist/brain.ts');
  const { segOf } = await load('/shared/heist/field.ts');
  const { run, controls } = window.__heist;
  let p = newPilot();
  let key = '';
  let last = performance.now();
  let hot = 0;
  // Bounced: on to where it was going, not down on the toadstool again (duo.ts does the same for the computer).
  const heard = run.o.happened;
  run.o.happened = (h) => {
    if (h === 'spring') { p.aim = p.spring || run.body.x + ((p.goal?.x ?? 560) < run.body.x ? -80 : 80); p.spring = 0; }
    heard(h);
  };
  controls.read = () => {
    const now = performance.now();
    const ms = Math.min(100, now - last);
    last = now;
    const { v, f, body: b, t } = run;
    const none = { x: 0, jump: false, hold: false, down: false, zoom: false, toss: false };
    if (!v || !f) return none;
    if (key !== run.key) [key, p] = [run.key, newPilot()];
    const seg = segOf(f, b);
    p.think -= ms;
    const seats = v.s.map((s) => ({ x: s[0], y: s[1], bag: s[4], gold: s[5], juice: s[6], safe: s[10], hide: s[3] & 2, body: s[3] & 4 ? {} : null }));
    Object.assign(seats[run.seat], { x: b.x, y: b.y, bag: run.bag(), gold: run.gold(), body: null });
    if (p.think <= 0 && seg >= 0) {
      p.goal = choose({
        t, nid: 1, open: v.d === 1, seats, beds: f.l.beds.map((_, i) => (run.bed(i) ? 0 : 1)), loose: v.o.map(([id, x, y, g, wait]) => ({ id, x, y, g, wait })), giant: { st: v.g[0] }, target: v.k[1], bank: v.k[0], left: v.k[2] * 100,
        reached: v.r ?? null, poss: v.p.map(([x, y, stun]) => ({ x, y, stun })), haz: v.h.map(([id, k, x, y, a]) => ({ id, k, x, y, at: a })), gifts: v.u.map(([id, k, x, y, a]) => ({ id, k, x, y, at: a })),
      }, f, run.seat, seg, b, Math.random);
      p.think = 260;
    }
    const mv = drive(f, p, b, v.d === 1, true, ms);
    if (v.p.some((o) => !o[2] && !o[3] && !o[4] && run.bag() && Math.abs(o[1] - b.y) < 20 && Math.abs(o[0] - b.x) < 74 && (o[0] - b.x) * (mv.x || b.dir) > 0) && Math.random() < 0.2) mv.jump = true;
    hot -= ms;
    const zoom = hot <= 0 && run.bag() >= 8 && seats[run.seat].juice > 0;
    if (zoom) hot = 4000;
    return { ...none, ...mv, zoom };
  };
}, `/@fs${process.cwd()}`);

/** Answers the question on the screen (right four times in five). */
async function answer(page) {
  const q = await page.evaluate(() => {
    const dialog = [...document.querySelectorAll('[role="dialog"]')].find((d) => d.getClientRects().length && d.querySelector('[class*="question__"]'));
    if (!dialog) return null;
    const set = window.__trial.data.sets.filter((s) => s.open).at(-1);
    const next = set?.questions.find((_, i) => set.marks[String(i)] === undefined && set.marks[set.questions[i].slot] === undefined && set.marks[set.questions[i].id] === undefined);
    return { next: next ?? null, kind: 1 };
  });
  if (!q) return false;
  const right = q.next?.answer;
  const pick = q.next?.choices?.indexOf(right) ?? -1;
  if (pick >= 0) await page.keyboard.press(String(pick + 1));
  else await page.keyboard.type(String(right ?? 1));
  await page.waitForTimeout(150);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);
  await page.keyboard.press('Enter');
  return true;
}

async function open(lv, query, touch = false) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && !/404|ERR_|WebSocket/.test(m.text()) && errors.push(m.text()));
  await page.goto(`${at}?debug&all&${query}`);
  return { page, errors, lv };
}
const state = (page) => page.evaluate(() => {
  const v = window.__heist?.run.v;
  const f = window.__frames;
  return v && { bank: v.k[0], target: v.k[1], left: v.k[2] / 10, end: v.end ?? 0, me: v.s[window.__heist.run.seat].slice(0, 2), t: v.t, q: !!v.q, gold: v.g[0], frames: f, over: [...document.querySelectorAll('#hei-end-title')].map((e) => e.textContent)[0] ?? '' };
});

async function play(pages, lv, during) {
  const from = Date.now();
  let shot = 0;
  let moved = 0;
  let was = null;
  while (Date.now() - from < 420_000) {
    for (const { page } of pages) await answer(page);
    const now = await Promise.all(pages.map(({ page }) => state(page)));
    if (was && now[0] && Math.abs(now[0].me[0] - was[0]) + Math.abs(now[0].me[1] - was[1]) > 5) moved++;
    was = now[0]?.me ?? null;
    if (shots && Date.now() - from > shot * 7000) {
      for (const [i, { page }] of pages.entries()) await page.screenshot({ path: `${shots}/g${lv}-${i}-${String(shot).padStart(2, '0')}.png` });
      shot++;
    }
    await during?.(now, Date.now() - from);
    if (now.every((s) => s?.over)) return { now, moved, secs: Math.round((Date.now() - from) / 1000) };
    await pages[0].page.waitForTimeout(250);
  }
  return { now: await Promise.all(pages.map(({ page }) => state(page))), moved, secs: 420, stuck: true };
}
const line = (lv, r, errors) => console.log(String(lv).padStart(2), r.stuck ? 'STUCK' : '', r.secs, 's, moved', r.moved, '|', r.now.map((s) => `${s?.over} ${s?.bank}/${s?.target} gold ${s?.gold} left ${Math.round(s?.left ?? 0)}`).join(' || '), errors.length ? `ERRORS ${errors.slice(0, 2)}` : '');

if (duo) {
  for (const lv of list) {
    const match = Math.floor(Math.random() * 1e6) + 1;
    const pages = [await open(lv, `match=${match}&seat=0&lv=${lv}&rooms=http://localhost:8787`), await open(lv, `match=${match}&seat=1&lv=${lv}&rooms=http://localhost:8788`)];
    for (const { page } of pages) await page.getByRole('button', { name: 'Ready!' }).click({ timeout: 30_000 });
    for (const { page } of pages) await autopilot(page);
    let cut = 0;
    const r = await play(pages, lv, async (now) => {
      if (third === 'off' && !cut && now[0]?.bank > now[0]?.target / 4) {
        cut = Date.now();
        await fetch('http://localhost:9788/__wifi?off=6000');
        console.log('   wifi cut at', now[0].bank);
        await new Promise((ok) => setTimeout(ok, 4500));
        console.log('   while away:', await pages[0].page.locator('.duo-notice').allTextContents(), await pages[1].page.locator('.duo-notice').allTextContents());
      }
    });
    line(lv, r, pages.flatMap((p) => p.errors));
    for (const { page } of pages) await page.context().close();
  }
} else {
  const jobs = [...list];
  await Promise.all(Array.from({ length: Number(process.env.AT_ONCE ?? 2) }, async () => {
    for (let lv = jobs.shift(); lv !== undefined; lv = jobs.shift()) {
      const one = await open(lv, '');
      await (lv ? one.page.locator('.hei-level').nth(lv - 1) : one.page.locator('.hei-rush')).click();
      await one.page.getByRole('button', { name: /^With Thistle/ }).click();
      await one.page.waitForFunction(() => window.__heist?.run.v);
      await autopilot(one.page);
      line(lv, await play([one], lv), one.errors);
      await one.page.context().close();
    }
  }));
}
await browser.close();

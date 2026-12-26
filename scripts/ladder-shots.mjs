/**
 * Phone check for ladder questions (docs/game-guide/ladder-skills.md, "Phone check"): every question type of the skills
 * named is drawn in the real question box at phone width with Help me and Show me open, one picture each, plus a page
 * of them all. Anything that runs out of its box (a choice, the question line, a help step) is listed as a problem.
 *
 *   LADDER_SHOTS=skill-a,skill-b npm run ladder:shots     (or LADDER_SHOTS_KEYS=key1,key2, or LADDER_SHOTS=all)
 *
 * Literacy skills are named with lit: in front (LADDER_SHOTS=lit:long-i, or lit:all).
 *
 * Writes ladder-shots/ (gitignored): index.html + img/*.png. Look at every picture before merging, and put the page in
 * front of James (an artifact, like the PAT questions page) before a ladder PR merges.
 */
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';

// Playwright is not a repo dependency: this uses the one installed on the machine (cloud sessions have it).
const { chromium } = createRequire(import.meta.url)('playwright');

const skills = process.env.LADDER_SHOTS ?? '';
const keys = process.env.LADDER_SHOTS_KEYS ?? '';
if (!skills && !keys) {
  console.error('Name the skills: LADDER_SHOTS=skill-a,skill-b npm run ladder:shots (or LADDER_SHOTS_KEYS=key1,key2)');
  process.exit(1);
}
const WIDTH = 360; // a small phone held upright
const out = 'ladder-shots';
// LADDER_SHOTS_FROM=175 carries on a long run from that question (the page list then only has the new pictures).
const start = Number(process.env.LADDER_SHOTS_FROM) || 0;
if (!start) rmSync(out, { recursive: true, force: true });
mkdirSync(`${out}/img`, { recursive: true });

const server = await createServer({ configFile: 'vite.ladder-cards-preview.config.ts', server: { port: 5192, strictPort: false }, logLevel: 'error' });
await server.listen();
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 1600 }, deviceScaleFactor: 2 });
const shots = [];
const problems = [];
const seen = new Set();

async function shoot(box) {
  const key = await box.getAttribute('data-shot');
  const help = await box.$('.question__hintbtn:not(.help-card__showbtn)');
  if (help) {
    await help.click();
    await page.waitForTimeout(150);
  }
  for (const more of await box.$$('.help-card__showbtn')) {
    await more.click();
    await page.waitForTimeout(100);
  }
  // Text wider than its box: a choice under its key number, a word running out of the question line or a help step.
  const wide = await box.evaluate((el) =>
    [...el.querySelectorAll('button, .question__line, .question__word, .help-card li, .help-card p')]
      .filter((e) => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > el.getBoundingClientRect().right + 1)
      .map((e) => (e.textContent ?? '').trim().slice(0, 40)),
  );
  // A choice on two lines: its words (not the key number) sit on more than one line.
  const tall = await box.evaluate((el) =>
    [...el.querySelectorAll('.question__choices button')]
      .filter((b) => {
        const tops = new Set();
        const walk = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
        for (let t = walk.nextNode(); t; t = walk.nextNode()) {
          // A fraction stands on two lines on purpose.
          if (t.parentElement?.closest('.question__choice-key, .qfrac') || !t.textContent?.trim()) continue;
          const r = document.createRange();
          r.selectNodeContents(t);
          for (const rect of r.getClientRects()) if (rect.width > 1) tops.add(Math.round(rect.top / 8));
        }
        return tops.size > 1;
      })
      .map((b) => (b.textContent ?? '').trim()),
  );
  const before = problems.length;
  if (!help) problems.push(`${key}: no Help me button`);
  for (const w of wide) problems.push(`${key}: runs out of its box: "${w}"`);
  for (const t of tall) problems.push(`${key}: choice on two lines: "${t}"`);
  for (const p of problems.slice(before)) console.log(`  ${p}`);
  let file = `img/${key.replace(/[^a-z0-9]/gi, '_')}.png`;
  for (let n = 2; seen.has(file); n++) file = `img/${key.replace(/[^a-z0-9]/gi, '_')}_${n}.png`;
  seen.add(file);
  await box.screenshot({ path: `${out}/${file}` });
  shots.push({ key, file });
}

try {
  for (let from = start, total = start + 1; from < total; from += 25) {
    await page.goto(`${base}?skills=${encodeURIComponent(skills)}&keys=${encodeURIComponent(keys)}&w=${WIDTH}&seed=phone&from=${from}&count=25`);
    await page.waitForFunction(() => document.body.dataset.total !== undefined, null, { timeout: 30000 });
    total = Number(await page.evaluate(() => document.body.dataset.total));
    await page.waitForTimeout(800);
    for (const box of await page.$$('[data-shot]')) await shoot(box);
    console.log(`${Math.min(from + 25, total)} of ${total}`);
  }
} finally {
  await browser.close();
  await server.close();
}
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
writeFileSync(
  `${out}/index.html`,
  `<!doctype html><meta charset="utf-8"><title>Ladder phone check</title><style>body{font-family:system-ui;margin:16px}figure{display:inline-block;vertical-align:top;margin:8px;width:${WIDTH}px}img{width:100%;border:1px solid #ccc}figcaption{font-size:13px}</style>
<h1>Ladder phone check (${shots.length} questions)</h1>${problems.length ? `<ul>${problems.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : '<p>No problems found by the script. Still look at every picture.</p>'}
${shots.map((s) => `<figure><img src="${s.file}" alt=""><figcaption>${esc(s.key)}</figcaption></figure>`).join('\n')}`,
);
console.log(`${shots.length} pictures in ${out}/ (open ${out}/index.html)`);
if (problems.length) {
  console.log(`${problems.length} problems:\n${problems.join('\n')}`);
  process.exitCode = 1;
}

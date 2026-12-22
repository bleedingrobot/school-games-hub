/**
 * Photographs Clay Brigade's toys: node scripts/clay-sprites/render.mjs [key prefix …]
 * Writes a PNG per key to scripts/clay-sprites/out/ (not committed); pack.py then makes public/clay/sprites.js.
 */
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '../..'), only = process.argv.slice(2);
const html = `<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/examples/jsm/":"/node_modules/three/examples/jsm/"}}</script><script type="module">import {SHOTS} from '/scripts/clay-sprites/models.js';import {photograph} from '/scripts/clay-sprites/studio.js';window.shoot=(i)=>photograph(SHOTS[i].make(),SHOTS[i]);window.keys=SHOTS.map(s=>s.keys);</script>`;
const server = createServer(async (q, r) => {
  const p = normalize(decodeURIComponent(q.url.split('?')[0]));
  if (p === '/') return r.writeHead(200, { 'content-type': 'text/html' }).end(html);
  try { const b = await readFile(join(root, p)); r.writeHead(200, { 'content-type': 'text/javascript' }).end(b); } catch { r.writeHead(404).end(); }
}).listen(0, '127.0.0.1');
await new Promise((ok) => server.once('listening', ok));
const out = join(here, 'out'); await mkdir(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const open = async () => { const page = await browser.newPage(); page.on('pageerror', (e) => console.error('PAGE', e.message)); page.on('console', (m) => m.type() === 'error' && console.error(m.text().slice(0, 1500))); await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction('window.keys', null, { timeout: 60000 }); return page; };
const first = await open(), keys = await first.evaluate('window.keys');
const todo = keys.map((k, i) => ({ k, i })).filter(({ k }) => !only.length || k.some((n) => only.some((o) => n.startsWith(o))));
await Promise.all(Array.from({ length: 3 }, async (_, w) => {
  const page = w ? await open() : first;
  for (let j; (j = todo.shift());) { const t = Date.now(); const pics = await page.evaluate((i) => window.shoot(i), j.i); await Promise.all(pics.map((d, n) => writeFile(join(out, j.k[n] + '.png'), Buffer.from(d.split(',')[1], 'base64')))); console.log(j.k.join(' '), Date.now() - t, 'ms'); }
}));
await browser.close(); server.close();

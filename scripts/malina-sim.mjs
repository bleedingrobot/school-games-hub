/**
 * Plays every Malina battle and Long Nights with pretend players, to see that each can be won and none is a walkover:
 *   node scripts/malina-sim.mjs [games each] [battle]
 * Two computers; one computer whose friend only stands about; and a computer with a slow beginner (thinks and spends late).
 */
import { build } from 'rolldown';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const out = join(mkdtempSync(join(tmpdir(), 'malina-')), 'duo.mjs');
await build({ input: 'shared/malina/duo.ts', output: { file: out, format: 'esm' }, logLevel: 'silent' });
const malina = (await import(pathToFileURL(out))).default;
const games = Number(process.argv[2] ?? 4);
const only = process.argv[3] === undefined ? null : Number(process.argv[3]);

function play(lv, seed, kind, ease = 0) {
  const s = malina.start({ seed, setup: { lv, ease }, picks: [{ tool: 0 }, { tool: 0 }], bots: [kind !== 'idle', true] });
  let big = 0;
  let ms = 0;
  for (; !malina.over(s) && ms < 60 * 60_000; ms += 100) {
    if (kind === 'idle' && s.q) for (const id of ['a', 'b']) malina.boost(s, 0, { id: `${ms}${id}`, right: id === 'a', quick: false });
    if (kind === 'slow' && s.heroes[0].bot) {
      // Looks around every three seconds, not three times a second.
      if (s.heroes[0].bot.think - s.t <= 350 && s.t % 3000 > 100) s.heroes[0].bot.think = s.t + 200;
      s.heroes[0].bot.charge = Math.max(s.heroes[0].bot.charge, s.t + 5000);
    }
    malina.tick(s, 100);
    if (ms % 1000 === 0) big = Math.max(big, JSON.stringify(malina.view(s, 0)).length);
  }
  return { won: s.end?.won, bush: Math.ceil(s.bush), saved: s.saved, gold: s.gold, wave: s.wave, mins: ms / 60_000, big, towers: s.towers.filter(Boolean).length, left: Math.round(s.heroes[0].berries) };
}
for (const lv of only === null ? [...Array.from({ length: 30 }, (_, i) => i + 1), 0] : [only]) {
  const line = [];
  for (const kind of ['two', 'slow', 'idle']) {
    const all = Array.from({ length: games }, (_, i) => play(lv, 100 + i * 77, kind));
    const avg = (f) => all.reduce((n, r) => n + f(r), 0) / all.length;
    line.push(`${kind}: ${lv ? `won ${all.filter((r) => r.won).length}/${games}` : `wave ${avg((r) => r.wave).toFixed(1)}`} bush ${avg((r) => r.bush).toFixed(0)}${all.some((r) => r.saved) ? ` saved ${all.filter((r) => r.saved).length}` : ''} gold ${avg((r) => r.gold).toFixed(1)}`);
    if (kind === 'two') line[0] += ` ${avg((r) => r.mins).toFixed(1)}min ${all[0].towers}tw ${all[0].left}left ${Math.max(...all.map((r) => r.big))}ch`;
  }
  console.log(String(lv).padStart(2), line.join(' | '));
}

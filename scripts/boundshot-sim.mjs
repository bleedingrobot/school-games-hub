// Plays Boundshot with pretend players (docs/BOUNDSHOT-PLAN.md): node scripts/boundshot-sim.mjs [games] [tanks|road|hill]
// Prints how long rounds take, who wins with which tank, how pretend pupils get on with every battle of the Boom Road, and how
// far Hill King goes. Run it after changing tanks, shots, battles or the computer.
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { rolldown } from 'rolldown';

const load = async (file) => {
  const out = join(mkdtempSync(join(tmpdir(), 'boundshot-sim-')), 'sim.mjs');
  const bundle = await rolldown({ input: join(process.cwd(), file), logLevel: 'silent' });
  await bundle.write({ file: out, format: 'esm' });
  await bundle.close();
  return import(pathToFileURL(out).href);
};
const { bound } = await load('shared/boundshot/duo.ts');
const { BATTLES, TANKS } = await load('shared/boundshot/config.ts');
const games = Number(process.argv[2]) || 60;
const only = process.argv[3];
const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;

function play(seed, picks, setup, skills) {
  const s = bound.start({ seed, picks: [{ tank: picks[0] }, { tank: picks[1] }], bots: [true, true], setup });
  skills.forEach((k, i) => { if (k !== null) s.guns[i].bot.skill = k; });
  let ms = 0;
  let view = 0;
  while (!bound.over(s) && ms < 3_600_000) {
    bound.tick(s, 100);
    ms += 100;
    if (ms % 3000 === 0) view = Math.max(view, JSON.stringify(bound.view(s, 0)).length);
  }
  return { s, ms, view, end: bound.over(s) };
}

if (!only || only === 'tanks') {
  const wins = TANKS.map(() => [0, 0]);
  const got = [];
  for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) for (let i = 0; i < Math.ceil(games / 6); i++) {
    const r = play(1000 * a + 100 * b + i * 7 + 1, [a, b], { mode: 'friend', place: i % 6 }, [0.45, 0.45]);
    got.push(r);
    if (a === b) continue;
    wins[a][1]++;
    wins[b][1]++;
    if (r.end?.winner === 0) wins[a][0]++;
    if (r.end?.winner === 1) wins[b][0]++;
  }
  const share = (f) => `${Math.round((100 * got.filter(f).length) / got.length)}%`;
  console.log(`friends: ${got.length} rounds, ${Math.round(avg(got.map((r) => r.ms)) / 1000)}s, ${avg(got.map((r) => r.s.volley)).toFixed(1)} volleys, left wins ${share((r) => r.end?.winner === 0)}, right ${share((r) => r.end?.winner === 1)}, on time ${share((r) => r.s.why === 'time')}, biggest picture ${Math.max(...got.map((r) => r.view))} letters`);
  console.log(`tanks: ${TANKS.map((t, i) => `${t.name} ${Math.round((100 * wins[i][0]) / wins[i][1])}%`).join('  ')}`);
}
for (const skill of [0.3, 0.5, 0.7]) {
  if (!only || only === 'road') {
    const line = BATTLES.map((_, battle) => {
      const got = Array.from({ length: games }, (__, i) => play(battle * 1000 + i, [i % 2, 0], { mode: 'road', battle }, [skill, null]));
      return `${Math.round((100 * got.filter((r) => r.end?.winner === 0).length) / games)}/${avg(got.map((r) => r.s.volley)).toFixed(0)}`;
    });
    console.log(`pupil ${skill}: wins%/volleys ${line.join(' ')}`);
  }
  if (!only || only === 'hill') {
    const hill = Array.from({ length: Math.min(games, 40) }, (_, i) => play(i * 31, [i % 2, 0], { mode: 'hill' }, [skill, null]));
    console.log(`pupil ${skill}: Hill King ${avg(hill.map((h) => h.s.beaten)).toFixed(1)} rivals (most ${Math.max(...hill.map((h) => h.s.beaten))}), ${(avg(hill.map((h) => h.ms)) / 60000).toFixed(1)} minutes`);
  }
}

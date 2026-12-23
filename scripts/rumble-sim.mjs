/**
 * Plays every Rumblewild rival, the crews against each other and the Wild Run with pretend pupils on the real rules, to check
 * they can be beaten, are fair and how long they take. Run it after changing anything in shared/rumble:
 *   node scripts/rumble-sim.mjs [goes each, 30] [rivals|crews|run|all]
 */
import { fork } from 'node:child_process';
import { cpus } from 'node:os';
import { createServer } from 'vite';

const goes = Number(process.argv[2]) || 30;
const what = process.argv[3] ?? 'all';
const part = process.argv[4];

const vite = await createServer({ configFile: false, server: { middlewareMode: true, ws: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const { default: rules } = await vite.ssrLoadModule('/shared/rumble/duo.ts');
const { RIVALS, starterDeck, deckWith, HEARTS, RUN_REST, RUN_MEND, TREASURES } = await vite.ssrLoadModule('/shared/rumble/config.ts');
const { CARDS, CREWS } = await vite.ssrLoadModule('/shared/rumble/cards.ts');

/** Three pupils: a beginner, a good player, a sharp one; `right` is how often they get their question right. */
const PUPILS = [{ skill: 0.25, right: 0.5 }, { skill: 0.65, right: 0.7 }, { skill: 0.95, right: 0.9 }];

function play(setup, crew, deck, pupil, seed, otherPick = null) {
  const s = rules.start({ seed, picks: [rules.readPick({ crew, deck }, 0, setup), rules.readPick(otherPick, 1, setup)], bots: [true, true], setup });
  s.sides[0].bot = pupil.skill;
  if (setup.kind === 'friend') s.sides[1].bot = pupil.skill;
  const first = s.now;
  let n = 0;
  let last = 0;
  while (!rules.over(s)) {
    if (setup.kind !== 'friend' && s.sides[0].turns !== last && s.now === 1) {
      last = s.sides[0].turns;
      if (last % 2 === 1 && ((seed * 31 + last * 17) % 100) / 100 < pupil.right) s.sides[0].bonus++;
    }
    s.think = 0;
    rules.tick(s, 100);
    if (++n > 5000) throw new Error('a match never ended');
  }
  const me = s.units.find((x) => x.c === -1 && x.s === 0);
  return { won: s.winner === 0, hearts: me?.h ?? 0, turns: s.sides[0].turns, moves: n, first: s.winner === first };
}
const wonBefore = (rival, crew) => RIVALS.slice(0, rival).flatMap((r) => ('card' in r.prize && [null, crew].includes(CARDS.find((c) => c.id === r.prize.card).crew) ? [r.prize.card] : []));

const jobs = {
  rival(i) {
    const cells = PUPILS.map((p) => {
      // The newest crew the pupil has, with the newest cards won.
      const crew = i > 14 ? 3 : i > 9 ? 2 : i > 4 ? 1 : 0;
      const deck = deckWith(crew, wonBefore(i, crew).slice(-3));
      const run = (help) => Array.from({ length: goes }, (_, g) => play({ kind: 'rival', rival: i, help }, crew, deck, p, g * 97 + i));
      const all = run(0);
      return { won: all.filter((r) => r.won).length, stars: all.filter((r) => r.won && r.turns <= RIVALS[i].turns).length, turns: all.reduce((n, r) => n + r.turns, 0) / goes, moves: all.reduce((n, r) => n + r.moves, 0) / goes, helped: p === PUPILS[0] ? run(3).filter((r) => r.won).length : 0 };
    });
    return { i, cells };
  },
  crew(n) {
    const [a, b] = [Math.floor(n / 4), n % 4];
    const skill = { skill: 0.9 };
    const all = Array.from({ length: goes }, (_, g) => play({ kind: 'friend', land: g % 5 }, a, starterDeck(a), skill, g * 13 + n, { crew: b, deck: starterDeck(b) }));
    return { a, b, won: all.filter((r) => r.won).length, first: all.filter((r) => r.first).length };
  },
  run(n) {
    const pupil = PUPILS[n % 3];
    let hearts = HEARTS;
    let most = HEARTS;
    const treasures = {};
    for (let leg = 1; ; leg++) {
      const r = play({ kind: 'run', leg, hearts, most, treasures }, n % 4, starterDeck(n % 4), pupil, n * 131 + leg);
      if (!r.won) return { p: n % 3, legs: leg - 1 };
      const t = TREASURES[(n + leg * 5) % TREASURES.length].id;
      treasures[t] = Math.min(3, (treasures[t] ?? 0) + 1);
      if (t === 'berry') most = Math.min(most + 3, HEARTS + 9);
      hearts = Math.min(most, r.hearts + RUN_REST + (((n * 7 + leg * 13) % 100) / 100 < pupil.right ? RUN_MEND : 0));
      if (leg > 60) return { p: n % 3, legs: leg };
    }
  },
};

if (part) {
  const [job, from, step, to] = part.split(',');
  const out = [];
  for (let i = Number(from); i < Number(to); i += Number(step)) out.push(jobs[job](i));
  process.send(out, () => { void vite.close().then(() => process.exit(0)); });
} else {
  await vite.close();
  const workers = cpus().length;
  const share = async (job, to) => (await Promise.all(Array.from({ length: workers }, (_, w) => new Promise((ok, no) => {
    const child = fork(process.argv[1], [String(goes), job, `${job},${w},${workers},${to}`]);
    child.on('message', ok);
    child.on('exit', (code) => code && no(new Error(`${job} failed`)));
  })))).flat();
  const pc = (n, of) => `${Math.round((100 * n) / of)}%`.padStart(4);
  let bad = 0;
  if (what !== 'crews' && what !== 'run') {
    console.log('rival               beginner won/quick  (after 3 losses)   good        sharp       turns, things done (good)');
    for (const { i, cells } of (await share('rival', RIVALS.length)).sort((a, b) => a.i - b.i)) {
      if (cells[0].helped < goes * 0.3) bad++;
      console.log(`${String(i + 1).padStart(2)} ${RIVALS[i].name.padEnd(16)} ${pc(cells[0].won, goes)}/${pc(cells[0].stars, goes)} (${pc(cells[0].helped, goes)})   ${pc(cells[1].won, goes)}/${pc(cells[1].stars, goes)}   ${pc(cells[2].won, goes)}/${pc(cells[2].stars, goes)}   ${cells[1].turns.toFixed(1)}, ${cells[1].moves.toFixed(0)}`);
    }
  }
  if (what !== 'rivals' && what !== 'run') {
    console.log('crew against crew (the row wins)');
    const all = await share('crew', 16);
    console.log(`whoever starts wins ${pc(all.reduce((n, x) => n + x.first, 0), goes * 16)}`);
    CREWS.forEach((c, a) => { const row = [0, 1, 2, 3].map((b) => all.find((x) => x.a === a && x.b === b).won); console.log(`${c.name.padEnd(12)} ${row.map((n) => pc(n, goes)).join(' ')}   all ${pc(row.reduce((x, y) => x + y), goes * 4)}`); });
  }
  if (what !== 'rivals' && what !== 'crews') {
    const all = await share('run', goes * 3);
    for (const p of [0, 1, 2]) { const legs = all.filter((x) => x.p === p).map((x) => x.legs).sort((a, b) => a - b); console.log(`Wild Run, pupil ${p + 1}: middle ${legs[legs.length >> 1]}, top tenth ${legs[Math.floor(legs.length * 0.9)]}, best ${legs.at(-1)}`); }
  }
  if (bad) { console.error(`${bad} rivals are too hard for a beginner even after three losses`); process.exit(1); }
}

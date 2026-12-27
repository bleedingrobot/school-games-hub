/**
 * Keeps the test suite small (docs/TESTING.md "How many"). Counts the tests in each game and each part of the site and
 * fails when one goes over its budget, so the suite can't grow back to thousands of slow tests (it was 6,728 until
 * James chose to cut it on 11 Nov 2026). Over budget? Delete a weaker test to make room, don't raise the number.
 *
 * Not counted: the voice-lines tests, the "index.ts is up to date" checks, scripts/ and the database tests.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { expect, it } from 'vitest';

const ROOT = join(__dirname, '..');

/** Junior (Foundational) games: 8 rule and server tests plus up to 4 screen tests. */
const JUNIOR = ['beanstalk', 'hop', 'korora', 'tui', 'pipi', 'weka', 'subitising', 'parrot', 'robin', 'swamphen', 'lizard', 'pigeon', 'toonflap'];

/** Folders that belong to one game under another name. */
const SAME_AS: Record<string, string> = {
  'card-game': 'card101',
  monster: 'monsters',
  'space-game': 'space',
  'src/training': 'training',
  'src/subitising': 'subitising',
  // Chess, checkers, the bot-game save and the live multiplayer server are budgeted together.
  chess: 'chess+checkers',
  checkers: 'chess+checkers',
  'save-bot-game': 'chess+checkers',
  multiplayer: 'chess+checkers',
  'src/multiplayer': 'chess+checkers',
  // The shared maths in the browser and the rules.
  maths: 'maths',
  'src/maths': 'maths',
  // Small site parts budgeted together.
  'src/components': 'site parts',
  'src/theme': 'site parts',
  'src/avatar': 'site parts',
  'src top level': 'site parts',
};

/** Budgets that differ from an older game's 8 (James's choices, docs/TESTING.md). */
const BUDGET: Record<string, number> = {
  ...Object.fromEntries(JUNIOR.map((id) => [id, 12])),
  clans: 20,
  trader: 12,
  monsters: 10,
  classlive: 27, // 8, plus 2 for Hearthlight (shared/classlive/hearth.test.ts: a server test and a relay test, 18 Dec 2026), plus 1 for Real-life Four Corners and 1 for Maths Mingle (shared/classlive/jail.test.ts), plus 1 for Rocket Relay (shared/classlive/rocket.test.ts), plus 1 for Stand Up If (shared/classlive/stand.test.ts), plus 1 for Heads Up Numbers (shared/classlive/headsup.test.ts), plus 1 for Code Hunt (shared/classlive/hunt.test.ts; the two Mystery Mural tests became one to make room), plus 2 (a rules test and a server test) for each map game: Floor is Lava, Musical Thrones, Colour Clash, Ghost Tag, Shark Bay (James, 25 Nov 2026 NZ), Saboteur Crew (docs/CREW-PLAN.md)
  'chess+checkers': 16,
  maths: 35, // 33 plus 1 for skipped skills on the skill map and 1 for the skipped-skill quick check (29 Nov 2026); before that 27, plus 1 for Help me cards and 1 for question pictures on every ladder question (26 Nov 2026), plus 2 for the Year 7-8 notation and question pictures, plus 2 for the Year 7-8 skills and the Stop at Year 6 switch (24 Nov 2026)
  'src/pages': 29, // 25, plus 4 for the profile page (docs/TESTING.md, 12 Nov 2026)
  literacy: 10, // 8, plus 1 for a teacher's literacy focus and 1 for the server function that asks for the browser's games (27 Dec 2026)
  'src/teacher': 30, // 25, plus 1 for literacy on the class screens (27 Dec 2026), plus 1 for the question feedback tweak list (26 Nov 2026), plus 1 for the Help me panel (26 Nov 2026), plus 1 for the basic facts check panel (15 Nov 2026), plus 1 for the Year 7-8 Taught switches (25 Nov 2026)
  'src/data': 21, // +1 for the junior games' one class call (30 Nov 2026)
  'src/App': 6,
  'src/literacy': 23, // 8, plus 5 for each of the three word games there (docs/plans/word-games/PLAN.md, 26 Dec 2026)
  'site parts': 8,
  'src/kit': 4,
  'src/auth': 4,
  _shared: 10,
  'shared top level': 5,
  'src/games top level': 10,
  kit: 14, // shared/kit: the junior games' shared rules
  badge: 8,
  training: 11, // 10 plus 1 for Training answers counting on the ladder (29 Nov 2026); before that 8, plus 2 for the basic facts check (15 Nov 2026)
  showdown: 18, // live whole-class game, 4 modes: 4 rules, 4 server, 4 screens (stage 1, 23 Nov 2026); +1 rewards and roster (stage 5); +1 Gold Rush rules (stage 6); +1 Sky Climb rules, +1 Shrinking Island rules, +1 King of the Hill rules, +1 Auction House rules (stage 7)
  bonkers: 10, // 5 rules, 2 screens, 2 server (B.2, 28 Nov 2026); +1 class boss server (B.3)
};

function testFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules') continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...testFiles(path));
    else if (/\.test\.tsx?$/.test(name) && !/^voiceLines?\.test\.ts$|^voice\.test\.ts$/.test(name)) out.push(path);
  }
  return out;
}

/** Which game or site part a test file counts towards. */
export function areaOf(file: string): string {
  const parts = file.split(sep);
  let area: string;
  if (parts[0] === 'src' && parts[1] === 'games') area = parts.length > 3 ? parts[2] : 'src/games top level';
  else if (parts[0] === 'shared') area = parts.length > 2 ? parts[1] : 'shared top level';
  else if (parts[0] === 'supabase' && parts[1] === 'functions') area = parts[2];
  else if (parts[0] === 'src' && parts.length === 2) area = /^(App|Root)\./.test(parts[1]) ? 'src/App' : 'src top level';
  else area = `${parts[0]}/${parts[1]}`;
  return SAME_AS[area] ?? area;
}

/** The tests in a file: each it( or test( call, less the "index.ts is up to date" checks. */
export function countTests(source: string): number {
  const calls = source.match(/^\s*(?:it|test)(?:\.each\([\s\S]*?\))?\s*\(\s*(['"`])(.*?)\1/gm) ?? [];
  return calls.filter((call) => !/up[ -]to[ -]date/i.test(call)).length;
}

it('every game and part of the site is within its test budget (docs/TESTING.md)', () => {
  const counts = new Map<string, number>();
  for (const dir of ['src', 'shared', 'supabase/functions']) {
    for (const path of testFiles(join(ROOT, dir))) {
      const area = areaOf(relative(ROOT, path));
      counts.set(area, (counts.get(area) ?? 0) + countTests(readFileSync(path, 'utf8')));
    }
  }
  const over = [...counts]
    .filter(([area, n]) => n > (BUDGET[area] ?? 8))
    .map(([area, n]) => `${area}: ${n} tests, budget ${BUDGET[area] ?? 8}`);
  expect(over, 'Over budget: delete weaker tests to make room (docs/TESTING.md)').toEqual([]);
  // The whole suite stays small too: 800 for the games up to 22 Dec 2026, plus 5 for each game since (James, 18 Dec 2026 NZ),
  // counted from the hub files (shared/<id>/hub.ts), so no game's PR changes a number here.
  const newGames = readdirSync(join(ROOT, 'shared')).filter((d) => existsSync(join(ROOT, 'shared', d, 'hub.ts'))).length;
  expect([...counts.values()].reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(800 + 5 * newGames);
});

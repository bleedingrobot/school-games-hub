/**
 * The ladder guard (docs/game-guide/ladder-skills.md). Pupils' places, focuses and mastery are saved by skill id and question
 * key, and the ladder's order decides what counts as passed. So a change to the ladder that wasn't meant (a skill moved, a key
 * dropped, an id renamed, a skill made untimed or put on auto) changes every pupil's ladder without a word. This check compares
 * LADDER with the last one James saw go live, `shared/maths/ladder-lock.json`, and fails on any difference, saying what it does
 * to pupils.
 *
 * When the change is meant: put the impact lines it prints in the PR, then rewrite the lock with `npm run ladder:lock` and
 * commit it with the change. The lock never forgets a skill: one taken off the ladder must be in FORMER_SKILLS first, with a
 * place that moves pupils forward, or the rewrite refuses.
 *
 * In scripts/ so it isn't counted in the test budget (like test-budget.test.ts).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import { currentPlaceId, FORMER_SKILLS, LADDER, type LadderSkill } from '../shared/maths/ladder';
import { SLOW_KEYS } from '../shared/maths/slow';
import { UNTIMED_SKILLS } from '../shared/maths/untimed';

const LOCK_FILE = resolve(__dirname, '../shared/maths/ladder-lock.json');

/** What the lock keeps of a skill: everything that changes what a pupil is asked or where they stand. */
interface Locked {
  id: string;
  stage: string;
  year: number | null;
  /** 'ladder' (auto asks it), 'beside' (inAuto false), 'stub' (not built). */
  on: 'ladder' | 'beside' | 'stub';
  warmUp: boolean;
  untimed: boolean;
  /** Keys that get 12 s to count as quick (two-step). */
  slow: string[];
  keys: string[];
}
interface Lock {
  about: string;
  skills: Locked[];
  /** Skills taken off the ladder: kept so a later change can't drop their FORMER_SKILLS line. */
  removed: string[];
}

const lockOf = (s: LadderSkill): Locked => ({
  id: s.id,
  stage: s.stage,
  year: s.year ?? null,
  on: !s.built ? 'stub' : s.inAuto === false ? 'beside' : 'ladder',
  warmUp: s.inWarmUp !== false,
  untimed: UNTIMED_SKILLS.includes(s.id),
  slow: s.keys.filter((k) => SLOW_KEYS.has(k)),
  keys: [...s.keys],
});

const ABOUT =
  'The maths ladder as it last went live, checked by scripts/ladder-guard.test.ts. Never edit by hand: run `npm run ladder:lock` after a meant ladder change, and put the impact lines it prints in the PR (docs/game-guide/ladder-skills.md).';

const readLock = (): Lock => JSON.parse(readFileSync(LOCK_FILE, 'utf8'));
const now = LADDER.map(lockOf);
const ids = new Set(now.map((s) => s.id));
const onLadder = (id: string) => LADDER.some((s) => s.id === id && s.built);

/** Plain-words lines on what the change does to pupils. Empty when nothing changed. */
function impact(lock: Lock): string[] {
  const out: string[] = [];
  const before = new Map(lock.skills.map((s) => [s.id, s]));
  // Order: the locked skills still on the ladder must keep their order (a place is "everything before this skill").
  const kept = now.filter((s) => before.has(s.id)).map((s) => s.id);
  const was = lock.skills.filter((s) => ids.has(s.id)).map((s) => s.id);
  if (kept.join() !== was.join()) {
    const moved = kept.filter((id, i) => was[i] !== id);
    out.push(`MOVED: ${moved.slice(0, 8).join(', ')}${moved.length > 8 ? ' …' : ''} changed order. Pupils placed between the old and new spots gain or lose these as passed: needs James's OK.`);
  }
  now.forEach((s, i) => {
    const old = before.get(s.id);
    if (!old) {
      const below = now.slice(i + 1).filter((x) => x.on === 'ladder').length;
      const where = i > 0 ? `after ${now[i - 1].id}` : 'at the bottom';
      out.push(
        `NEW: ${s.id} (${s.keys.length} keys, ${s.on}${s.year ? `, Year ${s.year}` : ''}${s.untimed ? ', untimed' : ''}${s.warmUp ? ', IN the warm-up' : ''}) ${where}.` +
          (s.on === 'ladder' && below > 0 ? ` Pupils placed past it (${below} skills sit above it) get it as passed over: a 4-question quick check, then review. Everyone's "x of N" grows by one.` : ''),
      );
      return;
    }
    const lost = old.keys.filter((k) => !s.keys.includes(k));
    const added = s.keys.filter((k) => !old.keys.includes(k));
    if (lost.length) out.push(`KEYS GONE from ${s.id}: ${lost.slice(0, 5).join(', ')}${lost.length > 5 ? ` and ${lost.length - 5} more` : ''}. Pupils' mastery of these no longer counts for the skill: needs James's OK.`);
    if (added.length) out.push(`KEYS ADDED to ${s.id}: ${added.slice(0, 5).join(', ')}${added.length > 5 ? ` and ${added.length - 5} more` : ''}. Pupils who had it secure may drop under 70% and get it back as their current skill, unless they have moved past it.`);
    for (const f of ['stage', 'year', 'on', 'warmUp', 'untimed'] as const) {
      if (old[f] !== s[f]) out.push(`CHANGED ${s.id} ${f}: ${String(old[f])} → ${String(s[f])}.${f === 'on' || f === 'warmUp' ? ' This changes where pupils are placed or what auto asks.' : f === 'year' ? ' Needs a maths_content_years migration.' : ''}`);
    }
    if (old.slow.join() !== s.slow.join()) out.push(`CHANGED ${s.id}: two-step (12 s) keys now ${s.slow.length} (were ${old.slow.length}).`);
  });
  for (const old of lock.skills) if (!ids.has(old.id)) out.push(`REMOVED: ${old.id}. Saved places on it move to ${currentPlaceId(old.id)}; its old answers stay saved but stop counting.`);
  return out;
}

/** Problems the lock can't be rewritten past: they would lose a pupil's place. */
function blockers(lock: Lock): string[] {
  const out: string[] = [];
  const gone = [...lock.removed, ...lock.skills.map((s) => s.id).filter((id) => !ids.has(id))];
  for (const id of new Set(gone)) {
    if (!Object.hasOwn(FORMER_SKILLS, id)) out.push(`${id} is off the ladder but has no FORMER_SKILLS line (shared/maths/ladder.ts): saved places and focuses on it would be lost.`);
    else if (!onLadder(currentPlaceId(id))) out.push(`${id}: FORMER_SKILLS sends saved places to "${currentPlaceId(id)}", which isn't a built skill on the ladder. Give it a \`place\`: the skill that came after it.`);
  }
  for (const id of Object.keys(FORMER_SKILLS)) {
    if (ids.has(id)) out.push(`${id} is in FORMER_SKILLS and on the ladder: pick one.`);
    for (const n of FORMER_SKILLS[id].now) if (!onLadder(n)) out.push(`FORMER_SKILLS ${id} → ${n}, which isn't a built skill on the ladder.`);
  }
  for (const id of UNTIMED_SKILLS) if (!ids.has(id)) out.push(`UNTIMED_SKILLS names ${id}, which isn't on the ladder (a typo leaves the real skill timed).`);
  return out;
}

it('the ladder is the one James saw go live, or the PR says what changes for pupils (npm run ladder:lock)', () => {
  const lock = readLock();
  const block = blockers(lock);
  if (process.env.LADDER_LOCK === 'write') {
    expect(block, 'fix these before rewriting the lock').toEqual([]);
    const lines = impact(lock);
    const removed = [...new Set([...lock.removed, ...lock.skills.map((s) => s.id).filter((id) => !ids.has(id))])].sort();
    writeFileSync(LOCK_FILE, JSON.stringify({ about: ABOUT, skills: now, removed }, null, 1) + '\n');
    // Printed so the PR can quote it.
    console.log(lines.length ? `Ladder change, for the PR:\n- ${lines.join('\n- ')}` : 'Ladder unchanged.');
    return;
  }
  expect(block).toEqual([]);
  const lines = impact(lock);
  expect(
    lines,
    'The ladder changed. If you meant it, put these lines in the PR (James OKs anything marked "needs James\'s OK"), then run `npm run ladder:lock` and commit shared/maths/ladder-lock.json',
  ).toEqual([]);
});

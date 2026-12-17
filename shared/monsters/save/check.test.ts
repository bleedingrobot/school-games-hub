import { describe, expect, it } from 'vitest';
import { checkSave, type Checked, type SaveItem, type Stored } from './check';
import { Session } from './testKit';
import { WORLD_MAPS } from '../maps/index';
import { makeMonster } from '../rules';
import { nzDay } from '../world/battleCap';
import { cometToday } from '../world/comet';

const ok = (c: Checked) => {
  if (!c.ok) throw new Error(`refused: ${c.problem}`);
  return c.save;
};
const stored = (item: SaveItem): Stored => ({ world: item.world, at: item.at });

/** A student who has started, played a wild battle in Kauri Bush and saved. */
function started() {
  const s = new Session();
  const first = s.save();
  const prev = stored(first);
  s.goto('kauri-bush', 'entrance');
  return { s, prev, first };
}

describe('honest play is accepted', () => {
  it('a session of wild battles, a trainer, healing and saving, chained save after save', () => {
    const s = new Session(['leaf', 'ice']);
    // With quests on: wins give bits and keep the eggs warm.
    s.quest = { day: '2026-10-20', player: 'pupil-a', playDays: 0 };
    let prev: Stored | null = null;
    let first = true;
    const accept = () => {
      const item = s.save();
      const saved = ok(checkSave(prev, item, s.clock.now(), 'pupil-a'));
      prev = stored(item);
      first = false;
      return saved;
    };
    accept();
    s.goto('kauri-bush', 'entrance');
    let wins = 0;
    let answers = 0;
    for (let round = 0; round < 6; round++) {
      for (let i = 0; i < 8; i++) s.wild();
      const saved = accept();
      wins += saved.summary.wildWins;
      answers += saved.summary.questions;
    }
    expect(first).toBe(false);
    expect(wins).toBeGreaterThan(10);
    expect(answers).toBeGreaterThan(40); // a wild battle asks once (its power up), plus any catches
    expect(Object.values(s.world.quest!.bits).reduce((a, b) => a + b!, 0)).toBeGreaterThan(10);
  });
});

const refused = (c: Checked, problem: string) => {
  expect(c.ok).toBe(false);
  if (!c.ok) expect(c.problem).toBe(problem);
};

describe('a save the rules cannot have produced is refused', () => {

  it('a catch with no maths question, and an answer that is not what was marked', () => {
    const { s, prev } = started();
    // Play wild battles until one catches (or give up) so the report has a catch step.
    let report;
    for (let i = 0; i < 200 && !report; i++) {
      const r = s.wild();
      if (r.outcome === 'caught') report = r;
    }
    expect(report).toBeTruthy();
    const good = s.save();
    ok(checkSave(prev, good, s.clock.now()));

    const noQuestion = structuredClone(good);
    const battle = noQuestion.battles.find((b) => b.outcome === 'caught')!;
    delete battle.steps[battle.steps.length - 1].q;
    refused(checkSave(prev, noQuestion, s.clock.now()), 'battle-answer');

    // A wrong typed answer reported as a right one.
    const lied = structuredClone(good);
    const step = lied.battles.find((b) => b.outcome === 'caught')!.steps.find((st) => st.action.kind === 'catch')!;
    step.q!.given = step.q!.given + 7;
    step.action = { ...step.action, answer: 'right' } as typeof step.action;
    refused(checkSave(prev, lied, s.clock.now()), 'battle-answer');

    // Alien world AW.7: today's comet visitor is accepted once, with its flag; not on another day, and not twice a day.
    const c = new Session();
    c.save();
    const day = nzDay(c.clock.now());
    const crater = WORLD_MAPS[cometToday(day).map].things.find((t) => t.kind === 'comet')!;
    const team = ['blorbit-3', 'zappik-3', 'glintsnail-3'].map((sp) => makeMonster(sp, 70));
    const species = team.map((m) => m.species);
    c.world = { ...c.world, map: crater.id.split(':')[0], x: crater.x, y: crater.y + 1, team, box: [], badges: [...c.world.badges, 'leaf', 'water', 'fire', 'ice', 'spark', 'stone', 'goo', 'crystal', 'gravity', 'spore', 'plasma'],
      owned: [...c.world.owned, ...species], seen: [...c.world.seen, ...species], quest: { flags: ['rocket-built', 'landed', 'moon-boots', 'star-lantern'], bits: {}, quests: {}, eggs: [] } };
    const before: Stored = { world: structuredClone(c.world), at: c.clock.now() };
    c.quest = { day, player: 'p', playDays: 1 };
    c.walk(4);
    c.comet(day);
    const comet = c.save();
    expect(ok(checkSave(before, comet, c.clock.now(), 'p')).summary.wildWins).toBe(0);
    expect(comet.world.quest!.flags).toContain(`comet:${day}`);
    const otherDay = structuredClone(comet);
    otherDay.battles[0].comet = '2026-01-01';
    expect(checkSave(before, otherDay, c.clock.now(), 'p').ok).toBe(false);
    c.walk(4);
    c.comet(day);
    refused(checkSave(stored(comet), c.save(), c.clock.now(), 'p'), 'comet');
    // AW.10: the space suit look needs all six Star badges (this pupil has five).
    const suit = structuredClone(comet);
    suit.world.look = 'space-suit';
    refused(checkSave(before, suit, c.clock.now(), 'p'), 'look');
  });
});

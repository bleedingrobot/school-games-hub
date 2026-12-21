/** Reel Bay's crab team and beat races: the same taps give the same race, training and cups pay out right, and the server marks both. */
import { expect, it } from 'vitest';
import { CUPS, RACES_A_CUP, botTaps, decodeTaps, encodeTaps, makeChart, replayRace, standings, type RaceSetup } from './beat';
import { readProgress, type Progress } from './collection';
import { memoryServices } from './memoryServices';
import { markQuestion, seededRandom } from '../maths/serverQuestions';
import { handleReel } from './server';
import { FEED_TRAINS, TRAINS_A_DAY } from './team';

const setup = (seed: string, cup: number, level = 0): RaceSetup => ({ seed, cup, crab: 'redcrab', speed: level, rhythm: level, grit: level, boosted: true, gentle: false });
const placeOf = (s: RaceSetup, skill: number, sloppy: number) => standings(replayRace(s, botTaps(s, skill, sloppy, true))).findIndex((r) => r.who === 'you');

it('a race plays the same again from its text, rewards rhythm and training, and always leaves time between taps', () => {
  for (let cup = 0; cup < CUPS.length; cup++) {
    const s = setup(`same${cup}`, cup);
    const taps = botTaps(s, 0.95, 60, true);
    expect(decodeTaps(encodeTaps(taps))).toEqual(taps);
    const a = replayRace(s, taps);
    expect(replayRace(s, taps).runners.map((r) => [r.x, r.done])).toEqual(a.runners.map((r) => [r.x, r.done]));
    const chart = makeChart(s.seed, cup);
    for (const key of ['L', 'R']) {
      const own = chart.filter((n) => n.key === key);
      // The same claw is never asked for twice within 240 ms.
      expect(Math.min(...own.slice(1).map((n, i) => n.ms - own[i].ms))).toBeGreaterThanOrEqual(240);
    }
    const seeds = Array.from({ length: 24 }, (_, i) => `r${i}`);
    const wins = (level: number, skill: number, sloppy: number) => seeds.filter((x) => placeOf(setup(x, cup, level), skill, sloppy) === 0).length;
    expect(wins(0, 0.98, 60)).toBeGreaterThan(17);
    expect(wins(3, 0.88, 110)).toBeGreaterThanOrEqual(wins(0, 0.88, 110));
    expect(wins(0, 0, 0)).toBe(0);
  }
  for (const nope of ['1', 'zL', '1kL,', '1kQ', 'zzzzL', 5]) if (nope !== 'zL') expect(decodeTaps(nope)).toBeNull();
});

it('the server trains, feeds, dresses and races crabs, and a won cup gives its hat and opens the next', async () => {
  const clock = { now: Date.UTC(2026, 11, 1, 0, 0, 0) };
  const services = memoryServices({ now: () => clock.now, random: seededRandom('crabs') });
  const call = async (body: Record<string, unknown>) => (await handleReel(services, 'kid', body)).body as Record<string, any>;
  const saved = (): Progress => readProgress(services.data.players.kid?.progress);
  const crab = async (item: string, right = true) => {
    const asked = await call({ type: 'shop', crab: item });
    if (!asked.ask) return asked;
    expect(JSON.stringify(asked.progress)).not.toContain('"ask"');
    const { answer } = markQuestion(saved().ask!.question)!;
    return call({ type: 'shop', answer: right ? answer : answer + 1, ms: 1000 });
  };
  await call({ type: 'load' });
  services.data.players.kid = { version: 1, progress: { ...saved(), trips: 1, coins: 100 } };
  // Only the crab on loan can race until others are caught.
  expect((await crab('train:redcrab:speed')).code).toBe('crab');
  expect((await crab('train:hermit:speed', false)).bought).toBe(false);
  for (let i = 0; i < TRAINS_A_DAY; i++) expect((await crab('train:hermit:speed')).bought).toBe(true);
  expect((await crab('train:hermit:speed')).code).toBe('tired');
  expect((await call({ type: 'crab', do: 'feed', crab: 'hermit' })).progress.coins).toBe(90);
  for (let i = 0; i < FEED_TRAINS; i++) await crab('train:hermit:rhythm');
  expect([(await crab('train:hermit:grit')).code, saved().team.coach]).toEqual(['tired', 3]);
  expect((await call({ type: 'crab', do: 'hat', crab: 'hermit', hat: 'party' })).code).toBe('bad');
  await crab('hat:party');
  expect((await call({ type: 'crab', do: 'hat', crab: 'hermit', hat: 'party' })).progress.team.crabs.hermit.hat).toBe('party');
  expect([(await crab('hat:crown')).code, (await crab('race:hermit:1')).code]).toEqual(['cup-hat', 'cup']);
  // Three good races win the first cup.
  for (let race = 0; race < RACES_A_CUP; race++) {
    await crab('race:hermit:0', race !== 1);
    const { open } = saved().team;
    expect([open!.boosted, open!.speed]).toEqual([race !== 1, 2]);
    const taps = encodeTaps(botTaps(open!, 0.99, 40, true));
    // Too quick to be a real race: nothing is paid and it can still be run.
    expect((await call({ type: 'crab', do: 'race', taps })).code).toBe('no-race');
    clock.now += 60_000;
    const r = await call({ type: 'crab', do: 'race', taps });
    expect(r.race).toMatchObject({ race, place: 0, coins: race === 2 ? 30 + CUPS[0].bonus : 30 });
    expect((await call({ type: 'crab', do: 'race', taps })).code).toBe('no-race');
  }
  const { team, races } = saved();
  expect([team.stars[0], team.cups, team.run, team.hats, races.wins]).toEqual([3, 1, null, ['party', 'sunhat'], 3]);
  expect(team.streak).toBeGreaterThan(9);
  await crab('race:hermit:1');
  expect(saved().team.open?.cup).toBe(1);
});

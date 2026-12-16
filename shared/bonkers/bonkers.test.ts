// Smash Quest's rules (docs/BONKERS-PLAN.md): the fight replay, today's quests and adventures waiting, and the rewards.
// The pace across a season is the sim's job (npm run bonkers:sim), not a test.
import { describe, expect, it } from 'vitest';
import { ADVENTURES_A_DAY, GENTLE_ADVENTURES, HEARTS, LEGEND_STARS, SURPRISES, MAX_SAVED_ADVENTURES, POINTS, STARS, TOUGH } from './config';
import { legendRank, zoneById } from './content';
import {
  adventuresWaiting, buyItem, chestPiece, wearItem, emptyProgress, heroPower, makeAdventure, parseQuest, questOptions, replay, rewardsFor,
  startHearts, starsToTrainer, type Mark, type Progress,
} from './engine';

// A hero past their gentle first adventures (GENTLE_ADVENTURES), so the fights follow the usual rules.
const hero = (over: Partial<Progress> = {}): Progress => {
  const p = emptyProgress();
  return { ...p, hero: { cls: 'knight', look: 'girl' }, stats: { ...p.stats, adventures: GENTLE_ADVENTURES }, ...over };
};
const rights = (n: number, special = false): Mark[] => Array.from({ length: n }, (_, i) => ({ right: true, special: special && i === 0 }));

describe('Smash Quest rules', () => {
  it('the hero smashes on their own, boosts smash hard, the older rules (one right answer wins) and the tougher rules 2 (the monster can win), and a special move works once a fight', () => {
    const quest = parseQuest('laundry:wins:4:0')!;
    expect(makeAdventure(123, quest, hero())).toEqual(makeAdventure(123, quest, hero())); // the same seed, the same fights
    const older = (a: ReturnType<typeof makeAdventure>) => ({ ...a, rules: undefined, moments: a.moments?.map(({ autos, boost }) => ({ autos, boost })) });
    const adv = older(makeAdventure(123, quest, hero()));
    expect(adv.foes).toHaveLength(4);
    const power = heroPower(hero());
    const first = adv.foes[0];

    // Three wrong answers in a row: smashed, with only the hero's own smashes landing (never the last one), and on to the next fight.
    const bonked = replay(adv, [{ right: false, special: false }, { right: false, special: false }, { right: false, special: false }]);
    expect(bonked.results[0]).toMatchObject({ outcome: 'bonked', questions: 3, rights: 0 });
    expect(bonked.blows.every((b) => b.ouch && b.hit === 0 && b.auto >= 0)).toBe(true);
    expect(bonked.results[0].outcome).toBe('bonked');
    expect(bonked).toMatchObject({ fight: 1, hearts: HEARTS, stars: STARS.bonked });

    // Each question has a surprise boost (×2, ×3 or ×10), and the Kitchen Knight's special triples it, once a fight.
    expect(adv.moments?.every((m) => [2, 3, 10].includes(m.boost) && m.autos >= 4 && m.autos <= 8)).toBe(true);
    const whack = replay(adv, [{ right: true, special: true }, { right: true, special: true }]);
    expect(whack.blows[0]).toMatchObject({ special: true, hit: power * 3 * adv.moments![0].boost });
    // (A big boost can finish the monster at once: the special is then fresh for the next fight.)
    expect(whack.blows[0].ended !== null || !whack.blows[1].special).toBe(true);

    // One question a fight: the hero's own smashes set it up, so one right answer always wins.
    const one = replay(adv, [{ right: true, special: false }]);
    expect(one.results[0]).toMatchObject({ outcome: 'won', questions: 1 });
    expect(one.blows[0].auto).toBeGreaterThan(0);

    // Pirate Granny's Wool Whirlwind: the monster can't bonk back for 2 questions, even when wrong.
    const granny = older(makeAdventure(123, quest, hero({ hero: { cls: 'granny', look: 'animal' } })));
    const calm = replay(granny, [{ right: false, special: true }, { right: false, special: false }, { right: false, special: false }]);
    expect(calm.blows.map((b) => b.ouch)).toEqual([false, false, true]);
    // The monster swings twice before questions 1 and 3 (tied up for 2), and bonks back on the wrong third answer.
    expect(calm.blows.map((b) => b.swung)).toEqual([2, 0, 2]);
    expect(calm.hearts).toBe(HEARTS - 6);
    expect(first.hp).toBeGreaterThan(power); // never a one-hit fight without a special

    // Tougher fights (rules 2, new adventures): a boost too small leaves the monster standing to smash back, and that can lose the fight.
    const tough = makeAdventure(123, quest, hero());
    expect(tough.rules).toBe(2);
    expect(tough.moments?.every((m) => (TOUGH.finish as readonly number[]).includes(m.finish!) && (TOUGH.counter as readonly number[]).includes(m.counter!))).toBe(true);
    // Find a question whose boost is too small to finish: a right answer hits, the monster stands and smashes back.
    const slot = tough.moments!.findIndex((m) => m.boost < m.finish!);
    const marks: Mark[] = Array.from({ length: slot + 1 }, () => ({ right: true, special: false }));
    const r = replay(tough, marks);
    const short = r.blows.find((b) => b.slot === slot)!;
    if (short.ended === null) {
      expect(short).toMatchObject({ right: true, hit: power * tough.moments![slot].boost, ouch: true, hurt: tough.moments![slot].counter });
    }
    // A boost big enough finishes it: no smash back.
    const big = tough.moments!.findIndex((m) => m.boost >= m.finish!);
    const won = replay(tough, Array.from({ length: big + 1 }, () => ({ right: true, special: false }))).blows.find((b) => b.slot === big);
    if (won && won.foeHp === 0) expect(won).toMatchObject({ ended: 'won', ouch: false, hurt: 0 });
    // Wrong answers smash back harder and lose the fight fast.
    const lost = replay(tough, [{ right: false, special: false }, { right: false, special: false }]);
    expect(lost.results[0]).toMatchObject({ outcome: 'bonked' });
    expect(lost.blows[0].hurt).toBe(tough.moments![0].counter! + 2);
    expect(startHearts(tough, false)).toBe(TOUGH.hearts);
    // A lost fight still gives a consolation sticker.
    expect(lost.stickers).toBe(lost.results.filter((x) => x.outcome === 'bonked').length);

    // A new pupil's first adventures are gentle: wrong answers never take the last heart, and any right answer wins.
    const gentle = makeAdventure(123, quest, { ...hero(), stats: { ...hero().stats, adventures: 0 } });
    expect(gentle.gentle).toBe(true);
    const soft = replay(gentle, [...Array.from({ length: 6 }, () => ({ right: false, special: false })), { right: true, special: false }]);
    expect(soft.blows.slice(0, 6).every((b) => b.hearts >= 1 && b.ended === null)).toBe(true);
    expect(soft.results[0]).toMatchObject({ outcome: 'won' });
    expect(makeAdventure(123, quest, hero()).gentle).toBeUndefined();

    // C3 monster surprises: golden monsters, quirks and wandering events come from their own seed, never the boss or big one.
    const advs = Array.from({ length: 400 }, (_, i) => makeAdventure(1000 + i, quest, hero()));
    const foes = advs.flatMap((x) => x.foes);
    expect(foes.some((f) => f.golden) && foes.some((f) => f.quirk === 'armoured') && advs.some((x) => x.event)).toBe(true);
    expect(advs.every((x) => !x.event || x.event.after < x.foes.length - 1)).toBe(true);
    const allRight = (x: ReturnType<typeof makeAdventure>) => replay(x, Array.from({ length: 40 }, () => ({ right: true, special: false })));
    // A golden monster smashed: 5 stickers and a gold Monster Book page.
    const goldAdv = advs.find((x) => x.foes[0].golden && !x.foes[0].quirk)!;
    const goldRun = allRight(goldAdv);
    if (goldRun.results[0].outcome === 'won') {
      expect(goldRun.results[0].stickers).toBe(1 + SURPRISES.goldenStickers);
      expect(rewardsFor(hero(), goldRun).progress.goldBook?.[goldAdv.foes[0].id]).toBe(1);
    }
    // Armoured: the first finishing blow only knocks the armour off, with no smash back.
    const armAdv = advs.find((x) => x.foes[0].quirk === 'armoured')!;
    const crack = allRight(armAdv).blows.find((b) => b.cracked)!;
    expect(crack).toMatchObject({ foeHp: 1, hurt: 0, ended: null });
    // Sleepy: no swing before its first question. Show-off: the first right answer always finishes it.
    const sleepy = advs.find((x) => x.foes[0].quirk === 'sleepy')!;
    expect(allRight(sleepy).blows[0].swung).toBe(0);
    const show = advs.find((x) => x.foes[0].quirk === 'showoff')!;
    expect(allRight(show).blows[0].ended).toBe('won');
    // A Thief that wins takes the consolation sticker.
    const thief = advs.find((x) => x.foes[0].quirk === 'thief' && !x.foes[0].golden)!;
    expect(replay(thief, [{ right: false, special: false }, { right: false, special: false }]).results[0]).toMatchObject({ outcome: 'bonked', stickers: 0 });
    // A picnic between fights: 2 more hearts for the next fight.
    const picnic = advs.find((x) => x.event?.kind === 'picnic' && x.event.after === 0)!;
    const afterPicnic = replay(picnic, Array.from({ length: allRight(picnic).blows.findIndex((b) => b.ended) + 1 }, () => ({ right: true, special: false })));
    expect(afterPicnic.maxHearts).toBe(TOUGH.hearts + SURPRISES.picnicHearts);
  });

  it('two quests a day, the same all day; adventures wait for missed school days but never more than MAX_SAVED_ADVENTURES', () => {
    const a = questOptions('pupil-a', '2026-11-30', 1);
    expect(questOptions('pupil-a', '2026-11-30', 1)).toEqual(a);
    expect(a.every((q) => parseQuest(q.id)?.id === q.id)).toBe(true);
    expect(a[0].id).not.toBe(a[1].id);
    // Level 5: the newest zone is always one of the two, and both zones are open (C4: a new zone at every level).
    const later = questOptions('pupil-a', '2026-11-30', 5);
    expect(later[0].zone).toBe('beach');
    expect(later.every((q) => (zoneById(q.zone)?.opens ?? 99) <= 5)).toBe(true);
    // C2: on Wednesdays Granny's Mystery Door offers a sneak peek into the next zone.
    expect(questOptions('pupil-a', '2026-12-02', 5)[1].zone).toBe('supermarket');
    expect(questOptions('pupil-a', '2026-12-02', 10).every((q) => (zoneById(q.zone)?.opens ?? 99) <= 10)).toBe(true);
    expect(parseQuest('moon:wins:4:0')).toBeNull();
    expect(parseQuest('laundry:wins:9:0')).toBeNull();

    // Used today's on Monday: none left Monday, two on Tuesday; a weekend adds nothing; a week off gives the most.
    const used = { credits: 0, creditDay: '2026-11-30' }; // a Monday
    expect(adventuresWaiting({ credits: 0, creditDay: null }, '2026-11-29')).toBe(ADVENTURES_A_DAY); // first visit, even on a Sunday
    expect(adventuresWaiting(used, '2026-11-30')).toBe(0);
    expect(adventuresWaiting(used, '2026-12-01')).toBe(ADVENTURES_A_DAY);
    expect(adventuresWaiting({ credits: 0, creditDay: '2026-12-04' }, '2026-12-06')).toBe(0); // Friday to Sunday
    expect(adventuresWaiting(used, '2026-12-08')).toBe(MAX_SAVED_ADVENTURES);
  });

  it('stars fill the bar, the trainer levels you up, chests give better gear, and points never come from maths results', () => {
    const p = hero({ stars: starsToTrainer(1) - 3 });
    const adv = makeAdventure(7, parseQuest('laundry:wins:4:1')!, p);
    let marks: Mark[] = [];
    let r = replay(adv, marks);
    while (r.phase !== 'done') {
      marks = [...marks, ...rights(1, true)];
      r = replay(adv, marks);
    }
    expect(r).toMatchObject({ trainerMet: true, trainerWon: true, questDone: true });
    expect(r.results.at(-1)).toMatchObject({ trainer: true, outcome: 'won' });
    const got = rewardsFor(p, r);
    expect(got.levelUp).toBe(2);
    expect(got.progress.level).toBe(2);
    expect(got.gear).toEqual(['weapon-1', 'shoes-1']); // two chests: the quest and the trainer
    expect(heroPower(got.progress)).toBeGreaterThan(heroPower(p));
    expect(got.points).toBe(4 * POINTS.fightWon + POINTS.quest + POINTS.trainer);
    expect(chestPiece(4 * 6)).toBeNull(); // every slot gold: chests give stickers instead

    // The trainer bonks you: no level, the bar stays full, so they're waiting next time.
    const adv2 = makeAdventure(7, parseQuest('laundry:wins:4:1')!, p);
    let m2: Mark[] = [];
    let r2 = replay(adv2, m2);
    while (r2.phase === 'fight') { m2 = [...m2, { right: true, special: false }]; r2 = replay(adv2, m2); }
    expect(r2.hearts).toBe(startHearts(adv2, true));
    while (r2.phase !== 'done') { m2 = [...m2, { right: false, special: false }]; r2 = replay(adv2, m2); }
    const lost = rewardsFor(p, r2);
    expect(lost.levelUp).toBeNull();
    expect(lost.progress.stars).toBe(starsToTrainer(1));

    // C6: past level 10 the stars keep counting into Legend ranks; C5: zones with every page filled are counted.
    const top = hero({ level: 10, stars: LEGEND_STARS - 2 });
    const legend = rewardsFor(top, { ...r2, stars: 5, trainerMet: false, trainerWon: false });
    expect(legend.progress).toMatchObject({ legend: 1, stars: 3 });
    expect(legendRank(6)?.name).toBe('Rainbow Legend ×2');
    expect(rewardsFor(hero({ book: { 'sock-goblin': 1, 'lint-monster': 1, 'angry-pegs': 1, 'odd-sock-king': 1 } }), r2).progress.zonesDone).toBe(1);
  });
});

import { nextBossWords, seasonView } from './season';

describe('season timeline', () => {
  it('puts a boss on each Friday and the mega boss on the last, from the school clock', () => {
    // Douglas Park: season 1 began Sunday 18 Oct 2026, 35 days; season 2 began 22 Nov.
    const v = seasonView({ start: '2026-10-18', days: 35 }, '2026-11-28')!;
    expect(v.number).toBe(2);
    expect(v.day).toBe(7);
    expect(v.stops.map((s) => s.date)).toEqual(['2026-11-27', '2026-12-04', '2026-12-11', '2026-12-18', '2026-12-25']);
    expect(v.stops.map((s) => s.state)).toEqual(['beaten-time', 'next', 'later', 'later', 'later']);
    expect(v.stops[4].kind).toBe('mega');
    expect(nextBossWords(v)).toMatch(/^Friday boss in 6 days: /);
    expect(seasonView({ start: '2026-10-18', days: 35 }, '2026-10-01')).toBeNull();
    expect(seasonView(null, '2026-11-28')).toBeNull();
  });

  it('the sticker shop sells each hat or pet once for stickers, wears what you buy, and the Monster Book counts the monsters smashed', () => {
    const p = hero({ stickers: 12 });
    expect(buyItem(p, 'hat-golden-crown')).toBeNull(); // too dear
    expect(buyItem(p, 'nope')).toBeNull();
    const a = buyItem(p, 'hat-paper-crown')!;
    expect(a).toMatchObject({ stickers: 7, owned: ['hat-paper-crown'], hat: 'hat-paper-crown' });
    expect(buyItem(a, 'hat-paper-crown')).toBeNull(); // once
    expect(wearItem(a, 'hat', null)!.hat).toBeNull();
    expect(wearItem(a, 'pet', 'hat-paper-crown')).toBeNull(); // a hat isn't a pet
    expect(wearItem(a, 'hat', 'hat-wizard')).toBeNull(); // not bought
    const quest = parseQuest('laundry:wins:4:0')!;
    const adv = makeAdventure(7, quest, hero());
    const r = replay(adv, rights(60));
    const book = rewardsFor(hero({ book: { 'sock-goblin': 2 } }), r).progress.book!;
    const won = r.results.filter((x) => !x.trainer && x.outcome === 'won');
    expect(Object.values(book).reduce((s, n) => s + n, 0)).toBe(2 + won.length);
  });
});

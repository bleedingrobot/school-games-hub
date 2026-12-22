#!/usr/bin/env node
/**
 * Pretend pupils play Valor Party (src/games/valor/arena/) from the first boss to the last, with the game's own rules and no
 * screen: every boss, Hard, and Boss Rush. Run after changing a boss, a hero or the rules:
 *
 *   node scripts/valor-play.mjs [careers=6] [hard] [rush]
 *
 * It prints, for each pretend pupil, how many goes each boss took, how long a win lasts and the stars, and ends with an error
 * if the steady pupil needs more than 3 goes on average (the new one more than 5), or a boss takes too long.
 */
import { createBattle } from '../src/games/valor/arena/src/engine/state.js';
import { step } from '../src/games/valor/arena/src/engine/step.js';
import { TICK } from '../src/games/valor/arena/src/engine/constants.js';
import { summarize } from '../src/games/valor/arena/src/engine/result.js';
import { everybodyUp } from '../src/games/valor/arena/src/engine/moments.js';
import { isSealed } from '../src/games/valor/arena/src/engine/statuses.js';
import { BOSSES, BOSS_BY_ID } from '../src/games/valor/arena/src/data/bosses.js';
import { DIFFICULTY_HARD, DIFFICULTY_NORMAL } from '../src/games/valor/arena/src/data/hard.js';
import { getAutoCastCommands } from '../src/games/valor/arena/src/game/assist.js';
import { getCoachPrompt } from '../src/games/valor/arena/src/game/coach.js';
import { resolveBossDef } from '../src/games/valor/arena/src/game/difficulty.js';
import { buildBattleConfig } from '../src/games/valor/arena/src/game/party.js';
import { applyBattleResult, gainXp, inspireStacksFor, joinTeam, upgradeSkill } from '../src/games/valor/arena/src/game/progression.js';
import { nextRushBoss, restTeam, rushBossDef, startRush } from '../src/games/valor/arena/src/game/rush.js';
import { evaluateStars } from '../src/games/valor/arena/src/game/stars.js';
import { readyParty } from '../src/games/valor/arena/src/game/suggest.js';
import { createNewSave } from '../src/games/valor/arena/src/save/schema.js';

/**
 * react: seconds to press what the red bar asks; answers: how often they do; big: seconds a ready big skill waits;
 * right: how often a maths question is answered right; asks: whether they press the gold buttons.
 */
const PUPILS = {
  still: { react: 9, answers: 0, big: 20, right: 0.1, asks: false },
  new: { react: 2.2, answers: 0.45, big: 8, right: 0.55, asks: true },
  steady: { react: 1.4, answers: 0.75, big: 3, right: 0.75, asks: true },
  quick: { react: 0.7, answers: 1, big: 1, right: 0.95, asks: true },
};
const POWER_FROM = 12;
const AGAIN_AFTER = 20;
const MAX_TRIES = 12;
const MAX_SECONDS = 400;
const LIMITS = { still: 8, new: 5, steady: 3 };
const LONGEST_WIN = 170;

let seed = 1;
const random = () => {
  seed = (seed * 48271) % 2147483647;
  return seed / 2147483647;
};
const average = (list) => list.reduce((sum, n) => sum + n, 0) / Math.max(1, list.length);

/** One battle. Hints (after a loss, or on the first bosses) make a pupil press the right thing more often and sooner. */
function battle(save, boss, difficulty, partyIds, pupil, { stacks = 0, hints = false, hp = {}, revive = true } = {}) {
  let state = createBattle(buildBattleConfig({ save, boss, difficulty, partyIds, inspireStacks: stacks, seed: Math.floor(random() * 1e9), formationId: 'balanced' }));
  state = { ...state, heroes: state.heroes.map((hero) => ({ ...hero, hp: Math.round(hero.maxHp * (hp[hero.id] ?? 1)) })) };
  const answers = hints ? Math.max(0.85, pupil.answers) : pupil.answers;
  const react = hints ? Math.min(1.2, pupil.react) : pupil.react;
  const next = { power: POWER_FROM, heal: 0 };
  const readyAt = new Map();
  let prompt = '';
  let pressAt = Infinity;
  let revived = !revive;
  for (;;) {
    while (state.outcome === null && state.time < MAX_SECONDS) {
      const commands = getAutoCastCommands(state);
      const want = getCoachPrompt(state);
      const key = want ? `${want.heroId ?? want.enemyId}:${want.skillIndex}:${want.need}` : '';
      if (key !== prompt) {
        prompt = key;
        pressAt = key && random() < answers ? state.time + react : Infinity;
      }
      if (want && state.time >= pressAt) {
        commands.push(want.kind === 'focus' ? { type: 'focus', enemyId: want.enemyId } : { type: 'cast', heroId: want.heroId, skillIndex: want.skillIndex });
        pressAt = Infinity;
      }
      for (const hero of state.heroes) {
        const helper = hero.def.skills[1].responds.some((r) => ['heal', 'mitigate', 'cleanse'].includes(r));
        if (!hero.alive || isSealed(hero) || hero.cooldowns[1] > 0 || helper) readyAt.delete(hero.id);
        else if (!readyAt.has(hero.id)) readyAt.set(hero.id, state.time + pupil.big);
        else if (state.time >= readyAt.get(hero.id)) commands.push({ type: 'cast', heroId: hero.id, skillIndex: 1 });
      }
      const share = average(state.heroes.map((hero) => hero.hp / hero.maxHp));
      const ask = (kind, command) => {
        const right = random() < pupil.right;
        next[kind] = right ? Infinity : state.time + AGAIN_AFTER;
        if (right) commands.push({ type: command });
      };
      if (pupil.asks && state.time >= next.power) ask('power', 'fullPower');
      if (pupil.asks && share < 0.5 && state.time >= next.heal) ask('heal', 'teamHeal');
      state = step(state, TICK, commands).state;
    }
    if (state.outcome === 'win' || revived || state.time >= MAX_SECONDS) break;
    revived = true;
    if (random() >= pupil.right) break;
    state = everybodyUp(state);
  }
  return { state, revived };
}

function spendPoints(save, partyIds) {
  let next = save;
  for (let round = 0; round < 3; round += 1) {
    for (const id of partyIds) for (const index of [0, 1]) next = upgradeSkill(next, id, index).save ?? next;
  }
  return next;
}

function career(name) {
  const pupil = PUPILS[name];
  let save = createNewSave(0);
  const rows = {};
  const play = (base, difficulty, hintsFrom) => {
    const row = { tries: 0, seconds: 0, stars: 0 };
    let losses = 0;
    while (row.tries < MAX_TRIES) {
      row.tries += 1;
      const boss = resolveBossDef(base, { difficulty, teamLevel: save.teamLevel });
      const partyIds = readyParty(save, boss);
      const stacks = difficulty === DIFFICULTY_HARD ? 0 : inspireStacksFor(losses);
      const { state } = battle(save, boss, difficulty, partyIds, pupil, { stacks, hints: losses > 0 || hintsFrom });
      const result = summarize(state);
      const stars = evaluateStars(result, boss);
      const applied = applyBattleResult(save, boss, result, stars, 0, difficulty);
      save = applied.save;
      if (result.outcome === 'win') {
        for (const id of applied.summary.unlockedHeroes) while (!save.heroes[id].unlocked) if (random() < pupil.right) save = joinTeam(save, id);
        if (random() < pupil.right) save = gainXp(save, applied.summary.xpGained, 1);
        row.seconds = state.time;
        row.stars = stars.filter(Boolean).length;
        save = spendPoints(save, partyIds);
        return row;
      }
      losses += 1;
      save = spendPoints(save, partyIds);
    }
    return row;
  };
  BOSSES.forEach((boss, i) => {
    const row = play(boss, DIFFICULTY_NORMAL, i < 3);
    row.level = save.teamLevel;
    if (row.seconds === 0) save = { ...save, bosses: { ...save.bosses, [boss.id]: { ...save.bosses[boss.id], cleared: true } } };
    rows[boss.id] = row;
  });
  if (process.argv.includes('hard')) for (const boss of BOSSES) rows[`${boss.id} hard`] = play(boss, DIFFICULTY_HARD, false);
  const rush = [];
  if (process.argv.includes('rush')) {
    for (const beaten of [3, 9, 21]) {
      const early = { ...save, teamLevel: Math.max(6, BOSSES[beaten - 1].recommendedLevel), bosses: Object.fromEntries(BOSSES.map((b, i) => [b.id, { ...save.bosses[b.id], cleared: i < beaten }])) };
      let run = startRush(early, readyParty(early, BOSSES[beaten - 1]), 'balanced', random);
      let seconds = 0;
      for (;;) {
        const boss = rushBossDef(BOSS_BY_ID[run.bossId], early.teamLevel, run.n);
        const { state, revived } = battle(early, boss, DIFFICULTY_NORMAL, run.partyIds, pupil, { hp: run.hp, revive: !run.revived });
        seconds += state.time;
        if (state.outcome !== 'win') break;
        run = { ...run, n: run.n + 1, revived: run.revived || revived, hp: restTeam(state) };
        run = { ...run, ...nextRushBoss(early, run, random) };
      }
      rush.push({ beaten, n: run.n, seconds });
    }
  }
  return { rows, rush };
}

const careers = Number(process.argv[2]) || 6;
const problems = [];
for (const name of Object.keys(PUPILS)) {
  const all = Array.from({ length: careers }, () => career(name));
  console.log(`\n${name} pupil, ${careers} times through (goes, seconds for a win, stars, level)`);
  for (const id of Object.keys(all[0].rows)) {
    const rows = all.map((one) => one.rows[id]);
    const tries = average(rows.map((r) => r.tries));
    const seconds = average(rows.map((r) => r.seconds));
    console.log(`  ${id.padEnd(24)} ${tries.toFixed(1).padStart(5)} ${seconds.toFixed(0).padStart(5)}s ${average(rows.map((r) => r.stars)).toFixed(1).padStart(5)}★  ${rows[0].level ?? ''}`);
    if (!id.endsWith('hard') && tries > (LIMITS[name] ?? 2)) problems.push(`${id}: the ${name} pupil needs ${tries.toFixed(1)} goes`);
    if (!id.endsWith('hard') && seconds > LONGEST_WIN) problems.push(`${id}: a win takes the ${name} pupil ${seconds.toFixed(0)} seconds`);
  }
  if (all[0].rush.length) all[0].rush.forEach((_, i) => console.log(`  rush with ${all[0].rush[i].beaten} beaten: ${average(all.map((one) => one.rush[i].n)).toFixed(1)} bosses, ${average(all.map((one) => one.rush[i].seconds)).toFixed(0)}s`));
}
if (problems.length) {
  console.error(`\n${problems.join('\n')}`);
  process.exit(1);
}

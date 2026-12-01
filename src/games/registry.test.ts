import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ALL_GAMES, GAMES, POWER_CLASH_ON, findGame } from './registry';
import { BOT_LEVELS, isBotLevel, isRanked } from './types';

describe('game registry', () => {
  it('has chess, checkers, Wormholes & Black Holes, 101, Gem Keep, Power Clash, Maths Monsters, Dragon Maths, Clan Quest, Marble Rush, Bond Match, Mine Runner, Archery Challenge, Star Trader, Diamond Drop, Sky Isles, Royal Decree, Glyph Gates, the Order Up! activity, Goblin Storm, Circuit Racer and Class Showdown (Kingdom Keeper is off, kept for teachers)', () => {
    expect(GAMES.map((g) => g.id)).toEqual(['chess', 'checkers', 'space', '101', 'gem-keep', 'power-clash', 'monsters', 'dragon-maths', 'clan-quest', 'marble', 'bond-match', 'mine', 'archery', 'trader', 'diamond', 'isles', 'decree', 'robin', 'pipi', 'beanstalk', 'korora', 'tui', 'weka', 'parrot', 'hop', 'lizard', 'pigeon', 'swamphen', 'toonflap', 'glyph', 'orderup', 'goblinstorm', 'circuit', 'showdown', 'classlive', 'starweb', 'bonkers', 'potion', 'neonjump']);
  });

  it('shows Power Clash on the dashboard while the switch is on', () => {
    expect(POWER_CLASH_ON).toBe(true);
    expect(findGame('power-clash')?.name).toBeDefined();
  });

  it('keeps Wormholes & Black Holes and 101 off the rankings', () => {
    expect(GAMES.filter(isRanked).map((g) => g.id)).toEqual(['chess', 'checkers']);
    expect(findGame('space')?.ranked).toBe(false);
    expect(findGame('101')?.ranked).toBe(false);
    expect(findGame('gem-keep')?.ranked).toBe(false);
    expect(findGame('monsters')?.ranked).toBe(false);
    expect(findGame('dragon-maths')?.ranked).toBe(false);
    expect(findGame('clan-quest')?.ranked).toBe(false);
    expect(findGame('bond-match')?.ranked).toBe(false);
  });

  it('gives every game a unique, URL-safe id, and every maths game notes its questions', () => {
    const ids = GAMES.map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9][a-z0-9-]*$/);

    // Every maths game notes the questions it shows (src/maths/questionLog.ts), so the teacher's Students tab ("Today: games
    // (questions)") and the skips page include it (James, 29 Nov 2026). The shared question box (QuestionModal, PracticalAsk)
    // notes by itself; a game with its own question screens calls noteQuestion once per question answered.
    // 'iron' only until its Stage 3 adds the maths crates (docs/prompts/iron-s3.md says to take it out then).
    const NO_MATHS = ['card101', 'checkers', 'chess', 'power-clash', 'iron'];
    const source = (dir: string): string =>
      readdirSync(dir)
        .map((name) => {
          const path = join(dir, name);
          if (statSync(path).isDirectory()) return source(path);
          return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? readFileSync(path, 'utf8') : '';
        })
        .join('');
    const silent = readdirSync(__dirname)
      .filter((n) => statSync(join(__dirname, n)).isDirectory() && !NO_MATHS.includes(n))
      .filter((n) => !/noteQuestion|QuestionModal|PracticalAsk|questionOpened/.test(source(join(__dirname, n))));
    expect(silent).toEqual([]);
  });

  it('puts every game in a dashboard group, with the Foundational games in learning order', () => {
    const inGroup = (group: string) => ALL_GAMES.filter((g) => g.group === group).map((g) => g.id);
    expect(inGroup('no-maths')).toEqual(['chess', 'checkers', '101', 'power-clash']);
    expect(inGroup('foundational')).toEqual(['robin', 'pipi', 'beanstalk', 'korora', 'tui', 'weka', 'parrot', 'hop', 'lizard', 'pigeon', 'swamphen']);
    expect(inGroup('easy-maths')).toEqual(['space', 'gem-keep', 'marble', 'bond-match', 'mine', 'archery', 'diamond', 'isles', 'decree', 'toonflap', 'goblinstorm', 'bonkers', 'neonjump']);
    expect(inGroup('complex-maths')).toEqual(['monsters', 'dragon-maths', 'clan-quest', 'trader', 'circuit', 'showdown', 'classlive', 'starweb', 'potion', 'kingdom']);
    // Activities have no group: they are listed on the Activities page, not the home page.
    expect(ALL_GAMES.filter((g) => !g.group).map((g) => g.id)).toEqual(['glyph', 'orderup']);
    expect(ALL_GAMES.filter((g) => g.activity).map((g) => g.id)).toEqual(['glyph', 'orderup']);
  });

  it('the games with a teacher switch and teacher parts say so themselves', () => {
    expect(ALL_GAMES.filter((g) => g.teacherSwitch).map((g) => g.id)).toEqual(['monsters', 'dragon-maths', 'clan-quest', 'bond-match', 'mine', 'archery', 'trader', 'diamond', 'isles', 'decree', 'robin', 'pipi', 'beanstalk', 'korora', 'tui', 'weka', 'parrot', 'hop', 'lizard', 'pigeon', 'swamphen', 'toonflap', 'glyph', 'orderup', 'goblinstorm', 'circuit', 'showdown', 'classlive', 'starweb', 'bonkers', 'potion', 'neonjump', 'kingdom']);
    // The teacher contract (docs/TEACHER-VIEW-PLAN.md, stage 3).
    expect(ALL_GAMES.filter((g) => g.teacher).map((g) => g.id)).toEqual(['space', 'gem-keep', 'monsters', 'dragon-maths', 'clan-quest', 'marble', 'bond-match', 'mine', 'archery', 'trader', 'diamond', 'isles', 'decree', 'robin', 'pipi', 'beanstalk', 'korora', 'tui', 'weka', 'parrot', 'hop', 'lizard', 'pigeon', 'swamphen', 'toonflap', 'glyph', 'orderup', 'goblinstorm', 'circuit', 'showdown', 'classlive', 'starweb', 'bonkers', 'potion', 'neonjump', 'kingdom']);
  });

  it('finds games by id', () => {
    expect(findGame('chess')?.name).toBe('Chess');
    expect(findGame('snakes')).toBeUndefined();
    expect(findGame(undefined)).toBeUndefined();
  });
});

describe('bot levels', () => {
  it('are Very Easy, Easy and Medium, and unknown levels are rejected', () => {
    expect(BOT_LEVELS.map((l) => l.label)).toEqual(['Very Easy', 'Easy', 'Medium']);
    expect(isBotLevel('easy')).toBe(true);
    expect(isBotLevel('impossible')).toBe(false);
    expect(isBotLevel(null)).toBe(false);
  });
});

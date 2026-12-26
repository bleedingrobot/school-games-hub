import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { migrationIds } from '../../scripts/migrationRows';
import { HUB_GAMES } from '../../shared/hubGames';
import { isNewGame, NEW_AT_ONCE, NEW_GAMES } from '../data/newGames';
import { ALL_GAMES, GAMES, POWER_CLASH_ON, WORD_GAME_LIST, findGame } from './registry';
import { BOT_LEVELS, isBotLevel, isRanked } from './types';

describe('game registry', () => {
  it('has every game the database knows, with unique URL-safe ids, maths notes, dashboard groups, teacher switches and parts (Kingdom Keeper is off, kept for teachers)', () => {
    // Nobody lists new games here: every game with a row in public.hub_games (its migration) has its folder and card, and the
    // other way round, so one lost in a merge shows up by name. These nine are from before that table; the last three are the
    // hub's own achievement groups, not games.
    const BEFORE_HUB_GAMES = ['chess', 'checkers', 'space', '101', 'gem-keep', 'power-clash', 'monsters', 'dragon-maths', 'clan-quest'];
    const NOT_GAMES = ['homework', 'quests', 'century', 'avatar'];
    const inDatabase = migrationIds('hub_games').filter((id) => !NOT_GAMES.includes(id) && !BEFORE_HUB_GAMES.includes(id));
    expect(ALL_GAMES.map((g) => g.id).sort()).toEqual([...BEFORE_HUB_GAMES, ...inDatabase].sort());
    // A game whose code switch is off must be named here, so none goes missing from the home page by accident.
    expect(ALL_GAMES.filter((g) => !GAMES.includes(g)).map((g) => g.id)).toEqual(['kingdom', ...WORD_GAME_LIST.map((g) => g.id)]);
    // Home page order is `order`, then id (two games built side by side may pick the same `order`).
    expect(GAMES.slice(0, 6).map((g) => g.id)).toEqual(['chess', 'checkers', 'space', '101', 'gem-keep', 'power-clash']);
    expect(GAMES.every((g, i) => i === 0 || GAMES[i - 1].order <= g.order)).toBe(true);
    // Power Clash shows while its switch is on; games are found by id.
    expect(POWER_CLASH_ON).toBe(true);
    expect(findGame('power-clash')?.name).toBeDefined();
    expect(findGame('chess')?.name).toBe('Chess');
    expect(findGame('snakes')).toBeUndefined();
    expect(findGame(undefined)).toBeUndefined();
    // Wormholes & Black Holes, 101 and the rest stay off the rankings.
    expect(GAMES.filter(isRanked).map((g) => g.id)).toEqual(['chess', 'checkers']);
    expect(findGame('space')?.ranked).toBe(false);
    expect(findGame('101')?.ranked).toBe(false);
    expect(findGame('gem-keep')?.ranked).toBe(false);
    expect(findGame('monsters')?.ranked).toBe(false);
    expect(findGame('dragon-maths')?.ranked).toBe(false);
    expect(findGame('clan-quest')?.ranked).toBe(false);
    expect(findGame('bond-match')?.ranked).toBe(false);
    {
    const ids = GAMES.map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9][a-z0-9-]*$/);

    // Every maths game notes the questions it shows (src/maths/questionLog.ts), so the teacher's Students tab ("Today: games
    // (questions)") and the skips page include it (James, 29 Nov 2026). The shared question box (QuestionModal, DuoQuestion, PracticalAsk)
    // notes by itself; a game with its own question screens calls noteQuestion once per question answered.
    const NO_MATHS = ['card101', 'checkers', 'chess', 'power-clash'];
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
      .filter((n) => !/noteQuestion|QuestionModal|DuoQuestion|PracticalAsk|questionOpened/.test(source(join(__dirname, n))));
    expect(silent).toEqual([]);

    // Every new game ranks its own best scores, not only achievements (James, 21 Dec 2026): rows in public.game_measures, added
    // by its migration (docs/game-guide/11-leaderboards.md).
    const migrations = join(__dirname, '../../supabase/migrations');
    const measures = readdirSync(migrations)
      .map((f) => readFileSync(join(migrations, f), 'utf8'))
      .flatMap((sql) => sql.split(/insert into public\.game_measures/).slice(1))
      .join('\n');
    expect(Object.keys(NEW_GAMES).filter((id) => !measures.includes(`('${id}', '`))).toEqual([]);
    // Only the newest 12 wear the "New" tag (never 20 because many share a day), never a game with one newer than it left out.
    const on = new Date('2026-12-23T00:00:00Z');
    const isNew = Object.keys(NEW_GAMES).filter((id) => NEW_GAMES[id] <= '2026-12-23' && isNewGame(id, on));
    expect(isNew.length).toBe(NEW_AT_ONCE);
    expect(isNew.filter((id) => NEW_GAMES[id] !== '2026-12-23')).toEqual([]);
    expect(isNewGame('hivebound', on)).toBe(false);
    }
    {
    // The word games are switched on with literacy, not one by one, and their teacher's view is the Literacy tab.
    const words = WORD_GAME_LIST;
    const inGroup = (group: string) => ALL_GAMES.filter((g) => g.group === group).map((g) => g.id);
    expect(inGroup('no-maths')).toEqual(['chess', 'checkers', '101', 'power-clash']);
    expect(inGroup('foundational')).toEqual(['robin', 'pipi', 'beanstalk', 'korora', 'tui', 'weka', 'parrot', 'hop', 'lizard', 'pigeon', 'swamphen']);
    // A new game's group agrees with its quests' list (shared/<id>/hub.ts); the older complex games are listed.
    const hubIds = new Set(HUB_GAMES.map((g) => g.id));
    expect(inGroup('complex-maths').filter((id) => !hubIds.has(id))).toEqual(['monsters', 'dragon-maths', 'clan-quest', 'trader', 'diamond', 'isles', 'potion', 'hollow', 'tinytown', 'cinderwatch', 'cozy', 'citty', 'hearthlight', 'thrill', 'kingdom']);
    for (const hub of HUB_GAMES) expect([hub.id, findGame(hub.id)?.name, findGame(hub.id)?.group]).toEqual([hub.id, hub.name, `${hub.maths}-maths`]);
    expect(ALL_GAMES.filter((g) => g.group && !['no-maths', 'easy-maths', 'complex-maths', 'foundational'].includes(g.group))).toEqual([]);
    // Activities have no group: they are listed on the Activities page, not the home page.
    expect(ALL_GAMES.filter((g) => !g.group && !words.includes(g)).map((g) => g.id)).toEqual(['glyph', 'orderup']);
    expect(ALL_GAMES.filter((g) => g.activity).map((g) => g.id)).toEqual(['glyph', 'orderup']);
    // The games with a teacher switch and teacher parts say so themselves.
    // Every other game has them, so a new game that forgets its switch or its teacher parts fails here.
    expect(ALL_GAMES.filter((g) => !g.teacherSwitch && !words.includes(g)).map((g) => g.id)).toEqual(['chess', 'checkers', 'space', '101', 'gem-keep', 'power-clash', 'marble']);
    // Bot levels are Very Easy, Easy and Medium, and unknown levels are rejected.
    expect(BOT_LEVELS.map((l) => l.label)).toEqual(['Very Easy', 'Easy', 'Medium']);
    expect([isBotLevel('easy'), isBotLevel('impossible'), isBotLevel(null)]).toEqual([true, false, false]);
    // The teacher contract (docs/TEACHER-VIEW-PLAN.md, stage 3).
    expect(ALL_GAMES.filter((g) => !g.teacher && !words.includes(g)).map((g) => g.id)).toEqual(['chess', 'checkers', '101', 'power-clash']);
    }
  });
});

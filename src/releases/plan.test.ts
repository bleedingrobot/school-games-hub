import { describe, expect, it } from 'vitest';
import { applyReleases } from '../data/gameReleases';
import { newFromDay } from '../data/newGames';
import { bannerOn, moveGame, oneAWeek, startOn, weeksOf, type PlannedGame } from './plan';

const g = (game: string, on: string | null, star = !!on): PlannedGame => ({ game, on, star });
const days = (games: PlannedGame[]) => weeksOf(games).map((w) => `${w.on} ${w.games.map((x) => x.game + (x.star ? '*' : '')).join(' ')}`);

describe('game releases', () => {
  it('plans one a week, moves games without losing a week, and advertises the right two', () => {
    const today = '2027-03-01';
    const games = [g('orbit', '2027-02-22'), g('golf', '2027-03-08'), g('claw', '2027-03-15'), g('bite', '2027-03-15', false), g('pom', null)];
    // Two stars swap; the game already out stays put when the rest are planned again or start later.
    expect(days(moveGame(games, 'claw', '2027-03-08'))).toEqual(['2027-02-22 orbit*', '2027-03-08 claw*', '2027-03-15 golf* bite']);
    expect(days(oneAWeek(games, '2027-03-08', today))).toEqual(['2027-02-22 orbit*', '2027-03-08 golf*', '2027-03-15 claw*', '2027-03-22 bite*', '2027-03-29 pom*']);
    expect(days(startOn(games, '2027-03-22', today))).toEqual(['2027-02-22 orbit*', '2027-03-22 golf*', '2027-03-29 claw* bite']);
    // A star with no day any more leaves its week to the quiet one.
    expect(days(moveGame(games, 'claw', null)).at(-1)).toBe('2027-03-15 bite*');
    expect(bannerOn(games, '2027-02-15')).toMatchObject({ now: null, next: { game: 'orbit' } });
    expect(bannerOn(games, today)).toMatchObject({ now: { game: 'orbit' }, next: { game: 'golf' } });
    expect(bannerOn(games, '2027-03-08')).toMatchObject({ now: { game: 'golf' }, next: { game: 'claw' } });
  });

  it('turns a held game off in the settings row, and calls a game new from the day it came out', () => {
    const row = { golf_enabled: true, orbit_enabled: true, releases: { held: ['golf_enabled'], heldGames: ['golf'], days: { orbit: '2027-02-22' }, now: null, next: null, waiting: null } };
    expect(applyReleases(row)).toMatchObject({ golf_enabled: false, orbit_enabled: true });
    expect(newFromDay('orbit')).toBe('2027-02-22');
    const none = { golf_enabled: true, releases: null };
    expect(applyReleases(none)).toBe(none);
    expect(newFromDay('orbit')).toBe('2026-12-22');
  });
});

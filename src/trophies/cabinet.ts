/**
 * The trophy cabinet's plain rules (docs/plans/profile/PLAN.md card P5): which game a trophy belongs to, the shelf order,
 * the "next to win" spots, and the words for each win. No screens here, so they are easy to test.
 */
import type { MyTrophy, TrophyPair, TrophyType, TrophyWin } from '../data/trophies';
import { ALL_GAMES, GAMES, WORD_GAME_LIST } from '../games/registry';
import type { GameDefinition } from '../games/types';

/** How many favourites a pupil can pick (the server keeps to the same number). */
export const MAX_FAVOURITES = 3;
/** How many grey "next to win" spots the cabinet shows. */
export const NEXT_SHOWN = 3;

/** Trophy `game` codes that are a home card's art id rather than its page id. */
const SAME_GAME: Record<string, string> = { lord: 'dragon-maths', clans: 'clan-quest', card101: '101' };

/** The game a trophy belongs to, or undefined for a hub-wide one ('hub') or a game this page doesn't know. */
export function trophyGame(game: string): GameDefinition | undefined {
  const id = SAME_GAME[game] ?? game;
  return ALL_GAMES.find((g) => g.id === id);
}

/** Where a trophy was won: the game's name, 'Training' for facts training (not a game card), else 'Games Hub'. */
export function trophyPlace(game: string): string {
  return trophyGame(game)?.name ?? (game === 'training' ? 'Training' : 'Games Hub');
}

/** The shelf: favourites first (in the pupil's order), then the rest in the server's shelf order. */
export function shelfOrder(trophies: MyTrophy[], favourites: string[]): MyTrophy[] {
  const picked = favourites.flatMap((id) => trophies.filter((t) => t.id === id));
  return [...picked, ...trophies.filter((t) => !favourites.includes(t.id))];
}

/**
 * Up to three grey spots, from games the pupil can see: hub-wide trophies, games with no teacher switch, and switched games
 * the class has on. `switchedOn` is null while the class's switches load (switched games wait, so nothing flashes up).
 * `words`: literacy is open to them, so the word games count too.
 */
export function nextSpots(next: TrophyType[], switchedOn: ReadonlySet<string> | null, words = false): TrophyType[] {
  return next
    .filter((t) => {
      if (t.game === 'hub') return true;
      const game = trophyGame(t.game);
      if (!game) return false;
      if (WORD_GAME_LIST.includes(game)) return words;
      if (!GAMES.includes(game)) return false;
      return !game.teacherSwitch || (switchedOn?.has(game.id) ?? false);
    })
    .slice(0, NEXT_SHOWN);
}

const DAY = new Intl.DateTimeFormat('en-NZ', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Pacific/Auckland' });

/** One win in a child's words: "Season 2 · 14 Nov 2026", "2026", "Step 2 · 3 Nov 2026" or just the day. */
export function winLine(trophy: Pick<TrophyType, 'repeat'>, win: TrophyWin): string {
  const day = DAY.format(new Date(win.at));
  switch (trophy.repeat) {
    case 'season':
      return `Season ${win.season} · ${day}`;
    case 'year':
      return `${win.year} · ${day}`;
    case 'steps':
      return `Step ${win.season} · ${day}`;
    default:
      return day;
  }
}

/** What winning it again would do, for the trophy's plaque. Null when there is nothing more to say. */
export function nextMetalLine(trophy: MyTrophy, season: number): string | null {
  if (trophy.repeat === 'once') return null;
  if (trophy.repeat === 'steps') return trophy.tier === 'gold' ? 'Gold! You reached the top step.' : 'Keep going to reach the next step.';
  const when = trophy.repeat === 'season' ? 'season' : 'year';
  const wonThisTime = trophy.repeat === 'season' ? trophy.wins.some((w) => w.season === season) : trophy.wins.some((w) => w.year === new Date().getFullYear());
  if (trophy.tier === 'gold') return `Gold! Each new ${when} you win it adds one to the count.`;
  const metal = trophy.tier === 'bronze' ? 'silver' : 'gold';
  return wonThisTime ? `Win it again next ${when} to make it ${metal}.` : `Win it again this ${when} to make it ${metal}!`;
}

/** "Gold", "Silver ×2"... the metal and, from two wins, how many. */
export function metalLabel(trophy: { tier: string; count: number }): string {
  const metal = trophy.tier[0].toUpperCase() + trophy.tier.slice(1);
  return trophy.count > 1 ? `${metal} ×${trophy.count}` : metal;
}

/**
 * The half-lit two-game rewards: not won yet, one half held, and both games ones the pupil can see. The hint names the game
 * still to win in.
 */
export function halfLitPairs(pairs: TrophyPair[], switchedOn: ReadonlySet<string> | null): (TrophyPair & { hint: string })[] {
  const visible = (game: string) => nextSpots([{ id: game, game, name: '', how: '', kind: 'trophy', repeat: 'once', art: null }], switchedOn).length > 0;
  return pairs.flatMap((p) => {
    const held = p.halves.filter((h) => h.held);
    const missing = p.halves.find((h) => !h.held);
    if (p.won || held.length !== 1 || !missing || !p.halves.every((h) => visible(h.game))) return [];
    const when = p.within === 'season' ? 'this season' : 'this year';
    return [{ ...p, hint: `You have ${held[0].name}. Win ${missing.name} in ${trophyPlace(missing.game)} ${when} to light it up!` }];
  });
}

/**
 * The gold "Season 1 Hero" line on a Dragon Maths veteran's profile (docs/plans/dragon-season-end): one Season Veteran
 * (`dm-veteran`) win per Dragon Maths season played. Null for anyone without one. No effect in the game.
 */
export function seasonHeroLine(trophies: readonly MyTrophy[] | undefined): string | null {
  return veteranLine(trophies, 'dm-veteran', 'dragonSeason', 'Hero');
}

/** The gold "Season 1 Clan" line on a Clan Quest veteran's profile (docs/plans/clans-season-end): one Clan Veteran win per season. */
export function clanSeasonLine(trophies: readonly MyTrophy[] | undefined): string | null {
  return veteranLine(trophies, 'clan-veteran', 'clanSeason', 'Clan');
}

/** "Season 1 <word>", or "Seasons 1, 2 and 3 <word>", from a season trophy's wins (the season number is in `detail[key]`). */
function veteranLine(trophies: readonly MyTrophy[] | undefined, id: string, key: string, word: string): string | null {
  const veteran = trophies?.find((t) => t.id === id);
  const seasons = [
    ...new Set(
      (veteran?.wins ?? []).map((w) => Number(w.detail?.[key] ?? w.season)).filter((n) => Number.isInteger(n) && n > 0),
    ),
  ].sort((a, b) => a - b);
  if (seasons.length === 0) return null;
  if (seasons.length === 1) return `Season ${seasons[0]} ${word}`;
  return `Seasons ${seasons.slice(0, -1).join(', ')} and ${seasons[seasons.length - 1]} ${word}`;
}

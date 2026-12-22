/**
 * Century Chests (docs/plans/ladder-100/PLAN.md, stage L4): each daily 100 gives a chest in My rewards (at most
 * MAX_CHESTS waiting). Opening one, the pupil picks a game and what it gives there. use_quest_reward() in
 * supabase/migrations/20261203063340_century_chests.sql checks every pick; century_turns_games() there mirrors the
 * Bonus Turns games (a test checks). Chests never give hub points.
 */
import { COIN_POUCH, type CoinGame } from '../quests/rewards';
import { UNLIMITED_GAMES } from '../unlimitedGames';

export const MAX_CHESTS = 3;
/** Coin pouches from chests for one game, at most, in 7 days. */
export const POUCHES_A_WEEK = 2;

export type ChestPick = 'turns' | 'coins';

export interface ChestGame {
  /** The game's id: its address (/id) and the id bonus_turns and the pouches use. */
  id: string;
  name: string;
  /** What a Double Turns Day doubles there (twice the normal daily allowance, not unlimited), or undefined if the game has no daily turns. */
  lifts?: string;
  /** What a pouch holds there, or undefined if the game has no money. */
  pouch?: string;
}

const COIN_NAMES: Record<CoinGame, string> = {
  trader: 'Star Trader',
  'dragon-maths': 'Dragon Maths',
  'clan-quest': 'Clan Quest',
  archery: 'Archery Challenge',
  diamond: 'Diamond Drop',
  isles: 'Sky Isles',
};

/** Every game a chest can give something in, A to Z. */
export const CHEST_GAMES: readonly ChestGame[] = (() => {
  const games = new Map<string, ChestGame>();
  for (const g of UNLIMITED_GAMES) games.set(g.id, { id: g.id, name: g.name, lifts: g.lifts });
  for (const [id, p] of Object.entries(COIN_POUCH) as [CoinGame, (typeof COIN_POUCH)[CoinGame]][]) {
    const pouch = id === 'dragon-maths' ? `${p.amount} forest wins of gold` : `${p.amount} ${p.money}`;
    games.set(id, { ...(games.get(id) ?? { id, name: COIN_NAMES[id] }), pouch });
  }
  return [...games.values()].sort((a, b) => a.name.localeCompare(b.name));
})();

export const chestGame = (id: string | null | undefined): ChestGame | undefined => CHEST_GAMES.find((g) => g.id === id);

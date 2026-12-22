import { HUB_GAMES } from '../../shared/hubGames';
import { INVITE_GAMES } from './hubAsks';

/**
 * Games two pupils can play together or against each other: they wear a "2P" tag on the home page, and searching "2p" finds
 * them (James, 23 Dec 2026). A new live two-player game is in by itself (`duo` in shared/<id>/hub.ts), and so are the board
 * games a friend can be invited to. Written here: other games with a two-player way to play. Whole-class games, and big solo
 * games with a small duel inside (Dragon Maths, Clan Quest), are left out.
 */
const ALSO_TWO_PLAYER = [
  // Live, each on their own device.
  'archery', 'iron',
  // Sharing one device.
  'hockey', 'wand', 'siege', 'bond-match', 'marble', 'bashers',
];

const TWO_PLAYER = new Set<string>([...HUB_GAMES.filter((g) => g.duo).map((g) => g.id), ...INVITE_GAMES, ...ALSO_TWO_PLAYER]);

export const isTwoPlayer = (id: string): boolean => TWO_PLAYER.has(id);

/** Whether a tidied search (lower case, single spaces) asks for two-player games: "2", "2p", "2 player", "two-player games". */
export const asksForTwoPlayer = (search: string): boolean => /^(2|two)([ -]?p[layers]*)?( g[ames]*)?$/.test(search);

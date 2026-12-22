/**
 * Every line the hub's challenge banner shows or reads aloud (ChallengeBanner.tsx), so the screen and Bella's clips
 * (public/voice/challenge/, challengeVoiceLines.test.ts) can't drift apart. The spoken lines leave out names, so each
 * has a recorded clip.
 */
import { duoGame, isDuoGame, type AskGame, type DuoId } from '../data/hubAsks';

export const VOICE_FOLDER = 'voice/challenge/';

type NamedGame = Exclude<AskGame, DuoId>;

export const GAME_NAMES: Record<NamedGame, string> = {
  archery: 'Archery Challenge',
  'dragon-maths': 'Dragon Maths',
  'clan-quest': 'Clan Quest',
  chess: 'Chess',
  checkers: 'Checkers',
  '101': '101',
  space: 'Wormholes & Black Holes',
  'power-clash': 'Power Clash',
  showdown: 'Class Showdown',
  classlive: 'Class Live',
};

/** Any asking game's name (a two-player game's is in its hub file). */
export const nameOfAsk = (game: AskGame): string => (isDuoGame(game) ? (duoGame(game)?.name ?? game) : GAME_NAMES[game]);

/** What the banner says: who, and which game. */
export function askLine(game: AskGame, from: string): string {
  if (game === 'showdown') return 'Class Showdown is starting! Join in!';
  // A lobby game from any teacher of the school: "Mr Riley is starting Mystery Mural. Join now?"
  if (game === 'classlive') return / is starting /.test(from) ? `${from}. Join now?` : 'Class Live is starting! Join in!';
  if (game === 'clan-quest') return `The ${from} clan challenges you to a Clan Quest duel!`;
  if (game === 'dragon-maths') return `${from} challenges you to a Dragon Maths arena clash!`;
  if (game !== 'archery') return `${from} invites you to play ${nameOfAsk(game)}!`;
  return `${from} challenges you to an Archery Challenge fight!`;
}

/** What Bella says (no names, so every line has a clip). */
const SPOKEN: Record<NamedGame, string> = {
  archery: 'A friend challenges you to an archery fight!',
  'dragon-maths': 'A friend challenges you to a Dragon Maths clash!',
  'clan-quest': 'Another clan challenges you to a duel!',
  chess: 'A friend invites you to play chess!',
  checkers: 'A friend invites you to play checkers!',
  '101': 'A friend invites you to play 101!',
  space: 'A friend invites you to play Wormholes and Black Holes!',
  'power-clash': 'A friend invites you to play Power Clash!',
  showdown: 'Class Showdown is starting! Join in!',
  classlive: 'Class Live is starting! Join in!',
};
/** One line for every two-player game, so a new one needs no clip. */
const SPOKEN_DUO = 'A friend wants to play with you!';
export const spokenAsk = (game: AskGame): string => (isDuoGame(game) ? SPOKEN_DUO : SPOKEN[game]);

/** The Lobby's one-time hint about stars (stage 8): what it shows, and what Bella says. */
export const STAR_HINT = 'Tap ☆ to keep your friends at the top';
export const STAR_HINT_SPOKEN = 'Tap the star to keep your friends at the top.';

export function allVoiceLines(): string[] {
  return [...Object.values(SPOKEN), SPOKEN_DUO, STAR_HINT_SPOKEN];
}

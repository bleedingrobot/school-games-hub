/** What a game's advert says and shows: its screenshot, name and description. */
import { gameCardArt } from '../components/gameCardArt';
import { findGame } from '../games/registry';
import { HUB_NEWS } from '../news/hubNews';

/** Screenshots of play, found by name: src/assets/releases/<game id>.webp. Without one the advert shows the home card's painting. */
const SHOTS = import.meta.glob<string>('../assets/releases/*.webp', { eager: true, query: '?url', import: 'default' });

export interface Advert {
  name: string;
  tagline: string;
  /** The What's new line it was launched with, if it had one. */
  about: string | null;
  picture: string | null;
}

/** Launch lines, by game (the oldest "New game" line is the launch). */
const LAUNCH = new Map<string, string>();
for (const n of HUB_NEWS) if (n.game && /^new game/i.test(n.title) && !LAUNCH.has(n.game)) LAUNCH.set(n.game, n.text);

export const screenshotOf = (id: string): string | null => SHOTS[`../assets/releases/${id}.webp`] ?? null;

export function advertFor(id: string): Advert | null {
  const game = findGame(id);
  if (!game) return null;
  return { name: game.name, tagline: game.tagline, about: LAUNCH.get(id) ?? null, picture: screenshotOf(id) ?? gameCardArt(id)?.small ?? null };
}

const at = (day: string) => new Date(`${day}T00:00:00Z`);
/** "Monday 1 March" */
export const longDay = (day: string) => at(day).toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).replace(',', '');
/** "Mon 1 Mar 2027" */
export const shortDay = (day: string) => at(day).toLocaleDateString('en-NZ', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).replace(',', '');
export const daysBetween = (from: string, to: string) => Math.round((at(to).getTime() - at(from).getTime()) / 86_400_000);

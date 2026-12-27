/**
 * Which games the home page shows while Literacy is picked: every game that can ask literacy questions, and the word games.
 * A game with a hub file (shared/<id>/hub.ts) can, so a new game is never added here; these older ones can too
 * (shared/literacy/literacy.test.ts checks the list against the server functions). These are the games' ids on the site, which for
 * two are not their server's name: Clan Quest (`clans`) and Dragon Maths (`lord`).
 */
import type { ComponentType } from 'react';
import { HUB_GAMES } from '../../shared/hubGames';

export const OLDER_LITERACY_GAMES = [
  'archery', 'attic', 'bashers', 'blob', 'blocky', 'boat', 'bonkers', 'boostball', 'brawl', 'catduck', 'cinderwatch', 'circuit',
  'citty', 'clan-quest', 'claw', 'clay', 'cozy', 'cranky', 'crayon', 'decree', 'deepglow', 'derby', 'diamond', 'discdogs',
  'doodle', 'dragon-maths', 'falcon', 'fluff', 'fruit', 'gem-keep', 'goblinstorm', 'golf', 'halfpipe', 'hearthlight',
  'hivebound', 'hockey', 'hollow', 'hotair', 'hyperforge', 'iron', 'isles', 'kaiju', 'kingdom', 'klepto', 'magicstar', 'marble',
  'match', 'menagerie', 'merry', 'mine', 'mist', 'monsters', 'moon', 'neonjump', 'overdrive', 'parkour', 'pelico', 'pingpong',
  'pizza', 'plane', 'potion', 'pulsegrid', 'quimble', 'rails', 'reel', 'roadster', 'rugby', 'safari', 'salvage', 'skijump',
  'skybreak', 'skyway', 'slime', 'snack', 'snowdrift', 'space', 'spout', 'squirm', 'tanks', 'thrill', 'tinytown', 'toonflap',
  'trader', 'wand', 'waveriders', 'whisker', 'wobble',
];

const ASKS = new Set([...HUB_GAMES.map((g) => g.id), ...OLDER_LITERACY_GAMES]);
export const asksLiteracy = (id: string): boolean => ASKS.has(id);

export interface WordGame {
  /** Also its address (`/word-battle`). */
  id: string;
  name: string;
  tagline: string;
  colours: [string, string];
  /** Downloaded only when it is opened. */
  load: () => Promise<{ default: ComponentType }>;
}

/**
 * The games that are only about words, for whoever literacy is open to. They save to accounts (wordSaves.ts); a new one also needs a
 * row in the database's hub_games and word_game_saves (docs/plans/word-games/PLAN.md).
 */
export const WORD_GAMES: WordGame[] = [
  {
    id: 'word-wizards',
    name: 'Word Wizards',
    tagline: 'Hear it, build it, spell it, and light up the valley',
    colours: ['#312e81', '#b45309'],
    load: () => import('./word-wizards/WordWizards').then((m) => ({ default: m.WordWizards })),
  },
  {
    id: 'word-battle',
    name: 'Word Battle',
    tagline: 'Make words to blast monsters, and spell the bosses away',
    colours: ['#7e3ff2', '#c81e2c'],
    load: () => import('./word-battle/WordBattle').then((m) => ({ default: m.WordBattle })),
  },
  {
    id: 'word-factory',
    name: 'Word Factory',
    tagline: 'Build words from parts, before the Jam Monster gums up the works',
    colours: ['#c76b3c', '#2f4b8f'],
    load: () => import('./word-factory/WordFactory').then((m) => ({ default: m.WordFactory })),
  },
  {
    id: 'mega-mech',
    name: 'Mega Mech',
    tagline: 'Build sentences, and a giant robot does what they say',
    colours: ['#c0392b', '#37307a'],
    load: () => import('./mega-mech/MegaMech').then((m) => ({ default: m.MegaMech })),
  },
];

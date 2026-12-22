/**
 * The games with an Unlimited today switch, and what it lifts (for the teacher's Today page and Century Chests). A new game
 * is added by `dailyLimit` in its hub file (shared/<id>/hub.ts), never here. The database has the same list in
 * century_turns_games() and teacher_set_unlimited_today(); each game's own migration adds itself to both.
 * Apart from shared/unlimited.ts because server functions use that one.
 */
import { HUB_GAMES } from './hubGames';

export type UnlimitedGame = string;

/** Games from before hub files (22 Dec 2026). Don't add to this list. */
const BEFORE_HUB_FILES: { id: UnlimitedGame; name: string; lifts: string }[] = [
  { id: 'dragon-maths', name: 'Dragon Maths', lifts: 'forest and arena fights' },
  { id: 'clan-quest', name: 'Clan Quest', lifts: 'mine fights' },
  { id: 'monsters', name: 'Maths Monsters', lifts: 'battles' },
  { id: 'diamond', name: 'Diamond Drop', lifts: 'new levels' },
  { id: 'trader', name: 'Star Trader', lifts: 'jumps' },
  { id: 'isles', name: 'Sky Isles', lifts: 'turns' },
  { id: 'goblinstorm', name: 'Goblin Storm', lifts: 'runs' },
  { id: 'toonflap', name: 'Toon Flap', lifts: 'level wins and Sky Dashes' },
  { id: 'marble', name: 'Marble Rush', lifts: 'runs' },
  { id: 'circuit', name: 'Circuit Racer', lifts: 'finished roads' },
  { id: 'bonkers', name: 'Smash Quest', lifts: 'adventures' },
  { id: 'neonjump', name: 'Neon Jump', lifts: 'new levels' },
  { id: 'iron', name: 'Iron Thunder', lifts: 'races' },
  { id: 'falcon', name: 'Falcon Flight', lifts: 'new waves' },
  { id: 'boostball', name: 'Boost Ball', lifts: 'matches' },
  { id: 'brawl', name: 'Bolt Brawlers', lifts: 'new rivals' },
  { id: 'deepglow', name: 'Deepglow', lifts: 'new floors' },
  { id: 'tinytown', name: 'Tiny Town', lifts: 'brick carts' },
  { id: 'cinderwatch', name: 'Cinderwatch', lifts: 'new lands' },
  { id: 'snack', name: 'Snack Hole', lifts: 'rounds' },
  { id: 'spout', name: 'Spout Town', lifts: 'rounds' },
  { id: 'thrill', name: 'Thrill Park', lifts: 'park grants' },
  { id: 'fruit', name: 'Fruit Slice Party', lifts: 'new levels' },
  { id: 'match', name: 'Musical Match Saga', lifts: 'new levels' },
  { id: 'doodle', name: 'Doodle Drive', lifts: 'new courses' },
  { id: 'crayon', name: 'Crayon Contraptions', lifts: 'new levels' },
  { id: 'tanks', name: 'Battle Tank Arena', lifts: 'new stages' },
  { id: 'parkour', name: 'Parkour Universe', lifts: 'new levels' },
  { id: 'hockey', name: 'Atelier Air Hockey', lifts: 'new tables' },
  { id: 'moon', name: 'Moon Touchdown', lifts: 'new sites' },
  { id: 'wand', name: 'Wand Duel', lifts: 'new tower floors' },
  { id: 'whisker', name: 'Whisker Trap', lifts: 'new levels' },
  { id: 'cranky', name: 'Cranky Coop', lifts: 'new levels' },
  { id: 'attic', name: 'Magic Attic', lifts: 'new rooms' },
  { id: 'safari', name: 'Snap Safari', lifts: 'new animals' },
  { id: 'discdogs', name: 'Disc Dogs', lifts: 'matches' },
  { id: 'citty', name: 'Citty', lifts: 'adventures' },
  { id: 'golf', name: 'Mini Golf', lifts: 'rounds' },
  { id: 'blocky', name: 'Blocky Survivors', lifts: 'runs' },
  { id: 'clay', name: 'Clay Brigade', lifts: 'marches' },
  { id: 'halfpipe', name: 'Skateboard Halfpipe', lifts: 'sessions' },
  { id: 'hotair', name: 'Hot Air', lifts: 'flights' },
  { id: 'kaiju', name: 'Kaiju Dokan', lifts: 'rampages' },
  { id: 'menagerie', name: 'Menagerie', lifts: 'runs' },
  { id: 'pulsegrid', name: 'Pulse Grid', lifts: 'songs' },
  { id: 'quimble', name: 'Quimbleshaw', lifts: 'rounds' },
  { id: 'roadster', name: 'Roadster Flip', lifts: 'runs' },
  { id: 'rugby', name: 'Rugby Goal Kick', lifts: 'matches' },
  { id: 'wobble', name: 'Wobble Rush', lifts: 'races' },
  { id: 'salvage', name: 'Deep Salvage', lifts: 'dives' },
  { id: 'hearthlight', name: 'Hearthlight', lifts: 'new days' },
  { id: 'hivebound', name: 'Hivebound', lifts: 'new story requests' },
  { id: 'mist', name: 'Marble Mist', lifts: 'new courses' },
  { id: 'fluff', name: 'Fists of Fluff', lifts: 'new levels' },
  { id: 'slime', name: 'Slime Tamer', lifts: 'new floors' },
  { id: 'pingpong', name: 'Hyper Ping Pong', lifts: 'new players' },
  { id: 'skijump', name: 'Extreme Ski Jumping', lifts: 'new hills' },
  { id: 'blob', name: 'Blob Knight', lifts: 'new floors' },
  { id: 'hyperforge', name: 'Hyperforge', lifts: 'new cup races' },
  { id: 'pelico', name: 'Pelico Mania', lifts: 'new stages' },
  { id: 'waveriders', name: 'Wave Riders', lifts: 'new races' },
  { id: 'overdrive', name: 'Overdrive Riot', lifts: 'new league races' },
  { id: 'pizza', name: 'Block City Pizza Dash', lifts: 'new shifts' },
];

export const UNLIMITED_GAMES: readonly { id: UnlimitedGame; name: string; lifts: string }[] = [
  ...BEFORE_HUB_FILES,
  ...HUB_GAMES.flatMap((g) => (g.dailyLimit ? [{ id: g.id, name: g.name, lifts: g.dailyLimit }] : [])),
];

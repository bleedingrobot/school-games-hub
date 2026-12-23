/**
 * The painted profile art (docs/PROFILE-ART-PLAN.md, card P2): earned pictures, trophies in bronze, silver and gold, the three
 * picture rings and the cabinet shelf. Only the addresses are bundled; each file is fetched when it is first drawn.
 * Every painting has a 512 px file and a `-small` 160 px file for anything drawn at 80 px or less.
 */
import type { ItemPart } from '../../shared/avatar/items';
import type { Tier } from './earnedPictures';

const FILES = import.meta.glob('./art/{pictures,trophies,rings,cabinet,frames,heads,hats,face,neck,buddies,scenes}/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

function find(folder: string, file: string): string | undefined {
  return FILES[`./art/${folder}/${file}.webp`];
}

/** An earned picture's painting (`name` is the art's name, e.g. 'clan-banner'), full size and small. */
export function paintedPicture(name: string): { art: string; artSmall: string } | undefined {
  const art = find('pictures', name);
  return art ? { art, artSmall: find('pictures', `${name}-small`) ?? art } : undefined;
}

/** The Dragon Head painted in each metal (it is the one picture with its own painting per tier). */
export function paintedPictureByTier(name: string): Record<Tier, { art: string; artSmall: string }> | undefined {
  const bronze = paintedPicture(`${name}-bronze`);
  const silver = paintedPicture(`${name}-silver`);
  const gold = paintedPicture(`${name}-gold`);
  return bronze && silver && gold ? { bronze, silver, gold } : undefined;
}

/**
 * The art name of each trophy (kind 'trophy') id, where the two differ. A new trophy needs no line: its painting is found by its
 * own id (art/trophies/<trophy id>-gold.webp), and the drawn stand-in shows until the file exists.
 */
export const TROPHY_ART: Record<string, string> = {
  'dm-slayer': 'slayers-sword',
  'dm-crown': 'dragon-crown',
  'dm-veteran': 'season-veteran',
  // Clan Quest's Clan Veteran shares the Season Veteran medal until it has its own painting.
  'clan-veteran': 'season-veteran',
  'clan-famous': 'fame-star',
  'clan-tooth': 'monster-tooth',
  'chess-knight': 'champions-knight',
  'checkers-king': 'champions-king',
  '101-shark': 'card-shark',
  // Sky Isles (docs/isles-trophies-art/config.json).
  'isles-sky-master': 'sky-master',
  'pc-cup': 'clash-cup',
  'space-wormhole': 'wormhole',
  'mm-league': 'league-champion',
  'mm-shiny': 'shiny-star',
  'mm-space': 'space-explorer',
  'mm-stars': 'star-champion',
  'mm-two-worlds': 'two-world-champion',
  'marble-cup': 'marble-cup',
  'bond-star': 'bond-star',
  'mine-lamp': 'miners-lamp',
  'archery-feather': 'hawk-feather',
  'decree-seal': 'royal-seal',
  'trader-ring': 'star-ring',
  'trader-quest-master': 'star-quest-master',
  'trader-quest-legend': 'star-quest-legend',
  'trader-quest-hero': 'star-quest-hero',
  'trader-quest-ace': 'star-quest-ace',
  // Star Trader frontier + alien invasion (docs/stories-art/trader-frontier.json).
  'trader-fleet-admiral': 'fleet-admiral',
  'trader-admiral-stars': 'admiral-of-the-stars',
  'trader-pet-collector': 'pet-collector',
  'trader-armada-breaker': 'armada-breaker',
  'trader-queen-cutlass': 'queen-cutlass',
  'trader-kraken-tamer': 'kraken-tamer',
  'trader-relic-hunter': 'relic-hunter',
  'trader-star-santa': 'star-santa',
  'trader-first-contact': 'first-contact',
  'trader-liberator': 'liberator',
  'trader-xenologist': 'xenologist',
  'trader-alien-ace': 'alien-ace',
  'trader-galaxy-guardian': 'defender-of-the-galaxy',
  'isles-keeper': 'keepers-medal',
  'training-shield': 'times-tables-shield',
  'quick-looks-gate': 'garden-gate',
  'hub-regular': 'season-regular',
  'hub-best-friends': 'best-friends-cup',
  'pair-adventurer': 'adventurers-badge',
  'pair-star-monarch': 'star-monarch',
  'pair-golden-wings': 'golden-wings',
  'hw-star': 'homework-star',
  'hw-weekend': 'weekend-explorer',
  'hw-cup': 'home-learning-cup',
  'quest-hero': 'questing-hero',
  'diamond-rare-collection': 'rare-gem-cup',
  'diamond-monster-book': 'monster-book-trophy',
  'diamond-fossil-museum': 'fossil-museum-trophy',
  'diamond-find-book': 'rare-bone-book-trophy',
  'diamond-star-chart': 'star-chart-trophy',
  'diamond-boss': 'boss-trophy',
  // Gem Keep World 2 (docs/gem-keep-world2-art/trophies.json).
  'gk-deep-crown': 'deep-crown',
  'gk-heart-gem': 'heart-gem',
  'gk-prisms': 'prism-collection',
  'gk-endless': 'endless-keeper',
  'diamond-jewel-case': 'jewel-case-trophy',
  'diamond-pet': 'pet-trophy',
  // Toon Flap World 2 (docs/toonflap-world2-art).
  'toonflap-golden-reel': 'golden-reel',
  'toonflap-boss-belt': 'boss-belt',
  'toonflap-cup-champion': 'toon-cup',
  // Century Club (docs/century-art/config.json).
  'century-medal': 'century-medal',
  'century-cup': 'century-cup',
  'century-legend': 'ladder-legend',
  'century-climber': 'hard-climber',
  // Iron Thunder (docs/iron-trophies-art/config.json).
  'iron-crown': 'iron-crown',
  'iron-wrecking-crew': 'wrecking-crew',
  // Smash Quest (docs/bonkers-trophies-art/config.json).
  'bonkers-hero': 'smash-hero',
  'bonkers-friday': 'friday-boss',
  'bonkers-mega': 'mega-boss',
  'bonkers-golden-book': 'golden-book',
  'bonkers-explorer': 'zone-explorer',
  'bonkers-legend-rank': 'smash-legend',
  // Falcon Flight (docs/falcon-trophies-art/config.json).
  'falcon-flight': 'falcon-flight',
  'golden-falcon': 'golden-falcon',
  // Far Islands trophies (painted into avatar/art/trophies as <id>-<metal>.webp; none shows until the file exists).
  'falcon-queen': 'falcon-queen',
  'falcon-far-ace': 'falcon-far-ace',
  'falcon-boss-rush': 'falcon-boss-rush',
  // Boost Ball (docs/boostball-trophies-art/config.json).
  'boostball-champions': 'boostball-champions',
  'boostball-golden-boot': 'golden-boot',
  // Deepglow (docs/deepglow-trophies-art/config.json).
  'deepglow-trophy': 'deepglow-trophy',
  'golden-lantern': 'golden-lantern',
  'deep-delver': 'deep-delver',
  // Cinderwatch (docs/cinderwatch-art/config.json).
  'cinderwatch-keeper': 'cinderwatch-keeper',
  'golden-beacon': 'golden-beacon',
  'cinderwatch-twenty': 'cinderwatch-twenty',
  // Marble Rush machine courses (docs/marble-machines-art/config.json; none shows until the file exists).
  'marble-machines': 'marble-machines',
  // Bolt Brawlers (docs/brawl-trophies-art/config.json).
  'bolt-brawlers-belt': 'bolt-brawlers-belt',
  'golden-gloves': 'golden-gloves',
  // Bolt Brawlers Champion mode (docs/brawl-champion-trophies-art/config.json; none shows until the file exists).
  'champion-crown': 'champion-crown',
  // Cozy Island (docs/cozy-trophies-art/config.json).
  'cozy-island-cup': 'cozy-island-cup',
  // Snack Hole (docs/snack-trophies-art/config.json; none shows until the file exists).
  'snack-hole-cup': 'snack-hole-cup',
  // Spout Town (docs/spout-trophies-art/config.json; none shows until the file exists).
  'spout-town-cup': 'spout-town-cup',
  // Menagerie (docs/menagerie-trophies-art/config.json; none shows until the file exists).
  'menagerie-cup': 'menagerie-cup',
  // Claw Machine (docs/claw-trophies-art/config.json; none shows until the file exists).
  'claw-golden-claw': 'claw-golden-claw',
  'claw-legend-hunter': 'claw-legend-hunter',
  // KleptoKitty (docs/klepto-trophies-art/config.json).
  'klepto-paw-trophy': 'klepto-paw-trophy',
  // Paper Boat (docs/boat-trophies-art/config.json).
  'boat-trophy': 'boat-trophy',
  // Deep Salvage (docs/salvage-trophies-art/config.json; none shows until the file exists).
  'salvage-trophy': 'salvage-trophy',
  // Squirm (docs/squirm-trophies-art/config.json).
  'squirm-trophy': 'squirm-trophy',
  // Pulse Grid (docs/pulsegrid-trophies-art/config.json).
  'pulsegrid-trophy': 'pulsegrid-trophy',
  // Merry's Big Escape (docs/merry-trophies-art/config.json).
  'merry-trophy': 'merry-trophy',
  // CatDuck Pinball (docs/catduck-trophies-art/config.json).
  'catduck-trophy': 'catduck-trophy',
  // CatDuck Pinball's tables (docs/catduck-table-trophies-art/config.json).
  'catduck-candy-trophy': 'catduck-candy-trophy',
  'catduck-snow-trophy': 'catduck-snow-trophy',
  'catduck-jungle-trophy': 'catduck-jungle-trophy',
  'catduck-space-trophy': 'catduck-space-trophy',
  'catduck-pirate-trophy': 'catduck-pirate-trophy',
  // Cranky Coop (docs/cranky-trophies-art/config.json).
  'cranky-trophy': 'cranky-trophy',
  // Snap Safari (docs/safari-trophies-art/config.json).
  'safari-trophy': 'safari-trophy',
  // Snowdrift Valley (docs/snowdrift-trophies-art/config.json).
  'snowdrift-trophy': 'snowdrift-trophy',
  // Musical Match Saga (docs/match-trophies-art/config.json).
  'match-trophy': 'match-trophy',
  // Skateboard Halfpipe (docs/halfpipe-trophies-art/config.json).
  'halfpipe-trophy': 'halfpipe-trophy',
  // Quimbleshaw (docs/quimble-trophies-art/config.json).
  'quimble-trophy': 'quimble-trophy',
  // Whisker Trap (docs/whisker-trophies-art/config.json).
  'whisker-trophy': 'whisker-trophy',
  // Atelier Air Hockey (docs/hockey-trophies-art/config.json).
  'hockey-trophy': 'hockey-trophy',
  // Fruit Slice Party (docs/fruit-trophies-art/config.json).
  'fruit-trophy': 'fruit-trophy',
  // Mini Golf (docs/golf-trophies-art/config.json).
  'golf-trophy': 'golf-trophy',
  // Magic Attic (docs/attic-trophies-art/config.json).
  'attic-trophy': 'attic-trophy',
  // Blocky Survivors (docs/blocky-trophies-art/config.json).
  'blocky-trophy': 'blocky-trophy',
  // Rail Builder (docs/rails-trophies-art/config.json).
  'rails-trophy': 'rails-trophy',
  // Moon Touchdown (docs/moon-trophies-art/config.json; none shows until the file exists).
  'moon-trophy': 'moon-trophy',
  // Rugby Goal Kick (docs/rugby-trophies-art/config.json; none shows until the file exists).
  'rugby-trophy': 'rugby-trophy',
  // Disc Dogs (docs/discdogs-trophies-art/config.json; none shows until the file exists).
  'discdogs-trophy': 'discdogs-trophy',
  // Hot Air (docs/hotair-trophies-art/config.json; none shows until the file exists).
  'hotair-trophy': 'hotair-trophy',
  // Parkour Universe (docs/parkour-trophies-art/config.json; none shows until the file exists).
  'parkour-trophy': 'parkour-trophy',
  // Kaiju Dokan (docs/kaiju-trophies-art/config.json; none shows until the file exists).
  'kaiju-trophy': 'kaiju-trophy',
  // Monster Skyway (docs/skyway-trophies-art/config.json; none shows until the file exists).
  'skyway-trophy': 'skyway-trophy',
  // Magic Star Adventure (docs/magicstar-trophies-art/config.json; none shows until the file exists).
  'magicstar-trophy': 'magicstar-trophy',
  // Sky Bashers (docs/bashers-trophies-art/config.json).
  'bashers-trophy': 'bashers-trophy',
  // Reel Bay's crab races (docs/reel-trophies-art/config.json).
  'reel-golden-claw': 'reel-claw',
  // Fists of Fluff (docs/fluff-trophies-art/config.json; none shows until the file exists).
  'fluff-trophy': 'fluff-trophy',
  // Slime Tamer (docs/slime-trophies-art/config.json; none shows until the file exists).
  'slime-trophy': 'slime-trophy',
  // Demolition Derby (docs/derby-trophies-art/config.json; none shows until the file exists).
  'derby-trophy': 'derby-trophy',
  // Clay Brigade (docs/clay-trophies-art/config.json; none shows until the file exists).
  'clay-trophy': 'clay-trophy',
  // Skybreak Protocol (docs/skybreak-trophies-art/config.json; none shows until the file exists).
  'skybreak-trophy': 'skybreak-trophy',
  // Marble Mist (docs/mist-trophies-art/config.json; none shows until the file exists).
  'mist-trophy': 'mist-trophy',
  // Hyper Ping Pong (docs/pingpong-trophies-art/config.json).
  'pingpong-trophy': 'pingpong-trophy',
  // Extreme Ski Jumping (docs/skijump-trophies-art/config.json).
  'skijump-trophy': 'skijump-trophy',
  // Blob Knight (docs/blob-trophies-art/config.json).
  'blob-trophy': 'blob-trophy',
  // Hyperforge (docs/hyperforge-trophies-art/config.json).
  'hyperforge-trophy': 'hyperforge-trophy',
  // Pelico Mania (docs/pelico-trophies-art/config.json).
  'pelico-trophy': 'pelico-trophy',
  // Wave Riders (docs/waveriders-trophies-art/config.json).
  'waveriders-trophy': 'waveriders-trophy',
  // Overdrive Riot (docs/overdrive-trophies-art/config.json).
  'overdrive-trophy': 'overdrive-trophy',
  // Block City Pizza Dash (docs/pizza-trophies-art/config.json).
  'pizza-trophy': 'pizza-trophy',
  // Roadster Flip (docs/roadster-trophies-art/config.json; none shows until the file exists).
  'roadster-trophy': 'roadster-trophy',
  // Wobble Rush (docs/wobble-trophies-art/config.json; none shows until the file exists).
  'wobble-trophy': 'wobble-trophy',
  // Battle Tank Arena (docs/tanks-trophies-art/config.json; none shows until the file exists).
  'tanks-trophy': 'tanks-trophy',
  // Wand Duel (docs/wand-trophies-art/config.json; none shows until the file exists).
  'wand-trophy': 'wand-trophy',
  // Doodle Drive (docs/doodle-trophies-art/config.json).
  'doodle-trophy': 'doodle-trophy',
  // Hivebound (docs/hivebound-trophies-art/config.json).
  'hivebound-trophy': 'hivebound-trophy',
  // Paper Plane (docs/plane-trophies-art/config.json; none shows until the file exists).
  'plane-trophy': 'plane-trophy',
  'plane-checkpoint-trophy': 'plane-checkpoint-trophy',
  // Crayon Contraptions (docs/crayon-trophies-art/config.json).
  'crayon-trophy': 'crayon-trophy',
  // Hearthlight solo (docs/hearthlight-art/config.json; none shows until the file exists).
  'hearthlight-trophy': 'hearthlight-hearth-trophy',
  // Citty (not painted yet; the drawn stand-in shows until the files exist).
  'citty-lantern-trophy': 'citty-lantern-trophy',
  // Harvest Hollow (docs/hollow-trophies-art/config.json).
  'hollow-farm': 'harvest-hollow',
  'hollow-valley': 'hollow-valley-hero',
  'hollow-master': 'hollow-farm-master',
  'hollow-friends': 'hollow-best-friend',
  'hollow-golden': 'hollow-golden-harvest',
  'hollow-fair': 'hollow-harvest-fair',
  // Christmas Spirit (docs/xmas-art/config.json).
  'xmas-spirit': 'christmas-spirit',
  // Holiday quests (docs/holiday-art/config.json).
  'holiday-new-year': 'holiday-new-year',
  'holiday-waitangi': 'holiday-waitangi',
  'holiday-easter': 'holiday-easter',
  'holiday-anzac': 'holiday-anzac',
  'holiday-kings': 'holiday-kings',
  'holiday-matariki': 'holiday-matariki',
  'holiday-labour': 'holiday-labour',
};

/** Each early-years game's Garden Cup is `<game>-cup`. */
const GARDEN_GAMES = ['beanstalk', 'hop', 'pipi', 'korora', 'weka', 'tui', 'lizard', 'parrot', 'pigeon', 'robin', 'swamphen'];

export function trophyArtName(trophyId: string): string {
  if (TROPHY_ART[trophyId]) return TROPHY_ART[trophyId];
  return GARDEN_GAMES.some((g) => trophyId === `${g}-cup`) ? 'garden-cup' : trophyId;
}

/** A painted trophy in a metal, or undefined when it is not painted (the drawn stand-in is used). */
export function paintedTrophy(trophyId: string, tier: Tier, small = false): string | undefined {
  return find('trophies', `${trophyArtName(trophyId)}-${tier}${small ? '-small' : ''}`);
}

/** The painted ring for a metal, cut out with a see-through middle. For big sizes only. */
export function paintedRing(tier: Tier): string | undefined {
  return find('rings', `ring-${tier}`);
}

/** The cabinet shelf painting (a wide scene), 800 px wide. */
export const SHELF_ART: string | undefined = find('cabinet', 'shelf-800') ?? find('cabinet', 'shelf');
/** The glow painted behind a friend's picture. */
export const BACKDROP_GOLD = paintedPicture('backdrop-gold');

/** A Quest Frame's painting (docs/quests-art/config.json `frame-<id>`), full size and small, once it is painted. */
export function paintedFrame(id: string): { art: string; artSmall: string } | undefined {
  const art = find('frames', id);
  return art ? { art, artSmall: find('frames', `${id}-small`) ?? art } : undefined;
}

const PIECE_FOLDER: Record<ItemPart, string> = { kind: 'heads', hat: 'hats', face: 'face', neck: 'neck', buddy: 'buddies', scene: 'scenes' };

/** An avatar piece's painting (docs/avatar-art/config.json), full size or the small copy, once it is painted. */
export function paintedPiece(part: ItemPart, id: string, small = false): string | undefined {
  return (small ? find(PIECE_FOLDER[part], `${id}-small`) : undefined) ?? find(PIECE_FOLDER[part], id);
}

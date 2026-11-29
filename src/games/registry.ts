import type { GameDefinition } from './types';
import { chess } from './chess';
import { checkers } from './checkers';
import { space } from './space';
import { card101 } from './card101';
import { gemKeep } from './gem-keep';
import { monsters } from './monsters';
import { powerClash } from './power-clash';
import { dragonMaths } from './lord';
import { clanQuest } from './clans/game';
import { marbleRush } from './marble';
import { marbleOn } from './marble/switch';
import { bondMatch } from './bond-match';
import { BOND_MATCH_ON } from './bond-match/switch';
import { mineRunner } from './mine';
import { mineOn } from './mine/switch';
import { archeryChallenge } from './archery';
import { archeryOn } from './archery/switch';
import { kingdomKeeper } from './kingdom';
import { kingdomOn } from './kingdom/switch';
import { royalDecree } from './decree';
import { decreeOn } from './decree/switch';
import { starTrader } from './trader';
import { traderOn } from './trader/switch';
import { diamondDrop } from './diamond';
import { diamondOn } from './diamond/switch';
import { skyIsles } from './isles';
import { islesOn } from './isles/switch';
import { kiwisBeanstalk } from './beanstalk';
import { beanstalkOn } from './beanstalk/switch';
import { hopsGlowwormPond } from './hop';
import { hopOn } from './hop/switch';
import { pipisHiddenShells } from './pipi';
import { pipiOn } from './pipi/switch';
import { penguinPairs } from './korora';
import { kororaOn } from './korora/switch';
import { wekasSteppingStones } from './weka';
import { wekaOn } from './weka/switch';
import { tuisTenTree } from './tui';
import { pigeonNumberLine } from './pigeon';
import { pigeonOn } from './pigeon/switch';
import { lizardBundles } from './lizard';
import { lizardOn } from './lizard/switch';
import { tuiOn } from './tui/switch';
import { parrotsSeesaw } from './parrot';
import { parrotOn } from './parrot/switch';
import { swamphenReedRows } from './swamphen';
import { swamphenOn } from './swamphen/switch';
import { robinsBerryBasket } from './robin';
import { robinOn } from './robin/switch';
import { toonFlap } from './toonflap';
import { toonflapOn } from './toonflap/switch';
import { goblinStorm } from './goblinstorm';
import { goblinstormOn } from './goblinstorm/switch';
import { circuitRacer } from './circuit';
import { circuitOn } from './circuit/switch';
import { showdown } from './showdown';
import { showdownOn } from './showdown/switch';
import { classLive } from './classlive';
import { classliveOn } from './classlive/switch';
import { glyph as glyphGates } from './glyph';
import { glyphOn } from './glyph/switch';
import { starWeb } from './starweb';
import { starwebOn } from './starweb/switch';
import { orderUp } from './orderup';
import { orderupOn } from './orderup/switch';
import { bonkersOn, bonkersQuest } from './bonkers';
import { potionOn, potionShop } from './potion';
import { neonJump } from './neonjump';
import { neonjumpOn } from './neonjump/switch';

/**
 * Is Power Clash on the dashboard? The switch James flips when he's happy with it (it needs the
 * Power Clash database migration and the save-bot-game function applied first, see
 * docs/POWER-CLASH-PLAN.md). While it is false the game still works at /#/power-clash, but has no card.
 */
export const POWER_CLASH_ON = true;

/**
 * Is Dragon Maths on the dashboard? On since 18 Oct 2026 (James said go). The card still hides itself while the
 * teacher's switch (the Dragon Maths panel on the teacher page) is off. Turn this off to remove the card completely.
 */
export const DRAGON_MATHS_ON = true;

/**
 * Is Clan Quest on the dashboard? The card still hides itself while the teacher's switch (the Clan Quest panel on the
 * teacher page) is off, and the database starts with that switch off. Turn this off to remove the card completely.
 * Needs the clans migrations applied and the `clans` function deployed first (docs/CLANS-PLAN.md).
 */
export const CLAN_QUEST_ON = true;

/**
 * Every game on the hub. To add a game: make a folder next to chess/, then add it here. The Foundational skills games come
 * last, in the order young children learn the maths (James, 10 Nov 2026): count, see small numbers (Quick looks, placed on the
 * home page after Robin), parts of a number, bonds to 10, doubles, teen numbers, making ten, equals, skip counting, tens and
 * ones, the number line, then equal rows. A new early game goes where its maths fits.
 */
export const GAMES: GameDefinition[] = [chess, checkers, space, card101, gemKeep, ...(POWER_CLASH_ON ? [powerClash] : []), monsters, ...(DRAGON_MATHS_ON ? [dragonMaths] : []), ...(CLAN_QUEST_ON ? [clanQuest] : []), ...(marbleOn() ? [marbleRush] : []), ...(BOND_MATCH_ON ? [bondMatch] : []), ...(mineOn() ? [mineRunner] : []), ...(archeryOn() ? [archeryChallenge] : []), ...(kingdomOn() ? [kingdomKeeper] : []), ...(traderOn() ? [starTrader] : []), ...(diamondOn() ? [diamondDrop] : []), ...(islesOn() ? [skyIsles] : []), ...(decreeOn() ? [royalDecree] : []), ...(robinOn() ? [robinsBerryBasket] : []), ...(pipiOn() ? [pipisHiddenShells] : []), ...(beanstalkOn() ? [kiwisBeanstalk] : []), ...(kororaOn() ? [penguinPairs] : []), ...(tuiOn() ? [tuisTenTree] : []), ...(wekaOn() ? [wekasSteppingStones] : []), ...(parrotOn() ? [parrotsSeesaw] : []), ...(hopOn() ? [hopsGlowwormPond] : []), ...(lizardOn() ? [lizardBundles] : []), ...(pigeonOn() ? [pigeonNumberLine] : []), ...(swamphenOn() ? [swamphenReedRows] : []), ...(toonflapOn() ? [toonFlap] : []), ...(glyphOn() ? [glyphGates] : []), ...(orderupOn() ? [orderUp] : []), ...(goblinstormOn() ? [goblinStorm] : []), ...(circuitOn() ? [circuitRacer] : []), ...(showdownOn() ? [showdown] : []), ...(classliveOn() ? [classLive] : []), ...(starwebOn() ? [starWeb] : []), ...(bonkersOn() ? [bonkersQuest] : []), ...(potionOn() ? [potionShop] : []), ...(neonjumpOn() ? [neonJump] : [])];

/** Every game that can have saved games: the dashboard's, plus Power Clash even while its card is switched off. */
export const ALL_GAMES: GameDefinition[] = [...GAMES, ...(POWER_CLASH_ON ? [] : [powerClash]), ...(DRAGON_MATHS_ON ? [] : [dragonMaths]), ...(CLAN_QUEST_ON ? [] : [clanQuest]), ...(kingdomOn() ? [] : [kingdomKeeper]), ...(glyphOn() ? [] : [glyphGates]), ...(goblinstormOn() ? [] : [goblinStorm]), ...(starwebOn() ? [] : [starWeb]), ...(bonkersOn() ? [] : [bonkersQuest]), ...(potionOn() ? [] : [potionShop]), ...(neonjumpOn() ? [] : [neonJump])];

/** The hub's own achievement groups that are not games and have no card (migration 20261113000100: homework). */
export const HUB_ACHIEVEMENT_GROUPS: { id: string; name: string }[] = [
  { id: 'homework', name: 'Homework' },
  { id: 'quests', name: 'Class quests' },
];

/** A game's name for lists of saved games, even for Power Clash while its card is off. Also names the hub's own groups. */
export const gameLabel = (id: string | undefined) =>
  ALL_GAMES.find((game) => game.id === id)?.name ?? HUB_ACHIEVEMENT_GROUPS.find((g) => g.id === id)?.name;

export function findGame(id: string | undefined): GameDefinition | undefined {
  return GAMES.find((game) => game.id === id);
}

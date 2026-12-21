/**
 * Hero Titles (docs/QUEST-REWARDS-PLAN.md, stage 2): a fixed list of friendly titles a pupil can win from a class quest and
 * show under their name. No rank words and nothing that compares pupils, so teachers never need to check them.
 *
 * The ids are mirrored in hero_title_ids() in supabase/migrations/20261130060949_silly_titles.sql (latest version; a test checks they match;
 * first in 20261119000500_hero_titles.sql).
 * Ids are worn in the avatar's `title` key, so each must be lower-case letters and dashes, 24 characters at most.
 */
export interface HeroTitle {
  id: string;
  name: string;
  emoji: string;
  /** A special title: won by a feat or given by hand, never on the quest list, shown in gold. */
  special?: boolean;
  /** How a special title is won, for My titles. */
  how?: string;
}

export const HERO_TITLES: readonly HeroTitle[] = [
  { id: 'the-brave', name: 'the Brave', emoji: '🦁' },
  { id: 'the-kind', name: 'the Kind', emoji: '💛' },
  { id: 'the-curious', name: 'the Curious', emoji: '🔍' },
  { id: 'the-bold', name: 'the Bold', emoji: '⚡' },
  { id: 'the-wise', name: 'the Wise', emoji: '🦉' },
  { id: 'the-cheerful', name: 'the Cheerful', emoji: '😊' },
  { id: 'the-patient', name: 'the Patient', emoji: '🐢' },
  { id: 'the-steady', name: 'the Steady', emoji: '⛰️' },
  { id: 'moon-walker', name: 'Moon Walker', emoji: '🌙' },
  { id: 'star-seeker', name: 'Star Seeker', emoji: '⭐' },
  { id: 'gem-finder', name: 'Gem Finder', emoji: '💎' },
  { id: 'dragon-friend', name: 'Dragon Friend', emoji: '🐉' },
  { id: 'kind-captain', name: 'Kind Captain', emoji: '⚓' },
  { id: 'cloud-rider', name: 'Cloud Rider', emoji: '☁️' },
  { id: 'wave-surfer', name: 'Wave Surfer', emoji: '🌊' },
  { id: 'number-explorer', name: 'Number Explorer', emoji: '🧭' },
  { id: 'puzzle-solver', name: 'Puzzle Solver', emoji: '🧩' },
  { id: 'map-maker', name: 'Map Maker', emoji: '🗺️' },
  { id: 'treasure-hunter', name: 'Treasure Hunter', emoji: '🪙' },
  { id: 'forest-ranger', name: 'Forest Ranger', emoji: '🌲' },
  { id: 'sky-sailor', name: 'Sky Sailor', emoji: '⛵' },
  { id: 'comet-chaser', name: 'Comet Chaser', emoji: '☄️' },
  { id: 'glow-worm-keeper', name: 'Glow-worm Keeper', emoji: '✨' },
  { id: 'kiwi-guardian', name: 'Kiwi Guardian', emoji: '🥝' },
  { id: 'storm-dancer', name: 'Storm Dancer', emoji: '🌩️' },
  { id: 'quest-keeper', name: 'Quest Keeper', emoji: '🛡️' },
  { id: 'rainbow-maker', name: 'Rainbow Maker', emoji: '🌈' },
  { id: 'monster-tamer', name: 'Monster Tamer', emoji: '👾' },
  { id: 'castle-builder', name: 'Castle Builder', emoji: '🏰' },
  { id: 'river-runner', name: 'River Runner', emoji: '🏞️' },
  { id: 'mountain-climber', name: 'Mountain Climber', emoji: '🧗' },
  { id: 'light-bringer', name: 'Light Bringer', emoji: '🔦' },
  // Silly ones (James, 30 Nov 2026 NZ): 20261130060949_silly_titles.sql.
  { id: 'the-wobbly', name: 'the Wobbly', emoji: '🍮' },
  { id: 'captain-noodle', name: 'Captain Noodle', emoji: '🍜' },
  { id: 'the-sneezy', name: 'the Sneezy', emoji: '🤧' },
  { id: 'sir-snacks-a-lot', name: 'Sir Snacks-a-lot', emoji: '🍪' },
  { id: 'sock-wizard', name: 'Sock Wizard', emoji: '🧦' },
  { id: 'banana-boss', name: 'Banana Boss', emoji: '🍌' },
  { id: 'the-giggly', name: 'the Giggly', emoji: '🤭' },
  { id: 'professor-wiggles', name: 'Professor Wiggles', emoji: '🐛' },
  { id: 'pickle-pirate', name: 'Pickle Pirate', emoji: '🥒' },
  { id: 'duck-whisperer', name: 'Duck Whisperer', emoji: '🦆' },
  { id: 'the-fluffy', name: 'the Fluffy', emoji: '🐑' },
  { id: 'toast-knight', name: 'Toast Knight', emoji: '🍞' },
  { id: 'jelly-legs', name: 'Jelly Legs', emoji: '🦵' },
  { id: 'cheese-goblin', name: 'Cheese Goblin', emoji: '🧀' },
  { id: 'llama-drama', name: 'Llama Drama', emoji: '🦙' },
  { id: 'the-upside-down', name: 'the Upside-Down', emoji: '🙃' },
  { id: 'potato-prince', name: 'Potato Prince', emoji: '🥔' },
  { id: 'chicken-dancer', name: 'Chicken Dancer', emoji: '🐔' },
  { id: 'disco-penguin', name: 'Disco Penguin', emoji: '🐧' },
  { id: 'bubble-blower', name: 'Bubble Blower', emoji: '🧼' },
];

/**
 * Special titles: won by a feat (the server adds the owned_titles row) or given by hand, never picked from a quest reward.
 * Mirrored in special_title_ids() in supabase/migrations/20261221084803_creator_destroyer.sql (latest version; a test checks they match).
 * Before that: 20261218112603_new_games_far_rewards.sql, 20261217124659_monsters_alien_rewards.sql, 20261122000200_gem_lord.sql, 20261122000100_clan_famous.sql, 20261121000300_tess_title.sql, 20261120001600_special_titles.sql.
 */
export const SPECIAL_TITLES: readonly HeroTitle[] = [
  // Won with the Dragon Slayer's Crown (20261120001700_ultimate_dragon_slayer.sql).
  { id: 'ultimate-dragon-slayer', name: 'Ultimate Dragon Slayer', emoji: '🐲', special: true, how: 'Slay the dragon twice in one season in Dragon Maths.' },
  // Given by hand to Lucky Lynx 65 (20261121000300_tess_title.sql).
  { id: 'tess-the-best', name: 'Tess the Best! Nepotism Award!', emoji: '🏅', special: true, how: 'Given by Mr Riley.' },
  // Won with the Hall of Fame Star (20261122000100_clan_famous.sql).
  { id: 'the-famous', name: 'The Famous', emoji: '🌟', special: true, how: 'Finish a Clan Quest season in the top 5 for fame.' },
  // Won by finishing the Gem Book's Rare Gem Collection (20261122000200_gem_lord.sql).
  { id: 'the-gem-lord', name: 'The Gem Lord', emoji: '👑', special: true, how: 'Find all 7 rare gems for your Gem Book in Diamond Drop.' },
  // Given by hand to Zappy Bear 22 (20261130091451_sky_isle_queen.sql).
  { id: 'sky-isle-queen', name: 'Sky Isle Queen', emoji: '👸', special: true, how: 'Given by Mr Riley.' },
  // Won in Century Club by working hard on the maths ladder (20261203062940_century_awards.sql, century_awards()).
  { id: 'century-hero', name: 'Hundred Hero', emoji: '💯', special: true, how: 'Do your first daily 100 in Century Club.' },
  { id: 'century-climber', name: 'Ladder Climber', emoji: '🪜', special: true, how: 'Do your daily 100 in Century Club on 10 days.' },
  { id: 'century-ninja', name: 'Number Ninja', emoji: '🥷', special: true, how: 'Do your daily 100 in Century Club on 25 days.' },
  { id: 'century-brain', name: 'Brain Builder', emoji: '🧠', special: true, how: 'Do your daily 100 in Century Club on 50 days.' },
  { id: 'century-rung-runner', name: 'Rung Runner', emoji: '🏃', special: true, how: 'Do your daily 100 in Century Club on 5 school days in a row.' },
  { id: 'century-unstoppable', name: 'Unstoppable', emoji: '🚀', special: true, how: 'Do your daily 100 in Century Club on 20 school days in a row.' },
  { id: 'century-crusher', name: 'Question Crusher', emoji: '💥', special: true, how: 'Answer 10,000 Century Club questions.' },
  { id: 'century-speed-spark', name: 'Speed Spark', emoji: '⚡', special: true, how: 'Finish 200 Speed sets in Century Club.' },
  { id: 'century-calm', name: 'Calm Thinker', emoji: '🌿', special: true, how: 'Finish 200 Chill and think sets in Century Club.' },
  { id: 'century-centurion', name: 'The Centurion', emoji: '🏛️', special: true, how: 'Do your daily 100 in Century Club on 100 days.' },
  // Christmas Spirit, December 2026 (20261204071553_xmas_spirit.sql, xmas_awards()).
  { id: 'xmas-elf', name: 'Santa’s Little Helper', emoji: '🧝', special: true, how: 'Finish 1 Christmas Spirit challenge (December 2026).' },
  { id: 'xmas-snow-wizard', name: 'Snow Wizard', emoji: '❄️', special: true, how: 'Finish 5 Christmas Spirit challenges (December 2026).' },
  { id: 'xmas-reindeer', name: 'Reindeer Rider', emoji: '🦌', special: true, how: 'Finish 8 Christmas Spirit challenges (December 2026).' },
  { id: 'xmas-legend', name: 'Christmas Legend', emoji: '🎅', special: true, how: 'Finish all 10 Christmas Spirit challenges (December 2026).' },
  // Holiday quests (20261206102927_holiday_quests.sql, holiday_rewards).
  { id: 'ny-spark', name: 'New Year Spark', emoji: '🎇', special: true, how: 'Finish 1 New Year Fireworks challenge.' },
  { id: 'ny-legend', name: 'Fireworks Legend', emoji: '🎆', special: true, how: 'Finish all 6 New Year Fireworks challenges.' },
  { id: 'waitangi-team', name: 'Team Player', emoji: '🤝', special: true, how: 'Finish 1 Waitangi Day challenge.' },
  { id: 'waitangi-legend', name: 'Kotahitanga Champion', emoji: '🌿', special: true, how: 'Finish all 6 Waitangi Day challenges.' },
  { id: 'easter-hunter', name: 'Egg Hunter', emoji: '🥚', special: true, how: 'Find 1 egg in the Easter Egg Hunt.' },
  { id: 'easter-legend', name: 'Golden Egg Legend', emoji: '🐰', special: true, how: 'Find all 8 eggs in the Easter Egg Hunt.' },
  { id: 'anzac-planter', name: 'Poppy Planter', emoji: '🌺', special: true, how: 'Lay 1 poppy in the ANZAC Day quest.' },
  { id: 'anzac-keeper', name: 'Poppy Keeper', emoji: '🕊️', special: true, how: 'Lay all 6 poppies in the ANZAC Day quest.' },
  { id: 'kings-helper', name: 'Royal Helper', emoji: '🛡️', special: true, how: 'Win 1 jewel in the King’s Birthday quest.' },
  { id: 'kings-legend', name: 'Crown Champion', emoji: '👑', special: true, how: 'Win all 6 jewels in the King’s Birthday quest.' },
  { id: 'matariki-gazer', name: 'Star Gazer', emoji: '🔭', special: true, how: 'Light 1 star in the Matariki quest.' },
  { id: 'matariki-legend', name: 'Nine Stars Navigator', emoji: '🌟', special: true, how: 'Light all 9 stars in the Matariki quest.' },
  { id: 'labour-builder', name: 'Busy Builder', emoji: '🔨', special: true, how: 'Finish 1 Labour Day challenge.' },
  { id: 'labour-legend', name: 'Eight Hour Hero', emoji: '🏡', special: true, how: 'Finish all 8 Labour Day challenges.' },
  // Maths Monsters alien world (20261217124659_monsters_alien_rewards.sql, monster_alien_rewards()).
  { id: 'space-ranger', name: 'Space Ranger', emoji: '👩‍🚀', special: true, how: 'Beat or catch the Star Keeper on Planet Numora in Maths Monsters.' },
  // Far-point rewards for the new games (20261218112603_new_games_far_rewards.sql, far_rewards()): each comes with a gold picture.
  { id: 'cinder-warden', name: 'Flame Warden', emoji: '🔥', special: true, how: 'Win all twenty lands of Cinderwatch.' },
  { id: 'reel-legend', name: 'Legend of the Bay', emoji: '🎣', special: true, how: 'Catch all 22 kinds of fish in Reel Bay.' },
  { id: 'tinytown-mayor', name: 'Mayor of Five Towns', emoji: '🏙️', special: true, how: 'Open all five maps in Tiny Town.' },
  { id: 'hollow-legend', name: 'Harvest Legend', emoji: '🌾', special: true, how: 'Grow your farm to level 20 in Harvest Hollow.' },
  { id: 'cozy-keeper', name: 'Island Keeper', emoji: '🏝️', special: true, how: 'Finish a Cozy Island visit on 20 different days.' },
  { id: 'deepglow-diver', name: 'Lantern of the Deep', emoji: '🏮', special: true, how: 'Clear all 12 deeper floors of Deepglow.' },
  { id: 'brawl-champion', name: 'Bolt Champion', emoji: '🤖', special: true, how: 'Win all 12 Champion rematches in Bolt Brawlers.' },
  { id: 'boostball-star', name: 'Rocket Superstar', emoji: '🚀', special: true, how: 'Win all four cups in Boost Ball.' },
  { id: 'falcon-sky-ace', name: 'Sky Ace', emoji: '🦅', special: true, how: 'Beat the Swarm Queen on wave 40 of Falcon Flight.' },
  // Legendary: comes with each game's Tier 10 achievement (20261221084803_creator_destroyer.sql, tier_titles()).
  { id: 'the-creator', name: 'The Creator', emoji: '🌌', special: true, how: 'Reach Tier 10 in Spout Town.' },
  { id: 'the-destroyer', name: 'The Destroyer', emoji: '🕳️', special: true, how: 'Reach Tier 10 in Snack Hole.' },
];

const BY_ID = new Map([...HERO_TITLES, ...SPECIAL_TITLES].map((t) => [t.id, t]));

export const heroTitle = (id: unknown): HeroTitle | undefined => (typeof id === 'string' ? BY_ID.get(id) : undefined);

/** The title a saved avatar is wearing, if any. */
export const titleOf = (avatar: unknown): HeroTitle | undefined =>
  avatar && typeof avatar === 'object' ? heroTitle((avatar as Record<string, unknown>).title) : undefined;

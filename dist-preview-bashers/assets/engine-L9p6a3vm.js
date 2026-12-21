import { c as RUN_AWAY_CHANCE, d as WEAPONS$1, f as expNeeded, i as CLASSES, l as SELL_BACK, r as ARMOURS } from "./events-Cj9h1v1j.js";
var DT = 1 / 60;
var RUN_STEPS = 10800;
var MINIBOSS_AT = 5400;
var BOSS_AT = 9e3;
var HERO_RADIUS = .45;
/** Bosses only take this share of a blast, so a blast can't one-shot a boss. */
var BOSS_WIPE_SHARE = .25;
var GEM_PICKUP = .6;
var BASE_MAGNET = 1.6;
/** Gems needed to go from level n to n + 1. */
function gemsToNext(level) {
	return 2 + level;
}
/** The question slot a level-up asks (level-ups 3, 6, 9 … ask slots 0, 1, 2 …), or null for a level-up with no question. */
function questionSlot(levelUp) {
	return levelUp % 3 === 2 ? (levelUp - 2) / 3 : null;
}
var CHOICES = {
	wrong: 2,
	right: 3,
	quick: 4
};
var L = (damage, cooldown, count, area, speed, pierce) => ({
	damage,
	cooldown,
	count,
	area,
	speed,
	pierce
});
var WEAPONS = {
	blades: {
		id: "blades",
		name: "Spinning Blades",
		blurb: "Swords spin around you.",
		levels: [
			L(10, 20, 2, 1.8, .9, 0),
			L(12, 20, 3, 1.9, .9, 0),
			L(14, 18, 3, 2.1, 1, 0),
			L(16, 18, 4, 2.2, 1, 0),
			L(20, 16, 5, 2.4, 1.1, 0)
		],
		evolvesWith: "armour",
		evolved: {
			name: "Blade Storm",
			blurb: "A storm of blades shreds the whole screen.",
			stats: L(30, 12, 8, 2.8, 1.4, 0),
			wipeEvery: 480,
			wipeDamage: 80
		}
	},
	fireball: {
		id: "fireball",
		name: "Fireball",
		blurb: "Hurls fire at the nearest monster.",
		levels: [
			L(14, 55, 1, 1.2, 9, 0),
			L(16, 50, 1, 1.3, 9, 0),
			L(18, 48, 2, 1.4, 10, 0),
			L(22, 45, 2, 1.5, 10, 0),
			L(26, 40, 3, 1.7, 11, 0)
		],
		evolvesWith: "tome",
		evolved: {
			name: "Meteor Storm",
			blurb: "Meteors rain down on every monster.",
			stats: L(40, 30, 4, 2.2, 12, 0),
			wipeEvery: 540,
			wipeDamage: 100
		}
	},
	lightning: {
		id: "lightning",
		name: "Lightning",
		blurb: "Bolts strike random monsters.",
		levels: [
			L(18, 75, 2, .9, 0, 0),
			L(20, 70, 2, 1, 0, 0),
			L(22, 65, 3, 1, 0, 0),
			L(26, 60, 3, 1.1, 0, 0),
			L(30, 55, 4, 1.2, 0, 0)
		],
		evolvesWith: "crown",
		evolved: {
			name: "Thunder God",
			blurb: "Thunder hits the whole screen.",
			stats: L(45, 40, 6, 1.6, 0, 0),
			wipeEvery: 480,
			wipeDamage: 90
		}
	},
	aura: {
		id: "aura",
		name: "Holy Aura",
		blurb: "A glowing circle hurts monsters near you.",
		levels: [
			L(5, 20, 1, 1.6, 0, 0),
			L(6, 20, 1, 1.8, 0, 0),
			L(7, 18, 1, 2, 0, 0),
			L(8, 18, 1, 2.2, 0, 0),
			L(10, 16, 1, 2.5, 0, 0)
		],
		evolvesWith: "holywater",
		evolved: {
			name: "Sun Flare",
			blurb: "The sun bursts across the screen.",
			stats: L(16, 14, 1, 3.2, 0, 0),
			wipeEvery: 600,
			wipeDamage: 90
		}
	},
	nova: {
		id: "nova",
		name: "Ice Nova",
		blurb: "Freezing rings slow and hurt monsters.",
		levels: [
			L(8, 120, 1, 3.5, 0, 0),
			L(10, 110, 1, 3.8, 0, 0),
			L(12, 100, 1, 4.1, 0, 0),
			L(14, 95, 1, 4.4, 0, 0),
			L(18, 90, 1, 4.8, 0, 0)
		],
		evolvesWith: "snow",
		evolved: {
			name: "Blizzard",
			blurb: "A blizzard freezes the whole screen.",
			stats: L(28, 70, 1, 6, 0, 0),
			wipeEvery: 540,
			wipeDamage: 80
		}
	},
	axes: {
		id: "axes",
		name: "Throwing Axes",
		blurb: "Axes fly up and crash down through monsters.",
		levels: [
			L(16, 70, 1, .5, 11, 99),
			L(18, 65, 2, .5, 11, 99),
			L(22, 60, 2, .6, 12, 99),
			L(26, 55, 3, .6, 12, 99),
			L(30, 50, 3, .7, 13, 99)
		],
		evolvesWith: "gauntlets",
		evolved: {
			name: "Axe Tornado",
			blurb: "A tornado of axes tears through everything.",
			stats: L(40, 35, 5, .8, 13, 99),
			wipeEvery: 540,
			wipeDamage: 90
		}
	},
	arrows: {
		id: "arrows",
		name: "Arrows",
		blurb: "Arrows fly the way you are going.",
		levels: [
			L(9, 40, 1, .3, 14, 2),
			L(10, 36, 2, .3, 14, 2),
			L(12, 32, 2, .3, 15, 3),
			L(14, 30, 3, .3, 15, 3),
			L(16, 26, 4, .35, 16, 4)
		],
		evolvesWith: "boots",
		evolved: {
			name: "Arrow Rain",
			blurb: "Arrows rain from the sky on every monster.",
			stats: L(24, 18, 6, .4, 18, 6),
			wipeEvery: 480,
			wipeDamage: 80
		}
	},
	bubble: {
		id: "bubble",
		name: "Bubble Shield",
		blurb: "A bubble blocks a hit, then grows back.",
		levels: [
			L(0, 360, 1, 1, 0, 0),
			L(0, 320, 1, 1, 0, 0),
			L(6, 300, 2, 1.6, 0, 0),
			L(8, 270, 2, 1.8, 0, 0),
			L(10, 240, 3, 2, 0, 0)
		],
		evolvesWith: "spiky",
		evolved: {
			name: "Spiky Fortress",
			blurb: "A spiky fortress blasts monsters away.",
			stats: L(30, 180, 4, 2.8, 0, 0),
			wipeEvery: 600,
			wipeDamage: 80
		}
	}
};
var WEAPON_IDS = Object.keys(WEAPONS);
var PASSIVES = {
	armour: {
		id: "armour",
		name: "Armour",
		blurb: "Take 1 less damage from every hit."
	},
	spiky: {
		id: "spiky",
		name: "Spiky Shield",
		blurb: "Monsters that touch you get hurt."
	},
	boots: {
		id: "boots",
		name: "Swift Boots",
		blurb: "Move 8% faster."
	},
	tome: {
		id: "tome",
		name: "Spell Tome",
		blurb: "Attack 8% more often."
	},
	crown: {
		id: "crown",
		name: "Crown",
		blurb: "Gems are worth 10% more."
	},
	holywater: {
		id: "holywater",
		name: "Holy Water",
		blurb: "Slowly heal."
	},
	snow: {
		id: "snow",
		name: "Snow Crystal",
		blurb: "Attacks 8% bigger."
	},
	gauntlets: {
		id: "gauntlets",
		name: "Gauntlets",
		blurb: "Hit 10% harder."
	},
	magnet: {
		id: "magnet",
		name: "Magnet",
		blurb: "Pull gems from further away."
	},
	heart: {
		id: "heart",
		name: "Heart",
		blurb: "+20 health."
	}
};
var PASSIVE_IDS = Object.keys(PASSIVES);
/** What one level of each passive adds. */
var PASSIVE_STEP = {
	armour: 1,
	spiky: 6,
	boots: .08,
	tome: .08,
	crown: .1,
	holywater: .4,
	snow: .08,
	gauntlets: .1,
	magnet: .25,
	heart: 20
};
/**
* The numbers in the unlocks. Raised 20 Nov 2026 (James: heroes came too fast; a first test reached level 31 and 38 and
* about 2,000 monsters a run): level 35 needs a strong run, and 20,000 monsters is about two school days of runs.
* record_goblinstorm_run in migration 20261120000100 uses the same numbers: change both together.
*/
var UNLOCK_AT = {
	level: 35,
	kills: 2e4,
	noHitSeconds: 120,
	evolutions: 3
};
var UNLOCK_WORDS = {
	free: "Ready to play",
	level: `Reach level ${UNLOCK_AT.level} in one run`,
	kills: `Beat ${UNLOCK_AT.kills.toLocaleString("en-NZ")} monsters in total`,
	boss1: "Beat the Goblin King",
	nohit: `Survive ${UNLOCK_AT.noHitSeconds} seconds without being hit`,
	boss4: "Beat the Ice Dragon",
	evolve3: `Evolve ${UNLOCK_AT.evolutions} different weapons in one run`
};
var hero = (h) => ({
	armour: 0,
	might: 1,
	area: 1,
	magnet: 1,
	regen: 0,
	crit: 0,
	chill: 0,
	rage: 0,
	...h
});
var HEROES = [
	hero({
		id: "knight",
		name: "Knight",
		blurb: "Slow but very tough.",
		speed: 3,
		health: 140,
		weapon: "blades",
		armour: 2,
		unlock: "free"
	}),
	hero({
		id: "ranger",
		name: "Ranger",
		blurb: "Quick, with a long gem pull.",
		speed: 4.2,
		health: 80,
		weapon: "arrows",
		magnet: 1.3,
		unlock: "free"
	}),
	hero({
		id: "wizard",
		name: "Wizard",
		blurb: "Bigger spells.",
		speed: 3.5,
		health: 80,
		weapon: "fireball",
		area: 1.2,
		unlock: "level"
	}),
	hero({
		id: "barbarian",
		name: "Barbarian",
		blurb: "Hits harder when hurt.",
		speed: 3.5,
		health: 120,
		weapon: "axes",
		rage: .5,
		unlock: "kills"
	}),
	hero({
		id: "cleric",
		name: "Cleric",
		blurb: "Heals as they go.",
		speed: 3.1,
		health: 100,
		weapon: "aura",
		regen: 1.5,
		unlock: "boss1"
	}),
	hero({
		id: "rogue",
		name: "Rogue",
		blurb: "The fastest, with lucky hits.",
		speed: 4.6,
		health: 75,
		weapon: "lightning",
		crit: .2,
		unlock: "nohit"
	}),
	hero({
		id: "witch",
		name: "Frost Witch",
		blurb: "Monsters near her slow down.",
		speed: 3.5,
		health: 95,
		weapon: "nova",
		chill: .15,
		unlock: "boss4"
	}),
	hero({
		id: "dragonkid",
		name: "Dragon Kid",
		blurb: "Tough scales, hot breath.",
		speed: 3.6,
		health: 100,
		weapon: "fireball",
		armour: 1,
		might: 1.1,
		unlock: "evolve3",
		secret: true
	})
];
var m = (id, name, health, speed, damage, radius, gems) => ({
	id,
	name,
	health,
	speed,
	damage,
	radius,
	gems
});
var MAPS = [
	{
		id: "castle",
		name: "Castle Fields",
		tier: 1,
		monsters: [
			m("goblin", "Goblin", 8, 1.9, 6, .4, 1),
			m("bat", "Bat", 5, 3, 4, .3, 1),
			m("slime", "Big Slime", 30, 1.2, 10, .6, 3),
			m("troll", "Troll", 350, 1.5, 16, 1.1, 40),
			m("goblinking", "Goblin King", 750, 1.4, 22, 1.4, 0)
		]
	},
	{
		id: "forest",
		name: "Dark Forest",
		tier: 1.35,
		monsters: [
			m("mushroom", "Angry Mushroom", 8, 1.8, 6, .4, 1),
			m("wolf", "Wolf", 6, 3.2, 5, .4, 1),
			m("spider", "Spider", 30, 1.4, 10, .6, 3),
			m("giantspider", "Giant Spider", 350, 1.7, 16, 1.2, 40),
			m("ogre", "Forest Ogre", 750, 1.4, 22, 1.5, 0)
		]
	},
	{
		id: "graveyard",
		name: "Haunted Graveyard",
		tier: 1.8,
		monsters: [
			m("skeleton", "Skeleton", 8, 1.9, 6, .4, 1),
			m("ghost", "Ghost", 5, 3, 5, .4, 1),
			m("zombie", "Zombie", 34, 1.1, 11, .6, 3),
			m("boneknight", "Bone Knight", 350, 1.6, 18, 1.1, 40),
			m("lich", "Lich", 750, 1.4, 24, 1.3, 0)
		]
	},
	{
		id: "peaks",
		name: "Frozen Peaks",
		tier: 2.3,
		monsters: [
			m("imp", "Ice Imp", 8, 2, 6, .4, 1),
			m("frostwolf", "Frost Wolf", 6, 3.3, 5, .4, 1),
			m("yeti", "Yeti", 34, 1.2, 12, .7, 3),
			m("yetichief", "Yeti Chief", 350, 1.6, 18, 1.2, 40),
			m("icedragon", "Ice Dragon", 750, 1.5, 26, 1.6, 0)
		]
	},
	{
		id: "lava",
		name: "Lava Mines",
		tier: 2.8,
		monsters: [
			m("sprite", "Fire Sprite", 8, 2.1, 7, .35, 1),
			m("slug", "Lava Slug", 6, 2.8, 6, .4, 1),
			m("magma", "Magma Golem", 36, 1.1, 13, .7, 3),
			m("golem", "Golem", 350, 1.5, 20, 1.3, 40),
			m("firedragon", "Fire Dragon", 750, 1.5, 28, 1.7, 0)
		]
	},
	{
		id: "sunken",
		name: "Sunken Kingdom",
		tier: 2.4,
		storm: "current",
		monsters: [
			m("raider", "Sea Raider", 8, 2, 7, .4, 1),
			m("jelly", "Jellyfish", 6, 2.9, 6, .4, 1),
			m("crabknight", "Crab Knight", 38, 1.1, 13, .7, 3),
			m("giantcrab", "Giant Crab", 380, 1.5, 20, 1.3, 40),
			m("kraken", "Kraken", 820, 1.4, 28, 1.8, 0)
		]
	},
	{
		id: "sky",
		name: "Sky Citadel",
		tier: 2.8,
		storm: "lightning",
		monsters: [
			m("harpy", "Storm Harpy", 8, 2.1, 7, .4, 1),
			m("gargoyle", "Gargoyle", 7, 3, 6, .4, 1),
			m("cloudgolem", "Cloud Golem", 38, 1.2, 13, .7, 3),
			m("roc", "Thunder Roc", 380, 1.7, 20, 1.3, 40),
			m("stormgiant", "Storm Giant", 820, 1.4, 29, 1.8, 0)
		]
	},
	{
		id: "crystal",
		name: "Crystal Caverns",
		tier: 3.1,
		storm: "split",
		monsters: [
			m("beetle", "Crystal Beetle", 8, 2, 7, .4, 1),
			m("shardbat", "Shard Bat", 6, 3.1, 6, .35, 1),
			m("gemgolem", "Gem Golem", 40, 1.1, 14, .7, 3),
			m("crystalqueen", "Crystal Queen", 400, 1.6, 21, 1.3, 40),
			m("wyrm", "Crystal Wyrm", 860, 1.5, 30, 1.8, 0)
		]
	},
	{
		id: "swamp",
		name: "Shadow Swamp",
		tier: 3.4,
		storm: "fog",
		monsters: [
			m("bogimp", "Bog Imp", 8, 2.1, 7, .4, 1),
			m("wisp", "Will-o’-Wisp", 6, 3.2, 6, .35, 1),
			m("hulk", "Swamp Hulk", 40, 1.1, 14, .75, 3),
			m("hag", "Hag of the Mire", 400, 1.6, 22, 1.2, 40),
			m("hydra", "Shadow Hydra", 880, 1.5, 31, 1.9, 0)
		]
	},
	{
		id: "citadel",
		name: "Storm King’s Citadel",
		tier: 4,
		storm: "rage",
		monsters: [
			m("stormgoblin", "Storm Goblin", 8, 2.2, 7, .4, 1),
			m("crow", "Storm Crow", 6, 3.3, 6, .35, 1),
			m("giant", "Goblin Giant", 42, 1.2, 15, .75, 3),
			m("stormknight", "Storm Knight", 420, 1.7, 22, 1.2, 40),
			m("stormking", "Storm King", 950, 1.5, 32, 1.9, 0)
		]
	}
];
/** The twists' numbers (see StormTwist). Each uses its own seeded numbers, so the first five maps play exactly as before. */
var STORM = {
	/** The sea's push, units a second (Swift Boots and the shop's Speed still beat it); a new way every this many steps. */
	current: {
		speed: 1.5,
		every: 1800
	},
	/** Every `every` steps, `count` rings appear: one on the hero, the rest within `spread`. They strike `warn` steps later. */
	lightning: {
		every: 200,
		warn: 100,
		count: 2,
		spread: 6,
		radius: 1.5,
		damage: 12,
		monsterDamage: 60
	},
	/** Small monsters a tough one breaks into. */
	split: { pieces: 2 },
	/** How far the hero sees in the fog (world units), and how much further each Storm Lantern level sees. */
	fog: {
		see: 6.5,
		lantern: 2.25
	},
	/** From half health the boss charges this many times as often, and a swarm of this many comes once. */
	rage: {
		chargeEvery: 2,
		swarm: 36
	},
	/** Gold from a Storm Lands run is this many times a run on the first five maps. */
	gold: 1.5
};
var WARM_UP_DAMAGE = .5;
/**
* On top of that, monsters born near the end are tougher still (James, 20 Nov 2026): × LAST_MINUTE_HEALTH from 2:00,
* × LAST_HALF_MINUTE_HEALTH from 2:30. Common, fast and tough monsters only; the mini-boss and boss keep their health.
*/
var LAST_MINUTE_HEALTH = 1.5;
/** How much tougher a common, fast or tough monster born at step `t` is than one born at the start. */
function healthGrowth(t) {
	const seconds = t / 60;
	const late = seconds >= 150 ? 2 : seconds >= 120 ? LAST_MINUTE_HEALTH : 1;
	return (1 + seconds / 90) * late;
}
var WAVES = [
	{
		from: 2,
		to: 40,
		kind: 0,
		every: 60,
		count: 2
	},
	{
		from: 25,
		to: 70,
		kind: 1,
		every: 70,
		count: 3
	},
	{
		from: 40,
		to: 180,
		kind: 0,
		every: 30,
		count: 3
	},
	{
		from: 60,
		to: 180,
		kind: 2,
		every: 100,
		count: 2
	},
	{
		from: 95,
		to: 180,
		kind: 1,
		every: 45,
		count: 4
	},
	{
		from: 120,
		to: 180,
		kind: 0,
		every: 20,
		count: 4
	}
];
/** A ring of common monsters closes in all at once at these seconds. */
var SWARMS = [
	45,
	105,
	135
];
/** Bosses charge: every this many steps, for this many steps, this much faster. */
var BOSS_CHARGE = {
	every: 240,
	lasts: 40,
	speed: 3
};
var SHOP = {
	might: {
		name: "Might",
		blurb: "+5% damage",
		step: .05
	},
	armour: {
		name: "Armour",
		blurb: "+1 armour (up to 3)",
		step: 1
	},
	speed: {
		name: "Speed",
		blurb: "+4% speed",
		step: .04
	},
	health: {
		name: "Health",
		blurb: "+10 health",
		step: 10
	},
	magnet: {
		name: "Magnet",
		blurb: "+10% gem pull",
		step: .1
	},
	gold: {
		name: "Gold",
		blurb: "+5% gold",
		step: .05
	}
};
var SHOP_IDS = Object.keys(SHOP);
var SHOP_COSTS = [
	200,
	400,
	700,
	1100,
	1600
];
var LEGENDARY = {
	fifth: {
		name: "Fifth Weapon",
		blurb: "Hold 5 weapons, not 4.",
		costs: [4e3],
		step: 1
	},
	secondwind: {
		name: "Second Wind",
		blurb: "Once a run, get back up with half your health.",
		costs: [3500],
		step: .5
	},
	stormmight: {
		name: "Storm Might",
		blurb: "+15% damage",
		costs: [
			1500,
			2500,
			3500
		],
		step: .15
	},
	surge: {
		name: "Storm Surge",
		blurb: "Evolution blasts come 15% sooner",
		costs: [
			1500,
			2500,
			3500
		],
		step: .15
	},
	anchor: {
		name: "Anchor Boots",
		blurb: "The sea pushes you 35% less",
		costs: [1200, 2e3],
		step: .35
	},
	lantern: {
		name: "Storm Lantern",
		blurb: "See further in the fog",
		costs: [1200, 2e3],
		step: 1
	}
};
var LEGENDARY_IDS = Object.keys(LEGENDARY);
/** Monster damage grows with the map's tier more gently than health: × (1 + (tier − 1) × this). */
var DAMAGE_PER_TIER = .25;
//#endregion
//#region shared/isles/config.ts
/**
* Every number in Sky Isles (docs/ISLES-COSY-PLAN.md, docs/ISLES-RULES.md), so the rules, How to play and the
* simulator all read the same ones. The cosy version (James, 3 Nov 2026): coins, sky crystals and islanders, nothing
* ever goes wrong. An original game: none of these come from Immortal Barons or Barren Realms Elite. Tuned with
* `npm run isles:sim`.
*/
/** The six kinds of building, plus an empty spot waiting to be built on. Each building has levels 1 to MAX_LEVEL. */
var PLOT_KINDS = [
	"farm",
	"mine",
	"dock",
	"house",
	"workshop",
	"library"
];
/** A new island at the start of a season: its building spots, in the order they were claimed (the art draws them in
* that order on the base's clearings), every building at level 1. */
var START = {
	spots: [
		"farm",
		"house",
		"mine",
		"farm",
		"dock",
		"empty"
	],
	coins: 150,
	islanders: 20,
	crystals: 0
};
/** Coins each kind of building makes a turn. */
var COINS = {
	farm: 6,
	mine: 8,
	dock: 4,
	house: 3,
	workshop: 2,
	library: 7
};
/** Sky crystals one Workshop makes a turn (kept in quarters). */
var WORKSHOP_CRYSTALS = .25;
/** A right answer to the sky pilot's question: everything collected this turn is multiplied by this. */
var FAIR_WIND = 1.15;
/** Building on a spot (or changing what's there, which starts again at level 1). */
var BUILD_COINS = {
	farm: 25,
	mine: 35,
	dock: 30,
	house: 25,
	workshop: 35,
	library: 40
};
var LEVEL_TIMES = {
	2: 4,
	3: 9
};
var LEVEL_CRYSTALS = {
	2: 0,
	3: 6
};
/**
* Bought in the Build step and put on one of the island's decoration places. Most are just pretty; three have one
* small help (`help`), and an island can have only one of each of those. `does` is in words a 9-year-old reads easily.
*/
var DECORATIONS = [
	{
		id: "flowers",
		name: "Flower beds",
		coins: 40,
		crystals: 0,
		does: "pretty"
	},
	{
		id: "bench",
		name: "Picnic bench",
		coins: 60,
		crystals: 0,
		does: "pretty"
	},
	{
		id: "lantern",
		name: "Stone lantern",
		coins: 80,
		crystals: 0,
		does: "pretty"
	},
	{
		id: "cherry",
		name: "Cherry blossom tree",
		coins: 120,
		crystals: 0,
		does: "pretty"
	},
	{
		id: "chimes",
		name: "Wind chimes",
		coins: 150,
		crystals: 0,
		does: "pretty"
	},
	{
		id: "bridge",
		name: "Little bridge",
		coins: 200,
		crystals: 0,
		does: "pretty"
	},
	{
		id: "fountain",
		name: "Fountain",
		coins: 300,
		crystals: 0,
		does: "pretty"
	},
	{
		id: "balloon",
		name: "Hot-air balloon",
		coins: 500,
		crystals: 5,
		does: "pretty"
	},
	{
		id: "rainbow",
		name: "Rainbow arch",
		coins: 800,
		crystals: 10,
		does: "pretty"
	},
	{
		id: "flags",
		name: "Sail flags",
		coins: 250,
		crystals: 0,
		does: "your sky-boats race a little faster",
		help: true
	},
	{
		id: "arch",
		name: "Welcome arch",
		coins: 200,
		crystals: 0,
		does: "islanders arrive twice as fast",
		help: true
	},
	{
		id: "telescope",
		name: "Star telescope",
		coins: 600,
		crystals: 5,
		does: "one more chunk of land drifts by each day",
		help: true
	}
];
/** Decoration places on each island base (the same order as BASES): spots round the edges and along the paths. */
var DECORATION_PLACES = [
	4,
	6,
	8,
	10,
	12
];
/** The five island bases the art draws, and the most spots each holds (Little, Growing, Big, Large, Grand). */
var BASES = [
	6,
	8,
	10,
	13,
	16
];
/** The Sky Lighthouse's four stages, each paid in coins and sky crystals once the island is a Grand Isle. */
var LIGHTHOUSE = [
	{
		coins: 600,
		crystals: 10
	},
	{
		coins: 750,
		crystals: 15
	},
	{
		coins: 900,
		crystals: 20
	},
	{
		coins: 1100,
		crystals: 25
	}
];
var FIRST_WIN_PRIZE = {
	coins: 30,
	crystals: 5
};
var LATER_WIN_PRIZE = {
	coins: 15,
	crystals: 0
};
/** The Sky Keeper portraits a pupil can choose from (src/games/isles/art/keepers/): 20 boys and 20 girls. Just for fun:
* a keeper has no powers. The server only saves an id from this list. */
var KEEPERS = [...Array.from({ length: 20 }, (_, i) => `b${String(i + 1).padStart(2, "0")}`), ...Array.from({ length: 20 }, (_, i) => `g${String(i + 1).padStart(2, "0")}`)];
/** The gifts a pupil can leave on a classmate's island. Each gives the classmate GIFT_COINS and costs nothing
* (James, 3 Nov 2026: free to give, once a day). */
var GIFTS = [
	{
		id: "flowers",
		name: "a bunch of flowers"
	},
	{
		id: "cake",
		name: "a cake"
	},
	{
		id: "lantern",
		name: "a paper lantern"
	}
];
//#endregion
//#region shared/lord/engine.ts
/** mulberry32. Returns the random number and the new state. */
function nextRandom(state) {
	const next = state + 1831565813 >>> 0;
	let t = next;
	t = Math.imul(t ^ t >>> 15, t | 1);
	t ^= t + Math.imul(t ^ t >>> 7, t | 61);
	return [((t ^ t >>> 14) >>> 0) / 4294967296, next];
}
var heroAttack = (h) => h.strength + WEAPONS$1[h.weapon].power;
var heroDefence = (h) => h.defence + ARMOURS[h.armour].power;
/** Today's date in New Zealand, as YYYY-MM-DD. The server's clock, not the browser's. */
function nzDate(now) {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: "Pacific/Auckland",
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).format(now);
}
var dayNumber = (date) => Math.floor(Date.parse(`${date}T00:00:00Z`) / 864e5);
function seasonOf(seasonOneStart, today) {
	const days = dayNumber(today) - dayNumber(seasonOneStart);
	if (days < 0) return {
		number: 0,
		dayOfSeason: 0,
		daysLeft: -days,
		started: false
	};
	const number = Math.floor(days / 35) + 1;
	const dayOfSeason = days % 35 + 1;
	return {
		number,
		dayOfSeason,
		daysLeft: 35 - dayOfSeason,
		started: true
	};
}
/** LORD's damage: a random half of your strength, plus the other half. */
function damageRoll(attack, rand) {
	const half = Math.floor(attack / 2);
	return half + Math.floor(rand() * (half + 1));
}
var canRun = (fight) => fight.kind === "forest";
function skillsFor(heroClass) {
	return CLASSES[heroClass].skills;
}
/** Plays one round: the hero acts, then the monster hits back. Pure: returns a new state. */
function stepFight(fight, action) {
	if (fight.over) throw new Error("This fight is over");
	let rng = fight.rng;
	const rand = () => {
		const [value, next] = nextRandom(rng);
		rng = next;
		return value;
	};
	const f = {
		...fight,
		log: []
	};
	f.round += 1;
	const log = f.log;
	let monsterActs = true;
	const hitMonster = (damage, crit = false) => {
		f.monsterHp = Math.max(0, f.monsterHp - damage);
		log.push({
			type: "hero-hit",
			damage,
			crit
		});
	};
	const bonus = f.round === 1 ? f.firstHitBonus : 1;
	if (action.type === "attack") hitMonster(Math.max(1, Math.round(damageRoll(f.heroAttack, rand) * bonus)));
	else if (action.type === "run") {
		if (!canRun(f)) throw new Error("You cannot run from this fight");
		const success = rand() < RUN_AWAY_CHANCE;
		log.push({
			type: "ran",
			success
		});
		if (success) {
			f.over = true;
			f.outcome = "fled";
			monsterActs = false;
		}
	} else {
		if (!skillsFor(f.heroClass).includes(action.skill)) throw new Error("Your class cannot do that");
		if (f.skillLeft <= 0) throw new Error("No skill uses left today");
		if (action.skill === "pinch" && f.goldPinched > 0) throw new Error("You already pinched this monster");
		f.skillLeft -= 1;
		switch (action.skill) {
			case "power-strike": {
				const damage = Math.max(1, Math.round(damageRoll(f.heroAttack, rand) * 2 * bonus));
				hitMonster(damage, true);
				log.push({
					type: "skill",
					skill: "power-strike",
					amount: damage
				});
				break;
			}
			case "zap": {
				const damage = Math.max(1, Math.round(f.heroAttack * 1.5 * bonus));
				hitMonster(damage);
				log.push({
					type: "skill",
					skill: "zap",
					amount: damage
				});
				break;
			}
			case "mend": {
				const healed = Math.min(f.heroMaxHp - f.heroHp, Math.ceil(f.heroMaxHp * .25));
				f.heroHp += healed;
				log.push({
					type: "skill",
					skill: "mend",
					amount: healed
				});
				break;
			}
			case "dodge":
				f.dodging = true;
				log.push({
					type: "skill",
					skill: "dodge",
					amount: 0
				});
				hitMonster(Math.max(1, Math.round(damageRoll(f.heroAttack, rand) * bonus)));
				break;
			case "pinch":
				f.goldPinched = Math.max(1, Math.floor(f.monster.gold / 4));
				log.push({
					type: "skill",
					skill: "pinch",
					amount: f.goldPinched
				});
				hitMonster(Math.max(1, Math.round(damageRoll(f.heroAttack, rand) * bonus)));
		}
	}
	if (!f.over && f.monsterHp <= 0) {
		f.over = true;
		f.outcome = "won";
		monsterActs = false;
	}
	if (monsterActs && !f.over) {
		if (f.dodging) {
			f.dodging = false;
			log.push({ type: "monster-missed" });
		} else {
			const raw = damageRoll(f.monster.strength, rand);
			const blocked = Math.floor(rand() * (f.heroDefence + 1)) + f.shield;
			const damage = Math.max(0, raw - blocked);
			f.heroHp = Math.max(0, f.heroHp - damage);
			log.push({
				type: "monster-hit",
				damage,
				blocked: Math.min(raw, blocked)
			});
			if (f.heroHp <= 0) {
				f.over = true;
				f.outcome = "lost";
			}
		}
	}
	if (f.over && f.outcome) log.push({
		type: "end",
		outcome: f.outcome
	});
	f.rng = rng;
	return f;
}
function canChallengeMaster(hero) {
	if (hero.level >= 12) return {
		ok: false,
		reason: "You have beaten every master. The dragon is next!"
	};
	if (hero.masterTried) return {
		ok: false,
		reason: "You already challenged your master today. Come back tomorrow."
	};
	const need = expNeeded(hero.level);
	if (hero.exp < need) return {
		ok: false,
		reason: `You need ${need - hero.exp} more experience before your master will fight you.`
	};
	return { ok: true };
}
function canFaceDragon(hero) {
	return hero.level >= 12 && hero.exp >= expNeeded(11);
}
/** Gold per HP at the healer. */
var healPrice = (level) => Math.max(1, Math.round(level * .25));
function healCost(hero, hp, discount = 0) {
	return Math.ceil(hp * healPrice(hero.level) * (1 - discount));
}
/** 1% off for every point of Kindness, up to 10%. */
var kindnessDiscount = (hero) => Math.min(.1, hero.kindness * .01);
function shopPrice(hero, cost, extraDiscount = 0) {
	return Math.ceil(cost * (1 - kindnessDiscount(hero)) * (1 - extraDiscount));
}
/**
* Buy a weapon or armour. Your old one is sold back for half its price first, then you pay, so
* saved-up gold can't skip half the game: the best gear needs enough strength or defence (LORD's rule).
*/
function buyGear(hero, slot, index, extraDiscount = 0) {
	const table = slot === "weapon" ? WEAPONS$1 : ARMOURS;
	const item = table[index];
	if (!item || index === 0) return {
		ok: false,
		reason: "The shop does not sell that."
	};
	if (index <= hero[slot]) return {
		ok: false,
		reason: "That is no better than what you have."
	};
	if ((slot === "weapon" ? hero.strength : hero.defence) < item.need) return {
		ok: false,
		reason: `You need ${item.need} base ${slot === "weapon" ? "strength" : "defence"} to use that. Beat your next master first.`
	};
	const refund = Math.floor(table[hero[slot]].cost * SELL_BACK);
	const paid = shopPrice(hero, item.cost, extraDiscount);
	if (hero.gold + refund < paid) return {
		ok: false,
		reason: `You need ${paid - refund - hero.gold} more gold (after selling your old one).`
	};
	return {
		ok: true,
		hero: {
			...hero,
			[slot]: index,
			gold: hero.gold + refund - paid
		},
		paid,
		refund
	};
}
//#endregion
export { SWARMS as $, WORKSHOP_CRYSTALS as A, HERO_RADIUS as B, KEEPERS as C, LIGHTHOUSE as D, LEVEL_TIMES as E, CHOICES as F, PASSIVES as G, LEGENDARY_IDS as H, DAMAGE_PER_TIER as I, RUN_STEPS as J, PASSIVE_IDS as K, DT as L, BOSS_AT as M, BOSS_CHARGE as N, PLOT_KINDS as O, BOSS_WIPE_SHARE as P, STORM as Q, GEM_PICKUP as R, GIFTS as S, LEVEL_CRYSTALS as T, MAPS as U, LEGENDARY as V, MINIBOSS_AT as W, SHOP_COSTS as X, SHOP as Y, SHOP_IDS as Z, COINS as _, healCost as a, gemsToNext as at, FAIR_WIND as b, heroDefence as c, seasonOf as d, UNLOCK_WORDS as et, shopPrice as f, BUILD_COINS as g, BASES as h, canRun as i, WEAPON_IDS as it, BASE_MAGNET as j, START as k, kindnessDiscount as l, stepFight as m, canChallengeMaster as n, WAVES as nt, healPrice as o, healthGrowth as ot, skillsFor as p, PASSIVE_STEP as q, canFaceDragon as r, WEAPONS as rt, heroAttack as s, questionSlot as st, buyGear as t, WARM_UP_DAMAGE as tt, nzDate as u, DECORATIONS as v, LATER_WIN_PRIZE as w, FIRST_WIN_PRIZE as x, DECORATION_PLACES as y, HEROES as z };

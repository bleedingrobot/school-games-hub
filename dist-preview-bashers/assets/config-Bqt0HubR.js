//#region shared/diamond/config.ts
var FIELD_W = 1e3;
/** Where the winch hangs (the claw's rope starts here). */
var PIVOT = {
	x: 500,
	y: 40
};
/** Things are buried only inside this slope from the winch (sideways ÷ down), so the claw can always reach them. */
var REACH_SLOPE = 2.2;
/** Field units the claw reels in each tick, by what it carries. */
var REEL_SPEED = {
	empty: 24,
	light: 13,
	medium: 9,
	heavy: 6,
	veryHeavy: 4,
	rockSmall: 5,
	rockBig: 3
};
/** In order of rarity; the gem at index i is new on level i + 1. */
var GEMS = [
	{
		id: "quartz",
		name: "Quartz",
		value: 2,
		weight: "light",
		slip: 0,
		r: 24,
		minY: 140
	},
	{
		id: "jade",
		name: "Jade",
		value: 4,
		weight: "light",
		slip: .1,
		r: 23,
		minY: 170
	},
	{
		id: "amethyst",
		name: "Amethyst",
		value: 6,
		weight: "light",
		slip: .2,
		r: 22,
		minY: 210
	},
	{
		id: "topaz",
		name: "Topaz",
		value: 10,
		weight: "medium",
		slip: .3,
		r: 21,
		minY: 250
	},
	{
		id: "emerald",
		name: "Emerald",
		value: 15,
		weight: "medium",
		slip: .35,
		r: 20,
		minY: 290
	},
	{
		id: "sapphire",
		name: "Sapphire",
		value: 25,
		weight: "medium",
		slip: .4,
		r: 19,
		minY: 330
	},
	{
		id: "ruby",
		name: "Ruby",
		value: 40,
		weight: "heavy",
		slip: .45,
		r: 18,
		minY: 370
	},
	{
		id: "fireOpal",
		name: "Fire Opal",
		value: 60,
		weight: "heavy",
		slip: .5,
		r: 17,
		minY: 410
	},
	{
		id: "starSapphire",
		name: "Star Sapphire",
		value: 90,
		weight: "heavy",
		slip: .55,
		r: 16,
		minY: 450
	},
	{
		id: "heartDiamond",
		name: "Heart Diamond",
		value: 0,
		weight: "veryHeavy",
		slip: 1,
		r: 22,
		minY: 610
	}
];
var GEM_IDS = GEMS.map((g) => g.id);
var gemOf = (id) => GEMS[GEM_IDS.indexOf(id)] ?? RARE_GEMS.find((g) => g.id === id);
var RARE_GEMS = [
	{
		id: "moonstone",
		name: "Moonstone",
		chance: .08,
		tier: "uncommon",
		value: 20,
		weight: "light",
		slip: .3,
		r: 24,
		minY: 480,
		about: "Glows softly, like the moon over the hills."
	},
	{
		id: "sunstone",
		name: "Sunstone",
		chance: .06,
		tier: "uncommon",
		value: 25,
		weight: "light",
		slip: .3,
		r: 24,
		minY: 490,
		about: "Warm as a summer morning, full of golden sparkles."
	},
	{
		id: "frostCrystal",
		name: "Frost Crystal",
		chance: .04,
		tier: "rare",
		value: 35,
		weight: "light",
		slip: .35,
		r: 24,
		minY: 500,
		about: "A snowflake that never melts."
	},
	{
		id: "rainbowOpal",
		name: "Rainbow Opal",
		chance: .03,
		tier: "rare",
		value: 50,
		weight: "medium",
		slip: .35,
		r: 24,
		minY: 510,
		about: "Every colour of the rainbow, dancing inside."
	},
	{
		id: "dragonEye",
		name: "Dragon's Eye",
		chance: .02,
		tier: "epic",
		value: 75,
		weight: "medium",
		slip: .4,
		r: 25,
		minY: 520,
		about: "Some say it still watches the dragon’s treasure."
	},
	{
		id: "galaxyGem",
		name: "Galaxy Gem",
		chance: .015,
		tier: "epic",
		value: 120,
		weight: "medium",
		slip: .4,
		r: 25,
		minY: 540,
		about: "A whole galaxy of stars, small enough to hold."
	},
	{
		id: "phoenixGem",
		name: "Fablet Rose",
		chance: .01,
		tier: "legendary",
		value: 250,
		weight: "medium",
		slip: .45,
		r: 26,
		minY: 560,
		about: "A rose made of glowing crystal. Only the luckiest miners ever see one."
	}
];
var RARE_IDS = RARE_GEMS.map((g) => g.id);
var isRare = (id) => !!id && RARE_IDS.includes(id);
var rareOf = (id) => RARE_GEMS.find((g) => g.id === id);
var RARE_TIER_NAME = {
	uncommon: "Uncommon",
	rare: "Rare",
	epic: "Epic",
	legendary: "Legendary"
};
/** The chance shown in the Gem Book, as a pupil reads it ("1.5% chance"). */
var chanceWords = (g) => `${Math.round(g.chance * 1e3) / 10}% chance`;
/** The Heart Diamond's two slips happen at these shares of the way up (from the level's seed, inside each range). */
var DIAMOND_SLIPS = [[.7, .85], [.25, .45]];
/** A gem that slips does so somewhere between these shares of the way up. */
var SLIP_AT = [.3, .8];
/** A dropped gem falls this much further out along the claw's line before landing (from the seed). */
var FALL_DISTANCE = [60, 140];
var ROCKS = {
	small: {
		r: 28,
		weight: "rockSmall"
	},
	big: {
		r: 42,
		weight: "rockBig"
	}
};
/** What a mystery sack can hold: coins (CHANCE shares), extra seconds, or a free boost for the next level. */
var SACK = {
	coinsChance: .55,
	secondsChance: .3,
	/** Coins in a sack: from COINS_LOW + level × COINS_PER_LEVEL up to twice that. */
	coinsLow: 5,
	coinsPerLevel: 3,
	seconds: 5
};
/** Field units a crab scuttles each tick (from the seed, between these). */
var CRAB_SPEED = [1, 2.2];
/** Chance a crab is carrying a gem (otherwise it's worth nothing and light). */
var CRAB_GEM_CHANCE = .7;
var DIG_TIERS = [
	"common",
	"uncommon",
	"rare",
	"giant",
	"ultra"
];
var LEVELS = [
	{
		level: 1,
		place: "Grassy Topsoil",
		gem: "quartz",
		seconds: 60,
		target: 15,
		gems: [12],
		smallRocks: 3,
		bigRocks: 1,
		sacks: 1,
		crabs: 0
	},
	{
		level: 2,
		place: "Clay Bank",
		gem: "jade",
		seconds: 60,
		target: 25,
		gems: [8, 7],
		smallRocks: 3,
		bigRocks: 2,
		sacks: 1,
		crabs: 0
	},
	{
		level: 3,
		place: "Old River Gravel",
		gem: "amethyst",
		seconds: 60,
		target: 40,
		gems: [
			6,
			6,
			5
		],
		smallRocks: 4,
		bigRocks: 2,
		sacks: 1,
		crabs: 0
	},
	{
		level: 4,
		place: "Glow-worm Cave",
		gem: "topaz",
		seconds: 70,
		target: 55,
		gems: [
			5,
			5,
			5,
			4
		],
		smallRocks: 4,
		bigRocks: 2,
		sacks: 2,
		crabs: 0
	},
	{
		level: 5,
		place: "Crystal Hollow",
		gem: "emerald",
		seconds: 70,
		target: 70,
		gems: [
			4,
			4,
			4,
			4,
			3
		],
		smallRocks: 4,
		bigRocks: 3,
		sacks: 2,
		crabs: 0
	},
	{
		level: 6,
		place: "Underground Lake",
		gem: "sapphire",
		seconds: 70,
		target: 100,
		gems: [
			3,
			4,
			4,
			4,
			3,
			3
		],
		smallRocks: 4,
		bigRocks: 3,
		sacks: 2,
		crabs: 2
	},
	{
		level: 7,
		place: "Fossil Seam",
		gem: "ruby",
		seconds: 75,
		target: 145,
		gems: [
			3,
			3,
			3,
			4,
			3,
			3,
			2
		],
		smallRocks: 5,
		bigRocks: 3,
		sacks: 2,
		crabs: 2
	},
	{
		level: 8,
		place: "Hot Springs",
		gem: "fireOpal",
		seconds: 80,
		target: 200,
		gems: [
			2,
			3,
			3,
			3,
			3,
			3,
			3,
			2
		],
		smallRocks: 5,
		bigRocks: 3,
		sacks: 2,
		crabs: 3
	},
	{
		level: 9,
		place: "Magma Edge",
		gem: "starSapphire",
		seconds: 80,
		target: 240,
		gems: [
			2,
			2,
			3,
			3,
			3,
			3,
			3,
			2,
			2
		],
		smallRocks: 5,
		bigRocks: 4,
		sacks: 2,
		crabs: 3
	},
	{
		level: 10,
		place: "The Diamond Heart",
		gem: "heartDiamond",
		seconds: 90,
		target: 0,
		gems: [
			2,
			2,
			2,
			3,
			3,
			3,
			2,
			2,
			1,
			1
		],
		smallRocks: 4,
		bigRocks: 4,
		sacks: 2,
		crabs: 2
	}
];
/** The level holding the Heart Diamond: the end of the first version of the game. */
var LAST_LEVEL = LEVELS.length;
/** The caverns' gems: a thinner mix than level 9 (the monsters are the point), never the Heart Diamond. */
var CAVE_GEMS = [
	2,
	2,
	2,
	2,
	2,
	2,
	1,
	1,
	1
];
var cave = (level, place, seconds, habitat, monsters, goal, favour) => ({
	level,
	place,
	gem: "starSapphire",
	seconds,
	target: 0,
	gems: CAVE_GEMS,
	smallRocks: 4,
	bigRocks: 3,
	sacks: 2,
	crabs: 1,
	cavern: {
		habitat,
		monsters,
		goal,
		...favour ? { favour } : {}
	}
});
var CAVERNS = [
	cave(11, "Mossy Burrows", 70, "leaf", 6, { count: 3 }),
	cave(12, "Drip Grotto", 70, "water", 7, { count: 4 }),
	cave(13, "Ember Tunnels", 70, "fire", 7, { count: 4 }),
	cave(14, "Frost Vault", 80, "ice", 8, { count: 5 }),
	cave(15, "Spark Seam", 75, "spark", 8, { count: 5 }),
	cave(16, "Boulder Deep", 80, "stone", 9, {
		count: 5,
		atLeast: "uncommon"
	}),
	cave(17, "Mixed Hollow", 80, "all", 9, {
		count: 5,
		kinds: true
	}),
	cave(18, "Giants' Rest", 85, "all", 9, {
		count: 4,
		atLeast: "rare"
	}, { giant: 2 }),
	cave(19, "Starlit Chasm", 85, "all", 10, {
		count: 6,
		atLeast: "rare"
	}),
	cave(20, "The Monster Heart", 90, "all", 11, { count: 7 }, { ultra: 2 })
];
var FIRST_CAVERN = LAST_LEVEL + 1;
var LAST_CAVERN = LAST_LEVEL + CAVERNS.length;
var isCavern = (level) => level >= FIRST_CAVERN && level <= LAST_CAVERN;
var FOSSIL_TIERS = [
	"common",
	"uncommon",
	"rare",
	"super"
];
var bed = (level, place, seconds, fossils, goal, home) => ({
	level,
	place,
	gem: "starSapphire",
	seconds,
	target: 0,
	gems: CAVE_GEMS,
	smallRocks: 4,
	bigRocks: 3,
	sacks: 2,
	crabs: 1,
	bed: {
		fossils,
		goal,
		...home ? { home } : {}
	}
});
var BEDS = [
	bed(21, "Moa Swamp", 70, 6, { count: 3 }, ["moa"]),
	bed(22, "Penguin Cliffs", 70, 7, { count: 4 }, ["kumimanu"]),
	bed(23, "Tar Pits", 75, 7, { count: 4 }, ["triceratops"]),
	bed(24, "Amber Forest", 75, 8, { count: 5 }, ["stegosaurus"]),
	bed(25, "Sea Reptile Reef", 80, 8, {
		count: 5,
		atLeast: "uncommon"
	}, ["mosasaur", "plesiosaur"]),
	bed(26, "Ice Age Cave", 80, 9, {
		count: 5,
		skeletons: 2
	}, ["sabretooth"]),
	bed(27, "Mammoth Steppe", 85, 9, { count: 6 }, ["mammoth"]),
	bed(28, "Dino Valley", 85, 10, {
		count: 6,
		atLeast: "rare"
	}, ["trex"]),
	bed(29, "Volcanic Ash Layer", 90, 10, { count: 7 }, ["brachiosaurus"]),
	bed(30, "The Bone Heart", 90, 9, {
		count: 0,
		megalodon: true
	})
];
var FIRST_BED = LAST_CAVERN + 1;
var LAST_BED = LAST_CAVERN + BEDS.length;
var isBed = (level) => level >= FIRST_BED && level <= LAST_BED;
var SPACE_TIERS = [
	"common",
	"uncommon",
	"rare",
	"super"
];
var rock = (level, place, seconds, finds, goal, moving) => ({
	level,
	place,
	gem: "starSapphire",
	seconds,
	target: 0,
	gems: CAVE_GEMS,
	smallRocks: 4,
	bigRocks: 3,
	sacks: 2,
	crabs: 1,
	asteroid: {
		finds,
		goal,
		...moving
	}
});
var SLOW = {
	share: .4,
	speed: [.15, .35]
};
var DRIFT = {
	share: .5,
	speed: [.25, .55]
};
var ASTEROIDS = [
	rock(31, "Launch Pad Rock", 70, 6, { count: 3 }, {
		drift: SLOW,
		orbits: 0
	}),
	rock(32, "Moon Dust Plains", 70, 7, { count: 4 }, {
		drift: DRIFT,
		orbits: 0
	}),
	rock(33, "Comet Tail", 75, 7, { count: 4 }, {
		drift: DRIFT,
		orbits: 1
	}),
	rock(34, "Red Planet Rubble", 75, 8, { count: 5 }, {
		drift: DRIFT,
		orbits: 1
	}),
	rock(35, "Crystal Asteroid", 80, 8, {
		count: 5,
		atLeast: "uncommon"
	}, { orbits: 2 }),
	rock(36, "Ring Belt", 80, 9, {
		count: 5,
		kinds: 2
	}, {
		orbits: 1,
		showers: true
	}),
	rock(37, "Nebula Cloud", 80, 9, { count: 6 }, {
		drift: SLOW,
		orbits: 0,
		showers: true
	}),
	rock(38, "Black Hole Edge", 85, 10, {
		count: 6,
		atLeast: "rare"
	}, {
		orbits: 0,
		pull: true
	}),
	rock(39, "Solar Flare Zone", 85, 10, { count: 7 }, {
		orbits: 1,
		showers: true
	}),
	rock(40, "The Star Heart", 90, 9, {
		count: 0,
		heart: true
	}, {
		orbits: 0,
		heart: true
	})
];
var FIRST_ASTEROID = LAST_BED + 1;
var LAST_ASTEROID = LAST_BED + ASTEROIDS.length;
var isAsteroid = (level) => level >= FIRST_ASTEROID && level <= LAST_ASTEROID;
/** The deepest level of all. */
var LAST_DEPTH = LAST_ASTEROID;
/** Low gravity: on the asteroids everything reels up this many times as fast. */
var LOW_GRAVITY = 1.25;
var boss = (level, place, spec) => ({
	level,
	place,
	gem: "starSapphire",
	seconds: 90,
	target: 0,
	gems: [],
	smallRocks: 0,
	bigRocks: 0,
	sacks: 0,
	crabs: 0,
	boss: spec
});
var BOSSES = [
	boss(101, "Grumble’s Burrow", {
		id: "grumble",
		name: "Grumble",
		what: "the Giant Mole",
		after: 10,
		health: 6,
		chest: 100,
		r: 70,
		y: 575,
		xMin: 260,
		xMax: 740,
		speed: 1.6,
		kickEvery: 6,
		kick: 1,
		rocks: 3,
		spot: 8,
		claw: "mole-paw"
	}),
	boss(102, "Wriggla’s Nest", {
		id: "wriggla",
		name: "Queen Wriggla",
		what: "the cave worm",
		after: 20,
		health: 8,
		chest: 200,
		r: 66,
		y: 570,
		xMin: 230,
		xMax: 770,
		speed: 1.6,
		kickEvery: 6,
		kick: 1,
		rocks: 3,
		spot: 13,
		claw: "worm-hook"
	}),
	boss(103, "Bonejaw’s Lair", {
		id: "bonejaw",
		name: "Old Bonejaw",
		what: "the fossil dragon",
		after: 30,
		health: 10,
		chest: 300,
		r: 64,
		y: 565,
		xMin: 210,
		xMax: 790,
		speed: 1.6,
		kickEvery: 6,
		kick: 1,
		rocks: 3,
		spot: 13,
		claw: "bone-talon"
	}),
	boss(104, "The Meteor Crater", {
		id: "moleKing",
		name: "The Meteor Mole King",
		what: "king of the asteroid moles",
		after: 40,
		health: 12,
		chest: 400,
		r: 62,
		y: 560,
		xMin: 200,
		xMax: 800,
		speed: 1.5,
		kickEvery: 5,
		kick: 1,
		rocks: 4,
		spot: 16,
		claw: "meteor-grabber"
	})
];
var LAST_BOSS = 101 + BOSSES.length - 1;
var isBoss = (level) => level >= 101 && level <= LAST_BOSS;
var BOSS_IDS = BOSSES.map((b) => b.boss.id);
var bossSpec = (id) => BOSSES.find((b) => b.boss.id === id).boss;
var levelSpec = (level) => isBoss(level) ? BOSSES[level - 101] : level > LAST_BED ? ASTEROIDS[level - FIRST_ASTEROID] : level > LAST_CAVERN ? BEDS[level - FIRST_BED] : level > LAST_LEVEL ? CAVERNS[level - FIRST_CAVERN] : LEVELS[level - 1];
/** A field is made again (from the next seed in line) until its gems are worth at least this many times the target. */
var FIELD_VALUE_MARGIN = 1.5;
var questionCap = (level) => isBoss(level) ? 12 : level === LAST_LEVEL || level === LAST_CAVERN || level === LAST_BED || level === LAST_ASTEROID ? 8 : 6;
var BOOSTS = [
	{
		id: "strongWinch",
		name: "Strong Winch",
		base: 20,
		perLevel: 10,
		about: "Heavy things reel up 50% faster."
	},
	{
		id: "luckyCharm",
		name: "Lucky Charm",
		base: 15,
		perLevel: 10,
		about: "Gems slip half as often."
	},
	{
		id: "extraTime",
		name: "Extra Time",
		base: 10,
		perLevel: 5,
		about: "10 more seconds."
	},
	{
		id: "rockBlaster",
		name: "Rock Blaster",
		base: 10,
		perLevel: 5,
		about: "The first rock you grab turns to dust."
	},
	{
		id: "monsterLure",
		name: "Monster Lure",
		base: 30,
		perLevel: 5,
		about: "Rare monsters turn up half as often again.",
		caverns: true
	},
	{
		id: "monsterNet",
		name: "Monster Net",
		base: 25,
		perLevel: 5,
		about: "The first monster that wriggles is caught for free.",
		caverns: true
	},
	{
		id: "fossilBrush",
		name: "Fossil Brush",
		base: 25,
		perLevel: 5,
		about: "The first fossil that cracks comes up anyway.",
		beds: true
	},
	{
		id: "digMap",
		name: "Dig Map",
		base: 20,
		perLevel: 5,
		about: "Shows whose bone each fossil is before you dig.",
		beds: true
	},
	{
		id: "tractorBeam",
		name: "Tractor Beam",
		base: 25,
		perLevel: 5,
		about: "The first space find that wobbles comes up anyway.",
		asteroids: true
	},
	{
		id: "starScanner",
		name: "Star Scanner",
		base: 20,
		perLevel: 5,
		about: "Shows which space finds are buried before you drop.",
		asteroids: true
	}
];
BOOSTS.map((b) => b.id);
/** The boosts a mystery sack can give (the first four, so sacks are as they always were). */
var SACK_BOOST_IDS = [
	"strongWinch",
	"luckyCharm",
	"extraTime",
	"rockBlaster"
];
/** The boosts on sale before a level. */
var boostsFor = (level) => (isBoss(level) ? [] : BOOSTS).filter((b) => b.caverns ? isCavern(level) : b.beds ? isBed(level) : b.asteroids ? isAsteroid(level) : true);
/** The number a boost's price is worked out from: the level, or the cavern's own number (1 to 10) in the Monster Dig. */
var priceLevel = (level) => isAsteroid(level) ? level - LAST_BED : isBed(level) ? level - LAST_CAVERN : isCavern(level) ? level - LAST_LEVEL : level;
/** Monster Lure: rare, giant and ultra monsters this many times as likely. */
var MONSTER_LURE = 1.5;
/** Strong Winch: everything heavier than light reels this many times as fast. */
var STRONG_WINCH = 1.5;
/** Lucky Charm: slip chances times this (not the Heart Diamond's). */
var LUCKY_CHARM = .5;
/** Until the first catch the claw swings slowly and only this far each way, over a big quartz straight below. */
var STARTER = {
	swingRange: 150,
	swingSpeed: 8,
	quartz: {
		x: PIVOT.x,
		y: 250,
		r: 62,
		value: 5
	}
};
/** A replay, or a try that doesn't pass, keeps this share of its coins (rounded down). Passing a new level keeps them all. */
var REPLAY_COIN_SHARE = .12;
var SLOTS = [
	"head",
	"rope",
	"trail",
	"catch",
	"winch",
	"hat"
];
var RARITY_PRICE = {
	common: 100,
	cool: 250,
	epic: 600,
	legendary: 1800
};
/** The special of the week costs this share of its price (rounded to 5). */
var SPECIAL_SHARE = .6;
/** Week numbers count Mondays from this New Zealand date (a Monday). */
var WEEK_ZERO = "2024-01-01";
/**
* The hub achievements (docs/DIAMOND-PLAN.md, section 6.5), as the migration lists them in achievement_types: the game
* celebrates one when a level's result crosses its goal. All kept through New Season.
*/
var ACHIEVEMENTS = [
	{
		id: "diamond-first-catch",
		name: "First Catch",
		emoji: "💎",
		measure: "diamond_gems",
		goal: 1,
		for: "Catch your first gem"
	},
	{
		id: "diamond-firm-grip",
		name: "Firm Grip: 10 slipping gems",
		emoji: "✊",
		measure: "diamond_grips",
		goal: 10,
		for: "Hold on to 10 slipping gems"
	},
	{
		id: "diamond-halfway",
		name: "Halfway Down: pass level 5",
		emoji: "⛏️",
		measure: "diamond_level",
		goal: 5,
		for: "Pass level 5"
	},
	{
		id: "diamond-collector",
		name: "Gem Collector: every kind of gem",
		emoji: "📖",
		measure: "diamond_kinds",
		goal: 9,
		for: "Catch every kind of gem"
	},
	{
		id: "diamond-finder",
		name: "Diamond Finder",
		emoji: "💖",
		measure: "diamond_found",
		goal: 1,
		for: "Catch the Heart Diamond"
	},
	{
		id: "diamond-star-miner",
		name: "Star Miner: all 30 stars",
		emoji: "⭐",
		measure: "diamond_stars",
		goal: 30,
		for: "3 stars on every level"
	},
	{
		id: "diamond-lucky-find",
		name: "Lucky Find: a rare gem",
		emoji: "🍀",
		measure: "diamond_rare_kinds",
		goal: 1,
		for: "Catch your first rare gem"
	},
	{
		id: "diamond-rare-hunter",
		name: "Rare Hunter: 4 rare gems",
		emoji: "🔮",
		measure: "diamond_rare_kinds",
		goal: 4,
		for: "Catch 4 different rare gems"
	},
	{
		id: "diamond-rare-hoard",
		name: "Rare Hoard: 25 rare gems",
		emoji: "👑",
		measure: "diamond_rare_total",
		goal: 25,
		for: "Catch 25 rare gems"
	},
	{
		id: "diamond-phoenix",
		name: "Fablet Rose Finder",
		emoji: "🌹",
		measure: "diamond_phoenix",
		goal: 1,
		for: "Catch the Fablet Rose (1% chance!)"
	},
	{
		id: "diamond-full-book",
		name: "Complete Collection: all 7 rare gems",
		emoji: "🏆",
		measure: "diamond_rare_kinds",
		goal: 7,
		for: "Catch all 7 rare gems"
	},
	{
		id: "diamond-monster-first",
		name: "Monster Catcher",
		emoji: "🐾",
		measure: "diamond_monster_kinds",
		goal: 1,
		for: "Catch your first monster in the Monster Dig"
	},
	{
		id: "diamond-monster-spotter",
		name: "Monster Spotter: 10 kinds",
		emoji: "🔎",
		measure: "diamond_monster_kinds",
		goal: 10,
		for: "Catch 10 different monsters"
	},
	{
		id: "diamond-monster-keeper",
		name: "Monster Keeper: 30 kinds",
		emoji: "📗",
		measure: "diamond_monster_kinds",
		goal: 30,
		for: "Catch 30 different monsters"
	},
	{
		id: "diamond-monster-shiny",
		name: "Shiny Finder",
		emoji: "✨",
		measure: "diamond_monster_shiny",
		goal: 1,
		for: "Catch a shiny monster"
	},
	{
		id: "diamond-monster-giant",
		name: "Giant Tamer",
		emoji: "😴",
		measure: "diamond_monster_giant",
		goal: 1,
		for: "Catch a sleeping giant"
	},
	{
		id: "diamond-monster-ultra",
		name: "Ultra Catch",
		emoji: "🌟",
		measure: "diamond_monster_ultra",
		goal: 1,
		for: "Catch an ultra rare monster"
	},
	{
		id: "diamond-monster-book",
		name: "Full Monster Book: all 75",
		emoji: "🏆",
		measure: "diamond_monster_kinds",
		goal: 75,
		for: "Catch all 75 monsters"
	},
	{
		id: "diamond-fossil-first",
		name: "First Fossil",
		emoji: "🦴",
		measure: "diamond_fossil_bones",
		goal: 1,
		for: "Dig up your first fossil bone"
	},
	{
		id: "diamond-fossil-half",
		name: "Half a Dino",
		emoji: "🦕",
		measure: "diamond_fossil_half",
		goal: 1,
		for: "Find half the bones of any skeleton"
	},
	{
		id: "diamond-fossil-whole",
		name: "Whole Skeleton",
		emoji: "🦖",
		measure: "diamond_fossil_skeletons",
		goal: 1,
		for: "Find every bone of a skeleton"
	},
	{
		id: "diamond-fossil-five",
		name: "Five Skeletons",
		emoji: "🏛️",
		measure: "diamond_fossil_skeletons",
		goal: 5,
		for: "Finish 5 skeletons in the Fossil Museum"
	},
	{
		id: "diamond-fossil-ammonite",
		name: "Golden Ammonite",
		emoji: "🐚",
		measure: "diamond_fossil_ammonite",
		goal: 1,
		for: "Dig up a Golden Ammonite"
	},
	{
		id: "diamond-fossil-megalodon",
		name: "Megalodon!",
		emoji: "🦈",
		measure: "diamond_fossil_megalodon",
		goal: 1,
		for: "Bring up a Megalodon bone"
	},
	{
		id: "diamond-fossil-museum",
		name: "Full Museum: all 12",
		emoji: "🏆",
		measure: "diamond_fossil_skeletons",
		goal: 12,
		for: "Finish all 12 skeletons"
	},
	{
		id: "diamond-find-first",
		name: "Lucky Dig",
		emoji: "🥚",
		measure: "diamond_find_kinds",
		goal: 1,
		for: "Dig up your first rare find"
	},
	{
		id: "diamond-find-hunter",
		name: "Rare Bone Hunter: 4 finds",
		emoji: "🔍",
		measure: "diamond_find_kinds",
		goal: 4,
		for: "Dig up 4 different rare finds"
	},
	{
		id: "diamond-find-book",
		name: "Full Rare Bone Book: all 8",
		emoji: "📕",
		measure: "diamond_find_kinds",
		goal: 8,
		for: "Dig up all 8 rare finds"
	},
	{
		id: "diamond-find-lily",
		name: "Lily White Finder",
		emoji: "🤍",
		measure: "diamond_find_lily",
		goal: 1,
		for: "Dig up the Lily White Bone (1 in 200 goes!)"
	},
	{
		id: "diamond-space-first",
		name: "First Meteorite",
		emoji: "☄️",
		measure: "diamond_space_kinds",
		goal: 1,
		for: "Bring up your first space find in the Asteroid Mine"
	},
	{
		id: "diamond-space-half",
		name: "Half the Chart: 6 kinds",
		emoji: "🔭",
		measure: "diamond_space_kinds",
		goal: 6,
		for: "Find 6 different space finds for the Star Chart"
	},
	{
		id: "diamond-space-chart",
		name: "Full Star Chart: all 12",
		emoji: "🌌",
		measure: "diamond_space_kinds",
		goal: 12,
		for: "Find all 12 space finds"
	},
	{
		id: "diamond-space-shooting",
		name: "Shooting Star",
		emoji: "🌠",
		measure: "diamond_space_shooting",
		goal: 1,
		for: "Catch a Shooting Star (1 in 80 find spots!)"
	},
	{
		id: "diamond-space-heart",
		name: "Star Heart",
		emoji: "💫",
		measure: "diamond_space_heart",
		goal: 1,
		for: "Bring up the Star Heart"
	},
	{
		id: "diamond-space-dodger",
		name: "Shower Dodger",
		emoji: "🛡️",
		measure: "diamond_space_dodger",
		goal: 1,
		for: "Pass a meteor shower level without one empty drop"
	},
	{
		id: "diamond-space-ace",
		name: "Space Ace: all 30 stars",
		emoji: "🚀",
		measure: "diamond_space_stars",
		goal: 30,
		for: "3 stars on all 10 asteroid levels"
	},
	{
		id: "diamond-boss-first",
		name: "Boss Beater",
		emoji: "🥊",
		measure: "diamond_boss_kinds",
		goal: 1,
		for: "Beat your first Burrow Boss"
	},
	{
		id: "diamond-boss-mole",
		name: "Mole Mauler",
		emoji: "🐹",
		measure: "diamond_boss_mole",
		goal: 1,
		for: "Beat Grumble the Giant Mole"
	},
	{
		id: "diamond-boss-worm",
		name: "Worm Wrangler",
		emoji: "🪱",
		measure: "diamond_boss_worm",
		goal: 1,
		for: "Beat Queen Wriggla, the cave worm"
	},
	{
		id: "diamond-boss-dragon",
		name: "Dragon Tamer",
		emoji: "🐉",
		measure: "diamond_boss_dragon",
		goal: 1,
		for: "Beat Old Bonejaw, the fossil dragon"
	},
	{
		id: "diamond-boss-king",
		name: "Mole King Crusher",
		emoji: "👑",
		measure: "diamond_boss_king",
		goal: 1,
		for: "Beat the Meteor Mole King"
	},
	{
		id: "diamond-boss-speed",
		name: "Speed Strike",
		emoji: "⚡",
		measure: "diamond_boss_speed",
		goal: 1,
		for: "Beat any boss with 30 seconds left"
	},
	{
		id: "diamond-boss-all",
		name: "All Four Bosses",
		emoji: "🏆",
		measure: "diamond_boss_kinds",
		goal: 4,
		for: "Beat all four Burrow Bosses"
	},
	{
		id: "diamond-jewel-first",
		name: "First Jewel",
		emoji: "💍",
		measure: "diamond_jewel_kinds",
		goal: 1,
		for: "Make your first piece at the Jeweller’s Bench"
	},
	{
		id: "diamond-jewel-five",
		name: "Five Jewels",
		emoji: "📿",
		measure: "diamond_jewel_kinds",
		goal: 5,
		for: "Make 5 different pieces at the Jeweller’s Bench"
	},
	{
		id: "diamond-jewel-sparkle",
		name: "Sparkle Master",
		emoji: "✨",
		measure: "diamond_jewel_sparkle",
		goal: 1,
		for: "Polish a piece to 3 sparkles"
	},
	{
		id: "diamond-jewel-royal",
		name: "Royal Collection: all 16",
		emoji: "🏰",
		measure: "diamond_jewel_kinds",
		goal: 16,
		for: "Make all 16 pieces for your Jewel Case"
	},
	{
		id: "diamond-jewel-crown",
		name: "Crowned",
		emoji: "👑",
		measure: "diamond_jewel_crown",
		goal: 1,
		for: "Make the Heart Diamond Crown"
	},
	{
		id: "diamond-pet-hatched",
		name: "Hatched!",
		emoji: "🥚",
		measure: "diamond_pet_count",
		goal: 1,
		for: "Hatch your first Dig Pet"
	},
	{
		id: "diamond-pet-friends",
		name: "Best Friends: pet level 3",
		emoji: "🤝",
		measure: "diamond_pet_level",
		goal: 3,
		for: "Grow a Dig Pet to level 3"
	},
	{
		id: "diamond-pet-super",
		name: "Super Pet: pet level 5",
		emoji: "🌟",
		measure: "diamond_pet_level",
		goal: 5,
		for: "Grow a Dig Pet to level 5"
	},
	{
		id: "diamond-pet-two",
		name: "Two Pets",
		emoji: "🐾",
		measure: "diamond_pet_count",
		goal: 2,
		for: "Hatch a second Dig Pet"
	},
	{
		id: "diamond-pet-treats",
		name: "Treat Time: 10 days",
		emoji: "🍪",
		measure: "diamond_pet_treats",
		goal: 10,
		for: "Play Treat Time on 10 different days"
	}
];
/** Boss trophy steps: bosses beaten for bronze, silver and gold. */
var BOSS_CUP_STEPS = [
	1,
	3,
	4
];
/** Star Chart trophy steps: kinds of space find for bronze, silver and gold. */
var STAR_CHART_CUP_STEPS = [
	4,
	8,
	12
];
/** Monster Book trophy steps: kinds caught for bronze, silver and gold. */
var MONSTER_CUP_STEPS = [
	15,
	40,
	75
];
var POINTS = {
	firstPass: 2,
	newStar: 1,
	diamond: 5,
	firstMonster: 3,
	firstFossil: 3,
	firstSpace: 3,
	firstBoss: 5
};
//#endregion
export { bossSpec as $, MONSTER_CUP_STEPS as A, REPLAY_COIN_SHARE as B, LAST_BED as C, LEVELS as D, LAST_LEVEL as E, RARE_IDS as F, SLOTS as G, SACK as H, RARE_TIER_NAME as I, STARTER as J, SPACE_TIERS as K, RARITY_PRICE as L, PIVOT as M, POINTS as N, LOW_GRAVITY as O, RARE_GEMS as P, boostsFor as Q, REACH_SLOPE as R, LAST_ASTEROID as S, LAST_DEPTH as T, SACK_BOOST_IDS as U, ROCKS as V, SLIP_AT as W, STRONG_WINCH as X, STAR_CHART_CUP_STEPS as Y, WEEK_ZERO as Z, FIRST_BED as _, BOSSES as a, isCavern as at, GEMS as b, CAVERNS as c, priceLevel as ct, DIAMOND_SLIPS as d, chanceWords as et, DIG_TIERS as f, FIRST_ASTEROID as g, FIELD_W as h, BOOSTS as i, isBoss as it, MONSTER_LURE as j, LUCKY_CHARM as k, CRAB_GEM_CHANCE as l, questionCap as lt, FIELD_VALUE_MARGIN as m, ASTEROIDS as n, isAsteroid as nt, BOSS_CUP_STEPS as o, isRare as ot, FALL_DISTANCE as p, SPECIAL_SHARE as q, BEDS as r, isBed as rt, BOSS_IDS as s, levelSpec as st, ACHIEVEMENTS as t, gemOf as tt, CRAB_SPEED as u, rareOf as ut, FIRST_CAVERN as v, LAST_CAVERN as w, GEM_IDS as x, FOSSIL_TIERS as y, REEL_SPEED as z };

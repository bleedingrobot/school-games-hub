var STEP = 1 / 60;
/** Mana. The Mana Well (maths) is meant to be the main source; kills and the trickle are small. */
var MANA = {
	/** Used when a level doesn't say. */
	start: 200,
	/** Paid after every wave is cleared. */
	waveClear: 10,
	max: 9999
};
/** Building and upgrading the one tower type. Index 0 is building it (level 1). */
var TOWER = {
	buildCost: 60,
	/** Cost to go from level 1 → 2 and 2 → 3. */
	upgradeCost: [60, 100],
	maxLevel: 3,
	/** The Amplifier (World 2, James 17 Dec 2026): no gem; every tower next to it (sides and corners) hits this much harder. */
	ampCost: 90,
	ampBoost: .15,
	/** Most Amplifiers that can boost one tower. */
	ampMost: 2,
	/** Added to the gem's range at levels 1, 2, 3. */
	rangeBonus: [
		0,
		.4,
		.8
	],
	/** Multiplies the gem's shots a second at levels 1, 2, 3. */
	rateBonus: [
		1,
		1.2,
		1.45
	]
};
var GEM = {
	maxGrade: 5,
	/** World 2 (and World 1 once level 11 is won): grades 6 (Epic) and 7 (Legendary). No extra question (James, 17 Dec 2026). */
	maxGradeExtras: 7,
	/** Mana to make a new grade 1 gem. */
	createCost: 40,
	/** Mana to combine two gems of this grade (index = grade - 1). */
	combineCost: [
		20,
		40,
		70,
		110,
		160,
		220
	],
	/** How many gems the student can hold at once. */
	inventorySlots: 8,
	/** Damage of one shot at grade 1, and how much each grade multiplies it. */
	damage: 9,
	damagePerGrade: 2.1,
	/** Shots a second at grade 1, and how much each grade adds. */
	rate: 1.1,
	ratePerGrade: .08,
	/** Range at grade 1, and how much each grade adds. */
	range: 2.4,
	rangePerGrade: .15,
	/** A mixed gem (two or more colours) has every effect, but each at this strength. */
	mixedStrength: .6,
	/** A Rainbow Prism gem (red, blue, green and yellow together) has every effect at this strength. */
	prismStrength: 1,
	projectileSpeed: 9
};
/** What each colour does. "g" in a comment means the gem's grade. */
var EFFECTS = {
	/** Red: area damage. Everything within radius (+ per g) takes this share of the hit. */
	red: {
		radius: 1.2,
		radiusPerGrade: .1,
		share: .65
	},
	/** Blue: slows. Speed is cut by this much (+ per g, up to max) for this long. */
	blue: {
		slow: .3,
		slowPerGrade: .05,
		maxSlow: .6,
		seconds: 1.5
	},
	/** Green: poison. This share of the hit again every second, for this long. */
	green: {
		share: .35,
		sharePerGrade: .03,
		seconds: 3
	},
	/** Yellow: critical hits. This chance (+ per g) of hitting this many times as hard. */
	yellow: {
		chance: .15,
		chancePerGrade: .05,
		multiplier: 2.5
	},
	/** Purple (World 2): lightning. The hit jumps to this many more enemies (+1 at grades 3, 5 and 7), each within `range` of the last, for `share` of the hit. */
	purple: {
		jumps: 2,
		range: 1.8,
		share: .6
	}
};
/** health, speed (tiles/s), damage to the Keep, mana for a kill, size (tiles, for drawing and splash). */
var ENEMIES = {
	walker: {
		health: 30,
		speed: 1.1,
		damage: 5,
		mana: 2,
		size: .32
	},
	runner: {
		health: 16,
		speed: 2.1,
		damage: 4,
		mana: 2,
		size: .26
	},
	brute: {
		health: 110,
		speed: .6,
		damage: 12,
		mana: 6,
		size: .42
	},
	swarm: {
		health: 9,
		speed: 1.5,
		damage: 2,
		mana: 1,
		size: .18
	},
	boss: {
		health: 340,
		speed: .5,
		damage: 30,
		mana: 30,
		size: .55
	},
	/** Flies straight to the Keep, over every corner. */
	bat: {
		health: 14,
		speed: 1.7,
		damage: 3,
		mana: 2,
		size: .26
	},
	/** Splits into 2 slimelings when beaten. */
	slime: {
		health: 55,
		speed: .8,
		damage: 6,
		mana: 3,
		size: .38
	},
	slimeling: {
		health: 16,
		speed: 1.2,
		damage: 2,
		mana: 1,
		size: .22
	},
	/** Hard shell: half damage until poison or a big hit cracks it. */
	beetle: {
		health: 70,
		speed: .8,
		damage: 8,
		mana: 4,
		size: .36
	},
	/** Rockjaw the Mole King (level 15's boss): digs under halfway along. */
	mole: {
		health: 900,
		speed: .45,
		damage: 35,
		mana: 60,
		size: .6
	},
	/** The Gem Thief (level 20's boss): smoke bombs, and steals a gem if he reaches the Keep. */
	thief: {
		health: 760,
		speed: .75,
		damage: 30,
		mana: 60,
		size: .5
	}
};
/** The World 2 enemies' special moves. */
var SPECIALS = {
	slime: { splits: 2 },
	beetle: { shellShare: .5 },
	mole: {
		digAt: .45,
		digSeconds: 3,
		digForward: .25
	},
	thief: {
		smokeEvery: 6,
		smokeRadius: 2,
		stunSeconds: 2
	}
};
/** Cave pieces (World 2). */
var CAVE = {
	/** Lava vents puff this often (faster with a blue gem's tower next to them), hurting enemies this close. */
	lava: {
		every: 4,
		everyCooled: 2.5,
		radius: 1.3,
		damage: 16
	},
	/** Dark caves: each tower lights this far (+ per grade, + more for yellow); an Amplifier lights a little. */
	light: {
		base: 1.7,
		perGrade: .2,
		yellow: 1.2,
		amp: 1.2
	}
};
/** Bosses: a wave with one gets the Wave Gate first, and a big health bar. */
var BOSSES = [
	"boss",
	"mole",
	"thief"
];
/** Enemy health grows by this share every wave after the first (wave 5 = 1 + 4 × share). */
var HEALTH_PER_WAVE = .15;
/** Stars for winning, by Keep health left. */
var STARS = {
	three: .9,
	two: .5
};
/**
* The maths in the game. Right answers give; wrong answers never take anything away.
*/
var MATHS = {
	/**
	* Mana Well: up to this many questions between waves, this much mana each, plus a bonus from 3 right in a row.
	* Three questions (James, 20 Nov 2026): all three right gives 190 mana, the same as ten right in a row did before.
	*/
	well: {
		questions: 3,
		mana: 60,
		streakFrom: 3,
		streakBonus: 10
	},
	/** Lucky chest (James, 17 Dec 2026): all of a Mana Well round right drops a free gem, grade 2 this share of the time. */
	chest: { grade2: .35 },
	/** Wave Gate before a boss wave: 3 questions. 3 right = Power Surge (+25% damage that wave), 2 right = +10%. */
	gate: {
		questions: 3,
		surge: [
			0,
			0,
			.1,
			.25
		]
	},
	/** Keep Shield: once a level, when the Keep drops below this share, 5 quick questions, each right one heals this share. */
	shield: {
		below: .25,
		questions: 5,
		heal: .05
	},
	/**
	* Level Key: questions on the level's focus tables, and the class's pass mark. Five questions (James, 20 Nov 2026); the
	* pass mark teachers set is still out of 10 (5 to 10), so `keyRightNeeded` halves it: 8 out of 10 is 4 out of 5.
	*/
	key: {
		questions: 5,
		passMark: 8
	},
	/** Challenge mode: the game keeps running at this share of its speed while a question is up. */
	challengeSpeed: .5
};
/** Speeds the student can pick. */
var SPEEDS = [1, 2];
/** Right answers out of the Level Key's 5 a student needs, from the class's pass mark out of 10 (rounded up: 5 → 3, 8 → 4). */
var keyRightNeeded = (passMarkOutOf10) => Math.ceil(passMarkOutOf10 * MATHS.key.questions / 10);
/** Which world a level (index from 0) is in: 1 or 2. */
var worldOf = (index) => index < 10 ? 1 : 2;
//#endregion
//#region shared/gem-keep/gems.ts
/**
* Gems: what each one does, and combining two into one stronger gem.
*
* Four colours in v1, each with its own shape so they can be told apart without colour:
* red triangle (area damage), blue circle (slow), green hexagon (poison), yellow star (critical hits).
* Two gems of the same grade make one gem of the next grade. Two different colours make a
* mixed gem with every effect of both, each a bit weaker.
*/
var COLOURS = [
	"red",
	"blue",
	"green",
	"yellow",
	"purple"
];
/** The four colours every level has. Purple comes with World 2 (and World 1 once level 11 is won). */
var BASIC_COLOURS = [
	"red",
	"blue",
	"green",
	"yellow"
];
/** A Rainbow Prism gem: it holds all four basic colours. */
var isPrism = (gem) => BASIC_COLOURS.every((c) => gem.colours.includes(c));
function shotStats(gem, towerLevel) {
	const g = gem.grade;
	const has = (c) => gem.colours.includes(c);
	const strength = isPrism(gem) ? GEM.prismStrength : gem.colours.length > 1 ? GEM.mixedStrength : 1;
	const { red, blue, green, yellow, purple } = EFFECTS;
	return {
		damage: GEM.damage * GEM.damagePerGrade ** (g - 1),
		rate: (GEM.rate + GEM.ratePerGrade * (g - 1)) * TOWER.rateBonus[towerLevel - 1],
		range: GEM.range + GEM.rangePerGrade * (g - 1) + TOWER.rangeBonus[towerLevel - 1],
		splashRadius: has("red") ? red.radius + red.radiusPerGrade * (g - 1) : 0,
		splashShare: has("red") ? red.share * strength : 0,
		slow: has("blue") ? Math.min(blue.maxSlow, blue.slow + blue.slowPerGrade * (g - 1)) * strength : 0,
		slowSeconds: blue.seconds,
		poisonShare: has("green") ? (green.share + green.sharePerGrade * (g - 1)) * strength : 0,
		poisonSeconds: green.seconds,
		critChance: has("yellow") ? (yellow.chance + yellow.chancePerGrade * (g - 1)) * strength : 0,
		critMultiplier: yellow.multiplier,
		chainJumps: has("purple") ? purple.jumps + Math.floor((g - 1) / 2) : 0,
		chainRange: purple.range,
		chainShare: has("purple") ? purple.share * strength : 0
	};
}
/** Why two gems can't be combined, or null if they can. */
function combineProblem(a, b, maxGrade = GEM.maxGrade) {
	if (a.id === b.id) return "same-gem";
	if (a.grade !== b.grade) return "different-grades";
	if (a.grade >= maxGrade) return "max-grade";
	return null;
}
var combineCost = (grade) => GEM.combineCost[grade - 1];
/** The gem two gems make. Check `combineProblem` first. */
function combined(a, b, id) {
	return {
		id,
		grade: a.grade + 1,
		colours: COLOURS.filter((c) => a.colours.includes(c) || b.colours.includes(c))
	};
}
/** Fun names for every mix of two or more colours (James's Yes, 17 Dec 2026), keyed by the colours in COLOURS order. */
var MIX_NAMES = {
	"red+blue": "Frostfire",
	"red+green": "Lava Moss",
	"red+yellow": "Sunburst",
	"red+purple": "Thunderflame",
	"blue+green": "Swamp Frost",
	"blue+yellow": "Ice Spark",
	"blue+purple": "Storm Ice",
	"green+yellow": "Lucky Sting",
	"green+purple": "Toxic Zap",
	"yellow+purple": "Star Bolt",
	"red+blue+green": "Wild Ember",
	"red+blue+yellow": "Firework",
	"red+green+yellow": "Jungle Blaze",
	"blue+green+yellow": "Moonpool",
	"red+blue+purple": "Tempest",
	"red+green+purple": "Volcano",
	"red+yellow+purple": "Comet",
	"blue+green+purple": "Deep Sea",
	"blue+yellow+purple": "Aurora",
	"green+yellow+purple": "Glow Bug"
};
/** A gem's own name: a mix name, Rainbow Prism, or just its colour (null). */
function mixName(gem) {
	if (isPrism(gem)) return "Rainbow Prism";
	return gem.colours.length > 1 ? MIX_NAMES[gem.colours.join("+")] ?? null : null;
}
/** The grade's word for the top grades. */
var gradeWord = (grade) => grade === 7 ? "Legendary" : grade === 6 ? "Epic" : null;
/** Every gem the Gem Book counts: each colour and colour mix, at every grade 1 to 7 (kept as "colours:grade"). */
var bookKey = (gem) => `${gem.colours.join("+")}:${gem.grade}`;
//#endregion
export { worldOf as C, keyRightNeeded as S, SPECIALS as _, combineProblem as a, STEP as b, mixName as c, CAVE as d, ENEMIES as f, MATHS as g, MANA as h, combineCost as i, shotStats as l, HEALTH_PER_WAVE as m, COLOURS as n, combined as o, GEM as p, bookKey as r, gradeWord as s, BASIC_COLOURS as t, BOSSES as u, SPEEDS as v, TOWER as x, STARS as y };

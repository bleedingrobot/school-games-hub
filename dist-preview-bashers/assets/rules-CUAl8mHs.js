//#region shared/monsters/types.ts
/** The Earth wheel, in order: each type is strong against the one after it, and weak against the one before it. */
var TYPES = [
	"leaf",
	"water",
	"fire",
	"ice",
	"spark",
	"stone"
];
/** The alien wheel, the same way round. */
var ALIEN_TYPES = [
	"goo",
	"plasma",
	"crystal",
	"gravity",
	"spore",
	"void"
];
[...TYPES, ...ALIEN_TYPES];
var isAlienType = (t) => ALIEN_TYPES.includes(t);
var TYPE_LABEL = {
	leaf: "Leaf",
	water: "Water",
	fire: "Fire",
	ice: "Ice",
	spark: "Spark",
	stone: "Stone",
	goo: "Goo",
	plasma: "Plasma",
	crystal: "Crystal",
	gravity: "Gravity",
	spore: "Spore",
	void: "Void"
};
/** The topic a type's questions come from when the maths ladder can't be loaded (the old fallback). */
var TYPE_TOPIC = {
	leaf: "place-value",
	water: "add-sub",
	fire: "times-tables",
	ice: "division",
	spark: "fractions",
	stone: "decimals",
	goo: "add-sub",
	plasma: "times-tables",
	crystal: "place-value",
	gravity: "division",
	spore: "fractions",
	void: "decimals"
};
/** EASY TO EDIT: the alien type each Earth type is strong against (James's "Earth meets alien" idea, 17 Dec 2026). */
var BUDDY = {
	leaf: "spore",
	water: "plasma",
	fire: "crystal",
	ice: "goo",
	spark: "void",
	stone: "gravity"
};
var STRONG_MULTIPLIER = 1.5;
var WEAK_MULTIPLIER = .75;
var wheelOf = (t) => isAlienType(t) ? ALIEN_TYPES : TYPES;
/** The type this one is strong against on its own world's wheel. */
var strongAgainst = (t) => {
	const w = wheelOf(t);
	return w[(w.indexOf(t) + 1) % w.length];
};
/** The type that is strong against this one on its own world's wheel. */
var weakTo = (t) => {
	const w = wheelOf(t);
	return w[(w.indexOf(t) + w.length - 1) % w.length];
};
/**
* ×1.5 when the attacker is strong against the defender, ×0.75 when it is weak, otherwise ×1. Between the worlds
* only the buddy rule counts (an Earth type on its buddy alien type is ×1.5); aliens hit Earth monsters normally.
*/
function typeMultiplier(attack, defender) {
	const a = isAlienType(attack);
	if (a !== isAlienType(defender)) return !a && BUDDY[attack] === defender ? STRONG_MULTIPLIER : 1;
	if (strongAgainst(attack) === defender) return STRONG_MULTIPLIER;
	if (weakTo(attack) === defender) return WEAK_MULTIPLIER;
	return 1;
}
//#endregion
//#region shared/monsters/monsterBook.ts
/**
* The monster book: 18 families (3 per type), each growing twice, so 54 entries, plus the rare
* ones added for quests and eggs (docs/MONSTERS-QUESTS-PLAN.md section 6): 6 rare families and 3
* sleeping giants with 2 forms each, and 3 ultra rares with one form and two types. 75 in all.
* ALL THE MONSTER DATA LIVES HERE, so it is easy to edit: names, stats, attacks, evolve levels.
*
*  - `stats` are the stage-1 base numbers; a grown monster gets them times STAGE_BOOST.
*  - Every monster has its type's basic attack, then its family's two own attacks as it grows,
*    and the type's big attack once it is fully grown. (Attacks: name, power, animation id.)
*  - `evolveAt` is the level each growth happens at: [stage 1 → 2, stage 2 → 3].
*/
/** What a grown monster's base stats are multiplied by. */
var STAGE_BOOST = [
	1,
	1.25,
	1.55
];
/**
* Rare and ultra rare monsters are a little stronger (James, 2 Nov 2026): their base stats are
* multiplied by this on top of the stage boost, so a grown rare is about as strong as a fully grown
* common, and never so strong that answering questions stops mattering.
*/
var RARITY_BOOST = {
	common: 1,
	uncommon: 1,
	rare: 1.12,
	ultra: 1.2
};
var TYPE_ATTACKS = {
	leaf: {
		basic: {
			name: "Leaf Count",
			power: 35,
			anim: "leaf-1"
		},
		big: {
			name: "Forest Sum",
			power: 80,
			anim: "leaf-3"
		}
	},
	water: {
		basic: {
			name: "Splash Add",
			power: 35,
			anim: "water-1"
		},
		big: {
			name: "Tidal Total",
			power: 80,
			anim: "water-3"
		}
	},
	fire: {
		basic: {
			name: "Spark Times",
			power: 35,
			anim: "fire-1"
		},
		big: {
			name: "Multiply Blaze",
			power: 80,
			anim: "fire-3"
		}
	},
	ice: {
		basic: {
			name: "Frost Share",
			power: 35,
			anim: "ice-1"
		},
		big: {
			name: "Blizzard Split",
			power: 80,
			anim: "ice-3"
		}
	},
	spark: {
		basic: {
			name: "Zap Part",
			power: 35,
			anim: "spark-1"
		},
		big: {
			name: "Thunder Whole",
			power: 80,
			anim: "spark-3"
		}
	},
	stone: {
		basic: {
			name: "Pebble Toss",
			power: 35,
			anim: "stone-1"
		},
		big: {
			name: "Boulder Point",
			power: 80,
			anim: "stone-3"
		}
	},
	goo: {
		basic: {
			name: "Gloop Lob",
			power: 35,
			anim: "goo-1"
		},
		big: {
			name: "Jelly Quake",
			power: 80,
			anim: "goo-3"
		}
	},
	plasma: {
		basic: {
			name: "Pink Zap",
			power: 35,
			anim: "plasma-1"
		},
		big: {
			name: "Plasma Storm",
			power: 80,
			anim: "plasma-3"
		}
	},
	crystal: {
		basic: {
			name: "Shard Ping",
			power: 35,
			anim: "crystal-1"
		},
		big: {
			name: "Prism Blast",
			power: 80,
			anim: "crystal-3"
		}
	},
	gravity: {
		basic: {
			name: "Float Bump",
			power: 35,
			anim: "gravity-1"
		},
		big: {
			name: "Black Hole Hug",
			power: 80,
			anim: "gravity-3"
		}
	},
	spore: {
		basic: {
			name: "Puff Cloud",
			power: 35,
			anim: "spore-1"
		},
		big: {
			name: "Mushroom Bloom",
			power: 80,
			anim: "spore-3"
		}
	},
	void: {
		basic: {
			name: "Shadow Blink",
			power: 35,
			anim: "void-1"
		},
		big: {
			name: "Empty Space",
			power: 80,
			anim: "void-3"
		}
	}
};
/** THE NAMES FOR JAMES TO OK are in the `names` of each family. */
var FAMILIES = {
	digibud: {
		type: "leaf",
		names: [
			"Digibud",
			"Tensprout",
			"Thousandtree"
		],
		stats: {
			hp: 42,
			atk: 11,
			def: 11
		},
		moves: ["Digit Dart", "Value Vine"],
		evolveAt: [16, 32]
	},
	roundroot: {
		type: "leaf",
		names: [
			"Roundroot",
			"Nearestree",
			"Rounderoak"
		],
		stats: {
			hp: 50,
			atk: 9,
			def: 13
		},
		moves: ["Round Up", "Root Round"],
		evolveAt: [15, 31]
	},
	placepetal: {
		type: "leaf",
		names: [
			"Placepetal",
			"Valuebloom",
			"Millibloom"
		],
		stats: {
			hp: 38,
			atk: 13,
			def: 9
		},
		moves: ["Petal Place", "Bloom Value"],
		evolveAt: [17, 34]
	},
	plusplash: {
		type: "water",
		names: [
			"Plusplash",
			"Sumsplash",
			"Totalwave"
		],
		stats: {
			hp: 40,
			atk: 11,
			def: 11
		},
		moves: ["Plus Puddle", "Sum Surge"],
		evolveAt: [16, 32]
	},
	minnowus: {
		type: "water",
		names: [
			"Minnowus",
			"Minusfin",
			"Minusharker"
		],
		stats: {
			hp: 36,
			atk: 13,
			def: 9
		},
		moves: ["Take Bite", "Minus Current"],
		evolveAt: [16, 33]
	},
	carrycrab: {
		type: "water",
		names: [
			"Carrycrab",
			"Regroupcrab",
			"Kingcarrab"
		],
		stats: {
			hp: 48,
			atk: 10,
			def: 13
		},
		moves: ["Carry Claw", "Borrow Snap"],
		evolveAt: [18, 35]
	},
	factorch: {
		type: "fire",
		names: [
			"Factorch",
			"Factoblaze",
			"Factoinferno"
		],
		stats: {
			hp: 38,
			atk: 13,
			def: 9
		},
		moves: ["Factor Flame", "Table Torch"],
		evolveAt: [16, 32]
	},
	multipup: {
		type: "fire",
		names: [
			"Multipup",
			"Multihound",
			"Multiplosion"
		],
		stats: {
			hp: 42,
			atk: 11,
			def: 11
		},
		moves: ["Times Nip", "Product Pounce"],
		evolveAt: [15, 30]
	},
	squaremander: {
		type: "fire",
		names: [
			"Squaremander",
			"Cubemander",
			"Powermander"
		],
		stats: {
			hp: 46,
			atk: 10,
			def: 12
		},
		moves: ["Square Singe", "Cube Scorch"],
		evolveAt: [18, 36]
	},
	divvy: {
		type: "ice",
		names: [
			"Divvy",
			"Quotipeng",
			"Emperor Quotient"
		],
		stats: {
			hp: 40,
			atk: 11,
			def: 11
		},
		moves: ["Divide Dive", "Quotient Slide"],
		evolveAt: [16, 32]
	},
	remaindeer: {
		type: "ice",
		names: [
			"Remaindeer",
			"Remainstag",
			"Remaindreign"
		],
		stats: {
			hp: 44,
			atk: 12,
			def: 10
		},
		moves: ["Left-over Leap", "Antler Chill"],
		evolveAt: [17, 34]
	},
	sharebear: {
		type: "ice",
		names: [
			"Sharebear",
			"Splitbear",
			"Polarsplit"
		],
		stats: {
			hp: 50,
			atk: 9,
			def: 13
		},
		moves: ["Fair Share", "Equal Swipe"],
		evolveAt: [16, 31]
	},
	fractopus: {
		type: "spark",
		names: [
			"Fractopus",
			"Fractoshock",
			"Fractostorm"
		],
		stats: {
			hp: 40,
			atk: 12,
			def: 10
		},
		moves: ["Half Zap", "Quarter Charge"],
		evolveAt: [16, 32]
	},
	numeratot: {
		type: "spark",
		names: [
			"Numeratot",
			"Numerator",
			"Numeratron"
		],
		stats: {
			hp: 36,
			atk: 13,
			def: 9
		},
		moves: ["Top Spark", "Count Current"],
		evolveAt: [15, 31]
	},
	denomibolt: {
		type: "spark",
		names: [
			"Denomibolt",
			"Denomivolt",
			"Denominator"
		],
		stats: {
			hp: 46,
			atk: 10,
			def: 12
		},
		moves: ["Bottom Bolt", "Equal Parts"],
		evolveAt: [17, 34]
	},
	pebblepoint: {
		type: "stone",
		names: [
			"Pebblepoint",
			"Decimound",
			"Decimountain"
		],
		stats: {
			hp: 48,
			atk: 10,
			def: 12
		},
		moves: ["Point Pelt", "Tenth Tumble"],
		evolveAt: [16, 32]
	},
	coinrock: {
		type: "stone",
		names: [
			"Coinrock",
			"Dollarock",
			"Goldilith"
		],
		stats: {
			hp: 42,
			atk: 11,
			def: 11
		},
		moves: ["Coin Clunk", "Change Crush"],
		evolveAt: [16, 33]
	},
	centipebble: {
		type: "stone",
		names: [
			"Centipebble",
			"Centipillar",
			"Centurock"
		],
		stats: {
			hp: 38,
			atk: 13,
			def: 9
		},
		moves: ["Cent Skip", "Hundredth Hit"],
		evolveAt: [17, 34]
	}
};
/** One family of each type turns up less often in the grass (green ring in the book). No new pictures needed. */
var UNCOMMON = /* @__PURE__ */ new Set([
	"placepetal",
	"carrycrab",
	"squaremander",
	"remaindeer",
	"denomibolt",
	"centipebble"
]);
/** THE NEW NAMES FOR JAMES TO OK (Q.1). Rare families: one per type, found in the bonus areas and in eggs. */
var RARE_FAMILIES = {
	kilokiwi: {
		type: "leaf",
		names: ["Kilokiwi", "Megakiwi"],
		stats: {
			hp: 46,
			atk: 12,
			def: 12
		},
		moves: ["Thousand Peck", "Million Dash"],
		evolveAt: 24
	},
	plustoise: {
		type: "water",
		names: ["Plustoise", "Totaltoise"],
		stats: {
			hp: 52,
			atk: 10,
			def: 14
		},
		moves: ["Shell Sum", "Grand Total"],
		evolveAt: 25
	},
	arraydillo: {
		type: "fire",
		names: ["Arraydillo", "Arraymadillo"],
		stats: {
			hp: 44,
			atk: 13,
			def: 11
		},
		moves: ["Row Roll", "Column Blaze"],
		evolveAt: 24
	},
	shareseal: {
		type: "ice",
		names: ["Shareseal", "Divisorca"],
		stats: {
			hp: 48,
			atk: 12,
			def: 11
		},
		moves: ["Ice Share", "Orca Split"],
		evolveAt: 25
	},
	quarterowl: {
		type: "spark",
		names: ["Quarterowl", "Wholeowl"],
		stats: {
			hp: 42,
			atk: 13,
			def: 11
		},
		moves: ["Quarter Hoot", "Whole Flash"],
		evolveAt: 24
	},
	tuatenth: {
		type: "stone",
		names: ["Tuatenth", "Hundredthara"],
		stats: {
			hp: 50,
			atk: 11,
			def: 13
		},
		moves: ["Tenth Tail", "Hundredth Crush"],
		evolveAt: 25
	},
	dozepebble: {
		type: "stone",
		names: ["Dozepebble", "Snorumble"],
		stats: {
			hp: 60,
			atk: 12,
			def: 14
		},
		moves: ["Snore Tumble", "Rumble Nap"],
		evolveAt: 28,
		giant: true
	},
	napsea: {
		type: "water",
		names: ["Napsea", "Drowsea"],
		stats: {
			hp: 58,
			atk: 12,
			def: 13
		},
		moves: ["Sleepy Wave", "Deep Dream Tide"],
		evolveAt: 28,
		giant: true
	},
	blinkberg: {
		type: "ice",
		names: ["Blinkberg", "Yawnberg"],
		stats: {
			hp: 58,
			atk: 13,
			def: 12
		},
		moves: ["Yawn Freeze", "Glacier Snooze"],
		evolveAt: 28,
		giant: true
	}
};
/** Ultra rares: from ultra rare eggs and the finale only. */
var ULTRA_MONSTERS = {
	infinitail: {
		type: "fire",
		type2: "spark",
		name: "Infinitail",
		stats: {
			hp: 50,
			atk: 14,
			def: 12
		},
		moves: ["Endless Flame", "Forever Bolt"]
	},
	primerald: {
		type: "leaf",
		type2: "stone",
		name: "Primerald",
		stats: {
			hp: 54,
			atk: 13,
			def: 13
		},
		moves: ["Prime Vine", "Prime Gem"]
	},
	equalizard: {
		type: "water",
		type2: "ice",
		name: "Equalizard",
		stats: {
			hp: 52,
			atk: 13,
			def: 13
		},
		moves: ["Balance Wave", "Equal Frost"]
	}
};
/**
* PLANET NUMORA (docs/plans/monsters-alien-world/PLAN.md section 3). THE ALIEN NAMES FOR JAMES TO SEE. Aliens grow
* later than Earth monsters (wild aliens are levels 46 to 70), so every form turns up somewhere on the planet.
*/
var ALIEN_FAMILIES = {
	blorbit: {
		type: "goo",
		names: [
			"Blorbit",
			"Blorbulon",
			"Blorbazoid"
		],
		stats: {
			hp: 44,
			atk: 11,
			def: 11
		},
		moves: ["Wobble Bop", "Cube Squish"],
		evolveAt: [52, 62]
	},
	squishle: {
		type: "goo",
		names: [
			"Squishle",
			"Squashle",
			"Squashlord"
		],
		stats: {
			hp: 50,
			atk: 9,
			def: 13
		},
		moves: ["Squish Splat", "Slime Slam"],
		evolveAt: [53, 63]
	},
	gloopop: {
		type: "goo",
		names: [
			"Gloopop",
			"Gloopster",
			"Gloopotron"
		],
		stats: {
			hp: 38,
			atk: 13,
			def: 9
		},
		moves: ["Pop Drip", "Gloop Rocket"],
		evolveAt: [52, 62]
	},
	zappik: {
		type: "plasma",
		names: [
			"Zappik",
			"Zapplume",
			"Zapocalypse"
		],
		stats: {
			hp: 38,
			atk: 13,
			def: 9
		},
		moves: ["Fizz Flick", "Pink Lightning"],
		evolveAt: [52, 62]
	},
	kitelash: {
		type: "plasma",
		names: [
			"Kitelash",
			"Kitezap",
			"Kitestorm"
		],
		stats: {
			hp: 42,
			atk: 11,
			def: 11
		},
		moves: ["Tentacle Tug", "Kite Crackle"],
		evolveAt: [52, 63]
	},
	fizzlit: {
		type: "plasma",
		names: [
			"Fizzlit",
			"Fizzbang",
			"Fizzblaster"
		],
		stats: {
			hp: 46,
			atk: 10,
			def: 12
		},
		moves: ["Bubble Burst", "Fizz Flood"],
		evolveAt: [54, 64]
	},
	zingle: {
		type: "crystal",
		names: [
			"Zingle",
			"Zinglaze",
			"Zingleshard"
		],
		stats: {
			hp: 40,
			atk: 12,
			def: 10
		},
		moves: ["Ring Ping", "Glass Chime"],
		evolveAt: [52, 62]
	},
	glintsnail: {
		type: "crystal",
		names: [
			"Glintsnail",
			"Prismshell",
			"Shardmonarch"
		],
		stats: {
			hp: 50,
			atk: 9,
			def: 13
		},
		moves: ["Shell Shine", "Slow Sparkle"],
		evolveAt: [53, 63]
	},
	quartzling: {
		type: "crystal",
		names: [
			"Quartzling",
			"Quartzbeast",
			"Quartzaroo"
		],
		stats: {
			hp: 44,
			atk: 12,
			def: 10
		},
		moves: ["Gem Jab", "Quartz Kick"],
		evolveAt: [54, 64]
	},
	floatbit: {
		type: "gravity",
		names: [
			"Floatbit",
			"Hoverbit",
			"Orbiton"
		],
		stats: {
			hp: 40,
			atk: 11,
			def: 11
		},
		moves: ["Drift Nudge", "Orbit Spin"],
		evolveAt: [52, 62]
	},
	squonk: {
		type: "gravity",
		names: [
			"Squonk",
			"Squonkle",
			"Megasquonk"
		],
		stats: {
			hp: 48,
			atk: 10,
			def: 13
		},
		moves: ["Squonk Stomp", "Heavy Honk"],
		evolveAt: [53, 63]
	},
	tumblob: {
		type: "gravity",
		names: [
			"Tumblob",
			"Spinblob",
			"Vortiblob"
		],
		stats: {
			hp: 38,
			atk: 13,
			def: 9
		},
		moves: ["Tumble Roll", "Vortex Twirl"],
		evolveAt: [54, 64]
	},
	puffpod: {
		type: "spore",
		names: [
			"Puffpod",
			"Puffcap",
			"Puffmonarch"
		],
		stats: {
			hp: 42,
			atk: 11,
			def: 11
		},
		moves: ["Sneeze Puff", "Cap Bonk"],
		evolveAt: [52, 62]
	},
	fungeye: {
		type: "spore",
		names: [
			"Fungeye",
			"Fungazer",
			"Fungaloom"
		],
		stats: {
			hp: 36,
			atk: 13,
			def: 9
		},
		moves: ["Stare Spore", "Glow Gaze"],
		evolveAt: [52, 63]
	},
	mossmop: {
		type: "spore",
		names: [
			"Mossmop",
			"Mossmangle",
			"Mossmonster"
		],
		stats: {
			hp: 50,
			atk: 9,
			def: 13
		},
		moves: ["Mop Swish", "Moss Wrap"],
		evolveAt: [54, 64]
	},
	eyebob: {
		type: "void",
		names: [
			"Eyebob",
			"Eyeblink",
			"Eyegazer"
		],
		stats: {
			hp: 38,
			atk: 13,
			def: 9
		},
		moves: ["Blink Beam", "Stare Down"],
		evolveAt: [52, 62]
	},
	chompuff: {
		type: "void",
		names: [
			"Chompuff",
			"Chompcloud",
			"Chompstorm"
		],
		stats: {
			hp: 44,
			atk: 12,
			def: 10
		},
		moves: ["Cloud Chomp", "Gnash Gust"],
		evolveAt: [53, 63]
	},
	shadoodle: {
		type: "void",
		names: [
			"Shadoodle",
			"Shadowdle",
			"Shadowlord"
		],
		stats: {
			hp: 46,
			atk: 10,
			def: 12
		},
		moves: ["Doodle Dark", "Shade Scribble"],
		evolveAt: [54, 64]
	}
};
/** One alien family of each type turns up less often. */
var ALIEN_UNCOMMON = /* @__PURE__ */ new Set([
	"squishle",
	"fizzlit",
	"quartzling",
	"tumblob",
	"mossmop",
	"shadoodle"
]);
/** Rare aliens (one per type) and the three sleeping space giants (the giant you wake is the second form). */
var ALIEN_RARE_FAMILIES = {
	wobbluxe: {
		type: "goo",
		names: ["Wobbluxe", "Wobblumax"],
		stats: {
			hp: 52,
			atk: 11,
			def: 13
		},
		moves: ["Lux Wobble", "Max Jiggle"],
		evolveAt: 58
	},
	plasmink: {
		type: "plasma",
		names: ["Plasmink", "Plasmanta"],
		stats: {
			hp: 44,
			atk: 13,
			def: 11
		},
		moves: ["Ink Zap", "Manta Surge"],
		evolveAt: 58
	},
	geodon: {
		type: "crystal",
		names: ["Geodon", "Geodragon"],
		stats: {
			hp: 48,
			atk: 12,
			def: 12
		},
		moves: ["Geode Bite", "Dragon Facet"],
		evolveAt: 58
	},
	orbitoad: {
		type: "gravity",
		names: ["Orbitoad", "Planetoad"],
		stats: {
			hp: 50,
			atk: 11,
			def: 13
		},
		moves: ["Moon Hop", "Planet Plop"],
		evolveAt: 58
	},
	sporacorn: {
		type: "spore",
		names: ["Sporacorn", "Sporoak"],
		stats: {
			hp: 50,
			atk: 11,
			def: 13
		},
		moves: ["Acorn Puff", "Oak Bloom"],
		evolveAt: 58
	},
	nullowl: {
		type: "void",
		names: ["Nullowl", "Voidhoot"],
		stats: {
			hp: 42,
			atk: 13,
			def: 11
		},
		moves: ["Null Hoot", "Void Swoop"],
		evolveAt: 58
	},
	gloopling: {
		type: "goo",
		names: ["Gloopling", "Gloopzilla"],
		stats: {
			hp: 62,
			atk: 12,
			def: 14
		},
		moves: ["Snore Slosh", "Giant Gloop"],
		evolveAt: 62,
		giant: true
	},
	prismite: {
		type: "crystal",
		names: ["Prismite", "Prismaw"],
		stats: {
			hp: 58,
			atk: 13,
			def: 14
		},
		moves: ["Sleepy Shine", "Prism Yawn"],
		evolveAt: 62,
		giant: true
	},
	snoozlet: {
		type: "void",
		names: ["Snoozlet", "Snoozar"],
		stats: {
			hp: 60,
			atk: 13,
			def: 13
		},
		moves: ["Dream Dark", "Snooze Eclipse"],
		evolveAt: 62,
		giant: true
	}
};
/** The Star Keeper: the planet's one legend, one per player (crystal and void). */
var ALIEN_ULTRAS = { starkeeper: {
	type: "crystal",
	type2: "void",
	name: "Star Keeper",
	stats: {
		hp: 58,
		atk: 15,
		def: 14
	},
	moves: ["Moonlight Beam", "Starless Night"]
} };
/** Moves' power: the type's basic attack is 35, then the family's two own attacks. */
var OWN_POWER = [45, 60];
var scaled = (stats, by) => ({
	hp: Math.round(stats.hp * by),
	atk: Math.round(stats.atk * by),
	def: Math.round(stats.def * by)
});
function build() {
	const out = [];
	for (const [family, f] of [...Object.entries(FAMILIES), ...Object.entries(ALIEN_FAMILIES)]) {
		const rarity = UNCOMMON.has(family) || ALIEN_UNCOMMON.has(family) ? "uncommon" : "common";
		const { basic, big } = TYPE_ATTACKS[f.type];
		const own = f.moves.map((name, i) => ({
			name,
			power: OWN_POWER[i],
			anim: `${f.type}-2`
		}));
		const idOf = (i) => `${family}-${i + 1}`;
		f.names.forEach((name, i) => {
			const stage = i + 1;
			const boost = STAGE_BOOST[i];
			out.push({
				id: idOf(i),
				name,
				type: f.type,
				family,
				rarity,
				stage,
				final: stage === 3,
				stats: scaled(f.stats, boost),
				attacks: stage === 1 ? [basic, own[0]] : stage === 2 ? [
					basic,
					own[0],
					own[1]
				] : [
					basic,
					own[0],
					own[1],
					big
				],
				...stage < 3 ? {
					evolvesTo: idOf(i + 1),
					evolveAt: f.evolveAt[i]
				} : {}
			});
		});
	}
	for (const [family, f] of [...Object.entries(RARE_FAMILIES), ...Object.entries(ALIEN_RARE_FAMILIES)]) {
		const { basic, big } = TYPE_ATTACKS[f.type];
		const own = f.moves.map((name, i) => ({
			name,
			power: OWN_POWER[i],
			anim: `${f.type}-2`
		}));
		f.names.forEach((name, i) => {
			const stage = i + 1;
			out.push({
				id: `${family}-${stage}`,
				name,
				type: f.type,
				family,
				rarity: "rare",
				stage,
				final: stage === 2,
				stats: scaled(f.stats, STAGE_BOOST[i * 2] * RARITY_BOOST.rare),
				attacks: stage === 1 ? [basic, own[0]] : [
					basic,
					own[0],
					own[1],
					big
				],
				...stage === 1 ? {
					evolvesTo: `${family}-2`,
					evolveAt: f.evolveAt
				} : {}
			});
		});
	}
	for (const [family, u] of [...Object.entries(ULTRA_MONSTERS), ...Object.entries(ALIEN_ULTRAS)]) out.push({
		id: `${family}-1`,
		name: u.name,
		type: u.type,
		type2: u.type2,
		family,
		rarity: "ultra",
		stage: 1,
		final: true,
		stats: scaled(u.stats, STAGE_BOOST[2] * RARITY_BOOST.ultra),
		attacks: [
			{
				name: u.moves[0],
				power: OWN_POWER[1],
				anim: `${u.type}-2`,
				type: u.type
			},
			{
				name: u.moves[1],
				power: OWN_POWER[1],
				anim: `${u.type2}-2`,
				type: u.type2
			},
			{
				...TYPE_ATTACKS[u.type].big,
				type: u.type
			},
			{
				...TYPE_ATTACKS[u.type2].big,
				type: u.type2
			}
		]
	});
	return out;
}
/** The type an attack is: its own for an ultra rare's attacks, otherwise its monster's. */
var attackType = (species, attack) => attack.type ?? species.type;
/** Every family with forms that grow by level (the first 18 and the rare ones), for the wild lists and eggs. */
var GROWTH = {
	...Object.fromEntries(Object.entries(FAMILIES).map(([id, f]) => [id, f.evolveAt])),
	...Object.fromEntries(Object.entries(RARE_FAMILIES).map(([id, f]) => [id, [f.evolveAt]])),
	...Object.fromEntries(Object.entries(ALIEN_FAMILIES).map(([id, f]) => [id, f.evolveAt])),
	...Object.fromEntries(Object.entries(ALIEN_RARE_FAMILIES).map(([id, f]) => [id, [f.evolveAt]]))
};
var ONE_FORM = /* @__PURE__ */ new Set([...Object.keys(ULTRA_MONSTERS), ...Object.keys(ALIEN_ULTRAS)]);
/** Is this a family name (as a map's wild list or an egg uses them), rather than one fixed species? */
var isFamily = (id) => id in GROWTH || ONE_FORM.has(id);
var EVERY = build();
/** Is this an alien from Planet Numora (by its type)? */
var isAlien = (s) => isAlienType(s.type);
/** The Earth book: all 75 entries, family by family, first form to last: the first 18 families, the rare ones, then the ultra rares. */
var MONSTER_BOOK = EVERY.filter((s) => !isAlien(s));
/** The alien book: 73 entries in the same order (54 aliens, 12 rare aliens and space giants, the Star Keeper). */
var ALIEN_BOOK = EVERY.filter(isAlien);
[...MONSTER_BOOK, ...ALIEN_BOOK];
var BY_ID = new Map(EVERY.map((s) => [s.id, s]));
/** The form of a family a monster of this level has (first form below its first growth level, and so on). */
function formAt(family, level) {
	if (ONE_FORM.has(family)) return `${family}-1`;
	const at = GROWTH[family];
	if (!at) throw new Error(`No monster family "${family}" in the monster book`);
	return `${family}-${1 + at.filter((l) => level >= l).length}`;
}
function speciesOf(id) {
	const s = BY_ID.get(id);
	if (!s) throw new Error(`No monster "${id}" in the monster book`);
	return s;
}
//#endregion
//#region shared/monsters/rules.ts
/**
* The numbers behind battles: stats at a level, damage, exp and catching. Every tunable number
* is in TUNING so the simulator (`npm run monsters:sim`) and a human can find them in one place.
*
* The exp curve (level³) and the idea that a catch is easier at low health are adapted from
* Monster Tamer by Dev Share Academy (MIT, © 2024), https://github.com/devshareacademy/monster-tamer
*/
var TUNING = {
	/** The highest level anything can be: Planet Numora's cap (alien world plan section 4). */
	maxLevel: 70,
	/** The level cap until a pupil has landed on Planet Numora (the cap a battle uses is BattleSetup.cap). */
	earthCap: 50,
	/** Cosmic forms (alien world plan section 4): a fully grown Earth monster grows once more at this level after landing. */
	cosmicLevel: 55,
	/** A Cosmic form's attack, defence and health are this many times bigger. */
	cosmicBoost: 1.15,
	/** Its Cosmic attack hits this much harder than its type's big attack. */
	cosmicPower: 15,
	/** Damage = power × (attack ÷ defence) × (level + 2) ÷ 7 × this × type × answer, so hits grow with the monster. */
	damageScale: .3,
	/** Wild monsters and trainers hit softer than a student's team (they ask no question). */
	foeDamageScale: .55,
	/** Each hit is between (1 - this) and 1 of its full size. */
	damageSpread: .15,
	answerMultiplier: {
		right: 1,
		"quick-right": 1.5,
		wrong: .25
	},
	/**
	* Wild battles ask one "Power up!" question at the start instead of one per attack (James, 6 Nov 2026):
	* every attack for the rest of that battle is times this. A wrong answer just means no extra.
	*/
	powerUp: {
		right: 1.25,
		"quick-right": 1.4,
		wrong: 1
	},
	/** A stretch power up on Planet Numora (a question from the next rung up the ladder) boosts more. */
	stretchPowerUp: {
		right: 1.4,
		"quick-right": 1.6,
		wrong: 1
	},
	/** Exp a defeated monster gives = yield × its level ÷ 5, by its stage; trainers give more. */
	expCurve: 2.5,
	expYield: [
		14,
		20,
		27
	],
	trainerExpBonus: 1.5,
	/** Catching: chance when the monster is at full health, and how much low health adds. */
	catchBase: .2,
	catchLowHealthBonus: .4,
	/** Times the chance, by answer. */
	catchAnswer: {
		right: 2.2,
		"quick-right": 2.8,
		wrong: .6
	},
	/** Grown monsters are harder to catch, by stage. */
	catchStage: [
		1,
		.8,
		.6
	],
	catchMax: .95,
	/** Items. */
	potionHeal: 40,
	superPotionHeal: 120,
	/** Planet Numora's Moon berry (alien world plan AW.6). */
	moonBerryHeal: 60,
	/** A Star net is a plain ball on Earth monsters and twice as good on aliens (see catchChance). */
	ballPower: {
		ball: 1,
		"great-ball": 1.6,
		"star-net": 1
	},
	/** Chance a wild monster picks its best-looking attack instead of a random one. */
	wildSmartChance: .5,
	shinyChance: 1 / 64
};
/**
* Total exp a monster has when it just reached this level (level 1 = 0). Monster Tamer uses level³;
* we use level^2.5 so levels 30-40 don't take six times as many battles as levels 5-10.
*/
var expForLevel = (level) => level <= 1 ? 0 : Math.round(level ** TUNING.expCurve);
function maxHp(species, level) {
	return Math.round(species.stats.hp * level / 10) + level + 10;
}
var power = (base, level) => base * (level + 8);
/** A fresh monster at full health. `random` rolls whether it is a shiny. */
function makeMonster(speciesId, level, random) {
	const species = speciesOf(speciesId);
	const lv = Math.min(Math.max(Math.round(level), 1), TUNING.maxLevel);
	const shiny = random ? random() < TUNING.shinyChance : false;
	return {
		species: speciesId,
		level: lv,
		exp: expForLevel(lv),
		hp: maxHp(species, lv),
		...shiny ? { shiny } : {}
	};
}
var maxHpOf = (m) => m.cosmic ? Math.round(maxHp(speciesOf(m.species), m.level) * TUNING.cosmicBoost) : maxHp(speciesOf(m.species), m.level);
/** Can this monster grow into its Cosmic form now? A final-form Earth monster at the Cosmic level, with the Planet Numora cap. */
var canGoCosmic = (m, cap) => {
	const sp = speciesOf(m.species);
	return !m.cosmic && cap > TUNING.earthCap && sp.final && !isAlienType(sp.type) && sp.rarity !== "ultra" && m.level >= TUNING.cosmicLevel;
};
/** A monster's attacks: its species' attacks, and a Cosmic form's own big Cosmic attack. */
function attacksOf(m) {
	const sp = speciesOf(m.species);
	if (!m.cosmic) return sp.attacks;
	const big = sp.attacks[sp.attacks.length - 1];
	return [...sp.attacks, {
		name: `Cosmic ${big.name}`,
		power: big.power + TUNING.cosmicPower,
		anim: big.anim,
		...big.type ? { type: big.type } : {}
	}];
}
var cosmicStat = (m, n) => m.cosmic ? n * TUNING.cosmicBoost : n;
/**
* Damage from one attack. `answer` is the student's result for their own attacks; foes pass
* undefined (they ask no question) and hit a bit softer. `roll` is a 0-1 random number.
* `attackType` is the attack's own type for an ultra rare (it has two); otherwise the attacker's.
* A defender with two types is judged by its first.
*/
function damageFor(attacker, attackPower, defender, answer, roll, attackType, boost = 1) {
	const a = speciesOf(attacker.species);
	const d = speciesOf(defender.species);
	const typeMult = typeMultiplier(attackType ?? a.type, d.type);
	const answerMult = answer ? TUNING.answerMultiplier[answer] : 1;
	const side = answer ? 1 : TUNING.foeDamageScale;
	const spread = 1 - roll * TUNING.damageSpread;
	const raw = attackPower * (power(cosmicStat(attacker, a.stats.atk), attacker.level) / power(cosmicStat(defender, d.stats.def), defender.level)) * TUNING.damageScale * ((attacker.level + 2) / 7) * side * typeMult * answerMult * boost * spread;
	return {
		damage: Math.max(1, Math.floor(raw)),
		effect: typeMult > 1 ? "strong" : typeMult < 1 ? "weak" : "normal"
	};
}
/** Exp for beating a monster, before it is shared out. */
function expYield(foe, trainer) {
	const stage = speciesOf(foe.species).stage;
	return Math.max(1, Math.floor(TUNING.expYield[stage - 1] * foe.level / 5 * (trainer ? TUNING.trainerExpBonus : 1)));
}
/** The chance a ball works: easier at low health, much easier after a right answer. */
function catchChance(wild, answer, ball) {
	const sp = speciesOf(wild.species);
	const stage = sp.stage;
	const hpLeft = wild.hp / maxHpOf(wild);
	const base = TUNING.catchBase + TUNING.catchLowHealthBonus * (1 - hpLeft);
	const net = ball === "star-net" && isAlienType(sp.type) ? 2 : 1;
	const chance = base * TUNING.catchAnswer[answer] * TUNING.catchStage[stage - 1] * (TUNING.ballPower[ball] ?? 1) * net;
	return Math.min(TUNING.catchMax, Math.max(0, chance));
}
/**
* Puts exp on a monster and levels it up (and grows it) as far as it goes.
* Returns what happened, for the screens.
*/
function gainExp(m, amount, cap = TUNING.earthCap) {
	const out = {
		...m,
		exp: m.exp + amount
	};
	const levelUps = [];
	const evolvedTo = [];
	while (out.level < Math.min(cap, TUNING.maxLevel) && out.exp >= expForLevel(out.level + 1)) {
		const before = maxHpOf(out);
		out.level += 1;
		levelUps.push(out.level);
		let sp = speciesOf(out.species);
		if (sp.evolvesTo && sp.evolveAt !== void 0 && out.level >= sp.evolveAt) {
			out.species = sp.evolvesTo;
			evolvedTo.push(sp.evolvesTo);
			sp = speciesOf(out.species);
		}
		if (out.hp > 0) out.hp += maxHpOf(out) - before;
	}
	if (amount > 0 && canGoCosmic(out, cap)) {
		const before = maxHpOf(out);
		out.cosmic = true;
		if (out.hp > 0) out.hp += maxHpOf(out) - before;
		return {
			monster: out,
			levelUps,
			evolvedTo,
			cosmic: true
		};
	}
	return {
		monster: out,
		levelUps,
		evolvedTo
	};
}
//#endregion
export { typeMultiplier as A, STRONG_MULTIPLIER as C, WEAK_MULTIPLIER as D, TYPE_TOPIC as E, isAlienType as O, BUDDY as S, TYPE_LABEL as T, formAt as _, expForLevel as a, speciesOf as b, makeMonster as c, ALIEN_RARE_FAMILIES as d, ALIEN_UNCOMMON as f, attackType as g, RARE_FAMILIES as h, damageFor as i, strongAgainst as k, maxHpOf as l, MONSTER_BOOK as m, attacksOf as n, expYield as o, FAMILIES as p, catchChance as r, gainExp as s, TUNING as t, ALIEN_BOOK as u, isAlien as v, TYPES as w, ALIEN_TYPES as x, isFamily as y };

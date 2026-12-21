import { _ as formAt, b as speciesOf, c as makeMonster, d as ALIEN_RARE_FAMILIES, h as RARE_FAMILIES, m as MONSTER_BOOK, t as TUNING, u as ALIEN_BOOK } from "./rules-CUAl8mHs.js";
//#region shared/monsters/quests/eggs.ts
/**
* Eggs (docs/MONSTERS-QUESTS-PLAN.md section 5). An egg's insides are rolled when it is found. It
* hatches after enough days of play (3, 5 or 7 by rarity: James, 2 Nov 2026), counted by the
* database so a Chromebook's clock can't hurry it, and only at its own hatching spot. Eggs left for
* EGGS.coldAfter days in a row without a battle go cold and are lost, with a warning on the last day.
*/
/** EASY TO EDIT. */
var EGGS = {
	/** Most eggs a pupil can carry. */
	basket: 3,
	/** Days of play to hatch, by what's inside. */
	days: {
		common: 3,
		uncommon: 3,
		rare: 5,
		ultra: 7
	},
	/** What's inside a found egg: chances out of 100. */
	odds: {
		uncommon: 50,
		rare: 40,
		ultra: 10
	},
	hatchLevel: 5,
	/** Days in a row without a battle (calendar days, holidays too) before every egg goes cold and is lost: James, 2 Nov 2026. */
	coldAfter: 4
};
var EGG_TYPE = {
	leafy: "leaf",
	water: "water",
	warm: "fire",
	cold: "ice",
	glowing: "spark",
	stony: "stone",
	jelly: "goo",
	zappy: "plasma",
	gem: "crystal",
	floaty: "gravity",
	puffy: "spore",
	shadow: "void"
};
/** The six meteor eggs, in the alien wheel's order. The alien market sells one a week, a different kind each week. */
var METEOR_KINDS = [
	"jelly",
	"zappy",
	"gem",
	"floaty",
	"puffy",
	"shadow"
];
var isMeteor = (kind) => METEOR_KINDS.includes(kind);
/** This week's meteor egg at the market (week as weekOf gives it). */
var meteorOfWeek = (week) => METEOR_KINDS[(week % 6 + 6) % 6];
var EGG_LABEL = {
	leafy: "leafy egg",
	water: "water egg",
	warm: "warm egg",
	cold: "cold egg",
	glowing: "glowing egg",
	stony: "stony egg",
	jelly: "jelly meteor egg",
	zappy: "zappy meteor egg",
	gem: "gem meteor egg",
	floaty: "floaty meteor egg",
	puffy: "puffy meteor egg",
	shadow: "shadow meteor egg"
};
/** Where each kind hatches: a spot on a map (Q.4 adds the glowing rings). And what the egg says when it's ready. */
var HATCH_SPOTS = {
	leafy: {
		map: "kauri-bush",
		spot: "old-kauri",
		place: "the old kauri in Kauri Bush",
		wants: "somewhere green and leafy"
	},
	water: {
		map: "lagoon-isle",
		spot: "rock-pools",
		place: "the rock pools on Lagoon Isle",
		wants: "somewhere wet and salty"
	},
	warm: {
		map: "steam-valley",
		spot: "hot-springs",
		place: "the hot springs in Steam Valley",
		wants: "somewhere warm"
	},
	cold: {
		map: "aurora-hollow",
		spot: "ice-cave",
		place: "the ice cave in Aurora Hollow",
		wants: "somewhere icy cold"
	},
	glowing: {
		map: "glowworm-caves",
		spot: "crystal-pool",
		place: "the crystal pool in Glowworm Caves",
		wants: "somewhere dark and glowing"
	},
	stony: {
		map: "harbour-city",
		spot: "quarry",
		place: "the quarry in Harbour City",
		wants: "somewhere rocky"
	},
	jelly: {
		map: "wobble-swamp",
		spot: "jelly-pool",
		place: "the jelly pool in Wobble Swamp",
		wants: "somewhere wobbly"
	},
	gem: {
		map: "crystal-canyons",
		spot: "ringing-rock",
		place: "the ringing rock in Crystal Canyons",
		wants: "somewhere that sparkles"
	},
	floaty: {
		map: "floating-rocks",
		spot: "sky-ledge",
		place: "the sky ledge on the Floating Rocks",
		wants: "somewhere high and floaty"
	},
	puffy: {
		map: "glowshroom-forest",
		spot: "mushroom-ring",
		place: "the mushroom ring in Glowshroom Forest",
		wants: "somewhere soft and glowing"
	},
	zappy: {
		map: "plasma-falls",
		spot: "fizz-pool",
		place: "the fizz pool at Plasma Falls",
		wants: "somewhere fizzy"
	},
	shadow: {
		map: "dark-side",
		spot: "shadow-hollow",
		place: "the shadow hollow on the Dark Side",
		wants: "somewhere very dark"
	}
};
/** The first forms an egg of this kind can hold, by rarity. Every type has an uncommon family, a rare family and an ultra rare. */
function eggPool(kind) {
	const type = EGG_TYPE[kind];
	const meteor = isMeteor(kind);
	const firsts = (meteor ? ALIEN_BOOK : MONSTER_BOOK).filter((s) => s.stage === 1);
	const rares = meteor ? ALIEN_RARE_FAMILIES : RARE_FAMILIES;
	return {
		uncommon: firsts.filter((s) => s.rarity === "uncommon" && s.type === type).map((s) => s.id),
		rare: firsts.filter((s) => s.rarity === "rare" && s.type === type && rares[s.family] !== void 0).map((s) => s.id),
		ultra: meteor ? [] : firsts.filter((s) => s.rarity === "ultra" && (s.type === type || s.type2 === type)).map((s) => s.id)
	};
}
/** A newly found egg. `roll` gives 0-1 numbers (the world's dice): three are always used. */
function findEgg(id, kind, found, roll, inside) {
	const pool = eggPool(kind);
	const r = roll() * 100;
	const tier = r < EGGS.odds.uncommon ? "uncommon" : r < EGGS.odds.uncommon + EGGS.odds.rare ? "rare" : "ultra";
	const list = pool[tier].length ? pool[tier] : pool.rare;
	const pick = list[Math.floor(roll() * list.length)] ?? pool.uncommon[0];
	const shiny = roll() < TUNING.shinyChance;
	return {
		id,
		kind,
		species: inside ?? pick,
		found,
		...shiny ? { shiny: true } : {}
	};
}
/** Days of play this egg needs (one fewer if warmed). */
var daysNeeded = (egg) => EGGS.days[speciesOf(egg.species).rarity] - (egg.warmed ? 1 : 0);
/** How many of its days it has had. */
var daysHad = (egg, playDays) => Math.max(0, Math.min(daysNeeded(egg), playDays - egg.found));
var isReady = (egg, playDays) => daysHad(egg, playDays) >= daysNeeded(egg);
/** Puts a found egg in the basket, unless it's full or this egg was found before. */
function addEgg(q, egg) {
	if (q.eggs.length >= EGGS.basket || q.eggs.some((e) => e.id === egg.id) || q.flags.includes(`egg:${egg.id}`)) return {
		q,
		added: false
	};
	return {
		q: {
			...q,
			eggs: [...q.eggs, egg],
			flags: [...q.flags, `egg:${egg.id}`]
		},
		added: true
	};
}
/** Uses an egg warmer (made at the Tinker) on one egg. */
function warmEgg(q, eggId) {
	return {
		...q,
		eggs: q.eggs.map((e) => e.id === eggId && !e.warmed ? {
			...e,
			warmed: true
		} : e)
	};
}
/**
* Hatches an egg standing on its spot. Refuses (null) if it isn't ready or this isn't its spot.
* The monster joins the team, or the box if the team is full (the caller does that), at level 5.
*/
function hatch(q, eggId, playDays, where) {
	const egg = q.eggs.find((e) => e.id === eggId);
	if (!egg || !isReady(egg, playDays)) return null;
	const spot = HATCH_SPOTS[egg.kind];
	if (spot.map !== where.map || spot.spot !== where.spot) return null;
	const monster = {
		...makeMonster(egg.species, EGGS.hatchLevel),
		...egg.shiny ? { shiny: true } : {}
	};
	const flag = `hatched:${egg.kind}`;
	return {
		q: {
			...q,
			eggs: q.eggs.filter((e) => e.id !== eggId),
			flags: q.flags.includes(flag) ? q.flags : [...q.flags, flag]
		},
		monster
	};
}
/** Whole calendar days from NZ day `a` to NZ day `b` ("2026-11-02" to "2026-11-04" is 2). */
var daysFrom = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 864e5);
/**
* How the eggs are keeping on `today`: 'warm', 'cooling' (the last day: a battle today saves them) or
* 'cold' (lost). No eggs, or no battle yet since this rule began, is always warm.
*/
function eggWarmth(q, today) {
	if (!q.eggs.length || !q.lastDay) return "warm";
	const away = daysFrom(q.lastDay, today);
	return away > EGGS.coldAfter ? "cold" : away === EGGS.coldAfter ? "cooling" : "warm";
}
/** Takes away eggs that went cold. `lost` is what was taken (empty if none). */
function coldEggs(q, today) {
	if (eggWarmth(q, today) !== "cold") return {
		q,
		lost: []
	};
	return {
		q: {
			...q,
			eggs: []
		},
		lost: q.eggs
	};
}
/** What the game says about cold eggs when it opens. */
var coldWords = {
	lost: (n) => n === 1 ? "Brrr! Your egg went cold while you were away, and it won’t hatch now. Eggs need a battle at least every 4 days." : `Brrr! Your ${n} eggs went cold while you were away, and they won’t hatch now. Eggs need a battle at least every 4 days.`,
	cooling: "Your eggs are getting cold! Have a battle today to keep them warm."
};
//#endregion
//#region shared/monsters/world/weather.ts
/**
* Today's weather in each area, and the "rare monster spotted today" note (docs/MONSTERS-QUESTS-PLAN.md
* section 8). Both come from the New Zealand date only, so the whole class sees the same weather and
* the same rare monster on the same day, and the server can work them out too. No clock: pass the day in.
*/
/** EASY TO EDIT: which weathers each area can have (a name twice is twice as likely), and which type each brings out. */
var WEATHER = {
	byArea: {
		1: [
			"sunny",
			"sunny",
			"rain",
			"wind",
			"fog"
		],
		2: [
			"sunny",
			"sunny",
			"rain",
			"wind"
		],
		3: [
			"sunny",
			"sunny",
			"wind",
			"fog"
		],
		4: [
			"sunny",
			"snow",
			"snow",
			"wind",
			"fog"
		],
		5: [
			"fog",
			"fog",
			"rain",
			"sunny"
		],
		6: [
			"sunny",
			"rain",
			"wind",
			"fog"
		],
		8: [
			"meteor",
			"moons",
			"storm",
			"calm",
			"calm"
		],
		9: [
			"meteor",
			"moons",
			"storm",
			"calm",
			"calm"
		],
		10: [
			"meteor",
			"moons",
			"storm",
			"calm",
			"calm"
		],
		11: [
			"meteor",
			"moons",
			"storm",
			"calm",
			"calm"
		],
		12: [
			"meteor",
			"moons",
			"storm",
			"calm",
			"calm"
		],
		13: [
			"meteor",
			"moons",
			"storm",
			"calm",
			"calm"
		]
	},
	/** The types that turn up more in this weather, and how much more. */
	brings: {
		sunny: ["fire"],
		rain: ["water"],
		wind: ["leaf"],
		fog: ["spark"],
		snow: ["ice"],
		meteor: ["crystal", "gravity"],
		moons: [],
		storm: ["plasma", "void"],
		calm: []
	},
	boost: 2,
	/** Weather that makes uncommon and rare monsters turn up more (a meteor shower a little, a double-moon night twice as much). */
	rares: {
		meteor: 1.5,
		moons: 2
	},
	/** The spotted family is this many times as likely in its area today. */
	spottedBoost: 2
};
var WEATHER_LABEL = {
	sunny: "Sunny",
	rain: "Rain",
	wind: "Windy",
	fog: "Foggy",
	snow: "Snow",
	meteor: "Meteor shower",
	moons: "Double-moon night",
	storm: "Star storm",
	calm: "Calm skies"
};
/** A small, steady number from a string (FNV-1a). */
function hash(text) {
	let h = 2166136261;
	for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
	return h;
}
/** The weather in an area (1 to 6, or a bonus area's main area) on a NZ day ("2026-11-02"). Towns are always sunny. */
function weatherFor(day, area) {
	const list = WEATHER.byArea[area];
	if (!list) return "sunny";
	return list[hash(`${day}:weather:${area}`) % list.length];
}
/**
* Where each uncommon and rare family is first met: its area, and the places in that area it lives, for "spotted today".
* A table rather than worked out from the maps, so the home page can show it without loading them (areas.test.ts checks it).
*/
var SPOT_HOMES = {
	placepetal: {
		area: 1,
		place: "Kauri Bush"
	},
	carrycrab: {
		area: 2,
		place: "Shell Beach and Lagoon Isle"
	},
	squaremander: {
		area: 2,
		place: "Shell Beach"
	},
	remaindeer: {
		area: 2,
		place: "Shell Beach and Lagoon Isle"
	},
	denomibolt: {
		area: 2,
		place: "Shell Beach and Lagoon Isle"
	},
	centipebble: {
		area: 2,
		place: "Shell Beach"
	},
	kilokiwi: {
		area: 3,
		place: "Steam Valley"
	},
	plustoise: {
		area: 2,
		place: "Lagoon Isle"
	},
	arraydillo: {
		area: 3,
		place: "Steam Valley"
	},
	shareseal: {
		area: 2,
		place: "Lagoon Isle"
	},
	quarterowl: {
		area: 2,
		place: "Lagoon Isle"
	},
	tuatenth: {
		area: 3,
		place: "Steam Valley"
	}
};
/** Today's spotted monster, the same for the whole class: one uncommon or rare family, twice as likely in its area today. */
function spottedToday(day) {
	const families = Object.keys(SPOT_HOMES);
	const family = families[hash(`${day}:spotted`) % families.length];
	return {
		family,
		...SPOT_HOMES[family]
	};
}
/** The "spotted today" line for the notice board and the home page card. */
function spottedNote(day) {
	const s = spottedToday(day);
	const rare = RARE_FAMILIES[s.family] ? "rare" : "uncommon";
	const at = /^(Shell Beach|Lagoon Isle)/.test(s.place) ? "on" : "in";
	return `Spotted today: ${rare === "rare" ? "a rare" : "an uncommon"} ${speciesOf(formAt(s.family, 1)).name} ${at} ${s.place}!`;
}
//#endregion
export { hatch as _, spottedToday as a, warmEgg as b, EGG_LABEL as c, coldEggs as d, coldWords as f, findEgg as g, eggWarmth as h, spottedNote as i, HATCH_SPOTS as l, daysNeeded as m, WEATHER_LABEL as n, weatherFor as o, daysHad as p, hash as r, EGGS as s, WEATHER as t, addEgg as u, isReady as v, meteorOfWeek as y };

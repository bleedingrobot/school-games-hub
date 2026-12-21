import { a as turnsToday } from "./unlimited-D6gB6xjU.js";
import { $ as bossSpec, E as LAST_LEVEL, F as RARE_IDS, K as SPACE_TIERS, M as PIVOT, T as LAST_DEPTH, _ as FIRST_BED, a as BOSSES, at as isCavern, b as GEMS, c as CAVERNS, ct as priceLevel, f as DIG_TIERS, g as FIRST_ASTEROID, i as BOOSTS, it as isBoss, j as MONSTER_LURE, n as ASTEROIDS, nt as isAsteroid, ot as isRare, r as BEDS, rt as isBed, s as BOSS_IDS, st as levelSpec, t as ACHIEVEMENTS, tt as gemOf, v as FIRST_CAVERN, x as GEM_IDS, y as FOSSIL_TIERS } from "./config-Bqt0HubR.js";
import { m as MONSTER_BOOK } from "./rules-CUAl8mHs.js";
//#region shared/diamond/angles.ts
/**
* Claw directions, one per whole degree from 0 (straight down) to 90 (sideways), written once by a short node script
* and checked in as plain numbers, so nothing works out a sine or cosine while a level runs. A claw at −d degrees
* uses the same numbers with x flipped.
*/
/** How far sideways each degree points (sin). */
var SIN = [
	0,
	.017452406,
	.034899497,
	.052335956,
	.069756474,
	.087155743,
	.104528463,
	.121869343,
	.139173101,
	.156434465,
	.173648178,
	.190808995,
	.207911691,
	.224951054,
	.241921896,
	.258819045,
	.275637356,
	.292371705,
	.309016994,
	.325568154,
	.342020143,
	.35836795,
	.374606593,
	.390731128,
	.406736643,
	.422618262,
	.438371147,
	.4539905,
	.469471563,
	.48480962,
	.5,
	.515038075,
	.529919264,
	.544639035,
	.559192903,
	.573576436,
	.587785252,
	.601815023,
	.615661475,
	.629320391,
	.64278761,
	.656059029,
	.669130606,
	.68199836,
	.69465837,
	.707106781,
	.7193398,
	.731353702,
	.743144825,
	.75470958,
	.766044443,
	.777145961,
	.788010754,
	.79863551,
	.809016994,
	.819152044,
	.829037573,
	.838670568,
	.848048096,
	.857167301,
	.866025404,
	.874619707,
	.882947593,
	.891006524,
	.898794046,
	.906307787,
	.913545458,
	.920504853,
	.927183855,
	.933580426,
	.939692621,
	.945518576,
	.951056516,
	.956304756,
	.961261696,
	.965925826,
	.970295726,
	.974370065,
	.978147601,
	.981627183,
	.984807753,
	.987688341,
	.990268069,
	.992546152,
	.994521895,
	.996194698,
	.99756405,
	.998629535,
	.999390827,
	.999847695,
	1
];
/** How far down each degree points (cos). */
var COS = [
	1,
	.999847695,
	.999390827,
	.998629535,
	.99756405,
	.996194698,
	.994521895,
	.992546152,
	.990268069,
	.987688341,
	.984807753,
	.981627183,
	.978147601,
	.974370065,
	.970295726,
	.965925826,
	.961261696,
	.956304756,
	.951056516,
	.945518576,
	.939692621,
	.933580426,
	.927183855,
	.920504853,
	.913545458,
	.906307787,
	.898794046,
	.891006524,
	.882947593,
	.874619707,
	.866025404,
	.857167301,
	.848048096,
	.838670568,
	.829037573,
	.819152044,
	.809016994,
	.79863551,
	.788010754,
	.777145961,
	.766044443,
	.75470958,
	.743144825,
	.731353702,
	.7193398,
	.707106781,
	.69465837,
	.68199836,
	.669130606,
	.656059029,
	.64278761,
	.629320391,
	.615661475,
	.601815023,
	.587785252,
	.573576436,
	.559192903,
	.544639035,
	.529919264,
	.515038075,
	.5,
	.48480962,
	.469471563,
	.4539905,
	.438371147,
	.422618262,
	.406736643,
	.390731128,
	.374606593,
	.35836795,
	.342020143,
	.325568154,
	.309016994,
	.292371705,
	.275637356,
	.258819045,
	.241921896,
	.224951054,
	.207911691,
	.190808995,
	.173648178,
	.156434465,
	.139173101,
	.121869343,
	.104528463,
	.087155743,
	.069756474,
	.052335956,
	.034899497,
	.017452406,
	0
];
//#endregion
//#region shared/diamond/space.ts
/**
* The Asteroid Mine (docs/DIAMOND-ASTEROID-PLAN.md): 10 asteroid levels below the Fossil Dig where the claw, on a little
* mining ship, brings up space finds. What's new is that things move: they drift about, spin round a big rock in a ring,
* get knocked about by meteor showers, or slide towards a black hole. Every move here is worked out from the level's
* seed and the tick with + − × ÷ and the fixed angle table only, so the server's replay puts everything exactly where
* the pupil saw it. The 12 finds, the Shooting Star, how often each turns up, how often one wobbles, the goals and the
* Star Chart (kept for good in `lifetime.space`) all live here.
*/
/** The 12 space finds, in Star Chart order (the plan's table). */
var SPACE_FINDS = [
	{
		id: "ironMeteorite",
		name: "Iron meteorite",
		tier: "common",
		from: 31,
		about: "Iron meteorites are mostly iron and nickel. A magnet sticks to them!"
	},
	{
		id: "moonGlass",
		name: "Moon glass",
		tier: "common",
		from: 31,
		about: "Tiny beads of glass are made when space rocks crash into the Moon. Astronauts brought some home."
	},
	{
		id: "stardust",
		name: "Stardust clump",
		tier: "common",
		from: 32,
		about: "Tonnes of tiny space dust land on Earth every day."
	},
	{
		id: "cometIce",
		name: "Comet ice",
		tier: "common",
		from: 33,
		about: "A comet is a dirty snowball of ice and dust. Near the Sun it grows a long glowing tail."
	},
	{
		id: "marsRock",
		name: "Mars rock",
		tier: "uncommon",
		from: 34,
		about: "Mars looks red because its dust is full of rust."
	},
	{
		id: "pallasite",
		name: "Pallasite",
		tier: "uncommon",
		from: 35,
		about: "A gem meteorite: shiny metal full of green olivine crystals."
	},
	{
		id: "ringShard",
		name: "Saturn ring shard",
		tier: "uncommon",
		from: 36,
		about: "Saturn’s rings are billions of chunks of ice, some as small as sand and some as big as a house."
	},
	{
		id: "spaceCrystal",
		name: "Glowing space crystal",
		tier: "uncommon",
		from: 36,
		about: "Tiny diamonds have been found inside meteorites."
	},
	{
		id: "nebulaOpal",
		name: "Nebula opal",
		tier: "rare",
		from: 37,
		about: "A nebula is a giant cloud of gas and dust where new stars are born."
	},
	{
		id: "blackHolePearl",
		name: "Black hole pearl",
		tier: "rare",
		from: 38,
		about: "Nothing can escape a black hole’s pull, not even light."
	},
	{
		id: "sunFragment",
		name: "Sun fragment",
		tier: "rare",
		from: 39,
		about: "The Sun is so big that about a million Earths could fit inside it."
	},
	{
		id: "starHeart",
		name: "The Star Heart",
		tier: "super",
		from: 40,
		about: "Stars shine because they squeeze tiny atoms together in their hot middle, and that makes light."
	}
];
var SPACE_IDS = SPACE_FINDS.map((f) => f.id);
var spaceOf = (id) => SPACE_FINDS.find((f) => f.id === id);
/** The Star Heart: level 40's goal, buried deep with big rocks orbiting round it. */
var STAR_HEART = "starHeart";
/** The Asteroid Mine's shiny: a find spot sometimes holds one instead. Counted in `lifetime.shootingStars`, not the Star Chart. */
var SHOOTING_STAR = "shootingStar";
var SPACE_RULES = {
	common: {
		name: "Common",
		chance: .55,
		wobble: .15,
		weight: "light",
		coins: 5,
		r: 22
	},
	uncommon: {
		name: "Uncommon",
		chance: .3,
		wobble: .3,
		weight: "medium",
		coins: 10,
		r: 23
	},
	rare: {
		name: "Rare",
		chance: .15,
		wobble: .45,
		weight: "medium",
		coins: 20,
		r: 24
	},
	super: {
		name: "Super rare",
		chance: 0,
		wobble: 1,
		weight: "veryHeavy",
		coins: 40,
		r: 28
	}
};
/** Chance a find spot holds a Shooting Star instead (1 in 80). */
var SHOOTING_STAR_CHANCE = 1 / 80;
var SHOOTING_STAR_RULE = {
	wobble: .5,
	weight: "light",
	coins: 50,
	r: 22
};
/** The Star Heart: buried at least this deep near the middle (its ring of rocks needs room below it), and it always wobbles twice (like the Heart Diamond). */
var STAR_HEART_DEEP = {
	minY: 420,
	r: 28
};
var STAR_HEART_WOBBLES = [[.65, .8], [.25, .4]];
/** The big rocks orbiting the Star Heart: how many, how far out, and tenths of a degree they turn each tick. */
var HEART_RING = {
	rocks: 5,
	radius: 90,
	speed: [3.5, 5]
};
/** An orbit ring: small rocks and a find round a big rock. */
var ORBIT = {
	radius: 95,
	rocks: 2,
	speed: [2.5, 4.5]
};
/** Black Hole Edge: where the hole is, how fast finds slide towards it, and how far from its middle they stop. */
var PULL = {
	x: PIVOT.x,
	y: 440,
	speed: [.12, .22],
	stop: [45, 110]
};
/** How far a meteor shower can knock a loose rock (sideways, up or down), and the ticks it takes to slide there. */
var KNOCK = {
	dx: 90,
	dy: 40,
	slide: 20
};
/** How deep each tier is buried, at the shallowest. */
var SPACE_MIN_Y = {
	common: 200,
	uncommon: 260,
	rare: 330,
	super: 560
};
/** The finds that can turn up on an asteroid level (never the Star Heart: that one is placed on its own). */
var findsOn = (level) => SPACE_FINDS.filter((f) => f.from <= level && f.id !== "starHeart");
/** Each tier's real chance per find spot on a level (only tiers buried there, scaled to add up to 1). */
function spaceTierChances(level) {
	const here = findsOn(level);
	const out = {};
	let sum = 0;
	for (const t of SPACE_TIERS) {
		out[t] = here.some((f) => f.tier === t) ? SPACE_RULES[t].chance : 0;
		sum += out[t];
	}
	for (const t of SPACE_TIERS) out[t] /= sum;
	return out;
}
/** Roll one find spot: a Shooting Star now and then, else a tier (rarest first), then a find of it (the level's new one likelier). */
function rollSpace(rng, level, forced) {
	if (!forced && rng.fraction() < .0125) return {
		id: SHOOTING_STAR,
		tier: "rare"
	};
	const chances = spaceTierChances(level);
	const roll = rng.fraction();
	let tier = forced ?? "common";
	let upTo = 0;
	for (let i = SPACE_TIERS.length - 1; i >= 0 && !forced; i--) {
		upTo += chances[SPACE_TIERS[i]];
		if (roll < upTo) {
			tier = SPACE_TIERS[i];
			break;
		}
	}
	const pool = findsOn(level).filter((f) => f.tier === tier);
	const weights = pool.map((f) => f.from === level ? 2 : 1);
	let pick = rng.fraction() * weights.reduce((a, b) => a + b, 0);
	let i = 0;
	while (i < pool.length - 1 && pick >= weights[i]) pick -= weights[i++];
	return {
		id: pool[i].id,
		tier
	};
}
/** The rule for a find in the ground. */
function spaceRule(f) {
	if (f.id === "shootingStar") return SHOOTING_STAR_RULE;
	if (f.deep) return {
		wobble: 1,
		weight: SPACE_RULES.super.weight,
		coins: SPACE_RULES.super.coins,
		r: STAR_HEART_DEEP.r
	};
	return SPACE_RULES[f.tier];
}
var tierOfFind = (id) => id === "shootingStar" ? null : spaceOf(id)?.tier ?? null;
/** Has an asteroid level's goal been met by these finds? */
function spaceGoalMet(goal, found) {
	if (goal.heart && !found.some((f) => f.id === "starHeart")) return false;
	if (found.length < goal.count) return false;
	if (goal.kinds && new Set(found.filter((f) => f.id !== "shootingStar").map((f) => f.id)).size < goal.kinds) return false;
	if (goal.atLeast) {
		const need = SPACE_TIERS.indexOf(goal.atLeast);
		if (!found.some((f) => {
			const t = tierOfFind(f.id);
			return t !== null && SPACE_TIERS.indexOf(t) >= need;
		})) return false;
	}
	return true;
}
/** The goal as a pupil reads it. */
function spaceGoalWords(goal) {
	if (goal.heart) return "Bring up the Star Heart";
	let s = `Bring up ${goal.count} space finds`;
	if (goal.kinds) s += ` of ${goal.kinds} different kinds`;
	if (goal.atLeast) s += `, one of them ${SPACE_RULES[goal.atLeast].name.toLowerCase()} or rarer`;
	return s;
}
/** What a pupil reads for a find: "Moon glass" or "Shooting Star". */
var spaceName = (id) => id === "shootingStar" ? "Shooting Star" : spaceOf(id)?.name ?? "space find";
/** Kinds of space find in a Star Chart (only real finds, brought up at least once). */
var chartKinds = (chart) => SPACE_IDS.filter((id) => (chart?.[id]?.count ?? 0) > 0).length;
/** Kinds of space find in a pupil's Star Chart (other expansions read this too). */
var starChartKinds = (p) => chartKinds(p.lifetime.space);
/** sin of a whole degree, any degree from 0 to 359 (from the fixed table). */
function sinDeg(d) {
	if (d <= 90) return SIN[d];
	if (d <= 180) return SIN[180 - d];
	if (d <= 270) return -SIN[d - 180];
	return -SIN[360 - d];
}
/** sin and cos at an angle in tenths of a degree, between the table's whole degrees. Only + − × ÷. */
function turn(tenths) {
	let a = tenths % 3600;
	if (a < 0) a += 3600;
	const d = Math.floor(a / 10);
	const f = a / 10 - d;
	const d1 = (d + 1) % 360;
	return {
		s: sinDeg(d) + (sinDeg(d1) - sinDeg(d)) * f,
		c: sinDeg((d + 90) % 360) + (sinDeg((d1 + 90) % 360) - sinDeg((d + 90) % 360)) * f
	};
}
/** Back and forth between lo and hi: where something is after travelling `p` from lo. */
function bounce(lo, hi, p) {
	const span = hi - lo;
	if (span <= 0) return lo;
	const q = p % (2 * span);
	return q < span ? lo + q : hi - (q - span);
}
/** Meteor showers that have hit by this tick (the first at SHOWER_EVERY). */
var showersBy = (tick) => Math.floor(tick / 600);
/** How far into the current shower's warning and streaks we are: 0 to 1 while one is sweeping through, else null (for the screen). */
function showerNow(tick) {
	const next = (showersBy(tick) + 1) * 600;
	const lead = 60;
	if (tick >= next - lead) return (tick - (next - lead)) / (lead + KNOCK.slide);
	const since = tick - showersBy(tick) * 600;
	return showersBy(tick) > 0 && since < KNOCK.slide ? (lead + since) / (lead + KNOCK.slide) : null;
}
/** Where a moving thing is at a tick. */
function moveAt(m, tick) {
	switch (m.kind) {
		case "drift": return {
			x: bounce(m.xMin, m.xMax, m.px + tick * m.vx),
			y: bounce(m.yMin, m.yMax, m.py + tick * m.vy)
		};
		case "orbit": {
			const { s, c } = turn(m.deg + tick * m.speed);
			return {
				x: m.cx + m.radius * c,
				y: m.cy + m.radius * s
			};
		}
		case "pull": {
			const go = Math.min(m.far, tick * m.v);
			return {
				x: m.x + m.ux * go,
				y: m.y + m.uy * go
			};
		}
		case "knock": {
			const last = m.at.length / 2 - 1;
			const n = Math.min(last, showersBy(tick));
			const x = m.at[2 * n], y = m.at[2 * n + 1];
			const since = tick - n * 600;
			if (n === 0 || since >= KNOCK.slide) return {
				x,
				y
			};
			const k = since / KNOCK.slide;
			const px = m.at[2 * n - 2], py = m.at[2 * n - 1];
			return {
				x: px + (x - px) * k,
				y: py + (y - py) * k
			};
		}
	}
}
//#endregion
//#region shared/diamond/caverns.ts
/**
* The Monster Dig (docs/DIAMOND-MONSTERS-PLAN.md): 10 caverns below the Heart Diamond where the claw catches Maths
* Monsters. Which monsters live in each tier, how often each tier turns up, how hard each wriggles, and the cavern's
* goal. The monsters themselves (names, types, pictures) come from Maths Monsters' book (shared/monsters/monsterBook.ts),
* read only: catching one here never changes a pupil's Maths Monsters game (James, 25 Nov 2026).
*/
/** The sleeping giants' families (two forms each). */
var GIANTS = /* @__PURE__ */ new Set([
	"dozepebble",
	"napsea",
	"blinkberg"
]);
/** A monster's Monster Dig tier: first forms common, second forms uncommon, third forms and rare families rare. */
function tierOf(s) {
	if (s.rarity === "ultra") return "ultra";
	if (GIANTS.has(s.family)) return "giant";
	if (s.rarity === "rare" || s.stage === 3) return "rare";
	return s.stage === 2 ? "uncommon" : "common";
}
var TIER_RULES = {
	common: {
		name: "Common",
		chance: .55,
		wriggle: .1,
		weight: "light",
		coins: 5,
		move: "still",
		r: 24
	},
	uncommon: {
		name: "Uncommon",
		chance: .27,
		wriggle: .25,
		weight: "light",
		coins: 10,
		move: { walk: [.6, 1.2] },
		r: 24
	},
	rare: {
		name: "Rare",
		chance: .14,
		wriggle: .4,
		weight: "medium",
		coins: 20,
		move: { walk: [1.2, 2] },
		r: 25
	},
	giant: {
		name: "Super rare",
		chance: .035,
		wriggle: .55,
		weight: "heavy",
		coins: 40,
		move: { pop: {
			on: 180,
			off: 150
		} },
		r: 30
	},
	ultra: {
		name: "Ultra rare",
		chance: .005,
		wriggle: 1,
		weight: "heavy",
		coins: 80,
		move: { pop: {
			on: 120,
			off: 210
		} },
		r: 28
	}
};
/** Chance any monster is shiny (rolled after its tier). A shiny wriggles a little more. */
var SHINY_CHANCE = 1 / 64;
var SHINY_WRIGGLE = .1;
/** Ultras wriggle twice, at these shares of the way up. */
var ULTRA_WRIGGLES = [[.65, .8], [.25, .4]];
/** Every monster the Monster Dig can bury, in book order, by tier. */
var DIG_MONSTERS = MONSTER_BOOK;
var DIG_PAGES = DIG_MONSTERS.length;
var BY_TIER = {
	common: [],
	uncommon: [],
	rare: [],
	giant: [],
	ultra: []
};
for (const s of DIG_MONSTERS) BY_TIER[tierOf(s)].push(s);
var digTierOf = (species) => tierOf(DIG_MONSTERS.find((s) => s.id === species));
/** Each tier's real chance per monster spot in this cavern (favour and Lure applied, then scaled to add up to 1). */
function tierChances(level, lure = false) {
	const spec = levelSpec(level).cavern;
	const out = {};
	let sum = 0;
	for (const t of DIG_TIERS) {
		let c = TIER_RULES[t].chance * (spec.favour?.[t] ?? 1);
		if (t === "ultra" && level < 18) c = 0;
		if (lure && (t === "rare" || t === "giant" || t === "ultra")) c *= MONSTER_LURE;
		out[t] = c;
		sum += c;
	}
	for (const t of DIG_TIERS) out[t] /= sum;
	return out;
}
var livesIn = (s, habitat) => habitat === "all" || s.type === habitat || s.type2 === habitat;
/** Roll one monster for a spot: the rarest tier first (so the table is the real odds), then a monster of that tier living here. */
function rollMonster(rng, level, lure) {
	const spec = levelSpec(level).cavern;
	const chances = tierChances(level, lure);
	const roll = rng.fraction();
	let tier = "common";
	let upTo = 0;
	for (let i = DIG_TIERS.length - 1; i >= 0; i--) {
		upTo += chances[DIG_TIERS[i]];
		if (roll < upTo) {
			tier = DIG_TIERS[i];
			break;
		}
	}
	const home = BY_TIER[tier].filter((s) => livesIn(s, spec.habitat));
	const pool = home.length ? home : BY_TIER[tier];
	return {
		species: pool[rng.int(pool.length)].id,
		tier,
		shiny: rng.fraction() < SHINY_CHANCE
	};
}
/** Has a cavern's goal been met by these catches? */
function goalMet(goal, caught) {
	if ((goal.kinds ? new Set(caught.map((c) => c.species)).size : caught.length) < goal.count) return false;
	if (!goal.atLeast) return true;
	const need = DIG_TIERS.indexOf(goal.atLeast);
	return caught.some((c) => DIG_TIERS.indexOf(digTierOf(c.species)) >= need);
}
/** The goal as a pupil reads it. */
function goalWords(goal) {
	const base = goal.kinds ? `Catch ${goal.count} different monsters` : `Catch ${goal.count} monsters`;
	return goal.atLeast ? `${base}, one of them ${TIER_RULES[goal.atLeast].name.toLowerCase()} or rarer` : base;
}
/** Coins a caught monster pays. */
var monsterCoins = (c) => TIER_RULES[digTierOf(c.species)].coins * (c.shiny ? 2 : 1);
/** Kinds caught. Any catch fills the plain page; a shiny one fills its shiny page too. */
var bookKinds = (book) => DIG_MONSTERS.filter((s) => (book[s.id]?.count ?? 0) > 0).length;
var bookShinies = (book) => DIG_MONSTERS.filter((s) => (book[s.id]?.shiny ?? 0) > 0).length;
var bookTotal = (book) => DIG_MONSTERS.reduce((n, s) => n + (book[s.id]?.count ?? 0), 0);
var bookHas = (book, tier) => DIG_MONSTERS.some((s) => tierOf(s) === tier && (book[s.id]?.count ?? 0) > 0);
//#endregion
//#region shared/diamond/fossils.ts
/**
* The Fossil Dig (docs/DIAMOND-FOSSILS-PLAN.md): 10 fossil beds below the Monster Dig where the claw digs up fossil bones.
* Every bone is one piece of a skeleton: the Moa has 2 (halves), the Megalodon 12 (twelfths). The Fossil Museum fills
* each skeleton up to one whole, and the first time a bone goes on, a "Fit the bone" fraction question comes up
* (James, 4 Dec 2026). The skeletons, the tiers, how often each turns up, how often a bone cracks, the beds' goals, the
* Museum's sums and the Fit the bone questions all live here.
*/
var SKELETONS = [
	{
		id: "moa",
		name: "Moa",
		bones: 2,
		tier: "common",
		from: 21,
		nz: true,
		about: "A giant bird taller than a grown-up. It lived in Aotearoa until about 600 years ago."
	},
	{
		id: "haast",
		name: "Haast’s Eagle",
		bones: 3,
		tier: "common",
		from: 21,
		nz: true,
		about: "The biggest eagle ever. It hunted moa!"
	},
	{
		id: "kumimanu",
		name: "Giant Penguin",
		bones: 4,
		tier: "common",
		from: 22,
		nz: true,
		about: "Kumimanu, a penguin as tall as a person, found in Otago."
	},
	{
		id: "triceratops",
		name: "Triceratops",
		bones: 4,
		tier: "common",
		from: 23,
		about: "Three horns and a big bony frill."
	},
	{
		id: "stegosaurus",
		name: "Stegosaurus",
		bones: 5,
		tier: "uncommon",
		from: 24,
		about: "Plates on its back and spikes on its tail."
	},
	{
		id: "sabretooth",
		name: "Sabre-tooth Cat",
		bones: 5,
		tier: "uncommon",
		from: 25,
		about: "Two huge front teeth, longer than your hand."
	},
	{
		id: "mosasaur",
		name: "Mosasaur",
		bones: 6,
		tier: "uncommon",
		from: 25,
		nz: true,
		about: "Taniwhasaurus, a sea reptile found in New Zealand rock."
	},
	{
		id: "plesiosaur",
		name: "Plesiosaur",
		bones: 6,
		tier: "uncommon",
		from: 26,
		about: "A long neck and four flippers for swimming."
	},
	{
		id: "mammoth",
		name: "Woolly Mammoth",
		bones: 8,
		tier: "rare",
		from: 27,
		about: "A hairy elephant from the Ice Age."
	},
	{
		id: "trex",
		name: "T. rex",
		bones: 8,
		tier: "rare",
		from: 28,
		about: "The king of the dinosaurs, with teeth like bananas."
	},
	{
		id: "brachiosaurus",
		name: "Brachiosaurus",
		bones: 10,
		tier: "rare",
		from: 29,
		about: "Taller than a four-storey building."
	},
	{
		id: "megalodon",
		name: "Megalodon",
		bones: 12,
		tier: "super",
		from: 30,
		about: "The biggest shark that ever lived."
	}
];
SKELETONS.map((s) => s.id);
var skeletonOf = (id) => SKELETONS.find((s) => s.id === id);
/** Every bone, as "<skeleton>-<n>" (n from 1). */
var boneId = (skeleton, n) => `${skeleton}-${n}`;
function parseBone(bone) {
	const i = bone.lastIndexOf("-");
	const skeleton = skeletonOf(bone.slice(0, i));
	const n = Number(bone.slice(i + 1));
	return skeleton && Number.isInteger(n) && n >= 1 && n <= skeleton.bones ? {
		skeleton,
		n
	} : null;
}
var ALL_BONES = SKELETONS.flatMap((s) => Array.from({ length: s.bones }, (_, i) => boneId(s.id, i + 1)));
var BONE_COUNT = ALL_BONES.length;
/** The Golden Ammonite: the Fossil Dig's shiny, its own Museum showpiece. */
var AMMONITE = "ammonite";
var FOSSIL_RULES = {
	common: {
		name: "Common",
		chance: .55,
		crack: .15,
		weight: "light",
		coins: 5,
		r: 22
	},
	uncommon: {
		name: "Uncommon",
		chance: .3,
		crack: .3,
		weight: "medium",
		coins: 10,
		r: 23
	},
	rare: {
		name: "Rare",
		chance: .13,
		crack: .45,
		weight: "medium",
		coins: 20,
		r: 24
	},
	super: {
		name: "Super rare",
		chance: .02,
		crack: .6,
		weight: "heavy",
		coins: 40,
		r: 26
	}
};
/** Chance a fossil spot holds a Golden Ammonite instead. */
var AMMONITE_CHANCE = 1 / 80;
var AMMONITE_RULE = {
	crack: .5,
	weight: "light",
	coins: 50,
	r: 22
};
/** Bed 10's deep Megalodon bone: buried at least this deep, and it always cracks twice (like the Heart Diamond). */
var MEGALODON_DEEP = {
	minY: 560,
	r: 28,
	weight: "veryHeavy",
	coins: 60
};
var MEGALODON_CRACKS = [[.65, .8], [.25, .4]];
/** How deep each tier is buried, at the shallowest. */
var FOSSIL_MIN_Y = {
	common: 200,
	uncommon: 260,
	rare: 330,
	super: 420
};
/** The skeletons that can turn up in a bed. */
var skeletonsIn = (level) => SKELETONS.filter((s) => s.from <= level);
/** Each tier's real chance per fossil spot in a bed (only tiers it has, scaled to add up to 1). */
function fossilTierChances(level) {
	const here = skeletonsIn(level);
	const out = {};
	let sum = 0;
	for (const t of FOSSIL_TIERS) {
		out[t] = here.some((s) => s.tier === t) ? FOSSIL_RULES[t].chance : 0;
		sum += out[t];
	}
	for (const t of FOSSIL_TIERS) out[t] /= sum;
	return out;
}
/** Roll one fossil for a spot: a Golden Ammonite now and then, else the rarest tier first, a skeleton of it (home ones likelier), then any of its bones. */
function rollFossil(rng, level, forced) {
	if (!forced && rng.fraction() < .0125) return {
		bone: AMMONITE,
		tier: "rare"
	};
	const chances = fossilTierChances(level);
	const roll = rng.fraction();
	let tier = forced ?? "common";
	let upTo = 0;
	for (let i = FOSSIL_TIERS.length - 1; i >= 0 && !forced; i--) {
		upTo += chances[FOSSIL_TIERS[i]];
		if (roll < upTo) {
			tier = FOSSIL_TIERS[i];
			break;
		}
	}
	const home = levelSpec(level).bed?.home ?? [];
	const pool = skeletonsIn(level).filter((s) => s.tier === tier);
	const weights = pool.map((s) => home.includes(s.id) ? 2 : 1);
	let pick = rng.fraction() * weights.reduce((a, b) => a + b, 0);
	let i = 0;
	while (i < pool.length - 1 && pick >= weights[i]) pick -= weights[i++];
	const s = pool[i];
	return {
		bone: boneId(s.id, 1 + rng.int(s.bones)),
		tier
	};
}
/** The rule for a fossil in the ground. */
function fossilRule(f) {
	if (f.bone === "ammonite") return AMMONITE_RULE;
	const find = findOf(f.bone);
	if (find) return find;
	if (f.deep) return {
		crack: 1,
		weight: MEGALODON_DEEP.weight,
		coins: MEGALODON_DEEP.coins,
		r: MEGALODON_DEEP.r
	};
	return FOSSIL_RULES[f.tier];
}
var tierOfBone = (bone) => bone === "ammonite" ? "rare" : parseBone(bone)?.skeleton.tier ?? null;
/** Has a bed's goal been met by these bones? */
function bedGoalMet(goal, dug) {
	if (goal.megalodon && !dug.some((d) => d.bone.startsWith("megalodon-"))) return false;
	if (dug.length < goal.count) return false;
	if (goal.skeletons && new Set(dug.map((d) => parseBone(d.bone)?.skeleton.id).filter(Boolean)).size < goal.skeletons) return false;
	if (goal.atLeast) {
		const need = FOSSIL_TIERS.indexOf(goal.atLeast);
		if (!dug.some((d) => d.bone !== "ammonite" && FOSSIL_TIERS.indexOf(tierOfBone(d.bone)) >= need)) return false;
	}
	return true;
}
/** The goal as a pupil reads it. */
function bedGoalWords(goal) {
	if (goal.megalodon) return "Bring up the Megalodon bone";
	let s = `Dig up ${goal.count} fossils`;
	if (goal.skeletons) s += ` from ${goal.skeletons} different skeletons`;
	if (goal.atLeast) s += `, one of them ${FOSSIL_RULES[goal.atLeast].name.toLowerCase()} or rarer`;
	return s;
}
var hasBone = (m, bone) => (m[bone]?.count ?? 0) > 0;
/** Bones of a skeleton found. */
var bonesOf = (m, s) => Array.from({ length: s.bones }, (_, i) => boneId(s.id, i + 1)).filter((b) => hasBone(m, b)).length;
/** Bones of a skeleton already fitted on (the Museum's fraction shows these). */
var fittedOf = (m, s) => Array.from({ length: s.bones }, (_, i) => boneId(s.id, i + 1)).filter((b) => m[b]?.fit !== void 0).length;
var museumBones = (m) => ALL_BONES.filter((b) => hasBone(m, b)).length;
var museumSkeletons = (m) => SKELETONS.filter((s) => bonesOf(m, s) === s.bones).length;
var museumHalf = (m) => SKELETONS.some((s) => 2 * bonesOf(m, s) >= s.bones);
/** Bones found but not fitted on yet (they wait in the Museum for their Fit the bone question). */
var waitingBones = (m) => ALL_BONES.filter((b) => hasBone(m, b) && m[b]?.fit === void 0);
var gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
/** "4/8 = 1/2", or just "3/8" when it's already in its simplest form. */
function fractionWords(n, d) {
	const g = gcd(n, d);
	if (n === d) return `${n}/${d} = 1 whole`;
	return g > 1 && n > 0 ? `${n}/${d} = ${n / g}/${d / g}` : `${n}/${d}`;
}
/** Can this bone be swapped (it has SWAP_COST spare copies)? */
var canSwap = (m, bone) => (m[bone]?.count ?? 0) > 2;
/** Bones a swap can give: missing bones of skeletons the pupil has already started. */
var swapChoices = (m) => SKELETONS.filter((s) => bonesOf(m, s) > 0).flatMap((s) => Array.from({ length: s.bones }, (_, i) => boneId(s.id, i + 1))).filter((b) => !hasBone(m, b));
var FIND_TIER_NAMES = {
	uncommon: "Uncommon",
	rare: "Rare",
	epic: "Epic",
	legendary: "Legendary"
};
var RARE_FINDS = [
	{
		id: "moaEgg",
		name: "Moa Egg",
		tier: "uncommon",
		chance: .08,
		oneIn: 12,
		coins: 20,
		crack: .3,
		weight: "medium",
		r: 22,
		minY: 480,
		from: 21,
		about: "A moa egg was as big as a rugby ball."
	},
	{
		id: "footprint",
		name: "Dino Footprint",
		tier: "uncommon",
		chance: .06,
		oneIn: 17,
		coins: 25,
		crack: .3,
		weight: "medium",
		r: 24,
		minY: 480,
		from: 21,
		about: "A footprint in stone, from a dinosaur walking in mud."
	},
	{
		id: "trilobite",
		name: "Trilobite",
		tier: "rare",
		chance: .04,
		oneIn: 25,
		coins: 35,
		crack: .35,
		weight: "light",
		r: 22,
		minY: 500,
		from: 21,
		about: "A sea bug older than the dinosaurs, with 3 parts to its body."
	},
	{
		id: "amberMosquito",
		name: "Amber Mosquito",
		tier: "rare",
		chance: .03,
		oneIn: 33,
		coins: 50,
		crack: .35,
		weight: "light",
		r: 21,
		minY: 500,
		from: 21,
		about: "A tiny insect stuck in tree sap for millions of years."
	},
	{
		id: "raptorClaw",
		name: "Raptor Claw",
		tier: "epic",
		chance: .02,
		oneIn: 50,
		coins: 75,
		crack: .4,
		weight: "medium",
		r: 22,
		minY: 530,
		from: 25,
		about: "A curved killing claw, as long as your finger."
	},
	{
		id: "pteroSkull",
		name: "Pterosaur Skull",
		tier: "epic",
		chance: .015,
		oneIn: 67,
		coins: 120,
		crack: .4,
		weight: "heavy",
		r: 25,
		minY: 530,
		from: 25,
		about: "From a flying reptile with a head bigger than its body."
	},
	{
		id: "crystalFern",
		name: "Crystal Fern",
		tier: "epic",
		chance: .01,
		oneIn: 100,
		coins: 150,
		crack: .45,
		weight: "medium",
		r: 23,
		minY: 530,
		from: 25,
		about: "A fern leaf turned to sparkling crystal."
	},
	{
		id: "lilyWhite",
		name: "Lily White Bone",
		tier: "legendary",
		chance: .005,
		oneIn: 200,
		coins: 250,
		crack: .45,
		weight: "heavy",
		r: 25,
		minY: 560,
		from: 28,
		about: "A bone so pure white it glows in the dark of the dig. Only the luckiest diggers ever see one."
	}
];
var FIND_IDS = RARE_FINDS.map((f) => f.id);
var findOf = (id) => RARE_FINDS.find((f) => f.id === id);
var isFind = (bone) => FIND_IDS.includes(bone);
/** The legendary find. */
var LILY_WHITE = "lilyWhite";
/** Which rare find (if any) a go turns up, from one roll: each find's chance is its real chance, and a find too deep for this bed means none. */
function rareFindFor(roll, level) {
	let upTo = 0;
	for (let i = RARE_FINDS.length - 1; i >= 0; i--) {
		upTo += RARE_FINDS[i].chance;
		if (roll < upTo) return RARE_FINDS[i].from <= level ? RARE_FINDS[i] : null;
	}
	return null;
}
var findKinds = (b) => FIND_IDS.filter((id) => (b[id]?.count ?? 0) > 0).length;
/** Bed goes dug in a bed level (bedGoes[i] is level FIRST_BED + i). */
var goesFrom = (bedGoes, from) => (bedGoes ?? []).reduce((n, g, i) => FIRST_BED + i >= from ? n + g : n, 0);
/** How many of a find a pupil would expect by now, from their bed goes. */
var expectedFinds = (f, bedGoes) => f.chance * goesFrom(bedGoes, f.from);
/** "8% = 8/100 ≈ 1 in 12 goes". */
function chanceWords(f) {
	const pct = f.chance * 100;
	return `${pct}% = ${Number.isInteger(pct) ? `${pct}/100` : `${pct * 10}/1000`} ≈ 1 in ${f.oneIn} goes`;
}
/** A find's tier as a fossil tier (for the ground's glow). */
var FIND_AS_FOSSIL = {
	uncommon: "uncommon",
	rare: "rare",
	epic: "super",
	legendary: "super"
};
//#endregion
//#region shared/diamond/jeweller.ts
/** The top gems, for the Heart Diamond Crown (3 of each). */
var TOP_GEMS = [
	"ruby",
	"fireOpal",
	"starSapphire"
];
/** The 9 everyday gems (not the Heart Diamond), for the Rainbow Necklace (2 of each). */
var NINE_GEMS = GEM_IDS.filter((g) => g !== "heartDiamond");
/** The 16 pieces, in bench order (docs/DIAMOND-JEWELLER-PLAN.md table; costs from the plan, to tune with the simulator). */
var PIECES = [
	{
		id: "quartz-ring",
		name: "Quartz Ring",
		gems: { quartz: 5 },
		coins: 20,
		about: "A clear little ring, bright as a raindrop."
	},
	{
		id: "jade-bangle",
		name: "Jade Bangle",
		gems: { jade: 5 },
		coins: 30,
		about: "A smooth green bangle, cool to touch."
	},
	{
		id: "amethyst-earrings",
		name: "Amethyst Earrings",
		gems: {
			amethyst: 4,
			quartz: 4
		},
		coins: 40,
		about: "Purple drops that swing and sparkle."
	},
	{
		id: "topaz-brooch",
		name: "Topaz Brooch",
		gems: { topaz: 4 },
		coins: 60,
		about: "A golden flower to pin on a jacket."
	},
	{
		id: "emerald-pendant",
		name: "Emerald Pendant",
		gems: {
			emerald: 4,
			jade: 4
		},
		coins: 80,
		about: "A deep green gem on a fine chain."
	},
	{
		id: "sapphire-bracelet",
		name: "Sapphire Bracelet",
		gems: { sapphire: 4 },
		coins: 100,
		about: "A row of blue sapphires, like a little river."
	},
	{
		id: "ruby-ring",
		name: "Ruby Ring",
		gems: {
			ruby: 3,
			amethyst: 3
		},
		coins: 140,
		about: "A red ruby with purple stones round it."
	},
	{
		id: "fire-opal-hairpin",
		name: "Fire Opal Hairpin",
		gems: { fireOpal: 3 },
		coins: 180,
		about: "Flickers orange and red, like a tiny fire."
	},
	{
		id: "star-sapphire-medal",
		name: "Star Sapphire Medal",
		gems: {
			starSapphire: 3,
			topaz: 3
		},
		coins: 220,
		about: "A medal with a star shining inside the stone."
	},
	{
		id: "rainbow-necklace",
		name: "Rainbow Necklace",
		gems: Object.fromEntries(NINE_GEMS.map((g) => [g, 2])),
		coins: 300,
		about: "Two of every gem, all the colours of the mine."
	},
	{
		id: "pounamu-toki",
		name: "Pounamu Toki",
		gems: {
			jade: 10,
			emerald: 3
		},
		coins: 200,
		about: "A greenstone adze pendant, a taonga to treasure."
	},
	{
		id: "monster-charm",
		name: "Monster Charm",
		gems: { sapphire: 3 },
		coins: 250,
		needs: { monsters: 10 },
		about: "A charm for a monster tamer. Needs 10 monsters in your Monster Book."
	},
	{
		id: "amber-fossil-locket",
		name: "Amber Fossil Locket",
		gems: { fireOpal: 3 },
		coins: 250,
		needs: { skeletons: 1 },
		about: "A locket with a tiny fossil in amber. Needs a whole skeleton in your Fossil Museum."
	},
	{
		id: "meteorite-cufflinks",
		name: "Meteorite Cufflinks",
		gems: { starSapphire: 3 },
		coins: 300,
		needs: { starKinds: 4 },
		about: "Made from a fallen star. Needs 4 kinds in your Star Chart."
	},
	{
		id: "rare-gem-tiara",
		name: "Rare Gem Tiara",
		gems: {},
		anyRare: 3,
		coins: 400,
		about: "A tiara set with three rare gems."
	},
	{
		id: "heart-diamond-crown",
		name: "Heart Diamond Crown",
		gems: {
			heartDiamond: 1,
			...Object.fromEntries(TOP_GEMS.map((g) => [g, 3]))
		},
		coins: 600,
		about: "The Heart Diamond, set in a crown fit for a queen or king."
	}
];
var PIECE_IDS = PIECES.map((p) => p.id);
var pieceOf = (id) => PIECES.find((p) => p.id === id);
var pouchCount = (pouch, id) => pouch?.[id] ?? 0;
var pouchRares = (pouch) => RARE_IDS.reduce((n, id) => n + pouchCount(pouch, id), 0);
/** How far a pupil has got with each extra need, for the bench's lines (Star Chart kinds: the Asteroid Mine's own count, space.ts). */
function needsHave(p) {
	return {
		monsters: bookKinds(p.lifetime.monsters ?? {}),
		skeletons: museumSkeletons(p.lifetime.fossils ?? {}),
		starKinds: starChartKinds(p)
	};
}
/** Can this pupil make this piece now? Gems missing come back as `missing` (and rare gems as `rareMissing`). */
function canCraft(p, id) {
	const piece = pieceOf(id);
	if (!piece) return {
		ok: false,
		reason: "unknown"
	};
	if (p.lifetime.jewels?.[id]) return {
		ok: false,
		reason: "made"
	};
	const pouch = p.lifetime.pouch;
	const missing = {};
	for (const [g, n] of Object.entries(piece.gems)) if (pouchCount(pouch, g) < n) missing[g] = n - pouchCount(pouch, g);
	const rareMissing = Math.max(0, (piece.anyRare ?? 0) - pouchRares(pouch));
	if (Object.keys(missing).length || rareMissing) return {
		ok: false,
		reason: "gems",
		missing,
		...rareMissing ? { rareMissing } : {}
	};
	const have = needsHave(p);
	const needs = piece.needs ?? {};
	if ((needs.monsters ?? 0) > have.monsters || (needs.skeletons ?? 0) > have.skeletons || (needs.starKinds ?? 0) > have.starKinds) return {
		ok: false,
		reason: "needs"
	};
	if (p.coins < piece.coins) return {
		ok: false,
		reason: "coins"
	};
	return { ok: true };
}
/** What a Polish! round costs now: nothing the first time, then POLISH_COST. Null: it can't be polished (not made, or already 3 ✨). */
function polishCost(p, id) {
	const j = p.lifetime.jewels?.[id];
	if (!j || j.sparkles >= 3) return null;
	return (j.polishes ?? 0) === 0 ? 0 : 10;
}
/**
* The worn-jewel perk: is Nugget wearing a piece with every sparkle (3 ✨)? Then gems pay JEWEL_PERK_PERCENT more coins.
* Read once when a go starts and kept with it (`Player.goPerks`), so the server's replay pays exactly what the browser
* showed; the coins themselves are worked out with every other gem perk in engine.ts `gemBonusCoins`.
*/
function jewelPerk(p) {
	const worn = p.jewelWorn ? p.lifetime.jewels?.[p.jewelWorn] : void 0;
	return !!worn && worn.sparkles >= 3;
}
var jewelKinds = (c) => PIECE_IDS.filter((id) => c?.[id]).length;
var jewelSparkled = (c) => PIECE_IDS.filter((id) => (c?.[id]?.sparkles ?? 0) >= 3).length;
//#endregion
//#region shared/diamond/pets.ts
/**
* Dig Pets (docs/DIAMOND-PET-PLAN.md): once a pupil has passed level 5 a Pet Egg appears, and they hatch one of four
* New Zealand pets that rides on the claw. The pet grows from pet XP (goes and the daily Treat Time) through 5 levels,
* and each level adds a small power. Every number and rule about pets lives here, so the engine, the server, the screens
* and How to play all read the same ones.
*
* Powers never skip a maths question and never make digging harder. They are worked out once, in `levelStart`, from the
* pet saved then (`Player.goPerks`), so the browser and the server's replay agree. A pupil with no pet plays exactly as
* before.
*/
var PETS = [
	{
		id: "kiwi",
		name: "Kiwi",
		about: "A brown kiwi with a long beak, great at sniffing out treasure in the dark.",
		colours: ["#8a5a32", "#e0b070"]
	},
	{
		id: "tuatara",
		name: "Tuatara",
		about: "A spiky tuatara. Tuatara have lived in Aotearoa since the time of the dinosaurs.",
		colours: ["#6f8a4a", "#c9d98a"]
	},
	{
		id: "weta",
		name: "Wētā",
		about: "A giant wētā, one of the heaviest insects in the world.",
		colours: ["#7a3d22", "#d99a5a"]
	},
	{
		id: "penguin",
		name: "Little Blue Penguin",
		about: "A kororā, the smallest penguin in the world. It swims and digs burrows.",
		colours: ["#3f6fa8", "#f4f4f4"]
	}
];
var PET_IDS = PETS.map((p) => p.id);
var petOf = (id) => PETS.find((p) => p.id === id);
/** Pet XP needed for each level (index 0 is level 1): about 2, 4, 8 and 14 school days of play and treats. */
var PET_LEVEL_XP = [
	0,
	100,
	250,
	500,
	900
];
var MAX_PET_LEVEL = PET_LEVEL_XP.length;
/** Pet XP from a go: a passed go, and any other go. */
var GO_XP = {
	passed: 10,
	other: 3
};
/** Pet XP for each Treat Time answer. */
var TREAT_XP = {
	right: 10,
	wrong: 2
};
/** A pet's level (1 to 5) from its XP. */
function petLevel(xp) {
	let level = 1;
	for (let i = 1; i < PET_LEVEL_XP.length; i++) if (xp >= PET_LEVEL_XP[i]) level = i + 1;
	return level;
}
/** XP still to go to the next level (null at the top level). */
var xpToNext = (xp) => {
	const level = petLevel(xp);
	return level >= MAX_PET_LEVEL ? null : PET_LEVEL_XP[level] - xp;
};
/** The powers of a pet at `level` (0: no pet, no powers). */
function petPowers(level) {
	return {
		sniff: level >= 2 ? 2 : level >= 1 ? 1 : 0,
		rareSniff: level >= 4,
		extraSeconds: level >= 3 ? 3 : 0,
		gemBonusPercent: level >= 5 ? 10 : 0,
		golden: level >= 5
	};
}
/** Each power, for How to play and the Pet page. */
var POWER_LINES = [
	{
		level: 1,
		name: "Sniff",
		text: `At the start of a go, one buried treasure glows for 3 seconds.`
	},
	{
		level: 2,
		name: "Big Sniff",
		text: "Sniff shows 2 treasures."
	},
	{
		level: 3,
		name: "Dig Buddy",
		text: `3 more seconds every go.`
	},
	{
		level: 4,
		name: "Rare Nose",
		text: "Sniff also shows the rare gem, rare monster or rare find, if one is buried."
	},
	{
		level: 5,
		name: "Lucky Paw",
		text: `10% more coins on gems, and a golden look.`
	}
];
/** The pet that rides on the claw: the chosen one if it has hatched, else the first hatched. Null: no pet yet. */
function activePet(p) {
	const pets = p.lifetime.pets ?? {};
	const kind = p.petActive && pets[p.petActive] ? p.petActive : PET_IDS.find((k) => pets[k]);
	if (!kind) return null;
	const page = pets[kind];
	return {
		kind,
		page,
		level: petLevel(page.xp)
	};
}
/** Hatched pets, in hatch-picker order. */
var petsOf = (p) => PET_IDS.filter((k) => p.lifetime.pets?.[k]);
/** The best level of any hatched pet (0: none). */
var bestPetLevel = (p) => Math.max(0, ...petsOf(p).map((k) => petLevel(p.lifetime.pets[k].xp)));
/** Eggs earned so far: the first for passing level 5, a second once a pet reaches level 5. */
function eggsEarned(p) {
	if (Math.max(p.lifetime.bestLevel, p.deepest) < 5) return 0;
	return bestPetLevel(p) >= 5 ? 2 : 1;
}
/** Eggs waiting to hatch. */
var eggsWaiting = (p) => Math.max(0, Math.min(2, eggsEarned(p)) - petsOf(p).length);
/** Can Treat Time start today (a pet to feed, and not done yet today)? */
var treatOpen = (p, today) => activePet(p) !== null && p.treatDate !== today;
var dayNumber = (d) => Math.floor(Date.parse(`${d}T00:00:00Z`) / 864e5);
/** How the pet looks on the menu: happy if played in the last day, sleepy after 2 days, napping after NAP_DAYS. */
function petMood(p, today) {
	const pet = activePet(p);
	if (!pet) return "happy";
	const last = [
		p.petXpDay?.date,
		p.treatDate,
		pet.page.hatched
	].filter((d) => !!d).sort().pop();
	const days = dayNumber(today) - dayNumber(last);
	return days >= 3 ? "napping" : days >= 2 ? "sleepy" : "happy";
}
/** What one buried thing is worth, for choosing what Sniff shows. */
function worth(t) {
	if (t.kind === "gem" && t.gem) return t.value ?? gemOf(t.gem).value;
	if (t.kind === "fossil" && t.fossil) return fossilRule(t.fossil).coins;
	if (t.kind === "monster" && t.monster) return monsterCoins(t.monster);
	if (t.kind === "space" && t.space) return spaceRule(t.space).coins;
	return 0;
}
/** The rare gem, special monster (giant, ultra or shiny), Rare Bone Book find or Shooting Star: Rare Nose shows these too. */
var isSpecial = (t) => t.kind === "gem" && isRare(t.gem) || t.kind === "monster" && !!t.monster && (t.monster.tier === "giant" || t.monster.tier === "ultra" || t.monster.shiny) || t.kind === "fossil" && !!t.fossil?.find || t.kind === "space" && t.space?.id === "shootingStar";
/**
* The buried things the pet sniffs out at the start of a go (their ids): the most valuable ordinary treasures, then
* any special one at Rare Nose. Only reads the field (no random numbers), so the field is the same with or without a pet.
*/
function sniffTargets(things, level) {
	const powers = petPowers(level);
	if (!powers.sniff) return [];
	const ordinary = things.filter((t) => (t.kind === "gem" || t.kind === "fossil" || t.kind === "monster" || t.kind === "space") && !isSpecial(t) && t.gem !== "heartDiamond" && !t.space?.deep && worth(t) > 0).sort((a, b) => worth(b) - worth(a) || a.id - b.id).slice(0, powers.sniff).map((t) => t.id);
	const special = powers.rareSniff ? things.filter(isSpecial).map((t) => t.id) : [];
	return [...ordinary, ...special];
}
//#endregion
//#region shared/diamond/bosses.ts
/**
* Burrow Boss (docs/DIAMOND-BOSS-PLAN.md): a boss at the bottom of each part of Diamond Drop (Grumble the Giant Mole,
* Queen Wriggla, Old Bonejaw, the Meteor Mole King), fought in its own 90-second level (ids 101 to 104). The boss tunnels
* side to side, three weak spots glow on it, and every few seconds it kicks a rock up into the field. A claw on a weak
* spot is a Strike!: a question from the pupil's own ladder (the same maker as Hold on!). Right: a hit, and the spot
* cracks and glows somewhere else. Wrong: the boss shrugs and the spot moves. After 12 questions a weak-spot hit counts
* on its own.
*
* Everything here is worked out from the fight's seed and the tick with + − × ÷ and the fixed angle table only, so the
* server's replay puts the boss, its spots and its rocks exactly where the pupil saw them. The numbers for each boss
* live in config.ts (`BOSSES`); the field is made in field.ts and the fight runs in engine.ts like any level.
*/
/** Where a patrolling boss is at a tick. */
function patrolAt(p, tick) {
	const span = p.xMax - p.xMin;
	if (span <= 0) return {
		x: p.xMin,
		y: p.y
	};
	const q = (p.phase + tick * p.speed) % (2 * span);
	return {
		x: q < span ? p.xMin + q : p.xMax - (q - span),
		y: p.y
	};
}
/** Which way the boss is heading at a tick (for the screen: it faces that way). */
var patrolDir = (p, tick) => (p.phase + tick * p.speed) % (2 * (p.xMax - p.xMin)) < p.xMax - p.xMin ? 1 : -1;
/** Where weak spots can glow: degrees round the boss from straight up (minus is to the left). */
var ANCHORS = [
	-80,
	-55,
	-30,
	-8,
	14,
	36,
	60,
	84
];
/** Where an anchor sits from the boss's middle: just outside its body, so the claw touches the spot before the body. */
function anchorAt(b, anchor) {
	const deg = ANCHORS[anchor];
	const a = deg < 0 ? -deg : deg;
	const out = b.r + b.spot * .35;
	return {
		dx: (deg < 0 ? -1 : 1) * out * SIN[a],
		dy: -out * SIN[90 - a]
	};
}
/** Where a weak spot is at a tick. */
function spotAt(s, tick) {
	const p = patrolAt(s.patrol, tick);
	return {
		x: p.x + s.dx,
		y: p.y + s.dy
	};
}
/** Where a kicked rock is at a tick (its landing spot once it has landed; the boss's back before it's kicked). */
function kickAt(k, tick) {
	const since = tick - k.at;
	if (since >= 18) return {
		x: k.x,
		y: k.y
	};
	if (since <= 0) return {
		x: k.fx,
		y: k.fy
	};
	const f = since / 18;
	const lift = 120 * f * (1 - f) * 4;
	return {
		x: k.fx + (k.x - k.fx) * f,
		y: k.fy + (k.y - k.fy) * f - lift
	};
}
/** A new anchor for a spot that was struck: not one another spot is on, and not where it was (from the fight's seed). */
function nextAnchor(rng, taken, from) {
	const free = ANCHORS.map((_, i) => i).filter((i) => i !== from && !taken.includes(i));
	return free[rng.int(free.length)];
}
/** The fight level of a boss. */
var bossLevel = (id) => 101 + BOSS_IDS.indexOf(id);
/** Speed Strike: a win this fast. */
var isSpeedStrike = (best, seconds = BOSSES[0].seconds) => best !== void 0 && best > 0 && best <= seconds - 30;
/** Bosses beaten at least once. */
var bossesBeaten = (hall) => BOSS_IDS.filter((id) => (hall?.[id]?.wins ?? 0) > 0).length;
/** Coins a fight pays before the share for a win that doesn't count: the chest for a win, else the chest's share for the hits landed. */
var fightCoins = (b, hits) => hits >= b.health ? b.chest : Math.floor(b.chest * hits / b.health);
//#endregion
//#region shared/diamond/progress.ts
/**
* A pupil's Diamond Drop progress, as pure functions (docs/DIAMOND-PLAN.md, sections 3.4 and 6): which levels they may
* start today (one new level a day, by the New Zealand date), adding up a level's stars, coins and Gem Book entries,
* boosts, and what New Season clears and keeps. The server runs exactly these before saving.
*/
/** The New Zealand date ('YYYY-MM-DD') of a moment. Days roll over at New Zealand midnight. */
function nzDate(now) {
	const parts = new Intl.DateTimeFormat("en-NZ", {
		timeZone: "Pacific/Auckland",
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).formatToParts(now);
	const part = (type) => parts.find((x) => x.type === type).value;
	return `${part("year")}-${part("month")}-${part("day")}`;
}
/** The Monster Dig opens for good once a pupil has caught the Heart Diamond, in any season (James, 25 Nov 2026). */
var digOpen = (p) => p.lifetime.found > 0;
var freshCaves = () => ({
	deepest: 0,
	newDate: null,
	stars: Array(CAVERNS.length).fill(0)
});
/** New levels already passed today, given the date and count kept in the save (a missing count is one). */
var passedToday = (date, count, today) => date === today ? count ?? 1 : 0;
var cavesOf = (p) => p.caves ?? freshCaves();
/** One-new-a-day for a section starting at level `first` with `size` levels. */
function sectionOpen(c, first, size, now, unlimited, double) {
	const replays = Array.from({ length: c.deepest }, (_, i) => first + i);
	const next = c.deepest < size ? first + c.deepest : null;
	return {
		replays,
		next,
		nextOpen: next !== null && (unlimited || passedToday(c.newDate, c.newCount, nzDate(now)) < turnsToday(1, double))
	};
}
/** Which caverns a pupil may start now (as level numbers 11 to 20), by the same one-new-a-day rule as the levels. */
function cavernsOpen(p, now, unlimited = false, double = false) {
	if (!digOpen(p)) return {
		replays: [],
		next: null,
		nextOpen: false
	};
	return sectionOpen(cavesOf(p), FIRST_CAVERN, CAVERNS.length, now, unlimited, double);
}
/** The Fossil Dig opens for good once a pupil has passed the last cavern (The Monster Heart), in any season (James, 4 Dec 2026). */
var fossilOpen = (p) => Math.max(p.lifetime.caveBest ?? 0, p.caves?.deepest ?? 0) >= CAVERNS.length;
var freshBeds = () => ({
	deepest: 0,
	newDate: null,
	stars: Array(BEDS.length).fill(0)
});
var bedsOf = (p) => p.beds ?? freshBeds();
/** The Asteroid Mine opens for good once a pupil has passed the last fossil bed (The Bone Heart), in any season (James, 17 Dec 2026). */
var asteroidOpen = (p) => Math.max(p.lifetime.bedBest ?? 0, p.beds?.deepest ?? 0) >= BEDS.length;
var freshRocks = () => ({
	deepest: 0,
	newDate: null,
	stars: Array(ASTEROIDS.length).fill(0)
});
var rocksOf = (p) => p.rocks ?? freshRocks();
/**
* Burrow Boss (docs/DIAMOND-BOSS-PLAN.md): each boss's fight opens for good once its part's last level was ever passed
* (in any season): Grumble after the Heart Diamond (level 10), Queen Wriggla after cavern 20, Old Bonejaw after bed 30,
* the Meteor Mole King after asteroid 40. Fights are never limited: rematches any time.
*/
function bossOpen(p, id) {
	const after = bossSpec(id).after;
	if (after === LAST_LEVEL) return digOpen(p) || p.lifetime.bestLevel >= LAST_LEVEL;
	if (after === LAST_CAVERN_LEVEL) return fossilOpen(p);
	if (after === LAST_BED_LEVEL) return asteroidOpen(p);
	return Math.max(p.lifetime.rockBest ?? 0, p.rocks?.deepest ?? 0) >= ASTEROIDS.length;
}
var LAST_CAVERN_LEVEL = LAST_LEVEL + CAVERNS.length;
var LAST_BED_LEVEL = LAST_CAVERN_LEVEL + BEDS.length;
/** The bosses whose fights are open to this pupil. */
var bossesOpen = (p) => BOSS_IDS.filter((id) => bossOpen(p, id));
var bossAt = (level) => levelSpec(level).boss.id;
/** Which asteroid levels a pupil may start now (as level numbers 31 to 40), one new a day like the levels. */
function asteroidsOpen(p, now, unlimited = false, double = false) {
	if (!asteroidOpen(p)) return {
		replays: [],
		next: null,
		nextOpen: false
	};
	return sectionOpen(rocksOf(p), FIRST_ASTEROID, ASTEROIDS.length, now, unlimited, double);
}
/** Which fossil beds a pupil may start now (as level numbers 21 to 30), one new a day like the levels. */
function bedsOpen(p, now, unlimited = false, double = false) {
	if (!fossilOpen(p)) return {
		replays: [],
		next: null,
		nextOpen: false
	};
	return sectionOpen(bedsOf(p), FIRST_BED, BEDS.length, now, unlimited, double);
}
/**
* Which levels a pupil may start now. Passed levels are always open. The next one is open unless a new level was
* already passed today (New Zealand date): then it opens tomorrow. Tries at today's level are unlimited.
* On an unlimited day (the teacher's switch) the next new level is always open.
*/
function levelsOpen(p, now, unlimited = false, double = false) {
	const replays = Array.from({ length: p.deepest }, (_, i) => i + 1);
	const next = p.deepest < LAST_LEVEL ? p.deepest + 1 : null;
	return {
		replays,
		next,
		nextOpen: next !== null && (unlimited || passedToday(p.newLevelDate, p.newLevelCount, nzDate(now)) < turnsToday(1, double))
	};
}
function canStart(p, level, now, unlimited = false, double = false) {
	if (isBoss(level)) return bossOpen(p, bossAt(level));
	if (!Number.isInteger(level) || level < 1 || level > LAST_DEPTH) return false;
	if (isAsteroid(level)) {
		if (!asteroidOpen(p)) return false;
		if (level < FIRST_ASTEROID + rocksOf(p).deepest) return true;
		const open = asteroidsOpen(p, now, unlimited, double);
		return level === open.next && open.nextOpen;
	}
	if (isBed(level)) {
		if (!fossilOpen(p)) return false;
		if (level < FIRST_BED + bedsOf(p).deepest) return true;
		const open = bedsOpen(p, now, unlimited, double);
		return level === open.next && open.nextOpen;
	}
	if (isCavern(level)) {
		if (!digOpen(p)) return false;
		if (level < FIRST_CAVERN + cavesOf(p).deepest) return true;
		const open = cavernsOpen(p, now, unlimited, double);
		return level === open.next && open.nextOpen;
	}
	if (level <= p.deepest) return true;
	const open = levelsOpen(p, now, unlimited, double);
	return level === open.next && open.nextOpen;
}
function boostPrice(id, level) {
	const b = BOOSTS.find((x) => x.id === id);
	return b.base + b.perLevel * priceLevel(level);
}
/** Achievement measures (counts_fn in Stage 4). */
function measures(p) {
	const rare = p.lifetime.rare ?? {};
	const hall = p.lifetime.bosses ?? {};
	const beaten = (id) => (hall[id]?.wins ?? 0) > 0 ? 1 : 0;
	const book = p.lifetime.monsters ?? {};
	const museum = p.lifetime.fossils ?? {};
	return {
		diamond_boss_kinds: bossesBeaten(hall),
		diamond_boss_mole: beaten("grumble"),
		diamond_boss_worm: beaten("wriggla"),
		diamond_boss_dragon: beaten("bonejaw"),
		diamond_boss_king: beaten("moleKing"),
		diamond_boss_speed: BOSS_IDS.filter((id) => isSpeedStrike(hall[id]?.best)).length,
		diamond_space_kinds: starChartKinds(p),
		diamond_space_shooting: p.lifetime.shootingStars ?? 0,
		diamond_space_heart: p.lifetime.space?.["starHeart"]?.count ?? 0,
		diamond_space_dodger: p.lifetime.dodges ?? 0,
		diamond_space_stars: p.lifetime.rockStars ?? 0,
		diamond_jewel_kinds: jewelKinds(p.lifetime.jewels),
		diamond_jewel_sparkle: jewelSparkled(p.lifetime.jewels),
		diamond_jewel_crown: p.lifetime.jewels?.["heart-diamond-crown"] ? 1 : 0,
		diamond_pet_count: petsOf(p).length,
		diamond_pet_level: bestPetLevel(p),
		diamond_pet_treats: p.lifetime.treatDays ?? 0,
		diamond_fossil_bones: museumBones(museum),
		diamond_fossil_skeletons: museumSkeletons(museum),
		diamond_fossil_half: museumHalf(museum) ? 1 : 0,
		diamond_fossil_ammonite: p.lifetime.ammonites ?? 0,
		diamond_find_kinds: findKinds(p.lifetime.finds ?? {}),
		diamond_find_lily: p.lifetime.finds?.["lilyWhite"]?.count ?? 0,
		diamond_fossil_megalodon: Object.keys(museum).some((b) => b.startsWith("megalodon-") && (museum[b]?.count ?? 0) > 0) ? 1 : 0,
		diamond_monster_kinds: bookKinds(book),
		diamond_monster_total: bookTotal(book),
		diamond_monster_shiny: bookShinies(book),
		diamond_monster_giant: bookHas(book, "giant") ? 1 : 0,
		diamond_monster_ultra: bookHas(book, "ultra") ? 1 : 0,
		diamond_rare_kinds: RARE_IDS.filter((id) => rare[id]).length,
		diamond_rare_total: RARE_IDS.reduce((n, id) => n + (rare[id]?.count ?? 0), 0),
		diamond_phoenix: rare.phoenixGem?.count ?? 0,
		diamond_gems: p.lifetime.gems,
		diamond_grips: p.lifetime.grips,
		diamond_level: p.lifetime.bestLevel,
		diamond_kinds: p.lifetime.kinds.filter((k) => k !== "heartDiamond" && GEMS.some((g) => g.id === k)).length,
		diamond_found: p.lifetime.found,
		diamond_stars: p.lifetime.bestStars
	};
}
/** The hub achievements a change of progress has just earned (for the level end's celebration). */
function newAchievements(before, after) {
	const was = measures(before);
	const now = measures(after);
	return ACHIEVEMENTS.filter((a) => was[a.measure] < a.goal && now[a.measure] >= a.goal);
}
//#endregion
export { FIND_AS_FOSSIL as $, STAR_HEART_DEEP as $t, activePet as A, SHINY_CHANCE as At, xpToNext as B, rollMonster as Bt, spotAt as C, parseBone as Ct, PET_LEVEL_XP as D, waitingBones as Dt, PETS as E, swapChoices as Et, petOf as F, bookShinies as Ft, needsHave as G, PULL as Gt, canCraft as H, HEART_RING as Ht, petPowers as I, digTierOf as It, pouchRares as J, SPACE_FINDS as Jt, polishCost as K, SHOOTING_STAR as Kt, petsOf as L, goalMet as Lt, eggsWaiting as M, TIER_RULES as Mt, petLevel as N, ULTRA_WRIGGLES as Nt, POWER_LINES as O, DIG_MONSTERS as Ot, petMood as P, bookKinds as Pt, BONE_COUNT as Q, STAR_HEART as Qt, sniffTargets as R, goalWords as Rt, patrolDir as S, museumSkeletons as St, MAX_PET_LEVEL as T, rollFossil as Tt, jewelKinds as U, KNOCK as Ut, PIECES as V, tierOf as Vt, jewelPerk as W, ORBIT as Wt, AMMONITE as X, SPACE_MIN_Y as Xt, ALL_BONES as Y, SPACE_IDS as Yt, AMMONITE_CHANCE as Z, SPACE_RULES as Zt, bossesBeaten as _, fossilRule as _t, bossOpen as a, spaceGoalMet as an, MEGALODON_DEEP as at, nextAnchor as b, isFind as bt, cavernsOpen as c, spaceOf as cn, bedGoalMet as ct, levelsOpen as d, SIN as dn, canSwap as dt, STAR_HEART_WOBBLES as en, FIND_IDS as et, newAchievements as f, chanceWords as ft, bossLevel as g, fittedOf as gt, anchorAt as h, findOf as ht, boostPrice as i, showerNow as in, MEGALODON_CRACKS as it, eggsEarned as j, SHINY_WRIGGLE as jt, TREAT_XP as k, DIG_PAGES as kt, digOpen as l, spaceRule as ln, bedGoalWords as lt, ANCHORS as m, findKinds as mt, asteroidsOpen as n, moveAt as nn, FOSSIL_MIN_Y as nt, bossesOpen as o, spaceGoalWords as on, RARE_FINDS as ot, nzDate as p, expectedFinds as pt, pouchCount as q, SHOOTING_STAR_CHANCE as qt, bedsOpen as r, rollSpace as rn, LILY_WHITE as rt, canStart as s, spaceName as sn, SKELETONS as st, asteroidOpen as t, chartKinds as tn, FIND_TIER_NAMES as tt, fossilOpen as u, COS as un, boneId as ut, fightCoins as v, fractionWords as vt, GO_XP as w, rareFindFor as wt, patrolAt as x, museumBones as xt, kickAt as y, goesFrom as yt, treatOpen as z, monsterCoins as zt };

import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { Au as ARMOUR_HP, Bu as PHYS, Du as RIVALS, Eu as LEAGUES, Fu as CORE_DAMAGE, Hu as TIER_BOLTS, Iu as GENTLE_CPU, Lu as GENTLE_DAMAGE, Mu as BTN, Nu as CHAMPION_BOLTS, Ou as fightRival$1, Pu as CHARGER_GAIN, Ru as HITSTOP, Vu as START_X, ju as BOLTS, ku as rivalByN, zu as KNOCKDOWN } from "./registry-CrLE76EO.js";
import { t as sharedAudio } from "./audio-ZrG5zczU.js";
import { t as askGameFunction } from "./gameFunction-CDIvCaCG.js";
import { a as turnsToday } from "./unlimited-D6gB6xjU.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak, o as useReadAloud } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { t as MusicButton } from "./GameMusic-D725CURl.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { a as KeyBadge, l as useSeenKinds, m as PointingHand, o as useGameKeys, u as FirstTimeTip } from "./kit-Bej5Vtz7.js";
//#region shared/brawl/garage.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Bolt Brawlers' Garage: the parts that build the pupil's robot (docs/BRAWL-PLAN.md section 3) and the pure buy / sell / fit
* rules. The server works the purchases out; the preview uses the same functions. Built like Falcon Flight's gear.ts.
*
* The saved shape (contract): gear = { armour 1..4, core 1..3, charger 1..3, uppercut: boolean, spin: boolean, paints: string[]
* (owned paint ids, 'orange' always), tops: string[] (owned head tops), paint: id, top: id | null }. The Spark Ball is always
* owned. Selling gives floor(price / 2) of the top level owned (free levels sell for nothing; the Spark Ball can't be sold); a
* paint or top that is sold comes off the robot. Fitting a paint or top is free.
*
* Exports (keep stable):
*   Loadout, START_LOADOUT, FULL_LOADOUT, GearState, emptyGear(), fixGear(g), loadoutFrom(gear) -> Loadout
*   PartKind, Part, PartId, PARTS, PAINTS, TOPS, DEFAULT_PAINT, partById(id), levelOf(gear, id), nextLevel(gear, id),
*   priceOf(gear, id) -> bolts | null, sellValue(gear, id) -> bolts | null
*   Garage ({ bolts, gear }), GarageRefusal, buyPart(g, id), sellPart(g, id), fitLook(g, { paint?, top? })
*   specialsOwned(gear) -> 1..3 (the Spark Ball counts)
*   RIVAL_PAINTS, rivalPaintId(n), paintColour(id)   Champion mode: a rival's colour, unlocked (free) by its first Champion win
*/
var DEFAULT_PAINT = "orange";
/** The 8 paint jobs (80 bolts each); orange is the robot's own colour, always owned. */
var PAINTS = [
	{
		id: "teal",
		name: "Teal",
		colour: "#1fb5a8"
	},
	{
		id: "red",
		name: "Racing red",
		colour: "#e0372d"
	},
	{
		id: "blue",
		name: "Electric blue",
		colour: "#2f7de1"
	},
	{
		id: "green",
		name: "Lime green",
		colour: "#62c434"
	},
	{
		id: "purple",
		name: "Purple",
		colour: "#8e44ad"
	},
	{
		id: "pink",
		name: "Hot pink",
		colour: "#ff5ab0"
	},
	{
		id: "gold",
		name: "Gold",
		colour: "#f1c40f"
	},
	{
		id: "chrome",
		name: "Chrome",
		colour: "#c9d1d9"
	}
];
var ORANGE = {
	id: DEFAULT_PAINT,
	name: "Orange",
	colour: "#ff8a1f"
};
/** Rival paints ('rival-1'..'rival-12'): each rival's own colour, unlocked by beating its Champion rematch. Never bought or sold. */
var RIVAL_PAINT_NAMES = [
	"Rusty Red",
	"Clank Grey",
	"Sprocket Green",
	"Boiler Red",
	"Zappa Yellow",
	"Widget Teal",
	"Mag-Lev Steel",
	"Volt Purple",
	"Hydra Green",
	"Toaster Orange",
	"Chrome Silver",
	"Mega Bolt Navy"
];
var rivalPaintId = (n) => `rival-${n}`;
var RIVAL_PAINTS = RIVALS.map((r, i) => ({
	id: rivalPaintId(r.n),
	name: RIVAL_PAINT_NAMES[i] ?? r.name,
	colour: r.look.colour,
	rival: r.n
}));
/** Any paint's colour (orange for an unknown id). */
var paintColour = (id) => (id === "orange" ? ORANGE : PAINTS.find((p) => p.id === id) ?? RIVAL_PAINTS.find((p) => p.id === id) ?? ORANGE).colour;
/** The 6 head tops (120 bolts each). */
var TOPS = [
	{
		id: "antenna",
		name: "Antenna"
	},
	{
		id: "mohawk",
		name: "Mohawk"
	},
	{
		id: "cap",
		name: "Cap"
	},
	{
		id: "crown",
		name: "Crown"
	},
	{
		id: "horns",
		name: "Horns"
	},
	{
		id: "propeller",
		name: "Propeller"
	}
];
/** The Garage (plan section 3). */
var PARTS = [
	{
		id: "spark",
		name: "Spark Ball",
		kind: "special",
		prices: [0],
		what: "Special: throw a ball of sparks."
	},
	{
		id: "uppercut",
		name: "Rocket Uppercut",
		kind: "special",
		prices: [250],
		what: "↑ + Special: a rising hit that beats jump-ins."
	},
	{
		id: "spin",
		name: "Spin Kick",
		kind: "special",
		prices: [400],
		what: "↓ + Special: a spinning kick that hits again and again as it moves forward."
	},
	{
		id: "armour",
		name: "Armour plating",
		kind: "armour",
		prices: [
			0,
			150,
			400,
			800
		],
		what: "More power: 100, 115, 130, then 150."
	},
	{
		id: "core",
		name: "Power core",
		kind: "core",
		prices: [
			0,
			300,
			700
		],
		what: "Harder hits: ×1, ×1.1, then ×1.2 damage."
	},
	{
		id: "charger",
		name: "Super charger",
		kind: "charger",
		prices: [
			0,
			250,
			600
		],
		what: "The Super bar fills faster: ×1, ×1.25, then ×1.5."
	},
	...PAINTS.map((p) => ({
		id: `paint-${p.id}`,
		name: `${p.name} paint`,
		kind: "paint",
		prices: [80],
		what: "A new paint job. Looks only.",
		colour: p.colour
	})),
	...TOPS.map((t) => ({
		id: `top-${t.id}`,
		name: t.name,
		kind: "top",
		prices: [120],
		what: "A new head top. Looks only."
	}))
];
var partById = (id) => PARTS.find((p) => p.id === id);
var emptyGear = () => ({
	armour: 1,
	core: 1,
	charger: 1,
	uppercut: false,
	spin: false,
	paints: [DEFAULT_PAINT],
	tops: [],
	paint: DEFAULT_PAINT,
	top: null
});
/** A saved gear with every field and sane levels. */
function fixGear(g) {
	const e = emptyGear();
	if (!g) return e;
	const level = (v, max) => typeof v === "number" && Number.isInteger(v) ? Math.max(1, Math.min(max, v)) : 1;
	const paints = Array.isArray(g.paints) ? g.paints.filter((p) => typeof p === "string") : [];
	if (!paints.includes("orange")) paints.unshift(DEFAULT_PAINT);
	const tops = Array.isArray(g.tops) ? g.tops.filter((t) => typeof t === "string") : [];
	return {
		armour: level(g.armour, 4),
		core: level(g.core, 3),
		charger: level(g.charger, 3),
		uppercut: g.uppercut === true,
		spin: g.spin === true,
		paints,
		tops,
		paint: typeof g.paint === "string" && paints.includes(g.paint) ? g.paint : DEFAULT_PAINT,
		top: typeof g.top === "string" && tops.includes(g.top) ? g.top : null
	};
}
/** The fight's loadout from the saved gear. */
function loadoutFrom(raw) {
	const g = fixGear(raw);
	return {
		armour: g.armour,
		core: g.core,
		charger: g.charger,
		specials: {
			uppercut: g.uppercut,
			spin: g.spin
		},
		paint: g.paint,
		top: g.top
	};
}
/** Specials owned (the Spark Ball always counts): the "Full Toolkit" count. */
var specialsOwned = (gear) => 1 + (gear.uppercut ? 1 : 0) + (gear.spin ? 1 : 0);
/** The level a part is at now (one-level parts: 1 owned, 0 not). */
function levelOf(gear, id) {
	const part = partById(id);
	if (!part) return 0;
	switch (part.kind) {
		case "armour": return gear.armour;
		case "core": return gear.core;
		case "charger": return gear.charger;
		case "special": return id === "spark" ? 1 : (id === "uppercut" ? gear.uppercut : gear.spin) ? 1 : 0;
		case "paint": return gear.paints.includes(id.slice(6)) ? 1 : 0;
		case "top": return gear.tops.includes(id.slice(4)) ? 1 : 0;
	}
}
/** The level a purchase would bring (null: already at its top). */
function nextLevel(gear, id) {
	const part = partById(id);
	if (!part) return null;
	const now = levelOf(gear, id);
	return now < part.prices.length ? now + 1 : null;
}
/** The bolts the next level costs (null: nothing left to buy there). */
function priceOf(gear, id) {
	const part = partById(id);
	const next = nextLevel(gear, id);
	return part && next !== null ? part.prices[next - 1] : null;
}
/** What selling gives back: half the price of the top level owned (null: nothing to sell, or a free level). */
function sellValue(gear, id) {
	const part = partById(id);
	if (!part) return null;
	const now = levelOf(gear, id);
	if (now <= 0 || part.prices[now - 1] === 0) return null;
	return Math.floor(part.prices[now - 1] / 2);
}
//#endregion
//#region shared/brawl/collection.ts
/**
* What a pupil has done in Bolt Brawlers (docs/plans/brawl/CONTRACT.md "Garage"): rival records and medals, the bolts to spend,
* the robot's parts, and which rivals are open (one new rival a day). The server works everything out from replayed fights; the
* preview uses the same functions. Built like Falcon Flight's collection.ts.
*
* The saved progress JSON is read by the database's achievement counts, so these field names are fixed:
*   rivals."1".."12".{ wins, losses, medal, bestHp (best power left % in a win), firstWinDay (NZ day, or null) }, bolts (to spend),
*   boltsTotal (every bolt banked), wins (fights won), supersLanded, flawless (rounds won without losing power), bestCombo,
*   champions (champions beaten: Boiler Bob, Volt Queen, Mega Bolt), guideDone, gear { armour, core, charger, uppercut, spin,
*   paints, tops, paint, top }, boltsBanked { day, n }; Champion mode (docs/plans/brawl-champion/PLAN.md): champ."1".."12".{ wins,
*   medal, firstWinDay }, champWins (Champion rematches won, all goes), champYard / champCity / champTower (that league's rivals
*   with a Champion win, 0 to 4), paintsRival (rival paint ids unlocked, 'rival-1'..'rival-12'). Also kept: fights (every fight saved) and ask (the Garage question in play:
*   see server.ts).
*
* Exports (keep stable):
*   Progress, RivalRecord, FightSummary, Unlocks, Ask
*   emptyProgress(), readProgress(raw), publicProgress(p), rivalRecord(p, id), rivalsBeaten(p), golds(p), championsBeaten(p)
*   rivalOpen(p, n, today, unlimited?, double?), opensTomorrow(p, today, unlimited?, double?), boltsLeftToday(p, today)
*   addFight(p, fight, today, unlimited?, double?) -> { progress, unlocks }
*   buyItem(p, id), sellItem(p, id), fitItem(p, { paint?, top? }) -> Progress | GarageRefusal   (garage.ts does the sums)
*   nextStep(p, today, unlimited?, double?) -> string
*   ChampRecord, championOpen(p) (Mega Bolt beaten), champRecord(p, id), champsBeaten(p), champOpen(p, n, today, unlimited?, double?),
*   champOpensTomorrow(p, today, unlimited?, double?)   (a FightSummary with `champion: true` is added as a Champion rematch)
*/
var emptyProgress = () => ({
	rivals: {},
	bolts: 0,
	boltsTotal: 0,
	wins: 0,
	supersLanded: 0,
	flawless: 0,
	bestCombo: 0,
	champions: 0,
	guideDone: false,
	fights: 0,
	gear: emptyGear(),
	boltsBanked: {
		day: "",
		n: 0
	},
	champ: {},
	champWins: 0,
	champYard: 0,
	champCity: 0,
	champTower: 0,
	paintsRival: []
});
/** A saved progress with every field the game now has. */
function readProgress(raw) {
	const e = emptyProgress();
	if (!raw) return e;
	const paintsRival = Array.isArray(raw.paintsRival) ? raw.paintsRival.filter((x) => typeof x === "string") : [];
	const gear = fixGear(raw.gear);
	for (const id of paintsRival) if (!gear.paints.includes(id)) gear.paints.push(id);
	return {
		...e,
		...raw,
		rivals: { ...raw.rivals },
		gear,
		boltsBanked: {
			...e.boltsBanked,
			...raw.boltsBanked
		},
		champ: { ...raw.champ && typeof raw.champ === "object" ? raw.champ : {} },
		paintsRival
	};
}
var blank = () => ({
	wins: 0,
	losses: 0,
	medal: null,
	bestHp: 0,
	firstWinDay: null
});
var rivalRecord = (p, id) => ({
	...blank(),
	...p.rivals[id]
});
var golds = (p) => RIVALS.filter((r) => rivalRecord(p, r.id).medal === "gold").length;
RIVALS.map((r) => r.id);
var blankChamp = () => ({
	wins: 0,
	medal: null,
	firstWinDay: null
});
var champRecord = (p, id) => ({
	...blankChamp(),
	...p.champ?.[id]
});
/** Champion mode opens once Mega Bolt (rival 12) is beaten. */
var championOpen = (p) => rivalRecord(p, RIVALS[RIVALS.length - 1].id).wins > 0;
var champNewToday = (p, day) => RIVALS.filter((r) => champRecord(p, r.id).firstWinDay === day).length;
/** Champion rematches open one a day in ladder order once Champion mode is open (rivalOpen's rules: Unlimited today, Double Turns Day). */
function champOpen(p, n, today, unlimited = false, double = false) {
	const def = RIVALS.find((r) => r.n === n);
	if (!def || !championOpen(p)) return false;
	if (n === 1 || champRecord(p, def.id).wins > 0) return true;
	const rec = champRecord(p, RIVALS.find((r) => r.n === n - 1).id);
	if (rec.wins === 0) return false;
	const day = rec.firstWinDay;
	return unlimited || !day || day < today || champNewToday(p, today) < turnsToday(1, double);
}
/** Is the next Champion rematch waiting for tomorrow? */
function champOpensTomorrow(p, today, unlimited = false, double = false) {
	if (!championOpen(p)) return false;
	const next = RIVALS.find((r) => !champOpen(p, r.n, today, unlimited, double));
	if (!next) return false;
	const before = RIVALS.find((r) => r.n === next.n - 1);
	return !!before && champRecord(p, before.id).wins > 0;
}
/** New rivals first beaten on NZ day `day`. */
var newToday = (p, day) => RIVALS.filter((r) => rivalRecord(p, r.id).firstWinDay === day).length;
/**
* Rival 1 is always open. Rival n opens on an NZ day after the day rival n−1 was first beaten, or straight away on the teacher's
* "Unlimited today". A rival once beaten stays open. A Century Chest Double Turns Day (`double`) lets two new rivals open today.
* (Falcon Flight's waveOpen.)
*/
function rivalOpen(p, n, today, unlimited = false, double = false) {
	const def = RIVALS.find((r) => r.n === n);
	if (!def) return false;
	if (n === 1 || rivalRecord(p, def.id).wins > 0) return true;
	const rec = rivalRecord(p, RIVALS.find((r) => r.n === n - 1).id);
	if (rec.wins === 0) return false;
	const day = rec.firstWinDay;
	return unlimited || !day || day < today || newToday(p, today) < turnsToday(1, double);
}
/** Is the next rival waiting for tomorrow (beat the one before it today)? */
function opensTomorrow(p, today, unlimited = false, double = false) {
	const next = RIVALS.find((r) => !rivalOpen(p, r.n, today, unlimited, double));
	if (!next) return false;
	const before = RIVALS.find((r) => r.n === next.n - 1);
	return !!before && rivalRecord(p, before.id).wins > 0;
}
/** The next part worth buying that the bolts already cover, as a pupil's sentence (null: nothing yet). */
function affordable(p) {
	for (const id of [
		"uppercut",
		"armour",
		"core",
		"charger",
		"spin"
	]) {
		const price = priceOf(p.gear, id);
		const part = partById(id);
		if (price === null || !part || p.bolts < price) continue;
		return `Buy ${part.name} for ${price} bolts`;
	}
	return null;
}
/** The ladder's next-step line: one action, in a pupil's words. */
function nextStep(raw, today, unlimited = false, double = false) {
	const p = readProgress(raw);
	const open = RIVALS.find((r) => rivalOpen(p, r.n, today, unlimited, double) && rivalRecord(p, r.id).wins === 0);
	if (open && open.n === 1) return `Fight rival 1: ${open.name}`;
	const buy = affordable(p);
	if (buy) return buy;
	if (open) return `Fight rival ${open.n}: ${open.name}`;
	const notGold = RIVALS.find((r) => rivalRecord(p, r.id).wins > 0 && rivalRecord(p, r.id).medal !== "gold");
	if (opensTomorrow(p, today, unlimited, double)) return notGold ? `A new rival opens tomorrow. ${goldHint$1(notGold.name)}` : "A new rival opens tomorrow. Fight again for more bolts!";
	if (championOpen(p)) return champStep(p, today, unlimited, double, notGold?.name ?? null);
	if (notGold) return goldHint$1(notGold.name);
	return "Gold on every rival! You are the Tower Legend.";
}
/** Champion mode's next step (after Mega Bolt): the next Champion rematch, else a better champion medal. */
function champStep(p, today, unlimited, double, notGold) {
	const open = RIVALS.find((r) => champOpen(p, r.n, today, unlimited, double) && champRecord(p, r.id).wins === 0);
	if (open) return `Champion rematch ${open.n}: ${open.name}`;
	if (champOpensTomorrow(p, today, unlimited, double)) return "A new Champion rematch opens tomorrow. Fight again for more bolts!";
	if (notGold) return goldHint$1(notGold);
	const champNotGold = RIVALS.find((r) => champRecord(p, r.id).medal !== "gold");
	if (champNotGold) return `Champion gold on ${champNotGold.name} needs a 2-0 win with half your power left.`;
	return "Champion gold on every rival! You wear the Champion Crown.";
}
var goldHint$1 = (name) => `Gold on ${name} needs a 2-0 win with half your power left.`;
//#endregion
//#region shared/brawl/moves.ts
var MOVES = {
	punch: {
		key: "punch",
		anim: "punch",
		startup: 4,
		active: 3,
		recovery: 9,
		damage: 7,
		chip: 1,
		hitstun: 15,
		blockstun: 9,
		pushHit: 5,
		pushBlock: 3.4,
		selfPush: .6,
		height: "mid",
		weight: "light",
		meter: 6,
		box: {
			x: 26,
			y: -108,
			w: 62,
			h: 26
		},
		cancelInto: [
			"kick",
			"fireball",
			"uppercut",
			"spinKick"
		],
		cancelOnBlock: true
	},
	kick: {
		key: "kick",
		anim: "kick",
		startup: 8,
		active: 4,
		recovery: 16,
		damage: 13,
		chip: 2,
		hitstun: 22,
		blockstun: 12,
		pushHit: 9,
		pushBlock: 5.6,
		selfPush: 1.2,
		height: "mid",
		weight: "heavy",
		meter: 9,
		box: {
			x: 24,
			y: -84,
			w: 80,
			h: 30
		},
		cancelInto: [
			"fireball",
			"uppercut",
			"spinKick"
		],
		cancelOnBlock: true
	},
	lowKick: {
		key: "lowKick",
		anim: "crouchKick",
		startup: 6,
		active: 3,
		recovery: 13,
		damage: 9,
		chip: 1,
		hitstun: 18,
		blockstun: 10,
		pushHit: 5.5,
		pushBlock: 3.6,
		selfPush: .4,
		height: "low",
		weight: "light",
		meter: 7,
		box: {
			x: 22,
			y: -34,
			w: 74,
			h: 26
		},
		cancelInto: [
			"fireball",
			"uppercut",
			"spinKick"
		],
		cancelOnBlock: true
	},
	jumpKick: {
		key: "jumpKick",
		anim: "jumpKick",
		startup: 5,
		active: 8,
		recovery: 6,
		damage: 11,
		chip: 2,
		hitstun: 20,
		blockstun: 11,
		pushHit: 6,
		pushBlock: 4,
		selfPush: 0,
		height: "overhead",
		weight: "heavy",
		meter: 8,
		box: {
			x: 22,
			y: -78,
			w: 74,
			h: 34
		},
		air: true,
		cancelInto: []
	},
	fireball: {
		key: "fireball",
		anim: "fireball",
		startup: 11,
		active: 2,
		recovery: 26,
		damage: 0,
		chip: 0,
		hitstun: 0,
		blockstun: 0,
		pushHit: 0,
		pushBlock: 0,
		selfPush: 0,
		height: "mid",
		weight: "light",
		meter: 0,
		special: true,
		projectile: true,
		box: null,
		cancelInto: []
	},
	uppercut: {
		key: "uppercut",
		anim: "uppercut",
		startup: 3,
		active: 12,
		recovery: 30,
		damage: 16,
		chip: 3,
		hitstun: 34,
		blockstun: 14,
		pushHit: 3,
		pushBlock: 5,
		selfPush: 0,
		height: "mid",
		weight: "heavy",
		meter: 0,
		special: true,
		invuln: [0, 6],
		launcher: -15.5,
		box: {
			x: 6,
			y: -186,
			w: 62,
			h: 120
		},
		riseVel: -14.2,
		cancelInto: []
	},
	spinKick: {
		key: "spinKick",
		anim: "spinKick",
		startup: 7,
		active: 14,
		recovery: 22,
		damage: 14,
		chip: 3,
		hitstun: 26,
		blockstun: 13,
		pushHit: 8,
		pushBlock: 6,
		selfPush: 0,
		height: "mid",
		weight: "heavy",
		meter: 0,
		special: true,
		multiHit: 6,
		box: {
			x: 14,
			y: -118,
			w: 92,
			h: 96
		},
		driveVel: 6.4,
		cancelInto: []
	},
	super: {
		key: "super",
		anim: "super",
		startup: 10,
		active: 40,
		recovery: 24,
		damage: 30,
		chip: 0,
		hitstun: 56,
		blockstun: 0,
		pushHit: 10,
		pushBlock: 0,
		selfPush: 0,
		height: "mid",
		weight: "heavy",
		meter: 0,
		special: true,
		invuln: [0, 74],
		launcher: -13,
		box: {
			x: 0,
			y: -210,
			w: 96,
			h: 210
		},
		rush: 15,
		unblockable: true,
		cancelInto: []
	}
};
/** The Spark Ball's hit (neon-fist's Projectiles.DATA). */
var SPARK_BALL = {
	key: "sparkBall",
	anim: "fireball",
	startup: 0,
	active: 1,
	recovery: 0,
	damage: 10,
	chip: 2,
	hitstun: 24,
	blockstun: 12,
	pushHit: 7,
	pushBlock: 4.5,
	selfPush: 0,
	height: "mid",
	weight: "light",
	meter: 5,
	box: null,
	cancelInto: []
};
/** Spawned this far in front of the robot and this high, flying at `speed` for `life` steps; its hit box is `size` square. */
var SPARK_BALL_FLIGHT = {
	ahead: 54,
	up: -98,
	speed: 8.6,
	life: 150,
	size: 40,
	max: 8
};
/** neon-fist's progressive combo scaling (by hits already in the combo). */
var SCALING = {
	damage: [
		1,
		1,
		.9,
		.8,
		.7,
		.6,
		.5,
		.45,
		.4,
		.35,
		.3
	],
	hitstun: [
		1,
		1,
		.96,
		.92,
		.88,
		.85,
		.82,
		.8,
		.78,
		.76,
		.74
	],
	gravity: [
		1,
		1,
		1.06,
		1.14,
		1.24,
		1.36,
		1.5,
		1.66,
		1.84,
		2,
		2.2
	],
	minDamage: 1,
	comboDecay: 26
};
var scaleAt = (table, n) => table[Math.min(n, table.length - 1)];
var HURT = {
	stand: [{
		x: -24,
		y: -152,
		w: 48,
		h: 56
	}, {
		x: -26,
		y: -100,
		w: 54,
		h: 100
	}],
	crouch: [{
		x: -26,
		y: -92,
		w: 54,
		h: 92
	}],
	air: [{
		x: -24,
		y: -132,
		w: 50,
		h: 60
	}, {
		x: -24,
		y: -78,
		w: 48,
		h: 70
	}],
	hit: [{
		x: -30,
		y: -146,
		w: 54,
		h: 146
	}],
	ko: [{
		x: -46,
		y: -46,
		w: 98,
		h: 46
	}]
};
/** Robots push each other apart with this box (relative to the feet). */
var PUSHBOX = {
	x: -26,
	y: -150,
	w: 52,
	h: 150
};
/** neon-fist's state machine table: busy (can't act), the animation it shows, and which hurtboxes it has. */
var STATES = {
	idle: {
		busy: false,
		anim: "idle",
		hurt: "stand"
	},
	walk: {
		busy: false,
		anim: "walk",
		hurt: "stand"
	},
	back: {
		busy: false,
		anim: "back",
		hurt: "stand"
	},
	crouch: {
		busy: false,
		anim: "crouch",
		hurt: "crouch"
	},
	jump: {
		busy: false,
		anim: "jump",
		hurt: "air"
	},
	attack: {
		busy: true,
		anim: null,
		hurt: "stand"
	},
	crouchAtk: {
		busy: true,
		anim: null,
		hurt: "crouch"
	},
	airAtk: {
		busy: true,
		anim: null,
		hurt: "air"
	},
	special: {
		busy: true,
		anim: null,
		hurt: "stand"
	},
	block: {
		busy: false,
		anim: "block",
		hurt: "stand"
	},
	crouchBlock: {
		busy: false,
		anim: "crouchBlock",
		hurt: "crouch"
	},
	hitstun: {
		busy: true,
		anim: "hit",
		hurt: "hit"
	},
	airstun: {
		busy: true,
		anim: "hit",
		hurt: "air"
	},
	blockstun: {
		busy: true,
		anim: "block",
		hurt: "stand"
	},
	down: {
		busy: true,
		anim: "down",
		hurt: "ko"
	},
	getup: {
		busy: true,
		anim: "getup",
		hurt: "crouch"
	},
	ko: {
		busy: true,
		anim: "ko",
		hurt: "ko"
	},
	win: {
		busy: true,
		anim: "win",
		hurt: "stand"
	},
	frozen: {
		busy: true,
		anim: "idle",
		hurt: "stand"
	}
};
/**
* neon-fist's animation table: `frames` poses (the screens draw pose `animFrame`, 0 up to frames − 1), each held `hold` steps,
* looping or not. A move's poses follow its frame data instead (FRAME_MAPS: s = startup, a = active, r = recovery poses).
*/
var ANIM = {
	idle: {
		frames: 4,
		hold: 8,
		loop: true
	},
	walk: {
		frames: 4,
		hold: 6,
		loop: true
	},
	back: {
		frames: 4,
		hold: 6,
		loop: true
	},
	crouch: {
		frames: 1,
		hold: 99,
		loop: true
	},
	jump: {
		frames: 1,
		hold: 99,
		loop: true
	},
	fall: {
		frames: 1,
		hold: 99,
		loop: true
	},
	punch: {
		frames: 3,
		hold: 0,
		loop: false
	},
	kick: {
		frames: 3,
		hold: 0,
		loop: false
	},
	crouchKick: {
		frames: 3,
		hold: 0,
		loop: false
	},
	jumpKick: {
		frames: 1,
		hold: 99,
		loop: false
	},
	block: {
		frames: 1,
		hold: 99,
		loop: true
	},
	crouchBlock: {
		frames: 1,
		hold: 99,
		loop: true
	},
	hit: {
		frames: 2,
		hold: 5,
		loop: false
	},
	ko: {
		frames: 3,
		hold: 7,
		loop: false
	},
	down: {
		frames: 1,
		hold: 1,
		loop: false
	},
	getup: {
		frames: 1,
		hold: 1,
		loop: false
	},
	win: {
		frames: 2,
		hold: 12,
		loop: true
	},
	fireball: {
		frames: 3,
		hold: 0,
		loop: false
	},
	uppercut: {
		frames: 3,
		hold: 0,
		loop: false
	},
	spinKick: {
		frames: 4,
		hold: 0,
		loop: false
	},
	super: {
		frames: 3,
		hold: 0,
		loop: false
	}
};
var FRAME_MAPS = {
	punch: {
		s: [0],
		a: [1],
		r: [2]
	},
	kick: {
		s: [0],
		a: [1],
		r: [2]
	},
	lowKick: {
		s: [0],
		a: [1],
		r: [2]
	},
	jumpKick: {
		s: [0],
		a: [0],
		r: [0]
	},
	fireball: {
		s: [0],
		a: [1],
		r: [2]
	},
	uppercut: {
		s: [0],
		a: [1],
		r: [2]
	},
	spinKick: {
		s: [0],
		a: [1, 2],
		r: [3],
		altRate: 3
	},
	super: {
		s: [0],
		a: [1],
		r: [2]
	}
};
//#endregion
//#region shared/brawl/cpu.ts
/**
* The rival's computer player (neon-fist's cpuMask), driven by the rival's style numbers (rivals.ts CpuStyle) and the
* fight's seeded rng (in the state), so a replay makes exactly the same choices. It returns an input mask, so the rival goes
* through the same buffer and moves as the pupil.
*
* Changes from neon-fist: it decides only every `react` steps and holds that mask meanwhile (presses only on the first step), so
* a slow thinker reacts late; the chances come from the rival's style; Gentle mode thinks slower and blocks, punishes and
* anti-airs less (GENTLE_CPU); it throws Spark Balls, uses its specials and (if it has one) its Super.
*
* Exports (keep stable): cpuMask(s) -> number, styleFor(s) -> CpuStyle.
*/
var PRESSES$1 = BTN.PUNCH | BTN.KICK | BTN.SPECIAL | BTN.SUPER | BTN.UP;
/** The rival's style for this fight (Gentle: slower and softer). */
function styleFor(s) {
	const st = (fightRival$1(s.rivalNo, s.champion) ?? RIVALS[0]).cpu;
	if (!s.gentle) return st;
	return {
		...st,
		react: st.react + GENTLE_CPU.react,
		block: st.block * GENTLE_CPU.block,
		punish: st.punish * GENTLE_CPU.punish,
		antiAir: st.antiAir * GENTLE_CPU.antiAir
	};
}
function cpuMask(s) {
	if (s.phase !== "fight" || s.hitstop > 0) return 0;
	const ai = s.fighters[1].ai;
	if (ai.think > 0) {
		ai.think--;
		return ai.held;
	}
	const st = styleFor(s);
	const mask = decide(s, st);
	ai.think = st.react - 1;
	ai.held = mask & ~PRESSES$1;
	return mask;
}
function decide(s, st) {
	const rival = fightRival$1(s.rivalNo, s.champion) ?? RIVALS[0];
	const [foe, me] = s.fighters;
	const dx = foe.x - me.x;
	const adx = Math.abs(dx);
	const toward = dx > 0 ? BTN.RIGHT : BTN.LEFT;
	const away = dx > 0 ? BTN.LEFT : BTN.RIGHT;
	const ai = me.ai;
	if (ai.attackT > 0) ai.attackT -= st.react;
	if (rival.usesSuper && me.supers < rival.superPerFight && me.meter >= 100 && adx < 380 && foe.state !== "ko") return BTN.SUPER;
	if (foe.state === "down" || foe.state === "getup") return adx < 170 ? away : 0;
	if (s.projectiles.find((p) => p.owner === 0 && (p.vx > 0 ? p.x < me.x : p.x > me.x) && Math.abs(p.x - me.x) < 240) && rand(s) < st.block) return BTN.BLOCK;
	const fm = foe.move ? MOVES[foe.move] : null;
	if (fm && fm.box && foe.moveFrame < fm.startup + fm.active && adx < 190 && rand(s) < st.block) return BTN.BLOCK | (fm.height === "low" ? BTN.DOWN : 0);
	if (fm && foe.moveFrame >= fm.startup + fm.active && adx < 120 && rand(s) < st.punish) return me.specials.uppercut ? BTN.SPECIAL | BTN.UP : BTN.KICK | toward;
	if (!foe.onGround && adx < 150 && rand(s) < st.antiAir) return me.specials.uppercut ? BTN.SPECIAL | BTN.UP : BTN.PUNCH;
	if (adx > 260) {
		if (st.fireball > 0 && rand(s) < st.fireball) return BTN.SPECIAL;
		return toward | (rand(s) < st.jump ? BTN.UP : 0);
	}
	if (adx > 110) {
		if (st.fireball > 0 && rand(s) < st.fireball * .3) return BTN.SPECIAL;
		if (rand(s) < st.jump * .6) return BTN.UP | toward;
		if (adx > 175) return rand(s) < .15 ? 0 : toward;
		if (ai.attackT > 0) return rand(s) < .5 ? 0 : away;
		return rand(s) < st.approach ? toward : rand(s) < .5 ? 0 : away;
	}
	if (ai.attackT > 0) return rand(s) < st.block * .4 ? BTN.BLOCK : rand(s) < .6 ? away : 0;
	ai.attackT = st.gap + Math.floor(rand(s) * st.gapRand);
	const total = st.mix[0] + st.mix[1] + st.mix[2] + st.mix[3] + st.mix[4] + st.mix[5];
	let r = rand(s) * total;
	let pick = 0;
	while (pick < 5 && r >= st.mix[pick]) {
		r -= st.mix[pick];
		pick++;
	}
	switch (pick) {
		case 0: return BTN.PUNCH;
		case 1: return BTN.KICK;
		case 2: return BTN.DOWN | BTN.KICK;
		case 3: return me.specials.spin ? BTN.DOWN | BTN.SPECIAL : me.specials.uppercut ? BTN.UP | BTN.SPECIAL : BTN.PUNCH;
		case 4: return BTN.BLOCK;
		default: return away;
	}
}
//#endregion
//#region shared/brawl/engine.ts
/**
* Bolt Brawlers' fight engine (docs/plans/brawl/CONTRACT.md "Engine"): neon-fist's InputBuffer, Fighter, Projectiles,
* updateFlow, resolveCombat and simulate, rewritten as pure functions over a plain JSON state, so the browser can play a fight
* live and the server can replay the same inputs (`replayFight`) and get exactly the same result. The state holds everything,
* the seeded rng included (a 32-bit xorshift); particles, camera, shake and sounds are drawing only (screens).
*
* What changed from neon-fist: no motion inputs (SPECIAL = Spark Ball, ↑+SPECIAL = Rocket Uppercut, ↓+SPECIAL = Spin Kick, each
* only if owned, else a Spark Ball); a jump starts once ↑ has been held JUMP_DELAY steps (so ↑+Special is never a jump); 60 s
* rounds; a timed-out round goes to more power left as a share of the robot's max (an exact tie gives nobody the round; a double
* KO too); after 3 rounds the one with more round wins takes the match, a tie goes to the rival; the Super bar is kept from round
* to round; the loadout and the rival change power, damage, speed and bar fill; Gentle mode; the first fight's power floor; the
* Super (below).
*
* The Super: when the pupil presses SUPER with a full bar (fight phase, on the ground, not mid-move or stunned) the step ends with
* `s.pendingSuper = { index }` (index = 0, 1, 2 … in the order Supers are asked this fight) and a `super-ask` event, and
* **stepFight does nothing and returns [] until `resolveSuper(s, right)`** (the browser pauses, asks, resolves). Right: the Super
* rush (unblockable, SUPER_DAMAGE × power core, the robot can't be hit during it), bar to 0. Wrong: bar to SUPER_MISS_METER.
* With maths off, and for asks past SUPER_SLOTS, the Super happens at once as right (no pending, no ask event).
* `replayFight` resolves each ask from `superRight[index]` (missing: right).
*
* Exports (keep stable):
*   newFight(rivalNo, loadout, opts) -> FightState         opts { gentle, champion, maths, firstFight, seed (integer, or the server's seed text) }
*   stepFight(s, mask) -> FightEvent[]                     one step (1/60 s); mask bits are BTN in config.ts (pupil only)
*   resolveSuper(s, right) -> FightEvent[]
*   replayFight(rivalNo, loadout, masks, superRight, opts) -> { valid, state, steps }   valid: the inputs end exactly when the match does
*   medalFor(s) -> Medal | null, boltsFor(s), encodeInputs(masks), decodeInputs(text), stateKey(s), fightSeed(text)
*   drawing helpers: hurtboxes(f), hitbox(f), isFree(f), tierOf(rivalNo)
*   types: FightState, Fighter, Projectile, FightEvent, FightEventType, Phase, Outcome, Medal, FightOptions, Replay
*
* Events: 'hit' | 'block' (who = attacker, move, damage, combo), 'whiff' (who, move), 'special' (who, move), 'projectile' (who:
* a Spark Ball thrown), 'ko' (who = the robot powered down), 'round-start' (FIGHT!), 'round-end' (who = winner or -1, by), 'super-ask'
* (index), 'super-go', 'super-hit' (damage), 'super-miss', 'rival-super', 'match-end' (who = 0 the pupil won, 1 the rival won),
* 'jump', 'land'. Every event has type, x, y, damage, combo, who.
*/
/** The buffered buttons, in this order: punch, kick, up, block, special, super. */
var BUTTON_BITS = [
	BTN.PUNCH,
	BTN.KICK,
	BTN.UP,
	BTN.BLOCK,
	BTN.SPECIAL,
	BTN.SUPER
];
var PUNCH = 0;
var KICK = 1;
var UP = 2;
var SPECIAL = 4;
var SUPER = 5;
/** A number from 0 up to 1 from the state's xorshift32. */
function rand(s) {
	let x = s.rng >>> 0;
	x ^= x << 13;
	x >>>= 0;
	x ^= x >>> 17;
	x ^= x << 5;
	x >>>= 0;
	s.rng = x === 0 ? 1 : x;
	return s.rng / 4294967296;
}
/** The fight's integer seed from the server's seed text (FNV-1a). */
function fightSeed(text) {
	let h = 2166136261;
	for (let i = 0; i < text.length; i++) {
		h ^= text.charCodeAt(i);
		h = Math.imul(h, 16777619) >>> 0;
	}
	return h >>> 0 || 1;
}
/** The rival's league (1..3), for bolts. */
var tierOf = (rivalNo) => rivalByN(rivalNo)?.league ?? 1;
var level = (table, n) => table[Math.max(1, Math.min(table.length, Math.floor(n) || 1)) - 1];
function makeFighter(idx, maxHp, damage, speed, meterGain, specials) {
	return {
		idx,
		x: START_X[idx],
		y: 452,
		vx: 0,
		vy: 0,
		face: idx === 0 ? 1 : -1,
		state: "frozen",
		stateFrame: 0,
		move: null,
		moveFrame: 0,
		hasHit: false,
		hitTargets: 0,
		multiTick: 0,
		canCancel: false,
		cancelUsed: false,
		stun: 0,
		hp: maxHp,
		maxHp,
		meter: 0,
		combo: 0,
		comboTimer: 0,
		comboDamage: 0,
		gravMul: 1,
		anim: "idle",
		animFrame: 0,
		animTick: 0,
		onGround: true,
		invuln: 0,
		flash: 0,
		rounds: 0,
		buf: {
			prev: 0,
			held: 0,
			age: [
				99,
				99,
				99,
				99,
				99,
				99
			],
			used: [
				false,
				false,
				false,
				false,
				false,
				false
			]
		},
		damage,
		speed,
		meterGain,
		specials: { ...specials },
		supers: 0,
		ai: {
			think: 0,
			held: 0,
			attackT: 0
		},
		knock: false,
		slow: 0,
		windup: 0
	};
}
/** neon-fist's Fighter.reset(false): back to the start line for a new round (power full; the Super bar is kept). */
function resetFighter(f) {
	f.x = START_X[f.idx];
	f.y = 452;
	f.vx = 0;
	f.vy = 0;
	f.face = f.idx === 0 ? 1 : -1;
	f.state = "frozen";
	f.stateFrame = 0;
	f.move = null;
	f.moveFrame = 0;
	f.hasHit = false;
	f.hitTargets = 0;
	f.multiTick = 0;
	f.canCancel = false;
	f.cancelUsed = false;
	f.stun = 0;
	f.hp = f.maxHp;
	f.combo = 0;
	f.comboTimer = 0;
	f.comboDamage = 0;
	f.gravMul = 1;
	f.anim = "idle";
	f.animFrame = 0;
	f.animTick = 0;
	f.onGround = true;
	f.invuln = 0;
	f.flash = 0;
	f.buf = {
		prev: 0,
		held: 0,
		age: [
			99,
			99,
			99,
			99,
			99,
			99
		],
		used: [
			false,
			false,
			false,
			false,
			false,
			false
		]
	};
	f.ai = {
		think: 0,
		held: 0,
		attackT: 0
	};
	f.knock = false;
	f.windup = 0;
}
function newFight(rivalNo, loadout, opts = {}) {
	const champion = opts.champion === true;
	const rival = fightRival$1(rivalNo, champion) ?? fightRival$1(1, champion) ?? RIVALS[0];
	const gentle = opts.gentle === true;
	const seed = typeof opts.seed === "string" ? fightSeed(opts.seed) : Math.floor(opts.seed ?? 1) >>> 0 || 1;
	const pupil = makeFighter(0, level(ARMOUR_HP, loadout.armour), level(CORE_DAMAGE, loadout.core), 1, level(CHARGER_GAIN, loadout.charger), {
		uppercut: loadout.specials?.uppercut === true,
		spin: loadout.specials?.spin === true
	});
	const foe = makeFighter(1, rival.hp, rival.damage * (gentle ? GENTLE_DAMAGE : 1), rival.speed, 1, rival.specials);
	const windup = KNOCKDOWN.rivalWindup[Math.max(0, Math.min(2, rival.league - 1))];
	foe.slow = Math.round(champion ? windup / 2 : windup) + (gentle ? KNOCKDOWN.gentleWindup : 0);
	return {
		rivalNo: rival.n,
		champion,
		gentle,
		maths: opts.maths !== false,
		firstFight: opts.firstFight === true,
		seed,
		rng: seed,
		step: 0,
		phase: "intro",
		phaseT: 0,
		round: 1,
		timer: 60,
		timerSub: 0,
		hitstop: 0,
		roundWinner: null,
		roundBy: null,
		fighters: [pupil, foe],
		projectiles: [],
		pendingSuper: null,
		superAsks: 0,
		supers: [],
		superWanted: false,
		outcome: "fighting",
		finished: false,
		roundsWon: 0,
		roundsLost: 0,
		hitsLanded: 0,
		bestCombo: 0,
		supersLanded: 0,
		flawlessRounds: 0,
		hpLeftPct: 100,
		boltsGot: 0
	};
}
var overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
var place = (f, b) => ({
	x: f.x + (f.face > 0 ? b.x : -b.x - b.w),
	y: f.y + b.y,
	w: b.w,
	h: b.h
});
/** Where the robot can be hit (stage units). */
var hurtboxes = (f) => HURT[STATES[f.state].hurt].map((b) => place(f, b));
/** Where the robot's move hits this step, or null. */
function hitbox(f) {
	if (!f.move) return null;
	const m = MOVES[f.move];
	if (!m.box) return null;
	if (f.moveFrame < m.startup || f.moveFrame >= m.startup + m.active) return null;
	if (m.multiHit) {
		if (f.multiTick !== 0) return null;
	} else if (f.hasHit) return null;
	return place(f, m.box);
}
/** Free to act: not mid-move, stunned, knocked out or frozen. */
var isFree = (f) => !f.move && !STATES[f.state].busy;
function setAnim(f, a) {
	if (f.anim !== a) {
		f.anim = a;
		f.animFrame = 0;
		f.animTick = 0;
	}
}
function setState(f, st, anim) {
	if (f.state === st && !anim) return;
	f.state = st;
	f.stateFrame = 0;
	const a = anim ?? STATES[st].anim;
	if (a) setAnim(f, a);
}
var ev = (out, type, x, y, who, extra = {}) => {
	out.push({
		type,
		x,
		y,
		damage: 0,
		combo: 0,
		who,
		...extra
	});
};
function pushInput(f, mask) {
	const b = f.buf;
	const rising = mask & ~b.prev;
	for (let i = 0; i < BUTTON_BITS.length; i++) if (rising & BUTTON_BITS[i]) {
		b.age[i] = 0;
		b.used[i] = false;
	} else if (b.age[i] < 99) b.age[i]++;
	b.prev = mask;
	b.held = mask;
}
var avail = (f, i) => !f.buf.used[i] && f.buf.age[i] <= 10;
var consume = (f, i) => {
	f.buf.used[i] = true;
};
/** Simple buttons in place of neon-fist's motions: ↑+Special, ↓+Special, Special. */
function pickSpecial(f) {
	if (!avail(f, SPECIAL)) return null;
	if (f.buf.held & BTN.UP && f.specials.uppercut) return "uppercut";
	if (f.buf.held & BTN.DOWN && f.specials.spin) return "spinKick";
	return "fireball";
}
function startMove(s, f, key, isCancel, out) {
	const m = MOVES[key];
	f.move = key;
	f.moveFrame = 0;
	f.hasHit = false;
	f.hitTargets = 0;
	f.multiTick = 0;
	f.canCancel = false;
	f.cancelUsed = isCancel;
	f.windup = isCancel || m.key === "super" ? 0 : f.slow;
	if (m.invuln) f.invuln = m.invuln[1];
	setState(f, m.special ? "special" : !f.onGround ? "airAtk" : key === "lowKick" ? "crouchAtk" : "attack", m.anim);
	if (m.riseVel) {
		f.vy = m.riseVel;
		f.onGround = false;
	}
	if (m.driveVel) f.vx = f.face * m.driveVel;
	if (m.special && key !== "super") ev(out, "special", f.x, f.y - 100, f.idx, { move: key });
}
function addMeter(f, v) {
	f.meter = Math.max(0, Math.min(100, f.meter + v * f.meterGain));
}
/** Juice.impact's hit stop (the shake and flash are the screens'). */
function impact(s, atk, blocked) {
	let hs;
	if (blocked) hs = HITSTOP.block;
	else if (atk.key === "super") hs = HITSTOP.super;
	else if (atk.weight === "heavy") hs = atk.special ? HITSTOP.special : HITSTOP.heavy;
	else hs = HITSTOP.light;
	if (atk.multiHit) hs = HITSTOP.multiHit;
	s.hitstop = Math.max(s.hitstop, hs);
}
/** neon-fist's Fighter.takeHit. */
function takeHit(s, f, atk, attacker, out) {
	if (f.invuln > 0) return;
	let blocked = false;
	if (!atk.unblockable) {
		if (f.state === "block" && atk.height !== "low") blocked = true;
		if (f.state === "crouchBlock" && atk.height !== "overhead") blocked = true;
	}
	const blockedLow = f.state === "crouchBlock";
	const dir = attacker.face;
	const cx = (f.x + attacker.x) / 2;
	const cy = f.y - 100;
	if (blocked) {
		const chip = Math.round(atk.chip * attacker.damage);
		f.hp = Math.max(0, f.hp - chip);
		floorHp(s, f);
		f.stun = atk.blockstun;
		setState(f, "blockstun", blockedLow ? "crouchBlock" : "block");
		f.vx = dir * atk.pushBlock;
		addMeter(f, atk.chip * 1.5);
		addMeter(attacker, atk.meter * .4);
		impact(s, atk, true);
		attacker.vx -= attacker.face * atk.selfPush;
		if (atk.cancelOnBlock) attacker.canCancel = true;
		ev(out, "block", cx, cy, attacker.idx, {
			damage: chip,
			move: atk.key
		});
		return;
	}
	const n = attacker.combo;
	const dmg = atk.key === "super" ? Math.round(30 * attacker.damage) : Math.max(SCALING.minDamage, Math.round(atk.damage * scaleAt(SCALING.damage, n) * attacker.damage));
	f.hp = Math.max(0, f.hp - dmg);
	floorHp(s, f);
	const fm = f.move ? MOVES[f.move] : null;
	const counter = !!fm && fm.key !== "super" && f.moveFrame < fm.startup;
	f.stun = Math.round(atk.hitstun * scaleAt(SCALING.hitstun, n) * (counter ? KNOCKDOWN.counterStun : 1));
	f.gravMul = scaleAt(SCALING.gravity, n);
	f.move = null;
	f.windup = 0;
	const knock = atk.key === "lowKick" || atk.key === "uppercut" || atk.key === "super" || atk.weight === "heavy" && n + 1 >= KNOCKDOWN.comboHits;
	if (knock) {
		f.knock = true;
		if (!atk.launcher && f.onGround) {
			f.vy = -6.5;
			f.onGround = false;
		}
	}
	setState(f, !f.onGround || !!atk.launcher ? "airstun" : "hitstun", "hit");
	f.flash = 6;
	f.vx = dir * atk.pushHit;
	if (atk.launcher) {
		f.vy = atk.launcher;
		f.onGround = false;
	} else if (!f.onGround) f.vy = Math.min(f.vy, -3);
	attacker.combo++;
	attacker.comboTimer = SCALING.comboDecay;
	attacker.comboDamage += dmg;
	addMeter(attacker, atk.meter);
	addMeter(f, atk.meter * .5);
	impact(s, atk, false);
	if (atk.cancelInto.length) attacker.canCancel = true;
	if (attacker.idx === 0) {
		s.hitsLanded++;
		s.bestCombo = Math.max(s.bestCombo, attacker.combo);
	}
	if (atk.key === "super") {
		if (attacker.idx === 0) s.supersLanded++;
		ev(out, "super-hit", cx, cy, attacker.idx, {
			damage: dmg,
			combo: attacker.combo,
			move: "super",
			knock: true
		});
	} else ev(out, "hit", cx, cy, attacker.idx, {
		damage: dmg,
		combo: attacker.combo,
		move: atk.key,
		counter: counter || void 0,
		knock: knock || void 0
	});
}
/** The pupil's very first fight: power never drops below FIRST_FIGHT_FLOOR. */
function floorHp(s, f) {
	if (s.firstFight && f.idx === 0) f.hp = Math.max(f.hp, Math.min(f.maxHp, 20));
}
function applyPhysics(s, f, opp, out) {
	if (!f.onGround) {
		f.vy += PHYS.gravity * f.gravMul;
		f.vx *= PHYS.airFriction;
	} else if (STATES[f.state].busy || f.state === "block" || f.state === "crouchBlock") {
		const m = f.move ? MOVES[f.move] : null;
		if (!(m?.rush && f.moveFrame >= m.startup && f.moveFrame < m.startup + m.active && !f.hasHit)) f.vx *= PHYS.friction;
	}
	f.vx = Math.max(-PHYS.maxPush, Math.min(PHYS.maxPush, f.vx));
	f.x += f.vx;
	f.y += f.vy;
	if (f.y >= 452) {
		if (!f.onGround) ev(out, "land", f.x, 452, f.idx, { damage: Math.min(14, Math.abs(f.vy)) });
		f.y = 452;
		f.vy = 0;
		f.onGround = true;
		f.gravMul = 1;
		if (f.state === "airstun" && f.knock) {
			f.knock = false;
			f.stun = KNOCKDOWN.down;
			f.invuln = KNOCKDOWN.down + KNOCKDOWN.getup;
			f.combo = 0;
			setState(f, "down");
			ev(out, "down", f.x, 452, f.idx);
		} else if (f.state === "airstun") {
			f.stun = Math.max(f.stun, 8);
			setState(f, "hitstun", "hit");
		} else if ((f.state === "jump" || f.state === "airAtk") && !f.move) setState(f, "idle");
	} else f.onGround = false;
	f.x = Math.max(40, Math.min(920, f.x));
	const a = {
		x: f.x + PUSHBOX.x,
		y: f.y + PUSHBOX.y,
		w: PUSHBOX.w,
		h: PUSHBOX.h
	};
	const b = {
		x: opp.x + PUSHBOX.x,
		y: opp.y + PUSHBOX.y,
		w: PUSHBOX.w,
		h: PUSHBOX.h
	};
	if (overlap(a, b)) {
		const ov = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
		const side = f.x < opp.x ? -1 : 1;
		const half = ov / 2 + .1;
		f.x = Math.max(40, Math.min(920, f.x + side * half));
		opp.x = Math.max(40, Math.min(920, opp.x - side * half));
	}
	if (!f.move && !STATES[f.state].busy) f.face = opp.x >= f.x ? 1 : -1;
}
function advanceAnim(f) {
	const a = ANIM[f.anim];
	if (f.move) {
		const m = MOVES[f.move];
		const fm = FRAME_MAPS[f.move];
		const n = f.moveFrame;
		const list = n < m.startup ? fm.s : n < m.startup + m.active ? fm.a : fm.r;
		const rate = fm.altRate ?? 1;
		const k = list.length === 1 ? list[0] : list[Math.floor(n / rate) % list.length];
		f.animFrame = Math.min(k, a.frames - 1);
		return;
	}
	if (a.frames === 1) {
		f.animFrame = 0;
		return;
	}
	if (++f.animTick >= a.hold) {
		f.animTick = 0;
		if (f.animFrame < a.frames - 1) f.animFrame++;
		else if (a.loop) f.animFrame = 0;
	}
}
/** neon-fist's Fighter.update for one step. */
function updateFighter(s, f, mask, opp, out) {
	f.stateFrame++;
	if (f.invuln > 0) f.invuln--;
	if (f.flash > 0) f.flash--;
	if (f.comboTimer > 0 && --f.comboTimer === 0) {
		f.combo = 0;
		f.comboDamage = 0;
	}
	if (f.onGround && f.state !== "airstun") f.gravMul = 1;
	pushInput(f, mask);
	const done = () => {
		applyPhysics(s, f, opp, out);
		advanceAnim(f);
	};
	if (f.state === "ko" || f.state === "win" || f.state === "frozen") return done();
	if (f.state === "down") {
		if (--f.stun <= 0) {
			f.stun = KNOCKDOWN.getup;
			setState(f, "getup");
		}
		return done();
	}
	if (f.state === "getup") {
		if (--f.stun <= 0) setState(f, "idle");
		return done();
	}
	if (f.state === "hitstun" || f.state === "airstun" || f.state === "blockstun") {
		if (--f.stun <= 0 && (f.onGround || f.state === "blockstun")) setState(f, f.onGround ? "idle" : "jump");
		return done();
	}
	if (f.move && f.windup > 0) {
		f.windup--;
		return done();
	}
	if (f.move) {
		f.moveFrame++;
		const m = MOVES[f.move];
		const total = m.startup + m.active + m.recovery;
		if (m.multiHit && f.multiTick > 0) f.multiTick--;
		if (f.onGround && !m.driveVel && !m.rush) f.vx *= .6;
		if (m.rush && f.moveFrame === m.startup) f.vx = f.face * m.rush;
		if (m.projectile && f.moveFrame === m.startup) spawnBall(s, f, out);
		if (f.canCancel && !f.cancelUsed && m.cancelInto.length && f.moveFrame >= m.startup) {
			const sp = pickSpecial(f);
			if (sp && m.cancelInto.includes(sp)) {
				consume(f, SPECIAL);
				startMove(s, f, sp, true, out);
				return done();
			}
			if (m.cancelInto.includes("kick") && avail(f, KICK)) {
				consume(f, KICK);
				startMove(s, f, "kick", true, out);
				return done();
			}
		}
		if (f.moveFrame >= total) {
			if (m.box && !f.hasHit && f.hitTargets === 0) ev(out, "whiff", f.x, f.y - 100, f.idx, { move: f.move });
			f.move = null;
			f.canCancel = false;
			const down = (f.buf.held & BTN.DOWN) !== 0;
			setState(f, f.onGround ? down ? "crouch" : "idle" : "jump");
		} else return done();
	}
	const held = f.buf.held;
	const down = (held & BTN.DOWN) !== 0;
	const dir = (held & BTN.RIGHT ? 1 : 0) - (held & BTN.LEFT ? 1 : 0);
	if (avail(f, SUPER) && f.onGround && f.meter >= 100) {
		consume(f, SUPER);
		if (f.idx === 0) {
			s.superWanted = true;
			f.vx *= PHYS.friction;
			setState(f, "idle");
			return done();
		}
		const rival = fightRival$1(s.rivalNo, s.champion);
		if (rival?.usesSuper && f.supers < rival.superPerFight) {
			f.supers++;
			f.meter = 0;
			startMove(s, f, "super", false, out);
			ev(out, "rival-super", f.x, f.y - 100, 1, { move: "super" });
			return done();
		}
	}
	const sp = pickSpecial(f);
	if (sp && f.onGround) {
		consume(f, SPECIAL);
		startMove(s, f, sp, false, out);
		return done();
	}
	if (!f.onGround) {
		if (avail(f, PUNCH) || avail(f, KICK)) {
			consume(f, avail(f, KICK) ? KICK : PUNCH);
			startMove(s, f, "jumpKick", false, out);
		} else {
			f.vx = Math.max(-PHYS.airMaxVx, Math.min(PHYS.airMaxVx, f.vx + dir * PHYS.airDrift * .35));
			setState(f, "jump", f.vy < 0 ? "jump" : "fall");
		}
	} else if (held & BTN.BLOCK) setState(f, down ? "crouchBlock" : "block");
	else if (avail(f, PUNCH) && down) {
		consume(f, PUNCH);
		startMove(s, f, "lowKick", false, out);
	} else if (avail(f, KICK) && down) {
		consume(f, KICK);
		startMove(s, f, "lowKick", false, out);
	} else if (avail(f, PUNCH)) {
		consume(f, PUNCH);
		startMove(s, f, "punch", false, out);
	} else if (avail(f, KICK)) {
		consume(f, KICK);
		startMove(s, f, "kick", false, out);
	} else if (down) setState(f, "crouch");
	else if (avail(f, UP) && f.buf.age[UP] >= 3) {
		consume(f, UP);
		f.vy = PHYS.jumpVel;
		f.onGround = false;
		f.vx = dir * PHYS.jumpVx * f.speed;
		setState(f, "jump");
		ev(out, "jump", f.x, f.y, f.idx);
	} else if (dir !== 0) {
		const fwd = dir === f.face;
		f.vx = dir * (fwd ? PHYS.walkSpeed : PHYS.backSpeed) * f.speed;
		setState(f, fwd ? "walk" : "back");
	} else {
		f.vx *= PHYS.friction;
		setState(f, "idle");
	}
	done();
}
function spawnBall(s, f, out) {
	if (s.projectiles.length >= SPARK_BALL_FLIGHT.max) return;
	const p = {
		x: f.x + f.face * SPARK_BALL_FLIGHT.ahead,
		y: f.y + SPARK_BALL_FLIGHT.up,
		vx: f.face * SPARK_BALL_FLIGHT.speed,
		owner: f.idx,
		life: SPARK_BALL_FLIGHT.life,
		anim: 0
	};
	s.projectiles.push(p);
	ev(out, "projectile", p.x, p.y, f.idx, { move: "sparkBall" });
}
function updateBalls(s, out) {
	const keep = [];
	const half = SPARK_BALL_FLIGHT.size / 2;
	for (const p of s.projectiles) {
		p.x += p.vx;
		p.anim++;
		if (p.x < 0 || p.x > 960 || --p.life <= 0) continue;
		const foe = s.fighters[1 - p.owner];
		let hit = false;
		if (s.phase === "fight" && foe.invuln <= 0) {
			const box = {
				x: p.x - half,
				y: p.y - half,
				w: half * 2,
				h: half * 2
			};
			for (const hu of hurtboxes(foe)) if (overlap(box, hu)) {
				takeHit(s, foe, SPARK_BALL, s.fighters[p.owner], out);
				hit = true;
				break;
			}
		}
		if (!hit) keep.push(p);
	}
	s.projectiles = keep;
}
/** neon-fist's resolveCombat. */
function resolveCombat(s, a, b, out) {
	const hb = hitbox(a);
	if (!hb || !a.move) return;
	for (const hu of hurtboxes(b)) if (overlap(hb, hu)) {
		const m = MOVES[a.move];
		if (b.invuln > 0) return;
		if (m.multiHit) {
			a.multiTick = Math.max(2, Math.floor(m.active / m.multiHit));
			a.hitTargets++;
		} else a.hasHit = true;
		takeHit(s, b, m, a, out);
		return;
	}
}
function startRound(s) {
	resetFighter(s.fighters[0]);
	resetFighter(s.fighters[1]);
	s.projectiles = [];
	s.timer = 60;
	s.timerSub = 0;
	s.hitstop = 0;
	s.phase = "intro";
	s.phaseT = 0;
	s.roundWinner = null;
	s.roundBy = null;
}
function endRound(s, winner, by, out) {
	s.roundWinner = winner;
	s.roundBy = by;
	s.phase = "ko";
	s.phaseT = 0;
	s.hitstop = HITSTOP.ko;
	const [p, r] = s.fighters;
	const knocked = by === "ko" ? s.fighters.filter((f) => f.hp <= 0) : winner === -1 ? [] : [s.fighters[1 - winner]];
	for (const f of knocked) {
		f.move = null;
		setState(f, "ko");
		f.vx = -f.face * 7;
		f.vy = -8;
		f.onGround = false;
		if (by === "ko") ev(out, "ko", f.x, f.y - 60, f.idx);
	}
	ev(out, "round-end", (p.x + r.x) / 2, 252, winner, { by });
}
function updateFlow(s, out) {
	s.phaseT++;
	const T = s.phaseT;
	const [p, r] = s.fighters;
	if (s.phase === "intro") {
		if (T === 130) {
			setState(p, "idle");
			setState(r, "idle");
			s.phase = "fight";
			s.phaseT = 0;
			ev(out, "round-start", (p.x + r.x) / 2, 252, -1);
		}
		return;
	}
	if (s.phase === "fight") {
		s.timerSub++;
		if (s.timerSub >= 60) {
			s.timerSub = 0;
			s.timer--;
		}
		if (p.hp <= 0 || r.hp <= 0) return endRound(s, p.hp <= 0 && r.hp <= 0 ? -1 : r.hp <= 0 ? 0 : 1, "ko", out);
		if (s.timer <= 0) {
			const a = p.hp * r.maxHp;
			const b = r.hp * p.maxHp;
			return endRound(s, a === b ? -1 : a > b ? 0 : 1, "time", out);
		}
		return;
	}
	if (s.phase === "ko") {
		if (T === 120) {
			const w = s.roundWinner;
			if (w === 0) {
				p.rounds++;
				s.roundsWon++;
				if (p.hp >= p.maxHp) s.flawlessRounds++;
				setState(p, "win");
			} else if (w === 1) {
				r.rounds++;
				s.roundsLost++;
				setState(r, "win");
			}
			s.hpLeftPct = Math.round(p.hp * 100 / p.maxHp);
			if (p.rounds >= 2 || r.rounds >= 2 || s.round >= 3) {
				s.phase = "matchEnd";
				s.phaseT = 0;
				s.outcome = p.rounds > r.rounds ? "won" : "lost";
				s.finished = true;
				s.boltsGot = boltsFor(s);
				ev(out, "match-end", (p.x + r.x) / 2, 252, s.outcome === "won" ? 0 : 1);
			} else {
				s.phase = "roundEnd";
				s.phaseT = 0;
			}
		}
		return;
	}
	if (s.phase === "roundEnd" && T === 110) {
		s.round++;
		startRound(s);
	}
}
/** Bolts this fight has earned so far (× the rival's league). */
function boltsFor(s) {
	const won = s.outcome === "won";
	const base = s.hitsLanded * BOLTS.hit + s.roundsWon * BOLTS.round + s.supersLanded * BOLTS.super + (won ? BOLTS.win : 0);
	return Math.round(base * TIER_BOLTS[tierOf(s.rivalNo) - 1] * (s.champion ? CHAMPION_BOLTS : 1));
}
function applySuper(s, right, out) {
	const p = s.fighters[0];
	s.supers.push(right);
	if (right) {
		p.meter = 0;
		p.supers++;
		startMove(s, p, "super", false, out);
		ev(out, "super-go", p.x, p.y - 100, 0, { move: "super" });
	} else {
		p.meter = 50;
		ev(out, "super-miss", p.x, p.y - 100, 0);
	}
}
/** One step (1/60 s) with the pupil's input mask. Does nothing while a Super waits for its answer, or once the match is over. */
function stepFight(s, mask) {
	if (s.finished || s.pendingSuper) return [];
	const out = [];
	const m = (mask >>> 0) % 512;
	s.step++;
	const cpu = cpuMask(s);
	updateFlow(s, out);
	if (s.finished) return out;
	const [p, r] = s.fighters;
	if (s.hitstop > 0) {
		s.hitstop--;
		const live = s.phase === "fight";
		pushInput(p, live ? m : 0);
		pushInput(r, live ? cpu : 0);
		return out;
	}
	const live = s.phase === "fight";
	updateFighter(s, p, live ? m : 0, r, out);
	updateFighter(s, r, live ? cpu : 0, p, out);
	if (live) {
		resolveCombat(s, p, r, out);
		resolveCombat(s, r, p, out);
	}
	updateBalls(s, out);
	if (s.superWanted) {
		s.superWanted = false;
		if (s.phase === "fight" && isFree(p) && p.onGround && p.meter >= 100) {
			const index = s.superAsks++;
			if (!s.maths || index >= 6) applySuper(s, true, out);
			else {
				s.pendingSuper = { index };
				ev(out, "super-ask", p.x, p.y - 100, 0, { index });
			}
		}
	}
	s.boltsGot = boltsFor(s);
	return out;
}
/** The answer to the pending Super's question: right does the Super, wrong drops the bar to half. */
function resolveSuper(s, right) {
	if (!s.pendingSuper) return [];
	s.pendingSuper = null;
	const out = [];
	applySuper(s, right, out);
	return out;
}
/** The masks as changes: `step:mask` in base 36, comma separated, ending with `length:-`. */
function encodeInputs(masks) {
	const out = [];
	let last = -1;
	masks.forEach((m, i) => {
		if (m !== last) out.push(`${i.toString(36)}:${m.toString(36)}`);
		last = m;
	});
	out.push(`${masks.length.toString(36)}:-`);
	return out.join(",");
}
//#endregion
//#region shared/brawl/bot.ts
/**
* A bot that plays Bolt Brawlers as the pupil. The tests and the sim (scripts/brawl-sim.mjs) use it to prove every rival can be
* beaten (docs/plans/brawl/CONTRACT.md "Bot"): every rival in Gentle mode and rivals 1 to 4 in normal mode with the starting
* loadout, all 12 in normal mode with everything bought, with every Super answered right and with every one wrong.
*
* It plays simply, like a pupil who has got the hang of it: walks in, blocks when the rival attacks (crouching for low kicks) or
* a Spark Ball comes, punches when close and chains into a kick and a special when the punch lands, uppercuts a jump-in if it
* owns the Rocket Uppercut, and presses SUPER when the bar is full. It reads only the public state.
*
* Exports (keep stable):
*   botMask(s, prev, react?) -> number         one step's mask (prev: last step's mask, so presses can be let go first)
*   botFight(rivalNo, loadout, opts?) -> BotResult   { masks, state, superRight }: plays until the match ends
*   BotOptions                                 { superRight (every Super answered right, default true), gentle, maths, firstFight, seed, react }
*/
var PRESSES = BTN.PUNCH | BTN.KICK | BTN.SPECIAL | BTN.SUPER;
function botMask(s, prev, react = 0) {
	if (s.phase !== "fight") return 0;
	const [me, foe] = s.fighters;
	const dx = foe.x - me.x;
	const adx = Math.abs(dx);
	const toward = dx > 0 ? BTN.RIGHT : BTN.LEFT;
	const press = (bits) => prev & bits & PRESSES ? bits & ~PRESSES : bits;
	const free = isFree(me) || me.state === "block" || me.state === "crouchBlock";
	if (me.move && me.canCancel && !me.cancelUsed) {
		if (me.move === "punch") return press(BTN.KICK);
		if (me.move === "kick" || me.move === "lowKick") {
			if (me.specials.spin) return press(BTN.DOWN | BTN.SPECIAL);
			if (me.specials.uppercut) return press(BTN.UP | BTN.SPECIAL);
		}
		return 0;
	}
	if (!free) return 0;
	if (me.meter >= 100 && me.onGround && adx < 320 && foe.state !== "ko" && foe.invuln <= 0) return press(BTN.SUPER);
	const fm = foe.move ? MOVES[foe.move] : null;
	const reach = fm?.box ? fm.box.x + fm.box.w + 50 + (fm.driveVel ? 90 : 0) + (fm.rush ? 900 : 0) : 0;
	const threat = !!fm && !!fm.box && foe.moveFrame >= react && foe.moveFrame < fm.startup + fm.active && adx < reach;
	const ball = s.projectiles.some((p) => p.owner === 1 && (p.vx > 0 ? p.x < me.x : p.x > me.x) && Math.abs(p.x - me.x) < 170);
	if (threat || ball) return BTN.BLOCK | (fm?.height === "low" && !ball ? BTN.DOWN : 0);
	if (!foe.onGround && adx < 170 && foe.state !== "airstun") {
		if (me.specials.uppercut && adx < 120) return press(BTN.UP | BTN.SPECIAL);
		return BTN.BLOCK;
	}
	if (adx < 95) {
		if (foe.state === "airstun" || foe.state === "ko") return 0;
		return press(BTN.PUNCH);
	}
	return toward;
}
//#endregion
//#region src/games/brawl/art/paint/arena/neon-city-800.webp?url
var neon_city_800_default = new URL("neon-city-800-JIl2GZcy.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/arena/neon-city.webp?url
var neon_city_default = new URL("neon-city-DwUNJkOg.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/arena/rookie-yard-800.webp?url
var rookie_yard_800_default = new URL("rookie-yard-800-Dh_QLu7s.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/arena/rookie-yard.webp?url
var rookie_yard_default = new URL("rookie-yard-DJRPj5la.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/arena/sky-tower-800.webp?url
var sky_tower_800_default = new URL("sky-tower-800-D90SwdvX.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/arena/sky-tower.webp?url
var sky_tower_default = new URL("sky-tower-vzqaP6O6.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/back/garage-800.webp?url
var garage_800_default = new URL("garage-800-BJPJOdS9.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/back/garage.webp?url
var garage_default = new URL("garage-ODdS9zMX.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/back/ladder-800.webp?url
var ladder_800_default = new URL("ladder-800-DO3IzlVo.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/back/ladder.webp?url
var ladder_default = new URL("ladder-tQaJZn97.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/back/results-800.webp?url
var results_800_default = new URL("results-800-CnT6ELaH.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/back/results.webp?url
var results_default = new URL("results-DiHeN6WQ.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/guide/sue.webp?url
var sue_default = new URL("sue-BKF399nq.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/hero/robot.webp?url
var robot_default = new URL("robot-Bb8pvkkV.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/1/block.webp?url
var block_default$11 = new URL("block-DFdks22s.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/1/crouch.webp?url
var crouch_default$12 = new URL("crouch-C1P56za_.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/1/down.webp?url
var down_default$10 = new URL("down-BVLTXC5t.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/1/flykick.webp?url
var flykick_default$12 = new URL("flykick-LE6Pp8em.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/1/guard.webp?url
var guard_default$12 = new URL("guard-DplQXlsj.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/1/hit.webp?url
var hit_default$12 = new URL("hit-DED6Js-T.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/1/jump.webp?url
var jump_default$10 = new URL("jump-ZVNX8zch.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/1/punch.webp?url
var punch_default$12 = new URL("punch-UpA8igRH.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/1/throw.webp?url
var throw_default$12 = new URL("throw-CujlXmMb.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/1/win.webp?url
var win_default$12 = new URL("win-DREaDs51.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/10/block.webp?url
var block_default$10 = new URL("block-BGgYTgUt.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/10/crouch.webp?url
var crouch_default$11 = new URL("crouch-Bh78Jgb9.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/10/down.webp?url
var down_default$9 = new URL("down-DczLSsvf.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/10/flykick.webp?url
var flykick_default$11 = new URL("flykick-C3j7Z7V2.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/10/guard.webp?url
var guard_default$11 = new URL("guard-CJdI1cAQ.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/10/hit.webp?url
var hit_default$11 = new URL("hit-BD8OGoC7.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/10/jump.webp?url
var jump_default$9 = new URL("jump-BvMFTieD.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/10/kick.webp?url
var kick_default$9 = new URL("kick-C2WWL8Ls.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/10/punch.webp?url
var punch_default$11 = new URL("punch-CxIX_XXB.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/10/sweep.webp?url
var sweep_default$8 = new URL("sweep-DHZV8woY.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/10/throw.webp?url
var throw_default$11 = new URL("throw-DkDPA_05.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/10/win.webp?url
var win_default$11 = new URL("win-tMCya2KN.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/11/block.webp?url
var block_default$9 = new URL("block-BlkeyGCd.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/11/crouch.webp?url
var crouch_default$10 = new URL("crouch-DU7XhM2E.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/11/flykick.webp?url
var flykick_default$10 = new URL("flykick-DRHY-w2M.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/11/guard.webp?url
var guard_default$10 = new URL("guard-B9D-X3DD.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/11/hit.webp?url
var hit_default$10 = new URL("hit-DkNgixoi.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/11/jump.webp?url
var jump_default$8 = new URL("jump-C-S_lbhY.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/11/kick.webp?url
var kick_default$8 = new URL("kick-BtICwdLW.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/11/punch.webp?url
var punch_default$10 = new URL("punch-BoD_5LDN.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/11/sweep.webp?url
var sweep_default$7 = new URL("sweep-8ngfUCd7.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/11/throw.webp?url
var throw_default$10 = new URL("throw-DiEUZwji.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/11/win.webp?url
var win_default$10 = new URL("win-FAkHFugc.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/12/block.webp?url
var block_default$8 = new URL("block-D97Y_vG_.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/12/crouch.webp?url
var crouch_default$9 = new URL("crouch-DzenRU9V.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/12/flykick.webp?url
var flykick_default$9 = new URL("flykick-DrclQ-Mz.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/12/guard.webp?url
var guard_default$9 = new URL("guard-COtgPnK2.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/12/hit.webp?url
var hit_default$9 = new URL("hit-BGJhvoUV.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/12/punch.webp?url
var punch_default$9 = new URL("punch-DVkNjacR.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/12/throw.webp?url
var throw_default$9 = new URL("throw-qR9VoDyJ.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/12/win.webp?url
var win_default$9 = new URL("win-DegeZ9Mo.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/2/block.webp?url
var block_default$7 = new URL("block-CSm41957.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/2/crouch.webp?url
var crouch_default$8 = new URL("crouch-CCN0qibr.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/2/down.webp?url
var down_default$8 = new URL("down-Dvs6DR1C.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/2/flykick.webp?url
var flykick_default$8 = new URL("flykick-Bw2L8UuI.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/2/guard.webp?url
var guard_default$8 = new URL("guard-CE-QzXcB.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/2/hit.webp?url
var hit_default$8 = new URL("hit-pO6vYFTn.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/2/jump.webp?url
var jump_default$7 = new URL("jump-CqEX43iJ.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/2/kick.webp?url
var kick_default$7 = new URL("kick-OdLCwTkc.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/2/punch.webp?url
var punch_default$8 = new URL("punch-BAJg1Fei.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/2/sweep.webp?url
var sweep_default$6 = new URL("sweep-CJ62E_lQ.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/2/throw.webp?url
var throw_default$8 = new URL("throw-D12iQWTM.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/2/win.webp?url
var win_default$8 = new URL("win-DXGZKAWt.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/3/block.webp?url
var block_default$6 = new URL("block-CVxarHEO.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/3/crouch.webp?url
var crouch_default$7 = new URL("crouch-1mpBtoYQ.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/3/down.webp?url
var down_default$7 = new URL("down-DRYp9OSK.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/3/flykick.webp?url
var flykick_default$7 = new URL("flykick-CpoyVX7G.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/3/guard.webp?url
var guard_default$7 = new URL("guard-Cb7kRrh-.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/3/hit.webp?url
var hit_default$7 = new URL("hit-DBOKu2pF.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/3/jump.webp?url
var jump_default$6 = new URL("jump-D4QMw5uz.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/3/kick.webp?url
var kick_default$6 = new URL("kick-D5kVnRym.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/3/punch.webp?url
var punch_default$7 = new URL("punch-CEt2qugo.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/3/sweep.webp?url
var sweep_default$5 = new URL("sweep-2YELoFOM.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/3/throw.webp?url
var throw_default$7 = new URL("throw-CQYNo0ym.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/3/win.webp?url
var win_default$7 = new URL("win-Cpbj4uut.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/4/block.webp?url
var block_default$5 = new URL("block-CjOQ4b3y.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/4/crouch.webp?url
var crouch_default$6 = new URL("crouch-Br4zsGXT.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/4/down.webp?url
var down_default$6 = new URL("down-DZd_Y1mA.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/4/flykick.webp?url
var flykick_default$6 = new URL("flykick-lJlpDPEF.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/4/guard.webp?url
var guard_default$6 = new URL("guard-Co-LOcL-.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/4/hit.webp?url
var hit_default$6 = new URL("hit-DXtjuilb.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/4/jump.webp?url
var jump_default$5 = new URL("jump-BeOkN2mi.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/4/punch.webp?url
var punch_default$6 = new URL("punch-DRd1UAQo.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/4/sweep.webp?url
var sweep_default$4 = new URL("sweep-DIQwMsZr.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/4/throw.webp?url
var throw_default$6 = new URL("throw-Ch_krmV_.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/4/win.webp?url
var win_default$6 = new URL("win-Cbtko7_F.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/5/block.webp?url
var block_default$4 = new URL("block-DlqXzAb-.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/5/crouch.webp?url
var crouch_default$5 = new URL("crouch-DBQSbL9e.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/5/down.webp?url
var down_default$5 = new URL("down-BNGL6xNe.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/5/flykick.webp?url
var flykick_default$5 = new URL("flykick-DLFV_BhQ.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/5/guard.webp?url
var guard_default$5 = new URL("guard-DcAmZao8.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/5/hit.webp?url
var hit_default$5 = new URL("hit-hrSHuzLC.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/5/kick.webp?url
var kick_default$5 = new URL("kick-B44OVfwt.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/5/punch.webp?url
var punch_default$5 = new URL("punch-BbxLfEyg.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/5/sweep.webp?url
var sweep_default$3 = new URL("sweep-DJYEelda.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/5/throw.webp?url
var throw_default$5 = new URL("throw-BZ6xoD37.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/5/win.webp?url
var win_default$5 = new URL("win-ga6oPHHL.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/6/block.webp?url
var block_default$3 = new URL("block-BmiHjAQo.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/6/crouch.webp?url
var crouch_default$4 = new URL("crouch-CO0Yq8IR.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/6/down.webp?url
var down_default$4 = new URL("down-Db94wECg.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/6/flykick.webp?url
var flykick_default$4 = new URL("flykick-Bgqv7AZH.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/6/guard.webp?url
var guard_default$4 = new URL("guard-DZrZfqz3.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/6/hit.webp?url
var hit_default$4 = new URL("hit-C8L6W3J_.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/6/jump.webp?url
var jump_default$4 = new URL("jump-gZMXMwcC.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/6/kick.webp?url
var kick_default$4 = new URL("kick-DashiNQM.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/6/punch.webp?url
var punch_default$4 = new URL("punch-DYeqk70V.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/6/throw.webp?url
var throw_default$4 = new URL("throw-B0lmw-qP.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/6/win.webp?url
var win_default$4 = new URL("win-xvAqx0Fg.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/7/block.webp?url
var block_default$2 = new URL("block-D2kBakdR.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/7/crouch.webp?url
var crouch_default$3 = new URL("crouch-C5u-6JHL.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/7/down.webp?url
var down_default$3 = new URL("down-DFWbhm9_.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/7/flykick.webp?url
var flykick_default$3 = new URL("flykick-XJLf7sJJ.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/7/guard.webp?url
var guard_default$3 = new URL("guard-DpptDmU8.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/7/hit.webp?url
var hit_default$3 = new URL("hit-CrFDuMxY.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/7/jump.webp?url
var jump_default$3 = new URL("jump-C7X1Ucdi.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/7/kick.webp?url
var kick_default$3 = new URL("kick-J5wPbUBE.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/7/punch.webp?url
var punch_default$3 = new URL("punch-BbuUyxaM.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/7/sweep.webp?url
var sweep_default$2 = new URL("sweep-DsgbajRY.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/7/throw.webp?url
var throw_default$3 = new URL("throw-C7enrRwh.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/7/win.webp?url
var win_default$3 = new URL("win-BQpp4mMl.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/8/block.webp?url
var block_default$1 = new URL("block-BRFZwEiH.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/8/crouch.webp?url
var crouch_default$2 = new URL("crouch-BpBJEmch.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/8/down.webp?url
var down_default$2 = new URL("down-DhC9D6QW.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/8/flykick.webp?url
var flykick_default$2 = new URL("flykick-hKnqiIO_.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/8/guard.webp?url
var guard_default$2 = new URL("guard-CWRfpxkP.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/8/hit.webp?url
var hit_default$2 = new URL("hit-SyYxPkQo.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/8/jump.webp?url
var jump_default$2 = new URL("jump-r9YRKw99.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/8/kick.webp?url
var kick_default$2 = new URL("kick-C2wx6c6w.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/8/punch.webp?url
var punch_default$2 = new URL("punch-040tonQX.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/8/throw.webp?url
var throw_default$2 = new URL("throw-CiSxBngb.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/8/win.webp?url
var win_default$2 = new URL("win-BJXEgH_D.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/9/block.webp?url
var block_default = new URL("block-DADBlESv.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/9/crouch.webp?url
var crouch_default$1 = new URL("crouch-D2pZ2rRA.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/9/down.webp?url
var down_default$1 = new URL("down-BSa1GJ64.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/9/flykick.webp?url
var flykick_default$1 = new URL("flykick-DHaUtJXl.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/9/guard.webp?url
var guard_default$1 = new URL("guard-BxqdY4FE.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/9/hit.webp?url
var hit_default$1 = new URL("hit-C79HjpiO.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/9/jump.webp?url
var jump_default$1 = new URL("jump-C8eJb45X.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/9/kick.webp?url
var kick_default$1 = new URL("kick-BI_GGpXY.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/9/punch.webp?url
var punch_default$1 = new URL("punch-BDln_8T5.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/9/sweep.webp?url
var sweep_default$1 = new URL("sweep-DP2KBEVy.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/9/throw.webp?url
var throw_default$1 = new URL("throw-CCawvyof.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/9/win.webp?url
var win_default$1 = new URL("win-DbwiiSvV.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/hero/crouch.webp?url
var crouch_default = new URL("crouch-DbBEPcp9.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/hero/down.webp?url
var down_default = new URL("down-H6YZ-nfK.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/hero/flykick.webp?url
var flykick_default = new URL("flykick-DMlP4PPp.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/hero/guard.webp?url
var guard_default = new URL("guard-BmOEar-A.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/hero/hit.webp?url
var hit_default = new URL("hit-BE4XqQVt.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/hero/jump.webp?url
var jump_default = new URL("jump-CUxdgnNY.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/hero/kick.webp?url
var kick_default = new URL("kick-B-X9J1mr.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/hero/punch.webp?url
var punch_default = new URL("punch-C1Q2gf9Q.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/hero/sweep.webp?url
var sweep_default = new URL("sweep-B3e-lxN_.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/hero/throw.webp?url
var throw_default = new URL("throw-CVn0bwx0.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/poses/hero/win.webp?url
var win_default = new URL("win-7ZhxEdLR.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/rivals/1.webp?url
var _1_default = new URL("1-8KPhChKh.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/rivals/10.webp?url
var _10_default = new URL("10-i6s9jYUn.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/rivals/11.webp?url
var _11_default = new URL("11-BiYRyTb7.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/rivals/12.webp?url
var _12_default = new URL("12-D9GyJ5zF.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/rivals/2.webp?url
var _2_default = new URL("2-D3lYe6Rr.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/rivals/3.webp?url
var _3_default = new URL("3-YqEWvt5X.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/rivals/4.webp?url
var _4_default = new URL("4-DUVX9Ip4.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/rivals/5.webp?url
var _5_default = new URL("5-D2yc_QV2.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/rivals/6.webp?url
var _6_default = new URL("6-ijN9QN-S.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/rivals/7.webp?url
var _7_default = new URL("7-DT7FJl1F.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/rivals/8.webp?url
var _8_default = new URL("8-CJ2DpMyW.webp", import.meta.url).href;
//#endregion
//#region src/games/brawl/art/paint/rivals/9.webp?url
var _9_default = new URL("9-CoxWFQzN.webp", import.meta.url).href;
var frames_default$12 = {
	block: { "head": [333, 132] },
	crouch: { "head": [299, 191] },
	down: { "head": [320, 235] },
	flykick: { "head": [379, 165] },
	guard: { "head": [305, 131] },
	hit: { "head": [342, 132] },
	jump: { "head": [281, 150] },
	punch: { "head": [252, 133] },
	"throw": { "head": [204, 132] },
	win: { "head": [280, 142] }
};
var frames_default$11 = {
	block: { "head": [306, 84] },
	crouch: { "head": [299, 227] },
	down: { "head": [358, 342] },
	flykick: { "head": [357, 186] },
	guard: { "head": [295, 132] },
	hit: { "head": [334, 132] },
	jump: { "head": [309, 150] },
	kick: { "head": [275, 129] },
	punch: { "head": [301, 132] },
	sweep: { "head": [344, 186] },
	"throw": { "head": [291, 257] },
	win: { "head": [290, 93] }
};
var frames_default$10 = {
	block: { "head": [308, 132] },
	crouch: { "head": [311, 186] },
	flykick: { "head": [358, 189] },
	guard: { "head": [314, 132] },
	hit: { "head": [346, 132] },
	jump: { "head": [263, 150] },
	kick: { "head": [353, 132] },
	punch: { "head": [304, 132] },
	sweep: { "head": [347, 187] },
	"throw": { "head": [299, 132] },
	win: { "head": [282, 96] }
};
var frames_default$9 = {
	block: { "head": [217, 132] },
	crouch: { "head": [237, 186] },
	flykick: { "head": [295, 165] },
	guard: { "head": [317, 132] },
	hit: { "head": [267, 132] },
	punch: { "head": [265, 132] },
	"throw": { "head": [213, 132] },
	win: { "head": [246, 96] }
};
var frames_default$8 = {
	block: { "head": [337, 132] },
	crouch: { "head": [326, 186] },
	down: { "head": [294, 341] },
	flykick: { "head": [358, 188] },
	guard: { "head": [308, 129] },
	hit: { "head": [247, 132] },
	jump: { "head": [253, 150] },
	kick: { "head": [259, 132] },
	punch: { "head": [245, 132] },
	sweep: { "head": [328, 188] },
	"throw": { "head": [303, 126] },
	win: { "head": [327, 132] }
};
var frames_default$7 = {
	block: { "head": [225, 132] },
	crouch: { "head": [306, 199] },
	down: { "head": [320, 192] },
	flykick: { "head": [402, 124] },
	guard: { "head": [290, 132] },
	hit: { "head": [406, 132] },
	jump: { "head": [364, 135] },
	kick: { "head": [265, 132] },
	punch: { "head": [272, 129] },
	sweep: { "head": [279, 233] },
	"throw": { "head": [157, 132] },
	win: { "head": [299, 142] }
};
var frames_default$6 = {
	block: { "head": [242, 132] },
	crouch: { "head": [331, 243] },
	down: { "head": [306, 341] },
	flykick: { "head": [320, 184] },
	guard: { "head": [302, 133] },
	hit: { "head": [253, 127] },
	jump: { "head": [444, 150] },
	punch: { "head": [359, 131] },
	sweep: { "head": [357, 233] },
	"throw": { "head": [189, 128] },
	win: { "head": [284, 127] }
};
var frames_default$5 = {
	block: { "head": [307, 132] },
	crouch: { "head": [308, 186] },
	down: { "head": [259, 348] },
	flykick: { "head": [369, 188] },
	guard: { "head": [280, 122] },
	hit: { "head": [401, 132] },
	kick: { "head": [251, 132] },
	punch: { "head": [303, 132] },
	sweep: { "head": [348, 183] },
	"throw": { "head": [140, 88] },
	win: { "head": [230, 96] }
};
var frames_default$4 = {
	block: { "head": [308, 132] },
	crouch: { "head": [303, 186] },
	down: { "head": [320, 184] },
	flykick: { "head": [389, 184] },
	guard: { "head": [294, 124] },
	hit: { "head": [283, 132] },
	jump: { "head": [367, 174] },
	kick: { "head": [261, 134] },
	punch: { "head": [354, 152] },
	"throw": { "head": [178, 132] },
	win: { "head": [217, 156] }
};
var frames_default$3 = {
	block: { "head": [292, 132] },
	crouch: { "head": [310, 189] },
	down: { "head": [332, 341] },
	flykick: { "head": [304, 176] },
	guard: { "head": [249, 121] },
	hit: { "head": [322, 132] },
	jump: { "head": [237, 150] },
	kick: { "head": [180, 132] },
	punch: { "head": [250, 132] },
	sweep: { "head": [308, 233] },
	"throw": { "head": [214, 132] },
	win: { "head": [203, 96] }
};
var frames_default$2 = {
	block: { "head": [346, 132] },
	crouch: { "head": [333, 172] },
	down: { "head": [228, 341] },
	flykick: { "head": [345, 168] },
	guard: { "head": [318, 132] },
	hit: { "head": [380, 132] },
	jump: { "head": [325, 166] },
	kick: { "head": [309, 128] },
	punch: { "head": [384, 169] },
	"throw": { "head": [325, 116] },
	win: { "head": [428, 115] }
};
var frames_default$1 = {
	block: { "head": [240, 132] },
	crouch: { "head": [277, 236] },
	down: { "head": [313, 328] },
	flykick: { "head": [320, 186] },
	guard: { "head": [310, 148] },
	hit: { "head": [292, 132] },
	jump: { "head": [299, 150] },
	kick: { "head": [255, 129] },
	punch: { "head": [226, 132] },
	sweep: { "head": [378, 178] },
	"throw": { "head": [280, 136] },
	win: { "head": [201, 96] }
};
var frames_default = {
	crouch: { "head": [320, 223] },
	down: { "head": [247, 339] },
	flykick: { "head": [383, 186] },
	guard: { "head": [300, 133] },
	hit: { "head": [269, 132] },
	jump: { "head": [250, 150] },
	kick: { "head": [264, 125] },
	punch: { "head": [230, 132] },
	sweep: { "head": [356, 188] },
	"throw": { "head": [223, 132] },
	win: { "head": [372, 131] }
};
//#endregion
//#region src/games/brawl/art.ts
var FILES = /* #__PURE__ */ Object.assign({
	"./art/paint/arena/neon-city-800.webp": neon_city_800_default,
	"./art/paint/arena/neon-city.webp": neon_city_default,
	"./art/paint/arena/rookie-yard-800.webp": rookie_yard_800_default,
	"./art/paint/arena/rookie-yard.webp": rookie_yard_default,
	"./art/paint/arena/sky-tower-800.webp": sky_tower_800_default,
	"./art/paint/arena/sky-tower.webp": sky_tower_default,
	"./art/paint/back/garage-800.webp": garage_800_default,
	"./art/paint/back/garage.webp": garage_default,
	"./art/paint/back/ladder-800.webp": ladder_800_default,
	"./art/paint/back/ladder.webp": ladder_default,
	"./art/paint/back/results-800.webp": results_800_default,
	"./art/paint/back/results.webp": results_default,
	"./art/paint/guide/sue.webp": sue_default,
	"./art/paint/hero/robot.webp": robot_default,
	"./art/paint/poses/1/block.webp": block_default$11,
	"./art/paint/poses/1/crouch.webp": crouch_default$12,
	"./art/paint/poses/1/down.webp": down_default$10,
	"./art/paint/poses/1/flykick.webp": flykick_default$12,
	"./art/paint/poses/1/guard.webp": guard_default$12,
	"./art/paint/poses/1/hit.webp": hit_default$12,
	"./art/paint/poses/1/jump.webp": jump_default$10,
	"./art/paint/poses/1/punch.webp": punch_default$12,
	"./art/paint/poses/1/throw.webp": throw_default$12,
	"./art/paint/poses/1/win.webp": win_default$12,
	"./art/paint/poses/10/block.webp": block_default$10,
	"./art/paint/poses/10/crouch.webp": crouch_default$11,
	"./art/paint/poses/10/down.webp": down_default$9,
	"./art/paint/poses/10/flykick.webp": flykick_default$11,
	"./art/paint/poses/10/guard.webp": guard_default$11,
	"./art/paint/poses/10/hit.webp": hit_default$11,
	"./art/paint/poses/10/jump.webp": jump_default$9,
	"./art/paint/poses/10/kick.webp": kick_default$9,
	"./art/paint/poses/10/punch.webp": punch_default$11,
	"./art/paint/poses/10/sweep.webp": sweep_default$8,
	"./art/paint/poses/10/throw.webp": throw_default$11,
	"./art/paint/poses/10/win.webp": win_default$11,
	"./art/paint/poses/11/block.webp": block_default$9,
	"./art/paint/poses/11/crouch.webp": crouch_default$10,
	"./art/paint/poses/11/flykick.webp": flykick_default$10,
	"./art/paint/poses/11/guard.webp": guard_default$10,
	"./art/paint/poses/11/hit.webp": hit_default$10,
	"./art/paint/poses/11/jump.webp": jump_default$8,
	"./art/paint/poses/11/kick.webp": kick_default$8,
	"./art/paint/poses/11/punch.webp": punch_default$10,
	"./art/paint/poses/11/sweep.webp": sweep_default$7,
	"./art/paint/poses/11/throw.webp": throw_default$10,
	"./art/paint/poses/11/win.webp": win_default$10,
	"./art/paint/poses/12/block.webp": block_default$8,
	"./art/paint/poses/12/crouch.webp": crouch_default$9,
	"./art/paint/poses/12/flykick.webp": flykick_default$9,
	"./art/paint/poses/12/guard.webp": guard_default$9,
	"./art/paint/poses/12/hit.webp": hit_default$9,
	"./art/paint/poses/12/punch.webp": punch_default$9,
	"./art/paint/poses/12/throw.webp": throw_default$9,
	"./art/paint/poses/12/win.webp": win_default$9,
	"./art/paint/poses/2/block.webp": block_default$7,
	"./art/paint/poses/2/crouch.webp": crouch_default$8,
	"./art/paint/poses/2/down.webp": down_default$8,
	"./art/paint/poses/2/flykick.webp": flykick_default$8,
	"./art/paint/poses/2/guard.webp": guard_default$8,
	"./art/paint/poses/2/hit.webp": hit_default$8,
	"./art/paint/poses/2/jump.webp": jump_default$7,
	"./art/paint/poses/2/kick.webp": kick_default$7,
	"./art/paint/poses/2/punch.webp": punch_default$8,
	"./art/paint/poses/2/sweep.webp": sweep_default$6,
	"./art/paint/poses/2/throw.webp": throw_default$8,
	"./art/paint/poses/2/win.webp": win_default$8,
	"./art/paint/poses/3/block.webp": block_default$6,
	"./art/paint/poses/3/crouch.webp": crouch_default$7,
	"./art/paint/poses/3/down.webp": down_default$7,
	"./art/paint/poses/3/flykick.webp": flykick_default$7,
	"./art/paint/poses/3/guard.webp": guard_default$7,
	"./art/paint/poses/3/hit.webp": hit_default$7,
	"./art/paint/poses/3/jump.webp": jump_default$6,
	"./art/paint/poses/3/kick.webp": kick_default$6,
	"./art/paint/poses/3/punch.webp": punch_default$7,
	"./art/paint/poses/3/sweep.webp": sweep_default$5,
	"./art/paint/poses/3/throw.webp": throw_default$7,
	"./art/paint/poses/3/win.webp": win_default$7,
	"./art/paint/poses/4/block.webp": block_default$5,
	"./art/paint/poses/4/crouch.webp": crouch_default$6,
	"./art/paint/poses/4/down.webp": down_default$6,
	"./art/paint/poses/4/flykick.webp": flykick_default$6,
	"./art/paint/poses/4/guard.webp": guard_default$6,
	"./art/paint/poses/4/hit.webp": hit_default$6,
	"./art/paint/poses/4/jump.webp": jump_default$5,
	"./art/paint/poses/4/punch.webp": punch_default$6,
	"./art/paint/poses/4/sweep.webp": sweep_default$4,
	"./art/paint/poses/4/throw.webp": throw_default$6,
	"./art/paint/poses/4/win.webp": win_default$6,
	"./art/paint/poses/5/block.webp": block_default$4,
	"./art/paint/poses/5/crouch.webp": crouch_default$5,
	"./art/paint/poses/5/down.webp": down_default$5,
	"./art/paint/poses/5/flykick.webp": flykick_default$5,
	"./art/paint/poses/5/guard.webp": guard_default$5,
	"./art/paint/poses/5/hit.webp": hit_default$5,
	"./art/paint/poses/5/kick.webp": kick_default$5,
	"./art/paint/poses/5/punch.webp": punch_default$5,
	"./art/paint/poses/5/sweep.webp": sweep_default$3,
	"./art/paint/poses/5/throw.webp": throw_default$5,
	"./art/paint/poses/5/win.webp": win_default$5,
	"./art/paint/poses/6/block.webp": block_default$3,
	"./art/paint/poses/6/crouch.webp": crouch_default$4,
	"./art/paint/poses/6/down.webp": down_default$4,
	"./art/paint/poses/6/flykick.webp": flykick_default$4,
	"./art/paint/poses/6/guard.webp": guard_default$4,
	"./art/paint/poses/6/hit.webp": hit_default$4,
	"./art/paint/poses/6/jump.webp": jump_default$4,
	"./art/paint/poses/6/kick.webp": kick_default$4,
	"./art/paint/poses/6/punch.webp": punch_default$4,
	"./art/paint/poses/6/throw.webp": throw_default$4,
	"./art/paint/poses/6/win.webp": win_default$4,
	"./art/paint/poses/7/block.webp": block_default$2,
	"./art/paint/poses/7/crouch.webp": crouch_default$3,
	"./art/paint/poses/7/down.webp": down_default$3,
	"./art/paint/poses/7/flykick.webp": flykick_default$3,
	"./art/paint/poses/7/guard.webp": guard_default$3,
	"./art/paint/poses/7/hit.webp": hit_default$3,
	"./art/paint/poses/7/jump.webp": jump_default$3,
	"./art/paint/poses/7/kick.webp": kick_default$3,
	"./art/paint/poses/7/punch.webp": punch_default$3,
	"./art/paint/poses/7/sweep.webp": sweep_default$2,
	"./art/paint/poses/7/throw.webp": throw_default$3,
	"./art/paint/poses/7/win.webp": win_default$3,
	"./art/paint/poses/8/block.webp": block_default$1,
	"./art/paint/poses/8/crouch.webp": crouch_default$2,
	"./art/paint/poses/8/down.webp": down_default$2,
	"./art/paint/poses/8/flykick.webp": flykick_default$2,
	"./art/paint/poses/8/guard.webp": guard_default$2,
	"./art/paint/poses/8/hit.webp": hit_default$2,
	"./art/paint/poses/8/jump.webp": jump_default$2,
	"./art/paint/poses/8/kick.webp": kick_default$2,
	"./art/paint/poses/8/punch.webp": punch_default$2,
	"./art/paint/poses/8/throw.webp": throw_default$2,
	"./art/paint/poses/8/win.webp": win_default$2,
	"./art/paint/poses/9/block.webp": block_default,
	"./art/paint/poses/9/crouch.webp": crouch_default$1,
	"./art/paint/poses/9/down.webp": down_default$1,
	"./art/paint/poses/9/flykick.webp": flykick_default$1,
	"./art/paint/poses/9/guard.webp": guard_default$1,
	"./art/paint/poses/9/hit.webp": hit_default$1,
	"./art/paint/poses/9/jump.webp": jump_default$1,
	"./art/paint/poses/9/kick.webp": kick_default$1,
	"./art/paint/poses/9/punch.webp": punch_default$1,
	"./art/paint/poses/9/sweep.webp": sweep_default$1,
	"./art/paint/poses/9/throw.webp": throw_default$1,
	"./art/paint/poses/9/win.webp": win_default$1,
	"./art/paint/poses/hero/crouch.webp": crouch_default,
	"./art/paint/poses/hero/down.webp": down_default,
	"./art/paint/poses/hero/flykick.webp": flykick_default,
	"./art/paint/poses/hero/guard.webp": guard_default,
	"./art/paint/poses/hero/hit.webp": hit_default,
	"./art/paint/poses/hero/jump.webp": jump_default,
	"./art/paint/poses/hero/kick.webp": kick_default,
	"./art/paint/poses/hero/punch.webp": punch_default,
	"./art/paint/poses/hero/sweep.webp": sweep_default,
	"./art/paint/poses/hero/throw.webp": throw_default,
	"./art/paint/poses/hero/win.webp": win_default,
	"./art/paint/rivals/1.webp": _1_default,
	"./art/paint/rivals/10.webp": _10_default,
	"./art/paint/rivals/11.webp": _11_default,
	"./art/paint/rivals/12.webp": _12_default,
	"./art/paint/rivals/2.webp": _2_default,
	"./art/paint/rivals/3.webp": _3_default,
	"./art/paint/rivals/4.webp": _4_default,
	"./art/paint/rivals/5.webp": _5_default,
	"./art/paint/rivals/6.webp": _6_default,
	"./art/paint/rivals/7.webp": _7_default,
	"./art/paint/rivals/8.webp": _8_default,
	"./art/paint/rivals/9.webp": _9_default
});
var artUrl = (path) => FILES[`./art/paint/${path}.webp`];
var screenUrl = (name, small = false) => small && artUrl(`back/${name}-800`) || artUrl(`back/${name}`);
var ARENAS = [
	"rookie-yard",
	"neon-city",
	"sky-tower"
];
/** A rival's painted portrait (1 to 12). */
var rivalUrl = (n) => artUrl(`rivals/${n}`);
var cache = /* @__PURE__ */ new Map();
/** A loaded picture ready to draw, or null (not loaded yet, missing, or no DOM). Starts the download the first time. */
function picture(path) {
	if (typeof Image === "undefined") return null;
	let img = cache.get(path);
	if (img === void 0) {
		const url = artUrl(path);
		if (!url) {
			cache.set(path, null);
			return null;
		}
		img = new Image();
		img.decoding = "async";
		img.src = url;
		cache.set(path, img);
	}
	return img && img.complete && img.naturalWidth > 0 ? img : null;
}
/** The painted arena of a league as a loaded picture, or null. */
var arenaPicture = (league) => picture(`arena/${ARENAS[Math.max(0, Math.min(2, league - 1))]}`);
/** Starts downloading pictures, so they are ready when the fight needs them. */
function preload(paths) {
	for (const p of paths) picture(p);
}
/** Each robot's painted pose frames (art/paint/poses/<robot>/<pose>.webp, scripts/brawl-poses.py) and their head points. */
var POSE_NAMES = [
	"guard",
	"punch",
	"kick",
	"hit",
	"crouch",
	"sweep",
	"jump",
	"flykick",
	"block",
	"throw",
	"down",
	"win"
];
/** Every frame sits on a 640 x 512 canvas with the feet's middle at (320, 492) and a standing robot 360 px tall. */
var POSE_CANVAS = {
	w: 640,
	h: 512,
	ax: 320,
	ay: 492,
	stand: 360
};
var POSE_INFO = /* #__PURE__ */ Object.assign({
	"./art/paint/poses/1/frames.json": frames_default$12,
	"./art/paint/poses/10/frames.json": frames_default$11,
	"./art/paint/poses/11/frames.json": frames_default$10,
	"./art/paint/poses/12/frames.json": frames_default$9,
	"./art/paint/poses/2/frames.json": frames_default$8,
	"./art/paint/poses/3/frames.json": frames_default$7,
	"./art/paint/poses/4/frames.json": frames_default$6,
	"./art/paint/poses/5/frames.json": frames_default$5,
	"./art/paint/poses/6/frames.json": frames_default$4,
	"./art/paint/poses/7/frames.json": frames_default$3,
	"./art/paint/poses/8/frames.json": frames_default$2,
	"./art/paint/poses/9/frames.json": frames_default$1,
	"./art/paint/poses/hero/frames.json": frames_default
});
/** A robot's pose info (head points), or undefined when its poses aren't painted. */
var poseInfo = (robot) => POSE_INFO[`./art/paint/poses/${robot}/frames.json`];
//#endregion
//#region src/games/brawl/effects.ts
var MAX_PARTS = 260;
var rnd = (a, b) => a + Math.random() * (b - a);
var Fx = class {
	reduced;
	parts = [];
	words = [];
	constructor(reduced = false) {
		this.reduced = reduced;
	}
	add(p) {
		if (this.parts.length >= MAX_PARTS) this.parts.shift();
		this.parts.push({
			vx: 0,
			vy: 0,
			r: 4,
			grav: .4,
			drag: .96,
			rot: 0,
			spin: 0,
			max: p.life,
			...p
		});
	}
	n(count) {
		return this.reduced ? Math.ceil(count / 3) : count;
	}
	/** A hit's contact point: sparks, a ring; blocked hits are blue and small. */
	hit(x, y, heavy, blocked, dir) {
		const colour = blocked ? "#9fd8ff" : heavy ? "#ffd23a" : "#fff1a8";
		for (let i = 0; i < this.n(blocked ? 8 : heavy ? 22 : 14); i++) {
			const a = rnd(0, Math.PI * 2);
			const s = rnd(1.5, blocked ? 5 : heavy ? 11 : 8);
			this.add({
				kind: "spark",
				x,
				y,
				vx: Math.cos(a) * s + dir * 2,
				vy: Math.sin(a) * s - 1,
				life: rnd(12, 24),
				r: rnd(2, heavy ? 6 : 4),
				colour,
				grav: .4,
				drag: .95
			});
		}
		this.add({
			kind: "ring",
			x,
			y,
			life: blocked ? 10 : 14,
			r: blocked ? 6 : 8,
			colour: blocked ? "#bfe4ff" : "#ffffff",
			grav: 0,
			drag: 1
		});
		if (!blocked) for (let i = 0; i < this.n(heavy ? 5 : 2); i++) this.add({
			kind: "gear",
			x,
			y,
			vx: rnd(-6, 6),
			vy: rnd(-9, -2),
			life: rnd(24, 40),
			r: rnd(5, 8),
			colour: i % 2 ? "#c9d1d9" : "#ffb02a",
			grav: .55,
			drag: .98,
			spin: rnd(-.4, .4)
		});
	}
	/** A robot powers down: bolts, springs and gears fly out, then a puff of smoke. */
	powerDown(x, y) {
		for (let i = 0; i < this.n(26); i++) {
			const kind = i % 3 === 0 ? "spring" : "bolt";
			this.add({
				kind,
				x: x + rnd(-14, 14),
				y: y - rnd(40, 120),
				vx: rnd(-7, 7),
				vy: rnd(-13, -3),
				life: rnd(50, 90),
				r: rnd(6, 10),
				colour: i % 4 === 0 ? "#ffd23a" : i % 4 === 1 ? "#c9d1d9" : i % 4 === 2 ? "#ff8a1f" : "#7be0ff",
				grav: .5,
				drag: .99,
				spin: rnd(-.35, .35)
			});
		}
		this.ring(x, y - 70, "#ffffff", 10);
		for (let i = 0; i < this.n(10); i++) this.add({
			kind: "dust",
			x: x + rnd(-24, 24),
			y: y - rnd(20, 100),
			vx: rnd(-1, 1),
			vy: rnd(-2.5, -.6),
			life: rnd(30, 50),
			r: rnd(8, 16),
			colour: "#6a6480",
			grav: -.04,
			drag: .97
		});
	}
	ring(x, y, colour = "#ffffff", r = 8) {
		this.add({
			kind: "ring",
			x,
			y,
			life: 16,
			r,
			colour,
			grav: 0,
			drag: 1
		});
	}
	dust(x, y, power = 4) {
		for (let i = 0; i < this.n(4 + power); i++) this.add({
			kind: "dust",
			x: x + rnd(-16, 16),
			y: y - 2,
			vx: rnd(-2.6, 2.6),
			vy: rnd(-2.2, -.4),
			life: rnd(12, 24),
			r: rnd(3, 7),
			colour: "#9a8fc0",
			grav: .12,
			drag: .93
		});
	}
	/** A Spark Ball's tail. */
	trail(x, y, colour) {
		this.add({
			kind: "spark",
			x: x + rnd(-4, 4),
			y: y + rnd(-6, 6),
			vx: rnd(-.6, .6),
			vy: rnd(-1, .4),
			life: rnd(8, 14),
			r: rnd(3, 6),
			colour,
			grav: 0,
			drag: .9
		});
	}
	/** The Super's rush: speed streaks behind the robot. */
	streaks(x, y, dir) {
		for (let i = 0; i < this.n(3); i++) this.add({
			kind: "streak",
			x: x - dir * rnd(10, 40),
			y: y - rnd(20, 150),
			vx: -dir * rnd(6, 12),
			life: rnd(8, 14),
			r: rnd(18, 40),
			colour: i % 2 ? "#ffe680" : "#ff9ad8",
			grav: 0,
			drag: 1
		});
	}
	confetti(count, colours) {
		for (let i = 0; i < this.n(count * 6); i++) this.add({
			kind: "confetti",
			x: rnd(80, 880),
			y: rnd(-60, 0),
			vx: rnd(-1.5, 1.5),
			vy: rnd(1, 4),
			life: rnd(60, 110),
			r: rnd(5, 9),
			colour: colours[i % colours.length],
			grav: .04,
			drag: .995,
			spin: rnd(-.2, .2)
		});
	}
	/** A floating word ("3 HITS!"). */
	text(text, x, y, colour = "#ffe680", size = 34) {
		if (this.words.length > 6) this.words.shift();
		this.words.push({
			text,
			x,
			y,
			life: 46,
			max: 46,
			colour,
			size
		});
	}
	/** One drawing frame at 60 steps a second; `dt` in steps (1 = one step). */
	update(dt) {
		for (const p of this.parts) {
			if (p.kind === "ring") p.r += 3.4 * dt;
			else if (p.kind === "streak") p.x += p.vx * dt;
			else {
				p.x += p.vx * dt;
				p.y += p.vy * dt;
				p.vy += p.grav * dt;
				p.vx *= Math.pow(p.drag, dt);
				p.rot += p.spin * dt;
				if ((p.kind === "bolt" || p.kind === "spring" || p.kind === "gear") && p.y > 458) {
					p.y = 458;
					p.vy *= -.35;
					p.vx *= .7;
					p.spin *= .6;
				}
			}
			p.life -= dt;
		}
		this.parts = this.parts.filter((p) => p.life > 0);
		for (const w of this.words) {
			w.life -= dt;
			w.y -= .7 * dt;
		}
		this.words = this.words.filter((w) => w.life > 0);
	}
	draw(ctx) {
		for (const p of this.parts) {
			const a = Math.max(0, p.life / p.max);
			ctx.globalAlpha = p.kind === "dust" ? a * .5 : a;
			ctx.fillStyle = p.colour;
			ctx.strokeStyle = p.colour;
			switch (p.kind) {
				case "ring":
					ctx.lineWidth = 3;
					ctx.beginPath();
					ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
					ctx.stroke();
					break;
				case "streak":
					ctx.lineWidth = 3;
					ctx.beginPath();
					ctx.moveTo(p.x, p.y);
					ctx.lineTo(p.x - Math.sign(p.vx) * p.r, p.y);
					ctx.stroke();
					break;
				case "bolt":
				case "gear":
				case "confetti":
					ctx.save();
					ctx.translate(p.x, p.y);
					ctx.rotate(p.rot);
					if (p.kind === "gear") {
						ctx.beginPath();
						for (let i = 0; i < 8; i++) {
							const ang = i / 8 * Math.PI * 2;
							ctx.lineTo(Math.cos(ang) * p.r, Math.sin(ang) * p.r);
							ctx.lineTo(Math.cos(ang + .2) * p.r * .7, Math.sin(ang + .2) * p.r * .7);
						}
						ctx.fill();
					} else if (p.kind === "bolt") {
						ctx.fillRect(-p.r, -p.r * .35, p.r * 2, p.r * .7);
						ctx.fillStyle = "rgba(0,0,0,0.35)";
						ctx.fillRect(p.r * .3, -p.r * .35, p.r * .25, p.r * .7);
						ctx.fillStyle = p.colour;
						ctx.beginPath();
						ctx.arc(-p.r, 0, p.r * .55, 0, Math.PI * 2);
						ctx.fill();
					} else ctx.fillRect(-p.r, -p.r * .4, p.r * 2, p.r * .8);
					ctx.restore();
					break;
				case "spring":
					ctx.save();
					ctx.translate(p.x, p.y);
					ctx.rotate(p.rot);
					ctx.lineWidth = 2.5;
					ctx.beginPath();
					for (let i = 0; i <= 12; i++) ctx.lineTo(-p.r + i / 12 * p.r * 2, (i % 2 ? -1 : 1) * p.r * .45);
					ctx.stroke();
					ctx.restore();
					break;
				default:
					ctx.beginPath();
					ctx.arc(p.x, p.y, Math.max(.5, p.kind === "dust" ? p.r * (2 - a) : p.r * a), 0, Math.PI * 2);
					ctx.fill();
			}
		}
		ctx.globalAlpha = 1;
		for (const w of this.words) {
			ctx.globalAlpha = Math.min(1, w.life / w.max * 2);
			ctx.font = `900 ${w.size}px "Trebuchet MS", system-ui, sans-serif`;
			ctx.textAlign = "center";
			ctx.lineWidth = 6;
			ctx.strokeStyle = "#3a0a58";
			ctx.strokeText(w.text, w.x, w.y);
			ctx.fillStyle = w.colour;
			ctx.fillText(w.text, w.x, w.y);
		}
		ctx.globalAlpha = 1;
	}
	clear() {
		this.parts = [];
		this.words = [];
	}
};
var KEY_BITS = {
	a: BTN.LEFT,
	arrowleft: BTN.LEFT,
	d: BTN.RIGHT,
	arrowright: BTN.RIGHT,
	w: BTN.UP,
	arrowup: BTN.UP,
	s: BTN.DOWN,
	arrowdown: BTN.DOWN,
	z: BTN.PUNCH,
	x: BTN.KICK,
	c: BTN.SPECIAL,
	v: BTN.BLOCK,
	shift: BTN.BLOCK,
	" ": BTN.SUPER,
	enter: BTN.SUPER,
	j: BTN.PUNCH,
	k: BTN.KICK,
	l: BTN.BLOCK,
	i: BTN.SPECIAL,
	u: BTN.SUPER
};
/**
* Hold back to block, like most fighting games: while the rival is mid-move or its Spark Ball is flying, holding the arrow away
* from the rival adds the block bit. Only the mask changes, so the rules and the server's replay stay the same.
*/
function backBlock(mask, face, rivalAttacking) {
	const back = face === 1 ? BTN.LEFT : BTN.RIGHT;
	return rivalAttacking && mask & back ? mask | BTN.BLOCK : mask;
}
/** The input bit a key presses, or 0. */
var keyBit = (e) => KEY_BITS[e.key.toLowerCase()] ?? 0;
var ALL = Object.values(BTN);
var Hands = class {
	keys = /* @__PURE__ */ new Map();
	/** Touch: each finger's id -> the bits it holds (a D-pad finger can hold two directions). */
	touch = /* @__PURE__ */ new Map();
	tap = /* @__PURE__ */ new Map();
	keyDown(key, bit) {
		this.keys.set(key, bit);
		this.tap.set(bit, 3);
	}
	keyUp(key) {
		this.keys.delete(key);
	}
	/** A finger holds these bits (0 lets go). */
	hold(id, bits) {
		const had = this.touch.get(id) ?? 0;
		if (bits === 0) this.touch.delete(id);
		else this.touch.set(id, bits);
		for (const b of ALL) if (bits & b && !(had & b)) this.tap.set(b, 3);
	}
	/** Everything let go (the window lost focus, the fight paused). */
	clear() {
		this.keys.clear();
		this.touch.clear();
		this.tap.clear();
	}
	/** The bits held right now (not counting the tap hold-over). */
	get held() {
		let m = 0;
		for (const b of this.keys.values()) m |= b;
		for (const b of this.touch.values()) m |= b;
		return m;
	}
	/** One step's mask. */
	mask() {
		let m = this.held;
		for (const [b, n] of this.tap) {
			m |= b;
			if (n <= 1) this.tap.delete(b);
			else this.tap.set(b, n - 1);
		}
		return m;
	}
	get active() {
		return this.held !== 0;
	}
};
//#endregion
//#region src/games/brawl/Pad.tsx
/**
* The touch pad (docs/BRAWL-PLAN.md section 6): a D-pad on the left (← → ↑ ↓, a finger can slide to a corner for a diagonal),
* Punch, Kick, Block and Special on the right and a big glowing SUPER. Every finger is its own pointer, so several buttons work
* at once. The pad only feeds the Hands (hands.ts); the fight reads them.
*/
var import_jsx_runtime = require_jsx_runtime();
/** Which directions a point inside the D-pad (-1..1 each way from its middle) holds. */
function dpadBits(x, y) {
	let m = 0;
	if (x < -.28) m |= BTN.LEFT;
	else if (x > .28) m |= BTN.RIGHT;
	if (y < -.28) m |= BTN.UP;
	else if (y > .28) m |= BTN.DOWN;
	return m;
}
function DPad({ hands }) {
	const [bits, setBits] = (0, import_react.useState)(0);
	const box = (0, import_react.useRef)(null);
	const read = (e) => {
		const r = box.current.getBoundingClientRect();
		return dpadBits((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1);
	};
	const set = (e, b) => {
		hands.hold(e.pointerId, b);
		setBits(b);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: box,
		className: "bb-dpad",
		role: "group",
		"aria-label": "Direction pad: left, right, jump, crouch",
		onPointerDown: (e) => {
			e.currentTarget.setPointerCapture?.(e.pointerId);
			set(e, read(e));
			e.preventDefault();
		},
		onPointerMove: (e) => {
			if (e.buttons || e.pointerType === "touch") {
				if (box.current?.hasPointerCapture?.(e.pointerId)) set(e, read(e));
			}
		},
		onPointerUp: (e) => set(e, 0),
		onPointerCancel: (e) => set(e, 0),
		onLostPointerCapture: (e) => set(e, 0),
		onContextMenu: (e) => e.preventDefault(),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "bb-dpad__hub",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "bb-dpad__arrow bb-dpad__arrow--up",
				"data-on": (bits & BTN.UP) !== 0 || void 0,
				"aria-hidden": "true",
				children: "▲"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "bb-dpad__arrow bb-dpad__arrow--down",
				"data-on": (bits & BTN.DOWN) !== 0 || void 0,
				"aria-hidden": "true",
				children: "▼"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "bb-dpad__arrow bb-dpad__arrow--left",
				"data-on": (bits & BTN.LEFT) !== 0 || void 0,
				"aria-hidden": "true",
				children: "◀"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "bb-dpad__arrow bb-dpad__arrow--right",
				"data-on": (bits & BTN.RIGHT) !== 0 || void 0,
				"aria-hidden": "true",
				children: "▶"
			})
		]
	});
}
function ActionButton({ hands, bit, label, className, children }) {
	const [down, setDown] = (0, import_react.useState)(false);
	const id = (0, import_react.useRef)(0);
	const press = (e) => {
		e.currentTarget.setPointerCapture?.(e.pointerId);
		id.current = e.pointerId;
		hands.hold(e.pointerId, bit);
		setDown(true);
		e.preventDefault();
	};
	const release = (e) => {
		hands.hold(e.pointerId, 0);
		setDown(false);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: `bb-act ${className}`,
		"data-down": down || void 0,
		"aria-label": label,
		tabIndex: -1,
		onPointerDown: press,
		onPointerUp: release,
		onPointerCancel: release,
		onLostPointerCapture: release,
		onContextMenu: (e) => e.preventDefault(),
		children
	});
}
function TouchPad({ hands, superReady }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bb-pad",
		"data-bbplay": true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DPad, { hands }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bb-actions",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ActionButton, {
					hands,
					bit: BTN.PUNCH,
					label: "Punch",
					className: "bb-act--punch",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "👊"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Punch" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ActionButton, {
					hands,
					bit: BTN.KICK,
					label: "Kick",
					className: "bb-act--kick",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "🦶"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Kick" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ActionButton, {
					hands,
					bit: BTN.BLOCK,
					label: "Block",
					className: "bb-act--block",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "🛡️"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Block" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ActionButton, {
					hands,
					bit: BTN.SPECIAL,
					label: "Special",
					className: "bb-act--special",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "⚡"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Special" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ActionButton, {
					hands,
					bit: BTN.SUPER,
					label: superReady ? "Super, ready" : "Super, not ready yet",
					className: `bb-act--super${superReady ? " bb-act--ready" : ""}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "★"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "SUPER" })]
				})
			]
		})]
	});
}
//#endregion
//#region src/games/brawl/PadSwitch.tsx
function Pad({ hands, on, superReady, turnTip, onCloseTurn }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bb-padarea",
		"data-on": on || void 0,
		children: [
			turnTip && on && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "bb-turn",
				role: "note",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "bb-turn__ico",
						"aria-hidden": "true",
						children: "📱↻"
					}),
					" ",
					turnTip,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "bb-btn bb-btn--small bb-btn--ghost",
						onClick: onCloseTurn,
						"aria-label": "Close this hint",
						children: "✕"
					})
				]
			}),
			on && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TouchPad, {
				hands,
				superReady
			}),
			!on && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "bb-keyhint",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "←" }),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "→" }),
					" walk · ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "↑" }),
					" jump · ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "↓" }),
					" duck · ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Z" }),
					" punch · ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "X" }),
					" kick · ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "C" }),
					" special ·",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Space" }),
					" SUPER · hold ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "←" }),
					" away to block · ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "P" }),
					" pause"
				]
			})
		]
	});
}
//#endregion
//#region src/games/brawl/sprites.ts
/**
* Bolt Brawlers' drawn stand-in robots (docs/BRAWL-PLAN.md section 6): chunky cartoon toy robots with a boxy body, round head,
* visor, big gloves and an antenna. The pupil's robot wears its paint colour and head top; each rival has its own colour, trim
* and shape from rivals.ts. A knocked-out robot is powered down (dim visor, crossed eyes, a drooping antenna), never hurt-looking.
* Poses follow the engine's animation names and frames (moves.ts ANIM): `drawRobot` reads `anim`, `animFrame`, `move`,
* `moveFrame` and the state of a fighter. Drawing only: nothing here touches the fight's rules or uses its random numbers.
* Local space: the feet's middle is (0, 0), x grows toward the opponent, y grows down (so up is negative), the robot is about
* 150 units tall (the engine's hurtboxes).
*/
/** "#rrggbb" (or rgb(...)) mixed toward white (k > 0) or black (k < 0). */
function shade(color, k) {
	const out = (color.startsWith("#") ? [
		1,
		3,
		5
	].map((i) => parseInt(color.slice(i, i + 2), 16)) : (color.match(/\d+/g) ?? [
		"0",
		"0",
		"0"
	]).slice(0, 3).map(Number)).map((v) => Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k)));
	return `rgb(${out[0]},${out[1]},${out[2]})`;
}
var GUARD_F = [38, -104];
var GUARD_B = [22, -96];
var STAND_FF = [16, 0];
var STAND_BF = [-16, 0];
/** The pose of a fighter this frame. */
function poseFor(d) {
	const f = d.animFrame;
	const base = {
		lean: 0,
		crouch: 0,
		rot: 0,
		gf: GUARD_F,
		gb: GUARD_B,
		ff: STAND_FF,
		bf: STAND_BF,
		eyes: "open"
	};
	const pick = (list) => ({
		...base,
		...list[f] ?? {}
	});
	const bob = [
		0,
		-2,
		-4,
		-2
	][f % 4] ?? 0;
	switch (d.anim) {
		case "idle": return {
			...base,
			gf: [GUARD_F[0], GUARD_F[1] + bob],
			gb: [GUARD_B[0], GUARD_B[1] + bob * .6]
		};
		case "walk":
		case "back": {
			const s = d.anim === "walk" ? 1 : -1;
			const sw = [
				0,
				1,
				0,
				-1
			][f % 4];
			return {
				...base,
				lean: s * 3,
				ff: [16 + sw * 16, -Math.max(0, sw) * 10],
				bf: [-16 - sw * 16, -Math.max(0, -sw) * 10],
				gf: [GUARD_F[0] - sw * 3, GUARD_F[1] + Math.abs(sw) * -3],
				gb: [GUARD_B[0] + sw * 3, GUARD_B[1]]
			};
		}
		case "crouch": return {
			...base,
			crouch: 1,
			gf: [40, -64],
			gb: [22, -58],
			ff: [24, 0],
			bf: [-24, 0]
		};
		case "jump": return {
			...base,
			ff: [18, -24],
			bf: [-12, -34],
			gf: [38, -122],
			gb: [20, -114]
		};
		case "fall": return {
			...base,
			ff: [14, -14],
			bf: [-14, -22],
			gf: [36, -112],
			gb: [20, -106]
		};
		case "block": return {
			...base,
			lean: -3,
			gf: [32, -122],
			gb: [24, -112],
			ff: [14, 0],
			bf: [-20, 0]
		};
		case "crouchBlock": return {
			...base,
			crouch: 1,
			lean: -2,
			gf: [32, -80],
			gb: [24, -70],
			ff: [24, 0],
			bf: [-24, 0]
		};
		case "hit": return {
			...base,
			lean: -9,
			rot: f === 0 ? -.1 : -.18,
			gf: [18, -88],
			gb: [8, -78],
			eyes: "squint",
			ff: [18, 0],
			bf: [-22, 0]
		};
		case "ko": return {
			...base,
			rot: [
				-.55,
				-1.15,
				-1.5
			][f] ?? -1.5,
			lean: -4,
			eyes: "x",
			gf: [26, -86],
			gb: [10, -76],
			ff: [20, -6],
			bf: [-14, 0]
		};
		case "down": return {
			...base,
			rot: -1.5,
			lean: -4,
			eyes: "x",
			gf: [26, -86],
			gb: [10, -76],
			ff: [20, -6],
			bf: [-14, 0]
		};
		case "getup": return {
			...base,
			crouch: .7,
			lean: -6,
			gf: [34, -70],
			gb: [18, -64],
			ff: [22, 0],
			bf: [-22, 0]
		};
		case "win": return {
			...base,
			eyes: "happy",
			gf: [30, -158 - (f === 0 ? 0 : 10)],
			gb: [-4, -160 + (f === 0 ? 0 : 10)],
			ff: [16, f === 0 ? 0 : -6],
			bf: [-16, f === 0 ? 0 : -6]
		};
		case "punch": return pick([
			{
				lean: -5,
				gf: [8, -100],
				gb: [34, -102],
				ff: [22, 0],
				bf: [-22, 0]
			},
			{
				lean: 12,
				gf: [86, -98],
				gb: [10, -96],
				ff: [30, 0],
				bf: [-20, 0]
			},
			{
				lean: 4,
				gf: [50, -100],
				gb: [24, -98],
				ff: [22, 0],
				bf: [-18, 0]
			}
		]);
		case "kick": return pick([
			{
				lean: -6,
				ff: [8, -34],
				gf: [30, -112],
				gb: [14, -108]
			},
			{
				lean: -10,
				ff: [84, -78],
				bf: [-18, 0],
				gf: [20, -122],
				gb: [4, -112]
			},
			{
				lean: -2,
				ff: [36, -30],
				gf: [30, -110],
				gb: [16, -104]
			}
		]);
		case "crouchKick": return pick([
			{
				crouch: 1,
				ff: [10, -10],
				gf: [34, -66],
				gb: [18, -58]
			},
			{
				crouch: 1,
				lean: -6,
				ff: [86, -14],
				bf: [-22, 0],
				gf: [30, -70],
				gb: [14, -60]
			},
			{
				crouch: 1,
				ff: [40, -6],
				gf: [34, -66],
				gb: [18, -58]
			}
		]);
		case "jumpKick": return {
			...base,
			lean: -8,
			ff: [70, -58],
			bf: [-14, -36],
			gf: [24, -128],
			gb: [6, -120]
		};
		case "fireball": return pick([
			{
				lean: -8,
				gf: [4, -104],
				gb: [-2, -96],
				ff: [20, 0],
				bf: [-24, 0]
			},
			{
				lean: 12,
				gf: [74, -108],
				gb: [62, -100],
				ff: [28, 0],
				bf: [-22, 0]
			},
			{
				lean: 6,
				gf: [58, -106],
				gb: [46, -98],
				ff: [24, 0],
				bf: [-20, 0]
			}
		]);
		case "uppercut": return pick([
			{
				crouch: .7,
				lean: 4,
				gf: [40, -52],
				gb: [18, -70],
				ff: [24, 0],
				bf: [-24, 0]
			},
			{
				lean: 8,
				rise: 18,
				gf: [44, -176],
				gb: [14, -118],
				ff: [16, -22],
				bf: [-14, -30]
			},
			{
				lean: 4,
				rise: 8,
				gf: [38, -158],
				gb: [16, -110],
				ff: [16, -12],
				bf: [-14, -18]
			}
		]);
		case "spinKick": {
			const turn = (d.moveFrame || 0) * .55;
			return {
				...base,
				spin: turn,
				lean: 0,
				gf: [30, -110],
				gb: [-30, -110],
				ff: [78, -76],
				bf: [-78, -76],
				eyes: "squint"
			};
		}
		case "super": return pick([
			{
				crouch: .5,
				lean: -8,
				gf: [0, -80],
				gb: [-6, -74],
				glow: 1,
				eyes: "squint",
				ff: [24, 0],
				bf: [-24, 0]
			},
			{
				lean: 24,
				rot: .34,
				gf: [96, -100],
				gb: [70, -104],
				ff: [-10, -14],
				bf: [-34, -6],
				glow: 1
			},
			{
				lean: 6,
				gf: [52, -102],
				gb: [28, -98],
				glow: .5
			}
		]);
		default: return base;
	}
}
/** A thick rounded line with an outline: arms, legs, antennas. */
function limb(ctx, a, b, w, fill, edge) {
	ctx.lineCap = "round";
	ctx.strokeStyle = edge;
	ctx.lineWidth = w + 4;
	ctx.beginPath();
	ctx.moveTo(a[0], a[1]);
	ctx.lineTo(b[0], b[1]);
	ctx.stroke();
	ctx.strokeStyle = fill;
	ctx.lineWidth = w;
	ctx.stroke();
}
function roundRect(ctx, x, y, w, h, r) {
	ctx.beginPath();
	ctx.moveTo(x + r, y);
	ctx.arcTo(x + w, y, x + w, y + h, r);
	ctx.arcTo(x + w, y + h, x, y + h, r);
	ctx.arcTo(x, y + h, x, y, r);
	ctx.arcTo(x, y, x + w, y, r);
	ctx.closePath();
}
/** A big boxing glove: a round fist with a cuff and a highlight. */
function glove(ctx, at, shoulder, fill, edge, cuff, r = 15) {
	limb(ctx, shoulder, at, 8, "#aeb7c2", "#566573");
	ctx.fillStyle = fill;
	ctx.strokeStyle = edge;
	ctx.lineWidth = 3;
	ctx.beginPath();
	ctx.arc(at[0], at[1], r, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();
	ctx.fillStyle = cuff;
	ctx.beginPath();
	ctx.arc(at[0] - r * .55, at[1], r * .5, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "rgba(255,255,255,0.45)";
	ctx.beginPath();
	ctx.ellipse(at[0] + r * .2, at[1] - r * .45, r * .38, r * .2, -.4, 0, Math.PI * 2);
	ctx.fill();
}
function foot(ctx, hip, at, fill, edge, trim) {
	limb(ctx, hip, at, 11, "#aeb7c2", "#566573");
	ctx.fillStyle = fill;
	ctx.strokeStyle = edge;
	ctx.lineWidth = 3;
	roundRect(ctx, at[0] - 9, at[1] - 9, 30, 15, 6);
	ctx.fill();
	ctx.stroke();
	ctx.fillStyle = trim;
	roundRect(ctx, at[0] - 9, at[1] - 1, 30, 6, 3);
	ctx.fill();
}
function top(ctx, id, time, edge) {
	const line = (w) => {
		ctx.lineWidth = w;
		ctx.strokeStyle = edge;
	};
	switch (id) {
		case "mohawk":
			ctx.fillStyle = "#ff3fa4";
			line(2);
			for (let i = -2; i <= 2; i++) {
				ctx.beginPath();
				ctx.moveTo(i * 7 - 5, -22);
				ctx.lineTo(i * 7, -42 + Math.abs(i) * 4);
				ctx.lineTo(i * 7 + 5, -22);
				ctx.closePath();
				ctx.fill();
				ctx.stroke();
			}
			break;
		case "cap":
			ctx.fillStyle = "#e0372d";
			line(2.5);
			ctx.beginPath();
			ctx.arc(0, -14, 22, Math.PI, 0);
			ctx.closePath();
			ctx.fill();
			ctx.stroke();
			roundRect(ctx, 6, -18, 28, 7, 3);
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = "#fff";
			ctx.beginPath();
			ctx.arc(0, -30, 3, 0, Math.PI * 2);
			ctx.fill();
			break;
		case "crown":
			ctx.fillStyle = "#ffd23a";
			line(2.5);
			ctx.beginPath();
			ctx.moveTo(-18, -20);
			ctx.lineTo(-20, -42);
			ctx.lineTo(-9, -32);
			ctx.lineTo(0, -46);
			ctx.lineTo(9, -32);
			ctx.lineTo(20, -42);
			ctx.lineTo(18, -20);
			ctx.closePath();
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = "#ff3fa4";
			ctx.beginPath();
			ctx.arc(0, -29, 3.2, 0, Math.PI * 2);
			ctx.fill();
			break;
		case "horns":
			ctx.fillStyle = "#f4ecd8";
			line(2.5);
			for (const s of [-1, 1]) {
				ctx.beginPath();
				ctx.moveTo(s * 12, -20);
				ctx.quadraticCurveTo(s * 30, -26, s * 24, -46);
				ctx.quadraticCurveTo(s * 18, -30, s * 6, -24);
				ctx.closePath();
				ctx.fill();
				ctx.stroke();
			}
			break;
		case "propeller": {
			limb(ctx, [0, -22], [0, -34], 4, "#aeb7c2", "#566573");
			const w = Math.cos(time * 28) * 22;
			ctx.fillStyle = "#7be0ff";
			line(2);
			ctx.beginPath();
			ctx.ellipse(0, -36, Math.max(3, Math.abs(w)), 4.5, 0, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();
			break;
		}
		default:
			limb(ctx, [0, -22], [-3, -40], 3.5, "#aeb7c2", "#566573");
			ctx.fillStyle = id === "antenna" ? "#ff5ab0" : "#ffe14a";
			ctx.strokeStyle = edge;
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.arc(-3, -43, 5.5, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();
	}
}
/** The robot's head, with the visor and eyes (head space: the head's middle is (0, 0)). */
function head(ctx, d, pose, col, powered) {
	const { look } = d;
	const body = col(look.colour, .08);
	const edge = shade(look.trim, -.25);
	const wide = look.shape === "wide" ? 4 : look.shape === "tall" ? -2 : 0;
	ctx.fillStyle = body;
	ctx.strokeStyle = edge;
	ctx.lineWidth = 3.5;
	ctx.beginPath();
	if (look.shape === "box") roundRect(ctx, -24 - wide, -24, 48 + wide * 2, 46, 14);
	else ctx.ellipse(0, 0, 24 + wide, look.shape === "tall" ? 27 : 24, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();
	ctx.fillStyle = "rgba(255,255,255,0.35)";
	ctx.beginPath();
	ctx.ellipse(-6, -14, 11, 5, -.3, 0, Math.PI * 2);
	ctx.fill();
	if (look.shape === "spiky") {
		ctx.fillStyle = col(look.trim);
		ctx.strokeStyle = edge;
		ctx.lineWidth = 2;
		for (const [sx, sy, ang] of [
			[
				-14,
				-20,
				-.5
			],
			[
				0,
				-26,
				0
			],
			[
				14,
				-20,
				.5
			]
		]) {
			ctx.save();
			ctx.translate(sx, sy);
			ctx.rotate(ang);
			ctx.beginPath();
			ctx.moveTo(-5, 2);
			ctx.lineTo(0, -15);
			ctx.lineTo(5, 2);
			ctx.closePath();
			ctx.fill();
			ctx.stroke();
			ctx.restore();
		}
	}
	ctx.fillStyle = powered ? "#150c30" : "#2a2540";
	ctx.strokeStyle = edge;
	ctx.lineWidth = 2.5;
	roundRect(ctx, -6, -9, 36, 19, 9.5);
	ctx.fill();
	ctx.stroke();
	const eye = powered ? look.eyes ?? "#7be0ff" : "#6a6480";
	ctx.fillStyle = eye;
	ctx.strokeStyle = eye;
	ctx.lineWidth = 3;
	ctx.lineCap = "round";
	for (const ex of [6, 20]) if (pose.eyes === "x") {
		ctx.beginPath();
		ctx.moveTo(ex - 3.5, -3.5);
		ctx.lineTo(ex + 3.5, 3.5);
		ctx.moveTo(ex + 3.5, -3.5);
		ctx.lineTo(ex - 3.5, 3.5);
		ctx.stroke();
	} else if (pose.eyes === "happy") {
		ctx.beginPath();
		ctx.arc(ex, 3, 4, Math.PI, 0);
		ctx.stroke();
	} else if (pose.eyes === "squint") ctx.fillRect(ex - 4, -1.5, 8, 3.5);
	else {
		ctx.beginPath();
		ctx.arc(ex, .5, 4.2, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#fff";
		ctx.beginPath();
		ctx.arc(ex + 1.4, -.8, 1.4, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = eye;
	}
	if (d.look.top !== void 0 || look.shape !== "spiky") {
		ctx.save();
		if (!powered) ctx.rotate(-.5);
		top(ctx, d.look.top, d.time, edge);
		ctx.restore();
	}
}
/** Draws one robot at its feet (d.x, d.y) in stage units. The caller has set up the stage's scale. */
function drawRobot(ctx, d) {
	if (drawPosed(ctx, d)) return;
	const whole = wholeOf(d.look);
	if (whole) {
		drawWhole(ctx, d, whole);
		return;
	}
	const pose = poseFor(d);
	const k = d.flash > 0 ? Math.min(.8, d.flash / 6) : 0;
	const col = (hex, lift = 0) => k > 0 ? shade(shade(hex, lift), k) : shade(hex, lift);
	const { look } = d;
	const size = (look.size ?? 1) * (d.scale ?? 1);
	const powered = d.anim !== "ko" && !d.down;
	const edge = shade(look.trim, -.35);
	const bodyW = 27 + (look.shape === "wide" ? 8 : look.shape === "tall" ? -4 : 0);
	ctx.save();
	ctx.translate(d.x, d.y);
	ctx.scale(d.face * size, size);
	const lie = Math.min(1, Math.abs(pose.rot) / 1.5);
	ctx.translate(0, -24 * lie);
	ctx.rotate(pose.rot);
	if (pose.spin) {
		ctx.translate(0, -70);
		ctx.rotate(pose.spin);
		ctx.translate(0, 70);
	}
	if (pose.glow || d.invuln) {
		const g = ctx.createRadialGradient(10, -80, 10, 10, -80, 120);
		g.addColorStop(0, `rgba(255, 240, 140, ${.55 * (pose.glow ?? .6)})`);
		g.addColorStop(1, "rgba(255, 140, 220, 0)");
		ctx.fillStyle = g;
		ctx.fillRect(-120, -220, 280, 280);
	}
	const crouch = pose.crouch;
	const hipY = -52 + 32 * crouch;
	const hipF = [10, hipY];
	const hipB = [-10, hipY];
	const lean = pose.lean;
	const rise = pose.rise ?? 0;
	const shoulderY = -92 + 30 * crouch - rise * .2;
	const sF = [lean + 22, shoulderY];
	const sB = [lean + 4, shoulderY];
	const trim = col(look.trim);
	foot(ctx, hipB, pose.bf, col(look.trim, .1), edge, col(look.colour, -.2));
	glove(ctx, pose.gb, sB, col(shade(look.trim, .25)), edge, trim, 14);
	ctx.save();
	ctx.translate(lean, 0);
	const torsoTop = shoulderY - 6;
	const torsoBottom = hipY + 6;
	ctx.fillStyle = col(look.colour);
	ctx.strokeStyle = edge;
	ctx.lineWidth = 3.5;
	if (look.shape === "round") {
		ctx.beginPath();
		ctx.ellipse(0, (torsoTop + torsoBottom) / 2, bodyW + 2, (torsoBottom - torsoTop) / 2 + 3, 0, 0, Math.PI * 2);
	} else roundRect(ctx, -bodyW, torsoTop, bodyW * 2, torsoBottom - torsoTop, 10);
	ctx.fill();
	ctx.stroke();
	ctx.fillStyle = trim;
	roundRect(ctx, -bodyW + 3, torsoBottom - 14, bodyW * 2 - 6, 9, 3);
	ctx.fill();
	ctx.fillStyle = col(look.colour, .25);
	roundRect(ctx, -bodyW + 9, torsoTop + 7, bodyW * 2 - 18, Math.max(10, torsoBottom - torsoTop - 28), 6);
	ctx.fill();
	ctx.fillStyle = powered ? "#ffe14a" : "#6a6480";
	ctx.beginPath();
	ctx.arc(0, torsoTop + 7 + (torsoBottom - torsoTop - 28) / 2 + 3, 5, 0, Math.PI * 2);
	ctx.fill();
	ctx.strokeStyle = "rgba(0,0,0,0.35)";
	ctx.lineWidth = 1.5;
	ctx.stroke();
	if (look.shape === "spiky") {
		ctx.fillStyle = trim;
		for (const sx of [-bodyW + 2, bodyW - 2]) {
			ctx.beginPath();
			ctx.moveTo(sx - 5, torsoTop + 4);
			ctx.lineTo(sx, torsoTop - 12);
			ctx.lineTo(sx + 5, torsoTop + 4);
			ctx.closePath();
			ctx.fill();
		}
	}
	ctx.restore();
	ctx.save();
	ctx.translate(lean + 4, torsoTop - 22 - rise * .15 + (look.shape === "tall" ? -3 : 0));
	head(ctx, d, pose, col, powered);
	ctx.restore();
	foot(ctx, hipF, pose.ff, col(look.trim, .1), edge, col(look.colour, -.2));
	glove(ctx, pose.gf, sF, col(look.colour === "#ff8a1f" ? "#e0372d" : shade(look.trim, .35)), edge, trim, 16);
	ctx.restore();
}
/** The Spark Ball: a glowing orb with a trail (stage units). */
function drawSpark(ctx, x, y, vx, owner, time) {
	const c = owner === 0 ? [
		"#fff6a0",
		"#ffb02a",
		"255,176,42"
	] : [
		"#ffd0f0",
		"#ff3fa4",
		"255,63,164"
	];
	const dir = vx >= 0 ? 1 : -1;
	const g = ctx.createRadialGradient(x, y, 2, x, y, 38);
	g.addColorStop(0, `rgba(${c[2]},0.9)`);
	g.addColorStop(1, `rgba(${c[2]},0)`);
	ctx.fillStyle = g;
	ctx.fillRect(x - 40, y - 40, 80, 80);
	for (let i = 1; i <= 4; i++) {
		ctx.fillStyle = `rgba(${c[2]},${.45 - i * .09})`;
		ctx.beginPath();
		ctx.arc(x - dir * i * 12, y + Math.sin(time * 20 + i) * 3, 14 - i * 2.2, 0, Math.PI * 2);
		ctx.fill();
	}
	ctx.fillStyle = c[1];
	ctx.strokeStyle = c[0];
	ctx.lineWidth = 3;
	ctx.beginPath();
	ctx.arc(x, y, 16, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();
	ctx.fillStyle = "#fff";
	ctx.beginPath();
	ctx.arc(x + dir * 3, y - 3, 6, 0, Math.PI * 2);
	ctx.fill();
}
/** The pupil's robot in its paint colour and head top. */
function pupilLook(paint, topId) {
	const colour = paintColour(paint);
	return {
		colour,
		trim: shade(colour, -.45),
		shape: "box",
		size: 1,
		top: topId,
		eyes: "#7be0ff",
		parts: "hero"
	};
}
/** A rival's robot (rival 1 to 12); a Champion rematch has its gold trim. */
function rivalLook(n, champion = false) {
	return {
		...(fightRival$1(n, champion) ?? rivalByN(n))?.look ?? {
			colour: "#7a8b99",
			trim: "#3d4852",
			shape: "box",
			size: 1
		},
		eyes: champion ? "#ffd54a" : "#ff7ad0",
		parts: String(n),
		champion
	};
}
var wholePath = (look) => !look.parts ? null : look.parts === "hero" ? "hero/robot" : `rivals/${look.parts}`;
/** True once a look's painted robot is ready to draw (or it has none), so a still picture knows it can stop redrawing. */
var robotReady = (look) => {
	if (look.parts && poseInfo(look.parts)) return picture(`poses/${look.parts}/guard`) !== null;
	const path = wholePath(look);
	return !path || !artUrl(path) || picture(path) !== null;
};
var recoloured = /* @__PURE__ */ new Map();
function hsl(r, g, b) {
	const mx = Math.max(r, g, b);
	const mn = Math.min(r, g, b);
	const l = (mx + mn) / 2;
	if (mx === mn) return [
		0,
		0,
		l
	];
	const dd = mx - mn;
	const s = l > .5 ? dd / (2 - mx - mn) : dd / (mx + mn);
	return [
		(mx === r ? (g - b) / dd + (g < b ? 6 : 0) : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4) / 6,
		s,
		l
	];
}
function rgb(h, s, l) {
	if (s === 0) return [
		l,
		l,
		l
	];
	const q = l < .5 ? l * (1 + s) : l + s - l * s;
	const pp = 2 * l - q;
	const f = (t) => {
		const u = t < 0 ? t + 1 : t > 1 ? t - 1 : t;
		return u < 1 / 6 ? pp + (q - pp) * 6 * u : u < 1 / 2 ? q : u < 2 / 3 ? pp + (q - pp) * (2 / 3 - u) * 6 : pp;
	};
	return [
		f(h + 1 / 3),
		f(h),
		f(h - 1 / 3)
	];
}
/** The hero painting with its orange paint changed to the pupil's paint colour (the red gloves, visor and metal stay), cached. */
function repaint(img, colour) {
	if (colour.toLowerCase() === "#ff8a1f" || typeof document === "undefined") return img;
	const key = `${img.src}|${colour}`;
	let c = recoloured.get(key);
	if (c) return c;
	c = document.createElement("canvas");
	c.width = img.naturalWidth;
	c.height = img.naturalHeight;
	const x = c.getContext("2d", { willReadFrequently: true });
	if (!x) return img;
	x.drawImage(img, 0, 0);
	try {
		const data = x.getImageData(0, 0, c.width, c.height);
		const px = data.data;
		const t = hsl(parseInt(colour.slice(1, 3), 16) / 255, parseInt(colour.slice(3, 5), 16) / 255, parseInt(colour.slice(5, 7), 16) / 255);
		const base = hsl(1, 138 / 255, 31 / 255);
		for (let i = 0; i < px.length; i += 4) {
			if (px[i + 3] === 0) continue;
			const [h, s, l] = hsl(px[i] / 255, px[i + 1] / 255, px[i + 2] / 255);
			if (h < .04 || h > .14 || s < .3) continue;
			const nl = Math.max(0, Math.min(1, l + (t[2] - base[2]) * .8));
			const [r, g, b] = rgb(t[0], Math.min(1, s * (t[1] / base[1])), nl);
			px[i] = r * 255;
			px[i + 1] = g * 255;
			px[i + 2] = b * 255;
		}
		x.putImageData(data, 0, 0);
	} catch {
		return img;
	}
	recoloured.set(key, c);
	return c;
}
function wholeOf(look) {
	const path = wholePath(look);
	if (!path) return null;
	const img = picture(path);
	if (!img) return null;
	return look.parts === "hero" ? repaint(img, look.colour) : img;
}
var ATTACKS = /* @__PURE__ */ new Set([
	"punch",
	"kick",
	"crouchKick",
	"jumpKick",
	"fireball",
	"uppercut",
	"spinKick",
	"super"
]);
var clamp01 = (v) => Math.max(0, Math.min(1, v));
/** A white crescent swoosh at (x, y), radius r, opening toward +x; a = 0..1 strength. */
function swoosh(ctx, x, y, r, a, from, to, colour) {
	if (a <= .05) return;
	ctx.save();
	ctx.lineCap = "round";
	for (const [w, al] of [
		[14, .25],
		[7, .6],
		[3, .95]
	]) {
		ctx.strokeStyle = colour;
		ctx.globalAlpha = al * a;
		ctx.lineWidth = w;
		ctx.beginPath();
		ctx.arc(x, y, r, from, to);
		ctx.stroke();
	}
	ctx.restore();
}
/** A spiky hit burst. */
function burst(ctx, x, y, r, a) {
	if (a <= .05) return;
	ctx.save();
	ctx.globalAlpha = a;
	ctx.fillStyle = "#fff6a0";
	ctx.strokeStyle = "#ff9a2a";
	ctx.lineWidth = 3;
	ctx.beginPath();
	for (let i = 0; i < 16; i++) {
		const rr = i % 2 ? r * .45 : r;
		const ang = i / 16 * Math.PI * 2;
		ctx.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr);
	}
	ctx.closePath();
	ctx.fill();
	ctx.stroke();
	ctx.restore();
}
function drawWhole(ctx, d, img) {
	const pose = poseFor(d);
	const { look } = d;
	const size = (look.size ?? 1) * (d.scale ?? 1);
	const powered = d.anim !== "ko" && !d.down;
	const [iw, ih] = img instanceof HTMLCanvasElement ? [img.width, img.height] : [img.naturalWidth, img.naturalHeight];
	if (!iw || !ih) return;
	const H = Math.min(156, 112 * ih / iw);
	const W = iw / ih * H;
	const flip = look.parts === "hero" ? 1 : -1;
	const anim = d.anim;
	const reach = clamp01((pose.gf[0] - 40) / 56);
	const kick = clamp01(Math.max((pose.ff[0] - 18) / 46, (-pose.ff[1] - 20) / 50));
	const attacking = ATTACKS.has(anim);
	const t = d.time;
	let dx = pose.lean * .5;
	let lift = 0;
	let tilt = 0;
	let sx = 1;
	let sy = 1 + (anim === "idle" ? Math.sin(t * 4.2) * .015 : 0);
	if (anim === "walk" || anim === "back") {
		const ph = t * 11;
		lift = Math.abs(Math.sin(ph)) * 5;
		tilt = Math.sin(ph) * .035 + (anim === "walk" ? .04 : -.04);
	}
	if (pose.crouch > 0) {
		sy *= 1 - .26 * pose.crouch;
		sx *= 1 + .1 * pose.crouch;
	}
	if (anim === "jump") {
		sy *= 1.07;
		sx *= .94;
	} else if (anim === "fall") {
		sy *= .97;
		sx *= 1.03;
	}
	if (attacking) {
		dx += reach * 26 + kick * 12;
		tilt += reach * .14 - kick * .16;
		sx *= 1 + reach * .06;
		if (anim === "uppercut") {
			sy *= 1 + (pose.rise ?? 0) * .004;
			tilt += .12;
		}
	}
	if (anim === "block" || anim === "crouchBlock") {
		dx -= 6;
		tilt -= .08;
	}
	if (anim === "hit") {
		dx -= 10;
		tilt -= .16;
		dx += Math.sin(t * 70) * 3;
	}
	if (anim === "win") {
		lift += Math.abs(Math.sin(t * 6)) * 12;
		sy *= 1 + Math.abs(Math.sin(t * 6)) * .04;
	}
	ctx.save();
	ctx.translate(d.x, d.y);
	ctx.scale(d.face * size, size);
	if (pose.glow || d.invuln || look.champion && powered) {
		const gold = look.champion && !pose.glow && !d.invuln;
		const g = ctx.createRadialGradient(0, -85, 14, 0, -85, 125);
		g.addColorStop(0, gold ? "rgba(255, 213, 74, 0.45)" : `rgba(255, 240, 140, ${.6 * (pose.glow ?? .6)})`);
		g.addColorStop(1, "rgba(255, 140, 220, 0)");
		ctx.fillStyle = g;
		ctx.fillRect(-140, -230, 280, 250);
	}
	ctx.save();
	ctx.translate(dx, -lift);
	const rot = pose.rot + tilt;
	ctx.rotate(rot);
	if (pose.spin) {
		ctx.translate(0, -H / 2);
		ctx.rotate(pose.spin);
		ctx.translate(0, H / 2);
	}
	ctx.scale(sx * flip, sy);
	if (!powered) ctx.globalAlpha = .85;
	ctx.drawImage(img, -W / 2, -H, W, H);
	if (d.flash > 0) {
		ctx.globalCompositeOperation = "lighter";
		ctx.globalAlpha = Math.min(.75, d.flash / 6);
		ctx.drawImage(img, -W / 2, -H, W, H);
		ctx.globalCompositeOperation = "source-over";
	}
	ctx.globalAlpha = 1;
	ctx.scale(flip, 1);
	if (look.parts === "hero" && look.top) {
		ctx.save();
		ctx.translate(-6, -H * .8);
		ctx.scale(1.15, 1.15);
		top(ctx, look.top, t, shade(look.trim, -.35));
		ctx.restore();
	}
	ctx.restore();
	const glove = look.parts === "hero" ? "#ffffff" : shade(look.colour, .55);
	if (attacking && reach > .1 && anim !== "fireball") {
		swoosh(ctx, pose.gf[0] - 6, pose.gf[1], 30, reach, -.9, .9, glove);
		if (reach > .85) burst(ctx, pose.gf[0] + 26, pose.gf[1], 16, (reach - .85) * 6);
	}
	if (attacking && kick > .15) {
		swoosh(ctx, pose.ff[0] - 4, pose.ff[1] - 30, 38, kick, -.2, 1.3, glove);
		if (kick > .85) burst(ctx, pose.ff[0] + 24, pose.ff[1] - 26, 15, (kick - .85) * 6);
	}
	if (anim === "fireball") burst(ctx, 64, -96, 18, .7);
	if (anim === "block" || anim === "crouchBlock") {
		const cy = anim === "crouchBlock" ? -55 : -92;
		ctx.save();
		ctx.globalAlpha = .75;
		ctx.strokeStyle = "#7be0ff";
		ctx.fillStyle = "rgba(123, 224, 255, 0.22)";
		ctx.lineWidth = 4;
		ctx.beginPath();
		for (let i = 0; i < 6; i++) {
			const ang = Math.PI / 6 + i * Math.PI / 3;
			ctx.lineTo(52 + Math.cos(ang) * 22, cy + Math.sin(ang) * 46);
		}
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
		ctx.restore();
	}
	if (!powered) {
		const hy = -H * .45;
		const lie = Math.min(1, Math.abs(pose.rot) / 1.5);
		const cx = -H * .75 * lie;
		const cy = -H * (1 - lie) - 10 + hy * lie * .2;
		ctx.fillStyle = "#ffe14a";
		ctx.strokeStyle = "#b8860b";
		ctx.lineWidth = 1.5;
		for (let i = 0; i < 3; i++) {
			const a = t * 3 + i * Math.PI * 2 / 3;
			const x0 = cx + Math.cos(a) * 26;
			const y0 = cy + Math.sin(a) * 8;
			ctx.beginPath();
			for (let j = 0; j < 10; j++) {
				const rr = j % 2 ? 3 : 7;
				const ang = j / 10 * Math.PI * 2 - Math.PI / 2;
				ctx.lineTo(x0 + Math.cos(ang) * rr, y0 + Math.sin(ang) * rr);
			}
			ctx.closePath();
			ctx.fill();
			ctx.stroke();
		}
	}
	ctx.restore();
}
function pickPose(d) {
	const p = {
		name: "guard",
		dx: 0,
		lift: 0,
		tilt: 0,
		sx: 1,
		sy: 1,
		strike: 0
	};
	const t = d.time;
	if (d.move) {
		const m = MOVES[d.move];
		const n = d.moveFrame;
		const phase = n < m.startup ? "s" : n < m.startup + m.active ? "a" : "r";
		const rec = phase === "r" ? (n - m.startup - m.active) / Math.max(1, m.recovery) : 0;
		const windup = (base) => {
			p.name = base;
			p.dx = -7;
			p.tilt = -.09;
			p.sx = .96;
			p.sy = 1.02;
		};
		const strike = (pose, back, hold = .5) => {
			if (phase === "s") return windup(back);
			if (phase === "a" || rec < hold) {
				p.name = pose;
				p.dx = phase === "a" ? 10 : 6;
				p.strike = phase === "a" ? 1 : 0;
				p.tilt = .04;
				return;
			}
			p.name = back;
		};
		switch (d.move) {
			case "punch":
				strike("punch", "guard", .4);
				break;
			case "kick":
				strike("kick", "guard", .45);
				break;
			case "lowKick":
				strike("sweep", "crouch", .5);
				break;
			case "jumpKick":
				if (phase === "s") p.name = "jump";
				else {
					p.name = "flykick";
					p.strike = phase === "a" ? 1 : 0;
				}
				break;
			case "fireball":
				strike("throw", "guard", .6);
				break;
			case "uppercut":
				if (phase === "s") {
					p.name = "crouch";
					p.sy = .95;
				} else if (phase === "a") {
					p.name = "punch";
					p.tilt = -.3;
					p.strike = 1;
					p.sy = 1.06;
				} else p.name = "jump";
				break;
			case "spinKick":
				if (phase === "a") {
					p.name = "kick";
					p.tilt = n * .45 % (Math.PI * 2);
					p.strike = 1;
				} else windup("guard");
				break;
			case "super": if (phase === "s") {
				p.name = "throw";
				p.sy = 1.04;
			} else if (phase === "a") {
				p.name = "punch";
				p.dx = 14;
				p.strike = 1;
			} else p.name = "guard";
		}
		return p;
	}
	switch (d.anim) {
		case "walk":
		case "back": {
			const ph = t * 11;
			p.lift = Math.abs(Math.sin(ph)) * 4;
			p.tilt = Math.sin(ph) * .03 + (d.anim === "walk" ? .04 : -.04);
			break;
		}
		case "crouch":
			p.name = "crouch";
			break;
		case "getup":
			p.name = "crouch";
			p.sy = .96;
			break;
		case "jump":
			p.name = "jump";
			p.sy = 1.04;
			break;
		case "fall":
			p.name = "jump";
			p.sy = .98;
			break;
		case "block":
			p.name = "block";
			p.dx = -4;
			p.shield = "high";
			break;
		case "crouchBlock":
			p.name = "crouch";
			p.shield = "low";
			break;
		case "hit":
			p.name = "hit";
			p.dx = -6;
			p.tilt = -.06;
			break;
		case "ko":
		case "down":
			p.name = "down";
			break;
		case "win":
			p.name = "win";
			p.lift = Math.abs(Math.sin(t * 6)) * 10;
			break;
		default: p.sy = 1 + Math.sin(t * 4.2) * .015;
	}
	return p;
}
/** A pose the painter couldn't paint for a robot: the nearest pose it has (the game tilts it to fit). */
var STAND_IN = {
	kick: ["flykick", "punch"],
	flykick: [
		"kick",
		"jump",
		"punch"
	],
	sweep: ["crouch"],
	jump: ["crouch", "guard"],
	down: ["hit", "guard"],
	block: ["guard"],
	hit: ["guard"],
	punch: ["throw", "guard"],
	throw: ["punch", "guard"],
	crouch: ["guard"],
	win: ["guard"]
};
function poseImage(look, name) {
	const robot = look.parts;
	const info = robot ? poseInfo(robot) : void 0;
	if (!robot || !info) return null;
	const got = [
		name,
		...STAND_IN[name] ?? [],
		"guard"
	].find((n) => info[n]) ?? "guard";
	const img = picture(`poses/${robot}/${got}`);
	if (!img) return null;
	return {
		img: robot === "hero" ? repaint(img, look.colour) : img,
		name: got
	};
}
/** Draws the robot from its painted pose frames; false while they aren't ready (the caller falls back). */
function drawPosed(ctx, d) {
	const { look } = d;
	const pick = pickPose(d);
	const got = poseImage(look, pick.name);
	if (!got) return false;
	const img = got.img;
	if (got.name !== pick.name) {
		if (pick.name === "down") {
			pick.tilt = -1.45;
			pick.dx -= 20;
		} else if (pick.name === "sweep") {
			pick.tilt = .12;
			pick.dx += 8;
		} else if (pick.name === "jump") pick.sy *= 1.06;
	}
	const info = poseInfo(look.parts ?? "")?.[got.name] ?? poseInfo(look.parts ?? "")?.guard;
	const size = (look.size ?? 1) * (d.scale ?? 1);
	const k = 140 / POSE_CANVAS.stand;
	const powered = d.anim !== "ko" && d.anim !== "down" && !d.down;
	const pose = poseFor(d);
	ctx.save();
	ctx.translate(d.x, d.y);
	ctx.scale(d.face * size, size);
	if (pose.glow || d.invuln || look.champion && powered) {
		const gold = look.champion && !pose.glow && !d.invuln;
		const g = ctx.createRadialGradient(0, -85, 14, 0, -85, 125);
		g.addColorStop(0, gold ? "rgba(255, 213, 74, 0.45)" : `rgba(255, 240, 140, ${.6 * (pose.glow ?? .6)})`);
		g.addColorStop(1, "rgba(255, 140, 220, 0)");
		ctx.fillStyle = g;
		ctx.fillRect(-140, -230, 280, 250);
	}
	ctx.save();
	ctx.translate(pick.dx, -pick.lift);
	if (pick.name === "kick" && d.move === "spinKick") {
		ctx.translate(0, -75);
		ctx.rotate(pick.tilt);
		ctx.translate(0, 75);
	} else ctx.rotate(pick.tilt);
	ctx.scale(pick.sx, pick.sy);
	const dw = POSE_CANVAS.w * k;
	const dh = POSE_CANVAS.h * k;
	const x0 = -POSE_CANVAS.ax * k;
	const y0 = -POSE_CANVAS.ay * k;
	if (!powered && d.down) ctx.globalAlpha = .85;
	ctx.drawImage(img, x0, y0, dw, dh);
	if (d.flash > 0) {
		ctx.globalCompositeOperation = "lighter";
		ctx.globalAlpha = Math.min(.75, d.flash / 6);
		ctx.drawImage(img, x0, y0, dw, dh);
		ctx.globalCompositeOperation = "source-over";
	}
	ctx.globalAlpha = 1;
	const head = info ? [(info.head[0] - POSE_CANVAS.ax) * k, (info.head[1] - POSE_CANVAS.ay) * k] : [0, -150];
	if (look.parts === "hero" && look.top && pick.name !== "down") {
		ctx.save();
		ctx.translate(head[0], head[1] + 22);
		top(ctx, look.top, d.time, shade(look.trim, -.35));
		ctx.restore();
	}
	ctx.restore();
	const glove = look.parts === "hero" ? "#ffffff" : shade(look.colour, .55);
	if (pick.strike > 0) {
		if (pick.name === "punch") {
			swoosh(ctx, 70, d.move === "uppercut" ? -150 : -104, 34, 1, -.9, .9, glove);
			burst(ctx, 102, d.move === "uppercut" ? -160 : -104, 14, .8);
		} else if (pick.name === "kick") swoosh(ctx, 60, -90, 44, 1, -.5, 1.1, glove);
		else if (pick.name === "sweep") swoosh(ctx, 64, -30, 44, 1, -.2, 1.3, glove);
		else if (pick.name === "flykick") swoosh(ctx, 56, -60, 42, 1, -.3, 1.2, glove);
	}
	if (pick.shield) {
		const cy = pick.shield === "low" ? -55 : -92;
		ctx.save();
		ctx.globalAlpha = .7;
		ctx.strokeStyle = "#7be0ff";
		ctx.fillStyle = "rgba(123, 224, 255, 0.2)";
		ctx.lineWidth = 4;
		ctx.beginPath();
		for (let i = 0; i < 6; i++) {
			const ang = Math.PI / 6 + i * Math.PI / 3;
			ctx.lineTo(56 + Math.cos(ang) * 22, cy + Math.sin(ang) * 46);
		}
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
		ctx.restore();
	}
	if (!powered) {
		const cx = head[0];
		const cy = head[1] - 6;
		ctx.fillStyle = "#ffe14a";
		ctx.strokeStyle = "#b8860b";
		ctx.lineWidth = 1.5;
		for (let i = 0; i < 3; i++) {
			const a = d.time * 3 + i * Math.PI * 2 / 3;
			const x1 = cx + Math.cos(a) * 26;
			const y1 = cy + Math.sin(a) * 8;
			ctx.beginPath();
			for (let j = 0; j < 10; j++) {
				const rr = j % 2 ? 3 : 7;
				const ang = j / 10 * Math.PI * 2 - Math.PI / 2;
				ctx.lineTo(x1 + Math.cos(ang) * rr, y1 + Math.sin(ang) * rr);
			}
			ctx.closePath();
			ctx.fill();
			ctx.stroke();
		}
	}
	ctx.restore();
	return true;
}
//#endregion
//#region src/games/brawl/RobotCanvas.tsx
/** A robot on a little canvas (the ladder cards, the versus screen, the Garage and the results): the same drawing as the fight. */
var reducedMotion$1 = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
function RobotCanvas({ look, width, height, face = 1, anim = "idle", label, className, still = false, glow }) {
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const canvas = ref.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx) return;
		const dpr = Math.min(2, window.devicePixelRatio || 1);
		canvas.width = Math.round(width * dpr);
		canvas.height = Math.round(height * dpr);
		const still0 = still || reducedMotion$1();
		let raf = 0;
		let tries = 0;
		const draw = (now) => {
			const t = still0 ? 0 : now / 1e3;
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			ctx.clearRect(0, 0, width, height);
			const k = height * .86 / (215 * Math.max(1, look.size));
			if (glow) {
				const g = ctx.createRadialGradient(width / 2, height * .55, 6, width / 2, height * .55, height * .7);
				g.addColorStop(0, glow);
				g.addColorStop(1, "rgba(0,0,0,0)");
				ctx.fillStyle = g;
				ctx.fillRect(0, 0, width, height);
			}
			ctx.fillStyle = "rgba(0,0,0,0.3)";
			ctx.beginPath();
			ctx.ellipse(width / 2, height * .93, height * .26, height * .045, 0, 0, Math.PI * 2);
			ctx.fill();
			ctx.save();
			ctx.translate(width / 2, height * .93);
			ctx.scale(k, k);
			drawRobot(ctx, {
				x: 0,
				y: 0,
				face,
				anim,
				animFrame: Math.floor(t * 7.5) % 4,
				move: null,
				moveFrame: 0,
				flash: 0,
				time: t,
				look
			});
			ctx.restore();
			if (!still0 || !robotReady(look) && ++tries < 180) raf = requestAnimationFrame(draw);
		};
		raf = requestAnimationFrame(draw);
		return () => cancelAnimationFrame(raf);
	}, [
		look.colour,
		look.trim,
		look.shape,
		look.size,
		look.top,
		look.eyes,
		look.parts,
		look.champion,
		width,
		height,
		face,
		anim,
		still,
		glow
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref,
		className,
		style: {
			width,
			height
		},
		role: label ? "img" : void 0,
		"aria-label": label,
		"aria-hidden": label ? void 0 : true
	});
}
//#endregion
//#region src/games/brawl/renderer.ts
/**
* Bolt Brawlers' fight scene (docs/BRAWL-PLAN.md section 6): neon arena backdrops per league (Rookie Yard: a scrapyard at
* sunset; Neon City: a rooftop at night with signs; Sky Tower: an arena above the clouds), drawn in code and replaced by the
* painting when one exists (art.ts); a floor with neon lines, a camera that zooms in when the robots are close and follows them
* (neon-fist's dynamic camera), shadows, the robots (sprites.ts), Spark Balls and effects. Drawing only: it reads the fight's
* state and never changes it.
*/
var LEAGUE_FLOOR = {
	1: {
		top: "#5a3a52",
		bottom: "#2a1830",
		line: "#ffb02a"
	},
	2: {
		top: "#2a2260",
		bottom: "#120c34",
		line: "#ff3fa4"
	},
	3: {
		top: "#c8e6ff",
		bottom: "#7aa8dc",
		line: "#ffffff"
	}
};
/** The backdrop of a league painted once into its own canvas (STAGE_W x STAGE_H). */
function makeBackdrop(league) {
	if (typeof document === "undefined") return null;
	const c = document.createElement("canvas");
	c.width = 960;
	c.height = 540;
	const g = c.getContext("2d");
	if (!g) return null;
	const rnd = seeded(league * 977);
	if (league === 1) {
		const sky = g.createLinearGradient(0, 0, 0, 452);
		sky.addColorStop(0, "#3b1d6e");
		sky.addColorStop(.45, "#c2467c");
		sky.addColorStop(.8, "#ff9a4a");
		sky.addColorStop(1, "#ffd36a");
		g.fillStyle = sky;
		g.fillRect(0, 0, 960, 540);
		g.fillStyle = "#ffe9a0";
		g.beginPath();
		g.arc(700, 330, 90, Math.PI, 0);
		g.fill();
		g.fillStyle = "rgba(255,255,255,0.35)";
		for (let i = 0; i < 4; i++) g.fillRect(560 + i * 20, 250 + i * 30, 280, 6);
		g.fillStyle = "#3a1c3e";
		g.beginPath();
		g.moveTo(0, 452);
		for (let x = 0; x <= 960; x += 40) g.lineTo(x, 392 - rnd() * 90 * (x < 300 || x > 700 ? 1 : .5));
		g.lineTo(960, 452);
		g.fill();
		g.fillStyle = "#26122c";
		g.fillRect(120, 130, 14, 322);
		g.fillRect(120, 130, 220, 12);
		g.fillRect(330, 130, 4, 90);
		g.fillRect(310, 214, 44, 26);
		for (let i = 0; i < 5; i++) {
			g.fillStyle = i % 2 ? "#50284f" : "#3a1c3e";
			g.beginPath();
			g.ellipse(820 + i % 2 * 14, 432 - i * 26, 40, 14, 0, 0, Math.PI * 2);
			g.fill();
		}
	} else if (league === 2) {
		const sky = g.createLinearGradient(0, 0, 0, 452);
		sky.addColorStop(0, "#0a0628");
		sky.addColorStop(.6, "#2a1066");
		sky.addColorStop(1, "#7a2a9a");
		g.fillStyle = sky;
		g.fillRect(0, 0, 960, 540);
		g.fillStyle = "#fff6d8";
		g.beginPath();
		g.arc(160, 100, 34, 0, Math.PI * 2);
		g.fill();
		for (let i = 0; i < 60; i++) {
			g.fillStyle = `rgba(255,255,255,${.3 + rnd() * .6})`;
			g.fillRect(rnd() * 960, rnd() * 200, 2, 2);
		}
		const signs = [
			"#ff3fa4",
			"#2fe6ff",
			"#ffe14a",
			"#8cff5a"
		];
		for (let x = -10, i = 0; x < 960; i++) {
			const w = 70 + rnd() * 70;
			const h = 150 + rnd() * 190;
			g.fillStyle = i % 2 ? "#150a3a" : "#1c0f4a";
			g.fillRect(x, 452 - h, w, h);
			for (let wy = 452 - h + 14; wy < 432; wy += 22) for (let wx = x + 8; wx < x + w - 10; wx += 16) if (rnd() > .55) {
				g.fillStyle = rnd() > .5 ? "#ffe9a0" : "#7be0ff";
				g.fillRect(wx, wy, 8, 11);
			}
			if (i % 3 === 0) {
				const col = signs[i % signs.length];
				g.save();
				g.shadowColor = col;
				g.shadowBlur = 22;
				g.fillStyle = col;
				g.fillRect(x + 10, 452 - h - 14, w - 20, 8);
				g.fillRect(x + w / 2 - 3, 452 - h - 56, 6, 44);
				g.restore();
			}
			x += w + 6;
		}
	} else {
		const sky = g.createLinearGradient(0, 0, 0, 540);
		sky.addColorStop(0, "#3a7bd5");
		sky.addColorStop(.55, "#a8d8ff");
		sky.addColorStop(1, "#fff2e0");
		g.fillStyle = sky;
		g.fillRect(0, 0, 960, 540);
		g.fillStyle = "rgba(255,255,255,0.9)";
		g.beginPath();
		g.arc(790, 110, 46, 0, Math.PI * 2);
		g.fill();
		for (const [x, h, w] of [
			[
				100,
				260,
				26
			],
			[
				210,
				190,
				20
			],
			[
				800,
				280,
				30
			],
			[
				900,
				200,
				22
			]
		]) {
			g.fillStyle = "#c8dcf5";
			g.fillRect(x - w / 2, 452 - h, w, h);
			g.fillStyle = "#ff7ad0";
			g.beginPath();
			g.arc(x, 452 - h - 6, 7, 0, Math.PI * 2);
			g.fill();
		}
		for (let layer = 0; layer < 3; layer++) {
			g.fillStyle = `rgba(255,255,255,${.5 + layer * .2})`;
			for (let x = -40; x < 1020; x += 70 + rnd() * 40) {
				const y = 432 + layer * 22 - rnd() * 40;
				g.beginPath();
				g.ellipse(x, y, 70 + rnd() * 40, 26 + rnd() * 14, 0, 0, Math.PI * 2);
				g.fill();
			}
		}
	}
	return c;
}
/** A tiny repeatable random sequence (drawing only: the same backdrop every time). */
function seeded(seed) {
	let x = seed | 0 || 1;
	return () => {
		x ^= x << 13;
		x ^= x >>> 17;
		x ^= x << 5;
		return (x >>> 0) % 1e5 / 1e5;
	};
}
var Scene = class {
	league;
	w = 960;
	h = 540;
	dpr = 1;
	back;
	zoom = 1;
	camX = 480;
	camY = 300;
	last = -1;
	constructor(league) {
		this.league = league;
		this.back = makeBackdrop(league);
	}
	resize(w, h, dpr) {
		this.w = w;
		this.h = h;
		this.dpr = dpr;
	}
	/** The base scale: the 960 x 540 stage fits inside the canvas. */
	get base() {
		return Math.min(this.w / 960, this.h / 540);
	}
	draw(ctx, d) {
		const { state: s } = d;
		const { w, h } = this;
		ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
		const a = s.fighters[0];
		const b = s.fighters[1];
		const dist = Math.abs(a.x - b.x);
		const targetZoom = Math.max(1, Math.min(1.32, 1.55 - dist / 520)) + d.zoomKick;
		const dt = this.last < 0 ? 1 : Math.min(3, Math.max(.2, (d.time - this.last) * 60));
		this.last = d.time;
		const k = 1 - Math.pow(.88, dt);
		this.zoom += (targetZoom - this.zoom) * k;
		const viewW = 960 / this.zoom;
		const viewH = 540 / this.zoom;
		const wantX = (a.x + b.x) / 2;
		const wantY = 452 - viewH * .32;
		this.camX += (Math.max(viewW / 2, Math.min(960 - viewW / 2, wantX)) - this.camX) * k;
		this.camY += (Math.max(viewH / 2, Math.min(540 - viewH / 2, wantY)) - this.camY) * k;
		const painted = arenaPicture(this.league);
		const par = (this.camX - 480) * -.06;
		const cover = Math.max(w / 960, h / 540) * 1.06 * (1 + (this.zoom - 1) * .25);
		ctx.save();
		ctx.translate(w / 2 + par * this.base, h / 2);
		ctx.scale(cover, cover);
		if (painted) ctx.drawImage(painted, -480, -270, 960, 540);
		else if (this.back) ctx.drawImage(this.back, -480, -270, 960, 540);
		ctx.restore();
		ctx.save();
		const sc = this.base * this.zoom;
		ctx.translate(w / 2 + d.shakeX, h / 2 + d.shakeY);
		ctx.scale(sc, sc);
		ctx.translate(-this.camX, -this.camY);
		this.floor(ctx, d.time);
		for (const f of s.fighters) {
			const lift = Math.max(0, Math.min(1, (452 - f.y) / 220));
			ctx.fillStyle = `rgba(0,0,0,${.32 * (1 - lift * .6)})`;
			ctx.beginPath();
			ctx.ellipse(f.x, 456, 54 * (1 - lift * .4), 11 * (1 - lift * .4), 0, 0, Math.PI * 2);
			ctx.fill();
		}
		const order = a.move && !b.move ? [1, 0] : [0, 1];
		for (const i of order) {
			const f = s.fighters[i];
			const jolt = s.hitstop > 0 && (f.state === "hitstun" || f.state === "airstun" || f.state === "blockstun") ? (s.hitstop % 2 ? 1 : -1) * (f.state === "blockstun" ? 2 : 5) : 0;
			drawRobot(ctx, {
				x: f.x + jolt,
				y: f.y,
				face: f.face,
				anim: f.anim,
				animFrame: f.animFrame,
				move: f.move,
				moveFrame: f.moveFrame,
				flash: f.flash,
				invuln: f.move === "super",
				time: d.time,
				look: d.looks[i],
				down: d.matchOver && f.anim === "ko"
			});
		}
		for (const p of s.projectiles) drawSpark(ctx, p.x, p.y, p.vx, p.owner, d.time);
		d.fx.draw(ctx);
		ctx.restore();
		if (d.flash > 0) {
			ctx.fillStyle = `rgba(255,255,255,${Math.min(.85, d.flash)})`;
			ctx.fillRect(0, 0, w, h);
		}
		const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .45, w / 2, h / 2, Math.max(w, h) * .75);
		vg.addColorStop(0, "rgba(0,0,0,0)");
		vg.addColorStop(1, "rgba(0,0,0,0.35)");
		ctx.fillStyle = vg;
		ctx.fillRect(0, 0, w, h);
	}
	floor(ctx, time) {
		const f = LEAGUE_FLOOR[this.league] ?? LEAGUE_FLOOR[1];
		const g = ctx.createLinearGradient(0, 452, 0, 940);
		g.addColorStop(0, f.top);
		g.addColorStop(1, f.bottom);
		ctx.fillStyle = g;
		ctx.fillRect(-1800, 452, 4560, 900);
		ctx.save();
		ctx.shadowColor = f.line;
		ctx.shadowBlur = 14;
		ctx.strokeStyle = f.line;
		ctx.lineWidth = 4;
		ctx.beginPath();
		ctx.moveTo(-1800, 452);
		ctx.lineTo(2760, 452);
		ctx.stroke();
		ctx.restore();
		ctx.strokeStyle = this.league === 3 ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.14)";
		ctx.lineWidth = 2;
		for (let i = -20; i <= 30; i++) {
			ctx.beginPath();
			ctx.moveTo(480 + i * 60, 452);
			ctx.lineTo(480 + i * 190, 612);
			ctx.stroke();
		}
		for (let j = 1; j < 4; j++) {
			ctx.beginPath();
			ctx.moveTo(-1800, 452 + j * j * 9);
			ctx.lineTo(2760, 452 + j * j * 9);
			ctx.stroke();
		}
	}
};
//#endregion
//#region src/games/brawl/sfx.ts
/**
* Bolt Brawlers' sounds, all made in the browser (Web Audio through the site's shared player, no sound files), in the spirit
* of neon-fist's synth: thuds for punches and kicks, a zap for the Spark Ball, a rising whoosh for the Super, clanks and a
* sad-but-silly power-down for a knockout. Every sound gets a small random pitch wobble so repeats never sound the same (this
* is only sound, so Math.random is fine: the fight itself stays deterministic). One gentle limiter, at most MAX_VOICES notes at
* once, and rapid repeats of one sound are thinned out. Callers check the sound on/off switch first (FightScreen's `snd`).
*/
var MAX_VOICES = 12;
var GAP = {
	punch: .05,
	kick: .05,
	heavy: .08,
	block: .06,
	whoosh: .06,
	spark: .1,
	sparkHit: .08,
	jump: .15,
	land: .12,
	spin: .1,
	tick: .08
};
var IMPORTANT = /* @__PURE__ */ new Set([
	"powerDown",
	"superGo",
	"superHit",
	"win",
	"lose",
	"fight",
	"right",
	"wrong"
]);
var bus = null;
var voices = 0;
var lastAt = {};
function getBus() {
	const ctx = sharedAudio();
	if (!ctx) return null;
	if (bus && bus.ctx === ctx) return bus;
	const master = ctx.createGain();
	master.gain.value = .7;
	const limiter = ctx.createDynamicsCompressor();
	limiter.threshold.value = -16;
	limiter.knee.value = 12;
	limiter.ratio.value = 10;
	limiter.attack.value = .003;
	limiter.release.value = .15;
	master.connect(limiter).connect(ctx.destination);
	const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 1.2), ctx.sampleRate);
	const d = noise.getChannelData(0);
	for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
	bus = {
		ctx,
		out: master,
		noise
	};
	return bus;
}
var wob = (amount) => 1 + (Math.random() * 2 - 1) * amount;
/** A note sliding from f0 to f1 over `dur` seconds, starting `at` seconds from now. */
function tone(b, o, f0, f1, dur, type, amp, at = 0) {
	const t = b.ctx.currentTime + at;
	const osc = b.ctx.createOscillator();
	const g = b.ctx.createGain();
	osc.type = type;
	osc.frequency.setValueAtTime(Math.max(20, f0 * o.pitch), t);
	osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1 * o.pitch), t + dur);
	g.gain.setValueAtTime(1e-4, t);
	g.gain.exponentialRampToValueAtTime(Math.max(2e-4, amp * o.vol), t + .008);
	g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
	osc.connect(g).connect(b.out);
	osc.start(t);
	osc.stop(t + dur + .02);
}
/** A burst of filtered noise (thumps, whooshes, crunches). */
function noise(b, o, dur, f0, f1, amp, type = "lowpass", at = 0) {
	const t = b.ctx.currentTime + at;
	const src = b.ctx.createBufferSource();
	src.buffer = b.noise;
	const filter = b.ctx.createBiquadFilter();
	filter.type = type;
	filter.frequency.setValueAtTime(f0 * o.pitch, t);
	filter.frequency.exponentialRampToValueAtTime(Math.max(40, f1 * o.pitch), t + dur);
	filter.Q.value = 1.2;
	const g = b.ctx.createGain();
	g.gain.setValueAtTime(Math.max(2e-4, amp * o.vol), t);
	g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
	src.connect(filter).connect(g).connect(b.out);
	src.start(t, Math.random() * .5);
	src.stop(t + dur + .02);
}
function sfx(name, opts = {}) {
	try {
		const b = getBus();
		if (!b) return;
		const now = b.ctx.currentTime;
		if (now - (lastAt[name] ?? -9) < (GAP[name] ?? 0)) return;
		if (voices >= MAX_VOICES + (IMPORTANT.has(name) ? 4 : 0)) return;
		lastAt[name] = now;
		voices++;
		setTimeout(() => voices = Math.max(0, voices - 1), 450);
		const o = {
			vol: (opts.vol ?? 1) * wob(.08),
			pitch: (opts.pitch ?? 1) * wob(.05)
		};
		switch (name) {
			case "punch":
				noise(b, o, .09, 1800, 300, .5);
				tone(b, o, 180, 70, .1, "square", .28);
				break;
			case "kick":
				noise(b, o, .12, 1400, 200, .6);
				tone(b, o, 140, 50, .14, "square", .34);
				break;
			case "heavy":
				noise(b, o, .2, 1100, 120, .8);
				tone(b, o, 110, 40, .22, "sawtooth", .42);
				tone(b, o, 900, 300, .06, "square", .15);
				break;
			case "block":
				noise(b, o, .07, 3200, 900, .35, "bandpass");
				tone(b, o, 520, 380, .08, "triangle", .22);
				break;
			case "whoosh":
				noise(b, o, .14, 600, 2400, .16, "bandpass");
				break;
			case "spark":
				tone(b, o, 300, 1300, .22, "sawtooth", .2);
				noise(b, o, .18, 1e3, 4e3, .12, "highpass");
				break;
			case "sparkHit":
				tone(b, o, 900, 120, .2, "sawtooth", .3);
				noise(b, o, .16, 5e3, 600, .35);
				break;
			case "uppercut":
				tone(b, o, 160, 900, .3, "sawtooth", .26);
				noise(b, o, .3, 500, 3e3, .22, "bandpass");
				break;
			case "spin":
				tone(b, o, 220, 480, .18, "triangle", .18);
				noise(b, o, .22, 900, 2600, .18, "bandpass");
				break;
			case "superReady":
				for (let i = 0; i < 4; i++) tone(b, o, 520 * Math.pow(1.26, i), 520 * Math.pow(1.26, i) * 1.01, .12, "square", .14, i * .07);
				break;
			case "superGo":
				tone(b, o, 120, 1500, .5, "sawtooth", .34);
				tone(b, o, 180, 2200, .5, "square", .14);
				noise(b, o, .5, 400, 5e3, .4, "bandpass");
				break;
			case "superHit":
				noise(b, o, .5, 2400, 90, 1);
				tone(b, o, 90, 28, .5, "sawtooth", .6);
				tone(b, o, 1400, 200, .3, "square", .2);
				break;
			case "superMiss":
				tone(b, o, 420, 150, .35, "triangle", .3);
				break;
			case "powerDown":
				noise(b, o, .35, 3e3, 200, .7);
				tone(b, o, 520, 60, .9, "sawtooth", .34);
				tone(b, o, 340, 40, 1.1, "square", .16, .12);
				for (let i = 0; i < 4; i++) tone(b, o, 900 - i * 120, 500 - i * 60, .07, "triangle", .18, .5 + i * .12);
				break;
			case "ready":
				tone(b, o, 440, 440, .18, "square", .22);
				break;
			case "fight":
				tone(b, o, 660, 660, .12, "square", .26);
				tone(b, o, 990, 990, .26, "square", .28, .1);
				break;
			case "roundEnd":
				tone(b, o, 330, 220, .3, "triangle", .3);
				break;
			case "win":
				[
					523,
					659,
					784,
					1047,
					784,
					1047
				].forEach((f, i) => tone(b, o, f, f, .18, "square", .2, i * .11));
				break;
			case "lose":
				[
					392,
					330,
					262,
					196
				].forEach((f, i) => tone(b, o, f, f * .96, .28, "triangle", .26, i * .16));
				break;
			case "jump":
				tone(b, o, 220, 520, .12, "triangle", .14);
				break;
			case "land":
				noise(b, o, .07, 700, 150, .22);
				break;
			case "buy":
				[
					660,
					880,
					1320
				].forEach((f, i) => tone(b, o, f, f, .1, "square", .16, i * .07));
				noise(b, o, .05, 6e3, 3e3, .1, "highpass", .2);
				break;
			case "sell":
				tone(b, o, 700, 400, .15, "triangle", .2);
				break;
			case "wrong":
				tone(b, o, 300, 200, .3, "square", .18);
				break;
			case "right":
				tone(b, o, 660, 990, .16, "square", .2);
				tone(b, o, 990, 1320, .2, "square", .2, .12);
				break;
			case "tick": tone(b, o, 900, 700, .04, "square", .1);
		}
	} catch {}
}
//#endregion
//#region src/games/brawl/Sue.tsx
/**
* Sprocket Sue, the garage mechanic who guides a pupil's first fight (docs/BRAWL-PLAN.md section 5.7): a small round robot with
* a spanner, drawn in code. `SueSays` is her speech bubble; the kit's FirstTimeTip uses her face.
*/
function SueFace({ size = 56 }) {
	const painted = artUrl("guide/sue");
	if (painted) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "bb-sue",
		src: painted,
		width: size,
		height: size,
		alt: "",
		"aria-hidden": "true"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "bb-sue",
		width: size,
		height: size,
		viewBox: "0 0 64 64",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M14 62 C14 47 21 43 32 43 C43 43 50 47 50 62 Z",
				fill: "#3a7bd5",
				stroke: "#173d7a",
				strokeWidth: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "25",
				y: "47",
				width: "14",
				height: "9",
				rx: "2",
				fill: "#5a98ee",
				stroke: "#173d7a",
				strokeWidth: "1.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				transform: "rotate(28 52 40)",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "50",
					y: "26",
					width: "5",
					height: "22",
					rx: "2.5",
					fill: "#c9d1d9",
					stroke: "#566573",
					strokeWidth: "1.4"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M47 26 a6 6 0 0 1 11 0 l-3 0 l0 -3 l-5 0 l0 3 z",
					fill: "#c9d1d9",
					stroke: "#566573",
					strokeWidth: "1.4"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "32",
				cy: "26",
				r: "18",
				fill: "#ffb347",
				stroke: "#8a4a00",
				strokeWidth: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "26",
				cy: "15",
				rx: "8",
				ry: "4",
				fill: "#ffd37a",
				opacity: "0.8"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "15",
				y: "20",
				width: "34",
				height: "14",
				rx: "7",
				fill: "#1a1030",
				stroke: "#8a4a00",
				strokeWidth: "1.6"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "25",
				cy: "27",
				r: "3.4",
				fill: "#7be0ff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "39",
				cy: "27",
				r: "3.4",
				fill: "#7be0ff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "26",
				cy: "26",
				r: "1.1",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "40",
				cy: "26",
				r: "1.1",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M27 38 Q32 42 37 38",
				stroke: "#8a4a00",
				strokeWidth: "2",
				fill: "none",
				strokeLinecap: "round"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M32 8 V3",
				stroke: "#8a4a00",
				strokeWidth: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "32",
				cy: "3",
				r: "2.6",
				fill: "#ff5ab0",
				stroke: "#8a4a00",
				strokeWidth: "1.2"
			})
		]
	});
}
/** Sue with a speech bubble. */
function SueSays({ text, onSkip, skipLabel = "Skip guide" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bb-suesays",
		"data-bbplay": true,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SueFace, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "bb-bubble",
				role: "status",
				"aria-live": "polite",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Sue:" }),
					" ",
					text
				]
			}),
			onSkip && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "bb-btn bb-btn--small bb-btn--ghost",
				onClick: onSkip,
				children: skipLabel
			})
		]
	});
}
//#endregion
//#region src/games/brawl/words.ts
/**
* Every fixed line Bolt Brawlers shows and Bella can say (docs/BRAWL-PLAN.md section 5.7): Sprocket Sue the garage mechanic's
* guide and tips, How to play (its numbers read from shared/brawl/config.ts and garage.ts), banners, rival names and lines, and
* the results. The screens use these words, and voiceLines.ts builds the clip list from the same functions, so text and clips
* can't drift. Maths questions and changing numbers are never read aloud.
*/
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/brawl/";
var pct = (x) => `${Math.round(x * 100)} percent`;
/** Sue's lines in the guided first fight (Rusty) and the first-time tips. */
var SUE = {
	hello: "Hi, I’m Sprocket Sue! I built your robot. Let’s fight Rusty!",
	helloPunch: "Tap Punch to hit Rusty. Walk up close first!",
	helloKeys: "Use the arrow keys to walk and Z to punch. Walk up close to Rusty first!",
	block: "Hold Block when Rusty swings. It stops the hit!",
	meter: "Your Super bar is full! Tap SUPER!",
	paused: "The fight is paused. Take your time.",
	special: "Tap Special to throw a Spark Ball!",
	garage: "Bolts buy new parts in the Garage. Each part has one quick question.",
	garageShop: "Spend bolts on armour, a power core, a Super charger and new moves. Each buy has one quick question.",
	gentle: "Gentle mode makes the rival slower and softer. Gold needs normal mode.",
	skipped: "Guide skipped. You can replay it from How to play.",
	turn: "Turn your device sideways for a bigger fight!"
};
/** Short lines said in a fight. */
var SHORT = {
	ready: "Ready?",
	fight: "Fight!",
	round1: "Round 1",
	round2: "Round 2",
	roundFinal: "Final round",
	poweredDown: "Powered down!",
	timeUp: "Time!",
	draw: "Nobody won that round.",
	superGo: "Super!",
	superMiss: "Not quite. The bar drops to half.",
	youWin: "You win!",
	youLose: "Powered down. Try again!",
	flawless: "Flawless!"
};
var MEDAL_LINE = {
	gold: "Gold medal!",
	silver: "Silver medal!",
	bronze: "Bronze medal!"
};
var RESULT_LINES = {
	newGold: "A new gold medal!",
	newMedal: "A better medal!",
	newRival: "A new rival is open!",
	tomorrow: "Well done! The next rival opens tomorrow. One new rival opens each day.",
	champion: "You beat a champion!",
	lost: "You lost that one, but you kept your bolts. Try again!",
	notChecked: "That fight couldn’t be checked, so it wasn’t saved.",
	shop: "Spend your bolts in the Garage."
};
/** Champion mode (docs/plans/brawl-champion/PLAN.md): the Ladder's tab, the Results and the Garage's rival paints. */
var CHAMPION_WORDS = {
	tab: "Champion",
	ladderTab: "Ladder",
	intro: "Champion mode: every rival is back with a gold trim. They hit harder, think faster and all use a Super.",
	oneADay: "One new Champion rematch opens each day. Champion wins pay one and a half times the bolts.",
	win: "Champion win!",
	newPaint: "You unlocked a rival paint for your robot!",
	next: "A new Champion rematch is open!",
	tomorrow: "Well done! The next Champion rematch opens tomorrow.",
	paints: "Beat a rival’s Champion rematch to unlock its colour. Free to fit."
};
/** The three leagues' one-line descriptions (the ladder). */
var LEAGUE_LINE = {
	1: "Rookie Yard: a scrapyard at sunset.",
	2: "Neon City: a rooftop at night.",
	3: "Sky Tower: an arena above the clouds."
};
var PART_WORD = {
	uppercut: "Rocket Uppercut",
	spin: "Spin Kick",
	armour: "Armour plating",
	core: "Power core",
	charger: "Super charger"
};
/** How to play, one block per heading. Every number comes from the game's settings. */
function howToPlay() {
	const special = (id) => PARTS.find((p) => p.id === id)?.name ?? PART_WORD[id];
	return [
		{
			id: "move",
			title: "Move",
			text: "Use the arrow keys to walk. Press up to jump and down to duck. On a touch screen, use the D-pad on the left."
		},
		{
			id: "hit",
			title: "Hit",
			text: "Z or Punch is a quick hit. X or Kick is slower and hits harder. Jump and kick to hit from above. Duck and kick for a low kick."
		},
		{
			id: "block",
			title: "Block",
			text: "Hold the arrow away from the rival to block, or hold V or Block. Stand to block high hits. Duck to block low kicks. Blocking is never free, so watch for the rival’s moves."
		},
		{
			id: "special",
			title: "Special",
			text: `Tap C or Special to throw a Spark Ball. With ${special("uppercut")} you can press up and Special for a rising hit. With ${special("spin")} you can press down and Special for a spinning kick. No tricky moves to remember.`
		},
		{
			id: "rounds",
			title: "Rounds",
			text: `Each round is 60 seconds. Power down the rival, or have more power left when the time is up, to win the round. Win 2 rounds to win the fight.`
		},
		{
			id: "super",
			title: "Super charge",
			text: `Hitting and getting hit fills the Super bar. When it is full, press Space or tap SUPER for one maths question. A right answer unleashes a big Super move that can’t be blocked. A wrong answer shows the right answer, and the bar drops to ${Math.round(50)} percent.`
		},
		{
			id: "medals",
			title: "Medals",
			text: `Win a fight for bronze. Win both rounds for silver. Win both rounds with at least 50 percent of your power left for gold. Gold needs normal mode.`
		},
		{
			id: "garage",
			title: "The Garage",
			text: `Spend bolts on ${special("uppercut")}, ${special("spin")}, armour plating (power ${ARMOUR_HP.join(", ")}), a power core (damage times ${CORE_DAMAGE.join(", ")}) and a Super charger (the bar fills times ${CHARGER_GAIN.join(", ")}). Each buy asks one quick question first. You can sell parts for half their price.`
		},
		{
			id: "paint",
			title: "Paint and tops",
			text: `Choose from ${PAINTS.length + 1} paint colours and ${TOPS.length} head tops. They are just for looks. Picking one you own is free.`
		},
		{
			id: "gentle",
			title: "Gentle mode",
			text: `The rival thinks slower, blocks less and deals ${pct(GENTLE_DAMAGE)} damage. Winning still opens the next rival. Gold needs normal mode.`
		},
		{
			id: "champion",
			title: "Champion mode",
			text: "Beat Mega Bolt to open Champion mode. Every rival comes back tougher, with a gold trim. One opens each day. Champion wins pay more bolts and unlock rival paints."
		},
		{
			id: "ladder",
			title: "The Neon Tower",
			text: `${RIVALS.length} rivals in 3 leagues, with a champion at the end of each. One new rival opens each day. Rematches are always free and give bolts, up to 500 a day. You get 10 fights a day.`
		}
	];
}
/** "Gold on Clank needs a 2-0 win with half your power left." (collection.ts goldHint). */
var goldHint = (name) => `Gold on ${name} needs a 2-0 win with half your power left.`;
/** Every next-step line the ladder can say (collection.ts nextStep). A price is fixed per part level, so each one is a line. */
function nextStepLines() {
	const buys = [];
	for (const id of [
		"uppercut",
		"armour",
		"core",
		"charger",
		"spin"
	]) {
		const part = PARTS.find((p) => p.id === id);
		if (part) {
			for (const price of part.prices) if (price > 0) buys.push(`Buy ${part.name} for ${price} bolts`);
		}
	}
	return [
		...RIVALS.map((r) => `Fight rival ${r.n}: ${r.name}`),
		...buys,
		"A new rival opens tomorrow. Fight again for more bolts!",
		...RIVALS.map((r) => `A new rival opens tomorrow. ${goldHint(r.name)}`),
		...RIVALS.map((r) => goldHint(r.name)),
		"Gold on every rival! You are the Tower Legend.",
		...RIVALS.map((r) => `Champion rematch ${r.n}: ${r.name}`),
		"A new Champion rematch opens tomorrow. Fight again for more bolts!",
		...RIVALS.map((r) => `Champion gold on ${r.name} needs a 2-0 win with half your power left.`),
		"Champion gold on every rival! You wear the Champion Crown."
	];
}
//#endregion
//#region src/games/brawl/FightScreen.tsx
/**
* The fight (docs/BRAWL-PLAN.md sections 1 and 6): a full-window canvas, a fixed 60 Hz step loop, power bars, the Super bar,
* the round timer and round dots over the picture, a touch pad (or the keys), the shared question pop-up at every Super, and
* Sprocket Sue's guided first fight.
*
* The rules step 60 times a second whatever the screen is doing (real time is added up and spent in 1/60 s steps). Every step's
* input mask is recorded and the list goes to the server on finish, which replays it with its own Super marks
* (shared/brawl/engine.ts replayFight). Steps are skipped only while nothing can happen: before the "Fight!" tap on the Versus
* card, while paused, and while a Super's question is open; a skipped step is never recorded, so the replay sees exactly the
* steps played here. The power-down slow-motion only makes real time longer than the steps, which the server allows.
*/
var STEP_MS = 1e3 / 60;
var MAX_STEPS_A_FRAME = 5;
var shown = (q) => ({
	id: q.slot,
	parts: q.parts,
	spoken: q.spoken,
	prompt: q.prompt,
	choices: q.choices,
	choiceLabels: q.choiceLabels,
	maxLength: q.maxLength,
	input: q.input,
	figure: q.figure
});
/** "6 × 7 = 42" from the question's parts, putting the answer where the question mark was. */
function factText(parts, answer) {
	if (!Number.isFinite(answer)) return "";
	return parts.some((p) => p.includes("?")) ? parts.map((p) => p.replace("?", String(answer))).join(" ") : `${parts.join(" ")} = ${answer}`;
}
var touchDevice = () => typeof matchMedia === "function" && (matchMedia("(pointer: coarse)").matches || matchMedia("(max-width: 760px)").matches);
var PAD_KEY = "brawl-pad";
function FightScreen({ backend, start, guide = false, talk = () => void 0, onGuideDone, seen, markSeen, onFinished, onLeave, autopilot = false, speed = 1 }) {
	const rival = rivalByN(Number(start.rival)) ?? rivalByN(1);
	const looks = (0, import_react.useMemo)(() => [pupilLook(start.loadout.paint, start.loadout.top), rivalLook(rival.n, start.champion === true)], [
		start.loadout.paint,
		start.loadout.top,
		rival.n,
		start.champion
	]);
	const { soundOn } = useSound();
	const soundRef = (0, import_react.useRef)(soundOn);
	soundRef.current = soundOn;
	const stageRef = (0, import_react.useRef)(null);
	const canvasRef = (0, import_react.useRef)(null);
	const G = (0, import_react.useRef)(null);
	if (G.current === null) G.current = {
		state: newFight(rival.n, start.loadout, {
			gentle: start.gentle,
			champion: start.champion === true,
			maths: start.maths,
			firstFight: start.firstFight,
			seed: start.seed
		}),
		hands: new Hands(),
		masks: [],
		paused: "versus",
		time: 0,
		prevMask: 0,
		shake: 0,
		flash: 0,
		zoomKick: 0,
		reply: void 0,
		replied: false,
		finishing: false,
		endWait: 0,
		bannerRound: 0,
		guideStep: guide ? "hello" : "done",
		seenBlockHint: false,
		lastSound: {},
		superRight: []
	};
	const g0 = G.current;
	const [hud, setHud] = (0, import_react.useState)(() => ({
		hp: [g0.state.fighters[0].hp, g0.state.fighters[1].hp],
		max: [g0.state.fighters[0].maxHp, g0.state.fighters[1].maxHp],
		meter: 0,
		timer: 60,
		round: 1,
		wins: [0, 0],
		combo: 0
	}));
	const [question, setQuestion] = (0, import_react.useState)(null);
	const [versus, setVersus] = (0, import_react.useState)(true);
	const [menu, setMenu] = (0, import_react.useState)(false);
	const [bubble, setBubble] = (0, import_react.useState)(null);
	const [tip, setTip] = (0, import_react.useState)(null);
	const [banner, setBanner] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(null);
	const [savingWhy, setSavingWhy] = (0, import_react.useState)("");
	const [announce, setAnnounce] = (0, import_react.useState)("");
	const [guiding, setGuiding] = (0, import_react.useState)(guide);
	const [padOn, setPadOn] = (0, import_react.useState)(() => {
		try {
			const v = localStorage.getItem(PAD_KEY);
			return v === null ? touchDevice() : v === "1";
		} catch {
			return touchDevice();
		}
	});
	const [turnTip, setTurnTip] = (0, import_react.useState)(() => typeof matchMedia === "function" && matchMedia("(max-aspect-ratio: 1/1) and (max-width: 760px)").matches);
	const guidingRef = (0, import_react.useRef)(guide);
	const talkRef = (0, import_react.useRef)(talk);
	talkRef.current = talk;
	const bubbleTimer = (0, import_react.useRef)(void 0);
	const tipTimer = (0, import_react.useRef)(void 0);
	const bannerTimer = (0, import_react.useRef)(void 0);
	const onFinishedRef = (0, import_react.useRef)(onFinished);
	onFinishedRef.current = onFinished;
	const sendRef = (0, import_react.useRef)(null);
	const resolveRef = (0, import_react.useRef)(() => void 0);
	const beginRef = (0, import_react.useRef)(() => void 0);
	const say = (text, ms = 5e3) => {
		talkRef.current(text);
		setBubble(text);
		setAnnounce(text);
		clearTimeout(bubbleTimer.current);
		if (ms) bubbleTimer.current = setTimeout(() => setBubble(null), ms);
	};
	const tipsShown = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const showTip = (kind, text) => {
		if (tipsShown.current.has(kind) || seen?.(kind)) return;
		tipsShown.current.add(kind);
		markSeen?.([kind]);
		talkRef.current(text);
		setTip(text);
		clearTimeout(tipTimer.current);
		tipTimer.current = setTimeout(() => setTip(null), 6500);
	};
	const showBanner = (text, kind, sub, ms = 1500) => {
		setBanner({
			text,
			sub,
			kind,
			key: Date.now() + Math.random()
		});
		setAnnounce(text);
		clearTimeout(bannerTimer.current);
		bannerTimer.current = setTimeout(() => setBanner(null), ms);
	};
	const skipGuide = () => {
		guidingRef.current = false;
		setGuiding(false);
		G.current.guideStep = "done";
		say(SUE.skipped, 3500);
		onGuideDone?.(true);
	};
	(0, import_react.useEffect)(() => {
		const pause = () => {
			const g = G.current;
			if (g.paused === null && !g.state.finished) {
				g.paused = "menu";
				g.hands.clear();
				setMenu(true);
			}
		};
		const down = (e) => {
			const g = G.current;
			const t = e.target;
			if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
			if (g.paused === "question") return;
			const k = e.key.toLowerCase();
			if (g.paused === "versus" && (k === "enter" || k === " ")) {
				e.preventDefault();
				beginRef.current();
				return;
			}
			if (k === "p" || k === "escape") {
				e.preventDefault();
				if (g.paused === "menu") {
					g.paused = null;
					setMenu(false);
				} else pause();
				return;
			}
			if (g.paused) return;
			const bit = keyBit(e);
			if (!bit) return;
			if (t && /^(BUTTON|A)$/.test(t.tagName)) t.blur();
			e.preventDefault();
			if (!e.repeat) g.hands.keyDown(k, bit);
		};
		const up = (e) => G.current.hands.keyUp(e.key.toLowerCase());
		const clear = () => G.current.hands.clear();
		const hide = () => {
			if (document.hidden) pause();
		};
		window.addEventListener("keydown", down);
		window.addEventListener("keyup", up);
		window.addEventListener("blur", clear);
		document.addEventListener("visibilitychange", hide);
		return () => {
			window.removeEventListener("keydown", down);
			window.removeEventListener("keyup", up);
			window.removeEventListener("blur", clear);
			document.removeEventListener("visibilitychange", hide);
		};
	}, []);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		const stage = stageRef.current;
		const c2d = canvas?.getContext("2d");
		if (!canvas || !stage || !c2d) return;
		const g = G.current;
		const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
		const scene = new Scene(rival.league);
		const fx = new Fx(reduced);
		preload([
			`arena/${[
				"rookie-yard",
				"neon-city",
				"sky-tower"
			][rival.league - 1]}`,
			"guide/sue",
			"hero/robot",
			`rivals/${rival.n}`,
			...["hero", String(rival.n)].flatMap((r) => POSE_NAMES.map((p) => `poses/${r}/${p}`))
		]);
		const resize = () => {
			const r = stage.getBoundingClientRect();
			const dpr = Math.min(2, window.devicePixelRatio || 1);
			const w = Math.max(1, Math.round(r.width));
			const h = Math.max(1, Math.round(r.height));
			canvas.width = Math.round(w * dpr);
			canvas.height = Math.round(h * dpr);
			scene.resize(w, h, dpr);
		};
		resize();
		const ro = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
		ro?.observe(stage);
		const snd = (name, vol = 1, pitch = 1) => {
			if (soundRef.current) sfx(name, {
				vol,
				pitch
			});
		};
		const shake = (amount) => {
			if (!reduced) g.shake = Math.max(g.shake, amount);
		};
		const flash = (amount) => {
			g.flash = Math.max(g.flash, reduced ? amount * .4 : amount);
		};
		const kick = (amount) => {
			if (!reduced) g.zoomKick = Math.max(g.zoomKick, amount);
		};
		const onEvent = (ev) => {
			const s = g.state;
			switch (ev.type) {
				case "hit": {
					const heavy = ev.damage >= 11;
					fx.hit(ev.x, ev.y, heavy, false, s.fighters[ev.who === 0 ? 0 : 1].face);
					snd(ev.move === "kick" || ev.move === "lowKick" || ev.move === "jumpKick" ? "kick" : heavy ? "heavy" : "punch");
					shake(ev.knock ? 9 : heavy ? 6 : 3);
					if (ev.counter) {
						fx.ring(ev.x, ev.y, "#ffffff", 10);
						fx.text("COUNTER!", ev.x, ev.y - 90, "#7be0ff", 34);
						snd("heavy");
					}
					if (ev.knock) kick(.06);
					if (ev.who === 0 && ev.combo >= 3) fx.text(`${ev.combo} HITS!`, ev.x, ev.y - 50, "#ffe680", 30 + Math.min(14, ev.combo * 2));
					break;
				}
				case "block":
					fx.hit(ev.x, ev.y, false, true, 1);
					snd("block");
					break;
				case "whiff":
					snd("whoosh", .6);
					break;
				case "special":
					snd(ev.move === "uppercut" ? "uppercut" : ev.move === "spinKick" ? "spin" : "spark");
					break;
				case "projectile":
					snd("spark");
					break;
				case "ko":
					fx.powerDown(ev.x, 452);
					snd("powerDown");
					shake(12);
					flash(.6);
					kick(.14);
					showBanner(SHORT.poweredDown, "big", void 0, 2e3);
					talkRef.current(SHORT.poweredDown);
					break;
				case "round-start":
					showBanner(SHORT.fight, "big", void 0, 900);
					talkRef.current(SHORT.fight);
					snd("fight");
					break;
				case "round-end":
					if (ev.by === "time") {
						showBanner(ev.who < 0 ? SHORT.draw : SHORT.timeUp, "plain", void 0, 1600);
						snd("roundEnd");
					}
					break;
				case "super-ask":
					snd("superReady");
					break;
				case "super-go":
					snd("superGo");
					flash(.55);
					kick(.1);
					showBanner(SHORT.superGo, "super", void 0, 1100);
					talkRef.current(SHORT.superGo);
					break;
				case "super-hit":
					fx.hit(ev.x, ev.y, true, false, 1);
					fx.ring(ev.x, ev.y, "#ffe680", 14);
					fx.ring(ev.x, ev.y, "#ff9ad8", 6);
					snd("superHit");
					shake(14);
					flash(.7);
					kick(.12);
					break;
				case "super-miss":
					snd("superMiss");
					showBanner(SHORT.superMiss, "plain", void 0, 2200);
					break;
				case "rival-super":
					snd("superGo");
					flash(.4);
					showBanner(`${rival.name}’s Super!`, "super", void 0, 1200);
					break;
				case "match-end":
					showBanner(ev.who === 0 ? SHORT.youWin : SHORT.youLose, ev.who === 0 ? "good" : "plain", void 0, 2400);
					talkRef.current(ev.who === 0 ? SHORT.youWin : SHORT.youLose);
					if (ev.who === 0) {
						fx.confetti(7, [
							"#ffd23a",
							"#ff3fa4",
							"#7be0ff",
							"#9bf06a",
							"#ff8a1f"
						]);
						snd("win");
					} else snd("lose");
					break;
				case "jump":
					snd("jump", .7);
					break;
				case "down":
					fx.dust(ev.x, 452, 8);
					snd("land", 1);
					snd("heavy", .6);
					shake(8);
					break;
				case "land":
					fx.dust(ev.x, 452, 3);
					snd("land", .7);
			}
		};
		resolveRef.current = (right) => {
			const idx = g.state.pendingSuper?.index ?? 0;
			g.superRight[idx] = right;
			const evs = resolveSuper(g.state, right);
			for (const e of evs) onEvent(e);
			g.hands.clear();
		};
		beginRef.current = () => {
			if (g.paused !== "versus") return;
			g.paused = null;
			setVersus(false);
			if (guidingRef.current) say(canvas.dataset.touch === "1" ? SUE.helloPunch : SUE.helloKeys, 0);
		};
		const finish = () => {
			if (g.finishing) return;
			g.finishing = true;
			g.paused = "end";
			g.hands.clear();
			setSaving("saving");
			const send = () => backend.finish(start.seed, encodeInputs(g.masks)).then((r) => {
				g.reply = r;
				setSaving(null);
			}, (e) => {
				setSavingWhy(e?.code === "busy" ? "The server is busy. Try again in a moment." : "Check the internet, then try again.");
				setSaving("failed");
			});
			sendRef.current = send;
			send();
			guidingRef.current = false;
		};
		let raf = 0;
		let last = performance.now();
		let acc = 0;
		const frame = (now) => {
			const real = Math.min(.1, (now - last) / 1e3);
			last = now;
			g.time += real;
			const s = g.state;
			if (!g.paused && !s.finished) {
				const slow = s.phase === "ko" && s.phaseT < 70 ? .45 : 1;
				acc += real * 1e3 * speed * slow;
				let steps = 0;
				while (acc >= STEP_MS && steps < MAX_STEPS_A_FRAME * speed && !g.paused && !s.finished) {
					acc -= STEP_MS;
					steps++;
					const mask = autopilot ? botMask(s, g.prevMask, 0) : backBlock(g.hands.mask(), s.fighters[0].face, s.fighters[1].move !== null || s.projectiles.some((p) => p.owner === 1));
					g.prevMask = mask;
					g.masks.push(mask);
					const events = stepFight(s, mask);
					for (const ev of events) onEvent(ev);
					if (s.pendingSuper) {
						const slot = s.pendingSuper.index;
						const q = start.maths ? start.supers[slot] : void 0;
						if (!q) {
							resolveRef.current(true);
							continue;
						}
						if (autopilot) {
							resolveRef.current(false);
							continue;
						}
						g.paused = "question";
						g.hands.clear();
						setQuestion({
							q,
							index: slot
						});
						talkRef.current(SUE.paused);
						if (guidingRef.current) say(SUE.paused, 0);
						setAnnounce(SUE.paused);
						break;
					}
				}
				if (steps >= MAX_STEPS_A_FRAME * speed) acc = 0;
			} else acc = 0;
			if (s.finished) finish();
			if (s.phase === "intro" && g.bannerRound !== s.round && g.paused !== "versus") {
				g.bannerRound = s.round;
				const text = s.round >= 3 ? SHORT.roundFinal : s.round === 2 ? SHORT.round2 : SHORT.round1;
				showBanner(text, "plain", SHORT.ready, 1500);
				talkRef.current(text);
				snd("ready");
			}
			if (guidingRef.current && !g.paused) {
				const [me, foe] = s.fighters;
				if (g.guideStep === "hello" && (g.masks.length > 240 || s.hitsLanded > 0)) {
					g.guideStep = "block";
					setBubble(null);
				}
				if (g.guideStep === "block" && foe.move && !g.seenBlockHint && s.phase === "fight") {
					g.seenBlockHint = true;
					say(SUE.block, 4500);
				}
				if (me.meter >= 100 && g.guideStep !== "meter" && g.guideStep !== "done") {
					g.guideStep = "meter";
					say(SUE.meter, 6e3);
				}
			} else if (!guidingRef.current && !g.paused && s.phase === "fight") {
				if (s.fighters[0].meter >= 100 && s.maths) showTip("meter", SUE.meter);
				if (s.phaseT > 300) showTip("special", SUE.special);
			}
			g.shake = Math.max(0, g.shake - real * 40);
			g.flash = Math.max(0, g.flash - real * 2.6);
			g.zoomKick = Math.max(0, g.zoomKick - real * .25);
			if (!g.paused || g.paused === "end") fx.update(Math.min(3, real * 60));
			if (!g.paused && !reduced) {
				for (const p of s.projectiles) fx.trail(p.x, p.y, p.owner === 0 ? "#ffb02a" : "#ff3fa4");
				for (const f of s.fighters) if (f.move === "super" && f.moveFrame > 10) fx.streaks(f.x, f.y, f.face);
			}
			if (g.finishing && g.reply !== void 0 && !g.replied) {
				g.endWait += real;
				if (g.endWait >= 2.6) {
					g.replied = true;
					onFinishedRef.current(g.reply);
				}
			}
			const sh = g.shake;
			scene.draw(c2d, {
				state: s,
				time: g.time,
				fx,
				flash: g.flash,
				zoomKick: g.zoomKick,
				looks,
				matchOver: s.finished,
				shakeX: sh ? (Math.random() - .5) * sh : 0,
				shakeY: sh ? (Math.random() - .5) * sh : 0
			});
			const [me, foe] = s.fighters;
			const next = {
				hp: [Math.max(0, Math.round(me.hp)), Math.max(0, Math.round(foe.hp))],
				max: [me.maxHp, foe.maxHp],
				meter: Math.min(100, Math.round(me.meter)),
				timer: s.timer,
				round: s.round,
				wins: [me.rounds, foe.rounds],
				combo: me.combo
			};
			setHud((o) => o.hp[0] === next.hp[0] && o.hp[1] === next.hp[1] && o.max[0] === next.max[0] && o.meter === next.meter && o.timer === next.timer && o.round === next.round && o.wins[0] === next.wins[0] && o.wins[1] === next.wins[1] ? o : next);
			raf = requestAnimationFrame(frame);
		};
		raf = requestAnimationFrame(frame);
		const auto = setTimeout(() => beginRef.current(), autopilot ? 400 : 3400);
		return () => {
			cancelAnimationFrame(raf);
			clearTimeout(auto);
			ro?.disconnect();
			clearTimeout(bubbleTimer.current);
			clearTimeout(tipTimer.current);
			clearTimeout(bannerTimer.current);
		};
	}, []);
	const g = G.current;
	const openMenu = () => {
		if (g.paused !== null) return;
		g.paused = "menu";
		g.hands.clear();
		setMenu(true);
	};
	const resume = () => {
		g.paused = null;
		setMenu(false);
	};
	const choosePad = (on) => {
		setPadOn(on);
		try {
			localStorage.setItem(PAD_KEY, on ? "1" : "0");
		} catch {}
	};
	const q = question?.q;
	const superReady = hud.meter >= 100;
	const pct = (hp, max) => Math.max(0, Math.min(100, Math.round(hp / max * 100)));
	const dots = (won) => Array.from({ length: 2 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i < won ? "bb-dot bb-dot--on" : "bb-dot" }, i));
	const lowMe = pct(hud.hp[0], hud.max[0]) <= 25;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bb-play",
		"data-pad": padOn ? "on" : "off",
		"data-guiding": guiding || void 0,
		"data-bbfight": true,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bb-stage",
				ref: stageRef,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
						ref: canvasRef,
						className: "bb-canvas",
						"data-touch": touchDevice() ? "1" : "0",
						role: "img",
						"aria-label": `Fight against ${rival.name}. Use the keys or the buttons.`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bb-hud",
						"data-bbplay": true,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bb-side bb-side--me",
								"aria-label": `Your robot, power ${hud.hp[0]} of ${hud.max[0]}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "bb-name",
										children: "You"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `bb-power${lowMe ? " bb-power--low" : ""}`,
										role: "meter",
										"aria-label": "Your power",
										"aria-valuemin": 0,
										"aria-valuemax": hud.max[0],
										"aria-valuenow": hud.hp[0],
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "bb-power__fill",
											style: { width: `${pct(hud.hp[0], hud.max[0])}%` }
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "bb-rounds",
										"aria-label": `${hud.wins[0]} rounds won`,
										children: dots(hud.wins[0])
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: `bb-super${superReady ? " bb-super--full" : ""}`,
										role: "meter",
										"aria-label": "Super bar",
										"aria-valuemin": 0,
										"aria-valuemax": 100,
										"aria-valuenow": hud.meter,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "bb-super__fill",
											style: { width: `${hud.meter}%` }
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "bb-super__word",
											children: superReady ? "SUPER READY!" : "SUPER"
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bb-clock",
								"aria-label": `${hud.timer} seconds left, round ${hud.round}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bb-clock__n",
									children: hud.timer
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "bb-clock__round",
									children: ["Round ", hud.round]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bb-side bb-side--foe",
								"aria-label": `${rival.name}, power ${hud.hp[1]} of ${hud.max[1]}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "bb-name",
										children: start.champion ? `👑 ${rival.name}` : rival.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "bb-power bb-power--foe",
										role: "meter",
										"aria-label": `${rival.name}’s power`,
										"aria-valuemin": 0,
										"aria-valuemax": hud.max[1],
										"aria-valuenow": hud.hp[1],
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "bb-power__fill",
											style: { width: `${pct(hud.hp[1], hud.max[1])}%` }
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "bb-rounds",
										"aria-label": `${hud.wins[1]} rounds won`,
										children: dots(hud.wins[1])
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bb-corner",
						"data-bbplay": true,
						children: [
							start.gentle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bb-chip",
								title: "Gentle mode",
								"aria-label": "Gentle mode",
								children: "🪶"
							}),
							guiding && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "bb-btn bb-btn--small bb-btn--ghost",
								onClick: skipGuide,
								children: "Skip guide"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "bb-btn bb-btn--small",
								onClick: openMenu,
								"aria-label": "Pause",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "⏸"
								}), " Pause"]
							})
						]
					}),
					banner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `bb-banner bb-banner--${banner.kind}`,
						role: "status",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "bb-banner__text",
							children: banner.text
						}), banner.sub && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "bb-banner__sub",
							children: banner.sub
						})]
					}, banner.key),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bb-talk",
						children: [bubble && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SueSays, {
							text: bubble,
							onSkip: guiding ? skipGuide : void 0
						}), tip && !bubble && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FirstTimeTip, {
							prefix: "bb",
							who: "Sue",
							face: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SueFace, { size: 44 }),
							say: tip,
							n: 0,
							of: 1,
							nextLabel: "Next",
							lastLabel: "Got it",
							closeLabel: "Close the tip",
							onNext: () => setTip(null),
							onClose: () => setTip(null)
						})]
					}),
					versus && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bb-versus",
						role: "dialog",
						"aria-label": `${rival.name} versus you`,
						"data-bbplay": true,
						onPointerDown: () => beginRef.current(),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bb-versus__side bb-versus__side--me",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RobotCanvas, {
									look: looks[0],
									width: 170,
									height: 220,
									label: "Your robot",
									glow: "rgba(123,224,255,0.45)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bb-versus__name",
									children: "You"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bb-versus__mid",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "bb-versus__vs",
										children: "VS"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "bb-versus__line",
										children: [
											"“",
											rival.line,
											"”"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "bb-btn bb-btn--play bb-btn--big",
										autoFocus: true,
										"data-key": "enter",
										onClick: () => beginRef.current(),
										children: "Fight!"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bb-versus__side bb-versus__side--foe",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RobotCanvas, {
									look: looks[1],
									width: 170,
									height: 220,
									face: -1,
									label: rival.name,
									glow: "rgba(255,63,164,0.45)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bb-versus__name",
									children: start.champion ? `👑 Champion ${rival.name}` : rival.name
								})]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pad, {
				hands: g.hands,
				on: padOn,
				superReady,
				turnTip: turnTip ? SUE.turn : null,
				onCloseTurn: () => setTurnTip(false)
			}),
			menu && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bb-confirm",
				role: "dialog",
				"aria-label": "Paused",
				"data-bbplay": true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bb-confirm__box",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Paused" }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Take a breath. The fight waits for you." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "bb-check",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: padOn,
								onChange: (e) => choosePad(e.target.checked)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Show the touch buttons" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bb-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "bb-btn bb-btn--play",
								onClick: resume,
								autoFocus: true,
								children: "Keep fighting"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "bb-btn bb-btn--ghost",
								onClick: onLeave,
								children: "Leave (not saved)"
							})]
						})
					]
				})
			}),
			saving === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bb-confirm",
				role: "alertdialog",
				"aria-label": "Couldn’t save",
				"data-bbplay": true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bb-confirm__box",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Your fight couldn’t be saved." }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: savingWhy }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bb-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "bb-btn bb-btn--play",
								autoFocus: true,
								onClick: () => {
									setSaving("saving");
									sendRef.current?.();
								},
								children: "Try again"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "bb-btn bb-btn--ghost",
								onClick: onLeave,
								children: "Ladder"
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "bb-sr",
				"aria-live": "polite",
				children: announce
			}),
			q && question && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: shown(q),
				title: "Super charge!",
				note: "The fight is paused. A right answer fires your Super. A wrong one shows the answer, and the bar drops to half.",
				spot: "brawl",
				onSubmit: async (value, ms) => {
					let r;
					try {
						r = await backend.answer(start.seed, q.slot, value, ms);
					} catch {
						r = {
							correct: false,
							answer: NaN
						};
					}
					return {
						correct: r.correct,
						fact: factText(q.parts, r.answer),
						boxBefore: 0,
						boxAfter: 0,
						answer: r.answer,
						...r.correct ? { reward: "Super!" } : {}
					};
				},
				onDone: (res) => {
					resolveRef.current(res.correct);
					g.paused = null;
					setQuestion(null);
					setBubble(null);
				}
			})
		]
	});
}
//#endregion
//#region src/games/brawl/HubButtons.tsx
/**
* Bolt Brawlers covers the whole window, over the hub's bar (docs/game-guide/3-files-and-clashes.md "Full window"), so the way
* back to the hub and the sound switch sit on the game's own screens.
*/
function HubButtons() {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "bb-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "bb-btn bb-btn--ghost bb-hubbtn",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), " Hub"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MusicButton, { className: "bb-btn bb-btn--ghost bb-hubbtn" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "bb-btn bb-btn--ghost bb-hubbtn",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "bb-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "bb-btn bb-btn--ghost bb-hubbtn" })
		]
	});
}
//#endregion
//#region src/games/brawl/Garage.tsx
/**
* The Garage (docs/BRAWL-PLAN.md section 3): spend bolts on new specials, armour, a power core, a Super charger, paint jobs and
* head tops. Each buy asks one quick question first (the shared question pop-up): right buys it, wrong shows the answer and
* offers a new try. Selling (half back, confirmed in the page) and fitting a paint or top need no question. The server checks
* every buy and sale.
*/
var MACHINES = [
	"spark",
	"uppercut",
	"spin",
	"armour",
	"core",
	"charger"
].map((id) => PARTS.find((p) => p.id === id));
function Garage({ progress, backend, firstTime, shopTip, unlimited, onProgress, onBack, onFight, fightLabel, mathsOn, talk, tipSeen, markTip }) {
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [message, setMessage] = (0, import_react.useState)(null);
	const [asked, setAsked] = (0, import_react.useState)(null);
	const [selling, setSelling] = (0, import_react.useState)(null);
	const [tip, setTip] = (0, import_react.useState)(null);
	const heading = (0, import_react.useRef)(null);
	const old = (0, import_react.useRef)(progress);
	old.current = progress;
	const { soundOn } = useSound();
	const play = (name) => soundOn && sfx(name);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	const back = screenUrl("garage", true);
	const gear = progress.gear;
	const load = loadoutFrom(gear);
	(0, import_react.useEffect)(() => {
		if (firstTime && !tipSeen("garage")) {
			markTip(["garage"]);
			talk?.(SUE.garage);
			setTip(SUE.garage);
		} else if (shopTip && !tipSeen("shop")) {
			markTip(["shop"]);
			talk?.(SUE.garageShop);
			setTip(SUE.garageShop);
		}
	}, []);
	const fail = (e) => {
		setMessage({
			text: e instanceof Error && e.message ? e.message : "That didn’t work. Please try again.",
			tone: "bad"
		});
	};
	const nameOf = (id) => partById(id)?.name ?? id;
	const buy = async (id) => {
		setBusy(id);
		setMessage(null);
		setSelling(null);
		try {
			const r = await backend.shopAsk(id);
			if (r.ask) setAsked({
				item: id,
				q: r.ask
			});
			else {
				onProgress(r.progress);
				play("buy");
				setMessage({
					text: `You got ${nameOf(id)}!`,
					tone: "good"
				});
			}
		} catch (e) {
			fail(e);
		}
		setBusy(null);
	};
	const sell = async (id) => {
		setBusy(id);
		setSelling(null);
		try {
			const before = old.current.bolts;
			const next = await backend.shopSell(id);
			onProgress(next);
			play("sell");
			setMessage({
				text: `Sold ${nameOf(id)}. +${next.bolts - before} bolts.`,
				tone: "plain"
			});
		} catch (e) {
			fail(e);
		}
		setBusy(null);
	};
	const fit = async (look, say) => {
		setBusy(`fit-${look.paint ?? look.top ?? "none"}`);
		try {
			onProgress(await backend.shopFit(look));
			setMessage({
				text: say,
				tone: "plain"
			});
		} catch (e) {
			fail(e);
		}
		setBusy(null);
	};
	const levelLabel = (p, level) => {
		if (p.id === "armour") return `Power ${ARMOUR_HP[level - 1]}`;
		if (p.id === "core") return `Damage ×${CORE_DAMAGE[level - 1]}`;
		if (p.id === "charger") return `Super bar ×${CHARGER_GAIN[level - 1]}`;
		return `level ${level}`;
	};
	const buyButton = (p) => {
		const next = nextLevel(gear, p.id);
		const price = priceOf(gear, p.id);
		if (next === null || price === null) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "bb-maxed",
			children: p.kind === "special" && p.id === "spark" ? "You have it" : "Best one!"
		});
		const afford = progress.bolts >= price;
		const single = p.prices.length === 1;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "bb-btn bb-btn--buy",
			disabled: busy !== null || !afford,
			onClick: () => void buy(p.id),
			"aria-label": afford ? `Buy ${p.name}${single ? "" : ` ${levelLabel(p, next)}`} for ${price} bolts` : `${p.name} costs ${price} bolts: you need ${price - progress.bolts} more`,
			children: busy === p.id ? "…" : afford ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				"Buy",
				single ? "" : ` ${levelLabel(p, next)}`,
				" · ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "bb-ico bb-ico--bolt",
					"aria-hidden": "true"
				}),
				price
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				"Costs ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "bb-ico bb-ico--bolt",
					"aria-hidden": "true"
				}),
				price,
				" · need ",
				price - progress.bolts,
				" more"
			] })
		});
	};
	const sellBox = (p) => {
		const worth = sellValue(gear, p.id);
		if (worth === null || worth <= 0) return null;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "bb-btn bb-btn--small bb-btn--ghost",
			disabled: busy !== null,
			onClick: () => setSelling(p.id),
			"aria-label": `Sell ${p.name} for ${worth} bolts`,
			children: "Sell"
		}), selling === p.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bb-sellbox",
			role: "alertdialog",
			"aria-label": `Sell ${p.name}?`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Sell ",
				p.name,
				" for ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: worth }),
				" bolts? That’s half."
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bb-row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "bb-btn bb-btn--small bb-btn--play",
					onClick: () => void sell(p.id),
					children: "Sell"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "bb-btn bb-btn--small bb-btn--ghost",
					autoFocus: true,
					onClick: () => setSelling(null),
					children: "Keep it"
				})]
			})]
		})] });
	};
	const paintsAll = [{ ...ORANGE }, ...PAINTS];
	const paintNames = [...paintsAll, ...RIVAL_PAINTS];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "bb-garage",
		"aria-labelledby": "bb-gar-h",
		style: back ? { ["--bb-back"]: `url(${back})` } : void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "bb-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bb-top__title",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "bb-gar-h",
						className: "bb-logo",
						tabIndex: -1,
						ref: heading,
						children: "Garage"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "bb-next",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SueFace, { size: 26 }), " Spend your bolts. Each buy has one quick question."]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bb-top__buttons",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "bb-wallet",
							"aria-label": `${progress.bolts} bolts to spend`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bb-ico bb-ico--bolt",
								"aria-hidden": "true"
							}), progress.bolts] })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "bb-btn bb-btn--play",
							"data-key": "enter",
							onClick: onFight,
							children: ["Fight: ", fightLabel]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "bb-btn bb-btn--ghost",
							"data-key": "esc",
							onClick: onBack,
							children: "Back to the ladder"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})
					]
				})]
			}),
			tip && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FirstTimeTip, {
				prefix: "bb",
				who: "Sue",
				face: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SueFace, { size: 44 }),
				say: tip,
				n: 0,
				of: 1,
				inline: true,
				nextLabel: "Next",
				lastLabel: "Got it",
				closeLabel: "Close the tip",
				onNext: () => setTip(null),
				onClose: () => setTip(null)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bb-gar",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bb-gar__stage",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RobotCanvas, {
						look: pupilLook(load.paint, load.top),
						width: 230,
						height: 260,
						glow: "rgba(255,140,60,0.4)",
						className: "bb-preview",
						label: `Your robot: armour level ${load.armour}, power core level ${load.core}, Super charger level ${load.charger}, ${specialsOwned(gear)} specials, ${paintNames.find((p) => p.id === load.paint)?.name ?? "Orange"} paint${load.top ? `, ${TOPS.find((t) => t.id === load.top)?.name} on top` : ""}`
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "bb-loadout",
						"aria-label": "Your robot",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Power: ", ARMOUR_HP[gear.armour - 1]] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Damage: ×", CORE_DAMAGE[gear.core - 1]] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Super bar: ×", CHARGER_GAIN[gear.charger - 1]] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
								"Specials: ",
								specialsOwned(gear),
								" of 3"
							] })
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bb-gar__shop",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							"aria-live": "polite",
							children: message && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: `bb-gar__msg bb-gar__msg--${message.tone}`,
								role: "status",
								children: [message.text, message.retry && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "bb-btn bb-btn--small",
									onClick: () => void buy(message.retry),
									children: "Try again"
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "bb-parts",
							children: MACHINES.map((p) => {
								const level = levelOf(gear, p.id);
								const top = p.prices.length;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "bb-partcard",
									"data-owned": p.kind === "special" && level > 0 ? true : void 0,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bb-partcard__head",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "bb-partcard__name",
												children: p.name
											}), top > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "bb-pips",
												role: "img",
												"aria-label": `Level ${level} of ${top}`,
												children: Array.from({ length: top }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i < level ? "bb-pip bb-pip--on" : "bb-pip" }, i))
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "bb-partcard__what",
											children: p.what
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bb-partcard__buttons",
											children: [buyButton(p), sellBox(p)]
										})
									]
								}, p.id);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "bb-looks",
							"aria-labelledby": "bb-paints-h",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									id: "bb-paints-h",
									className: "bb-h3",
									children: "Paint jobs"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "bb-dim",
									children: "Just for looks. Buy a colour once, then switch for free."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "bb-looks__row",
									children: paintsAll.map((p) => {
										const owned = gear.paints.includes(p.id);
										const part = partById(`paint-${p.id}`);
										const price = part ? part.prices[0] : 0;
										const sellable = owned && p.id !== ORANGE.id ? part : void 0;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "bb-look",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												className: "bb-swatch",
												"aria-pressed": gear.paint === p.id,
												disabled: busy !== null || !owned && progress.bolts < price,
												onClick: () => owned ? void fit({ paint: p.id }, `${p.name} paint is on.`) : void buy(`paint-${p.id}`),
												"aria-label": owned ? `${p.name} paint${gear.paint === p.id ? ", on" : ""}` : `Buy ${p.name} paint for ${price} bolts`,
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "bb-swatch__chip",
														style: { background: p.colour },
														"aria-hidden": "true"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "bb-swatch__name",
														children: p.name
													}),
													!owned && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "bb-ico bb-ico--bolt",
														"aria-hidden": "true"
													}), price] })
												]
											}), sellable && sellBox(sellable)]
										}, p.id);
									})
								})
							]
						}),
						(progress.paintsRival ?? []).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "bb-looks bb-looks--rival",
							"aria-labelledby": "bb-rpaints-h",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									id: "bb-rpaints-h",
									className: "bb-h3",
									children: "Rival paints 👑"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "bb-dim",
									children: [
										CHAMPION_WORDS.paints,
										" ",
										(progress.paintsRival ?? []).length,
										" of ",
										RIVAL_PAINTS.length,
										" unlocked."
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "bb-looks__row",
									children: RIVAL_PAINTS.filter((p) => gear.paints.includes(p.id)).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "bb-look",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "bb-swatch",
											"aria-pressed": gear.paint === p.id,
											disabled: busy !== null,
											onClick: () => void fit({ paint: p.id }, `${p.name} paint is on.`),
											"aria-label": `${p.name} paint${gear.paint === p.id ? ", on" : ""}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "bb-swatch__chip",
												style: { background: p.colour },
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "bb-swatch__name",
												children: p.name
											})]
										})
									}, p.id))
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "bb-looks",
							"aria-labelledby": "bb-tops-h",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								id: "bb-tops-h",
								className: "bb-h3",
								children: "Head tops"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bb-looks__row",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "bb-swatch",
									"aria-pressed": gear.top === null,
									disabled: busy !== null,
									onClick: () => void fit({ top: null }, "Plain head."),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "bb-swatch__chip bb-swatch__chip--none",
										"aria-hidden": "true",
										children: "–"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "bb-swatch__name",
										children: "Plain"
									})]
								}), TOPS.map((t) => {
									const owned = gear.tops.includes(t.id);
									const part = partById(`top-${t.id}`);
									const price = part ? part.prices[0] : 0;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "bb-look",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "bb-swatch",
											"aria-pressed": gear.top === t.id,
											disabled: busy !== null || !owned && progress.bolts < price,
											onClick: () => owned ? void fit({ top: t.id }, `${t.name} is on.`) : void buy(`top-${t.id}`),
											"aria-label": owned ? `${t.name}${gear.top === t.id ? ", on" : ""}` : `Buy ${t.name} for ${price} bolts`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "bb-swatch__chip bb-swatch__chip--none",
													"aria-hidden": "true",
													children: TOP_ICON[t.id]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "bb-swatch__name",
													children: t.name
												}),
												!owned && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "bb-ico bb-ico--bolt",
													"aria-hidden": "true"
												}), price] })
											]
										}), owned && part && sellBox(part)]
									}, t.id);
								})]
							})]
						}),
						!mathsOn && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "bb-dim",
							children: "Your teacher has maths off, so buying needs no question."
						}),
						unlimited && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "bb-dim",
							children: "Unlimited today."
						})
					]
				})]
			}),
			asked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: {
					id: asked.q.slot,
					parts: asked.q.parts,
					spoken: asked.q.spoken,
					prompt: asked.q.prompt,
					choices: asked.q.choices,
					choiceLabels: asked.q.choiceLabels,
					maxLength: asked.q.maxLength,
					input: asked.q.input,
					figure: asked.q.figure
				},
				title: `Buy ${nameOf(asked.item)}?`,
				note: `A right answer buys it for ${priceOf(gear, asked.item) ?? ""} bolts.`,
				spot: "brawl",
				onClose: () => {
					setAsked(null);
					setMessage({
						text: "No problem. Your bolts are safe.",
						tone: "plain"
					});
				},
				closeLabel: "Not now",
				onSubmit: async (value, ms) => {
					let r = null;
					try {
						r = await backend.shopAnswer(value, ms);
					} catch (e) {
						fail(e);
					}
					if (r?.progress) onProgress(r.progress);
					const answer = r?.answer ?? NaN;
					return {
						correct: r?.correct === true,
						fact: factText(asked.q.parts, answer),
						boxBefore: 0,
						boxAfter: 0,
						answer,
						...r?.correct ? { reward: "Bought!" } : {}
					};
				},
				onDone: (res) => {
					const item = asked.item;
					setAsked(null);
					if (res.correct) {
						play("buy");
						setMessage({
							text: `You got ${nameOf(item)}!`,
							tone: "good"
						});
					} else {
						play("wrong");
						setMessage((m) => m ?? {
							text: `Not quite. ${res.fact ? `${res.fact}. ` : ""}Want to try again?`,
							tone: "bad",
							retry: item
						});
					}
				}
			})
		]
	});
}
var TOP_ICON = {
	antenna: "📡",
	mohawk: "🦔",
	cap: "🧢",
	crown: "👑",
	horns: "🐂",
	propeller: "🚁"
};
//#endregion
//#region src/games/brawl/hints.ts
/**
* Sue's first-time tips (words.ts SUE): which a pupil has already had, from what they have done (the server keeps no separate
* list for Bolt Brawlers). During a sitting the screens remember what they showed (useSeenKinds). Keys: `special`, `garage`,
* `shop`, `gentle`.
*/
function hintsSeenFrom(p) {
	return [
		...p.fights >= 2 ? ["special"] : [],
		...p.fights > 0 ? ["garage"] : [],
		...p.gear.armour > 1 || p.gear.core > 1 || p.gear.charger > 1 || specialsOwned(p.gear) > 1 || p.gear.paints.length > 1 ? ["shop"] : [],
		...rivalRecord(p, "1").wins > 0 ? ["block"] : []
	];
}
//#endregion
//#region src/games/brawl/HowToPlay.tsx
/** How to play, on its own page. Every number is read from the game's settings (shared/brawl config and garage via words.ts). */
function HowToPlay({ onBack, onReplayGuide, busy = false, talk }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "bb-howto",
		"aria-labelledby": "bb-how-h",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "bb-top",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bb-top__title",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "bb-how-h",
					className: "bb-logo",
					tabIndex: -1,
					ref: heading,
					children: "How to play"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bb-top__buttons",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "bb-btn bb-btn--ghost",
					disabled: busy,
					onClick: onReplayGuide,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SueFace, { size: 26 }), " Replay the guide"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "bb-btn",
					"data-key": "enter esc",
					onClick: onBack,
					children: "Back"
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "bb-howto__body",
			children: howToPlay().map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bb-howto__card",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "bb-h3",
					children: [h.title, talk && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "bb-say",
						"aria-label": `Read “${h.title}” to me`,
						onClick: () => talk(h.text),
						children: "🔈"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: h.text })]
			}, h.id))
		})]
	});
}
//#endregion
//#region src/games/brawl/Ladder.tsx
/**
* The Neon Tower ladder (docs/BRAWL-PLAN.md section 1): the 12 rivals in 3 leagues (Rookie Yard, Neon City, Sky Tower) as portrait
* cards. Open rivals glow, beaten ones show their medal, the next one waits for tomorrow when one new rival has opened today,
* and the next-step line always says one thing to do. A champion ends each league. Once Mega Bolt is beaten a Champion tab shows
* every rival's Champion rematch (gold trim, its own champion medal; docs/plans/brawl-champion/PLAN.md).
*/
var MEDAL_WORD = {
	gold: "Gold",
	silver: "Silver",
	bronze: "Bronze"
};
function Ladder({ loaded, gentle, onGentle, onPlay, onGarage, onHowTo, busy, error, voice, talk }) {
	const { today, unlimited } = loaded;
	const progress = loaded.progress;
	const double = loaded.double === true;
	const step = nextStep(progress, today, unlimited, double);
	(0, import_react.useEffect)(() => talk?.(step), [step, talk]);
	const champ = loaded.champion ?? {
		open: false,
		rivals: [],
		opensTomorrow: false
	};
	const [tab, setTab] = (0, import_react.useState)(champ.open ? "champion" : "ladder");
	const inChamp = champ.open && tab === "champion";
	const recordOf = (id) => inChamp ? champRecord(progress, id) : rivalRecord(progress, id);
	const open = (n) => inChamp ? champ.rivals.includes(String(n)) : rivalOpen(progress, n, today, unlimited, double);
	const next = RIVALS.find((r) => recordOf(r.id).wins === 0 && open(r.n));
	const tomorrow = (inChamp ? champ.opensTomorrow : opensTomorrow(progress, today, unlimited, double)) ? RIVALS.find((r) => !open(r.n)) : void 0;
	const never = progress.fights === 0 && RIVALS.every((r) => rivalRecord(progress, r.id).wins === 0);
	const goldCount = golds(progress);
	const canGentle = !loaded.gentle;
	const back = screenUrl("ladder", true);
	(0, import_react.useEffect)(() => {
		if (next && next.league > 1) document.getElementById(`bb-league-${next.league}`)?.scrollIntoView({ block: "center" });
	}, [next?.league]);
	const card = (r) => {
		const rec = recordOf(r.id);
		const isOpen = open(r.n);
		const isNext = next?.n === r.n;
		const isTomorrow = tomorrow?.n === r.n;
		const state = rec.wins > 0 ? "done" : isOpen ? "open" : isTomorrow ? "tomorrow" : "locked";
		const tapHere = isNext && never && r.n === 1 && !inChamp;
		const painted = rivalUrl(r.n);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
			className: "bb-rival",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "bb-rivalbtn",
				"data-state": state,
				"data-next": isNext || void 0,
				"data-champion": r.champion || void 0,
				"data-crown": inChamp || void 0,
				"data-key": [r.n <= 9 ? String(r.n) : "", isNext ? "enter" : ""].filter(Boolean).join(" ") || void 0,
				disabled: !isOpen || busy,
				onClick: () => onPlay(r.n, inChamp),
				"aria-label": `${inChamp ? "Champion rematch" : "Rival"} ${r.n}, ${r.name}${r.champion ? ", league champion" : ""}${isOpen ? "" : isTomorrow ? ", opens tomorrow" : ", locked"}${rec.medal ? `, ${MEDAL_WORD[rec.medal]} medal` : ""}`,
				children: [
					r.n <= 9 && isOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: String(r.n) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "bb-rivalbtn__pic",
						"aria-hidden": "true",
						children: [
							painted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: painted,
								alt: "",
								width: 96,
								height: 110,
								loading: "lazy"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RobotCanvas, {
								look: rivalLook(r.n, inChamp),
								width: 96,
								height: 110,
								face: -1,
								still: state === "locked" || state === "tomorrow"
							}),
							state === "locked" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bb-rivalbtn__lock",
								children: "🔒"
							}),
							rec.medal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `bb-medal bb-medal--${rec.medal}` }),
							inChamp && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bb-rivalbtn__crown",
								children: "👑"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "bb-rivalbtn__n",
						children: r.champion && !inChamp ? "👑" : r.n
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "bb-rivalbtn__name",
						children: r.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "bb-rivalbtn__style",
						children: r.style
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "bb-rivalbtn__line",
						children: [
							state === "done" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "bb-rivalbtn__best",
								children: [
									rec.wins,
									" ",
									rec.wins === 1 ? "win" : "wins"
								]
							}),
							state === "open" && !tapHere && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bb-rivalbtn__go",
								children: isNext ? "Fight!" : "Rematch"
							}),
							inChamp && state === "done" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bb-rivalbtn__champ",
								children: "Champion win"
							}),
							state === "tomorrow" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bb-rivalbtn__dim",
								children: "Opens tomorrow"
							}),
							r.champion && state !== "done" && !inChamp && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bb-rivalbtn__boss",
								children: "Champion!"
							})
						]
					}),
					tapHere && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "bb-tapplay",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "bb" }), " Tap to fight"]
					})
				]
			})
		}, r.id);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "bb-ladder",
		"aria-labelledby": "bb-ladder-h",
		style: back ? { ["--bb-back"]: `url(${back})` } : void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "bb-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bb-top__title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							id: "bb-ladder-h",
							className: "bb-logo",
							children: ["Bolt ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Brawlers" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "bb-next",
							role: "status",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SueFace, { size: 26 }),
								" ",
								loaded.goesLeft === 0 ? "That’s all your fights for today. Come back tomorrow!" : step
							]
						}),
						loaded.goesLeft !== null && loaded.goesLeft > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "bb-goes",
							children: [
								loaded.goesLeft,
								" ",
								loaded.goesLeft === 1 ? "fight" : "fights",
								" left today"
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bb-top__buttons",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "bb-wallet",
							"aria-label": `${progress.bolts} bolts to spend, ${goldCount} of ${RIVALS.length} gold medals`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bb-ico bb-ico--bolt",
								"aria-hidden": "true"
							}), progress.bolts] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bb-ico bb-ico--medal",
									"aria-hidden": "true"
								}),
								goldCount,
								"/",
								RIVALS.length
							] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "bb-btn bb-btn--play",
							"data-key": "g",
							onClick: onGarage,
							children: "Garage"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "bb-btn bb-btn--ghost",
							"data-key": "i",
							onClick: onHowTo,
							children: "How to play"
						}),
						voice?.available && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "bb-btn bb-btn--ghost",
							"aria-pressed": voice.on,
							onClick: () => voice.setOn(!voice.on),
							children: voice.on ? "🗣️ Voice on" : "🔈 Voice off"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})
					]
				})]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "bb-error",
				role: "alert",
				children: error
			}),
			champ.open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bb-tabs",
				role: "group",
				"aria-label": "Ladder or Champion mode",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "bb-tab",
					"aria-pressed": !inChamp,
					onClick: () => setTab("ladder"),
					children: CHAMPION_WORDS.ladderTab
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "bb-tab bb-tab--champ",
					"aria-pressed": inChamp,
					"data-key": "c",
					onClick: () => setTab("champion"),
					children: ["👑 ", CHAMPION_WORDS.tab]
				})]
			}),
			inChamp && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "bb-champintro",
				children: [
					CHAMPION_WORDS.intro,
					" ",
					CHAMPION_WORDS.oneADay
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bb-leagues",
				"data-champ": inChamp || void 0,
				children: LEAGUES.map((l) => {
					const rivals = RIVALS.filter((r) => r.league === l.n);
					const beaten = rivals.filter((r) => recordOf(r.id).wins > 0).length;
					const first = rivals[0];
					const locked = !open(first.n) && recordOf(first.id).wins === 0;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						id: `bb-league-${l.n}`,
						className: `bb-league bb-league--${l.n}`,
						"data-locked": locked || void 0,
						"aria-label": `${l.name}, ${beaten} of ${rivals.length} rivals beaten`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
								className: "bb-league__head",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "bb-league__name",
									children: l.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "bb-league__count",
									children: [
										beaten,
										"/",
										rivals.length
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "bb-league__line",
								children: LEAGUE_LINE[l.n]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
								className: "bb-rivals",
								children: rivals.map(card)
							})
						]
					}, l.n);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bb-ladderfoot",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "bb-gentle",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: gentle || loaded.gentle,
						disabled: !canGentle,
						onChange: (e) => onGentle(e.target.checked)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Gentle mode 🪶" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: canGentle ? "Slower, softer rivals. Gold needs normal mode." : "Your teacher has gentle mode on for the class." })] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "bb-ladderfoot__note",
					children: loaded.unlimited ? "♾️ Unlimited today: the next rival opens as soon as you win." : double ? "2️⃣ Double Turns Day: two new rivals and twice the fights today." : "One new rival opens each day. Rematches are always free."
				})]
			})
		]
	});
}
//#endregion
//#region src/games/brawl/ResultsScreen.tsx
/**
* The results (docs/BRAWL-PLAN.md section 1): the medal drops in, the bolts count up, the rounds, hits, combos and Supers, and
* what opened. Everything here is the server's: it replayed the fight. A fight that was lost has no medal, keeps its bolts and
* says so kindly.
*/
var reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Counts from 0 up to `to` over about a second (straight to it with reduced motion). */
function useCountUp(to, delay = 0) {
	const [n, setN] = (0, import_react.useState)(() => reducedMotion() ? to : 0);
	(0, import_react.useEffect)(() => {
		if (reducedMotion()) return setN(to);
		let raf = 0;
		const startAt = performance.now() + delay;
		const tick = (now) => {
			const k = Math.max(0, Math.min(1, (now - startAt) / 1100));
			setN(Math.round(to * (1 - Math.pow(1 - k, 3))));
			if (k < 1) raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	}, [to, delay]);
	return n;
}
function ResultsScreen({ reply, rival, gentle, maths, today, unlimited, double = false, champion = false, onNext, onAgain, onGarage, onLadder, talk }) {
	const def = rivalByN(rival) ?? RIVALS[0];
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		heading.current?.focus();
		if (!reply) return talk?.(RESULT_LINES.notChecked);
		const u = reply.unlocks;
		if (reply.outcome === "lost") return talk?.(RESULT_LINES.lost);
		if (u.champion) return talk?.(u.newPaint ? CHAMPION_WORDS.newPaint : u.champTomorrow ? CHAMPION_WORDS.tomorrow : u.champNext ? CHAMPION_WORDS.next : CHAMPION_WORDS.win);
		talk?.(u.championDown ? RESULT_LINES.champion : u.rivalTomorrow ? RESULT_LINES.tomorrow : u.newRival ? RESULT_LINES.newRival : u.newGold ? RESULT_LINES.newGold : reply.medal ? MEDAL_LINE[reply.medal] : "");
	}, []);
	const bolts = useCountUp(reply?.bolts ?? 0, 600);
	const back = screenUrl("results", true);
	const style = back ? { ["--bb-back"]: `url(${back})` } : void 0;
	const mine = pupilLook(reply?.progress.gear.paint ?? "orange", reply?.progress.gear.top ?? null);
	if (!reply) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "bb-results",
		"aria-labelledby": "bb-res-h",
		style,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bb-results__card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "bb-res-h",
					className: "bb-h",
					tabIndex: -1,
					ref: heading,
					children: def.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: RESULT_LINES.notChecked }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bb-row",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "bb-btn bb-btn--play bb-btn--big",
						"data-key": "enter",
						onClick: onAgain,
						children: "Try again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "bb-btn bb-btn--ghost",
						"data-key": "esc",
						onClick: onLadder,
						children: "Ladder"
					})]
				})
			]
		})
	});
	const { unlocks } = reply;
	const lost = reply.outcome === "lost";
	const nextOpen = !lost && rival < RIVALS.length && (champion ? champOpen(reply.progress, rival + 1, today, unlimited, double) : rivalOpen(reply.progress, rival + 1, today, unlimited, double));
	const paint = unlocks.newPaint ? RIVAL_PAINTS.find((p) => p.id === unlocks.newPaint) : void 0;
	const nextRival = nextOpen ? rivalByN(rival + 1) : void 0;
	const supersRight = reply.supers.filter(Boolean).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "bb-results",
		"aria-labelledby": "bb-res-h",
		style,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "bb-results__rays",
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bb-results__card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					id: "bb-res-h",
					className: "bb-h",
					tabIndex: -1,
					ref: heading,
					children: [
						champion && "👑 ",
						def.name,
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: lost ? "bb-results__lost" : "bb-results__won",
							children: lost ? "won this one" : champion ? CHAMPION_WORDS.win : "powered down!"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bb-results__top",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bb-results__robots",
							"aria-hidden": "true",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RobotCanvas, {
								look: mine,
								width: 110,
								height: 140,
								anim: lost ? "ko" : "win",
								still: lost
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RobotCanvas, {
								look: rivalLook(def.n, champion),
								width: 110,
								height: 140,
								face: -1,
								anim: lost ? "win" : "ko",
								still: true
							})]
						}),
						reply.medal ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: `bb-bigmedal bb-bigmedal--${reply.medal}`,
							role: "img",
							"aria-label": `${MEDAL_WORD[reply.medal]} medal`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: MEDAL_WORD[reply.medal] })
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bb-sue-note",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SueFace, { size: 64 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: lost ? RESULT_LINES.lost : "No medal this time." })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "bb-results__bolts",
								"aria-label": `${reply.bolts} bolts collected`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "bb-ico bb-ico--bolt",
										"aria-hidden": "true"
									}),
									bolts,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: " bolts" }),
									gentle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										title: "Gentle mode",
										"aria-label": "Gentle mode",
										children: " 🪶"
									})
								]
							}),
							unlocks.newGold && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "bb-party",
								children: ["🥇 ", RESULT_LINES.newGold]
							}),
							unlocks.newMedal && !unlocks.firstWin && !unlocks.newGold && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "bb-party",
								children: ["⭐ ", RESULT_LINES.newMedal]
							}),
							unlocks.championDown && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "bb-party",
								children: ["👑 ", RESULT_LINES.champion]
							}),
							paint && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "bb-party",
								children: [
									"🎨 ",
									CHAMPION_WORDS.newPaint,
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: paint.name })
								]
							}),
							unlocks.champNext && nextRival && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "bb-party",
								children: ["🔓 ", CHAMPION_WORDS.next]
							}),
							unlocks.champTomorrow && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "bb-party",
								children: ["🌙 ", CHAMPION_WORDS.tomorrow]
							}),
							unlocks.newRival && nextRival && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "bb-party",
								children: [
									"🔓 ",
									RESULT_LINES.newRival,
									" ",
									nextRival.name,
									"."
								]
							}),
							unlocks.rivalTomorrow && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "bb-party",
								children: ["🌙 ", RESULT_LINES.tomorrow]
							}),
							gentle && !lost && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "bb-dim",
								children: "Gentle mode win. Gold needs normal mode."
							})
						] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bb-results__cols",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "bb-table",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", {
							className: "bb-sr",
							children: "How the fight went"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								children: "Rounds"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [
								reply.roundsWon,
								" won, ",
								reply.roundsLost,
								" lost"
							] })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								children: "Hits landed"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: reply.hitsLanded })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								children: "Best combo"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: reply.bestCombo })] }),
							maths && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								children: "Supers right"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [
								supersRight,
								" of ",
								reply.supers.length
							] })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "bb-table__total",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "row",
									children: "Bolts banked"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: ["+", unlocks.boltsBanked] })]
							})
						] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bb-found",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "bb-found__row",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "bb-ico bb-ico--bolt",
										"aria-hidden": "true"
									}),
									" You have ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: reply.progress.bolts }),
									" bolts to spend"
								]
							}),
							unlocks.capped && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "bb-found__row",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Today’s rematch bolts are used up" }),
									", so this fight banked ",
									unlocks.boltsBanked,
									". They come back tomorrow, and a first win always pays in full."
								]
							}),
							!lost && reply.medal === "bronze" && !gentle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "bb-found__row bb-dim",
								children: "Win both rounds for silver."
							}),
							!lost && reply.medal === "silver" && !gentle && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "bb-found__row bb-dim",
								children: [
									"Win both rounds with ",
									50,
									"% of your power left for gold."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "bb-found__row bb-dim",
								children: RESULT_LINES.shop
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bb-row bb-row--end",
					children: [
						nextRival && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "bb-btn bb-btn--play bb-btn--big",
							"data-key": "enter",
							onClick: () => onNext(nextRival.n),
							children: ["Next: ", nextRival.name]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: `bb-btn ${nextRival ? "" : "bb-btn--play bb-btn--big"}`,
							"data-key": nextRival ? void 0 : "enter",
							onClick: onAgain,
							children: lost ? "Try again" : "Fight again"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "bb-btn",
							"data-key": "g",
							onClick: onGarage,
							children: "Garage"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "bb-btn bb-btn--ghost",
							"data-key": "esc",
							onClick: onLadder,
							children: "Ladder"
						})
					]
				})
			]
		})]
	});
}
//#endregion
//#region src/games/brawl/voiceLines.ts
/**
* Every line Bella says in Bolt Brawlers (a clip each: public/voice/brawl/<slug>.mp3, recorded by
* `python3 -I scripts/voice-clips.py brawl` once the clips are made). Built from words.ts, the same words the screens show.
*/
function allVoiceLines() {
	const lines = [
		...Object.values(SUE),
		...Object.values(SHORT),
		...RIVALS.map((r) => r.name),
		...RIVALS.map((r) => r.line),
		...LEAGUES.map((l) => l.name),
		...Object.values(LEAGUE_LINE),
		...Object.values(MEDAL_LINE),
		...Object.values(RESULT_LINES),
		...Object.values(CHAMPION_WORDS),
		...howToPlay().map((h) => h.text),
		...nextStepLines()
	];
	return [...new Set(lines)];
}
var said = null;
/** The line itself if Bella has a clip for it, otherwise null (so changing numbers and questions are never read). */
function voiceLine(text) {
	said ??= new Set(allVoiceLines());
	return said.has(text) ? text : null;
}
//#endregion
//#region src/games/brawl/BrawlGame.tsx
/**
* Bolt Brawlers: the ladder, the Garage, How to play, the fight and the results (docs/BRAWL-PLAN.md). Everything sits in one
* full-window layer (`.bb-window`) over the hub. The game only talks to the backend it is given: the school's server in the hub
* (./backend.ts), the trial one in the preview (./trial.ts).
*/
var GENTLE_KEY = "brawl-gentle";
var readGentle = () => {
	try {
		return localStorage.getItem(GENTLE_KEY) === "1";
	} catch {
		return false;
	}
};
/** Which first-time tips a pupil has had, from what they have done (the server keeps no separate list for Bolt Brawlers). */
var seenFrom = (p) => hintsSeenFrom(p);
/** The rival "Fight!" starts: the first open one not yet beaten, else the furthest open one. */
function fightRival(p, today, unlimited, double) {
	const fresh = RIVALS.find((r) => rivalRecord(p, r.id).wins === 0 && rivalOpen(p, r.n, today, unlimited, double));
	if (fresh) return fresh.n;
	return [...RIVALS].reverse().find((r) => rivalOpen(p, r.n, today, unlimited, double))?.n ?? 1;
}
function BrawlGame({ backend, extra, onServer = false, autopilot, speed = 1 }) {
	const [screen, setScreen] = (0, import_react.useState)("ladder");
	const rootRef = (0, import_react.useRef)(null);
	useGameKeys(rootRef, screen !== "play");
	const [loaded, setLoaded] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const [gentle, setGentle] = (0, import_react.useState)(readGentle);
	const [run, setRun] = (0, import_react.useState)(null);
	const [rival, setRival] = (0, import_react.useState)(1);
	const [guide, setGuide] = (0, import_react.useState)(false);
	const [reply, setReply] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const voice = useReadAloud({ defaultOn: true });
	const talk = (0, import_react.useCallback)((text) => {
		const line = voiceLine(text);
		if (voice.on && line) speak(line, VOICE_FOLDER);
	}, [voice.on]);
	(0, import_react.useEffect)(() => stopSpeaking, []);
	const reload = (0, import_react.useCallback)(() => {
		setFailed(false);
		backend.load().then(setLoaded, () => setFailed(true));
	}, [backend]);
	(0, import_react.useEffect)(reload, [reload]);
	const initialSeen = (0, import_react.useMemo)(() => loaded ? seenFrom(loaded.progress) : [], [loaded === null]);
	const tips = useSeenKinds(initialSeen, () => Promise.resolve());
	const setProgress = (progress) => setLoaded((l) => l ? {
		...l,
		progress
	} : l);
	const chooseGentle = (on) => {
		setGentle(on);
		try {
			localStorage.setItem(GENTLE_KEY, on ? "1" : "0");
		} catch {}
	};
	const begin = async (n, replayGuide = false, champion = false) => {
		setBusy(true);
		setError(null);
		try {
			const def = RIVALS.find((r) => r.n === n) ?? RIVALS[0];
			const r = await backend.start(def.id, gentle || loaded?.gentle === true, champion);
			const p = loaded?.progress;
			setGuide(n === 1 && !champion && (replayGuide || !!p && !p.guideDone && p.fights === 0 && rivalRecord(p, def.id).wins === 0));
			setRun(r);
			setReply(null);
			setLoaded((l) => l && l.goesLeft !== null ? {
				...l,
				goesLeft: Math.max(0, l.goesLeft - 1)
			} : l);
			setRival(n);
			setScreen("play");
		} catch (e) {
			setError(e instanceof Error && e.message ? e.message : "Couldn’t start that fight. Please try again.");
			setScreen("ladder");
		}
		setBusy(false);
	};
	const guideDone = () => {
		backend.guideDone().then(setProgress, () => void 0);
	};
	if (failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, {
		rootRef,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bb-root bb-root--text",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "bb-error",
				role: "alert",
				children: "Bolt Brawlers couldn’t load."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bb-row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "bb-btn bb-btn--play",
					"data-key": "enter",
					onClick: reload,
					children: "Try again"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})]
			})]
		})
	});
	if (!loaded) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, {
		rootRef,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "bb-root bb-root--text",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "bb-loading",
				role: "status",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "bb-loading__bolt",
					"aria-hidden": "true",
					children: "🔩"
				}), "Warming up the Garage…"]
			})
		})
	});
	if (!loaded.enabled) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, {
		rootRef,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bb-root bb-root--text",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "bb-error",
				role: "status",
				children: "Bolt Brawlers isn’t switched on for your class yet."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})]
		})
	});
	const progress = loaded.progress;
	const double = loaded.double === true;
	const toLadder = () => {
		setScreen("ladder");
		reload();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, {
		rootRef,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bb-root",
			"data-screen": screen,
			children: [
				screen === "ladder" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ladder, {
					loaded,
					gentle,
					onGentle: chooseGentle,
					onPlay: (n, champion) => void begin(n, false, champion === true),
					busy,
					error,
					onGarage: () => setScreen("garage"),
					onHowTo: () => setScreen("howto"),
					voice,
					talk
				}), extra?.({ reload })] }),
				screen === "garage" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Garage, {
					progress: loaded.progress,
					backend,
					firstTime: progress.fights === 0,
					shopTip: progress.fights > 0 && progress.bolts > 0,
					unlimited: loaded.unlimited,
					onProgress: setProgress,
					onBack: toLadder,
					mathsOn: loaded.maths,
					talk,
					tipSeen: tips.has,
					markTip: tips.mark,
					fightLabel: `rival ${fightRival(progress, loaded.today, loaded.unlimited, double)}`,
					onFight: () => void begin(fightRival(progress, loaded.today, loaded.unlimited, double))
				}),
				screen === "howto" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlay, {
					onBack: () => setScreen("ladder"),
					onReplayGuide: () => void begin(1, true),
					busy,
					talk
				}),
				screen === "play" && run && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FightScreen, {
					backend,
					start: run,
					guide,
					talk,
					seen: tips.has,
					markSeen: tips.mark,
					onGuideDone: guideDone,
					autopilot,
					speed,
					onLeave: () => {
						setRun(null);
						toLadder();
					},
					onFinished: (r) => {
						setReply({ reply: r });
						if (r) setLoaded((l) => l ? {
							...l,
							progress: r.progress
						} : l);
						setScreen("results");
					}
				}, run.seed),
				screen === "results" && reply && run && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResultsScreen, {
					reply: reply.reply,
					rival,
					gentle: run.gentle,
					maths: run.maths,
					today: loaded.today,
					unlimited: loaded.unlimited,
					double,
					talk,
					champion: run.champion === true,
					onNext: (n) => void begin(n, false, run.champion === true),
					onAgain: () => void begin(rival, false, run.champion === true),
					onGarage: () => setScreen("garage"),
					onLadder: toLadder
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: ["brawl"],
					watch: reply?.reply ?? null,
					off: !onServer
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["brawl"],
					watch: reply?.reply ?? null,
					off: !onServer
				})
			]
		})
	});
}
/** Bolt Brawlers covers the whole window, over the hub's bar (docs/game-guide/3-files-and-clashes.md "Full window"). */
function Window({ children, rootRef }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "bb-window",
		ref: rootRef,
		children
	});
}
//#endregion
//#region src/games/brawl/backend.ts
/**
* What Bolt Brawlers' screens ask of the server: the calls of the `brawl` function, exactly as shared/brawl/server.ts reads
* them (`body.type`). The real school server is `liveBrawl` below (the named functions at the foot use it); the preview's trial
* backend runs the very same rules in the browser and implements the same `BrawlBackend` (./serverBackend.ts turns the
* function's replies into one). Nothing that counts is decided here: the server marks every Super answer and replays the
* fight's inputs.
*/
/** A refusal or failure, with words a child (or their teacher) can be shown. */
var BrawlError = class extends Error {
	code;
	constructor(message, code) {
		super(message);
		this.code = code;
	}
};
function fromServer(send) {
	async function ask(body) {
		const r = await send(body);
		if (r.status === 200) return r.body;
		throw new BrawlError(typeof r.body.error === "string" ? r.body.error : "Something went wrong. Please try again soon.", typeof r.body.code === "string" ? r.body.code : void 0);
	}
	const progress = (r) => r.progress;
	return {
		load: async () => await ask({ type: "load" }),
		start: async (rival, gentle, champion) => await ask({
			type: "start",
			rival,
			gentle,
			...champion ? { champion: true } : {}
		}),
		answer: async (seed, slot, value, ms) => await ask({
			type: "answer",
			seed,
			slot,
			value,
			ms
		}),
		finish: async (seed, inputs) => {
			try {
				return await ask({
					type: "finish",
					seed,
					inputs
				});
			} catch (e) {
				if (e instanceof BrawlError && (e.code === "not-done" || e.code === "too-fast" || e.code === "bad")) return null;
				throw e;
			}
		},
		shopAsk: async (item) => await ask({
			type: "shop",
			ask: item
		}),
		shopAnswer: async (value, ms) => await ask({
			type: "shop",
			answer: value,
			ms
		}),
		shopSell: async (item) => progress(await ask({
			type: "shop",
			sell: item
		})),
		shopFit: async (look) => progress(await ask({
			type: "shop",
			fit: look
		})),
		guideDone: async () => progress(await ask({ type: "guide" }))
	};
}
/** The real school server. */
var liveBrawl = fromServer((body) => askGameFunction("brawl", body, "Bolt Brawlers couldn’t be reached. Check the internet and try again.", 2e4));
//#endregion
//#region src/games/brawl/BrawlPlay.tsx
/**
* Bolt Brawlers in the hub, on the school's `brawl` server function (./backend.ts). The preview plays the same screens on the
* browser-only trial backend instead (./trial.ts).
*/
function BrawlPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrawlGame, {
		backend: liveBrawl,
		onServer: true
	});
}
//#endregion
export { BrawlPlay };

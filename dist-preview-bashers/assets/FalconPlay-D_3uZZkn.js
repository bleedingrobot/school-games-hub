import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { As as OWL, Bs as SCROLL_SPEED, Ds as KITE, Es as HOMING_TURN, Fs as PLANE_START, Gs as SILVER_RATE, Hs as SHIELD_BY_LEVEL, Is as PLAYER_SHOT_R, Js as TOUCH_BIT, Ks as SPAWN_Y, Ls as RAM_POPS, Ms as PLANE_MARGIN_TOP, Ns as PLANE_MARGIN_X, Ps as PLANE_R, Rs as ROT, Ss as GOLD_RATE, Ts as HAZARDS, Us as SHOOTER, Vs as SHIELDBOT, Ws as SHOT_R, Xs as ZIG_VX, Ys as WING_OFFSET, _s as ENDLESS, as as waveById, bs as GENTLE_DAMAGE, cs as BOMB_BIT, ds as BOSS_START_Y, fs as BURROW, gs as DT, hs as DIRS, is as buildCourse, js as PLANE_MARGIN_BOTTOM, ks as MODE_MAX_STEPS, ls as BOSSES, ms as CRANE, ns as SECTORS, os as waveByN, ps as CARRIER, qs as SURFACE, rs as WAVES, ss as BELOW_Y, us as BOSS_ENTRY_SPEED, vs as ENEMIES, ws as GROUND_FIRE_Y, xs as GENTLE_SHOT, ys as FIXER, zs as RUSH } from "./registry-CrLE76EO.js";
import { t as sharedAudio } from "./audio-ZrG5zczU.js";
import { t as askGameFunction } from "./gameFunction-CDIvCaCG.js";
import { a as turnsToday } from "./unlimited-D6gB6xjU.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak, o as useReadAloud } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { a as useMusic } from "./music-FT9h0hzh.js";
import { t as MusicButton } from "./GameMusic-D725CURl.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { a as KeyBadge, l as useSeenKinds, m as PointingHand, o as useGameKeys, u as FirstTimeTip } from "./kit-Bej5Vtz7.js";
//#region shared/falcon/gear.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Falcon Flight's gear: what the plane fights with (docs/FALCON-PLAN.md section 3) and the Hangar's pure buy / sell / fit
* rules. The numbers that change how the plane shoots live here (gun levels, special weapons, wingmates); the engine reads
* them. The server works the purchases out; the preview uses the same functions.
*
* Exports (keep stable):
*   Loadout, SpecialKind, START_LOADOUT, GearState, emptyGear(), loadoutFrom(gear) -> Loadout, shieldMax(level)
*   GUN_LEVELS (index 1..5: interval steps, damage, barrel offsets), SPECIALS (per weapon: numbers by level 1..3)
*   GEAR (items with prices), GearItem, GearId, gearById(id), nextLevel(gear, id), priceOf(gear, id) -> stars | null,
*   sellValue(gear, id) -> stars | null
*   Hangar ({ stars, gear }), HangarRefusal, buyGear(h, id) -> h | refusal, sellGear(h, id), fitSpecial(h, special|null)
*   ownedWeapons(gear) -> number (specials owned, plus guns level 4)
*
* The saved shape (contract): gear = { guns 1..4, shield 1..4, wingmates 0..2, owned: { spread, homing, laser, rockets: 0..3 },
* fitted: special | null, bombs 0..3, magnet 0..3, tail 0..2, paint: id | null }. One special is fitted at a time; owned ones
* swap for free; selling gives half back (floor(price / 2)) for the top level of that item; bombs are bought one at a time (up
* to 3 in stock) and used up.
*
* The Far Islands gear (docs/plans/falcon-areas/PLAN.md A.3): Rocket pods (a 4th special), Star magnet, Tail gun; each opens once
* the Far Islands are open (`far: true`, collection.ts checks). Paint jobs are looks only: one per Far Islands boss, won by
* beating it (collection.ts paintsWon), chosen with `gear.paint`; they are never in the engine. A save from before has none of
* the new fields: `fixGear` fills them in. The database counts only spread, homing and laser (and Twin guns 4) as weapons, so
* Rocket pods in `owned` change no achievement.
*/
var shieldMax = (level) => SHIELD_BY_LEVEL[Math.max(1, Math.min(SHIELD_BY_LEVEL.length, level)) - 1];
/** Twin guns by level (5 is the crate power-up on top of level 4): steps between volleys, damage a bullet, barrel x offsets. */
var GUN_LEVELS = [
	{
		interval: 12,
		damage: 1,
		barrels: [-.2, .2]
	},
	{
		interval: 12,
		damage: 1,
		barrels: [-.2, .2]
	},
	{
		interval: 10,
		damage: 1,
		barrels: [-.2, .2]
	},
	{
		interval: 10,
		damage: 1,
		barrels: [
			-.3,
			0,
			.3
		]
	},
	{
		interval: 8,
		damage: 1,
		barrels: [
			-.3,
			0,
			.3
		]
	},
	{
		interval: 8,
		damage: 1,
		barrels: [
			-.42,
			-.14,
			.14,
			.42
		]
	}
];
/**
* Special weapons, numbers by level 1 to 3 (index 0 is level 1).
*   spread: `shots` bullets in a fan, `step` DIRS indices apart, a volley every `interval` steps, `damage` each.
*   homing: `sparks` curved shots a volley, every `interval`, `damage` each.
*   laser:  a beam `length` units long, `width` wide (half), ticking `damage` to everything in it every `interval` steps.
*   rockets: a volley of `count` rockets every `interval` steps, each `damage` (strong: good against bosses), flying up at `speed`
*            fanned out by `fan` a rocket; a rocket that hits a robot also hurts the robots within `splash` for half.
*/
var SPECIALS = {
	spread: {
		interval: 24,
		damage: 1,
		shots: [
			3,
			5,
			7
		],
		step: 2
	},
	homing: {
		interval: 30,
		damage: 1,
		sparks: [
			1,
			2,
			3
		]
	},
	laser: {
		interval: 6,
		damage: [
			1,
			2,
			3
		],
		length: [
			4,
			6,
			8
		],
		width: .3
	},
	rockets: {
		interval: 110,
		damage: 8,
		count: [
			2,
			4,
			6
		],
		speed: 11,
		fan: .55,
		splash: .9
	}
};
/** Star magnet: with it fitted, popped robots also drop loose stars (`drops` + stars / `per`, worth `value` each). They fall at `fall`
* units a second; the magnet pulls those within `radius` (by level) toward the plane at `pull`; the plane picks up any within `pick`. */
var MAGNET = {
	radius: [
		1.8,
		2.8,
		3.8
	],
	pull: 8,
	pick: .55,
	fall: 1.6,
	value: 1,
	per: 6,
	cap: 60
};
/** Tail gun: fires straight down from behind the plane, by level 1 to 2: steps between volleys, damage a bullet, barrel x offsets. */
var TAIL_GUN = [
	{
		interval: 12,
		damage: 1,
		barrels: [0]
	},
	{
		interval: 12,
		damage: 1,
		barrels: [0]
	},
	{
		interval: 9,
		damage: 1,
		barrels: [-.25, .25]
	}
];
/** The Hangar (plan section 3). */
var GEAR = [
	{
		id: "guns",
		name: "Twin guns",
		slot: "front",
		prices: [
			0,
			150,
			400,
			900
		],
		what: "The main guns. More and faster bullets each level."
	},
	{
		id: "spread",
		name: "Spread shot",
		slot: "special",
		prices: [
			300,
			700,
			1200
		],
		what: "Fans of 3, 5, then 7 shots."
	},
	{
		id: "homing",
		name: "Homing sparks",
		slot: "special",
		prices: [
			400,
			900,
			1500
		],
		what: "Small shots that curve to the nearest enemy."
	},
	{
		id: "laser",
		name: "Sun laser",
		slot: "special",
		prices: [
			600,
			1200,
			2e3
		],
		what: "A short beam that goes through everything."
	},
	{
		id: "rockets",
		name: "Rocket pods",
		slot: "special",
		prices: [
			600,
			1200,
			2e3
		],
		far: true,
		what: "A volley of 2, 4, then 6 strong rockets every few seconds. Great against bosses."
	},
	{
		id: "shield",
		name: "Shield plating",
		slot: "shield",
		prices: [
			0,
			200,
			500,
			1e3
		],
		what: "A stronger shield: 100, 130, 160, then 200."
	},
	{
		id: "bomb",
		name: "Bomb",
		slot: "stock",
		prices: [120],
		what: "Clears every enemy shot and hits everything on screen. Used up. Hold up to 3."
	},
	{
		id: "wing",
		name: "Wingmates",
		slot: "wing",
		prices: [500, 1e3],
		what: "Little helper drones that fire with you."
	},
	{
		id: "magnet",
		name: "Star magnet",
		slot: "magnet",
		prices: [
			250,
			600,
			1e3
		],
		far: true,
		what: "Robots drop loose stars, and the magnet pulls them to you from further away each level."
	},
	{
		id: "tail",
		name: "Tail gun",
		slot: "tail",
		prices: [400, 900],
		far: true,
		what: "Shoots backwards at robots coming up from below. Level 2 has two guns."
	}
];
/** The paint jobs: looks only, one per Far Islands boss, won the first time that boss is beaten (wave `wave`). */
var PAINTS = [
	{
		id: "ocean",
		name: "Ocean blue",
		wave: 16
	},
	{
		id: "storm",
		name: "Storm stripe",
		wave: 20
	},
	{
		id: "snow",
		name: "Snow white",
		wave: 24
	},
	{
		id: "sand",
		name: "Desert sand",
		wave: 28
	},
	{
		id: "rust",
		name: "Scrap rust",
		wave: 32
	},
	{
		id: "night",
		name: "Night glow",
		wave: 36
	},
	{
		id: "gold",
		name: "Royal gold",
		wave: 40
	}
];
var paintById = (id) => PAINTS.find((p) => p.id === id);
var gearById = (id) => GEAR.find((g) => g.id === id);
var emptyGear = () => ({
	guns: 1,
	shield: 1,
	wingmates: 0,
	owned: {
		spread: 0,
		homing: 0,
		laser: 0,
		rockets: 0
	},
	fitted: null,
	bombs: 0,
	magnet: 0,
	tail: 0,
	paint: null
});
/** A saved gear with every field (an older save has no rockets, magnet, tail or paint). */
function fixGear(g) {
	const e = emptyGear();
	if (!g) return e;
	return {
		...e,
		...g,
		owned: {
			...e.owned,
			...g.owned
		},
		magnet: g.magnet ?? 0,
		tail: g.tail ?? 0,
		paint: g.paint ?? null
	};
}
/** The flight's loadout from the saved gear. */
function loadoutFrom(raw) {
	const gear = fixGear(raw);
	const fitted = gear.fitted && gear.owned[gear.fitted] > 0 ? gear.fitted : null;
	return {
		guns: gear.guns,
		special: fitted,
		specialLevel: fitted ? gear.owned[fitted] : 0,
		shield: gear.shield,
		bombs: gear.bombs,
		wingmates: gear.wingmates,
		magnet: gear.magnet,
		tail: gear.tail,
		paint: gear.paint
	};
}
/** The level an item is at now (bombs: how many in stock). */
function levelOf(gear, id) {
	switch (id) {
		case "guns": return gear.guns;
		case "shield": return gear.shield;
		case "wing": return gear.wingmates;
		case "bomb": return gear.bombs;
		case "magnet": return gear.magnet ?? 0;
		case "tail": return gear.tail ?? 0;
		default: return gear.owned[id] ?? 0;
	}
}
/** The level a purchase would bring (null: it is already at its top). */
function nextLevel(gear, id) {
	const item = gearById(id);
	if (!item) return null;
	const now = levelOf(gear, id);
	if (id === "bomb") return now < 3 ? now + 1 : null;
	return now < item.prices.length ? now + 1 : null;
}
/** The stars the next level costs (null: nothing left to buy there). */
function priceOf(gear, id) {
	const item = gearById(id);
	const next = nextLevel(gear, id);
	if (!item || next === null) return null;
	return id === "bomb" ? item.prices[0] : item.prices[next - 1];
}
/** What selling gives back (half the price of the top level; null: nothing to sell). */
function sellValue(gear, id) {
	const item = gearById(id);
	if (!item) return null;
	const now = levelOf(gear, id);
	if (id === "bomb") return now > 0 ? Math.floor(item.prices[0] / 2) : null;
	if (now <= (id === "guns" || id === "shield" ? 1 : 0)) return null;
	return Math.floor(item.prices[now - 1] / 2);
}
//#endregion
//#region shared/falcon/collection.ts
var emptyModes = () => ({
	rush: {
		goes: 0,
		finished: 0,
		best: 0,
		bosses: 0
	},
	endless: {
		goes: 0,
		best: 0,
		checkpoints: 0
	}
});
/** A saved progress with every field the game now has (a save from before the Far Islands gear has no rockets, magnet, tail or paint). */
var readProgress = (p) => ({
	...p,
	gear: fixGear(p.gear),
	farPopped: p.farPopped ?? 0,
	modes: {
		rush: {
			...emptyModes().rush,
			...p.modes?.rush
		},
		endless: {
			...emptyModes().endless,
			...p.modes?.endless
		}
	}
});
var blank = () => ({
	clears: 0,
	best: 0,
	medal: null,
	bestStars: 0
});
var waveRecord = (p, id) => ({
	...blank(),
	...p.waves[id]
});
var golds = (p) => WAVES.filter((w) => waveRecord(p, w.id).medal === "gold").length;
/** Beating the Scrap King (the last Home Islands wave) opens the Far Islands map. */
var farIslandsOpen = (p) => waveRecord(p, String(12)).clears > 0;
/** New waves first cleared on NZ day `day`. */
var newToday = (p, day) => Object.values(p.firstClearDay).filter((d) => d === day).length;
/**
* Wave 1 is always open. Wave n opens on an NZ day after the day wave n−1 was first cleared, or straight away on the teacher's
* "Unlimited today". A wave once cleared stays open. A Century Chest Double Turns Day (`double`) lets two new waves open today.
* The same chain runs through the Far Islands: wave 13 needs the Scrap King (wave 12) beaten, and the first wave of each Far
* Islands area needs the boss wave before it beaten, still one new wave a day across all 40.
*/
function waveOpen(p, n, today, unlimited = false, double = false) {
	const def = WAVES.find((w) => w.n === n);
	if (!def) return false;
	if (n === 1 || waveRecord(p, def.id).clears > 0) return true;
	const before = WAVES.find((w) => w.n === n - 1);
	if (waveRecord(p, before.id).clears === 0) return false;
	const day = p.firstClearDay[before.id];
	return unlimited || !day || day < today || newToday(p, today) < turnsToday(1, double);
}
/** Is the next wave waiting for tomorrow (cleared the one before it today)? */
function opensTomorrow(p, today, unlimited = false, double = false) {
	const next = WAVES.find((w) => !waveOpen(p, w.n, today, unlimited, double));
	if (!next) return false;
	const before = WAVES.find((w) => w.n === next.n - 1);
	return !!before && waveRecord(p, before.id).clears > 0;
}
/** Boss Rush and Endless Skies open once the Swarm Queen (the last wave) is beaten. */
var modesOpen = (p) => waveRecord(p, WAVES[WAVES.length - 1].id).clears > 0;
/** The paint jobs won: one for each Far Islands boss beaten. */
var paintsWon = (p) => PAINTS.filter((x) => waveRecord(p, String(x.wave)).clears > 0).map((x) => x.id);
/** The next thing worth buying that the stars already cover, as a pupil's sentence (null: nothing yet). */
function affordable(p) {
	const g = p.gear;
	const order = [
		"guns",
		"shield",
		g.fitted ?? (g.owned.spread > 0 ? "spread" : g.owned.homing > 0 ? "homing" : g.owned.laser > 0 ? "laser" : "spread"),
		"wing",
		"bomb"
	];
	for (const id of order) {
		const price = priceOf(g, id);
		const level = nextLevel(g, id);
		const item = gearById(id);
		if (price === null || level === null || !item || p.stars < price) continue;
		return id === "bomb" ? `Buy a bomb for ${price} stars` : `Buy ${item.name} level ${level} for ${price} stars`;
	}
	return null;
}
/** The map's next-step line: one action, in a pupil's words. */
function nextStep(p, today, unlimited = false, double = false) {
	const open = WAVES.find((w) => waveOpen(p, w.n, today, unlimited, double) && waveRecord(p, w.id).clears === 0);
	if (open && open.n === 1) return `Fly wave 1: ${open.name}`;
	const buy = affordable(p);
	if (buy) return buy;
	if (open) return `Fly wave ${open.n}: ${open.name}`;
	const notGold = WAVES.find((w) => waveRecord(p, w.id).clears > 0 && waveRecord(p, w.id).medal !== "gold");
	if (opensTomorrow(p, today, unlimited, double)) return notGold ? `A new wave opens tomorrow. ${goldHint(p, notGold.id)}` : "A new wave opens tomorrow. Fly again for more stars!";
	if (modesOpen(p) && readProgress(p).modes.rush.goes === 0) return "Try Boss Rush on the Far Islands map!";
	if (notGold) return goldHint(p, notGold.id);
	return "Every wave done with gold! You beat the Swarm Queen.";
}
function goldHint(p, id) {
	const def = waveById(id);
	return waveRecord(p, id).best < .85 ? `Gold on ${def.name} needs 85% of the Swarm popped.` : `Gold on ${def.name} needs half your shield left.`;
}
//#endregion
//#region src/games/falcon/art/paint/back/hangar-800.webp?url
var hangar_800_default = new URL("hangar-800-VeUpu0Ne.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/back/hangar.webp?url
var hangar_default = new URL("hangar-BIiUa2Ha.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/back/map-800.webp?url
var map_800_default = new URL("map-800-Bw34yq3B.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/back/map-far-800.webp?url
var map_far_800_default = new URL("map-far-800-BtrLbdje.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/back/map-far.webp?url
var map_far_default = new URL("map-far-B5sfZlTe.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/back/map.webp?url
var map_default = new URL("map-BNxvbnYB.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/back/results-800.webp?url
var results_800_default = new URL("results-800-DGkPp8xy.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/back/results.webp?url
var results_default = new URL("results-C2fyCncO.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/boat.webp?url
var boat_default = new URL("boat-Bpkj8scw.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/burrower.webp?url
var burrower_default = new URL("burrower-C6ZEY1p-.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/carrier.webp?url
var carrier_default = new URL("carrier-CX934PdH.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/crab.webp?url
var crab_default = new URL("crab-AuxXnaK-.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/crane.webp?url
var crane_default = new URL("crane-5azmrGPO.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/diver.webp?url
var diver_default = new URL("diver-D9wbuz4j.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/drill.webp?url
var drill_default = new URL("drill-Bn2rzxAu.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/drone.webp?url
var drone_default = new URL("drone-DaeEZKi0.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/fixer.webp?url
var fixer_default = new URL("fixer-B76EqAio.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/king.webp?url
var king_default = new URL("king--48wLqgg.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/kite.webp?url
var kite_default = new URL("kite-D4raX0s-.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/lantern.webp?url
var lantern_default = new URL("lantern-BjbKJY6d.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/mine.webp?url
var mine_default = new URL("mine-CGsp1Ako.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/moa.webp?url
var moa_default = new URL("moa-BzhbLeua.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/octopus.webp?url
var octopus_default = new URL("octopus-BAjsFWYR.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/owl.webp?url
var owl_default = new URL("owl-D2VQ1i7J.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/queen.webp?url
var queen_default = new URL("queen-CzYIZU8k.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/shieldbot.webp?url
var shieldbot_default = new URL("shieldbot-D20hCWat.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/shooter.webp?url
var shooter_default = new URL("shooter-tzMLoHmt.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/skater.webp?url
var skater_default = new URL("skater-Di0E3p-X.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/stormkite.webp?url
var stormkite_default = new URL("stormkite-B5gJyaeK.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/sub.webp?url
var sub_default = new URL("sub-C8J7kekk.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/tank.webp?url
var tank_default = new URL("tank-C274fP8T.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/turret.webp?url
var turret_default = new URL("turret-0xe37W2z.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/walrus.webp?url
var walrus_default = new URL("walrus-D8ak3w1I.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/enemies/zig.webp?url
var zig_default = new URL("zig-Dzitwg52.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/ground/bush-ranges.webp?url
var bush_ranges_default$1 = new URL("bush-ranges-BPstCMM9.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/ground/fire-mountain.webp?url
var fire_mountain_default$1 = new URL("fire-mountain-wf_8WWEv.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/ground/frozen-south.webp?url
var frozen_south_default$1 = new URL("frozen-south-0pgYIoMg.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/ground/kelp-coast.webp?url
var kelp_coast_default$1 = new URL("kelp-coast-DVCKcEYx.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/ground/moonlight-bay.webp?url
var moonlight_bay_default$1 = new URL("moonlight-bay-DqRbJYiw.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/ground/red-canyon.webp?url
var red_canyon_default$1 = new URL("red-canyon-Bz4-Q5-n.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/ground/scrap-city.webp?url
var scrap_city_default$1 = new URL("scrap-city-DPzDNNGD.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/ground/sunny-bay.webp?url
var sunny_bay_default$1 = new URL("sunny-bay-k_0tVeZZ.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/ground/swarm-fortress.webp?url
var swarm_fortress_default$1 = new URL("swarm-fortress-Izdw0gJl.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/ground/thunder-plains.webp?url
var thunder_plains_default$1 = new URL("thunder-plains-D6mMjqB6.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/guide/kea.webp?url
var kea_default = new URL("kea-hAaMBeSs.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/hero/falcon-bank.webp?url
var falcon_bank_default = new URL("falcon-bank-DifV8KG3.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/hero/falcon.webp?url
var falcon_default = new URL("falcon-CTjQWC_7.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/hero/paint-gold.webp?url
var paint_gold_default = new URL("paint-gold-C0jzLhTv.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/hero/paint-night.webp?url
var paint_night_default = new URL("paint-night-BoijNwbP.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/hero/paint-ocean.webp?url
var paint_ocean_default = new URL("paint-ocean-CRnqvocD.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/hero/paint-rust.webp?url
var paint_rust_default = new URL("paint-rust-C5oYFu0T.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/hero/paint-sand.webp?url
var paint_sand_default = new URL("paint-sand-Cz-K7kXe.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/hero/paint-snow.webp?url
var paint_snow_default = new URL("paint-snow-CPwTOBJv.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/hero/paint-storm.webp?url
var paint_storm_default = new URL("paint-storm-DzaHFgbG.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/hero/wingmate.webp?url
var wingmate_default = new URL("wingmate-BAtUX90u.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/items/crate.webp?url
var crate_default = new URL("crate-mL0Mi-e4.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/items/rocket.webp?url
var rocket_default = new URL("rocket-DLoMyaiy.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/items/star.webp?url
var star_default = new URL("star-CPidZhvL.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/map/bush-ranges.webp?url
var bush_ranges_default = new URL("bush-ranges-YFp6PoBy.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/map/fire-mountain.webp?url
var fire_mountain_default = new URL("fire-mountain-CMmfKczd.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/map/frozen-south.webp?url
var frozen_south_default = new URL("frozen-south-BdmS7lfP.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/map/kelp-coast.webp?url
var kelp_coast_default = new URL("kelp-coast-B3XaU1m3.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/map/moonlight-bay.webp?url
var moonlight_bay_default = new URL("moonlight-bay-DSe7xJHy.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/map/red-canyon.webp?url
var red_canyon_default = new URL("red-canyon-Cej-7you.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/map/scrap-city.webp?url
var scrap_city_default = new URL("scrap-city-BZdw5ABa.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/map/sunny-bay.webp?url
var sunny_bay_default = new URL("sunny-bay-DJ-xbBwA.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/map/swarm-fortress.webp?url
var swarm_fortress_default = new URL("swarm-fortress-DjAAuwxF.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art/paint/map/thunder-plains.webp?url
var thunder_plains_default = new URL("thunder-plains-CC508Ftq.webp", import.meta.url).href;
//#endregion
//#region src/games/falcon/art.ts
var FILES = /* #__PURE__ */ Object.assign({
	"./art/paint/back/hangar-800.webp": hangar_800_default,
	"./art/paint/back/hangar.webp": hangar_default,
	"./art/paint/back/map-800.webp": map_800_default,
	"./art/paint/back/map-far-800.webp": map_far_800_default,
	"./art/paint/back/map-far.webp": map_far_default,
	"./art/paint/back/map.webp": map_default,
	"./art/paint/back/results-800.webp": results_800_default,
	"./art/paint/back/results.webp": results_default,
	"./art/paint/enemies/boat.webp": boat_default,
	"./art/paint/enemies/burrower.webp": burrower_default,
	"./art/paint/enemies/carrier.webp": carrier_default,
	"./art/paint/enemies/crab.webp": crab_default,
	"./art/paint/enemies/crane.webp": crane_default,
	"./art/paint/enemies/diver.webp": diver_default,
	"./art/paint/enemies/drill.webp": drill_default,
	"./art/paint/enemies/drone.webp": drone_default,
	"./art/paint/enemies/fixer.webp": fixer_default,
	"./art/paint/enemies/king.webp": king_default,
	"./art/paint/enemies/kite.webp": kite_default,
	"./art/paint/enemies/lantern.webp": lantern_default,
	"./art/paint/enemies/mine.webp": mine_default,
	"./art/paint/enemies/moa.webp": moa_default,
	"./art/paint/enemies/octopus.webp": octopus_default,
	"./art/paint/enemies/owl.webp": owl_default,
	"./art/paint/enemies/queen.webp": queen_default,
	"./art/paint/enemies/shieldbot.webp": shieldbot_default,
	"./art/paint/enemies/shooter.webp": shooter_default,
	"./art/paint/enemies/skater.webp": skater_default,
	"./art/paint/enemies/stormkite.webp": stormkite_default,
	"./art/paint/enemies/sub.webp": sub_default,
	"./art/paint/enemies/tank.webp": tank_default,
	"./art/paint/enemies/turret.webp": turret_default,
	"./art/paint/enemies/walrus.webp": walrus_default,
	"./art/paint/enemies/zig.webp": zig_default,
	"./art/paint/ground/bush-ranges.webp": bush_ranges_default$1,
	"./art/paint/ground/fire-mountain.webp": fire_mountain_default$1,
	"./art/paint/ground/frozen-south.webp": frozen_south_default$1,
	"./art/paint/ground/kelp-coast.webp": kelp_coast_default$1,
	"./art/paint/ground/moonlight-bay.webp": moonlight_bay_default$1,
	"./art/paint/ground/red-canyon.webp": red_canyon_default$1,
	"./art/paint/ground/scrap-city.webp": scrap_city_default$1,
	"./art/paint/ground/sunny-bay.webp": sunny_bay_default$1,
	"./art/paint/ground/swarm-fortress.webp": swarm_fortress_default$1,
	"./art/paint/ground/thunder-plains.webp": thunder_plains_default$1,
	"./art/paint/guide/kea.webp": kea_default,
	"./art/paint/hero/falcon-bank.webp": falcon_bank_default,
	"./art/paint/hero/falcon.webp": falcon_default,
	"./art/paint/hero/paint-gold.webp": paint_gold_default,
	"./art/paint/hero/paint-night.webp": paint_night_default,
	"./art/paint/hero/paint-ocean.webp": paint_ocean_default,
	"./art/paint/hero/paint-rust.webp": paint_rust_default,
	"./art/paint/hero/paint-sand.webp": paint_sand_default,
	"./art/paint/hero/paint-snow.webp": paint_snow_default,
	"./art/paint/hero/paint-storm.webp": paint_storm_default,
	"./art/paint/hero/wingmate.webp": wingmate_default,
	"./art/paint/items/crate.webp": crate_default,
	"./art/paint/items/rocket.webp": rocket_default,
	"./art/paint/items/star.webp": star_default,
	"./art/paint/map/bush-ranges.webp": bush_ranges_default,
	"./art/paint/map/fire-mountain.webp": fire_mountain_default,
	"./art/paint/map/frozen-south.webp": frozen_south_default,
	"./art/paint/map/kelp-coast.webp": kelp_coast_default,
	"./art/paint/map/moonlight-bay.webp": moonlight_bay_default,
	"./art/paint/map/red-canyon.webp": red_canyon_default,
	"./art/paint/map/scrap-city.webp": scrap_city_default,
	"./art/paint/map/sunny-bay.webp": sunny_bay_default,
	"./art/paint/map/swarm-fortress.webp": swarm_fortress_default,
	"./art/paint/map/thunder-plains.webp": thunder_plains_default
});
var artUrl = (path) => FILES[`./art/paint/${path}.webp`];
var screenUrl = (name, small = false) => small && artUrl(`back/${name}-800`) || artUrl(`back/${name}`);
var GROUND_NAMES = [
	"sunny-bay",
	"bush-ranges",
	"fire-mountain",
	"kelp-coast",
	"thunder-plains",
	"frozen-south",
	"red-canyon",
	"scrap-city",
	"moonlight-bay",
	"swarm-fortress"
];
/** A sector's painted ground strip (1 to 10). */
/** A sector's painted map island (1 to 10), shown on its map panel instead of the drawn blob. */
var islandUrl = (sector) => artUrl(`map/${GROUND_NAMES[Math.max(0, Math.min(GROUND_NAMES.length - 1, sector - 1))]}`);
var groundUrl = (sector) => artUrl(`ground/${GROUND_NAMES[Math.max(0, Math.min(GROUND_NAMES.length - 1, sector - 1))]}`);
var cache = /* @__PURE__ */ new Map();
/** A loaded picture ready to draw, or null (not loaded yet, missing, or no DOM). Starts the download the first time. */
/** A sector's painted ground strip as a loaded picture (1 to 10), or null. */
var groundPicture = (sector) => picture(`ground/${GROUND_NAMES[Math.max(0, Math.min(GROUND_NAMES.length - 1, sector - 1))]}`);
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
/** Starts downloading the pictures a wave needs, so they are ready when the plane gets there. */
function preload(paths) {
	for (const p of paths) picture(p);
}
//#endregion
//#region src/games/falcon/Kea.tsx
/**
* Kea, the Hangar mechanic who guides a pupil's first flight (docs/FALCON-PLAN.md section 5.7): a cheeky kea parrot in blue
* overalls, drawn in code. The kit's FirstTimeTip uses her face; in flight she only talks (Bella's voice).
*/
var import_jsx_runtime = require_jsx_runtime();
function KeaFace({ size = 56 }) {
	const painted = artUrl("guide/kea");
	if (painted) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "ff-kea",
		src: painted,
		width: size,
		height: size,
		alt: "",
		"aria-hidden": "true"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "ff-kea",
		width: size,
		height: size,
		viewBox: "0 0 64 64",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M12 62 C12 46 20 42 32 42 C44 42 52 46 52 62 Z",
				fill: "#2f6fd0",
				stroke: "#173d7a",
				strokeWidth: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "25",
				y: "46",
				width: "14",
				height: "10",
				rx: "2",
				fill: "#4a8af0",
				stroke: "#173d7a",
				strokeWidth: "1.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "22",
				cy: "46",
				r: "2.2",
				fill: "#ffd23a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "42",
				cy: "46",
				r: "2.2",
				fill: "#ffd23a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "32",
				cy: "26",
				rx: "19",
				ry: "18",
				fill: "#7d8a3a",
				stroke: "#3f4a16",
				strokeWidth: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "32",
				cy: "14",
				rx: "11",
				ry: "6",
				fill: "#98a64a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M13 30 C9 34 10 40 16 40 C18 36 17 32 13 30 Z",
				fill: "#ff8a1f",
				stroke: "#b8520a",
				strokeWidth: "1.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M51 30 C55 34 54 40 48 40 C46 36 47 32 51 30 Z",
				fill: "#ff8a1f",
				stroke: "#b8520a",
				strokeWidth: "1.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "22",
				cy: "23",
				r: "5",
				fill: "#fff",
				stroke: "#3f4a16",
				strokeWidth: "1.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "42",
				cy: "23",
				r: "5",
				fill: "#fff",
				stroke: "#3f4a16",
				strokeWidth: "1.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "23",
				cy: "24",
				r: "2.4",
				fill: "#1a1030"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "43",
				cy: "24",
				r: "2.4",
				fill: "#1a1030"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "24",
				cy: "23",
				r: "0.9",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "44",
				cy: "23",
				r: "0.9",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "18",
				y: "8",
				width: "28",
				height: "5",
				rx: "2.5",
				fill: "#ffd23a",
				stroke: "#b8860b",
				strokeWidth: "1.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M28 29 C28 23 36 23 36 29 C36 35 34 40 32 43 C30 40 28 35 28 29 Z",
				fill: "#555560",
				stroke: "#23232a",
				strokeWidth: "1.6"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M30.5 27 C31.5 26 32.5 26 33.5 27",
				stroke: "#9a9aa6",
				strokeWidth: "1.4",
				fill: "none",
				strokeLinecap: "round"
			})
		]
	});
}
//#endregion
//#region src/games/falcon/drawKit.ts
/** Shared drawing helpers for Falcon Flight's stand-in pictures (sprites.ts, spritesFar.ts). */
var TAU = Math.PI * 2;
/** Draws a painting centred at (x, y), `w` field units wide (keeping its shape), turned by `rot`. True if it was drawn. */
function pic(ctx, name, x, y, w, T, rot = 0) {
	const img = picture(name);
	if (!img) return false;
	const pw = w * T;
	const ph = pw * (img.naturalHeight / img.naturalWidth);
	ctx.save();
	ctx.translate(x, y);
	if (rot) ctx.rotate(rot);
	ctx.drawImage(img, -pw / 2, -ph / 2, pw, ph);
	ctx.restore();
	return true;
}
function ellipse(ctx, x, y, rx, ry) {
	ctx.beginPath();
	ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
}
function rrect(ctx, x, y, w, h, r) {
	ctx.beginPath();
	ctx.moveTo(x + r, y);
	ctx.arcTo(x + w, y, x + w, y + h, r);
	ctx.arcTo(x + w, y + h, x, y + h, r);
	ctx.arcTo(x, y + h, x, y, r);
	ctx.arcTo(x, y, x + w, y, r);
	ctx.closePath();
}
var OUTLINE = "#2a1550";
function visor(ctx, x, y, w, h, time) {
	ctx.fillStyle = "#a8e6ff";
	ctx.strokeStyle = OUTLINE;
	ctx.lineWidth = Math.max(1.5, h * .12);
	rrect(ctx, x - w / 2, y - h / 2, w, h, h / 2);
	ctx.fill();
	ctx.stroke();
	ctx.fillStyle = "rgba(255,255,255,0.8)";
	rrect(ctx, x - w * .38, y - h * .32, w * .34, h * .22, h * .1);
	ctx.fill();
	ctx.fillStyle = "#1b2b5a";
	const blink = Math.sin(time * 2 + x) > .97 ? .15 : 1;
	ctx.beginPath();
	ctx.ellipse(x - w * .18, y + h * .05, w * .07, h * .2 * blink, 0, 0, TAU);
	ctx.ellipse(x + w * .18, y + h * .05, w * .07, h * .2 * blink, 0, 0, TAU);
	ctx.fill();
}
function ball(ctx, x, y, r, c) {
	const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r);
	g.addColorStop(0, c[0]);
	g.addColorStop(1, c[1]);
	ctx.fillStyle = g;
	ctx.strokeStyle = OUTLINE;
	ctx.lineWidth = Math.max(2, r * .12);
	ctx.beginPath();
	ctx.arc(x, y, r, 0, TAU);
	ctx.fill();
	ctx.stroke();
}
//#endregion
//#region src/games/falcon/spritesFar.ts
/**
* Stand-in drawings for the Far Islands (docs/plans/falcon-areas/PLAN.md stage A.2): the seven new robots and seven bosses,
* drawn in code until the paintings come (A.6; art.ts lists their file names). Each one has its own silhouette and colours so
* a child can tell them apart at a glance, and keeps the Swarm's light-blue visor so they still look like Swarm robots.
* Every function draws around (0, 0) in pixels; the caller has already moved there.
*/
var line = (ctx, w) => {
	ctx.lineWidth = Math.max(1.5, w);
	ctx.strokeStyle = OUTLINE;
	ctx.lineJoin = "round";
	ctx.lineCap = "round";
};
function poly(ctx, pts) {
	ctx.beginPath();
	pts.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
	ctx.closePath();
}
/** A star with `n` points (sparks, jewels). */
function sparkle(ctx, x, y, r, rot, n = 4) {
	ctx.beginPath();
	for (let i = 0; i < n * 2; i++) {
		const a = i / (n * 2) * TAU + rot;
		const rr = i % 2 === 0 ? r : r * .4;
		if (i === 0) ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
		else ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
	}
	ctx.closePath();
}
var bolt = (ctx, x, y, h) => {
	poly(ctx, [
		[x + h * .12, y - h * .5],
		[x - h * .28, y + h * .04],
		[x - h * .02, y + h * .04],
		[x - h * .14, y + h * .5],
		[x + h * .3, y - h * .08],
		[x + h * .04, y - h * .08]
	]);
};
/** Spark Kite, Fix-it Drone, Lantern Drone and Shield Bot. `r` is the body radius in pixels. */
function drawFarAir(ctx, kind, r, time) {
	line(ctx, r * .09);
	if (kind === "kite") {
		ctx.strokeStyle = "#7a4ac0";
		ctx.lineWidth = Math.max(2, r * .1);
		ctx.beginPath();
		ctx.moveTo(0, -r * 1.5);
		for (let i = 1; i <= 6; i++) ctx.lineTo(Math.sin(time * 9 + i) * r * .35, -r * 1.5 - i * r * .36);
		ctx.stroke();
		for (const i of [
			2,
			4,
			6
		]) {
			ctx.fillStyle = i === 4 ? "#ff8fd0" : "#7be0ff";
			ctx.beginPath();
			ctx.arc(Math.sin(time * 9 + i) * r * .35, -r * 1.5 - i * r * .36, r * .17, 0, TAU);
			ctx.fill();
		}
		line(ctx, r * .09);
		const g = ctx.createLinearGradient(0, -r * 1.5, 0, r * 1.2);
		g.addColorStop(0, "#fff27a");
		g.addColorStop(1, "#e89a10");
		ctx.fillStyle = g;
		poly(ctx, [
			[0, -r * 1.5],
			[r * 1.25, -r * .1],
			[0, r * 1.25],
			[-r * 1.25, -r * .1]
		]);
		ctx.fill();
		ctx.stroke();
		ctx.strokeStyle = "#7a4ac0";
		ctx.lineWidth = Math.max(1.5, r * .07);
		ctx.beginPath();
		ctx.moveTo(0, -r * 1.5);
		ctx.lineTo(0, r * 1.25);
		ctx.moveTo(-r * 1.25, -r * .1);
		ctx.lineTo(r * 1.25, -r * .1);
		ctx.stroke();
		line(ctx, r * .08);
		ctx.fillStyle = "#ffffff";
		sparkle(ctx, r * .95, -r * 1.15 + Math.sin(time * 12) * r * .1, r * .3, time * 6);
		ctx.fill();
		sparkle(ctx, -r * 1, r * .7 + Math.cos(time * 11) * r * .1, r * .26, -time * 7);
		ctx.fill();
		visor(ctx, 0, -r * .1, r * 1, r * .5, time);
		ctx.fillStyle = "#7a4ac0";
		bolt(ctx, 0, r * .62, r * .7);
		ctx.fill();
		return;
	}
	if (kind === "fixer") {
		ctx.fillStyle = "#9aa8b8";
		for (let i = 0; i < 2; i++) {
			ctx.save();
			ctx.translate(0, -r * 1.05);
			ctx.rotate(time * 18 + i * Math.PI);
			ellipse(ctx, r * .7, 0, r * .7, r * .1);
			ctx.fill();
			ctx.restore();
		}
		ctx.fillStyle = "#4a5260";
		ctx.beginPath();
		ctx.arc(0, -r * 1.05, r * .14, 0, TAU);
		ctx.fill();
		ctx.stroke();
		for (const d of [-1, 1]) {
			ctx.save();
			ctx.translate(d * r * 1, r * .05);
			ctx.rotate(d * (.7 + Math.sin(time * 7 + d) * .25));
			ctx.fillStyle = "#d8dde4";
			rrect(ctx, -r * .09, -r * .7, r * .18, r * .9, r * .06);
			ctx.fill();
			ctx.stroke();
			ctx.beginPath();
			ctx.arc(0, -r * .72, r * .24, .5, TAU - .5);
			ctx.stroke();
			ctx.restore();
		}
		const g = ctx.createLinearGradient(0, -r, 0, r);
		g.addColorStop(0, "#8ee8a0");
		g.addColorStop(1, "#2f8f50");
		ctx.fillStyle = g;
		poly(ctx, [
			[-r * .5, -r * .95],
			[r * .5, -r * .95],
			[r * 1, 0],
			[r * .5, r * .95],
			[-r * .5, r * .95],
			[-r * 1, 0]
		]);
		ctx.fill();
		ctx.stroke();
		visor(ctx, 0, -r * .3, r * 1.15, r * .5, time);
		ctx.fillStyle = "#ffffff";
		ctx.fillRect(-r * .1, r * .2, r * .2, r * .56);
		ctx.fillRect(-r * .28, r * .38, r * .56, r * .2);
		return;
	}
	if (kind === "lantern") {
		const halo = ctx.createRadialGradient(0, 0, r * .3, 0, 0, r * 2.6);
		halo.addColorStop(0, "rgba(255, 232, 140, 0.6)");
		halo.addColorStop(1, "rgba(255, 232, 140, 0)");
		ctx.fillStyle = halo;
		ctx.beginPath();
		ctx.arc(0, 0, r * 2.6, 0, TAU);
		ctx.fill();
		line(ctx, r * .09);
		for (const d of [-1, 1]) {
			ctx.fillStyle = "#fff2c0";
			ctx.save();
			ctx.translate(d * r * .95, -r * .2);
			ctx.rotate(d * (.4 + Math.sin(time * 16) * .3));
			ellipse(ctx, 0, 0, r * .55, r * .2);
			ctx.fill();
			ctx.stroke();
			ctx.restore();
		}
		ctx.strokeStyle = "#a0521a";
		ctx.lineWidth = Math.max(2, r * .1);
		ctx.beginPath();
		ctx.moveTo(0, r * .95);
		ctx.lineTo(0, r * 1.35);
		ctx.stroke();
		ctx.fillStyle = "#ff6a3a";
		ctx.beginPath();
		ctx.arc(0, r * 1.4, r * .15, 0, TAU);
		ctx.fill();
		line(ctx, r * .09);
		const g = ctx.createRadialGradient(0, 0, r * .1, 0, 0, r * 1.1);
		g.addColorStop(0, "#fffbe0");
		g.addColorStop(.55, "#ffd24a");
		g.addColorStop(1, "#f08a20");
		ctx.fillStyle = g;
		ellipse(ctx, 0, 0, r * .82, r * 1);
		ctx.fill();
		ctx.stroke();
		ctx.strokeStyle = "rgba(160, 82, 26, 0.7)";
		ctx.lineWidth = Math.max(1.5, r * .06);
		for (const k of [
			-.5,
			0,
			.5
		]) {
			ctx.beginPath();
			ctx.ellipse(0, 0, r * .82 * Math.abs(k) + .01, r * 1, 0, 0, TAU);
			ctx.stroke();
		}
		line(ctx, r * .09);
		ctx.fillStyle = "#b8402a";
		rrect(ctx, -r * .5, -r * 1.12, r, r * .26, r * .08);
		ctx.fill();
		ctx.stroke();
		visor(ctx, 0, r * .05, r * 1, r * .46, time);
		return;
	}
	if (kind === "shieldbot") {
		line(ctx, r * .09);
		ctx.fillStyle = "#5a7aa8";
		poly(ctx, [
			[0, -r * 1.45],
			[r * 1.25, -r * .72],
			[r * 1.25, r * .72],
			[0, r * 1.45],
			[-r * 1.25, r * .72],
			[-r * 1.25, -r * .72]
		]);
		ctx.fill();
		ctx.stroke();
		const g = ctx.createRadialGradient(-r * .3, -r * .4, r * .1, 0, 0, r * 1.2);
		g.addColorStop(0, "#d6f0ff");
		g.addColorStop(1, "#2a6ab0");
		ctx.fillStyle = g;
		poly(ctx, [
			[0, -r * 1.15],
			[r * 1, -r * .58],
			[r * 1, r * .58],
			[0, r * 1.15],
			[-r * 1, r * .58],
			[-r * 1, -r * .58]
		]);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = "#e8f4ff";
		for (const [x, y] of [
			[0, -r * 1.3],
			[r * 1.12, -r * .65],
			[r * 1.12, r * .65],
			[0, r * 1.3],
			[-r * 1.12, r * .65],
			[-r * 1.12, -r * .65]
		]) {
			ctx.beginPath();
			ctx.arc(x, y, r * .09, 0, TAU);
			ctx.fill();
		}
		visor(ctx, 0, -r * .25, r * 1.2, r * .52, time);
		ctx.fillStyle = "#ffd23a";
		sparkle(ctx, 0, r * .55, r * .3, 0, 5);
		ctx.fill();
		ctx.stroke();
	}
}
/** Bubble Sub (yellow submarine), Ice Skater (blue skater with a scarf and two blades), Burrower (a drill rising out of a sand crater). */
function drawFarGround(ctx, kind, r, aim, time, hp) {
	line(ctx, r * .1);
	if (kind === "sub") {
		for (let i = 0; i < 4; i++) {
			const k = (time * .7 + i * .25) % 1;
			ctx.fillStyle = "rgba(230, 250, 255, 0.55)";
			ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
			ctx.lineWidth = Math.max(1.5, r * .05);
			ctx.beginPath();
			ctx.arc(Math.sin(i * 2.3) * r * .95, -r * .4 - k * r * 1.3, r * (.12 + i * .03), 0, TAU);
			ctx.fill();
			ctx.stroke();
		}
		line(ctx, r * .1);
		ctx.fillStyle = "#7a8aa0";
		for (let i = 0; i < 3; i++) {
			ctx.save();
			ctx.translate(0, -r * 1.35);
			ctx.rotate(time * 14 + i * TAU / 3);
			ellipse(ctx, 0, -r * .28, r * .11, r * .3);
			ctx.fill();
			ctx.restore();
		}
		const g = ctx.createLinearGradient(-r, 0, r, 0);
		g.addColorStop(0, "#f6d860");
		g.addColorStop(1, "#c8921a");
		ctx.fillStyle = g;
		rrect(ctx, -r * .72, -r * 1.25, r * 1.44, r * 2.5, r * .7);
		ctx.fill();
		ctx.stroke();
		ctx.strokeStyle = "rgba(120, 70, 10, 0.8)";
		ctx.lineWidth = Math.max(2, r * .08);
		for (const y of [-.8, .8]) {
			ctx.beginPath();
			ctx.moveTo(-r * .7, y * r);
			ctx.lineTo(r * .7, y * r);
			ctx.stroke();
		}
		line(ctx, r * .1);
		ctx.fillStyle = "#dde6ee";
		ctx.beginPath();
		ctx.arc(0, 0, r * .62, 0, TAU);
		ctx.fill();
		ctx.stroke();
		visor(ctx, 0, 0, r * .95, r * .42, time);
		ctx.fillStyle = "#e04a3a";
		rrect(ctx, r * .55, -r * .95, r * .14, r * .5, r * .05);
		ctx.fill();
		ctx.stroke();
		return;
	}
	if (kind === "skater") {
		for (const d of [-1, 1]) {
			ctx.fillStyle = "#e8eef6";
			rrect(ctx, d * r * .95 - r * .1, -r * 1.35, r * .2, r * 2.7, r * .1);
			ctx.fill();
			ctx.stroke();
			ctx.beginPath();
			ctx.moveTo(d * r * .95, -r * 1.35);
			ctx.quadraticCurveTo(d * r * .95, -r * 1.65, d * r * .75, -r * 1.6);
			ctx.stroke();
		}
		ctx.fillStyle = "#d83a4a";
		ctx.beginPath();
		ctx.moveTo(-r * .3, -r * .2);
		ctx.quadraticCurveTo(-r * 1 + Math.sin(time * 10) * r * .15, -r * .9, -r * 1.35, -r * .35 + Math.sin(time * 12) * r * .12);
		ctx.lineTo(-r * .95, r * .05);
		ctx.quadraticCurveTo(-r * .7, -r * .2, -r * .3, r * .1);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
		const g = ctx.createRadialGradient(-r * .25, -r * .35, r * .1, 0, 0, r * 1.05);
		g.addColorStop(0, "#f2fbff");
		g.addColorStop(1, "#4a9ad8");
		ctx.fillStyle = g;
		ellipse(ctx, 0, 0, r * .85, r * 1);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = "#ffffff";
		sparkle(ctx, r * 1.25, -r * .9, r * .22, time * 3);
		ctx.fill();
		sparkle(ctx, -r * 1.3, r * .9, r * .18, -time * 3);
		ctx.fill();
		visor(ctx, 0, -r * .05, r * 1.15, r * .5, time);
		ctx.save();
		ctx.rotate(aim);
		ctx.fillStyle = "#35507a";
		rrect(ctx, 0, -r * .1, r * .95, r * .2, r * .08);
		ctx.fill();
		ctx.stroke();
		ctx.restore();
		return;
	}
	if (kind === "burrower") {
		ctx.fillStyle = "#b8793e";
		for (let i = 0; i < 9; i++) {
			const a = i / 9 * TAU;
			ctx.beginPath();
			ctx.arc(Math.cos(a) * r * 1, Math.sin(a) * r * .85, r * .34, 0, TAU);
			ctx.fill();
			ctx.stroke();
		}
		ctx.fillStyle = "#5a3418";
		ellipse(ctx, 0, 0, r * .95, r * .8);
		ctx.fill();
		ctx.save();
		ctx.beginPath();
		ctx.moveTo(-r * .62, r * .25);
		ctx.lineTo(0, -r * 1.2);
		ctx.lineTo(r * .62, r * .25);
		ctx.closePath();
		ctx.clip();
		ctx.fillStyle = "#d8a26a";
		ctx.fillRect(-r, -r * 1.3, r * 2, r * 1.7);
		ctx.fillStyle = "#8a4a1c";
		for (let i = -3; i < 4; i++) {
			const o = ((time * 1.6 + i * .4) % 2.8 - 1.4) * r;
			poly(ctx, [
				[-r, o],
				[r, o - r * .5],
				[r, o - r * .2],
				[-r, o + r * .3]
			]);
			ctx.fill();
		}
		ctx.restore();
		ctx.beginPath();
		ctx.moveTo(-r * .62, r * .25);
		ctx.lineTo(0, -r * 1.2);
		ctx.lineTo(r * .62, r * .25);
		ctx.closePath();
		ctx.stroke();
		visor(ctx, 0, r * .12, r * .95, r * .4, time);
		if (hp <= 0) return;
	}
}
/** The body behind a Far Islands boss's parts. `W`, `H` are its size in pixels; `flash` paints it white (a hit). */
function drawFarBoss(ctx, kind, W, H, time, flash, T) {
	line(ctx, Math.max(3, T * .1));
	const fill = (a, b) => {
		if (flash) return "#ffffff";
		const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
		g.addColorStop(0, a);
		g.addColorStop(1, b);
		return g;
	};
	if (kind === "octopus") {
		ctx.fillStyle = fill("#7fe0e6", "#1d6a80");
		ctx.beginPath();
		ctx.ellipse(0, H * .05, W * .36, H * .42, 0, Math.PI, 0);
		ctx.lineTo(W * .36, H * .12);
		ctx.quadraticCurveTo(0, H * .3, -W * .36, H * .12);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
		for (const [x, y] of [
			[-.22, -.18],
			[.22, -.18],
			[-.3, 0],
			[.3, 0],
			[0, -.32]
		]) {
			ctx.beginPath();
			ctx.arc(W * x, H * y, T * .1, 0, TAU);
			ctx.fill();
		}
		ctx.strokeStyle = "#2f8a50";
		ctx.lineWidth = Math.max(3, T * .1);
		for (const d of [-1, 1]) {
			ctx.beginPath();
			ctx.moveTo(d * W * .3, -H * .2);
			ctx.quadraticCurveTo(d * W * .42 + Math.sin(time * 2 + d) * T * .2, -H * .05, d * W * .38, H * .18);
			ctx.stroke();
		}
		return;
	}
	if (kind === "stormkite") {
		ctx.fillStyle = flash ? "#ffffff" : "#9a8ad8";
		for (const [x, y, k] of [
			[
				-.42,
				-.02,
				.2
			],
			[
				.42,
				-.02,
				.2
			],
			[
				-.3,
				.2,
				.15
			],
			[
				.3,
				.2,
				.15
			],
			[
				0,
				-.35,
				.16
			]
		]) {
			ctx.beginPath();
			ctx.arc(W * x, H * y, H * k, 0, TAU);
			ctx.fill();
			ctx.stroke();
		}
		ctx.fillStyle = fill("#ffe97a", "#6a5ab0");
		poly(ctx, [
			[0, -H * .5],
			[W * .38, -H * .04],
			[0, H * .42],
			[-W * .38, -H * .04]
		]);
		ctx.fill();
		ctx.stroke();
		ctx.strokeStyle = "#5a3ab0";
		ctx.lineWidth = Math.max(2, T * .08);
		ctx.beginPath();
		ctx.moveTo(0, -H * .5);
		ctx.lineTo(0, H * .42);
		ctx.moveTo(-W * .38, -H * .04);
		ctx.lineTo(W * .38, -H * .04);
		ctx.stroke();
		return;
	}
	if (kind === "walrus") {
		ctx.fillStyle = fill("#c9d8ec", "#6a7aa0");
		for (const d of [-1, 1]) {
			ctx.save();
			ctx.translate(d * W * .42, H * .08);
			ctx.rotate(d * .5);
			ellipse(ctx, 0, 0, W * .1, H * .2);
			ctx.fill();
			ctx.stroke();
			ctx.restore();
		}
		ellipse(ctx, 0, -H * .04, W * .38, H * .4);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = flash ? "#ffffff" : "#e8f6ff";
		poly(ctx, [
			[-W * .5, H * .34],
			[-W * .34, H * .2],
			[W * .34, H * .2],
			[W * .5, H * .34],
			[W * .38, H * .48],
			[-W * .38, H * .48]
		]);
		ctx.fill();
		ctx.stroke();
		ctx.strokeStyle = "#8aa8d0";
		ctx.lineWidth = Math.max(2, T * .06);
		for (const x of [
			-.25,
			0,
			.25
		]) {
			ctx.beginPath();
			ctx.moveTo(W * x, H * .24);
			ctx.lineTo(W * x, H * .44);
			ctx.stroke();
		}
		return;
	}
	if (kind === "drill") {
		ctx.save();
		ctx.beginPath();
		ctx.moveTo(-W * .3, -H * .05);
		ctx.lineTo(0, H * .52);
		ctx.lineTo(W * .3, -H * .05);
		ctx.closePath();
		ctx.clip();
		ctx.fillStyle = flash ? "#ffffff" : "#e0a468";
		ctx.fillRect(-W, -H, W * 2, H * 2);
		if (!flash) {
			ctx.fillStyle = "#8a4a1c";
			for (let i = -3; i < 5; i++) {
				const o = H * .14 * (i + time * 2.2 % 1);
				poly(ctx, [
					[-W, o],
					[W, o + H * .16],
					[W, o + H * .26],
					[-W, o + H * .1]
				]);
				ctx.fill();
			}
		}
		ctx.restore();
		ctx.beginPath();
		ctx.moveTo(-W * .3, -H * .05);
		ctx.lineTo(0, H * .52);
		ctx.lineTo(W * .3, -H * .05);
		ctx.closePath();
		ctx.stroke();
		ctx.fillStyle = fill("#b8743a", "#6a3a18");
		rrect(ctx, -W * .36, -H * .5, W * .72, H * .5, H * .18);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = "#3a2a2a";
		for (const d of [-1, 1]) {
			rrect(ctx, d * W * .34 - W * .05, -H * .4, W * .1, H * .34, W * .03);
			ctx.fill();
			ctx.stroke();
		}
		ctx.fillStyle = "#7be0ff";
		rrect(ctx, -W * .14, -H * .38, W * .28, H * .14, H * .06);
		ctx.fill();
		ctx.stroke();
		return;
	}
	if (kind === "crane") {
		ctx.fillStyle = "#3a3238";
		for (const d of [-1, 1]) {
			rrect(ctx, d * W * .42 - W * .07, -H * .38, W * .14, H * .86, W * .04);
			ctx.fill();
			ctx.stroke();
		}
		ctx.fillStyle = fill("#ffc84a", "#d88a10");
		rrect(ctx, -W * .38, -H * .32, W * .76, H * .7, H * .1);
		ctx.fill();
		ctx.stroke();
		ctx.save();
		rrect(ctx, -W * .38, H * .2, W * .76, H * .18, H * .05);
		ctx.clip();
		ctx.fillStyle = "#2a2428";
		for (let i = -8; i < 9; i++) {
			poly(ctx, [
				[i * W * .1, H * .2],
				[i * W * .1 + W * .05, H * .2],
				[i * W * .1 - W * .02, H * .38],
				[i * W * .1 - W * .07, H * .38]
			]);
			ctx.fill();
		}
		ctx.restore();
		rrect(ctx, -W * .38, H * .2, W * .76, H * .18, H * .05);
		ctx.stroke();
		ctx.fillStyle = flash ? "#ffffff" : "#e8a010";
		poly(ctx, [
			[-W * .06, -H * .3],
			[W * .06, -H * .3],
			[W * .04, -H * .58],
			[-W * .04, -H * .58]
		]);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = "#a8e6ff";
		rrect(ctx, -W * .12, -H * .2, W * .24, H * .18, H * .05);
		ctx.fill();
		ctx.stroke();
		return;
	}
	if (kind === "owl") {
		ctx.fillStyle = fill("#c0a8f0", "#2a1a58");
		poly(ctx, [
			[-W * .28, -H * .32],
			[-W * .2, -H * .58],
			[-W * .08, -H * .34]
		]);
		ctx.fill();
		ctx.stroke();
		poly(ctx, [
			[W * .28, -H * .32],
			[W * .2, -H * .58],
			[W * .08, -H * .34]
		]);
		ctx.fill();
		ctx.stroke();
		ellipse(ctx, 0, 0, W * .34, H * .46);
		ctx.fill();
		ctx.stroke();
		if (!flash) {
			ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
			ctx.lineWidth = Math.max(1.5, T * .04);
			for (let row = 0; row < 3; row++) for (let k = -2; k <= 2; k++) {
				ctx.beginPath();
				ctx.arc(k * W * .1 + row % 2 * W * .05, H * (.12 + row * .11), W * .05, 0, Math.PI);
				ctx.stroke();
			}
		}
		line(ctx, Math.max(3, T * .1));
		for (const d of [-1, 1]) {
			ctx.fillStyle = "#ffe24a";
			ctx.beginPath();
			ctx.arc(d * W * .13, -H * .12, T * .34, 0, TAU);
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = "#1b2b5a";
			ctx.beginPath();
			ctx.arc(d * W * .13, -H * .1, T * .14, 0, TAU);
			ctx.fill();
		}
		ctx.fillStyle = "#ff9a2a";
		poly(ctx, [
			[-W * .04, -H * .02],
			[W * .04, -H * .02],
			[0, H * .1]
		]);
		ctx.fill();
		ctx.stroke();
		return;
	}
	if (kind === "queen") {
		ctx.fillStyle = flash ? "#ffffff" : "rgba(180, 90, 220, 0.75)";
		poly(ctx, [
			[-W * .48, H * .1],
			[-W * .3, -H * .28],
			[W * .3, -H * .28],
			[W * .48, H * .1],
			[W * .3, H * .42],
			[-W * .3, H * .42]
		]);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = fill("#ffe69a", "#9a40c0");
		ellipse(ctx, 0, H * .02, W * .34, H * .4);
		ctx.fill();
		ctx.stroke();
		if (!flash) {
			ctx.strokeStyle = "rgba(120, 50, 150, 0.5)";
			ctx.lineWidth = Math.max(1.5, T * .04);
			for (let row = -1; row <= 1; row++) for (let k = -2; k <= 2; k++) {
				ctx.beginPath();
				for (let a = 0; a < 6; a++) ctx.lineTo(k * W * .1 + row % 2 * W * .05 + Math.cos(a / 6 * TAU) * W * .04, H * (.04 + row * .12) + Math.sin(a / 6 * TAU) * W * .04);
				ctx.closePath();
				ctx.stroke();
			}
		}
		line(ctx, Math.max(3, T * .1));
		ctx.fillStyle = "#ffd23a";
		poly(ctx, [
			[-W * .2, -H * .36],
			[-W * .22, -H * .62],
			[-W * .1, -H * .46],
			[0, -H * .68],
			[W * .1, -H * .46],
			[W * .22, -H * .62],
			[W * .2, -H * .36]
		]);
		ctx.fill();
		ctx.stroke();
		for (const [x, y, c] of [
			[
				-.22,
				-.62,
				"#ff5a9a"
			],
			[
				0,
				-.68,
				"#7be0ff"
			],
			[
				.22,
				-.62,
				"#ff5a9a"
			]
		]) {
			ctx.fillStyle = c;
			ctx.beginPath();
			ctx.arc(W * x, H * y, T * .1, 0, TAU);
			ctx.fill();
			ctx.stroke();
		}
		visor(ctx, 0, -H * .2, W * .26, H * .12, time);
	}
}
/**
* A Far Islands boss part (not the plain red gun pods the Home Islands use). `r` is its radius in pixels, `exposed` whether
* your shots can hurt it now. Returns true when it drew the part.
*/
function drawFarPart(ctx, boss, id, r, exposed, aim, time) {
	line(ctx, Math.max(2.5, r * .1));
	const core = id === "core";
	if (boss === "octopus") {
		if (core) {
			ctx.fillStyle = "#fffbe8";
			ctx.beginPath();
			ctx.arc(0, 0, r, 0, TAU);
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = exposed ? "#ff5a3a" : "#5a6a8a";
			ctx.beginPath();
			ctx.arc(Math.cos(aim) * r * .2, Math.sin(aim) * r * .2, r * .55, 0, TAU);
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = "#1a1030";
			ctx.beginPath();
			ctx.arc(Math.cos(aim) * r * .28, Math.sin(aim) * r * .28, r * .24, 0, TAU);
			ctx.fill();
			return true;
		}
		if (!exposed) {
			ctx.strokeStyle = "rgba(220, 250, 255, 0.8)";
			ctx.lineWidth = Math.max(2, r * .07);
			for (let i = 1; i <= 3; i++) {
				ctx.beginPath();
				ctx.arc(0, 0, r * (.35 + i * .22 + .06 * Math.sin(time * 3 + i)), 0, TAU);
				ctx.stroke();
			}
			ctx.fillStyle = "rgba(20, 90, 120, 0.45)";
			ctx.beginPath();
			ctx.arc(0, 0, r * .6, 0, TAU);
			ctx.fill();
			return true;
		}
		ctx.strokeStyle = OUTLINE;
		ctx.lineWidth = r * .78;
		ctx.beginPath();
		ctx.moveTo(0, -r * 2.2);
		ctx.quadraticCurveTo(Math.sin(time * 3) * r * .9, -r * 1.1, 0, 0);
		ctx.stroke();
		ctx.strokeStyle = "#3fb8c0";
		ctx.lineWidth = r * .56;
		ctx.beginPath();
		ctx.moveTo(0, -r * 2.2);
		ctx.quadraticCurveTo(Math.sin(time * 3) * r * .9, -r * 1.1, 0, 0);
		ctx.stroke();
		ctx.fillStyle = "#e8fbff";
		for (let i = 1; i <= 3; i++) {
			ctx.beginPath();
			ctx.arc(Math.sin(time * 3) * r * .45 * (1 - i / 4) * 2 * (i / 3), -r * (2.2 - i * .6), r * .1, 0, TAU);
			ctx.fill();
		}
		line(ctx, Math.max(2.5, r * .1));
		ctx.fillStyle = "#c45a4a";
		ctx.beginPath();
		ctx.arc(0, 0, r * .62, 0, TAU);
		ctx.fill();
		ctx.stroke();
		ctx.save();
		ctx.rotate(aim);
		ctx.fillStyle = "#3a2a60";
		rrect(ctx, 0, -r * .14, r * .95, r * .28, r * .08);
		ctx.fill();
		ctx.stroke();
		ctx.restore();
		return true;
	}
	if (boss === "stormkite") {
		if (core) {
			const g = ctx.createRadialGradient(0, 0, r * .1, 0, 0, r);
			g.addColorStop(0, "#ffffff");
			g.addColorStop(.5, exposed ? "#ffe24a" : "#b8a8e8");
			g.addColorStop(1, exposed ? "#d89a10" : "#5a3ab0");
			ctx.fillStyle = g;
			ctx.beginPath();
			ctx.arc(0, 0, r, 0, TAU);
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = "#5a3ab0";
			bolt(ctx, 0, 0, r * 1.5);
			ctx.fill();
			return true;
		}
		if (id === "tail") {
			ctx.strokeStyle = OUTLINE;
			ctx.lineWidth = r * .5;
			ctx.beginPath();
			ctx.moveTo(0, -r * 1.4);
			for (let i = 1; i <= 4; i++) ctx.lineTo(Math.sin(time * 6 + i) * r * .5, -r * 1.4 + i * r * .5);
			ctx.stroke();
			ctx.strokeStyle = "#ffe24a";
			ctx.lineWidth = r * .3;
			ctx.beginPath();
			ctx.moveTo(0, -r * 1.4);
			for (let i = 1; i <= 4; i++) ctx.lineTo(Math.sin(time * 6 + i) * r * .5, -r * 1.4 + i * r * .5);
			ctx.stroke();
			line(ctx, Math.max(2.5, r * .1));
			ctx.fillStyle = "#ff7ab8";
			poly(ctx, [
				[0, 0],
				[-r * .7, -r * .4],
				[-r * .7, r * .4]
			]);
			ctx.fill();
			ctx.stroke();
			poly(ctx, [
				[0, 0],
				[r * .7, -r * .4],
				[r * .7, r * .4]
			]);
			ctx.fill();
			ctx.stroke();
			return true;
		}
		const d = id.endsWith("-l") ? -1 : 1;
		ctx.fillStyle = "#ffe97a";
		poly(ctx, [
			[-d * r * .9, -r * .9],
			[d * r * 1.25, 0],
			[-d * r * .9, r * .9]
		]);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = "#7a4ac0";
		bolt(ctx, 0, 0, r * 1.3);
		ctx.fill();
		ctx.fillStyle = "#c45a4a";
		ctx.beginPath();
		ctx.arc(d * r * .85, 0, r * .22, 0, TAU);
		ctx.fill();
		ctx.stroke();
		return true;
	}
	if (boss === "walrus") {
		if (core) {
			ctx.fillStyle = exposed ? "#d8b088" : "#a89888";
			ctx.beginPath();
			ctx.arc(0, 0, r, 0, TAU);
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = "#4a3a3a";
			ctx.beginPath();
			ctx.ellipse(0, r * .25, r * .3, r * .2, 0, 0, TAU);
			ctx.fill();
			ctx.strokeStyle = "#fff4e0";
			ctx.lineWidth = Math.max(1.5, r * .05);
			for (const d of [-1, 1]) for (const k of [
				-.1,
				.1,
				.3
			]) {
				ctx.beginPath();
				ctx.moveTo(d * r * .22, r * (.32 + k * .3));
				ctx.lineTo(d * r * .8, r * (.4 + k));
				ctx.stroke();
			}
			visor(ctx, 0, -r * .35, r * 1.2, r * .45, time);
			return true;
		}
		const d = id.endsWith("-l") ? -1 : 1;
		ctx.fillStyle = "#fffaf0";
		ctx.beginPath();
		ctx.moveTo(-r * .5, -r * .7);
		ctx.quadraticCurveTo(-r * .7, r * .7, d * r * .5, r * 1.4);
		ctx.quadraticCurveTo(r * .6, r * .5, r * .5, -r * .7);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = "#7bd0ff";
		ctx.beginPath();
		ctx.arc(0, -r * .45, r * .3, 0, TAU);
		ctx.fill();
		ctx.stroke();
		return true;
	}
	if (boss === "drill") {
		if (core) {
			ctx.save();
			ctx.beginPath();
			ctx.moveTo(-r * .95, -r * .8);
			ctx.lineTo(0, r * 1.25);
			ctx.lineTo(r * .95, -r * .8);
			ctx.closePath();
			ctx.clip();
			ctx.fillStyle = exposed ? "#f0d49a" : "#a89878";
			ctx.fillRect(-r, -r, r * 2, r * 2.4);
			ctx.fillStyle = exposed ? "#c8601a" : "#6a5a4a";
			for (let i = -3; i < 5; i++) {
				const o = r * .5 * (i + time * 2.4 % 1) - r * .6;
				poly(ctx, [
					[-r, o],
					[r, o + r * .5],
					[r, o + r * .85],
					[-r, o + r * .35]
				]);
				ctx.fill();
			}
			ctx.restore();
			ctx.beginPath();
			ctx.moveTo(-r * .95, -r * .8);
			ctx.lineTo(0, r * 1.25);
			ctx.lineTo(r * .95, -r * .8);
			ctx.closePath();
			ctx.stroke();
			return true;
		}
		ctx.fillStyle = "#8a8f98";
		rrect(ctx, -r * .55, -r * .9, r * 1.1, r * 1.8, r * .3);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = `rgba(255, ${140 + Math.sin(time * 30) * 40}, 40, 0.9)`;
		poly(ctx, [
			[-r * .25, -r * .9],
			[r * .25, -r * .9],
			[0, -r * 1.45 - Math.sin(time * 30) * r * .1]
		]);
		ctx.fill();
		ctx.fillStyle = "#c45a4a";
		ctx.beginPath();
		ctx.arc(0, r * .2, r * .42, 0, TAU);
		ctx.fill();
		ctx.stroke();
		ctx.save();
		ctx.rotate(aim);
		ctx.fillStyle = "#3a2a60";
		rrect(ctx, 0, -r * .14, r * .95, r * .28, r * .08);
		ctx.fill();
		ctx.stroke();
		ctx.restore();
		return true;
	}
	if (boss === "crane") {
		if (core) {
			ctx.fillStyle = exposed ? "#ffd23a" : "#b8a060";
			rrect(ctx, -r, -r * .85, r * 2, r * 1.7, r * .3);
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = "#a8e6ff";
			rrect(ctx, -r * .7, -r * .55, r * 1.4, r * .7, r * .2);
			ctx.fill();
			ctx.stroke();
			visor(ctx, 0, -r * .2, r * 1.1, r * .42, time);
			ctx.fillStyle = Math.sin(time * 8) > 0 ? "#ff4a3a" : "#7a2a20";
			ctx.beginPath();
			ctx.arc(0, -r * .98, r * .16, 0, TAU);
			ctx.fill();
			return true;
		}
		ctx.fillStyle = "#ffc84a";
		rrect(ctx, -r * .9, -r * .7, r * 1.8, r * 1.4, r * .3);
		ctx.fill();
		ctx.stroke();
		ctx.save();
		rrect(ctx, -r * .9, r * .3, r * 1.8, r * .4, r * .1);
		ctx.clip();
		ctx.fillStyle = "#2a2428";
		for (let i = -4; i < 5; i++) {
			poly(ctx, [
				[i * r * .45, r * .3],
				[i * r * .45 + r * .22, r * .3],
				[i * r * .45 - r * .1, r * .7],
				[i * r * .45 - r * .32, r * .7]
			]);
			ctx.fill();
		}
		ctx.restore();
		ctx.fillStyle = "#c45a4a";
		ctx.beginPath();
		ctx.arc(0, -r * .1, r * .4, 0, TAU);
		ctx.fill();
		ctx.stroke();
		ctx.save();
		ctx.rotate(aim);
		ctx.fillStyle = "#3a2a60";
		rrect(ctx, 0, -r * .14, r * 1, r * .28, r * .08);
		ctx.fill();
		ctx.stroke();
		ctx.restore();
		return true;
	}
	if (boss === "owl") {
		if (core) {
			const g = ctx.createRadialGradient(0, 0, r * .1, 0, 0, r);
			g.addColorStop(0, exposed ? "#ffffff" : "#d8d0f0");
			g.addColorStop(.5, exposed ? "#ffd23a" : "#8a7ac0");
			g.addColorStop(1, exposed ? "#ff7a3a" : "#3a2a78");
			ctx.fillStyle = g;
			ellipse(ctx, 0, 0, r * .95, r);
			ctx.fill();
			ctx.stroke();
			sparkle(ctx, 0, 0, r * .55, time * 1.5, 4);
			ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
			ctx.fill();
			return true;
		}
		const d = id.endsWith("-l") ? -1 : 1;
		ctx.fillStyle = "#9a7ae0";
		for (let i = 0; i < 4; i++) {
			ctx.save();
			ctx.rotate(d * (-.5 + i * .35 + Math.sin(time * 2 + i) * .04));
			ellipse(ctx, 0, r * .2, r * .28, r * 1.15);
			ctx.fill();
			ctx.stroke();
			ctx.restore();
		}
		ctx.fillStyle = "#c45a4a";
		ctx.beginPath();
		ctx.arc(0, -r * .35, r * .34, 0, TAU);
		ctx.fill();
		ctx.stroke();
		return true;
	}
	if (boss === "queen") {
		if (core) {
			ctx.fillStyle = "#ffd23a";
			sparkle(ctx, 0, 0, r * 1.15, time * .5, 8);
			ctx.fill();
			ctx.stroke();
			const g = ctx.createRadialGradient(-r * .2, -r * .25, r * .05, 0, 0, r * .8);
			g.addColorStop(0, "#ffffff");
			g.addColorStop(.4, exposed ? "#ff7ac0" : "#b8a0d0");
			g.addColorStop(1, exposed ? "#a0207a" : "#5a3a8a");
			ctx.fillStyle = g;
			ctx.beginPath();
			ctx.arc(0, 0, r * .72, 0, TAU);
			ctx.fill();
			ctx.stroke();
			return true;
		}
		if (id.startsWith("spin")) {
			ctx.fillStyle = "#d050c0";
			for (let i = 0; i < 3; i++) {
				ctx.save();
				ctx.rotate(time * 5 * (id.endsWith("-l") ? 1 : -1) + i * TAU / 3);
				poly(ctx, [
					[0, 0],
					[r * 1.05, -r * .3],
					[r * 1, r * .3]
				]);
				ctx.fill();
				ctx.stroke();
				ctx.restore();
			}
			ctx.fillStyle = "#ffd23a";
			ctx.beginPath();
			ctx.arc(0, 0, r * .32, 0, TAU);
			ctx.fill();
			ctx.stroke();
			return true;
		}
		ctx.fillStyle = "#ffd23a";
		poly(ctx, [
			[0, -r * 1],
			[r * .9, -r * .5],
			[r * .9, r * .5],
			[0, r * 1],
			[-r * .9, r * .5],
			[-r * .9, -r * .5]
		]);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = "#9a40c0";
		poly(ctx, [
			[0, -r * .6],
			[r * .52, -r * .3],
			[r * .52, r * .3],
			[0, r * .6],
			[-r * .52, r * .3],
			[-r * .52, -r * .3]
		]);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = "#ffffff";
		ctx.beginPath();
		ctx.arc(-r * .12, -r * .14, r * .1, 0, TAU);
		ctx.fill();
		return true;
	}
	return false;
}
//#endregion
//#region src/games/falcon/sprites.ts
/** The falcon plane: nose up. `bank` -1 (left) to 1 (right) leans it; `wing` shrinks it for a wingmate; `glow` pulses the engine. */
function drawFalcon(ctx, x, y, T, o) {
	const s = (o.scale ?? 1) * T;
	const bank = o.bank ?? 0;
	ctx.save();
	ctx.globalAlpha = o.alpha ?? 1;
	ctx.translate(x, y);
	ctx.rotate(bank * .28);
	if (!o.wing && o.paint && pic(ctx, `hero/paint-${o.paint}`, 0, 0, 1.5 * (o.scale ?? 1), T)) {
		ctx.restore();
		return;
	}
	if (!o.wing && pic(ctx, bank > .35 ? "hero/falcon-bank" : "hero/falcon", 0, 0, 1.5 * (o.scale ?? 1), T)) {
		ctx.restore();
		return;
	}
	if (o.wing && pic(ctx, "hero/wingmate", 0, 0, 1 * (o.scale ?? 1), T)) {
		ctx.restore();
		return;
	}
	ctx.scale(1 - Math.abs(bank) * .12, 1);
	const look = !o.wing && o.paint ? PAINT_LOOK[o.paint] : void 0;
	const body = o.wing ? "#4fb6ff" : look?.body ?? "#ff8f24";
	const dark = o.wing ? "#1f6aa8" : look?.dark ?? "#b8520a";
	const light = o.wing ? "#a9e0ff" : look?.light ?? "#ffc46b";
	if (look?.glow) {
		const g = ctx.createRadialGradient(0, 0, .1 * s, 0, 0, 1 * s);
		g.addColorStop(0, look.glow);
		g.addColorStop(1, "rgba(120, 255, 200, 0)");
		ctx.fillStyle = g;
		ctx.beginPath();
		ctx.arc(0, 0, 1 * s, 0, TAU);
		ctx.fill();
	}
	ctx.fillStyle = "rgba(0, 40, 60, 0.18)";
	ellipse(ctx, .2 * s, .32 * s, .5 * s, .4 * s);
	ctx.fill();
	const flick = .75 + .25 * Math.sin(o.time * 40);
	ctx.fillStyle = "#ffe27a";
	ctx.beginPath();
	ctx.moveTo(-.1 * s, .5 * s);
	ctx.quadraticCurveTo(0, (.5 + .55 * flick) * s, .1 * s, .5 * s);
	ctx.fill();
	ctx.fillStyle = "#ff6a1a";
	ctx.beginPath();
	ctx.moveTo(-.06 * s, .5 * s);
	ctx.quadraticCurveTo(0, (.5 + .32 * flick) * s, .06 * s, .5 * s);
	ctx.fill();
	ctx.lineJoin = "round";
	ctx.lineWidth = Math.max(1.5, .045 * s);
	ctx.strokeStyle = dark;
	ctx.fillStyle = body;
	for (const d of [-1, 1]) {
		ctx.beginPath();
		ctx.moveTo(.1 * d * s, .28 * s);
		ctx.lineTo(.36 * d * s, .52 * s);
		ctx.lineTo(.3 * d * s, .6 * s);
		ctx.lineTo(.08 * d * s, .5 * s);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
	}
	for (const d of [-1, 1]) {
		ctx.fillStyle = body;
		ctx.beginPath();
		ctx.moveTo(.1 * d * s, -.14 * s);
		ctx.quadraticCurveTo(.5 * d * s, -.08 * s, .74 * d * s, .3 * s);
		ctx.lineTo(.5 * d * s, .22 * s);
		ctx.lineTo(.12 * d * s, .3 * s);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = light;
		ctx.beginPath();
		ctx.moveTo(.58 * d * s, .08 * s);
		ctx.lineTo(.74 * d * s, .3 * s);
		ctx.lineTo(.5 * d * s, .22 * s);
		ctx.closePath();
		ctx.fill();
	}
	ctx.fillStyle = body;
	ellipse(ctx, 0, .05 * s, .2 * s, .5 * s);
	ctx.fill();
	ctx.stroke();
	ctx.fillStyle = "#fff1d0";
	ellipse(ctx, 0, .12 * s, .08 * s, .28 * s);
	ctx.fill();
	if (look?.stripe) {
		ctx.fillStyle = look.stripe;
		for (const d of [-1, 1]) {
			ctx.beginPath();
			ctx.moveTo(.26 * d * s, -.06 * s);
			ctx.lineTo(.5 * d * s, .1 * s);
			ctx.lineTo(.42 * d * s, .17 * s);
			ctx.lineTo(.22 * d * s, .04 * s);
			ctx.closePath();
			ctx.fill();
		}
		ctx.fillRect(-.03 * s, -.12 * s, .06 * s, .5 * s);
	}
	if (o.paint === "gold") {
		ctx.fillStyle = "#ffffff";
		const tw = Math.sin(o.time * 6);
		for (const [px, py] of [
			[-.55, .12],
			[.5, .2],
			[0, -.05]
		]) {
			ctx.globalAlpha = (o.alpha ?? 1) * (.5 + .5 * Math.sin(o.time * 6 + px * 9));
			ctx.beginPath();
			ctx.arc(px * s, py * s, .04 * s * (1 + tw * .2), 0, TAU);
			ctx.fill();
		}
		ctx.globalAlpha = o.alpha ?? 1;
	}
	ctx.fillStyle = body;
	ctx.beginPath();
	ctx.arc(0, -.34 * s, .2 * s, 0, TAU);
	ctx.fill();
	ctx.stroke();
	ctx.fillStyle = "#ffd23a";
	ctx.beginPath();
	ctx.moveTo(-.07 * s, -.5 * s);
	ctx.lineTo(0, -.7 * s);
	ctx.lineTo(.07 * s, -.5 * s);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();
	for (const d of [-1, 1]) {
		ctx.fillStyle = "#ffffff";
		ctx.beginPath();
		ctx.arc(.09 * d * s, -.36 * s, .065 * s, 0, TAU);
		ctx.fill();
		ctx.fillStyle = "#1a1030";
		ctx.beginPath();
		ctx.arc(.09 * d * s, -.385 * s, .032 * s, 0, TAU);
		ctx.fill();
	}
	ctx.restore();
}
/** The paint jobs' stand-in colours (gear.ts PAINTS): body, dark edge, light trim, an optional stripe and glow. */
var PAINT_LOOK = {
	ocean: {
		body: "#2f8fe0",
		dark: "#124a8a",
		light: "#9fe0ff"
	},
	storm: {
		body: "#6a5ab8",
		dark: "#2a1f70",
		light: "#c8bff0",
		stripe: "#ffe24a"
	},
	snow: {
		body: "#eef6fc",
		dark: "#6a8aa8",
		light: "#ffffff"
	},
	sand: {
		body: "#e0b070",
		dark: "#8a5a22",
		light: "#fbe6b8"
	},
	rust: {
		body: "#b8582a",
		dark: "#5a2410",
		light: "#e8a070"
	},
	night: {
		body: "#2a2f78",
		dark: "#0e1040",
		light: "#7a90ff",
		glow: "rgba(120, 255, 200, 0.45)"
	},
	gold: {
		body: "#ffc928",
		dark: "#9a6a00",
		light: "#fff2a0"
	}
};
var BODY = {
	drone: ["#b27cf0", "#5f2ea8"],
	zig: ["#8f8cf2", "#4a3fb0"],
	diver: ["#c46ae6", "#6a2398"],
	shooter: ["#a56be8", "#53208f"],
	mine: ["#8a55c4", "#3d1a70"],
	carrier: ["#9c64dc", "#4a1c84"],
	kite: ["#ffe27a", "#c08a10"],
	fixer: ["#8ee8a0", "#2f8f50"],
	lantern: ["#fff2a8", "#d09a2a"],
	shieldbot: ["#9fd8ff", "#2a6ab0"]
};
/** An air Swarm robot (drone, zig, diver, shooter, mine, carrier) at pixel (x, y). `r` is its body radius in field units. */
function drawSwarm(ctx, x, y, T, f, time) {
	const r = f.r * T * 1.08;
	if (!pic(ctx, `enemies/${f.kind}`, x, y, f.r * 2.3, T)) {
		ctx.save();
		ctx.translate(x, y);
		const c = BODY[f.kind] ?? BODY.drone;
		const bob = Math.sin(time * 6 + f.age * .1) * r * .05;
		ctx.translate(0, bob);
		ctx.fillStyle = "rgba(0, 40, 60, 0.16)";
		ellipse(ctx, r * .35, r * .55, r * .9, r * .5);
		ctx.fill();
		if (f.kind === "mine") {
			ctx.fillStyle = "#4a2a80";
			ctx.strokeStyle = OUTLINE;
			ctx.lineWidth = Math.max(1.5, r * .08);
			for (let i = 0; i < 8; i++) {
				const a = i / 8 * TAU + time * .8;
				ctx.beginPath();
				ctx.moveTo(Math.cos(a - .2) * r * .85, Math.sin(a - .2) * r * .85);
				ctx.lineTo(Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3);
				ctx.lineTo(Math.cos(a + .2) * r * .85, Math.sin(a + .2) * r * .85);
				ctx.closePath();
				ctx.fill();
				ctx.stroke();
			}
			ball(ctx, 0, 0, r, c);
			visor(ctx, 0, r * .05, r * 1.15, r * .5, time);
			ctx.fillStyle = Math.sin(time * 10 + f.age) > 0 ? "#ff5b2e" : "#7a2a20";
			ctx.beginPath();
			ctx.arc(0, -r * .62, r * .14, 0, TAU);
			ctx.fill();
		} else if (f.kind === "carrier") {
			ctx.fillStyle = "#6a3aa8";
			ctx.strokeStyle = OUTLINE;
			ctx.lineWidth = Math.max(2, r * .07);
			for (const d of [-1, 1]) {
				rrect(ctx, d * r * 1.05 - r * .2, -r * .5, r * .4, r * 1.1, r * .15);
				ctx.fill();
				ctx.stroke();
				ctx.fillStyle = "#ffd27a";
				ctx.beginPath();
				ctx.arc(d * r * 1.05, r * .7 + Math.sin(time * 30) * 2, r * .1, 0, TAU);
				ctx.fill();
				ctx.fillStyle = "#6a3aa8";
			}
			const g = ctx.createLinearGradient(0, -r, 0, r);
			g.addColorStop(0, c[0]);
			g.addColorStop(1, c[1]);
			ctx.fillStyle = g;
			ellipse(ctx, 0, 0, r * 1.1, r * .95);
			ctx.fill();
			ctx.stroke();
			visor(ctx, 0, -r * .1, r * 1.35, r * .5, time);
			ctx.fillStyle = "#2a1550";
			rrect(ctx, -r * .3, r * .35, r * .6, r * .3, r * .08);
			ctx.fill();
			ctx.fillStyle = f.mode === 1 && Math.sin(time * 8) > 0 ? "#ffd27a" : "#7a5ac0";
			ctx.fillRect(-r * .2, r * .42, r * .4, r * .1);
		} else if (f.kind === "kite" || f.kind === "fixer" || f.kind === "lantern" || f.kind === "shieldbot") drawFarAir(ctx, f.kind, r, time);
		else {
			if (f.kind === "zig") {
				ctx.fillStyle = "#c8c6ff";
				ctx.strokeStyle = OUTLINE;
				ctx.lineWidth = Math.max(1.5, r * .08);
				for (const d of [-1, 1]) {
					ctx.save();
					ctx.translate(d * r * 1, -r * .1);
					ctx.rotate(d * (.5 + Math.sin(time * 14) * .25));
					ellipse(ctx, 0, 0, r * .42, r * .16);
					ctx.fill();
					ctx.stroke();
					ctx.restore();
				}
			}
			if (f.kind === "shooter") {
				ctx.fillStyle = "#3a2a60";
				ctx.strokeStyle = OUTLINE;
				ctx.lineWidth = Math.max(1.5, r * .08);
				rrect(ctx, -r * .18, r * .6, r * .36, r * .65, r * .1);
				ctx.fill();
				ctx.stroke();
				for (const d of [-1, 1]) {
					rrect(ctx, d * r * 1 - r * .2, -r * .2, r * .4, r * .7, r * .15);
					ctx.fill();
					ctx.stroke();
				}
			}
			if (f.kind === "diver") {
				ctx.fillStyle = "#ff8a3a";
				ctx.strokeStyle = OUTLINE;
				ctx.lineWidth = Math.max(1.5, r * .08);
				ctx.beginPath();
				ctx.moveTo(-r * .5, r * .5);
				ctx.lineTo(0, r * 1.45);
				ctx.lineTo(r * .5, r * .5);
				ctx.closePath();
				ctx.fill();
				ctx.stroke();
			}
			if (f.kind === "kite") {
				ctx.fillStyle = "#ffd23a";
				ctx.strokeStyle = OUTLINE;
				ctx.lineWidth = Math.max(1.5, r * .08);
				ctx.beginPath();
				ctx.moveTo(0, -r * 1.7);
				ctx.lineTo(r * 1.2, -r * .2);
				ctx.lineTo(0, r * .6);
				ctx.lineTo(-r * 1.2, -r * .2);
				ctx.closePath();
				ctx.fill();
				ctx.stroke();
			}
			if (f.kind === "fixer") {
				ctx.strokeStyle = "#2f8f50";
				ctx.lineWidth = Math.max(2, r * .2);
				for (const d of [-1, 1]) {
					ctx.beginPath();
					ctx.moveTo(d * r * .8, 0);
					ctx.lineTo(d * r * 1.4, r * .3 * Math.sin(time * 8));
					ctx.stroke();
				}
			}
			if (f.kind === "lantern") {
				const g = ctx.createRadialGradient(0, 0, r * .3, 0, 0, r * 2.4);
				g.addColorStop(0, "rgba(255, 230, 140, 0.55)");
				g.addColorStop(1, "rgba(255, 230, 140, 0)");
				ctx.fillStyle = g;
				ctx.beginPath();
				ctx.arc(0, 0, r * 2.4, 0, TAU);
				ctx.fill();
			}
			if (f.kind === "shieldbot") {
				ctx.strokeStyle = "rgba(150, 220, 255, 0.55)";
				ctx.lineWidth = Math.max(2, r * .1);
				ctx.setLineDash([r * .4, r * .25]);
				ctx.beginPath();
				ctx.arc(0, 0, T * 2, time * .5, time * .5 + TAU);
				ctx.stroke();
				ctx.setLineDash([]);
			}
			ctx.strokeStyle = OUTLINE;
			ctx.lineWidth = Math.max(1.5, r * .08);
			ctx.beginPath();
			ctx.moveTo(0, -r * .9);
			ctx.lineTo(0, -r * 1.25);
			ctx.stroke();
			ctx.fillStyle = "#ff8fd0";
			ctx.beginPath();
			ctx.arc(0, -r * 1.3, r * .14, 0, TAU);
			ctx.fill();
			ball(ctx, 0, 0, r, c);
			visor(ctx, 0, r * .08, r * 1.3, r * .58, time);
		}
		ctx.restore();
	}
	if (f.hurt < 4) {
		ctx.save();
		ctx.globalAlpha = .45 * (1 - f.hurt / 4);
		ctx.fillStyle = "#ffffff";
		ctx.beginPath();
		ctx.arc(x, y, r * 1.05, 0, TAU);
		ctx.fill();
		ctx.restore();
	}
	if (f.shielded) {
		ctx.save();
		ctx.fillStyle = "rgba(160, 225, 255, 0.25)";
		ctx.strokeStyle = "rgba(200, 240, 255, 0.9)";
		ctx.lineWidth = Math.max(2, r * .1);
		ctx.beginPath();
		ctx.arc(x, y, r * 1.35, 0, TAU);
		ctx.fill();
		ctx.stroke();
		ctx.restore();
	}
	if ((f.maxHp >= 14 || f.kind === "fixer" || f.kind === "shieldbot") && f.hp < f.maxHp) hpBar(ctx, x, y - r * 1.5, r * 1.8, f.hp / f.maxHp, T);
}
/** A robot from below waiting under the bottom edge: a flashing warning chevron at the edge. */
function drawBelowWarning(ctx, x, yEdge, T, time) {
	if (Math.floor(time * 6) % 2 === 1) return;
	ctx.save();
	ctx.translate(x, yEdge - T * .45);
	ctx.fillStyle = "#ff4a3a";
	ctx.strokeStyle = "#ffffff";
	ctx.lineWidth = Math.max(2, T * .06);
	ctx.beginPath();
	ctx.moveTo(-T * .4, T * .2);
	ctx.lineTo(0, -T * .25);
	ctx.lineTo(T * .4, T * .2);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();
	ctx.restore();
}
function hpBar(ctx, x, y, w, k, T) {
	const h = Math.max(4, T * .09);
	ctx.save();
	ctx.fillStyle = "rgba(30, 10, 60, 0.7)";
	rrect(ctx, x - w / 2 - 1, y - 1, w + 2, h + 2, h / 2);
	ctx.fill();
	ctx.fillStyle = k > .35 ? "#7be07b" : "#ffb347";
	rrect(ctx, x - w / 2, y, Math.max(h, w * k), h, h / 2);
	ctx.fill();
	ctx.restore();
}
/** A ground machine: tank, boat or turret. `aim` is the angle (radians, 0 = pointing right) its gun turns toward the plane. */
function drawGround(ctx, x, y, T, f, aim, time) {
	const r = f.r * T;
	if (!pic(ctx, `enemies/${f.kind}`, x, y, f.r * 2.4, T, aim - Math.PI / 2)) {
		ctx.save();
		ctx.translate(x, y);
		ctx.strokeStyle = OUTLINE;
		ctx.lineWidth = Math.max(2, r * .1);
		ctx.fillStyle = "rgba(0, 40, 30, 0.2)";
		ellipse(ctx, r * .25, r * .4, r * 1.3, r * .9);
		ctx.fill();
		if ((f.kind === "sub" || f.kind === "burrower") && (f.surface ?? 2) < 2) {
			const up = f.surface === 1;
			const sub = f.kind === "sub";
			ctx.fillStyle = sub ? `rgba(220, 250, 255, ${up ? .7 : .25})` : `rgba(190, 120, 70, ${up ? .9 : .45})`;
			const shake = up ? Math.sin(time * 40) * r * .08 : 0;
			for (let i = 0; i < (up ? 5 : 2); i++) {
				ctx.beginPath();
				ctx.arc(shake + Math.sin(i * 2.1 + time * 3) * r * .6, Math.cos(i * 1.7 + time * 2) * r * .5, r * (sub ? .18 : .45), 0, TAU);
				ctx.fill();
			}
			ctx.restore();
			return;
		}
		if (f.kind === "sub" || f.kind === "skater" || f.kind === "burrower") drawFarGround(ctx, f.kind, r, aim, time, f.hp);
		else if (f.kind === "tank") {
			ctx.fillStyle = "#3c3358";
			for (const d of [-1, 1]) {
				rrect(ctx, d * r * .85 - r * .22, -r * 1, r * .44, r * 2, r * .18);
				ctx.fill();
				ctx.stroke();
			}
			ctx.fillStyle = "#8f7fb8";
			rrect(ctx, -r * .8, -r * .85, r * 1.6, r * 1.7, r * .3);
			ctx.fill();
			ctx.stroke();
		} else if (f.kind === "boat") {
			const g = ctx.createLinearGradient(0, -r, 0, r);
			g.addColorStop(0, "#d9a066");
			g.addColorStop(1, "#a8703a");
			ctx.fillStyle = g;
			ctx.beginPath();
			ctx.moveTo(0, -r * 1.35);
			ctx.quadraticCurveTo(r * 1.05, -r * .4, r * .85, r * .95);
			ctx.lineTo(-r * .85, r * .95);
			ctx.quadraticCurveTo(-r * 1.05, -r * .4, 0, -r * 1.35);
			ctx.closePath();
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = "#8f7fb8";
			rrect(ctx, -r * .5, -r * .2, r, r * .8, r * .2);
			ctx.fill();
			ctx.stroke();
			ctx.strokeStyle = "rgba(255,255,255,0.8)";
			ctx.lineWidth = Math.max(2, r * .08);
			ctx.beginPath();
			ctx.arc(0, r * 1.15, r * .6 + Math.sin(time * 4) * 2, Math.PI * 1.1, Math.PI * 1.9);
			ctx.stroke();
			ctx.strokeStyle = OUTLINE;
		} else {
			ctx.fillStyle = "#c9b48a";
			ctx.beginPath();
			ctx.arc(0, 0, r * 1.15, 0, TAU);
			ctx.fill();
			ctx.stroke();
			ctx.fillStyle = "#7e6fa8";
			ctx.beginPath();
			ctx.arc(0, 0, r * .85, 0, TAU);
			ctx.fill();
			ctx.stroke();
		}
		if (!(f.kind === "sub" || f.kind === "skater" || f.kind === "burrower")) {
			ctx.save();
			ctx.rotate(aim);
			ctx.fillStyle = "#4a3a78";
			ctx.strokeStyle = OUTLINE;
			rrect(ctx, 0, -r * .12, r * (f.kind === "turret" ? 1.2 : 1), r * .24, r * .08);
			ctx.fill();
			ctx.stroke();
			ctx.restore();
			ball(ctx, 0, 0, r * .5, ["#c8a8f8", "#6a3aa8"]);
			visor(ctx, 0, 0, r * .62, r * .28, time);
		}
		ctx.restore();
	}
	if (f.hurt < 4) {
		ctx.save();
		ctx.globalAlpha = .4 * (1 - f.hurt / 4);
		ctx.fillStyle = "#ffffff";
		ctx.beginPath();
		ctx.arc(x, y, r * 1.1, 0, TAU);
		ctx.fill();
		ctx.restore();
	}
	if (f.hp < f.maxHp) hpBar(ctx, x, y - r * 1.5, r * 1.8, f.hp / f.maxHp, T);
}
/** A supply crate: a yellow square with a cross, hanging from a little parachute, glowing so it is easy to see. */
function drawCrate(ctx, x, y, T, o) {
	const s = .86 * T;
	ctx.save();
	ctx.translate(x, y);
	if (o.glow) {
		const g = ctx.createRadialGradient(0, 0, s * .3, 0, 0, s * 1.5);
		g.addColorStop(0, `rgba(255, 230, 90, ${.5 + .2 * Math.sin(o.time * 5)})`);
		g.addColorStop(1, "rgba(255, 230, 90, 0)");
		ctx.fillStyle = g;
		ctx.beginPath();
		ctx.arc(0, 0, s * 1.5, 0, TAU);
		ctx.fill();
	}
	if (!pic(ctx, "items/crate", 0, 0, .9, T)) {
		ctx.strokeStyle = "#7a5a1a";
		ctx.lineWidth = Math.max(1, s * .03);
		ctx.beginPath();
		ctx.moveTo(-s * .5, -s * .85);
		ctx.lineTo(-s * .35, -s * .35);
		ctx.moveTo(s * .5, -s * .85);
		ctx.lineTo(s * .35, -s * .35);
		ctx.moveTo(0, -s * .95);
		ctx.lineTo(0, -s * .4);
		ctx.stroke();
		ctx.fillStyle = "#fff6e0";
		ctx.strokeStyle = "#b89860";
		ctx.lineWidth = Math.max(1.5, s * .04);
		ctx.beginPath();
		ctx.arc(0, -s * .85, s * .55, Math.PI, 0);
		ctx.quadraticCurveTo(0, -s * .7, -s * .55, -s * .85);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = "#ffd23a";
		ctx.strokeStyle = "#8a5a00";
		ctx.lineWidth = Math.max(2, s * .07);
		rrect(ctx, -s * .42, -s * .42, s * .84, s * .84, s * .1);
		ctx.fill();
		ctx.stroke();
		ctx.strokeStyle = "#c68a00";
		ctx.lineWidth = Math.max(3, s * .13);
		ctx.lineCap = "round";
		ctx.beginPath();
		ctx.moveTo(-s * .26, 0);
		ctx.lineTo(s * .26, 0);
		ctx.moveTo(0, -s * .26);
		ctx.lineTo(0, s * .26);
		ctx.stroke();
		ctx.strokeStyle = "#fff3b0";
		ctx.lineWidth = Math.max(1.5, s * .05);
		ctx.beginPath();
		ctx.moveTo(-s * .26, -s * .03);
		ctx.lineTo(s * .26, -s * .03);
		ctx.moveTo(-s * .03, -s * .26);
		ctx.lineTo(-s * .03, s * .26);
		ctx.stroke();
	}
	if (o.hurt < 4) {
		ctx.globalAlpha = .5 * (1 - o.hurt / 4);
		ctx.fillStyle = "#ffffff";
		rrect(ctx, -s * .42, -s * .42, s * .84, s * .84, s * .1);
		ctx.fill();
	}
	ctx.restore();
}
/** An enemy shot: round, red-orange, with a dark outline. */
function drawEnemyShot(ctx, x, y, T, time, kind) {
	const r = .19 * T * (1 + .06 * Math.sin(time * 14 + x * .1));
	if (kind === "spark") {
		ctx.fillStyle = "#fff27a";
		ctx.strokeStyle = "#5a2a00";
		ctx.lineWidth = Math.max(2, r * .3);
		ctx.beginPath();
		for (let i = 0; i < 8; i++) {
			const a = i / 8 * TAU + time * 9;
			const rr = i % 2 === 0 ? r * 1.15 : r * .55;
			if (i === 0) ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
			else ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
		}
		ctx.closePath();
		ctx.stroke();
		ctx.fill();
		return;
	}
	ctx.fillStyle = kind === "snow" ? "#ffffff" : "#ff5a2a";
	ctx.strokeStyle = "#3a0a10";
	ctx.lineWidth = Math.max(2, r * .38);
	ctx.beginPath();
	ctx.arc(x, y, r, 0, TAU);
	ctx.stroke();
	ctx.fill();
	ctx.fillStyle = "#ffd7a0";
	ctx.beginPath();
	ctx.arc(x - r * .25, y - r * .25, r * .38, 0, TAU);
	ctx.fill();
}
/** Your shot: a long pale-yellow dash along its way (homing sparks are rounder). */
function drawPlayerShot(ctx, x, y, T, vx, vy, kind) {
	const len = Math.sqrt(vx * vx + vy * vy) || 1;
	if (kind === "rocket") {
		const a = Math.atan2(vy, vx) + Math.PI / 2;
		ctx.save();
		ctx.translate(x, y);
		ctx.rotate(a);
		ctx.fillStyle = "#ffb030";
		ctx.beginPath();
		ctx.moveTo(-T * .07, T * .3);
		ctx.lineTo(0, T * (.62 + .12 * Math.sin(x * .7 + y)));
		ctx.lineTo(T * .07, T * .3);
		ctx.closePath();
		ctx.fill();
		ctx.lineJoin = "round";
		ctx.lineWidth = Math.max(1.5, T * .04);
		ctx.strokeStyle = "#3a1020";
		ctx.fillStyle = "#ffffff";
		rrect(ctx, -T * .09, -T * .22, T * .18, T * .52, T * .05);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = "#e04030";
		ctx.beginPath();
		ctx.moveTo(-T * .09, -T * .22);
		ctx.lineTo(0, -T * .42);
		ctx.lineTo(T * .09, -T * .22);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = "#e04030";
		for (const d of [-1, 1]) {
			ctx.beginPath();
			ctx.moveTo(d * T * .09, T * .12);
			ctx.lineTo(d * T * .2, T * .3);
			ctx.lineTo(d * T * .09, T * .28);
			ctx.closePath();
			ctx.fill();
			ctx.stroke();
		}
		ctx.restore();
		return;
	}
	const L = (kind === "homing" ? .3 : kind === "wing" ? .34 : kind === "tail" ? .36 : .5) * T;
	const dx = vx / len * L;
	const dy = vy / len * L;
	ctx.lineCap = "round";
	ctx.strokeStyle = "rgba(255, 226, 120, 0.5)";
	ctx.lineWidth = Math.max(4, T * .2);
	ctx.beginPath();
	ctx.moveTo(x, y);
	ctx.lineTo(x - dx, y - dy);
	ctx.stroke();
	ctx.strokeStyle = "#fff6b8";
	ctx.lineWidth = Math.max(2.5, T * (kind === "homing" ? .17 : .11));
	ctx.beginPath();
	ctx.moveTo(x, y);
	ctx.lineTo(x - dx, y - dy);
	ctx.stroke();
}
/** The Sun laser: a bright beam with a white core, from `y1` (the plane's nose) up to `y0`. */
function drawLaser(ctx, x, yTop, yBottom, w, time) {
	const g = ctx.createLinearGradient(0, yBottom, 0, yTop);
	g.addColorStop(0, "rgba(255, 244, 150, 0.95)");
	g.addColorStop(1, "rgba(255, 180, 60, 0.35)");
	ctx.fillStyle = g;
	const flick = 1 + Math.sin(time * 50) * .08;
	ctx.fillRect(x - w * flick, yTop, w * 2 * flick, yBottom - yTop);
	ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
	ctx.fillRect(x - w * .35, yTop, w * .7, yBottom - yTop);
}
/** The Far Islands bosses' stand-in colours (light, dark). */
var FAR_BOSS_COLOUR = {
	octopus: ["#6ad0d8", "#1d6a80"],
	stormkite: ["#ffe27a", "#6a5ab0"],
	walrus: ["#e0f2ff", "#7a8aa8"],
	drill: ["#e8a060", "#7a3a1a"],
	crane: ["#ffb347", "#6a4a2a"],
	owl: ["#b8a0e8", "#2a1a58"],
	queen: ["#ffe08a", "#8a3ab0"]
};
/** The body of a boss behind its parts. `x, y` is its middle in pixels; `w, h` its size in field units. */
function drawBossBody(ctx, kind, x, y, T, w, h, time, flash) {
	if (FAR_BOSS_COLOUR[kind]) {
		if (pic(ctx, `enemies/${kind}`, x, y, w, T)) return;
		ctx.save();
		ctx.translate(x, y);
		drawFarBoss(ctx, kind, w * T, h * T, time, flash, T);
		ctx.restore();
		return;
	}
	drawHomeBossBody(ctx, kind, x, y, T, w, h, time, flash);
}
/** The owl's eyes in the dark (its warning before a swoop) and the column it will swoop down. */
function drawOwlEyes(ctx, x, y, T, bottom, time) {
	ctx.save();
	ctx.fillStyle = `rgba(255, 220, 80, ${.12 + .08 * Math.sin(time * 10)})`;
	ctx.fillRect(x - T * 2.9, y, T * 5.8, bottom - y);
	for (const d of [-1, 1]) {
		ctx.fillStyle = "#ffe24a";
		ctx.strokeStyle = "#2a1550";
		ctx.lineWidth = Math.max(2, T * .06);
		ctx.beginPath();
		ctx.arc(x + d * T * .6, y, T * .34, 0, TAU);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = "#1b2b5a";
		ctx.beginPath();
		ctx.arc(x + d * T * .6, y + T * .06, T * .14, 0, TAU);
		ctx.fill();
	}
	ctx.restore();
}
function drawHomeBossBody(ctx, kind, x, y, T, w, h, time, flash) {
	if (pic(ctx, `enemies/${kind}`, x, y, w, T)) return;
	const W = w * T;
	const H = h * T;
	ctx.save();
	ctx.translate(x, y);
	ctx.lineJoin = "round";
	ctx.lineWidth = Math.max(3, T * .1);
	ctx.strokeStyle = OUTLINE;
	const body = flash ? "#ffffff" : null;
	if (kind === "crab") {
		ctx.strokeStyle = OUTLINE;
		for (const d of [-1, 1]) for (let i = 0; i < 3; i++) {
			const wob = Math.sin(time * 5 + i * 1.7 + d) * .12 * T;
			ctx.fillStyle = "#7d3a9e";
			ctx.beginPath();
			ctx.moveTo(d * W * .2, (i - 1) * H * .18);
			ctx.lineTo(d * W * .42, (i - 1) * H * .3 + wob);
			ctx.lineTo(d * W * .38, (i - 1) * H * .3 + wob + H * .1);
			ctx.lineTo(d * W * .18, (i - 1) * H * .18 + H * .12);
			ctx.closePath();
			ctx.fill();
			ctx.stroke();
		}
		const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
		g.addColorStop(0, "#b565e8");
		g.addColorStop(1, "#5a2490");
		ctx.fillStyle = body ?? g;
		ellipse(ctx, 0, 0, W * .34, H * .42);
		ctx.fill();
		ctx.stroke();
		visorStrip(ctx, 0, H * .22, W * .3, H * .15, time);
		ctx.fillStyle = "rgba(255,255,255,0.35)";
		for (let i = -2; i <= 2; i++) {
			ctx.beginPath();
			ctx.arc(i * W * .07, -H * .3 + Math.abs(i) * H * .03, T * .06, 0, TAU);
			ctx.fill();
		}
	} else if (kind === "moa") {
		ctx.fillStyle = body ?? "#8a4cc8";
		for (let i = -2; i <= 2; i++) {
			ctx.beginPath();
			ctx.moveTo(i * W * .05, -H * .3);
			ctx.lineTo(i * W * .1, -H * .58 + Math.abs(i) * H * .05);
			ctx.lineTo(i * W * .05 + W * .04, -H * .3);
			ctx.fill();
			ctx.stroke();
		}
		for (const d of [-1, 1]) {
			ctx.fillStyle = "#6a3aa0";
			ctx.beginPath();
			ctx.moveTo(d * W * .12, H * .1);
			ctx.lineTo(d * W * .2, H * .44);
			ctx.lineTo(d * W * .12, H * .5);
			ctx.lineTo(d * W * .06, H * .1);
			ctx.closePath();
			ctx.fill();
			ctx.stroke();
		}
		const g = ctx.createRadialGradient(-W * .05, -H * .1, W * .04, 0, 0, W * .3);
		g.addColorStop(0, "#c58cf2");
		g.addColorStop(1, "#5a2490");
		ctx.fillStyle = body ?? g;
		ellipse(ctx, 0, -H * .02, W * .26, H * .36);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = body ?? "#9a5cd8";
		ellipse(ctx, 0, H * .3, W * .1, H * .16);
		ctx.fill();
		ctx.stroke();
		visorStrip(ctx, 0, H * .3, W * .15, H * .09, time);
		ctx.fillStyle = "#ffb347";
		ctx.beginPath();
		ctx.moveTo(-W * .04, H * .42);
		ctx.lineTo(0, H * .58);
		ctx.lineTo(W * .04, H * .42);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
	} else {
		ctx.fillStyle = body ?? "#4a2a78";
		ctx.beginPath();
		ctx.moveTo(-W * .46, -H * .1);
		ctx.lineTo(-W * .3, -H * .42);
		ctx.lineTo(W * .3, -H * .42);
		ctx.lineTo(W * .46, -H * .1);
		ctx.lineTo(W * .34, H * .4);
		ctx.lineTo(-W * .34, H * .4);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = body ?? "#ffd23a";
		for (let i = -3; i <= 3; i++) {
			ctx.beginPath();
			ctx.moveTo(i * W * .08 - W * .035, -H * .42);
			ctx.lineTo(i * W * .08, -H * .58 - (i % 2 === 0 ? H * .06 : 0));
			ctx.lineTo(i * W * .08 + W * .035, -H * .42);
			ctx.closePath();
			ctx.fill();
			ctx.stroke();
		}
		const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
		g.addColorStop(0, "#7a4cc0");
		g.addColorStop(1, "#3a1c68");
		ctx.fillStyle = body ?? g;
		ctx.beginPath();
		ctx.moveTo(-W * .38, -H * .05);
		ctx.lineTo(-W * .24, -H * .34);
		ctx.lineTo(W * .24, -H * .34);
		ctx.lineTo(W * .38, -H * .05);
		ctx.lineTo(W * .26, H * .32);
		ctx.lineTo(-W * .26, H * .32);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
		visorStrip(ctx, 0, H * .2, W * .34, H * .1, time);
	}
	ctx.restore();
}
function visorStrip(ctx, x, y, w, h, time) {
	visor(ctx, x, y, w, h, time);
}
/** A boss part: a gun pod, claw, leg, wing or the glowing core. Shielded (not yet its turn) parts sit under a pale bubble. */
function drawBossPart(ctx, p, x, y, T, aim, time) {
	const r = p.r * T;
	ctx.save();
	ctx.translate(x, y);
	ctx.lineJoin = "round";
	ctx.strokeStyle = OUTLINE;
	ctx.lineWidth = Math.max(2.5, r * .1);
	if (!p.alive) {
		ctx.fillStyle = "#2a2038";
		ctx.beginPath();
		ctx.arc(0, 0, r * .7, 0, TAU);
		ctx.fill();
		ctx.fillStyle = "rgba(60, 50, 80, 0.5)";
		ctx.beginPath();
		ctx.arc(Math.sin(time * 3 + x) * r * .2, -(time * 40 % (r * 1.2)), r * .3, 0, TAU);
		ctx.fill();
		ctx.restore();
		return;
	}
	const farPart = p.boss ? drawFarPart(ctx, p.boss, p.id, r, p.exposed, aim, time) : false;
	const core = p.id === "core";
	if (farPart) {} else if (core) {
		const pulse = .85 + .15 * Math.sin(time * 6);
		const g = ctx.createRadialGradient(0, 0, r * .1, 0, 0, r * 1.2);
		g.addColorStop(0, "#ffffff");
		g.addColorStop(.35, p.exposed ? "#ffd23a" : "#9a8cc8");
		g.addColorStop(1, p.exposed ? "rgba(255, 90, 60, 0.9)" : "#4a3a78");
		ctx.fillStyle = g;
		ctx.beginPath();
		ctx.arc(0, 0, r * pulse, 0, TAU);
		ctx.fill();
		ctx.stroke();
		if (!p.exposed) {
			ctx.fillStyle = "#6a5a98";
			for (let i = 0; i < 4; i++) {
				ctx.beginPath();
				ctx.moveTo(0, 0);
				ctx.arc(0, 0, r * .98, i / 4 * TAU + .15, (i + 1) / 4 * TAU - .15);
				ctx.closePath();
				ctx.fill();
				ctx.stroke();
			}
		}
	} else {
		const wing = p.id.startsWith("wing");
		ctx.fillStyle = p.id.startsWith("leg") ? "#8a5ac0" : wing ? "#b78af0" : "#c45a4a";
		if (wing) {
			ctx.beginPath();
			ctx.ellipse(0, 0, r * 1.2, r * .8, 0, 0, TAU);
		} else {
			ctx.beginPath();
			ctx.arc(0, 0, r, 0, TAU);
		}
		ctx.fill();
		ctx.stroke();
		ctx.save();
		ctx.rotate(aim);
		ctx.fillStyle = "#3a2a60";
		rrect(ctx, 0, -r * .18, r * 1.1, r * .36, r * .1);
		ctx.fill();
		ctx.stroke();
		ctx.restore();
		ctx.fillStyle = "#a8e6ff";
		ctx.beginPath();
		ctx.arc(0, 0, r * .3, 0, TAU);
		ctx.fill();
		ctx.stroke();
	}
	if (!p.exposed) {
		ctx.fillStyle = "rgba(190, 235, 255, 0.28)";
		ctx.strokeStyle = "rgba(220, 245, 255, 0.85)";
		ctx.lineWidth = Math.max(2, r * .07);
		ctx.setLineDash([r * .3, r * .2]);
		ctx.beginPath();
		ctx.arc(0, 0, r * 1.15, 0, TAU);
		ctx.fill();
		ctx.stroke();
	} else {
		ctx.strokeStyle = `rgba(255, 255, 255, ${.5 + .3 * Math.sin(time * 8)})`;
		ctx.lineWidth = Math.max(2, r * .07);
		ctx.beginPath();
		ctx.arc(0, 0, r * 1.12, -Math.PI / 2, -Math.PI / 2 + TAU * (p.hp / p.maxHp));
		ctx.stroke();
	}
	if (p.hurt < 4) {
		ctx.globalAlpha = .5 * (1 - p.hurt / 4);
		ctx.fillStyle = "#ffffff";
		ctx.beginPath();
		ctx.arc(0, 0, r * 1.05, 0, TAU);
		ctx.fill();
	}
	ctx.restore();
}
/** The bouncing arrow above a crate that is waiting to be shot. */
function drawArrow(ctx, x, y, T, time) {
	const bob = Math.sin(time * 6) * T * .12;
	ctx.save();
	ctx.translate(x, y - T * 1.05 + bob);
	ctx.fillStyle = "#ffd23a";
	ctx.strokeStyle = "#8a5a00";
	ctx.lineWidth = Math.max(2, T * .06);
	ctx.lineJoin = "round";
	ctx.beginPath();
	ctx.moveTo(-T * .2, -T * .25);
	ctx.lineTo(T * .2, -T * .25);
	ctx.lineTo(T * .2, 0);
	ctx.lineTo(T * .38, 0);
	ctx.lineTo(0, T * .4);
	ctx.lineTo(-T * .38, 0);
	ctx.lineTo(-T * .2, 0);
	ctx.closePath();
	ctx.fill();
	ctx.stroke();
	ctx.restore();
}
//#endregion
//#region shared/falcon/engine.ts
/**
* Falcon Flight's rules (docs/plans/falcon/CONTRACT.md "Engine"). One step is 1/60 s. The input each step is one number
* (`qx | qy << 8 | bomb << 16 | touching << 17`: the plane's target point ×8, the bomb button, and whether there is a
* target at all); a flight is the list of masks, sent as changes (`encodeInputs`). The browser plays it live and the server
* replays the same list (`replayFlight`) with its own crate marks, so both always agree. Pure: no Math.random, no Date, no
* Math.sin; the same course, loadout, inputs and crate marks always give the same state.
*
* Exports (the screens, the bot and the server use these; keep them stable):
*   newFlight(course, loadout, opts?) -> FlightState        opts = { firstFlight?, maths? }
*   stepFlight(course, s, mask, ctx?) -> FlightEvent[]      one step; ctx = { crateRight?, firstFlight?, maths? }
*   resolveCrate(course, s, right) -> FlightEvent[]         applies the pending crate's prize (or the consolation stars)
*   replayFlight(course, loadout, masks, crateRight, opts?) -> Replay { valid, state, steps }
*   medalFor(s, course) -> Medal | null, popRate(s), shieldFraction(s)
*   encodeInputs(masks) -> string, decodeInputs(text) -> number[] | null, makeMask(x, y, bomb, touching), maskTarget(mask)
*   stateKey(s)   a short text of the state (determinism checks)
*   drawing helpers: scrollOf, groundY, gunLevel, bombsLeft, bossParts, bossBox, wingPositions, laserBeam, planeSafe,
*                    bombFlash, partOpen, surfaceMode, foeOpen, beamX, craneBall
*
* The Far Islands (docs/plans/falcon-areas/PLAN.md): new robots (see config.ts EnemyKind), robots from below (they wait
* BELOW_WARN steps under the bottom edge, `foe.wait`, then fly up), hazards in `state.hazards` (each shows its warning while
* `warn` > 0 and only then acts), and boss moves (BossDef.move; BossState.move/moveT/hidden, the crane's ball in ex/ey).
*
* Coordinates: the field is FIELD_W × FIELD_H, y grows down. Foes, enemy shots and your bullets are in screen coordinates
* (`x`, `y` = their middle). A ground thing (tank, boat, turret) is created when the scroll reaches its worldY and is then
* moved down with the scroll, so its screen y is `scroll - worldY` (plus any rolling of its own); the painted ground is drawn
* from `scrollOf(s)`. The scroll stops when a boss arrives.
*
* Crates: when a crate opens (its hp reaches 0) the step emits a `crate` event. If `ctx.crateRight[index]` is known (or maths
* is off) the prize is applied that same step. If not, the crate is left pending in `state.pendingCrate` and
* **stepFlight does nothing and returns [] until `resolveCrate` is called** (the browser pauses, asks the question, then
* resolves). `replayFlight` resolves every crate right away from the server's marks (`crateRight[index] ?? true`).
*
* Modes (modes.ts): a Boss Rush course (`course.mode === 'rush'`) brings `course.rush`'s bosses one after another (`rushDown`
* beaten so far, a supply crate dropped after each but the last); an Endless Skies course has a maths checkpoint every
* `course.checkpointEvery` steps, which waits for its answer exactly like a crate (`pendingCrate.prize === 'gate'`, the same
* slots in the same opening order) and is resolved the same way.
*
* Events (type, x, y, and): 'shot' (an enemy volley; kind = pattern, amount = shots), 'hit' (your bullet hit; kind = what),
* 'pop' (kind), 'star' (amount), 'crate' (index, prize, right, pending), 'bomb', 'plane-hit' (amount = shield lost, kind =
* 'shot' | 'ram'), 'boss-in' (kind, name), 'boss-part' (kind, name = part id), 'boss-phase' (amount = new phase), 'boss-down',
* 'burst' (a mine or the Sand Drill coming up), 'launch' (a carrier's drone), 'flyoff', 'clear', 'limp', 'heal' (a fix-it drone
* mended a robot), 'alarm' (a searchlight saw the plane), 'zap' (lightning strikes), 'surface' (a sub or burrower starts coming up).
*/
/** One step's input from a target point (field units). `touching` false: no target, keep still. */
function makeMask(x, y, bomb = false, touching = true) {
	return Math.max(0, Math.min(72, Math.round(x * 8))) | Math.max(0, Math.min(128, Math.round(y * 8))) << 8 | (bomb ? BOMB_BIT : 0) | (touching ? TOUCH_BIT : 0);
}
var maskTarget = (mask) => ({
	x: (mask & 255) / 8,
	y: (mask >> 8 & 255) / 8,
	bomb: (mask & BOMB_BIT) !== 0,
	touching: (mask & TOUCH_BIT) !== 0
});
/** Inputs as changes: `step:mask` pairs in base 36, comma separated, ending `length:-`. */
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
var gunLevel = (s) => Math.min(5, s.loadout.guns + s.gunBoost);
var bombsLeft = (s) => s.bombs;
var planeSafe = (s) => s.step < s.safeUntil;
/** 1 → 0 over the bomb's white flash. */
var bombFlash = (s) => s.bombFlash / 18;
var shieldFraction = (s) => Math.max(0, s.shield) / s.maxShield;
/** Wingmates' places. */
function wingPositions(s) {
	const out = [];
	for (let i = 0; i < s.loadout.wingmates; i++) {
		const side = i === 0 ? -1 : 1;
		out.push({
			x: Math.max(.3, Math.min(8.7, s.x + side * WING_OFFSET)),
			y: s.y + .45
		});
	}
	return out;
}
/** The Sun laser beam now (null: none fitted or the flight is over). */
function laserBeam(s) {
	if (s.loadout.special !== "laser" || s.loadout.specialLevel < 1 || s.outcome !== "flying" || s.flyoff > 0) return null;
	const length = SPECIALS.laser.length[s.loadout.specialLevel - 1];
	return {
		x: s.x,
		y0: Math.max(0, s.y - .4 - length),
		y1: s.y - .4,
		w: SPECIALS.laser.width
	};
}
var triangle = (age, period) => {
	const ph = age % period / period;
	return ph < .5 ? ph * 4 - 1 : 3 - ph * 4;
};
/** The boss's parts as they are now: middle, radius, hp, alive, and whether bullets can hurt it (its phase is on). */
function bossParts(s) {
	const b = s.boss;
	if (!b) return [];
	const def = BOSSES[b.kind];
	return def.parts.map((p, i) => ({
		id: p.id,
		x: b.x + p.dx,
		y: b.y + p.dy,
		r: p.r,
		hp: b.parts[i].hp,
		maxHp: p.hp,
		alive: b.parts[i].alive,
		exposed: partOpen(b, def, i),
		hurt: b.parts[i].hurt,
		phase: p.phase
	}));
}
/** Can your shots hurt this boss part now (alive, its phase, not hidden, and for the octopus the arm that is up)? */
function partOpen(b, def, i) {
	const p = def.parts[i];
	if (!b.parts[i].alive || p.phase !== b.phase || b.hidden) return false;
	if (def.move === "arms") {
		for (let j = 0; j < i; j++) if (def.parts[j].phase === b.phase && b.parts[j].alive) return false;
	}
	return true;
}
/** A sub's or burrower's place in its cycle: 0 under, 1 coming up (the warning), 2 up (can be hit). Other robots: always 2. */
function surfaceMode(f) {
	if (f.kind !== "sub" && f.kind !== "burrower") return 2;
	const c = SURFACE[f.kind];
	const ph = f.age % (c.hidden + c.warn + c.up);
	return ph < c.hidden ? 0 : ph < c.hidden + c.warn ? 1 : 2;
}
/** Can your shots hurt this robot now? */
var foeOpen = (f) => f.wait === 0 && surfaceMode(f) === 2;
/** The searchlight beam's middle now. */
function beamX(h) {
	const c = HAZARDS.searchlight;
	return h.x + c.sway * triangle(Math.max(0, h.n) + c.period / 4, c.period);
}
/** The crane's wrecking ball (null: no crane, or beaten), and whether it is resting (glowing before its next swing). */
function craneBall(s) {
	const b = s.boss;
	if (!b || b.kind !== "crane" || b.beaten) return null;
	const ph = b.arrived ? b.age % (CRANE.rest + CRANE.swings * CRANE.period) : 0;
	return {
		x: b.ex,
		y: b.ey,
		r: CRANE.r,
		resting: ph < CRANE.rest
	};
}
var bossBox = (s) => s.boss ? {
	x: s.boss.x,
	y: s.boss.y,
	w: BOSSES[s.boss.kind].w,
	h: BOSSES[s.boss.kind].h,
	name: BOSSES[s.boss.kind].name,
	phase: s.boss.phase,
	phases: BOSSES[s.boss.kind].phases
} : null;
function newFlight(_course, loadout, opts = {}) {
	const maxShield = shieldMax(loadout.shield);
	return {
		step: 0,
		outcome: "flying",
		loadout: {
			...loadout,
			magnet: loadout.magnet ?? 0,
			tail: loadout.tail ?? 0,
			paint: loadout.paint ?? null
		},
		firstFlight: opts.firstFlight === true,
		maths: opts.maths !== false,
		scroll: 0,
		scrolling: true,
		x: PLANE_START.x,
		y: PLANE_START.y,
		shield: maxShield,
		maxShield,
		safeUntil: 0,
		bombs: loadout.bombs,
		crateBombs: 0,
		stockUsed: 0,
		bombsUsed: 0,
		bombFlash: 0,
		gunBoost: 0,
		foes: [],
		shots: [],
		bullets: [],
		boss: null,
		hazards: [],
		drops: [],
		spawnIdx: 0,
		groundIdx: 0,
		hazardIdx: 0,
		nextId: 1,
		gunCd: 1,
		specialCd: 20,
		wingCd: 10,
		tailCd: 8,
		prevBomb: false,
		popped: 0,
		poppable: 0,
		starsGot: 0,
		hits: 0,
		crates: [],
		cratesOpened: 0,
		pendingCrate: null,
		flyoff: 0,
		rushDown: 0,
		rushNext: _course.mode === "rush" ? RUSH.first : 0,
		rushLeave: 0,
		gates: 0,
		bonusStars: 0
	};
}
/** A unit vector from (x, y) toward the plane (straight down if they are on the same spot). */
function aimAt(s, x, y) {
	const dx = s.x - x;
	const dy = s.y - y;
	const len = Math.sqrt(dx * dx + dy * dy);
	return len < 1e-6 ? [0, 1] : [dx / len, dy / len];
}
var rot = (v, c, sn) => [v[0] * c - v[1] * sn, v[0] * sn + v[1] * c];
function fireShots(course, s, ev, x, y, pattern, speed, spin) {
	const sp = speed * course.shotScale * (course.mode === "endless" ? 1 + ENDLESS.faster * Math.min(9, Math.floor(s.step / 3600)) : 1);
	const add = (dx, dy, ox = 0) => s.shots.push({
		x: x + ox,
		y,
		vx: dx * sp,
		vy: dy * sp
	});
	const a = aimAt(s, x, y);
	let n = 1;
	if (pattern === "aim") add(a[0], a[1]);
	else if (pattern === "fan3" || pattern === "fan5") {
		const left = rot(a, ROT.a18.c, ROT.a18.s);
		const right = rot(a, ROT.a18.c, -ROT.a18.s);
		add(a[0], a[1]);
		add(left[0], left[1]);
		add(right[0], right[1]);
		n = 3;
		if (pattern === "fan5") {
			const l2 = rot(a, ROT.a36.c, ROT.a36.s);
			const r2 = rot(a, ROT.a36.c, -ROT.a36.s);
			add(l2[0], l2[1]);
			add(r2[0], r2[1]);
			n = 5;
		}
	} else if (pattern === "ring8") {
		for (let k = 0; k < 8; k++) {
			const d = DIRS[(k * 8 + spin % 2 * 4) % 64];
			add(d[0], d[1]);
		}
		n = 8;
	} else if (pattern === "spray5") {
		for (const k of [
			-6,
			-3,
			0,
			3,
			6
		]) {
			const d = DIRS[(k + 64) % 64];
			add(d[0], d[1]);
		}
		n = 5;
	} else if (pattern === "spiral") {
		for (let k = 0; k < 3; k++) {
			const d = DIRS[(k * 21 + spin * 5) % 64];
			add(d[0], d[1]);
		}
		n = 3;
	} else {
		add(0, 1, -.8);
		add(0, 1);
		add(0, 1, .8);
		n = 3;
	}
	ev.push({
		type: "shot",
		x,
		y,
		kind: pattern,
		amount: n
	});
}
/** The plane takes damage (not while safe). Returns true when it did. */
function hurtPlane(course, s, ev, base, kind) {
	if (s.step < s.safeUntil || s.flyoff > 0) return false;
	const dmg = Math.max(1, Math.round(base * course.damageScale));
	const floor = s.firstFlight ? Math.min(s.shield, 30) : 0;
	const lost = s.shield - Math.max(floor, s.shield - dmg);
	s.shield -= lost;
	s.safeUntil = s.step + 75;
	s.hits++;
	ev.push({
		type: "plane-hit",
		x: s.x,
		y: s.y,
		amount: lost,
		kind
	});
	if (s.shield <= 0) {
		s.shield = 0;
		s.outcome = "limped";
		ev.push({
			type: "limp",
			x: s.x,
			y: s.y
		});
	}
	return true;
}
/** A foe falls: stars, the pop, a mine's ring. `ram` pops don't need your guns. */
function popFoe(course, s, ev, f) {
	const def = ENEMIES[f.kind];
	s.popped++;
	s.starsGot += def.stars;
	ev.push({
		type: "pop",
		x: f.x,
		y: f.y,
		kind: f.kind
	});
	if (def.stars > 0) ev.push({
		type: "star",
		x: f.x,
		y: f.y,
		amount: def.stars
	});
	if ((s.loadout.magnet ?? 0) > 0 && def.stars > 0) {
		const n = 1 + Math.floor(def.stars / MAGNET.per);
		for (let k = 0; k < n; k++) s.drops.push({
			x: f.x + (k - (n - 1) / 2) * .35,
			y: f.y
		});
		if (s.drops.length > MAGNET.cap) s.drops.splice(0, s.drops.length - MAGNET.cap);
	}
	if (f.kind === "mine") burstMine(course, s, ev, f);
}
function burstMine(course, s, ev, f) {
	fireShots(course, s, ev, f.x, f.y, "ring8", ENEMIES.mine.shotSpeed, 0);
	ev.push({
		type: "burst",
		x: f.x,
		y: f.y
	});
}
function makeFoe(s, kind, x, y) {
	const def = ENEMIES[kind];
	return {
		id: s.nextId++,
		kind,
		x,
		y,
		vx: 0,
		vy: def.speed,
		hp: def.hp,
		maxHp: def.hp,
		age: 0,
		fire: Math.floor(def.fireEvery * .7),
		mode: kind === "zig" || kind === "kite" ? x < 9 / 2 ? 1 : -1 : 0,
		hold: 0,
		launched: 0,
		hurt: 99,
		wait: 0,
		shielded: false
	};
}
function spawn(s, sp) {
	const f = makeFoe(s, sp.kind, sp.x, SPAWN_Y);
	f.vx = sp.vx;
	if (sp.kind === "diver") {
		const dx = s.x - f.x;
		const dy = s.y - f.y;
		const len = Math.sqrt(dx * dx + dy * dy) || 1;
		f.vx = dx / len * ENEMIES.diver.speed;
		f.vy = dy / len * ENEMIES.diver.speed;
	}
	if (sp.kind === "zig" || sp.kind === "kite") f.vx = 0;
	if (sp.below) {
		f.y = BELOW_Y;
		f.vy = -ENEMIES[sp.kind].speed;
		f.wait = 60;
	}
	if (sp.prize) f.prize = sp.prize;
	if (sp.kind !== "crate") s.poppable++;
	s.foes.push(f);
}
function stepFlight(course, s, mask, ctx = {}) {
	if (s.outcome !== "flying" || s.pendingCrate) return [];
	const ev = [];
	s.step++;
	const t = s.step;
	const target = maskTarget(mask);
	if (s.flyoff > 0) s.y -= 9 * DT;
	else if (target.touching) {
		const tx = Math.max(PLANE_MARGIN_X, Math.min(9 - PLANE_MARGIN_X, target.x));
		const ty = Math.max(PLANE_MARGIN_TOP, Math.min(16 - PLANE_MARGIN_BOTTOM, target.y));
		const dx = tx - s.x;
		const dy = ty - s.y;
		const len = Math.sqrt(dx * dx + dy * dy);
		const reach = 9 * DT;
		if (len <= reach) {
			s.x = tx;
			s.y = ty;
		} else {
			s.x += dx / len * reach;
			s.y += dy / len * reach;
		}
	}
	if (target.bomb && !s.prevBomb && s.bombs > 0 && s.flyoff === 0) useBomb(s, ev);
	s.prevBomb = target.bomb;
	if (s.bombFlash > 0) s.bombFlash--;
	const scrollDy = s.scrolling ? SCROLL_SPEED * DT : 0;
	s.scroll += scrollDy;
	while (s.spawnIdx < course.spawns.length && course.spawns[s.spawnIdx].step <= t) spawn(s, course.spawns[s.spawnIdx++]);
	while (s.groundIdx < course.ground.length && s.scroll - course.ground[s.groundIdx].worldY >= -.9) {
		const g = course.ground[s.groundIdx++];
		const f = makeFoe(s, g.kind, g.x, s.scroll - g.worldY);
		f.vx = ENEMIES[g.kind].speed * (g.kind === "turret" ? 0 : g.x < 9 / 2 ? 1 : -1);
		f.vy = 0;
		s.poppable++;
		s.foes.push(f);
	}
	if (course.mode === "rush") {
		if (!s.boss && s.rushDown < course.rush.length && t >= s.rushNext) bringBoss(s, ev, course.rush[s.rushDown]);
	} else if (course.bossStep !== null && !s.boss && t >= course.bossStep && course.def.boss) bringBoss(s, ev, course.def.boss.kind);
	while (s.hazardIdx < course.hazards.length && course.hazards[s.hazardIdx].step <= t) {
		const h = course.hazards[s.hazardIdx++];
		addHazard(s, h.kind, h.x, h.y, h.dir);
	}
	const quiet = t < course.quietSteps || s.flyoff > 0;
	updateFoes(course, s, ev, scrollDy, quiet);
	if (s.boss) updateBoss(course, s, ev, quiet);
	if (s.hazards.length > 0) updateHazards(course, s, ev, scrollDy, quiet);
	let k = 0;
	for (let i = 0; i < s.shots.length; i++) {
		const sh = s.shots[i];
		sh.x += sh.vx * DT;
		sh.y += sh.vy * DT;
		if (sh.life !== void 0 && --sh.life <= 0) continue;
		if (sh.x > -1 && sh.x < 10 && sh.y > -1 && sh.y < 17) s.shots[k++] = sh;
	}
	s.shots.length = k;
	if (s.flyoff === 0) playerFire(s);
	moveBullets(s);
	bulletHits(s, ev);
	if (s.flyoff === 0) laserTick(s, ev);
	finishFoes(course, s, ev, ctx);
	if (s.boss) checkBoss(s, ev);
	if (s.flyoff === 0) planeHits(course, s, ev);
	if (s.drops.length > 0) updateDrops(s, ev);
	tidy(s);
	if (course.mode === "rush") rushTick(course, s, t);
	if (course.checkpointEvery > 0) checkpoint(course, s, ev, ctx, t);
	if (s.outcome === "flying") {
		if (s.flyoff > 0) {
			s.flyoff++;
			if (s.flyoff > 120) {
				s.outcome = "cleared";
				ev.push({
					type: "clear",
					x: s.x,
					y: s.y
				});
			}
		} else if (course.mode === "rush" ? s.rushDown >= course.rush.length : course.bossStep === null ? t >= course.lengthSteps : s.boss !== null && s.boss.beaten) {
			s.flyoff = 1;
			s.shots.length = 0;
			ev.push({
				type: "flyoff",
				x: s.x,
				y: s.y
			});
		} else if (t >= course.maxSteps) {
			s.outcome = "limped";
			ev.push({
				type: "limp",
				x: s.x,
				y: s.y
			});
		}
	}
	return ev;
}
function bringBoss(s, ev, kind) {
	const def = BOSSES[kind];
	s.boss = {
		kind,
		x: 9 / 2,
		y: BOSS_START_Y,
		age: 0,
		arrived: false,
		phase: 1,
		beaten: false,
		parts: def.parts.map((p) => ({
			id: p.id,
			hp: p.hp,
			maxHp: p.hp,
			alive: true,
			fire: p.offset,
			fired: 0,
			hurt: 99
		})),
		move: 0,
		moveT: 0,
		hidden: false,
		tx: 9 / 2,
		k: 0,
		sw: .25,
		ex: 9 / 2,
		ey: BOSS_START_Y + CRANE.drop + CRANE.length,
		evx: 0,
		evy: 0
	};
	s.scrolling = false;
	ev.push({
		type: "boss-in",
		x: 9 / 2,
		y: 0,
		kind,
		name: def.name
	});
}
/**
* Boss Rush: a beaten boss counts at once, stays RUSH.leave steps (its fall), then goes; the supply crate drops (when the run has
* crate questions) and the next boss comes RUSH.gap steps later. The last one beaten starts the fly-off (stepFlight).
*/
function rushTick(course, s, t) {
	const b = s.boss;
	if (!b || !b.beaten) return;
	if (s.rushLeave === 0) {
		s.rushDown++;
		s.rushLeave = t + RUSH.leave;
		return;
	}
	if (t < s.rushLeave || s.rushDown >= course.rush.length) return;
	s.boss = null;
	s.rushLeave = 0;
	s.scrolling = true;
	s.rushNext = t + RUSH.gap;
	if (course.crateCount > 0 && s.rushDown <= course.crateCount) {
		const f = makeFoe(s, "crate", RUSH.crateX, SPAWN_Y);
		f.prize = RUSH.prizes[(s.rushDown - 1) % RUSH.prizes.length];
		s.foes.push(f);
	}
}
/**
* Endless Skies: every `checkpointEvery` steps a maths checkpoint waits for its answer exactly like a crate (the same slots, in
* the same opening order). The enemy shots are cleared and the plane is safe for a moment, so the pause never costs shield.
*/
function checkpoint(course, s, ev, ctx, t) {
	if (s.outcome !== "flying" || s.flyoff > 0 || s.pendingCrate || t >= course.lengthSteps || s.gates >= Math.floor(t / course.checkpointEvery)) return;
	s.gates++;
	s.shots.length = 0;
	s.safeUntil = Math.max(s.safeUntil, t + ENDLESS.safe);
	const index = s.cratesOpened++;
	s.pendingCrate = {
		index,
		prize: "gate"
	};
	const known = ctx.maths ?? s.maths ? ctx.crateRight?.[index] : true;
	if (known === void 0) ev.push({
		type: "crate",
		x: s.x,
		y: s.y - 2,
		index,
		prize: "gate",
		pending: true
	});
	else ev.push(...resolveCrate(course, s, known));
}
function useBomb(s, ev) {
	if (s.crateBombs > 0) s.crateBombs--;
	else s.stockUsed++;
	s.bombs--;
	s.bombsUsed++;
	s.bombFlash = 18;
	s.shots.length = 0;
	for (const f of s.foes) if (f.y > -.5 && f.y < 16 && foeOpen(f) && !f.shielded) hitFoe(f, 10);
	const b = s.boss;
	if (b && b.arrived) {
		const def = BOSSES[b.kind];
		def.parts.forEach((_p, i) => {
			if (partOpen(b, def, i)) hurtPart(b, i, 10);
		});
	}
	ev.push({
		type: "bomb",
		x: s.x,
		y: s.y
	});
}
function hitFoe(f, dmg) {
	f.hp -= dmg;
	f.hurt = 0;
}
function hurtPart(b, i, dmg) {
	b.parts[i].hp -= dmg;
	b.parts[i].hurt = 0;
}
var HOVER = {
	shooter: SHOOTER,
	carrier: CARRIER,
	fixer: FIXER,
	shieldbot: SHIELDBOT
};
function updateFoes(course, s, ev, scrollDy, quiet) {
	let menders = false;
	let shielders = false;
	for (let i = 0; i < s.foes.length; i++) {
		const f = s.foes[i];
		const def = ENEMIES[f.kind];
		f.age++;
		if (f.hurt < 99) f.hurt++;
		if (f.wait > 0) {
			f.wait--;
			continue;
		}
		if (f.kind === "fixer" && f.hp > 0) menders = true;
		if (f.kind === "shieldbot" && f.hp > 0) shielders = true;
		const hover = HOVER[f.kind];
		switch (f.kind) {
			case "zig":
			case "kite": {
				const half = f.kind === "zig" ? 55 : KITE.half;
				if (f.age % half === 0 || f.x < .6 || f.x > 8.4) f.mode = f.x < .6 ? 1 : f.x > 8.4 ? -1 : -f.mode;
				f.vx = f.mode * (f.kind === "zig" ? ZIG_VX : KITE.vx);
				f.x += f.vx * DT;
				f.y += f.vy * DT;
				if (f.kind === "kite" && !quiet && f.hp > 0 && f.age % KITE.every === 0 && f.y > .2 && f.y < 15.8) s.shots.push({
					x: f.x,
					y: f.y,
					vx: 0,
					vy: KITE.drift,
					life: KITE.life,
					kind: "spark"
				});
				break;
			}
			case "shooter":
			case "carrier":
			case "fixer":
			case "shieldbot": {
				const h = hover;
				if (f.mode === 0) {
					f.y += def.speed * DT;
					if (f.y >= h.stopY) {
						f.mode = 1;
						f.hold = h.hold;
					}
				} else if (f.mode === 1) {
					if (--f.hold <= 0) f.mode = 2;
					if (f.kind === "carrier" && f.launched < CARRIER.launches && f.age % CARRIER.every === 0) {
						const d = makeFoe(s, "drone", f.x, f.y + .8);
						s.poppable++;
						s.foes.push(d);
						f.launched++;
						ev.push({
							type: "launch",
							x: f.x,
							y: f.y
						});
					}
				} else f.y += def.speed * DT;
				f.x += f.vx * DT;
				break;
			}
			case "tank":
			case "boat":
			case "skater":
				f.y += scrollDy;
				f.x += f.vx * DT;
				if (f.x < 1 || f.x > 8) f.vx = -f.vx;
				break;
			case "turret":
				f.y += scrollDy;
				break;
			case "sub":
			case "burrower": {
				f.y += scrollDy;
				const c = SURFACE[f.kind];
				const ph = f.age % (c.hidden + c.warn + c.up);
				if (ph === c.hidden) ev.push({
					type: "surface",
					x: f.x,
					y: f.y,
					kind: f.kind
				});
				if (ph === c.hidden + c.warn + c.fireAt && !quiet && f.hp > 0 && f.y > GROUND_FIRE_Y.min && f.y < GROUND_FIRE_Y.max) fireShots(course, s, ev, f.x, f.y, def.pattern, def.shotSpeed, f.id);
				break;
			}
			case "mine":
				f.x += f.vx * DT;
				f.y += def.speed * DT;
				if (f.age >= 420 && f.y > .3 && f.y < 16) {
					burstMine(course, s, ev, f);
					f.hp = -1e3;
				}
				break;
			default:
				f.x += f.vx * DT;
				f.y += f.vy * DT;
		}
		if (def.fireEvery > 0 && def.pattern && f.hp > 0) {
			const canFire = f.kind === "shooter" ? f.mode === 1 : !def.ground || f.y > GROUND_FIRE_Y.min && f.y < GROUND_FIRE_Y.max;
			if (quiet) f.fire = Math.max(f.fire, 30);
			else if (canFire && --f.fire <= 0) {
				fireShots(course, s, ev, f.x, f.y, def.pattern, def.shotSpeed, 0);
				f.fire = def.fireEvery;
			}
		}
	}
	if (menders) mend(s, ev);
	if (shielders || s.foes.some((f) => f.shielded)) shieldFoes(s);
}
/** Fix-it drones mend every hurt robot near them (not crates, not each other). */
function mend(s, ev) {
	const r2 = FIXER.r * FIXER.r;
	for (const m of s.foes) {
		if (m.kind !== "fixer" || m.hp <= 0 || m.wait > 0 || m.age % FIXER.every !== 0 || m.y < 0) continue;
		for (const f of s.foes) {
			if (f.kind === "fixer" || f.kind === "crate" || f.hp <= 0 || f.hp >= f.maxHp) continue;
			const dx = f.x - m.x;
			const dy = f.y - m.y;
			if (dx * dx + dy * dy < r2) {
				f.hp = Math.min(f.maxHp, f.hp + FIXER.heal);
				ev.push({
					type: "heal",
					x: f.x,
					y: f.y,
					kind: f.kind
				});
			}
		}
	}
}
/** Every robot near a shield bot (not crates, not shield bots) is shielded this step. */
function shieldFoes(s) {
	const r2 = SHIELDBOT.r * SHIELDBOT.r;
	for (const f of s.foes) {
		f.shielded = false;
		if (f.kind === "shieldbot" || f.kind === "crate" || f.hp <= 0) continue;
		for (const g of s.foes) {
			if (g.kind !== "shieldbot" || g.hp <= 0 || g.wait > 0) continue;
			const dx = f.x - g.x;
			const dy = f.y - g.y;
			if (dx * dx + dy * dy < r2) {
				f.shielded = true;
				break;
			}
		}
	}
}
function addHazard(s, kind, x, y, dir) {
	s.hazards.push({
		id: s.nextId++,
		kind,
		x,
		y,
		dir,
		age: 0,
		warn: 60,
		n: 0,
		cd: 0,
		done: false
	});
}
var clampPlane = (s) => {
	s.x = Math.max(PLANE_MARGIN_X, Math.min(9 - PLANE_MARGIN_X, s.x));
	s.y = Math.max(PLANE_MARGIN_TOP, Math.min(16 - PLANE_MARGIN_BOTTOM, s.y));
};
/** Every hazard warns for HAZARD_WARN steps, then acts. Pushes and pulls move the plane a little; it can always fly out. */
function updateHazards(course, s, ev, scrollDy, quiet) {
	const flying = s.flyoff === 0;
	for (const h of s.hazards) {
		h.age++;
		if (h.kind === "whirlpool") h.y += scrollDy;
		if (h.warn > 0) {
			h.warn--;
			continue;
		}
		h.n++;
		switch (h.kind) {
			case "whirlpool": {
				const c = HAZARDS.whirlpool;
				if (h.n >= c.life || h.y > 18.5) h.done = true;
				const dx = h.x - s.x;
				const dy = h.y - s.y;
				const d = Math.sqrt(dx * dx + dy * dy);
				if (flying && d < c.r && d > .05) {
					const k = c.pull * (1 - d / c.r * .5) * DT;
					s.x += dx / d * k;
					s.y += dy / d * k;
				}
				break;
			}
			case "lightning": {
				const c = HAZARDS.lightning;
				if (h.n === 1) ev.push({
					type: "zap",
					x: h.x,
					y: 8
				});
				if (flying && Math.abs(s.x - h.x) < c.half + .22) hurtPlane(course, s, ev, c.damage, "zap");
				if (h.n >= c.strike) h.done = true;
				break;
			}
			case "wind": {
				const c = HAZARDS.wind;
				if (flying && Math.abs(s.y - h.y) < c.half) s.x += h.dir * c.push * DT;
				if (h.n >= c.life) h.done = true;
				break;
			}
			case "devil": {
				const c = HAZARDS.devil;
				h.x += h.dir * c.speed * DT;
				h.y += c.drift * DT;
				const dx = s.x - h.x;
				const dy = s.y - h.y;
				const d = Math.sqrt(dx * dx + dy * dy);
				if (flying && d < c.reach) {
					const k = c.push * DT;
					if (d > .05) {
						s.x += dx / d * k;
						s.y += dy / d * k;
					} else s.x += h.dir * k;
				}
				if (h.x < -1.5 || h.x > 10.5 || h.y > 17.5) h.done = true;
				break;
			}
			case "sparks": {
				const c = HAZARDS.sparks;
				if ((h.n === 1 || h.n === 30) && !quiet) {
					const sp = c.speed * course.shotScale;
					for (let k = 0; k < c.count; k++) s.shots.push({
						x: h.x + (k - (c.count - 1) / 2) * c.gap,
						y: 16.3,
						vx: 0,
						vy: -sp,
						kind: "spark"
					});
					ev.push({
						type: "shot",
						x: h.x,
						y: 16,
						kind: "sparks",
						amount: c.count
					});
				}
				if (h.n >= 30) h.done = true;
				break;
			}
			case "searchlight": {
				const c = HAZARDS.searchlight;
				if (h.cd > 0) h.cd--;
				else if (flying && Math.abs(s.x - beamX(h)) < c.half + .22) {
					for (let k = 0; k < c.drones; k++) {
						const f = makeFoe(s, "drone", Math.max(.9, Math.min(8.1, s.x + (k - (c.drones - 1) / 2) * 1.5)), SPAWN_Y - k * .6);
						s.poppable++;
						s.foes.push(f);
					}
					h.cd = c.cooldown;
					ev.push({
						type: "alarm",
						x: beamX(h),
						y: 1
					});
				}
				if (h.n >= c.life) h.done = true;
				break;
			}
			case "cannon": {
				const c = HAZARDS.cannon;
				if ((h.n - 1) % c.every === 0 && h.cd < c.shots) {
					h.cd++;
					if (!quiet) {
						const sp = c.speed * course.shotScale;
						s.shots.push({
							x: h.dir > 0 ? -.4 : 9.4,
							y: h.y,
							vx: h.dir * sp,
							vy: 0
						});
						if (h.cd === 1) ev.push({
							type: "shot",
							x: h.dir > 0 ? 0 : 9,
							y: h.y,
							kind: "cannon",
							amount: c.shots
						});
					}
				}
				if (h.cd >= c.shots) h.done = true;
				break;
			}
		}
	}
	if (flying) clampPlane(s);
	let k = 0;
	for (const h of s.hazards) if (!h.done) s.hazards[k++] = h;
	s.hazards.length = k;
}
/** Moves a boss with a special move toward `x` at most BOSS_GLIDE units/s. */
var glide = (b, x) => {
	const step = 4 * DT;
	b.x += Math.max(-step, Math.min(step, x - b.x));
};
var triFrac = (f) => {
	const ph = f - Math.floor(f);
	return ph < .5 ? ph * 4 - 1 : 3 - ph * 4;
};
function updateBoss(course, s, ev, quiet) {
	const b = s.boss;
	const def = BOSSES[b.kind];
	b.age++;
	for (const p of b.parts) if (p.hurt < 99) p.hurt++;
	if (!b.arrived) {
		b.y += BOSS_ENTRY_SPEED * DT;
		if (b.y >= def.y) {
			b.y = def.y;
			b.arrived = true;
			b.age = 0;
		}
		if (def.move === "crane") swingBall(b, 0);
		return;
	}
	let fights = true;
	switch (def.move) {
		case "burrow":
			fights = burrow(course, s, ev, b, def);
			break;
		case "owl":
			fights = owl(s, b, def);
			break;
		case "queen": {
			const ps = def.phaseSway[b.phase - 1];
			b.sw += 1 / ps.period;
			glide(b, 9 / 2 + ps.sway * triFrac(b.sw));
			break;
		}
		case void 0:
			b.x = 9 / 2 + def.sway * triangle(b.age, def.period);
			break;
		default: b.x = 9 / 2 + def.sway * triangle(b.age, def.period);
	}
	if (def.move === "crane") swingBall(b, b.age);
	if (b.beaten) return;
	if (!quiet && fights && (def.move === "lightning" || def.move === "spray") && ++b.moveT >= def.moveEvery) {
		b.moveT = 0;
		if (def.move === "lightning") addHazard(s, "lightning", Math.max(.6, Math.min(8.4, s.x)), 0, 1);
		else {
			fireShots(course, s, ev, b.x, b.y + def.h * .45, "spray5", 2.4, 0);
			for (let i = s.shots.length - 5; i < s.shots.length; i++) s.shots[i].kind = "snow";
		}
	}
	if (!fights || quiet) return;
	def.parts.forEach((p, i) => {
		const ps = b.parts[i];
		if (!p.pattern || p.every === 0 || !partOpen(b, def, i)) return;
		if (--ps.fire <= 0) {
			fireShots(course, s, ev, b.x + p.dx, b.y + p.dy + p.r * .6, p.pattern, p.shotSpeed, ps.fired++);
			ps.fire = p.every;
		}
	});
}
/** The crane's wrecking ball: hangs still (glowing) for CRANE.rest steps, then swings CRANE.swings times. */
function swingBall(b, age) {
	const ph = age % (CRANE.rest + CRANE.swings * CRANE.period);
	const a = ph < CRANE.rest ? 0 : CRANE.amp * triFrac((ph - CRANE.rest) / CRANE.period + .25);
	const i = Math.floor(a);
	const fr = a - i;
	const d0 = DIRS[(i + 64) % 64];
	const d1 = DIRS[(i + 65) % 64];
	let dx = d0[0] + (d1[0] - d0[0]) * fr;
	let dy = d0[1] + (d1[1] - d0[1]) * fr;
	const len = Math.sqrt(dx * dx + dy * dy) || 1;
	dx /= len;
	dy /= len;
	const x = b.x + dx * CRANE.length;
	const y = b.y + CRANE.drop + dy * CRANE.length;
	b.evx = (x - b.ex) / DT;
	b.evy = (y - b.ey) / DT;
	b.ex = x;
	b.ey = y;
}
/** Sand Drill: fights, sinks, waits under, shows where it will come up, then bursts up there with a ring of shots. */
function burrow(course, s, ev, b, def) {
	b.moveT++;
	if (b.move === 0) {
		glide(b, b.tx + def.sway * triangle(b.age, def.period));
		if (b.moveT >= def.moveEvery && !b.beaten) {
			b.move = 1;
			b.moveT = 0;
			b.hidden = true;
		}
		return true;
	}
	if (b.move === 1 && b.moveT >= BURROW.sink) {
		b.move = 2;
		b.moveT = 0;
	} else if (b.move === 2 && b.moveT >= BURROW.under) {
		b.move = 3;
		b.moveT = 0;
		b.tx = BURROW.xs[b.k++ % BURROW.xs.length];
		b.x = b.tx;
	} else if (b.move === 3 && b.moveT >= BURROW.rise) {
		b.move = 0;
		b.moveT = 0;
		b.hidden = false;
		b.age = 0;
		b.x = b.tx - def.sway;
		if (!b.beaten && s.flyoff === 0) {
			fireShots(course, s, ev, b.x, b.y, "ring8", 2.2, b.k);
			ev.push({
				type: "burst",
				x: b.x,
				y: b.y
			});
		}
	}
	return false;
}
/** Owl-bot: fights, hides, shows its eyes over where the plane was, swoops down there and climbs back. */
function owl(s, b, def) {
	b.moveT++;
	switch (b.move) {
		case 0:
			glide(b, 9 / 2 + def.sway * triangle(b.age, def.period));
			if (b.moveT >= def.moveEvery && !b.beaten) {
				b.move = 1;
				b.moveT = 0;
				b.hidden = true;
			}
			return true;
		case 1:
			if (b.moveT >= OWL.hide) {
				b.move = 2;
				b.moveT = 0;
				b.tx = Math.max(OWL.minX, Math.min(OWL.maxX, s.x));
				b.x = b.tx;
			}
			return false;
		case 2:
			if (b.moveT >= OWL.eyes) {
				b.move = 3;
				b.moveT = 0;
				b.hidden = false;
			}
			return false;
		case 3:
			b.y += OWL.swoop * DT;
			if (b.y >= OWL.low) {
				b.y = OWL.low;
				b.move = 4;
				b.moveT = 0;
			}
			return false;
		default:
			b.y -= OWL.climb * DT;
			if (b.y <= def.y) {
				b.y = def.y;
				b.move = 0;
				b.moveT = 0;
			}
			return false;
	}
}
function playerFire(s) {
	const lvl = gunLevel(s);
	if (--s.gunCd <= 0) {
		const g = GUN_LEVELS[lvl];
		for (const ox of g.barrels) s.bullets.push({
			x: s.x + ox,
			y: s.y - .5,
			vx: 0,
			vy: -15,
			dmg: g.damage,
			kind: "gun"
		});
		s.gunCd = g.interval;
	}
	const sp = s.loadout.special;
	const L = s.loadout.specialLevel;
	if (sp && L > 0 && sp !== "laser" && --s.specialCd <= 0) {
		if (sp === "rockets") {
			const n = SPECIALS.rockets.count[L - 1];
			for (let k = 0; k < n; k++) {
				const ox = (k - (n - 1) / 2) * SPECIALS.rockets.fan;
				s.bullets.push({
					x: s.x + ox * .5,
					y: s.y - .5,
					vx: ox * 1.2,
					vy: -SPECIALS.rockets.speed,
					dmg: SPECIALS.rockets.damage,
					kind: "rocket"
				});
			}
			s.specialCd = SPECIALS.rockets.interval;
		} else if (sp === "spread") {
			const half = (SPECIALS.spread.shots[L - 1] - 1) / 2;
			for (let k = -half; k <= half; k++) {
				const d = DIRS[32 + k * SPECIALS.spread.step];
				s.bullets.push({
					x: s.x,
					y: s.y - .5,
					vx: d[0] * 15,
					vy: d[1] * 15,
					dmg: SPECIALS.spread.damage,
					kind: "spread"
				});
			}
			s.specialCd = SPECIALS.spread.interval;
		} else {
			const n = SPECIALS.homing.sparks[L - 1];
			for (let k = 0; k < n; k++) {
				const ox = (k - (n - 1) / 2) * .45;
				s.bullets.push({
					x: s.x + ox,
					y: s.y - .4,
					vx: ox * 3,
					vy: -11,
					dmg: SPECIALS.homing.damage,
					kind: "homing"
				});
			}
			s.specialCd = SPECIALS.homing.interval;
		}
	}
	const tail = s.loadout.tail ?? 0;
	if (tail > 0 && --s.tailCd <= 0) {
		const g = TAIL_GUN[tail];
		for (const ox of g.barrels) s.bullets.push({
			x: s.x + ox,
			y: s.y + .5,
			vx: 0,
			vy: 15,
			dmg: g.damage,
			kind: "tail"
		});
		s.tailCd = g.interval;
	}
	if (s.loadout.wingmates > 0 && --s.wingCd <= 0) {
		for (const w of wingPositions(s)) s.bullets.push({
			x: w.x,
			y: w.y - .3,
			vx: 0,
			vy: -15,
			dmg: 1,
			kind: "wing"
		});
		s.wingCd = 18;
	}
}
function moveBullets(s) {
	let k = 0;
	for (let i = 0; i < s.bullets.length; i++) {
		const b = s.bullets[i];
		if (b.kind === "homing") steerHoming(s, b);
		b.x += b.vx * DT;
		b.y += b.vy * DT;
		if (b.y > -.5 && b.y < 17 && b.x > -1 && b.x < 10) s.bullets[k++] = b;
	}
	s.bullets.length = k;
}
/** A homing spark curves toward the nearest enemy above it. */
function steerHoming(s, b) {
	let best = Infinity;
	let tx = 0;
	let ty = 0;
	for (const f of s.foes) {
		if (f.kind === "crate" || f.hp <= 0 || f.y < .2 || f.y > b.y || !foeOpen(f)) continue;
		const d = (f.x - b.x) * (f.x - b.x) + (f.y - b.y) * (f.y - b.y);
		if (d < best) {
			best = d;
			tx = f.x;
			ty = f.y;
		}
	}
	const bo = s.boss;
	if (bo && bo.arrived && !bo.beaten) {
		const bd = BOSSES[bo.kind];
		bd.parts.forEach((p, i) => {
			if (!partOpen(bo, bd, i)) return;
			const px = bo.x + p.dx;
			const py = bo.y + p.dy;
			const d = (px - b.x) * (px - b.x) + (py - b.y) * (py - b.y);
			if (py < b.y && d < best) {
				best = d;
				tx = px;
				ty = py;
			}
		});
	}
	if (best === Infinity) return;
	const len = Math.sqrt(best) || 1;
	const nvx = b.vx * (1 - HOMING_TURN) + (tx - b.x) / len * 11 * HOMING_TURN;
	const nvy = b.vy * (1 - HOMING_TURN) + (ty - b.y) / len * 11 * HOMING_TURN;
	const nl = Math.sqrt(nvx * nvx + nvy * nvy) || 1;
	b.vx = nvx / nl * 11;
	b.vy = nvy / nl * 11;
}
function bulletHits(s, ev) {
	const bo = s.boss && s.boss.arrived && !s.boss.beaten && !s.boss.hidden ? s.boss : null;
	const bossDef = bo ? BOSSES[bo.kind] : null;
	let k = 0;
	for (let i = 0; i < s.bullets.length; i++) {
		const b = s.bullets[i];
		let used = false;
		for (let j = 0; j < s.foes.length && !used; j++) {
			const f = s.foes[j];
			if (f.hp <= 0 || !foeOpen(f)) continue;
			const r = ENEMIES[f.kind].r + PLAYER_SHOT_R;
			const dx = f.x - b.x;
			const dy = f.y - b.y;
			if (dx * dx + dy * dy < r * r && f.y > -.3) {
				if (f.shielded) ev.push({
					type: "hit",
					x: b.x,
					y: b.y,
					kind: "shielded"
				});
				else {
					hitFoe(f, b.dmg);
					ev.push({
						type: "hit",
						x: b.x,
						y: b.y,
						kind: f.kind
					});
					if (b.kind === "rocket") {
						const sr = SPECIALS.rockets.splash * SPECIALS.rockets.splash;
						for (const o of s.foes) {
							if (o === f || o.hp <= 0 || o.kind === "crate" || o.shielded || !foeOpen(o) || o.y < -.3) continue;
							if ((o.x - f.x) * (o.x - f.x) + (o.y - f.y) * (o.y - f.y) < sr) hitFoe(o, Math.floor(b.dmg / 2));
						}
					}
				}
				used = true;
			}
		}
		if (!used && bo && bossDef) for (let p = 0; p < bossDef.parts.length && !used; p++) {
			if (!bo.parts[p].alive) continue;
			const def = bossDef.parts[p];
			const r = def.r + PLAYER_SHOT_R;
			const dx = bo.x + def.dx - b.x;
			const dy = bo.y + def.dy - b.y;
			if (dx * dx + dy * dy < r * r) {
				const open = partOpen(bo, bossDef, p);
				if (open) hurtPart(bo, p, b.dmg);
				ev.push({
					type: "hit",
					x: b.x,
					y: b.y,
					kind: open ? "boss" : "shielded"
				});
				used = true;
			}
		}
		if (!used) s.bullets[k++] = b;
	}
	s.bullets.length = k;
}
/** The Sun laser: every `interval` steps everything in the beam takes its damage. */
function laserTick(s, ev) {
	const beam = laserBeam(s);
	if (!beam || s.step % SPECIALS.laser.interval !== 0) return;
	const dmg = SPECIALS.laser.damage[s.loadout.specialLevel - 1];
	for (const f of s.foes) {
		if (f.hp <= 0 || f.y < .1 || !foeOpen(f) || f.shielded) continue;
		const r = ENEMIES[f.kind].r;
		if (Math.abs(f.x - beam.x) < beam.w + r && f.y + r > beam.y0 && f.y - r < beam.y1) {
			hitFoe(f, dmg);
			ev.push({
				type: "hit",
				x: f.x,
				y: f.y,
				kind: f.kind
			});
		}
	}
	const bo = s.boss;
	if (bo && bo.arrived && !bo.beaten) {
		const bd = BOSSES[bo.kind];
		bd.parts.forEach((p, i) => {
			if (!partOpen(bo, bd, i)) return;
			const px = bo.x + p.dx;
			const py = bo.y + p.dy;
			if (Math.abs(px - beam.x) < beam.w + p.r && py + p.r > beam.y0 && py - p.r < beam.y1) {
				hurtPart(bo, i, dmg);
				ev.push({
					type: "hit",
					x: px,
					y: py + p.r,
					kind: "boss"
				});
			}
		});
	}
}
/** Loose stars (Star magnet): they fall; the magnet pulls those within its radius toward the plane; the plane picks up any it touches. */
function updateDrops(s, ev) {
	const mag = s.loadout.magnet ?? 0;
	const reach = mag > 0 ? MAGNET.radius[Math.min(mag, MAGNET.radius.length) - 1] : 0;
	let k = 0;
	for (let i = 0; i < s.drops.length; i++) {
		const d = s.drops[i];
		const dx = s.x - d.x;
		const dy = s.y - d.y;
		const dist = Math.sqrt(dx * dx + dy * dy);
		if (dist < MAGNET.pick) {
			s.starsGot += MAGNET.value;
			ev.push({
				type: "star",
				x: d.x,
				y: d.y,
				amount: MAGNET.value
			});
			continue;
		}
		if (dist < reach) {
			d.x += dx / dist * MAGNET.pull * DT;
			d.y += dy / dist * MAGNET.pull * DT;
		} else d.y += MAGNET.fall * DT;
		if (d.y < 16.6) s.drops[k++] = d;
	}
	s.drops.length = k;
}
function finishFoes(course, s, ev, ctx) {
	for (let i = 0; i < s.foes.length; i++) {
		const f = s.foes[i];
		if (f.hp > 0 || f.hp < -500) continue;
		if (f.kind === "crate") {
			if (s.pendingCrate) continue;
			f.hp = -1e3;
			const index = s.cratesOpened++;
			const prize = f.prize ?? "guns";
			const known = ctx.maths ?? s.maths ? ctx.crateRight?.[index] : true;
			s.pendingCrate = {
				index,
				prize
			};
			if (known === void 0) ev.push({
				type: "crate",
				x: f.x,
				y: f.y,
				index,
				prize,
				pending: true
			});
			else ev.push(...resolveCrate(course, s, known, f.x, f.y));
		} else {
			f.hp = -1e3;
			popFoe(course, s, ev, f);
		}
	}
}
/** Applies the pending crate: its prize if `right`, else the consolation stars. Does nothing if no crate is waiting. */
function resolveCrate(_course, s, right, x = s.x, y = s.y - 2) {
	const pending = s.pendingCrate;
	if (!pending) return [];
	s.pendingCrate = null;
	s.crates[pending.index] = right;
	const ev = [];
	if (pending.prize === "gate") {
		if (right) {
			s.shield = Math.min(s.maxShield, s.shield + ENDLESS.shield);
			s.starsGot += ENDLESS.stars;
			s.bonusStars += ENDLESS.stars;
			ev.push({
				type: "star",
				x,
				y,
				amount: ENDLESS.stars
			});
		}
	} else if (right) {
		if (pending.prize === "guns") s.gunBoost++;
		else if (pending.prize === "shield") s.shield = Math.min(s.maxShield, s.shield + 40);
		else if (s.bombs < 5) {
			s.bombs++;
			s.crateBombs++;
		}
	} else {
		s.starsGot += 5;
		ev.push({
			type: "star",
			x,
			y,
			amount: 5
		});
	}
	ev.push({
		type: "crate",
		x,
		y,
		index: pending.index,
		prize: pending.prize,
		right
	});
	return ev;
}
function checkBoss(s, ev) {
	const b = s.boss;
	if (b.beaten) return;
	const def = BOSSES[b.kind];
	def.parts.forEach((p, i) => {
		const ps = b.parts[i];
		if (ps.alive && ps.hp <= 0) {
			ps.alive = false;
			ps.hp = 0;
			s.starsGot += p.stars;
			ev.push({
				type: "boss-part",
				x: b.x + p.dx,
				y: b.y + p.dy,
				kind: b.kind,
				name: p.id
			});
			ev.push({
				type: "star",
				x: b.x + p.dx,
				y: b.y + p.dy,
				amount: p.stars
			});
		}
	});
	while (b.phase <= def.phases && !def.parts.some((p, i) => p.phase === b.phase && b.parts[i].alive)) {
		if (b.phase === def.phases) {
			b.beaten = true;
			s.starsGot += def.stars;
			s.shots.length = 0;
			ev.push({
				type: "boss-down",
				x: b.x,
				y: b.y,
				kind: b.kind,
				name: def.name
			});
			ev.push({
				type: "star",
				x: b.x,
				y: b.y,
				amount: def.stars
			});
			return;
		}
		b.phase++;
		s.shots.length = 0;
		ev.push({
			type: "boss-phase",
			x: b.x,
			y: b.y,
			kind: b.kind,
			amount: b.phase
		});
	}
}
function planeHits(course, s, ev) {
	const sr = SHOT_R + PLANE_R;
	let k = 0;
	for (let i = 0; i < s.shots.length; i++) {
		const sh = s.shots[i];
		const dx = sh.x - s.x;
		const dy = sh.y - s.y;
		if (dx * dx + dy * dy < sr * sr) {
			hurtPlane(course, s, ev, 10, "shot");
			if (s.outcome !== "flying") return;
			continue;
		}
		s.shots[k++] = sh;
	}
	s.shots.length = k;
	for (const f of s.foes) {
		if (f.hp <= 0 || f.kind === "crate" || ENEMIES[f.kind].ground) continue;
		const r = ENEMIES[f.kind].r + PLANE_R * .8;
		const dx = f.x - s.x;
		const dy = f.y - s.y;
		if (dx * dx + dy * dy < r * r && hurtPlane(course, s, ev, 20, "ram")) {
			if (s.outcome !== "flying") return;
			if (RAM_POPS.has(f.kind)) {
				f.hp = -1e3;
				popFoe(course, s, ev, f);
			}
		}
	}
	const b = s.boss;
	if (b && !b.hidden) {
		const def = BOSSES[b.kind];
		for (let p = 0; p < def.parts.length; p++) {
			if (!b.parts[p].alive) continue;
			const r = def.parts[p].r + PLANE_R * .8;
			const dx = b.x + def.parts[p].dx - s.x;
			const dy = b.y + def.parts[p].dy - s.y;
			if (dx * dx + dy * dy < r * r) {
				hurtPlane(course, s, ev, 20, "ram");
				break;
			}
		}
	}
	const ball = craneBall(s);
	if (ball && s.outcome === "flying") {
		const r = ball.r + PLANE_R * .8;
		const dx = ball.x - s.x;
		const dy = ball.y - s.y;
		if (dx * dx + dy * dy < r * r) hurtPlane(course, s, ev, 20, "ram");
	}
}
/** Takes away the fallen and the gone. */
function tidy(s) {
	let k = 0;
	for (let i = 0; i < s.foes.length; i++) {
		const f = s.foes[i];
		if (f.hp <= -500) continue;
		if (f.y > 17.5 || f.x < -2.5 || f.x > 11.5 || f.y < -6) continue;
		if (f.vy < 0 && f.wait === 0 && f.y < -1.5) continue;
		s.foes[k++] = f;
	}
	s.foes.length = k;
}
//#endregion
//#region shared/falcon/modes.ts
/**
* Falcon Flight's two modes (docs/plans/falcon-areas/PLAN.md stage A.4), open once the Swarm Queen (wave 40) is beaten. Each is a
* Course the engine flies like a wave, so the server replays it the same way (shared/falcon/server.ts):
*
*   Boss Rush ('rush'):        all ten bosses back to back (RUSH_BOSSES) on ONE shield: nothing refills it but a supply crate's
*                              prize. A crate (one maths question, the same crate flow and prizes as the waves) drops between
*                              bosses; with maths off there are no crates. Finished when all ten are beaten, limped when the
*                              shield is gone.
*   Endless Skies ('endless'): a flight that never ends (until ENDLESS.seconds) mixing robots and hazards from every area, harder
*                              each minute. A maths checkpoint every minute pauses it for one question (engine.ts `checkpoint`,
*                              the same slots as crates): right tops the shield up and gives bonus stars, wrong gives nothing and
*                              takes nothing. With maths off there are no checkpoints. It ends when the shield is gone.
*
* The Endless schedule is made from the run's seed only (the server keeps it with the run, so its replay makes the same one)
* with a small integer generator: no Math.random, no Date, and only + - * / and bit operations.
*
* Exports (keep stable):
*   ModeId, MODE_IDS, isMode(id), RUSH_BOSSES, RUSH_DEF, ENDLESS_DEF, modeDef(id)
*   buildRushCourse(gentle, maths), buildEndlessCourse(seed, gentle, maths), modeCourse(id, gentle, maths, seed) -> Course
*   courseFor(wave, gentle, maths, seed) -> Course | null   a wave ("1".."40") or a mode, as the server and the screens fly it
*   seedNumber(seed), endlessLevel(step) (0 in the first minute, up to 9)
*/
var MODE_IDS = ["rush", "endless"];
var isMode = (id) => id === "rush" || id === "endless";
/** Every boss, in the order the waves bring them. */
var RUSH_BOSSES = [
	"crab",
	"moa",
	"king",
	"octopus",
	"stormkite",
	"walrus",
	"drill",
	"crane",
	"owl",
	"queen"
];
var MODE_BASE = {
	length: ENDLESS.seconds,
	quiet: 0,
	spawns: [],
	ground: []
};
var RUSH_DEF = {
	...MODE_BASE,
	n: 0,
	id: "rush",
	name: "Boss Rush",
	sector: 10,
	crates: RUSH_BOSSES.length - 1,
	shotSpeed: RUSH.shotSpeed,
	news: "Every boss in a row on one shield"
};
var ENDLESS_DEF = {
	...MODE_BASE,
	n: 0,
	id: "endless",
	name: "Endless Skies",
	sector: 1,
	crates: ENDLESS.seconds / 60 - 1,
	shotSpeed: 1.05,
	quiet: 3,
	news: "Fly as far as you can, with a checkpoint every minute"
};
var modeDef = (id) => id === "rush" ? RUSH_DEF : ENDLESS_DEF;
function buildRushCourse(gentle, maths) {
	return {
		...buildCourse(RUSH_DEF, gentle),
		mode: "rush",
		rush: RUSH_BOSSES,
		crateCount: maths ? RUSH_BOSSES.length - 1 : 0,
		lengthSteps: MODE_MAX_STEPS,
		maxSteps: MODE_MAX_STEPS
	};
}
/** A whole number from a run's seed text (the server's digits), the same everywhere. */
function seedNumber(seed) {
	let h = 18652614;
	for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 2147483647;
	return h || 1;
}
/** A 32-bit xorshift: numbers from 0 up to (not including) 1. */
function generator(seed) {
	let x = seed | 0 || 1;
	return () => {
		x ^= x << 13;
		x ^= x >>> 17;
		x ^= x << 5;
		return (x >>> 0) / 4294967296;
	};
}
var BELOW_OK = /* @__PURE__ */ new Set([
	"drone",
	"zig",
	"kite",
	"lantern"
]);
var airKinds = (level) => [
	"drone",
	"zig",
	...level >= 1 ? ["diver", "kite"] : [],
	...level >= 2 ? ["lantern", "mine"] : []
];
var groundKinds = (level) => [
	"tank",
	"boat",
	"turret",
	...level >= 1 ? ["sub", "skater"] : [],
	...level >= 2 ? ["burrower"] : []
];
var hazardKinds = (level) => [
	"whirlpool",
	"wind",
	"lightning",
	...level >= 3 ? ["devil", "sparks"] : [],
	...level >= 4 ? ["cannon"] : [],
	...level >= 6 ? ["searchlight"] : []
];
/** Endless Skies' whole schedule from the run's seed: air robots, hoverers, ground robots and hazards, busier each minute. */
function endlessSchedule(seed) {
	const r = generator(seedNumber(seed));
	const pick = (xs) => xs[Math.floor(r() * xs.length)];
	const end = ENDLESS.seconds;
	const levelAt = (seconds) => Math.min(9, Math.floor(seconds / 60));
	const clampX = (x) => Math.max(.9, Math.min(8.1, x));
	const spawns = [];
	for (let at = 2; at < end - 1;) {
		const level = levelAt(at);
		const kind = pick(airKinds(level));
		const count = kind === "mine" ? 1 + Math.floor(r() * 2) : 2 + Math.floor(r() * (2 + level / 3));
		const x = clampX(1.2 + r() * 6.6);
		const shape = r();
		const gap = kind === "diver" ? .9 : .7;
		if (level >= 2 && shape < .16 && BELOW_OK.has(kind)) spawns.push({
			at,
			kind,
			x,
			count,
			gap,
			from: "below"
		});
		else if (shape < .36) {
			const spread = 1.2 + r() * 1.6;
			spawns.push({
				at,
				kind,
				x: clampX(4.5 - spread),
				count: Math.max(1, count - 1),
				gap
			}, {
				at,
				kind,
				x: clampX(4.5 + spread),
				count: Math.max(1, count - 1),
				gap
			});
		} else if (shape < .56) spawns.push({
			at,
			kind,
			x,
			count,
			gap,
			dx: x < 4.5 ? .8 : -.8
		});
		else spawns.push({
			at,
			kind,
			x,
			count,
			gap
		});
		at += Math.max(1.4, 3.6 - .24 * level) * (.8 + r() * .4);
	}
	for (let at = 8; at < end - 4;) {
		const level = levelAt(at);
		const roll = r();
		const kind = level >= 4 && roll < .1 ? "carrier" : level >= 3 && roll < .4 ? pick(["fixer", "shieldbot"]) : "shooter";
		spawns.push({
			at,
			kind,
			x: pick([
				2,
				2.6,
				4.5,
				6.4,
				7
			])
		});
		at += Math.max(6.5, 13 - level * .8) * (.85 + r() * .3);
	}
	const ground = [];
	for (let y = 10; y < end * 1.5;) {
		const level = levelAt(y / 1.5);
		ground.push({
			worldY: y,
			kind: pick(groundKinds(level)),
			x: clampX(1.2 + r() * 6.6)
		});
		y += Math.max(5, 11 - .6 * level) * (.85 + r() * .3);
	}
	const hazards = [];
	for (let at = 40; at < end - 3;) {
		const level = levelAt(at);
		const kind = pick(hazardKinds(level));
		const dir = r() < .5 ? 1 : -1;
		const x = clampX(1.2 + r() * 6.6);
		if (kind === "cannon") hazards.push({
			at,
			kind,
			x: 0,
			y: pick([
				9.5,
				12.5,
				14
			]),
			dir
		});
		else if (kind === "wind") hazards.push({
			at,
			kind,
			x: 0,
			y: 6 + r() * 6,
			dir
		});
		else if (kind === "searchlight") hazards.push({
			at,
			kind,
			x: 4.5
		});
		else hazards.push({
			at,
			kind,
			x,
			dir
		});
		at += Math.max(9, 20 - level * 1.2) * (.85 + r() * .3);
	}
	return {
		spawns,
		ground,
		hazards
	};
}
function buildEndlessCourse(seed, gentle, maths) {
	const lengthSteps = ENDLESS.seconds * 60;
	return {
		...buildCourse({
			...ENDLESS_DEF,
			...endlessSchedule(seed)
		}, gentle),
		mode: "endless",
		crateCount: maths ? lengthSteps / ENDLESS.checkpoint - 1 : 0,
		checkpointEvery: maths ? ENDLESS.checkpoint : 0,
		lengthSteps,
		maxSteps: MODE_MAX_STEPS
	};
}
var modeCourse = (id, gentle, maths, seed) => id === "rush" ? buildRushCourse(gentle, maths) : buildEndlessCourse(seed, gentle, maths);
/** The course a kept run flies: a wave by its id, or a mode. Null: no such wave. */
function courseFor(wave, gentle, maths, seed) {
	if (isMode(wave)) return modeCourse(wave, gentle, maths, seed);
	const def = waveById(wave);
	return def ? buildCourse(def, gentle) : null;
}
//#endregion
//#region src/games/falcon/sfx.ts
/**
* Falcon Flight's sounds, all made in the browser (Web Audio, no sound files).
* Every sound gets a small random pitch and volume wobble so repeats never sound the same (this is only sound, so
* Math.random is fine: the flight itself stays deterministic). Everything goes through one gentle limiter, at most
* MAX_VOICES notes sound at once, and rapid repeats of one sound are thinned out, so a busy screen stays quiet-ish and
* never crackles. Callers check the sound on/off switch first (PlayScreen's `play`).
*/
var MAX_VOICES = 14;
/** Fewest seconds between two of the same sound, so a flood of shots or pops is thinned out. */
var GAP = {
	gun: .07,
	spread: .1,
	homing: .1,
	rocket: .12,
	tail: .1,
	wing: .14,
	popSmall: .045,
	popBig: .09,
	blastHuge: .25,
	star: .04,
	hurt: .15,
	warn: .15,
	shieldPing: .12,
	heal: .2,
	lowShield: 1.2,
	bossPhase: .3,
	crateOpen: .3
};
/** Sounds that matter more than a shot: they may use a few voices past the cap. */
var IMPORTANT = /* @__PURE__ */ new Set([
	"bossDown",
	"blastHuge",
	"bossSiren",
	"crateRight",
	"crateWrong",
	"checkpoint",
	"bomb",
	"lowShield"
]);
var bus = null;
var voices = 0;
var lastAt = {};
var starRun = 0;
var lastStarAt = -9;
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
	const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 1.5), ctx.sampleRate);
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
function claim(b, stop) {
	voices++;
	setTimeout(() => {
		voices = Math.max(0, voices - 1);
	}, (stop + .05) * 1e3);
}
/** One note: slides from `f` to `f * slide`, soft attack so it never clicks. */
function tone(b, o, f, dur, vol, type, slide = 1, delay = 0) {
	const t = b.ctx.currentTime + delay;
	const osc = b.ctx.createOscillator();
	const g = b.ctx.createGain();
	osc.type = type;
	osc.frequency.setValueAtTime(f * o.pitch, t);
	if (slide !== 1) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f * o.pitch * slide), t + dur);
	const v = vol * o.vol;
	g.gain.setValueAtTime(1e-4, t);
	g.gain.linearRampToValueAtTime(v, t + Math.min(.012, dur / 3));
	g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
	osc.connect(g).connect(b.out);
	osc.start(t);
	osc.stop(t + dur + .02);
	claim(b, delay + dur);
}
/** A puff of filtered noise (whoosh, boom body). The filter sweeps from `f0` to `f1`. */
function puff(b, o, dur, vol, type, f0, f1, delay = 0, q = .8, attack = .01) {
	const t = b.ctx.currentTime + delay;
	const src = b.ctx.createBufferSource();
	src.buffer = b.noise;
	const filter = b.ctx.createBiquadFilter();
	filter.type = type;
	filter.Q.value = q;
	filter.frequency.setValueAtTime(f0 * o.pitch, t);
	filter.frequency.exponentialRampToValueAtTime(Math.max(30, f1 * o.pitch), t + dur);
	const g = b.ctx.createGain();
	g.gain.setValueAtTime(1e-4, t);
	g.gain.linearRampToValueAtTime(vol * o.vol, t + attack);
	g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
	src.connect(filter).connect(g).connect(b.out);
	src.start(t, Math.random() * .5);
	src.stop(t + dur + .02);
	claim(b, delay + dur);
}
/** Notes of a little tune: [frequency, seconds-from-start]. */
function tune(b, o, notes, len, vol, type = "triangle") {
	for (const [f, at] of notes) tone(b, o, f, len, vol, type, 1, at);
}
function sfx(name, opts = {}) {
	try {
		const b = getBus();
		if (!b) return;
		const now = b.ctx.currentTime;
		if (now - (lastAt[name] ?? -9) < (GAP[name] ?? .05)) return;
		if (voices >= MAX_VOICES + (IMPORTANT.has(name) ? 6 : 0)) return;
		lastAt[name] = now;
		const o = {
			vol: wob(.08) * (opts.vol ?? 1),
			pitch: wob(.07) * (opts.pitch ?? 1)
		};
		switch (name) {
			case "gun":
				tone(b, o, 880, .07, .07, "square", .5);
				break;
			case "spread":
				tone(b, o, 620, .12, .07, "triangle", 1.6);
				tone(b, o, 930, .1, .04, "sine", .7, .02);
				break;
			case "homing":
				tone(b, o, 1400, .16, .05, "sine", 1.8);
				tone(b, o, 2100, .1, .03, "sine", .8, .05);
				break;
			case "rocket":
				puff(b, o, .4, .14, "bandpass", 500, 2200, 0, 1.2, .06);
				tone(b, o, 160, .3, .08, "sawtooth", .6);
				break;
			case "tail":
				tone(b, o, 330, .09, .07, "square", .55);
				break;
			case "wing":
				tone(b, o, 1e3, .05, .03, "triangle", .6);
				break;
			case "popSmall":
				tone(b, o, 520, .08, .1, "sine", .35);
				puff(b, o, .06, .05, "highpass", 1800, 900);
				break;
			case "popBig":
				tone(b, o, 190, .22, .2, "triangle", .4);
				puff(b, o, .24, .16, "lowpass", 2200, 300);
				break;
			case "blastHuge":
				tone(b, o, 110, .5, .26, "sine", .35);
				tone(b, o, 220, .3, .12, "triangle", .4, .03);
				puff(b, o, .55, .26, "lowpass", 2400, 150);
				puff(b, o, .3, .1, "bandpass", 1500, 500, .12);
				break;
			case "bossDown":
				sfx("blastHuge", { vol: 1.1 });
				puff(b, o, 1.1, .24, "lowpass", 1800, 100, .1);
				tone(b, o, 70, 1, .24, "sine", .4, .05);
				[
					.3,
					.55,
					.8
				].forEach((t, i) => tone(b, o, 240 - i * 40, .3, .12, "triangle", .4, t));
				tune(b, o, [
					[523, .9],
					[659, 1.05],
					[784, 1.2],
					[1047, 1.35]
				], .35, .1);
				break;
			case "bossPhase":
				tone(b, o, 300, .25, .1, "sawtooth", 1.8);
				puff(b, o, .3, .1, "lowpass", 1200, 200);
				break;
			case "star": {
				starRun = now - lastStarAt < .9 ? Math.min(starRun + 1, 12) : 0;
				lastStarAt = now;
				const f = 880 * Math.pow(2, [
					0,
					2,
					4,
					5,
					7,
					9,
					11,
					12,
					14,
					16,
					17,
					19,
					21
				][starRun] / 12);
				tone(b, o, f, .16, .07, "sine");
				tone(b, o, f * 2, .1, .03, "sine", 1, .045);
				break;
			}
			case "crateOpen":
				tone(b, o, 300, .12, .09, "triangle", 2);
				puff(b, o, .14, .07, "bandpass", 900, 3e3, 0, 1.5);
				break;
			case "crateRight":
				tune(b, o, [
					[659, 0],
					[784, .09],
					[988, .18],
					[1319, .27]
				], .22, .09);
				tone(b, o, 2637, .3, .025, "sine", 1, .3);
				break;
			case "crateWrong":
				tone(b, o, 392, .22, .07, "sine");
				tone(b, o, 330, .3, .07, "sine", 1, .16);
				break;
			case "shieldUp":
				tone(b, o, 400, .4, .09, "sine", 2);
				tone(b, o, 600, .35, .05, "triangle", 2, .08);
				puff(b, o, .4, .04, "bandpass", 800, 3500, 0, 2, .1);
				break;
			case "hurt":
				tone(b, o, 140, .18, .2, "sine", .5);
				puff(b, o, .14, .1, "lowpass", 1200, 250);
				break;
			case "lowShield":
				[0, .22].forEach((t) => tone(b, o, 620, .14, .06, "triangle", 1, t));
				break;
			case "bomb":
				puff(b, o, .55, .2, "lowpass", 300, 1800, 0, 1, .3);
				tone(b, o, 200, .5, .12, "sine", .4);
				puff(b, o, .8, .28, "lowpass", 1500, 90, .5);
				tone(b, o, 90, .8, .3, "sine", .35, .5);
				break;
			case "bossSiren":
				[0, .9].forEach((t) => {
					tone(b, o, 330, .45, .07, "triangle", 1.7, t);
					tone(b, o, 560, .45, .07, "triangle", .6, t + .45);
				});
				tone(b, o, 80, 1.6, .1, "sine", .8, .2);
				break;
			case "warn":
				tone(b, o, 760, .07, .07, "sine");
				tone(b, o, 760, .07, .07, "sine", 1, .12);
				break;
			case "shieldPing":
				tone(b, o, 1500, .2, .06, "sine", .9);
				tone(b, o, 2250, .12, .03, "sine", .9, .01);
				break;
			case "heal":
				tune(b, o, [
					[1319, 0],
					[1568, .06],
					[2093, .12]
				], .14, .04, "sine");
				break;
			case "checkpoint":
				tune(b, o, [
					[784, 0],
					[988, .1],
					[1175, .2]
				], .3, .08);
				tone(b, o, 1568, .4, .04, "sine", 1, .3);
		}
	} catch {}
}
/** The Sun laser's hum: starts, stays, and stops. Quiet, steady, with a slow wobble. */
var hum = null;
function laserHum(on) {
	try {
		if (!on) {
			if (hum) {
				const { osc, lfo, gain } = hum;
				hum = null;
				const t = osc.context.currentTime;
				gain.gain.cancelScheduledValues(t);
				gain.gain.setTargetAtTime(1e-4, t, .05);
				osc.stop(t + .3);
				lfo.stop(t + .3);
			}
			return;
		}
		if (hum) return;
		const b = getBus();
		if (!b) return;
		const osc = b.ctx.createOscillator();
		osc.type = "sawtooth";
		osc.frequency.value = 110;
		const filter = b.ctx.createBiquadFilter();
		filter.type = "lowpass";
		filter.frequency.value = 500;
		const lfo = b.ctx.createOscillator();
		lfo.frequency.value = 7;
		const depth = b.ctx.createGain();
		depth.gain.value = 6;
		lfo.connect(depth).connect(osc.frequency);
		const gain = b.ctx.createGain();
		gain.gain.setValueAtTime(1e-4, b.ctx.currentTime);
		gain.gain.setTargetAtTime(.045, b.ctx.currentTime, .1);
		osc.connect(filter).connect(gain).connect(b.out);
		osc.start();
		lfo.start();
		hum = {
			osc,
			lfo,
			gain
		};
	} catch {
		hum = null;
	}
}
//#endregion
//#region src/games/falcon/effects.ts
var MAX = 600;
var Fx = class {
	reduced;
	particles = [];
	starFlies = [];
	texts = [];
	rings = [];
	/** Shield crackle: seconds left around the plane. */
	crackle = 0;
	lastStar = 0;
	constructor(reduced = false) {
		this.reduced = reduced;
	}
	n(count) {
		return this.reduced ? Math.max(1, Math.round(count / 4)) : count;
	}
	add(p) {
		if (this.particles.length >= MAX) this.particles.shift();
		this.particles.push({
			spin: 0,
			...p,
			max: p.life
		});
	}
	/** A ring of sparks bursting out. */
	burst(x, y, colour, count = 10, speed = 4, size = .12) {
		const n = this.n(count);
		for (let i = 0; i < n; i++) {
			const a = i / n * Math.PI * 2 + Math.random() * .5;
			const v = speed * (.55 + Math.random() * .6);
			this.add({
				x,
				y,
				vx: Math.cos(a) * v,
				vy: Math.sin(a) * v,
				life: .35 + Math.random() * .3,
				colour,
				size,
				kind: "glow",
				gravity: 0
			});
		}
	}
	/** A pop: round sparks in the robot's purple and white, plus a puff. */
	pop(x, y, big = false) {
		this.burst(x, y, "#c28bff", big ? 18 : 9, big ? 6 : 4.5, big ? .17 : .12);
		this.burst(x, y, "#ffffff", big ? 10 : 5, big ? 5 : 3.5, .09);
		this.ring(x, y, "#e8d4ff", big ? 2.2 : .9);
		this.puff(x, y, "#6b3fa0", big ? 4 : 2);
	}
	/** Small sparks where your bullet hit. */
	hit(x, y) {
		const n = this.n(3);
		for (let i = 0; i < n; i++) {
			const a = -Math.PI / 2 + (Math.random() - .5) * 2.4;
			this.add({
				x,
				y,
				vx: Math.cos(a) * 3,
				vy: Math.sin(a) * 3,
				life: .2,
				colour: "#fff3a0",
				size: .07,
				kind: "glow",
				gravity: 0
			});
		}
	}
	/** Muzzle flash: a short warm puff. */
	muzzle(x, y) {
		this.add({
			x,
			y,
			vx: 0,
			vy: -1.5,
			life: .1,
			colour: "#ffe27a",
			size: .2,
			kind: "glow",
			gravity: 0
		});
	}
	puff(x, y, colour, count = 3) {
		const n = this.n(count);
		for (let i = 0; i < n; i++) this.add({
			x: x + (Math.random() - .5) * .3,
			y: y + (Math.random() - .5) * .3,
			vx: (Math.random() - .5) * 1.2,
			vy: (Math.random() - .5) * 1.2 + .3,
			life: .6 + Math.random() * .4,
			colour,
			size: .14 + Math.random() * .14,
			kind: "smoke",
			gravity: 0
		});
	}
	/** A small pale puff behind the plane's engine. */
	trail(x, y) {
		this.add({
			x,
			y,
			vx: 0,
			vy: 1.4,
			life: .3,
			colour: "#fff0c8",
			size: .1,
			kind: "smoke",
			gravity: 0
		});
	}
	/** Stars fly from where something popped to the plane. */
	stars(x, y, amount) {
		const n = this.n(Math.min(7, 1 + Math.floor(amount / 3)));
		for (let i = 0; i < n; i++) this.starFlies.push({
			x: x + (Math.random() - .5) * .6,
			y: y + (Math.random() - .5) * .4,
			t: 0,
			delay: i * .04,
			size: .28
		});
		if (this.starFlies.length > 80) this.starFlies.splice(0, this.starFlies.length - 80);
	}
	/** A sparkle at the plane when a star lands (at most a few a second). */
	sparkle(x, y, now) {
		if (now - this.lastStar < .05) return;
		this.lastStar = now;
		this.add({
			x,
			y,
			vx: 0,
			vy: -.8,
			life: .3,
			colour: "#fff7c0",
			size: .2,
			kind: "glow",
			gravity: 0
		});
	}
	ring(x, y, colour, r = 2) {
		this.rings.push({
			x,
			y,
			colour,
			life: .45,
			max: .45,
			r
		});
	}
	text(x, y, text, colour = "#ffffff", big = false) {
		if (this.texts.length > 24) this.texts.shift();
		this.texts.push({
			x,
			y,
			text,
			colour,
			life: big ? 1.3 : .8,
			max: big ? 1.3 : .8,
			big
		});
	}
	streaks(x, y, colour, count = 12, speed = 7) {
		const n = this.n(count);
		for (let i = 0; i < n; i++) {
			const a = Math.random() * Math.PI * 2;
			this.add({
				x,
				y,
				vx: Math.cos(a) * speed,
				vy: Math.sin(a) * speed,
				life: .4,
				colour,
				size: .12,
				kind: "dash",
				gravity: 0
			});
		}
	}
	/** Shield crackle around the plane for a moment. */
	shieldCrackle() {
		this.crackle = this.reduced ? .15 : .45;
	}
	firework(x, y, colour) {
		this.burst(x, y, colour, 22, 6, .14);
		this.ring(x, y, colour, 2.6);
	}
	/** Confetti falling over the field (the clear). */
	confetti(w, colours, count = 40) {
		const n = this.n(count);
		for (let i = 0; i < n; i++) this.add({
			x: Math.random() * w,
			y: -.5 - Math.random() * 2,
			vx: (Math.random() - .5) * 2,
			vy: 2 + Math.random() * 3,
			life: 2 + Math.random(),
			colour: colours[i % colours.length],
			size: .14,
			kind: "confetti",
			gravity: 0,
			spin: Math.random() * 6
		});
	}
	update(dt, plane, now) {
		for (const p of this.particles) {
			p.life -= dt;
			p.x += p.vx * dt;
			p.y += p.vy * dt;
			p.vy += p.gravity * dt;
			if (p.kind === "smoke") {
				p.vx *= .97;
				p.vy *= .97;
			}
		}
		this.particles = this.particles.filter((p) => p.life > 0);
		for (const s of this.starFlies) {
			s.delay -= dt;
			if (s.delay > 0) continue;
			s.t += dt;
			const k = Math.min(1, dt * 7 + s.t * .4);
			s.x += (plane.x - s.x) * k;
			s.y += (plane.y - s.y) * k;
			if (Math.abs(s.x - plane.x) + Math.abs(s.y - plane.y) < .45 || s.t > 1.2) {
				s.t = 99;
				this.sparkle(plane.x, plane.y - .2, now);
			}
		}
		this.starFlies = this.starFlies.filter((s) => s.t < 90);
		for (const t of this.texts) {
			t.life -= dt;
			t.y -= dt * 1.1;
		}
		this.texts = this.texts.filter((t) => t.life > 0);
		for (const r of this.rings) r.life -= dt;
		this.rings = this.rings.filter((r) => r.life > 0);
		this.crackle = Math.max(0, this.crackle - dt);
	}
	draw(ctx, v, plane, time) {
		ctx.save();
		for (const r of this.rings) {
			const k = 1 - r.life / r.max;
			ctx.globalAlpha = (1 - k) * .85;
			ctx.strokeStyle = r.colour;
			ctx.lineWidth = Math.max(1.5, v.T * .07 * (1 - k));
			ctx.beginPath();
			ctx.arc(v.x(r.x), v.y(r.y), Math.max(1, r.r * k * v.T), 0, Math.PI * 2);
			ctx.stroke();
		}
		for (const p of this.particles) {
			const k = Math.max(0, p.life / p.max);
			ctx.globalAlpha = p.kind === "smoke" ? k * .5 : k;
			ctx.fillStyle = p.colour;
			ctx.strokeStyle = p.colour;
			const px = v.x(p.x);
			const py = v.y(p.y);
			if (p.kind === "dash") {
				ctx.lineWidth = Math.max(1.5, p.size * v.T);
				ctx.lineCap = "round";
				ctx.beginPath();
				ctx.moveTo(px, py);
				ctx.lineTo(px - p.vx * .03 * v.T, py - p.vy * .03 * v.T);
				ctx.stroke();
			} else if (p.kind === "confetti") {
				ctx.save();
				ctx.translate(px, py);
				ctx.rotate(p.spin + time * 4);
				ctx.fillRect(-p.size * v.T, -p.size * v.T * .5, p.size * v.T * 2, p.size * v.T);
				ctx.restore();
			} else {
				ctx.beginPath();
				ctx.arc(px, py, Math.max(1, p.size * v.T * (p.kind === "smoke" ? 2 - k : .5 + k * .5)), 0, Math.PI * 2);
				ctx.fill();
			}
		}
		for (const s of this.starFlies) {
			if (s.delay > 0) continue;
			ctx.globalAlpha = 1;
			star(ctx, v.x(s.x), v.y(s.y), s.size * v.T, time * 3 + s.x);
		}
		if (this.crackle > 0) {
			ctx.globalAlpha = Math.min(1, this.crackle * 3);
			ctx.strokeStyle = "#bff3ff";
			ctx.lineWidth = Math.max(1.5, v.T * .05);
			ctx.lineJoin = "round";
			const cx = v.x(plane.x);
			const cy = v.y(plane.y);
			for (let i = 0; i < 6; i++) {
				const a = i / 6 * Math.PI * 2 + time * 9;
				const r0 = v.T * .55;
				ctx.beginPath();
				ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
				ctx.lineTo(cx + Math.cos(a + .2) * r0 * 1.25, cy + Math.sin(a + .2) * r0 * 1.25);
				ctx.lineTo(cx + Math.cos(a + .08) * r0 * 1.45, cy + Math.sin(a + .08) * r0 * 1.45);
				ctx.stroke();
			}
		}
		for (const t of this.texts) {
			const k = t.life / t.max;
			ctx.globalAlpha = Math.min(1, k * 2);
			ctx.font = `900 ${Math.round(v.T * (t.big ? .55 : .4))}px system-ui, sans-serif`;
			ctx.textAlign = "center";
			ctx.lineWidth = Math.max(3, v.T * .1);
			ctx.strokeStyle = "rgba(20, 20, 60, 0.85)";
			ctx.lineJoin = "round";
			ctx.strokeText(t.text, v.x(t.x), v.y(t.y));
			ctx.fillStyle = t.colour;
			ctx.fillText(t.text, v.x(t.x), v.y(t.y));
		}
		ctx.restore();
	}
};
/** A five-point star (the stars you collect). */
function star(ctx, x, y, r, rot = 0) {
	ctx.save();
	ctx.translate(x, y);
	ctx.rotate(rot * .3);
	ctx.beginPath();
	for (let i = 0; i < 10; i++) {
		const a = i / 10 * Math.PI * 2 - Math.PI / 2;
		const rr = i % 2 === 0 ? r : r * .45;
		ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
	}
	ctx.closePath();
	ctx.fillStyle = "#ffd93b";
	ctx.strokeStyle = "#b87a00";
	ctx.lineWidth = Math.max(1, r * .18);
	ctx.lineJoin = "round";
	ctx.fill();
	ctx.stroke();
	ctx.restore();
}
function layoutFor(w, h) {
	const T = Math.max(1, Math.min(w / 9, h / 16));
	const ox = (w - 9 * T) / 2;
	return {
		w,
		h,
		T,
		ox,
		oy: (h - 16 * T) / 2,
		panels: ox >= 150
	};
}
var hash = (a, b) => {
	let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) | 0;
	h = Math.imul(h ^ h >>> 13, 1274126177);
	return ((h ^ h >>> 16) >>> 0) / 4294967296;
};
var PALETTES = {
	1: {
		seaTop: "#3fc6e6",
		seaBottom: "#2a95d0",
		halo: "rgba(210, 255, 250, 0.55)",
		sand: "#f6e4a4",
		grass: "#92d95c",
		grassDark: "#6fbf45",
		bush: "#3f9d3a",
		bushLight: "#62bb4a",
		rock: "#a89f90"
	},
	2: {
		seaTop: "#38b3c2",
		seaBottom: "#1f86a6",
		halo: "rgba(200, 245, 235, 0.5)",
		sand: "#e8dca0",
		grass: "#6fc24f",
		grassDark: "#559e3e",
		bush: "#2d8038",
		bushLight: "#4ea34a",
		rock: "#8f9a86"
	},
	3: {
		seaTop: "#2c8dba",
		seaBottom: "#1b5a90",
		halo: "rgba(215, 235, 250, 0.45)",
		sand: "#d9ccbd",
		grass: "#8f8a78",
		grassDark: "#6e6a5d",
		bush: "#5d7a45",
		bushLight: "#7a9658",
		rock: "#6c5a52"
	},
	4: {
		seaTop: "#2fb8b0",
		seaBottom: "#13707e",
		halo: "rgba(190, 250, 230, 0.5)",
		sand: "#efe0a8",
		grass: "#5fbf7a",
		grassDark: "#3f9a5c",
		bush: "#2f7a4a",
		bushLight: "#4fa86a",
		rock: "#8a9a8a"
	},
	5: {
		seaTop: "#5a7aa8",
		seaBottom: "#33476e",
		halo: "rgba(200, 215, 240, 0.4)",
		sand: "#cfc59a",
		grass: "#8fae5a",
		grassDark: "#6f8c45",
		bush: "#4f6a3a",
		bushLight: "#6f8a4a",
		rock: "#6a6a78"
	},
	6: {
		seaTop: "#8fd0ea",
		seaBottom: "#4a8ab8",
		halo: "rgba(240, 250, 255, 0.6)",
		sand: "#f4f8ff",
		grass: "#e6f0fa",
		grassDark: "#c6d8ea",
		bush: "#a8c0d8",
		bushLight: "#d0e0f0",
		rock: "#8a98a8"
	},
	7: {
		seaTop: "#c87a4a",
		seaBottom: "#8a4a2a",
		halo: "rgba(250, 210, 170, 0.45)",
		sand: "#f0c890",
		grass: "#d8945a",
		grassDark: "#b06a3a",
		bush: "#8a5a2a",
		bushLight: "#a87040",
		rock: "#7a4030"
	},
	8: {
		seaTop: "#6a7080",
		seaBottom: "#3a4050",
		halo: "rgba(220, 200, 180, 0.35)",
		sand: "#a89a88",
		grass: "#8a7a6a",
		grassDark: "#6a5a4a",
		bush: "#5a4a3a",
		bushLight: "#7a6a5a",
		rock: "#4a4048"
	},
	9: {
		seaTop: "#24306a",
		seaBottom: "#101838",
		halo: "rgba(170, 190, 255, 0.35)",
		sand: "#b8b8c8",
		grass: "#4a6a7a",
		grassDark: "#3a5060",
		bush: "#2a4050",
		bushLight: "#3a5868",
		rock: "#505068"
	},
	10: {
		seaTop: "#b8d8ff",
		seaBottom: "#7aa8e8",
		halo: "rgba(255, 255, 255, 0.6)",
		sand: "#ffffff",
		grass: "#c8b8e8",
		grassDark: "#a898d0",
		bush: "#8a6ab8",
		bushLight: "#a88ad0",
		rock: "#6a5a8a"
	}
};
var FEATURES = {
	1: ["none"],
	2: ["river", "hills"],
	3: ["volcano", "snow"],
	4: ["none"],
	5: ["hills"],
	6: ["snow"],
	7: ["hills"],
	8: ["none"],
	9: ["none"],
	10: ["none"]
};
var CH = 9;
var CLOUD_CH = 13;
var SPARK_CH = 7;
var Scene = class {
	layout = layoutFor(390, 844);
	dpr = 1;
	islands = /* @__PURE__ */ new Map();
	sector;
	seed;
	pal;
	dark;
	darkLayer = null;
	constructor(course) {
		this.sector = course.def.sector;
		this.dark = course.def.dark === true;
		this.seed = course.def.n * 7919;
		this.pal = PALETTES[this.sector];
	}
	resize(w, h, dpr) {
		this.layout = layoutFor(w, h);
		this.dpr = dpr;
	}
	get T() {
		return this.layout.T;
	}
	/** Field point to canvas pixel and back. */
	toScreen() {
		const { ox, oy, T } = this.layout;
		return {
			x: (fx) => ox + fx * T,
			y: (fy) => oy + fy * T,
			T
		};
	}
	toField(px, py) {
		const { ox, oy, T } = this.layout;
		return {
			x: (px - ox) / T,
			y: (py - oy) / T
		};
	}
	chunk(k) {
		let list = this.islands.get(k);
		if (list) return list;
		list = [];
		const s = this.seed;
		const count = 1 + (hash(k, s + 1) < .65 ? 1 : 0) + (hash(k, s + 2) < .3 ? 1 : 0);
		if (k < 0) {
			this.islands.set(k, list);
			return list;
		}
		for (let i = 0; i < count; i++) {
			const r = (this.sector === 3 ? 1.4 : 1.1) + hash(k, s + 30 + i) * 1.9;
			const n = 11;
			const rad = [];
			for (let j = 0; j < n; j++) rad.push(.8 + hash(k * 13 + j, s + 40 + i) * .42);
			const trees = [];
			const nt = 5 + Math.floor(hash(k, s + 50 + i) * 6);
			for (let t = 0; t < nt; t++) {
				const a = hash(k * 31 + t, s + 60 + i) * TAU;
				const d = Math.sqrt(hash(k * 17 + t, s + 70 + i)) * .62;
				trees.push({
					dx: Math.cos(a) * d,
					dy: Math.sin(a) * d,
					s: .14 + hash(k + t, s + 80 + i) * .14,
					tone: hash(k + t * 3, s + 90 + i)
				});
			}
			const roll = hash(k, s + 100 + i);
			const options = FEATURES[this.sector];
			const feature = this.sector === 2 ? roll < .5 ? "river" : "hills" : this.sector === 3 ? roll < .45 ? "volcano" : "snow" : options[Math.floor(roll * options.length) % options.length];
			list.push({
				cx: hash(k, s + 10 + i) * 10 - .5,
				wy: (k + hash(k, s + 20 + i)) * CH,
				r,
				rad,
				trees,
				feature,
				riverTilt: hash(k, s + 110 + i) - .5
			});
		}
		this.islands.set(k, list);
		return list;
	}
	draw(ctx, f) {
		const { w, h, T, ox, panels } = this.layout;
		const s = f.state;
		const v = this.toScreen();
		const scroll = s.scroll;
		ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
		ctx.clearRect(0, 0, w, h);
		ctx.save();
		ctx.translate(f.shakeX, f.shakeY);
		this.drawSea(ctx, w, h, scroll, f.time, v);
		if (panels) {
			const span = 9 * T;
			if (!this.drawSideStrips(ctx, scroll, v, h)) {
				const cols = Math.ceil(ox / span);
				for (let n = -cols; n <= cols; n++) {
					if (n === 0) continue;
					const dx = n * span;
					const shift = n * 5.3;
					const sv = {
						x: (fx) => v.x(fx) + dx,
						y: v.y,
						T
					};
					this.drawGroundLayer(ctx, scroll + shift, sv, w, h);
					this.drawClouds(ctx, scroll + shift, sv, 1.35, .6, f.time, false);
				}
			}
			ctx.fillStyle = "rgba(4, 22, 44, 0.34)";
			ctx.fillRect(-20, -20, ox + 20, h + 40);
			ctx.fillRect(ox + span, -20, w - ox - span + 20, h + 40);
			for (const ex of [ox, ox + span]) {
				const g = ctx.createLinearGradient(ex - T * .35, 0, ex + T * .35, 0);
				g.addColorStop(0, "rgba(255, 255, 255, 0)");
				g.addColorStop(.5, "rgba(255, 255, 255, 0.28)");
				g.addColorStop(1, "rgba(255, 255, 255, 0)");
				ctx.fillStyle = g;
				ctx.fillRect(ex - T * .35, -20, T * .7, h + 40);
			}
			ctx.beginPath();
			ctx.rect(ox, -20, span, h + 40);
			ctx.clip();
		}
		this.drawGroundLayer(ctx, scroll, v, w, h);
		this.drawClouds(ctx, scroll, v, 1.35, .6, f.time, false);
		this.drawHazards(ctx, s, v, f.time, false);
		for (const foe of s.foes) {
			if (!ENEMIES[foe.kind].ground) continue;
			const p = {
				x: v.x(foe.x),
				y: v.y(foe.y)
			};
			if (p.y < -T * 2 || p.y > h + T * 2) continue;
			drawGround(ctx, p.x, p.y, T, look(foe), Math.atan2(s.y - foe.y, s.x - foe.x), f.time);
		}
		for (const m of s.foes) {
			if (m.kind !== "fixer" || m.hp <= 0) continue;
			for (const o of s.foes) {
				if (o === m || o.kind === "crate" || o.kind === "fixer" || o.hp <= 0 || o.hp >= o.maxHp) continue;
				if ((o.x - m.x) * (o.x - m.x) + (o.y - m.y) * (o.y - m.y) >= FIXER.r * FIXER.r) continue;
				ctx.save();
				ctx.strokeStyle = "rgba(120, 255, 150, 0.7)";
				ctx.lineWidth = Math.max(2, T * .06);
				ctx.setLineDash([T * .12, T * .1]);
				ctx.beginPath();
				ctx.moveTo(v.x(m.x), v.y(m.y));
				ctx.lineTo(v.x(o.x), v.y(o.y));
				ctx.stroke();
				ctx.restore();
			}
		}
		let crateSeen = false;
		for (const foe of s.foes) {
			if (ENEMIES[foe.kind].ground) continue;
			const px = v.x(foe.x);
			const py = v.y(foe.y);
			if (foe.wait > 0) {
				drawBelowWarning(ctx, px, v.y(16), T, f.time);
				continue;
			}
			if (foe.kind === "crate") {
				drawCrate(ctx, px, py, T, {
					hurt: foe.hurt,
					hp: foe.hp,
					maxHp: foe.maxHp,
					time: f.time,
					glow: true
				});
				if (f.arrowCrate && !crateSeen && foe.y > .2) {
					crateSeen = true;
					drawArrow(ctx, px, py, T, f.time);
				}
				continue;
			}
			drawSwarm(ctx, px, py, T, look(foe), f.time);
		}
		this.drawBoss(ctx, s, v, f);
		if (this.dark) this.drawDark(ctx, s, v, w, h);
		this.drawHazards(ctx, s, v, f.time, true);
		const beam = laserBeam(s);
		if (beam) drawLaser(ctx, v.x(beam.x), v.y(beam.y0), v.y(beam.y1), beam.w * T, f.time);
		for (const b of s.bullets) drawPlayerShot(ctx, v.x(b.x), v.y(b.y), T, b.vx, b.vy, b.kind);
		for (const d of s.drops) star(ctx, v.x(d.x), v.y(d.y), T * .22, f.time * 3 + d.x);
		const wing = wingPositions(s);
		if (s.outcome !== "limped" || f.limp !== null) {
			const flicker = planeSafe(s) && s.outcome === "flying" && Math.floor(f.time * 14) % 2 === 0 ? .5 : 1;
			const py = s.y + (f.limp ?? 0) * 2.2;
			for (const wm of wing) drawFalcon(ctx, v.x(wm.x), v.y(wm.y + (f.limp ?? 0) * 2.2), T, {
				bank: f.bank,
				time: f.time,
				scale: .55,
				wing: true,
				alpha: flicker
			});
			drawFalcon(ctx, v.x(s.x), v.y(py), T, {
				paint: s.loadout.paint,
				bank: f.limp !== null ? Math.sin(f.limp * 6) * .7 : f.bank,
				time: f.time,
				alpha: flicker
			});
		}
		for (const sh of s.shots) drawEnemyShot(ctx, v.x(sh.x), v.y(sh.y), T, f.time, sh.kind);
		f.fx.draw(ctx, v, {
			x: s.x,
			y: s.y
		}, f.time);
		this.drawClouds(ctx, scroll, v, 2.1, .16, f.time, true);
		if (s.outcome === "flying" && planeSafe(s)) {
			ctx.save();
			ctx.strokeStyle = "rgba(190, 240, 255, 0.55)";
			ctx.lineWidth = Math.max(2, T * .05);
			ctx.beginPath();
			ctx.arc(v.x(s.x), v.y(s.y), T * .62, 0, TAU);
			ctx.stroke();
			ctx.restore();
		}
		if (f.hurt > 0) {
			ctx.save();
			const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .3, w / 2, h / 2, Math.max(w, h) * .75);
			g.addColorStop(0, "rgba(255, 60, 40, 0)");
			g.addColorStop(1, `rgba(255, 60, 40, ${.45 * f.hurt})`);
			ctx.fillStyle = g;
			ctx.fillRect(-20, -20, w + 40, h + 40);
			ctx.restore();
		}
		if (f.bombWhite > 0) {
			ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(.9, f.bombWhite)})`;
			ctx.fillRect(-20, -20, w + 40, h + 40);
		}
		ctx.restore();
	}
	drawSea(ctx, w, h, scroll, time, v) {
		const g = ctx.createLinearGradient(0, 0, 0, h);
		g.addColorStop(0, this.pal.seaTop);
		g.addColorStop(1, this.pal.seaBottom);
		ctx.fillStyle = g;
		ctx.fillRect(-20, -20, w + 40, h + 40);
		const top = Math.floor((scroll - (h - this.layout.oy) / this.T - 2) / SPARK_CH);
		const bottom = Math.ceil((scroll + this.layout.oy / this.T + 2) / SPARK_CH);
		ctx.lineCap = "round";
		for (let k = top; k <= bottom; k++) for (let i = 0; i < 7; i++) {
			const wy = (k + hash(k, this.seed + 200 + i)) * SPARK_CH;
			const x = hash(k, this.seed + 210 + i) * (w / this.T + 2) - 1 - this.layout.ox / this.T;
			ctx.strokeStyle = `rgba(255, 255, 255, ${.15 + .35 * (.5 + .5 * Math.sin(time * 2 + i * 1.7 + k))})`;
			ctx.lineWidth = Math.max(1.5, this.T * .045);
			const px = v.x(x);
			const py = v.y(scroll - wy);
			ctx.beginPath();
			ctx.moveTo(px, py);
			ctx.lineTo(px + this.T * .3, py);
			ctx.stroke();
		}
	}
	/**
	* Wide screens with a painted ground: each side shows ONE copy of the strip, mirrored at the field's edge (so the land
	* carries straight on across the edge) and drawn SIDE_ZOOM times bigger and softly blurred, like land seen out of focus.
	* The river or coast never repeats side by side (James, 17 Dec 2026: River Valley looked tiled). False: nothing painted.
	*/
	drawSideStrips(ctx, scroll, v, h) {
		const img = groundPicture(this.sector);
		if (!img || !groundUrl(this.sector)) return false;
		const Z = 2.4;
		const T = this.T;
		const span = 9 * T;
		const tileW = span * Z;
		const tileH = img.naturalHeight / img.naturalWidth * tileW;
		const x0 = v.x(0);
		const off = (scroll * T % tileH + tileH) % tileH;
		ctx.save();
		if ("filter" in ctx) ctx.filter = `blur(${Math.max(2, Math.round(T * .12))}px)`;
		for (const side of [-1, 1]) {
			ctx.save();
			ctx.beginPath();
			if (side < 0) ctx.rect(-20, -20, x0 + 20, h + 40);
			else ctx.rect(x0 + span, -20, this.layout.w - x0 - span + 20, h + 40);
			ctx.clip();
			const edge = side < 0 ? x0 : x0 + span;
			ctx.translate(edge, 0);
			ctx.scale(-1, 1);
			const sx = side < 0 ? 0 : -tileW;
			for (let y = -tileH + off - tileH; y < h + tileH; y += tileH) ctx.drawImage(img, sx, y, tileW, tileH + 1);
			ctx.restore();
		}
		ctx.restore();
		return true;
	}
	drawGroundLayer(ctx, scroll, v, w, h) {
		const img = groundPicture(this.sector);
		if (img && groundUrl(this.sector)) {
			const tileH = img.naturalHeight / img.naturalWidth * 9;
			const off = (scroll % tileH + tileH) % tileH;
			const x0 = v.x(0);
			const span = 9 * this.T;
			for (let y = -tileH + off; y < 16 + (h - this.layout.oy) / this.T + tileH; y += tileH) ctx.drawImage(img, x0, v.y(y), span, tileH * this.T + 1);
			return;
		}
		const T = this.T;
		const wyTop = scroll + this.layout.oy / T + 4;
		const wyBottom = scroll - (h - this.layout.oy) / T - 4;
		const k0 = Math.floor(wyBottom / CH) - 1;
		const k1 = Math.ceil(wyTop / CH);
		for (let k = k0; k <= k1; k++) for (const isl of this.chunk(k)) this.drawIsland(ctx, isl, v, scroll);
	}
	blob(ctx, isl, scale) {
		const n = isl.rad.length;
		const pts = isl.rad.map((rr, j) => {
			const a = j / n * TAU;
			return [Math.cos(a) * rr * isl.r * scale, Math.sin(a) * rr * isl.r * scale * .9];
		});
		ctx.beginPath();
		const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
		const m0 = mid(pts[n - 1], pts[0]);
		ctx.moveTo(m0[0], m0[1]);
		for (let j = 0; j < n; j++) {
			const m = mid(pts[j], pts[(j + 1) % n]);
			ctx.quadraticCurveTo(pts[j][0], pts[j][1], m[0], m[1]);
		}
		ctx.closePath();
	}
	drawIsland(ctx, isl, v, scroll) {
		const T = v.T;
		const px = v.x(isl.cx);
		const py = v.y(scroll - isl.wy);
		if (py < -isl.r * T * 2 || py > this.layout.h + isl.r * T * 2) return;
		const p = this.pal;
		ctx.save();
		ctx.translate(px, py);
		ctx.scale(T, T);
		ctx.lineJoin = "round";
		ctx.fillStyle = p.halo;
		this.blob(ctx, isl, 1.32);
		ctx.fill();
		ctx.fillStyle = p.sand;
		this.blob(ctx, isl, 1.12);
		ctx.fill();
		ctx.strokeStyle = "rgba(160, 120, 50, 0.45)";
		ctx.lineWidth = .04;
		ctx.stroke();
		ctx.fillStyle = p.grass;
		this.blob(ctx, isl, .95);
		ctx.fill();
		ctx.fillStyle = p.grassDark;
		ctx.globalAlpha = .45;
		ctx.save();
		ctx.translate(.12 * isl.r, .14 * isl.r);
		this.blob(ctx, isl, .62);
		ctx.fill();
		ctx.restore();
		ctx.globalAlpha = 1;
		if (isl.feature === "river") {
			ctx.strokeStyle = "#6fd0ee";
			ctx.lineWidth = .22;
			ctx.lineCap = "round";
			ctx.beginPath();
			ctx.moveTo(-isl.r * .9, -isl.r * .4 + isl.riverTilt);
			ctx.bezierCurveTo(-isl.r * .3, isl.r * .4, isl.r * .2, -isl.r * .5, isl.r * .9, isl.r * .35 + isl.riverTilt);
			ctx.stroke();
			ctx.strokeStyle = "rgba(255,255,255,0.6)";
			ctx.lineWidth = .05;
			ctx.stroke();
		} else if (isl.feature === "hills") for (let i = 0; i < 3; i++) {
			const hx = (i - 1) * isl.r * .35;
			ctx.fillStyle = i === 1 ? "#7fd05f" : "#5fb24a";
			ctx.beginPath();
			ctx.ellipse(hx, -.05 * isl.r, isl.r * .28, isl.r * .2, 0, 0, TAU);
			ctx.fill();
			ctx.fillStyle = "rgba(255,255,255,0.18)";
			ctx.beginPath();
			ctx.ellipse(hx - .08, -.12 * isl.r, isl.r * .12, isl.r * .07, 0, 0, TAU);
			ctx.fill();
		}
		else if (isl.feature === "snow") for (let i = 0; i < 3; i++) {
			const mx = (i - 1) * isl.r * .38;
			const mh = isl.r * (.62 - Math.abs(i - 1) * .12);
			const my = isl.r * .1;
			ctx.fillStyle = p.rock;
			ctx.beginPath();
			ctx.moveTo(mx - mh * .7, my);
			ctx.lineTo(mx, my - mh);
			ctx.lineTo(mx + mh * .7, my);
			ctx.closePath();
			ctx.fill();
			ctx.fillStyle = "#ffffff";
			ctx.beginPath();
			ctx.moveTo(mx - mh * .28, my - mh * .6);
			ctx.lineTo(mx, my - mh);
			ctx.lineTo(mx + mh * .28, my - mh * .6);
			ctx.lineTo(mx + mh * .1, my - mh * .5);
			ctx.lineTo(mx - mh * .08, my - mh * .62);
			ctx.closePath();
			ctx.fill();
			ctx.fillStyle = "rgba(0,0,0,0.16)";
			ctx.beginPath();
			ctx.moveTo(mx, my - mh);
			ctx.lineTo(mx + mh * .7, my);
			ctx.lineTo(mx + mh * .1, my);
			ctx.closePath();
			ctx.fill();
		}
		else if (isl.feature === "volcano") {
			const vh = isl.r * .8;
			ctx.fillStyle = "#6a463a";
			ctx.beginPath();
			ctx.moveTo(-vh * .95, isl.r * .2);
			ctx.lineTo(-vh * .3, -vh * .55);
			ctx.lineTo(vh * .3, -vh * .55);
			ctx.lineTo(vh * .95, isl.r * .2);
			ctx.closePath();
			ctx.fill();
			ctx.fillStyle = "rgba(0,0,0,0.2)";
			ctx.beginPath();
			ctx.moveTo(vh * .3, -vh * .55);
			ctx.lineTo(vh * .95, isl.r * .2);
			ctx.lineTo(vh * .2, isl.r * .2);
			ctx.closePath();
			ctx.fill();
			ctx.fillStyle = "#ff6a2a";
			ctx.beginPath();
			ctx.ellipse(0, -vh * .55, vh * .3, vh * .12, 0, 0, TAU);
			ctx.fill();
			ctx.fillStyle = "#ffd23a";
			ctx.beginPath();
			ctx.ellipse(0, -vh * .55, vh * .16, vh * .06, 0, 0, TAU);
			ctx.fill();
			ctx.fillStyle = "rgba(90, 80, 90, 0.5)";
			ctx.beginPath();
			ctx.arc(vh * .1, -vh * .85, vh * .2, 0, TAU);
			ctx.arc(vh * .3, -vh * 1.1, vh * .26, 0, TAU);
			ctx.fill();
		}
		for (const t of isl.trees) {
			const tx = t.dx * isl.r;
			const ty = t.dy * isl.r;
			const rr = t.s * (this.sector === 3 ? .8 : 1);
			ctx.fillStyle = "rgba(0,50,20,0.22)";
			ctx.beginPath();
			ctx.arc(tx + .05, ty + .07, rr, 0, TAU);
			ctx.fill();
			ctx.fillStyle = t.tone > .5 ? p.bush : p.bushLight;
			ctx.beginPath();
			ctx.arc(tx, ty, rr, 0, TAU);
			ctx.fill();
			ctx.fillStyle = "rgba(255,255,255,0.22)";
			ctx.beginPath();
			ctx.arc(tx - rr * .3, ty - rr * .3, rr * .42, 0, TAU);
			ctx.fill();
		}
		ctx.restore();
	}
	drawClouds(ctx, scroll, v, par, alpha, time, haze) {
		const T = v.T;
		const ps = scroll * par;
		const kk = haze ? CLOUD_CH * 1.5 : CLOUD_CH;
		const k0 = Math.floor((ps - (this.layout.h - this.layout.oy) / T - 4) / kk);
		const k1 = Math.ceil((ps + this.layout.oy / T + 4) / kk);
		ctx.save();
		for (let k = k0; k <= k1; k++) {
			const n = haze ? 1 : 2;
			for (let i = 0; i < n; i++) {
				const sd = this.seed + (haze ? 500 : 300) + i;
				if (hash(k, sd + 9) < .25) continue;
				const wy = (k + hash(k, sd)) * kk;
				const cx = hash(k, sd + 1) * 11 - 1.5 + Math.sin(time * .1 + k) * .2;
				const size = (haze ? 3 : .75) + hash(k, sd + 2) * (haze ? 2.4 : .9);
				const px = v.x(cx);
				const py = v.y(ps - wy);
				if (py < -T * size * 3 || py > this.layout.h + T * size * 3) continue;
				if (!haze) {
					ctx.fillStyle = "rgba(0, 70, 90, 0.1)";
					this.puffs(ctx, px + T * .7, py + T * 1, T * size, 1);
				}
				ctx.fillStyle = haze ? `rgba(255,255,255,${alpha})` : `rgba(255,255,255,${alpha})`;
				this.puffs(ctx, px, py, T * size, haze ? 1.6 : 1);
			}
		}
		ctx.restore();
	}
	puffs(ctx, x, y, s, stretch) {
		ctx.beginPath();
		ctx.arc(x - s * .5 * stretch, y + s * .1, s * .42, 0, TAU);
		ctx.arc(x, y - s * .12, s * .55, 0, TAU);
		ctx.arc(x + s * .55 * stretch, y + s * .08, s * .44, 0, TAU);
		ctx.arc(x + s * .1, y + s * .2, s * .4, 0, TAU);
		ctx.fill();
	}
	/** `top`: lightning, searchlights and cannon rows (over the flyers); otherwise the ground ones. */
	drawHazards(ctx, s, v, time, top) {
		const T = v.T;
		const flashOn = Math.floor(time * 8) % 2 === 0;
		for (const h of s.hazards) {
			const warning = h.warn > 0;
			if ((h.kind === "lightning" || h.kind === "searchlight" || h.kind === "cannon") !== top) continue;
			ctx.save();
			switch (h.kind) {
				case "whirlpool": {
					const r = HAZARDS.whirlpool.r * T;
					ctx.strokeStyle = warning ? "rgba(255, 255, 255, 0.5)" : "rgba(220, 250, 255, 0.85)";
					ctx.lineWidth = Math.max(2, T * .07);
					if (warning) ctx.setLineDash([T * .2, T * .15]);
					for (let i = 1; i <= 3; i++) {
						ctx.beginPath();
						ctx.arc(v.x(h.x), v.y(h.y), r * i / 3, time * (warning ? 1 : 4) + i, time * (warning ? 1 : 4) + i + TAU * .75);
						ctx.stroke();
					}
					break;
				}
				case "lightning": {
					const w = HAZARDS.lightning.half * 2 * T;
					if (warning) {
						ctx.fillStyle = flashOn ? "rgba(255, 240, 120, 0.35)" : "rgba(255, 240, 120, 0.12)";
						ctx.fillRect(v.x(h.x) - w / 2, v.y(0), w, 16 * T);
						ctx.strokeStyle = "rgba(255, 240, 120, 0.9)";
						ctx.setLineDash([T * .3, T * .2]);
						ctx.strokeRect(v.x(h.x) - w / 2, v.y(0), w, 16 * T);
					} else {
						ctx.fillStyle = "rgba(255, 255, 220, 0.9)";
						ctx.fillRect(v.x(h.x) - w / 2, v.y(0), w, 16 * T);
						ctx.strokeStyle = "#fff27a";
						ctx.lineWidth = Math.max(3, T * .12);
						ctx.beginPath();
						for (let y = 0; y <= 16; y += 1) ctx.lineTo(v.x(h.x) + (y % 2 === 0 ? -1 : 1) * w * .3, v.y(y));
						ctx.stroke();
					}
					break;
				}
				case "wind": {
					const half = HAZARDS.wind.half * T;
					ctx.fillStyle = warning ? "rgba(255, 255, 255, 0.08)" : "rgba(255, 255, 255, 0.16)";
					ctx.fillRect(v.x(0), v.y(h.y) - half, 9 * T, half * 2);
					ctx.strokeStyle = `rgba(255, 255, 255, ${warning ? .35 : .8})`;
					ctx.lineWidth = Math.max(2, T * .05);
					for (let i = 0; i < 6; i++) {
						const x = ((i * 1.7 + h.dir * time * 4) % 9 + 9) % 9;
						const y = h.y + (i * .53 % 1 - .5) * HAZARDS.wind.half * 1.6;
						ctx.beginPath();
						ctx.moveTo(v.x(x), v.y(y));
						ctx.lineTo(v.x(x) + h.dir * T * .7, v.y(y));
						ctx.stroke();
					}
					break;
				}
				case "devil": {
					const r = HAZARDS.devil.reach * T;
					ctx.globalAlpha = warning ? .35 : .85;
					ctx.strokeStyle = "#e0b070";
					ctx.lineWidth = Math.max(2, T * .1);
					for (let i = 0; i < 3; i++) {
						ctx.beginPath();
						ctx.arc(v.x(h.x), v.y(h.y) - i * T * .2, r * (1 - i * .25), time * 6 + i, time * 6 + i + TAU * .6);
						ctx.stroke();
					}
					break;
				}
				case "sparks":
					ctx.fillStyle = warning && flashOn ? "#ffb030" : "#5a4a48";
					ctx.strokeStyle = "#2a1a18";
					ctx.lineWidth = Math.max(2, T * .06);
					ctx.fillRect(v.x(h.x) - T * 1.3, v.y(16) - T * .5, T * 2.6, T * .5);
					ctx.strokeRect(v.x(h.x) - T * 1.3, v.y(16) - T * .5, T * 2.6, T * .5);
					if (warning) {
						ctx.fillStyle = "rgba(255, 160, 40, 0.18)";
						ctx.fillRect(v.x(h.x) - T * 1.4, v.y(10), T * 2.8, T * 6);
					}
					break;
				case "searchlight": {
					const x = beamX(h);
					const w = HAZARDS.searchlight.half * 2 * T;
					const g = ctx.createLinearGradient(0, v.y(0), 0, v.y(16));
					const a = warning ? .12 : h.cd > 0 ? .2 : .4;
					g.addColorStop(0, `rgba(255, 255, 210, ${a})`);
					g.addColorStop(1, `rgba(255, 255, 210, ${a * .4})`);
					ctx.fillStyle = h.cd > HAZARDS.searchlight.cooldown - 30 ? "rgba(255, 90, 70, 0.4)" : g;
					ctx.fillRect(v.x(x) - w / 2, v.y(0), w, 16 * T);
					break;
				}
				case "cannon": {
					const sx = h.dir > 0 ? v.x(0) : v.x(9);
					if (warning) {
						ctx.strokeStyle = flashOn ? "rgba(255, 70, 50, 0.9)" : "rgba(255, 70, 50, 0.35)";
						ctx.lineWidth = Math.max(2, T * .08);
						ctx.setLineDash([T * .3, T * .2]);
						ctx.beginPath();
						ctx.moveTo(v.x(0), v.y(h.y));
						ctx.lineTo(v.x(9), v.y(h.y));
						ctx.stroke();
						ctx.setLineDash([]);
					}
					ctx.fillStyle = "#4a3a68";
					ctx.strokeStyle = "#1a1030";
					ctx.beginPath();
					ctx.arc(sx, v.y(h.y), T * .45, 0, TAU);
					ctx.fill();
					ctx.stroke();
					break;
				}
			}
			ctx.restore();
		}
	}
	/** Night: dark everywhere but around the plane, lanterns and searchlights. Shots are drawn after, so they always show. */
	drawDark(ctx, s, v, w, h) {
		if (typeof document === "undefined") return;
		const layer = this.darkLayer ??= document.createElement("canvas");
		const pw = Math.ceil(w * this.dpr);
		const ph = Math.ceil(h * this.dpr);
		if (layer.width !== pw || layer.height !== ph) {
			layer.width = pw;
			layer.height = ph;
		}
		const lc = layer.getContext("2d");
		if (!lc) return;
		const T = v.T;
		lc.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
		lc.globalCompositeOperation = "source-over";
		lc.clearRect(0, 0, w, h);
		lc.fillStyle = "rgba(6, 10, 40, 0.62)";
		lc.fillRect(0, 0, w, h);
		lc.globalCompositeOperation = "destination-out";
		const hole = (x, y, r) => {
			const g = lc.createRadialGradient(x, y, r * .2, x, y, r);
			g.addColorStop(0, "rgba(0, 0, 0, 1)");
			g.addColorStop(1, "rgba(0, 0, 0, 0)");
			lc.fillStyle = g;
			lc.beginPath();
			lc.arc(x, y, r, 0, TAU);
			lc.fill();
		};
		hole(v.x(s.x), v.y(s.y), T * 3);
		for (const f of s.foes) if (f.kind === "lantern" && f.hp > 0) hole(v.x(f.x), v.y(f.y), T * 3.2);
		for (const hz of s.hazards) {
			if (hz.kind !== "searchlight") continue;
			const bw = HAZARDS.searchlight.half * 2 * T;
			lc.fillStyle = hz.warn > 0 ? "rgba(0, 0, 0, 0.3)" : "rgba(0, 0, 0, 0.8)";
			lc.fillRect(v.x(beamX(hz)) - bw / 2, v.y(0), bw, 16 * T);
		}
		ctx.save();
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.drawImage(layer, 0, 0);
		ctx.restore();
	}
	drawBoss(ctx, s, v, f) {
		const box = bossBox(s);
		if (!box || !s.boss) return;
		const T = v.T;
		const parts = bossParts(s);
		const b = s.boss;
		const ball = craneBall(s);
		if (ball) {
			ctx.save();
			ctx.strokeStyle = "#4a4048";
			ctx.lineWidth = Math.max(3, T * .1);
			ctx.setLineDash([T * .2, T * .1]);
			ctx.beginPath();
			ctx.moveTo(v.x(b.x), v.y(b.y + CRANE.drop));
			ctx.lineTo(v.x(ball.x), v.y(ball.y));
			ctx.stroke();
			ctx.setLineDash([]);
			if (ball.resting) {
				ctx.fillStyle = `rgba(255, 80, 60, ${.25 + .2 * Math.sin(f.time * 14)})`;
				ctx.beginPath();
				ctx.arc(v.x(ball.x), v.y(ball.y), ball.r * T * 1.5, 0, TAU);
				ctx.fill();
			}
			ctx.fillStyle = "#3a3440";
			ctx.strokeStyle = "#1a1020";
			ctx.beginPath();
			ctx.arc(v.x(ball.x), v.y(ball.y), ball.r * T, 0, TAU);
			ctx.fill();
			ctx.stroke();
			ctx.restore();
		}
		if (b.hidden) {
			if (b.kind === "drill") {
				const fade = b.move === 1 ? 1 - b.moveT / BURROW.sink : 0;
				if (fade > 0) {
					ctx.save();
					ctx.globalAlpha = fade;
					drawBossBody(ctx, b.kind, v.x(box.x), v.y(box.y), T, box.w, box.h, f.time, false);
					ctx.restore();
				}
				if (b.move === 3) {
					ctx.save();
					ctx.strokeStyle = `rgba(255, 200, 120, ${.5 + .4 * Math.sin(f.time * 16)})`;
					ctx.lineWidth = Math.max(3, T * .12);
					ctx.beginPath();
					ctx.arc(v.x(b.x), v.y(b.y), T * (1 + b.moveT / BURROW.rise) * 1.4, 0, TAU);
					ctx.stroke();
					ctx.restore();
				}
			} else if (b.kind === "owl") {
				if (b.move === 2) drawOwlEyes(ctx, v.x(b.x), v.y(b.y), T, v.y(16), f.time);
			}
		} else {
			drawBossBody(ctx, b.kind, v.x(box.x), v.y(box.y), T, box.w, box.h, f.time, false);
			for (const p of parts) drawBossPart(ctx, {
				...p,
				boss: b.kind
			}, v.x(p.x), v.y(p.y), T, Math.atan2(s.y - p.y, s.x - p.x), f.time);
		}
		if (!s.boss.beaten) {
			const def = BOSSES[s.boss.kind];
			const now = parts.filter((p) => p.phase === box.phase);
			const hp = now.reduce((n, p) => n + Math.max(0, p.hp), 0);
			const max = now.reduce((n, p) => n + p.maxHp, 0) || 1;
			const bx = v.x(9 / 2);
			const by = v.y(0) + T * .2;
			ctx.save();
			ctx.font = `900 ${Math.round(T * .34)}px system-ui, sans-serif`;
			ctx.textAlign = "center";
			ctx.lineWidth = Math.max(3, T * .08);
			ctx.strokeStyle = "rgba(30, 10, 60, 0.85)";
			ctx.fillStyle = "#ffffff";
			const label = `${def.name}${box.phases > 1 ? `  ·  ${box.phase}/${box.phases}` : ""}`;
			ctx.strokeText(label, bx, by + T * .3);
			ctx.fillText(label, bx, by + T * .3);
			hpBar(ctx, bx, by + T * .4, T * 5, hp / max, T);
			ctx.restore();
		}
	}
};
function look(foe) {
	return {
		kind: foe.kind,
		r: ENEMIES[foe.kind].r,
		hurt: foe.hurt,
		hp: foe.hp,
		maxHp: foe.maxHp,
		age: foe.age,
		mode: foe.mode,
		px: foe.x,
		py: foe.y,
		surface: surfaceMode(foe),
		shielded: foe.shielded
	};
}
//#endregion
//#region src/games/falcon/words.ts
/**
* Every fixed line Falcon Flight shows and Bella can say (docs/FALCON-PLAN.md section 5.7): Kea the hangar mechanic's guide
* and tips, How to play (its numbers read from shared/falcon/config.ts and gear.ts), prize banners, wave names and new things,
* and the results. The screens use these words, and voiceLines.ts builds the clip list from the same functions, so text and
* clips can't drift. Maths questions and changing numbers are never read aloud.
*/
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/falcon/";
var pct = (x) => `${Math.round(x * 100)} percent`;
/** Kea's lines in the guided first go (wave 1) and the first-time tips. */
var KEA = {
	hello: "Hi, I’m Kea! Drag anywhere to fly. The plane sits above your finger.",
	helloKeys: "Hi, I’m Kea! Use the arrow keys or W, A, S, D to fly.",
	guns: "Your guns fire by themselves. Just steer!",
	crate: "Shoot the yellow crate for a prize!",
	paused: "The game is paused. Take your time.",
	shield: "Shield low! Dodge the red shots.",
	bomb: "Tap Bomb to clear every shot on the screen!",
	boss: "A boss! Shoot its guns first, then the glowing core.",
	special: "Your special weapon fires by itself too. Swap it any time in the Hangar.",
	hangar: "You’re all set. Tap Take off!",
	hangarShop: "Spend stars on better guns and a stronger shield. Each buy has one quick question.",
	gentle: "Gentle mode makes the red shots slower and softer. Gold needs normal mode.",
	skipped: "Guide skipped. You can replay it from How to play."
};
/** Short lines said in flight. */
var SHORT = {
	gunsUp: "Guns up!",
	shieldFixed: "Shield repaired!",
	bomb: "Bomb!",
	crateStars: "Not quite. Here are some stars.",
	bossBeaten: "You beat the boss!",
	bombed: "Boom!",
	clear: "Wave cleared!",
	limped: "Limping home…"
};
/**
* Kea's lines for the modes, Boss Rush and Endless Skies (docs/plans/falcon-areas/PLAN.md stage A.4). Short, no numbers, no maths.
*/
var KEA_MODE = {
	locked: "Beat the Swarm Queen to open Boss Rush and Endless Skies.",
	rushStart: "Boss Rush! Every boss in a row. Look after your shield!",
	rushNext: "Here comes the next boss!",
	rushDone: "You beat every boss in a row. Amazing!",
	rushLimped: "Great try! Next time, beat even more bosses.",
	endlessStart: "Endless Skies! Fly as far as you can.",
	checkpoint: "A checkpoint! Answer to top up your shield.",
	checkpointRight: "Shield topped up!",
	checkpointWrong: "No problem. Fly on!",
	endlessDone: "You flew the whole way. Incredible!",
	endlessLimped: "What a flight! Try to fly even further.",
	tryRush: "Try Boss Rush on the Far Islands map!"
};
/** The modes on the Far Islands map (screen words, not read aloud: they have numbers). */
var MODE_INFO = {
	rush: {
		name: "Boss Rush",
		icon: "👑",
		blurb: `All ${RUSH_BOSSES.length} bosses in a row on one shield. A supply crate comes between bosses.`
	},
	endless: {
		name: "Endless Skies",
		icon: "♾️",
		blurb: "Robots from every area, harder each minute. A maths checkpoint every minute tops up your shield."
	}
};
var PRIZE_LINE = {
	guns: SHORT.gunsUp,
	shield: SHORT.shieldFixed,
	bomb: SHORT.bomb,
	gate: KEA_MODE.checkpointRight
};
var PRIZE_SUB = {
	guns: "Stronger guns for the rest of the wave.",
	shield: `+40 shield.`,
	bomb: "One more bomb to use.",
	gate: `+${ENDLESS.shield} shield and ${ENDLESS.stars} bonus stars.`
};
/** "4:05" from whole seconds. */
var clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
var MEDAL_LINE = {
	gold: "Gold medal!",
	silver: "Silver medal!",
	bronze: "Bronze medal!"
};
var RESULT_LINES = {
	newGold: "A new gold medal!",
	newBest: "A new best!",
	newWave: "A new wave is open!",
	tomorrow: "Well done! The next wave opens tomorrow. One new wave opens each day.",
	limped: "You limped home, but you kept every star. Try again!",
	notChecked: "That flight couldn’t be checked, so it wasn’t saved.",
	shop: "Spend your stars in the Hangar."
};
var SECTOR_LINE = {
	1: "Sunny Bay: sea, sand and little islands.",
	2: "Bush Ranges: rivers, bush and green hills.",
	3: "Fire Mountain: snow peaks and volcanoes.",
	4: "Kelp Coast: kelp forests, whales and old shipwrecks.",
	5: "Thunder Plains: storm clouds and wild lightning.",
	6: "Frozen South: pack ice, penguins and icy wind.",
	7: "Red Canyon: red rock, sand and dust devils.",
	8: "Scrap City: the Swarm’s factories and chimneys.",
	9: "Moonlight Bay: a dark bay under the moon.",
	10: "Swarm Sky Fortress: the Swarm Queen’s home in the clouds."
};
/** What is new in each Far Islands area, shown on the map (words on the screen, not read aloud). */
var SECTOR_NEW = {
	4: "New: Bubble Subs and whirlpools",
	5: "New: Spark Kites and lightning",
	6: "New: Ice Skaters and icy wind",
	7: "New: Burrowers and dust devils",
	8: "New: Fix-it Drones and chimney sparks",
	9: "New: Lantern Drones and searchlights",
	10: "New: Shield Bots and cannon rows"
};
/**
* Kea's hint the first time a new robot or hazard shows up in a flight (Far Islands). The key is the robot's or hazard's kind;
* `below` is the first robot that flies up from the bottom edge. No maths and no numbers in any of them.
*/
var KEA_ROBOT = {
	sub: "Bubble Subs only take hits while they are up. Wait for the bubbles!",
	kite: "Spark Kites leave a crackling trail. Keep clear of the sparks!",
	skater: "Ice Skaters slide fast. Shoot them as they zoom past.",
	burrower: "Burrowers hide in the sand. Shoot them when they pop up!",
	fixer: "Fix-it Drones heal hurt robots nearby. Pop them first!",
	lantern: "Lantern Drones light up the dark around them.",
	shieldbot: "Shield Bots protect the robots near them. Pop the Shield Bot first!",
	below: "Some robots fly up from below. Watch the bottom edge!"
};
var KEA_HAZARD = {
	whirlpool: "A whirlpool pulls your plane in. Fly out of the swirl!",
	lightning: "Lightning! When a column flashes, move away.",
	wind: "Icy wind pushes you sideways. Steer against it!",
	devil: "Dust devils push you away. Keep your distance.",
	sparks: "Sparks rise from the chimneys after a flash. Move aside!",
	searchlight: "Searchlights call more drones if they see you.",
	cannon: "Cannons flash first, then fire a line of shots."
};
/** Kea cheers after each Far Islands boss. The Swarm Queen's is the happy ending: the Swarm turns friendly. */
var KEA_CHEER = {
	octopus: "Great job! The Iron Octopus is down!",
	stormkite: "Wow! You tamed the Storm Kite!",
	walrus: "The Walrus Plough has stopped. Nice flying!",
	drill: "You stopped the Sand Drill. Brilliant!",
	crane: "The Mega Crane has fallen. Well done!",
	owl: "You caught the Owl-bot in the dark. Amazing!",
	queen: "The Queen is beaten! The Swarm is friendly now. They just wanted friends!"
};
/** One short story line on the first wave of each Far Islands area (the Swarm flees, the Queen, the happy ending comes after). */
var KEA_STORY = {
	4: "The Swarm is running away across the sea! Follow them to the Kelp Coast.",
	5: "The Swarm is hiding in the storm clouds. Hold on tight!",
	6: "The Swarm flew far south, over the ice.",
	7: "The Swarm is digging into the red canyon.",
	8: "The Swarm’s factories! Someone is giving the orders here.",
	9: "It is dark in the bay. The Swarm keeps going.",
	10: "This is the Swarm Queen’s fortress. She is waiting for you!"
};
/** How to play, one block per heading. Every number comes from the game's settings. */
function howToPlay() {
	const shield = SHIELD_BY_LEVEL.join(", ");
	const specials = GEAR.filter((g) => g.slot === "special").map((g) => g.name).join(", ");
	return [
		{
			id: "fly",
			title: "Fly",
			text: "Drag anywhere on the screen. The plane flies to just above your finger. With a mouse, hold the button and move. On a keyboard, use the arrow keys or W, A, S, D."
		},
		{
			id: "guns",
			title: "Guns",
			text: "Your guns fire by themselves, so you only steer. Pop the purple Swarm robots to make stars. Stars fly to your plane and you keep them."
		},
		{
			id: "shield",
			title: "Shield",
			text: `Red shots and bumping a robot wear your shield down. It starts at ${SHIELD_BY_LEVEL[0]}. If it hits zero you limp home. You still keep every star.`
		},
		{
			id: "bombs",
			title: "Bombs",
			text: `Tap Bomb, or press B or Shift. A bomb wipes out every enemy shot and hurts everything on the screen. You can hold 5 at most.`
		},
		{
			id: "crates",
			title: "Supply crates",
			text: `Shoot a yellow crate to open it. The game stops and asks one maths question. A right answer gives a prize for this wave: stronger guns, 40 shield back, or a bomb. A wrong answer shows the right one and gives 5 stars.`
		},
		{
			id: "bosses",
			title: "Bosses",
			text: "Every fourth wave ends with a boss. Knock off its guns first. Then the glowing core can be hurt. Bosses cost you shield but they can’t win."
		},
		{
			id: "medals",
			title: "Medals",
			text: `Clear a wave for bronze. Pop ${pct(SILVER_RATE)} of the Swarm for silver. Pop ${pct(GOLD_RATE)} and keep at least half your shield for gold. Gold needs normal mode.`
		},
		{
			id: "hangar",
			title: "The Hangar",
			text: `Spend stars on twin guns, ${specials}, shield plating (${shield}), bombs and wingmates. Each buy asks one quick question first. You can sell gear for half its price.`
		},
		{
			id: "far",
			title: "Far Islands gear",
			text: "Beat the Scrap King for a star magnet and a tail gun. Each new boss wins a paint job."
		},
		{
			id: "gentle",
			title: "Gentle mode",
			text: `Red shots fly at ${pct(GENTLE_SHOT)} speed and take ${pct(GENTLE_DAMAGE)} of the shield. Clearing a wave still opens the next one. Gold needs normal mode.`
		},
		{
			id: "modes",
			title: "Boss Rush and Endless Skies",
			text: "Beat the Swarm Queen to open Boss Rush and Endless Skies. Boss Rush is every boss in a row on one shield. In Endless Skies, a checkpoint every minute can top up your shield."
		},
		{
			id: "waves",
			title: "Forty waves",
			text: `12 waves in the Home Islands. Beat the Scrap King to open ${WAVES.length - 13 + 1} more in the Far Islands. One new wave opens each day. Replays of a beaten wave keep a quarter of their stars. You get 10 flights a day.`
		}
	];
}
/** Every next-step line the map can say (collection.ts nextStep), except ones with a changing star count. */
function nextStepLines() {
	return [
		`Fly wave 1: ${WAVES[0].name}`,
		...WAVES.slice(1).map((w) => `Fly wave ${w.n}: ${w.name}`),
		"A new wave opens tomorrow. Fly again for more stars!",
		...WAVES.map((w) => `Gold on ${w.name} needs 85% of the Swarm popped.`),
		...WAVES.map((w) => `Gold on ${w.name} needs half your shield left.`),
		"Every wave done with gold! You beat the Swarm Queen.",
		KEA_MODE.tryRush
	];
}
//#endregion
//#region src/games/falcon/hints.ts
/**
* Kea's Far Islands hints (words.ts): which wave first shows each new robot and hazard, and which hints a pupil has had.
* Nothing is saved for this: a hint counts as seen once the wave that first shows its thing has been cleared (so an old save
* works as it is), and during a session the screens remember what they showed (useSeenKinds). Keys: `robot-<kind>`
* (`robot-below` for the first robot that flies up from below), `hazard-<kind>`, `story-<area>`.
*/
var firstWave = null;
/** The first wave (number) that shows each hint's thing. */
function firsts() {
	if (firstWave) return firstWave;
	const m = /* @__PURE__ */ new Map();
	const note = (key, n) => {
		if (!m.has(key)) m.set(key, n);
	};
	for (const def of WAVES) {
		if (def.n < 13) continue;
		const course = buildCourse(def);
		for (const sp of course.spawns) {
			if (KEA_ROBOT[sp.kind]) note(`robot-${sp.kind}`, def.n);
			if (sp.below) note("robot-below", def.n);
		}
		for (const g of course.ground) if (KEA_ROBOT[g.kind]) note(`robot-${g.kind}`, def.n);
		for (const h of course.hazards) if (KEA_HAZARD[h.kind]) note(`hazard-${h.kind}`, def.n);
		if (def.boss?.kind === "stormkite") note("hazard-lightning", def.n);
	}
	for (const sector of Object.keys(KEA_STORY).map(Number)) {
		const first = WAVES.find((w) => w.sector === sector);
		if (first) m.set(`story-${sector}`, first.n);
	}
	firstWave = m;
	return m;
}
/** The hints already had, from what the pupil has cleared. */
function hintsSeenFrom(p) {
	const out = [];
	for (const [key, n] of firsts()) if (waveRecord(p, String(n)).clears > 0) out.push(key);
	return out;
}
/** The area story line this wave opens (its first wave), or null. */
var storyKey = (wave, sector) => firsts().get(`story-${sector}`) === wave ? `story-${sector}` : null;
//#endregion
//#region src/games/falcon/PlayScreen.tsx
/**
* The flight (docs/FALCON-PLAN.md sections 1 and 6): a full-window canvas, a fixed 60 Hz step loop, the shield, stars and
* bombs in side panels (or across the top on a phone), the shared question pop-up at every supply crate, and Kea's guide.
*
* The rules step 60 times a second whatever the screen does (real time is added up and spent in 1/60 s steps). Every step's
* input (makeMask: the plane's target point, the bomb button, whether a finger is down) is recorded, and the list goes to the
* server on finish, which replays it with its own crate marks (shared/falcon/engine.ts replayFlight). Steps are skipped only
* while nothing can happen: before the first touch, while paused, and while a crate's question is open; a skipped step is
* never recorded, so the replay sees exactly the steps played here.
*/
var STEP_MS = 1e3 / 60;
var MAX_STEPS_A_FRAME = 5;
/** How far above a finger the plane sits (field units), so a hand never covers it. */
var FINGER_OFFSET = 1.6;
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
/** The pupil's hands: a finger or mouse button down (the field point it is on) and the keys held. */
var Hands = class {
	down = false;
	/** Where the plane should fly, in field units (already lifted above a finger). */
	x = 0;
	y = 0;
	keys = /* @__PURE__ */ new Set();
	/** Steps the bomb bit stays on after a press (the rules fire on the step it turns on). */
	bombSteps = 0;
	pressBomb() {
		this.bombSteps = 3;
	}
	clear() {
		this.down = false;
		this.keys.clear();
		this.bombSteps = 0;
	}
	/** One step's input. With a key held, the target is one unit ahead of the plane, so it flies at full speed that way. */
	mask(plane) {
		const bomb = this.bombSteps > 0;
		if (bomb) this.bombSteps--;
		if (this.down) return makeMask(this.x, this.y, bomb, true);
		const dx = (this.keys.has("right") ? 1 : 0) - (this.keys.has("left") ? 1 : 0);
		const dy = (this.keys.has("down") ? 1 : 0) - (this.keys.has("up") ? 1 : 0);
		if (dx || dy) {
			const len = Math.sqrt(dx * dx + dy * dy);
			return makeMask(plane.x + dx / len * 1.2, plane.y + dy / len * 1.2, bomb, true);
		}
		return makeMask(plane.x, plane.y, bomb, false);
	}
	get active() {
		return this.down || this.keys.size > 0;
	}
};
/** The key's direction word (arrows and W, A, S, D), or null. */
function keyDirection(e) {
	const k = e.key.toLowerCase();
	if (k === "arrowleft" || k === "a") return "left";
	if (k === "arrowright" || k === "d") return "right";
	if (k === "arrowup" || k === "w") return "up";
	if (k === "arrowdown" || k === "s") return "down";
	return null;
}
/** The modes' HUD words for a state (empty for a wave). */
function modeHud(course, s, maths) {
	if (course.mode === "rush") return {
		mode: `Boss ${Math.min(RUSH_BOSSES.length, s.rushDown + (s.boss && !s.boss.beaten ? 1 : 0))}/${RUSH_BOSSES.length}`,
		next: ""
	};
	if (course.mode !== "endless") return {
		mode: "",
		next: ""
	};
	const flown = Math.floor(s.step / 60);
	const every = ENDLESS.checkpoint / 60;
	const left = every - flown % every;
	return {
		mode: clock(flown),
		next: maths && course.checkpointEvery > 0 && s.step < course.lengthSteps - ENDLESS.checkpoint ? `Checkpoint in ${clock(left)}` : ""
	};
}
function PlayScreen({ backend, start, guide = false, talk = () => void 0, onGuideDone, seen, markSeen, onFinished, onLeave, autopilot, speed = 1 }) {
	const course = (0, import_react.useMemo)(() => courseFor(start.wave, start.gentle, start.maths, start.seed) ?? buildCourse(WAVES[0], start.gentle), [
		start.wave,
		start.gentle,
		start.maths,
		start.seed
	]);
	const def = course.def;
	const mode = course.mode;
	const { soundOn } = useSound();
	const soundRef = (0, import_react.useRef)(soundOn);
	soundRef.current = soundOn;
	const rootRef = (0, import_react.useRef)(null);
	const stageRef = (0, import_react.useRef)(null);
	const canvasRef = (0, import_react.useRef)(null);
	const G = (0, import_react.useRef)(null);
	if (G.current === null) G.current = {
		state: newFlight(course, start.loadout, {
			firstFlight: start.firstFlight,
			maths: start.maths
		}),
		hands: new Hands(),
		masks: [],
		crateRight: [],
		paused: null,
		started: false,
		time: 0,
		shake: 0,
		hurt: 0,
		bank: 0,
		lastX: 0,
		limp: null,
		clear: null,
		reply: void 0,
		replied: false,
		finishing: false,
		cratesRight: 0,
		introDone: false,
		seenCrate: false,
		lowShield: false,
		guideStep: guide ? "hello" : "done",
		flyTime: 0,
		lastSound: {},
		lastHint: -99
	};
	const [hud, setHud] = (0, import_react.useState)({
		shield: start.loadout.shield,
		maxShield: SHIELD_BY_LEVEL[start.loadout.shield - 1] ?? 100,
		low: false,
		stars: 0,
		bombs: start.loadout.bombs,
		gun: start.loadout.guns,
		ready: true,
		boss: false,
		...modeHud(course, G.current.state, start.maths)
	});
	const [layout, setLayout] = (0, import_react.useState)(() => layoutFor(390, 844));
	const [question, setQuestion] = (0, import_react.useState)(null);
	const [menu, setMenu] = (0, import_react.useState)(false);
	const [banner, setBanner] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(null);
	const [savingWhy, setSavingWhy] = (0, import_react.useState)("");
	const [announce, setAnnounce] = (0, import_react.useState)("");
	const [guiding, setGuiding] = (0, import_react.useState)(guide);
	const [boss, setBoss] = (0, import_react.useState)(false);
	const guidingRef = (0, import_react.useRef)(guide);
	const talkRef = (0, import_react.useRef)(talk);
	talkRef.current = talk;
	const bannerTimer = (0, import_react.useRef)(void 0);
	const touchy = (0, import_react.useMemo)(() => typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches, []);
	const onFinishedRef = (0, import_react.useRef)(onFinished);
	onFinishedRef.current = onFinished;
	const sendRef = (0, import_react.useRef)(null);
	useMusic(boss ? "game-falcon-boss" : null, soundOn);
	const say = (text) => {
		talkRef.current(text);
		setAnnounce(text);
	};
	const tipsShown = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const showTip = (kind, text) => {
		if (tipsShown.current.has(kind) || seen?.(kind)) return;
		tipsShown.current.add(kind);
		markSeen?.([kind]);
		talkRef.current(text);
		setAnnounce(text);
	};
	const showBanner = (text, kind, sub, ms = 1700) => {
		setBanner({
			text,
			sub,
			kind,
			key: Date.now()
		});
		clearTimeout(bannerTimer.current);
		bannerTimer.current = setTimeout(() => setBanner(null), ms);
	};
	const skipGuide = () => {
		guidingRef.current = false;
		setGuiding(false);
		G.current.guideStep = "done";
		say(KEA.skipped);
		onGuideDone?.(true);
	};
	(0, import_react.useEffect)(() => {
		const down = (e) => {
			const g = G.current;
			const t = e.target;
			if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
			if (g.paused === "question") return;
			const k = e.key.toLowerCase();
			if (k === "p" || k === "escape") {
				e.preventDefault();
				if (g.paused === "menu") {
					g.paused = null;
					setMenu(false);
				} else if (g.paused === null && g.clear === null && g.limp === null) {
					g.paused = "menu";
					g.hands.clear();
					setMenu(true);
				}
				return;
			}
			if (g.paused) return;
			if (k === "b" || k === "shift") {
				e.preventDefault();
				g.hands.pressBomb();
				return;
			}
			const dir = keyDirection(e);
			if (!dir) return;
			if (t && /^(BUTTON|A)$/.test(t.tagName)) t.blur();
			e.preventDefault();
			g.hands.keys.add(dir);
		};
		const up = (e) => {
			const dir = keyDirection(e);
			if (dir) G.current.hands.keys.delete(dir);
		};
		const clear = () => G.current.hands.clear();
		const hide = () => {
			const g = G.current;
			if (document.hidden && g.paused === null && g.clear === null && g.limp === null) {
				g.paused = "menu";
				g.hands.clear();
				setMenu(true);
			}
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
		const scene = new Scene(course);
		const fx = new Fx(reduced);
		preload([
			"hero/falcon",
			"hero/falcon-bank",
			"hero/wingmate",
			"items/crate",
			"items/star",
			"guide/kea"
		]);
		const resize = () => {
			const r = stage.getBoundingClientRect();
			const dpr = Math.min(2, window.devicePixelRatio || 1);
			const w = Math.max(1, Math.round(r.width));
			const h = Math.max(1, Math.round(r.height));
			canvas.width = Math.round(w * dpr);
			canvas.height = Math.round(h * dpr);
			scene.resize(w, h, dpr);
			setLayout((o) => o.w === w && o.h === h ? o : scene.layout);
		};
		resize();
		const ro = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
		ro?.observe(stage);
		g.lastX = g.state.x;
		g.hands.x = g.state.x;
		g.hands.y = g.state.y;
		if (guide) say(touchy ? KEA.hello : KEA.helloKeys);
		else if (mode) say(mode === "rush" ? KEA_MODE.rushStart : KEA_MODE.endlessStart);
		else {
			const sk = storyKey(def.n, def.sector);
			if (sk && !seen?.(sk) && KEA_STORY[def.sector]) {
				markSeen?.([sk]);
				say(KEA_STORY[def.sector]);
			}
		}
		const rect = () => stage.getBoundingClientRect();
		const point = (e) => {
			const r = rect();
			const p = scene.toField(e.clientX - r.left, e.clientY - r.top);
			g.hands.x = p.x;
			g.hands.y = p.y - (e.pointerType === "mouse" ? 0 : FINGER_OFFSET);
		};
		const onDown = (e) => {
			if (e.target?.closest("[data-ffplay]") || g.paused) return;
			stage.setPointerCapture?.(e.pointerId);
			point(e);
			g.hands.down = true;
			e.preventDefault();
		};
		const onMove = (e) => {
			if (g.hands.down) point(e);
		};
		const onUp = () => {
			g.hands.down = false;
		};
		stage.addEventListener("pointerdown", onDown);
		stage.addEventListener("pointermove", onMove);
		stage.addEventListener("pointerup", onUp);
		stage.addEventListener("pointercancel", onUp);
		stage.addEventListener("lostpointercapture", onUp);
		const play = (s, gap = .08) => {
			if (!soundRef.current) return;
			if (g.time - (g.lastSound[s] ?? -1) < gap) return;
			g.lastSound[s] = g.time;
			playSound(s);
		};
		const snd = (name, vol = 1, pitch = 1) => {
			if (soundRef.current) sfx(name, {
				vol,
				pitch
			});
		};
		const warned = /* @__PURE__ */ new Set();
		let prevCd = {
			gun: g.state.gunCd,
			special: g.state.specialCd,
			wing: g.state.wingCd,
			tail: g.state.tailCd
		};
		const shake = (amount) => {
			if (!reduced) g.shake = Math.max(g.shake, amount);
		};
		const onEvent = (ev) => {
			const s = g.state;
			switch (ev.type) {
				case "shot":
					fx.muzzle(ev.x, ev.y + .3);
					break;
				case "hit":
					fx.hit(ev.x, ev.y);
					if (ev.kind === "shielded") snd("shieldPing");
					break;
				case "pop": {
					const big = ev.kind === "carrier" || ev.kind === "shooter" || ev.kind === "tank" || ev.kind === "boat" || ev.kind === "turret";
					fx.pop(ev.x, ev.y, big);
					snd(ev.kind === "carrier" ? "blastHuge" : big ? "popBig" : "popSmall");
					if (ev.kind === "carrier") shake(.2);
					break;
				}
				case "star":
					fx.stars(ev.x, ev.y, ev.amount ?? 1);
					if ((ev.amount ?? 0) >= 10) fx.text(ev.x, ev.y - .3, `+${ev.amount}`, "#ffe680", true);
					snd("star", (ev.amount ?? 1) >= 10 ? 1.3 : 1);
					break;
				case "bomb":
					fx.ring(ev.x, ev.y, "#ffffff", 9);
					fx.streaks(ev.x, ev.y, "#fff3a0", 24, 12);
					shake(.5);
					snd("bomb");
					showBanner(SHORT.bombed, "plain", void 0, 900);
					break;
				case "plane-hit":
					fx.shieldCrackle();
					g.hurt = 1;
					shake(ev.kind === "ram" ? .35 : .2);
					snd("hurt");
					break;
				case "boss-in":
					g.introDone = true;
					setBoss(true);
					showBanner(ev.name ?? "Boss", "boss", "Boss!", 2600);
					talkRef.current(ev.name ?? "");
					if (!guidingRef.current) setTimeout(() => showTip("boss", KEA.boss), 2700);
					snd("bossSiren");
					break;
				case "boss-part":
					fx.pop(ev.x, ev.y, true);
					shake(.3);
					snd("blastHuge", .9);
					break;
				case "boss-phase":
					fx.ring(ev.x, ev.y, "#ffd23a", 4);
					shake(.3);
					snd("bossPhase");
					break;
				case "boss-down":
					fx.firework(ev.x, ev.y, "#ffd23a");
					fx.firework(ev.x - 1.4, ev.y - .8, "#7be0ff");
					fx.firework(ev.x + 1.4, ev.y + .6, "#ff8fd0");
					shake(.7);
					showBanner(SHORT.bossBeaten, "boss", void 0, 2200);
					if (mode === "rush") {
						if (s.rushDown < RUSH_BOSSES.length) setTimeout(() => say(KEA_MODE.rushNext), 1400);
					} else if (ev.kind && KEA_CHEER[ev.kind] && !guidingRef.current) setTimeout(() => say(KEA_CHEER[ev.kind]), 1400);
					else talkRef.current(SHORT.bossBeaten);
					setBoss(false);
					snd("bossDown");
					break;
				case "burst":
					fx.burst(ev.x, ev.y, "#ff8a3a", 12, 4);
					snd("popBig");
					break;
				case "zap":
					shake(.25);
					snd("bossPhase", .8, 1.4);
					break;
				case "alarm":
					fx.ring(ev.x, ev.y, "#ff5a46", 2);
					snd("warn");
					break;
				case "heal":
					snd("heal");
					break;
				case "surface":
					snd("warn", .7, .75);
					break;
				case "crate": {
					if (ev.pending) {
						snd(ev.prize === "gate" ? "checkpoint" : "crateOpen");
						break;
					}
					const prize = ev.prize ?? "guns";
					if (prize === "gate" && !ev.right) {
						showBanner(KEA_MODE.checkpointWrong, "plain", void 0, 1500);
						talkRef.current(KEA_MODE.checkpointWrong);
						snd("crateWrong");
					} else if (ev.right) {
						g.cratesRight++;
						fx.streaks(ev.x, ev.y, "#ffd23a", 20, 8);
						fx.ring(ev.x, ev.y, "#ffd23a", 2.5);
						showBanner(PRIZE_LINE[prize], "good", PRIZE_SUB[prize]);
						talkRef.current(PRIZE_LINE[prize]);
						setAnnounce(PRIZE_LINE[prize]);
						snd("crateOpen");
						setTimeout(() => snd("crateRight"), 140);
						if (prize === "shield") setTimeout(() => snd("shieldUp"), 500);
					} else {
						showBanner(SHORT.crateStars, "plain", void 0, 1500);
						snd("crateWrong");
					}
					break;
				}
				case "flyoff":
					if (g.clear === null) {
						g.clear = 0;
						const line = mode === "rush" ? KEA_MODE.rushDone : mode === "endless" ? KEA_MODE.endlessDone : SHORT.clear;
						showBanner(line, "good", void 0, 2400);
						talkRef.current(line);
						fx.confetti(9, [
							"#ffd23a",
							"#ff8f24",
							"#7be0ff",
							"#ff8fd0",
							"#9bf06a"
						]);
						play("win");
					}
					break;
				case "limp": if (g.limp === null) {
					g.limp = 0;
					showBanner(SHORT.limped, "plain", void 0, 1800);
					talkRef.current(SHORT.limped);
					play("end");
				}
			}
		};
		const resolve = (right) => {
			const evs = resolveCrate(course, g.state, right);
			for (const e of evs) onEvent(e);
		};
		resolveRef.current = (right) => {
			g.crateRight[g.state.pendingCrate?.index ?? 0] = right;
			resolve(right);
			g.hands.clear();
			g.hands.x = g.state.x;
			g.hands.y = g.state.y;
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
		let autoHold = {
			x: 0,
			y: 0,
			bomb: false
		};
		const frame = (now) => {
			const real = Math.min(.1, (now - last) / 1e3);
			last = now;
			g.time += real;
			const s = g.state;
			if (!g.paused && s.outcome === "flying") {
				acc += real * 1e3 * speed;
				let steps = 0;
				while (acc >= STEP_MS && steps < MAX_STEPS_A_FRAME * speed && !g.paused && s.outcome === "flying") {
					acc -= STEP_MS;
					steps++;
					let mask;
					if (autopilot) {
						if (s.step % 4 === 0) autoHold = autopilot(course, s);
						mask = makeMask(autoHold.x, autoHold.y, autoHold.bomb && s.step % 4 === 0, true);
						g.started = true;
					} else {
						if (!g.started && !g.hands.active) continue;
						g.started = true;
						mask = g.hands.mask(s);
					}
					g.masks.push(mask);
					const events = stepFlight(course, s, mask, {
						maths: start.maths,
						crateRight: g.crateRight
					});
					if (s.gunCd > prevCd.gun) snd("gun", 1);
					if (s.specialCd > prevCd.special) {
						const sp = s.loadout.special;
						if (sp === "rockets") snd("rocket");
						else if (sp === "spread") snd("spread");
						else if (sp === "homing") snd("homing");
					}
					if (s.tailCd > prevCd.tail) snd("tail", .9);
					if (s.wingCd > prevCd.wing) snd("wing", .5);
					prevCd = {
						gun: s.gunCd,
						special: s.specialCd,
						wing: s.wingCd,
						tail: s.tailCd
					};
					for (const h of s.hazards) if (h.warn > 0 && !warned.has(h.id)) {
						warned.add(h.id);
						if (h.kind !== "searchlight") snd("warn");
					}
					for (const ev of events) onEvent(ev);
					if (s.pendingCrate) {
						const p = s.pendingCrate;
						const q = start.maths ? start.crates[p.index] : void 0;
						if (!q) {
							g.crateRight[p.index] = true;
							resolve(true);
						} else {
							g.paused = "question";
							g.hands.clear();
							setQuestion({
								q,
								index: p.index
							});
							const line = p.prize === "gate" ? KEA_MODE.checkpoint : KEA.paused;
							if (guidingRef.current && g.guideStep !== "done") say(line);
							else talkRef.current(line);
							setAnnounce(line);
						}
						break;
					}
				}
				if (steps >= MAX_STEPS_A_FRAME * speed) acc = 0;
			} else acc = 0;
			if (s.outcome !== "flying") finish();
			laserHum(soundRef.current && laserBeam(s) !== null && g.started && !g.paused);
			if (guidingRef.current && g.guideStep === "hello" && g.started) g.guideStep = "fly";
			if (g.started && !g.paused) g.flyTime += real;
			if (guidingRef.current && g.guideStep === "fly" && g.flyTime > 2) {
				g.guideStep = "done";
				say(KEA.guns);
			}
			if (s.foes.some((f) => f.kind === "crate" && f.y > .3) && !g.seenCrate) {
				g.seenCrate = true;
				if (guidingRef.current) say(KEA.crate);
				else showTip("crate", KEA.crate);
			}
			if (!g.lowShield && s.outcome === "flying" && shieldFraction(s) < .4) {
				g.lowShield = true;
				snd("lowShield");
				if (guidingRef.current) say(KEA.shield);
				else showTip("shield", KEA.shield);
			}
			if (g.flyTime > 6 && bombsLeft(s) > 0 && !guidingRef.current) showTip("bomb", KEA.bomb);
			if (!guidingRef.current && g.started && !g.paused && g.time - g.lastHint > 8) {
				let key = null;
				let text = "";
				const hintFor = (k, t) => {
					if (key === null && t && !seen?.(k)) {
						key = k;
						text = t;
					}
				};
				for (const f of s.foes) {
					if (f.hp <= 0) continue;
					if (f.wait > 0) hintFor("robot-below", KEA_ROBOT.below);
					else if (f.y > .2 && f.y < 15.8) hintFor(`robot-${f.kind}`, KEA_ROBOT[f.kind]);
				}
				for (const h of s.hazards) hintFor(`hazard-${h.kind}`, KEA_HAZARD[h.kind]);
				if (key) {
					g.lastHint = g.time;
					showTip(key, text);
				}
			}
			g.shake = Math.max(0, g.shake - real);
			g.hurt = reduced ? 0 : Math.max(0, g.hurt - real * 2.4);
			const vx = (s.x - g.lastX) / Math.max(real, .001) / 9;
			g.lastX = s.x;
			g.bank += (Math.max(-1, Math.min(1, vx)) - g.bank) * Math.min(1, real * 10);
			if (g.limp !== null) {
				g.limp += real;
				if (Math.floor(g.limp * 20) !== Math.floor((g.limp - real) * 20)) fx.puff(s.x, s.y + g.limp * 2.2, "#4a4455", 2);
			}
			if (g.clear !== null) g.clear += real;
			fx.update(real, {
				x: s.x,
				y: s.y
			}, g.time);
			if (s.outcome === "flying" && !reduced && Math.floor(g.time * 20) !== Math.floor((g.time - real) * 20)) fx.trail(s.x, s.y + .62);
			if (g.finishing && g.reply !== void 0 && !g.replied) {
				const wait = g.clear !== null ? 2 : g.limp !== null ? 1.8 : 0;
				if ((g.clear ?? g.limp ?? 0) >= wait) {
					g.replied = true;
					onFinishedRef.current(g.reply);
				}
			}
			const sh = g.shake * scene.T * .5;
			scene.draw(c2d, {
				state: s,
				time: g.time,
				shakeX: sh ? (Math.random() - .5) * sh : 0,
				shakeY: sh ? (Math.random() - .5) * sh : 0,
				fx,
				bank: g.bank,
				arrowCrate: (guidingRef.current || !seen?.("crate")) && !g.paused,
				bombWhite: reduced ? 0 : bombFlash(s) * .85,
				hurt: g.hurt,
				limp: g.limp
			});
			const stars = s.starsGot;
			const shield = Math.max(0, Math.round(s.shield));
			const low = shieldFraction(s) < .4;
			const bombs = bombsLeft(s);
			const gun = gunLevel(s);
			const ready = !g.started;
			const onBoss = s.boss !== null && !s.boss.beaten;
			const m = modeHud(course, s, start.maths);
			setHud((o) => o.stars === stars && o.shield === shield && o.low === low && o.bombs === bombs && o.gun === gun && o.ready === ready && o.boss === onBoss && o.maxShield === s.maxShield && o.mode === m.mode && o.next === m.next ? o : {
				shield,
				maxShield: s.maxShield,
				low,
				stars,
				bombs,
				gun,
				ready,
				boss: onBoss,
				...m
			});
			raf = requestAnimationFrame(frame);
		};
		raf = requestAnimationFrame(frame);
		return () => {
			laserHum(false);
			cancelAnimationFrame(raf);
			ro?.disconnect();
			stage.removeEventListener("pointerdown", onDown);
			stage.removeEventListener("pointermove", onMove);
			stage.removeEventListener("pointerup", onUp);
			stage.removeEventListener("pointercancel", onUp);
			stage.removeEventListener("lostpointercapture", onUp);
			clearTimeout(bannerTimer.current);
		};
	}, []);
	const resolveRef = (0, import_react.useRef)(() => void 0);
	const g = G.current;
	const openMenu = () => {
		if (g.paused === "question" || g.clear !== null || g.limp !== null || g.paused === "end") return;
		g.paused = "menu";
		g.hands.clear();
		setMenu(true);
	};
	const resume = () => {
		g.paused = null;
		setMenu(false);
	};
	const bomb = () => {
		if (!g.paused) g.hands.pressBomb();
	};
	const q = question?.q;
	const wide = layout.panels;
	const special = start.loadout.special ? GEAR.find((x) => x.id === start.loadout.special) : null;
	const shieldPct = Math.round(hud.shield / hud.maxShield * 100);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "ff-play",
		ref: rootRef,
		"data-boss": boss || void 0,
		"data-layout": wide ? "panels" : "tight",
		style: { ["--ff-side"]: `${Math.max(0, layout.ox)}px` },
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ff-stage",
				ref: stageRef,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
					ref: canvasRef,
					className: "ff-canvas",
					role: "img",
					"aria-label": `${def.name}. Drag to fly, or use the arrow keys.`
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ff-hud ff-hud--left",
				"data-ffplay": true,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `ff-shield${hud.low ? " ff-shield--low" : ""}`,
						role: "meter",
						"aria-label": "Shield",
						"aria-valuemin": 0,
						"aria-valuemax": hud.maxShield,
						"aria-valuenow": hud.shield,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ff-shield__label",
								children: "Shield"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ff-shield__bar",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ff-shield__fill",
									style: { width: `${shieldPct}%` }
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ff-shield__n",
								children: hud.shield
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "ff-chip ff-chip--stars",
						"aria-label": `${hud.stars} stars this flight`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ff-ico ff-ico--star",
							"aria-hidden": "true"
						}), hud.stars]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "ff-chip ff-chip--weapon",
						"aria-label": `Guns level ${hud.gun}${special ? `, ${special.name} level ${start.loadout.specialLevel}` : ""}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "🔫"
							}),
							" ",
							hud.gun,
							special ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "+"
								}),
								" ",
								special.name.split(" ")[0],
								" ",
								start.loadout.specialLevel
							] }) : null
						]
					}),
					start.gentle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ff-chip",
						title: "Gentle mode",
						"aria-label": "Gentle mode",
						children: "🪶"
					}),
					hud.mode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "ff-chip ff-chip--mode",
						"aria-label": mode === "endless" ? `Flown ${hud.mode}` : hud.mode,
						children: [mode === "endless" ? "⏱️ " : "👑 ", hud.mode]
					}),
					hud.next && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ff-chip ff-chip--next",
						children: hud.next
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ff-hud ff-hud--right",
				"data-ffplay": true,
				children: [
					guiding && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "ff-btn ff-btn--small ff-btn--ghost",
						onClick: skipGuide,
						children: "Skip guide"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "ff-btn ff-btn--small",
						onClick: openMenu,
						"aria-label": "Pause",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "⏸"
						}), " Pause"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "ff-bombbtn",
						onClick: bomb,
						disabled: hud.bombs === 0,
						"aria-label": `Bomb, ${hud.bombs} left`,
						"data-ffplay": true,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "💣"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ff-bombbtn__n",
								children: hud.bombs
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ff-bombbtn__word",
								children: "Bomb"
							})
						]
					})
				]
			}),
			hud.ready && !guiding && !menu && !question && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ff-start",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ff-start__title",
					children: def.name
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ff-start__sub",
					children: touchy ? "Touch and drag to take off" : "Hold the mouse or press an arrow key to take off"
				})]
			}),
			banner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `ff-banner ff-banner--${banner.kind}`,
				role: "status",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ff-banner__text",
					children: banner.text
				}), banner.sub && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ff-banner__sub",
					children: banner.sub
				})]
			}, banner.key),
			guiding && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ff-talk",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "ff-btn ff-btn--small ff-btn--ghost",
					"data-ffplay": true,
					onClick: skipGuide,
					children: "Skip guide"
				})
			}),
			menu && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ff-confirm",
				role: "dialog",
				"aria-label": "Paused",
				"data-ffplay": true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ff-confirm__box",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Paused" }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Take a breath. The flight waits for you." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ff-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "ff-btn ff-btn--play",
								onClick: resume,
								autoFocus: true,
								children: "Keep flying"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "ff-btn ff-btn--ghost",
								onClick: onLeave,
								children: "Leave (not saved)"
							})]
						})
					]
				})
			}),
			saving === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ff-confirm",
				role: "alertdialog",
				"aria-label": "Couldn’t save",
				"data-ffplay": true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ff-confirm__box",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Your flight couldn’t be saved." }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: savingWhy }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ff-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "ff-btn ff-btn--play",
								autoFocus: true,
								onClick: () => {
									setSaving("saving");
									sendRef.current?.();
								},
								children: "Try again"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "ff-btn ff-btn--ghost",
								onClick: onLeave,
								children: "Map"
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ff-sr",
				"aria-live": "polite",
				children: announce
			}),
			q && question && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: shown(q),
				title: g.state.pendingCrate?.prize === "gate" ? "Checkpoint!" : "Supply drop!",
				note: g.state.pendingCrate?.prize === "gate" ? "The game is paused. A right answer tops up your shield and gives bonus stars. A wrong one just lets you fly on." : "The game is paused. A right answer opens the crate’s prize.",
				spot: "falcon",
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
					g.crateRight[question.index] = r.correct;
					const prize = g.state.pendingCrate?.prize;
					return {
						correct: r.correct,
						fact: factText(q.parts, r.answer),
						boxBefore: 0,
						boxAfter: 0,
						answer: r.answer,
						...r.correct && prize ? { reward: PRIZE_LINE[prize] } : {}
					};
				},
				onDone: (res) => {
					resolveRef.current(res.correct);
					g.paused = null;
					setQuestion(null);
				}
			})
		]
	});
}
//#endregion
//#region src/games/falcon/Hangar.tsx
/**
* The Hangar (docs/FALCON-PLAN.md section 3): spend stars on guns, specials, shield plating, bombs and wingmates. Each buy asks one
* quick question first (the shared question pop-up): right buys it, wrong shows the answer and offers a new try. Selling
* (half back, confirmed in the page) and fitting a special need no question. The server checks every buy and sale.
*/
var reducedMotion$1 = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
/** The plane on the Hangar floor, with the guns, wingmates and shield it will fly with. */
function PlanePreview({ progress }) {
	const ref = (0, import_react.useRef)(null);
	const load = loadoutFrom(progress.gear);
	(0, import_react.useEffect)(() => {
		const canvas = ref.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx) return;
		const dpr = Math.min(2, window.devicePixelRatio || 1);
		const w = 300;
		const h = 190;
		canvas.width = w * dpr;
		canvas.height = h * dpr;
		const still = reducedMotion$1();
		let raf = 0;
		const draw = (now) => {
			const t = still ? 0 : now / 1e3;
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			ctx.clearRect(0, 0, w, h);
			const g = ctx.createRadialGradient(w / 2, h * .72, 8, w / 2, h * .72, 130);
			g.addColorStop(0, "rgba(255, 220, 140, 0.5)");
			g.addColorStop(1, "rgba(255, 220, 140, 0)");
			ctx.fillStyle = g;
			ctx.fillRect(0, 0, w, h);
			ctx.strokeStyle = "rgba(255,255,255,0.7)";
			ctx.lineWidth = 3;
			ctx.beginPath();
			ctx.ellipse(w / 2, h * .84, 100, 16, 0, 0, Math.PI * 2);
			ctx.stroke();
			const bob = still ? 0 : Math.sin(t * 2.5) * 3;
			for (let i = 0; i < load.wingmates; i++) drawFalcon(ctx, w / 2 + (i === 0 ? -86 : 86), 112.8 + bob, 100, {
				time: t,
				scale: .55,
				wing: true
			});
			drawFalcon(ctx, w / 2, h * .5 + bob, 100, {
				time: t,
				paint: load.paint
			});
			if (!still) raf = requestAnimationFrame(draw);
		};
		raf = requestAnimationFrame(draw);
		return () => cancelAnimationFrame(raf);
	}, [load.wingmates, load.paint]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref,
		className: "ff-preview",
		style: {
			width: 300,
			height: 190
		},
		role: "img",
		"aria-label": `Your plane: guns level ${load.guns}${load.special ? `, ${gearById(load.special)?.name} level ${load.specialLevel}` : ""}, shield level ${load.shield}, ${load.wingmates} wingmates, ${load.bombs} bombs${load.magnet ? `, Star magnet level ${load.magnet}` : ""}${load.tail ? `, Tail gun level ${load.tail}` : ""}${load.paint ? `, ${paintById(load.paint)?.name} paint` : ""}`
	});
}
var PAINT_CHIP = Object.fromEntries(Object.entries(PAINT_LOOK).map(([k, v]) => [k, v.body]));
var stepWord = (item, level) => item.id === "bomb" ? `${level}` : `level ${level}`;
function Hangar({ progress, backend, firstTime, shopTip, unlimited, onProgress, onBack, onTakeOff, takeOffLabel, mathsOn, talk, tipSeen, markTip }) {
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [message, setMessage] = (0, import_react.useState)(null);
	const [asked, setAsked] = (0, import_react.useState)(null);
	const [selling, setSelling] = (0, import_react.useState)(null);
	const [tip, setTip] = (0, import_react.useState)(null);
	const heading = (0, import_react.useRef)(null);
	const old = (0, import_react.useRef)(progress);
	old.current = progress;
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	const back = screenUrl("hangar", true);
	const gear = progress.gear;
	(0, import_react.useEffect)(() => {
		if (firstTime && !tipSeen("hangar")) {
			markTip(["hangar"]);
			talk?.(KEA.hangar);
			setTip(KEA.hangar);
		} else if (shopTip && !tipSeen("shop")) {
			markTip(["shop"]);
			talk?.(KEA.hangarShop);
			setTip(KEA.hangarShop);
		}
	}, []);
	const farOpen = farIslandsOpen(progress);
	const won = paintsWon(progress);
	const paint = async (id) => {
		setBusy(`paint-${id ?? "none"}`);
		try {
			onProgress(await backend.shopPaint(id));
			setMessage({
				text: id ? `${paintById(id)?.name} paint is on.` : "Plain orange plane.",
				tone: "plain"
			});
		} catch (e) {
			fail(e);
		}
		setBusy(null);
	};
	const fail = (e) => {
		setMessage({
			text: e instanceof Error && e.message ? e.message : "That didn’t work. Please try again.",
			tone: "bad"
		});
	};
	const buy = async (id) => {
		const item = gearById(id);
		if (!item) return;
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
				setMessage({
					text: `You got ${item.name}!`,
					tone: "good"
				});
			}
		} catch (e) {
			fail(e);
		}
		setBusy(null);
	};
	const sell = async (id) => {
		const item = gearById(id);
		setBusy(id);
		setSelling(null);
		try {
			const before = old.current.stars;
			const next = await backend.shopSell(id);
			onProgress(next);
			setMessage({
				text: `Sold ${item?.name ?? "it"}. +${next.stars - before} stars.`,
				tone: "plain"
			});
		} catch (e) {
			fail(e);
		}
		setBusy(null);
	};
	const fit = async (special) => {
		setBusy(special ?? "none");
		try {
			onProgress(await backend.shopFit(special));
			setMessage({
				text: special ? `${gearById(special)?.name} is fitted.` : "Special weapon off. You fly with just your guns. Tap Fit it to put it back.",
				tone: "plain"
			});
		} catch (e) {
			fail(e);
		}
		setBusy(null);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ff-hangar",
		"aria-labelledby": "ff-hg-h",
		style: back ? { ["--ff-back"]: `url(${back})` } : void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "ff-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ff-top__title",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "ff-hg-h",
						className: "ff-logo",
						tabIndex: -1,
						ref: heading,
						children: "Hangar"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "ff-next",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeaFace, { size: 26 }), " Spend your stars. Each buy has one quick question."]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ff-top__buttons",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ff-wallet",
							"aria-label": `${progress.stars} stars to spend`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ff-ico ff-ico--star",
								"aria-hidden": "true"
							}), progress.stars] })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "ff-btn ff-btn--play",
							"data-key": "enter",
							onClick: onTakeOff,
							children: ["Take off: ", takeOffLabel]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ff-btn ff-btn--ghost",
							"data-key": "esc",
							onClick: onBack,
							children: "Back to the map"
						})
					]
				})]
			}),
			tip && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FirstTimeTip, {
				prefix: "ff",
				who: "Kea",
				face: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeaFace, { size: 44 }),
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
				className: "ff-hg",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ff-hg__stage",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlanePreview, { progress }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "ff-loadout",
						"aria-label": "Your plane",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Guns: level ", gear.guns] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Special: ", gear.fitted && (gear.owned[gear.fitted] ?? 0) > 0 ? `${gearById(gear.fitted)?.name} ${gear.owned[gear.fitted]}` : "none fitted"] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Shield: ", SHIELD_BY_LEVEL[gear.shield - 1]] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Bombs: ", gear.bombs] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Wingmates: ", gear.wingmates] }),
							farOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Star magnet: ", gear.magnet ? `level ${gear.magnet}` : "none"] }),
							farOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Tail gun: ", gear.tail ? `level ${gear.tail}` : "none"] }),
							gear.paint && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Paint: ", paintById(gear.paint)?.name] })
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ff-hg__shop",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							"aria-live": "polite",
							children: message && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: `ff-hg__msg ff-hg__msg--${message.tone}`,
								role: "status",
								children: [message.text, message.retry && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ff-btn ff-btn--small",
									onClick: () => void buy(message.retry),
									children: "Try again"
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "ff-gear",
							children: GEAR.map((item) => {
								const level = levelOf(gear, item.id);
								const top = item.id === "bomb" ? 3 : item.prices.length;
								const next = nextLevel(gear, item.id);
								const price = priceOf(gear, item.id);
								const afford = price !== null && progress.stars >= price;
								const worth = sellValue(gear, item.id);
								const special = item.slot === "special";
								const locked = item.far === true && !farOpen;
								const fitted = special && gear.fitted === item.id && level > 0;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "ff-gearcard",
									"data-fitted": fitted || void 0,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "ff-gearcard__head",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "ff-gearcard__name",
												children: item.name
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "ff-pips",
												role: "img",
												"aria-label": `${item.id === "bomb" ? `${level} of ${top} in stock` : `Level ${level} of ${top}`}`,
												children: Array.from({ length: top }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i < level ? "ff-pip ff-pip--on" : "ff-pip" }, i))
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "ff-gearcard__what",
											children: item.what
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "ff-gearcard__buttons",
											children: [
												locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "ff-maxed ff-lockedgear",
													children: ["🔒 Opens when you beat the ", BOSSES.king.name]
												}) : next !== null && price !== null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													className: "ff-btn ff-btn--buy",
													disabled: busy !== null || !afford,
													onClick: () => void buy(item.id),
													"aria-label": afford ? `Buy ${item.name} ${stepWord(item, next)} for ${price} stars` : `${item.name} ${stepWord(item, next)} costs ${price} stars: you need ${price - progress.stars} more`,
													children: busy === item.id ? "…" : afford ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
														"Buy ",
														item.id === "bomb" ? "one" : `level ${next}`,
														" · ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "ff-ico ff-ico--star",
															"aria-hidden": "true"
														}),
														price
													] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
														"Costs ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "ff-ico ff-ico--star",
															"aria-hidden": "true"
														}),
														price,
														" · need ",
														price - progress.stars,
														" more"
													] })
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "ff-maxed",
													children: "Best one!"
												}),
												special && level > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													className: "ff-btn ff-btn--small",
													"aria-pressed": fitted,
													disabled: busy !== null || fitted,
													onClick: () => void fit(item.id),
													children: fitted ? "Fitted" : "Fit it"
												}),
												worth !== null && worth > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													className: "ff-btn ff-btn--small ff-btn--ghost",
													disabled: busy !== null,
													onClick: () => setSelling(item.id),
													"aria-label": `Sell ${item.name} for ${worth} stars`,
													children: "Sell"
												})
											]
										}),
										selling === item.id && worth !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "ff-sellbox",
											role: "alertdialog",
											"aria-label": `Sell ${item.name}?`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
												"Sell ",
												item.name,
												" ",
												item.id === "bomb" ? "(one bomb)" : `level ${level}`,
												" for ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: worth }),
												" stars? That’s half."
											] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "ff-row",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													className: "ff-btn ff-btn--small ff-btn--play",
													onClick: () => void sell(item.id),
													children: "Sell"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													className: "ff-btn ff-btn--small ff-btn--ghost",
													autoFocus: true,
													onClick: () => setSelling(null),
													children: "Keep it"
												})]
											})]
										})
									]
								}, item.id);
							})
						}),
						farOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "ff-paints",
							"aria-labelledby": "ff-paints-h",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									id: "ff-paints-h",
									className: "ff-h3",
									children: "Paint jobs"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "ff-dim",
									children: "Just for looks. Beat a Far Islands boss to win its paint. Picking one is free."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "ff-paints__row",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "ff-paint",
										"aria-pressed": !gear.paint,
										disabled: busy !== null,
										onClick: () => void paint(null),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "ff-paint__chip",
											style: { background: "#ff8f24" },
											"aria-hidden": "true"
										}), "Plain"]
									}), PAINTS.map((p) => {
										const has = won.includes(p.id);
										const boss = waveByN(p.wave)?.boss;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "ff-paint",
											"aria-pressed": gear.paint === p.id,
											disabled: busy !== null || !has,
											onClick: () => void paint(p.id),
											"aria-label": has ? `${p.name} paint` : `${p.name} paint: beat the ${boss ? BOSSES[boss.kind].name : "boss"} to win it`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "ff-paint__chip",
													style: { background: PAINT_CHIP[p.id] },
													"aria-hidden": "true"
												}),
												p.name,
												!has && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: ["🔒 ", boss ? BOSSES[boss.kind].name : ""] })
											]
										}, p.id);
									})]
								})
							]
						}),
						gear.fitted && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ff-unfit",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "ff-dim",
								children: [
									"Your special weapon is ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: gearById(gear.fitted)?.name }),
									". It fires extra shots on top of your guns. Taking it off means you fly with just your guns. You still own it and can fit it again for free."
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "ff-btn ff-btn--small ff-btn--ghost",
								disabled: busy !== null,
								onClick: () => void fit(null),
								children: ["Fly without ", gearById(gear.fitted)?.name]
							})]
						}),
						!mathsOn && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "ff-dim",
							children: "Your teacher has maths off, so buying needs no question."
						}),
						unlimited && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "ff-dim",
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
				title: `Buy ${gearById(asked.item)?.name ?? "it"}?`,
				note: `A right answer buys it for ${priceOf(gear, asked.item) ?? ""} stars.`,
				spot: "falcon",
				onClose: () => {
					setAsked(null);
					setMessage({
						text: "No problem. Your stars are safe.",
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
					if (res.correct) setMessage({
						text: `You got ${gearById(item)?.name ?? "it"}!`,
						tone: "good"
					});
					else setMessage((m) => m ?? {
						text: `Not quite. ${res.fact ? `${res.fact}. ` : ""}Want to try again?`,
						tone: "bad",
						retry: item
					});
				}
			})
		]
	});
}
//#endregion
//#region src/games/falcon/HowToPlay.tsx
/** How to play, on its own page. Every number is read from the game's settings (shared/falcon config and gear via words.ts). */
function HowToPlay({ onBack, onReplayGuide, busy = false, talk }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ff-howto",
		"aria-labelledby": "ff-how-h",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "ff-top",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ff-top__title",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "ff-how-h",
					className: "ff-logo",
					tabIndex: -1,
					ref: heading,
					children: "How to play"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ff-top__buttons",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "ff-btn ff-btn--ghost",
					disabled: busy,
					onClick: onReplayGuide,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeaFace, { size: 26 }), " Replay the guide"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "ff-btn",
					"data-key": "enter esc",
					onClick: onBack,
					children: "Back"
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "ff-howto__body",
			children: howToPlay().map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "ff-howto__card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "ff-h3",
						children: [h.title, talk && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ff-say",
							"aria-label": `Read “${h.title}” to me`,
							onClick: () => talk(h.text),
							children: "🔈"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: h.text }),
					h.id === "waves" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "ff-howto__waves",
						children: WAVES.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [w.name, "."] }),
							" ",
							w.news
						] }, w.id))
					})
				]
			}, h.id))
		})]
	});
}
//#endregion
//#region src/games/falcon/HubButtons.tsx
/**
* Falcon Flight covers the whole window, over the hub's bar (docs/game-guide/3-files-and-clashes.md "Full window"), so the
* way back to the hub and the sound switch sit on the game's own screens.
*/
function HubButtons() {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "ff-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "ff-btn ff-btn--ghost ff-hubbtn",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), " Hub"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MusicButton, { className: "ff-btn ff-btn--ghost ff-hubbtn" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "ff-btn ff-btn--ghost ff-hubbtn",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ff-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "ff-btn ff-btn--ghost ff-hubbtn" })
		]
	});
}
//#endregion
//#region src/games/falcon/MapScreen.tsx
/**
* The map: a flight path over the three Home Islands sectors (Sunny Bay, Bush Ranges, Fire Mountain) with the 12 waves as stops
* along it (docs/FALCON-PLAN.md section 1), then the seven Far Islands areas (4 to 10, waves 13 to 40,
* docs/plans/falcon-areas/PLAN.md) on the same one big map (James, 17 Dec 2026: no tabs). A locked area says which boss opens it,
* and the map scrolls to the area with the next wave. Open stops glow, cleared ones show their medal,
* the next one waits for tomorrow when one new wave has opened today, and a plane marks where you are. The next-step line always
* says one thing to do.
*/
var MEDAL_WORD = {
	gold: "Gold",
	silver: "Silver",
	bronze: "Bronze"
};
/** The four stops of each sector sit along a curve inside its panel (percent of the panel). */
var SPOTS = [
	{
		x: 16,
		y: 66
	},
	{
		x: 38,
		y: 30
	},
	{
		x: 62,
		y: 68
	},
	{
		x: 84,
		y: 32
	}
];
var PATH = `M ${SPOTS[0].x} ${SPOTS[0].y} C 22 25, 28 20, ${SPOTS[1].x} ${SPOTS[1].y} S 52 78, ${SPOTS[2].x} ${SPOTS[2].y} S 80 22, ${SPOTS[3].x} ${SPOTS[3].y}`;
function MapScreen({ loaded, gentle, onGentle, onPlay, onMode, onHangar, onHowTo, busy, error, voice, talk }) {
	const { progress, today, unlimited } = loaded;
	const double = loaded.double === true;
	const step = nextStep(progress, today, unlimited, double);
	(0, import_react.useEffect)(() => talk?.(step), [step, talk]);
	const open = (n) => waveOpen(progress, n, today, unlimited, double);
	const next = WAVES.find((w) => waveRecord(progress, w.id).clears === 0 && open(w.n));
	const tomorrow = opensTomorrow(progress, today, unlimited, double) ? WAVES.find((w) => !open(w.n)) : void 0;
	const never = progress.flights === 0 && WAVES.every((w) => waveRecord(progress, w.id).clears === 0);
	const goldCount = golds(progress);
	const canGentle = !loaded.gentle;
	const far = farIslandsOpen(progress);
	const goldOf = far ? WAVES.length : 12;
	const back = screenUrl("map", true);
	const sectors = SECTORS.map((name, si) => ({
		name,
		sector: si + 1
	}));
	const nextSector = next && next.n >= 13 ? next.sector : 0;
	(0, import_react.useEffect)(() => {
		if (nextSector) document.getElementById(`ff-sector-${nextSector}`)?.scrollIntoView({ block: "center" });
	}, [nextSector]);
	/** What opens an area: the boss before it (the Scrap King for the first Far Islands area), or tomorrow. */
	const lockOf = (sector) => {
		const first = WAVES.find((w) => w.sector === sector);
		if (!first || waveRecord(progress, first.id).clears > 0 || open(first.n)) return null;
		const before = WAVES.find((w) => w.n === first.n - 1);
		if (before && waveRecord(progress, before.id).clears > 0) return "A new wave opens tomorrow.";
		const boss = WAVES.find((w) => w.sector === sector - 1 && w.boss) ?? WAVES.find((w) => w.n === 12);
		return boss?.boss ? `Beat the ${BOSSES[boss.boss.kind].name} to open this area.` : null;
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ff-map",
		"aria-labelledby": "ff-map-h",
		style: back ? { ["--ff-back"]: `url(${back})` } : void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "ff-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ff-top__title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							id: "ff-map-h",
							className: "ff-logo",
							children: ["Falcon ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Flight" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "ff-next",
							role: "status",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeaFace, { size: 26 }),
								" ",
								loaded.goesLeft === 0 ? "That’s all your flights for today. Come back tomorrow!" : step
							]
						}),
						loaded.goesLeft !== null && loaded.goesLeft > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "ff-goes",
							children: [
								loaded.goesLeft,
								" ",
								loaded.goesLeft === 1 ? "flight" : "flights",
								" left today"
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ff-top__buttons",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "ff-wallet",
							"aria-label": `${progress.stars} stars to spend, ${goldCount} of ${goldOf} gold medals`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ff-ico ff-ico--star",
								"aria-hidden": "true"
							}), progress.stars] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ff-ico ff-ico--medal",
									"aria-hidden": "true"
								}),
								goldCount,
								"/",
								goldOf
							] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ff-btn",
							"data-key": "h",
							onClick: onHangar,
							children: "Hangar"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ff-btn ff-btn--ghost",
							"data-key": "i",
							onClick: onHowTo,
							children: "How to play"
						}),
						voice?.available && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ff-btn ff-btn--ghost",
							"aria-pressed": voice.on,
							onClick: () => voice.setOn(!voice.on),
							children: voice.on ? "🗣️ Voice on" : "🔈 Voice off"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})
					]
				})]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ff-error",
				role: "alert",
				children: error
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ff-sectors",
				children: sectors.map(({ name, sector }) => {
					const si = sector - 1;
					const waves = WAVES.filter((w) => w.sector === si + 1);
					const cleared = waves.filter((w) => waveRecord(progress, w.id).clears > 0).length;
					const lock = lockOf(si + 1);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						id: `ff-sector-${si + 1}`,
						className: `ff-sector ff-sector--${si + 1}`,
						"data-locked": lock ? true : void 0,
						"aria-label": `${name}, ${cleared} of ${waves.length} waves cleared${lock ? `. ${lock}` : ""}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
								className: "ff-sector__head",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "ff-sector__name",
									children: name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "ff-sector__count",
									children: [
										cleared,
										"/",
										waves.length
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "ff-sector__line",
								children: SECTOR_LINE[si + 1]
							}),
							SECTOR_NEW[si + 1] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "ff-sector__new",
								children: SECTOR_NEW[si + 1]
							}),
							lock && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "ff-sector__lock",
								role: "note",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "🔒"
									}),
									" ",
									lock
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "ff-sector__board",
								children: [
									islandUrl(si + 1) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										className: "ff-island ff-island--painted",
										src: islandUrl(si + 1),
										alt: "",
										"aria-hidden": "true",
										loading: "lazy"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ff-island",
										"aria-hidden": "true"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
										className: "ff-sector__trace",
										viewBox: "0 0 100 100",
										preserveAspectRatio: "none",
										"aria-hidden": "true",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
											d: PATH,
											className: "ff-trace ff-trace--base",
											vectorEffect: "non-scaling-stroke"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
										className: "ff-stops",
										children: waves.map((w, i) => {
											const rec = waveRecord(progress, w.id);
											const isOpen = open(w.n);
											const isNext = next?.n === w.n;
											const isTomorrow = tomorrow?.n === w.n;
											const state = rec.clears > 0 ? "done" : isOpen ? "open" : isTomorrow ? "tomorrow" : "locked";
											const tapHere = isNext && never && w.n === 1;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
												className: "ff-stop",
												style: {
													left: `${SPOTS[i].x}%`,
													top: `${SPOTS[i].y}%`
												},
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													className: "ff-stopbtn",
													"data-state": state,
													"data-next": isNext || void 0,
													"data-key": [w.n <= 9 ? String(w.n) : "", isNext ? "enter" : ""].filter(Boolean).join(" ") || void 0,
													disabled: !isOpen || busy,
													onClick: () => onPlay(w.n),
													"aria-label": `Wave ${w.n}, ${w.name}${w.boss ? ", boss" : ""}${isOpen ? "" : isTomorrow ? ", opens tomorrow" : ", locked"}${rec.medal ? `, ${MEDAL_WORD[rec.medal]} medal` : ""}`,
													children: [
														w.n <= 9 && isOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: String(w.n) }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "ff-stopbtn__dot",
															"aria-hidden": "true",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "ff-stopbtn__n",
																	children: isOpen ? w.n : "🔒"
																}),
																rec.medal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `ff-medal ff-medal--${rec.medal}` }),
																isNext && !never && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "ff-stopbtn__plane",
																	children: "✈️"
																})
															]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "ff-stopbtn__name",
															children: w.name
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "ff-stopbtn__line",
															children: [
																state === "done" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																	className: "ff-stopbtn__best",
																	children: [Math.round(rec.best * 100), "% popped"]
																}),
																state === "open" && !tapHere && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "ff-stopbtn__go",
																	children: isNext ? "Fly!" : "Open"
																}),
																state === "tomorrow" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "ff-stopbtn__dim",
																	children: "Opens tomorrow"
																}),
																w.boss && state !== "done" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "ff-stopbtn__boss",
																	children: "Boss!"
																})
															]
														}),
														tapHere && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "ff-tapplay",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "ff" }), " Tap to fly"]
														})
													]
												})
											}, w.id);
										})
									})
								]
							})
						]
					}, name);
				})
			}),
			far && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModesPanel, {
				progress,
				onMode,
				busy
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ff-mapfoot",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "ff-gentle",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: gentle || loaded.gentle,
						disabled: !canGentle,
						onChange: (e) => onGentle(e.target.checked)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Gentle mode 🪶" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: canGentle ? "Slower, softer red shots. Gold needs normal mode." : "Your teacher has gentle mode on for the class." })] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "ff-mapfoot__note",
					children: loaded.unlimited ? "♾️ Unlimited today: the next wave opens as soon as you clear one." : double ? "2️⃣ Double Turns Day: two new waves and twice the flights today." : "One new wave opens each day. Replays are always free."
				})]
			})
		]
	});
}
/** The Far Islands map's Modes panel: Boss Rush and Endless Skies with their bests, locked (and saying so) until the Swarm Queen is beaten. */
function ModesPanel({ progress, onMode, busy }) {
	const open = modesOpen(progress);
	const { rush, endless } = readProgress(progress).modes;
	const best = {
		rush: rush.finished > 0 ? `Best time ${clock(rush.best / 60)}` : rush.goes > 0 ? `Most bosses: ${rush.bosses} of ${RUSH_BOSSES.length}` : "Not flown yet",
		endless: endless.goes > 0 ? `Best: ${clock(endless.best)} in the air` : "Not flown yet"
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ff-modes",
		"aria-labelledby": "ff-modes-h",
		"data-locked": open ? void 0 : true,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "ff-sector__head",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					id: "ff-modes-h",
					className: "ff-sector__name",
					children: "Modes"
				}), !open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ff-sector__count",
					"aria-hidden": "true",
					children: "🔒"
				})]
			}),
			!open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "ff-sector__lock",
				role: "note",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "🔒"
					}),
					" ",
					KEA_MODE.locked
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ff-modes__list",
				children: MODE_IDS.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `ff-mode ff-mode--${id}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "ff-mode__name",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: MODE_INFO[id].icon
								}),
								" ",
								MODE_INFO[id].name
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "ff-mode__blurb",
							children: MODE_INFO[id].blurb
						}),
						open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "ff-mode__best",
							children: best[id]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ff-btn ff-btn--play",
							disabled: !open || busy || !onMode,
							onClick: () => onMode?.(id),
							"aria-label": open ? `Fly ${MODE_INFO[id].name}` : `${MODE_INFO[id].name}, locked`,
							children: open ? "Fly!" : "Locked"
						})
					]
				}, id))
			})
		]
	});
}
//#endregion
//#region src/games/falcon/ResultsScreen.tsx
/**
* The results (docs/FALCON-PLAN.md section 1): the medal drops in, the stars count up, how much of the Swarm was popped, the
* crates, and what opened. Everything here is the server's: it replayed the flight. A flight that limped home has no medal,
* keeps its stars and says so kindly. `ModeResults` is the same for Boss Rush and Endless Skies: bosses beaten or time flown, the best,
* and a new best.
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
function ResultsScreen({ reply, wave, gentle, maths, today, unlimited, double = false, onNext, onAgain, onHangar, onMap, talk }) {
	const def = waveByN(wave) ?? WAVES[0];
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		heading.current?.focus();
		if (!reply) return talk?.(RESULT_LINES.notChecked);
		const u = reply.unlocks;
		if (reply.outcome === "limped") return talk?.(RESULT_LINES.limped);
		talk?.(u.waveTomorrow ? RESULT_LINES.tomorrow : u.newWave ? RESULT_LINES.newWave : u.newGold ? RESULT_LINES.newGold : reply.medal ? MEDAL_LINE[reply.medal] : "");
	}, []);
	const stars = useCountUp(reply?.stars ?? 0, 600);
	const back = screenUrl("results", true);
	const style = back ? { ["--ff-back"]: `url(${back})` } : void 0;
	if (!reply) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "ff-results",
		"aria-labelledby": "ff-res-h",
		style,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ff-results__card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "ff-res-h",
					className: "ff-h",
					tabIndex: -1,
					ref: heading,
					children: def.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: RESULT_LINES.notChecked }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ff-row",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "ff-btn ff-btn--play ff-btn--big",
						"data-key": "enter",
						onClick: onAgain,
						children: "Try again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "ff-btn ff-btn--ghost",
						"data-key": "esc",
						onClick: onMap,
						children: "Map"
					})]
				})
			]
		})
	});
	const { unlocks } = reply;
	const limped = reply.outcome === "limped";
	const pct = reply.poppable > 0 ? Math.round(reply.popped / reply.poppable * 100) : 100;
	const cratesRight = reply.crates.filter(Boolean).length;
	const nextWave = !limped && wave < WAVES.length && waveOpen(reply.progress, wave + 1, today, unlimited, double) ? waveByN(wave + 1) : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ff-results",
		"aria-labelledby": "ff-res-h",
		style,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "ff-results__rays",
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ff-results__card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					id: "ff-res-h",
					className: "ff-h",
					tabIndex: -1,
					ref: heading,
					children: [
						def.name,
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: limped ? "ff-results__limp" : "ff-results__done",
							children: limped ? "Limped home" : "cleared!"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ff-results__top",
					children: [reply.medal ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `ff-bigmedal ff-bigmedal--${reply.medal}`,
						role: "img",
						"aria-label": `${MEDAL_WORD[reply.medal]} medal`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: MEDAL_WORD[reply.medal] })
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ff-kea-note",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeaFace, { size: 72 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: RESULT_LINES.limped })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "ff-results__stars",
							"aria-label": `${reply.stars} stars collected`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ff-ico ff-ico--star",
									"aria-hidden": "true"
								}),
								stars,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: " stars" }),
								gentle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									title: "Gentle mode",
									"aria-label": "Gentle mode",
									children: " 🪶"
								})
							]
						}),
						unlocks.newGold && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "ff-party",
							children: ["🥇 ", RESULT_LINES.newGold]
						}),
						unlocks.newBest && !unlocks.firstClear && !unlocks.newGold && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "ff-party",
							children: ["⭐ ", RESULT_LINES.newBest]
						}),
						unlocks.bossDown && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "ff-party",
							children: "💥 Boss beaten!"
						}),
						unlocks.bossDown && PAINTS.find((p) => p.wave === wave) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "ff-party",
							children: [
								"🎨 New paint job: ",
								PAINTS.find((p) => p.wave === wave)?.name,
								"! Pick it in the Hangar."
							]
						}),
						gentle && !limped && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "ff-dim",
							children: "Gentle mode clear. Gold needs normal mode."
						})
					] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ff-results__cols",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "ff-table",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", {
							className: "ff-sr",
							children: "How the flight went"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								children: "Swarm popped"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [
								reply.popped,
								" of ",
								reply.poppable,
								" (",
								pct,
								"%)"
							] })] }),
							maths && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								children: "Crates right"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [
								cratesRight,
								" of ",
								reply.crates.length
							] })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								children: "Bombs used"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: reply.bombsUsed })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								children: "Shield left"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: Math.round(reply.shieldLeft) })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "ff-table__total",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "row",
									children: "Stars banked"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: ["+", unlocks.starsBanked] })]
							})
						] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ff-found",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "ff-found__row",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ff-ico ff-ico--star",
										"aria-hidden": "true"
									}),
									" You have ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: reply.progress.stars }),
									" stars to spend"
								]
							}),
							unlocks.replay && !unlocks.capped && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "ff-found__row",
								children: [
									"Replay: you keep a quarter of the stars (",
									unlocks.starsBanked,
									" of ",
									unlocks.starsEarned,
									"). New waves pay in full."
								]
							}),
							unlocks.capped && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "ff-found__row",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Today’s replay stars are used up" }),
									", so this flight banked ",
									unlocks.starsBanked,
									". They come back tomorrow, and new waves always pay in full."
								]
							}),
							!limped && pct < 60 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "ff-found__row ff-dim",
								children: "Pop 60% of the Swarm for silver."
							}),
							!limped && pct >= 60 && pct < 85 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "ff-found__row ff-dim",
								children: "Pop 85% and keep half your shield for gold."
							})
						]
					})]
				}),
				(unlocks.newWave || unlocks.waveTomorrow) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ff-unlocks",
					role: "status",
					children: [unlocks.newWave && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["🗺️ ", RESULT_LINES.newWave] }), unlocks.waveTomorrow && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["🌙 ", RESULT_LINES.tomorrow] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ff-row ff-row--end",
					children: [
						nextWave && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "ff-btn ff-btn--play ff-btn--big",
							"data-key": "enter",
							onClick: () => onNext(nextWave.n),
							children: ["Next wave: ", nextWave.name]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: nextWave ? "ff-btn" : "ff-btn ff-btn--play ff-btn--big",
							"data-key": nextWave ? "a" : "enter",
							onClick: onAgain,
							children: limped ? "Try again" : "Fly again"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ff-btn",
							"data-key": "h",
							onClick: onHangar,
							children: "Hangar"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ff-btn ff-btn--ghost",
							"data-key": "esc",
							onClick: onMap,
							children: "Map"
						})
					]
				})
			]
		})]
	});
}
/** The results of a Boss Rush or Endless Skies run (the server's replay): how far it got, the best kept, and the stars. */
function ModeResults({ reply, mode, gentle, maths, onAgain, onHangar, onMap, talk }) {
	const def = modeDef(mode);
	const heading = (0, import_react.useRef)(null);
	const finished = reply?.outcome === "finished";
	const line = !reply ? RESULT_LINES.notChecked : mode === "rush" ? finished ? KEA_MODE.rushDone : KEA_MODE.rushLimped : finished ? KEA_MODE.endlessDone : KEA_MODE.endlessLimped;
	(0, import_react.useEffect)(() => {
		heading.current?.focus();
		talk?.(reply?.mode?.newBest ? RESULT_LINES.newBest : line);
	}, []);
	const stars = useCountUp(reply?.stars ?? 0, 600);
	const back = screenUrl("results", true);
	const style = back ? { ["--ff-back"]: `url(${back})` } : void 0;
	const m = reply?.mode;
	const buttons = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "ff-row ff-row--end",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "ff-btn ff-btn--play ff-btn--big",
				"data-key": "enter",
				onClick: onAgain,
				children: "Fly again"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "ff-btn",
				"data-key": "h",
				onClick: onHangar,
				children: "Hangar"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "ff-btn ff-btn--ghost",
				"data-key": "esc",
				onClick: onMap,
				children: "Map"
			})
		]
	});
	if (!reply || !m) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "ff-results",
		"aria-labelledby": "ff-res-h",
		style,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ff-results__card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "ff-res-h",
					className: "ff-h",
					tabIndex: -1,
					ref: heading,
					children: def.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: RESULT_LINES.notChecked }),
				buttons
			]
		})
	});
	const { unlocks } = reply;
	const best = mode === "rush" ? m.best > 0 ? clock(m.best / 60) : "–" : clock(m.best);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ff-results",
		"aria-labelledby": "ff-res-h",
		style,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "ff-results__rays",
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ff-results__card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					id: "ff-res-h",
					className: "ff-h",
					tabIndex: -1,
					ref: heading,
					children: [
						def.name,
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: finished ? "ff-results__done" : "ff-results__limp",
							children: finished ? "finished!" : "Limped home"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ff-results__top",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ff-kea-note",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeaFace, { size: 72 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: line })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "ff-results__stars",
							"aria-label": `${reply.stars} stars collected`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ff-ico ff-ico--star",
									"aria-hidden": "true"
								}),
								stars,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: " stars" }),
								gentle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									title: "Gentle mode",
									"aria-label": "Gentle mode",
									children: " 🪶"
								})
							]
						}),
						m.newBest && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "ff-party",
							children: ["⭐ ", RESULT_LINES.newBest]
						}),
						m.firstFinish && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "ff-party",
							children: "👑 Boss Rush finished for the first time! These stars pay in full."
						})
					] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ff-results__cols",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "ff-table",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", {
							className: "ff-sr",
							children: "How the run went"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [
							mode === "rush" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								children: "Bosses beaten"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [
								m.bosses,
								" of ",
								RUSH_BOSSES.length
							] })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								children: mode === "rush" ? "Time" : "Time in the air"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: clock(m.seconds) })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								children: mode === "rush" ? finished ? "Best time" : "Best finished time" : "Best time in the air"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: best })] }),
							maths && mode === "endless" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								children: "Checkpoints right"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [
								m.checkpointsRight,
								" of ",
								m.checkpoints
							] })] }),
							maths && mode === "rush" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								children: "Crates right"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [
								reply.crates.filter(Boolean).length,
								" of ",
								reply.crates.length
							] })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								children: "Swarm popped"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: reply.popped })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "ff-table__total",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "row",
									children: "Stars banked"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: ["+", unlocks.starsBanked] })]
							})
						] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ff-found",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "ff-found__row",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ff-ico ff-ico--star",
										"aria-hidden": "true"
									}),
									" You have ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: reply.progress.stars }),
									" stars to spend"
								]
							}),
							unlocks.replay && !unlocks.capped && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "ff-found__row",
								children: [
									"Modes keep a quarter of their stars (",
									unlocks.starsBanked,
									" of ",
									unlocks.starsEarned,
									")",
									mode === "endless" ? ", and every checkpoint bonus" : "",
									"."
								]
							}),
							unlocks.capped && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "ff-found__row",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Today’s replay stars are used up" }),
									", so this run banked ",
									unlocks.starsBanked,
									". They come back tomorrow."
								]
							})
						]
					})]
				}),
				buttons
			]
		})]
	});
}
//#endregion
//#region src/games/falcon/voiceLines.ts
/**
* Every line Bella says in Falcon Flight (a clip each: public/voice/falcon/<slug>.mp3, recorded by
* `python3 -I scripts/voice-clips.py falcon` once the clips are made). Built from words.ts, the same words the screens show.
*/
function allVoiceLines() {
	const lines = [
		...Object.values(KEA),
		...Object.values(KEA_ROBOT),
		...Object.values(KEA_HAZARD),
		...Object.values(KEA_CHEER),
		...Object.values(KEA_STORY),
		...Object.values(KEA_MODE),
		...Object.values(SHORT),
		...Object.values(PRIZE_LINE),
		...Object.values(BOSSES).map((b) => b.name),
		...SECTORS,
		...Object.values(SECTOR_LINE),
		...WAVES.map((w) => w.name),
		...WAVES.map((w) => w.news),
		...Object.values(MEDAL_LINE),
		...Object.values(RESULT_LINES),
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
//#region src/games/falcon/FalconGame.tsx
/**
* Falcon Flight: the map, the Hangar, How to play, the flight and the results (docs/FALCON-PLAN.md). Everything sits in one
* full-window layer (`.ff-window`) over the hub. The game only talks to the backend it is given: the school's server in the
* hub (./backend.ts), the trial one in the preview (./trial.ts).
*/
var GENTLE_KEY = "falcon-gentle";
var readGentle = () => {
	try {
		return localStorage.getItem(GENTLE_KEY) === "1";
	} catch {
		return false;
	}
};
/** Which first-time tips a pupil has had, from what they have done (the server keeps no separate list for Falcon Flight). */
var seenFrom = (p) => [
	...p.crates > 0 ? ["crate"] : [],
	...waveRecord(p, "4").clears > 0 ? ["boss"] : [],
	...p.bombsUsed > 0 ? ["bomb"] : [],
	...p.flights >= 2 ? ["shield"] : [],
	...p.flights > 0 ? ["hangar"] : [],
	...hintsSeenFrom(p),
	...p.gear.guns > 1 || p.gear.shield > 1 || p.gear.wingmates > 0 || p.gear.owned.spread + p.gear.owned.homing + p.gear.owned.laser > 0 ? ["shop"] : []
];
/** The wave "Take off" flies: the first open one not yet cleared, else the furthest open one. */
function takeOffWave(p, today, unlimited, double) {
	const fresh = WAVES.find((w) => waveRecord(p, w.id).clears === 0 && waveOpen(p, w.n, today, unlimited, double));
	if (fresh) return fresh.n;
	return [...WAVES].reverse().find((w) => waveOpen(p, w.n, today, unlimited, double))?.n ?? 1;
}
function FalconGame({ backend, extra, onServer = false, autopilot }) {
	const [screen, setScreen] = (0, import_react.useState)("map");
	const rootRef = (0, import_react.useRef)(null);
	useGameKeys(rootRef, screen !== "play");
	const [loaded, setLoaded] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const [gentle, setGentle] = (0, import_react.useState)(readGentle);
	const [run, setRun] = (0, import_react.useState)(null);
	const [wave, setWave] = (0, import_react.useState)(1);
	/** A Boss Rush or Endless Skies run (null: a wave). */
	const [mode, setMode] = (0, import_react.useState)(null);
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
	const begin = async (n, replayGuide = false, modeId = null) => {
		setBusy(true);
		setError(null);
		try {
			const def = waveByN(n) ?? WAVES[0];
			const r = await backend.start(modeId ?? def.id, gentle || loaded?.gentle === true);
			const p = loaded?.progress;
			setMode(modeId);
			setGuide(!modeId && n === 1 && (replayGuide || !!p && !p.guideDone && p.flights === 0 && waveRecord(p, def.id).clears === 0));
			setRun(r);
			setReply(null);
			setLoaded((l) => l && l.goesLeft !== null ? {
				...l,
				goesLeft: Math.max(0, l.goesLeft - 1)
			} : l);
			setWave(n);
			setScreen("play");
		} catch (e) {
			setError(e instanceof Error && e.message ? e.message : `Couldn’t start that ${modeId ? "flight" : "wave"}. Please try again.`);
			setScreen("map");
		}
		setBusy(false);
	};
	const guideDone = () => {
		backend.guideDone().then(setProgress, () => void 0);
	};
	if (failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, {
		rootRef,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ff-root ff-root--text",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ff-error",
				role: "alert",
				children: "Falcon Flight couldn’t load."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ff-row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "ff-btn ff-btn--play",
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
			className: "ff-root ff-root--text",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "ff-loading",
				role: "status",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ff-loading__plane",
					"aria-hidden": "true",
					children: "✈️"
				}), "Warming up the engines…"]
			})
		})
	});
	if (!loaded.enabled) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, {
		rootRef,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ff-root ff-root--text",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ff-error",
				role: "status",
				children: "Falcon Flight isn’t switched on for your class yet."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})]
		})
	});
	const progress = loaded.progress;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, {
		rootRef,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ff-root",
			"data-screen": screen,
			children: [
				screen === "map" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapScreen, {
					loaded,
					gentle,
					onGentle: chooseGentle,
					onPlay: (n) => void begin(n),
					onMode: (id) => void begin(0, false, id),
					busy,
					error,
					onHangar: () => setScreen("hangar"),
					onHowTo: () => setScreen("howto"),
					voice,
					talk
				}), extra?.({ reload })] }),
				screen === "hangar" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hangar, {
					progress: loaded.progress,
					backend,
					firstTime: progress.flights === 0,
					shopTip: progress.flights > 0 && progress.stars > 0,
					onProgress: setProgress,
					onBack: () => {
						setScreen("map");
						reload();
					},
					mathsOn: loaded.maths,
					talk,
					tipSeen: tips.has,
					markTip: tips.mark,
					takeOffLabel: `wave ${takeOffWave(progress, loaded.today, loaded.unlimited, loaded.double === true)}`,
					onTakeOff: () => void begin(takeOffWave(progress, loaded.today, loaded.unlimited, loaded.double === true))
				}),
				screen === "howto" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlay, {
					onBack: () => setScreen("map"),
					onReplayGuide: () => void begin(1, true),
					busy,
					talk
				}),
				screen === "play" && run && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayScreen, {
					backend,
					start: run,
					guide,
					talk,
					seen: tips.has,
					markSeen: tips.mark,
					onGuideDone: guideDone,
					autopilot: autopilot?.fly,
					speed: autopilot?.speed,
					onLeave: () => {
						setRun(null);
						setScreen("map");
						reload();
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
				screen === "results" && reply && run && mode && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModeResults, {
					reply: reply.reply,
					mode,
					gentle: run.gentle,
					maths: run.maths,
					talk,
					onAgain: () => void begin(0, false, mode),
					onHangar: () => setScreen("hangar"),
					onMap: () => {
						setScreen("map");
						reload();
					}
				}),
				screen === "results" && reply && run && !mode && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResultsScreen, {
					reply: reply.reply,
					wave,
					gentle: run.gentle,
					maths: run.maths,
					today: loaded.today,
					unlimited: loaded.unlimited,
					double: loaded.double === true,
					talk,
					onNext: (n) => void begin(n),
					onAgain: () => void begin(wave),
					onHangar: () => setScreen("hangar"),
					onMap: () => {
						setScreen("map");
						reload();
					}
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: ["falcon"],
					watch: reply?.reply ?? null,
					off: !onServer
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["falcon"],
					watch: reply?.reply ?? null,
					off: !onServer
				})
			]
		})
	});
}
/** Falcon Flight covers the whole window, over the hub's bar (docs/game-guide/3-files-and-clashes.md "Full window"). */
function Window({ children, rootRef }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "ff-window",
		ref: rootRef,
		children
	});
}
//#endregion
//#region src/games/falcon/backend.ts
/**
* What Falcon Flight's screens ask of the server: the calls of the `falcon` function, exactly as shared/falcon/server.ts reads
* them (`body.type`). The real school server is `liveFalcon` below (the named functions at the foot use it); the preview's trial
* backend runs the very same rules in the browser and implements the same `FalconBackend`. Nothing that counts is decided here:
* the server marks every crate answer and replays the flight's inputs.
*/
/** A refusal or failure, with words a child (or their teacher) can be shown. */
var FalconError = class extends Error {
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
		throw new FalconError(typeof r.body.error === "string" ? r.body.error : "Something went wrong. Please try again soon.", typeof r.body.code === "string" ? r.body.code : void 0);
	}
	const progress = (r) => r.progress;
	return {
		load: async () => await ask({ type: "load" }),
		start: async (wave, gentle) => await ask({
			type: "start",
			wave,
			gentle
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
				if (e instanceof FalconError && (e.code === "not-done" || e.code === "too-fast")) return null;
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
		shopFit: async (special) => progress(await ask({
			type: "shop",
			fit: special
		})),
		shopPaint: async (paint) => progress(await ask({
			type: "shop",
			paint
		})),
		guideDone: async () => progress(await ask({ type: "guide" }))
	};
}
/** The real school server. */
var liveFalcon = fromServer((body) => askGameFunction("falcon", body, "Falcon Flight couldn’t be reached. Check the internet and try again.", 2e4));
//#endregion
//#region src/games/falcon/FalconPlay.tsx
/**
* Falcon Flight in the hub, on the school's `falcon` server function (./backend.ts). The preview plays the same screens on the
* browser-only trial backend instead (./trial.ts).
*/
function FalconPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FalconGame, {
		backend: liveFalcon,
		onServer: true
	});
}
//#endregion
export { FalconPlay };

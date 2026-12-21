import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { $c as SHARD, Ac as BOSSES, Bc as GENTLE_DAMAGE, Cc as floorTitle, Dc as weightedPick, Ec as makeRng, Fc as DIR8, Gc as HERO_SAFE_S, Hc as GOLD_HEALTH, Ic as DT, Jc as MAX_RUN_STEPS, Kc as HOP, Lc as FLOOR_DAMAGE_GROWTH, Mc as BOSS_STUN_HIT, Nc as BOSS_WRONG_DAZE_S, Oc as slotOf, Pc as CRITTERS, Qc as QUIT, Rc as FLOOR_GEM_GROWTH, Sc as floorTier, Tc as hashSeed, Uc as GOLD_RATE, Vc as GENTLE_SPEED, Wc as HEALTH_BY_LEVEL, Xc as POTION, Yc as PEBBLE, Zc as POTION_HEAL, _c as DEEPER, al as TRAIL, bc as floorById, el as SILVER_RATE, gc as CAVES, hc as ALL_FLOORS, il as TELEGRAPH_S, jc as BOSS_DAZE_S, kc as BONES_DOWN_S, nl as SKILL_2, qc as LANTERN_R, rl as TAP_R, tl as SKILL_1, vc as FLOORS, wc as roomAt, xc as floorByN, yc as buildCourse, zc as FLOOR_HP_GROWTH } from "./registry-CrLE76EO.js";
import { t as sharedAudio } from "./audio-ZrG5zczU.js";
import { t as askGameFunction } from "./gameFunction-CDIvCaCG.js";
import { a as turnsToday } from "./unlimited-D6gB6xjU.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak, o as useReadAloud } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { t as MusicButton } from "./GameMusic-D725CURl.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { a as KeyBadge, l as useSeenKinds, m as PointingHand, o as useGameKeys, u as FirstTimeTip } from "./kit-Bej5Vtz7.js";
//#region shared/deepglow/heroes.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var HERO_IDS = [
	"knight",
	"mage",
	"guardian"
];
var HEROES = {
	knight: {
		id: "knight",
		name: "Knight",
		hpBonus: 0,
		power: 7,
		range: 1.3,
		cooldownS: .55,
		projectile: false,
		boltSpeed: 0,
		skills: [{
			id: "spin",
			name: "Spin",
			cooldownS: 5,
			kind: "spin",
			reach: 1.6,
			power: 1.5
		}, {
			id: "dash",
			name: "Dash",
			cooldownS: 6,
			kind: "dash",
			reach: 3,
			power: 2
		}]
	},
	mage: {
		id: "mage",
		name: "Frost Mage",
		hpBonus: -10,
		power: 6,
		range: 4.5,
		cooldownS: .7,
		projectile: true,
		boltSpeed: 10,
		skills: [{
			id: "nova",
			name: "Frost Nova",
			cooldownS: 7,
			kind: "nova",
			reach: 2.5,
			power: 1.2
		}, {
			id: "blink",
			name: "Blink",
			cooldownS: 6,
			kind: "blink",
			reach: 3,
			power: 0
		}]
	},
	guardian: {
		id: "guardian",
		name: "Guardian",
		hpBonus: 30,
		power: 8,
		range: 1.3,
		cooldownS: .85,
		projectile: false,
		boltSpeed: 0,
		skills: [{
			id: "bash",
			name: "Shield Bash",
			cooldownS: 6,
			kind: "bash",
			reach: 1.6,
			power: 2.5
		}, {
			id: "heal",
			name: "Glow Heal",
			cooldownS: 12,
			kind: "heal",
			reach: 0,
			power: 0
		}]
	}
};
var isHeroId = (v) => v === "knight" || v === "mage" || v === "guardian";
/** Nova slows for this long (seconds) to this share of speed; bash stuns for this long; heal gives this share of max health. */
var NOVA_SLOW = {
	seconds: 3,
	factor: .5
};
var HEAL_SHARE = .3;
//#endregion
//#region shared/deepglow/loot.ts
/**
* Deepglow's loot roller: wyrdloom's drop pipeline cut down (no uniques, sockets or gems). A chest's item is rolled from the
* run seed (made by the server) and the chest's index, so the server rolls the same item the browser shows:
*   1. a rarity, weighted by floor (better deeper down; a boss floor's last chest is rare or better)
*   2. a base for the slot and tier (tier by cave, sometimes one up)
*   3. affixes by rarity (common 0, magic 1, rare 2, epic 2 with a bigger roll), wyrdloom's prefix + base + suffix name.
*
* Exports (keep stable):
*   Slot, SLOTS, Rarity, RARITIES, Stat, Item, BASES, PREFIXES, SUFFIXES
*   rollLoot(runSeed, chest, floorN, bossChest) -> Item, rarityWeights(floorN, bossChest), salvageValue(item), itemScore(item),
*   isItem(v) (a saved item's shape is right)
*/
var SLOTS = [
	"weapon",
	"armour",
	"charm"
];
var RARITIES$1 = [
	"common",
	"magic",
	"rare",
	"epic"
];
/** Bases by slot and tier 1..4 (wyrdloom's items.json, plus a fourth glowing tier and charms in place of rings). */
var BASES = {
	weapon: [
		{
			name: "Rusty Dagger",
			stat: "power",
			value: 3
		},
		{
			name: "Iron Sword",
			stat: "power",
			value: 6
		},
		{
			name: "Steel Blade",
			stat: "power",
			value: 10
		},
		{
			name: "Glow Blade",
			stat: "power",
			value: 15
		}
	],
	armour: [
		{
			name: "Padded Tunic",
			stat: "health",
			value: 10
		},
		{
			name: "Chain Vest",
			stat: "health",
			value: 22
		},
		{
			name: "Plate Coat",
			stat: "health",
			value: 36
		},
		{
			name: "Crystal Mail",
			stat: "health",
			value: 55
		}
	],
	charm: [
		{
			name: "Tin Charm",
			stat: "luck",
			value: 5
		},
		{
			name: "Silver Charm",
			stat: "luck",
			value: 8
		},
		{
			name: "Gold Charm",
			stat: "luck",
			value: 12
		},
		{
			name: "Glow Charm",
			stat: "luck",
			value: 16
		}
	]
};
/** Kid-friendly affixes (wyrdloom's affixes.json renamed). Values grow by tier: × (1 + 0.3 · (tier − 1)). */
var PREFIXES = [
	{
		name: "Sharp",
		slots: ["weapon"],
		stat: "power",
		min: 2,
		max: 4
	},
	{
		name: "Mighty",
		slots: ["weapon", "charm"],
		stat: "power",
		min: 3,
		max: 5
	},
	{
		name: "Sturdy",
		slots: ["armour", "charm"],
		stat: "health",
		min: 8,
		max: 14
	},
	{
		name: "Brave",
		slots: ["armour"],
		stat: "health",
		min: 10,
		max: 16
	},
	{
		name: "Sparkly",
		slots: [
			"weapon",
			"armour",
			"charm"
		],
		stat: "luck",
		min: 5,
		max: 10
	},
	{
		name: "Speedy",
		slots: ["armour", "charm"],
		stat: "speed",
		min: 4,
		max: 8
	}
];
var SUFFIXES = [
	{
		name: "of the Bear",
		slots: [
			"weapon",
			"armour",
			"charm"
		],
		stat: "health",
		min: 6,
		max: 12
	},
	{
		name: "of the Glow",
		slots: ["weapon", "charm"],
		stat: "power",
		min: 2,
		max: 4
	},
	{
		name: "of Speed",
		slots: [
			"weapon",
			"armour",
			"charm"
		],
		stat: "speed",
		min: 4,
		max: 8
	},
	{
		name: "of Luck",
		slots: [
			"weapon",
			"armour",
			"charm"
		],
		stat: "luck",
		min: 6,
		max: 12
	},
	{
		name: "of the Owl",
		slots: ["armour", "charm"],
		stat: "luck",
		min: 4,
		max: 8
	}
];
var SALVAGE = {
	common: 5,
	magic: 15,
	rare: 40,
	epic: 100
};
var salvageValue = (item) => SALVAGE[item.rarity] ?? 0;
/** Rarity weights (common, magic, rare, epic) for a chest on floor n; a boss floor's last chest is rare or better. */
function rarityWeights(floorN, bossChest) {
	const n = Math.max(1, floorN);
	if (bossChest) return [["rare", 70 - 2 * n], ["epic", 30 + 2 * n]];
	return [
		["common", Math.max(8, 56 - 4 * n)],
		["magic", 34],
		["rare", 8 + 2 * n],
		["epic", 2 + n]
	];
}
/** The chest's item. Same run seed and chest: the same item, every time. */
function rollLoot(runSeed, chest, floorN, bossChest) {
	const rng = makeRng(hashSeed(`deepglow-loot:${runSeed}:${chest}`));
	const rarity = weightedPick(rng, rarityWeights(floorN, bossChest));
	const cave = Math.max(1, Math.min(3, Math.ceil(floorN / 4)));
	const bump = rng.next() < (bossChest ? .6 : .3) ? 1 : 0;
	const tier = Math.max(1, Math.min(4, (floorN <= 2 ? 1 : cave) + bump));
	const slot = SLOTS[rng.int(SLOTS.length)];
	const base = BASES[slot][tier - 1];
	const item = {
		id: `${runSeed}:${chest}`,
		slot,
		rarity,
		tier,
		name: base.name,
		power: 0,
		health: 0,
		speed: 0,
		luck: 0
	};
	item[base.stat] += base.value;
	const big = rarity === "epic" ? 1.5 : 1;
	let prefix = null;
	let suffix = null;
	if (rarity === "magic") {
		if (rng.next() < .5) prefix = pickAffix(rng, PREFIXES, slot);
		else suffix = pickAffix(rng, SUFFIXES, slot);
	} else if (rarity === "rare" || rarity === "epic") {
		prefix = pickAffix(rng, PREFIXES, slot);
		suffix = pickAffix(rng, SUFFIXES, slot);
	}
	for (const a of [prefix, suffix]) {
		if (!a) continue;
		const roll = a.min + rng.int(a.max - a.min + 1);
		item[a.stat] += Math.round(roll * (1 + .3 * (tier - 1)) * big);
	}
	item.name = `${prefix ? `${prefix.name} ` : ""}${base.name}${suffix ? ` ${suffix.name}` : ""}`;
	return item;
}
function pickAffix(rng, list, slot) {
	return rng.pick(list.filter((a) => a.slots.includes(slot)));
}
/** A rough worth for "is this better?" (the next-step line and the bag's overflow). */
var itemScore = (i) => i.power * 3 + i.health + i.speed * 1.5 + i.luck * .8;
/** A saved or sent item has the right shape. */
function isItem(v) {
	if (!v || typeof v !== "object") return false;
	const i = v;
	return typeof i.id === "string" && SLOTS.includes(i.slot) && RARITIES$1.includes(i.rarity) && typeof i.name === "string" && [
		i.tier,
		i.power,
		i.health,
		i.speed,
		i.luck
	].every((n) => typeof n === "number" && Number.isFinite(n));
}
//#endregion
//#region shared/deepglow/camp.ts
/**
* Deepglow's camp: the Smith's upgrades (docs/DEEPGLOW-PLAN.md section 3), the hero pick, and the bag's equip / unequip /
* salvage rules, all pure (Falcon Flight's gear.ts). The server works every change out; the preview uses the same functions.
*
* Exports (keep stable):
*   Upgrade, UPGRADES (levels, prices, words), upgradeById(id), levelOf(camp, id), nextLevel(camp, id), priceOf(camp, id) -> gems | null
*   CampState, emptyCamp(), fixCamp(raw), Loadout, startLoadout(hero), loadoutFrom(camp, bag) -> Loadout, statsOf(loadout) -> Stats
*   Stats { maxHp, power, speed, luck, lanternR }
*   Camp ({ gems, camp, bag }), CampRefusal, buyUpgrade(p, id), equipItem(p, itemId), unequip(p, slot), salvage(p, itemId), salvageAll(p), pickHero(p, hero)
*     -> the same object with the change | CampRefusal { refused: 'unknown' | 'maxed' | 'gems' | 'not-owned' | 'equipped' | 'nothing' }
*
* The saved shape (contract): camp = { hero, heroesPicked, power 1..5, health 1..5, lantern 1..3, potions 0..3,
* equipped: { weapon, armour, charm: item id | null } }. Potions are bought one at a time (60 gems, up to 3) and used up in a run.
*/
var UPGRADES = [
	{
		id: "power",
		name: "Power",
		prices: [
			0,
			120,
			300,
			600,
			1e3
		],
		max: 5,
		what: "+2 attack each level."
	},
	{
		id: "health",
		name: "Health",
		prices: [
			0,
			150,
			350,
			700,
			1100
		],
		max: 5,
		what: "More hearts: 100, 125, 150, 180, then 220."
	},
	{
		id: "lantern",
		name: "Lantern",
		prices: [
			0,
			250,
			600
		],
		max: 3,
		what: "A bigger circle of light, and gems fly to you from further."
	},
	{
		id: "potion",
		name: "Potion",
		prices: [60],
		max: 3,
		what: "Drink it in a fight for +40% health. Used up. Hold up to 3."
	}
];
var upgradeById = (id) => UPGRADES.find((u) => u.id === id);
var emptyCamp = () => ({
	hero: "knight",
	heroesPicked: false,
	power: 1,
	health: 1,
	lantern: 1,
	potions: 0,
	equipped: {
		weapon: null,
		armour: null,
		charm: null
	}
});
var clampInt = (v, lo, hi, d) => typeof v === "number" && Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.floor(v))) : d;
/** A saved camp with every field in range. */
function fixCamp(raw) {
	const e = emptyCamp();
	if (!raw || typeof raw !== "object") return e;
	const eq = raw.equipped ?? {};
	return {
		hero: isHeroId(raw.hero) ? raw.hero : e.hero,
		heroesPicked: raw.heroesPicked === true,
		power: clampInt(raw.power, 1, 5, 1),
		health: clampInt(raw.health, 1, 5, 1),
		lantern: clampInt(raw.lantern, 1, 3, 1),
		potions: clampInt(raw.potions, 0, 3, 0),
		equipped: {
			weapon: eq.weapon ?? null,
			armour: eq.armour ?? null,
			charm: eq.charm ?? null
		}
	};
}
/** The run's loadout from the saved camp and bag (only equipped items that are in the bag). */
function loadoutFrom(raw, bag) {
	const camp = fixCamp(raw);
	const items = [];
	for (const slot of SLOTS) {
		const id = camp.equipped[slot];
		const item = id ? bag.find((i) => i.id === id && i.slot === slot) : void 0;
		if (item) items.push({ ...item });
	}
	return {
		hero: camp.hero,
		power: camp.power,
		health: camp.health,
		lantern: camp.lantern,
		potions: camp.potions,
		items
	};
}
function statsOf(loadout) {
	const hero = HEROES[isHeroId(loadout.hero) ? loadout.hero : "knight"];
	const lvl = (v, max) => Math.max(1, Math.min(max, Math.floor(v || 1)));
	let power = hero.power + 2 * (lvl(loadout.power, 5) - 1);
	let maxHp = HEALTH_BY_LEVEL[lvl(loadout.health, 5) - 1] + hero.hpBonus;
	let speed = 0;
	let luck = 0;
	for (const i of loadout.items ?? []) {
		power += i.power;
		maxHp += i.health;
		speed += i.speed;
		luck += i.luck;
	}
	return {
		maxHp,
		power,
		speed: Math.min(30, speed),
		luck,
		lanternR: LANTERN_R[lvl(loadout.lantern, 3) - 1]
	};
}
function levelOf(camp, id) {
	return id === "potion" ? camp.potions : camp[id];
}
/** The level a purchase would bring (null: already at the top; a potion: one more in stock). */
function nextLevel(camp, id) {
	const def = upgradeById(id);
	if (!def) return null;
	const now = levelOf(camp, id);
	return now < def.max ? now + 1 : null;
}
function priceOf(camp, id) {
	const def = upgradeById(id);
	const next = nextLevel(camp, id);
	if (!def || next === null) return null;
	return id === "potion" ? def.prices[0] : def.prices[next - 1];
}
//#endregion
//#region shared/deepglow/collection.ts
var emptyProgress = () => ({
	floors: {},
	gems: 0,
	gemsTotal: 0,
	popped: 0,
	chests: 0,
	epics: 0,
	flawless: 0,
	upgrades: 0,
	heroesCleared: [],
	guideDone: false,
	firstClearDay: {},
	camp: emptyCamp(),
	bag: [],
	gemsBanked: {
		day: "",
		n: 0
	},
	runs: 0
});
var num = (v, d = 0) => typeof v === "number" && Number.isFinite(v) ? v : d;
/** A saved progress with every field the game has (missing or junk fields get their defaults). */
function readProgress(raw) {
	const p = raw && typeof raw === "object" ? raw : {};
	const e = emptyProgress();
	return {
		...e,
		...p,
		floors: p.floors && typeof p.floors === "object" ? p.floors : {},
		gems: num(p.gems),
		gemsTotal: num(p.gemsTotal),
		popped: num(p.popped),
		chests: num(p.chests),
		epics: num(p.epics),
		flawless: num(p.flawless),
		upgrades: num(p.upgrades),
		runs: num(p.runs),
		guideDone: p.guideDone === true,
		heroesCleared: Array.isArray(p.heroesCleared) ? p.heroesCleared.filter(isHeroId) : [],
		firstClearDay: p.firstClearDay && typeof p.firstClearDay === "object" ? p.firstClearDay : {},
		camp: fixCamp(p.camp),
		bag: Array.isArray(p.bag) ? p.bag.filter(isItem) : [],
		gemsBanked: p.gemsBanked && typeof p.gemsBanked.day === "string" ? {
			day: p.gemsBanked.day,
			n: num(p.gemsBanked.n)
		} : e.gemsBanked
	};
}
var blank = () => ({
	clears: 0,
	best: 0,
	medal: null,
	bestGems: 0
});
var floorRecord = (p, id) => ({
	...blank(),
	...p.floors[id]
});
var floorsCleared = (p) => FLOORS.filter((f) => floorRecord(p, f.id).clears > 0).length;
var golds = (p) => FLOORS.filter((f) => floorRecord(p, f.id).medal === "gold").length;
var bossesBeaten = (p) => FLOORS.filter((f) => f.boss && floorRecord(p, f.id).clears > 0).length;
var deeperGolds = (p) => DEEPER.filter((f) => floorRecord(p, f.id).medal === "gold").length;
/** The deeper floors show once floor 12 is cleared. */
var deeperOpen = (p) => floorRecord(p, FLOORS[FLOORS.length - 1].id).clears > 0;
var newToday = (p, day) => Object.values(p.firstClearDay).filter((d) => d === day).length;
/**
* Floor 1 is always open. Floor n opens on an NZ day after the day floor n−1 was first cleared, or straight away on the teacher's
* "Unlimited today". A floor once cleared stays open. A Double Turns Day (`double`) lets two new floors open today.
*/
function floorOpen(p, n, today, unlimited = false, double = false) {
	const def = ALL_FLOORS.find((f) => f.n === n);
	if (!def) return false;
	if (n === 1 || floorRecord(p, def.id).clears > 0) return true;
	const before = ALL_FLOORS.find((f) => f.n === n - 1);
	if (floorRecord(p, before.id).clears === 0) return false;
	const day = p.firstClearDay[before.id];
	return unlimited || !day || day < today || newToday(p, today) < turnsToday(1, double);
}
/** Is the next floor waiting for tomorrow (the one before it cleared today)? */
function opensTomorrow(p, today, unlimited = false, double = false) {
	const next = ALL_FLOORS.find((f) => !floorOpen(p, f.n, today, unlimited, double));
	if (!next) return false;
	const before = ALL_FLOORS.find((f) => f.n === next.n - 1);
	return !!before && floorRecord(p, before.id).clears > 0;
}
/** An item in the bag that is better than what is worn in its slot (the best such), or null. */
function betterItem(p) {
	const camp = fixCamp(p.camp);
	let best = null;
	let gain = 0;
	for (const slot of SLOTS) {
		const worn = p.bag.find((i) => i.id === camp.equipped[slot]);
		const base = worn ? itemScore(worn) : 0;
		for (const i of p.bag) {
			if (i.slot !== slot || i.id === worn?.id) continue;
			const g = itemScore(i) - base;
			if (g > gain) {
				gain = g;
				best = i;
			}
		}
	}
	return best;
}
/** The next upgrade the gems already cover, as a pupil's sentence (null: nothing yet). Potions only when out of them. */
function affordable(p) {
	const camp = fixCamp(p.camp);
	for (const id of [
		"power",
		"health",
		"lantern",
		"potion"
	]) {
		const price = priceOf(camp, id);
		if (price === null || p.gems < price || id === "potion" && camp.potions > 0) continue;
		const def = upgradeById(id);
		return id === "potion" ? `Buy a potion for ${price} gems` : `Buy ${def.name} level ${camp[id] + 1} for ${price} gems`;
	}
	return null;
}
/** The map's and camp's next-step line: one action, in a pupil's words. */
function nextStep(raw, today, unlimited = false, double = false) {
	const p = readProgress(raw);
	const open = ALL_FLOORS.find((f) => floorOpen(p, f.n, today, unlimited, double) && floorRecord(p, f.id).clears === 0);
	if (open && open.n === 1) return `Go down to floor 1: ${open.name}`;
	const item = betterItem(p);
	if (item) return `Equip your new ${item.name}`;
	const buyLine = affordable(p);
	if (buyLine) return buyLine;
	if (open) return goDownLine(open);
	const notGold = ALL_FLOORS.find((f) => floorRecord(p, f.id).clears > 0 && floorRecord(p, f.id).medal !== "gold");
	if (opensTomorrow(p, today, unlimited, double)) return notGold ? `A new floor opens tomorrow. ${goldHint(p, notGold.id)}` : "A new floor opens tomorrow. Play again for more gems!";
	if (notGold) return goldHint(p, notGold.id);
	return deeperGolds(p) === DEEPER.length ? "Gold on every deeper floor too! You are a true Deep Delver." : "Gold on every floor! You beat the Ember Golem.";
}
/** "Go down to floor 3: Mushroom Hollow", or "Go deeper: Deeper 3, Mushroom Hollow". */
var goDownLine = (def) => def.base !== void 0 ? `Go deeper: Deeper ${def.base}, ${def.name.replace(/^Deeper: /, "")}` : `Go down to floor ${def.n}: ${def.name}`;
function goldHint(p, id) {
	const def = floorById(id);
	const name = def.base !== void 0 ? `Deeper ${def.base}` : def.name;
	return floorRecord(p, id).best < .85 ? `Gold on ${name} needs 85% of the Gloomlings popped (not in Gentle mode).` : `Gold on ${name} needs half your health left (not in Gentle mode).`;
}
//#endregion
//#region src/games/deepglow/art/paint/back/camp-800.webp?url
var camp_800_default = new URL("camp-800-CWgLn9pZ.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/back/camp.webp?url
var camp_default = new URL("camp-B9IAiowf.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/back/cave-crystal-800.webp?url
var cave_crystal_800_default = new URL("cave-crystal-800-CoTPoPwl.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/back/cave-crystal.webp?url
var cave_crystal_default = new URL("cave-crystal-S16Y8cfo.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/back/cave-ember-800.webp?url
var cave_ember_800_default = new URL("cave-ember-800-Dg5BXW5G.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/back/cave-ember.webp?url
var cave_ember_default = new URL("cave-ember-ClwbteEp.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/back/cave-mossglow-800.webp?url
var cave_mossglow_800_default = new URL("cave-mossglow-800-B--2gWl0.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/back/cave-mossglow.webp?url
var cave_mossglow_default = new URL("cave-mossglow-bgmQx-SR.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/back/map-800.webp?url
var map_800_default = new URL("map-800-DpjQpsp0.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/back/map.webp?url
var map_default = new URL("map-BW0hKERg.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/back/play-crystal-800.webp?url
var play_crystal_800_default = new URL("play-crystal-800-giySdhAs.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/back/play-crystal.webp?url
var play_crystal_default = new URL("play-crystal-DoVo40QU.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/back/play-ember-800.webp?url
var play_ember_800_default = new URL("play-ember-800-BYfEd6Hn.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/back/play-ember.webp?url
var play_ember_default = new URL("play-ember-C9cw6E0i.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/back/play-mossglow-800.webp?url
var play_mossglow_800_default = new URL("play-mossglow-800-Ck6wlBrk.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/back/play-mossglow.webp?url
var play_mossglow_default = new URL("play-mossglow-BqI3Mbxh.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/back/title-800.webp?url
var title_800_default = new URL("title-800-BGnPSlgu.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/back/title.webp?url
var title_default = new URL("title-XBvuFpjT.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/bosses/golem.webp?url
var golem_default = new URL("golem-D3b31UIw.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/bosses/king.webp?url
var king_default = new URL("king-CPTim7hk.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/bosses/wyrm.webp?url
var wyrm_default = new URL("wyrm-Dqo-qPjK.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/critters/archer.webp?url
var archer_default = new URL("archer-CoXFSXZU.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/critters/bat.webp?url
var bat_default = new URL("bat-BKq9C6RR.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/critters/bones.webp?url
var bones_default = new URL("bones-CRpsileh.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/critters/crab.webp?url
var crab_default = new URL("crab-DxX_ocaT.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/critters/hopper.webp?url
var hopper_default = new URL("hopper-R--c6IVs.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/critters/imp.webp?url
var imp_default = new URL("imp-BabAm8Vb.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/critters/slime.webp?url
var slime_default = new URL("slime-D174btc4.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/critters/wisp.webp?url
var wisp_default = new URL("wisp-Dy-blqzf.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/guide/pip.webp?url
var pip_default = new URL("pip-B8DgBJ4D.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/heroes/guardian.webp?url
var guardian_default = new URL("guardian-UT8k62jB.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/heroes/knight.webp?url
var knight_default = new URL("knight-DBBvr2gh.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/heroes/mage.webp?url
var mage_default = new URL("mage-BbBQzoHX.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/items/armour-1.webp?url
var armour_1_default = new URL("armour-1-OFfVHfqX.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/items/armour-2.webp?url
var armour_2_default = new URL("armour-2-Ce0EFdo-.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/items/armour-3.webp?url
var armour_3_default = new URL("armour-3-DtYG4nKU.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/items/armour-4.webp?url
var armour_4_default = new URL("armour-4-DNVrG7b7.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/items/charm-1.webp?url
var charm_1_default = new URL("charm-1-C72v9NoO.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/items/charm-2.webp?url
var charm_2_default = new URL("charm-2-CZReMmLd.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/items/charm-3.webp?url
var charm_3_default = new URL("charm-3-BLmdgZXn.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/items/charm-4.webp?url
var charm_4_default = new URL("charm-4-BhsUYumF.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/items/weapon-1.webp?url
var weapon_1_default = new URL("weapon-1-DI8CAdAY.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/items/weapon-2.webp?url
var weapon_2_default = new URL("weapon-2-C-HyVFxP.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/items/weapon-3.webp?url
var weapon_3_default = new URL("weapon-3-x1wJcSmi.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/items/weapon-4.webp?url
var weapon_4_default = new URL("weapon-4-GtVYFC0N.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/props/chest-open.webp?url
var chest_open_default = new URL("chest-open-B98Nk8mK.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/props/chest.webp?url
var chest_default = new URL("chest-g59KjERl.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/props/door.webp?url
var door_default = new URL("door--l8YOBGF.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/props/smith.webp?url
var smith_default = new URL("smith-BmQHgcpj.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art/paint/props/stairs.webp?url
var stairs_default = new URL("stairs-CEpTHlvI.webp", import.meta.url).href;
//#endregion
//#region src/games/deepglow/art.ts
var FILES = /* #__PURE__ */ Object.assign({
	"./art/paint/back/camp-800.webp": camp_800_default,
	"./art/paint/back/camp.webp": camp_default,
	"./art/paint/back/cave-crystal-800.webp": cave_crystal_800_default,
	"./art/paint/back/cave-crystal.webp": cave_crystal_default,
	"./art/paint/back/cave-ember-800.webp": cave_ember_800_default,
	"./art/paint/back/cave-ember.webp": cave_ember_default,
	"./art/paint/back/cave-mossglow-800.webp": cave_mossglow_800_default,
	"./art/paint/back/cave-mossglow.webp": cave_mossglow_default,
	"./art/paint/back/map-800.webp": map_800_default,
	"./art/paint/back/map.webp": map_default,
	"./art/paint/back/play-crystal-800.webp": play_crystal_800_default,
	"./art/paint/back/play-crystal.webp": play_crystal_default,
	"./art/paint/back/play-ember-800.webp": play_ember_800_default,
	"./art/paint/back/play-ember.webp": play_ember_default,
	"./art/paint/back/play-mossglow-800.webp": play_mossglow_800_default,
	"./art/paint/back/play-mossglow.webp": play_mossglow_default,
	"./art/paint/back/title-800.webp": title_800_default,
	"./art/paint/back/title.webp": title_default,
	"./art/paint/bosses/golem.webp": golem_default,
	"./art/paint/bosses/king.webp": king_default,
	"./art/paint/bosses/wyrm.webp": wyrm_default,
	"./art/paint/critters/archer.webp": archer_default,
	"./art/paint/critters/bat.webp": bat_default,
	"./art/paint/critters/bones.webp": bones_default,
	"./art/paint/critters/crab.webp": crab_default,
	"./art/paint/critters/hopper.webp": hopper_default,
	"./art/paint/critters/imp.webp": imp_default,
	"./art/paint/critters/slime.webp": slime_default,
	"./art/paint/critters/wisp.webp": wisp_default,
	"./art/paint/guide/pip.webp": pip_default,
	"./art/paint/heroes/guardian.webp": guardian_default,
	"./art/paint/heroes/knight.webp": knight_default,
	"./art/paint/heroes/mage.webp": mage_default,
	"./art/paint/items/armour-1.webp": armour_1_default,
	"./art/paint/items/armour-2.webp": armour_2_default,
	"./art/paint/items/armour-3.webp": armour_3_default,
	"./art/paint/items/armour-4.webp": armour_4_default,
	"./art/paint/items/charm-1.webp": charm_1_default,
	"./art/paint/items/charm-2.webp": charm_2_default,
	"./art/paint/items/charm-3.webp": charm_3_default,
	"./art/paint/items/charm-4.webp": charm_4_default,
	"./art/paint/items/weapon-1.webp": weapon_1_default,
	"./art/paint/items/weapon-2.webp": weapon_2_default,
	"./art/paint/items/weapon-3.webp": weapon_3_default,
	"./art/paint/items/weapon-4.webp": weapon_4_default,
	"./art/paint/props/chest-open.webp": chest_open_default,
	"./art/paint/props/chest.webp": chest_default,
	"./art/paint/props/door.webp": door_default,
	"./art/paint/props/smith.webp": smith_default,
	"./art/paint/props/stairs.webp": stairs_default
});
var artUrl = (path) => FILES[`./art/paint/${path}.webp`];
var screenUrl = (name, small = false) => small && artUrl(`back/${name}-800`) || artUrl(`back/${name}`);
var CAVE_NAMES = [
	"mossglow",
	"crystal",
	"ember"
];
var caveName = (cave) => CAVE_NAMES[Math.max(0, Math.min(2, cave - 1))];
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
/** Starts downloading the pictures a floor needs, so they are ready when the hero gets there. */
function preload(paths) {
	for (const p of paths) picture(p);
}
//#endregion
//#region shared/deepglow/pathfinding.ts
var DX = [
	1,
	-1,
	0,
	0
];
var DY = [
	0,
	0,
	1,
	-1
];
function findPath(grid, start, goal, maxNodes = 4096) {
	if (!grid.isWalkable(start.tx, start.ty)) return null;
	if (!grid.isWalkable(goal.tx, goal.ty)) return null;
	if (start.tx === goal.tx && start.ty === goal.ty) return [{
		tx: start.tx,
		ty: start.ty
	}];
	const nodes = new Array(grid.w * grid.h);
	const idx = (x, y) => y * grid.w + x;
	const startNode = {
		tx: start.tx,
		ty: start.ty,
		g: 0,
		f: heuristic(start, goal),
		parent: null,
		closed: false
	};
	nodes[idx(start.tx, start.ty)] = startNode;
	const open = [startNode];
	let looked = 0;
	while (open.length > 0) {
		let bestIx = 0;
		for (let i = 1; i < open.length; i++) if (open[i].f < open[bestIx].f) bestIx = i;
		const current = open[bestIx];
		open.splice(bestIx, 1);
		current.closed = true;
		if (current.tx === goal.tx && current.ty === goal.ty) return reconstruct(current);
		if (++looked > maxNodes) return null;
		for (let i = 0; i < 4; i++) {
			const nx = current.tx + DX[i];
			const ny = current.ty + DY[i];
			if (nx < 0 || ny < 0 || nx >= grid.w || ny >= grid.h) continue;
			if (!grid.isWalkable(nx, ny)) continue;
			const ni = idx(nx, ny);
			const g = current.g + 1;
			const existing = nodes[ni];
			if (existing) {
				if (existing.closed || g >= existing.g) continue;
				existing.g = g;
				existing.f = g + heuristic(existing, goal);
				existing.parent = current;
			} else {
				const n = {
					tx: nx,
					ty: ny,
					g,
					f: g + heuristic({
						tx: nx,
						ty: ny
					}, goal),
					parent: current,
					closed: false
				};
				nodes[ni] = n;
				open.push(n);
			}
		}
	}
	return null;
}
function heuristic(a, b) {
	return Math.abs(a.tx - b.tx) + Math.abs(a.ty - b.ty);
}
function reconstruct(end) {
	const path = [];
	let cur = end;
	while (cur) {
		path.push({
			tx: cur.tx,
			ty: cur.ty
		});
		cur = cur.parent;
	}
	path.reverse();
	return path;
}
var S$1 = (seconds) => Math.round(seconds * 30);
var dist = (ax, ay, bx, by) => Math.sqrt((ax - bx) * (ax - bx) + (ay - by) * (ay - by));
var NONE = () => [];
var heroTile = (s) => ({
	tx: Math.round(s.x),
	ty: Math.round(s.y)
});
var critterGone = (c) => !c.alive || c.downUntil > 0;
function isWalkable(course, s, tx, ty) {
	const m = course.map;
	if (tx < 0 || ty < 0 || tx >= m.w || ty >= m.h || m.tiles[ty * m.w + tx] !== 1) return false;
	for (let k = 0; k < course.doors.length; k++) if (!s.doorsOpen[k] && course.doors[k].tx === tx && course.doors[k].ty === ty) return false;
	return true;
}
/** How ready skill k (0 or 1) is: 1 ready, 0 just used. */
function skillReady(s, k) {
	const cd = S$1(HEROES[s.hero].skills[k].cooldownS);
	const left = s.cooldowns[k] - s.step;
	return left <= 0 ? 1 : Math.max(0, 1 - left / cd);
}
/** The boss's bar once it has woken (null before, and on floors without one). `lines` are the phase lines as shares of max health. */
function bossBar(s) {
	const b = s.boss;
	if (!b || !b.awake) return null;
	const lines = Array.from({ length: b.phases - 1 }, (_, k) => (b.phases - 1 - k) / b.phases);
	return {
		kind: b.kind,
		name: BOSSES[b.kind].name,
		hp: Math.max(0, b.hp),
		maxHp: b.maxHp,
		phase: b.phase,
		phases: b.phases,
		lines,
		alive: b.alive
	};
}
var makeTap = (tx, ty) => 1 + Math.max(0, Math.min(63, Math.round(tx))) + Math.max(0, Math.min(63, Math.round(ty))) * 64;
/** The tile a tap command names (null: not a tap). */
function tapTile(cmd) {
	if (!Number.isInteger(cmd) || cmd < 1 || cmd >= 4097) return null;
	const v = cmd - 1;
	return {
		tx: v % 64,
		ty: Math.floor(v / 64)
	};
}
/** `step:cmd` in base 36, comma separated, steps rising. */
function encodeInputs(cmds) {
	return cmds.map(([step, cmd]) => `${step.toString(36)}:${cmd.toString(36)}`).join(",");
}
function newRun(course, loadout, opts) {
	const stats = statsOf(loadout);
	const hero = HEROES[loadout.hero] ?? HEROES.knight;
	const tier = floorTier(course.def);
	const critters = course.critters.map((c, id) => makeCritter(id, c.kind, c.tx, c.ty, c.room, tier, !!c.sleepy, false));
	const rooms = course.map.rooms.length;
	const b = course.boss;
	const bossHp = b ? Math.round(BOSSES[b.kind].hp * tier.bossHp) : 0;
	return {
		step: 0,
		seed: opts.seed,
		hero: hero.id,
		x: course.start.tx,
		y: course.start.ty,
		hp: stats.maxHp,
		maxHp: stats.maxHp,
		power: stats.power,
		speed: stats.speed,
		luck: stats.luck,
		lanternR: stats.lanternR,
		range: hero.range,
		facing: 1,
		target: null,
		intent: null,
		path: [],
		repathAt: 0,
		attackAt: 0,
		cooldowns: [0, 0],
		safeUntil: 0,
		slowUntil: 0,
		critters,
		shots: [],
		bolts: [],
		trails: [],
		doorsOpen: course.doors.map(() => false),
		doorTries: course.doors.map(() => 0),
		chestsOpen: course.chests.map(() => false),
		chestRight: course.chests.map(() => null),
		revealed: Array.from({ length: rooms }, (_, i) => i === 0),
		boss: b ? {
			kind: b.kind,
			x: b.tx,
			y: b.ty,
			hp: bossHp,
			maxHp: bossHp,
			phase: 0,
			phases: BOSSES[b.kind].phases,
			move: "idle",
			moveIx: 0,
			nextAt: 0,
			stunUntil: 0,
			awake: false,
			alive: true,
			hidden: false,
			summons: 0,
			tele: [],
			facing: -1,
			hurtAt: -99
		} : null,
		stairsShown: !b,
		potions: Math.max(0, Math.min(3, Math.floor(loadout.potions || 0))),
		potionsUsed: 0,
		gems: 0,
		popped: 0,
		poppable: critters.length,
		loot: [],
		outcome: "playing",
		pending: null,
		flawless: true,
		firstRun: opts.firstRun === true,
		maths: opts.maths !== false,
		nextId: critters.length,
		quit: false
	};
}
/** A critter on a floor of this tier (floors.ts floorTier: deeper floors multiply health, damage and gems; floors 1 to 12 by 1). */
function makeCritter(id, kind, x, y, room, tier, sleepy, summoned) {
	const def = CRITTERS[kind];
	const floorN = tier.growthN;
	const hp = Math.round(def.hp * (1 + FLOOR_HP_GROWTH * (floorN - 1)) * tier.hp);
	return {
		id,
		kind,
		x,
		y,
		hp,
		maxHp: hp,
		awake: summoned,
		alive: true,
		stunUntil: 0,
		slowUntil: 0,
		facing: 1,
		room,
		sleepy,
		summoned,
		damage: def.damage * (1 + FLOOR_DAMAGE_GROWTH * (floorN - 1)) * tier.damage,
		gems: Math.round(def.gems * (1 + FLOOR_GEM_GROWTH * (floorN - 1)) * tier.gems),
		readyAt: 0,
		windupAt: 0,
		act: 0,
		actAt: 0,
		ax: x,
		ay: y,
		hopAt: 0,
		hvx: 0,
		hvy: 0,
		downUntil: 0,
		revived: false,
		trailAt: 0,
		hurtAt: -99,
		path: [],
		repathAt: 0
	};
}
var gridOf = (course, s) => ({
	w: course.map.w,
	h: course.map.h,
	isWalkable: (x, y) => isWalkable(course, s, x, y)
});
/** Can something walk straight from a to b (sampled every 0.25 tiles, with a little body width)? */
function lineClear(course, s, ax, ay, bx, by, width = .3) {
	const d = dist(ax, ay, bx, by);
	const n = Math.max(1, Math.ceil(d / .25));
	for (let i = 0; i <= n; i++) {
		const x = ax + (bx - ax) * i / n;
		const y = ay + (by - ay) * i / n;
		if (!isWalkable(course, s, Math.round(x - width), Math.round(y - width)) || !isWalkable(course, s, Math.round(x + width), Math.round(y - width)) || !isWalkable(course, s, Math.round(x - width), Math.round(y + width)) || !isWalkable(course, s, Math.round(x + width), Math.round(y + width))) return false;
	}
	return true;
}
/** The hero's path to a tile as smoothed waypoints; false if there is no way. */
function planPath(course, s, gx, gy) {
	const start = heroTile(s);
	const tiles = findPath(gridOf(course, s), start, {
		tx: gx,
		ty: gy
	});
	if (!tiles) return false;
	const way = [];
	let ax = s.x;
	let ay = s.y;
	let i = 1;
	while (i < tiles.length) {
		let j = i;
		while (j + 1 < tiles.length && lineClear(course, s, ax, ay, tiles[j + 1].tx, tiles[j + 1].ty)) j++;
		way.push({
			x: tiles[j].tx,
			y: tiles[j].ty
		});
		ax = tiles[j].tx;
		ay = tiles[j].ty;
		i = j + 1;
	}
	if (tiles.length === 1 && (s.x !== gx || s.y !== gy)) way.push({
		x: gx,
		y: gy
	});
	s.path = way;
	return true;
}
/** The nearest walkable tile to (tx, ty) within 3 (null: none). */
function nearestWalkable(course, s, tx, ty) {
	if (isWalkable(course, s, tx, ty)) return {
		tx,
		ty
	};
	let best = null;
	let bestD = Infinity;
	for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
		const d = dx * dx + dy * dy;
		if (d < bestD && isWalkable(course, s, tx + dx, ty + dy)) {
			bestD = d;
			best = {
				tx: tx + dx,
				ty: ty + dy
			};
		}
	}
	return best;
}
/** Moves a body by (dx, dy) if it stays on walkable tiles (each axis on its own, so it slides along walls). */
function slide(course, s, c, dx, dy) {
	let moved = false;
	if (dx !== 0 && isWalkable(course, s, Math.round(c.x + dx), Math.round(c.y))) {
		c.x += dx;
		moved = true;
	}
	if (dy !== 0 && isWalkable(course, s, Math.round(c.x), Math.round(c.y + dy))) {
		c.y += dy;
		moved = true;
	}
	return moved;
}
function stepRun(course, s, cmd, ctx = {}) {
	if (s.outcome !== "playing" || s.pending) return NONE();
	const ev = [];
	const c = {
		course,
		s,
		ev,
		emit: ctx.events === false ? () => void 0 : (e) => ev.push(e)
	};
	if (cmd === 5004) {
		s.quit = true;
		s.outcome = "fainted";
		c.emit({
			kind: "faint",
			x: s.x,
			y: s.y,
			text: "quit"
		});
		return ev;
	}
	if (cmd === 5001 || cmd === 5002) useSkill(c, cmd === 5001 ? 0 : 1);
	else if (cmd === 5003) drinkPotion(c);
	else {
		const tap = tapTile(cmd);
		if (tap) handleTap(c, tap.tx, tap.ty);
	}
	s.step++;
	heroAct(c);
	if (!s.pending) heroWalk(c);
	moveBolts(c);
	for (const k of s.critters) critterAct(c, k);
	separate(c);
	moveShots(c);
	bossAct(c);
	const room = roomAt(course.map, Math.round(s.x), Math.round(s.y));
	if (room >= 0 && !s.revealed[room]) {
		s.revealed[room] = true;
		c.emit({
			kind: "room",
			x: s.x,
			y: s.y,
			id: room
		});
	}
	if (s.boss && !s.boss.awake && s.boss.alive && room === course.map.rooms.length - 1) {
		s.boss.awake = true;
		s.boss.nextAt = s.step + S$1(1.2);
		c.emit({
			kind: "boss-in",
			x: s.boss.x,
			y: s.boss.y,
			text: BOSSES[s.boss.kind].name
		});
	}
	if (s.outcome === "playing" && s.stairsShown && !s.pending && s.path.length === 0 && Math.round(s.x) === course.stairs.tx && Math.round(s.y) === course.stairs.ty) {
		s.outcome = "cleared";
		c.emit({
			kind: "clear",
			x: s.x,
			y: s.y
		});
	}
	if (s.outcome === "playing" && s.step >= 18e3) {
		s.outcome = "fainted";
		c.emit({
			kind: "faint",
			x: s.x,
			y: s.y,
			text: "time"
		});
	}
	return ev;
}
function handleTap(c, tx, ty) {
	const { course, s } = c;
	let pick = null;
	let best = TAP_R;
	for (const k of s.critters) {
		if (critterGone(k)) continue;
		const d = dist(k.x, k.y, tx, ty);
		if (d <= best) {
			best = d;
			pick = k;
		}
	}
	s.intent = null;
	if (pick) {
		s.target = pick.id;
		s.path = [];
		s.repathAt = s.step;
		return;
	}
	const b = s.boss;
	if (b && b.alive && !b.hidden && b.awake && dist(b.x, b.y, tx, ty) <= BOSSES[b.kind].r + .6) {
		s.target = -1;
		s.path = [];
		s.repathAt = s.step;
		return;
	}
	s.target = null;
	const chest = course.chests.findIndex((ch) => ch.tx === tx && ch.ty === ty);
	if (chest >= 0 && !s.chestsOpen[chest]) {
		if (planPath(course, s, tx, ty)) s.intent = {
			kind: "chest",
			index: chest
		};
		return;
	}
	const door = course.doors.findIndex((d) => d.tx === tx && d.ty === ty);
	if (door >= 0 && !s.doorsOpen[door]) {
		if ([
			[1, 0],
			[-1, 0],
			[0, 1],
			[0, -1]
		].map(([dx, dy]) => ({
			tx: tx + dx,
			ty: ty + dy
		})).filter((p) => isWalkable(course, s, p.tx, p.ty)).sort((a, b) => dist(a.tx, a.ty, s.x, s.y) - dist(b.tx, b.ty, s.x, s.y)).find((p) => planPath(course, s, p.tx, p.ty))) s.intent = {
			kind: "door",
			index: door
		};
		return;
	}
	const spot = nearestWalkable(course, s, tx, ty);
	if (!spot) return;
	if (planPath(course, s, spot.tx, spot.ty)) s.intent = s.stairsShown && spot.tx === course.stairs.tx && spot.ty === course.stairs.ty ? {
		kind: "stairs",
		index: 0
	} : {
		kind: "walk",
		index: 0
	};
}
/** Where the hero's target is, and its body radius (null: gone). */
function targetSpot(s) {
	if (s.target === null) return null;
	if (s.target === -1) {
		const b = s.boss;
		return b && b.alive && !b.hidden ? {
			x: b.x,
			y: b.y,
			r: BOSSES[b.kind].r
		} : null;
	}
	const k = s.critters[s.target];
	return k && !critterGone(k) ? {
		x: k.x,
		y: k.y,
		r: CRITTERS[k.kind].r
	} : null;
}
/** Fights the target, opens what the hero walked to, or picks a fight with a critter in reach when standing still. */
function heroAct(c) {
	const { course, s } = c;
	const hero = HEROES[s.hero];
	if (s.target === null && s.intent === null && s.path.length === 0) {
		let best = Infinity;
		for (const k of s.critters) {
			if (critterGone(k) || !k.awake) continue;
			const d = dist(k.x, k.y, s.x, s.y) - CRITTERS[k.kind].r;
			if (d <= s.range + .2 && d < best && (!hero.projectile || lineClear(course, s, s.x, s.y, k.x, k.y, 0))) {
				best = d;
				s.target = k.id;
			}
		}
		const b = s.boss;
		if (s.target === null && b && b.awake && b.alive && !b.hidden && dist(b.x, b.y, s.x, s.y) - BOSSES[b.kind].r <= s.range + .2) s.target = -1;
	}
	const t = targetSpot(s);
	if (s.target !== null && !t) {
		s.target = null;
		s.path = [];
	}
	if (t) {
		const d = dist(t.x, t.y, s.x, s.y) - t.r;
		const sees = !hero.projectile || lineClear(course, s, s.x, s.y, t.x, t.y, 0);
		if (d <= s.range && sees) {
			s.path = [];
			s.facing = t.x >= s.x ? 1 : -1;
			if (s.step >= s.attackAt) {
				s.attackAt = s.step + S$1(hero.cooldownS);
				if (hero.projectile) s.bolts.push({
					x: s.x,
					y: s.y,
					target: s.target,
					damage: s.power,
					until: s.step + S$1(1.5)
				});
				else hitTarget(c, s.target, s.power);
			}
		} else if (s.step >= s.repathAt || s.path.length === 0) {
			s.repathAt = s.step + 6;
			const spot = nearestWalkable(course, s, Math.round(t.x), Math.round(t.y));
			if (!spot || !planPath(course, s, spot.tx, spot.ty)) {
				s.target = null;
				s.path = [];
			}
		}
		return;
	}
	const it = s.intent;
	if (it && it.kind === "chest") {
		const ch = course.chests[it.index];
		if (dist(ch.tx, ch.ty, s.x, s.y) <= .8 || s.path.length === 0 && dist(ch.tx, ch.ty, s.x, s.y) <= 1.5) {
			s.intent = null;
			s.path = [];
			openChest(c, it.index);
		} else if (s.path.length === 0) s.intent = null;
	} else if (it && it.kind === "door") {
		const dr = course.doors[it.index];
		if (!s.doorsOpen[it.index] && dist(dr.tx, dr.ty, s.x, s.y) <= 1.3) {
			s.intent = null;
			s.path = [];
			ask(c, "door", it.index, dr.tx, dr.ty);
		} else if (s.path.length === 0) s.intent = null;
	} else if (it && s.path.length === 0) s.intent = null;
}
function heroWalk(c) {
	const { s } = c;
	if (s.path.length === 0) return;
	let left = 3 * (1 + s.speed / 100) * (s.slowUntil > s.step ? .6 : 1) * DT;
	const tx0 = Math.round(s.x);
	const ty0 = Math.round(s.y);
	while (left > 0 && s.path.length > 0) {
		const p = s.path[0];
		const d = dist(p.x, p.y, s.x, s.y);
		if (d <= left) {
			s.x = p.x;
			s.y = p.y;
			left -= d;
			s.path.shift();
		} else {
			s.x += (p.x - s.x) / d * left;
			s.y += (p.y - s.y) / d * left;
			left = 0;
		}
		if (Math.abs(p.x - s.x) > .01) s.facing = p.x > s.x ? 1 : -1;
	}
	if (Math.round(s.x) !== tx0 || Math.round(s.y) !== ty0) c.emit({
		kind: "step",
		x: s.x,
		y: s.y
	});
}
function hitTarget(c, target, amount) {
	if (target === -1) hurtBoss(c, amount);
	else hurtCritter(c, c.s.critters[target], amount);
}
function moveBolts(c) {
	const { s } = c;
	const hero = HEROES[s.hero];
	const keep = [];
	for (const b of s.bolts) {
		const prev = s.target;
		s.target = b.target;
		const t = targetSpot(s);
		s.target = prev;
		if (!t || s.step > b.until) continue;
		const d = dist(t.x, t.y, b.x, b.y);
		const v = hero.boltSpeed * DT;
		if (d <= v + t.r * .6) {
			hitTarget(c, b.target, b.damage);
			continue;
		}
		b.x += (t.x - b.x) / d * v;
		b.y += (t.y - b.y) / d * v;
		keep.push(b);
	}
	s.bolts = keep;
}
/** The nearest critter (or the boss) whose body edge is within `within` of the hero; `d` is the centre distance. */
function nearestFoe(s, within, awakeOnly) {
	let best = null;
	for (const k of s.critters) {
		if (critterGone(k) || awakeOnly && !k.awake) continue;
		const d = dist(k.x, k.y, s.x, s.y);
		const e = d - CRITTERS[k.kind].r;
		if (e <= within && (!best || e < best.e)) best = {
			id: k.id,
			x: k.x,
			y: k.y,
			d,
			e
		};
	}
	const b = s.boss;
	if (b && b.alive && b.awake && !b.hidden) {
		const d = dist(b.x, b.y, s.x, s.y);
		const e = d - BOSSES[b.kind].r;
		if (e <= within && (!best || e < best.e)) best = {
			id: -1,
			x: b.x,
			y: b.y,
			d,
			e
		};
	}
	return best;
}
/** Everything within r of the hero (critters standing, and the boss) gets `amount`; returns how many. */
function hitAround(c, r, amount, slow) {
	const { s } = c;
	let n = 0;
	for (const k of s.critters) {
		if (critterGone(k) || dist(k.x, k.y, s.x, s.y) > r + CRITTERS[k.kind].r) continue;
		if (slow > 0) k.slowUntil = s.step + slow;
		hurtCritter(c, k, amount);
		n++;
	}
	const b = s.boss;
	if (b && b.alive && b.awake && !b.hidden && dist(b.x, b.y, s.x, s.y) <= r + BOSSES[b.kind].r) {
		hurtBoss(c, amount);
		n++;
	}
	return n;
}
function useSkill(c, k) {
	const { course, s } = c;
	if (s.step < s.cooldowns[k]) return;
	const skill = HEROES[s.hero].skills[k];
	const kind = skill.kind;
	const amount = Math.round(s.power * skill.power);
	let used = true;
	if (kind === "spin") hitAround(c, skill.reach, amount, 0);
	else if (kind === "nova") hitAround(c, skill.reach, amount, S$1(NOVA_SLOW.seconds));
	else if (kind === "heal") {
		const add = Math.min(s.maxHp - s.hp, Math.round(s.maxHp * HEAL_SHARE));
		s.hp += add;
		c.emit({
			kind: "potion",
			x: s.x,
			y: s.y,
			amount: add,
			text: "heal"
		});
	} else if (kind === "bash") {
		const f = nearestFoe(s, skill.reach, false);
		if (!f) used = false;
		else {
			if (f.id !== -1) s.critters[f.id].stunUntil = s.step + S$1(2);
			hitTarget(c, f.id, amount);
			s.target = f.id;
		}
	} else if (kind === "dash") {
		const f = nearestFoe(s, 6, true);
		if (!f || f.d < .01) used = false;
		else {
			const ux = (f.x - s.x) / f.d;
			const uy = (f.y - s.y) / f.d;
			const go = Math.min(skill.reach, Math.max(0, f.d - .8));
			for (let m = .1; m <= go + 1e-9; m += .1) {
				const x = s.x + ux * .1;
				const y = s.y + uy * .1;
				if (!isWalkable(course, s, Math.round(x), Math.round(y))) break;
				s.x = x;
				s.y = y;
			}
			s.path = [];
			s.target = f.id;
			if (dist(f.x, f.y, s.x, s.y) <= 1.6) hitTarget(c, f.id, amount);
		}
	} else if (kind === "blink") {
		const f = nearestFoe(s, 6, true);
		if (!f) used = false;
		else {
			let ux = 1;
			let uy = 0;
			if (f.d > .01) {
				ux = (s.x - f.x) / f.d;
				uy = (s.y - f.y) / f.d;
			}
			let gone = 0;
			for (let m = .1; m <= skill.reach + 1e-9; m += .1) {
				const x = s.x + ux * .1;
				const y = s.y + uy * .1;
				if (!isWalkable(course, s, Math.round(x), Math.round(y))) break;
				s.x = x;
				s.y = y;
				gone += .1;
			}
			if (gone < .5) used = false;
			s.path = [];
			s.target = null;
			s.intent = null;
		}
	}
	if (!used) return;
	s.cooldowns[k] = s.step + S$1(skill.cooldownS);
	c.emit({
		kind: "skill",
		x: s.x,
		y: s.y,
		id: k,
		text: kind
	});
}
function drinkPotion(c) {
	const { s } = c;
	if (s.potions <= 0 || s.hp >= s.maxHp) return;
	const add = Math.min(s.maxHp - s.hp, Math.round(s.maxHp * POTION_HEAL));
	s.hp += add;
	s.potions--;
	s.potionsUsed++;
	c.emit({
		kind: "potion",
		x: s.x,
		y: s.y,
		amount: add,
		text: "drink"
	});
}
function hurtHero(c, amount, x, y, source) {
	const { course, s } = c;
	if (s.outcome !== "playing" || s.step < s.safeUntil) return;
	const dmg = Math.max(1, Math.round(amount * course.damageScale));
	s.hp -= dmg;
	if (s.firstRun && s.hp < 30) s.hp = 30;
	s.flawless = false;
	s.safeUntil = s.step + S$1(HERO_SAFE_S);
	c.emit({
		kind: "hurt",
		x,
		y,
		amount: dmg,
		text: source
	});
	if (s.hp <= 0) {
		s.hp = 0;
		s.outcome = "fainted";
		c.emit({
			kind: "faint",
			x: s.x,
			y: s.y
		});
	}
}
function hurtCritter(c, k, amount) {
	const { s } = c;
	if (critterGone(k)) return;
	k.hp -= amount;
	k.hurtAt = s.step;
	if (!k.awake) wake(s, k);
	c.emit({
		kind: "hit",
		x: k.x,
		y: k.y,
		amount,
		id: k.id
	});
	if (k.hp > 0) return;
	if (k.kind === "bones" && !k.revived) {
		k.hp = 0;
		k.revived = true;
		k.downUntil = s.step + S$1(BONES_DOWN_S);
		k.windupAt = 0;
		if (s.target === k.id) s.target = null;
		return;
	}
	k.alive = false;
	k.hp = 0;
	if (s.target === k.id) s.target = null;
	s.popped++;
	const gems = Math.round(k.gems * (1 + s.luck / 100));
	s.gems += gems;
	c.emit({
		kind: "pop",
		x: k.x,
		y: k.y,
		id: k.id,
		text: k.kind
	});
	c.emit({
		kind: "gem",
		x: k.x,
		y: k.y,
		amount: gems
	});
	if (s.popped % 5 === 0 && s.potions < 3) {
		s.potions++;
		c.emit({
			kind: "potion",
			x: k.x,
			y: k.y,
			amount: 1,
			text: "found"
		});
	}
}
function bossLine(b, phase) {
	return Math.round(b.maxHp * (b.phases - 1 - phase) / b.phases);
}
function hurtBoss(c, amount) {
	const { s } = c;
	const b = s.boss;
	if (!b || !b.alive || b.hidden || s.pending) return;
	b.hurtAt = s.step;
	if (!b.awake) {
		b.awake = true;
		b.nextAt = s.step + S$1(1.2);
	}
	c.emit({
		kind: "hit",
		x: b.x,
		y: b.y,
		amount,
		id: -1
	});
	if (b.phase < b.phases - 1 && b.hp - amount <= bossLine(b, b.phase)) {
		b.hp = bossLine(b, b.phase);
		b.tele = [];
		b.move = "idle";
		b.stunUntil = s.step + MAX_RUN_STEPS;
		ask(c, "boss", b.phase, b.x, b.y);
		return;
	}
	b.hp -= amount;
	if (b.hp <= 0) bossDown(c);
}
function bossDown(c) {
	const { course, s } = c;
	const b = s.boss;
	b.hp = 0;
	b.alive = false;
	b.tele = [];
	b.move = "idle";
	if (s.target === -1) s.target = null;
	const gems = Math.round(BOSSES[b.kind].gems * floorTier(course.def).gems * (1 + s.luck / 100));
	s.gems += gems;
	s.stairsShown = true;
	c.emit({
		kind: "boss-down",
		x: b.x,
		y: b.y,
		text: BOSSES[b.kind].name
	});
	c.emit({
		kind: "gem",
		x: b.x,
		y: b.y,
		amount: gems
	});
}
function ask(c, kind, index, x, y) {
	const { course, s } = c;
	const slot = kind === "door" ? slotOf(course.slots, "door", index, s.doorTries[index]) : slotOf(course.slots, kind, index);
	s.pending = {
		kind,
		slot,
		index,
		x,
		y
	};
	if (!s.maths) {
		c.ev.push(...resolveQuestion(course, s, true));
		return;
	}
	c.emit({
		kind: "question",
		x,
		y,
		id: slot,
		text: kind
	});
}
function openChest(c, index) {
	const { course, s } = c;
	const ch = course.chests[index];
	if (s.chestsOpen[index]) return;
	if (!!course.boss && index === course.chests.length - 1 && s.boss?.alive) {
		c.emit({
			kind: "chest",
			x: ch.tx,
			y: ch.ty,
			id: index,
			amount: 0,
			text: "locked"
		});
		return;
	}
	s.chestsOpen[index] = true;
	c.emit({
		kind: "chest",
		x: ch.tx,
		y: ch.ty,
		id: index,
		text: "open"
	});
	ask(c, "chest", index, ch.tx, ch.ty);
}
/** Applies the answer to the question waiting in `s.pending`. */
function resolveQuestion(course, s, right) {
	const p = s.pending;
	if (!p) return NONE();
	const ev = [];
	const c = {
		course,
		s,
		ev,
		emit: (e) => ev.push(e)
	};
	s.pending = null;
	if (p.kind === "chest") {
		s.chestRight[p.index] = right;
		if (right) {
			const item = rollLoot(s.seed, p.index, floorTier(course.def).lootN, !!course.boss && p.index === course.chests.length - 1);
			s.loot.push(item);
			c.emit({
				kind: "loot",
				x: p.x,
				y: p.y,
				id: p.index,
				text: item.name
			});
		} else {
			s.gems += 5;
			c.emit({
				kind: "gem",
				x: p.x,
				y: p.y,
				amount: 5
			});
		}
	} else if (p.kind === "door") {
		if (!right) s.doorTries[p.index]++;
		if (right || s.doorTries[p.index] >= 3) {
			s.doorsOpen[p.index] = true;
			c.emit({
				kind: "door",
				x: p.x,
				y: p.y,
				id: p.index,
				text: right ? "open" : "crack"
			});
		} else ask(c, "door", p.index, p.x, p.y);
	} else {
		const b = s.boss;
		b.phase++;
		c.emit({
			kind: "boss-phase",
			x: b.x,
			y: b.y,
			id: b.phase,
			text: right ? "right" : "wrong"
		});
		b.stunUntil = s.step + S$1(right ? BOSS_DAZE_S : BOSS_WRONG_DAZE_S);
		b.nextAt = b.stunUntil + S$1(.6);
		if (right) {
			const hit = Math.round(b.maxHp * BOSS_STUN_HIT);
			c.emit({
				kind: "hit",
				x: b.x,
				y: b.y,
				amount: hit,
				id: -1,
				text: "weak spot"
			});
			b.hp -= hit;
			if (b.phase < b.phases - 1) b.hp = Math.max(b.hp, bossLine(b, b.phase) + 1);
			if (b.hp <= 0) bossDown(c);
		}
	}
	return ev;
}
function critterAct(c, k) {
	const { course, s } = c;
	if (!k.alive || s.outcome !== "playing") return;
	const def = CRITTERS[k.kind];
	if (k.downUntil > 0) {
		if (s.step >= k.downUntil) {
			k.downUntil = 0;
			k.hp = Math.round(k.maxHp / 2);
			k.readyAt = s.step + S$1(.8);
			c.emit({
				kind: "hit",
				x: k.x,
				y: k.y,
				id: k.id,
				amount: 0,
				text: "up"
			});
		}
		return;
	}
	const d = dist(k.x, k.y, s.x, s.y);
	if (!k.awake) {
		if (d <= (k.sleepy ? 1.8 : def.wake) && lineClear(course, s, k.x, k.y, s.x, s.y, 0)) wake(s, k);
		else return;
	}
	if (k.stunUntil > s.step) {
		k.windupAt = 0;
		if (k.act === 1) k.act = 0;
		return;
	}
	k.facing = s.x >= k.x ? 1 : -1;
	const quiet = s.step < course.quietSteps;
	const speed = def.speed * course.speedScale * (k.slowUntil > s.step ? NOVA_SLOW.factor : 1);
	const slowWind = (sec) => S$1(sec / course.speedScale);
	if (k.kind === "hopper" && k.act > 0) {
		if (k.act === 1 && s.step >= k.actAt) {
			k.act = 2;
			const steps = S$1(HOP.flight);
			k.actAt = s.step + steps;
			k.hvx = (k.ax - k.x) / steps;
			k.hvy = (k.ay - k.y) / steps;
		} else if (k.act === 2) {
			k.x += k.hvx;
			k.y += k.hvy;
			if (s.step >= k.actAt) {
				k.x = k.ax;
				k.y = k.ay;
				k.act = 0;
				k.hopAt = s.step + S$1(HOP.every);
				k.readyAt = s.step + S$1(.6);
				if (dist(k.x, k.y, s.x, s.y) <= HOP.r) hurtHero(c, HOP.damage * (k.damage / def.damage), k.x, k.y, "hopper");
			}
		}
		return;
	}
	if (k.windupAt > 0) {
		if (s.step < k.windupAt) return;
		k.windupAt = 0;
		k.readyAt = s.step + S$1(def.cooldown);
		if (k.kind === "archer") {
			const dd = Math.max(.01, d);
			const v = PEBBLE.speed * course.speedScale;
			s.shots.push({
				kind: "pebble",
				x: k.x,
				y: k.y,
				vx: (s.x - k.x) / dd * v,
				vy: (s.y - k.y) / dd * v,
				until: s.step + S$1(PEBBLE.life / course.speedScale),
				damage: k.damage * (PEBBLE.damage / def.damage)
			});
			c.emit({
				kind: "shot",
				x: k.x,
				y: k.y,
				id: k.id
			});
		} else if (d <= def.reach + .35) {
			hurtHero(c, k.damage, k.x, k.y, k.kind);
			if (k.kind === "wisp") s.slowUntil = s.step + S$1(2);
		}
		return;
	}
	const sees = d < 8 && lineClear(course, s, k.x, k.y, s.x, s.y, 0);
	if (k.kind === "hopper" && !quiet && s.step >= k.hopAt && d >= HOP.min && d <= HOP.max && sees) {
		const spot = nearestWalkable(course, s, Math.round(s.x), Math.round(s.y));
		k.act = 1;
		k.actAt = s.step + slowWind(HOP.windup);
		k.ax = spot && spot.tx === Math.round(s.x) && spot.ty === Math.round(s.y) ? s.x : spot ? spot.tx : k.x;
		k.ay = spot && spot.tx === Math.round(s.x) && spot.ty === Math.round(s.y) ? s.y : spot ? spot.ty : k.y;
		return;
	}
	if (k.kind === "archer") {
		if (!quiet && d <= def.reach && sees && s.step >= k.readyAt) {
			k.windupAt = s.step + slowWind(def.windup);
			return;
		}
		if (d < PEBBLE.keepAway && sees) {
			const dd = Math.max(.01, d);
			move(c, k, -(s.x - k.x) / dd, -(s.y - k.y) / dd, speed * .8);
		} else if (d > def.reach - .5 || !sees) chase(c, k, d, sees, speed);
		return;
	}
	if (!quiet && d <= def.reach && s.step >= k.readyAt) {
		k.windupAt = s.step + slowWind(def.windup);
		return;
	}
	if (d > def.reach * .8) chase(c, k, d, sees, speed);
}
/** A critter wakes, and wakes its room-mates close by (not floor 1's sleepy ones). */
function wake(s, k) {
	k.awake = true;
	k.readyAt = Math.max(k.readyAt, s.step + S$1(.5));
	for (const o of s.critters) {
		if (o.awake || !o.alive || o.sleepy || o.room !== k.room || dist(o.x, o.y, k.x, k.y) > 4.5) continue;
		o.awake = true;
		o.readyAt = Math.max(o.readyAt, s.step + S$1(.8));
	}
}
function move(c, k, ux, uy, speed) {
	const { course, s } = c;
	const step = speed * DT;
	if (slide(course, s, k, ux * step, uy * step) && k.kind === "imp" && s.step >= k.trailAt) {
		k.trailAt = s.step + S$1(TRAIL.every);
		s.trails.push({
			x: k.x,
			y: k.y,
			until: s.step + S$1(TRAIL.life)
		});
		if (s.trails.length > TRAIL.max) s.trails.shift();
	}
}
function chase(c, k, d, sees, speed) {
	const { course, s } = c;
	if (sees && d < 6) {
		k.path = [];
		move(c, k, (s.x - k.x) / Math.max(.01, d), (s.y - k.y) / Math.max(.01, d), speed);
		return;
	}
	if (s.step >= k.repathAt || k.path.length === 0) {
		k.repathAt = s.step + 10 + k.id % 5;
		const p = findPath(gridOf(course, s), {
			tx: Math.round(k.x),
			ty: Math.round(k.y)
		}, {
			tx: Math.round(s.x),
			ty: Math.round(s.y)
		}, 600);
		k.path = p ? p.slice(1) : [];
	}
	const next = k.path[0];
	if (!next) return;
	const nd = dist(next.tx, next.ty, k.x, k.y);
	if (nd < .1) {
		k.path.shift();
		return;
	}
	move(c, k, (next.tx - k.x) / nd, (next.ty - k.y) / nd, speed);
}
/** Awake critters don't stand inside each other. */
function separate(c) {
	const { course, s } = c;
	const live = s.critters.filter((k) => k.alive && k.awake && k.downUntil === 0 && k.act === 0);
	for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
		const a = live[i];
		const b = live[j];
		const d = dist(a.x, a.y, b.x, b.y);
		if (d >= .6) continue;
		const ux = d > .001 ? (a.x - b.x) / d : 1;
		const uy = d > .001 ? (a.y - b.y) / d : 0;
		const push = (.6 - d) / 2;
		slide(course, s, a, ux * push, uy * push);
		slide(course, s, b, -ux * push, -uy * push);
	}
}
function moveShots(c) {
	const { course, s } = c;
	const keep = [];
	for (const sh of s.shots) {
		sh.x += sh.vx * DT;
		sh.y += sh.vy * DT;
		if (s.step > sh.until || !isWalkable(course, s, Math.round(sh.x), Math.round(sh.y))) continue;
		const r = sh.kind === "pebble" ? PEBBLE.r : SHARD.r;
		if (dist(sh.x, sh.y, s.x, s.y) <= r) {
			hurtHero(c, sh.damage, sh.x, sh.y, sh.kind);
			continue;
		}
		keep.push(sh);
	}
	s.shots = keep;
	if (s.trails.length) {
		s.trails = s.trails.filter((t) => t.until > s.step);
		for (const t of s.trails) if (dist(t.x, t.y, s.x, s.y) <= TRAIL.r) {
			hurtHero(c, TRAIL.damage, t.x, t.y, "fire");
			break;
		}
	}
}
function bossAct(c) {
	const { course, s } = c;
	const b = s.boss;
	if (!b || !b.alive || !b.awake || s.pending || s.outcome !== "playing") return;
	const def = BOSSES[b.kind];
	const room = course.map.rooms[course.map.rooms.length - 1];
	if (b.stunUntil > s.step) return;
	const t = s.step;
	if (b.tele.length) {
		const keep = [];
		for (const r of b.tele) {
			if (r.at > t) {
				keep.push(r);
				continue;
			}
			if (r.kind === "burrow") {
				b.x = r.x;
				b.y = r.y;
				b.hidden = false;
			}
			if (r.kind === "shards") {
				const v = SHARD.speed * course.speedScale;
				const dirs = b.phase >= 2 ? DIR8 : DIR8.filter((_, i) => i % 2 === b.moveIx % 2);
				for (const [dx, dy] of dirs) s.shots.push({
					kind: "shard",
					x: b.x,
					y: b.y,
					vx: dx * v,
					vy: dy * v,
					until: t + S$1(SHARD.life / course.speedScale),
					damage: SHARD.damage * floorTier(course.def).bossDamage
				});
				c.emit({
					kind: "shot",
					x: b.x,
					y: b.y,
					id: -1,
					text: "shards"
				});
			} else if (dist(r.x, r.y, s.x, s.y) <= r.r + .2) hurtHero(c, r.damage, r.x, r.y, r.kind);
		}
		b.tele = keep;
		if (!keep.length) b.move = "idle";
		if (keep.length || s.outcome !== "playing") return;
	}
	const d = dist(b.x, b.y, s.x, s.y);
	b.facing = s.x >= b.x ? 1 : -1;
	if (!b.hidden && d > 1.6) {
		const v = def.speed * course.speedScale * DT;
		const nx = Math.max(room.x + .5, Math.min(room.x + room.w - 1.5, b.x + (s.x - b.x) / d * v));
		const ny = Math.max(room.y + .5, Math.min(room.y + room.h - 1.5, b.y + (s.y - b.y) / d * v));
		b.x = nx;
		b.y = ny;
	}
	if (t < b.nextAt) return;
	const list = def.moves[Math.min(b.phase, def.moves.length - 1)];
	let move = list[b.moveIx % list.length];
	b.moveIx++;
	if (move === "summon" && b.summons >= 2) move = list[b.moveIx++ % list.length];
	const tele = S$1(TELEGRAPH_S / course.speedScale);
	const gap = S$1(def.gap[Math.min(b.phase, def.gap.length - 1)]);
	const ring = (kind, x, y, at) => b.tele.push({
		kind,
		x,
		y,
		r: def.radius[kind] ?? 1,
		from: t,
		at,
		damage: (def.damage[kind] ?? 0) * floorTier(course.def).bossDamage
	});
	const inRoom = (x, y) => ({
		x: Math.max(room.x + .5, Math.min(room.x + room.w - 1.5, x)),
		y: Math.max(room.y + .5, Math.min(room.y + room.h - 1.5, y))
	});
	b.move = move;
	if (move === "spore" || move === "slam" || move === "shards") ring(move, b.x, b.y, t + tele);
	else if (move === "bonk" || move === "bite") {
		const dd = Math.max(.01, d);
		const reach = Math.min(1.1, dd);
		ring(move, b.x + (s.x - b.x) / dd * reach, b.y + (s.y - b.y) / dd * reach, t + tele);
	} else if (move === "burrow") {
		b.hidden = true;
		if (s.target === -1) s.target = null;
		const p = inRoom(s.x, s.y);
		ring(move, p.x, p.y, t + tele + S$1(.4));
	} else if (move === "rocks") {
		const n = b.phase >= 2 ? 5 : 3;
		for (let i = 0; i < n; i++) {
			const [dx, dy] = i === 0 ? [0, 0] : DIR8[(b.moveIx * 3 + i * 2) % 8];
			const p = inRoom(s.x + dx * 1.8, s.y + dy * 1.8);
			ring(move, p.x, p.y, t + tele + S$1(.2) + i * 3);
		}
	} else if (move === "summon") {
		b.summons++;
		for (const [dx, dy] of [DIR8[0], DIR8[4]]) {
			const spot = nearestWalkable(course, s, Math.round(b.x + dx * 1.5), Math.round(b.y + dy * 1.5));
			if (!spot) continue;
			const k = makeCritter(s.nextId++, "slime", spot.tx, spot.ty, course.map.rooms.length - 1, floorTier(course.def), false, true);
			k.readyAt = t + S$1(1);
			s.critters.push(k);
			s.poppable++;
		}
		c.emit({
			kind: "skill",
			x: b.x,
			y: b.y,
			id: -1,
			text: "summon"
		});
		b.move = "idle";
	}
	b.nextAt = b.tele.reduce((m, r) => Math.max(m, r.at), t) + gap;
}
//#endregion
//#region src/games/deepglow/drawKit.ts
/** Shared drawing helpers for Deepglow's stand-in pictures (tiles.ts, sprites.ts, items.ts). Canvas 2D only. */
var TAU = Math.PI * 2;
var OUTLINE = "#1c1438";
/** Draws a painting with its bottom centre at (x, y), `w` pixels wide (keeping its shape). True if it was drawn. */
function pic(ctx, name, x, y, w, flip = false, pose) {
	const img = picture(name);
	if (!img) return false;
	const h = w * (img.naturalHeight / img.naturalWidth);
	ctx.save();
	ctx.translate(x + (pose?.dx ?? 0), y + (pose?.dy ?? 0));
	if (pose?.rot) ctx.rotate(pose.rot);
	if (pose && (pose.sx !== void 0 || pose.sy !== void 0)) ctx.scale(pose.sx ?? 1, pose.sy ?? 1);
	if (flip) ctx.scale(-1, 1);
	ctx.drawImage(img, -w / 2, -h, w, h);
	const a = pose?.tintA ?? 0;
	if (a > .01 && pose?.tint) {
		const sil = silhouette(img, pose.tint);
		if (sil) {
			ctx.globalAlpha *= Math.min(1, a);
			ctx.drawImage(sil, -w / 2, -h, w, h);
		}
	}
	ctx.restore();
	return true;
}
/** A painting's shape filled with one colour (made once per picture and colour), for hit flashes. */
var silhouettes = /* @__PURE__ */ new Map();
function silhouette(img, colour) {
	if (typeof document === "undefined") return null;
	let byColour = silhouettes.get(img);
	if (!byColour) {
		byColour = /* @__PURE__ */ new Map();
		silhouettes.set(img, byColour);
	}
	let c = byColour.get(colour);
	if (c === void 0) {
		c = document.createElement("canvas");
		c.width = Math.max(1, Math.round(img.naturalWidth / 2));
		c.height = Math.max(1, Math.round(img.naturalHeight / 2));
		const x = c.getContext("2d");
		if (x) {
			x.drawImage(img, 0, 0, c.width, c.height);
			x.globalCompositeOperation = "source-in";
			x.fillStyle = colour;
			x.fillRect(0, 0, c.width, c.height);
		} else c = null;
		byColour.set(colour, c);
	}
	return c;
}
function ellipse(ctx, x, y, rx, ry) {
	ctx.beginPath();
	ctx.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, TAU);
}
function rrect(ctx, x, y, w, h, r) {
	const rr = Math.max(0, Math.min(r, w / 2, h / 2));
	ctx.beginPath();
	ctx.moveTo(x + rr, y);
	ctx.arcTo(x + w, y, x + w, y + h, rr);
	ctx.arcTo(x + w, y + h, x, y + h, rr);
	ctx.arcTo(x, y + h, x, y, rr);
	ctx.arcTo(x, y, x + w, y, rr);
	ctx.closePath();
}
/** A closed polygon path from flat [x0, y0, x1, y1, …] (Pixi's `poly`). */
function poly(ctx, pts) {
	ctx.beginPath();
	ctx.moveTo(pts[0], pts[1]);
	for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
	ctx.closePath();
}
/** Fill then outline the current path. */
function paint(ctx, fill, stroke = OUTLINE, width = 2) {
	ctx.fillStyle = fill;
	ctx.fill();
	if (width > 0) {
		ctx.strokeStyle = stroke;
		ctx.lineWidth = width;
		ctx.lineJoin = "round";
		ctx.stroke();
	}
}
/** A shiny ball with a light top-left. */
function ball(ctx, x, y, r, light, dark, width = 2) {
	const g = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r);
	g.addColorStop(0, light);
	g.addColorStop(1, dark);
	ctx.beginPath();
	ctx.arc(x, y, r, 0, TAU);
	paint(ctx, g, OUTLINE, width);
}
/** Two big cute eyes looking toward `look` (-1 left .. 1 right), blinking now and then. */
function eyes(ctx, x, y, r, gap, time, look = 0, seed = 0, sleepy = false) {
	const blink = sleepy || Math.sin(time * 1.7 + seed * 7.3) > .985;
	for (const d of [-1, 1]) {
		const ex = x + d * gap;
		if (blink) {
			ctx.strokeStyle = OUTLINE;
			ctx.lineWidth = Math.max(1.5, r * .35);
			ctx.lineCap = "round";
			ctx.beginPath();
			ctx.arc(ex, y - r * .1, r * .7, .15 * Math.PI, .85 * Math.PI);
			ctx.stroke();
			continue;
		}
		ctx.fillStyle = "#ffffff";
		ctx.strokeStyle = OUTLINE;
		ctx.lineWidth = Math.max(1, r * .22);
		ctx.beginPath();
		ctx.arc(ex, y, r, 0, TAU);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = OUTLINE;
		ctx.beginPath();
		ctx.arc(ex + look * r * .3, y + r * .12, r * .55, 0, TAU);
		ctx.fill();
		ctx.fillStyle = "#ffffff";
		ctx.beginPath();
		ctx.arc(ex + look * r * .3 - r * .2, y - r * .15, r * .2, 0, TAU);
		ctx.fill();
	}
}
/** A little smile (or an "o" when surprised). */
function smile(ctx, x, y, w, open = false) {
	ctx.strokeStyle = OUTLINE;
	ctx.fillStyle = "#6a1f3a";
	ctx.lineWidth = Math.max(1.2, w * .18);
	ctx.lineCap = "round";
	ctx.beginPath();
	if (open) {
		ctx.ellipse(x, y + w * .2, w * .35, w * .4, 0, 0, TAU);
		ctx.fill();
		ctx.stroke();
	} else {
		ctx.arc(x, y - w * .2, w * .6, .2 * Math.PI, .8 * Math.PI);
		ctx.stroke();
	}
}
/** A soft round glow (added light). */
function glow(ctx, x, y, r, colour, alpha = 1) {
	if (r <= 0) return;
	const g = ctx.createRadialGradient(x, y, 0, x, y, r);
	g.addColorStop(0, colour);
	g.addColorStop(1, "rgba(0,0,0,0)");
	ctx.save();
	ctx.globalAlpha *= alpha;
	ctx.fillStyle = g;
	ctx.beginPath();
	ctx.arc(x, y, r, 0, TAU);
	ctx.fill();
	ctx.restore();
}
/** A four-point sparkle. */
function sparkle(ctx, x, y, r, colour) {
	ctx.fillStyle = colour;
	ctx.beginPath();
	ctx.moveTo(x, y - r);
	ctx.quadraticCurveTo(x, y, x + r, y);
	ctx.quadraticCurveTo(x, y, x, y + r);
	ctx.quadraticCurveTo(x, y, x - r, y);
	ctx.quadraticCurveTo(x, y, x, y - r);
	ctx.fill();
}
/** A cut gem (the gems you collect): a hexagon with facets. */
function gem(ctx, x, y, r, colour = "#4af0c8") {
	ctx.save();
	ctx.translate(x, y);
	poly(ctx, [
		0,
		-r,
		r * .8,
		-r * .35,
		r * .6,
		r * .6,
		0,
		r,
		-r * .6,
		r * .6,
		-r * .8,
		-r * .35
	]);
	paint(ctx, colour, OUTLINE, Math.max(1, r * .18));
	ctx.fillStyle = "rgba(255,255,255,0.65)";
	poly(ctx, [
		0,
		-r * .7,
		r * .45,
		-r * .3,
		0,
		0,
		-r * .45,
		-r * .3
	]);
	ctx.fill();
	ctx.restore();
}
//#endregion
//#region src/games/deepglow/effects.ts
/**
* The cave's flash (docs/DEEPGLOW-PLAN.md section 6): wyrdloom's floating damage numbers (rise 32 px and fade over 0.8 s, a pop
* bigger and warmer), hit sparks, gem bursts whose gems fly to the hero, rings, puffs, skill swirls and confetti. Everything lives
* in world iso pixels (iso.ts tileToScreen), so it moves with the camera. Looks only: nothing here touches the rules. With reduced
* motion there are far fewer particles, and the play screen turns off shake and flashes.
*/
var MAX = 700;
/** Wyrdloom: LIFETIME_MS 800, RISE_PX 32. */
var POPUP_LIFE = .8;
var POPUP_RISE = 32;
var Fx = class {
	reduced;
	particles = [];
	gems = [];
	popups = [];
	rings = [];
	slashes = [];
	lastGem = 0;
	/** Gems that reached the hero since the screen last asked (for a little chime). */
	landed = 0;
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
	/** A burst of sparks. Speed in iso pixels a second. */
	burst(x, y, colour, count = 10, speed = 120, size = 3) {
		const n = this.n(count);
		for (let i = 0; i < n; i++) {
			const a = i / n * TAU + Math.random() * .5;
			const v = speed * (.55 + Math.random() * .6);
			this.add({
				x,
				y,
				vx: Math.cos(a) * v,
				vy: Math.sin(a) * v * .6 - 40,
				life: .35 + Math.random() * .3,
				colour,
				size,
				kind: "glow",
				gravity: 260
			});
		}
	}
	/** A Gloomling pops: sparks in its colours, a puff and a flat ring. */
	pop(x, y, colours, big = false) {
		this.burst(x, y - 12, colours[0], big ? 22 : 12, big ? 180 : 130, big ? 4 : 3);
		this.burst(x, y - 12, "#ffffff", big ? 10 : 5, 100, 2.4);
		this.ring(x, y, colours[0], big ? 60 : 30, true);
		this.puff(x, y - 8, colours[1], big ? 5 : 3);
	}
	/** Small sparks where a hit landed. */
	hit(x, y, colour = "#fff3a0") {
		const n = this.n(5);
		for (let i = 0; i < n; i++) {
			const a = Math.random() * TAU;
			this.add({
				x,
				y,
				vx: Math.cos(a) * 110,
				vy: Math.sin(a) * 70 - 30,
				life: .22,
				colour,
				size: 2.6,
				kind: "spark",
				gravity: 0
			});
		}
	}
	puff(x, y, colour, count = 3) {
		const n = this.n(count);
		for (let i = 0; i < n; i++) this.add({
			x: x + (Math.random() - .5) * 10,
			y: y + (Math.random() - .5) * 6,
			vx: (Math.random() - .5) * 30,
			vy: -10 - Math.random() * 20,
			life: .6 + Math.random() * .4,
			colour,
			size: 5 + Math.random() * 4,
			kind: "smoke",
			gravity: 0
		});
	}
	/** Dust from the hero's feet while walking. */
	dust(x, y, colour = "rgba(255,255,255,0.5)") {
		if (this.reduced) return;
		this.add({
			x: x + (Math.random() - .5) * 8,
			y,
			vx: (Math.random() - .5) * 20,
			vy: -8,
			life: .4,
			colour,
			size: 3,
			kind: "smoke",
			gravity: 0
		});
	}
	/** Gems burst out of a popped critter and then fly to the hero. */
	gemBurst(x, y, amount) {
		const n = this.n(Math.min(9, 2 + Math.floor(amount / 3)));
		for (let i = 0; i < n; i++) {
			const a = Math.random() * TAU;
			this.gems.push({
				x,
				y: y - 10,
				t: 0,
				delay: .25 + i * .03,
				vx: Math.cos(a) * 70,
				vy: Math.sin(a) * 40 - 80
			});
		}
		if (this.gems.length > 90) this.gems.splice(0, this.gems.length - 90);
	}
	ring(x, y, colour, r = 40, flat = true) {
		this.rings.push({
			x,
			y,
			colour,
			life: .5,
			max: .5,
			r,
			flat
		});
	}
	/**
	* Wyrdloom's damage number. `kind`: a hit on a critter, a big hit (a skill), its last hit (pop), or the hero hurt / healed.
	* Numbers drift a little sideways so a quick run of hits doesn't stack into one blob.
	*/
	damage(x, y, amount, kind = "hit") {
		if (this.popups.length > 30) this.popups.shift();
		const colour = kind === "pop" ? "#ff9a3a" : kind === "big" ? "#ffb43a" : kind === "hurt" ? "#ff6a8a" : kind === "heal" ? "#7dffa8" : "#ffe9a0";
		const text = kind === "hurt" ? `-${amount}` : kind === "heal" ? `+${amount}` : kind === "big" ? `${amount}!` : String(amount);
		const size = kind === "big" ? 24 : kind === "pop" || kind === "hurt" ? 20 : 18;
		this.popups.push({
			x: x + (Math.random() - .5) * 22,
			y: y - 8,
			text,
			colour,
			life: POPUP_LIFE,
			max: POPUP_LIFE,
			size,
			rise: POPUP_RISE * (kind === "big" ? 1.3 : 1)
		});
	}
	/** A word floating up (a loot name, "+5 gems", "Stunned!"). */
	text(x, y, text, colour = "#ffffff", big = false, tag) {
		if (tag) this.popups = this.popups.filter((p) => p.tag !== tag);
		if (this.popups.length > 30) this.popups.shift();
		this.popups.push({
			x,
			y,
			text,
			colour,
			life: big ? 1.6 : 1.1,
			max: big ? 1.6 : 1.1,
			size: big ? 20 : 16,
			rise: POPUP_RISE,
			tag
		});
	}
	/** A skill's name called out over the hero ("Spin!"): big, pops in, rises slowly. */
	callout(x, y, text, colour) {
		this.popups = this.popups.filter((p) => p.tag !== "callout" && p.tag !== "nope");
		this.popups.push({
			x,
			y,
			text,
			colour,
			life: 1.2,
			max: 1.2,
			size: 28,
			rise: 22,
			tag: "callout"
		});
	}
	/** A sword's crescent swung toward `ang` (screen radians), `r` iso pixels out from (x, y). */
	slash(x, y, ang, colour, kind = "arc", r = 34, back = false) {
		if (this.slashes.length > 24) this.slashes.shift();
		const life = kind === "spin" ? .38 : kind === "thrust" ? .24 : .2;
		this.slashes.push({
			x,
			y,
			x2: x,
			y2: y,
			ang,
			r,
			life,
			max: life,
			colour,
			kind,
			back
		});
	}
	/** A quick bright burst where a hit lands (bigger for a big hit). */
	star(x, y, colour = "#ffffff", r = 16) {
		if (this.slashes.length > 24) this.slashes.shift();
		this.slashes.push({
			x,
			y,
			x2: x,
			y2: y,
			ang: Math.random() * TAU,
			r,
			life: .16,
			max: .16,
			colour,
			kind: "star",
			back: false
		});
	}
	/** A fading streak from one spot to another (the knight's dash, the mage's blink), with sparks along it. */
	streak(x, y, x2, y2, colour) {
		this.slashes.push({
			x,
			y,
			x2,
			y2,
			ang: 0,
			r: 10,
			life: .35,
			max: .35,
			colour,
			kind: "line",
			back: false
		});
		const n = this.n(10);
		for (let i = 0; i < n; i++) {
			const k = i / n;
			this.add({
				x: x + (x2 - x) * k,
				y: y + (y2 - y) * k,
				vx: (Math.random() - .5) * 30,
				vy: -20 - Math.random() * 30,
				life: .3 + Math.random() * .3,
				colour,
				size: 2.6,
				kind: "glow",
				gravity: 0
			});
		}
	}
	/** A skill's swirl: a ring of dashes round the hero. */
	swirl(x, y, colour, r = 60) {
		const n = this.n(20);
		for (let i = 0; i < n; i++) {
			const a = i / n * TAU;
			this.add({
				x: x + Math.cos(a) * r * .3,
				y: y + Math.sin(a) * r * .15,
				vx: Math.cos(a) * r * 2.4,
				vy: Math.sin(a) * r * 1.2,
				life: .35,
				colour,
				size: 3,
				kind: "dash",
				gravity: 0
			});
		}
		this.ring(x, y, colour, r, true);
	}
	firework(x, y, colour) {
		this.burst(x, y, colour, 26, 220, 4);
		this.ring(x, y, colour, 70, false);
	}
	/** Confetti falling over the screen area round (x, y). */
	confetti(x, y, colours, count = 50) {
		const n = this.n(count);
		for (let i = 0; i < n; i++) this.add({
			x: x + (Math.random() - .5) * 500,
			y: y - 200 - Math.random() * 120,
			vx: (Math.random() - .5) * 40,
			vy: 60 + Math.random() * 80,
			life: 2.5 + Math.random(),
			colour: colours[i % colours.length],
			size: 4,
			kind: "confetti",
			gravity: 0,
			spin: Math.random() * 6
		});
	}
	update(dt, hero) {
		for (const p of this.particles) {
			p.life -= dt;
			p.x += p.vx * dt;
			p.y += p.vy * dt;
			p.vy += p.gravity * dt;
			if (p.kind === "smoke" || p.kind === "spark") {
				p.vx *= .94;
				p.vy *= .94;
			}
		}
		this.particles = this.particles.filter((p) => p.life > 0);
		for (const g of this.gems) {
			g.t += dt;
			if (g.delay > 0) {
				g.delay -= dt;
				g.x += g.vx * dt;
				g.y += g.vy * dt;
				g.vy += 300 * dt;
				continue;
			}
			const k = Math.min(1, dt * 8 + g.t * .3);
			g.x += (hero.x - g.x) * k;
			g.y += (hero.y - 20 - g.y) * k;
			if (Math.abs(g.x - hero.x) + Math.abs(g.y - hero.y + 20) < 10 || g.t > 2) {
				g.t = 99;
				this.landed++;
				if (performanceNow() - this.lastGem > 40) {
					this.lastGem = performanceNow();
					this.add({
						x: hero.x,
						y: hero.y - 24,
						vx: 0,
						vy: -30,
						life: .3,
						colour: "#bffff0",
						size: 5,
						kind: "glow",
						gravity: 0
					});
				}
			}
		}
		this.gems = this.gems.filter((g) => g.t < 90);
		for (const t of this.popups) t.life -= dt;
		this.popups = this.popups.filter((t) => t.life > 0);
		for (const r of this.rings) r.life -= dt;
		this.rings = this.rings.filter((r) => r.life > 0);
		for (const sl of this.slashes) sl.life -= dt;
		this.slashes = this.slashes.filter((sl) => sl.life > 0);
	}
	/** The world part (under the darkness): rings on the floor. */
	drawFloor(ctx, v) {
		ctx.save();
		for (const r of this.rings) {
			if (!r.flat) continue;
			const k = 1 - r.life / r.max;
			ctx.globalAlpha = (1 - k) * .9;
			ctx.strokeStyle = r.colour;
			ctx.lineWidth = Math.max(2, 4 * v.z * (1 - k));
			ctx.beginPath();
			ctx.ellipse(v.x(r.x), v.y(r.y), Math.max(1, r.r * k * v.z), Math.max(1, r.r * k * .5 * v.z), 0, 0, TAU);
			ctx.stroke();
		}
		ctx.restore();
	}
	/** Everything else, on top of the darkness so it glows. */
	draw(ctx, v, time) {
		ctx.save();
		for (const r of this.rings) {
			if (r.flat) continue;
			const k = 1 - r.life / r.max;
			ctx.globalAlpha = (1 - k) * .85;
			ctx.strokeStyle = r.colour;
			ctx.lineWidth = Math.max(1.5, 4 * v.z * (1 - k));
			ctx.beginPath();
			ctx.arc(v.x(r.x), v.y(r.y), Math.max(1, r.r * k * v.z), 0, TAU);
			ctx.stroke();
		}
		for (const sl of this.slashes) drawSlash(ctx, v, sl);
		ctx.globalAlpha = 1;
		for (const p of this.particles) {
			const k = Math.max(0, p.life / p.max);
			ctx.globalAlpha = p.kind === "smoke" ? k * .45 : k;
			ctx.fillStyle = p.colour;
			ctx.strokeStyle = p.colour;
			const px = v.x(p.x);
			const py = v.y(p.y);
			const s = p.size * v.z;
			if (p.kind === "dash") {
				ctx.lineWidth = Math.max(1.5, s);
				ctx.lineCap = "round";
				ctx.beginPath();
				ctx.moveTo(px, py);
				ctx.lineTo(px - p.vx * .04 * v.z, py - p.vy * .04 * v.z);
				ctx.stroke();
			} else if (p.kind === "confetti") {
				ctx.save();
				ctx.translate(px, py);
				ctx.rotate(p.spin + time * 4);
				ctx.fillRect(-s, -s * .5, s * 2, s);
				ctx.restore();
			} else if (p.kind === "spark") sparkle(ctx, px, py, Math.max(1.5, s * 1.4 * k), p.colour);
			else {
				ctx.beginPath();
				ctx.arc(px, py, Math.max(1, s * (p.kind === "smoke" ? 2 - k : .5 + k * .5)), 0, TAU);
				ctx.fill();
			}
		}
		ctx.globalAlpha = 1;
		for (const g of this.gems) gem(ctx, v.x(g.x), v.y(g.y), Math.max(3, 5 * v.z), "#4af0c8");
		for (const t of this.popups) {
			const k = 1 - t.life / t.max;
			ctx.globalAlpha = Math.max(0, 1 - k * k);
			const size = Math.round(t.size * Math.max(.9, v.z) * (k < .12 ? 1 + (.12 - k) * (t.size >= 24 ? 5 : 3) : 1));
			ctx.font = `900 ${size}px system-ui, sans-serif`;
			ctx.textAlign = "center";
			ctx.textBaseline = "bottom";
			ctx.lineWidth = Math.max(3, size * .22);
			ctx.strokeStyle = "rgba(26, 24, 20, 0.9)";
			ctx.lineJoin = "round";
			const x = v.x(t.x);
			const y = v.y(t.y) - t.rise * v.z * Math.sqrt(k);
			ctx.strokeText(t.text, x, y);
			ctx.fillStyle = t.colour;
			ctx.fillText(t.text, x, y);
		}
		ctx.restore();
	}
};
/** One swing in the air. Sizes are iso pixels; the swing sits at chest height and is squashed a little (the floor is seen at an angle). */
function drawSlash(ctx, v, sl) {
	const k = 1 - sl.life / sl.max;
	const x = v.x(sl.x);
	const y = v.y(sl.y);
	const r = sl.r * v.z;
	ctx.save();
	ctx.lineCap = "round";
	if (sl.kind === "line") {
		ctx.globalAlpha = (1 - k) * .8;
		ctx.strokeStyle = sl.colour;
		ctx.lineWidth = Math.max(2, 14 * v.z * (1 - k));
		ctx.beginPath();
		ctx.moveTo(x, y);
		ctx.lineTo(v.x(sl.x2), v.y(sl.y2));
		ctx.stroke();
		ctx.globalAlpha = 1 - k;
		ctx.strokeStyle = "#ffffff";
		ctx.lineWidth = Math.max(1, 4 * v.z * (1 - k));
		ctx.stroke();
	} else if (sl.kind === "star") {
		ctx.globalCompositeOperation = "lighter";
		ctx.globalAlpha = 1 - k;
		ctx.fillStyle = sl.colour;
		ctx.translate(x, y);
		ctx.rotate(sl.ang);
		const R = r * (.6 + k * .8);
		ctx.beginPath();
		for (let i = 0; i < 8; i++) {
			const a = i / 8 * TAU;
			const rr = i % 2 === 0 ? R : R * .28;
			ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
		}
		ctx.closePath();
		ctx.fill();
	} else {
		const spin = sl.kind === "spin";
		const half = spin ? Math.PI : sl.kind === "thrust" ? .8 : 1.25;
		const dir = sl.back ? -1 : 1;
		const start = spin ? sl.ang : sl.ang - half * dir;
		const sweep = (spin ? TAU : half * 2) * dir;
		const head = Math.min(1, k * (spin ? 1.7 : 3.2));
		const tail = spin ? Math.max(0, head - .85) : 0;
		const reach = sl.kind === "thrust" ? r * (.75 + k * .45) : r;
		const thick = reach * (sl.kind === "thrust" ? .5 : spin ? .3 : .38);
		const fade = k < .55 ? 1 : 1 - (k - .55) / .45;
		ctx.translate(x, y);
		ctx.scale(1, spin ? .5 : .72);
		const N = 24;
		const pts = [];
		for (let i = 0; i <= N; i++) {
			const u = tail + (head - tail) * i / N;
			const a = start + sweep * u;
			const along = (u - tail) / Math.max(.001, head - tail);
			const w = thick * Math.sin(Math.PI * Math.min(1, along * .85 + .08));
			pts.push([
				a,
				reach,
				w
			]);
		}
		const shape = () => {
			ctx.beginPath();
			for (const [a, rr] of pts) ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
			for (let i = pts.length - 1; i >= 0; i--) {
				const [a, rr, w] = pts[i];
				ctx.lineTo(Math.cos(a) * (rr - w), Math.sin(a) * (rr - w));
			}
			ctx.closePath();
		};
		ctx.globalAlpha = fade;
		ctx.lineJoin = "round";
		shape();
		ctx.strokeStyle = "rgba(20, 24, 60, 0.55)";
		ctx.lineWidth = Math.max(2, 3.5 * v.z);
		ctx.stroke();
		ctx.fillStyle = sl.colour;
		ctx.fill();
		ctx.beginPath();
		for (const [a, rr] of pts) ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
		ctx.strokeStyle = "#ffffff";
		ctx.lineWidth = Math.max(2, 3 * v.z);
		ctx.stroke();
		ctx.globalCompositeOperation = "lighter";
		ctx.globalAlpha = fade * .25;
		shape();
		ctx.fillStyle = sl.colour;
		ctx.fill();
	}
	ctx.restore();
}
var performanceNow = () => typeof performance !== "undefined" ? performance.now() : 0;
//#endregion
//#region src/games/deepglow/Pip.tsx
/**
* Pip, the glow-worm who guides a pupil's first floor (docs/DEEPGLOW-PLAN.md section 5.7): a round, smiley, blue-green
* glow-worm with a glowing tail, drawn in code (a painted face replaces it: art.ts `guide/pip`). `PipSays` is the speech bubble;
* the kit's FirstTimeTip uses Pip's face.
*/
var import_jsx_runtime = require_jsx_runtime();
function PipFace({ size = 56 }) {
	const painted = artUrl("guide/pip");
	if (painted) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "dg-pip",
		src: painted,
		width: size,
		height: size,
		alt: "",
		"aria-hidden": "true"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "dg-pip",
		width: size,
		height: size,
		viewBox: "0 0 64 64",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", {
				id: "dg-pip-glow",
				cx: "0.5",
				cy: "0.5",
				r: "0.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "0",
					stopColor: "#bfffe8",
					stopOpacity: "0.95"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "1",
					stopColor: "#3affc0",
					stopOpacity: "0"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", {
				id: "dg-pip-body",
				cx: "0.35",
				cy: "0.3",
				r: "0.8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "0",
					stopColor: "#e6fff4"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "1",
					stopColor: "#62d6b0"
				})]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "13",
				cy: "48",
				r: "14",
				fill: "url(#dg-pip-glow)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "13",
				cy: "48",
				r: "6",
				fill: "#d8fff0",
				stroke: "#1c4a48",
				strokeWidth: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "22",
				cy: "45",
				r: "7",
				fill: "url(#dg-pip-body)",
				stroke: "#1c4a48",
				strokeWidth: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "31",
				cy: "41",
				r: "8",
				fill: "url(#dg-pip-body)",
				stroke: "#1c4a48",
				strokeWidth: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "40",
				cy: "27",
				r: "17",
				fill: "url(#dg-pip-body)",
				stroke: "#1c4a48",
				strokeWidth: "2.4"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M34 12 C31 6 27 5 25 6",
				stroke: "#1c4a48",
				strokeWidth: "2",
				fill: "none",
				strokeLinecap: "round"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M46 12 C49 6 53 5 55 6",
				stroke: "#1c4a48",
				strokeWidth: "2",
				fill: "none",
				strokeLinecap: "round"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "25",
				cy: "6",
				r: "3",
				fill: "#fff59a",
				stroke: "#1c4a48",
				strokeWidth: "1.2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "55",
				cy: "6",
				r: "3",
				fill: "#fff59a",
				stroke: "#1c4a48",
				strokeWidth: "1.2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "34",
				cy: "25",
				r: "5.2",
				fill: "#fff",
				stroke: "#1c4a48",
				strokeWidth: "1.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "47",
				cy: "25",
				r: "5.2",
				fill: "#fff",
				stroke: "#1c4a48",
				strokeWidth: "1.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "35",
				cy: "26",
				r: "2.8",
				fill: "#14243a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "48",
				cy: "26",
				r: "2.8",
				fill: "#14243a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "34",
				cy: "24.6",
				r: "1",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "47",
				cy: "24.6",
				r: "1",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "29",
				cy: "32",
				rx: "3",
				ry: "1.8",
				fill: "#ff9ab8",
				opacity: "0.7"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "52",
				cy: "32",
				rx: "3",
				ry: "1.8",
				fill: "#ff9ab8",
				opacity: "0.7"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M36 34 Q40.5 38.5 45 34",
				stroke: "#1c4a48",
				strokeWidth: "2",
				fill: "none",
				strokeLinecap: "round"
			})
		]
	});
}
/** Pip with a speech bubble. */
function PipSays({ text }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "dg-pipsays",
		"data-dgplay": true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PipFace, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "dg-bubble",
			role: "status",
			"aria-live": "polite",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Pip:" }),
				" ",
				text
			]
		})]
	});
}
//#endregion
//#region src/games/deepglow/items.ts
/**
* Loot pictures: wyrdloom's glowing ground diamond in the item's rarity colour with its name above it, as a Canvas 2D drawing,
* plus a drawn icon per slot and tier for the bag and the loot pop-up. Rarity is never colour alone (colour-blind safe): common
* is plain, magic has one star, rare two stars and epic a crown, and the word is always written beside it on the screens.
*/
var RARITY_COLOUR = {
	common: "#c3c8d4",
	magic: "#5ab0ff",
	rare: "#ffd23a",
	epic: "#c77bff"
};
var RARITY_WORD = {
	common: "Common",
	magic: "Magic",
	rare: "Rare",
	epic: "Epic"
};
/** The rarity's mark, for text: nothing, one star, two stars, a crown. */
var RARITY_MARK = {
	common: "",
	magic: "★",
	rare: "★★",
	epic: "♛"
};
var TIER_METAL = [
	"#9a7a5a",
	"#b8c4d4",
	"#e6eef8",
	"#8af0ff"
];
/** The rarity's shape: none, one star, two stars or a crown, centred at (x, y). */
function drawRarityMark(ctx, rarity, x, y, r) {
	const colour = RARITY_COLOUR[rarity];
	const star = (cx) => {
		ctx.beginPath();
		for (let i = 0; i < 10; i++) {
			const a = i / 10 * TAU - Math.PI / 2;
			const rr = i % 2 === 0 ? r : r * .45;
			ctx.lineTo(cx + Math.cos(a) * rr, y + Math.sin(a) * rr);
		}
		ctx.closePath();
		paint(ctx, colour, OUTLINE, Math.max(1, r * .2));
	};
	if (rarity === "magic") star(x);
	else if (rarity === "rare") {
		star(x - r * .95);
		star(x + r * .95);
	} else if (rarity === "epic") {
		poly(ctx, [
			x - r * 1.3,
			y + r * .7,
			x - r * 1.3,
			y - r * .5,
			x - r * .6,
			y,
			x,
			y - r * .9,
			x + r * .6,
			y,
			x + r * 1.3,
			y - r * .5,
			x + r * 1.3,
			y + r * .7
		]);
		paint(ctx, colour, OUTLINE, Math.max(1, r * .2));
	}
}
/** An item's icon, `size` pixels square with its middle at (x, y): a sword, a vest or a charm in its tier's metal. */
function drawItemIcon(ctx, slot, tier, rarity, x, y, size, time = 0) {
	const s = size / 40;
	const colour = RARITY_COLOUR[rarity] ?? RARITY_COLOUR.common;
	ctx.save();
	ctx.globalCompositeOperation = "lighter";
	glow(ctx, x, y, size * .6, colour, rarity === "common" ? .25 : .55);
	ctx.globalCompositeOperation = "source-over";
	const t = Math.max(1, Math.min(4, Math.round(tier)));
	const name = `items/${slot}-${t}`;
	const img = artUrl(name) ? picture(name) : null;
	if (img) ctx.drawImage(img, x - size * .45, y - size * .45, size * .9, size * .9);
	else {
		ctx.translate(x, y);
		ctx.scale(s, s);
		const metal = TIER_METAL[t - 1];
		if (slot === "weapon") {
			ctx.rotate(-Math.PI / 4);
			rrect(ctx, -3, -18, 6, 26, 3);
			paint(ctx, metal, OUTLINE, 2);
			rrect(ctx, -9, 7, 18, 4, 2);
			paint(ctx, "#ffd23a", OUTLINE, 1.6);
			rrect(ctx, -2.5, 11, 5, 8, 2);
			paint(ctx, "#8a5a30", OUTLINE, 1.6);
			if (t === 4) {
				ctx.globalCompositeOperation = "lighter";
				glow(ctx, 0, -6, 12, "rgba(140, 240, 255, 0.8)");
			}
		} else if (slot === "armour") {
			poly(ctx, [
				-14,
				-12,
				-6,
				-16,
				0,
				-12,
				6,
				-16,
				14,
				-12,
				12,
				2,
				10,
				16,
				-10,
				16,
				-12,
				2
			]);
			paint(ctx, metal, OUTLINE, 2);
			ctx.strokeStyle = OUTLINE;
			ctx.lineWidth = 1.4;
			ctx.beginPath();
			ctx.moveTo(0, -12);
			ctx.lineTo(0, 16);
			ctx.moveTo(-10, 4);
			ctx.lineTo(10, 4);
			ctx.stroke();
		} else {
			ctx.strokeStyle = "#ffd23a";
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.arc(0, -8, 10, Math.PI * 1.1, Math.PI * 1.9);
			ctx.stroke();
			ctx.beginPath();
			ctx.arc(0, 4, 10, 0, TAU);
			paint(ctx, metal, OUTLINE, 2);
			poly(ctx, [
				0,
				-2,
				5,
				4,
				0,
				10,
				-5,
				4
			]);
			paint(ctx, colour, OUTLINE, 1.4);
		}
	}
	ctx.restore();
	ctx.save();
	drawRarityMark(ctx, rarity, x + size * .28, y - size * .32, size * .12);
	if (rarity === "epic" || rarity === "rare") sparkle(ctx, x - size * .3, y + size * .25 - Math.sin(time * 3) * size * .04, size * .07, "#ffffff");
	ctx.restore();
}
/**
* Wyrdloom's ground item: a glowing diamond in the rarity colour that breathes, with the name above in that colour. Drawn where a
* chest just gave its loot, for a moment, before it flies into the bag.
*/
function drawGroundItem(ctx, name, rarity, sx, sy, z, age) {
	const colour = RARITY_COLOUR[rarity] ?? RARITY_COLOUR.common;
	const s = .92 + .08 * Math.sin(age * 3.6);
	ctx.save();
	ctx.globalAlpha = Math.min(1, .7 + .3 * Math.sin(age * 3.6));
	const hw = 24 * z * s;
	const hh = 12 * z * s;
	poly(ctx, [
		sx,
		sy - hh,
		sx + hw,
		sy,
		sx,
		sy + hh,
		sx - hw,
		sy
	]);
	ctx.globalAlpha *= .55;
	ctx.fillStyle = colour;
	ctx.fill();
	ctx.globalAlpha = .95;
	ctx.strokeStyle = colour;
	ctx.lineWidth = Math.max(1.5, 2 * z);
	ctx.stroke();
	if (rarity === "rare" || rarity === "epic") {
		ctx.globalCompositeOperation = "lighter";
		const g = ctx.createLinearGradient(sx, sy - 80 * z, sx, sy);
		g.addColorStop(0, "rgba(0,0,0,0)");
		g.addColorStop(1, colour);
		ctx.globalAlpha = .45;
		ctx.fillStyle = g;
		ctx.fillRect(sx - 7 * z, sy - 80 * z, 14 * z, 80 * z);
		ctx.globalCompositeOperation = "source-over";
	}
	ctx.globalAlpha = 1;
	ctx.font = `bold ${Math.max(11, Math.round(11 * z))}px system-ui, sans-serif`;
	ctx.textAlign = "center";
	ctx.textBaseline = "bottom";
	ctx.lineWidth = 3;
	ctx.strokeStyle = "#1a1814";
	ctx.lineJoin = "round";
	const label = `${RARITY_MARK[rarity] ? `${RARITY_MARK[rarity]} ` : ""}${name}`;
	ctx.strokeText(label, sx, sy - 16 * z - 4);
	ctx.fillStyle = colour;
	ctx.fillText(label, sx, sy - 16 * z - 4);
	ctx.restore();
}
//#endregion
//#region src/games/deepglow/sprites.ts
/**
* Deepglow's drawn stand-ins (Canvas 2D in place of wyrdloom's Pixi Graphics placeholders), made friendly and bright: the three
* heroes (knight, frost mage, guardian; wyrdloom's player sprite), the round Gloomlings with big eyes (its enemy sprites), the
* three bosses (its Hollow Bishop / Worm Mother / Pact-Bearer silhouettes turned into the Mushroom King, Crystal Wyrm and Ember
* Golem), and the chest and the Smith (its npc_sprite `stash` and `smith`). Every function draws with its feet at screen pixel
* (sx, sy) and `z` screen pixels to one iso pixel (a tile is 64 iso pixels wide). A painting (art.ts) replaces the drawing when
* one has loaded.
*/
/** The soft shadow under everything that stands on the floor. */
function shadow(ctx, sx, sy, z, r = 12) {
	ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
	ellipse(ctx, sx, sy, r * z, r * .5 * z);
	ctx.fill();
}
function hurtFlash(ctx, sx, sy, z, h, r) {
	if (!h) return;
	ctx.save();
	ctx.globalCompositeOperation = "lighter";
	glow(ctx, sx, sy - r * .8 * z, r * 1.3 * z, `rgba(255, 240, 200, ${.8 * h})`);
	ctx.restore();
}
function stunStars(ctx, x, y, z, time) {
	for (let i = 0; i < 3; i++) {
		const a = time * 4 + i / 3 * TAU;
		sparkle(ctx, x + Math.cos(a) * 12 * z, y + Math.sin(a) * 4 * z, 4 * z, "#ffe46a");
	}
}
var HERO_COLOURS = {
	knight: {
		main: "#3f7be0",
		dark: "#1f3f8a",
		light: "#8fc0ff"
	},
	mage: {
		main: "#7a5ae8",
		dark: "#3a2590",
		light: "#c9b8ff"
	},
	guardian: {
		main: "#e08a2a",
		dark: "#8a4a10",
		light: "#ffd08a"
	}
};
/** A hero, feet at (sx, sy): a chibi explorer with a lantern on the belt. */
function drawHero(ctx, hero, sx, sy, z, o) {
	const id = hero in HERO_COLOURS ? hero : "knight";
	const f = (o.facing ?? 1) >= 0 ? 1 : -1;
	ctx.save();
	ctx.globalAlpha = o.alpha ?? 1;
	shadow(ctx, sx + (o.pose?.dx ?? 0), sy + (o.pose?.dy ?? 0), z, 13);
	if (pic(ctx, `heroes/${id}`, sx, sy + 2 * z, 54 * z, f < 0, o.pose)) {
		ctx.restore();
		return;
	}
	sx += o.pose?.dx ?? 0;
	sy += o.pose?.dy ?? 0;
	const c = HERO_COLOURS[id];
	const bob = o.moving ? Math.abs(Math.sin(o.time * 12)) * 3 : Math.sin(o.time * 2.4) * .8;
	const swing = o.attack ?? 0;
	ctx.translate(sx, sy - bob * z);
	ctx.scale(f * z, z);
	const lw = 1.8;
	const step = o.moving ? Math.sin(o.time * 12) * 3 : 0;
	ctx.fillStyle = "#4a2f1e";
	ellipse(ctx, -5 + step, -1, 4.5, 3);
	ctx.fill();
	ellipse(ctx, 5 - step, -1, 4.5, 3);
	ctx.fill();
	if (id === "mage") {
		poly(ctx, [
			-11,
			-2,
			11,
			-2,
			7,
			-24,
			-7,
			-24
		]);
		paint(ctx, c.main, OUTLINE, lw);
		ctx.fillStyle = c.light;
		poly(ctx, [
			-11,
			-2,
			11,
			-2,
			10,
			-6,
			-10,
			-6
		]);
		ctx.fill();
	} else {
		rrect(ctx, -9, -22, 18, 19, 6);
		paint(ctx, c.main, OUTLINE, lw);
		ctx.fillStyle = "#6a4220";
		ctx.fillRect(-9, -11, 18, 3);
		ctx.fillStyle = "#ffd23a";
		ctx.fillRect(-2, -11.5, 4, 4);
	}
	ctx.save();
	ctx.globalCompositeOperation = "lighter";
	glow(ctx, -9, -10, 10, "rgba(255, 210, 110, 0.8)");
	ctx.restore();
	rrect(ctx, -12, -14, 5, 7, 1.5);
	paint(ctx, "#ffe9a0", OUTLINE, 1.2);
	ball(ctx, 0, -32, 11, "#ffe2c8", "#f2b88e", lw);
	eyes(ctx, 3, -31, 2.6, 4.2, o.time, .6, 1);
	ctx.fillStyle = "rgba(255, 120, 120, 0.5)";
	ellipse(ctx, 9, -27, 2.2, 1.4);
	ctx.fill();
	smile(ctx, 4, -25.5, 3);
	if (id === "knight") {
		ctx.beginPath();
		ctx.arc(0, -33, 12, Math.PI * 1.02, Math.PI * 1.98);
		ctx.closePath();
		paint(ctx, "#c8d4e6", OUTLINE, lw);
		ctx.fillStyle = "#ff5a5a";
		ellipse(ctx, -2, -47, 4, 6);
		ctx.fill();
		ctx.strokeStyle = OUTLINE;
		ctx.lineWidth = 1.2;
		ctx.stroke();
		ctx.save();
		ctx.translate(11, -16);
		ctx.rotate(-.9 + swing * 2.2);
		rrect(ctx, -1.6, -22, 3.2, 22, 1.5);
		paint(ctx, "#eef4ff", OUTLINE, 1.4);
		rrect(ctx, -5, -2, 10, 3, 1.5);
		paint(ctx, "#ffd23a", OUTLINE, 1.2);
		ctx.restore();
	} else if (id === "mage") {
		poly(ctx, [
			-13,
			-36,
			13,
			-36,
			2,
			-60
		]);
		paint(ctx, c.main, OUTLINE, lw);
		rrect(ctx, -14, -38, 28, 5, 2.5);
		paint(ctx, c.dark, OUTLINE, 1.2);
		sparkle(ctx, 1, -47, 3.5, "#ffe46a");
		ctx.save();
		ctx.translate(12, -6);
		ctx.rotate(-.15 - swing * .5);
		rrect(ctx, -1.5, -34, 3, 36, 1.5);
		paint(ctx, "#8a5a30", OUTLINE, 1.2);
		poly(ctx, [
			0,
			-46,
			5,
			-38,
			0,
			-31,
			-5,
			-38
		]);
		paint(ctx, "#bff4ff", OUTLINE, 1.2);
		ctx.globalCompositeOperation = "lighter";
		glow(ctx, 0, -38, 9 + swing * 8, "rgba(140, 230, 255, 0.85)");
		ctx.restore();
	} else {
		ctx.beginPath();
		ctx.arc(0, -35, 11.5, Math.PI, TAU);
		ctx.closePath();
		paint(ctx, "#3fae6a", OUTLINE, lw);
		ctx.save();
		ctx.translate(13, -18);
		ctx.rotate(-1 + swing * 1.8);
		rrect(ctx, -1.6, -18, 3.2, 20, 1.5);
		paint(ctx, "#8a5a30", OUTLINE, 1.2);
		rrect(ctx, -6, -24, 12, 8, 2);
		paint(ctx, "#aab6c8", OUTLINE, 1.4);
		ctx.restore();
		ellipse(ctx, -9, -15, 8, 10);
		paint(ctx, "#3fae6a", OUTLINE, lw);
		ctx.fillStyle = "#ffd23a";
		poly(ctx, [
			-9,
			-21,
			-5,
			-15,
			-9,
			-9,
			-13,
			-15
		]);
		ctx.fill();
	}
	ctx.restore();
	hurtFlash(ctx, sx, sy, z, o.hurt ?? 0, 22);
}
/** The colours of each critter kind (also used for its pop sparks). */
var CRITTER_COLOUR = {
	slime: ["#8ef07a", "#2f9a4a"],
	bat: ["#c49aff", "#5a3aa8"],
	hopper: ["#ff7a6a", "#b8302a"],
	crab: ["#9fe0ff", "#2f78c8"],
	wisp: ["#e8fbff", "#7ac8ff"],
	imp: ["#ffb05a", "#d0501a"],
	bones: ["#fff8e8", "#bcb4a0"],
	archer: ["#a8f0d0", "#3a8a70"]
};
/** Kinds the screens don't know yet are drawn as a slime in this colour. */
var FALLBACK = ["#ffd96a", "#c08a20"];
var critterColour = (kind) => CRITTER_COLOUR[kind] ?? FALLBACK;
/** A Gloomling, feet at (sx, sy). Round, bright, with big eyes. Asleep ones breathe slowly with eyes shut and a "z". */
function drawCritter(ctx, kind, sx, sy, z, o) {
	const f = (o.facing ?? 1) >= 0 ? 1 : -1;
	const seed = o.seed ?? 0;
	const t = o.time + seed * .37;
	const awake = o.awake !== false;
	ctx.save();
	ctx.globalAlpha = o.alpha ?? 1;
	const flying = kind === "bat" || kind === "wisp";
	sx += o.pose?.dx ?? 0;
	sy += o.pose?.dy ?? 0;
	shadow(ctx, sx, sy, z, flying ? 8 : 11);
	if (pic(ctx, `critters/${kind}`, sx, sy + 2 * z, 44 * z, f < 0, o.pose && {
		...o.pose,
		dx: 0,
		dy: 0
	})) {
		if (o.stunned) stunStars(ctx, sx, sy - 34 * z, z, o.time);
		hurtFlash(ctx, sx, sy, z, (o.hurt ?? 0) * .6, 16);
		ctx.restore();
		return;
	}
	const [light, dark] = critterColour(kind);
	ctx.translate(sx, sy);
	ctx.scale(f * z, z);
	const lw = 1.8;
	const look = .5;
	let headY = -14;
	switch (kind) {
		case "bat": {
			const hover = -20 + Math.sin(t * 5) * 3;
			const flap = Math.sin(t * (awake ? 18 : 3)) * .6;
			for (const d of [-1, 1]) {
				ctx.save();
				ctx.translate(d * 7, hover - 2);
				ctx.rotate(d * flap);
				poly(ctx, [
					0,
					0,
					d * 16,
					-8,
					d * 13,
					0,
					d * 17,
					4,
					d * 8,
					5
				]);
				paint(ctx, dark, OUTLINE, lw);
				ctx.restore();
			}
			ball(ctx, 0, hover, 9, light, dark, lw);
			poly(ctx, [
				-6,
				hover - 7,
				-4,
				hover - 14,
				-1,
				hover - 8
			]);
			paint(ctx, light, OUTLINE, 1.2);
			poly(ctx, [
				6,
				hover - 7,
				4,
				hover - 14,
				1,
				hover - 8
			]);
			paint(ctx, light, OUTLINE, 1.2);
			eyes(ctx, 1, hover - 1, 2.8, 3.6, t, look, seed, !awake);
			smile(ctx, 1, hover + 4.5, 2.4);
			headY = hover - 8;
			break;
		}
		case "hopper": {
			const hop = awake ? Math.max(0, Math.sin(t * 6)) * 7 : 0;
			ctx.fillStyle = "#fff2dc";
			rrect(ctx, -7, -14 - hop, 14, 14, 6);
			paint(ctx, "#fff2dc", OUTLINE, lw);
			eyes(ctx, 1, -8 - hop, 2.6, 3.4, t, look, seed, !awake);
			smile(ctx, 1, -3 - hop, 2.2);
			ctx.beginPath();
			ctx.ellipse(0, -15 - hop, 15, 10, 0, Math.PI, TAU);
			ctx.closePath();
			paint(ctx, light, OUTLINE, lw);
			ctx.fillStyle = "#ffffff";
			for (const [x, y, r] of [
				[
					-7,
					-19,
					2.4
				],
				[
					2,
					-22,
					2.8
				],
				[
					9,
					-17,
					2
				]
			]) {
				ctx.beginPath();
				ctx.arc(x, y - hop, r, 0, TAU);
				ctx.fill();
			}
			headY = -26 - hop;
			break;
		}
		case "crab": {
			const walk = o.moving ? Math.sin(t * 14) * 2 : 0;
			for (const d of [-1, 1]) {
				for (let i = 0; i < 3; i++) {
					ctx.strokeStyle = OUTLINE;
					ctx.lineWidth = 2;
					ctx.beginPath();
					ctx.moveTo(d * 6, -6);
					ctx.lineTo(d * (12 + i * 2), -2 + i * 1 + (i % 2 ? walk : -walk));
					ctx.stroke();
				}
				ball(ctx, d * 15, -12 + Math.sin(t * 3 + d) * 2, 4.5, light, dark, 1.5);
			}
			ellipse(ctx, 0, -9, 12, 8);
			paint(ctx, light, OUTLINE, lw);
			poly(ctx, [
				-5,
				-15,
				-2,
				-26,
				1,
				-15
			]);
			paint(ctx, "#e3a8ff", OUTLINE, 1.2);
			poly(ctx, [
				1,
				-15,
				5,
				-23,
				7,
				-14
			]);
			paint(ctx, "#d4f4ff", OUTLINE, 1.2);
			eyes(ctx, 1, -9, 2.6, 4, t, look, seed, !awake);
			smile(ctx, 1, -4, 2.2);
			headY = -26;
			break;
		}
		case "wisp": {
			const hover = -18 + Math.sin(t * 3) * 3;
			ctx.save();
			ctx.globalCompositeOperation = "lighter";
			glow(ctx, 0, hover, 22, "rgba(150, 220, 255, 0.55)");
			ctx.restore();
			ctx.beginPath();
			ctx.moveTo(-10, hover);
			ctx.quadraticCurveTo(-11, hover - 16, 0, hover - 20 - Math.sin(t * 8) * 2);
			ctx.quadraticCurveTo(11, hover - 16, 10, hover);
			ctx.quadraticCurveTo(10, hover + 10, 0, hover + 10);
			ctx.quadraticCurveTo(-10, hover + 10, -10, hover);
			paint(ctx, light, "#4a8ad0", lw);
			eyes(ctx, 1, hover - 1, 2.8, 3.8, t, look, seed, !awake);
			smile(ctx, 1, hover + 5, 2.2, true);
			headY = hover - 20;
			break;
		}
		case "imp": {
			const bounce = awake ? Math.abs(Math.sin(t * 9)) * 3 : 0;
			ctx.save();
			ctx.globalCompositeOperation = "lighter";
			glow(ctx, -9, -8 - bounce, 10, "rgba(255, 150, 40, 0.8)");
			ctx.restore();
			ball(ctx, 0, -11 - bounce, 10, light, dark, lw);
			poly(ctx, [
				-7,
				-18 - bounce,
				-9,
				-26 - bounce,
				-3,
				-20 - bounce
			]);
			paint(ctx, "#ffe07a", OUTLINE, 1.2);
			poly(ctx, [
				7,
				-18 - bounce,
				9,
				-26 - bounce,
				3,
				-20 - bounce
			]);
			paint(ctx, "#ffe07a", OUTLINE, 1.2);
			eyes(ctx, 2, -12 - bounce, 2.8, 3.8, t, look, seed, !awake);
			smile(ctx, 2, -6 - bounce, 2.4);
			headY = -26 - bounce;
			break;
		}
		case "bones": {
			const rattle = awake ? Math.sin(t * 20) * .8 : 0;
			rrect(ctx, -6, -16, 12, 12, 4);
			paint(ctx, dark, OUTLINE, lw);
			ctx.strokeStyle = OUTLINE;
			ctx.lineWidth = 1.2;
			for (let i = 0; i < 3; i++) {
				ctx.beginPath();
				ctx.moveTo(-5, -13 + i * 3.5);
				ctx.lineTo(5, -13 + i * 3.5);
				ctx.stroke();
			}
			for (const d of [-1, 1]) {
				rrect(ctx, d * 7 - 1.5, -15 + rattle * d, 3, 10, 1.5);
				paint(ctx, light, OUTLINE, 1.2);
			}
			ball(ctx, rattle, -25, 10, light, dark, lw);
			eyes(ctx, 2 + rattle, -25, 2.8, 3.8, t, look, seed, !awake);
			ctx.fillStyle = OUTLINE;
			for (let i = -1; i <= 1; i++) ctx.fillRect(1 + i * 2.6 + rattle, -19, 1.5, 2.5);
			headY = -35;
			break;
		}
		case "archer": {
			const sway = Math.sin(t * 2.5) * 1;
			ball(ctx, 0, -12, 11, light, dark, lw);
			ctx.beginPath();
			ctx.arc(0, -13, 12, Math.PI * 1.05, Math.PI * 1.95);
			ctx.lineTo(4, -30);
			ctx.closePath();
			paint(ctx, "#3a8a70", OUTLINE, lw);
			eyes(ctx, 2, -11, 2.8, 3.8, t, look, seed, !awake);
			smile(ctx, 2, -5, 2.2);
			ctx.save();
			ctx.translate(12, -12 + sway);
			ctx.strokeStyle = "#8a5a30";
			ctx.lineWidth = 2.4;
			ctx.lineCap = "round";
			ctx.beginPath();
			ctx.moveTo(0, 6);
			ctx.lineTo(0, 0);
			ctx.lineTo(-3, -6);
			ctx.moveTo(0, 0);
			ctx.lineTo(3, -6);
			ctx.stroke();
			ctx.restore();
			headY = -30;
			break;
		}
		default: {
			const sq = awake ? Math.sin(t * 7) * .12 : Math.sin(t * 1.5) * .05;
			ctx.save();
			ctx.scale(1 + sq, 1 - sq);
			ctx.beginPath();
			ctx.moveTo(-13, 0);
			ctx.quadraticCurveTo(-14, -18, 0, -21);
			ctx.quadraticCurveTo(14, -18, 13, 0);
			ctx.closePath();
			const g = ctx.createLinearGradient(0, -21, 0, 0);
			g.addColorStop(0, kind in CRITTER_COLOUR ? light : FALLBACK[0]);
			g.addColorStop(1, kind in CRITTER_COLOUR ? dark : FALLBACK[1]);
			paint(ctx, g, OUTLINE, lw);
			ctx.fillStyle = "rgba(255,255,255,0.6)";
			ellipse(ctx, -6, -14, 3, 2);
			ctx.fill();
			ctx.restore();
			eyes(ctx, 1, -10, 3, 4.4, t, look, seed, !awake);
			smile(ctx, 1, -4, 2.4);
			headY = -22;
		}
	}
	if (!awake) {
		ctx.fillStyle = "#ffffff";
		ctx.font = "bold 9px system-ui, sans-serif";
		ctx.textAlign = "center";
		const k = (o.time * .5 + seed) % 1;
		ctx.globalAlpha = (o.alpha ?? 1) * (1 - k);
		ctx.scale(f, 1);
		ctx.fillText("z", f * 10 + k * 6, headY - 2 - k * 10);
		ctx.scale(f, 1);
		ctx.globalAlpha = o.alpha ?? 1;
	}
	if (o.slowed) {
		ctx.save();
		ctx.globalCompositeOperation = "lighter";
		glow(ctx, 0, headY * .5, 18, "rgba(150, 230, 255, 0.45)");
		ctx.restore();
	}
	if (o.stunned) stunStars(ctx, 0, headY - 4, 1, o.time);
	ctx.restore();
	hurtFlash(ctx, sx, sy, z, o.hurt ?? 0, 14);
}
/** How big each boss is (tiles across), for hit flashes and its title card. */
var BOSS_SIZE = {
	king: 1.9,
	wyrm: 2.2,
	golem: 2.2
};
/** A boss, feet at (sx, sy), about twice a hero's size. */
function drawBoss(ctx, kind, sx, sy, z, o) {
	const f = (o.facing ?? 1) >= 0 ? 1 : -1;
	const t = o.time;
	ctx.save();
	ctx.globalAlpha = o.alpha ?? 1;
	shadow(ctx, sx, sy, z, 30);
	const k = kind.includes("wyrm") ? "wyrm" : kind.includes("golem") ? "golem" : "king";
	if (o.under) {
		ctx.translate(sx, sy);
		ctx.scale(z, z);
		const r = Math.sin(t * 20) * 1;
		for (let i = 0; i < 6; i++) ball(ctx, -16 + i * 6 + r, -4 - i % 2 * 4, 6, "#9fb8e0", "#4a5a8a", 1.5);
		ctx.restore();
		return;
	}
	if (pic(ctx, `bosses/${k}`, sx, sy + 4 * z, 120 * z, f < 0, o.pose)) {
		if (o.stunned) stunStars(ctx, sx, sy - 100 * z, z * 2, t);
		hurtFlash(ctx, sx, sy, z, (o.hurt ?? 0) * .6, 50);
		ctx.restore();
		return;
	}
	ctx.translate(sx, sy);
	ctx.scale(f * z, z);
	const lw = 2.5;
	let top = -90;
	if (k === "king") {
		const breathe = Math.sin(t * 2) * 2;
		rrect(ctx, -20, -44, 40, 44, 16);
		paint(ctx, "#fff0d8", OUTLINE, lw);
		poly(ctx, [
			-22,
			-4,
			22,
			-4,
			18,
			-36,
			-18,
			-36
		]);
		paint(ctx, "#7a3ac8", OUTLINE, lw);
		eyes(ctx, 2, -30, 5.5, 8, t, .4, 9);
		smile(ctx, 2, -18, 5);
		ctx.beginPath();
		ctx.ellipse(0, -46 - breathe, 44, 30, 0, Math.PI, TAU);
		ctx.closePath();
		paint(ctx, "#ff5a4a", OUTLINE, lw);
		ctx.fillStyle = "#ffffff";
		for (const [x, y, r] of [
			[
				-26,
				-56,
				6
			],
			[
				-6,
				-68,
				7
			],
			[
				18,
				-60,
				6
			],
			[
				32,
				-50,
				4
			]
		]) {
			ctx.beginPath();
			ctx.arc(x, y - breathe, r, 0, TAU);
			ctx.fill();
		}
		poly(ctx, [
			-16,
			-74 - breathe,
			-16,
			-90 - breathe,
			-8,
			-82 - breathe,
			0,
			-94 - breathe,
			8,
			-82 - breathe,
			16,
			-90 - breathe,
			16,
			-74 - breathe
		]);
		paint(ctx, "#ffd23a", "#8a5a00", 2);
		sparkle(ctx, 0, -84 - breathe, 4, "#ffffff");
		top = -96;
	} else if (k === "wyrm") {
		for (let i = 3; i >= 0; i--) {
			const y = -10 - i * 16 + Math.sin(t * 3 + i) * 2;
			const x = Math.sin(t * 1.6 + i * 1.3) * 6;
			ellipse(ctx, x, y, 28 - i * 3, 14);
			paint(ctx, i % 2 ? "#5a8ae8" : "#6aa0ff", OUTLINE, lw);
			poly(ctx, [
				x - 8,
				y - 12,
				x - 3,
				y - 26,
				x + 2,
				y - 12
			]);
			paint(ctx, "#d4f4ff", OUTLINE, 1.5);
		}
		const hy = -78 + Math.sin(t * 3) * 3;
		ball(ctx, 8, hy, 20, "#a8d0ff", "#3a6ad0", lw);
		poly(ctx, [
			-4,
			hy - 16,
			0,
			hy - 34,
			6,
			hy - 18
		]);
		paint(ctx, "#e3a8ff", OUTLINE, 1.5);
		poly(ctx, [
			12,
			hy - 18,
			20,
			hy - 32,
			22,
			hy - 14
		]);
		paint(ctx, "#bff4ff", OUTLINE, 1.5);
		eyes(ctx, 12, hy - 2, 5, 7.5, t, .5, 4);
		smile(ctx, 14, hy + 10, 5, (o.phase ?? 0) > 0);
		top = hy - 36;
	} else {
		const sway = Math.sin(t * 1.8) * 2;
		for (const d of [-1, 1]) {
			rrect(ctx, d * 14 - 8, -20, 16, 20, 6);
			paint(ctx, "#7a5a50", OUTLINE, lw);
		}
		rrect(ctx, -30, -66 + sway, 60, 50, 18);
		paint(ctx, "#8a6458", OUTLINE, lw);
		for (const d of [-1, 1]) ball(ctx, d * 36, -40 + sway - d * Math.sin(t * 2) * 3, 12, "#a07a6a", "#5c3a32", lw);
		ball(ctx, 0, -78 + sway, 18, "#a07a6a", "#5c3a32", lw);
		ctx.save();
		ctx.globalCompositeOperation = "lighter";
		ctx.strokeStyle = "#ffb347";
		ctx.lineWidth = 3;
		ctx.beginPath();
		ctx.moveTo(-18, -58 + sway);
		ctx.lineTo(-6, -44 + sway);
		ctx.lineTo(-12, -28 + sway);
		ctx.moveTo(14, -60 + sway);
		ctx.lineTo(8, -40 + sway);
		ctx.stroke();
		glow(ctx, 0, -44 + sway, 22, "rgba(255, 140, 40, 0.7)");
		ctx.restore();
		eyes(ctx, 4, -80 + sway, 4.5, 7, t, .5, 6);
		smile(ctx, 4, -70 + sway, 4);
		top = -98;
	}
	if (o.stunned) stunStars(ctx, 0, top - 6, 2, t);
	ctx.restore();
	hurtFlash(ctx, sx, sy, z, o.hurt ?? 0, 48);
}
/** A treasure chest (wyrdloom npc_sprite `stash`, much shinier). Shut ones sparkle; open ones show a glowing inside. */
function drawChest(ctx, sx, sy, z, time, open) {
	shadow(ctx, sx, sy, z, 14);
	if (!open) {
		ctx.save();
		ctx.globalCompositeOperation = "lighter";
		glow(ctx, sx, sy - 10 * z, 26 * z * (.85 + .15 * Math.sin(time * 4)), "rgba(255, 210, 80, 0.55)");
		ctx.restore();
	}
	if (pic(ctx, open ? "props/chest-open" : "props/chest", sx, sy + 2 * z, 36 * z)) return;
	ctx.save();
	ctx.translate(sx, sy);
	ctx.scale(z, z);
	rrect(ctx, -14, -16, 28, 16, 3);
	paint(ctx, "#b8742e", OUTLINE, 2);
	ctx.fillStyle = "#8a5220";
	ctx.fillRect(-14, -9, 28, 2);
	ctx.fillStyle = "#ffd23a";
	ctx.fillRect(-9, -16, 3, 16);
	ctx.fillRect(6, -16, 3, 16);
	if (open) {
		poly(ctx, [
			-14,
			-16,
			14,
			-16,
			12,
			-30,
			-12,
			-30
		]);
		paint(ctx, "#c8843a", OUTLINE, 2);
		ctx.save();
		ctx.globalCompositeOperation = "lighter";
		glow(ctx, 0, -18, 16, "rgba(255, 240, 160, 0.8)");
		ctx.restore();
	} else {
		ctx.beginPath();
		ctx.moveTo(-14, -16);
		ctx.quadraticCurveTo(0, -30, 14, -16);
		ctx.closePath();
		paint(ctx, "#c8843a", OUTLINE, 2);
		rrect(ctx, -3.5, -14, 7, 7, 1.5);
		paint(ctx, "#ffe46a", OUTLINE, 1.2);
		const k = time * .8 % 1;
		sparkle(ctx, -8 + k * 16, -26 + Math.sin(k * 6) * 2, 3 * (1 - Math.abs(k - .5) * 2), "#fffbe0");
	}
	ctx.restore();
}
/** The Smith at camp (wyrdloom npc_sprite `smith`: anvil + figure): a cheerful weta in an apron with a hammer. */
function drawSmith(ctx, sx, sy, z, time, hammer = 0) {
	shadow(ctx, sx, sy, z, 22);
	if (pic(ctx, "props/smith", sx + 8 * z, sy + 2 * z, 84 * z, false, {
		sy: 1 - hammer * .04,
		sx: 1 + hammer * .02,
		rot: -hammer * .03
	})) {
		if (hammer > .85) sparkle(ctx, sx + 28 * z, sy - 22 * z, 4 * z, "#ffd65a");
		return;
	}
	ctx.save();
	ctx.translate(sx, sy);
	ctx.scale(z, z);
	poly(ctx, [
		10,
		-2,
		34,
		-2,
		30,
		-10,
		38,
		-14,
		38,
		-20,
		8,
		-20,
		8,
		-14,
		14,
		-10
	]);
	paint(ctx, "#5a6478", OUTLINE, 2);
	ellipse(ctx, -6, -18, 14, 16);
	paint(ctx, "#a0683a", OUTLINE, 2);
	rrect(ctx, -14, -22, 16, 20, 5);
	paint(ctx, "#3a4a6a", OUTLINE, 1.6);
	ball(ctx, -4, -40, 12, "#c48a50", "#8a5228", 2);
	ctx.strokeStyle = OUTLINE;
	ctx.lineWidth = 1.5;
	ctx.beginPath();
	ctx.moveTo(-8, -50);
	ctx.quadraticCurveTo(-20, -74, -2, -80 + Math.sin(time * 2) * 2);
	ctx.moveTo(0, -50);
	ctx.quadraticCurveTo(6, -74, 22, -76 + Math.sin(time * 2 + 1) * 2);
	ctx.stroke();
	eyes(ctx, -2, -41, 3, 5, time, .5, 3);
	smile(ctx, -2, -34, 3);
	ctx.save();
	ctx.translate(6, -26);
	ctx.rotate(-.6 + hammer * 1.2);
	rrect(ctx, -1.5, -20, 3, 22, 1.5);
	paint(ctx, "#8a5a30", OUTLINE, 1.2);
	rrect(ctx, -6, -26, 12, 8, 2);
	paint(ctx, "#aab6c8", OUTLINE, 1.4);
	ctx.restore();
	ctx.restore();
}
//#endregion
//#region src/games/deepglow/Portraits.tsx
/**
* Small canvases for the screens around the cave: a hero standing on a glowing spot (hero pick and camp), the camp scene with the
* Smith at the anvil, and a loot icon with its rarity mark (bag, results, loot pop-up). They draw with the same code as the cave
* (sprites.ts, items.ts) and stand still with reduced motion.
*/
var reducedMotion$1 = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Runs `draw(ctx, seconds)` every frame on a w×h canvas (once with reduced motion). */
function useCanvas(w, h, draw, deps) {
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const canvas = ref.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx) return;
		const dpr = Math.min(2, window.devicePixelRatio || 1);
		canvas.width = Math.round(w * dpr);
		canvas.height = Math.round(h * dpr);
		const still = reducedMotion$1();
		let raf = 0;
		const t0 = performance.now();
		const frame = (now) => {
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			ctx.clearRect(0, 0, w, h);
			draw(ctx, still ? .4 : (now - t0) / 1e3);
			if (!still) raf = requestAnimationFrame(frame);
		};
		raf = requestAnimationFrame(frame);
		return () => cancelAnimationFrame(raf);
	}, [
		w,
		h,
		...deps
	]);
	return ref;
}
/** A hero on a glowing spot. */
function HeroPortrait({ hero, size = 160, label }) {
	const ref = useCanvas(size, size, (ctx, t) => {
		glow(ctx, size / 2, size * .8, size * .45, "rgba(74, 240, 200, 0.35)");
		ctx.fillStyle = "rgba(74, 240, 200, 0.25)";
		ctx.beginPath();
		ctx.ellipse(size / 2, size * .86, size * .3, size * .09, 0, 0, Math.PI * 2);
		ctx.fill();
		drawHero(ctx, hero, size / 2, size * .86, size / 72, {
			time: t,
			facing: 1,
			moving: false,
			attack: Math.max(0, Math.sin(t * 1.3)) > .97 ? 1 : 0
		});
	}, [hero]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref,
		className: "dg-herocanvas",
		style: {
			width: size,
			height: size
		},
		role: label ? "img" : void 0,
		"aria-label": label,
		"aria-hidden": label ? void 0 : true
	});
}
/** The camp: the hero by the fire, the Smith hammering at the anvil. */
function CampScene({ hero, width = 320, height = 200, label }) {
	const ref = useCanvas(width, height, (ctx, t) => {
		const fx = width * .5;
		const fy = height * .86;
		glow(ctx, fx, fy - 10, height * .6, "rgba(255, 170, 70, 0.45)");
		for (let i = 0; i < 3; i++) {
			const k = (t * 1.6 + i / 3) % 1;
			ctx.fillStyle = [
				"#ffe07a",
				"#ffa83a",
				"#ff6a2a"
			][i];
			ctx.beginPath();
			ctx.ellipse(fx + Math.sin(t * 5 + i) * 3, fy - 6 - k * 4, 9 - i * 2, 16 - i * 3 - k * 4, 0, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.fillStyle = "#6a4220";
		ctx.fillRect(fx - 16, fy - 2, 32, 5);
		const z = height / 170;
		drawSmith(ctx, width * .78, height * .9, z, t, Math.max(0, Math.sin(t * 4)));
		drawHero(ctx, hero, width * .24, height * .92, z * 1.25, {
			time: t,
			facing: 1,
			moving: false
		});
	}, [hero]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref,
		className: "dg-campcanvas",
		style: {
			width,
			height,
			maxWidth: "100%"
		},
		role: "img",
		"aria-label": label
	});
}
/** An item's icon. */
function ItemIcon({ slot, tier, rarity, size = 48 }) {
	const ref = useCanvas(size, size, (ctx, t) => drawItemIcon(ctx, slot, tier, rarity, size / 2, size / 2, size, t), [
		slot,
		tier,
		rarity
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref,
		className: "dg-itemcanvas",
		style: {
			width: size,
			height: size
		},
		"aria-hidden": "true"
	});
}
/** "Rare ★★" for a screen (the word always goes with the mark). */
var rarityLabel = (r) => `${RARITY_WORD[r]}${RARITY_MARK[r] ? ` ${RARITY_MARK[r]}` : ""}`;
/** Tile (tx, ty) -> screen pixels. Origin (0,0) maps to (0,0); +tx is south-east, +ty is south-west. */
function tileToScreen(tx, ty) {
	return {
		sx: (tx - ty) * 32,
		sy: (tx + ty) * 16
	};
}
/** Screen pixels -> fractional tile coordinates (round with roundTile). */
function screenToTile(sx, sy) {
	return {
		tx: sy / 32 + sx / 64,
		ty: sy / 32 - sx / 64
	};
}
var CAVE_LOOK = {
	1: {
		floor: ["#5fae5a", "#4f9c4d"],
		line: "#2f6b33",
		speck: "#a6e57a",
		top: "#8fb86a",
		topLight: "#c2e88f",
		faceL: "#5a7a4a",
		faceR: "#46633c",
		edge: "#22361f",
		glow: "#7dffd0",
		void: "#071a14"
	},
	2: {
		floor: ["#4f86d4", "#4277c4"],
		line: "#1f4a8a",
		speck: "#c4ecff",
		top: "#8a9ee8",
		topLight: "#c2d0ff",
		faceL: "#4a5aaa",
		faceR: "#3a468e",
		edge: "#1a1f4a",
		glow: "#9fe8ff",
		void: "#060a22"
	},
	3: {
		floor: ["#c8693a", "#b55c32"],
		line: "#6e2a12",
		speck: "#ffd27a",
		top: "#a06a56",
		topLight: "#d49a7a",
		faceL: "#6c4438",
		faceR: "#56362c",
		edge: "#241210",
		glow: "#ffb35a",
		void: "#1a0806"
	}
};
var look = (cave) => CAVE_LOOK[cave] ?? CAVE_LOOK[1];
/** A tiny fixed random number per tile (looks only). */
var tileNoise = (tx, ty, k = 0) => {
	let h = tx * 374761393 + ty * 668265263 + k * 2147483647 | 0;
	h = Math.imul(h ^ h >>> 13, 1274126177);
	return ((h ^ h >>> 16) >>> 0) / 4294967296;
};
/** The floor diamond's path (wyrdloom makeFloorSprite). */
function diamond(ctx, sx, sy, z, inset = 0) {
	const hw = (32 - inset) * z;
	const hh = (16 - inset / 2) * z;
	poly(ctx, [
		sx,
		sy - hh,
		sx + hw,
		sy,
		sx,
		sy + hh,
		sx - hw,
		sy
	]);
}
function drawFloor(ctx, sx, sy, z, cave, tx, ty) {
	const img = picture(`tiles/${caveName(cave)}-floor`);
	if (img) {
		ctx.drawImage(img, sx - 32 * z, sy - 16 * z, 64 * z, 32 * z);
		return;
	}
	const c = look(cave);
	diamond(ctx, sx, sy, z);
	ctx.fillStyle = (tx + ty) % 2 === 0 ? c.floor[0] : c.floor[1];
	ctx.fill();
	ctx.strokeStyle = c.line;
	ctx.globalAlpha = .45;
	ctx.lineWidth = Math.max(1, z);
	ctx.stroke();
	ctx.globalAlpha = 1;
	if (tileNoise(tx, ty) < .55) {
		const ox = (tileNoise(tx, ty, 1) - .5) * 64 * .5 * z;
		const oy = (tileNoise(tx, ty, 2) - .5) * 32 * .45 * z;
		ctx.fillStyle = c.speck;
		if (cave === 3) {
			ctx.strokeStyle = c.speck;
			ctx.lineWidth = Math.max(1, 1.6 * z);
			ctx.beginPath();
			ctx.moveTo(sx + ox - 6 * z, sy + oy);
			ctx.lineTo(sx + ox - 1 * z, sy + oy - 2 * z);
			ctx.lineTo(sx + ox + 4 * z, sy + oy + 1 * z);
			ctx.stroke();
		} else if (cave === 2) sparkle(ctx, sx + ox, sy + oy, 3 * z, c.speck);
		else for (let i = 0; i < 3; i++) {
			ctx.beginPath();
			ctx.ellipse(sx + ox + (i - 1) * 3 * z, sy + oy - Math.abs(i - 1) * z, 1.8 * z, 1.2 * z, 0, 0, TAU);
			ctx.fill();
		}
	}
}
/** A wall block (wyrdloom makeWallSprite: two side faces, then the top diamond). `alpha` < 1 when it stands in front of the hero. */
function drawWall(ctx, sx, sy, z, cave, tx, ty, alpha = 1, lowFront = false) {
	const H = (lowFront ? 13.5 : 30) * z;
	const hw = 32 * z;
	const hh = 16 * z;
	ctx.save();
	ctx.globalAlpha = alpha;
	const img = picture(`tiles/${caveName(cave)}-wall`);
	if (img) {
		const w = 64 * z;
		const h = w * (img.naturalHeight / img.naturalWidth);
		ctx.drawImage(img, sx - w / 2, sy + hh - h, w, h);
		ctx.restore();
		return;
	}
	const c = look(cave);
	const lw = Math.max(1, 1.4 * z);
	poly(ctx, [
		sx - hw,
		sy,
		sx,
		sy + hh,
		sx,
		sy + hh - H,
		sx - hw,
		sy - H
	]);
	paint(ctx, c.faceL, c.edge, lw);
	poly(ctx, [
		sx + hw,
		sy,
		sx,
		sy + hh,
		sx,
		sy + hh - H,
		sx + hw,
		sy - H
	]);
	paint(ctx, c.faceR, c.edge, lw);
	ctx.strokeStyle = c.edge;
	ctx.globalAlpha = alpha * .35;
	ctx.lineWidth = lw;
	ctx.beginPath();
	ctx.moveTo(sx - hw, sy - H * .5);
	ctx.lineTo(sx, sy + hh - H * .5);
	ctx.lineTo(sx + hw, sy - H * .5);
	ctx.stroke();
	ctx.globalAlpha = alpha;
	poly(ctx, [
		sx,
		sy - hh - H,
		sx + hw,
		sy - H,
		sx,
		sy + hh - H,
		sx - hw,
		sy - H
	]);
	paint(ctx, c.top, c.edge, lw);
	poly(ctx, [
		sx,
		sy - hh - H + 3 * z,
		sx + hw - 8 * z,
		sy - H,
		sx,
		sy - H - hh + 9 * z,
		sx - hw + 8 * z,
		sy - H
	]);
	ctx.fillStyle = c.topLight;
	ctx.globalAlpha = alpha * .55;
	ctx.fill();
	ctx.globalAlpha = alpha;
	const n = tileNoise(tx, ty, 3);
	if (cave === 2 && n < .35) {
		const cx = sx + (tileNoise(tx, ty, 4) - .5) * hw;
		const cy = sy - H - 2 * z;
		poly(ctx, [
			cx - 4 * z,
			cy,
			cx,
			cy - 14 * z,
			cx + 4 * z,
			cy
		]);
		paint(ctx, "#bfe9ff", OUTLINE, Math.max(1, z));
		poly(ctx, [
			cx + 3 * z,
			cy + 1 * z,
			cx + 7 * z,
			cy - 8 * z,
			cx + 9 * z,
			cy + 1 * z
		]);
		paint(ctx, "#e3a8ff", OUTLINE, Math.max(1, z));
	} else if (cave === 3 && n < .3) {
		ctx.strokeStyle = "#ffb347";
		ctx.lineWidth = Math.max(1, 2 * z);
		ctx.beginPath();
		ctx.moveTo(sx - hw * .7, sy - H * .8);
		ctx.lineTo(sx - hw * .45, sy - H * .45);
		ctx.lineTo(sx - hw * .25, sy - H * .2);
		ctx.stroke();
	} else if (cave === 1 && n < .45) {
		ctx.fillStyle = "#8fd06a";
		for (let i = 0; i < 4; i++) {
			ctx.beginPath();
			ctx.ellipse(sx - hw * .6 + i * hw * .4, sy - H + 2 * z + i % 2 * 2 * z, 5 * z, 2.6 * z, 0, 0, TAU);
			ctx.fill();
		}
	}
	ctx.restore();
}
/** The dark beyond the map edge, under walls (keeps the void from looking like a hole). */
function drawVoid(ctx, w, h, cave) {
	ctx.fillStyle = look(cave).void;
	ctx.fillRect(0, 0, w, h);
}
/**
* The far-off cave painted into the darkness (the renderer's dark layer, before the lantern and rooms are cut out of it):
* the cave's own backdrop (back/play-<cave>.webp), faint and drifting a little with the camera so it reads as far away,
* with a dark edge so the lit rooms stay the brightest thing on screen. `camX`/`camY` are the camera in world pixels.
*/
function drawBackdrop(ctx, w, h, cave, camX, camY, alpha) {
	const c = look(cave);
	const img = picture(`back/play-${caveName(cave)}`);
	if (!img) return;
	const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight) * 1.12;
	const iw = img.naturalWidth * scale;
	const ih = img.naturalHeight * scale;
	const mx = (iw - w) / 2;
	const my = (ih - h) / 2;
	const dx = Math.max(-mx, Math.min(mx, -camX * .04));
	const dy = Math.max(-my, Math.min(my, -camY * .04));
	ctx.save();
	ctx.globalAlpha = alpha;
	ctx.drawImage(img, (w - iw) / 2 + dx, (h - ih) / 2 + dy, iw, ih);
	ctx.restore();
	const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .25, w / 2, h / 2, Math.max(w, h) * .75);
	g.addColorStop(0, "rgba(0, 0, 0, 0)");
	g.addColorStop(1, c.void);
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, w, h);
}
/** The glowing stairs down: a hole with steps and a light column. `shown` false on a boss floor before the boss falls. */
function drawStairs(ctx, sx, sy, z, time, shown = true) {
	if (!shown) return;
	const img = picture("props/stairs");
	const pulse = .75 + .25 * Math.sin(time * 3);
	glow(ctx, sx, sy, 46 * z * pulse, "rgba(255, 236, 140, 0.55)");
	if (img) {
		const w = 64 * z;
		ctx.drawImage(img, sx - w / 2, sy - 16 * z - 6 * z, w, w * (img.naturalHeight / img.naturalWidth));
		return;
	}
	const steps = [
		"#fff3b0",
		"#ffd65a",
		"#d9902a",
		"#5a3410"
	];
	for (let i = 0; i < steps.length; i++) {
		diamond(ctx, sx + i * 3 * z, sy + i * 1.5 * z, z, 4 + i * 6);
		paint(ctx, steps[i], "#6a3a08", Math.max(1, z));
	}
	ctx.save();
	ctx.globalCompositeOperation = "lighter";
	const g = ctx.createLinearGradient(sx, sy - 60 * z, sx, sy);
	g.addColorStop(0, "rgba(255, 240, 150, 0)");
	g.addColorStop(1, `rgba(255, 230, 120, ${.45 * pulse})`);
	ctx.fillStyle = g;
	ctx.beginPath();
	ctx.moveTo(sx - 16 * z, sy);
	ctx.lineTo(sx - 10 * z, sy - 60 * z);
	ctx.lineTo(sx + 10 * z, sy - 60 * z);
	ctx.lineTo(sx + 16 * z, sy);
	ctx.closePath();
	ctx.fill();
	for (let i = 0; i < 4; i++) {
		const k = (time * .6 + i / 4) % 1;
		sparkle(ctx, sx + Math.sin(i * 2.1 + time) * 9 * z, sy - k * 56 * z, 3 * z * (1 - k), "#fff8d0");
	}
	ctx.restore();
}
/**
* A rune door across a corridor tile: a chunky stone arch with a glowing rune slab. `across` is true when the corridor runs
* along tx (the slab faces down-left), false when it runs along ty. Open doors are an empty arch.
*/
function drawDoor(ctx, sx, sy, z, time, open, across, tries = 0) {
	const H = 37.5 * z;
	const hw = 32 * z;
	const hh = 16 * z;
	const d = across ? 1 : -1;
	const pulse = .65 + .35 * Math.sin(time * 4);
	if (!open) {
		const img = picture("props/door");
		if (img) {
			glow(ctx, sx, sy - H * .5, 40 * z * pulse, "rgba(160, 120, 255, 0.6)");
			const w = 64 * z;
			ctx.save();
			if (!across) {
				ctx.translate(sx, 0);
				ctx.scale(-1, 1);
				ctx.translate(-sx, 0);
			}
			ctx.drawImage(img, sx - w / 2, sy + hh - w * (img.naturalHeight / img.naturalWidth), w, w * (img.naturalHeight / img.naturalWidth));
			ctx.restore();
			return;
		}
		glow(ctx, sx, sy - H * .5, 44 * z * pulse, "rgba(170, 120, 255, 0.55)");
		const ax = sx - d * hw * .5;
		const ay = sy - hh * .5;
		const bx = sx + d * hw * .5;
		const by = sy + hh * .5;
		poly(ctx, [
			ax,
			ay,
			bx,
			by,
			bx,
			by - H,
			ax,
			ay - H
		]);
		const g = ctx.createLinearGradient(sx, sy - H, sx, sy);
		g.addColorStop(0, "#8a6ae0");
		g.addColorStop(1, "#4a2f9a");
		paint(ctx, g, OUTLINE, Math.max(1.5, 2 * z));
		ctx.save();
		ctx.globalCompositeOperation = "lighter";
		ctx.strokeStyle = `rgba(160, 255, 240, ${.6 + .4 * pulse})`;
		ctx.lineWidth = Math.max(1.5, 2.2 * z);
		ctx.lineCap = "round";
		const mx = (ax + bx) / 2;
		const my = (ay + by) / 2 - H * .55;
		ctx.beginPath();
		ctx.arc(mx, my, 6 * z, 0, TAU);
		ctx.moveTo(mx, my - 11 * z);
		ctx.lineTo(mx, my + 11 * z);
		ctx.moveTo(mx - 8 * z, my - 4 * z * d);
		ctx.lineTo(mx + 8 * z, my + 4 * z * d);
		ctx.stroke();
		ctx.restore();
		if (tries > 0) {
			ctx.strokeStyle = "#1a0c3a";
			ctx.lineWidth = Math.max(1, 1.6 * z);
			ctx.beginPath();
			ctx.moveTo(mx - 2 * z, my - H * .35);
			ctx.lineTo(mx + 3 * z, my - H * .15);
			ctx.lineTo(mx - 1 * z, my);
			if (tries > 1) ctx.lineTo(mx + 4 * z, my + H * .25);
			ctx.stroke();
		}
	}
	for (const k of [-1, 1]) {
		const px = sx + k * d * hw * .55;
		const py = sy + k * hh * .55;
		poly(ctx, [
			px - 5 * z,
			py,
			px + 5 * z,
			py,
			px + 5 * z,
			py - H - 4 * z,
			px - 5 * z,
			py - H - 4 * z
		]);
		paint(ctx, "#7a6a88", OUTLINE, Math.max(1, 1.5 * z));
		ctx.save();
		ctx.globalCompositeOperation = "lighter";
		sparkle(ctx, px, py - H * .6, 3 * z * (open ? .6 : pulse), "#b8a0ff");
		ctx.restore();
	}
	const lx0 = sx - d * hw * .62;
	const ly0 = sy - hh * .62 - H - 4 * z;
	const lx1 = sx + d * hw * .62;
	const ly1 = sy + hh * .62 - H - 4 * z;
	poly(ctx, [
		lx0,
		ly0 - 6 * z,
		lx1,
		ly1 - 6 * z,
		lx1,
		ly1 + 2 * z,
		lx0,
		ly0 + 2 * z
	]);
	paint(ctx, "#9a88aa", OUTLINE, Math.max(1, 1.5 * z));
}
/** Glow-worm dots hanging on wall tops and the dark: little blue-green lights that twinkle (Waitomo style). Drawn with 'lighter'. */
function drawGlowWorms(ctx, sx, sy, z, cave, tx, ty, time) {
	const n = tileNoise(tx, ty, 7);
	if (n > .5) return;
	const c = look(cave);
	const count = 1 + Math.floor(n * 6);
	for (let i = 0; i < count; i++) {
		const ox = (tileNoise(tx, ty, 10 + i) - .5) * 64 * .8 * z;
		const oy = -30 * z - (tileNoise(tx, ty, 20 + i) * 26 + 4) * z;
		const tw = .5 + .5 * Math.sin(time * (1.2 + n) + i * 1.9 + tx);
		ctx.globalAlpha = .35 + .65 * tw;
		ctx.fillStyle = c.glow;
		ctx.beginPath();
		ctx.arc(sx + ox, sy + oy, Math.max(.8, 1.6 * z), 0, TAU);
		ctx.fill();
		if (i % 2 === 0) {
			ctx.globalAlpha = .25 * tw;
			ctx.strokeStyle = c.glow;
			ctx.lineWidth = Math.max(.5, .6 * z);
			ctx.beginPath();
			ctx.moveTo(sx + ox, sy + oy);
			ctx.lineTo(sx + ox, sy + oy + 8 * z);
			ctx.stroke();
		}
	}
	ctx.globalAlpha = 1;
}
//#endregion
//#region src/games/deepglow/renderer.ts
/**
* The cave on a canvas (docs/DEEPGLOW-PLAN.md section 6): an isometric camera that follows the hero, the map edge to edge at
* any window shape, wyrdloom's depth sort (south draws over north; walls over actors on the same row), lantern darkness (a dark
* layer with a soft cut-out round the hero, tiles the hero has seen stay dimly lit and found rooms light up), glow-worm dots,
* and taps turned back into tiles (iso.ts screenToTile + the camera). It draws a `View` the play screen builds from the run each
* frame, so it never changes the rules.
*/
/** Actors are drawn this much bigger than wyrdloom's tile-sized placeholders, so a child can tap them. */
var ACTOR = 1.35;
/** How far each hero leans into a swing (iso pixels), and how much it tips (radians). The mage only leans a little to cast. */
var LUNGE = {
	knight: {
		reach: 11,
		tip: .2,
		squash: .04
	},
	mage: {
		reach: 4,
		tip: .1,
		squash: 0
	},
	guardian: {
		reach: 14,
		tip: .12,
		squash: .08
	}
};
/** A swing's shape over time: snaps forward in the first fifth, eases back over the rest (0..1, from `attack` 1 → 0). */
function lungeCurve(attack) {
	if (attack <= 0) return 0;
	const t = 1 - Math.min(1, attack);
	if (t < .2) return t / .2;
	const u = (t - .2) / .8;
	return 1 - u * u * (3 - 2 * u);
}
/** The unit screen direction from a to b (tile positions), or (0, 0). */
function screenDir(ax, ay, bx, by) {
	const a = tileToScreen(ax, ay);
	const b = tileToScreen(bx, by);
	const dx = b.sx - a.sx;
	const dy = b.sy - a.sy;
	const d = Math.sqrt(dx * dx + dy * dy);
	return d > .001 ? {
		x: dx / d,
		y: dy / d
	} : {
		x: 0,
		y: 0
	};
}
var Scene = class {
	map;
	w = 1;
	h = 1;
	dpr = 1;
	/** Screen pixels to one iso pixel. */
	z = 1;
	camX = 0;
	camY = 0;
	camReady = false;
	dark = null;
	darkCtx = null;
	/** Tiles the lantern has shown (they stay dimly lit). */
	seen;
	constructor(map) {
		this.map = map;
		this.seen = new Uint8Array(map.w * map.h);
	}
	resize(w, h, dpr) {
		this.w = w;
		this.h = h;
		this.dpr = dpr;
		const across = Math.max(5.5, Math.min(14, w / 100));
		this.z = Math.max(.85, Math.min(1.9, w / (64 * across), h / 288));
		if (typeof document !== "undefined") {
			this.dark ??= document.createElement("canvas");
			this.dark.width = Math.max(1, Math.round(w * dpr));
			this.dark.height = Math.max(1, Math.round(h * dpr));
			this.darkCtx = this.dark.getContext("2d");
		}
	}
	/** Where the camera looks, in world iso pixels (the hero sits a little below the middle, so more of what's ahead shows). */
	follow(x, y, dt, snap = false) {
		const p = tileToScreen(x, y);
		const tx = p.sx;
		const ty = p.sy - 14;
		if (!this.camReady || snap) {
			this.camX = tx;
			this.camY = ty;
			this.camReady = true;
			return;
		}
		const k = Math.min(1, dt * 7);
		this.camX += (tx - this.camX) * k;
		this.camY += (ty - this.camY) * k;
	}
	sx(wx) {
		return (wx - this.camX) * this.z + this.w / 2;
	}
	sy(wy) {
		return (wy - this.camY) * this.z + this.h / 2;
	}
	/** A tile (or float position) to screen pixels. */
	toScreen(tx, ty) {
		const p = tileToScreen(tx, ty);
		return {
			x: this.sx(p.sx),
			y: this.sy(p.sy)
		};
	}
	/** Screen pixels (relative to the canvas) to the nearest tile. */
	toTile(px, py) {
		const t = screenToTile((px - this.w / 2) / this.z + this.camX, (py - this.h / 2) / this.z + this.camY);
		return {
			tx: Math.round(t.tx),
			ty: Math.round(t.ty)
		};
	}
	/** For the effects: world iso pixels to screen. */
	get view() {
		return {
			x: (wx) => this.sx(wx),
			y: (wy) => this.sy(wy),
			z: this.z
		};
	}
	/** What's under a tap: sprites first (their bodies stand up above their tile), then the floor tile. */
	hit(v, px, py) {
		const z = this.z;
		let best = null;
		let bestD = Infinity;
		const consider = (hit, x, y, halfW, height) => {
			const p = this.toScreen(x, y);
			if (px < p.x - halfW * z || px > p.x + halfW * z || py > p.y + 10 * z || py < p.y - height * z) return;
			const d = Math.abs(px - p.x) + Math.abs(py - (p.y - height * z / 2)) * .6;
			if (d < bestD) {
				bestD = d;
				best = hit;
			}
		};
		v.critters.forEach((c, i) => {
			if (c.alive) consider({
				kind: "critter",
				tx: Math.round(c.x),
				ty: Math.round(c.y),
				index: i
			}, c.x, c.y, 22 * ACTOR, 44 * ACTOR);
		});
		if (v.boss && v.boss.alive && !v.boss.under) {
			const s = BOSS_SIZE[v.boss.kind] ?? 2;
			consider({
				kind: "boss",
				tx: Math.round(v.boss.x),
				ty: Math.round(v.boss.y)
			}, v.boss.x, v.boss.y, 26 * s * ACTOR, 50 * s * ACTOR);
		}
		if (best) return best;
		v.chests.forEach((c, i) => {
			if (!v.chestsOpen[i]) consider({
				kind: "chest",
				tx: c.tx,
				ty: c.ty,
				index: i
			}, c.tx, c.ty, 22 * ACTOR, 36 * ACTOR);
		});
		v.doors.forEach((d, i) => {
			if (!v.doorsOpen[i]) consider({
				kind: "door",
				tx: d.tx,
				ty: d.ty,
				index: i
			}, d.tx, d.ty, 28, 39);
		});
		if (best) return best;
		const t = this.toTile(px, py);
		if (v.stairsShown && t.tx === v.stairs.tx && t.ty === v.stairs.ty) return {
			kind: "stairs",
			...t
		};
		return {
			kind: "tile",
			...t
		};
	}
	isWall(tx, ty) {
		const m = this.map;
		if (tx < 0 || ty < 0 || tx >= m.w || ty >= m.h) return true;
		return m.tiles[ty * m.w + tx] === 0;
	}
	/** Wyrdloom's isExposedWall: a wall with a floor beside it (the rest is never seen). */
	exposed(tx, ty) {
		return !this.isWall(tx + 1, ty) || !this.isWall(tx - 1, ty) || !this.isWall(tx, ty + 1) || !this.isWall(tx, ty - 1) || !this.isWall(tx + 1, ty + 1) || !this.isWall(tx - 1, ty - 1) || !this.isWall(tx + 1, ty - 1) || !this.isWall(tx - 1, ty + 1);
	}
	/** The tiles on screen (with a margin for tall walls). */
	bounds() {
		const pad = 2;
		const corners = [
			this.toTile(0, -30 * this.z * 2),
			this.toTile(this.w, -30 * this.z * 2),
			this.toTile(0, this.h + 40),
			this.toTile(this.w, this.h + 40)
		];
		const xs = corners.map((c) => c.tx);
		const ys = corners.map((c) => c.ty);
		return {
			x0: Math.max(0, Math.min(...xs) - pad),
			x1: Math.min(this.map.w - 1, Math.max(...xs) + pad),
			y0: Math.max(0, Math.min(...ys) - pad),
			y1: Math.min(this.map.h - 1, Math.max(...ys) + pad)
		};
	}
	/** Marks what the lantern shows. */
	light(v) {
		const r = v.lanternR * .85;
		const r2 = r * r;
		const m = this.map;
		for (let ty = Math.max(0, Math.floor(v.hero.y - r)); ty <= Math.min(m.h - 1, Math.ceil(v.hero.y + r)); ty++) for (let tx = Math.max(0, Math.floor(v.hero.x - r)); tx <= Math.min(m.w - 1, Math.ceil(v.hero.x + r)); tx++) {
			const dx = tx - v.hero.x;
			const dy = ty - v.hero.y;
			if (dx * dx + dy * dy <= r2) this.seen[ty * m.w + tx] = 1;
		}
	}
	draw(ctx, v, look) {
		const { time, fx } = look;
		const z = this.z;
		this.light(v);
		ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
		drawVoid(ctx, this.w, this.h, v.cave);
		ctx.save();
		ctx.translate(look.shakeX, look.shakeY);
		const b = this.bounds();
		const m = this.map;
		const inRoom = (tx, ty) => {
			for (let i = 0; i < m.rooms.length; i++) {
				const r = m.rooms[i];
				if (tx >= r.x && ty >= r.y && tx < r.x + r.w && ty < r.y + r.h) return i;
			}
			return -1;
		};
		for (let ty = b.y0; ty <= b.y1; ty++) for (let tx = b.x0; tx <= b.x1; tx++) {
			if (this.isWall(tx, ty)) continue;
			const p = this.toScreen(tx, ty);
			if (p.x < -64 * z || p.x > this.w + 64 * z || p.y < -32 * z || p.y > this.h + 32 * z * 2) continue;
			drawFloor(ctx, p.x, p.y, z, v.cave, tx, ty);
		}
		const sp = this.toScreen(v.stairs.tx, v.stairs.ty);
		drawStairs(ctx, sp.x, sp.y, z, time, v.stairsShown);
		for (const f of v.fires) {
			const p = this.toScreen(f.x, f.y);
			ctx.save();
			ctx.globalAlpha = .5 + .5 * (1 - f.k);
			glow(ctx, p.x, p.y, f.r * 64 * z * .8, "rgba(255, 120, 30, 0.8)");
			ctx.fillStyle = `rgba(255, 210, 90, ${.6 * (1 - f.k)})`;
			ctx.beginPath();
			ctx.ellipse(p.x, p.y, f.r * 64 * .45 * z, f.r * 32 * .45 * z, 0, 0, TAU);
			ctx.fill();
			ctx.restore();
		}
		for (const r of v.rings) {
			const p = this.toScreen(r.x, r.y);
			const rx = r.r * 32 * z * 1.41;
			const ry = r.r * 16 * z * 1.41;
			ctx.save();
			ctx.strokeStyle = r.colour;
			ctx.fillStyle = r.colour;
			ctx.lineWidth = Math.max(2, 3 * z);
			ctx.globalAlpha = .9;
			ctx.beginPath();
			ctx.ellipse(p.x, p.y, rx, ry, 0, 0, TAU);
			ctx.stroke();
			ctx.globalAlpha = .18 + .3 * r.k;
			ctx.beginPath();
			ctx.ellipse(p.x, p.y, rx * r.k, ry * r.k, 0, 0, TAU);
			ctx.fill();
			ctx.restore();
		}
		if (v.tapMark && v.tapMark.age < .8) {
			const p = this.toScreen(v.tapMark.tx, v.tapMark.ty);
			const k = v.tapMark.age / .8;
			ctx.save();
			ctx.globalAlpha = 1 - k;
			ctx.strokeStyle = "#ffffff";
			ctx.lineWidth = Math.max(2, 3 * z);
			ctx.beginPath();
			ctx.ellipse(p.x, p.y, (12 + 14 * k) * z, (6 + 7 * k) * z, 0, 0, TAU);
			ctx.stroke();
			ctx.restore();
		}
		if (v.target) {
			const p = this.toScreen(v.target.x, v.target.y);
			ctx.save();
			ctx.strokeStyle = "#ff6a8a";
			ctx.lineWidth = Math.max(2, 2.5 * z);
			ctx.setLineDash([6 * z, 5 * z]);
			ctx.lineDashOffset = -time * 30;
			ctx.beginPath();
			ctx.ellipse(p.x, p.y, 20 * z, 10 * z, 0, 0, TAU);
			ctx.stroke();
			ctx.restore();
		}
		fx.drawFloor(ctx, this.view);
		const things = [];
		const hx = v.hero.x;
		const hy = v.hero.y;
		for (let ty = b.y0; ty <= b.y1; ty++) for (let tx = b.x0; tx <= b.x1; tx++) {
			if (!this.isWall(tx, ty) || !this.exposed(tx, ty)) continue;
			const p = this.toScreen(tx, ty);
			if (p.x < -64 * z || p.x > this.w + 64 * z || p.y < -32 * z || p.y > this.h + 30 * z * 2) continue;
			const ahead = tx + ty - (hx + hy);
			const across = Math.abs(tx - ty - (hx - hy));
			const front = ahead > 0 && ahead < 4 && across < 2.6;
			const low = !this.isWall(tx - 1, ty) || !this.isWall(tx, ty - 1) || !this.isWall(tx - 1, ty - 1);
			things.push({
				d: tx + ty + .7,
				draw: () => drawWall(ctx, p.x, p.y, z, v.cave, tx, ty, front && !low ? .45 : 1, low)
			});
		}
		v.doors.forEach((d, i) => {
			const p = this.toScreen(d.tx, d.ty);
			const across = this.isWall(d.tx, d.ty - 1) || this.isWall(d.tx, d.ty + 1);
			if (v.doorsOpen[i] === true) return;
			things.push({
				d: d.tx + d.ty + .5,
				draw: () => drawDoor(ctx, p.x, p.y, z, time, v.doorsOpen[i] === true, across, v.doorTries[i] ?? 0)
			});
		});
		v.chests.forEach((c, i) => {
			const p = this.toScreen(c.tx, c.ty);
			things.push({
				d: c.tx + c.ty,
				draw: () => drawChest(ctx, p.x, p.y, z * ACTOR, time + i, v.chestsOpen[i] === true)
			});
		});
		for (const c of v.critters) {
			if (!c.alive) continue;
			const p = this.toScreen(c.x, c.y);
			things.push({
				d: c.x + c.y,
				draw: () => {
					if (c.windup > 0) {
						ctx.save();
						ctx.globalAlpha = .35 + .5 * c.windup;
						ctx.strokeStyle = "#ff5a5a";
						ctx.lineWidth = Math.max(2, 2.5 * z);
						ctx.beginPath();
						ctx.ellipse(p.x, p.y, 16 * z, 8 * z, 0, 0, TAU);
						ctx.stroke();
						ctx.restore();
					}
					const lean = c.windup > 0 ? Math.sin(c.windup * Math.PI) * 4 * z * c.facing : 0;
					drawCritter(ctx, c.kind, p.x + lean, p.y + (c.down ? 6 * z : 0), z * ACTOR * (c.down ? .8 : 1), {
						time,
						facing: c.facing,
						awake: c.awake,
						hurt: c.hurt,
						moving: c.moving,
						seed: c.id,
						stunned: c.stunned,
						slowed: c.slowed,
						alpha: c.down ? .6 : 1,
						pose: this.hitPose(v, c.x, c.y, c.hurt, 8, look.reduced) ?? (c.moving && !look.reduced ? {
							dy: -Math.abs(Math.sin(time * 10 + c.id)) * 2.5 * z,
							sx: 1 + Math.sin(time * 20 + c.id) * .03,
							sy: 1 - Math.sin(time * 20 + c.id) * .03
						} : void 0)
					});
				}
			});
		}
		if (v.boss && v.boss.alive) {
			const bo = v.boss;
			const p = this.toScreen(bo.x, bo.y);
			const pose = this.hitPose(v, bo.x, bo.y, bo.hurt, 4, look.reduced);
			things.push({
				d: bo.x + bo.y,
				draw: () => drawBoss(ctx, bo.kind, p.x, p.y, z * ACTOR, {
					time,
					facing: bo.facing,
					hurt: bo.hurt,
					stunned: bo.stunned,
					phase: bo.phase,
					under: bo.under,
					moving: bo.moving,
					pose
				})
			});
		}
		{
			const p = this.toScreen(hx, hy);
			const pose = this.heroPose(v, look.reduced, time);
			things.push({
				d: hx + hy + .01,
				draw: () => drawHero(ctx, v.hero.id, p.x, p.y, z * ACTOR, {
					time,
					facing: v.hero.facing,
					moving: v.hero.moving,
					attack: v.hero.attack,
					hurt: v.hero.hurt,
					alpha: v.hero.alpha,
					pose
				})
			});
		}
		for (const s of v.shots) {
			const p = this.toScreen(s.x, s.y);
			things.push({
				d: s.x + s.y,
				draw: () => {
					const r = 6 * z;
					ctx.save();
					ctx.fillStyle = "rgba(0,0,0,0.3)";
					ctx.beginPath();
					ctx.ellipse(p.x, p.y, r, r * .5, 0, 0, TAU);
					ctx.fill();
					ctx.globalCompositeOperation = "lighter";
					glow(ctx, p.x, p.y - 16 * z, 14 * z, s.kind === "shard" ? "rgba(160, 220, 255, 0.8)" : "rgba(255, 220, 120, 0.8)");
					ctx.globalCompositeOperation = "source-over";
					ctx.fillStyle = s.kind === "shard" ? "#bfe9ff" : "#ffcf5a";
					ctx.strokeStyle = OUTLINE;
					ctx.lineWidth = Math.max(1.5, 2 * z);
					ctx.beginPath();
					ctx.arc(p.x, p.y - 16 * z, r, 0, TAU);
					ctx.fill();
					ctx.stroke();
					ctx.restore();
				}
			});
		}
		for (const bolt of v.bolts) {
			const p = this.toScreen(bolt.x, bolt.y);
			things.push({
				d: bolt.x + bolt.y,
				draw: () => {
					ctx.save();
					ctx.globalCompositeOperation = "lighter";
					const dir = bolt.tx !== void 0 && bolt.ty !== void 0 ? screenDir(0, 0, bolt.tx, bolt.ty) : {
						x: 0,
						y: 0
					};
					const ang = Math.atan2(dir.y, dir.x);
					const by = p.y - 20 * z;
					if (dir.x || dir.y) {
						const g = ctx.createLinearGradient(p.x, by, p.x - dir.x * 46 * z, by - dir.y * 46 * z);
						g.addColorStop(0, "rgba(190, 245, 255, 0.95)");
						g.addColorStop(1, "rgba(120, 200, 255, 0)");
						ctx.strokeStyle = g;
						ctx.lineCap = "round";
						ctx.lineWidth = 9 * z;
						ctx.beginPath();
						ctx.moveTo(p.x, by);
						ctx.lineTo(p.x - dir.x * 46 * z, by - dir.y * 46 * z);
						ctx.stroke();
					}
					glow(ctx, p.x, by, 22 * z, "rgba(150, 230, 255, 0.95)");
					ctx.fillStyle = "#ffffff";
					ctx.beginPath();
					ctx.ellipse(p.x, by, 10 * z, 5 * z, ang, 0, TAU);
					ctx.fill();
					sparkle(ctx, p.x, by, 9 * z, "#dffaff");
					ctx.restore();
				}
			});
		}
		things.sort((a, c) => a.d - c.d);
		for (const t of things) t.draw();
		for (const d of v.drops) {
			const p = this.toScreen(d.x, d.y);
			drawGroundItem(ctx, d.name, d.rarity, p.x, p.y, z, d.age);
		}
		const dc = this.darkCtx;
		if (dc && this.dark) {
			dc.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
			dc.globalCompositeOperation = "source-over";
			dc.clearRect(0, 0, this.w, this.h);
			dc.fillStyle = "rgba(2, 4, 14, 0.94)";
			dc.fillRect(0, 0, this.w, this.h);
			drawBackdrop(dc, this.w, this.h, v.cave, this.camX, this.camY, .5);
			dc.globalCompositeOperation = "destination-out";
			dc.translate(look.shakeX, look.shakeY);
			const seenPath = new Path2D();
			const roomPath = new Path2D();
			const hw = 32 * z;
			const hh = 16 * z;
			for (let ty = b.y0; ty <= b.y1; ty++) for (let tx = b.x0; tx <= b.x1; tx++) {
				const room = inRoom(tx, ty);
				const lit = room >= 0 && v.revealed[room];
				const seen = this.seen[ty * m.w + tx] === 1;
				if (!lit && !seen) continue;
				const p = this.toScreen(tx, ty);
				const top = this.isWall(tx, ty) ? 30 * z : 0;
				const path = lit ? roomPath : seenPath;
				path.moveTo(p.x, p.y - hh - top - 1);
				path.lineTo(p.x + hw + 1, p.y - top);
				path.lineTo(p.x + hw + 1, p.y);
				path.lineTo(p.x, p.y + hh + 1);
				path.lineTo(p.x - hw - 1, p.y);
				path.lineTo(p.x - hw - 1, p.y - top);
				path.closePath();
			}
			dc.fillStyle = "rgba(0,0,0,0.5)";
			dc.fill(seenPath);
			dc.fillStyle = "rgba(0,0,0,0.82)";
			dc.fill(roomPath);
			const hp = this.toScreen(hx, hy);
			const R = v.lanternR * 32 * z * 1.25;
			const flicker = look.reduced ? 1 : 1 + Math.sin(time * 9) * .015 + Math.sin(time * 23) * .01;
			dc.save();
			dc.translate(hp.x, hp.y - 12 * z);
			dc.scale(1, .72);
			const g = dc.createRadialGradient(0, 0, R * .25, 0, 0, R * flicker);
			g.addColorStop(0, "rgba(0,0,0,1)");
			g.addColorStop(.6, "rgba(0,0,0,0.85)");
			g.addColorStop(1, "rgba(0,0,0,0)");
			dc.fillStyle = g;
			dc.beginPath();
			dc.arc(0, 0, R * flicker, 0, TAU);
			dc.fill();
			dc.restore();
			const spot = (tx, ty, r, a) => {
				const p = this.toScreen(tx, ty);
				const rr = r * 64 * z;
				const sg = dc.createRadialGradient(p.x, p.y - 10 * z, 0, p.x, p.y - 10 * z, rr);
				sg.addColorStop(0, `rgba(0,0,0,${a})`);
				sg.addColorStop(1, "rgba(0,0,0,0)");
				dc.fillStyle = sg;
				dc.beginPath();
				dc.arc(p.x, p.y - 10 * z, rr, 0, TAU);
				dc.fill();
			};
			v.chests.forEach((c, i) => !v.chestsOpen[i] && this.seenAt(c.tx, c.ty) && spot(c.tx, c.ty, .9, .7));
			v.doors.forEach((d, i) => !v.doorsOpen[i] && this.seenAt(d.tx, d.ty) && spot(d.tx, d.ty, 1, .75));
			if (v.stairsShown) spot(v.stairs.tx, v.stairs.ty, 1.3, .85);
			ctx.restore();
			ctx.save();
			ctx.setTransform(1, 0, 0, 1, 0, 0);
			ctx.drawImage(this.dark, 0, 0);
			ctx.restore();
			ctx.save();
			ctx.translate(look.shakeX, look.shakeY);
		}
		ctx.save();
		ctx.globalCompositeOperation = "lighter";
		const hp = this.toScreen(hx, hy);
		glow(ctx, hp.x, hp.y - 14 * z, v.lanternR * 18 * z, "rgba(255, 190, 110, 0.16)");
		for (let ty = b.y0; ty <= b.y1; ty++) for (let tx = b.x0; tx <= b.x1; tx++) {
			if (!this.isWall(tx, ty) || !this.exposed(tx, ty)) continue;
			const p = this.toScreen(tx, ty);
			if (p.x < -64 * z || p.x > this.w + 64 * z || p.y < -32 * z || p.y > this.h + 30 * z * 2) continue;
			drawGlowWorms(ctx, p.x, p.y, z, v.cave, tx, ty, time);
		}
		ctx.restore();
		fx.draw(ctx, this.view, time);
		if (v.point) {
			const p = this.toScreen(v.point.tx, v.point.ty);
			const bob = look.reduced ? 0 : Math.abs(Math.sin(time * 4)) * 10 * z;
			ctx.save();
			ctx.font = `${Math.round(34 * Math.max(1, z * .8))}px system-ui, sans-serif`;
			ctx.textAlign = "center";
			ctx.textBaseline = "bottom";
			ctx.shadowColor = "rgba(0,0,0,0.6)";
			ctx.shadowBlur = 6;
			ctx.fillText("👇", p.x, p.y - 34 * z - bob);
			ctx.restore();
		}
		ctx.restore();
		if (look.hurt > 0) {
			const g = ctx.createRadialGradient(this.w / 2, this.h / 2, Math.min(this.w, this.h) * .35, this.w / 2, this.h / 2, Math.max(this.w, this.h) * .75);
			g.addColorStop(0, "rgba(255, 40, 80, 0)");
			g.addColorStop(1, `rgba(255, 40, 80, ${.45 * look.hurt})`);
			ctx.fillStyle = g;
			ctx.fillRect(0, 0, this.w, this.h);
		}
		if (look.flash > 0) {
			ctx.fillStyle = `rgba(255, 255, 240, ${.5 * look.flash})`;
			ctx.fillRect(0, 0, this.w, this.h);
		}
	}
	/**
	* A critter or boss just hit: knocked back a few pixels away from the hero, squashed, and washed white (looks only; with
	* reduced motion only a softer flash).
	*/
	hitPose(v, x, y, hurt, push, reduced) {
		if (hurt <= 0) return void 0;
		if (reduced) return {
			tint: "#ffffff",
			tintA: hurt * .5
		};
		const d = screenDir(v.hero.x, v.hero.y, x, y);
		const k = hurt * hurt;
		return {
			dx: d.x * push * k * this.z,
			dy: d.y * push * k * this.z * .6,
			sx: 1 + .16 * k,
			sy: 1 - .12 * k,
			tint: "#ffffff",
			tintA: Math.min(.9, hurt * 1.1)
		};
	}
	/** The hero's swing (a lunge and lean toward the target) and hurt (a red wash and a push back from the hit). */
	heroPose(v, reduced, time) {
		const h = v.hero;
		const look = LUNGE[h.id] ?? LUNGE.knight;
		const pose = {};
		const l = h.aim ? lungeCurve(h.attack) : 0;
		if (l > 0 && h.aim && !reduced) {
			const d = screenDir(h.x, h.y, h.aim.x, h.aim.y);
			pose.dx = d.x * look.reach * l * this.z;
			pose.dy = d.y * look.reach * l * this.z * .6;
			pose.rot = (d.x >= 0 ? 1 : -1) * look.tip * l;
			pose.sx = 1 + look.squash * l;
			pose.sy = 1 - look.squash * l;
		}
		if (h.moving && !reduced) {
			const ph = time * 12;
			pose.dy = (pose.dy ?? 0) - Math.abs(Math.sin(ph)) * 3 * this.z;
			pose.rot = (pose.rot ?? 0) + Math.sin(ph) * .05;
		}
		if (h.hurt > 0) {
			pose.tint = "#ff2a4a";
			pose.tintA = Math.min(.5, h.hurt * .55);
			if (!reduced && h.hurtFrom) {
				const d = screenDir(h.hurtFrom.x, h.hurtFrom.y, h.x, h.y);
				const k = h.hurt * h.hurt;
				pose.dx = (pose.dx ?? 0) + d.x * 6 * k * this.z + Math.sin(time * 70) * 1.5 * k * this.z;
				pose.dy = (pose.dy ?? 0) + d.y * 4 * k * this.z;
			}
		}
		return pose.tintA || pose.dx || pose.dy || pose.rot ? pose : void 0;
	}
	/** The lantern (or a found room) has shown this tile. */
	seenAt(tx, ty) {
		if (tx < 0 || ty < 0 || tx >= this.map.w || ty >= this.map.h) return false;
		return this.seen[ty * this.map.w + tx] === 1;
	}
};
//#endregion
//#region src/games/deepglow/sfx.ts
/**
* Deepglow's sounds, all made in the browser (Web Audio, no sound files), built like Falcon Flight's (../falcon/sfx.ts).
* Every sound gets a small random pitch and volume wobble so repeats never sound the same (this is only sound, so Math.random
* is fine: the run itself stays deterministic). Everything goes through one gentle limiter, at most MAX_VOICES notes sound at
* once, and rapid repeats of one sound are thinned out. Callers check the sound on/off switch first (PlayScreen's `snd`).
*/
var MAX_VOICES = 14;
/** Fewest seconds between two of the same sound. */
var GAP = {
	swing: .12,
	swingHeavy: .15,
	bolt: .12,
	hit: .05,
	hitSword: .05,
	hitIce: .05,
	hitThud: .06,
	hitBig: .08,
	notReady: .25,
	skillReady: .2,
	popSmall: .05,
	popBig: .1,
	gem: .035,
	step: .2,
	hurt: .15,
	lowHealth: 1.5,
	pebble: .2,
	room: .5,
	bossPhase: .3,
	chestOpen: .3,
	slam: .3
};
/** Sounds that matter more: they may use a few voices past the cap. */
var IMPORTANT = /* @__PURE__ */ new Set([
	"bossDown",
	"bossRoar",
	"chestRight",
	"chestWrong",
	"doorOpen",
	"lowHealth",
	"stairs",
	"faint",
	"potion"
]);
var bus = null;
var voices = 0;
var lastAt = {};
var gemRun = 0;
var lastGemAt = -9;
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
			case "swing":
				puff(b, o, .14, .12, "bandpass", 2400, 700, 0, 2, .02);
				break;
			case "swingHeavy":
				puff(b, o, .2, .15, "bandpass", 1200, 300, 0, 1.6, .03);
				break;
			case "hitSword":
				tone(b, o, 1250, .09, .07, "triangle", .7);
				tone(b, o, 2500, .06, .025, "sine", .9, .005);
				puff(b, o, .08, .1, "highpass", 2600, 1200);
				tone(b, o, 260, .08, .09, "triangle", .5);
				break;
			case "hitIce":
				tone(b, o, 1760, .12, .05, "sine", .8);
				tone(b, o, 2640, .1, .03, "sine", .85, .03);
				puff(b, o, .12, .09, "highpass", 4e3, 1800);
				break;
			case "hitThud":
				tone(b, o, 150, .16, .2, "sine", .45);
				puff(b, o, .12, .12, "lowpass", 1400, 250);
				break;
			case "hitBig":
				tone(b, o, 110, .3, .22, "sine", .4);
				puff(b, o, .22, .16, "lowpass", 3e3, 200);
				tone(b, o, 900, .08, .05, "square", .5);
				break;
			case "notReady":
				tone(b, o, 260, .12, .06, "sine", .75);
				tone(b, o, 200, .12, .05, "sine", .8, .08);
				break;
			case "skillReady":
				tone(b, o, 1175, .1, .035, "sine");
				tone(b, o, 1568, .14, .03, "sine", 1, .06);
				break;
			case "bolt":
				tone(b, o, 1400, .16, .06, "sine", .6);
				tone(b, o, 2100, .12, .03, "triangle", .7, .02);
				break;
			case "hit":
				tone(b, o, 300, .08, .1, "triangle", .5);
				puff(b, o, .07, .07, "highpass", 2e3, 900);
				break;
			case "popSmall":
				tone(b, o, 620, .1, .11, "sine", .3);
				puff(b, o, .08, .05, "highpass", 1800, 900);
				break;
			case "popBig":
				tone(b, o, 220, .25, .2, "triangle", .4);
				puff(b, o, .26, .16, "lowpass", 2200, 300);
				break;
			case "gem": {
				gemRun = now - lastGemAt < .9 ? Math.min(gemRun + 1, 12) : 0;
				lastGemAt = now;
				const f = 1046 * Math.pow(2, [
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
				][gemRun] / 12);
				tone(b, o, f, .14, .06, "sine");
				tone(b, o, f * 1.5, .1, .025, "sine", 1, .04);
				break;
			}
			case "step":
				puff(b, o, .05, .025, "lowpass", 600, 200);
				break;
			case "chestOpen":
				tone(b, o, 200, .2, .09, "triangle", 1.8);
				puff(b, o, .2, .07, "bandpass", 600, 2400, 0, 1.5);
				break;
			case "chestRight":
				tune(b, o, [
					[659, 0],
					[784, .09],
					[988, .18],
					[1319, .27],
					[1568, .36]
				], .22, .09);
				tone(b, o, 2637, .4, .025, "sine", 1, .4);
				break;
			case "chestWrong":
				tone(b, o, 392, .22, .07, "sine");
				tone(b, o, 330, .3, .07, "sine", 1, .16);
				break;
			case "doorOpen":
				puff(b, o, .7, .14, "lowpass", 300, 1200, 0, 1, .2);
				tune(b, o, [
					[523, .1],
					[784, .25],
					[1047, .4]
				], .4, .06, "sine");
				break;
			case "doorShut":
				tone(b, o, 160, .2, .08, "sine", .8);
				break;
			case "hurt":
				tone(b, o, 160, .18, .18, "sine", .5);
				puff(b, o, .14, .09, "lowpass", 1200, 250);
				break;
			case "lowHealth":
				[0, .22].forEach((t) => tone(b, o, 620, .14, .06, "triangle", 1, t));
				break;
			case "potion":
				tune(b, o, [
					[784, 0],
					[988, .07],
					[1175, .14],
					[1568, .21]
				], .18, .06, "sine");
				puff(b, o, .4, .05, "bandpass", 800, 3500, 0, 2, .1);
				break;
			case "spin":
				puff(b, o, .35, .16, "bandpass", 800, 3200, 0, 3, .05);
				break;
			case "dash":
				puff(b, o, .25, .14, "highpass", 600, 3e3, 0, 1, .02);
				tone(b, o, 300, .2, .05, "sawtooth", 2);
				break;
			case "nova":
				tone(b, o, 1800, .5, .06, "sine", .5);
				puff(b, o, .5, .12, "highpass", 3e3, 6e3, 0, 1, .01);
				break;
			case "blink":
				tone(b, o, 600, .18, .07, "sine", 3);
				tone(b, o, 1800, .18, .04, "sine", .33, .1);
				break;
			case "bash":
				tone(b, o, 120, .3, .22, "sine", .5);
				puff(b, o, .25, .14, "lowpass", 1500, 200);
				break;
			case "heal":
				tune(b, o, [
					[1319, 0],
					[1568, .06],
					[2093, .12]
				], .18, .05, "sine");
				break;
			case "bossRoar":
				tone(b, o, 90, 1, .16, "sawtooth", .7);
				tone(b, o, 135, .9, .08, "triangle", .6, .05);
				puff(b, o, 1, .14, "lowpass", 900, 150, 0, 1, .2);
				break;
			case "bossPhase":
				tone(b, o, 300, .25, .1, "sawtooth", 1.8);
				puff(b, o, .3, .1, "lowpass", 1200, 200);
				break;
			case "slam":
				tone(b, o, 70, .5, .26, "sine", .5);
				puff(b, o, .5, .2, "lowpass", 1800, 120);
				break;
			case "pebble":
				tone(b, o, 900, .08, .04, "triangle", .7);
				break;
			case "bossDown":
				tone(b, o, 110, .6, .24, "sine", .35);
				puff(b, o, 1, .22, "lowpass", 1800, 100, .05);
				tune(b, o, [
					[523, .6],
					[659, .75],
					[784, .9],
					[1047, 1.05]
				], .35, .1);
				break;
			case "stairs":
				tune(b, o, [
					[523, 0],
					[659, .1],
					[784, .2],
					[1047, .3],
					[1319, .45]
				], .3, .09);
				break;
			case "room":
				tone(b, o, 880, .6, .03, "sine", 1.5);
				tone(b, o, 1320, .5, .02, "sine", 1.5, .1);
				break;
			case "faint": tune(b, o, [
				[523, 0],
				[440, .2],
				[392, .4],
				[330, .6]
			], .35, .07, "sine");
		}
	} catch {}
}
//#endregion
//#region src/games/deepglow/words.ts
/**
* Every fixed line Deepglow shows and Bella can say (docs/DEEPGLOW-PLAN.md section 5.7): Pip the glow-worm's guide and tips, How
* to play (its numbers read from shared/deepglow config, camp and heroes), banners, hero and skill words, cave lines and the
* results. The screens use these words, and voiceLines.ts builds the clip list from the same functions, so text and clips can't
* drift. Maths questions and changing numbers are never read aloud.
*/
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/deepglow/";
var pct$1 = (x) => `${Math.round(x * 100)} percent`;
/** Pip's lines in the guided first go (floor 1) and the first-time tips. */
var PIP = {
	hello: "Hi, I’m Pip! Tap the ground to walk there.",
	helloKeys: "Hi, I’m Pip! Click the ground to walk there, or use the arrow keys.",
	fight: "Tap a critter to fight it. Your hero keeps hitting until it pops!",
	chest: "Tap the chest for treasure!",
	paused: "The game is paused. Take your time.",
	health: "Low health! Tap the potion.",
	healthNoPotion: "Low health! Step back from the critters for a moment.",
	stairs: "Walk onto the glowing stairs to go deeper.",
	door: "A rune door! Tap it. A right answer opens it.",
	boss: "A boss! Step out of the glowing rings.",
	skills: "Tap a skill button for a big move. Then it needs a moment to cool down.",
	potion: "You have a potion. Tap it when your health is low.",
	pick: "Pick any hero. You can swap at camp.",
	camp: "You’re ready. Tap Go down!",
	campShop: "Spend gems at the Smith. Each upgrade has one quick question.",
	loot: "New treasure! Tap it in your bag to put it on.",
	gentle: "Gentle mode makes the critters slower and softer. Gold needs normal mode.",
	skipped: "Guide skipped. You can replay it from How to play.",
	dark: "Your lantern lights the way. Rooms glow once you find them."
};
/** Short lines said in a run. */
var SHORT = {
	chestGems: "Not quite. Here are some gems.",
	doorOpen: "The door is open!",
	doorWrong: "Not quite. Try another one!",
	doorCrack: "Pip found a crack. The door is open!",
	bossHit: "Weak spot! Huge hit!",
	bossMiss: "No problem. Keep going!",
	bossBeaten: "You beat the boss!",
	stairsOpen: "The stairs are glowing!",
	clear: "Floor cleared!",
	fainted: "Pip pulls you out…",
	potion: "Glug glug!",
	potionFound: "A potion!",
	room: "A new room!"
};
/** Words that flash up over the hero in a fight (shown only, never spoken, so they need no voice clips). */
var COMBAT = {
	notReady: "Not ready yet",
	/** A skill pressed with nothing for it to do. */
	noneNear: {
		dash: "Nothing awake to dash at!",
		bash: "Get closer to a critter!",
		blink: "Nothing to hop away from!"
	},
	full: "Hearts are full!",
	stunned: "Stunned!",
	slowed: "Frozen!"
};
var MEDAL_LINE = {
	gold: "Gold medal!",
	silver: "Silver medal!",
	bronze: "Bronze medal!"
};
var RESULT_LINES = {
	newGold: "A new gold medal!",
	newBest: "A new best!",
	newFloor: "A new floor is open!",
	tomorrow: "Well done! The next floor opens tomorrow. One new floor opens each day.",
	fainted: "Pip pulled you out, but you kept every gem. Try again!",
	notChecked: "That run couldn’t be checked, so it wasn’t saved.",
	loot: "You found treasure! Put it on at camp."
};
var CAVE_LINE = {
	1: "Mossglow Caves: soft green moss and sleepy slimes.",
	2: "Crystal Deep: blue crystals and icy halls.",
	3: "Ember Depths: warm rock and glowing lava."
};
/**
* The deeper floors (stage 4: after floor 12, floor k's course one tier harder). Shown on the map, not read aloud yet: these
* lines have no clips (voiceLines.ts leaves them out until they are recorded).
*/
var DEEPER_WORDS = {
	title: "Deeper",
	line: "The same caves, one step harder: tougher Gloomlings, better treasure. One new deeper floor opens each day.",
	caveName: {
		1: "Deeper Mossglow",
		2: "Deeper Crystal",
		3: "Deeper Embers"
	},
	cave: {
		1: "Deeper Mossglow: the slimes have grown big and grumpy.",
		2: "Deeper Crystal: sharper crystals and colder halls.",
		3: "Deeper Embers: the lava runs hotter."
	},
	howTo: "After floor 12, a deeper version of every floor opens, one a day: the same rooms with tougher, more Gloomlings, better treasure and more gems. The bosses come back stronger.",
	/** The map's deeper row before floor 12 is cleared. */
	locked: "Beat the Ember Golem on floor 12 to open the deeper floors.",
	/** Results, the first time floor 12 is cleared. */
	unlocked: "The deeper floors are open! Tougher Gloomlings, better treasure."
};
/** Each hero's card words. */
var HERO_WORDS = {
	knight: {
		name: HEROES.knight.name,
		what: "Sword, close up. Quick hits.",
		icon: "🗡️"
	},
	mage: {
		name: HEROES.mage.name,
		what: "Ice bolts from far away. Fewer hearts.",
		icon: "❄️"
	},
	guardian: {
		name: HEROES.guardian.name,
		what: "Hammer and shield. The most hearts.",
		icon: "🛡️"
	}
};
/** Each skill's words (`short`: the one word on its round button). */
var SKILL_WORDS = {
	spin: {
		name: "Spin",
		short: "Spin",
		icon: "🌀",
		what: "Spin round and hit every critter close by."
	},
	dash: {
		name: "Dash",
		short: "Dash",
		icon: "💨",
		what: "Jump at the nearest critter and hit it hard."
	},
	nova: {
		name: "Frost Nova",
		short: "Nova",
		icon: "❄️",
		what: "Freeze everything round you: it is hit and slowed down."
	},
	blink: {
		name: "Blink",
		short: "Blink",
		icon: "✨",
		what: "Hop away from the nearest critter."
	},
	bash: {
		name: "Shield Bash",
		short: "Bash",
		icon: "🛡️",
		what: "A big hit that stuns the nearest critter."
	},
	heal: {
		name: "Glow Heal",
		short: "Heal",
		icon: "💚",
		what: "Get some hearts back."
	}
};
/** How to play, one block per heading. Every number comes from the game's settings. */
function howToPlay() {
	const up = (id) => UPGRADES.find((u) => u.id === id);
	return [
		{
			id: "walk",
			title: "Walk",
			text: "Tap or click the ground and your hero walks there, finding the way round walls. On a keyboard, the arrow keys or W, A, S, D take one step."
		},
		{
			id: "fight",
			title: "Fight",
			text: "Tap a Gloomling to fight it. Your hero walks close and keeps hitting until it pops. Popped critters drop gems that fly to you."
		},
		{
			id: "skills",
			title: "Skills",
			text: "Each hero has two skill buttons (keys 1 and 2). A skill is a big move, then it cools down: the ring fills up again. The potion button (key Q) gives back hearts."
		},
		{
			id: "health",
			title: "Health",
			text: `Critter hits take hearts. A potion gives back ${pct$1(POTION_HEAL)} of your hearts. You can carry 3. If your hearts run out, Pip pulls you out. You keep every gem.`
		},
		{
			id: "chests",
			title: "Treasure chests",
			text: `Tap a chest. The game stops and asks one maths question. A right answer gives treasure. A wrong answer shows the right one and gives 5 gems.`
		},
		{
			id: "doors",
			title: "Rune doors",
			text: `A glowing door opens with a right answer. A wrong one shows the answer and asks another. After 3 tries Pip finds a crack and it opens anyway.`
		},
		{
			id: "bosses",
			title: "Bosses",
			text: `Floors 4, 8 and 12 have a boss. Step out of the glowing rings before they land. At each line on its health bar it stops for a question: a right answer is a huge hit (${pct$1(BOSS_STUN_HIT)} of its health).`
		},
		{
			id: "heroes",
			title: "Heroes",
			text: `${HERO_WORDS.knight.name}: ${HERO_WORDS.knight.what} ${HERO_WORDS.mage.name}: ${HERO_WORDS.mage.what} ${HERO_WORDS.guardian.name}: ${HERO_WORDS.guardian.what} Swap any time at camp.`
		},
		{
			id: "loot",
			title: "Treasure",
			text: `A weapon adds attack, armour adds hearts, and a charm adds speed or luck (more gems). Common items are plain, magic ones have a star, rare ones two stars and epic ones a crown. Your bag holds 20. Salvage what you don’t need for gems.`
		},
		{
			id: "smith",
			title: "The Smith",
			text: `At camp the Smith sells ${UPGRADES.map((u) => u.name).join(", ")}. Each buy asks one quick question first. Lantern makes your light bigger (${up("lantern")?.max ?? 3} levels).`
		},
		{
			id: "medals",
			title: "Medals",
			text: `Reach the stairs for bronze. Pop ${pct$1(SILVER_RATE)} of the critters for silver. Pop ${pct$1(GOLD_RATE)} with at least ${pct$1(GOLD_HEALTH)} of your hearts left for gold. Gold needs normal mode.`
		},
		{
			id: "gentle",
			title: "Gentle mode",
			text: `Critters hit ${pct$1(GENTLE_DAMAGE)} as hard and move at ${pct$1(GENTLE_SPEED)} speed. Clearing a floor still opens the next one.`
		},
		{
			id: "floors",
			title: `${FLOORS.length} floors`,
			text: `Three caves of four floors. On your first floor the slimes can’t hurt you for 20 seconds. One new floor opens each day, and replays are always free. You get 10 runs a day.`
		}
	];
}
/**
* Every next-step line (shared/deepglow/collection.ts nextStep) that never changes: the floor to go down to, the gold hints and
* the last line. "Equip your new …" and "Buy … for N gems" carry names and numbers that change, so they are shown, not read.
*/
function nextStepLines() {
	const gold = FLOORS.flatMap((f) => [`Gold on ${f.name} needs 85% of the Gloomlings popped (not in Gentle mode).`, `Gold on ${f.name} needs half your health left (not in Gentle mode).`]);
	const deeperGold = DEEPER.flatMap((f) => [`Gold on Deeper ${f.base} needs 85% of the Gloomlings popped (not in Gentle mode).`, `Gold on Deeper ${f.base} needs half your health left (not in Gentle mode).`]);
	return [
		...FLOORS.map((f) => `Go down to floor ${f.n}: ${f.name}`),
		"A new floor opens tomorrow. Play again for more gems!",
		...gold,
		...gold.map((g) => `A new floor opens tomorrow. ${g}`),
		"Gold on every floor! You beat the Ember Golem.",
		...DEEPER.map((f) => goDownLine(f)),
		...deeperGold,
		...deeperGold.map((g) => `A new floor opens tomorrow. ${g}`),
		"Gold on every deeper floor too! You are a true Deep Delver."
	];
}
//#endregion
//#region src/games/deepglow/PlayScreen.tsx
/**
* A floor (docs/DEEPGLOW-PLAN.md sections 1 and 6): the cave fills the whole window on a canvas, the camera follows the hero,
* and the HUD floats on top (hearts, gems, the two skill buttons with cooldown rings, the potion, pause, the boss's bar). Tap
* or click to walk, fight and open; keys 1 and 2 skills, Q potion, P or Esc pause, arrows or W, A, S, D one tile.
*
* The rules step 30 times a second whatever the screen does (real time is added up and spent in 1/30 s steps). Each command
* (a tap's tile, a skill, the potion) is recorded with the step it was given on, and the list goes to the server on finish,
* which replays it with its own marks (shared/deepglow/engine.ts replayRun). No step is played before the first command, while
* paused, or while a chest, door or boss question is open (the rules wait in `s.pending`), so a slow thinker is never hurt.
*/
var STEP_MS = 1e3 / 30;
var MAX_STEPS_A_FRAME = 4;
var S = (seconds) => Math.round(seconds * 30);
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
/** The key's screen direction (arrows and W, A, S, D), or null. */
function keyDirection(e) {
	const k = e.key.toLowerCase();
	if (k === "arrowleft" || k === "a") return "left";
	if (k === "arrowright" || k === "d") return "right";
	if (k === "arrowup" || k === "w") return "up";
	if (k === "arrowdown" || k === "s") return "down";
	return null;
}
/**
* One step in a screen direction from (tx, ty): up the screen is north-west and north-east together (tx − 1, ty − 1), and so on.
* If that tile is blocked, the two tiles beside it are tried. Null: nowhere to go.
*/
function stepTile(dir, tx, ty, ok) {
	const d = {
		up: [-1, -1],
		down: [1, 1],
		left: [-1, 1],
		right: [1, -1]
	}[dir];
	const tries = [
		[d[0], d[1]],
		[d[0], 0],
		[0, d[1]]
	];
	for (const [dx, dy] of tries) if (ok(tx + dx, ty + dy)) return {
		tx: tx + dx,
		ty: ty + dy
	};
	return null;
}
/** The commands a floor sends: each with the step it was given on, at most one a step, rising (engine.ts encodeInputs). */
var Commands = class {
	list = [];
	queue = [];
	/** Adds a command for the next step. A newer tap replaces a tap still waiting. */
	push(cmd) {
		if (cmd < 5001) this.queue = this.queue.filter((c) => c >= SKILL_1);
		if (this.queue.length < 4) this.queue.push(cmd);
	}
	/** The command for this step (0: none), recorded with the step. */
	take(step) {
		const cmd = this.queue.shift() ?? 0;
		if (cmd) this.list.push([step, cmd]);
		return cmd;
	}
	get waiting() {
		return this.queue.length > 0;
	}
	clear() {
		this.queue = [];
	}
};
/** Each hero's hit: the spark colour and the sound (a sword clink, a frost crack, a shield thump). */
var HIT_STYLE = {
	knight: {
		spark: "#dff0ff",
		sound: "hitSword"
	},
	mage: {
		spark: "#9fe8ff",
		sound: "hitIce"
	},
	guardian: {
		spark: "#ffc46a",
		sound: "hitThud"
	}
};
/** Each skill's colour (its effects and its name over the hero). */
var SKILL_COLOUR = {
	spin: "#9fd0ff",
	dash: "#ffe07a",
	nova: "#9fe8ff",
	blink: "#d4b8ff",
	bash: "#ffb44a",
	heal: "#7dffa8"
};
var RING_COLOUR = {
	spore: "#c77bff",
	bonk: "#ff7a4a",
	slam: "#ff5a3a",
	bite: "#ff6a8a",
	burrow: "#6ab0ff",
	shards: "#8fd8ff",
	rocks: "#ffa040",
	summon: "#9fffb0"
};
function PlayScreen({ backend, start, guide = false, talk = () => void 0, onGuideDone, seen, markSeen, onFinished, onLeave }) {
	const def = floorById(String(start.floor)) ?? FLOORS[0];
	const course = (0, import_react.useMemo)(() => buildCourse(def, start.gentle), [def, start.gentle]);
	const { soundOn } = useSound();
	const soundRef = (0, import_react.useRef)(soundOn);
	soundRef.current = soundOn;
	const stageRef = (0, import_react.useRef)(null);
	const canvasRef = (0, import_react.useRef)(null);
	const G = (0, import_react.useRef)(null);
	if (G.current === null) {
		const state = newRun(course, start.loadout, {
			seed: start.seed,
			firstRun: start.firstRun,
			maths: start.maths
		});
		G.current = {
			state,
			cmds: new Commands(),
			paused: null,
			started: false,
			time: 0,
			shake: 0,
			hurt: 0,
			flash: 0,
			heroAttack: 0,
			lastAttackAt: 0,
			lastBolts: 0,
			aim: null,
			hurtFrom: null,
			hitStop: 0,
			bigStep: false,
			stepHits: [],
			face: 1,
			prev: {
				x: state.x,
				y: state.y,
				critters: state.critters.map((k) => ({
					x: k.x,
					y: k.y
				})),
				bx: state.boss?.x ?? 0,
				by: state.boss?.y ?? 0
			},
			moving: 0,
			tapMark: null,
			drops: [],
			end: null,
			finishing: false,
			reply: void 0,
			replied: false,
			guideStep: guide ? "hello" : "done",
			lowHealth: false,
			lastHint: -99,
			keyDir: null,
			keyAt: 0,
			finger: {
				down: false,
				tx: -1,
				ty: -1,
				at: 0
			}
		};
	}
	const g = G.current;
	const heroDef = HEROES[g.state.hero];
	const [hud, setHud] = (0, import_react.useState)({
		hp: g.state.hp,
		maxHp: g.state.maxHp,
		gems: 0,
		potions: g.state.potions,
		ready: [1, 1],
		left: [0, 0],
		boss: null,
		low: false,
		waiting: true
	});
	const [question, setQuestion] = (0, import_react.useState)(null);
	const [menu, setMenu] = (0, import_react.useState)(null);
	const [bubble, setBubble] = (0, import_react.useState)(null);
	const [tip, setTip] = (0, import_react.useState)(null);
	const [banner, setBanner] = (0, import_react.useState)(null);
	const [loot, setLoot] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(null);
	const [savingWhy, setSavingWhy] = (0, import_react.useState)("");
	const [announce, setAnnounce] = (0, import_react.useState)("");
	const [guiding, setGuiding] = (0, import_react.useState)(guide);
	const guidingRef = (0, import_react.useRef)(guide);
	const talkRef = (0, import_react.useRef)(talk);
	talkRef.current = talk;
	const timers = (0, import_react.useRef)({});
	const later = (name, ms, fn) => {
		clearTimeout(timers.current[name]);
		timers.current[name] = setTimeout(fn, ms);
	};
	const touchy = (0, import_react.useMemo)(() => typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches, []);
	const onFinishedRef = (0, import_react.useRef)(onFinished);
	onFinishedRef.current = onFinished;
	const sendRef = (0, import_react.useRef)(null);
	const resolveRef = (0, import_react.useRef)(() => void 0);
	const finishRef = (0, import_react.useRef)(() => void 0);
	/** A skill button or key: used, or a "not ready" nudge (set by the loop, which has the effects and sounds). */
	const skillRef = (0, import_react.useRef)(() => void 0);
	const skillBtns = (0, import_react.useRef)([null, null]);
	const healthRef = (0, import_react.useRef)(null);
	const hudRef = (0, import_react.useRef)({ ready: [1, 1] });
	/** Restarts a one-shot CSS animation class on an element (a button pulse or shake, the health bar shake). */
	const replay = (el, cls) => {
		if (!el) return;
		el.classList.remove(cls);
		el.offsetWidth;
		el.classList.add(cls);
	};
	const say = (text, ms = 5e3) => {
		talkRef.current(text);
		setBubble(text);
		setAnnounce(text);
		if (ms) later("bubble", ms, () => setBubble(null));
		else clearTimeout(timers.current.bubble);
	};
	const tipsShown = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const showTip = (kind, text) => {
		if (tipsShown.current.has(kind) || seen?.(kind) || guidingRef.current) return;
		tipsShown.current.add(kind);
		markSeen?.([kind]);
		talkRef.current(text);
		setTip(text);
		later("tip", 7e3, () => setTip(null));
	};
	const showBanner = (text, kind, sub, ms = 1700, rarity) => {
		setBanner({
			text,
			sub,
			kind,
			key: Date.now(),
			rarity
		});
		later("banner", ms, () => setBanner(null));
	};
	const skipGuide = () => {
		guidingRef.current = false;
		setGuiding(false);
		g.guideStep = "done";
		say(PIP.skipped, 3500);
		onGuideDone?.(true);
	};
	(0, import_react.useEffect)(() => {
		const down = (e) => {
			const t = e.target;
			if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
			if (g.paused === "question" || g.paused === "end") return;
			const k = e.key.toLowerCase();
			if (k === "p" || k === "escape") {
				e.preventDefault();
				if (g.paused === "menu" || g.paused === "leave") {
					g.paused = null;
					setMenu(null);
				} else if (g.paused === null && g.end === null) {
					g.paused = "menu";
					setMenu("menu");
				}
				return;
			}
			if (g.paused) return;
			if (k === "1" || k === "2") {
				e.preventDefault();
				if (!e.repeat) skillRef.current(k === "1" ? 0 : 1);
				return;
			}
			if (k === "q") {
				e.preventDefault();
				g.cmds.push(POTION);
				return;
			}
			const dir = keyDirection(e);
			if (!dir) return;
			if (t && /^(BUTTON|A)$/.test(t.tagName)) t.blur();
			e.preventDefault();
			g.keyDir = dir;
			if (!e.repeat) g.keyAt = 0;
		};
		const up = (e) => {
			const dir = keyDirection(e);
			if (dir && g.keyDir === dir) g.keyDir = null;
		};
		const blur = () => {
			g.keyDir = null;
			g.finger.down = false;
		};
		const hide = () => {
			if (document.hidden && g.paused === null && g.end === null) {
				g.paused = "menu";
				g.keyDir = null;
				setMenu("menu");
			}
		};
		window.addEventListener("keydown", down);
		window.addEventListener("keyup", up);
		window.addEventListener("blur", blur);
		document.addEventListener("visibilitychange", hide);
		return () => {
			window.removeEventListener("keydown", down);
			window.removeEventListener("keyup", up);
			window.removeEventListener("blur", blur);
			document.removeEventListener("visibilitychange", hide);
		};
	}, []);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		const stage = stageRef.current;
		const c2d = canvas?.getContext("2d");
		if (!canvas || !stage || !c2d) return;
		const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
		const scene = new Scene(course.map);
		const fx = new Fx(reduced);
		const cave = [
			"mossglow",
			"crystal",
			"ember"
		][def.cave - 1];
		preload([
			`back/play-${cave}`,
			`heroes/${g.state.hero}`,
			`tiles/${cave}-floor`,
			`tiles/${cave}-wall`,
			"props/chest",
			"props/chest-open",
			"props/door",
			"props/stairs",
			...def.critters.map((c) => `critters/${c.kind}`),
			...def.boss ? [`bosses/${def.boss}`] : []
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
		scene.follow(g.state.x, g.state.y, 0, true);
		if (guide) say(touchy ? PIP.hello : PIP.helloKeys, 0);
		else showBanner(def.name, "plain", def.news, 2600);
		const snd = (name, vol = 1, pitch = 1) => {
			if (soundRef.current) sfx(name, {
				vol,
				pitch
			});
		};
		const shake = (amount) => {
			if (!reduced) g.shake = Math.max(g.shake, amount);
		};
		const world = (x, y) => {
			const p = scene.toScreen(x, y);
			return {
				x: (p.x - scene.w / 2) / scene.z + scene.camX,
				y: (p.y - scene.h / 2) / scene.z + scene.camY
			};
		};
		const viewNow = () => buildView(course, g, 1, scene);
		const tapAt = (px, py) => {
			const hit = scene.hit(viewNow(), px, py);
			if (hit.tx < 0 || hit.ty < 0 || hit.tx >= course.map.w || hit.ty >= course.map.h) return;
			g.cmds.push(makeTap(hit.tx, hit.ty));
			g.tapMark = {
				tx: hit.tx,
				ty: hit.ty,
				age: 0
			};
			g.finger.tx = hit.tx;
			g.finger.ty = hit.ty;
			g.finger.at = g.time;
			return hit;
		};
		const rel = (e) => {
			const r = stage.getBoundingClientRect();
			return {
				x: e.clientX - r.left,
				y: e.clientY - r.top
			};
		};
		const onDown = (e) => {
			if (e.target?.closest("[data-dgplay]") || g.paused) return;
			stage.setPointerCapture?.(e.pointerId);
			const p = rel(e);
			const hit = tapAt(p.x, p.y);
			g.finger.down = hit?.kind === "tile";
			e.preventDefault();
		};
		const onMove = (e) => {
			if (!g.finger.down || g.paused || g.time - g.finger.at < .2) return;
			const p = rel(e);
			const t = scene.toTile(p.x, p.y);
			if (t.tx === g.finger.tx && t.ty === g.finger.ty) return;
			tapAt(p.x, p.y);
		};
		const onUp = () => {
			g.finger.down = false;
		};
		stage.addEventListener("pointerdown", onDown);
		stage.addEventListener("pointermove", onMove);
		stage.addEventListener("pointerup", onUp);
		stage.addEventListener("pointercancel", onUp);
		stage.addEventListener("lostpointercapture", onUp);
		const onEvent = (ev) => {
			const s = g.state;
			const w = world(ev.x, ev.y);
			switch (ev.kind) {
				case "hit": {
					if (ev.text === "up") {
						fx.text(w.x, w.y - 40, "Up again!", "#fff3c0");
						snd("hit", .6, .7);
						break;
					}
					if (ev.text === "weak spot") {
						fx.damage(w.x, w.y - 80, ev.amount ?? 0, "pop");
						fx.firework(w.x, w.y - 50, "#ffd23a");
						shake(.4);
						if (!reduced) g.flash = .6;
						snd("bash");
						break;
					}
					const boss = ev.id === -1;
					const big = g.bigStep;
					const style = HIT_STYLE[s.hero] ?? HIT_STYLE.knight;
					const hy = w.y - (boss ? 60 : 24);
					fx.hit(w.x, hy, style.spark);
					fx.star(w.x, hy, big ? style.spark : "#ffffff", big ? 30 : boss ? 22 : 16);
					if (big) fx.burst(w.x, hy, style.spark, 12, 160, 3);
					if (s.hero === "mage") fx.burst(w.x, hy, "#bff4ff", 6, 90, 2.4);
					if ((ev.amount ?? 0) > 0) fx.damage(w.x, w.y - (boss ? 100 : 58), ev.amount ?? 0, big ? "big" : "hit");
					snd(big ? "hitBig" : style.sound, boss ? 1.1 : .9, boss ? .8 : 1);
					g.hitStop = Math.max(g.hitStop, big ? .08 : s.hero === "mage" ? .025 : .05);
					if (s.hero === "guardian") fx.ring(w.x, w.y, style.spark, 36, true);
					if (s.hero === "guardian" || big) shake(big ? .12 : .05);
					break;
				}
				case "pop": {
					const kind = ev.text ?? "slime";
					fx.pop(w.x, w.y, critterColour(kind), kind === "crab" || kind === "bones");
					snd(kind === "crab" || kind === "bones" ? "popBig" : "popSmall");
					if (g.guideStep === "fight") {
						g.guideStep = "chest";
						say("Pop! The gems fly to you.", 3500);
					}
					break;
				}
				case "gem":
					fx.gemBurst(w.x, w.y, ev.amount ?? 1);
					if ((ev.amount ?? 0) >= 5) fx.text(w.x, w.y - 56, `+${ev.amount}`, "#8affe0");
					break;
				case "hurt":
					g.hurt = 1;
					g.hurtFrom = {
						x: ev.x,
						y: ev.y
					};
					if (!reduced) replay(healthRef.current, "dg-health--hit");
					fx.damage(world(s.x, s.y).x, world(s.x, s.y).y - 70, Math.max(1, Math.round(ev.amount ?? 0)), "hurt");
					shake(ev.text === "slam" || ev.text === "bonk" || ev.text === "rocks" ? .35 : .15);
					snd("hurt");
					break;
				case "potion":
					if (ev.text === "found") {
						fx.text(w.x, w.y - 50, SHORT.potionFound, "#ff9ab8", true);
						snd("potion", .7, 1.3);
					} else {
						if ((ev.amount ?? 0) > 0) fx.damage(w.x, w.y - 70, Math.round(ev.amount ?? 0), "heal");
						fx.burst(w.x, w.y - 30, "#7dffa8", 14, 100, 3);
						snd(ev.text === "heal" ? "heal" : "potion");
						if (ev.text === "drink") talkRef.current(SHORT.potion);
					}
					break;
				case "skill":
					if (ev.id === -1) {
						fx.ring(w.x, w.y, "#9fffb0", 80, true);
						snd("bossPhase", .8, 1.3);
						break;
					}
					skillFx(ev);
					break;
				case "question":
					openQuestion();
					break;
				case "chest":
					if (ev.text === "locked") say("Beat the boss first, then this chest opens!", 3500);
					else {
						fx.burst(w.x, w.y - 20, "#ffd23a", 16, 120, 3);
						snd("chestOpen");
					}
					break;
				case "loot": {
					const item = s.loot[s.loot.length - 1];
					if (!item) break;
					const rarity = item.rarity;
					g.drops.push({
						x: ev.x,
						y: ev.y,
						name: item.name,
						rarity,
						age: 0
					});
					fx.firework(w.x, w.y - 30, rarity === "epic" ? "#c77bff" : rarity === "rare" ? "#ffd23a" : rarity === "magic" ? "#5ab0ff" : "#ffffff");
					setLoot({
						name: item.name,
						rarity,
						slot: item.slot,
						tier: item.tier,
						key: Date.now()
					});
					later("loot", 3800, () => setLoot(null));
					setAnnounce(`You found ${item.name}, ${rarityLabel(rarity)}.`);
					snd("chestRight");
					break;
				}
				case "door":
					fx.burst(w.x, w.y - 30, "#b8a0ff", 20, 140, 3);
					fx.ring(w.x, w.y, "#b8a0ff", 60, true);
					showBanner(ev.text === "crack" ? SHORT.doorCrack : SHORT.doorOpen, "good", void 0, 1600);
					talkRef.current(ev.text === "crack" ? SHORT.doorCrack : SHORT.doorOpen);
					snd("doorOpen");
					break;
				case "boss-in":
					showBanner(ev.text ?? "Boss", "boss", "Boss!", 2800);
					talkRef.current(ev.text ?? "");
					later("bosstip", 2900, () => guidingRef.current ? void 0 : showTip("boss", PIP.boss));
					shake(.3);
					snd("bossRoar");
					break;
				case "boss-phase":
					fx.ring(w.x, w.y, "#ffd23a", 90, false);
					if (ev.text === "right") showBanner(SHORT.bossHit, "good", void 0, 1600);
					else showBanner(SHORT.bossMiss, "plain", void 0, 1400);
					talkRef.current(ev.text === "right" ? SHORT.bossHit : SHORT.bossMiss);
					snd("bossPhase");
					break;
				case "boss-down":
					fx.firework(w.x, w.y - 50, "#ffd23a");
					fx.firework(w.x - 60, w.y - 80, "#7be0ff");
					fx.firework(w.x + 60, w.y - 30, "#ff8fd0");
					shake(.6);
					showBanner(SHORT.bossBeaten, "boss", SHORT.stairsOpen, 2400);
					talkRef.current(SHORT.bossBeaten);
					snd("bossDown");
					break;
				case "room":
					fx.ring(w.x, w.y, "#bffff0", 70, true);
					snd("room", .8);
					break;
				case "clear":
					if (g.end === null) {
						g.end = 0;
						showBanner(SHORT.clear, "good", void 0, 2400);
						talkRef.current(SHORT.clear);
						fx.confetti(w.x, w.y, [
							"#ffd23a",
							"#4af0c8",
							"#7be0ff",
							"#ff8fd0",
							"#9bf06a"
						]);
						snd("stairs");
						if (soundRef.current) playSound("win");
					}
					break;
				case "faint":
					if (g.end === null) {
						g.end = 0;
						showBanner(SHORT.fainted, "plain", void 0, 2e3);
						talkRef.current(SHORT.fainted);
						fx.burst(w.x, w.y - 20, "#4af0c8", 30, 90, 4);
						snd("faint");
					}
					break;
				case "shot":
					snd("pebble", .6);
					break;
				case "step": if (Math.floor(g.time * 6) % 2 === 0) fx.dust(w.x, w.y);
			}
		};
		/** A skill went off: its name over the hero, its own big effect and sound, and the button pulses. */
		const skillFx = (ev) => {
			const s = g.state;
			const kind = ev.text ?? "spin";
			const words = SKILL_WORDS[kind];
			const colour = SKILL_COLOUR[kind] ?? "#ffe07a";
			const k = ev.id === 1 ? 1 : 0;
			const h = world(s.x, s.y);
			const reach = heroDef.skills[k].reach;
			fx.callout(h.x, h.y - 112, `${words?.name ?? kind}!`, colour);
			setAnnounce(words?.name ?? kind);
			replay(skillBtns.current[k], "dg-skill--used");
			const first = g.stepHits[0];
			const foe = first ? (first.id !== void 0 ? spotOf(first.id) : null) ?? {
				x: first.x,
				y: first.y
			} : null;
			const foeStanding = first?.id !== void 0 && (first.id === -1 ? !!s.boss?.alive : !critterGone(s.critters[first.id]));
			if (kind === "spin") {
				fx.slash(h.x, h.y - 18, 0, colour, "spin", reach * 45);
				fx.slash(h.x, h.y - 18, Math.PI, "#ffffff", "spin", reach * 34);
				fx.swirl(h.x, h.y, colour, reach * 45);
				shake(.12);
			} else if (kind === "dash") {
				const from = world(g.prev.x, g.prev.y);
				fx.streak(from.x, from.y - 24, h.x, h.y - 24, colour);
				fx.puff(from.x, from.y - 6, "rgba(255,255,255,0.7)", 4);
				if (foe) fx.slash(h.x, h.y - 24, angleTo(s.x, s.y, foe.x, foe.y), colour, "arc", 42);
				g.aim = foe;
				g.heroAttack = 1;
				shake(.18);
			} else if (kind === "nova") {
				fx.slash(h.x, h.y - 4, 0, colour, "spin", reach * 45);
				fx.ring(h.x, h.y, colour, reach * 45, true);
				fx.ring(h.x, h.y, "#ffffff", reach * 34, true);
				fx.burst(h.x, h.y - 20, colour, 28, 260, 3.5);
				fx.burst(h.x, h.y - 20, "#ffffff", 10, 160, 2.5);
				g.heroAttack = 1;
				g.aim = null;
				if (!reduced) g.flash = Math.max(g.flash, .25);
				shake(.12);
			} else if (kind === "blink") {
				const from = world(g.prev.x, g.prev.y);
				fx.puff(from.x, from.y - 14, colour, 6);
				fx.burst(from.x, from.y - 24, colour, 14, 120, 3);
				fx.streak(from.x, from.y - 24, h.x, h.y - 24, colour);
				fx.burst(h.x, h.y - 24, "#ffffff", 12, 140, 2.6);
				fx.ring(h.x, h.y, colour, 40, true);
			} else if (kind === "bash") {
				if (foe) {
					const f = world(foe.x, foe.y);
					fx.slash(h.x, h.y - 20, angleTo(s.x, s.y, foe.x, foe.y), colour, "thrust", 46);
					fx.ring(f.x, f.y, colour, 50, true);
					if (foeStanding && first?.id !== -1) fx.text(f.x, f.y - 76, COMBAT.stunned, "#ffe46a", true);
				}
				g.aim = foe;
				g.heroAttack = 1;
				shake(.22);
			} else if (kind === "heal") {
				fx.ring(h.x, h.y, colour, 60, true);
				fx.ring(h.x, h.y - 40, colour, 50, false);
				fx.burst(h.x, h.y - 40, colour, 18, 90, 3.5);
				for (let i = 0; i < 3; i++) fx.puff(h.x + (i - 1) * 14, h.y - 30, "rgba(125, 255, 168, 0.8)", 2);
			}
			if (kind === "nova" && g.stepHits.length > 0) fx.text(h.x, h.y - 84, COMBAT.slowed, "#bff4ff", false, "frozen");
			snd(kind);
		};
		/** A skill that can't go yet (still cooling down, or nothing close enough): the button shakes, a soft sound, a word. */
		const nope = (k, why) => {
			replay(skillBtns.current[k], "dg-skill--nope");
			snd("notReady", .8);
			const h = world(g.state.x, g.state.y);
			fx.text(h.x, h.y - 84, why, "#e8eefc", false, "nope");
		};
		skillRef.current = (k) => {
			const s = g.state;
			if (g.paused || s.outcome !== "playing" || g.end !== null) return;
			if (s.step < s.cooldowns[k]) {
				nope(k, COMBAT.notReady);
				return;
			}
			if (heroDef.skills[k].kind === "heal" && s.hp >= s.maxHp) {
				nope(k, COMBAT.full);
				return;
			}
			g.cmds.push(k === 0 ? SKILL_1 : SKILL_2);
		};
		/** Where a critter (by id) or the boss is now, in tiles (null: gone). */
		const spotOf = (id) => {
			const s = g.state;
			if (id === -1) return s.boss ? {
				x: s.boss.x,
				y: s.boss.y
			} : null;
			const k = s.critters[id];
			return k ? {
				x: k.x,
				y: k.y
			} : null;
		};
		/** The screen angle from one tile spot to another. */
		const angleTo = (ax, ay, bx, by) => {
			const a = world(ax, ay);
			const b = world(bx, by);
			return Math.atan2(b.y - a.y, b.x - a.x);
		};
		/** The hero swung (or cast): a lunge toward the target, the weapon's arc in the air, and the swing sound. */
		let swingSide = false;
		const swingFx = (target) => {
			const s = g.state;
			const aim = target !== null ? spotOf(target) : null;
			g.heroAttack = 1;
			g.aim = aim;
			const h = world(s.x, s.y);
			if (s.hero === "mage") {
				const tip = {
					x: h.x + s.facing * 14,
					y: h.y - 52
				};
				fx.burst(tip.x, tip.y, "#bff4ff", 8, 90, 2.6);
				fx.star(tip.x, tip.y, "#bff4ff", 14);
				snd("bolt", .9);
				return;
			}
			const ang = aim ? angleTo(s.x, s.y, aim.x, aim.y) : g.face > 0 ? .4 : Math.PI - .4;
			const a = aim ? world(aim.x, aim.y) : h;
			const cx = h.x + (a.x - h.x) * .35;
			const cy = h.y + (a.y - h.y) * .35;
			if (s.hero === "guardian") {
				fx.slash(cx, cy - 28, ang, "#ffc46a", "thrust", 58);
				snd("swingHeavy", .9);
			} else {
				swingSide = !swingSide;
				fx.slash(cx, cy - 32, ang, "#a8d4ff", "arc", 50, swingSide);
				snd("swing", .9);
			}
		};
		/** The question for the rules' pending slot (maths off never gets here: the rules answer it). */
		const openQuestion = () => {
			const p = g.state.pending;
			if (!p) return;
			const q = start.questions[p.slot];
			if (!q) {
				for (const e of resolveQuestion(course, g.state, false)) onEvent(e);
				if (g.state.pending) openQuestion();
				return;
			}
			g.paused = "question";
			g.keyDir = null;
			g.finger.down = false;
			g.cmds.clear();
			setQuestion({
				q,
				kind: p.kind,
				tries: p.kind === "door" ? g.state.doorTries[p.index] : 0
			});
			if (guidingRef.current) say(PIP.paused, 0);
			else talkRef.current(PIP.paused);
			setAnnounce(PIP.paused);
		};
		resolveRef.current = (right) => {
			for (const e of resolveQuestion(course, g.state, right)) onEvent(e);
			if (g.state.pending) openQuestion();
			else {
				g.paused = null;
				setQuestion(null);
				if (guidingRef.current) setBubble(null);
			}
		};
		const finish = () => {
			if (g.finishing) return;
			g.finishing = true;
			g.paused = "end";
			g.keyDir = null;
			setSaving("saving");
			const send = () => backend.finish(start.seed, encodeInputs(g.cmds.list)).then((r) => {
				g.reply = r;
				setSaving(null);
			}, (e) => {
				setSavingWhy(e?.code === "busy" ? "The server is busy. Try again in a moment." : "Check the internet, then try again.");
				setSaving("failed");
			});
			sendRef.current = send;
			send();
			if (guidingRef.current) {
				guidingRef.current = false;
				onGuideDone?.(false);
			}
		};
		finishRef.current = () => {
			const s = g.state;
			if (s.outcome !== "playing" || s.pending) return;
			g.cmds.clear();
			g.cmds.push(QUIT);
			const cmd = g.cmds.take(s.step);
			for (const e of stepRun(course, s, cmd)) onEvent(e);
			g.end = 99;
			finish();
		};
		let raf = 0;
		let last = performance.now();
		let acc = 0;
		const frame = (now) => {
			const real = Math.min(.1, (now - last) / 1e3);
			last = now;
			g.time += real;
			const s = g.state;
			if (g.keyDir && !g.paused && s.outcome === "playing" && g.time - g.keyAt > .22 && (s.path.length <= 1 || g.keyAt === 0)) {
				const t = stepTile(g.keyDir, Math.round(s.x), Math.round(s.y), (tx, ty) => isWalkable(course, s, tx, ty));
				if (t) {
					g.cmds.push(makeTap(t.tx, t.ty));
					g.tapMark = {
						...t,
						age: 0
					};
				}
				g.keyAt = g.time;
			}
			if (!g.started && g.cmds.waiting) g.started = true;
			let alpha = 1;
			if (!g.paused && g.started && s.outcome === "playing") {
				if (g.hitStop > 0) g.hitStop = Math.max(0, g.hitStop - real);
				else acc += real * 1e3;
				let steps = 0;
				while (acc >= STEP_MS && steps < MAX_STEPS_A_FRAME && !g.paused && s.outcome === "playing" && !s.pending) {
					acc -= STEP_MS;
					steps++;
					g.prev = {
						x: s.x,
						y: s.y,
						critters: s.critters.map((k) => ({
							x: k.x,
							y: k.y
						})),
						bx: s.boss?.x ?? 0,
						by: s.boss?.y ?? 0
					};
					const cmd = g.cmds.take(s.step);
					const targetBefore = s.target;
					const skillK = cmd === 5001 ? 0 : cmd === 5002 ? 1 : -1;
					const coolBefore = skillK >= 0 && s.step < s.cooldowns[skillK];
					const events = stepRun(course, s, cmd);
					g.bigStep = events.some((e) => e.kind === "skill" && e.id !== -1 && e.text !== "heal");
					g.stepHits = events.filter((e) => e.kind === "hit" && !e.text);
					if (s.attackAt !== g.lastAttackAt) {
						g.lastAttackAt = s.attackAt;
						swingFx(s.target ?? targetBefore);
					}
					for (const ev of events) onEvent(ev);
					if (skillK >= 0 && !events.some((e) => e.kind === "skill" && e.id === skillK)) nope(skillK, coolBefore ? COMBAT.notReady : COMBAT.noneNear[heroDef.skills[skillK].kind] ?? COMBAT.notReady);
					if (s.pending && g.paused !== "question") openQuestion();
				}
				if (steps >= MAX_STEPS_A_FRAME) acc = 0;
				alpha = Math.max(0, Math.min(1, acc / STEP_MS));
			} else acc = 0;
			if (s.outcome !== "playing" && !g.finishing) finish();
			updateGuide(scene);
			g.shake = Math.max(0, g.shake - real);
			g.hurt = reduced ? Math.max(0, g.hurt - real * 6) : Math.max(0, g.hurt - real * 2.2);
			g.flash = Math.max(0, g.flash - real * 2.5);
			g.heroAttack = Math.max(0, g.heroAttack - real * 4);
			if (g.tapMark) g.tapMark.age += real;
			for (const d of g.drops) d.age += real;
			g.drops = g.drops.filter((d) => d.age < 2.6);
			if (g.end !== null) g.end += real;
			const v = buildView(course, g, alpha, scene);
			scene.follow(v.hero.x, v.hero.y, real);
			const hw = world(v.hero.x, v.hero.y);
			fx.update(real, hw);
			if (fx.landed > 0) {
				fx.landed = 0;
				snd("gem");
			}
			if (g.finishing && g.reply !== void 0 && !g.replied) {
				const wait = s.quit ? 0 : 2;
				if ((g.end ?? 0) >= wait) {
					g.replied = true;
					onFinishedRef.current(g.reply);
				}
			}
			const sh = g.shake * 26 * scene.z;
			scene.draw(c2d, v, {
				time: g.time,
				shakeX: sh ? (Math.random() - .5) * sh : 0,
				shakeY: sh ? (Math.random() - .5) * sh : 0,
				fx,
				hurt: g.hurt,
				flash: g.flash,
				reduced
			});
			const hp = Math.max(0, Math.round(s.hp));
			const low = s.hp < s.maxHp * .35 && s.outcome === "playing";
			const ready = [skillReady(s, 0), skillReady(s, 1)];
			const left = [0, 1].map((k) => Math.max(0, Math.ceil((s.cooldowns[k] - s.step) / 30)));
			for (const k of [0, 1]) if (ready[k] >= 1 && hudRef.current.ready[k] < 1 && s.outcome === "playing") {
				replay(skillBtns.current[k], "dg-skill--ready");
				snd("skillReady", .6);
			}
			const bb = bossBar(s);
			const waiting = !g.started;
			setHud((o) => o.hp === hp && o.maxHp === s.maxHp && o.gems === s.gems && o.potions === s.potions && o.ready[0] === ready[0] && o.ready[1] === ready[1] && o.left[0] === left[0] && o.left[1] === left[1] && o.low === low && o.waiting === waiting && o.boss?.hp === bb?.hp && o.boss?.alive === bb?.alive && !!o.boss === !!bb ? o : {
				hp,
				maxHp: s.maxHp,
				gems: s.gems,
				potions: s.potions,
				ready,
				left,
				boss: bb,
				low,
				waiting
			});
			hudRef.current = { ready };
			raf = requestAnimationFrame(frame);
		};
		/** Pip's guided first go, then the first-time tips (one at a time, a few seconds apart). */
		const updateGuide = (sc) => {
			const s = g.state;
			if (s.outcome !== "playing" || g.paused) return;
			const seenTile = (tx, ty) => sc.seenAt(tx, ty);
			const chestSeen = course.chests.findIndex((c, i) => !s.chestsOpen[i] && seenTile(c.tx, c.ty));
			const doorSeen = course.doors.findIndex((d, i) => !s.doorsOpen[i] && seenTile(d.tx, d.ty));
			const stairsSeen = s.stairsShown && seenTile(course.stairs.tx, course.stairs.ty);
			if (guidingRef.current) {
				if (g.guideStep === "hello" && g.started) {
					g.guideStep = "fight";
					say(PIP.fight, 0);
				}
				if (g.guideStep === "chest" && chestSeen >= 0 && bubbleFor !== "chest") {
					bubbleFor = "chest";
					say(PIP.chest, 0);
				}
				if ((g.guideStep === "chest" || g.guideStep === "fight") && s.chestsOpen.some(Boolean)) g.guideStep = "stairs";
				if (g.guideStep === "stairs" && stairsSeen && bubbleFor !== "stairs") {
					bubbleFor = "stairs";
					say(PIP.stairs, 6e3);
				}
				if (!g.lowHealth && s.hp < s.maxHp * .4) {
					g.lowHealth = true;
					say(s.potions > 0 ? PIP.health : PIP.healthNoPotion, 5e3);
				}
				return;
			}
			if (!g.started || g.time - g.lastHint < 8) return;
			const hint = (kind, text) => {
				if (tipsShown.current.has(kind) || seen?.(kind)) return false;
				g.lastHint = g.time;
				showTip(kind, text);
				return true;
			};
			if (!g.lowHealth && s.hp < s.maxHp * .35) {
				g.lowHealth = true;
				snd("lowHealth");
				if (hint(s.potions > 0 ? "potion" : "health", s.potions > 0 ? PIP.health : PIP.healthNoPotion)) return;
			}
			if (chestSeen >= 0 && hint("chest", PIP.chest)) return;
			if (doorSeen >= 0 && hint("door", PIP.door)) return;
			if (g.time > 14 && hint("skills", PIP.skills)) return;
			if (stairsSeen) hint("stairs", PIP.stairs);
		};
		let bubbleFor = "";
		raf = requestAnimationFrame(frame);
		return () => {
			cancelAnimationFrame(raf);
			ro?.disconnect();
			stage.removeEventListener("pointerdown", onDown);
			stage.removeEventListener("pointermove", onMove);
			stage.removeEventListener("pointerup", onUp);
			stage.removeEventListener("pointercancel", onUp);
			stage.removeEventListener("lostpointercapture", onUp);
			for (const t of Object.values(timers.current)) clearTimeout(t);
		};
	}, []);
	const openMenu = () => {
		if (g.paused === "question" || g.paused === "end" || g.end !== null) return;
		g.paused = "menu";
		g.keyDir = null;
		setMenu("menu");
	};
	const resume = () => {
		g.paused = null;
		setMenu(null);
	};
	const press = (cmd) => {
		if (!g.paused && g.state.outcome === "playing") g.cmds.push(cmd);
	};
	const q = question?.q;
	const hpPct = hud.maxHp > 0 ? Math.round(hud.hp / hud.maxHp * 100) : 0;
	const skills = heroDef.skills;
	const bb = hud.boss;
	const qTitle = question?.kind === "door" ? "Rune door!" : question?.kind === "boss" ? "Weak spot!" : "Treasure chest!";
	const qNote = question?.kind === "door" ? `The game is paused. A right answer opens the door.${question.tries > 0 ? ` Try ${question.tries + 1}.` : ""}` : question?.kind === "boss" ? "The game is paused. A right answer is a huge hit!" : "The game is paused. A right answer opens the treasure.";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "dg-play",
		"data-boss": bb ? true : void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "dg-stage",
				ref: stageRef,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
					ref: canvasRef,
					className: "dg-canvas",
					role: "img",
					"aria-label": `${def.name}. Tap the ground to walk, tap a critter to fight it, or use the arrow keys.`
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dg-hud dg-hud--top",
				"data-dgplay": true,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dg-hud__left",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							ref: healthRef,
							className: `dg-health${hud.low ? " dg-health--low" : ""}`,
							role: "meter",
							"aria-label": "Health",
							"aria-valuemin": 0,
							"aria-valuemax": hud.maxHp,
							"aria-valuenow": hud.hp,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "❤️"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "dg-health__bar",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "dg-health__fill",
										style: { width: `${hpPct}%` }
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "dg-health__n",
									children: hud.hp
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "dg-chip",
							"aria-label": `${hud.gems} gems this floor`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "dg-ico dg-ico--gem",
								"aria-hidden": "true"
							}), hud.gems]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "dg-chip dg-chip--floor",
							children: [
								def.base !== void 0 ? `Deeper ${def.base}` : def.n,
								". ",
								def.name.replace(/^Boss: /, "").replace(/^Deeper: /, "")
							]
						}),
						start.gentle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "dg-chip",
							title: "Gentle mode",
							"aria-label": "Gentle mode",
							children: "🪶"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dg-hud__right",
					children: [guiding && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "dg-btn dg-btn--small dg-btn--ghost",
						onClick: skipGuide,
						children: "Skip guide"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "dg-btn dg-btn--small",
						onClick: openMenu,
						"aria-label": "Pause",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "⏸"
						}), " Pause"]
					})]
				})]
			}),
			bb && bb.alive && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dg-boss",
				role: "meter",
				"aria-label": bb.name,
				"aria-valuemin": 0,
				"aria-valuemax": bb.maxHp,
				"aria-valuenow": Math.round(bb.hp),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "dg-boss__name",
					children: bb.name
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dg-boss__bar",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "dg-boss__fill",
						style: { width: `${Math.max(0, Math.min(100, bb.hp / bb.maxHp * 100))}%` }
					}), bb.lines.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "dg-boss__line",
						style: { left: `${l * 100}%` }
					}, l))]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dg-hud dg-hud--actions",
				"data-dgplay": true,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "dg-skill dg-skill--potion",
					onClick: () => press(POTION),
					disabled: hud.potions === 0,
					"aria-label": `Potion, ${hud.potions} left. Key Q`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "dg-skill__key",
							"aria-hidden": "true",
							children: "Q"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "dg-skill__icon",
							"aria-hidden": "true",
							children: "🧪"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "dg-skill__n",
							"aria-hidden": "true",
							children: hud.potions
						})
					]
				}), skills.map((sk, i) => {
					const r = hud.ready[i];
					const w = SKILL_WORDS[sk.kind];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						ref: (el) => {
							skillBtns.current[i] = el;
						},
						type: "button",
						className: "dg-skill",
						onClick: () => skillRef.current(i === 0 ? 0 : 1),
						"data-cool": r < 1 || void 0,
						onAnimationEnd: (e) => e.currentTarget.classList.remove("dg-skill--used", "dg-skill--nope", "dg-skill--ready"),
						style: { ["--dg-ready"]: String(r) },
						"aria-label": `${w.name}${r < 1 ? `, ready in ${hud.left[i]} seconds` : ""}. Key ${i + 1}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "dg-skill__ring",
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "dg-skill__key",
								"aria-hidden": "true",
								children: i + 1
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "dg-skill__icon",
								"aria-hidden": "true",
								children: w.icon
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "dg-skill__word",
								"aria-hidden": "true",
								children: w.short
							}),
							r < 1 && hud.left[i] > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "dg-skill__count",
								"aria-hidden": "true",
								children: hud.left[i]
							})
						]
					}, sk.id);
				})]
			}),
			hud.waiting && !guiding && !menu && !question && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "dg-start",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "dg-start__sub",
					children: touchy ? "Tap the ground to start walking" : "Click the ground or press an arrow key to start"
				})
			}),
			banner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `dg-banner dg-banner--${banner.kind}`,
				role: "status",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "dg-banner__text",
					children: banner.text
				}), banner.sub && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "dg-banner__sub",
					children: banner.sub
				})]
			}, banner.key),
			loot && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dg-lootpop",
				"data-rarity": loot.rarity,
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemIcon, {
					slot: loot.slot,
					tier: loot.tier,
					rarity: loot.rarity,
					size: 52
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Treasure!" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "dg-lootpop__name",
						children: loot.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "dg-dim",
						children: rarityLabel(loot.rarity)
					})
				] })]
			}, loot.key),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dg-talk",
				children: [bubble && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PipSays, { text: bubble }), tip && !bubble && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FirstTimeTip, {
					prefix: "dg",
					who: "Pip",
					face: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PipFace, { size: 44 }),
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
			menu === "menu" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "dg-confirm",
				role: "dialog",
				"aria-label": "Paused",
				"data-dgplay": true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dg-confirm__box",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Paused" }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Take a breath. The cave waits for you." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "dg-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dg-btn dg-btn--play",
								onClick: resume,
								autoFocus: true,
								children: "Keep exploring"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dg-btn dg-btn--ghost",
								onClick: () => g.started ? (g.paused = "leave", setMenu("leave")) : onLeave(),
								children: "Leave the floor"
							})]
						})
					]
				})
			}),
			menu === "leave" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "dg-confirm",
				role: "alertdialog",
				"aria-label": "Leave the floor?",
				"data-dgplay": true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dg-confirm__box",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Leave the floor?" }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "You keep the gems and treasure you found, but the floor isn’t cleared." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "dg-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dg-btn dg-btn--play",
								onClick: resume,
								autoFocus: true,
								children: "Keep exploring"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dg-btn dg-btn--ghost",
								onClick: () => {
									setMenu(null);
									finishRef.current();
								},
								children: "Leave"
							})]
						})
					]
				})
			}),
			saving === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "dg-confirm",
				role: "alertdialog",
				"aria-label": "Couldn’t save",
				"data-dgplay": true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dg-confirm__box",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Your run couldn’t be saved." }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: savingWhy }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "dg-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dg-btn dg-btn--play",
								autoFocus: true,
								onClick: () => {
									setSaving("saving");
									sendRef.current?.();
								},
								children: "Try again"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dg-btn dg-btn--ghost",
								onClick: onLeave,
								children: "Map"
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "dg-sr",
				"aria-live": "polite",
				children: announce
			}),
			q && question && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: shown(q),
				title: qTitle,
				note: qNote,
				spot: "deepglow",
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
					const reward = question.kind === "chest" ? "Treasure!" : question.kind === "door" ? SHORT.doorOpen : SHORT.bossHit;
					return {
						correct: r.correct,
						fact: factText(q.parts, r.answer),
						boxBefore: 0,
						boxAfter: 0,
						answer: r.answer,
						...r.correct ? { reward } : {}
					};
				},
				onDone: (res) => {
					if (!res.correct && question.kind === "chest") {
						showBanner(SHORT.chestGems, "plain", void 0, 1500);
						if (soundRef.current) sfx("chestWrong");
					}
					resolveRef.current(res.correct);
					setBubble(null);
				}
			}, q.slot)
		]
	});
}
/** What the renderer draws this frame, from the run (positions eased between steps by `alpha`). */
function buildView(course, g, alpha, scene) {
	const s = g.state;
	const lerp = (a, b) => a + (b - a) * alpha;
	const near = (ax, ay, bx, by) => Math.abs(ax - bx) + Math.abs(ay - by) < 1.5;
	const hx = near(g.prev.x, g.prev.y, s.x, s.y) ? lerp(g.prev.x, s.x) : s.x;
	const hy = near(g.prev.x, g.prev.y, s.x, s.y) ? lerp(g.prev.y, s.y) : s.y;
	const moving = s.path.length > 0;
	const screenX = (x, y) => x - y;
	const tgt = s.target === null ? null : s.target === -1 ? s.boss : s.critters[s.target];
	const faceTo = tgt ? screenX(tgt.x, tgt.y) - screenX(s.x, s.y) : moving ? screenX(s.path[0].x, s.path[0].y) - screenX(s.x, s.y) : 0;
	if (Math.abs(faceTo) > .05) g.face = faceTo > 0 ? 1 : -1;
	const faceHero = (x, y, awake, fallback) => {
		if (!awake) return fallback;
		const d = screenX(s.x, s.y) - screenX(x, y);
		return Math.abs(d) > .05 ? d > 0 ? 1 : -1 : fallback;
	};
	const hurtK = (at) => Math.max(0, 1 - (s.step - at) / 6);
	const critters = [];
	const rings = [];
	for (let i = 0; i < s.critters.length; i++) {
		const k = s.critters[i];
		if (!k.alive) continue;
		const p = g.prev.critters[i];
		const x = p && near(p.x, p.y, k.x, k.y) ? lerp(p.x, k.x) : k.x;
		const y = p && near(p.x, p.y, k.x, k.y) ? lerp(p.y, k.y) : k.y;
		const def = CRITTERS[k.kind];
		const windup = k.windupAt > s.step ? Math.max(0, 1 - (k.windupAt - s.step) / Math.max(1, S(def.windup))) : 0;
		if (k.act === 1) rings.push({
			x: k.ax,
			y: k.ay,
			r: HOP.r,
			k: Math.max(0, Math.min(1, 1 - (k.actAt - s.step) / Math.max(1, S(HOP.windup)))),
			colour: "#ff9a6a"
		});
		critters.push({
			id: k.id,
			kind: k.kind,
			x,
			y,
			alive: true,
			awake: k.awake,
			hurt: hurtK(k.hurtAt),
			facing: faceHero(k.x, k.y, k.awake && !critterGone(k), k.facing),
			moving: k.awake && !!p && (p.x !== k.x || p.y !== k.y),
			stunned: k.stunUntil > s.step,
			slowed: k.slowUntil > s.step,
			windup,
			down: critterGone(k)
		});
	}
	let boss = null;
	const b = s.boss;
	if (b && b.alive) {
		const x = near(g.prev.bx, g.prev.by, b.x, b.y) ? lerp(g.prev.bx, b.x) : b.x;
		const y = near(g.prev.bx, g.prev.by, b.x, b.y) ? lerp(g.prev.by, b.y) : b.y;
		boss = {
			id: -1,
			kind: b.kind,
			x,
			y,
			alive: true,
			awake: b.awake,
			hurt: hurtK(b.hurtAt),
			facing: faceHero(b.x, b.y, b.awake, b.facing),
			moving: b.awake && (g.prev.bx !== b.x || g.prev.by !== b.y),
			stunned: b.stunUntil > s.step,
			slowed: false,
			windup: 0,
			phase: b.phase,
			under: b.hidden
		};
		for (const t of b.tele) rings.push({
			x: t.x,
			y: t.y,
			r: t.r,
			k: Math.max(0, Math.min(1, (s.step - t.from) / Math.max(1, t.at - t.from))),
			colour: RING_COLOUR[t.kind] ?? "#ff6a3a"
		});
	}
	let target = null;
	if (s.target !== null) {
		if (s.target === -1 && boss) target = {
			x: boss.x,
			y: boss.y
		};
		else {
			const t = critters.find((c) => c.id === s.target);
			if (t) target = {
				x: t.x,
				y: t.y
			};
		}
	}
	let point = null;
	if (g.guideStep !== "done" && !g.paused) {
		if (g.guideStep === "hello") point = [
			[2, 0],
			[0, 2],
			[2, 2],
			[-2, 0],
			[0, -2],
			[1, 1]
		].map(([dx, dy]) => ({
			tx: Math.round(s.x) + dx,
			ty: Math.round(s.y) + dy
		})).find((t) => isWalkable(course, s, t.tx, t.ty)) ?? null;
		else if (g.guideStep === "fight") {
			let best = Infinity;
			for (const c of critters) {
				const d = Math.abs(c.x - s.x) + Math.abs(c.y - s.y);
				if (d < best && scene.seenAt(Math.round(c.x), Math.round(c.y))) {
					best = d;
					point = {
						tx: c.x,
						ty: c.y
					};
				}
			}
		} else if (g.guideStep === "chest") {
			const i = course.chests.findIndex((c, k) => !s.chestsOpen[k] && scene.seenAt(c.tx, c.ty));
			if (i >= 0) point = {
				tx: course.chests[i].tx,
				ty: course.chests[i].ty
			};
		} else if (g.guideStep === "stairs" && s.stairsShown && scene.seenAt(course.stairs.tx, course.stairs.ty)) point = course.stairs;
	}
	return {
		map: course.map,
		cave: course.def.cave,
		stairs: course.stairs,
		stairsShown: s.stairsShown,
		chests: course.chests,
		chestsOpen: s.chestsOpen,
		doors: course.doors,
		doorsOpen: s.doorsOpen,
		doorTries: s.doorTries,
		revealed: s.revealed,
		hero: {
			id: s.hero,
			x: hx,
			y: hy,
			facing: g.face,
			moving,
			attack: g.heroAttack,
			hurt: Math.min(1, g.hurt * 1.5),
			alpha: s.outcome === "fainted" ? Math.max(.2, 1 - (g.end ?? 0)) : 1,
			aim: g.aim,
			hurtFrom: g.hurtFrom
		},
		critters,
		boss,
		shots: s.shots.map((sh) => ({
			x: sh.x,
			y: sh.y,
			kind: sh.kind
		})),
		bolts: s.bolts.map((bo) => {
			const t = bo.target === -1 ? s.boss : s.critters[bo.target];
			if (!t) return {
				x: bo.x,
				y: bo.y
			};
			const dx = t.x - bo.x;
			const dy = t.y - bo.y;
			const d = Math.sqrt(dx * dx + dy * dy) || 1;
			return {
				x: bo.x,
				y: bo.y,
				tx: dx / d,
				ty: dy / d
			};
		}),
		fires: s.trails.map((t) => ({
			x: t.x,
			y: t.y,
			r: TRAIL.r,
			k: Math.max(0, Math.min(1, 1 - (t.until - s.step) / S(TRAIL.life)))
		})),
		rings,
		target,
		tapMark: g.tapMark,
		drops: g.drops,
		lanternR: s.lanternR,
		point
	};
}
//#endregion
//#region src/games/deepglow/Camp.tsx
/**
* Camp (docs/DEEPGLOW-PLAN.md section 3; Falcon Flight's Hangar): the Smith's upgrades (each buy asks one quick question in
* the shared pop-up: right buys it, wrong shows the answer and offers a new try), the bag of loot in rarity colours and shapes
* (equip, take off, salvage for gems: no question), hero swap, and Go down. `HeroPick` is the first-time hero choice. The server
* checks every buy, swap and salvage.
*/
var SLOT_WORD = {
	weapon: "Weapon",
	armour: "Armour",
	charm: "Charm"
};
var UP_ICON = {
	power: "⚔️",
	health: "❤️",
	lantern: "🏮",
	potion: "🧪"
};
/** What an item adds, in words: "+6 attack, +10 hearts". */
function itemStats(i) {
	const parts = [];
	if (i.power) parts.push(`+${i.power} attack`);
	if (i.health) parts.push(`+${i.health} hearts`);
	if (i.speed) parts.push(`+${i.speed}% speed`);
	if (i.luck) parts.push(`+${i.luck}% gems`);
	return parts.join(", ") || "Just for looks";
}
/** The first-time hero choice: three cards. Any can be swapped at camp later. */
function HeroPick({ onPick, busy, talk }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		heading.current?.focus();
		talk?.(PIP.pick);
	}, []);
	const back = screenUrl("title", true);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "dg-heropick",
		"aria-labelledby": "dg-pick-h",
		style: back ? { ["--dg-back"]: `url(${back})` } : void 0,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "dg-heropick__body",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "dg-top",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dg-top__title",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "dg-pick-h",
						className: "dg-logo",
						tabIndex: -1,
						ref: heading,
						children: "Pick your hero"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "dg-next",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PipFace, { size: 28 }),
							" ",
							PIP.pick
						]
					})]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "dg-heroes",
				children: HERO_IDS.map((id, i) => {
					const h = HEROES[id];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "dg-herocard",
						disabled: busy,
						"data-key": String(i + 1),
						onClick: () => onPick(id),
						"aria-label": `${h.name}. ${HERO_WORDS[id].what} Skills: ${h.skills.map((s) => SKILL_WORDS[s.kind].name).join(" and ")}.`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroPortrait, {
							hero: id,
							size: 150
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "dg-herocard__text",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "dg-herocard__name",
									children: [
										HERO_WORDS[id].icon,
										" ",
										h.name
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "dg-herocard__what",
									children: HERO_WORDS[id].what
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "dg-herocard__skills",
									"aria-hidden": "true",
									children: h.skills.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
										SKILL_WORDS[s.kind].icon,
										" ",
										SKILL_WORDS[s.kind].name
									] }, s.id))
								})
							]
						})]
					}, id);
				})
			})]
		})
	});
}
function Camp({ progress, backend, firstTime, onProgress, onBack, onGoDown, goDownLabel, mathsOn, nextLine, talk, tipSeen, markTip }) {
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [message, setMessage] = (0, import_react.useState)(null);
	const [asked, setAsked] = (0, import_react.useState)(null);
	const [picked, setPicked] = (0, import_react.useState)(null);
	const [salvaging, setSalvaging] = (0, import_react.useState)(null);
	const [salvagingAll, setSalvagingAll] = (0, import_react.useState)(false);
	const [tip, setTip] = (0, import_react.useState)(null);
	const heading = (0, import_react.useRef)(null);
	const camp = fixCamp(progress.camp);
	const stats = statsOf(loadoutFrom(camp, progress.bag));
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	(0, import_react.useEffect)(() => {
		const say = (kind, text) => {
			markTip([kind]);
			talk?.(text);
			setTip(text);
		};
		if (firstTime && !tipSeen("camp")) say("camp", PIP.camp);
		else if (betterItem(progress) && !tipSeen("loot")) say("loot", PIP.loot);
		else if (progress.runs > 0 && progress.gems >= 120 && !tipSeen("shop")) say("shop", PIP.campShop);
	}, []);
	const fail = (e) => setMessage({
		text: e instanceof Error && e.message ? e.message : "That didn’t work. Please try again.",
		tone: "bad"
	});
	const run = async (key, fn, said) => {
		setBusy(key);
		setMessage(null);
		try {
			onProgress(await fn());
			setMessage({
				text: said,
				tone: "plain"
			});
		} catch (e) {
			fail(e);
		}
		setBusy(null);
	};
	const buy = async (id) => {
		const def = UPGRADES.find((u) => u.id === id);
		setBusy(id);
		setMessage(null);
		try {
			const r = await backend.shopAsk(id);
			if (r.ask) setAsked({
				upgrade: id,
				q: r.ask
			});
			else {
				onProgress(r.progress);
				setMessage({
					text: `You got ${def?.name ?? "it"}!`,
					tone: "good"
				});
			}
		} catch (e) {
			fail(e);
		}
		setBusy(null);
	};
	const pickedItem = progress.bag.find((i) => i.id === picked) ?? null;
	const worn = (slot) => progress.bag.find((i) => i.id === camp.equipped[slot]) ?? null;
	const isWorn = (i) => camp.equipped[i.slot] === i.id;
	/** Everything in the bag not being worn: what "Salvage all unworn" would turn into gems. */
	const spare = progress.bag.filter((i) => !isWorn(i));
	const spareGems = spare.reduce((t, i) => t + salvageValue(i), 0);
	const back = screenUrl("camp", true);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "dg-camp",
		"aria-labelledby": "dg-camp-h",
		style: back ? { ["--dg-back"]: `url(${back})` } : void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "dg-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dg-top__title",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "dg-camp-h",
						className: "dg-logo",
						tabIndex: -1,
						ref: heading,
						children: "Camp"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "dg-next",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PipFace, { size: 28 }),
							" ",
							nextLine
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dg-top__buttons",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "dg-wallet",
							"aria-label": `${progress.gems} gems to spend`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "dg-ico dg-ico--gem",
								"aria-hidden": "true"
							}), progress.gems] })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "dg-btn dg-btn--play dg-btn--big",
							"data-key": "enter",
							onClick: onGoDown,
							children: ["Go down: ", goDownLabel]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dg-btn dg-btn--ghost",
							"data-key": "esc",
							onClick: onBack,
							children: "Map"
						})
					]
				})]
			}),
			tip && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FirstTimeTip, {
				prefix: "dg",
				who: "Pip",
				face: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PipFace, { size: 44 }),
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
				className: "dg-campgrid",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dg-campstage",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CampScene, {
							hero: camp.hero,
							width: 340,
							height: 210,
							label: `Your ${HEROES[camp.hero].name} at camp, with the Smith`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "dg-stats",
							"aria-label": "Your hero",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									"❤️ ",
									stats.maxHp,
									" hearts"
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									"⚔️ ",
									stats.power,
									" attack"
								] }),
								stats.speed > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									"💨 +",
									stats.speed,
									"% speed"
								] }),
								stats.luck > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									"🍀 +",
									stats.luck,
									"% gems"
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["🏮 Lantern ", camp.lantern] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									"🧪 ",
									camp.potions,
									" ",
									camp.potions === 1 ? "potion" : "potions"
								] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "dg-heroswap",
							role: "group",
							"aria-label": "Swap hero (free)",
							children: HERO_IDS.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "dg-btn dg-btn--small dg-btn--ghost",
								"aria-pressed": camp.hero === id,
								disabled: busy !== null || camp.hero === id,
								onClick: () => void run(`hero-${id}`, () => backend.shopHero(id), `${HEROES[id].name} is ready.`),
								children: [
									HERO_WORDS[id].icon,
									" ",
									HEROES[id].name
								]
							}, id))
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dg-campside",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							"aria-live": "polite",
							children: message && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: `dg-msg dg-msg--${message.tone}`,
								role: "status",
								children: [message.text, message.retry && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dg-btn dg-btn--small",
									onClick: () => void buy(message.retry),
									children: "Try again"
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "dg-panel",
							"aria-labelledby": "dg-smith-h",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									id: "dg-smith-h",
									className: "dg-h3",
									children: "The Smith"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "dg-upgrades",
									children: UPGRADES.map((u) => {
										const level = levelOf(camp, u.id);
										const next = nextLevel(camp, u.id);
										const price = priceOf(camp, u.id);
										const afford = price !== null && progress.gems >= price;
										const word = u.id === "potion" ? "one" : `level ${next}`;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
											className: "dg-upcard",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "dg-upcard__head",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "dg-upcard__name",
														children: [
															UP_ICON[u.id],
															" ",
															u.name
														]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "dg-pips",
														role: "img",
														"aria-label": u.id === "potion" ? `${level} of ${u.max} in stock` : `Level ${level} of ${u.max}`,
														children: Array.from({ length: u.max }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i < level ? "dg-pip-dot dg-pip-dot--on" : "dg-pip-dot" }, i))
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "dg-upcard__what",
													children: u.what
												}),
												next !== null && price !== null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													className: "dg-btn dg-btn--buy",
													disabled: busy !== null || !afford,
													onClick: () => void buy(u.id),
													"aria-label": afford ? `Buy ${u.name} ${word} for ${price} gems` : `${u.name} ${word} costs ${price} gems: you need ${price - progress.gems} more`,
													children: busy === u.id ? "…" : afford ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
														"Buy ",
														word,
														" · ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "dg-ico dg-ico--gem",
															"aria-hidden": "true"
														}),
														price
													] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
														"Costs ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "dg-ico dg-ico--gem",
															"aria-hidden": "true"
														}),
														price,
														" · need ",
														price - progress.gems,
														" more"
													] })
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "dg-maxed",
													children: u.id === "potion" ? "Bag of potions full!" : "Best one!"
												})
											]
										}, u.id);
									})
								}),
								!mathsOn && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "dg-dim",
									children: "Your teacher has maths off, so buying needs no question."
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "dg-panel",
							"aria-labelledby": "dg-bag-h",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "dg-bag__head",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
										id: "dg-bag-h",
										className: "dg-h3",
										children: ["Treasure ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "dg-dim",
											children: [
												"(",
												progress.bag.length,
												" of ",
												20,
												" in the bag)"
											]
										})]
									}), spare.length > 0 && (salvagingAll ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "dg-row dg-bag__all",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												"Salvage ",
												spare.length,
												" ",
												spare.length === 1 ? "item" : "items",
												" you aren’t wearing for ",
												spareGems,
												" gems?"
											] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "dg-btn dg-btn--small dg-btn--glow",
												disabled: busy !== null,
												onClick: () => {
													setSalvagingAll(false);
													setPicked(null);
													run("salvage-all", () => backend.shopSalvageAll(), `Salvaged ${spare.length} ${spare.length === 1 ? "item" : "items"}. +${spareGems} gems.`);
												},
												children: "Salvage all"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "dg-btn dg-btn--small dg-btn--ghost",
												onClick: () => setSalvagingAll(false),
												children: "Keep them"
											})
										]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "dg-btn dg-btn--small dg-btn--ghost",
										disabled: busy !== null,
										onClick: () => setSalvagingAll(true),
										children: [
											"Salvage all unworn · ",
											spareGems,
											" gems"
										]
									}))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "dg-equipped",
									role: "group",
									"aria-label": "Worn",
									children: SLOTS.map((slot) => {
										const w = worn(slot);
										return w ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "dg-slot",
											"data-rarity": w.rarity,
											"aria-pressed": picked === w.id,
											onClick: () => setPicked(picked === w.id ? null : w.id),
											"aria-label": `${SLOT_WORD[slot]}: ${w.name}, ${rarityLabel(w.rarity)}. ${itemStats(w)}`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "dg-slot__on",
													"aria-hidden": "true",
													children: "On"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemIcon, {
													slot: w.slot,
													tier: w.tier,
													rarity: w.rarity,
													size: 44
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "dg-slot__word",
													"aria-hidden": "true",
													children: rarityLabel(w.rarity)
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: w.name })
											]
										}, slot) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "dg-slot",
											"data-empty": true,
											children: [SLOT_WORD[slot], ": none"]
										}, slot);
									})
								}),
								pickedItem && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "dg-iteminfo",
									"data-rarity": pickedItem.rarity,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "dg-iteminfo__name",
											children: pickedItem.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
											SLOT_WORD[pickedItem.slot],
											" · ",
											rarityLabel(pickedItem.rarity),
											" · ",
											itemStats(pickedItem)
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "dg-row",
											children: [isWorn(pickedItem) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "dg-btn dg-btn--small",
												disabled: busy !== null,
												onClick: () => void run("unequip", () => backend.shopUnequip(pickedItem.slot), `Took off ${pickedItem.name}.`),
												children: "Take off"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "dg-btn dg-btn--small dg-btn--glow",
												disabled: busy !== null,
												onClick: () => void run("equip", () => backend.shopEquip(pickedItem.id), `${pickedItem.name} is on!`),
												children: "Put it on"
											}), !isWorn(pickedItem) && (salvaging === pickedItem.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
													"Salvage for ",
													salvageValue(pickedItem),
													" gems?"
												] }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													className: "dg-btn dg-btn--small dg-btn--play",
													disabled: busy !== null,
													onClick: () => {
														setSalvaging(null);
														setPicked(null);
														run("salvage", () => backend.shopSalvage(pickedItem.id), `Salvaged ${pickedItem.name}. +${salvageValue(pickedItem)} gems.`);
													},
													children: "Salvage"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													className: "dg-btn dg-btn--small dg-btn--ghost",
													autoFocus: true,
													onClick: () => setSalvaging(null),
													children: "Keep it"
												})
											] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												className: "dg-btn dg-btn--small dg-btn--ghost",
												disabled: busy !== null,
												onClick: () => setSalvaging(pickedItem.id),
												children: [
													"Salvage · ",
													salvageValue(pickedItem),
													" gems"
												]
											}))]
										})
									]
								}),
								progress.bag.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "dg-dim",
									children: "No treasure yet. Open chests in the caves to find some!"
								}) : spare.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "dg-dim",
									children: "You’re wearing everything you have. Open chests to find more!"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "dg-bag",
									"aria-label": "Your bag",
									children: spare.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "dg-slot",
										"data-rarity": i.rarity,
										"aria-pressed": picked === i.id,
										onClick: () => {
											setPicked(picked === i.id ? null : i.id);
											setSalvaging(null);
										},
										"aria-label": `${i.name}, ${rarityLabel(i.rarity)}. ${itemStats(i)}`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemIcon, {
												slot: i.slot,
												tier: i.tier,
												rarity: i.rarity,
												size: 40
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "dg-slot__word",
												"aria-hidden": "true",
												children: rarityLabel(i.rarity)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												"aria-hidden": "true",
												children: i.name
											})
										]
									}) }, i.id))
								})
							]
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
				title: `Buy ${UPGRADES.find((u) => u.id === asked.upgrade)?.name ?? "it"}?`,
				note: `A right answer buys it for ${priceOf(camp, asked.upgrade) ?? ""} gems.`,
				spot: "deepglow",
				onClose: () => {
					setAsked(null);
					setMessage({
						text: "No problem. Your gems are safe.",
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
					const id = asked.upgrade;
					setAsked(null);
					if (res.correct) setMessage({
						text: `You got ${UPGRADES.find((u) => u.id === id)?.name ?? "it"}!`,
						tone: "good"
					});
					else setMessage((m) => m ?? {
						text: `Not quite. ${res.fact ? `${res.fact}. ` : ""}Want to try again?`,
						tone: "bad",
						retry: id
					});
				}
			})
		]
	});
}
//#endregion
//#region src/games/deepglow/HowToPlay.tsx
/** How to play, on its own page. Every number is read from the game's settings (shared/deepglow via words.ts). */
var RARITIES = [
	"common",
	"magic",
	"rare",
	"epic"
];
function HowToPlay({ onBack, onReplayGuide, busy = false, talk }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "dg-howto",
		"aria-labelledby": "dg-how-h",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "dg-top",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "dg-top__title",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "dg-how-h",
					className: "dg-logo",
					tabIndex: -1,
					ref: heading,
					children: "How to play"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dg-top__buttons",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "dg-btn dg-btn--ghost",
					disabled: busy,
					onClick: onReplayGuide,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PipFace, { size: 26 }), " Replay the guide"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "dg-btn",
					"data-key": "enter esc",
					onClick: onBack,
					children: "Back"
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "dg-howto__body",
			children: howToPlay().map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "dg-howto__card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "dg-h3",
						children: [h.title, talk && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dg-say",
							"aria-label": `Read “${h.title}” to me`,
							onClick: () => talk(h.text),
							children: "🔈"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: h.text }),
					h.id === "loot" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "dg-rarities",
						"aria-label": "Treasure kinds",
						children: RARITIES.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							style: { color: RARITY_COLOUR[r] },
							children: rarityLabel(r)
						}, r))
					}),
					h.id === "floors" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "dg-howto__floors",
						children: FLOORS.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [f.name, "."] }),
							" ",
							f.news
						] }, f.id))
					}),
					h.id === "floors" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [DEEPER_WORDS.title, "."] }),
						" ",
						DEEPER_WORDS.howTo
					] })
				]
			}, h.id))
		})]
	});
}
//#endregion
//#region src/games/deepglow/HubButtons.tsx
/**
* Deepglow covers the whole window, over the hub's bar (docs/game-guide/3-files-and-clashes.md "Full window"), so the
* way back to the hub and the sound switch sit on the game's own screens.
*/
function HubButtons() {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "dg-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "dg-btn dg-btn--ghost dg-hubbtn",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), " Hub"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MusicButton, { className: "dg-btn dg-btn--ghost dg-hubbtn" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "dg-btn dg-btn--ghost dg-hubbtn",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "dg-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "dg-btn dg-btn--ghost dg-hubbtn" })
		]
	});
}
//#endregion
//#region src/games/deepglow/MapScreen.tsx
/**
* The cave map (docs/DEEPGLOW-PLAN.md section 1): a path winding down through the three caves (Mossglow Caves, Crystal Deep,
* Ember Depths) with the 12 floors as stops. Open stops glow, cleared ones show their medal, the next one waits for tomorrow
* when one new floor has opened today, and a bouncing "Play" pip marks where to go. The next-step line always says one thing to do.
* A "Deeper" row (locked until floor 12 is cleared) of the same three caves (darker) shows the 12 deeper floors, opening one a day too.
*/
var MEDAL_WORD = {
	gold: "Gold",
	silver: "Silver",
	bronze: "Bronze"
};
/**
* Where the four stops of each cave sit on its painting (percent of the painted board, which is 3:2 like back/cave-<cave>.webp).
* The paintings wind a stone path left to right in a wave with four round landings: tune these to sit on the landings.
* The deeper row uses the same paintings, so the same spots.
*/
var CAVE_SPOTS = {
	1: [
		{
			x: 14,
			y: 36
		},
		{
			x: 37,
			y: 45
		},
		{
			x: 60,
			y: 52
		},
		{
			x: 83,
			y: 58
		}
	],
	2: [
		{
			x: 14,
			y: 46
		},
		{
			x: 37,
			y: 55
		},
		{
			x: 60,
			y: 53
		},
		{
			x: 83,
			y: 60
		}
	],
	3: [
		{
			x: 14,
			y: 52
		},
		{
			x: 37,
			y: 56
		},
		{
			x: 60,
			y: 56
		},
		{
			x: 83,
			y: 52
		}
	]
};
/** A smooth wave from one stop to the next (level at each landing), in the board's 0-100 box. */
var segment = (a, b) => {
	const dx = (b.x - a.x) * .55;
	return `M ${a.x} ${a.y} C ${a.x + dx} ${a.y}, ${b.x - dx} ${b.y}, ${b.x} ${b.y}`;
};
/** The flavour half of a cave line ("Mossglow Caves: soft green moss…" → "Soft green moss…"): the banner already names the cave. */
var flavour = (line) => {
	const rest = line.replace(/^[^:]{1,40}:\s*/, "");
	return rest.charAt(0).toUpperCase() + rest.slice(1);
};
function MapScreen({ loaded, gentle, onGentle, onPlay, onCamp, onHowTo, busy, error, voice, talk }) {
	const { progress, today, unlimited } = loaded;
	const double = loaded.double === true;
	const p = progress;
	const step = nextStep(p, today, unlimited, double);
	(0, import_react.useEffect)(() => talk?.(step), [step, talk]);
	const open = (n) => floorOpen(p, n, today, unlimited, double);
	const next = ALL_FLOORS.find((f) => floorRecord(p, f.id).clears === 0 && open(f.n));
	const tomorrow = loaded.opensTomorrow ? ALL_FLOORS.find((f) => !open(f.n)) : void 0;
	const deeperIsOpen = deeperOpen(p);
	const never = progress.runs === 0 && FLOORS.every((f) => floorRecord(p, f.id).clears === 0);
	const goldCount = golds(p);
	const canGentle = !loaded.gentle;
	const back = screenUrl("map", true);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "dg-map",
		"aria-labelledby": "dg-map-h",
		style: back ? { ["--dg-back"]: `url(${back})` } : void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "dg-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dg-top__title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							id: "dg-map-h",
							className: "dg-logo",
							children: ["Deep", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "glow" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "dg-next",
							role: "status",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PipFace, { size: 28 }),
								" ",
								loaded.goesLeft === 0 ? "That’s all your runs for today. Come back tomorrow!" : step
							]
						}),
						loaded.goesLeft !== null && loaded.goesLeft > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "dg-goes",
							children: [
								loaded.goesLeft,
								" ",
								loaded.goesLeft === 1 ? "run" : "runs",
								" left today"
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dg-top__buttons",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "dg-wallet",
							"aria-label": `${progress.gems} gems to spend, ${goldCount} of ${FLOORS.length} gold medals`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "dg-ico dg-ico--gem",
								"aria-hidden": "true"
							}), progress.gems] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "dg-ico dg-ico--medal",
									"aria-hidden": "true"
								}),
								goldCount,
								"/",
								FLOORS.length
							] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dg-btn",
							"data-key": "c",
							onClick: onCamp,
							disabled: never,
							children: "Camp"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dg-btn dg-btn--ghost",
							"data-key": "i",
							onClick: onHowTo,
							children: "How to play"
						}),
						voice?.available && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dg-btn dg-btn--ghost",
							"aria-pressed": voice.on,
							onClick: () => voice.setOn(!voice.on),
							children: voice.on ? "🗣️ Voice on" : "🔈 Voice off"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})
					]
				})]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "dg-error",
				role: "alert",
				children: error
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "dg-caves",
				children: CAVES.map((cave) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CavePanel, {
					cave,
					floors: FLOORS.filter((f) => f.cave === cave.n),
					line: CAVE_LINE[cave.n],
					p,
					open,
					next,
					tomorrow,
					never,
					busy,
					onPlay
				}, cave.n))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "dg-deeper",
				"data-locked": deeperIsOpen ? void 0 : "",
				"aria-labelledby": "dg-deeper-h",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "dg-deeper__head",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							id: "dg-deeper-h",
							className: "dg-deeper__title",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "dg-deeper__ribbon",
								children: DEEPER_WORDS.title
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "dg-deeper__line",
							children: deeperIsOpen ? DEEPER_WORDS.line : DEEPER_WORDS.locked
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "dg-wallet",
							"aria-label": `${deeperGolds(p)} of ${DEEPER.length} deeper gold medals`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "dg-ico dg-ico--medal",
									"aria-hidden": "true"
								}),
								deeperGolds(p),
								"/",
								DEEPER.length
							] })
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "dg-caves",
					children: CAVES.map((cave) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CavePanel, {
						cave,
						floors: DEEPER.filter((f) => f.cave === cave.n),
						line: DEEPER_WORDS.cave[cave.n],
						p,
						open,
						next,
						tomorrow,
						never,
						busy,
						onPlay,
						deep: true
					}, cave.n))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dg-mapfoot",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "dg-gentle",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: gentle || loaded.gentle,
						disabled: !canGentle,
						onChange: (e) => onGentle(e.target.checked)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Gentle mode 🪶" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: canGentle ? "Slower, softer critters. Gold needs normal mode." : "Your teacher has gentle mode on for the class." })] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "dg-mapfoot__note",
					children: unlimited ? "♾️ Unlimited today: the next floor opens as soon as you clear one." : double ? "2️⃣ Double Turns Day: two new floors and twice the runs today." : "One new floor opens each day. Replays are always free."
				})]
			})
		]
	});
}
/** One cave's panel: its painting with four stone stops on a glowing path (the deeper row uses the same panels, darker and cooler). */
function CavePanel({ cave, floors, line, p, open, next, tomorrow, never, busy, onPlay, deep = false }) {
	const cleared = floors.filter((f) => floorRecord(p, f.id).clears > 0).length;
	const locked = !floors.some((f) => open(f.n));
	const spots = CAVE_SPOTS[cave.n] ?? CAVE_SPOTS[1];
	const art = caveName(cave.n);
	const big = artUrl(`back/cave-${art}`);
	const small = artUrl(`back/cave-${art}-800`);
	const title = deep ? DEEPER_WORDS.caveName[cave.n] : cave.name;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `dg-cave dg-cave--${cave.n}${deep ? " dg-cave--deep" : ""}`,
		"data-locked": locked || void 0,
		"aria-label": `${title}, ${cleared} of ${floors.length} floors cleared`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "dg-cave__head",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "dg-cave__name",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "dg-cave__ribbon",
						children: title
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "dg-cave__count",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "dg-cave__medals",
						"aria-hidden": "true",
						children: floors.map((f) => {
							const m = floorRecord(p, f.id).medal;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `dg-cave__pip${m ? ` dg-cave__pip--${m}` : ""}` }, f.id);
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "dg-cave__tally",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "dg-ico dg-ico--gem",
								"aria-hidden": "true"
							}),
							cleared,
							"/",
							floors.length
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dg-cave__board",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "dg-cave__rock",
						"aria-hidden": "true",
						children: (big || small) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							className: "dg-cave__img",
							alt: "",
							decoding: "async",
							loading: "lazy",
							src: small ?? big,
							srcSet: small && big ? `${small} 800w, ${big} 1536w` : void 0,
							sizes: "(max-width: 960px) 100vw, 34vw",
							onError: (e) => {
								e.currentTarget.hidden = true;
							}
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "dg-cave__shade",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
						className: "dg-cave__trace",
						viewBox: "0 0 100 100",
						preserveAspectRatio: "none",
						"aria-hidden": "true",
						children: spots.slice(1).map((b, i) => {
							const to = floors[i + 1];
							const lit = to && floorRecord(p, to.id).clears > 0 ? "done" : to && open(to.n) ? "open" : "locked";
							const d = segment(spots[i], b);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
								className: `dg-trace dg-trace--${lit}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
									d,
									className: "dg-trace__glow",
									vectorEffect: "non-scaling-stroke"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
									d,
									className: "dg-trace__core",
									vectorEffect: "non-scaling-stroke"
								})]
							}, i);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "dg-stops",
						children: floors.map((f, i) => {
							const rec = floorRecord(p, f.id);
							const isOpen = open(f.n);
							const isNext = next?.n === f.n;
							const isTomorrow = tomorrow?.n === f.n;
							const state = rec.clears > 0 ? "done" : isOpen ? "open" : isTomorrow ? "tomorrow" : "locked";
							const tapHere = isNext && never && f.n === 1;
							const name = f.name.replace(/^Boss: /, "").replace(/^Deeper: /, "");
							const shown = f.base ?? f.n;
							const key = !deep && f.n <= 9 ? String(f.n) : "";
							const spot = spots[i] ?? spots[spots.length - 1];
							const face = f.boss ? artUrl(`bosses/${f.boss}`) : void 0;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "dg-stop",
								style: {
									left: `${spot.x}%`,
									top: `${spot.y}%`
								},
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "dg-stopbtn",
									"data-state": state,
									"data-next": isNext || void 0,
									"data-boss": f.boss ? true : void 0,
									"data-medal": rec.medal ?? void 0,
									"data-key": [key, isNext ? "enter" : ""].filter(Boolean).join(" ") || void 0,
									disabled: !isOpen || busy,
									onClick: () => onPlay(f.n),
									"aria-label": `${deep ? "Deeper floor" : "Floor"} ${shown}, ${name}${f.boss ? ", boss" : ""}${isOpen ? "" : isTomorrow ? ", opens tomorrow" : ", locked"}${rec.medal ? `, ${MEDAL_WORD[rec.medal]} medal` : ""}`,
									children: [
										isNext && !tapHere && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "dg-stopbtn__pip",
											"aria-hidden": "true",
											children: ["Play ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "dg-stopbtn__arrow",
												children: "▼"
											})]
										}),
										tapHere && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "dg-tapplay",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "dg" }), " Tap to go down"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "dg-stopbtn__dot",
											"aria-hidden": "true",
											children: [
												key && isOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: key }),
												face && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													className: "dg-stopbtn__face",
													src: face,
													alt: "",
													decoding: "async",
													loading: "lazy"
												}),
												!f.boss && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "dg-stopbtn__n",
													children: shown
												}),
												rec.medal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `dg-medal dg-medal--${rec.medal}` }),
												state === "locked" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "dg-stopbtn__badge dg-stopbtn__badge--lock",
													children: "🔒"
												}),
												state === "tomorrow" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "dg-stopbtn__badge dg-stopbtn__badge--moon",
													children: "🌙"
												}),
												f.boss && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "dg-stopbtn__boss",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "dg-stopbtn__bossn",
														children: shown
													}), " Boss"]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "dg-stopbtn__label",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "dg-stopbtn__name",
													children: name
												}),
												state === "done" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "dg-stopbtn__line",
													children: [Math.round(rec.best * 100), "% popped"]
												}),
												state === "open" && !tapHere && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "dg-stopbtn__line dg-stopbtn__go",
													children: isNext ? "Go down!" : "Open"
												}),
												state === "tomorrow" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "dg-stopbtn__line",
													children: "Opens tomorrow"
												})
											]
										})
									]
								})
							}, f.id);
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "dg-cave__line",
				children: flavour(line)
			})
		]
	});
}
//#endregion
//#region src/games/deepglow/ResultsScreen.tsx
/**
* The results (docs/DEEPGLOW-PLAN.md): the medal slams in, the gems count up, how many Gloomlings were popped, the treasure
* found and what opened. Everything here is the server's: it replayed the run. A run where the hero fainted has no medal, keeps
* its gems and treasure, and says so kindly.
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
var pct = (x) => `${Math.round(x * 100)}%`;
function ResultsScreen({ reply, floor, gentle, maths, today, unlimited, double = false, onNext, onAgain, onCamp, onMap, talk }) {
	const def = floorByN(floor) ?? FLOORS[0];
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		heading.current?.focus();
		if (!reply) return talk?.(RESULT_LINES.notChecked);
		const u = reply.unlocks;
		if (reply.outcome === "fainted") return talk?.(RESULT_LINES.fainted);
		talk?.(u.floorTomorrow ? RESULT_LINES.tomorrow : u.newFloor ? RESULT_LINES.newFloor : u.newGold ? RESULT_LINES.newGold : reply.medal ? MEDAL_LINE[reply.medal] : "");
	}, []);
	const gems = useCountUp(reply?.gems ?? 0, 600);
	if (!reply) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "dg-results",
		"aria-labelledby": "dg-res-h",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "dg-results__card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "dg-res-h",
					className: "dg-h",
					tabIndex: -1,
					ref: heading,
					children: floorTitle(def)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dg-pipnote",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PipFace, { size: 56 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: RESULT_LINES.notChecked })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dg-row dg-row--end",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "dg-btn dg-btn--play dg-btn--big",
						"data-key": "enter",
						onClick: onAgain,
						children: "Try again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "dg-btn dg-btn--ghost",
						"data-key": "esc",
						onClick: onMap,
						children: "Map"
					})]
				})
			]
		})
	});
	const { unlocks } = reply;
	const fainted = reply.outcome === "fainted";
	const rate = reply.poppable > 0 ? reply.popped / reply.poppable : 1;
	const nextFloor = !fainted && floor < ALL_FLOORS.length && floorOpen(reply.progress, floor + 1, today, unlimited, double) ? floorByN(floor + 1) : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "dg-results",
		"aria-labelledby": "dg-res-h",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "dg-results__rays",
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "dg-results__card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					id: "dg-res-h",
					className: "dg-h",
					tabIndex: -1,
					ref: heading,
					children: [
						floorTitle(def),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: fainted ? "dg-results__faint" : "dg-results__done",
							children: fainted ? "Pip pulled you out" : "cleared!"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dg-results__top",
					children: [reply.medal ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `dg-bigmedal dg-bigmedal--${reply.medal}`,
						role: "img",
						"aria-label": `${MEDAL_WORD[reply.medal]} medal`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: MEDAL_WORD[reply.medal] })
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "dg-pipnote",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PipFace, { size: 64 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: RESULT_LINES.fainted })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "dg-results__gems",
							"aria-label": `${reply.gems} gems collected`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "dg-ico dg-ico--gem",
									"aria-hidden": "true"
								}),
								gems,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: " gems" }),
								gentle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									title: "Gentle mode",
									"aria-label": "Gentle mode",
									children: " 🪶"
								})
							]
						}),
						unlocks.newGold && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "dg-party",
							children: ["🥇 ", RESULT_LINES.newGold]
						}),
						unlocks.newBest && !unlocks.firstClear && !unlocks.newGold && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "dg-party",
							children: ["⭐ ", RESULT_LINES.newBest]
						}),
						unlocks.bossDown && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "dg-party",
							children: "👑 Boss beaten!"
						}),
						gentle && !fainted && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "dg-dim",
							children: "Gentle mode clear. Gold needs normal mode."
						})
					] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dg-results__cols",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "dg-table",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", {
							className: "dg-sr",
							children: "How the run went"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								children: "Gloomlings popped"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [
								reply.popped,
								" of ",
								reply.poppable,
								" (",
								pct(rate),
								")"
							] })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								children: "Health left"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: Math.max(0, Math.round(reply.hpLeft)) })] }),
							maths && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								children: "Treasure found"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: reply.loot.length })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "dg-table__total",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "row",
									children: "Gems banked"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: ["+", unlocks.gemsBanked] })]
							})
						] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "dg-found",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "dg-ico dg-ico--gem",
									"aria-hidden": "true"
								}),
								" You have ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: reply.progress.gems }),
								" gems to spend"
							] }),
							reply.loot.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: RESULT_LINES.loot }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "dg-found__loot",
								children: reply.loot.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemIcon, {
									slot: it.slot,
									tier: it.tier,
									rarity: it.rarity,
									size: 40
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									it.name,
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "dg-dim",
										children: [
											"(",
											rarityLabel(it.rarity),
											")"
										]
									})
								] })] }, it.id))
							})] }),
							unlocks.salvaged > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								"Your bag was full, so ",
								unlocks.salvaged,
								" ",
								unlocks.salvaged === 1 ? "item was" : "items were",
								" salvaged for ",
								unlocks.salvageGems,
								" gems."
							] }),
							unlocks.replay && !unlocks.capped && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								"Replay: you keep a quarter of the gems (",
								unlocks.gemsBanked,
								" of ",
								unlocks.gemsEarned,
								"). New floors pay in full."
							] }),
							unlocks.capped && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Today’s replay gems are used up" }),
								", so this run banked ",
								unlocks.gemsBanked,
								". They come back tomorrow, and new floors always pay in full."
							] }),
							!fainted && rate < .6 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "dg-dim",
								children: [
									"Pop ",
									pct(.6),
									" of the Gloomlings for silver."
								]
							}),
							!fainted && rate >= .6 && reply.medal !== "gold" && !gentle && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "dg-dim",
								children: [
									"Pop ",
									pct(.85),
									" and keep ",
									pct(.5),
									" of your health for gold."
								]
							})
						]
					})]
				}),
				(unlocks.newFloor || unlocks.floorTomorrow) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dg-unlocks",
					role: "status",
					children: [
						unlocks.newFloor && !unlocks.floorTomorrow && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["🗺️ ", RESULT_LINES.newFloor] }),
						unlocks.floorTomorrow && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["🌙 ", RESULT_LINES.tomorrow] }),
						unlocks.firstClear && def.n === FLOORS.length && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["🕳️ ", DEEPER_WORDS.unlocked] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dg-row dg-row--end",
					children: [
						nextFloor && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "dg-btn dg-btn--play dg-btn--big",
							"data-key": "enter",
							onClick: () => onNext(nextFloor.n),
							children: ["Next floor: ", nextFloor.name.replace(/^Deeper: /, nextFloor.base !== void 0 ? `Deeper ${nextFloor.base}, ` : "")]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: nextFloor ? "dg-btn" : "dg-btn dg-btn--play dg-btn--big",
							"data-key": nextFloor ? "a" : "enter",
							onClick: onAgain,
							children: fainted ? "Try again" : "Play again"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dg-btn",
							"data-key": "c",
							onClick: onCamp,
							children: "Camp"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dg-btn dg-btn--ghost",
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
//#endregion
//#region src/games/deepglow/hints.ts
/**
* Which of Pip's first-time tips a pupil has had (words.ts PIP). Nothing is saved for this: a tip counts as seen once the save
* shows the pupil has done the thing (so an old save works as it is), and during a session the screens remember what they showed
* (useSeenKinds). Keys: chest, door, stairs, skills, potion, health, boss (PlayScreen) and camp, loot, shop (Camp).
*/
/** The tips already had, from what the pupil has done. */
function hintsSeenFrom(p) {
	const out = [];
	if (p.chests > 0) out.push("chest");
	if (floorsCleared(p) > 0) out.push("door", "stairs", "camp");
	if (p.runs >= 2) out.push("skills");
	if (p.runs >= 3) out.push("potion", "health");
	if (bossesBeaten(p) > 0) out.push("boss");
	if (p.upgrades > 0) out.push("shop");
	return out;
}
//#endregion
//#region src/games/deepglow/voiceLines.ts
/**
* Every line Bella says in Deepglow (a clip each: public/voice/deepglow/<slug>.mp3, recorded by
* `python3 -I scripts/voice-clips.py deepglow` once the clips are made). Built from words.ts, the same words the screens show.
*/
function allVoiceLines() {
	const lines = [
		...Object.values(PIP),
		...Object.values(SHORT),
		...Object.values(BOSSES).map((b) => b.name),
		...CAVES.map((c) => c.name),
		...Object.values(CAVE_LINE),
		...FLOORS.map((f) => f.name),
		...FLOORS.map((f) => f.news),
		...Object.values(MEDAL_LINE),
		...Object.values(RESULT_LINES),
		...howToPlay().map((h) => h.text),
		...nextStepLines(),
		...DEEPER.map((f) => f.name),
		...DEEPER.map((f) => f.news),
		DEEPER_WORDS.line,
		DEEPER_WORDS.howTo,
		DEEPER_WORDS.unlocked,
		DEEPER_WORDS.locked,
		...Object.values(DEEPER_WORDS.cave)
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
//#region src/games/deepglow/DeepglowGame.tsx
/**
* Deepglow: the map, the hero pick, the camp, How to play, the run and the results (docs/DEEPGLOW-PLAN.md). Everything sits in
* one full-window layer (`.dg-window`) over the hub. The game only talks to the backend it is given: the school's server in the
* hub (./backend.ts), the trial one in the preview (./trial.ts).
*
* The way in: tap a floor on the map. The first time, pick a hero; then the camp (equip, buy, swap hero) and Go down.
*/
var GENTLE_KEY = "deepglow-gentle";
var readGentle = () => {
	try {
		return localStorage.getItem(GENTLE_KEY) === "1";
	} catch {
		return false;
	}
};
/** The floor "Go down" goes to from the camp: the first open one not yet cleared, else the furthest open one. */
function goDownFloor(p, today, unlimited, double) {
	const fresh = ALL_FLOORS.find((f) => floorRecord(p, f.id).clears === 0 && floorOpen(p, f.n, today, unlimited, double));
	if (fresh) return fresh.n;
	return [...ALL_FLOORS].reverse().find((f) => floorOpen(p, f.n, today, unlimited, double))?.n ?? 1;
}
function DeepglowGame({ backend, extra, onServer = false }) {
	const [screen, setScreen] = (0, import_react.useState)("map");
	const rootRef = (0, import_react.useRef)(null);
	useGameKeys(rootRef, screen !== "play");
	const [loaded, setLoaded] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const [gentle, setGentle] = (0, import_react.useState)(readGentle);
	const [run, setRun] = (0, import_react.useState)(null);
	/** The floor picked on the map (the camp's Go down), and the floor being played. */
	const [chosen, setChosen] = (0, import_react.useState)(null);
	const [floor, setFloor] = (0, import_react.useState)(1);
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
	const initialSeen = (0, import_react.useMemo)(() => loaded ? hintsSeenFrom(loaded.progress) : [], [loaded === null]);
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
	const begin = async (n, replayGuide = false) => {
		setBusy(true);
		setError(null);
		try {
			const def = floorByN(n) ?? FLOORS[0];
			const r = await backend.start(def.id, gentle || loaded?.gentle === true);
			const p = loaded?.progress;
			setGuide(n === 1 && (replayGuide || !!p && !p.guideDone && p.runs === 0 && floorRecord(p, def.id).clears === 0));
			setRun(r);
			setReply(null);
			setLoaded((l) => l && l.goesLeft !== null ? {
				...l,
				goesLeft: Math.max(0, l.goesLeft - 1)
			} : l);
			setFloor(n);
			setScreen("play");
		} catch (e) {
			setError(e instanceof Error && e.message ? e.message : "Couldn’t start that floor. Please try again.");
			setScreen("map");
		}
		setBusy(false);
	};
	/** A floor tapped on the map: the hero pick the first time, then the camp. */
	const pickFloor = (n) => {
		setChosen(n);
		setError(null);
		setScreen(loaded && fixCamp(loaded.progress.camp).heroesPicked ? "camp" : "heropick");
	};
	const pickHero = async (hero) => {
		setBusy(true);
		try {
			setProgress(await backend.shopHero(hero));
			setScreen("camp");
		} catch (e) {
			setError(e instanceof Error && e.message ? e.message : "Couldn’t pick that hero. Please try again.");
		}
		setBusy(false);
	};
	const guideDone = () => {
		backend.guideDone().then(setProgress, () => void 0);
	};
	const toMap = () => {
		setScreen("map");
		reload();
	};
	if (failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, {
		rootRef,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "dg-root dg-root--text",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "dg-error",
				role: "alert",
				children: "Deepglow couldn’t load."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dg-row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "dg-btn dg-btn--play",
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
			className: "dg-root dg-root--text",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "dg-loading",
				role: "status",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "dg-loading__lamp",
					"aria-hidden": "true",
					children: "🏮"
				}), "Lighting the lantern…"]
			})
		})
	});
	if (!loaded.enabled) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, {
		rootRef,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "dg-root dg-root--text",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "dg-error",
				role: "status",
				children: "Deepglow isn’t switched on for your class yet."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})]
		})
	});
	const progress = loaded.progress;
	const double = loaded.double === true;
	const downTo = chosen !== null && floorOpen(progress, chosen, loaded.today, loaded.unlimited, double) ? chosen : goDownFloor(progress, loaded.today, loaded.unlimited, double);
	const downDef = floorByN(downTo) ?? FLOORS[0];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, {
		rootRef,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "dg-root",
			"data-screen": screen,
			children: [
				screen === "map" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapScreen, {
					loaded,
					gentle,
					onGentle: chooseGentle,
					onPlay: pickFloor,
					busy,
					error,
					onCamp: () => {
						setChosen(null);
						setScreen(fixCamp(progress.camp).heroesPicked ? "camp" : "heropick");
					},
					onHowTo: () => setScreen("howto"),
					voice,
					talk
				}), extra?.({ reload })] }),
				screen === "heropick" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroPick, {
					onPick: (h) => void pickHero(h),
					busy,
					talk
				}), error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "dg-error",
					role: "alert",
					children: error
				})] }),
				screen === "camp" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camp, {
					progress: loaded.progress,
					backend,
					firstTime: progress.runs === 0,
					onProgress: setProgress,
					onBack: toMap,
					mathsOn: loaded.maths,
					talk,
					tipSeen: tips.has,
					markTip: tips.mark,
					nextLine: nextStep(progress, loaded.today, loaded.unlimited, double),
					goDownLabel: floorTitle(downDef),
					onGoDown: () => void begin(downTo)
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
					onLeave: () => {
						setRun(null);
						toMap();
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
					floor,
					gentle: run.gentle,
					maths: run.maths,
					today: loaded.today,
					unlimited: loaded.unlimited,
					double,
					talk,
					onNext: (n) => void begin(n),
					onAgain: () => void begin(floor),
					onCamp: () => {
						setChosen(null);
						setScreen("camp");
					},
					onMap: toMap
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: ["deepglow"],
					watch: reply?.reply ?? null,
					off: !onServer
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["deepglow"],
					watch: reply?.reply ?? null,
					off: !onServer
				})
			]
		})
	});
}
/** Deepglow covers the whole window, over the hub's bar (docs/game-guide/3-files-and-clashes.md "Full window"). */
function Window({ children, rootRef }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "dg-window",
		ref: rootRef,
		children
	});
}
//#endregion
//#region src/games/deepglow/backend.ts
/**
* What Deepglow's screens ask of the server: the calls of the `deepglow` function, exactly as shared/deepglow/server.ts reads
* them (`body.type`). The real school server is `liveDeepglow` below (the named functions at the foot use it); the preview's trial
* backend runs the very same rules in the browser and implements the same `DeepglowBackend`. Nothing that counts is decided here:
* the server marks every answer and replays the floor's inputs.
*/
/** A refusal or failure, with words a child (or their teacher) can be shown. */
var DeepglowError = class extends Error {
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
		throw new DeepglowError(typeof r.body.error === "string" ? r.body.error : "Something went wrong. Please try again soon.", typeof r.body.code === "string" ? r.body.code : void 0);
	}
	const progress = (r) => r.progress;
	return {
		load: async () => await ask({ type: "load" }),
		start: async (floor, gentle) => await ask({
			type: "start",
			floor,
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
				if (e instanceof DeepglowError && (e.code === "not-done" || e.code === "too-fast")) return null;
				throw e;
			}
		},
		shopAsk: async (upgrade) => await ask({
			type: "shop",
			ask: upgrade
		}),
		shopAnswer: async (value, ms) => await ask({
			type: "shop",
			answer: value,
			ms
		}),
		shopEquip: async (itemId) => progress(await ask({
			type: "shop",
			equip: itemId
		})),
		shopUnequip: async (slot) => progress(await ask({
			type: "shop",
			unequip: slot
		})),
		shopSalvage: async (itemId) => progress(await ask({
			type: "shop",
			salvage: itemId
		})),
		shopSalvageAll: async () => progress(await ask({
			type: "shop",
			salvageAll: true
		})),
		shopHero: async (hero) => progress(await ask({
			type: "shop",
			hero
		})),
		guideDone: async () => progress(await ask({ type: "guide" }))
	};
}
/** The real school server. */
var liveDeepglow = fromServer((body) => askGameFunction("deepglow", body, "Deepglow couldn’t be reached. Check the internet and try again.", 2e4));
//#endregion
//#region src/games/deepglow/DeepglowPlay.tsx
/**
* Deepglow in the hub, on the school's `deepglow` server function (./backend.ts). The preview plays the same screens on the
* browser-only trial backend instead (./trial.ts).
*/
function DeepglowPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeepglowGame, {
		backend: liveDeepglow,
		onServer: true
	});
}
//#endregion
export { DeepglowPlay };

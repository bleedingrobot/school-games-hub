import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { $n as CRAZY_START, Ar as PHOENIX_KEEP, Br as SLOW_SPEED, Cr as NEW_SHOP_EASY_SHARE, Dr as PET_BONUS, Er as PETS, Fr as RECIPE_COST, Gr as SUN_UPGRADES, Hr as STONE_DIVISOR, Ir as RECIPE_X, Jn as ALL_BUBBLES, Kn as livePotion, Lr as SEASONAL_BUBBLES, Mr as QUICK_BREWS, Nr as RARE_BUBBLES, Or as PET_LEVELS, Pr as RECIPE_AT, Qn as COST_GROWTH, Rr as SHOP_SPELLS, Sr as NEW_MAKER_KINDS, Tr as NIGHT_SPEED, Ur as SUNCOIN_EACH, Vr as STONE_BONUS, Wr as SUNFIRE_EACH, Xn as CHARMS, Yn as BURST_EVERY, Zn as CLOVER_ANSWERS, _r as MAKERS, ar as DECOR, br as NEST_WARMTH, cr as FROST_STAY, dr as HEADSTART, er as CRAZY_TIME, fr as LAB_BONUS, gr as LONGRUSH_EXTRA, hr as LAB_POTIONS, ir as CUSTOMERS, jr as POINTS, kr as PET_LEVEL_BONUS, lr as GAME_BUBBLES, mr as LAB_INGREDIENTS, nr as CRYSTAL_COST, or as FAST_MAX, pr as LAB_GENIUS_BONUS, qn as PotionError, rr as CRYSTAL_NAMES, sr as FRONTS, tr as CRYSTAL_AT, ur as GIFT_TIMES, vr as MILESTONES, wr as NIGHT_CAP, xr as NET_EVERY, yr as MOON_MAGNET, zr as SLOW_CAP } from "./registry-CrLE76EO.js";
import { r as nzDate } from "./dayArc-D4VWiOnm.js";
import { n as TurnPhoneCard, t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { i as speak } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { t as MusicButton } from "./GameMusic-D725CURl.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { E as hasUnlock, a as century_tower_default, i as century_lantern_default, n as useCenturyDays, o as century_tower_800_default, t as CenturyLock } from "./unlocks-BMuyowh_.js";
//#region shared/potion/engine.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
new Set(DECOR.map((d) => d.id));
new Set(FRONTS.map((f) => f.id));
/** Moonstones the pupil can spend now: earned minus spent. Spending never changes speed. */
var stonesToSpend = (shop) => Math.max(0, shop.stones + (shop.bonusStones ?? 0) - shop.spent);
/** Buys a decoration with moonstones. Null for an unknown id, one already owned, or one the pupil can't afford. */
function buyDecor(shop, id) {
	const d = DECOR.find((x) => x.id === id);
	if (!d || shop.decor.includes(id) || stonesToSpend(shop) < d.cost || !decorOnSale(d, shop.at)) return null;
	return {
		...shop,
		owned: [...shop.owned],
		spent: shop.spent + d.cost,
		decor: [...shop.decor, id]
	};
}
/** Is a decoration on sale at `at` (ms)? Event ones only in their NZ months. */
function decorOnSale(d, at) {
	return !d.months || d.months.includes(nzMonth(at));
}
/** Buys a shop front with moonstones and moves into it. Null for an unknown id, the workshop, one owned, or one too dear. */
function buyFront(shop, id) {
	const f = FRONTS.find((x) => x.id === id);
	if (!f || f.cost <= 0 || shop.fronts.includes(id) || stonesToSpend(shop) < f.cost) return null;
	return {
		...shop,
		owned: [...shop.owned],
		spent: shop.spent + f.cost,
		fronts: [...shop.fronts, id],
		front: id
	};
}
/** Moves into a shop front the pupil owns (the workshop is always owned). Null if it isn't owned. */
function showFront(shop, id) {
	if (id !== "workshop" && !shop.fronts.includes(id)) return null;
	return {
		...shop,
		owned: [...shop.owned],
		front: id
	};
}
/** Hides (on = true) or shows an owned decoration. Null if it isn't owned. */
function hideDecor(shop, id, on) {
	if (!shop.decor.includes(id)) return null;
	const hidden = shop.hidden.filter((x) => x !== id);
	return {
		...shop,
		owned: [...shop.owned],
		hidden: on ? [...hidden, id] : hidden
	};
}
/** The price of the next one of a kind when you own `owned`: first cost × 1.15^owned. */
var costOf = (kind, owned) => MAKERS[kind].cost * COST_GROWTH ** owned;
/** The price of the next `n` together: first cost × 1.15^owned × (1.15^n − 1) / 0.15. */
var bulkCost = (kind, owned, n) => n <= 0 ? 0 : costOf(kind, owned) * (COST_GROWTH ** n - 1) / (COST_GROWTH - 1);
/** The most of a kind `coins` can buy: floor(log(coins × 0.15 / next price + 1) / log 1.15), never past MAX_OWNED. */
function maxAfford(kind, owned, coins) {
	if (coins <= 0 || owned >= 500) return 0;
	let n = Math.floor(Math.log(coins * (COST_GROWTH - 1) / costOf(kind, owned) + 1) / Math.log(COST_GROWTH));
	while (n > 0 && bulkCost(kind, owned, n) > coins) n--;
	while (bulkCost(kind, owned, n + 1) <= coins) n++;
	return Math.min(n, 500 - owned);
}
/** How many times a kind's coins double: once for each milestone its count has passed. */
var doublings = (owned) => MILESTONES.filter((m) => owned >= m).length;
/** What a kind's Recipes multiply it by. */
var recipeBoost = (kind, bought) => RECIPE_X[kind] ** bought;
/** Rounds to 2 figures (prices a pupil reads: 610,000 not 606,834). */
var twoFigures = (n) => {
	if (n < 100) return Math.round(n);
	const step = 10 ** (Math.floor(Math.log10(n)) - 1);
	return Math.round(n / step) * step;
};
/** The price of a kind's Recipe number `j` (0 = the first): RECIPE_COST × that kind's price at the unlock count. */
var recipeCost = (kind, j) => twoFigures(RECIPE_COST * costOf(kind, RECIPE_AT[j]));
/** The next Recipe for a kind: its number (0 = first), price, multiplier, the count that unlocks it and whether it has. Null after the last. */
function nextRecipe(shop, kind) {
	const j = shop.recipes[kind] ?? 0;
	if (j >= RECIPE_AT.length) return null;
	return {
		j,
		cost: recipeCost(kind, j),
		times: RECIPE_X[kind],
		at: RECIPE_AT[j],
		open: shop.owned[kind] >= RECIPE_AT[j]
	};
}
/** The price of a kind's Crystal number `j` (0 = the first): CRYSTAL_COST × that kind's price at the unlock count. */
var crystalCost = (kind, j) => twoFigures(CRYSTAL_COST * costOf(kind, CRYSTAL_AT[j]));
/** What a kind's Crystals multiply it by (×2 for the first, ×4 in all for two, …). */
var crystalBoost = (bought) => 2 ** bought;
/** The next Crystal for a kind (null after the last, or before shop CRYSTAL_SHOPS): its number, price, the count that unlocks it and whether it has. */
function nextCrystal(shop, kind) {
	const j = shop.crystals?.[kind] ?? 0;
	if (shop.shops < 10 || j >= CRYSTAL_AT.length) return null;
	const at = sunHas(shop, "crystalglow") ? CRYSTAL_AT[j] / 2 : CRYSTAL_AT[j];
	return {
		j,
		name: CRYSTAL_NAMES[j],
		cost: crystalCost(kind, j),
		times: crystalBoost(j + 1),
		at,
		open: shop.owned[kind] >= at
	};
}
/** Buys a kind's next Crystal. Null if there is none left, it isn't unlocked yet, or it can't be afforded. */
function buyCrystal(shop, kind) {
	const up = nextCrystal(shop, kind);
	if (!up || !up.open || shop.coins < up.cost) return null;
	const crystals = [...shop.crystals];
	crystals[kind] += 1;
	return {
		...shop,
		owned: [...shop.owned],
		crystals,
		coins: Math.max(0, shop.coins - up.cost)
	};
}
/** Buys a kind's next Recipe. Null if there is none left, it isn't unlocked yet, or it can't be afforded. */
function buyRecipe(shop, kind) {
	if (!Number.isInteger(kind) || kind < 0 || kind >= MAKERS.length) return null;
	const up = nextRecipe(shop, kind);
	if (!up || !up.open || up.cost > shop.coins * (1 + 1e-9)) return null;
	const recipes = [...shop.recipes];
	recipes[kind] += 1;
	return {
		...shop,
		owned: [...shop.owned],
		recipes,
		coins: Math.max(0, shop.coins - up.cost)
	};
}
/** What moonstones multiply everything by. */
var stoneBoost = (stones) => 1 + STONE_BONUS * stones;
/** Coins a second one kind makes at full speed. */
var kindSpeed = (shop, kind) => MAKERS[kind].rate * (shop.owned[kind] ?? 0) * 2 ** doublings(shop.owned[kind] ?? 0) * recipeBoost(kind, shop.recipes[kind] ?? 0) * crystalBoost(shop.crystals?.[kind] ?? 0) * stoneBoost(shop.stones) * shopCharm(shop) * (NEW_MAKER_KINDS.includes(kind) ? 1 + charmSum(shop, "newMakers") : 1);
/** How many times a rare bubble counts for its charm: each find, and SHINY_FINDS for a shiny one. */
var charmFinds = (shop, tier) => (shop.found?.[tier] ?? 0) + 2 * (shop.shiny?.[tier] ?? 0);
/** What all the charms of one kind add up to (a share, or seconds for rush and magic). */
var charmSum = (shop, kind) => CHARMS.reduce((sum, c, tier) => c.kind === kind ? sum + c.each * charmFinds(shop, tier) : sum, 0);
/** What the shop charms multiply every maker by. */
var shopCharm = (shop) => (1 + charmSum(shop, "shop")) * petBoost(shop) * labBoost(shop) * sunBoost(shop);
/** Pets: each kind owned makes the whole shop PET_BONUS faster (James's Dragon egg, 6 Dec 2026 NZ). */
var petBoost = (shop) => 1 + PET_BONUS * (shop.pets ?? []).filter((n) => n > 0).length + PET_LEVEL_BONUS * PETS.reduce((sum, _, i) => sum + petLevel(shop, i), 0);
/** A pet's level (0 = just hatched, PET_LEVELS.length = grown), from the right answers it has had. 0 if not owned. */
var petLevel = (shop, i) => (shop.pets?.[i] ?? 0) > 0 ? PET_LEVELS.filter((n) => (shop.petXp?.[i] ?? 0) >= n).length : 0;
/** Potion lab: each potion found makes the whole shop LAB_BONUS faster. */
var labBoost = (shop) => 1 + (sunHas(shop, "labgenius") ? LAB_GENIUS_BONUS : LAB_BONUS) * (shop.lab ?? []).filter((n) => n > 0).length;
/** Sun fire: each level makes every maker SUNFIRE_EACH faster. */
var sunLevel = (shop, id) => shop.sun?.[SUN_UPGRADES.findIndex((u) => u.id === id)] ?? 0;
/** Has the pupil bought this sunstone spell? */
var sunHas = (shop, id) => sunLevel(shop, id) > 0;
var sunBoost = (shop) => 1 + SUNFIRE_EACH * sunLevel(shop, "sunfire");
/** Sun gold: every prize (seconds-of-speed prizes and the wizard's) this many times as big. */
var prizeBoost = (shop) => 1 + SUNCOIN_EACH * sunLevel(shop, "suncoin");
/** Seconds of full speed a right answer gives: MAGIC_PER_RIGHT, and LONGBREW_SECONDS more for each Long brew level. */
var magicPerRight = (shop) => 30 + 3 * spellLevel(shop, "longbrew");
/** Seconds of magic the bottle holds (the phoenix charm adds to MAGIC_CAP). */
var magicCap = (shop) => 600 + charmSum(shop, "magic") + 60 * sunLevel(shop, "sunmagic");
/** Seconds a rush bubble brings (the moonbeam charm adds to RUSH_SECONDS). */
var rushSeconds = (shop) => 30 + (LONGRUSH_EXTRA[spellLevel(shop, "longrush")] ?? 0) + charmSum(shop, "rush");
/** Seconds of fast fingers (Quick hands adds QUICKHANDS_SECONDS a level). */
var fastSeconds = (shop) => 30 + 10 * spellLevel(shop, "quickhands");
/** Right answers to hatch a Dragon egg (Warm nest). */
var eggWarmth = (shop) => NEST_WARMTH[spellLevel(shop, "nest")] ?? NEST_WARMTH[0];
RARE_BUBBLES.findIndex((b) => b.odds > 1e3);
/** Coins a second the whole shop makes at full speed. */
var speed = (shop) => MAKERS.reduce((sum, _, i) => sum + kindSpeed(shop, i), 0);
/** Seconds of coins a right answer brings now. */
var burstSeconds = (brew) => brew > 0 ? QUICK_BREWS[Math.min(brew, QUICK_BREWS.length) - 1].seconds : 20;
/** Coins a right answer brings now. */
var burstOf = (shop) => Math.max(6 * stoneBoost(shop.stones), burstSeconds(shop.brew) * speed(shop));
function earn(shop, coins) {
	shop.coins += coins;
	shop.earned += coins;
	shop.allTime += coins;
	if (shop.earned > shop.best) shop.best = shop.earned;
}
/**
* The shop worked out to `to` (ms): full speed while it has magic, then slow speed (1%) for at most 8 hours, then
* nothing more until the next right answer. Time never goes backwards.
*
* `freeUntil` (ms): slow speed before then doesn't stop and doesn't use up the 8 hours. It is the end of a day the pupil
* got all their right answers in: they can't answer again to wake the shop, so it keeps selling until bubbles are back
* (James, 30 Nov 2026: his coins sat still at 97 with the day's 100 done).
*/
function advance(shop, to, freeUntil = 0) {
	const rs = Math.max(shop.at, shop.rushFrom);
	const re = Math.min(to, shop.rushUntil);
	if (re <= rs) return advancePlain(shop, to, freeUntil);
	return advancePlain(rushTo(advancePlain(shop, rs, freeUntil), re), to, freeUntil);
}
/** A rush from the shop's time to `to`: RUSH_TIMES full speed, magic or not (it uses up magic as full speed does). */
function rushTo(shop, to) {
	const next = {
		...shop,
		owned: [...shop.owned]
	};
	const seconds = Math.max(0, (to - shop.at) / 1e3);
	next.at = Math.max(shop.at, to);
	earn(next, 3 * speed(next) * seconds);
	next.magic = Math.max(0, next.magic - seconds);
	return next;
}
/** Seconds of rush left at `now`. */
var rushLeft = (shop, now) => now >= shop.rushFrom && now < shop.rushUntil ? (shop.rushUntil - now) / 1e3 : 0;
function advancePlain(shop, to, freeUntil = 0) {
	const next = {
		...shop,
		owned: [...shop.owned]
	};
	const seconds = Math.max(0, (to - shop.at) / 1e3);
	next.at = Math.max(shop.at, to);
	if (seconds === 0) return next;
	const fast = Math.min(seconds, next.magic);
	const slowAll = seconds - fast;
	const free = Math.min(slowAll, Math.max(0, (freeUntil - shop.at) / 1e3 - fast));
	const counted = slowAll - free;
	const slow = free + Math.min(counted, slowCap(next) - next.slowUsed);
	earn(next, speed(next) * (fast + slowSpeed(next) * Math.max(0, slow)));
	next.magic -= fast;
	if (counted > 0) next.slowUsed = Math.min(slowCap(next), next.slowUsed + counted);
	return next;
}
/** Has the shop stopped selling (no magic, its slow hours used up, and no full day keeping it open)? `shop` is worked out to now. */
var shopStopped = (shop, freeUntil = 0) => shop.magic <= 0 && shop.slowUsed >= slowCap(shop) && shop.at >= freeUntil;
/** Slow speed (no magic) and how long it lasts: Night shift (sunstone spell) makes both bigger. */
var slowSpeed = (shop) => sunHas(shop, "nightshift") ? NIGHT_SPEED : SLOW_SPEED;
var slowCap = (shop) => sunHas(shop, "nightshift") ? NIGHT_CAP : SLOW_CAP;
/** Buys `n` of a kind. Null if it can't be afforded, or the kind isn't open yet (the one before must be owned). */
function buyMakers(shop, kind, n) {
	if (!Number.isInteger(kind) || kind < 0 || kind >= MAKERS.length || !Number.isInteger(n) || n < 1) return null;
	if (!kindOpen(shop, kind) || shop.owned[kind] + n > 500) return null;
	const price = bulkCost(kind, shop.owned[kind], n);
	if (price > shop.coins * (1 + 1e-9)) return null;
	const owned = [...shop.owned];
	owned[kind] += n;
	return {
		...shop,
		owned,
		coins: Math.max(0, shop.coins - price),
		kinds: Math.max(shop.kinds, kind + 1)
	};
}
/** A kind can be bought once the kind before it is owned (the first always). */
var kindOpen = (shop, kind) => kind === 0 || shop.owned[kind - 1] > 0;
/** The next Quick brew upgrade, or null when all are bought. */
var nextBrew = (shop) => QUICK_BREWS[shop.brew] ?? null;
/** Buys the next Quick brew upgrade. Null if there is none left or it can't be afforded. */
function buyBrew(shop) {
	const up = nextBrew(shop);
	if (!up || up.cost > shop.coins * (1 + 1e-9)) return null;
	return {
		...shop,
		owned: [...shop.owned],
		coins: Math.max(0, shop.coins - up.cost),
		brew: shop.brew + 1
	};
}
/** Moonstones in all for coins made ever: floor(cube root(all-time coins / 100,000)). */
var stonesFor = (allTime) => Math.floor(Math.cbrt(Math.max(0, allTime) / STONE_DIVISOR) + 1e-9);
/** Moonstones a new shop would add now. */
var newShopGain = (shop) => Math.max(0, stonesFor(shop.allTime) - shop.stones);
/** Fewest moonstones a new shop must add: 10, and as many as you have (so it doubles them), or from Shop
* NEW_SHOP_EASY_FROM on half as many (so later shops don't each take 4 times as long). */
var newShopNeed = (shop) => Math.max(10, Math.ceil(shop.stones * ((shop.shops ?? 0) + 1 >= 15 ? NEW_SHOP_EASY_SHARE : 1)));
/** A new shop is allowed once it adds at least newShopNeed moonstones. */
var canOpenNewShop = (shop) => newShopGain(shop) >= newShopNeed(shop);
/** All-time coins needed before a new shop is allowed (for the "next new shop" bar). */
function coinsForNewShop(shop) {
	return (shop.stones + newShopNeed(shop)) ** 3 * STONE_DIVISOR;
}
/** Starts again with more moonstones: coins, makers, Quick brews and Recipes go; moonstones, Crystals, kinds, right answers and best stay. Null if not allowed. */
function openNewShop(shop) {
	if (!canOpenNewShop(shop)) return null;
	return {
		...shop,
		earned: 0,
		coins: sunHas(shop, "phoenixpurse") ? Math.floor(shop.coins * PHOENIX_KEEP) : 0,
		owned: MAKERS.map((_, i) => i < 5 ? HEADSTART[sunLevel(shop, "headstart")] ?? 0 : 0),
		brew: 0,
		recipes: sunHas(shop, "sunmemory") ? [...shop.recipes] : MAKERS.map(() => 0),
		stones: shop.stones + newShopGain(shop),
		bonusStones: shop.bonusStones + (sunHas(shop, "moonmagnet") ? Math.floor(newShopGain(shop) * MOON_MAGNET) : 0),
		shops: shop.shops + 1,
		sunstones: shop.sunstones + sunGain(shop)
	};
}
/** Sunstones the next new shop brings: from shop SUN_FROM on, the new shop's number − SUN_FROM + 1. */
var sunGain = (shop) => Math.max(0, shop.shops + 1 - 20 + 1);
/** Buys the next level of a sun upgrade with sunstones. */
function buySun(shop, id) {
	const i = SUN_UPGRADES.findIndex((u) => u.id === id);
	if (i < 0) return null;
	const cost = SUN_UPGRADES[i].costs[shop.sun[i]];
	if (cost === void 0 || shop.sunstones - shop.sunSpent < cost) return null;
	return {
		...shop,
		owned: [...shop.owned],
		sunSpent: shop.sunSpent + cost,
		sun: shop.sun.map((n, j) => j === i ? n + 1 : n)
	};
}
/** What a potion-lab mix costs now: LAB_SECONDS of full speed (no prize boost). */
var labCost = (shop) => Math.max(speed(shop) * 600, 600 / 7 * 6 * stoneBoost(shop.stones)) * (sunHas(shop, "labgenius") ? .5 : 1);
/** The potion two ingredients make (LAB_POTIONS index), or -1. */
var labPotion = (a, b) => LAB_POTIONS.findIndex((p) => p.a === a && p.b === b || p.a === b && p.b === a);
/** Mixes two ingredients: pays labCost and finds the potion. Null if it's known already or too dear. */
function mixPotion(shop, a, b) {
	const i = labPotion(a, b);
	const cost = labCost(shop);
	if (i < 0 || shop.lab[i] > 0 || shop.coins < cost) return null;
	return {
		...shop,
		owned: [...shop.owned],
		coins: shop.coins - cost,
		lab: shop.lab.map((n, j) => j === i ? 1 : n)
	};
}
/** A finished order waiting for its tip to be collected (James, 14 Dec 2026 NZ: the pupil taps it). */
var orderReady = (o) => o.done >= o.need && !o.paid;
/** Orders finished and not yet collected. */
var ordersReady = (shop) => (shop.orders?.list ?? []).filter(orderReady).length;
/** Collects a finished order's tip: its seconds of full speed, as coins. Null if it isn't ready. */
function collectOrder(shop, i) {
	const o = shop.orders?.list[i];
	if (!shop.orders || !o || !orderReady(o)) return null;
	return {
		...addCoins(shop, secondsPrize(shop, o.tip)),
		orders: {
			day: shop.orders.day,
			list: shop.orders.list.map((x, j) => j === i ? {
				...x,
				paid: true
			} : x)
		}
	};
}
/** The Monday of `day`'s week (YYYY-MM-DD): the class cauldron's week. */
function weekId(day) {
	const d = /* @__PURE__ */ new Date(`${day}T12:00:00Z`);
	d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7);
	return d.toISOString().slice(0, 10);
}
var NAMES = [
	[1e24, "septillion"],
	[1e21, "sextillion"],
	[0xde0b6b3a7640000, "quintillion"],
	[0x38d7ea4c68000, "quadrillion"],
	[0xe8d4a51000, "trillion"],
	[1e9, "billion"],
	[1e6, "million"]
];
/** A number of coins in words a pupil reads: 950, 12,400, 3.4 million, 1.25 billion. */
function coinWords(n) {
	const v = Math.floor(Math.max(0, n));
	for (const [size, name] of NAMES) if (v >= size) {
		const x = v / size;
		const digits = x >= 100 ? 0 : x >= 10 ? 1 : 2;
		return `${Number(x.toFixed(digits)).toLocaleString("en-NZ")} ${name}`;
	}
	return v.toLocaleString("en-NZ");
}
/** A coins-a-second rate in words (shows tenths below 10). */
var rateWords = (n) => n > 0 && n < 10 ? n.toFixed(1) : coinWords(n);
/** A length of time in words, for "pays for itself in about ...". */
function timeWords(seconds) {
	if (!Number.isFinite(seconds)) return "a long time";
	if (seconds < 90) return `${Math.max(1, Math.round(seconds))} seconds`;
	if (seconds < 5400) return `${Math.round(seconds / 60)} minutes`;
	if (seconds < 129600) return `${Math.round(seconds / 3600)} hours`;
	return `${Math.round(seconds / 86400)} days`;
}
/** Does one action. Null if it can't be done (too dear, not open, not allowed). */
function applyAction(shop, action) {
	if ("brew" in action) return buyBrew(shop);
	if ("newShop" in action) return openNewShop(shop);
	if ("decor" in action) return buyDecor(shop, action.decor);
	if ("hide" in action) return hideDecor(shop, action.hide, action.on);
	if ("front" in action) return buyFront(shop, action.front);
	if ("show" in action) return showFront(shop, action.show);
	if ("recipe" in action) return buyRecipe(shop, action.recipe);
	if ("crystal" in action) return buyCrystal(shop, action.crystal);
	if ("spell" in action) return buySpell(shop, action.spell);
	if ("mix" in action) return mixPotion(shop, action.mix[0], action.mix[1]);
	if ("sun" in action) return buySun(shop, action.sun);
	if ("collect" in action) return collectOrder(shop, action.collect);
	return buyMakers(shop, action.buy, action.n);
}
/** Does the actions in order, stopping at the first that can't be done. `done` is how many were. */
function applyActions(shop, actions) {
	let now = shop;
	for (let i = 0; i < actions.length; i++) {
		const next = applyAction(now, actions[i]);
		if (!next) return {
			shop: now,
			done: i
		};
		now = next;
	}
	return {
		shop: now,
		done: actions.length
	};
}
/** Is the wizard in the shop at `now`? (He comes every WIZARD_EVERY seconds from wizardAt and stays WIZARD_STAY.) */
/** Seconds between the wizard's visits (Wizard friend, a sunstone spell, halves it). */
var wizardEvery = (shop) => sunHas(shop, "wizardfriend") ? 120 : 240;
function wizardHere(shop, now) {
	if (now < shop.wizardAt) return false;
	return (now - shop.wizardAt) / 1e3 % wizardEvery(shop) < 45;
}
/** Seconds until the wizard leaves (0 if he isn't here). */
function wizardLeft(shop, now) {
	if (!wizardHere(shop, now)) return 0;
	return 45 - (now - shop.wizardAt) / 1e3 % wizardEvery(shop);
}
/** Coins the wizard's challenge brings: WIZARD_SECONDS of full speed (at least 30 bursts' worth, so day one feels it), more with the dragon-fire charm. */
var wizardPrize = (shop) => Math.max(speed(shop) * 210, 180 * stoneBoost(shop.stones)) * (1 + charmSum(shop, "wizard")) * (GIFT_TIMES[spellLevel(shop, "gift")] ?? 1) * prizeBoost(shop);
/** Coins a rare bubble's right answer brings on top of the burst: its seconds of full speed (at least one small burst per 7 seconds, like the wizard). */
var rarePrize = (shop, tier, shiny = false) => {
	const b = ALL_BUBBLES[tier];
	return b ? secondsPrize(shop, b.seconds) * (shiny ? 3 : 1) : 0;
};
/** This many seconds of full-speed coins (at least one small burst per 7 seconds, so day one feels it). */
var secondsPrize = (shop, seconds) => Math.max(speed(shop) * seconds, seconds / 7 * 6 * stoneBoost(shop.stones)) * prizeBoost(shop);
/** A streak bubble's prize: STREAK_SECONDS of full speed for each right answer in the streak (at most STREAK_MAX). */
var streakPrize = (shop, size) => secondsPrize(shop, Math.min(50, Math.max(0, size)) * 10);
/** Fast fingers: the coins for this many ordinary bubbles popped (at most FAST_MAX count). */
var fastPrize = (shop, bubbles) => secondsPrize(shop, Math.min(FAST_MAX, Math.max(0, Math.floor(bubbles))) * 1);
/** A game bubble's prize in coins for a score (clamped to the scores it has). The rival pays rivalPrize instead. */
function gamePrize(shop, kind, score) {
	const g = GAME_BUBBLES.find((x) => x.id === kind);
	if (!g || !Number.isFinite(score)) return 0;
	if (kind === "rival") return score >= 1 ? rivalPrize(shop) : 0;
	const i = Math.max(0, Math.min(g.prize.length - 1, Math.floor(score)));
	return secondsPrize(shop, g.prize[i] ?? 0);
}
/** Madam Grizzle's secret ingredient: your best maker works RIVAL_TIMES as fast for RIVAL_SECONDS, as coins now (Sun gold makes it bigger, like every prize). */
var rivalPrize = (shop) => {
	return 600 * Math.max(0, ...MAKERS.map((_, i) => kindSpeed(shop, i))) * prizeBoost(shop);
};
/** Coins straight into the shop (a streak bubble's or a lucky answer's prize). */
function addCoins(shop, coins) {
	const next = {
		...shop,
		owned: [...shop.owned]
	};
	if (coins > 0) earn(next, coins);
	return next;
}
/** How many times a bubble (ALL_BUBBLES tier) is in the book, and the day it was first found ('' if never). */
var timesFound = (shop, tier) => tier < RARE_BUBBLES.length ? shop.found[tier] ?? 0 : shop.seasonFound[tier - RARE_BUBBLES.length] ?? 0;
var firstFoundOn = (shop, tier) => (tier < RARE_BUBBLES.length ? shop.foundOn[tier] : shop.seasonFoundOn[tier - RARE_BUBBLES.length]) ?? "";
/** How many different rare bubbles are in the book (the 17: seasonal ones are a page of their own). */
var bookCount = (shop) => shop.found.filter((n) => n > 0).length;
/** How many times as often bubbles come at `t` (1 with no spell). */
var crazyLevelAt = (spells, t) => spells.reduce((most, s) => t >= s.from && t < s.until ? Math.max(most, s.level) : most, 1);
var NZ_MONTH = new Intl.DateTimeFormat("en-NZ", {
	timeZone: "Pacific/Auckland",
	month: "numeric"
});
var monthMemo = {
	hour: -1,
	month: 0
};
/** The NZ month (1 to 12) at a moment (ms). Worked out once per hour of time (months change on the hour in NZ). */
function nzMonth(ms) {
	const hour = Math.floor(ms / 36e5);
	if (hour !== monthMemo.hour) monthMemo = {
		hour,
		month: Number(NZ_MONTH.format(/* @__PURE__ */ new Date(hour * 36e5)))
	};
	return monthMemo.month;
}
({ ...Object.fromEntries(GAME_BUBBLES.map((g) => [g.id, g.odds])) });
new Set(SHOP_SPELLS.map((sp) => sp.id));
/** The level of a spell a shop has (0 = not bought). */
var spellLevel = (shop, id) => {
	const i = SHOP_SPELLS.findIndex((sp) => sp.id === id);
	return i < 0 ? 0 : shop.spells?.[i] ?? 0;
};
/** A spell's next level: its price, or null when it is all bought (or unknown). */
function nextSpell(shop, id) {
	const sp = SHOP_SPELLS.find((x) => x.id === id);
	if (!sp) return null;
	const level = spellLevel(shop, id);
	const locked = sp.open !== void 0 && level >= sp.open && (shop.shops ?? 0) + 1 < 20;
	return level < sp.costs.length ? {
		level: level + 1,
		cost: sp.costs[level],
		locked
	} : null;
}
/** Buys a spell's next level with moonstones. Null for an unknown one, one all bought, or one too dear. */
function buySpell(shop, id) {
	const next = nextSpell(shop, id);
	if (!next || next.locked || stonesToSpend(shop) < next.cost) return null;
	const i = SHOP_SPELLS.findIndex((sp) => sp.id === id);
	const spells = [...shop.spells];
	spells[i] = next.level;
	return {
		...shop,
		owned: [...shop.owned],
		spells,
		spent: shop.spent + next.cost
	};
}
/** Seconds every bubble (crazy, lucky, rush, rare) stays before it drifts off: longer with the slow-mo spell. */
var bubbleStay = (shop) => 14 + 7 * spellLevel(shop, "slowmo");
/** Seconds a rare bubble stays: a frozen one (frost spell, not yet in the book) waits FROST_STAY. */
var rareStay = (shop, tier) => spellLevel(shop, "frost") > 0 && timesFound(shop, tier) === 0 ? Math.max(FROST_STAY[Math.min(FROST_STAY.length, spellLevel(shop, "frost")) - 1], bubbleStay(shop)) : bubbleStay(shop);
/** Is the bubble net ready to catch a missed rare bubble at `gnow` (game time)? */
var netReady = (shop, gnow) => spellLevel(shop, "net") > 0 && (shop.netAt <= 0 || gnow - shop.netAt >= NET_EVERY[Math.min(NET_EVERY.length, spellLevel(shop, "net")) - 1] * 1e3);
/** Seconds a crazy spell lasts (crazy time spell). */
var crazyStart = (shop) => CRAZY_START[spellLevel(shop, "crazytime")] ?? 2;
/** Seconds a crazy spell lasts (crazy time spell). */
var crazySeconds = (shop) => {
	const l = spellLevel(shop, "crazytime");
	return l > 0 ? CRAZY_TIME[l - 1] : 60;
};
/** Right answers a lucky bubble makes pay double (clover spell). */
var luckyAnswers = (shop) => {
	const l = spellLevel(shop, "clover");
	return l > 0 ? CLOVER_ANSWERS[l - 1] : 5;
};
/** Seconds between bubble bursts (0 = no burst spell). */
var burstEvery = (shop) => {
	const l = spellLevel(shop, "burst");
	return l > 0 ? BURST_EVERY[l - 1] : 0;
};
/** Seconds until the next bubble burst is ready at `gnow` (0 = ready now; Infinity with no burst spell). */
function burstWait(shop, gnow) {
	const every = burstEvery(shop);
	if (!every) return Infinity;
	return shop.burstAt <= 0 ? 0 : Math.max(0, (shop.burstAt + every * 1e3 - gnow) / 1e3);
}
/** Can the Wizard's call be used today? */
var callReady = (shop, day) => callsUsed(shop, day) < spellLevel(shop, "call");
/** Wizard's calls used on `day`: callDay is the day of the first call, or the day with "#2" after it for the second (level 2). */
var callsUsed = (shop, day) => shop.callDay === day ? 1 : shop.callDay === `${day}#2` ? 2 : 0;
/** Bubble sense: seconds the cauldron shimmers before a rare bubble (longer at level 3). */
var senseSeconds = (shop) => spellLevel(shop, "farsight") >= 3 ? 10 : 5;
//#endregion
//#region src/games/potion/art/paint/back/bazaar-800.webp?url
var bazaar_800_default = new URL("bazaar-800-Biw4CLXk.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/back/bazaar.webp?url
var bazaar_default = new URL("bazaar-Beggymyx.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/back/castle-800.webp?url
var castle_800_default = new URL("castle-800-T3GjUBcu.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/back/castle.webp?url
var castle_default = new URL("castle-WOdR3wWb.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/back/cottage-800.webp?url
var cottage_800_default = new URL("cottage-800-B0WvzOUd.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/back/cottage.webp?url
var cottage_default = new URL("cottage-oiae7xoI.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/back/galaxyship-800.webp?url
var galaxyship_800_default = new URL("galaxyship-800-keg2ZPP3.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/back/galaxyship.webp?url
var galaxyship_default = new URL("galaxyship-Bgo9iFRd.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/back/lighthouse-800.webp?url
var lighthouse_800_default = new URL("lighthouse-800-CsaHuMG5.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/back/lighthouse.webp?url
var lighthouse_default = new URL("lighthouse-CCM5dtBI.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/back/lodge-800.webp?url
var lodge_800_default = new URL("lodge-800-HKhE7wXb.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/back/lodge.webp?url
var lodge_default = new URL("lodge-B3HZfpzL.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/back/moonpalace-800.webp?url
var moonpalace_800_default = new URL("moonpalace-800-qd8fN5gK.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/back/moonpalace.webp?url
var moonpalace_default = new URL("moonpalace-BwpbT17U.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/back/observatory-800.webp?url
var observatory_800_default = new URL("observatory-800-XOpH3hFw.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/back/observatory.webp?url
var observatory_default = new URL("observatory-Du8bSfTf.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/back/reef-800.webp?url
var reef_800_default = new URL("reef-800-CIAXIhn4.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/back/reef.webp?url
var reef_default = new URL("reef-CkI21Qbz.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/back/shop-800.webp?url
var shop_800_default = new URL("shop-800-D3IYFXY6.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/back/shop.webp?url
var shop_default = new URL("shop-CeFRBke0.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/back/workshop-800.webp?url
var workshop_800_default = new URL("workshop-800-DQdUYsoU.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/back/workshop.webp?url
var workshop_default = new URL("workshop-B7LbQ5mE.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/bubbles/bauble.webp?url
var bauble_default = new URL("bauble-Cb7EUvLB.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/bubbles/blossom.webp?url
var blossom_default = new URL("blossom-C37RFmZH.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/bubbles/coral.webp?url
var coral_default = new URL("coral-BQeaYikG.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/bubbles/crystal.webp?url
var crystal_default = new URL("crystal-wF4uHWgt.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/bubbles/dragonfire.webp?url
var dragonfire_default = new URL("dragonfire-DrtOF1nw.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/bubbles/firefly.webp?url
var firefly_default = new URL("firefly-CQsusnr4.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/bubbles/fizzy.webp?url
var fizzy_default = new URL("fizzy-C64qqugP.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/bubbles/frosty.webp?url
var frosty_default = new URL("frosty-CWZhGSaH.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/bubbles/galaxy.webp?url
var galaxy_default$1 = new URL("galaxy-BP6uCYks.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/bubbles/golden.webp?url
var golden_default = new URL("golden-Cktv_XPI.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/bubbles/matariki.webp?url
var matariki_default = new URL("matariki-B13-7KMy.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/bubbles/minty.webp?url
var minty_default = new URL("minty-BEMVC3gr.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/bubbles/moonbeam.webp?url
var moonbeam_default = new URL("moonbeam-R783Ty3l.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/bubbles/phoenix.webp?url
var phoenix_default$1 = new URL("phoenix-owFGkEmz.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/bubbles/rainbow.webp?url
var rainbow_default = new URL("rainbow-BD453bOI.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/bubbles/rosy.webp?url
var rosy_default = new URL("rosy-ZiFox9FQ.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/bubbles/starry.webp?url
var starry_default = new URL("starry-BWmt3YEd.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/bubbles/summer.webp?url
var summer_default = new URL("summer-DYUAEcdl.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/bubbles/sunset.webp?url
var sunset_default = new URL("sunset-BQ5QY9-y.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/bubbles/unicorn.webp?url
var unicorn_default = new URL("unicorn-BtguDxzM.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/bubbles/wish.webp?url
var wish_default = new URL("wish-BsIQwz8_.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/customers/apprentice.webp?url
var apprentice_default = new URL("apprentice-BOQ-jVgE.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/customers/dragonrider.webp?url
var dragonrider_default = new URL("dragonrider-WG7FB-UL.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/customers/farmer.webp?url
var farmer_default = new URL("farmer-CyA6KZuq.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/customers/giant.webp?url
var giant_default = new URL("giant-BYxjKc_n.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/customers/grandma.webp?url
var grandma_default = new URL("grandma-GfOPwoX2.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/customers/knight.webp?url
var knight_default = new URL("knight-TrblFqpj.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/customers/mermaid.webp?url
var mermaid_default = new URL("mermaid-DDlS-CDi.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/customers/pirate.webp?url
var pirate_default = new URL("pirate-DmJ8xLy8.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/customers/troll.webp?url
var troll_default = new URL("troll-B4-q_iOH.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/decor/blossomtree.webp?url
var blossomtree_default = new URL("blossomtree-B6zOtcOA.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/decor/books.webp?url
var books_default = new URL("books-BO39EsvI.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/decor/broom.webp?url
var broom_default = new URL("broom-DURmPkXG.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/decor/chandelier.webp?url
var chandelier_default = new URL("chandelier-DTXkQ4cf.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/decor/clock.webp?url
var clock_default = new URL("clock-WjaCM1k-.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/decor/cushion.webp?url
var cushion_default = new URL("cushion-CZhMArk3.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/decor/dragon.webp?url
var dragon_default$1 = new URL("dragon-Dumx6daH.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/decor/fireflies.webp?url
var fireflies_default = new URL("fireflies-BTXp4LjH.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/decor/fountain.webp?url
var fountain_default = new URL("fountain-De9KhpIn.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/decor/goldcauldron.webp?url
var goldcauldron_default = new URL("goldcauldron-B38hyIrD.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/decor/jelly.webp?url
var jelly_default = new URL("jelly-mPba9iT2.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/decor/lanterns.webp?url
var lanterns_default = new URL("lanterns-DFnrQJ7h.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/decor/matarikistars.webp?url
var matarikistars_default = new URL("matarikistars-Dp9U6VCr.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/decor/nightsky.webp?url
var nightsky_default = new URL("nightsky-CCUq_Xr2.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/decor/owl.webp?url
var owl_default$1 = new URL("owl-BLqJSBaO.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/decor/phoenix.webp?url
var phoenix_default = new URL("phoenix-DbCxNjer.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/decor/rainbowfire.webp?url
var rainbowfire_default = new URL("rainbowfire-ByZRwkGA.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/decor/rug.webp?url
var rug_default = new URL("rug-BX1SxMfW.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/decor/sandcastle.webp?url
var sandcastle_default = new URL("sandcastle-S1J-GLng.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/decor/starmap.webp?url
var starmap_default = new URL("starmap-qFF4HdVO.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/decor/treasure.webp?url
var treasure_default = new URL("treasure-DGQharYz.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/decor/wishstar.webp?url
var wishstar_default = new URL("wishstar-d1wzCmJL.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/games/double.webp?url
var double_default = new URL("double-DOXt1gXv.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/games/egg.webp?url
var egg_default = new URL("egg-CfnpAKay.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/games/grizzle.webp?url
var grizzle_default = new URL("grizzle-DNfi7Dif.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/games/hilo.webp?url
var hilo_default = new URL("hilo-WTY2rNa-.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/games/jar.webp?url
var jar_default = new URL("jar-H93Pd4me.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/games/map.webp?url
var map_default = new URL("map-Bwdgmb9d.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/games/mirror.webp?url
var mirror_default = new URL("mirror-B1_IMLyG.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/games/pour.webp?url
var pour_default = new URL("pour-Bb-QOR9w.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/games/rival.webp?url
var rival_default = new URL("rival-BxFqHl4A.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/games/swell.webp?url
var swell_default = new URL("swell-CfoiqOe_.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/makers/cauldron.webp?url
var cauldron_default = new URL("cauldron-zXZSsI6g.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/makers/crystals.webp?url
var crystals_default = new URL("crystals-Dz727H-X.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/makers/furnace.webp?url
var furnace_default = new URL("furnace-80JtCGdx.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/makers/galaxy.webp?url
var galaxy_default = new URL("galaxy-DbaBxSAH.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/makers/herbs.webp?url
var herbs_default = new URL("herbs-BFNxxLrg.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/makers/library.webp?url
var library_default = new URL("library-B41B9ZN6.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/makers/moon.webp?url
var moon_default = new URL("moon-DBqLJxY3.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/makers/mushrooms.webp?url
var mushrooms_default = new URL("mushrooms-CcQDrl_M.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/makers/still.webp?url
var still_default = new URL("still-vYHyPj5H.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/makers/tower.webp?url
var tower_default = new URL("tower-CdLTJzO-.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/pets/bat-grown.webp?url
var bat_grown_default = new URL("bat-grown-C8HJlr4l.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/pets/bat.webp?url
var bat_default = new URL("bat-VZqg5Rie.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/pets/dragon-grown.webp?url
var dragon_grown_default = new URL("dragon-grown-BtvzrgoC.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/pets/dragon.webp?url
var dragon_default = new URL("dragon-CfDE2hH7.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/pets/owl-grown.webp?url
var owl_grown_default = new URL("owl-grown-B5VXxJrc.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/pets/owl.webp?url
var owl_default = new URL("owl-CrVCmYGe.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/pets/salamander-grown.webp?url
var salamander_grown_default = new URL("salamander-grown-BHVHiPGv.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/pets/salamander.webp?url
var salamander_default = new URL("salamander-BhA4XPXu.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/pets/snail-grown.webp?url
var snail_grown_default = new URL("snail-grown-DxbJPmPo.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/pets/snail.webp?url
var snail_default = new URL("snail-COxe2InV.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/pets/toad-grown.webp?url
var toad_grown_default = new URL("toad-grown-B6E476Xh.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/pets/toad.webp?url
var toad_default = new URL("toad-DXGhL7-c.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/potions/bounce.webp?url
var bounce_default = new URL("bounce-MZoGTwRN.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/potions/breeze.webp?url
var breeze_default = new URL("breeze-Bfksc2WK.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/potions/deepglow.webp?url
var deepglow_default = new URL("deepglow-BCkkbfOu.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/potions/dream.webp?url
var dream_default = new URL("dream-MMlVc6PP.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/potions/fireice.webp?url
var fireice_default = new URL("fireice-Da47oREe.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/potions/giggle.webp?url
var giggle_default = new URL("giggle-CEbyobox.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/potions/glowsyrup.webp?url
var glowsyrup_default = new URL("glowsyrup-Cqsu1Wfw.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/potions/moondew.webp?url
var moondew_default = new URL("moondew-CKJRl8YB.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/potions/pearl.webp?url
var pearl_default = new URL("pearl-C_Qzpb6n.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/potions/seagreen.webp?url
var seagreen_default = new URL("seagreen-D1VcMaIg.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/potions/sparkle.webp?url
var sparkle_default = new URL("sparkle-DbK1laGT.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/potions/starjam.webp?url
var starjam_default = new URL("starjam-CFhSvzDI.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/potions/storm.webp?url
var storm_default = new URL("storm-DzaWFWTn.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/potions/tide.webp?url
var tide_default = new URL("tide-j7aYK0XM.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/potions/whisper.webp?url
var whisper_default = new URL("whisper-C4C2lY6O.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/sun/suncoin.webp?url
var suncoin_default = new URL("suncoin-Dt0LulDx.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/sun/sunfire.webp?url
var sunfire_default = new URL("sunfire-CElkT3mr.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/sun/sunmagic.webp?url
var sunmagic_default = new URL("sunmagic-qn3rfwsC.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/ui/classcauldron.webp?url
var classcauldron_default = new URL("classcauldron-BE_tOkeD.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/ui/gift.webp?url
var gift_default = new URL("gift-Dku-01vu.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/ui/moonstone.webp?url
var moonstone_default = new URL("moonstone-DOFzzHqr.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/ui/pip.webp?url
var pip_default = new URL("pip-DC53uNo2.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art/paint/ui/sunstone.webp?url
var sunstone_default = new URL("sunstone-CrUdpsr_.webp", import.meta.url).href;
//#endregion
//#region src/games/potion/art.tsx
var import_jsx_runtime = require_jsx_runtime();
/**
* Potion Shop's pictures (docs/POTION-ART-PLAN.md): one for each maker kind, the moonstone, Pip the shop cat and the shop
* backdrop. A painting is used when there is one in art/paint/; otherwise the drawn SVG stand-in below shows.
*/
var FILES$1 = /* #__PURE__ */ Object.assign({
	"./art/paint/back/bazaar-800.webp": bazaar_800_default,
	"./art/paint/back/bazaar.webp": bazaar_default,
	"./art/paint/back/castle-800.webp": castle_800_default,
	"./art/paint/back/castle.webp": castle_default,
	"./art/paint/back/century-tower-800.webp": century_tower_800_default,
	"./art/paint/back/century-tower.webp": century_tower_default,
	"./art/paint/back/cottage-800.webp": cottage_800_default,
	"./art/paint/back/cottage.webp": cottage_default,
	"./art/paint/back/galaxyship-800.webp": galaxyship_800_default,
	"./art/paint/back/galaxyship.webp": galaxyship_default,
	"./art/paint/back/lighthouse-800.webp": lighthouse_800_default,
	"./art/paint/back/lighthouse.webp": lighthouse_default,
	"./art/paint/back/lodge-800.webp": lodge_800_default,
	"./art/paint/back/lodge.webp": lodge_default,
	"./art/paint/back/moonpalace-800.webp": moonpalace_800_default,
	"./art/paint/back/moonpalace.webp": moonpalace_default,
	"./art/paint/back/observatory-800.webp": observatory_800_default,
	"./art/paint/back/observatory.webp": observatory_default,
	"./art/paint/back/reef-800.webp": reef_800_default,
	"./art/paint/back/reef.webp": reef_default,
	"./art/paint/back/shop-800.webp": shop_800_default,
	"./art/paint/back/shop.webp": shop_default,
	"./art/paint/back/workshop-800.webp": workshop_800_default,
	"./art/paint/back/workshop.webp": workshop_default,
	"./art/paint/bubbles/bauble.webp": bauble_default,
	"./art/paint/bubbles/blossom.webp": blossom_default,
	"./art/paint/bubbles/coral.webp": coral_default,
	"./art/paint/bubbles/crystal.webp": crystal_default,
	"./art/paint/bubbles/dragonfire.webp": dragonfire_default,
	"./art/paint/bubbles/firefly.webp": firefly_default,
	"./art/paint/bubbles/fizzy.webp": fizzy_default,
	"./art/paint/bubbles/frosty.webp": frosty_default,
	"./art/paint/bubbles/galaxy.webp": galaxy_default$1,
	"./art/paint/bubbles/golden.webp": golden_default,
	"./art/paint/bubbles/matariki.webp": matariki_default,
	"./art/paint/bubbles/minty.webp": minty_default,
	"./art/paint/bubbles/moonbeam.webp": moonbeam_default,
	"./art/paint/bubbles/phoenix.webp": phoenix_default$1,
	"./art/paint/bubbles/rainbow.webp": rainbow_default,
	"./art/paint/bubbles/rosy.webp": rosy_default,
	"./art/paint/bubbles/starry.webp": starry_default,
	"./art/paint/bubbles/summer.webp": summer_default,
	"./art/paint/bubbles/sunset.webp": sunset_default,
	"./art/paint/bubbles/unicorn.webp": unicorn_default,
	"./art/paint/bubbles/wish.webp": wish_default,
	"./art/paint/customers/apprentice.webp": apprentice_default,
	"./art/paint/customers/dragonrider.webp": dragonrider_default,
	"./art/paint/customers/farmer.webp": farmer_default,
	"./art/paint/customers/giant.webp": giant_default,
	"./art/paint/customers/grandma.webp": grandma_default,
	"./art/paint/customers/knight.webp": knight_default,
	"./art/paint/customers/mermaid.webp": mermaid_default,
	"./art/paint/customers/pirate.webp": pirate_default,
	"./art/paint/customers/troll.webp": troll_default,
	"./art/paint/decor/blossomtree.webp": blossomtree_default,
	"./art/paint/decor/books.webp": books_default,
	"./art/paint/decor/broom.webp": broom_default,
	"./art/paint/decor/century-lantern.webp": century_lantern_default,
	"./art/paint/decor/chandelier.webp": chandelier_default,
	"./art/paint/decor/clock.webp": clock_default,
	"./art/paint/decor/cushion.webp": cushion_default,
	"./art/paint/decor/dragon.webp": dragon_default$1,
	"./art/paint/decor/fireflies.webp": fireflies_default,
	"./art/paint/decor/fountain.webp": fountain_default,
	"./art/paint/decor/goldcauldron.webp": goldcauldron_default,
	"./art/paint/decor/jelly.webp": jelly_default,
	"./art/paint/decor/lanterns.webp": lanterns_default,
	"./art/paint/decor/matarikistars.webp": matarikistars_default,
	"./art/paint/decor/nightsky.webp": nightsky_default,
	"./art/paint/decor/owl.webp": owl_default$1,
	"./art/paint/decor/phoenix.webp": phoenix_default,
	"./art/paint/decor/rainbowfire.webp": rainbowfire_default,
	"./art/paint/decor/rug.webp": rug_default,
	"./art/paint/decor/sandcastle.webp": sandcastle_default,
	"./art/paint/decor/starmap.webp": starmap_default,
	"./art/paint/decor/treasure.webp": treasure_default,
	"./art/paint/decor/wishstar.webp": wishstar_default,
	"./art/paint/games/double.webp": double_default,
	"./art/paint/games/egg.webp": egg_default,
	"./art/paint/games/grizzle.webp": grizzle_default,
	"./art/paint/games/hilo.webp": hilo_default,
	"./art/paint/games/jar.webp": jar_default,
	"./art/paint/games/map.webp": map_default,
	"./art/paint/games/mirror.webp": mirror_default,
	"./art/paint/games/pour.webp": pour_default,
	"./art/paint/games/rival.webp": rival_default,
	"./art/paint/games/swell.webp": swell_default,
	"./art/paint/makers/cauldron.webp": cauldron_default,
	"./art/paint/makers/crystals.webp": crystals_default,
	"./art/paint/makers/furnace.webp": furnace_default,
	"./art/paint/makers/galaxy.webp": galaxy_default,
	"./art/paint/makers/herbs.webp": herbs_default,
	"./art/paint/makers/library.webp": library_default,
	"./art/paint/makers/moon.webp": moon_default,
	"./art/paint/makers/mushrooms.webp": mushrooms_default,
	"./art/paint/makers/still.webp": still_default,
	"./art/paint/makers/tower.webp": tower_default,
	"./art/paint/pets/bat-grown.webp": bat_grown_default,
	"./art/paint/pets/bat.webp": bat_default,
	"./art/paint/pets/dragon-grown.webp": dragon_grown_default,
	"./art/paint/pets/dragon.webp": dragon_default,
	"./art/paint/pets/owl-grown.webp": owl_grown_default,
	"./art/paint/pets/owl.webp": owl_default,
	"./art/paint/pets/salamander-grown.webp": salamander_grown_default,
	"./art/paint/pets/salamander.webp": salamander_default,
	"./art/paint/pets/snail-grown.webp": snail_grown_default,
	"./art/paint/pets/snail.webp": snail_default,
	"./art/paint/pets/toad-grown.webp": toad_grown_default,
	"./art/paint/pets/toad.webp": toad_default,
	"./art/paint/potions/bounce.webp": bounce_default,
	"./art/paint/potions/breeze.webp": breeze_default,
	"./art/paint/potions/deepglow.webp": deepglow_default,
	"./art/paint/potions/dream.webp": dream_default,
	"./art/paint/potions/fireice.webp": fireice_default,
	"./art/paint/potions/giggle.webp": giggle_default,
	"./art/paint/potions/glowsyrup.webp": glowsyrup_default,
	"./art/paint/potions/moondew.webp": moondew_default,
	"./art/paint/potions/pearl.webp": pearl_default,
	"./art/paint/potions/seagreen.webp": seagreen_default,
	"./art/paint/potions/sparkle.webp": sparkle_default,
	"./art/paint/potions/starjam.webp": starjam_default,
	"./art/paint/potions/storm.webp": storm_default,
	"./art/paint/potions/tide.webp": tide_default,
	"./art/paint/potions/whisper.webp": whisper_default,
	"./art/paint/sun/suncoin.webp": suncoin_default,
	"./art/paint/sun/sunfire.webp": sunfire_default,
	"./art/paint/sun/sunmagic.webp": sunmagic_default,
	"./art/paint/ui/classcauldron.webp": classcauldron_default,
	"./art/paint/ui/gift.webp": gift_default,
	"./art/paint/ui/moonstone.webp": moonstone_default,
	"./art/paint/ui/pip.webp": pip_default,
	"./art/paint/ui/sunstone.webp": sunstone_default
});
var painted = (path) => FILES$1[`./art/paint/${path}.webp`];
/** The workshop the whole game happens in (Room A, James's pick, 29 Nov 2026), big and small, if painted. */
var WORKSHOP_BACK = painted("back/workshop");
var WORKSHOP_BACK_SMALL = painted("back/workshop-800");
/** A shop front's painting (back/<id>.webp, docs/POTION-DECOR-PLAN.md section 3), big and small; the workshop if not painted. */
function frontBack(id) {
	const big = painted(`back/${id}`);
	return big ? {
		big,
		small: painted(`back/${id}-800`) ?? big
	} : {
		big: WORKSHOP_BACK,
		small: WORKSHOP_BACK_SMALL
	};
}
var Img = ({ src, size }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
	src,
	width: size,
	height: size,
	alt: "",
	"aria-hidden": "true",
	draggable: false,
	style: { objectFit: "contain" }
});
var glass = "#d9e6f2";
/** One picture per kind, in MAKERS order. */
var KINDS = [
	(s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: s,
		height: s,
		viewBox: "0 0 48 48",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "24",
				cy: "18",
				rx: "15",
				ry: "4",
				fill: "#7df0a8"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M9 18 Q9 38 24 38 Q39 38 39 18 Z",
				fill: "#3a3346"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "12",
				y: "37",
				width: "4",
				height: "6",
				rx: "1",
				fill: "#3a3346"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "32",
				y: "37",
				width: "4",
				height: "6",
				rx: "1",
				fill: "#3a3346"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "20",
				cy: "12",
				r: "2.5",
				fill: "#7df0a8",
				opacity: "0.8"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "28",
				cy: "8",
				r: "1.8",
				fill: "#7df0a8",
				opacity: "0.6"
			})
		]
	}),
	(s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: s,
		height: s,
		viewBox: "0 0 48 48",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "8",
				y: "30",
				width: "32",
				height: "12",
				rx: "3",
				fill: "#a0652e"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M14 30 Q12 18 18 12 Q19 22 16 30 Z",
				fill: "#4fb35a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M24 30 Q24 14 30 8 Q30 22 26 30 Z",
				fill: "#6fd06b"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M33 30 Q36 20 40 18 Q38 26 35 30 Z",
				fill: "#4fb35a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "30",
				cy: "9",
				r: "2",
				fill: "#f6e36a"
			})
		]
	}),
	(s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: s,
		height: s,
		viewBox: "0 0 48 48",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "19",
				y: "24",
				width: "10",
				height: "16",
				rx: "3",
				fill: "#f2e4cf"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M6 26 Q24 0 42 26 Z",
				fill: "#e2484f"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "17",
				cy: "18",
				r: "3",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "28",
				cy: "13",
				r: "2.5",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "33",
				cy: "21",
				r: "2",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M2 42 H46",
				stroke: "#5a4636",
				strokeWidth: "4"
			})
		]
	}),
	(s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: s,
		height: s,
		viewBox: "0 0 48 48",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "8",
				y: "28",
				width: "32",
				height: "14",
				rx: "2",
				fill: "#8d8aa0"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M16 28 L20 10 L24 28 Z",
				fill: "#7fd8ff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M22 28 L28 4 L33 28 Z",
				fill: "#b39bff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M30 28 L34 16 L38 28 Z",
				fill: "#7fd8ff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M8 34 H40",
				stroke: "#6e6a82",
				strokeWidth: "2"
			})
		]
	}),
	(s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: s,
		height: s,
		viewBox: "0 0 48 48",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "18",
				cy: "30",
				r: "12",
				fill: "#c98a3a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M18 18 V10 H34 V20",
				stroke: "#c98a3a",
				strokeWidth: "3",
				fill: "none"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "30",
				y: "20",
				width: "10",
				height: "20",
				rx: "3",
				fill: glass
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "31",
				y: "30",
				width: "8",
				height: "9",
				rx: "2",
				fill: "#ff8fd1"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "35",
				cy: "26",
				r: "1.5",
				fill: "#ff8fd1"
			})
		]
	}),
	(s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: s,
		height: s,
		viewBox: "0 0 48 48",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "6",
				y: "6",
				width: "36",
				height: "36",
				rx: "2",
				fill: "#5b3a26"
			}),
			[
				10,
				16,
				22,
				28,
				34
			].map((x, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x,
				y: "10",
				width: "5",
				height: "13",
				fill: [
					"#e2484f",
					"#4f86e2",
					"#f6c344",
					"#5cc46a",
					"#b36bff"
				][i]
			}, x)),
			[
				10,
				17,
				24,
				31
			].map((x, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x,
				y: "27",
				width: "6",
				height: "12",
				fill: [
					"#5cc46a",
					"#b36bff",
					"#e2484f",
					"#4f86e2"
				][i]
			}, x))
		]
	}),
	(s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: s,
		height: s,
		viewBox: "0 0 48 48",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M6 42 V22 Q24 4 42 22 V42 Z",
				fill: "#6b4a3a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M16 42 Q16 28 24 24 Q32 28 32 42 Z",
				fill: "#ff8a2a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M20 42 Q20 33 24 30 Q28 33 28 42 Z",
				fill: "#ffd34a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "36",
				cy: "16",
				r: "5",
				fill: "#4fb35a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "37.5",
				cy: "15",
				r: "1.3",
				fill: "#1d1d1d"
			})
		]
	}),
	(s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: s,
		height: s,
		viewBox: "0 0 48 48",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "24",
				cy: "40",
				rx: "18",
				ry: "5",
				fill: "#ffffff",
				opacity: "0.9"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "17",
				y: "14",
				width: "14",
				height: "26",
				fill: "#9d8ad6"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M14 15 L24 2 L34 15 Z",
				fill: "#6b3fb0"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "21",
				y: "20",
				width: "6",
				height: "7",
				rx: "3",
				fill: "#ffe27a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "21",
				y: "31",
				width: "6",
				height: "6",
				rx: "3",
				fill: "#ffe27a"
			})
		]
	}),
	(s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: s,
		height: s,
		viewBox: "0 0 48 48",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "24",
				cy: "26",
				r: "18",
				fill: "#e8e6f2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "16",
				cy: "20",
				r: "3",
				fill: "#c9c5dc"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "31",
				cy: "33",
				r: "4",
				fill: "#c9c5dc"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "20",
				y: "4",
				width: "8",
				height: "12",
				rx: "2",
				fill: "#6b4a3a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "24",
				cy: "5",
				rx: "6",
				ry: "2",
				fill: "#7df0a8"
			})
		]
	}),
	(s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: s,
		height: s,
		viewBox: "0 0 48 48",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M6 18 Q6 42 24 42 Q42 42 42 18 Z",
				fill: "#2a2140"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "24",
				cy: "18",
				rx: "18",
				ry: "5",
				fill: "#6b3fb0"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "18",
				cy: "17",
				r: "1.5",
				fill: "#ffe27a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "28",
				cy: "19",
				r: "1.2",
				fill: "#ffffff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "33",
				cy: "16",
				r: "1",
				fill: "#7df0f0"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M12 12 Q24 2 36 12",
				stroke: "#b36bff",
				strokeWidth: "2",
				fill: "none"
			})
		]
	})
];
function MakerArt({ kind, size = 40 }) {
	const src = MAKERS[kind] && painted(`makers/${MAKERS[kind].id}`);
	return src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Img, {
		src,
		size
	}) : KINDS[kind]?.(size) ?? null;
}
/** A decoration's painting (docs/POTION-DECOR-PLAN.md), sized by height; a simple sparkle if it isn't painted. */
function DecorArt({ id, size = 64 }) {
	const src = painted(`decor/${id}`);
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src,
		height: size,
		alt: "",
		"aria-hidden": "true",
		draggable: false
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		width: size,
		height: size,
		viewBox: "0 0 24 24",
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M12 2 L14.5 9.5 L22 12 L14.5 14.5 L12 22 L9.5 14.5 L2 12 L9.5 9.5 Z",
			fill: "#ffe27a"
		})
	});
}
/** Century Club looks: the Hundred Lantern (decor/century-lantern.webp) and Ladder Tower (back/century-tower[-800].webp). */
var TOWER_BACK = painted("back/century-tower");
var TOWER_BACK_SMALL = painted("back/century-tower-800") ?? TOWER_BACK;
function LanternArt({ size = 64 }) {
	const src = painted("decor/century-lantern");
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src,
		height: size,
		alt: "",
		"aria-hidden": "true",
		draggable: false
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: size * .7,
		height: size,
		viewBox: "0 0 28 40",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M14 0 V7",
				stroke: "#caa24a",
				strokeWidth: "1.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "9",
				y: "6",
				width: "10",
				height: "3",
				rx: "1",
				fill: "#caa24a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "14",
				cy: "21",
				rx: "12",
				ry: "13",
				fill: "#ffd45e"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "14",
				cy: "21",
				rx: "7",
				ry: "13",
				fill: "#ffe9a0",
				opacity: "0.85"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M2.5 21 H25.5 M4.5 13 H23.5 M4.5 29 H23.5",
				stroke: "#d98a1c",
				strokeWidth: "1.2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: "14",
				y: "25",
				textAnchor: "middle",
				fontSize: "11",
				fontWeight: "800",
				fill: "#b3590f",
				children: "100"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "9",
				y: "33",
				width: "10",
				height: "3",
				rx: "1",
				fill: "#caa24a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M14 36 L11 40 M14 36 L17 40",
				stroke: "#caa24a",
				strokeWidth: "1.2"
			})
		]
	});
}
/** The golden cauldron decoration, painted, for the big cauldron (undefined until painted). */
var GOLD_CAULDRON = painted("decor/goldcauldron");
/** Game bubbles' paintings (art/paint/games/<id>.webp; grizzle is the rival witch) and the pets' (art/paint/pets/<id>.webp). */
var gameArt = (id) => painted(`games/${id}`);
var petArt = (id) => painted(`pets/${id}`);
/** docs/plans/potion-more/PLAN.md: customers, a grown-up pet, lab potions, sun upgrades and a few small pictures (emoji until painted). */
var customerArt = (id) => painted(`customers/${id}`);
var grownPetArt = (id) => painted(`pets/${id}-grown`) ?? painted(`pets/${id}`);
var potionArt = (id) => painted(`potions/${id}`);
var sunArt = (id) => painted(`sun/${id}`);
var uiArt = (id) => painted(`ui/${id}`);
function MoonstoneArt({ size = 22 }) {
	const src = painted("ui/moonstone");
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Img, {
		src,
		size
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: size,
		height: size,
		viewBox: "0 0 24 24",
		"aria-hidden": "true",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M12 2 L20 9 L12 22 L4 9 Z",
			fill: "#cfe0ff"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M12 2 L16 9 L12 22 L8 9 Z",
			fill: "#9db8f5"
		})]
	});
}
function PipArt({ size = 64 }) {
	const src = painted("ui/pip");
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Img, {
		src,
		size
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: size,
		height: size,
		viewBox: "0 0 64 64",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M14 20 L20 6 L28 18 Z",
				fill: "#2c2433"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M36 18 L44 6 L50 20 Z",
				fill: "#2c2433"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "32",
				cy: "36",
				rx: "20",
				ry: "18",
				fill: "#2c2433"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "24",
				cy: "32",
				rx: "4",
				ry: "5",
				fill: "#ffe27a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "40",
				cy: "32",
				rx: "4",
				ry: "5",
				fill: "#ffe27a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "24",
				cy: "33",
				rx: "1.5",
				ry: "3.5",
				fill: "#1a1a1a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "40",
				cy: "33",
				rx: "1.5",
				ry: "3.5",
				fill: "#1a1a1a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M29 42 L35 42 L32 45 Z",
				fill: "#ff9ec4"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M18 4 L32 0 L46 4 L32 12 Z",
				fill: "#6b3fb0"
			})
		]
	});
}
//#endregion
//#region src/games/potion/looks.ts
/**
* Century Club looks (shared/century/unlocks.ts): the Hundred Lantern decoration and the Ladder Tower shop front. Looks only:
* free, never sold, and kept on this device (not in the shop save the server checks), so nothing about speed or coins changes.
*/
var LANTERN = "potion-lantern";
var TOWER = "potion-tower";
var KEY = "potion-century-looks";
var read = () => {
	try {
		const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
		return Array.isArray(v) ? v.filter((x) => x === "potion-lantern" || x === "potion-tower") : [];
	} catch {
		return [];
	}
};
/** Which looks are switched on, and a way to flip one. A look that is (still) locked never counts as on. */
function useLooks(days) {
	const [on, setOn] = (0, import_react.useState)(read);
	const toggle = (0, import_react.useCallback)((id) => {
		setOn((cur) => {
			const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
			try {
				localStorage.setItem(KEY, JSON.stringify(next));
			} catch {}
			return next;
		});
	}, []);
	const worn = (id) => on.includes(id) && hasUnlock(id, days ?? 0);
	return {
		worn,
		toggle
	};
}
//#endregion
//#region src/games/potion/Decorate.tsx
/**
* Moonstone decorations (docs/POTION-DECOR-PLAN.md, stage D.2): what the pupil has bought, standing in the workshop, and the
* Decorate panel to buy, hide and show them. Spending moonstones never slows the shop (James, 1 Dec 2026): speed comes from
* moonstones EARNED (shop.stones), and buying only lowers moonstones TO SPEND (stonesToSpend).
*/
/**
* Where each decoration stands in the workshop painting: x and y (its feet) as % of the painting, h its height as % of the
* painting's width. The same numbers work on upright screens (CSS places them by the painting's own width there), so the
* room only needs one table. `flat` lies on the floor; `drift` floats about; `burn` cycles its colours (rainbow fire).
* The golden cauldron isn't here: it turns the big cauldron gold.
*/
var DECOR_SPOTS = {
	nightsky: {
		x: 50,
		y: 15,
		h: 30,
		look: "sky"
	},
	lanterns: {
		x: 50,
		y: 21,
		h: 9
	},
	chandelier: {
		x: 50,
		y: 31,
		h: 6
	},
	owl: {
		x: 41.5,
		y: 38,
		h: 3.6
	},
	jelly: {
		x: 17,
		y: 53,
		h: 3
	},
	books: {
		x: 41,
		y: 33,
		h: 4.5,
		look: "drift"
	},
	starmap: {
		x: 60,
		y: 31,
		h: 4.6
	},
	clock: {
		x: 50,
		y: 37.5,
		h: 3.4
	},
	rainbowfire: {
		x: 50,
		y: 59,
		h: 5.5,
		look: "burn"
	},
	dragon: {
		x: 41,
		y: 65,
		h: 5.5
	},
	cushion: {
		x: 38.5,
		y: 70,
		h: 4
	},
	fountain: {
		x: 61,
		y: 74,
		h: 6
	},
	broom: {
		x: 73,
		y: 70,
		h: 8
	},
	rug: {
		x: 50,
		y: 100,
		h: 20,
		look: "flat"
	},
	fireflies: {
		x: 32,
		y: 42,
		h: 4,
		look: "drift"
	},
	phoenix: {
		x: 4.5,
		y: 40,
		h: 6
	},
	treasure: {
		x: 70,
		y: 97,
		h: 6.5
	},
	wishstar: {
		x: 30,
		y: 15,
		h: 5,
		look: "drift"
	},
	sandcastle: {
		x: 82,
		y: 96,
		h: 6
	},
	matarikistars: {
		x: 70,
		y: 13,
		h: 6,
		look: "drift"
	},
	blossomtree: {
		x: 90,
		y: 76,
		h: 14
	}
};
/** The decorations the pupil owns and hasn't hidden, in the room. `fresh` sparkles as it moves in. */
function RoomDecor({ shop, fresh, lantern }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [lantern && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "ps-decor ps-decor--century",
		"data-look": "drift",
		style: {
			["--x"]: 29,
			["--y"]: 27,
			["--h"]: 6
		},
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanternArt, { size: 160 })
	}), shop.decor.filter((id) => !shop.hidden.includes(id) && DECOR_SPOTS[id]).map((id) => {
		const s = DECOR_SPOTS[id];
		const style = {
			["--x"]: s.x,
			["--y"]: s.y,
			["--h"]: s.h
		};
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: `ps-decor${fresh === id ? " ps-decor--new" : ""}`,
			"data-look": s.look,
			style,
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DecorArt, {
				id,
				size: 160
			}), id === "fireflies" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "ps-decor__twin",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DecorArt, {
					id,
					size: 160
				})
			})]
		}, id);
	})] });
}
/** The Decorate panel: moonstones earned and to spend, and a card for each decoration. */
function DecoratePanel({ shop, onBuy, onHide, onBuyFront, onShowFront, onSpell, onClose, days, worn, onLook, embedded, seen, only }) {
	const spend = stonesToSpend(shop);
	const [picked, setTab] = (0, import_react.useState)("decor");
	const tab = only ?? picked;
	const closeRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => closeRef.current?.focus(), []);
	(0, import_react.useEffect)(() => {
		if (embedded) return;
		const key = (e) => {
			if (e.key === "Escape") onClose();
		};
		window.addEventListener("keydown", key);
		return () => window.removeEventListener("keydown", key);
	}, [onClose, embedded]);
	const body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "ps-decorate__stones",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoonstoneArt, { size: 28 }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: shop.stones }),
					" moonstones earned: everything ",
					Math.round(shop.stones * STONE_BONUS * 100),
					"% faster"
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "ps-decorate__spend",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: spend }), " to spend"]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "ps-decorate__note",
			children: "Spending moonstones never slows your shop. Your speed comes from every moonstone you’ve earned."
		}),
		!only && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ps-decorate__tabs",
			role: "tablist",
			"aria-label": "What to buy",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					role: "tab",
					"aria-selected": tab === "decor",
					className: "ps-tab",
					onClick: () => setTab("decor"),
					children: "Decorations"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					role: "tab",
					"aria-selected": tab === "fronts",
					className: "ps-tab",
					onClick: () => setTab("fronts"),
					children: ["Shop fronts", newToBuy(shop, seen ?? []).some((id) => id.startsWith("front:")) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ps-dot",
						"aria-hidden": "true"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					role: "tab",
					"aria-selected": tab === "spells",
					className: "ps-tab",
					onClick: () => setTab("spells"),
					children: "Spells"
				})
			]
		}),
		tab === "spells" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "ps-decorate__grid ps-decorate__grid--spells",
			children: SHOP_SPELLS.map((sp) => {
				const level = spellLevel(shop, sp.id);
				const next = nextSpell(shop, sp.id);
				const short = next ? next.cost - spend : 0;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "ps-dcard ps-scard",
					"data-owned": level > 0 || void 0,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ps-dcard__art ps-scard__art",
							"aria-hidden": "true",
							children: SPELL_ICONS[sp.id]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", {
							className: "ps-dcard__name",
							children: [sp.name, sp.costs.length > 1 ? ` (${level}/${sp.costs.length})` : ""]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
							className: "ps-scard__does",
							children: level > 0 ? sp.levels[level - 1] : sp.levels[0]
						}),
						next && level > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", {
							className: "ps-scard__next",
							children: ["Next: ", sp.levels[next.level - 1]]
						}),
						!next ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
							className: "ps-dcard__owned",
							children: "All yours"
						}) : next.locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", {
							className: "ps-scard__next",
							children: ["🔒 More ranks from Shop ", 20]
						}) : short > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "ps-btn ps-btn--small",
							disabled: true,
							"aria-label": `${sp.name}: ${next.cost} moonstones, you need ${short} more`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoonstoneArt, { size: 16 }),
								" ",
								coinWords(next.cost),
								" · need ",
								coinWords(short),
								" more"
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "ps-btn ps-btn--buy ps-btn--small",
							onClick: () => onSpell(sp.id),
							"aria-label": `Buy the ${sp.name.toLowerCase()} for ${next.cost} moonstones`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoonstoneArt, { size: 16 }),
								" ",
								level > 0 ? "Upgrade" : "Buy",
								" · ",
								coinWords(next.cost)
							]
						})
					]
				}, sp.id);
			})
		}) : tab === "fronts" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
			className: "ps-decorate__grid ps-decorate__grid--fronts",
			children: [FRONTS.map((f) => {
				const owned = f.cost === 0 || shop.fronts.includes(f.id);
				const here = shop.front === f.id;
				const short = f.cost - spend;
				const pic = frontBack(f.id).small;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "ps-dcard ps-fcard",
					"data-owned": owned || void 0,
					"data-here": here || void 0,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ps-fcard__art",
							style: pic ? { backgroundImage: `url(${pic})` } : void 0,
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
							className: "ps-dcard__name",
							children: f.name
						}),
						here ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
							className: "ps-fcard__here",
							children: "Your shop now"
						}) : owned ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ps-btn ps-btn--small",
							onClick: () => onShowFront(f.id),
							children: "Move in"
						}) : short > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "ps-btn ps-btn--small",
							disabled: true,
							"aria-label": `${f.name}: ${f.cost} moonstones, you need ${short} more`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoonstoneArt, { size: 16 }),
								" ",
								coinWords(f.cost),
								" · need ",
								coinWords(short),
								" more"
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "ps-btn ps-btn--buy ps-btn--small",
							onClick: () => onBuyFront(f.id),
							"aria-label": `Buy the ${f.name.toLowerCase()} for ${f.cost} moonstones`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoonstoneArt, { size: 16 }),
								" Buy · ",
								coinWords(f.cost)
							]
						})
					]
				}, f.id);
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "ps-dcard ps-fcard",
				"data-here": worn("potion-tower") || void 0,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ps-fcard__art ps-fcard__art--tower",
						style: TOWER_BACK_SMALL ? { backgroundImage: `url(${TOWER_BACK_SMALL})` } : void 0,
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
						className: "ps-dcard__name",
						children: "Ladder Tower"
					}),
					hasUnlock("potion-tower", days ?? 0) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "ps-btn ps-btn--small",
						"aria-pressed": worn(TOWER),
						onClick: () => onLook(TOWER),
						children: worn("potion-tower") ? "Move out" : "Move in"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CenturyLock, { unlock: TOWER })
				]
			})]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
			className: "ps-decorate__grid",
			children: [DECOR.map((d) => {
				const owned = shop.decor.includes(d.id);
				const hidden = shop.hidden.includes(d.id);
				const short = d.cost - spend;
				if (!owned && !decorOnSale(d, shop.at)) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "ps-dcard",
					"data-event": true,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ps-dcard__art",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DecorArt, {
								id: d.id,
								size: 72
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
							className: "ps-dcard__name",
							children: d.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: ["🎉 Event: on sale in ", (d.months ?? []).map((m) => MONTHS$1[m - 1]).join(" and ")] })
					]
				}, d.id);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "ps-dcard",
					"data-owned": owned || void 0,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ps-dcard__art",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DecorArt, {
								id: d.id,
								size: 72
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
							className: "ps-dcard__name",
							children: d.name
						}),
						owned ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "ps-dcard__owned",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: hidden ? "Hidden" : "In your shop" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "ps-btn ps-btn--small",
								onClick: () => onHide(d.id, !hidden),
								"aria-label": `${hidden ? "Show" : "Hide"} the ${d.name.toLowerCase()}`,
								children: hidden ? "Show" : "Hide"
							})]
						}) : short > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "ps-btn ps-btn--small",
							disabled: true,
							"aria-label": `${d.name}: ${d.cost} moonstones, you need ${short} more`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoonstoneArt, { size: 16 }),
								" ",
								coinWords(d.cost),
								" · need ",
								coinWords(short),
								" more"
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "ps-btn ps-btn--buy ps-btn--small",
							onClick: () => onBuy(d.id),
							"aria-label": `Buy the ${d.name.toLowerCase()} for ${d.cost} moonstones`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoonstoneArt, { size: 16 }),
								" Buy · ",
								coinWords(d.cost)
							]
						})
					]
				}, d.id);
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "ps-dcard",
				"data-owned": worn("potion-lantern") || void 0,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ps-dcard__art",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanternArt, { size: 72 })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
						className: "ps-dcard__name",
						children: "Hundred Lantern"
					}),
					hasUnlock("potion-lantern", days ?? 0) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "ps-btn ps-btn--small",
						"aria-pressed": worn(LANTERN),
						onClick: () => onLook(LANTERN),
						children: worn("potion-lantern") ? "Hide" : "Show"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CenturyLock, { unlock: LANTERN })
				]
			})]
		})
	] });
	if (embedded) return body;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "ps-confirmbox",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "ps-decor-h",
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "ps-decorate",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "ps-decorate__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "ps-decor-h",
					className: "ps-h2",
					children: "Decorate your shop"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "ps-btn ps-btn--small",
					ref: closeRef,
					onClick: onClose,
					children: "Done"
				})]
			}), body]
		})
	});
}
/** Ids of the decorations and shop fronts the pupil could buy now. */
var decorToBuy = (shop) => [...DECOR.filter((d) => !shop.decor.includes(d.id) && d.cost <= stonesToSpend(shop) && decorOnSale(d, shop.at)).map((d) => d.id), ...FRONTS.filter((f) => f.cost > 0 && !shop.fronts.includes(f.id) && f.cost <= stonesToSpend(shop)).map((f) => `front:${f.id}`)];
/** The gold dot on Decorate (and the Workshop button) only shows for something newly affordable: once the pupil has
* looked at Decorate, things they chose not to buy stop lighting it up (James, 18 Dec 2026 NZ: "constantly shows"). */
var newToBuy = (shop, seen) => decorToBuy(shop).filter((id) => !seen.includes(id));
var MONTHS$1 = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December"
];
/** Each spell's picture (an emoji for now). */
var SPELL_ICONS = {
	slowmo: "🐌",
	frost: "❄️",
	burst: "💥",
	farsight: "🫧",
	crazytime: "⏰",
	clover: "🍀",
	call: "🔔",
	shine: "✨",
	shield: "🛡️",
	net: "🥅",
	longbrew: "⏳",
	longrush: "⚡",
	star: "🌟",
	quickhands: "👆",
	gamemaster: "🎲",
	nest: "🪺",
	gift: "🎁",
	hotstreak: "🔥"
};
//#endregion
//#region src/games/potion/words.ts
/**
* Potion Shop's words for pupils (docs/POTION-PLAN.md section 5): the guided first go, the next-step line and the
* status lines. Fixed lines here are read aloud by Bella (voiceLines.ts); lines with numbers in them are only shown.
*/
/** Pip the shop cat's guided first go: one thing lit up at a time. `until` is checked against the shop. */
var GUIDE = [
	{
		id: "answer",
		spot: "question",
		say: "Hello! I’m Pip, the shop cat. Pop a bubble from the cauldron and answer its question to brew your first coins."
	},
	{
		id: "save",
		spot: "question",
		say: "Well done! Keep popping bubbles. A little cauldron costs 15 coins."
	},
	{
		id: "buy",
		spot: "shop",
		say: "You have enough! Buy a little cauldron."
	},
	{
		id: "magic",
		spot: "magic",
		say: `Your cauldron makes coins by itself. Each right answer gives it 30 seconds of magic, so it works at full speed.`
	}
];
var GUIDE_DONE = "Now grow your shop! Answer, buy, and see what you can build.";
var SAY_SLOW = "Your shop is on slow speed. Answer a question to speed it up!";
var SAY_NEW_SHOP = "A new shop! Your moonstones make it grow faster.";
var SAY_NEW_KIND = "Something new for your shop!";
/** Said when the wizard pops in (the wizard's challenge). */
var SAY_WIZARD = "The wizard is here! Take his challenge for a big pile of coins.";
/** A maker kind's name for many of them, lower case: "little cauldrons", "spell libraries". */
var makersWord = (kind) => {
	const n = MAKERS[kind].name.toLowerCase();
	return n.endsWith("y") ? `${n.slice(0, -1)}ies` : `${n}s`;
};
/** Said when a Recipe is bought. */
var SAY_RECIPE = "Your recipe worked! Those makers are much faster now.";
/** Pip's tip once a pupil has moonstones and hasn't decorated yet (docs/POTION-DECOR-PLAN.md, D.3). */
var SAY_DECORATE = "You have moonstones to spend! Tap Decorate to make the shop your own. It never slows your shop.";
/** The magic meter's line. On a full day there are no bubbles, so it never asks for an answer. */
function magicLine(magic, stopped = false, dayFull = false) {
	if (magic <= 0 && dayFull) return stopped ? "Your shop has stopped until tomorrow’s bubbles." : "Slow speed until tomorrow’s bubbles.";
	if (magic <= 0 && stopped) return "Your shop has stopped. Pop a bubble to start it again!";
	if (magic <= 0) return "Slow speed. Answer to speed up!";
	return `Full speed for ${timeWords(magic)}`;
}
/** Bella's line when a pupil pops a rare bubble that isn't in their Bubble Book yet (one clip per bubble). */
var sayNewBubble = (name) => `Wow! A new bubble for your Bubble Book: the ${name}!`;
/** A rare bubble's prize time: "45 seconds", "1 minute", "3 hours", "3 days". */
function prizeWords(seconds) {
	const unit = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
	if (seconds < 60) return unit(seconds, "second");
	if (seconds < 3600) return unit(Math.round(seconds / 60), "minute");
	if (seconds < 86400) return unit(Math.round(seconds / 3600), "hour");
	return unit(Math.round(seconds / 86400), "day");
}
/** Bella, when a crazy bubble is popped. */
var SAY_CRAZY = "Crazy bubbles! Rare bubbles are twice as likely now!";
/** Bella, as a rare bubble the pupil hasn't got in their Bubble Book yet floats up. */
var SAY_NEW_RARE_UP = "A new rare bubble! Quick, pop it!";
/** Bella, when a lucky bubble is popped. */
var SAY_LUCKY = "A lucky bubble! Your next right answers pay double!";
/** Bella, when a rush bubble is popped. */
var SAY_RUSH = "Rush! Every maker is working three times as fast!";
/** Bella, as a streak bubble floats up (after every few right answers in a row). */
var SAY_STREAK = "What a streak! Pop the streak bubble!";
/** Bella, when a shiny bubble is popped. */
var SAY_SHINY = "Wow, a shiny bubble! Its prize is three times as big!";
/** A share as a percent: 0.154 as "15.4%", 2 as "200%". */
var pct = (x) => `${Math.round(x * 1e3) / 10}%`;
/** What a rare bubble's charm does for each find, and what it adds up to for this shop (docs/plans/potion-bubbles/CHARMS.md). */
function charmWords(shop, tier) {
	const c = CHARMS[tier];
	if (!c) return null;
	const total = c.each * charmFinds(shop, tier);
	switch (c.kind) {
		case "shop": return {
			each: `every maker +${pct(c.each)} each`,
			now: `+${pct(total)}`
		};
		case "newMakers": return {
			each: `moon breweries and galaxy cauldrons +${pct(c.each)} each`,
			now: `+${pct(total)}`
		};
		case "crazy": return {
			each: `crazy bubbles ${pct(c.each)} more often each`,
			now: `+${pct(total)}`
		};
		case "lucky": return {
			each: `lucky bubbles ${pct(c.each)} more often each`,
			now: `+${pct(total)}`
		};
		case "rare": return {
			each: `rare bubbles ${pct(c.each)} more often each`,
			now: `+${pct(total)}`
		};
		case "wizard": return {
			each: `the wizard's prize +${pct(c.each)} each`,
			now: `+${pct(total)}`
		};
		case "rush": return {
			each: `rush bubbles last ${c.each} s longer each`,
			now: `+${total} s`
		};
		case "magic": return {
			each: `magic holds ${c.each / 60} minute more each`,
			now: `+${total / 60} min`
		};
	}
}
/** The whole shop's charm bonus as words: "+15.4%". */
var shopCharmWords = (shop) => `+${pct(charmSum(shop, "shop"))}`;
//#endregion
//#region src/games/potion/Bubbles.tsx
var FILES = /* #__PURE__ */ Object.assign({
	"./art/paint/bubbles/bauble.webp": bauble_default,
	"./art/paint/bubbles/blossom.webp": blossom_default,
	"./art/paint/bubbles/coral.webp": coral_default,
	"./art/paint/bubbles/crystal.webp": crystal_default,
	"./art/paint/bubbles/dragonfire.webp": dragonfire_default,
	"./art/paint/bubbles/firefly.webp": firefly_default,
	"./art/paint/bubbles/fizzy.webp": fizzy_default,
	"./art/paint/bubbles/frosty.webp": frosty_default,
	"./art/paint/bubbles/galaxy.webp": galaxy_default$1,
	"./art/paint/bubbles/golden.webp": golden_default,
	"./art/paint/bubbles/matariki.webp": matariki_default,
	"./art/paint/bubbles/minty.webp": minty_default,
	"./art/paint/bubbles/moonbeam.webp": moonbeam_default,
	"./art/paint/bubbles/phoenix.webp": phoenix_default$1,
	"./art/paint/bubbles/rainbow.webp": rainbow_default,
	"./art/paint/bubbles/rosy.webp": rosy_default,
	"./art/paint/bubbles/starry.webp": starry_default,
	"./art/paint/bubbles/summer.webp": summer_default,
	"./art/paint/bubbles/sunset.webp": sunset_default,
	"./art/paint/bubbles/unicorn.webp": unicorn_default,
	"./art/paint/bubbles/wish.webp": wish_default
});
/** Each tier's own colour, for the drawn stand-in and its glow (same order as RARE_BUBBLES). */
var BUBBLE_COLOURS = [
	"#b6f36a",
	"#7ff0d8",
	"#ff9ccf",
	"#ffd34d",
	"#ff8a7a",
	"#bfe8ff",
	"#ff6bd6",
	"#ff9a4d",
	"#6d8bff",
	"#c49cff",
	"#e6ecff",
	"#ff6fb8",
	"#ff5a1f",
	"#9a5dff",
	"#ffb347",
	"#ffc6f5",
	"#fff3b0",
	"#e8283c"
];
/** What a tier's looks switch on (also read by the CSS through data- attributes). */
var bubbleFx = (tier) => tier >= RARE_BUBBLES.length ? {
	sparkle: true,
	trail: true,
	rays: false,
	shift: false,
	orbit: false
} : {
	sparkle: tier >= 3,
	trail: tier >= 6,
	rays: tier >= 9,
	shift: tier >= 12,
	orbit: tier >= 15
};
/** One rare bubble's picture: the painting if there is one, else a drawn glass bubble in its colour. A shiny one sparkles gold. */
function BubbleArt({ tier, size, shiny = false }) {
	const b = ALL_BUBBLES[tier];
	const src = b ? FILES[`./art/paint/bubbles/${b.id}.webp`] : void 0;
	const c = BUBBLE_COLOURS[tier] ?? "#fff";
	const fx = bubbleFx(tier);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "ps-rare",
		"data-tier": tier,
		"data-sparkle": fx.sparkle || void 0,
		"data-trail": fx.trail || void 0,
		"data-rays": fx.rays || void 0,
		"data-shift": fx.shift || void 0,
		"data-orbit": fx.orbit || void 0,
		"data-shiny": shiny || void 0,
		style: {
			["--c"]: c,
			["--t"]: tier,
			width: size,
			height: size
		},
		"aria-hidden": "true",
		children: [
			fx.rays && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "ps-rare__rays" }),
			src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "ps-rare__img",
				src,
				width: size,
				height: size,
				alt: "",
				draggable: false
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "ps-rare__glass" }),
			fx.sparkle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "ps-rare__sparks" }),
			fx.orbit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "ps-rare__orbit",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {})
				]
			}),
			shiny && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "ps-rare__shiny" })
		]
	});
}
/**
* A rare bubble rising out of the cauldron over RARE_STAY seconds, then gone. `since`: seconds since it floated up (the
* animation starts that far in, so a reload shows it where it should be). Its spot across the cauldron comes from its tier.
*/
/** Where a waiting bubble stops in its rise: before the fade-out at 88% (ps-rare-rise in potion.css). */
var HOLD_AT = .85;
var HELD_AT = {
	animation: "none",
	translate: "-0.5cqw -29.5cqh",
	opacity: 1
};
function RareBubbleButton({ tier, shiny = false, since, stay = 14, frozen = false, netted = false, hold = false, onPop, tapsLeft = 0, disabled }) {
	const b = ALL_BUBBLES[tier];
	const keep = frozen || netted || hold;
	const rise = frozen ? Math.min(stay, 14) : stay;
	const stop = keep ? rise * HOLD_AT : rise;
	const held = keep && since >= stop - .1;
	const style = {
		["--rt"]: tier,
		left: `${20 + tier * 37 % 55}%`,
		...held ? HELD_AT : {
			animationDuration: `${rise}s`,
			animationDelay: `${-Math.min(since, rise - .05)}s`
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: `ps-bubble ps-bubble--rare${frozen ? " ps-bubble--frozen" : ""}${netted ? " ps-bubble--netted" : ""}`,
		"data-tier": tier,
		"data-taps": tapsLeft || void 0,
		style,
		onClick: onPop,
		disabled,
		"aria-label": `A ${shiny ? "shiny " : ""}rare bubble: the ${b.name}${frozen ? ", frozen and waiting" : ""}${netted ? ", caught in your net" : ""}! Pop it for a maths question`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BubbleArt, {
			tier,
			size: 120,
			shiny
		})
	});
}
/** "A new bubble!" over the room: big, with its name and odds. Repeat finds get the small version. */
function BubbleFound({ tier, first, shiny = false, onClose }) {
	const b = ALL_BUBBLES[tier];
	(0, import_react.useEffect)(() => {
		const t = window.setTimeout(onClose, first ? 6e3 : 2600);
		return () => window.clearTimeout(t);
	}, [first, onClose]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `ps-found${first ? " ps-found--first" : ""}`,
		"data-tier": tier,
		role: "status",
		onClick: onClose,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BubbleArt, {
			tier,
			size: first || shiny ? 200 : 96,
			shiny
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
			first && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
				className: "ps-found__new",
				children: "New for your Bubble Book!"
			}),
			shiny && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", {
				className: "ps-found__new",
				children: [
					"✨ A shiny one! ",
					3,
					" times the prize!"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "ps-found__name",
				children: shiny ? `Shiny ${b.name}` : b.name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
				"1 in ",
				b.odds.toLocaleString("en-NZ"),
				" · answer right for its big prize!"
			] })
		] })]
	});
}
/** The Bubble Book: every rare bubble, found ones painted with their count and first day, the rest as "???". */
function BubbleBook({ shop, onClose }) {
	const closeRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		closeRef.current?.focus();
	}, []);
	const n = bookCount(shop);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "ps-confirmbox",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "ps-book-h",
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "ps-decorate ps-book",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "ps-decorate__top",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "ps-book-h",
						className: "ps-h2",
						children: "Bubble Book"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "ps-btn ps-btn--small",
						ref: closeRef,
						onClick: onClose,
						children: "Done"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "ps-decorate__note",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
						n,
						" of ",
						RARE_BUBBLES.length
					] }), " found. Now and then a rare bubble floats up out of the cauldron. Pop it before it drifts away to keep it here, then answer its question right for a big prize."]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "ps-decorate__note ps-book__charms",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Charms:" }),
						" every rare bubble you find gives your shop a lasting charm, and they add up (a shiny one counts ",
						3,
						" times). Your charms make every maker ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: shopCharmWords(shop) }),
						" faster."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "ps-book__grid",
					children: RARE_BUBBLES.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookCard, {
						shop,
						tier: i
					}, b.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "ps-book__h3",
					children: "Seasonal bubbles"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "ps-decorate__note",
					children: [
						"These only float up at their time of year. Shiny bubbles (about 1 in 20 rare ones) sparkle gold and pay ",
						3,
						" times the prize."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "ps-book__grid",
					children: SEASONAL_BUBBLES.map((b, j) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookCard, {
						shop,
						tier: RARE_BUBBLES.length + j,
						when: monthWords(b.months)
					}, b.id))
				})
			]
		})
	});
}
/** One page of the Bubble Book: found ones painted with their count, first day and shiny count; the rest as "???". */
function BookCard({ shop, tier, when }) {
	const b = ALL_BUBBLES[tier];
	const found = timesFound(shop, tier);
	const shiny = shop.shiny[tier] ?? 0;
	const on = firstFoundOn(shop, tier);
	const charm = charmWords(shop, tier);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "ps-bcard",
		"data-found": found > 0 || void 0,
		"data-shiny": shiny > 0 || void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "ps-bcard__art",
				children: found > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BubbleArt, {
					tier,
					size: 84,
					shiny: shiny > 0
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ps-bcard__unknown",
					"aria-hidden": "true",
					children: "?"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: found > 0 ? b.name : "???" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
				when ? `${when} only · ` : "",
				"1 in ",
				b.odds.toLocaleString("en-NZ")
			] }),
			found > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
				"Found ",
				found === 1 ? "once" : `${found} times`,
				on ? `, first on ${dayWords(on)}` : ""
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
				"Prize: ",
				prizeWords(b.seconds),
				" of coins (+",
				coinWords(rarePrize(shop, tier)),
				" now)"
			] }),
			shiny > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", {
				className: "ps-bcard__shiny",
				children: ["✨ Shiny × ", shiny]
			}),
			charm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", {
				className: "ps-bcard__charm",
				children: [
					"🔮 Charm: ",
					charm.each,
					found > 0 ? ` (now ${charm.now})` : ""
				]
			})
		]
	});
}
var MONTHS = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December"
];
var monthWords = (months) => months.map((m) => MONTHS[m - 1]).join(" and ");
/** '2026-12-03' as "3 Dec 2026". */
function dayWords(day) {
	const [y, m, d] = day.split("-").map(Number);
	const months = [
		"Jan",
		"Feb",
		"Mar",
		"Apr",
		"May",
		"Jun",
		"Jul",
		"Aug",
		"Sep",
		"Oct",
		"Nov",
		"Dec"
	];
	return months[m - 1] ? `${d} ${months[m - 1]} ${y}` : day;
}
//#endregion
//#region src/games/potion/Floaters.tsx
/**
* Floating "+coins" over the shop: a right answer sends up one big "+burst" with a shower of coins. Only for looks: the
* coins themselves come from the server. (Each maker used to send up its own little "+N" too, from 29 Nov 2026; James took
* those off on 21 Dec 2026 because late in the game they piled up over the makers and looked messy.)
*/
/** How big a "+N" is: bigger numbers are drawn bigger, so the shop's growth shows. */
var floatSize = (n) => Math.min(1.7, .9 + .11 * Math.log10(Math.max(1, n)));
var nextId = 1;
function useFloaters() {
	const [floaters, setFloaters] = (0, import_react.useState)([]);
	return {
		floaters,
		burst: (0, import_react.useCallback)((coins) => {
			if (coins < 1) return;
			const shower = Math.min(22, 6 + Math.round(2.2 * Math.log10(coins)));
			const out = [{
				id: nextId++,
				text: `+${coinWords(coins)}`,
				x: 50,
				y: 40,
				size: Math.min(3.2, floatSize(coins) * 1.5),
				secs: 2.4,
				kind: "burst",
				drift: 0
			}];
			for (let i = 0; i < shower; i++) out.push({
				id: nextId++,
				text: "🪙",
				x: 20 + Math.random() * 60,
				y: 45 + Math.random() * 30,
				size: 1 + Math.random() * .8,
				secs: 1.2 + Math.random() * 1.2,
				kind: "coin",
				drift: (Math.random() - .5) * 160
			});
			setFloaters((now) => [...now, ...out].slice(-44));
			const ids = new Set(out.map((f) => f.id));
			window.setTimeout(() => setFloaters((now) => now.filter((f) => !ids.has(f.id))), Math.max(...out.map((f) => f.secs)) * 1e3 + 100);
		}, [])
	};
}
/** The floaters over the whole shop. */
function FloaterLayer({ floaters }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "ps-floaters",
		"aria-hidden": "true",
		children: floaters.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: `ps-float ps-float--${f.kind}`,
			style: {
				left: `${f.x}%`,
				top: `${f.y}%`,
				fontSize: `${f.size}rem`,
				animationDuration: `${f.secs}s`,
				["--drift"]: `${f.drift}px`
			},
			children: f.text
		}, f.id))
	});
}
//#endregion
//#region src/games/potion/HowToPlay.tsx
/** How to play, on its own page. Every number is read from the game's settings (shared/potion/config.ts). */
function HowToPlay({ onBack, onReplayGuide }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ps-howto",
		"aria-labelledby": "ps-how-h",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "ps-howto__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					id: "ps-how-h",
					className: "ps-title",
					tabIndex: -1,
					ref: heading,
					children: "How to play"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "ps-btn",
					onClick: onBack,
					children: "Back to the shop"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "ps-h2",
					children: "Maths makes the magic"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Every right answer brings a burst of coins (",
					20,
					" seconds of everything your shop makes) and ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [30, " seconds of magic"] }),
					". With magic your shop works at full speed. It can hold up to ",
					timeWords(600),
					" of magic."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"With no magic left, your shop still sells slowly (",
					Math.round(SLOW_SPEED * 100),
					"% speed), even when the game is closed, for up to ",
					SLOW_CAP / 3600,
					" hours. Come back to see what it made! There is no clock on the questions: take your time and think. You can get up to ",
					100,
					" right answers a day. Once you have them all, your shop keeps selling slowly until tomorrow’s bubbles."
				] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "ps-h2",
					children: "Grow your shop"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Spend coins on potion-makers. Each one makes coins by itself. Every one you own makes the next one ",
					Math.round((COST_GROWTH - 1) * 100),
					"% dearer. Owning ",
					MILESTONES.join(", "),
					" of one kind doubles what that kind makes each time."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Buy makers from the ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "shelf" }),
					" along the bottom: tap a card to buy one. A gold 📜 or 💎 on a card buys its next Recipe or Crystal. ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "More" }),
					" shows every maker, with ×10, Max and the quick brews."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "ps-howto__kinds",
					children: MAKERS.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: m.name }),
						": costs ",
						coinWords(m.cost),
						" coins"
					] }, m.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Recipes" }),
					": own ",
					RECIPE_AT.join(", "),
					" of one kind to unlock its Recipes, then buy them with coins. Each one makes that kind several times better, and the cheaper the kind, the bigger its Recipe (",
					makersWord(0),
					" ",
					RECIPE_X[0],
					"×, ",
					makersWord(MAKERS.length - 1),
					" ",
					RECIPE_X[RECIPE_X.length - 1],
					"×). Recipes go when you open a new shop."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Crystals" }),
					" (from your ",
					10,
					"th shop): own ",
					CRYSTAL_AT.join(", "),
					" of one kind to unlock its Crystals, then buy them with coins, one after another. In order they are the ",
					CRYSTAL_NAMES.join(", "),
					": the ",
					CRYSTAL_NAMES[0],
					" makes that kind twice as much, then 4×, 8×, 16× and 32× in all with the ",
					CRYSTAL_NAMES[CRYSTAL_NAMES.length - 1],
					". Crystals are kept for good, even when you open a new shop."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"A new kind opens once you own one of the kind before it. ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Quick brews" }),
					" (",
					QUICK_BREWS.map((b) => coinWords(b.cost)).join(", "),
					" coins) make every right answer bring more."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Rare bubbles" }),
					" float up out of the cauldron now and then: ",
					RARE_BUBBLES.length,
					" kinds, from 1 in ",
					RARE_BUBBLES[0].odds,
					" to 1 in ",
					RARE_BUBBLES[RARE_BUBBLES.length - 1].odds.toLocaleString("en-NZ"),
					". Each stays about ",
					14,
					" seconds, then drifts away. Pop one to keep it in your ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Bubble Book" }),
					", then answer its question right for its prize: from ",
					prizeWords(RARE_BUBBLES[0].seconds),
					" of everything your shop makes, up to ",
					prizeWords(RARE_BUBBLES[RARE_BUBBLES.length - 1].seconds),
					" for the Wish bubble."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Bubble charms" }),
					": every rare bubble you have ever found gives your shop a lasting charm, and they add up with each one (a shiny one counts ",
					3,
					" times). Most make every maker a little faster; others bring more crazy, lucky or rare bubbles, longer rushes, a bigger wizard's prize or more magic. The Bubble Book shows each charm. They are kept when you open a new shop."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Crazy bubbles" }),
					" (rainbow, with ×2 on them) float up about every ",
					Math.round(5) / 2,
					" minutes. Pop one and twice as many bubbles come for ",
					60,
					" seconds, rare ones too. Pop another while it lasts and it doubles again: ×4, ×8, up to ×",
					16,
					"!"
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Lucky bubbles" }),
					" (green, with a clover) float up about every ",
					Math.round(250 / 60),
					" minutes: pop one and your next ",
					5,
					" right answers pay double. ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Rush bubbles" }),
					" (orange, ⚡) come about every ",
					Math.round(250 / 60),
					" minutes too: every maker works ",
					3,
					" times as fast for ",
					30,
					" seconds."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Fast fingers bubbles" }),
					" (pink, 👆) come about every ",
					Math.round(5),
					" minutes: pop one and you have ",
					30,
					" seconds to pop as many bubbles as you can, one tap each with no questions. Special and rare bubbles need ",
					5,
					" taps. When time is up, one question pays for them all: ",
					1,
					" second of everything your shop makes for each bubble, plus every rare bubble's prize."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Game bubbles" }),
					" (gold, with a picture) bring a little game: Guess jar 🫙, Hidden number 🔢, Perfect pour 🧪, Treasure map 🗺️, Swelling bubble 🎈, Double or nothing 🎲, Madam Grizzle the rival witch 🧹 and Magic mirror 🪞. The shop waits while you play, and the better you do, the more coins you win. A green ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Dragon egg" }),
					" bubble 🥚 lands in your nest: get ",
					20,
					" answers right the same day to hatch a pet. Each kind of pet makes your whole shop ",
					Math.round(PET_BONUS * 100),
					"% faster, for good."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Get ",
					5,
					" right in a row and a ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "streak bubble" }),
					" 🔥 floats up: the longer your streak, the bigger its prize (",
					10,
					" seconds of coins for each right answer in a row). A wrong answer starts the streak again."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"About 1 in ",
					20,
					" rare bubbles is ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "shiny" }),
					": it sparkles gold and its prize is ",
					3,
					" times as big. ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Seasonal bubbles" }),
					" only come at their time of year, like the ",
					SEASONAL_BUBBLES.map((b) => b.name).join(" and "),
					" in December."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "The wizard" }),
					" pops in about every ",
					4,
					" minutes and waits ",
					45,
					" seconds. Tap him (or his gold bubble) for his challenge question: get it right and your shop makes 7 times as much for 30 seconds, all at once. A miss costs nothing."
				] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "ps-h2",
					children: "Moonstones and a new shop"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"The more coins you make, the more moonstones you can earn. When a new shop would give you at least ",
					10,
					" moonstones (and at least as many as you have, or half as many from Shop ",
					15,
					"), you can open one. You start again with no coins, makers or Recipes, but every moonstone makes everything ",
					Math.round(STONE_BONUS * 100),
					"% faster, for ever."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Decorate" }),
					" your shop with moonstones (the Decorate tab in the Workshop 🧾): ",
					DECOR.length,
					" things to buy, from ",
					DECOR[0].cost,
					" to ",
					coinWords(DECOR[DECOR.length - 1].cost),
					" moonstones. ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Spending moonstones never slows your shop." }),
					" Your speed comes from every moonstone you have ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "earned" }),
					", so buying a decoration only changes how many you have ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "to spend" }),
					". Decorations stay for good, even in a new shop, and you can hide or show them."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Spells" }),
					" (the Spells tab in the Workshop) are bought with moonstones too and kept for good, and from Shop ",
					20,
					" most of them have more ranks: ",
					SHOP_SPELLS.map((sp) => sp.name).join(", "),
					". They slow or freeze bubbles, pop every bubble at once, warn you just before a rare bubble comes, make crazy and lucky bubbles last longer, bring more shiny ones, call the wizard, keep half your streak after a miss, catch a rare bubble you missed, or (Long brew, 10 levels) give each right answer more seconds of full speed."
				] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "ps-h2",
					children: "The Workshop"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Customer orders" }),
					": ",
					3,
					" customers come in each day. Every right answer works on the first order. A finished order makes the Workshop button glow: tap the order to collect its tip. Special customers (a mermaid, a giant, a dragon rider) tip three times as much."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Daily gift" }),
					" 🎁: your first right answer each day brings a gift of ",
					60,
					" seconds of coins for each school day in a row you play (up to ",
					10,
					"). Weekends don’t break your run."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Pets grow up" }),
					": every right answer helps each pet grow. At ",
					PET_LEVELS.join(", "),
					" right answers a pet goes up a level, and each level makes your whole shop ",
					Math.round(PET_LEVEL_BONUS * 100),
					"% faster. Level ",
					PET_LEVELS.length,
					" is fully grown."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Potion lab" }),
					" ⚗️: mix two ingredients (it costs coins) to find one of ",
					LAB_POTIONS.length,
					" potions. Each one found makes your whole shop ",
					Math.round(LAB_BONUS * 100),
					"% faster, for good."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Class cauldron" }),
					" 🫕: your whole class fills it together, about ",
					30,
					" right answers each a week. Fill it and everyone can take a prize. A new cauldron starts every Monday."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Sunstones" }),
					" ☀️: from shop ",
					20,
					", every new shop also brings sunstones. They buy upgrades and sunstone spells kept for good: ",
					SUN_UPGRADES.map((u) => u.name).join(", "),
					". The Sunstones tab says what each one does. Golden hour gets its own button once a day."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Event decorations" }), " 🎉: a summer sandcastle, Matariki stars and a blossom tree are only on sale at their time of year, with their own seasonal bubbles."] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "ps-h2",
					children: "Points"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"1 point for every ",
					POINTS.rightPerPoint,
					" right answers (up to ",
					POINTS.answerPointsPerDay,
					" a day), ",
					POINTS.newKind,
					" the first time you grow each new kind, ",
					POINTS.newShop,
					" for each new shop, and ",
					POINTS.newBubble,
					" for each new bubble in your Bubble Book. Your shop is kept for good."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "ps-btn",
					onClick: onReplayGuide,
					children: "Show me again with Pip"
				}) })
			] })
		]
	});
}
//#endregion
//#region src/games/potion/Games.tsx
/**
* Game bubbles (James's Yes votes, 6 Dec 2026 NZ; docs/plans/potion-games/PLAN.md): popping one opens a little game over
* the room (the game pauses like a menu). Each game ends with a score; the server pays GAME_BUBBLES[kind].prize[score]
* seconds of full speed in coins (Rival witch: her secret ingredient). The Dragon egg has no game: it sits in the nest.
*/
/** A ladder question inside a game; `onMarked` says if it was right once its feedback has shown. */
function LadderAsk({ ladder, title, note, onMarked }) {
	(0, import_react.useEffect)(() => ladder.open(), [ladder.question.id]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pg-ladder",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
			inline: true,
			question: ladder.question,
			title,
			note,
			helpMe: false,
			scribble: false,
			onSubmit: (a, ms) => ladder.submit(a, ms),
			onDone: (r) => {
				ladder.done();
				onMarked(r.correct);
			}
		}, ladder.question.id)
	});
}
var rnd = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
/** A number box with a Go button (Enter works too). */
function NumberAsk({ label, onAnswer, disabled }) {
	const [v, setV] = (0, import_react.useState)("");
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		ref.current?.focus();
	}, [label]);
	const go = () => {
		const n = Number(v.replace(/[\s,]/g, ""));
		if (v.trim() === "" || !Number.isFinite(n)) return;
		setV("");
		onAnswer(n);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "pg-ask",
		onSubmit: (e) => {
			e.preventDefault();
			go();
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
			className: "pg-ask__q",
			children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref,
				className: "pg-ask__in",
				inputMode: "numeric",
				autoComplete: "off",
				value: v,
				disabled,
				onChange: (e) => setV(e.target.value),
				"aria-label": `Answer: ${label}`
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "submit",
			className: "ps-btn ps-btn--small ps-btn--buy",
			disabled: disabled || v.trim() === "",
			children: "Go"
		})]
	});
}
/** Guess jar: beads shown for 4 seconds, then guess how many. */
function Jar({ finish }) {
	const n = (0, import_react.useMemo)(() => rnd(25, 140), []);
	const dots = (0, import_react.useMemo)(() => Array.from({ length: n }, () => ({
		x: rnd(6, 94),
		y: rnd(18, 94),
		c: rnd(0, 4)
	})), [n]);
	const [hidden, setHidden] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const t = window.setTimeout(() => setHidden(true), 4e3);
		return () => window.clearTimeout(t);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "pg-note",
			children: hidden ? "The lid is on! How many beads were in the jar?" : "Quick, look! How many beads are in the jar?"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `pg-jar${hidden ? " pg-jar--shut" : ""}`,
			"aria-hidden": "true",
			children: [!hidden && dots.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
				className: `pg-bead pg-bead--${d.c}`,
				style: {
					left: `${d.x}%`,
					top: `${d.y}%`
				}
			}, i)), hidden && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "pg-jar__lid",
				children: "🫙"
			})]
		}),
		hidden && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberAsk, {
			label: "How many beads?",
			onAnswer: (g) => {
				const off = Math.abs(g - n) / n;
				finish(off <= .1 ? 2 : off <= .25 ? 1 : 0, `There were ${n} beads. You guessed ${g}${off <= .1 ? ": super close!" : off <= .25 ? ": close!" : "."}`);
			}
		})
	] });
}
/** Hidden number: 1 to 100, with higher and lower clues. Fewer guesses pay more. */
function Hilo({ finish }) {
	const secret = (0, import_react.useMemo)(() => rnd(1, 100), []);
	const [tries, setTries] = (0, import_react.useState)([]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "pg-note",
			children: "I'm thinking of a number from 1 to 100. Fewer guesses win more coins!"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "pg-tries",
			children: tries.map((t, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: t.g }),
				" ",
				t.hint
			] }, i))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberAsk, {
			label: `Guess ${tries.length + 1}`,
			onAnswer: (g) => {
				const n = tries.length + 1;
				if (g === secret) return finish(n, `Yes, it was ${secret}! You found it in ${n} guess${n === 1 ? "" : "es"}.`);
				if (n >= 12) return finish(20, `It was ${secret}. Better luck next time!`);
				setTries((t) => [...t, {
					g,
					hint: g < secret ? "⬆️ higher" : "⬇️ lower"
				}]);
			}
		})
	] });
}
/** Perfect pour: hold the button to fill the flask to the fraction. */
function Pour({ finish }) {
	const [parts, take] = (0, import_react.useMemo)(() => {
		const d = [
			2,
			3,
			4,
			5,
			6,
			8,
			10
		][rnd(0, 6)];
		return [d, rnd(1, d - 1)];
	}, []);
	const [level, setLevel] = (0, import_react.useState)(0);
	const pouring = (0, import_react.useRef)(null);
	const done = (0, import_react.useRef)(false);
	const start = () => {
		if (done.current || pouring.current !== null) return;
		const t0 = performance.now(), l0 = level;
		const step = () => {
			setLevel(Math.min(1, l0 + (performance.now() - t0) / 4500));
			pouring.current = requestAnimationFrame(step);
		};
		pouring.current = requestAnimationFrame(step);
	};
	const stop = () => {
		if (pouring.current !== null) cancelAnimationFrame(pouring.current);
		pouring.current = null;
	};
	(0, import_react.useEffect)(() => stop, []);
	const check = () => {
		stop();
		done.current = true;
		const off = Math.abs(level - take / parts);
		finish(off <= .03 ? 2 : off <= .08 ? 1 : 0, `You poured ${Math.round(level * 100)}% and ${take}/${parts} is ${Math.round(take / parts * 100)}%${off <= .03 ? ": perfect!" : off <= .08 ? ": good pour!" : "."}`);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "pg-note",
			children: [
				"Fill the flask to ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", {
					className: "pg-frac",
					children: [
						take,
						"/",
						parts
					]
				}),
				" full. Hold the button to pour, let go to stop."
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pg-flask",
			"aria-label": `Flask ${Math.round(level * 100)}% full`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pg-flask__fill",
				style: { height: `${level * 100}%` }
			}), Array.from({ length: parts - 1 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
				className: "pg-flask__line",
				style: { bottom: `${(i + 1) / parts * 100}%` }
			}, i))]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pg-row",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "ps-btn ps-btn--buy pg-hold",
				onPointerDown: start,
				onPointerUp: stop,
				onPointerLeave: stop,
				onPointerCancel: stop,
				onKeyDown: (e) => {
					if (e.key === " " || e.key === "Enter") {
						e.preventDefault();
						start();
					}
				},
				onKeyUp: stop,
				onContextMenu: (e) => e.preventDefault(),
				children: "🧪 Hold to pour"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "ps-btn",
				onClick: check,
				disabled: level === 0,
				children: "Done"
			})]
		})
	] });
}
var MAP_N = 6;
/** Treasure map: follow the steps from the house and dig once. */
function MapGame({ finish }) {
	const plan = (0, import_react.useMemo)(() => {
		for (;;) {
			let x = rnd(0, 5), y = rnd(0, 5);
			const sx = x, sy = y;
			const steps = [];
			for (let i = 0; i < 3; i++) {
				const d = (i + sx % 2) % 2 === 0 ? rnd(0, 1) : rnd(2, 3), k = rnd(1, 3);
				const [dx, dy, w] = [
					[
						k,
						0,
						"right"
					],
					[
						-k,
						0,
						"left"
					],
					[
						0,
						-k,
						"up"
					],
					[
						0,
						k,
						"down"
					]
				][d];
				if (x + dx < 0 || x + dx >= MAP_N || y + dy < 0 || y + dy >= MAP_N) {
					i--;
					continue;
				}
				x += dx;
				y += dy;
				steps.push(`${k} ${w}`);
			}
			if (x !== sx || y !== sy) return {
				sx,
				sy,
				x,
				y,
				steps
			};
		}
	}, []);
	const [dug, setDug] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "pg-note",
		children: [
			"Start at the 🏠. Go ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: plan.steps.join(", then ") }),
			". Tap that square to dig!"
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pg-grid",
		style: { gridTemplateColumns: `repeat(${MAP_N}, 1fr)` },
		children: Array.from({ length: 36 }, (_, i) => {
			const cx = i % MAP_N, cy = Math.floor(i / MAP_N);
			const home = cx === plan.sx && cy === plan.sy, gold = cx === plan.x && cy === plan.y;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: `pg-cell pg-cell--map${dug === i ? " pg-cell--dug" : ""}`,
				disabled: dug !== null || home,
				"aria-label": home ? "The house" : `Dig ${cx + 1} across, ${cy + 1} down`,
				onClick: () => {
					setDug(i);
					window.setTimeout(() => finish(gold ? 1 : 0, gold ? "You dug up the treasure! 💰" : "Nothing there. The treasure was where the ❌ was!"), 1400);
				},
				children: home ? "🏠" : dug === i ? gold ? "💰" : "🕳️" : dug !== null && gold ? "❌" : ""
			}, i);
		})
	})] });
}
/** Swelling bubble: it grows; pop it before it bursts, then answer a ladder question to win it. */
function Swell({ ladder, finish }) {
	const burstAt = (0, import_react.useMemo)(() => 4 + Math.random() * 6.5, []);
	const [size, setSize] = (0, import_react.useState)(0);
	const [popped, setPopped] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (popped !== null) return;
		const t0 = performance.now();
		const id = window.setInterval(() => {
			const s = (performance.now() - t0) / 1100;
			if (s >= burstAt) {
				window.clearInterval(id);
				finish(0, "POP! It got too big and burst.");
			} else setSize(s);
		}, 50);
		return () => window.clearInterval(id);
	}, [popped, burstAt]);
	const s = Math.max(1, Math.min(10, Math.floor(size)));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "pg-note",
		children: popped === null ? "The bubble is swelling! The bigger it gets, the bigger the prize, but it could burst any moment." : `Size ${popped}! Get this right to win it.`
	}), popped === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: "pg-swell",
		style: { ["--s"]: String(.35 + size * .09) },
		disabled: size < 1,
		onClick: () => setPopped(s),
		"aria-label": `Pop the bubble at size ${s}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: size < 1 ? "" : s })
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LadderAsk, {
		ladder,
		title: `Size ${popped} bubble`,
		onMarked: (ok) => finish(ok ? popped : 0, ok ? `Right! A size ${popped} bubble.` : "Not quite this time.")
	})] });
}
/** Double or nothing: answer right, then keep the prize or double it with another question (up to 3 times). */
function Double({ shop, ladder, finish }) {
	const [won, setWon] = (0, import_react.useState)(0);
	const [asking, setAsking] = (0, import_react.useState)(true);
	const prize = (n) => coinWords(gamePrize(shop, "double", n));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: asking ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "pg-note",
		children: won === 0 ? `Get this right for ${prize(1)} coins.` : `For ${prize(won + 1)} coins! Wrong and you get nothing.`
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LadderAsk, {
		ladder,
		title: won === 0 ? "Double or nothing" : `Double ${won}!`,
		onMarked: (ok) => {
			if (!ok) return finish(0, "Oh no! Nothing this time.");
			if (won + 1 >= 4) return finish(4, "Three doubles! The biggest prize!");
			setWon(won + 1);
			setAsking(false);
		}
	})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "pg-note",
		children: [
			"Right! Keep ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: prize(won) }),
			" coins, or double to ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: prize(won + 1) }),
			" with another question?"
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pg-row",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "ps-btn ps-btn--buy",
			onClick: () => finish(won, `You kept ${prize(won)} coins. Smart!`),
			children: "Keep"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "ps-btn",
			onClick: () => setAsking(true),
			children: "🎲 Double!"
		})]
	})] }) });
}
var RIVAL_N = 5;
var RIVAL_TIME = 90;
/** Rival witch: get RIVAL_N ladder questions right before Madam Grizzle's brew is done. */
function Rival({ ladder, finish }) {
	const [right, setRight] = (0, import_react.useState)(0);
	const [left, setLeft] = (0, import_react.useState)(RIVAL_TIME);
	const over = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		const t0 = performance.now();
		const id = window.setInterval(() => {
			const l = RIVAL_TIME - (performance.now() - t0) / 1e3;
			if (l <= 0 && !over.current) {
				over.current = true;
				window.clearInterval(id);
				finish(0, "Madam Grizzle finished first. Cackle cackle!");
			} else setLeft(Math.max(0, l));
		}, 100);
		return () => window.clearInterval(id);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		gameArt("grizzle") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			className: "pg-grizzle",
			src: gameArt("grizzle"),
			alt: "Madam Grizzle"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "pg-note",
			children: [
				"🧹 Madam Grizzle bets she can brew faster than you! Get ",
				RIVAL_N,
				" right before her potion is done to win her secret ingredient."
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pg-race",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
				"You ",
				"🧪".repeat(right),
				"⚪".repeat(RIVAL_N - right)
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Grizzle ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
				className: "pg-race__bar",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: { width: `${(1 - left / RIVAL_TIME) * 100}%` } })
			})] })]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LadderAsk, {
			ladder,
			title: `Question ${right + 1} of ${RIVAL_N}`,
			onMarked: (ok) => {
				if (over.current || !ok) return;
				if (right + 1 >= RIVAL_N) {
					over.current = true;
					return finish(1, `You beat her with ${Math.ceil(left)} s to spare!`);
				}
				setRight(right + 1);
			}
		})
	] });
}
var MIR_W = 3;
/** Magic mirror: copy the pattern across the mirror line. */
function Mirror({ finish }) {
	const left = (0, import_react.useMemo)(() => {
		for (;;) {
			const p = Array.from({ length: 15 }, () => Math.random() < .4);
			if (p.filter(Boolean).length >= 4) return p;
		}
	}, []);
	const [right, setRight] = (0, import_react.useState)(() => Array(15).fill(false));
	/** The right-hand cell (rx, y) mirrors the left-hand cell (MIR_W - 1 - rx, y). */
	const want = (i) => left[Math.floor(i / MIR_W) * MIR_W + (2 - i % MIR_W)];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "pg-note",
			children: "Tap squares on the right so it is a mirror picture of the left."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pg-mirror",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pg-grid",
					style: { gridTemplateColumns: `repeat(${MIR_W}, 1fr)` },
					children: left.map((on, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: `pg-cell${on ? " pg-cell--on" : ""}` }, i))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pg-mirror__line",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pg-grid",
					style: { gridTemplateColumns: `repeat(${MIR_W}, 1fr)` },
					children: right.map((on, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: `pg-cell${on ? " pg-cell--on" : ""}`,
						"aria-pressed": on,
						"aria-label": `Square ${i % MIR_W + 1} across, ${Math.floor(i / MIR_W) + 1} down`,
						onClick: () => setRight((r) => r.map((x, j) => j === i ? !x : x))
					}, i))
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "pg-row",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "ps-btn ps-btn--buy",
				onClick: () => {
					const ok = right.every((on, i) => on === want(i));
					finish(ok ? 1 : 0, ok ? "A perfect reflection! ✨" : "Not quite a mirror picture. Look at the squares next to the line.");
				},
				children: "Check"
			})
		})
	] });
}
var GAMES = {
	jar: Jar,
	hilo: Hilo,
	pour: Pour,
	map: MapGame,
	swell: Swell,
	double: Double,
	rival: Rival,
	mirror: Mirror
};
/** A game bubble's game, over the room. `onDone(score)` sends the score; the window then shows what it won. */
function GameBox({ kind, shop, ladder, onDone }) {
	const g = GAME_BUBBLES.find((x) => x.id === kind);
	const [end, setEnd] = (0, import_react.useState)(null);
	const Game = kind === "egg" ? null : GAMES[kind];
	const coins = end ? gamePrize(shop, kind, end.score) : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "ps-confirmbox",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "pg-h",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "ps-decorate pg-box",
			"data-game": kind,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
					className: "ps-decorate__top",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						id: "pg-h",
						className: "ps-h2",
						children: [
							gameArt(kind) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								className: "pg-icon",
								src: gameArt(kind),
								alt: ""
							}) : g.emoji,
							" ",
							g.name
						]
					})
				}),
				!end && Game && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Game, {
					shop,
					ladder,
					finish: (score, line) => setEnd((e) => e ?? {
						score,
						line
					})
				}),
				end && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "pg-end",
						children: end.line
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "pg-note",
						children: coins > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							"You win ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["+", coinWords(coins)] }),
							" coins",
							kind === "rival" ? ` (your best maker 3 times as fast for 5 minutes)` : "",
							"!"
						] }) : "No coins this time."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "pg-row",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ps-btn ps-btn--buy",
							autoFocus: true,
							onClick: () => onDone(end.score),
							children: coins > 0 ? "Collect" : "Back to the shop"
						})
					})
				] })
			]
		})
	});
}
//#endregion
//#region src/games/potion/Extras.tsx
/**
* The Workshop panel (docs/plans/potion-more/PLAN.md, James 14 Dec 2026 NZ "do them all"): today's customer orders, the
* pets growing up, the potion lab, the class cauldron and (from shop SUN_FROM) sunstone upgrades. Every rule is in
* shared/potion/engine.ts; this only shows them and sends what the pupil picks.
*/
/** A painting if there is one, else the emoji. */
function Pic({ src, emoji, size, alt = "" }) {
	return src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "ps-xpic",
		src,
		alt,
		style: { height: size }
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "ps-xpic ps-xpic--emoji",
		style: { fontSize: size * .7 },
		"aria-hidden": "true",
		children: emoji
	});
}
function ExtrasPanel({ shop, cauldron, onMix, onSun, onClaim, onCollect, onClose, decorate, decorateDot, frontsDot, onTab, initialTab = "orders" }) {
	const [tab, setTab] = (0, import_react.useState)(initialTab);
	(0, import_react.useEffect)(() => onTab?.(tab), [tab]);
	const closeRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => closeRef.current?.focus(), []);
	(0, import_react.useEffect)(() => {
		const key = (e) => {
			if (e.key === "Escape") onClose();
		};
		window.addEventListener("keydown", key);
		return () => window.removeEventListener("keydown", key);
	}, [onClose]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "ps-confirmbox",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "ps-extras-h",
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "ps-decorate ps-extras",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "ps-decorate__top",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "ps-extras-h",
						className: "ps-h2",
						children: "Workshop"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "ps-btn ps-btn--small",
						ref: closeRef,
						onClick: onClose,
						children: "Done"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "ps-decorate__tabs",
					role: "tablist",
					"aria-label": "Workshop",
					children: [
						["orders", "🧾 Orders"],
						["decorate", "🌙 Decorate"],
						["fronts", "🏰 Shop fronts"],
						["spells", "🪄 Spells"],
						["pets", "🐾 Pets"],
						["lab", "⚗️ Lab"],
						["cauldron", "🫕 Class cauldron"],
						["sun", "☀️ Sunstones"]
					].map(([id, words]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						role: "tab",
						"aria-selected": tab === id,
						className: "ps-tab",
						onClick: () => setTab(id),
						children: [
							words,
							id === "orders" && ordersReady(shop) > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ps-dot",
								"aria-hidden": "true"
							}),
							id === "decorate" && decorateDot && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ps-dot",
								"aria-hidden": "true"
							}),
							id === "fronts" && frontsDot && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ps-dot",
								"aria-hidden": "true"
							}),
							id === "cauldron" && cauldron && !cauldron.claimed && cauldron.filled >= cauldron.goal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ps-dot",
								"aria-hidden": "true"
							})
						]
					}, id))
				}),
				tab === "orders" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Orders, {
					shop,
					onCollect
				}),
				tab === "decorate" && decorate("decor"),
				tab === "fronts" && decorate("fronts"),
				tab === "spells" && decorate("spells"),
				tab === "pets" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pets, { shop }),
				tab === "lab" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lab, {
					shop,
					onMix
				}),
				tab === "cauldron" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cauldron, {
					shop,
					cauldron,
					onClaim
				}),
				tab === "sun" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sun, {
					shop,
					onSun
				})
			]
		})
	});
}
function Orders({ shop, onCollect }) {
	const list = shop.orders?.list ?? [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "ps-decorate__note",
		children: "Three customers come in each day. Every right answer works on the first order. Finish one, then tap it here to collect the customer’s tip. Special customers tip three times as much!"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "ps-decorate__grid ps-xorders",
		children: list.map((o, i) => {
			const c = CUSTOMERS[o.who];
			const p = LAB_POTIONS[o.potion];
			const done = o.done >= o.need;
			const ready = orderReady(o);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "ps-dcard ps-xorder",
				"data-owned": o.paid || void 0,
				"data-ready": ready || void 0,
				"data-special": c.special || void 0,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
						src: customerArt(c.id),
						emoji: c.emoji,
						size: 72
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
						className: "ps-dcard__name",
						children: c.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: ["wants a ", p.name.toLowerCase()] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ps-xbar",
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${o.done / o.need * 100}%` } })
					}),
					ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "ps-btn ps-btn--buy ps-btn--small ps-xorder__collect",
						onClick: () => onCollect(i),
						children: [
							"🪙 Collect ",
							coinWords(secondsPrize(shop, o.tip)),
							" coins"
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: o.paid ? "Tip collected 🪙" : `${o.done} of ${o.need} right answers` }),
					!done && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
						"Tip: ",
						coinWords(secondsPrize(shop, o.tip)),
						" coins",
						c.special ? " ⭐" : ""
					] })
				]
			}, i);
		})
	})] });
}
function Pets({ shop }) {
	const any = shop.pets.some((n) => n > 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "ps-decorate__note",
		children: [
			any ? "Your pets grow with every right answer." : "Hatch a Dragon egg to get a pet. Then it grows with every right answer.",
			" Each level makes your whole shop ",
			Math.round(PET_LEVEL_BONUS * 100),
			"% faster, and at level ",
			PET_LEVELS.length,
			" a pet is fully grown."
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "ps-decorate__grid",
		children: PETS.map((p, i) => {
			const owned = shop.pets[i] > 0;
			const level = petLevel(shop, i);
			const next = PET_LEVELS[level];
			const xp = shop.petXp[i] ?? 0;
			const prev = level > 0 ? PET_LEVELS[level - 1] : 0;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "ps-dcard",
				"data-owned": owned || void 0,
				children: [
					owned ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
						src: level >= PET_LEVELS.length ? grownPetArt(p.id) : petArt(p.id),
						emoji: p.emoji,
						size: 72,
						alt: p.name
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ps-bcard__unknown",
						"aria-hidden": "true",
						children: "?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
						className: "ps-dcard__name",
						children: owned ? p.name : "???"
					}),
					owned && (next !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
							"Level ",
							level,
							" of ",
							PET_LEVELS.length
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ps-xbar",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${(xp - prev) / (next - prev) * 100}%` } })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
							next - xp,
							" more right answers to level ",
							level + 1
						] })
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "🌟 Fully grown!" }))
				]
			}, p.id);
		})
	})] });
}
function Lab({ shop, onMix }) {
	const [pick, setPick] = (0, import_react.useState)([]);
	const found = shop.lab.filter((n) => n > 0).length;
	const cost = labCost(shop);
	const potion = pick.length === 2 ? labPotion(pick[0], pick[1]) : -1;
	const known = potion >= 0 && shop.lab[potion] > 0;
	const toggle = (i) => setPick((p) => p.includes(i) ? p.filter((x) => x !== i) : [...p, i].slice(-2));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "ps-decorate__note",
			children: [
				"Pick two ingredients and mix them to find a new potion. Every potion you find makes your whole shop ",
				Math.round(LAB_BONUS * 100),
				"% faster, for good. ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
					found,
					" of ",
					LAB_POTIONS.length
				] }),
				" found."
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "ps-xlab",
			children: LAB_INGREDIENTS.map((g, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "ps-btn ps-xlab__ing",
				"aria-pressed": pick.includes(i),
				onClick: () => toggle(i),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: g.emoji
					}),
					" ",
					g.name
				]
			}, g.id))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "ps-xlab__mix",
			children: pick.length < 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
				"Pick ",
				2 - pick.length,
				" more ingredient",
				pick.length === 1 ? "" : "s",
				"."
			] }) : known ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
				"You know this one: ",
				LAB_POTIONS[potion].name,
				". Try another pair!"
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "ps-btn ps-btn--buy",
				disabled: shop.coins < cost,
				onClick: () => {
					onMix(pick[0], pick[1]);
					setPick([]);
				},
				children: [
					"Mix · ",
					coinWords(cost),
					" coins"
				]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "ps-book__grid",
			children: LAB_POTIONS.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "ps-bcard",
				"data-found": shop.lab[i] > 0 || void 0,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ps-bcard__art ps-xlab__art",
						children: shop.lab[i] > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
							src: potionArt(p.id),
							emoji: "🧪",
							size: 160,
							alt: p.name
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ps-bcard__unknown",
							"aria-hidden": "true",
							children: "?"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: shop.lab[i] > 0 ? p.name : "???" }),
					shop.lab[i] > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
						LAB_INGREDIENTS[p.a].emoji,
						" + ",
						LAB_INGREDIENTS[p.b].emoji
					] })
				]
			}, p.id))
		})
	] });
}
function Cauldron({ shop, cauldron, onClaim }) {
	if (!cauldron) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "ps-decorate__note",
		children: "The class cauldron needs a class. Ask your teacher to add you to one."
	});
	const full = cauldron.filled >= cauldron.goal;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "ps-xcauldron",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
				src: uiArt("classcauldron"),
				emoji: "🫕",
				size: 140
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "ps-decorate__note",
				children: [
					"Your whole class fills this cauldron together. Every right answer anyone in your class gets this week adds a drop. Fill it by Sunday and everyone gets a prize: ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [coinWords(secondsPrize(shop, 900)), " coins"] }),
					" for you."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "ps-xbar ps-xbar--big",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${Math.min(100, cauldron.filled / cauldron.goal * 100)}%` } })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: cauldron.filled }),
				" of ",
				cauldron.goal,
				" right answers this week. You put in ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: shop.week.id === weekId(nzDate(/* @__PURE__ */ new Date())) ? shop.week.right : 0 }),
				"."
			] }),
			cauldron.claimed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "✅ Prize taken this week. A new cauldron starts on Monday." }) : full ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "ps-btn ps-btn--buy",
				onClick: onClaim,
				children: "Take the prize!"
			}) : null
		]
	});
}
function Sun({ shop, onSun }) {
	const left = shop.sunstones - shop.sunSpent;
	const gain = sunGain(shop);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "ps-decorate__note ps-xsun",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
			src: uiArt("sunstone"),
			emoji: "☀️",
			size: 40
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
			"From shop ",
			20,
			", every new shop also brings sunstones. They buy upgrades that last for good.",
			" ",
			gain > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				"Your next new shop brings ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: gain }),
				"."
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				"You’re on shop ",
				shop.shops + 1,
				": ",
				20 - shop.shops - 1,
				" more new shops to go."
			] }),
			" ",
			"You have ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: left }),
			" to spend."
		] })]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "ps-decorate__grid ps-decorate__grid--spells",
		children: SUN_UPGRADES.map((u) => {
			const level = sunLevel(shop, u.id);
			const cost = u.costs[level];
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "ps-dcard ps-scard",
				"data-owned": level > 0 || void 0,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
						src: sunArt(u.id),
						emoji: u.emoji,
						size: 56
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", {
						className: "ps-dcard__name",
						children: [u.name, u.costs.length > 1 ? ` (${level}/${u.costs.length})` : ""]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", {
						className: "ps-scard__does",
						children: [u.each, [
							"sunfire",
							"suncoin",
							"sunmagic"
						].includes(u.id) ? " each level" : ""]
					}),
					cost === void 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
						className: "ps-dcard__owned",
						children: "All yours"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "ps-btn ps-btn--buy ps-btn--small",
						disabled: left < cost,
						onClick: () => onSun(u.id),
						"aria-label": `${u.name}: ${cost} sunstones`,
						children: [
							"☀️ ",
							level > 0 ? "Upgrade" : "Buy",
							" · ",
							cost
						]
					})
				]
			}, u.id);
		})
	})] });
}
//#endregion
//#region src/games/potion/HubButtons.tsx
/**
* Potion Shop fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to
* the hub and the sound switch sit on the painting instead.
*/
function HubButtons() {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "ps-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "ps-btn ps-btn--glass",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), " Hub"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MusicButton, { className: "ps-btn ps-btn--glass" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "ps-btn ps-btn--glass",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ps-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "ps-btn ps-btn--glass" })
		]
	});
}
//#endregion
//#region src/games/potion/factText.ts
function factText(q, answer) {
	const money = q.parts.includes("$");
	const shown = q.choiceLabels?.[answer] ?? (money ? answer.toFixed(2) : String(answer));
	return q.parts.map((p) => p.includes("?") ? p.replace("?", shown) : p).join(money ? "" : " ");
}
//#endregion
//#region src/games/potion/voiceLines.ts
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/potion/";
//#endregion
//#region src/games/potion/PotionGame.tsx
/**
* Potion Shop's screen (docs/POTION-PLAN.md sections 4 and 5). Full window: one painting of the wizard's workshop, where
* every kind the pupil owns stands and sends up its coins, the big cauldron whose bubbles bring questions, the coins and
* magic in a corner, and the "All makers" list over the top. The server is the boss: every reply replaces the shop; between replies
* the same rules (shared/potion/engine.ts) animate it from the server's clock. Buys go with the next answer, or on their
* own a moment later.
*/
/** Buys wait this long for an answer to travel with, then go on their own. */
var BUY_SEND_MS = 1500;
/** The bubbles rising from the cauldron: where each starts (% across), how big (% of the room's width), and how long it takes to float up. */
var BUBBLES = [
	{
		x: 22,
		size: 4.2,
		secs: 6.5,
		delay: 0,
		hue: 0
	},
	{
		x: 58,
		size: 5,
		secs: 7.5,
		delay: -2.4,
		hue: 170
	},
	{
		x: 38,
		size: 3.6,
		secs: 6,
		delay: -4.1,
		hue: 260
	},
	{
		x: 70,
		size: 3.9,
		secs: 7,
		delay: -5.6,
		hue: 300
	},
	{
		x: 12,
		size: 3.4,
		secs: 8,
		delay: -3.2,
		hue: 60
	}
];
/**
* Where each maker stands in the workshop painting, in MAKERS order: x and y (its feet) as % of the room, h its height as
* % of the room's width. x/y/h for a wide screen (the whole painting, above the shop shelf); px/py/ph for an upright phone or iPad, where only
* the middle of the painting shows.
*/
var SPOTS = [
	{
		x: 36,
		y: 72,
		h: 5.8,
		px: 16,
		py: 72,
		ph: 13
	},
	{
		x: 25,
		y: 81,
		h: 6.3,
		px: 16,
		py: 60,
		ph: 15
	},
	{
		x: 12,
		y: 79,
		h: 8.1,
		px: 16,
		py: 49,
		ph: 16
	},
	{
		x: 26,
		y: 58,
		h: 7.5,
		px: 16,
		py: 37,
		ph: 15
	},
	{
		x: 10,
		y: 48,
		h: 8.5,
		px: 16,
		py: 25,
		ph: 17
	},
	{
		x: 34,
		y: 40,
		h: 11,
		px: 84,
		py: 25,
		ph: 17
	},
	{
		x: 20,
		y: 24,
		h: 8,
		px: 84,
		py: 37,
		ph: 16
	},
	{
		x: 71,
		y: 28,
		h: 8,
		px: 84,
		py: 49,
		ph: 16
	},
	{
		x: 77,
		y: 43,
		h: 8,
		px: 84,
		py: 60,
		ph: 15
	},
	{
		x: 79,
		y: 71,
		h: 8.5,
		px: 84,
		py: 72,
		ph: 16
	}
];
/** A landscape screen big enough to keep the makers list open beside the room. */
var WIDE = "(min-aspect-ratio: 3/2) and (min-width: 900px) and (min-height: 560px)";
/** localStorage: decorations and shop fronts already looked at on Decorate (see newToBuy). */
var DECOR_SEEN_KEY = "potion-decor-seen";
function useWide() {
	const [wide, setWide] = (0, import_react.useState)(() => typeof window !== "undefined" && !!window.matchMedia?.(WIDE).matches);
	(0, import_react.useEffect)(() => {
		const m = window.matchMedia?.(WIDE);
		if (!m) return;
		const on = () => setWide(m.matches);
		on();
		m.addEventListener("change", on);
		return () => m.removeEventListener("change", on);
	}, []);
	return wide;
}
/** Which guide step the pupil is on, from their shop. */
function guideStepOf(shop) {
	if (shop.kinds > 0) return "magic";
	if (shop.coins >= MAKERS[0].cost) return "buy";
	if (shop.right > 0) return "save";
	return "answer";
}
function PotionGame({ backend, extra, trial = false }) {
	const { soundOn } = useSound();
	const [view, setView] = (0, import_react.useState)(null);
	const [problem, setProblem] = (0, import_react.useState)("");
	const [awayCoins, setAwayCoins] = (0, import_react.useState)(0);
	const [howTo, setHowTo] = (0, import_react.useState)(false);
	const [confirmShop, setConfirmShop] = (0, import_react.useState)(false);
	const [toast, setToast] = (0, import_react.useState)("");
	const [replayGuide, setReplayGuide] = (0, import_react.useState)(null);
	const [guideSkipped, setGuideSkipped] = (0, import_react.useState)(false);
	const [questionKey, setQuestionKey] = (0, import_react.useState)(0);
	/** The pupil took the wizard's challenge: the question on screen is his. */
	const [wizardOn, setWizardOn] = (0, import_react.useState)(false);
	/** A bubble was popped: its question is up (James, 29 Nov 2026: pop bubbles from the cauldron for questions). */
	const [asking, setAsking] = (0, import_react.useState)(false);
	/** The full makers list ("More" on the shelf), over the workshop. Was always open on wide screens until the shelf (21 Dec 2026). */
	const [drawer, setDrawer] = (0, import_react.useState)(false);
	/** The Decorate panel (moonstone decorations, docs/POTION-DECOR-PLAN.md), and the one that just moved in (it sparkles). */
	/** The Workshop tab to open on (Decorate now lives in the Workshop, James 14 Dec 2026 NZ). */
	const [extrasTab, setExtrasTab] = (0, import_react.useState)("orders");
	const openWorkshop = (tab) => {
		setExtrasTab(tab);
		setExtrasOpen(true);
	};
	const [decorSeen, setDecorSeen] = (0, import_react.useState)(() => {
		try {
			const v = JSON.parse(localStorage.getItem(DECOR_SEEN_KEY) ?? "[]");
			return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
		} catch {
			return [];
		}
	});
	const [decorLooked, setDecorLooked] = (0, import_react.useState)([]);
	const closeWorkshop = () => {
		setExtrasOpen(false);
		if (!decorLooked.length || !view) return;
		const fronts = decorLooked.includes("fronts");
		const decor = decorLooked.includes("decorate");
		setDecorLooked([]);
		const next = [.../* @__PURE__ */ new Set([...decorSeen, ...decorToBuy(view.shop).filter((id) => id.startsWith("front:") ? fronts : decor)])];
		setDecorSeen(next);
		try {
			localStorage.setItem(DECOR_SEEN_KEY, JSON.stringify(next));
		} catch {}
	};
	/** A game bubble's game open over the room (docs/plans/potion-games/PLAN.md). */
	const [gameKind, setGameKind] = (0, import_react.useState)(null);
	const [freshDecor, setFreshDecor] = (0, import_react.useState)(null);
	/** Moving into a new shop front: the room fades in and everything hops into place. */
	const [movingIn, setMovingIn] = (0, import_react.useState)(0);
	/** Pip's Decorate tip, put away for this visit. */
	const [decorTipOff, setDecorTipOff] = (0, import_react.useState)(false);
	/** The Bubble Book (rare bubbles, docs/plans/potion-bubbles/PLAN.md), and the rare bubble just popped (celebrated). */
	const [bookOpen, setBookOpen] = (0, import_react.useState)(false);
	/** The Workshop panel (orders, pets, lab, class cauldron, sunstones) and the class cauldron as last seen. */
	const [extrasOpen, setExtrasOpen] = (0, import_react.useState)(false);
	const [cauldron, setCauldron] = (0, import_react.useState)(null);
	const [found, setFound] = (0, import_react.useState)(null);
	const closeFound = (0, import_react.useCallback)(() => setFound(null), []);
	/** Century Club looks (free, local, never in the shop save). */
	const days = useCenturyDays();
	const looks = useLooks(days);
	const wide = useWide();
	const [, setTick] = (0, import_react.useState)(0);
	const base = (0, import_react.useRef)(null);
	const offset = (0, import_react.useRef)(0);
	/** Slow speed doesn't stop before this (the server's clock): the end of a day with all its right answers done. */
	const freeUntil = (0, import_react.useRef)(0);
	const queued = (0, import_react.useRef)([]);
	const chain = (0, import_react.useRef)(Promise.resolve());
	const version = (0, import_react.useRef)(0);
	const sendTimer = (0, import_react.useRef)(null);
	const nextQuestion = (0, import_react.useRef)(null);
	const say = (0, import_react.useCallback)((text) => {
		if (soundOn) speak(text, VOICE_FOLDER);
	}, [soundOn]);
	const take = (0, import_react.useCallback)((reply, sent) => {
		base.current = reply.shop;
		offset.current = reply.serverNow - Date.now();
		freeUntil.current = reply.freeUntil ?? 0;
		version.current = reply.version;
		queued.current = queued.current.slice(sent);
	}, []);
	const load = (0, import_react.useCallback)(async () => {
		setProblem("");
		try {
			const r = await backend.load();
			queued.current = [];
			take(r, 0);
			setView(r);
			setAwayCoins(r.awayCoins);
			setCauldron(r.cauldron ?? null);
			setQuestionKey((k) => k + 1);
		} catch (e) {
			setProblem(e instanceof Error ? e.message : "The potion shop couldn’t open just now.");
		}
	}, [backend, take]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	/** Sends the queued buys (and an answer, if given), after any request already on its way. */
	const send = (0, import_react.useCallback)((answer, open = false, pop) => {
		if (sendTimer.current !== null) {
			window.clearTimeout(sendTimer.current);
			sendTimer.current = null;
		}
		const run = chain.current.catch(() => void 0).then(async () => {
			const actions = [...queued.current];
			try {
				const reply = await backend.act(version.current, actions, answer, open, pop);
				take(reply, actions.length);
				if (reply.cauldron !== void 0) setCauldron(reply.cauldron);
				setView((v) => v ? {
					...reply,
					question: answer ? v.question : reply.question
				} : reply);
				return reply;
			} catch (e) {
				if (e instanceof PotionError && e.code === "moved") load();
				throw e;
			}
		});
		chain.current = run;
		return run;
	}, [
		backend,
		load,
		take
	]);
	const sendSoon = (0, import_react.useCallback)(() => {
		if (sendTimer.current !== null) window.clearTimeout(sendTimer.current);
		sendTimer.current = window.setTimeout(() => {
			sendTimer.current = null;
			send().catch(() => setProblem("Your shop couldn’t be saved just now. It will try again with your next answer."));
		}, BUY_SEND_MS);
	}, [send]);
	(0, import_react.useEffect)(() => () => {
		if (queued.current.length) send().catch(() => void 0);
	}, [send]);
	(0, import_react.useEffect)(() => {
		const t = window.setInterval(() => setTick((n) => n + 1), 250);
		return () => window.clearInterval(t);
	}, []);
	const shop = base.current ? applyActions(advance(base.current, Date.now() + offset.current, freeUntil.current), queued.current).shop : null;
	/** No magic and the slow hours are used up: nothing sells until the next right answer. */
	const stopped = !!shop && shopStopped(shop, freeUntil.current);
	const { floaters, burst } = useFloaters();
	/** A right answer's coins, shown as a burst when its question closes. */
	const pendingBurst = (0, import_react.useRef)(0);
	const [bump, setBump] = (0, import_react.useState)(0);
	const seen = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!shop) return;
		const was = seen.current;
		seen.current = {
			kinds: shop.kinds,
			shops: shop.shops
		};
		if (!was) return;
		if (shop.shops > was.shops) {
			setToast(`A new shop! ${shop.stones} moonstones make everything ${Math.round(shop.stones * STONE_BONUS * 100)}% faster.`);
			say(SAY_NEW_SHOP);
			playSound("win");
		} else if (shop.kinds > was.kinds && shop.kinds > 1) {
			setToast(`New! ${MAKERS[shop.kinds - 1].name}`);
			say(SAY_NEW_KIND);
			playSound("badge");
		}
	});
	(0, import_react.useEffect)(() => {
		if (!toast) return;
		const t = window.setTimeout(() => setToast(""), 3500);
		return () => window.clearTimeout(t);
	}, [toast]);
	const guideOn = !!view && !!shop && (!view.guideSeen && !guideSkipped || replayGuide !== null);
	/** Changes only when a saved count an achievement or the trophy uses moves (kinds, new shops, a million in one shop, decorations, shop fronts). */
	const earnKey = view ? `${view.shop.kinds}|${view.shop.shops}|${view.shop.best >= 1e6}|${view.shop.decor.length}|${view.shop.fronts.length}|${bookCount(view.shop)}` : null;
	const now = Date.now() + offset.current;
	/**
	* Game time: the bubbles' clock (server time less the time questions were open). It stands still while a question is
	* open (the pause, James 4 Dec 2026 NZ), and the server moves it on by the same amount when the question ends.
	*/
	const askG = (0, import_react.useRef)(null);
	/**
	* A menu over the room (Decorate, the Bubble Book, How to play, or the makers list where it covers the room) pauses
	* the game the same way (James, 5 Dec 2026: "could the game pause when a menu is open too?").
	*/
	const menuOpen = bookOpen || extrasOpen || howTo || drawer || gameKind !== null;
	const menuPause = (0, import_react.useRef)(false);
	const gnow = (asking || menuOpen) && askG.current !== null ? askG.current : now - (view?.paused ?? 0);
	(0, import_react.useEffect)(() => {
		if (!view || asking) return;
		if (menuOpen && !menuPause.current) {
			menuPause.current = true;
			askG.current = now - view.paused;
			send(void 0, true).catch(() => void 0);
		} else if (!menuOpen && menuPause.current) {
			menuPause.current = false;
			askG.current = null;
			send(void 0, false, { close: true }).catch(() => void 0);
		}
	}, [menuOpen, !!view]);
	/** 100 right answers today: no more bubbles until tomorrow (James, 29 Nov 2026). The shop keeps selling. */
	const dayFull = !!view && view.rightToday >= 100;
	const wizardIn = !!shop && !guideOn && !dayFull && wizardHere(shop, now);
	const calledOut = (0, import_react.useRef)({
		at: 0,
		when: 0
	});
	const newRareUp = !!view && !dayFull && !asking && (view.rares ?? []).find((r) => gnow >= r.at && gnow < r.at + 3e3 && timesFound(view.shop, r.tier) === 0);
	(0, import_react.useEffect)(() => {
		if (!newRareUp || newRareUp.at === calledOut.current.at || Date.now() - calledOut.current.when < 2e4) return;
		calledOut.current = {
			at: newRareUp.at,
			when: Date.now()
		};
		say(SAY_NEW_RARE_UP);
		playSound("badge");
	});
	/** A crazy spell running: how many times as many bubbles, and seconds left. */
	const crazyLevel = view ? crazyLevelAt(view.crazy ?? [], gnow) : 1;
	const crazyLeft = view ? Math.ceil(Math.max(0, ...(view.crazy ?? []).filter((s) => s.from <= gnow && s.until > gnow).map((s) => s.until - gnow)) / 1e3) : 0;
	const saidWizard = (0, import_react.useRef)(0);
	(0, import_react.useEffect)(() => {
		if (!wizardIn || !shop || saidWizard.current === shop.wizardAt) return;
		saidWizard.current = shop.wizardAt;
		if (soundOn) playSound("win");
		say(SAY_WIZARD);
	}, [
		wizardIn,
		shop?.wizardAt,
		say,
		soundOn
	]);
	const guideStep = !guideOn || !shop ? null : replayGuide !== null ? GUIDE[replayGuide].id : guideStepOf(shop);
	const guideLine = guideStep ? GUIDE.find((g) => g.id === guideStep).say : "";
	(0, import_react.useEffect)(() => {
		if (guideLine) say(guideLine);
	}, [guideLine, say]);
	const finishGuide = () => {
		setReplayGuide(null);
		setGuideSkipped(true);
		if (view && !view.guideSeen) chain.current = chain.current.catch(() => void 0).then(async () => {
			try {
				const r = await backend.guideSeen();
				take(r, 0);
				setView((v) => v ? {
					...v,
					guideSeen: true,
					version: r.version
				} : v);
			} catch {}
		});
		say(GUIDE_DONE);
	};
	const decorTip = !!shop && !guideOn && !decorTipOff && !extrasOpen && !asking && shop.stones > 0 && shop.decor.length === 0 && shop.fronts.length === 0;
	const saidDecorTip = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (decorTip && !saidDecorTip.current) {
			saidDecorTip.current = true;
			say(SAY_DECORATE);
		}
	}, [decorTip, say]);
	const slow = !!shop && shop.magic <= 0 && shop.kinds > 0;
	const saidSlow = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (slow && !saidSlow.current && !guideOn && !dayFull) say(SAY_SLOW);
		saidSlow.current = slow;
	}, [
		slow,
		guideOn,
		dayFull,
		say
	]);
	const buy = (action) => {
		if (!shop) return;
		if (!applyActions(shop, [action]).done) return;
		queued.current = [...queued.current, action];
		if ("crystal" in action) {
			setToast(`💎 ${nextCrystal(shop, action.crystal).name}! Your ${makersWord(action.crystal)} now make ${nextCrystal(shop, action.crystal).times} times as much, for good.`);
			playSound("win");
		} else if ("recipe" in action) {
			setToast(`Recipe ${shop.recipes[action.recipe] + 1}! Your ${makersWord(action.recipe)} now make ${nextRecipe(shop, action.recipe).times} times as much.`);
			say(SAY_RECIPE);
			playSound("badge");
		} else playSound("chest");
		setTick((n) => n + 1);
		sendSoon();
	};
	const buyDecor = (id) => {
		if (!shop) return;
		if (!applyActions(shop, [{ decor: id }]).done) return;
		buy({ decor: id });
		playSound("badge");
		setFreshDecor(id);
		window.setTimeout(() => setFreshDecor((f) => f === id ? null : f), 2200);
		setToast(`The ${DECOR.find((d) => d.id === id).name.toLowerCase()} has moved in!`);
	};
	const buySpell = (id) => {
		if (!shop || !applyActions(shop, [{ spell: id }]).done) return;
		buy({ spell: id });
		playSound("win");
		const sp = SHOP_SPELLS.find((x) => x.id === id);
		setToast(`✨ ${sp.name}: ${sp.levels[spellLevel(shop, id)]}!`);
	};
	/** Potion lab: two ingredients mixed (docs/plans/potion-more/PLAN.md). */
	const mixLab = (a, b) => {
		if (!shop || !applyActions(shop, [{ mix: [a, b] }]).done) return;
		const i = labPotion(a, b);
		buy({ mix: [a, b] });
		playSound("win");
		setToast(`⚗️ You found ${LAB_POTIONS[i].name}! Your whole shop is ${Math.round(LAB_BONUS * 100)}% faster, for good.`);
	};
	const buySunUp = (id) => {
		if (!shop || !applyActions(shop, [{ sun: id }]).done) return;
		buy({ sun: id });
		playSound("win");
		setToast(`☀️ ${SUN_UPGRADES.find((u) => u.id === id).name} level ${sunLevel(shop, id) + 1}!`);
	};
	/** A finished order tapped: its tip is collected (James, 14 Dec 2026 NZ). */
	const collectTip = (i) => {
		if (!shop) return;
		const o = shop.orders?.list[i];
		const after = applyActions(shop, [{ collect: i }]);
		if (!o || !after.done) return;
		const coins = after.shop.coins - shop.coins;
		buy({ collect: i });
		pendingBurst.current += coins;
		showBurst();
		playSound("win");
		setToast(`🧾 ${CUSTOMERS[o.who].name} tipped you ${coinWords(coins)} coins!`);
	};
	/** The class cauldron is full: take its prize (the server checks the class's count). */
	const claimCauldron = () => {
		send(void 0, false, { cauldron: true }).then((r) => {
			if (!r.cauldronPaid) return;
			pendingBurst.current += r.cauldronPaid;
			showBurst();
			playSound("win");
			setToast(`🫕 Your class filled the cauldron! +${coinWords(r.cauldronPaid)} coins.`);
		}).catch(() => setProblem("Your shop couldn’t be saved just now. It will try again with your next answer."));
	};
	const moveIn = (action, id) => {
		if (!shop || !applyActions(shop, [action]).done) return;
		if (looks.worn("potion-tower")) looks.toggle(TOWER);
		buy(action);
		playSound("win");
		setMovingIn((n) => n + 1);
		setExtrasOpen(false);
		setToast(`Welcome to your ${FRONTS.find((f) => f.id === id).name.toLowerCase()}!`);
	};
	const onSubmit = (value) => {
		const q = view.question;
		/** The rare bubble whose question this is (popped earlier), for the reward line. */
		const rareName = view.rare !== null && view.rare !== void 0 ? `${view.rareShiny ? "shiny " : ""}${ALL_BUBBLES[view.rare]?.name}` : void 0;
		return send({
			slot: q.slot,
			value,
			wizard: wizardOn
		}).then((r) => {
			nextQuestion.current = r.question;
			const m = r.marked;
			if (r.hatched !== void 0 && PETS[r.hatched]) {
				playSound("win");
				setToast(`🐣 Your Dragon egg hatched! A ${PETS[r.hatched].name} ${PETS[r.hatched].emoji} joins your shop: everything ${Math.round(PET_BONUS * 100)}% faster for each kind of pet.`);
			}
			const news = [];
			if (r.giftPaid) news.push(`🎁 Daily gift: +${coinWords(r.giftPaid.coins)} coins${r.giftPaid.run > 1 ? ` (${r.giftPaid.run} days in a row!)` : ""}`);
			const order = r.orderReady !== void 0 ? r.shop.orders?.list[r.orderReady] : void 0;
			if (order) news.push(`🧾 ${CUSTOMERS[order.who].name}'s order is ready! Open the Workshop to collect your tip.`);
			if (r.petGrew && PETS[r.petGrew.pet]) news.push(r.petGrew.level >= PET_LEVELS.length ? `🌟 Your ${PETS[r.petGrew.pet].name} is fully grown!` : `🐾 Your ${PETS[r.petGrew.pet].name} grew to level ${r.petGrew.level}!`);
			if (news.length) setToast(news.join(" "));
			if (m.correct && !m.quick) {
				playSound(m.wizard || order || r.petGrew ? "win" : "item");
				pendingBurst.current += burstOf(r.shop) + (m.wizard ?? 0) + (m.rare ?? 0) + (m.lucky ?? 0) + (m.fast ?? 0) + (m.shower ?? 0) + (r.giftPaid?.coins ?? 0);
				if (m.rare) playSound("win");
			}
			const fromWizard = (m.wizard ? ` and +${coinWords(m.wizard)} from the wizard!` : "") + (m.rare && (m.rares ?? 0) > 1 ? ` and +${coinWords(m.rare)} from ${m.rares} rare bubbles!` : m.rare && rareName ? ` and +${coinWords(m.rare)} from the ${rareName}!` : "") + (m.lucky ? ` 🍀 Lucky: +${coinWords(m.lucky)} more!` : "") + (m.shower ? ` 🌦️ Sun shower: +${coinWords(m.shower)}!` : "") + (m.fast ? ` 👆 Fast fingers: +${coinWords(m.fast)} for ${m.fastBubbles} bubble${m.fastBubbles === 1 ? "" : "s"}!` : "");
			const reward = m.correct ? m.quick ? "A little too quick to count: take your time." : `+${coinWords(burstOf(r.shop))} coins and ${magicPerRight(r.shop)} s of magic${fromWizard}` : void 0;
			return {
				correct: m.correct,
				fact: factText(q, m.answer),
				boxBefore: 0,
				boxAfter: 0,
				answer: m.answer,
				...reward ? { reward } : {}
			};
		});
	};
	/** Pops a bubble: the question comes up, and the server starts its clock now (with any buys waiting). */
	const popBubble = (wizard, rareAt, extra) => {
		playSound("blip");
		setWizardOn(wizard);
		askG.current = gnow;
		setAsking(true);
		send(void 0, rareAt ?? true, extra).then((r) => {
			if (!r.found) return;
			setFound({
				...r.found,
				key: Date.now()
			});
			if (r.twin) setToast("👯 Twin bubbles! Two of them: two finds, and two prizes for a right answer.");
			const b = ALL_BUBBLES[r.found.tier];
			if (r.found.first && b) {
				playSound("win");
				say(sayNewBubble(b.name));
			} else if (r.found.shiny) {
				playSound("win");
				say(SAY_SHINY);
			} else playSound("badge");
		}).catch(() => setProblem("Your shop couldn’t be saved just now. It will try again with your next answer."));
	};
	/**
	* Pops a bubble that asks no question (James, 3-4 Dec 2026): a crazy one (every bubble twice as often for a minute, it
	* stacks), a lucky one (the next right answers pay double), a rush one (makers 3 times as fast) or the streak bubble.
	*/
	const [poppedCrazy, setPoppedCrazy] = (0, import_react.useState)([]);
	const popSpecial = (pop) => {
		const [kind, at] = Object.entries(pop)[0];
		playSound("win");
		setPoppedCrazy((p) => [...p.slice(-9), `${kind}${at}`]);
		send(void 0, false, pop).then((r) => {
			if (r.crazyPop) {
				say(SAY_CRAZY);
				setToast(`Crazy bubbles! ${r.crazyPop} times as many bubbles for ${crazySeconds(view?.shop ?? {})} seconds!`);
			} else if (r.luckyPop) {
				say(SAY_LUCKY);
				setToast(`🍀 Lucky! Your next ${r.luckyPop} right answers pay double!`);
			} else if (r.rushPop) {
				say(SAY_RUSH);
				setToast(`⚡ Rush! Every maker works 3 times as fast for ${Math.round(r.rushPop)} seconds!`);
			} else if (r.goldenPop) {
				say(SAY_RUSH);
				setToast(`🌅 Golden hour! Everything ×3 for ${Math.round(r.goldenPop / 60)} minutes!`);
			} else if (r.fastPop) {
				fastCount.current = 0;
				setFastShown(0);
				setToast(`👆 Fast fingers! Pop as many bubbles as you can in ${r.fastPop} seconds. Special bubbles need 5 taps!`);
			}
			if (r.found) {
				setFound({
					...r.found,
					key: Date.now()
				});
				playSound(r.found.first || r.found.shiny ? "win" : "badge");
			}
			if (r.burstPop) {
				playSound("win");
				const n = r.burstPop.rares.length;
				const firstNew = r.burstPop.rares.find((x) => x.first);
				if (firstNew) setFound({
					...firstNew,
					key: Date.now()
				});
				setToast(`💥 Burst! Every bubble popped${n ? `, ${n} rare one${n === 1 ? "" : "s"} caught` : ""}. Answer this question to collect ${n ? "them all" : "it"}!`);
				if (!dayFull) popBubble(false);
			} else if (r.streakPop) {
				pendingBurst.current += r.streakPop;
				showBurst();
				setToast(`🔥 Streak bubble: +${coinWords(r.streakPop)} coins!`);
			}
		}).catch(() => setProblem("Your shop couldn’t be saved just now. It will try again with your next answer."));
	};
	const popped = (kind, at) => poppedCrazy.includes(`${kind}${at}`);
	/** A game bubble popped: its game opens over the room (it pauses like a menu); the Dragon egg lands in the nest. */
	const popGame = (kind, at) => {
		playSound("win");
		setPoppedCrazy((p) => [...p.slice(-9), `game${kind}${at}`]);
		send(void 0, false, { gameAt: {
			kind,
			at
		} }).then((r) => {
			if (r.gamePop !== kind) return;
			if (kind === "egg") setToast(`🥚 A Dragon egg landed in your nest! Get ${eggWarmth(view?.shop ?? {})} answers right today to hatch it.`);
			else setGameKind(kind);
		}).catch(() => setProblem("Your shop couldn’t be saved just now. It will try again with your next answer."));
	};
	/** A game is over: its score goes to the server, which pays the prize. */
	const endGame = (kind, score) => {
		send(void 0, false, { gameEnd: {
			kind,
			score
		} }).then((r) => {
			if (r.gamePaid && r.gamePaid.coins > 0) {
				pendingBurst.current += r.gamePaid.coins;
				showBurst();
				playSound("win");
			}
		}).catch(() => setProblem("Your shop couldn’t be saved just now. It will try again with your next answer."));
		setGameKind(null);
	};
	/**
	* Fast fingers (James, 6 Dec 2026 NZ): FAST_SECONDS of popping. Ordinary bubbles pop with one tap and are counted (no
	* question each); special and rare ones need FAST_TAPS taps. When time is up, one question pays for them all.
	*/
	const fastCount = (0, import_react.useRef)(0);
	const [fastShown, setFastShown] = (0, import_react.useState)(0);
	const [fastRe, setFastRe] = (0, import_react.useState)({});
	const [taps, setTaps] = (0, import_react.useState)({});
	const fastOn = !!view?.fast && !view.fast.asked && gnow < view.fast.until && !dayFull;
	/** Lots of ordinary bubbles drawn: more with crazy spells, and at least 3 during fast fingers. */
	const lots = fastOn ? Math.max(3, Math.min(8, crazyLevel)) : Math.min(8, crazyLevel);
	const fastLeft = fastOn ? Math.ceil((view.fast.until - gnow) / 1e3) : 0;
	/** A tap on an ordinary bubble during fast fingers: counted, and it starts rising again from the bottom. */
	const fastTap = (key) => {
		playSound("blip");
		fastCount.current = Math.min(FAST_MAX, fastCount.current + 1);
		setFastShown(fastCount.current);
		setFastRe((r) => ({
			...r,
			[key]: (r[key] ?? 0) + 1
		}));
	};
	/** A special or rare bubble during fast fingers: it does its thing on the FAST_TAPS-th tap. */
	const tapOr = (key, pop) => () => {
		if (!fastOn) return pop();
		const n = (taps[key] ?? 0) + 1;
		if (n < 5) {
			playSound("blip");
			setTaps((t) => ({
				...t,
				[key]: n
			}));
		} else pop();
	};
	const tapsLeft = (key) => fastOn ? 5 - (taps[key] ?? 0) : 0;
	const fastEnded = (0, import_react.useRef)(0);
	(0, import_react.useEffect)(() => {
		const f = view?.fast;
		if (!f || f.asked || asking || menuOpen || gnow < f.until || fastEnded.current === f.until || dayFull) return;
		fastEnded.current = f.until;
		const n = fastCount.current;
		setToast(`⏱️ Time! ${n} bubble${n === 1 ? "" : "s"} popped. Answer this question to collect them all!`);
		popBubble(false, void 0, { fastBubbles: n });
		setTaps({});
	});
	/** Bubbles that ask no question floating now (server time). */
	const floating = (list, stay = shop ? bubbleStay(shop) : 14) => (list ?? []).filter((at) => gnow >= at && gnow < at + stay * 1e3);
	/** Seconds a rare bubble shows: its stay (slow-mo, frost), and the net's 30 s more when the net is ready. */
	const rareShown = (tier) => shop ? rareStay(shop, tier) + (netReady(shop, gnow) ? 30 : 0) : 14;
	const burstOwned = !!shop && spellLevel(shop, "burst") > 0;
	const burstLeft = shop && burstOwned ? burstWait(shop, gnow) : Infinity;
	const callOwned = !!shop && spellLevel(shop, "call") > 0;
	const nzToday = nzDate(new Date(now));
	/** Golden hour (sunstone spell): its button shows once a NZ day until used. */
	const goldenReady = !!shop && sunHas(shop, "golden") && shop.goldenDay !== nzToday;
	const gameResumed = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (!view || gameResumed.current) return;
		gameResumed.current = true;
		if (view.game && view.game !== "egg") setGameKind(view.game);
	}, [!!view]);
	const eggToday = !!view?.shop.egg && view.shop.egg.day === nzToday;
	const petsOwned = PETS.filter((_, i) => (view?.shop.pets?.[i] ?? 0) > 0);
	/**
	* Bubble sense: the big cauldron shimmers in the last SENSE_SECONDS before a rare bubble floats up, without saying which
	* one or when (James, 5 Dec 2026). Level 2: the colour hints how rare it is.
	*/
	const sense = (() => {
		if (!shop || !view || dayFull) return void 0;
		const l = spellLevel(shop, "farsight");
		if (!l) return void 0;
		const next = (view.rares ?? []).find((r) => r.at > gnow && r.at - gnow <= senseSeconds(shop) * 1e3 && ALL_BUBBLES[r.tier]);
		if (!next) return void 0;
		if (l < 2) return "on";
		const odds = ALL_BUBBLES[next.tier].odds;
		return odds >= 5e3 ? "gold" : odds >= 250 ? "purple" : "blue";
	})();
	const streakUp = view?.streakBubble && gnow >= view.streakBubble.at && gnow < view.streakBubble.at + 2e4 && !popped("streakAt", view.streakBubble.at) ? view.streakBubble : null;
	const saidStreak = (0, import_react.useRef)(0);
	(0, import_react.useEffect)(() => {
		if (!streakUp || saidStreak.current === streakUp.at) return;
		saidStreak.current = streakUp.at;
		say(SAY_STREAK);
	});
	const rushNow = shop ? Math.ceil(rushLeft(shop, now)) : 0;
	const hasBadges = !!view && (eggToday || petsOwned.length > 0 || crazyLevel > 1 || rushNow > 0 || (view.lucky ?? 0) > 0 || (view.streak ?? 0) >= 2);
	const showBurst = () => {
		if (pendingBurst.current <= 0) return;
		burst(pendingBurst.current);
		setBump((n) => n + 1);
		pendingBurst.current = 0;
	};
	const closeQuestion = () => {
		showBurst();
		setAsking(false);
		setWizardOn(false);
		askG.current = null;
		if (!nextQuestion.current) send(void 0, false, { close: true }).catch(() => void 0);
	};
	/** A ladder question answered inside a game bubble's game: the coins burst out and the next question comes. */
	const gameQuestionDone = () => {
		showBurst();
		const q = nextQuestion.current;
		nextQuestion.current = null;
		if (q) setView((v) => v ? {
			...v,
			question: q
		} : v);
	};
	const onDone = () => {
		showBurst();
		setAsking(false);
		setWizardOn(false);
		askG.current = null;
		const q = nextQuestion.current;
		nextQuestion.current = null;
		if (q) setView((v) => v ? {
			...v,
			question: q
		} : v);
		setQuestionKey((k) => k + 1);
	};
	if (howTo) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "ps-window",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlay, {
			onBack: () => setHowTo(false),
			onReplayGuide: () => {
				setHowTo(false);
				setReplayGuide(0);
			}
		})
	});
	if (!view || !shop) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "ps-window",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "ps-top",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "ps-loading",
			role: "status",
			children: problem ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: problem }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "ps-btn",
				onClick: () => void load(),
				children: "Try again"
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Opening the potion shop…" })
		})]
	});
	const perSecond = speed(shop);
	const shown = perSecond * (shop.magic > 0 ? 1 : stopped ? 0 : slowSpeed(shop));
	const stonesNext = coinsForNewShop(shop);
	const lit = (spot) => guideStep && GUIDE.find((g) => g.id === guideStep)?.spot === spot ? " ps-lit" : "";
	const nextKind = shop.kinds < MAKERS.length && kindOpen(shop, shop.kinds) ? shop.kinds : -1;
	/** The golden cauldron decoration turns the big cauldron gold. */
	const goldPot = !!GOLD_CAULDRON && shop.decor.includes("goldcauldron") && !shop.hidden.includes("goldcauldron");
	/** The shop front showing (docs/POTION-DECOR-PLAN.md section 3): every one keeps the workshop's layout. */
	const tower = looks.worn(TOWER);
	const back = tower && TOWER_BACK ? {
		big: TOWER_BACK,
		small: TOWER_BACK_SMALL
	} : frontBack(shop.front);
	const backs = back.big ? {
		["--back"]: `url(${back.big})`,
		["--back-small"]: `url(${back.small ?? back.big})`
	} : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "ps-window ps-window--workshop",
		style: backs,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TurnPhoneCard, {
				want: "portrait",
				game: "potion"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ps-workshop",
				"data-painted": back.big ? true : void 0,
				"data-front": tower ? "century-tower" : shop.front,
				"data-tower": tower && !TOWER_BACK ? true : void 0,
				children: [movingIn > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ps-movein",
					"aria-hidden": "true"
				}, movingIn), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "ps-room",
					"data-moving": movingIn > 0 || void 0,
					"aria-label": "Your workshop",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FloaterLayer, { floaters }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoomDecor, {
							shop,
							fresh: freshDecor,
							lantern: looks.worn(LANTERN)
						}),
						MAKERS.map((m, i) => {
							const s = SPOTS[i];
							const spot = {
								["--x"]: s.x,
								["--y"]: s.y,
								["--h"]: s.h,
								["--px"]: s.px,
								["--py"]: s.py,
								["--ph"]: s.ph,
								["--row"]: i < 5 ? i : 9 - i
							};
							const owned = shop.owned[i];
							if (owned === 0 && i !== nextKind) return null;
							const rec = nextRecipe(shop, i);
							const cry = nextCrystal(shop, i);
							const upReady = !!rec && rec.open && rec.cost <= shop.coins || !!cry && cry.open && cry.cost <= shop.coins;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: owned > 0 ? "ps-spot" : "ps-spot ps-spot--ghost",
								style: spot,
								"data-side": i < 5 ? "l" : "r",
								"data-busy": owned > 0 && shop.magic > 0 || void 0,
								"data-recipe": upReady || void 0,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ps-spot__art",
									role: "img",
									"aria-label": owned > 0 ? `${m.name}: ${owned}` : `${m.name}, not bought yet`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MakerArt, {
										kind: i,
										size: 96
									})
								}), owned > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ps-spot__count",
									"aria-hidden": "true",
									children: owned
								})]
							}, m.id);
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `ps-brewzone${lit("question")}`,
							"data-crazy": crazyLevel > 1 ? crazyLevel : void 0,
							"data-paused": asking || menuOpen || void 0,
							children: [
								!dayFull && Array.from({ length: lots }, (_, c) => BUBBLES.map((b, i) => {
									const key = `${c}-${i}`;
									const again = fastRe[key] ?? 0;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "ps-bubble",
										style: {
											left: `${c === 0 ? b.x : (b.x + c * 23) % 82 + 4}%`,
											animationDelay: `${again ? 0 : b.delay - c * b.secs / lots}s`,
											animationDuration: `${b.secs}s`,
											["--s"]: b.size,
											filter: `hue-rotate(${b.hue + c * 47}deg) saturate(1.6)`
										},
										"aria-label": fastOn ? "Pop this bubble" : "Pop a bubble for a maths question",
										onClick: () => fastOn ? fastTap(key) : popBubble(false),
										disabled: asking
									}, `${key}-${again}`);
								})),
								fastOn && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "ps-fastbar",
									"aria-live": "polite",
									children: [
										"👆 Fast fingers! ",
										fastLeft,
										" s · ",
										fastShown,
										" popped"
									]
								}),
								!dayFull && !view.fast && floating(view.fasts).filter((at) => !popped("fastAt", at)).map((at) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ps-bubble ps-bubble--special ps-bubble--fast",
									style: {
										animationDuration: `${bubbleStay(view.shop)}s`,
										animationDelay: `${-(gnow - at) / 1e3}s`
									},
									onClick: () => popSpecial({ fastAt: at }),
									disabled: asking,
									"aria-label": `A fast fingers bubble! Pop it, then pop as many bubbles as you can in ${fastSeconds(view.shop)} seconds`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "👆"
									})
								}, `fast-${at}`)),
								!dayFull && !fastOn && !view.game && GAME_BUBBLES.flatMap((g) => g.id === "egg" && eggToday ? [] : floating(view.games?.[g.id]).filter((at) => !popped(`game${g.id}`, at)).map((at) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: `ps-bubble ps-bubble--special ps-bubble--game ps-bubble--game-${g.id}${gameArt(g.id) ? " ps-bubble--painted" : ""}`,
									style: {
										animationDuration: `${bubbleStay(view.shop)}s`,
										animationDelay: `${-(gnow - at) / 1e3}s`
									},
									onClick: tapOr(`game${g.id}${at}`, () => popGame(g.id, at)),
									"data-taps": tapsLeft(`game${g.id}${at}`) || void 0,
									disabled: asking,
									"aria-label": g.id === "egg" ? "A Dragon egg bubble! Pop it and the egg lands in your nest" : `A ${g.name} bubble! Pop it to play`,
									children: gameArt(g.id) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										className: "ps-bubble__art",
										src: gameArt(g.id),
										alt: "",
										draggable: false
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: g.emoji
									})
								}, `game-${g.id}-${at}`))),
								!dayFull && floating(view.crazies).filter((at) => !popped("crazyAt", at)).map((at) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ps-bubble ps-bubble--crazy",
									style: {
										animationDuration: `${bubbleStay(view.shop)}s`,
										animationDelay: `${-(gnow - at) / 1e3}s`
									},
									onClick: tapOr(`crazy${at}`, () => popSpecial({ crazyAt: at })),
									"data-taps": tapsLeft(`crazy${at}`) || void 0,
									disabled: asking,
									"aria-label": `A crazy bubble! Pop it for ${Math.min(16, Math.max(crazyStart(shop), crazyLevel * 2))} times as many bubbles`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										"aria-hidden": "true",
										children: ["×", Math.min(16, Math.max(crazyStart(shop), crazyLevel * 2))]
									})
								}, `crazy-${at}`)),
								!dayFull && floating(view.luckies).filter((at) => !popped("luckyAt", at)).map((at) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ps-bubble ps-bubble--special ps-bubble--lucky",
									style: {
										animationDuration: `${bubbleStay(view.shop)}s`,
										animationDelay: `${-(gnow - at) / 1e3}s`
									},
									onClick: tapOr(`lucky${at}`, () => popSpecial({ luckyAt: at })),
									"data-taps": tapsLeft(`lucky${at}`) || void 0,
									disabled: asking,
									"aria-label": `A lucky bubble! Pop it and your next ${luckyAnswers(view.shop)} right answers pay double`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "🍀"
									})
								}, `lucky-${at}`)),
								!dayFull && floating(view.rushes).filter((at) => !popped("rushAt", at)).map((at) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ps-bubble ps-bubble--special ps-bubble--rush",
									style: {
										animationDuration: `${bubbleStay(view.shop)}s`,
										animationDelay: `${-(gnow - at) / 1e3}s`
									},
									onClick: tapOr(`rush${at}`, () => popSpecial({ rushAt: at })),
									"data-taps": tapsLeft(`rush${at}`) || void 0,
									disabled: asking,
									"aria-label": `A rush bubble! Pop it and every maker works 3 times as fast for ${rushSeconds(view.shop)} seconds`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										"aria-hidden": "true",
										children: ["⚡×", 3]
									})
								}, `rush-${at}`)),
								streakUp && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ps-bubble ps-bubble--special ps-bubble--streak",
									style: {
										animationDuration: `20s`,
										animationDelay: `${-(gnow - streakUp.at) / 1e3}s`
									},
									onClick: tapOr(`streak${streakUp.at}`, () => popSpecial({ streakAt: streakUp.at })),
									"data-taps": tapsLeft(`streak${streakUp.at}`) || void 0,
									disabled: asking,
									"aria-label": `A streak bubble for ${streakUp.size} right in a row! Pop it for ${coinWords(streakPrize(shop, streakUp.size))} coins`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										"aria-hidden": "true",
										children: ["🔥", streakUp.size]
									})
								}, `streak-${streakUp.at}`),
								!dayFull && (view.rares ?? []).filter((r) => ALL_BUBBLES[r.tier] && gnow >= r.at && gnow < r.at + rareShown(r.tier) * 1e3 && !popped("catchAt", r.at)).map((r) => {
									const stay = rareStay(view.shop, r.tier);
									const since = (gnow - r.at) / 1e3;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RareBubbleButton, {
										tier: r.tier,
										shiny: !!r.shiny,
										since,
										stay,
										frozen: stay > bubbleStay(view.shop),
										netted: since >= stay,
										hold: netReady(view.shop, gnow),
										onPop: tapOr(`rare${r.at}`, () => fastOn ? popSpecial({ catchAt: r.at }) : popBubble(false, r.at)),
										tapsLeft: tapsLeft(`rare${r.at}`),
										disabled: asking
									}, r.at);
								}),
								wizardIn && !fastOn && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ps-bubble ps-bubble--wizard",
									"aria-label": "The wizard's bubble: take his challenge",
									onClick: () => popBubble(true),
									disabled: asking,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "🧙"
									})
								})
							]
						}),
						!guideOn && (hasBadges || goldenReady || !dayFull && (burstOwned || callOwned)) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: wide ? "ps-spellbar" : "ps-spellbar ps-spellbar--side",
							children: [
								hasBadges && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "ps-badges",
									role: "status",
									children: [
										crazyLevel > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "ps-crazybadge",
											children: [
												"Crazy bubbles ×",
												crazyLevel,
												" · ",
												crazyLeft,
												" s"
											]
										}),
										rushNow > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "ps-crazybadge ps-crazybadge--rush",
											children: [
												"⚡ Rush ×",
												3,
												" · ",
												rushNow,
												" s"
											]
										}),
										(view.lucky ?? 0) > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "ps-crazybadge ps-crazybadge--lucky",
											children: [
												"🍀 Lucky ×2 · ",
												view.lucky,
												" left"
											]
										}),
										(view.streak ?? 0) >= 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "ps-crazybadge ps-crazybadge--streak",
											children: [
												"🔥 ",
												view.streak,
												" in a row"
											]
										}),
										eggToday && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "ps-crazybadge ps-crazybadge--egg",
											children: [
												"🥚 Egg ",
												view.shop.egg.warm,
												"/",
												eggWarmth(view.shop),
												" warm"
											]
										}),
										petsOwned.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "ps-crazybadge ps-crazybadge--pets",
											title: petsOwned.map((p) => p.name).join(", "),
											children: [
												petsOwned.map((p) => petArt(p.id) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													className: "ps-pet",
													src: petArt(p.id),
													alt: p.name
												}, p.id) : p.emoji),
												" +",
												Math.round(petsOwned.length * .05 * 100),
												"%"
											]
										})
									]
								}),
								!dayFull && burstOwned && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "ps-btn ps-btn--small ps-btn--buy",
									disabled: asking || fastOn || burstLeft > 0,
									onClick: () => popSpecial({ burst: true }),
									"aria-label": burstLeft > 0 ? `Bubble burst ready in ${timeWords(burstLeft)}` : "Bubble burst: pop every bubble now",
									children: ["💥 ", burstLeft > 0 ? `Burst in ${Math.floor(burstLeft / 60)}:${String(Math.ceil(burstLeft % 60) % 60).padStart(2, "0")}` : "Bubble burst!"]
								}),
								!dayFull && callOwned && shop && callReady(shop, nzToday) && !wizardIn && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ps-btn ps-btn--small",
									disabled: asking || fastOn,
									onClick: () => popSpecial({ call: true }),
									children: "🔔 Call the wizard"
								}),
								goldenReady && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ps-btn ps-btn--small ps-btn--buy",
									disabled: asking || fastOn,
									onClick: () => popSpecial({ golden: true }),
									children: "🌅 Golden hour"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ps-bigpot",
							"data-gold": goldPot || void 0,
							"data-sense": sense,
							"aria-hidden": "true",
							children: goldPot ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: GOLD_CAULDRON,
								height: 260,
								alt: "",
								draggable: false
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MakerArt, {
								kind: 0,
								size: 260
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
							className: "ps-top",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
									className: "ps-title",
									children: ["Potion Shop ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "ps-level",
										title: "Your shop level: it goes up each time you open a new shop",
										children: ["Shop ", shop.shops + 1]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "ps-btn ps-btn--glass ps-btn--book",
									onClick: () => setBookOpen(true),
									"aria-label": `Bubble Book: ${bookCount(shop)} of ${RARE_BUBBLES.length} rare bubbles found`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											children: "📖"
										}),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "ps-btn__word",
											children: "Bubble Book"
										}),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
											bookCount(shop),
											"/",
											RARE_BUBBLES.length
										] })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "ps-btn ps-btn--glass ps-btn--extras",
									"data-ready": ordersReady(shop) > 0 || void 0,
									onClick: () => openWorkshop(ordersReady(shop) > 0 ? "orders" : extrasTab),
									"aria-label": ordersReady(shop) > 0 ? `Workshop: ${ordersReady(shop)} order${ordersReady(shop) === 1 ? "" : "s"} ready to collect` : "Workshop",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											children: "🧾"
										}),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "ps-btn__word",
											children: "Workshop"
										}),
										(ordersReady(shop) > 0 || newToBuy(shop, decorSeen).length > 0 || cauldron && !cauldron.claimed && cauldron.filled >= cauldron.goal) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "ps-dot",
											"aria-hidden": "true"
										}),
										ordersReady(shop) > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "ps-btn__ready",
											children: "Order ready!"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ps-btn ps-btn--glass",
									onClick: () => setHowTo(true),
									children: "How to play"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ps-hud",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "ps-coins",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `ps-coins__n${bump ? " ps-coins__n--bump" : ""}`,
										"aria-live": "off",
										children: coinWords(shop.coins)
									}, bump), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ps-coins__w",
										children: "coins"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "ps-rate",
									children: [
										rateWords(shown),
										" a second",
										shop.magic > 0 || perSecond === 0 ? "" : stopped ? " (stopped)" : " (slow)",
										shop.stones > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "ps-rate__stones",
											children: [
												" · ",
												shop.stones,
												" moonstones"
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `ps-magic${lit("magic")}`,
									"data-slow": shop.magic <= 0 && perSecond > 0 || void 0,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "ps-magic__bottle",
										"aria-hidden": "true",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${shop.magic / magicCap(shop) * 100}%` } })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "ps-magic__line",
										children: perSecond === 0 ? "Right answers fill this with magic." : magicLine(shop.magic, stopped, dayFull)
									})]
								}),
								!dayFull && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "ps-hudhint",
									children: [
										"Each bubble +",
										coinWords(burstOf(shop)),
										" · ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "ps-today",
											children: [
												view.rightToday,
												"/",
												100,
												" today"
											]
										})
									]
								})
							]
						}),
						shop.stones > 0 && !wide && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "ps-stonebadge",
							"data-stones": shop.stones,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoonstoneArt, { size: 30 }),
								" ",
								shop.stones,
								" moonstones"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ps-notes",
							children: [
								dayFull ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "ps-hint ps-dayfull",
									children: [
										"That’s ",
										100,
										" right answers today, the most for one day! Your shop keeps selling. New bubbles come tomorrow."
									]
								}) : wizardIn && !asking ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "ps-hint ps-hint--wizard",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "The wizard is here!" }),
										" Pop his gold bubble: +",
										coinWords(wizardPrize(shop)),
										" coins. He leaves in ",
										Math.ceil(wizardLeft(shop, now)),
										" s."
									]
								}) : null,
								problem && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "ps-problem",
									role: "alert",
									children: [
										problem,
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "ps-link",
											onClick: () => setProblem(""),
											children: "OK"
										})
									]
								}),
								toast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "ps-toast",
									role: "status",
									children: toast
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
									games: ["potion"],
									watch: earnKey,
									off: trial
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
									games: ["potion"],
									watch: earnKey,
									off: trial
								})
							]
						}),
						awayCoins >= 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "ps-awaybox",
							role: "dialog",
							"aria-modal": "true",
							"aria-label": "While you were away",
							onClick: (e) => {
								if (e.target === e.currentTarget) setAwayCoins(0);
							},
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "ps-away",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "ps-away__title",
										children: "While you were away"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "your shop made" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "ps-away__coins",
										children: [coinWords(awayCoins), " coins"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "ps-btn ps-away__ok",
										autoFocus: true,
										onClick: () => setAwayCoins(0),
										children: "Nice!"
									})
								]
							})
						}),
						drawer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "ps-drawer",
							"aria-label": "Potion-makers",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "ps-drawer__top",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "ps-h2",
											children: "Potion-makers"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "ps-drawer__coins",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: coinWords(shop.coins) }), " coins"]
										}),
										shop.stones > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "ps-drawer__stones",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoonstoneArt, { size: 22 }),
												" ",
												shop.stones
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "ps-btn ps-btn--small",
											onClick: () => setDrawer(false),
											children: "Close"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "ps-makers",
									children: MAKERS.map((m, i) => {
										const open = kindOpen(shop, i);
										if (!open && !(i > 0 && kindOpen(shop, i - 1))) return null;
										const owned = shop.owned[i];
										const price = costOf(i, owned);
										const ten = bulkCost(i, owned, 10);
										const most = maxAfford(i, owned, shop.coins);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
											className: "ps-maker",
											"data-locked": !open || void 0,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "ps-maker__art",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MakerArt, {
														kind: i,
														size: 40
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "ps-maker__text",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: open ? m.name : "A new kind" }),
														" ",
														open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "ps-maker__owned",
															children: ["× ", owned]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: open ? `${m.blurb} Each makes ${rateWords(owned > 0 ? kindSpeed(shop, i) / owned : m.rate * (1 + shop.stones * .1))} a second.` : `Own a ${MAKERS[i - 1].name.toLowerCase()} first.` }),
														open && owned > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecipeRow, {
															shop,
															kind: i,
															onBuy: () => buy({ recipe: i })
														}),
														open && owned > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrystalRow, {
															shop,
															kind: i,
															onBuy: () => buy({ crystal: i })
														})
													]
												}),
												open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "ps-maker__buy",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															className: "ps-btn ps-btn--buy",
															disabled: price > shop.coins || owned >= 500,
															onClick: () => buy({
																buy: i,
																n: 1
															}),
															children: ["Buy · ", coinWords(Math.ceil(price))]
														}),
														owned >= 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															className: "ps-btn ps-btn--small",
															disabled: ten > shop.coins || owned + 10 > 500,
															onClick: () => buy({
																buy: i,
																n: 10
															}),
															children: ["×10 · ", coinWords(Math.ceil(ten))]
														}),
														most > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															className: "ps-btn ps-btn--small",
															onClick: () => buy({
																buy: i,
																n: most
															}),
															children: [
																"Max (",
																most,
																")"
															]
														}),
														price > shop.coins && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", {
															className: "ps-need",
															children: [
																"Need ",
																coinWords(Math.ceil(price - shop.coins)),
																" more"
															]
														})
													]
												})
											]
										}, m.id);
									})
								}),
								nextBrew(shop) && shop.kinds > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "ps-brew",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["Quick brew ", shop.brew + 1] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Every right answer brings more coins." }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "ps-btn ps-btn--buy",
											disabled: nextBrew(shop).cost > shop.coins,
											onClick: () => buy({ brew: true }),
											children: ["Buy · ", coinWords(nextBrew(shop).cost)]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "ps-stones",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoonstoneArt, {}),
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: shop.stones }),
											" moonstones",
											shop.stones > 0 ? ` earned: everything ${Math.round(shop.stones * .1 * 100)}% faster` : ""
										] }),
										shop.stones > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "ps-stones__spend",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: stonesToSpend(shop) }), " to spend on decorations"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "ps-btn ps-btn--small",
												onClick: () => openWorkshop("decorate"),
												children: "Decorate"
											})]
										}),
										canOpenNewShop(shop) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "ps-btn ps-btn--buy",
											onClick: () => setConfirmShop(true),
											children: [
												"Open a new shop (+",
												newShopGain(shop),
												" moonstones)"
											]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "ps-bar",
											role: "progressbar",
											"aria-label": "Towards a new shop",
											"aria-valuemin": 0,
											"aria-valuemax": 100,
											"aria-valuenow": Math.floor(Math.min(100, shop.allTime / stonesNext * 100)),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${Math.min(100, shop.allTime / stonesNext * 100)}%` } })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
											"A new shop opens at ",
											coinWords(stonesNext),
											" coins made in all (",
											coinWords(shop.allTime),
											" so far)."
										] })] })
									]
								}),
								extra?.({ reload: () => void load() })
							]
						})
					]
				}, `room-${movingIn}`)]
			}),
			!drawer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				className: `ps-shelf${lit("shop")}`,
				"aria-label": "Buy potion-makers",
				children: [MAKERS.map((m, i) => {
					const owned = shop.owned[i];
					if (owned === 0 && i !== nextKind) return null;
					const price = costOf(i, owned);
					const rec = nextRecipe(shop, i);
					const cry = nextCrystal(shop, i);
					const crystalReady = !!cry && cry.open && cry.cost <= shop.coins;
					const recipeReady = !!rec && rec.open && rec.cost <= shop.coins;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "ps-shelf__item",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "ps-shelf__card",
							"data-ghost": owned === 0 || void 0,
							disabled: price > shop.coins || owned >= 500,
							onClick: () => buy({
								buy: i,
								n: 1
							}),
							"aria-label": `Buy a ${m.name.toLowerCase()} for ${coinWords(Math.ceil(price))} coins${owned > 0 ? ` (you have ${owned})` : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ps-shelf__art",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MakerArt, {
										kind: i,
										size: 44
									})
								}),
								owned > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ps-shelf__n",
									"aria-hidden": "true",
									children: owned
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "ps-shelf__price",
									children: ["🪙 ", coinWords(Math.ceil(price))]
								})
							]
						}), crystalReady ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ps-shelf__up ps-shelf__up--crystal",
							onClick: () => buy({ crystal: i }),
							"aria-label": `Buy the ${cry.name} for ${makersWord(i)}: ${cry.times} times as much for good, ${coinWords(cry.cost)} coins`,
							title: `${cry.name} · ${cry.times}×`,
							children: "💎"
						}) : recipeReady && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ps-shelf__up",
							onClick: () => buy({ recipe: i }),
							"aria-label": `Buy Recipe ${rec.j + 1} for ${makersWord(i)}: ${rec.times} times as much, ${coinWords(rec.cost)} coins`,
							title: `Recipe · ${rec.times}×`,
							children: "📜"
						})]
					}, m.id);
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "ps-shelf__card ps-shelf__more",
					onClick: () => setDrawer(true),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ps-shelf__art",
						"aria-hidden": "true",
						children: "🧪"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ps-shelf__price",
						children: "More"
					})]
				})]
			}),
			confirmShop && canOpenNewShop(shop) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ps-confirmbox",
				role: "dialog",
				"aria-modal": "true",
				"aria-label": "Open a new shop",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ps-confirm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoonstoneArt, { size: 48 }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Open a new shop with ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [newShopGain(shop), " more moonstones"] }),
							"? Your coins, makers, quick brews and recipes go. Your moonstones",
							shop.crystals.some((n) => n > 0) ? " and Crystals" : "",
							" stay, and the new shop grows faster."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ps-btn ps-btn--buy",
							onClick: () => {
								setConfirmShop(false);
								setDrawer(false);
								buy({ newShop: true });
							},
							children: "Yes, open it"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ps-btn",
							onClick: () => setConfirmShop(false),
							children: "Not yet"
						})
					]
				})
			}),
			bookOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BubbleBook, {
				shop,
				onClose: () => setBookOpen(false)
			}),
			extrasOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExtrasPanel, {
				shop,
				cauldron,
				onMix: mixLab,
				onSun: buySunUp,
				onClaim: claimCauldron,
				onCollect: collectTip,
				onClose: closeWorkshop,
				initialTab: extrasTab,
				decorateDot: newToBuy(shop, decorSeen).some((id) => !id.startsWith("front:")),
				frontsDot: newToBuy(shop, decorSeen).some((id) => id.startsWith("front:")),
				onTab: (t) => {
					setExtrasTab(t);
					if (t === "decorate" || t === "fronts") setDecorLooked((was) => [.../* @__PURE__ */ new Set([...was, t])]);
				},
				decorate: (only) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DecoratePanel, {
					embedded: true,
					only,
					shop,
					onBuy: buyDecor,
					onHide: (id, on) => buy({
						hide: id,
						on
					}),
					onBuyFront: (id) => moveIn({ front: id }, id),
					onShowFront: (id) => moveIn({ show: id }, id),
					onSpell: buySpell,
					onClose: closeWorkshop,
					days,
					worn: looks.worn,
					onLook: looks.toggle,
					seen: decorSeen
				})
			}),
			gameKind && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GameBox, {
				kind: gameKind,
				shop,
				onDone: (score) => endGame(gameKind, score),
				ladder: {
					question: {
						...view.question,
						id: view.question.slot
					},
					open: () => void send(void 0, true).catch(() => void 0),
					submit: onSubmit,
					done: gameQuestionDone
				}
			}),
			decorTip && !guideStep && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "ps-guide ps-guide--decor",
				"aria-live": "polite",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PipArt, { size: 56 }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "You have moonstones to spend! Tap Decorate to make the shop your own. It never slows your shop." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "ps-guide__buttons",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ps-btn ps-btn--buy",
							onClick: () => {
								setDecorTipOff(true);
								openWorkshop("decorate");
							},
							children: "Decorate"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ps-link",
							onClick: () => setDecorTipOff(true),
							children: "Not now"
						})]
					})
				]
			}),
			guideStep && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "ps-guide",
				"aria-live": "polite",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PipArt, { size: 56 }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: guideLine }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ps-guide__buttons",
						children: replayGuide !== null ? replayGuide < GUIDE.length - 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ps-btn",
							onClick: () => setReplayGuide(replayGuide + 1),
							children: "Next"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ps-btn ps-btn--buy",
							onClick: finishGuide,
							children: "Got it"
						}) : guideStep === "magic" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ps-btn ps-btn--buy",
							onClick: finishGuide,
							children: "Got it"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ps-link",
							onClick: finishGuide,
							children: "Skip the guide"
						})
					})
				]
			}),
			asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: {
					...view.question,
					id: view.question.slot
				},
				title: wizardOn ? "Wizard’s challenge" : view.fast?.asked ? "Fast fingers!" : view.rare != null && ALL_BUBBLES[view.rare] ? `${view.rareShiny ? "✨ Shiny " : ""}${ALL_BUBBLES[view.rare].name}!` : "Brew with maths",
				note: wizardOn ? `Get it right for +${coinWords(burstOf(shop) + wizardPrize(shop))} coins. A miss costs nothing.` : view.fast?.asked ? `👆 Get it right to collect all ${fastShown} bubble${fastShown === 1 ? "" : "s"} you popped: +${coinWords(burstOf(shop) * ((view.lucky ?? 0) > 0 ? 2 : 1) + fastPrize(shop, fastShown) + (view.rare != null ? rarePrize(shop, view.rare, view.rareShiny) : 0))} coins${view.queued ? ` and ${view.queued} more rare bubble${view.queued === 1 ? "" : "s"}` : ""}.` : view.rare != null && ALL_BUBBLES[view.rare] ? `Get it right for +${coinWords(burstOf(shop) * ((view.lucky ?? 0) > 0 ? 2 : 1) + rarePrize(shop, view.rare, view.rareShiny))} coins and ${magicPerRight(shop)} seconds of full speed.` : `A right answer: +${coinWords(burstOf(shop) * ((view.lucky ?? 0) > 0 ? 2 : 1))} coins and ${magicPerRight(shop)} seconds of full speed.`,
				onSubmit,
				onDone,
				onClose: closeQuestion,
				closeLabel: "Back to the shop",
				spot: "Potion Shop"
			}, questionKey),
			found && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BubbleFound, {
				tier: found.tier,
				first: found.first,
				shiny: !!found.shiny,
				onClose: closeFound
			}, found.key)
		]
	});
}
/**
* A maker row's Crystal part (from shop CRYSTAL_SHOPS, James 6 Dec 2026 NZ): a bar to the next Crystal's count, then its
* Buy button. Crystals stay through new shops.
*/
function CrystalRow({ shop, kind, onBuy }) {
	const have = shop.crystals[kind] ?? 0;
	const cry = nextCrystal(shop, kind);
	if (!cry) return have > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "ps-recipe ps-crystal",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
			"💎 Diamond ✓ (",
			2 ** have,
			"× for good)"
		] })
	}) : null;
	const owned = shop.owned[kind];
	const from = cry.j > 0 ? CRYSTAL_AT[cry.j - 1] * (cry.at / CRYSTAL_AT[cry.j]) : 0;
	const share = Math.max(0, Math.min(1, (owned - from) / (cry.at - from)));
	const ready = cry.open && cry.cost <= shop.coins;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "ps-recipe ps-crystal",
		"data-ready": ready || void 0,
		children: !cry.open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
			"💎 ",
			owned,
			" / ",
			cry.at,
			" to ",
			cry.name,
			" (",
			cry.times,
			"× as much, kept for good)"
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "ps-bar ps-bar--recipe ps-bar--crystal",
			"aria-hidden": "true",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${share * 100}%` } })
		})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			className: "ps-btn ps-btn--buy ps-btn--recipe ps-btn--crystal",
			disabled: !ready,
			onClick: onBuy,
			children: [
				"💎 ",
				cry.name,
				" · ",
				cry.times,
				"× · ",
				coinWords(cry.cost)
			]
		}), !ready && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", {
			className: "ps-need",
			children: [
				"Need ",
				coinWords(Math.ceil(cry.cost - shop.coins)),
				" more"
			]
		})] })
	});
}
/** A maker row's Recipe part: a bar to the next Recipe's count, then its Buy button (sparkles when it can be bought). */
function RecipeRow({ shop, kind, onBuy }) {
	const rec = nextRecipe(shop, kind);
	const owned = shop.owned[kind];
	if (!rec) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "ps-recipe",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
			"📜 All ",
			shop.recipes[kind],
			" Recipes ✓"
		] })
	});
	const from = rec.j > 0 ? RECIPE_AT[rec.j - 1] : 0;
	const share = Math.min(1, (owned - from) / (rec.at - from));
	const ready = rec.open && rec.cost <= shop.coins;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "ps-recipe",
		"data-ready": ready || void 0,
		children: !rec.open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
			"📜 ",
			owned,
			" / ",
			rec.at,
			" to Recipe ",
			rec.j + 1,
			" (",
			rec.times,
			"× as much)"
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "ps-bar ps-bar--recipe",
			"aria-hidden": "true",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${share * 100}%` } })
		})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			className: "ps-btn ps-btn--buy ps-btn--recipe",
			disabled: !ready,
			onClick: onBuy,
			children: [
				"📜 Recipe ",
				rec.j + 1,
				" · ",
				rec.times,
				"× · ",
				coinWords(rec.cost)
			]
		}), !ready && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", {
			className: "ps-need",
			children: [
				"Need ",
				coinWords(Math.ceil(rec.cost - shop.coins)),
				" more"
			]
		})] })
	});
}
//#endregion
//#region src/games/potion/PotionPlay.tsx
/** Potion Shop in the hub, on the school's `potion` server function (src/data/potion.ts). */
function PotionPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PotionGame, { backend: livePotion });
}
//#endregion
export { PotionPlay };

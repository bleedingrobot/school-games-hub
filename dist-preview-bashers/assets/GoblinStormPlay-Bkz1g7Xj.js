import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { t as supabase } from "./supabase-DvvZNEBB.js";
import { t as readSettings } from "./classSettings-BdKcg3Cg.js";
import "./profile-Cd519782.js";
import "./ladder-DXE0-xb9.js";
import { t as AUTO_FOCUS } from "./focus-BKraHPbi.js";
import { t as askGameFunction } from "./gameFunction-CDIvCaCG.js";
import { a as turnsToday, r as isUnlimitedFor, t as UNLIMITED_GAMES } from "./unlimited-D6gB6xjU.js";
import { $ as SWARMS, B as HERO_RADIUS, F as CHOICES, G as PASSIVES, H as LEGENDARY_IDS, I as DAMAGE_PER_TIER, J as RUN_STEPS, K as PASSIVE_IDS, L as DT, M as BOSS_AT, N as BOSS_CHARGE, P as BOSS_WIPE_SHARE, Q as STORM, U as MAPS, V as LEGENDARY, W as MINIBOSS_AT, X as SHOP_COSTS, Y as SHOP, Z as SHOP_IDS, at as gemsToNext, et as UNLOCK_WORDS, it as WEAPON_IDS, j as BASE_MAGNET, nt as WAVES, ot as healthGrowth, q as PASSIVE_STEP, rt as WEAPONS, st as questionSlot, tt as WARM_UP_DAMAGE, z as HEROES } from "./engine-L9p6a3vm.js";
import "./serverQuestions-Cgvqi0_2.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak, s as voiceSlug } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { t as MusicButton } from "./GameMusic-D725CURl.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { a as KeyBadge, i as useStoryOnce, n as StoryBook, o as useGameKeys, r as useStories, t as StoryShelf, u as FirstTimeTip } from "./kit-Bej5Vtz7.js";
import { E as hasUnlock, n as useCenturyDays, t as CenturyLock, v as century_golden_rung_stand_default, y as century_golden_rung_hurt_default } from "./unlocks-BMuyowh_.js";
//#region src/data/unlimitedTurns.ts
/** Which games' switches are on today for the class. */
async function fetchUnlimitedToday(classId) {
	const row = await readSettings(["unlimited_days"], classId);
	if (!row) throw new Error("We couldn’t load this setting.");
	return Object.fromEntries(UNLIMITED_GAMES.map((g) => [g.id, isUnlimitedFor(row.unlimited_days, g.id)]));
}
//#endregion
//#region shared/goblinstorm/shop.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* The gold shop and the Weapon Codex, as pure rules (docs/GOBLINSTORM-PLAN.md, "Between runs" and stage 5). The
* database's buy_goblinstorm() keeps the same prices and tops (migration 20261120000600): change them together.
*/
/** The top level of a shop item: Armour stops at 3, the rest at 5. */
var shopTop = (id) => id === "armour" ? 3 : 5;
/** The level an item is at (0 to its top). Anything odd counts as 0. */
function shopLevelOf(shop, id) {
	const n = shop[id];
	return Number.isInteger(n) ? Math.max(0, Math.min(shopTop(id), n)) : 0;
}
/** What the next level of an item costs, or null once it's at the top. */
function nextCost(shop, id) {
	const level = shopLevelOf(shop, id);
	return level >= shopTop(id) ? null : SHOP_COSTS[level];
}
SHOP_IDS.reduce((sum, id) => sum + SHOP_COSTS.slice(0, shopTop(id)).reduce((a, b) => a + b, 0), 0);
/** Is the whole shop bought? Then gold is shown only as the best haul. */
var allBought = (shop) => SHOP_IDS.every((id) => nextCost(shop, id) === null);
/** A Legendary upgrade's level (0 to its top). Anything odd counts as 0. */
function legendLevelOf(shop, id) {
	const n = shop[id];
	return Number.isInteger(n) ? Math.max(0, Math.min(LEGENDARY[id].costs.length, n)) : 0;
}
/** What a Legendary upgrade's next level costs, or null at its top or before the whole shop is bought. */
function nextLegendCost(shop, id) {
	if (!allBought(shop)) return null;
	const level = legendLevelOf(shop, id);
	return level >= LEGENDARY[id].costs.length ? null : LEGENDARY[id].costs[level];
}
/** Is every Legendary upgrade at its top? (With the whole shop, everything is bought: gold is then the best haul only.) */
var legendAllBought = (shop) => Object.keys(LEGENDARY).every((id) => legendLevelOf(shop, id) >= LEGENDARY[id].costs.length);
Object.values(LEGENDARY).reduce((sum, l) => sum + l.costs.reduce((a, b) => a + b, 0), 0);
/** The Weapon Codex: each weapon once picked up, and each evolution once made. 16 in all. */
var CODEX_SIZE = WEAPON_IDS.length * 2;
/** How much of the Codex is filled: weapons seen plus weapons evolved (unknown ids don't count). */
function codexCount(weapons, evolved) {
	const known = (list) => new Set(list.filter((w) => WEAPON_IDS.includes(w))).size;
	return known(weapons) + known(evolved);
}
//#endregion
//#region shared/goblinstorm/random.ts
function makeRandom(seed) {
	let s = seed >>> 0;
	const next = () => {
		s = s + 1831565813 >>> 0;
		let t = s;
		t = Math.imul(t ^ t >>> 15, t | 1);
		t ^= t + Math.imul(t ^ t >>> 7, t | 61);
		return (t ^ t >>> 14) >>> 0;
	};
	const fraction = () => next() / 4294967296;
	return {
		int: (n) => next() % n,
		fraction,
		between: (lo, hi) => lo + (hi - lo) * fraction()
	};
}
/** A new seed made from a seed and a number (a catch, a slot, a try), mixed so neighbours look unrelated. */
function mixSeed(seed, n) {
	let h = (seed ^ Math.imul(n + 1, 2654435761)) >>> 0;
	h = Math.imul(h ^ h >>> 16, 2246822507) >>> 0;
	h = Math.imul(h ^ h >>> 13, 3266489909) >>> 0;
	return (h ^ h >>> 16) >>> 0;
}
//#endregion
//#region shared/goblinstorm/trig.ts
var COS = [
	1,
	.9951847266721969,
	.9807852804032304,
	.9569403357322088,
	.9238795325112867,
	.881921264348355,
	.8314696123025452,
	.773010453362737,
	.7071067811865476,
	.6343932841636455,
	.5555702330196023,
	.4713967368259978,
	.38268343236508984,
	.29028467725446233,
	.19509032201612833,
	.09801714032956077,
	0,
	-.09801714032956065,
	-.1950903220161282,
	-.29028467725446216,
	-.3826834323650897,
	-.4713967368259977,
	-.555570233019602,
	-.6343932841636454,
	-.7071067811865475,
	-.773010453362737,
	-.8314696123025453,
	-.8819212643483549,
	-.9238795325112867,
	-.9569403357322088,
	-.9807852804032304,
	-.9951847266721968,
	-1,
	-.9951847266721969,
	-.9807852804032304,
	-.9569403357322089,
	-.9238795325112868,
	-.881921264348355,
	-.8314696123025455,
	-.7730104533627371,
	-.7071067811865477,
	-.6343932841636459,
	-.5555702330196022,
	-.4713967368259979,
	-.38268343236509034,
	-.29028467725446244,
	-.19509032201612866,
	-.09801714032956045,
	0,
	.09801714032956009,
	.1950903220161283,
	.29028467725446205,
	.38268343236509,
	.4713967368259976,
	.5555702330196018,
	.6343932841636456,
	.7071067811865474,
	.7730104533627365,
	.8314696123025452,
	.8819212643483548,
	.9238795325112865,
	.9569403357322088,
	.9807852804032303,
	.9951847266721969
];
var SIN = [
	0,
	.0980171403295606,
	.19509032201612825,
	.29028467725446233,
	.3826834323650898,
	.47139673682599764,
	.5555702330196022,
	.6343932841636455,
	.7071067811865475,
	.7730104533627369,
	.8314696123025452,
	.8819212643483549,
	.9238795325112867,
	.9569403357322089,
	.9807852804032304,
	.9951847266721968,
	1,
	.9951847266721969,
	.9807852804032304,
	.9569403357322089,
	.9238795325112867,
	.881921264348355,
	.8314696123025453,
	.7730104533627371,
	.7071067811865476,
	.6343932841636455,
	.5555702330196022,
	.47139673682599786,
	.3826834323650899,
	.2902846772544624,
	.1950903220161286,
	.09801714032956083,
	0,
	-.09801714032956059,
	-.19509032201612836,
	-.2902846772544621,
	-.3826834323650896,
	-.47139673682599764,
	-.555570233019602,
	-.6343932841636453,
	-.7071067811865475,
	-.7730104533627367,
	-.8314696123025452,
	-.8819212643483549,
	-.9238795325112865,
	-.9569403357322088,
	-.9807852804032303,
	-.9951847266721969,
	-1,
	-.9951847266721969,
	-.9807852804032304,
	-.9569403357322089,
	-.9238795325112866,
	-.881921264348355,
	-.8314696123025455,
	-.7730104533627369,
	-.7071067811865477,
	-.6343932841636459,
	-.5555702330196022,
	-.4713967368259979,
	-.3826834323650904,
	-.2902846772544625,
	-.19509032201612872,
	-.0980171403295605
];
var DIR_X = [
	1,
	.9238795325112867,
	.7071067811865476,
	.38268343236508984,
	0,
	-.3826834323650897,
	-.7071067811865475,
	-.9238795325112867,
	-1,
	-.9238795325112868,
	-.7071067811865477,
	-.38268343236509034,
	0,
	.38268343236509,
	.7071067811865474,
	.9238795325112865,
	0
];
var DIR_Y = [
	0,
	.3826834323650898,
	.7071067811865475,
	.9238795325112867,
	1,
	.9238795325112867,
	.7071067811865476,
	.3826834323650899,
	0,
	-.3826834323650896,
	-.7071067811865475,
	-.9238795325112865,
	-1,
	-.9238795325112866,
	-.7071067811865477,
	-.3826834323650904,
	0
];
//#endregion
//#region shared/goblinstorm/engine.ts
/**
* Goblin Storm's rules (docs/GOBLINSTORM-PLAN.md). One step is 1/60 s and the only input each step is a steering
* direction (0–15, or 16 for standing still). Level-ups pause the run: the browser asks the question, then calls
* `makeOffer` with the number of cards the answer earned and `applyPick` with the card chosen. The server replays the
* same steering and picks (replay.ts) and gets exactly the same run.
*
* Only + − × ÷ and Math.sqrt: no sin, cos, atan2, hypot or Math.random, so every browser and the server agree.
*/
/** The Storm Lands' own stream of seeded numbers (kept apart from the run's, so the first five maps don't change). */
var STORM_STREAM = 22279;
function passiveLevel(s, id) {
	for (const p of s.passives) if (p.id === id) return p.level;
	return 0;
}
function shopLevel(s, id) {
	const n = s.setup.shop[id] ?? 0;
	return n < 0 ? 0 : n > 5 ? 5 : n;
}
/** A Legendary upgrade's level: 0 off the Storm Lands (they only work there). */
function legendLevel(s, id) {
	if (!s.setup.map.storm) return 0;
	const n = Math.floor(s.setup.shop[id] ?? 0);
	const top = LEGENDARY[id].costs.length;
	return n < 0 || !Number.isFinite(n) ? 0 : n > top ? top : n;
}
/** Weapons a hero can hold: 4, or 5 with Fifth Weapon on the Storm Lands. */
function maxWeapons(s) {
	return 4 + legendLevel(s, "fifth");
}
/** Steps between an evolved weapon's blasts (Storm Surge makes them sooner). */
function wipeEvery(s, id) {
	const every = WEAPONS[id].evolved.wipeEvery;
	const surge = legendLevel(s, "surge");
	return surge > 0 ? Math.round(every * (1 - surge * LEGENDARY.surge.step)) : every;
}
function might(s) {
	const h = s.setup.hero;
	let m = h.might * (1 + passiveLevel(s, "gauntlets") * PASSIVE_STEP.gauntlets) * (1 + shopLevel(s, "might") * SHOP.might.step);
	if (h.rage > 0) m *= 1 + h.rage * (1 - s.hero.hp / s.hero.maxHp);
	const storm = legendLevel(s, "stormmight");
	if (storm > 0) m *= 1 + storm * LEGENDARY.stormmight.step;
	return m;
}
function area(s) {
	return s.setup.hero.area * (1 + passiveLevel(s, "snow") * PASSIVE_STEP.snow);
}
function cooldownScale(s) {
	return 1 - passiveLevel(s, "tome") * PASSIVE_STEP.tome;
}
function armour(s) {
	return s.setup.hero.armour + passiveLevel(s, "armour") * PASSIVE_STEP.armour + Math.min(3, shopLevel(s, "armour"));
}
function heroSpeed(s) {
	return s.setup.hero.speed * (1 + passiveLevel(s, "boots") * PASSIVE_STEP.boots) * (1 + shopLevel(s, "speed") * SHOP.speed.step);
}
function magnet(s) {
	return BASE_MAGNET * s.setup.hero.magnet * (1 + passiveLevel(s, "magnet") * PASSIVE_STEP.magnet) * (1 + shopLevel(s, "magnet") * SHOP.magnet.step);
}
function stats(w) {
	const def = WEAPONS[w.id];
	return w.evolved ? def.evolved.stats : def.levels[w.level - 1];
}
function maxHealth(s) {
	return s.setup.hero.health + passiveLevel(s, "heart") * PASSIVE_STEP.heart + shopLevel(s, "health") * SHOP.health.step;
}
function newRun(setup) {
	const s = {
		setup,
		t: 0,
		hero: {
			x: 0,
			y: 0,
			hp: 0,
			maxHp: 0,
			facing: 0,
			hurtUntil: 0
		},
		weapons: [],
		passives: [],
		enemies: [],
		shots: [],
		gems: [],
		level: 1,
		gemBar: 0,
		levelUps: 0,
		owed: 0,
		offer: null,
		kills: 0,
		miniBeaten: false,
		bossBeaten: false,
		evolved: [],
		sinceHit: 0,
		longestNoHit: 0,
		bonusGold: 0,
		outcome: "running",
		events: [],
		rng: makeRandom(setup.seed),
		nextId: 1,
		cellHead: /* @__PURE__ */ new Int32Array(1024),
		cellNext: /* @__PURE__ */ new Int32Array(320),
		gridX: 0,
		gridY: 0,
		storm: {
			rng: makeRandom(mixSeed(setup.seed, STORM_STREAM)),
			current: 0,
			strikes: [],
			revived: false,
			raging: false
		}
	};
	for (let i = 0; i < 320; i++) s.enemies.push({
		alive: false,
		id: 0,
		kind: 0,
		x: 0,
		y: 0,
		hp: 0,
		maxHp: 0,
		speed: 0,
		damage: 0,
		radius: 0,
		gems: 0,
		slowUntil: 0,
		hitUntil: [
			0,
			0,
			0,
			0,
			0
		],
		spikeUntil: 0,
		born: 0
	});
	for (let i = 0; i < 220; i++) s.shots.push({
		alive: false,
		slot: 0,
		weapon: "fireball",
		x: 0,
		y: 0,
		vx: 0,
		vy: 0,
		life: 0,
		damage: 0,
		radius: 0,
		pierce: 0,
		hits: [],
		burst: 0,
		gravity: 0
	});
	for (let i = 0; i < 300; i++) s.gems.push({
		alive: false,
		x: 0,
		y: 0,
		value: 0,
		pulled: false
	});
	addWeapon(s, setup.hero.weapon);
	s.hero.maxHp = maxHealth(s);
	s.hero.hp = s.hero.maxHp;
	return s;
}
function addWeapon(s, id) {
	s.weapons.push({
		id,
		level: 1,
		evolved: false,
		cooldown: 30,
		wipe: 0,
		angle: 0,
		charges: id === "bubble" ? WEAPONS.bubble.levels[0].count : 0
	});
}
function spawn(s, kind, x, y) {
	let e = null;
	for (const c of s.enemies) if (!c.alive) {
		e = c;
		break;
	}
	if (!e) return null;
	const def = s.setup.map.monsters[kind];
	const grow = kind >= 3 ? 1 : healthGrowth(s.t);
	e.alive = true;
	e.id = s.nextId++;
	e.kind = kind;
	e.x = x;
	e.y = y;
	e.maxHp = def.health * s.setup.map.tier * grow;
	e.hp = e.maxHp;
	e.speed = def.speed;
	e.damage = def.damage * (1 + (s.setup.map.tier - 1) * DAMAGE_PER_TIER);
	e.radius = def.radius;
	e.gems = def.gems;
	e.slowUntil = 0;
	e.hitUntil[0] = e.hitUntil[1] = e.hitUntil[2] = e.hitUntil[3] = e.hitUntil[4] = 0;
	e.spikeUntil = 0;
	e.born = s.t;
	return e;
}
function spawnOnRing(s, kind, angle) {
	const a = (angle % 64 + 64) % 64;
	return spawn(s, kind, s.hero.x + COS[a] * 15, s.hero.y + SIN[a] * 15);
}
function spawnWaves(s) {
	const sec = s.t / 60;
	for (const w of WAVES) {
		if (sec < w.from || sec >= w.to || s.t % w.every !== 0) continue;
		for (let i = 0; i < w.count; i++) spawnOnRing(s, w.kind, s.rng.int(64));
	}
	for (const at of SWARMS) if (s.t === at * 60) {
		const start = s.rng.int(64);
		for (let i = 0; i < 28; i++) spawnOnRing(s, 0, start + (i * 64 / 28 | 0));
	}
	if (s.t === 5400) {
		spawnOnRing(s, 3, s.rng.int(64));
		s.events.push({
			k: "boss",
			kind: 3
		});
	}
	if (s.t === 9e3) {
		spawnOnRing(s, 4, s.rng.int(64));
		s.events.push({
			k: "boss",
			kind: 4
		});
	}
}
function buildGrid(s) {
	s.cellHead.fill(-1);
	s.gridX = s.hero.x - 32;
	s.gridY = s.hero.y - 32;
	for (let i = 0; i < s.enemies.length; i++) {
		const e = s.enemies[i];
		if (!e.alive) continue;
		const c = cellOf(s, e.x, e.y);
		if (c < 0) continue;
		s.cellNext[i] = s.cellHead[c];
		s.cellHead[c] = i;
	}
}
function cellOf(s, x, y) {
	const cx = Math.floor((x - s.gridX) / 2);
	const cy = Math.floor((y - s.gridY) / 2);
	if (cx < 0 || cy < 0 || cx >= 32 || cy >= 32) return -1;
	return cy * 32 + cx;
}
/** Calls `fn` for every live monster whose middle is within the cells touching a circle. */
function near(s, x, y, r, fn) {
	const x0 = Math.max(0, Math.floor((x - r - 1.8 - s.gridX) / 2));
	const x1 = Math.min(31, Math.floor((x + r + 1.8 - s.gridX) / 2));
	const y0 = Math.max(0, Math.floor((y - r - 1.8 - s.gridY) / 2));
	const y1 = Math.min(31, Math.floor((y + r + 1.8 - s.gridY) / 2));
	for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) for (let i = s.cellHead[cy * 32 + cx]; i >= 0; i = s.cellNext[i]) {
		const e = s.enemies[i];
		if (e.alive) fn(e);
	}
}
function touches(e, x, y, r) {
	const dx = e.x - x;
	const dy = e.y - y;
	const rr = e.radius + r;
	return dx * dx + dy * dy <= rr * rr;
}
function moveEnemies(s) {
	const h = s.hero;
	const chill = 1 - s.setup.hero.chill;
	for (let i = 0; i < s.enemies.length; i++) {
		const e = s.enemies[i];
		if (!e.alive) continue;
		let dx = h.x - e.x;
		let dy = h.y - e.y;
		const d2 = dx * dx + dy * dy;
		if (d2 > 676 && e.kind < 3) {
			const aa = ((s.hero.facing * 4 + s.rng.int(17) - 8) % 64 + 64) % 64;
			e.x = h.x + COS[aa] * 15;
			e.y = h.y + SIN[aa] * 15;
			continue;
		}
		const d = Math.sqrt(d2);
		if (d < 1e-6) continue;
		let speed = e.speed * chill * (e.slowUntil > s.t ? .5 : 1);
		if (e.kind >= 3) {
			const every = e.kind === 4 && s.storm.raging ? BOSS_CHARGE.every / STORM.rage.chargeEvery : BOSS_CHARGE.every;
			if ((s.t - e.born) % every < BOSS_CHARGE.lasts) speed *= BOSS_CHARGE.speed;
		}
		dx /= d;
		dy /= d;
		e.x += dx * speed * DT;
		e.y += dy * speed * DT;
		const c = cellOf(s, e.x, e.y);
		if (c < 0) continue;
		let checks = 0;
		for (let j = s.cellHead[c]; j >= 0 && checks < 6; j = s.cellNext[j]) {
			if (j === i) continue;
			const o = s.enemies[j];
			if (!o.alive) continue;
			checks++;
			const ox = e.x - o.x;
			const oy = e.y - o.y;
			const rr = e.radius + o.radius;
			const od2 = ox * ox + oy * oy;
			if (od2 >= rr * rr || od2 < 1e-9) continue;
			const od = Math.sqrt(od2);
			const push = (rr - od) / od * .25;
			if (e.kind < 3) {
				e.x += ox * push;
				e.y += oy * push;
			}
		}
	}
}
function damageEnemy(s, e, base, slot) {
	if (!e.alive) return;
	const crit = s.setup.hero.crit > 0 && s.rng.fraction() < s.setup.hero.crit;
	const dmg = base * might(s) * (crit ? 2 : 1);
	e.hp -= dmg;
	if (slot >= 0) s.events.push({
		k: "hit",
		x: e.x,
		y: e.y,
		damage: dmg,
		crit
	});
	if (e.hp <= 0) kill(s, e);
	else if (e.kind === 4 && !s.storm.raging && s.setup.map.storm === "rage" && e.hp <= e.maxHp / 2) rage(s);
}
/** The Storm King at half health: charges twice as often and calls a ring of storm goblins, once. */
function rage(s) {
	s.storm.raging = true;
	s.events.push({ k: "rage" });
	const start = s.storm.rng.int(64);
	for (let i = 0; i < STORM.rage.swarm; i++) spawnOnRing(s, 0, start + (i * 64 / STORM.rage.swarm | 0));
}
function kill(s, e) {
	e.alive = false;
	s.kills++;
	s.events.push({
		k: "kill",
		x: e.x,
		y: e.y,
		kind: e.kind
	});
	if (e.kind === 3) s.miniBeaten = true;
	if (e.kind === 4) {
		s.bossBeaten = true;
		s.outcome = "won";
	}
	if (e.gems > 0) dropGem(s, e.x, e.y, e.gems);
	if (e.kind === 2 && s.setup.map.storm === "split") for (let i = 0; i < STORM.split.pieces; i++) spawn(s, 0, e.x + (i % 2 ? .55 : -.55), e.y + (i < 2 ? 0 : .55));
}
function dropGem(s, x, y, value) {
	for (const g of s.gems) if (!g.alive) {
		g.alive = true;
		g.x = x;
		g.y = y;
		g.value = value;
		g.pulled = false;
		return;
	}
	s.gems[0].value += value;
}
function wipe(s, w) {
	const dmg = WEAPONS[w.id].evolved.wipeDamage;
	s.events.push({
		k: "wipe",
		weapon: w.id
	});
	const r2 = 289;
	for (const e of s.enemies) {
		if (!e.alive) continue;
		const dx = e.x - s.hero.x;
		const dy = e.y - s.hero.y;
		if (dx * dx + dy * dy > r2) continue;
		damageEnemy(s, e, e.kind >= 3 ? dmg * BOSS_WIPE_SHARE : dmg, -1);
	}
}
function nearestEnemy(s, range) {
	let best = null;
	let bestD = range * range;
	for (const e of s.enemies) {
		if (!e.alive) continue;
		const dx = e.x - s.hero.x;
		const dy = e.y - s.hero.y;
		const d = dx * dx + dy * dy;
		if (d < bestD) {
			bestD = d;
			best = e;
		}
	}
	return best;
}
function fire(s, slot, w, x, y, vx, vy, life, st, extra = {}) {
	for (const p of s.shots) {
		if (p.alive) continue;
		p.alive = true;
		p.slot = slot;
		p.weapon = w.id;
		p.x = x;
		p.y = y;
		p.vx = vx;
		p.vy = vy;
		p.life = life;
		p.damage = st.damage;
		p.radius = st.area;
		p.pierce = st.pierce;
		p.hits.length = 0;
		p.burst = 0;
		p.gravity = 0;
		Object.assign(p, extra);
		return;
	}
}
function useWeapons(s) {
	const h = s.hero;
	const ar = area(s);
	for (let slot = 0; slot < s.weapons.length; slot++) {
		const w = s.weapons[slot];
		const st = stats(w);
		if (w.evolved && ++w.wipe >= wipeEvery(s, w.id)) {
			w.wipe = 0;
			wipe(s, w);
		}
		if (w.id === "blades") {
			w.angle = (w.angle + st.speed) % 64;
			const r = st.area * ar;
			for (let b = 0; b < st.count; b++) {
				const a = w.angle + b * 64 / st.count;
				const i = Math.floor(a) % 64;
				const f = a - Math.floor(a);
				const j = (i + 1) % 64;
				const bx = h.x + (COS[i] + (COS[j] - COS[i]) * f) * r;
				const by = h.y + (SIN[i] + (SIN[j] - SIN[i]) * f) * r;
				near(s, bx, by, .45, (e) => {
					if (e.hitUntil[slot] > s.t || !touches(e, bx, by, .45)) return;
					e.hitUntil[slot] = s.t + st.cooldown;
					damageEnemy(s, e, st.damage, slot);
				});
			}
			continue;
		}
		if (w.id === "bubble") {
			if (w.charges < st.count && --w.cooldown <= 0) {
				w.charges++;
				w.cooldown = Math.round(st.cooldown * cooldownScale(s));
			}
			continue;
		}
		if (--w.cooldown > 0) continue;
		w.cooldown = Math.max(6, Math.round(st.cooldown * cooldownScale(s)));
		if (w.id === "aura") {
			const r = st.area * ar;
			near(s, h.x, h.y, r, (e) => {
				if (touches(e, h.x, h.y, r)) damageEnemy(s, e, st.damage, slot);
			});
		} else if (w.id === "nova") {
			const r = st.area * ar;
			s.events.push({
				k: "nova",
				r,
				weapon: w.id
			});
			near(s, h.x, h.y, r, (e) => {
				if (!touches(e, h.x, h.y, r)) return;
				e.slowUntil = s.t + 90;
				damageEnemy(s, e, st.damage, slot);
			});
		} else if (w.id === "fireball") for (let n = 0; n < st.count; n++) {
			const target = nearestEnemy(s, 14);
			if (!target) break;
			let dx = target.x - h.x + (n - (st.count - 1) / 2) * .8;
			let dy = target.y - h.y;
			const d = Math.sqrt(dx * dx + dy * dy) || 1;
			dx /= d;
			dy /= d;
			fire(s, slot, w, h.x, h.y, dx * st.speed, dy * st.speed, 120, st, {
				radius: .35,
				pierce: 0,
				burst: st.area * ar
			});
		}
		else if (w.id === "lightning") {
			const r = st.area * ar;
			for (let n = 0; n < st.count; n++) {
				let target = null;
				for (let tries = 0; tries < 8 && !target; tries++) {
					const e = s.enemies[s.rng.int(320)];
					if (!e.alive) continue;
					const dx = e.x - h.x;
					const dy = e.y - h.y;
					if (dx * dx + dy * dy < 144) target = e;
				}
				if (!target) target = nearestEnemy(s, 12);
				if (!target) break;
				const tx = target.x;
				const ty = target.y;
				s.events.push({
					k: "strike",
					x: tx,
					y: ty,
					r,
					weapon: w.id
				});
				near(s, tx, ty, r, (e) => {
					if (touches(e, tx, ty, r)) damageEnemy(s, e, st.damage, slot);
				});
			}
		} else if (w.id === "axes") for (let n = 0; n < st.count; n++) {
			const side = (s.rng.fraction() - .5) * 6;
			fire(s, slot, w, h.x, h.y, side, -st.speed, 100, st, {
				gravity: 20,
				radius: st.area * ar
			});
		}
		else if (w.id === "arrows") {
			const f = h.facing * 4;
			for (let n = 0; n < st.count; n++) {
				const a = ((f + (n - (st.count - 1) / 2) * 2) % 64 + 64) % 64;
				fire(s, slot, w, h.x, h.y, COS[a] * st.speed, SIN[a] * st.speed, 70, st, { radius: st.area * ar });
			}
		}
	}
}
function moveShots(s) {
	for (const p of s.shots) {
		if (!p.alive) continue;
		p.vy += p.gravity * DT;
		p.x += p.vx * DT;
		p.y += p.vy * DT;
		if (--p.life <= 0) {
			p.alive = false;
			continue;
		}
		near(s, p.x, p.y, p.radius, (e) => {
			if (!p.alive || !touches(e, p.x, p.y, p.radius) || p.hits.includes(e.id)) return;
			if (p.burst > 0) {
				const bx = p.x;
				const by = p.y;
				const br = p.burst;
				s.events.push({
					k: "strike",
					x: bx,
					y: by,
					r: br,
					weapon: p.weapon
				});
				near(s, bx, by, br, (o) => {
					if (touches(o, bx, by, br)) damageEnemy(s, o, p.damage, p.slot);
				});
				p.alive = false;
				return;
			}
			p.hits.push(e.id);
			damageEnemy(s, e, p.damage, p.slot);
			if (p.hits.length > p.pierce) p.alive = false;
		});
	}
}
function hurtHero(s) {
	const h = s.hero;
	const spikes = passiveLevel(s, "spiky") * PASSIVE_STEP.spiky;
	near(s, h.x, h.y, HERO_RADIUS, (e) => {
		if (!touches(e, h.x, h.y, .45)) return;
		if (spikes > 0 && e.spikeUntil <= s.t) {
			e.spikeUntil = s.t + 30;
			damageEnemy(s, e, spikes, -1);
		}
		if (!e.alive || h.hurtUntil > s.t) return;
		h.hurtUntil = s.t + 30;
		const bubble = s.weapons.find((w) => w.id === "bubble" && w.charges > 0);
		if (bubble) {
			bubble.charges--;
			if (bubble.charges === 0 || bubble.cooldown <= 0) bubble.cooldown = stats(bubble).cooldown;
			s.events.push({ k: "block" });
			const st = stats(bubble);
			if (st.damage > 0) {
				const r = st.area * area(s);
				s.events.push({
					k: "nova",
					r,
					weapon: "bubble"
				});
				near(s, h.x, h.y, r, (o) => {
					if (touches(o, h.x, h.y, r)) damageEnemy(s, o, st.damage, -1);
				});
			}
			return;
		}
		const warm = s.t < 1200 ? WARM_UP_DAMAGE : 1;
		takeHit(s, Math.max(1, e.damage * warm - armour(s)));
	});
}
/** The hero loses `dmg` health: they fall at 0, unless Second Wind gets them back up (once a run). */
function takeHit(s, dmg) {
	const h = s.hero;
	h.hp -= dmg;
	s.sinceHit = 0;
	s.events.push({
		k: "hurt",
		damage: dmg
	});
	if (h.hp > 0) return;
	if (legendLevel(s, "secondwind") > 0 && !s.storm.revived) {
		s.storm.revived = true;
		h.hp = h.maxHp * LEGENDARY.secondwind.step;
		h.hurtUntil = s.t + 120;
		s.events.push({ k: "revive" });
		return;
	}
	h.hp = 0;
	s.outcome = "lost";
}
/** Sunken Kingdom: the sea pushes the hero, a new way every 30 s (Anchor Boots push back). */
function seaCurrent(s) {
	if (s.t % STORM.current.every === 0) {
		s.storm.current = s.storm.rng.int(16);
		s.events.push({
			k: "current",
			dir: s.storm.current
		});
	}
	const push = STORM.current.speed * (1 - legendLevel(s, "anchor") * LEGENDARY.anchor.step) * DT;
	s.hero.x += DIR_X[s.storm.current] * push;
	s.hero.y += DIR_Y[s.storm.current] * push;
}
/** Sky Citadel: glowing rings on the ground (one under the hero), then lightning hits everything in them. */
function stormLightning(s) {
	const L = STORM.lightning;
	const h = s.hero;
	const st = s.storm;
	if (s.t >= 1200 && s.t % L.every === 0) for (let i = 0; i < L.count; i++) {
		const x = i === 0 ? h.x : h.x + st.rng.between(-L.spread, L.spread);
		const y = i === 0 ? h.y : h.y + st.rng.between(-L.spread, L.spread);
		st.strikes.push({
			x,
			y,
			at: s.t + L.warn
		});
	}
	if (st.strikes.length === 0 || st.strikes[0].at > s.t) return;
	const now = st.strikes.filter((k) => k.at === s.t);
	st.strikes = st.strikes.filter((k) => k.at > s.t);
	for (const k of now) {
		s.events.push({
			k: "storm",
			x: k.x,
			y: k.y,
			r: L.radius
		});
		near(s, k.x, k.y, L.radius, (e) => {
			if (!touches(e, k.x, k.y, L.radius)) return;
			e.hp -= L.monsterDamage * s.setup.map.tier * (e.kind >= 3 ? BOSS_WIPE_SHARE : 1);
			if (e.hp <= 0) kill(s, e);
		});
		const dx = h.x - k.x;
		const dy = h.y - k.y;
		const rr = L.radius + HERO_RADIUS;
		if (s.outcome !== "running" || dx * dx + dy * dy > rr * rr) continue;
		const bubble = s.weapons.find((w) => w.id === "bubble" && w.charges > 0);
		if (bubble) {
			bubble.charges--;
			if (bubble.charges === 0 || bubble.cooldown <= 0) bubble.cooldown = stats(bubble).cooldown;
			s.events.push({ k: "block" });
			continue;
		}
		h.hurtUntil = s.t + 30;
		takeHit(s, Math.max(1, L.damage * (1 + (s.setup.map.tier - 1) * DAMAGE_PER_TIER) - armour(s)));
	}
}
function collectGems(s) {
	const h = s.hero;
	const pull = magnet(s);
	const crown = 1 + passiveLevel(s, "crown") * PASSIVE_STEP.crown;
	for (const g of s.gems) {
		if (!g.alive) continue;
		let dx = h.x - g.x;
		let dy = h.y - g.y;
		const d2 = dx * dx + dy * dy;
		if (d2 <= .36) {
			g.alive = false;
			s.gemBar += g.value * crown;
			s.events.push({ k: "gem" });
			continue;
		}
		if (g.pulled || d2 <= pull * pull) {
			g.pulled = true;
			const d = Math.sqrt(d2);
			dx /= d;
			dy /= d;
			g.x += dx * 11 * DT;
			g.y += dy * 11 * DT;
		}
	}
	while (s.gemBar >= gemsToNext(s.level)) {
		s.gemBar -= gemsToNext(s.level);
		s.level++;
		s.owed++;
		s.events.push({ k: "levelup" });
	}
}
/**
* One step with this steering direction (0–15, or 16 for still). Does nothing while a level-up is waiting for a pick
* (check `waiting(s)` first) or after the run has ended.
*/
function stepRun(s, dir) {
	s.events.length = 0;
	if (s.outcome !== "running" || waiting(s)) return;
	const h = s.hero;
	const d = dir >= 0 && dir <= 16 ? dir : 16;
	const v = heroSpeed(s) * DT;
	h.x += DIR_X[d] * v;
	h.y += DIR_Y[d] * v;
	if (d !== 16) h.facing = d;
	if (s.setup.map.storm === "current") seaCurrent(s);
	spawnWaves(s);
	buildGrid(s);
	moveEnemies(s);
	buildGrid(s);
	useWeapons(s);
	moveShots(s);
	hurtHero(s);
	if (s.setup.map.storm === "lightning" && s.outcome === "running") stormLightning(s);
	collectGems(s);
	const regen = s.setup.hero.regen + passiveLevel(s, "holywater") * PASSIVE_STEP.holywater;
	if (regen > 0 && h.hp > 0) h.hp = Math.min(h.maxHp, h.hp + regen * DT);
	s.t++;
	s.sinceHit++;
	if (s.sinceHit > s.longestNoHit) s.longestNoHit = s.sinceHit;
	if (s.outcome === "running" && s.t >= 10800) s.outcome = "survived";
}
/** A level-up is waiting: ask the question, then `makeOffer` and `applyPick`. */
function waiting(s) {
	return s.owed > 0 || s.offer !== null;
}
/** Everything that could be offered right now, evolutions first. */
function candidates(s) {
	const evolve = [];
	const rest = [];
	for (const w of s.weapons) {
		if (w.evolved) continue;
		if (w.level >= 5) {
			if (passiveLevel(s, WEAPONS[w.id].evolvesWith) > 0) evolve.push({
				kind: "evolve",
				id: w.id
			});
		} else rest.push({
			kind: "weapon",
			id: w.id,
			level: w.level + 1
		});
	}
	if (s.weapons.length < maxWeapons(s)) {
		for (const id of WEAPON_IDS) if (!s.weapons.some((w) => w.id === id)) rest.push({
			kind: "weapon",
			id,
			level: 1
		});
	}
	for (const p of s.passives) if (p.level < 5) rest.push({
		kind: "passive",
		id: p.id,
		level: p.level + 1
	});
	if (s.passives.length < 4) {
		for (const id of PASSIVE_IDS) if (!s.passives.some((p) => p.id === id)) rest.push({
			kind: "passive",
			id,
			level: 1
		});
	}
	return {
		evolve,
		rest
	};
}
/**
* The cards for the waiting level-up: `choices` of them (2 wrong, 3 right, 4 quick) and then a Gold card. An evolution,
* when one is ready, is always the first card. Seeded by the run and the level-up number, so the browser and the replay agree.
*/
function makeOffer(s, choices) {
	if (!waiting(s)) return [];
	if (s.offer) return s.offer;
	const n = choices < 2 ? 2 : choices > 4 ? 4 : choices;
	const rng = makeRandom(mixSeed(s.setup.seed, s.levelUps));
	const { evolve, rest } = candidates(s);
	const offer = evolve.slice(0, n);
	while (offer.length < n && rest.length > 0) offer.push(rest.splice(rng.int(rest.length), 1)[0]);
	if (offer.length < n) offer.push({ kind: "heal" });
	offer.push({ kind: "gold" });
	s.offer = offer;
	return offer;
}
/** Takes card `index` of the offer. Returns false (and changes nothing) if there's no offer or no such card. */
function applyPick(s, index) {
	const offer = s.offer;
	if (!offer || !Number.isInteger(index) || index < 0 || index >= offer.length) return false;
	const u = offer[index];
	if (u.kind === "weapon") {
		const w = s.weapons.find((x) => x.id === u.id);
		if (w) {
			w.level = u.level;
			if (w.id === "bubble") w.charges = Math.min(stats(w).count, w.charges + 1);
		} else addWeapon(s, u.id);
	} else if (u.kind === "passive") {
		const p = s.passives.find((x) => x.id === u.id);
		if (p) p.level = u.level;
		else s.passives.push({
			id: u.id,
			level: 1
		});
		if (u.id === "heart") {
			const before = s.hero.maxHp;
			s.hero.maxHp = maxHealth(s);
			s.hero.hp += s.hero.maxHp - before;
		}
	} else if (u.kind === "evolve") {
		const w = s.weapons.find((x) => x.id === u.id);
		if (w) {
			w.evolved = true;
			w.wipe = wipeEvery(s, w.id) - 30;
			if (!s.evolved.includes(w.id)) s.evolved.push(w.id);
		}
	} else if (u.kind === "heal") s.hero.hp = s.hero.maxHp;
	else s.bonusGold += 5;
	s.offer = null;
	s.owed--;
	s.levelUps++;
	return true;
}
//#endregion
//#region shared/goblinstorm/replay.ts
/**
* Sending and checking a Goblin Storm run (docs/GOBLINSTORM-PLAN.md, "Replay"). The browser keeps one steering
* direction per played step (paused steps aren't steps) and the card index picked at each level-up. Steering is sent
* run-length encoded: "4x120,16x30" is direction 4 for 120 steps, then still for 30.
*
* The server knows how many cards each level-up earned (from its own marks), replays the run with the shared engine
* and keeps only what the replay says.
*/
function encodeSteering(dirs) {
	const parts = [];
	let i = 0;
	while (i < dirs.length) {
		let j = i;
		while (j < dirs.length && dirs[j] === dirs[i]) j++;
		parts.push(`${dirs[i]}x${j - i}`);
		i = j;
	}
	return parts.join(",");
}
/** How many cards a level-up gets from its mark: null (no question asked: past the last one) counts as right. */
function choicesFor(mark) {
	return mark === null ? CHOICES.right : CHOICES[mark];
}
//#endregion
//#region shared/goblinstorm/server.ts
/** Is this hero open to the pupil? */
var heroOpen = (save, hero) => HEROES.some((h) => h.id === hero && (h.unlock === "free" || save.heroes.includes(hero)));
/**
* The Storm Gate (docs/GOBLINSTORM-STORM-LANDS-PLAN.md): the whole shop bought and the Fire Dragon beaten. It opens the
* Storm Lands and the shop's Legendary row.
*/
var stormGateOpen = (save) => allBought(save.shop) && save.bosses.includes(4);
/**
* Is this map open? The first always; each next one once the boss before it is beaten. The Storm Lands also need the
* Storm Gate, and only once they're switched on (`stormLands`: STORM_LANDS_ON, or the preview's ?storm=1).
*/
var mapOpen = (save, map, stormLands = true) => {
	if (map < 5) return map === 0 || save.bosses.includes(map - 1);
	return stormLands && map < MAPS.length && stormGateOpen(save) && (map === 5 || save.bosses.includes(map - 1));
};
/** A pupil who has never played. */
var freshSave = () => ({
	gold: 0,
	shop: {},
	heroes: [],
	bosses: [],
	kills: 0
});
//#endregion
//#region shared/goblinstorm/rounds.ts
/**
* Round bonuses (James, 27 Nov 2026): to spread play over every map, each map counts how many times its boss has been
* beaten. Beating every boss in a group once is round 1 and pays +10 gold, every boss again is round 2 (+20), then
* round 3 (+30) and so on. The Kingdom (the first five maps) and the Storm Lands (maps 6–10) are separate groups, each
* with its own rounds. Gold only: hub points are untouched.
*
* The database's record_goblinstorm_run pays the same bonus (migration 20261127210645): keep them together.
*/
var ROUND_GROUPS = {
	kingdom: {
		name: "Kingdom",
		maps: Array.from({ length: 5 }, (_, i) => i)
	},
	storm: {
		name: "Storm Lands",
		maps: Array.from({ length: MAPS.length - 5 }, (_, i) => 5 + i)
	}
};
var ROUND_GROUP_IDS = Object.keys(ROUND_GROUPS);
var roundGold = (n) => 10 * n;
/** The group a map belongs to. */
var groupOf = (map) => map < 5 ? "kingdom" : "storm";
/** Whole rounds finished in a group: the fewest beats of any map in it. */
var roundsDone = (beats, group) => Math.min(...ROUND_GROUPS[group].maps.map((m) => beats[m] ?? 0));
/** Where a group's next round stands: its number, its gold, and the maps still to beat for it. */
function nextRound(beats, group) {
	const round = roundsDone(beats, group) + 1;
	const maps = ROUND_GROUPS[group].maps;
	const toBeat = maps.filter((m) => (beats[m] ?? 0) < round);
	return {
		round,
		gold: roundGold(round),
		toBeat,
		done: maps.length - toBeat.length
	};
}
/** Round bonus gold between two saves (what the end screen shows after a run). */
function bonusBetween(before, after) {
	const none = {
		maps: 0,
		heroes: 0
	};
	if (!before || !after) return none;
	let maps = 0;
	for (const g of ROUND_GROUP_IDS) for (let n = (before.roundsPaid?.[g] ?? 0) + 1; n <= (after.roundsPaid?.[g] ?? 0); n++) maps += roundGold(n);
	let heroes = 0;
	for (let n = (before.heroRoundsPaid ?? 0) + 1; n <= (after.heroRoundsPaid ?? 0); n++) heroes += roundGold(n);
	return {
		maps,
		heroes
	};
}
/** The heroes a save has open: the free ones and those unlocked. */
var openHeroes = (unlocked) => HEROES.filter((h) => h.unlock === "free" || unlocked.includes(h.id)).map((h) => h.id);
/** The next hero round: its number, gold, and the open heroes still to win with. */
function nextHeroRound(save) {
	const open = openHeroes(save.heroes);
	const toWin = open.filter((h) => !save.heroRound.includes(h));
	const round = save.heroRoundsPaid + 1;
	return {
		round,
		gold: roundGold(round),
		toWin,
		done: open.length - toWin.length,
		of: open.length
	};
}
//#endregion
//#region src/games/goblinstorm/backend.ts
var emptySave = () => ({
	...freshSave(),
	codex: [],
	weapons: [],
	runs: 0,
	today: 0,
	bestGold: 0,
	guideSeen: false,
	beats: [],
	roundsPaid: {},
	heroWins: {},
	heroRound: [],
	heroRoundsPaid: 0
});
({ ...AUTO_FOCUS });
/** A refusal from the server, with its words for the pupil and its code ('done-today', 'locked', 'game-off' …). */
var GoblinStormError = class extends Error {
	code;
	constructor(message, code) {
		super(message);
		this.code = code;
	}
};
/**
* The screens' backend over any server that answers like the `goblinstorm` function (shared/goblinstorm/server.ts).
* `loadSave` reads the pupil's own save (live: the `my_goblinstorm()` database function) and `buy` spends its gold
* (live: `buy_goblinstorm()`, which needs no replay, so it isn't a server action). `guideSeen` notes the guided first
* go (live: `goblinstorm_guide_seen()`).
*/
function fromServer(send, loadSave, buy, guideSeen) {
	async function ask(body) {
		const r = await send(body);
		if (r.status === 200) return r.body;
		throw new GoblinStormError(typeof r.body.error === "string" ? r.body.error : "Something went wrong. Please try again soon.", typeof r.body.code === "string" ? r.body.code : void 0);
	}
	return {
		me: async () => ({
			...emptySave(),
			...await loadSave()
		}),
		start: async (hero, map) => await ask({
			action: "start",
			hero,
			map
		}),
		answer: async (seed, slot, value, ms) => await ask({
			action: "answer",
			seed,
			slot,
			value,
			ms
		}),
		finish: async (seed, steering, picks) => await ask({
			action: "finish",
			seed,
			steering,
			picks
		}),
		buy,
		guideSeen
	};
}
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/arrows-small.webp?url
var arrows_small_default$13 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/arrows.webp?url
var arrows_default$13 = new URL("arrows-Bl_9CDS6.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/aura-small.webp?url
var aura_small_default$13 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/aura.webp?url
var aura_default$13 = new URL("aura-Bf0ZcF3P.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/axes-small.webp?url
var axes_small_default$13 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/axes.webp?url
var axes_default$13 = new URL("axes-DaJ6ekcB.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/barbarian/arrows-small.webp?url
var arrows_small_default$12 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/barbarian/arrows.webp?url
var arrows_default$12 = "data:image/webp;base64,UklGRooOAABXRUJQVlA4IH4OAADwRwCdASoAAQABPkkkj0WioiGiolOZiFAJCWVu4WuwUsT/4HMJ+HzbuOPNd8i/cP+P9zPbF/THsKfrj03fMZ+3frIemf0AP6X/jPWC/63snfuR7AH7Aem/+2nw1/3X/jfs57QGZAes3ol0t3uX2w3ffAb/X8O/AC9i/5/gTQAfmH9j/5HiK6n2QB+qfFefav+X7AH5b/7XqJf+P+q9A30h7CP67CcO+fFz7hTwy4uC/H5N/StEvyzp2Vrjf/MovhD7fkZ7VC1k55MRlhqM417fllwWpoDiWol2RyH849bU28YBiIs3/sNBfKqzfBWLl+SSSZMl8KjIsTuDTc5nYLm6xCGtWysPClgj9JCj0h1fWbZ23Hf80gUSlkDcuivJN4Kn3vHkeDAGqh8/oJLBBt83PndbYtW8s9xfFFqPcRg22MVu3m5ipq1iTg3iw4/lJzgv2+cCfxM2j/HCXtL2dHdEMQJe0LhsszaqPPsmyfETl93pEr4VAwO/SdcyxEZxCX533kzG2u+VxMfGL0Ha44RuxWHgXrDC7m3nMT0O/efN82+7uXIqVgFsXUNYQhKbbUrS2P307eQSCAkA8d9W/1o8m1qSqvJTmzYEhWMkF+2wyMcRYvsuR/v8ac2qve1dBQYMGmDq1kLRsT7BKpe8+ThSxmWHgyIlPZoMnBd86Dq9vsB/1mmww30r5N40ekap49qtfL9SWQrVgUExKWYCuduYTCGDRX/JnIyP/fRHcgr1lf5PAmrbEj4sgih4WBvEv3zsfvnY/fRbUAD+/xC7/AmrEALjIcsg+nxpH/iunCb1+UAe04mf6e5jtSsVzkJYVDvRzmpQcBi/vhmuJH/OWBHB9/+X9GP06Y2QIH2Ve1MXTbbGXwLq87KccNZKi0QQ/ZImvmptSGT4MMShIf042eljuP43Z5/mi3komKsVz+LWov4MezBylP2KRNyzHzuGVfTU3+Er8/+l8CZFm4NxPxhzuksZwMxpl29cXpgC4btf23/MbENs2SUKmNXCON8iD78OrcK5QP+qZCkXNJ/XnQgeJpeNmyI1Z0o1d5Lly60srPqXyPXGN9Q8uY7EYGlBWI7IGhiByhVAnkjPdGiIh32Y3IgABWmo0+hinEubTkG+dtjSKn5Q6XhpLvKf1LZm4lvBiS6obfiXo4Uleb6eOqxhHsDwlEM36c/xmjDEI4rSpa8jxcdl3mA+1Mb21jzGxcsYI95nWlpJDtCnhDo6mW7iQFPG0kTdmQe4SPcuqg+dpJUqs+P5/UWZaZvnisGbQHTTuEXYh6XEWIW6RjyC4A+zI8sj6jpkDPFZ8agKCogqupGJGXVecTka3eE3uGOjln1hK/WBvuXYZPmQJNNvXtoEb/0BBYjY2UvQP9QQFsQRgLc/5h8Ss/GaK5QDshDMShVBixSwEk++0FPpttnbvB2gEXXJFWgbznyU2hK3f5G2WUdlz5OJ+ECkWTsx+kXr+4KXViW+yE/HT9JrONjUwOeparDXaEP5COkn7XcoXRH3iabqf8huNnJEY7M2yiEDAaX9Xd30991J3sat64Dh2Izd6lTR+Rkvk4kxmbd/4wvwEGignJ+QncuOO51rr/kAZX4XPNQFLplQX1VRECAucn/0XGcZ2zn0/mynFWbP6I+992nEMjwMi1bOrp0Wcr7EKX5GH4zLYfXsTpsEP4aL4n1YRllYi6obqcHlndGfnlAJ8Kmi8xSHvVLfHuuBpDxo0n+B9tJusjTSclH9K/v4Dq4O4fOsdgdF+Q+oxS1sE52cg40PB35C1MBuZmNj4BIpxO+Z5QqO/moghGyb3O9/UyH+fv5QTou4utmdeMPV+nj787qYJRdYi4VF55GKZXf2j9DnpVMUcn1s8iPxSIGUQPtRbXvG5uEivXtQEoUxi4yHuD/JHfo7xiaJqV/MSS/Xf8QNqbEemG5SWtQW4/2MTNWBHFkFrQZf3QankbsDZ/5oDNNiD4cz59d4hVnQPJ8U3hY3ZFRq6DYFcBb6FT7ELyhCP8v16neCB4jZxSg/5vMCLE6IyVMvscAvRUpW59Vuo6nVM82qTqTlABvA+5nEb539+re6W4kVPD0qcldwxzu71T/gpTf3dglqZFIOV01NY0PiGw3TwmAC9VNIe+JJKtYSv6KrGB/njelxU6TeN2fwcj545/tPexERRnDZ9HSHEKgYLZqZeX09Z13vp/yRnoMWE7IhH6YCiqqTrDsojUOO1+BQQjpAAnOX4XwpfTD7+SjrOGp+RDWxgpEcG2LzXNZOXlxFckV8yMbM/uqpgPFweGvzODhd7Rmxgem1AfRkpCe9xF0WTOwUwj0M+gUXYfi66X/UbaI+urtuNt0byVSh75ZVFveADdhVBY7ZyQwBRFol+M1P/UQsVJdRw/fTn8Dje0wPDMOwbJyLr68F0ipANtGLwMq/bqQJkzS848ZhG5b17F13KI7AX/MUJAFQOmArC+/RCBz3qPGJGodtfPNRzEiwyPgmgPqp2CnTGMIspCx+bnp7zi9vV7UBW+kHfwQqhHzUg3RnVo4j+/JrF7pgA8XzvJ5kN4p0ZrgqxgPGscfen6WfCoPa8TMSBXLXfTanBcdL3OWWtJj0UV7/Lo1WERoxtNJEeugvDiTRFUU3MwrQFSS5uCpsyebYmjC9o4f4sO8aNxU4qdL/6o3c64sPCVgTeoC3USpmlVh1g8lYvPZJi/xdDSRSUOBn1FsvKqXPyiPCvaYPoGBCCn/HkYH36Q9BdR1wdj6/ZDeMGs7sN6+jnZWo5rquQfeKdbFCnnudrDJgIefEQeIH0WOSKex04RjFc8jXOTi+prIVze+HzTbfhzFXon9x08M6cuB+dPK+Ng6qYp+DuzBcfMxZxjF4L8tvC4QVq9qlFr94N+X27qL1RHarGZtoPbQZiIM2o56dbuNHecO/9zmvee7R9fttPitNEImDzX4ywyPCOifUApJMx8b1ATH9u1/mkrCTlQrCxj0iGovW5zPwAYKnj7LeR4mPBqNgt5lO2uye3vkUDPTjxStP6ChaKHQjneTninNxgKrEU9t/gzt25K0Z3qAjPagW8qMaLoYBH5hRSIgWWr4TmzUEhVzUCO0eec1tEg7UaaBL11wYkdsc5JYYBEzzhX5VtYRrzBbLSudSBpBnRyj+wx+atwJyo9VdwRV9T7uejCgsJIvLy/d+ruYqVukGOd6viRmrm5ntwPkmrXdqW8SV6wppqPpf6Ux0Ca8WW4K5tfKyD9pbY5p/K3RzXMj7/IMH81jwgQ7FVj80WztmXSAuu+uowIriYgdcSq7L+EE75AldadDU1AUNzbIrEgbdAPPK1xDVqzQBULUW0NZW5cOPRX/SZw+3T4jDLh8z1d9aRHmBWRIhm0t01OOAdenNFZiVm+275fFdjvq7jH6VGq/0r1ZpXoq9bIwhZid2+gVIlH/aFPfncCj5xfH6lp99TMSCyjFqnXNKVGTYCk3hx9qrVBKAXlwQFC0u+PjPdOxFaUiS9pEEgsSygLrj2e5hGylrJuoMTVyZacgVvlGRHVMNbTAkUJ80MpT7qA6x0tYTRqd/f55fhiHVa1wdutA+8BISqRWrO5DtmJCNgPRH4XVCjFXc3wwZB8ASLutRKKvyjf+q1j/z33zKeTTWY1LrwquUh2ayWRdg1aC0sLDEsj6Pa3wl5IXNKz2sgWhsLY8sAxPq9XHBIhCJ9Q/1oz+GySWn5MpE0hqfz4JYhkaCukJ2orlV5C0W1a7b6UjhOAv0JIF/sPw/AMjV2ksruIWcq9ZyGtTMJoIh/cGzr78j2jO10wHy2+W/91rc6a1XJL6lFvwjhabw3zQIoROMG6PbDoscdcapZwwBrOCs8fcqL2PNcsJxvvxl6fRYfzjZcXAX+kK717SByo2y1EdHHWo9Mjj7vb0TUFowvnwsmNJ1ze8CuYJtSeh+wIHpn595gv4sptu0Ri8+p0Bx9Pd6H3M+fmz1fUH0Hs18pkt7qTrU2pltoaEKafMvSkmpXBtRBkjWfT474sxNVn1oe4P/QKney9YuFAVfdqg8Ykz78RykSh3mzsLyUtXTkNu2D/soFbcLuOn3FXOmwH6wXBbMrJjFr7eyNphZv1SpvZRGns4Q0E6/8LP2QB88EIp+hb5I8lQnjjpMPc6MEzCH0AnX36IGuAnuN0ncvIo3ESmD7StBc5x88ad+aPXwn5J83u7+wJ26snTkyDYEpUSxYgXlgZjkMkM0XjZDMBZd8BwhDSq3sHd3xhBH0E3gQFtu8+9ROSwrUvyRyrcFc88HLoY/+Y5uirnyWfh2/2FFJqRasgSiEi3tOekdb5SiC+R5W9d0FQH8wyMxWIKhQLmEGXLgBcbzyyGTjCBjOFLYH7lNO+dF1j0eg0K/xfInFk5Hrc5OJ7ie5RAIqH5sVIIDzbfToHK26VRAM9alfwIh096u/McFjWBnB7xBnA/LzYF66v+fAvXV/z4F9ZXiR+1aX3fgaJdsTreXKZEOq5TABaTwRxCRnHd7Xyy45GUtQPxc7+G/Of76ouV4ev9DxuZWOdprcwGPwlM/NklOCTT3S2QvszHxy1Z//x7h2GwOYnmdf86KqkK6TUvBDZRnK4qPTEhA3P63xYs2wSYRv60EE8psq+HShjAHJ0+dB8XW2s1z8Tv3hrK0WSXVJ9cdHm903t7UKpoInyvN/93IfzUj5hJ+kxcxSKkGTVCkekRRNIp7Mxa3sRlnKaZKkSDtjUuvgzS9nlw7RFRVVFeVS2i7Gkl76AiTdz0DDVx6Z7RhsOg1BrWK8ZHGN59UhOETTquNkHpKzwD4FbdeWQqLwrBNh3l/a/V7Fa1R+gkbdXwpTKbl6b8qYgLaAUt0r8Gsi70kw5ITlwSU5duH+bvG8B7HI93NaXyiAeBJ726IyWXS2jk1cYW75sF1A6vaCQAYhha+RGDZzwx4ATiiYEykYpgb3DZozHSz8sj9zlTU7BVIF9epVAAAAA==";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/barbarian/aura-small.webp?url
var aura_small_default$12 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/barbarian/aura.webp?url
var aura_default$12 = new URL("aura-hUGrP6Ae.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/barbarian/blades-small.webp?url
var blades_small_default$15 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/barbarian/blades.webp?url
var blades_default$15 = new URL("blades-ag5vBEAg.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/barbarian/bubble-small.webp?url
var bubble_small_default$15 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/barbarian/bubble.webp?url
var bubble_default$15 = new URL("bubble-0Y6yWyM9.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/barbarian/fireball-small.webp?url
var fireball_small_default$11 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/barbarian/fireball.webp?url
var fireball_default$11 = new URL("fireball-CbJfDYzG.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/barbarian/lightning-small.webp?url
var lightning_small_default$15 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/barbarian/lightning.webp?url
var lightning_default$15 = new URL("lightning-Da-3ZmCj.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/barbarian/nova-small.webp?url
var nova_small_default$13 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/barbarian/nova.webp?url
var nova_default$13 = new URL("nova-B3GRj_vV.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/blades-small.webp?url
var blades_small_default$14 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/blades.webp?url
var blades_default$14 = new URL("blades-CM4Ks6Oy.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/bubble-small.webp?url
var bubble_small_default$14 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/bubble.webp?url
var bubble_default$14 = new URL("bubble-DgV8iCoR.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/cleric/arrows-small.webp?url
var arrows_small_default$11 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/cleric/arrows.webp?url
var arrows_default$11 = new URL("arrows-CFWCkYYw.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/cleric/axes-small.webp?url
var axes_small_default$12 = "data:image/webp;base64,UklGRjYIAABXRUJQVlA4ICoIAABwJQCdASqAAIAAPkkijkUioiETzETkKASEsQBK16nR4DzMag/cvpO4H2kPM656/0/3gfAD1AeYB+knmu+oz9t/UB+0H7ee9J6E/8/6hv9H/1HWWegB5bvshft/+4fwD/sn//7zj/G+EPj39lKEHb3+X8le+f4q5Jv8tvwuheE39g/3vHD23vG3yAehtoG+mvYJ/l/9p/6X5jd6L0Zf2lLFwS9PfJFlRiwMVBkjar/5k7c6TetCp5Er6d5WsCuFawjJlhXyuNKh7qJIkwCiT1LTsaCvaq2FkOdXEq56EtN5qewDWqNTDXfhqu9KX0WM0i5ZauokGWiKltFudTGy4ZYAIM6bNy4wvoAKJH8zw1lOEIqVqhw0/oT3T2akydi6O2fY7eok/FabIJyQKytGFXGwhpDYAAD+/XcY8iFIOJVKKA8AALkg1VmkmFai/fq39+SEK/UwpPhhmEKMvWTRN0Xw9c+RR5ytWyH6f98fpUG739BU/3LKqeUgiE4PrIaQ5r0BcwJ9c84Ax/mtwy9P9zL6S2raegSf0JoL9/lQYf4h/a0LtjlnhoArF3mkFKB+ni2rr2r6C4OS8KPSMtf62Om0qoQYYGvSF2pDDup8gPh/iq/yRu6Ob3CvdZPMnqbIewOeeTEYZWlaiqhNSxIzQbma+XAR4vSbAljPxCLU2MJeQhZnx9b9IBsag9Fn/qT9+qg8jEDaG6rP08KxS/9JSnf0bbuhQKMOkDwIKvcOtBZnG+7bwpOgsDuAq13/jxDaq42RS6CX8RAdZfv/Ljw4XiSfq/afiLQzanbRmnH5dEM4BA7LAQTvkOf5rj1Jsepgo41gJ9/cw6oZyYQ/KeevDmOLjGUUNc1mwv7Okus4J0C+yXgUSXkeOzp018rafY2qSCXyFPkLDguwrw1KXlg93pxJNBeZ+6zQciQLegnQL2mRdXURHwqBfTV2sDfXnbpaxKGTHqMPTSKvc29dMoH9vlErFbPgsMdmFQhG45zpxLwHVn/dIgsPAfWzBYi1+85be5d098B+Fn05L8Pner5m9n2bLTh8iRzBTs+3wOk21eeP6UQiQSYvcq4t/r9WQjWdzafBTcGZgj7iUBsDGZsLY/aAaCNSigeFffF+SojmDLcPqRW4ZR8JISZaw10tf4QMAavm7mmPWezCwOwjH8M0D7K0Ek/Wl4SNaPk3lBcZ5PQCCDTbt3jbd0RpE5gyqq7K5ZbhSZkUtnGf/x/dIG5MpX/vAq0iLJwrVTwHblDCRs0T38Y00ZoLnkoMS4aiyd/kkPcJDKRF2QxrIBdixWMIz4G+09wWmsFXAqj7Wvbc2Or7bR7CzNz6g2lXbWNc0IvR1odXmGWP0D3zsMBkeHK0HVbcUCN5+QNGcZiS/XO8GLz7VZOv7k4VZeCTvOIXSw+XctiaewF4Fn9CVp4Jan00XcKYG2lPo7iK4fLH9mNmp5HjWI0R/7CYLlrmdw5cwOof/t4BXEMY64+vLCc5H2h/ravrgEUM3ckRXgAM8szk5ZLeE7Iwko8DybZtq/+hhufz7nAyMnoImXuyu6ryoTHRzwXiaXlUQEgQVvTfxpiXe7dtReh3OgvwXR5fhBtzVcWBBPvmLupbgcnthZZ1Iyg/Cw4jHYgom0Qi3xF1UO1rFPyq/QpiJVTbNV/GU/o8LVczsLvc5zFwJ0y/ogfUjvj+gsnA3zoizVHdEELq+1P9MKp14Hb+damliRAmrq0pLTFNSb9lfy2WC2miEGsJEkHu8C5/2K34Ih5kAd1PcHiOSfAL7lHkbIWSlLk69+G1mcZ7DJ07ZyDwWBvLg3oDSoiTLfMGpCaYef+dKHiRqEJFY8el9FRRkkVsvUgKOer/UeWOnJzHXBNmfycaGSwuZ9I26U6ov6rduzyQEb1Mg0E9YbwHx//62oFtpv9HpeCBmbQGnI6AT8vg86hc7bhfNLrCdmMgOuhAZGfwHvvnEgvDG3Wu6QKcYpxhP8XVCP4Sqwm1KHb2o+y6cctrGmxILVEornk3By/ELysNxj+DJau21Plz08Xx7N7wje0QMsCQppv9PWPZfPIM8kgdko5VeFP9aJckGA5NDzHdZF6zL57D4Pl6fQPSREy+micd0ujS6DHDu3qyzdN1VL4CXd5Cq1kH5nTQzzdfapYcbOVT83wyP8UGRay/5PZcG9AbAp+5nDFkbBL/HP/C9dddyyS+1iPDEcUKNyUgs6wLuEbv/0AcnLRGwQA/VTnxzb5brtIeJGRNBt9/x5dCFMbkGH3JkZ8sdQAAHdMhzoFn4tYCRaV+jKZOqNlhaQR1QqMBjEeFq7nelr6fFfdoX1RZuCnmLmNLW+H2BpObplZbB6wAs+nMlaI1dRay2lHFMOxL1OBv4BTo0fC8hqwihD/ZehgI3ks0em9mLyWtl0yjFMGU+WUnZPuPyAIXthgUm/nN5A9akR0jse5t6YJiaMju5IzLDVZMNt/D1DbNXHTOhWx/6YblT7PbSY9LscTj87Oq5ysn5q45CaKH3rtm8HF0Fhab8tswf3MXHcXUbvPbRYwIY/7YmVxo5NtW5Su3DGgW0zRq71JlXH2iLzmn/ifhotgYYgPreV878lpreMwBKDaBAJGEHGGuQGnH44JKeOspXL4yM0fzpI6CnaoTB9FeU9LPqenjoCE77FwEHiM5ZKnNfjrkKKJeuObJE0tk3Oq3rXT92xn6a835Hdr0OG/V5fBawuvKiCGeOk5dA/iGRNgnCD1YDkoJwIblTpU5Kh07HrzoW+//bCdU2IRS3KeApbOghJ7dIgW3KqPoAAAAAAAAAA==";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/cleric/axes.webp?url
var axes_default$12 = new URL("axes-DrhF9cgz.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/cleric/blades-small.webp?url
var blades_small_default$13 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/cleric/blades.webp?url
var blades_default$13 = new URL("blades-DjubzdmK.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/cleric/bubble-small.webp?url
var bubble_small_default$13 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/cleric/bubble.webp?url
var bubble_default$13 = new URL("bubble-CjTVtKmx.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/cleric/fireball-small.webp?url
var fireball_small_default$10 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/cleric/fireball.webp?url
var fireball_default$10 = new URL("fireball-UnM6Fz3u.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/cleric/lightning-small.webp?url
var lightning_small_default$14 = "data:image/webp;base64,UklGRmoFAABXRUJQVlA4IF4FAAAQGwCdASqAAIAAPkkij0SioiGVSYxgKASEsYBqnxxgt5TVz7mLQHkn8s/LB9BvR55hH2RdZTzAfsR6ov/B9Zv7FetV1PX82/ynsW/uB1xuQ17mcntwDpNWgzAbFnFN2u3pB4yPynnY9ND0YS1KNtpBEpKd9h+Jzsrxlu55azaUS0SUX7su9bdelSzSQGgUkV6BTCv4Xy3pTLDfI36m2klB+Onu6UNhzDHcduwncOGdPFN9T52pLbW/6RUVJwmUrJpYRE0uJ7BGyQKHTvyWbL2gTctmOZf/2PPhmT1C1LQ/M4AA/v2LrfDnn328Zh5mEAAEZagmgH8e8cDilf/MkspDH6+D/7rKQqby4dz/OYqJmx0dKZk2v2UjHv4/HbD7S/4Z4xfx2Zsvyh/HceMNK/tAnAhF/Wvs4r1vPe58GCHfsKMTtWt4k2tLNRH19NrCKn/wzsEZcPdrPggx0c+0Yf6S1p19DmqPV70RuY/uBP76tRU4AzMWH2dQqzT/5bRm4Adf26CYe7clnceoQSuAxMlU1OOl2pcFWyJUK/FsGk18RD8Wd4Wl8sngfcEuQ20a8yNkeC4oJ4sORIhyGze5MzCb+bEAgewOuR9SA+PvuL4JVAJG37nJ6y1vQf6EjUB6VbZhcxZhPXo/6AfH/OyuB/d5mKWKQQVbNld83q69iyZJ1wTAUoYcF07lROCsRd/45NaA8XrUUesm59MaHeOrbc4noDHgqvf+WeG+W580CKovJfpLMrqajmVMXxoUD04avDeXQK8Nko6FC+V7c8Onmunl5OydklQCktV6m7qM02j99MP3o+HAyDjwNh+SPDXbC/8wB02o0sxC0EI9W1BCT1KaK6Dy/9sQEIwglfckrPFu7YWWW8Y29rVFlqYuFaHN48VRgl4x+VLgSdgoy+aZufwrgh+Cy50p82edNVz82sfwjH3tyO1kTQHffXp+p/UgTiuc7MY04gmNFVF55UR5AiQ1lQVb3O/DNinx8kNiQH76uWEa87qgWiPiHP6ZhvYAsBeCX450XE+QUznf2M2zJhVWwzS8fk/0srRe8l7xSjI5eM3In1NTFGaeFpfY5jcE53FISTLCyhMkCsnbc3L9xxOOSUXSccG9nfsJRTfvVYRcC5Vag5B2hybwxogawN/v/XYgrfQHbWocihrfHHzRyn4J99wq8NvWltKWaJfF4wHMRqKGUO6XBFrvbfqZD0W0mK4ez6yTLt/OQfViVTqu48koW5lxl+e2qhMBA7U8ZMfymSYW6ATrUk6PeyiEiKf2PkQsDUHyCPXP78DMPbP0LkPpvsuFlfpgTX2psPHl8UY78RyDHupnpTpgNnr2aTNVC9xgrNrVGkdNA3eWPzOeGks2xinM0OuFwHr2a9c4n/LN311RaBlY+OwckYBU9cKbC6OTq8P4utICFbS4Mg4a+ZGFAsAblALq7FUnb8/WzNsT7aMuTT90PLbBpGAm02/If75Qvn/SowoY/9i3V2lAFDV28asEi33h6Bx6GZcNto+St8KOPV48XDxW9g+K2P78c369WPCEvH/HhNzNKALBwAGgr/DvxF9tnX7wLOvzYq77Rk3Z7rfMndvvKT16FAnTVYPto8BhR1fu4AZfESzuAcqEU1NGz8MZJso1BCnrf4b51TXb4u9/TX/mniTrMGUD3ZC9mg9Z3rg7fgh2EDEyzZ6FjEkP4U02NzYSJQUcHKhgb6wivoVeM4Et3UVg9/c90YA7827tn4Xq7GYfdHSd/uGrlWlOOgm18Vs+5V+5vAMcEv4qGrefn8S+t5m5Mb3FvoBcrZpTwFvkyLO8LtnSUs8NMmVTYzznII5vR3AAAAA=";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/cleric/lightning.webp?url
var lightning_default$14 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/cleric/nova-small.webp?url
var nova_small_default$12 = "data:image/webp;base64,UklGRrYIAABXRUJQVlA4IKoIAADQKACdASqAAIAAPkkgjUUioiEVCgUYKASEoA1mnvPu8mOvP3LyAdJ/VXl/c7/8b0K+pX89/8LpsPVh5gP2k/W73dPxm92XoAf2n/AdaF6AH7M+m77Lf7iel3eL2Nnm79Be1/L46Q8xv4x93fzn9h4n/VR6gXq3/R/036AOUaAF9Uf9z4UGrLEgeHpQA/RHn6fTnpF+k//R/mPgQ/lv9n/6XYq9FU1PvZuufCP82fbjMy7+txDw6L5JH5r2072FYZFeYeu6/VSWbqm96SyT3iC0GcXUARH1Q6L7E7uLUAG42E0tePH/nDLQNP/IYa8retWs5sjOQeLWJDdSPa+zO3q+JZfoUrKHoCG83y4ysNdBnD5/RwbiVhzm1pGB0cLVPN4/FaBg0bz7V1n4dfbsbxZo2Sx0fXw/6EfYS2AuhgGfeWoTYpdcx4HD1F8W3ubnQAD+/bnI6MsWgM+LlYZtNccBXyCaolINVDNn6mubR6JNxsTOooa+fuqeSx96aBWpzTSV9GHjhELgFxvPhJPZFC1dC/qrPWu+I9xYDf4x0JmhFYuvxkp1y/kxraq6xk93xcCSYxOEye4byvWFWVlEcz0I/3GHbYdSos1AB0Vb35V+aE0dx8GY5WqbkqJqH/toZvJOOJ6iSAVPhNCU7pzMkmHY+pXAt1OGaJLl3VoLuocFhsUsjSencQyRlhT777M9m+emXOb+qbmGraW/zanzcm43xZQrR72+gGCMolljxqwfKQgWj1hfOYqB1ffcLGWb5Y0NZz+n+v9qbRmht3RPbinY4GfyLyPEvZ9UjBlZqDjW7mZ9ssMHQXAX6eANfrNBk3Q2Gq01lTueMqgeX7rHvcPho5Xk0xsAStZGP7abIEfXIB9eDkiDeqpUO+kW1IRHv2x+bH9v36cQC9HrI338ytbslAQ1/b0kJBtsWCP/4WTSi0XXl9yP82mn1MQFkoY5qDOU6/9ORPnEyzvaBBKG8icsg092GLK2PI4FjWAl0GTH+nKSXlzWAhDVko+5iSp3x4T0T+e8xN69aOlF2I195PtivkpF7/KWas5oLZDJx8ybzjH32gjN6yIh75mZzM9tWDys0pRZT7udP3qfp72QYoXPdDgkFHcT5F+ZBpTn1mJpdTkz73qRrEYXQJSMgm1R0o/DhgEMNqtpI+gqezQ6qxNzx/Jme31XAV7HDN1YX38pg398PLksK2rpK3YvDwziK9a/G37XTNRvH5n6c5XvpaaqB17QQW4NjXJ5WkYTvKH41WlPZS1my8Socpo1PASZFJ2XK0ILZGDkoyzUZttOSM59HcJOU2urvJ0EbR+vB1+Ry12iFlF58Lo2PufdthTuznKoW8wp15PxGX2btGIrO/Af0hkhtb2yPIqvYqU3rFmD6TYMZf77ljb66v35xofCQYyK7VoyGFoVUkhsv41Vl1J4vTPYycq7G11SDPmjOao3R+GdhR6W6uEqczfx1L6fun/ptuPN+NA3chq3W219G0HMESC2wO3ogG9E2CU8TjBSHv8s+YcDgo9s6qH2SsulBwt46aQ/+ChTwRp71HC6iVB4woh316Jo4L8f1z8H4NTUPgIU/PL2T1bbbOGPbTh42FI0FmIoIaGJPWHsOeI4eyNWY5voU3b1qI6c2QbWENj/7NkukRC011mQ4T/Gz893cg3vkWTOxzIU+h3ceZScRmkJVM6HK+lEma4KD+/EkhtmVpUOrSayMVZsh1W3af01cnEKDjclUNDX89LXNj/7GYp7CYbyrXpEc2A8Dklahni5SSBQL6/EbjoF/rf6Bi/J1KNyctoatYnaXy31/CePXrMpZo7lVosa5CNEjAzZj9i9yqShv+Yl/ah/qvb+MXWbUTB/QDaSk7mMQDeu38/pDfN9A7Rh2PabTWWiF+bBcPCuZsQwoag7/4aXwRwedPq3PAKJiqc3fBMGhzo3w3PYChcVC7M0Fy1NqMr2dSCFUwIlOtlYwgKYWet9XAIU4efw7gqHJn+OQsboeU8goTvVFHNXpysGvVJofZBR2/Or8k7WA/Sl9ll6cz+bgq7oWn4Bws15LD+0V1ZBe2DnmlNcnPeOB1ljHtA1dK/E3hnK1AOhUhj8hpkbLOL9OL0GTldEUenMV0xNK6hWGEr19791v/06JsoIAkuGCgXUARgffKvFdWiNvcgqgsUFSPEEwnV4SY6ildCtc7m0b71u2TWEEIpxZ7D9k9n+Un5gt/7IvOwyehLxTgDy0xAx3vX3Sb2Xzd7hzrsQQzRy/5+T40ZqV8dl70CPRJZOB2Z17H9PGL788J5QJu3xXUPMH53lbKT8K49IS8A8PqSP+dd7JfOjgzn+/xWwFYHDOQl/xzezC+aDx98MYQgkLbyu6UpWDlFlMEgy3ruJzdnpNbCCihIuM2je1cKB8bxWyfowrL6K7BwS6fkUxfHXrCnLGlgrx33rUFsCLVFf2hQkcLkqLknEU6b/vCDOboo80tsgsHb+PKYKqVxBTSa7LeCO+s1evMTejX/006p+rHgF0U7YsSiNENUUUdfDb0UAtVNp5Dwj0WB3KQbdxmmZoRPBP0QG/s/6QcigH0Hw1AhRC/e/vj7/xWe4gcpw3bjJa1QLeZ9sJByvorGgHFVlVVEttOTCoq2Ru7FW0E4VWJyO6+6Y/oyCmn8hdCgMv0SgMluqKXrJXB+0uErnpF1eaPAMiz+0/Of8YLrE7N2Y6BVcv/K8x79SWeObXjb8Evjvp6d3JHt4OLXnNIZwIocTy1VSOlUMISrdDICmhvbp6l40W/+lN0KuIyJWJku4/pZIR7DXwEf2bfs5/RAb50PQTrxu2wmYt+Eu+PLzkKlhlp4pbHCYtrJU7hFwqoMPyqOtWCPD+aOsW/aHHmT+ouOr2w8NFXa5UNT4Jo1HEn4/P1anhbB/VvpX4TcJJjrV6zytq8ZQaQrAhAT+MVFBXAfQBM2l9hADXyEX1REC1spJpEAAAAAA";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/cleric/nova.webp?url
var nova_default$12 = new URL("nova-D6lBKvT9.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/dragonkid/arrows-small.webp?url
var arrows_small_default$10 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/dragonkid/arrows.webp?url
var arrows_default$10 = new URL("arrows-Dqe4E6eL.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/dragonkid/aura-small.webp?url
var aura_small_default$11 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/dragonkid/aura.webp?url
var aura_default$11 = new URL("aura-DNgNwjKO.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/dragonkid/axes-small.webp?url
var axes_small_default$11 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/dragonkid/axes.webp?url
var axes_default$11 = new URL("axes-Bp0EwVzD.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/dragonkid/blades-small.webp?url
var blades_small_default$12 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/dragonkid/blades.webp?url
var blades_default$12 = new URL("blades-DKr36Dbe.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/dragonkid/bubble-small.webp?url
var bubble_small_default$12 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/dragonkid/bubble.webp?url
var bubble_default$12 = new URL("bubble-CnZLBOA0.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/dragonkid/lightning-small.webp?url
var lightning_small_default$13 = "data:image/webp;base64,UklGRjwHAABXRUJQVlA4IDAHAAAwIgCdASqAAIAAPkkkjkUioiESjZ0wKASEoA05BgfEeZZVf7lyRRTevX9x92/aP8wD9VelJ5gPJ49R3oAfsR1iXoJftV6Z37a/CR+5P7H+0P//9aWUF8I/FH58UFPj33F+//l7yM/BDUC9b/5r8qOHtzN/peNbuRf71+YHOE0AP0H6AH/H5ffpH/x/4z4Dv1f/5ZIlKvi1aqVBNgSpfRtXNYsAb5Ka08fRHOGBJ4Rp5LHadrNF1rizqmL1Sru5eRDjGaS3yHff5gP9fKrYske1ciTjFwKGbTVBb3BfBJynftjaFGWTpWu2nrCUgNExREjVBnKhKYiskoK4uPHMoAxNKcuVe9iZPuVD+lgxs/yN06nkNXyd/ELkiEAA/v2BkP3CzWFa8Uxiy8Q6fgiD73ieLr4Zz/E2Bec5r5sReE3lwVTqpYVnv/w194t/7/LVkVO0O9PtWv4V3/PluEBemyQ+coAlRmehDkJOKoB+LAG/tGfyHeguWjBdx3/Avs6npLf2Pegt58KS5XOLtMWYV/nL3iF8YTITa/x6f+BvKXgoPzwVSJeXE330xEwDaRIjf6CbKkX5iqPBUoSB2fDXn2aS1pSE3T1HE/tnTFKwBKiIx0nZeJ1z7QrDYpPfuVAhq9qvGz5K9imxBqs5lJ5ijBxYheHPTd5wGOGNb7E9GP/O8YdVsycrXzMg1v1Db45opAPIbdn5JVCofSTtzJEiWEjfP2zPjT21FNc2O93uO7anFMTP3Nf95nkeqKgeMGcRVk93v/1AXmq79D0/Rqhav74G4XN4HMCiVLGpH7hDFZ+iUd/LZf7tmrSqiVKKjuqrd0X2hnD3gNy3YywfVPFDNJSK0J8dxQmOq3jxlT0/8jRZtvkI9AsO7Z547fxZ6A7F8/b0+D1WQWRseBvPjcD/3ijRrB+7dDkq7yz24Be60f1nsn00uiq7W1SL84uwq+pdPipLOQnv1m/xkYgjKQfQvU2/fIEXtFmmka1BtRiAW+pq4WwVK1QeVupJ5GvYrR1rwpIHPN7N3lfkUWYFgT/C7w6gRanZfs05hCMVm8q8fNLRx/4lsH0sKz1aV+y9TI91WKOch6oeMihnWjcD8AaWqLCDYpouaEGj+ziQO9zbyoBSxKn/JyWwrIXdKJV5LH2RJolPFSoIBWUdefU9UZ88IcvH791oVsvOna/u+8PV+LDWYBGcDLbz3VzIY7blXPKf2k+le2V+qZuVddx7FWQBiDqItYpIf/5j8o4M4mFbob9LN0L+dlslBT1dv3jSX+YRwABqugP0Wd0QEJ8kyKQICU/ewNXt8IboLySsQMPnfk0YA7yJSvaaJjb5u9/gtLwtbjijF0FelpjPiU2cmN9CyAqg/Ww/1el/xlmiuWZH3F5zXIZci0Tn+81s8z2jrlQCpHOQsXdy2Izn063fQ8xv2qj2nSbqZokOOu+VYPyXzf6P19alo6j5nw30L/KvLPUjRe7c9Bk05eEgWXkC2lJBI/9RMbi4uDIP1qfWs/J3MgBkxErTXr+CuW5KXmLCKEJ76ssf3RvP9NmqPgX+e/2xkQNMBXP0twtVdCoCJi7PJpWMZVtZQALCnGD+aJWaar8613SaaS/3RMGbIJvMhi0i9T4/8aPn+Ln6MRG1a0mXvKEyI2LjX1L9CUtY97oTa80xNO/wSC5l0l5NpskZacf+umn10F4vCFOhI2qU2yI6ddQ4MaTxAUYAopbkV7QULi8HVRIO31v8X3g3T8w5+zSEWyS+eLNxjX77yHz8KAXnu+gsCfX/HGv6GmGUnyxyThnYliZswNWvXKqfwy09uczp4vgaSqNABnanPGJL5JmpVQ67FXcwtaeTb5mNfFvgXzyrYR36S9h1j6tD0LhEwmQTIXiatGnZv5A45BrFBC1KQUivAuLSaud5xU5TvISf1/hy2bpapnlPF3kD+7n+Jb/4s0j46rsBAi6SydIApISod3Mtr84c1cRokXSM3JelMiJxI+Oxa+W71cUMHrF8iZYCZW9zNssy/i1tYGTo986liPonc9z1eI6uEiafol9NN1T3FkpMzf1gapFxxWtGCB3qKp2IYUBg8Hkth5q+3pNNV9MdMdP0ZBpz1vYDWDFqbc0glI4fwej0FgkMZLK1FSjedRlJa8qT1s4m30DJ2purvWE8rvW1iR8T1fMRlxX2+GeJN6WuyuQq2/lWUw8RHeD4XdxKttWRmA+7FgYF+m8xe0uN5Zb+DoCJrr/vSD8NNZ+IR0y+Bga7EN6/VPzojMdGgfGRvenRiEw/6J14jR/jPSHxkX+2+ikrR9jKQNkDdreQFYkhlmp9cWKf4l7mYMHsBz3s688I8Jk9qtl6nADYExAAFVuZLCqURTfPMeNxb40TYyueSaRm2Z1GjNxmRXlxvSHW8RA053rAtk9DVad9k/mA3M5IX8VH3n0pQk3HzR1ZlOvAkVyX1tvbfycchRaMN4AA";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/dragonkid/lightning.webp?url
var lightning_default$13 = new URL("lightning-CWHcqaAH.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/dragonkid/nova-small.webp?url
var nova_small_default$11 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/dragonkid/nova.webp?url
var nova_default$11 = new URL("nova-Dl1m2HfQ.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/fireball-small.webp?url
var fireball_small_default$9 = "data:image/webp;base64,UklGRkoJAABXRUJQVlA4ID4JAAAQKQCdASqAAIAAPkkgjkSioiGVCs0YKASEsQBpi+joWZn/dvxlxYBd+2H+p6JvWL5gn6h9NnzD/tr6uX+x9XP939QD+n/5zrKPQL/aP06vZd/uH/Z9Lu6O9xD6T/EflLu2X9p6F/xz7hfovy05cdrX/KcDCAD6t8Svcl/7zj9KAH6A9BX/s8yX0z/4vcN/WD/l8EN+zJsH0Ga+LSLFoPwlob9BuSaCkl836QkCP9TL71uilbg9a3uFZYeAIRgFfRLUKWp6mZ6JpXzteiEL2jUe0q6STbKQN+pn9MTnotPFb/QyPps4an+yoae8UEZ1Z9KK8gt2SA+NDPkJkIkXf+BcRURfLRe+6HqnjYQrev9KUFBILSv05HOIzmSJ0sQAPPw9y+KtwabF8rEfFMww2dRJvDT1W8WS+j+M4e65DkXma9pxWU6UytVxfA42AwXICwQAAP79bDv5niCD4nDHssgANwgQt7Nvc/hOK75D1MNscTiH6uYRDoa6DZ0gVGV/V9MdH+L6QVvl4j0P3uPSmmCRbnPpTtPS5Dybnhwv8F+WHErMmasnt6X8v3Ld4IxlrwGItwfEIKHeubm9Dfbx6g26wblDBmixSzito0MoLat/I0XQ/vjD3NFHyCmd2GY9bWop8WSZ4+TaT20+TH9/NWkBd4GCzLoLJlZpx1acwz/bDkzA3YPwILBypqp3Xt9a9NaIQhZPWSyO7Au573cKTELazc9xBPA6QaJg139WlCtxuMUx2jMGJ0rfIWrgZgjwh6pQXn9GXj9QJ/qbqD40zphigrELQr3zwXTO13DZPccmXG3WY/uKtQpX5Hii4UslQV5dPfbX2r9zlYR/9uwm5KYQnWrQRt8z5B+/9ZuOovwpn9dGuv4jydwGQhv0RQ8ttSnMXGreAVze+pkruNSdQJs99euW1OGPy4j9rgawT6qDDJaibrB/S7WZ0ApdZ8RxVUHshXuArKIiNkKbESKmOxhrt4F9eIuiOL0fXP9k6JtwXqWFVfb+iLwFrqBwSQdh+S1RmevBLHXOUmpq+9EYzmkwnizOHujhcOunAbAOMWMhpIePOnemgqYJXv9V3s9qkujPuD+BuEwdL2eXXxmChb9c8x/9oeYD4v8pme2yzqLDNU+5NImGEwpXemjuaykXbFvH3RiH6cFAu3qidU5NkaA5SeqrLXD9PXbvSdJjd2ahA2p035ZJ1Lg/GxP7Jp7STVn0sGJdW2TUOAoRa3cDsz+0UnSHsaeG0H+LuySVb/EydTnifrZxTDE5GbDwPTbhC6cf7eejtGhg0egOzqs/P7qHbf/km/bZzb55/5/uEWlkGkIWarvGfE5/uNjftEm2JK94HkJ1tZavfFIr8r/6QPWLrSOhh+3njSPLvIpnErEg+p2x0lCvWhVoj7w5OrxIwiRhHebCdV6+77e13dHtGRZR9Rci4QrYGwPETeJ0dR3N0SDTAredvdpNVhmR5Dq80NwfR9U6K3Y2HvMt1o3xnLTUTeRBjZl5kmROoaL6LJsGPjyibDIefDVohyYh+pjWZ8OW56JIkH2ThTPxegE8u/d1sUTgjgSHG/wizvq3PYwAWsriFysgX1TNg0GZ78ExYVk32GQ3iK6X7Kg8f1giclDkyD8lPIgeNn05QpkK+qy3RIKjeV4DITc0WAF1ZgnhL5lJ5kR78BAwrWKBiDaqXDZD2c4UJq+IZ8PZM8ZOCtP0EY7zujUjao32W8evqM8ZVubswfn/vu/w14vH101K5F94PzbLoHmiTWuRmyT92ViDD4ol0WkVpFyjPl+QkuoeWB+6x48L3mxknrQeD+mvgL/NlUQo2j6QeqYFeIEOqaRHJrWjKe9ZQU1iJns1qMl8RC5z0OyabYc7dXrSdsBZ27jbVw9SmquQq8waeQDLKMpgjQXYDiFUHirfecxynmxNfYox5+Y8PHiU/YRSnjflMXrIOuBzCxBzF34L1iQ+1+kLn7aNUX+5+38DmgaBWddg1URUiyOGdvqG9haeCLVvA5X2VckkX6bZBcrPnLme6y1JFG/8Nhxoma/gLThVbYF4KgZX52F2Lz8+uQ26ZMkyjzGjnMCJAgRDfSSPi9Uk+XhzmiVtde7MM+3iWsNfqZ3XFdH4QEEUMeqb/kAl9yQeDyyVY+gattGE2hn3vlvL0FD+nVBedlcylx3kPwX3i9KxxGrjh8uwps9FpYBdNMCWdm7DG4Wsg3cAYXKyjv22ln3xVGS07/qxBHw4osAHg/tV3E3CoTYW3B8YctCs3i5qTb5+Kcs0BUrrb3N46G+h3wKXPZTcU8LLbC1/ryFNMQIMyRetSI+tggVP6q0bf/f737dJmOXL/rmY9g0aVKSQzWsLNvv+ED7OGC7CcA2llHDka7bI0mjPh6Zzx+tUCelq00WBhMiC3I6ufEVBfgkM5BtkjxJMeevj20ruDt3ONN7RQlcxbuypO7Mz/RkrUtaNzq8V1xGAsFcOcvDraRv/7mRqYk+OJYO/DA1yTMs7ovmPROR/otfMd4nls0Q5thGkMNFt/X86K6LmymT2iUwNeyOySkkiYT1qfW7gcO3vZZbOfNMp+lhL2PURc2Mv/lfV8JpmgMEVa8PKQZ+xtpfgjtXs5eV3v8H8efuqLfc/f4wrFUdnnz2lrcYW9Mof0VfW9Ar0DYjzyqk5VIOb1PIha5OyeqFCvPtgKLeWhgmAQZoLQa1GaTihKgHfpXfQlaur+u5UJrgzSNnnyuq/wqmOWO14tSOs4p92RaCqpPSw9bMBtJvi9lpOWHlpdAtkZ6O2l7B4dVFgbwOPHIcIbFxdbn6G7Yh4Lhq8RmdnlyV6IELgVtYKxaySn/8SbAdHf05scrU3OUFsNEAEfSw0P0umhbzxcHXwgJ/dJ0vXT2+NN/+T3WVALNXX6Tz6htYWHMzlzgOxWv8TUc0nRpkOyujKV9F2vRfQCvXxrXFfyBik8VlfBRwfYfiiV0kLH4fP0MQixQR10vbEGNjKJA8+z71Svh17k6ZFR8bSv7xchzw1SQBZKZq/2oLTN8fGsfisyMCl5pA0qBpoPxdpD/EajrM1lP55FJFvnHafHogKxwWHiWtW3RzM6T8NdQYV28zOeNnOiqmhYX9FTxHz5zl1fRlUSYRb91a1N8Gr739D0ivA5TJwFyACVXMqusEcBvwE57AAAA==";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/fireball.webp?url
var fireball_default$9 = new URL("fireball-X12iQ7Vf.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/lightning-small.webp?url
var lightning_small_default$12 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/lightning.webp?url
var lightning_default$12 = new URL("lightning-CcdxB55T.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/nova-small.webp?url
var nova_small_default$10 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/nova.webp?url
var nova_default$10 = new URL("nova-2XdV5t2A.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/ranger/aura-small.webp?url
var aura_small_default$10 = "data:image/webp;base64,UklGRioMAABXRUJQVlA4IB4MAABQMQCdASqAAIAAPkkgjUSioiEVTbUEKASEtABofkBog6A/avwZzRVAeV7y5/zfu37Sf3Ge4H+kX+k/rP937DfmA/Zn1gvRP6Bv9R/rPWb+gR5cP7ifCX/Z/+v+2ntl3ff9p8G/G36s9veVbzj/wPQT+R/c78t+W3rN3s8AL8d/mP+L/Mb26XsOjPoF+u/0b/V/mf52WqP38/3XuAfq5/r+NhoAfz7+5f9v2VP7D/v/5r0B/mf+g/7f+j+AT+Zf1z/hf3796O+IZs4uKs3S2xI5pHXR38dDYBZXDbg/P//9s0qpR+lY0nfYrzkVHBXix2gD9yGqjOthV9t90SJ/Ba721it5u/mqCIftrY2VAEYct6TKdY4KCiqXSiJsOtMdotyXzgMjggcNUaGoBGYBrGKYa9UNzgcDST4rxuJtK/fdrxXPn51hGcgQgdgWFuxmbEE88rWef+PvmROsSYZt9zlBU6PLBpPt3Hw/DD9C7UZHljElR/x2YxrotAPJ1OFPSG/Ixs31gLUXk/Hpi7Zkqa10zsIAAP79yP/2JlDBI12gtN6kkaTs6nhsIHn5aQo1hgiO1cpCwM5AmPWWdyZb3JEIoneOaj6HGOYH5sdy7Z+f0xz7XqW8/NxUWuP/T/6Jbv4sILfa1ZH/flQgOOs8FvNRaffX9/576NUJ/6jtV8xp9nkwu2Rq5F0KlEMu5jkMXlkhik9XrRCeqBpidd/dMTqAVN/JOHyRH7dmKT6jslb8iV77IFYif5knSiagj0dO6ivjsBWnPl+7DAr/Yd2d1lgKcyVOCCWpaDPV/Qa9t3PQc5ufpCUG/iV/0YyzWeWWIBlzQS2+wXmDwMFcP9/NfX4P8iq3vHeqJ7bUY4rRn+0NQv8iq80f0HeIJxHSx4zL0jh1b6nTkLqTtsDvJ64H8aqnLnFffmxpv8K000o81LZfbZBJpZcdQ3rdJMRHi9qPGtigtjRigXJFJ+OBB/T8RQJ9XT5Ktl2bX03UPcYo+BneG06/83rCks7YfXLArh6yB8vPU9S5gDqXYfBtlcJBqO17EXlyuSsf8sGiVVAsnYTocBaSZWJNiSAXlrb9xgdIvaaSAnMHtih5QBCLZORAdwOSqOkFh/UBLl+Rbf2s4EsfBfhc6GcCGBCwOorW+sPsTZSFwU2K+1ZAMf4/DWH1ig+5cfBqef98QYxBKRDGgO8PFGmGDShrrmW9RiKZ6QU4DosiKTPQCJ8QuuyxAvm7XU6uxBL8rZrhPVEEDkls92PsD+edtKmJg4gCI/z+XHw5Vusg9oowXXxyra3XzRPDJMGUvd+bkbWdIk53m4D4tIACqPC2eJmtMXQzKxNzfjw7x3W0JpVuL7PpxzGy9scrL6pCU4VnNz5nie4jBSGHha+96xC6jjnNtTogrMW6U9gdyshMbvX2tMV4E2L78140bFxHWr+SdysNWHwRfmJwFSNFCc1xjHWnx68T2Hz4pvoATakJjv3UvbD5aaVXYvU7O01NGpRZqifphMiPdbE94W+ce+k3Dazmif3pWgIgXj3sh2kmXaHR9+LTeZkjF+VUy3UfgfhxrstEgfWTneUSISC0kQXmiEe+l4a1PaZ1d0BpHzQn5BrOL8JusaDy0TGSXYnxtDJpQCOmFZVpeI5T1XvukVfVsSQGHRxo6mMuMh5IFTLwufDx3JJ143iRg8cvad1TmEzV/f3YkJt8LyHH8+L4IBx5/R9mivfRaJclFZ+ivfY39Ikoo1XDabITvCgV+0F9ErB7byIqP/Tuq6GriuXjTI5uLMq3x+jwKvFZHVDl1U8bRYeTGoJwgVgZ1dzNjzjFQJSuY9MkUFD6y4ntTsyG0yi2FwWYOgFolW9j+NpXzwFatVGbChOU3E+6MbEeGApuK5/ZHbg50TvbTNWgTS0A0gBo1sG4U2+GzlwNS98kZqsZzDtdgew1SUJQJeBYWWRBx+XVP3J2pTH0gQvqQm5mOC08Zt1Wp+ydU4CZnhYXHXw8o42ugC4EmdPpsH6+oQLIX8ZrP3seM/EX+CLXtmZOJdLnnTwu/osrY0uKFWPMdBPHhLB2hvI2L8XRtpLntByfc1euV4P/rq/eaC+T6BG/6+DrBBLMJ1cY8n2Pzfor5unQLefxAzBVNgPKvDEtdmLizJF5QMBmLPVpvdAbeLU7UmVLHZoJ2VEY1+ZUvHjCFJ7YgU1c1eHsepn10Z1JdZjY3cMoZQFYY/JsdGps+NKJtMMmmZIx6pF6ZH9uirmX20JIGMeT2Wv47Rpm5PFwCuNPFy/f7r2qlPniH7bscahtGpudLUqYLuvdEtB0Le6cUYtoj1r/kJul3b9lAC9589Du2YZ3KIFf85nkWaK+V+BBdHGQf4MqGKDjhRZRjD5pU6eIDbFhxF0RfLBTuF/gl9n7+GrgRvg5JBTD/0goTydaWM1k+i3PIqqLHCcPkO9Jg53jLuDSAORlVk+fSE09fzgYdRzEgrDRqJyZ0kf2YyngI17ECpT864Pq8kCh8tI9C0ORUhv+O8knDRg4568ysC36bHHM2JUnnbXsDGXbEQsMe1sdDaIB9+Rcur33OthE5R++kl3koZOTfZE6dgCF6155brerJwqpP346F3mG0wwQvGPDVordM8X2sCCrTs20xpKduz0QNsjyd4dk51YraIgJriLlTbh7RBm/TNKSokgHt0bb0e6BLqLmgufnF3fssiwn0farJgsRAr0W+T7gNfiRPcZgwGWdJFEh/caL5QMOtTJU2mnZIAJKoA1wC2soWhzGkQsV/oiaecLUY3Akd00ZNXuFpfn4XN0J/vZpwIs0p6eJ1p93SMGIkob1FeQ6X3EqOaI0ZU5DgP3Ktdb3Kgnlia+RkuYj71hPkw4irH6NXF67oPDF7/ATNycJRUdRStChLXDsUSZIwx73/PaKjKGQoOraNCjILE+Gx4z7GUofF0WHiVoKk4w8CPWaplXFhF+Op4TwG9filkyeLpffv9mAkuQmDQ6Jj0XwO68wTpf8oeMOgOPn/S3ejKye5lmLfRMf2iJRdKX5nDGNt/u9bYEc07wzhCnlqetkGq/um7yvreuP/wWJ8XkDfA5azjbbUtNVN7TR+YijB/7GbtiAt6KvrrLFtUKgpjpU4VbJEjW3pfc3K3pg+JPOUQvu584KsI+zU62tCFY+b3Iw8ncdPct0soFylgh9AuITfk5R5wSD7ptSS86RugLffwL74pnUHmGT0FjGKBqbE28gZzYBqqWaq7saMZ1bN/FySpYLTGG/phVnpzkP/wOhRfP+EDrEG5A8WseeGl3kx7qs/Std8YWTLXYEnd/LmYD5m+0YAiX68fkkfQQRxdWq5aE0nPmFMzz0xMqAWwsph6hwrS5Oo/bWKhM/gwHhQLy8i/5l+ctysrO8UAePqO+jwpB6OWKbKFJ6eryKdXEvj7nVGP4BqvUAnK6moUO4Q0Y5pn2GfgCF1cD7eVlvT5TIhnQ8mabxZMGeCZn/EvBJy+U8ta3LVHlv4zp5T/mlThDOXoU85vU2tfv+5O1mGdnt2O97JZNfDQZbei6lGg5Hmd6T08152cNBkaUrjxW9tRSlXozuJVrjHr0nqsvE9TC29u4Qar1vGF4DpMnA15exB/Aa6Yo41gxn1YPAk2t51ZQr9mHjEFFleAFuTcwW7iYOxB/1e7R05xbXoDKPYXvcC5lDNjKRSPxvKug9D0HyaHyJT2dWaIdw0xUazz//RQtXaNsDD9g84RczGm5PLoKn/EH/jTc29SZDVY4u5YqZtsLg8N76Go9Lv+hJsJF0MZO9m6xgS5RLpif9cpyU/pwHxJQkPQ9HbdvyfRHauG4HN6DK8sqb84HRcZ6qBL3DswwC0WW2MzCBwqxsLoD63+q0rjicAVVmLhoBBP8nqlU186IMkpmVDdOiJn+Tfg7br0RktW4sDyPF39uOn+KUrLmVc6NPRx4u3U4o1GRTNPMh2Got4z0yL1sfpDP/apGMXzFu7DcgdLupHyFy70QS2x+K4cptQxCjMdJibwPqZnBK8yC3YDCP9M1IzZ6qE7RoBj97gPsFTfKj2YTpKgvvB+MwL6GSXXeTUWt1GATjYRoNoYVzdiiEJnLqowIPhN0Q0kocmBkFda7CAorYjOkwOO1epPmPOItf0wsG+/DqAwfSQV5+ijT2AAA=";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/ranger/aura.webp?url
var aura_default$10 = new URL("aura-B4LqABFv.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/ranger/axes-small.webp?url
var axes_small_default$10 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/ranger/axes.webp?url
var axes_default$10 = new URL("axes-CP1XCmlS.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/ranger/blades-small.webp?url
var blades_small_default$11 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/ranger/blades.webp?url
var blades_default$11 = new URL("blades-CM9Vj28z.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/ranger/bubble-small.webp?url
var bubble_small_default$11 = "data:image/webp;base64,UklGRvYJAABXRUJQVlA4IOoJAABQKwCdASqAAIAAPkkgjESioiEVys2QKASEsQBqulXAo+483ywf57yLdT8Z7uFzm/6P1O/pL2Bf1e6YP7Vepj9rfWC9GH9w9QD/Vf1XrXPQA6WX+1/9j0pOv/zc/714T+P72/m25c7SP5X98vyfDrtX/5Df/QBfXPvo9X27A49gxboL+of2U+A79Zutj6SqEyG5pQTIjy0vJ5Ie4umiJuJU66KjT16eqW4GPjwurE1SUpNd5MXUIVr1XTBEzxjumnql4PpiXeuTkN+vDBPMa3409Rv4Unym0UPaPazakwQdoSJMqIkCkRvkXOnKDlD+V7d/L6IskpTNYv2O7lGdaZVaYYQCw31MwX6uOCW98i0uaWrEFKTjZpnXR5zW66Sn/B/eD/VmnnEp8ADKF0nQdrtK0z2+3iImzBhmoOoxuR7Yf1+26ee/dr318pqIKIbNtJeh2llKkZLWkNlx/mmZXG07w5gAAP7+D8/+jD3EGdKIj4Lp1OFAAF/9e/V1wf/wym7nDedkNXSdEjuFb9lHRmK+j+6q89+kiG7MiGT/X/J/YadJyutKDvwQLnBfqVX6c02bmu9KZVenX54uTA2iVmeu7+lKJz9X5jO+apQc/0QTo5z/XkkKZwtxJfGa+/HyVLW/5HpbrwEKlqcyRps83dkK1HKEn35wd1TlVeGQFinH4plNMtvkmhjtmbW6ISDOxLOXQnj87J6Gb05A/91ec9it8NHfMDKWOZ1W8YvgWgph7po4hrDPLN4iSKk1D7hMnYwVoJmRIws70Ylc2Hz65FyztkuIYd7uJYhIgI7zsaQOQYvmNQPzycrFzvMXmE4vrR2Zi8bo1OVHchfwU9D3j5/vrK19DV+Admp3sxmDfhVB+Ow6KrmJTiqp3u8TcofReTH4M58xI/5lGg0IN0h7H3OgDeGd1MYkhA2i29TCWNHZRsUcbTQJpNBLH5LCSR01dwyG8hRPRdyEoVK2BCruqP+ThJWFQOyea5iH9bl5vhKRJBBsRGB8N+lXIT35/CySs+230RxBgGfN5kTR+KG36BCo72mT72KsGcqYlDKOXmWminkD951XT+f8ZW8Za3/ZF9Lyte6I1HOsavMRK14BVA8Z+/ETxlhHs/MW9ZtZ9EeCnJpGNXmaPr1z3qTqKiigEjtyo3cX7AcrO6V4liN/EZLNJsuhrprA0rQnvrV17O5Yd27BBoyvXaJordlTeg7leoWnuk8qEnxyMk8PlTYiwkzCHx2BQ/ilsiVZuYdKy9FSBQBzFxOXJFl4Ju/0jsbDgmlYLwNFMN4WigTlmJQCNt56xknuewXddbl7QuPclO4kAS2ByS4p7AoPtTW8AwOF4Sg7618MB+18doUUXUXmFT0Y4uft+cz6bpmwbSlwYADChuAWwVZV0n+qiRa6/pt0uIR8gdslSV2wrM22n4HKEEyOezeedW1dfY+Sn2hP/H3pdDdufmT6PPMGl1DVrDW2Eib/XKV39UjnQFH96buxHDkwVsvc95oYc6D43++q58JHcMR6dm+sZnAPlUbkmf+jGE2zyYmgfGBxTJ9NVCsQMVzOvqouHW1LlrcRKBEkro2u4dkkUqDbq7L5PZQHTKbJ1e14cNp/uCnO5uaWEd3297dqwblzCPgKei4LwygeXEGSbGEPhEJw5MixnsqGua1Xn2e6bw24qViMwcop2nKkQnEgDF4qKcqB0MixLvabgKoQcDt2LgcMtmgxQFf+to+l4iUt2G31AfmU1Mk2ehvLaJNHpvu04k6gQYPsY5e2EjW4kWzvUEr6wlPaKgsGWh/dixDcc6mCsjI5Lo3UVHS4qkaCeVgDB+p4tZLxGS62HLYzJs8Ybj8lJAdaiJ/p7CRfBEcM4ZGh7/fthjpn1+lI9eSzL+tfliZU5mgwz/eL3xsJE5PGAQPTknhLPDUBijgKAw/S2JZqdzsvq6D6plTy0fgCws489367Z7Wc0xNeHg1kFPv49MkRAZuZvUxyvkIN5UhMj08XD1JovqJDSTX413KeXKY+duE9ECj2PI6085XNR8zFVQX375TzrccmD86Y9TLCjm5sugZqs3lOkhogK7nQY4aTbcP2Ry6QAqxzc+8Dkpk7ACL6E1kBGpqID9zMJWOs8DxsPUMvLsaTAxjHrIo9Z6FugNJDCbLiDfktckJAFhItNqB4g8DdXLllFkoSqE6yUjewOSniTqK3YaB1dBVObtGAmoSL9R3sbN/9quZwNgjMLZoq8fy6QgyDmcW5ZbrHEGjxCCPwuf4qEk55nbAUld1h/HRbZio//UHex+5GyRLZa3QHF8OgOmce/Vypsd4OM9qP6qf/dN5pxCFVKLswBeqmpfMe/qg3X165PCgqOm29itNpKGFvsovaqgg7eFhK8bZw1XMg1cHzAqi1jephAmd2ywQI+f8RvmNyMXeNtVeodLievEVsHuMP1eJJCKkMiEr+Uc5RB1f+s+G4qBRMM0orcnUfI/Hd+/e8Lhw9fO9VmF9EeJLRuJBd04dj8VFuyJdv/B+rBzEMt0aPElBmIEqjZrDkP8QeSJox/GlaG4LJSS+UemG5xaY4RWifcRdSa421680NGtuys06+qraA/9DNDoFS6okzGSFKNvfuDt4cbSBsUwQTnXKI95AAJGUtZ5HgiWy7+GXkrNDe+u1HIGwmr5JH2G6iroEdyg+bxoZVtu8giIR7eX4SHf4X7V+YZf6SpQgmyNW7CBTdRxzTGXGoWfFy3eUepzmCu+07rmy6DX1W7YeuL3+V//lNvQfQ+5n52KTUPKa4UCl4nMB01LZQYfVskCpD68fCSxrrTvXJ/jd3enhn7tU+NHuZ9TDfFsfuQcIZ5//1nYJfWMBudTxVFwurkeFx91YE9TQ/8m3+ZwxU9YSai502dk/r9oCDfHAe/ootFOntTH1Nx04JL04eyqZxpoF/a/vwKPIB0pbkLHDdum0CWrOoGoAIddnuft3AI5IcVi4vcIm9e+DL07762MTE9/GGVWdELeuKpYfxRrQ8SohbcVNaRPTlRpLwp07/fUWry/jla5lIap+0i+LPmPaEgDDa5VLdRtXHmOcQbGgqDfgvym7maevFt3eugpBtyLCIsVVrZb73XyI97B8mze0sTIn1iw89FaFz6UNtbywkqUcu7CiDYgcO4xB/pgX5GqX+OL49X+Qn33qtIxdg+zh8PezPCTFcII4zHxcOzaWFNPjNPfAJG2QWVf8tV5IYcMwGPrHsSUBkzICZTog00A7FLNVJodH3jggqffbqlG5TFwGw7Jv+FhIMRqqJIG49r2O7UyFq23ZuH4B4fvdLRHYZdUQI3RinjEfr0C6P8MR9yYVV4uoP6QqaM6h6v4xlZmbGeaLGQMgp/7IkUhB7zIW6ioR0ReVQDtFGp9Cn7AALAAAJyAA=";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/ranger/bubble.webp?url
var bubble_default$11 = new URL("bubble-DWCHJRJU.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/ranger/fireball-small.webp?url
var fireball_small_default$8 = "data:image/webp;base64,UklGRhoIAABXRUJQVlA4IA4IAAAQJQCdASqAAIAAPkkijkUioiETjATgKASEoA1LxgUONLvyfCGnO7cJ1HigdNTzI9Dn0AP2V60n0L/Lk9lz9y/SR1WTd5kM9Unz36Xyv7++AF6o/wf5W/ljyVlevQC9XPpP+Z/qv47ejbqO92fNZ/2/GmUA/5d/aP+N7KX9J+y/nc/Lv71/1fcD/j/9R/4/99/eTvXftv7Ln7WlW2cbiQ+uQ0kZUJzrxPdoco7wCrP/nmJKX0Kuh7dpLooX7pqUusPkV7xyP8aPqjrRPUui9aysnmor7VjCa2Sc4s5tmThlQENWxzrJ3/U+c+r6QhhzVVzq7chCTYUYcL2e5S79XlfMI+R7em7gorWXP6Rs+5iQ4YrqlspDe84P0saP+kntkFfqY2xMr3SGEUfaPBrqDFYtDAD+/Tqq7XdJUgpF0VTGU49AtqRkCSv0Hj/3qNxrfVv5siJcOpE4wTqZIKmofL9+tVTm1Dt4X0RiYny2eayWZL1o7CZthGzc1OdOfuHN1XN6nn8kzrj8cx3AZZvUOnkJVUBTZSfziD/X7/7NdsGsbhxxVDFx9jBBpXNT/eYNGWoL+ZZQcXW1lmnnx92XBdjXClseFL6Qp7yo+N/SU9fRvOc76HV5ILqkYj2ne3PmU9KfRzp+twpPxnbeT5uKyT+G2uBk6ouzVh99n8N46LR7//j+mm2DVKPkmwgr5NlU8ic5MKaYP1z4GkEFmCXLjgKqo2Yus/9Z7JNZJ6pAy8JLlH8aYOs01nJqrVbHmarHQVuJYI5RBX08Y3kv6SsgLNy+CXblX+vpCMMve82pA95JhlTXyf0xpfixRfR/ssDdWLT10HvS8+hdhswiY1h+1hjw8OxXmOIs69AlZdI3x9PsrLtP2yCxl0reU6avsvQG3Szeao45LPIZWKckKp+iJDvPuBHHPnzQfTjg14OcE86Bx/KwJFrDrQ1yQn6tQ7lXxo8Ka1+KLe6mkD94Hvb2i30oaf89uTyNeZvdQE9fUfrc/OTduL/mgkl8PGgT9tLT8C00gbjrQtfgWwjTQiVVEBZwNgBxVfNBkhAgfzLj7WlxCzZsP1lM+JSNNC9lgyCLkQCK9O9lGpZNlY6j8Yk7Y/0Zw6v5FHaXBlYC9/C9RfcIMrlUDRjt3G7KPWZXZoMkd/LLkhNtGa+XEMJvDfZBHdFIxIndJuY+ZWCw8ki/AfoIhNtSV8D/HKZxFUCyOmHxp7XHDErz/4i8M4kHfZjeE/cSn82RFsLwSV23pfaTjMF7ZXGLGWcMN5fLGHc+d8i9pfpNr1+1kh/DMrhTJ+443NGHVtOuLnwUuZDA9MiOD+jf9JmwWleoNHUMjgdMM51fWR7GKzv5q1NwxjFR//MKsFpc7E/dttmJgCsWnY9TPwckYlrthcMhHYLvJ5SJ8JCSbx9JZW8QR8oxDlCAav+7nIFffDr4HamxcSICVhg8jBHpqd48JxfAfzPqYa5bdMBhF+MRk857bI70HGyqxV1+Z2NuzgcgP2sMlr8oF89EDTsHvAP01J3NnkoJkwyP4HC9zJiDiFY8PiGFon+6M3mHcZBNke+Bf/5+89Sib5Vn7eyyx3sBo/9A8Kc+eDtkh8IRooLLRl/2lMazu16gRRhyJVKoNDrBAPaOifpQIbvw31W8ZPEmndehY5/pcCRqcwF+TiPjtqorcd2uSs3yqJsf+Ss0LiSS43iWTTtOt9wHFGwchctNRRyEbBMcM4EQVtNelV+0jAZJrYWL4a84V328XWZtuJLx4ktwiioz3cZX5jUtNzW+PEo8KiCQdZlgFqaf05VKKo1PCMGl/55maSue0Npb1yVRGc7kB7+9yDt1pKlOKUf/Nvj5Zf9Sk2BGXrZX3uyCEs0SlC3VhuW/8Cy9cO1uTa8957lM3xb/3BKdAGBy3AUXHolrBemtrkhKMhdm4plN0XQZKVd9K5oD+gqxd3jh0ykLuQFYLTpex/OY4+qWo6pA6Nezr41Lg3H08jVZ/WyLgdm1PR4pu0QeWCzg4rt+OCYFay5js8t7OhaDIOjddoqzAxd9Lbyd99947B+VamR6w+RSNsiMJDzvNnYRmDsJi6TVA+xTqbZksXioFC6s2fPyuKZRp7dfzYXZWl1gHnV/sXPJl0ne/GUmc1iV4p6KbnkHF8nNXD69P/zGGLD286pZjFIt868bYBmHx228xhYmpyXvvrtimhLHGZdDXGtba+6FwidGxWTmrSVB04rmQ+Tk+npDk47V5FTou1O1DZeoz/StwzqN9MzIqQeWaXDECAs19MqWeZU0iAzrIplnzQd51WpRJjC9iCfVao5MnQu4LXj6D/9LpgvtBwMgaK7Kn016reofz5R/+eWugK6nWmatENas97J+gxuxjdT/kdsqfkLMO7pEiln//KX5y8kSllbyIlct14gPpdb2INGsS0T63Gar28JR5y1doPn2vK/yDl2XYpdXYlM8a0OcIMpF62Q022s9jpaQbIG9Yfyvd/orl9+G6sAvjKDC2d5lvjkjuAeMEyDUtxODaAy71o9OiMXi/hCxlRrcGHOIOtz/BPTlQ2fzLcIozl99+K3pzH/XW2V7HTZ4A2HbM6b/Y3wqYPpcFLsrlWVcwCLZlPbBw7NwxaCseEOxF3IKQvXdAuTUVLQv0d3xDhPzvGZQ2pThYDGb8wcoM6UFW9EAGkkruzIUhDXQrWI4+3BBLarN3+xe1rWI527NQU/8p0zCVoTWNylwxVkySHXHsBcsjmHt7JOkwZiFrH9HMBoUgAAA";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/ranger/fireball.webp?url
var fireball_default$8 = new URL("fireball-PmyCigdP.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/ranger/lightning-small.webp?url
var lightning_small_default$11 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/ranger/lightning.webp?url
var lightning_default$11 = new URL("lightning-C_wz-H5O.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/ranger/nova-small.webp?url
var nova_small_default$9 = "data:image/webp;base64,UklGRqoMAABXRUJQVlA4IJ4MAABQNQCdASqAAIAAPkkejEQioaEWiT40KASEsQBmKGQIL+n84Gyv4v+wcIsaqwz6lP0vvQvMn+3Pqw+nb/Eeof/YOp89Dny6vZd/d/0s9VX6u9uH908P/Kz6m9svVPrvtR35P9xfyvmB3r/GT+19QL8f/nH+E/Mn+v8RmAD8k/r/+y8OX+w9C/EA/WD/L8ejQE/QPqw/4v/p8vX0//3f8l/ivkH/ln9V/3/9+/eb4s/aH6L/7YJ9THVQ2hEZbpwhetHAIo9RgI2njnPYPezjqmNFKtH4U5sw3+a6YjncyW4dEm033yvswVCmxpIOMa+C2AtgtP24a0S28DwG22PXCGxuV43+VCIPb2fusW+uWYBECfZfjOMvGpy0X4ZdCt8fyWFE5gRA7aBrXg6INJ6L1jvKkhdLB4nLZDMqX9a2zC88rf0i6uWJcKSgSiK1TVzbmCuwBJeKR5tv8CqC3ZhRwHsXq6/Go/KWLIXOSTw2kcnFvYKn7mEHVSeUF5tiIRtVpTbbF8NL1pqcW/h0DRIE4njNCeVZL1vPsQdmKTq2Trt9okfVLAqNq+2kUoxpoSxvWADbjgAA/v4lAvo6hqOuPq8GSkdMLW2sjUrnostOvSCVZfeihoTigFRYIXm/40Ilq9Ke//HRTMpf2Qzldi0RoptnRVbB+AmYA5gqx1btOzf6w41Y/xVyOgrhE6iBe0OgKvQJAJ9/kDU6AKpCDRfqbGsSgC80WOYzWp8qq4PVTDV61UnlxvL9/mZJsdf50bc8Z+afN76q4ewDp8HOOnb0W5KVnME2Va8OWeZbxoLI1k/Xr1S24z4VMjs7JjtHsQvIhaQsVQ8Q/MmAx9tQtu9LpRSMI+WJuOsQywr7CswL7QfcPxPlPj1L6KScYDIi6+xh5RfIXj5O5axKvxZVEO6L1Kx5gqYexYBc8ru1GiNG1mPit6jA5FUI0e0EwESaUOrB0ld0Ua+kVb69oZm3GUn3QBw+tfua3H8Jo26g+bu7QnAstZokosW/IMXV6eOe0yBZhN2i0mACQI8gymJn8Xsjc8lU+rfkQIgo0xs2es66FOkYt/8sPUcBsytykZZTc+Th7bDo20hQF2Zv5Wkbb63vLPH/zYQPuG0DtNBYa5SY4LMutYY1Vz/IzMhPdVbol5TvCZcI/3Q5n6ZNnt28KbuzQk4ZbeTl/1AZx4dBcneCLKdBeTflBNn+w38ePNKqFB9Jbjcwntvf7hu+8L8xmKefG//zBdBcedDengvIF55Cn/vMjYgiIMV6rPoEKkYdc9DvqVIT1jsIGw8pwmN9mcbikaSoxeNTXyKfPpkb+2rAmTYJ4VGz/HsIwFRoavlW9h87aC7ufaXn2CcW9QFCAHQd1/vNENyessibTqBbnFbYD+kOVAzv/5DrBDl2wloMX/hbD9vSReAvxxGUyT/vh309up+bDlZ7/9NbUeSiNqpGf6VS7zXiYYzNQIxXlaqUo2FbRkmwPY5b3wSigrwhLXBvQ5t3Zfh5Eoyr/zv3GL9m1oeSZV4UiD7rCg7uONpa1/86z3ZuXDr3Tt2wSdcSgWw0LKtz+wG46WbA0hZvuorCPzSp9nZOl7cwPOHbVxGCy6yZX+rtZts1/t6AIlc2F7W/B5KQl2TdoITbinivsKssGNExH3SQt+Lp23Zxj9LYuHYF6QFFtj1vQY3kmhDUkuzeJH5RIwTQo1A2ro+9guZHwZPpfAFe1y/cMz+HwnAckUnjNlU9UJSP/vB/fngY3cKvAqHT1fTKaGQXcH4GgqY1WCdGdMa3Seku2Lt1hHB4NnDDuFByb4KuGSkBIXcqD5EQjYNdPcx30IEBRLBaas0Mio2Ms2oadFiG/CykBfNXUJUo1Ai4Jtbw9xf0mFWZzwjHD3lydpHN/ixIl0CTlX99p2qU0YCuZBA64X86zvKih4KEAjyHZCLaTy8K0ei+zV3w9tK31Yrot7QQucssLFJ5hF5h5brwszSwjvcZlcNYALHI/sQ0rZruBkd+x0pph7B4d8kZlfWJDBir3WU9eGkuGcGvIQGGuxUQdM4Z9l9eanEZj80JhjK4Uz7rE+WpLvw52sycaEq6j5YZEygpT1QxpDkvwzQs4oddEn1Tz/3VW6eYNM7wAircPzwQNi7cflzve34KyBZ+8U+7xt925Q5MeKWKYLPxhvLe+8OwEKZtHOaZH46w29NFd1pD5BRdXaR6BAfwL0/MTXA+wsq2oYV03dJ6Z9irOjiTe4mfG/HQfOsxDbKl/D6bDdGtjiA/en+NLjQfvh3sP8Cm5LCr2GwlDxsr84pfB7Z2+3mVA8qtq9//d8tjJhEerfjC5g2SXlTc1peL3IABSsLDoxxevAgb/5wzAaW6TgvYSg/gIXqCMcUnjWd9OnNfNxXZAhoodPycm9FDR3e+v4n/LbdZ0UBMAn4xpTDuPLKMnv7eIaG+aSFvN/6rJ0/VQN3dOS1UCTpi2eO00chgHWxxdRB0iWrvvUXPADNzAsRyTc/CulUllT1tb3SwRPxWvxyh3/YmJV+dBKHVdlw2evMDTDLHoU3lwDbQDRdJbgQ1eDOcn7e8+3fKFo+naeZlPQjDpvUv/tTWm2EmDM99dOIEOYulwB24h7ksNDqDFoJkUgfFidGu5Da6QCCge8ZxjuFgh4T2fzFfpuqEk2vqZSxjUVJzBgUpOQNeH79DYEl0UgeQ/mRG2zHEiy53Wx3oLm8ddaLHf1CJKJrxiZfSDD8PKVX+vVXzUMpZbChF/J1ivzBMtAbUDdYY+golR/35FNT3+c1qU+alQQ4X/bANqKy9CFfMb8eWwrVVufzrOkqvSwGmQOuslZuIALhPqxOh2PJzFrrmzX/n4IgBnZx1ZrsUWur/AYHfziXQSHlf0F94CRbIn+KsxC814eTg+02dChiip0O/zlLbf0316ckg7TI7tU/1A9c6BsaGzR4jEGwOtY9jkt/nL1AQ5btqE6GL2FEr7nIYhToGX+PmgJZG6Qm+nnir/cppd2wW22A69YHH+IyK6CHCf5tXhZuVJ5E5+uVO0nvjrKOSWeiPxt0AyHe3Q8YUajLeH8+QB6358zN5Q6S8oY38kZT8ptRtj8UG8PdRpAeL2MGJt0NINrCT9iobGeCKn62ix6sdsedIs6hfJwa/HxLh7Or7Ym1wKa8xYHKBNJh9d6h4h+03eiYuGm3RbJIZngrF1TktG0KZPt2PrSuA4UhU2bckMLLnPwjTUzOhPXU6TiQpv//FgIGRGFPi6IUhmWG4pL5RP7saCnB5hJ20Td9LQFNHVitK/r5GrwgdxhsXvLYTBLPXqzsp7QcPAHND4W48478LCGuX5SXMHWUlpw+xRhXtnKSE3Ek091va2G19dIjM7cC/HG8WQo4PywE5tY1X9KHHFeaXtUkOr/CQuwetya5evYYQ5hvfFlqktpaciqsr/To6MTUoGf+kHX+ioyecI6R75SwwyfxcaETPyT1DVsLfrW6g4slcX+ePmZwZ8lcGimZaGxxcD/yEYi/JWhfr/vwszabI2yOoNsbKIVHzOmm438dM3R3v+a0Pttxya39SDpaJ356szGC+3FPLSL8SeZvpKQx66NKdi0gf3PkkyJCPcO5xrYGB6fD3BXtKq3LKcFEpWQ6TAi/xfBYjLAxcM9u0/CuqXp++M6BErvfsjpgD/KGN/rxSeNXP80n66v0NYnwnwRQTRn05g7Qt/NgTwicUCO5o09hJuoJH/r/48btnTOUpakx150c1wfrwex+SOERhPzdKxI3RdWlw11LRah+DuJuHoYgeC3M2FeNKWcuU0SduPeH0vQq/LWlff1p038fR1pz7l9aXs2dUclosk1urrm5xcNf0zXM4IaOAOGIKaPAynaRMmmP0p4qMAd65D2a7pYiNoP57dTzH4QUL5AS0OWqN4F9q59JgJorPmhUlFQwA610cBYC/fq9WJEx4ov1ds+vHd9HTnsh+91Tv3ndzjDT3v0bgAT7ucxHMfKjfZSSHGWbYmHmmQsgLPuLJ3G4cMqI94RG8rkuuHcVzdYnHQXEOMQ3vztHYk0mbNvnKOkUIw44K+6NaKch18YP51/wtxulVd11LXNXl+/FtRxsq/AZt+JyIHkPn6hhnRm6q9yvqVkQsDqTJDB6MlIEZhCBQ9HvvT/tf+ZUfJJgj+SYxBlx+we/2I451qrbTAoUp8VO0/WLvzstraFrjLMPAV0z8yqzwNZpNyxWokFAsaD97Cm5VONms1NvaPScs8lRhVPuBQO6W3JEyCSaAAm2eO0oTZaTuHI0tR69gCJuX8CdsXmQ9xyiFtoCONtYJoUDrZUHRBKlWQ2ZUHqKE1AAAAA==";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/ranger/nova.webp?url
var nova_default$9 = new URL("nova-BC9o36QB.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/rogue/arrows-small.webp?url
var arrows_small_default$9 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/rogue/arrows.webp?url
var arrows_default$9 = new URL("arrows-GEQ6Rxtj.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/rogue/aura-small.webp?url
var aura_small_default$9 = "data:image/webp;base64,UklGRlwJAABXRUJQVlA4IFAJAACQJwCdASqAAIAAPkkijkSioiEUyo0oKASEswBoQi2oa6F/dvIB4uc5eVxzR/1ekh5gH6w9JHzD+dv/dvVh+yXsAfyL/T///sPPQH/cf01fZa/s3++/df2ubon4a+ZH2DAH8xf5F97/0X5bcmO2D/nuBhAB9Yf9lpJv+m5Icw3oV+lfYJ/WP/oFxZhjzgXgJzi2SITEA4OJQVBjIoWPxbPI92Bskwu73LBCa6DMnZk9Qk3OlK5pqBS8wgYwi1og5CSNK1GgJQV4aFsSwnrplQimWLIvf1PvT0ubTcrECAHcxFQ7BJGt41fUJViMovHBFIywv99sJMBuLx3wgX5OnxjchRQh3R7Sl4JjBWygliQalQUhFUGmKlSJ56SYVxqNjZ0eP/U5daBB/QDFwpmklhzUEE4DMok9lDj003i6nR0Oqf1zXNi8AP79cav5GqTB/bSYlDzF9Q3ACEhGqqN8UgUayo9dDtqyZ/xZ7e8jHgQF3ibU1RO1DfYAQ1cS21LHLOTwr8cLph4hOlUOLgr/4bSlTJOcx+vQZrqpx0fvzFd5waB/yIEt3+//6HfA4JulyHQaz6QFrMogi5v3pdWKFSSyFZV36UhDfM3//frsrf6vzC7X7Qjt0+DL7XH/IDxD/f8PRYfBYvvo6kqQyL7KykTDJ+ZdgsTV9fkIQNbFStnVy07vy/3qyxicMNmqDwSMppO5wABecoVBZvInncvv1fs59Gc+c5y6wf/p4BI2Arxm9E6/YhJpgrcHF+ofInl+RlZBYUCbnwRb8moMW91nWiEJwLc9Dn2GX2+GkVVAxj0yliyXV/xh+sHXxfyYckrExCcdK5IxXjN9te5sK8yQZEW0I5VJ3rv1FjX87dMk7MJ/lkeMiGl2lD/2ZZhB9YjUnLzBy/EG+VeLAXWPvEvwW85cBsm1CH3pw0CXWw9wsMZ2R1M8e+JOw7+3YP73Fk/PkAfxKvgUTOrtKoDp8+fi5veENKsRLi0VkEAPRXydztVH6fGSApHuuhey4LMIxWkvhGoB/goslnp19nTD7jWGitdd6XZ7zvW0o/gNSy/9AOQwdbRH/8uaQ8HXxse0opaGMY3SqaXlH//N0k1R0PYVRBfg7bgmKvn/p6Wv3+xkFWNfjxYPfxqkTDJebDNAt2CWGGSHycG/xTW2h5zKrtCEwfgTSqh+tk6/8KpYGV/Keol3y6R2bPvyauKS2FAlbk92LOwMiqkk6vRsVlBEtlqT5aT/dpGdMQ8pR3gx6GAtLf6yl4Gnaz9KVatvK0ghSjwiWXGl+iH1heEJhWaIaiTi9xQaTD/xhlv+X/SCPjU37e2Kzqqy05yL6oFYs6BX/+9DueK3USfKjvMqQp+Fg2fEqFW4KC6pRqcSukdhtDfGGeA7qw9tuxIoR7Lc6puAz8jR4aOBf8YuNv/YDWaTJhWyaRCqB1H74Fvu4esVJ6kTx43i+Ulgrg4mKGt5PRlU1+KNIpWU/2dntBfx2E9AQ+Dxl9dp14beZlkJy/2BVVtmY98Mj+jVyrEMu1VYJpyTJW3WJ6Gk+9K0aUAIDCv/I0nxUd0Konk2ni/r8PtPsJTuBl3r/b1ImRXmjFaJ9Lbw98vGVt4/sclfrwUZiCjBbaWvdYbQrqKs/3/pvuKW+kQKTFdaXBMXr52RQhahyd/8DbC5I6h6Ziel+Fn+PAlg0zuFqLOc/3PkV99QCia+cA7tagKmDm6zpU+5ECNlHEp0XSy71UBcFppJ/Rc/kjbv7ZcNZOHHEcd8XzKG0/v3yB3n+vC4oeP9cpWHHTkqHG8zzQ7XgLS4X0ZfbiNRiMV5MWRVAJYZ7sMIlfIQirwAayVrzs9VAcO4XYVEAawX688vHXf3hypkjF55m1RyKgw4kfAh6cjxmvAAkG1opE4i0l8Uf/Q3naJnTZ3CzjqxWlBAaQWY1X/tsjaqI+NTx3i0s9SH3ZQgK+3fcasp5ok8Oj51c+LtzpVnolvvXuf0mQ0m4CopK8tnryvSQbF9wNGer3jEg8dTjOxrPFMIM3Lf68QaptJtsxtX2md5/12xLcRi9kEmCYjf3cOMfKEDtTu/RB6ueKYyRm/5H2FVG8bwrwkx9ncr6BFl/xsqsMnbM8FZsLwKP/ldH+ssAPwtnXMRHF8tX67xrGv6QuQqD8c/U1iDX4JAdYuTnyOJ3eEIYrX4laFDA7tr/YH40T0zJkMFFsAjNVvsRjkvU9EXHXhOEcQhyl+cDkjVpVcE7yVu1A6vABDNWR8pGM/skziDn1sO7HOh3Wz4EkneTxJ9C/BSozDNvtZiebvtEv+VZVvg1u9dTRUNsLZWSgByKL/3RxiPORykJoWhJQt6fHfMH/WOgJxt+M9xJuITGix6y0F3qZG6cYMKUWRvZeUuW/Jz2C81totGxz6DQP2J+vVIuflB8mHhxVfSdZYoCojIHiyfMe3UDcypUDrZLoFz561v1nWK7KyMg2TgiiHc5lHLxVodyxiI/Lh94IeYMCwzMpH7N5KW6V7t/s1eTSUmZdY08Y4j2KsreOXzh8NW37b+dvCyhvbAMSsvFcABseMuWwUtuMw8pJ3W7x88MgZWmyKfyzYqbHP9AVryoM1mrIX0/aw2NAALjEuTrLB+tNOeaN/3/AGmxOOg40iZq6X44BADmV5Kb7s1QSO9GbJE/jlyv85OPnpFakHR8T+Mn1N1vmT8yyehS3mbLcbk/V4/+WnU48TYZ8ML4gSIBLjuiQrDLlbXmpaLalgk4qehHuIXsNV84gBtCCWAwbwXS6RR9yaylTecYc1Z47Grm5UDPIEPPuJMhioyfGr2vKLiVqgC4da8aPFHUAgAqFwCQ8CdZuSp9lNVALt/21N5ojZA5s9+iWLeACUlr0RKJHNOvqF75XAWkUMvpNc00pd3YlLOScHz4W5hLf1hhfc9A9uSxP+ZuVO09vYORDud92P6ITdKyVPqVSkUjOQDggHHRHq4MCM2bKpYGy3XsO7XXPAF9nDIGigW+kOnav/Z53Dl2v/8q/7rUPM/Md9VaYCLHScbPZOFc8TI5Zxi87dy32spnfj25hDsjju4LfBo+8nLC/+4RK1r2+D2whWA0ZfUhkgBNMlMIQ9uoHRLCduoC9wS217nh75WdfkkB9EaT7iNIT92CAEPc30szj41pp/hooF37/muWqBhm48y+QcvG/ahpw378fTTeFmM5k5AAA==";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/rogue/aura.webp?url
var aura_default$9 = new URL("aura-BLE5jh0r.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/rogue/axes-small.webp?url
var axes_small_default$9 = "data:image/webp;base64,UklGRuoHAABXRUJQVlA4IN4HAAAwJgCdASqAAIAAPkkkjkUioiESS408KASEsoBpotG949E22n8wHnSelP0AP8V1KvoAeXD7H/7f/t57SmrOsw/wnh75GvD/svzDIi/xP7efkfy3/J3nZ+Ff9R6gX4h/Jf7J+T/9V/Zf5A/c+5csJ/qvUC9bvpP+g/s/e3ehHbM/lBzLVADw7v+P7o/bj+Xf4n/t/574CP5b/U/+H9w/JDftGTU+waHtpi7ZjuUNm3Y7MP3BizCZ9LDNi1v/Kf4vJ/piCedBYJ9pf0Y1qee/ob74mb2QCzU87WMAqz6gH0p6zgCTklXB4EbGES1XWmDb3iT7mlRjvv+dWAnT4BCWs8lLtIEeZ77z7uIe5tVtlHHJsa7xEnzg068yWFBKEnn0tg4tCHZTlFveDMlwhP7zwRfdA1JB6tSmpV3pAAD+/Waz/XrS3NwnnY9vHc/ev2M/BIW0NmymwDD/vsbavf3S6DH8//b/8T4L+jxsrt+3tzT/jMLMKAOamBYF/kH5t+ivtI0OLVbp8qz9Ijv/jzInFs49Jfoftzr5fHGALpfAGGLAMtqFI6dS88RWA3hq1MfFUrR4F/Pf2hfh/nn6kOwZsQFTz2+zsziXqg9bSPm5RXc9XSsF+Ac4NFWiiyinQwekUNh/v6dJvea6Vgh+/+C80Dp9pjXjeKedXU9j80pz1WVe3DbsbHwO343a1K5FpsnHO8oLUy1kF0BYSqxmgtoC3tdWv257iI5Q/wiPZL2Y3hZ0NF4G3wOGX41rqszMyN02n2t2WqfzOGoOgnybfZuYUWwHx8uMINv9haTor++9pFcwhd/hVG1NFhj3/7rY1lx9xAH6L4BWC6/PusSJE0Mc4rOH3u5RFfp99lcD9Ltx2YHW1hY0fFVV8kXk75mkYz501OVr/MLhOBYAZ7SxwrvXgorLErf7eVkJG3W5xBwGoMbsWUXxdynUMNQn8GBHCRpBl8n655yl6/Mf1dHvySrnx1zSLw3lb8cX/WVl+KXokQAFbnZxENy82ov7T1KjSQ44BrjIrQ+Q1vSpdZmsaUP0Os8ht9Y+jmy0sddh5Ow9GVV6zQZBz4M2NUCUkF9rYjz/jp8ERqC3l5uJoVdFrHo6QDnnZod8FCIu7MGd+kCDkXyf5wynFZQl6Xq2xyphrpZ+grL0SGy7FgFap/Y0It/XHll2yr+DQYS0CVy+NezWPFdqb7OwzpVVeEDBtvZx1vdBWae9sYK+6/RhnqE4WJt6XHMt9Eiyd/jaXgKY/RVWwuhOIbOhGAgb14pk9eb9lQSzdM29/R1qE4y2rGOO7Ber45mjnjMC8wi59QXnhlc2cUjm3aMFYr2JwRW4A6fvXgr+NLb6AGf8mGDdNXjXoiS1j5sn+cTp2osx5qe6iiLpK+YdmwGA///qvBrn8j4ci4qP+KdqPq9TAHPtO9vWGpeUEC3DCcJX2FMkhw4LJY4C0Xl3SNKmu7SRT/5Ff8J8/o/3KDu3/m2TprVuLE+Dz2cKipSTfwmUxNMjX2G+Cv+hxdQpIGdM63xw9G1WY2T6cigzr1csmFaB0+8/LVVofFv/nUA4BpSo/3+JO/AQAO1edDhKrh19UHbyVVlzlqYKWCYgGNKDdN+1F/BKYW3wDg1dfXAv0fXA3p5+l6IjDTlP3Nb1nf/2Srelw2THNXOLMMgRXjktPiYdKGD/hOWK9aN98BC6MKzqJPyToQCj+25LydOHPXLK2aECIGI5KqdUIPvU9ftx7v1eNE1yS4+P7O6jHextAPH9UhYhIltT5wWGRtMMlBT60vwNJWp4VAo815bKdkYn6PQyElLVUZRipx13pQ9hYe2HTrCiEg8532XbccF05IFo5032PWsiZHsg1GnbqBp67lrayx8nfyre8qo5Q+wObKyYjIRKmowRN8YVya5eOsqt/VR6OKL/eWlS/r3diDkgum5d+Qmyg//2f/53z09kp0D62zmRfdzwmLcOdlbwo90GkGX4Jj7FEbLI4M5/2JJqMjtCW6hVcputiriitYX//t8OEiiHkkNTekX5N0I4ClpkP3rykJ3WMlPvXf0Wv5L56qyfi4tFxorM2wzOEIPtB+9pQo7/CZJIN2X1GsuNCYzx6bnibsdzlzzG9Ie9P2B9OPmbs4Bgsr8p3l1EL5SBOKvwHatLvLFI2B/Y85BYlnFL+9z94DhT2R5SNJBdFvxVlsMWldJu0GZOo/FQ//yJBNLh0MOLJWtwhGXPqwBfIyxfM/qU6Cp78OrmCAgKSUf5SHiQhAkSH4JgPnq6RIi08O48oBg/JnEKb+vqzPVsN2IPK+47RcjSKfF7z3tniQ6iRVkaj2+BZ64BPFjn4CHZRsU0+tDlpPPyrTvwGvTiVVzv5b+vqitqHv727Fd9ugYhvXZfW41jWFyJ3KGg9A1lNQudMrLcyKJQ97SH0+Jh8sWzHDRuSXkVZGaFJWycHUz04FAKorYO1J/3dOKzocl0YzSnICsutVKJsIq2KAKqkuz2V/E91PCaR1n7ntmrc6InOytFTjnOFsG3tyafkSpsv+DD9BFbLQSCSW7+aLIAEfcrxwpZOnfRxglrmAMvwfV3bUVMSE0xdvtCWMoMPLjrnAocfLDPDaT+mRWypW5PK66j/t/zruYb2b0U3ApY+OX6l2fMPq40cyQRaCDNnNjf3S8u2fdozI3vj9Kzz+rMd9puNQ0wu2K3hSmVlAAA";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/rogue/axes.webp?url
var axes_default$9 = new URL("axes-KhHUFvMS.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/rogue/blades-small.webp?url
var blades_small_default$10 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/rogue/blades.webp?url
var blades_default$10 = new URL("blades-DnuiuqZl.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/rogue/bubble-small.webp?url
var bubble_small_default$10 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/rogue/bubble.webp?url
var bubble_default$10 = new URL("bubble-D0IV60H2.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/rogue/fireball-small.webp?url
var fireball_small_default$7 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/rogue/fireball.webp?url
var fireball_default$7 = new URL("fireball-BWzyxmY0.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/rogue/lightning-small.webp?url
var lightning_small_default$10 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/rogue/lightning.webp?url
var lightning_default$10 = new URL("lightning-DENQ9Cc4.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/rogue/nova-small.webp?url
var nova_small_default$8 = new URL("nova-small-DeBTk3IY.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/rogue/nova.webp?url
var nova_default$8 = new URL("nova-C0abzCD5.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/witch/arrows-small.webp?url
var arrows_small_default$8 = "data:image/webp;base64,UklGRkoJAABXRUJQVlA4ID4JAADQKQCdASqAAIAAPkkijkSioiEUTD0EKASEsgBpT+t+O86Ssv3TgUJw8xzl7/g+hj/GewzzAP1X6QvmQ/Yz9ivdw9GfoAfzn/SdYj6BXmz/8b9t/hA/r3+//cP4CP2c/++svM0/zfSUef/aPdwczP28/ReWPfHta/57e0a3+Mr9L/z/5hczfzM+in/meOg8c9gT8s/8v2XP6f/w/478qvcT9C/+D/LfAR/Mf7B/xPzbJssOTNNy2pmb1UTZ+zXm4TRop8DOWG+hOm2l2sezqjNtR5D4jbFqZfIUqdzsUEtv3ZciCn85GW9npeC5SZ+flY/kLtgn/UEuuiRVWvFEUGNMfurlMf6LmuJXu0y9kgdFcITe5PAb3GMk9fr4BHGa46rhHdzvcST596cy6uzfWXOAzczHzKwSAtXedvMBdcZPhnVThMEqB/FOxYdF6zeCnbzI/F2iarXAAP7/rsgPvlx8O621jT4+jrJKn4Qx59MVp3afJBkqPJVBnpLFtyzfW/5X0Hx6AFyqcwYBNg5mnSkSgLcs3m3NSw14OyVeQpFQ9ZOqRcgNozrOjvLOb3c5J8b71tYfL+iUa8efZfPN6KQQA36Kcvk1i6ftdLtDX9tCrXzrQXlyn1gPSUaXOpbI9fnr9PKUIQU8GVgT46nVzXq1WqskCRMwqTIdEtzlnVh7hZ6VwW5HIg0ZdHUwtIUMZdNpdxKuJlIlqZdt2cnROPl54/riPtFuinzqClO5zSsQqlqJVqcprpUw1JDtwyH6PaG4g4F3wgM7fJPw8VwbwPc+i9YrqCWNjL3poeJodn/rGsBzEAyWxmz1Fce7EfgJAp7WWiwdDlcm6q7B+GOaXxAMmHHaBkoBX0Sify8P2SyvWz1ApUchmzDfATPtKQgZiiarIz4du3xNfxToP+K1Z+h19AFL8BOe/v3piCq/4LbXrEjwVcwp/M6dEH4r1g1oTlFnEqhrB7oJlz5lXT7HKXFRwdmofQPEK35D2lqJXaqNw2jE/GeV87kqvn7Lo1ae559HybnTU664xilw/uz0kw3qjGYn/OOM9nLWE0OeAewkVqm5q1o+019TlpekVFqCWHO1nMihdMMmlHssshDkmfNiTZTCyTSP/in7/rSk04KIZGi1MgLdd4CahfTfGN07zyrAeUiDX6eF0ocPxagdhmCVL14lCI03WxI/hQSNJYnb8mQEYpeqOSPPgaZ9LtdEruaoUh8RBdD+BQT+YoY0+xX7jGab1V9nTFX+1I4G19ipYsrUjFxAFBLOIkNDYCs4Le7K0vA94vFyrnUq3rlwQ3bGv6DW3yYS6scePEB+ZdHcNbN9d9MUk2JlLFk0bKYA3TjtCkP7c8FRIJCRZezbNfHHwo41Bh4EvUyY0cPdz2PoBDJzbr4Xp1+tTnesDrO/wlyYfNHqep8qLAlXcNZGCIA7lDD5dph70SPAzZU89EX0IJdcY9SHbk008HXocX0n0vRwyscJS0a9qEWShJUFOkaZTFpgzgyvs0boP145/WfKSKALMdiIw2aj4+ebnTmblJQaqRpxC57i5wfZl4FdJFhFFmlQE0nfBTaqL5mwpA9WtvT2uymgifb/tfuU0pbOk3uih//g6e2Vcv6/Ebaf9M9M+y7hZkiIqNFjQAWvuJQSVwzgJMhHjbGhBDruC4SGvkGVyuIuIM6OiSi4SfkcCFpBxEMvxtNEn95MOfL3HwlXzeC2zJqxME0Flc98vbdUhd6s/MdaYRlLTQB3WQvipU2XKBWI3fRJb9lSYTrZIXaPR5UFP1OH2ecvKE7gtQGVH9LUb4wwofOSAkPNJo0uPFaaFGzWSHoeFlAME+XcE/DDUjgiAW5+2MetRRLh/wf/5UFA3KhDwnHSV3OeGSaOhiOnU/+o4WYU78aOJtIIoeprrkwqHyhd7Jccx2k8e8WOmG30dEwuvg8uCcGvFQx5pTloSMMqjReLJSWk0lbBpQSP8ARe3I4gHgDGxg7mNN5Ohko2iNn+7ytUZ62vyGaXuSs0f2VT50XgAlXW5C5nOqdd/pfkmV/Iq60Rl+/j/QSh3Zmj6rSlVXu0IkVZar4tnXTpgNGFmu0WJPjpr9ab9IBnjvv2HeP2tqc/2LUFkv38DJeFFudUW+9It7uGD8ebyT3d2bNskbUTMhOul1T/E7rEL6LFmrjjWKlxYxETdUqMPRIy4ET8LVQx7WCYHtGYphjjFZPh26IWrT1BETG/u2cqaTHDRKF99YfOwUZAxvfhmrhoi3m2LbbNDm21veKV3n3i13+mtIw/WyqLden7Q5JBvuyCcu6UZl9tQTQQlQRfvA4YTEnJZkLAqrm1Y6WYLJqQR7oZY4FaKfv4EZ5TCtZ5BgZAfDwOG5kejhVf0TFf5/Fmy5Wgk3YnlGQ093LK4YnMok6cMQvN4ADlN6T1GRpTA2yUUd6Af4azNz+VbR9aOd2CcHx5bjLqBzcLLg4h7ybvT41OwNNXSexxYz9xl508KWsz4/bsKIHgJKRcLoiqxaI3x4M//aNxG3NkFRCzb8z1jqdeKqsQNyrnW6PJadC4/2n9upNdyEKLqAOcmrjXur5b4IJrsPcOjNofL8FpRVojylTlRMHTuab9jamP4nBHUl0VCYZTM7LZgUACOM3RRexUJt6GAd/GLmtyHgrCZbzAnuftus/KT/XQV7QH61dj1wv8/ovufyHdl026qchokyU6bOv1Awxs/ZV/8YRbRSOrPDzGVzEF0XihiHapNwgT9fem5tCGJkWkLRT7KUiTkcGKcY2DNZ7BvmN9+Ka585FikMizlDB4WJAinx3dsrOpO+iL/at5aKMkARHfEJfvnkt0/6/vuEn1vzfegHi+oHlHYm/4JUedpcp10ylnuXLZbeG/4YIYP6gdkEBkdRH8IpfHKAqpCMrWB/u4RN4hdeYrNvCzY/3UIEH7Sb/6TU0T0m0VOzIrEZRXU/rxokDg+xVGKjIxXX1Kj5oV6/hP6eyqPjq2CJ/d5jm2P50D9PPhi41Q2DAa28XxyNa/rw4LWGe+/rxn7jCzheJ5lKS4q5vKHEftVzihB78aoUsNX5lR4A9qQWOZTfyx/jBQOd12r/kfmLcuWshYnkigU5cMNcUJoRsrhBGpKTuCmx04siLbTnH9J08aTZHY5de+cWu/w7UAvQBqplO5weWFlkgAAA==";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/witch/arrows.webp?url
var arrows_default$8 = new URL("arrows-DEGpt5XY.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/witch/aura-small.webp?url
var aura_small_default$8 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/witch/aura.webp?url
var aura_default$8 = new URL("aura-Byw0pVUT.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/witch/axes-small.webp?url
var axes_small_default$8 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/witch/axes.webp?url
var axes_default$8 = new URL("axes-DK0nk9XL.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/witch/blades-small.webp?url
var blades_small_default$9 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/witch/blades.webp?url
var blades_default$9 = new URL("blades-CGw8yMM6.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/witch/bubble-small.webp?url
var bubble_small_default$9 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/witch/bubble.webp?url
var bubble_default$9 = new URL("bubble-CN1fV3gg.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/witch/fireball-small.webp?url
var fireball_small_default$6 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/witch/fireball.webp?url
var fireball_default$6 = new URL("fireball-Io-JTfit.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/witch/lightning-small.webp?url
var lightning_small_default$9 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/witch/lightning.webp?url
var lightning_default$9 = new URL("lightning-udvlgYcf.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/wizard/arrows-small.webp?url
var arrows_small_default$7 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/wizard/arrows.webp?url
var arrows_default$7 = new URL("arrows-BA_qjxXi.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/wizard/aura-small.webp?url
var aura_small_default$7 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/wizard/aura.webp?url
var aura_default$7 = new URL("aura-nPus0GuK.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/wizard/axes-small.webp?url
var axes_small_default$7 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/wizard/axes.webp?url
var axes_default$7 = new URL("axes-Cyg5VKgg.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/wizard/blades-small.webp?url
var blades_small_default$8 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/wizard/blades.webp?url
var blades_default$8 = new URL("blades-BQmte1Yu.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/wizard/bubble-small.webp?url
var bubble_small_default$8 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/wizard/bubble.webp?url
var bubble_default$8 = new URL("bubble-C3gbkXvt.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/wizard/lightning-small.webp?url
var lightning_small_default$8 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/wizard/lightning.webp?url
var lightning_default$8 = new URL("lightning-1rG_2RJl.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/wizard/nova-small.webp?url
var nova_small_default$7 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/evolved/wizard/nova.webp?url
var nova_default$7 = new URL("nova-C_D3edOX.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/fx/axe.webp?url
var axe_default = new URL("axe-CC8xdvhz.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/fx/bell.webp?url
var bell_default = new URL("bell-k8Ej0P1R.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/fx/bomb.webp?url
var bomb_default = "data:image/webp;base64,UklGRm4OAABXRUJQVlA4WAoAAAAQAAAAeAAAnwAAQUxQSOIIAAAB8IZtt2nH2radrbeRLNu2bdu2bV22bdu2sWzbpWXbKaQyU7O31s4fSc3MzNn7/4iYANRQAAgqLIL1Nh+AVCjhs0OtfywuUglRTeMlrDGHxmOhdRAAkHEUh4a1/f2VEKz6/s+thzSmwSeYg/vWQbDcveRjqyMB0ix6DTOfWR5SA8URHBnm/xdSbQQrPcvMyyCowy7RGp3L85AWWXbx/eayza8knY8UTWTwz2y18ouHn/rVv/z96jDnIVAZkxKSFAyCpZ+JtnNoiOSbM42zzl0viUIUSCi74igzc2+HR7TpI8PPfGrpZgDY+me3fW5hkYJB8XlmRrDD+MPOWOYz75B8L7RggiV+zTY7DSP/9fGpjHlz82WQMunYAf0UwzoiY+bbZM5t50ehZRp/3afCOBFjtpz51tcGkxRJjvriZ95/3B6fGmJMhGQERy/dEIISK07mWPeheeyi8469gVSmhL9bK5uRtG60W1+GKMqs+BwZbhbsqvHfS0MKJbLkv4ZIMtreDefVy6Hka+559Nk/G26xK/l/Ky+gxRIBgMNbbe+Gte7YAtBUKCBpo3u+Pq8rDE7/8OaAlAoQrDSD1g0PDw79aUVIsSDyjbl5Yu1Mb42MGv/eFCxh35mMCeVXnhymj47Me3k5SME+Q2NEdOTxzrm7fedVkpc2glKLrPhUWATJGBNjgndsAaz10bt/sxZSsRTvjmwcenrISTI8t2a9NvuevXRwAGiAhFJLWmoazf3JBx9+cg6DfHO229CPth8UIDVICaVNqqoJQIOLmYNvT5k+/aHnGMEZs/Mc/hZJAEBQWhGMm1KS5R4LC3t86vTpU2YxyC886SPt2ZsijSluAjY8/xufP3R1YADvoTmHpkyfPvVxp/HRZf/M4bnxEWiJElb6w9sk+eJXtsdij4VFPDt12owpbzKc78e2b7LF9xdJ0uK3kpYtyNEf/4DmnDN12vRpj+XweHFFwYkvjVy6nEiBFJ9j20mGZ5IREU8/PG36w6/RM7+EJmGVzRuUOMnar4Vz/DBn8O0Hpk+fNqNN81dXRZIEQEqk+BYzOw4OPz11ysMvM4w/hQKQJCijiKSUVDWlJCqbzYzojGTMenbqKINz1pGEMkpKqoLOFb+gcaIR5EjQ+HMZRAElqWLcRZZZbdMddttr37123nK9lbHVsMeEyAhGON8NiEp/SVIASKvv+56vX/rQ46/MHm1beHv4jWeuvJ/Obke0rjpagdRHogBko6O/fc3LmV306Nq4N5yo0H5JCWi2eM+173Csm7l7zN/dOZlhTt61H7QfRAVY7aKbhkl6tgj2ephx9mFIvZeAtOtPXyLp5uzXzNc3lNRjSdAceX2LNA/2c+Y3oT0lCTjwWpLm7HOLyyC9pMDWfx+lWbDvLf6M1DuiWPZHs0kLFtD4YWjPKHDoNNKCJYx4bW2kXlEs+i1jdpbR+Ask9KYotr+NYSxkRHtbaG+I4PQhWrCUxv8MiPREgn7OaSxmhO+JhF5MWOi3dGc5jf+EohcTFv0nc7CgzssWReqBhKUuZw4W1Xn9skiTlrDYpczBskbm9YsjTZLIQv9kDpY2Mi9bSNKkSMLP2A4W2PgLSTIZii8xB0scmV+CSvcUR4c7yxzG06BdU2z3djhL7fHOFtAuSVriHloUi8bbl0ipOw2+x8ySZ34f2hXFQW2PooXZUdAuiCw/hc6yOx9fOqWJKb5LY+mN38LEFDvM9She+PCOSBOQtMA1NJbfeFWTpDPFYTRWMNwPhnYkstDtdaDx9kGRThRH06MKdJ4O7UQGrqexjsa7BqQDxb4WUYlwPxzayZ+ZWcvMvyLNJ2GttyKqEfH2ukjjKT5MYz2N74OOJ80dUZW4a1DGUeydIyoSnLc10nifYmZNjZ+GjhFcS6vMTQoACau9Sq9KcGgdJEBxFIN1dZ4KBRK+TqtM5vfHCK6vjvOWhUUSVniJXpngW2siJWwxj1EZhu0JbXAig7V1nj3mg7TqGL8FTfh1lf6OJLiqQs4piwILPlSh4IurAMs9T6/QK6sDG89kVOj1tYDNW1V6a91qvbM+sEWdhjYCNhup0qxNgE3mVumdDYANhyvkfHY5YJ2hKk1bHFjqGXqFHloIWGhKhYw3QKB30ir0R6SEf1Yo82fQBl+qkPFDaBSn0WsTbG2LpNhqhFGdV1dEEgzeQ6uMc8qCEAj+Wx3jj5EAxacqdD50zD4edYmYuy0SIFjhJXpVnPcPQgAk/J25KsbvQQFAcSGtKhH7j5ewzluMijhnLAwZA8HVYRUxfgeKcRWn0aMe4XvMT7DUY/RqGG8dEMxX8RVaRc6Gzi9hszkRlfB4dkWR+SHhr7RKGD8PRUfbjkRUweOVVSV1goQ/MFfB+HkkdKyyWcujAh5PLScTQMIPaBUwXgTFRGT5F8KLZ7x34SQTgeIsWhQuvL03FBOW1FxJK5zxR1B0MWHd1+lFMz6yVJJuQHEGc8nC/FAoutvgp8wFy/wBFF0WWfwhWrEyb1kwSbeQsNGrtEIZX1wfCd1X7NdyL5LH7D3RYDIbnGwWBfKwU6GYXMX5NC+OW3wQDSa7wQdoXphwvhsNJl0afIjhRfGI90Fl8gDF+W1aQYyj56JBbyqOnM1cjMy3joeiR6XBbk8wRxEi89Ed0aB3FWtcwfACWPD61dGglxWDX2wzR59F5uiXF4ait5Pg4McZ3lcWnHEAkNDr0mD5HxrN+8ad/pPloII+VOCAe8kcfRGZvHN/QNGfoljkAy+RFj3nRj56viIJ+laB9X7yDmnWS5GdfPajK0AU/SwKrPfNV0ma90a4kXzkAysBin5PCqz6ngdJevaYpLBMsnXlKYsDKihgUmDRvX76BMmwbNGdcDMnafd/ajMAKiikKIClTvnJ45lj3cw95utuZs6xr1/6wd0WBEQTCiqaACy98yW/uucVdrX19P+/tP/qAKCK4ooqAAysvOfxX7/0tmkvDw23Wq05bz55z1U/+Oix2ywHANKooMySNGFcXWzV9TfdYovNN15jmQGMK6qCsktSVUHHoqoq6H1WUDggZgUAAHAiAJ0BKnkAoAA+YTCTR6QjIaEiGZrggAwJZwDVVQA/iPkc/sBlgHoAeWZ7HvlQPLGHovOb2plLim0ss0/yhfW3sC/yj+y/7rgY/1gIs9xgHiHk5+8n6vohRdjjaur6vn652s76OtQ/UkCEqDodU9xZrmHv7LJgmdtukrPqzKs4WVIZ2Uh+A2EXHU11tSpkW3NiXbC0QpqYKY7T9Vaa1xzQrVNw2jZcF2n1ccrypuZh71/mob9GnGlqdg0nJDky16zTDg/EoXUF1/M+INKZ4Il2+YIUA3CieQ/rjS07dEMWyO3Mv94y9OmpzdWJxuifbgfzWer56g0qpH/T+Uqvz6ugwH+bYJosU8MSImdZmUEXyLYqXoyjTPzub00AAP79Nmlr0ipMNtJ2Bwks2ZIGSQCUvqjb0+QN7Ck2TTlNfJ6PJ/i09K3a6osZrzVYjHmelv3/6Ppj3doEM7XnmzMZfKs+Rh3yHu5iPqPsmMtXTOcEBG/NY46221T/HohmFKye8Sf99ZAeIJA2SLPeRK5qrfxemwuuE/WKYJ7ntjyvwasx52Tj9QL8nc9cS4Zk+L3tcbDcJCDrExVpSC7dNYfeuUfq1WZT54f6Vkz5fwYV9P+4RVnmxg76gdlwDYPQJBVh/og2WLd8Hm7cSdzyVeCv8oJFeUnDpKhfNOBwa+W2giW21Qnkbsc4dFytmAKPmYFM01goVFfIp9Dyre13t7vdeCq43DgUcc9hmri6r9GAvBfYNCbveUBmD7qjNXCPU+fKrtQOd7bKMqcm/YT9T5eDWHDLVd6IlNsVPk4bu8LINUvw9MV+adz/Ve9uNMd6aS6bBVX94FA/r4lNQbL4V6l53wO7JF/ZsQxx275O83dSxf0TVVvPbWTfpY/q8ohKKUAvGdgNtFX7IBG+6aLyB4TjSso2yc2RGvnxIox2Tg1PnapeeFvUV75ZE54+BpMbfqf/X+zF/sB8tZruL0fv3jeVk5wno/b/ZaKv3gn9P5Q6FQsuJpscZ5xscAK85PM4vx34PdGLOVg9nvbsbF0MyMdyPSkc1Ug7DzEc38DW/DnVhvRAmKea1TNNm1CiveQtNcm8y3K09arsrBhhP+k16e0aSZMoVK6IKIViPt2ZOon1MYxvRwpjXtw+EbOiRuniH549NrIsjn38wPzupJvjrn5VPFqAyg8hJ3f0Dgu/00bnmchQhMMB3PsXKBpLsAlGO8oPeHkl0LnbD4WQZ0TFMOadKBMNl8p9MfDKLuckACSm2dl4rHWmd0kVbFLRlrUyUDt0b7lAwN7cGhYbHEUTRDTgZ5nvrM6maMPQLZSEz931OzggkIiHIFTzFi9MEipuzNZVyR9zQjWzZ9854+Unu1K+VE5GhgPxmRklqsyTZ+IeKqm+6lXXNiTI2ZmCC3terRSZm1tRwuoAUuBKzXfLdsklzFoAguSMDFYsKel/Lti/uNSidV69kL1R0Z8oHE8D68wfIn4Wp4dByBCBEjVF6OI0Nq2AfeHihuswpNqGRaoY6rywZN4h894KouNw9BE9jVQW9VNhXIdjgITvCetjsr2GEeMLTS5c225a2bFU4PYgVUa4g3NPvVl1ofJ9AjlNqlfu13cbqqx9TPG6uhs8tS8Clp88xtXytvEe0Kkdf9Co0TXLArxMSzTYRRR9VdorLwToX3h3+/GPp+Em55h2DD1bSInckHm8lrV9ZBcKuqDZY8cIm1MQWAKx80gNL1qCRSpXnKa4q9hJohRAF+IYXTk/Ie+V2vor+ZHaNiLPJWP7oh37SqHE92d1IyYekY2+OrGt1k4Q7AUti680TipmfkmJqE7pceQAxJcWx/mCVwtguh/PrR5MAAAA";
//#endregion
//#region src/games/goblinstorm/art/paint/fx/book.webp?url
var book_default = new URL("book-BUy9Y99N.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/fx/boomerang.webp?url
var boomerang_default = new URL("boomerang-BxSYMExm.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/fx/boulder.webp?url
var boulder_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/fx/caltrop.webp?url
var caltrop_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/fx/dagger.webp?url
var dagger_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/fx/feather.webp?url
var feather_default = new URL("feather-Df5oaidW.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/fx/flail.webp?url
var flail_default = new URL("flail-FhFwC4jq.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/fx/hammer.webp?url
var hammer_default = new URL("hammer-DKHhcabS.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/fx/hawk.webp?url
var hawk_default = new URL("hawk-DE4bhrzS.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/fx/icebolt.webp?url
var icebolt_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/fx/icespike.webp?url
var icespike_default = new URL("icespike-CawjV7AO.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/fx/icicle.webp?url
var icicle_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/fx/knife.webp?url
var knife_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/fx/lavablob.webp?url
var lavablob_default = new URL("lavablob-DPYsu0xZ.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/fx/lavarock.webp?url
var lavarock_default = new URL("lavarock-HKYEKdym.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/fx/leaf.webp?url
var leaf_default = new URL("leaf-CErmcsDP.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/fx/mace.webp?url
var mace_default = new URL("mace-CeQM5iM2.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/fx/note.webp?url
var note_default = new URL("note-Yoo_bPm2.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/fx/orb.webp?url
var orb_default = new URL("orb-dSA0SdxS.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/fx/rune.webp?url
var rune_default = new URL("rune-CyyVLre7.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/fx/shard.webp?url
var shard_default = new URL("shard-DnDPN5xP.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/fx/shield.webp?url
var shield_default = new URL("shield-C_7oIGl9.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/fx/snowball.webp?url
var snowball_default = new URL("snowball-VcmdaDoA.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/fx/snowflake.webp?url
var snowflake_default = new URL("snowflake-CpIMDBfv.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/fx/spear.webp?url
var spear_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/fx/sword.webp?url
var sword_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/fx/thorn.webp?url
var thorn_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/fx/wasp.webp?url
var wasp_default = new URL("wasp-sONdErFG.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/ground/castle.webp?url
var castle_default = new URL("castle-Dw_Aybqm.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/ground/citadel.webp?url
var citadel_default = new URL("citadel-E_AhNh5g.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/ground/crystal.webp?url
var crystal_default = "data:image/webp;base64,UklGRpwEAABXRUJQVlA4IJAEAABwSACdASoAAgACPmEwlkikIqIhIDmYGIAMCWlu4XaTlmFNtfzb4CZo8nOmlt0vMB+o18AdJt5TOrswty1uBukvaOAXCHVUmyYh1VJsloFF4QHFTsbSzDUYhqwsdJ8isuOQtfHYvEl4PY3ozDSLEyOqzHW4h1aKDB9+evRUIA3IJwEbEE45BDVUmyY3I6r0VCd1KsksmpNkxDqqTcGACOU7FEvjkidih0zJqTZMQa0brl2IKnmvUdVJsmIdVR/DhMQ/U6qzak3ANKCGqpNlyzhB69GXiOevRl4jnr0ZeI6jiH6nVUmyYh1VJsmIdVSbYENMA8b7J6x7fqYATjkENVSdpDMQWLniu70OIdVSbJi0WFPNpTqqU6EAKTXoy8Rz2AX6jxdiCccg39eI5T3vm+VCEOrCxyCO14jnr1f0zkEdsDGzghqqTZMQ6qbBNeYoW0+kc8UYWdxkcdhB7SnVUgKI57e8vUDThB69R3g7VlKiOevRl4jntKdi7FSy8RxX6luIdVZu0gj6aqulDqqTZMQ6qmLdvprrJ0Vq9eQQ1VJsmIdi7EE4rYFWiccghqqWzghqqTZMovffnr0ZeKw1569GW9LxDqqTZMQ6qmLc2TEOqQUE45BDA+7JiHVUmyYh1VH5lEOpe0oLk+s9e7p1Xoy6lJCo0EuPEc9edFbmWMqDIjkENVSbJjNZHVUmyZiu+/PXoy8Rz16MvEc9ejLxQxNwoIaquMoIaqk2TEOvBxyCGqpbOAwXKuuycs4uNefqh1Vm1JsmIdi8hwztJQAA/v8Wu/+l7Mu96EXUrF1tlvklmB9lWZmMmxP29DsidYi2R672UHBd1JaClJIof53UmHdbuU5yTix9w1xSCf8ODPW4DkPPHkdSX/n/BqkaKLdif/69/y4x8ZnozCDsGTpTQJFEKSpn7EdA7MEwwrG8vXjlRt79VDmVTNw6CXsWlZF+u5dHAOF+Y/1yVv0DLJySzUseCw/g/29zg2iIrkr3KJGJ+A4gIzdcUKTk3YujC916ElzZa5xZSxgPJJQNvjs//aYwA1JIIszGy9yspOoGf7aTlVaQLM7m9nqrUWSrnvQRpW5oPlXBt5CklLs2TUEA7uuAVxYLOFQd1MO3eq5gPtvkCoypfcJUzGpc+s/0DReIWVZay4DbTQU9ehn+YUQAsukSs9vEqZx8LB/6VRmUQ6Bh6BgRLCdrehomT7HUIO2BfkYXTaMNa7AwyiSVQacQyHl4ikCnjk/l1DtzDTupBNO/1QP1qsIKaHKTDZ/7/wapGii3Yn9d/cuxmf3eT5Ed8AOb6aJFEJkZ/+91QNl8fOAhi6ptTbk6Lb5GTnaSaCO11nSPS1/jEokpnHmlLBWAVZXy2HA301S5mAM0wC1KB7R8KGh6rcuF/Rf3YHppooqqdHoiuRPNRVfCSc3GCI8fWBi7E69cnmT7vZktNeyNsJ63e49lIA6VmzRsV0UwvOH2JgBRuDcYj7szalwgbqaotf5EPjG7YKFPwifvb8TjT3PgAlfkwP2QZaoS3/7OaZTKmErbg3mqx+7qZcDDsRmzSgAA";
//#endregion
//#region src/games/goblinstorm/art/paint/ground/forest.webp?url
var forest_default = new URL("forest-r0qP4sk8.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/ground/graveyard.webp?url
var graveyard_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/ground/lava.webp?url
var lava_default = "data:image/webp;base64,UklGRvYEAABXRUJQVlA4IOoEAADwUgCdASoAAgACPmEwlkikIqIhIDQICIAMCWlu3tGUS+P6X2+iYEh/87EaAWX4WAAZ+d+88jyEvMSMjO3zxyh9CqAqpKVavG+14uTk6NCZ0WlDOQ99sg5qvMEBez75BUa5SiLp+hwAscqsa9obOwRgKESZX8r+7NUobkCBYRq6+TfbGNaRWUYu7KI4QYKP6xPUWbB7sMpSJfqpOTqYShDZEg0kUIM3J4oDmlIJKlfss24EkKUHaTQ2yAnBlNbqB/FTX0e+KDM6VC/3/n/pQYIlcIaEgoaSGwP1U+r2X8tRDU0lBMjXwh9MpWHhUVsCyEUKWG9SzSKSwYE7S8eiHBAIhkRUfE6zp3VX7N8+KbYSCPUHYiOhwHc0QRN98IxwqdOejEAmknoplusrdThJ48rfga186179BERQaC6pKP0RMgoWDeobc+qEQyIinFaiVnrhVIInUcUIl2aG7z1FC4qybWvXqUzsmpJ4ZwQ1e6/QECBUCBXXmFiBqdC05kJIdz+mhvkUziaiVyKiwPIg4MA/dhpNDeNc051IgCIif64QXcSUPFVloiOaoiTYLtKfNedLxEH9zhNoKVRDp3URcnDDewgRJInvvEgiIZFFcOYgoW+fWUQcvzmvaoEK3vqDfAdgRE8SNbCkKXg4geU6rk2fDPl0GZ8PvQtIjnL+vnnwwSga4hNtrh3OE2iyUaEQBES2UdCrojVeaz2HUggH7PUD7GX8SuEFh1cuiC0qczzaTKsARRicfRh3xDqez0vHyYkLHb8tMrQAhyw4l7uIFtF8KEvfk1XSUuJzXmEUHWT1j3DXU7qLebL98SCZUfg1zNSJXCBIjYEUNkN6g1EPCHs0NEICWnrErg3QvlfFmhoboBm3JIjKWbDOqAjpM6a8T/AA/vCvttAUYrG0FhT7NKJ0QMPxPnXWrZhNuhX8+ZYtVzj7ERiVWWRpTcWRze8njIbWn7eBEKUBbfmQHiGh0X2+2+LdbihmfrHfpEMv1VHAaF9m5byx0srSYVvBOCpW4Zigzqh6P7W6tIJQAscldbLDhcs8CMfaEwsDbGGQSEI/+x0rv9AE5+fNdS0zSqFQ54Pehp/FhMf7EWsP8PrvtO2lqVZCZVS2j52L5Qa2FWy/fYiOW120Z6Aa6S4yClBHYPFAZP5YR8oZCHeSAG3AvdSASQ2YkryrEu+qA+O8+7Dpuc4MZz/CyvMMoa2TZoVBKCwhWIlaIkT2hmhLpIxQKMHWjua18FMvwgg6qtXyWTUGQXumIOEgqA6dCFS9K6bQbzkKHdikGYCOETEEtzVheJOE9ozhnZDrwA1ktIrIY7BFL4EQD8TV395PL9O5AuoQlZ3/0GemKORDoSu8EhmOuqcBjws03nIaXeYlm+yYlrvsyKA1LMEZrO4iNMJeueOioYSp/NL+2/nq51wwzkzA1qLwPz2/pAwopbOHKzIByzL0IHFwJ6nUqxXww9yB7X63zzlZewv/T5FtNHdPRWwX5rP83dSK+Tvx/S66kchyVXGkBEAB7TZakDdXox8jIKWi6+u1r45xGv8M4XvDGNyGwefevvYO0ld8QMj+w9uZbwbzMqiiYCtPLb5/kH3PsjZS/t3K5JzKhAHVRon08Zs2KAIU/duwLNLyz3hT//8BwXlX9w9l9K3xgvI38fhYG6JvXV77GypygUSCzAAA";
//#endregion
//#region src/games/goblinstorm/art/paint/ground/peaks.webp?url
var peaks_default = new URL("peaks-BamHkmi2.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/ground/sky.webp?url
var sky_default = new URL("sky-BlArGHT8.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/ground/sunken.webp?url
var sunken_default = new URL("sunken-BA2vkyhm.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/ground/swamp.webp?url
var swamp_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/heroes/barbarian-hurt.webp?url
var barbarian_hurt_default = new URL("barbarian-hurt-CHGa4lZX.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/heroes/barbarian-stand.webp?url
var barbarian_stand_default = new URL("barbarian-stand-De8vFJ0v.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/heroes/cleric-hurt.webp?url
var cleric_hurt_default = new URL("cleric-hurt-f6C_x-Uv.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/heroes/cleric-stand.webp?url
var cleric_stand_default = new URL("cleric-stand-CtvoHVcM.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/heroes/dragonkid-hurt.webp?url
var dragonkid_hurt_default = new URL("dragonkid-hurt-BMO45FgM.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/heroes/dragonkid-stand.webp?url
var dragonkid_stand_default = new URL("dragonkid-stand-_-xkP27D.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/heroes/knight-hurt.webp?url
var knight_hurt_default = new URL("knight-hurt-_ugwENSt.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/heroes/knight-stand.webp?url
var knight_stand_default = new URL("knight-stand-BsVb-lYa.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/heroes/ranger-hurt.webp?url
var ranger_hurt_default = new URL("ranger-hurt-CEH1vIzd.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/heroes/ranger-stand.webp?url
var ranger_stand_default = new URL("ranger-stand-DWoqpAT5.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/heroes/rogue-hurt.webp?url
var rogue_hurt_default = new URL("rogue-hurt-Cm58Drli.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/heroes/rogue-stand.webp?url
var rogue_stand_default = new URL("rogue-stand-bx94xHFc.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/heroes/witch-hurt.webp?url
var witch_hurt_default = new URL("witch-hurt-DU-5JMtp.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/heroes/witch-stand.webp?url
var witch_stand_default = new URL("witch-stand-Dsu6-Sqw.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/heroes/wizard-hurt.webp?url
var wizard_hurt_default = new URL("wizard-hurt-1_VG3EDU.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/heroes/wizard-stand.webp?url
var wizard_stand_default = new URL("wizard-stand-DZS1R2kW.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/legendary/anchor-small.webp?url
var anchor_small_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/legendary/anchor.webp?url
var anchor_default = new URL("anchor-uPPko3uE.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/legendary/fifth-small.webp?url
var fifth_small_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/legendary/fifth.webp?url
var fifth_default = new URL("fifth-Defc01tL.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/legendary/lantern-small.webp?url
var lantern_small_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/legendary/lantern.webp?url
var lantern_default = new URL("lantern-s5PDATus.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/legendary/secondwind-small.webp?url
var secondwind_small_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/legendary/secondwind.webp?url
var secondwind_default = new URL("secondwind-jROOIr9n.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/legendary/stormmight-small.webp?url
var stormmight_small_default = "data:image/webp;base64,UklGRioJAABXRUJQVlA4IB4JAADQJgCdASqAAIAAPkkijkUioiEUCwUUKASEsgBK86kL67zO6y/Z/wR6s+qSNJ2A/o/Qb6h/MA5zX7O+oD9lP2391X/Efsl7nP1E9gD+h/4/rIP2q9gb9bPTV/a34Sv7J/ufSF1ZzcXjU8/+1/KtiL9ef5Dy58I9sT/R75CAD6o/6nje7lH/XeUl4ZVAD85+fv/0/5f0N/TH7KfAd/Mf7H/2Ox96QH7Rl41eT1IqXmMLXluBi/EDwtS4p/9qIzi1Y/y/3s5pMToEbTAgAXRmckHTiY048DrCseMzSrI/8GXyvej6jq9nEqoJka9LI8KdeMU8UAed6DELN1nzdZ8L0l9DB+7JclXLsmCr0/ooV4sH7+w30zNAkm2a50T1qNl4yuQfXsfMYG1i83XafIT2QOl8Z+tBeM+wMAu6/OnHoxQAAP79WsfryWXfiU3Uxga8wUPDURhY6CDOytruPG/t3IBQ5MyhcCNQUc1nv8/8NXP/0683OfHene9cXrra+XQx3GJoQORjNyQrQHXqmCvBuP4gZANME/pYczrlzgkyk8h/ketefGKSJPaMau8uYSHvdMN5YPt+IX9AAXZziTP4XqY26X6yBILMEd5R8eucvk299dkNzM1/8biQ/q1gh7BqsqvO+W/Lcrib+mFdeNo/guMnL1WZizLAl7FbEMIHjYA+tYlc9iQnw0L+HMWwkZ+hmYAkoGuVgh8c+T6DC6FmwarZYswUT/K7vHhojnxe0tvL4nRLVeo6y++IIYGVNSf8Q6s8JBRn13+GIZh/nvjaEEvQz18TD2gWxbpW/rSe4h1Qov4fI+9SQj9FHc//v9KKQSMgijK4VzUZh/s9/N0NcDjdA91z+cUkNSQyPKC04o6/5CcBEvsfSOoGD2asqtz2PVsvuNeTU1b+/NtwFxY/1t8iA/UReRulqRIMk5JobFYh0Qu1Z11uLbpUgHTj0cl/xUZpYgPD8PEyScOiaxmut4pyYkyUB7c/aXfj5674pd+l9ifc6p+C8xYgRtWi98Nf++HiucwRzkpFbiLeDe2P+q5ebKDWWiUgGDXRRnn/41FW6mq9rncBVwUzzBz7uXaGn+JL1Qee7isZQbHkycUBanJDXKMWit+rcB2ORCJ6s9wK4mfSO6lEbjdNH7NFsfxnXquVrkB95MfxAcNrj3oIC9/eu6magFWMngECbFtbyy9k9tbzw91owdov4W4/ZmIs09uQ8HeIXqySsWoEVVcL8KDZjVqyfpCYJpQQ8dOC3PC4LGToOq8mdb3/uUYlLUEHPHyf+zhuq8v079Sk+uJSxPEl6HJdM7fycAnc6QR7FOtcJLBc47i16OcJKf51DT42phCp4N4GvAxi/GYdR5fCyAe6W7xaIj+ZnHcf1bMt95347jwsOUKRnayxEVguXe7IsLsu1GPhkv7bBGgRUIvoIzdj3N3SI1z7f17U/VK6cNuwgU65K3tb9+nqUeMbi9Cr6pqjNZD/umkpBwf/mOLl6lRpMrETwoz/4LHiKpoksFEyCJr76NfSDT5QZuNzdmn8SJG7KQt+VOzAsvZnWNus2+6QRKENbxLek6WI7O+COPw7NEUUI+DDSixfMrFCg9Kqvb0pp1gB5+R2vcl/HP8vsyo4tDmcWU/rv83jVzROgDXD/uwrW8Xgm3tP/Ku2Ib071fbVJE5RCVo/Zom3D5Is0EfGMyDAcR7wj410/3I3mM6p5vy+A5hLhm3NLN2JdzNYzL+Y8UTl6eDYXdJiDNrerJwwe6dGFGbw9vJqLIhAE75fzTr4qNaunjBlEQ4j1hD1eiJja1ruS2nyktRu2K2CjUff9E3CFZGUtir+bbKhwcTKwgnh9UwA4KiBjxBPXAUA28D8ce92uQd+T75F73VlW46wAwTM14CvuW6971RfA4i7lRhoIypHkQzwQcf2BaBh/bozcY52cByI+qwwZq98mIWmeqayMsw/mHZxoZ9zcz1oks11xDJdsBjosE61EEXNlSoCS6lzg8WUvxjdxNCNBLGNbe9qux1VNn+Q9k94WRFGCIZLlYJ1lLzJccoBBtRscfqjnM6Q5R4sGw/q5kF89XdrKiSdabqvM4J6Be9eQw/SQM7nP8XvY+jONiuHng5Nf9pe6qspFx69tfRWDeLXJPzMFCuMKqHwN8dGHQ3eDDIWxSFNo/DrwYpeZLqvxKOpcKvMjQeQzY+hZ3MdoM4hnvX5XnZThxe9H8+lL0Cy5MWByZpyszif+fR2k3DTJ6Ln4FVTUCyfIcnx9V7BnuOOZwkMQdBIjFsChtqsYPHXsnLMRQUsclLfAhMgZKPpAV1HPYTGOmPZYTaP2XZLGbcllIVLRuhF31PzYm4I/oDKnM84zYF97F3Fj08U3W+/1BL47cwqcf9kTGg/kIXkdeyRerScLzvFP/kbFWFJYGc9OHE7P6izMcnntp9SD0jjN6f/efsZa0rHnZnjths2W4aeAfFdlgZv/SxinVhRJlNjiLwr/Vw6vxA42bL0FWbXIaV5+wJrzqmxLPvbzb2bV/2oHHs0B5vSDi7rHv1nYUSt+O0asRjFXQbYgBUjhXiTxca+c2BaMesJnSKT1J/+L8SUbLUyUU4gQk4joIXMJyPRWeWDT6HYqht3s/nrkvlNptXk0aKVc9gDg68v2OU33eOiNIUefpdYrwqHV7cwFCv+VgSke2d6Uy/w2O/z97h73mRdCyel6pcBDxjR4PPYsJbW5YGoixkd+ZOrqXTAJ0mFZgf33FWHmBAK8J3fSUmDjYqvgstaU78JdESv8xj8A33Fu06GZA1U/FcbjCmtvSnvt+HqHjRgBwh0VGdhJR+PfbUuN1IfKWhLiFsdKg+CG4JLsjB20Hn3w/MpnkDWRRt8OEwdSwQx/3qe8Ly6xmgltU0XCo8OC5LGIqnBcAOHTOLtFGALd8Pwi+U/BmSTgRF58Zn84dynVta1korQjCtMhoJ0xY9q58taQSEBPTZnQrwXsAIWos3FX52ocDQQSl1R+JD+W+whiOT2ZWXlBvF8GII2S80LSw9xlp9DjshIZ3Klv7tzP9Qu2mbzbgzXSE1lqBj301beG9A6Zvtywngns5BoLEmaoGVtX7uMoYKqGRNfhH7z221XWcgEWqtPHT0gAAA=";
//#endregion
//#region src/games/goblinstorm/art/paint/legendary/stormmight.webp?url
var stormmight_default = new URL("stormmight-DmPLFqBj.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/legendary/surge-small.webp?url
var surge_small_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/legendary/surge.webp?url
var surge_default = new URL("surge-CXB2E0qK.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/castle/bat.webp?url
var bat_default = new URL("bat-kGCmlDz-.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/castle/goblin.webp?url
var goblin_default = new URL("goblin-X1oTf-Qw.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/castle/goblinking.webp?url
var goblinking_default = new URL("goblinking-CtNVgepW.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/castle/slime.webp?url
var slime_default = new URL("slime-C3g8uzGY.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/castle/troll.webp?url
var troll_default = new URL("troll-DSwhYSEU.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/citadel/crow.webp?url
var crow_default = new URL("crow-CmwDn1gy.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/citadel/giant.webp?url
var giant_default = new URL("giant-B_Ngi4Qq.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/citadel/stormgoblin.webp?url
var stormgoblin_default = new URL("stormgoblin-DH7jqrHZ.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/citadel/stormking.webp?url
var stormking_default = new URL("stormking-Dsk5-Sk5.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/citadel/stormknight.webp?url
var stormknight_default = new URL("stormknight-Z-UG-Wx-.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/crystal/beetle.webp?url
var beetle_default = new URL("beetle-CW1-5snX.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/crystal/crystalqueen.webp?url
var crystalqueen_default = new URL("crystalqueen-B5Ie29Yb.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/crystal/gemgolem.webp?url
var gemgolem_default = new URL("gemgolem-2iX18pYS.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/crystal/shardbat.webp?url
var shardbat_default = new URL("shardbat-DhSQkl01.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/crystal/wyrm.webp?url
var wyrm_default = new URL("wyrm-D2wQLCSx.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/forest/giantspider.webp?url
var giantspider_default = new URL("giantspider-C_C_JB-4.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/forest/mushroom.webp?url
var mushroom_default = new URL("mushroom-D3r7XKHL.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/forest/ogre.webp?url
var ogre_default = new URL("ogre-B-SUWD7k.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/forest/spider.webp?url
var spider_default = new URL("spider-9l7rFJLR.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/forest/wolf.webp?url
var wolf_default = new URL("wolf-BlIFzcE7.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/graveyard/boneknight.webp?url
var boneknight_default = new URL("boneknight-CXgCsXnR.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/graveyard/ghost.webp?url
var ghost_default = new URL("ghost-D-rNXGSp.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/graveyard/lich.webp?url
var lich_default = new URL("lich-D2-n2IGk.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/graveyard/skeleton.webp?url
var skeleton_default = new URL("skeleton-LWPHiTrh.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/graveyard/zombie.webp?url
var zombie_default = new URL("zombie-Bu5G2mev.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/lava/firedragon.webp?url
var firedragon_default = new URL("firedragon-CijYKM9G.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/lava/golem.webp?url
var golem_default = new URL("golem-ke57YUKV.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/lava/magma.webp?url
var magma_default = new URL("magma-BxN1RbWs.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/lava/slug.webp?url
var slug_default = new URL("slug-BPwfpUKm.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/lava/sprite.webp?url
var sprite_default = new URL("sprite-CSTyvbPT.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/peaks/frostwolf.webp?url
var frostwolf_default = new URL("frostwolf-8zDGxN2Z.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/peaks/icedragon.webp?url
var icedragon_default = new URL("icedragon-DS7KUMQA.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/peaks/imp.webp?url
var imp_default = new URL("imp-y_XdzjGq.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/peaks/yeti.webp?url
var yeti_default = new URL("yeti-B7xyt7Ky.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/peaks/yetichief.webp?url
var yetichief_default = new URL("yetichief-BPr9V7nA.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/sky/cloudgolem.webp?url
var cloudgolem_default = new URL("cloudgolem-So02dlNS.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/sky/gargoyle.webp?url
var gargoyle_default = new URL("gargoyle-CNrFOu65.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/sky/harpy.webp?url
var harpy_default = new URL("harpy-CYfMyooz.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/sky/roc.webp?url
var roc_default = new URL("roc-BLpVhdsO.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/sky/stormgiant.webp?url
var stormgiant_default = new URL("stormgiant-Ddxd4nVg.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/sunken/crabknight.webp?url
var crabknight_default = new URL("crabknight-Dq7FxrzR.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/sunken/giantcrab.webp?url
var giantcrab_default = new URL("giantcrab-p398l8RX.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/sunken/jelly.webp?url
var jelly_default = new URL("jelly-BrMbBnff.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/sunken/kraken.webp?url
var kraken_default = new URL("kraken-B3PyxkgM.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/sunken/raider.webp?url
var raider_default = new URL("raider-qPLlVRHx.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/swamp/bogimp.webp?url
var bogimp_default = new URL("bogimp-DUyo_mOo.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/swamp/hag.webp?url
var hag_default = new URL("hag-CPM269D8.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/swamp/hulk.webp?url
var hulk_default = new URL("hulk---y7bL7Z.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/swamp/hydra.webp?url
var hydra_default = new URL("hydra-Bx-yd_xT.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/monsters/swamp/wisp.webp?url
var wisp_default = new URL("wisp--j2xCsjq.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/passives/armour-small.webp?url
var armour_small_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/passives/armour.webp?url
var armour_default = new URL("armour-CLe4bv95.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/passives/boots-small.webp?url
var boots_small_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/passives/boots.webp?url
var boots_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/passives/crown-small.webp?url
var crown_small_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/passives/crown.webp?url
var crown_default = new URL("crown-CBv4xLaN.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/passives/gauntlets-small.webp?url
var gauntlets_small_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/passives/gauntlets.webp?url
var gauntlets_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/passives/heart-small.webp?url
var heart_small_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/passives/heart.webp?url
var heart_default = "data:image/webp;base64,UklGRkAOAABXRUJQVlA4IDQOAAAQRgCdASoAAQABPkkkjkUioiETe6RgKASEsbdvXScKrCv6rXf++/2v9sOjF4B71fjv16x3fU34K/afeL2ofMD/S3/Qf3b+5dorzDfuB64Pop/z/qAf4r/LdYp6AHlwfuL8IX9j/6HpQarL1V7a/8z0sHxWYWcT/Evvl/F4SeAF+RfzL/X7zGALvPZmStdQA8SH/t/0PoS/Pv8z+y/wE/zj+79Zr0if1RIQgJUbd5iBFXsZQxqj1MqGQgJSh41YrLeg+k1+7hUQQBjp78COSVdmDHJXuLrxVdCugFABwZ8L3hZ///yzD9jcInvApPPWsQS9HHRhcTUPMO0UUwmQbz9YP9cAHQgKuh9Wzbv59op82lmG3XoRpUe2kFjGBXWMK27yRaKfEf/MfO9FxlS8fpowOSWl8sFzW9051tciBfXxmObI3O6o9+kvHF74728u0vZmDYm2G/P0XXH0xyte3W8CcwYItT74vnDHr0fLE0haip8HzNK57LQpeqZQBfgcosHVxsAYKcTR9dPxO5VgX3euWPWNKdIltGitX5jTl52bqHovW8oDHqmpbc6n8P778B0aXAG0YK4F4rO/F5d99yI3HPmCtPNKbJE1tyj409DUhxOSYyKvVHOtWKIHHqk2awRSgpsFnsf+jZ31bk/39SooRO2g26MRDPMDhb271BRd8y/FR3B7S9/fSvetuxVllOROIvgrcurKoHrIQlvYuYQEqNuPe8Aa7m+h+3ZUMg9oS1M0sWNIWDvbMAD+/WGi5nM/zkGMUie9tnZInepzUgcHXrk36poBuh7AA1xMcI4OEyjQu8orVX+RZovMgKEByNJ2kR2cHqJVzHET6dpMboOy+LzPy9L319qE18gM/32IaVbdjvLmLIXsjXl0jP6SGEjXl+GZax8rsNFyMIWdShGbmDAb4pDTcLRvsiQy9H2axyEF9XWZ67uQL8uPoEgrH+5XvfRklRT+V3HZIAPFkPRYXMMEYxD4ofzz4DMkUYQgOPuhd4e4MUFfZrwEs9igSUguJ+Yl7Lw/x5+L74KxK7/+z1hglX5mGesz//yYrPH5Yi15wK5MT5oBWwPKt7UsGcWP19t7G4nUGke/rrJjfHpj3Z869oWO/A5fz6TcKfxcr476w7fWkmVvAQqRYnUtPePjYGn5k3rWAJ0TbYRV4leMihfboy0TAqYmHYQthcrdWg6lY4fK0W3P4xR7jLo89iuGNqukyIMav1+Dsj/D9OowtmThC/xXIHwo3F99qfC+K3bDjc/VpXfqNO56RvbBVXJUePRs8Yclaad8mmUcNCIMR7ANWO1YPJarCp1N8QfgCG7KkUwZJ7hv9gOAp86n3ZrYcWbNAOO97y6OmpkbbC9YrL/a9Rl/k/LgkjmyQ+AJO9WQTvKPX5eOX+rNQOoQKbm0M566/3PbRTlOTr2KeVrq+0INLMkECCunH0B8I3Kj/XhKTGHbOzUqFs6prL2BQANkRphbufAWq6derWUQmkskbam5Qj5N96bxFwpK9UGXFIAtCC8YDzGsEoWmlGtdjWo57S8GDqf5DRKkb9/OaR+Qhhi9DQHF8hMsf8zY7a+3JIfoQCN59TpngVW/EdIc6y85YWavHPZTAqOaw39INdL+sDUZhgG8E8KaCZT2bPyD5vawXixPLWVRvizhZr4+zqyazUvnFYy8QBYCSnQw7Exw3KPIOuzLfgrvcdVzXN9gvijy5tflC7Ix0Z18bjHM5jzGQHTXiy4vndIOuJaMnuyXOBMsVxVtQgIQ8v2WMWX/KCL5Wu0PzADtPpnV9ZI8A3/j9hlMP38mMhY1XtXyrjeEI/Wy2mxmU1Y/fqLn7i51vzQLTKOVjBo1VssGdhkjQiH0zLLQ+ik+DL5uwND3xSUkEGq9eZIvWzp8xQa1SV6UumyGXRph1YPG6OZLb+M0G/EUEtj4iw4lhDLYncBlAs0pbJOx/Xx2BH0JjlnHYKDEtn9YOtzVtR/m5eq/3+0b6Hjx4SX4H5TbPkoSYghl2dcvkHb1yoKK/aNaHplrYtjw3hcNp0BBcJVilFAuAsY8yn7dEPcpHLnFUrfzBbx2SnkW4mEiaz9Uj3H+LFSlxibdFwTnxL8RRspShIiI09NPjpw3KQ7YLVg5rpZ2reD4dmP8pmWK4hrW9rDxsJ4FgpuYTslvZFu8FXvdZ/C/6k2v0AZf70R50AsmhXctX/Zv6A40IX2jXCfeBwg7oh31EI+x3NEdopaObj51TZkdNjoKHfNCS+LG3Nhw0zhIhj4aGauKoqCMsKBxlTxMWbMLXZGSFrt7mGxl7EMfEmP4yLff/4x7EPZA5NeRrRZ+5YEfevFvq0PWGrynuSrAPzO+0xW8/I+FOAyxr+r6Zk/FOYvtAuJ29zrlkDVWdIY4hFmCfZMNiEOsOD1y4bAgqqHdaccw3fbOHu6HXItZ4UOaYdIGFD6uhu9pcLVz8N/It2Y6D7ZMYnTj17eJV4AA9eYCev5v75HxEpoKpunvBAWziwqTSJrnezRFnIRYoyhu8gurzAxQpgHMD9QUT51BsAKMaidt5Qk5ThPzivhGNO1XCvZZtgqmIJ8m3zmySZmZ+SNiOJNYX7B20JRRRyqPh9QWJD3o+sbWSS4ONwz9wtzBC8ef6Tl2rkXZbfL1lmEFIKVNLwTll0Ms77wqTqvVzqf4a/SP7522xbAzyRdHVkC8+JVfUgRe1lz1g4H49FYUoJnp40e0v87QcDCnES1Z8FsbakgPuQq4XWOqw55eisCea8Q4WNmFYxa38G72Ohbh2npsyP74eP7VtosAjQi5ldFtm+2rr0lZ20UEB399uk52Jl0CFGKkVYEKuVtEhRtcm4907k+XITEFcm3oWCk7RJMKQ8J7PzqpfvhcVYNkcHKq9Pw2NyWe4AXlr+QGFjcxdvRZZ3+7cCBH6nYzE9KH5PU2lqjjgm/ziKsIcblsN95++fteraW7a7aVpQ1xPJqeC5/Kgm79SU1dqxI7cd97b3PLpm4trPfyGUDLsfFuWF/VHLTWgits7+zeeZOiypWqNIr/7tbYo8oF/pjvE7tW7c0Dy7ps5R6euJK86/HnMlg33eD8DLJ7fgJVVJmnd+rJjV4IfZU5C2x+PfpvXWrJff+4EvasYr0KGvHDUDlCb/Fn08O4K4fTHOqP9TGFAqOU5W0D/nRJENsgF6HiNKqE323oWJI6g2RCH9zTyKxECyOwezjfa/EkgI2aU6+R1fY9v2FkAU2gX7qTBNH11nHeuNQUzICR8OFzETK6jUP1Oo4u+k/elCsnhuJ4iSKT6Aed5m0XBrzAvQVgoa9Zd0z4Jxd+hm/4VmjXwSUxUTyq5nP33p1JJk4AWuueMm/aqka1UJGFgWqew9rKQ35HWiEKTKnOfhsNmm/yJmvnS7t4rNwoG/7mNP0HbNlYSt501KFWacWwyfqTODmTSD97lH+YCo3m0NwDQEJzkOJTGAMzCZZKs/FLOwoObFeSvHGpZAG8XV7bKIvCC+nXIj9l8dG7vSCxlUX4Wj7R4HeW9BclTMyX6LcxHCZvifMcFfCRABRZAKCvodFqr9Qe/8aNYIGptqZYpl+13+ae3KN36JgYEKLMO9diH2dbwNkwjsGlyEn3EGZT+CcraY7c6BqEeqYpmxcIG7PGzxmlcJvQ/w3f4pRfUAwhjGNAlfIL5mbIjpgkuhO7Qco9AYXGqfEehCJwOOa+Tpyxihg/Iw0hyl1wS10K/8HVWnx+7t0vCTiUmOiZ98oQd7DTIiRKw03IwS0KBqZeP0iRmybsKCDVSD0MJANJe4qP54v5yCSN+8Zt/gqE2rGVxXKqBSFVREiI5/EgGr/kTgR0un09vqp5oUe/GQXrX5XBkYnpOYgRYSan4aHd/9ZCX90AnQEUEXrrImDwZbQM6EtKHXM5+MVQHpZt/VjcZYNSw+wq7qh1/KMPR3fm8+59xeQ+zX6zTnf23xwKrKT2p/W3M/JfVfLjXwylfi+oleq5JZOsFsDYY9OoUeXZnU3OkSIc7vVHfWMixVNLLuGq/moo8+77kLsJI8iqy5ipo2BB9Sajvb/Ib/Zn2OmWy/8Ck9jubEmTOn3bOaBggVP/93JE7EjavMyOiQlP2GOMyWBEXG3AbQzCg3FcrVcrx+R4WkHLKssOboLcgsyjsLwLbBjKhg6i1KwLRUh5N8B7hZ1AgL8OArKEvf8s7hcm72jnvRkBbzqfYmK8VX3SepxhStUvBv7QywyLQGETI3eXFBKMfctwD3kUnwKmAipLX+WbRvr4wIIfE0sVyExcFeFWkqMuZZSbY6nMgPazlRGHy0q9Eh253/EZg4x3PuoP2mNuMw2kOnYwBToXFjXR227tlA99I5iYPyxBmxRWDi61w1hjXG2W0atGZ+aZ9MjfNJdUDjjncOHnJM2UJUi3Bus64Io2cbQkjqKbC4AkMMJJgE9/3vkr15CDFkjllUAT1ej6TPQw++dAOterhw9W/NsgAt+A/HZbaMlCYOOCFH812TSzpIIvufu6rlv4/b9m47rr/3Ozhrv//+Gy4Q67IAovvHxGg2AtwDjEOz++BpxyQ1jVGwX+/kbYv9MgXb6c/lNQeowQQxuSdab5j1YlYmIdFeRgTu3u2sxr+8jbozvS+4tJiit3EW5+P96cmNjk4PEFQq6zuT5SDhSnLN/HgTdNCEcMPhpSmc267NazKFPUQwEh8MvHFv38PeMFACJN8LlmMcfq3DEP+eDOe8f3B9a80pzXwVo7RP+dLN9RY2mfg3rqqCvZruLjGm9A5lfvjOR/MbZxd+lPUiXSdarqa1FHwXqtqS/qL+DcKVDk2rzGlT6HxozKYCM3cAYtw7tboAADlTdv3beBf1nrKqQwVyEVSm42brk0AAA=";
//#endregion
//#region src/games/goblinstorm/art/paint/passives/holywater-small.webp?url
var holywater_small_default = "data:image/webp;base64,UklGRsgFAABXRUJQVlA4ILwFAADQHQCdASqAAIAAPkkgjkUioiEUij0MKASEoQwAM9sQH1HL2cqw43iXK/nr/zPq18wD9Temn5h/13/aD3hvRn6AH7O9Zz6Ffly+0F+6fpJasdFJPqot14X/H/79+VWXHxjsSb4lkcfn3fPvoV+mfYJ/ln9a308zTfKi8t9glPmwBUS9RQuDv6ltUJz1CgtQwciLm0ZYqhAMA9avxCgtqe+K+Kl0Io9DbwuyImTZGnZ8NUPMwfXiUexrMMLcjs7SgUpVm8O3occOWBiQxgM6UZBwPBJvknARlBHSnWWzQ88UGfGzKwyg2isneo3bpyOqP4L5cZEGOFoAAP79YM/91mzTKu1kJPiFMoYNZ+z71uytXFh/YiOzDJMzMyQl8HZgcP1J55yA9JZgjFH1EAou6NSj/dMrXfOechHnwBdVbNc/7Sd+/s0I24T+cx7RtFaPzfPkPUBD3y8uO+YIHkF7MBn4uPw2S9/L4/D+l5qXhP+bnqnbDvQu1U+7bX9tnQznPeCXNnexwh7Koik/3h7PL9U/VykgPs82sQ3zGn09Pv8D0Z0wD6yLZS6b/+iJuxpoZhfR/vAvcv4Of6aGcy0pRwzbVC/20/3y38/WrgFNWTC1lo1nuM3Nrm/fn6QIC/7YZKfuPWPnP4wd9KTN0SdLEUhb8qaXU2gftKXscP0qnTCptRKEzYeuCQLfNdrpZ1rP2FEmW68oN2x2nUNIWzT/KFfWMR3BODEO698prZtSETEm7//zRWZRsQ7KFCTB4mP0Iic0rniK3Rby8ZyEOCwY6hcdI11erVocb7wWvAfu7SWHjr+2ermfXdJhGgAlYHyoQrGpB7p7iBvzG7X2W60ai5QLE6w1jzYqx1rCjpRfnKyp1Af6tJ2QQq+9ynqxBrYvv/x/5q2bRH/rnfipPlpesQf3lH+JpEMYCZT9a591oE7W5qKGYCtdUsb7CrMW1QQaCa96fBtVN/lvd7cfJkmHYWVAElUqf8l6BIIiBqJgBcilOnrnR9ZnuPihhAwkLWvgj2lr2zd2OXklb5TjIkd5t5cy3CT06ZaPFsBIYz4epIVKV6Dpsh8yNYuPjCP3w46n2flvVl+LkEa863E7aWU1ekxzulrZzwozY3LeN3uedHJcswEXdH6kwxjcESEkZNWQ1/ZmdwKKNX8bD/u16Psca/exWMcnAe1+QvSQ1nP+3HMNjjFUWnYYWffrgaS5NvBTiqGPIgzlVVVWDTPvQ+fB+ze63SPo804EQEIVdJ2shYS37Mya9i/jvCA0zRO+UCDoDoEUfk4KhgFFppbpqB2Fo0iU6fGnoDS6we2HqY8PtC8RV/Z9z66dIP3LU46t9dsUFUVqvfrXndVCjgrTkHVePX0OqHOVBDq6NzsybOH8E8ADoIjIF2MzvVUicrri7FaAR3mxjXGGsiBIITjDbND/P6AX/xdaIFmscDwzHiq7TOWo2ZSZeAYUlA5zkC3Th8OO8YJ0Rk13I5inaQEGbgydaAUym4tR2j4Oos1Yq/rCpY8c3TQfaX34hOQJ0iAde/kR6K9/I/EKeXJowIWuLydUXNz71iJSYiTg98EWtIyZug146MrSBtqu3BGWoCNhdEyecQYhAgdp8gz9vPrp56iC2DVEBmlFhdi2BSOyVsY5VSzO1WtzJjijRYxEM/7qGxTw7fOAOffGJRIdWzcrJhQaGBQh7BH+TgKYbBWr8H6hIVOH/xGyRoZpkDqM4ZP7Q10b8pDm8O7KzuCxNimOtdjU4+6wwPyDm5yTaPGSwMEzZIezIk2/jQK9mvW93RnsIeQos2KzscFV3Hf75e6sCRDJc+PG3skE36UL3t6/g9x6RdJCZlMF4yCkV3C6oapny6lw+r2ACTvwxTJIRwNBXzwqQSnaHEd+D0L+IZfO/yGzToP16nl790h8AHhKdUFq434i1OqiKOz8xFjB4ueFC8b1rgeNDI36VXUoQS5fwAAA";
//#endregion
//#region src/games/goblinstorm/art/paint/passives/holywater.webp?url
var holywater_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/passives/magnet-small.webp?url
var magnet_small_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/passives/magnet.webp?url
var magnet_default = "data:image/webp;base64,UklGRrwOAABXRUJQVlA4ILAOAADwRQCdASoAAQABPkkkkEWioiGRqTycKASEsrdur7sef8r2+H4vG/l901/NuTTvL6/8wPkj/e/2j8jfnl6RPuZ9wX9PP1u65HmA/Xn9hfdV/1Pqq/Zv2AP7D/hOth9Ab+X/6b0y/3A+Fr9nv2W9oD/262d5Z/vHar/ZvDvyUeTPbLlgxDvin2M/LcPfx51CPw7+V/6f5gON4AF9Sv9/4ZX6J6FfYn/Z+4F+o3i5/pf5Pv17/QfsB8A39D/pX+t9Lv/085f0r/4v877nH9o/6XYk9C/9xxfGur/jSuRfJci+QYFUDIi+S5FtTaRGur/gwxwURIrDzC85sBb3p4J3JcPHs20TKPAqL+BS2+A6170gulKUVLOahBPmwk6bs3xyw0Ji/h6ViIsHdHv/dord8efEV2VzxOVoPU4MBse0es1IJEsz7OCrXn8LJiFpYj+EzrM9tslhjJMbeCnqz0oF+gAoNf/K1dRHELZHHduuSS07GVg6g5/wDiBZZATUXH1FBF9aFM6lzKlRg+El/dVfTO29wXruhhrVucm0Qu7xJE8yxEbFX+qgDpD2/ikSm6E/3zetuoPBrgfbmqGRmMR2A+SX3ApYD3F1jXXNXDqI6BPZ43Z7lxRv9WBDYqId4ua2QnyENTF0jrGu8JHwwHLXsZCIZv0IPlErSuRfH/DIzp07I5aMj/6LYv4Eqwjg4WXy/tf0OJqhXlZpNpxEG7OqfVVi4TbU2jrEAd6L5LkXyV4caPgUzRSz3LcAAP79QXP6sPPI7+86o8D0J6lFxKU7hYBSw79x8UkoQcDh3wHGSRmGYna2TXK0WDKzEwnLKqvP/ZyywS5jATQgoEFowm1rjQxP4LNkGBQXaJXxJN+Wz4JpGHLJNWaa1A/Ksp7vy8ir9KiXrnGIYmux2Pu5gpRZa+5rgDr2uZO0J+Npcdc+3I/bybpY5PfFGc/JsNLo6ws3rv3xL2LGtLCV5gWPHiQqGFnwC8kPvMTcZ/PLM0uFuNydxdPiiTWNv9WjMS64YJkM8o0EZBx/LKH4sNgRXYj0PN+qgJcWGboUs+JMXB1BVWciiBtDX9PjzYoqv00VFeGyRD1fWvbcghyO86wWSdI1PxKoKouyua3WLZUu/2zW+4mtXkFR5DBDwB7QUMn7ElOadMUTN5Ugh4o1Snck2Klhy8j+WBAA1baJAadFQ4+Uze2F2sTmU420h9GGUv0F1BpONfJJClsKdVI8t9qRaKuFw9QboSrwDoiJ3h/VaffxzXhHylF6UfSVLLnhdEkKAaGD7dYi3A/XdR3Ws5TBvowkaq8WWGV1XderiW735p9kV/Pu46shgxGsnXv/AsRXM4xr3YAQpZLO3WnimCJ/nMZZ5Rgzn1NOXi0F5isiq/m38foTJr7QlV+kC4S7KfKSkmS6lMudJu/Tel5/MIFHIag5B8s7pY6TuPMQz3Q0LwKCeVmQYdFTjpRumkMxd1VqBVq/XRec4c0qYvL9cxKhQkXRELePoQAKTFxCVjGBesFfnBulNdl5X5nfplm2WFSohpNz4QGgp4qQvlnEmiB/kE0k7RtTUxLBkWsX9uPzxkHyDYM130sfN/ZHx52y+EesX/E3K1tQxIHyXuIpY0DLGRqdg1mfo/6rxgLan/YKuCVfBsiaihomK/8NuaVYMjAwY/DpBvE23qBeRI8Uj97Vl2R7ggc6Cy9BoImVyEuonT45net7nDpY8TbvqdvX31UxXWehArzF5XM9B4Wvx+TY9xrz0KmfvflhYHwpLcWIhxFoaR0v+KUzv56hm9PaWmyzYvLjf9nbpSxU4OKfEXP0BkP4FRe5eRr0bxhk1htuJxmaDRfuYAqEQNm+6gulbBnv3I8p4wv/tlIUjXyI1js0omhQD8Nzn3rbgYIYC5+St6iEBQ6d9B4mcasMx/5PgTL4qiU7EXXf6JnF14/sKg1uU0p0Gr9qMwSwoUCEL24Mro2dbWWPe8RgLo0zY1ETi0OM0cnLm7sitI/vJQF4v6B+/z94rrzDyJhSvSBhM4FBCb2u27JZRE1aHrKtEWfyn+eW5urXkUOKuENX7VwoLe8R7uY3FN0zn4E7Ro1JuKszWI2DZYJsNdVwW2mAyrWe6WTpdRlVSImH0LU8jqh3+f8EG8evs3E7g37+cHxo2Ltm0gY7i2tlwig+6IknFb7XzdufqTK+W1kfcow6M0GykCZKZJItn5uXujVCszVoH6t7n03Pv2jGBd2wRACn4xOPHmKDwY3TIJpz2XFtE+v04tSM7Vk3JfosPpAlo5e8gdDJl9jbzl8KgCPjFFRjH5nD+8mlBw9wLMkI1PmnDqt3Tg3ficOAYp36w7hK0HqUXpNKa1FtJlkltXTa9OVcp+sSA31Cuc/FmuFAJ8tLukD2GFMaJtC/3kpsD3WdRHU69xINxnsbGNojnU7aCpZ2Ey69ULo4gSCxhv9mnMVPKsssxaWtem07GeqW3eGbBusNLnHSm/oZrRF9M1+aeIXOyRTEUUQJL6fjKzd0FXHCDYcsafEIZEjpih52jO42m+tmqia1PKESoB7mcKrYbIYcxhHYpr9WZff5C3my/F9tCrDY6OJFeq/4zO2wb+aQMOIyeNSLNjkGK5DCsBg1RTy+8XHKBHf73vFecTQf2//5bGytGEAA6iJmP/c6zty3a3GtPdHFhZBHCSBaxGHMZ/RYu1tLFJeRUzhmRLpmahRuSdQcZ9VqC6O4PO/3RISJN4Fxefg/pq6+Pu9Cayh+jBAzCOH6Eqdm1oxVk/KqivoAxcGbRj6ySPO0OwE/QHi5WO0RT878L+r0fmoB1n+fI2MqvYuy7tpt4r2UdVqiN0i+DiAP19ZujrgDZi61swTOHlGiT6qYfNlSdOLyuCjB6XNacGK7DRq7xLZnuEd4SWCTDTegLwQTvzS/i9OQbt6EXmF8Wnrk+NhcffmjEGYZ/6dS4IM4+xc8sn3VcPNsZHDYtPzZkV7hG9Wnvw/ZiXwo52BaNlE+fanvVHPISC6xRa52i5Gdiiou3C+uJu59dOYjtciUx5jgg3299daIjgw9kRUiWFFWYYn13xznu6KiohVcLFqnWcTBl8C4xuCrda00PCkiHKTZTYII1a5UXC222VGZ+IgFRN7Z8k51Z07PMVRumKJ/ejyfPjgBCp7TzgGuC8mCERL5xwbd5h44ETLuc7pGGuhoneiz56A3Hg63nv6bdGgxL845cYU3Eovo/KEFB7I0XwfxWRkVRd6/MBFhd3Jq/EM4eG6ZmZP/HoBWm13fnNzsZ34wygvUIZ+7B7NEKhHGVfXjkHTLJXGwDyTZDStUjWlSeXo1CaFs2aZ/Ivym56CA+mde73aFaukRunFnkVBk7cDe4EACRM9nuQiLSs1WwfgpAvPN65v+kRD1g+XXyVw7ZXb1QltdAIpo3OvkYjw8Sk+IGpTO927jq3ZE6EAv8BjSn2VTgsNDJMU9XcAhkrp4UIgf2UbICgiaTvGYDa/zOlkGQnpc2ncTnfXohupvN+4dwB/8PQ6il8+nveuKiXidrvN7ImAczxZT0WNa/fUJuMogGU5rXKNKKP/kJ0eBNZR3QfwL1f+NtuybY2HsdhjLBfCB98cwUAd/i/3TDHv72IrCHZO3nJDuKEt/wg3o74etZuY3h1XNfE5sC7jBLA/vYTHHz1EP/5EmMWaC4vBV9ou31tF3UZg+1nkNy2EHAPxoJnslOEwVzWkVxO8Dy5aIu67q+JQJHqDK3+Ol8XshtY1I50hbMmg02fGCrlZb5qMrVlo2zgvyn2GTCvWqDAke/osLMHCh1L8vvMEbEckZ5H4LVhtunrrDR3OxbcvwAv11UBuVdIJzUhPD2EAY2rY8YH++jftKuclGQFkz1XqZEQ8JKyiaYxQ1Mf4hLiJ5gaiMedHEuzkryHdEqX1GqfSCeZgFERUG6eggrmTespgdJyTK0ns+sPm+DbjnOmT3H9M0BaB223M4RJugOJgxEhPHTumYSMeCJH9VZvtDXMXT2Fsp7dG/jdRzzbfY9tGzskICTO15n0faLJS/H8fK4I+Mp/OzSCBHeInBNOsBNCCRummkICjB/f0iP0cInT78FQsg5Bdv5whszOwvbHkobWO3DiSbBn4wdp0WFuYQ1br9W+KTLb7zrFcIZZT/dLkCLcr9boHgxCfhMf4sZrYUtDq1Vw9zFCEZtjsy8sue1SXvmZe9+Vb3t/gMLXEZq+T17zkh8NAyMS1oMoLFvzu2UM+3rbhlEpafGubNhfpHWP3IQ4eA1M1fMTCDLbKGoT4762+h6zPRQsOx52XnaGs4krWMxlA0YAfVrm6AqqvQmrM2KrPf5sXYVsj6rEWewjaZzSe16wLYadYPnRvrww3V4ECxBcslE6p/PxZFhqfpkez4sqF+ZjbVOpqcAuJpFO1Jae8pWILqhAVw6EzMwLO/9hCr8mW1cD5gptZCKJJVMUh6VHaZfsf5Xc0x/enVnfQCIT8e1IhQfu4F66YKpWNRRHQivK6sd7y9dOukMhV49Fp4cY8Re4+BtcD1Y6rh1SikocdmZ9HMYP+coDlrFMaWDvyu6iKhQBa7/tWQ4GoMptHNghxWofoFG3jg1nofU+Y0Qy4AJYgfbC0mVBxEq8RfjmSVPH/3XknS+dXpRdC7BfxmetnFCCcbkyJtjJgQEih+DR/l3rL7r1Jze9heJ/9aIePAIEjx65iHQtVC93/nRQpb95QLYsKP1aChPo8YuXuj9Fsi/EDJNAFReE3mgNMhsydVUhF29LCP4d9576eubRLuH9byFNc/vUp/xVIL21ShXNqAoOTu03R9KI/oOam6SaE+piYwVOF//dKL9Z4KDl41srfG9OkzpDynaIOO9sA/jW7GnydzcYGr8oTmO/+OBaAGRCvqP7IqQokoGog12U2tymIyL5csBiel2mNMjeG4KL5V+Wv3dla7s/fY5CChsDrq6jeja6kyEtcVXAzKMUG3+Rqh3qBpOgBqm2IHeKboceAFE4EkqHutbrEfyADFgACVXk0rt6UQl8UXcmFaMBSqRHAFVn6vcAAA";
//#endregion
//#region src/games/goblinstorm/art/paint/passives/snow-small.webp?url
var snow_small_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/passives/snow.webp?url
var snow_default = new URL("snow-CaGGzIBN.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/passives/spiky-small.webp?url
var spiky_small_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/passives/spiky.webp?url
var spiky_default = new URL("spiky-DHV89XTz.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/passives/tome-small.webp?url
var tome_small_default = "data:image/webp;base64,UklGRtgIAABXRUJQVlA4IMwIAACQKACdASqAAIAAPkkijkUioiESSOXkKASEoA0bA4fW8zDxL386Q853Z7+Z+3TtnbcLzAfqT+y3ux+hf0AP6H/eOtl9AD9d/TF9k79p/SR1V5hX9X8P/DJ43UGvhX13/Nf2X9wvMz8GeAF+J/yf/Z/kNwYtQPQC7f/3L7gPRM1Mu7H9v9wD9QP8R5O/hXeTewB/Nv6b/1/8H61P/b/nvRz9A/+D1XP+RwKX7MmPdkivQQiKKPLJ6bgyJL5rU7gRZXtRD82A+MxFCD81/gkAwIag4xn9AlRYTNf8vw5bnrylpN6D0rdaLx5RadFj6TMdwmSKFZF6quwihVH7VD43SQ5JAhAd0cxqIBV3IvojBn9y6iXIlPsHELger4PZrWr2RnuAIieQbCdXWQ6t1a00J96Q55i2aTDtKD+chSBz0k/oZV0v5GnFg+1pRKOsIqAA/v1OTvgBhn/FeqU1OarfdWWanY4uheDUVpgUVvmfrHk1kdwK/x6NuU5kOQfsNQ90eylL0w/smdfnXGdH7rbKP66sCjDJ0ybkSMgOjZh0dSczvM6vDTJ+TjlH1VJxrvo7RahSNIw7Z4s/1lALtpM/0V/6lOIuJfiSDNVzfb61Ca0bat+4hoAK/kXg+z0uj1+lOJJsgvjxSWT2tRPhCH66Ljnncns0WzkI9w8Jvk8nH/zZjW9zlvNlDsBi7eta2Oj26CL0HQi7/605rCYQ3pqri8n88iAE7hPXZBT+dbTHlL9UrBRvTdPyDrNbPLZZPDO5l2O0qHN7IzwP4otlGHG9xAujpjzoyjhSn420in6EylUX4b6CQZRE2KbOi+AumcnCn/lXF1dZxkmyrlG8rh2SPa2bkz8SeCR91oEEkCzscqmiVByD2Kl9pU0CBYCKA39r1S/V+2+QW7fjMqqY/OLfF1V6rMYZD74ZS/dkksmSItfEIEuq6Op6Uh/YZ1RX/m2X//km1TyD/gPMeU0E8NUuCLbRW3KFSnIcL48cJFEtnd5dlkM2i8zgL+eIO0u+3eKOtR3pg+TA7Cc66KxGg1fmaOVRON9++556mYDy2WPSjTdwfAOGTi6F9LJ1uW4M15Sto01ZQvawclsLunrzJyDwmm/qUrR1tvBLpMdXyUD8DdgXZ3srGt9jVliACfmU16OBjzzmRdzO4l7xDucPvP2E9inxvJ7+QAZFRVdCvj3yyrLLVzrbGPlXGM2OHgvTLJKbAGAIPjqvGazshFb9lZ+ylNeeoq/KUKtLAVUMxeRERHtA5ha4UPrbsW6K3pCtl+WUuOUEv8wvE32Npo/yHL+ZW3hZ6noNoHqlcnr0ncgdSTweVA9//oa5MU8wCtlCVV35OgLpyFAYhwrLeuDGd5fnaWhfMmr6tZ/NV5kPY+c9PsSrNc4hrFHEi/S1BRaaVchGB3WWKFY2LIf0L3G86/3DiIuXxCEuiST6vfsrAD7HCbpcgVE+JzF+e86KKyKeMJ+58eykPbhgPjj4ePpMTDNUrGmTi1JMe/G5/iYmm84Cyv969fSvf+C0UjJO7o6X3tqR3MZaxNdbjoMVgE4fz9LMVUkDGhspoAs35wjZfMITi1df3CPJrHGXsHk6NgHn9NGpMyL0tQw8dSLIMuo42USu2rN2aAaMvM1+5SNrD30G+GtRnxb/UuLaATFBKZYOcdjRftdGr1B7m9v8hs0l6Snx06MFhmZ+lwU1WQ22Zc/qN4jGawwDJelH1hRmf0Yh+wtBBBoXpwQyxCF9Qu9avhae3GgsZftBrKgfXPzwyoMdVG3AXtqplxKIcpBZ9i2Z/evfmCYf4ZvzsgW7xTMeAreq85nD/cWjA/pbZnye80SLSXpaZEejUFTjZjK8+Wvs+CL5OhaK+Gz+IpV+qohaoy2cWj2sXYnMW7wHNLRgzbB2jg4JAgCXXjFCHjJ8fDaTx1AtqGut+PPoejAAmd2yFPd/f0HXWGDnc8lQn91cc8SOHW18Hkv1w1exiJofaTMph35mxxNPUVRc6CAF+ChVwfe/xSSen2OpAKuYHGY054qJ1SrmKJ+cp3dPHq/U0rML/wBh2tDpW5uj0PlxtdK83nq+ON/4Ju+9Ay1RaAl75JV6H3iq2CK1epLD6k4Llabk+gkPTufEy6x7S1eVVUZlpay8gseCzP3PKUJ33yPFoHRsRxITFJT3bjmFKGIpuI4stpSeT0fnO5wr09pP/+vcR/jjO+deHj0jXi3TL3Sfk+nuuGWIRvDamcxeqodZ59zMKPLmrGRolA5EzWvkcqr4bkkH2C6HkiYqh7F32qyFG1b66cqDq0FfPBbdky5xLwsZOgMKgoXzezuf4HPEeeLPpyEgCuA42VE2n/o0Ddl58GvWwy1SkgGdcCSfopKr19nHb+V1YYIA3OEjO3/5ePWJbAuyAGMOQSrEGScl7qui8CFO5PGHKPGKQKn1y0GIEGc3Ztx+eVdgd4N9TfqIE0HCW7AYHsfQMHQMhYabmtWiiwN6pXj0/Z/N220vumB3rDFD+vLe3SP0gSTBEYtcAc7iz8MvUrj2x68atpJcN9Q1/Bc9cYe35WGuGRAwk7DiYuTb2383twpmOCgROSVm2JH7sV0MIR6HpjZp1CFr0BAkC5SjeGMkKT/wUk/F5h4gEE1u5+f0MdaTZkMzPdOJwYUWoUitRq3nxqZYcVErUqdMr/tgwKV9RCB6HJwzYdu2nXPh7JJk37f6DSxPYmOudVAeNLFbTGXQXQ3+uuWdtvgKJMcFOGYp00yy5i46jKDwZS22sPOsR3131pe/Jg0szm5Sv84pVmCIO1/0SQILQ/+alLjAIrIf5ICnIDolPLj7e1ek9adyKvTiPabLiPghTe6/KRez6TXyVXry2IBHg/vGx4pdhDTzceBbg5RGTUnQC/bPOntjTo48/vjlxi4Jk7mwI2t9/XQqsch+tiojF4nKkleZy/WzjLku/NbEk0O5G938Zyl9Q/hRseQQDgF0P449GmbsYfM1H1HXouB7URlGhEJW9Pq1yoIAbXH/hOC1DYXAAA==";
//#endregion
//#region src/games/goblinstorm/art/paint/passives/tome.webp?url
var tome_default = new URL("tome-qzHrs0lS.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/portraits/barbarian-small.webp?url
var barbarian_small_default = new URL("barbarian-small-BBYHNEyA.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/portraits/barbarian.webp?url
var barbarian_default = new URL("barbarian-NTBUSv_l.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/portraits/cleric-small.webp?url
var cleric_small_default = new URL("cleric-small-DTKthGax.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/portraits/cleric.webp?url
var cleric_default = new URL("cleric-C8yQPqJ2.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/portraits/dragonkid-small.webp?url
var dragonkid_small_default = new URL("dragonkid-small-CwLL1UEd.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/portraits/dragonkid.webp?url
var dragonkid_default = new URL("dragonkid-C9c7pvWz.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/portraits/knight-small.webp?url
var knight_small_default = new URL("knight-small-DkzCtPAo.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/portraits/knight.webp?url
var knight_default = new URL("knight-CPqpua7O.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/portraits/ranger-small.webp?url
var ranger_small_default = new URL("ranger-small-CIU5wIgL.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/portraits/ranger.webp?url
var ranger_default = new URL("ranger-DB6LLWMz.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/portraits/rogue-small.webp?url
var rogue_small_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/portraits/rogue.webp?url
var rogue_default = new URL("rogue-Br0yOC8M.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/portraits/witch-small.webp?url
var witch_small_default = new URL("witch-small-DXcK_c4i.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/portraits/witch.webp?url
var witch_default = new URL("witch-CjGEP4tA.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/portraits/wizard-small.webp?url
var wizard_small_default = new URL("wizard-small-CJtHWP2v.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/portraits/wizard.webp?url
var wizard_default = new URL("wizard-CoUfkRex.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/arrows-small.webp?url
var arrows_small_default$6 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/arrows.webp?url
var arrows_default$6 = new URL("arrows-DidoORBD.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/aura-small.webp?url
var aura_small_default$6 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/aura.webp?url
var aura_default$6 = new URL("aura-BUcHPtg5.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/axes-small.webp?url
var axes_small_default$6 = "data:image/webp;base64,UklGRhYJAABXRUJQVlA4IAoJAACQJgCdASqAAIAAPkkgjUUioiEUStVEKASEsoBqIhrYHe4aH8yHl/nI7a3zF+dR6Vd4a5+X2Xf8Zky3V3s9/yHcK+dfuf5LaA/8S+xn47+t/tZ+U3Or8NNQL8P/l3+L/Kf8vOOvsZ6AXeX/Q8Z/iAfyn+c/57jKaAH6E/53sq/xf/f/yH5dezX54/5/uDfzH+p/8f+/fvP8ZHsK/b72WP2HM64bXxDWtMh3N1FePtF19YxxdCRWrsscfHbA+kdv7KtnNJT+DJffjISrtwV5b9ya0jKwkayPRPL8jcbQtbIPouxa8lpWXC3SA3HdI63gQV/EzW/eQYR9S7jKC+kNib9xUmfOHQL7N+TuTcq3ArFwSE1EkGj0/rouYrBBFxROGi1fSvBUV3kkshZpUOKdz9B4fqdkRvQ4QvZAY4JsQAD+/ddg/ofmDjEo7VkhCg43G7IanvnZbyqUKJeL4kwAtVeGard/3LuMSFaDYMNbvPNo5FfdGmWk2guXb9/3NsQ4f8xapsXO/rSn/riwbWOW+IcMvZdJpQxpUESWGuTKwnfXnTbW9XFi/5LJCm2fxBlIHBrIzl82xut9Jv80WwNnSz0J5hwh8Hb3tqeH/zuU4O81+ugxQtOT5f9ZQteJ35fvlKBz3m0JleU1AnMK7dUV41EPkVlDqKyhr//EYgtEwOWRZvJPg1+i3Iy3B/pWFjmXH97jfS/cXx0liqeZdy5mekQo39yPnHmWmyXwYxQD+iTP1lx7xm+I30LQ9FXQgeFs2b1/fB//xH9hQewV/q9z0xqu3VVqPFA/6xRGT69jReU/FISbr0JFesUuwOs/NN5VmVEF9jaZw+g/mD7UqealfW2LlVM5uhbSzNVvGsJNyoS4Ivn/ZS+ISrpOXnKUQ+s6kc7Gy6tNHxg8uCYAxuyWp0kNfYN2H1elOrcsHlZEbX+JpikqvwRay1wyFAkOCPSNCi/S/zN60vzCTzz7ZcIVrfrHGdeqHC6b4FTr0OtVMGcxVwkzdZxx6e9DZXZOIuCGvZNB+UlZT8gPOJdD/lZ9wj8Erzd9qFnk8TqWQF/dgoDjZF/8i0tzZVJD6YyjG1//8sWxCuEk5pauqAA641rKevidUjbDTxRkEq+FbLC73Z1hiFE4TLL8U1IdigSqv+ynA9advrt1mFMWO2BHqVwCpSaV8yB+ol8qsoGLJh4Y9/NfSWEdM4jaKu8rs9DUp4baw//OWoe7SeucXB8MROWqa1mRHnLUqJWz1V+WqkAmhMEGo2rarGrQrOdSn7B+eKByQYUUPZiDAxcehnDj7YBB5E0yBWp//6q38drjiD6zWW1tVMeCWBiUIZ0dLsQqxaf1+k0cllrX8DfIESfaSOC96b2BkvlG4MD0sq5n/LM1BUZr+Ptvy1G2tEbfYNJ9oJb9cuSNIt/81xi+bdGzZOcTJjkI/hDbk3f17WTIAW0tBL4stmu5YVnZA8XfeQ+jSeXC+TpvzrRzpb9vw2Gzd5CIXFJikkWoT6DPLI7kV/Nta6L7Bo3ebYYUGpJcMh9QU2hcdPQvEuHDGbvQZPtV81rVw1ZhBLvRav9jv+OCyeFuZ4ZWkGfMWCEetQTb/JFdvZwQbt1kI60iWaPJJWcqZ0imQQhChNUiYAjIB5JwSaiQOsb2mWagq8gSXOjfF/gHfNOZPdxdPty8aLm80+84weknOjsZod82O7ETUDfdykmz/U4HmBTP32yLgYAWbJElbmAmIbAP7gicPFk5Fo6VOfIA5XPAfqB19t1ZaKGOJ6bD9nAIkqIuEbwcP32lJYMtyAu7gdN36Ethd8KBTLxtgBZiriW4bu18EeCd48RpdR8g9CuNMtyTaKxwsYrCpt1IXT7RxEHndBzvLhpxNUtrc1ZS67NilogsfFqzXOKxH+OK1yp0a+JoAX3IhEiH86rWyS776XpEbiPUxZP0tNsnaGEsFCjcRS3gJZOqK337KmadLh7xzHDLPcMY+IwPpUqoUHZTe6KPkJKElTeV8UeR+ZG1sRdpvRW88I4i/0f88ZP1V/znWQ8dyA7QcG8XJgdiqtt24h6emmC26ycjgi5rQutDcfoKAkfXsp+Vd++h/2HOGcU/+ayc2ijzc1FzwpdtZYDs4ACDxZ16fM8M0u4SflVUEZ+eimOprh5Q+/X/TRjku41mlleBDK3wxGxsN7xoZGf2hHVc73OJMh8aHmlZhf7hlnbZ2fxR12A13vhEw8NsU2eqgp7c9Vj8QfyXf9+mpiZOoUo1FtbCA76uQs3UVd785NoLLYb6NtaaYwrPUaNEcGmUhV+XjKs1Iy9KBbWfaJXqH9QTFThK476mgaN56BR5wDKZfjIUNDgIJc4NofAXz2c0tguJAnLmQFDSr7SDsSW//FL8t25JWvg/grJqcSkUMJHrYOoHg/JL/pKPxn3lL3J+qBMgvbliX8yjvl1dLXPOLWKoZq3lH+dulj4FiB8cHnUhy1QrD7TuB3r+qfFSb34v5ekEt67jf/KuQ1TYX4PpDfTk3ALi76iowfNUc6zOdJQ16Zyz/IFZEzybjHgzm8SEpNspwJVmRyC2558rTGFbywsAB0hp+5XRDz7CeiY9QR5r1ZukfJwanl4KB/8MmQwfCXaAA8Lx0qdBf61tDMUo98F83Tx9EMjFa03D6MGkN2xD/VJkv7JO8liJqj84t0vnnN9SG5ZmMunXVzvfT/LMKilQHGwecdS1e+eSXlJIewTXi+PnfqOsC76ngLS0ItOHk79UpLWdzXgrzw6mnUdF+kfUk9LXjAsEzYjn1mNaKhemaCMdLo9Mob54lz686/0dk2ptWA+BB7FVtOjO5B6jNgeLrFoBp/Erv6jB2Vw+XkoVBf8sXSeWW0gCQP1qqehBZ5NhOhw+hWmKRa/bitrebWKiDvnUEnrbYMZvXdG66VfLvNYNkjUcN6Jh651q+GlZ3OYsu0bnfJG/1rHC7wVz0HrRp1PA06sOdQJxZOf2PKvhkswrCTGOYnfJ3AHwNAZLyZpSIEp7pdKTOoLt14yJ87UOs3l5N8gbw7bQypYhD4ukM9DfEbcW4ZD11WFasXQAjiPnsrfRMt/Agn79Zz2jAC21dr3bi1YiAAAA";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/axes.webp?url
var axes_default$6 = new URL("axes-CiFaskDo.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/barbarian/arrows-small.webp?url
var arrows_small_default$5 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/barbarian/arrows.webp?url
var arrows_default$5 = new URL("arrows-Wd-L61oW.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/barbarian/aura-small.webp?url
var aura_small_default$5 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/barbarian/aura.webp?url
var aura_default$5 = new URL("aura-C_1b0wR_.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/barbarian/blades-small.webp?url
var blades_small_default$7 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/barbarian/blades.webp?url
var blades_default$7 = new URL("blades-BRz02XHx.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/barbarian/bubble-small.webp?url
var bubble_small_default$7 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/barbarian/bubble.webp?url
var bubble_default$7 = new URL("bubble-CwnRby7J.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/barbarian/fireball-small.webp?url
var fireball_small_default$5 = "data:image/webp;base64,UklGRmIFAABXRUJQVlA4IFYFAACQHACdASqAAIAAPkkkj0UioiERTM3AKASEtIBqfBbpL2zOJX4c9uP965Y5In91/0XCX6gPQK/mH90/LLhact/5L8ueZL6w+Z//pePRjw/43qB/8f+N9BP0x/2PcO/Vj/ecDN+xxUICF/xFw9Avj1r5v/fGOD4I34femoX89ngxvrAGcqJTpUabEQvWqEKC7v6D1BAVB96lwFLsqfE9AhujfGHkC3rWEYU5W5kY078sho6rYSJR0xPFKsqd57YkuzpF+aL3AH4NJ7zBfBrs+U8vMXrXZkABb4039svxEuQ8PqTvUkwc4jjUa3JCKgAA/v1ms/yyRny3adwYAACqzlJZFM+Lh2DaF2szro4KyVS5zphnXBZNwi2lMf+cSIQesXA+bNEHHkXxYuoC1WP/CKvxoaoyeBukVwe6G5FaE4TXHmxSctUpatbSfDZTxSnNJSBg1femBdgzT4SpDO44ujvaSQWt0N/yLhL+RXzScHfyKepRQ1wVqujPgvLvfx7mTBd7gDyCDKD0f1YHZXN2u0SYHe6t2xOW8yGd0BzoNBKczazBEILo7Ri8i/m6NnsIz3uisgsAI3M/8LVCuApV9oFaVkOtT1YqcL3GMoLdDYa9LIrEEzuIoNiBgZvgw/7FCADpKReAbTvE5Sx2NJip+K1gndBIetar5bBcBXB77MhLPOm86kgb452+sBZwQUIuh/RQiQg9CDV8DbtDRmCtAjU0Me9eAVcYkt/gzF00nmK4lUAaZR9wSHMdWZbQgIm8l2gTp1fveJ5XV03fM8BrH2n2+/lPevVdDMiJvGsfm2jgNTLvZf+cPsYoQC42TG/mcqMTOwI8HnErISiIAlKyziy3wCr/gzh78jsv5CBS3OKsERW8Mq40lg+L7A9tgCHEMdFTxerg8Q0Eyvga1O2X7zvD9twuekt5da6VHcJiktGrA2qeqLiOtkFGRpPCmd/8rANkSvrCiNWHUaapZsIWaDF1NFRM9xbBccpKAPnAwPAcRSjqvcLZqO+/iKkse8QrosvQjr3Rg8er2WVEyPyLEw+VoAiTY2cVlNcg1WO9Pt5HiqeqRRB0QT+pDOEWZSRjk5j+8CSWfPo/xgia9FfErSfkBLc/gVf1Vxcecr9f5hiRG29SjcSNB8x3GbcSSON9Yd/5TLUiH17YN7dR2Nz+J/pb/J+yzlQH13vifJkz2WcWxttV2uEfdLz0xkutKCIwqqt3h+TA/7Zscu9Yi72vURhHso97B3rlcau2PbDM3z+x8VoHrK38dO9zcHdvvh82Td3hqNpKVPwvuTZegj8ECBdwq/LzsSBfgj5dwMy5sDaUucMSTq5EfnJW/szlQVyGQwA0BY1giUYBf6oWZV1L8+PhBrFzxzt3G00WwvCcgMnt5c+Qo3KMYNIZzNkQOZzdo4ICCVnVU7I5RC07kf9fepnnlgySKWYfcpIbS1XbpH8MXL/A7/xbM3TYVfOoGhGxb9hF+EMXtIjsGXG3kQIMf58is7zTt4z087dPy40TzQrFLzHVA2gVXb2NNnSYB8LIAbnyb4lCRJZmTyBnfTCYSd0GsxY+SldgOKbZHm/iQJMM+SzDyUIOgOFEYPtkrcD0t8y1XZ6xAEVnazkV2hqFxVDkWGlAL9KRJaz2zENnkXqy+hhmdD+unPvuusgSLvIarVLGc1kjY5/5ChH3i8Iqwg67n4jDPbCYaaXlt+f2ng7yTFqsNHWlJcOD+mI1myZ5UYZP6yi8IfeLFi+XUlClkcmZjkKhvoxfbBLTgaXjHD3ETBp4U7UjXxo0OhMcQFbCdfA3l+9GS8u6GKMWOmsvPWTgKuCdwAAA";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/barbarian/fireball.webp?url
var fireball_default$5 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/barbarian/lightning-small.webp?url
var lightning_small_default$7 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/barbarian/lightning.webp?url
var lightning_default$7 = new URL("lightning-DV7GOrfh.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/barbarian/nova-small.webp?url
var nova_small_default$6 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/barbarian/nova.webp?url
var nova_default$6 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/blades-small.webp?url
var blades_small_default$6 = "data:image/webp;base64,UklGRhQMAABXRUJQVlA4IAgMAADQLgCdASqAAIAAPkkejUSioaEVjLz0KASEtQBpVSAep/dfyi9mOuf2H8af0D2weBnOXlt83eOD1E/nT/le4B+nnm9eof9qvUH/MP9P+43vIeh3+6+oB/af8b//+wK/ar2Cf279NX9svg6/bb9v/Zv/7V6h/mPCvwn+TPbb+y+zhmb6gtRH479ufynkh3g/DfUC/DP5V/fPzF4AoAH1V/XXkU+Yr3AP1d/3PGtUAP0P/vvZi/pf2V86359/ff/T/mvgJ/nH9e/439w9rP2Z/sB7RRuCC4s4Zprfw7hTwfG70UejjjjQ48zp3abMr4GwgYr223tYup/Acu/4PyOmsAJnlw6MWuEZCl4fkQrFMUSxGVRN7bbc0Kbve7K5OdMEyt1KXqdj2b/mZoLfD7buC23vGR22nIVxS+ZV4G0pP1hgSW/2eKWpcYTCkrtGOEJSEGNck+HO+Jgp09dxO1/batnwFrJ2fqzz7G4ip2K4K0+N+MdfNoitdiAIIOazSih7AAD+/bnIrJfGJHs0TCigM2A9r9zTBUvoMd4Ydp5y/bcMCD8DrzhNtWfl3Zo4ZmJvbax+AwdAnodLey7hiWwHM3mVwB3AhlkvPG9NOefw7P4C9db2gftgs/PTz9hgZEMuJe+QMA52sMRVbITsyTdiPX4jkpg/+LxzjjBkNUBZJRndtQ/VkOmS0aATX5Ia9UR/aO/d9WRAjqJDXuwY74rdEdD0X5x8RJtwM6Ii60gG75w/XN8VV5m8g+ke3TrP6uutTx0wqcRQkZe59iH2ACu2cOXdnrZYLUIoc5UCxGjwJlfb1iDzJxnvlvNk8izpuHXIB48NwSNYlxsjdni/XvC86fh08S/y8sz2gJT821XkMoIdJFgTcSjly/+T2ihb92eA6MYS0G74HUXI/76o63D6c2R7bUmnhzdzrhHwXENb6XPnHjQ+WvwygKthRkzZVP80tRZ2PZZI8Mnt8w1TBiQ3JHUelcVll+vPT/l8p2oEeeSoA5J/A7M1sN3zyDyIOmu+ezN4XFqAeF9fkdGtnIpkcrGJw6N/snzM4AdnmlolqNwnlkwlhBp19vRzVkLPjLAgxAWOdObWAR8u/hAU8sh6gMvRcCh9N5tjU0cwoiT7PEW4CwAz5EryeMfRrXUJvzYp5+cuJ4mDZ83tpwVR1jv6r0enqPBPwaYsRbPGcWYgIY43VVcXEUq6sM1G5TkIC7NOfdjuOdz1f126Ii0L8tu8zcgowuweB1EgcMi1TvyKKHM8WM8Dk0nnr95/4ELV+WdUTYYhsiygGe30vwfzfKSNZ55dEMkFmCyebG3uHyxsH0Bf/8RzPYwpQtk231o36+KY/W/nAVWnAIrT3EJfKi1hPyi68Ys32drTi1K/IWfPkliA6/Tp2Euk10ZzkLyzpU0cYSdKkVmVkj1jmmka15qNyLcr+ihDUJykoXPj2iO8jJrt+juZCQCHdzt0Srg7iKwICR8uCpO8HcL1hZFPAqXoRTZd5sC4pQ//69HZTwK678ZFZzHwpDbM4S1FlQ/uaF04Xi6hnto++VHttFIFIUkdKATk3Lk0RHn/yAoM/prBw3O49lAd7wfh3j9GZU2E7rKuBTDHi44mx1CwWor2M5QA6dl+miZ49Yn+bIswpA/GYOp2LunJgmaMWbXyE9/PlIXP76hkOUW0/loEwk0JvIcSI3BUBCU8y9kX1NLvRhosPG8wOCPEecqS93z1aDVjms5t8zN5FjM0ViBedCMVfxqvc+fa/E00YSRdJ2HX44oyYuA6jMADyXe2q+3Z6yo0hkC7NM+pVDnqOOEMg1mnJX/Rp8jr7pn6rGjsC2eNXqe8RbL0XTpJPZtVMqxADSVBOkkVaSfA5tgAtSldtUcltaDCZfVXJ5xU3TqKbByC1LnFjfrEPCJ3WG7BiM8X9MvZngI0DXOLVPVxA+CCmj6BrGkqQvYnan76mjh2jR1+fqrT19t9jfztt7QHZv9rzS/44gp3/hX718N/vCllU9p5v2eDF5Sv+6kneH3vDJpZg7dV1GZCJ4kVlDohuqj3g0JRSYzkxm8/9OW4uRJm5V4St+5UZnCtJRX5svUCU2m4KZ085/qGEFUYNHO4/stMt0dxAp017J20b+/rH6CYXYOfd0RAO5RrSAPSav/+c2fRmuJIDQkOu6ZgfuTVig4jnnLGqTos+7JFI7vjahdlKnKYsDKofyYkdIJdFED1OmMUwilWlmGLT3tI3uhRvWq13k6/b+20eX3ZUTQEzNWlo8zZqZUu2M4ImJyKqJvgHJK2F8tJC7a3lKYflgiOYXwh0z4Z4O8KRN8sUHMfVXuYdUyFXgYDQ884qhT68Cw9OdupVqFNyHxgU496ht9bxyAC8eWxsm6gc1jIR240tOy90X2aepVNxQKTrLEIxJPXmdQ9AXiZyn0b7SiLcELaZk4LXM7j+3nZpr+xNRQgIMKRtgGwRkkH9Fcf1q7yqO94dkj1bMoKNSqdmu+EA27emOPRAoNkQYU9X1XxvfhBggrc+S9vIebDHOv2xMeaYqF9oHaEij5w6Ts17sw1iPJzJwOHiSkVT3uVQJW+UkDyyIqCkVsH0dZUieLFHwsX8xPTGJKgwAuORQuZclXeN6Pct1XlY2rMBx6hrbHJkB4kO3p56xkrMCY/zJH+T4604iAuP1i8//9ypt2M41NfGEmgbVT1b47mIv2e5S2RQ0VMfyom94O8kukTkAlzU6SBhSRtIHtApDH3cSbaQlb8GyKYb+FEgONhdP/wD8FlATJtf89IGZyx6pFjK56EWLHvNseK1O3CShm3CQNUcugOMG0p/Y3b00km5nRWrPZFYcBr+M3PieIZyi2DBZPueBp26ST3wCiI6EwItBaoJiSAYhR/V1n1fQJDa6d2xmFw6PiX/6PdopN+mKZ4CiVsYL03sTb42pi7lbHPBavjC24G0yZmP5Fn0cylkcmhXo5QxKcZ3cXOWW2VwtHhtZrf8SGQBNomTo1RJf7+Ro3IiN74RZiNNBlvYc/nn9hMYKfFlvEEQGB+FeftsZN1C41elKhcs0UvEQzV9EiDcdXuMC6K0bqWxrYSdb4f6ebeZOD86Em+Ivwo4z2DL/bWsvTWmMF1ovQ+hEPk3jNUuqPTzaBgY9AKvlrep1ep0rssivnWSiMkvMXjecKsusH/iSF6DGKeq+8ES9f8hR9/qs5qyGDD/00vC9/voL/xObHqsSrD/ypfK/ybLNk45kg7khrnawFG5jefE7JvN/kFFakjYGD04EMrHPMd4oUhJD2ejyJQVVTdUMSYVMBVs39ClYH9q1Unv8vof6S8EN/axpTHqu+UZ7YkbrZx8X6PCmcwqpQ/W7F5wSPutLy3z2kC2WWo0DmihEw2zyO7e0P1KLS6PGiBlMeQSPkjm9qwDZL1AvaF+sqVQul2dVzqYOGFg5ktkDB7QL9oCMl1qPY2Ieq6VCC4rqVgKN08aL4n73ELyqqWhJFLkfBxKupHRm5pZeqTOGs/FWd8a5FOQryiFMJN1H3wLmfOvWNKUtEja7iICbSUbSDk4wjiNlu4iRUgsM3GgL7TktIqtm+q87EjQ4hQqxpUcHElBV76u8S7H+n/B5AcyXOShzSg/avz4hpFhJw1CxHCdGxkNu3TR7gLsj5F5SJ4UkwXUO+zArsx/si2kPzgZ6snwO2Qj9kLaplQqZSVpG6he+A2S3CcfE3VtaW6fdn/TeveQAgHkvyciA7UbkKh3vQMkz/4rGs4bqYrDsHxGu48JcS/1NJzLb7yakn0XahDOJJ9GsjMcZpTb7uaqwu8H7VyxWLgnIfo6ejUVEqhXN9E9ZPbWjqI5RA7437P+BL4izui/J1FHadtLkdz9/rO1LVeu2w/jXZM6jhYhjhBiH8OuMm4ggRXNSpToAk8dEURgmA17TJfT3y0VH8FtgiNMgJlcj9xtyV8sZZBz66hqaiFk1AKGmdQlZ4vaI8JFeJ4H4E2to9rTo+8tn2ejAEFRY+saZPSzoK5vUxakJzbRpHAb7eDONkhIZY6Sk65nlPz5PW+3Jm0CZIYXRoMJKMq6GnylvxPzIMYUf4K7wk1emmm/53++lLb3H3EQlpItlLMKLFBs7oAesq2dgzh7pSTwYOCIwAAAA==";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/blades.webp?url
var blades_default$6 = new URL("blades-DiCZLm87.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/bubble-small.webp?url
var bubble_small_default$6 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/bubble.webp?url
var bubble_default$6 = new URL("bubble-Bq899k-n.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/cleric/arrows-small.webp?url
var arrows_small_default$4 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/cleric/arrows.webp?url
var arrows_default$4 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/cleric/axes-small.webp?url
var axes_small_default$5 = "data:image/webp;base64,UklGRloJAABXRUJQVlA4IE4JAAAwKACdASqAAIAAPkkgjUUioiEUiq0gKASEsQBrcQCgF5Klafq/4s4pugPL55v/3P3VdqLxTP1V61vmF/Yr1bfxm993oAfz7/edaT6C36Z+ml7GX9s/53pl+oB//8ZD/DeFfgz8ye4Pm3bhX8Y+w35f+zccfAC9V/5fwq9ssAD88/tP++8JTUy7p6zRQA8Kz/M/y/9+9KH57/hP+r/kvgH/mn9o/6HrI///3CfuF7O5lEv2QI5uhYWwoffZKXVPlaCGyelbSoeHbMj0qnalGxoACpufImzf8HJdMdAymQ5MMv+hAtcDR9L/RfTaUNT6u3AYmAN5U5PJ6AQYwsiTxTPHakJR2sOJ7PeUGOE+/0X0TSsO6s6dK+//j36b0qT/ebeLnabj2yrf6DWZRibe6Og6LPfdlYTWio6DL24uwlPOEP37aEV2yTXg8wAA/v25yO6ctzmUGlrclt1LgUDz8MwRTXaurkxD/93DOQqiuIVcZYZ44wkrkXTRerNBzZrZtDmg7f9PexOHBKLp7z64SzOCZXkkwkuVvPjOdJ4rYiNBEcDHvLdyAI1FDG0/9iX4Jj/VA1m97I+ZlOXGouTRGOLQyCD7la1JKnYz7hia4BZ0C3mEA3SuR/5r/cP2vsZTW/H2AxZPLgyYTcvI5J7v/D5bnnH5B5m/qHGdGEaIzf9pr7q3I6okzv8kTDy2jJxs/vZb62+cXPvPk6jSZkN/hjs3fYraTC6Ee/d64PzO5l6mcuycYQBFb7eXh3pveR56LfEv+MhUHBOEkqf3IKoNJIAEHxOruo139HvC7Pk/7tHa3iiQq94k//kU5qLHt0ZlNh08R6FOXqB1R6oqmqGOEVrcCU4fveqXYTInYOqqQkkWGTlFxGLTl9STUB3p3bC5coayiidGyNUmco7BJCKYMuf/gLCHPfx58clnnUEUgij5921A8bwBh0xFx1aF+BDqYHqN4vHRAXVb7Hzh7Gnb1jhOhKDbeYQRgle7Jf7W6u9S0t4qOyvS/9mj8O49b66g9PbhVYkR/WArEEv5ehmsWzYNv7u6wtpI2W2McXH69H2pr+fm8k1M2ghTexJ/FLsNT+RkTJRvnf44prq1BjDZiBJ4dWyc4yfc8BzatF+BAxVFnbk9eh5MFGQHXXehs/aLZQLBh45WJMnFHOVKfOM4b3npcWETAK0wLTiaNGCNHVjoCW0wu4ATWiCVPKDvkUCrMfl5vdIxpX1TucG1NpI4++L7I8v8r/gaW4GT3iPDLFf74W6W6qYa24Z9HnVfvSVnR4aG0SvsB0uS+V/6N6EqFUoKn/wgt2A7/aT/uQTEv15ccN2Dw3xMWT+/kLSmW67s38mNEWWoYYfmOLZvyvT+VHj/vPDwXUrPON5vjEGep+A6w6kjRwrT/fHLgDEChp5qbG9iDKtKmVNPail436bznFbBrAdoJ4bduyxv3vs+kd5uhYx0Dfn/zL3Wni+/PcEiDzWaW+ndgRPypxAfWoHZF16TfApwiy0TPxsVIiVxQIngqQEpM6cRMXL2VX7M+qDW5JroIllVGcmq8rKVjSQKdJq0/G78ZpXXYxGKQneULSAvnUx+OrzsIDrv2Kdkf//y2iVWn1UagyE9NvM4z7kUViuPHoIDfaxNVXL60hUd4qpIG763Y4xe/Wr6nAk4tNRDnlfLcbLYYC2+L7lDlX3c1RXq0LWwdKrBB8Lw9EA3sLtWo77nzDg8e2X7JEBT3D+4U4ftUxVm7o2huL91AqdAhhStQdu03dGV5J1ELQ5YhEMyP3jAe/9S97V8/CGPpBumLWfAqFU+6ux84va8UFIIMN4h0T9CC6awmxAZNEXyfl8Wm3zmW7qN7bRmfVxSwb+tL8jh2CpNj6ItaPyZcVQmm18+ggnTHpDKXR+bUCXC36Rz/KCSITPov4nQPJN3szFGs0it5HfeYIfn39tgOngyDcIC5g/vGefP+QLqXUljMWLyGCWxO6ail/YIRoogfmyzvdLDzcmlctHKGRuyy1/yD/IdSx2bMiKVrpH10nZnX6Q46pA3i8mAZG/k0Csk0FT89AC58t5XLzRD1BAR7CjTKVu4i//4iffQ5X5d4PGRD1anocyIkUyPw0rq/GYhr1zRhvaHvlcqYzWFtGhW3/DZiYBQrD0qqyUXvGJHktToamj7wtJ9SwPtA2GcA0eKYfZvAUBYTqVas59SUF9afJAtB0NfZZBfzpjO3GI5VaCB4nBf5p9N3rryww/6vQiypC4XpN9VQJfK+lYYwVfLawi4fsVKNYtK7ded0oViNVhZN6z9YaG0JewPtmQ4JNof9ZZ4kHGD0VcO/caYegVRcIekU72AuceiHfSTUkHgsbjKjoOAAIyuTwDvLEwKBuAE/Edh6MuNQ8t1Ze9nSqtbH4ogaa8cRlecAYbkbeZni7Jitg2/utFeKqhSply/UJ5enz7amdxSwqlDM7VRhvSrAs+BsnUAp5TvXESLKbpb/edvibInutZ1D0Wp/725Q7UZURlhf3xSVBkgFJBApOo/OQj09ir+dYiSONqHQv4PUVol/arCj0AORdZOYkgORjsfEiuMwe5Ixb6QVZm0cp4fvOQNNnv1oCwyfjssjZbwwI6vOx1A45cxnybCDstB9vL//Mne2FtHN9rXfhOkLZZ3VxKncQLe5GF0OP13P+Dky/j5NANZ5CN9D+a/5X2K+frogW/6NRvyF9c8kS3HApqwNJp24XFfsHhVZ5LS5uLv2L7nABBeIH7Gv9v5khQKfcochzxhMlXz8W7yG6Kh3vP+v3pRDymHfLis4C+rfjpzzhPqOxmfSShLtRB/ZbdarvrzMmy+AylWVIP23i1vTMEsWXd5p8H17Uovj//PrB639omkpFJKb4ued0z//mHmeJtqrZzjBw0LtZzTLTjKPgn2f2tIHtfqvCripeyHn2KaC7A1qmAqy+8/MSMzgq85HnY6PE7RzYg/cENWs234JBpaSdwjjX5lMmiXF1JcJbnwKA/iw1RsQHb5bIPIcv8T4q49ImedI0HotlHf47IckPtNF954Ks2mnf7GAhcFEEn0OGAlX4OSewkTj/Cc/ouf9/X4VO91SE3EsJjO36Av8yPHMlFOgBs6PjLmyyZ6kcAvlSffRT0IqkV0NzBOihoKCxmqBzZ0WowKmisHds3OnSmF39UhHwu2n4YqEwb7v2AAjMAAAAA=";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/cleric/axes.webp?url
var axes_default$5 = new URL("axes-DjABQZUV.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/cleric/blades-small.webp?url
var blades_small_default$5 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/cleric/blades.webp?url
var blades_default$5 = new URL("blades-DiyzmObJ.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/cleric/bubble-small.webp?url
var bubble_small_default$5 = "data:image/webp;base64,UklGRmQKAABXRUJQVlA4IFgKAACwKwCdASqAAIAAPkkijUQioiEVTDUcKASEsQBrUFNlHk0V3/IfiXkKTQ9wU7PzAPGV9S/mA/bD1fvRN/h/UA/u3+S6zf0APLU/b74QP7V/wv2v9sPVemQ/6DoxvWvsx5qu4T/KPuj+N/rv1M8/Pxh1AvUn+F/Ln8seRJAF+X/zj/Mf2n91+ZvxAPy35AKgN+VfVg/q//R/mvQN+cf5P/s/5j4Bf5n/U/9n+cnxledV7Nn7LnLn7MW8krwOpz9mzNwpqT5ptO2PclUJml0GV2YeLifK842OuPt5F0Txwgu/561cGXbGY/A/v4howN52pOmf77RmxSy6NFQPAFRh8AawRlXkf9ARz7u7s+PSFLzPjOVJ7qXa6x0YwLAhyqs+F/OxYFtB901+2/Iijc/rdklI/bCNWzqO2W2NIpgbLxmVgdOKYV5pr/m83xiUdF80CgHZXlsLACynkPAbYJPyuLi2doSntL/gAP79yP/+jjrS2g9MyNZXwrjOD/yFeSjiaAp3qICpIgNg5Q1JVo7gHEefnwf9cj0prIpwenmgp+/a0pzb8Kg0Xb4PP5GxtwMia6j/q4L86Ah4majQjRYMUyLr0BDcpTr+vNDqMvCVVfwynW1MwaLn77qhBKX/s6K96wFk+eKKM4caky3sqPy8JslPixtXNTRAZ34t55tFtwBLAtHwAlnc7hv5IxCK9SKc0Vuqs2QxvjCrktS/9uvi1sNwYeOe0QL/lr5mX46n727KReqa6UBGT/57w7QPwYvZHvuUqZulWkjSRIUjS5L3+28gT+LmXEv2hTofskGYNw9vUdhX39NFvJiQJuivDEwV098cM4X+AkGJEt/jivmp83V/vaog77l+VnaBAZV90GiCLKLPIdtM5NYNFZJW42SX2BS3wa5Cfo23eWxbZ/AhlMSTTJB/xJzuLHQ/K5gCgWiN1GolnykvyRFvmuOqXq6m8RAC/y+FHXISuh9+FRpo4ry9uTxwwFINxnrE1YM/0GGOei+2eRcuaobLFVvFMGldYYxnum7NyVs+sMvR4E6srgFoACoHQ5LewbpNkt89DoN2bLpnBTDbjL02w01ZCMGve/QKT28l3t7n3O2cBHd+oiiCmQD14ChAL33v0Um4+o695xmWaRU2QAK9dxVe5FoASRXnWhD2pIYrwUzEmY34IL/nQCoU0LwLP8xs06gXVAPh3eSEae7eeyTW/UifKeR2kJynO1+fS1XTq74KxeOrrbHDKXyI2huSBqwOFBKhO6E5JdFaOpWpAxDfftUNpu+5+KD0UNoITm29WD7pEJ2jcrFbI3qIai/V/nTGAIsQkd2O6y+BA+qjYiBUbT+EiVumzjV8RdSbvsmgjJ8T4wfYMVI/S549dW+msr+u65RGNXrS6ze7084rl2SblEY4cQEav7eVRsrvFLpoWo/u9LKOUmO3uCA3+6mHuGS7lHh/7u7xpGmbDYMLXnoG7NLUrYaPBxtGf2ZEotF/xNCu8pz44JOQi32B3+2zLraTwxxVT/4fuc3ckb7o2Oh8NyCO1MAhnBoPwvX+TupM7QKtHQNdEkuNCq1PVz8rapBhW7VeOs6+Y/T/7fUYxv1kN4Az9dB9lYr/2qUpEE308gzlPAw0Ag/nufaiIuMeMoZL8A3nqjmsYLP0J2Rgq2SAiN/s0RtIoCFW0G8zwV2C+YCcFKw2YSD+Krj7hPQj65Ro8qyIW4HbZlHlSm9Z8kt+TjvtJkA5xSfPVUhTG0oOQzGAGFYddTT38xP8fTEhjlU/G2XnJ6ZHGYePghgzX7qgkZOZURsXLUXHEXyDCcMEm50qFCJcf5t074DzufJ1fPdfjYpa/6HlA+2l56FVtDgs++HVrx2js+UA2aHJAivN9RxGR8cN4N62wVSYdZ1BQAeTqoczYWk0tz+JSyZbLRUuqXeeemg6lH1GRh5G+iZZbZ4TpS7+zE72X9PYZ/X7FWp0XuTg5tjGuPFpYaeR2ux8MqdThO6Moa6trz1J4IGNMiCnPjucCuxOus5cUkqVaaZGLqb+TLIv/s4tIu5YBBcb5dRgB3SSVcbO4msxpGT9FKkr+7RoCPEW8oQHbBQoOGBo6tauyc/QOlcOmlhDGAQZl8liSSSaU4omHMwMVoi0xsb+uzVKoifIbZ7ViS8632S9vfwHbt8GkUltzSgEZ9o2gaiMYkuxMo86TOmWYAv+x4xyeJvr/btrD8QnjH3CTH/dhz+CQQCao1TbAbRZiRwyyC+0FYZ7RMzVH0t68R3EWc7iSsLCy309uVCW/+MD2VVoAWibf7KpuePwlOt1YJrKBdU6x/LPaQrVfug29EZPmiYcrytxDIJMvSz6bKHh//ISBAwv+83gKm3Y6ycg/JOHvxilGkV+Y5yRhWR/oJaemS72TVXhjqD6niX5QCCchne8N3QxxyGwPOvkf0qspndl3frX7PCzmCfMiANu1Bp/rqBy0wlQpZENWCZ/qm4YbVwHaA8ahaVc6mQW/VtnPcajZ/MctTtAX1kNai9BdoZ689B/UvX+qQtchqIo6UNVBhvs7T57cXviw8xK8vPeJrwT+k+dNDF1vvPiA/GxixK041+jxQLpxOOFsQGlHI42H0dWo5l0W+2fURJcQlRXZGa0zvoqP0yN9Ug6QO7HdY4dNkpJb8DcYPg6n/edcsvrrQM3m3zkdzJiTNT3k+flY5ubblWqP1OkNXvwEDSoZyqBu0NeJeVjKPHpSnxIr4VD4uxql+BtLOHpemAaoCod0ZpwnsnjpGUxa69F+aL+cSD/xrO6n7P4j91TVd7OfYQoV9vRSu43fEIDYDObuOk0USLvtaYMbhyuDqY6Ykz2babjGv78C9OlkhXN/t5Xy8/5Kq5xWZqUz6+4UhCDwrJmVc0VfoEYfa1wc+umTOUq6evX+EaF6FB49QvMssTDLDgN48jSKEMj1CHekVtqMy+QMP8IW2bxtaeQQ3KBcKwudzro3PrFJoCnWbzv3YzPYsXYuz2buXmDf5qIugwwVN6a0BVNeLx+NT3svuVIh0+F8u/i5p4QWY3Yi+dXEwDBxFdqUqpiOuzGuX6YHOV/1n4ZYTuE3rc9EN0kpO5k1FewBOoItCOJUhJgJYZ1qol+PJxz+IQs/wakDofUJe087AGs6VccHd+j4mg8Mqhs8Rxd9p2i2BUbv0A/rpl5ICEXeDSFyPrW0lvhWVUvo4MXRE5mVXCkp9fFswvhDVyU551oGwFU7B6swp76PQPRm+4mCZ13ZVLP+RHzHdKhFaL6W1tXHkHHU0hkcW8rV8NiMmOEMZKc7Lep4nSjZ4CfMBduLvpfRo5XAp2vaac1ezLRjXdAoCSdBPLXtl74SAdR8Bg0Paos9cqzLd29j7l7ByKxjEWHziszUtM9iUPYuhAqAgD7Ua16iVBSRXY8yCs/ueNUEYHa2aFwsQKhDb+/gs8jCWb4uNNp8k3bCMw2KTXp4GkA9BdMRm6lehtgO2225NXrE+H5MZBszWxYTzh2mL3lB+LzwxO5aJPVKU+R8blAe0w36SEjqYfAAE7/mj2uAVIUesAAAA==";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/cleric/bubble.webp?url
var bubble_default$5 = new URL("bubble-DbPVdymx.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/cleric/fireball-small.webp?url
var fireball_small_default$4 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/cleric/fireball.webp?url
var fireball_default$4 = new URL("fireball-DX1Ez04J.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/cleric/lightning-small.webp?url
var lightning_small_default$6 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/cleric/lightning.webp?url
var lightning_default$6 = new URL("lightning-y0HgLHh1.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/cleric/nova-small.webp?url
var nova_small_default$5 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/cleric/nova.webp?url
var nova_default$5 = new URL("nova-A8aqnApc.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/dragonkid/arrows-small.webp?url
var arrows_small_default$3 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/dragonkid/arrows.webp?url
var arrows_default$3 = new URL("arrows-Pk5ptk1r.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/dragonkid/aura-small.webp?url
var aura_small_default$4 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/dragonkid/aura.webp?url
var aura_default$4 = new URL("aura-CqS4Ma0w.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/dragonkid/axes-small.webp?url
var axes_small_default$4 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/dragonkid/axes.webp?url
var axes_default$4 = new URL("axes-DSLF_Fsg.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/dragonkid/blades-small.webp?url
var blades_small_default$4 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/dragonkid/blades.webp?url
var blades_default$4 = new URL("blades-98e7ryar.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/dragonkid/bubble-small.webp?url
var bubble_small_default$4 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/dragonkid/bubble.webp?url
var bubble_default$4 = new URL("bubble-vgB00R1y.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/dragonkid/lightning-small.webp?url
var lightning_small_default$5 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/dragonkid/lightning.webp?url
var lightning_default$5 = new URL("lightning-HxXABhJN.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/dragonkid/nova-small.webp?url
var nova_small_default$4 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/dragonkid/nova.webp?url
var nova_default$4 = new URL("nova-DhrorpL4.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/fireball-small.webp?url
var fireball_small_default$3 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/fireball.webp?url
var fireball_default$3 = new URL("fireball-xtj3_eNq.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/lightning-small.webp?url
var lightning_small_default$4 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/lightning.webp?url
var lightning_default$4 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/nova-small.webp?url
var nova_small_default$3 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/nova.webp?url
var nova_default$3 = new URL("nova-b66CRpFP.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/ranger/aura-small.webp?url
var aura_small_default$3 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/ranger/aura.webp?url
var aura_default$3 = new URL("aura-xGnlmxwS.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/ranger/axes-small.webp?url
var axes_small_default$3 = "data:image/webp;base64,UklGRoQGAABXRUJQVlA4IHgGAACwHQCdASqAAIAAPkkgjkUioaETjAS4KASEoA1xPv/AeaVUX7fuaRcet2cB5g36xdIzzAfsl62Ho8/wfqAdKN6AHly+zn5SGruMS/sXQ5An9Tv875E/vB+h/rXErKlMt/5v8u+aruQf8f+V3Mw0APzt/0vTl/3/83+Svto+ff+5/jfgK/mn9a/2XA3kxGSJF+0tUFLY+bqM4+q62mJTy1Z3Bm2a1/tkBkRXSAIUr2kDM2GkfOFdzZsprmT8nxBd7Jb6EZJvrgabH15EA4XeICLJSogfCzTR6h9oRyAtRQQkgcScjapXsc/bvMq+muYMf/uGhNMEIAAA/v2Lrf9C6gLNeO2dH89DzB4cn+H3I+5h+VXY599gYngF01gM9Acx6T8atiWH0pa0nW3Y9dtsJgMYdbDsToytRoJoesuenBO65lLQaD5UIH53J+69F/JkVw9S8ob4mh5WBdEJ2J//ovyNuy/jPslKo4Lg3FFz8onaDw1dcxbYwyMftYqv/U1+4gGMG87m9phItXdNKXT0cZMs6LdEQw3D2O69/CzVAoC0q9wqwLPx5pX7Qi7v53ejtM6uEow6s5xT26zMm50Y9fMihN5m3JQFeWQVt7vmsAMPl4iXmzY8j0WPMmKx3v+n+xWDPm3KT/rGSzYllFRo/VTqkU1+G6IFOboJWjtrNFTC/VS0/6pC8pP+YtR64S/P6c4tl6TKX+NCuQEbvD6djluN4Ls6oWOICB43d2NxygTRdJ78gVO3DmmCx72RY1KWwZi9RXDmu2sINtm1F2jCzx0ybZ+aTZFbZu6bnTcrM+CCeFZ4tx0kvbGrAPnpROYCic9iFldkwbs/UdqTp7v42/9D66CoVWKu0aEKKV2d7BYyRYscM7mQx0dQTEbYK6jrMGOTTbk4JhUFwbR3eNo+lR071ghJtFeaqAApViahTybUFw35kyyR88UlY6dvwl/GFVchxumoYf8ubbqGqNWEpz7LgbQUa7s4vGizvBEJgn9uyQD9sQu71GPbNN/zot3h82yRVRQQ01UN5vxOqaQPskthhFrqt7R3cRTvFbVKxu0cZBKFxP8et0OHgbTadcx+GpFkxZVSAox9+LmXnS/EIcAMWDd6aiMYId9zRlhH8RvWgrU7EWOuryFDrBOkIKwWYeKQdXt5lnQxTHosug/u8mETR7VOyKfs9kobah2eARPnCr8KGWXVPjR9FX491UPeFgF93hEugp5r/bB/tAw4Sg1yUJXcH/uwOc1+GbwgsreeQ4r/p1vC/IL91NRytgbL4nAfftWFmaTAAn5hR/7+uFhp+tEAnm8drDUJfJyW4AyM1gvjbEwfMBqKyaN63aDPSId1i9IXcmf/9U0ymdRalOqCM97GI35KBaIB3QLVWwrL82bTDybqeYpcksjwUDGllP2xVcCq6IqBDqFzpYYiS6wePLp0D2WVfNJQ+wov8RkgQ7pSVV9LNlr5qYXMK8/RjthWIBkDvnC8/kUmLLF80d2/+2b0oPhryPD64QX/zqWjFhGKrLh9kL4xozekRWsG1FS5PGBi3PKNOzFIkgmQgEXTmx2qBE9BvsM2BvJPRt+EvTWnIrqk2poV7E0iKAnRBcgN578D0rQqT3nMQyMff7dISHN6zbObBDfe5SiCFL2J4nHLxvO8zeYACA6POwZ31vPrCLyzHUoL4x3cprEg9TZh1+6P5Fx/jTfJl9gBnyfwSA6SZzDV7vpVkU/a9Zct0q6/V3+Ym0dnAMaUqw8tOjCd/gdED9AZvV1EE2JxONpV7v3xoCIZcwn/d0pZKv3OItZLKP61Y9LU4nwgdnA147+21gytaV5UIQ0svUYTxw+xnjeRfRoGPbY/LSXKPkyYxXPoOYX/SihYmCIEYX/m//pjdqDqGD3La7Fyfqe5czpUyZVZ7dB0k0aFOZ7vt4rOubpfGRto/K7+qbcWQxr6CmRcZw8gQka6IkP3P5Rh69lEkMX55YF+I+fLZa1/jqmV10Sh8IiGS8WkFGOG3xBPtzei9N523X/JcNA7jzG/zqLBzjUP9sE11Xzw3zylMBAOv25qNc74mwrgcC4tvLBAWalKpzGrO8158RP7OCGs1Zd5qM1gakAjzPcdKGeReEyK6W85vVugnVB8TqOCJHr2m8ZYmhmoUeIhJi8JCf1wN6X0M0kM417UB4TO5ZFIaxoq14BQqyN33VKhHQinltmcB2GCj3Ywt5EAAAA=";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/ranger/axes.webp?url
var axes_default$3 = "data:image/webp;base64,UklGRuAPAABXRUJQVlA4INQPAAAQRQCdASoAAQABPkkkj0WioiESKlyAKASEsrdvue9SSRPxPms11/I/0zzHd+fMXmV+RfsHng/0XqN/OnsAfrh0jPMR+2PrP/7X9cvdl/hPUK/qv+q6170MfLv/bz4d/77/yvTS1eNiX958OfKX6+lGnC/yX7i/qv7x+53IbwAvxr+h/6ne5QBfXb/U+nlMdyAvzA4zDzj9VfgD/Pf/W9Sf/l/0v5ge5L6M/8f+c+A7+af23/uf4DqafaJGQgne/36nS55YU2tLE4GrR7V8za6o3+cD+sIl5KGJONjxjaM+B/C63WnkJYMlIW2duOEjSAu2qlu2W1CU97AltI7Jlh7b0PRY/b3rM7hqIFIYffAOa6Z+T0POZjDCOgEjB0lFVmTxNekzJuGEazttYwUxZFy1xFtPkKJRZz/ZkNnSjWRjY0oMSeWeHGLPCgn9plWUO52dlRti76Qze9a2iTrRaLhcNdc26OC2v9FA6k335sKP8U30xEvz07SZsrThYTIh/UYImzoh39gDY8S4wF16E649TMbZ+hlFaRF2qb4FnQzSg9ad/gKQLuNrg3YCn33yUl7Py76EQaBnRFcnvQMlHfRXNHwZzXOTxUAq0tIafjGuaMY+/ntHIJBJznZmPHelI2jDkNWSgLSIs9iAucffz08oJOe6CqNqXsQaDcs1KvEcSDJVBCkKg4FIiiYixzD9uLuzR3oT2bwlReacgAXZD1HtAsU6QVaoNGCgV5vlQRyORwAA/v2Lx/9IFBIxAjqMBksC4JlGELDlu2x+Fw+Atr9X5U36N9PAieychLsc/hEIImOiv1C9NjLJScMei/88H9iGkmymxkZ3Zq+1jMPara0e4bfjqKIal/Hi0VlbEqiFiG777SyoUnGNM+KQe9yN+oR/Jf8nTfwZYKj3tOglZ4beNdIAKTOs+Ynd2TroFXqhzIxw8MxQezvrMViiV5FUJWkHZSjPERRZPTu1EZdegtZFw/hRGPJfNvohP4abEcs5KSaFe/Sm/6mrZ+mNOfivt11NS+3ZA2thrlZJiEefaB/LXyCM+vqviaJkeD6A2uXA58rG4YuyAGvUaFJKh/r8MZVT3cfwwqRWIBMWVUJIHMtA2ffnrVIPp1z7oDuwdC+/665m/nMJmXj/qbz+Fx5UNizC8ID66AGzJwsBusQCuL9R0RmRyDmcHb3hveC4BBVRs3uMT2ThKrKSgb5qtdgR26kAlRY0Mmzw9IM1g1gkS3C+Do778vVGr4I4vXdaPvwlV5zsUZTdZG6XPOE8Mt5oDl03ZXh/vItY+Yw5/qW7md1E0djb+SmRhonrsWFy2xJvVrzIJUogCltKEAgLecWMWQmXGmUwLHZceeV03pE5Ei4i+IFXQRNUNMagFaVhIeOtdgXE9gJilRfISEAN3EKR0z8vAVaSCNTZ/7F8Zge6NMj7VWdjUjhGAMUKukK6/lG1t/76T5vOJlrcGn84lzyzIAyVz9ZvA7yzj0dI8i+/ThbrxGf5ZCwv5sI7Mh+snJ//f5RFkp3kViygWTr//enQ+NqM7/IQaPtdfxKtMGKkXyfN3SGzBTHzg/DOmEgnxKtEv8azETwXGV5zVVN9wcZhzegW2cpdmQ340jJ9CqfG/LJ492zLbqzeLncSBcrA8TrZEH8Vmxp2E6R9VX4hkY6b9ZZHKeKRECrYsQZ3Ee9ce27J32hvoBlSh7je4IMInlovHnz3IPwiwz2Y8yP8+9GuYwbLA2Ecw5agR3RVTpEvYNFfJ25ymgjo5ummRWvmINtr/hY082rj+99jgGNsCiPI3RpZ16P18fYu38zpbl/UuOmMnoz7hfyVnE8OCuNG+XRbrD3Iuk3qqNqxzSnBYVrG6PcIMacMHLV5xvIqhvbUr+j5GMoy8GTMXbBuGWV9XqDuW+jtTEH6ceOk3gRGrYXXbRwRw9vAw1A6JuOuLvDGFJ8ECVc7Fs7aE/z93tikr+Gx62JRT1n+IIOExk84FotXpXG0oGAIeRr4rgPmlmTxHeQFvOX6oLlaD2qi02LfoN2pSjCDwzoHWPaPLyt8P8ATMLRW8E7RibIE6o4sGbPscQQlL7OWWtzAOEmkA94V+/wERQsHp6i60sYmjcbfgcLBpjk2VoIXI3s91Yq3m6uiH6wAzv9WS7xzISKVU1JCcVNVyNoKR/Cafj0CtdWTcbq2xO/Q/qGsWPg4H1QU3UHcsLeDP7JymnYs/PcxiGv7xo62Rjx3e4W0NtSshPPvWdcsUn1q5u77YNNPI5S/8tJUG/qncOs7WAk/k6cLDPn+urSsZ75yejgO9fNanC9RD1t6FXFtJcpmlDqntu38yl2nVLrPcVD7SXH0g959kYHJXdc4uwB+vQZzdphJbljoujObFakCp2IMOJh6dRlmHkdllRZoC8M3o0+ijJ/ocs0pUhn4QV+GR5vdY1KGPqQa0cFxAn/sdZxqdvv1dcqbvP6xaetgZzdC4Fy2kyiSR1vkaSWQ08tvg2Dj5XWd+wfBlBfQCJhsNYzWFmY1n4r4nXZC/VABpSffIpZ+v6zKzH2u0jnPHFl4UkPVXTL3kd5qzNC0BKeYz7qHasZ0FWLTW4pG9vWj8iP+SlUIRfy6Aav1wSZ2GFZi6A5364U2iZ3kPa2V9XCGMdXICxVdQR5VgWFuTUj+Z/s4qGsfIAz9O1OFAvrqO8/s/3rVUABA9/N1BBCutwJLjqTsIrbmz3W9Ar8hWGeFLxfvXfjnVASVvv4o/YQ+LywCtNcUG0J8z6hVtSEhGG6568Mf8LCBsdEh/g4O9VD6FMQD24jHWJI5pDCVaSVfgYiXTp8n6ManS357c1ST5WtnSnsXryJEebCTa0vBCbZoVzRWyt0lXvtX7pjvCdPIwlwEu0B+6xejgIP/1btCSKIueninerTSmxwUqX3NJq6WZa2gwE5wrqNVuOcRMUL8w+Bo3OalfFRupk0RDufmtq10wqoyBPS8m/rnvs3inCcUSOMQ+XMDcE0a2uLm5LpnhuqdVwpq2wYNsPAhhJzPg7k5zUTUvD06SfeDtdqrP++lb6aIAYpmWQFB9Bka8vJOMKAXA8nS/6JCfrDxAv0F8gGbwN5LmnrH035vHcg251SkOyz23OgmjRMUVHO1wDu8i9Oz0uWo5mVYYUhqGMPrYzBOaJCQwcqTrDOU+HBSzN0uPOop9KkbMHySIuWTmoLh5w3KFNIY+pcqGjuYC+cZOYH5BWm6LpCKS2kpNyTI78eAT5U2l0r3jvyPq1n3hx/wl+zIxT2aDDh7kKZXkNWrZOUPgy97tSzzLOmUZvpZp3nrEz8RtkPTaS9lifRU8KymUBUhTazXGScbP66KXrjf4hljN6ztjP+EeJZxP8nJQPyINcYYnFdkNJzEbOcrpAeVQfPW/vFJuRt64QV6o1TDS6lwHT9p7EUjPYorn1bPnKYAcNktWOE7ZmXpQWaBO5yk0X7UHifcSrScUJr79MlFrjKn4+V2K2QF9vYLp3GFB7X1qhE73YeKTyFg7h8/pZt/oHPnJo5Zovo7tCsgHBwNoc4deu5UOrKUDpqA/CxEmykL9SwS0KfR0qfhwwhWCGolOrkzpA6eQUIosG/c1zrCm22WiqQeHcx2SVHvakaJfo7FBKerXgoJ4T5+cWjQVFxBRGAIDRs2EiFSXbx6q1kyu4geEPQ99inD9OyMDARUCpEuAnFhqAtQUVRp5Do7d/iKGLKr/KHaghD1ah8v+8MfNH3Cf/b+l3HySxwqQIfMitgA1cHh+YE4zk3g9gzTxjiCMJGYRs0+NvUDLkWKlkATT3Gf9YmizuTq9L/xAzTPn5eNFZM4FLJi7jyMsuCBc+/1fCDoIle05lfViV58cJ+Ywjm9leyF2EajWqScG/lcyb1KR0bYl0jlK0MGj7OWoXMOwRbauhwBCR7KC09XX5G6tIChX0lIZguPNtXyfXJDTBrzn2flFFe+6BVyBlVkjnfI2fmwhKoP82ixSSDgeUNeTlHmjr3lGtpRz+ntyz1W60syT/8He5wHvG0SZTtruSNuO1dfpfUrazKE92wG7nbcwqtifazPjLb2RsNN5qVH95Q/3FA3wiRQ7oU2Vnyssdh1eJraswNegLVqt0q2ZZJYZmL/44klcMK3jnP+R1ATsigaEIUrGKQHMr6zz1SMPnZ0bOJc1kwbMonyvak6zDheBEPcx7nwy6eIAGffsOaNnkVf6layuHXvZrjz/dqmtmoJcgEkqQth67t222XiVBdwY40TFKfKI3ogWgHhG71+FouKMRBaea1t2ct4tvxl+BPFTlLFHA+F3Wx1K7WUFzhfnl+yc/rh4kMlmCDnZdgB+pPLASXvBQufh8jCHtErajWxniln6g0ExDbwhzn28/GdwiCobomniaZDBhkIsGAIl7L15s/q+NJrTHgBWYlGFkSaGZOed5KK9ziX5AP/1pX7tso54Ue59zQsD4tCnbp0fVrEuLxkCPj73NkP04YeO3t18zWS/slV4dtq0mkPCgthIFOI/8kwtzmCiWtbWIc2xSqvb/zFoJZgjtY8brT15e3RrmrytbU2xT5UrOjTl8SlvKo8TWWnJ7xNJjY6Gu5f9z2nQ1pIh5I70/etEZNDuBh7mQPG3Mnbw7xiP7571eoCZNN09AOllcv/GMgzJkK8+Ja2gwgdABGKt1VckVbjEwhGBLyG1aOSthFn9mMcFLOXrkHKa8ghmJFve0gqaK6uaJdZDy7/zGzXRP7K+VlC2KRPj5wDt/rahxfo+CBSHviG5H+urYQY7hf884nxrcWiLhdA6ic2Ixvd6aVn2yQEG6P4mQEVHksJO0BD772r9OTjbUBKfjzHFx7D5RYwn1zxJBg//EZtKXeEi+iwij6EkFbHMufxzhu5huT6NyR2e+XgrNH8YUfJNrtQJFZCcLNpGTl5kWgKpU5+EB9bfozuED53N0TFiOQalv/HDRgtU/B5GwF78JfJVhel+wp3zcgmdZMcW34+nqG8VOOK1qkdzZHWygub8isWdf2RVYRMm4bk5ISUSeR9IEiX1p/oKfxbpNZk4pPRhtA3yssLExW+IXBH0rLtuttDwz0Tgvm2uuNamwtpwOOjBro5fz/t2NXPmp6dyOh9zMKTegj8eq1XyuW2iIfjH14XV4af27TtvTtSst9wTvSqqju3zTx2Qa6y4ICWAt/JKmrkYdi/T8vf2sBUzaOLd073XOU8WfVEyjraHz9e4Dj1SdixUs6jvtYSwBbqoCP5x/edHOnwthPp3MbvGOajxsRIctLIvMDVGdBbbzMSlN4f71v2K6x8ISH3r1dYDsvyluHJob7JkTPHPbmU64U9jajuNYd3ChJE+cRr4zLNCeKwyiNlGd0YfqjVAH82H58/Y6Ew+8BlXLjLUfhfsoIl7MpbNz8haAimOWzQpJjGh6pD6YEi+c4v2JQPXW6GhqrAAA==";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/ranger/blades-small.webp?url
var blades_small_default$3 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/ranger/blades.webp?url
var blades_default$3 = new URL("blades-CKZYQvjO.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/ranger/bubble-small.webp?url
var bubble_small_default$3 = "data:image/webp;base64,UklGRroJAABXRUJQVlA4IK4JAAAQJwCdASqAAIAAPkkgjkSioiGTCq2wKASEoA05Bd/JebRzf2+e2YKD5mAj0ObZ7zH+bV6bv7n6QHVCb0fWpfDnybe6Ja3d3/heh38h/AP6DzL74+AFqgcgkAL6y/5H8sfNJ1R8gD8wOQQ819gf9L+gf/z+c76d/8fuI/rb/1P7p2p/2gM5Px0tFGNh/NKlf/lWlf5vgSyORhv2YECSkf433nX2CY9ihdEWhdZtloSagFmk8WVmZBisjnFiEesdMs/sQOTQbV5ZW21hnuD3Ddk+hIPhsrLIxZRch0DaidZjbqtJwA1VA13YUjNqyQy30ouW4R+UYjkpaxLftPKQHbOH69T9CMKpDHIEe2/1ln211Tt+/a3DJPXJ3WBq7a6kYJ4+chUxe6dtOM+QedQn6/06Xw8sU4g0NsmOs/ZpMbOFmpAA/v2GoP3orGvYff/TBSaeKIrwZnv+aeIPNqf9tsB5vK2y/+KzEHO/QaztemXwto0/CXeCHow4rw5xIPjpJfXlUXn6fp5LgvBFasDtSamQoaXEuRJI3t842dhEpPzLKcRa2nTwnOHNyz3/hjPt4ulM1KgJo0454LjHMiJIzfwGSXU+mmC7qPGwbG2o1B2rZsXo9CiEj+yQxsnfGbgsdABhBgrGPtF4bpFNtPiB5Zyn9OPjU+2Qh/JJZNaG7ip2zPwj+2DorwWlkaOda95PchqExMJEHatPfrPb/L3gBhEP0CEX4cdbra+gME4IZn9w75LZaMkKB+H0ZE16BSuI18xhI++uMcOmhBMsyUWWYQ16zChn8UC+av63xVY1GtqY1Rr0vSsFWbh7ad0VLGEN7PXnVfBJ9/otuDiP1Gm5yMQCrwXw8kpvkFwKBBqe9ZOEB8Y7WQziutxk6cq//p5l7ZYzJc4qDPviitnLstdITkREr3xL++WwZQAFkiazbtemMzVJynmRYBTXLo+6892/QhAzjPtdD3I5Iqrgr5HaHuNAZGT+OXU6daIS4VyrCOXca/s5t96P0B/wHDCepakwzWXLuuzotShzYoDDr3LUO3lTWdgE23nlegw9LMAgoQDOKXGgWri0XSoLMNZwSemjRf8n5/phnHXLoRcS+qexZqygM4sMdnGQMctv/gFBom8OU3QlymtyTO4Z1iDspp8CScar00En9zMv1yk6J8mIPLERrhEytrt8TZhygWrvjvHZEv/EimwelLOxLW9/aN/jdgId9t1XbSOu70uHTajbKpyWbfoR7I2m8Icm9kLIWr/3e+WWGjcVA17DXXrqmyVQocnEVKZv1y/7kTKCeSennQa8Bqo0/wmnmPi8//EauIvl2M4VUUgdQT9Zc/5wflW4VIBrmHBaePUPZG8bjMOXP/RJM9FqNG0Pma95ATknfSZ5KLKjLaeAAqKOZWaP/5h9ep2du7d9L2yFLtEk/bhUaxdWh6PPImqI/N9LyENrzTzuetDHMWhl+yq/7sGDFcx77s27XpyqN0VvlBTDnAVE6A3VAWfrPv43cz1JyvjSX7fXTPePodw2D7ZPpr8KvVc+Qaqx2e7DiddDU9wD9npqMUibIg4LPeqWl8Zjqy8AzjP26YsoX24ad7Oae0uxl/MxjHRnf5XHI7AZGjtThLSA3OxAp3jo6bfSp1jir3eOUhdm1+X4IDGONO6Pv95CbCfMIreM647Aoh0lUqpCVUaSuyUkCFjROgrv1fFGEWoxv5FhcmKx4Cv3+mpoMLc+zFgvUlrQryh8N6sLALmLWUcF0Ku/uQG4dsbuzwLwtUEfTN/bHV8z6A3dEj1pfWdR0/mcIZPdkW4G+aHDBQ7wajwnC/kDlFtgGj7TuPjs9S9+W8nQHAS993Sbqc76QvITAf1gBwBwWTtKEztC0lNkIgniDXc8cLTJ4Zifj5JiNrZJBotOdMXSmtQDdYQxHr0ZdSEse9lPsN5rgd+gflIhcLY6hk+q9FK5U5+mQ91A+PL+ftetWgVYHsDfNGnRry8ysif/zLzWePfMhA/eh//Ambm8Xo3SNhn4A/bjfRKHxcQ0VXwC7S7vbB1CBCi0GT3C/Qbsb+Y4kj0PPQwwFSnjrIi8g4O7TbI+CjCR+Sxz6Xf0U4XxmSaq77Vp1uasltV1Ke98Bjr9d9hc3tyK6f/yzI3ukqzxy92cg/HgGqrpx55sp9eCHeUMo3lfTldTalvVqnv32miSqHZLnShqiIPhF3/gUZlzX0J13d896V/e2ufPehi9PoxuR19xWYDE8FXh+9fDSjT16NHlE7S3e4fkyqDQ/AYZFIsi7B0nuVVSLtFQfQgWE8HpRwpP1uXbPXff0SO49OBeQpgJrbzbt9/RNX0+TvOxYUoKdbAGAXiGKU+fWqATk9bAyfl+q5ZmgN5QqnH5ktE3g8iwhaS+inHXJjHpJ8UR56fwL3ijMrHkEMYGtWEzMrDiGxf+lUfoBa1KE4L/hxojynYD+YFv5F/3HDFTeq4qcGULKLQTgcE/nhfWmGJCSjSeVX3+fUSHJN3CdsxKFswjA5C7kuzt1BBtzbF0JhI3VxIJVrLyqEZuWlaqyKWSJTKtlof5HfeBx3xro6+Guz558LCBMd8rVvlrFFnP9MXjZmDQ6r+F5rSs8wwJgo7JaTOHX3lWmHZOKeIWUIUSnjrJixixxTIl821LjprbjdjWbUQnO/ewymWw5QaK6z7+ak2Yh6gaBQt/NQaaQVNyY19oQ78489zNt29oe2Yz3S2ig0XR8QktuQlrBqy97/pIy2I7XSRFKSOyisZqmHwz9M2bWmqznQtPsqHYtCH83wgbGW/Q3je+lNus64aZZfPcueu+NdU22WrFX/QGR06kW5zUKGS0k+hylur7yT6c1KUB33RvNCUcDnm7H8SajxxYMHEaLSMS5zl4yqSCvx2W+k4nW8NG/KvTgf+KPtDgowBeRo55tCz4IHCbnSRY/wV1emc4AoIZHvVlVgQ94mocnBwpLNmviDf9VbIIdULSC+xepsaQ0At/WKvTrjKf68mjknzatLWHJUKTE4kp5qXtyMGCBsWcStmmpH791u8WuXIFS4Ys7a+KTxSdg8FNhejft8KwmtAJXkT1nc4eEfPOqA8654Lwl/53E4PU8OROvXTv5+IQ3mol8WhHGN88vM23jznG8L7wj1qHre/2KUxqrtgAA40Nj4niHbdbzbnvFxvgHIcu4heqc+QBQhch2haurWN1fOdJzsMm2T169YSO78Xcvz5Rb5ZQwhN2X2gypwkBmU4ihZxQawcfFRf1+n8DEzVM3gcjV6K7pRN5d3jtmAZqnj0ElXlsr4572CJJOJp4Rsoj4szWh/rMlmTAAAA=";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/ranger/bubble.webp?url
var bubble_default$3 = new URL("bubble-D6b2s5xu.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/ranger/fireball-small.webp?url
var fireball_small_default$2 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/ranger/fireball.webp?url
var fireball_default$2 = new URL("fireball-dUpajFSY.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/ranger/lightning-small.webp?url
var lightning_small_default$3 = "data:image/webp;base64,UklGRkwJAABXRUJQVlA4IEAJAAAwKwCdASqAAIAAPkkgjUUioiEUTS0EKASEoA1EK1+aBY/7rw5Zceu/9t6B/Ut5gH6o/6T+c9avzF/sf1LfQJ/XvrOPQK/XD0yfZF/aj9qvgN/YL/w5w12D/2buH/VP1D8hN091DviP13++flp5qvgfwAvwv+S/2/8jvyw45mUD1AvYn6T/k/zH8qrVKyAP5b/Ov9F5JPgYUA/5z/df+z7LH8j/zP8l+XXti/Lv7N/2P8T/jvkH/lf9L/3v93/d34kfYT+0Xsq/seYu6lN3iF+m2wsfxYs/W9+dg4AoMw4UQY4PuAXqsl5Cbn7uZmmzVmXa3sefF4JI9g1VFozH9sUcuZrM0G6bEA1Z8fk/GNPlbI84GVBA6Gx1z291sC3QENcdN7/oE0Ic5G1BxdLkn65QYgKf32+05hbEccFGJAW2jMk5vbDfOVEFTL3kypfbu89PVcZ5rUtwk/r6DphvxRcLCQAA/v3I//581NsDsaaJQEc3Af8+mDKWRY9pxyZDiOnVAzp+9tmwX9WGNCt5YNuEP6WRoR6SRCt2Ke3MKYXgf4Oanjh3lUcFIP+bCM45nq6u3/NpeJ/bPXU31h/BftZyEX7vb0T4WSKFHyPiadhzvH76YPQoP5tryErsJeiwN2Mn0kcIZwayMZ+B5Tr1M7Wkhjp0Lgm7Ptf0p5UB5e4j/wpBYLZ6U1E8t1zcNiRTif94uZ/zldIIGGuhFfE0+CcdCGPV9jRiytanwY5ySvIbz/eVbb1jzwAt74t7URF5vR8/h8o8racU14h8DmF3iXZ11MIbCVpvfeTq86vaNe8MeFBpmfdy1XQi9Ls9G/oW96kEvliprjb9nBrsZd1LH+S/3DhHKjJowoj7akcKhSfiKijHf1VkJhOt5o3eyCGqTLl0IYPk8jROwvP1rPMJRSnZ7fhhZCH3YfGivNwRYvHf/uCPnjdlbPY6XzM9AFUYI2Enls6CA+c8YlCFZSAzhANglSUrw/VAVlbP14lkGlCFgqUzQ9G345OIUKCkubasqBSXjwnBzwiI7k5wChHVwCJXgiWnZnBvyaAFapwFhJdcbYH2XxC+KxtxGwHzkNe/9zG9Z8Dj//lanZk2wdeSrie4Td/eUgIM4NJnlfo55f14gHzXTvHo6G4/qHYllogPYZSdQ01UiPd74UnZOzDFyWy6dVuYyEfMInK9x2VXVms9CZ0vVf6EqgU+SqF561aZq4BTMlEIL07dDXZTZqcJfP9eSimyr/PBGjtuiaWW+hxrYFUAz4BlvJ6hPMO16E65BE90JHpz0lrRvR43qv8/sesC2YkgGGSvBp1/znreoMsQ/Q/74Ner7CRc/Th/ipbFjxbK1hSzUXR3aOLPPxI1mq4hNFzrkj4Cgs+2kZDBF02mm/pbO2v5Tt0FvUNfH3KetkVy73uLIv/VzorHhN5ALadfeugNycWhuagCr4GyacqRgdzARUmYv/5i2F9bPR+8bxncnXsq1GIY0uS98svz+cpr/3tLhj4cK5WxJtWC010mcCQ7Cb9d7h9J0BpaykHml1msPTvzlVKYoAKNZsgHbXGACc3A/LZXJNeorUSKKBlVFO4tvQeXCPypfgGuF5n304A37XkPS7fbVSODJUVWKYN0IOC4+c6nETsYl888myzDZCSCWMUtQ/ItPGMWP9iQGqexnY2wWW06AIorjJb9qfHpL28xf2N4Z0qx9X+ZnRBi05qw3bdLRWyYPO8rYe8HQQ6FkXSLTh2iQ5bsP8NthWerzdwg0vvj10sNEvbxicMaeWFRRrXT2l7tRe1aPIONWAjNl4pjgJCOTLY86pPn/hn3K8fW8qn91gko2S2OqPLpUful+ugN8xStuelklfzz4tN3lDxwvP/ILHDu20TojgvXG3bSPs5uygfrsgRy+DowJG8MmfM/uMj2FFw3Z4/WzXU1sUKwjbzv7JDJf7OgCFRReC3oQ7/GH7C+NYqNaU2/fjApc9AlHj3l8F2byZK3+KXQL1du1hdoEZQyohOsQCrY+LanXvzmtra8j4SDPsATJSvZ2bjapV13zHQmIDhl95t/u3/mDfkvXqn31EXC+W14+S32nRfwa+iS0D4QVD/1a4zPFft4jOWuTxCLhf9q1zMS616IHJF1rWlmguoACpDoyy8Ds8UDrOlD9KUXen6AqAhU9/+aaw0XyHByh72/LnoKbPeNi07NRahy+Ae/kAeX8UkeAfrRrYjhgOJGW0XIYhn6YN+ALJxDCKVwQX6D18nBj4sIzuNi+CfoaycsDdRzpVhAZB97UT6YhVO+rkS5YDMsOL1E/0oMi5bQ6OpPA1SYJAj1Vz/yH9w0hjSVtdxWCmIsDwlyQuHNTQE1tmGZ8/US8HlirFK0OXrFS0yu7Sxc2OlVrUxZc3p5BydJtOo5MZ8ejRBFqbzvmMeuFUi/VP5DNB8su+u5Uu55tZdFCi83w9foImQB8i6S7iqHcQhP3NL18axO7u1kxaEMfQLZws/4/qaRQ2rsLC4WAif8RRhp1u63qO14Rmg41AqbK7livYvi5w18+1S1mPq8P1af8q/ykRaVvi44C5JDm3c446S5oC+mU9lple/48yTattjKRzK/kkCBTrjeZ6m918hv8n/5I3EYOU/xMFF78GdEtA58Gex6NbCGSy96bT0MnLxa2YaUCNqaJTfgHYi/+vCnAjU7wTUSn/+R/dl0+h6P570S/vxioK495I161XpYZ/xvCG0lSXwnpVIHfbGqe7EZSSPdJS/1RxbEPFNGkeyC4D/DVwHovykJ9y0csBmquitG/4Qc/waiUMNKfg6VoPwBcWkbjzOnrpQRM6umT6FeeVYP0ulI+94fxHm+HD2zJ/a//8qIPLp+i+JIo/x5BOIBUK3Y8qI/xaq/DgQXalmjvhR3q+AZfVQcCF31c7k7+eG2YcHoSxBvEFy0Vv9nMj6v+7etsoBs9hA5tjZotX5xon1bfCes5GCNW5GqQ/P+Jyqi0EUXMd5ENz+jlS5nj+g5yzPnSkyPiGSFxHXxpi+Q3WA6mpZHB6QnA6FycDrZe9+/fx6UpWe5jXdq8txxdh2wz/cDG3zPqiv3cFdej6bH1Hk+3PrBLKbaC+xHAalbksOgAD5rUzky/LJ0Z0cwa591dLC+F+79PMVCD9rfTU/+NRpnMgpQqjAAK/69vxZaYQAA";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/ranger/lightning.webp?url
var lightning_default$3 = new URL("lightning-RfsAqnWy.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/ranger/nova-small.webp?url
var nova_small_default$2 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/ranger/nova.webp?url
var nova_default$2 = new URL("nova-xbPICl6y.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/rogue/arrows-small.webp?url
var arrows_small_default$2 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/rogue/arrows.webp?url
var arrows_default$2 = new URL("arrows-Cuz3pIkv.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/rogue/aura-small.webp?url
var aura_small_default$2 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/rogue/aura.webp?url
var aura_default$2 = new URL("aura-CWVSck-3.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/rogue/axes-small.webp?url
var axes_small_default$2 = "data:image/webp;base64,UklGRo4FAABXRUJQVlA4IIIFAABwHgCdASqAAIAAPkkkj0WioiEQyqz8KASEs4BquDxpHrbbfdjnfz7wt8VXnP2s0Bfnb+L/LTkT3hn8b/un5VflJyuONv8p9t3PL3Iv+9/KrmRaAH6I/43sp/z3/P/wnnZ/NP7n/yP8D8BP8m/qP/D/uXtAdTWNVfzAhlbG+XQuHowrEV/2liwJm7Mm78esyOjP91LH+OEv7eKkMOyz2EMnYQFiFd4LU+evRkb9kD4ok6PTug8kbryrrfGJDI9iS8pLOoZxkPkv8/qCXWN09UgbFyoklnLqLiKzvS1pdztzQH/xt3BW+el2d04WzjuL8WHu51Q1Z+17TTFMQwAA/v1sO/9faeyeovZ8gAO5ESAKT01j9/f4sNitzoPyD99i8m9++WTcJGm3hY2QQ3GZOn3EjYf13M+/ap+UKd5YHLaSvdUU6FSioZGVsb5fGDkSRhgJVsaN9v/mpMcUfHbsyz9g/hxoJBAwlqF9f/0QfT3eOawvkiP0P1nzs2lmideEwClPCzgeZEYhJGMZKN1hB6DwkgAljPrg2xuzILiQBuvipza5OPQ0ZifkXTeED1+ifsonkG+2Jy+rOQ68rOUMmRrDx8pH9EVUAVyk3OU/+pEB3X+QT13trtDwr32W9daMTrvTnzjRtUKkRy1fbY12wCyyfoZXO6HfLDRQAk6yONbkcsf9OUyQJQLo9l6fVWnctz+3biLamr0Id+riKejsd6//E4dqyHVZ+JCQihn+iPOu2kp1BxjmNQ4yLRemH09Qi8Bfp6obswmSehF3ZPyKpBeReY5fO81RINz0LP6Jp5glbHA4Ra/3/oIaDKH5kZ9zICO+EM8P7M5F9Kx+6pV7wSj//BawupbI+/9S9+T277lxP8/zUv9r7yxcPo0yQavWnS0//VfPqWX3bCeAZqFDtyGvln3a8ktYg3YwSFEaZpPd8VA2/zGEG4mrF/+t/RZj0XppPoEiIluxtG5Vyz6hVbCi5k/v62qCyGLzHinxcwXV5e/t7ZG613BVkePIAek+TlO1mRsAQ3NrCdHB/3NN9b//BZAbyrnM+GWjYXhdajQ3zHzM0WFDli76rRPjjQgg9EBZJJtyCtnXz/mVnJqNhc+QcD2jVD43KF2qhw9PXeSimHSZ/esfJv40bbZFS2i4rlEMJpigX13vZfI0nXJ1q4lf80rj/36UQGa8FkMXW1r/vrzqSvbOZ2vquOEIHwpKRnwchU7iNydH+Fiqyyakhrbwm/vAIrC6N3ECrm8/77BWr9ds2QlDOL8tVJd+1K+jzW0xVX8K7mhAVdo+g16RX+tVszXTVdZAWIjiyvF8Xq2rPmKZiK+WduXb9AEEXTs6uiiJHtD6JTESbjFgeFIoHus/VGDPYeJw7Cr+R5rqI/oNq38tYRUuEa7k5EcH7DyA/dIPwP1IfqAlczwZtYoEa5D2m/scT3u/la7FyEipRJ/PX6b+x9CHKYYZuD5jIe7FDsmb3w+Rq8deX9MrMnIEfZXAbGUxM+MfcDdbTzvfk0mf7VoCRo3A8OYSfYNtVgG6RjYLutuS/DlklgY/SbAGI6KDdYt5ADKj1ksm3vBuk9503BvjOuKXkKxz/36sXx/Sse14xdxNHIFbsIL/KUAVtkWYKuMEwA3omBoV2lawp4+XXyhsxDPU0pYfayqYzJ5este9kEds3fqqk9kVzmapM1UYfdquPZaQDTYK/4k0fgx3SzzCPi71JsPza0dFFzCRTZmRm+22YIJZBN2w7j3zqJe4yQdsv8HS0V8GemsuRxPER6UvWF/5fi3/ZIYT2aEsjVIAY8XY6Ht8a6qYtBe3uCJHYw/lpJkyq5smrrwKPZjRLG9GCml21aZuuqlJ7QcQHvo2/73JSysmBQ1CZQ2GuTQAAAA=";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/rogue/axes.webp?url
var axes_default$2 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/rogue/blades-small.webp?url
var blades_small_default$2 = "data:image/webp;base64,UklGRpYKAABXRUJQVlA4IIoKAADQLACdASqAAIAAPkkejUSioaEVS800KASEsgBp5id+U822uf4X8T8SfVXlrc088X81ewB+pvUT8zX7Verr0gH816kb0APLU/cX4RP27/aH2bf//Wtfif0X+L/Kjl+9QeY/8f+9/43zb8K/hFqBfif85/v/5h/lvzXeZf873MHoj8znuAfql/yuPYoB/prz5f+D/RedP83/v//g/yvwFfzn+uf8f+6+2T7Iv2M9lP9yzrsbWhOv+w4itX1iWBLEyUB7khFY7cHvwcoPm3xEjNwtZQJ2ickxEzTUIAAY069d7VvWGcSGF1+pAzEX/bLQ+y3qNQdclBDW/fXTpENfKgOF8nb2F8Wcp/Ys+Ov1LRQE/cr39FE3kjn8V+VM4vO7z1lDwD43gof4EyTP6OCbpveFliBaohnsmbdVPxV+X67L6Sd9SQnseTLmn9tkNG0zuWBdANLL2GQXF9OZC1f/Z8t8PFw8MOqTSZyZZnwQYscAAP7912D5JsZkqx2oIXYr7BkEeM0cW/1vmlgVz5UMz2LaVHmWeJP3UiqF4SxCYVVGJyzZKD19lftvaMFCLPmEdiPlvERcOji1HYz8Trw/lJnzyDB+ql+wl14jv9ZdnSYNvyjbATk4Do70r+xrv7PQeWD8j3tqGRZZegx8+7it7iJp9A6Ot+jq4nE3j7RabSMbPg4PFksFjq9EEycpwla76KrrBMbiKPzyhRVog9m8IWXMcgiT87j39I/8NcuV6Tqq7wqcwAdYnT4ptfxBrUWW8NGMT4Wm+6pTUJFuXoS0de5D+H90nfkgHp0dH6goNmSiNeDuy7kV179/4g4IOnWkQcn1gVHBymzxH/fedVxE849lSv+M+5leKnEo8WzaBpf8xAC7zeix8rGd18DqnXpEbrg+PnOPHN7+FkREvzpakHZ9BVZEHWZkjKS+F/xBIQNjBQe7WQwvIvcglHzU7RV6ybEd3c6piCHhDUF6pGBFDkFGeS3ruXdQc5VkYUZKO7WK4G7CwpCAHgR7p+MPl7gPx/cL37NBvu+aG+fBinBHSQ7bqF6Udl+/7+yeDvsT9dK7HlR/zDsfM1fXnbKyv3BLUYppK11ctZMTi3t/EVyKjjcfc9tFDjmhuuW5+fr4Yh2MIAE1412aJPYs31rQRMj07GZqJuiTrufxTi/KyFPsSSu5Mj15VbhrQ4xRn43axTvrDvD6YKC8wPTG5h0R5cYA3nzW2peIsJPbr8imOQQ8JnrdrOAS2NTaGG3pAloWaIlsB6X/FxPoL3O37/HU3ksSBnfFNBqlI9oDxo00m3yoz/WSi8lP4tUCiTf/pHPDaSpofbEnfnWFM2bW62TEeQSvgLCKCiPfrAYJ6N3XqCb2X52uyEn42MpZ1gRYasoEraHRqkXnMvpjtaj35oF/nzZdP5zuuT1l+pWpG4BVz4fN0o8u4FxQJRvj88CaN5Xg22LhrLIxWygxjjebY+fAX0JXe1EFezrj80VrPR0Xyx/2so6jIvd1znfqkAX1C2lvCafWS0auRK5qa7SkIKt+DGOmw9QXUAZ/Mp5es4ZhNPC8OS9Tt8PCv26tAWMk5+A+ueJL4AI8gLAyTTUwe5LUnpeQ3+3s3QERdc7FmoCU54Amtk/ymptqDRYiZP54rn/99Vsvthka8HsJvrfs7C1Ao0a+C3X5FdcYwy76pSq6xW1yRd/PooE8lhn1qSjpYqBq4iNi/g/dEzFEL1IiRLG5TyLoYMuuHfWnTTvAzlkckEOA46SVE++9lWWYC6hI+OV0YJ8j31Ng5RS7+X4q1iyszWroOwOVyxEEGuvu8LpDkHg0lK9GvnTpJnXBYb6t5Ov0LsHePPPG9v8fXV1WXSl0R3FqXlB/8XdKxaOJGh0asVGbgQdI1/Em0KrmMCsiYoSeaik5oiMHFMJRwCO0kCw3UqTP5Pv7OF+PiClkuwXwoQK+LnH4a44e8HVXNnxPdFX3Hh4JuD3pjh5/9A42tuurA9yC6I5DBc2wDSnqlG1c8BeDzjJfn3580O8/3R17GVbEBCyaz1yTl6N8Z17LSEXxPmQYTdL6vDxeCUPvE20kQk9Q7/qX3/w8wqWC3QO/k05HhurvmuDF3eZLikWYx9uBQYPkNh2C8I/vj84hTHHKtw/xpDG3Prwt/7oG+tUEQ/fxb7pC8ebcdN5S4vFn0x2Jw8wXgmDpigo2HiwYNfF7s9gHzz8DCDUiGlkjQbisImHKhtJtF+hWhGRDOpJX5LDELUupLP4kHcOt3P9x4YrZOPq2pYrjmTeeYch/3cNDfTnWJzr0B3P5DV3iVXh30Whaenu4hi7/7U72yu3UZNvF9OKxKx8qmbZn7ePEOthNeTjd8h6TelRVt6b2jnSqR5QyQalbogUgMMLez0P8XkoL9vni8REiQLoKAIy9PkLJTQNJoxjs4orl09P4O8a8xb1lOGKAga/Xb0jY4KPb4BCTqfFzXvLIZZZYjuGmnR0B/P3zTpe9WRO4bCt3O6gZ9V9BP50KbS1ZLlBt3b1raX2Rb43fgBnkI2x3zxZNXh7qzveyuLYrYsmkJdpzYoQih5FyV2suV3BkATyTcUegbh78/k6jKqbV3sNVVSB6hLbWrvpknxptkvDlfAJfzHF96SoRFsrzuq5bqxwouWqpumT1aHBpr23tgJiUA9NEpFu9zQNN3YWDSPss8xRdRw5TS5pDSiNig8wHVMTnBzaGi6+ozRqkGUHajnA3Mz0/VHr67c7doh4bY2RO4BmClF2w/hMjSR4PRb1XtpZeF0F97/4nQnGQ7OmtEGRAh6UdHUUzQFLXETpXs/B1jD7clot3YYbQEJuBZkIw4Cqd7YmHZJkynYltx++WNAEfAidjHn0z3jGJGw8msxe1FsLmNzDF66+BowoGa+9/Qz8o2dIr2h8mcHRD3Nc0VPMgVxwQMpBoMQDOqOaFLd+yztZ5X1a/40ryR37LtO2o3F7CsjNiTzaabqUznI6UJoXjbMeZgvzkcoZ1kmn/Th48pEZHShPlJq47rABpee/TP/5hplqLxGYtHiqMiw6k/Wyht4GoERsqXHIlwESxkrWj74EvGPI++ppQQUObT4gGfrAd6J3HJvpYG8Es21coIKD2MiJH5YA+Z5yzsVkIR53K53PT1XFx0/5qnwLOUaudyHdmZXqCYPw6FO2og98PkGPYt5MQt+et1YMk0Dz9r6d8vLz265xQ7LR6mQGWWV8nVz/WVF+OqM2ImlGgjBRtc5oIYYI65u7+J+5tOvdze5HOlST4DHr/YqYSgYpytsB5sZbSJEWt9nE6btH5o4S0tHUPEsXMddf43qGaTyNo7ExXMrOHPX6OSSHC6QnPaQ1HySoEQ8zrJ3PzjC4GEH9XYgm2V0Vf1sQjO9WoWDv8r74oDAeC35xv/pSYifxNf/JR6iEgZu8lqX6StKMOl3IUxQl6fmrHKuq+dVCed+irPj/GZAnymbnGDQxOneOv5F8JosfQWZZbeM9sp+UHRW1eHboI617ewIPh7/FZh+baB/x4Z9G2N7hA5bez8NXif8rgJCQx+EiU7DIpChZNMGh7pvV0pzNyI6z1rTLPoLGPHoVJ2e6BUDxX/+l0ECDDf/mEebAAACm6QAAA";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/rogue/blades.webp?url
var blades_default$2 = new URL("blades-souOfC7f.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/rogue/bubble-small.webp?url
var bubble_small_default$2 = "data:image/webp;base64,UklGRpoFAABXRUJQVlA4II4FAABwHQCdASqAAIAAPkkkj0UioiGUyoxcKASEsYHmZs/jf7lvr3fjD2vznsk9JfiLdMvzAfsBvgH956jn0APLb9kv9r/SZvC79JZFPwtFHOdkUvGlpZcLv1Ff+H+1f4D1AfQ/6+/AR+qvWz/ar2ZCmSKrNPs++2qH37Ig82zTsEDGiGlLWQ5r4w04D1j0MRLzuYqfwrath9o+vEert8EDsJ7//4H8dMRLeep79Ndh41Qmfz6CSMsJt7Ir/23gMDSc2PUDnttymskaxUw/cNUqSY+QfdqwDSZYuLuMT7m6J8IgSrxGqvxco0MhBg3bL9u+ZuzUrVeYAP79R+H66p343af6pLfDh7u+7+BHf50SWKbgJXrGUTGxgjg6p4c1vPr//indS8nsn2T3+oDRJa1uZaO9xr1UVxAE5AZYD8f6ZbX9dbQaB4wKnppLMH4ijqt93DRO+oRQWz/4EZgLTDeARBfPGo9rOwDknTgDuwCQUZ0r4KmHrhEn4Uu05vxbg9q+ip74BrWc7tWSPyyC3faUO4HCBHqTWaYKmEzsVyZd/PBhx5Mz8q9xxtDgGl7R+VyAR9o4VUt+wa2RYn5OnGFiMS3WyeuA2FP+Y3j+68dw0hSmckPQfmlSsIfRE/dxwulr7rpbuGjyGHZ1B9SlnjigGWxyRrh90Iu2XC9bI5czePZgVWzaq201ByZ+BhxNgIVNvG+UDNYMQCX+Ivek/ysAEwSjhxxib/IRyy7BGeA0NiVkXUz4hnW0KBgFB+VK9anwZ85MRiomEXnagcUxHxHULPo6D5naJRmLiiUt/8q3MOmoggUP7+hTGAIVtwVEx7K6Y5E9gaaR0Hs491tEl5gYvNcWPbkR2dAnKDtGImOkPPQhaGb+T2oA9hL2lgw5Cb7ZEgsPB5k10JFceQXWV3MV4SL3nwIq+yykemJXUTpDylIKCDY+yHL5j2mFFRT0UjjqbMmC2ctDQ5AvDJSpYtZFXx+83KB8miWiv6Ka7KUxOX96q+/b+F6E72MxaXQnenRsJ3F8PGIT6+/acfdFJdcA6B75eciM9qf+JfqvGEJAiVenV1R7AJj05gEPZkKz+MZ6ZxwkThwXqhBNxGEXJVPzbzTzR17OzIiFeHnl7gj3Th1UqqkScFVXPyqB9+RXa6WY79Ym4p/v73lF5Si836D6P17/Ba3WhHrDEBgwXLkH0qfYEofKjP2ebpKg9rZUK40GF+A1Qmj2NBV51qd34/VDQej3//UI889uqLxcUP50dF4NtkonOHSKU+6lnf4838gV3a2Aqf9pTp5Az5i0yyn2EzvT2F1rkVvMOe3BAiJie2e7Vg3SZcSbjIKB+BstT2loEThdDsYJYSXtXKP+ED/uAR9dwl6sTK2keq95x+6Nsf8hJFYnEXni1HXTR/6NagcyTU9hHqMk6GX4S6au7NJPD9XZAtdfkycvs9Y7nnaWzSX6f4P3jpDiqD2aVFI/eQWbH2gpkJK+1tdCpjBWTcfPkbgwLIH1bUlyWOl9qegO6sW05X9YcLugmJp5ouW1GsicXQuk4+F94FhM0bB4iVMWDmStYlB3/w8/drVkMe+l3st3YjPZOwfplitOpDV5fS/kT+J2cNs/rvE0QIXW6a1xCXYwQGn5GZfJdN7xdj3ISBoqx9ZaKzwjSuSg02A8uphH8M6E5Pam/70H3rj25AQZCKpol6OT2ghOT4iziyzxhFqa8iKV1V0zDc6T/GWcHux9E3Xs4rq5e6VAX7dab1Kyimw2Fzt8yucexuPawvxeXVSQuB031ookFSk2+VJO6V01dawiEH/mXcM35937ohhphE78xDaEjWUx7uUI5Z0f61d6STOJHzxi8vfO5DrLfuUx7Cr53pLzPnW7337DNWFdQ0bUkZiK0sVfTuEPNZKgAAA=";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/rogue/bubble.webp?url
var bubble_default$2 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/rogue/fireball-small.webp?url
var fireball_small_default$1 = "data:image/webp;base64,UklGRjwEAABXRUJQVlA4IDAEAADQFwCdASqAAIAAPkkkkEWioiGSimyYKASEsoBpqj7LK6s3bE8Rjpgc8V6EPNm6kT0Jf2A60z9xMp/DE/ouEGV7eoOQsL76BvyT/Df933CP5X/UN87/ZkdUKEZPHDhp9zynMP33+GJAH9HNfGh2uPJNfynCbWBLaOmHRcoMC2pLUzP6tEyvLmAhQ+qNBjia3rGzb9+G14oBpn3ADK/955J8Rfu9/dbsFoZddfxlcHfW3ZLiKP4KnsE/N+vxQCAGX1PdS/JJlng4AP79JRLp7IP7NqZAqRSPOwaIfwfZk4RbB4qQ52c7PXcQBN1z7Fz+2esNR0y5o94rObW5u9mvMPITn7zTji5Qc5xgQVQHtOTw4NPEdegbnbYOR7oYUSJoJBQNnBXVkaD937/mnqjvF92vv084fSknTaFQ4Dtpf/pJ7OEuzyY188up6XZ/9hjhpzCpJjOEFZRWbVGXjecL+dQ29BZ9vmd6NwkW12Gnn3pned9lqpbVTGeYuLjee88N4Xv2vDH5SHwxhd3U72aafPQYCO9H6dTRUIfhepSSIZau17ncF2JHSrtaoNvnH3Pd5zaevXP98Kp8hbBgVYIMAba9SOf8j8aq+/4teasj+7yGT+S2ex0eX8TJ2VR3UQfSYHpHiYrLvUwONAMCPeW9XeUxTf+LkbV/+OW2WBVtG7YRlA+lXH3hCWPuZ5Yl/sucbVA3L2LDTv82lf/Iuj2Z5nBOcFnMpB9N/WkFKNqDiU+J8xrCO6J6i8VuZoo8HKdoRIbjO6d3TazVfQ3huaCk0Xqu/jUmVc0ACPSgJUAKB7IvsDAP9ph1oKoSy5epOD8I+GneyfUla8ceHWcvrUUxX9P8Nb7Cm/iV863a2zIy2z00Biplqd7NCB/6e5M6H+vxws/QLvLs6bk8O4QEhXra2OJ1VySEPpUhudPx2p+vL5FkuEB9mo2k87we5W2iZBdPpJ5XiUMSzj40IV9by9q2ZreONZz9y+1BNNC+6FFpdoYB7ld6966VmxSnY6evEVHhQHK5eegMA3xu8QQQwSKhnGGXYqeJiLqox/fcJBj/F4Rm5LES9zhNdlUwDHy1JI5nhi5me9f3sLcw7X4l6DJjJkO4GJ+aOHS9/eIR/KYPgaczdyDfDpKBD71TQKK7oqsBU8i0wfqPc346/84khxU8jNLQp9GcUx0UDgWrPlfMhFlaKW1cSIqlHLYv9VwxUCBZ1doM1Rp0O+gGfUZ+irykZTSbQKLuFl3B9Hi6pT2LP8wXh6BQQsR8GqXrzMv7OO6A8E7bI/tjw3QJrK17SkgJ+CqSLfz0D8ujPL1tiTR9F+d13/vlT4lqfMsR1X0L7WeaEP/hldOknQlnLnCtaSNjwdADdisE4A4Q1YzerZu+fPfHo6GY0b7y3AJOnDUjUV3KLQQEo4geC8k7IVVXySsZP4AA";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/rogue/fireball.webp?url
var fireball_default$1 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/rogue/lightning-small.webp?url
var lightning_small_default$2 = "data:image/webp;base64,UklGRvAIAABXRUJQVlA4IOQIAADwKACdASqAAIAAPkkijkSioiEUCoVUKASEoA09YuP98m23/3HhDLu/0n3M/Pf0xeKX00fMB+t37K+736L/856gH9S/2nWfehB5Zv7M/Cb+6/7Fe1dqqDFf8z4a+UvzP7b8t/pfzK/jn2Y/F8LvAC/Gv5r/pPyz4NAAH55+yHG7pj9ADw7v9r/If3v1E/nX+F/7/uF/zX+v/8jsbej5+2BlxXIC3LXHHkkQCqVVe+W6czRZOOpUmKd73FwJ/A99zSoKCQ7KvOh9oNkBzHkrO1eQOSTSCnlnhwcSle0fYQN7xUlcwveMr/WFwNr5w1Qv+kJAo8EE2Hky9lp7alFa9Z2Xb3w9NvkodoGbuX/XuO5Lchilc2D0hXQQLA+UMJlmdRAuL05u4WA02Zxa1s+5nWXiXvAOZReyNGKlNBbtvtIEP9ZKH1W/y8LIMf6aCC4gsgAA/v1gz8vylO6vQSQdsEVRMSMAucgNb/CL+Xp5V/+KnvLhqhTxRDVB9O5HiLXgqKdRWiCoune/OL1U0cMmR9gftXeylxR27ebjsIUe6/hZ7QnpflETtfWEYZZl4QeJD/98DiF/XruokiF+ZQDLmMujadFVipNIBXh8xnhhEp6XgYdbRYIUXfCQEdzpJeOhR0kYxAr/v6IC1Nd6qOnWhboCSB4PvKVUJhOpNd0hhNp9KidYsKP338+wU62Cl6rTYpsxN74RWvtkpdWw+aT1gELmgfWB/z/q+H6o36YeYdQ0RYwlBFai0WoY+V2jCNsqdYg6H9N+HNgJPqQjeS/u/jPtv/KvyfbdtySgBl9cFyAaqoH5H762Ep3/GfhAzhlNM30eSJ8iaPmfHuK+cb0UuajQtlIrfnL0E+e2pWp0vqNhBNiaVp1qkvIolUQD+xK/3vxVjEQ8NrpkqtNtEh1rk1n35RRqn9uhjCsOfr3Lc/U9EdOYd8WO9Tta0HeWaaeeGrZJn5pEkU5bORZJJhVNZDuTHFW/whZSY0EBgJvRIuuTLmOIwgNxl+wo6iUE4t4R1tTCjidItSAtxJsDOLhu9wyZyiWCq1fEDn6sQYKJk6If6LZ1nO4RIeyyNX7KHU+eiEmDBDFjyQsFg5DhH9bwNrgfRTCaok0DiPsg4z8QvAtovjBoUW1VvVk51dS1b9+zgkuWQgqXJekajpmnm51kSn3bISJvv/Rb599h033K5fx+VnzEwoef32Q5tEj1TNm7whRLBW9zHjev+C21ebTVSUk9eXle75+uZmA6XGW3tLXVNI6+u3tUL0p3imBrZOpnNqlLDmWrrZ/zuO5x+bGixfZSpdNbLDm1Kn4uxUbNMPLCT+ugdj4kmv8TLTKdviQwyN2Ax4FOHksB6Z2+Gg9jH2y3FGOI9CZbaZVoOTl+kXs1FJgN0DPGprIpkigUsZ+2EUzaCaWhfXLShi1R0CkSvFr4e6vumP/Qu28MyutU0V+3QABp6e7Q5nDvamZt3v8JrtHmGzq0c1WvWbwbGVzDbJGrsULR9GEr16oEj2CQhL0WcjPo8ycsHXQAiDhS2EZgIWUWkdfvUwwvCRzf4G0L6hLQ0xq4rOfByxErKiRRVP3T2sPk4xSkYwxeSe1I6m2ufHEo6yBf9mZ+ZO3YqT9dDQclvSU+x7pQQf9dNQwi/dOZnolrHOui71Uu/1u6yy4fI6MVFW/ughqtKz/aYfIp8rxIwS+dVyi9+tA8dfA0PedClbtnn4j0/kEEx5t9sx4rq3sBDO4qU08X1LPz/WPhrdshsUB7ipHLGiwUvTxYZ9aYFwTBUY/kl4UG35XJQdJch6JVIEqJGvwVSW1K2Cc8A0nHPr6Tk/beN3s5qvPeuC4l1+zcGmX+lwkVFF9Afnz4rsoGZbbjSyOLbw/a4CzWfK13voR1qXiRqZd1bgmQvVF9H1HmcG0U9uFIIo4TVKEhpipvkrnaRM8zz9y9NJoEaL6TUoY7v0Ps3Vk27QUuX5LNJ8rpsck4E/e3Zqvzu8knQ0sQ9tXPL2eBteHQ5vo5KHfnTBs6rl+hNox8bMPTEaxL0XO+qhTn7PKQBHapa6G87vJ6gyT6vhmNrX5WKg+s0dsssk/V2kpC4Qadkw8j+asH2vTRLrHgT0gpjlmYbL25Wj54eXxdTFL6bn+uxhpHthc1v82GT17AxMGfrcXjUoaI9XytknK/Mh0Bv5zLCJsmTGLnvsfjEI7CjmxuWwGM833vs0q9dHrv1BN4YEC83NMV3r/9tDnak/HrDrSS9rOWoEp6C7P7ktHGLMzZsIduJcAYLrJ48cxO02uQNZod1fBeLqqvbthxNs5fQqlxX8PfzdFV8f06T9DwZv1R6Csv66CxkLzqnVAZrYx4zvJ1Xvg+WZcdTYPtDRu99QXtj2zHNrxk7+eYbLI9e0kA0YbCtpIBojT6LxH5IfAw6BNxykxvdohWTOb0z85gz1j2HHJ+/9/1rsAaBVn8I+zjabPZUo8bVoJS7p6Ue6lg0pVTXdViP4tdiSD07sLFfS9mvDyjXIQ5dSL5Y9TAX+dMD57i3e/S+lYtd/PWX4j5ZmwhcKz9mVre2UmAHGaXk/pcO4qXTVUAfs1T8UcMfvnaIX508lwW0w+g7lDXY28AI7lLT7ni4Xbz2E5aIm08s7RQZqJz25wamfxAzBVjZx7cB5w1Y3jP9qJ4hJzPC8EZkNmY6Yj57Or+JNpt44KdCh6Y+fC8KC79PUpOWdkxZE8nZ3gNQLkRRRFDONF8ViepsPlXRxZFiiL85/hzjOGrVIFosvIDK80rsVVnnvM3GOIfZwnPlE4S9XSg4o+W7VbTYk1ni6bWvM8t28ZvwHX0Zsd4EjfyP8cNXrEPBm7Wxta7cbZ46LGAhojoBRzGqDihwd8d7R1rtIMhiZb7Cwn8M0wLc8+Vjmdz67sCGoU2nlevMfeNU2mAGqGdNSjkZMN8dOrqgPb41oUE7Pn39d1dk4dTxYvHrcfLw5M/7yIAZW/9qYpHI8SHBWXIlUPZlvuboPa1QBxrVgfAjKCOr/wIvZXY7kh6+Xmiwc96Pswr7Eb+/V6aU4nLkAAAAA==";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/rogue/lightning.webp?url
var lightning_default$2 = new URL("lightning-BCdxu3fm.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/rogue/nova-small.webp?url
var nova_small_default$1 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/rogue/nova.webp?url
var nova_default$1 = new URL("nova-DJeAXg50.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/witch/arrows-small.webp?url
var arrows_small_default$1 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/witch/arrows.webp?url
var arrows_default$1 = new URL("arrows-DezIiHN1.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/witch/aura-small.webp?url
var aura_small_default$1 = "data:image/webp;base64,UklGRlANAABXRUJQVlA4IEQNAABQNQCdASqAAIAAPkkijEQioiEVDTWMKASEtQBpcxc/QNXo7N/E/RZq/918bnZh0f5Znkf7Z/yvQb6hPMA/VD02f7v1F+YD9j/Vh/xn7Je4P/A+oB/aeoH9BzzbP+57IX9o/5H7qe1V/////2+nS3qm/zHg3+JfJv2T8pP7NzLeePMT+P/X38H/cP3B9X/6/4N/C7+l9QL8Y/mf94/K32rXkWiP+v9QL1T+h/6D+0fj3zl/W3/N+4B+nn+q+2X5U/3XgmfZf917AH84/v/qr/0n/i/yPno/Pv8L/4v9R8A383/sf/H9bn2oftv7PB7skqUrs8bA5qp8MwcfiOryrt060XZwadjvXfGyUClh3ch2lcxSiW94/ZrybH/Ey4/ETkVGMMnQnnPZX30bhmsL32IATEa8ip7ZJimetKeuY7vAwDeKzBV/wzdnEyRjcUAWeWv1UELtO+Dnh5jfVWIYrp3SpERWMgEx5VOj2QwoeM641dYTL4jo//DBa0D2XfQRF4PChK/ZH99ZsyQk57We85mX1lI5aO93sW4J/dJ782zdnilAYX7BQnqTpaA4rQj12Gv5SAAA/v4k/1gBnrZrP0tR8JlCacHGKT0prJ0BCgvTB2AtjPgbBfd/Frf0mFboIEx+HUSFGtNim0YDUz5H2taXfZHwx/cGqci0OPAaKi61fQoY3YwSqqjvwO+zPdlFbiT73QLq36vPxIVqkzFwPIcdFGijwb79Z3PM388p+BiAkMlTPeaxvvrB8Hm9eTM9fUSTJBJERmANLdNHez27khbzHi5ptXdoOkG3ttcA6OtXgfTjr8nOhCmhRKzY6OrGv4+HM2yQaPhoTWBn+HXxKNvVGeGS2gYvC4PgO1rlZAbhAsEDSWtI2Vf5LpjtqusQYoIEbWxFCFCusAtfmMSkH8AV1NzsvXpwxYCePe5XW+HtB1VOp8F5hFjsxdizZdXC7DwNRMpxsO9UND8nIZlzVbToeFqV9vDJg5TkK2udHedq1vwJH+pP9tSGDJOni5TIYk+WXUtZTHkwZkmID+3kc6ppo2Yeyu8oXdtLTkJ2lrdUAjZ1SAnLLxJvd6xX/+yA3sGxcg+bjZVeNkVfiMdRuly1XbqGLIYzsl5hzYkVX/QSWBYX14jMF1Q30Jjwoae9+/Z8K0wNOnAeFBN89D+RYDQiR8sBydt+QxE/g4gSWoGuDQhOr0DFxl+uN5wCfpXGM9zfsKDCbnYTRQC58hGScUF79vwEK/HNULm7hAJI+rUPgqsVeZFvxONwGLE/5fKB3TOLEaKJdiupid1m8OpnYgn3O8Y6wKSJbDC9/mGBBb2NvCEJlpiJ0GnAQbGWYjn0Lk9taF26pjd0f8xnCXxVGwNQOvgYx5UIdaPPNlJPKvWnZ6X2JZEnvvjdMq4//xdpfTs8H1dxzUii0oHYIYvLflBeJUvbeb1vMqDm7PtGC8JeDDzWsVpJ34FkBsy1G74+GNhJ6rJ/8lY6FswCd1+5hobVLenJTSBlq+5InWo00X5ExLAUPvISB/wPeUJ5QaUL9IQ8mjpbOxKudTt15ITE0m4Hp0j/kXiQUaaA0rguY0sjI84T42iMnsDA9jrN9X33B3PKoaPV+Kd2yD31CzekthwyFuUcFVFmGn11x5LJWO89V+PrCIH/+PlwjrdBaw4vSNJVN+jBPLrkm7gMDtO6ma+RxwCPMVGiP3aFoa/QqIOfq+QK0OUXqOmUav9F89yK1/vcSjA6OkwvejAZ1LD8sUsG3QAvwfpAnWPw872M0dfq6gWRUFoeld5ELWD7bLxjE7LjlQuaRmXuIjSYUKfRbZvDy0PHSJ6dyqXiQlyzr5Ajw1TD9XLpVDJLG/YsJkJpTHUyqD7GrR6Qc8+AaKaUpfZnTk72d+1DxRy03HMzrXmvEbh/6AwahKx9b6yPw8+JjD75trH1SgxAYEXFQMvx6lBRvEX0TGg+EZr0sqE/Vm6kwyywspLBEz+7ji9MKJzIk5CZr+pQq+z1MPzpV8qwqZJXDP92Lv8PR61E3UmGc0nefnPycsFWdrFXaxkpSFb6u67e368X/3e91zNvbjJyO5w3c7ttNAtfHIeXzkZdwcMZw9Vp/r1vgrbRYU6MJIi9MN6PqWh7FrcEjEASHspicArj2gouMtwNUxVGrFp5NIEfw0mMoC6yh3wmTaAyjDyWvGYu7s9BhuOIlbCvsm/gyT5xT2BYL2vW7fDcCfXU55mEiRvmLd/v2GhKZ/htrDmk5khB2G+yW/PbWG11vKiUlRnVpdopDHL+PIxwVPQTO+beoTj1L9AGruJFxUIv5J4f8dQpRWusS3ru1Q9RwvpCEB2fQH3xeD1FaKNm+/AuafzoP5mvMJTPcQ0w9f69PnApaBf9WyOkEZzCpYu5J6MEYbKwiMIygXusEMUdOsVYoV8kJy5ZckeXZb65w0pCBIdR4lyX9ceQWltdK4apoF7VBQutj3TheCiYpTgt5/0D9oDasgti2p4lGX2ihKiuqeXlkm/0bJtINbWLKf0f6K0psExDw+m+5UPaYO4Gb5OodSWFXYkfx82qMwUi4iPlRIooTVMBwoSJuX/56FbvbTrnkF5dCtt+b/cg3ihJCG/SLDaG4iA0rUfZW0Mjs118ibKsTlAw/U8w4PY1Gz99yhtvhaU93496r1AIVf0lI/TKD4e5DSXEz3st2C/vXLF55fSCc+PfdiWux4c9DSW0/gyapeLjA1D2gM9zBcunLoaa9/9lqJ7cM/9aI5C0p4r8CB/J/KGn+p7vIk7nlB64qFb5pVNqnopjyBfKEG2J+yfWjqzd3JA55B9TekFByozl01v6Ydmrv+d18/bPRGPfSntTeij8lVBAc9Pqn09p/gQDQ/8ISwYk1Kh8b6K12mVCMnwMq1RLf2+H4ktw7A+prvb6XUz8eLe4H3nJdlME1jc4Qty32gk4yEntweP/eUu7ZP6mL8wvU1PrVDI/Imv18r9nq8nRdqQLN7WEL1geIelrxp5nlcbeBlyfZlIyPN0kqv1+Pb4ovfnDHpA6a7HDs+2GA//+TbJv0HvKrK/Kfk5HLhklE/OZt5Ae5F6lfnsvEZPDXMOxyuNSc3DfNmp4GiDl4eRJrqBl/Z5BtwTjSYhv+eOuqgHeLPhaZtaNc/Xq4kv4uH1UgPGNyQLaQQaqT17snaySQETPr/xdC2pbyaKubLojFqLD62qv5lzh+1euw8gMUetMki1giAwnv58xAnJSdaRGufporvSaPmT/DIik11XPl0UVUqPz3D57/etyBkyWLk0IZDLSQYmMOlqZTEua+f8PZq/grv55NJDoefxv46dFsGLbivzA0Mbd2SXyMXO1ywYhhPhxr5V5v9FWljhQijVJ/wLZfdMJIJEUuMezXvRCi/zKh2azZgH1PJcI2UV/zf/In82gyBjMzJnhI9vRWshaHGy70m3IFPTCIXp8k2VXGQIpsX1/pV8+OwO037bdr5HxeyH3ER69uxmKBzplzfxtiohXTBre31noueIrVqM8eVkkKlpasuq45SAWm9tDT7ZbiMRrGRuMqtbpVug2xAO9XSJJd0MTXKTo92Ck4vl0N+M68X6Yo5F/hlmER646DyKTY5x1vFJ+0j0P51ijQOzDpiEZ/foY5fxqur7coI4f8mBHazNKtLFoHRZSQHgzT48a39H+j4iHT2CtVuiZyp7rxBJCzNLFVlKI8IiybQTlqiLxmKGArPpuoFoCUSnAi8APYz6rdMDRSv03vM4A9eCLrrVvZF8GpdCSeFecQ1gHXcyqxN0sNipumQXTn7WqkM4cJfW6HEt2ksp/w9G5IRYXVqs5lqUCj15GkMiHOMpGYPcjHin4S2HXPQg3KiyHLDl8yUEFt5SpzCbTnt57mCcICPmzGMNl0ZVkSs9jUXFlUBZW+vyXbm2efFWzVvIK9eI67sv3GT9kKyZtdbhpVMfhkLT6hwBUaySKDJL5D/NtHuYpb0RbZK4b6n56SdTXDJc41Mjo2Sn9o/HqPhNZznsjgrSLfXv9WX8j+id15+A4GvF/ApEZaR/lt8XOyHA7HJXaeODtIcvz4luHFs2uPu6+bRKITIQEBqS75Zc+q4e5ETkfgtZOtWWydqaYwkzScDUDAOGqUyHxX35VWk25EpCYxw+Ovn29JRSmeu650mu18nNZfySBFpS3vu7qIKThu2eNtC4C9LCug1lf9fdNn1qGnkEm7DSUqIrNxdUQTpn3mexqlQVWnj1sb6ZItLSv65TR7N9Dt5p6q+A66NwepDkSCnF7ggXQhLfJdPvX+8pQhpJ5SW8xUGklXVnAJ4a3iMC4pTgxqF4MTwXgZmh/oexAkQYR1xTqaoB/neNfHwuTtCwLdjxOs+5pAlet9rgo7DY2fPYwJPZolDy0ZadFJVXb/kClTbWWwnKAvJGUXhk6hgoNppeDdhVzQ4AdBZ6xqbtNRi+AsJUmAZmDhn8pkA6dGe3vTesFR0KWOKjr6nhsBw9qDyOwT9Oa3n23nt5R0sU0GPGUthCp6k1DQfBvobC1KOXcQco7QKw8ych0AWmYGqQAAAA=";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/witch/aura.webp?url
var aura_default$1 = new URL("aura-Djw_LSfK.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/witch/axes-small.webp?url
var axes_small_default$1 = "data:image/webp;base64,UklGRvQHAABXRUJQVlA4IOgHAACwJQCdASqAAIAAPkkij0UioiETSd0sKASEsYBqunvD6+t85C19orrXzNXJPUBthfMP9oHu+f3j11+gB/Y+p09DPpa/3Xyohhn9x6P7yB7VbsFqL/FPsT+P/U3jb4AX43/L/7/+X3BXgA/Mv7X/ieNv68+VV5MHhQeR+wB+av9r6aH+v/kfPR87f8//E/AV/Mf65/yv7h7XnVG/toXHKZD0xLXKrcGlb7PL48ghofvZXRnr4SLoezAt/hFRX7KGeHQ4rh6OvNeFLRBUPSIbBsTboXBWcaDed8P2HenECcPNZ596Twlp9Q/EcpDPmH3yrq6u3S/3yg5QX3VQoVnjCmAG+fNIsyZ49JUVEEzUyiKWXRkj5sKfrG4e1oT8y1WtGK+WUHFMkVjB3tPxBLQG8lUEALseffAAAP79cav8rn9wHDW+oBwM+Lyn958QeDyc+UFXwepIeTpXwhQLrC9ooKZPGi00nnFQQ//JgLmA/vcwXkVDwYR/3wqbt3bK+/El015/yckqeFVJjaRMSsseVQz3MJW+yRmz98KEmEHCVqJZ5LNNBh8kLV/oJI2dtnvZkuGN3eyNt7ss3kmPfojw40Str+/vJ5LkROEUSitTpkj+MuTlKGQYQjh4QvMZ2QAg75dePQAfbqGkNU4xocriTETMdF606a0HaZT/BRhOXeonlb55HpgJLd/yr6+aVsz7fztBcT8cjluN46wtvl0Ppq7v/g/OJNuBknlDScFv5zFSe1JIJB/f0yPuS4ez/jVvvvqLxjuSvw8Dvfb3gOdEwVscQi48gL5YCpx8TzRtRvla0sb28G53sEFF+xXf7+YEIw6C8W+5uZ530/lTmts0QcJyJmL3SjZ0/rjMJt+VUlvIItvkcI73FfpdI+wbYANajrg0hjr7X41qxa4++wKLfUv4S3rPVTLK18W7ZhrUlEzuDiX4bfs+FvUC/EXgRbKlzifnEll9Hhnv98HFjEHTazomOkyFvLg/9QJ9tKXp0UPnhlk2e9Akp6MDnxub77/GDB8a5npAVl/+I8iGlTWqYs2dqg/IPznMENx/nt/hP2F0WIyP/wvw9sQrsJ4Pi1ibPZLTcbvQEP9KS089n3ynvmJ9SRsnX5t9dF57jDs/S80c+GMn2rRQUaUK1KRMS+tL1vhvdpq7sPhRp5WeMKUhTXcK6P28wt0sGed+w7qrW5wGbWz6WH++UU5OgqcPP3gEkNWY/PkVzRGh8Y/SMEnWLg7OwDTfzoCZoqhLR5phtTor9U89UM34toIGRZVfGvUP2pjHnZbUgSWPWQsJriL3Ohkf4aUq6h53+CSJ6zV4Ac8fpd47o6zMBczeadEkYHdSXiKDWN4FAvQQ5/4hOmBG3rvJDeva0WSpG4KNxM/qVPvsEo914o3ynBPT6QA/+n9Dj3z/kMfn4EA+9WrZT2vSh1mrZmxCxsBujywkTrs7SKkj/FmZ7kS7K+amgKA/7gwXeRvjfUJn1s1LHpcQ/m7vrrsG5QV3CLLt5K9zKtA3cR0wQ45/R/o6OG8oHOwKS7y9PgHWm+jvUiTaQoYfd7g20NYsddjJ9Wr/o4b0JlNSU0EQfUNcSwJtLBSq0UJffnLfH87vcDrq541heQDDaS2DnnOeJvmVFPBMbkNDiHIK/iHncSzFnXyOOFOHp38HVey3pFRELwku/HcdJkuwor3eHCcxrfSYNFPiXXBRl5BFMVr8TvwqtjTEx5pX9ctR+4Jg95qaVZOWLKGAZwgfA8/ViYiKRkV97xB51p7dJ000CKzPshml7iASAd1pzJ+Pf3u1bLkxJvE3oT3NiVScR4tC7ELpcbjwq/bF/1k2P0BDkqqJj++voGruEX4j7KDM0JNOp9Sc4smTTg8W66c6zgF73goTVN1VSHQjWdsRqzs3xlPl1GAHcKDBWtMHN9jXIL1nCxdpmdR0+Gcbfr5u7F25RSXtXoBZcTt4PRqzuCDksQryeSIi1sdcSCMwmYc+FnFIobspBeEcGnN7QV51xX3PzTKbXv8S3KJ8kHgl9ZXzL80cXRZw1bfcVwxJZyh72culS8rJFLrsBprShoNliPJza6x8+F/L+frH/dj/9PLZPDCvk/TJMBHIrzSxypTW3NImbSdhv92igvl3DGzluZ/b3zThYgBh+Y1b2NzlE77KfxY8MPJdq9sG1t28q2Bcnp4EhACPHZvufUjlUMs+7wuFBLW/UG1EOnYzs7ypyJo4jCL7dJepmp8UOmic/9U1lfoid7+Fki1w/5mtltjqsmSpQUEYq34sYZJkffEQj929vE4YT7YGpCMk0RnMERFl/nnyTxYtHfKRhR5V3daSlq2EJbuUK9Lp6Ce5s0D2ykhhFZX9yNgd1MrtzSKXT3URQOPKGOs3yjqsUVhjuNGutEUmRJBtWI4RSrVbxWy6Bv/KIyc9GNclU4RcgznVN6BZ/1dnVWrnKD6n91MLatsQha0GrGujlZBvrpxHiODZqqbf81V/lD1iIsXe/dSz2eJz5wMIzrSverYVRtrgiqzxsWv9RI5FLyen9PLG52d75tpgge/Tyaf/pWG8Z98/tASiYHtio3Uo1ATwrp0Nj+5nPaor9viWxnq1UvVDLJRUqOp2Co2mhx6FDA99vRH0wKWzZ+qN152eZa3CFEYo6Nqrql/2ASr/XZQ2yrPlhRy5wwGhbM2bBdlLCaf9HTqJdgsqHZwAATXy/Dk4AAAAAA==";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/witch/axes.webp?url
var axes_default$1 = new URL("axes-F-GG1QCY.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/witch/blades-small.webp?url
var blades_small_default$1 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/witch/blades.webp?url
var blades_default$1 = new URL("blades-DA1Uay4z.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/witch/bubble-small.webp?url
var bubble_small_default$1 = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/witch/bubble.webp?url
var bubble_default$1 = new URL("bubble-mia0C9KA.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/witch/fireball-small.webp?url
var fireball_small_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/witch/fireball.webp?url
var fireball_default = new URL("fireball-Bt11GaZQ.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/witch/lightning-small.webp?url
var lightning_small_default$1 = "data:image/webp;base64,UklGRtoIAABXRUJQVlA4IM4IAADwJgCdASqAAIAAPkkgjkUioiEUCwUUKASEoA1i3AvJ8iKrf3jcYCa9Z3mn1F+pTzBOcf5gP2M9X7/Seo70AP2A6070Iv2q9NT2bv8F/yf2S9qTMANuvyC+VfazlW9L/7D0M/jn2Y/B/179r/yl+M/AngBfjv85/v/5Zflvx0gAvrTxKfWjzO/8l6z/5zwdqAf8r/vf64ev766+oP83/x3/c9xD+bf1b/YfnD8VXURfuAYc5HPUiGpa+4Riy/fjF+d4gNe7HxxWeZtUVuEznRJy3begtlKdjfosWQvg3TxjzzY//m7f71Ik23lvyMCcHI7E0RFc+9pX3kJDT23CUXvcfiEZUVkzyadS2giKBfhX7jZ+V4IcadLHrtRCAv2SP0bhOqE9GFOIF3VH7UZyMDoIFcEk/yCmd+3kxRzg3zUhMAD+/YGQxtdq6x97a6mARkwOXh6N2X1v+i2M9dHf47DAv+xFBcY3uZq4JjKqL8WaFIOLLPr1hfJaICJoEiqEm+kCxDD00X5//HQgFQZhUSk8bcvfKxfxmxzuhzTWCp9zKTes/uOmBA8TCy+XoOTTgTIFLmSL9OhuKoQXEe9gOEmQU6dZU5m5nUfAfH5uImioSaCLb3OjFcnL0sQ/2tS/XwPdpY/npX3AN+F7xYUuXU8sn+InifnFN38YszUrmDe/+mJUe1k80pBY2aVPm4MlMhFCtscPW+rwsIscUeRQEjiNcwUvzhqxHoZ0hOB+TfBa5dk7KKmJr7N8Qz294w8oJcTtXlzZAzVMlMwlXU34vCy8w6W/uTD3HyNLZpeB0ixeu2wN7Zzl8XZHz/9qUtAViRL5AcAM8baJsJ2gToUY1BRFZcH8jxN0hzKQ/ML/tvnkQmlOoD1NhtynGrNmrZXlL3PMUq7MzfwD3DMnGw6bS9tHHiHTc5/oID2SFz+w/h06KYqtgpWFNiqcVWS761ra/3cNIfnIS/Hre8sYknHNh4LxIh88FdRfI22j4Dct9/Tmysia7H7ogMe2Twe7nOR/K9uUt62KGNxd7qArJnWyO+jW/stXzg7WvlJwWwgTy53wdfSbF1DU5Pbs+DXeHi355zw47cKBi39/V+h8BqewMSqZ+d+lH72O1VdsmBb8gCXtMSBYj+viRzU9Uq3Eo2dCgf1K1QXhzkuClo5y1jgrIKqZwHQcLzAt5HjWG6s4pXku9DYTDhL/xZInluErTgC/+tkzX5d53yR8XfLAcmFVhVVnba07af++3Q72DV/5/X7rhI7/tddC8P7aWXMrZgpSh/L857UkS5TI9tCWSa4uiIp157ueNnMT83yi8b6bf5H3Bmwit4PEmyMo4+ZiX7SrcJ7r7cHqKLUUzJAyYJeTLqTjNfSxxi4ksJgGVTS8UDo/muBe2A7tkYpva/E8DZgDb9l5LFLOX3sckU/jdSKWW3F2UDq/Ywzl9nm7DT8R5PZeJuDASxxY2YpQvy/Bom9/JTcFC77+7WiCkHBx7I5YJ3whor4Jgp6RF20c5kiTv1HFGzqgiHJlrISw/wehQA90YIO0FeCme/4s67jK/BUcFISgjGnaXJV5ty2Mll8n8jtYv0GClooKKxNpNHTrVzx8Ty4pMJ/1OwapfxVhDzceGghGyWxKe3cr36Dzfh462UDg3nGNJoeCia7DlcIxaIUqzCx7NuxLY22ne75caJMIRRkMfTXwfp9h4wXZejBsnumb1VECz5ODYSqul+xLxzhYw4G8s1ZVLF5IyR5r5XL1OhBqmmiICHqN/9APD1u+htl+7Cyi2CKeLEKSONPQ59LZ3F/2YG8nb/fOPmjGiWt60SO3QfLEoKhqSEPzB2fxjODIPorfi5uV1zDBfoapFJhC1OuF16d5VvAOKn8cf5H4tos81RzwJ/OyK60lSdhUc44lNjURY7H30YvIS6pdp+9H/7nqwUR7d//E6AMETZdTWyviKmp8GRLW/5ZA8G5uHFFji/azT6jiNI/fTomdk+upzaddUrhZ28wonRpkJ191n+MrH870JQark0PnSsy+UnEs2F4AWdu1SGbI742LOxg4QAjYmto5+IDoClMEc5ljW2o5x+nOZsvV9cVcuoyD09rzj6bTtUPVw+zmCue7PHFOTj6/kk1YDUqQ6iwvsHIVukNQIPlGp1kePhs1bciKB8RUqNX0s4CGl648j+gNCNVN99ljrBH0F4p+/Q0RDz60eXljr0gPeIDysuxrsEB8GO2vYmVcEbmUrcTmsWA+JdLZEea6W9ZFGLMPpHUq+vORbjGMx44OpSWjEdJi9LvnnUECPP/68yMQ8SN9W/F0AB6f8A8ObS+Vj+ZbMcMei7fBEVEZ9fUg0k9fsel8z7h7f7u5ELu2f2ckF8WMjsNv0ex+G5Ctd58vXLTyWPwbXLB4y+cG/El6xbjw5WSftcOWiUZEME2uZ85LCcf1Ly+lKM/cSMaenXwKpYO1ckNbCCVVxY0SbvkNhewH34jmRFbg+vlyN5R+Lr9x143WEfMS03W/7PK9r8G6SWbq8v/VszKQRZ0Px4SSI4lKTusVAKJ2ZvzLa3lFZSy//ayFv+ZNd/6ShaUDld6IbYJjk/mJ5rtLJRGmpKihBu5yBw6v6BcfPT860k044FDNR807UjJcCYXl+mt5FJvfdWfTdzAE6EPhSS1f8oYoReHGGNffr5NcE0BnaVpmLmMpc5aXdLN7nfp8c7Xih9PaVj7awHzf/gs/9OSp/6UAoJ27Wr1Xd4chAjKJf8RV3D/m603F5sBRkkCSc3/roKmis0ff1DbRXIUyIn2vI4/Vfni1mZFXyK2VzUrofaL0hJNEZZv+qhDUJryMjzyAsTKgpKJa7MuBS7NdS8+BFaBrqLkr1Rkf+awaunZf04GQXSuH1cMiwJv2sWioJfXoIItmsjV+ACzxPv+dmh0oQyVP7mjxYTJB9hGYblfjRcjDxNuuxqUbhU6VBAVFoIBvodQSjvmvmpnMoce+yf26fa4hm/ysnDRP8+dYDDEyEZ8qDj6ec0MQwAhpgAAA";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/witch/lightning.webp?url
var lightning_default$1 = new URL("lightning-CVx8G8Hv.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/wizard/arrows-small.webp?url
var arrows_small_default = "data:image/webp;base64,UklGRiAFAABXRUJQVlA4IBQFAABQHACdASqAAIAAPkkkjkWioiERztxsKASEsYBpLpICA3s2mA8TPpAeYD9Veob6AH62dYB6AH7Y+lX+5fwV/t3+13wCfr1/49ak6AdWPoLO9PtbnEvsr93+YDnB92Ggb/J/8ZvBF0Oke/7D8pOYG7d9gDwtf9b/Bec36H/6v+I/bv6BP5j/SP+N62nsA/Zn2UP10FpNako20wt6jZohgDGSYmPV8K32vKvPkercT1aIJZK33KEBX1ZiTeybHNMfutNlSx5es7woJD0nQwY9xCXg/fHsQRLN+be5kwa8mgGO4mZKCjPoOIsxPacAAP79gZD9etLc139gReMSFa41i/npoi2fiLir0XCI34jSYMOK6r9h96FD2+eV/qvrfp7ppDv4407aC9CNycdlp8Xwe8AfC1tm7L2xu5aB+Hr2oD+S+4Q/jliA78PTi+fol/ilWwUx5DO/6UijhZc6xZDZM++rFKEkiKacNtFBYhLv3ppyuVVmmrZbky+V61BjPeAHp7Yd189QJKgQ0UkIYzW+bT1Hr5t35vGdPyydt5rrXqje32s9rj7tkpzXZ5tbFYV2HS4JzK4IuGv8voM/EfbukWShfDNkWZ1V3/1KlPIdr8HcAxWS+dMJvVTu7/EmiQjTpwiWuKf/cYcGuOo3pyJexq8P6UHAEHoRb/35aqjJGNPsAGE0QPzVlvZpRAD6y+10dn23O7ghhDYVWa7jlA5f5D/yL9p+Ypd4ammzmDhP9RZDF+2dIw/6FsdPd7hc0Lx5WSlVfwIEf7ycJNqyjzRta+KdtemgZ1goKTs7PKlaGLtKXQ8RPXYo6MPO8C//aTb00U6Fxn/g0wPeIn9a/ibBoz82Y4S+3l2rCG7CiofFlLFFiD52/vSlU+nEWchWNmfr5zQYE1uYuOpdZVH8Dzf747G+RrLdr9uOHnOg/v+V6zUP3EaHRvrOGFsUuK75yWRXJ3j5y3AqAk62FDrxpZyMw/bndEOUmw8INAYKD2z/QXv38+kdk78BnyFQxJBvyjA+HjZic3zxhxFB3T2S3PXjEQiyFRIUMD5Hk+G+9cMz7hCqX+Zi0lNkZJhZBSqhaMCyyVjfgf+s0qB2CLqarMYxxden70+lvbKGLL3MWEqqvK+/42PzwAeYsOUBJAV0dt0NJwbrxkdlDEO7Aem91h6cpteJu8Jae+SxzFDJWhZwsH1LdMGoc88lsBuV4RmcrGdib44tcfM3wlr5BAjNhNP1woHR+MbM+nb1Rs7LK/wq21ZF3YAB9eI476Q8V7aGMIlmPYZNIewYoWD4J88WiLbTvM4wLXD37ydmjvIkW7qktItSefTm6h0pzZ1wgRb7wGf+vzgNF2X9vBdPD3ljqj2SnrJ64ORZnTTGPHJty4lmO0wQrhPbwhv8BFD8D7kAojP10Qpvn5TvMVzaIBOSLO1Pt+/juMX298b7IGsPbwYkVzZbmkHBy1tlRJrm45vjB90CCPM0HyapspR0GwzW+m+Y2ClxZndpn39/Yc8KL44gMS4w+w2BuzP57NE8xHeNaQo6nn2WfX1k8SQVdy6dy6tMU33Sm+BrgMEKCQJre/BzUJBjtdn0nro9Zabt8nOiNao6AX+rFg7DHDwypxFvv92rBxsEy8g30LevTtvpDLC98F/Y4qvQ78GGMKkIiLIkcc88sAkk0dKNC2UUeP/k29ixZGo8WGhh+yP+DxW0FiX/Q+RT2Q7/aj4b+qjYa4bqfh4+dH+OEAAA";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/wizard/arrows.webp?url
var arrows_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/wizard/aura-small.webp?url
var aura_small_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/wizard/aura.webp?url
var aura_default = new URL("aura-CdStBijE.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/wizard/axes-small.webp?url
var axes_small_default = "data:image/webp;base64,UklGRvQIAABXRUJQVlA4IOgIAABwKQCdASqAAIAAPkkijkSioiEUS8UcKASEsQBouid+P84usf63xq990WLuRyQeo/87+wB+ofnResbzAft3+unvlf4D9ZvdV/svUS/qf+O6xH0AP2j9M790vhK/tf+8/ar4Cv2Q//+s5+Uf7H1fPD/x7+hfaDlARHfkP2n/J/l3+UfOnwAvxn+W/4P8pPyZ5DLJ3++/LD4eZwCrGda/rP/B5hvzj/E/9//J/AT/JP6n/vOxx6T/7XmZqcQGIC1KG735LSB5icsnr6M3l/7mpN0k1R8D112vSimDv+FSEv0WG3yKcb+Xy9yagCIq4MHa124hJli74uwk1qgOmKujkpaMjOyFWao2cfNNaVQLbvGjczu6wg3y0HqA3XjXVbRO9bkiBN4CRcopq+BL6g+y0QjJA5vlxTP/w1yp1FlKywN/6aCvrrzJatQ3q2zeLV3l7+YCOx8AAP79gZD9CJfQyR4mC7aGlLAtehEWslv9hR4gMDeP2AgufLYnX5l1cWSHPDeM33g+3SWjkR0ghN8ffn6idLipKxJpQlvSqXTTj/HP/VzKg6Zq66BWEveREQeJK7n9VoivEaecTXw76M3fi2xL+MXwsJDiPL+kH+Uk+22LK+Sj8qkoFNT9O3G4P2tvF587T7v0zmWRH7jhfmbknrZtTASqj20/JZn6dc29ZNA4p3qZ4s+RZb/rWuBP/qBcy4r4SKlp4VF13vkH66KcoEumYG7E3ijlNAfIqbWgHm0RXnvr8Plb8ZZ7N/4BOOzd+qwaTVaF5ExRrzNNErnczicNgMAp5Tf7S7QzV4j4E39aNCa4y3tNOEAvAIYPkD3Y7yU3/BBwdmA9cjfax2jiFyCqyPRJuswQJempAunJ4705pZNmzE4Gn4kEHmliXytfzt97yY7squhl7Vsq58XGNOB2jWLmcXjcz2DzzGlIGKFZm1MWG7dpyPq60Fr2McGqX4YIVI7pBHz5YqTJkoVY3y8uAjvt72ih/ODBlmYuvsF96CJjfzFK35n+GDhee+VXLCFgKgXws8NnDlmVH5ysQTDmCF15Cv+/bIXND1+GRdxM9/55VxcVYYxdybB5l+YQsgnRQgybsjynh2Ej3teHxZgxbTKm7PNF45/Z/TNTPDd1jPIk2rPuNM/Bmk6fpzqRL+H6Hu7bwNp/HNt6ckMKcYKPEClagVacdnatDTrR1/LBCMwP69xRDox33OxIXWQ46Tx1eZmtdcfwt8ft1Nikxf2IRWZT2SBaneaJ3Yt3qI/Gq7FSs4s8HhHR2un+SR1pvwfby/joj0TGT6NyelwmECfgD4yEk2l5ZTSjh5903hhADdZBy5djIuTf+T37bb439ea917HKbBQHD/hFK2dub+XKp0KlS8wdJefHqzcplazd/2ciQ8GhZa+jE042Q0iL46TXu97QffR+q+h1ZaX1hMa3ASZnR+/6XkS5aKYwQc+4dAUosEx8SrXfwP/Y/5hdJgkJXFqGkypYQg+5/HIxqbTX//ECEWWUcVOrxztWj4Qqvktj/S3vFpP8oM+83XPPWBVB7dfe0bYMX39vTqOlPoJSRqY4Jg63uIDxwFhXq/8uf/JEMMEEb8eVodwJN1OYdx3lQ/MgN7jFrTQcVPPY3W0RA2lI7Lbi8iM7fjHMUGPhQQq5UGba5XcEfct6MxfSIQwah5/2Pmjj57yi229ks1OFNwPXHnfqgzOdeHmVIEtApdCO/IoQw2C3QPx1PdVNfqkuRRjPJULvw0cV2IeFUU126IHM//0Zk9rO5ftm9676AL9qXJrPnpw3hcsAcE+Dh7ONjqNZ78QJJVu5e1KjsvmQSfdi6vv4mSVMj3cJlzCfkqVJM0OD6ZVt+oFvuW8+XsGPl88n4z45295BPhzGEcGhtNdjeJydVU/vVrDO2pztyA6i/tDNvw0PTamEVg/hBWPW867QEfcHg34WZ7FRmutMDjRpDJNJr6Cbgkua7UVFxXhhZpmEF/Mr/Yk7XnN/C+3cNTLAvd4n5dogSSoA+IxWNeNP3CitXPLholX47XVVPJBbuaDM1/fZRO/mhv7N+rmuTRjWoQl/w3A7+d/kS1FIXi6qwWYE/kBuF5jAdSUf0t+WItuo+GzTvXYKQs8LTF9Oi5VNKvx+FQyAuTQtZnP7K7vjU+/xVzKHFI+MXlPBzRkT8sX0tMUKyXnjW7sG79QbYcx06B8+Gsiw1bc/MUP/mV1Fyn7GVSGlsonT42FIYhIIgzr+0vmUTUK/Lti1pCkO8q99WHcBCBEI+yTvNym+/gJJ8w6+As9XM3Hex7RhiblKcu/grF05FMQ00a+d7NNdMtBfAwXBZ6cIJPN57YMf/8mqn/yWrh7C5SnD0EIoUgYLYi+izr00y/x0mZAFc0gjs3I6Gh2tmbfQUiiK0Jssw+o//hdrqMzoJRakqI3bwWZD4X6dF5obsggFy/4sq/ULhsIs8Xk6K3jdvsjDHmDWT00Rrgby4qR/XqTFRf0XIjuYh1PlnImG3mQlvl1/iEJAsK4vI1WMuu9ZnuUeKUU+ON6SD97FpO77kVXYndnfwqIwkGbZMxlOLQALWzoSb4sHpabyqibD7kDv06xsKRbs6FGQJWAgvifdEtz+RDLjXw+8Mg6ArfXAkPrmFy5Rm6lrs6kp1iylSjv6UJmKSBNnsh0A8CLus0xZcExyyNIh4Zfb/WBHv5TEUEbR56+TpCe2IDlh3XB1ARy83TAECZl4xVaKIXc1YWVOx2PZ3LO5AAJ/keg6E0bHuM3gYnYh8w4g36odkTLCdtjJ5e4sBWDRxecMBb75EOwIYSwRaYMb/7+/4EY/RnYe2k4WP13f6BsMUJetLyd6LqV3l1tust96Q7Ip0prRxiudyLxoE1oz9tBtt7Q7koL/BnHl/fZjJG4FdN6fHPhBLgwvNfDnH5LW4TqJF5XoBiasvUZKL7YUmUDrmeCYou2asEK0Jf1FZnoyGkTkR89qUGcpO6ZqWZOgglyQRQJyz4fGrsFHGgiuoRlsno2TVyfKsKRzjlQzhA8GVm1YvhAsOeJOYhnAdEeQApMExo0AAAA=";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/wizard/axes.webp?url
var axes_default = new URL("axes-BTq_KSWD.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/wizard/blades-small.webp?url
var blades_small_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/wizard/blades.webp?url
var blades_default = new URL("blades-gVGyk07M.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/wizard/bubble-small.webp?url
var bubble_small_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/wizard/bubble.webp?url
var bubble_default = new URL("bubble-CvE8C07t.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/wizard/lightning-small.webp?url
var lightning_small_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/wizard/lightning.webp?url
var lightning_default = new URL("lightning--rETg5DL.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/wizard/nova-small.webp?url
var nova_small_default = "data:image/webp;base64,UklGRtoKAABXRUJQVlA4IM4KAADwKwCdASqAAIAAPkkijUUioiEUi4zIKASEsQBm+Eko0aRPoOOTMT2vZFPUv5gH6x9K/zAfy//S/sB7r/oQ/uHqAf0z/Y9Y1+2nsLeW1+7Hweftj+3PtQ//etfctvk/299RDI31BfrXoP/EftP98/Lfkr9/38Z6hH4x/JP8l3sHdxgC/Mv6T/kvzc/u3Of9U/8l7gH6mf6T8y+aLoB/mP/o/4D3XP5z/y/6H/Eenf6B/7n+L+Af+Wf1X/ffnB3oP2u9lX9gC+GhrPu29zOh4nFk8meDggkHb0Ly+34OOsx1KKBIXxaWduPX2yTfOOuN4D/mt6NwE3eHadrs1wgFDc7bAeazdJvvovWTLiRZ6P8/Pyf4Np5ZO9DK9o+U8XpJkf1EafUsBeabFcGfo6EcGVRBwJtcYiyuZ1YVPX48trNcMif8et8kyXeklC7yN93s0u8YYMGZOIgl8BNf0lFuNyqfrgPwGgGm2wAA/v3I//orovomjowRXmCVK1KOSsxMeRVbMKYpSop5i8mc84uJ6ssobM5e9mPPQP25fbzraf74OvsWgSvn/+nk5sKhCKo9ofqb4CrISfM8hjJKN9mc/Yts/j4sDKx8h7upsLGAQtT/+Lw7MD89u4umYAWgQ+TRLNg4/x2rdWAj/EocgMcHT0V+fod3x0o9LdYzR7H8ozX13vY2C1DOKu+Ye1l70KOo1bzBk5nlr4eKn97RI7BS0QQh6ohGGvXrN2U1PIWVBXKhjcAaGHHvUYNy4HgGR8y+6X0ifpNboC/uK23pKlMVl13lpjRyrLQQbjBpXKkjgGB9qMte3gfIfssg/ZZalFCV5X+y5leb6++M7fFzg8aQPawP7sdmIHOjh6XXH1mOMgUP3g7sEAvjU5ZGmGv8lDVxN8Vdj3My34ADFl+k0ubz/+GI6Fc5HD0D6f2BGgs/+3Tpd9ICcD8oXkjQhDsFE3p7KwVHouEi6H6m7LxgZxCEW++chkKv5zTxyOQjrt8hGwuvRWm4rRYaaSGsDE9ISTigPlvwEf0VTM0SVMCrHYl98+8HmP0SCtNU2m2ZvrFvA+LijwdKA6ComPFzHR7IzAYVmCOkGiCGyLn7NDSUxWNq+s64X441WysS6713wUuUHK1mS3JnYHboJ/fKl3Vh2eimcHKHm0uakVYrnHNHNZ2xFisxh7EyFT1zzDDX6lWXXcP60qTT7mU9VFx9QsKAowdsSEADRPKfds0RYFsPfgcyOmuNtftMJJIq5g/xlaEo22Dm4HSVMFJ8nE31B6Za80q3lLFCSOGl+vgxuFfwGNm5Bqlqb/+c/a+wO5RjLsn1cLunu5f3P91lS5Ldvv9Gwm6JBSj8SyR/A+fLWm1aFbZA+jeaEpZdOFMHqVzbBnXGWfDzMDbjXriAYksXd6Tk+ArvzkT8TxkdiGOjVHZSiPBKQqrnIVXaLami18Tz19kM2CBfM+IO7L5fruDLnpsIfyK5zv3qtPmE7fpR2rw31sv5nOWMAcTFnNqNm3EdMwN62VuF301Pm79Hnwzo4XECPo17t/R5nd95UaaD78bEJAabkzn92+/V4Z7hhxRqSxxQedkNCasGYQsf/wXdvKwwndVdbMVTAnxpkXjEz+7SHoaYcd7CAJbb0yQ4li1h9DyHFZM6Iu4F8E9SBSshvfmrFkP7FYsCx7v2cNYUcFrCX2kD/5rvYkEHO++uNiEeA5gbRUD9x1tPGdfjMHKfn4VQYwhV5CJTXzZwfa2P0gBqFywCNlRdask71TOiBcqnN2Eip/3sdMfyuxeN9U3PbJyG2L0HTt4c62atcrJ7+ELARan9yswMN9Ir7qJuT//etYF+awKLyn1xtcrHPL+lPwF/AYnGOveVeZG/izgMJOp+Pip3/woSofAYXgepGywt77pjcDHF4U2q20lsI3eB/Glt1pztnn4Q6sc5oZ1aK6zoUF1cH5OSBkwHzohf4w5fhBrjqsMV0ESke0tVT9drdJPaoG45WWoViV5SJmSK43qOwIu9cRS2XxX03J/zAPRhHd/qHqgQ2fqJX7pUbtZrI4gKgGWWdz4hPxxKlg/S4UfqicmyYd1pEx+wOSttD4RKicKXPkkKugRWXle4hKu3DsI1C8wkLEhMCS2MBoUzqcVkH+GjaEtt6BPvKH7Z/0r9ML6lpQl+e/d5bOvtYZI546Oq3bw4XlwEOZYczrXQ0g3+SrdRyis77xaQfuO8JM+3LSHNavCj96HS7CII7IoldU3WnZ32VbJEdSb+IAxRkYtdl8v/4z+EYQfcF4qqIx7WKIoc9XvTMHiGiXcumlB8Oh/E50kBYJX1v1Xkseasnz1guc76MA6KFbP6++FoFRgqMoG5/W+kRz/+gPlYN+AVlQLUu174xOg8mZ+oHmDFqq7f456gqbrtweXBBG+FxeR4vNSVXYTuBcx9If+fyT/ytrxozRt5tx05PyEvxLLIJdNmje3Zs7MiQI1+kWweQDAU+7vNosqL+z/W59vDY/0zOObUYcABzVG3BKV7iyqZ97Hv9Y3au/vX3/798Hg4Yu+yBAsaXgFK6LffH9aHJePMaonl+fZ6KcV+dRYoqaVzeM6h9Y0I0VuoV8QbLKSlFq+gfxrlIrjnxqrYwkWxBg+aJyw4rOFm2tNgMvpFkp5lUnAnMf/5edtEgaIvIaZ/znmHpyvsIkTSDrvqffmHFOS0Li9cyf2HWscntd7ffMBcG3cSkUSO9JPXJlndyl9rrmd0F+4go6dYqhP48MNFnmjZr+D5oxh4awU6zO/6aqesFzf8A6Xlo5rhsgMgIu9jnPP71xAA82+f4ZZ0kDccj/YCmF2UE2SBK6G8jdUvX8Zqw2Ct2MVXoD08UOTZSxi/F66SZ99+vG+4woOk66LJbdlRXclMrvduqx4/DUDgdKdJhW7+s+ruKICqt2W57J6o8XLwbjvnL7/GGsI0o9Jg/G6NM+6NtYaNTmPazJ4P+i7OkdlZ+AQ/4EY304YbJOWgGUucMbmgsVGt6jHXyAHgB3AD9SY1sEE6vd+cAYWYSjwry+C2ageCF9l7BxH3u31+NxbocTwDCr/3Ydp0dIuRCjeS//pyMU0Q2dKHA/sUkgM48ErY0YtZKy0Iyq/kxkZnrKaSMTyV6/Jaa2aEzOmbCfh4dKB2EJ6S/fShPDmHQ9jl7B586/Ba34OTovPujVI9hd9JSHaW6/CcUZ4Yhv7rSAG+ofwQPQWPOgC7sajn6K+mhn21uMsYfeImKN5+hYK7MFeWgrJzb7WWPIIWX5/hl9Mg0jxygzWp/lnqDUCpqGlL7cQYj8daialrdig9FaxK/+hYrt/N75ggV1h6J2sVzo4ckGpBvzyhnqjKaSgPnz9mAIjMJVlQGPb40ZyBgMZhKL3k4oh+pIPNi5mLUoB/12OSlteN+haLOBFqKe3xGq1QOSJjeTuoT27Dna0X2vxwB/LrPuW63qeYZe0DLIMtGNzIN9gPD6gmCbPBBTpH/E1hlhl4RFaQTTzLeI8bf5fwfrB5SlLk4sUrug/b/jyLQVh6ajtGorr7DeeOJ672yZieS0xM2BTDlqAiQwJ+qIVgPAyOv91Fy1K4JZZ8rvfXenwo8Or6DuHolXA5zCnEOC8LsLhb2EhqvVKqyP5gZti4/RxUXYwW3ofVh5YYZ4zf0CWfElQLwwz9vCsHJ+oBRWh02Tx07dQ/FxryWfnNMAC9ji1ibOAeaAA=";
//#endregion
//#region src/games/goblinstorm/art/paint/weapons/wizard/nova.webp?url
var nova_default = new URL("nova-CzIaB4GV.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art.ts
var FILES$1 = /* #__PURE__ */ Object.assign({
	"./art/paint/evolved/arrows-small.webp": arrows_small_default$13,
	"./art/paint/evolved/arrows.webp": arrows_default$13,
	"./art/paint/evolved/aura-small.webp": aura_small_default$13,
	"./art/paint/evolved/aura.webp": aura_default$13,
	"./art/paint/evolved/axes-small.webp": axes_small_default$13,
	"./art/paint/evolved/axes.webp": axes_default$13,
	"./art/paint/evolved/barbarian/arrows-small.webp": arrows_small_default$12,
	"./art/paint/evolved/barbarian/arrows.webp": arrows_default$12,
	"./art/paint/evolved/barbarian/aura-small.webp": aura_small_default$12,
	"./art/paint/evolved/barbarian/aura.webp": aura_default$12,
	"./art/paint/evolved/barbarian/blades-small.webp": blades_small_default$15,
	"./art/paint/evolved/barbarian/blades.webp": blades_default$15,
	"./art/paint/evolved/barbarian/bubble-small.webp": bubble_small_default$15,
	"./art/paint/evolved/barbarian/bubble.webp": bubble_default$15,
	"./art/paint/evolved/barbarian/fireball-small.webp": fireball_small_default$11,
	"./art/paint/evolved/barbarian/fireball.webp": fireball_default$11,
	"./art/paint/evolved/barbarian/lightning-small.webp": lightning_small_default$15,
	"./art/paint/evolved/barbarian/lightning.webp": lightning_default$15,
	"./art/paint/evolved/barbarian/nova-small.webp": nova_small_default$13,
	"./art/paint/evolved/barbarian/nova.webp": nova_default$13,
	"./art/paint/evolved/blades-small.webp": blades_small_default$14,
	"./art/paint/evolved/blades.webp": blades_default$14,
	"./art/paint/evolved/bubble-small.webp": bubble_small_default$14,
	"./art/paint/evolved/bubble.webp": bubble_default$14,
	"./art/paint/evolved/cleric/arrows-small.webp": arrows_small_default$11,
	"./art/paint/evolved/cleric/arrows.webp": arrows_default$11,
	"./art/paint/evolved/cleric/axes-small.webp": axes_small_default$12,
	"./art/paint/evolved/cleric/axes.webp": axes_default$12,
	"./art/paint/evolved/cleric/blades-small.webp": blades_small_default$13,
	"./art/paint/evolved/cleric/blades.webp": blades_default$13,
	"./art/paint/evolved/cleric/bubble-small.webp": bubble_small_default$13,
	"./art/paint/evolved/cleric/bubble.webp": bubble_default$13,
	"./art/paint/evolved/cleric/fireball-small.webp": fireball_small_default$10,
	"./art/paint/evolved/cleric/fireball.webp": fireball_default$10,
	"./art/paint/evolved/cleric/lightning-small.webp": lightning_small_default$14,
	"./art/paint/evolved/cleric/lightning.webp": lightning_default$14,
	"./art/paint/evolved/cleric/nova-small.webp": nova_small_default$12,
	"./art/paint/evolved/cleric/nova.webp": nova_default$12,
	"./art/paint/evolved/dragonkid/arrows-small.webp": arrows_small_default$10,
	"./art/paint/evolved/dragonkid/arrows.webp": arrows_default$10,
	"./art/paint/evolved/dragonkid/aura-small.webp": aura_small_default$11,
	"./art/paint/evolved/dragonkid/aura.webp": aura_default$11,
	"./art/paint/evolved/dragonkid/axes-small.webp": axes_small_default$11,
	"./art/paint/evolved/dragonkid/axes.webp": axes_default$11,
	"./art/paint/evolved/dragonkid/blades-small.webp": blades_small_default$12,
	"./art/paint/evolved/dragonkid/blades.webp": blades_default$12,
	"./art/paint/evolved/dragonkid/bubble-small.webp": bubble_small_default$12,
	"./art/paint/evolved/dragonkid/bubble.webp": bubble_default$12,
	"./art/paint/evolved/dragonkid/lightning-small.webp": lightning_small_default$13,
	"./art/paint/evolved/dragonkid/lightning.webp": lightning_default$13,
	"./art/paint/evolved/dragonkid/nova-small.webp": nova_small_default$11,
	"./art/paint/evolved/dragonkid/nova.webp": nova_default$11,
	"./art/paint/evolved/fireball-small.webp": fireball_small_default$9,
	"./art/paint/evolved/fireball.webp": fireball_default$9,
	"./art/paint/evolved/lightning-small.webp": lightning_small_default$12,
	"./art/paint/evolved/lightning.webp": lightning_default$12,
	"./art/paint/evolved/nova-small.webp": nova_small_default$10,
	"./art/paint/evolved/nova.webp": nova_default$10,
	"./art/paint/evolved/ranger/aura-small.webp": aura_small_default$10,
	"./art/paint/evolved/ranger/aura.webp": aura_default$10,
	"./art/paint/evolved/ranger/axes-small.webp": axes_small_default$10,
	"./art/paint/evolved/ranger/axes.webp": axes_default$10,
	"./art/paint/evolved/ranger/blades-small.webp": blades_small_default$11,
	"./art/paint/evolved/ranger/blades.webp": blades_default$11,
	"./art/paint/evolved/ranger/bubble-small.webp": bubble_small_default$11,
	"./art/paint/evolved/ranger/bubble.webp": bubble_default$11,
	"./art/paint/evolved/ranger/fireball-small.webp": fireball_small_default$8,
	"./art/paint/evolved/ranger/fireball.webp": fireball_default$8,
	"./art/paint/evolved/ranger/lightning-small.webp": lightning_small_default$11,
	"./art/paint/evolved/ranger/lightning.webp": lightning_default$11,
	"./art/paint/evolved/ranger/nova-small.webp": nova_small_default$9,
	"./art/paint/evolved/ranger/nova.webp": nova_default$9,
	"./art/paint/evolved/rogue/arrows-small.webp": arrows_small_default$9,
	"./art/paint/evolved/rogue/arrows.webp": arrows_default$9,
	"./art/paint/evolved/rogue/aura-small.webp": aura_small_default$9,
	"./art/paint/evolved/rogue/aura.webp": aura_default$9,
	"./art/paint/evolved/rogue/axes-small.webp": axes_small_default$9,
	"./art/paint/evolved/rogue/axes.webp": axes_default$9,
	"./art/paint/evolved/rogue/blades-small.webp": blades_small_default$10,
	"./art/paint/evolved/rogue/blades.webp": blades_default$10,
	"./art/paint/evolved/rogue/bubble-small.webp": bubble_small_default$10,
	"./art/paint/evolved/rogue/bubble.webp": bubble_default$10,
	"./art/paint/evolved/rogue/fireball-small.webp": fireball_small_default$7,
	"./art/paint/evolved/rogue/fireball.webp": fireball_default$7,
	"./art/paint/evolved/rogue/lightning-small.webp": lightning_small_default$10,
	"./art/paint/evolved/rogue/lightning.webp": lightning_default$10,
	"./art/paint/evolved/rogue/nova-small.webp": nova_small_default$8,
	"./art/paint/evolved/rogue/nova.webp": nova_default$8,
	"./art/paint/evolved/witch/arrows-small.webp": arrows_small_default$8,
	"./art/paint/evolved/witch/arrows.webp": arrows_default$8,
	"./art/paint/evolved/witch/aura-small.webp": aura_small_default$8,
	"./art/paint/evolved/witch/aura.webp": aura_default$8,
	"./art/paint/evolved/witch/axes-small.webp": axes_small_default$8,
	"./art/paint/evolved/witch/axes.webp": axes_default$8,
	"./art/paint/evolved/witch/blades-small.webp": blades_small_default$9,
	"./art/paint/evolved/witch/blades.webp": blades_default$9,
	"./art/paint/evolved/witch/bubble-small.webp": bubble_small_default$9,
	"./art/paint/evolved/witch/bubble.webp": bubble_default$9,
	"./art/paint/evolved/witch/fireball-small.webp": fireball_small_default$6,
	"./art/paint/evolved/witch/fireball.webp": fireball_default$6,
	"./art/paint/evolved/witch/lightning-small.webp": lightning_small_default$9,
	"./art/paint/evolved/witch/lightning.webp": lightning_default$9,
	"./art/paint/evolved/wizard/arrows-small.webp": arrows_small_default$7,
	"./art/paint/evolved/wizard/arrows.webp": arrows_default$7,
	"./art/paint/evolved/wizard/aura-small.webp": aura_small_default$7,
	"./art/paint/evolved/wizard/aura.webp": aura_default$7,
	"./art/paint/evolved/wizard/axes-small.webp": axes_small_default$7,
	"./art/paint/evolved/wizard/axes.webp": axes_default$7,
	"./art/paint/evolved/wizard/blades-small.webp": blades_small_default$8,
	"./art/paint/evolved/wizard/blades.webp": blades_default$8,
	"./art/paint/evolved/wizard/bubble-small.webp": bubble_small_default$8,
	"./art/paint/evolved/wizard/bubble.webp": bubble_default$8,
	"./art/paint/evolved/wizard/lightning-small.webp": lightning_small_default$8,
	"./art/paint/evolved/wizard/lightning.webp": lightning_default$8,
	"./art/paint/evolved/wizard/nova-small.webp": nova_small_default$7,
	"./art/paint/evolved/wizard/nova.webp": nova_default$7,
	"./art/paint/fx/axe.webp": axe_default,
	"./art/paint/fx/bell.webp": bell_default,
	"./art/paint/fx/bomb.webp": bomb_default,
	"./art/paint/fx/book.webp": book_default,
	"./art/paint/fx/boomerang.webp": boomerang_default,
	"./art/paint/fx/boulder.webp": boulder_default,
	"./art/paint/fx/caltrop.webp": caltrop_default,
	"./art/paint/fx/dagger.webp": dagger_default,
	"./art/paint/fx/feather.webp": feather_default,
	"./art/paint/fx/flail.webp": flail_default,
	"./art/paint/fx/hammer.webp": hammer_default,
	"./art/paint/fx/hawk.webp": hawk_default,
	"./art/paint/fx/icebolt.webp": icebolt_default,
	"./art/paint/fx/icespike.webp": icespike_default,
	"./art/paint/fx/icicle.webp": icicle_default,
	"./art/paint/fx/knife.webp": knife_default,
	"./art/paint/fx/lavablob.webp": lavablob_default,
	"./art/paint/fx/lavarock.webp": lavarock_default,
	"./art/paint/fx/leaf.webp": leaf_default,
	"./art/paint/fx/mace.webp": mace_default,
	"./art/paint/fx/note.webp": note_default,
	"./art/paint/fx/orb.webp": orb_default,
	"./art/paint/fx/rune.webp": rune_default,
	"./art/paint/fx/shard.webp": shard_default,
	"./art/paint/fx/shield.webp": shield_default,
	"./art/paint/fx/snowball.webp": snowball_default,
	"./art/paint/fx/snowflake.webp": snowflake_default,
	"./art/paint/fx/spear.webp": spear_default,
	"./art/paint/fx/sword.webp": sword_default,
	"./art/paint/fx/thorn.webp": thorn_default,
	"./art/paint/fx/wasp.webp": wasp_default,
	"./art/paint/ground/castle.webp": castle_default,
	"./art/paint/ground/citadel.webp": citadel_default,
	"./art/paint/ground/crystal.webp": crystal_default,
	"./art/paint/ground/forest.webp": forest_default,
	"./art/paint/ground/graveyard.webp": graveyard_default,
	"./art/paint/ground/lava.webp": lava_default,
	"./art/paint/ground/peaks.webp": peaks_default,
	"./art/paint/ground/sky.webp": sky_default,
	"./art/paint/ground/sunken.webp": sunken_default,
	"./art/paint/ground/swamp.webp": swamp_default,
	"./art/paint/heroes/barbarian-hurt.webp": barbarian_hurt_default,
	"./art/paint/heroes/barbarian-stand.webp": barbarian_stand_default,
	"./art/paint/heroes/century-golden-rung-hurt.webp": century_golden_rung_hurt_default,
	"./art/paint/heroes/century-golden-rung-stand.webp": century_golden_rung_stand_default,
	"./art/paint/heroes/cleric-hurt.webp": cleric_hurt_default,
	"./art/paint/heroes/cleric-stand.webp": cleric_stand_default,
	"./art/paint/heroes/dragonkid-hurt.webp": dragonkid_hurt_default,
	"./art/paint/heroes/dragonkid-stand.webp": dragonkid_stand_default,
	"./art/paint/heroes/knight-hurt.webp": knight_hurt_default,
	"./art/paint/heroes/knight-stand.webp": knight_stand_default,
	"./art/paint/heroes/ranger-hurt.webp": ranger_hurt_default,
	"./art/paint/heroes/ranger-stand.webp": ranger_stand_default,
	"./art/paint/heroes/rogue-hurt.webp": rogue_hurt_default,
	"./art/paint/heroes/rogue-stand.webp": rogue_stand_default,
	"./art/paint/heroes/witch-hurt.webp": witch_hurt_default,
	"./art/paint/heroes/witch-stand.webp": witch_stand_default,
	"./art/paint/heroes/wizard-hurt.webp": wizard_hurt_default,
	"./art/paint/heroes/wizard-stand.webp": wizard_stand_default,
	"./art/paint/legendary/anchor-small.webp": anchor_small_default,
	"./art/paint/legendary/anchor.webp": anchor_default,
	"./art/paint/legendary/fifth-small.webp": fifth_small_default,
	"./art/paint/legendary/fifth.webp": fifth_default,
	"./art/paint/legendary/lantern-small.webp": lantern_small_default,
	"./art/paint/legendary/lantern.webp": lantern_default,
	"./art/paint/legendary/secondwind-small.webp": secondwind_small_default,
	"./art/paint/legendary/secondwind.webp": secondwind_default,
	"./art/paint/legendary/stormmight-small.webp": stormmight_small_default,
	"./art/paint/legendary/stormmight.webp": stormmight_default,
	"./art/paint/legendary/surge-small.webp": surge_small_default,
	"./art/paint/legendary/surge.webp": surge_default,
	"./art/paint/monsters/castle/bat.webp": bat_default,
	"./art/paint/monsters/castle/goblin.webp": goblin_default,
	"./art/paint/monsters/castle/goblinking.webp": goblinking_default,
	"./art/paint/monsters/castle/slime.webp": slime_default,
	"./art/paint/monsters/castle/troll.webp": troll_default,
	"./art/paint/monsters/citadel/crow.webp": crow_default,
	"./art/paint/monsters/citadel/giant.webp": giant_default,
	"./art/paint/monsters/citadel/stormgoblin.webp": stormgoblin_default,
	"./art/paint/monsters/citadel/stormking.webp": stormking_default,
	"./art/paint/monsters/citadel/stormknight.webp": stormknight_default,
	"./art/paint/monsters/crystal/beetle.webp": beetle_default,
	"./art/paint/monsters/crystal/crystalqueen.webp": crystalqueen_default,
	"./art/paint/monsters/crystal/gemgolem.webp": gemgolem_default,
	"./art/paint/monsters/crystal/shardbat.webp": shardbat_default,
	"./art/paint/monsters/crystal/wyrm.webp": wyrm_default,
	"./art/paint/monsters/forest/giantspider.webp": giantspider_default,
	"./art/paint/monsters/forest/mushroom.webp": mushroom_default,
	"./art/paint/monsters/forest/ogre.webp": ogre_default,
	"./art/paint/monsters/forest/spider.webp": spider_default,
	"./art/paint/monsters/forest/wolf.webp": wolf_default,
	"./art/paint/monsters/graveyard/boneknight.webp": boneknight_default,
	"./art/paint/monsters/graveyard/ghost.webp": ghost_default,
	"./art/paint/monsters/graveyard/lich.webp": lich_default,
	"./art/paint/monsters/graveyard/skeleton.webp": skeleton_default,
	"./art/paint/monsters/graveyard/zombie.webp": zombie_default,
	"./art/paint/monsters/lava/firedragon.webp": firedragon_default,
	"./art/paint/monsters/lava/golem.webp": golem_default,
	"./art/paint/monsters/lava/magma.webp": magma_default,
	"./art/paint/monsters/lava/slug.webp": slug_default,
	"./art/paint/monsters/lava/sprite.webp": sprite_default,
	"./art/paint/monsters/peaks/frostwolf.webp": frostwolf_default,
	"./art/paint/monsters/peaks/icedragon.webp": icedragon_default,
	"./art/paint/monsters/peaks/imp.webp": imp_default,
	"./art/paint/monsters/peaks/yeti.webp": yeti_default,
	"./art/paint/monsters/peaks/yetichief.webp": yetichief_default,
	"./art/paint/monsters/sky/cloudgolem.webp": cloudgolem_default,
	"./art/paint/monsters/sky/gargoyle.webp": gargoyle_default,
	"./art/paint/monsters/sky/harpy.webp": harpy_default,
	"./art/paint/monsters/sky/roc.webp": roc_default,
	"./art/paint/monsters/sky/stormgiant.webp": stormgiant_default,
	"./art/paint/monsters/sunken/crabknight.webp": crabknight_default,
	"./art/paint/monsters/sunken/giantcrab.webp": giantcrab_default,
	"./art/paint/monsters/sunken/jelly.webp": jelly_default,
	"./art/paint/monsters/sunken/kraken.webp": kraken_default,
	"./art/paint/monsters/sunken/raider.webp": raider_default,
	"./art/paint/monsters/swamp/bogimp.webp": bogimp_default,
	"./art/paint/monsters/swamp/hag.webp": hag_default,
	"./art/paint/monsters/swamp/hulk.webp": hulk_default,
	"./art/paint/monsters/swamp/hydra.webp": hydra_default,
	"./art/paint/monsters/swamp/wisp.webp": wisp_default,
	"./art/paint/passives/armour-small.webp": armour_small_default,
	"./art/paint/passives/armour.webp": armour_default,
	"./art/paint/passives/boots-small.webp": boots_small_default,
	"./art/paint/passives/boots.webp": boots_default,
	"./art/paint/passives/crown-small.webp": crown_small_default,
	"./art/paint/passives/crown.webp": crown_default,
	"./art/paint/passives/gauntlets-small.webp": gauntlets_small_default,
	"./art/paint/passives/gauntlets.webp": gauntlets_default,
	"./art/paint/passives/heart-small.webp": heart_small_default,
	"./art/paint/passives/heart.webp": heart_default,
	"./art/paint/passives/holywater-small.webp": holywater_small_default,
	"./art/paint/passives/holywater.webp": holywater_default,
	"./art/paint/passives/magnet-small.webp": magnet_small_default,
	"./art/paint/passives/magnet.webp": magnet_default,
	"./art/paint/passives/snow-small.webp": snow_small_default,
	"./art/paint/passives/snow.webp": snow_default,
	"./art/paint/passives/spiky-small.webp": spiky_small_default,
	"./art/paint/passives/spiky.webp": spiky_default,
	"./art/paint/passives/tome-small.webp": tome_small_default,
	"./art/paint/passives/tome.webp": tome_default,
	"./art/paint/portraits/barbarian-small.webp": barbarian_small_default,
	"./art/paint/portraits/barbarian.webp": barbarian_default,
	"./art/paint/portraits/cleric-small.webp": cleric_small_default,
	"./art/paint/portraits/cleric.webp": cleric_default,
	"./art/paint/portraits/dragonkid-small.webp": dragonkid_small_default,
	"./art/paint/portraits/dragonkid.webp": dragonkid_default,
	"./art/paint/portraits/knight-small.webp": knight_small_default,
	"./art/paint/portraits/knight.webp": knight_default,
	"./art/paint/portraits/ranger-small.webp": ranger_small_default,
	"./art/paint/portraits/ranger.webp": ranger_default,
	"./art/paint/portraits/rogue-small.webp": rogue_small_default,
	"./art/paint/portraits/rogue.webp": rogue_default,
	"./art/paint/portraits/witch-small.webp": witch_small_default,
	"./art/paint/portraits/witch.webp": witch_default,
	"./art/paint/portraits/wizard-small.webp": wizard_small_default,
	"./art/paint/portraits/wizard.webp": wizard_default,
	"./art/paint/weapons/arrows-small.webp": arrows_small_default$6,
	"./art/paint/weapons/arrows.webp": arrows_default$6,
	"./art/paint/weapons/aura-small.webp": aura_small_default$6,
	"./art/paint/weapons/aura.webp": aura_default$6,
	"./art/paint/weapons/axes-small.webp": axes_small_default$6,
	"./art/paint/weapons/axes.webp": axes_default$6,
	"./art/paint/weapons/barbarian/arrows-small.webp": arrows_small_default$5,
	"./art/paint/weapons/barbarian/arrows.webp": arrows_default$5,
	"./art/paint/weapons/barbarian/aura-small.webp": aura_small_default$5,
	"./art/paint/weapons/barbarian/aura.webp": aura_default$5,
	"./art/paint/weapons/barbarian/blades-small.webp": blades_small_default$7,
	"./art/paint/weapons/barbarian/blades.webp": blades_default$7,
	"./art/paint/weapons/barbarian/bubble-small.webp": bubble_small_default$7,
	"./art/paint/weapons/barbarian/bubble.webp": bubble_default$7,
	"./art/paint/weapons/barbarian/fireball-small.webp": fireball_small_default$5,
	"./art/paint/weapons/barbarian/fireball.webp": fireball_default$5,
	"./art/paint/weapons/barbarian/lightning-small.webp": lightning_small_default$7,
	"./art/paint/weapons/barbarian/lightning.webp": lightning_default$7,
	"./art/paint/weapons/barbarian/nova-small.webp": nova_small_default$6,
	"./art/paint/weapons/barbarian/nova.webp": nova_default$6,
	"./art/paint/weapons/blades-small.webp": blades_small_default$6,
	"./art/paint/weapons/blades.webp": blades_default$6,
	"./art/paint/weapons/bubble-small.webp": bubble_small_default$6,
	"./art/paint/weapons/bubble.webp": bubble_default$6,
	"./art/paint/weapons/cleric/arrows-small.webp": arrows_small_default$4,
	"./art/paint/weapons/cleric/arrows.webp": arrows_default$4,
	"./art/paint/weapons/cleric/axes-small.webp": axes_small_default$5,
	"./art/paint/weapons/cleric/axes.webp": axes_default$5,
	"./art/paint/weapons/cleric/blades-small.webp": blades_small_default$5,
	"./art/paint/weapons/cleric/blades.webp": blades_default$5,
	"./art/paint/weapons/cleric/bubble-small.webp": bubble_small_default$5,
	"./art/paint/weapons/cleric/bubble.webp": bubble_default$5,
	"./art/paint/weapons/cleric/fireball-small.webp": fireball_small_default$4,
	"./art/paint/weapons/cleric/fireball.webp": fireball_default$4,
	"./art/paint/weapons/cleric/lightning-small.webp": lightning_small_default$6,
	"./art/paint/weapons/cleric/lightning.webp": lightning_default$6,
	"./art/paint/weapons/cleric/nova-small.webp": nova_small_default$5,
	"./art/paint/weapons/cleric/nova.webp": nova_default$5,
	"./art/paint/weapons/dragonkid/arrows-small.webp": arrows_small_default$3,
	"./art/paint/weapons/dragonkid/arrows.webp": arrows_default$3,
	"./art/paint/weapons/dragonkid/aura-small.webp": aura_small_default$4,
	"./art/paint/weapons/dragonkid/aura.webp": aura_default$4,
	"./art/paint/weapons/dragonkid/axes-small.webp": axes_small_default$4,
	"./art/paint/weapons/dragonkid/axes.webp": axes_default$4,
	"./art/paint/weapons/dragonkid/blades-small.webp": blades_small_default$4,
	"./art/paint/weapons/dragonkid/blades.webp": blades_default$4,
	"./art/paint/weapons/dragonkid/bubble-small.webp": bubble_small_default$4,
	"./art/paint/weapons/dragonkid/bubble.webp": bubble_default$4,
	"./art/paint/weapons/dragonkid/lightning-small.webp": lightning_small_default$5,
	"./art/paint/weapons/dragonkid/lightning.webp": lightning_default$5,
	"./art/paint/weapons/dragonkid/nova-small.webp": nova_small_default$4,
	"./art/paint/weapons/dragonkid/nova.webp": nova_default$4,
	"./art/paint/weapons/fireball-small.webp": fireball_small_default$3,
	"./art/paint/weapons/fireball.webp": fireball_default$3,
	"./art/paint/weapons/lightning-small.webp": lightning_small_default$4,
	"./art/paint/weapons/lightning.webp": lightning_default$4,
	"./art/paint/weapons/nova-small.webp": nova_small_default$3,
	"./art/paint/weapons/nova.webp": nova_default$3,
	"./art/paint/weapons/ranger/aura-small.webp": aura_small_default$3,
	"./art/paint/weapons/ranger/aura.webp": aura_default$3,
	"./art/paint/weapons/ranger/axes-small.webp": axes_small_default$3,
	"./art/paint/weapons/ranger/axes.webp": axes_default$3,
	"./art/paint/weapons/ranger/blades-small.webp": blades_small_default$3,
	"./art/paint/weapons/ranger/blades.webp": blades_default$3,
	"./art/paint/weapons/ranger/bubble-small.webp": bubble_small_default$3,
	"./art/paint/weapons/ranger/bubble.webp": bubble_default$3,
	"./art/paint/weapons/ranger/fireball-small.webp": fireball_small_default$2,
	"./art/paint/weapons/ranger/fireball.webp": fireball_default$2,
	"./art/paint/weapons/ranger/lightning-small.webp": lightning_small_default$3,
	"./art/paint/weapons/ranger/lightning.webp": lightning_default$3,
	"./art/paint/weapons/ranger/nova-small.webp": nova_small_default$2,
	"./art/paint/weapons/ranger/nova.webp": nova_default$2,
	"./art/paint/weapons/rogue/arrows-small.webp": arrows_small_default$2,
	"./art/paint/weapons/rogue/arrows.webp": arrows_default$2,
	"./art/paint/weapons/rogue/aura-small.webp": aura_small_default$2,
	"./art/paint/weapons/rogue/aura.webp": aura_default$2,
	"./art/paint/weapons/rogue/axes-small.webp": axes_small_default$2,
	"./art/paint/weapons/rogue/axes.webp": axes_default$2,
	"./art/paint/weapons/rogue/blades-small.webp": blades_small_default$2,
	"./art/paint/weapons/rogue/blades.webp": blades_default$2,
	"./art/paint/weapons/rogue/bubble-small.webp": bubble_small_default$2,
	"./art/paint/weapons/rogue/bubble.webp": bubble_default$2,
	"./art/paint/weapons/rogue/fireball-small.webp": fireball_small_default$1,
	"./art/paint/weapons/rogue/fireball.webp": fireball_default$1,
	"./art/paint/weapons/rogue/lightning-small.webp": lightning_small_default$2,
	"./art/paint/weapons/rogue/lightning.webp": lightning_default$2,
	"./art/paint/weapons/rogue/nova-small.webp": nova_small_default$1,
	"./art/paint/weapons/rogue/nova.webp": nova_default$1,
	"./art/paint/weapons/witch/arrows-small.webp": arrows_small_default$1,
	"./art/paint/weapons/witch/arrows.webp": arrows_default$1,
	"./art/paint/weapons/witch/aura-small.webp": aura_small_default$1,
	"./art/paint/weapons/witch/aura.webp": aura_default$1,
	"./art/paint/weapons/witch/axes-small.webp": axes_small_default$1,
	"./art/paint/weapons/witch/axes.webp": axes_default$1,
	"./art/paint/weapons/witch/blades-small.webp": blades_small_default$1,
	"./art/paint/weapons/witch/blades.webp": blades_default$1,
	"./art/paint/weapons/witch/bubble-small.webp": bubble_small_default$1,
	"./art/paint/weapons/witch/bubble.webp": bubble_default$1,
	"./art/paint/weapons/witch/fireball-small.webp": fireball_small_default,
	"./art/paint/weapons/witch/fireball.webp": fireball_default,
	"./art/paint/weapons/witch/lightning-small.webp": lightning_small_default$1,
	"./art/paint/weapons/witch/lightning.webp": lightning_default$1,
	"./art/paint/weapons/wizard/arrows-small.webp": arrows_small_default,
	"./art/paint/weapons/wizard/arrows.webp": arrows_default,
	"./art/paint/weapons/wizard/aura-small.webp": aura_small_default,
	"./art/paint/weapons/wizard/aura.webp": aura_default,
	"./art/paint/weapons/wizard/axes-small.webp": axes_small_default,
	"./art/paint/weapons/wizard/axes.webp": axes_default,
	"./art/paint/weapons/wizard/blades-small.webp": blades_small_default,
	"./art/paint/weapons/wizard/blades.webp": blades_default,
	"./art/paint/weapons/wizard/bubble-small.webp": bubble_small_default,
	"./art/paint/weapons/wizard/bubble.webp": bubble_default,
	"./art/paint/weapons/wizard/lightning-small.webp": lightning_small_default,
	"./art/paint/weapons/wizard/lightning.webp": lightning_default,
	"./art/paint/weapons/wizard/nova-small.webp": nova_small_default,
	"./art/paint/weapons/wizard/nova.webp": nova_default
});
/** The address of a painted picture, e.g. `monsters/castle/goblin`, or undefined if it isn't painted. */
var paint = (path) => FILES$1[`./art/paint/${path}.webp`];
var images = /* @__PURE__ */ new Map();
var loaded = 0;
/** Bumps each time a painted picture finishes downloading, so the canvas knows to rebuild its stamps. */
var paintedCount = () => loaded;
/**
* A painted picture ready to draw on the canvas, or null while it downloads (or if it isn't painted). Starts the
* download the first time it is asked for.
*/
function paintedImage(path) {
	const known = images.get(path);
	if (known !== void 0) return known && known.complete && known.naturalWidth > 0 ? known : null;
	const url = paint(path);
	if (!url || typeof Image !== "function") {
		images.set(path, null);
		return null;
	}
	const img = new Image();
	img.decoding = "async";
	img.onload = () => {
		loaded++;
	};
	img.onerror = () => {
		images.set(path, null);
	};
	img.src = url;
	images.set(path, img);
	return null;
}
var heroArt = (hero, pose) => `heroes/${hero}-${pose}`;
var monsterArt = (map, monster) => `monsters/${map}/${monster}`;
var groundArt = (map) => `ground/${map}`;
//#endregion
//#region src/games/goblinstorm/look.ts
var MAP_LOOKS = {
	castle: {
		ground: "#5f9b45",
		ground2: "#6eab50",
		bits: [
			"#4c823a",
			"#86bf5d",
			"#f4e27a",
			"#f29bc0",
			"#9a9a8c"
		],
		vignette: "rgba(20,40,10,0.45)"
	},
	forest: {
		ground: "#2f4f2c",
		ground2: "#3a5d33",
		bits: [
			"#24401f",
			"#4e7a3d",
			"#7a5a3a",
			"#b9e27d",
			"#5b4632"
		],
		vignette: "rgba(5,15,8,0.6)"
	},
	graveyard: {
		ground: "#4a4a5c",
		ground2: "#555569",
		bits: [
			"#3a3a4a",
			"#6c6c84",
			"#8f8fa6",
			"#8bd0a0",
			"#2e2e3a"
		],
		vignette: "rgba(10,8,25,0.6)"
	},
	peaks: {
		ground: "#d9e6f2",
		ground2: "#e8f1f9",
		bits: [
			"#b9cde0",
			"#ffffff",
			"#9fb8d0",
			"#cfe6ff",
			"#8aa3bb"
		],
		vignette: "rgba(40,70,110,0.4)"
	},
	lava: {
		ground: "#3a2622",
		ground2: "#46302a",
		bits: [
			"#2a1a17",
			"#ff7a2a",
			"#ffb347",
			"#5a3a30",
			"#c2401c"
		],
		vignette: "rgba(40,5,0,0.6)"
	},
	sunken: {
		ground: "#1f5f6e",
		ground2: "#26707f",
		bits: [
			"#174a56",
			"#3fa3a8",
			"#f0d58a",
			"#e27a8a",
			"#8ad8d0"
		],
		vignette: "rgba(0,25,45,0.6)"
	},
	sky: {
		ground: "#9fb4d6",
		ground2: "#b3c6e2",
		bits: [
			"#8aa0c4",
			"#ffffff",
			"#dfe8f6",
			"#ffe68a",
			"#6f86ad"
		],
		vignette: "rgba(30,35,80,0.55)"
	},
	crystal: {
		ground: "#2c2448",
		ground2: "#352b56",
		bits: [
			"#231c3a",
			"#9a7aff",
			"#6ae6ff",
			"#ff8ad8",
			"#4a3d78"
		],
		vignette: "rgba(10,5,30,0.65)"
	},
	swamp: {
		ground: "#2c3a2a",
		ground2: "#344432",
		bits: [
			"#222e20",
			"#5a7a3a",
			"#8ab04a",
			"#b6e86a",
			"#3e2f2a"
		],
		vignette: "rgba(5,10,5,0.7)"
	},
	citadel: {
		ground: "#3a3a4a",
		ground2: "#44445a",
		bits: [
			"#2e2e3c",
			"#7a7a9a",
			"#ffd84a",
			"#8ad0ff",
			"#56566e"
		],
		vignette: "rgba(15,10,35,0.65)"
	}
};
/** By monster id (shared/goblinstorm/config.ts MAPS). */
var MONSTER_LOOKS = {
	goblin: {
		shape: "critter",
		body: "#7bc043",
		dark: "#4e8a26",
		eye: "#fff36b",
		ears: "pointy"
	},
	bat: {
		shape: "winged",
		body: "#6b4c8a",
		dark: "#3f2a57",
		eye: "#ffde59"
	},
	slime: {
		shape: "blob",
		body: "#59d1c9",
		dark: "#2a958e",
		eye: "#123"
	},
	troll: {
		shape: "brute",
		body: "#8a9a6b",
		dark: "#5a6a44",
		eye: "#ffcf3a",
		tusks: true
	},
	goblinking: {
		shape: "critter",
		body: "#5fae32",
		dark: "#3a7a1a",
		eye: "#ff5a3a",
		ears: "pointy",
		crown: true
	},
	mushroom: {
		shape: "mushroom",
		body: "#e2493b",
		dark: "#9e2a20",
		eye: "#222",
		spots: "#fff3e0"
	},
	wolf: {
		shape: "critter",
		body: "#7d7f8c",
		dark: "#4e505c",
		eye: "#ffdd55",
		ears: "pointy"
	},
	spider: {
		shape: "spider",
		body: "#3a2e45",
		dark: "#1d1626",
		eye: "#ff4a4a"
	},
	giantspider: {
		shape: "spider",
		body: "#4b2a5c",
		dark: "#24112e",
		eye: "#ff3030",
		spots: "#d33a3a"
	},
	ogre: {
		shape: "brute",
		body: "#9c7a4f",
		dark: "#6a4e2e",
		eye: "#fff36b",
		tusks: true,
		horns: true
	},
	skeleton: {
		shape: "skull",
		body: "#ece6d6",
		dark: "#a89f88",
		eye: "#2a2235"
	},
	ghost: {
		shape: "ghost",
		body: "#dfe8ff",
		dark: "#9fb0d8",
		eye: "#2a2a55"
	},
	zombie: {
		shape: "brute",
		body: "#7fae7a",
		dark: "#4e7a4a",
		eye: "#f5f5a0"
	},
	boneknight: {
		shape: "skull",
		body: "#d9d3c0",
		dark: "#6c6c80",
		eye: "#ff4040",
		horns: true
	},
	lich: {
		shape: "ghost",
		body: "#7a4fb0",
		dark: "#3e2266",
		eye: "#7dffb0",
		crown: true
	},
	imp: {
		shape: "critter",
		body: "#8fd3ff",
		dark: "#4a9ad0",
		eye: "#fff",
		horns: true
	},
	frostwolf: {
		shape: "critter",
		body: "#e8f4ff",
		dark: "#9fc0de",
		eye: "#3aa0ff",
		ears: "pointy"
	},
	yeti: {
		shape: "brute",
		body: "#f4f7fb",
		dark: "#b9c6d6",
		eye: "#3a5aa0",
		horns: true
	},
	yetichief: {
		shape: "brute",
		body: "#e6eef8",
		dark: "#8fa4c0",
		eye: "#ff5a5a",
		horns: true,
		crown: true
	},
	icedragon: {
		shape: "dragon",
		body: "#7fc8ff",
		dark: "#3a7ab8",
		eye: "#fff",
		horns: true
	},
	sprite: {
		shape: "flame",
		body: "#ffb02e",
		dark: "#ff5a1f",
		eye: "#5a1a00"
	},
	slug: {
		shape: "blob",
		body: "#ff7a3a",
		dark: "#b8401a",
		eye: "#2a0a00",
		spots: "#ffd36b"
	},
	magma: {
		shape: "brute",
		body: "#4a3a36",
		dark: "#2a1e1c",
		eye: "#ffb02e",
		spots: "#ff6a1f"
	},
	golem: {
		shape: "brute",
		body: "#5a4a44",
		dark: "#2e2420",
		eye: "#ff7a2a",
		spots: "#ff5a1f",
		horns: true
	},
	firedragon: {
		shape: "dragon",
		body: "#e2452b",
		dark: "#8a1e10",
		eye: "#ffe36b",
		horns: true
	},
	raider: {
		shape: "critter",
		body: "#3fa38a",
		dark: "#22665a",
		eye: "#fff36b",
		ears: "round"
	},
	jelly: {
		shape: "ghost",
		body: "#ff9ad8",
		dark: "#c25aa0",
		eye: "#4a1a3a"
	},
	crabknight: {
		shape: "spider",
		body: "#e2573b",
		dark: "#9e2e1a",
		eye: "#fff"
	},
	giantcrab: {
		shape: "spider",
		body: "#ff6a3a",
		dark: "#a83a1a",
		eye: "#fff",
		spots: "#ffd08a",
		crown: true
	},
	kraken: {
		shape: "spider",
		body: "#7a4fb0",
		dark: "#3e2266",
		eye: "#ffe36b",
		spots: "#c8a0ff",
		crown: true
	},
	harpy: {
		shape: "winged",
		body: "#8a9ad0",
		dark: "#4e5a8a",
		eye: "#fff36b"
	},
	gargoyle: {
		shape: "winged",
		body: "#7a7a86",
		dark: "#4a4a54",
		eye: "#ff5a3a",
		horns: true
	},
	cloudgolem: {
		shape: "blob",
		body: "#eef4ff",
		dark: "#a8b8d8",
		eye: "#3a5aa0"
	},
	roc: {
		shape: "winged",
		body: "#e8b84a",
		dark: "#9a6a1a",
		eye: "#3a2a00",
		crown: true
	},
	stormgiant: {
		shape: "brute",
		body: "#6a8ad0",
		dark: "#344a80",
		eye: "#fff36b",
		horns: true,
		crown: true
	},
	beetle: {
		shape: "spider",
		body: "#4ad0c8",
		dark: "#207a74",
		eye: "#fff"
	},
	shardbat: {
		shape: "winged",
		body: "#b98bff",
		dark: "#6a3ab0",
		eye: "#fff"
	},
	gemgolem: {
		shape: "brute",
		body: "#8a6ad8",
		dark: "#4a3088",
		eye: "#6ae6ff",
		spots: "#ff8ad8"
	},
	crystalqueen: {
		shape: "ghost",
		body: "#c8b0ff",
		dark: "#7a5ad0",
		eye: "#2a1a55",
		crown: true
	},
	wyrm: {
		shape: "dragon",
		body: "#9a7aff",
		dark: "#4a2ab0",
		eye: "#6ae6ff",
		horns: true
	},
	bogimp: {
		shape: "critter",
		body: "#6a8a3a",
		dark: "#3e5a1e",
		eye: "#ffde59",
		horns: true
	},
	wisp: {
		shape: "flame",
		body: "#b6ff8a",
		dark: "#4ab05a",
		eye: "#1a3a1a"
	},
	hulk: {
		shape: "brute",
		body: "#4e6a3a",
		dark: "#2a3e1e",
		eye: "#d8ff6a",
		spots: "#7a5a3a"
	},
	hag: {
		shape: "ghost",
		body: "#6a7a5a",
		dark: "#3a4632",
		eye: "#d8ff6a",
		crown: true
	},
	hydra: {
		shape: "dragon",
		body: "#2e4a3a",
		dark: "#14261c",
		eye: "#b6ff6a",
		horns: true
	},
	stormgoblin: {
		shape: "critter",
		body: "#5a8ad0",
		dark: "#2e5a9a",
		eye: "#fff36b",
		ears: "pointy"
	},
	crow: {
		shape: "winged",
		body: "#3a3a4e",
		dark: "#1a1a26",
		eye: "#8ad0ff"
	},
	giant: {
		shape: "brute",
		body: "#6a9a5a",
		dark: "#3a6030",
		eye: "#ffde59",
		tusks: true
	},
	stormknight: {
		shape: "skull",
		body: "#c8d0e0",
		dark: "#5a6a8a",
		eye: "#8ad0ff",
		horns: true
	},
	stormking: {
		shape: "critter",
		body: "#4a7ad8",
		dark: "#22448a",
		eye: "#ffe36b",
		ears: "pointy",
		crown: true,
		horns: true
	}
};
var HERO_LOOKS = {
	knight: {
		body: "#b8c2cc",
		trim: "#e8eef2",
		skin: "#f2c9a0",
		cape: "#2f6fd6",
		hat: "helmet"
	},
	ranger: {
		body: "#3f8a3a",
		trim: "#a8d86a",
		skin: "#e9b98c",
		cape: "#2a5a2a",
		hat: "hood"
	},
	wizard: {
		body: "#5a3fb0",
		trim: "#ffd84a",
		skin: "#f2c9a0",
		cape: "#3a2580",
		hat: "pointy"
	},
	barbarian: {
		body: "#a0603a",
		trim: "#e0c08a",
		skin: "#e0a070",
		cape: "#7a2a1a",
		hat: "horns"
	},
	cleric: {
		body: "#f2efe6",
		trim: "#ffd84a",
		skin: "#f2c9a0",
		cape: "#d9b34a",
		hat: "halo"
	},
	rogue: {
		body: "#3a3a4a",
		trim: "#b05ad9",
		skin: "#e9b98c",
		cape: "#1e1e2a",
		hat: "mask"
	},
	witch: {
		body: "#7fc8ff",
		trim: "#ffffff",
		skin: "#f6dccc",
		cape: "#3a6ab0",
		hat: "witch"
	},
	dragonkid: {
		body: "#e2452b",
		trim: "#ffd36b",
		skin: "#f2a070",
		cape: "#8a1e10",
		hat: "dragon"
	}
};
/** Each weapon's colour: its shots, its card frame and its evolution's flash. */
var WEAPON_COLOUR = {
	blades: {
		main: "#dfe9f5",
		glow: "#7fd0ff",
		evolved: "#ffcf4a"
	},
	fireball: {
		main: "#ff8a2a",
		glow: "#ffb347",
		evolved: "#ff4a1a"
	},
	lightning: {
		main: "#fff36b",
		glow: "#9fd8ff",
		evolved: "#b98bff"
	},
	aura: {
		main: "#ffe68a",
		glow: "#fff3b0",
		evolved: "#ffa23a"
	},
	nova: {
		main: "#bfe8ff",
		glow: "#7fd0ff",
		evolved: "#e8f8ff"
	},
	axes: {
		main: "#c9a06a",
		glow: "#ffd08a",
		evolved: "#ff8a4a"
	},
	arrows: {
		main: "#f2e2b8",
		glow: "#c8ff8a",
		evolved: "#8aff9a"
	},
	bubble: {
		main: "#9ae6ff",
		glow: "#c8f4ff",
		evolved: "#ff9ad8"
	}
};
/** Stand-in card pictures until the icons are painted. */
var WEAPON_ICON = {
	blades: "⚔️",
	fireball: "🔥",
	lightning: "⚡",
	aura: "🌟",
	nova: "❄️",
	axes: "🪓",
	arrows: "🏹",
	bubble: "🫧"
};
var PASSIVE_ICON = {
	armour: "🛡️",
	spiky: "🌵",
	boots: "👢",
	tome: "📖",
	crown: "👑",
	holywater: "💧",
	snow: "💠",
	gauntlets: "🧤",
	magnet: "🧲",
	heart: "❤️"
};
var HERO_ICON = {
	knight: "🛡️",
	ranger: "🏹",
	wizard: "🧙",
	barbarian: "🪓",
	cleric: "✨",
	rogue: "🗡️",
	witch: "❄️",
	dragonkid: "🐉"
};
var MAP_ICON = {
	castle: "🏰",
	forest: "🌲",
	graveyard: "🪦",
	peaks: "🏔️",
	lava: "🌋",
	sunken: "🌊",
	sky: "⛈️",
	crystal: "💎",
	swamp: "🌫️",
	citadel: "🌪️"
};
//#endregion
//#region src/games/goblinstorm/heroPowers.ts
/**
* Each hero's own version of the 8 weapons (James, 20 Nov 2026): a Wizard casts spells, a Ranger uses the forest, and
* so on. Only the name, blurb, picture and colour change; every hero's "blades" works exactly like every other's
* (shared/goblinstorm/config.ts WEAPONS has the rules). The Knight uses the plain set. A hero whose starting weapon
* already suits them keeps it (no entry here), e.g. the Wizard's Fireball.
*
* Pictures: weapons/<hero>/<weapon> and evolved/<hero>/<weapon>, painted from docs/goblinstorm-art/config.json; a
* picture that isn't painted falls back to the plain one.
*/
var p = (name, blurb, evolved, evolvedBlurb) => ({
	name,
	blurb,
	evolved,
	evolvedBlurb
});
var HERO_POWERS = {
	ranger: {
		blades: p("Whirling Leaves", "Sharp leaves whirl around you.", "Leaf Storm", "A storm of leaves shreds the whole screen."),
		fireball: p("Hunting Hawk", "A hawk dives at the nearest monster.", "Hawk Flock", "A flock of hawks dives on every monster."),
		lightning: p("Stinging Wasps", "Wasps sting random monsters.", "Hornet Swarm", "Hornets sting the whole screen."),
		aura: p("Thorn Ring", "A ring of thorns hurts monsters near you.", "Wild Brambles", "Brambles burst across the screen."),
		nova: p("Tangle Vines", "Rings of vines slow and hurt monsters.", "Forest Grasp", "Roots grab the whole screen."),
		axes: p("Boomerangs", "Boomerangs loop up and swoop down through monsters.", "Boomerang Tornado", "A tornado of boomerangs tears through everything."),
		bubble: p("Bark Shield", "Tree bark blocks a hit, then grows back.", "Great Oak", "A great oak blasts monsters away.")
	},
	wizard: {
		blades: p("Orbiting Runes", "Glowing runes circle around you.", "Rune Storm", "A storm of runes shreds the whole screen."),
		lightning: p("Magic Missiles", "Magic bolts strike random monsters.", "Star Fall", "Stars crash down across the whole screen."),
		aura: p("Arcane Circle", "A magic circle hurts monsters near you.", "Spell Burst", "Magic bursts across the screen."),
		nova: p("Time Ripple", "Rings of time magic slow and hurt monsters.", "Time Stop", "Time freezes the whole screen."),
		axes: p("Flying Spellbooks", "Spellbooks fly up and slam down through monsters.", "Book Tornado", "A tornado of spellbooks tears through everything."),
		arrows: p("Wand Sparks", "Sparks shoot the way you are going.", "Spark Rain", "Sparks rain from the sky on every monster."),
		bubble: p("Magic Shield", "A magic bubble blocks a hit, then grows back.", "Crystal Fortress", "A crystal fortress blasts monsters away.")
	},
	barbarian: {
		blades: p("Whirling Flails", "Spiked flails spin around you.", "Flail Storm", "A storm of flails smashes the whole screen."),
		fireball: p("Hurled Boulder", "Hurls a boulder at the nearest monster.", "Boulder Barrage", "Boulders crash down on every monster."),
		lightning: p("Thunder Stomp", "Your stomps shake the ground under random monsters.", "Earthquake", "An earthquake shakes the whole screen."),
		aura: p("Battle Fury", "A red glow of fury hurts monsters near you.", "Berserk Blaze", "Fury blazes across the screen."),
		nova: p("Battle Cry", "Rings of shouting slow and hurt monsters.", "Mighty Roar", "A huge roar booms across the whole screen."),
		arrows: p("Throwing Spears", "Spears fly the way you are going.", "Spear Rain", "Spears rain from the sky on every monster."),
		bubble: p("War Shield", "A wooden shield blocks a hit, then comes back.", "Iron Fortress", "An iron fortress blasts monsters away.")
	},
	cleric: {
		blades: p("Holy Hammers", "Glowing hammers spin around you.", "Hammer Halo", "A halo of hammers smashes the whole screen."),
		fireball: p("Holy Orb", "Throws a glowing orb at the nearest monster.", "Orb Storm", "Glowing orbs rain on every monster."),
		lightning: p("Sunbeams", "Beams of light strike random monsters.", "Judgement", "Light strikes the whole screen."),
		nova: p("Holy Bell", "Rings from a holy bell slow and hurt monsters.", "Great Bell", "A great bell rings across the whole screen."),
		axes: p("Holy Maces", "Maces fly up and crash down through monsters.", "Mace Tornado", "A tornado of maces tears through everything."),
		arrows: p("Light Darts", "Darts of light fly the way you are going.", "Light Rain", "Light rains from the sky on every monster."),
		bubble: p("Angel Shield", "A shining shield blocks a hit, then comes back.", "Angel Wings", "Angel wings blast monsters away.")
	},
	rogue: {
		blades: p("Spinning Daggers", "Daggers spin around you.", "Dagger Storm", "A storm of daggers shreds the whole screen."),
		fireball: p("Smoke Bombs", "Throws a smoke bomb at the nearest monster.", "Bomb Barrage", "Bombs rain down on every monster."),
		lightning: p("Shadow Strikes", "Shadows strike random monsters.", "Shadow Army", "Shadows strike the whole screen."),
		aura: p("Caltrops", "Spiky caltrops hurt monsters near you.", "Spike Field", "Spikes burst across the screen."),
		nova: p("Sticky Nets", "Rings of net slow and hurt monsters.", "Giant Net", "A giant net covers the whole screen."),
		axes: p("Throwing Stars", "Stars fly up and crash down through monsters.", "Star Tornado", "A tornado of throwing stars tears through everything."),
		arrows: p("Throwing Knives", "Knives fly the way you are going.", "Knife Rain", "Knives rain from the sky on every monster."),
		bubble: p("Shadow Cloak", "A cloak hides you from one hit, then comes back.", "Night Veil", "Darkness blasts monsters away.")
	},
	witch: {
		blades: p("Icicle Ring", "Icicles spin around you.", "Icicle Storm", "A storm of icicles shreds the whole screen."),
		fireball: p("Ice Bolt", "Throws ice at the nearest monster.", "Hailstorm", "Hail rains down on every monster."),
		lightning: p("Frost Spikes", "Ice spikes burst under random monsters.", "Glacier Burst", "Ice bursts across the whole screen."),
		aura: p("Chill Circle", "A frosty circle hurts monsters near you.", "Polar Flare", "Cold light bursts across the screen."),
		axes: p("Snowballs", "Snowballs fly up and crash down through monsters.", "Snowball Avalanche", "An avalanche of snowballs tears through everything."),
		arrows: p("Ice Shards", "Ice shards fly the way you are going.", "Shard Rain", "Ice shards rain from the sky on every monster."),
		bubble: p("Ice Wall", "Ice blocks a hit, then grows back.", "Ice Castle", "An ice castle blasts monsters away.")
	},
	dragonkid: {
		blades: p("Ember Ring", "Hot embers spin around you.", "Inferno Ring", "A ring of fire scorches the whole screen."),
		lightning: p("Lava Bursts", "Lava bursts under random monsters.", "Volcano", "Lava erupts across the whole screen."),
		aura: p("Dragon Heat", "Hot air hurts monsters near you.", "Dragon Sun", "Dragon fire bursts across the screen."),
		nova: p("Smoke Rings", "Smoke rings slow and hurt monsters.", "Ash Storm", "Ash fills the whole screen."),
		axes: p("Lava Rocks", "Hot rocks fly up and crash down through monsters.", "Lava Tornado", "A tornado of hot rocks tears through everything."),
		arrows: p("Fire Breath", "Flames shoot the way you are going.", "Flame Rain", "Flames rain from the sky on every monster."),
		bubble: p("Scale Shield", "Dragon scales block a hit, then grow back.", "Dragon Wings", "Giant wings blast monsters away.")
	}
};
/** A hero's words for a weapon: their own version, or the plain one. */
function powerWords(hero, weapon) {
	const own = HERO_POWERS[hero]?.[weapon];
	if (own) return own;
	const w = WEAPONS[weapon];
	return {
		name: w.name,
		blurb: w.blurb,
		evolved: w.evolved.name,
		evolvedBlurb: w.evolved.blurb
	};
}
/** The picture path for a hero's weapon (or its evolved form): their own if painted, else the plain one. */
function powerPic(hero, weapon, evolved = false) {
	const folder = evolved ? "evolved" : "weapons";
	const own = `${folder}/${hero}/${weapon}`;
	return HERO_POWERS[hero]?.[weapon] && paint(own) ? own : `${folder}/${weapon}`;
}
/** Each hero's colour, mixed into their own weapons' colours (the Knight and kept weapons stay as they are). */
var HERO_TINT = {
	ranger: "#5fd35a",
	wizard: "#9a6bff",
	barbarian: "#e2552b",
	cleric: "#ffd84a",
	rogue: "#8a5ad0",
	witch: "#7fd8ff",
	dragonkid: "#ff6a1a"
};
var mix = (a, b, t) => {
	const n = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
	return "#" + [
		0,
		1,
		2
	].map((i) => Math.round(n(a, i) * (1 - t) + n(b, i) * t).toString(16).padStart(2, "0")).join("");
};
/** A hero's colours for a weapon: the plain colours pulled toward the hero's tint. */
function powerColour(hero, weapon) {
	const base = WEAPON_COLOUR[weapon];
	const tint = HERO_TINT[hero];
	if (!tint || !HERO_POWERS[hero]?.[weapon]) return base;
	return {
		main: mix(base.main, tint, .6),
		glow: mix(base.glow, tint, .6),
		evolved: mix(base.evolved, tint, .45)
	};
}
//#endregion
//#region src/games/goblinstorm/Pic.tsx
var import_jsx_runtime = require_jsx_runtime();
/**
* A painted icon or portrait (docs/GOBLINSTORM-ART-PLAN.md) with its emoji stand-in as the fallback: shown while the
* picture isn't painted, and if it fails to download. `small` uses the smaller copy, for little spots on screen.
*/
function Pic({ path, fallback, small = false, className }) {
	const url = (small ? paint(`${path}-small`) : void 0) ?? paint(path);
	const [broken, setBroken] = (0, import_react.useState)(false);
	if (!url || broken) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: fallback });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: `gs-pic${className ? ` ${className}` : ""}`,
		src: url,
		alt: "",
		draggable: false,
		onError: () => setBroken(true)
	});
}
//#endregion
//#region src/games/goblinstorm/BetweenRuns.tsx
/**
* Goblin Storm between runs (docs/GOBLINSTORM-PLAN.md, "Between runs", stage 5): the gold shop and the Weapon Codex.
*
* The shop only shows prices; the server does the buying (`buy_goblinstorm()`, one locked update on the pupil's own
* save) and the next run is played with the shop the server keeps when it starts. The Codex is read from the save:
* each weapon once picked up, each evolution once made, and the passive that evolves it.
*/
var SHOP_ICON = {
	might: "💪",
	armour: "🛡️",
	speed: "👟",
	health: "❤️",
	magnet: "🧲",
	gold: "🪙"
};
/** Stand-ins until a Legendary icon (art/paint/legendary/<id>) loads. */
var LEGEND_ICON = {
	fifth: "⚔️",
	secondwind: "🪶",
	stormmight: "👊",
	surge: "💥",
	anchor: "⚓",
	lantern: "🏮"
};
/** "🪙 120 gold", or once everything (the Legendary row too) is bought, only the best haul from one run. */
function GoldLine({ save }) {
	return allBought(save.shop) && legendAllBought(save.shop) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "gs-gold",
		children: [
			"🏆 Best haul ",
			save.bestGold,
			" gold"
		]
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "gs-gold",
		children: [
			"🪙 ",
			save.gold,
			" gold"
		]
	});
}
var codexOf = (save) => codexCount(save.weapons, save.codex);
function ShopScreen({ backend, save, onSave }) {
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)(null);
	const done = allBought(save.shop);
	const buy = async (id) => {
		setBusy(id);
		setNote(null);
		const legend = id in LEGENDARY;
		const name = legend ? LEGENDARY[id].name : SHOP[id].name;
		try {
			const r = await backend.buy(id);
			onSave({
				...save,
				gold: r.gold,
				shop: r.shop
			});
			if (r.bought) setNote(`${name} is now level ${legend ? legendLevelOf(r.shop, id) : shopLevelOf(r.shop, id)}!`);
			else setNote(r.reason === "top" ? `${name} is already at the top.` : r.reason === "none" ? "Finish a run to start saving gold." : r.reason === "locked" ? "Buy the whole shop first to open the Legendary upgrades." : "Not enough gold yet. Play another run!");
		} catch (e) {
			setNote(e instanceof GoblinStormError ? e.message : "That couldn’t be bought. Try again.");
		} finally {
			setBusy(null);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "gs-menu__sub gs-progress",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoldLine, { save })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "gs-menu__sub",
			children: done ? "You have bought the whole shop! Now the Legendary upgrades are open." : "Spend gold from your runs. Upgrades last for every run, on every hero."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "gs-grid",
			children: SHOP_IDS.map((id) => {
				const level = shopLevelOf(save.shop, id);
				const cost = nextCost(save.shop, id);
				const top = shopTop(id);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "gs-pick gs-shop",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "gs-pick__icon",
							"aria-hidden": "true",
							children: SHOP_ICON[id]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "gs-pick__name",
							children: SHOP[id].name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "gs-pick__blurb",
							children: [SHOP[id].blurb, " each level"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "gs-dots",
							"aria-label": `Level ${level} of ${top}`,
							children: Array.from({ length: top }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: i < level ? "on" : "" }, i))
						}),
						cost === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "gs-pick__weapon",
							children: "✔ All bought"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "gs-btn",
							disabled: busy !== null || save.gold < cost,
							onClick: () => void buy(id),
							children: [
								"Buy level ",
								level + 1,
								" · 🪙 ",
								cost
							]
						})
					]
				}, id);
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "gs-legend__title",
			children: "⚡ Legendary upgrades"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "gs-menu__sub",
			children: done ? "They only work in the Storm Lands. Buy them to take on the Storm King!" : "🔒 Buy the whole shop to open these. They only work in the Storm Lands."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `gs-grid gs-legend${done ? "" : " gs-legend--locked"}`,
			children: LEGENDARY_IDS.map((id) => {
				const level = legendLevelOf(save.shop, id);
				const cost = nextLegendCost(save.shop, id);
				const top = LEGENDARY[id].costs.length;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "gs-pick gs-shop gs-shop--legend",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "gs-pick__icon",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
								path: `legendary/${id}`,
								small: true,
								fallback: LEGEND_ICON[id],
								className: "gs-pic--legend"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "gs-pick__name",
							children: LEGENDARY[id].name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "gs-pick__blurb",
							children: [LEGENDARY[id].blurb, top > 1 ? " each level" : ""]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "gs-dots",
							"aria-label": `Level ${level} of ${top}`,
							children: Array.from({ length: top }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: i < level ? "on" : "" }, i))
						}),
						!done ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "gs-pick__lock",
							children: [
								"🔒 ",
								LEGENDARY[id].costs[0].toLocaleString("en-NZ"),
								" gold"
							]
						}) : cost === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "gs-pick__weapon",
							children: "✔ All bought"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "gs-btn gs-btn--legend",
							disabled: busy !== null || save.gold < cost,
							onClick: () => void buy(id),
							children: [
								"Buy",
								top > 1 ? ` level ${level + 1}` : "",
								" · 🪙 ",
								cost.toLocaleString("en-NZ")
							]
						})
					]
				}, id);
			})
		}),
		note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "gs-menu__sub gs-progress",
			role: "status",
			children: note
		})
	] });
}
/**
* The Weapon Codex. Between runs it can switch whose weapons it shows (`heroes` + `onHero`); opened during a run it
* shows the run's hero and marks what they hold now (`holding`).
*/
function CodexScreen({ found, hero, heroes, onHero, holding }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "gs-menu__sub gs-progress",
			children: [
				"📖 Codex ",
				codexCount(found.weapons, found.codex),
				"/",
				CODEX_SIZE
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "gs-menu__sub",
			children: "Pick up a weapon to add it. Get it to level 5 with its partner to evolve it!"
		}),
		heroes && onHero && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "gs-codex__heroes",
			role: "group",
			"aria-label": "Whose weapons to show",
			children: heroes.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: `gs-btn gs-btn--ghost${h.id === hero.id ? " gs-codex__hero--on" : ""}`,
				"aria-pressed": h.id === hero.id,
				onClick: () => onHero(h),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
						path: `portraits/${h.id}`,
						small: true,
						fallback: HERO_ICON[h.id],
						className: "gs-pic--inline"
					}),
					" ",
					h.name
				]
			}, h.id))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "gs-grid gs-codex",
			children: WEAPON_IDS.map((id) => {
				const w = WEAPONS[id];
				const own = powerWords(hero.id, id);
				const seen = found.weapons.includes(id);
				const evolved = found.codex.includes(id);
				const partner = PASSIVES[w.evolvesWith];
				const held = holding?.weapons.find((x) => x.id === id);
				const partnerHeld = holding?.passives.find((x) => x.id === partner.id);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `gs-pick gs-codex__pair${held ? " gs-codex__pair--held" : ""}`,
					children: [
						held && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "gs-codex__have",
							children: held.evolved ? "★ Evolved!" : `✋ You have it · Lv ${held.level}/5`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `gs-codex__page${seen ? "" : " gs-codex__page--unseen"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "gs-pick__icon",
									"aria-hidden": "true",
									children: seen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
										path: powerPic(hero.id, id),
										small: true,
										fallback: WEAPON_ICON[id],
										className: "gs-pic--inline"
									}) : "❔"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "gs-pick__name",
									children: seen ? own.name : "Not found yet"
								}),
								seen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "gs-pick__blurb",
									children: own.blurb
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "gs-codex__plus",
							children: [
								"+ ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
									path: `passives/${partner.id}`,
									small: true,
									fallback: PASSIVE_ICON[partner.id],
									className: "gs-pic--inline"
								}),
								" ",
								partner.name,
								partnerHeld ? ` (you have it · Lv ${partnerHeld.level})` : "",
								" ="
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `gs-codex__page gs-codex__page--evolved${evolved ? "" : " gs-codex__page--unseen"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "gs-pick__icon",
									"aria-hidden": "true",
									children: evolved ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
										path: powerPic(hero.id, id, true),
										small: true,
										fallback: "✨",
										className: "gs-pic--inline"
									}) : "❔"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "gs-pick__name",
									children: evolved ? own.evolved : "Evolution not made yet"
								}),
								evolved && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "gs-pick__blurb",
									children: own.evolvedBlurb
								})
							]
						})
					]
				}, id);
			})
		})
	] });
}
var KEY$1 = "goblinstorm-golden-rung";
function readGolden() {
	try {
		return localStorage.getItem(KEY$1) === "1";
	} catch {
		return false;
	}
}
function saveGolden(on) {
	try {
		localStorage.setItem(KEY$1, on ? "1" : "0");
	} catch {}
}
/** Picked and opened (locked or still loading means the usual look). */
var goldenWorn = (days) => days !== null && hasUnlock("goblin-golden-rung", days) && readGolden();
/** Set by the screen once the days are known; the canvas reads it each frame. */
var worn = false;
var setGoldenWorn = (on) => {
	worn = on;
};
var isGoldenWorn = () => worn;
/** A hero's own shape in gold (stand-in until the painted look exists). */
var goldenLook = (L) => ({
	...L,
	body: "#e8b92f",
	trim: "#fff1a8",
	skin: L.skin,
	cape: "#b8860b"
});
/** Painted picture paths, same folder and shape as the hero pictures: heroes/century-golden-rung-stand|hurt. */
var goldenArt = (pose) => `heroes/century-golden-rung-${pose}`;
//#endregion
//#region src/games/goblinstorm/HubButtons.tsx
/**
* Goblin Storm fills the whole window, over the hub's bar (as Dragon Maths and Toon Flap do), so the way back to the hub
* and the sound switch sit on the game itself.
*/
function HubButtons() {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "gs-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "gs-btn gs-btn--glass",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), " Hub"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MusicButton, { className: "gs-btn gs-btn--glass" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "gs-btn gs-btn--glass",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "gs-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "gs-btn gs-btn--glass" })
		]
	});
}
//#endregion
//#region src/games/goblinstorm/fx.ts
var TAU$3 = Math.PI * 2;
/** A soft round glow in one colour, made once and stretched to any size (much quicker than a gradient each time). */
var glows = /* @__PURE__ */ new Map();
function glowSprite(c) {
	let s = glows.get(c);
	if (s) return s;
	const n = 64;
	s = typeof OffscreenCanvas === "function" ? new OffscreenCanvas(n, n) : Object.assign(document.createElement("canvas"), {
		width: n,
		height: n
	});
	const g = s.getContext("2d");
	const grad = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
	grad.addColorStop(0, c);
	grad.addColorStop(.35, c);
	grad.addColorStop(1, "rgba(0,0,0,0)");
	g.globalAlpha = 1;
	g.fillStyle = grad;
	g.fillRect(0, 0, n, n);
	glows.set(c, s);
	return s;
}
var rand = (a, b) => a + Math.random() * (b - a);
var Fx = class {
	parts = [];
	words = [];
	next = 0;
	nextWord = 0;
	/** Reduced motion: fewer, slower bits. */
	gentle = false;
	/** 0–1: fewer particles when the frame rate drops. */
	quality = 1;
	/** Low effects: small soft glows are left out (they are the slowest thing to draw). */
	low = false;
	constructor(max = 900, maxWords = 24) {
		for (let i = 0; i < max; i++) this.parts.push({
			live: false,
			k: "spark",
			x: 0,
			y: 0,
			vx: 0,
			vy: 0,
			age: 0,
			life: 1,
			size: .1,
			grow: 0,
			rot: 0,
			vr: 0,
			drag: 0,
			c: "#fff",
			add: false
		});
		for (let i = 0; i < maxWords; i++) this.words.push({
			live: false,
			s: "",
			x: 0,
			y: 0,
			age: 0,
			life: 1,
			size: .5,
			c: "#fff"
		});
	}
	take() {
		const p = this.parts[this.next];
		this.next = (this.next + 1) % this.parts.length;
		return p;
	}
	n(count) {
		return Math.max(1, Math.round(count * (this.gentle ? .4 : 1) * this.quality));
	}
	add(k, x, y, o) {
		const p = this.take();
		p.live = true;
		p.k = k;
		p.x = x;
		p.y = y;
		p.vx = o.vx ?? 0;
		p.vy = o.vy ?? 0;
		p.age = 0;
		p.life = o.life ?? .5;
		p.size = o.size ?? .1;
		p.grow = o.grow ?? 0;
		p.rot = o.rot ?? 0;
		p.vr = o.vr ?? 0;
		p.drag = o.drag ?? 0;
		p.c = o.c ?? "#fff";
		p.add = o.add ?? false;
	}
	/** Sparks flying out from a point. */
	sparks(x, y, count, c, speed = 6, size = .09) {
		const sp = this.gentle ? .5 : 1;
		for (let i = 0, n = this.n(count); i < n; i++) {
			const a = rand(0, TAU$3), s = rand(.4, 1) * speed * sp;
			this.add("spark", x, y, {
				vx: Math.cos(a) * s,
				vy: Math.sin(a) * s,
				life: rand(.25, .55),
				size: rand(.6, 1.2) * size,
				drag: 3,
				c,
				add: true
			});
		}
	}
	/** A monster beaten: a soft puff, a few shards in its colours and a pop of light. */
	pop(x, y, r, c, c2) {
		const sp = this.gentle ? .5 : 1;
		if (!this.low) this.add("glow", x, y, {
			life: .22,
			size: r * 1.6,
			grow: r * 3,
			c: "#fff6c8",
			add: true
		});
		for (let i = 0, n = this.n(4); i < n; i++) this.add("puff", x + rand(-r, r) * .5, y + rand(-r, r) * .5, {
			vx: rand(-1, 1) * sp,
			vy: rand(-1.5, .3) * sp,
			life: rand(.35, .6),
			size: r * rand(.5, .8),
			grow: r * .8,
			drag: 2,
			c: c2
		});
		for (let i = 0, n = this.n(5); i < n; i++) {
			const a = rand(0, TAU$3), s = rand(2, 6) * sp;
			this.add("shard", x, y, {
				vx: Math.cos(a) * s,
				vy: Math.sin(a) * s,
				life: rand(.3, .6),
				size: rand(.08, .16) * (1 + r),
				rot: rand(0, TAU$3),
				vr: rand(-12, 12),
				drag: 2.5,
				c
			});
		}
	}
	/** An expanding ring of light (nova, bubble pop, blasts). */
	ring(x, y, from, to, life, c) {
		this.add("ring", x, y, {
			size: from,
			grow: (to - from) / life,
			life,
			c,
			add: true
		});
	}
	/** A soft burst of light that swells and fades. */
	glow(x, y, size, grow, life, c) {
		if (this.low && size < 2) return;
		this.add("glow", x, y, {
			size,
			grow,
			life,
			c,
			add: true
		});
	}
	word(s, x, y, c, size = .5, life = .8) {
		const w = this.words[this.nextWord];
		this.nextWord = (this.nextWord + 1) % this.words.length;
		w.live = true;
		w.s = s;
		w.x = x;
		w.y = y;
		w.age = 0;
		w.life = life;
		w.size = size;
		w.c = c;
	}
	step(dt) {
		for (const p of this.parts) {
			if (!p.live) continue;
			p.age += dt;
			if (p.age >= p.life) {
				p.live = false;
				continue;
			}
			const d = p.drag > 0 ? Math.max(0, 1 - p.drag * dt) : 1;
			p.vx *= d;
			p.vy *= d;
			p.x += p.vx * dt;
			p.y += p.vy * dt;
			p.size += p.grow * dt;
			p.rot += p.vr * dt;
		}
		for (const w of this.words) {
			if (!w.live) continue;
			w.age += dt;
			w.y -= dt * 1.2;
			if (w.age >= w.life) w.live = false;
		}
	}
	clear() {
		for (const p of this.parts) p.live = false;
		for (const w of this.words) w.live = false;
	}
	/** Draws every particle. The context is already in world units (1 unit = `scale` px). */
	draw(ctx, scale) {
		for (let pass = 0; pass < 2; pass++) {
			const add = pass === 1;
			if (add) ctx.globalCompositeOperation = "lighter";
			for (const p of this.parts) {
				if (!p.live || p.add !== add) continue;
				const a = 1 - p.age / p.life;
				ctx.globalAlpha = a;
				if (p.k === "spark") {
					ctx.fillStyle = p.c;
					const len = Math.min(.5, Math.sqrt(p.vx * p.vx + p.vy * p.vy) * .03);
					ctx.strokeStyle = p.c;
					ctx.lineWidth = p.size;
					ctx.beginPath();
					ctx.moveTo(p.x, p.y);
					ctx.lineTo(p.x - p.vx * len * .2, p.y - p.vy * len * .2);
					ctx.stroke();
				} else if (p.k === "puff") {
					ctx.globalAlpha = a * .55;
					ctx.fillStyle = p.c;
					ctx.beginPath();
					ctx.arc(p.x, p.y, Math.max(.01, p.size), 0, TAU$3);
					ctx.fill();
				} else if (p.k === "shard") {
					ctx.fillStyle = p.c;
					ctx.save();
					ctx.translate(p.x, p.y);
					ctx.rotate(p.rot);
					ctx.fillRect(-p.size, -p.size * .5, p.size * 2, p.size);
					ctx.restore();
				} else if (p.k === "ring") {
					ctx.strokeStyle = p.c;
					ctx.lineWidth = Math.max(1.5 / scale, .25 * a);
					ctx.beginPath();
					ctx.arc(p.x, p.y, Math.max(.01, p.size), 0, TAU$3);
					ctx.stroke();
				} else {
					const r = Math.max(.01, p.size);
					ctx.drawImage(glowSprite(p.c), p.x - r, p.y - r, r * 2, r * 2);
				}
			}
			ctx.globalAlpha = 1;
			ctx.globalCompositeOperation = "source-over";
		}
	}
	/** Floating words, in screen px (the context is plain px here). */
	drawWords(ctx, toScreen, scale) {
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		for (const w of this.words) {
			if (!w.live) continue;
			const [sx, sy] = toScreen(w.x, w.y);
			const t = w.age / w.life;
			const pop = t < .15 ? .6 + t / .15 * .6 : 1.2 - Math.min(.2, t - .15);
			ctx.globalAlpha = 1 - t * t;
			ctx.font = `900 ${Math.round(w.size * scale * pop)}px system-ui, sans-serif`;
			ctx.lineWidth = Math.max(2, w.size * scale * .18);
			ctx.strokeStyle = "rgba(20,10,30,0.85)";
			ctx.strokeText(w.s, sx, sy);
			ctx.fillStyle = w.c;
			ctx.fillText(w.s, sx, sy);
		}
		ctx.globalAlpha = 1;
	}
};
//#endregion
//#region src/games/goblinstorm/powerFx.ts
var TAU$2 = Math.PI * 2;
function styleOf(hero, weapon) {
	return HERO_POWERS[hero]?.[weapon] ? hero : "plain";
}
var PLAIN = {
	blades: "sword",
	fireball: "fireball",
	lightning: "bolt",
	aura: "none",
	nova: "none",
	axes: "axe",
	arrows: "arrow",
	bubble: "none"
};
var OWN = {
	ranger: {
		blades: "leaf",
		fireball: "hawk",
		lightning: "wasp",
		aura: "thorn",
		nova: "leaf",
		axes: "boomerang",
		bubble: "leaf"
	},
	wizard: {
		blades: "rune",
		lightning: "spark",
		aura: "rune",
		nova: "rune",
		axes: "book",
		arrows: "spark",
		bubble: "shard"
	},
	barbarian: {
		blades: "flail",
		fireball: "boulder",
		lightning: "boulder",
		aura: "flame",
		nova: "note",
		arrows: "spear",
		bubble: "boulder"
	},
	cleric: {
		blades: "hammer",
		fireball: "orb",
		lightning: "lightdart",
		nova: "note",
		axes: "mace",
		arrows: "lightdart",
		bubble: "lightdart"
	},
	rogue: {
		blades: "dagger",
		fireball: "bomb",
		lightning: "slash",
		aura: "caltrop",
		nova: "star",
		axes: "star",
		arrows: "knife",
		bubble: "slash"
	},
	witch: {
		blades: "icicle",
		fireball: "icebolt",
		lightning: "icicle",
		aura: "snowflake",
		axes: "snowball",
		arrows: "shard",
		bubble: "shard"
	},
	dragonkid: {
		blades: "ember",
		lightning: "lavarock",
		aura: "flame",
		nova: "ember",
		axes: "lavarock",
		arrows: "flame",
		bubble: "ember"
	}
};
function tokenOf(hero, weapon) {
	return styleOf(hero, weapon) !== "plain" && OWN[hero]?.[weapon] || PLAIN[weapon];
}
/** Tokens that tumble as they fly (the rest point the way they go). Turns a second. */
var SPIN = {
	axe: 14,
	boomerang: 18,
	book: 5,
	mace: 12,
	star: 22,
	snowball: 4,
	lavarock: 6,
	boulder: 5,
	bomb: 6,
	flail: 0,
	orb: 2
};
function glowAt(g, c, x, y, r, a = 1) {
	const op = g.globalCompositeOperation;
	const ga = g.globalAlpha;
	g.globalCompositeOperation = "lighter";
	g.globalAlpha = ga * a;
	g.drawImage(glowSprite(c), x - r, y - r, r * 2, r * 2);
	g.globalAlpha = ga;
	g.globalCompositeOperation = op;
}
function poly(g, pts) {
	g.beginPath();
	g.moveTo(pts[0], pts[1]);
	for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
	g.closePath();
}
function star(g, n, outer, inner, rot = 0) {
	g.beginPath();
	for (let i = 0; i < n * 2; i++) {
		const r = i % 2 ? inner : outer;
		const a = rot + i / (n * 2) * TAU$2;
		if (i) g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
		else g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
	}
	g.closePath();
}
var INK = "rgba(20,20,40,0.8)";
/** A painted effect picture (fx/<name>), or null until it has downloaded. */
var fxPic = (name) => paintedImage(`fx/${name}`);
/** Draws a painted picture centred on the origin, its longer side `size` long. */
function drawPic(g, img, size) {
	const k = size / Math.max(img.naturalWidth, img.naturalHeight);
	const w = img.naturalWidth * k, h = img.naturalHeight * k;
	g.drawImage(img, -w / 2, -h / 2, w, h);
}
/** Tokens with a painting, and the soft light (if any) put behind it. */
var PAINTED = {
	sword: null,
	leaf: null,
	rune: "#9a6bff",
	flail: null,
	hammer: "#fff3b0",
	dagger: null,
	icicle: "#bfe8ff",
	hawk: null,
	boulder: null,
	orb: "#ffd84a",
	bomb: null,
	icebolt: "#9fdcff",
	axe: null,
	boomerang: null,
	book: "#c8a8ff",
	mace: "#fff3b0",
	star: null,
	snowball: null,
	lavarock: "#ff5a1a",
	spear: null,
	knife: null,
	shard: "#bfe8ff",
	wasp: null,
	thorn: null,
	caltrop: null,
	snowflake: "#cfeeff",
	note: "#ffd84a"
};
/** How big a painting is drawn, against the 2*s the code drawing fills. */
var PIC_SIZE = {
	hawk: 2.6,
	wasp: 2.2,
	book: 2.2,
	orb: 1.8,
	boulder: 1.7,
	lavarock: 1.7,
	snowball: 1.6,
	bomb: 1.8,
	caltrop: 1.7,
	flail: 1.7,
	star: 2
};
/** Draws one token at the origin. `col` is the weapon's colour (evolved colour once evolved). */
function drawToken(g, k, s, col, time) {
	const light = PAINTED[k];
	if (light !== void 0) {
		const img = fxPic(k);
		if (img) {
			if (light) glowAt(g, light, 0, 0, s * 1.5, .7);
			if (k === "hawk" || k === "wasp" || k === "book") {
				const f = k === "book" ? .75 + Math.abs(Math.sin(time * 9)) * .25 : .7 + Math.abs(Math.sin(time * (k === "wasp" ? 60 : 18) + s * 9)) * .3;
				g.save();
				g.scale(1, f);
				drawPic(g, img, s * (PIC_SIZE[k] ?? 2.1));
				g.restore();
			} else drawPic(g, img, s * (PIC_SIZE[k] ?? 2.1));
			return;
		}
	}
	g.lineJoin = "round";
	g.lineWidth = .04;
	g.strokeStyle = INK;
	switch (k) {
		case "sword":
			g.fillStyle = col;
			poly(g, [
				-.9 * s,
				0,
				.6 * s,
				-.18 * s,
				.96 * s,
				0,
				.6 * s,
				.18 * s
			]);
			g.fill();
			g.stroke();
			g.fillStyle = "#8a5a2a";
			g.fillRect(-1.1 * s, -.1 * s, .28 * s, .2 * s);
			g.fillStyle = "#ffd23a";
			g.fillRect(-.84 * s, -.3 * s, .1 * s, .6 * s);
			return;
		case "leaf":
			g.fillStyle = col;
			g.beginPath();
			g.moveTo(-s, 0);
			g.quadraticCurveTo(0, -.75 * s, s, 0);
			g.quadraticCurveTo(0, .75 * s, -s, 0);
			g.fill();
			g.stroke();
			g.strokeStyle = "rgba(20,60,20,0.75)";
			g.beginPath();
			g.moveTo(-s, 0);
			g.lineTo(.8 * s, 0);
			for (let i = -1; i <= 1; i++) {
				g.moveTo(i * .35 * s, 0);
				g.lineTo(i * .35 * s + .25 * s, -.25 * s);
				g.moveTo(i * .35 * s, 0);
				g.lineTo(i * .35 * s + .25 * s, .25 * s);
			}
			g.stroke();
			return;
		case "rune": {
			glowAt(g, col, 0, 0, s * 1.6, .8);
			g.strokeStyle = col;
			g.lineWidth = .09 * s + .03;
			g.beginPath();
			g.arc(0, 0, .75 * s, 0, TAU$2);
			g.stroke();
			g.strokeStyle = "#ffffff";
			g.lineWidth = .07 * s + .02;
			const r = .45 * s;
			g.beginPath();
			g.moveTo(0, -r);
			g.lineTo(r * .8, r * .6);
			g.lineTo(-r * .8, r * .6);
			g.closePath();
			g.moveTo(0, -r);
			g.lineTo(0, r);
			g.stroke();
			return;
		}
		case "flail":
			g.fillStyle = "#6f737c";
			star(g, 8, .75 * s, .45 * s, time * 3);
			g.fill();
			g.stroke();
			g.fillStyle = col;
			g.beginPath();
			g.arc(0, 0, .42 * s, 0, TAU$2);
			g.fill();
			g.stroke();
			g.fillStyle = "rgba(255,255,255,0.6)";
			g.beginPath();
			g.arc(-.15 * s, -.15 * s, .12 * s, 0, TAU$2);
			g.fill();
			return;
		case "hammer":
			g.fillStyle = "#8a5a2a";
			g.fillRect(-s, -.09 * s, 1.5 * s, .18 * s);
			g.fillStyle = col;
			g.fillRect(.4 * s, -.5 * s, .55 * s, s);
			g.strokeRect(.4 * s, -.5 * s, .55 * s, s);
			glowAt(g, "#fff3b0", .68 * s, 0, .7 * s, .6);
			return;
		case "dagger":
			g.fillStyle = "#dfe3ee";
			poly(g, [
				-.3 * s,
				-.16 * s,
				.9 * s,
				0,
				-.3 * s,
				.16 * s
			]);
			g.fill();
			g.stroke();
			g.strokeStyle = col;
			g.lineWidth = .05;
			g.beginPath();
			g.moveTo(-.25 * s, 0);
			g.lineTo(.7 * s, 0);
			g.stroke();
			g.fillStyle = "#2a2235";
			g.fillRect(-.85 * s, -.09 * s, .55 * s, .18 * s);
			g.fillStyle = col;
			g.fillRect(-.36 * s, -.28 * s, .08 * s, .56 * s);
			return;
		case "icicle":
		case "shard":
			glowAt(g, "#bfe8ff", 0, 0, s * .9, .5);
			g.fillStyle = k === "icicle" ? "#e4f6ff" : col;
			g.strokeStyle = "#3f8fc8";
			poly(g, k === "icicle" ? [
				-s,
				-.22 * s,
				s,
				0,
				-s,
				.22 * s,
				-.8 * s,
				0
			] : [
				-.9 * s,
				0,
				0,
				-.28 * s,
				s,
				0,
				0,
				.28 * s
			]);
			g.fill();
			g.stroke();
			g.strokeStyle = "rgba(255,255,255,0.9)";
			g.beginPath();
			g.moveTo(-.6 * s, -.06 * s);
			g.lineTo(.5 * s, -.02 * s);
			g.stroke();
			return;
		case "ember":
		case "flame": {
			const f = 1 + Math.sin(time * 30 + s * 9) * .12;
			glowAt(g, "#ff6a1a", 0, 0, s * 1.5 * f, .9);
			glowAt(g, "#ffd36b", 0, 0, s * .7 * f, .9);
			if (k === "ember") {
				g.fillStyle = "#ffe9a0";
				g.beginPath();
				g.moveTo(.9 * s * f, 0);
				g.quadraticCurveTo(0, -.5 * s, -.45 * s, 0);
				g.quadraticCurveTo(0, .5 * s, .9 * s * f, 0);
				g.fill();
			}
			return;
		}
		case "fireball":
			glowAt(g, col, 0, 0, .7 * s / .5 * .5 + .2, 1);
			g.fillStyle = "#fff3b0";
			g.beginPath();
			g.arc(0, 0, .3 * s, 0, TAU$2);
			g.fill();
			return;
		case "hawk": {
			const flap = Math.sin(time * 22) * .55;
			g.fillStyle = "#8a5a32";
			for (const side of [-1, 1]) {
				g.beginPath();
				g.moveTo(.1 * s, 0);
				g.quadraticCurveTo(-.2 * s, side * (.5 + flap * side * .5) * s, -.55 * s, side * (1 + flap * side * .4) * s);
				g.lineTo(-.3 * s, side * .1 * s);
				g.closePath();
				g.fill();
				g.stroke();
			}
			g.fillStyle = "#b07a42";
			g.beginPath();
			g.ellipse(0, 0, .7 * s, .24 * s, 0, 0, TAU$2);
			g.fill();
			g.stroke();
			g.fillStyle = "#f2e6d0";
			g.beginPath();
			g.arc(.55 * s, 0, .2 * s, 0, TAU$2);
			g.fill();
			g.stroke();
			g.fillStyle = "#ffc23a";
			poly(g, [
				.7 * s,
				-.07 * s,
				.95 * s,
				.03 * s,
				.7 * s,
				.08 * s
			]);
			g.fill();
			g.fillStyle = "#5a3a1a";
			poly(g, [
				-.65 * s,
				0,
				-s,
				-.22 * s,
				-s,
				.22 * s
			]);
			g.fill();
			return;
		}
		case "boulder":
		case "lavarock": {
			const R = [
				1,
				.82,
				.95,
				.78,
				1,
				.86,
				.92
			];
			const pts = [];
			for (let i = 0; i < 7; i++) {
				const a = i / 7 * TAU$2;
				pts.push(Math.cos(a) * R[i] * .7 * s, Math.sin(a) * R[i] * .7 * s);
			}
			if (k === "lavarock") glowAt(g, "#ff5a1a", 0, 0, s * 1.3, .8);
			g.fillStyle = k === "boulder" ? "#8f887c" : "#3a2a26";
			poly(g, pts);
			g.fill();
			g.stroke();
			if (k === "boulder") {
				g.fillStyle = "rgba(255,255,255,0.25)";
				g.beginPath();
				g.arc(-.2 * s, -.22 * s, .2 * s, 0, TAU$2);
				g.fill();
				g.strokeStyle = "rgba(40,30,20,0.6)";
				g.beginPath();
				g.moveTo(.1 * s, -.4 * s);
				g.lineTo(.2 * s, 0);
				g.lineTo(.05 * s, .3 * s);
				g.stroke();
			} else {
				g.strokeStyle = "#ffb02e";
				g.lineWidth = .07 * s + .02;
				g.beginPath();
				g.moveTo(-.4 * s, -.2 * s);
				g.lineTo(0, .05 * s);
				g.lineTo(.35 * s, -.25 * s);
				g.moveTo(0, .05 * s);
				g.lineTo(.1 * s, .45 * s);
				g.stroke();
			}
			return;
		}
		case "orb":
			glowAt(g, col, 0, 0, s * 1.6, 1);
			g.fillStyle = "#fffbe6";
			g.beginPath();
			g.arc(0, 0, .38 * s, 0, TAU$2);
			g.fill();
			g.strokeStyle = "#e0a800";
			g.lineWidth = .08 * s + .02;
			g.beginPath();
			g.moveTo(0, -.24 * s);
			g.lineTo(0, .24 * s);
			g.moveTo(-.17 * s, -.06 * s);
			g.lineTo(.17 * s, -.06 * s);
			g.stroke();
			return;
		case "bomb":
			g.fillStyle = "#26222e";
			g.beginPath();
			g.arc(0, 0, .55 * s, 0, TAU$2);
			g.fill();
			g.stroke();
			g.fillStyle = "rgba(255,255,255,0.35)";
			g.beginPath();
			g.arc(-.2 * s, -.2 * s, .15 * s, 0, TAU$2);
			g.fill();
			g.strokeStyle = "#c8a878";
			g.lineWidth = .06 * s + .02;
			g.beginPath();
			g.moveTo(.35 * s, -.4 * s);
			g.quadraticCurveTo(.6 * s, -.8 * s, .85 * s, -.7 * s);
			g.stroke();
			glowAt(g, "#ffd23a", .85 * s, -.7 * s, .35 * s * (1 + Math.sin(time * 40) * .3), 1);
			return;
		case "icebolt":
			glowAt(g, "#9fdcff", 0, 0, s * 1.3, .8);
			g.fillStyle = "#e8f8ff";
			g.strokeStyle = "#3f8fc8";
			poly(g, [
				s,
				0,
				.1 * s,
				-.4 * s,
				-.8 * s,
				0,
				.1 * s,
				.4 * s
			]);
			g.fill();
			g.stroke();
			g.strokeStyle = "#9fdcff";
			g.beginPath();
			g.moveTo(s, 0);
			g.lineTo(-.8 * s, 0);
			g.moveTo(.1 * s, -.4 * s);
			g.lineTo(.1 * s, .4 * s);
			g.stroke();
			return;
		case "axe":
			g.fillStyle = "#7a4a22";
			g.fillRect(-s, -.05, s * 2, .1);
			g.fillStyle = col;
			g.beginPath();
			g.moveTo(s * .35, -.05);
			g.quadraticCurveTo(s * .85, -s * .6, s * .8, 0);
			g.quadraticCurveTo(s * .85, s * .6, s * .35, .05);
			g.closePath();
			g.fill();
			g.stroke();
			return;
		case "boomerang":
			g.fillStyle = "#b5793a";
			g.strokeStyle = "#4a2a10";
			g.beginPath();
			g.moveTo(-s, -.7 * s);
			g.quadraticCurveTo(.1 * s, -.25 * s, .35 * s, 0);
			g.quadraticCurveTo(.1 * s, .25 * s, -s, .7 * s);
			g.quadraticCurveTo(-.15 * s, .05 * s, -s, -.7 * s);
			g.fill();
			g.stroke();
			g.strokeStyle = col;
			g.lineWidth = .06;
			g.beginPath();
			g.moveTo(-.6 * s, -.4 * s);
			g.lineTo(-.35 * s, -.25 * s);
			g.moveTo(-.6 * s, .4 * s);
			g.lineTo(-.35 * s, .25 * s);
			g.stroke();
			return;
		case "book": {
			const open = .25 + Math.abs(Math.sin(time * 9)) * .55;
			glowAt(g, col, 0, 0, s * 1.4, .6);
			for (const side of [-1, 1]) {
				g.fillStyle = "#6a3a9a";
				poly(g, [
					0,
					-.6 * s,
					side * .75 * s,
					-.6 * s * open - .1 * s,
					side * .75 * s,
					.6 * s - .4 * s * open,
					0,
					.6 * s
				]);
				g.fill();
				g.stroke();
				g.fillStyle = "#fff6dc";
				poly(g, [
					0,
					-.5 * s,
					side * .62 * s,
					-.5 * s * open - .05 * s,
					side * .62 * s,
					.5 * s - .35 * s * open,
					0,
					.5 * s
				]);
				g.fill();
			}
			g.fillStyle = "#ffd84a";
			g.fillRect(-.04 * s, -.6 * s, .08 * s, 1.2 * s);
			return;
		}
		case "mace":
			g.fillStyle = "#8a5a2a";
			g.fillRect(-s, -.08 * s, 1.3 * s, .16 * s);
			g.fillStyle = col;
			g.save();
			g.translate(.55 * s, 0);
			star(g, 8, .5 * s, .32 * s);
			g.fill();
			g.stroke();
			g.restore();
			glowAt(g, "#fff3b0", .55 * s, 0, .6 * s, .5);
			return;
		case "star":
			g.fillStyle = "#c9ccd8";
			star(g, 4, .9 * s, .28 * s);
			g.fill();
			g.stroke();
			g.fillStyle = col;
			g.beginPath();
			g.arc(0, 0, .14 * s, 0, TAU$2);
			g.fill();
			return;
		case "snowball":
			g.fillStyle = "#ffffff";
			g.strokeStyle = "#7fb0d8";
			g.beginPath();
			g.arc(0, 0, .6 * s, 0, TAU$2);
			g.fill();
			g.stroke();
			g.fillStyle = "rgba(127,176,216,0.45)";
			g.beginPath();
			g.arc(.12 * s, .12 * s, .45 * s, 0, TAU$2);
			g.fill();
			g.fillStyle = "#ffffff";
			g.beginPath();
			g.arc(-.05 * s, -.05 * s, .4 * s, 0, TAU$2);
			g.fill();
			return;
		case "arrow":
			g.strokeStyle = col;
			g.lineWidth = .14;
			g.globalAlpha *= .5;
			g.globalCompositeOperation = "lighter";
			g.beginPath();
			g.moveTo(-1.1 * s * 2, 0);
			g.lineTo(0, 0);
			g.stroke();
			g.globalCompositeOperation = "source-over";
			g.globalAlpha *= 2;
			g.strokeStyle = "#8a5a2a";
			g.lineWidth = .06;
			g.beginPath();
			g.moveTo(-1.2 * s, 0);
			g.lineTo(0, 0);
			g.stroke();
			g.fillStyle = "#e8eef2";
			poly(g, [
				.4 * s,
				0,
				0,
				-.2 * s,
				0,
				.2 * s
			]);
			g.fill();
			return;
		case "spark": {
			const tw = 1 + Math.sin(time * 25 + s * 7) * .25;
			glowAt(g, col, 0, 0, s * 1.4, 1);
			g.fillStyle = "#ffffff";
			star(g, 4, .7 * s * tw, .18 * s, time * 4);
			g.fill();
			return;
		}
		case "spear":
			g.strokeStyle = "#7a4a22";
			g.lineWidth = .08;
			g.beginPath();
			g.moveTo(-1.6 * s, 0);
			g.lineTo(.5 * s, 0);
			g.stroke();
			g.fillStyle = "#c8ccd6";
			poly(g, [
				s,
				0,
				.4 * s,
				-.18 * s,
				.4 * s,
				.18 * s
			]);
			g.fill();
			g.stroke();
			g.fillStyle = col;
			g.fillRect(-1.6 * s, -.12 * s, .25 * s, .24 * s);
			return;
		case "lightdart":
			g.globalCompositeOperation = "lighter";
			g.save();
			g.scale(2.2, .6);
			g.drawImage(glowSprite(col), -.6 * s, -.6 * s, 1.2 * s, 1.2 * s);
			g.restore();
			g.strokeStyle = "#fffbe6";
			g.lineWidth = .1 * s + .02;
			g.beginPath();
			g.moveTo(-1.1 * s, 0);
			g.lineTo(.9 * s, 0);
			g.stroke();
			g.globalCompositeOperation = "source-over";
			return;
		case "knife":
			g.fillStyle = "#e8ecf4";
			poly(g, [
				-.2 * s,
				-.14 * s,
				.6 * s,
				-.12 * s,
				.95 * s,
				0,
				.6 * s,
				.1 * s,
				-.2 * s,
				.1 * s
			]);
			g.fill();
			g.stroke();
			g.fillStyle = "#2a2235";
			g.fillRect(-.75 * s, -.1 * s, .55 * s, .2 * s);
			g.fillStyle = col;
			g.fillRect(-.25 * s, -.22 * s, .07 * s, .44 * s);
			return;
		case "bolt":
			glowAt(g, "#bfe6ff", 0, 0, s * 1.2, .8);
			g.strokeStyle = "#ffffff";
			g.lineWidth = .12 * s + .03;
			g.beginPath();
			g.moveTo(-s, -.2 * s);
			g.lineTo(-.2 * s, .25 * s);
			g.lineTo(.1 * s, -.2 * s);
			g.lineTo(s, .2 * s);
			g.stroke();
			return;
		case "wasp": {
			const buzz = Math.sin(time * 60 + s * 13) * .25;
			g.fillStyle = "rgba(230,245,255,0.8)";
			g.beginPath();
			g.ellipse(-.05 * s, -.42 * s, .35 * s, (.18 + buzz * .1) * s, -.5, 0, TAU$2);
			g.fill();
			g.beginPath();
			g.ellipse(-.05 * s, .42 * s, .35 * s, (.18 - buzz * .1) * s, .5, 0, TAU$2);
			g.fill();
			g.fillStyle = "#ffd21f";
			g.beginPath();
			g.ellipse(0, 0, .75 * s, .38 * s, 0, 0, TAU$2);
			g.fill();
			g.stroke();
			g.fillStyle = "#1e1a22";
			g.fillRect(-.3 * s, -.36 * s, .17 * s, .72 * s);
			g.fillRect(.05 * s, -.36 * s, .17 * s, .72 * s);
			poly(g, [
				-.7 * s,
				-.08 * s,
				-s,
				0,
				-.7 * s,
				.08 * s
			]);
			g.fill();
			g.beginPath();
			g.arc(.6 * s, 0, .2 * s, 0, TAU$2);
			g.fill();
			return;
		}
		case "slash":
			g.globalCompositeOperation = "source-over";
			g.strokeStyle = "#1a1024";
			g.lineWidth = .3 * s + .04;
			g.beginPath();
			g.arc(-.6 * s, 0, s, -.9, .9);
			g.stroke();
			g.strokeStyle = col;
			g.lineWidth = .1 * s + .02;
			g.beginPath();
			g.arc(-.6 * s, 0, s, -.9, .9);
			g.stroke();
			return;
		case "thorn":
			g.fillStyle = "#6a4a2a";
			poly(g, [
				-.6 * s,
				-.3 * s,
				s,
				0,
				-.6 * s,
				.3 * s
			]);
			g.fill();
			g.stroke();
			g.fillStyle = col;
			g.beginPath();
			g.ellipse(-.5 * s, -.35 * s, .3 * s, .14 * s, -.5, 0, TAU$2);
			g.fill();
			return;
		case "caltrop":
			g.fillStyle = "#9a9cab";
			star(g, 4, .75 * s, .2 * s, Math.PI / 4);
			g.fill();
			g.stroke();
			g.fillStyle = "#d9dbe6";
			star(g, 4, .45 * s, .15 * s);
			g.fill();
			return;
		case "snowflake":
			glowAt(g, "#cfeeff", 0, 0, s * 1.1, .6);
			g.strokeStyle = "#ffffff";
			g.lineWidth = .08 * s + .02;
			g.beginPath();
			for (let i = 0; i < 6; i++) {
				const a = i / 6 * TAU$2;
				const cx = Math.cos(a), cy = Math.sin(a);
				g.moveTo(0, 0);
				g.lineTo(cx * .8 * s, cy * .8 * s);
				g.moveTo(cx * .45 * s, cy * .45 * s);
				g.lineTo(cx * .45 * s + Math.cos(a + .8) * .25 * s, cy * .45 * s + Math.sin(a + .8) * .25 * s);
				g.moveTo(cx * .45 * s, cy * .45 * s);
				g.lineTo(cx * .45 * s + Math.cos(a - .8) * .25 * s, cy * .45 * s + Math.sin(a - .8) * .25 * s);
			}
			g.stroke();
			return;
		case "note":
			glowAt(g, col, 0, 0, s * 1.2, .6);
			g.fillStyle = col;
			g.strokeStyle = INK;
			g.beginPath();
			g.ellipse(-.3 * s, .4 * s, .32 * s, .22 * s, -.4, 0, TAU$2);
			g.fill();
			g.stroke();
			g.fillRect(-.02 * s, -.7 * s, .1 * s, 1.1 * s);
			poly(g, [
				.08 * s,
				-.7 * s,
				.6 * s,
				-.4 * s,
				.08 * s,
				-.35 * s
			]);
			g.fill();
			return;
		case "none": return;
	}
}
/** A flying shot: the token turned the way it flies (or tumbling), with a little trail now and then. */
function drawShotToken(g, fx, k, x, y, vx, vy, s, col, time, id) {
	const spin = SPIN[k];
	const ang = spin !== void 0 ? time * spin + id : Math.atan2(vy, vx);
	g.save();
	g.translate(x, y);
	g.rotate(ang);
	drawToken(g, k, s, col, time);
	g.restore();
	if (fx.low || Math.random() > .45) return;
	const bx = -vx * .05, by = -vy * .05;
	switch (k) {
		case "fireball":
			fx.add("puff", x, y, {
				life: .3,
				size: s * .36,
				grow: .4,
				c: "#ff7a2a",
				vx: bx,
				vy: by
			});
			break;
		case "flame":
			fx.add("puff", x, y, {
				life: .35,
				size: s * .6,
				grow: 1.4,
				c: Math.random() < .5 ? "#ff8a2a" : "#ffd36b",
				vx: bx,
				vy: by,
				add: true
			});
			break;
		case "bomb":
		case "lavarock":
			fx.add("puff", x, y, {
				life: .5,
				size: s * .35,
				grow: .6,
				c: "#5a5560",
				vx: bx,
				vy: by - .5
			});
			break;
		case "icebolt":
		case "snowball":
		case "shard":
			fx.add("spark", x, y, {
				life: .35,
				size: .06,
				c: "#e8f8ff",
				vx: bx + (Math.random() - .5) * 2,
				vy: by + (Math.random() - .5) * 2,
				add: true
			});
			break;
		case "spark":
		case "lightdart":
		case "orb":
			fx.add("spark", x, y, {
				life: .3,
				size: .07,
				c: col,
				vx: bx + (Math.random() - .5) * 3,
				vy: by + (Math.random() - .5) * 3,
				add: true
			});
			break;
		case "hawk":
			if (Math.random() < .2) fx.add("shard", x, y, {
				life: .5,
				size: .08,
				c: "#b07a42",
				vx: bx,
				vy: by + 1,
				rot: Math.random() * 6,
				vr: 6
			});
			break;
		case "boulder": if (Math.random() < .3) fx.add("puff", x, y, {
			life: .4,
			size: s * .3,
			grow: .5,
			c: "#a8977a",
			vx: bx,
			vy: by
		});
	}
}
var strikeLife = {
	plain: .22,
	knight: .22,
	ranger: .45,
	wizard: .32,
	barbarian: .45,
	cleric: .45,
	rogue: .3,
	witch: .55,
	dragonkid: .6
};
/** A "lightning" strike at (x, y) in the hero's own way: starts the picture and its particles. */
function startStrike(fx, list, style, x, y, r, c, hx, hy) {
	const pts = [];
	const rnd = (a, b) => a + Math.random() * (b - a);
	switch (style) {
		case "ranger":
			for (let i = 0; i < 5; i++) pts.push(rnd(0, TAU$2), rnd(1.8, 3), rnd(0, TAU$2));
			fx.sparks(x, y, 6, "#ffd21f", 4, .07);
			break;
		case "wizard":
			for (let i = 0; i < 3; i++) pts.push((i - 1) * rnd(1.5, 3));
			fx.ring(x, y, .1, r * 1.1, .3, c.main);
			fx.sparks(x, y, 10, "#e8d8ff", 6);
			break;
		case "barbarian":
			for (let i = 0; i < 6; i++) {
				const a = i / 6 * TAU$2 + rnd(-.3, .3);
				let px = x, py = y;
				pts.push(NaN, NaN, px, py);
				for (let j = 1; j <= 3; j++) {
					const d = r * 1.2 * j / 3;
					px = x + Math.cos(a + rnd(-.35, .35)) * d;
					py = y + Math.sin(a + rnd(-.35, .35)) * d * .7;
					pts.push(px, py);
				}
			}
			for (let i = 0; i < 8; i++) {
				const a = i / 8 * TAU$2;
				fx.add("puff", x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .35, {
					life: .55,
					size: .3,
					grow: .9,
					drag: 3,
					c: "#b39a74",
					vx: Math.cos(a) * 3,
					vy: Math.sin(a) * 2 - .5
				});
			}
			for (let i = 0; i < 5; i++) fx.add("shard", x, y, {
				life: .5,
				size: .11,
				c: "#7a6a58",
				vx: rnd(-3, 3),
				vy: rnd(-6, -3),
				rot: rnd(0, 6),
				vr: 10,
				drag: 1
			});
			break;
		case "cleric":
			fx.glow(x, y, r * .5, r * 2, .35, "#fff3b0");
			for (let i = 0; i < 8; i++) fx.add("spark", x + rnd(-r, r) * .6, y + rnd(-.2, .3), {
				life: rnd(.4, .7),
				size: .08,
				drag: .5,
				vy: -rnd(3, 6),
				c: i % 2 ? "#ffffff" : "#ffd84a",
				add: true
			});
			break;
		case "rogue":
			pts.push(rnd(0, TAU$2));
			for (let i = 0; i < 4; i++) fx.add("puff", x + rnd(-.4, .4), y + rnd(-.4, .4), {
				life: .5,
				size: .35,
				grow: .8,
				drag: 2,
				c: "#2a1a3a",
				vx: rnd(-1.5, 1.5),
				vy: rnd(-1.5, .5)
			});
			fx.sparks(x, y, 5, "#c89aff", 6, .07);
			break;
		case "witch":
			for (let i = 0; i < 6; i++) pts.push(x + rnd(-r, r) * .8, y + rnd(-r, r) * .45, rnd(.7, 1.4) * Math.max(.8, r), rnd(.18, .3));
			for (let i = 0; i < 8; i++) fx.add("shard", x, y, {
				life: .45,
				size: .09,
				c: i % 2 ? "#ffffff" : "#bfe8ff",
				vx: rnd(-5, 5),
				vy: rnd(-6, 1),
				rot: rnd(0, 6),
				vr: 12,
				drag: 2
			});
			break;
		case "dragonkid":
			for (let i = 0; i < 7; i++) pts.push(rnd(-2.4, 2.4), rnd(6, 10), rnd(.12, .22));
			for (let i = 0; i < 4; i++) fx.add("puff", x + rnd(-.4, .4), y - .3, {
				life: .8,
				size: .3,
				grow: 1,
				drag: 1,
				c: "#4a3a3a",
				vx: rnd(-.6, .6),
				vy: -rnd(1.5, 3)
			});
			fx.glow(x, y, r * .5, r * 2, .4, "#ff6a1a");
			break;
		default: {
			let px = x + (Math.random() - .5) * 2;
			let py = y - 9;
			pts.push(px, py);
			for (let i = 1; i <= 8; i++) {
				px = x + (Math.random() - .5) * (1.6 - i * .18) * 1.6;
				py = y - 9 + i * 9 / 8;
				pts.push(i === 8 ? x : px, i === 8 ? y : py);
			}
			fx.glow(x, y, r * .8, r * 2.5, .25, "#bfe6ff");
			fx.sparks(x, y, 10, "#fff9b0", 8);
		}
	}
	list.push({
		style,
		x,
		y,
		r,
		age: 0,
		life: strikeLife[style],
		c: c.main,
		pts,
		hx,
		hy
	});
	if (list.length > 40) list.shift();
}
/** A shot bursting (the hero's "fireball"): dust for a boulder, smoke for a smoke bomb, frost for ice, ... */
function burst(fx, style, x, y, r, c) {
	const rnd = (a, b) => a + Math.random() * (b - a);
	switch (style) {
		case "ranger":
			fx.ring(x, y, r * .2, r, .25, "#e8d8b0");
			for (let i = 0; i < 8; i++) fx.add("shard", x, y, {
				life: .6,
				size: .1,
				c: i % 2 ? "#8a5a32" : "#f2e6d0",
				vx: rnd(-4, 4),
				vy: rnd(-4, 2),
				rot: rnd(0, 6),
				vr: rnd(-6, 6),
				drag: 3
			});
			return true;
		case "barbarian":
			for (let i = 0; i < 7; i++) {
				const a = i / 7 * TAU$2;
				fx.add("puff", x, y, {
					life: .6,
					size: .35,
					grow: r,
					drag: 3,
					c: "#a8977a",
					vx: Math.cos(a) * 4,
					vy: Math.sin(a) * 3
				});
			}
			for (let i = 0; i < 6; i++) fx.add("shard", x, y, {
				life: .55,
				size: .16,
				c: "#8f887c",
				vx: rnd(-5, 5),
				vy: rnd(-6, 2),
				rot: rnd(0, 6),
				vr: 8,
				drag: 2
			});
			return true;
		case "cleric":
			fx.ring(x, y, .2, r * 1.2, .35, c.main);
			fx.ring(x, y, .1, r * .8, .4, "#ffffff");
			fx.glow(x, y, r * .6, r * 2.5, .35, "#fff3b0");
			fx.sparks(x, y, 10, "#fffbe6", 6);
			return true;
		case "rogue":
			for (let i = 0; i < 9; i++) {
				const a = rnd(0, TAU$2), sp = rnd(1, 3.5);
				fx.add("puff", x, y, {
					life: rnd(.7, 1.1),
					size: .4,
					grow: r * .9,
					drag: 2.5,
					c: i % 3 ? "#5a5466" : "#3a2a4a",
					vx: Math.cos(a) * sp,
					vy: Math.sin(a) * sp - .4
				});
			}
			fx.glow(x, y, .3, r * 1.5, .15, "#ffd23a");
			return true;
		case "witch":
			fx.ring(x, y, .2, r * 1.1, .35, "#e8f8ff");
			for (let i = 0; i < 10; i++) {
				const a = i / 10 * TAU$2;
				fx.add("shard", x, y, {
					life: .45,
					size: .12,
					c: i % 2 ? "#ffffff" : "#9fdcff",
					vx: Math.cos(a) * 6,
					vy: Math.sin(a) * 6,
					rot: a,
					drag: 3
				});
			}
			fx.glow(x, y, r * .5, r * 2, .3, "#bfe8ff");
			return true;
		default: return false;
	}
}
/** Draws the strike pictures (wasps, missiles, beams, spikes, lava). */
function drawStrikes(g, list, time) {
	for (const b of list) {
		const t = b.age / b.life;
		const a = 1 - t;
		const { x, y, r } = b;
		switch (b.style) {
			case "ranger":
				for (let i = 0; i < b.pts.length; i += 3) {
					const start = b.pts[i], dist = b.pts[i + 1], wig = b.pts[i + 2];
					const d = t < .4 ? dist * (1 - t / .4) + .35 : .35 + (t - .4) * 1.2;
					const ang = start + t * 7 + Math.sin(time * 20 + wig) * .4;
					const wx = x + Math.cos(ang) * d;
					const wy = y + Math.sin(ang) * d * .8 + Math.sin(time * 30 + wig) * .08;
					g.globalAlpha = t > .75 ? (1 - t) * 4 : 1;
					g.save();
					g.translate(wx, wy);
					g.rotate(ang + Math.PI / 2);
					drawToken(g, "wasp", .22, "#ffd21f", time + i);
					g.restore();
				}
				break;
			case "wizard":
				g.globalCompositeOperation = "lighter";
				for (let i = 0; i < b.pts.length; i++) {
					const bend = b.pts[i];
					const f = Math.min(1, t / .55);
					const mx = (b.hx + x) / 2 - (y - b.hy) * .15 * bend;
					const my = (b.hy + y) / 2 + (x - b.hx) * .15 * bend;
					const at = (u) => [(1 - u) * (1 - u) * b.hx + 2 * (1 - u) * u * mx + u * u * x, (1 - u) * (1 - u) * b.hy + 2 * (1 - u) * u * my + u * u * y];
					g.globalAlpha = a;
					g.strokeStyle = b.c;
					g.lineWidth = .14;
					g.beginPath();
					for (let k = 0; k <= 8; k++) {
						const [px, py] = at(Math.max(0, f - .35) + k / 8 * Math.min(f, .35));
						if (k) g.lineTo(px, py);
						else g.moveTo(px, py);
					}
					g.stroke();
					const [hx, hy] = at(f);
					g.save();
					g.translate(hx, hy);
					drawToken(g, "spark", .3, b.c, time);
					g.restore();
				}
				g.globalCompositeOperation = "source-over";
				break;
			case "barbarian":
				g.globalAlpha = a;
				g.strokeStyle = "#2a1a0e";
				g.lineWidth = .14 * a + .04;
				g.beginPath();
				for (let i = 0; i < b.pts.length; i += 2) {
					if (Number.isNaN(b.pts[i])) {
						g.moveTo(b.pts[i + 2], b.pts[i + 3]);
						i += 2;
						continue;
					}
					g.lineTo(b.pts[i], b.pts[i + 1]);
				}
				g.stroke();
				g.strokeStyle = "#ffb04a";
				g.lineWidth = .04;
				g.globalCompositeOperation = "lighter";
				g.globalAlpha = a * .6;
				g.stroke();
				g.globalCompositeOperation = "source-over";
				g.globalAlpha = a * .7;
				g.strokeStyle = "#d9c29a";
				g.lineWidth = .2 * a;
				g.beginPath();
				g.ellipse(x, y, r * (.4 + t * 1.1), r * (.28 + t * .75), 0, 0, TAU$2);
				g.stroke();
				break;
			case "cleric": {
				const grow = Math.min(1, t / .2);
				const wdt = r * (.55 + .25 * Math.sin(time * 12)) * grow;
				g.globalCompositeOperation = "lighter";
				g.globalAlpha = a * .75;
				g.save();
				g.translate(x, y - 6);
				g.scale(wdt / .5, 6.5);
				g.drawImage(glowSprite("#ffd84a"), -.5, -1, 1, 2);
				g.restore();
				g.globalAlpha = a;
				g.save();
				g.translate(x, y - 5);
				g.scale(wdt / 1.4, 6);
				g.drawImage(glowSprite("#fffbe6"), -.5, -1, 1, 2);
				g.restore();
				g.globalAlpha = a * .9;
				g.save();
				g.translate(x, y);
				g.scale(1, .4);
				g.drawImage(glowSprite("#fff3b0"), -r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
				g.restore();
				g.globalCompositeOperation = "source-over";
				break;
			}
			case "rogue": {
				const f = Math.min(1, t / .3);
				g.globalAlpha = a;
				for (const turn of [0, Math.PI / 2]) {
					g.save();
					g.translate(x, y);
					g.rotate(b.pts[0] + turn);
					g.strokeStyle = "#120a1c";
					g.lineWidth = .26;
					g.beginPath();
					g.moveTo(-r * .9, 0);
					g.lineTo(-r * .9 + r * 1.8 * f, 0);
					g.stroke();
					g.strokeStyle = "#c89aff";
					g.lineWidth = .07;
					g.globalCompositeOperation = "lighter";
					g.beginPath();
					g.moveTo(-r * .9, 0);
					g.lineTo(-r * .9 + r * 1.8 * f, 0);
					g.stroke();
					g.globalCompositeOperation = "source-over";
					g.restore();
				}
				break;
			}
			case "witch":
				for (let i = 0; i < b.pts.length; i += 4) {
					const sx = b.pts[i], sy = b.pts[i + 1], tall = b.pts[i + 2], wide = b.pts[i + 3];
					const hgt = tall * (t < .15 ? t / .15 : t > .7 ? Math.max(0, 1 - (t - .7) / .3) : 1);
					g.globalAlpha = 1;
					const ice = fxPic("icespike");
					if (ice) {
						if (hgt < .02) continue;
						const w2 = ice.naturalWidth / ice.naturalHeight * tall;
						g.save();
						g.beginPath();
						g.rect(sx - w2, sy - hgt - .1, w2 * 2, hgt + .15);
						g.clip();
						g.drawImage(ice, sx - w2 / 2, sy - hgt, w2, tall);
						g.restore();
						continue;
					}
					g.fillStyle = "#dff4ff";
					g.strokeStyle = "#3f8fc8";
					g.lineWidth = .04;
					poly(g, [
						sx - wide,
						sy,
						sx,
						sy - hgt,
						sx + wide,
						sy
					]);
					g.fill();
					g.stroke();
					g.fillStyle = "rgba(127,200,255,0.6)";
					poly(g, [
						sx,
						sy,
						sx,
						sy - hgt,
						sx + wide,
						sy
					]);
					g.fill();
				}
				break;
			case "dragonkid": {
				g.globalCompositeOperation = "lighter";
				g.globalAlpha = a;
				g.save();
				g.translate(x, y);
				g.scale(1, .45);
				g.drawImage(glowSprite("#ff5a1a"), -r * 1.1, -r * 1.1, r * 2.2, r * 2.2);
				g.drawImage(glowSprite("#ffd36b"), -r * .5, -r * .5, r, r);
				g.restore();
				g.globalCompositeOperation = "source-over";
				const ft = b.age;
				for (let i = 0; i < b.pts.length; i += 3) {
					const bx = x + b.pts[i] * ft;
					const by = y - b.pts[i + 1] * ft + 22 * ft * ft;
					if (by > y + .2) continue;
					g.globalAlpha = 1;
					glowAt(g, "#ff7a1a", bx, by, b.pts[i + 2] * 3, .8);
					const blob = fxPic("lavablob");
					if (blob) {
						g.save();
						g.translate(bx, by);
						g.rotate(ft * 8 + i);
						drawPic(g, blob, b.pts[i + 2] * 3);
						g.restore();
						continue;
					}
					g.fillStyle = "#ffd36b";
					g.beginPath();
					g.arc(bx, by, b.pts[i + 2], 0, TAU$2);
					g.fill();
				}
				break;
			}
			default:
				g.globalCompositeOperation = "lighter";
				for (const [width, col] of [[.35, "#7fbfff"], [.12, "#ffffff"]]) {
					g.globalAlpha = a;
					g.strokeStyle = col;
					g.lineWidth = width;
					g.beginPath();
					g.moveTo(b.pts[0], b.pts[1]);
					for (let i = 2; i < b.pts.length; i += 2) g.lineTo(b.pts[i], b.pts[i + 1]);
					g.stroke();
				}
				g.globalCompositeOperation = "source-over";
		}
	}
	g.globalAlpha = 1;
	g.globalCompositeOperation = "source-over";
}
/** A nova pulse in the hero's own way. Returns false for the plain look (the caller draws that). */
function startWave(fx, list, style, x, y, r, c) {
	if (style === "plain" || style === "knight" || style === "witch") return false;
	list.push({
		style,
		x,
		y,
		r,
		age: 0,
		life: .55,
		c
	});
	if (list.length > 12) list.shift();
	const rnd = (a, b) => a + Math.random() * (b - a);
	if (style === "ranger") for (let i = 0; i < 10; i++) {
		const a = i / 10 * TAU$2;
		fx.add("shard", x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5, {
			life: .5,
			size: .12,
			c: i % 2 ? "#5fd35a" : "#2f8a3a",
			vx: Math.cos(a) * 5,
			vy: Math.sin(a) * 5,
			rot: a,
			vr: 6,
			drag: 2
		});
	}
	else if (style === "barbarian") for (let i = 0; i < 10; i++) {
		const a = i / 10 * TAU$2;
		fx.add("puff", x + Math.cos(a) * .8, y + Math.sin(a) * .6, {
			life: .5,
			size: .3,
			grow: 1,
			drag: 2.5,
			c: "#b39a74",
			vx: Math.cos(a) * 6,
			vy: Math.sin(a) * 4
		});
	}
	else if (style === "cleric") fx.glow(x, y, r * .3, r * 1.2, .4, "#fff3b0");
	else if (style === "dragonkid") for (let i = 0; i < 12; i++) {
		const a = i / 12 * TAU$2 + rnd(-.2, .2);
		fx.add("puff", x + Math.cos(a) * .7, y + Math.sin(a) * .7, {
			life: .8,
			size: .4,
			grow: 1.2,
			drag: 1.8,
			c: i % 2 ? "#6a6068" : "#4a4048",
			vx: Math.cos(a) * 7,
			vy: Math.sin(a) * 7 - .5
		});
	}
	else if (style === "rogue") fx.sparks(x, y, 8, "#e8e8f0", 5, .06);
	return true;
}
function drawWaves(g, list, time) {
	for (const w of list) {
		const t = w.age / w.life;
		const a = 1 - t;
		const R = w.r * (.15 + t * .85);
		const { x, y, c } = w;
		g.globalAlpha = a;
		g.lineJoin = "round";
		switch (w.style) {
			case "ranger":
				g.strokeStyle = "#3f8a2a";
				g.lineWidth = .18;
				g.beginPath();
				for (let i = 0; i <= 64; i++) {
					const ang = i / 64 * TAU$2;
					const rr = R + Math.sin(ang * 9 + time * 6) * .18;
					if (i) g.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr);
					else g.moveTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr);
				}
				g.stroke();
				for (let i = 0; i < 12; i++) {
					const ang = i / 12 * TAU$2 + t;
					g.save();
					g.translate(x + Math.cos(ang) * R, y + Math.sin(ang) * R);
					g.rotate(ang + 1);
					drawToken(g, "leaf", .22, c.main, time);
					g.restore();
				}
				break;
			case "wizard": {
				g.globalCompositeOperation = "lighter";
				g.strokeStyle = c.main;
				g.lineWidth = .12;
				g.beginPath();
				g.arc(x, y, R, 0, TAU$2);
				g.stroke();
				g.strokeStyle = c.glow;
				g.lineWidth = .05;
				g.beginPath();
				g.arc(x, y, R * .82, 0, TAU$2);
				g.stroke();
				g.lineWidth = .1;
				g.strokeStyle = "#ffffff";
				g.beginPath();
				for (let i = 0; i < 12; i++) {
					const ang = i / 12 * TAU$2;
					g.moveTo(x + Math.cos(ang) * R * .86, y + Math.sin(ang) * R * .86);
					g.lineTo(x + Math.cos(ang) * R * (i % 3 ? .94 : 1.02), y + Math.sin(ang) * R * (i % 3 ? .94 : 1.02));
				}
				const h1 = -t * TAU$2 * 1.5, h2 = -t * TAU$2 * .4;
				g.moveTo(x, y);
				g.lineTo(x + Math.cos(h1) * R * .7, y + Math.sin(h1) * R * .7);
				g.moveTo(x, y);
				g.lineTo(x + Math.cos(h2) * R * .45, y + Math.sin(h2) * R * .45);
				g.stroke();
				g.globalCompositeOperation = "source-over";
				break;
			}
			case "barbarian":
				g.strokeStyle = "#ff6a2a";
				g.lineCap = "round";
				for (let k = 0; k < 3; k++) {
					const rr = R - k * .6;
					if (rr <= .3) continue;
					g.lineWidth = .22 - k * .05;
					for (let i = 0; i < 8; i++) {
						const a0 = i / 8 * TAU$2 + .12;
						g.beginPath();
						g.arc(x, y, rr, a0, a0 + TAU$2 / 8 - .24);
						g.stroke();
					}
				}
				g.lineCap = "butt";
				break;
			case "cleric": {
				g.globalCompositeOperation = "lighter";
				g.strokeStyle = "#ffd84a";
				g.lineWidth = .16;
				g.beginPath();
				g.arc(x, y, R, 0, TAU$2);
				g.stroke();
				g.strokeStyle = "#fffbe6";
				g.lineWidth = .07;
				g.beginPath();
				g.arc(x, y, R * .88, 0, TAU$2);
				g.stroke();
				g.globalCompositeOperation = "source-over";
				const sw = Math.sin(time * 14) * .4 * a;
				g.save();
				g.translate(x, y - 1.3);
				g.rotate(sw);
				const bell = fxPic("bell");
				if (bell) {
					glowAt(g, "#fff3b0", 0, 0, .9, .8);
					drawPic(g, bell, 1.1);
					g.restore();
				} else {
					g.fillStyle = "#ffcf3a";
					g.strokeStyle = INK;
					g.lineWidth = .04;
					g.beginPath();
					g.moveTo(-.12, -.45);
					g.quadraticCurveTo(-.32, -.4, -.34, 0);
					g.lineTo(-.45, .18);
					g.lineTo(.45, .18);
					g.lineTo(.34, 0);
					g.quadraticCurveTo(.32, -.4, .12, -.45);
					g.closePath();
					g.fill();
					g.stroke();
					g.fillStyle = "#a07a10";
					g.beginPath();
					g.arc(0, .24, .08, 0, TAU$2);
					g.fill();
					g.restore();
				}
				for (let i = 0; i < 4; i++) {
					const ang = i / 4 * TAU$2 + .6;
					g.save();
					g.translate(x + Math.cos(ang) * R, y + Math.sin(ang) * R);
					drawToken(g, "note", .25, "#ffd84a", time);
					g.restore();
				}
				break;
			}
			case "rogue":
				g.strokeStyle = "#e8e4d8";
				g.lineWidth = .05;
				g.beginPath();
				for (let i = 0; i < 14; i++) {
					const ang = i / 14 * TAU$2;
					g.moveTo(x + Math.cos(ang) * R * .2, y + Math.sin(ang) * R * .2);
					g.lineTo(x + Math.cos(ang) * R, y + Math.sin(ang) * R);
				}
				for (const f of [
					.4,
					.7,
					1
				]) for (let i = 0; i <= 14; i++) {
					const ang = i / 14 * TAU$2;
					const rr = R * f * (i % 2 ? .96 : 1);
					if (i) g.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr);
					else g.moveTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr);
				}
				g.stroke();
				g.fillStyle = "#9a9cab";
				for (let i = 0; i < 14; i += 2) {
					const ang = i / 14 * TAU$2;
					g.beginPath();
					g.arc(x + Math.cos(ang) * R, y + Math.sin(ang) * R, .09, 0, TAU$2);
					g.fill();
				}
				break;
			case "dragonkid":
				g.strokeStyle = "rgba(70,62,70,0.7)";
				g.lineWidth = .7 * a + .1;
				g.beginPath();
				g.arc(x, y, R, 0, TAU$2);
				g.stroke();
				g.strokeStyle = "rgba(140,130,138,0.6)";
				g.lineWidth = .25 * a + .05;
				g.beginPath();
				g.arc(x, y, R - .15, 0, TAU$2);
				g.stroke();
				glowAt(g, "#ff6a1a", x, y, R * .5, .25 * a);
		}
	}
	g.globalAlpha = 1;
	g.globalCompositeOperation = "source-over";
}
/** Draws the hero's aura in their own way. Returns false for the plain look (the caller draws that). */
function drawAuraStyle(g, fx, style, x, y, r, c, evolved, time) {
	const col = evolved ? c.evolved : c.main;
	switch (style) {
		case "ranger": {
			g.globalAlpha = .18;
			glowAt(g, "#5fd35a", x, y, r * 1.1, 1);
			g.globalAlpha = .9;
			g.strokeStyle = "#5a3a1a";
			g.lineWidth = .12;
			for (const off of [0, Math.PI]) {
				g.beginPath();
				for (let i = 0; i <= 72; i++) {
					const ang = i / 72 * TAU$2;
					const rr = r + Math.sin(ang * 7 + off + time * .8) * .12;
					if (i) g.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr);
					else g.moveTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr);
				}
				g.stroke();
			}
			const n = evolved ? 24 : 16;
			for (let i = 0; i < n; i++) {
				const ang = i / n * TAU$2 + time * .15;
				g.save();
				g.translate(x + Math.cos(ang) * r, y + Math.sin(ang) * r);
				g.rotate(ang + (i % 2 ? .4 : -.4));
				drawToken(g, "thorn", .2, i % 3 ? "#5fd35a" : col, time);
				g.restore();
			}
			break;
		}
		case "wizard": {
			g.globalCompositeOperation = "lighter";
			g.globalAlpha = .25;
			g.drawImage(glowSprite(col), x - r * 1.1, y - r * 1.1, r * 2.2, r * 2.2);
			g.globalAlpha = .75;
			g.strokeStyle = col;
			g.lineWidth = .08;
			g.beginPath();
			g.arc(x, y, r, 0, TAU$2);
			g.stroke();
			g.beginPath();
			g.arc(x, y, r * .86, 0, TAU$2);
			g.stroke();
			g.save();
			g.translate(x, y);
			g.rotate(-time * .6);
			g.strokeStyle = c.glow;
			g.lineWidth = .05;
			star(g, 5, r * .84, r * .34);
			g.stroke();
			g.restore();
			g.globalCompositeOperation = "source-over";
			const n = evolved ? 12 : 8;
			for (let i = 0; i < n; i++) {
				const ang = i / n * TAU$2 + time * .5;
				g.save();
				g.translate(x + Math.cos(ang) * r * .93, y + Math.sin(ang) * r * .93);
				g.rotate(ang);
				g.globalAlpha = .9;
				drawToken(g, "rune", .16, col, time);
				g.restore();
			}
			break;
		}
		case "barbarian": {
			g.globalAlpha = .3;
			glowAt(g, "#e2552b", x, y, r * 1.1, 1);
			g.globalCompositeOperation = "lighter";
			const n = evolved ? 26 : 18;
			for (let i = 0; i < n; i++) {
				const ang = i / n * TAU$2;
				const fl = .6 + Math.abs(Math.sin(time * 9 + i * 2.3)) * .6;
				const fx0 = x + Math.cos(ang) * r, fy0 = y + Math.sin(ang) * r;
				g.globalAlpha = .7;
				g.save();
				g.translate(fx0, fy0);
				g.scale(.55, fl);
				g.drawImage(glowSprite(i % 2 ? "#ff4a1a" : col), -.5, -.9, 1, 1.2);
				g.restore();
			}
			g.globalCompositeOperation = "source-over";
			if (!fx.low && Math.random() < .3) {
				const ang = Math.random() * TAU$2;
				fx.add("spark", x + Math.cos(ang) * r, y + Math.sin(ang) * r, {
					vy: -3,
					life: .5,
					size: .08,
					c: "#ffb02e",
					add: true
				});
			}
			break;
		}
		case "rogue": {
			g.globalAlpha = .25;
			g.strokeStyle = "#8a5ad0";
			g.lineWidth = .05;
			g.setLineDash([.25, .2]);
			g.beginPath();
			g.arc(x, y, r, 0, TAU$2);
			g.stroke();
			g.setLineDash([]);
			g.globalAlpha = 1;
			const n = evolved ? 22 : 14;
			for (let i = 0; i < n; i++) {
				const ang = i * 2.399 + time * .25;
				const d = r * (.35 + i * .618 % 1 * .6);
				g.save();
				g.translate(x + Math.cos(ang) * d, y + Math.sin(ang) * d);
				g.rotate(i + time * .5);
				drawToken(g, "caltrop", .17, col, time);
				g.restore();
			}
			break;
		}
		case "witch": {
			g.globalAlpha = .3;
			glowAt(g, "#bfe8ff", x, y, r * 1.1, 1);
			g.globalAlpha = .7;
			g.strokeStyle = "#e8f8ff";
			g.lineWidth = .07;
			g.beginPath();
			g.arc(x, y, r, 0, TAU$2);
			g.stroke();
			g.globalAlpha = .9;
			const n = evolved ? 16 : 10;
			for (let i = 0; i < n; i++) {
				const ang = i / n * TAU$2 + time * .4;
				const d = r * (.7 + Math.sin(time * 1.5 + i) * .2);
				g.save();
				g.translate(x + Math.cos(ang) * d, y + Math.sin(ang) * d);
				g.rotate(time + i);
				drawToken(g, "snowflake", .16 + i % 3 * .04, col, time);
				g.restore();
			}
			break;
		}
		case "dragonkid":
			g.globalCompositeOperation = "lighter";
			g.globalAlpha = .3;
			g.drawImage(glowSprite("#ff6a1a"), x - r * 1.15, y - r * 1.15, r * 2.3, r * 2.3);
			g.globalAlpha = .6;
			g.strokeStyle = col;
			g.lineWidth = .1;
			for (const k of [1, .75]) {
				g.beginPath();
				for (let i = 0; i <= 60; i++) {
					const ang = i / 60 * TAU$2;
					const rr = r * k + Math.sin(ang * 6 + time * 8 * k) * .15;
					if (i) g.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr);
					else g.moveTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr);
				}
				g.stroke();
			}
			g.globalCompositeOperation = "source-over";
			if (!fx.low && Math.random() < (evolved ? .7 : .4)) {
				const ang = Math.random() * TAU$2, d = Math.random() * r;
				fx.add("spark", x + Math.cos(ang) * d, y + Math.sin(ang) * d, {
					vy: -2.5 - Math.random() * 2,
					life: .7,
					size: .08,
					drag: .5,
					c: Math.random() < .5 ? "#ffd36b" : "#ff6a1a",
					add: true
				});
			}
			break;
		default: return false;
	}
	g.globalAlpha = 1;
	g.globalCompositeOperation = "source-over";
	return true;
}
/** Draws the hero's shield in their own way. Returns false for the plain bubble (the caller draws that). */
function drawShieldStyle(g, style, x, y, r, charges, c, evolved, time) {
	const col = evolved ? c.evolved : c.main;
	g.lineJoin = "round";
	switch (style) {
		case "ranger": {
			const n = 10;
			for (let k = 0; k < charges; k++) {
				const rr = r + k * .14;
				for (let i = 0; i < n; i++) {
					const a0 = i / n * TAU$2 + time * .2;
					g.globalAlpha = .9;
					g.strokeStyle = i % 2 ? "#7a5230" : "#5a3a1e";
					g.lineWidth = .16;
					g.beginPath();
					g.arc(x, y, rr, a0, a0 + TAU$2 / n - .06);
					g.stroke();
				}
			}
			for (let i = 0; i < (evolved ? 8 : 4); i++) {
				const ang = i / (evolved ? 8 : 4) * TAU$2 + time * .2;
				g.save();
				g.translate(x + Math.cos(ang) * r, y + Math.sin(ang) * r);
				g.rotate(ang);
				drawToken(g, "leaf", .18, col, time);
				g.restore();
			}
			break;
		}
		case "wizard": {
			g.globalAlpha = .18;
			g.fillStyle = c.glow;
			g.beginPath();
			g.arc(x, y, r, 0, TAU$2);
			g.fill();
			g.globalCompositeOperation = "lighter";
			g.globalAlpha = .8;
			g.strokeStyle = col;
			g.lineWidth = .04;
			const n = 12;
			for (let k = 0; k < charges; k++) for (let i = 0; i < n; i++) {
				const ang = i / n * TAU$2 + time * .3 * (k % 2 ? -1 : 1);
				const hx = x + Math.cos(ang) * (r + k * .14), hy = y + Math.sin(ang) * (r + k * .14);
				g.beginPath();
				for (let j = 0; j < 6; j++) {
					const q = j / 6 * TAU$2 + ang;
					const px = hx + Math.cos(q) * .2, py = hy + Math.sin(q) * .2;
					if (j) g.lineTo(px, py);
					else g.moveTo(px, py);
				}
				g.closePath();
				g.stroke();
			}
			g.globalCompositeOperation = "source-over";
			break;
		}
		case "barbarian": {
			g.globalAlpha = .2;
			g.strokeStyle = "#e2552b";
			g.lineWidth = .06;
			g.beginPath();
			g.arc(x, y, r, 0, TAU$2);
			g.stroke();
			g.globalAlpha = 1;
			const sx = x + .6, sy = y + .15 + Math.sin(time * 3) * .04;
			const sh = fxPic("shield");
			if (sh) {
				g.save();
				g.translate(sx, sy);
				drawPic(g, sh, 1);
				g.restore();
				if (evolved) glowAt(g, col, sx, sy, .8, .5);
				for (let i = 1; i < charges; i++) {
					g.save();
					g.translate(sx - .12 * i, sy - .08 * i);
					g.globalAlpha = .5;
					drawPic(g, sh, .9);
					g.restore();
				}
				break;
			}
			g.fillStyle = "#8a5a2a";
			g.strokeStyle = INK;
			g.lineWidth = .05;
			g.beginPath();
			g.arc(sx, sy, .45, 0, TAU$2);
			g.fill();
			g.stroke();
			g.strokeStyle = "#5a3a1a";
			g.lineWidth = .03;
			g.beginPath();
			for (const o of [
				-.2,
				0,
				.2
			]) {
				g.moveTo(sx + o, sy - .42);
				g.lineTo(sx + o, sy + .42);
			}
			g.stroke();
			g.strokeStyle = evolved ? col : "#9aa0ab";
			g.lineWidth = .08;
			g.beginPath();
			g.arc(sx, sy, .42, 0, TAU$2);
			g.stroke();
			g.fillStyle = evolved ? col : "#c8ccd6";
			g.beginPath();
			g.arc(sx, sy, .13, 0, TAU$2);
			g.fill();
			for (let i = 0; i < charges; i++) {
				g.beginPath();
				g.arc(sx + Math.cos(i * 2.1) * .3, sy + Math.sin(i * 2.1) * .3, .05, 0, TAU$2);
				g.fill();
			}
			break;
		}
		case "cleric": {
			g.globalCompositeOperation = "lighter";
			g.globalAlpha = .3;
			g.drawImage(glowSprite("#fff3b0"), x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4);
			g.globalAlpha = .9;
			g.strokeStyle = col;
			g.lineWidth = .07;
			for (let k = 0; k < charges; k++) {
				g.beginPath();
				g.arc(x, y, r + k * .12, 0, TAU$2);
				g.stroke();
			}
			g.globalCompositeOperation = "source-over";
			const flap = Math.sin(time * 4) * .12;
			const feather = fxPic("feather");
			if (feather) {
				g.globalAlpha = .95;
				for (const side of [-1, 1]) for (let f = 0; f < 4; f++) {
					g.save();
					g.translate(x + side * (.45 + f * .14), y - .2 + f * .1);
					g.rotate(side < 0 ? Math.PI - (.5 + flap) - f * .3 : .5 + flap + f * .3 - .9);
					drawPic(g, feather, .75 - f * .08);
					g.restore();
				}
				break;
			}
			for (const side of [-1, 1]) {
				g.fillStyle = "rgba(255,255,255,0.85)";
				g.strokeStyle = "rgba(200,170,60,0.9)";
				g.lineWidth = .03;
				for (let f = 0; f < 3; f++) {
					g.beginPath();
					g.ellipse(x + side * (.55 + f * .18), y - .25 + f * .12, .42 - f * .08, .14, side * (.5 + flap) + f * side * .25, 0, TAU$2);
					g.fill();
					g.stroke();
				}
			}
			break;
		}
		case "rogue":
			for (let k = 0; k < 3; k++) {
				g.globalAlpha = .28;
				g.fillStyle = k % 2 ? "#2a1a3a" : "#120a1c";
				g.beginPath();
				for (let i = 0; i <= 36; i++) {
					const ang = i / 36 * TAU$2;
					const rr = r + Math.sin(ang * 5 + time * (3 + k) + k) * .12;
					if (i) g.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr);
					else g.moveTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr);
				}
				g.fill();
			}
			g.globalAlpha = .8;
			g.strokeStyle = col;
			g.lineWidth = .04;
			for (let k = 0; k < charges; k++) {
				g.beginPath();
				g.arc(x, y, r + .05 + k * .1, time + k, time + k + 4);
				g.stroke();
			}
			break;
		case "witch": {
			g.globalAlpha = .2;
			g.fillStyle = "#bfe8ff";
			g.beginPath();
			g.arc(x, y, r, 0, TAU$2);
			g.fill();
			g.globalAlpha = .9;
			const n = 9;
			for (let i = 0; i < n; i++) {
				const ang = i / n * TAU$2;
				const tall = .35 + i % 3 * .1 + (charges - 1) * .08;
				g.save();
				g.translate(x + Math.cos(ang) * r, y + Math.sin(ang) * r);
				g.rotate(ang);
				g.fillStyle = "#e4f6ff";
				g.strokeStyle = "#3f8fc8";
				g.lineWidth = .03;
				poly(g, [
					-.1,
					-.13,
					tall,
					0,
					-.1,
					.13
				]);
				g.fill();
				g.stroke();
				g.restore();
			}
			if (evolved) glowAt(g, col, x, y, r * 1.3, .25);
			break;
		}
		case "dragonkid": {
			const n = 14;
			for (let k = 0; k < charges; k++) {
				const rr = r + k * .13;
				for (let i = 0; i < n; i++) {
					const ang = i / n * TAU$2 + (k % 2 ? TAU$2 / n / 2 : 0);
					g.globalAlpha = .95;
					const sc = fxPic("scale");
					if (sc) {
						g.save();
						g.translate(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr);
						g.rotate(ang + Math.PI / 2);
						drawPic(g, sc, .42);
						g.restore();
						continue;
					}
					g.fillStyle = i % 2 ? "#e2452b" : "#c2341c";
					g.strokeStyle = evolved ? col : "#ffd36b";
					g.lineWidth = .03;
					g.beginPath();
					g.arc(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr, .17, ang - Math.PI / 2, ang + Math.PI / 2);
					g.closePath();
					g.fill();
					g.stroke();
				}
			}
			break;
		}
		default: return false;
	}
	g.globalAlpha = 1;
	g.globalCompositeOperation = "source-over";
	return true;
}
//#endregion
//#region src/games/goblinstorm/renderer.ts
/**
* Draws a Goblin Storm run on a 2D canvas with stand-in shapes (docs/GOBLINSTORM-PLAN.md, stage 2). It only reads the
* run, never changes it, so drawing can't change a result. Real trig is fine here (the engine never uses it).
*
* Speed: every monster kind is drawn once into a small picture (both ways round) and stamped with drawImage, the ground
* is one repeating pattern, and glows are one stretched picture each, so 300+ monsters stay smooth.
*/
var TAU$1 = Math.PI * 2;
function makeCanvas(w, h) {
	const W = Math.max(1, Math.ceil(w));
	const H = Math.max(1, Math.ceil(h));
	return typeof OffscreenCanvas === "function" ? new OffscreenCanvas(W, H) : Object.assign(document.createElement("canvas"), {
		width: W,
		height: H
	});
}
/** Pixels per world unit: half the screen's diagonal is 14 units, so monsters always appear just off the edge (ring 15). */
function viewScale(w, h) {
	return Math.sqrt(w * w + h * h) / 28;
}
function drawMonster(g, L, r, cx, cy) {
	g.fillStyle = "rgba(0,0,0,0.25)";
	g.beginPath();
	g.ellipse(cx, cy + r * .85, r * .9, r * .3, 0, 0, TAU$1);
	g.fill();
	g.lineWidth = Math.max(1, r * .09);
	g.strokeStyle = "rgba(20,10,25,0.75)";
	const body = (path) => {
		g.fillStyle = L.body;
		g.beginPath();
		path();
		g.fill();
		g.stroke();
	};
	const eyes = (y, spread, size) => {
		for (const s of [-1, 1]) {
			g.fillStyle = "#fff";
			g.beginPath();
			g.arc(cx + s * spread, y, size, 0, TAU$1);
			g.fill();
			g.fillStyle = L.eye;
			g.beginPath();
			g.arc(cx + s * spread + size * .25, y + size * .1, size * .6, 0, TAU$1);
			g.fill();
		}
	};
	const ears = () => {
		if (!L.ears) return;
		g.fillStyle = L.dark;
		for (const s of [-1, 1]) {
			g.beginPath();
			if (L.ears === "pointy") {
				g.moveTo(cx + s * r * .45, cy - r * .35);
				g.lineTo(cx + s * r * 1.15, cy - r * .75);
				g.lineTo(cx + s * r * .75, cy - r * .05);
			} else g.arc(cx + s * r * .6, cy - r * .6, r * .28, 0, TAU$1);
			g.fill();
			g.stroke();
		}
	};
	const horns = () => {
		if (!L.horns) return;
		g.fillStyle = "#f3ead2";
		for (const s of [-1, 1]) {
			g.beginPath();
			g.moveTo(cx + s * r * .25, cy - r * .7);
			g.quadraticCurveTo(cx + s * r * .75, cy - r * 1.25, cx + s * r * .55, cy - r * 1.35);
			g.lineTo(cx + s * r * .5, cy - r * .6);
			g.fill();
			g.stroke();
		}
	};
	const crown = () => {
		if (!L.crown) return;
		g.fillStyle = "#ffd23a";
		g.beginPath();
		const y = cy - r * .85;
		g.moveTo(cx - r * .45, y + r * .2);
		g.lineTo(cx - r * .5, y - r * .3);
		g.lineTo(cx - r * .22, y - r * .05);
		g.lineTo(cx, y - r * .42);
		g.lineTo(cx + r * .22, y - r * .05);
		g.lineTo(cx + r * .5, y - r * .3);
		g.lineTo(cx + r * .45, y + r * .2);
		g.closePath();
		g.fill();
		g.stroke();
	};
	const spots = (n, R) => {
		if (!L.spots) return;
		g.fillStyle = L.spots;
		for (let i = 0; i < n; i++) {
			const a = i / n * TAU$1 + .6;
			g.beginPath();
			g.arc(cx + Math.cos(a) * R, cy + Math.sin(a) * R * .7, r * .13, 0, TAU$1);
			g.fill();
		}
	};
	switch (L.shape) {
		case "blob":
			body(() => {
				g.moveTo(cx - r, cy + r * .6);
				g.quadraticCurveTo(cx - r * 1.05, cy - r * .9, cx, cy - r * .9);
				g.quadraticCurveTo(cx + r * 1.05, cy - r * .9, cx + r, cy + r * .6);
				g.closePath();
			});
			spots(4, r * .5);
			g.fillStyle = "rgba(255,255,255,0.45)";
			g.beginPath();
			g.ellipse(cx - r * .4, cy - r * .45, r * .18, r * .1, -.6, 0, TAU$1);
			g.fill();
			eyes(cy - r * .15, r * .3, r * .2);
			break;
		case "mushroom":
			g.fillStyle = "#f3e6cc";
			g.beginPath();
			g.rect(cx - r * .4, cy - r * .1, r * .8, r * .85);
			g.fill();
			g.stroke();
			body(() => {
				g.moveTo(cx - r, cy);
				g.quadraticCurveTo(cx, cy - r * 1.5, cx + r, cy);
				g.closePath();
			});
			spots(3, r * .45);
			eyes(cy + r * .25, r * .18, r * .14);
			break;
		case "critter":
			ears();
			horns();
			body(() => g.arc(cx, cy, r * .82, 0, TAU$1));
			eyes(cy - r * .15, r * .3, r * .2);
			g.strokeStyle = L.dark;
			g.beginPath();
			g.arc(cx, cy + r * .2, r * .25, .2, Math.PI - .2);
			g.stroke();
			crown();
			break;
		case "winged":
			g.fillStyle = L.dark;
			for (const s of [-1, 1]) {
				g.beginPath();
				g.moveTo(cx + s * r * .3, cy - r * .2);
				g.lineTo(cx + s * r * 1.25, cy - r * .7);
				g.lineTo(cx + s * r * 1, cy + r * .1);
				g.lineTo(cx + s * r * 1.2, cy + r * .45);
				g.lineTo(cx + s * r * .35, cy + r * .25);
				g.closePath();
				g.fill();
				g.stroke();
			}
			body(() => g.arc(cx, cy, r * .55, 0, TAU$1));
			eyes(cy - r * .1, r * .2, r * .15);
			break;
		case "spider":
			g.strokeStyle = L.dark;
			g.lineWidth = Math.max(1, r * .12);
			for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
				const y = cy - r * .4 + i * r * .28;
				g.beginPath();
				g.moveTo(cx, y);
				g.quadraticCurveTo(cx + s * r * .9, y - r * .45, cx + s * r * 1.15, y + r * .25);
				g.stroke();
			}
			g.lineWidth = Math.max(1, r * .09);
			g.strokeStyle = "rgba(20,10,25,0.75)";
			body(() => g.ellipse(cx, cy, r * .62, r * .72, 0, 0, TAU$1));
			spots(3, r * .3);
			g.fillStyle = L.eye;
			for (let i = 0; i < 4; i++) {
				g.beginPath();
				g.arc(cx - r * .24 + i * r * .16, cy - r * .32 + i % 2 * r * .06, r * .08, 0, TAU$1);
				g.fill();
			}
			break;
		case "brute":
			horns();
			g.fillStyle = L.dark;
			for (const s of [-1, 1]) {
				g.beginPath();
				g.arc(cx + s * r * .82, cy + r * .15, r * .3, 0, TAU$1);
				g.fill();
				g.stroke();
			}
			body(() => g.ellipse(cx, cy, r * .8, r * .9, 0, 0, TAU$1));
			spots(5, r * .45);
			eyes(cy - r * .3, r * .27, r * .16);
			if (L.tusks) {
				g.fillStyle = "#fff8e6";
				for (const s of [-1, 1]) {
					g.beginPath();
					g.moveTo(cx + s * r * .3, cy + r * .15);
					g.lineTo(cx + s * r * .22, cy - r * .15);
					g.lineTo(cx + s * r * .12, cy + r * .15);
					g.fill();
				}
			}
			crown();
			break;
		case "ghost":
			g.globalAlpha = .9;
			body(() => {
				g.moveTo(cx - r * .8, cy + r * .8);
				g.lineTo(cx - r * .8, cy - r * .1);
				g.arc(cx, cy - r * .1, r * .8, Math.PI, 0);
				g.lineTo(cx + r * .8, cy + r * .8);
				for (let i = 3; i >= 0; i--) g.lineTo(cx - r * .8 + i * r * 1.6 / 4 + r * .2, cy + r * (i % 2 ? .55 : .85));
				g.closePath();
			});
			g.globalAlpha = 1;
			g.fillStyle = L.eye;
			for (const s of [-1, 1]) {
				g.beginPath();
				g.ellipse(cx + s * r * .28, cy - r * .15, r * .13, r * .2, 0, 0, TAU$1);
				g.fill();
			}
			crown();
			break;
		case "flame":
			g.fillStyle = L.dark;
			g.beginPath();
			g.moveTo(cx, cy - r * 1.2);
			g.quadraticCurveTo(cx + r * 1.1, cy, cx + r * .6, cy + r * .7);
			g.quadraticCurveTo(cx, cy + r * 1, cx - r * .6, cy + r * .7);
			g.quadraticCurveTo(cx - r * 1.1, cy, cx, cy - r * 1.2);
			g.fill();
			g.fillStyle = L.body;
			g.beginPath();
			g.moveTo(cx, cy - r * .6);
			g.quadraticCurveTo(cx + r * .7, cy + r * .2, cx, cy + r * .7);
			g.quadraticCurveTo(cx - r * .7, cy + r * .2, cx, cy - r * .6);
			g.fill();
			eyes(cy + r * .1, r * .2, r * .13);
			break;
		case "skull":
			horns();
			body(() => {
				g.arc(cx, cy - r * .15, r * .72, Math.PI * .85, Math.PI * .15);
				g.lineTo(cx + r * .38, cy + r * .75);
				g.lineTo(cx - r * .38, cy + r * .75);
				g.closePath();
			});
			g.fillStyle = L.eye;
			for (const s of [-1, 1]) {
				g.beginPath();
				g.arc(cx + s * r * .28, cy - r * .15, r * .19, 0, TAU$1);
				g.fill();
			}
			g.fillStyle = L.dark;
			g.fillRect(cx - r * .25, cy + r * .4, r * .5, r * .08);
			break;
		case "dragon":
			g.fillStyle = L.dark;
			for (const s of [-1, 1]) {
				g.beginPath();
				g.moveTo(cx + s * r * .3, cy - r * .1);
				g.quadraticCurveTo(cx + s * r * 1.4, cy - r * 1.2, cx + s * r * 1.3, cy + r * .3);
				g.lineTo(cx + s * r * .4, cy + r * .35);
				g.closePath();
				g.fill();
				g.stroke();
			}
			horns();
			body(() => g.ellipse(cx, cy, r * .62, r * .82, 0, 0, TAU$1));
			g.fillStyle = "#ffe9b0";
			g.beginPath();
			g.ellipse(cx, cy + r * .25, r * .35, r * .4, 0, 0, TAU$1);
			g.fill();
			eyes(cy - r * .35, r * .24, r * .14);
	}
}
/** Draws a painted picture centred in a box of side `box`, keeping its shape. */
function stamp(g, img, cx, cy, box) {
	const k = box / Math.max(img.width, img.height);
	g.drawImage(img, cx - img.width * k / 2, cy - img.height * k / 2, img.width * k, img.height * k);
}
/** Each monster kind drawn once, both ways round: its painting if it has one, otherwise the stand-in shapes. */
function buildSprites(map, scale) {
	const pics = [];
	const size = [];
	for (const m of map.monsters) {
		const L = MONSTER_LOOKS[m.id] ?? MONSTER_LOOKS.goblin;
		const art = paintedImage(monsterArt(map.id, m.id));
		const r = m.radius * scale * 1.15;
		const S = Math.ceil(r * 3.2);
		const pair = [];
		for (const flip of [false, true]) {
			const c = makeCanvas(S, S);
			const g = c.getContext("2d");
			if (flip) {
				g.translate(S, 0);
				g.scale(-1, 1);
			}
			if (art) stamp(g, art, S / 2, S / 2, r * 2.9);
			else drawMonster(g, L, r, S / 2, S / 2);
			pair.push(c);
		}
		pics.push(pair);
		size.push(S / scale);
	}
	return {
		scale,
		mapId: map.id,
		painted: paintedCount(),
		pics,
		size
	};
}
/** One tile of ground (6 × 6 units) that repeats forever. */
function buildGround(mapId, scale) {
	const look = MAP_LOOKS[mapId] ?? MAP_LOOKS.castle;
	const T = Math.round(6 * scale);
	const c = makeCanvas(T, T);
	const g = c.getContext("2d");
	const art = paintedImage(groundArt(mapId));
	if (art) {
		g.drawImage(art, 0, 0, T, T);
		return c;
	}
	g.fillStyle = look.ground;
	g.fillRect(0, 0, T, T);
	let seed = mapId.length * 977;
	const rnd = () => {
		seed = seed * 16807 % 2147483647;
		return seed / 2147483647;
	};
	g.fillStyle = look.ground2;
	for (let i = 0; i < 5; i++) {
		g.beginPath();
		g.ellipse(rnd() * T, rnd() * T, T * (.08 + rnd() * .1), T * (.05 + rnd() * .06), rnd() * 3, 0, TAU$1);
		g.fill();
	}
	for (let i = 0; i < 26; i++) {
		const x = rnd() * T;
		const y = rnd() * T;
		const col = look.bits[i % look.bits.length];
		g.fillStyle = col;
		g.strokeStyle = col;
		const s = scale * (.06 + rnd() * .08);
		if (i % 3 === 0) {
			g.lineWidth = Math.max(1, s * .4);
			g.beginPath();
			g.moveTo(x - s, y);
			g.lineTo(x - s * .4, y - s * 2);
			g.moveTo(x, y);
			g.lineTo(x + s * .2, y - s * 2.4);
			g.moveTo(x + s, y);
			g.lineTo(x + s * .7, y - s * 1.8);
			g.stroke();
		} else {
			g.beginPath();
			g.arc(x, y, s, 0, TAU$1);
			g.fill();
		}
	}
	return c;
}
var View = class {
	fx = new Fx();
	/** Strike pictures (lightning and each hero's own version of it), and nova rings. */
	bolts = [];
	waves = [];
	wipeShow = null;
	shake = 0;
	flash = 0;
	flashColour = "#fff";
	/** 0–1: the level-up column of light at the hero. */
	levelGlow = 0;
	/** 0–1: the gem bar's pulse after a pickup (the HUD reads it). */
	gemPulse = 0;
	bossShow = null;
	/** Sounds asked for since the play screen last emptied this. */
	cues = /* @__PURE__ */ new Set();
	/** Low effects: fewer particles, no soft glows (the quality setting or slow frames). */
	low = false;
	sprites = null;
	ground = null;
	reduced = false;
	/** The hero now playing: their weapons take their colours and names (heroPowers.ts). */
	hero = "knight";
	colour(weapon) {
		return powerColour(this.hero, weapon);
	}
	/** Turns the step's events into effects. Called after every engine step. */
	take(s, events) {
		this.hero = s.setup.hero.id;
		const fx = this.fx;
		const looks = s.setup.map.monsters;
		let hits = 0;
		let gems = 0;
		for (const ev of events) if (ev.k === "kill") {
			const L = MONSTER_LOOKS[looks[ev.kind]?.id] ?? MONSTER_LOOKS.goblin;
			const r = looks[ev.kind]?.radius ?? .4;
			fx.pop(ev.x, ev.y, r, L.body, L.dark);
			if (ev.kind >= 3) {
				fx.ring(ev.x, ev.y, .5, 8, .7, "#ffe68a");
				fx.sparks(ev.x, ev.y, 60, "#ffd23a", 12, .14);
				fx.word(ev.kind === 4 ? "BOSS BEATEN!" : "MINI-BOSS DOWN!", ev.x, ev.y - 1.5, "#ffd23a", 1.1, 1.8);
				this.addShake(.5);
				this.cues.add("kill-big");
				if (ev.kind === 4 && !this.low) {
					fx.ring(ev.x, ev.y, 1, 16, 1.1, "#ffffff");
					fx.glow(ev.x, ev.y, 2, 24, .8, "#ffe68a");
				}
			}
		} else if (ev.k === "hit") {
			if (hits++ < (this.low ? 2 : 6)) {
				fx.sparks(ev.x, ev.y, ev.crit ? 7 : 3, ev.crit ? "#ffe04a" : "#ffffff", ev.crit ? 7 : 4, ev.crit ? .11 : .07);
				if (ev.crit && !this.low) fx.ring(ev.x, ev.y, .15, .9, .18, "#fff3b0");
				this.cues.add("hit");
			}
			if (ev.crit) fx.word(String(Math.round(ev.damage)), ev.x, ev.y - .5, "#ffe04a", .45, .6);
		} else if (ev.k === "strike") {
			const c = this.colour(ev.weapon);
			const style = styleOf(this.hero, ev.weapon);
			if (ev.weapon === "lightning") startStrike(fx, this.bolts, style, ev.x, ev.y, ev.r, c, s.hero.x, s.hero.y);
			else if (!burst(fx, style, ev.x, ev.y, ev.r, c)) {
				fx.glow(ev.x, ev.y, ev.r * .6, ev.r * 2.5, .3, c.glow);
				fx.sparks(ev.x, ev.y, 10, c.main, 7);
				fx.ring(ev.x, ev.y, ev.r * .3, ev.r * 1.1, .3, c.main);
			}
		} else if (ev.k === "nova") {
			const c = this.colour(ev.weapon);
			if (ev.weapon === "nova" && startWave(fx, this.waves, styleOf(this.hero, ev.weapon), s.hero.x, s.hero.y, ev.r, c)) continue;
			fx.ring(s.hero.x, s.hero.y, .4, ev.r, .45, c.main);
			fx.ring(s.hero.x, s.hero.y, .2, ev.r * .8, .5, c.glow);
			fx.glow(s.hero.x, s.hero.y, ev.r * .4, ev.r * 1.5, .35, c.glow);
			if (ev.weapon === "nova") for (let i = 0; i < 16; i++) {
				const a = i / 16 * TAU$1;
				fx.add("shard", s.hero.x + Math.cos(a) * ev.r * .6, s.hero.y + Math.sin(a) * ev.r * .6, {
					vx: Math.cos(a) * 4,
					vy: Math.sin(a) * 4,
					life: .4,
					size: .15,
					rot: a,
					c: "#e8f8ff"
				});
			}
		} else if (ev.k === "wipe") this.startWipe(s, ev.weapon);
		else if (ev.k === "hurt") {
			this.addShake(.25);
			this.flash = Math.max(this.flash, .35);
			this.flashColour = "#ff2a2a";
			fx.sparks(s.hero.x, s.hero.y, 8, "#ff6a5a", 5);
			this.cues.add("hurt");
		} else if (ev.k === "block") {
			fx.ring(s.hero.x, s.hero.y, .6, 1.8, .35, "#c8f4ff");
			fx.sparks(s.hero.x, s.hero.y, 14, "#9ae6ff", 6);
			fx.word("Blocked!", s.hero.x, s.hero.y - 1.2, "#c8f4ff", .45, .7);
		} else if (ev.k === "levelup") {
			fx.ring(s.hero.x, s.hero.y, .3, 3, .6, "#9affc8");
			fx.ring(s.hero.x, s.hero.y, .2, 5, .9, "#ffffff");
			fx.sparks(s.hero.x, s.hero.y, 30, "#9affc8", 8, .12);
			for (let i = 0, n = this.low ? 6 : 18; i < n; i++) fx.add("spark", s.hero.x + (Math.random() - .5) * 1.4, s.hero.y + Math.random() * .6, {
				vy: -4 - Math.random() * 6,
				life: .6 + Math.random() * .5,
				size: .09,
				drag: .5,
				c: i % 2 ? "#d8ffe8" : "#9affc8",
				add: true
			});
			fx.word("LEVEL UP!", s.hero.x, s.hero.y - 1.8, "#9affc8", .7, 1.1);
			this.levelGlow = 1;
			this.cues.add("levelup");
		} else if (ev.k === "gem") gems++;
		else if (ev.k === "boss") this.startBoss(looks[ev.kind]?.name ?? "Boss", ev.kind);
		else if (ev.k === "storm") {
			startStrike(fx, this.bolts, "plain", ev.x, ev.y, ev.r, {
				main: "#e8f4ff",
				glow: "#bfe6ff",
				evolved: "#e8f4ff"
			}, ev.x, ev.y);
			fx.ring(ev.x, ev.y, .3, ev.r * 1.4, .35, "#bfe6ff");
			this.addShake(.2);
			this.cues.add("hit");
		} else if (ev.k === "current") {
			if (s.t > 0) fx.word("The tide turns!", s.hero.x, s.hero.y - 1.8, "#8ad8d0", .6, 1.4);
		} else if (ev.k === "revive") {
			fx.ring(s.hero.x, s.hero.y, .4, 4, .7, "#fff3b0");
			fx.glow(s.hero.x, s.hero.y, 1, 6, .6, "#ffe68a");
			fx.sparks(s.hero.x, s.hero.y, 30, "#ffe68a", 8, .12);
			fx.word("SECOND WIND!", s.hero.x, s.hero.y - 1.8, "#ffe68a", .9, 1.6);
			this.flash = Math.max(this.flash, .5);
			this.flashColour = "#fff3b0";
			this.cues.add("levelup");
		} else if (ev.k === "rage") {
			fx.word(`${looks[4]?.name ?? "The boss"} rages!`.toUpperCase(), s.hero.x, s.hero.y - 2.2, "#ff8a5a", 1, 1.8);
			this.addShake(.8);
			this.flash = Math.max(this.flash, .45);
			this.flashColour = "#ff2a2a";
			this.cues.add("boss");
		}
		if (gems) {
			fx.sparks(s.hero.x, s.hero.y - .2, Math.min(6, 2 + gems), "#8af0ff", 3, .07);
			this.gemPulse = 1;
			this.cues.add("gem");
		}
	}
	/** A boss walks in: the screen darkens, warning stripes slide in, its name drops in big and the ground shakes. */
	startBoss(name, kind) {
		this.bossShow = {
			kind,
			name,
			age: 0,
			life: this.reduced ? 1.6 : 2.4
		};
		this.addShake(kind === 4 ? .8 : .5);
		this.cues.add("boss");
	}
	addShake(n) {
		if (!this.reduced) this.shake = Math.min(1, Math.max(this.shake, n));
	}
	/** An evolution's screen-wipe: a big flash in the weapon's colour, streaks across the screen and shake. */
	startWipe(s, weapon) {
		const c = this.colour(weapon);
		this.flash = this.reduced ? .45 : .9;
		this.flashColour = c.evolved;
		this.addShake(.9);
		const streaks = [];
		const n = this.reduced ? 10 : 28;
		for (let i = 0; i < n; i++) {
			const fromTop = weapon === "fireball" || weapon === "arrows" || weapon === "lightning" || weapon === "nova";
			streaks.push(fromTop ? {
				x: s.hero.x + (Math.random() - .5) * 30,
				y: s.hero.y - 12 - Math.random() * 10,
				vx: 3 + Math.random() * 3,
				vy: 22 + Math.random() * 10,
				s: .4 + Math.random() * .5
			} : {
				x: s.hero.x,
				y: s.hero.y,
				vx: Math.cos(i / n * TAU$1) * 24,
				vy: Math.sin(i / n * TAU$1) * 24,
				s: .5 + Math.random() * .4
			});
		}
		this.wipeShow = {
			weapon,
			age: 0,
			life: 1.1,
			streaks
		};
		this.fx.ring(s.hero.x, s.hero.y, .5, 17, .7, c.evolved);
		this.fx.ring(s.hero.x, s.hero.y, .5, 17 * .7, .55, "#ffffff");
		this.fx.glow(s.hero.x, s.hero.y, 2, 30, .5, c.glow);
		this.fx.word(powerWords(this.hero, weapon).evolved.toUpperCase() + "!", s.hero.x, s.hero.y - 2.5, c.evolved, 1.3, 1.6);
		if (!this.low) {
			this.fx.ring(s.hero.x, s.hero.y, .2, 20.4, 1, c.main);
			for (let i = 0, k = this.reduced ? 12 : 36; i < k; i++) {
				const a = i / k * TAU$1;
				const sp = 10 + Math.random() * 12;
				this.fx.add("shard", s.hero.x, s.hero.y, {
					vx: Math.cos(a) * sp,
					vy: Math.sin(a) * sp,
					life: .7,
					size: .22,
					rot: a,
					vr: 10,
					drag: 1.2,
					c: i % 2 ? c.evolved : "#ffffff"
				});
			}
		}
		this.cues.add("wipe");
	}
	/** Real-time parts of the effects (not the run). */
	tick(dt) {
		this.fx.step(dt);
		this.shake = Math.max(0, this.shake - dt * 2.2);
		this.flash = Math.max(0, this.flash - dt * 1.6);
		this.levelGlow = Math.max(0, this.levelGlow - dt * 1.4);
		this.gemPulse = Math.max(0, this.gemPulse - dt * 4);
		if (this.bossShow) {
			this.bossShow.age += dt;
			if (this.bossShow.age >= this.bossShow.life) this.bossShow = null;
		}
		for (const b of this.bolts) b.age += dt;
		this.bolts = this.bolts.filter((b) => b.age < b.life);
		for (const v of this.waves) v.age += dt;
		while (this.waves.length && this.waves[0].age >= this.waves[0].life) this.waves.shift();
		if (this.wipeShow) {
			const w = this.wipeShow;
			w.age += dt;
			for (const st of w.streaks) {
				st.x += st.vx * dt;
				st.y += st.vy * dt;
			}
			if (w.age >= w.life) this.wipeShow = null;
		}
	}
	draw(ctx, s, w, h, time, stick) {
		const scale = viewScale(w, h);
		const map = s.setup.map;
		const painted = paintedCount();
		if (!this.sprites || this.sprites.scale !== scale || this.sprites.mapId !== map.id || this.sprites.painted !== painted) this.sprites = buildSprites(map, scale);
		if (!this.ground || this.ground.scale !== scale || this.ground.mapId !== map.id || this.ground.painted !== painted) {
			const canvas = buildGround(map.id, scale);
			this.ground = {
				canvas,
				scale,
				mapId: map.id,
				painted,
				pattern: ctx.createPattern(canvas, "repeat")
			};
		}
		const sh = this.reduced ? 0 : this.shake * this.shake * .5;
		const shx = sh ? (Math.random() - .5) * sh : 0;
		const shy = sh ? (Math.random() - .5) * sh : 0;
		const camX = s.hero.x + shx;
		const camY = s.hero.y + shy;
		const T = 6 * scale;
		const ox = ((-camX * scale + w / 2) % T + T) % T;
		const oy = ((-camY * scale + h / 2) % T + T) % T;
		ctx.save();
		ctx.translate(ox - T, oy - T);
		ctx.fillStyle = this.ground.pattern ?? MAP_LOOKS.castle.ground;
		ctx.fillRect(0, 0, w + T * 2, h + T * 2);
		ctx.restore();
		ctx.save();
		ctx.translate(w / 2, h / 2);
		ctx.scale(scale, scale);
		ctx.translate(-camX, -camY);
		const halfW = w / 2 / scale + 2;
		const halfH = h / 2 / scale + 2;
		const onScreen = (x, y) => Math.abs(x - camX) < halfW && Math.abs(y - camY) < halfH;
		this.drawCurrent(ctx, s, time, halfW, halfH, camX, camY);
		this.drawStrikeRings(ctx, s, time);
		this.drawAura(ctx, s, time);
		this.drawGems(ctx, s, time, onScreen);
		this.drawEnemies(ctx, s, time, onScreen);
		this.drawLevelGlow(ctx, s);
		this.drawHero(ctx, s, time);
		this.drawBlades(ctx, s, time);
		this.drawBubble(ctx, s, time);
		this.drawShots(ctx, s, time);
		drawStrikes(ctx, this.bolts, time);
		drawWaves(ctx, this.waves, time);
		this.fx.draw(ctx, scale);
		this.drawWipe(ctx, time);
		ctx.restore();
		const toScreen = (x, y) => [(x - camX) * scale + w / 2, (y - camY) * scale + h / 2];
		if (map.storm === "fog") this.drawFog(ctx, s, w, h, scale);
		this.drawBossArrows(ctx, s, w, h, toScreen);
		this.fx.drawWords(ctx, toScreen, scale);
		this.drawVignette(ctx, map.id, w, h);
		this.drawBossShow(ctx, w, h, time);
		if (this.flash > 0) {
			ctx.globalAlpha = Math.min(.85, this.flash) * (this.reduced ? .5 : 1);
			ctx.fillStyle = this.flashColour;
			ctx.globalCompositeOperation = this.flashColour === "#ff2a2a" ? "source-over" : "lighter";
			ctx.fillRect(0, 0, w, h);
			ctx.globalCompositeOperation = "source-over";
			ctx.globalAlpha = 1;
		}
		if (stick) drawStick(ctx, stick);
	}
	drawAura(ctx, s, time) {
		for (const wpn of s.weapons) {
			if (wpn.id !== "aura") continue;
			const r = stats(wpn).area * area(s);
			const c = this.colour("aura");
			if (drawAuraStyle(ctx, this.fx, styleOf(this.hero, "aura"), s.hero.x, s.hero.y, r, c, wpn.evolved, time)) continue;
			const pulse = 1 + Math.sin(time * 5) * .04;
			ctx.globalCompositeOperation = "lighter";
			ctx.globalAlpha = .35;
			ctx.drawImage(glowSprite(wpn.evolved ? c.evolved : c.main), s.hero.x - r * 1.15 * pulse, s.hero.y - r * 1.15 * pulse, r * 2.3 * pulse, r * 2.3 * pulse);
			ctx.globalAlpha = .7;
			ctx.strokeStyle = wpn.evolved ? c.evolved : c.glow;
			ctx.lineWidth = .08;
			ctx.beginPath();
			ctx.arc(s.hero.x, s.hero.y, r * pulse, 0, TAU$1);
			ctx.stroke();
			if (wpn.evolved) {
				ctx.lineWidth = .12;
				for (let i = 0; i < 12; i++) {
					const a = time * .8 + i / 12 * TAU$1;
					ctx.beginPath();
					ctx.moveTo(s.hero.x + Math.cos(a) * r * .6, s.hero.y + Math.sin(a) * r * .6);
					ctx.lineTo(s.hero.x + Math.cos(a) * r * 1.2, s.hero.y + Math.sin(a) * r * 1.2);
					ctx.stroke();
				}
			}
			ctx.globalAlpha = 1;
			ctx.globalCompositeOperation = "source-over";
		}
	}
	drawGems(ctx, s, time, onScreen) {
		const groups = [
			[
				"#4ab8ff",
				"#bfe8ff",
				.16,
				(v) => v < 3
			],
			[
				"#3ad97a",
				"#bfffd6",
				.22,
				(v) => v >= 3 && v < 20
			],
			[
				"#ff3a6a",
				"#ffc0d0",
				.34,
				(v) => v >= 20
			]
		];
		const bob = Math.sin(time * 4) * .04;
		for (const [col, light, size, test] of groups) {
			ctx.fillStyle = col;
			ctx.strokeStyle = light;
			ctx.lineWidth = .04;
			ctx.beginPath();
			for (const g of s.gems) {
				if (!g.alive || !test(g.value) || !onScreen(g.x, g.y)) continue;
				const y = g.y + bob;
				ctx.moveTo(g.x, y - size);
				ctx.lineTo(g.x + size * .7, y);
				ctx.lineTo(g.x, y + size);
				ctx.lineTo(g.x - size * .7, y);
				ctx.closePath();
			}
			ctx.fill();
			ctx.stroke();
		}
	}
	drawEnemies(ctx, s, time, onScreen) {
		const sp = this.sprites;
		const frozen = [];
		const bosses = [];
		for (let i = 0; i < 320; i++) {
			const e = s.enemies[i];
			if (!e.alive || !onScreen(e.x, e.y)) continue;
			const pics = sp.pics[e.kind];
			const S = sp.size[e.kind];
			const flip = e.x < s.hero.x ? 0 : 1;
			const wob = this.reduced ? 0 : Math.sin(time * 9 + e.id) * .06;
			const charging = e.kind >= 3 && e.speed > 0 && (s.t - e.born) % 240 < 40;
			ctx.drawImage(pics[flip], e.x - S / 2, e.y - S / 2 - wob * S * .3, S, S * (1 + wob));
			if (charging) {
				ctx.globalCompositeOperation = "lighter";
				ctx.globalAlpha = .5;
				ctx.drawImage(glowSprite("#ff4a2a"), e.x - e.radius * 1.8, e.y - e.radius * 1.8, e.radius * 3.6, e.radius * 3.6);
				ctx.globalAlpha = 1;
				ctx.globalCompositeOperation = "source-over";
			}
			if (e.slowUntil > s.t) frozen.push(i);
			if (e.kind >= 3) bosses.push(i);
		}
		if (frozen.length) {
			ctx.strokeStyle = "rgba(190,235,255,0.85)";
			ctx.lineWidth = .07;
			ctx.beginPath();
			for (const i of frozen) {
				const e = s.enemies[i];
				ctx.moveTo(e.x + e.radius, e.y);
				ctx.arc(e.x, e.y, e.radius, 0, TAU$1);
			}
			ctx.stroke();
		}
		for (const i of bosses) {
			const e = s.enemies[i];
			const bw = e.radius * 2.4;
			const y = e.y - e.radius * 1.6 - .3;
			ctx.fillStyle = "rgba(0,0,0,0.6)";
			ctx.fillRect(e.x - bw / 2 - .05, y - .05, bw + .1, .28);
			ctx.fillStyle = e.kind === 4 ? "#ff3a3a" : "#ff9a2a";
			ctx.fillRect(e.x - bw / 2, y, bw * Math.max(0, e.hp / e.maxHp), .18);
		}
	}
	drawHero(ctx, s, time) {
		const h = s.hero;
		const gold = isGoldenWorn();
		const L = gold ? goldenLook(HERO_LOOKS[s.setup.hero.id]) : HERO_LOOKS[s.setup.hero.id];
		const hurt = h.hurtUntil > s.t && Math.floor(time * 20) % 2 === 0;
		const r = .5;
		const fx = DIRX(h.facing);
		const step = this.reduced ? 0 : Math.sin(time * 14) * .04;
		ctx.save();
		ctx.translate(h.x, h.y);
		ctx.fillStyle = "rgba(0,0,0,0.3)";
		ctx.beginPath();
		ctx.ellipse(0, r * .9, r * .85, r * .28, 0, 0, TAU$1);
		ctx.fill();
		ctx.globalAlpha = hurt ? .45 : 1;
		const pose = h.hurtUntil > s.t ? "hurt" : "stand";
		const goldArt = gold ? paintedImage(goldenArt(pose)) ?? paintedImage(goldenArt("stand")) : null;
		const tint = gold && !goldArt;
		const art = goldArt ?? paintedImage(heroArt(s.setup.hero.id, pose)) ?? paintedImage(heroArt(s.setup.hero.id, "stand"));
		if (art) {
			if (fx < 0) ctx.scale(-1, 1);
			if (tint) ctx.filter = "sepia(1) saturate(3) hue-rotate(-8deg) brightness(1.1)";
			stamp(ctx, art, 0, step * .5, r * 3.4);
			if (tint) ctx.filter = "none";
			ctx.restore();
			ctx.globalAlpha = 1;
			return;
		}
		if (gold) {
			ctx.fillStyle = "rgba(255,214,90,0.28)";
			ctx.beginPath();
			ctx.arc(0, 0, r * 1.05, 0, TAU$1);
			ctx.fill();
		}
		ctx.lineWidth = .06;
		ctx.strokeStyle = "rgba(20,10,25,0.85)";
		ctx.fillStyle = L.cape;
		ctx.beginPath();
		ctx.moveTo(-.3, -.1);
		ctx.lineTo(r * .6, -.1);
		ctx.lineTo(r * .75 - fx * .15, r * .85 + step);
		ctx.lineTo(-.375 - fx * .15, r * .85 - step);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = L.body;
		ctx.beginPath();
		ctx.ellipse(0, r * .25, r * .55, r * .55, 0, 0, TAU$1);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = L.trim;
		ctx.fillRect(-.25, r * .3, r, r * .12);
		ctx.fillStyle = L.skin;
		ctx.beginPath();
		ctx.arc(fx * .05, -.225, r * .42, 0, TAU$1);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = "#1e1428";
		ctx.beginPath();
		ctx.arc(fx * .12 - .09, -.24, .045, 0, TAU$1);
		ctx.arc(fx * .12 + .09, -.24, .045, 0, TAU$1);
		ctx.fill();
		drawHat(ctx, L.hat, L.trim, L.body, r, fx);
		ctx.restore();
		ctx.globalAlpha = 1;
	}
	drawBlades(ctx, s, time) {
		const ar = area(s);
		for (const wpn of s.weapons) {
			if (wpn.id !== "blades") continue;
			const st = stats(wpn);
			const r = st.area * ar;
			const c = this.colour("blades");
			const col = wpn.evolved ? c.evolved : c.main;
			ctx.globalCompositeOperation = "lighter";
			ctx.globalAlpha = wpn.evolved ? .4 : .22;
			ctx.strokeStyle = wpn.evolved ? c.evolved : c.glow;
			ctx.lineWidth = .35;
			ctx.beginPath();
			ctx.arc(s.hero.x, s.hero.y, r, 0, TAU$1);
			ctx.stroke();
			ctx.globalAlpha = 1;
			for (let b = 0; b < st.count; b++) {
				const a = wpn.angle + b * 64 / st.count;
				const i = Math.floor(a) % 64;
				const f = a - Math.floor(a);
				const j = (i + 1) % 64;
				const bx = s.hero.x + (COS[i] + (COS[j] - COS[i]) * f) * r;
				const by = s.hero.y + (SIN[i] + (SIN[j] - SIN[i]) * f) * r;
				const ang = a / 64 * TAU$1 + Math.PI / 2;
				ctx.drawImage(glowSprite(wpn.evolved ? c.evolved : c.glow), bx - .6, by - .6, 1.2, 1.2);
				ctx.globalCompositeOperation = "source-over";
				const tok = tokenOf(this.hero, "blades");
				if (tok !== "sword") {
					if (tok === "flail") {
						ctx.strokeStyle = "rgba(90,90,100,0.9)";
						ctx.lineWidth = .05;
						ctx.setLineDash([.12, .08]);
						ctx.beginPath();
						ctx.moveTo(s.hero.x, s.hero.y);
						ctx.lineTo(bx, by);
						ctx.stroke();
						ctx.setLineDash([]);
					}
					ctx.save();
					ctx.translate(bx, by);
					ctx.rotate(ang + (tok === "rune" || tok === "ember" ? 0 : wpn.evolved ? time * 10 : 0));
					drawToken(ctx, tok, wpn.evolved ? .5 : .42, col, time + b);
					ctx.restore();
					ctx.globalCompositeOperation = "lighter";
					if (tok === "ember" && !this.fx.low && Math.random() < .3) this.fx.add("spark", bx, by, {
						vy: -2,
						life: .4,
						size: .07,
						c: "#ffb02e",
						add: true
					});
					continue;
				}
				ctx.save();
				ctx.translate(bx, by);
				ctx.rotate(ang + (wpn.evolved ? time * 10 : 0));
				ctx.fillStyle = col;
				ctx.strokeStyle = "rgba(20,20,40,0.8)";
				ctx.lineWidth = .04;
				ctx.beginPath();
				ctx.moveTo(-.45, 0);
				ctx.lineTo(.3, -.09);
				ctx.lineTo(.48, 0);
				ctx.lineTo(.3, .09);
				ctx.closePath();
				ctx.fill();
				ctx.stroke();
				ctx.fillStyle = "#8a5a2a";
				ctx.fillRect(-.55, -.05, .14, .1);
				ctx.fillStyle = "#ffd23a";
				ctx.fillRect(-.42, -.15, .05, .3);
				ctx.restore();
				ctx.globalCompositeOperation = "lighter";
			}
			ctx.globalCompositeOperation = "source-over";
		}
	}
	drawBubble(ctx, s, time) {
		const wpn = s.weapons.find((x) => x.id === "bubble");
		if (!wpn || wpn.charges <= 0) return;
		const c = this.colour("bubble");
		const r = .85 + Math.sin(time * 3) * .03;
		if (drawShieldStyle(ctx, styleOf(this.hero, "bubble"), s.hero.x, s.hero.y, r, wpn.charges, c, wpn.evolved, time)) return;
		ctx.globalAlpha = .25;
		ctx.fillStyle = wpn.evolved ? c.evolved : c.glow;
		ctx.beginPath();
		ctx.arc(s.hero.x, s.hero.y, r, 0, TAU$1);
		ctx.fill();
		ctx.globalAlpha = .85;
		ctx.strokeStyle = wpn.evolved ? c.evolved : c.main;
		ctx.lineWidth = .06;
		for (let i = 0; i < wpn.charges; i++) {
			ctx.beginPath();
			ctx.arc(s.hero.x, s.hero.y, r + i * .12, 0, TAU$1);
			ctx.stroke();
		}
		ctx.fillStyle = "rgba(255,255,255,0.7)";
		ctx.beginPath();
		ctx.ellipse(s.hero.x - r * .45, s.hero.y - r * .5, r * .18, r * .09, -.7, 0, TAU$1);
		ctx.fill();
		if (wpn.evolved) {
			ctx.fillStyle = c.evolved;
			for (let i = 0; i < 10; i++) {
				const a = time + i / 10 * TAU$1;
				ctx.beginPath();
				ctx.moveTo(s.hero.x + Math.cos(a) * (r + .35), s.hero.y + Math.sin(a) * (r + .35));
				ctx.lineTo(s.hero.x + Math.cos(a + .15) * r, s.hero.y + Math.sin(a + .15) * r);
				ctx.lineTo(s.hero.x + Math.cos(a - .15) * r, s.hero.y + Math.sin(a - .15) * r);
				ctx.fill();
			}
		}
		ctx.globalAlpha = 1;
	}
	drawShots(ctx, s, time) {
		const evolved = (id) => s.weapons.some((x) => x.id === id && x.evolved);
		for (const p of s.shots) {
			if (!p.alive) continue;
			const c = this.colour(p.weapon);
			if (styleOf(this.hero, p.weapon) !== "plain") {
				const tok = tokenOf(this.hero, p.weapon);
				const ev = evolved(p.weapon);
				const size = p.weapon === "axes" ? p.radius * .9 : p.weapon === "fireball" ? ev ? .55 : .4 : .34;
				drawShotToken(ctx, this.fx, tok, p.x, p.y, p.vx, p.vy, size * (ev && p.weapon !== "fireball" ? 1.2 : 1), ev ? c.evolved : c.main, time, p.slot * 7 + p.life % 97);
				continue;
			}
			if (p.weapon === "fireball") {
				const big = evolved("fireball") ? 1.5 : 1;
				ctx.globalCompositeOperation = "lighter";
				ctx.drawImage(glowSprite(evolved("fireball") ? c.evolved : c.main), p.x - .7 * big, p.y - .7 * big, 1.4 * big, 1.4 * big);
				ctx.globalCompositeOperation = "source-over";
				ctx.fillStyle = "#fff3b0";
				ctx.beginPath();
				ctx.arc(p.x, p.y, .16 * big, 0, TAU$1);
				ctx.fill();
				if (Math.random() < .5) this.fx.add("puff", p.x, p.y, {
					life: .3,
					size: .18 * big,
					grow: .4,
					c: "#ff7a2a",
					vx: -p.vx * .05,
					vy: -p.vy * .05
				});
			} else if (p.weapon === "axes") {
				ctx.save();
				ctx.translate(p.x, p.y);
				ctx.rotate(time * 14);
				const sz = p.radius * 1.4;
				ctx.fillStyle = "#7a4a22";
				ctx.fillRect(-sz, -.05, sz * 2, .1);
				ctx.fillStyle = evolved("axes") ? c.evolved : "#d9dde6";
				ctx.strokeStyle = "rgba(20,20,40,0.8)";
				ctx.lineWidth = .04;
				ctx.beginPath();
				ctx.moveTo(sz * .5, -.05);
				ctx.quadraticCurveTo(sz * 1.2, -sz * .8, sz * 1.1, 0);
				ctx.quadraticCurveTo(sz * 1.2, sz * .8, sz * .5, .05);
				ctx.closePath();
				ctx.fill();
				ctx.stroke();
				ctx.restore();
			} else if (p.weapon === "arrows") {
				const sp = Math.sqrt(p.vx * p.vx + p.vy * p.vy) || 1;
				const dx = p.vx / sp;
				const dy = p.vy / sp;
				ctx.strokeStyle = evolved("arrows") ? c.evolved : c.glow;
				ctx.globalCompositeOperation = "lighter";
				ctx.globalAlpha = .5;
				ctx.lineWidth = .14;
				ctx.beginPath();
				ctx.moveTo(p.x - dx * 1.1, p.y - dy * 1.1);
				ctx.lineTo(p.x, p.y);
				ctx.stroke();
				ctx.globalAlpha = 1;
				ctx.globalCompositeOperation = "source-over";
				ctx.strokeStyle = "#8a5a2a";
				ctx.lineWidth = .06;
				ctx.beginPath();
				ctx.moveTo(p.x - dx * .6, p.y - dy * .6);
				ctx.lineTo(p.x, p.y);
				ctx.stroke();
				ctx.fillStyle = "#e8eef2";
				ctx.beginPath();
				ctx.moveTo(p.x + dx * .2, p.y + dy * .2);
				ctx.lineTo(p.x - dy * .1, p.y + dx * .1);
				ctx.lineTo(p.x + dy * .1, p.y - dx * .1);
				ctx.fill();
			}
		}
	}
	/** The level-up column of light: a tall soft beam over the hero that fades in about 0.7 s. */
	drawLevelGlow(ctx, s) {
		const a = this.levelGlow;
		if (a <= 0) return;
		const x = s.hero.x;
		const y = s.hero.y;
		const wide = .9 + (1 - a) * .6;
		ctx.globalCompositeOperation = "lighter";
		ctx.globalAlpha = a * (this.reduced ? .5 : .85);
		const g = ctx.createLinearGradient(x - wide, 0, x + wide, 0);
		g.addColorStop(0, "rgba(154,255,200,0)");
		g.addColorStop(.5, "rgba(220,255,236,0.9)");
		g.addColorStop(1, "rgba(154,255,200,0)");
		ctx.fillStyle = g;
		ctx.fillRect(x - wide, y - 14, wide * 2, 14.4);
		if (!this.low) {
			ctx.globalAlpha = a;
			const r = 1.6 + (1 - a) * 1.5;
			ctx.drawImage(glowSprite("#9affc8"), x - r, y - r, r * 2, r * 2);
		}
		ctx.globalAlpha = 1;
		ctx.globalCompositeOperation = "source-over";
	}
	/** A boss arriving, in screen px: a dark pulse, hazard stripes top and bottom, and its name. */
	drawBossShow(ctx, w, h, time) {
		const b = this.bossShow;
		if (!b) return;
		const t = b.age / b.life;
		const inOut = Math.min(1, t * 6, (1 - t) * 4);
		const big = b.kind === 4;
		ctx.globalAlpha = inOut * (big ? .38 : .25) * (this.reduced ? .6 : 1);
		ctx.fillStyle = "#12020a";
		ctx.fillRect(0, 0, w, h);
		const band = Math.max(18, Math.min(34, h * .05));
		const slide = this.reduced ? 0 : time * 60 % (band * 2);
		ctx.globalAlpha = inOut * .9;
		for (const y of [0, h - band]) {
			ctx.save();
			ctx.beginPath();
			ctx.rect(0, y, w, band);
			ctx.clip();
			ctx.fillStyle = big ? "#b3121e" : "#c46a0c";
			ctx.fillRect(0, y, w, band);
			ctx.fillStyle = "#1a0a0a";
			for (let x = -band * 2 + (y ? -slide : slide); x < w + band * 2; x += band * 2) {
				ctx.beginPath();
				ctx.moveTo(x, y + band);
				ctx.lineTo(x + band, y);
				ctx.lineTo(x + band * 1.6, y);
				ctx.lineTo(x + band * .6, y + band);
				ctx.closePath();
				ctx.fill();
			}
			ctx.restore();
		}
		const drop = this.reduced ? 1 : Math.min(1, t * 5);
		const size = Math.round(Math.min(w * .09, h * .12) * (big ? 1 : .8) * (1.6 - drop * .6));
		ctx.globalAlpha = inOut;
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.font = `900 ${size}px system-ui, sans-serif`;
		ctx.lineWidth = Math.max(3, size * .14);
		ctx.strokeStyle = "rgba(20,0,10,0.9)";
		const text = big ? `${b.name.toUpperCase()}!` : b.name.toUpperCase();
		const ty = h * .42;
		ctx.strokeText(text, w / 2, ty);
		ctx.fillStyle = big ? "#ff5a4a" : "#ffb04a";
		ctx.fillText(text, w / 2, ty);
		ctx.globalAlpha = 1;
	}
	drawWipe(ctx, time) {
		const w = this.wipeShow;
		if (!w) return;
		const c = this.colour(w.weapon);
		const a = 1 - w.age / w.life;
		ctx.globalCompositeOperation = "lighter";
		for (const st of w.streaks) {
			ctx.globalAlpha = a;
			const size = st.s * 1.6;
			ctx.drawImage(glowSprite(c.evolved), st.x - size, st.y - size, size * 2, size * 2);
			ctx.strokeStyle = c.main;
			ctx.lineWidth = st.s * .4;
			ctx.beginPath();
			ctx.moveTo(st.x, st.y);
			ctx.lineTo(st.x - st.vx * .08, st.y - st.vy * .08);
			ctx.stroke();
			const tok = tokenOf(this.hero, w.weapon);
			if (styleOf(this.hero, w.weapon) !== "plain" && tok !== "none") {
				ctx.globalCompositeOperation = "source-over";
				ctx.save();
				ctx.translate(st.x, st.y);
				ctx.rotate(Math.atan2(st.vy, st.vx));
				drawToken(ctx, tok, st.s * 1.1, c.evolved, time);
				ctx.restore();
				ctx.globalCompositeOperation = "lighter";
			} else if (w.weapon === "blades" || w.weapon === "axes") {
				ctx.save();
				ctx.translate(st.x, st.y);
				ctx.rotate(time * 20);
				ctx.fillStyle = "#ffffff";
				ctx.fillRect(-size * .5, -.06, size, .12);
				ctx.restore();
			}
		}
		ctx.globalAlpha = 1;
		ctx.globalCompositeOperation = "source-over";
	}
	drawBossArrows(ctx, s, w, h, toScreen) {
		for (const e of s.enemies) {
			if (!e.alive || e.kind < 3) continue;
			const [sx, sy] = toScreen(e.x, e.y);
			if (sx > 0 && sx < w && sy > 0 && sy < h) continue;
			const ang = Math.atan2(sy - h / 2, sx - w / 2);
			const m = 34;
			const k = Math.min((w / 2 - m) / Math.abs(Math.cos(ang) || 1e-6), (h / 2 - m) / Math.abs(Math.sin(ang) || 1e-6));
			const ax = w / 2 + Math.cos(ang) * k;
			const ay = h / 2 + Math.sin(ang) * k;
			ctx.save();
			ctx.translate(ax, ay);
			ctx.rotate(ang);
			ctx.fillStyle = e.kind === 4 ? "#ff3a3a" : "#ff9a2a";
			ctx.strokeStyle = "#fff";
			ctx.lineWidth = 3;
			ctx.beginPath();
			ctx.moveTo(18, 0);
			ctx.lineTo(-10, -13);
			ctx.lineTo(-4, 0);
			ctx.lineTo(-10, 13);
			ctx.closePath();
			ctx.stroke();
			ctx.fill();
			ctx.restore();
		}
	}
	/** Sky Citadel: each lightning ring glows brighter and fills in as its strike comes. */
	drawStrikeRings(ctx, s, time) {
		if (s.setup.map.storm !== "lightning") return;
		const L = STORM.lightning;
		for (const k of s.storm.strikes) {
			const soon = 1 - Math.max(0, (k.at - s.t) / L.warn);
			ctx.globalAlpha = .25 + soon * .45;
			ctx.fillStyle = "#bfe6ff";
			ctx.beginPath();
			ctx.arc(k.x, k.y, L.radius * soon, 0, TAU$1);
			ctx.fill();
			ctx.globalAlpha = .6 + Math.sin(time * (8 + soon * 18)) * .3;
			ctx.strokeStyle = soon > .7 ? "#ffffff" : "#8ad0ff";
			ctx.lineWidth = .08 + soon * .06;
			ctx.beginPath();
			ctx.arc(k.x, k.y, L.radius, 0, TAU$1);
			ctx.stroke();
		}
		ctx.globalAlpha = 1;
	}
	/** Sunken Kingdom: streaks of water drift the way the sea is pushing. */
	drawCurrent(ctx, s, time, halfW, halfH, camX, camY) {
		if (s.setup.map.storm !== "current") return;
		const dx = Math.cos(s.storm.current / 16 * TAU$1);
		const dy = Math.sin(s.storm.current / 16 * TAU$1);
		const n = this.low ? 14 : 34;
		const spanX = halfW * 2;
		const spanY = halfH * 2;
		ctx.strokeStyle = "#bff4ee";
		ctx.lineWidth = .07;
		ctx.lineCap = "round";
		for (let i = 0; i < n; i++) {
			const travel = time * 3 + i * 7.3;
			const px = camX - halfW + ((i * 37.1 + travel * dx) % spanX + spanX) % spanX;
			const py = camY - halfH + ((i * 19.7 + travel * dy) % spanY + spanY) % spanY;
			ctx.globalAlpha = .18 + i % 3 * .06;
			ctx.beginPath();
			ctx.moveTo(px, py);
			ctx.lineTo(px + dx * 1.2, py + dy * 1.2);
			ctx.stroke();
		}
		ctx.globalAlpha = 1;
	}
	/** Shadow Swamp: dark fog everywhere but close round the hero (further with the Storm Lantern). */
	fogFor = null;
	drawFog(ctx, s, w, h, scale) {
		const see = (STORM.fog.see + legendLevel(s, "lantern") * STORM.fog.lantern * LEGENDARY.lantern.step) * scale;
		const key = `${w}x${h}:${Math.round(see)}`;
		if (!this.fogFor || this.fogFor.key !== key) {
			const g = ctx.createRadialGradient(w / 2, h / 2, see * .55, w / 2, h / 2, see);
			g.addColorStop(0, "rgba(8,14,10,0)");
			g.addColorStop(.6, "rgba(8,14,10,0.7)");
			g.addColorStop(1, "rgba(8,14,10,0.94)");
			this.fogFor = {
				key,
				g
			};
		}
		ctx.fillStyle = this.fogFor.g;
		ctx.fillRect(0, 0, w, h);
	}
	vignetteFor = null;
	drawVignette(ctx, mapId, w, h) {
		const key = `${mapId}:${w}x${h}`;
		if (!this.vignetteFor || this.vignetteFor.key !== key) {
			const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.sqrt(w * w + h * h) / 2);
			g.addColorStop(0, "rgba(0,0,0,0)");
			g.addColorStop(1, (MAP_LOOKS[mapId] ?? MAP_LOOKS.castle).vignette);
			this.vignetteFor = {
				key,
				g
			};
		}
		ctx.fillStyle = this.vignetteFor.g;
		ctx.fillRect(0, 0, w, h);
	}
};
var DIRX = (facing) => Math.cos(facing / 16 * TAU$1);
function drawHat(ctx, hat, trim, body, r, fx) {
	const y = -r * .45;
	ctx.fillStyle = body;
	ctx.beginPath();
	if (hat === "helmet") {
		ctx.arc(fx * .05, y - .02, r * .46, Math.PI, 0);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = "#ff4a4a";
		ctx.fillRect(-.03, y - r * .85, .06, r * .3);
	} else if (hat === "hood") {
		ctx.arc(fx * .05, y, r * .5, Math.PI * .95, Math.PI * .05);
		ctx.lineTo(fx * .05, y - r * .75);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
	} else if (hat === "pointy" || hat === "witch") {
		ctx.moveTo(-r * .6, y - r * .2);
		ctx.lineTo(r * .6, y - r * .2);
		ctx.lineTo(fx * .15 + .05, y - r * 1.4);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = trim;
		ctx.beginPath();
		ctx.arc(fx * .1, y - r * .8, .06, 0, TAU$1);
		ctx.fill();
	} else if (hat === "horns" || hat === "dragon") {
		ctx.fillStyle = hat === "dragon" ? "#ffd36b" : "#f3ead2";
		for (const sgn of [-1, 1]) {
			ctx.beginPath();
			ctx.moveTo(sgn * r * .3, y - r * .3);
			ctx.quadraticCurveTo(sgn * r * .8, y - r * .6, sgn * r * .7, y - r * 1);
			ctx.lineTo(sgn * r * .45, y - r * .2);
			ctx.fill();
			ctx.stroke();
		}
	} else if (hat === "halo") {
		ctx.strokeStyle = "#ffd84a";
		ctx.lineWidth = .06;
		ctx.beginPath();
		ctx.ellipse(0, y - r * .6, r * .35, r * .1, 0, 0, TAU$1);
		ctx.stroke();
	} else if (hat === "mask") {
		ctx.fillStyle = trim;
		ctx.fillRect(-r * .42, y - .06, r * .84, .1);
	}
}
function drawStick(ctx, st) {
	ctx.globalAlpha = .35;
	ctx.fillStyle = "#ffffff";
	ctx.beginPath();
	ctx.arc(st.ox, st.oy, st.max, 0, TAU$1);
	ctx.fill();
	ctx.globalAlpha = .85;
	ctx.strokeStyle = "#ffffff";
	ctx.lineWidth = 3;
	ctx.stroke();
	let dx = st.x - st.ox;
	let dy = st.y - st.oy;
	const d = Math.sqrt(dx * dx + dy * dy);
	if (d > st.max) {
		dx = dx / d * st.max;
		dy = dy / d * st.max;
	}
	ctx.fillStyle = "#ffffff";
	ctx.beginPath();
	ctx.arc(st.ox + dx, st.oy + dy, st.max * .45, 0, TAU$1);
	ctx.fill();
	ctx.globalAlpha = 1;
}
//#endregion
//#region src/games/goblinstorm/sfx.ts
/**
* Goblin Storm's sounds, from the hub's own set (src/games/sounds.ts), played only with the game's sound button on. A
* busy screen asks for dozens a second, so each frame plays at most two, the most important first, and each sound
* waits a little before it can play again.
*/
var SOUND = {
	hit: "hop",
	gem: "flick",
	levelup: "item",
	wipe: "chaos",
	hurt: "tap",
	boss: "flash",
	"kill-big": "boom",
	warn: "alert",
	evolve: "heal",
	win: "win",
	fall: "end",
	pick: "move"
};
/** The shortest wait (ms) before the same sound plays again. */
var GAP = {
	hit: 110,
	gem: 130,
	levelup: 500,
	wipe: 900,
	hurt: 350,
	boss: 1500,
	"kill-big": 600,
	warn: 1e3,
	evolve: 800,
	win: 0,
	fall: 0,
	pick: 100
};
/** Most important first: the first two waiting in this order are the ones played. */
var ORDER = [
	"win",
	"fall",
	"boss",
	"warn",
	"wipe",
	"evolve",
	"kill-big",
	"levelup",
	"hurt",
	"pick",
	"gem",
	"hit"
];
var last = /* @__PURE__ */ new Map();
/** Plays up to two of the asked-for sounds and forgets the rest. */
function playSounds(asked, on, now = performance.now()) {
	if (!asked.size) return;
	if (on) {
		let n = 0;
		for (const id of ORDER) {
			if (n >= 2) break;
			if (!asked.has(id) || now - (last.get(id) ?? -1e9) < GAP[id]) continue;
			last.set(id, now);
			playSound(SOUND[id]);
			n++;
		}
	}
	asked.clear();
}
//#endregion
//#region src/games/goblinstorm/questionWords.ts
/**
* The word pieces of every level-up question on the maths ladder (shared/maths/ladder.ts), between the numbers. Bella
* reads a question as these pieces and number clips (0 to 1000) one after another; a question with any other piece
* is read by the browser's own voice instead. voiceLines.test.ts checks the list still covers the ladder.
*/
var QUESTION_WORDS = [
	"a plate of",
	"and how many more?",
	"and what are a factor pair of",
	"berries and one more. how many now?",
	"berries. how many are there?",
	"berries. how many is that?",
	"build",
	"close bracket divided by",
	"close bracket minus",
	"close bracket times",
	"close bracket times open bracket",
	"close bracket?",
	"closer to",
	"count out",
	"count the",
	"counting back in fives",
	"counting back in fours",
	"counting back in tens",
	"counting back in tens past",
	"counting back in threes",
	"counting back in twos",
	"counting in fives",
	"counting in fives from",
	"counting in fours",
	"counting in fours from",
	"counting in tens",
	"counting in tens from",
	"counting in tens past",
	"counting in threes",
	"counting in threes from",
	"counting in twos",
	"counting in twos from",
	"cubed equals what?",
	"cut",
	"divided by",
	"divided by open bracket",
	"divided by what equals",
	"double",
	"eighth equals",
	"eighth equals what?",
	"eighth plus what eighths equals",
	"eighth plus what equals",
	"eighths equals",
	"eighths equals what halves?",
	"eighths equals what quarters?",
	"eighths equals what?",
	"eighths of",
	"eighths of what equals",
	"eighths plus what eighths equals",
	"eighths plus what equals",
	"equal rows. how many in each row?",
	"equals",
	"equals what eighths?",
	"equals what fifths?",
	"equals what halves?",
	"equals what percent?",
	"equals what quarters?",
	"equals what sixths?",
	"equals what tenths?",
	"equals what thirds?",
	"equals what?",
	"fifth equals",
	"fifth equals what over",
	"fifth equals what percent?",
	"fifth equals what tenths?",
	"fifth equals what?",
	"fifth of",
	"fifth of what equals",
	"fifth plus what equals",
	"fifth plus what fifths equals",
	"fifths equals",
	"fifths equals what over",
	"fifths equals what percent?",
	"fifths equals what tenths?",
	"fifths equals what?",
	"fifths of",
	"fifths of what equals",
	"fifths plus what equals",
	"fifths plus what fifths equals",
	"go on the line to",
	"half equals",
	"half equals what eighths?",
	"half equals what percent?",
	"half equals what sixths?",
	"half equals what tenths?",
	"half equals what twelfths?",
	"half equals what?",
	"half of",
	"half of what equals",
	"half plus what halves equals",
	"how many shoots?",
	"hundredth equals what?",
	"hundredths equals what?",
	"into a row you know and one more. how many shoots?",
	"is",
	"is one bundle fewer and ten more sticks.",
	"minus",
	"ninths equals",
	"ninths equals what thirds?",
	"ninths equals what?",
	"odd or even?",
	"on the zoomed line?",
	"or",
	"over",
	"over what?",
	"percent equals what?",
	"percent of",
	"percent of what equals",
	"plant",
	"plus",
	"plus what equals",
	"point",
	"quarter equals",
	"quarter equals what eighths?",
	"quarter equals what over",
	"quarter equals what percent?",
	"quarter equals what twelfths?",
	"quarter equals what?",
	"quarter of",
	"quarter of what equals",
	"quarter plus what equals",
	"quarter plus what quarters equals",
	"quarters equals",
	"quarters equals what eighths?",
	"quarters equals what over",
	"quarters equals what percent?",
	"quarters equals what twelfths?",
	"quarters equals what?",
	"quarters of",
	"quarters of what equals",
	"quarters plus what equals",
	"quarters plus what quarters equals",
	"round",
	"rows of",
	"shoots in",
	"simplify",
	"sixth equals",
	"sixth equals what over",
	"sixth equals what twelfths?",
	"sixth equals what?",
	"sixth plus what equals",
	"sixth plus what sixths equals",
	"sixths equals",
	"sixths equals what halves?",
	"sixths equals what over",
	"sixths equals what thirds?",
	"sixths equals what twelfths?",
	"sixths equals what?",
	"sixths of",
	"sixths of what equals",
	"sixths plus what equals",
	"sixths plus what sixths equals",
	"something",
	"squared equals what?",
	"sticks into bundles.",
	"tenth equals",
	"tenth equals what percent?",
	"tenth equals what?",
	"tenth of",
	"tenth of what equals",
	"tenth plus what tenths equals",
	"tenths equals",
	"tenths equals what fifths?",
	"tenths equals what halves?",
	"tenths equals what percent?",
	"tenths equals what?",
	"tenths of",
	"tenths of what equals",
	"tenths plus what equals",
	"tenths plus what tenths equals",
	"third equals",
	"third equals what ninths?",
	"third equals what over",
	"third equals what sixths?",
	"third equals what twelfths?",
	"third equals what?",
	"third of",
	"third of what equals",
	"third plus what equals",
	"third plus what thirds equals",
	"thirds equals",
	"thirds equals what ninths?",
	"thirds equals what over",
	"thirds equals what sixths?",
	"thirds equals what twelfths?",
	"thirds equals what?",
	"thirds of",
	"thirds of what equals",
	"thirds plus what equals",
	"thirds plus what thirds equals",
	"tie",
	"times",
	"times open bracket",
	"times what equals",
	"to the nearest",
	"to the nearest tenth. what is it?",
	"to the nearest whole number. what is it?",
	"true or false",
	"turn",
	"twelfths equals",
	"twelfths equals what quarters?",
	"twelfths equals what sixths?",
	"twelfths equals what thirds?",
	"twelfths equals what?",
	"what comes next?",
	"what divided by",
	"what eighths plus",
	"what fifths plus",
	"what halves plus",
	"what is",
	"what is a hundred less than",
	"what is a hundred more than",
	"what is it?",
	"what is missing?",
	"what is open bracket",
	"what is ten less than",
	"what is ten more than",
	"what is the cube root of",
	"what is the next square number after",
	"what is the square root of",
	"what number is at the arrow?",
	"what number is this?",
	"what number keeps the see-saw level?",
	"what plus",
	"what quarters plus",
	"what sixths plus",
	"what tenths plus",
	"what thirds plus",
	"what times",
	"where does",
	"where is",
	"which garden is",
	"which is a factor pair of",
	"which is bigger?",
	"with bundles and sticks.",
	"with rafts, bundles and sticks."
];
//#endregion
//#region src/games/goblinstorm/voiceLines.ts
/**
* What Bella says in Goblin Storm (Kokoro af_bella clips in public/voice/goblinstorm/, made with
* scripts/voice-clips.py goblinstorm). Three kinds of line:
* - the guide's fixed lines (`GUIDE`, `TIPS`), each one clip;
* - level-up questions, read as pieces: the word pieces in `QUESTION_WORDS` and a clip for each number 0 to 1000;
* - nothing else. A question with a piece that has no clip (a decimal, a big number, a fraction sign) is read by the
*   browser's own voice. Bella never says an answer.
*/
var VOICE_FOLDER = "voice/goblinstorm/";
/** The guided first go (docs/GOBLINSTORM-PLAN.md, Design point 7). */
var GUIDE = {
	move: "Drag anywhere to move. Your hero attacks by themselves!",
	levelUp: "Level up! Answer to choose a power.",
	cards: "Right answers give more choices. Tap the power you want.",
	partner: "Your weapon is at full level! Get its partner passive to evolve it.",
	miniBoss: "A mini-boss is coming! Keep moving and let your weapons hit it.",
	boss: "Here comes the boss! Beat it to win the map.",
	done: "That’s the guide done. Have fun!"
};
/** First-time tips on the map screen, after the guided first go. */
var TIPS = [
	"Gold from every run buys upgrades in the Shop.",
	"The Codex shows each weapon and the partner passive that evolves it.",
	"Beat a map’s boss to open the next map."
];
/**
* The Storm Lands (docs/GOBLINSTORM-STORM-LANDS-PLAN.md, stage 4): what Bella says about each map's twist. The map's
* own line once, just after a run starts; the rest when the twist happens (stormVoice.ts says when).
*/
var STORM_LINES = {
	sunken: "The sea is pushing you! Swim against it, and watch which way it turns.",
	sky: "Watch the floor! When a ring glows under you, move out before the lightning hits.",
	crystal: "Big crystal monsters break into little ones. Keep moving!",
	swamp: "The fog is thick! Monsters can sneak up on you, so keep moving.",
	citadel: "This is the Storm King’s castle. Beat him to break the storm!",
	tide: "The tide turns!",
	ring: "A ring is glowing under you. Move!",
	rage: "The Storm King is raging! Here comes a swarm!",
	revive: "Second Wind! You’re back on your feet!"
};
var words = null;
/** A word piece of a question, the way its clip is named: no leading punctuation or trailing commas. */
var cleanPiece = (piece) => piece.trim().toLowerCase().replace(/^[\s,.:;!?]+/, "").replace(/[\s,;:]+$/, "");
/**
* A question's spoken words as the clips Bella reads one after another, or null if any piece has no clip (then the
* browser's own voice reads it all, so nothing is ever left out).
*/
function questionPieces(spoken) {
	words ??= new Set(QUESTION_WORDS.map(voiceSlug));
	const out = [];
	for (const piece of spoken.split(/(\d+)/)) {
		if (/^\d+$/.test(piece)) {
			if (String(Number(piece)) !== piece || Number(piece) > 1e3) return null;
			out.push(piece);
			continue;
		}
		if (piece === "." || piece === ",") return null;
		const t = cleanPiece(piece);
		if (!t) continue;
		if (!words.has(voiceSlug(t))) return null;
		out.push(t);
	}
	return out.length ? out : null;
}
//#endregion
//#region src/games/goblinstorm/voice.ts
/**
* Bella in Goblin Storm. Fixed lines go through the hub's `speak()` with the game's clip folder. A level-up question is
* read as a row of clips (word pieces and numbers, voiceLines.ts) played one after another; if any clip is missing or
* won't play, the browser's own voice reads the whole question instead. `onEnd` runs once when she has finished (or
* at once when there is nothing to say), so the answer clock can start then, and never if she was stopped.
*/
var chain = 0;
var playing = null;
/** Stops Bella, whatever she is saying. */
function hush() {
	chain++;
	if (playing) {
		try {
			playing.pause();
		} catch {}
		playing = null;
	}
	stopSpeaking();
}
/** Says one of the fixed lines (GUIDE, TIPS). */
function say(line, onEnd) {
	hush();
	speak(line, VOICE_FOLDER, onEnd);
}
/** Reads a level-up question: Bella's clips if she has them all, else the browser's voice. */
function sayQuestion(spoken, onEnd) {
	hush();
	const pieces = questionPieces(spoken);
	if (!pieces || typeof Audio === "undefined") {
		speak(spoken, void 0, onEnd);
		return;
	}
	const mine = chain;
	const clips = pieces.map((p) => new Audio(`${VOICE_FOLDER}${voiceSlug(p)}.mp3`));
	let i = 0;
	let failed = false;
	const fail = () => {
		if (failed || mine !== chain) return;
		failed = true;
		playing = null;
		speak(spoken, void 0, onEnd);
	};
	const next = () => {
		if (failed || mine !== chain) return;
		if (i >= clips.length) {
			playing = null;
			onEnd?.();
			return;
		}
		const a = clips[i++];
		playing = a;
		a.addEventListener("ended", next, { once: true });
		a.addEventListener("error", fail, { once: true });
		try {
			const p = a.play();
			if (p && typeof p.catch === "function") p.catch(fail);
		} catch {
			fail();
		}
	};
	next();
}
//#endregion
//#region src/games/goblinstorm/stormVoice.ts
/**
* When Bella talks about the Storm Lands' twists (voiceLines.ts STORM_LINES). Read after each step of a run, from the
* run and that step's events only, so it never changes the run. Each kind of line has a limit a run, so she warns
* without nagging: the map's own line once, the first two lightning rings, every turn of the tide, the Storm King's
* rage and Second Wind (each happens rarely).
*/
/** How many times a run each line may be said. */
var LIMIT = { ring: 2 };
/** The map's own line comes this long after the run starts. */
var INTRO_AT = Math.round(90);
/** The line to say after this step, if any. `said` counts the lines said so far this run (kept by the caller). */
function stormLine(s, said) {
	const storm = s.setup.map.storm;
	if (!storm) return null;
	const want = (line) => {
		const n = said.get(line) ?? 0;
		if (n >= (LIMIT[line] ?? Infinity) || line === s.setup.map.id && n >= 1) return null;
		said.set(line, n + 1);
		return line;
	};
	if (s.t === INTRO_AT) return want(s.setup.map.id);
	for (const ev of s.events) {
		if (ev.k === "revive") return want("revive");
		if (ev.k === "rage") return want("rage");
		if (ev.k === "current" && s.t > 1) return want("tide");
	}
	if (storm === "lightning" && s.storm.strikes.some((k) => k.at === s.t - 1 + STORM.lightning.warn)) return want("ring");
	return null;
}
//#endregion
//#region src/games/goblinstorm/PlayScreen.tsx
/**
* A Goblin Storm run: a canvas, a fixed-step loop and the HUD over the top (docs/GOBLINSTORM-PLAN.md, stage 2). The
* loop is copied from Toon Flap's: real time is added up and spent in 1/60 s engine steps; drawing happens once a frame
* and only reads the run. Every step's steering direction (0–15, or 16 for still) and every card picked is kept, so the
* server can replay exactly the same run (shared/goblinstorm/replay.ts).
*/
var STEP_MS = 1e3 / 60;
var MAX_STEPS_A_FRAME = 4;
var TAU = Math.PI * 2;
/** A drag's direction as one of the 16 steering directions, or still for a small drag. Screen y points down, as in the engine. */
function dragDirection(dx, dy, deadZone) {
	if (dx * dx + dy * dy < deadZone * deadZone) return 16;
	return (Math.round(Math.atan2(dy, dx) / (TAU / 16)) % 16 + 16) % 16;
}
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
function PlayScreen({ backend, start, hero, map, onEnd, guided = false, quality = "high", save = null }) {
	const { soundOn } = useSound();
	const soundRef = (0, import_react.useRef)(soundOn);
	soundRef.current = soundOn;
	const qualityRef = (0, import_react.useRef)(quality);
	qualityRef.current = quality;
	/** Sounds asked for outside the run's own events (banners, picks, the end). */
	const extraSounds = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const stageRef = (0, import_react.useRef)(null);
	const canvasRef = (0, import_react.useRef)(null);
	const hpRef = (0, import_react.useRef)(null);
	const gemRef = (0, import_react.useRef)(null);
	const levelRef = (0, import_react.useRef)(null);
	const timeRef = (0, import_react.useRef)(null);
	const killsRef = (0, import_react.useRef)(null);
	const G = (0, import_react.useRef)(null);
	if (G.current === null) G.current = {
		s: newRun({
			seed: start.seed,
			hero,
			map,
			shop: start.shop ?? {}
		}),
		steering: [],
		picks: [],
		stage: "play",
		keys: {
			up: false,
			down: false,
			left: false,
			right: false
		},
		stick: null,
		view: new View(),
		moved: false,
		warned: /* @__PURE__ */ new Set(),
		time: 0
	};
	const [question, setQuestion] = (0, import_react.useState)(null);
	const [cards, setCards] = (0, import_react.useState)(null);
	const [banner, setBanner] = (0, import_react.useState)(null);
	const [confirm, setConfirm] = (0, import_react.useState)(false);
	/** The Weapon Codex, open over the run (paused) or over the level-up cards. */
	const [codex, setCodex] = (0, import_react.useState)(false);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [hint, setHint] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		if (guided) return;
		const t = setTimeout(() => setHint(false), 12e3);
		return () => clearTimeout(t);
	}, [guided]);
	const guideOn = (0, import_react.useRef)(guided);
	const guideSaid = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const [coach, setCoach] = (0, import_react.useState)(null);
	const coachTimer = (0, import_react.useRef)(void 0);
	const tell = (line, then, ms = 6500) => {
		if (!guideOn.current || guideSaid.current.has(line)) return false;
		guideSaid.current.add(line);
		setCoach(line);
		clearTimeout(coachTimer.current);
		if (ms) coachTimer.current = setTimeout(() => setCoach((c) => c === line ? null : c), ms);
		if (soundRef.current) say(GUIDE[line], then);
		else then?.();
		return true;
	};
	const skipGuide = () => {
		guideOn.current = false;
		setCoach(null);
		hush();
	};
	(0, import_react.useEffect)(() => {
		if (guided) tell("move", void 0, 0);
		return () => {
			hush();
			clearTimeout(coachTimer.current);
		};
	}, []);
	const askedAt = (0, import_react.useRef)(0);
	const heardAt = (0, import_react.useRef)(null);
	const [announce, setAnnounce] = (0, import_react.useState)("");
	const markRef = (0, import_react.useRef)(null);
	const bannerTimer = (0, import_react.useRef)(void 0);
	const showBanner = (text) => {
		setBanner(text);
		setAnnounce(text);
		clearTimeout(bannerTimer.current);
		bannerTimer.current = setTimeout(() => setBanner(null), 3200);
	};
	/** The next waiting level-up: its question if it asks one (every third), else straight to 3 cards. */
	const beginLevelUp = () => {
		const g = G.current;
		const slot = questionSlot(g.s.levelUps);
		const q = slot !== null && slot < 14 ? start.questions[slot] : void 0;
		markRef.current = null;
		if (q) {
			g.stage = "ask";
			setQuestion(q);
			askedAt.current = performance.now();
			heardAt.current = null;
			const heard = () => {
				heardAt.current = performance.now();
			};
			const read = () => soundRef.current ? sayQuestion(q.spoken, heard) : heard();
			if (!tell("levelUp", read, 0)) read();
		} else offerCards(null);
	};
	const offerCards = (mark) => {
		const g = G.current;
		g.stage = "cards";
		const offer = makeOffer(g.s, choicesFor(mark));
		setCards({
			offer: [...offer],
			mark
		});
		if (mark) tell("cards", void 0, 0);
	};
	const pick = (i) => {
		const g = G.current;
		if (g.stage !== "cards" || !applyPick(g.s, i)) return;
		g.picks.push(i);
		const u = cards?.offer[i];
		setCards(null);
		setCoach((c) => c === "cards" ? null : c);
		extraSounds.current.add(u?.kind === "evolve" ? "evolve" : "pick");
		if (g.s.weapons.some((w) => !w.evolved && w.level >= 5)) tell("partner");
		if (u?.kind === "evolve") {
			g.view.flash = g.view.reduced ? .4 : .8;
			g.view.flashColour = powerColour(g.s.setup.hero.id, u.id).evolved;
			g.view.addShake(.6);
			setAnnounce(`${powerWords(g.s.setup.hero.id, u.id).evolved}! It clears the screen every few seconds.`);
		}
		if (waiting(g.s)) beginLevelUp();
		else g.stage = "play";
	};
	const finish = (quit) => {
		const g = G.current;
		if (g.stage === "end") return;
		g.stage = "end";
		setSaving(true);
		const send = () => backend.finish(start.seed, encodeSteering(g.steering), g.picks).then((reply) => onEnd({
			reply,
			hero,
			map
		}), () => onEnd({
			reply: null,
			hero,
			map
		}));
		if (quit) send();
		else setTimeout(() => void send(), 1400);
	};
	(0, import_react.useEffect)(() => {
		const set = (e, down) => {
			const t = e.target;
			if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
			const k = G.current.keys;
			const key = e.key.toLowerCase();
			if (key === "arrowup" || key === "w") k.up = down;
			else if (key === "arrowdown" || key === "s") k.down = down;
			else if (key === "arrowleft" || key === "a") k.left = down;
			else if (key === "arrowright" || key === "d") k.right = down;
			else return;
			if (G.current.stage === "play") e.preventDefault();
		};
		const dn = (e) => set(e, true);
		const up = (e) => set(e, false);
		const blur = () => {
			const k = G.current.keys;
			k.up = k.down = k.left = k.right = false;
		};
		window.addEventListener("keydown", dn);
		window.addEventListener("keyup", up);
		window.addEventListener("blur", blur);
		return () => {
			window.removeEventListener("keydown", dn);
			window.removeEventListener("keyup", up);
			window.removeEventListener("blur", blur);
		};
	}, []);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		const stage = stageRef.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !stage || !ctx) return;
		const g = G.current;
		const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
		g.view.reduced = reduced;
		g.view.fx.gentle = reduced;
		let dpr = 1;
		let w = 0;
		let h = 0;
		const resize = () => {
			const r = stage.getBoundingClientRect();
			dpr = Math.min(2, window.devicePixelRatio || 1);
			w = Math.max(1, Math.round(r.width));
			h = Math.max(1, Math.round(r.height));
			canvas.width = Math.round(w * dpr);
			canvas.height = Math.round(h * dpr);
		};
		resize();
		const ro = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
		ro?.observe(stage);
		const direction = () => {
			const k = g.keys;
			const kx = (k.right ? 1 : 0) - (k.left ? 1 : 0);
			const ky = (k.down ? 1 : 0) - (k.up ? 1 : 0);
			if (kx || ky) return dragDirection(kx, ky, .1);
			if (g.stick) return dragDirection(g.stick.x - g.stick.ox, g.stick.y - g.stick.oy, 10);
			return 16;
		};
		const warnings = () => {
			const s = g.s;
			const m = s.setup.map.monsters;
			const at = (key, step, text) => {
				if (s.t < step || g.warned.has(key)) return false;
				g.warned.add(key);
				showBanner(text);
				return true;
			};
			if (at("mini-soon", 5100, `⚠️ A ${m[3].name} is coming!`)) {
				extraSounds.current.add("warn");
				tell("miniBoss");
			}
			at("mini", MINIBOSS_AT, `${m[3].name}!`);
			if (at("boss-soon", 8700, `⚠️ The ${m[4].name} is coming!`)) {
				extraSounds.current.add("warn");
				tell("boss");
			}
			at("boss", BOSS_AT, `The ${m[4].name}! Beat it to win!`);
			if (s.t >= 9600) tell("done");
		};
		let raf = 0;
		let talk = null;
		let lastTalk = -99;
		const stormSaid = /* @__PURE__ */ new Map();
		let last = performance.now();
		let acc = 0;
		let slow = 0;
		const frame = (now) => {
			const dt = Math.min(.1, (now - last) / 1e3);
			last = now;
			g.time += dt;
			slow = slow * .95 + (dt > .024 ? .05 : 0);
			const low = qualityRef.current === "low" || slow > .5;
			g.view.low = low;
			g.view.fx.low = low;
			g.view.fx.quality = low ? .45 : 1;
			const s = g.s;
			if (g.stage === "play" && s.outcome === "running") {
				acc += dt * 1e3;
				let steps = 0;
				while (acc >= STEP_MS && steps < MAX_STEPS_A_FRAME && g.stage === "play") {
					if (s.outcome !== "running") break;
					if (waiting(s)) {
						beginLevelUp();
						break;
					}
					acc -= STEP_MS;
					steps++;
					const d = direction();
					if (d !== 16 && !g.moved) {
						g.moved = true;
						setHint(false);
						setCoach((c) => c === "move" ? null : c);
					}
					g.steering.push(d);
					stepRun(s, d);
					g.view.take(s, s.events);
					talk = stormLine(s, stormSaid) ?? talk;
				}
				if (steps >= MAX_STEPS_A_FRAME) acc = 0;
				if (talk && soundRef.current && !waiting(s) && g.time - lastTalk > 3.5) {
					say(STORM_LINES[talk]);
					lastTalk = g.time;
				}
				talk = null;
				warnings();
			} else acc = 0;
			if (s.outcome !== "running" && g.stage !== "end" && g.stage !== "leave") {
				if (s.outcome === "won") showBanner("🏆 You beat the boss!");
				else if (s.outcome === "survived") showBanner("You survived!");
				else showBanner("You fell!");
				extraSounds.current.add(s.outcome === "lost" ? "fall" : "win");
				finish(false);
			}
			g.view.tick(dt);
			for (const c of g.view.cues) extraSounds.current.add(c);
			g.view.cues.clear();
			playSounds(extraSounds.current, soundRef.current);
			if (hpRef.current) hpRef.current.style.width = `${Math.max(0, s.hero.hp / s.hero.maxHp * 100)}%`;
			if (gemRef.current) {
				gemRef.current.style.width = `${Math.min(100, s.gemBar / gemsToNext(s.level) * 100)}%`;
				gemRef.current.style.filter = g.view.gemPulse > 0 ? `brightness(${(1 + g.view.gemPulse * .8).toFixed(2)})` : "";
			}
			if (levelRef.current) levelRef.current.textContent = String(s.level);
			if (killsRef.current) killsRef.current.textContent = String(s.kills);
			if (timeRef.current) {
				const left = Math.max(0, Math.ceil((RUN_STEPS - s.t) / 60));
				timeRef.current.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
			}
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			g.view.draw(ctx, s, w, h, g.time, g.stage === "play" ? g.stick : null);
			raf = requestAnimationFrame(frame);
		};
		raf = requestAnimationFrame(frame);
		return () => {
			cancelAnimationFrame(raf);
			ro?.disconnect();
			clearTimeout(bannerTimer.current);
		};
	}, []);
	const onPointerDown = (e) => {
		const g = G.current;
		if (e.target.closest("[data-nostick]") || g.stage !== "play") return;
		const r = stageRef.current.getBoundingClientRect();
		const x = e.clientX - r.left;
		const y = e.clientY - r.top;
		g.stick = {
			id: e.pointerId,
			ox: x,
			oy: y,
			x,
			y,
			max: Math.min(64, Math.max(40, r.width * .08))
		};
		e.currentTarget.setPointerCapture?.(e.pointerId);
	};
	const onPointerMove = (e) => {
		const g = G.current;
		if (!g.stick || g.stick.id !== e.pointerId) return;
		const r = stageRef.current.getBoundingClientRect();
		g.stick.x = e.clientX - r.left;
		g.stick.y = e.clientY - r.top;
		const dx = g.stick.x - g.stick.ox;
		const dy = g.stick.y - g.stick.oy;
		const d = Math.sqrt(dx * dx + dy * dy);
		const far = g.stick.max * 1.6;
		if (d > far) {
			g.stick.ox += dx / d * (d - far);
			g.stick.oy += dy / d * (d - far);
		}
	};
	const onPointerUp = (e) => {
		const g = G.current;
		if (g.stick && g.stick.id === e.pointerId) g.stick = null;
	};
	const codexFrom = (0, import_react.useRef)("play");
	const openCodex = () => {
		const g = G.current;
		if (g.stage !== "play" && g.stage !== "cards") return;
		codexFrom.current = g.stage;
		g.stage = "codex";
		g.stick = null;
		const k = g.keys;
		k.up = k.down = k.left = k.right = false;
		setCodex(true);
	};
	const closeCodex = () => {
		const g = G.current;
		if (g.stage === "codex") g.stage = codexFrom.current;
		setCodex(false);
	};
	const codexKeys = (0, import_react.useRef)({
		openCodex,
		closeCodex
	});
	codexKeys.current = {
		openCodex,
		closeCodex
	};
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
			const t = e.target;
			if (e.repeat || t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
			const key = e.key.toLowerCase();
			const stage = G.current.stage;
			if (stage === "codex" && (key === "c" || key === "escape")) {
				e.preventDefault();
				e.stopPropagation();
				codexKeys.current.closeCodex();
			} else if (key === "c" && (stage === "play" || stage === "cards")) {
				e.preventDefault();
				e.stopPropagation();
				codexKeys.current.openCodex();
			}
		};
		window.addEventListener("keydown", onKey, true);
		return () => window.removeEventListener("keydown", onKey, true);
	}, []);
	const askLeave = () => {
		const g = G.current;
		if (g.stage !== "play") return;
		g.stage = "leave";
		g.stick = null;
		setConfirm(true);
	};
	const stay = () => {
		G.current.stage = "play";
		setConfirm(false);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "gs-play",
		ref: stageRef,
		onPointerDown,
		onPointerMove,
		onPointerUp,
		onPointerCancel: onPointerUp,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
				ref: canvasRef,
				className: "gs-canvas",
				role: "img",
				"aria-label": `${map.name}. Drag anywhere, or use the arrow keys or W A S D, to move. Your ${hero.name} attacks by themselves.`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "gs-hud",
				"data-nostick": true,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "gs-hud__bars",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "gs-bar gs-bar--hp",
							"aria-hidden": "true",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "gs-bar__fill",
								ref: hpRef
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "gs-bar__label",
								children: "❤️"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "gs-bar gs-bar--gem",
							"aria-hidden": "true",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "gs-bar__fill",
								ref: gemRef
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "gs-bar__label",
								children: ["Lv ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									ref: levelRef,
									children: "1"
								})]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "gs-hud__mid",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "gs-time",
							ref: timeRef,
							"aria-label": "Time left",
							children: "3:00"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "gs-kills",
							children: ["💀 ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								ref: killsRef,
								children: "0"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "gs-hud__right",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "gs-btn gs-btn--glass",
								onClick: openCodex,
								"aria-keyshortcuts": "C",
								title: "Weapon Codex (C)",
								children: "📖 Codex"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "gs-btn gs-btn--glass",
								onClick: askLeave,
								children: "Leave"
							})
						]
					})
				]
			}),
			banner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "gs-banner",
				"aria-hidden": "true",
				children: banner
			}),
			hint && !coach && !question && !cards && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "gs-hint",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "gs-hint__hand",
						children: "👆"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Drag anywhere to move. Your hero attacks by themselves!" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Or use the arrow keys or W A S D" })
				]
			}),
			question && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"data-nostick": true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
					question: shown(question),
					title: "Level up!",
					note: "Answer to power up. Right: 3 choices. Right and quick: 4.",
					spot: "goblinstorm",
					onSubmit: async (value, ms) => {
						const longest = 1500 + question.spoken.length * 90;
						const wait = Math.min(longest, (heardAt.current ?? performance.now()) - askedAt.current);
						hush();
						const r = await backend.answer(start.seed, question.slot, value, Math.max(0, Math.round(ms - wait)));
						markRef.current = r.mark;
						return {
							correct: r.correct,
							fact: r.fact,
							boxBefore: 0,
							boxAfter: 0,
							answer: r.answer,
							reward: r.mark === "quick" ? "Quick! 4 choices" : r.mark === "right" ? "3 choices" : void 0
						};
					},
					onDone: () => {
						setQuestion(null);
						offerCards(markRef.current ?? "wrong");
					}
				})
			}),
			cards && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LevelUpCards, {
				s: G.current.s,
				offer: cards.offer,
				mark: cards.mark,
				onPick: pick,
				paused: codex,
				onCodex: openCodex,
				coach: coach === "cards" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Coach, {
					line: "cards",
					onSkip: skipGuide
				}) : null
			}),
			coach && coach !== "cards" && coach !== "levelUp" && !question && !cards && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Coach, {
				line: coach,
				onSkip: skipGuide
			}),
			confirm && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "gs-dim",
				role: "alertdialog",
				"aria-label": "Leave this run?",
				"data-nostick": true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "gs-box",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Leave this run?" }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "It ends here. You keep what you've done so far." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "gs-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "gs-btn",
								onClick: stay,
								autoFocus: true,
								children: "Keep playing"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "gs-btn gs-btn--ghost",
								onClick: () => {
									setConfirm(false);
									finish(true);
								},
								children: "Leave"
							})]
						})
					]
				})
			}),
			codex && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RunCodex, {
				s: G.current.s,
				save,
				hero,
				onClose: closeCodex
			}),
			saving && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "gs-saving",
				role: "status",
				children: "Counting up your run…"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "gs-sr",
				"aria-live": "polite",
				children: announce
			})
		]
	});
}
/** Which held weapon this passive would evolve (its partner), if any. */
function partnerOf(s, passive) {
	return s.weapons.find((w) => !w.evolved && WEAPONS[w.id].evolvesWith === passive)?.id;
}
function Pips({ level }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "gs-pips",
		"aria-label": `Level ${level} of 5`,
		children: [
			1,
			2,
			3,
			4,
			5
		].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: n <= level ? "on" : "" }, n))
	});
}
function Card({ s, u, onPick, index, chosen }) {
	let cls = chosen ? "gs-card gs-card--chosen" : "gs-card";
	let icon = "";
	let name = "";
	let tag = "";
	let blurb = "";
	let extra = null;
	if (u.kind === "evolve") {
		const own = powerWords(s.setup.hero.id, u.id);
		cls += " gs-card--evolve";
		icon = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
			path: powerPic(s.setup.hero.id, u.id, true),
			small: true,
			fallback: WEAPON_ICON[u.id]
		});
		name = own.evolved;
		tag = "Evolve!";
		blurb = own.evolvedBlurb;
		extra = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "gs-card__note",
			children: "Wipes the screen every few seconds"
		});
	} else if (u.kind === "weapon") {
		const def = WEAPONS[u.id];
		const own = powerWords(s.setup.hero.id, u.id);
		cls += " gs-card--weapon";
		icon = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
			path: powerPic(s.setup.hero.id, u.id),
			small: true,
			fallback: WEAPON_ICON[u.id]
		});
		name = own.name;
		tag = u.level === 1 ? "New weapon" : `Level ${u.level}`;
		blurb = own.blurb;
		const partner = PASSIVES[def.evolvesWith];
		extra = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pips, { level: u.level }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "gs-card__note",
			children: [
				"Evolves with ",
				PASSIVE_ICON[partner.id],
				" ",
				partner.name
			]
		})] });
	} else if (u.kind === "passive") {
		const def = PASSIVES[u.id];
		cls += " gs-card--passive";
		icon = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
			path: `passives/${u.id}`,
			small: true,
			fallback: PASSIVE_ICON[u.id]
		});
		name = def.name;
		tag = u.level === 1 ? "New power" : `Level ${u.level}`;
		blurb = def.blurb;
		const partner = partnerOf(s, u.id);
		extra = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pips, { level: u.level }), partner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "gs-card__note gs-card__note--star",
			children: ["⭐ Partner of ", powerWords(s.setup.hero.id, partner).name]
		})] });
	} else if (u.kind === "heal") {
		cls += " gs-card--other";
		icon = "🍗";
		name = "Feast";
		tag = "Heal";
		blurb = "Back to full health.";
	} else {
		cls += " gs-card--other";
		icon = "🪙";
		name = "Gold";
		tag = "Bonus";
		blurb = "+5 gold at the end of the run.";
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		className: cls,
		onClick: () => onPick(index),
		autoFocus: index === 0,
		"aria-keyshortcuts": String(index + 1),
		"data-card": index,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "gs-card__key",
				"aria-hidden": "true",
				children: index + 1
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "gs-card__tag",
				children: tag
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "gs-card__icon",
				"aria-hidden": "true",
				children: icon
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "gs-card__name",
				children: name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "gs-card__blurb",
				children: blurb
			}),
			extra
		]
	});
}
/** Bella's guide line during the guided first go, with Skip. Never about the maths answer. */
function Coach({ line, onSkip }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `gs-coach gs-coach--${line}`,
		"data-nostick": true,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "gs-coach__face",
				"aria-hidden": "true",
				children: "🧚"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "gs-coach__say",
				role: "status",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Bella:" }),
					" ",
					GUIDE[line]
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "gs-btn gs-btn--glass gs-btn--small",
				onClick: onSkip,
				children: "Skip guide"
			})
		]
	});
}
/** The Weapon Codex over a paused run: what the pupil had found, plus this run's finds, with what they hold now marked. */
function RunCodex({ s, save, hero, onClose }) {
	const weapons = [.../* @__PURE__ */ new Set([...save?.weapons ?? [], ...s.weapons.map((w) => w.id)])];
	const evolved = [.../* @__PURE__ */ new Set([...save?.codex ?? [], ...s.weapons.filter((w) => w.evolved).map((w) => w.id)])];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "gs-dim gs-dim--codex",
		role: "dialog",
		"aria-label": "Weapon Codex",
		"data-nostick": true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "gs-runcodex",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "gs-runcodex__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "gs-cards__title",
					children: ["📖 Weapon Codex ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "· paused" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "gs-btn",
					onClick: onClose,
					autoFocus: true,
					children: ["▶ Back to the run ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "gs-cards__keys",
						children: "(C)"
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CodexScreen, {
				found: {
					weapons,
					codex: evolved
				},
				hero,
				holding: {
					weapons: s.weapons,
					passives: s.passives
				}
			})]
		})
	});
}
function LevelUpCards({ s, offer, mark, onPick, coach, paused = false, onCodex }) {
	const [sel, setSel] = (0, import_react.useState)(0);
	const selRef = (0, import_react.useRef)(0);
	selRef.current = sel;
	const pickRef = (0, import_react.useRef)(onPick);
	pickRef.current = onPick;
	const pausedRef = (0, import_react.useRef)(paused);
	pausedRef.current = paused;
	(0, import_react.useEffect)(() => {
		const openedAt = performance.now();
		const onKey = (e) => {
			if (e.repeat || pausedRef.current || performance.now() - openedAt < 400) return;
			const t = e.target;
			if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
			const n = offer.length;
			const key = e.key.toLowerCase();
			const num = Number(e.key);
			let go = null;
			if (Number.isInteger(num) && num >= 1 && num <= n) go = num - 1;
			else if (key === "enter" || key === " ") {
				const focused = t?.closest?.("[data-card]")?.getAttribute("data-card");
				if (focused == null && t instanceof HTMLButtonElement) return;
				go = focused != null ? Number(focused) : selRef.current;
			} else if (key === "arrowright" || key === "d" || key === "arrowdown" || key === "s") {
				e.preventDefault();
				setSel((v) => (v + 1) % n);
				return;
			} else if (key === "arrowleft" || key === "a" || key === "arrowup" || key === "w") {
				e.preventDefault();
				setSel((v) => (v - 1 + n) % n);
				return;
			} else return;
			e.preventDefault();
			e.stopPropagation();
			pickRef.current(go);
		};
		window.addEventListener("keydown", onKey, true);
		return () => window.removeEventListener("keydown", onKey, true);
	}, [offer]);
	(0, import_react.useEffect)(() => {
		document.querySelector(`.gs-cards [data-card="${sel}"]`)?.focus({ preventScroll: true });
	}, [sel]);
	const title = mark === "quick" ? "Quick and right! Pick from 4 powers or gold" : mark === "right" ? "Right! Pick from 3 powers or gold" : mark === "wrong" ? "Pick from 2 powers or gold" : "Pick a power or gold";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "gs-dim gs-dim--cards",
		"data-nostick": true,
		role: "dialog",
		"aria-label": title,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "gs-cards",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "gs-cards__title",
					children: [
						"Level ",
						s.level,
						"! ",
						title
					]
				}),
				coach,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "gs-cards__row",
					children: offer.map((u, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						s,
						u,
						index: i,
						onPick,
						chosen: i === sel
					}, i))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "gs-cards__keys",
					children: [
						"Keys: 1 to ",
						offer.length,
						" to pick · ← → then Enter · C for the Codex"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Held, { s }),
				onCodex && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "gs-btn gs-btn--glass gs-btn--small gs-cards__codex",
					onClick: onCodex,
					children: "📖 Codex: what evolves with what?"
				})
			]
		})
	});
}
/**
* What the hero holds now (James, 28 Nov 2026): each weapon with the power it evolves with and both levels, so a pupil
* can see what to pick next ("🔥 3 + 📖 0"). The power shows faded at 0 until it's picked up. A weapon at full level
* with its power glows: the Evolve! card is on offer. Powers that go with no held weapon follow on their own.
*/
function Held({ s }) {
	const hero = s.setup.hero.id;
	const level = (id) => s.passives.find((p) => p.id === id)?.level ?? 0;
	const paired = new Set(s.weapons.map((w) => WEAPONS[w.id].evolvesWith));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "gs-held",
		"aria-label": "What you have",
		children: [s.weapons.map((w) => {
			const partner = WEAPONS[w.id].evolvesWith;
			const pl = level(partner);
			const ready = !w.evolved && w.level >= 5 && pl > 0;
			const name = w.evolved ? powerWords(hero, w.id).evolved : powerWords(hero, w.id).name;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: `gs-held__item${w.evolved ? " gs-held__item--evolved" : ""}${ready ? " gs-held__item--ready" : ""}`,
				title: w.evolved ? name : `${name} level ${w.level} + ${PASSIVES[partner].name} level ${pl}${ready ? ": ready to evolve!" : ""}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
						path: powerPic(hero, w.id, w.evolved),
						small: true,
						fallback: WEAPON_ICON[w.id]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: w.evolved ? "★" : w.level }),
					!w.evolved && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: `gs-held__partner${pl ? "" : " gs-held__partner--none"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
								"aria-hidden": "true",
								children: "+"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
								path: `passives/${partner}`,
								small: true,
								fallback: PASSIVE_ICON[partner]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: pl })
						]
					})
				]
			}, w.id);
		}), s.passives.filter((p) => !paired.has(p.id)).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "gs-held__item gs-held__item--passive",
			title: `${PASSIVES[p.id].name} level ${p.level}`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
				path: `passives/${p.id}`,
				small: true,
				fallback: PASSIVE_ICON[p.id]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: p.level })]
		}, p.id))]
	});
}
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-boss-castle-1-800.webp?url
var goblinstorm_boss_castle_1_800_default = new URL("goblinstorm-boss-castle-1-800-Ccj0R-8O.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-boss-castle-1.webp?url
var goblinstorm_boss_castle_1_default = new URL("goblinstorm-boss-castle-1-CwEOgUC-.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-boss-citadel-1-800.webp?url
var goblinstorm_boss_citadel_1_800_default = new URL("goblinstorm-boss-citadel-1-800-TBSKbXZP.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-boss-citadel-1.webp?url
var goblinstorm_boss_citadel_1_default = new URL("goblinstorm-boss-citadel-1-DWQLnu3d.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-boss-crystal-1-800.webp?url
var goblinstorm_boss_crystal_1_800_default = new URL("goblinstorm-boss-crystal-1-800-HsQO3Qj_.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-boss-crystal-1.webp?url
var goblinstorm_boss_crystal_1_default = new URL("goblinstorm-boss-crystal-1-C7rV_0k3.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-boss-forest-1-800.webp?url
var goblinstorm_boss_forest_1_800_default = new URL("goblinstorm-boss-forest-1-800-BDRMFSP0.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-boss-forest-1.webp?url
var goblinstorm_boss_forest_1_default = new URL("goblinstorm-boss-forest-1-DVnLy7cv.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-boss-graveyard-1-800.webp?url
var goblinstorm_boss_graveyard_1_800_default = new URL("goblinstorm-boss-graveyard-1-800-CnOzxctu.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-boss-graveyard-1.webp?url
var goblinstorm_boss_graveyard_1_default = new URL("goblinstorm-boss-graveyard-1-CqWHsnDq.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-boss-lava-1-800.webp?url
var goblinstorm_boss_lava_1_800_default = new URL("goblinstorm-boss-lava-1-800-C9OeZvJO.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-boss-lava-1.webp?url
var goblinstorm_boss_lava_1_default = new URL("goblinstorm-boss-lava-1-RYn9medP.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-boss-peaks-1-800.webp?url
var goblinstorm_boss_peaks_1_800_default = new URL("goblinstorm-boss-peaks-1-800-BkPe8DgY.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-boss-peaks-1.webp?url
var goblinstorm_boss_peaks_1_default = new URL("goblinstorm-boss-peaks-1-Dqacy2w5.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-boss-sky-1-800.webp?url
var goblinstorm_boss_sky_1_800_default = new URL("goblinstorm-boss-sky-1-800-1p-QOxE3.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-boss-sky-1.webp?url
var goblinstorm_boss_sky_1_default = new URL("goblinstorm-boss-sky-1-BOGeOQTa.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-boss-sunken-1-800.webp?url
var goblinstorm_boss_sunken_1_800_default = new URL("goblinstorm-boss-sunken-1-800-BI3RcqZE.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-boss-sunken-1.webp?url
var goblinstorm_boss_sunken_1_default = new URL("goblinstorm-boss-sunken-1-BeB_KI-j.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-boss-swamp-1-800.webp?url
var goblinstorm_boss_swamp_1_800_default = new URL("goblinstorm-boss-swamp-1-800-CDSMFgpA.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-boss-swamp-1.webp?url
var goblinstorm_boss_swamp_1_default = new URL("goblinstorm-boss-swamp-1-BwnmQV3i.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-gate-1-800.webp?url
var goblinstorm_gate_1_800_default = new URL("goblinstorm-gate-1-800-DMo-B8Qd.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-gate-1.webp?url
var goblinstorm_gate_1_default = new URL("goblinstorm-gate-1-DYPJB4uu.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-barbarian-1-800.webp?url
var goblinstorm_hero_barbarian_1_800_default = new URL("goblinstorm-hero-barbarian-1-800-BDFsnZac.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-barbarian-1.webp?url
var goblinstorm_hero_barbarian_1_default = new URL("goblinstorm-hero-barbarian-1-CZ4NPx6G.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-barbarian-2-800.webp?url
var goblinstorm_hero_barbarian_2_800_default = new URL("goblinstorm-hero-barbarian-2-800-xYhqJrSc.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-barbarian-2.webp?url
var goblinstorm_hero_barbarian_2_default = new URL("goblinstorm-hero-barbarian-2-CExJAWYw.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-barbarian-3-800.webp?url
var goblinstorm_hero_barbarian_3_800_default = new URL("goblinstorm-hero-barbarian-3-800-Be5Lk9Hj.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-barbarian-3.webp?url
var goblinstorm_hero_barbarian_3_default = new URL("goblinstorm-hero-barbarian-3-C63Aw56I.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-cleric-1-800.webp?url
var goblinstorm_hero_cleric_1_800_default = new URL("goblinstorm-hero-cleric-1-800-B7rryfof.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-cleric-1.webp?url
var goblinstorm_hero_cleric_1_default = new URL("goblinstorm-hero-cleric-1-DvB_F5DL.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-cleric-2-800.webp?url
var goblinstorm_hero_cleric_2_800_default = new URL("goblinstorm-hero-cleric-2-800-7VygRChb.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-cleric-2.webp?url
var goblinstorm_hero_cleric_2_default = new URL("goblinstorm-hero-cleric-2-Z4OUpaKY.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-cleric-3-800.webp?url
var goblinstorm_hero_cleric_3_800_default = new URL("goblinstorm-hero-cleric-3-800-BJyZnd16.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-cleric-3.webp?url
var goblinstorm_hero_cleric_3_default = new URL("goblinstorm-hero-cleric-3-DrTzgx_2.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-dragonkid-1-800.webp?url
var goblinstorm_hero_dragonkid_1_800_default = new URL("goblinstorm-hero-dragonkid-1-800-B72rHSYD.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-dragonkid-1.webp?url
var goblinstorm_hero_dragonkid_1_default = new URL("goblinstorm-hero-dragonkid-1-DgqWQXRL.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-dragonkid-2-800.webp?url
var goblinstorm_hero_dragonkid_2_800_default = new URL("goblinstorm-hero-dragonkid-2-800-BgiiNvZH.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-dragonkid-2.webp?url
var goblinstorm_hero_dragonkid_2_default = new URL("goblinstorm-hero-dragonkid-2-CZ-fgdF4.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-dragonkid-3-800.webp?url
var goblinstorm_hero_dragonkid_3_800_default = new URL("goblinstorm-hero-dragonkid-3-800-znxxnEDu.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-dragonkid-3.webp?url
var goblinstorm_hero_dragonkid_3_default = new URL("goblinstorm-hero-dragonkid-3-BJjUmH9X.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-knight-1-800.webp?url
var goblinstorm_hero_knight_1_800_default = new URL("goblinstorm-hero-knight-1-800-DIpgRutn.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-knight-1.webp?url
var goblinstorm_hero_knight_1_default = new URL("goblinstorm-hero-knight-1-CevHtKT_.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-knight-2-800.webp?url
var goblinstorm_hero_knight_2_800_default = new URL("goblinstorm-hero-knight-2-800-D00SXVTG.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-knight-2.webp?url
var goblinstorm_hero_knight_2_default = new URL("goblinstorm-hero-knight-2-LB-QJALW.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-knight-3-800.webp?url
var goblinstorm_hero_knight_3_800_default = new URL("goblinstorm-hero-knight-3-800-u1fLjSpG.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-knight-3.webp?url
var goblinstorm_hero_knight_3_default = new URL("goblinstorm-hero-knight-3-CvUW2hSN.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-ranger-1-800.webp?url
var goblinstorm_hero_ranger_1_800_default = new URL("goblinstorm-hero-ranger-1-800-BBRJID2b.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-ranger-1.webp?url
var goblinstorm_hero_ranger_1_default = new URL("goblinstorm-hero-ranger-1-C1RSaYb7.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-ranger-2-800.webp?url
var goblinstorm_hero_ranger_2_800_default = new URL("goblinstorm-hero-ranger-2-800-Ck7dIykX.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-ranger-2.webp?url
var goblinstorm_hero_ranger_2_default = new URL("goblinstorm-hero-ranger-2-pLJz2_3k.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-ranger-3-800.webp?url
var goblinstorm_hero_ranger_3_800_default = new URL("goblinstorm-hero-ranger-3-800-Dd2DfSuk.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-ranger-3.webp?url
var goblinstorm_hero_ranger_3_default = new URL("goblinstorm-hero-ranger-3-BFbBn9Mr.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-rogue-1-800.webp?url
var goblinstorm_hero_rogue_1_800_default = new URL("goblinstorm-hero-rogue-1-800-BYN61-Kg.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-rogue-1.webp?url
var goblinstorm_hero_rogue_1_default = new URL("goblinstorm-hero-rogue-1-B2KkMncl.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-rogue-2-800.webp?url
var goblinstorm_hero_rogue_2_800_default = new URL("goblinstorm-hero-rogue-2-800-DMdTEUmz.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-rogue-2.webp?url
var goblinstorm_hero_rogue_2_default = new URL("goblinstorm-hero-rogue-2-B4trbjDX.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-rogue-3-800.webp?url
var goblinstorm_hero_rogue_3_800_default = new URL("goblinstorm-hero-rogue-3-800-DSYMo5p_.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-rogue-3.webp?url
var goblinstorm_hero_rogue_3_default = new URL("goblinstorm-hero-rogue-3-BtHO4ULb.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-witch-1-800.webp?url
var goblinstorm_hero_witch_1_800_default = new URL("goblinstorm-hero-witch-1-800-CMAo8BDd.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-witch-1.webp?url
var goblinstorm_hero_witch_1_default = new URL("goblinstorm-hero-witch-1-DgN91mLH.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-witch-2-800.webp?url
var goblinstorm_hero_witch_2_800_default = new URL("goblinstorm-hero-witch-2-800-D8AYdG1s.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-witch-2.webp?url
var goblinstorm_hero_witch_2_default = new URL("goblinstorm-hero-witch-2-ClinteyV.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-witch-3-800.webp?url
var goblinstorm_hero_witch_3_800_default = new URL("goblinstorm-hero-witch-3-800-D0WbacUk.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-witch-3.webp?url
var goblinstorm_hero_witch_3_default = new URL("goblinstorm-hero-witch-3-CZw63oVP.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-wizard-1-800.webp?url
var goblinstorm_hero_wizard_1_800_default = new URL("goblinstorm-hero-wizard-1-800-BjEDE5rX.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-wizard-1.webp?url
var goblinstorm_hero_wizard_1_default = new URL("goblinstorm-hero-wizard-1-DtUSThCP.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-wizard-2-800.webp?url
var goblinstorm_hero_wizard_2_800_default = new URL("goblinstorm-hero-wizard-2-800-4H7bpAv9.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-wizard-2.webp?url
var goblinstorm_hero_wizard_2_default = new URL("goblinstorm-hero-wizard-2-Bu3jAQcX.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-wizard-3-800.webp?url
var goblinstorm_hero_wizard_3_800_default = new URL("goblinstorm-hero-wizard-3-800-BPRE-bPS.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-hero-wizard-3.webp?url
var goblinstorm_hero_wizard_3_default = new URL("goblinstorm-hero-wizard-3-BjGjAD3m.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-map-citadel-1-800.webp?url
var goblinstorm_map_citadel_1_800_default = new URL("goblinstorm-map-citadel-1-800-BGahkOE0.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-map-citadel-1.webp?url
var goblinstorm_map_citadel_1_default = new URL("goblinstorm-map-citadel-1-8C0I8tSy.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-map-crystal-1-800.webp?url
var goblinstorm_map_crystal_1_800_default = new URL("goblinstorm-map-crystal-1-800-DYfzfkzH.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-map-crystal-1.webp?url
var goblinstorm_map_crystal_1_default = new URL("goblinstorm-map-crystal-1-Bqq2OjPA.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-map-forest-1-800.webp?url
var goblinstorm_map_forest_1_800_default = new URL("goblinstorm-map-forest-1-800-RwSqfyLA.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-map-forest-1.webp?url
var goblinstorm_map_forest_1_default = new URL("goblinstorm-map-forest-1-BaNEubmn.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-map-graveyard-1-800.webp?url
var goblinstorm_map_graveyard_1_800_default = new URL("goblinstorm-map-graveyard-1-800-DiqTxeVX.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-map-graveyard-1.webp?url
var goblinstorm_map_graveyard_1_default = new URL("goblinstorm-map-graveyard-1-r9Vr7TxH.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-map-lava-1-800.webp?url
var goblinstorm_map_lava_1_800_default = new URL("goblinstorm-map-lava-1-800-FjiTj6_s.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-map-lava-1.webp?url
var goblinstorm_map_lava_1_default = new URL("goblinstorm-map-lava-1-BuhsXbrz.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-map-peaks-1-800.webp?url
var goblinstorm_map_peaks_1_800_default = new URL("goblinstorm-map-peaks-1-800-Kcz0BqiR.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-map-peaks-1.webp?url
var goblinstorm_map_peaks_1_default = new URL("goblinstorm-map-peaks-1-CM9rS03a.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-map-sky-1-800.webp?url
var goblinstorm_map_sky_1_800_default = new URL("goblinstorm-map-sky-1-800-Bk0mOVXZ.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-map-sky-1.webp?url
var goblinstorm_map_sky_1_default = new URL("goblinstorm-map-sky-1-FSQ4S-4F.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-map-sunken-1-800.webp?url
var goblinstorm_map_sunken_1_800_default = new URL("goblinstorm-map-sunken-1-800-VuABMrV5.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-map-sunken-1.webp?url
var goblinstorm_map_sunken_1_default = new URL("goblinstorm-map-sunken-1-DggR52jh.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-map-swamp-1-800.webp?url
var goblinstorm_map_swamp_1_800_default = new URL("goblinstorm-map-swamp-1-800-DJ87JdSF.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-map-swamp-1.webp?url
var goblinstorm_map_swamp_1_default = new URL("goblinstorm-map-swamp-1-anaC_87m.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-opening-1-800.webp?url
var goblinstorm_opening_1_800_default = new URL("goblinstorm-opening-1-800-BMFmm0wN.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-opening-1.webp?url
var goblinstorm_opening_1_default = new URL("goblinstorm-opening-1-D_SUrAP7.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-opening-2-800.webp?url
var goblinstorm_opening_2_800_default = new URL("goblinstorm-opening-2-800-CcYqb1mW.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-opening-2.webp?url
var goblinstorm_opening_2_default = new URL("goblinstorm-opening-2-BNXRXGj4.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-opening-3-800.webp?url
var goblinstorm_opening_3_800_default = new URL("goblinstorm-opening-3-800-CsW5d3_I.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-opening-3.webp?url
var goblinstorm_opening_3_default = new URL("goblinstorm-opening-3-BHLSW1ev.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-opening-4-800.webp?url
var goblinstorm_opening_4_800_default = new URL("goblinstorm-opening-4-800-BsHHyqDF.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/art/story/goblinstorm-opening-4.webp?url
var goblinstorm_opening_4_default = new URL("goblinstorm-opening-4-CGE_GT98.webp", import.meta.url).href;
//#endregion
//#region src/games/goblinstorm/stories.ts
var FILES = /* #__PURE__ */ Object.assign({
	"./art/story/goblinstorm-boss-castle-1-800.webp": goblinstorm_boss_castle_1_800_default,
	"./art/story/goblinstorm-boss-castle-1.webp": goblinstorm_boss_castle_1_default,
	"./art/story/goblinstorm-boss-citadel-1-800.webp": goblinstorm_boss_citadel_1_800_default,
	"./art/story/goblinstorm-boss-citadel-1.webp": goblinstorm_boss_citadel_1_default,
	"./art/story/goblinstorm-boss-crystal-1-800.webp": goblinstorm_boss_crystal_1_800_default,
	"./art/story/goblinstorm-boss-crystal-1.webp": goblinstorm_boss_crystal_1_default,
	"./art/story/goblinstorm-boss-forest-1-800.webp": goblinstorm_boss_forest_1_800_default,
	"./art/story/goblinstorm-boss-forest-1.webp": goblinstorm_boss_forest_1_default,
	"./art/story/goblinstorm-boss-graveyard-1-800.webp": goblinstorm_boss_graveyard_1_800_default,
	"./art/story/goblinstorm-boss-graveyard-1.webp": goblinstorm_boss_graveyard_1_default,
	"./art/story/goblinstorm-boss-lava-1-800.webp": goblinstorm_boss_lava_1_800_default,
	"./art/story/goblinstorm-boss-lava-1.webp": goblinstorm_boss_lava_1_default,
	"./art/story/goblinstorm-boss-peaks-1-800.webp": goblinstorm_boss_peaks_1_800_default,
	"./art/story/goblinstorm-boss-peaks-1.webp": goblinstorm_boss_peaks_1_default,
	"./art/story/goblinstorm-boss-sky-1-800.webp": goblinstorm_boss_sky_1_800_default,
	"./art/story/goblinstorm-boss-sky-1.webp": goblinstorm_boss_sky_1_default,
	"./art/story/goblinstorm-boss-sunken-1-800.webp": goblinstorm_boss_sunken_1_800_default,
	"./art/story/goblinstorm-boss-sunken-1.webp": goblinstorm_boss_sunken_1_default,
	"./art/story/goblinstorm-boss-swamp-1-800.webp": goblinstorm_boss_swamp_1_800_default,
	"./art/story/goblinstorm-boss-swamp-1.webp": goblinstorm_boss_swamp_1_default,
	"./art/story/goblinstorm-gate-1-800.webp": goblinstorm_gate_1_800_default,
	"./art/story/goblinstorm-gate-1.webp": goblinstorm_gate_1_default,
	"./art/story/goblinstorm-hero-barbarian-1-800.webp": goblinstorm_hero_barbarian_1_800_default,
	"./art/story/goblinstorm-hero-barbarian-1.webp": goblinstorm_hero_barbarian_1_default,
	"./art/story/goblinstorm-hero-barbarian-2-800.webp": goblinstorm_hero_barbarian_2_800_default,
	"./art/story/goblinstorm-hero-barbarian-2.webp": goblinstorm_hero_barbarian_2_default,
	"./art/story/goblinstorm-hero-barbarian-3-800.webp": goblinstorm_hero_barbarian_3_800_default,
	"./art/story/goblinstorm-hero-barbarian-3.webp": goblinstorm_hero_barbarian_3_default,
	"./art/story/goblinstorm-hero-cleric-1-800.webp": goblinstorm_hero_cleric_1_800_default,
	"./art/story/goblinstorm-hero-cleric-1.webp": goblinstorm_hero_cleric_1_default,
	"./art/story/goblinstorm-hero-cleric-2-800.webp": goblinstorm_hero_cleric_2_800_default,
	"./art/story/goblinstorm-hero-cleric-2.webp": goblinstorm_hero_cleric_2_default,
	"./art/story/goblinstorm-hero-cleric-3-800.webp": goblinstorm_hero_cleric_3_800_default,
	"./art/story/goblinstorm-hero-cleric-3.webp": goblinstorm_hero_cleric_3_default,
	"./art/story/goblinstorm-hero-dragonkid-1-800.webp": goblinstorm_hero_dragonkid_1_800_default,
	"./art/story/goblinstorm-hero-dragonkid-1.webp": goblinstorm_hero_dragonkid_1_default,
	"./art/story/goblinstorm-hero-dragonkid-2-800.webp": goblinstorm_hero_dragonkid_2_800_default,
	"./art/story/goblinstorm-hero-dragonkid-2.webp": goblinstorm_hero_dragonkid_2_default,
	"./art/story/goblinstorm-hero-dragonkid-3-800.webp": goblinstorm_hero_dragonkid_3_800_default,
	"./art/story/goblinstorm-hero-dragonkid-3.webp": goblinstorm_hero_dragonkid_3_default,
	"./art/story/goblinstorm-hero-knight-1-800.webp": goblinstorm_hero_knight_1_800_default,
	"./art/story/goblinstorm-hero-knight-1.webp": goblinstorm_hero_knight_1_default,
	"./art/story/goblinstorm-hero-knight-2-800.webp": goblinstorm_hero_knight_2_800_default,
	"./art/story/goblinstorm-hero-knight-2.webp": goblinstorm_hero_knight_2_default,
	"./art/story/goblinstorm-hero-knight-3-800.webp": goblinstorm_hero_knight_3_800_default,
	"./art/story/goblinstorm-hero-knight-3.webp": goblinstorm_hero_knight_3_default,
	"./art/story/goblinstorm-hero-ranger-1-800.webp": goblinstorm_hero_ranger_1_800_default,
	"./art/story/goblinstorm-hero-ranger-1.webp": goblinstorm_hero_ranger_1_default,
	"./art/story/goblinstorm-hero-ranger-2-800.webp": goblinstorm_hero_ranger_2_800_default,
	"./art/story/goblinstorm-hero-ranger-2.webp": goblinstorm_hero_ranger_2_default,
	"./art/story/goblinstorm-hero-ranger-3-800.webp": goblinstorm_hero_ranger_3_800_default,
	"./art/story/goblinstorm-hero-ranger-3.webp": goblinstorm_hero_ranger_3_default,
	"./art/story/goblinstorm-hero-rogue-1-800.webp": goblinstorm_hero_rogue_1_800_default,
	"./art/story/goblinstorm-hero-rogue-1.webp": goblinstorm_hero_rogue_1_default,
	"./art/story/goblinstorm-hero-rogue-2-800.webp": goblinstorm_hero_rogue_2_800_default,
	"./art/story/goblinstorm-hero-rogue-2.webp": goblinstorm_hero_rogue_2_default,
	"./art/story/goblinstorm-hero-rogue-3-800.webp": goblinstorm_hero_rogue_3_800_default,
	"./art/story/goblinstorm-hero-rogue-3.webp": goblinstorm_hero_rogue_3_default,
	"./art/story/goblinstorm-hero-witch-1-800.webp": goblinstorm_hero_witch_1_800_default,
	"./art/story/goblinstorm-hero-witch-1.webp": goblinstorm_hero_witch_1_default,
	"./art/story/goblinstorm-hero-witch-2-800.webp": goblinstorm_hero_witch_2_800_default,
	"./art/story/goblinstorm-hero-witch-2.webp": goblinstorm_hero_witch_2_default,
	"./art/story/goblinstorm-hero-witch-3-800.webp": goblinstorm_hero_witch_3_800_default,
	"./art/story/goblinstorm-hero-witch-3.webp": goblinstorm_hero_witch_3_default,
	"./art/story/goblinstorm-hero-wizard-1-800.webp": goblinstorm_hero_wizard_1_800_default,
	"./art/story/goblinstorm-hero-wizard-1.webp": goblinstorm_hero_wizard_1_default,
	"./art/story/goblinstorm-hero-wizard-2-800.webp": goblinstorm_hero_wizard_2_800_default,
	"./art/story/goblinstorm-hero-wizard-2.webp": goblinstorm_hero_wizard_2_default,
	"./art/story/goblinstorm-hero-wizard-3-800.webp": goblinstorm_hero_wizard_3_800_default,
	"./art/story/goblinstorm-hero-wizard-3.webp": goblinstorm_hero_wizard_3_default,
	"./art/story/goblinstorm-map-citadel-1-800.webp": goblinstorm_map_citadel_1_800_default,
	"./art/story/goblinstorm-map-citadel-1.webp": goblinstorm_map_citadel_1_default,
	"./art/story/goblinstorm-map-crystal-1-800.webp": goblinstorm_map_crystal_1_800_default,
	"./art/story/goblinstorm-map-crystal-1.webp": goblinstorm_map_crystal_1_default,
	"./art/story/goblinstorm-map-forest-1-800.webp": goblinstorm_map_forest_1_800_default,
	"./art/story/goblinstorm-map-forest-1.webp": goblinstorm_map_forest_1_default,
	"./art/story/goblinstorm-map-graveyard-1-800.webp": goblinstorm_map_graveyard_1_800_default,
	"./art/story/goblinstorm-map-graveyard-1.webp": goblinstorm_map_graveyard_1_default,
	"./art/story/goblinstorm-map-lava-1-800.webp": goblinstorm_map_lava_1_800_default,
	"./art/story/goblinstorm-map-lava-1.webp": goblinstorm_map_lava_1_default,
	"./art/story/goblinstorm-map-peaks-1-800.webp": goblinstorm_map_peaks_1_800_default,
	"./art/story/goblinstorm-map-peaks-1.webp": goblinstorm_map_peaks_1_default,
	"./art/story/goblinstorm-map-sky-1-800.webp": goblinstorm_map_sky_1_800_default,
	"./art/story/goblinstorm-map-sky-1.webp": goblinstorm_map_sky_1_default,
	"./art/story/goblinstorm-map-sunken-1-800.webp": goblinstorm_map_sunken_1_800_default,
	"./art/story/goblinstorm-map-sunken-1.webp": goblinstorm_map_sunken_1_default,
	"./art/story/goblinstorm-map-swamp-1-800.webp": goblinstorm_map_swamp_1_800_default,
	"./art/story/goblinstorm-map-swamp-1.webp": goblinstorm_map_swamp_1_default,
	"./art/story/goblinstorm-opening-1-800.webp": goblinstorm_opening_1_800_default,
	"./art/story/goblinstorm-opening-1.webp": goblinstorm_opening_1_default,
	"./art/story/goblinstorm-opening-2-800.webp": goblinstorm_opening_2_800_default,
	"./art/story/goblinstorm-opening-2.webp": goblinstorm_opening_2_default,
	"./art/story/goblinstorm-opening-3-800.webp": goblinstorm_opening_3_800_default,
	"./art/story/goblinstorm-opening-3.webp": goblinstorm_opening_3_default,
	"./art/story/goblinstorm-opening-4-800.webp": goblinstorm_opening_4_800_default,
	"./art/story/goblinstorm-opening-4.webp": goblinstorm_opening_4_default
});
function art(id, n) {
	const wide = FILES[`./art/story/${id}-${n}.webp`];
	return wide ? {
		wide,
		small: FILES[`./art/story/${id}-${n}-800.webp`] ?? wide
	} : void 0;
}
function story(id, title, pages) {
	return {
		id,
		title,
		pages: pages.map((p, i) => ({
			title: p.title,
			text: p.text,
			art: art(id, i + 1),
			standIn: {
				emoji: p.emoji,
				sky: p.sky
			}
		}))
	};
}
var OPENING = story("goblinstorm-opening", "The Goblin Storm", [
	{
		title: "A green storm",
		emoji: "🌩️",
		sky: ["#0c140c", "#3a6a2a"],
		text: "One quiet afternoon, a strange green storm rolled over Castle Fields. The clouds giggled. Clouds are not supposed to giggle."
	},
	{
		title: "Goblins!",
		emoji: "👺",
		sky: ["#0c1a10", "#2e5a2a"],
		text: "Then it started to rain goblins. Hundreds of them, with bats and slimes and a very big troll, all running for the castle."
	},
	{
		title: "The bell rings",
		emoji: "🔔",
		sky: ["#1a1410", "#6a4a2a"],
		text: "Up in the tower, the castle bell rang out. Ding! Ding! Ding! It only rings for one thing: heroes, come quickly!"
	},
	{
		title: "How long can you last?",
		emoji: "⚔️",
		sky: ["#14100c", "#5a2a1a"],
		text: "Pick up gems to grow stronger. Choose your powers. The Goblin King is coming at the end. How long can you last?"
	}
]);
var HERO_WORDS = {
	knight: [
		{
			title: "The last guard",
			emoji: "🛡️",
			sky: ["#141c2a", "#4a5a7a"],
			text: "When the goblins came, every guard ran away except one. The Knight just stood at the gate, folded their arms, and said, \"No.\""
		},
		{
			title: "Grandma's blades",
			emoji: "🗡️",
			sky: ["#1a1a24", "#6a6a8a"],
			text: "The Knight's grandmother guarded the castle first. On the Knight's first day, Grandma handed over two shining blades and one piece of advice: \"Never run.\""
		},
		{
			title: "Spinning blades",
			emoji: "⚔️",
			sky: ["#101826", "#3a5a8a"],
			text: "Now the blades spin around the Knight like a shining shield. Slow, yes, but very, very hard to knock over."
		}
	],
	ranger: [
		{
			title: "From the Dark Forest",
			emoji: "🌲",
			sky: ["#081408", "#2a4a2a"],
			text: "The Ranger grew up deep in the Dark Forest, where the trees are so tall that the sun only visits on Tuesdays."
		},
		{
			title: "Forest friends",
			emoji: "🦅",
			sky: ["#0c1a0c", "#3a5a3a"],
			text: "The forest looks after its own. Leaves whirl, hawks dive and wasps sting whenever the Ranger is in trouble."
		},
		{
			title: "Arrows ready",
			emoji: "🏹",
			sky: ["#101a0c", "#4a6a3a"],
			text: "Quick on their feet with a sharp eye, the Ranger can pull gems from far away. Goblins never see the arrows coming."
		}
	],
	wizard: [
		{
			title: "Oops",
			emoji: "🔥",
			sky: ["#1a0c08", "#6a2a1a"],
			text: "At wizard school, the Wizard once sneezed during a fire spell and set the whole library alight. Everyone still talks about it."
		},
		{
			title: "Practice, practice",
			emoji: "📚",
			sky: ["#140c20", "#4a2a6a"],
			text: "So the Wizard practised every single day, until every fireball went exactly where it was pointed. Well, nearly every one."
		},
		{
			title: "Bigger spells",
			emoji: "✨",
			sky: ["#100820", "#5a3a8a"],
			text: "Now the Wizard's spells are bigger than anyone else's. Goblins have learned to keep away from the purple hat."
		}
	],
	barbarian: [
		{
			title: "From the Frozen Peaks",
			emoji: "🏔️",
			sky: ["#102030", "#5a7a9a"],
			text: "The Barbarian comes from the Frozen Peaks, where people wrestle bears for fun and have snowball fights in blizzards."
		},
		{
			title: "Cross",
			emoji: "😠",
			sky: ["#200c0c", "#7a2a1a"],
			text: "He is very friendly, until somebody makes him cross. And the crosser he gets, the harder he hits."
		},
		{
			title: "Very cross",
			emoji: "🪓",
			sky: ["#1a0c08", "#6a3a1a"],
			text: "Goblins stole his lunch on the way here. He is now extremely cross. The goblins have made a big mistake."
		}
	],
	cleric: [
		{
			title: "The chapel",
			emoji: "⛪",
			sky: ["#14141c", "#5a5a6a"],
			text: "The Cleric looks after the little chapel by the old graveyard, polishing the bell and keeping the candles lit."
		},
		{
			title: "A helping hand",
			emoji: "💛",
			sky: ["#1a1810", "#7a6a3a"],
			text: "Anyone hurt finds their way to the chapel door, and the Cleric always helps. A scraped knee, a sore paw, a broken wing."
		},
		{
			title: "A ring of light",
			emoji: "😇",
			sky: ["#1c1a10", "#8a7a3a"],
			text: "Now a ring of holy light goes with the Cleric into battle. It hurts goblins and slowly heals the Cleric as they go."
		}
	],
	rogue: [
		{
			title: "Just a joke",
			emoji: "👑",
			sky: ["#081418", "#2a4a5a"],
			text: "For a joke, the Rogue once sneaked into the goblin camp and swapped the Goblin King's crown for a saucepan."
		},
		{
			title: "Very angry goblins",
			emoji: "👺",
			sky: ["#0c1a14", "#2a5a4a"],
			text: "The Goblin King did not think it was funny. Now every goblin in the land wants that crown back."
		},
		{
			title: "Too fast to catch",
			emoji: "⚡",
			sky: ["#081418", "#1a5a6a"],
			text: "Lucky for the Rogue, nobody is faster. Shadows strike, goblins tumble, and the Rogue is already gone."
		}
	],
	witch: [
		{
			title: "Up on the peaks",
			emoji: "🦉",
			sky: ["#101a2a", "#6a8aaa"],
			text: "High on the coldest mountain lives the Frost Witch, with a family of fluffy snow owls who sit on her hat."
		},
		{
			title: "A cold welcome",
			emoji: "❄️",
			sky: ["#0c1a2a", "#4a7a9a"],
			text: "She is kind, but very chilly. Anything that comes close to her starts to shiver and slow right down."
		},
		{
			title: "Frost rings",
			emoji: "🔮",
			sky: ["#081828", "#3a6a9a"],
			text: "Rings of frost ripple out from her crystal wand. The owls think it is the best game ever."
		}
	],
	dragonkid: [
		{
			title: "A dragon. Really.",
			emoji: "🐲",
			sky: ["#200c08", "#7a2a1a"],
			text: "Everyone says the Dragon Kid is just a kid in a dragon suit. The Dragon Kid says that is exactly what a dragon would want you to think."
		},
		{
			title: "Not a monster",
			emoji: "💪",
			sky: ["#1a0c08", "#6a3a1a"],
			text: "The stories always make dragons the baddies. The Dragon Kid wants to be the first dragon who is a hero instead."
		},
		{
			title: "Hot breath",
			emoji: "🔥",
			sky: ["#200a08", "#8a3a1a"],
			text: "Tough scales, tiny wings, and fireballs that really work. The goblins are not laughing at the suit any more."
		}
	]
};
var HERO_NAME = Object.fromEntries(HEROES.map((h) => [h.id, h.name]));
var heroStoryId = (id) => `goblinstorm-hero-${id}`;
var heroStory = (id) => story(heroStoryId(id), `The ${HERO_NAME[id]}`, HERO_WORDS[id]);
/** A page the first time each later map is played (Castle Fields is the opening). Index = map index. */
var MAP_WORDS = {
	forest: {
		title: "Into the Dark Forest",
		emoji: "🍄",
		sky: ["#081008", "#2a3a1a"],
		text: "The storm has blown into the Dark Forest. The mushrooms are angry, the wolves are hungry, and somewhere a Forest Ogre is stomping about."
	},
	graveyard: {
		title: "The Haunted Graveyard",
		emoji: "👻",
		sky: ["#0c0c14", "#3a3a5a"],
		text: "Mist creeps between the old stones. Skeletons rattle, ghosts go \"Wooo,\" and the Lich is waving its glowing staff."
	},
	peaks: {
		title: "The Frozen Peaks",
		emoji: "🏔️",
		sky: ["#102030", "#7a9aba"],
		text: "Up where the snow never melts, yetis are throwing snowballs the size of sheep. High above, an Ice Dragon spreads its wings."
	},
	lava: {
		title: "The Lava Mines",
		emoji: "🌋",
		sky: ["#1a0804", "#8a2a0a"],
		text: "Deep under the mountain, the rocks glow red hot. The last of the storm is here, and so is the biggest boss of all: the Fire Dragon."
	},
	sunken: {
		title: "The Sunken Kingdom",
		emoji: "🌊",
		sky: ["#04141c", "#1f6a7a"],
		text: "Under the waves lies a kingdom of coral castles. Sea raiders guard it, jellyfish glow in the dark, and somewhere deep below, the Kraken is tapping all eight feet."
	},
	sky: {
		title: "The Sky Citadel",
		emoji: "⛈️",
		sky: ["#141a2a", "#6f86ad"],
		text: "A castle floats on the clouds, and the floor fizzes with lightning. When a ring starts to glow under your feet, move! The Storm Giant is waiting above."
	},
	crystal: {
		title: "The Crystal Caverns",
		emoji: "💎",
		sky: ["#100a1c", "#4a3d78"],
		text: "Everything in this cave sparkles, even the monsters. Break a big one and it shatters into little ones. The Crystal Wyrm is coiled in the deepest cave."
	},
	swamp: {
		title: "The Shadow Swamp",
		emoji: "🌫️",
		sky: ["#060c06", "#2c3a2a"],
		text: "The fog here is so thick you can barely see your own boots. Wisps giggle in the dark, and three pairs of glowing eyes watch from the water."
	},
	citadel: {
		title: "The Storm King’s Citadel",
		emoji: "🌪️",
		sky: ["#0c0a1c", "#3a3a5a"],
		text: "At last: the castle at the heart of the storm. The Goblin Storm was never just a storm. It was the Storm King, and he is very, very grumpy."
	}
};
var mapStoryId = (i) => `goblinstorm-map-${MAPS[i].id}`;
function mapStory(i) {
	const w = MAP_WORDS[MAPS[i]?.id];
	return w ? story(mapStoryId(i), w.title, [w]) : null;
}
/** A page the first time each boss is beaten. */
var BOSS_WORDS = {
	castle: {
		title: "The Goblin King runs!",
		emoji: "👑",
		sky: ["#14100c", "#6a5a1a"],
		text: "The Goblin King drops his club, grabs his saucepan crown, and runs off with his tail between his legs. The storm blows on towards the forest."
	},
	forest: {
		title: "The Ogre gives up",
		emoji: "🌲",
		sky: ["#081008", "#3a5a2a"],
		text: "The Forest Ogre sits down with a bump and starts to cry. Then it stomps off home to its mum. The storm drifts on to the graveyard."
	},
	graveyard: {
		title: "The Lich fades",
		emoji: "🕯️",
		sky: ["#0c0c14", "#5a5a7a"],
		text: "With a long, sulky \"Wooooo,\" the Lich fades into the mist. The candles flicker back on. The storm creeps up into the mountains."
	},
	peaks: {
		title: "The Ice Dragon flies away",
		emoji: "🐉",
		sky: ["#102030", "#8aaaca"],
		text: "The Ice Dragon shakes the snow off its wings and flies far away to sulk on a glacier. The storm sinks down into the mines."
	},
	lava: {
		title: "The Fire Dragon is beaten!",
		emoji: "🌈",
		sky: ["#1a1408", "#8a6a2a"],
		text: "The Fire Dragon dives into the lava and is gone. The green storm fizzles into a rainbow, and the castle bell rings for you! But far up in the clouds, something still rumbles…"
	},
	sunken: {
		title: "The Kraken lets go",
		emoji: "🐙",
		sky: ["#04141c", "#2a8a9a"],
		text: "The Kraken lets go of the sunken ship, blows a huffy cloud of bubbles, and swims off into the deep. The fish cheer. The storm rises up into the sky."
	},
	sky: {
		title: "The Giant sits down",
		emoji: "☁️",
		sky: ["#1a2a4a", "#8ab0e0"],
		text: "With a bump on his head and his club snapped in two, the Storm Giant sits down on a cloud for a little sulk. Blue sky peeks through. The storm sinks into the caves."
	},
	crystal: {
		title: "The Wyrm sleeps",
		emoji: "😴",
		sky: ["#100a1c", "#6a4ab0"],
		text: "The Crystal Wyrm curls up in a glittering heap and starts to snore. Every snore makes the crystals ring like bells. The storm creeps off into the swamp."
	},
	swamp: {
		title: "The fog lifts",
		emoji: "🐸",
		sky: ["#0c1a0c", "#6a8a3a"],
		text: "The Shadow Hydra slides under the water with three sulky splashes. The sun comes out, the fog melts away, and the frogs sing. Only one castle is left."
	},
	citadel: {
		title: "The Storm King is beaten!",
		emoji: "🌈",
		sky: ["#1a1408", "#c89a3a"],
		text: "The Storm King bursts into the biggest rainbow anyone has ever seen. The goblins throw their hats in the air. For the first time in forever, the sky is clear. Storm Breaker!"
	}
};
var bossStoryId = (i) => `goblinstorm-boss-${MAPS[i].id}`;
function bossStory(i) {
	const w = BOSS_WORDS[MAPS[i]?.id];
	return w ? story(bossStoryId(i), w.title, [w]) : null;
}
/** The Storm Gate opening (the whole shop bought and the Fire Dragon beaten): shown when the Storm Lands open. */
var STORM_GATE = story("goblinstorm-gate", "The Storm Gate", [{
	title: "The Storm Gate opens",
	emoji: "🌀",
	sky: ["#0c0a1c", "#4a3a8a"],
	text: "Up in the clouds, a great stone gate creaks open. Behind it the storm is still swirling, over five strange lands nobody has ever seen. The bell rings again. Heroes, come quickly!"
}]);
[
	...HEROES.map((h) => heroStory(h.id)),
	...MAPS.map((_, i) => mapStory(i)).filter((s) => !!s),
	...MAPS.map((_, i) => bossStory(i)).filter((s) => !!s)
];
/** The Stories shelf: what this pupil has reached so far. */
function goblinShelf(heroOpen, mapOpen, bosses) {
	const out = [{
		story: OPENING,
		open: true
	}];
	for (const h of HEROES) out.push({
		story: heroStory(h.id),
		open: heroOpen(h.id),
		hint: h.secret ? "A secret hero" : `Unlock the ${h.name}`
	});
	MAPS.forEach((m, i) => {
		const s = mapStory(i);
		if (s) out.push({
			story: s,
			open: mapOpen(i),
			hint: `Open ${m.name}`
		});
	});
	MAPS.forEach((m, i) => {
		const s = bossStory(i);
		if (s) out.push({
			story: s,
			open: bosses.includes(i),
			hint: `Beat the ${m.monsters[4].name}`
		});
	});
	return out;
}
//#endregion
//#region src/games/goblinstorm/nextStep.ts
/**
* The map screen's next-step line (docs/GOBLINSTORM-PLAN.md, Design point 7): one thing to try next, worked out from
* the save alone, with where "Show me" points. Pure, so it can be tested and never guesses.
*/
function nextStep(save, stormLands = true) {
	if (save.runs === 0) return {
		text: "Play Castle Fields for your first storm.",
		show: {
			kind: "map",
			map: 0
		}
	};
	const cheapest = allBought(save.shop) ? Math.min(...LEGENDARY_IDS.map((id) => nextLegendCost(save.shop, id) ?? Infinity)) : Math.min(...SHOP_IDS.map((id) => nextCost(save.shop, id) ?? Infinity));
	if (save.gold >= cheapest) return {
		text: "You have enough gold for an upgrade in the Shop.",
		show: { kind: "shop" }
	};
	if (save.codex.length === 0 && save.runs >= 2) return {
		text: "Evolve a weapon: get it to level 5, then pick its partner. The Codex shows the pairs.",
		show: { kind: "codex" }
	};
	const mapCount = stormLands ? MAPS.length : 5;
	const next = MAPS.slice(0, mapCount).findIndex((_, i) => !save.bosses.includes(i));
	if (next === 5 && !stormGateOpen(save)) return {
		text: "Buy everything in the Shop to open the Storm Lands.",
		show: { kind: "shop" }
	};
	if (next >= 0) {
		const boss = MAPS[next].monsters[4].name;
		const opens = next + 1 < mapCount ? MAPS[next + 1] : void 0;
		return {
			text: opens ? `Beat the ${boss} to open ${opens.name}.` : `Beat the ${boss} to beat every boss!`,
			show: {
				kind: "map",
				map: next
			}
		};
	}
	return {
		text: "Every boss beaten! Try to beat them with another hero.",
		show: { kind: "hero" }
	};
}
//#endregion
//#region src/games/goblinstorm/quality.ts
var KEY = "goblinstorm-effects";
function readQuality() {
	try {
		return localStorage.getItem(KEY) === "low" ? "low" : "high";
	} catch {
		return "high";
	}
}
function saveQuality(q) {
	try {
		localStorage.setItem(KEY, q);
	} catch {}
}
/** Seen the map screen's first-time tips on this device. */
var TIPS_KEY = "goblinstorm-tips-seen";
function tipsSeen() {
	try {
		return localStorage.getItem(TIPS_KEY) === "1";
	} catch {
		return false;
	}
}
function setTipsSeen() {
	try {
		localStorage.setItem(TIPS_KEY, "1");
	} catch {}
}
//#endregion
//#region src/games/goblinstorm/GoblinStormGame.tsx
/**
* Goblin Storm's screens (docs/GOBLINSTORM-PLAN.md): pick a hero, pick a map, the run, and the end of the run.
* Between runs: the gold shop and the Weapon Codex (BetweenRuns.tsx). All of it sits in one full-window layer over the hub. The game only talks to the backend it is given: the stand-in
* in the preview, the school's server live.
*
* What's open comes from the pupil's save (`backend.me()`): Knight and Ranger and Castle Fields at first, each other
* hero by its own deed and each map by beating the boss before it. The server checks both again when a run starts.
*/
/** Speed and health as 1–5 dots, for the hero cards. */
var dots = (v, lo, hi) => Math.max(1, Math.min(5, Math.round(1 + (v - lo) / (hi - lo) * 4)));
function Dots({ n, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "gs-dots",
		"aria-label": `${label} ${n} of 5`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "gs-dots__label",
			children: label
		}), [
			1,
			2,
			3,
			4,
			5
		].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: i <= n ? "on" : "" }, i))]
	});
}
/** What opens each map after the first: the boss of the map before it. */
var MAP_LOCK = {
	forest: "Beat the Goblin King to open",
	graveyard: "Beat the Forest Ogre to open",
	peaks: "Beat the Lich to open",
	lava: "Beat the Ice Dragon to open",
	sunken: "Buy the whole Shop and beat the Fire Dragon to open",
	sky: "Beat the Kraken to open",
	crystal: "Beat the Storm Giant to open",
	swamp: "Beat the Crystal Wyrm to open",
	citadel: "Beat the Shadow Hydra to open"
};
/**
* How many of today's runs are left, so "all done for today" is plain on every screen (James, 20 Nov 2026: pupils
* couldn't tell they'd run out). On an Unlimited day there's no count.
*/
function RunsToday({ left, unlimited, limit }) {
	if (unlimited) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "gs-runs gs-runs--unlimited",
		children: "♾️ Unlimited runs today!"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: `gs-runs${left === 0 ? " gs-runs--none" : ""}`,
		"aria-label": `Runs left today: ${left} of ${limit}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "⚔️ Runs left today:" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "gs-runs__pips",
				"aria-hidden": "true",
				children: Array.from({ length: limit }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: i < left ? "on" : "" }, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
				left,
				" of ",
				limit
			] })
		]
	});
}
/** The big "come back tomorrow" card, shown at the top of each screen once today's runs are used up. */
function DoneToday({ limit }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "gs-done",
		role: "status",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "gs-done__icon",
			"aria-hidden": "true",
			children: "🌙"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
			className: "gs-done__title",
			children: [
				"All ",
				limit,
				" runs done for today!"
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "gs-done__line",
			children: [
				"Come back tomorrow for ",
				5,
				" more. You can still look in the Shop and the Codex."
			]
		})] })]
	});
}
function GoblinStormGame({ backend, extra, onServer = false, unlimitedToday, stormLands = true }) {
	const [screen, setScreen] = (0, import_react.useState)("hero");
	/** Where Back goes from the Shop, the Codex and the Stories: the hero or the map screen they were opened from. */
	const [backTo, setBackTo] = (0, import_react.useState)("map");
	const openExtra = (to) => {
		setBackTo(screen === "hero" ? "hero" : "map");
		setScreen(to);
	};
	const mapCount = stormLands ? MAPS.length : 5;
	const [hero, setHero] = (0, import_react.useState)(HEROES[0]);
	const centuryDays = useCenturyDays();
	const [golden, setGolden] = (0, import_react.useState)(readGolden);
	const goldenOpen = centuryDays !== null && hasUnlock("goblin-golden-rung", centuryDays);
	setGoldenWorn(goldenWorn(centuryDays) && golden);
	const [mapIndex, setMapIndex] = (0, import_react.useState)(0);
	const [run, setRun] = (0, import_react.useState)(null);
	const [end, setEnd] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [save, setSave] = (0, import_react.useState)(null);
	const [saveError, setSaveError] = (0, import_react.useState)(false);
	/** The map this run opened, if it beat a boss for the first time. */
	const [newMap, setNewMap] = (0, import_react.useState)(null);
	/** The save as it was before the run that just ended: the end screen compares it with the new one for a round bonus. */
	const [saveBefore, setSaveBefore] = (0, import_react.useState)(null);
	/** This run is the guided first go (Castle Fields, until the server says it's been seen, or "Replay the guide"). */
	const [guided, setGuided] = (0, import_react.useState)(false);
	const [quality, setQuality] = (0, import_react.useState)(readQuality);
	/** What "Show me" is pointing at on the map screen. */
	const [shown, setShown] = (0, import_react.useState)(null);
	const [tip, setTip] = (0, import_react.useState)(null);
	const { soundOn } = useSound();
	const [unlimitedSwitch, setUnlimited] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		unlimitedToday?.().then(setUnlimited, () => void 0);
	}, [unlimitedToday]);
	const unlimited = unlimitedSwitch || save?.unlimited === true;
	/** Runs left today, or null before the save loads. */
	/** Today's runs: twice the normal on a Double Turns Day. */
	const limit = turnsToday(5, save?.double === true);
	const left = save ? Math.max(0, limit - save.today) : null;
	const heroNext = save ? (() => {
		const n = nextHeroRound(save);
		return {
			...n,
			behind: Math.min(...n.toWin.map((id) => save.heroWins[id] ?? 0))
		};
	})() : null;
	const outToday = left === 0 && !unlimited;
	const loadSave = (0, import_react.useCallback)(() => {
		setSaveError(false);
		backend.me().then(setSave, () => setSaveError(true));
	}, [backend]);
	(0, import_react.useEffect)(loadSave, [loadSave]);
	(0, import_react.useEffect)(() => {
		if (screen === "map" && save?.guideSeen && save.runs > 0 && tip === null && !tipsSeen()) setTip(0);
	}, [
		screen,
		save,
		tip
	]);
	(0, import_react.useEffect)(() => {
		if (tip !== null && tip < TIPS.length && soundOn) say(TIPS[tip]);
	}, [tip]);
	const closeTips = () => {
		setTip(TIPS.length);
		setTipsSeen();
		hush();
	};
	const windowRef = (0, import_react.useRef)(null);
	const stories = useStories();
	const opening = useStoryOnce(OPENING.id, screen === "hero" && !!save);
	const gate = useStoryOnce(STORM_GATE.id, screen === "map" && !!save && stormLands && stormGateOpen(save) && !opening.open);
	const [book, setBook] = (0, import_react.useState)(null);
	/** Shows `story` first if this pupil hasn't seen it, then does `then`. */
	const storyFirst = (story, then) => {
		if (story && stories.shouldShow(story.id)) setBook({
			story,
			then
		});
		else then?.();
	};
	const storyOpen = opening.open || gate.open || book !== null;
	useGameKeys(windowRef, screen !== "play" && !storyOpen);
	const play = async (i, replayGuide = false) => {
		setBusy(true);
		setError(null);
		setShown(null);
		try {
			const reply = await backend.start(hero.id, i);
			const guide = i === 0 && (replayGuide || save !== null && !save.guideSeen);
			setGuided(guide);
			if (guide && save && !save.guideSeen) {
				setSave((s) => s ? {
					...s,
					guideSeen: true
				} : s);
				backend.guideSeen().catch(() => void 0);
			}
			if (reply.runsLeft === null) setUnlimited(true);
			setSave((s) => s ? {
				...s,
				today: s.today + 1
			} : s);
			setMapIndex(i);
			setRun(reply);
			setScreen("play");
		} catch (e) {
			if (e instanceof GoblinStormError && e.code === "done-today") {
				setUnlimited(false);
				setSave((s) => s ? {
					...s,
					today: Math.max(s.today, limit),
					unlimited: false
				} : s);
				setScreen((now) => now === "end" ? "map" : now);
			} else setError(e instanceof GoblinStormError ? e.message : "Couldn't start a run. Try again.");
		} finally {
			setBusy(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "gs-window",
		ref: windowRef,
		children: [
			screen === "hero" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Menu, {
				title: "Pick your hero",
				extra,
				children: [
					outToday && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DoneToday, { limit }),
					left !== null && !outToday && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RunsToday, {
						left,
						unlimited,
						limit
					}),
					save && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "gs-menu__sub gs-progress",
						children: [
							"🦸 Heroes ",
							HEROES.filter((h) => heroOpen(save, h.id)).length,
							"/",
							HEROES.length,
							" · 👑 Bosses beaten ",
							save.bosses.filter((b) => b < mapCount).length,
							"/",
							mapCount
						]
					}),
					save && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExtrasRow, {
						save,
						shown,
						open: openExtra,
						top: true
					}),
					save && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroRoundStrip, { save }),
					!save && !saveError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "gs-menu__sub",
						role: "status",
						children: "Loading your save…"
					}),
					saveError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "gs-menu__error",
						role: "alert",
						children: ["Your save couldn't be loaded. ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "gs-btn gs-btn--ghost",
							onClick: loadSave,
							children: "Try again"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "gs-menu__sub gs-golden",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: goldenOpen && golden,
								disabled: !goldenOpen,
								onChange: (e) => {
									setGolden(e.target.checked);
									saveGolden(e.target.checked);
								}
							}), " ✨ Wear the Golden Rung look"] }),
							" ",
							!goldenOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CenturyLock, { unlock: "goblin-golden-rung" })
						]
					}),
					save && heroNext && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WinsBoard, {
						title: "👑 Boss wins",
						rows: HEROES.map((h) => {
							const open = heroOpen(save, h.id);
							const inRound = save.heroRound.includes(h.id);
							return {
								key: h.id,
								open,
								icon: h.secret && !open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "gs-wins__secret",
									children: "❔"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
									path: `portraits/${h.id}`,
									small: true,
									fallback: HERO_ICON[h.id],
									className: "gs-pic--portrait"
								}),
								name: h.secret && !open ? "Secret hero" : h.name,
								wins: save.heroWins[h.id] ?? 0,
								done: open && inRound ? `✅ Done for hero round ${heroNext.round}` : null,
								need: open && !inRound && (save.heroWins[h.id] ?? 0) === heroNext.behind ? `🔁 Win with me for +${heroNext.gold} bonus gold` : null,
								onPick: () => {
									setHero(h);
									storyFirst(heroStory(h.id), () => setScreen("map"));
								}
							};
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "gs-grid",
						children: HEROES.map((h, i) => {
							const open = save ? heroOpen(save, h.id) : false;
							const secret = h.secret && !open;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: !open,
								"data-key": i < 9 ? String(i + 1) : void 0,
								className: `gs-pick${open ? "" : " gs-pick--locked"}${hero.id === h.id && open ? " gs-pick--chosen" : ""}`,
								onClick: () => {
									setHero(h);
									storyFirst(heroStory(h.id), () => setScreen("map"));
								},
								children: [
									i < 9 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: String(i + 1) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "gs-pick__icon",
										"aria-hidden": "true",
										children: secret ? "❔" : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
											path: `portraits/${h.id}`,
											small: true,
											fallback: HERO_ICON[h.id],
											className: "gs-pic--portrait"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "gs-pick__name",
										children: secret ? "Secret hero" : h.name
									}),
									!secret && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "gs-pick__blurb",
										children: h.blurb
									}),
									!secret && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "gs-pick__stats",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dots, {
												n: dots(h.speed, 3, 4.6),
												label: "Speed"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dots, {
												n: dots(h.health, 75, 140),
												label: "Health"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "gs-pick__weapon",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
														path: powerPic(h.id, h.weapon),
														small: true,
														fallback: WEAPON_ICON[h.weapon],
														className: "gs-pic--inline"
													}),
													" ",
													powerWords(h.id, h.weapon).name
												]
											})
										]
									}),
									!open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "gs-pick__lock",
										children: ["🔒 ", UNLOCK_WORDS[h.unlock]]
									})
								]
							}, h.id);
						})
					})
				]
			}),
			screen === "map" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Menu, {
				title: "Pick a map",
				back: () => setScreen("hero"),
				extra,
				children: [
					outToday && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DoneToday, { limit }),
					left !== null && !outToday && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RunsToday, {
						left,
						unlimited,
						limit
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "gs-menu__sub",
						children: [
							"Playing as ",
							HERO_ICON[hero.id],
							" ",
							hero.name,
							". Survive 3 minutes. A mini-boss comes at 1:30 and the boss at 2:30: beat the boss to win!"
						]
					}),
					save && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoundStrip, {
						save,
						group: "kingdom"
					}),
					save && mapCount > 5 && mapOpen(save, 5, stormLands) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoundStrip, {
						save,
						group: "storm"
					}),
					save && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WinsBoard, {
						title: "👑 Boss wins",
						disabled: busy || outToday,
						rows: MAPS.slice(0, mapCount).map((m, i) => {
							const open = mapOpen(save, i, stormLands);
							const wins = save.beats[i] ?? (save.bosses.includes(i) ? 1 : 0);
							const next = nextRound(save.beats, groupOf(i));
							return {
								key: m.id,
								open,
								wins,
								icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "gs-wins__emoji",
									children: MAP_ICON[m.id]
								}),
								name: m.name,
								done: open && wins >= next.round ? `✅ Done for round ${next.round}` : null,
								need: open && next.toBeat.includes(i) ? `🔁 ${wins ? "Beat me again" : "Beat my boss"} for +${next.gold} bonus gold` : null,
								onPick: () => storyFirst(mapStory(i), () => void play(i))
							};
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "gs-grid gs-grid--maps",
						children: MAPS.slice(0, mapCount).map((m, i) => {
							const open = save ? mapOpen(save, i, stormLands) : i === 0;
							const beaten = save?.bosses.includes(i);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: !open || busy || outToday,
								"data-key": i < 9 ? String(i + 1) : void 0,
								className: `gs-pick gs-pick--map gs-pick--${m.id}${open ? "" : " gs-pick--locked"}${shown?.kind === "map" && shown.map === i ? " gs-show" : ""}`,
								onClick: () => storyFirst(mapStory(i), () => void play(i)),
								children: [
									i < 9 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: String(i + 1) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "gs-pick__icon",
										"aria-hidden": "true",
										children: MAP_ICON[m.id]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "gs-pick__name",
										children: m.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "gs-pick__blurb",
										children: m.monsters.slice(0, 3).map((x) => x.name).join(", ")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "gs-pick__blurb",
										children: [
											"Boss: ",
											m.monsters[4].name,
											beaten ? " 👑 beaten" : ""
										]
									}),
									!open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "gs-pick__lock",
										children: ["🔒 ", MAP_LOCK[m.id]]
									}),
									open && outToday && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "gs-pick__lock",
										children: "🌙 Come back tomorrow"
									})
								]
							}, m.id);
						})
					}),
					save && tip !== null && tip < TIPS.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FirstTimeTip, {
						prefix: "gs",
						who: "Bella",
						face: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "gs-coach__face",
							"aria-hidden": "true",
							children: "🧚"
						}),
						say: TIPS[tip],
						n: tip,
						of: TIPS.length,
						inline: true,
						nextLabel: "Next",
						lastLabel: "Got it",
						closeLabel: "Close the tips",
						onNext: () => setTip(tip + 1),
						onClose: closeTips
					}),
					save && !outToday && (() => {
						const next = nextStep(save, stormLands);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "gs-next",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["👉 ", next.text] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "gs-btn gs-btn--glass gs-btn--small",
								onClick: () => {
									if (next.show.kind === "hero") setScreen("hero");
									else setShown(next.show);
								},
								children: "Show me"
							})]
						});
					})(),
					save && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExtrasRow, {
						save,
						shown,
						open: openExtra
					}),
					save && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "gs-row gs-between gs-settings",
						children: [save.guideSeen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "gs-btn gs-btn--ghost gs-btn--small",
							disabled: busy || outToday,
							onClick: () => void play(0, true),
							children: "🧚 Replay the guide"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "gs-quality",
							role: "group",
							"aria-label": "Effects",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Effects:" }), ["high", "low"].map((q) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-pressed": quality === q,
								className: `gs-btn gs-btn--small${quality === q ? "" : " gs-btn--ghost"}`,
								onClick: () => {
									setQuality(q);
									saveQuality(q);
								},
								children: q === "high" ? "High" : "Low"
							}, q))]
						})]
					}),
					busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "gs-menu__sub",
						role: "status",
						children: "Getting ready…"
					}),
					error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "gs-menu__error",
						role: "alert",
						children: error
					})
				]
			}),
			screen === "shop" && save && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, {
				title: "Gold shop",
				back: () => setScreen(backTo),
				extra,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShopScreen, {
					backend,
					save,
					onSave: setSave
				})
			}),
			screen === "codex" && save && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, {
				title: "Weapon Codex",
				back: () => setScreen(backTo),
				extra,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CodexScreen, {
					found: save,
					hero,
					heroes: HEROES.filter((h) => heroOpen(save, h.id)),
					onHero: setHero
				})
			}),
			screen === "stories" && save && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, {
				title: "Stories",
				back: () => setScreen(backTo),
				extra,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryShelf, {
					stories: goblinShelf((id) => heroOpen(save, id), (i) => mapOpen(save, i), save.bosses),
					book: { className: "gs-storybook" }
				})
			}),
			screen === "play" && run && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayScreen, {
				backend,
				start: run,
				hero,
				map: MAPS[mapIndex],
				guided,
				quality,
				save,
				onEnd: (e) => {
					const opened = e.reply?.valid && e.reply.summary.bossBeaten && !save?.bosses.includes(mapIndex) && mapIndex + 1 < mapCount;
					setNewMap(opened ? mapIndex + 1 : null);
					if (e.reply?.valid && e.reply.summary.bossBeaten) storyFirst(bossStory(mapIndex));
					setEnd(e);
					setSaveBefore(save);
					setScreen("end");
					loadSave();
				}
			}, run.seed),
			screen === "end" && end && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EndScreen, {
				end,
				onAgain: () => void play(mapIndex),
				onMenu: () => setScreen("hero"),
				onShop: () => {
					setBackTo("map");
					setScreen("shop");
				},
				busy,
				error,
				newMap,
				left: unlimited || left === null ? null : left,
				limit,
				roundBonus: bonusBetween(saveBefore, save)
			}),
			opening.open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryBook, {
				story: OPENING,
				onClose: opening.close,
				endLabel: "Let's go!",
				className: "gs-storybook"
			}),
			gate.open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryBook, {
				story: STORM_GATE,
				onClose: gate.close,
				endLabel: "Into the storm!",
				className: "gs-storybook"
			}),
			book && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryBook, {
				story: book.story,
				endLabel: book.then ? "Let's go!" : "The end",
				className: "gs-storybook",
				onClose: () => {
					const then = book.then;
					setBook(null);
					then?.();
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
				games: ["goblinstorm"],
				watch: end?.reply ?? null,
				off: !onServer
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
				games: ["goblinstorm"],
				watch: end?.reply ?? null,
				off: !onServer
			})
		]
	});
}
/**
* Round bonus progress for one group of maps (shared/goblinstorm/rounds.ts): which round is next, its gold, and the
* bosses still to beat for it. It nudges pupils to play every map, not only their favourite.
*/
function RoundStrip({ save, group }) {
	const next = nextRound(save.beats, group);
	const maps = ROUND_GROUPS[group].maps;
	const names = next.toBeat.map((i) => MAPS[i].name);
	const left = names.length <= 3 ? names.join(", ").replace(/, (?=[^,]*$)/, " and ") : `${names.length} maps`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "gs-round",
		role: "status",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "gs-round__title",
				children: [
					"🔁 ",
					ROUND_GROUPS[group].name,
					" round ",
					next.round,
					": +",
					next.gold,
					" gold"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "gs-round__dots",
				"aria-hidden": "true",
				children: maps.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
					className: next.toBeat.includes(i) ? "" : "on",
					title: MAPS[i].name
				}, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "gs-round__line",
				children: [
					"Beat every boss ",
					next.round === 1 ? "once" : "again",
					". ",
					next.done,
					"/",
					maps.length,
					" done, still to beat: ",
					left,
					"."
				]
			})
		]
	});
}
/** Boxes shown per row on the wins boards (James, 28 Nov 2026: "cap at 10"); the number beside shows the real count. */
var WINS_BOXES = 10;
/**
* Boss wins as a bar of boxes, one row per hero or map (James, 28 Nov 2026), so it's easy to see down the list which
* ones are played least. Under each row, a gold line asks for another win (bonus gold) or a green line says it's done
* for this round. Tap a row to play it, as with the cards.
*/
function WinsBoard({ title, rows, disabled = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "gs-wins",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "gs-wins__head",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: title }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "tap to play" })]
			}),
			rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: `gs-wins__row${r.open ? "" : " gs-wins__row--locked"}`,
				disabled: !r.open || disabled,
				onClick: r.onPick,
				"aria-label": `${r.name}: ${r.wins} boss ${r.wins === 1 ? "win" : "wins"}${r.need ? `. ${r.need.replace("🔁 ", "")}` : ""}${r.done ? `. ${r.done.replace("✅ ", "")}` : ""}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "gs-wins__icon",
						"aria-hidden": "true",
						children: r.icon
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "gs-wins__name",
						children: r.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "gs-wins__bar",
						"aria-hidden": "true",
						children: Array.from({ length: WINS_BOXES }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: i < r.wins ? "on" : "" }, i))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "gs-wins__n",
						children: r.open ? r.wins : "🔒"
					}),
					r.need && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "gs-wins__need",
						children: r.need
					}),
					r.done && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "gs-wins__need gs-wins__need--done",
						children: r.done
					})
				]
			}, r.key)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "gs-wins__key",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: "on" }), "= 1 boss win"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "✅ done for this round" })]
			})
		]
	});
}
/** Hero round progress (shared/goblinstorm/rounds.ts): a boss win with every open hero pays the next hero round. */
function HeroRoundStrip({ save }) {
	const next = nextHeroRound(save);
	const names = next.toWin.map((id) => HEROES.find((h) => h.id === id)?.name ?? id);
	const left = names.length <= 3 ? names.join(", ").replace(/, (?=[^,]*$)/, " and ") : `${names.length} heroes`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "gs-round",
		role: "status",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "gs-round__title",
				children: [
					"🦸 Hero round ",
					next.round,
					": +",
					next.gold,
					" gold"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "gs-round__dots",
				"aria-hidden": "true",
				children: openOrder(save).map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: next.toWin.includes(id) ? "" : "on" }, id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "gs-round__line",
				children: [
					"Beat a boss with every hero you have. ",
					next.done,
					"/",
					next.of,
					" done, still to win with: ",
					left,
					"."
				]
			})
		]
	});
}
var openOrder = (save) => HEROES.filter((h) => heroOpen(save, h.id)).map((h) => h.id);
/** Gold, then the Shop, the Codex and the Stories: on the hero screen and the map screen. */
function ExtrasRow({ save, shown, open, top = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `gs-row gs-between${top ? " gs-between--top" : ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoldLine, { save }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: `gs-btn gs-btn--ghost${shown?.kind === "shop" ? " gs-show" : ""}`,
				onClick: () => open("shop"),
				children: "🛒 Shop"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: `gs-btn gs-btn--ghost${shown?.kind === "codex" ? " gs-show" : ""}`,
				onClick: () => open("codex"),
				children: [
					"📖 Codex ",
					codexOf(save),
					"/",
					CODEX_SIZE
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "gs-btn gs-btn--ghost",
				onClick: () => open("stories"),
				children: "📜 Stories"
			})
		]
	});
}
function Menu({ title, back, extra, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "gs-menu",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "gs-menu__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "gs-menu__brand",
					children: [back && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "gs-btn gs-btn--glass",
						"data-key": "esc",
						onClick: back,
						children: "← Back"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "gs-title",
						children: "Goblin Storm"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "gs-menu__title",
				children: title
			}),
			children,
			extra
		]
	});
}
var OUTCOME_WORDS = {
	won: {
		title: "Victory!",
		icon: "🏆",
		line: "You beat the boss!"
	},
	survived: {
		title: "You survived!",
		icon: "🛡️",
		line: "Beat the boss next time to win the map."
	},
	lost: {
		title: "You fell!",
		icon: "💫",
		line: "Pick Armour or a Bubble Shield to take less damage."
	},
	quit: {
		title: "Run over",
		icon: "🚪",
		line: "You left the run."
	},
	running: {
		title: "Run over",
		icon: "🚪",
		line: ""
	}
};
function EndScreen({ end, onAgain, onMenu, onShop, busy, error, newMap, left, limit, roundBonus }) {
	const out = left === 0;
	const sum = end.reply?.summary;
	const words = OUTCOME_WORDS[sum?.outcome ?? "quit"];
	const time = sum ? `${Math.floor(sum.seconds / 60)}:${String(sum.seconds % 60).padStart(2, "0")}` : "–";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "gs-menu gs-end",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "gs-menu__top",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "gs-title",
				children: "Goblin Storm"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `gs-end__card gs-end__card--${sum?.outcome ?? "quit"}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "gs-end__icon",
					"aria-hidden": "true",
					children: words.icon
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "gs-end__title",
					children: words.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "gs-end__line",
					children: words.line
				}),
				!end.reply && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "gs-menu__error",
					role: "alert",
					children: "Couldn't count up this run."
				}),
				end.reply && !end.reply.valid && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "gs-menu__error",
					role: "alert",
					children: "This run didn't check out, so it doesn't count."
				}),
				sum && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
					className: "gs-stats",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Time" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: time })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Level" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: sum.level })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Monsters beaten" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: sum.kills })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Gold" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: ["🪙 ", sum.gold] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Evolutions" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: sum.evolved.length ? sum.evolved.map((w) => powerWords(end.hero.id, w).evolved).join(", ") : "none yet" })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Bosses" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: [sum.miniBeaten && end.map.monsters[3].name, sum.bossBeaten && end.map.monsters[4].name].filter(Boolean).join(", ") || "none yet" })] })
					]
				}),
				roundBonus.maps > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "gs-end__new",
					children: [
						"🔁 Round bonus! Every boss beaten again: +",
						roundBonus.maps,
						" gold"
					]
				}),
				roundBonus.heroes > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "gs-end__new",
					children: [
						"🦸 Hero round bonus! A win with every hero: +",
						roundBonus.heroes,
						" gold"
					]
				}),
				newMap !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "gs-end__new",
					children: [
						MAP_ICON[MAPS[newMap].id],
						" New map open: ",
						MAPS[newMap].name,
						"!"
					]
				}),
				end.reply?.unlocked?.map((id) => {
					const h = HEROES.find((x) => x.id === id);
					return h ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "gs-end__new",
						children: [
							HERO_ICON[h.id],
							" New hero: ",
							h.name,
							"!"
						]
					}, id) : null;
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "gs-end__who",
					children: [
						HERO_ICON[end.hero.id],
						" ",
						end.hero.name,
						" on ",
						MAP_ICON[end.map.id],
						" ",
						end.map.name
					]
				}),
				out && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DoneToday, { limit }),
				left !== null && !out && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RunsToday, {
					left,
					unlimited: false,
					limit
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "gs-row",
					children: [
						!out && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "gs-btn gs-btn--big",
							"data-key": "enter",
							onClick: onAgain,
							disabled: busy,
							autoFocus: true,
							children: "Play again"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "gs-btn gs-btn--ghost",
							onClick: onShop,
							children: "🛒 Shop"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "gs-btn gs-btn--ghost",
							"data-key": "esc",
							onClick: onMenu,
							children: "Change hero"
						})
					]
				}),
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "gs-menu__error",
					role: "alert",
					children: error
				})
			]
		})]
	});
}
//#endregion
//#region src/games/goblinstorm/liveBackend.ts
/**
* Goblin Storm talking to the school's server (the `goblinstorm` function, docs/GOBLINSTORM-PLAN.md "Server"). The
* function makes and marks the level-up questions and replays each run; the preview uses `standInBackend` instead.
*/
var liveGoblinStorm = fromServer(async (body) => {
	return askGameFunction("goblinstorm", body, "The storm couldn’t be reached. Check the internet and try again.", 15e3);
}, async () => {
	const { data, error } = await supabase.rpc("my_goblinstorm");
	if (error || !data) throw new GoblinStormError("Your save couldn’t be loaded. Check the internet and try again.");
	return data;
}, async (item) => {
	const { data, error } = await supabase.rpc("buy_goblinstorm", { item });
	if (error || !data) throw new GoblinStormError("That couldn’t be bought. Check the internet and try again.");
	return data;
}, async () => {
	const { error } = await supabase.rpc("goblinstorm_guide_seen");
	if (error) throw new GoblinStormError("Couldn’t save that.");
});
//#endregion
//#region src/games/goblinstorm/GoblinStormPlay.tsx
/**
* Goblin Storm in the hub, on the school's `goblinstorm` server function (./liveBackend.ts). The preview plays the same
* screens on the browser-only `standInBackend` instead, with `onServer` off.
*/
/** The pupil's own class: is Unlimited today on for Goblin Storm? (The server checks it again at each start.) */
var unlimitedToday = async () => (await fetchUnlimitedToday()).goblinstorm;
function GoblinStormPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoblinStormGame, {
		backend: liveGoblinStorm,
		onServer: true,
		unlimitedToday
	});
}
//#endregion
export { GoblinStormPlay };

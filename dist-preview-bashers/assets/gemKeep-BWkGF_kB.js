import { i as SUPABASE_URL, r as SUPABASE_PUBLISHABLE_KEY, t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { mt as TABLES } from "./ladder-DXE0-xb9.js";
import { t as AUTO_FOCUS, u as parseFocus } from "./focus-BKraHPbi.js";
import { g as MATHS, n as COLOURS, p as GEM, t as BASIC_COLOURS } from "./gems-DYn9c8Ny.js";
var level_12_default = {
	id: "level-12",
	name: "Mushroom Hollow",
	intro: "Giant mushrooms and wobbly slimes. Beat a slime and it splits in two!",
	world: 2,
	toughness: 1.2,
	startMana: 180,
	map: [
		"^......^........",
		"................",
		"................",
		"................",
		"......#.....#...",
		"................",
		"................",
		"..............#.",
		"....#...........",
		".............~~^"
	],
	paths: [[
		[16, 2],
		[2, 2],
		[2, 6],
		[10, 6],
		[10, 9]
	]],
	waves: [
		{ "groups": [{
			"kind": "walker",
			"count": 9,
			"gap": .7
		}] },
		{ "groups": [{
			"kind": "slime",
			"count": 4,
			"gap": 1.5
		}, {
			"kind": "walker",
			"count": 6,
			"gap": .7,
			"delay": 3
		}] },
		{ "groups": [{
			"kind": "walker",
			"count": 10,
			"gap": .6
		}, {
			"kind": "bat",
			"count": 5,
			"gap": .7,
			"delay": 4
		}] },
		{ "groups": [{
			"kind": "slime",
			"count": 6,
			"gap": 1.2
		}, {
			"kind": "runner",
			"count": 6,
			"gap": .5,
			"delay": 4
		}] },
		{ "groups": [{
			"kind": "boss",
			"count": 1,
			"gap": 1
		}, {
			"kind": "slime",
			"count": 4,
			"gap": 1.2,
			"delay": 3
		}] },
		{ "groups": [{
			"kind": "walker",
			"count": 12,
			"gap": .5
		}, {
			"kind": "slime",
			"count": 6,
			"gap": 1,
			"delay": 4
		}] },
		{ "groups": [{
			"kind": "bat",
			"count": 10,
			"gap": .5
		}, {
			"kind": "slime",
			"count": 6,
			"gap": 1,
			"delay": 3
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 14,
				"gap": .5
			},
			{
				"kind": "brute",
				"count": 3,
				"gap": 3,
				"delay": 4
			},
			{
				"kind": "swarm",
				"count": 18,
				"gap": .3,
				"delay": 6
			}
		] },
		{ "groups": [{
			"kind": "slime",
			"count": 10,
			"gap": .8
		}, {
			"kind": "runner",
			"count": 8,
			"gap": .4,
			"delay": 4
		}] },
		{ "groups": [{
			"kind": "boss",
			"count": 2,
			"gap": 6
		}, {
			"kind": "slime",
			"count": 6,
			"gap": 1,
			"delay": 3
		}] }
	]
};
//#endregion
//#region shared/gem-keep/modes.ts
/**
* Gem Keep's extras (docs/plans/gem-keep-world2/PLAN.md, W.6-W.7): the Gem Book, Keep looks, Endless Depths and Heroic
* levels. Shared, so the website and the server agree on what can be saved.
*/
/** The lowest grade a mix of this many colours can be (two gems of a grade make the next grade up). */
var lowestGrade = (colours) => colours <= 1 ? 1 : colours === 2 ? 2 : colours <= 4 ? 3 : 4;
/** Every page of the Gem Book, in order: single colours, then mixes, then grades. "red+blue:3". */
var BOOK_KEYS = (() => {
	const keys = [];
	for (let mask = 1; mask < 1 << COLOURS.length; mask++) {
		const colours = COLOURS.filter((_, i) => mask & 1 << i);
		for (let grade = lowestGrade(colours.length); grade <= GEM.maxGradeExtras; grade++) keys.push(`${colours.join("+")}:${grade}`);
	}
	return keys.sort((a, b) => a.split("+").length - b.split("+").length || a.localeCompare(b));
})();
var BOOK_SET = new Set(BOOK_KEYS);
var isBookKey = (key) => typeof key === "string" && BOOK_SET.has(key);
/** A book key as a gem: its colours and grade. */
function bookGem(key) {
	const [mix, grade] = key.split(":");
	return {
		colours: mix.split("+"),
		grade: Number(grade)
	};
}
/** Only World 2 makes these: purple, grades 6 and 7. */
var needsWorld2 = (key) => {
	const gem = bookGem(key);
	return gem.grade > GEM.maxGrade || gem.colours.includes("purple");
};
/** A Rainbow Prism page (red, blue, green and yellow together). */
var isPrismKey = (key) => BASIC_COLOURS.every((c) => bookGem(key).colours.includes(c));
BOOK_KEYS.filter((k) => bookGem(k).colours.length === 4 && isPrismKey(k));
var KEEP_LOOKS = [
	{
		id: "castle",
		name: "Castle",
		emoji: "🏰",
		stars: 0
	},
	{
		id: "treehouse",
		name: "Treehouse",
		emoji: "🌳",
		stars: 20
	},
	{
		id: "lighthouse",
		name: "Lighthouse",
		emoji: "🗼",
		stars: 40
	},
	{
		id: "crystal",
		name: "Crystal Tower",
		emoji: "💎",
		stars: 60
	},
	{
		id: "mushroom",
		name: "Mushroom House",
		emoji: "🍄",
		stars: 80
	}
];
var isKeepLook = (x) => KEEP_LOOKS.some((l) => l.id === x);
var HEROIC = {
	toughness: 1.35,
	mana: .8
};
function heroicLevel(level) {
	return {
		...level,
		name: `${level.name} (Heroic)`,
		toughness: (level.toughness ?? 1) * HEROIC.toughness,
		startMana: Math.round((level.startMana ?? 150) * HEROIC.mana)
	};
}
var ENDLESS = {
	id: "endless",
	opensAfter: "level-12",
	waves: 80,
	/** Fewest game seconds a wave can take, for the server's check. */
	secondsPerWave: 8,
	/** Endless Keeper trophy: reach these waves. */
	trophy: {
		bronze: 10,
		silver: 20,
		gold: 30
	}
};
var ROTATION = [
	["walker"],
	["runner", "bat"],
	["brute", "walker"],
	["slime", "swarm"],
	["beetle", "runner"],
	[
		"bat",
		"swarm",
		"walker"
	],
	["mole", "slime"],
	[
		"brute",
		"beetle",
		"bat"
	],
	[
		"swarm",
		"runner",
		"slime"
	],
	["boss", "thief"]
];
function endlessWave(n) {
	const kinds = ROTATION[(n - 1) % ROTATION.length];
	const more = Math.floor((n - 1) / 7);
	return { groups: kinds.map((kind, i) => {
		const big = kind === "boss" || kind === "thief" || kind === "mole";
		return {
			kind,
			count: big ? 1 + Math.floor(more / 2) : 6 + 2 * more + (kind === "swarm" ? 6 : 0),
			gap: big ? 5 : kind === "swarm" ? .35 : .8,
			delay: i * 2
		};
	}) };
}
/** The Endless Depths board: Mushroom Hollow's cave with waves that keep coming. */
var ENDLESS_LEVEL = {
	...level_12_default,
	id: ENDLESS.id,
	name: "Endless Depths",
	intro: "The waves never stop. How deep can you go?",
	toughness: 1.2,
	startMana: 200,
	world: 2,
	waves: Array.from({ length: ENDLESS.waves }, (_, i) => endlessWave(i + 1))
};
var NO_EXTRAS = {
	book: [],
	look: "castle",
	endlessBest: 0,
	heroic: []
};
/** Reads my_gem_keep_extras() (or a kept copy), keeping only what makes sense. */
function parseExtras(raw) {
	const x = raw ?? {};
	return {
		book: Array.isArray(x.book) ? x.book.filter(isBookKey) : [],
		look: isKeepLook(x.look) ? x.look : "castle",
		endlessBest: typeof x.endlessBest === "number" && x.endlessBest >= 0 ? Math.floor(x.endlessBest) : 0,
		heroic: Array.isArray(x.heroic) ? x.heroic.filter((h) => typeof h === "string") : []
	};
}
//#endregion
//#region src/games/gem-keep/settings.ts
/**
* The teacher's Gem Keep settings. Phase 5 loads them from the database (app_settings);
* until then the defaults below are used.
*/
var DEFAULT_SETTINGS = {
	mode: "calm",
	enabledTables: [...TABLES],
	division: false,
	multipleChoice: false,
	keyPassMark: MATHS.key.passMark
};
//#endregion
//#region src/data/gemKeep.ts
var queueKey = (player) => `sgh-gem-keep-queue:${player}`;
var copyKey = (player) => `sgh-gem-keep-copy:${player}`;
/** Where the class trial kept progress (16–17 Oct 2026), for every student on the device. */
var TRIAL_KEY = "sgh-gem-keep-progress";
function read(key) {
	try {
		const text = localStorage.getItem(key);
		return text ? JSON.parse(text) : null;
	} catch {
		return null;
	}
}
function write(key, value) {
	try {
		if (value === null) localStorage.removeItem(key);
		else localStorage.setItem(key, JSON.stringify(value));
	} catch {}
}
/** Kept in memory as well, in case storage is blocked. */
var memoryQueues = /* @__PURE__ */ new Map();
function queuedItems(player) {
	return memoryQueues.get(player) ?? read(queueKey(player)) ?? [];
}
function setQueue(player, items) {
	memoryQueues.set(player, items);
	write(queueKey(player), items.length ? items : null);
}
function enqueue(player, item) {
	let items = queuedItems(player);
	if (item.type === "facts") items = items.filter((i) => i.type !== "facts");
	setQueue(player, [...items, item].slice(-200));
}
/** The trial's progress on this device, if there's any to bring in. */
function trialProgress() {
	const saved = read(TRIAL_KEY);
	return saved && typeof saved === "object" && Object.keys(saved).length > 0 ? saved : null;
}
function saveCopy(player, data) {
	write(copyKey(player), data);
}
/** Items per request: the server's MAX_ITEMS (not imported, so the levels stay out of this file's chunk). */
var MAX_ITEMS = 40;
/** One send at a time, so two saves can't race each other. */
var chain = Promise.resolve();
/**
* Sends the queue. Items the server has dealt with leave it; the rest wait for next time.
* Never throws: says whether everything got through.
*/
function flushQueue(player, keepalive = false) {
	const next = chain.then(() => sendQueue(player, keepalive));
	chain = next.catch(() => false);
	return next;
}
async function sendQueue(player, keepalive) {
	const items = queuedItems(player);
	if (items.length === 0) return true;
	try {
		const { data } = await supabase.auth.getSession();
		const token = data.session?.access_token;
		if (!token) return false;
		const batch = items.slice(0, MAX_ITEMS);
		const response = await fetch(`${SUPABASE_URL}/functions/v1/gem-keep`, {
			method: "POST",
			keepalive,
			headers: {
				Authorization: `Bearer ${token}`,
				apikey: SUPABASE_PUBLISHABLE_KEY,
				"Content-Type": "application/json"
			},
			body: JSON.stringify({ items: batch })
		});
		if (!response.ok) return false;
		const body = await response.json();
		const handled = Math.max(0, Math.min(batch.length, body.handled ?? 0));
		const gone = new Set(batch.slice(0, handled).map((i) => JSON.stringify(i)));
		const left = queuedItems(player).filter((i) => !gone.has(JSON.stringify(i)));
		setQueue(player, left);
		return left.length === 0;
	} catch {
		return false;
	}
}
function fromServer(raw) {
	const progress = {};
	for (const p of raw.progress) progress[p.levelId] = {
		stars: p.stars,
		keyPassed: p.keyPassed,
		...p.keyPassedOn ? { keyPassedOn: p.keyPassedOn } : {}
	};
	const { missingFactor, ...rest } = raw.settings;
	return {
		progress,
		facts: raw.facts,
		settings: {
			...DEFAULT_SETTINGS,
			...rest,
			missingFactor: missingFactor ?? void 0
		},
		focus: parseFocus(raw.focus),
		canImport: raw.canImport
	};
}
/**
* Everything Gem Keep needs to open, from the server if it can be reached (after sending
* anything still queued), else the copy kept in this browser, else a fresh start.
* `offline` says the server couldn't be reached.
*/
async function loadGemKeep(player) {
	await flushQueue(player);
	try {
		const { data, error } = await supabase.rpc("my_gem_keep");
		if (error || !data) throw error ?? /* @__PURE__ */ new Error("no data");
		let loaded = fromServer(data);
		const trial = loaded.canImport ? trialProgress() : null;
		if (trial) {
			enqueue(player, {
				type: "import",
				levels: Object.entries(trial).map(([levelId, p]) => ({
					levelId,
					stars: p.stars,
					keyPassed: p.keyPassed
				}))
			});
			if (await flushQueue(player)) {
				write(TRIAL_KEY, null);
				const again = await supabase.rpc("my_gem_keep");
				if (!again.error && again.data) loaded = fromServer(again.data);
			}
		}
		const extras = await supabase.rpc("my_gem_keep_extras");
		loaded = {
			...loaded,
			extras: extras.error ? read(copyKey(player))?.extras ?? NO_EXTRAS : parseExtras(extras.data)
		};
		saveCopy(player, loaded);
		return {
			...loaded,
			offline: false
		};
	} catch {
		const copy = read(copyKey(player));
		return {
			...copy ?? {
				progress: {},
				facts: [],
				settings: DEFAULT_SETTINGS,
				canImport: false
			},
			focus: parseFocus(copy?.focus ?? AUTO_FOCUS),
			offline: true
		};
	}
}
/** Messages we wrote in the database are safe to show; anything else gets the fallback. */
function fail(error, fallback) {
	if (error?.code === "22023" && error.message) throw new FriendlyError(error.message);
	throw new FriendlyError(fallback);
}
async function fetchStudentGemKeep(student) {
	const { data, error } = await supabase.rpc("teacher_gem_keep_student", { student });
	if (error || !data) fail(error, "We couldn’t load their Gem Keep.");
	return data;
}
/** Gem Keep's report for one class, for a teacher who teaches it (migration 20261028000100). */
async function fetchClassGemKeep(classId) {
	const { data, error } = await supabase.rpc("teacher_gem_keep_class", { target_class: classId });
	if (error || !data) fail(error, "We couldn’t load Gem Keep for this class.");
	return data;
}
async function fetchGemKeepSettings(classId) {
	const data = await readSettings([
		"gem_keep_mode",
		"gem_keep_tables",
		"gem_keep_division",
		"gem_keep_missing_factor",
		"gem_keep_multiple_choice",
		"gem_keep_key_pass"
	], classId);
	if (!data) throw new FriendlyError("We couldn’t load the Gem Keep settings.");
	return {
		mode: data.gem_keep_mode,
		enabledTables: data.gem_keep_tables,
		division: data.gem_keep_division,
		missingFactor: data.gem_keep_missing_factor ?? void 0,
		multipleChoice: data.gem_keep_multiple_choice,
		keyPassMark: data.gem_keep_key_pass
	};
}
async function saveGemKeepSettings(settings, classId) {
	const { error } = await supabase.rpc("teacher_set_gem_keep", {
		settings: {
			...settings,
			missingFactor: settings.missingFactor ?? null
		},
		target_class: classId
	});
	forgetSettings();
	if (error) fail(error, "We couldn’t save the Gem Keep settings.");
}
//#endregion
export { needsWorld2 as _, flushQueue as a, saveGemKeepSettings as c, ENDLESS as d, ENDLESS_LEVEL as f, heroicLevel as g, bookGem as h, fetchStudentGemKeep as i, DEFAULT_SETTINGS as l, NO_EXTRAS as m, fetchClassGemKeep as n, loadGemKeep as o, KEEP_LOOKS as p, fetchGemKeepSettings as r, saveCopy as s, enqueue as t, BOOK_KEYS as u, level_12_default as v };

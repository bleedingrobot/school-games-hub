import { t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { B as countNumbers, R as ALL_COUNT_KEYS, V as kindOfCountKey, z as COUNT_KEYS } from "./ladder-DXE0-xb9.js";
import { t as seeded } from "./seededRandom-BjQa-DaJ.js";
import { t as askGameFunction } from "./gameFunction-CDIvCaCG.js";
import { i as atMostShareTell, t as juniorClass } from "./juniorClasses-Dg4bTUHZ.js";
import { t as HELP_SETTINGS } from "./help-yJkDNexp.js";
import { n as daysPerReward, t as arcAfter } from "./dayArc-D4VWiOnm.js";
import { t as sisterNumber } from "./sister-BibWA0FC.js";
//#region shared/robin/config.ts
/** Whose basket it is, in order: Robin first, then a friend's basket after each Feast. */
var FRIENDS = [
	"robin",
	"kiwi",
	"kea",
	"weka",
	"pukeko",
	"tui"
];
var FRIEND_NAMES = {
	robin: "Robin",
	kiwi: "Kiwi",
	kea: "Kea",
	weka: "Weka",
	pukeko: "Pūkeko",
	tui: "Tūī"
};
/** A "give me" pile holds the number asked for plus this many spare berries (the child must stop; the pile never ends it for them). */
var PILE_EXTRA = [3, 5];
var STEPS = [
	{
		step: 1,
		name: "Give 1 to 5"
	},
	{
		step: 2,
		name: "How many? 1 to 5"
	},
	{
		step: 3,
		name: "Give 6 to 10"
	},
	{
		step: 4,
		name: "How many? 6 to 10"
	},
	{
		step: 5,
		name: "One more"
	},
	{
		step: 6,
		name: "Count to 20"
	}
];
var stepName = (step) => STEPS[step - 1].name;
var helpShows = (level) => ({
	slots: level >= 4,
	says: level === 5 || level === 3,
	numberAbove: level === 2,
	dims: level >= 2,
	peek: level === 1
});
//#endregion
//#region shared/robin/progress.ts
/**
* The ten berry baskets by Robin's nest: one changes on each NZ day a child finishes the challenge, plain for a start, then
* bronze for days 1 to 10, silver for 11 to 20 and gold for 21 to 30 (docs/ROBIN-PLAN.md). Days are counted, not dates, so a
* missed day loses nothing. Built on the kit's day arc (shared/kit/dayArc.ts). Also where a child's place moves.
*/
var METALS = [
	"plain",
	"bronze",
	"silver",
	"gold"
];
var DAYS_PER_FEAST = daysPerReward(10);
function basketsAfter(daysDone) {
	const a = arcAfter(daysDone, {
		items: 10,
		base: "plain",
		friends: FRIENDS
	});
	return {
		feasts: a.rewards,
		friend: a.friend,
		day: a.day,
		baskets: a.row,
		today: a.today
	};
}
//#endregion
//#region shared/robin/round.ts
var MAX_SEED = 2147483647;
var isLevel = (n) => Number.isInteger(n) && n >= 0 && n <= 5;
/** The biggest number on any card. */
var MAX_CARD = 30;
var goKindOf = (key) => {
	const k = kindOfCountKey(key);
	return k === null ? null : k === "across" ? "howmany" : k;
};
var range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
var give = (from, to) => range(from, to).map((n) => `give:n${n}`);
var howmany = (layouts, from, to) => layouts.flatMap((l) => range(from, to).map((n) => `howmany:n${n}:${l}`));
var across = () => range(11, 20).map((n) => `across:n${n}`);
give(1, 5), howmany(["line"], 1, 5), give(6, 10), give(1, 5), howmany(["line"], 1, 5), howmany(["scatter", "ring"], 6, 10), give(6, 10), howmany(["line"], 1, 5), COUNT_KEYS.counton, howmany(["scatter", "ring"], 6, 10), give(6, 10), give(11, 20), across(), COUNT_KEYS.counton, howmany(["ring"], 6, 10), give(6, 10);
var shuffle = (items, random) => {
	const out = [...items];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
};
/** Where `n` berries sit in a layout: rows of five (centred), a jittered grid, or a ring. The same random gives the same picture. */
function layoutPoints(layout, n, random) {
	if (layout === "line" || layout === "plate") {
		const rows = Math.ceil(n / 5);
		return Array.from({ length: n }, (_, i) => {
			const row = Math.floor(i / 5);
			const inRow = Math.min(5, n - row * 5);
			return {
				x: 50 + (i % 5 - (inRow - 1) / 2) * 19,
				y: rows === 1 ? 50 : 18 + row * 64 / Math.max(1, rows - 1)
			};
		});
	}
	if (layout === "ring") {
		const turn = random() * Math.PI * 2;
		return Array.from({ length: n }, (_, i) => n === 1 ? {
			x: 50,
			y: 50
		} : {
			x: 50 + 36 * Math.cos(turn + i * 2 * Math.PI / n),
			y: 50 + 36 * Math.sin(turn + i * 2 * Math.PI / n)
		});
	}
	return shuffle(range(0, 23), random).slice(0, n).map((c) => ({
		x: (c % 6 + .5) * (100 / 6) + (random() - .5) * 3,
		y: (Math.floor(c / 6) + .5) * 25 + (random() - .5) * 3
	}));
}
/**
* The three wrong cards. `below` and `above` are the near misses on each side of the answer, nearest first. How many of the wrongs sit
* below the answer is drawn first, so the right card lands in any place (first to fourth) about equally often. With `oneSwap` the lowest
* card below is sometimes swapped for a "1" (never always), as long as no more than two cards share the answer's parity.
*/
function pickWrongs(answer, below, above, random, count, oneSwap) {
	const ok = ([, n]) => n >= 1 && n <= MAX_CARD && n !== answer;
	const lo = below.filter(ok);
	const hi = above.filter(ok);
	const places = range(0, count).filter((p) => p <= lo.length && count - p <= hi.length);
	const p = places.length ? places[Math.floor(random() * places.length)] : Math.min(lo.length, count);
	const chosen = () => [...lo.slice(0, p), ...hi.slice(0, count - p)];
	let picked = chosen();
	if (oneSwap && p >= 1 && lo[p - 1][1] > 2 && random() < .25) {
		const withOne = picked.map((w, i) => i === p - 1 ? ["one", 1] : w);
		if (atMostShareTell(answer, [answer, ...withOne.map(([, n]) => n)], (n) => n % 2)) picked = withOne;
	}
	while (picked.length < count) {
		const n = [...lo, ...hi].map(([, m]) => m).find((m) => !picked.some(([, x]) => x === m));
		if (n === void 0) break;
		picked.push([...lo, ...hi].find(([, m]) => m === n));
	}
	return picked.map(([kind, n]) => ({
		n,
		kind
	}));
}
/** A go made again from its plan, with its pile, layout and wrong cards fixed by the seed. Null if the plan isn't one this game makes. */
function showGo(round, index, plan) {
	if (!ALL_COUNT_KEYS.includes(plan.key) || !isLevel(plan.l)) return null;
	const kind = goKindOf(plan.key);
	const random = seeded((round.seed + 7919 * (index + 1)) % MAX_SEED);
	const [n] = countNumbers(plan.key);
	if (kind === "give") {
		const [lo, hi] = PILE_EXTRA;
		const pile = Math.min(24, n + lo + Math.floor(random() * (hi - lo + 1)));
		return {
			...plan,
			kind,
			n,
			answer: n,
			layout: "scatter",
			pile,
			points: layoutPoints("scatter", pile, random),
			choices: [],
			wrongs: []
		};
	}
	if (kind === "counton") {
		const answer = n + 1;
		const wrongs = pickWrongs(answer, [
			["same", n],
			["near", n - 1],
			["near", n - 2]
		], [
			["again", n + 2],
			["near", n + 3],
			["near", n + 4]
		], random, 3, true);
		const choices = [answer, ...wrongs.map((w) => w.n)].sort((a, b) => a - b);
		return {
			...plan,
			kind,
			n,
			answer,
			layout: "plate",
			pile: n,
			points: layoutPoints("plate", n, random),
			choices,
			wrongs
		};
	}
	const layout = plan.key.startsWith("across:") ? "line" : plan.key.split(":")[2];
	const wrongs = pickWrongs(n, [
		["skip", n - 1],
		["row", n - 2],
		["near", n - 3],
		["near", n - 4]
	], [
		["double", n + 1],
		["near", n + 2],
		["near", n + 3],
		["lots", n + 4]
	], random, 3, false);
	const choices = [n, ...wrongs.map((w) => w.n)].sort((a, b) => a - b);
	return {
		...plan,
		kind,
		n,
		answer: n,
		layout,
		pile: n,
		points: layoutPoints(layout, n, random),
		choices,
		wrongs
	};
}
/** Every go of a round as shown. Throws if a saved round has a go this game can't make. */
function showRound(round) {
	return round.goes.map((plan, i) => {
		const go = showGo(round, i, plan);
		if (!go) throw new Error(`Go ${i} (${plan.key}) can't be made`);
		return go;
	});
}
/** A wrong tap lifts that go's help one level; a second takes it to the top (numbered slots and counting). Three goes in a row wrong at the first tap keep the top level for the round. */
function levelFor(planned, wrongTaps, struggling, help) {
	let level = planned;
	if (struggling) level = 5;
	if (wrongTaps >= 2) level = 5;
	else if (wrongTaps === 1) level = Math.min(5, planned + 1);
	return {
		level,
		peek: help !== "off" && planned <= 1
	};
}
/** After two wrong taps the redo has two cards: the answer and one other, the right one marked. (A give go has no cards: Bella counts along instead.) */
function redoCards(go, tapped) {
	const other = go.choices.find((c) => c !== go.answer && !tapped.includes(c)) ?? go.choices.find((c) => c !== go.answer);
	return go.choices.filter((c) => c === go.answer || c === other);
}
/**
* A "sister" of a go for "Now you try one like it": the same key shape (same kind, layout and help level) with its defining number
* moved by 1 or 2 inside the keys the game makes, built by showGo so its cards and answer agree. It avoids the original answer and
* the original cards where the range allows. Null if no valid sister exists (the game then asks the same go again).
*/
function sisterGo(round, index, go) {
	const [n] = countNumbers(go.key);
	if (n === void 0) return null;
	const shape = (c) => go.key.replace(/\d+/, String(c));
	const nums = ALL_COUNT_KEYS.filter((k) => k.split(":")[0] === go.key.split(":")[0] && k === shape(countNumbers(k)[0])).map((k) => countNumbers(k)[0]);
	const [min, max] = [Math.min(...nums), Math.max(...nums)];
	const gaps = range(min, max).filter((c) => !nums.includes(c));
	const seen = go.kind === "counton" ? go.choices.map((c) => c - 1) : go.choices;
	const seed = (round.seed + 104729 + index) % MAX_SEED;
	const c = sisterNumber(n, seed, {
		min,
		max,
		avoid: [...gaps, ...seen]
	}) ?? sisterNumber(n, seed, {
		min,
		max,
		avoid: gaps
	});
	if (c === null) return null;
	const sister = showGo(round, index, {
		key: shape(c),
		l: go.l
	});
	if (!sister || sister.answer === go.answer) return null;
	if (sister.kind !== "give" && (sister.choices.length !== 4 || !sister.choices.includes(sister.answer))) return null;
	return sister;
}
//#endregion
//#region src/games/robin/backend.ts
/** A refusal or failure, with words a child (or their teacher) can be shown. */
var RobinError = class extends Error {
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
		throw new RobinError(typeof r.body.error === "string" ? r.body.error : "Something went wrong. Please try again soon.", typeof r.body.code === "string" ? r.body.code : void 0);
	}
	return {
		load: async () => await ask({ action: "load" }),
		start: async () => (await ask({ action: "start" })).round,
		finish: async (seed, taps) => await ask({
			action: "finish",
			seed,
			taps
		}),
		markSeen: async (kinds) => (await ask({
			action: "seen",
			kinds
		})).seen ?? kinds
	};
}
//#endregion
//#region src/data/robin.ts
/**
* Robin’s Berry Basket’s talking to the server (docs/ROBIN-PLAN.md). The `robin` server function keeps the pupil's rope, makes
* each challenge from their maths records and replays it. The preview uses the browser-only trial instead (trialBackend
* in src/games/robin/backend.ts). The teacher's parts are at the foot.
*/
/** The real school server. */
var liveRobin = fromServer(async (body) => {
	return askGameFunction("robin", body, "The berry basket couldn’t be reached. Check the internet and try again.");
});
async function fetchRobinSettings(classId) {
	const row = await readSettings(["robin_enabled", "robin_help"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Robin’s Berry Basket settings.");
	const help = HELP_SETTINGS.includes(row.robin_help) ? row.robin_help : "fade";
	return {
		enabled: row.robin_enabled === true,
		help
	};
}
var fetchRobinEnabled = async (classId) => (await fetchRobinSettings(classId)).enabled;
/** Saves one setting or both (teacher_set_robin leaves out the other). */
async function saveRobinSetting(change, classId) {
	const { error } = await supabase.rpc("teacher_set_robin", {
		enabled: change.enabled ?? null,
		help: change.help ?? null,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
/** The teacher's Games table line for a class. */
async function fetchRobinClass(classId) {
	const data = await juniorClass(classId, "robin");
	if (!data) throw new FriendlyError("We couldn’t load Robin’s Berry Basket for this class.");
	return data;
}
/** One student's baskets, or null if they haven't played. */
async function fetchRobinStudent(student) {
	const { data, error } = await supabase.rpc("teacher_robin_student", { student });
	if (error) throw new FriendlyError("We couldn’t load Robin’s Berry Basket for this student.");
	return data ?? null;
}
//#endregion
export { FRIEND_NAMES as _, liveRobin as a, stepName as b, layoutPoints as c, showRound as d, sisterGo as f, FRIENDS as g, basketsAfter as h, fetchRobinStudent as i, levelFor as l, METALS as m, fetchRobinEnabled as n, saveRobinSetting as o, DAYS_PER_FEAST as p, fetchRobinSettings as r, RobinError as s, fetchRobinClass as t, redoCards as u, STEPS as v, helpShows as y };

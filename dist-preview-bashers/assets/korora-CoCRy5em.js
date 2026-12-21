import { t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { W as BANDED_PACKS, Y as BandedPack, k as earlyFactsPack } from "./ladder-DXE0-xb9.js";
import { t as seeded } from "./seededRandom-BjQa-DaJ.js";
import { t as askGameFunction } from "./gameFunction-CDIvCaCG.js";
import { i as atMostShareTell, l as tagWrongs, t as juniorClass } from "./juniorClasses-Dg4bTUHZ.js";
var METALS = [
	"grey",
	"bronze",
	"silver",
	"gold"
];
/** Ten stones, three changes each: thirty finished days to the dazzling gold dancing shoes. */
var DAYS_PER_FISH = 10 * (METALS.length - 1);
/**
* Who crosses the stones, in order: Two-Shoes the penguin first (id korora), then a new New Zealand bird friend at a
* fresh pool after each pair of gold shoes.
* All birds, so the two little ones are always "chicks". The friends after Kororā are painted later.
*/
var FRIENDS = [
	"korora",
	"hoiho",
	"kiwi",
	"pukeko",
	"kereru",
	"takahe"
];
var wholeCount = (n) => {
	if (!Number.isInteger(n) || n < 0) throw new RangeError(`Bad day count ${n}`);
	return n;
};
function poolAfter(daysDone) {
	const fish = Math.floor(wholeCount(daysDone) / DAYS_PER_FISH);
	const day = daysDone % DAYS_PER_FISH;
	const round = Math.floor(day / 10);
	const pebbles = Array.from({ length: 10 }, (_, i) => METALS[round + (i < day % 10 ? 1 : 0)]);
	return {
		fish,
		friend: FRIENDS[fish % FRIENDS.length],
		day,
		pebbles,
		shoes: round === 0 ? null : round === 1 ? "bronze" : "silver",
		today: [
			"bronze",
			"silver",
			"gold"
		][round],
		help: [
			"full",
			"faint",
			"none"
		][round],
		gold: round === 2
	};
}
//#endregion
//#region shared/korora/round.ts
var LEVELS = [
	{
		level: 1,
		kind: "double",
		from: 1,
		to: 5
	},
	{
		level: 2,
		kind: "half",
		from: 2,
		to: 10
	},
	{
		level: 3,
		kind: "double",
		from: 6,
		to: 10
	},
	{
		level: 4,
		kind: "half",
		from: 12,
		to: 20
	},
	(
	/** Near doubles: `from` is the smaller number, so 5 is 5 + 6 and 8 is 8 + 9. */
	{
		level: 5,
		kind: "near",
		from: 5,
		to: 8
	})
];
var MAX_SEED = 2147483647;
/** `dbl:7` → double 7; `half:14` → half of 14; `oddeven:7` → can 7 fish be shared fairly?; `add:6+7` → near double, n is 6. */
var parseKey = (key) => {
	const near = /^add:(\d+)\+(\d+)$/.exec(key);
	if (near) return Number(near[2]) === Number(near[1]) + 1 ? {
		kind: "near",
		n: Number(near[1])
	} : null;
	const m = /^(dbl|half|oddeven):(\d+)$/.exec(key);
	return m ? {
		kind: m[1] === "dbl" ? "double" : m[1] === "half" ? "half" : "fair",
		n: Number(m[2])
	} : null;
};
/** The "fair or not?" facts at a level: a real pile of 6 to 10 fish at levels 1 and 2, 6 to 20 from level 3 (R9). */
var fairKeys = (level) => {
	const [from, to] = level <= 2 ? [6, 10] : [6, 20];
	return Array.from({ length: to - from + 1 }, (_, i) => `oddeven:${from + i}`);
};
/** A level's five facts: `dbl:1` to `dbl:5`, `half:2` to `half:10` and so on. */
function levelKeys(level) {
	const { kind, from, to } = LEVELS.find((l) => l.level === level);
	const keys = [];
	for (let n = from; n <= to; n += kind === "half" ? 2 : 1) keys.push(kind === "near" ? `add:${n}+${n + 1}` : `${kind === "half" ? "half" : "dbl"}:${n}`);
	return keys;
}
var shuffle = (items, random) => {
	const out = [...items];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
};
/** True when go `index` is the half of the double just before it ("Double 6 is 12. So what is half of 12?"). */
var followsItsDouble = (goes, index) => {
	const now = parseKey(goes[index]?.key ?? "");
	const before = parseKey(goes[index - 1]?.key ?? "");
	return now?.kind === "half" && before?.kind === "double" && before.n * 2 === now.n;
};
var pack = earlyFactsPack();
/** Weka's add facts, which near doubles read from (`add:6+7`). */
var addPack = new BandedPack(BANDED_PACKS["add-sub"]);
/** Fair or not has two choices: 1 is fair (an even pile) and 0 is one left over (an odd pile). */
var FAIR_CHOICES = [1, 0];
/** What is read aloud: the story of the go, never the answer. */
function spokenFor(kind, n, guided = false) {
	const line = kind === "double" ? `Double ${n}. ${n} fish on the rock, and ${n} in the water. How many fish?` : kind === "half" ? `Half of ${n}. Share ${n} fish fairly between the two chicks. How many does each chick get?` : kind === "near" ? `${n} and ${n + 1}. ${n} fish on the rock, and ${n + 1} in the water. How many fish?` : `${n} fish. Share them into the two bowls, two at a time. Is it fair, or is one left over?`;
	return guided ? `${line} Tap the number the hand points to.` : line;
}
/**
* The three wrong numbers of a double or a half, each tagged with its kind, and the four choices in an order fixed by the
* seed. Never the pack's n times n (25 for 5 + 5, a times-tables slip). The tell is parity: at most two of the four share
* the right answer's, so shape alone can't pick it out (shared/kit/mistakes.ts). Of the choices that fit, the one showing
* the most different kinds wins, ties broken by the seed.
*/
function mistakeChoices(kind, n, random) {
	const answer = kind === "double" ? 2 * n : kind === "near" ? 2 * n + 1 : n / 2;
	const core = kind === "near" ? [
		[2 * n, "noExtra"],
		[2 * n + 2, "bigger"],
		[answer - 2, "miscount"],
		[answer + 2, "miscount"]
	] : kind === "double" ? [
		[n, "same"],
		[n + 1, "plus1"],
		[answer - 1, "miscount"],
		[answer + 1, "miscount"],
		...n >= 3 ? [[n + 2, "plus2"]] : []
	] : [
		[n, "all"],
		[n - 2, "minus2"],
		[2 * n, "double"],
		[answer - 1, "miscount"],
		[answer + 1, "miscount"]
	];
	const spare = [
		answer + 2,
		answer - 2,
		answer + 3,
		answer - 3
	].map((x) => [x, "miscount"]);
	const make = (list) => {
		const kinds = /* @__PURE__ */ new Map();
		for (const [x, k] of list) if (!kinds.has(x)) kinds.set(x, k);
		return tagWrongs([...kinds.keys()].filter((x) => x >= 1 && x !== answer), (x) => kinds.get(x) ?? null);
	};
	let pool = make(core);
	if (pool.length < 3) pool = make([...core, ...spare]);
	const parity = (x) => x % 2;
	const combos = [];
	for (let a = 0; a < pool.length; a++) for (let b = a + 1; b < pool.length; b++) for (let c = b + 1; c < pool.length; c++) combos.push([
		pool[a],
		pool[b],
		pool[c]
	]);
	const rank = (c) => (atMostShareTell(answer, c.map((w) => w.n), parity) ? 10 : 0) + new Set(c.map((w) => w.kind)).size;
	const best = Math.max(...combos.map(rank));
	const top = combos.filter((c) => rank(c) === best);
	const wrongs = top[Math.floor(random() * top.length)];
	return {
		choices: shuffle([answer, ...wrongs.map((w) => w.n)], random),
		wrongs
	};
}
/** A go made again from its plan by the shared pack, with its choices in an order fixed by the seed. Null if the plan isn't one the pack could make. */
function showGo(round, index, plan) {
	const fact = parseKey(plan.key);
	if (!fact || plan.v !== 0 && plan.v !== 1) return null;
	if (fact.kind === "near" && plan.v !== 0) return null;
	const random = seeded((round.seed + 7919 * (index + 1)) % MAX_SEED);
	const q = fact.kind === "near" ? addPack.rebuild(plan.key, [
		fact.n,
		fact.n + 1,
		0
	], true, random) : pack.rebuild(plan.key, [fact.n, plan.v], true, random);
	const answer = fact.kind === "double" ? 2 * fact.n : fact.kind === "near" ? 2 * fact.n + 1 : fact.kind === "half" ? fact.n / 2 : fact.n % 2 === 0 ? 1 : 0;
	if (!q || !q.choices || q.answer !== answer) return null;
	const base = {
		...plan,
		kind: fact.kind,
		n: fact.n,
		answer,
		parts: q.parts,
		spoken: spokenFor(fact.kind, fact.n)
	};
	const own = seeded((round.seed + 104729 * (index + 1)) % MAX_SEED);
	own();
	own();
	if (fact.kind === "fair") return {
		...base,
		choices: shuffle([...FAIR_CHOICES], own),
		wrongs: []
	};
	return {
		...base,
		...mistakeChoices(fact.kind, fact.n, own)
	};
}
/** Every go of a round as shown. Throws if a saved round has a go the pack can't make. */
function showRound(round) {
	return round.goes.map((plan, i) => {
		const go = showGo(round, i, plan);
		if (!go) throw new Error(`Go ${i} (${plan.key}) can't be made`);
		return go;
	});
}
/**
* A "sister" of a go for "Now you try one like it" (S32 part 4): a neighbouring number of the same kind and help: a double
* or near double of n up or down by one, the half of the next even number (two up or down), or (fair or not) another pile of the
* opposite kind. It stays inside the numbers the game's keys ask (doubles 1 to 10, halves 2 to 20 in twos, near doubles 5 + 6
* to 8 + 9, piles 6 to 10 or 20) and, where it can, inside the same level as the go and with an answer that is not one of
* the original's cards. Built by showGo so its cards and answer agree, with the words the voice list already holds. Local only: never
* sent or saved. Null if there is no sister.
*/
function sisterGo(round, index, go) {
	const own = LEVELS.find((l) => levelKeys(l.level).includes(go.key));
	const prefix = go.kind === "double" ? "dbl" : go.kind === "half" ? "half" : go.kind === "fair" ? "oddeven" : "add";
	const keyOf = (n) => go.kind === "near" ? `add:${n}+${n + 1}` : `${prefix}:${n}`;
	const step = go.kind === "half" ? 2 : 1;
	const all = go.kind === "fair" ? fairKeys(round.level) : LEVELS.filter((l) => l.kind === (go.kind === "near" ? "near" : go.kind)).flatMap((l) => levelKeys(l.level));
	const valid = (n) => all.includes(keyOf(n));
	const inLevel = (n) => own ? levelKeys(own.level).includes(keyOf(n)) : true;
	const near = [go.n - step, go.n + step].filter((n) => n !== go.n && valid(n));
	const piles = go.kind === "fair" ? all.map((k) => Number(k.split(":")[1])).filter((n) => n !== go.n) : [];
	const pool = go.kind === "fair" ? [
		...piles.filter((n) => n % 2 !== go.n % 2 && Math.abs(n - go.n) <= 3),
		...piles.filter((n) => n % 2 !== go.n % 2),
		...piles
	] : near;
	const random = seeded((round.seed + 15485863 + 31 * index) % MAX_SEED);
	random();
	random();
	const rank = (n) => (inLevel(n) ? 0 : 2) + (go.choices.includes(showGo(round, index + 101, {
		key: keyOf(n),
		v: go.v,
		h: go.h
	})?.answer ?? -1) ? 1 : 0);
	const order = go.kind === "fair" ? [...new Set(pool)] : shuffle([...new Set(pool)], random).sort((a, b) => rank(a) - rank(b));
	for (const n of order) {
		const sister = showGo(round, index + 101, {
			key: keyOf(n),
			v: go.v,
			h: go.h
		});
		if (sister && (go.kind === "fair" ? sister.n !== go.n : sister.answer !== go.answer)) return sister;
	}
	return null;
}
//#endregion
//#region shared/korora/server.ts
var HELP_SETTINGS = [
	"fade",
	"always",
	"off"
];
//#endregion
//#region src/games/korora/backend.ts
/** A refusal or failure, with words a child (or their teacher) can be shown. */
var KororaError = class extends Error {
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
		throw new KororaError(typeof r.body.error === "string" ? r.body.error : "Something went wrong. Please try again soon.", typeof r.body.code === "string" ? r.body.code : void 0);
	}
	return {
		load: async () => await ask({ action: "load" }),
		start: async () => (await ask({ action: "start" })).round,
		finish: async (seed, taps) => await ask({
			action: "finish",
			seed,
			taps
		}),
		markSeen: (kinds) => ask({
			action: "seen",
			kinds
		})
	};
}
//#endregion
//#region src/data/korora.ts
/**
* Penguin Pairs' talking to the server (docs/KORORA-PLAN.md). The `korora` server function keeps the pupil's pool, makes
* each challenge from their maths records and replays it. The preview uses the browser-only trial instead (trialBackend
* in src/games/korora/backend.ts). The teacher's parts are at the foot.
*/
/** The real school server. */
var liveKorora = fromServer(async (body) => {
	return askGameFunction("korora", body, "The pool couldn’t be reached. Check the internet and try again.");
});
async function fetchKororaSettings(classId) {
	const row = await readSettings(["korora_enabled", "korora_help"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Penguin Pairs settings.");
	const help = HELP_SETTINGS.includes(row.korora_help) ? row.korora_help : "fade";
	return {
		enabled: row.korora_enabled === true,
		help
	};
}
var fetchKororaEnabled = async (classId) => (await fetchKororaSettings(classId)).enabled;
/** Saves one setting or both (teacher_set_korora leaves out the other). */
async function saveKororaSetting(change, classId) {
	const { error } = await supabase.rpc("teacher_set_korora", {
		enabled: change.enabled ?? null,
		help: change.help ?? null,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
/** The teacher's Games table line for a class. */
async function fetchKororaClass(classId) {
	const data = await juniorClass(classId, "korora");
	if (!data) throw new FriendlyError("We couldn’t load Penguin Pairs for this class.");
	return data;
}
/** One student's pool, or null if they haven't played. */
async function fetchKororaStudent(student) {
	const { data, error } = await supabase.rpc("teacher_korora_student", { student });
	if (error) throw new FriendlyError("We couldn’t load Penguin Pairs for this student.");
	return data ?? null;
}
//#endregion
export { liveKorora as a, followsItsDouble as c, sisterGo as d, spokenFor as f, poolAfter as g, METALS as h, fetchKororaStudent as i, mistakeChoices as l, FRIENDS as m, fetchKororaEnabled as n, saveKororaSetting as o, DAYS_PER_FISH as p, fetchKororaSettings as r, KororaError as s, fetchKororaClass as t, showRound as u };

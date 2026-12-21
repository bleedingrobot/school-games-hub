import { t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { J as addSubPack } from "./ladder-DXE0-xb9.js";
import { t as seeded } from "./seededRandom-BjQa-DaJ.js";
import { t as askGameFunction } from "./gameFunction-CDIvCaCG.js";
import { i as atMostShareTell, l as tagWrongs, t as juniorClass } from "./juniorClasses-Dg4bTUHZ.js";
import { t as HELP_SETTINGS } from "./help-yJkDNexp.js";
import { n as daysPerReward, t as arcAfter } from "./dayArc-D4VWiOnm.js";
var METALS = [
	"grey",
	"bronze",
	"silver",
	"gold"
];
/** Ten stones, three changes each: thirty finished days to a Golden Picnic Basket. */
var DAYS_PER_BASKET = daysPerReward(10);
/**
* Who crosses the stream, in order: Weka first, then a new New Zealand bird friend at a fresh stream after each Golden
* Picnic Basket. Birds that walk more than they fly, so stepping stones make sense. The friends after Weka are painted
* later.
*/
var FRIENDS = [
	"weka",
	"kiwi",
	"takahe",
	"kakapo",
	"pukeko",
	"kea"
];
function streamAfter(daysDone) {
	const { rewards, friend, day, row, today } = arcAfter(daysDone, {
		items: 10,
		base: "grey",
		friends: FRIENDS
	});
	return {
		baskets: rewards,
		friend,
		day,
		stones: row,
		today
	};
}
//#endregion
//#region shared/weka/round.ts
var LEVELS = [
	{
		level: 1,
		starts: [9]
	},
	{
		level: 2,
		starts: [8]
	},
	{
		level: 3,
		starts: [7, 6]
	},
	{
		level: 4,
		starts: [
			9,
			8,
			7,
			6
		]
	}
];
var HELPS = [
	"full",
	"split",
	"faint",
	"none"
];
/** Whether a go's help repeats the question with pebbles in ten-frames (adding goes only; hop-backs skip it). */
var pebblesFor = (help) => help === "full" || help === "split";
/**
* A shorter go for a child who knows it (S36): after a right first tap (no wrong tap on the hops step either) that is not
* the very first guided go, the pebbles and the split are skipped. One go in five (go 0, 5, ...) keeps them for everyone on
* full help, so the pebble idea is not lost.
*/
var skipPracticeFor = (firstRight, guided, goIndex) => firstRight && !guided && goIndex % 5 !== 0;
var MAX_SEED = 2147483647;
/** `add:5+8` → the smaller and bigger numbers. Only the twenty facts that cross ten. */
var parseKey = (key) => {
	const m = /^add:(\d+)\+(\d+)$/.exec(key);
	if (!m) return null;
	const small = Number(m[1]);
	const big = Number(m[2]);
	return small >= 1 && small <= big && big <= 9 && small + big > 10 ? {
		small,
		big
	} : null;
};
/** The facts that start on these numbers: `add:2+9` to `add:9+9` for 9. */
var startingOn = (starts) => starts.flatMap((big) => Array.from({ length: big }, (_, i) => i + 1).filter((small) => small + big > 10).map((small) => `add:${small}+${big}`));
/** A level's facts: 8 starting on 9, 6 on 8, 6 on 7 or 6, and all 20 mixed. */
function levelKeys(level) {
	return startingOn(LEVELS.find((l) => l.level === level).starts);
}
levelKeys(4);
var shuffle = (items, random) => {
	const out = [...items];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
};
var pack = addSubPack();
/** The first step's wrong numbers: the whole small number, the rock's 10 and one near miss. */
function toTenWrongsFor(toTen, small) {
	const kinds = /* @__PURE__ */ new Map();
	for (const [n, kind] of [
		[small, "other"],
		[10, "ten"],
		[toTen + 1, "near"],
		[toTen - 1, "near"],
		[toTen + 2, "near"]
	]) if (n >= 1 && n !== toTen && !kinds.has(n)) kinds.set(n, kind);
	return tagWrongs([...kinds.keys()], (n) => kinds.get(n) ?? null).slice(0, 3);
}
var hopsChoicesFor = (toTen, small) => [toTen, ...toTenWrongsFor(toTen, small).map((w) => w.n)].sort((a, b) => a - b);
/** Four numbers near `target`, all 1 to 9, smallest first: the choices for each part of the split (a part-whole bond), help only. */
function toTenChoicesFor(toTen) {
	const out = [toTen];
	for (const d of [
		1,
		-1,
		2,
		-2,
		3,
		4
	]) {
		const n = toTen + d;
		if (n >= 1 && n <= 9 && out.length < 4) out.push(n);
	}
	return out.sort((a, b) => a - b);
}
/** The same digit at the end: the shape that gives a wrong choice away (docs/kit/README.md). */
var ending = (n) => n % 10;
/**
* Three wrong choices for where Weka lands, each with its mistake (maths review R5). Every kind has a turn: the seed
* leaves one out when there are more than three, and the choices are checked so no more than two end the same way as the
* answer. Built here, not in the shared pack, so the server rebuilds the same ones from the seed.
*/
function landingWrongs(fact, random) {
	const { small, big, rest, kind } = fact;
	const total = small + big;
	const answer = kind === "back" ? big : total;
	const pairs = kind === "back" ? [
		[10, "rock"],
		[total + small, "add"],
		[answer + (random() < .5 ? 1 : -1), "off1"],
		[answer + 1, "off1"],
		[answer - 1, "off1"],
		[answer + 2, "off1"],
		[answer - 2, "off1"]
	] : [
		[10, "rock"],
		[10 + small, "double"],
		[big + rest, "part"],
		[answer + (random() < .5 ? 1 : -1), "off1"],
		[answer + 1, "off1"],
		[answer - 1, "off1"],
		[answer + 2, "off1"],
		[answer - 2, "off1"]
	];
	const kinds = /* @__PURE__ */ new Map();
	for (const [n, k] of pairs) if (n >= 1 && n !== answer && !kinds.has(n)) kinds.set(n, k);
	const all = tagWrongs([...kinds.keys()], (n) => kinds.get(n) ?? null);
	const firsts = [
		"rock",
		"double",
		"part",
		"add",
		"off1"
	].flatMap((k) => all.find((w) => w.kind === k) ?? []);
	if (firsts.length > 3) firsts.splice(Math.floor(random() * firsts.length), 1);
	const picked = [];
	for (const w of [...firsts, ...all.filter((w) => !firsts.includes(w))]) {
		if (picked.length === 3) break;
		if (atMostShareTell(answer, [...picked.map((p) => p.n), w.n], ending)) picked.push(w);
	}
	for (const w of all) if (picked.length < 3 && !picked.includes(w)) picked.push(w);
	return picked;
}
/** The mistake behind a wrong tap, or null for the right answer or a number that isn't a choice. */
var wrongKind = (wrongs, n) => wrongs.find((w) => w.n === n)?.kind ?? null;
/** A go made again from its plan by the shared pack, with its choices in an order fixed by the seed. Null if the plan isn't one the pack could make. */
function showGo(round, index, plan) {
	const fact = parseKey(plan.key);
	if (!fact || ![
		0,
		1,
		2
	].includes(plan.v) || !HELPS.includes(plan.h)) return null;
	const { small, big } = fact;
	const total = small + big;
	const q = pack.rebuild(plan.key, [
		small,
		big,
		plan.v
	], true, seeded((round.seed + 7919 * (index + 1)) % MAX_SEED));
	const kind = plan.v === 2 ? "back" : plan.v === 0 ? "turn" : "add";
	const answer = kind === "back" ? big : total;
	if (!q || !q.choices || q.answer !== answer) return null;
	const toTen = kind === "back" ? total - 10 : 10 - big;
	const rest = small - toTen;
	const random = seeded((round.seed + 104729 * (index + 1)) % MAX_SEED);
	random();
	random();
	const wrongs = landingWrongs({
		small,
		big,
		rest,
		kind
	}, random);
	return {
		...plan,
		kind,
		small,
		big,
		total,
		from: kind === "back" ? total : big,
		toTen,
		rest,
		answer,
		parts: q.parts,
		choices: shuffle([answer, ...wrongs.map((w) => w.n)], random),
		wrongs,
		toTenChoices: hopsChoicesFor(toTen, small),
		toTenWrongs: toTenWrongsFor(toTen, small)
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
/** The question, for a one-tap go (faint or no help). */
function askLine(go, guided = false) {
	const line = go.kind === "back" ? `${go.total} take away ${go.small}. Weka is on ${go.total} and hops back ${go.small}. Where will Weka land?` : go.kind === "turn" ? `${go.small} plus ${go.big}. Start on the bigger number. Where will Weka land?` : `${go.big} plus ${go.small}. Weka is on ${go.big} and hops ${go.small} more. Where will Weka land?`;
	return guided ? `${line} Tap the number the hand points to.` : line;
}
/** The first step of a full-help go: how many hops to the big rock? */
function toTenLine(go, guided = false) {
	const line = go.kind === "back" ? `${go.total} take away ${go.small}. Weka is on ${go.total}. How many hops back to the big rock?` : go.kind === "turn" ? `${go.small} plus ${go.big}. Start on the bigger number, ${go.big}. How many hops to the big rock?` : `${go.big} plus ${go.small}. Weka is on ${go.big}. How many hops to the big rock?`;
	return guided ? `${line} Tap the number the hand points to.` : line;
}
/** The make-ten sentence: "8 and 2 make 10. Then 3 more." (the second wrong tap's hint, and the start of step two). */
function stemLine(go) {
	return go.kind === "back" ? `${go.total} back ${go.toTen} makes 10. Then ${go.rest} more back.` : `${go.big} and ${go.toTen} make 10. Then ${go.rest} more.`;
}
/** The second step of a full-help go, once Weka is on the big rock. */
var fromTenLine = (go) => `${stemLine(go)} Where will Weka land?`;
/**
* After every right answer the child fills in the split they used as a part-whole bond: the smaller number on top, and
* below it the hops to the big rock and the hops after it (James, 5 Nov 2026). Help only: never sent or recorded.
*/
function bondAskLine(go) {
	return `How did you split the ${go.small}? How many hops ${go.kind === "back" ? "back " : ""}to the big rock?`;
}
/** The second part of the split: the hops after the big rock. */
var BOND_MORE = "And how many more?";
/**
* On split-first goes (James, 6 Nov 2026) the child splits the number they add before anything else: first the part that
* gets to ten, then the rest, then where Weka lands. Help only: never sent or recorded.
*/
function splitFirstLine(go) {
	return go.kind === "back" ? `${go.total} take away ${go.small}. Split the ${go.small} to get back to ten. How many hops back from ${go.total} to the big rock?` : go.kind === "turn" ? `${go.small} plus ${go.big}. Start on the bigger number, ${go.big}. Split the ${go.small} to get to ten. How many hops from ${go.big} to the big rock?` : `${go.big} plus ${go.small}. Split the ${go.small} to get to ten. How many hops from ${go.big} to the big rock?`;
}
/** The second part of the split-first: what is left of the number after the big rock. */
var splitRestLine = (go) => `${go.toTen} gets to ten. How many of the ${go.small} are left?`;
/** Both parts in: "8 and 2 make 10. Then 3 more. Where will Weka land?" */
var splitDoneLine = (go) => fromTenLine(go);
/**
* After a right answer on a full or split go (adding only), the same question again with pebbles (James, 6 Nov 2026):
* the bigger number as gold pebbles in the first ten-frame, the smaller as silver in the second; the child drags silver
* across until the first ten-frame is full. Help only: never sent or recorded.
*/
function pebbleAskLine(go) {
	return `The same question with pebbles: ${go.kind === "turn" ? `${go.small} plus ${go.big}` : `${go.big} plus ${go.small}`}. Here are ${go.big} gold and ${go.small} silver. Drag the silver pebbles you need to make ten, then tap Check.`;
}
/** The first ten-frame is full: "8 and 2 make 10. 10 and 3 make 13." */
var pebbleDoneLine = (go) => `${go.big} and ${go.toTen} make 10. 10 and ${go.rest} make ${go.total}.`;
/** Check with exactly the right number across (R9): "10 is full. 2 gone, 3 left. 8 and 2 make 10. 10 and 3 make 13." */
var pebbleRightLine = (go) => `10 is full. ${go.toTen} gone, ${go.rest} left. ${pebbleDoneLine(go)}`;
/** Check with too few across: how many spaces are still empty. */
var pebbleFewLine = (missing) => `Not full yet. ${missing} more ${missing === 1 ? "space" : "spaces"}.`;
/** Check with too many across: how many to put back. */
var pebbleManyLine = (extra) => `That is more than ten: ${extra} too many. Put ${extra === 1 ? "it" : "them"} back.`;
/** After two wrong checks the right number moves across by itself. */
var pebbleShowLine = (go) => `Let me show you. ${pebbleRightLine(go)}`;
/**
* The split said in full once both parts are in: "You solved 9 + 5 by splitting the 5 into 1 and 4. You added the 1
* first to make ten, then the other 4." `words` gives the read-aloud version ("9 plus 5").
*/
function bondLine(go, words = false) {
	const plus = words ? "plus" : "+";
	const sum = go.kind === "back" ? `${go.total} ${words ? "take away" : "−"} ${go.small}` : go.kind === "turn" ? `${go.small} ${plus} ${go.big}` : `${go.big} ${plus} ${go.small}`;
	const how = go.kind === "turn" ? `starting on ${go.big} and splitting` : "splitting";
	const then = go.kind === "back" ? `You took away the ${go.toTen} first to get to ten, then the other ${go.rest}.` : `You added the ${go.toTen} first to make ten, then the other ${go.rest}.`;
	return `You solved ${sum} by ${how} the ${go.small} into ${go.toTen} and ${go.rest}. ${then}`;
}
var validFact = (small, big) => small >= 1 && small <= big && big <= 9 && small + big > 10;
/**
* A "sister" of a go for "Now you try one like it": the neighbour fact on the same start number (the smaller number up or
* down by one, total 11 to 18, smaller not above bigger), asked the same way (add, turn or back) with the same help. When the
* child failed the first step (hops to the big rock), the bigger number moves instead, so that step's answer is not the one
* just shown. Hopping back starts on the total, so it is the total that stays. If no neighbour fits it is another fact of the round's
* level. It prefers a sister whose answer is not among the original's cards. Built by showGo so its cards and answer agree,
* and every line it can say is already in the voice list. Local only: never sent or saved. Null if there is no sister.
*/
function sisterGo(round, index, go, opts = {}) {
	const { small, big } = go;
	const hops = opts.hops === true;
	const near = hops ? [
		big - 1,
		big + 1,
		big - 2,
		big + 2
	].flatMap((b) => [
		small,
		small - 1,
		small + 1
	].map((s) => [s, b])) : go.kind === "back" ? [[small - 1, big + 1], [small + 1, big - 1]] : [[small - 1, big], [small + 1, big]];
	const hopsMoves = ([s, b]) => !hops || (go.kind === "back" ? s + b !== go.total : b !== big);
	const neighbours = near.filter((p) => validFact(p[0], p[1]) && hopsMoves(p)).map(([s, b]) => `add:${s}+${b}`);
	const sameSmall = near.filter(([s, b]) => s === small && Math.abs(b - big) === 1 && validFact(s, b) && hopsMoves([s, b])).map(([s, b]) => `add:${s}+${b}`);
	const ofLevel = levelKeys(round.level).filter((k) => {
		const f = parseKey(k);
		return hopsMoves([f.small, f.big]);
	});
	const pools = [
		hops ? sameSmall : neighbours,
		neighbours,
		ofLevel
	];
	const random = seeded((round.seed + 15485863 + 31 * index) % MAX_SEED);
	random();
	random();
	for (const pool of pools) {
		const made = [...new Set(pool)].filter((k) => k !== go.key).flatMap((key) => {
			const sister = showGo(round, index + 101, {
				key,
				v: go.v,
				h: go.h
			});
			return sister && sister.answer !== go.answer ? [sister] : [];
		});
		if (made.length === 0) continue;
		const fresh = made.filter((s) => !go.choices.includes(s.answer));
		const from = fresh.length > 0 ? fresh : made;
		return from[Math.floor(random() * from.length)];
	}
	return hops ? sisterGo(round, index, go) : null;
}
//#endregion
//#region src/games/weka/backend.ts
/** A refusal or failure, with words a child (or their teacher) can be shown. */
var WekaError = class extends Error {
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
		throw new WekaError(typeof r.body.error === "string" ? r.body.error : "Something went wrong. Please try again soon.", typeof r.body.code === "string" ? r.body.code : void 0);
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
//#region src/data/weka.ts
/**
* Weka’s Stepping Stones’ talking to the server (docs/WEKA-PLAN.md). The `weka` server function keeps the pupil's stream, makes
* each challenge from their maths records and replays it. The preview uses the browser-only trial instead (trialBackend
* in src/games/weka/backend.ts). The teacher's parts are at the foot.
*/
/** The real school server. */
var liveWeka = fromServer(async (body) => {
	return askGameFunction("weka", body, "The stream couldn’t be reached. Check the internet and try again.");
});
async function fetchWekaSettings(classId) {
	const row = await readSettings(["weka_enabled", "weka_help"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Weka’s Stepping Stones settings.");
	const help = HELP_SETTINGS.includes(row.weka_help) ? row.weka_help : "fade";
	return {
		enabled: row.weka_enabled === true,
		help
	};
}
var fetchWekaEnabled = async (classId) => (await fetchWekaSettings(classId)).enabled;
/** Saves one setting or both (teacher_set_weka leaves out the other). */
async function saveWekaSetting(change, classId) {
	const { error } = await supabase.rpc("teacher_set_weka", {
		enabled: change.enabled ?? null,
		help: change.help ?? null,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
/** The teacher's Games table line for a class. */
async function fetchWekaClass(classId) {
	const data = await juniorClass(classId, "weka");
	if (!data) throw new FriendlyError("We couldn’t load Weka’s Stepping Stones for this class.");
	return data;
}
/** One student's stream, or null if they haven't played. */
async function fetchWekaStudent(student) {
	const { data, error } = await supabase.rpc("teacher_weka_student", { student });
	if (error) throw new FriendlyError("We couldn’t load Weka’s Stepping Stones for this student.");
	return data ?? null;
}
//#endregion
export { DAYS_PER_BASKET as A, splitDoneLine as C, toTenChoicesFor as D, stemLine as E, METALS as M, streamAfter as N, toTenLine as O, skipPracticeFor as S, splitRestLine as T, pebbleRightLine as _, liveWeka as a, showRound as b, BOND_MORE as c, bondLine as d, fromTenLine as f, pebbleManyLine as g, pebbleFewLine as h, fetchWekaStudent as i, FRIENDS as j, wrongKind as k, askLine as l, pebbleAskLine as m, fetchWekaEnabled as n, saveWekaSetting as o, parseKey as p, fetchWekaSettings as r, WekaError as s, fetchWekaClass as t, bondAskLine as u, pebbleShowLine as v, splitFirstLine as w, sisterGo as x, pebblesFor as y };

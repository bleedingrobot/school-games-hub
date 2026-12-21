import { t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { A as parseSkip, O as EARLY_FACTS, k as earlyFactsPack } from "./ladder-DXE0-xb9.js";
import { t as seeded } from "./seededRandom-BjQa-DaJ.js";
import { t as askGameFunction } from "./gameFunction-CDIvCaCG.js";
import { i as atMostShareTell, l as tagWrongs, n as thoughtOf, s as sharingTell, t as juniorClass } from "./juniorClasses-Dg4bTUHZ.js";
//#region shared/hop/round.ts
/** The kind of a key (counting back wins over a start offset), or null if it is not a skip-counting key. */
function kindOfKey(key) {
	const k = parseSkip(key);
	if (!k) return null;
	return k.kind === "back" ? "back" : k.offset ? "offset" : "up";
}
/**
* The steps in order, each named by what it is saved as (`reached`, a round's `step`): the size of the hop for tens, fives,
* twos, threes and fours, and 200 for tens past 100 (tens to 200, whose hop is still 10). Threes, fours and tens past 100
* are R8's longer ladder: the shared keys sit beside the maths ladder (shared/maths/skillPacks/earlyFacts.ts), so only this
* game asks them, and a step is passed by the same 70% rule.
*/
var HOP_STEPS = [
	{
		step: 10,
		size: 10,
		family: "skip10",
		word: "tens",
		top: 100
	},
	{
		step: 5,
		size: 5,
		family: "skip5",
		word: "fives",
		top: 100
	},
	{
		step: 2,
		size: 2,
		family: "skip2",
		word: "twos",
		top: 100
	},
	{
		step: 3,
		size: 3,
		family: "skip3",
		word: "threes",
		top: 100
	},
	{
		step: 4,
		size: 4,
		family: "skip4",
		word: "fours",
		top: 100
	},
	{
		step: 200,
		size: 10,
		family: "skip10h",
		word: "tens past 100",
		top: 200
	}
];
var STEPS = HOP_STEPS.map((s) => s.step);
var spec = (step) => HOP_STEPS.find((s) => s.step === step);
/** What the step is called: "tens", "threes", "tens past 100". */
var wordOf = (step) => spec(step).word;
/** The step a key belongs to: skip3:up:9 and skip3o1:next:7 are threes, skip10h:... is tens past 100. */
function stepOfKey(key) {
	const k = parseSkip(key);
	if (!k) return null;
	const step = k.high ? 200 : k.step;
	return isStep(step) ? step : null;
}
/** The shared family a key belongs to (the one that rolls and makes it). */
var familyOfKey = (key) => {
	const k = parseSkip(key);
	return k ? EARLY_FACTS.families[k.high ? "skip10h" : k.offset ? `skip${k.step}o` : `skip${k.step}`] : void 0;
};
/** Seeds are whole numbers from 0 up to 2^31 - 1, the range the hub's random generator handles exactly. */
var MAX_SEED = 2147483647;
var isStep = (n) => STEPS.includes(n);
/** Every fact of one kind for a step: `skip5:next:25` and so on, from the shared pack's own list. */
var pack = earlyFactsPack();
/**
* What a glow-worm's number can be told by: the right answer is a multiple of the step (or the same distance past one, when
* counting starts off a multiple), so is anything on the same step. Exactly two of the four share it (the answer and one
* more), so no glow-worm can be picked just for how it ends.
*/
var tellOf = (size, rest = 0) => (n) => n % size === rest;
/** The numbers on the board and in the game: no landing is below 0 or above the top (100, or 200 past 100). */
var inRange = (n, top = 100) => n >= 0 && n <= top;
var shuffle = (items, random) => {
	const out = [...items];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
};
/**
* A hop made again from its plan by the shared pack, with its glow-worms built here and put in an order fixed by the
* seed (the shared pack's own wrong numbers are not used: "ends in 0" would win on tens). The four are the answer, one
* more on the same step (the pad Hop sits on, one hop too far, or when counting back the number going up), then two that
* do not share the answer's ending: one more or less than the answer, and where a different step would land. Null if the
* plan isn't one the pack could make.
*/
function showHop(round, index, plan) {
	const random = seeded((round.seed + 7919 * (index + 1)) % MAX_SEED);
	const q = pack.rebuild(plan.key, [plan.answer, plan.at], true, random);
	const k = parseSkip(plan.key);
	const of = k && stepOfKey(plan.key);
	if (!q || !q.choices || q.answer !== plan.answer || !k || !of) return null;
	const size = k.step;
	const top = k.high ? 200 : 100;
	const back = k.kind === "back";
	const terms = q.parts.map((p) => p.startsWith("?") ? plan.answer : Number(p.replace(/,$/, "")));
	const gap = q.parts.findIndex((p) => p.startsWith("?"));
	if (gap < 1 || terms.some((n) => !Number.isInteger(n))) return null;
	const before = terms[gap - 1];
	const dir = back ? -1 : 1;
	const a = plan.answer;
	const tell = tellOf(size, k.offset);
	const taken = /* @__PURE__ */ new Set([a]);
	const fresh = (n) => inRange(n, top) && !taken.has(n);
	const sameStep = [[before, "stay"]];
	if (fresh(a + dir * size)) sameStep.push([a + dir * size, "far"]);
	if (back && fresh(before + size)) sameStep.push([before + size, "way"]);
	const [same, sameKind] = sameStep[Math.floor(random() * sameStep.length)];
	taken.add(same);
	const other = [
		10,
		5,
		2,
		1
	].filter((s) => s !== size).map((s) => before + dir * s).find((n) => fresh(n) && !tell(n));
	if (other === void 0) return null;
	taken.add(other);
	const off = (random() < .5 ? [1, -1] : [-1, 1]).map((d) => a + d).find((n) => fresh(n) && !tell(n));
	if (off === void 0) return null;
	const kinds = /* @__PURE__ */ new Map([
		[same, sameKind],
		[other, "step"],
		[off, "off1"]
	]);
	const wrongs = tagWrongs([
		off,
		same,
		other
	], (n) => kinds.get(n) ?? null);
	const choices = shuffle([a, ...wrongs.map((w) => w.n)], random);
	if (new Set(choices).size !== 4 || !atMostShareTell(a, choices, tell) || sharingTell(a, choices, tell) !== 2) return null;
	return {
		...plan,
		parts: q.parts,
		terms,
		gap,
		before,
		back,
		size,
		of,
		from: k.offset,
		prompt: q.prompt ?? "",
		spoken: q.spoken,
		choices,
		wrongs
	};
}
/** Every hop of a round as shown. Throws if a saved round has a hop the pack can't make. */
function showRound(round) {
	return round.hops.map((plan, i) => {
		const hop = showHop(round, i, plan);
		if (!hop) throw new Error(`Hop ${i} (${plan.key}) can't be made`);
		return hop;
	});
}
/**
* A "sister" of a hop for "Now you try one like it" (S32 part 3): another fact of the same step, direction and start (the
* same family of keys and kind: up, next or back, and from the same start), so a different answer on a differently
* rolled gap, at the same help. It leaves out answers the child has just seen, as pads or as glow-worms, where it can. Built
* by showHop, so its glow-worms and wrong numbers agree, and every line it can say is already in the voice list (the list holds every
* key of every family at every place of the gap). Local only: never sent or saved. Null if no other fact fits.
*/
function sisterHop(round, index, hop) {
	const me = parseSkip(hop.key);
	const family = familyOfKey(hop.key);
	if (!me || !family) return null;
	const seen = /* @__PURE__ */ new Set([...hop.terms, ...hop.choices]);
	const same = family.keys.filter((key) => {
		const k = parseSkip(key);
		return !!k && key !== hop.key && k.kind === me.kind && k.offset === me.offset && k.high === me.high && k.answer !== hop.answer;
	});
	const random = seeded((round.seed + 15485863 + 31 * index) % MAX_SEED);
	random();
	random();
	const order = shuffle(same, random);
	const tried = [...order.filter((k) => !seen.has(parseSkip(k).answer)), ...order.filter((k) => seen.has(parseSkip(k).answer))];
	for (const key of tried) {
		const [answer, at] = family.roll(key, random);
		const sister = showHop(round, index + 101, {
			key,
			answer,
			at,
			h: hop.h
		});
		if (sister) return sister;
	}
	return null;
}
var METALS = [
	"green",
	"bronze",
	"silver",
	"gold"
];
/** Ten pads, three changes each: thirty finished days to a Golden Glow Jar. */
var DAYS_PER_JAR = 10 * (METALS.length - 1);
/**
* Who crosses the pond, in order: Hop first, then a new New Zealand friend on a fresh pond after each jar (James, 4 Nov
* 2026). The friends after Hop are painted later, so these names can still change.
*/
var FRIENDS = [
	"hop",
	"gecko",
	"weta",
	"tuatara",
	"kiwi",
	"ruru"
];
var wholeCount = (n) => {
	if (!Number.isInteger(n) || n < 0) throw new RangeError(`Bad day count ${n}`);
	return n;
};
function pondAfter(daysDone) {
	const jars = Math.floor(wholeCount(daysDone) / DAYS_PER_JAR);
	const day = daysDone % DAYS_PER_JAR;
	const round = Math.floor(day / 10);
	const pads = Array.from({ length: 10 }, (_, i) => METALS[round + (i < day % 10 ? 1 : 0)]);
	return {
		jars,
		friend: FRIENDS[jars % FRIENDS.length],
		day,
		pads,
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
//#region shared/hop/play.ts
/** Replays a child's taps. A tap on a number that isn't one of the hop's glow-worms, or after the end, stops the replay: the browser never sends them. */
function replay(round, taps) {
	const hops = showRound(round);
	const answers = [];
	let hopsMade = 0;
	let mistakes = 0;
	let firstRight = 0;
	let triedThisHop = false;
	for (const { pick, ms } of taps) {
		const hop = hops[hopsMade];
		if (!hop) throw new Error("Taps after the round was done");
		if (!hop.choices.includes(pick)) throw new Error(`${pick} isn't a glow-worm on hop ${hopsMade}`);
		const right = pick === hop.answer;
		if (!triedThisHop) {
			answers.push({
				key: hop.key,
				correct: right,
				ms
			});
			if (right && thoughtOf(ms)) firstRight++;
		}
		triedThisHop = true;
		if (right) {
			hopsMade++;
			triedThisHop = false;
		} else mistakes++;
	}
	return {
		hopsMade,
		mistakes,
		firstRight,
		done: hopsMade === hops.length && hops.length === 10,
		answers
	};
}
/** Hops in a row, the latest first, whose first glow-worm was wrong: three bring the step labels back for the rest of the round (R6). */
var wrongFirstRun = (answers) => {
	let run = 0;
	for (let i = answers.length - 1; i >= 0 && !answers[i].correct; i--) run++;
	return run;
};
//#endregion
//#region src/games/hop/backend.ts
/** A refusal or failure, with words a child (or their teacher) can be shown. */
var HopError = class extends Error {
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
		throw new HopError(typeof r.body.error === "string" ? r.body.error : "Something went wrong. Please try again soon.", typeof r.body.code === "string" ? r.body.code : void 0);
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
//#region src/data/hop.ts
/**
* Hop's Glow-worm Pond's talking to the server (docs/HOP-PLAN.md, section 4). The `hop` server function keeps the pupil's
* pond, makes each challenge from their maths records and replays it. The preview uses the browser-only trial instead
* (trialBackend in src/games/hop/backend.ts). The teacher's parts are at the foot (Stage 4).
*/
/** The real school server. */
var liveHop = fromServer(async (body) => {
	return askGameFunction("hop", body, "The pond couldn’t be reached. Check the internet and try again.");
});
async function fetchHopSettings(classId) {
	const row = await readSettings(["hop_enabled", "hop_labels"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Hop’s Glow-worm Pond settings.");
	return {
		enabled: row.hop_enabled === true,
		labels: row.hop_labels !== false
	};
}
var fetchHopEnabled = async (classId) => (await fetchHopSettings(classId)).enabled;
/** Saves one setting or both (teacher_set_hop leaves out the other). */
async function saveHopSetting(change, classId) {
	const { error } = await supabase.rpc("teacher_set_hop", {
		enabled: change.enabled ?? null,
		labels: change.labels ?? null,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
/** The teacher's Games table line for a class. */
async function fetchHopClass(classId) {
	const data = await juniorClass(classId, "hop");
	if (!data) throw new FriendlyError("We couldn’t load Hop’s Glow-worm Pond for this class.");
	return data;
}
/** One student's pond, or null if they haven't played. */
async function fetchHopStudent(student) {
	const { data, error } = await supabase.rpc("teacher_hop_student", { student });
	if (error) throw new FriendlyError("We couldn’t load Hop’s Glow-worm Pond for this student.");
	return data ?? null;
}
//#endregion
export { wordOf as _, liveHop as a, replay as c, FRIENDS as d, METALS as f, sisterHop as g, showRound as h, fetchHopStudent as i, wrongFirstRun as l, kindOfKey as m, fetchHopEnabled as n, saveHopSetting as o, pondAfter as p, fetchHopSettings as r, HopError as s, fetchHopClass as t, DAYS_PER_JAR as u };

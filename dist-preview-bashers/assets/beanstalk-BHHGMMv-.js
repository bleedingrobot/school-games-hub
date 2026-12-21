import { t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { tt as mastery } from "./ladder-DXE0-xb9.js";
import { t as seeded } from "./seededRandom-BjQa-DaJ.js";
import { t as askGameFunction } from "./gameFunction-CDIvCaCG.js";
import { a as hasNearMiss, o as kindByUnits, t as juniorClass, u as unitsOff } from "./juniorClasses-Dg4bTUHZ.js";
import { t as slipsOf } from "./slips-Bcb8RzFk.js";
import { n as ROUND_OF_TEN, r as helpWithSetting } from "./help-yJkDNexp.js";
/**
* What each beanstalk's pairs add up to, in turn: Kiwi 10, then bonds to 20, tūī 100, kererū 1000, then round again
* (James, 4 Nov 2026; 20 added by maths review R8, 7 Nov 2026).
*/
var TARGETS = [
	10,
	20,
	100,
	1e3
];
var isTarget = (n) => TARGETS.includes(n);
/** What one dot on a leaf is worth: 1 on the 10 and 20 beanstalks (20 has two ten-frames), 10 on the 100 and 100 on the 1000. */
var unitOf = (target) => target === 20 ? 1 : target / 10;
/**
* The missing leaf (R8): on these goes (counting from 0) one leaf of a pair is already picked and the child taps the one
* that is missing, "7 + ? = 10". Only the screen changes: the taps are the same two leaves, so the server replays them as usual.
* The 3rd, 5th and 7th goes (S22): never the last, where only two leaves float and a guess is right, and never in the short
* second tray of older pairs. At least three leaves float on each, so there are wrong choices to think about.
*/
var MISSING_GOES = [
	2,
	4,
	6
];
var isMissingGo = (pairsMade) => MISSING_GOES.includes(pairsMade);
/** Seeds are whole numbers from 0 up to 2^31 - 1, the range the hub's random generator handles exactly. */
var MAX_SEED = 2147483647;
var isSeed = (n) => Number.isInteger(n) && n >= 0 && n <= 2147483647;
/** What the pair holding this leaf adds up to. */
var targetOf = (round, leaf) => round.pairTargets?.[leaf >> 1] ?? round.target;
/** 1+9 to 5+5: the pairs a leaf can show (0+10 is left out, as a leaf with no dots is no help at this age). */
var SMALL_PARTS = [
	1,
	2,
	3,
	4,
	5
];
function makeRound(seed, target = 10) {
	if (!isSeed(seed)) throw new RangeError(`Bad seed ${seed}`);
	if (!isTarget(target)) throw new RangeError(`Bad target ${target}`);
	const random = seeded(seed);
	random();
	random();
	if (target === 20) return {
		seed,
		target,
		leaves: leavesTo20(random)
	};
	const pool = [...SMALL_PARTS, ...SMALL_PARTS.slice(0, 4)];
	while (pool.length < 10) pool.push(SMALL_PARTS[Math.floor(random() * 4)]);
	for (let i = pool.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[pool[i], pool[j]] = [pool[j], pool[i]];
	}
	const step = target / 10;
	return {
		seed,
		target,
		leaves: pool.flatMap((a) => random() < .5 ? [a, 10 - a] : [10 - a, a]).map((n) => n * step)
	};
}
/**
* Bonds to 20 (R8): the pairs 1 + 19 to 9 + 11, each once, and a tenth that is one more of them. 10 + 10 is left out (two
* equal leaves are too easy, like 5 + 5), and 0 + 20 as 0 + 10 is. The leaves are the numbers themselves, so 11 to 19 turn up.
*/
function leavesTo20(random) {
	const pool = [
		1,
		2,
		3,
		4,
		5,
		6,
		7,
		8,
		9
	];
	pool.push(1 + Math.floor(random() * 9));
	for (let i = pool.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[pool[i], pool[j]] = [pool[j], pool[i]];
	}
	return pool.flatMap((a) => random() < .5 ? [a, 20 - a] : [20 - a, a]);
}
/**
* The fact a pair practises, for the maths records, smaller number first: `bond10:3+7`, `bond20:7+13`, `bond100:30+70` and
* `bond1000:300+700`. `n` is a number of the pair itself (30, not 3). The 100 and 1000 pairs count towards the same skills as the
* older `bond100:tens` and `bond1000:hundreds` (shared/maths/skillPacks/bondPairs.ts), which are still kept.
*/
var bondKey = (n, target = 10) => {
	if (target === 20) {
		const lo = Math.min(n, 20 - n);
		return `bond20:${lo}+${20 - lo}`;
	}
	if (target === 100 || target === 1e3) {
		const lo = Math.min(n, target - n);
		return `bond${target}:${lo}+${target - lo}`;
	}
	const lo = Math.min(n, 10 - n);
	return `bond10:${lo}+${10 - lo}`;
};
/** The records a sum's pairs use (the ones its right pairs are scored against), for "is this sum secure?". */
var factKeys = (target) => target === 10 ? [
	1,
	2,
	3,
	4,
	5
].map((n) => bondKey(n)) : target === 20 ? [
	1,
	2,
	3,
	4,
	5,
	6,
	7,
	8,
	9
].map((n) => bondKey(n, 20)) : [
	1,
	2,
	3,
	4,
	5
].map((n) => bondKey(n * target / 10, target));
/** The older record that stands in for a pair with none of its own yet: one key for the whole 100 or 1000 sum (null for 10 and 20). */
var oldKeyOf = (target) => target === 100 ? "bond100:tens" : target === 1e3 ? "bond1000:hundreds" : null;
/** The leaves floating: those of the pairs that have come in, less the ones already paired. */
var floating = (inPlay, used) => inPlay.flatMap((k) => [2 * k, 2 * k + 1]).filter((i) => !used.has(i));
var mistakeKind = (total, target) => kindByUnits(unitsOff(total, target, unitOf(target)), {
	one: target === 10 || target === 20 ? "close" : "digit",
	over: "over",
	under: "under"
});
/**
* Brings in waiting pairs while there is room and neither of a pair's numbers is floating. `inPlay` (pairs that have
* come in) grows; the leaves floating are theirs, less the `used` ones. Pairs come in order, except that the pair which
* fills the tray is the first free one that gives it a near miss (a 3 with a 6, say), so every tray of six has one; if
* none does, the tray waits at four leaves (maths review R5).
* Server and browser both get this from the taps, through `replay`.
*/
function letIn(round, inPlay, used) {
	const floatingNow = () => floating(inPlay, used);
	const free = (numbers, tray) => (k) => !inPlay.includes(k) && targetOf(round, 2 * k) === tray && !numbers.includes(round.leaves[2 * k]) && !numbers.includes(round.leaves[2 * k + 1]);
	while (floatingNow().length < 6) {
		const now = floatingNow();
		const numbers = now.map((i) => round.leaves[i]);
		const notIn = Array.from({ length: 10 }, (_, k) => k).filter((k) => !inPlay.includes(k));
		if (!notIn.length) return;
		const tray = now.length ? targetOf(round, now[0]) : targetOf(round, 2 * notIn[0]);
		const waiting = notIn.filter(free(numbers, tray));
		if (!waiting.length) return;
		if (!(numbers.length + 2 >= 6)) {
			inPlay.push(waiting[0]);
			continue;
		}
		const tempting = waiting.find((k) => hasNearMiss([
			...numbers,
			round.leaves[2 * k],
			round.leaves[2 * k + 1]
		], tray, unitOf(tray)));
		if (tempting === void 0) return;
		inPlay.push(tempting);
	}
}
/** Goes in a row, the latest first, whose first tap was wrong: three bring full dots back for the rest of the round (R6). */
var wrongFirstRun = (answers) => {
	let run = 0;
	for (let i = answers.length - 1; i >= 0 && !answers[i].correct; i--) run++;
	return run;
};
/** A pair of leaves the same either way round, so a tried pair is found whichever leaf was tapped first. */
var pairId = (a, b) => a < b ? `${a}-${b}` : `${b}-${a}`;
/** Replays a child's taps. Taps on leaves not floating (or the same leaf twice) stop the replay: the browser never sends them. */
function replay(round, taps) {
	const used = /* @__PURE__ */ new Set();
	const answers = [];
	const tried = [];
	const inPlay = [];
	letIn(round, inPlay, used);
	let pairsMade = 0;
	let wrongInGo = 0;
	let shown = 0;
	const slipGoes = [];
	const totals = [];
	for (const { a, b, ms } of taps) {
		if (pairsMade === 10) throw new Error("Taps after the round was done");
		const now = floating(inPlay, used);
		if (a === b || !now.includes(a) || !now.includes(b)) throw new Error(`Leaves ${a} and ${b} aren't both floating`);
		const sum = targetOf(round, a);
		const right = round.leaves[a] + round.leaves[b] === sum;
		if (wrongInGo === 0) {
			answers.push({
				key: bondKey(round.leaves[a], sum),
				correct: right,
				ms
			});
			slipGoes.push({
				answer: sum,
				kindOf: (total) => mistakeKind(total, sum)
			});
		}
		totals.push({ pick: round.leaves[a] + round.leaves[b] });
		if (right) {
			used.add(a).add(b);
			pairsMade++;
			if (wrongInGo >= 2) shown++;
			wrongInGo = 0;
			letIn(round, inPlay, used);
		} else {
			wrongInGo++;
			if (!tried.includes(pairId(a, b))) tried.push(pairId(a, b));
		}
	}
	return {
		pairsMade,
		mistakes: taps.length - pairsMade,
		done: pairsMade === 10,
		onScreen: floating(inPlay, used),
		answers,
		tried,
		wrongInGo,
		shown,
		slips: slipsOf(slipGoes, totals)
	};
}
/**
* A "sister" of a go for "Now you try one like it" (S32 part 6): a different leaf on screen that has a partner on screen, so the
* child finds the partner of that leaf instead of the one just shown. It leaves out the leaf the look was about and its
* partner's number (those are what "Let's look together" just showed), and any leaf with no partner floating. Every
* floating leaf of a tray is a number the voice list already holds ("7 and what make 10?"). The pair the child then taps is
* a real pair, so the server replays it as usual (taps are only leaf pairs). `floatingLeaves` are the leaves on screen, by index.
* Null if no other pair floats: the go then asks for the same leaf's partner again.
*/
function sisterLeaf(round, floatingLeaves, anchor) {
	const sum = targetOf(round, anchor);
	const n = round.leaves[anchor];
	const hasPartner = (i) => floatingLeaves.some((j) => j !== i && round.leaves[i] + round.leaves[j] === targetOf(round, i));
	const options = floatingLeaves.filter((i) => i !== anchor && targetOf(round, i) === sum && round.leaves[i] !== n && round.leaves[i] !== sum - n && hasPartner(i));
	if (options.length === 0) return null;
	const random = seeded((round.seed + 15485863 + 31 * anchor + 7 * floatingLeaves.length) % MAX_SEED);
	random();
	random();
	return options[Math.floor(random() * options.length)];
}
var METALS = [
	"green",
	"bronze",
	"silver",
	"gold"
];
/** Ten leaves, three changes each: thirty finished days to a Golden Egg. */
var DAYS_PER_EGG = 10 * (METALS.length - 1);
/** Who is stuck on top of each beanstalk, in order: Kiwi first, then a new New Zealand friend after each egg (James, 4 Nov 2026). */
var FRIENDS = [
	"kiwi",
	"tui",
	"kereru",
	"weta",
	"ruru",
	"takahe"
];
/**
* The sum a child is on (S21): their saved stage, not the calendar. The calendar only gives eggs and friends now.
* Back-fill for children saved before stages: the stage the egg count had them on.
*/
var stageTarget = (p) => TARGETS[p.stage];
var stageForEggs = (eggs) => eggs % TARGETS.length;
var HELP_LEVELS = [
	"full",
	"small",
	"none"
];
var dotsFor = (help) => HELP_LEVELS[help];
/** The dots a child sees: their own help, unless the teacher turned the dots off for the class (then none). */
var shownDots = (help, teacherDots) => helpWithSetting(dotsFor(help), teacherDots ? "fade" : "off", {
	always: "full",
	off: "none"
});
var wholeCount = (n) => {
	if (!Number.isInteger(n) || n < 0) throw new RangeError(`Bad day count ${n}`);
	return n;
};
function stalkAfter(daysDone) {
	const eggs = Math.floor(wholeCount(daysDone) / DAYS_PER_EGG);
	const day = daysDone % DAYS_PER_EGG;
	const round = Math.floor(day / 10);
	const leaves = Array.from({ length: 10 }, (_, i) => METALS[round + (i < day % 10 ? 1 : 0)]);
	return {
		eggs,
		friend: FRIENDS[eggs % FRIENDS.length],
		day,
		leaves
	};
}
/** Goes of each kind in a round: 7 pairs and 3 missing-leaf goes (round.ts: MISSING_GOES). */
var GOES_OF_KIND = {
	pair: 10 - MISSING_GOES.length,
	missing: MISSING_GOES.length
};
Math.ceil(.8 * GOES_OF_KIND.pair), Math.floor(.4 * GOES_OF_KIND.pair), ROUND_OF_TEN.goodToFade, Math.ceil(.8 * GOES_OF_KIND.missing), Math.floor(.4 * GOES_OF_KIND.missing), ROUND_OF_TEN.goodToFade;
/** 70 percent of a sum's facts in box 2 or more makes it secure (the rule the teacher's skill map uses). */
var SECURE_SHARE = .7;
/** Is at least 70 percent of this sum's facts secure (box 2 or more) in these records? */
function sumSecure(facts, target) {
	const keys = factKeys(target);
	const byKey = new Map(facts.map((f) => [f.key, f]));
	const old = oldKeyOf(target);
	const oldSecure = old !== null && ["secure", "fluent"].includes(mastery(byKey.get(old)));
	const isSecure = (k) => ["secure", "fluent"].includes(mastery(byKey.get(k))) || oldSecure && mastery(byKey.get(k)) === "not-tried";
	return keys.filter(isSecure).length / keys.length >= SECURE_SHARE;
}
//#endregion
//#region src/games/beanstalk/backend.ts
/**
* What the game asks of the server: the four calls of the `beanstalk` function (shared/beanstalk/server.ts). The real
* school server is reached through src/data/beanstalk.ts; the trial backend below runs the very same rules in this
* browser for the preview. `fromServer` turns either one's replies into what the screens use.
*/
/** A refusal or failure, with words a child (or their teacher) can be shown. */
var BeanstalkError = class extends Error {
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
		throw new BeanstalkError(typeof r.body.error === "string" ? r.body.error : "Something went wrong. Please try again soon.", typeof r.body.code === "string" ? r.body.code : void 0);
	}
	return {
		load: async () => {
			const s = await ask({ action: "load" });
			s.seen ??= [];
			s.helpMissing ??= s.help;
			if (s.stage === void 0) return {
				...s,
				stage: stageForEggs(Math.floor(s.daysDone / DAYS_PER_EGG)),
				stageDays: s.daysDone % DAYS_PER_EGG
			};
			return s;
		},
		choose: async (child) => void await ask({
			action: "choose",
			child
		}),
		start: async () => {
			const r = await ask({ action: "start" });
			if (r.round) return {
				seed: r.seed,
				round: r.round
			};
			const { stage, daysDone } = await ask({ action: "load" });
			return {
				seed: r.seed,
				round: makeRound(r.seed, stageTarget({ stage: stage ?? stageForEggs(Math.floor(daysDone / DAYS_PER_EGG)) }))
			};
		},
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
//#region src/data/beanstalk.ts
/**
* Kiwi's Beanstalk's talking to the server (docs/BEANSTALK-PLAN.md, section 5). The `beanstalk` server function keeps the
* pupil's beanstalk and replays every challenge. The preview uses the browser-only trial instead (trialBackend in
* src/games/beanstalk/backend.ts).
*/
/** The real school server. */
var liveBeanstalk = fromServer(async (body) => {
	return askGameFunction("beanstalk", body, "The beanstalk couldn’t be reached. Check the internet and try again.");
});
async function fetchBeanstalkSettings(classId) {
	const row = await readSettings(["beanstalk_enabled", "beanstalk_dots"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Kiwi’s Beanstalk settings.");
	return {
		enabled: row.beanstalk_enabled === true,
		dots: row.beanstalk_dots !== false
	};
}
var fetchBeanstalkEnabled = async (classId) => (await fetchBeanstalkSettings(classId)).enabled;
/** Saves one setting or both (teacher_set_beanstalk leaves out the other). */
async function saveBeanstalkSetting(change, classId) {
	const { error } = await supabase.rpc("teacher_set_beanstalk", {
		enabled: change.enabled ?? null,
		dots: change.dots ?? null,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
/** The teacher's Games table line for a class. */
async function fetchBeanstalkClass(classId) {
	const data = await juniorClass(classId, "beanstalk");
	if (!data) throw new FriendlyError("We couldn’t load Kiwi’s Beanstalk for this class.");
	return data;
}
/** One student's finished days, dots help (0 full, 1 small, 2 none) and stage (the sum they are on), or null if they haven't played. */
async function fetchBeanstalkStudent(student) {
	const { data, error } = await supabase.rpc("teacher_beanstalk_student", { student });
	if (error) throw new FriendlyError("We couldn’t load Kiwi’s Beanstalk for this student.");
	const row = data ?? null;
	return row && {
		...row,
		stage: row.stage ?? stageForEggs(Math.floor(row.daysDone / DAYS_PER_EGG))
	};
}
//#endregion
export { unitOf as C, targetOf as S, isMissingGo as _, liveBeanstalk as a, replay as b, DAYS_PER_EGG as c, dotsFor as d, shownDots as f, TARGETS as g, sumSecure as h, fetchBeanstalkStudent as i, FRIENDS as l, stalkAfter as m, fetchBeanstalkEnabled as n, saveBeanstalkSetting as o, stageTarget as p, fetchBeanstalkSettings as r, BeanstalkError as s, fetchBeanstalkClass as t, METALS as u, mistakeKind as v, wrongFirstRun as w, sisterLeaf as x, pairId as y };

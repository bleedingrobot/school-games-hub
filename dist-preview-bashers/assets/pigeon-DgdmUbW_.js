import { t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { O as EARLY_FACTS } from "./ladder-DXE0-xb9.js";
import { t as seeded } from "./seededRandom-BjQa-DaJ.js";
import { t as askGameFunction } from "./gameFunction-CDIvCaCG.js";
import { i as atMostShareTell, l as tagWrongs, n as thoughtOf, t as juniorClass } from "./juniorClasses-Dg4bTUHZ.js";
import { n as ROUND_OF_TEN, t as HELP_SETTINGS } from "./help-yJkDNexp.js";
import { n as daysPerReward, t as arcAfter } from "./dayArc-D4VWiOnm.js";
import { t as sisterNumber } from "./sister-BibWA0FC.js";
/** Where a tap lands on the line, in parts of this many (1000 = permille). */
var TAP_SCALE = 1e3;
/** A tap's greatest card number (the long branch is 1000). */
var MAX_NUMBER = 1e3;
/** Numbers over this share of the line count as "big" for the squash check. */
var BIG_SHARE = .7;
//#endregion
//#region shared/pigeon/round.ts
/**
* One day's challenge at Pigeon's Number Line (docs/PIGEON-PLAN.md): ten goes on a branch, each a number to place, read or
* compare on a line from 0 to 100 (later 0 to 1000). The facts are the hub's shared number-line keys
* (`place100:t30`, `read100:n63`, `tens100:+63`, `near10:h65`, `zoom:40-50:47`, `place1000:h300`... in
* shared/maths/skillPacks/earlyFacts.ts, ladder skills `number-line-100`, `ten-more-less`, `number-line-1000`). The key says
* the number and the line; the *kind* of go (place it, read it, ten more, nearest ten) comes from the key's family.
*
* Two things move separately, both from the child's own challenges and both kept by the server:
* - the **step**: 1 Tens on the branch, 2 Read the arrow, 3 Place any number, 4 Ten more, ten less, 5 Which ten is closer,
*   6 Zoom in, 7 The long branch. Passed after two good challenges (8 or more of 10 right at the first tap). Never drops back.
* - the **help level**: 5 every number marked on the branch, down to 0 the two ends only (see `marksFor`).
*/
var STEPS = [
	{
		step: 1,
		name: "Tens on the branch"
	},
	{
		step: 2,
		name: "Read the arrow"
	},
	{
		step: 3,
		name: "Place any number"
	},
	{
		step: 4,
		name: "Ten more, ten less"
	},
	{
		step: 5,
		name: "Which ten is closer?"
	},
	{
		step: 6,
		name: "Zoom in"
	},
	{
		step: 7,
		name: "The long branch"
	}
];
var stepName = (step) => STEPS[step - 1].name;
var familyKeys = (name) => EARLY_FACTS.families[name].keys;
var placeKeys = familyKeys("place100");
var nearKeys = familyKeys("near10");
/** The keys each step asks as its own (the halfway numbers of step 5 come later, see `poolFor`). */
var STEP_KEYS = {
	1: placeKeys.filter((k) => k.startsWith("place100:t")),
	2: familyKeys("read100"),
	3: placeKeys.filter((k) => k.startsWith("place100:n")),
	4: familyKeys("tens100"),
	5: nearKeys,
	6: familyKeys("zoom"),
	7: [
		...familyKeys("place1000"),
		...familyKeys("read1000"),
		...familyKeys("near100")
	]
};
/** Every key the game can ask. */
var KEYS = [...new Set(Object.values(STEP_KEYS).flat())];
var isTensTarget = (key) => /^place(100|1000):[th]\d+$/.test(key);
/** The kind of go a key is. Zoom keys are placed or read, by the round (see `GoPlan.kind`). */
function kindOfKey(key) {
	switch (/^([a-z0-9]+):/.exec(key)?.[1]) {
		case "place100":
		case "place1000": return "place";
		case "read100":
		case "read1000": return "read";
		case "tens100": return "tens";
		case "near10":
		case "near100": return "near";
		case "zoom": return "zoom";
		default: return null;
	}
}
var keyNumber = (key) => Number(/(\d+)$/.exec(key)[1]);
var keyLine = (key) => key.includes("1000") || key.startsWith("near100:") ? MAX_NUMBER : 100;
({ ...ROUND_OF_TEN });
var MAX_SEED = 2147483647;
var isLevel = (n) => Number.isInteger(n) && n >= 0 && n <= 5;
var shuffle = (items, random) => {
	const out = [...items];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
};
/** What a go on this key is. Zoom keys alternate: an odd number is placed, an even one read. */
function kindFor(key) {
	const k = kindOfKey(key);
	if (k === "zoom") return keyNumber(key) % 2 === 1 ? "place" : "read";
	return k;
}
var reverse = (n) => n >= 10 && n < 100 && n % 10 !== 0 ? Number(String(n).split("").reverse().join("")) : null;
/** Wrong cards for a read go or a ten more or less go: named slips first, then plain neighbours; at most two cards share the answer's last digit. */
function wrongCards(answer, n, kind, max, random) {
	const s1 = max === 1e3 ? 10 : 1;
	const s10 = max === 1e3 ? 100 : 10;
	const slips = kind === "tens" ? [
		[answer + (answer > n ? -2 * s10 : 2 * s10), "ten"],
		[answer + s1, "one"],
		[answer - s1, "one"],
		[n + (answer > n ? -s10 : s10), "mirror"],
		[n + (answer > n ? s10 : -s10) + s1, "one"]
	] : [
		[reverse(answer), "reverse"],
		[answer + s10, "ten"],
		[answer - s10, "ten"],
		[max - answer, "mirror"],
		[answer + s1, "one"],
		[answer - s1, "one"]
	];
	const spare = [
		2,
		-2,
		3,
		-3,
		5,
		-5,
		11,
		-11,
		20,
		-20
	].map((d) => answer + d * s1);
	const pool = [...slips, ...spare.map((x) => [x, "one"])];
	const ok = (x) => x !== null && x >= 1 && x <= max && x !== answer;
	const kinds = /* @__PURE__ */ new Map();
	for (const [x, slip] of pool) if (ok(x) && !kinds.has(x)) kinds.set(x, slip);
	const order = [...kinds.keys()];
	const named = order.slice(0, slips.length);
	const plain = shuffle(order.slice(slips.length), random);
	const chosen = [];
	const tell = (x) => max >= 1e3 ? Math.floor(x / 10) % 10 : x % 10;
	for (const x of [...named, ...plain]) {
		if (chosen.length === 3) break;
		if (atMostShareTell(answer, [...chosen, x], tell, 2)) chosen.push(x);
	}
	return tagWrongs(chosen, (x) => kinds.get(x) ?? null);
}
/** How far a tap may be from the number: a twentieth of the line (a thirtieth for a ten or hundred), 2 on a lens ten wide. */
function toleranceOf(key, lo, hi, lens) {
	const width = hi - lo;
	if (lens && width <= 10) return 2;
	return Math.floor(width / (isTensTarget(key) ? 30 : 20));
}
/** A go made again from its plan, with its cards fixed by the seed. Null when the plan isn't one the game could make. */
function showGo(round, index, plan) {
	if (!KEYS.includes(plan.key)) return null;
	return buildGo(round, index, plan);
}
/** The go-building code behind `showGo`, without the check that the key is one the game asks (a sister go's key is made, see `sisterGo`). */
function buildGo(round, index, plan) {
	if (!isLevel(plan.l) || !kindOfKey(plan.key)) return null;
	const fam = kindOfKey(plan.key);
	if (kindFor(plan.key) !== plan.kind && !(fam === "zoom" && ["place", "read"].includes(plan.kind))) return null;
	const n = keyNumber(plan.key);
	const random = seeded((round.seed + 7919 * (index + 1)) % MAX_SEED);
	random();
	random();
	const max = keyLine(plan.key);
	let lens = null;
	let lo = 0;
	let hi = max;
	if (fam === "zoom") {
		const m = /zoom:(\d+)-(\d+):/.exec(plan.key);
		lens = {
			lo: Number(m[1]),
			hi: Number(m[2])
		};
		({lo, hi} = lens);
	}
	const base = {
		...plan,
		n,
		lo,
		hi,
		max,
		lens,
		tens: isTensTarget(plan.key),
		step10: 0,
		posts: null,
		choices: [],
		wrongs: [],
		tol: 0,
		answer: n
	};
	if (plan.kind === "place") return {
		...base,
		tol: toleranceOf(plan.key, lo, hi, lens !== null)
	};
	if (plan.kind === "near") {
		const size = max === 1e3 ? 100 : 10;
		const low = Math.floor(n / size) * size;
		const posts = [low, low + size];
		const answer = n - low >= size / 2 ? posts[1] : posts[0];
		const start = Math.max(0, Math.min(low - size * Math.floor(random() * 3), max - 3 * size));
		const choices = [
			0,
			1,
			2,
			3
		].map((i) => start + i * size);
		const other = answer === posts[0] ? posts[1] : posts[0];
		const wrongs = choices.filter((c) => c !== answer).map((c) => ({
			n: c,
			kind: c === other ? "near" : "ten"
		}));
		return {
			...base,
			answer,
			posts,
			choices,
			wrongs
		};
	}
	const answer = plan.kind === "tens" ? n + (plan.key.includes("+") ? 10 : -10) : n;
	const step10 = plan.kind === "tens" ? plan.key.includes("+") ? 10 : -10 : 0;
	const wrongs = wrongCards(answer, n, plan.kind, Math.max(max, answer), random);
	if (wrongs.length < 3) return null;
	const choices = [answer, ...wrongs.map((w) => w.n)].sort((a, b) => a - b);
	return {
		...base,
		answer,
		step10,
		choices,
		wrongs
	};
}
function sisterSpec(key) {
	const m = /^([a-z0-9]+):(.+)$/.exec(key);
	if (!m) return null;
	const [, fam, rest] = m;
	const no = () => false;
	switch (fam) {
		case "place100":
		case "read100": return rest[0] === "t" ? {
			base: 0,
			unit: 10,
			min: 10,
			max: 90,
			make: (n) => `${fam}:t${n}`,
			skip: no
		} : {
			base: 0,
			unit: 1,
			min: 11,
			max: 99,
			make: (n) => `${fam}:n${n}`,
			skip: (n) => n % 10 === 0
		};
		case "place1000":
		case "read1000": return rest[0] === "h" ? {
			base: 0,
			unit: 100,
			min: 100,
			max: 900,
			make: (n) => `${fam}:h${n}`,
			skip: no
		} : {
			base: 0,
			unit: 10,
			min: 110,
			max: 990,
			make: (n) => `${fam}:n${n}`,
			skip: (n) => n % 100 === 0
		};
		case "tens100": {
			const sign = rest[0] === "-" ? "-" : "+";
			return {
				base: 0,
				unit: 1,
				min: 11,
				max: sign === "+" ? 90 : 100,
				make: (n) => `${fam}:${sign}${n}`,
				skip: no
			};
		}
		case "near10": return rest[0] === "h" ? {
			base: 5,
			unit: 10,
			min: 5,
			max: 95,
			make: (n) => `${fam}:h${n}`,
			skip: no
		} : {
			base: 0,
			unit: 1,
			min: 1,
			max: 99,
			make: (n) => `${fam}:n${n}`,
			skip: (n) => n % 5 === 0
		};
		case "near100": return rest[0] === "h" ? {
			base: 50,
			unit: 100,
			min: 150,
			max: 950,
			make: (n) => `${fam}:h${n}`,
			skip: no
		} : {
			base: 0,
			unit: 10,
			min: 110,
			max: 990,
			make: (n) => `${fam}:n${n}`,
			skip: (n) => n % 50 === 0
		};
		case "zoom": {
			const z = /^(\d+)-(\d+):\d+$/.exec(rest);
			if (!z) return null;
			const [lo, hi] = [Number(z[1]), Number(z[2])];
			const unit = hi - lo <= 10 ? 1 : 10;
			return {
				base: 0,
				unit,
				min: lo + unit,
				max: hi - unit,
				make: (n) => `zoom:${lo}-${hi}:${n}`,
				skip: no
			};
		}
		default: return null;
	}
}
/**
* The sister of a go, for "Now you try": the same kind of go on the same sort of key, with its number moved by one or two steps
* of the key's own size (1 for most, 10 for a ten key, 100 for a hundred key), inside the key's range, never the same answer or
* one of the go's wrong cards where the range allows. Built by the game's own go code, so its cards are self-consistent. It is
* local only: its key may not be one the game asks, so the server can never replay it. Null when no sister fits (the old redo is used).
*/
function sisterGo(round, index, go) {
	const spec = sisterSpec(go.key);
	if (!spec) return null;
	const { base, unit, min, max, make, skip } = spec;
	const toStep = (x) => (x - base) / unit;
	const blocked = [];
	for (let n = min; n <= max; n += unit) if (skip(n)) blocked.push(n);
	const hard = [go.n, ...blocked];
	const soft = [
		...hard,
		...go.choices,
		...go.choices.map((c) => c - go.step10)
	];
	const seed = (round.seed + 104729 * (index + 1)) % MAX_SEED;
	for (const [avoid, strict] of [
		[soft, true],
		[hard, true],
		[hard, false]
	]) {
		const rejected = [];
		for (let attempt = 0; attempt < 6; attempt++) {
			const step = sisterNumber(toStep(go.n), seed + attempt, {
				min: toStep(min),
				max: toStep(max),
				avoid: [...avoid, ...rejected].map(toStep)
			});
			if (step === null) break;
			const n = base + step * unit;
			const sister = buildGo(round, index + 10, {
				key: make(n),
				kind: go.kind,
				l: go.l
			});
			const same = strict && sister && go.kind !== "place" && sister.answer === go.answer;
			if (sister && sister.n !== go.n && !same && kindFor(sister.key) === go.kind) return sister;
			rejected.push(n);
		}
	}
	return null;
}
/** Every go of a round as shown. Throws if a saved round has a go the game can't make. */
function showRound(round) {
	return round.goes.map((plan, i) => {
		const go = showGo(round, i, plan);
		if (!go) throw new Error(`Go ${i} (${plan.key}) can't be made`);
		return go;
	});
}
/** Where a tap on `permille` (0 to 1000 along the go's line) lands as a number. */
var tapValue = (go, permille) => go.lo + (go.hi - go.lo) * permille / TAP_SCALE;
/** True when a place tap is within the go's tolerance of the number. */
var placeRight = (go, permille) => Math.abs(permille * (go.hi - go.lo) - (go.n - go.lo) * TAP_SCALE) <= go.tol * TAP_SCALE;
/**
* The numbers marked on a line at a help level (plan section 4): 5 every ten drawn big (not written) with the middle and the ends
* named and a small mark for every one (every hundred big on the long branch, a mark for every ten), 4 every ten drawn big with
* the middle and the ends named, 3 the tens as small marks with the middle and the ends named, 2 the middle and the ends named,
* 1 and 0 the two ends only. The child counts the marks to find a number: only the ends and the middle are written.
* `ticks` are unnamed small marks; `big` are unnamed big marks; `named` carry a number.
*/
function marksFor(level, lo, hi) {
	const width = hi - lo;
	const unit = width >= 500 ? 100 : width <= 10 ? 1 : width <= 100 ? 10 : width / 10;
	const every = (step) => Array.from({ length: Math.round(width / step) + 1 }, (_, i) => lo + i * step);
	const ends = [lo, hi];
	const mid = [
		lo,
		lo + width / 2,
		hi
	];
	if (level >= 5) return {
		named: mid,
		big: every(unit),
		ticks: unit >= 10 ? every(unit / 10) : []
	};
	if (level === 4) return {
		named: mid,
		big: every(unit),
		ticks: []
	};
	if (level === 3) return {
		named: mid,
		big: [],
		ticks: every(unit)
	};
	if (level === 2) return {
		named: mid,
		big: [],
		ticks: []
	};
	return {
		named: ends,
		big: [],
		ticks: []
	};
}
/**
* The picture for a go after some wrong taps (plan section 4, "Help inside one go"): the first wrong tap brings one level more
* (at level 0, level 3; at level 1 the Peek opens), the second brings every ten marked (the middle and the ends named), and the third leaves only the nearest
* cards, or for a place go a band round the number. The answer is never shown. When the child is struggling (the kit's STRUGGLE_GOES) it is always the full picture.
*/
function pictureFor(go, wrongTaps, tapped = [], struggling = false) {
	let level = go.l;
	let peekOpen = false;
	if (wrongTaps >= 2) level = 5;
	else if (wrongTaps === 1) {
		if (go.l === 0) level = 3;
		else if (go.l === 1) peekOpen = true;
		else level = Math.min(5, go.l + 1);
	}
	if (struggling) {
		level = 5;
		peekOpen = false;
	}
	let choices = go.choices;
	if (wrongTaps >= 3 && go.kind !== "place") {
		const other = go.choices.find((c) => c !== go.answer && !tapped.includes(c)) ?? go.choices.find((c) => c !== go.answer);
		choices = go.choices.filter((c) => c === go.answer || c === other);
	}
	let band = null;
	if (wrongTaps >= 3 && go.kind === "place") {
		const size = go.hi - go.lo <= 10 ? 5 : go.max === 1e3 && go.hi - go.lo > 200 ? 100 : 10;
		const low = Math.max(go.lo, Math.min(go.hi - size, Math.floor(go.n / size) * size));
		band = [low, low + size];
	}
	return {
		level,
		peekOpen,
		choices,
		band
	};
}
//#endregion
//#region shared/pigeon/progress.ts
/**
* The ten berry clusters on the great branch at Pigeon's Number Line: one cluster changes on each NZ day a child finishes
* the challenge, bronze for days 1 to 10, silver for 11 to 20 and gold for 21 to 30 (docs/PIGEON-PLAN.md). Days are counted,
* not dates, so a missed day loses nothing. Everything here comes from the count of finished days alone. The rules are the
* game kit's day arc (shared/kit/dayArc.ts), in Pigeon's words.
*/
var CLUSTERS = 10;
var METALS = [
	"green",
	"bronze",
	"silver",
	"gold"
];
/** Ten clusters, three changes each: thirty finished days to a Golden Berry Branch. */
var DAYS_PER_BRANCH = daysPerReward(CLUSTERS);
/** Who flies the branch, in order: Pigeon first, then a new friend's branch after each Golden Berry Branch. */
var FRIENDS = [
	"pigeon",
	"sparrow",
	"fantail",
	"bellbird",
	"parrot"
];
var FRIEND_NAMES = {
	pigeon: "Pigeon",
	sparrow: "Sparrow",
	fantail: "Fantail",
	bellbird: "Bellbird",
	parrot: "Parrot"
};
function branchAfter(daysDone) {
	const { rewards, friend, day, row, today } = arcAfter(daysDone, {
		items: CLUSTERS,
		base: "green",
		friends: FRIENDS
	});
	return {
		prizes: rewards,
		friend,
		day,
		clusters: row,
		today
	};
}
//#endregion
//#region shared/pigeon/play.ts
/** True when a tap is right for a go. A tap that can't be made on it (a card that isn't there) throws. */
function tapRight(go, pick) {
	if (go.kind === "place") {
		if (!Number.isInteger(pick) || pick < 0 || pick > 1e3) throw new Error(`${pick} isn't on the line`);
		return placeRight(go, pick);
	}
	if (!go.choices.includes(pick)) throw new Error(`${pick} isn't a card`);
	return pick === go.answer;
}
/** Replays a child's taps. A tap that couldn't be made, or one after the end, throws: the browser never sends them. */
function replay(round, taps) {
	const goes = showRound(round);
	const answers = [];
	const misses = [];
	const counted = /* @__PURE__ */ new Set();
	let goesDone = 0;
	let mistakes = 0;
	let firstRight = 0;
	const rightFirst = [];
	let triedThisGo = false;
	for (const { pick, ms } of taps) {
		const go = goes[goesDone];
		if (!go) throw new Error("Taps after the round was done");
		const right = tapRight(go, pick);
		if (!triedThisGo) {
			if (right && thoughtOf(ms)) firstRight++;
			rightFirst[goesDone] = right && thoughtOf(ms);
			if (!counted.has(go.key)) {
				answers.push({
					key: go.key,
					correct: right,
					ms
				});
				counted.add(go.key);
			}
			if (go.kind === "place") misses.push({
				key: go.key,
				n: go.n,
				max: go.max,
				off: Math.round(go.lo + (go.hi - go.lo) * pick / 1e3 - go.n)
			});
		}
		triedThisGo = true;
		if (right) {
			goesDone++;
			triedThisGo = false;
		} else mistakes++;
	}
	return {
		goesDone,
		mistakes,
		firstRight,
		rightFirst,
		done: goesDone === goes.length && goes.length === 10,
		answers,
		misses
	};
}
//#endregion
//#region src/games/pigeon/backend.ts
/** A refusal or failure, with words a child (or their teacher) can be shown. */
var PigeonError = class extends Error {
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
		throw new PigeonError(typeof r.body.error === "string" ? r.body.error : "Something went wrong. Please try again soon.", typeof r.body.code === "string" ? r.body.code : void 0);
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
//#region src/data/pigeon.ts
/**
* Pigeon’s Number Line’s talking to the server (docs/PIGEON-PLAN.md). The `pigeon` server function keeps the pupil's branch, makes
* each challenge from their maths records and replays it. The preview uses the browser-only trial instead (trialBackend
* in src/games/pigeon/backend.ts). The teacher's parts are at the foot.
*/
/** The real school server. */
var livePigeon = fromServer(async (body) => {
	return askGameFunction("pigeon", body, "The branch couldn’t be reached. Check the internet and try again.");
});
async function fetchPigeonSettings(classId) {
	const row = await readSettings(["pigeon_enabled", "pigeon_help"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Pigeon’s Number Line settings.");
	const help = HELP_SETTINGS.includes(row.pigeon_help) ? row.pigeon_help : "fade";
	return {
		enabled: row.pigeon_enabled === true,
		help
	};
}
var fetchPigeonEnabled = async (classId) => (await fetchPigeonSettings(classId)).enabled;
/** Saves one setting or both (teacher_set_pigeon leaves out the other). */
async function savePigeonSetting(change, classId) {
	const { error } = await supabase.rpc("teacher_set_pigeon", {
		enabled: change.enabled ?? null,
		help: change.help ?? null,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
/** The teacher's Games table line for a class. */
async function fetchPigeonClass(classId) {
	const data = await juniorClass(classId, "pigeon");
	if (!data) throw new FriendlyError("We couldn’t load Pigeon’s Number Line for this class.");
	return data;
}
/** One student's tree, or null if they haven't played. */
async function fetchPigeonStudent(student) {
	const { data, error } = await supabase.rpc("teacher_pigeon_student", { student });
	if (error) throw new FriendlyError("We couldn’t load Pigeon’s Number Line for this student.");
	return data ?? null;
}
//#endregion
export { BIG_SHARE as C, tapValue as S, marksFor as _, livePigeon as a, sisterGo as b, replay as c, FRIENDS as d, FRIEND_NAMES as f, kindOfKey as g, STEPS as h, fetchPigeonStudent as i, tapRight as l, branchAfter as m, fetchPigeonEnabled as n, savePigeonSetting as o, METALS as p, fetchPigeonSettings as r, PigeonError as s, fetchPigeonClass as t, DAYS_PER_BRANCH as u, pictureFor as v, stepName as x, showRound as y };

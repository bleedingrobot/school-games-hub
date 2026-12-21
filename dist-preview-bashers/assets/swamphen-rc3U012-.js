import { t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { O as EARLY_FACTS, lt as factKey } from "./ladder-DXE0-xb9.js";
import { t as seeded } from "./seededRandom-BjQa-DaJ.js";
import { t as askGameFunction } from "./gameFunction-CDIvCaCG.js";
import { i as atMostShareTell, l as tagWrongs, n as thoughtOf, t as juniorClass } from "./juniorClasses-Dg4bTUHZ.js";
import { n as ROUND_OF_TEN, t as HELP_SETTINGS } from "./help-yJkDNexp.js";
import { n as daysPerReward, t as arcAfter } from "./dayArc-D4VWiOnm.js";
import { t as sisterNumber } from "./sister-BibWA0FC.js";
//#region shared/kit/replay.ts
/** Replays a child's taps. A tap on a number that isn't one of the go's choices, or after the end, throws: the browser never sends them. */
function replayTaps(goes, taps, rules) {
	const answers = [];
	const counted = /* @__PURE__ */ new Set();
	let goesDone = 0;
	let mistakes = 0;
	let firstRight = 0;
	let triedThisGo = false;
	for (const { pick, ms } of taps) {
		const go = goes[goesDone];
		if (!go) throw new Error("Taps after the round was done");
		if (!go.choices.includes(pick)) throw new Error(`${pick} isn't a choice on go ${goesDone}`);
		const right = pick === go.answer;
		if (!triedThisGo) {
			if (right && (rules.minThinkMs === void 0 || ms >= rules.minThinkMs)) firstRight++;
			if (!rules.oncePerFact || !counted.has(go.key)) answers.push({
				key: go.key,
				correct: right,
				ms
			});
			counted.add(go.key);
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
		done: goesDone === goes.length && goes.length === rules.goesPerRound,
		answers
	};
}
/** An uneven garden's code adds this times its way of being uneven (1 last row short, 2 first row long). */
var UNEVEN = 1e3;
//#endregion
//#region shared/swamphen/round.ts
/**
* One day's challenge at Swamp Hen's Reed Rows (docs/SWAMPHEN-PLAN.md): ten goes in the reed garden, each an array of shoots in
* neat rows. The facts are the hub's shared equal-rows keys (`rows:4x6`, `turn:3x5`, `share:24/4`, `cut:6x7`, `which:3x5` in
* shared/maths/skillPacks/earlyFacts.ts, ladder skills `equal-rows`, `arrays-turn`, `sharing-rows`, `cut-arrays`); every go that
* is a times fact also records the plain times-table key (`mul:4x6`). The key says the numbers; the *kind* of go (equal rows or
* not, plant it, under the mat, turn it, which garden, share it, cut it, one row short) comes from the key and its step.
*
* Two things move separately, both from the child's own challenges and both kept by the server:
* - the **step**: the nine steps in STEPS (plan of 18 Nov 2026). Passed after three good challenges (8 or more of 10 right at
*   the first tap); two hard ones in a row (4 or fewer) take the child back one step.
* - the **help level**: 5 every row a shade with the running total, down to 0 the sum only (see `viewFor`).
*/
/**
* The ladder (plan of 18 Nov 2026, after research on how children come to multiply): equal groups first, then counting the
* rows in 2s, 10s and 5s, sharing by dealing, turning small arrays, rows of 3 and 4, the mat over facts the child knows, and
* last, behind the Big Garden gate, the 6s to 9s built from facts they know.
*/
var STEPS = [
	{
		step: 1,
		name: "Equal rows",
		kinds: ["equal"]
	},
	{
		step: 2,
		name: "Rows of 2",
		kinds: ["plant"]
	},
	{
		step: 3,
		name: "Rows of 10 and 5",
		kinds: ["plant"]
	},
	{
		step: 4,
		name: "Share them out",
		kinds: ["share"]
	},
	{
		step: 5,
		name: "Turn the garden",
		kinds: ["turn", "which"]
	},
	{
		step: 6,
		name: "Rows of 3 and 4",
		kinds: ["plant"]
	},
	{
		step: 7,
		name: "Under the mat",
		kinds: ["mat"]
	},
	{
		step: 8,
		name: "Big Garden: 6 and 7 rows",
		kinds: ["cut"]
	},
	{
		step: 9,
		name: "Big Garden: 8 and 9 rows",
		kinds: ["short", "cut"]
	}
];
var stepName = (step) => STEPS[step - 1].name;
var isBigGarden = (step) => step >= 8;
var familyKeys = (name) => EARLY_FACTS.families[name].keys;
var rowsKeys = familyKeys("rows");
var cutKeys = familyKeys("cut");
/** The two numbers in a key ("rows:4x6" gives 4 and 6, "share:24/4" gives 24 and 4). */
var keyPair = (key) => {
	const m = /(\d+)[x/](\d+)$/.exec(key);
	return [Number(m[1]), Number(m[2])];
};
/** "Which garden has equal rows?": small gardens, 2 to 5 rows of 2 to 5, 12 shoots or fewer. Not a times fact: never recorded. */
var EQUAL_KEYS = [
	2,
	3,
	4,
	5
].flatMap((r) => [
	2,
	3,
	4,
	5
].filter((c) => r * c <= 12).map((c) => `equal:${r}x${c}`));
var inRow = (sizes) => (key) => sizes.includes(keyPair(key)[1]);
var smallTurn = (key) => {
	const [a, b] = keyPair(key);
	return a <= 5 && b <= 5 && a * b <= 15;
};
/** The keys each step asks as its own. */
var STEP_KEYS = {
	1: EQUAL_KEYS,
	2: rowsKeys.filter(inRow([2])),
	3: rowsKeys.filter(inRow([10, 5])),
	4: familyKeys("share").filter((k) => [2, 5].includes(keyPair(k)[1]) && keyPair(k)[0] <= 20),
	5: [...familyKeys("turn"), ...familyKeys("which")].filter(smallTurn),
	6: rowsKeys.filter(inRow([3, 4])),
	7: rowsKeys.filter(inRow([
		2,
		3,
		4,
		5,
		10
	])),
	8: cutKeys.filter((k) => [6, 7].includes(keyPair(k)[0]) && keyPair(k)[1] <= 5),
	9: cutKeys.filter((k) => [8, 9].includes(keyPair(k)[0]) && keyPair(k)[1] <= 5)
};
/**
* Every key the game can replay: every key of its fact families (a challenge started on the old ladder still finishes) and the
* equal-rows keys. The keys a step asks are in STEP_KEYS.
*/
var KEYS = [.../* @__PURE__ */ new Set([...EQUAL_KEYS, ...[
	"rows",
	"turn",
	"which",
	"share",
	"cut"
].flatMap(familyKeys)])];
/** The kinds of go a key can be: rows are planted or under the mat (by the step), the rest one kind each. */
function kindsOfKey(key) {
	switch (/^([a-z]+):/.exec(key)?.[1]) {
		case "equal": return ["equal"];
		case "rows": return ["plant", "mat"];
		case "turn": return ["turn"];
		case "which": return ["which"];
		case "share": return ["share"];
		case "cut": return [keyPair(key)[0] === 9 ? "short" : "cut"];
		default: return [];
	}
}
/** The plain times-table key a go also records, or null for sharing, turning and equal rows (none states a total to find). */
function mulKeyOf(key) {
	if (key.startsWith("share:") || key.startsWith("turn:") || key.startsWith("equal:")) return null;
	const [a, b] = keyPair(key);
	return factKey(a, b);
}
/** Equal-rows goes are about seeing equal groups, not a fact to remember: they are left out of the maths records. */
var isRecorded = (key) => !key.startsWith("equal:");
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
/** True when every lane has the same, non-zero number of shoots: the shares are fair. */
var fairShare = (lanes) => lanes.length > 0 && lanes[0] > 0 && lanes.every((n) => n === lanes[0]);
/** A which-garden card: its rows times 100 plus its shoots in a row, or (no rows) a scatter of that many shoots. */
var pictureCode = (rows, cols, uneven = 0) => uneven * UNEVEN + rows * 100 + cols;
/**
* A picture card from its code: rows and shoots in a row (no rows: a scatter of `cols` shoots), and how it is uneven: 0 every
* row the same, 1 the last row one short, 2 the first row one long.
*/
var pictureOf = (code) => {
	const uneven = Math.floor(code / UNEVEN);
	const rest = code % UNEVEN;
	return rest < 100 ? {
		rows: 0,
		cols: rest,
		uneven
	} : {
		rows: Math.floor(rest / 100),
		cols: rest % 100,
		uneven
	};
};
/** The shoots in each row of a picture card, first row first. */
var rowLengths = ({ rows, cols, uneven }) => Array.from({ length: rows }, (_, r) => cols + (uneven === 1 && r === rows - 1 ? -1 : uneven === 2 && r === 0 ? 1 : 0));
/** Named wrong candidates for a go, best first; the plain neighbours follow in `wrongCards`. */
function candidates(kind, a, b, answer) {
	switch (kind) {
		case "share": return [
			[a - b, "minus"],
			[a + b, "added"],
			[b, "rows"],
			[answer + b, "spare"]
		];
		case "cut": return [
			[(a - 1) * b, "forgot"],
			[a + b, "added"],
			[a * b + a, "spare"],
			[a * b + b, "spare"]
		];
		case "short": return [
			[10 * b, "forgot"],
			[(a - 1) * b, "short"],
			[a + b, "added"],
			[10 * b - a, "spare"]
		];
		default: {
			const joined = Number(`${a}${b}`);
			const same = String(joined).length === String(answer).length;
			return [
				[a + b, "added"],
				[(a - 1) * b, "short"],
				[a * b + a, "spare"],
				[a * b + b, "spare"],
				...same ? [[joined, "joined"]] : []
			];
		}
	}
}
/** Wrong cards for a number go: named slips first, then plain neighbours; at most two cards share the answer's last digit. */
function wrongCards(kind, a, b, answer, random) {
	const named = candidates(kind, a, b, answer);
	const plain = shuffle([
		1,
		-1,
		2,
		-2,
		3,
		-3,
		10,
		-10
	].map((d) => answer + d), random).map((x) => [x, "near"]);
	const kinds = /* @__PURE__ */ new Map();
	for (const [x, slip] of [...named, ...plain]) if (x >= 1 && x !== answer && !kinds.has(x)) kinds.set(x, slip);
	const chosen = [];
	for (const x of kinds.keys()) {
		if (chosen.length === 3) break;
		if (atMostShareTell(answer, [...chosen, x], (n) => n % 10, 2)) chosen.push(x);
	}
	return tagWrongs(chosen, (x) => kinds.get(x) ?? null);
}
/** A go made again from its plan, with its cards fixed by the seed. Null when the plan isn't one the game could make. */
function showGo(round, index, plan) {
	if (!KEYS.includes(plan.key) || !isLevel(plan.l) || !kindsOfKey(plan.key).includes(plan.kind)) return null;
	const [a, b] = keyPair(plan.key);
	const random = seeded((round.seed + 7919 * (index + 1)) % MAX_SEED);
	random();
	random();
	if (plan.kind === "share") {
		const answer = a / b;
		const wrongs = wrongCards("share", a, b, answer, random);
		if (wrongs.length < 3) return null;
		return {
			...plan,
			rows: b,
			cols: answer,
			total: a,
			answer,
			wrongs,
			choices: [answer, ...wrongs.map((w) => w.n)].sort((x, y) => x - y)
		};
	}
	const total = a * b;
	if (plan.kind === "turn") {
		const answer = pictureCode(b, a);
		const wrongs = [
			{
				n: pictureCode(a, b),
				kind: "unturned"
			},
			{
				n: pictureCode(1, a + b),
				kind: "added"
			},
			{
				n: total,
				kind: "scatter"
			}
		];
		return {
			...plan,
			rows: a,
			cols: b,
			total,
			answer,
			wrongs,
			choices: shuffle([answer, ...wrongs.map((w) => w.n)], random)
		};
	}
	if (plan.kind === "equal") {
		const answer = pictureCode(a, b);
		const wrongs = [
			{
				n: pictureCode(a, b, 1),
				kind: "uneven"
			},
			{
				n: pictureCode(a, b, 2),
				kind: "uneven"
			},
			{
				n: total,
				kind: "scatter"
			}
		];
		return {
			...plan,
			rows: a,
			cols: b,
			total,
			answer,
			wrongs,
			choices: shuffle([answer, ...wrongs.map((w) => w.n)], random)
		};
	}
	if (plan.kind === "which") {
		const answer = pictureCode(a, b);
		const wrongs = [
			{
				n: pictureCode(b, a),
				kind: "turned"
			},
			{
				n: pictureCode(1, a + b),
				kind: "added"
			},
			{
				n: total,
				kind: "scatter"
			}
		];
		return {
			...plan,
			rows: a,
			cols: b,
			total,
			answer,
			wrongs,
			choices: shuffle([answer, ...wrongs.map((w) => w.n)], random)
		};
	}
	const wrongs = wrongCards(plan.kind, a, b, total, random);
	if (wrongs.length < 3) return null;
	return {
		...plan,
		rows: a,
		cols: b,
		total,
		answer: total,
		wrongs,
		choices: [total, ...wrongs.map((w) => w.n)].sort((x, y) => x - y)
	};
}
/**
* A sister of a go, for "Now you try": the same kind of go with one of its two key numbers moved by 1 or 2 (kit's sisterNumber),
* so its key is another key the game asks, built by showGo like any go. Its answer is none of the original's cards. Null when no
* such key exists, and the browser falls back to the same go again. Never saved or sent: replay knows only the original go.
*/
function sisterGo(round, index, go) {
	const m = /^([a-z]+):(\d+)([x/])(\d+)$/.exec(go.key);
	if (!m) return null;
	const share = m[1] === "share";
	const nums = share ? [Number(m[4]), Number(m[2]) / Number(m[4])] : [Number(m[2]), Number(m[4])];
	const sisterSeed = (round.seed + 104729 * (index + 1)) % MAX_SEED;
	const steps = STEPS.filter((s) => STEP_KEYS[s.step].includes(go.key));
	const pool = new Set(steps.length ? steps.flatMap((s) => STEP_KEYS[s.step]) : KEYS);
	const make = (pair, salt) => {
		const key = share ? `share:${pair[0] * pair[1]}/${pair[0]}` : `${m[1]}:${pair[0]}${m[3]}${pair[1]}`;
		if (!pool.has(key) || !kindsOfKey(key).includes(go.kind)) return null;
		const made = showGo({ seed: sisterSeed + salt }, index + 10, {
			key,
			kind: go.kind,
			l: go.l
		});
		return made && !go.choices.includes(made.answer) ? made : null;
	};
	const order = seeded(sisterSeed)() < .5 ? [0, 1] : [1, 0];
	for (const at of order) {
		const bad = [];
		for (let v = 1; v <= 144; v++) if (!make(at === 0 ? [v, nums[1]] : [nums[0], v], 0)) bad.push(v);
		const n = sisterNumber(nums[at], sisterSeed, {
			min: 1,
			max: 144,
			avoid: bad
		});
		if (n === null) continue;
		const found = make(at === 0 ? [n, nums[1]] : [nums[0], n], 0);
		if (found) return found;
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
var viewFor = (level) => [
	"plain",
	"peek",
	"edges",
	"bars",
	"rows",
	"count"
][level];
/**
* The picture for a go after some wrong taps (the kit's "help inside one go"): the first wrong tap brings one level more (at
* level 0, level 3; at level 1 the Peek opens), the second brings the full picture, and from the third only the right card and
* one wrong card are left. The answer is never shown. When the child is struggling (see the kit's STRUGGLE_GOES) it is always the full picture.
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
	if (wrongTaps >= 3) {
		const other = go.choices.find((c) => c !== go.answer && !tapped.includes(c)) ?? go.choices.find((c) => c !== go.answer);
		choices = go.choices.filter((c) => c === go.answer || c === other);
	}
	return {
		level,
		peekOpen,
		choices
	};
}
//#endregion
//#region shared/swamphen/progress.ts
/**
* The ten rows of the Swamp Hen's reed garden: one row changes on each NZ day a child finishes the challenge, bronze for days
* 1 to 10, silver for 11 to 20 and gold for 21 to 30 (docs/SWAMPHEN-PLAN.md). Days are counted, not dates, so a missed day
* loses nothing. Everything here comes from the count of finished days alone. The rules are the game kit's day arc
* (shared/kit/dayArc.ts), in the Swamp Hen's words.
*/
var ROWS = 10;
var METALS = [
	"mud",
	"bronze",
	"silver",
	"gold"
];
/** Ten rows, three changes each: thirty finished days to a Golden Reed Garden. */
var DAYS_PER_GARDEN = daysPerReward(ROWS);
/** Whose garden it is, in order: Swamp Hen first, then a new friend's garden after each Golden Reed Garden. */
var FRIENDS = [
	"swamphen",
	"pigeon",
	"kea",
	"weka",
	"tui",
	"heron"
];
var FRIEND_NAMES = {
	swamphen: "Swamp Hen",
	pigeon: "Pigeon",
	kea: "Kea",
	weka: "Weka",
	tui: "Tui",
	heron: "White Heron"
};
function gardenAfter(daysDone) {
	const { rewards, friend, day, row, today } = arcAfter(daysDone, {
		items: ROWS,
		base: "mud",
		friends: FRIENDS
	});
	return {
		prizes: rewards,
		friend,
		day,
		rows: row,
		today
	};
}
//#endregion
//#region shared/swamphen/play.ts
/** The answers for the maths records: each go's key, then the plain times-table key of it (once each). Equal-rows goes are left out. */
function withTimes(answers) {
	const out = [];
	const seen = /* @__PURE__ */ new Set();
	for (const a of answers) {
		if (!isRecorded(a.key)) continue;
		out.push(a);
		const mul = mulKeyOf(a.key);
		if (mul && !seen.has(mul)) {
			seen.add(mul);
			out.push({
				key: mul,
				correct: a.correct,
				ms: a.ms
			});
		}
	}
	return out;
}
/** Replays a child's taps. A tap that couldn't be made, or one after the end, throws: the browser never sends them. */
function replay(round, taps) {
	const goes = showRound(round);
	const played = replayTaps(goes, taps, {
		goesPerRound: 10,
		oncePerFact: true,
		minThinkMs: 600
	});
	const slips = [];
	const kindGoes = [];
	let at = 0;
	let first = true;
	for (const { pick, ms } of taps) {
		const go = goes[at];
		if (first && pick !== go.answer) {
			const w = go.wrongs.find((x) => x.n === pick);
			if (w) slips.push(w.kind);
		}
		if (first) kindGoes.push({
			kind: round.goes[at].kind,
			right: pick === go.answer && thoughtOf(ms)
		});
		first = pick === go.answer;
		if (pick === go.answer) at++;
	}
	return {
		...played,
		answers: withTimes(played.answers),
		slips,
		kindGoes
	};
}
//#endregion
//#region src/games/swamphen/backend.ts
/** A refusal or failure, with words a child (or their teacher) can be shown. */
var SwamphenError = class extends Error {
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
		throw new SwamphenError(typeof r.body.error === "string" ? r.body.error : "Something went wrong. Please try again soon.", typeof r.body.code === "string" ? r.body.code : void 0);
	}
	return {
		load: async () => {
			const state = await ask({ action: "load" });
			return {
				...state,
				kindLevels: state.kindLevels ?? {},
				seen: Array.isArray(state.seen) ? state.seen : []
			};
		},
		start: async () => (await ask({ action: "start" })).round,
		finish: async (seed, taps) => await ask({
			action: "finish",
			seed,
			taps
		}),
		markSeen: async (kinds) => void await ask({
			action: "seen",
			kinds
		})
	};
}
//#endregion
//#region src/data/swamphen.ts
/**
* Swamp Hen’s Reed Rows talking to the server (docs/SWAMPHEN-PLAN.md). The `swamphen` server function keeps the pupil's garden, makes
* each challenge from their maths records and replays it. The preview uses the browser-only trial instead (trialBackend
* in src/games/swamphen/backend.ts). The teacher's parts are at the foot.
*/
/** The real school server. */
var liveSwamphen = fromServer(async (body) => {
	return askGameFunction("swamphen", body, "The reeds couldn’t be reached. Check the internet and try again.");
});
async function fetchSwamphenSettings(classId) {
	const row = await readSettings(["swamphen_enabled", "swamphen_help"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Swamp Hen’s Reed Rows settings.");
	const help = HELP_SETTINGS.includes(row.swamphen_help) ? row.swamphen_help : "fade";
	return {
		enabled: row.swamphen_enabled === true,
		help
	};
}
var fetchSwamphenEnabled = async (classId) => (await fetchSwamphenSettings(classId)).enabled;
/** Saves one setting or both (teacher_set_swamphen leaves out the other). */
async function saveSwamphenSetting(change, classId) {
	const { error } = await supabase.rpc("teacher_set_swamphen", {
		enabled: change.enabled ?? null,
		help: change.help ?? null,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
/** The teacher's Games table line for a class. */
async function fetchSwamphenClass(classId) {
	const data = await juniorClass(classId, "swamphen");
	if (!data) throw new FriendlyError("We couldn’t load Swamp Hen’s Reed Rows for this class.");
	return data;
}
/** One student's garden, or null if they haven't played. */
async function fetchSwamphenStudent(student) {
	const { data, error } = await supabase.rpc("teacher_swamphen_student", { student });
	if (error) throw new FriendlyError("We couldn’t load Swamp Hen’s Reed Rows for this student.");
	return data ?? null;
}
//#endregion
export { stepName as C, sisterGo as S, isBigGarden as _, liveSwamphen as a, rowLengths as b, replay as c, FRIEND_NAMES as d, METALS as f, fairShare as g, STEPS as h, fetchSwamphenStudent as i, DAYS_PER_GARDEN as l, gardenAfter as m, fetchSwamphenEnabled as n, saveSwamphenSetting as o, ROWS as p, fetchSwamphenSettings as r, SwamphenError as s, fetchSwamphenClass as t, FRIENDS as u, pictureFor as v, viewFor as w, showRound as x, pictureOf as y };

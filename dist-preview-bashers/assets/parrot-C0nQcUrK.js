import { t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { H as ALL_KEYS, U as KEYS } from "./ladder-DXE0-xb9.js";
import { t as seeded } from "./seededRandom-BjQa-DaJ.js";
import { t as askGameFunction } from "./gameFunction-CDIvCaCG.js";
import { i as atMostShareTell, s as sharingTell, t as juniorClass } from "./juniorClasses-Dg4bTUHZ.js";
import { n as ROUND_OF_TEN, t as HELP_SETTINGS } from "./help-yJkDNexp.js";
import { n as daysPerReward, t as arcAfter } from "./dayArc-D4VWiOnm.js";
import { t as sisterNumber } from "./sister-BibWA0FC.js";
({ ...ROUND_OF_TEN });
/** Whose see-saw it is, in order: Parrot first, then a friend's see-saw after each Golden Bell (all English names). */
var FRIENDS = [
	"parrot",
	"robin",
	"kiwi",
	"duck",
	"owl"
];
var FRIEND_NAMES = {
	parrot: "Parrot",
	robin: "Robin",
	kiwi: "Kiwi",
	duck: "Duck",
	owl: "Owl"
};
var STEPS = [
	{
		step: 1,
		name: "Fill the gap"
	},
	{
		step: 2,
		name: "Turn it round"
	},
	{
		step: 3,
		name: "Swap places"
	},
	{
		step: 4,
		name: "Both sides"
	},
	{
		step: 5,
		name: "Level or not?"
	},
	{
		step: 6,
		name: "Take away"
	}
];
var stepName = (step) => STEPS[step - 1].name;
//#endregion
//#region shared/parrot/progress.ts
/**
* The ten shiny things on Parrot's bell rope: one changes on each NZ day a child finishes the challenge, bronze for days 1
* to 10, silver for 11 to 20 and gold for 21 to 30 (docs/PARROT-PLAN.md). Days are counted, not dates, so a missed day loses
* nothing. Built on the kit's day arc (shared/kit/dayArc.ts).
*/
var METALS = [
	"bud",
	"bronze",
	"silver",
	"gold"
];
var DAYS_PER_BELL = daysPerReward(10);
function ropeAfter(daysDone) {
	const a = arcAfter(daysDone, {
		items: 10,
		base: "bud",
		friends: FRIENDS
	});
	return {
		bells: a.rewards,
		friend: a.friend,
		day: a.day,
		things: a.row,
		today: a.today
	};
}
//#endregion
//#region shared/parrot/round.ts
var MAX_SEED = 2147483647;
var isLevel = (n) => Number.isInteger(n) && n >= 0 && n <= 5;
var kindOfKey = (key) => key.startsWith("eqmiss:") ? "miss" : key.startsWith("eqswap:") ? "swap" : key.startsWith("eqboth:") ? "both" : key.startsWith("eqsub:") ? "sub" : key.startsWith("eqtf:") ? "tf" : null;
var shuffle = (items, random) => {
	const out = [...items];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
};
var layoutsCount = (kind) => kind === "miss" ? 4 : kind === "swap" ? 2 : 1;
var nums = (key) => (key.match(/\d+/g) ?? []).map(Number);
/** The stones balance when `placed` are added (or taken away) on the right: left minus right. 0 is level, negative tips right. */
var balance = (go, placed) => go.lg.reduce((s, n) => s + n, 0) - (go.rg.reduce((s, n) => s + n, 0) + go.gs * placed);
/** Which way the see-saw leans for `placed` stones: 'level', 'left' (the left side is heavier) or 'right'. */
var tiltOf = (go, placed) => {
	const d = balance(go, placed);
	return d === 0 ? "level" : d > 0 ? "left" : "right";
};
var isStoneGo = (go) => go.l >= 4 && (go.kind === "miss" || go.kind === "swap" || go.kind === "both");
/**
* The three wrong cards of a card go: numbers close to the answer, so the child has to balance the see-saw. The answer's place
* in the row (0 to 3) is chosen first, so it is sometimes the biggest or smallest. About half the goes have one printed-number
* card (copy or total, never "all"). The row must not give the answer away by parity or last digit, and at most one card is
* more than 3 away. Only the go's seeded `random` is used, so a replay makes the same cards.
*/
function nearWrongs(answer, slips, random, max) {
	const kindAt = (n) => slips.find(([, m]) => m === n)?.[0] ?? (Math.abs(n - answer) === 1 ? "off1" : "near");
	const ranks = [
		0,
		1,
		2,
		3
	].filter((k) => answer >= k && max - answer >= 3 - k);
	const rank = ranks[Math.floor(random() * ranks.length)] ?? 0;
	const useSlip = random() < .5;
	const printed = slips.find(([kind, n]) => (kind === "copy" || kind === "total") && n !== answer && n >= 0 && n <= max && (n < answer ? rank > 0 : rank < 3));
	const ok = (cards) => sharingTell(answer, cards, (n) => n % 2) === 2 && atMostShareTell(answer, cards, (n) => n % 10, 2) && cards.filter((n) => Math.abs(n - answer) > 3).length <= 1;
	const belowPool = [
		1,
		2,
		3
	].map((d) => answer - d).filter((n) => n >= 0);
	const abovePool = [
		1,
		2,
		3
	].map((d) => answer + d).filter((n) => n <= max);
	for (let tries = 0; tries < 40; tries++) {
		const below = [];
		const above = [];
		if (useSlip && printed) (printed[1] < answer ? below : above).push(printed[1]);
		const needBelow = rank - below.length;
		const needAbove = 3 - rank - above.length;
		if (needBelow < 0 || needAbove < 0) break;
		below.push(...shuffle(belowPool.filter((n) => !below.includes(n)), random).slice(0, needBelow));
		above.push(...shuffle(abovePool.filter((n) => !above.includes(n)), random).slice(0, needAbove));
		const cards = [...below, ...above];
		if (cards.length === 3 && below.length === rank && ok(cards)) return cards.map((n) => ({
			n,
			kind: kindAt(n)
		}));
	}
	return [...Array.from({ length: rank }, (_, i) => answer - 1 - i), ...Array.from({ length: 3 - rank }, (_, i) => answer + 1 + i)].map((n) => ({
		n,
		kind: kindAt(n)
	}));
}
var layoutParts = (v, a, b) => v === 0 ? [
	`${a}`,
	"=",
	`${b}`,
	"+",
	"?"
] : v === 1 ? [
	`${b}`,
	"+",
	"?",
	"=",
	`${a}`
] : v === 2 ? [
	"?",
	"+",
	`${b}`,
	"=",
	`${a}`
] : [
	`${a}`,
	"=",
	"?",
	"+",
	`${b}`
];
/** A go made again from its plan, with its wrong cards fixed by the seed. Null if the plan isn't one this game makes. */
function showGo(round, index, plan) {
	if (!ALL_KEYS.includes(plan.key)) return null;
	return buildGo(round, index, plan);
}
/** A go made from any well-formed key (the server only ever replays keys from ALL_KEYS, through `showGo`). */
function buildGo(round, index, plan) {
	if (![
		0,
		1,
		2,
		3
	].includes(plan.v) || !isLevel(plan.l)) return null;
	const kind = kindOfKey(plan.key);
	if (plan.v >= layoutsCount(kind)) return null;
	const random = seeded((round.seed + 7919 * (index + 1)) % MAX_SEED);
	const n = nums(plan.key);
	let parts;
	let answer;
	let slips;
	let lg;
	let rg;
	let gs = 1;
	if (kind === "miss") {
		const [a, b] = n;
		answer = a - b;
		parts = layoutParts(plan.v, a, b);
		lg = [a];
		rg = [b];
		slips = [
			["all", a + b],
			["copy", b],
			["total", a],
			["off1", answer + (random() < .5 ? 1 : -1)]
		];
	} else if (kind === "swap") {
		const [x, y] = n;
		const [r, o] = plan.v === 0 ? [x, y] : [y, x];
		answer = r;
		parts = [
			`${r === x ? x : y}`,
			"+",
			`${o}`,
			"=",
			`${o}`,
			"+",
			"?"
		];
		lg = [r, o];
		rg = [o];
		slips = [
			["total", r + o],
			["copy", o],
			["all", r + 2 * o],
			["dbl", 2 * r]
		];
	} else if (kind === "both") {
		const [a, b, c] = n;
		answer = a + b - c;
		parts = [
			`${a}`,
			"+",
			`${b}`,
			"=",
			`${c}`,
			"+",
			"?"
		];
		lg = [a, b];
		rg = [c];
		slips = [
			["total", a + b],
			["copy", c],
			["all", a + b + c],
			["off1", answer + (random() < .5 ? 1 : -1)]
		];
	} else if (kind === "sub") {
		if (plan.key.includes("=") && /^eqsub:\d+=\d+-\?$/.test(plan.key)) {
			const [a, b] = n;
			answer = b - a;
			parts = [
				`${a}`,
				"=",
				`${b}`,
				"−",
				"?"
			];
			lg = [a];
			rg = [b];
			gs = -1;
			slips = [
				["all", a + b],
				["copy", a],
				["total", b],
				["off1", answer + (random() < .5 ? 1 : -1)]
			];
		} else {
			const [a, b, c] = n;
			answer = a - b - c;
			parts = [
				`${a}`,
				"−",
				`${b}`,
				"=",
				`${c}`,
				"+",
				"?"
			];
			lg = [a - b];
			rg = [c];
			slips = [
				["total", a - b],
				["copy", c],
				["all", a - b + c],
				["off1", answer + (random() < .5 ? 1 : -1)]
			];
		}
	} else {
		const [a, b, c, d] = n;
		const l = a + b;
		const r = c + d;
		answer = l === r ? 1 : l > r ? 0 : 2;
		parts = [
			`${a}`,
			"+",
			`${b}`,
			"=",
			`${c}`,
			"+",
			`${d}`
		];
		const wrongs = answer === 1 ? [{
			n: 0,
			kind: "first"
		}, {
			n: 2,
			kind: "first"
		}] : [{
			n: 1,
			kind: "both"
		}, {
			n: answer === 0 ? 2 : 0,
			kind: "side"
		}];
		return {
			...plan,
			kind,
			parts,
			answer,
			choices: [
				0,
				1,
				2
			],
			wrongs,
			lg: [a, b],
			rg: [c, d],
			gs
		};
	}
	const wrongs = nearWrongs(answer, slips, random, 40);
	if (wrongs.length !== 3) return null;
	const choices = [answer, ...wrongs.map((w) => w.n)].sort((x, y) => x - y);
	return {
		...plan,
		kind,
		parts,
		answer,
		choices,
		wrongs,
		lg,
		rg,
		gs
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
/** A wrong tap lifts that go's help one level; a second takes it to the top (stones). Three goes in a row wrong at the first tap keep the top level for the round. */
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
/**
* The slip behind a pick on a go: null when right; the go's own wrong card kind; for a stone count, the same totals the
* wrong cards use (total, copy, all, double); one away is off1; otherwise too many ('more') or not enough ('less').
*/
function slipOfPick(go, n) {
	if (n === go.answer) return null;
	const card = go.wrongs.find((w) => w.n === n);
	if (card) return card.kind;
	if (go.kind === "tf") return null;
	if (go.kind === "miss") {
		const total = go.lg.reduce((s, x) => s + x, 0);
		if (n === total) return "total";
		if (n === go.rg[0]) return "copy";
		if (n === total + go.rg[0]) return "all";
	} else if (go.kind === "swap") {
		const total = go.lg.reduce((s, x) => s + x, 0);
		if (n === total) return "total";
		if (n === go.rg[0]) return "copy";
		if (n === total + go.rg[0]) return "all";
		if (n === 2 * go.answer) return "dbl";
	}
	if (Math.abs(n - go.answer) === 1) return "off1";
	return n > go.answer ? "more" : "less";
}
/** After two wrong taps the redo has two cards: the answer and the untried wrong card nearest to it (the lower on a tie), the right one marked. */
function redoCards(go, tapped) {
	const nearest = (list) => [...list].sort((x, y) => Math.abs(x - go.answer) - Math.abs(y - go.answer) || x - y)[0];
	const wrong = go.choices.filter((c) => c !== go.answer);
	const other = nearest(wrong.filter((c) => !tapped.includes(c))) ?? nearest(wrong);
	return go.choices.filter((c) => c === go.answer || c === other);
}
/**
* The go for "Now you try": the same key kind, layout and help level as `go`, with one of its numbers moved by 1 or 2 (sisterNumber),
* built the way every go is built so its cards and answer agree. It prefers an answer that is neither the original answer nor one
* of the original cards. The key is always one of ALL_KEYS (so every line it says already has a voice clip). Null when no number fits (the game then asks the old go again). The sister is never saved or sent.
*/
function sisterGo(round, index, go) {
	const n = nums(go.key);
	const base = (round.seed + 104729 * (index + 1)) % MAX_SEED;
	const order = shuffle(n.map((_, i) => i), seeded(base));
	const found = [];
	for (const i of order) {
		const avoid = [];
		for (let t = 0; t < 4; t++) {
			const s = sisterNumber(n[i], base + 31 * i + t, {
				min: 1,
				max: 20,
				avoid
			});
			if (s === null) break;
			avoid.push(s);
			let at = 0;
			const key = go.key.replace(/\d+/g, (m) => at++ === i ? String(s) : m);
			if (!ALL_KEYS.includes(key)) continue;
			const made = buildGo(round, 10 + index, {
				key,
				v: go.v,
				l: go.l
			});
			if (made && made.kind === go.kind) found.push(made);
		}
	}
	const fresh = (g) => g.answer !== go.answer;
	const near = found.find((g) => fresh(g) && (go.kind === "tf" || !go.choices.includes(g.answer))) ?? found.find(fresh);
	if (near) return near;
	const close = shuffle(KEYS[go.kind].filter((k) => k !== go.key && nums(k).length === n.length && nums(k).every((x, i) => Math.abs(x - n[i]) <= 3)), seeded(base + 1));
	for (const key of close) {
		const made = buildGo(round, 10 + index, {
			key,
			v: go.v,
			l: go.l
		});
		if (made && fresh(made)) return made;
	}
	return go.kind === "tf" ? found[0] ?? null : null;
}
//#endregion
//#region src/games/parrot/backend.ts
/** A refusal or failure, with words a child (or their teacher) can be shown. */
var ParrotError = class extends Error {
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
		throw new ParrotError(typeof r.body.error === "string" ? r.body.error : "Something went wrong. Please try again soon.", typeof r.body.code === "string" ? r.body.code : void 0);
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
//#region src/data/parrot.ts
/**
* Parrot’s See-saw’s talking to the server (docs/PARROT-PLAN.md). The `parrot` server function keeps the pupil's rope, makes
* each challenge from their maths records and replays it. The preview uses the browser-only trial instead (trialBackend
* in src/games/parrot/backend.ts). The teacher's parts are at the foot.
*/
/** The real school server. */
var liveParrot = fromServer(async (body) => {
	return askGameFunction("parrot", body, "The see-saw couldn’t be reached. Check the internet and try again.");
});
async function fetchParrotSettings(classId) {
	const row = await readSettings(["parrot_enabled", "parrot_help"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Parrot’s See-saw settings.");
	const help = HELP_SETTINGS.includes(row.parrot_help) ? row.parrot_help : "fade";
	return {
		enabled: row.parrot_enabled === true,
		help
	};
}
var fetchParrotEnabled = async (classId) => (await fetchParrotSettings(classId)).enabled;
/** Saves one setting or both (teacher_set_parrot leaves out the other). */
async function saveParrotSetting(change, classId) {
	const { error } = await supabase.rpc("teacher_set_parrot", {
		enabled: change.enabled ?? null,
		help: change.help ?? null,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
/** The teacher's Games table line for a class. */
async function fetchParrotClass(classId) {
	const data = await juniorClass(classId, "parrot");
	if (!data) throw new FriendlyError("We couldn’t load Parrot’s See-saw for this class.");
	return data;
}
/** One student's rope, or null if they haven't played. */
async function fetchParrotStudent(student) {
	const { data, error } = await supabase.rpc("teacher_parrot_student", { student });
	if (error) throw new FriendlyError("We couldn’t load Parrot’s See-saw for this student.");
	return data ?? null;
}
//#endregion
export { stepName as S, METALS as _, liveParrot as a, FRIEND_NAMES as b, balance as c, redoCards as d, showRound as f, DAYS_PER_BELL as g, tiltOf as h, fetchParrotStudent as i, isStoneGo as l, slipOfPick as m, fetchParrotEnabled as n, saveParrotSetting as o, sisterGo as p, fetchParrotSettings as r, ParrotError as s, fetchParrotClass as t, levelFor as u, ropeAfter as v, STEPS as x, FRIENDS as y };

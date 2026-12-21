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
//#endregion
//#region shared/lizard/round.ts
/**
* One day's challenge at Lizard's Bundles (docs/LIZARD-PLAN.md): ten goes with sticks tied into bundles of ten (and ten
* bundles into a raft of a hundred), each a number to build, read, tie, untie or make ten more or less. The facts are the
* hub's shared tens-and-ones keys (`pvbuild:n47`, `pvread:n47`, `pvzero:n40`, `pvregroup:s47`, `pvten:+47`, `pvbuild3:n306`,
* `pvhun:+347`... in shared/maths/skillPacks/earlyFacts.ts, ladder skills `bundles-50`, `place-value-100`, `regroup-100`,
* `ten-more-less-100`, `place-value-1000`). The key says the number; the *kind* of go comes from the key's family.
*
* Two things move separately, both from the child's own challenges and both kept by the server:
* - the **step**: 1 Bundles of ten, 2 Tens and ones to 50, 3 To 100 and zero, 4 Tie and untie, 5 Ten more, ten less,
*   6 Hundreds, 7 All mixed. Passed after two good challenges (8 or more of 10 right at the first try). Never drops back.
* - the **help level**: 5 a labelled mat with counts, down to 0 numbers only (see `pictureFor`).
*/
var STEPS = [
	{
		step: 1,
		name: "Bundles of ten"
	},
	{
		step: 2,
		name: "Tens and ones to 50"
	},
	{
		step: 3,
		name: "To 100, and zero"
	},
	{
		step: 4,
		name: "Tie and untie"
	},
	{
		step: 5,
		name: "Ten more, ten less"
	},
	{
		step: 6,
		name: "Hundreds"
	},
	{
		step: 7,
		name: "All mixed"
	}
];
var stepName = (step) => STEPS[step - 1].name;
var familyKeys = (name) => EARLY_FACTS.families[name].keys;
var keyNumber = (key) => Number(/(\d+)$/.exec(key)[1]);
var upTo50 = (k) => keyNumber(k) <= 50;
var build = familyKeys("pvbuild");
var read = familyKeys("pvread");
/** The keys each step asks as its own. */
var STEP_KEYS = {
	1: build.filter((k) => k.includes(":t") && upTo50(k)),
	2: [...build, ...read].filter((k) => k.includes(":n") && upTo50(k)),
	3: [...build, ...read].filter((k) => !upTo50(k)).concat(familyKeys("pvzero")),
	4: familyKeys("pvregroup"),
	5: familyKeys("pvten"),
	6: [...familyKeys("pvbuild3"), ...familyKeys("pvread3")],
	7: familyKeys("pvhun")
};
/** Every key the game can ask. */
var KEYS = [...new Set(Object.values(STEP_KEYS).flat())];
/** The kind of go a key is. */
function kindOfKey(key) {
	switch (/^([a-z0-9]+):/.exec(key)?.[1]) {
		case "pvbuild":
		case "pvbuild3": return "build";
		case "pvread":
		case "pvread3":
		case "pvzero": return "read";
		case "pvregroup": return key.includes(":b") ? "bundle" : "swap";
		case "pvten":
		case "pvhun": return "more";
		default: return null;
	}
}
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
var matOf = (n) => ({
	h: Math.floor(n / 100),
	t: Math.floor(n / 10) % 10,
	o: n % 10
});
var matValue = (m) => m.h * 100 + m.t * 10 + m.o;
/** Wrong cards for a read go or a more go: named slips first, then plain neighbours; at most two cards share the answer's last digit. */
function wrongCards(key, n, answer, dir, random) {
	const { h, t, o } = matOf(n);
	let slips;
	if (key.startsWith("pvzero:")) slips = [
		[t, "ignore"],
		[100 * t, "zero"],
		[11 * t, "near"]
	];
	else if (key.startsWith("pvread:")) slips = [
		[10 * o + t, "reverse"],
		[t + o, "face"],
		[100 * t + o, "zero"],
		[n + 10, "near"],
		[n - 10, "near"]
	];
	else if (key.startsWith("pvread3:") && n % 100 === 0) slips = [
		[h * 10, "ignore"],
		[h * 1e3, "zero"],
		[h, "ignore"],
		[h * 110, "near"]
	];
	else if (key.startsWith("pvread3:")) slips = [
		[h * 100 + o * 10 + t, "reverse"],
		[t === 0 ? h * 1e3 + o : null, "zero"],
		[t === 0 ? h * 10 + o : o === 0 ? h * 10 + t : null, "ignore"],
		[n + 10, "near"],
		[n - 10, "near"]
	];
	else if (key.startsWith("pvten:")) slips = [
		[n + dir, "ones"],
		[n - dir * 10, "way"],
		[n < 100 ? n + 100 : null, "join"],
		[answer + dir * 10, "near"]
	];
	else slips = [
		[n + dir * 10, "ones"],
		[n - dir * 100, "way"],
		[n + dir, "ones"],
		[n + dir * 1e3, "join"],
		[answer + dir * 100, "near"]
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
		13,
		-13,
		20,
		-20,
		30,
		-30
	].map((d) => answer + d);
	const pool = [...slips, ...spare.map((x) => [x, "near"])];
	const ok = (x) => x !== null && x >= 1 && x <= 9999 && x !== answer;
	const kinds = /* @__PURE__ */ new Map();
	for (const [x, slip] of pool) if (ok(x) && !kinds.has(x)) kinds.set(x, slip);
	const order = [...kinds.keys()];
	const named = order.filter((x) => kinds.get(x) !== "near" || slips.some(([s]) => s === x));
	const plain = shuffle(order.filter((x) => !named.includes(x)), random);
	const chosen = [];
	for (const x of [...named, ...plain]) {
		if (chosen.length === 3) break;
		if (atMostShareTell(answer, [...chosen, x], (c) => c % 10, 2)) chosen.push(x);
	}
	return tagWrongs(chosen, (x) => kinds.get(x) ?? null);
}
/** A go made again from its plan, with its cards fixed by the seed. Null when the plan isn't one the game could make. */
function showGo(round, index, plan) {
	return KEYS.includes(plan.key) ? makeGo(round, index, plan) : null;
}
/** A go from any key of a family (the sister of a go may be a number the game does not ask on its own). */
function makeGo(round, index, plan) {
	if (!isLevel(plan.l) || kindOfKey(plan.key) !== plan.kind) return null;
	const n = keyNumber(plan.key);
	const random = seeded((round.seed + 7919 * (index + 1)) % MAX_SEED);
	random();
	random();
	const base = {
		...plan,
		n,
		from: matOf(n),
		choices: [],
		wrongs: [],
		dir: 1,
		unit: 10,
		answer: n
	};
	if (plan.kind === "build") return {
		...base,
		from: {
			h: 0,
			t: 0,
			o: 0
		}
	};
	const { t, o } = matOf(n);
	if (plan.kind === "bundle") return {
		...base,
		from: {
			h: 0,
			t: 0,
			o: n
		},
		answer: t * 100 + o
	};
	if (plan.kind === "swap") return {
		...base,
		answer: (t - 1) * 100 + o + 10
	};
	const dir = plan.key.includes("-") ? -1 : 1;
	const unit = plan.key.startsWith("pvhun:") ? 100 : 10;
	const answer = plan.kind === "more" ? n + dir * unit : n;
	const wrongs = wrongCards(plan.key, n, answer, dir, random);
	if (wrongs.length < 3) return null;
	const choices = [answer, ...wrongs.map((w) => w.n)].sort((a, b) => a - b);
	return {
		...base,
		answer,
		dir,
		unit,
		choices,
		wrongs
	};
}
/** Same shape: the same number of digits, and a zero in the tens and in the ones place only where the other has one. */
var sameShape = (a, b) => String(a).length === String(b).length && Math.floor(a / 10) % 10 === 0 === (Math.floor(b / 10) % 10 === 0) && a % 10 === 0 === (b % 10 === 0);
/**
* The sister of a go, for "Now you try one like it": the same key family (so the same kind of go and picture) with its number moved
* by 1 or 2, inside the family's own range and with the same shape (a round number stays out: no sister), built by `makeGo` so its
* cards are its own. For card goes the sister avoids the original answer and cards where it can. Null when no number fits (every
* tens-only, zero and round-number key): the screen then goes back to the same go. The sister is never sent or saved.
*/
function sisterGo(round, index, go) {
	const prefix = go.key.replace(/\d+$/, "");
	const nums = KEYS.filter((k) => k.startsWith(prefix)).map(keyNumber);
	if (nums.length < 2) return null;
	const min = Math.min(...nums);
	const max = Math.max(...nums);
	const avoid = [];
	for (let x = min; x <= max; x++) if (!sameShape(x, go.n)) avoid.push(x);
	const seen = /* @__PURE__ */ new Set([go.answer, ...go.choices]);
	let loose = null;
	for (let tries = 0; tries < 4; tries++) {
		const n = sisterNumber(go.n, (round.seed + 31 * (index + 1) + tries) % MAX_SEED, {
			min,
			max,
			avoid
		});
		if (n === null) break;
		const made = makeGo(round, index + 10, {
			key: prefix + n,
			kind: go.kind,
			l: go.l
		});
		avoid.push(n);
		if (!made || made.answer === go.answer) continue;
		if (!made.choices.length || !seen.has(made.answer) && made.choices.every((c) => c !== go.answer)) return made;
		loose ??= made;
	}
	return loose;
}
/** Every go of a round as shown. Throws if a saved round has a go the game can't make. */
function showRound(round) {
	return round.goes.map((plan, i) => {
		const go = showGo(round, i, plan);
		if (!go) throw new Error(`Go ${i} (${plan.key}) can't be made`);
		return go;
	});
}
function pictureFor(go, wrongTries, tried = [], struggling = false) {
	let level = go.l;
	let peekOpen = false;
	if (wrongTries >= 2) level = 5;
	else if (wrongTries === 1) {
		if (go.l === 0) level = 3;
		else if (go.l === 1) peekOpen = true;
		else level = Math.min(5, go.l + 1);
	}
	if (struggling) {
		level = 5;
		peekOpen = false;
	}
	let choices = go.choices;
	if (wrongTries >= 3 && go.choices.length) {
		const other = go.choices.find((c) => c !== go.answer && !tried.includes(c)) ?? go.choices.find((c) => c !== go.answer);
		choices = go.choices.filter((c) => c === go.answer || c === other);
	}
	return {
		level,
		pictured: level >= 2 || peekOpen,
		peekOpen,
		labels: level >= 4,
		counts: level >= 5,
		colours: level >= 3,
		choices
	};
}
//#endregion
//#region shared/lizard/progress.ts
/**
* The ten bundles in Lizard's den at Lizard's Bundles: one bundle changes on each NZ day a child finishes the challenge,
* bronze for days 1 to 10, silver for 11 to 20 and gold for 21 to 30 (docs/LIZARD-PLAN.md). Days are counted, not dates,
* so a missed day loses nothing. Everything here comes from the count of finished days alone. The rules are the game
* kit's day arc (shared/kit/dayArc.ts), in Lizard's words.
*/
var BUNDLES = 10;
var METALS = [
	"twine",
	"bronze",
	"silver",
	"gold"
];
/** Ten bundles, three changes each: thirty finished days to a Golden Raft. */
var DAYS_PER_RAFT = daysPerReward(BUNDLES);
/** Whose den it is, in order: Lizard first, then a new friend's den after each Golden Raft. */
var FRIENDS = [
	"lizard",
	"kiwi",
	"fantail",
	"bellbird",
	"kea"
];
var FRIEND_NAMES = {
	lizard: "Lizard",
	kiwi: "Kiwi",
	fantail: "Fantail",
	bellbird: "Bellbird",
	kea: "Kea"
};
function denAfter(daysDone) {
	const { rewards, friend, day, row, today } = arcAfter(daysDone, {
		items: BUNDLES,
		base: "twine",
		friends: FRIENDS
	});
	return {
		prizes: rewards,
		friend,
		day,
		bundles: row,
		today
	};
}
//#endregion
//#region shared/lizard/play.ts
/** True when a try is right for a go. A card that isn't there, or a number that couldn't be made, throws. */
function tapRight(go, pick) {
	if (!Number.isInteger(pick) || pick < 0 || pick > 9999) throw new Error(`${pick} can't be made`);
	if (go.choices.length && !go.choices.includes(pick)) throw new Error(`${pick} isn't a card`);
	return pick === go.answer;
}
/** The slip behind a wrong first try: the named slip of the card, or 'other' (a built number is not a slip). */
var slipOf = (go, pick) => go.wrongs.find((w) => w.n === pick)?.kind ?? "other";
/** Replays a child's tries. A try that couldn't be made, or one after the end, throws: the browser never sends them. */
function replay(round, taps) {
	const goes = showRound(round);
	const answers = [];
	const slips = [];
	const goneThrough = [];
	const counted = /* @__PURE__ */ new Set();
	let goesDone = 0;
	let mistakes = 0;
	let firstRight = 0;
	let triedThisGo = false;
	for (const { pick, ms } of taps) {
		const go = goes[goesDone];
		if (!go) throw new Error("Taps after the round was done");
		const right = tapRight(go, pick);
		if (!triedThisGo) {
			goneThrough.push({
				kind: go.kind,
				right: right && thoughtOf(ms)
			});
			if (right && thoughtOf(ms)) firstRight++;
			if (!right) slips.push({
				key: go.key,
				kind: go.kind,
				slip: slipOf(go, pick)
			});
			if (!counted.has(go.key)) {
				answers.push({
					key: go.key,
					correct: right,
					ms
				});
				counted.add(go.key);
			}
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
		goes: goneThrough,
		done: goesDone === goes.length && goes.length === 10,
		answers,
		slips
	};
}
//#endregion
//#region src/games/lizard/backend.ts
/** A refusal or failure, with words a child (or their teacher) can be shown. */
var LizardError = class extends Error {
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
		throw new LizardError(typeof r.body.error === "string" ? r.body.error : "Something went wrong. Please try again soon.", typeof r.body.code === "string" ? r.body.code : void 0);
	}
	return {
		load: async () => await ask({ action: "load" }),
		start: async () => (await ask({ action: "start" })).round,
		markSeen: async (kinds) => ask({
			action: "seen",
			kinds
		}),
		finish: async (seed, taps) => await ask({
			action: "finish",
			seed,
			taps
		})
	};
}
//#endregion
//#region src/data/lizard.ts
/**
* Lizard’s Bundles talking to the server (docs/LIZARD-PLAN.md). The `lizard` server function keeps the pupil's den, makes
* each challenge from their maths records and replays it. The preview uses the browser-only trial instead (trialBackend
* in src/games/lizard/backend.ts). The teacher's parts are at the foot.
*/
/** The real school server. */
var liveLizard = fromServer(async (body) => {
	return askGameFunction("lizard", body, "The den couldn’t be reached. Check the internet and try again.");
});
async function fetchLizardSettings(classId) {
	const row = await readSettings(["lizard_enabled", "lizard_help"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Lizard’s Bundles settings.");
	const help = HELP_SETTINGS.includes(row.lizard_help) ? row.lizard_help : "fade";
	return {
		enabled: row.lizard_enabled === true,
		help
	};
}
var fetchLizardEnabled = async (classId) => (await fetchLizardSettings(classId)).enabled;
/** Saves one setting or both (teacher_set_lizard leaves out the other). */
async function saveLizardSetting(change, classId) {
	const { error } = await supabase.rpc("teacher_set_lizard", {
		enabled: change.enabled ?? null,
		help: change.help ?? null,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
/** The teacher's Games table line for a class. */
async function fetchLizardClass(classId) {
	const data = await juniorClass(classId, "lizard");
	if (!data) throw new FriendlyError("We couldn’t load Lizard’s Bundles for this class.");
	return data;
}
/** One student's den, or null if they haven't played. */
async function fetchLizardStudent(student) {
	const { data, error } = await supabase.rpc("teacher_lizard_student", { student });
	if (error) throw new FriendlyError("We couldn’t load Lizard’s Bundles for this student.");
	return data ?? null;
}
//#endregion
export { matValue as _, liveLizard as a, sisterGo as b, replay as c, FRIENDS as d, FRIEND_NAMES as f, matOf as g, STEPS as h, fetchLizardStudent as i, tapRight as l, denAfter as m, fetchLizardEnabled as n, saveLizardSetting as o, METALS as p, fetchLizardSettings as r, LizardError as s, fetchLizardClass as t, DAYS_PER_RAFT as u, pictureFor as v, stepName as x, showRound as y };

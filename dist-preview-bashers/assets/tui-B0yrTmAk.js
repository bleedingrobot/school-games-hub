import { t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { k as earlyFactsPack } from "./ladder-DXE0-xb9.js";
import { t as seeded } from "./seededRandom-BjQa-DaJ.js";
import { t as askGameFunction } from "./gameFunction-CDIvCaCG.js";
import { l as tagWrongs, t as juniorClass } from "./juniorClasses-Dg4bTUHZ.js";
import { t as sisterNumber } from "./sister-BibWA0FC.js";
/** The nine "ten and" facts (10 + 4, 4 + 10), and the nine "ten less" ones (14 − 10, 10 + ? = 14), kept as separate records (R9). */
var KEYS = Array.from({ length: 9 }, (_, i) => `tenand:${i + 1}`);
Array.from({ length: 9 }, (_, i) => `tenless:${i + 1}`);
/** The record a go counts towards: ways 0 and 1 are "ten and", ways 2 and 3 "ten less". */
var keyFor = (n, way) => `${way >= 2 ? "tenless" : "tenand"}:${n}`;
/**
* The kind of go each way is, for "Show me first" (the kit's seen kinds): "10 + 4" is `ten-and`, "4 + 10" `turn`,
* "10 + ? = 14" `more` and "14 − 10" `less`.
*/
var KIND_OF_WAY = [
	"ten-and",
	"turn",
	"more",
	"less"
];
var STEPS = [
	{
		step: 1,
		name: "How many?",
		ways: [0]
	},
	{
		step: 2,
		name: "Turn it round",
		ways: [0, 1]
	},
	{
		step: 3,
		name: "How many more?",
		ways: [
			0,
			1,
			2
		]
	},
	{
		step: 4,
		name: "Take the ten away",
		ways: [
			0,
			1,
			2,
			3
		]
	},
	{
		step: 5,
		name: "All mixed",
		ways: [
			0,
			1,
			2,
			3
		]
	}
];
var MAX_SEED = 2147483647;
var isLevel = (n) => Number.isInteger(n) && n >= 0 && n <= 5;
var stepName = (step) => STEPS.find((s) => s.step === step).name;
var shuffle = (items, random) => {
	const out = [...items];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
};
var pack = earlyFactsPack();
/** The reversal a child who hears "fourteen" might pick: 41 for 14 (only when the ones aren't 1, so it differs). */
var reversalOf = (n) => n * 10 + 1;
/**
* The wrong nests of a go, each with its kind, fixed by the seed. Three of them:
* - "how many?" (ways 0 and 1): one berry out (a second teen, so the answer is never the lone teen), the reversal when the
*   ones aren't 1, and one or two of 20 and the loose berries alone;
* - "how many more?" (way 2): the whole, one berry out, 20;
* - "take the ten away" (way 3): the whole, the ten put on (24 for 14), one berry out.
*/
function wrongNests(n, v, random) {
	const slip = n === 1 ? 1 : n === 9 ? -1 : random() < .5 ? 1 : -1;
	const answer = v >= 2 ? n : 10 + n;
	const off1 = {
		n: answer + slip,
		kind: "off1"
	};
	const picks = v <= 1 ? [
		off1,
		...n >= 2 ? [{
			n: reversalOf(n),
			kind: "reverse"
		}] : [],
		...shuffle([{
			n: 20,
			kind: "tens"
		}, {
			n,
			kind: "ones"
		}], random)
	] : v === 2 ? [
		{
			n: 10 + n,
			kind: "total"
		},
		off1,
		{
			n: 20,
			kind: "tens"
		}
	] : [
		{
			n: 10 + n,
			kind: "total"
		},
		{
			n: 20 + n,
			kind: "up"
		},
		off1
	];
	return tagWrongs(picks.map((w) => w.n), (x) => picks.find((w) => w.n === x)?.kind ?? null).filter((w) => w.n !== answer).slice(0, 3);
}
/** A go made again from its plan by the shared pack, with its nests fixed by the seed. Null if the plan isn't one the pack could make. */
function showGo(round, index, plan) {
	const m = /^ten(and|less):([1-9])$/.exec(plan.key);
	if (!m || ![
		0,
		1,
		2,
		3
	].includes(plan.v) || !isLevel(plan.l) || m[1] === "less" && plan.v < 2) return null;
	const n = Number(m[2]);
	const random = seeded((round.seed + 7919 * (index + 1)) % MAX_SEED);
	const q = pack.rebuild(plan.key, [n, m[1] === "less" ? 3 - plan.v : plan.v], true, random);
	const answer = plan.v >= 2 ? n : 10 + n;
	if (!q || !q.choices || q.answer !== answer) return null;
	const wrongs = wrongNests(n, plan.v, random);
	if (wrongs.length !== 3) return null;
	const choices = [answer, ...wrongs.map((w) => w.n)].sort((a, b) => a - b);
	return {
		...plan,
		n,
		teen: 10 + n,
		answer,
		parts: q.parts,
		choices,
		wrongs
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
* The picture for a go after some wrong taps (plan section 4, "Help inside one go"): the first wrong tap brings one
* level more (at level 0 the kete picture; at level 1 the Peek opens) and the second brings every berry counted in.
* All four nests stay (maths review R5); the answer is never shown.
*/
function pictureFor(go, wrongTaps) {
	let level = go.l;
	let peekOpen = false;
	if (wrongTaps >= 2) level = 5;
	else if (wrongTaps === 1) {
		if (go.l === 0) level = 3;
		else if (go.l === 1) peekOpen = true;
		else level = Math.min(5, go.l + 1);
	}
	return {
		level,
		peekOpen
	};
}
/**
* A "sister" of a go for "Now you try one like it" (S32 part 2): the same way and help level with the ones moved by 1 or 2
* (n from 1 to 9), so a different fact and a different answer, built by showGo so its nests agree. It leaves out numbers
* whose answer is one of the original go's nests where it can. Local only: never sent or saved. Null if none fits.
*/
function sisterGo(round, index, go) {
	const seed = (round.seed + 15485863 + 31 * index) % MAX_SEED;
	const answerOf = (n) => go.v >= 2 ? n : 10 + n;
	const seen = KEYS.map((_, i) => i + 1).filter((n) => go.choices.includes(answerOf(n)));
	const n = sisterNumber(go.n, seed, {
		min: 1,
		max: 9,
		avoid: seen
	}) ?? sisterNumber(go.n, seed, {
		min: 1,
		max: 9
	});
	if (n === null) return null;
	const sister = showGo(round, index + 11, {
		key: keyFor(n, go.v),
		v: go.v,
		l: go.l
	});
	return sister && sister.answer !== go.answer ? sister : null;
}
var METALS = [
	"bud",
	"bronze",
	"silver",
	"gold"
];
/** Ten flowers, three changes each: thirty finished days to a Golden Nest. */
var DAYS_PER_NEST = 10 * (METALS.length - 1);
/** Whose tree it is, in order: Tūī first, then a new friend's tree after each Golden Nest (plan section 1). */
var FRIENDS = [
	"tui",
	"kereru",
	"piwakawaka",
	"korimako",
	"kaka"
];
var FRIEND_NAMES = {
	tui: "Tūī",
	kereru: "Kererū",
	piwakawaka: "Pīwakawaka",
	korimako: "Korimako",
	kaka: "Kākā"
};
var wholeCount = (n) => {
	if (!Number.isInteger(n) || n < 0) throw new RangeError(`Bad day count ${n}`);
	return n;
};
function treeAfter(daysDone) {
	const nests = Math.floor(wholeCount(daysDone) / DAYS_PER_NEST);
	const day = daysDone % DAYS_PER_NEST;
	const round = Math.floor(day / 10);
	return {
		nests,
		friend: FRIENDS[nests % FRIENDS.length],
		day,
		flowers: Array.from({ length: 10 }, (_, i) => METALS[round + (i < day % 10 ? 1 : 0)]),
		today: [
			"bronze",
			"silver",
			"gold"
		][round]
	};
}
//#endregion
//#region shared/tui/server.ts
var HELP_SETTINGS = [
	"fade",
	"always",
	"off"
];
//#endregion
//#region src/games/tui/backend.ts
/** A refusal or failure, with words a child (or their teacher) can be shown. */
var TuiError = class extends Error {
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
		throw new TuiError(typeof r.body.error === "string" ? r.body.error : "Something went wrong. Please try again soon.", typeof r.body.code === "string" ? r.body.code : void 0);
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
//#region src/data/tui.ts
/**
* Tūī’s Ten Tree’s talking to the server (docs/TUI-PLAN.md). The `tui` server function keeps the pupil's tree, makes
* each challenge from their maths records and replays it. The preview uses the browser-only trial instead (trialBackend
* in src/games/tui/backend.ts). The teacher's parts are at the foot.
*/
/** The real school server. */
var liveTui = fromServer(async (body) => {
	return askGameFunction("tui", body, "The tree couldn’t be reached. Check the internet and try again.");
});
async function fetchTuiSettings(classId) {
	const row = await readSettings(["tui_enabled", "tui_help"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Tūī’s Ten Tree settings.");
	const help = HELP_SETTINGS.includes(row.tui_help) ? row.tui_help : "fade";
	return {
		enabled: row.tui_enabled === true,
		help
	};
}
var fetchTuiEnabled = async (classId) => (await fetchTuiSettings(classId)).enabled;
/** Saves one setting or both (teacher_set_tui leaves out the other). */
async function saveTuiSetting(change, classId) {
	const { error } = await supabase.rpc("teacher_set_tui", {
		enabled: change.enabled ?? null,
		help: change.help ?? null,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
/** The teacher's Games table line for a class. */
async function fetchTuiClass(classId) {
	const data = await juniorClass(classId, "tui");
	if (!data) throw new FriendlyError("We couldn’t load Tūī’s Ten Tree for this class.");
	return data;
}
/** One student's tree, or null if they haven't played. */
async function fetchTuiStudent(student) {
	const { data, error } = await supabase.rpc("teacher_tui_student", { student });
	if (error) throw new FriendlyError("We couldn’t load Tūī’s Ten Tree for this student.");
	return data ?? null;
}
//#endregion
export { sisterGo as _, liveTui as a, DAYS_PER_NEST as c, METALS as d, treeAfter as f, showRound as g, pictureFor as h, fetchTuiStudent as i, FRIENDS as l, STEPS as m, fetchTuiEnabled as n, saveTuiSetting as o, KIND_OF_WAY as p, fetchTuiSettings as r, TuiError as s, fetchTuiClass as t, FRIEND_NAMES as u, stepName as v };

import { t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import "./ladder-DXE0-xb9.js";
import { t as seeded } from "./seededRandom-BjQa-DaJ.js";
import { t as askGameFunction } from "./gameFunction-CDIvCaCG.js";
import { i as atMostShareTell, l as tagWrongs, n as thoughtOf, t as juniorClass } from "./juniorClasses-Dg4bTUHZ.js";
var METALS = [
	"sand",
	"bronze",
	"silver",
	"gold"
];
/** Ten shells, three changes each: thirty finished days to a Golden Pearl. */
var DAYS_PER_PEARL = 10 * (METALS.length - 1);
/**
* Whose beach it is, in order: Pipi first, then a new New Zealand friend's beach after each pearl (plan section 7). The
* friends after Pipi are painted later, so these names can still change.
*/
var FRIENDS = [
	"pipi",
	"korora",
	"tuatara",
	"weta",
	"kiwi",
	"tui"
];
var wholeCount = (n) => {
	if (!Number.isInteger(n) || n < 0) throw new RangeError(`Bad day count ${n}`);
	return n;
};
function beachAfter(daysDone) {
	const pearls = Math.floor(wholeCount(daysDone) / DAYS_PER_PEARL);
	const day = daysDone % DAYS_PER_PEARL;
	const round = Math.floor(day / 10);
	const shells = Array.from({ length: 10 }, (_, i) => METALS[round + (i < day % 10 ? 1 : 0)]);
	return {
		pearls,
		friend: FRIENDS[pearls % FRIENDS.length],
		day,
		shells,
		today: [
			"bronze",
			"silver",
			"gold"
		][round],
		help: [
			"full",
			"faint",
			"none"
		][round]
	};
}
//#endregion
//#region shared/pipi/round.ts
/** The wholes at each level, smallest first. */
var LEVELS = [
	{
		level: 1,
		from: 3,
		to: 5
	},
	{
		level: 2,
		from: 6,
		to: 7
	},
	{
		level: 3,
		from: 8,
		to: 10
	}
];
var MAX_SEED = 2147483647;
var parseKey = (key) => {
	const m = /^part(\d+):(\d+)$/.exec(key);
	return m ? {
		whole: Number(m[1]),
		shown: Number(m[2])
	} : null;
};
var isEdge = (key) => {
	const p = parseKey(key);
	return p.shown === 0 || p.shown === p.whole;
};
var shuffle = (items, random) => {
	const out = [...items];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
};
/** The tell of a shell for the "at most 2 share it" check: odd or even. */
var parity = (n) => n % 2;
/**
* The three wrong shells: the tempting slips first (in an order fixed by the seed), then plain one-off and two-off
* numbers to fill up. A slip is left out when it would make three shells the same odd or even as the answer, so
* elimination by shape leaves two choices, not one (R5 3.1 rule 6). Never the answer, a repeat or a negative, and never
* above `limit` (the whole, for the goes where the answer is a part of it: a shell bigger than the pipi rules itself out).
*/
function threeWrongs(answer, slips, random, limit = Infinity) {
	const side = random() < .5 ? 1 : -1;
	const near = tagWrongs([answer + side, answer - side], (n) => n < 0 ? null : "off1");
	const fillers = tagWrongs([
		answer - 2,
		answer + 2,
		answer - 3,
		answer + 3
	], (n) => n < 0 ? null : "off1");
	const rest = Number.isFinite(limit) ? tagWrongs(Array.from({ length: limit + 1 }, (_, n) => n), () => "off1") : [];
	const pool = [
		...near.slice(0, 1),
		...shuffle(slips, random),
		...near.slice(1),
		...fillers,
		...rest
	].filter((w, i, all) => w.n !== answer && w.n >= 0 && w.n <= limit && all.findIndex((x) => x.n === w.n) === i);
	const out = [];
	for (const w of pool) if (out.length < 3 && atMostShareTell(answer, [...out, w].map((x) => x.n), parity)) out.push(w);
	for (const w of pool) if (out.length < 3 && !out.includes(w)) out.push(w);
	return out;
}
/** A go made again from its plan, with its shells in an order fixed by the seed. Null if the plan isn't one that can be made. */
function showGo(round, index, plan) {
	const p = parseKey(plan.key);
	if (!p) return null;
	const random = seeded((round.seed + 7919 * (index + 1)) % MAX_SEED);
	const { whole, shown } = p;
	const hidden = whole - shown;
	const make = (answer, slips, limit = whole) => {
		const wrongs = threeWrongs(answer, slips, random, limit);
		return {
			wrongs,
			choices: shuffle([answer, ...wrongs.map((w) => w.n)], random)
		};
	};
	if (plan.kind === "hiding") {
		const slips = [{
			n: shown,
			kind: "shown"
		}, {
			n: whole,
			kind: "whole"
		}];
		return {
			...plan,
			whole,
			showing: shown,
			hiding: hidden,
			answer: hidden,
			spoken: `${whole} pipi. How many are hiding?`,
			...make(hidden, slips)
		};
	}
	if (plan.kind === "twoTides") {
		if (shown === 0 || shown === whole) return null;
		const slips = [{
			n: shown,
			kind: "before"
		}, {
			n: whole,
			kind: "whole"
		}];
		return {
			...plan,
			whole,
			showing: shown,
			hiding: hidden,
			before: hidden,
			answer: hidden,
			spoken: `Splash! The hiding ones pop up and the others dig in. ${whole} pipi. How many are hiding now?`,
			...make(hidden, slips)
		};
	}
	if (plan.kind === "altogether") {
		if (shown === 0 || shown === whole) return null;
		const slips = [
			{
				n: shown,
				kind: "part"
			},
			{
				n: hidden,
				kind: "part"
			},
			{
				n: whole + 1,
				kind: "off1"
			},
			{
				n: whole - 1,
				kind: "off1"
			}
		];
		return {
			...plan,
			whole,
			showing: shown,
			hiding: hidden,
			answer: whole,
			spoken: `${shown} here, and ${hidden} popped up. How many pipi altogether?`,
			...make(whole, slips, Infinity)
		};
	}
	return null;
}
/** Every go of a round as shown. Throws if a saved round has a go that can't be made. */
function showRound(round) {
	return round.goes.map((plan, i) => {
		const go = showGo(round, i, plan);
		if (!go) throw new Error(`Go ${i} (${plan.key}) can't be made`);
		return go;
	});
}
/**
* A "sister" of a go for "Now you try one like it" (S32 part 5): the same kind and help on a different split of the same
* whole, or (when every split of that whole gives the same answer, as altogether does) the next whole up or down. It stays
* inside the wholes 3 to 10 the game asks, in the same level as the go where it can, away from the ends of the whole
* (nothing hiding, all hiding) unless the go itself was one, and with an answer that is not one of the original's shells where it
* can. Built by showGo so its shells and answer agree. Local only: never sent or saved. Null if there is no sister.
*/
function sisterGo(round, index, go) {
	const p = parseKey(go.key);
	const level = LEVELS.find((l) => p.whole >= l.from && p.whole <= l.to);
	const first = LEVELS[0].from;
	const last = LEVELS[LEVELS.length - 1].to;
	const edgeOk = isEdge(go.key);
	const options = [];
	for (let whole = Math.max(first, p.whole - 1); whole <= Math.min(last, p.whole + 1); whole++) for (let shown = 0; shown <= whole; shown++) {
		const key = `part${whole}:${shown}`;
		if (key === go.key || Math.abs(shown - p.shown) > 2) continue;
		const sister = showGo(round, index + 101, {
			key,
			kind: go.kind,
			h: go.h
		});
		if (!sister || sister.answer === go.answer) continue;
		const score = (level && whole >= level.from && whole <= level.to ? 0 : 10) + (isEdge(key) && !edgeOk ? 5 : 0) + (go.choices.includes(sister.answer) ? 3 : 0) + Math.abs(whole - p.whole) * 2 + Math.abs(shown - p.shown);
		options.push({
			go: sister,
			score
		});
	}
	if (options.length === 0) return null;
	const best = Math.min(...options.map((o) => o.score));
	const top = options.filter((o) => o.score === best);
	const random = seeded((round.seed + 15485863 + 31 * index) % MAX_SEED);
	random();
	random();
	return top[Math.floor(random() * top.length)].go;
}
//#endregion
//#region shared/pipi/play.ts
/** Replays a child's taps. A tap on a number that isn't one of the go's shells, or after the end, stops the replay: the browser never sends them. */
function replay(round, taps) {
	const goes = showRound(round);
	const answers = [];
	let goesDone = 0;
	let mistakes = 0;
	let firstRight = 0;
	let triedThisGo = false;
	for (const { pick, ms } of taps) {
		const go = goes[goesDone];
		if (!go) throw new Error("Taps after the round was done");
		if (!go.choices.includes(pick)) throw new Error(`${pick} isn't a shell on go ${goesDone}`);
		const right = pick === go.answer;
		if (!triedThisGo) {
			answers.push({
				key: go.key,
				correct: right,
				ms
			});
			if (right && thoughtOf(ms)) firstRight++;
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
		done: goesDone === goes.length && goes.length === 10,
		answers
	};
}
/** Goes in a row, the latest first, whose first shell was wrong: three bring the full help back for the rest of the round (R6). */
var wrongFirstRun = (answers) => {
	let run = 0;
	for (let i = answers.length - 1; i >= 0 && !answers[i].correct; i--) run++;
	return run;
};
//#endregion
//#region src/games/pipi/backend.ts
/** A refusal or failure, with words a child (or their teacher) can be shown. */
var PipiError = class extends Error {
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
		throw new PipiError(typeof r.body.error === "string" ? r.body.error : "Something went wrong. Please try again soon.", typeof r.body.code === "string" ? r.body.code : void 0);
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
//#region src/data/pipi.ts
/**
* Pipi's Hidden Shells' talking to the server (docs/PIPI-PLAN.md, section 3). The `pipi` server function keeps the pupil's
* beach, makes each challenge from their maths records and replays it. The preview uses the browser-only trial instead
* (trialBackend in src/games/pipi/backend.ts). The teacher's parts are at the foot.
*/
/** The real school server. */
var livePipi = fromServer(async (body) => {
	return askGameFunction("pipi", body, "The beach couldn’t be reached. Check the internet and try again.");
});
async function fetchPipiSettings(classId) {
	const row = await readSettings(["pipi_enabled", "pipi_help"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Pipi’s Hidden Shells settings.");
	return {
		enabled: row.pipi_enabled === true,
		help: row.pipi_help !== false
	};
}
var fetchPipiEnabled = async (classId) => (await fetchPipiSettings(classId)).enabled;
/** Saves one setting or both (teacher_set_pipi leaves out the other). */
async function savePipiSetting(change, classId) {
	const { error } = await supabase.rpc("teacher_set_pipi", {
		enabled: change.enabled ?? null,
		help: change.help ?? null,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
/** The teacher's Games table line for a class. */
async function fetchPipiClass(classId) {
	const data = await juniorClass(classId, "pipi");
	if (!data) throw new FriendlyError("We couldn’t load Pipi’s Hidden Shells for this class.");
	return data;
}
/** One student's beach, or null if they haven't played. */
async function fetchPipiStudent(student) {
	const { data, error } = await supabase.rpc("teacher_pipi_student", { student });
	if (error) throw new FriendlyError("We couldn’t load Pipi’s Hidden Shells for this student.");
	return data ?? null;
}
//#endregion
export { METALS as _, livePipi as a, replay as c, parseKey as d, showGo as f, FRIENDS as g, DAYS_PER_PEARL as h, fetchPipiStudent as i, wrongFirstRun as l, sisterGo as m, fetchPipiEnabled as n, savePipiSetting as o, showRound as p, fetchPipiSettings as r, PipiError as s, fetchPipiClass as t, LEVELS as u, beachAfter as v };

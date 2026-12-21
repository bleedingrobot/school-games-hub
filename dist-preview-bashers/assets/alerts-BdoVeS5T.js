import { t as supabase } from "./supabase-DvvZNEBB.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { at as foldBondPairs, r as LADDER, rt as nzDay } from "./ladder-DXE0-xb9.js";
import { r as parseLadderInfo } from "./place-3nR5JgA_.js";
import { n as fetchBeanstalkEnabled } from "./beanstalk-BHHGMMv-.js";
import { t as shortCache } from "./shortCache-aO8EVQRw.js";
import { n as fetchHopEnabled } from "./hop-BKaTTk67.js";
import { n as fetchKororaEnabled } from "./korora-CoCRy5em.js";
import { n as fetchLizardEnabled } from "./lizard-ByiGwKy0.js";
import { n as fetchParrotEnabled } from "./parrot-C0nQcUrK.js";
import { n as fetchSwamphenEnabled } from "./swamphen-rc3U012-.js";
import { n as fetchPigeonEnabled } from "./pigeon-DgdmUbW_.js";
import { n as fetchPipiEnabled } from "./pipi-D23Pz7vQ.js";
import { n as fetchRobinEnabled } from "./robin-CEM3JCnN.js";
import { n as fetchTuiEnabled } from "./tui-B0yrTmAk.js";
import { n as fetchWekaEnabled } from "./weka-DrmbI8Cz.js";
import "./saved-W4B_fg3B.js";
import { i as QUICK_LOOKS_NAME, n as GAMES, o as stepWords, r as QUICK_LOOKS_ID, t as FLAG_RULES } from "./config-CWETzsa1.js";
//#region shared/kit/teacherGrid.ts
/**
* Game kit K5 (docs/plans/GAME-KIT-PLAN.md, R7 stage 1): what a teacher needs to see who is stuck, for any set of games.
* Pure rules, no game words: the caller passes each idea's facts, each game's label and level names, the unit word for a
* recent-answers flag ("pictures"), and the thresholds (`FlagRules`). Nothing here knows Hop from Weka.
*
*  - `ideaLevel`: Not started / Learning / Secure / Fluent for one idea's facts, in the skill map's own words and at its own 70%
*    (`STEP_SECURE_SHARE`, `TOP_BOX`), so the grid and the skill map never disagree about the same child.
*  - `stuckFlags`: the small "!" flags with a reason a teacher can read ("5 days on Counting in fives").
*  - `weakestFacts`: a class's weakest facts among some keys, for "Hardest right now".
*/
/** The skill map's rule (shared/maths/skillMap.ts `levelOf`) for any list of fact keys. No keys at all is 'off'. */
function ideaLevel(keys, facts) {
	const byKey = new Map([...facts].map((f) => [f.key, f]));
	const mine = keys.map((k) => byKey.get(k));
	const asked = mine.filter((f) => (f?.attempts ?? 0) > 0).length;
	const share = keys.length ? mine.filter((f) => (f?.box ?? 0) >= 2).length / keys.length : 0;
	const fluentShare = keys.length ? mine.filter((f) => (f?.box ?? 0) >= 4).length / keys.length : 0;
	return {
		level: keys.length === 0 ? "off" : asked === 0 ? "not-started" : share >= .7 ? fluentShare >= .7 ? "fluent" : "secure" : "learning",
		share,
		fluentShare,
		asked,
		keys: keys.length,
		attempts: mine.reduce((n, f) => n + (f?.attempts ?? 0), 0),
		correct: mine.reduce((n, f) => n + (f?.correct ?? 0), 0)
	};
}
var dayNumber = (day) => Date.UTC(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1, Number(day.slice(8, 10))) / 864e5;
/** School days (Monday to Friday, holidays not known) after `from` up to and including `to`. */
function schoolDaysSince(from, to) {
	let n = 0;
	for (let d = dayNumber(from) + 1; d <= dayNumber(to); d++) if (![0, 6].includes((/* @__PURE__ */ new Date(d * 864e5)).getUTCDay())) n++;
	return n;
}
/** Distinct days among the challenges finished at `level`: the days on this step (the same count the same-level flag uses). */
function daysAtLevel(challenges, level) {
	return new Set(challenges.filter((c) => c.level === level).map((c) => c.day)).size;
}
var percent = (share) => Math.round(share * 100);
/** Every flag for one pupil. No flag means show nothing. */
function stuckFlags(pupil, rules) {
	const flags = [];
	for (const t of pupil.tracks) {
		if (t.level !== null && !t.top) {
			const days = daysAtLevel(t.challenges, t.level);
			if (days >= rules.sameLevelDays) flags.push({
				kind: "same-level",
				track: t.id,
				reason: `${t.label}: ${days} days on ${t.levelLabel ?? `level ${t.level}`}`,
				quiet: false
			});
		}
		const latest = t.challenges.slice(0, rules.guessWindow);
		const many = latest.filter((c) => c.wrong >= rules.manyWrongTaps).length;
		if (many >= rules.guessInWindow) flags.push({
			kind: "guessing",
			track: t.id,
			reason: `${t.label}: many wrong taps in ${many} of the last ${latest.length} challenges`,
			quiet: false
		});
	}
	for (const i of pupil.ideas) if (i.score.level === "learning" && i.score.attempts >= rules.lowAccuracyAttempts && i.score.correct / i.score.attempts < rules.lowAccuracyShare) flags.push({
		kind: "low-accuracy",
		track: i.track,
		reason: `${i.label}: ${i.score.correct} of ${i.score.attempts} right`,
		quiet: false
	});
	for (const r of pupil.recents) if (r.answered >= rules.recentAnswers && r.correct / r.answered < rules.recentShare) flags.push({
		kind: "recent-accuracy",
		track: r.id,
		reason: `${r.label}: under ${percent(rules.recentShare)}% right on the last ${r.answered} ${r.unit}`,
		quiet: false
	});
	const played = pupil.tracks.reduce((n, t) => n + t.daysDone, 0);
	const last = pupil.tracks.reduce((a, t) => t.lastDay && (!a || t.lastDay > a) ? t.lastDay : a, null);
	if (last && played >= rules.quietChallenges) {
		const quiet = schoolDaysSince(last, pupil.today);
		const names = pupil.tracks.filter((t) => t.lastDay).map((t) => t.label);
		const games = names.length > 1 ? `${names.slice(0, -1).join(", ")} or ${names[names.length - 1]}` : names[0];
		if (quiet >= rules.quietSchoolDays) flags.push({
			kind: "quiet",
			reason: `No ${games} for ${quiet} school days`,
			quiet: true
		});
	}
	return flags;
}
/**
* The `count` facts among `keys` that the class gets wrong most, ignoring any asked fewer than `minAttempts` times in all (a few
* answers say too little). Worst share first; the more asked first on a tie.
*/
function weakestFacts(pupils, keys, opts) {
	const want = new Set(keys);
	const total = /* @__PURE__ */ new Map();
	const wrongCounts = /* @__PURE__ */ new Map();
	for (const facts of pupils) for (const f of facts) {
		if (!want.has(f.key) || f.attempts <= 0) continue;
		const row = total.get(f.key) ?? {
			key: f.key,
			attempts: 0,
			correct: 0,
			students: 0
		};
		row.attempts += f.attempts;
		row.correct += f.correct;
		row.students += 1;
		total.set(f.key, row);
		if (f.wrong?.length) {
			const counts = wrongCounts.get(f.key) ?? /* @__PURE__ */ new Map();
			for (const w of f.wrong) counts.set(w, (counts.get(w) ?? 0) + 1);
			wrongCounts.set(f.key, counts);
		}
	}
	for (const [key, counts] of wrongCounts) {
		let best;
		for (const [w, n] of counts) if (n >= 2 && (best === void 0 || n > counts.get(best))) best = w;
		if (best !== void 0) total.get(key).commonWrong = best;
	}
	return [...total.values()].filter((r) => r.attempts >= opts.minAttempts).sort((a, b) => a.correct / a.attempts - b.correct / b.attempts || b.attempts - a.attempts || (a.key < b.key ? -1 : 1)).slice(0, opts.count);
}
//#endregion
//#region src/data/skillMap.ts
/**
* The teacher's maths views: a class's records for the skill map, one student's placement, and the focus history. Every
* function is checked on the server, which refuses anyone who does not teach the class or the student.
*/
/** Messages we wrote in the database are safe to show; anything else gets the fallback. */
function fail(error, fallback) {
	if (error?.code && ["22023", "42501"].includes(error.code) && error.message && !error.message.includes("permission denied")) throw new FriendlyError(error.message);
	throw new FriendlyError(fallback);
}
var asNumbers = (v) => Array.isArray(v) && v.every((n) => Number.isInteger(n) && n >= 1 && n <= 12) ? v : void 0;
function parseFact(raw) {
	if (!raw || typeof raw !== "object") return null;
	const r = raw;
	if (typeof r.key !== "string") return null;
	const n = (v) => typeof v === "number" && Number.isFinite(v) ? v : 0;
	return {
		key: r.key,
		attempts: n(r.attempts),
		correct: n(r.correct),
		avgMs: n(r.avgMs),
		box: n(r.box),
		lastSeen: n(r.lastSeen),
		quickDays: Array.isArray(r.quickDays) ? r.quickDays.filter((d) => typeof d === "string") : [],
		...typeof r.firstSeen === "number" && r.firstSeen > 0 ? { firstSeen: r.firstSeen } : {},
		wrong: Array.isArray(r.wrong) ? r.wrong.filter((w) => typeof w === "string" || typeof w === "number").map(String).slice(-3) : []
	};
}
/** What the database sends for a class, tidied. Anything odd is dropped rather than shown. */
function parseClassMap(raw) {
	const r = raw ?? {};
	const c = r.class ?? {};
	const students = Array.isArray(r.students) ? r.students : [];
	return {
		classId: String(c.id ?? ""),
		className: String(c.name ?? ""),
		yearLevel: typeof c.yearLevel === "number" ? c.yearLevel : null,
		auto: c.auto === true,
		students: students.map((s) => {
			const settings = s.settings ?? {};
			return {
				id: String(s.id),
				name: String(s.name ?? ""),
				realName: typeof s.realName === "string" && s.realName ? s.realName : null,
				ladder: parseLadderInfo(s.ladder),
				enabledTables: asNumbers(settings.enabledTables),
				division: settings.division !== false,
				facts: (Array.isArray(s.facts) ? s.facts : []).map(parseFact).filter((f) => f !== null)
			};
		})
	};
}
async function fetchClassMap(classId) {
	const { data, error } = await supabase.rpc("teacher_class_skill_map", { target: classId });
	if (error || !data) fail(error, "We couldn’t load the skill map.");
	return parseClassMap(data);
}
//#endregion
//#region src/data/foundational.ts
var GAME_IDS = [
	"robin",
	"pipi",
	"beanstalk",
	"korora",
	"tui",
	"weka",
	"parrot",
	"hop",
	"lizard",
	"pigeon",
	"swamphen"
];
var whole = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
var day = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : null;
var object = (v) => v && typeof v === "object" && !Array.isArray(v) ? v : {};
/** One game's progress as the database sends it, or null if it isn't one. */
function parseGame(raw) {
	const r = object(raw);
	if (!("daysDone" in r)) return null;
	const recent = (Array.isArray(r.recent) ? r.recent : []).map((c) => {
		const o = object(c);
		const d = day(o.d);
		if (!d) return null;
		const challenge = {
			day: d,
			wrong: whole(o.m),
			taps: whole(o.t),
			level: typeof o.l === "number" ? o.l : null
		};
		if (typeof o.f === "number" && Number.isFinite(o.f) && o.f >= 0) challenge.firstRight = Math.floor(o.f);
		if (typeof o.ms === "number" && Number.isFinite(o.ms) && o.ms > 0) challenge.ms = o.ms;
		return challenge;
	});
	const moves = (Array.isArray(r.moves) ? r.moves : []).map((m) => {
		const o = object(m);
		const d = day(o.at);
		if (!d || typeof o.to !== "number") return null;
		return {
			from: typeof o.from === "number" ? o.from : null,
			to: o.to,
			day: d,
			estimated: o.est === true
		};
	});
	return {
		daysDone: whole(r.daysDone),
		lastDay: day(r.lastDay),
		level: typeof r.level === "number" ? r.level : null,
		good: typeof r.good === "number" && Number.isFinite(r.good) && r.good >= 0 ? Math.floor(r.good) : null,
		since: day(r.since),
		recent: recent.filter((c) => c !== null),
		moves: moves.filter((m) => m !== null)
	};
}
/** One pupil's Quick looks as the database sends it, or null if they have not used it. */
function parseQuickLooks(raw) {
	const r = object(raw);
	if (Object.keys(r).length === 0) return null;
	const q = object(r.q);
	const recent = object(r.recent);
	return {
		finished: Math.min(whole(q.f), 7),
		placed: q.p === 1,
		guided: q.g === 1,
		sessions: whole(r.sessions),
		answered: whole(recent.answered),
		correct: whole(recent.correct),
		last30: whole(r.last30),
		lastDay: day(r.lastDay)
	};
}
/** The two new calls' answers put together by pupil. */
function parseFoundational(games, quick) {
	const g = object(games);
	const q = object(quick);
	const pupils = /* @__PURE__ */ new Map();
	for (const id of /* @__PURE__ */ new Set([...Object.keys(g), ...Object.keys(q)])) {
		const mine = object(g[id]);
		const played = {};
		for (const game of GAME_IDS) {
			const progress = parseGame(mine[game]);
			if (progress) played[game] = progress;
		}
		pupils.set(id, {
			games: played,
			quickLooks: parseQuickLooks(q[id])
		});
	}
	return pupils;
}
var message = "We couldn’t load the Foundational skills for this class.";
async function call(fn, classId) {
	const { data, error } = await supabase.rpc(fn, { target: classId });
	if (error || !data) {
		if (error?.code === "42501" && error.message && !error.message.includes("permission denied")) throw new FriendlyError(error.message);
		throw new FriendlyError(message);
	}
	return data;
}
/** The skill map's own call (every pupil's facts), shared for a few seconds with whoever else asks. */
var classFacts = (classId) => shortCache(`skill-map:${classId}`, () => fetchClassMap(classId));
/** The six games' progress alone (no pupils' facts), for a page that needs only that: Beanstalk's Games table line. */
var classGames = (classId) => shortCache(`foundational-games:${classId}`, () => call("teacher_foundational_class", classId));
async function fetchFoundationalClass(classId) {
	const [map, games, quick] = await Promise.all([
		classFacts(classId),
		classGames(classId),
		call("teacher_quick_looks_class", classId)
	]);
	return {
		map,
		pupils: parseFoundational(games, quick)
	};
}
/** The same answer for everyone who asks within a few seconds (Today asks once for each game). */
var foundationalClass = (classId) => shortCache(`foundational:${classId}`, () => fetchFoundationalClass(classId));
//#endregion
//#region src/teacher/foundational/ideas.ts
/**
* The Foundational ideas, one column each on the class grid (R7 plan, section 3.1): which maths-record keys make up each idea,
* which game teaches it, and the words a teacher reads for a fact. The levels use the skill map's own `LEVELS` and 70% rule
* (shared/kit/teacherGrid.ts `ideaLevel`), so the two pages never disagree. Nothing in shared/maths is changed: the keys come
* from the ladder skills by their ids.
*/
var skillKeys = (...ids) => [...new Set(ids.flatMap((id) => LADDER.find((s) => s.id === id)?.keys ?? []))];
/** Weka's twenty facts that cross ten (11 to 18 in all), made from the "facts to 20" skill. */
var crossTen = () => skillKeys("facts-20").filter((k) => {
	const m = /^add:(\d+)\+(\d+)$/.exec(k);
	return !!m && Number(m[1]) + Number(m[2]) > 10 && Number(m[1]) + Number(m[2]) <= 18;
});
var IDEAS = [
	{
		id: "seeing",
		label: "Seeing amounts",
		game: QUICK_LOOKS_ID,
		parts: []
	},
	{
		id: "parts",
		label: "Parts of numbers",
		game: "pipi",
		parts: [{ keys: skillKeys("parts-5", "parts-10") }]
	},
	{
		id: "bonds-10",
		label: "Bonds to 10",
		game: "beanstalk",
		parts: [{ keys: skillKeys("facts-10").filter((k) => k.startsWith("bond10:")) }]
	},
	{
		id: "bonds-big",
		label: "Bonds to 100 and 1000",
		game: "beanstalk",
		parts: [{
			label: "100",
			keys: skillKeys("bonds-100")
		}, {
			label: "1000",
			keys: skillKeys("bonds-1000")
		}]
	},
	{
		id: "ten-and",
		label: "Ten and some",
		game: "tui",
		parts: [{ keys: skillKeys("ten-and") }],
		note: "Counts 10 + n and n − 10 separately (from 8 Nov 2026), so a child who knew 10 + n may show as learning until the minus facts are known."
	},
	{
		id: "make-ten",
		label: "Make ten, add through ten",
		game: "weka",
		parts: [{ keys: crossTen() }]
	},
	{
		id: "doubles",
		label: "Doubles and halves",
		game: "korora",
		parts: [{ keys: skillKeys("dbl-half-10", "dbl-half-20", "odd-even") }]
	},
	{
		id: "steps",
		label: "Counting in steps",
		game: "hop",
		parts: [{ keys: skillKeys("skip-10", "skip-5", "skip-2") }]
	},
	{
		id: "counting-out",
		label: "Counting out and on",
		game: "robin",
		parts: [{ keys: skillKeys("count-out-10", "count-out-20", "count-on") }]
	},
	{
		id: "number-line",
		label: "The number line",
		game: "pigeon",
		parts: [{
			label: "100",
			keys: skillKeys("number-line-100", "ten-more-less")
		}, {
			label: "1000",
			keys: skillKeys("number-line-1000")
		}]
	},
	{
		id: "equals",
		label: "The equals sign",
		game: "parrot",
		parts: [{ keys: skillKeys("balance-10", "balance-20", "true-false") }]
	},
	{
		id: "place-value",
		label: "Tens and ones",
		game: "lizard",
		parts: [{
			label: "100",
			keys: skillKeys("bundles-50", "place-value-100", "regroup-100", "ten-more-less-100")
		}, {
			label: "1000",
			keys: skillKeys("place-value-1000")
		}]
	},
	{
		id: "arrays",
		label: "Equal rows and arrays",
		game: "swamphen",
		parts: [{ keys: skillKeys("equal-rows", "arrays-turn", "sharing-rows", "cut-arrays") }]
	}
];
/** All the keys a game's facts come from, for its "Hardest right now". */
var gameKeys = (game) => IDEAS.filter((i) => i.game === game).flatMap((i) => i.parts.flatMap((p) => p.keys));
var RANK = [
	"off",
	"not-started",
	"learning",
	"secure",
	"fluent"
];
/** Quick looks is a count of stages finished: 0 not started, 1 to 4 learning, 5 and 6 secure, all 7 fluent (R7 plan, 3.1). */
function quickLooksLevel(q) {
	if (!q || q.finished === 0 && q.answered === 0 && q.last30 === 0) return "not-started";
	if (q.finished >= 7) return "fluent";
	if (q.finished >= 5) return "secure";
	return "learning";
}
/** One pupil's cell for an idea, from their facts (and their Quick looks for the first column). */
function ideaCell(idea, facts, quick) {
	if (idea.game === "quick-looks") {
		const level = quickLooksLevel(quick);
		return {
			idea,
			level,
			parts: [{ level }],
			score: {
				level,
				attempts: quick?.answered ?? 0,
				correct: quick?.correct ?? 0
			}
		};
	}
	const folded = foldBondPairs(facts);
	const scores = idea.parts.map((p) => ideaLevel(p.keys, folded));
	const best = scores.reduce((a, s) => RANK.indexOf(s.level) > RANK.indexOf(a) ? s.level : a, "off");
	return {
		idea,
		level: best,
		parts: scores.map((s, i) => ({
			label: idea.parts[i].label,
			level: s.level
		})),
		score: {
			level: best,
			attempts: scores.reduce((n, s) => n + s.attempts, 0),
			correct: scores.reduce((n, s) => n + s.correct, 0)
		}
	};
}
/** A fact's key in words a teacher can read: `7 + ? = 10`, `Half of 14`, `10 + 6`. */
function keyWords(key) {
	let m = /^bond10:(\d+)\+(\d+)$/.exec(key);
	if (m) return `${m[1]} + ? = 10`;
	m = /^bond(100|1000):(\d+)\+(\d+)$/.exec(key);
	if (m) return `${m[2]} + ? = ${m[1]}`;
	m = /^bond(100|1000):(\w+)$/.exec(key);
	if (m) return `Pairs that make ${m[1]} (${{
		tens: "tens",
		fives: "fives",
		any: "any numbers",
		take: "taking away",
		hundreds: "hundreds",
		fifties: "fifties"
	}[m[2]] ?? m[2]})`;
	m = /^dbl:(\d+)$/.exec(key);
	if (m) return `Double ${m[1]}`;
	m = /^half:(\d+)$/.exec(key);
	if (m) return `Half of ${m[1]}`;
	m = /^tenand:(\d+)$/.exec(key);
	if (m) return `10 + ${m[1]}`;
	m = /^tenless:(\d+)$/.exec(key);
	if (m) return `1${m[1]} − 10`;
	m = /^add:(\d+)\+(\d+)$/.exec(key);
	if (m) return `${m[1]} + ${m[2]}`;
	m = /^part(\d+):(\d+)$/.exec(key);
	if (m) return `${m[1]} is ${m[2]} and ?`;
	m = /^skip(\d+):(up|next|back):(\d+)$/.exec(key);
	if (m) return `Counting ${m[2] === "back" ? "back " : ""}in ${m[1]}s: ${m[3]}`;
	m = /^oddeven:(\d+)$/.exec(key);
	if (m) return `Is ${m[1]} odd or even?`;
	return newerKeyWords(key) ?? key;
}
/** The five newer games' key families (Pigeon, Parrot, Lizard, Swamp Hen, Robin), shapes from shared/maths/skillPacks/earlyFacts.ts. */
function newerKeyWords(key) {
	let m = /^(place100|place1000):[tnh](\d+)$/.exec(key);
	if (m) return `Place ${m[2]} on the line to ${m[1] === "place100" ? 100 : 1e3}`;
	m = /^(read100|read1000):[tnh](\d+)$/.exec(key);
	if (m) return `Read ${m[2]} on the line`;
	m = /^near(10|100):[tnh](\d+)$/.exec(key);
	if (m) return `Is ${m[2]} nearer a ${m[1] === "10" ? "ten" : "hundred"} below or above?`;
	m = /^zoom:(\d+)-(\d+):(\d+)$/.exec(key);
	if (m) return `Zoom in on ${m[3]}`;
	m = /^(?:tens100|pvten|pvhun):([+-])(\d+)$/.exec(key);
	if (m) return `${m[2]} ${m[1] === "+" ? "+" : "−"} ${key.startsWith("pvhun") ? 100 : 10}`;
	m = /^(pvbuild|pvbuild3):[tn](\d+)$/.exec(key);
	if (m) return `Build ${m[2]} with bundles`;
	m = /^(pvread|pvread3):[tn](\d+)$/.exec(key);
	if (m) return `Read the bundles as ${m[2]}`;
	m = /^pvzero:[tn](\d+)$/.exec(key);
	if (m) return `Build ${m[1]} with no ones`;
	m = /^pvregroup:b(\d+)$/.exec(key);
	if (m) return `Tie ${m[1]} sticks into bundles`;
	m = /^pvregroup:s(\d+)$/.exec(key);
	if (m) return `Untie a bundle to make ${m[1]}`;
	m = /^eq(?:miss|swap|both|sub|tf):(.+)$/.exec(key);
	if (m) return m[1].replace(/-/g, " − ").replace(/\?/g, "?").replace(/([+=])/g, " $1 ").replace(/\s+/g, " ").trim();
	m = /^give:n(\d+)$/.exec(key);
	if (m) return `Give ${m[1]}`;
	m = /^(?:howmany|across):n(\d+)/.exec(key);
	if (m) return `How many? ${m[1]}`;
	m = /^counton:(\d+)\+1$/.exec(key);
	if (m) return `One more than ${m[1]}`;
	m = /^rows:(\d+)x(\d+)$/.exec(key);
	if (m) return `${m[1]} rows of ${m[2]}`;
	m = /^turn:(\d+)x(\d+)$/.exec(key);
	if (m) return `Turn ${m[1]} rows of ${m[2]}`;
	m = /^which:(\d+)x(\d+)$/.exec(key);
	if (m) return `Which picture is ${m[1]} rows of ${m[2]}?`;
	m = /^share:(\d+)\/(\d+)$/.exec(key);
	if (m) return `${m[1]} shared into ${m[2]} rows`;
	m = /^cut:(\d+)x(\d+)$/.exec(key);
	if (m) return `Cut ${m[1]} rows of ${m[2]}`;
	return null;
}
//#endregion
//#region src/teacher/foundational/flags.ts
/**
* Puts the class's three answers together into one row for each pupil: a cell for every idea and their stuck flags (R7 plan,
* 3.1 and 3.2). The rules are in shared/kit/teacherGrid.ts and know no game words; this file says which words and numbers to
* give them (./config.ts) and where each pupil's numbers are.
*/
/** One pupil's games (and Quick looks) in the shape the flag rules take. */
function tracksOf(pupil) {
	const tracks = [];
	for (const id of GAME_IDS) {
		const g = pupil?.games[id];
		if (!g) continue;
		const words = GAMES[id];
		tracks.push({
			id,
			label: words.name,
			level: g.level,
			levelLabel: stepWords(id, g.level) || null,
			top: g.level !== null && g.level === words.top,
			daysDone: g.daysDone,
			lastDay: g.lastDay,
			challenges: g.recent.map((c) => ({
				day: c.day,
				wrong: c.wrong,
				level: c.level
			}))
		});
	}
	const q = pupil?.quickLooks;
	if (q) tracks.push({
		id: QUICK_LOOKS_ID,
		label: QUICK_LOOKS_NAME,
		level: null,
		levelLabel: null,
		top: false,
		daysDone: q.sessions,
		lastDay: q.lastDay,
		challenges: []
	});
	return tracks;
}
/** One pupil's row. `today` is the NZ day, YYYY-MM-DD. */
function pupilRow(student, data, today) {
	const cells = IDEAS.map((idea) => ideaCell(idea, student.facts, data?.quickLooks ?? null));
	const recents = data?.quickLooks ? [{
		id: QUICK_LOOKS_ID,
		label: QUICK_LOOKS_NAME,
		unit: "pictures",
		answered: data.quickLooks.answered,
		correct: data.quickLooks.correct
	}] : [];
	const flags = stuckFlags({
		tracks: tracksOf(data),
		ideas: cells.filter((c) => c.idea.game !== QUICK_LOOKS_ID).map((c) => ({
			id: c.idea.id,
			label: c.idea.label,
			track: c.idea.game,
			score: c.score
		})),
		recents,
		today
	}, FLAG_RULES);
	return {
		id: student.id,
		name: student.name,
		realName: student.realName,
		cells,
		flags
	};
}
/** Every pupil of the class, in the order the skill map has them (by name). */
function classRows(data, today = nzDay(Date.now())) {
	return data.map.students.map((s) => pupilRow(s, data.pupils.get(s.id), today));
}
//#endregion
//#region src/teacher/foundational/alerts.ts
var ENABLED = {
	beanstalk: fetchBeanstalkEnabled,
	hop: fetchHopEnabled,
	korora: fetchKororaEnabled,
	pipi: fetchPipiEnabled,
	tui: fetchTuiEnabled,
	weka: fetchWekaEnabled,
	pigeon: fetchPigeonEnabled,
	parrot: fetchParrotEnabled,
	lizard: fetchLizardEnabled,
	swamphen: fetchSwamphenEnabled,
	robin: fetchRobinEnabled
};
/** Where "See" goes, after /teacher/:classId/ (the grid's tab is added in Stage 2). */
var GRID_SECTION = "maths/foundational";
/** Warnings first: the kind with the most pupils makes the line, and a tie goes to the earlier kind here. */
var ORDER = [
	"same-level",
	"guessing",
	"low-accuracy",
	"recent-accuracy"
];
var pupils = (n) => `${n} pupil${n === 1 ? "" : "s"}`;
function who(names) {
	const shown = names.slice(0, 3).join(", ");
	return names.length > 3 ? `${shown} and ${names.length - 3} more` : shown;
}
function phrase(kind, n, levelWord) {
	switch (kind) {
		case "same-level": return `${pupils(n)} on the same ${levelWord} for ${FLAG_RULES.sameLevelDays} or more days`;
		case "guessing": return `${pupils(n)} look${n === 1 ? "s" : ""} like guessing`;
		case "low-accuracy": return `${pupils(n)} under ${Math.round(FLAG_RULES.lowAccuracyShare * 100)}% right on a skill they are learning`;
		default: return `${pupils(n)} under ${Math.round(FLAG_RULES.recentShare * 100)}% right on their last ${FLAG_RULES.recentAnswers} pictures`;
	}
}
/** One line for a game (or Quick looks) from the flags that name it, or none. */
function lineFor(track, name, levelWord, flagged) {
	const byKind = /* @__PURE__ */ new Map();
	for (const p of flagged) for (const kind of new Set(p.flags.filter((f) => f.track === track && !f.quiet).map((f) => f.kind))) byKind.set(kind, [...byKind.get(kind) ?? [], p.name]);
	const best = ORDER.map((kind) => ({
		kind,
		names: byKind.get(kind) ?? []
	})).reduce((a, b) => b.names.length > a.names.length ? b : a);
	if (best.names.length === 0) return [];
	const section = best.kind === "same-level" ? `progress?show=stuck&game=${track}` : GRID_SECTION;
	return [{
		id: `foundational-${track}`,
		text: `${name}: ${phrase(best.kind, best.names.length, levelWord)} (${who(best.names)})`,
		section
	}];
}
/** Today's alert for one game, for its definition's `teacher.alerts`. Nothing while the game is switched off for the class. */
async function foundationalAlerts(game, classId) {
	const [on, data] = await Promise.all([ENABLED[game](classId), foundationalClass(classId)]);
	if (!on) return [];
	return lineFor(game, GAMES[game].name, GAMES[game].levelWord, classRows(data));
}
/** The class's 3 weakest facts in one game, for its definition's `teacher.hardest`. Needs only the skill map's call. */
async function foundationalHardest(game, classId) {
	const map = await classFacts(classId);
	const topic = new Map(IDEAS.flatMap((i) => i.parts.flatMap((p) => p.keys.map((k) => [k, i.label]))));
	return weakestFacts(map.students.map((s) => s.facts), gameKeys(game), {
		minAttempts: 6,
		count: 3
	}).map((f) => ({
		question: keyWords(f.key),
		topic: topic.get(f.key) ?? null,
		attempts: f.attempts,
		correct: f.correct,
		students: f.students,
		...f.commonWrong ? { commonWrong: f.commonWrong } : {}
	}));
}
//#endregion
export { foundationalAlerts, foundationalHardest };

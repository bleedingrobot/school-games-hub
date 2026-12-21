import { F as solveOddEven, I as solvePart, L as solveSkip, M as solveCounting, N as solveEquals, P as solveLine, c as ladderKeyPacks, f as solveGenerated, j as solveArray, n as FORMER_SKILLS, o as currentSkillIds, ot as isBondPairKey, q as TimesTables, r as LADDER, s as focusSkills, t as AutoPack, u as packIdOfKey, ut as parseFactKey } from "./ladder-DXE0-xb9.js";
import { a as y78Options, n as floorRank, r as parseLadderInfo, t as NO_LADDER } from "./place-3nR5JgA_.js";
//#region shared/maths/focus.ts
/**
* The maths focus as the games see it (docs/MATHS-FOCUS-PLAN.md, sections 4 and 8).
*
* The server works out each student's focus (`my_maths_focus()`, `maths_focus_of()`); a game only
* reads the answer and never decides it. This file turns that answer into a safe shape, says it
* in words, builds the pack a game asks its questions from, and marks answers for every skill
* the ladder has built (the server uses `solveParts` to check answers it didn't see being asked).
*/
var AUTO_FOCUS = {
	source: "auto",
	skills: [],
	onlyThese: false,
	endsAt: null,
	canChoose: true,
	own: null,
	ladder: NO_LADDER
};
var SOURCES = [
	"teacher-student",
	"teacher-group",
	"teacher-class",
	"student",
	"auto"
];
var SKILL_ID = /^[a-z0-9-]{1,40}$/;
/** A focus's skills, with ids saved before a skill was split read as the skills it became ("tables-6-9" → ×6 and ×9). */
var cleanSkills = (raw) => Array.isArray(raw) ? currentSkillIds(raw.filter((s) => typeof s === "string" && SKILL_ID.test(s))).slice(0, 12) : [];
/** Reads what the server sent. Anything odd counts as auto: nobody gets a strange focus by accident. */
function parseFocus(raw) {
	if (!raw || typeof raw !== "object") return AUTO_FOCUS;
	const r = raw;
	const source = SOURCES.find((s) => s === r.source) ?? "auto";
	const skills = cleanSkills(r.skills);
	const own = r.own && typeof r.own === "object" ? r.own : null;
	const ownSkills = own ? cleanSkills(own.skills) : [];
	const ends = typeof r.endsAt === "string" && !Number.isNaN(Date.parse(r.endsAt)) ? r.endsAt : null;
	return {
		source: source !== "auto" && skills.length === 0 ? "auto" : source,
		skills: source === "auto" ? [] : skills,
		onlyThese: r.onlyThese === true,
		endsAt: source.startsWith("teacher") ? ends : null,
		canChoose: r.canChoose !== false,
		own: ownSkills.length ? {
			skills: ownSkills,
			onlyThese: own.onlyThese === true
		} : null,
		ladder: parseLadderInfo(r.ladder)
	};
}
/** True when the focus names at least one skill the games can ask today. */
function hasFocus(focus) {
	return !!focus && focus.source !== "auto" && focusSkills(focus).length > 0;
}
var isTeacherFocus = (focus) => focus.source.startsWith("teacher");
/** The class has auto switched on and the student has no focus: the games ask from the whole ladder. */
var usesLadder = (focus) => !hasFocus(focus) && !!focus?.ladder?.on;
/** The ladder facts of a focus (auto off, nothing known, when it has none). */
var ladderOf = (focus) => focus?.ladder ?? NO_LADDER;
/** The same focus, so a game can tell whether it changed. */
var focusKey = (focus) => hasFocus(focus) ? `${focus.source}|${focus.onlyThese ? "only" : "mix"}|${[...focus.skills].sort().join(",")}` : usesLadder(focus) ? `ladder|${floorRank(ladderOf(focus))}${ladderOf(focus).capped ? "|y6" : ""}|${(ladderOf(focus).taught ?? []).join(",")}` : "auto";
/** What the student and teacher see for a skill. */
var skillLabel = (id) => LADDER.find((s) => s.id === id)?.label ?? (Object.hasOwn(FORMER_SKILLS, id) ? FORMER_SKILLS[id].label : id);
/** Short names for notes: "×6, ×9" rather than "Times tables: ×6, ×9". */
function skillShortLabel(id) {
	return skillLabel(id).replace(/^Times tables: /, "");
}
/** "×6 and ×9", "Number facts to 10, ×3 and ×4". */
function skillList(ids) {
	const names = focusSkills({
		skills: ids,
		onlyThese: false
	}).map((s) => skillShortLabel(s.id));
	if (names.length === 0) return "your skills";
	if (names.length === 1) return names[0];
	return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}
var NZ = "Pacific/Auckland";
var nzParts = (date) => {
	const f = new Intl.DateTimeFormat("en-NZ", {
		timeZone: NZ,
		weekday: "long",
		hour: "numeric",
		minute: "numeric",
		hourCycle: "h23",
		year: "numeric",
		month: "numeric",
		day: "numeric"
	});
	const get = Object.fromEntries(f.formatToParts(date).map((p) => [p.type, p.value]));
	return {
		weekday: get.weekday,
		hour: Number(get.hour),
		minute: Number(get.minute),
		key: `${get.year}-${get.month}-${get.day}`
	};
};
/**
* When a teacher's focus ends, in words: "for another 40 minutes", "until Friday", "until 3:30 pm".
* Focuses end at midnight (the end of a day) or an exact time, in New Zealand time.
*/
function describeEnd(endsAt, now = /* @__PURE__ */ new Date()) {
	const end = new Date(endsAt);
	const ms = end.getTime() - now.getTime();
	if (ms <= 0) return "has ended";
	const minutes = Math.round(ms / 6e4);
	if (minutes < 90) return `for another ${minutes} minute${minutes === 1 ? "" : "s"}`;
	const e = nzParts(end);
	if (e.hour === 0 && e.minute === 0) {
		const last = nzParts(/* @__PURE__ */ new Date(end.getTime() - 6e4));
		const today = nzParts(now);
		if (last.key === today.key) return "until tonight";
		return `until ${last.weekday}`;
	}
	const time = new Intl.DateTimeFormat("en-NZ", {
		timeZone: NZ,
		hour: "numeric",
		minute: "2-digit",
		hour12: true
	}).format(end).toLowerCase();
	return nzParts(now).key === e.key ? `until ${time}` : `until ${e.weekday} ${time}`;
}
/**
* What a game should follow right now. A teacher focus that has run out while the page was open (or in a copy kept for offline
* play) no longer counts: the student goes back to their own choice, else to auto. The server decides this too, for real.
*/
function currentFocus(focus, now = /* @__PURE__ */ new Date()) {
	if (!focus) return AUTO_FOCUS;
	if (isTeacherFocus(focus) && focus.endsAt && Date.parse(focus.endsAt) <= now.getTime()) {
		if (focus.canChoose && focus.own) return {
			source: "student",
			skills: focus.own.skills,
			onlyThese: focus.own.onlyThese,
			endsAt: null,
			canChoose: true,
			own: focus.own,
			ladder: focus.ladder
		};
		return {
			...AUTO_FOCUS,
			canChoose: focus.canChoose,
			own: focus.own,
			ladder: focus.ladder
		};
	}
	return focus;
}
/** The note a student sees: why their questions are what they are. */
function focusNote(focus, now = /* @__PURE__ */ new Date()) {
	if (!hasFocus(focus)) return null;
	const what = skillList(focus.skills);
	if (isTeacherFocus(focus)) return `Your teacher picked ${what} ${focus.endsAt ? describeEnd(focus.endsAt, now) : ""}`.trim();
	return `You picked ${what}`;
}
/**
* The pack a game asks its questions from. With no focus it is the times-table pack, exactly
* as before (the campaign or the student's ready step decides), unless the class has auto switched on:
* then it is the whole ladder from the student's place. With a focus it is the ladder
* pack, asking only that focus. `stats` is every record the student has, whatever pack kept it.
*/
function makeFocusPack(stats, focus, opts = {}, random, now) {
	if (usesLadder(focus)) return new AutoPack(stats, random, now, {
		enabledTables: opts.enabledTables,
		division: opts.division,
		floor: floorRank(ladderOf(focus)),
		...y78Options(ladderOf(focus))
	});
	if (!hasFocus(focus)) return new TimesTables(stats.filter((s) => parseFactKey(s.key)), random, now);
	const spec = {
		skills: focus.skills,
		onlyThese: focus.onlyThese
	};
	return new AutoPack(stats, random, now, {
		enabledTables: opts.enabledTables,
		division: opts.division,
		focus: spec
	});
}
/** Splits answers by the pack that keeps their record (times tables, early facts, adding, division, generated skills). */
function groupByPack(answers) {
	const out = /* @__PURE__ */ new Map();
	for (const answer of answers) {
		const pack = packIdOfKey(answer.key);
		if (!pack) continue;
		out.set(pack, [...out.get(pack) ?? [], answer]);
	}
	return out;
}
var ladderKeys = ladderKeyPacks();
for (let a = 1; a <= 12; a++) for (let b = a; b <= 12; b++) ladderKeys.set(`mul:${a}x${b}`, "times-tables");
/** True for a mastery key the games record under a focus. */
var isFocusKey = (key) => ladderKeys.has(key) || isBondPairKey(key);
var NUMBER = /^\d{1,4}$/;
var num = (text) => NUMBER.test(text) ? Number(text) : NaN;
var whole = (n) => Number.isInteger(n) && n >= 0;
/** The adding and pairs-that-make-N records for two numbers that add to `total`. */
function sumKeys(p, q, total, tenLess = false) {
	const keys = [];
	const lo = Math.min(p, q);
	const hi = Math.max(p, q);
	keys.push(`add:${lo}+${hi}`);
	if (total === 10) keys.push(`bond10:${lo}+${hi}`);
	if (total === 20) keys.push(`bond20:${lo}+${hi}`);
	if (p === q) keys.push(`dbl:${p}`);
	if (hi === 10 && lo >= 1 && lo <= 9) keys.push(`${tenLess ? "tenless" : "tenand"}:${lo}`);
	if (lo === 10 && hi >= 10 && hi <= 19) keys.push(`tenup:${hi}`, `tendown:${hi + 10}`);
	return keys;
}
/** The times-table and division-fact records for n ÷ d = q. */
function divKeys(n, d, q) {
	const keys = [];
	if (d >= 1 && d <= 12 && q >= 1 && q <= 12) keys.push(`mul:${Math.min(d, q)}x${Math.max(d, q)}`);
	keys.push(`div:${n}/${d}`);
	if (d === 2) keys.push(`half:${n}`);
	return keys;
}
/**
* Works a question out from how it was shown (['7', '+', '?', '=', '10']): its answer, and the
* records it could count towards. Null if no ladder skill asks that shape. The server uses this
* to check answers from a solo game it didn't see being asked. It knows nothing the generators
* don't: the tests make thousands of questions and check this agrees with every one.
*/
function solveParts(parts) {
	if (!Array.isArray(parts) || !parts.every((p) => typeof p === "string")) return null;
	const p = parts;
	const generated = solveGenerated(p);
	if (generated) return {
		answer: generated.answer,
		keys: [generated.key]
	};
	const skip = solveSkip(p);
	if (skip) return isFocusKey(skip.key) ? {
		answer: skip.answer,
		keys: [skip.key]
	} : null;
	const part = solvePart(p);
	if (part) return isFocusKey(part.key) ? {
		answer: part.answer,
		keys: [part.key]
	} : null;
	const oddEven = solveOddEven(p);
	if (oddEven) return isFocusKey(oddEven.key) ? {
		answer: oddEven.answer,
		keys: [oddEven.key]
	} : null;
	const equals = solveEquals(p);
	if (equals) return isFocusKey(equals.key) ? {
		answer: equals.answer,
		keys: [equals.key]
	} : null;
	const counting = solveCounting(p);
	if (counting) return isFocusKey(counting.key) ? {
		answer: counting.answer,
		keys: [counting.key]
	} : null;
	const line = solveLine(p);
	if (line) return isFocusKey(line.key) ? {
		answer: line.answer,
		keys: [line.key]
	} : null;
	const array = solveArray(p);
	if (array) return isFocusKey(array.key) ? {
		answer: array.answer,
		keys: [array.key]
	} : null;
	const blanks = p.filter((x) => x === "?").length;
	let answer = NaN;
	let keys = [];
	if (p.length === 4 && p[0] === "Double" && p[2] === "=" && p[3] === "?") {
		const n = num(p[1]);
		answer = 2 * n;
		keys = [`dbl:${n}`];
	} else if (p.length === 5 && p[0] === "Half" && p[1] === "of" && p[3] === "=" && p[4] === "?") {
		const n = num(p[2]);
		answer = n / 2;
		keys = [`half:${n}`];
	} else if (p.length === 5 && p[3] === "=" && blanks === 1) {
		const [x, op, y, , z] = p;
		const [a, b, c] = [
			num(x),
			num(y),
			num(z)
		];
		if (op === "+") {
			const [addendA, addendB, total] = z === "?" ? [
				a,
				b,
				a + b
			] : x === "?" ? [
				c - b,
				b,
				c
			] : [
				a,
				c - a,
				c
			];
			answer = z === "?" ? total : x === "?" ? addendA : addendB;
			if (whole(addendA) && whole(addendB)) keys = sumKeys(addendA, addendB, total, z !== "?");
		} else if (op === "−") {
			if (z === "?") {
				answer = a - b;
				if (whole(answer)) keys = sumKeys(b, answer, a, true);
			} else if (y === "?") {
				answer = a - c;
				if (whole(answer)) keys = sumKeys(c, answer, a, true);
			}
		} else if (op === "×") {
			const [f, g, product] = z === "?" ? [
				a,
				b,
				a * b
			] : x === "?" ? [
				c / b,
				b,
				c
			] : [
				a,
				c / a,
				c
			];
			answer = z === "?" ? product : x === "?" ? f : g;
			if (Number.isInteger(f) && Number.isInteger(g) && f * g === product && f >= 1 && f <= 12 && g >= 1 && g <= 12) keys = [`mul:${Math.min(f, g)}x${Math.max(f, g)}`];
		} else if (op === "÷") {
			if (z === "?") {
				answer = a / b;
				if (whole(answer) && b > 0) keys = divKeys(a, b, answer);
			} else if (y === "?") {
				answer = a / c;
				if (whole(answer) && c > 0) keys = divKeys(a, answer, c);
			}
		}
	}
	if (!whole(answer) || answer > 1e3) return null;
	keys = keys.filter(isFocusKey);
	return keys.length ? {
		answer,
		keys
	} : null;
}
//#endregion
export { groupByPack as a, isTeacherFocus as c, skillList as d, solveParts as f, focusNote as i, makeFocusPack as l, currentFocus as n, hasFocus as o, focusKey as r, isFocusKey as s, AUTO_FOCUS as t, parseFocus as u };

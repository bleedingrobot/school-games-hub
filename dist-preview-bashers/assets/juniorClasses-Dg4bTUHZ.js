import { t as supabase } from "./supabase-DvvZNEBB.js";
import "./ladder-DXE0-xb9.js";
//#region shared/kit/mistakes.ts
/** Tags each candidate with its kind. `kindOf` gives null for a right answer, which is dropped, as is a repeat. */
function tagWrongs(candidates, kindOf) {
	const seen = /* @__PURE__ */ new Set();
	return candidates.flatMap((n) => {
		const kind = kindOf(n);
		if (kind === null || seen.has(n)) return [];
		seen.add(n);
		return [{
			n,
			kind
		}];
	});
}
/** How many of these choices (the right answer included, counted once) share the right answer's tell: same ending, same parity, same teen shape. */
function sharingTell(answer, choices, tellOf) {
	const tell = tellOf(answer);
	return [.../* @__PURE__ */ new Set([answer, ...choices])].filter((n) => tellOf(n) === tell).length;
}
/** True when elimination by shape leaves a real choice: at most `max` (2) of the choices, the answer included, share its tell. */
var atMostShareTell = (answer, choices, tellOf, max = 2) => sharingTell(answer, choices, tellOf) <= max;
/** How many units a total is from the target (0 is right; negative is under). A unit is 1, or 10 or 100 on the bigger sums. */
var unitsOff = (total, target, unit = 1) => (total - target) / unit;
/**
* The size of a mistake: 'one' when a single unit off (the game says which kind that is, so it can tell a dot out from a
* tens slip), 'over' or 'under' when two or more. Null when right.
*/
function kindByUnits(units, kinds) {
	if (units === 0) return null;
	if (Math.abs(units) === 1) return kinds.one;
	return units > 0 ? kinds.over : kinds.under;
}
/** True when two of the numbers on screen are one unit off the target: the tempting near miss every full tray has. */
var hasNearMiss = (numbers, target, unit = 1) => numbers.some((x, i) => numbers.some((y, j) => j > i && Math.abs(x + y - target) === unit));
var NEW_GO = {
	phase: "free",
	wrong: 0
};
/** The next state of a go. Taps are not allowed during 'look'; the screen ignores them, and a stray wrong there changes nothing. */
function stepGo(state, event, lookAt = 2) {
	switch (event) {
		case "right": return NEW_GO;
		case "lookDone": return state.phase === "look" ? {
			...state,
			phase: "redo"
		} : state;
		case "wrong":
			if (state.phase === "look") return state;
			if (state.phase === "redo") return {
				phase: "redo",
				wrong: state.wrong + 1
			};
			return state.wrong + 1 >= lookAt ? {
				phase: "look",
				wrong: state.wrong + 1
			} : {
				phase: "why",
				wrong: state.wrong + 1
			};
	}
}
/** True when the answer had time to be a thought. */
var thoughtOf = (ms) => ms >= 600;
//#endregion
//#region src/data/juniorClasses.ts
/**
* The 11 junior games' class numbers for the teacher's Games tab, in one call (teacher_junior_classes,
* docs/plans/teacher-shared/PLAN.md stage T2). Each game's fetch<Game>Class asks here: the first one starts the call and the
* others share its answer, so opening the Games tab makes 1 call instead of 11. An answer is kept for 20 seconds.
*/
var KEEP_MS = 2e4;
var last = null;
function allFor(classId) {
	if (last && last.classId === classId && Date.now() - last.at < KEEP_MS) return last.answer;
	const answer = Promise.resolve(supabase.rpc("teacher_junior_classes", { target_class: classId })).then(({ data, error }) => error || !data || typeof data !== "object" ? null : data, () => null);
	const mine = {
		classId,
		at: Date.now(),
		answer
	};
	last = mine;
	answer.then((a) => {
		if (a === null && last === mine) last = null;
	});
	return answer;
}
/** One junior game's part of the class answer, or null if it couldn't be read. */
async function juniorClass(classId, game) {
	const part = (await allFor(classId))?.[game];
	return part && typeof part === "object" ? part : null;
}
//#endregion
export { hasNearMiss as a, stepGo as c, atMostShareTell as i, tagWrongs as l, thoughtOf as n, kindByUnits as o, NEW_GO as r, sharingTell as s, juniorClass as t, unitsOff as u };

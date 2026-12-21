import { n as __exportAll } from "./rolldown-runtime-Bk_YeHJf.js";
import { ht as UNTIMED_PACK_IDS, pt as LONGEST_ANSWER_MS, r as LADDER } from "./ladder-DXE0-xb9.js";
//#region shared/maths/untimed.ts
/**
* Skills that are not timed (James, 23 Nov 2026): a right answer marks the fact off however long it took. These are questions
* a student works out rather than recalls (rounding, order of operations, a percentage of an amount), and the hands-on junior
* games where the answer is dragged or built (number lines, bundles, arrays). Facts to recall (number facts, doubles, skip
* counting, times tables, bonds) stay timed: quick recall is the point of them.
*
* These are the defaults. A school admin can switch any skill either way on Admin → Ladder timing (James, 2 Dec 2026): the
* switched skills live in the database (`ladder_timing`), and every game and the question box load them with `refreshTiming`.
*/
var untimed_exports = /* @__PURE__ */ __exportAll({
	UNTIMED_MS: () => UNTIMED_MS,
	UNTIMED_PACKS: () => UNTIMED_PACKS,
	UNTIMED_SKILLS: () => UNTIMED_SKILLS,
	isDefaultUntimed: () => isDefaultUntimed,
	isKnownSkill: () => isKnownSkill,
	isLadderKey: () => isLadderKey,
	isSkillUntimed: () => isSkillUntimed,
	isUntimed: () => isUntimed,
	ladderSkillOf: () => ladderSkillOf,
	parseTiming: () => parseTiming,
	refreshTiming: () => refreshTiming,
	setTiming: () => setTiming
});
var UNTIMED_SKILLS = [
	"round-10-100",
	"round-1000",
	"estimate-y3",
	"round-big",
	"factor-pairs",
	"fraction-of",
	"percent-of",
	"whole-from-fraction",
	"bedmas",
	"number-line-100",
	"number-line-1000",
	"balance-10",
	"balance-20",
	"true-false",
	"bundles-50",
	"place-value-100",
	"regroup-100",
	"ten-more-less-100",
	"place-value-1000",
	"equal-rows",
	"arrays-turn",
	"sharing-rows",
	"cut-arrays",
	"count-out-10",
	"count-out-20"
];
/**
* Whole packs that are not timed: the topic packs of Maths Monsters and Dragon Maths (word problems with money, patterns,
* place value, fractions and decimals) and Clans' quests. Their questions take reading.
*/
var UNTIMED_PACKS = UNTIMED_PACK_IDS;
/** The quick time that makes any kept answer quick: every answer time is kept as at most this. */
var UNTIMED_MS = LONGEST_ANSWER_MS;
var DEFAULT_UNTIMED = new Set(UNTIMED_SKILLS);
/** Skills switched on Admin → Ladder timing: skill id → untimed. */
var switched = /* @__PURE__ */ new Map();
/** True when the skill is untimed by default (the list above). */
var isDefaultUntimed = (skill) => DEFAULT_UNTIMED.has(skill);
/** True when the skill is untimed now: the admin's choice if there is one, else the default. */
var isSkillUntimed = (skill) => switched.get(skill) ?? DEFAULT_UNTIMED.has(skill);
var keysOfUntimed = () => new Set(LADDER.filter((s) => isSkillUntimed(s.id)).flatMap((s) => s.keys));
var untimedKeys = keysOfUntimed();
/** The ladder skill a mastery key belongs to (the first, if a key were ever in two). */
var skillOfKey = /* @__PURE__ */ new Map();
for (const s of LADDER) for (const k of s.keys) if (!skillOfKey.has(k)) skillOfKey.set(k, s.id);
/** True when this key is on the ladder, so a question for it is timed or untimed (other questions are neither). */
var isLadderKey = (key) => skillOfKey.has(key);
/**
* The ladder skill of a key (undefined off the ladder). Server-marked games send this with a question instead of its key,
* which could give the answer away, so the question box can still show the clock (James, 2 Dec 2026).
*/
/**
* True when this page's ladder has the skill. A page left open across a publish gets questions for new skills from the
* up-to-date server but has no Help me for them, so the question box offers an update instead (5 Dec 2026).
*/
var isKnownSkill = (skill) => LADDER.some((s) => s.id === skill);
var ladderSkillOf = (key) => key ? skillOfKey.get(key) : void 0;
/** The switched skills from `ladder_timing_list()`; anything that isn't a list of { skill, untimed } is left out. */
function parseTiming(raw) {
	if (!Array.isArray(raw)) return [];
	return raw.flatMap((r) => r && typeof r === "object" && typeof r.skill === "string" && typeof r.untimed === "boolean" ? [{
		skill: r.skill,
		untimed: r.untimed
	}] : []);
}
/** Uses these switched skills from now on (the rest go back to their defaults). */
function setTiming(choices) {
	switched = new Map(choices.map((c) => [c.skill, c.untimed]));
	untimedKeys = keysOfUntimed();
}
var loadedAt = -Infinity;
var loading = null;
/**
* Loads the switched skills (`ladder_timing_list()` through `fetchList`) unless they were loaded in the last `maxAgeMs`, so a
* change on Admin → Ladder timing reaches a game's next save and a pupil's next question within a minute. A failed load keeps
* what was there before (the defaults, at first) and tries again next time; it never throws.
*/
function refreshTiming(fetchList, maxAgeMs = 6e4) {
	if (Date.now() - loadedAt < maxAgeMs) return Promise.resolve();
	return loading ??= (async () => {
		try {
			const { data, error } = await fetchList();
			if (!error) {
				setTiming(parseTiming(data));
				loadedAt = Date.now();
			}
		} catch {} finally {
			loading = null;
		}
	})();
}
/** True when a right answer to this key marks it off however long it took. */
var isUntimed = (key, pack) => !!pack && UNTIMED_PACKS.includes(pack) || untimedKeys.has(key);
//#endregion
export { ladderSkillOf as a, isUntimed as i, isKnownSkill as n, untimed_exports as o, isLadderKey as r, UNTIMED_MS as t };

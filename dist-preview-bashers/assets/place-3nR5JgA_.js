import { D as Y78_SLOW_KEYS, a as currentPlaceId, l as ladderProgress, p as Y6_SLOW_KEYS, r as LADDER } from "./ladder-DXE0-xb9.js";
//#region shared/maths/slow.ts
/**
* Question types that take two steps (James, 24 Nov 2026: "12 seconds for two-step types"): 5s + 3 = 18, sharing in a ratio,
* 20% off $45. A right answer within `SLOW_QUICK_MS` counts as quick for these, instead of the pack's 8 seconds. One-step
* types keep the pack's quick time. Listed by mastery key (question type), so one skill can hold both kinds.
*
* Kept apart from untimed.ts on purpose: these are still timed, as recall is the point of the hub.
*/
var SLOW_QUICK_MS = 12e3;
/** Mastery keys of two-step types. Each Year 6 and Year 7-8 card adds its own. */
var SLOW_KEYS = /* @__PURE__ */ new Set([...Y6_SLOW_KEYS, ...Y78_SLOW_KEYS]);
/** The quick time for one answer's record: 12 s for a two-step type, otherwise the pack's own. */
var quickMsForKey = (key, packQuickMs) => SLOW_KEYS.has(key) ? Math.max(SLOW_QUICK_MS, packQuickMs) : packQuickMs;
//#endregion
//#region shared/maths/place.ts
var NO_LADDER = {
	on: false,
	placed: null,
	placement: null,
	furthest: null
};
var ID = /^[a-z0-9-]{1,40}$/;
/** A saved skill id, read as it is now (a place saved on "tables-6-9" is on "tables-6"). Null if it isn't a built skill. */
var skillId = (v) => {
	if (typeof v !== "string" || !ID.test(v)) return null;
	const id = currentPlaceId(v);
	return LADDER.some((s) => s.id === id && s.built) ? id : null;
};
function parseLadderInfo(raw) {
	if (!raw || typeof raw !== "object") return NO_LADDER;
	const r = raw;
	const placement = skillId(r.placement);
	const placed = r.placed === "skipped" ? "skipped" : r.placed === "done" && placement ? "done" : null;
	const yearLevel = typeof r.yearLevel === "number" && Number.isInteger(r.yearLevel) ? r.yearLevel : null;
	return {
		on: r.on === true,
		placed,
		placement: placed === "done" ? placement : null,
		furthest: skillId(r.furthest),
		...yearLevel !== null ? { yearLevel } : {},
		...r.capped === true ? { capped: true } : {},
		...Array.isArray(r.taught) ? { taught: r.taught.filter((t) => typeof t === "string" && ID.test(t)).slice(0, 60) } : {}
	};
}
var indexOfSkill = (id) => id ? LADDER.findIndex((s) => s.id === id) : -1;
/** The Year 7-8 options a pupil's ladder facts give: stopped at Year 6, and what their class has been taught. */
var y78Options = (info) => ({
	...info.capped ? { capAtYear6: true } : {},
	y78Taught: info.taught ?? []
});
/** The floor under a student's place: an index into `LADDER`. */
function floorRank(info) {
	const start = info.placed === "done" ? indexOfSkill(info.placement) : -1;
	return Math.max(0, start, indexOfSkill(info.furthest));
}
/** The student's place on the ladder, with the floor applied. */
function placeProgress(stats, info, opts = {}) {
	return ladderProgress(stats, {
		...opts,
		floor: floorRank(info),
		...y78Options(info)
	});
}
//#endregion
export { y78Options as a, placeProgress as i, floorRank as n, quickMsForKey as o, parseLadderInfo as r, NO_LADDER as t };

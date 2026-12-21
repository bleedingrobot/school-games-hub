import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as useSetting } from "./useSetting-BROqE9cY.js";
import { a as saveNeonJumpSetting, n as fetchNeonJumpSettings, r as fetchNeonJumpStudent, s as LEVELS } from "./neonjump-B0r75DTd.js";
import { n as SettingChoice } from "./Settings-OMRfrYgt.js";
import { a as golds, c as levelsFinished, r as chipsFound } from "./collection-CPQJHQnf.js";
//#region src/pages/TeacherNeonJump.tsx
/**
* Neon Jump on the teacher pages (docs/NEONJUMP-PLAN.md section 5): the Games table's drawer with the maths setting for the
* header's class, and one line on a student's page that opens to their levels and medals. Loaded only when opened. The
* on/off switch is in the Games table row (src/games/neonjump/teacher.ts).
*/
var import_jsx_runtime = require_jsx_runtime();
var MATHS_CHOICES = [
	{
		value: "off",
		label: "Off",
		detail: "No questions: stations are plain checkpoints, the doors show arrows and the boss pads drop the shields by themselves. Medal times allow for it."
	},
	{
		value: "choose",
		label: "Choose",
		detail: "Questions on, as for On (Neon Jump has no student choice yet)."
	},
	{
		value: "on",
		label: "On",
		detail: "A question from each student’s own focus at every charging station and boss pad, and quick-fact answer doors from level 3."
	}
];
/** The drawer on the Games table, for the header's class. */
function NeonJumpTeacherSettings({ classId }) {
	const settings = useSetting(() => fetchNeonJumpSettings(classId), [classId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "panel teacher__switch",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingChoice, {
			label: "Maths in Neon Jump",
			about: "Right answers take time off (stations 3 s, doors 2 s) and drop the bosses' shields. A wrong answer loses nothing and shows the right one.",
			options: MATHS_CHOICES,
			value: settings.value?.maths ?? null,
			loadFailed: settings.failed,
			save: (maths) => saveNeonJumpSetting({ maths }, classId)
		}), settings.value?.enabled === false && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "panel__empty",
			children: "Neon Jump is off for this class, so this only matters once it’s on."
		})]
	});
}
/** "4 of 10 levels · 2 golds · 7 of 30 data chips", or null if they haven't played. */
async function neonJumpStudentSummary(student) {
	const s = await fetchNeonJumpStudent(student);
	if (!s) return null;
	const g = golds(s.progress);
	return [
		`${levelsFinished(s.progress)} of ${LEVELS.length} levels`,
		`${g} gold${g === 1 ? "" : "s"}`,
		`${chipsFound(s.progress)} of 30 data chips`
	].join(" · ");
}
var MEDAL = {
	gold: "gold",
	silver: "silver",
	bronze: "bronze"
};
/** A student's levels and medals (the line on their page opens to this). */
function NeonJumpStudentPanel({ student }) {
	const loaded = useSetting(async () => ({ s: await fetchNeonJumpStudent(student) }), [student]);
	if (loaded.failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "panel__empty",
		children: "We couldn’t load Neon Jump for this student."
	});
	if (!loaded.value) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "panel__empty",
		children: "Loading…"
	});
	const s = loaded.value.s;
	if (!s) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "panel__empty",
		children: "Not played yet."
	});
	const played = LEVELS.filter((l) => (s.progress.levels[l.id]?.finishes ?? 0) > 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "Neon Jump",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
			s.runs,
			" levels finished in all. Last played ",
			new Date(s.lastPlayed).toLocaleDateString("en-NZ", {
				weekday: "long",
				day: "numeric",
				month: "long"
			}),
			".",
			" ",
			s.progress.stationsRight ?? 0,
			" station questions and ",
			s.progress.doorsRight,
			" answer doors right in all."
		] }), played.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: played.map((l) => {
			const r = s.progress.levels[l.id];
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				l.name,
				": ",
				r.finishes,
				" finish",
				r.finishes === 1 ? "" : "es",
				r.medal ? `, ${MEDAL[r.medal]}` : "",
				r.best !== null && r.best !== void 0 ? `, best ${r.best.toFixed(1)} s` : "",
				", ",
				r.chips.filter(Boolean).length,
				" of 3 chips",
				r.gear ? ", golden gear" : ""
			] }, l.id);
		}) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No level finished yet." })]
	});
}
//#endregion
export { NeonJumpStudentPanel, NeonJumpTeacherSettings, neonJumpStudentSummary };

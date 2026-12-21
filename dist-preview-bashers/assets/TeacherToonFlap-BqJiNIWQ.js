import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as useSetting } from "./useSetting-BROqE9cY.js";
import { n as LEVELS } from "./levels--oYHrn-u.js";
import { i as fetchToonFlapStudent, o as saveToonFlapSetting, r as fetchToonFlapSettings } from "./toonflap-uRnMxyIR.js";
import { a as SettingToggle } from "./Settings-OMRfrYgt.js";
import { d as levelsFinished, s as golds, t as FLYERS } from "./collection-DoCFdfue.js";
//#region src/pages/TeacherToonFlap.tsx
/**
* Toon Flap on the teacher pages (docs/TOON-FLAP-PLAN.md, stage F.5): the Games table's drawer with the maths and read-time
* settings for the header's class, and one line on a student's page that opens to their levels and medals. Loaded only when
* opened. The on/off switch is in the Games table row (src/games/toonflap/teacher.ts).
*/
var import_jsx_runtime = require_jsx_runtime();
/** The drawer on the Games table, for the header's class. */
function ToonFlapTeacherSettings({ classId }) {
	const settings = useSetting(() => fetchToonFlapSettings(classId), [classId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "panel teacher__switch",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingToggle, {
				label: "Maths in flight",
				about: "Checks on the perches (a question from each student's focus, right = 3 seconds off) and answer gaps from level 3. Off: the perches are plain rests and the gaps show arrows, and the medal times allow for it.",
				value: settings.value ? settings.value.maths !== "off" : null,
				loadFailed: settings.failed,
				save: (on) => saveToonFlapSetting({ maths: on ? "on" : "off" }, classId)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingToggle, {
				label: "Read time at answer signs",
				about: "The flight pauses at each answer sign until the student taps Go, so they have time to think about the answer.",
				value: settings.value?.readTime ?? null,
				loadFailed: settings.failed,
				save: (readTime) => saveToonFlapSetting({ readTime }, classId)
			}),
			settings.value?.enabled === false && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "panel__empty",
				children: "Toon Flap is off for this class, so these only matter once it’s on."
			})
		]
	});
}
/** "4 of 10 levels · 2 golds · 31 checks right · flies the Puppy Plane", or null if they haven't played. */
async function toonFlapStudentSummary(student) {
	const s = await fetchToonFlapStudent(student);
	if (!s) return null;
	const parts = [
		`${levelsFinished(s.progress)} of ${LEVELS.length} levels`,
		`${golds(s.progress)} gold${golds(s.progress) === 1 ? "" : "s"}`,
		`${s.progress.checksRight} checks right`
	];
	const flyer = FLYERS.find((f) => f.id === s.flyer);
	if (flyer) parts.push(`flies the ${flyer.name}`);
	return parts.join(" · ");
}
var MEDAL = {
	gold: "gold",
	silver: "silver",
	bronze: "bronze"
};
/** A student's levels and medals (the line on their page opens to this). */
function ToonFlapStudentPanel({ student }) {
	const loaded = useSetting(async () => ({ s: await fetchToonFlapStudent(student) }), [student]);
	if (loaded.failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "panel__empty",
		children: "We couldn’t load Toon Flap for this student."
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
		"aria-label": "Toon Flap",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
			s.runs,
			" flights finished. Last played ",
			new Date(s.lastPlayed).toLocaleDateString("en-NZ", {
				weekday: "long",
				day: "numeric",
				month: "long"
			}),
			".",
			" ",
			s.progress.checksRight,
			" checks right and ",
			s.progress.rightGaps,
			" answer gaps picked right in all."
		] }), played.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: played.map((l) => {
			const r = s.progress.levels[l.id];
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				l.name,
				": ",
				r.finishes,
				" finish",
				r.finishes === 1 ? "" : "es",
				r.medal ? `, ${MEDAL[r.medal]}` : "",
				r.best !== null ? `, best ${r.best.toFixed(1)} s` : ""
			] }, l.id);
		}) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No level finished yet." })]
	});
}
//#endregion
export { ToonFlapStudentPanel, ToonFlapTeacherSettings, toonFlapStudentSummary };

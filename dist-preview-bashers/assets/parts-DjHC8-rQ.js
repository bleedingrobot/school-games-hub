import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as useSetting } from "./useSetting-BROqE9cY.js";
import "./Settings-OMRfrYgt.js";
//#region src/teacher/junior/parts.tsx
var import_jsx_runtime = require_jsx_runtime();
/** "Tuesday 25 November": the date style the pupil panels use. */
var DAY = {
	weekday: "long",
	day: "numeric",
	month: "long"
};
var when = (iso, options = DAY) => new Date(iso).toLocaleDateString("en-NZ", options);
/** A saved day ("2026-11-25"), read at midday so no time zone moves it to another date. */
var whenDay = (day) => when(`${day}T12:00:00`);
/** The commonest kind of first wrong choice, in plain words, or that none stands out yet. */
var slipLine = (words, slip) => slip ? `Usual slip: ${words[slip]}` : "No single slip stands out yet";
/** "Finding these hardest: 8 + 5, 7 + 6." or, with none, `none`. */
function HardestLine({ hardest, words, none = "No fact is giving trouble right now." }) {
	return hardest?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
		"Finding these hardest: ",
		hardest.map(words).join(", "),
		"."
	] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: none });
}
/** The Games table drawer: the help setting (`children`, given the class's settings) and a note when the game is off. */
function JuniorDrawer({ name, classId, load, children }) {
	const settings = useSetting(() => load(classId), [classId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "panel teacher__switch",
		children: [children(settings), settings.value?.enabled === false && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "panel__empty",
			children: [name, " is off for this class, so this only matters once it’s on."]
		})]
	});
}
/** A pupil's panel: loading, couldn't load and not played yet, then `children` with their progress. */
function JuniorPupil({ name, student, load, children }) {
	const loaded = useSetting(async () => ({ progress: await load(student) }), [student]);
	if (loaded.failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "panel__empty",
		children: [
			"We couldn’t load ",
			name,
			" for this student."
		]
	});
	if (!loaded.value) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "panel__empty",
		children: "Loading…"
	});
	if (!loaded.value.progress) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "panel__empty",
		children: "Not played yet."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: children(loaded.value.progress) });
}
/** Counts of each metal, in METALS order, skipping none: "2 gold, 1 silver" (`label` renames a metal, e.g. 'twine' → 'unchanged'). */
var metalCounts = (metals, have, label = (m) => m) => metals.map((metal) => [metal, have.filter((m) => m === metal).length]).filter(([, n]) => n > 0).map(([metal, n]) => `${n} ${label(metal)}`).join(", ");
//#endregion
export { slipLine as a, metalCounts as i, JuniorDrawer as n, when as o, JuniorPupil as r, whenDay as s, HardestLine as t };

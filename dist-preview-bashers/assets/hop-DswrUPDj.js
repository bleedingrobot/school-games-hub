import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { f as METALS, i as fetchHopStudent, o as saveHopSetting, p as pondAfter, r as fetchHopSettings, u as DAYS_PER_JAR } from "./hop-BKaTTk67.js";
import { t as SLIP_WORDS } from "./words-iRxHyZAE.js";
import { a as SettingToggle } from "./Settings-OMRfrYgt.js";
import { t as FRIEND_NAMES } from "./art-58PGwjYm.js";
import { o as stepWords } from "./config-CWETzsa1.js";
import { a as slipLine, i as metalCounts, n as JuniorDrawer, o as when, r as JuniorPupil, s as whenDay } from "./parts-DjHC8-rQ.js";
//#region src/teacher/junior/hop.tsx
/**
* Hop's Glow-worm Pond on the teacher pages (docs/HOP-PLAN.md, Stage 4): the Games table's drawer with the hops' step
* labels on or off for the header's class, and one line on a student's page that opens to show their pond. Loaded only
* when opened. The on/off switch is in the Games table row (src/games/hop/teacher.ts). Shared parts: ./parts.
*/
var import_jsx_runtime = require_jsx_runtime();
var NAME = "Hop’s Glow-worm Pond";
/** The drawer on the Games table, for the header's class. */
function HopTeacherSettings({ classId }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JuniorDrawer, {
		name: NAME,
		classId,
		load: fetchHopSettings,
		children: (settings) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingToggle, {
			label: "Help",
			about: "Step labels (like +2) over each hop. On: each hop shows its step (+2) over the arc, bold at first, then faint, then gone, fact by fact as each student shows they know it. A student who gets three hops in a row wrong at the first try sees the labels again for the rest of that round. Off: no labels, from the first day.",
			value: settings.value?.labels ?? null,
			loadFailed: settings.failed,
			save: (on) => saveHopSetting({ labels: on }, classId)
		})
	});
}
/** "Day 12 of 30 · counting in fives · 1 Golden Glow Jar", or null if they haven't played. */
async function hopStudentSummary(student) {
	const s = await fetchHopStudent(student);
	if (!s) return null;
	const pond = pondAfter(s.daysDone);
	const parts = [stepWords("hop", s.reached), `${pond.day} of ${DAYS_PER_JAR} days done`];
	if (pond.jars) parts.push(`${pond.jars} Golden Glow ${pond.jars === 1 ? "Jar" : "Jars"}`);
	if (s.slip && SLIP_WORDS[s.slip]) parts.push(`usual slip: ${SLIP_WORDS[s.slip]}`);
	return parts.join(" · ");
}
/** What a student's pond looks like now (the line on their page opens to this). */
function HopStudentPanel({ student }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JuniorPupil, {
		name: NAME,
		student,
		load: fetchHopStudent,
		children: ({ daysDone, lastPadDay, reached, lastPlayed, slip }) => {
			const pond = pondAfter(daysDone);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-label": NAME,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Helping ",
						FRIEND_NAMES[pond.friend],
						" across the pond. Lily pads: ",
						metalCounts(METALS, pond.pads),
						". On ",
						stepWords("hop", reached),
						".",
						lastPadDay && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							" Last pad changed ",
							whenDay(lastPadDay),
							"."
						] })
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Last played ",
						when(lastPlayed),
						". Golden Glow Jars so far: ",
						pond.jars,
						"."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [slipLine(SLIP_WORDS, slip), "."] })
				]
			});
		}
	});
}
//#endregion
export { HopStudentPanel, HopTeacherSettings, hopStudentSummary };

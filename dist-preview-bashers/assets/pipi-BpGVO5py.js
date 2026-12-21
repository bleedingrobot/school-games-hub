import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as SLIP_WORDS } from "./words-DYsI2Yp7.js";
import { _ as METALS, h as DAYS_PER_PEARL, i as fetchPipiStudent, o as savePipiSetting, r as fetchPipiSettings, v as beachAfter } from "./pipi-D23Pz7vQ.js";
import { a as SettingToggle } from "./Settings-OMRfrYgt.js";
import { t as FRIEND_NAMES } from "./art-DVe_Ji0C.js";
import { o as stepWords } from "./config-CWETzsa1.js";
import { a as slipLine, i as metalCounts, n as JuniorDrawer, o as when, r as JuniorPupil, s as whenDay } from "./parts-DjHC8-rQ.js";
//#region src/teacher/junior/pipi.tsx
/**
* Pipi's Hidden Shells on the teacher pages (docs/PIPI-PLAN.md): the Games table's drawer with the help in the sand on or
* off for the header's class, and one line on a student's page that opens to show their beach. Loaded only when opened.
* The on/off switch is in the Games table row (src/games/pipi/teacher.ts). Shared parts: ./parts.
*/
var import_jsx_runtime = require_jsx_runtime();
var NAME = "Pipi’s Hidden Shells";
/** The drawer on the Games table, for the header's class. */
function PipiTeacherSettings({ classId }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JuniorDrawer, {
		name: NAME,
		classId,
		load: fetchPipiSettings,
		children: (settings) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingToggle, {
			label: "Help",
			about: "Outlines in the sand where the hiding shells are. On: the pipi sit in a five-frame or ten-frame and the hiding ones leave an outline, bold at first, then faint, then gone, split by split as each student shows they know it. A student who gets three goes in a row wrong at the first try sees the frame and outlines again for the rest of that round. Off: no frame and no outlines, from the first day.",
			value: settings.value?.help ?? null,
			loadFailed: settings.failed,
			save: (on) => savePipiSetting({ help: on }, classId)
		})
	});
}
/** "Step 2 of 5: Halves to 10 · 12 of 30 days done · 1 Golden Pearl", or null if they haven't played. */
async function pipiStudentSummary(student) {
	const s = await fetchPipiStudent(student);
	if (!s) return null;
	const beach = beachAfter(s.daysDone);
	const parts = [stepWords("pipi", s.reached), `${beach.day} of ${DAYS_PER_PEARL} days done`];
	if (beach.pearls) parts.push(`${beach.pearls} Golden ${beach.pearls === 1 ? "Pearl" : "Pearls"}`);
	if (s.slip && SLIP_WORDS[s.slip]) parts.push(`usual slip: ${SLIP_WORDS[s.slip]}`);
	return parts.join(" · ");
}
/** What a student's beach looks like now (the line on their page opens to this). */
function PipiStudentPanel({ student }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JuniorPupil, {
		name: NAME,
		student,
		load: fetchPipiStudent,
		children: ({ daysDone, lastShellDay, reached, lastPlayed, slip }) => {
			const beach = beachAfter(daysDone);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-label": NAME,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"On the beach with ",
						FRIEND_NAMES[beach.friend],
						". Magic shells: ",
						metalCounts(METALS, beach.shells),
						". On ",
						stepWords("pipi", reached),
						".",
						lastShellDay && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							" Last shell changed ",
							whenDay(lastShellDay),
							"."
						] })
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Last played ",
						when(lastPlayed),
						". Golden Pearls so far: ",
						beach.pearls,
						"."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [slipLine(SLIP_WORDS, slip), "."] })
				]
			});
		}
	});
}
//#endregion
export { PipiStudentPanel, PipiTeacherSettings, pipiStudentSummary };

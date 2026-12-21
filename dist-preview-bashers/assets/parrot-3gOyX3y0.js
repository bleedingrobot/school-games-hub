import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { _ as METALS, b as FRIEND_NAMES, g as DAYS_PER_BELL, i as fetchParrotStudent, o as saveParrotSetting, r as fetchParrotSettings, v as ropeAfter } from "./parrot-C0nQcUrK.js";
import { n as SettingChoice } from "./Settings-OMRfrYgt.js";
import { a as pictureHelp, o as stepWords } from "./config-CWETzsa1.js";
import { i as metalCounts, n as JuniorDrawer, o as when, r as JuniorPupil, s as whenDay, t as HardestLine } from "./parts-DjHC8-rQ.js";
//#region src/teacher/junior/parrot.tsx
/**
* Parrot’s See-saw on the teacher pages (docs/PARROT-PLAN.md): the Games table's drawer with the help setting for the
* header's class, and one line on a student's page that opens to show their rope, step and commonest slip.
* Loaded only when opened. The on/off switch is in the Games table row (src/games/parrot/teacher.ts). Shared parts: ./parts.
*/
var import_jsx_runtime = require_jsx_runtime();
var NAME = "Parrot’s See-saw";
var HELP_CHOICES = [
	{
		value: "fade",
		label: "Fades",
		detail: "The picture help follows each child’s own challenges: it starts at stones with a live see-saw (level 5) and comes down a level after two good challenges, comes back one after a hard one, and two when a new step starts."
	},
	{
		value: "always",
		label: "Always on",
		detail: "Every go keeps help level 4: stones, and the see-saw tips when the child checks."
	},
	{
		value: "off",
		label: "Off",
		detail: "The equation alone, and no Peek button. A wrong tap still brings the picture back for that go."
	}
];
/** The drawer on the Games table, for the header's class. */
function ParrotTeacherSettings({ classId }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JuniorDrawer, {
		name: NAME,
		classId,
		load: fetchParrotSettings,
		children: (settings) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingChoice, {
			label: "Help",
			about: "How much the stones and the see-saw help with each go.",
			options: HELP_CHOICES,
			value: settings.value?.help ?? null,
			loadFailed: settings.failed,
			save: (help) => saveParrotSetting({ help }, classId)
		})
	});
}
/** "eqmiss:8=5+?" → "8 = 5 + ?". */
var factWords = (key) => key.replace(/^eq[a-z]+:/, "").replace(/[=+−-]/g, (c) => ` ${c === "-" ? "−" : c} `).replace(/\s+/g, " ").trim();
var SLIP_WORDS = {
	copy: "copying a number from the sum",
	total: "giving the total",
	all: "adding everything",
	off1: "being one away",
	dbl: "doubling a number",
	near: "picking a number close to the answer",
	both: "saying a see-saw is level when it is not",
	first: "saying one side is heavier when it is level",
	side: "picking the lighter side as the heavier one",
	more: "giving too many",
	less: "giving too few"
};
/** "Step 3 of 6: Give 6 to 10 · 12 of 30 days done · picture help 2 of 5 · 1 Golden Bell · usual slip: copying a number from the sum", or null if they haven't played. */
async function parrotStudentSummary(student) {
	const s = await fetchParrotStudent(student);
	if (!s) return null;
	const rope = ropeAfter(s.daysDone);
	const parts = [
		stepWords("parrot", s.step),
		`${rope.day} of ${DAYS_PER_BELL} days done`,
		pictureHelp(s.level)
	];
	if (rope.bells) parts.push(`${rope.bells} Golden Bell${rope.bells === 1 ? "" : "s"}`);
	if (s.slip && SLIP_WORDS[s.slip]) parts.push(`usual slip: ${SLIP_WORDS[s.slip]}`);
	if (s.hardest?.length) parts.push(`hardest: ${s.hardest.map(factWords).join(", ")}`);
	return parts.join(" · ");
}
/** What a student's rope looks like now (the line on their page opens to this). */
function ParrotStudentPanel({ student }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JuniorPupil, {
		name: NAME,
		student,
		load: fetchParrotStudent,
		children: ({ daysDone, lastDay, step, level, lastPlayed, hardest, slip }) => {
			const rope = ropeAfter(daysDone);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-label": NAME,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"At ",
						FRIEND_NAMES[rope.friend],
						"’s see-saw. Shiny things: ",
						metalCounts(METALS, rope.things),
						". On ",
						stepWords("parrot", step),
						", with ",
						pictureHelp(level),
						" (5 is stones with a live see-saw, 0 is the equation alone).",
						lastDay && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							" Last shiny thing changed ",
							whenDay(lastDay),
							"."
						] })
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Last played ",
						when(lastPlayed),
						". Golden Bells so far: ",
						rope.bells,
						"."
					] }),
					slip ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Usual slip: ",
						SLIP_WORDS[slip],
						"."
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No single slip stands out yet." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HardestLine, {
						hardest,
						words: factWords
					})
				]
			});
		}
	});
}
//#endregion
export { ParrotStudentPanel, ParrotTeacherSettings, parrotStudentSummary };

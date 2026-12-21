import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { c as DAYS_PER_NEST, d as METALS, f as treeAfter, i as fetchTuiStudent, o as saveTuiSetting, r as fetchTuiSettings, u as FRIEND_NAMES } from "./tui-B0yrTmAk.js";
import { t as SLIP_WORDS } from "./words-B3vrSnKA.js";
import { n as SettingChoice } from "./Settings-OMRfrYgt.js";
import { a as pictureHelp, o as stepWords } from "./config-CWETzsa1.js";
import { a as slipLine, i as metalCounts, n as JuniorDrawer, o as when, r as JuniorPupil, s as whenDay, t as HardestLine } from "./parts-DjHC8-rQ.js";
//#region src/teacher/junior/tui.tsx
/**
* Tūī’s Ten Tree on the teacher pages (docs/TUI-PLAN.md): the Games table's drawer with the help setting for the
* header's class, and one line on a student's page that opens to show their tree and the facts they find hardest.
* Loaded only when opened. The on/off switch is in the Games table row (src/games/tui/teacher.ts). Shared parts: ./parts.
*/
var import_jsx_runtime = require_jsx_runtime();
var NAME = "Tūī’s Ten Tree";
var HELP_CHOICES = [
	{
		value: "fade",
		label: "Fades",
		detail: "The picture help follows each child’s own challenges, for each way of asking (10 + 4, 4 + 10, 10 + ? = 14, 14 − 10): it starts at every berry counted in (level 5) and comes down a level after two good challenges at that way, comes back one after a hard one, and a way that is new to the child starts with more help while the others keep theirs. Three wrong first taps in a row bring every berry back for the rest of that challenge."
	},
	{
		value: "always",
		label: "Always on",
		detail: "Every go keeps help level 4: every berry, with the sum written under the picture."
	},
	{
		value: "off",
		label: "Off",
		detail: "Numbers only, and no Peek button. A wrong tap still brings the picture back for that go."
	}
];
/** The drawer on the Games table, for the header's class. */
function TuiTeacherSettings({ classId }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JuniorDrawer, {
		name: NAME,
		classId,
		load: fetchTuiSettings,
		children: (settings) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingChoice, {
			label: "Help",
			about: "How much the berries help with each go.",
			options: HELP_CHOICES,
			value: settings.value?.help ?? null,
			loadFailed: settings.failed,
			save: (help) => saveTuiSetting({ help }, classId)
		})
	});
}
/** "tenand:4" → "10 + 4", "tenless:4" → "14 − 10". */
var factWords = (key) => {
	const m = /^ten(and|less):(\d+)$/.exec(key);
	return m ? m[1] === "less" ? `1${m[2]} − 10` : `10 + ${m[2]}` : key;
};
/** "Step 3 of 6: Give 6 to 10 · 12 of 30 days done · picture help 2 of 5 · 1 Golden Nest · hardest: 10 + 4, 10 + 7", or null if they haven't played. */
async function tuiStudentSummary(student) {
	const s = await fetchTuiStudent(student);
	if (!s) return null;
	const tree = treeAfter(s.daysDone);
	const parts = [
		stepWords("tui", s.step),
		`${tree.day} of ${DAYS_PER_NEST} days done`,
		pictureHelp(s.helpMax ?? s.level)
	];
	if (tree.nests) parts.push(`${tree.nests} Golden Nest${tree.nests === 1 ? "" : "s"}`);
	if (s.hardest?.length) parts.push(`hardest: ${s.hardest.map(factWords).join(", ")}`);
	if (s.slip && SLIP_WORDS[s.slip]) parts.push(`usual slip: ${SLIP_WORDS[s.slip]}`);
	return parts.join(" · ");
}
/** What a student's tree looks like now (the line on their page opens to this). */
function TuiStudentPanel({ student }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JuniorPupil, {
		name: NAME,
		student,
		load: fetchTuiStudent,
		children: ({ daysDone, lastFlowerDay, step, level: wholeLevel, helpMax, lastPlayed, hardest, slip }) => {
			const level = helpMax ?? wholeLevel;
			const tree = treeAfter(daysDone);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-label": NAME,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"At ",
						FRIEND_NAMES[tree.friend],
						"’s tree. Flowers: ",
						metalCounts(METALS, tree.flowers),
						". On ",
						stepWords("tui", step),
						", with ",
						pictureHelp(level),
						", the highest of the four ways of asking (5 is every berry counted in, 0 is numbers only).",
						lastFlowerDay && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							" Last flower changed ",
							whenDay(lastFlowerDay),
							"."
						] })
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Last played ",
						when(lastPlayed),
						". Golden Nests so far: ",
						tree.nests,
						"."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HardestLine, {
						hardest,
						words: factWords
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [slipLine(SLIP_WORDS, slip), "."] })
				]
			});
		}
	});
}
//#endregion
export { TuiStudentPanel, TuiTeacherSettings, tuiStudentSummary };

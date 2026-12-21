import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as SLIP_WORDS } from "./words-Dtoh4tj-.js";
import { g as poolAfter, h as METALS, i as fetchKororaStudent, o as saveKororaSetting, p as DAYS_PER_FISH, r as fetchKororaSettings } from "./korora-CoCRy5em.js";
import { n as SettingChoice } from "./Settings-OMRfrYgt.js";
import { t as FRIEND_NAMES } from "./art-Dn5_iOM4.js";
import { o as stepWords } from "./config-CWETzsa1.js";
import { a as slipLine, i as metalCounts, n as JuniorDrawer, o as when, r as JuniorPupil, s as whenDay, t as HardestLine } from "./parts-DjHC8-rQ.js";
//#region src/teacher/junior/korora.tsx
/**
* Penguin Pairs on the teacher pages (docs/KORORA-PLAN.md): the Games table's drawer with the help setting for the
* header's class, and one line on a student's page that opens to show their pool and the facts they find hardest.
* Loaded only when opened. The on/off switch is in the Games table row (src/games/korora/teacher.ts). Shared parts: ./parts.
*/
var import_jsx_runtime = require_jsx_runtime();
var NAME = "Penguin Pairs";
var HELP_CHOICES = [
	{
		value: "fade",
		label: "Fades",
		detail: "Each go’s picture is full while that fact is new for the student, then faint, then words and numbers only, fact by fact as each student shows they know it. It comes back after a slip, and for the rest of a round after three goes in a row wrong at the first try. Hints still come after wrong taps."
	},
	{
		value: "always",
		label: "Always on",
		detail: "The full pictures every day: the reflection with lines to each fish, and halves shared out one by one."
	},
	{
		value: "off",
		label: "Off",
		detail: "Words and numbers only, from the first day. Hints still come after wrong taps."
	}
];
/** The drawer on the Games table, for the header's class. */
function KororaTeacherSettings({ classId }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JuniorDrawer, {
		name: NAME,
		classId,
		load: fetchKororaSettings,
		children: (settings) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingChoice, {
			label: "Help",
			about: "How much the pictures help with each double and half.",
			options: HELP_CHOICES,
			value: settings.value?.help ?? null,
			loadFailed: settings.failed,
			save: (help) => saveKororaSetting({ help }, classId)
		})
	});
}
/** "dbl:7" → "double 7", "half:14" → "half of 14", "oddeven:9" → "is 9 odd or even?" */
var factWords = (key) => {
	const [kind, n] = key.split(":");
	return kind === "dbl" ? `double ${n}` : kind === "half" ? `half of ${n}` : `is ${n} odd or even?`;
};
/** "Step 2 of 5: Halves to 10 · 12 of 30 days done · 1 pair of gold shoes", or null if they haven't played. */
async function kororaStudentSummary(student) {
	const s = await fetchKororaStudent(student);
	if (!s) return null;
	const pool = poolAfter(s.daysDone);
	const parts = [stepWords("korora", s.reached), `${pool.day} of ${DAYS_PER_FISH} days done`];
	if (pool.fish) parts.push(`${pool.fish} ${pool.fish === 1 ? "pair" : "pairs"} of gold shoes`);
	if (s.hardest?.length) parts.push(`hardest: ${s.hardest.map(factWords).join(", ")}`);
	if (s.slip && SLIP_WORDS[s.slip]) parts.push(`usual slip: ${SLIP_WORDS[s.slip]}`);
	return parts.join(" · ");
}
/** What a student's pool looks like now (the line on their page opens to this). */
function KororaStudentPanel({ student }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JuniorPupil, {
		name: NAME,
		student,
		load: fetchKororaStudent,
		children: ({ daysDone, lastPebbleDay, reached, lastPlayed, hardest, slip }) => {
			const pool = poolAfter(daysDone);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-label": NAME,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Crossing with ",
						FRIEND_NAMES[pool.friend],
						". Stepping stones: ",
						metalCounts(METALS, pool.pebbles),
						". On ",
						stepWords("korora", reached),
						".",
						lastPebbleDay && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							" Last pebble changed ",
							whenDay(lastPebbleDay),
							"."
						] })
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Last played ",
						when(lastPlayed),
						". Gold dancing shoes so far: ",
						pool.fish,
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
export { KororaStudentPanel, KororaTeacherSettings, kororaStudentSummary };

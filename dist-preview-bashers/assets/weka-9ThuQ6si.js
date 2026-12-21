import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as SLIP_WORDS } from "./words-aBvqv1jx.js";
import { A as DAYS_PER_BASKET, M as METALS, N as streamAfter, i as fetchWekaStudent, o as saveWekaSetting, p as parseKey, r as fetchWekaSettings } from "./weka-DrmbI8Cz.js";
import { n as SettingChoice } from "./Settings-OMRfrYgt.js";
import { t as FRIEND_NAMES } from "./art-iAjeqqM8.js";
import { o as stepWords } from "./config-CWETzsa1.js";
import { a as slipLine, i as metalCounts, n as JuniorDrawer, o as when, r as JuniorPupil, s as whenDay, t as HardestLine } from "./parts-DjHC8-rQ.js";
//#region src/teacher/junior/weka.tsx
/**
* Weka’s Stepping Stones on the teacher pages (docs/WEKA-PLAN.md): the Games table's drawer with the help setting for the
* header's class, and one line on a student's page that opens to show their stream and the facts they find hardest.
* Loaded only when opened. The on/off switch is in the Games table row (src/games/weka/teacher.ts). Shared parts: ./parts.
*/
var import_jsx_runtime = require_jsx_runtime();
var NAME = "Weka’s Stepping Stones";
var HELP_CHOICES = [
	{
		value: "fade",
		label: "Fades",
		detail: "Each fact gets help to match the child’s record of it: every stone and two steps (to the big rock, then on) while they are learning it, then the child splitting the number first, faint stones once it is fluent, numbers only once they know it well. Pebble ten-frames follow a right answer while help is full or split. Help comes back if they slip."
	},
	{
		value: "always",
		label: "Always on",
		detail: "Every stone numbered and the two steps on every go: “8 and 2 make 10, then 3 more”."
	},
	{
		value: "off",
		label: "Off",
		detail: "Numbers only, from the first day. Hints still come after wrong taps."
	}
];
/** The drawer on the Games table, for the header's class. */
function WekaTeacherSettings({ classId }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JuniorDrawer, {
		name: NAME,
		classId,
		load: fetchWekaSettings,
		children: (settings) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingChoice, {
			label: "Help",
			about: "How much the stepping stones help with each sum.",
			options: HELP_CHOICES,
			value: settings.value?.help ?? null,
			loadFailed: settings.failed,
			save: (help) => saveWekaSetting({ help }, classId)
		})
	});
}
/** "add:5+8" → "8 + 5" (bigger first, as the game shows it). */
var factWords = (key) => {
	const fact = parseKey(key);
	return fact ? `${fact.big} + ${fact.small}` : key;
};
/** "Step 2 of 5: Halves to 10 · 12 of 30 days done · 1 Golden Picnic Basket", or null if they haven't played. */
async function wekaStudentSummary(student) {
	const s = await fetchWekaStudent(student);
	if (!s) return null;
	const stream = streamAfter(s.daysDone);
	const parts = [stepWords("weka", s.reached), `${stream.day} of ${DAYS_PER_BASKET} days done`];
	if (stream.baskets) parts.push(`${stream.baskets} Golden Picnic Basket${stream.baskets === 1 ? "" : "s"}`);
	if (s.hardest?.length) parts.push(`hardest: ${s.hardest.map(factWords).join(", ")}`);
	if (s.slip && SLIP_WORDS[s.slip]) parts.push(`usual slip: ${SLIP_WORDS[s.slip]}`);
	return parts.join(" · ");
}
/** What a student's stream looks like now (the line on their page opens to this). */
function WekaStudentPanel({ student }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JuniorPupil, {
		name: NAME,
		student,
		load: fetchWekaStudent,
		children: ({ daysDone, lastStoneDay, reached, lastPlayed, hardest, slip }) => {
			const stream = streamAfter(daysDone);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-label": NAME,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Crossing with ",
						FRIEND_NAMES[stream.friend],
						". Stones: ",
						metalCounts(METALS, stream.stones),
						". On ",
						stepWords("weka", reached),
						".",
						lastStoneDay && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							" Last stone changed ",
							whenDay(lastStoneDay),
							"."
						] })
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Last played ",
						when(lastPlayed),
						". Golden Picnic Baskets so far: ",
						stream.baskets,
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
export { WekaStudentPanel, WekaTeacherSettings, wekaStudentSummary };

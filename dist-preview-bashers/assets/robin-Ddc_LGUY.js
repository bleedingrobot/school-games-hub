import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { _ as FRIEND_NAMES, h as basketsAfter, i as fetchRobinStudent, m as METALS, o as saveRobinSetting, p as DAYS_PER_FEAST, r as fetchRobinSettings } from "./robin-CEM3JCnN.js";
import { n as SettingChoice } from "./Settings-OMRfrYgt.js";
import { a as pictureHelp, o as stepWords } from "./config-CWETzsa1.js";
import { i as metalCounts, n as JuniorDrawer, o as when, r as JuniorPupil, s as whenDay, t as HardestLine } from "./parts-DjHC8-rQ.js";
//#region src/teacher/junior/robin.tsx
/**
* Robin’s Berry Basket on the teacher pages (docs/ROBIN-PLAN.md): the Games table's drawer with the help setting for the
* header's class, and one line on a student's page that opens to show their baskets, step and commonest slip.
* Loaded only when opened. The on/off switch is in the Games table row (src/games/robin/teacher.ts). Shared parts: ./parts.
*/
var import_jsx_runtime = require_jsx_runtime();
var NAME = "Robin’s Berry Basket";
var HELP_CHOICES = [
	{
		value: "fade",
		label: "Fades",
		detail: "The help follows each child’s own challenges: it starts with numbered spaces in the basket, a spoken count and the number shown (level 5), comes down a level after two good challenges, comes back one after a hard one, and two when a new step starts."
	},
	{
		value: "always",
		label: "Always on",
		detail: "Every go keeps help level 4: numbered spaces in the basket and the spoken count, but no number shown above."
	},
	{
		value: "off",
		label: "Off",
		detail: "A pile of berries and an empty basket, and no Peek button. A wrong answer still brings the help back for that go."
	}
];
/** The drawer on the Games table, for the header's class. */
function RobinTeacherSettings({ classId }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JuniorDrawer, {
		name: NAME,
		classId,
		load: fetchRobinSettings,
		children: (settings) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingChoice, {
			label: "Help",
			about: "How much the numbered spaces and spoken count help with each go.",
			options: HELP_CHOICES,
			value: settings.value?.help ?? null,
			loadFailed: settings.failed,
			save: (help) => saveRobinSetting({ help }, classId)
		})
	});
}
/** "give:n7" → "giving 7", "howmany:n8:ring" → "counting 8 in a ring", "counton:5+1" → "one more than 5". */
var factWords = (key) => {
	const [kind, rest = "", layout = ""] = key.split(":");
	if (kind === "give" || kind === "across") return `giving ${rest.replace("n", "")}`;
	if (kind === "howmany") return `counting ${rest.replace("n", "")} ${layout === "line" ? "in rows" : layout === "ring" ? "in a ring" : "scattered"}`;
	if (kind === "counton") return `one more than ${rest.split("+")[0]}`;
	return key;
};
var SLIP_WORDS = {
	over: "giving too many",
	under: "giving too few",
	double: "counting one twice",
	skip: "missing one out",
	row: "counting a row short",
	lots: "guessing a lot too many",
	same: "saying the number they started with",
	again: "counting on two",
	one: "saying one",
	near: "picking a number close to the answer"
};
/** "Step 3 of 6: Give 6 to 10 · 12 of 30 days done · picture help 2 of 5 · 1 Golden Berry Feast · usual slip: giving too many", or null if they haven't played. */
async function robinStudentSummary(student) {
	const s = await fetchRobinStudent(student);
	if (!s) return null;
	const row = basketsAfter(s.daysDone);
	const parts = [
		stepWords("robin", s.step),
		`${row.day} of ${DAYS_PER_FEAST} days done`,
		pictureHelp(s.level)
	];
	if (row.feasts) parts.push(`${row.feasts} Golden Berry Feast${row.feasts === 1 ? "" : "s"}`);
	if (s.slip && SLIP_WORDS[s.slip]) parts.push(`usual slip: ${SLIP_WORDS[s.slip]}`);
	if (s.hardest?.length) parts.push(`hardest: ${s.hardest.map(factWords).join(", ")}`);
	return parts.join(" · ");
}
/** What a student's baskets look like now (the line on their page opens to this). */
function RobinStudentPanel({ student }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JuniorPupil, {
		name: NAME,
		student,
		load: fetchRobinStudent,
		children: ({ daysDone, lastDay, step, level, lastPlayed, hardest, slip }) => {
			const row = basketsAfter(daysDone);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-label": NAME,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"With ",
						FRIEND_NAMES[row.friend],
						"’s baskets: ",
						metalCounts(METALS, row.baskets),
						". On ",
						stepWords("robin", step),
						", with ",
						pictureHelp(level),
						" (5 is the most help, 0 is none).",
						lastDay && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							" Last basket changed ",
							whenDay(lastDay),
							"."
						] })
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Last played ",
						when(lastPlayed),
						". Golden Berry Feasts so far: ",
						row.feasts,
						"."
					] }),
					slip ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Usual slip: ",
						SLIP_WORDS[slip],
						"."
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No single slip stands out yet." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HardestLine, {
						hardest,
						words: factWords,
						none: "Nothing is giving trouble right now."
					})
				]
			});
		}
	});
}
//#endregion
export { RobinStudentPanel, RobinTeacherSettings, robinStudentSummary };

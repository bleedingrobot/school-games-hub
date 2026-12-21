import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { n as topSlip } from "./slips-Bcb8RzFk.js";
import { c as replay, d as FRIEND_NAMES, f as METALS, i as fetchSwamphenStudent, l as DAYS_PER_GARDEN, m as gardenAfter, o as saveSwamphenSetting, r as fetchSwamphenSettings } from "./swamphen-rc3U012-.js";
import { n as SettingChoice } from "./Settings-OMRfrYgt.js";
import { a as pictureHelp, o as stepWords } from "./config-CWETzsa1.js";
import { i as metalCounts, n as JuniorDrawer, o as when, r as JuniorPupil, s as whenDay, t as HardestLine } from "./parts-DjHC8-rQ.js";
//#region shared/swamphen/teacher.ts
/**
* What a teacher sees of a child's rows (docs/SWAMPHEN-PLAN.md, "What is recorded for teachers"): from the last few challenges'
* first taps, the slip the child makes most (added the numbers, mixed up rows and columns, one row short...). Worked out in the
* browser from the rounds and taps the teacher function returns.
*/
var SLIP_WORDS = {
	added: "added the numbers instead of multiplying",
	joined: "joined the two numbers side by side",
	short: "left a row off",
	spare: "counted a row too many",
	forgot: "forgot the extra row",
	minus: "took the rows away",
	rows: "gave the number of rows",
	turned: "mixed up rows and columns",
	unturned: "forgot to turn it round",
	scatter: "picked shoots not in rows",
	uneven: "picked rows that were not equal",
	near: "was close but off"
};
/** The usual slip for the page: the one the server saved (last 10 rounds) when there is one, else worked out from the last 3 rounds. */
function usualSlip(saved, recent) {
	if (saved && Object.hasOwn(SLIP_WORDS, saved)) return saved;
	return slipSummary(recent).most;
}
function slipSummary(recent) {
	const counts = {};
	let wrong = 0;
	for (const r of recent.slice(0, 5)) try {
		for (const s of replay(r.round, r.taps).slips) {
			counts[s] = (counts[s] ?? 0) + 1;
			wrong++;
		}
	} catch {}
	const named = Object.entries(counts).flatMap(([s, n]) => s === "near" ? [] : Array(n).fill(s));
	return {
		wrong,
		most: topSlip(named, 3),
		counts
	};
}
//#endregion
//#region src/teacher/junior/swamphen.tsx
/**
* Swamp Hen’s Reed Rows on the teacher pages (docs/SWAMPHEN-PLAN.md): the Games table's drawer with the help setting for the
* header's class, and one line on a student's page that opens to show their garden, the keys they find hardest and the slip
* they make most. Loaded only when opened. The on/off switch is in the Games table row (src/games/swamphen/teacher.ts).
* Shared parts: ./parts.
*/
var import_jsx_runtime = require_jsx_runtime();
var NAME = "Swamp Hen’s Reed Rows";
var HELP_CHOICES = [
	{
		value: "fade",
		label: "Fades",
		detail: "The help follows each child’s own challenges: it starts with the rows shaded and the total counted (level 5) and comes down a level after two good challenges, comes back one after a hard one, and two when a new step starts."
	},
	{
		value: "always",
		label: "Always on",
		detail: "Every go keeps help level 4: the rows drawn, without the total counted."
	},
	{
		value: "off",
		label: "Off",
		detail: "Only the sum is shown, and there is no Peek button. A wrong answer still brings the picture back for that go."
	}
];
/** The drawer on the Games table, for the header's class. */
function SwamphenTeacherSettings({ classId }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JuniorDrawer, {
		name: NAME,
		classId,
		load: fetchSwamphenSettings,
		children: (settings) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingChoice, {
			label: "Help",
			about: "How much of the picture is drawn for each go.",
			options: HELP_CHOICES,
			value: settings.value?.help ?? null,
			loadFailed: settings.failed,
			save: (help) => saveSwamphenSetting({ help }, classId)
		})
	});
}
/** "rows:4x6" → "4 rows of 6", "share:24/4" → "Share 24 into 4 rows". */
var keyWords = (key) => {
	const [family, rest = ""] = key.split(":");
	const m = /^(\d+)[x/](\d+)$/.exec(rest);
	if (!m) return key;
	const [, a, b] = m;
	switch (family) {
		case "rows": return `Plant ${a} rows of ${b}`;
		case "turn": return `Turn ${a} rows of ${b}`;
		case "which": return `Which garden is ${a} rows of ${b}`;
		case "share": return `Share ${a} into ${b} rows`;
		case "cut": return `Cut ${a} rows of ${b}`;
		default: return key;
	}
};
/** "Step 3 of 6: Give 6 to 10 · 12 of 30 days done · picture help 2 of 5 · 1 Golden Reed Garden · hardest: ...", or null if they haven't played. */
async function swamphenStudentSummary(student) {
	const s = await fetchSwamphenStudent(student);
	if (!s) return null;
	const garden = gardenAfter(s.daysDone);
	const parts = [
		stepWords("swamphen", s.step),
		`${garden.day} of ${DAYS_PER_GARDEN} days done`,
		pictureHelp(s.level)
	];
	if (garden.prizes) parts.push(`${garden.prizes} Golden Reed Garden${garden.prizes === 1 ? "" : "s"}`);
	const slip = usualSlip(s.slip, s.recent ?? []);
	if (slip) parts.push(`usual slip: ${SLIP_WORDS[slip]}`);
	if (s.hardest?.length) parts.push(`hardest: ${s.hardest.slice(0, 3).map(keyWords).join(", ")}`);
	return parts.join(" · ");
}
/** What a student's garden looks like now (the line on their page opens to this). */
function SwamphenStudentPanel({ student }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JuniorPupil, {
		name: NAME,
		student,
		load: fetchSwamphenStudent,
		children: ({ daysDone, lastDay, step, level, lastPlayed, hardest, recent, slip }) => {
			const garden = gardenAfter(daysDone);
			const usual = usualSlip(slip, recent ?? []);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-label": NAME,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"In ",
						FRIEND_NAMES[garden.friend],
						"’s garden. Rows: ",
						metalCounts(METALS, garden.rows, (metal) => metal === "mud" ? "unchanged" : metal),
						". On ",
						stepWords("swamphen", step),
						", with ",
						pictureHelp(level),
						" (5 is the rows shaded and counted, 0 is the sum alone).",
						lastDay && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							" Last row changed ",
							whenDay(lastDay),
							"."
						] })
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Last played ",
						when(lastPlayed),
						". Golden Reed Gardens so far: ",
						garden.prizes,
						"."
					] }),
					usual ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Usual slip: they ",
						SLIP_WORDS[usual],
						"."
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No single slip stands out yet." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HardestLine, {
						hardest,
						words: keyWords,
						none: "Nothing is giving trouble right now."
					})
				]
			});
		}
	});
}
//#endregion
export { SwamphenStudentPanel, SwamphenTeacherSettings, swamphenStudentSummary };

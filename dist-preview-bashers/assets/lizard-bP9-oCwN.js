import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { n as topSlip } from "./slips-Bcb8RzFk.js";
import { c as replay, f as FRIEND_NAMES, i as fetchLizardStudent, m as denAfter, o as saveLizardSetting, p as METALS, r as fetchLizardSettings, u as DAYS_PER_RAFT } from "./lizard-ByiGwKy0.js";
import { n as SettingChoice } from "./Settings-OMRfrYgt.js";
import { a as pictureHelp, o as stepWords } from "./config-CWETzsa1.js";
import { i as metalCounts, n as JuniorDrawer, o as when, r as JuniorPupil, s as whenDay, t as HardestLine } from "./parts-DjHC8-rQ.js";
//#region shared/lizard/teacher.ts
/**
* What a teacher sees of a child's slips (docs/LIZARD-PLAN.md): from the last few challenges' first wrong tries, the slip
* most often made (digits turned round, face value, a zero in the wrong place, ten more changing the ones). Worked out in the
* browser from the rounds and taps the teacher function returns.
*/
var SLIP_WORDS = {
	reverse: "puts the digits the wrong way round (74 for 47)",
	face: "adds the digits instead of reading them as tens and ones (11 for 47)",
	zero: "writes a zero for the empty place, or too many zeros (407 for 47, 3006 for 306)",
	ignore: "leaves out the empty place (3 for 30, 36 for 306)",
	ones: "changes the ones when the tens should change (48 for ten more than 47)",
	way: "goes the wrong way for more or less",
	join: "joins the numbers side by side (147 for ten more than 47)",
	near: "is close but not the number"
};
/** The usual slip for the page: the one the server saved (last 10 rounds) when there is one, else worked out from the last 3 rounds. */
function usualSlip(saved, recent) {
	if (saved && Object.hasOwn(SLIP_WORDS, saved)) return {
		wrong: 0,
		top: saved,
		count: 0,
		fromServer: true
	};
	return {
		...slipSummary(recent),
		fromServer: false
	};
}
function slipSummary(recent) {
	const slips = recent.flatMap((r) => {
		try {
			return replay(r.round, r.taps).slips;
		} catch {
			return [];
		}
	}).slice(0, 30);
	const named = slips.flatMap((s) => s.slip === "other" ? [] : [s.slip]);
	const top = topSlip(named, 3);
	return {
		wrong: slips.length,
		top,
		count: top ? named.filter((s) => s === top).length : 0
	};
}
//#endregion
//#region src/teacher/junior/lizard.tsx
/**
* Lizard’s Bundles on the teacher pages (docs/LIZARD-PLAN.md): the Games table's drawer with the help setting for the
* header's class, and one line on a student's page that opens to show their den, the keys they find hardest and the slip they
* make most. Loaded only when opened. The on/off switch is in the Games table row (src/games/lizard/teacher.ts). Shared parts: ./parts.
*/
var import_jsx_runtime = require_jsx_runtime();
var NAME = "Lizard’s Bundles";
var HELP_CHOICES = [
	{
		value: "fade",
		label: "Fades",
		detail: "The help follows each child’s own challenges: it starts with a labelled mat and every count shown (level 5) and comes down a level after two good challenges, comes back one after a hard one, and two when a new step starts."
	},
	{
		value: "always",
		label: "Always on",
		detail: "Every go keeps help level 4: the labelled mat and colours, without the counts."
	},
	{
		value: "off",
		label: "Off",
		detail: "Numbers only, and no Peek button. A wrong try still brings the bundles back for that go."
	}
];
/** The drawer on the Games table, for the header's class. */
function LizardTeacherSettings({ classId }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JuniorDrawer, {
		name: NAME,
		classId,
		load: fetchLizardSettings,
		children: (settings) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingChoice, {
			label: "Help",
			about: "How much of the bundles and counts is shown for each go.",
			options: HELP_CHOICES,
			value: settings.value?.help ?? null,
			loadFailed: settings.failed,
			save: (help) => saveLizardSetting({ help }, classId)
		})
	});
}
/** "pvbuild:n47" becomes "Build 47", "pvten:+47" becomes "Ten more than 47". */
var keyWords = (key) => {
	const [family, rest] = key.split(":");
	const n = /(\d+)$/.exec(key)?.[1] ?? rest;
	switch (family) {
		case "pvbuild": return rest.startsWith("t") ? `Tie ${n} sticks` : `Build ${n}`;
		case "pvread": return `Read ${n}`;
		case "pvzero": return `Read ${n} (a zero)`;
		case "pvregroup": return rest.startsWith("b") ? `Tie ${n} sticks into bundles` : `Untie a bundle of ${n}`;
		case "pvten": return `Ten ${rest.startsWith("+") ? "more" : "less"} than ${n}`;
		case "pvbuild3": return `Build ${n}`;
		case "pvread3": return `Read ${n}`;
		case "pvhun": return `A hundred ${rest.startsWith("+") ? "more" : "less"} than ${n}`;
		default: return key;
	}
};
/** "Step 3 of 6: Give 6 to 10 · 12 of 30 days done · picture help 2 of 5 · 1 Golden Raft · hardest: ...", or null if they haven't played. */
async function lizardStudentSummary(student) {
	const s = await fetchLizardStudent(student);
	if (!s) return null;
	const den = denAfter(s.daysDone);
	const parts = [
		stepWords("lizard", s.step),
		`${den.day} of ${DAYS_PER_RAFT} days done`,
		pictureHelp(s.level)
	];
	if (den.prizes) parts.push(`${den.prizes} Golden Raft${den.prizes === 1 ? "" : "s"}`);
	const slips = usualSlip(s.slip, s.recent ?? []);
	if (slips.top && SLIP_WORDS[slips.top]) parts.push(`usual slip: ${SLIP_WORDS[slips.top]}`);
	if (s.hardest?.length) parts.push(`hardest: ${s.hardest.slice(0, 3).map(keyWords).join(", ")}`);
	return parts.join(" · ");
}
/** What a student's den looks like now (the line on their page opens to this). */
function LizardStudentPanel({ student }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JuniorPupil, {
		name: NAME,
		student,
		load: fetchLizardStudent,
		children: ({ daysDone, lastDay, step, level, lastPlayed, hardest, recent, slip }) => {
			const den = denAfter(daysDone);
			const slips = usualSlip(slip, recent ?? []);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-label": NAME,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"In ",
						FRIEND_NAMES[den.friend],
						"’s den. Bundles: ",
						metalCounts(METALS, den.bundles, (metal) => metal === "twine" ? "unchanged" : metal),
						". On ",
						stepWords("lizard", step),
						", with ",
						pictureHelp(level),
						" (5 is a labelled mat with counts, 0 is numbers only).",
						lastDay && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							" Last bundle changed ",
							whenDay(lastDay),
							"."
						] })
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Last played ",
						when(lastPlayed),
						". Golden Rafts so far: ",
						den.prizes,
						"."
					] }),
					slips.top ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Usual slip: ",
						SLIP_WORDS[slips.top],
						slips.fromServer ? "." : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							" (",
							slips.count,
							" of their last ",
							slips.wrong,
							" wrong first tries)."
						] })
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
export { LizardStudentPanel, LizardTeacherSettings, lizardStudentSummary };

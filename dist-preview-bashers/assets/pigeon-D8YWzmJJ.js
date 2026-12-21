import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { C as BIG_SHARE, c as replay, f as FRIEND_NAMES, i as fetchPigeonStudent, m as branchAfter, o as savePigeonSetting, p as METALS, r as fetchPigeonSettings, u as DAYS_PER_BRANCH } from "./pigeon-DgdmUbW_.js";
import { n as SettingChoice } from "./Settings-OMRfrYgt.js";
import { a as pictureHelp, o as stepWords } from "./config-CWETzsa1.js";
import { i as metalCounts, n as JuniorDrawer, o as when, r as JuniorPupil, s as whenDay, t as HardestLine } from "./parts-DjHC8-rQ.js";
//#region shared/pigeon/teacher.ts
/**
* What a teacher sees of a child's placing (docs/PIGEON-PLAN.md, section 7): from the last few challenges' first place taps,
* how far off the child puts numbers on average, and whether big numbers sit too far along the line (a squashed line, where
* 80 is put near 50). Worked out in the browser from the rounds and taps the teacher function returns.
*/
function placingSummary(recent) {
	const misses = recent.flatMap((r) => {
		try {
			return replay(r.round, r.taps).misses;
		} catch {
			return [];
		}
	}).slice(0, 10);
	if (!misses.length) return {
		taps: 0,
		averageOff: null,
		bigOff: null,
		squashed: false
	};
	const pct = (m) => m.off / m.max * 100;
	const averageOff = misses.reduce((t, m) => t + Math.abs(pct(m)), 0) / misses.length;
	const big = misses.filter((m) => m.n / m.max > BIG_SHARE);
	const bigOff = big.length ? big.reduce((t, m) => t + pct(m), 0) / big.length : null;
	return {
		taps: misses.length,
		averageOff,
		bigOff,
		squashed: bigOff !== null && big.length >= 2 && bigOff <= -8
	};
}
//#endregion
//#region src/teacher/junior/pigeon.tsx
/**
* Pigeon’s Number Line on the teacher pages (docs/PIGEON-PLAN.md): the Games table's drawer with the help setting for the
* header's class, and one line on a student's page that opens to show their branch, the keys they find hardest and how they
* place numbers on the line. Loaded only when opened. The on/off switch is in the Games table row (src/games/pigeon/teacher.ts).
* Shared parts: ./parts.
*/
var import_jsx_runtime = require_jsx_runtime();
var NAME = "Pigeon’s Number Line";
var HELP_CHOICES = [
	{
		value: "fade",
		label: "Fades",
		detail: "The help follows each child’s own challenges: it starts with every number marked on the branch (level 5) and comes down a level after two good challenges, comes back one after a hard one, and two when a new step starts."
	},
	{
		value: "always",
		label: "Always on",
		detail: "Every go keeps help level 4: every ten marked on the branch."
	},
	{
		value: "off",
		label: "Off",
		detail: "Only the two ends of the branch are marked, and there is no Peek button. A wrong tap still brings the marks back for that go."
	}
];
/** The drawer on the Games table, for the header's class. */
function PigeonTeacherSettings({ classId }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JuniorDrawer, {
		name: NAME,
		classId,
		load: fetchPigeonSettings,
		children: (settings) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingChoice, {
			label: "Help",
			about: "How many numbers are marked on the branch for each go.",
			options: HELP_CHOICES,
			value: settings.value?.help ?? null,
			loadFailed: settings.failed,
			save: (help) => savePigeonSetting({ help }, classId)
		})
	});
}
/** "place100:n63" → "Place 63 on 0 to 100", "tens100:+63" → "Ten more than 63". */
var keyWords = (key) => {
	const [family, rest] = key.split(":");
	const n = /(\d+)$/.exec(key)?.[1] ?? rest;
	switch (family) {
		case "place100": return `Place ${n} on 0 to 100`;
		case "read100": return `Read ${n} on 0 to 100`;
		case "tens100": return `Ten ${rest.startsWith("+") ? "more" : "less"} than ${n}`;
		case "near10": return `Nearest ten to ${n}`;
		case "zoom": return `Zoomed line (${rest.split(":")[0] ?? ""}) at ${n}`;
		case "place1000": return `Place ${n} on 0 to 1000`;
		case "read1000": return `Read ${n} on 0 to 1000`;
		case "near100": return `Nearest hundred to ${n}`;
		default: return key;
	}
};
/** The usual slip behind a wrong card, in a few words (a wrong place on the line has a distance, not a slip). */
var SLIP_WORDS = {
	reverse: "turning the digits round (36 for 63)",
	ten: "picking the wrong ten",
	one: "picking a number a little off",
	mirror: "counting from the wrong end, or going the wrong way",
	near: "picking the further ten"
};
/** "Step 3 of 6: Give 6 to 10 · 12 of 30 days done · picture help 2 of 5 · 1 Golden Berry Branch · hardest: ...", or null if they haven't played. */
async function pigeonStudentSummary(student) {
	const s = await fetchPigeonStudent(student);
	if (!s) return null;
	const branch = branchAfter(s.daysDone);
	const parts = [
		stepWords("pigeon", s.step),
		`${branch.day} of ${DAYS_PER_BRANCH} days done`,
		pictureHelp(s.level)
	];
	if (branch.prizes) parts.push(`${branch.prizes} Golden Berry Branch${branch.prizes === 1 ? "" : "es"}`);
	if (s.slip && SLIP_WORDS[s.slip]) parts.push(`usual slip: ${SLIP_WORDS[s.slip]}`);
	if (s.hardest?.length) parts.push(`hardest: ${s.hardest.slice(0, 3).map(keyWords).join(", ")}`);
	return parts.join(" · ");
}
/** What a student's branch looks like now (the line on their page opens to this). */
function PigeonStudentPanel({ student }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JuniorPupil, {
		name: NAME,
		student,
		load: fetchPigeonStudent,
		children: ({ daysDone, lastDay, step, level, lastPlayed, hardest, recent, slip }) => {
			const branch = branchAfter(daysDone);
			const placing = placingSummary(recent ?? []);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-label": NAME,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"On ",
						FRIEND_NAMES[branch.friend],
						"’s branch. Clusters: ",
						metalCounts(METALS, branch.clusters, (metal) => metal === "green" ? "unchanged" : metal),
						". On ",
						stepWords("pigeon", step),
						", with ",
						pictureHelp(level),
						" (5 is every number marked, 0 is the two ends only).",
						lastDay && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							" Last cluster changed ",
							whenDay(lastDay),
							"."
						] })
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Last played ",
						when(lastPlayed),
						". Golden Berry Branches so far: ",
						branch.prizes,
						"."
					] }),
					placing.averageOff !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Placing numbers (last ",
						placing.taps,
						" first taps): on average ",
						placing.averageOff.toFixed(1),
						"% of the line away.",
						placing.squashed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							" Big numbers are put too far back (about ",
							Math.abs(placing.bigOff).toFixed(0),
							"% short): the line may look squashed to them."
						] })
					] }),
					slip ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Usual slip: ",
						SLIP_WORDS[slip],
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
export { PigeonStudentPanel, PigeonTeacherSettings, pigeonStudentSummary };

import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { c as DAYS_PER_EGG, d as dotsFor, i as fetchBeanstalkStudent, m as stalkAfter, o as saveBeanstalkSetting, p as stageTarget, r as fetchBeanstalkSettings, u as METALS } from "./beanstalk-BHHGMMv-.js";
import { t as SLIP_WORDS } from "./words-Cpi0qzrk.js";
import { t as FRIEND_NAMES } from "./art-CP1tmb9_.js";
import { a as SettingToggle } from "./Settings-OMRfrYgt.js";
import { o as stepWords } from "./config-CWETzsa1.js";
import { a as slipLine, i as metalCounts, n as JuniorDrawer, r as JuniorPupil, s as whenDay } from "./parts-DjHC8-rQ.js";
//#region src/teacher/junior/beanstalk.tsx
/**
* Kiwi's Beanstalk on the teacher pages (docs/BEANSTALK-PLAN.md, Stage 4): the Games table's drawer with the leaves'
* dots on or off for the header's class, and one line on a student's page that opens to show their beanstalk. Loaded only
* when opened. The on/off switch is in the Games table row (src/games/beanstalk/teacher.ts). Shared parts: ./parts.
*/
var import_jsx_runtime = require_jsx_runtime();
var NAME = "Kiwi’s Beanstalk";
/** The drawer on the Games table, for the header's class. */
function BeanstalkTeacherSettings({ classId }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JuniorDrawer, {
		name: NAME,
		classId,
		load: fetchBeanstalkSettings,
		children: (settings) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingToggle, {
			label: "Help",
			about: "Ten-frame dots on the leaves. On: each leaf shows a ten-frame of dots to count. Each student’s dots follow how they are doing: they fade after two good days in a row and come back after a hard one. Off: numbers only for everyone.",
			value: settings.value?.dots ?? null,
			loadFailed: settings.failed,
			save: (on) => saveBeanstalkSetting({ dots: on }, classId)
		})
	});
}
/** "Bonds to 100 · day 12 of 30 on this beanstalk · 1 Golden Egg" (their own sum), or null if they haven't played. */
async function beanstalkStudentSummary(student) {
	const s = await fetchBeanstalkStudent(student);
	if (!s) return null;
	const stalk = stalkAfter(s.daysDone);
	const parts = [stepWords("beanstalk", s.stage), `${stalk.day} of ${DAYS_PER_EGG} days done`];
	if (stalk.eggs) parts.push(`${stalk.eggs} Golden ${stalk.eggs === 1 ? "Egg" : "Eggs"}`);
	if (s.slip && SLIP_WORDS[s.slip]) parts.push(`usual slip: ${SLIP_WORDS[s.slip]}`);
	return parts.join(" · ");
}
var DOTS = {
	full: "full ten-frames",
	small: "small ten-frames",
	none: "numbers only"
};
/** What a student's beanstalk looks like now (the line on their page opens to this). */
function BeanstalkStudentPanel({ student }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JuniorPupil, {
		name: NAME,
		student,
		load: fetchBeanstalkStudent,
		children: ({ daysDone, lastLeafDay, help, stage, slip }) => {
			const stalk = stalkAfter(daysDone);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-label": NAME,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Helping ",
						FRIEND_NAMES[stalk.friend],
						" with pairs that make ",
						stageTarget({ stage }),
						". Leaves: ",
						metalCounts(METALS, stalk.leaves),
						".",
						lastLeafDay && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							" Last leaf changed ",
							whenDay(lastLeafDay),
							"."
						] })
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Next time the leaves show ",
						DOTS[dotsFor(help)],
						" (unless dots are off for the class). The dots follow how their days go: two good days in a row (8 or more of 10 pairs right first time) take a step off, a hard day brings one back. Golden Eggs so far: ",
						stalk.eggs,
						"."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [slipLine(SLIP_WORDS, slip), "."] })
				]
			});
		}
	});
}
//#endregion
export { BeanstalkStudentPanel, BeanstalkTeacherSettings, beanstalkStudentSummary };

import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as useSetting } from "./useSetting-BROqE9cY.js";
import { n as fetchReelSettings, r as saveReelSetting } from "./teacherData-BaLvel9J.js";
import { a as SettingToggle, n as SettingChoice } from "./Settings-OMRfrYgt.js";
//#region src/games/reel/TeacherReel.tsx
var import_jsx_runtime = require_jsx_runtime();
var MATHS_CHOICES = [
	{
		value: "off",
		label: "Off",
		detail: "No questions: every bite hooks the fish and tackle shed purchases need no question."
	},
	{
		value: "choose",
		label: "Choose",
		detail: "Questions on, as for On (Reel Bay has no student choice yet)."
	},
	{
		value: "on",
		label: "On",
		detail: "A question from each student’s own focus at every bite and before every tackle shed purchase."
	}
];
/** The drawer on the Games table, for the header's class. */
function ReelTeacherSettings({ classId }) {
	const settings = useSetting(() => fetchReelSettings(classId), [classId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "panel teacher__switch",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingChoice, {
				label: "Maths in Reel Bay",
				about: "A right answer hooks the fish (or buys the gear). A wrong answer means the fish steals the bait: the cast is used up, nothing else is lost, and the right answer is shown.",
				options: MATHS_CHOICES,
				value: settings.value?.maths ?? null,
				loadFailed: settings.failed,
				save: (maths) => saveReelSetting({ maths }, classId)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingToggle, {
				label: "Gentle mode for everyone",
				about: "Every trip in this class is Gentle: the green band on the tension bar is much wider and the line never snaps. Fish still need reeling in, and every catch counts.",
				value: settings.value?.gentle ?? null,
				loadFailed: settings.failed,
				save: (gentle) => saveReelSetting({ gentle }, classId)
			}),
			settings.value?.enabled === false && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "panel__empty",
				children: "Reel Bay is off for this class, so these only matter once it’s on."
			})
		]
	});
}
//#endregion
export { ReelTeacherSettings };

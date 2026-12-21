import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as useSetting } from "./useSetting-BROqE9cY.js";
import { n as fetchDeepglowSettings, r as saveDeepglowSetting } from "./teacherData-BP7hMXl-.js";
import { a as SettingToggle, n as SettingChoice } from "./Settings-OMRfrYgt.js";
//#region src/games/deepglow/TeacherDeepglow.tsx
var import_jsx_runtime = require_jsx_runtime();
var MATHS_CHOICES = [
	{
		value: "off",
		label: "Off",
		detail: "No questions: chests give loot, doors open, a boss’s weak spot takes the big hit and Smith purchases need no question."
	},
	{
		value: "choose",
		label: "Choose",
		detail: "Questions on, as for On (Deepglow has no student choice yet)."
	},
	{
		value: "on",
		label: "On",
		detail: "A question from each student’s own focus at every chest, rune door and boss weak spot, and before every Smith purchase."
	}
];
/** The drawer on the Games table, for the header's class. */
function DeepglowTeacherSettings({ classId }) {
	const settings = useSetting(() => fetchDeepglowSettings(classId), [classId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "panel teacher__switch",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingChoice, {
				label: "Maths in Deepglow",
				about: "A right answer opens a chest’s loot or a rune door, or buys the Smith upgrade. A wrong answer loses nothing and shows the right one (a chest still gives a few gems, and a door opens after three wrong tries).",
				options: MATHS_CHOICES,
				value: settings.value?.maths ?? null,
				loadFailed: settings.failed,
				save: (maths) => saveDeepglowSetting({ maths }, classId)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingToggle, {
				label: "Gentle mode for everyone",
				about: "Every run in this class is Gentle: enemies are slower and hit half as hard. Clearing a floor still opens the next one; gold needs normal mode.",
				value: settings.value?.gentle ?? null,
				loadFailed: settings.failed,
				save: (gentle) => saveDeepglowSetting({ gentle }, classId)
			}),
			settings.value?.enabled === false && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "panel__empty",
				children: "Deepglow is off for this class, so these only matter once it’s on."
			})
		]
	});
}
//#endregion
export { DeepglowTeacherSettings };

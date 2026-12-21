import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as useSetting } from "./useSetting-BROqE9cY.js";
import { n as fetchTinyTownSettings, r as saveTinyTownSetting } from "./teacherData-q5Ak8wmU.js";
import { n as SettingChoice } from "./Settings-OMRfrYgt.js";
//#region src/games/tinytown/TeacherTinyTown.tsx
var import_jsx_runtime = require_jsx_runtime();
var MATHS_CHOICES = [
	{
		value: "off",
		label: "Off",
		detail: "No questions: a brick cart simply gives bricks."
	},
	{
		value: "choose",
		label: "Choose",
		detail: "Questions on, as for On (Tiny Town has no student choice)."
	},
	{
		value: "on",
		label: "On",
		detail: "Each brick cart is five questions from each student’s own focus."
	}
];
function TinyTownTeacherSettings({ classId }) {
	const settings = useSetting(() => fetchTinyTownSettings(classId), [classId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "panel teacher__switch",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingChoice, {
			label: "Maths in Tiny Town",
			about: "Right answers in a brick cart give bricks to build with. A wrong answer loses nothing and shows the right one.",
			options: MATHS_CHOICES,
			value: settings.value?.maths ?? null,
			loadFailed: settings.failed,
			save: (maths) => saveTinyTownSetting({ maths }, classId)
		}), settings.value?.enabled === false && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "panel__empty",
			children: "Tiny Town is off for this class, so this only matters once it’s on."
		})]
	});
}
//#endregion
export { TinyTownTeacherSettings };

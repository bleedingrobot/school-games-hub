import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as useSetting } from "./useSetting-BROqE9cY.js";
import { n as fetchThrillSettings, r as saveThrillSetting } from "./teacherData-CsN3WQ2d.js";
import { n as SettingChoice } from "./Settings-OMRfrYgt.js";
//#region src/games/thrill/TeacherThrill.tsx
var import_jsx_runtime = require_jsx_runtime();
var MATHS_CHOICES = [
	{
		value: "off",
		label: "Off",
		detail: "No questions: a park grant simply gives park money."
	},
	{
		value: "choose",
		label: "Choose",
		detail: "Questions on, as for On (Thrill Park has no student choice)."
	},
	{
		value: "on",
		label: "On",
		detail: "Each park grant is five questions from each student’s own focus."
	}
];
function ThrillTeacherSettings({ classId }) {
	const settings = useSetting(() => fetchThrillSettings(classId), [classId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "panel teacher__switch",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingChoice, {
			label: "Maths in Thrill Park",
			about: "Right answers in a park grant give money to build rides with. A wrong answer loses nothing and shows the right one.",
			options: MATHS_CHOICES,
			value: settings.value?.maths ?? null,
			loadFailed: settings.failed,
			save: (maths) => saveThrillSetting({ maths }, classId)
		}), settings.value?.enabled === false && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "panel__empty",
			children: "Thrill Park is off for this class, so this only matters once it’s on."
		})]
	});
}
//#endregion
export { ThrillTeacherSettings };

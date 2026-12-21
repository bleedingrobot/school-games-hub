import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as useSetting } from "./useSetting-BROqE9cY.js";
import { n as fetchFalconSettings, r as saveFalconSetting } from "./teacherData-B0evN4Bc.js";
import { a as SettingToggle, n as SettingChoice } from "./Settings-OMRfrYgt.js";
//#region src/games/falcon/TeacherFalcon.tsx
var import_jsx_runtime = require_jsx_runtime();
var MATHS_CHOICES = [
	{
		value: "off",
		label: "Off",
		detail: "No questions: supply crates give their prize at once and Hangar purchases need no question."
	},
	{
		value: "choose",
		label: "Choose",
		detail: "Questions on, as for On (Falcon Flight has no student choice yet)."
	},
	{
		value: "on",
		label: "On",
		detail: "A question from each student’s own focus at every supply crate and before every Hangar purchase."
	}
];
/** The drawer on the Games table, for the header's class. */
function FalconTeacherSettings({ classId }) {
	const settings = useSetting(() => fetchFalconSettings(classId), [classId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "panel teacher__switch",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingChoice, {
				label: "Maths in Falcon Flight",
				about: "A right answer opens a crate's power-up or buys the Hangar item. A wrong answer loses nothing and shows the right one, with a few stars from the crate.",
				options: MATHS_CHOICES,
				value: settings.value?.maths ?? null,
				loadFailed: settings.failed,
				save: (maths) => saveFalconSetting({ maths }, classId)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingToggle, {
				label: "Gentle mode for everyone",
				about: "Every flight in this class is Gentle: enemy shots are slower and take less shield. Clearing a wave still opens the next one; gold needs normal mode.",
				value: settings.value?.gentle ?? null,
				loadFailed: settings.failed,
				save: (gentle) => saveFalconSetting({ gentle }, classId)
			}),
			settings.value?.enabled === false && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "panel__empty",
				children: "Falcon Flight is off for this class, so these only matter once it’s on."
			})
		]
	});
}
//#endregion
export { FalconTeacherSettings };

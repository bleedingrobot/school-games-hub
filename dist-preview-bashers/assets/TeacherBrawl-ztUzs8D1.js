import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as useSetting } from "./useSetting-BROqE9cY.js";
import { n as fetchBrawlSettings, r as saveBrawlSetting } from "./teacherData-CweowgRv.js";
import { a as SettingToggle, n as SettingChoice } from "./Settings-OMRfrYgt.js";
//#region src/games/brawl/TeacherBrawl.tsx
var import_jsx_runtime = require_jsx_runtime();
var MATHS_CHOICES = [
	{
		value: "off",
		label: "Off",
		detail: "No questions: every Super fires at once and Garage purchases need no question."
	},
	{
		value: "choose",
		label: "Choose",
		detail: "Questions on, as for On (Bolt Brawlers has no student choice yet)."
	},
	{
		value: "on",
		label: "On",
		detail: "A question from each student’s own focus at every Super and before every Garage purchase."
	}
];
/** The drawer on the Games table, for the header's class. */
function BrawlTeacherSettings({ classId }) {
	const settings = useSetting(() => fetchBrawlSettings(classId), [classId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "panel teacher__switch",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingChoice, {
				label: "Maths in Bolt Brawlers",
				about: "A right answer fires the Super move or buys the Garage part. A wrong answer loses nothing but half the Super bar and shows the right answer.",
				options: MATHS_CHOICES,
				value: settings.value?.maths ?? null,
				loadFailed: settings.failed,
				save: (maths) => saveBrawlSetting({ maths }, classId)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingToggle, {
				label: "Gentle mode for everyone",
				about: "Every fight in this class is Gentle: the rival thinks slower, blocks less and hits softer. Winning still opens the next rival; gold needs normal mode.",
				value: settings.value?.gentle ?? null,
				loadFailed: settings.failed,
				save: (gentle) => saveBrawlSetting({ gentle }, classId)
			}),
			settings.value?.enabled === false && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "panel__empty",
				children: "Bolt Brawlers is off for this class, so these only matter once it’s on."
			})
		]
	});
}
//#endregion
export { BrawlTeacherSettings };

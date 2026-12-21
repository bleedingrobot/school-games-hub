import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as useSetting } from "./useSetting-BROqE9cY.js";
import { i as fetchMarbleSwitches, u as saveMarbleRescue } from "./marble-BxTtwGLK.js";
import { a as SettingToggle } from "./Settings-OMRfrYgt.js";
//#region src/pages/TeacherMarble.tsx
var import_jsx_runtime = require_jsx_runtime();
/**
* Marble Rush's settings drawer on the Games table (docs/MARBLE-PLAN.md, section 7.3). The maths switch is in the table row;
* the rescue questions after a fall are here. They only happen when maths is on, so with maths off there is nothing to switch.
*/
function MarbleTeacherSettings({ classId }) {
	const switches = useSetting(() => fetchMarbleSwitches(classId), [classId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "panel teacher__switch",
		children: switches.value?.maths === "off" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "panel__empty",
			children: "Rescue questions are off while Marble Rush maths is off. Turn maths on in the table to use them."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingToggle, {
			label: "Rescue questions",
			about: "After a fall, a right answer takes back the time the fall cost. Off: falls just cost their few seconds, with no question.",
			value: switches.value?.rescue ?? null,
			loadFailed: switches.failed,
			save: (on) => saveMarbleRescue(on, classId)
		})
	});
}
//#endregion
export { MarbleTeacherSettings };

import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as useSetting } from "./useSetting-BROqE9cY.js";
import { i as saveClassLiveNames, n as fetchClassLiveNames } from "./classlive-pHSRIxCZ.js";
import { t as Link } from "./lib-BpAMa-ZI.js";
import { a as SettingToggle } from "./Settings-OMRfrYgt.js";
//#region src/games/classlive/Settings.tsx
var import_jsx_runtime = require_jsx_runtime();
/** Class Live's drawer on the Games table: first names on the big screen, and the way to the projector page. */
function ClassLiveSettings({ classId }) {
	const names = useSetting(() => fetchClassLiveNames(classId), [classId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "panel teacher__switch",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingToggle, {
			label: "Show first names on the big screen",
			about: "On: the projector shows students' first names next to the facts they find and in the shout-outs. Off: it shows coloured dots only.",
			value: names.value,
			loadFailed: names.failed,
			save: (on) => saveClassLiveNames(on, classId)
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: `/teacher/${classId}/classlive`,
			children: "Open the big screen"
		}) })]
	});
}
//#endregion
export { ClassLiveSettings };

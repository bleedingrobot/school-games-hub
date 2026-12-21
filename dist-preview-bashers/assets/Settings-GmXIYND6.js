import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as useSetting } from "./useSetting-BROqE9cY.js";
import { i as saveShowdownNames, n as fetchShowdownNames } from "./showdown--PNW_C8g.js";
import { t as Link } from "./lib-BpAMa-ZI.js";
import { a as SettingToggle } from "./Settings-OMRfrYgt.js";
//#region src/games/showdown/Settings.tsx
var import_jsx_runtime = require_jsx_runtime();
/** Class Showdown's drawer on the Games table: first names on the big screen, and the way to the projector page. */
function ShowdownSettings({ classId }) {
	const names = useSetting(() => fetchShowdownNames(classId), [classId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "panel teacher__switch",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingToggle, {
			label: "Show first names on the big screen",
			about: "On: the projector shows students' first names (the leaderboard, big moves, the recap). Off: it shows team colours and numbers only.",
			value: names.value,
			loadFailed: names.failed,
			save: (on) => saveShowdownNames(on, classId)
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: `/teacher/${classId}/showdown`,
			children: "Open the projector page"
		}) })]
	});
}
//#endregion
export { ShowdownSettings };

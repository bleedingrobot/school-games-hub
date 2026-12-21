import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as Link } from "./lib-BpAMa-ZI.js";
//#region src/pages/TeacherSpace.tsx
var import_jsx_runtime = require_jsx_runtime();
/**
* Wormholes & Black Holes' settings drawer on the Games table. The maths switch is in the table row; the emoji reactions switch
* is only on Today, with the other lesson controls.
*/
function SpaceTeacherSettings({ classId }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "panel teacher__switch",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
			"Emoji reactions are on the ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: `/teacher/${classId}`,
				children: "Today tab"
			}),
			"."
		] })
	});
}
//#endregion
export { SpaceTeacherSettings };

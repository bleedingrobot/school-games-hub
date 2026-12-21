import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as useSetting } from "./useSetting-BROqE9cY.js";
import { a as saveOrderUpSetting, r as fetchOrderUpSettings, t as fetchOrderUpClass } from "./orderup-DCzipNqE.js";
import { n as SettingChoice } from "./Settings-OMRfrYgt.js";
import { i as SLIP_WORDS } from "./words-CN6HkuTe.js";
//#region src/pages/TeacherOrderUp.tsx
var import_jsx_runtime = require_jsx_runtime();
var HELP_CHOICES = [
	{
		value: "fade",
		label: "Fades",
		detail: "Each level starts on full help (the order card points to the rule before each step, and short bags come first). After good sets on two different days it steps down to hints after mistakes; a hard set brings full help back."
	},
	{
		value: "always",
		label: "Always full",
		detail: "The order card points to the rule before every step, on every level."
	},
	{
		value: "hints",
		label: "Hints only",
		detail: "A hint after each wrong tap, and nothing more: no walking down the order card together and no glowing pair."
	}
];
/** The drawer on the Games table, for the header's class. */
function OrderUpTeacherSettings({ classId }) {
	const settings = useSetting(() => fetchOrderUpSettings(classId), [classId]);
	const report = useSetting(() => fetchOrderUpClass(classId), [classId]);
	const slips = report.value?.slips.slice(0, 5) ?? [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "panel teacher__switch",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingChoice, {
				label: "Help",
				about: "How much the order card helps with each step.",
				options: HELP_CHOICES,
				value: settings.value?.help ?? null,
				loadFailed: settings.failed,
				save: (help) => saveOrderUpSetting({ help }, classId)
			}),
			settings.value?.enabled === false && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "panel__empty",
				children: "Order Up! is off for this class, so this only matters once it’s on."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", { children: "Common mistakes (last 30 days)" }),
			report.failed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "panel__empty",
				children: "We couldn’t load the class’s mistakes."
			}) : !report.value ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "panel__empty",
				children: "Loading…"
			}) : slips.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: slips.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				SLIP_WORDS[s.kind] ?? s.kind,
				": ",
				s.pupils,
				" pupil",
				s.pupils === 1 ? "" : "s"
			] }, s.kind)) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "panel__empty",
				children: "No mistakes yet."
			})
		]
	});
}
//#endregion
export { OrderUpTeacherSettings };

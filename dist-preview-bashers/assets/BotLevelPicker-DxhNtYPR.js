import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
//#region src/games/types.ts
var BOT_LEVELS = [
	{
		id: "very-easy",
		label: "Very Easy",
		hint: "Makes lots of mistakes"
	},
	{
		id: "easy",
		label: "Easy",
		hint: "Plays OK, misses things"
	},
	{
		id: "medium",
		label: "Medium",
		hint: "A real challenge"
	}
];
//#endregion
//#region src/components/BotLevelPicker.tsx
var import_jsx_runtime = require_jsx_runtime();
function BotLevelPicker({ name, value, onChange, legend, joined = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
		className: `level-picker${joined ? " level-picker--joined" : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
			className: joined ? "sr-only" : void 0,
			children: legend
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "level-picker__options",
			children: BOT_LEVELS.map((level) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "level-picker__option",
				title: level.hint,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "radio",
					name,
					value: level.id,
					checked: value === level.id,
					onChange: () => onChange(level.id)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: level.label })]
			}, level.id))
		})]
	});
}
//#endregion
export { BOT_LEVELS as n, BotLevelPicker as t };

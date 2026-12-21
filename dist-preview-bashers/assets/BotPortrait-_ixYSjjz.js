import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
//#region src/components/BotPortrait.tsx
var import_jsx_runtime = require_jsx_runtime();
/**
* A bot's painted portrait. `big` is the start screen's one, which pops in each time the level changes and then
* bounces gently; the small one sits in the player card, and bobs with thought bubbles while the bot is thinking.
*/
function BotPortrait({ pictures, level, big = false, thinking = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `bot-pic bot-pic--${level}${big ? " bot-pic--big" : ""}${thinking ? " is-thinking" : ""}`,
		"aria-hidden": "true",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: pictures[level],
			alt: "",
			draggable: false
		}), thinking && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "bot-pic__dots",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {})
			]
		})]
	});
}
//#endregion
export { BotPortrait as t };

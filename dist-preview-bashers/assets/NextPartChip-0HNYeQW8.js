import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
//#region src/components/NextPartChip.tsx
var import_jsx_runtime = require_jsx_runtime();
/**
* The "next part" chip of the daily Foundational skills games (James, 4 Nov 2026): is today's part (a leaf, a lily pad, a
* shell, a pebble) still ready to change, or should the pupil come back tomorrow? Shown on the home page card (from
* my_next_parts(), migration 20261105000500) and on each game's own home screen. A game gets it with `nextPart` in its
* GameDefinition (src/games/types.ts) and a `<NextPartChip>` on its home screen.
*/
function nextPartWords(noun, done) {
	return done ? `Next ${noun} tomorrow` : `Today’s ${noun} is ready`;
}
function NextPartChip({ noun, done, onHear }) {
	const text = nextPartWords(noun, done);
	const className = done ? "next-part next-part--tomorrow" : "next-part next-part--ready";
	const inner = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "next-part__emoji",
		"aria-hidden": "true",
		children: done ? "🌙" : "✨"
	}), text] });
	return onHear ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: `${className} next-part--button`,
		onClick: () => onHear(text),
		"aria-label": `${text}. Tap to hear it.`,
		children: inner
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className,
		children: inner
	});
}
//#endregion
export { NextPartChip as t };

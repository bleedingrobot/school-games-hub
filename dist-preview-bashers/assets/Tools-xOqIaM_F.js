import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as EVENTS } from "./events-Cj9h1v1j.js";
//#region src/games/lord/Tools.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
/**
* Test tools for James: jump to any level, trigger any event, go straight to the dragon, skip a day. Like
* LORD.ts's "god mode". They only exist in the browser-only trial (preview/lord). The server also refuses them
* for anyone who is not a teacher, so a pupil could never use them even if the buttons were somehow shown.
*/
function Tools({ state, act, showEvent, close, busy, resetAll }) {
	const [level, setLevel] = (0, import_react.useState)(state.hero?.level ?? 1);
	const [eventId, setEventId] = (0, import_react.useState)(EVENTS[0].id);
	const tool = (id, value) => () => void act({
		action: "tools",
		tool: id,
		value
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "lord-place lord-panel",
		"aria-label": "Test tools",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "lord-place__head",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Test tools" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "lord-btn",
					onClick: close,
					children: "Back to the village"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "lord-soft",
				children: "For trying the game out. None of this is in the real game, and nothing here is sent to the school’s system."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Jump to a level" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Level ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "number",
						min: 1,
						max: 12,
						value: level,
						onChange: (e) => setLevel(Math.max(1, Math.min(12, Number(e.target.value) || 1)))
					})] }),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "lord-btn",
						disabled: busy,
						onClick: tool("jump", level),
						children: "Go"
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "lord-btn",
						disabled: busy,
						onClick: tool("jump", 12),
						children: "Straight to the dragon (level 12)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "lord-soft",
						children: "Gives the right strength and gear for that level, enough experience to challenge your next master (or the dragon at level 12), and a full day of turns. Your gold stays."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-card",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Gold, turns and days" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lord-actions",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "lord-btn",
							disabled: busy,
							onClick: tool("gold"),
							children: "+1000 gold"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "lord-btn",
							disabled: busy,
							onClick: tool("exp"),
							children: "+500 experience"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "lord-btn",
							disabled: busy,
							onClick: tool("refill"),
							children: "Refill today’s turns"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "lord-btn",
							disabled: busy,
							onClick: tool("hurt"),
							children: "Hurt me (20% health)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "lord-btn",
							disabled: busy,
							onClick: tool("new-day"),
							children: "Skip to tomorrow"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "lord-btn",
							disabled: busy,
							onClick: tool("best-gear"),
							children: "Best gear"
						}),
						state.openFight && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "lord-btn",
							disabled: busy,
							onClick: tool("abandon-fight"),
							children: "Give up the open fight"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Trigger a forest event" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						value: eventId,
						onChange: (e) => setEventId(e.target.value),
						"aria-label": "Event",
						children: EVENTS.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: e.id,
							children: [e.title, e.maths ? " (maths)" : ""]
						}, e.id))
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "lord-btn",
						disabled: busy,
						onClick: () => void act({
							action: "tools",
							tool: "event",
							value: eventId
						}).then((r) => r && showEvent(eventId)),
						children: "Show it"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lord-card",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Start again" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "lord-btn",
					onClick: () => {
						if (window.confirm("Delete this trial hero and start again?")) resetAll();
					},
					children: "Delete my trial hero"
				})]
			})
		]
	});
}
//#endregion
export { Tools };

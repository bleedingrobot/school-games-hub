import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
//#region src/kit/ShowWhy.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
/** After the first wrong tap of a go: the picture and the line, until the next tap. */
function ShowWhy({ prefix, picture, line, tapKey }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `${prefix}-why`,
		role: "status",
		children: [picture, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: line })]
	}, tapKey);
}
/** The second wrong tap of a go: "Let's look together" with the picture filling in. */
function LookTogether({ prefix, title, picture, line, skipLabel, canSkip, onSkip }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `${prefix}-why ${prefix}-why--look`,
		role: "status",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: `${prefix}-why__title`,
				children: title
			}),
			picture,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: line }),
			canSkip && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: `${prefix}-hear`,
				onClick: onSkip,
				children: skipLabel
			})
		]
	});
}
/** After "Let's look together": "Now you try", until the go is right. */
function NowYouTry({ prefix, line }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: `${prefix}-why ${prefix}-why--try`,
		children: line
	});
}
var FILL_STEP_MS = 450;
var START_FALLBACK_MS = 1800;
var SKIP_AFTER_MS = 3e3;
var LONGEST_MS = 12e3;
var SETTLE_MS = 700;
/** Counting aloud: the wait per berry, a child's pace, not a voice-over's. */
var COUNT_STEP_MS = 1500;
/** Counting aloud: how long the explanation may take before the count starts anyway (voice off or slow). */
var COUNT_START_MS = 3e3;
/** Counting with `waitForVoice`: the pause after a step's line before the next step. */
var STEP_PAUSE_MS = 500;
/** How long `endLine` may take before the look ends anyway. */
var END_LINE_MS = 9e3;
/**
* The timing of "Let's look together": say the opening line, then the explanation while the steps fill one by one, then
* a short pause and `onEnd`. The child can skip after 3 seconds; if the voice never finishes, it still ends after 12.
* Late timers and voice callbacks from an earlier look do nothing.
*/
function useLookTogether(say) {
	const [look, setLook] = (0, import_react.useState)(null);
	const run = (0, import_react.useRef)(0);
	const timers = (0, import_react.useRef)([]);
	const skip = (0, import_react.useRef)(() => {});
	(0, import_react.useEffect)(() => {
		const pending = timers.current;
		return () => {
			run.current++;
			pending.forEach((t) => window.clearTimeout(t));
		};
	}, []);
	return {
		look,
		start: (0, import_react.useCallback)(({ anchor, steps, openingLine, fillLine, stepLine, stepMs = COUNT_STEP_MS, waitForVoice = false, countStartMs = COUNT_START_MS, endLine, endHoldMs = SETTLE_MS, onEnd }) => {
			const me = ++run.current;
			const live = () => run.current === me;
			const later = (ms, f) => timers.current.push(window.setTimeout(f, ms));
			let said = false;
			let filled = false;
			let started = false;
			const end = () => {
				if (!live()) return;
				run.current++;
				setLook(null);
				onEnd();
			};
			const endIfDone = () => {
				if (said && filled) later(endLine ? endHoldMs : SETTLE_MS, end);
			};
			const countAloud = (line) => {
				let counting = false;
				const finish = () => {
					said = true;
					filled = true;
					if (live()) endIfDone();
				};
				const closing = () => {
					if (!live()) return;
					if (!endLine) return finish();
					let done = false;
					const once = () => {
						if (done) return;
						done = true;
						finish();
					};
					say(endLine, () => live() && once());
					later(END_LINE_MS, once);
				};
				const stepAt = (d) => {
					if (!live()) return;
					setLook((l) => l && {
						...l,
						filled: d
					});
					let moved = false;
					const began = Date.now();
					const next = () => {
						if (moved || !live()) return;
						moved = true;
						if (d < steps) stepAt(d + 1);
						else closing();
					};
					say(line(d), () => live() && later(Math.max(STEP_PAUSE_MS, stepMs - (Date.now() - began)), next));
					later(stepMs * 4, next);
				};
				const count = () => {
					if (!live() || counting) return;
					counting = true;
					if (waitForVoice) return stepAt(1);
					for (let d = 1; d <= steps; d++) later((d - 1) * stepMs, () => {
						if (!live()) return;
						setLook((l) => l && {
							...l,
							filled: d
						});
						say(line(d));
					});
					later((steps - 1) * stepMs + stepMs, () => live() && closing());
				};
				say(fillLine, () => live() && later(400, count));
				later(countStartMs, count);
			};
			const fill = () => {
				if (!live() || started) return;
				started = true;
				if (stepLine) return countAloud(stepLine);
				say(fillLine, () => {
					said = true;
					if (live()) endIfDone();
				});
				for (let d = 1; d <= steps; d++) later(d * FILL_STEP_MS, () => live() && setLook((l) => l && {
					...l,
					filled: d
				}));
				later(steps * FILL_STEP_MS + 300, () => {
					filled = true;
					if (live()) endIfDone();
				});
			};
			setLook({
				anchor,
				filled: 0,
				canSkip: false
			});
			say(openingLine, fill);
			later(START_FALLBACK_MS, fill);
			later(SKIP_AFTER_MS, () => live() && setLook((l) => l && {
				...l,
				canSkip: true
			}));
			later(LONGEST_MS + (stepLine ? countStartMs + steps * stepMs * (waitForVoice ? 4 : 1) + (endLine ? END_LINE_MS + endHoldMs : 0) : 0), end);
			skip.current = end;
		}, [say]),
		skip: () => skip.current()
	};
}
//#endregion
export { useLookTogether as i, NowYouTry as n, ShowWhy as r, LookTogether as t };

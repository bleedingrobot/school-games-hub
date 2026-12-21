import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { t as supabase } from "./supabase-DvvZNEBB.js";
import { a as stopSpeaking, i as speak, o as useReadAloud } from "./speech-B5eBjngU.js";
import { t as useKeyLabels } from "./keyLabels-CTismscV.js";
//#region src/kit/colors.ts
function kitColor(colors, part, fallback = "currentColor") {
	return colors?.[part] ?? `var(--kit-${part}, ${fallback})`;
}
//#endregion
//#region src/kit/TenFrame.tsx
var import_jsx_runtime = require_jsx_runtime();
//#endregion
//#region src/kit/NumberLine.tsx
var W = 600;
var SIDE = 28;
var LINE_W = 544;
/** The height of the lens line below the first line's labels. */
var LENS_GAP = 56;
/** How far either side of the line a tap still counts as on it. */
var TAP_REACH = 30;
/** The value under a tap, from where it landed along the line (`x` in the picture's own 0 to 600 units). Held between the ends. */
function valueAtX(x, min, max, width = LINE_W, side = SIDE) {
	if (!(max > min)) return min;
	return min + Math.min(Math.max((x - side) / width, 0), 1) * (max - min);
}
var LABEL_H = 38;
var POINT_R = 8;
/** How far above the line an arrow point's stem starts. */
var ARROW_LEN = 38;
/** Height an arrow point needs above the line (stem plus a label). */
var ARROW_ROOM = 64;
/** Where a value sits along the line, 0 at the left end and `width` at the right. Values outside the line are held at its ends. */
function lineX(value, min, max, width = LINE_W) {
	if (!(max > min)) return 0;
	return (Math.min(Math.max(value, min), max) - min) / (max - min) * width;
}
/** The small marks the line would draw for `step`: a count cap keeps a huge range from making thousands of elements. */
function lineTicks(min, max, step) {
	if (!(step > 0) || !(max > min) || (max - min) / step > 400) return [];
	const out = [];
	const n = Math.round((max - min) / step);
	for (let i = 0; i <= n; i++) out.push(min + i * step);
	return out;
}
/** An arc's height grows with its span but stays inside the picture. */
var arcHeight = (span) => 18 + Math.min(span, LINE_W) * .18;
var upArcs = (arcs) => arcs.filter((a) => (a.side ?? "above") === "above");
var downArcs = (arcs) => arcs.filter((a) => a.side === "below");
var arcSpan = (a, min, max) => Math.abs(lineX(a.to, min, max) - lineX(a.from, min, max));
/** Height needed above a line for its arcs above and any arrow point. */
var roomAbove = (arcs, points, min, max) => Math.max(0, ...upArcs(arcs).map((a) => arcHeight(arcSpan(a, min, max)) + (a.label ? 32 : 6)), ...points.some((p) => p.look === "arrow") ? [ARROW_ROOM] : []);
/** Height needed below a line's labels for its arcs below. */
var roomUnder = (arcs, min, max) => Math.max(0, ...downArcs(arcs).map((a) => arcHeight(arcSpan(a, min, max)) + (a.label ? 30 : 6)));
/** The jumps of one line, drawn above or below it. Used for the main line and for the lens. */
function Arcs({ arcs, min, max, y, colors }) {
	const arcC = kitColor(colors, "arc");
	const textC = kitColor(colors, "text");
	const x = (v) => SIDE + lineX(v, min, max);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", { children: arcs.map((a, i) => {
		const x1 = x(a.from);
		const x2 = x(a.to);
		const dir = (a.side ?? "above") === "above" ? -1 : 1;
		const h = arcHeight(Math.abs(x2 - x1)) * dir;
		const mid = (x1 + x2) / 2;
		const startY = y + dir * 4;
		const tx = x2 - mid;
		const ty = -h * 2;
		const len = Math.hypot(tx, ty) || 1;
		const barb = (turn) => {
			const c = Math.cos(turn);
			const s = Math.sin(turn);
			const ux = -tx / len;
			const uy = -ty / len;
			return `${x2 + (ux * c - uy * s) * 10} ${startY + (ux * s + uy * c) * 10}`;
		};
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
			fill: "none",
			stroke: arcC,
			strokeWidth: "3",
			strokeLinecap: "round",
			strokeLinejoin: "round",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: `M ${x1} ${startY} Q ${mid} ${startY + h * 2} ${x2} ${startY}` }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: `M ${barb(.5)} L ${x2} ${startY} L ${barb(-.5)}` }),
				a.label && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
					x: mid,
					y: startY + h + (dir === -1 ? -8 : 24),
					textAnchor: "middle",
					fontSize: "22",
					fontWeight: "700",
					fill: textC,
					stroke: "none",
					children: a.label
				})
			]
		}, `a${i}`);
	}) });
}
/** The marks of one line: small marks, the ends, landmarks, then points. Used for the main line and for the lens. */
function Marks({ min, max, step, labelEvery, landmarks, points, y, colors }) {
	const lineC = kitColor(colors, "line");
	const landC = kitColor(colors, "landmark", lineC);
	const textC = kitColor(colors, "text");
	const x = (v) => SIDE + lineX(v, min, max);
	const ticks = lineTicks(min, max, step ?? 0);
	const landValues = new Set(landmarks.map((l) => l.value));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
			x1: SIDE,
			y1: y,
			x2: 572,
			y2: y,
			stroke: lineC,
			strokeWidth: "3",
			strokeLinecap: "round"
		}),
		ticks.map((t, i) => {
			const named = labelEvery ? i % labelEvery === 0 : i === 0 || i === ticks.length - 1;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
				x1: x(t),
				y1: y - 6,
				x2: x(t),
				y2: y + 6,
				stroke: lineC,
				strokeWidth: "2"
			}), named && !landValues.has(t) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: x(t),
				y: y + 30,
				textAnchor: "middle",
				fontSize: "21",
				fill: textC,
				children: t
			})] }, `t${t}`);
		}),
		ticks.length === 0 && [min, max].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
			x1: x(t),
			y1: y - 6,
			x2: x(t),
			y2: y + 6,
			stroke: lineC,
			strokeWidth: "2"
		}), !landValues.has(t) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
			x: x(t),
			y: y + 30,
			textAnchor: "middle",
			fontSize: "21",
			fill: textC,
			children: t
		})] }, `e${t}`)),
		landmarks.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
			x1: x(l.value),
			y1: y - 11,
			x2: x(l.value),
			y2: y + 11,
			stroke: landC,
			strokeWidth: "4",
			strokeLinecap: "round"
		}), l.label !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
			x: x(l.value),
			y: y + 36,
			textAnchor: "middle",
			fontSize: "23",
			fontWeight: "700",
			fill: textC,
			children: l.label ?? l.value
		})] }, `l${l.value}`)),
		points.map((p, i) => {
			const c = kitColor(colors, p.tone ?? "point");
			if (p.look === "arrow") {
				const px = x(p.value);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
					fill: c,
					stroke: c,
					strokeWidth: "4",
					strokeLinecap: "round",
					strokeLinejoin: "round",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: px,
							y1: y - ARROW_LEN,
							x2: px,
							y2: y - 14
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: `M ${px - 9} ${y - 19} L ${px} ${y - 6} L ${px + 9} ${y - 19} Z`,
							strokeWidth: "2"
						}),
						p.label && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							x: px,
							y: y - ARROW_LEN - 8,
							textAnchor: "middle",
							fontSize: "22",
							fontWeight: "700",
							fill: textC,
							stroke: "none",
							children: p.label
						})
					]
				}, `p${i}`);
			}
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: x(p.value),
				cy: y,
				r: POINT_R,
				fill: p.look === "ring" ? "var(--kit-fill, transparent)" : c,
				stroke: c,
				strokeWidth: "3"
			}), p.label && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: x(p.value),
				y: y - 18,
				textAnchor: "middle",
				fontSize: "22",
				fontWeight: "700",
				fill: textC,
				children: p.label
			})] }, `p${i}`);
		})
	] });
}
function NumberLine({ min, max, step, labelEvery, landmarks = [], arcs = [], points = [], room, roomBelow, lens, onPick, pickOn, label, colors, className, backdrop }) {
	const lineC = kitColor(colors, "line");
	const x = (v) => SIDE + lineX(v, min, max);
	const top = Math.max(24, room ?? 0, roomAbove(arcs, points, min, max));
	const bottomMain = 52 + Math.max(0, roomBelow ?? 0, roomUnder(arcs, min, max));
	const y = top;
	const lensArcs = lens?.arcs ?? [];
	const lensTop = lens ? Math.max(0, lens.room ?? 0, roomAbove(lensArcs, lens.points ?? [], lens.from, lens.to)) : 0;
	const lensBottom = lens ? Math.max(0, lens.roomBelow ?? 0, roomUnder(lensArcs, lens.from, lens.to)) : 0;
	const lensY = y + bottomMain - 14 + LENS_GAP + lensTop;
	const H = lens ? lensY + LABEL_H + 14 + lensBottom : y + bottomMain;
	const tapOn = onPick ? lens && pickOn !== "line" ? "lens" : "line" : null;
	const tap = (e) => {
		if (!onPick) return;
		const box = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
		if (!box || box.width === 0) return;
		const px = (e.clientX - box.left) / box.width * W;
		onPick(tapOn === "lens" && lens ? valueAtX(px, lens.from, lens.to) : valueAtX(px, min, max));
	};
	const tapY = tapOn === "lens" ? lensY : y;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className,
		viewBox: `0 0 ${W} ${H}`,
		role: "img",
		"aria-label": label,
		style: {
			maxWidth: "100%",
			touchAction: onPick ? "none" : void 0
		},
		children: [
			backdrop && (() => {
				const bh = backdrop.height ?? 34;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("image", {
					href: backdrop.href,
					x: 14,
					y: y - bh * (backdrop.middle ?? .5),
					width: 572,
					height: bh,
					preserveAspectRatio: "none",
					opacity: backdrop.opacity ?? .5,
					"aria-hidden": "true",
					pointerEvents: "none"
				});
			})(),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Marks, {
				min,
				max,
				step,
				labelEvery,
				landmarks,
				points,
				y,
				colors
			}),
			lens && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: x(lens.from),
					y: y - 9,
					width: Math.max(3, x(lens.to) - x(lens.from)),
					height: "18",
					rx: "4",
					fill: kitColor(colors, "landmark", lineC),
					opacity: "0.35"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
					stroke: lineC,
					strokeWidth: "2",
					strokeDasharray: "5 5",
					opacity: "0.7",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						x1: x(lens.from),
						y1: y + 10,
						x2: SIDE,
						y2: lensY - 12
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						x1: x(lens.to),
						y1: y + 10,
						x2: 572,
						y2: lensY - 12
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Marks, {
					min: lens.from,
					max: lens.to,
					step: lens.step,
					labelEvery: lens.labelEvery,
					landmarks: lens.landmarks ?? [],
					points: lens.points ?? [],
					y: lensY,
					colors
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Arcs, {
					arcs: lensArcs,
					min: lens.from,
					max: lens.to,
					y: lensY,
					colors
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Arcs, {
				arcs,
				min,
				max,
				y,
				colors
			}),
			onPick && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				"data-pick": tapOn,
				x: 0,
				y: tapY - TAP_REACH,
				width: W,
				height: 80,
				fill: "transparent",
				style: { cursor: "pointer" },
				onPointerDown: tap
			})
		]
	});
}
//#endregion
//#region src/kit/HearAgain.tsx
/**
* The "Hear it again" button (LEARNING-DESIGN rule 2: always visible, in every game with a voice). Lifted from Weka.
* The game passes its own word, what to read (`onHear`), and its CSS prefix, so `prefix="wk"` gives `wk-button`.
*/
function HearAgain({ prefix, label, onHear, icon = "👂" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		className: `${prefix}-button`,
		onClick: onHear,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				children: icon
			}),
			" ",
			label
		]
	});
}
//#endregion
//#region src/kit/PointingHand.tsx
/**
* The hand that shows a child where to tap (the guided first go, or after wrong taps). Lifted from Weka and Penguin
* Pairs. It is drawn inside the button it points at, and hidden from screen readers; `pointedLabel` gives that button
* the spoken hint instead ("4, try this one"). The game's CSS styles `<prefix>-hand`.
*/
function PointingHand({ prefix, className = "", icon = "👆" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `${prefix}-hand${className ? ` ${className}` : ""}`,
		"aria-hidden": "true",
		children: icon
	});
}
/** A button's label, with the game's hint ("try this one") added while the hand points at it. */
function pointedLabel(label, pointed, hint) {
	return pointed ? `${label}, ${hint}` : `${label}`;
}
//#endregion
//#region src/kit/useGuidedFirstGo.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* The timing of a child's very first go: after `ms` without a move the hand starts pointing (lifted from Weka's
* `GUIDE_MS`). `guided` is false for every other go, and then `pointing` is always false and `start` does nothing.
* Call `start()` whenever a step is read out, and `stop()` when the child moves on. It holds one timer of its own.
*/
function useGuidedFirstGo(guided, ms) {
	const [pointing, setPointing] = (0, import_react.useState)(false);
	const timer = (0, import_react.useRef)(void 0);
	const clear = (0, import_react.useCallback)(() => {
		window.clearTimeout(timer.current);
		timer.current = void 0;
	}, []);
	const stop = (0, import_react.useCallback)(() => {
		clear();
		setPointing(false);
	}, [clear]);
	const start = (0, import_react.useCallback)(() => {
		if (!guided) return;
		clear();
		timer.current = window.setTimeout(() => setPointing(true), ms);
	}, [
		guided,
		ms,
		clear
	]);
	(0, import_react.useEffect)(() => clear, [clear]);
	return {
		pointing: guided && pointing,
		start,
		stop
	};
}
//#endregion
//#region src/kit/WhatsNext.tsx
/**
* Said by the friend on a golden-prize day (profile card P9): the server has just given the child that friend's painting to
* wear as their profile picture (garden_rewards in 20261112002500_garden_trophies.sql). Each early-years game lists it in its
* `allVoiceLines()`, so it has a Bella clip in the game's own voice folder.
*/
var WEAR_ME_LINE = "You can wear me on your profile now!";
/**
* "What's next" after a round (R8): one panel that says what happened, then the one button that moves on. Lifted from
* Weka's finish screen. The heading takes focus and the line is read aloud once when it appears. The game passes its own
* words and CSS prefix; `prefix="wk"` gives `wk-panel`, `wk-chip` and `wk-play-button`. With `game` (its achievement
* group), any achievement the round just earned pops up (the shared AchievementPop). `children` sit between the note
* and the button (a prize picture, for example). `wearMe` (a golden-prize day) adds WEAR_ME_LINE as a chip, said after the rest.
*/
function WhatsNext({ prefix, title, spoken = title, note, buttonLabel, say, onNext, wearMe = false, game, children }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		heading.current?.focus();
		if (wearMe) say(spoken, () => say(WEAR_ME_LINE));
		else say(spoken);
	}, [
		say,
		spoken,
		wearMe
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `${prefix}-panel kit-ph-panel`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				tabIndex: -1,
				ref: heading,
				children: title
			}),
			note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: `${prefix}-chip`,
				children: note
			}),
			children,
			wearMe && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: `${prefix}-chip ${prefix}-wear-me`,
				children: "You can wear me on your profile now!"
			}),
			game && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
				games: [game],
				watch: true,
				atOpen: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: `button button--play ${prefix}-play-button kit-ph-go`,
				onClick: onNext,
				"data-key": "enter",
				children: buttonLabel
			})
		]
	});
}
//#endregion
//#region src/kit/FirstTimeTip.tsx
/**
* A first-time tip from a helper character: in line, never covering a button, and Escape closes it. Lifted from Star
* Trader's `TipCard`. The game passes the helper's name and face, the words, and its CSS prefix: `prefix="st"` gives the
* classes `st-coach st-tip`, `st-btn st-btn--small st-btn--primary`, `st-tip__btns`, `st-tip__count`, `st-soft` and
* `st-tip__x`, the ones TipCard uses now. No words live here.
*/
function FirstTimeTip({ prefix, who, face, say, n, of, inline = false, nextLabel, lastLabel, closeLabel, onNext, onClose }) {
	(0, import_react.useEffect)(() => {
		const close = (e) => e.key === "Escape" && onClose();
		window.addEventListener("keydown", close);
		return () => window.removeEventListener("keydown", close);
	}, [onClose]);
	const last = n >= of - 1;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		className: `${prefix}-coach ${prefix}-tip ${inline ? `${prefix}-tip--inline` : ""}`,
		"aria-label": `Tip from ${who}`,
		children: [
			face,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: `${prefix}-coach__say`,
				role: "status",
				"aria-live": "polite",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [who, ":"] }),
					" ",
					say
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `${prefix}-tip__btns`,
				children: [
					of > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: `${prefix}-soft ${prefix}-tip__count`,
						children: [
							n + 1,
							" of ",
							of
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: `${prefix}-btn ${prefix}-btn--small ${prefix}-btn--primary`,
						onClick: last ? onClose : onNext,
						children: last ? lastLabel : nextLabel
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: `${prefix}-btn ${prefix}-btn--small ${prefix}-tip__x`,
						onClick: onClose,
						"aria-label": closeLabel,
						children: "✕"
					})
				]
			})
		]
	});
}
//#endregion
//#region src/kit/useSeenKinds.ts
/**
* Remembers which kinds of go a child has seen. `initial` comes from the server; `save` tells the server about new ones.
* `mark` updates the local set at once (a demo never plays twice in one sitting), then saves. If saving fails the unsent kinds
* are kept and go with the next `mark`. A failure never blocks play and shows nothing. No storage in the browser.
*/
function useSeenKinds(initial, save) {
	const [seenKinds, setSeen] = (0, import_react.useState)(initial);
	const seenRef = (0, import_react.useRef)(new Set(initial));
	const unsent = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const saveRef = (0, import_react.useRef)(save);
	saveRef.current = save;
	return {
		has: (0, import_react.useCallback)((kind) => seenKinds.includes(kind), [seenKinds]),
		mark: (0, import_react.useCallback)((kinds) => {
			const fresh = kinds.filter((k) => !seenRef.current.has(k));
			for (const k of fresh) {
				seenRef.current.add(k);
				unsent.current.add(k);
			}
			if (fresh.length) setSeen([...seenRef.current]);
			if (!unsent.current.size) return Promise.resolve();
			const sending = [...unsent.current];
			return Promise.resolve().then(() => saveRef.current(sending)).then(() => {
				for (const k of sending) unsent.current.delete(k);
			}, () => {});
		}, []),
		seenKinds
	};
}
//#endregion
//#region src/kit/useKindDemo.ts
var SKIP_AFTER_MS = 3e3;
var LONGEST_MS = 2e4;
var DEFAULT_HOLD_MS = 900;
/**
* A demo the first time a kind of go comes up: says each step in turn, waits its hold time, then marks the kind seen.
* Does nothing when the kind is already seen. The child can skip after 3 seconds; if a voice never ends, it gives up after 20.
* The demo is not an answer: the game must not add any tap to the round while `playing`. Late timers and voice callbacks
* from an earlier run do nothing.
*/
function useKindDemo({ kind, seen, mark, steps, say }) {
	const [state, setState] = (0, import_react.useState)(null);
	const run = (0, import_react.useRef)(0);
	const timers = (0, import_react.useRef)([]);
	const finished = (0, import_react.useRef)(null);
	const live = (0, import_react.useRef)({
		kind,
		mark,
		steps,
		say
	});
	live.current = {
		kind,
		mark,
		steps,
		say
	};
	const clear = (0, import_react.useCallback)(() => {
		timers.current.forEach((t) => window.clearTimeout(t));
		timers.current = [];
	}, []);
	const end = (0, import_react.useCallback)((me) => {
		if (run.current !== me) return;
		run.current++;
		clear();
		setState(null);
		const k = live.current.kind;
		if (k && finished.current !== k) {
			finished.current = k;
			live.current.mark([k]);
		}
	}, [clear]);
	const begin = (0, import_react.useCallback)(() => {
		clear();
		const me = ++run.current;
		const alive = () => run.current === me;
		const later = (ms, f) => timers.current.push(window.setTimeout(f, ms));
		const list = live.current.steps;
		if (!list.length) return;
		setState({
			step: 0,
			canSkip: false
		});
		const go = (i) => {
			if (!alive()) return;
			if (i >= list.length) return end(me);
			setState((s) => s && {
				...s,
				step: i
			});
			let moved = false;
			const next = () => {
				if (!alive() || moved) return;
				moved = true;
				later(list[i].holdMs ?? DEFAULT_HOLD_MS, () => go(i + 1));
			};
			live.current.say(list[i].line, next);
		};
		go(0);
		later(SKIP_AFTER_MS, () => alive() && setState((s) => s && {
			...s,
			canSkip: true
		}));
		later(LONGEST_MS, () => end(me));
	}, [clear, end]);
	const seenIt = kind ? seen.has(kind) : true;
	(0, import_react.useEffect)(() => {
		if (!kind || seenIt || finished.current === kind) return;
		begin();
		return () => {
			run.current++;
			clear();
		};
	}, [
		kind,
		seenIt,
		begin,
		clear
	]);
	return {
		playing: state !== null,
		step: state?.step ?? 0,
		target: state ? live.current.steps[state.step]?.target : void 0,
		canSkip: state?.canSkip ?? false,
		skip: () => end(run.current),
		replay: begin
	};
}
//#endregion
//#region src/kit/DemoBar.tsx
/** The small bar under a demo: Skip (only once `canSkip`) and, if the game wants it, Replay. In line, never covering a choice. Escape also skips. */
function DemoBar({ prefix, skipLabel, replayLabel, canSkip, onSkip, onReplay }) {
	(0, import_react.useEffect)(() => {
		if (!canSkip) return;
		const onKey = (e) => e.key === "Escape" && onSkip();
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [canSkip, onSkip]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `${prefix}-demo`,
		children: [canSkip && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: `${prefix}-button`,
			onClick: onSkip,
			children: skipLabel
		}), replayLabel && onReplay && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: `${prefix}-button`,
			onClick: onReplay,
			children: replayLabel
		})]
	});
}
/** The `data-key` word for a key press (null: not one of ours). */
function keyWord(key) {
	if (key === "Enter") return "enter";
	if (key === "Escape") return "esc";
	if (/^[1-9]$/.test(key)) return key;
	if (/^[a-zA-Z]$/.test(key)) return key.toLowerCase();
	return null;
}
function shown(el) {
	return el.getClientRects().length > 0 || false;
}
/** The button a key means right now inside `root` (null: none). Inside an open pop-up only that pop-up's buttons count. */
function buttonForKey(root, key) {
	const word = keyWord(key);
	if (!word) return null;
	const modals = [...document.querySelectorAll("[aria-modal=\"true\"]")];
	const inner = modals.find((m) => root.contains(m));
	if (modals.length && !inner) return null;
	const scope = inner ?? root;
	for (const el of scope.querySelectorAll(`button[data-key~="${word}"]`)) if (!el.disabled && el.getAttribute("aria-disabled") !== "true" && shown(el)) return el;
	return null;
}
function typing(el) {
	if (!(el instanceof HTMLElement)) return false;
	return el.isContentEditable || [
		"INPUT",
		"TEXTAREA",
		"SELECT"
	].includes(el.tagName);
}
/** Listens for the keys while `on` (turn it off while the game's own keys are in charge, such as during play). */
function useGameKeys(root, on = true) {
	useKeyLabels(root, void 0, on);
	(0, import_react.useEffect)(() => {
		if (!on) return;
		let last = 0;
		const onKey = (e) => {
			if (e.repeat || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || typing(e.target)) return;
			if (e.key === "Enter" && e.target instanceof HTMLElement && e.target.closest("button, a")) return;
			if (!root.current) return;
			const el = buttonForKey(root.current, e.key);
			if (!el) return;
			e.preventDefault();
			const now = performance.now();
			if (now - last < 350) return;
			last = now;
			el.click();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [root, on]);
}
//#endregion
//#region src/kit/KeyBadge.tsx
/** The small key label in a button's corner ("1", "Enter"). Hidden on touch-only screens (styles.css `.kit-key`). */
function KeyBadge({ k }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "kit-key",
		"aria-hidden": "true",
		children: k
	});
}
//#endregion
//#region shared/kit/stories.ts
var STORY_ID = /^[a-z][a-z0-9-]{1,48}$/;
/** `{name}`-style blanks filled in, e.g. a clan's name. Unknown blanks are left as they are. */
function fillStory(text, blanks) {
	return text.replace(/\{(\w+)\}/g, (all, key) => blanks[key] ?? all);
}
/** Where the stories' narrator clips live (Kokoro am_michael, James's pick 21 Nov 2026), page-relative like every game's. */
var STORY_VOICE_FOLDER = "voice/stories/";
/** What the narrator says for blanks: the clips are recorded once, so a pupil's own clan name is "your clan". */
var SPOKEN_BLANKS = { clan: "your clan" };
/** The line the narrator reads for a page (its clip is named from it): the page's words only, never its title (James, 29 Nov 2026). */
function storyVoiceLine(page) {
	return fillStory(page.text, SPOKEN_BLANKS);
}
//#endregion
//#region src/kit/useStories.ts
/**
* Which stories this pupil has seen (docs/plans/stories/PLAN.md). Saved on the server (`story_seen`) so a story shown on one
* Chromebook is not shown again on another. Loaded once for every game; marking is saved at once and never blocks play.
* Signed out (the preview) it is remembered for this visit only. Nothing here counts towards points or rewards.
*/
var loaded = null;
var seen = /* @__PURE__ */ new Set();
var listeners = /* @__PURE__ */ new Set();
function load() {
	if (!loaded) loaded = (async () => {
		try {
			const { data, error } = await supabase.rpc("my_stories_seen");
			if (!error && Array.isArray(data)) {
				for (const id of data) if (typeof id === "string") seen.add(id);
			}
		} catch {}
		return seen;
	})();
	return loaded;
}
/** Marks a story seen now, then saves it. If the save fails it is seen for this visit and may show once more next time. */
function markStorySeen(id) {
	if (!STORY_ID.test(id) || seen.has(id)) return;
	seen.add(id);
	listeners.forEach((l) => l());
	Promise.resolve(supabase.rpc("mark_story_seen", { story: id })).catch(() => void 0);
}
/**
* `ready` is false until the list has loaded (so a story never flashes up for someone who has seen it).
* `shouldShow(id)` is true when loaded and not seen.
*/
function useStories() {
	const [, bump] = (0, import_react.useState)(0);
	const [ready, setReady] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let live = true;
		const tick = () => live && bump((n) => n + 1);
		listeners.add(tick);
		load().then(() => live && setReady(true));
		return () => {
			live = false;
			listeners.delete(tick);
		};
	}, []);
	return {
		ready,
		hasSeen: (0, import_react.useCallback)((id) => seen.has(id), []),
		shouldShow: (0, import_react.useCallback)((id) => ready && !seen.has(id), [ready]),
		markSeen: markStorySeen
	};
}
/**
* Shows a story by itself once: `open` turns true when the list has loaded, `when` is true and the pupil has not seen it.
* `close()` hides it (StoryBook has already marked it seen). Change `id` to queue the next story.
*/
function useStoryOnce(id, when = true) {
	const { ready, hasSeen } = useStories();
	const [closed, setClosed] = (0, import_react.useState)(null);
	return {
		open: Boolean(id && when && ready && !hasSeen(id) && closed !== id),
		close: (0, import_react.useCallback)(() => {
			if (id) {
				markStorySeen(id);
				setClosed(id);
			}
		}, [id])
	};
}
//#endregion
//#region src/kit/StoryBook.tsx
/**
* A story told in painted pages (docs/plans/stories/PLAN.md), lifted from Clan Quest's win story with Skip added.
* Full window. Skip (top right, or Escape) closes it from any page; arrow keys and Enter turn the pages. Closing it any way
* marks the story seen. 🔊 reads each page aloud (the shared "Read to me" setting) with the narrator's clips (public/voice/stories/).
* A page with no painting yet shows its drawn stand-in. Reduced motion: no slow zoom. Look: CSS variables on `.kit-story`
* (--story-bg, --story-ink, --story-gold, --story-frame, --story-font) set by the game; the defaults suit a dark game.
*/
function StoryBook({ story, onClose, blanks = {}, clips = STORY_VOICE_FOLDER, corner, endLabel = "The end", className }) {
	const pages = story.pages;
	const [at, setAt] = (0, import_react.useState)(0);
	const next = (0, import_react.useRef)(null);
	const read = useReadAloud();
	const page = pages[at];
	const last = at === pages.length - 1;
	const words = fillStory(page.text, blanks);
	const title = fillStory(page.title, blanks);
	const close = () => {
		stopSpeaking();
		markStorySeen(story.id);
		onClose();
	};
	const go = (n) => setAt(Math.max(0, Math.min(pages.length - 1, n)));
	(0, import_react.useEffect)(() => {
		next.current?.focus();
		if (read.on) speak(storyVoiceLine(page), clips);
	}, [at, read.on]);
	(0, import_react.useEffect)(() => () => stopSpeaking(), []);
	const keys = (e) => {
		if (e.key === "ArrowRight") go(at + 1);
		else if (e.key === "ArrowLeft") go(at - 1);
		else if (e.key === "Escape") close();
		else return;
		e.preventDefault();
		e.stopPropagation();
	};
	const keysRef = (0, import_react.useRef)(keys);
	keysRef.current = keys;
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
			if (e.target !== document.body) return;
			keysRef.current({
				key: e.key,
				preventDefault: () => e.preventDefault(),
				stopPropagation: () => e.stopImmediatePropagation()
			});
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, []);
	const art = page.art;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `kit-story${className ? ` ${className}` : ""}`,
		role: "dialog",
		"aria-modal": "true",
		"aria-label": story.title,
		onKeyDown: keys,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "kit-story__top",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "kit-story__name",
					children: story.title
				}),
				read.available && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "kit-story__btn kit-story__btn--quiet",
					"aria-pressed": read.on,
					onClick: () => read.setOn(!read.on),
					children: read.on ? "🔊 Reading" : "🔈 Read to me"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "kit-story__btn kit-story__btn--quiet",
					"data-key": "esc",
					onClick: close,
					children: "Skip ⏭"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "kit-story__book",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "kit-story__pic",
					children: [
						art?.wide ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: art.wide,
							srcSet: art.small && art.small !== art.wide ? `${art.small} 800w, ${art.wide} 1600w` : void 0,
							sizes: "(max-width: 1100px) 100vw, 1100px",
							alt: ""
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "kit-story__drawn",
							style: { background: `linear-gradient(${page.standIn.sky[0]}, ${page.standIn.sky[1]})` },
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: page.standIn.emoji })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "kit-story__glow",
							"aria-hidden": "true"
						}),
						corner && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "kit-story__corner",
							children: typeof corner === "function" ? corner(page) : corner
						})
					]
				}, at),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "kit-story__words",
					"aria-live": "polite",
					children: [
						pages.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "kit-story__count",
							children: [
								"Page ",
								at + 1,
								" of ",
								pages.length
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: title }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: words })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "kit-story__nav",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "kit-story__btn",
							disabled: at === 0,
							onClick: () => go(at - 1),
							children: "Back"
						}),
						pages.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "kit-story__dots",
							"aria-hidden": "true",
							children: pages.map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i === at ? "is-on" : "" }, i))
						}),
						last ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							ref: next,
							type: "button",
							className: "kit-story__btn kit-story__btn--go",
							"data-key": "enter",
							onClick: close,
							children: endLabel
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							ref: next,
							type: "button",
							className: "kit-story__btn kit-story__btn--go",
							"data-key": "enter",
							onClick: () => go(at + 1),
							children: "Next"
						})
					]
				})
			]
		})]
	});
}
//#endregion
//#region src/kit/StoryShelf.tsx
/**
* A game's 📖 Stories list (docs/plans/stories/PLAN.md): every story it has, open ones to watch (again), "?" ones still to
* come with a hint of how to open them. Opening one shows the StoryBook. The game places it (a panel, a tab, a dialog).
*/
function StoryShelf({ stories, book, empty = null }) {
	const [open, setOpen] = (0, import_react.useState)(null);
	const { hasSeen } = useStories();
	if (stories.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: empty });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "kit-shelf",
		role: "list",
		children: stories.map((s) => {
			const first = s.story.pages[0];
			const thumb = first.art?.small ?? first.art?.wide;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				role: "listitem",
				className: "kit-shelf__item",
				disabled: !s.open,
				onClick: () => setOpen(s),
				"aria-label": s.open ? `Watch ${s.story.title}` : `Still to come. ${s.hint ?? ""}`,
				children: [s.open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "kit-shelf__thumb",
					style: thumb ? { backgroundImage: `url(${thumb})` } : { background: `linear-gradient(${first.standIn.sky[0]}, ${first.standIn.sky[1]})` },
					"aria-hidden": "true",
					children: thumb ? null : first.standIn.emoji
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "kit-shelf__thumb kit-shelf__thumb--locked",
					"aria-hidden": "true",
					children: "?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "kit-shelf__label",
					children: [
						s.open ? s.story.title : "???",
						s.open && !hasSeen(s.story.id) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "kit-shelf__new",
							children: "New"
						}),
						!s.open && s.hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "kit-shelf__hint",
							children: s.hint
						})
					]
				})]
			}, s.story.id);
		})
	}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryBook, {
		...book,
		story: open.story,
		onClose: () => setOpen(null)
	})] });
}
//#endregion
export { NumberLine as _, KeyBadge as a, useKindDemo as c, WEAR_ME_LINE as d, WhatsNext as f, HearAgain as g, pointedLabel as h, useStoryOnce as i, useSeenKinds as l, PointingHand as m, StoryBook as n, useGameKeys as o, useGuidedFirstGo as p, useStories as r, DemoBar as s, StoryShelf as t, FirstTimeTip as u };

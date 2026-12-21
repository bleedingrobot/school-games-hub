import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound } from "./AchievementPop-DOZROv5k.js";
import { o as noteQuestion } from "./questionLog-BICzmRF_.js";
import { c as stepGo, r as NEW_GO } from "./juniorClasses-Dg4bTUHZ.js";
import { r as helpWithSetting } from "./help-yJkDNexp.js";
import { n as WORDS } from "./words-aBvqv1jx.js";
import { A as DAYS_PER_BASKET, C as splitDoneLine, D as toTenChoicesFor, E as stemLine, N as streamAfter, O as toTenLine, S as skipPracticeFor, T as splitRestLine, _ as pebbleRightLine, a as liveWeka, b as showRound, c as BOND_MORE, d as bondLine, f as fromTenLine, g as pebbleManyLine, h as pebbleFewLine, k as wrongKind, l as askLine, m as pebbleAskLine, s as WekaError, u as bondAskLine, v as pebbleShowLine, w as splitFirstLine, x as sisterGo, y as pebblesFor } from "./weka-DrmbI8Cz.js";
import { n as TurnPhoneCard, t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak, t as canReadAloud } from "./speech-B5eBjngU.js";
import { l as useNavigate } from "./hooks-DndnuZ8k.js";
import { c as useKindDemo, f as WhatsNext, g as HearAgain, h as pointedLabel, l as useSeenKinds, m as PointingHand, o as useGameKeys, p as useGuidedFirstGo, s as DemoBar } from "./kit-Bej5Vtz7.js";
import { t as NextPartChip } from "./NextPartChip-0HNYeQW8.js";
import { i as useLookTogether, n as NowYouTry, r as ShowWhy, t as LookTogether } from "./ShowWhy-BVCRGQs-.js";
import { t as finishBand } from "./finishBand-GQLJKZdA.js";
import { n as friendArt, r as paint, t as FRIEND_NAMES } from "./art-iAjeqqM8.js";
//#region src/games/weka/demo.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var DEMO_KINDS = ["back", "turn"];
var DEMOS = {
	back: {
		sum: "14 − 3",
		small: 3,
		from: 14,
		to: 11,
		steps: [
			{
				line: "Watch. 14 take away 3. Weka starts on 14 and hops back 3.",
				target: "start"
			},
			{
				line: "Hop back 3. Weka lands on 11.",
				target: "land"
			},
			{
				line: WORDS.nowTry,
				holdMs: 300,
				target: "land"
			}
		]
	},
	turn: {
		sum: "2 + 14",
		small: 2,
		from: 14,
		to: 16,
		steps: [
			{
				line: "Watch. 2 plus 14. Weka starts on the bigger number, 14.",
				target: "start"
			},
			{
				line: "Hop on 2. Weka lands on 16.",
				target: "land"
			},
			{
				line: WORDS.nowTry,
				holdMs: 300,
				target: "land"
			}
		]
	}
};
//#endregion
//#region src/games/weka/voiceLines.ts
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/weka/";
/** What the home screen says: who wants to cross, and "come back tomorrow" once today's stone has changed. */
function homeLine(title, doneToday) {
	return doneToday ? [title, WORDS.doneToday].join("\n") : title;
}
/** What Bella says for a right answer: with help, the number and the make-ten sentence; with none, the number. */
function rightLine(go, help) {
	if (help === "none") return WORDS.yes(go.answer);
	return go.kind === "back" ? WORDS.rightBack(go.answer, go.rest) : WORDS.rightAdd(go.answer, go.rest);
}
/**
* What Bella says when a wrong first tap has a mistake behind it (maths review R5): why that number is not it. None says
* the answer: they say the leftover hops, the split, or ask for a count.
*/
function whyLine(go, kind) {
	switch (kind) {
		case "rock": return go.kind === "back" ? WORDS.whyRockBack(go.rest) : WORDS.whyRockAdd(go.rest);
		case "double": return WORDS.whyDouble(go.small, go.toTen, go.rest);
		case "part": return WORDS.whyPart(go.big, go.toTen, go.rest);
		case "off1": return WORDS.whyOff1(go.small);
		case "add": return WORDS.whyAdd;
		case "other": return WORDS.whyOther(go.from);
		case "ten": return WORDS.whyTen;
		case "near": return WORDS.whyNear(go.from);
	}
}
/**
* A wrong number in the split (`bond` 0 is the part that gets to ten, 1 is the rest): what the number the child tapped
* makes. None says the answer.
*/
function splitWhyLine(go, bond, n) {
	if (bond === 1) return WORDS.whySplitRest(go.toTen, n, go.small);
	return go.kind === "back" ? WORDS.whySplitFirstBack(go.total, n) : WORDS.whySplitFirstAdd(go.big, n);
}
/**
* What the finish screen says, part by part: the title (the opening for how the day went, then what turned; on a golden day the
* prize, then the opening), the tricky-day chip, and "next time: starting on 8" when the child moved up a level.
*/
function finishLine(title, tricky, levelUp) {
	const said = [...title];
	if (tricky) said.push(WORDS.trickyChip);
	if (levelUp) said.push(WORDS.levelUp(levelUp));
	return said.join("\n");
}
//#endregion
//#region src/games/weka/WekaArt.tsx
var import_jsx_runtime = require_jsx_runtime();
/** Shared clay shading: a soft light from the top left. */
function ClayDefs({ id, light, base, dark }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", {
		id,
		cx: "35%",
		cy: "30%",
		r: "75%",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
				offset: "0%",
				stopColor: light
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
				offset: "55%",
				stopColor: base
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
				offset: "100%",
				stopColor: dark
			})
		]
	});
}
/** A stand-in Weka in clay: a round brown bird with streaky feathers, a strong grey beak, red eyes and long legs. */
function DrawnWeka({ pose }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 100 110",
		className: "wk-drawn",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClayDefs, {
				id: "wk-brown",
				light: "#c99a6a",
				base: "#8a5a32",
				dark: "#55361c"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClayDefs, {
				id: "wk-breast",
				light: "#d8b48a",
				base: "#a87a4e",
				dark: "#6e4a2a"
			})] }),
			pose === "hop" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M40 82 L34 92 M60 82 L66 92",
				stroke: "#c46a5a",
				strokeWidth: "5",
				strokeLinecap: "round"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M42 80 L40 104 L32 106 M58 80 L60 104 L68 106",
				stroke: "#c46a5a",
				strokeWidth: "5",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				fill: "none"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M78 58 Q96 50 94 38 Q86 52 74 52 Z",
				fill: "url(#wk-brown)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "50",
				cy: "60",
				rx: "32",
				ry: "26",
				fill: "url(#wk-brown)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "44",
				cy: "66",
				rx: "20",
				ry: "17",
				fill: "url(#wk-breast)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M58 52 Q66 58 62 66 M66 50 Q74 56 72 64 M48 70 Q50 76 46 80",
				stroke: "#3e2512",
				strokeWidth: "2",
				fill: "none",
				opacity: "0.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: pose === "cheer" ? "M62 44 Q78 24 88 26 Q80 40 70 52 Z" : "M60 50 Q80 56 82 70 Q66 66 58 60 Z",
				fill: "url(#wk-brown)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "30",
				cy: "38",
				r: "17",
				fill: "url(#wk-brown)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M16 38 L2 42 L16 45 Z",
				fill: "#8c8a86"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "26",
				cy: "33",
				r: "5",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "25",
				cy: "33.5",
				r: "3",
				fill: "#b0332a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "24.4",
				cy: "32.6",
				r: "1",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M22 40 Q30 42 38 38",
				stroke: "#d9c39a",
				strokeWidth: "2",
				fill: "none",
				opacity: "0.7"
			}),
			pose === "land" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "36",
				cy: "44",
				r: "3.2",
				fill: "#f59ab0",
				opacity: "0.6"
			})
		]
	});
}
var FRIEND_EMOJI = {
	weka: "🐦",
	kiwi: "🥝",
	takahe: "🦃",
	kakapo: "🦜",
	pukeko: "🐦",
	kea: "🦜"
};
/** Whoever is crossing the stream: Weka, or a later friend. */
function Friend({ friend, pose, className = "" }) {
	const src = friendArt(friend, pose);
	const cls = `wk-friend wk-friend--${pose} ${className}`;
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: cls,
		src,
		alt: ""
	});
	if (friend === "weka") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cls,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawnWeka, { pose })
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `${cls} wk-friend--emoji`,
		"aria-hidden": "true",
		title: FRIEND_NAMES[friend],
		children: FRIEND_EMOJI[friend]
	});
}
/**
* One stepping stone in the stream, flat grey clay, with its number when shown. Stone 10 is the big flat rock. `mark`
* colours the hops: 'to' the hops to the big rock, 'on' the hops after it.
*/
function StepStone({ n, big, shade, number, mark }) {
	const src = paint(big ? "things/big-rock" : "things/stone");
	const [light, base, dark] = big ? [
		"#f2e6c8",
		"#c9b48a",
		"#8a7650"
	] : shade === "light" ? [
		"#eef0f0",
		"#b9bec2",
		"#848b92"
	] : [
		"#c9ced3",
		"#8d959d",
		"#5e666e"
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `wk-step${big ? " wk-step--big" : ""}${mark ? ` wk-step--${mark}` : ""}`,
		children: [src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			className: "wk-step__art",
			src,
			alt: ""
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 100 60",
			className: "wk-step__art",
			"aria-hidden": "true",
			preserveAspectRatio: "none",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClayDefs, {
				id: `wk-st-${n}`,
				light,
				base,
				dark
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M6 34 Q4 10 48 8 Q94 6 95 32 Q96 54 50 54 Q8 56 6 34 Z",
				fill: `url(#wk-st-${n})`
			})]
		}), number && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "wk-step__num",
			children: n
		})]
	});
}
var STONE = {
	grey: [
		"#d9d6cf",
		"#a8a39a",
		"#7c776e"
	],
	bronze: [
		"#f0b98a",
		"#c97a3a",
		"#8a4a1a"
	],
	silver: [
		"#ffffff",
		"#c9d3de",
		"#8b96a3"
	],
	gold: [
		"#fff6b0",
		"#f5c518",
		"#b98a00"
	]
};
/** A magic stone on the far bank (or, with a value, an answer stone with its number on a light disc). */
function Stone({ metal, value, glow }) {
	const src = paint(`stones/${metal}`);
	const [light, base, dark] = STONE[metal];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `wk-stone wk-stone--${metal}${glow ? " wk-stone--glow" : ""}`,
		children: [src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			className: "wk-stone__art",
			src,
			alt: ""
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 100 70",
			className: "wk-stone__art",
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClayDefs, {
				id: `wk-pb-${metal}`,
				light,
				base,
				dark
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M8 40 Q6 12 46 8 Q92 6 94 36 Q96 64 52 64 Q10 66 8 40 Z",
				fill: `url(#wk-pb-${metal})`
			})]
		}), value != null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "wk-stone__num",
			children: value
		})]
	});
}
/** A hop: a little clay footprint dot, warm for the hops to the big rock, cool for the hops after it. */
function Hop({ part }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `wk-hop wk-hop--${part}`,
		"aria-hidden": "true"
	});
}
/** The Golden Picnic Basket (or, alone on the shelf, a small one). */
function Basket() {
	const src = paint("things/golden-basket");
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "wk-basket__art",
		src,
		alt: ""
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 80 70",
		className: "wk-basket__art",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClayDefs, {
				id: "wk-gold",
				light: "#fff6b0",
				base: "#f5c518",
				dark: "#b98a00"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M18 30 Q40 -4 62 30",
				stroke: "url(#wk-gold)",
				strokeWidth: "6",
				fill: "none"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M8 30 L72 30 L64 64 L16 64 Z",
				fill: "url(#wk-gold)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M12 42 L68 42 M14 53 L66 53 M28 30 L30 64 M40 30 L40 64 M52 30 L50 64",
				stroke: "#b98a00",
				strokeWidth: "2",
				opacity: "0.7"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M10 30 Q24 22 40 30 Q56 22 70 30",
				fill: "#e8554e"
			})
		]
	});
}
//#endregion
//#region src/games/weka/Stream.tsx
var BACK = {
	bronze: "back/morning",
	silver: "back/silver",
	gold: "back/evening"
};
/** Where the scene's painted background is, if it has been painted, as a CSS value. */
var backFor = (scenery) => {
	const src = paint(BACK[scenery]);
	return src ? { "--wk-back": `url("${src}")` } : {};
};
function Stream({ scenery, stones, friend, pose }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `wk-stream wk-stream--${scenery}`,
		style: backFor(scenery),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "wk-stream__water",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "wk-stream__bank",
				children: stones.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "wk-stream__spot",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stone, {
						metal: s.metal,
						glow: s.glow
					})
				}, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "wk-stream__friend",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
					friend,
					pose
				})
			})
		]
	});
}
//#endregion
//#region src/games/weka/Pebbles.tsx
/**
* The same question again with pebbles (James, 6 Nov 2026; a real choice since maths review R9): after a right answer
* on a full or split-first go, two ten-frames show it. The bigger number sits as gold pebbles in the first ten-frame
* and the smaller as silver in the second. The child drags as many silver pebbles across as they think make ten (8 + 5:
* 2 move, 3 stay). Nothing stops at ten by itself, but when exactly the right number is across and the child has not
* touched a pebble for a moment, it finishes by itself ("10 is full. 2 gone, 3 left."): the count was the thinking, so
* no Check tap is needed (S36). Check is for the other cases. Too few or too many:
* Bella says how many spaces or how many to put back (a tap on a pebble in the first frame puts it back). A wrong first
* check tells the game this go was not right first time (help only; the saved maths record is not changed), and after
* two wrong checks the right number moves across to show it. A tap on a silver pebble moves it too, so it works
* without dragging and from the keyboard.
*/
/** After this long without a move, a hand shows which pebble to drag. */
var HINT_MS = 7e3;
/** Exactly the right number across and no pebble touched for this long: the step finishes by itself. */
var AUTO_FINISH_MS = 1200;
/** A press that moves less than this is a tap. */
var TAP_PX = 8;
function Pebbles({ go, guided = false, sound, last, say, onFirstWrong, onNext }) {
	/** Which silver pebbles (by their place in the second ten-frame) have moved across, in order. */
	const [arrived, setArrived] = (0, import_react.useState)([]);
	const left = Array.from({ length: go.small }, (_, i) => i).filter((i) => !arrived.includes(i));
	/** Checks that were wrong, the words after the last Check, and whether the step is finished. */
	const [wrongs, setWrongs] = (0, import_react.useState)(0);
	const [result, setResult] = (0, import_react.useState)("");
	const [done, setDone] = (0, import_react.useState)(false);
	const [drag, setDrag] = (0, import_react.useState)(null);
	const [hint, setHint] = (0, import_react.useState)(false);
	const [over, setOver] = (0, import_react.useState)(false);
	const firstFrame = (0, import_react.useRef)(null);
	const moved = arrived.length;
	(0, import_react.useEffect)(() => {
		say(pebbleAskLine(go));
	}, []);
	(0, import_react.useEffect)(() => {
		setHint(guided && !done && moved < go.toTen);
		if (done || moved >= go.toTen) return;
		const t = window.setTimeout(() => setHint(true), HINT_MS);
		return () => window.clearTimeout(t);
	}, [
		moved,
		done,
		wrongs
	]);
	(0, import_react.useEffect)(() => {
		if (done || drag || moved !== go.toTen) return;
		const t = window.setTimeout(() => finish(pebbleRightLine(go)), AUTO_FINISH_MS);
		return () => window.clearTimeout(t);
	}, [
		moved,
		done,
		drag
	]);
	function moveAcross(index) {
		if (done || !left.includes(index)) return;
		setArrived((a) => [...a, index]);
		setResult("");
		if (sound) playSound("tap");
	}
	function putBack(index) {
		if (done || !arrived.includes(index)) return;
		setArrived((a) => a.filter((i) => i !== index));
		setResult("");
		if (sound) playSound("tap");
	}
	function finish(line) {
		setResult(line);
		setDone(true);
		if (sound) playSound("badge");
		say(line);
	}
	/** Check: right finishes; too few or too many say so; the second wrong check moves the right number across. */
	function check() {
		if (done || moved === 0) return;
		if (moved === go.toTen) return finish(pebbleRightLine(go));
		const w = wrongs + 1;
		setWrongs(w);
		if (w === 1) onFirstWrong?.();
		if (w >= 2) {
			setArrived(Array.from({ length: go.toTen }, (_, i) => i));
			return finish(pebbleShowLine(go));
		}
		const line = moved < go.toTen ? pebbleFewLine(go.toTen - moved) : pebbleManyLine(moved - go.toTen);
		setResult(line);
		if (sound) playSound("tap");
		say(line);
	}
	const inFirst = (x, y) => {
		const r = firstFrame.current?.getBoundingClientRect();
		return !!r && x >= r.left - 20 && x <= r.right + 20 && y >= r.top - 20 && y <= r.bottom + 20;
	};
	function down(index, e) {
		if (done) return;
		try {
			e.currentTarget.setPointerCapture?.(e.pointerId);
		} catch {}
		setDrag({
			index,
			x: e.clientX,
			y: e.clientY,
			startX: e.clientX,
			startY: e.clientY,
			moved: false
		});
	}
	function move(e) {
		if (!drag) return;
		const far = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > TAP_PX;
		setDrag({
			...drag,
			x: e.clientX,
			y: e.clientY,
			moved: drag.moved || far
		});
		setOver(inFirst(e.clientX, e.clientY));
	}
	function up(e) {
		if (!drag) return;
		if (!drag.moved || inFirst(e.clientX, e.clientY)) moveAcross(drag.index);
		setDrag(null);
		setOver(false);
	}
	const frameSrc = paint("frames/ten-frame");
	const hintAt = hint && !drag ? left[0] : null;
	const sum = go.kind === "turn" ? `${go.small} + ${go.big}` : `${go.big} + ${go.small}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "wk-pebbles",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "wk-pebbles__same",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "wk-pebbles__tag",
						children: WORDS.sameQuestion
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "wk-pebbles__sum",
						children: sum
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "wk-pebbles__frames",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Frame, {
					label: done ? WORDS.tenFull : WORDS.pebblesIn(go.big + moved),
					src: frameSrc,
					refEl: firstFrame,
					glow: over,
					full: done,
					extra: arrived.slice(Math.max(0, 10 - go.big)).map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "wk-pebble wk-pebble--back",
						onClick: () => putBack(i),
						disabled: done,
						"aria-label": WORDS.putBackPebble,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stone, { metal: "silver" })
					}, i)),
					children: Array.from({ length: 10 }, (_, i) => {
						const mine = i - go.big;
						const index = mine >= 0 ? arrived[mine] : void 0;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "wk-frame__cell",
							children: i < go.big ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "wk-pebble",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stone, { metal: "gold" })
							}) : index !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "wk-pebble wk-pebble--arrived wk-pebble--back",
								onClick: () => putBack(index),
								disabled: done,
								"aria-label": WORDS.putBackPebble,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stone, { metal: "silver" })
							}) : null
						}, i);
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Frame, {
					label: WORDS.pebblesIn(left.length),
					src: frameSrc,
					children: Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "wk-frame__cell",
						children: left.includes(i) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: `wk-pebble wk-pebble--move${drag?.index === i ? " wk-pebble--held" : ""}${hintAt === i ? " wk-pebble--hint" : ""}`,
							style: drag?.index === i && drag.moved ? { translate: `${drag.x - drag.startX}px ${drag.y - drag.startY}px` } : void 0,
							onPointerDown: (e) => down(i, e),
							onPointerMove: move,
							onPointerUp: up,
							onDragStart: (e) => e.preventDefault(),
							onPointerCancel: () => {
								setDrag(null);
								setOver(false);
							},
							onClick: (e) => {
								if (e.detail === 0) moveAcross(i);
							},
							disabled: done,
							"aria-label": `${WORDS.movePebble}${hintAt === i ? `, ${WORDS.guideHere}` : ""}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stone, { metal: "silver" }), hintAt === i && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, {
								prefix: "wk",
								className: "wk-pebbles__hand"
							})]
						})
					}, i))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "wk-pebbles__end",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: `wk-pebbles__said${result ? "" : " wk-pebbles__said--empty"}`,
					"aria-live": "polite",
					children: done ? `${go.big} + ${go.toTen} = 10, 10 + ${go.rest} = ${go.total}` : result || "."
				}), done ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "wk-button wk-next",
					"data-key": "enter",
					onClick: onNext,
					children: [
						last ? WORDS.finish : WORDS.next,
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "➜"
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "wk-button wk-next",
					onClick: check,
					disabled: moved === 0,
					children: WORDS.check
				})]
			})
		]
	});
}
/** One ten-frame: the painted tray when there is one (a clay board drawn in code until then), two rows of five. */
function Frame({ label, src, children, refEl, glow, full, extra }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "wk-frame-wrap",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: refEl,
				className: `wk-frame${src ? " wk-frame--painted" : ""}${glow ? " wk-frame--over" : ""}${full ? " wk-frame--full" : ""}`,
				style: src ? { backgroundImage: `url(${src})` } : void 0,
				role: "group",
				"aria-label": label,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "wk-frame__grid",
					children
				})
			}),
			extra !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "wk-frame__extra",
				children: extra
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "wk-frame__label",
				"aria-hidden": "true",
				children: label
			})
		]
	});
}
//#endregion
//#region src/games/weka/DemoScene.tsx
/** The made-up go of a "Show me first" demo (demo.ts): the same stones and hops as a real go, nothing to tap. */
var STONES$1 = Array.from({ length: 20 }, (_, i) => i + 1);
/** The stones passed between two numbers, not counting the first. */
var passed = (from, to) => {
	const out = [];
	for (let n = from; n !== to;) {
		n += to > from ? 1 : -1;
		out.push(n);
	}
	return out;
};
/** `step` 0: Weka waits on the first stone; later steps: Weka has hopped, and the stones it passed are lit. */
function DemoScene({ kind, step, friend }) {
	const demo = DEMOS[kind];
	const landed = demo.steps[step]?.target === "land";
	const pos = landed ? demo.to : demo.from;
	const lit = new Set(landed ? passed(demo.from, demo.to) : []);
	const sign = kind === "back" ? "−" : "+";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "wk-ask",
			"aria-live": "polite",
			children: demo.sum
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "wk-stem wk-stem--empty",
			"aria-hidden": "true",
			children: "."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "wk-hops",
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "wk-hops__label",
				children: [sign, demo.small]
			}), Array.from({ length: demo.small }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hop, { part: "to" }) }, i))]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `wk-scene wk-scene--full${kind === "back" ? " wk-scene--back" : ""}`,
			"aria-hidden": "true",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "wk-path",
				children: STONES$1.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					"data-n": n,
					className: `wk-path__spot${n < 5 ? " wk-path__spot--narrow" : ""}${n === 10 ? " wk-path__spot--big" : ""}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StepStone, {
						n,
						big: n === 10,
						shade: (n - 1) % 10 < 5 ? "light" : "dark",
						number: true,
						mark: lit.has(n) ? "to" : null
					}), n === pos && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "wk-scene__friend",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
							friend,
							pose: landed ? "land" : "wait"
						})
					})]
				}, n))
			})
		})
	] });
}
//#endregion
//#region src/games/weka/Goes.tsx
/**
* Today's challenge at Weka's Stepping Stones: ten goes across the stream (docs/WEKA-PLAN.md).
*
*  - Adding: "8 + 5". Weka is on stone 8 and hops 5 more. Where does Weka land? (8 and 2 make 10, then 3 more: 13.)
*  - Smaller first (silver and gold days): "5 + 8". Start on the bigger number.
*  - Hopping back (gold days): "13 − 5". Weka is on 13 and hops back 5 (3 back to the big rock, then 2 more: 8).
*
* The support, all in this screen (plan section 4):
*  - each go's help comes with it from the server, from the child's record of that fact: 'full' (every stone numbered,
*    the hops split into two colours, and two steps: first "how many hops to the big rock?", then "where will Weka
*    land?"), 'faint' (every fifth stone numbered and the big rock, one tap) or 'none' (the sum only); the teacher can
*    keep it always on or off;
*  - stones come in fives, light and dark, with the big rock at 10, so the structure of ten shows on the number line;
*  - hints build after wrong taps: a wobble, then the picture comes back and Bella says the make-ten sentence ("8 and 2
*    make 10. Then 3 more.") or counts the hops to the big rock with the child, then the hand points;
*  - after three goes in a row with a wrong first tap, full help comes back for the rest of the round;
*  - "Hear it again" reads the question again;
*  - 'split' goes (later in the game, James 6 Nov 2026): before answering, the child splits the number they add in a
*    part-whole bond, first the part that gets to ten, then the rest, with Bella's prompts, counting help and the hand;
*  - after a right answer on a full or split go (adding, not hopping back), the same question again with pebbles in
*    two ten-frames: drag silver pebbles across to fill the first ten (Pebbles.tsx, James 6 Nov 2026);
*  - after every right answer (unless the child split first) the child fills in the split they used as a part-whole
*    bond (the smaller number on top, the hops to the big rock and the hops after it below), and Bella says it in full
*    (James, 5 Nov 2026).
*  - mistakes that teach (maths review R5): a wrong tap with a mistake behind it greys that number out and shows why (Weka on
*    the rock, the split, the pebbles, the hops counted) with Bella's line; the second wrong tap is "Let's look together"
*    (Weka hops the whole make-ten sentence while the pebbles fill the first ten-frame), then a sister question
*    ("Now you try one like it": the neighbour fact on the same start number, asked the same way at the same help, local
*    only and never sent; a right tap sends the first go's right pick instead, a wrong one shows why once and brings the
*    first go back with its answer pointed at). Each question (hops to ten, where Weka lands) has its own two taps.
* None of this changes what counts: only the final picks are sent, and the server replays them and records the first
* pick of each fact. The first step is help only and is never sent.
*/
var RIGHT_MS = 1800;
var WOBBLE_MS = 500;
var HOP_MS = 260;
var COUNT_MS = 700;
var GUIDE_MS = 2600;
/**
* The stones shown: 1 to 20. Every go starts, lands and passes within 5 to 20, so a wide screen shows 5 to 20 in one
* line; a narrow one shows two rows of ten (1 to 10 ending at the big rock, then 11 to 20), like a twenty-frame.
*/
var STONES = Array.from({ length: 20 }, (_, i) => i + 1);
/** The teacher's setting on top of the go's own help. */
var helpFor = (go, setting) => helpWithSetting(go, setting, {
	always: "full",
	off: "none"
});
/** The stones between two numbers, not counting the first: 8 → 10 is [9, 10]; 13 → 10 is [12, 11, 10]. */
var between = (from, to) => {
	const out = [];
	for (let n = from; n !== to;) {
		n += to > from ? 1 : -1;
		out.push(n);
	}
	return out;
};
function Goes({ round, setting, scenery, friend, guide = false, seen, onSeen, sound, say, onDone }) {
	const goes = (0, import_react.useMemo)(() => showRound(round), [round]);
	const [taps, setTaps] = (0, import_react.useState)([]);
	const [at, setAt] = (0, import_react.useState)(0);
	const [phase, setPhase] = (0, import_react.useState)("ask");
	const [step, setStep] = (0, import_react.useState)("answer");
	const [wobble, setWobble] = (0, import_react.useState)(null);
	/** Wrong taps on this step: 1 wobble, 2 the picture and Bella's sentence, 3 the hand. */
	const [wrongs, setWrongs] = (0, import_react.useState)(0);
	const [firstWrong, setFirstWrong] = (0, import_react.useState)(false);
	/** Mistakes that teach: the wrong numbers greyed out, the mistake being shown, and the question's place in the two-tap flow. */
	const [gone, setGone] = (0, import_react.useState)([]);
	const [why, setWhy] = (0, import_react.useState)(null);
	const [redo, setRedo] = (0, import_react.useState)(false);
	/** The sister go of "Now you try one like it": local only, never sent or saved, and nothing on it is marked. */
	const [sister, setSister] = (0, import_react.useState)(null);
	const flow = (0, import_react.useRef)(NEW_GO);
	const { look, start: startLook, skip: skipLook } = useLookTogether(say);
	/** Weka has hopped to the big rock (the first step, or a split) on this go. */
	const [rockDone, setRockDone] = (0, import_react.useState)(false);
	/** Stones lit as the hops after the big rock. */
	const [restLit, setRestLit] = (0, import_react.useState)([]);
	/** Goes in a row with a wrong first tap, and whether full help has come back for the round. */
	const [streak, setStreak] = (0, import_react.useState)(0);
	const [boost, setBoost] = (0, import_react.useState)(false);
	/** Where Weka stands, and the stones lit by counting together. */
	const [pos, setPos] = (0, import_react.useState)(0);
	const [lit, setLit] = (0, import_react.useState)([]);
	const [pose, setPose] = (0, import_react.useState)("wait");
	/** The split after a right answer: how many parts are filled in (0, 1, 2), and wrong taps on the current part. */
	const [bond, setBond] = (0, import_react.useState)(0);
	const [bondWrongs, setBondWrongs] = (0, import_react.useState)(0);
	/** What Bella last said about a wrong number in the split ("Hear it again" says it), and the wrong numbers greyed out. */
	const [splitSaid, setSplitSaid] = (0, import_react.useState)("");
	const [splitGone, setSplitGone] = (0, import_react.useState)([]);
	const since = (0, import_react.useRef)(Date.now());
	/** When this go appeared, for the note the teacher's Students tab counts. */
	const goShown = (0, import_react.useRef)(Date.now());
	/** Goes up with each clock start (and when a go ends), so the end of an older line can't restart a newer clock. */
	const asking = (0, import_react.useRef)(0);
	/** Set by the first tap after a clock start, so the end of its read-aloud no longer restarts the clock. */
	const tappedYet = (0, import_react.useRef)(false);
	/** Starts the answer clock now (a tap during the voice is still timed) and again once `line` has been heard. */
	function askAloud(line) {
		const mine = ++asking.current;
		tappedYet.current = false;
		since.current = Date.now();
		say(line, () => {
			if (asking.current === mine && !tappedYet.current) since.current = Date.now();
		});
	}
	const timers = (0, import_react.useRef)([]);
	const hopTimers = (0, import_react.useRef)([]);
	const heading = (0, import_react.useRef)(null);
	const pathRef = (0, import_react.useRef)(null);
	const later = (ms, f) => timers.current.push(window.setTimeout(f, ms));
	const clearTimers = () => {
		guideHand.stop();
		timers.current.forEach((t) => window.clearTimeout(t));
		timers.current = [];
		hopTimers.current.forEach((t) => window.clearTimeout(t));
		hopTimers.current = [];
	};
	(0, import_react.useEffect)(() => clearTimers, []);
	const base = goes[Math.min(at, goes.length - 1)];
	const go = sister ?? base;
	const kinds = useSeenKinds(seen, onSeen);
	const demoKind = DEMO_KINDS.includes(go.kind) && !kinds.has(go.kind) && phase === "ask" ? go.kind : null;
	const demo = useKindDemo({
		kind: demoKind,
		seen: kinds,
		mark: kinds.mark,
		steps: demoKind ? DEMOS[demoKind].steps : [],
		say
	});
	const demoWas = (0, import_react.useRef)(false);
	const guided = guide && at === 0 && !sister;
	/** The hand on the very first go: it starts pointing after GUIDE_MS and stops when the child moves on. */
	const guideHand = useGuidedFirstGo(guided, GUIDE_MS);
	const start = boost || guided ? "full" : helpFor(go.h, setting);
	const twoStep = start === "full";
	const splitFirst = start === "split";
	/** What the picture shows: a split go has every stone numbered, so the child can count to the big rock while splitting; a mistake being shown or looked at brings the whole picture. */
	const shown = why !== null || look !== null || start === "split" ? "full" : start;
	/** Weka hops stone by stone to `to`. */
	function hopTo(from, to, then) {
		const path = between(from, to);
		hopTimers.current.forEach((t) => window.clearTimeout(t));
		hopTimers.current = [];
		const hop = (ms, f) => hopTimers.current.push(window.setTimeout(f, ms));
		setPos(from);
		setPose("hop");
		path.forEach((n, i) => hop(i * HOP_MS, () => setPos(n)));
		hop(path.length * HOP_MS + 60, () => {
			setPose("land");
			then?.();
		});
	}
	(0, import_react.useEffect)(() => {
		if (at === 0) heading.current?.focus();
		const s = twoStep ? "toTen" : splitFirst ? "split" : "answer";
		setStep(s);
		setBond(0);
		setBondWrongs(0);
		clearSplitWhy();
		setPos(go.from);
		setPose("wait");
		setLit([]);
		setRestLit([]);
		setRockDone(false);
		setGone([]);
		setWhy(null);
		setRedo(false);
		flow.current = NEW_GO;
		guideHand.stop();
		if (!(DEMO_KINDS.includes(go.kind) && !kinds.has(go.kind))) askAloud(s === "toTen" ? toTenLine(go, guided) : s === "split" ? splitFirstLine(go) : askLine(go, guided));
		guideHand.start();
		return () => {
			asking.current++;
		};
	}, [at, goes]);
	(0, import_react.useEffect)(() => {
		if (demo.playing) {
			demoWas.current = true;
			return;
		}
		if (!demoWas.current) return;
		demoWas.current = false;
		askAloud(step === "toTen" ? toTenLine(go, guided) : step === "split" ? splitFirstLine(go) : askLine(go, guided));
	}, [demo.playing]);
	(0, import_react.useEffect)(() => {
		if (!look) return;
		const path = [...between(go.from, 10), ...between(10, go.answer)];
		setPose(look.filled ? "hop" : "wait");
		setPos(look.filled ? path[Math.min(look.filled, path.length) - 1] : go.from);
	}, [look?.filled]);
	/** Bella counts the hops to the big rock with the child, lighting each stone. */
	function countTogether() {
		const path = between(go.from, 10);
		setLit([]);
		say(WORDS.countWithMe);
		path.forEach((n, i) => later(1500 + i * COUNT_MS, () => {
			setLit((l) => [...l, n]);
			say(WORDS.yes(i + 1));
		}));
	}
	/** Where a go starts: hops to the big rock first, the split first, or straight to the answer. */
	const firstStep = () => twoStep ? "toTen" : splitFirst ? "split" : "answer";
	const lineFor = (g, s) => s === "toTen" ? toTenLine(g) : s === "split" ? splitFirstLine(g) : askLine(g);
	/** "Now you try one like it": a sister go from its first step, in the same help. Nothing on it is marked, nothing is sent. */
	function startSister(sis) {
		const s = firstStep();
		setSister(sis);
		setRedo(false);
		setStep(s);
		setBond(0);
		setBondWrongs(0);
		clearSplitWhy();
		setPos(sis.from);
		setPose("wait");
		setLit([]);
		setRestLit([]);
		setRockDone(false);
		setGone([]);
		setWhy(null);
		setWrongs(0);
		guideHand.stop();
		say(WORDS.nowTry, () => askAloud(lineFor(sis, s)));
	}
	/** A wrong tap on the sister: its why line once, then the original go comes back with its right answer pointed at, so nobody is stuck. Nothing is saved. */
	function sisterWrong(n) {
		const sis = sister;
		const kind = step === "toTen" ? wrongKind(sis.toTenWrongs, n) : wrongKind(sis.wrongs, n);
		clearTimers();
		setWobble(n);
		if (sound) playSound("tap");
		later(WOBBLE_MS, () => setWobble(null));
		const back = step === "toTen" ? "toTen" : "answer";
		const onRock = back === "answer" && (twoStep || splitFirst);
		setSister(null);
		setRedo(true);
		setStep(back);
		setBond(2);
		setBondWrongs(0);
		clearSplitWhy();
		setRockDone(onRock);
		setPos(onRock ? 10 : base.from);
		setPose("wait");
		setLit([]);
		setRestLit([]);
		setGone([]);
		setWrongs(3);
		flow.current = {
			phase: "redo",
			wrong: 2
		};
		if (kind) {
			setWhy({
				kind,
				tap: wrongs + 1,
				go: sis
			});
			say(whyLine(sis, kind), () => askAloud(back === "toTen" ? toTenLine(base) : onRock ? fromTenLine(base) : askLine(base)));
		} else {
			setWhy(null);
			say(WORDS.tryAgain, () => askAloud(back === "toTen" ? toTenLine(base) : onRock ? fromTenLine(base) : askLine(base)));
		}
	}
	/** The second wrong tap of a question: Weka hops the whole make-ten sentence while the pebbles fill the first ten-frame, then a sister question (or, if none, the same question again). */
	function lookTogether() {
		setWhy(null);
		setGone([]);
		setLit([]);
		setRestLit([]);
		setPos(go.from);
		setPose("wait");
		const wasStep = step;
		const onRock = rockDone;
		const sis = sisterGo(round, at, go, { hops: wasStep === "toTen" });
		startLook({
			anchor: 0,
			steps: go.small,
			openingLine: WORDS.lookTogether,
			fillLine: stemLine(go),
			onEnd: () => {
				flow.current = stepGo(flow.current, "lookDone");
				if (sis) return startSister(sis);
				setRedo(true);
				setPos(onRock ? 10 : go.from);
				setPose("wait");
				const again = wasStep === "toTen" ? toTenLine(go) : onRock ? fromTenLine(go) : askLine(go);
				say(WORDS.nowTry, () => askAloud(again));
			}
		});
	}
	/** The picture of a mistake on the stones (the bond and the pebbles are drawn in the panel). */
	function showOnStones(kind, n) {
		setLit([]);
		setRestLit([]);
		setPos(go.from);
		setPose("wait");
		if (kind === "rock") {
			hopTo(go.from, 10);
			setRestLit(between(10, go.answer));
		} else if (kind === "off1") hopTo(go.from, n);
		else if (kind === "other") setLit(between(go.from, 10));
		else if (kind === "ten") setLit([10]);
		else if (kind === "near" || kind === "add") {
			setLit(between(go.from, 10));
			hopTo(go.from, 10);
		}
	}
	function wrong(n) {
		if (sister) return sisterWrong(n);
		const w = wrongs + 1;
		setWrongs(w);
		if (!firstWrong) {
			setFirstWrong(true);
			const s = streak + 1;
			setStreak(s);
			if (s >= 3) setBoost(true);
		}
		setWobble(n);
		if (sound) playSound("tap");
		later(WOBBLE_MS, () => setWobble(null));
		flow.current = stepGo(flow.current, "wrong");
		if (flow.current.phase === "look") return lookTogether();
		const kind = step === "toTen" ? wrongKind(go.toTenWrongs, n) : wrongKind(go.wrongs, n);
		if (!kind) return say(WORDS.tryAgain);
		setGone((g) => [...g, n]);
		setWhy({
			kind,
			tap: w
		});
		showOnStones(kind, n);
		say(whyLine(go, kind));
	}
	function pick(n) {
		if (phase !== "ask" || look || demo.playing || gone.includes(n)) return;
		tappedYet.current = true;
		if (step === "toTen") {
			if (n !== go.toTen) return wrong(n);
			clearTimers();
			setWrongs(0);
			setLit([]);
			setRestLit([]);
			setGone([]);
			setWhy(null);
			setRedo(false);
			flow.current = NEW_GO;
			if (sound) playSound("tap");
			hopTo(go.from, 10, () => {
				setRockDone(true);
				setStep("answer");
				askAloud(fromTenLine(go));
				guideHand.start();
			});
			return;
		}
		if (sister && n !== go.answer) return sisterWrong(n);
		const now = Date.now();
		const next = [...taps, {
			pick: sister ? base.answer : n,
			ms: now - since.current
		}];
		since.current = now;
		setTaps(next);
		if (n !== go.answer) return wrong(n);
		if (!firstWrong) setStreak(0);
		clearTimers();
		setWhy(null);
		noteQuestion({
			spot: "Stepping stones",
			skipped: false,
			ms: Date.now() - goShown.current
		});
		kinds.mark([go.kind]);
		setPhase("right");
		say(rightLine(go, shown));
		if (sound) playSound("badge");
		const hopOn = () => hopTo(10, go.answer, () => setPose("cheer"));
		if (rockDone) {
			setPos(10);
			hopOn();
		} else hopTo(go.from, 10, hopOn);
		later(RIGHT_MS + Math.abs(go.from - go.answer) * HOP_MS, () => {
			if (sister || skipPracticeFor(!firstWrong, guided, at)) nextGo(next);
			else if (pebblesFor(start) && go.kind !== "back") setPhase("pebbles");
			else afterPebbles();
		});
	}
	/** A wrong first Check on the pebbles: this go was not right first time, so help comes back sooner (the saved record is not changed). */
	function pebblesFirstWrong() {
		if (firstWrong) return;
		setFirstWrong(true);
		const s = streak + 1;
		setStreak(s);
		if (s >= 3) setBoost(true);
	}
	/** After the pebbles (or straight after a right answer): the split bond, unless the child split first. */
	function afterPebbles() {
		if (splitFirst) return nextGo();
		setPhase("bond");
		setBond(0);
		setBondWrongs(0);
		clearSplitWhy();
		say(bondAskLine(go));
	}
	/** A wrong number in the split: grey it out and say what it makes (never the answer). */
	function saySplitWhy(n) {
		const line = splitWhyLine(go, bond === 0 ? 0 : 1, n);
		setSplitGone((g) => [...g, n]);
		setSplitSaid(line);
		say(line);
	}
	const clearSplitWhy = () => {
		setSplitGone([]);
		setSplitSaid("");
	};
	/** Split-first goes: the part of the number that gets to ten, then the rest, then Weka hops to the big rock. Help only. */
	function pickSplit(n) {
		if (phase !== "ask" || demo.playing || step !== "split" || bond >= 2 || splitGone.includes(n)) return;
		tappedYet.current = true;
		if (n !== (bond === 0 ? go.toTen : go.rest)) {
			const w = bondWrongs + 1;
			setBondWrongs(w);
			if (!firstWrong) {
				setFirstWrong(true);
				const s = streak + 1;
				setStreak(s);
				if (s >= 3) setBoost(true);
			}
			setWobble(n);
			if (sound) playSound("tap");
			later(WOBBLE_MS, () => setWobble(null));
			if (w === 2) {
				if (bond === 0) countTogether();
				else say(stemLine(go));
			} else saySplitWhy(n);
			return;
		}
		if (sound) playSound("tap");
		setBondWrongs(0);
		clearSplitWhy();
		if (bond === 0) {
			setBond(1);
			setLit(between(go.from, 10));
			say(splitRestLine(go));
			return;
		}
		setBond(2);
		clearTimers();
		setLit([]);
		hopTo(go.from, 10, () => {
			setRockDone(true);
			setStep("answer");
			askAloud(splitDoneLine(go));
		});
	}
	/** Filling in the split: first the hops to the big rock, then the hops after it. Help only: never sent. */
	function pickBond(n) {
		if (phase !== "bond" || bond >= 2 || splitGone.includes(n)) return;
		if (n !== (bond === 0 ? go.toTen : go.rest)) {
			setBondWrongs((w) => w + 1);
			setWobble(n);
			if (sound) playSound("tap");
			later(WOBBLE_MS, () => setWobble(null));
			saySplitWhy(n);
			return;
		}
		if (sound) playSound("tap");
		setBondWrongs(0);
		clearSplitWhy();
		setBond(bond + 1);
		say(bond === 0 ? BOND_MORE : bondLine(go, true));
	}
	function nextGo(all = taps) {
		clearTimers();
		setSister(null);
		if (at + 1 >= goes.length) {
			setPhase("done");
			later(600, () => onDone(all));
		} else {
			setAt(at + 1);
			goShown.current = Date.now();
			setPhase("ask");
			setWrongs(0);
			setFirstWrong(false);
		}
	}
	const choices = step === "toTen" ? go.toTenChoices : go.choices;
	const target = step === "toTen" ? go.toTen : go.answer;
	const pointAt = phase === "ask" && !look && (guideHand.pointing || wrongs >= 3) ? target : null;
	const lastGo = at + 1 >= goes.length;
	const made = at + (phase === "ask" ? 0 : 1);
	const style = { ...backFor(scenery) };
	const sign = go.kind === "back" ? "−" : "+";
	const onBigRock = rockDone && step === "answer";
	const ask = step === "toTen" ? `${go.parts.join(" ").replace(" = ?", "")}: how many hops to 10?` : step === "split" ? `${go.parts.join(" ").replace(" = ?", "")}: ${WORDS.splitFirstLabel(go.small).toLowerCase()}` : go.parts.join(" ");
	const stem = phase !== "bond" && phase !== "pebbles" && (onBigRock || look !== null || phase !== "ask") && shown !== "none" ? go.kind === "back" ? `${go.total} − ${go.toTen} = 10, then − ${go.rest}` : `${go.big} + ${go.toTen} = 10, then + ${go.rest}` : "";
	/** The stones on the way to the big rock, shown once Weka has hopped there or a hint lights them. */
	const showAll = phase !== "ask" || look !== null;
	const toStones = new Set(onBigRock || showAll ? between(go.from, 10) : lit);
	const onStones = new Set(showAll ? between(10, go.answer) : restLit);
	if (demo.playing && demoKind) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `wk-play wk-stream--${scenery}`,
		style,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "wk-sr",
				tabIndex: -1,
				ref: heading,
				children: WORDS.demoTitle
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "wk-top",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "wk-progress",
					"aria-label": WORDS.goesDone(made, 10),
					children: Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i < made ? "wk-pip wk-pip--done" : "wk-pip" }, i))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoScene, {
				kind: demoKind,
				step: demo.step,
				friend
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoBar, {
				prefix: "wk",
				skipLabel: WORDS.skip,
				canSkip: demo.canSkip,
				onSkip: demo.skip
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `wk-play wk-stream--${scenery}`,
		style,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "wk-sr",
				tabIndex: -1,
				ref: heading,
				children: WORDS.pickNumber
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "wk-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "wk-progress",
					"aria-label": WORDS.goesDone(made, 10),
					children: Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i < made ? "wk-pip wk-pip--done" : "wk-pip" }, i))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HearAgain, {
					prefix: "wk",
					label: WORDS.hearAgain,
					onHear: () => look ? void 0 : splitSaid ? say(splitSaid) : why ? say(whyLine(why.go ?? go, why.kind)) : say(step === "toTen" ? toTenLine(go) : step === "split" ? bond === 0 ? splitFirstLine(go) : splitRestLine(go) : onBigRock ? fromTenLine(go) : askLine(go))
				})]
			}),
			phase !== "pebbles" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "wk-ask",
				"aria-live": "polite",
				children: ask
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: `wk-stem${stem ? "" : " wk-stem--empty"}`,
				"aria-live": "polite",
				children: stem
			}),
			shown !== "none" && phase !== "bond" && phase !== "pebbles" && step !== "split" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "wk-hops",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "wk-hops__label",
					children: [sign, go.small]
				}), Array.from({ length: go.small }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Fragment, { children: [shown === "full" && i === go.toTen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "wk-hops__gap" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hop, { part: shown === "full" && i >= go.toTen ? "on" : "to" })] }, i))]
			}),
			phase !== "pebbles" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `wk-scene wk-scene--${shown}${go.kind === "back" ? " wk-scene--back" : ""}`,
				"aria-hidden": "true",
				children: shown === "none" && phase === "ask" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "wk-water-only",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "wk-scene__friend wk-scene__friend--bank",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
							friend,
							pose
						})
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "wk-path",
					ref: pathRef,
					children: [STONES.map((n) => {
						const numbered = shown === "full" || n % 5 === 0 || phase !== "ask" || toStones.has(n);
						const mark = toStones.has(n) ? "to" : onStones.has(n) ? "on" : null;
						const point = n === go.from ? "from" : n === 10 ? "ten" : n === go.answer && phase !== "ask" ? "answer" : null;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							"data-n": n,
							className: `wk-path__spot${n < 5 ? " wk-path__spot--narrow" : ""}${n === 10 ? " wk-path__spot--big" : ""}${lit.includes(n) ? " wk-path__spot--lit" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StepStone, {
									n,
									big: n === 10,
									shade: (n - 1) % 10 < 5 ? "light" : "dark",
									number: numbered,
									mark
								}),
								point && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pointer, { kind: point }),
								n === pos && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "wk-scene__friend",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
										friend,
										pose
									})
								})
							]
						}, n);
					}), phase === "bond" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Jumps, {
						path: pathRef,
						go,
						shown: 2
					})]
				})
			}, at),
			phase === "pebbles" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pebbles, {
				go,
				guided,
				sound,
				last: lastGo,
				say,
				onFirstWrong: pebblesFirstWrong,
				onNext: afterPebbles
			}, at) : phase === "bond" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bond, {
				go,
				gone: splitGone,
				filled: bond,
				wrongs: bondWrongs,
				guided,
				wobble,
				last: lastGo,
				onPick: pickBond,
				onNext: () => nextGo()
			}) : step === "split" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bond, {
				go,
				gone: splitGone,
				filled: bond,
				wrongs: bondWrongs,
				guided,
				wobble,
				last: lastGo,
				onPick: pickSplit,
				onNext: () => nextGo(),
				first: true
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "wk-answer",
				children: [
					why && phase === "ask" && !look && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShowWhy, {
						prefix: "wk",
						tapKey: `${at}-${step}-${why.tap}`,
						picture: why.kind === "double" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BondDiagram, {
							go: why.go ?? go,
							filled: 2,
							label: bondLine(why.go ?? go)
						}) : why.kind === "part" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PebblePicture, {
							go: why.go ?? go,
							moved: (why.go ?? go).toTen
						}) : null,
						line: whyLine(why.go ?? go, why.kind)
					}),
					look && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookTogether, {
						prefix: "wk",
						title: WORDS.lookTogether,
						picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PebblePicture, {
							go,
							moved: Math.min(look.filled, go.toTen)
						}),
						line: stemLine(go),
						skipLabel: WORDS.goOn,
						canSkip: look.canSkip,
						onSkip: skipLook
					}),
					(redo || sister) && !why && !look && phase === "ask" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NowYouTry, {
						prefix: "wk",
						line: WORDS.nowTry
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "wk-choices",
						role: "group",
						"aria-label": WORDS.pickNumber,
						children: choices.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: gone.includes(n) || look !== null,
							className: `wk-choice${gone.includes(n) ? " wk-choice--gone" : ""}${wobble === n ? " wk-choice--wobble" : ""}${phase !== "ask" && n === go.answer ? " wk-choice--right" : ""}${n === pointAt ? " wk-choice--pointed" : ""}`,
							onClick: () => pick(n),
							"aria-label": pointedLabel(n, n === pointAt, WORDS.guideHere),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stone, {
								metal: "grey",
								value: n
							}), n === pointAt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "wk" })]
						}, `${at}-${step}-${n}`))
					})
				]
			})
		]
	});
}
/**
* A small coloured arrow under a stone pointing up at it (James, 12 Nov 2026): orange at the start number, gold at the
* big rock (10), blue at the answer. The answer's arrow only comes once the child has answered, so it never gives it away.
*/
function Pointer({ kind }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		className: `wk-point wk-point--${kind}`,
		viewBox: "0 0 20 28",
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10 2 L18 13 H13 V26 H7 V13 H2 Z" })
	});
}
/**
* The two jumps of the split drawn under the stones as arrows (James, 5 Nov 2026): orange from the start to the big rock
* ("+1"), then blue from the big rock to where Weka landed ("+4"), both shown as soon as the bond's circles appear (James).
* Measured from the stones, so it works on one line or two rows of ten; a jump across the rows leaves one row and
* comes in at the start of the next.
*/
function Jumps({ path, go, shown }) {
	const [box, setBox] = (0, import_react.useState)(null);
	(0, import_react.useLayoutEffect)(() => {
		const measure = () => {
			const el = path.current;
			if (!el) return;
			const base = el.getBoundingClientRect();
			const spots = {};
			el.querySelectorAll("[data-n]").forEach((s) => {
				const r = (s.querySelector(".wk-step") ?? s).getBoundingClientRect();
				const foot = s.querySelector(".wk-point")?.getBoundingClientRect().bottom ?? r.bottom;
				if (r.width) spots[Number(s.dataset.n)] = {
					x: r.left - base.left + r.width / 2,
					y: foot - base.top,
					w: r.width,
					h: r.height
				};
			});
			setBox({
				w: base.width,
				h: base.height,
				spots
			});
		};
		measure();
		const frame = requestAnimationFrame(measure);
		window.addEventListener("resize", measure);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("resize", measure);
		};
	}, [path]);
	if (!box) return null;
	const sign = go.kind === "back" ? "−" : "+";
	const jumps = [{
		from: go.from,
		to: 10,
		size: go.toTen,
		part: "to"
	}, {
		from: 10,
		to: go.answer,
		size: go.rest,
		part: "on"
	}].slice(0, shown);
	const arc = (x1, x2, y, depth) => `M ${x1} ${y} Q ${(x1 + x2) / 2} ${y + depth * 2} ${x2} ${y}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "wk-jumps",
		width: box.w,
		height: box.h,
		viewBox: `0 0 ${box.w} ${box.h}`,
		"aria-hidden": "true",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: ["to", "on"].map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("marker", {
			id: `wk-head-${p}`,
			viewBox: "0 0 10 10",
			refX: "5",
			refY: "5",
			markerWidth: "5",
			markerHeight: "5",
			orient: "auto-start-reverse",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M 0 0 L 10 5 L 0 10 z",
				className: `wk-jumps__head--${p}`
			})
		}, p)) }), jumps.map((j) => {
			const a = box.spots[j.from];
			const b = box.spots[j.to];
			if (!a || !b) return null;
			const depth = Math.max(14, a.h * .55);
			const pieces = [];
			let label = {
				x: (a.x + b.x) / 2,
				y: Math.max(a.y, b.y) + depth + 4
			};
			if (Math.abs(a.y - b.y) < 4) {
				const y = Math.max(a.y, b.y) - 2;
				pieces.push(arc(a.x, b.x, y, depth));
				label = {
					x: (a.x + b.x) / 2,
					y: y + depth + 4
				};
			} else {
				const forward = j.to > j.from;
				const edgeA = forward ? box.w : 0;
				const edgeB = forward ? 0 : box.w;
				pieces.push(arc(a.x, edgeA, a.y - 2, depth * .6));
				pieces.push(arc(edgeB, b.x, b.y - 2, depth));
				label = {
					x: (edgeB + b.x) / 2,
					y: b.y - 2 + depth + 4
				};
			}
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				className: `wk-jumps__jump wk-jumps__jump--${j.part}`,
				children: [pieces.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d,
					markerEnd: i === pieces.length - 1 ? `url(#wk-head-${j.part})` : void 0
				}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("text", {
					x: label.x,
					y: label.y,
					dominantBaseline: "hanging",
					textAnchor: "middle",
					children: [sign, j.size]
				})]
			}, j.part);
		})]
	});
}
/**
* The split as a part-whole bond: the smaller number on top, the hops to the big rock (orange, like those stones) and
* the hops after it (blue) below. The child taps a number for each empty part; after two wrong taps the hand points.
*/
function Bond({ go, gone, filled, wrongs, guided, wobble, last, onPick, onNext, first = false }) {
	const target = filled === 0 ? go.toTen : go.rest;
	const pointAt = filled < 2 && (guided || wrongs >= 2) ? target : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "wk-bond-area",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BondDiagram, {
			go,
			filled,
			label: filled >= 2 && !first ? bondLine(go) : first ? WORDS.splitFirstLabel(go.small) : WORDS.splitLabel(go.small)
		}), filled < 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "wk-choices wk-choices--bond",
			role: "group",
			"aria-label": WORDS.pickNumber,
			children: toTenChoicesFor(target).map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: `wk-choice${gone.includes(n) ? " wk-choice--gone" : ""}${wobble === n ? " wk-choice--wobble" : ""}${n === pointAt ? " wk-choice--pointed" : ""}`,
				onClick: () => onPick(n),
				"aria-label": pointedLabel(n, n === pointAt, WORDS.guideHere),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stone, {
					metal: "grey",
					value: n
				}), n === pointAt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "wk" })]
			}, `${filled}-${n}`))
		}) : first ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "wk-bond__done",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "wk-bond__said",
				"aria-live": "polite",
				children: bondLine(go)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "wk-button wk-next",
				"data-key": "enter",
				onClick: onNext,
				children: [
					last ? WORDS.finish : WORDS.next,
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "➜"
					})
				]
			})]
		})]
	});
}
/** The part-whole bond: the smaller number on top, the hops to the big rock and the hops after it below, `filled` of them showing. */
function BondDiagram({ go, filled, label }) {
	const part = (n, which, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `wk-bond__part wk-bond__part--${which}${filled === i ? " wk-bond__part--now" : ""}`,
		children: filled > i ? n : ""
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "wk-bond",
		role: "img",
		"aria-label": label,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				className: "wk-bond__lines",
				viewBox: "0 0 100 100",
				preserveAspectRatio: "none",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
					x1: "50",
					y1: "30",
					x2: "22",
					y2: "72"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
					x1: "50",
					y1: "30",
					x2: "78",
					y2: "72"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "wk-bond__whole",
				children: go.small
			}),
			part(go.toTen, "to", 0),
			part(go.rest, "on", 1)
		]
	});
}
/** Two ten-frames, still: the bigger number in gold, `moved` silver pebbles filling the first, the rest of the smaller number in the second. */
function PebblePicture({ go, moved }) {
	const src = paint("frames/ten-frame");
	const full = go.big + moved >= 10;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "wk-still",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Frame, {
			label: full ? WORDS.tenFull : WORDS.pebblesIn(go.big + moved),
			src,
			full,
			children: Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "wk-frame__cell",
				children: i < go.big ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "wk-pebble",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stone, { metal: "gold" })
				}) : i < go.big + moved ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "wk-pebble wk-pebble--arrived",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stone, { metal: "silver" })
				}) : null
			}, i))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Frame, {
			label: WORDS.pebblesIn(go.small - moved),
			src,
			children: Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "wk-frame__cell",
				children: i < go.small - moved && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "wk-pebble",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stone, { metal: "silver" })
				})
			}, i))
		})]
	});
}
//#endregion
//#region src/games/weka/WekaGame.tsx
/**
* Weka’s Stepping Stones (docs/WEKA-PLAN.md): each day, ten goes across the stream, adding by making ten. Each day's
* first finish changes one magic stone on the far bank (bronze, then silver, then gold); thirty days win the Golden
* Picnic Basket, and a new friend comes to a fresh stream. The screens only show what the backend says. Copied from
* Penguin Pairs.
*/
/** This game talks unless it's turned off: most of its players can't read yet. Remembered on this device. */
var VOICE_KEY = "weka-voice";
function useVoice() {
	const [on, setOnState] = (0, import_react.useState)(() => {
		try {
			return localStorage.getItem(VOICE_KEY) !== "off";
		} catch {
			return true;
		}
	});
	const setOn = (value) => {
		setOnState(value);
		if (!value) stopSpeaking();
		try {
			localStorage.setItem(VOICE_KEY, value ? "on" : "off");
		} catch {}
	};
	return {
		on,
		setOn,
		say: (0, import_react.useCallback)((text, onEnd) => {
			if (!on) {
				onEnd?.();
				return;
			}
			const parts = text.split("\n");
			const from = (i) => speak(parts[i], VOICE_FOLDER, i === parts.length - 1 ? onEnd : () => from(i + 1));
			from(0);
		}, [on]),
		available: canReadAloud()
	};
}
function WekaGame({ backend, onExit, extra }) {
	const [state, setState] = (0, import_react.useState)(null);
	const [screen, setScreen] = (0, import_react.useState)({ kind: "loading" });
	const [failed, setFailed] = (0, import_react.useState)(null);
	const fail = (0, import_react.useCallback)((e) => setFailed(e instanceof WekaError ? e.message : WORDS.wentWrong), []);
	const voice = useVoice();
	const rootRef = (0, import_react.useRef)(null);
	useGameKeys(rootRef);
	const { soundOn, setSoundOn } = useSound();
	const reload = (0, import_react.useCallback)(() => {
		setFailed(null);
		backend.load().then((s) => {
			setState(s);
			setScreen({ kind: "home" });
		}, fail);
	}, [backend, fail]);
	(0, import_react.useEffect)(reload, [reload]);
	const play = () => backend.start().then((round) => setScreen({
		kind: "play",
		round
	}), fail);
	const done = (seed, taps) => backend.finish(seed, taps).then((result) => {
		setState((s) => s && {
			...s,
			daysDone: result.daysDone,
			lastStoneDay: result.lastStoneDay,
			level: result.level
		});
		setScreen({
			kind: "finish",
			result
		});
		if (soundOn) playSound(result.goldenBasket ? "win" : "badge");
	}, fail);
	let body;
	if (failed) body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "wk-message",
		children: failed
	});
	else if (!state || screen.kind === "loading") body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "wk-message",
		children: "…"
	});
	else if (screen.kind === "play") {
		const stream = streamAfter(state.daysDone);
		body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Goes, {
			round: screen.round,
			setting: state.help,
			scenery: screen.round.day,
			friend: stream.friend,
			guide: state.daysDone === 0 && state.lastStoneDay === null,
			seen: state.seen,
			onSeen: (kinds) => {
				setState((s) => s && {
					...s,
					seen: [.../* @__PURE__ */ new Set([...s.seen, ...kinds])]
				});
				return backend.markSeen(kinds);
			},
			sound: soundOn,
			say: voice.say,
			onDone: (taps) => done(screen.round.seed, taps)
		});
	} else if (screen.kind === "finish") body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Finish, {
		result: screen.result,
		say: voice.say,
		onNext: () => setScreen({ kind: "home" })
	});
	else body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Home, {
		state,
		say: voice.say,
		onPlay: play
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "wk-root wk-root--cover",
		ref: rootRef,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "wk-bar kit-ph-bar",
				children: [
					onExit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "wk-button",
						"data-key": screen.kind === "play" ? void 0 : "esc",
						onClick: onExit,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "🏠"
							}),
							" ",
							WORDS.home
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "wk-button",
						"aria-pressed": soundOn,
						"aria-label": "Sound",
						onClick: () => setSoundOn(!soundOn),
						title: soundOn ? "Sound is on: tap to mute" : "Sound is off: tap to turn on",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: soundOn ? "🔊" : "🔇"
						})
					}),
					voice.available && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "wk-button",
						"aria-pressed": voice.on,
						onClick: () => voice.setOn(!voice.on),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: voice.on ? "🗣️" : "🤫"
							}),
							" ",
							voice.on ? WORDS.voiceOn : WORDS.voiceOff
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "wk-button" })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TurnPhoneCard, { want: "landscape" }),
			body,
			extra?.({ reload })
		]
	});
}
function Home({ state, say, onPlay }) {
	const stream = streamAfter(state.daysDone);
	const name = FRIEND_NAMES[stream.friend];
	const doneToday = state.lastStoneDay === state.today;
	const title = stream.day === 0 && stream.baskets > 0 ? WORDS.nextFriend(name) : WORDS.wants(name);
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		heading.current?.focus();
		say(homeLine(title, doneToday));
	}, [
		say,
		doneToday,
		title
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "wk-home kit-ph-home",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stream, {
			scenery: stream.today,
			stones: stream.stones.map((metal) => ({ metal })),
			friend: stream.friend,
			pose: "wait"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "wk-panel kit-ph-panel",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					tabIndex: -1,
					ref: heading,
					children: title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "wk-day",
					children: WORDS.dayCount(Math.min(stream.day + 1, DAYS_PER_BASKET))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NextPartChip, {
					noun: WORDS.part,
					done: doneToday,
					onHear: say
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "wk-chip",
					children: WORDS.level(state.level)
				}),
				doneToday && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: WORDS.doneToday }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--play wk-play-button kit-ph-go",
					"data-key": "enter",
					onClick: onPlay,
					children: doneToday ? WORDS.playAgain : WORDS.play
				}),
				stream.baskets > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "wk-shelf",
					"aria-label": WORDS.basketsWon(stream.baskets),
					children: Array.from({ length: stream.baskets }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "wk-shelf__basket",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Basket, {})
					}, i))
				})
			]
		})]
	});
}
/** A stone changes colour, or, on the thirtieth day, the Golden Picnic Basket is won. */
function Finish({ result, say, onNext }) {
	const stream = streamAfter(result.goldenBasket ? result.daysDone - 1 : result.daysDone);
	const stones = result.goldenBasket ? Array.from({ length: 10 }, () => ({
		metal: "gold",
		glow: true
	})) : stream.stones.map((metal, i) => ({
		metal,
		glow: i === result.stoneChanged
	}));
	const changed = result.stoneChanged === null ? null : stones[result.stoneChanged].metal;
	const name = FRIEND_NAMES[stream.friend];
	const band = finishBand(result.firstRight ?? 5);
	const opening = WORDS.how[band];
	const tail = result.goldenBasket ? null : changed ? WORDS.stoneTurned(changed) : WORDS.doneToday;
	const main = tail === null ? WORDS.goldenBasket(name) : `${opening} ${tail}`;
	const up = result.level !== result.levelBefore ? result.level : null;
	const line = finishLine(tail === null ? [main, opening] : [opening, tail], band === "tricky", up);
	const cushion = paint("things/golden-basket-cushion");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `wk-home kit-ph-home${result.goldenBasket ? " wk-home--prize" : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stream, {
			scenery: result.goldenBasket ? "gold" : stream.today,
			stones,
			friend: stream.friend,
			pose: "cheer"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(WhatsNext, {
			prefix: "wk",
			game: "weka",
			wearMe: result.goldenBasket,
			title: main,
			spoken: line,
			note: up ? WORDS.levelUp(up) : null,
			buttonLabel: "OK",
			say,
			onNext,
			children: [
				result.goldenBasket && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "wk-chip",
					children: opening
				}),
				band === "tricky" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "wk-chip",
					children: WORDS.trickyChip
				}),
				result.goldenBasket && (cushion ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					className: "wk-prize",
					src: cushion,
					alt: "The Golden Picnic Basket"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "wk-prize",
					role: "img",
					"aria-label": "The Golden Picnic Basket",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Basket, {})
				}))
			]
		})]
	});
}
//#endregion
//#region src/games/weka/WekaPlay.tsx
/**
* Weka’s Stepping Stones in the hub, on the school's `weka` server function (src/data/weka.ts). The preview plays the same
* screens on the browser-only trial backend instead.
*/
function WekaPlay() {
	const navigate = useNavigate();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WekaGame, {
		backend: liveWeka,
		onExit: () => navigate("/")
	});
}
//#endregion
export { WekaPlay };

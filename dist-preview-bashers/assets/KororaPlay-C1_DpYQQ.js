import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound } from "./AchievementPop-DOZROv5k.js";
import { o as noteQuestion } from "./questionLog-BICzmRF_.js";
import { c as stepGo, r as NEW_GO } from "./juniorClasses-Dg4bTUHZ.js";
import { r as helpWithSetting } from "./help-yJkDNexp.js";
import { n as WORDS } from "./words-Dtoh4tj-.js";
import { a as liveKorora, c as followsItsDouble, d as sisterGo, f as spokenFor, g as poolAfter, l as mistakeChoices, p as DAYS_PER_FISH, s as KororaError, u as showRound } from "./korora-CoCRy5em.js";
import { n as fetchWekaEnabled } from "./weka-DrmbI8Cz.js";
import { n as TurnPhoneCard, t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak, t as canReadAloud } from "./speech-B5eBjngU.js";
import { l as useNavigate } from "./hooks-DndnuZ8k.js";
import { c as useKindDemo, f as WhatsNext, l as useSeenKinds, m as PointingHand, o as useGameKeys, s as DemoBar } from "./kit-Bej5Vtz7.js";
import { t as NextPartChip } from "./NextPartChip-0HNYeQW8.js";
import { i as useLookTogether, n as NowYouTry, r as ShowWhy, t as LookTogether } from "./ShowWhy-BVCRGQs-.js";
import { t as finishBand } from "./finishBand-GQLJKZdA.js";
import { n as friendArt, r as paint, t as FRIEND_NAMES } from "./art-Dn5_iOM4.js";
//#region src/games/korora/demo.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var DEMO_KINDS = [
	"half",
	"near",
	"fair"
];
var base = {
	v: 0,
	h: "full"
};
var random = () => .5;
var DEMOS = {
	half: {
		key: "half:22",
		go: {
			...base,
			key: "half:22",
			kind: "half",
			n: 22,
			answer: 11,
			parts: [
				"Half",
				"of",
				"22",
				"=",
				"?"
			],
			spoken: spokenFor("half", 22),
			...mistakeChoices("half", 22, random)
		},
		steps: [
			{ line: "Watch. Half of 22. Share 22 fish fairly between the two chicks." },
			{
				line: "One for you, and one for me, again and again.",
				holdMs: 3600,
				target: "pile"
			},
			{
				line: "Now count one chick’s share: 11. Half of 22 is 11.",
				target: "card"
			},
			{
				line: WORDS.nowTry,
				holdMs: 300,
				target: "card"
			}
		]
	},
	near: {
		key: "add:4+5",
		go: {
			...base,
			key: "add:4+5",
			kind: "near",
			n: 4,
			answer: 9,
			parts: [
				"4",
				"+",
				"5",
				"=",
				"?"
			],
			spoken: spokenFor("near", 4),
			...mistakeChoices("near", 4, random)
		},
		steps: [
			{ line: "Watch. 4 and 5. 4 fish on the rock, and 5 in the water." },
			{
				line: "4 and 4 is 8 fish. That is the double.",
				target: "pile"
			},
			{
				line: "Then one more fish. 8 and 1 more is 9.",
				target: "card"
			},
			{
				line: WORDS.nowTry,
				holdMs: 300,
				target: "card"
			}
		]
	},
	fair: {
		key: "oddeven:5",
		go: {
			...base,
			key: "oddeven:5",
			kind: "fair",
			n: 5,
			answer: 0,
			parts: ["5", "fish"],
			spoken: spokenFor("fair", 5),
			choices: [1, 0],
			wrongs: []
		},
		steps: [
			{
				line: "Watch. 5 fish. Can we share them fairly?",
				holdMs: 1800
			},
			{
				line: "The fish go in pairs, one for each chick.",
				holdMs: 2600,
				target: "pile"
			},
			{
				line: "One fish has no partner. So it is not fair. One is left over.",
				target: "card"
			},
			{
				line: WORDS.nowTry,
				holdMs: 300,
				target: "card"
			}
		]
	}
};
//#endregion
//#region src/games/korora/voiceLines.ts
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/korora/";
/** What the home screen says: who wants dancing shoes, and "come back tomorrow" once today's stepping stone has changed. */
function homeLine(title, doneToday) {
	return doneToday ? [title, WORDS.doneToday].join("\n") : title;
}
/** A go read aloud: the very first also says how to play, and a half straight after its double says the double first. */
function goLine(go, guided, afterDouble) {
	if (afterDouble && go.kind === "half") return WORDS.afterDouble(go.n / 2);
	return spokenFor(go.kind, go.n, guided);
}
/** Why a wrong stone is wrong, by its kind (maths review R5). The lines name the fact, never the wrong number. */
function whyLine(go, kind) {
	const w = WORDS.why;
	switch (kind) {
		case "same": return w.same(go.n);
		case "plus1": return w.plus1;
		case "plus2": return w.plus2(go.n);
		case "all": return w.all;
		case "minus2": return w.minus2;
		case "double": return w.double;
		case "noExtra": return w.noExtra;
		case "bigger": return w.bigger;
		case "miscount": return go.kind === "half" ? w.miscountHalf : w.miscountDouble;
	}
}
/**
* What the finish screen says, part by part: the title (the opening for how the day went, then what turned; on a shoes day the
* prize, then the opening), the tricky-day chip, and "next time: halves to 10" when the child moved up a level.
*/
function finishLine(title, tricky, levelUp) {
	const said = [...title];
	if (tricky) said.push(WORDS.trickyChip);
	if (levelUp) said.push(WORDS.levelUp(levelUp));
	return said.join("\n");
}
//#endregion
//#region src/games/korora/KororaArt.tsx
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
/** A stand-in Two-Shoes: a little blue penguin in clay, slate-blue back, white front, pink feet. */
function DrawnPenguin({ pose }) {
	const up = pose === "cheer";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 100 110",
		className: "kr-drawn",
		"aria-hidden": "true",
		style: pose === "dive" ? { rotate: "35deg" } : void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClayDefs, {
				id: "kr-blue",
				light: "#9cc0e6",
				base: "#5d86b8",
				dark: "#34557f"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClayDefs, {
				id: "kr-white",
				light: "#ffffff",
				base: "#f3f0ea",
				dark: "#d6d0c6"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "38",
				cy: "104",
				rx: "11",
				ry: "5",
				fill: "#f2a0a8"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "62",
				cy: "104",
				rx: "11",
				ry: "5",
				fill: "#f2a0a8"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: up ? "M22 52 Q6 34 8 18 Q18 34 28 46 Z" : "M22 50 Q8 66 12 84 Q22 70 28 58 Z",
				fill: "url(#kr-blue)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: up ? "M78 52 Q94 34 92 18 Q82 34 72 46 Z" : "M78 50 Q92 66 88 84 Q78 70 72 58 Z",
				fill: "url(#kr-blue)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "50",
				cy: "62",
				rx: "30",
				ry: "40",
				fill: "url(#kr-blue)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "50",
				cy: "70",
				rx: "21",
				ry: "30",
				fill: "url(#kr-white)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "40",
				cy: "38",
				r: "6",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "60",
				cy: "38",
				r: "6",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "41",
				cy: "39",
				r: "3.4",
				fill: "#1b2340"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "61",
				cy: "39",
				r: "3.4",
				fill: "#1b2340"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "42.4",
				cy: "37.6",
				r: "1.2",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "62.4",
				cy: "37.6",
				r: "1.2",
				fill: "#fff"
			}),
			pose === "gulp" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M44 46 L56 46 L50 56 Z",
				fill: "#3a3a44"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M56 50 Q66 46 70 52 Q66 56 58 52 Z",
				fill: "#f59a3c"
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M44 46 Q50 44 56 46 L50 54 Z",
				fill: "#3a3a44"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "34",
				cy: "48",
				r: "3.4",
				fill: "#f59ab0",
				opacity: "0.6"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "66",
				cy: "48",
				r: "3.4",
				fill: "#f59ab0",
				opacity: "0.6"
			})
		]
	});
}
var FRIEND_EMOJI = {
	korora: "🐧",
	hoiho: "🐧",
	kiwi: "🥝",
	pukeko: "🐦",
	kereru: "🕊️",
	takahe: "🦃"
};
/** Whoever is crossing the stones: Two-Shoes, or a later friend. */
function Friend({ friend, pose, className = "" }) {
	const src = friendArt(friend, pose);
	const cls = `kr-friend kr-friend--${pose} ${className}`;
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: cls,
		src,
		alt: ""
	});
	if (friend === "korora") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cls,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawnPenguin, { pose })
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `${cls} kr-friend--emoji`,
		"aria-hidden": "true",
		title: FRIEND_NAMES[friend],
		children: FRIEND_EMOJI[friend]
	});
}
/** A fluffy grey chick waiting for its share. */
function Chick({ happy }) {
	const src = paint(`things/chick-${happy ? "happy" : "wait"}`);
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "kr-chick__art",
		src,
		alt: ""
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 80 80",
		className: "kr-chick__art",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClayDefs, {
				id: "kr-fluff",
				light: "#e4e9ef",
				base: "#a9b4c2",
				dark: "#77849a"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "40",
				cy: "48",
				rx: "28",
				ry: "26",
				fill: "url(#kr-fluff)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "40",
				cy: "28",
				r: "18",
				fill: "url(#kr-fluff)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "33",
				cy: "26",
				r: "3",
				fill: "#1b2340"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "47",
				cy: "26",
				r: "3",
				fill: "#1b2340"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: happy ? "M35 33 L45 33 L40 40 Z" : "M36 32 L44 32 L40 37 Z",
				fill: "#3a3a44"
			}),
			happy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M14 40 Q6 30 10 22 M66 40 Q74 30 70 22",
				stroke: "#a9b4c2",
				strokeWidth: "6",
				strokeLinecap: "round",
				fill: "none"
			})
		]
	});
}
/** One clay fish. */
function Fish({ golden }) {
	const src = paint(golden ? "things/golden-fish" : "things/fish");
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "kr-fish__art",
		src,
		alt: ""
	});
	const id = golden ? "kr-gold" : "kr-orange";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 60 36",
		className: "kr-fish__art",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: golden ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClayDefs, {
				id,
				light: "#fff6b0",
				base: "#f5c518",
				dark: "#b98a00"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClayDefs, {
				id,
				light: "#ffd2a0",
				base: "#f39a4a",
				dark: "#c0622a"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M44 18 L58 6 L56 18 L58 30 Z",
				fill: `url(#${id})`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "26",
				cy: "18",
				rx: "22",
				ry: "14",
				fill: `url(#${id})`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "14",
				cy: "15",
				r: "3.2",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "13.5",
				cy: "15.5",
				r: "1.8",
				fill: "#1b2340"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M22 8 Q28 18 22 28",
				stroke: "rgb(0 0 0 / 0.15)",
				strokeWidth: "2",
				fill: "none"
			})
		]
	});
}
var PEBBLE = {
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
/** A magic pebble by the pool (or, with a value, an answer pebble with its number on a light disc). */
function Pebble({ metal, value, glow }) {
	const src = paint(`pebbles/${metal}`);
	const [light, base, dark] = PEBBLE[metal];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `kr-pebble kr-pebble--${metal}${glow ? " kr-pebble--glow" : ""}`,
		children: [src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			className: "kr-pebble__art",
			src,
			alt: ""
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 100 70",
			className: "kr-pebble__art",
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClayDefs, {
				id: `kr-pb-${metal}`,
				light,
				base,
				dark
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M8 40 Q6 12 46 8 Q92 6 94 36 Q96 64 52 64 Q10 66 8 40 Z",
				fill: `url(#kr-pb-${metal})`
			})]
		}), value != null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "kr-pebble__num",
			children: value
		})]
	});
}
/**
* A pair of dancing shoes: bronze after the first crossing, silver after the second, and dazzling gold (with sparkles)
* after the third.
*/
function DancingShoes({ metal }) {
	const src = paint(`things/shoes-${metal}`);
	const cls = `kr-shoes kr-shoes--${metal}`;
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: cls,
		src,
		alt: ""
	});
	const [light, base, dark] = PEBBLE[metal];
	const id = `kr-sh-${metal}`;
	const shoe = (dx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
		transform: `translate(${dx} 0)`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M36 44 L44 44 L43 56 L38 56 Z",
				fill: dark
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M4 46 Q0 34 12 31 Q22 29 28 24 Q36 18 44 22 Q46 34 44 46 Z",
				fill: `url(#${id})`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M5 47 Q24 50 45 46",
				stroke: dark,
				strokeWidth: "3",
				fill: "none",
				strokeLinecap: "round"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M20 30 Q28 34 38 26",
				stroke: "#e8577a",
				strokeWidth: "3.5",
				fill: "none",
				strokeLinecap: "round"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "38",
				cy: "26",
				r: "2.6",
				fill: "#e8577a"
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 100 64",
		className: cls,
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClayDefs, {
				id,
				light,
				base,
				dark
			}) }),
			shoe(4),
			shoe(50),
			metal === "gold" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				fill: "#fff6b0",
				stroke: "#f5c518",
				strokeWidth: "1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M50 2 L53 10 L61 12 L53 14 L50 22 L47 14 L39 12 L47 10 Z" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M88 8 L90 13 L95 14 L90 15 L88 20 L86 15 L81 14 L86 13 Z" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10 6 L12 11 L17 12 L12 13 L10 18 L8 13 L3 12 L8 11 Z" })
				]
			})
		]
	});
}
var PRE_MS = 420;
var GLOW_MS = 450;
var rowsOf$1 = (n) => Array.from({ length: Math.ceil(n / 5) }, (_, r) => Math.min(5, n - r * 5));
function FairPile({ go, help, phase, hint, sound, onSorted }) {
	/** Fish given to the bowls, by their place in the pile: even places to the left chick, odd to the right. */
	const [shared, setShared] = (0, import_react.useState)([]);
	const [busy, setBusy] = (0, import_react.useState)(help === "full");
	const [glow, setGlow] = (0, import_react.useState)(0);
	const [counted, setCounted] = (0, import_react.useState)([]);
	const timers = (0, import_react.useRef)([]);
	const later = (ms, f) => timers.current.push(window.setTimeout(f, ms));
	(0, import_react.useEffect)(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
	const still = Array.from({ length: go.n }, (_, i) => i).filter((i) => !shared.includes(i));
	const sorted = still.length <= 1;
	const odd = go.n % 2 === 1;
	const half = Math.floor(go.n / 2);
	(0, import_react.useEffect)(() => {
		if (help !== "full") return;
		for (let p = 0; p < 2; p++) later((p + 1) * PRE_MS, () => setShared((s) => s.length >= (p + 1) * 2 ? s : [
			...s,
			p * 2,
			p * 2 + 1
		]));
		later(3 * PRE_MS, () => setBusy(false));
	}, []);
	(0, import_react.useEffect)(() => onSorted(sorted), [sorted]);
	(0, import_react.useEffect)(() => {
		if (!hint) return;
		for (let p = 1; p <= half; p++) later(p * GLOW_MS, () => setGlow(p));
	}, [hint]);
	(0, import_react.useEffect)(() => {
		if (phase !== "right") return;
		const left = shared.filter((_, i) => i % 2 === 0);
		left.forEach((_, i) => later(300 + i * 450, () => setCounted(left.slice(0, i + 1))));
	}, [phase]);
	/** Two fish go into the bowls, one for each chick. A fish with no partner stays on the rock. */
	function sharePair() {
		if (phase !== "ask" || busy) return;
		if (still.length < 2) {
			if (sound) playSound("tap");
			return;
		}
		setShared((s) => [
			...s,
			still[0],
			still[1]
		]);
		if (sound) playSound("tap");
	}
	const nest = (side) => {
		const items = shared.filter((_, i) => i % 2 === (side === "left" ? 0 : 1));
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `kr-nest kr-nest--${side}`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "kr-chick",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chick, { happy: phase !== "ask" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "kr-nest__fish kr-bowl kr-rows",
				"aria-label": WORDS.bowlHas(items.length),
				role: "img",
				children: rowsOf$1(items.length).map((count, r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "kr-row kr-row--small",
					children: items.slice(r * 5, r * 5 + count).map((id, k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: `kr-fish${counted.includes(id) ? " kr-fish--counted" : ""}${help === "full" || glow > r * 5 + k ? " kr-fish--pair" : ""}`,
						"aria-hidden": "true",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fish, {}), counted.includes(id) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "kr-fish__count",
							children: counted.indexOf(id) + 1
						})]
					}, id))
				}, r))
			})]
		});
	};
	const showLeft = odd && (phase !== "ask" || hint && glow >= half);
	const message = still.length >= 2 ? WORDS.shareTwo : odd ? WORDS.lonely : WORDS.allShared;
	const style = { "--kr-pile-rows": Math.ceil(go.n / 5) };
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "kr-share kr-share--fair",
		style,
		children: [
			nest("left"),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "kr-pile kr-pile--fair",
				onClick: sharePair,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "kr-rows",
					children: rowsOf$1(still.length).map((count, r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "kr-row",
						children: still.slice(r * 5, r * 5 + count).map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `kr-fish${showLeft && sorted ? " kr-fish--left-over" : ""}`,
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fish, {})
						}, i))
					}, r))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "kr-button kr-pile__share",
					disabled: phase !== "ask" || busy || still.length < 2,
					onClick: (e) => {
						e.stopPropagation();
						sharePair();
					},
					children: message
				})]
			}),
			nest("right")
		]
	});
}
//#endregion
//#region src/games/korora/Pool.tsx
var BACK = {
	bronze: "back/across-day",
	silver: "back/across-silver",
	gold: "back/across-evening"
};
/** Where the scene's painted background is, if it has been painted, as a CSS value. */
var backFor = (scenery) => {
	const src = paint(BACK[scenery]);
	return src ? { "--kr-back": `url("${src}")` } : {};
};
/** Stone i's place across the water, in % of the scene: left to right, with a gentle wave so it looks hand-laid. */
var pebblePlace = (i) => ({
	x: 15 + i * 7.8,
	y: 66 + (i % 2 === 0 ? -2 : 2)
});
/** Where the walker stands: on the near bank before the first stone, on a stone, or on the far bank with the shoes. */
var standAt = (at) => at < 0 ? {
	x: 6,
	y: 56
} : at >= 10 ? {
	x: 93,
	y: 56
} : {
	...pebblePlace(at),
	y: pebblePlace(at).y + 1
};
function Pool({ scenery, pebbles, friend, pose, at, shoes }) {
	const stand = standAt(at);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `kr-pool kr-pool--${scenery}`,
		style: backFor(scenery),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "kr-pool__water",
				"aria-hidden": "true"
			}),
			pebbles.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "kr-pool__spot",
				style: {
					left: `${pebblePlace(i).x}%`,
					top: `${pebblePlace(i).y}%`
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pebble, {
					metal: p.metal,
					glow: p.glow
				})
			}, i)),
			shoes && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "kr-pool__shoes",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DancingShoes, { metal: shoes })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "kr-pool__friend",
				style: {
					left: `${stand.x}%`,
					top: `${stand.y}%`
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
					friend,
					pose
				})
			})
		]
	});
}
//#endregion
//#region src/games/korora/WhyPicture.tsx
/** What each mistake shows, as groups of fish with a sign between (= or an arrow). */
function groupsFor(go, kind) {
	const n = go.n;
	const half = go.answer;
	switch (kind) {
		case "same": return {
			groups: [{
				count: n,
				tone: "lit",
				label: "rock"
			}, {
				count: n,
				tone: "lit",
				arrive: true,
				label: "water"
			}],
			sign: "+"
		};
		case "plus1": return {
			groups: [
				{
					count: n,
					tone: "lit",
					label: "rock"
				},
				{
					count: 1,
					tone: "ghost",
					label: "too many"
				},
				{
					count: n,
					tone: "lit",
					label: "water"
				}
			],
			sign: "+"
		};
		case "plus2": return {
			groups: [
				{
					count: n,
					tone: "lit",
					label: "rock"
				},
				{
					count: n,
					tone: "lit",
					label: "water"
				},
				{
					count: 2,
					tone: "ghost",
					label: "not these"
				}
			],
			sign: "="
		};
		case "all": return {
			groups: [
				{
					count: n,
					tone: "dim",
					label: "all"
				},
				{
					count: half,
					tone: "lit",
					chick: true,
					label: "one share"
				},
				{
					count: half,
					tone: "dim",
					chick: true
				}
			],
			sign: "→"
		};
		case "minus2": return {
			groups: [{
				count: half,
				tone: "lit",
				chick: true
			}, {
				count: half,
				tone: "lit",
				chick: true
			}],
			sign: "="
		};
		case "double": return {
			groups: [
				{
					count: n,
					tone: "dim",
					label: "the pile"
				},
				{
					count: half,
					tone: "lit",
					chick: true
				},
				{
					count: half,
					tone: "dim",
					chick: true
				}
			],
			sign: "→"
		};
		case "noExtra": return {
			groups: [
				{
					count: n,
					tone: "lit",
					label: "rock"
				},
				{
					count: n,
					tone: "lit",
					label: "water"
				},
				{
					count: 1,
					tone: "ghost",
					label: "one more"
				}
			],
			sign: "+"
		};
		case "bigger": return {
			groups: [
				{
					count: n,
					tone: "lit",
					label: "rock"
				},
				{
					count: n,
					tone: "lit",
					label: "water"
				},
				{
					count: 1,
					tone: "lit",
					label: "one more"
				}
			],
			sign: "+"
		};
		case "miscount": return go.kind !== "half" ? {
			groups: [{
				count: go.answer,
				tone: "lit",
				counted: true
			}],
			sign: ""
		} : {
			groups: [{
				count: half,
				tone: "lit",
				chick: true,
				counted: true
			}, {
				count: half,
				tone: "dim",
				chick: true
			}],
			sign: ""
		};
	}
}
function WhyPicture({ go, kind }) {
	const { groups, sign } = groupsFor(go, kind);
	const parts = [];
	groups.forEach((g, i) => {
		if (i > 0 && sign) parts.push(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "kr-wp__sign",
			"aria-hidden": "true",
			children: i === 1 || sign !== "→" ? sign : ""
		}, `s${i}`));
		parts.push(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `kr-wp__group kr-wp__group--${g.tone ?? "lit"}`,
			children: [
				g.chick && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "kr-wp__chick",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chick, { happy: g.tone === "lit" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "kr-wp__fish",
					style: { "--cols": g.count <= 5 ? g.count : g.count <= 12 ? Math.ceil(g.count / 2) : 10 },
					children: Array.from({ length: g.count }, (_, f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: `kr-wp__f${g.arrive ? " kr-wp__f--arrive" : ""}`,
						style: { "--i": f },
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fish, {}), g.counted && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "kr-wp__count",
							children: f + 1
						})]
					}, f))
				}),
				g.label && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "kr-wp__label",
					children: g.label
				})
			]
		}, i));
	});
	const total = groups.reduce((sum, g) => sum + g.count, 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `kr-wp${total > 12 ? " kr-wp--small" : ""}`,
		"aria-hidden": "true",
		children: parts
	});
}
//#endregion
//#region src/games/korora/Goes.tsx
/**
* Today's challenge at Penguin Pairs: ten goes with Two-Shoes at the mirror pool (docs/KORORA-PLAN.md).
*
*  - A double: fish land on the rock and the still pool shows the same fish upside down. How many fish now?
*  - A near double (level 5, 6 + 7): the rock's fish and the water's, with one extra fish in the water. How many fish?
*  - A half: a pile of fish to share fairly between the two chicks. How many does each chick get?
*  - Fair or not (gold days, R9, FairPile.tsx): a real pile of 6 to 20 fish; the child shares it into two bowls, two fish at a time,
*    then picks Fair or One left over. Hint after the second wrong pick: the fish pair off. Bella counts one bowl.
*
* The support James chose (4 Nov 2026), all in this screen:
*  - help that follows the child, fact by fact (maths review R6, each go's `h` from shared/korora/round.ts): a fact still
*    new shows a clear reflection with each fish joined to its mirror fish and shares halves out one by one; then a
*    faint, rippled reflection and the pile only; then the words only. A go with no `h` (a round saved before R6) shows
*    the calendar's help for the round: bronze days full, silver faint, gold none. The teacher's setting still wins;
*  - mistakes that teach (maths review R5, shared/kit/mistakes.ts): every wrong stone of a double or a half is a real
*    mistake (shared/korora/round.ts). The first wrong tap of a go greys that stone out and shows the mistake's picture
*    with a line (WhyPicture.tsx). The second stops the free taps: "Let's look together", the full picture and Bella
*    explaining the whole go, counting the fish. Then "Now you try one like it": a sister go (a neighbouring number of the same kind, the child's own
*    help level, nothing pointed at, never sent). A right stone on it sends the first go's right pick instead; a wrong one shows why, then
*    the first go comes back with its right stone pointed at. Without a sister, the same go comes back with every stone in a new order and the hand points after two wrong taps. Fair or
*    not keeps its old wobble and "Try again!" (R9);
*  - fish sit in rows of five, like a ten-frame, a short row lined up on the left (James, 4 Nov 2026);
*  - tap a fish to count it (doubles), or to give it to a chick (halves and fair or not);
*  - a double comes just before its half, with the same fish (the rules put them together);
*  - after three goes in a row with a wrong first tap, the full pictures come back for the rest of the round (not
*    saved), with a line that says so once. The teacher's "off" keeps them away;
*  - "Hear it again" reads the question again.
* None of this changes what counts: the taps are replayed by the server, which records the first pick of each fact.
*/
var RIGHT_MS = 1600;
var WOBBLE_MS = 500;
var SHARE_MS = 320;
/** How long a wrong stone on the sister shows its why-line, before the first go's right stone is pointed at. */
var SISTER_WHY_MS = 2600;
/** A new order for the same stones: never the order they were in, when there is another. */
function reordered(items) {
	for (let tries = 0; tries < 8; tries++) {
		const out = [...items];
		for (let i = out.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[out[i], out[j]] = [out[j], out[i]];
		}
		if (out.some((x, i) => x !== items[i])) return out;
	}
	return [...items].reverse();
}
/** The ids of a go's fish in the order they are counted: the rock's then the water's (doubles), or the pile's. */
var fishIdsOf = (go) => go.kind === "double" || go.kind === "near" ? [...Array.from({ length: go.n }, (_, i) => `r${i}`), ...Array.from({ length: go.n + (go.kind === "near" ? 1 : 0) }, (_, i) => `w${i}`)] : Array.from({ length: go.n }, (_, i) => `p${i}`);
/** The two choices of fair or not: 1 fair, 0 one left over. */
var fairLabel = (n) => n === 1 ? WORDS.fair : WORDS.tooMany;
/** A tiny picture of a choice: two bowls with the same fish, or two bowls and one fish on its own. */
function FairIcon({ fair }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "kr-fairicon",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "kr-fairicon__bowl",
				children: "🐟🐟"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "kr-fairicon__bowl",
				children: "🐟🐟"
			}),
			!fair && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "kr-fairicon__alone",
				children: "🐟"
			})
		]
	});
}
/** Fish in rows of five, like a ten-frame: [5, 5, 2] for 12. */
var rowsOf = (n) => Array.from({ length: Math.ceil(n / 5) }, (_, r) => Math.min(5, n - r * 5));
function Goes({ round, help, setting = "fade", scenery, friend, guide = false, seen, onSeen, sound, say, onDone }) {
	const goes = (0, import_react.useMemo)(() => showRound(round), [round]);
	const [taps, setTaps] = (0, import_react.useState)([]);
	const [at, setAt] = (0, import_react.useState)(0);
	const [phase, setPhase] = (0, import_react.useState)("ask");
	const [wobble, setWobble] = (0, import_react.useState)(null);
	/** Wrong taps on this go, for the streak and (fair or not) the hand. */
	const [wrongs, setWrongs] = (0, import_react.useState)(0);
	/** The go's place in the two-tap flow (shared/kit/mistakes.ts). */
	const [flow, setFlow] = (0, import_react.useState)(NEW_GO);
	/** The stones tapped wrong on this go, greyed out until "Now you try", and the last one's mistake, shown with its line. */
	const [greyed, setGreyed] = (0, import_react.useState)([]);
	const [why, setWhy] = (0, import_react.useState)(null);
	/** The stones in a new order for "Now you try". */
	const [redoOrder, setRedoOrder] = (0, import_react.useState)(null);
	/** "Now you try one like it": the sister go (local only, never in `taps`, nothing on it marked) and the child's one wrong stone on it. */
	const [sister, setSister] = (0, import_react.useState)(null);
	/** After a wrong stone on the sister: the first go's right stone is pointed at, so nobody is stuck. */
	const [stuck, setStuck] = (0, import_react.useState)(false);
	const { look, start: startLook, skip: skipLook } = useLookTogether(say);
	/** Goes in a row with a wrong first tap, and whether the full pictures have come back for the round. */
	const [streak, setStreak] = (0, import_react.useState)(0);
	const [boost, setBoost] = (0, import_react.useState)(false);
	/** Set when the boost has just begun and its line is still to be said, after the line for the wrong tap. */
	const backLine = (0, import_react.useRef)(false);
	/** Fish tapped (or counted with Bella), in order: their count shows on them. */
	const [counted, setCounted] = (0, import_react.useState)([]);
	/** Fish given to each chick, by their place in the pile. */
	const [shared, setShared] = (0, import_react.useState)([]);
	/** Fair or not (R9): the pile is shared out (the choices wait for that), and the pairing-off hint after the second wrong choice. */
	const [sorted, setSorted] = (0, import_react.useState)(false);
	const [pairHint, setPairHint] = (0, import_react.useState)(false);
	/** The guided first go's hand: on the rock's fish, then the water's, then the right number. */
	const [guideStep, setGuideStep] = (0, import_react.useState)(0);
	const since = (0, import_react.useRef)(Date.now());
	/** When this go appeared, for the note the teacher's Students tab counts. */
	const goShown = (0, import_react.useRef)(Date.now());
	/** Set by the first tap on this question, so the end of its read-aloud no longer restarts the clock. */
	const tappedYet = (0, import_react.useRef)(false);
	const timers = (0, import_react.useRef)([]);
	const heading = (0, import_react.useRef)(null);
	const later = (ms, f) => timers.current.push(window.setTimeout(f, ms));
	const clearTimers = () => {
		timers.current.forEach((t) => window.clearTimeout(t));
		timers.current = [];
	};
	(0, import_react.useEffect)(() => clearTimers, []);
	const base = goes[Math.min(at, goes.length - 1)];
	const go = sister ? sister.go : base;
	const kinds = useSeenKinds(seen, onSeen);
	/** A kind not yet seen gets its demo before the first go of it (never in a redo: it is marked seen when it ends). */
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
	const line = goLine(go, guided, !sister && followsItsDouble(round.goes, at));
	const helpAt = (i) => helpWithSetting(round.goes[i]?.h ?? help, setting, {
		always: "full",
		off: "none"
	});
	const ownHelp = helpAt(at);
	const shown = boost && setting !== "off" || flow.phase === "look" ? "full" : ownHelp;
	const mirror = go.kind === "double" || go.kind === "near";
	const mustDeal = (0, import_react.useMemo)(() => go.kind === "half" && (ownHelp === "full" || boost && setting !== "off"), [at, goes]);
	const lookLine = go.kind === "near" ? WORDS.lookNear(go.n) : go.kind === "double" ? WORDS.lookDouble(go.n) : WORDS.lookHalf(go.n);
	const lookIds = mirror ? fishIdsOf(go) : fishIdsOf(go).filter((_, i) => i % 2 === 0);
	/** Reads the question, and starts the answer clock once it has been heard. */
	function readGo(alive) {
		say(line, () => {
			if (alive() && !tappedYet.current) since.current = Date.now();
			if (alive() && go.kind === "near" && shown !== "none") say(WORDS.nearMirror(go.n));
		});
	}
	(0, import_react.useEffect)(() => {
		if (at === 0) heading.current?.focus();
		let live = true;
		tappedYet.current = false;
		since.current = Date.now();
		goShown.current = Date.now();
		if (!(DEMO_KINDS.includes(go.kind) && !kinds.has(go.kind))) readGo(() => live);
		setGuideStep(0);
		if (guided) {
			later(1800, () => setGuideStep(1));
			later(3600, () => setGuideStep(2));
		}
		return () => {
			live = false;
		};
	}, [at, goes]);
	(0, import_react.useEffect)(() => {
		if (demo.playing) {
			demoWas.current = true;
			return;
		}
		if (!demoWas.current) return;
		demoWas.current = false;
		tappedYet.current = false;
		since.current = Date.now();
		readGo(() => true);
	}, [demo.playing]);
	/** Shares the rest of the pile out, one each in turn. */
	function shareAll(n, wait = 0) {
		for (let i = 0; i < n; i++) later(wait + i * SHARE_MS, () => setShared((s) => s.includes(i) || s.length >= n ? s : [...s, i]));
	}
	/** The second wrong tap of a go: Bella explains the whole go with the full picture, then the same go is asked again. */
	function lookTogether() {
		setWhy(null);
		setCounted([]);
		if (go.kind === "half") shareAll(go.n, 1e3);
		startLook({
			anchor: 0,
			steps: mirror ? go.answer : go.n / 2,
			openingLine: WORDS.lookTogether,
			fillLine: lookLine,
			onEnd: () => {
				setFlow((f) => stepGo(f, "lookDone"));
				setGreyed([]);
				const sis = sisterGo(round, at, go);
				setSister(sis ? {
					go: sis,
					wrong: null
				} : null);
				setRedoOrder(sis ? null : reordered(go.choices));
				setCounted([]);
				setShared([]);
				since.current = Date.now();
				say(WORDS.nowTry, () => say(sis ? goLine(sis, false, false) : line));
			}
		});
	}
	/** A tap on the sister. Never saved or sent: a right one ends the go with the FIRST go's right pick, which is what the server replays. */
	function pickSister(s, n) {
		if (s.wrong !== null) return;
		tappedYet.current = true;
		if (n === s.go.answer) {
			const now = Date.now();
			const next = [...taps, {
				pick: base.answer,
				ms: now - since.current
			}];
			since.current = now;
			setTaps(next);
			rightTap(next, n);
			return;
		}
		setSister({
			go: s.go,
			wrong: n
		});
		setGreyed([n]);
		setWobble(n);
		if (sound) playSound("tap");
		later(WOBBLE_MS, () => setWobble(null));
		const kind = s.go.wrongs.find((x) => x.n === n)?.kind;
		if (kind) {
			setWhy({
				n,
				kind,
				tap: taps.length
			});
			say(whyLine(s.go, kind));
		} else say(WORDS.countOneBowl);
		later(SISTER_WHY_MS, () => {
			setSister(null);
			setWhy(null);
			setGreyed([]);
			setCounted([]);
			setShared([]);
			setStuck(true);
		});
	}
	function pick(n) {
		if (phase !== "ask" || look || demo.playing || flow.phase === "look" || greyed.includes(n)) return;
		if (sister) return pickSister(sister, n);
		tappedYet.current = true;
		const now = Date.now();
		const next = [...taps, {
			pick: n,
			ms: now - since.current
		}];
		since.current = now;
		setTaps(next);
		const first = wrongs === 0;
		if (n !== go.answer) {
			const w = wrongs + 1;
			setWrongs(w);
			if (first) {
				const s = streak + 1;
				setStreak(s);
				if (s >= 3 && !boost && setting !== "off") {
					setBoost(true);
					if (goes.some((_, i) => i >= at && helpAt(i) !== "full")) backLine.current = true;
				}
			}
			setWobble(n);
			if (sound) playSound("tap");
			later(WOBBLE_MS, () => setWobble(null));
			const kind = go.wrongs.find((x) => x.n === n)?.kind;
			if (!kind) {
				const line = w === 2 ? WORDS.pairOff : WORDS.countOneBowl;
				if (w === 2) setPairHint(true);
				if (backLine.current) say(line, () => say(WORDS.picturesBack));
				else say(line);
				backLine.current = false;
				return;
			}
			const after = stepGo(flow, "wrong");
			setFlow(after);
			setGreyed((g) => [...g, n]);
			if (after.phase === "look") lookTogether();
			else {
				setWhy({
					n,
					kind,
					tap: next.length
				});
				if (backLine.current) say(whyLine(go, kind), () => say(WORDS.picturesBack));
				else say(whyLine(go, kind));
				backLine.current = false;
			}
			return;
		}
		if (first) setStreak(0);
		rightTap(next, n);
	}
	/** The go is right: the line, the rest of the pile shared out, then the next go (or the end). */
	function rightTap(next, n) {
		if (DEMO_KINDS.includes(go.kind) && !kinds.has(go.kind)) kinds.mark([go.kind]);
		noteQuestion({
			spot: "Penguin pairs",
			skipped: false,
			ms: Date.now() - goShown.current
		});
		setFlow(stepGo(flow, "right"));
		setWhy(null);
		clearTimers();
		setPhase("right");
		setGuideStep(2);
		const bowl = Math.floor(go.n / 2);
		say(go.kind === "fair" ? go.answer === 1 ? WORDS.fairYes(bowl) : WORDS.oddYes(bowl) : WORDS.yes(n));
		if (sound) playSound("badge");
		if (!mirror && go.kind !== "fair") shareAll(go.n);
		const wait = mirror ? RIGHT_MS : go.kind === "fair" ? 4800 + bowl * 450 : Math.max(RIGHT_MS, go.n * SHARE_MS + 600);
		later(wait, () => {
			if (at + 1 >= goes.length) {
				setPhase("done");
				later(600, () => onDone(next));
			} else {
				setAt(at + 1);
				setPhase("ask");
				setWrongs(0);
				setGreyed([]);
				setRedoOrder(null);
				setCounted([]);
				setShared([]);
				setSorted(false);
				setPairHint(false);
				setSister(null);
				setStuck(false);
			}
		});
	}
	/** Tapping a fish: count it (doubles), or give it to the next chick (halves, fair or not) on days the pile shows. */
	function tapFish(id, pileIndex) {
		if (pileIndex !== void 0) {
			if (phase !== "ask" || look) return;
			if (mustDeal) {
				const rest = Array.from({ length: go.n }, (_, i) => i).filter((i) => !shared.includes(i));
				if (rest.length >= 2) setShared([
					...shared,
					rest[0],
					rest[1]
				]);
			} else setShared((s) => s.includes(pileIndex) ? s : [...s, pileIndex]);
			if (sound) playSound("tap");
			return;
		}
		setCounted((c) => c.includes(id) ? c.filter((x) => x !== id) : [...c, id]);
	}
	const dealing = mustDeal && shared.length < go.n;
	const locked = !stuck && (go.kind === "fair" && phase === "ask" && !sorted || dealing && phase === "ask");
	(0, import_react.useEffect)(() => {
		if (mustDeal && !look && phase === "ask" && shared.length >= go.n) {
			tappedYet.current = true;
			since.current = Date.now();
		}
	}, [shared.length]);
	const hand = !sister && (go.kind === "fair" ? wrongs >= 3 && sorted : flow.phase === "redo" && flow.wrong >= 4);
	const lookCounted = look ? lookIds.slice(0, look.filled) : counted;
	const pointAt = phase === "ask" && !look && !sister && (guided && guideStep === 2 || hand || stuck) ? go.answer : null;
	const made = at + (phase === "ask" ? 0 : 1);
	const pose = phase === "right" || phase === "done" ? mirror ? "gulp" : "cheer" : "wait";
	const style = { ...backFor(scenery) };
	if (demo.playing && demoKind) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `kr-play kr-pool--${scenery}`,
		style,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "kr-sr",
				tabIndex: -1,
				ref: heading,
				children: WORDS.demoTitle
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "kr-top",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "kr-progress",
					"aria-label": WORDS.goesDone(made, 10),
					children: Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i < made ? "kr-pip kr-pip--done" : "kr-pip" }, i))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoScene, {
				kind: demoKind,
				step: demo.step,
				friend
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoBar, {
				prefix: "kr",
				skipLabel: WORDS.skip,
				canSkip: demo.canSkip,
				onSkip: demo.skip
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `kr-play kr-pool--${scenery}`,
		style,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "kr-sr",
				tabIndex: -1,
				ref: heading,
				children: WORDS.pickNumber
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "kr-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "kr-progress",
					"aria-label": WORDS.goesDone(made, 10),
					children: Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i < made ? "kr-pip kr-pip--done" : "kr-pip" }, i))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "kr-button",
					disabled: look !== null,
					onClick: () => say(line),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "👂"
						}),
						" ",
						WORDS.hearAgain
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "kr-ask",
				"aria-live": "polite",
				children: go.kind === "fair" ? `${go.n} fish. Is it fair?` : go.parts.join(" ")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "kr-scene",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `kr-scene__friend${mirror ? "" : " kr-scene__friend--low"}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
						friend,
						pose
					})
				}), mirror ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mirror, {
					go,
					help: shown,
					phase,
					counted: lookCounted,
					guide: guided && phase === "ask" ? guideStep : null,
					onFish: tapFish
				}) : go.kind === "fair" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FairPile, {
					go,
					help: shown,
					phase,
					hint: pairHint && !sister,
					sound,
					onSorted: setSorted
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share, {
					go,
					help: shown,
					phase,
					counted: lookCounted,
					shared,
					deal: mustDeal && !look && flow.phase !== "look",
					onFish: tapFish
				})]
			}, `${at}${sister ? "s" : stuck ? "b" : ""}`),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "kr-answer",
				children: [
					why && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShowWhy, {
						prefix: "kr",
						tapKey: why.tap,
						picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WhyPicture, {
							go,
							kind: why.kind
						}),
						line: whyLine(go, why.kind)
					}),
					look && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookTogether, {
						prefix: "kr",
						title: WORDS.lookTogether,
						picture: null,
						line: lookLine,
						skipLabel: WORDS.goOn,
						canSkip: look.canSkip,
						onSkip: skipLook
					}),
					flow.phase === "redo" && !why && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NowYouTry, {
						prefix: "kr",
						line: WORDS.nowTry
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `kr-choices${go.kind === "fair" ? " kr-choices--fair" : ""}${locked ? " kr-choices--wait" : ""}`,
						role: "group",
						"aria-label": WORDS.pickNumber,
						children: (redoOrder ?? go.choices).map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: `kr-choice${wobble === n ? " kr-choice--wobble" : ""}${phase !== "ask" && n === go.answer ? " kr-choice--right" : ""}${n === pointAt ? " kr-choice--pointed" : ""}${greyed.includes(n) ? " kr-choice--grey" : ""}`,
							disabled: greyed.includes(n) || locked || sister !== null && sister.wrong !== null,
							onClick: () => pick(n),
							"aria-label": `${go.kind === "fair" ? fairLabel(n) : n}${n === pointAt ? `, ${WORDS.guideHere}` : ""}`,
							children: [go.kind === "fair" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "kr-choice__words",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FairIcon, { fair: n === 1 }),
									" ",
									fairLabel(n)
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pebble, {
								metal: "grey",
								value: n
							}), n === pointAt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "kr-hand",
								"aria-hidden": "true",
								children: "👆"
							})]
						}, `${at}-${n}`))
					})
				]
			})
		]
	});
}
/** The made-up go of a "Show me first" demo: the same pictures and stones as a real go, with nothing to tap. */
function DemoScene({ kind, step, friend }) {
	const { go, steps } = DEMOS[kind];
	const target = steps[step]?.target;
	const mirror = kind === "near";
	const ids = fishIdsOf(go);
	const counted = kind === "near" ? step === 1 ? ids.slice(0, 2 * go.n) : step >= 2 ? ids : [] : kind === "half" && step >= 2 ? ids.filter((_, i) => i % 2 === 0) : [];
	const [dealt, setDealt] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (kind !== "half" || step < 1) return;
		const t = window.setInterval(() => setDealt((d) => Math.min(go.n, d + 1)), 140);
		return () => window.clearInterval(t);
	}, [
		kind,
		step,
		go.n
	]);
	const shared = Array.from({ length: kind === "half" ? step >= 2 ? go.n : dealt : 0 }, (_, i) => i);
	const noop = () => void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "kr-ask",
			children: kind === "fair" ? `${go.n} fish. Is it fair?` : go.parts.join(" ")
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "kr-scene kr-demoscene",
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: `kr-scene__friend${mirror ? "" : " kr-scene__friend--low"}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
					friend,
					pose: step >= 2 ? "cheer" : "wait"
				})
			}), mirror ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mirror, {
				go,
				help: "full",
				phase: "ask",
				counted,
				guide: null,
				onFish: noop
			}) : kind === "fair" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FairPile, {
				go,
				help: "full",
				phase: "ask",
				hint: step >= 1,
				sound: false,
				onSorted: noop
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share, {
				go,
				help: "full",
				phase: "ask",
				counted,
				shared,
				deal: false,
				onFish: noop
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "kr-answer",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `kr-choices${kind === "fair" ? " kr-choices--fair" : ""}`,
				role: "group",
				"aria-label": WORDS.pickNumber,
				children: go.choices.map((n) => {
					const pointed = target === "card" && n === go.answer;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: true,
						className: `kr-choice${pointed ? " kr-choice--pointed" : ""}`,
						"aria-label": `${kind === "fair" ? fairLabel(n) : n}`,
						children: [kind === "fair" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "kr-choice__words",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FairIcon, { fair: n === 1 }),
								" ",
								fairLabel(n)
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pebble, {
							metal: "grey",
							value: n
						}), pointed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "kr" })]
					}, n);
				})
			})
		})
	] });
}
/** A tappable fish, with its count when counted. */
function FishSpot({ id, counted, onTap, className = "", style }) {
	const n = counted.indexOf(id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `kr-fish${n >= 0 ? " kr-fish--counted" : ""} ${className}`,
		style,
		onClick: onTap,
		"aria-hidden": "true",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fish, {}), n >= 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "kr-fish__count",
			children: n + 1
		})]
	});
}
/** A double: the fish on the rock, the still water, and their reflection upside down (clear, faint or gone). */
function Mirror({ go, help, phase, counted, guide, onFish }) {
	const rows = rowsOf(go.n);
	const lastRow = rows.length - 1;
	const reflection = help !== "none" || phase !== "ask" ? help === "none" ? "full" : help : null;
	let idx = 0;
	const rock = rows.map((count, r) => {
		const start = idx;
		idx += count;
		return {
			r,
			count,
			start
		};
	});
	const near = go.kind === "near" && !!reflection;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "kr-mirror",
		children: [
			near && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "kr-sr",
				children: WORDS.nearMirror(go.n)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `kr-rock${guide === 0 ? " kr-guide" : ""}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "kr-rows",
					children: rock.map(({ r, count, start }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kr-row",
						children: [Array.from({ length: count }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FishSpot, {
							id: `r${start + i}`,
							counted,
							onTap: () => onFish(`r${start + i}`),
							className: help === "full" ? "kr-fish--linked" : ""
						}, i)), near && r === lastRow && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "kr-fish kr-fish--gap",
							"aria-hidden": "true"
						})]
					}, r))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `kr-water${reflection ? ` kr-water--${reflection}` : ""}${guide === 1 ? " kr-guide" : ""}`,
				children: [reflection && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "kr-rows",
					children: [...rock].reverse().map(({ r, count, start }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "kr-row kr-row--mirror",
						children: [Array.from({ length: count }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FishSpot, {
							id: `w${start + i}`,
							counted,
							onTap: () => onFish(`w${start + i}`),
							className: "kr-fish--mirror"
						}, i)), near && r === lastRow && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FishSpot, {
							id: `w${go.n}`,
							counted,
							onTap: () => onFish(`w${go.n}`),
							className: "kr-fish--extra"
						})]
					}, r))
				}), !reflection && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "kr-water__ripple",
					"aria-hidden": "true"
				})]
			})
		]
	});
}
/** A half, or fair or not: the pile of fish, and the two chicks each with the fish they have been given. */
function Share({ go, help, phase, counted, shared, deal, onFish }) {
	const pileShown = help !== "none" || phase !== "ask" || shared.length > 0;
	const left = shared.filter((_, i) => i % 2 === 0);
	const right = shared.filter((_, i) => i % 2 === 1);
	const still = Array.from({ length: go.n }, (_, i) => i).filter((i) => !shared.includes(i));
	const dealing = deal && phase === "ask" && still.length > 0;
	const nest = (items, happy, side) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `kr-nest kr-nest--${side}${dealing ? " kr-nest--next" : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "kr-chick",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chick, { happy })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "kr-nest__fish kr-rows",
			children: rowsOf(items.length).map((count, r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "kr-row kr-row--small",
				children: items.slice(r * 5, r * 5 + count).map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FishSpot, {
					id: `p${i}`,
					counted,
					onTap: () => onFish(`p${i}`)
				}, i))
			}, r))
		})]
	});
	const done = phase !== "ask" && still.length <= 1;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "kr-share",
		children: [
			nest(left, done, "left"),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "kr-pile",
				children: [pileShown ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "kr-rows",
					children: rowsOf(still.length).map((count, r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "kr-row",
						children: still.slice(r * 5, r * 5 + count).map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FishSpot, {
							id: `p${i}`,
							counted,
							onTap: () => onFish(`p${i}`, i),
							className: done ? "kr-fish--left-over" : ""
						}, i))
					}, r))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "kr-basket",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "kr-basket__num",
						children: go.n
					})
				}), pileShown && phase === "ask" && shared.length === 0 && (deal || help !== "full") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "kr-tip",
					children: deal ? WORDS.tapToDeal : WORDS.tapToShare
				})]
			}),
			nest(right, done, "right")
		]
	});
}
//#endregion
//#region src/games/korora/KororaGame.tsx
/**
* Penguin Pairs (docs/KORORA-PLAN.md): each day, ten goes of doubles and halves with Two-Shoes the penguin. Each day's
* first finish changes one magic stepping stone across the water (bronze, then silver, then gold); each crossing wins a
* pair of dancing shoes (bronze, silver, then dazzling gold after thirty days), and then a new friend comes to a fresh
* pool. The screens only show what the backend says. Copied from Hop's Glow-worm Pond.
*/
/** This game talks unless it's turned off: most of its players can't read yet. Remembered on this device. */
var VOICE_KEY = "korora-voice";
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
function KororaGame({ backend, onExit, onOpenWeka, extra }) {
	const [state, setState] = (0, import_react.useState)(null);
	const [screen, setScreen] = (0, import_react.useState)({ kind: "loading" });
	const [failed, setFailed] = (0, import_react.useState)(null);
	const fail = (0, import_react.useCallback)((e) => setFailed(e instanceof KororaError ? e.message : WORDS.wentWrong), []);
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
			lastPebbleDay: result.lastPebbleDay,
			level: result.level
		});
		setScreen({
			kind: "finish",
			result
		});
		if (soundOn) playSound(result.goldenFish ? "win" : "badge");
	}, fail);
	let body;
	if (failed) body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "kr-message",
		children: failed
	});
	else if (!state || screen.kind === "loading") body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "kr-message",
		children: "…"
	});
	else if (screen.kind === "play") {
		const pool = poolAfter(state.daysDone);
		body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Goes, {
			round: screen.round,
			help: pool.help,
			setting: state.help,
			scenery: pool.today,
			friend: pool.friend,
			guide: state.daysDone === 0 && state.lastPebbleDay === null,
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
		onOpenWeka,
		onNext: () => setScreen({ kind: "home" })
	});
	else body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Home, {
		state,
		say: voice.say,
		onPlay: play
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "kr-root kr-root--cover",
		ref: rootRef,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "kr-bar kit-ph-bar",
				children: [
					onExit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "kr-button",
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
						className: "kr-button",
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
						className: "kr-button",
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "kr-button" })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TurnPhoneCard, { want: "landscape" }),
			body,
			extra?.({ reload })
		]
	});
}
function Home({ state, say, onPlay }) {
	const pool = poolAfter(state.daysDone);
	const name = FRIEND_NAMES[pool.friend];
	const doneToday = state.lastPebbleDay === state.today;
	const title = pool.day === 0 && pool.fish > 0 ? WORDS.nextFriend(name) : WORDS.wants(name);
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
		className: "kr-home kit-ph-home",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pool, {
			scenery: pool.today,
			pebbles: pool.pebbles.map((metal) => ({ metal })),
			friend: pool.friend,
			pose: "wait",
			at: pool.day % 10 - 1,
			shoes: pool.today
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "kr-panel kit-ph-panel",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					tabIndex: -1,
					ref: heading,
					children: title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "kr-day",
					children: WORDS.dayCount(Math.min(pool.day + 1, DAYS_PER_FISH))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NextPartChip, {
					noun: WORDS.part,
					done: doneToday,
					onHear: say
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "kr-chip",
					children: WORDS.level(state.level)
				}),
				doneToday && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: WORDS.doneToday }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--play kr-play-button kit-ph-go",
					"data-key": "enter",
					onClick: onPlay,
					children: doneToday ? WORDS.playAgain : WORDS.play
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shelf, {
					gold: pool.fish,
					best: pool.shoes
				})
			]
		})]
	});
}
/** The dancing shoes won so far: every pair of gold ones, and the best pair at this pool. */
function Shelf({ gold, best }) {
	if (!gold && !best) return null;
	const label = [gold ? WORDS.goldShoesWon(gold) : null, best ? WORDS.shoesName(best) : null].filter(Boolean).join(", ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "kr-shelf",
		"aria-label": label,
		children: [Array.from({ length: gold }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "kr-shelf__shoes",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DancingShoes, { metal: "gold" })
		}, i)), best && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "kr-shelf__shoes",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DancingShoes, { metal: best })
		})]
	});
}
/**
* A stepping stone changes colour, or, at the end of a crossing, a pair of dancing shoes is won. With near doubles secure
* and Weka on for the class, the "what's next" card (R8) follows: its line is read after the finish line, and its button
* opens Weka.
*/
function Finish({ result, say, onOpenWeka, onNext }) {
	const pool = poolAfter(result.goldenFish ? result.daysDone - 1 : result.daysDone);
	const pebbles = result.goldenFish ? Array.from({ length: 10 }, () => ({
		metal: "gold",
		glow: true
	})) : pool.pebbles.map((metal, i) => ({
		metal,
		glow: i === result.pebbleChanged
	}));
	const changed = result.pebbleChanged === null ? null : pebbles[result.pebbleChanged].metal;
	const name = FRIEND_NAMES[pool.friend];
	const won = result.shoesWon;
	const band = finishBand(result.firstRight ?? 5);
	const opening = WORDS.how[band];
	const tail = won ? null : changed ? WORDS.pebbleTurned(changed) : WORDS.doneToday;
	const main = tail === null ? WORDS.shoesWon(won, name) : `${opening} ${tail}`;
	const up = result.level !== result.levelBefore ? result.level : null;
	const line = finishLine(tail === null ? [main, opening] : [opening, tail], band === "tricky", up);
	const [wekaOn, setWekaOn] = (0, import_react.useState)(result.topSecure && onOpenWeka ? null : false);
	(0, import_react.useEffect)(() => {
		if (wekaOn !== null) return;
		let current = true;
		fetchWekaEnabled().then((v) => current && setWekaOn(v), () => current && setWekaOn(false));
		return () => {
			current = false;
		};
	}, [wekaOn]);
	const card = wekaOn === true;
	const sayThen = (0, import_react.useCallback)((text, onEnd) => say(text, onEnd ?? (card ? () => say(WORDS.whatsNext) : void 0)), [say, card]);
	const at = won ? 10 : result.pebbleChanged ?? pool.day % 10 - 1;
	const scenery = result.goldenFish ? "gold" : won ? won : pool.today;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `kr-home kit-ph-home${won ? " kr-home--prize" : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pool, {
			scenery,
			pebbles,
			friend: pool.friend,
			pose: "cheer",
			at,
			shoes: won ? null : pool.today
		}), wekaOn !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(WhatsNext, {
			prefix: "kr",
			game: "korora",
			wearMe: result.goldenFish,
			title: main,
			spoken: line,
			note: up ? WORDS.levelUp(up) : null,
			buttonLabel: "OK",
			say: sayThen,
			onNext,
			children: [
				won && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "kr-chip",
					children: opening
				}),
				band === "tricky" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "kr-chip",
					children: WORDS.trickyChip
				}),
				won && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `kr-prize kr-prize--${won}`,
					role: "img",
					"aria-label": WORDS.shoesName(won),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DancingShoes, { metal: won })
				}),
				card && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "kr-next-game",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: WORDS.whatsNext }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--play",
						onClick: onOpenWeka,
						children: WORDS.tryWeka
					})]
				})
			]
		})]
	});
}
//#endregion
//#region src/games/korora/KororaPlay.tsx
/**
* Penguin Pairs in the hub, on the school's `korora` server function (src/data/korora.ts). The preview plays the same
* screens on the browser-only trial backend instead.
*/
function KororaPlay() {
	const navigate = useNavigate();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KororaGame, {
		backend: liveKorora,
		onExit: () => navigate("/"),
		onOpenWeka: () => navigate("/weka")
	});
}
//#endregion
export { KororaPlay };

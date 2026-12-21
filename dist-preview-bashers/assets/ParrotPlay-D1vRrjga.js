import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound } from "./AchievementPop-DOZROv5k.js";
import { $r as WORDS, ei as numWord } from "./registry-CrLE76EO.js";
import { o as noteQuestion } from "./questionLog-BICzmRF_.js";
import { c as stepGo, r as NEW_GO } from "./juniorClasses-Dg4bTUHZ.js";
import { a as liveParrot, b as FRIEND_NAMES, c as balance, d as redoCards, f as showRound, g as DAYS_PER_BELL, h as tiltOf, l as isStoneGo, m as slipOfPick, p as sisterGo, s as ParrotError, u as levelFor, v as ropeAfter } from "./parrot-C0nQcUrK.js";
import { n as TurnPhoneCard, t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak, t as canReadAloud } from "./speech-B5eBjngU.js";
import { a as kiwi_default, i as owl_default, n as parrot_sit_default, o as duck_default, r as parrot_cheer_default, t as robin_default } from "./robin-QeHVh126.js";
import { l as useNavigate } from "./hooks-DndnuZ8k.js";
import { c as useKindDemo, f as WhatsNext, g as HearAgain, l as useSeenKinds, m as PointingHand, o as useGameKeys, p as useGuidedFirstGo, s as DemoBar, u as FirstTimeTip } from "./kit-Bej5Vtz7.js";
import { t as NextPartChip } from "./NextPartChip-0HNYeQW8.js";
import { i as useLookTogether, n as NowYouTry, r as ShowWhy, t as LookTogether } from "./ShowWhy-BVCRGQs-.js";
import { t as finishBand } from "./finishBand-GQLJKZdA.js";
//#region src/games/parrot/art/paint/back/home-800.webp?url
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var home_800_default = new URL("home-800-CjsCXvln.webp", import.meta.url).href;
//#endregion
//#region src/games/parrot/art/paint/back/home.webp?url
var home_default = new URL("home-CjCGUZ80.webp", import.meta.url).href;
//#endregion
//#region src/games/parrot/art/paint/rope/bell.webp?url
var bell_default = new URL("bell-BWwNr79f.webp", import.meta.url).href;
//#endregion
//#region src/games/parrot/art/paint/rope/bronze.webp?url
var bronze_default = new URL("bronze-BopfIuSw.webp", import.meta.url).href;
//#endregion
//#region src/games/parrot/art/paint/rope/bud.webp?url
var bud_default = new URL("bud-CqvFcoqj.webp", import.meta.url).href;
//#endregion
//#region src/games/parrot/art/paint/rope/golden-bell.webp?url
var golden_bell_default = new URL("golden-bell-DLKmivcN.webp", import.meta.url).href;
//#endregion
//#region src/games/parrot/art/paint/rope/silver.webp?url
var silver_default = new URL("silver-Bdld7ag9.webp", import.meta.url).href;
//#endregion
//#region src/games/parrot/art/paint/seesaw/heap.webp?url
var heap_default = new URL("heap-Bx68643M.webp", import.meta.url).href;
//#endregion
//#region src/games/parrot/art/paint/seesaw/orange.webp?url
var orange_default = new URL("orange-FNzxJCxW.webp", import.meta.url).href;
//#endregion
//#region src/games/parrot/art/paint/seesaw/pivot.webp?url
var pivot_default = new URL("pivot-D23kgAGt.webp", import.meta.url).href;
//#endregion
//#region src/games/parrot/art/paint/seesaw/plank.webp?url
var plank_default = new URL("plank-C3j7DOhA.webp", import.meta.url).href;
//#endregion
//#region src/games/parrot/art/paint/seesaw/stone.webp?url
var stone_default = new URL("stone-S3gvfUEk.webp", import.meta.url).href;
//#endregion
//#region src/games/parrot/art.tsx
var import_jsx_runtime = require_jsx_runtime();
var FILES = /* #__PURE__ */ Object.assign({
	"./art/paint/back/home-800.webp": home_800_default,
	"./art/paint/back/home.webp": home_default,
	"./art/paint/friends/duck.webp": duck_default,
	"./art/paint/friends/kiwi.webp": kiwi_default,
	"./art/paint/friends/owl.webp": owl_default,
	"./art/paint/friends/parrot-cheer.webp": parrot_cheer_default,
	"./art/paint/friends/parrot-sit.webp": parrot_sit_default,
	"./art/paint/friends/robin.webp": robin_default,
	"./art/paint/rope/bell.webp": bell_default,
	"./art/paint/rope/bronze.webp": bronze_default,
	"./art/paint/rope/bud.webp": bud_default,
	"./art/paint/rope/golden-bell.webp": golden_bell_default,
	"./art/paint/rope/silver.webp": silver_default,
	"./art/paint/seesaw/heap.webp": heap_default,
	"./art/paint/seesaw/orange.webp": orange_default,
	"./art/paint/seesaw/pivot.webp": pivot_default,
	"./art/paint/seesaw/plank.webp": plank_default,
	"./art/paint/seesaw/stone.webp": stone_default
});
var paint = (path) => FILES[`./art/paint/${path}.webp`];
/** The home and finish background (a snowy tarn), as CSS variables. Nothing if it is not painted. */
function sceneStyle() {
	const full = paint("back/home");
	if (!full) return void 0;
	return {
		"--pr-back": `url(${full})`,
		"--pr-back-small": `url(${paint("back/home-800") ?? full})`
	};
}
var LOOKS = {
	parrot: {
		body: "#5b9a3a",
		belly: "#a6d06a",
		wing: "#3e7a2a",
		beak: "#4a4a4a",
		bill: "hook",
		crest: "#f08a24"
	},
	robin: {
		body: "#8a6a4a",
		belly: "#e2552e",
		wing: "#6a4e34",
		beak: "#3a3a3a",
		bill: "point"
	},
	kiwi: {
		body: "#8b6b4a",
		belly: "#a98a64",
		wing: "#6e5236",
		beak: "#e8d29a",
		bill: "long"
	},
	duck: {
		body: "#f4f1e6",
		belly: "#ffffff",
		wing: "#cfd8dc",
		beak: "#f5a623",
		bill: "flat"
	},
	owl: {
		body: "#9a7048",
		belly: "#e9d9b8",
		wing: "#6b4a2c",
		beak: "#f0b429",
		bill: "point",
		tufts: true,
		bigEyes: true
	}
};
function Bill({ look, open }) {
	const f = look.beak;
	switch (look.bill) {
		case "hook": return open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M64 28 Q82 26 76 42 Q72 36 64 36 Z M64 38 Q74 38 72 46 Q68 44 64 42 Z",
			fill: f
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M64 28 Q82 28 76 46 Q72 38 63 38 Z",
			fill: f
		});
		case "long": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M64 32 L96 44 L64 38 Z",
			fill: f,
			stroke: "#8a6a2c",
			strokeWidth: "0.8"
		});
		case "flat": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
			cx: "73",
			cy: "38",
			rx: "11",
			ry: "5",
			fill: f
		});
		default: return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M64 30 L78 36 L64 40 Z",
			fill: f
		});
	}
}
/** A bird of the see-saw: Parrot, or one of the friends. */
function Bird({ friend, pose = "sit" }) {
	const look = LOOKS[friend];
	const raised = pose === "cheer";
	const src = paint(friend === "parrot" ? `friends/parrot-${pose === "sit" ? "sit" : "cheer"}` : `friends/${friend}`);
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: `pr-bird pr-bird--${pose} pr-bird--painted`,
		src,
		alt: "",
		draggable: false
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: `pr-bird pr-bird--${pose}`,
		viewBox: "0 0 100 100",
		role: "img",
		"aria-label": FRIEND_NAMES[friend],
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M30 80 L14 96 L38 90 Z",
				fill: look.wing
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "50",
				cy: "62",
				rx: "24",
				ry: "28",
				fill: look.body
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "53",
				cy: "68",
				rx: "14",
				ry: "20",
				fill: look.belly
			}),
			raised ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M30 62 Q10 40 14 22 Q32 34 38 56 Z",
				fill: look.wing
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M70 62 Q90 40 86 22 Q68 34 62 56 Z",
				fill: look.wing
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "36",
				cy: "64",
				rx: "9",
				ry: "17",
				fill: look.wing,
				transform: "rotate(8 36 64)"
			}),
			friend === "parrot" && !raised && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M30 70 Q36 82 42 70 Z",
				fill: "#f08a24"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "50",
				cy: "32",
				r: "17",
				fill: look.body
			}),
			look.crest && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M44 16 L40 4 L50 12 L54 2 L58 14 Z",
				fill: look.crest
			}),
			look.tufts && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M36 20 L34 6 L46 16 Z M64 20 L66 6 L54 16 Z",
				fill: look.wing
			}),
			look.bigEyes ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "43",
					cy: "31",
					r: "8",
					fill: "#fff"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "58",
					cy: "31",
					r: "8",
					fill: "#fff"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "44",
					cy: "31",
					r: "4",
					fill: "#111"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "59",
					cy: "31",
					r: "4",
					fill: "#111"
				})
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "55",
				cy: "29",
				r: "5.5",
				fill: "#fff"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "56.5",
				cy: "29",
				r: "2.8",
				fill: "#111"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bill, {
				look,
				open: pose === "laugh"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M42 90 L40 99 M58 90 L60 99",
				stroke: "#e08a24",
				strokeWidth: "3",
				strokeLinecap: "round"
			})
		]
	});
}
/** Parrot or a friend, sized by its box, with the name for screen readers (the picture alone is not read). */
function Friend({ friend, pose = "sit" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `pr-friend pr-friend--${pose}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bird, {
			friend,
			pose
		})
	});
}
var ANGLE = {
	left: -8,
	level: 0,
	right: 8,
	rest: 0
};
var INK = "#1b2340";
var STEP = 15;
var GROUP_GAP = 8;
var PLANK_Y = 166;
var widthOf = (item) => item.t === "stones" ? Math.min(5, Math.max(item.n, 1)) * STEP : 40;
function StonePile({ n, tint = "a" }) {
	const src = paint(tint === "a" ? "seesaw/stone" : "seesaw/orange");
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: Array.from({ length: n }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("image", {
		href: src,
		x: i % 5 * STEP - .5,
		y: -(Math.floor(i / 5) * 12 + 13),
		width: "16",
		height: "13.1",
		style: { filter: "contrast(1.12) drop-shadow(0 0.5px 0.4px rgb(20 20 30 / 0.6))" }
	}, i)) });
	const fills = tint === "a" ? [
		"#9a958c",
		"#aaa59b",
		"#8a867d"
	] : [
		"#e0914c",
		"#ee9f5a",
		"#cf8340"
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: Array.from({ length: n }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
		cx: i % 5 * STEP + 7,
		cy: -(Math.floor(i / 5) * 12 + 7),
		r: "6.4",
		fill: fills[i % 3],
		stroke: INK,
		strokeWidth: "0.8"
	}, i)) });
}
function Block({ label, kind }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M13 -34 Q20 -44 27 -34",
			stroke: INK,
			strokeWidth: "2",
			fill: "none"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "1",
			y: "-34",
			width: "38",
			height: "34",
			rx: "6",
			fill: kind === "weight" ? "#f4c20d" : kind === "pending" ? "#ffd9a8" : "rgb(255 253 245 / 0.85)",
			stroke: INK,
			strokeWidth: "2",
			strokeDasharray: kind === "minus" || kind === "gap" ? "5 3" : void 0
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
			x: "20",
			y: "-11",
			textAnchor: "middle",
			fontSize: label.length > 2 ? 15 : 20,
			fontWeight: "900",
			fill: INK,
			fontFamily: "system-ui, sans-serif",
			children: label
		})
	] });
}
/** How wide a pan's things are, from the first one's left edge to the last one's right edge. */
var rowWidth = (items) => items.reduce((w, item) => w + widthOf(item), 0) + GROUP_GAP * Math.max(0, items.length - 1);
/** Where the pans' things sit: the left side starts this far in from the left end, the right side ends as far in from the right end. */
var PAN_IN = 34;
var SAW_WIDTH = 440;
function PanItems({ items, from }) {
	let x = from;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: items.map((item, i) => {
		const at = x;
		x += widthOf(item) + GROUP_GAP;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
			transform: `translate(${at} ${PLANK_Y})`,
			children: [
				item.t === "stones" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StonePile, {
					n: item.n,
					tint: item.tint
				}),
				item.t === "weight" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Block, {
					label: String(item.n),
					kind: "weight"
				}),
				item.t === "minus" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Block, {
					label: `−${item.n}`,
					kind: "minus"
				}),
				item.t === "gap" && (item.fill === void 0 || item.fill === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Block, {
					label: "?",
					kind: "gap"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Block, {
					label: String(item.fill),
					kind: "pending"
				}))
			]
		}, i);
	}) });
}
/**
* The see-saw: a plank on a post, the pans at its ends. It tips (left end down, right end down) or lies flat. The post says
* what is true: "=" only when the plank is level, "?" when nothing is judged yet (it rests on two props), nothing when it tips.
*/
function SeeSaw({ left, right, tilt, label = "A see-saw", className = "", wobble = false, focus = null, close = false, zoom = 1 }) {
	const style = {
		transform: `rotate(${ANGLE[tilt]}deg)`,
		transformOrigin: "220px 172px"
	};
	const plank = paint("seesaw/plank");
	const pivot = paint("seesaw/pivot");
	const painted = Boolean(plank && pivot);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: `pr-saw ${className}${wobble ? " pr-saw--wobble" : ""}`,
		viewBox: close ? "0 76 440 174" : "0 60 440 190",
		role: "img",
		"aria-label": label,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "220",
				cy: "236",
				rx: "120",
				ry: "9",
				fill: "rgb(0 0 0 / 0.15)"
			}),
			painted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("image", {
				href: pivot,
				x: "190",
				y: "184",
				width: "60",
				height: "52",
				preserveAspectRatio: "none"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
				points: "192,232 248,232 220,174",
				fill: "#7a5a34",
				stroke: INK,
				strokeWidth: "2"
			}),
			(tilt === "level" || tilt === "rest") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: "220",
				y: "226",
				textAnchor: "middle",
				fontSize: "26",
				fontWeight: "900",
				fill: "#fff",
				stroke: painted ? INK : void 0,
				strokeWidth: painted ? 5 : void 0,
				paintOrder: "stroke",
				fontFamily: "system-ui, sans-serif",
				children: tilt === "level" ? "=" : "?"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				className: `pr-saw__props${tilt === "rest" ? "" : " pr-saw__props--gone"}`,
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "30",
					y: "182",
					width: "16",
					height: "52",
					rx: "5",
					fill: "#7a5a34",
					stroke: INK,
					strokeWidth: "2"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "394",
					y: "182",
					width: "16",
					height: "52",
					rx: "5",
					fill: "#7a5a34",
					stroke: INK,
					strokeWidth: "2"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				className: "pr-saw__plank",
				style,
				children: [
					painted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("image", {
						href: plank,
						x: "12",
						y: "164",
						width: "416",
						height: "24",
						preserveAspectRatio: "none"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "18",
							y: "166",
							width: "404",
							height: "14",
							rx: "7",
							fill: "#c9954d",
							stroke: INK,
							strokeWidth: "2"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "26",
							y: "160",
							width: "190",
							height: "8",
							rx: "4",
							fill: "#e6c98e",
							stroke: INK,
							strokeWidth: "1.5"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "224",
							y: "160",
							width: "190",
							height: "8",
							rx: "4",
							fill: "#e6c98e",
							stroke: INK,
							strokeWidth: "1.5"
						})
					] }),
					focus && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						className: "pr-saw__focus",
						x: focus === "left" ? 16 : 228,
						y: "80",
						width: SAW_WIDTH / 2 - 24,
						height: "84",
						rx: "14",
						fill: "#ffe27a",
						fillOpacity: "0.55",
						stroke: "#f4c20d",
						strokeWidth: "3"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
						transform: `translate(${PAN_IN} ${PLANK_Y}) scale(${zoom}) translate(-34 -166)`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanItems, {
							items: left,
							from: PAN_IN
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
						transform: `translate(406 ${PLANK_Y}) scale(${zoom}) translate(-406 -166)`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanItems, {
							items: right,
							from: 406 - rowWidth(right)
						})
					})
				]
			}),
			!painted && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "220",
				cy: "173",
				r: "6",
				fill: "#f4c20d",
				stroke: INK,
				strokeWidth: "2"
			})
		]
	});
}
/** The heap of stones to take from. */
function StoneHeap() {
	const src = paint("seesaw/heap");
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "pr-heap pr-heap--painted",
		src,
		alt: "",
		"aria-hidden": "true",
		draggable: false
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		className: "pr-heap",
		viewBox: "0 0 112 76",
		"aria-hidden": "true",
		children: [
			[20, 60],
			[44, 60],
			[68, 60],
			[92, 60],
			[32, 42],
			[56, 42],
			[80, 42],
			[44, 24],
			[68, 24],
			[56, 8]
		].map(([x, y], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: x + 4,
			cy: y + 8,
			r: "11",
			fill: [
				"#9a958c",
				"#aaa59b",
				"#8a867d"
			][i % 3],
			stroke: INK,
			strokeWidth: "1.5"
		}, i))
	});
}
/** A tiny see-saw for the three true or false cards. */
function TipGlyph({ dir }) {
	const deg = ANGLE[dir] * 2.2;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "pr-glyph",
		viewBox: "0 0 80 50",
		"aria-hidden": "true",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
			points: "30,48 50,48 40,32",
			fill: "#7a5a34",
			stroke: INK,
			strokeWidth: "2"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
			style: {
				transform: `rotate(${deg}deg)`,
				transformOrigin: "40px 32px"
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "6",
					y: "28",
					width: "68",
					height: "8",
					rx: "4",
					fill: "#c9954d",
					stroke: INK,
					strokeWidth: "2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "16",
					cy: "20",
					r: "7",
					fill: "#9a958c",
					stroke: INK,
					strokeWidth: "1.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "64",
					cy: "20",
					r: "7",
					fill: "#9a958c",
					stroke: INK,
					strokeWidth: "1.5"
				})
			]
		})]
	});
}
var METAL_FILL = {
	bronze: ["#d98b4a", "#8a4f1c"],
	silver: ["#dfe5ec", "#8d97a5"],
	gold: ["#ffd23f", "#b88a00"]
};
/** One shiny thing on the rope: a green bud, or a bell in bronze, silver or gold. */
function Shiny({ metal, glow = false }) {
	const src = paint(metal === "bud" ? "rope/bud" : metal === "gold" ? "rope/bell" : `rope/${metal}`);
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `pr-shiny pr-shiny--${metal}${glow ? " pr-shiny--glow" : ""}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src,
			alt: "",
			"aria-hidden": "true",
			draggable: false
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `pr-shiny pr-shiny--${metal}${glow ? " pr-shiny--glow" : ""}`,
		children: metal === "bud" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 40 56",
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M20 8 C6 20 8 44 20 50 C32 44 34 20 20 8 Z",
				fill: "#8fb04a",
				stroke: "#4a5d1f",
				strokeWidth: "2"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M20 14 L20 46",
				stroke: "#4a5d1f",
				strokeWidth: "1.5"
			})]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 40 56",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "20",
					cy: "7",
					r: "4",
					fill: "none",
					stroke: METAL_FILL[metal][1],
					strokeWidth: "2.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M20 10 C8 10 9 30 5 42 L35 42 C31 30 32 10 20 10 Z",
					fill: METAL_FILL[metal][0],
					stroke: METAL_FILL[metal][1],
					strokeWidth: "2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M13 18 Q12 30 10 38",
					stroke: "#fff",
					strokeOpacity: "0.6",
					strokeWidth: "2.5",
					fill: "none",
					strokeLinecap: "round"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "20",
					cy: "47",
					r: "4.5",
					fill: METAL_FILL[metal][1]
				})
			]
		})
	});
}
/** Parrot's bell rope: the ten shiny things, five to a row. */
function BellRope({ things, glowAt = null }) {
	const changed = things.filter((t) => t.metal !== "bud").length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pr-rope",
		role: "img",
		"aria-label": `${changed} of ${things.length} shiny things changed`,
		children: things.map((t, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "pr-rope__spot",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shiny, {
				metal: t.metal,
				glow: i === glowAt
			})
		}, i))
	});
}
/** The Golden Bell, the shiniest thing of all. */
function GoldenBell() {
	const src = paint("rope/golden-bell");
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "pr-golden pr-golden--painted",
		src,
		alt: "The Golden Bell",
		draggable: false
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "pr-golden",
		viewBox: "0 0 120 140",
		role: "img",
		"aria-label": "The Golden Bell",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "60",
				cy: "12",
				r: "9",
				fill: "none",
				stroke: "#b88a00",
				strokeWidth: "5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M60 20 C24 20 28 70 12 106 L108 106 C92 70 96 20 60 20 Z",
				fill: "#ffd23f",
				stroke: "#b88a00",
				strokeWidth: "4",
				strokeLinejoin: "round"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M40 40 Q36 76 28 98",
				stroke: "#fff",
				strokeOpacity: "0.7",
				strokeWidth: "7",
				fill: "none",
				strokeLinecap: "round"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "8",
				y: "104",
				width: "104",
				height: "12",
				rx: "6",
				fill: "#f2b800",
				stroke: "#b88a00",
				strokeWidth: "4"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "60",
				cy: "126",
				r: "12",
				fill: "#b88a00"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M96 22 l4 -10 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 Z",
				fill: "#fff6b0"
			})
		]
	});
}
//#endregion
//#region src/games/parrot/demo.ts
var DEMO_KINDS = ["tf", "sub"];
var base = {
	v: 0,
	l: 5,
	gs: 1
};
var DEMOS = {
	tf: {
		key: "eqtf:10+1=4+3",
		go: {
			...base,
			key: "eqtf:10+1=4+3",
			kind: "tf",
			parts: [
				"10",
				"+",
				"1",
				"=",
				"4",
				"+",
				"3"
			],
			answer: 0,
			choices: [
				0,
				1,
				2
			],
			wrongs: [{
				n: 1,
				kind: "both"
			}, {
				n: 2,
				kind: "side"
			}],
			lg: [10, 1],
			rg: [4, 3]
		},
		steps: [
			{ line: "Watch. Is it the same on both sides?" },
			{
				line: `${numWord(10)} plus ${numWord(1)}. ${numWord(4)} plus ${numWord(3)}. The left side is heavier.`,
				target: "tip"
			},
			{
				line: "So it tips left.",
				target: "card"
			},
			{
				line: WORDS.nowTry,
				holdMs: 300,
				target: "card"
			}
		]
	},
	sub: {
		key: "eqsub:2=7-?",
		go: {
			...base,
			key: "eqsub:2=7-?",
			kind: "sub",
			parts: [
				"2",
				"=",
				"7",
				"−",
				"?"
			],
			answer: 5,
			choices: [
				3,
				4,
				5,
				6
			],
			wrongs: [
				{
					n: 3,
					kind: "near"
				},
				{
					n: 4,
					kind: "off1"
				},
				{
					n: 6,
					kind: "off1"
				}
			],
			lg: [2],
			rg: [7],
			gs: -1
		},
		steps: [
			{ line: `Watch. ${numWord(2)} is ${numWord(7)} take away how many?` },
			{
				line: `${numWord(7)} take away ${numWord(5)} leaves ${numWord(2)}. So the missing number is ${numWord(5)}.`,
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
//#region src/games/parrot/voiceLines.ts
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/parrot/";
var SAID = {
	"=": "is the same as",
	"+": "plus",
	"−": "take away",
	"?": "how many"
};
var cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/** An equation as words: ["8", "=", "5", "+", "?"] is "eight is the same as five plus how many". */
var sayParts = (parts) => parts.map((t) => /^\d+$/.test(t) ? numWord(Number(t)) : SAID[t] ?? t).join(" ");
/** The equation read aloud: levels 3 to 1, and "Hear it again". A true or false go adds the question. */
function eqLine(go) {
	if (go.kind !== "tf") return `${cap(sayParts(go.parts))}?`;
	const at = go.parts.indexOf("=");
	return `${cap(sayParts(go.parts.slice(0, at)))}. ${cap(sayParts(go.parts.slice(at + 1)))}. ${WORDS.promptTilt}`;
}
/** Level 0: the child reads the equation. */
var shortLine = (go) => go.kind === "tf" ? WORDS.promptTilt : WORDS.promptMissing;
/** What Bella says as a go starts, by its planned help level. Levels 5 and 4 (the stones) have no numbers. */
function askLine(go) {
	if (isStoneGo(go)) return go.l >= 5 ? WORDS.stoneLive : WORDS.stoneCheck;
	return go.l >= 1 ? eqLine(go) : shortLine(go);
}
var sum = (xs) => xs.reduce((s, n) => s + n, 0);
/** After a right answer: "Eight is five plus three." Never before the child has tapped. */
function modelLine(go) {
	if (go.kind === "tf") {
		const [a, b, c, d] = go.parts.filter((p) => /^\d+$/.test(p)).map(Number);
		const [l, r] = [sum(go.lg), sum(go.rg)];
		const tip = l === r ? "It is level." : l > r ? "It tips left." : "It tips right.";
		return `${cap(numWord(a))} plus ${numWord(b)} is ${numWord(l)}. ${cap(numWord(c))} plus ${numWord(d)} is ${numWord(r)}. ${tip}`;
	}
	if (go.kind === "miss") return `${cap(numWord(go.lg[0]))} is ${numWord(go.rg[0])} plus ${numWord(go.answer)}.`;
	return `${cap(sayParts(go.parts.map((p) => p === "?" ? String(go.answer) : p)))}.`;
}
/** Why a wrong card or count is wrong, then Bella's "Is it level yet?". */
var whyLine = (kind) => [WORDS.why(kind), WORDS.isLevel].join("\n");
function lookScript(go) {
	const [l, r] = [sum(go.lg), sum(go.rg)];
	const sides = [
		WORDS.sideHas(l),
		WORDS.sideHas(r),
		l === r ? WORDS.bothSame : WORDS.heavierDown
	];
	if (go.kind === "tf") return {
		fill: WORDS.lookFill,
		lines: sides,
		before: 3
	};
	const count = Array.from({ length: go.answer }, (_, i) => WORDS.countWord(i + 1));
	const action = go.answer > 0 ? [go.gs === -1 ? WORDS.takeOnes : WORDS.addOnes] : [];
	return {
		fill: WORDS.lookFill,
		lines: [
			...sides,
			...action,
			...count
		],
		before: 3 + action.length,
		end: [WORDS.nowLevel, modelLine(go)].join("\n")
	};
}
/** What the home screen says: who wants the see-saw level, and "come back tomorrow" once today's shiny thing has turned. */
var homeLine = (title, doneToday) => doneToday ? [title, WORDS.doneToday].join("\n") : title;
/** What the finish screen says: what happened, how the round went, then what changes next time. */
var finishLine = (main, how, next) => [
	main,
	how,
	next
].join("\n");
//#endregion
//#region src/games/parrot/Goes.tsx
/**
* Today's challenge at Parrot’s See-saw: ten goes, each an equation with a missing number that keeps the see-saw level
* (docs/plans/maths-review/new-games/N2-balance.md).
*
* Each go comes with its help level from the server: 5 stones with a live tilt (each stone placed tips the see-saw);
* 4 stones, the tilt only on Check; 3 numbered weights; 2 the equation and a small see-saw; 1 the equation and a Peek;
* 0 the equation only. A first wrong tap lifts that go's level by one, a second takes it to the top (levelFor), and three
* goes in a row with a wrong first tap keep the top level for the round. The answer is never shown or said before a right tap.
*
* Stone goes (levels 5 and 4 on the missing-number, swap and both-sides goes): the child adds stones to the empty pan
* from the heap, then presses Check; the pick sent is the stone count and the cards are not shown. Every other go
* is four cards (true or false: tips left, level, tips right).
*
* Mistakes that teach: the first wrong tap says why, with a small see-saw tipping with the slip's number placed; the
* second is "Let's look together" (Parrot counts both sides), then "Now you try one like it.": a sister go (same key, one number
* moved by 1 or 2, no marked card) that is local only. A right tap on it moves on; a wrong one says why once and goes back to
* the original go with its two cards, the right one marked. If no sister fits, the original go is asked again with two cards, the
* right one marked. The original go's right pick is what is sent, so the server's replay stays valid.
* Only a go's first tap is scored (play.ts), so a shown go is never a clean right. Only the picks are sent; the server replays them.
*/
var RIGHT_MS = 3800;
var WOBBLE_MS = 600;
var LAUGH_MS = 1400;
/** "Let's look together": at least this long per step (a child's pace, like Robin's berries), and how long the opening may take. */
var COUNT_MS = 1500;
var LOOK_START_MS = 6e3;
/** The guided first go: after this pause the hand points at the stone heap, then at Check. */
var GUIDE_MS = 3e3;
/** The equation's sides as weights: numbers are numbered blocks, a number after a take-away is a take-away block, "?" is the gap. */
function weightsOf(go, fill) {
	const [lt, rt] = [go.parts.slice(0, go.parts.indexOf("=")), go.parts.slice(go.parts.indexOf("=") + 1)];
	const side = (tokens) => {
		const items = [];
		let value = 0;
		tokens.forEach((t, i) => {
			if (t === "?") {
				items.push({
					t: "gap",
					fill
				});
				value += tokens[i - 1] === "−" ? -(fill ?? 0) : fill ?? 0;
			} else if (/^\d+$/.test(t)) {
				const n = Number(t);
				if (tokens[i - 1] === "−") {
					items.push({
						t: "minus",
						n
					});
					value -= n;
				} else {
					items.push({
						t: "weight",
						n
					});
					value += n;
				}
			}
		});
		return {
			items,
			value
		};
	};
	const [l, r] = [side(lt), side(rt)];
	return {
		left: l.items,
		right: r.items,
		value: [l.value, r.value]
	};
}
/** Which way the numbered see-saw leans with `n` in the gap. A true or false go has no gap: the lean is its own answer. */
function leanWith(go, n) {
	if (go.kind === "tf") return go.answer === 0 ? "left" : go.answer === 1 ? "level" : "right";
	const { value } = weightsOf(go, n);
	return value[0] === value[1] ? "level" : value[0] > value[1] ? "left" : "right";
}
/** The numbered see-saw for a go, with `fill` in the gap (null for empty). */
function Weights({ go, fill, tilt, className = "" }) {
	const { left, right } = weightsOf(go, fill);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeeSaw, {
		left,
		right,
		tilt,
		className
	});
}
/** The equation as written: "8 = 5 + ?", the gap filled once the go is right. */
function Equation({ go, fill, big }) {
	const tf = go.kind === "tf";
	const eq = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: `pr-eq${big ? " pr-eq--big" : ""}`,
		"aria-live": "polite",
		children: go.parts.map((t, i) => tf && t === "=" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: `pr-eq__op pr-eq__ask${fill === null ? "" : " pr-eq__glyph"}`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "pr-sr",
				children: WORDS.sameAs
			}), fill === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				children: "?"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TipGlyph, { dir: fill === 0 ? "left" : fill === 1 ? "level" : "right" })]
		}, i) : t === "?" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: `pr-eq__gap${fill === null ? "" : " pr-eq__gap--filled"}`,
			children: fill === null ? "?" : fill
		}, i) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: /^\d+$/.test(t) ? "pr-eq__num" : "pr-eq__op",
			children: t
		}, i))
	});
	if (!tf) return eq;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "pr-sameq",
		children: WORDS.sameQ
	}), eq] });
}
/** The weight of each pan written under it. */
function Totals({ go }) {
	const [l, r] = weightsOf(go, null).value;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "pr-totals",
		"aria-label": `${l} and ${r}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: l }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r })]
	});
}
/** The stones on the pans: the left side, and on the right what is there already, then the child's own stones. */
function StoneSaw({ go, placed, tilt, wobble }) {
	const left = go.lg.map((n) => ({
		t: "stones",
		n
	}));
	const right = go.rg.map((n) => ({
		t: "stones",
		n
	}));
	right.push(placed > 0 ? {
		t: "stones",
		n: placed,
		tint: "b"
	} : { t: "gap" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeeSaw, {
		left,
		right,
		tilt,
		wobble,
		label: WORDS.sawLabel
	});
}
/**
* "Let's look together", big and slow (lookScript): step 1 points at the left side and writes its stones, step 2 the right side,
* step 3 lets the see-saw tip, then (after the "add stones" line) one stone goes on, or comes off, the right side per step,
* the right side's sum written as it grows ("5 + 3"), until it is level. A true or false go tips at step 3 and stops there.
*/
function CountingSaw({ go, filled, before }) {
	const left = go.lg.map((n) => ({
		t: "stones",
		n
	}));
	const right = go.rg.map((n) => ({
		t: "stones",
		n
	}));
	const tf = go.kind === "tf";
	const added = tf ? 0 : Math.min(Math.max(0, filled - before), go.answer);
	if (go.gs === -1) right[0] = {
		t: "stones",
		n: go.rg[0] - added
	};
	else if (added > 0) right.push({
		t: "stones",
		n: added,
		tint: "b"
	});
	const tilt = filled < 3 ? "rest" : tf ? leanWith(go, 0) : tiltOf(go, added);
	const focus = filled === 1 ? "left" : filled === 2 ? "right" : null;
	const [l, r] = [go.lg.reduce((s, n) => s + n, 0), go.rg.reduce((s, n) => s + n, 0)];
	const widest = Math.max(rowWidth(left), rowWidth(tf || go.gs === -1 ? go.rg.map((n) => ({
		t: "stones",
		n
	})) : [...go.rg.map((n) => ({
		t: "stones",
		n
	})), {
		t: "stones",
		n: go.answer
	}]));
	const zoom = Math.min(1.6, 174 / widest);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pr-lookpic",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeeSaw, {
			left,
			right,
			tilt,
			focus,
			close: true,
			zoom,
			className: "pr-saw--look"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "pr-looktotals",
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: focus === "left" ? "pr-looktotals--on" : "",
				children: filled >= 1 ? l : ""
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: focus === "right" ? "pr-looktotals--on" : "",
				children: [filled >= 2 ? r : "", added > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", {
					className: "pr-looktotals__added",
					children: [go.gs === -1 ? " − " : " + ", added]
				})]
			})]
		})]
	});
}
/** The words under the big see-saw: the step's own line (the count shows as the sum, so it keeps the "add stones" line). */
function lookCaption(go, filled, before) {
	const { lines, fill } = lookScript(go);
	if (filled < 1) return fill;
	if (go.kind !== "tf" && filled > before && filled >= lines.length) return WORDS.nowLevel;
	return lines[Math.min(filled, before) - 1];
}
/** After a wrong tap: a small see-saw with the slip's number placed, tipping. A true or false go tips its own way, with the pan totals. */
function WhyPicture({ go, pick, kind }) {
	const tf = go.kind === "tf";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `pr-whypic pr-whypic--${kind}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Weights, {
			go,
			fill: tf ? null : pick,
			tilt: leanWith(go, tf ? 0 : pick),
			className: "pr-saw--small"
		}), tf && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Totals, { go })]
	});
}
/** The made-up go of a "Show me first" demo: the same pictures and cards as a real go, nothing to tap. */
function DemoScene({ kind, step, friend }) {
	const { go, steps } = DEMOS[kind];
	const target = steps[step]?.target;
	const tf = kind === "tf";
	const tilt = tf ? step >= 1 ? leanWith(go, 0) : "rest" : step >= 1 ? "level" : "rest";
	const fill = tf ? step >= 2 ? go.answer : null : step >= 1 ? go.answer : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pr-stage",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "pr-stage__friend",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
					friend,
					pose: "sit"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Weights, {
				go,
				fill: !tf && step >= 1 ? go.answer : null,
				tilt
			}),
			tf && step >= 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Totals, { go }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Equation, {
				go,
				fill,
				big: false
			})
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `pr-cards${tf ? " pr-cards--tf" : ""}`,
		role: "group",
		"aria-label": tf ? WORDS.pickTilt : WORDS.pickCard,
		children: go.choices.map((n) => {
			const pointed = target === "card" && n === go.answer;
			const label = tf ? [
				WORDS.tipsLeft,
				WORDS.level,
				WORDS.tipsRight
			][n] : String(n);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				disabled: true,
				className: `pr-choice${pointed ? " pr-choice--hint" : ""}`,
				"aria-label": label,
				children: [tf ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TipGlyph, { dir: n === 0 ? "left" : n === 1 ? "level" : "right" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pr-choice__word",
					children: label
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pr-choice__value",
					children: n
				}), pointed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "pr" })]
			}, n);
		})
	})] });
}
function Goes({ round, friend, guide = false, seen, onSeen, sound, say, onDone }) {
	const goes = (0, import_react.useMemo)(() => showRound(round), [round]);
	const [taps, setTaps] = (0, import_react.useState)([]);
	const [at, setAt] = (0, import_react.useState)(0);
	const [phase, setPhase] = (0, import_react.useState)("ask");
	/** The go's place in the two-tap flow (shared/kit/mistakes.ts). */
	const [flow, setFlow] = (0, import_react.useState)(NEW_GO);
	/** The last wrong pick's mistake, shown with its line until the next tap. */
	const [why, setWhy] = (0, import_react.useState)(null);
	const { look, start: startLook, skip: skipLook } = useLookTogether(say);
	const [lookBefore, setLookBefore] = (0, import_react.useState)(4);
	const [tapped, setTapped] = (0, import_react.useState)([]);
	/** The two cards of "Now you try" when there is no sister (and after a wrong tap on the sister), the right one among them. */
	const [redo, setRedo] = (0, import_react.useState)(null);
	/** The sister go of "Now you try one like it.": local only, never tapped into `taps`. */
	const [sis, setSis] = (0, import_react.useState)(null);
	const [placed, setPlaced] = (0, import_react.useState)(0);
	const [wobble, setWobble] = (0, import_react.useState)(null);
	const [peek, setPeek] = (0, import_react.useState)(false);
	/** Three goes in a row wrong at the first tap: the top level for the rest of the round. */
	const [struggle, setStruggle] = (0, import_react.useState)(false);
	const run = (0, import_react.useRef)(0);
	const [pose, setPose] = (0, import_react.useState)("sit");
	const since = (0, import_react.useRef)(Date.now());
	/** When this go appeared, for the question note. */
	const goAt = (0, import_react.useRef)(Date.now());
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
	const go = sis ?? base;
	const kinds = useSeenKinds(seen, onSeen);
	/** A kind that has not been seen yet gets its demo before the first go of it (never in a redo, never more than two a round). */
	const demoKind = DEMO_KINDS.includes(go.kind) && !kinds.has(go.kind) && phase === "ask" ? go.kind : null;
	const demo = useKindDemo({
		kind: demoKind,
		seen: kinds,
		mark: kinds.mark,
		steps: demoKind ? DEMOS[demoKind].steps : [],
		say
	});
	const demoWas = (0, import_react.useRef)(false);
	const guided = guide && at === 0;
	const guideHand = useGuidedFirstGo(guided, GUIDE_MS);
	const inRedo = flow.phase === "redo";
	const stones = isStoneGo(go) && !inRedo;
	const { level, peek: canPeekHere } = levelFor(go.l, flow.wrong, struggle, round.help);
	const peekOpen = peek || flow.wrong >= 1 && level <= 1;
	const cardLevel = inRedo ? 3 : level >= 3 ? 3 : level === 2 ? 2 : peekOpen ? 3 : level;
	const live = level >= 5;
	const asking = phase === "ask";
	const tilt = isStoneGo(go) ? tiltOf(go, placed) : "rest";
	(0, import_react.useEffect)(() => {
		if (at === 0) heading.current?.focus();
		let live_ = true;
		tappedYet.current = false;
		since.current = Date.now();
		goAt.current = Date.now();
		setPose("sit");
		setPeek(false);
		if (!(DEMO_KINDS.includes(go.kind) && !kinds.has(go.kind))) say(askLine(go), () => {
			if (live_ && !tappedYet.current) since.current = Date.now();
		});
		guideHand.stop();
		guideHand.start();
		return () => {
			live_ = false;
		};
	}, [at, goes]);
	(0, import_react.useEffect)(() => {
		if (demo.playing) {
			demoWas.current = true;
			return;
		}
		if (!demoWas.current) return;
		demoWas.current = false;
		since.current = Date.now();
		say(askLine(go), () => {
			if (!tappedYet.current) since.current = Date.now();
		});
	}, [demo.playing]);
	function nextGo(all) {
		clearTimers();
		noteQuestion({
			spot: "Parrot go",
			skipped: false,
			ms: Math.max(0, Date.now() - goAt.current - RIGHT_MS)
		});
		guideHand.stop();
		if (at + 1 < goes.length) {
			setAt(at + 1);
			setPhase("ask");
			setFlow(NEW_GO);
			setWhy(null);
			setTapped([]);
			setRedo(null);
			setSis(null);
			setPlaced(0);
			return;
		}
		setPhase("done");
		later(400, () => onDone(all));
	}
	/** A tap on the sister go: never recorded. Right sends the original go's right pick and moves on; wrong says why once and marks the original's right card. */
	function pickSister(s, n, now) {
		if (n === s.answer) {
			const next = [...taps, {
				pick: base.answer,
				ms: now - since.current
			}];
			since.current = now;
			setTaps(next);
			clearTimers();
			kinds.mark([base.kind]);
			setWhy(null);
			setPhase("right");
			setPose("cheer");
			run.current = flow.wrong > 0 ? run.current + 1 : 0;
			if (run.current >= 3) setStruggle(true);
			say(modelLine(s));
			if (sound) playSound("badge");
			later(RIGHT_MS, () => nextGo(next));
			return;
		}
		const kind = slipOfPick(s, n) ?? "near";
		setPose("laugh");
		if (sound) playSound("tap");
		later(LAUGH_MS, () => setPose("sit"));
		setWhy({
			pick: n,
			kind,
			go: s
		});
		setSis(null);
		setTapped([]);
		since.current = now;
		say(whyLine(kind));
	}
	function pick(n) {
		if (phase !== "ask" || look || demo.playing || tapped.includes(n)) return;
		tappedYet.current = true;
		guideHand.stop();
		const now = Date.now();
		if (sis) {
			pickSister(sis, n, now);
			return;
		}
		const next = [...taps, {
			pick: n,
			ms: now - since.current
		}];
		since.current = now;
		setTaps(next);
		if (n !== go.answer) {
			const after = stepGo(flow, "wrong");
			const nowTapped = [...tapped, n];
			setFlow(after);
			setTapped(nowTapped);
			setWobble(n);
			setPose("laugh");
			if (sound) playSound("tap");
			later(WOBBLE_MS, () => setWobble(null));
			later(LAUGH_MS, () => setPose("sit"));
			if (after.phase === "look") {
				setWhy(null);
				const two = redoCards(go, nowTapped);
				const sister = sisterGo(round, at, go);
				const script = lookScript(go);
				setLookBefore(script.before);
				startLook({
					anchor: 0,
					steps: script.lines.length,
					openingLine: WORDS.lookTogether,
					fillLine: script.fill,
					stepLine: (k) => script.lines[k - 1],
					stepMs: COUNT_MS,
					waitForVoice: true,
					countStartMs: LOOK_START_MS,
					endLine: script.end,
					onEnd: () => {
						setFlow((f) => stepGo(f, "lookDone"));
						setTapped([]);
						setRedo(two);
						setSis(sister);
						since.current = Date.now();
						say(WORDS.nowTry);
					}
				});
				return;
			}
			const kind = slipOfPick(go, n) ?? "near";
			setWhy({
				pick: n,
				kind
			});
			say(whyLine(kind));
			return;
		}
		clearTimers();
		kinds.mark([go.kind]);
		setWhy(null);
		setPhase("right");
		setPose("cheer");
		if (stones) setPlaced(n);
		run.current = flow.wrong > 0 ? run.current + 1 : 0;
		if (run.current >= 3) setStruggle(true);
		say(modelLine(go));
		if (sound) playSound("badge");
		later(RIGHT_MS, () => nextGo(next));
	}
	const addStone = () => {
		if (!asking || look || placed >= 20) return;
		setWhy(null);
		setPlaced(placed + 1);
	};
	const takeBack = () => {
		if (!asking || look || placed <= 0) return;
		setWhy(null);
		setPlaced(placed - 1);
	};
	const checkDisabled = !asking || look !== null || placed === 0 || tapped.includes(placed) || guided && balance(go, placed) !== 0;
	const target = balance(go, placed) === 0 ? "check" : "heap";
	const pointing = guideHand.pointing && asking && stones;
	const made = at + (phase === "ask" ? 0 : 1);
	const cards = inRedo && sis ? sis.choices : inRedo && redo ? redo : go.choices;
	const filled = phase === "right" ? go.answer : null;
	const rightTilt = go.kind === "tf" ? leanWith(go, 0) : "level";
	if (demo.playing && demoKind) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pr-play pr-scene",
		style: sceneStyle(),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "pr-sr",
				tabIndex: -1,
				ref: heading,
				children: WORDS.demoTitle
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pr-top",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pr-progress",
					"aria-label": WORDS.goesDone(made, 10),
					children: Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i < made ? "pr-pip pr-pip--done" : "pr-pip" }, i))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoScene, {
				kind: demoKind,
				step: demo.step,
				friend
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoBar, {
				prefix: "pr",
				skipLabel: WORDS.skip,
				canSkip: demo.canSkip,
				onSkip: demo.skip
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pr-play pr-scene",
		style: sceneStyle(),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "pr-sr",
				tabIndex: -1,
				ref: heading,
				children: go.kind === "tf" ? WORDS.pickTilt : stones ? WORDS.stoneCheck : WORDS.pickCard
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pr-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pr-progress",
					"aria-label": WORDS.goesDone(made, 10),
					children: Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i < made ? "pr-pip pr-pip--done" : "pr-pip" }, i))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HearAgain, {
					prefix: "pr",
					label: WORDS.hearAgain,
					onHear: () => say(eqLine(go))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pr-stage",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "pr-stage__friend",
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
							friend,
							pose
						})
					}),
					look ? null : phase === "right" ? stones ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoneSaw, {
						go,
						placed: go.answer,
						tilt: "level",
						wobble: false
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Weights, {
						go,
						fill: filled,
						tilt: rightTilt
					}) : stones ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoneSaw, {
						go,
						placed,
						tilt: live || why ? tilt : "rest",
						wobble: wobble !== null
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [cardLevel >= 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Weights, {
						go,
						fill: null,
						tilt: "rest",
						className: wobble !== null ? "pr-saw--wobble" : ""
					}), cardLevel === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Weights, {
						go,
						fill: null,
						tilt: "rest",
						className: "pr-saw--small"
					})] }),
					!stones && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Equation, {
						go,
						fill: filled,
						big: cardLevel <= 2
					}),
					phase === "right" && stones && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Equation, {
						go,
						fill: go.answer,
						big: false
					}),
					!stones && asking && canPeekHere && cardLevel <= 1 && !peekOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "pr-button pr-peek",
						onClick: () => setPeek(true),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "👀"
							}),
							" ",
							WORDS.peek
						]
					})
				]
			}, at),
			why && asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShowWhy, {
				prefix: "pr",
				tapKey: taps.length,
				picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WhyPicture, {
					go: why.go ?? go,
					pick: why.pick,
					kind: why.kind
				}),
				line: WORDS.why(why.kind)
			}),
			look && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookTogether, {
				prefix: "pr",
				title: WORDS.lookTogether,
				picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CountingSaw, {
					go,
					filled: look.filled,
					before: lookBefore
				}),
				line: lookCaption(go, look.filled, lookBefore),
				skipLabel: WORDS.goOn,
				canSkip: look.canSkip,
				onSkip: skipLook
			}),
			inRedo && !why && asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NowYouTry, {
				prefix: "pr",
				line: WORDS.nowTry
			}),
			look ? null : stones ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pr-stones",
				role: "group",
				"aria-label": WORDS.stonePan,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "pr-heapbtn",
						onClick: addStone,
						disabled: !asking || look !== null || placed >= 20,
						"aria-label": WORDS.addStone,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoneHeap, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "pr-heapbtn__plus",
								"aria-hidden": "true",
								children: "+1"
							}),
							pointing && target === "heap" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "pr" })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "pr-button pr-takeback",
						onClick: takeBack,
						disabled: !asking || look !== null || placed === 0,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "↩"
							}),
							" ",
							WORDS.takeBack
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "button button--play pr-check",
						onClick: () => pick(placed),
						disabled: checkDisabled,
						"aria-label": pointing && target === "check" ? `${WORDS.check}, ${WORDS.guideHere}` : WORDS.check,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "✓"
							}),
							" ",
							WORDS.check,
							pointing && target === "check" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "pr" })
						]
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `pr-cards${go.kind === "tf" ? " pr-cards--tf" : ""}`,
				role: "group",
				"aria-label": go.kind === "tf" ? WORDS.pickTilt : WORDS.pickCard,
				children: cards.map((n) => {
					const off = asking && tapped.includes(n) || !asking && n !== go.answer;
					const hint = inRedo && asking && !sis && n === go.answer;
					const label = go.kind === "tf" ? [
						WORDS.tipsLeft,
						WORDS.level,
						WORDS.tipsRight
					][n] : String(n);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: asking && (look !== null || tapped.includes(n)),
						className: `pr-choice${off ? " pr-choice--off" : ""}${wobble === n ? " pr-choice--wobble" : ""}${hint ? " pr-choice--hint" : ""}${!asking && n === go.answer ? " pr-choice--right" : ""}`,
						onClick: () => pick(n),
						"aria-label": hint ? `${label}, ${WORDS.guideHere}` : label,
						children: [go.kind === "tf" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TipGlyph, { dir: n === 0 ? "left" : n === 1 ? "level" : "right" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "pr-choice__word",
							children: label
						})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "pr-choice__value",
							children: n
						}), hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "pr" })]
					}, `${at}-${n}`);
				})
			})
		]
	});
}
//#endregion
//#region src/games/parrot/ParrotGame.tsx
/**
* Parrot’s See-saw (docs/plans/maths-review/new-games/N2-balance.md): each day, ten goes at keeping Parrot's see-saw level,
* finding the missing number in an equation. Each day's first finish turns one of ten shiny things on the bell rope (bud,
* then bronze, silver and gold); thirty days win the Golden Bell, and a friend gets a see-saw. The screens only show what
* the backend says. Built on the shape of Tūī’s Ten Tree.
*/
/** This game talks unless it's turned off: most of its players can't read yet. Remembered on this device. */
var VOICE_KEY = "parrot-voice";
var TIP_KEY = "parrot-tip-seen";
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
function ParrotGame({ backend, onExit, extra }) {
	const [state, setState] = (0, import_react.useState)(null);
	const [screen, setScreen] = (0, import_react.useState)({ kind: "loading" });
	const [failed, setFailed] = (0, import_react.useState)(null);
	const fail = (0, import_react.useCallback)((e) => setFailed(e instanceof ParrotError ? e.message : WORDS.wentWrong), []);
	const voice = useVoice();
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
			lastDay: result.lastDay,
			step: result.step,
			level: result.level
		});
		setScreen({
			kind: "finish",
			result
		});
		if (soundOn) playSound(result.goldenBell ? "win" : "badge");
	}, fail);
	const rootRef = (0, import_react.useRef)(null);
	useGameKeys(rootRef, screen.kind !== "play");
	let body;
	if (failed) body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "pr-message",
		children: failed
	});
	else if (!state || screen.kind === "loading") body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "pr-message",
		children: "…"
	});
	else if (screen.kind === "play") {
		const rope = ropeAfter(state.daysDone);
		body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Goes, {
			round: screen.round,
			friend: rope.friend,
			guide: state.daysDone === 0 && state.lastDay === null,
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
		className: "pr-root pr-root--cover",
		ref: rootRef,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pr-bar kit-ph-bar",
				children: [
					onExit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "pr-button",
						"data-key": "esc",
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
						className: "pr-button",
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
						className: "pr-button",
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "pr-button" })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TurnPhoneCard, { want: "landscape" }),
			body,
			extra?.({ reload })
		]
	});
}
/** The bell rope on the home and finish screens: ten shiny things, and whose see-saw it is. */
function Rope({ things, friend, glowAt = null, pose }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pr-ropebox pr-scene",
		style: sceneStyle(),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellRope, {
			things,
			glowAt
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "pr-ropebox__friend",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
				friend,
				pose
			})
		})]
	});
}
function readTipSeen() {
	try {
		return localStorage.getItem(TIP_KEY) === "yes";
	} catch {
		return false;
	}
}
function Home({ state, say, onPlay }) {
	const rope = ropeAfter(state.daysDone);
	const name = FRIEND_NAMES[rope.friend];
	const doneToday = state.lastDay === state.today;
	const title = rope.day === 0 && rope.bells > 0 ? WORDS.nextFriend(name) : WORDS.wants(name);
	const heading = (0, import_react.useRef)(null);
	const first = state.daysDone === 0 && state.lastDay === null;
	const [tipAt, setTipAt] = (0, import_react.useState)(() => first && !readTipSeen() ? 0 : null);
	const closeTip = () => {
		setTipAt(null);
		try {
			localStorage.setItem(TIP_KEY, "yes");
		} catch {}
	};
	(0, import_react.useEffect)(() => {
		heading.current?.focus();
		say(tipAt !== null ? WORDS.tip[tipAt] : homeLine(title, doneToday));
	}, [
		say,
		doneToday,
		title,
		tipAt
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pr-home kit-ph-home",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rope, {
			things: rope.things.map((metal) => ({ metal })),
			friend: rope.friend,
			pose: "sit"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pr-panel kit-ph-panel",
			children: [
				tipAt !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FirstTimeTip, {
					prefix: "pr",
					who: WORDS.tipName,
					face: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "pr-tip__face",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bird, { friend: "parrot" })
					}),
					say: WORDS.tip[tipAt],
					n: tipAt,
					of: WORDS.tip.length,
					inline: true,
					nextLabel: WORDS.tipNext,
					lastLabel: WORDS.tipLast,
					closeLabel: WORDS.tipClose,
					onNext: () => setTipAt(tipAt + 1),
					onClose: closeTip
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					tabIndex: -1,
					ref: heading,
					children: title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "pr-day",
					children: WORDS.dayCount(Math.min(rope.day + 1, DAYS_PER_BELL))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NextPartChip, {
					noun: WORDS.part,
					done: doneToday,
					onHear: say
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "pr-chip",
					children: WORDS.step(state.step)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--play pr-play-button kit-ph-go",
					"data-key": "enter",
					onClick: onPlay,
					children: doneToday ? WORDS.playAgain : WORDS.play
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "pr-button pr-hear-home",
					onClick: () => say(homeLine(title, doneToday)),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "👂"
						}),
						" ",
						WORDS.hearAgain
					]
				}),
				rope.bells > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "pr-shelf",
					"aria-label": WORDS.bellsWon(rope.bells),
					children: Array.from({ length: rope.bells }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "pr-shelf__bell",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoldenBell, {})
					}, i))
				})
			]
		})]
	});
}
/** A shiny thing changes colour, or, on the thirtieth day, the Golden Bell is won; and what changes next time. */
function Finish({ result, say, onNext }) {
	const rope = ropeAfter(result.goldenBell ? result.daysDone - 1 : result.daysDone);
	const things = result.goldenBell ? rope.things.map(() => ({ metal: "gold" })) : rope.things.map((metal) => ({ metal }));
	const changed = result.changed === null ? null : things[result.changed].metal;
	const name = FRIEND_NAMES[rope.friend];
	const main = result.goldenBell ? WORDS.goldenBell(name) : changed ? WORDS.thingTurned(changed) : WORDS.doneToday;
	const how = WORDS.how[finishBand(result.firstRight)];
	const next = result.step !== result.stepBefore ? WORDS.nextStep(result.step) : result.level < result.levelBefore ? WORDS.lessHelp : result.level > result.levelBefore ? WORDS.moreHelp : WORDS.sameAgain;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `pr-home kit-ph-home${result.goldenBell ? " pr-home--prize" : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rope, {
			things,
			friend: rope.friend,
			glowAt: result.changed,
			pose: "cheer"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(WhatsNext, {
			prefix: "pr",
			game: "parrot",
			wearMe: result.goldenBell,
			title: main,
			spoken: finishLine(main, how, next),
			buttonLabel: WORDS.ok,
			say,
			onNext,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "pr-chip",
					children: how
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "pr-chip",
					children: next
				}),
				result.goldenBell && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pr-prize",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoldenBell, {})
				})
			]
		})]
	});
}
//#endregion
//#region src/games/parrot/ParrotPlay.tsx
/**
* Parrot’s See-saw in the hub, on the school's `parrot` server function (src/data/parrot.ts). The preview plays the same
* screens on the browser-only trial backend instead.
*/
function ParrotPlay() {
	const navigate = useNavigate();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ParrotGame, {
		backend: liveParrot,
		onExit: () => navigate("/")
	});
}
//#endregion
export { ParrotPlay };

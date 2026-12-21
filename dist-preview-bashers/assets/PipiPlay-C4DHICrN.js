import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound } from "./AchievementPop-DOZROv5k.js";
import { o as noteQuestion } from "./questionLog-BICzmRF_.js";
import { c as stepGo, r as NEW_GO } from "./juniorClasses-Dg4bTUHZ.js";
import { n as fetchBeanstalkEnabled } from "./beanstalk-BHHGMMv-.js";
import { i as whyLine, n as WORDS, r as lookLine } from "./words-DYsI2Yp7.js";
import { a as livePipi, c as replay, d as parseKey, f as showGo, h as DAYS_PER_PEARL, l as wrongFirstRun, m as sisterGo, p as showRound, s as PipiError, u as LEVELS, v as beachAfter } from "./pipi-D23Pz7vQ.js";
import { n as TurnPhoneCard, t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak, t as canReadAloud } from "./speech-B5eBjngU.js";
import { l as useNavigate } from "./hooks-DndnuZ8k.js";
import { c as useKindDemo, f as WhatsNext, g as HearAgain, l as useSeenKinds, o as useGameKeys, s as DemoBar } from "./kit-Bej5Vtz7.js";
import { t as NextPartChip } from "./NextPartChip-0HNYeQW8.js";
import { i as useLookTogether, n as NowYouTry, r as ShowWhy, t as LookTogether } from "./ShowWhy-BVCRGQs-.js";
import { t as finishBand } from "./finishBand-GQLJKZdA.js";
import { n as paint, t as FRIEND_NAMES } from "./art-DVe_Ji0C.js";
//#region src/games/pipi/PipiArt.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var METAL = {
	sand: ["#ead2a4", "#d6b880"],
	bronze: ["#d38a4f", "#a8622f"],
	silver: ["#d9e1e8", "#9aa8b5"],
	gold: ["#f6c945", "#c9951a"]
};
/** One pipi: a little striped wedge shell with a face. Digging tips it into the sand; popping up and waving lifts its foot. */
function Pipi({ pose = "sit" }) {
	const art = paint(`pipi/pipi-${pose}`);
	if (art) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: `pp-pipi pp-pipi--${pose}`,
		src: art,
		alt: ""
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: `pp-pipi pp-pipi--${pose}`,
		viewBox: "0 0 60 50",
		"aria-hidden": "true",
		children: [
			(pose === "wave" || pose === "pop") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				className: "pp-pipi__foot",
				d: "M44 26 Q58 14 54 4",
				stroke: "#e98b7a",
				strokeWidth: "6",
				fill: "none",
				strokeLinecap: "round"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M6 40 Q4 16 30 8 Q56 16 54 40 Z",
				fill: "#c98b6b"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M8 38 Q7 18 30 11 Q53 18 52 38 Z",
				fill: "#f1c9a5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M16 36 Q15 22 30 14 M30 14 Q45 22 44 36 M30 14 L30 37",
				stroke: "#dca37f",
				strokeWidth: "2.5",
				fill: "none"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "5",
				y: "37",
				width: "50",
				height: "6",
				rx: "3",
				fill: "#b8775a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "23",
				cy: "27",
				r: "4",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "37",
				cy: "27",
				r: "4",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "23.5",
				cy: "27.5",
				r: "2",
				fill: "#2b2233"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "37.5",
				cy: "27.5",
				r: "2",
				fill: "#2b2233"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M25 33 Q30 37 35 33",
				stroke: "#2b2233",
				strokeWidth: "2",
				fill: "none",
				strokeLinecap: "round"
			})
		]
	});
}
/** Where a pipi dug in: a little heap of sand, with a dashed outline on bronze days and a faint one on silver days. */
function Hidden({ outline }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: `pp-hidden pp-hidden--${outline}`,
		viewBox: "0 0 60 50",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M2 46 Q30 30 58 46 Z",
				fill: "#d9bb83"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M8 46 Q30 34 52 46 Z",
				fill: "#e7cd99"
			}),
			outline !== "none" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				className: "pp-hidden__outline",
				d: "M8 40 Q7 18 30 11 Q53 18 52 40 Z",
				fill: "none",
				stroke: "#7a5a3a",
				strokeWidth: "2.5",
				strokeDasharray: "5 4"
			})
		]
	});
}
/** A number shell to tap: the painted sand shell (or a paper scallop) with its number drawn on it. */
function NumberShell({ value }) {
	const art = paint("shells/shell-sand");
	if (art) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "pp-shell pp-shell--painted",
		viewBox: "0 0 100 90",
		"aria-hidden": "true",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("image", {
			href: art,
			x: "0",
			y: "0",
			width: "100",
			height: "90",
			preserveAspectRatio: "xMidYMid meet"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
			x: "50",
			y: "54",
			textAnchor: "middle",
			className: "pp-shell__number",
			children: value
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "pp-shell",
		viewBox: "0 0 100 90",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M50 4 C82 4 98 30 94 60 L62 84 L38 84 L6 60 C2 30 18 4 50 4 Z",
				fill: "#e89a8c"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M50 9 C78 9 92 31 89 58 L60 79 L40 79 L11 58 C8 31 22 9 50 9 Z",
				fill: "#fbe3d6"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M50 12 L50 76 M50 12 L28 72 M50 12 L72 72 M50 12 L14 56 M50 12 L86 56",
				stroke: "#f3c6b4",
				strokeWidth: "3"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "40",
				y: "80",
				width: "20",
				height: "8",
				rx: "3",
				fill: "#c97b6e"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: "50",
				y: "58",
				textAnchor: "middle",
				className: "pp-shell__number",
				children: value
			})
		]
	});
}
/** One of the ten magic shells along the high-tide line. */
function MagicShell({ metal, glow = false }) {
	const art = paint(`shells/shell-${metal}`);
	const cls = `pp-magic pp-magic--${metal}${glow ? " pp-magic--glow" : ""}`;
	if (art) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: cls,
		src: art,
		alt: ""
	});
	const [face, edge] = METAL[metal];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: cls,
		viewBox: "0 0 60 54",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M30 3 C50 3 59 18 57 36 L38 50 L22 50 L3 36 C1 18 10 3 30 3 Z",
				fill: edge
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M30 7 C47 7 54 20 52 34 L36 46 L24 46 L8 34 C6 20 13 7 30 7 Z",
				fill: face
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M30 9 L30 44 M30 9 L18 42 M30 9 L42 42 M30 9 L10 32 M30 9 L50 32",
				stroke: edge,
				strokeWidth: "2",
				opacity: "0.6"
			})
		]
	});
}
/** The Golden Pearl, alone or on its cushion. */
function Pearl({ cushion = false }) {
	const art = paint(cushion ? "things/pearl-cushion" : "things/pearl");
	if (art) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "pp-pearl",
		src: art,
		alt: ""
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "pp-pearl",
		viewBox: "0 0 80 70",
		"aria-hidden": "true",
		children: [
			cushion && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "40",
				cy: "56",
				rx: "36",
				ry: "12",
				fill: "#c0392b"
			}),
			cushion && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "40",
				cy: "52",
				rx: "32",
				ry: "10",
				fill: "#e74c3c"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "40",
				cy: "34",
				r: "20",
				fill: "#d9a21a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "40",
				cy: "33",
				r: "17",
				fill: "#f7d35c"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "33",
				cy: "26",
				r: "5",
				fill: "#fff6c8"
			})
		]
	});
}
var FRIEND_COLOUR = {
	pipi: ["#f1c9a5", "#c98b6b"],
	korora: ["#6f86a8", "#3f5574"],
	tuatara: ["#8aa05a", "#5d7238"],
	weta: ["#a8673d", "#6e3f22"],
	kiwi: ["#9a7a55", "#6b5236"],
	tui: ["#3c5f6e", "#22394a"]
};
/** The beach's friend, big beside the sand. Pipi is a big pipi; the others are paper stand-ins until painted. */
function Friend({ friend, pose = "wait" }) {
	const art = paint(`friends/${friend}-${pose}`) ?? paint(`friends/${friend}-wait`);
	if (art) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: `pp-friend pp-friend--${pose}`,
		src: art,
		alt: FRIEND_NAMES[friend]
	});
	if (friend === "pipi") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `pp-friend pp-friend--${pose}`,
		role: "img",
		"aria-label": FRIEND_NAMES[friend],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pipi, { pose: pose === "wait" ? "sit" : "wave" })
	});
	const [body, edge] = FRIEND_COLOUR[friend];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: `pp-friend pp-friend--${pose}`,
		viewBox: "0 0 80 80",
		role: "img",
		"aria-label": FRIEND_NAMES[friend],
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "40",
				cy: "50",
				rx: "28",
				ry: "24",
				fill: edge
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "40",
				cy: "48",
				rx: "24",
				ry: "21",
				fill: body
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "40",
				cy: "56",
				rx: "13",
				ry: "10",
				fill: "#f6efe2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "31",
				cy: "40",
				r: "5",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "49",
				cy: "40",
				r: "5",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "31.5",
				cy: "40.5",
				r: "2.4",
				fill: "#2b2233"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "49.5",
				cy: "40.5",
				r: "2.4",
				fill: "#2b2233"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M36 48 L44 48 L40 53 Z",
				fill: "#e0a43a"
			}),
			pose !== "wait" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M66 46 Q78 34 72 22",
				stroke: edge,
				strokeWidth: "7",
				fill: "none",
				strokeLinecap: "round"
			})
		]
	});
}
//#endregion
//#region src/games/pipi/Beach.tsx
var BACK = {
	bronze: "back/morning",
	silver: "back/afternoon",
	gold: "back/sunset"
};
/** The scene's painted background, if it has been painted, as a CSS value. */
var backFor = (scenery) => {
	const src = paint(BACK[scenery]);
	return src ? { "--pp-back": `url("${src}")` } : {};
};
/** The paper layers drawn while there is no painted background. */
function PaperLayers() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pp-layers",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "pp-sun" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "pp-cloud pp-cloud--a" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "pp-cloud pp-cloud--b" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "pp-dune" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "pp-tree",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "pp-tree__trunk" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "pp-tree__top" })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "pp-sea" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "pp-wet" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "pp-sand" })
		]
	});
}
function Beach({ scenery, shells, friend, pose, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `pp-beach pp-scene--${scenery}`,
		style: backFor(scenery),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaperLayers, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pp-tideline",
				children: shells.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pp-tideline__spot",
					style: { ["--pp-i"]: i },
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MagicShell, {
						metal: s.metal,
						glow: s.glow
					})
				}, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "pp-beach__friend",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
					friend,
					pose
				})
			}),
			children
		]
	});
}
//#endregion
//#region src/games/pipi/demo.ts
var DEMO_KINDS = ["altogether", "twoTides"];
/** `target` 'shell': the hand points at the right shell. */
var DEMO_STEPS = {
	altogether: [
		{ line: "Watch. Some pipi are here, and some popped up." },
		{ line: "Count all of them together." },
		{
			line: "That is how many altogether. Tap its shell.",
			target: "shell"
		},
		{
			line: WORDS.nowTry,
			holdMs: 300,
			target: "shell"
		}
	],
	twoTides: [
		{ line: "Watch. Some pipi are showing. Then the tide comes in." },
		{ line: "Splash! The ones that popped up now show, and the others dig in." },
		{
			line: "Now count the pipi that are hiding. Tap their shell.",
			target: "shell"
		},
		{
			line: WORDS.nowTry,
			holdMs: 300,
			target: "shell"
		}
	]
};
/** The key of a made-up example: a split of the child's level that is not one of this round's goes. */
function demoKey(round) {
	const { from, to } = LEVELS.find((l) => l.level === round.level) ?? LEVELS[0];
	const used = new Set(round.goes.map((g) => g.key));
	for (let w = from; w <= to; w++) for (let s = 1; s < w; s++) if (!used.has(`part${w}:${s}`)) return `part${w}:${s}`;
	return round.level === 1 ? "part6:2" : "part4:2";
}
/** The made-up go itself, with the full help a first look gets. */
function demoGo(kind, round) {
	const key = demoKey(round);
	const go = showGo({ seed: 1 }, 0, {
		key,
		kind,
		h: "full"
	});
	if (!go || !parseKey(key)) throw new Error(`No demo for ${key}`);
	return go;
}
//#endregion
//#region src/games/pipi/WhyPicture.tsx
function Row({ dots, count = false, countAll = false, glow = false, aside = false, extra = 0, label }) {
	let hidden = 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pp-dots",
		"aria-hidden": "true",
		children: [
			label && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "pp-dots__label",
				children: label
			}),
			dots.map((d, i) => {
				if (d === "hide") hidden++;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `pp-dot pp-dot--${d}${glow ? " pp-dot--glow" : ""}${aside && d === "show" ? " pp-dot--aside" : ""}${count && d === "hide" || countAll ? " pp-dot--counted" : ""}`,
					style: { ["--pp-n"]: countAll || d === "show" ? i : hidden },
					children: countAll ? i + 1 : count && d === "hide" ? hidden : ""
				}, i);
			}),
			Array.from({ length: extra }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "pp-dot pp-dot--extra",
				style: { ["--pp-n"]: i }
			}, `x${i}`))
		]
	});
}
var split = (showing, hiding) => [...Array(showing).fill("show"), ...Array(hiding).fill("hide")];
/** What a wrong shell of this kind looks like in the pipi's own colours. */
function WhyPicture({ go, kind }) {
	const { whole, showing, hiding } = go;
	switch (kind) {
		case "shown": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
			dots: split(showing, hiding),
			count: true
		});
		case "whole": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
			dots: split(showing, hiding),
			glow: true,
			aside: true
		});
		case "add": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
			dots: split(showing, hiding),
			extra: showing
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "pp-sum",
			children: `${whole} + ${showing} = ${whole + showing}`
		})] });
		case "part": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
			dots: split(showing, hiding),
			glow: true
		});
		case "before": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
			dots: split(hiding, showing),
			label: WORDS.firstTide
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
			dots: split(showing, hiding),
			label: WORDS.nowTide
		})] });
		case "off1": return go.kind === "altogether" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
			dots: split(showing, hiding),
			countAll: true
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
			dots: split(showing, hiding),
			count: true
		});
	}
}
/** "7 = 4 + 3", coloured to match the dots, filling in part by part (`filled` of 3), over the row of dots. */
function SplitSum({ go, filled }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "pp-sum pp-sum--split",
		"aria-label": `${go.whole} = ${go.showing} + ${go.hiding}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "pp-sum__whole",
				children: go.whole
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: filled >= 2 ? "pp-sum__on" : "pp-sum__off",
				children: [" = ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
					className: "pp-sum__show",
					children: go.showing
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: filled >= 3 ? "pp-sum__on" : "pp-sum__off",
				children: [" + ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
					className: "pp-sum__hide",
					children: go.hiding
				})]
			})
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, { dots: split(go.showing, go.hiding) })] });
}
//#endregion
//#region src/games/pipi/Goes.tsx
/**
* Today's challenge: ten goes on the sand. Each go, a wave washes in and some of the pipi dig down; the child taps the
* shell with how many are hiding. A right shell lifts the sand and the hiding pipi pop up and wave; a wrong one wobbles
* back, with no penalty (docs/PIPI-PLAN.md sections 1, 2 and 4).
*
* Mistakes that teach (maths review R5). A wrong shell greys out for good (it can't be tapped again in that try) and the
* picture for its kind of mistake shows with a line that says why. The second wrong shell of a go stops the free taps:
* "Let's look together" lifts the sand, all the pipi wave and "7 = 4 + 3" fills in, coloured to match the dots. Then the
* child gets "Now you try one like it": a sister go (another split of the same whole, or a nearby whole), with the child's
* own help and nothing pointed at, never sent. A right shell on it sends the first go's right pick instead; a wrong one shows why,
* then the first go comes back with its right shell pointed at. Only a go's first shell
* is scored (shared/pipi/play.ts), so a shown go is never a clean right; the finished round still turns its shell.
*
* The help follows the child, fact by fact (maths review R6, each go's `h` from shared/pipi/round.ts): full is the pipi in
* a five-frame or ten-frame and a dashed outline where each hiding one is; faint drops the frame and fades the outlines;
* none leaves no mark at all, so only "7 altogether" and the pipi still showing are there to go on. A go with no `h` (a
* round saved before R6) shows the calendar's help for the round: bronze days full, silver faint, gold none. After three
* goes in a row with a wrong first shell the full help comes back for the rest of the round (not saved), with a line that
* says so once. The teacher's help switch still wins: off means none, and the three-in-a-row boost does not bring it back.
*/
/** The painted tide (scripts/pipi-art.py `tide/wave`); the plain drawn wave until it is painted. */
var WAVE = paint("tide/wave");
/** How long the wave takes to wash in and the pipi to dig down, before the shells can be tapped. */
var TIDE_MS = 1300;
var RIGHT_MS = 1500;
var WOBBLE_MS = 500;
/** How long a wrong shell stays after its why line has been said. */
var WHY_LEAVE_MS = 1200;
/** How long a wrong shell on the sister shows its why-line, before the first go's right shell is pointed at. */
var SISTER_WHY_MS = 2600;
/**
* What sits in each spot of the frame for a go. The spots are filled from the left, as in a ten-frame. Two tides: the
* ones that were showing (on the left) have dug in and the others (on the right) have come up.
*/
function spotsFor(go, phase, tideIn) {
	const size = go.whole <= 5 ? 5 : 10;
	const spots = Array.from({ length: size }, () => "empty");
	const answered = phase === "right" || phase === "done";
	for (let i = 0; i < go.whole; i++) if (go.kind === "altogether") spots[i] = i < go.showing ? "pipi" : "popped";
	else if (go.kind === "twoTides") {
		const before = go.before ?? 0;
		spots[i] = (phase === "tide" && !tideIn ? i < before : i >= before) ? "pipi" : answered ? "popped" : "hidden";
	} else {
		const shown = i < go.showing;
		spots[i] = shown || phase === "tide" && !tideIn ? "pipi" : answered ? "popped" : "hidden";
	}
	return spots;
}
/** The shells in a new order (where they sit only: which number is which stays the same). */
function reordered(items) {
	const out = [...items];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out.join() === items.join() && out.length > 1 ? [...out.slice(1), out[0]] : out;
}
/** The made-up go of a "Show me first" demo: the same sand, sign and shells as a real go, with nothing to tap. */
function DemoView({ kind, round, scenery, friend, step, canSkip, onSkip, heading, done }) {
	const go = (0, import_react.useMemo)(() => demoGo(kind, round), [kind, round]);
	const target = DEMO_STEPS[kind][step]?.target;
	const tides = kind === "twoTides";
	const phase = tides && step === 0 ? "tide" : "ask";
	const spots = spotsFor(go, phase, tides ? step >= 1 : true);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `pp-play pp-scene--${scenery}`,
		style: backFor(scenery),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaperLayers, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "pp-sr",
				tabIndex: -1,
				ref: heading,
				children: WORDS.demoTitle
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pp-top",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pp-progress",
					"aria-label": WORDS.goesDone(done, 10),
					children: Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i < done ? "pp-pip pp-pip--done" : "pp-pip" }, i))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pp-sign",
				"aria-live": "polite",
				children: kind === "altogether" && step < 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pp-sign__whole",
					children: WORDS.parts(go.showing, go.hiding)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pp-sign__words",
					children: WORDS.hereAndPopped
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pp-sign__whole",
					children: go.whole
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pp-sign__words",
					children: "altogether"
				})] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pp-stage",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `pp-frame pp-frame--${spots.length === 5 ? "five" : "ten"} pp-frame--full`,
					role: "img",
					"aria-label": WORDS.altogether(go.whole),
					children: spots.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: `pp-spot pp-spot--${s}`,
						children: [(s === "pipi" || s === "popped") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pipi, { pose: s === "popped" ? "wave" : phase === "tide" ? "dig" : "sit" }), s === "hidden" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hidden, { outline: "full" })]
					}, i))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pp-play__friend",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
						friend,
						pose: "wait"
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pp-shells",
				role: "group",
				"aria-label": WORDS.pickShell,
				children: go.choices.map((n, i) => {
					const pointed = target === "shell" && n === go.answer;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: true,
						className: `pp-shellbtn${pointed ? " pp-shellbtn--pointed" : ""}`,
						style: { ["--pp-i"]: i },
						"aria-label": String(n),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberShell, { value: n }), pointed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "pp-hand",
							"aria-hidden": "true",
							children: "👇"
						})]
					}, n);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoBar, {
				prefix: "pp",
				skipLabel: WORDS.skip,
				canSkip,
				onSkip
			})
		]
	});
}
function Goes({ round, help, helpOn = true, scenery, friend, guide = false, seen, onSeen, sound, say, onDone }) {
	const goes = (0, import_react.useMemo)(() => showRound(round), [round]);
	const [taps, setTaps] = (0, import_react.useState)([]);
	const [at, setAt] = (0, import_react.useState)(0);
	const [phase, setPhase] = (0, import_react.useState)("tide");
	/** Halfway through the tide: the wave has covered the sand and the pipi have dug in. */
	const [tideIn, setTideIn] = (0, import_react.useState)(false);
	const [wobble, setWobble] = (0, import_react.useState)(null);
	/** The wrong shells tapped in this try of the go: grey, and not tappable again. */
	const [tried, setTried] = (0, import_react.useState)([]);
	/** The last wrong shell and its kind, shown with its why-line until the next tap. */
	const [why, setWhy] = (0, import_react.useState)(null);
	/** The go's place in the two-tap flow (shared/kit/mistakes.ts). */
	const flow = (0, import_react.useRef)(NEW_GO);
	/** "Now you try!": the same go again after "Let's look together". */
	const [redo, setRedo] = (0, import_react.useState)(false);
	/** "Now you try one like it": the sister go (local only, never in `taps`, nothing on it marked) and the child's one wrong shell on it. */
	const [sister, setSister] = (0, import_react.useState)(null);
	/** After a wrong shell on the sister: the first go's right shell is pointed at, so nobody is stuck. */
	const [stuck, setStuck] = (0, import_react.useState)(false);
	/** During "Let's look together" the sand is lifted and all the pipi wave. */
	const [lifted, setLifted] = (0, import_react.useState)(false);
	/** The shells' order for the redo; null is the go's own order. */
	const [order, setOrder] = (0, import_react.useState)(null);
	const { look, start: startLook, skip: skipLook } = useLookTogether(say);
	/** Three goes in a row began with a wrong shell: full help for the rest of this round (not saved; the child's own help is). */
	const [boosted, setBoosted] = (0, import_react.useState)(false);
	/** Wrong shells that have had their why line and left the row (`go-shell` keys, so a late callback can't hit another go). */
	const [gone, setGone] = (0, import_react.useState)([]);
	const kinds = useSeenKinds(seen, onSeen);
	const demoWas = (0, import_react.useRef)(false);
	const since = (0, import_react.useRef)(Date.now());
	/** When this go appeared, for the note the teacher's Students tab counts. */
	const goShown = (0, import_react.useRef)(Date.now());
	/** Set by the first tap on this question, so the end of its read-aloud no longer restarts the clock. */
	const tappedYet = (0, import_react.useRef)(false);
	const timers = (0, import_react.useRef)([]);
	const heading = (0, import_react.useRef)(null);
	const later = (ms, f) => timers.current.push(window.setTimeout(f, ms));
	(0, import_react.useEffect)(() => {
		const pending = timers.current;
		return () => pending.forEach((t) => window.clearTimeout(t));
	}, []);
	(0, import_react.useEffect)(() => {
		if (at === 0) heading.current?.focus();
		goShown.current = Date.now();
		if (DEMO_KINDS.includes(goes[at].kind) && !kinds.has(goes[at].kind)) {
			setPhase("ask");
			setTideIn(true);
			tappedYet.current = false;
			return;
		}
		setPhase("tide");
		setTideIn(false);
		if (sound) playSound("tap");
		const half = window.setTimeout(() => setTideIn(true), TIDE_MS / 2);
		let live = true;
		const ask = window.setTimeout(() => {
			setPhase("ask");
			tappedYet.current = false;
			since.current = Date.now();
			say(guide && at === 0 ? `${goes[0].spoken} ${WORDS.guideStart}` : goes[at].spoken, () => {
				if (live && !tappedYet.current) since.current = Date.now();
			});
		}, TIDE_MS);
		return () => {
			live = false;
			window.clearTimeout(half);
			window.clearTimeout(ask);
		};
	}, [at, goes]);
	const base = goes[Math.min(at, goes.length - 1)];
	const go = sister ? sister.go : base;
	const demoKind = DEMO_KINDS.includes(go.kind) && !kinds.has(go.kind) && phase === "ask" && !redo ? go.kind : null;
	const demo = useKindDemo({
		kind: demoKind,
		seen: kinds,
		mark: kinds.mark,
		steps: demoKind ? DEMO_STEPS[demoKind] : [],
		say
	});
	(0, import_react.useEffect)(() => {
		if (demo.playing) {
			demoWas.current = true;
			return;
		}
		if (!demoWas.current) return;
		demoWas.current = false;
		since.current = Date.now();
		tappedYet.current = false;
		say(go.spoken, () => {
			if (!tappedYet.current) since.current = Date.now();
		});
	}, [demo.playing]);
	const helpAt = (i) => helpOn ? round.goes[i]?.h ?? help : "none";
	const helpNow = boosted ? "full" : helpAt(at);
	const spots = spotsFor(go, lifted && phase === "ask" ? "right" : phase, tideIn);
	const shown = helpNow === "none" ? spots.filter((s) => s === "pipi" || s === "popped") : spots;
	const framed = helpNow === "full";
	const outlineNow = !boosted && tried.length === 0 ? "none" : helpNow;
	/** Back to a fresh go: nothing tried, no why, the go's own order. */
	function freshGo() {
		flow.current = NEW_GO;
		setTried([]);
		setGone([]);
		setWhy(null);
		setRedo(false);
		setLifted(false);
		setOrder(null);
		setSister(null);
		setStuck(false);
	}
	/** "Hear it again": the why-line if one is showing, otherwise the question (not the look-together step, and no first-go intro). */
	function hearAgain() {
		if (look || phase !== "ask") return;
		say(why ? whyLine(why.kind, go.kind, go.whole, go.showing, go.hiding) : go.spoken, () => {
			if (!tappedYet.current) since.current = Date.now();
		});
	}
	/** The second wrong shell of a go: lift the sand, read the split out, then ask the same go again. */
	function lookTogether() {
		setWhy(null);
		setLifted(true);
		startLook({
			anchor: go.answer,
			steps: 3,
			openingLine: WORDS.lookTogether,
			fillLine: lookLine(go.kind, go.whole, go.showing, go.hiding),
			onEnd: () => {
				flow.current = stepGo(flow.current, "lookDone");
				setLifted(false);
				setRedo(true);
				setTried([]);
				setGone([]);
				const sis = sisterGo(round, at, go);
				setSister(sis ? {
					go: sis,
					wrong: null
				} : null);
				setOrder(sis ? null : reordered(go.choices));
				tappedYet.current = false;
				since.current = Date.now();
				say(WORDS.nowTry, sis ? () => say(sis.spoken) : void 0);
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
		setTried([n]);
		setWobble(n);
		if (sound) playSound("tap");
		later(WOBBLE_MS, () => setWobble(null));
		const kind = s.go.wrongs.find((w) => w.n === n)?.kind ?? "off1";
		setWhy({
			n,
			kind
		});
		say(whyLine(kind, s.go.kind, s.go.whole, s.go.showing, s.go.hiding));
		later(SISTER_WHY_MS, () => {
			setSister(null);
			setWhy(null);
			setTried([]);
			setStuck(true);
		});
	}
	/** The go is right: the shell lifts the sand, then the next go (or the end). */
	function rightTap(next, n) {
		flow.current = stepGo(flow.current, "right");
		noteQuestion({
			spot: "Hidden shells",
			skipped: false,
			ms: Date.now() - goShown.current
		});
		kinds.mark([go.kind]);
		setWhy(null);
		setPhase("right");
		say(WORDS.yes(n));
		if (sound) playSound("badge");
		later(RIGHT_MS, () => {
			if (at + 1 >= goes.length) {
				setPhase("done");
				later(RIGHT_MS / 2, () => onDone(next));
			} else {
				freshGo();
				setAt(at + 1);
			}
		});
	}
	function pick(n) {
		if (phase !== "ask" || look || demo.playing || tried.includes(n)) return;
		if (sister) return pickSister(sister, n);
		tappedYet.current = true;
		const now = Date.now();
		const next = [...taps, {
			pick: n,
			ms: now - since.current
		}];
		since.current = now;
		setTaps(next);
		if (n !== go.answer) {
			setWobble(n);
			setTried([...tried, n]);
			if (sound) playSound("tap");
			later(WOBBLE_MS, () => setWobble(null));
			flow.current = stepGo(flow.current, "wrong");
			const struggling = helpOn && !boosted && wrongFirstRun(replay(round, next).answers) >= 3 && round.goes.some((_, i) => i >= at && helpAt(i) !== "full");
			if (struggling) setBoosted(true);
			if (flow.current.phase === "look") {
				lookTogether();
				return;
			}
			const kind = go.wrongs.find((w) => w.n === n)?.kind ?? "off1";
			setWhy({
				n,
				kind
			});
			const line = whyLine(kind, go.kind, go.whole, go.showing, go.hiding);
			const slip = () => later(WHY_LEAVE_MS, () => setGone((g) => [...g, `${at}-${n}`]));
			if (struggling) say(line, () => {
				slip();
				say(WORDS.outlinesBack);
			});
			else say(line, slip);
			return;
		}
		rightTap(next, n);
	}
	const pointAt = !sister && phase === "ask" && (guide && at === 0 || stuck) ? go.answer : null;
	const done = at + (phase === "right" || phase === "done" ? 1 : 0);
	const ask = go.kind === "altogether" ? WORDS.howManyAltogether : go.kind === "twoTides" ? WORDS.howManyNow : WORDS.howManyHiding;
	if (demo.playing && demoKind) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoView, {
		kind: demoKind,
		round,
		scenery,
		friend,
		step: demo.step,
		canSkip: demo.canSkip,
		onSkip: demo.skip,
		heading,
		done
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `pp-play pp-scene--${scenery}`,
		style: backFor(scenery),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaperLayers, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "pp-sr",
				tabIndex: -1,
				ref: heading,
				children: WORDS.pickShell
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pp-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pp-progress",
					"aria-label": WORDS.goesDone(done, 10),
					children: Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i < done ? "pp-pip pp-pip--done" : "pp-pip" }, i))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HearAgain, {
					prefix: "pp",
					label: WORDS.hearAgain,
					onHear: hearAgain
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pp-sign",
				"aria-live": "polite",
				children: [go.kind === "altogether" && phase !== "right" && phase !== "done" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pp-sign__whole",
					children: WORDS.parts(go.showing, go.hiding)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pp-sign__words",
					children: WORDS.hereAndPopped
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pp-sign__whole",
					children: go.whole
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pp-sign__words",
					children: "altogether"
				})] }), phase !== "tide" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pp-sign__ask",
					children: ask
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pp-stage",
				children: [
					phase === "tide" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `pp-wave${WAVE ? " pp-wave--painted" : ""}${tideIn ? " pp-wave--out" : ""}`,
						style: WAVE ? { "--pp-wave": `url(${WAVE})` } : void 0,
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `pp-frame pp-frame--${framed ? spots.length === 5 ? "five" : "ten" : "row"} pp-frame--${helpNow}`,
						role: "img",
						"aria-label": go.kind === "altogether" ? `${go.showing} pipi here and ${go.hiding} popped up` : `${WORDS.altogether(go.whole)}, ${go.showing} showing`,
						children: shown.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: `pp-spot pp-spot--${s}${guide && at === 0 && s === "hidden" ? " pp-spot--pointed" : ""}`,
							children: [
								s === "pipi" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pipi, { pose: phase === "tide" && tideIn ? "dig" : phase === "done" || lifted ? "wave" : "sit" }),
								s === "popped" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pipi, { pose: "wave" }),
								s === "hidden" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hidden, { outline: outlineNow })
							]
						}, i))
					}),
					why && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShowWhy, {
						prefix: "pp",
						tapKey: `${why.n}-${taps.length}`,
						picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WhyPicture, {
							go,
							kind: why.kind
						}),
						line: whyLine(why.kind, go.kind, go.whole, go.showing, go.hiding)
					}),
					look && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookTogether, {
						prefix: "pp",
						title: WORDS.lookTogether,
						picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SplitSum, {
							go,
							filled: look.filled
						}),
						line: lookLine(go.kind, go.whole, go.showing, go.hiding),
						skipLabel: WORDS.goOn,
						canSkip: look.canSkip,
						onSkip: skipLook
					}),
					redo && !why && !look && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NowYouTry, {
						prefix: "pp",
						line: WORDS.nowTry
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "pp-play__friend",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
							friend,
							pose: phase === "right" || phase === "done" || lifted ? "cheer" : "wait"
						})
					})
				]
			}, at),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pp-shells",
				role: "group",
				"aria-label": WORDS.pickShell,
				children: (order ?? go.choices).filter((n) => n === go.answer || !gone.includes(`${at}-${n}`)).map((n, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					disabled: phase === "tide" || look !== null || tried.includes(n) || sister !== null && sister.wrong !== null,
					className: `pp-shellbtn${tried.includes(n) ? " pp-shellbtn--tried" : ""}${wobble === n ? " pp-shellbtn--wobble" : ""}${phase !== "ask" && phase !== "tide" && n === go.answer ? " pp-shellbtn--right" : ""}${n === pointAt ? " pp-shellbtn--pointed" : ""}`,
					style: { ["--pp-i"]: i },
					onClick: () => pick(n),
					"aria-label": n === pointAt ? `${n}, ${WORDS.guideHere}` : String(n),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberShell, { value: n }), n === pointAt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "pp-hand",
						"aria-hidden": "true",
						children: "👇"
					})]
				}, `${at}-${n}`))
			})
		]
	});
}
//#endregion
//#region src/games/pipi/voiceLines.ts
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/pipi/";
/** What the home screen says: the beach's call, and "come back tomorrow" once today's shell has changed. */
function homeLine(title, doneToday) {
	return doneToday ? [title, WORDS.doneToday].join("\n") : title;
}
/**
* What the finish screen says, part by part: the title (the opening for how the day went, then what turned; on a pearl day the
* prize, then the opening), the tricky-day chip, and "next time the pipi families are 6 and 7" when the child moved up a level.
*/
function finishLine(title, tricky, levelUp) {
	const said = [...title];
	if (tricky) said.push(WORDS.trickyChip);
	if (levelUp) said.push(WORDS.levelUp(levelUp));
	return said.join("\n");
}
//#endregion
//#region src/games/pipi/PipiGame.tsx
/**
* Pipi's Hidden Shells (docs/PIPI-PLAN.md): each day, ten goes finding how many pipi are hiding in the sand. Each day's
* first finish changes one magic shell along the high-tide line (bronze, then silver, then gold); thirty days win the
* Golden Pearl, and a new friend's beach starts. The screens only show what the backend says.
*/
/** This game talks unless it's turned off: most of its players can't read yet. Remembered on this device. */
var VOICE_KEY = "pipi-voice";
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
function PipiGame({ backend, onExit, onOpenBeanstalk, extra }) {
	const [state, setState] = (0, import_react.useState)(null);
	const [screen, setScreen] = (0, import_react.useState)({ kind: "loading" });
	const [failed, setFailed] = (0, import_react.useState)(null);
	const fail = (0, import_react.useCallback)((e) => setFailed(e instanceof PipiError ? e.message : WORDS.wentWrong), []);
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
			lastShellDay: result.lastShellDay,
			level: result.level,
			guided: false
		});
		setScreen({
			kind: "finish",
			result
		});
		if (soundOn) playSound(result.pearl ? "win" : "badge");
	}, fail);
	let body;
	if (failed) body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "pp-message",
		children: failed
	});
	else if (!state || screen.kind === "loading") body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "pp-message",
		children: "…"
	});
	else if (screen.kind === "play") {
		const beach = beachAfter(state.daysDone);
		body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Goes, {
			round: screen.round,
			help: beach.help,
			helpOn: state.help,
			scenery: beach.today,
			friend: beach.friend,
			guide: state.guided,
			seen: state.seen ?? [],
			onSeen: (kinds) => {
				setState((st) => st && {
					...st,
					seen: [.../* @__PURE__ */ new Set([...st.seen ?? [], ...kinds])]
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
		onOpenBeanstalk,
		onNext: () => setScreen({ kind: "home" })
	});
	else body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Home, {
		state,
		say: voice.say,
		onPlay: play
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pp-root pp-root--cover",
		ref: rootRef,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pp-bar kit-ph-bar",
				children: [
					onExit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "pp-button",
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
						className: "pp-button",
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
						className: "pp-button",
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "pp-button" })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TurnPhoneCard, { want: "landscape" }),
			body,
			extra?.({ reload })
		]
	});
}
function Home({ state, say, onPlay }) {
	const beach = beachAfter(state.daysDone);
	const name = FRIEND_NAMES[beach.friend];
	const doneToday = state.lastShellDay === state.today;
	const title = beach.day === 0 && beach.pearls > 0 ? WORDS.nextFriend(name) : WORDS.wants(name);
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
		className: "pp-home kit-ph-home",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Beach, {
			scenery: beach.today,
			shells: beach.shells.map((metal) => ({ metal })),
			friend: beach.friend,
			pose: "wave"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pp-panel kit-ph-panel",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "pp-title",
					children: WORDS.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					tabIndex: -1,
					ref: heading,
					children: title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "pp-day",
					children: WORDS.dayCount(Math.min(beach.day + 1, DAYS_PER_PEARL))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NextPartChip, {
					noun: WORDS.part,
					done: doneToday,
					onHear: say
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "pp-chip",
					children: WORDS.level(state.level)
				}),
				doneToday && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: WORDS.doneToday }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--play pp-play-button kit-ph-go",
					"data-key": "enter",
					onClick: onPlay,
					children: doneToday ? WORDS.playAgain : WORDS.play
				}),
				beach.pearls > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "pp-shelf",
					"aria-label": WORDS.pearls(beach.pearls),
					children: Array.from({ length: beach.pearls }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pearl, {}, i))
				})
			]
		})]
	});
}
/**
* A magic shell changes colour, or, on the thirtieth day, the Golden Pearl is won. With the top level secure and Kiwi's
* Beanstalk on for the class, the "what's next" card follows: its line is read after the finish line, and its button opens
* Kiwi's Beanstalk.
*/
function Finish({ result, say, onOpenBeanstalk, onNext }) {
	const beach = beachAfter(result.pearl ? result.daysDone - 1 : result.daysDone);
	const shells = result.pearl ? Array.from({ length: 10 }, () => ({
		metal: "gold",
		glow: true
	})) : beach.shells.map((metal, i) => ({
		metal,
		glow: i === result.shellChanged
	}));
	const changed = result.shellChanged === null ? null : shells[result.shellChanged].metal;
	const name = FRIEND_NAMES[beach.friend];
	const band = finishBand(result.firstRight ?? 5);
	const opening = WORDS.how[band];
	const tail = result.pearl ? null : changed ? WORDS.shellTurned(changed) : WORDS.doneToday;
	const main = tail === null ? WORDS.pearl(name) : `${opening} ${tail}`;
	const moved = result.level !== result.levelBefore;
	const levelUp = moved ? WORDS.levelUp(result.level) : null;
	const line = finishLine(tail === null ? [main, opening] : [opening, tail], band === "tricky", moved ? result.level : null);
	const [beanstalkOn, setBeanstalkOn] = (0, import_react.useState)(result.topSecure && !moved && onOpenBeanstalk ? null : false);
	(0, import_react.useEffect)(() => {
		if (beanstalkOn !== null) return;
		let current = true;
		fetchBeanstalkEnabled().then((v) => current && setBeanstalkOn(v), () => current && setBeanstalkOn(false));
		return () => {
			current = false;
		};
	}, [beanstalkOn]);
	const card = beanstalkOn === true;
	const sayThen = (0, import_react.useCallback)((text, onEnd) => say(text, onEnd ?? (card ? () => say(WORDS.whatsNext) : void 0)), [say, card]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `pp-home kit-ph-home${result.pearl ? " pp-home--pearl" : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Beach, {
			scenery: result.pearl ? "gold" : beach.today,
			shells,
			friend: beach.friend,
			pose: "cheer"
		}), beanstalkOn !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(WhatsNext, {
			prefix: "pp",
			game: "pipi",
			wearMe: result.pearl,
			title: main,
			spoken: line,
			note: levelUp,
			buttonLabel: "OK",
			say: sayThen,
			onNext,
			children: [
				result.pearl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "pp-chip",
					children: opening
				}),
				band === "tricky" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "pp-chip",
					children: WORDS.trickyChip
				}),
				result.pearl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pp-prize",
					role: "img",
					"aria-label": "The Golden Pearl",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pearl, { cushion: true })
				}),
				card && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pp-next-game",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: WORDS.whatsNext }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--play",
						onClick: onOpenBeanstalk,
						children: WORDS.tryBeanstalk
					})]
				})
			]
		})]
	});
}
//#endregion
//#region src/games/pipi/PipiPlay.tsx
/**
* Pipi's Hidden Shells in the hub, on the school's `pipi` server function (src/data/pipi.ts). The preview plays the same
* screens on the browser-only trial backend instead.
*/
function PipiPlay() {
	const navigate = useNavigate();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PipiGame, {
		backend: livePipi,
		onExit: () => navigate("/"),
		onOpenBeanstalk: () => navigate("/beanstalk")
	});
}
//#endregion
export { PipiPlay };

import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound } from "./AchievementPop-DOZROv5k.js";
import { Ca as WORDS } from "./registry-CrLE76EO.js";
import { o as noteQuestion } from "./questionLog-BICzmRF_.js";
import { c as stepGo, r as NEW_GO } from "./juniorClasses-Dg4bTUHZ.js";
import { _ as matValue, a as liveLizard, b as sisterGo, f as FRIEND_NAMES, g as matOf, l as tapRight, m as denAfter, s as LizardError, u as DAYS_PER_RAFT, v as pictureFor, y as showRound } from "./lizard-ByiGwKy0.js";
import { n as TurnPhoneCard, t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak, t as canReadAloud } from "./speech-B5eBjngU.js";
import { a as fantail_sit_default, i as kea_sit_default, n as lizard_cheer_default, o as bellbird_sit_default, r as kiwi_sit_default, t as lizard_sit_default } from "./lizard-sit-Bh9Oz4ff.js";
import { l as useNavigate } from "./hooks-DndnuZ8k.js";
import { c as useKindDemo, f as WhatsNext, g as HearAgain, l as useSeenKinds, m as PointingHand, o as useGameKeys, p as useGuidedFirstGo, s as DemoBar, u as FirstTimeTip } from "./kit-Bej5Vtz7.js";
import { t as NextPartChip } from "./NextPartChip-0HNYeQW8.js";
import { i as useLookTogether, n as NowYouTry, r as ShowWhy, t as LookTogether } from "./ShowWhy-BVCRGQs-.js";
import { t as finishBand } from "./finishBand-GQLJKZdA.js";
//#region src/games/lizard/art/paint/back/bronze-800.webp?url
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var bronze_800_default = new URL("bronze-800-BKeTfc8z.webp", import.meta.url).href;
//#endregion
//#region src/games/lizard/art/paint/back/bronze.webp?url
var bronze_default$1 = new URL("bronze-CDLSIETt.webp", import.meta.url).href;
//#endregion
//#region src/games/lizard/art/paint/back/gold-800.webp?url
var gold_800_default = new URL("gold-800-Da8zK3wy.webp", import.meta.url).href;
//#endregion
//#region src/games/lizard/art/paint/back/gold.webp?url
var gold_default = new URL("gold-CYSoYbRu.webp", import.meta.url).href;
//#endregion
//#region src/games/lizard/art/paint/back/silver-800.webp?url
var silver_800_default = new URL("silver-800-8-01prxt.webp", import.meta.url).href;
//#endregion
//#region src/games/lizard/art/paint/back/silver.webp?url
var silver_default$1 = new URL("silver-DiKrIdm6.webp", import.meta.url).href;
//#endregion
//#region src/games/lizard/art/paint/friends/lizard-eat.webp?url
var lizard_eat_default = new URL("lizard-eat-BNGQa2N8.webp", import.meta.url).href;
//#endregion
//#region src/games/lizard/art/paint/pieces/bronze.webp?url
var bronze_default = new URL("bronze-CAJplDOV.webp", import.meta.url).href;
//#endregion
//#region src/games/lizard/art/paint/pieces/bundle-gold.webp?url
var bundle_gold_default = new URL("bundle-gold-B5M2afBl.webp", import.meta.url).href;
//#endregion
//#region src/games/lizard/art/paint/pieces/bundle.webp?url
var bundle_default = new URL("bundle-g4EkdYvd.webp", import.meta.url).href;
//#endregion
//#region src/games/lizard/art/paint/pieces/golden-raft.webp?url
var golden_raft_default = new URL("golden-raft-BbQSYTYC.webp", import.meta.url).href;
//#endregion
//#region src/games/lizard/art/paint/pieces/silver.webp?url
var silver_default = new URL("silver-BvkFD3oi.webp", import.meta.url).href;
//#endregion
//#region src/games/lizard/art.tsx
var import_jsx_runtime = require_jsx_runtime();
var FILES = /* #__PURE__ */ Object.assign({
	"./art/paint/back/bronze-800.webp": bronze_800_default,
	"./art/paint/back/bronze.webp": bronze_default$1,
	"./art/paint/back/gold-800.webp": gold_800_default,
	"./art/paint/back/gold.webp": gold_default,
	"./art/paint/back/silver-800.webp": silver_800_default,
	"./art/paint/back/silver.webp": silver_default$1,
	"./art/paint/friends/bellbird-sit.webp": bellbird_sit_default,
	"./art/paint/friends/fantail-sit.webp": fantail_sit_default,
	"./art/paint/friends/kea-sit.webp": kea_sit_default,
	"./art/paint/friends/kiwi-sit.webp": kiwi_sit_default,
	"./art/paint/friends/lizard-cheer.webp": lizard_cheer_default,
	"./art/paint/friends/lizard-eat.webp": lizard_eat_default,
	"./art/paint/friends/lizard-sit.webp": lizard_sit_default,
	"./art/paint/pieces/bronze.webp": bronze_default,
	"./art/paint/pieces/bundle-gold.webp": bundle_gold_default,
	"./art/paint/pieces/bundle.webp": bundle_default,
	"./art/paint/pieces/golden-raft.webp": golden_raft_default,
	"./art/paint/pieces/silver.webp": silver_default
});
var paint = (path) => FILES[`./art/paint/${path}.webp`];
/** The painted background for a day's colour, as CSS variables (a full and a small copy). Nothing if it is not painted. */
function sceneStyle(scenery) {
	const full = paint(`back/${scenery}`);
	if (!full) return void 0;
	const small = paint(`back/${scenery}-800`) ?? full;
	return {
		"--lz-back": `url(${full})`,
		"--lz-back-small": `url(${small})`
	};
}
var BODY = {
	lizard: {
		body: "#5aa23a",
		belly: "#e9f3b8"
	},
	kiwi: {
		body: "#7a5a3a",
		belly: "#c9a46a"
	},
	fantail: {
		body: "#4a4a4f",
		belly: "#f4efe6"
	},
	bellbird: {
		body: "#7b8f2a",
		belly: "#c9d27a"
	},
	kea: {
		body: "#6b7a2b",
		belly: "#d8742a"
	}
};
/** Lizard, a long green lizard with a curly tail, or a round friend in their own colours. */
function Friend({ friend, pose }) {
	const c = BODY[friend];
	const src = paint(`friends/${friend}-${pose}`) ?? paint(`friends/${friend}-sit`);
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `lz-friend lz-friend--${pose} lz-friend--painted`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src,
			alt: "",
			"aria-hidden": "true",
			draggable: false
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "lz-sr",
			children: FRIEND_NAMES[friend]
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `lz-friend lz-friend--${pose}`,
		children: [friend === "lizard" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 100 60",
			width: "100%",
			height: "100%",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M4 40 Q-2 24 14 26 Q8 36 20 38 Q34 22 62 28 Q80 20 92 26 L98 32 L90 38 Q76 44 60 42 Q44 48 28 46 Z",
					fill: c.body
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M26 45 Q44 50 60 43 Q44 42 26 45 Z",
					fill: c.belly
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M34 44 L30 54 M50 45 L48 55 M70 40 L74 50",
					stroke: c.body,
					strokeWidth: "5",
					strokeLinecap: "round"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "86",
					cy: "28",
					r: "3",
					fill: "#fff"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "86.8",
					cy: "28",
					r: "1.5",
					fill: "#111"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M92 34 Q96 36 99 34",
					stroke: "#2a5a1a",
					strokeWidth: "1.5",
					fill: "none",
					strokeLinecap: "round"
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 80 80",
			width: "100%",
			height: "100%",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
					cx: "38",
					cy: "48",
					rx: "24",
					ry: "22",
					fill: c.body
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
					cx: "40",
					cy: "54",
					rx: "15",
					ry: "14",
					fill: c.belly
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "52",
					cy: "28",
					r: "14",
					fill: c.body
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M63 27 L75 32 L63 35 Z",
					fill: "#e8a317"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "55",
					cy: "25",
					r: "2.6",
					fill: "#fff"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "55.6",
					cy: "25",
					r: "1.3",
					fill: "#111"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M14 52 L2 60 L16 62 Z",
					fill: c.body
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M32 68 L30 76 M44 68 L46 76",
					stroke: "#8a6a2c",
					strokeWidth: "3",
					strokeLinecap: "round"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "lz-sr",
			children: FRIEND_NAMES[friend]
		})]
	});
}
var METAL = {
	twine: "#c9a46a",
	bronze: "#c8803a",
	silver: "#c9ced6",
	gold: "#f4c20d"
};
/** One loose stick. */
function Stick({ tone = "plain" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `lz-stick lz-stick--${tone}`,
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 12 60",
			width: "100%",
			height: "100%",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "2",
				y: "2",
				width: "8",
				height: "56",
				rx: "4",
				fill: "#d9a85a",
				stroke: "#8a5d22",
				strokeWidth: "1.5"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M5 8 V50",
				stroke: "#f1cf8e",
				strokeWidth: "1.5",
				strokeLinecap: "round"
			})]
		})
	});
}
/** Ten sticks tied with a band. The band is twine at first, and bronze, silver or gold in the den. */
function Bundle({ metal = "twine", tone = "plain", glow = false, painted = false }) {
	const src = painted ? paint(`pieces/${metal === "twine" ? "bundle" : metal === "gold" ? "bundle-gold" : metal}`) : void 0;
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `lz-bundle lz-bundle--${tone} lz-bundle--painted${glow ? " lz-bundle--glow" : ""}`,
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src,
			alt: "",
			draggable: false
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `lz-bundle lz-bundle--${tone}${glow ? " lz-bundle--glow" : ""}`,
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 64",
			width: "100%",
			height: "100%",
			children: [
				Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 3 + i * 5.4,
					y: "2",
					width: "4.6",
					height: "60",
					rx: "2.3",
					fill: "#d9a85a",
					stroke: "#8a5d22",
					strokeWidth: "1"
				}, i)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "1",
					y: "26",
					width: "58",
					height: "12",
					rx: "4",
					fill: METAL[metal],
					stroke: "rgba(0,0,0,0.35)",
					strokeWidth: "1.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M6 32 H54",
					stroke: "rgba(255,255,255,0.5)",
					strokeWidth: "1.5",
					strokeDasharray: "3 3"
				})
			]
		})
	});
}
/** A raft: ten bundles lashed side by side, a hundred. */
function Raft({ tone = "plain" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `lz-raft lz-raft--${tone}`,
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 100 64",
			width: "100%",
			height: "100%",
			children: [
				Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 2 + i * 9.6,
					y: "2",
					width: "8",
					height: "60",
					rx: "3",
					fill: "#d9a85a",
					stroke: "#8a5d22",
					strokeWidth: "1.2"
				}, i)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "0",
					y: "14",
					width: "100",
					height: "8",
					rx: "3",
					fill: "#c8803a",
					stroke: "rgba(0,0,0,0.35)",
					strokeWidth: "1.2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "0",
					y: "42",
					width: "100",
					height: "8",
					rx: "3",
					fill: "#c8803a",
					stroke: "rgba(0,0,0,0.35)",
					strokeWidth: "1.2"
				})
			]
		})
	});
}
function GoldenRaft() {
	const src = paint("pieces/golden-raft");
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "lz-golden",
		role: "img",
		"aria-label": "The Golden Raft",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src,
			alt: "",
			draggable: false
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "lz-golden",
		role: "img",
		"aria-label": "The Golden Raft",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 120 60",
			width: "100%",
			height: "100%",
			"aria-hidden": "true",
			children: [
				Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: 4 + i * 11,
					y: "6",
					width: "9",
					height: "48",
					rx: "3.5",
					fill: "#f4c20d",
					stroke: "#b8860b",
					strokeWidth: "1.5"
				}, i)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "2",
					y: "16",
					width: "116",
					height: "8",
					rx: "3",
					fill: "#ffe27a",
					stroke: "#b8860b",
					strokeWidth: "1.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "2",
					y: "38",
					width: "116",
					height: "8",
					rx: "3",
					fill: "#ffe27a",
					stroke: "#b8860b",
					strokeWidth: "1.5"
				})
			]
		})
	});
}
//#endregion
//#region src/games/lizard/voiceLines.ts
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/lizard/";
var count = (n, one, many) => `${n} ${n === 1 ? one : many}`;
/** "4 tens and 7 ones", "3 hundreds, 0 tens and 6 ones". */
function placesWords(n) {
	const { h, t, o } = matOf(n);
	const ones = count(o, "one", "ones");
	if (n < 100) return `${count(t, "ten", "tens")} and ${ones}`;
	return `${count(h, "hundred", "hundreds")}, ${count(t, "ten", "tens")} and ${ones}`;
}
/** The question a go asks. */
function askLine({ kind, n, dir, unit }) {
	if (kind === "build") return `Make ${n} with bundles and sticks.`;
	if (kind === "bundle") return `Tie the sticks into bundles. Ten sticks make a bundle.`;
	if (kind === "swap") return "Untie one bundle. Then you have ten more sticks.";
	if (kind === "read") return `${placesWords(n)}. What number is that?`;
	return `What is ${unit === 100 ? "a hundred" : "ten"} ${dir > 0 ? "more" : "less"} than ${n}?`;
}
/** What goes with a wrong try that is not a number card (a count on the mat). */
var MAT_LINES = {
	build: "Not quite. Count your bundles, then your sticks.",
	tie: "You have ten sticks or more. Tie ten into a bundle.",
	bundle: "Can you tie more? Ten sticks make a bundle.",
	swap: "Untie one bundle. Then count the sticks."
};
/** After the first wrong card: a word on the slip, never the answer. */
var SLIP_LINES = {
	reverse: "Those digits are the wrong way round. Tens come first.",
	face: "Count the tens as tens, not as ones.",
	zero: "Look at the zero. It holds a place, and it is only needed once.",
	ignore: "The empty place still counts. Look again.",
	ones: "Ten more is one more bundle. The ones stay the same.",
	way: "Look again. Is it more, or less?",
	join: "Ten more is one more bundle. Look again.",
	near: "Close. Look at the bundles and sticks again."
};
var SLIPS = new Set(Object.keys(SLIP_LINES));
var WHY_LINES = {
	...SLIP_LINES,
	...MAT_LINES
};
var DEMO_STEPS = {
	swap: [
		{
			line: WORDS.demoSwap[0],
			holdMs: 1e3
		},
		{
			line: WORDS.demoSwap[1],
			target: "untie"
		},
		{ line: WORDS.demoSwap[2] },
		{
			line: WORDS.nowYouTry,
			holdMs: 400
		}
	],
	bundle: [
		{
			line: WORDS.demoBundle[0],
			holdMs: 1e3
		},
		{
			line: WORDS.demoBundle[1],
			target: "tie"
		},
		{ line: WORDS.demoBundle[2] },
		{
			line: WORDS.nowYouTry,
			holdMs: 400
		}
	]
};
/** The mat the demo shows at each step: before, then after the move. */
var demoMat = (kind, step) => {
	const done = step >= 2;
	if (kind === "swap") return done ? {
		h: 0,
		t: 2,
		o: 16
	} : {
		h: 0,
		t: 3,
		o: 6
	};
	return done ? {
		h: 0,
		t: 1,
		o: 5
	} : {
		h: 0,
		t: 0,
		o: 15
	};
};
/** What is written (not spoken) after a wrong try: what the child made or picked, then the reason. Never the answer to a card go. */
function tryLine(go, mat, key, picked) {
	if (SLIPS.has(key)) return `You picked ${picked}. ${WHY_LINES[key]}`;
	if (go.kind === "build") return key === "tie" ? MAT_LINES.tie : `You made ${matValue(mat)}. We need ${go.n}.`;
	const have = [
		...mat.h > 0 ? [count(mat.h, "raft", "rafts")] : [],
		count(mat.t, "bundle", "bundles"),
		count(mat.o, "stick", "sticks")
	];
	return `You have ${have.slice(0, -1).join(", ")} and ${have[have.length - 1]}. ${go.kind === "swap" ? MAT_LINES.swap : MAT_LINES.bundle}`;
}
/** "Let's look together": what the mat shows, by kind. */
function lookLine(go) {
	if (go.kind === "build") return "Count the bundles for the tens, then the sticks for the ones.";
	if (go.kind === "bundle") return "Ten sticks tie into one bundle. Tie all the tens you can.";
	if (go.kind === "swap") return "One bundle is ten sticks. Untie one and you get ten more sticks.";
	if (go.kind === "read") return "Count the bundles for the tens, then the sticks for the ones.";
	return go.unit === 100 ? "A hundred more is one more raft. A hundred less is one raft fewer." : "Ten more is one more bundle. Ten less is one bundle fewer.";
}
/**
* "Let's look together" on a Make or Read go counts the picture aloud, one piece about every 1.5 seconds: the rafts in hundreds,
* then the bundles in tens, then the sticks counted on in ones, then how the parts come together ("60 and 3 make 63").
*/
var countsLook = (go) => go.kind === "build" || go.kind === "read";
/** The running total as each piece is counted: 63 is 10, 20, ... 60, then 61, 62, 63. */
function countSteps(n) {
	const { h, t, o } = matOf(n);
	const out = [];
	for (let i = 1; i <= h; i++) out.push(i * 100);
	for (let i = 1; i <= t; i++) out.push(h * 100 + i * 10);
	for (let i = 1; i <= o; i++) out.push(h * 100 + t * 10 + i);
	return out;
}
/** Said before the count starts. */
var countIntro = (n) => n >= 100 ? "Count the rafts in hundreds, then the bundles in tens, then count on the sticks." : "Count the bundles in tens, then count on the sticks.";
/** The parts that are not zero: 63 is [60, 3], 306 is [300, 6]. */
var countParts = (n) => {
	const { h, t, o } = matOf(n);
	return [
		h * 100,
		t * 10,
		o
	].filter((p) => p > 0);
};
/** Said once the count is over: how the parts come together. */
function togetherLine(n) {
	const parts = countParts(n);
	if (parts.length < 2) return `That makes ${n}.`;
	return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]} make ${n}.`;
}
/** What the home screen says: whose den it is, and "come back tomorrow" once today's bundle has changed. */
var homeLine = (title, doneToday) => doneToday ? `${title} ${WORDS.doneToday}` : title;
/** What the finish screen says: what happened, how the round went, then "next time: ..." when the child moved on a step. */
var finishLine = (main, how, nextStep) => [
	main,
	how,
	nextStep ? WORDS.nextStep(nextStep) : null
].filter(Boolean).join(" ");
//#endregion
//#region src/games/lizard/Goes.tsx
/**
* Today's challenge at Lizard's Bundles: ten goes with sticks tied into bundles of ten (docs/LIZARD-PLAN.md).
*
*  - Build: make a number on the mat with sticks, bundles (and rafts), then "That's it".
*  - Bundle: tie loose sticks into bundles of ten, then "That's it".
*  - Swap: untie one bundle into ten sticks, then "That's it".
*  - Read and more: four number cards, the question said in tens and ones.
*
* Each go comes with its help level from the server: 5 is a labelled mat with a count under each place, down to 0 numbers only
* (a Peek brings the bundles back). A wrong try shows why (ShowWhy), a second one is "Let's look together" (LookTogether, the
* mat labelled with every count), then "Now you try one like it" (a sister go: the same key with its number moved by 1 or 2, never sent or saved; a wrong
* tap on it shows why once and marks the original's right answer). The answer is never shown or said before the child has found it. Only the
* tries are sent; the server replays them.
*/
var RIGHT_MS = 1900;
var WOBBLE_MS = 500;
/** After a wrong try "That's it" waits this long unless the child changes the mat. */
var THINK_MS = 2e3;
var GUIDE_MS = 2600;
/** How long "60 + 3 = 63" stays after it is said, before "Now you try one like it". */
var TOGETHER_HOLD_MS = 2500;
var MAX_TENS = 19;
var MAX_HUNDREDS = 9;
var RAFT_TIP_KEY = "lizard-raft-tip";
var matsAlike = (a, b) => a.h === b.h && a.t === b.t && a.o === b.o;
/** What a build, tie or untie go sends: the number built, or bundles x 100 + sticks. */
var pickOf = (go, mat) => go.kind === "build" ? matValue(mat) : mat.t * 100 + mat.o;
/** The mat a "Let's look together" shows: what the answer is made of, or the picture the question is about. */
function targetMat(go) {
	if (go.kind === "bundle" || go.kind === "swap") return {
		h: 0,
		t: Math.floor(go.answer / 100),
		o: go.answer % 100
	};
	return matOf(go.kind === "more" ? go.n : go.answer);
}
var spoken = (mat, places) => placesWords(places === 3 ? matValue(mat) : mat.t * 10 + mat.o);
var showBundleButtons = (step, firstGuidedGo) => step > 3 && !firstGuidedGo;
/** Up to ten loose sticks in a ten-frame (two rows of five), one stick in each square. */
function StickFrame({ n, extra = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `lz-frame${extra ? " lz-frame--extra" : ""}`,
		role: "img",
		"aria-label": extra ? `${n} more sticks` : `${n} sticks in a ten-frame`,
		children: Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "lz-frame__cell",
			children: i < n && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stick, {})
		}, i))
	});
}
function Ones({ o, frame, colours }) {
	if (frame) {
		const first = Math.min(o, 10);
		const rest = Math.max(0, o - 10);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "lz-frames",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StickFrame, { n: first }), rest > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StickFrame, {
				n: rest,
				extra: true
			})]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: Array.from({ length: o }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stick, { tone: colours ? "plain" : "gone" }, i)) });
}
function MatView({ mat, places, labels, counts, colours, frame, label, edit, small, lit }) {
	const cols = [
		...places === 3 ? [{
			p: "h",
			name: WORDS.hundreds,
			n: mat.h
		}] : [],
		{
			p: "t",
			name: WORDS.tens,
			n: mat.t
		},
		{
			p: "o",
			name: WORDS.ones,
			n: mat.o
		}
	];
	const first = {
		h: 0,
		t: mat.h,
		o: mat.h + mat.t
	};
	const toneAt = (p, i) => lit === void 0 ? colours ? "plain" : "gone" : first[p] + i < lit ? "plain" : "gone";
	const now = (p, i) => lit !== void 0 && first[p] + i === lit - 1;
	const wrap = (p, i, el) => lit === void 0 ? el : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `lz-count${now(p, i) ? " lz-count--now" : ""}`,
		children: el
	}, i);
	const piece = (p, i) => wrap(p, i, p === "h" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Raft, { tone: toneAt(p, i) }, i) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bundle, { tone: toneAt(p, i) }, i));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `lz-mat lz-mat--${places}${small ? " lz-mat--small" : ""}${colours ? "" : " lz-mat--plain"}`,
		role: "img",
		"aria-label": label,
		children: cols.map(({ p, name, n }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `lz-place lz-place--${p}`,
			children: [
				labels && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "lz-place__name",
					children: name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lz-place__pieces",
					children: p === "o" && lit === void 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ones, {
						o: n,
						frame: frame && labels,
						colours
					}) : p === "o" ? Array.from({ length: n }, (_, i) => wrap(p, i, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stick, { tone: toneAt(p, i) }, i))) : Array.from({ length: n }, (_, i) => piece(p, i))
				}),
				counts && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "lz-place__count",
					children: n
				}),
				edit && (p === "o" || (p === "h" ? edit.withRafts : edit.withBundles || n > 0)) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "lz-place__btns",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "lz-step",
							disabled: n === 0,
							onClick: () => edit.take(p),
							"aria-label": p === "h" ? WORDS.takeRaft : p === "t" ? WORDS.takeBundle : WORDS.takeStick,
							children: ["−", edit.hand === p && edit.handTake && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "lz" })]
						}),
						(p !== "t" || edit.withBundles) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "lz-step lz-step--add",
							onClick: () => edit.add(p),
							"aria-label": p === "h" ? WORDS.addRaft : p === "t" ? WORDS.addBundle : WORDS.addStick,
							children: ["+", edit.hand === p && !edit.handTake && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "lz" })]
						}),
						p === "o" && edit.addTen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "lz-step lz-step--add lz-step--ten",
							disabled: edit.tenOff,
							onClick: edit.addTen,
							"aria-label": WORDS.addTenSticksLabel,
							children: WORDS.addTenSticks
						})
					]
				})
			]
		}, p))
	});
}
/** "Let's look together" counting aloud: the pieces light up one at a time with the running total, then the parts come together. */
function CountPicture({ mat, places, filled }) {
	const n = matValue(mat);
	const steps = countSteps(n);
	const parts = countParts(n);
	const done = filled >= steps.length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "lz-counting",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MatView, {
			mat,
			places,
			labels: true,
			counts: done,
			colours: true,
			frame: false,
			label: `The model: ${spoken(mat, places)}.`,
			lit: filled
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "lz-counting__total",
			"aria-live": "polite",
			children: done && parts.length > 1 ? `${parts.join(" + ")} = ${n}` : filled > 0 ? steps[filled - 1] : "\xA0"
		})]
	});
}
/** The child's own bundles and sticks (or the card they picked), small, with the number we need beside it. */
function TryPicture({ mat, places, need, picked }) {
	const label = picked !== void 0 ? `You picked ${picked}: ${spoken(mat, places)}.` : `${WORDS.yourMat}: ${spoken(mat, places)}.`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "lz-try",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MatView, {
			mat,
			places,
			labels: true,
			counts: true,
			colours: true,
			frame: false,
			label,
			small: true
		}), need !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "lz-need",
			children: [WORDS.weNeed, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: need })]
		})]
	});
}
/** Does this go have a raft in it? A Bundle or Swap go's answer is bundles x 100 + sticks, so only its starting number counts. */
var hasRaft = (go) => go.kind === "bundle" || go.kind === "swap" ? go.n >= 100 : go.n >= 100 || go.answer >= 100;
function Goes({ guided = false, seen, onMarkSeen, onSeen, round, scenery, friend, sound, say, onDone }) {
	const goes = (0, import_react.useMemo)(() => showRound(round), [round]);
	const [taps, setTaps] = (0, import_react.useState)([]);
	const [at, setAt] = (0, import_react.useState)(0);
	const [phase, setPhase] = (0, import_react.useState)("ask");
	const [gs, setGs] = (0, import_react.useState)(NEW_GO);
	const [tapped, setTapped] = (0, import_react.useState)([]);
	const [whyTap, setWhyTap] = (0, import_react.useState)(0);
	const [wobble, setWobble] = (0, import_react.useState)(null);
	const [shake, setShake] = (0, import_react.useState)(false);
	const [peek, setPeek] = (0, import_react.useState)(false);
	const [pose, setPose] = (0, import_react.useState)("sit");
	const [mat, setMat] = (0, import_react.useState)(goes[0].from);
	const [tip, setTip] = (0, import_react.useState)(false);
	/** The mat last sent wrong (it cannot be sent twice), and what the panel shows about the last wrong try. */
	const [lastTried, setLastTried] = (0, import_react.useState)(null);
	const [shown, setShown] = (0, import_react.useState)(null);
	const [held, setHeld] = (0, import_react.useState)(false);
	/** "Now you try one like it": a local sister of the go (never sent). Null on the go itself. */
	const [sister, setSister] = (0, import_react.useState)(null);
	/** The sister was tapped wrong: the why shows once, then the go itself comes back with its right answer marked. */
	const [sisterMissed, setSisterMissed] = (0, import_react.useState)(false);
	const [marked, setMarked] = (0, import_react.useState)(false);
	const [struggle, setStruggle] = (0, import_react.useState)(false);
	const run = (0, import_react.useRef)(0);
	const since = (0, import_react.useRef)(Date.now());
	/** When this go appeared, for the question note. */
	const goAt = (0, import_react.useRef)(Date.now());
	/** Set by the first move on this question, so the end of its read-aloud no longer restarts the clock. */
	const tappedYet = (0, import_react.useRef)(false);
	const timers = (0, import_react.useRef)([]);
	const heading = (0, import_react.useRef)(null);
	const later = (ms, f) => timers.current.push(window.setTimeout(f, ms));
	const clearTimers = () => {
		timers.current.forEach((t) => window.clearTimeout(t));
		timers.current = [];
	};
	(0, import_react.useEffect)(() => clearTimers, []);
	const seenKinds = useSeenKinds(seen, onMarkSeen);
	const [demoed, setDemoed] = (0, import_react.useState)([]);
	const { look, start: startLook, skip } = useLookTogether(say);
	const guideHand = useGuidedFirstGo(guided && at === 0, GUIDE_MS);
	const base = goes[Math.min(at, goes.length - 1)];
	const go = sister ?? base;
	const cardGo = go.choices.length > 0;
	const wrongs = gs.wrong;
	const pic = pictureFor(go, wrongs, tapped, struggle);
	const canPeek = cardGo && go.l === 1 && round.help !== "off" && pic.level <= 1;
	const seeing = gs.phase === "look" || gs.phase === "redo";
	const pictured = cardGo ? pic.pictured || peek || seeing : true;
	const labels = seeing || (cardGo ? pic.labels : pic.level >= 2);
	const counts = seeing || pic.counts;
	const colours = seeing || pic.colours || !cardGo && pic.level >= 2;
	const places = Math.max(go.n, go.answer >= 100 && go.kind !== "bundle" && go.kind !== "swap" ? go.answer : 0) >= 100 ? 3 : 2;
	const solved = phase !== "ask";
	const introKind = phase === "ask" && (go.kind === "swap" || go.kind === "bundle") && !seenKinds.has(go.kind) && demoed.length < 2 ? go.kind : null;
	const demo = useKindDemo({
		kind: introKind,
		seen: seenKinds,
		mark: (kinds) => {
			setDemoed((d) => [...d, ...kinds.filter((k) => !d.includes(k))]);
			onSeen(kinds);
			return seenKinds.mark(kinds);
		},
		steps: introKind ? DEMO_STEPS[introKind] : [],
		say
	});
	const demoing = introKind !== null;
	(0, import_react.useEffect)(() => {
		if (demoing) return;
		if (at === 0) heading.current?.focus();
		let live = true;
		tappedYet.current = false;
		since.current = Date.now();
		goAt.current = Date.now();
		setPose("sit");
		setPeek(false);
		setMat(go.from);
		guideHand.start();
		say(askLine(go), () => {
			if (live && !tappedYet.current) since.current = Date.now();
		});
		if (hasRaft(go)) {
			let seen = false;
			try {
				seen = localStorage.getItem(RAFT_TIP_KEY) === "seen";
			} catch {}
			if (!seen) setTip(true);
		}
		return () => {
			live = false;
		};
	}, [
		at,
		goes,
		demoing
	]);
	function closeTip() {
		setTip(false);
		try {
			localStorage.setItem(RAFT_TIP_KEY, "seen");
		} catch {}
	}
	(0, import_react.useEffect)(() => {
		if (tip) say(WORDS.raftTip);
	}, [tip, say]);
	function nextGo(all) {
		clearTimers();
		noteQuestion({
			spot: "Lizard bundles",
			skipped: false,
			ms: Math.max(0, Date.now() - goAt.current - RIGHT_MS)
		});
		if (at + 1 < goes.length) {
			setAt(at + 1);
			setPhase("ask");
			setGs(NEW_GO);
			setTapped([]);
			setLastTried(null);
			setShown(null);
			setHeld(false);
			setSister(null);
			setSisterMissed(false);
			setMarked(false);
			return;
		}
		setPhase("done");
		later(400, () => onDone(all));
	}
	function pick(value, line) {
		if (phase !== "ask" || gs.phase === "look" || sisterMissed) return;
		tappedYet.current = true;
		guideHand.stop();
		const now = Date.now();
		if (sister && !tapRight(sister, value)) {
			const key = line(value);
			setSisterMissed(true);
			setWobble(value);
			setShake(true);
			if (sound) playSound("tap");
			later(WOBBLE_MS, () => {
				setWobble(null);
				setShake(false);
			});
			setShown({
				mat: cardGo ? matOf(value) : mat,
				line: tryLine(sister, mat, key, value),
				picked: cardGo ? value : void 0
			});
			setWhyTap((n) => n + 1);
			say(cardGo || key === "tie" ? WHY_LINES[key] : WORDS.lookAtYours);
			later(2600, () => {
				setSister(null);
				setSisterMissed(false);
				setMarked(true);
				setShown(null);
				setLastTried(null);
				setWobble(null);
				setMat(cardGo ? base.from : targetMat(base));
				since.current = Date.now();
			});
			return;
		}
		const sent = sister ? base.answer : value;
		const next = [...taps, {
			pick: sent,
			ms: now - since.current
		}];
		since.current = now;
		setTaps(next);
		if (!sister && !tapRight(go, value)) {
			const state = stepGo(gs, "wrong");
			setGs(state);
			setTapped((t) => [...t, value]);
			setWobble(value);
			setShake(true);
			setWhyTap((n) => n + 1);
			if (sound) playSound("tap");
			later(WOBBLE_MS, () => {
				setWobble(null);
				setShake(false);
			});
			const key = line(value);
			setShown({
				mat: cardGo ? matOf(value) : mat,
				line: tryLine(go, mat, key, value),
				picked: cardGo ? value : void 0
			});
			if (!cardGo) {
				setLastTried(mat);
				setHeld(true);
				later(THINK_MS, () => setHeld(false));
			}
			if (state.phase === "look") {
				const counting = countsLook(go) ? countSteps(matValue(targetMat(go))) : null;
				startLook({
					anchor: at,
					steps: counting ? counting.length : 3,
					openingLine: WORDS.lookTitle,
					fillLine: counting ? countIntro(matValue(targetMat(go))) : lookLine(go),
					...counting ? {
						stepLine: (k) => String(counting[k - 1]),
						waitForVoice: true,
						endLine: togetherLine(matValue(targetMat(go))),
						endHoldMs: TOGETHER_HOLD_MS
					} : {},
					onEnd: () => {
						setGs((s) => stepGo(s, "lookDone"));
						const sis = sisterGo(round, at, base);
						setSister(sis);
						setMat((sis ?? base).from);
						setLastTried(null);
						setShown(null);
						since.current = Date.now();
						if (sis) say(WORDS.nowYouTry, () => say(askLine(sis)));
					}
				});
			} else say(cardGo || key === "tie" ? WHY_LINES[key] : WORDS.lookAtYours);
			return;
		}
		clearTimers();
		seenKinds.mark([go.kind]);
		onSeen([go.kind]);
		run.current = gs.wrong > 0 ? run.current + 1 : 0;
		if (run.current >= 3) setStruggle(true);
		setGs(stepGo(gs, "right"));
		setPhase("right");
		setPose("eat");
		say(WORDS.right[at % WORDS.right.length]);
		if (sound) playSound("badge");
		later(RIGHT_MS, () => nextGo(next));
	}
	const pickCard = (n) => pick(n, (v) => go.wrongs.find((w) => w.n === v)?.kind ?? "near");
	const submitMat = () => pick(pickOf(go, mat), () => go.kind === "build" && mat.o >= 10 ? "tie" : go.kind);
	const changeMat = (f) => {
		if (solved || gs.phase === "look" || sisterMissed) return;
		tappedYet.current = true;
		guideHand.stop();
		setHeld(false);
		setMat(f);
	};
	const add = (p) => changeMat((m) => p === "o" ? {
		...m,
		o: Math.min(19, m.o + 1)
	} : p === "t" ? {
		...m,
		t: Math.min(MAX_TENS, m.t + 1)
	} : {
		...m,
		h: Math.min(MAX_HUNDREDS, m.h + 1)
	});
	const take = (p) => changeMat((m) => p === "o" ? {
		...m,
		o: Math.max(0, m.o - 1)
	} : p === "t" ? {
		...m,
		t: Math.max(0, m.t - 1)
	} : {
		...m,
		h: Math.max(0, m.h - 1)
	});
	const addTen = () => changeMat((m) => m.o > 9 ? m : {
		...m,
		o: m.o + 10
	});
	const tieTen = () => changeMat((m) => m.o >= 10 ? {
		...m,
		o: m.o - 10,
		t: m.t + 1
	} : m);
	const tieRaft = () => changeMat((m) => m.t >= 10 ? {
		...m,
		t: m.t - 10,
		h: m.h + 1
	} : m);
	const untieOne = () => changeMat((m) => m.t >= 1 ? {
		...m,
		t: m.t - 1,
		o: m.o + 10
	} : m);
	const made = at + (phase === "ask" ? 0 : 1);
	const target = targetMat(go);
	const showMat = cardGo ? pictured : true;
	const editing = go.kind === "build";
	const inRedoTry = gs.phase === "redo" && gs.wrong > 2;
	const wrongPlace = !editing || !inRedoTry || !shown ? null : places === 3 && mat.h !== targetMat(go).h ? "h" : mat.t !== targetMat(go).t ? "t" : "o";
	const handAt = guideHand.pointing && editing ? "o" : wrongPlace;
	const handTake = handAt !== null && handAt === wrongPlace && mat[wrongPlace] > target[wrongPlace];
	const withRafts = places === 3;
	const matLabel = cardGo ? `The bundles and sticks: ${spoken(matOf(go.n), places)}.` : `Your mat: ${spoken(mat, places)}.`;
	const canTieTen = mat.o >= 10;
	const firstGuided = guided && at === 0;
	const tying = editing && !showBundleButtons(round.step, firstGuided);
	const nudged = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		nudged.current = false;
	}, [at, goes]);
	(0, import_react.useEffect)(() => {
		if (tying && !solved && tappedYet.current && mat.o >= 10 && !nudged.current) {
			nudged.current = true;
			say(WORDS.tieNudge);
		}
	}, [mat.o]);
	const sendable = !solved && gs.phase !== "look" && !sisterMissed && !held && !matsAlike(mat, go.from) && !(lastTried && matsAlike(mat, lastTried));
	if (demoing) {
		const mat = demoMat(introKind, demo.step);
		const tie = introKind === "bundle";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `lz-play lz-scene--${scenery}`,
			style: sceneStyle(scenery),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "lz-sr",
					tabIndex: -1,
					ref: heading,
					children: WORDS.makeMat
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lz-stage",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "lz-stage__friend",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
								friend,
								pose: "sit"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "lz-ask",
							"aria-live": "polite",
							children: DEMO_STEPS[introKind][demo.step].line
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lz-board lz-board--demo",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MatView, {
								mat,
								places: 2,
								labels: true,
								counts: true,
								colours: true,
								frame: false,
								label: `${WORDS.yourMat}: ${spoken(mat, 2)}.`
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "lz-actions",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									tabIndex: -1,
									className: "lz-btn lz-btn--tie lz-btn--lit",
									disabled: true,
									children: [tie ? WORDS.tieTen : WORDS.untieOne, demo.target && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "lz" })]
								})
							})]
						})
					]
				}, "demo"),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoBar, {
					prefix: "lz",
					skipLabel: WORDS.skipDemo,
					canSkip: demo.canSkip,
					onSkip: demo.skip
				})
			]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `lz-play lz-scene--${scenery}`,
		style: sceneStyle(scenery),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "lz-sr",
				tabIndex: -1,
				ref: heading,
				children: cardGo ? WORDS.pickCard : WORDS.makeMat
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lz-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lz-progress",
					"aria-label": WORDS.goesDone(made, 10),
					children: Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i < made ? "lz-pip lz-pip--done" : "lz-pip" }, i))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HearAgain, {
					prefix: "lz",
					label: WORDS.hearAgain,
					onHear: () => say(askLine(go))
				})]
			}),
			tip && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FirstTimeTip, {
				prefix: "lz",
				who: WORDS.tipWho,
				face: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "lz-tip__face",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
						friend,
						pose: "sit"
					})
				}),
				say: WORDS.raftTip,
				n: 0,
				of: 1,
				inline: true,
				nextLabel: "Next",
				lastLabel: WORDS.gotIt,
				closeLabel: WORDS.closeTip,
				onNext: closeTip,
				onClose: closeTip
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lz-stage",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "lz-stage__friend",
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
							friend,
							pose
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "lz-ask",
						"aria-live": "polite",
						children: askLine(go)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `lz-board${shake ? " lz-board--shake" : ""}`,
						children: [
							showMat && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MatView, {
								mat: cardGo ? matOf(go.n) : mat,
								places,
								labels,
								counts: counts && (!cardGo || go.kind === "more" || pic.counts || seeing),
								colours,
								frame: labels && !cardGo,
								label: matLabel,
								edit: editing && !solved ? {
									add,
									take,
									hand: handAt,
									handTake,
									withBundles: showBundleButtons(round.step, firstGuided),
									withRafts,
									addTen: tying && !firstGuided ? addTen : void 0,
									tenOff: mat.o > 9
								} : void 0
							}),
							!showMat && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "lz-nopic",
								children: [WORDS.peek, "?"]
							}),
							!cardGo && !solved && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "lz-actions",
								children: [
									editing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: `lz-btn lz-btn--tie${canTieTen ? " lz-btn--lit" : ""}`,
										disabled: !canTieTen,
										onClick: tieTen,
										children: WORDS.tieTen
									}), withRafts && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: `lz-btn lz-btn--tie${mat.t >= 10 ? " lz-btn--lit" : ""}`,
										disabled: mat.t < 10,
										onClick: tieRaft,
										children: WORDS.tieRaft
									})] }),
									go.kind === "bundle" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: `lz-btn lz-btn--tie${canTieTen ? " lz-btn--lit" : ""}`,
										disabled: !canTieTen,
										onClick: tieTen,
										children: WORDS.tieTen
									}),
									go.kind === "swap" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "lz-btn lz-btn--tie lz-btn--lit",
										disabled: mat.t < 1,
										onClick: untieOne,
										children: WORDS.untieOne
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "lz-btn lz-btn--go",
										disabled: !sendable,
										onClick: submitMat,
										children: WORDS.thatsIt
									})
								]
							})
						]
					}),
					canPeek && !peek && phase === "ask" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "lz-button lz-peek",
						onClick: () => setPeek(true),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "🪵"
							}),
							" ",
							WORDS.peek
						]
					})
				]
			}, at),
			(gs.phase === "why" || inRedoTry || sisterMissed) && shown && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShowWhy, {
				prefix: "lz",
				tapKey: whyTap,
				picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TryPicture, {
					mat: shown.mat,
					places,
					need: go.kind === "build" ? go.n : null,
					picked: shown.picked
				}),
				line: shown.line
			}),
			gs.phase === "look" && look && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookTogether, {
				prefix: "lz",
				title: WORDS.lookTitle,
				picture: countsLook(go) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CountPicture, {
					mat: target,
					places,
					filled: look.filled
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MatView, {
					mat: target,
					places,
					labels: true,
					counts: true,
					colours: true,
					frame: false,
					label: `The model: ${spoken(target, places)}.`
				}),
				line: countsLook(go) ? countIntro(matValue(target)) : lookLine(go),
				skipLabel: WORDS.skip,
				canSkip: look.canSkip,
				onSkip: skip
			}),
			gs.phase === "redo" && !inRedoTry && !sisterMissed && !marked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NowYouTry, {
				prefix: "lz",
				line: WORDS.nowYouTry
			}),
			cardGo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lz-cards",
				role: "group",
				"aria-label": WORDS.pickCard,
				children: (phase === "ask" ? pic.choices : go.choices).map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: gs.phase === "look" || sisterMissed,
					className: `lz-choice${wobble === n ? " lz-choice--wobble" : ""}${(solved || marked) && n === go.answer ? " lz-choice--right" : ""}${solved && n !== go.answer ? " lz-choice--off" : ""}`,
					onClick: () => pickCard(n),
					"aria-label": String(n),
					children: n
				}, `${at}-${n}`))
			})
		]
	});
}
//#endregion
//#region src/games/lizard/LizardGame.tsx
/**
* Lizard’s Bundles (docs/LIZARD-PLAN.md): each day, ten goes tying sticks into bundles of ten (and bundles into rafts of a hundred),
* building, reading, tying, untying and making ten more or less. Each day's first finish changes one bundle in the den (twine,
* then bronze, silver and gold); thirty days win the Golden Raft, and a new friend has a new den. The screens only show what the
* backend says. Copied from Pigeon's Number Line (a model, not a dependency).
*/
/** This game talks unless it's turned off: many of its players read slowly. Remembered on this device. */
var VOICE_KEY = "lizard-voice";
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
			if (on) speak(text, VOICE_FOLDER, onEnd);
			else onEnd?.();
		}, [on]),
		available: canReadAloud()
	};
}
function LizardGame({ backend, onExit, extra }) {
	const [state, setState] = (0, import_react.useState)(null);
	const [screen, setScreen] = (0, import_react.useState)({ kind: "loading" });
	const [failed, setFailed] = (0, import_react.useState)(null);
	const fail = (0, import_react.useCallback)((e) => setFailed(e instanceof LizardError ? e.message : WORDS.wentWrong), []);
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
		if (soundOn) playSound(result.goldenRaft ? "win" : "badge");
	}, fail);
	const rootRef = (0, import_react.useRef)(null);
	useGameKeys(rootRef, screen.kind !== "play");
	let body;
	if (failed) body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "lz-message",
		children: failed
	});
	else if (!state || screen.kind === "loading") body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "lz-message",
		children: "…"
	});
	else if (screen.kind === "play") {
		const den = denAfter(state.daysDone);
		body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Goes, {
			guided: state.daysDone === 0,
			seen: state.seen ?? [],
			onMarkSeen: backend.markSeen,
			onSeen: (k) => setState((st) => st && {
				...st,
				seen: [.../* @__PURE__ */ new Set([...st.seen ?? [], ...k])]
			}),
			round: screen.round,
			scenery: den.today,
			friend: den.friend,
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
		className: "lz-root lz-root--cover",
		ref: rootRef,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lz-bar kit-ph-bar",
				children: [
					onExit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "lz-button",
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
						className: "lz-button",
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
						className: "lz-button",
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "lz-button" })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TurnPhoneCard, { want: "portrait" }),
			body,
			extra?.({ reload })
		]
	});
}
/** Lizard's den on the home and finish screens: ten bundles in a row, and the friend beside them. */
function Den({ scenery, bundles, friend, pose }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `lz-tree lz-scene--${scenery}`,
		style: sceneStyle(scenery),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "lz-tree__bundles",
			role: "img",
			"aria-label": `${bundles.filter((c) => c.metal !== "twine").length} of 10 bundles changed`,
			children: bundles.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "lz-tree__spot",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bundle, {
					metal: c.metal,
					glow: c.glow,
					painted: true
				})
			}, i))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "lz-tree__friend",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
				friend,
				pose
			})
		})]
	});
}
function Home({ state, say, onPlay }) {
	const den = denAfter(state.daysDone);
	const name = FRIEND_NAMES[den.friend];
	const doneToday = state.lastDay === state.today;
	const title = den.day === 0 && den.prizes > 0 ? WORDS.nextFriend(name) : WORDS.wants(name);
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
		className: "lz-home kit-ph-home",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Den, {
			scenery: den.today,
			bundles: den.bundles.map((metal) => ({ metal })),
			friend: den.friend,
			pose: "sit"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "lz-panel kit-ph-panel",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					tabIndex: -1,
					ref: heading,
					children: title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "lz-day",
					children: WORDS.dayCount(Math.min(den.day + 1, DAYS_PER_RAFT))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NextPartChip, {
					noun: WORDS.part,
					done: doneToday,
					onHear: say
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "lz-chip",
					children: WORDS.step(state.step)
				}),
				doneToday && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: WORDS.doneToday }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--play lz-play-button kit-ph-go",
					"data-key": "enter",
					onClick: onPlay,
					children: doneToday ? WORDS.playAgain : WORDS.play
				}),
				den.prizes > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "lz-shelf",
					"aria-label": WORDS.prizesWon(den.prizes),
					children: Array.from({ length: den.prizes }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "lz-shelf__prize",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoldenRaft, {})
					}, i))
				})
			]
		})]
	});
}
/** A bundle changes colour, or, on the thirtieth day, the Golden Raft is won. */
function Finish({ result, say, onNext }) {
	const den = denAfter(result.goldenRaft ? result.daysDone - 1 : result.daysDone);
	const bundles = result.goldenRaft ? Array.from({ length: 10 }, () => ({
		metal: "gold",
		glow: true
	})) : den.bundles.map((metal, i) => ({
		metal,
		glow: i === result.bundleChanged
	}));
	const changed = result.bundleChanged === null ? null : bundles[result.bundleChanged].metal;
	const name = FRIEND_NAMES[den.friend];
	const main = result.goldenRaft ? WORDS.goldenRaft(name) : changed ? WORDS.bundleTurned(changed) : WORDS.doneToday;
	const up = result.step !== result.stepBefore ? result.step : null;
	const how = WORDS.how[finishBand(result.firstRight)];
	const line = finishLine(main, how, up);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `lz-home kit-ph-home${result.goldenRaft ? " lz-home--prize" : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Den, {
			scenery: result.goldenRaft ? "gold" : den.today,
			bundles,
			friend: den.friend,
			pose: "cheer"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(WhatsNext, {
			prefix: "lz",
			game: "lizard",
			wearMe: result.goldenRaft,
			title: main,
			spoken: line,
			buttonLabel: "OK",
			say,
			onNext,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "lz-chip",
					children: how
				}),
				up && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "lz-chip",
					children: WORDS.nextStep(up)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "lz-chip",
					children: WORDS.firstTime(result.firstRight, 10)
				}),
				result.goldenRaft && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "lz-prize",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoldenRaft, {})
				})
			]
		})]
	});
}
//#endregion
//#region src/games/lizard/LizardPlay.tsx
/**
* Lizard’s Bundles in the hub, on the school's `lizard` server function (src/data/lizard.ts). The preview plays the same
* screens on the browser-only trial backend instead.
*/
function LizardPlay() {
	const navigate = useNavigate();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LizardGame, {
		backend: liveLizard,
		onExit: () => navigate("/")
	});
}
//#endregion
export { LizardPlay };

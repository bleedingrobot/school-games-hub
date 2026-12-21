import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound } from "./AchievementPop-DOZROv5k.js";
import { wa as penguinPairs } from "./registry-CrLE76EO.js";
import "./ladder-DXE0-xb9.js";
import { o as noteQuestion } from "./questionLog-BICzmRF_.js";
import { c as stepGo, r as NEW_GO } from "./juniorClasses-Dg4bTUHZ.js";
import { a as liveHop, c as replay, f as METALS, g as sisterHop, h as showRound, l as wrongFirstRun, m as kindOfKey, p as pondAfter, s as HopError, u as DAYS_PER_JAR } from "./hop-BKaTTk67.js";
import { n as WORDS } from "./words-iRxHyZAE.js";
import { n as TurnPhoneCard, t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak, t as canReadAloud } from "./speech-B5eBjngU.js";
import { l as useNavigate } from "./hooks-DndnuZ8k.js";
import { c as useKindDemo, f as WhatsNext, g as HearAgain, l as useSeenKinds, o as useGameKeys, s as DemoBar } from "./kit-Bej5Vtz7.js";
import { t as useGameSwitch } from "./classSwitches-DEdWiKiV.js";
import { t as NextPartChip } from "./NextPartChip-0HNYeQW8.js";
import { i as useLookTogether, n as NowYouTry, r as ShowWhy, t as LookTogether } from "./ShowWhy-BVCRGQs-.js";
import { t as finishBand } from "./finishBand-GQLJKZdA.js";
import { n as friendArt, r as paint, t as FRIEND_NAMES } from "./art-58PGwjYm.js";
//#region src/games/hop/voiceLines.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/** Relative to the page (like public/stockfish), so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/hop/";
/** What the home screen says: who wants to cross, and "come back tomorrow" once today's pad has changed. */
function homeLine(title, doneToday) {
	return doneToday ? [title, WORDS.doneToday].join("\n") : title;
}
/** A hop read aloud; the very first hop of the first challenge also says how to play. */
function hopLine(spoken, guideStart) {
	return guideStart ? `${spoken} ${WORDS.guideStart}` : spoken;
}
/**
* What the finish screen says, part by part: the title (the opening for how the day went, then what turned; on a golden day the
* prize, then the opening), the tricky-day chip, "next time we count in fives" when the child moved up a step, the signpost.
*/
function finishLine(title, tricky, stepUp, signpost = false) {
	const said = [...title];
	if (tricky) said.push(WORDS.trickyChip);
	if (stepUp) said.push(WORDS.stepUp(stepUp));
	if (signpost) said.push(WORDS.signpost);
	return said.join("\n");
}
//#endregion
//#region src/games/hop/HopArt.tsx
var import_jsx_runtime = require_jsx_runtime();
/** A stand-in Hop: a round green clay-ish frog with big eyes and a blue scarf. */
function DrawnFrog({ pose }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 100 100",
		className: "hp-drawn",
		"aria-hidden": "true",
		children: [
			pose === "leap" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M30 70 Q12 88 4 96",
				stroke: "#3c9a35",
				strokeWidth: "9",
				strokeLinecap: "round",
				fill: "none"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M70 70 Q88 88 96 96",
				stroke: "#3c9a35",
				strokeWidth: "9",
				strokeLinecap: "round",
				fill: "none"
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "22",
				cy: "80",
				rx: "16",
				ry: "10",
				fill: "#3c9a35"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "78",
				cy: "80",
				rx: "16",
				ry: "10",
				fill: "#3c9a35"
			})] }),
			pose === "cheer" || pose === "wave" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M30 58 Q18 40 14 26",
				stroke: "#4fb045",
				strokeWidth: "8",
				strokeLinecap: "round",
				fill: "none"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M70 58 Q82 40 86 26",
				stroke: "#4fb045",
				strokeWidth: "8",
				strokeLinecap: "round",
				fill: "none"
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "34",
				cy: "86",
				rx: "7",
				ry: "5",
				fill: "#4fb045"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "66",
				cy: "86",
				rx: "7",
				ry: "5",
				fill: "#4fb045"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "50",
				cy: "64",
				rx: "32",
				ry: pose === "crouch" ? 21 : 25,
				fill: "#5cbf4a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "50",
				cy: "72",
				rx: "20",
				ry: "13",
				fill: "#d9f2b4"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "44",
				cy: "62",
				r: "1.6",
				fill: "#8a6a3a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "60",
				cy: "58",
				r: "1.4",
				fill: "#8a6a3a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M26 52 Q50 62 74 52 L72 58 Q50 68 28 58 Z",
				fill: "#3d7fd6"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "35",
				cy: "38",
				r: "13",
				fill: "#5cbf4a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "65",
				cy: "38",
				r: "13",
				fill: "#5cbf4a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "35",
				cy: "37",
				r: "9",
				fill: "#f6c73c"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "65",
				cy: "37",
				r: "9",
				fill: "#f6c73c"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "36",
				cy: "38",
				r: "5",
				fill: "#1b2340"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "66",
				cy: "38",
				r: "5",
				fill: "#1b2340"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "38",
				cy: "36",
				r: "1.8",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "68",
				cy: "36",
				r: "1.8",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M38 50 Q50 58 62 50",
				stroke: "#1b2340",
				strokeWidth: "2.5",
				strokeLinecap: "round",
				fill: "none"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "30",
				cy: "49",
				r: "3.5",
				fill: "#f59ab0",
				opacity: "0.7"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "70",
				cy: "49",
				r: "3.5",
				fill: "#f59ab0",
				opacity: "0.7"
			})
		]
	});
}
var FRIEND_EMOJI = {
	hop: "🐸",
	gecko: "🦎",
	weta: "🦗",
	tuatara: "🦎",
	kiwi: "🥝",
	ruru: "🦉"
};
/** Whoever is crossing the pond: Hop, or a later friend. */
function Friend({ friend, pose, className = "" }) {
	const src = friendArt(friend, pose);
	const cls = `hp-friend hp-friend--${pose} ${className}`;
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: cls,
		src,
		alt: ""
	});
	if (friend === "hop") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cls,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DrawnFrog, { pose })
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `${cls} hp-friend--emoji`,
		"aria-hidden": "true",
		title: FRIEND_NAMES[friend],
		children: FRIEND_EMOJI[friend]
	});
}
/** A lily pad: a metal (or plain green), and its number on a light disc, or a glowing empty ring for the gap. */
function LilyPad({ metal, value, gap, glow, className = "" }) {
	const src = paint(gap ? "pads/gap" : `pads/${metal}`);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `hp-pad hp-pad--${gap ? "gap" : metal}${glow ? " hp-pad--glow" : ""} ${className}`,
		children: [
			src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "hp-pad__art",
				src,
				alt: ""
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
				viewBox: "0 0 100 70",
				className: "hp-pad__art",
				"aria-hidden": "true",
				children: gap ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
					cx: "50",
					cy: "35",
					rx: "44",
					ry: "29",
					fill: "rgb(160 240 255 / 0.12)",
					stroke: "#bff3ff",
					strokeWidth: "4",
					strokeDasharray: "10 7"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M50 35 L58 6 A46 31 0 1 1 42 6 Z",
					className: "hp-pad__leaf"
				})
			}),
			value != null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "hp-pad__num",
				children: value
			}),
			gap && value == null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "hp-pad__num hp-pad__num--gap",
				children: "?"
			})
		]
	});
}
/** A glow-worm carrying a number on its glowing bead. */
function GlowWorm({ value, cheer }) {
	const src = paint(cheer ? "things/glowworm-cheer" : "things/glowworm-float");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "hp-worm__art",
		src,
		alt: ""
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 60 30",
		className: "hp-worm__bug",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M8 24 Q16 10 30 14 Q44 18 52 8",
				stroke: "#eafbe0",
				strokeWidth: "9",
				strokeLinecap: "round",
				fill: "none"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "51",
				cy: "8",
				r: "2",
				fill: "#1b2340"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M46 12 Q49 14 52 12",
				stroke: "#1b2340",
				strokeWidth: "1.4",
				fill: "none",
				strokeLinecap: "round"
			})
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "hp-worm__bead",
		children: value
	})] });
}
//#endregion
//#region src/games/hop/demo.tsx
var isDemoKind = (kind) => kind === "back" || kind === "offset";
/** What the hop looks like: the pads (the gap is the answer), the size of the hop and which way. */
var EXAMPLES = {
	back: {
		pads: [
			9,
			8,
			7,
			6
		],
		gap: 2,
		size: 1,
		back: true,
		hand: 0
	},
	offset: {
		pads: [
			7,
			12,
			17,
			22
		],
		gap: 2,
		size: 5,
		back: false,
		hand: 0
	}
};
/** The hand's target on each step: `start` (the first pad) or `gap` (the missing pad). */
var DEMO_STEPS = {
	back: [
		{
			line: WORDS.demoBack[0],
			target: "start"
		},
		{
			line: WORDS.demoBack[1],
			target: "gap"
		},
		{ line: WORDS.nowTry }
	],
	offset: [
		{
			line: WORDS.demoFrom[0],
			target: "start"
		},
		{
			line: WORDS.demoFrom[1],
			target: "gap"
		},
		{ line: WORDS.nowTry }
	]
};
/** The demo's picture: a row of pads like the real one, with the hand and the missing pad filled in as Hop says it. */
function DemoScene({ kind, step, padMetal, friend }) {
	const ex = EXAMPLES[kind];
	const target = DEMO_STEPS[kind][step]?.target;
	const filled = step >= 1;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "hp-row",
		"aria-hidden": "true",
		style: { ["--hp-n"]: ex.pads.length },
		children: [
			ex.pads.slice(0, -1).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "hp-arc hp-arc--full",
				style: { ["--hp-i"]: i },
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "hp-arc__label",
					children: [ex.back ? "−" : "+", ex.size]
				})
			}, `arc${i}`)),
			ex.pads.map((n, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "hp-row__spot",
				style: { ["--hp-i"]: i },
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LilyPad, {
					metal: padMetal,
					value: i === ex.gap && !filled ? null : n,
					gap: i === ex.gap && !filled,
					glow: i === ex.gap && filled
				}), (target === "start" && i === ex.hand || target === "gap" && i === ex.gap) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "hp-hand hp-hand--pad",
					children: "👆"
				})]
			}, i)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "hp-row__frog",
				style: { ["--hp-i"]: filled ? ex.gap : ex.gap - 1 },
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
					friend,
					pose: filled ? "leap" : "wait"
				})
			})
		]
	});
}
//#endregion
//#region src/games/hop/HundredsBoard.tsx
/**
* The hundreds board helper: a button on the play screen opens a 1 to 100 board the child can use while counting.
* Tapping a number lights it up (tap again to turn it off), so they can mark the numbers they count through.
* It only helps the child see: nothing on it is sent to the server or counted.
*/
/** 1 to 100, or 101 to 200 while counting past 100 (the same ten by ten board, so the tens line up). */
var numbers = (high) => Array.from({ length: 100 }, (_, i) => i + 1 + (high ? 100 : 0));
/**
* `counting` (set while Hop counts the row in "Let's look together"): the board is shown open with these numbers lit, in
* gold, as well as the ones the child lit. They go when the counting ends.
*/
function HundredsBoard({ counting = null, high = false }) {
	const [openByChild, setOpen] = (0, import_react.useState)(false);
	const open = openByChild || counting !== null;
	const [lit, setLit] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const toggle = (n) => setLit((was) => {
		const next = new Set(was);
		if (!next.delete(n)) next.add(n);
		return next;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		className: "hp-button hp-board-toggle",
		"aria-expanded": open,
		"aria-controls": "hp-board",
		onClick: () => setOpen(!openByChild),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"aria-hidden": "true",
			children: "🔢 "
		}), open ? WORDS.boardHide : high ? WORDS.boardShowHigh : WORDS.boardShow]
	}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "hp-board",
		id: "hp-board",
		role: "group",
		"aria-label": WORDS.board,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "hp-board__grid",
			children: numbers(high).map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: `hp-board__cell${lit.has(n) || counting?.includes(n) ? " hp-board__cell--lit" : ""}${n % 10 === 0 ? " hp-board__cell--ten" : ""}`,
				"aria-pressed": lit.has(n),
				onClick: () => toggle(n),
				children: n
			}, n))
		}), lit.size > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "hp-board__clear",
			onClick: () => setLit(/* @__PURE__ */ new Set()),
			children: WORDS.boardClear
		})]
	})] });
}
//#endregion
//#region src/games/hop/Pond.tsx
var BACK = {
	bronze: "back/pond",
	silver: "back/river",
	gold: "back/forest"
};
/** Where the scene's painted background is, if it has been painted, as a CSS value. */
var backFor = (scenery) => {
	const src = paint(BACK[scenery]);
	return src ? { "--hp-back": `url("${src}")` } : {};
};
/** Pad i's place across the pond, in % of the scene: a gentle wave from bottom left to the far bank on the right. */
var padPlace = (i) => ({
	x: 13 + i * 6.8,
	y: 74 - i * 3.4 + Math.sin(i * 1.1) * 3
});
function Pond({ scenery, pads, friend, pose, at = -1 }) {
	const party = paint("things/party");
	const place = at < 0 ? {
		x: 5,
		y: 76
	} : at >= pads.length ? {
		x: 92,
		y: 36
	} : padPlace(at);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `hp-pond hp-pond--${scenery}`,
		style: backFor(scenery),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hp-stars",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hp-bank hp-bank--near",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hp-party",
				"aria-hidden": "true",
				children: party ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: party,
					alt: ""
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "hp-party__cave" }), Array.from({ length: 7 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "hp-party__thread",
					style: {
						left: `${18 + i * 10}%`,
						height: `${30 + i * 37 % 40}%`
					}
				}, i))] })
			}),
			pads.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "hp-pond__spot",
				style: {
					left: `${padPlace(i).x}%`,
					top: `${padPlace(i).y}%`
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LilyPad, {
					metal: p.metal,
					glow: p.glow
				})
			}, i)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "hp-pond__friend",
				style: {
					left: `${place.x}%`,
					top: `${place.y}%`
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
//#region src/games/hop/WhyPicture.tsx
var Pad = ({ n, mod = "", children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
	className: `hp-mini__pad ${mod}`,
	children: [n ?? "?", children]
});
var Arc = ({ label, mod = "" }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
	className: `hp-mini__arc ${mod}`,
	children: label
});
function WhyPicture({ hop, kind, wrong, friend }) {
	const sign = hop.back ? "−" : "+";
	const frog = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "hp-mini__frog",
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
			friend,
			pose: "wait"
		})
	});
	const start = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pad, {
		n: hop.before,
		mod: "hp-mini__pad--here",
		children: frog
	});
	const hopped = `${sign}${hop.size}`;
	const wrongHop = `${wrong > hop.before ? "+" : "−"}${Math.abs(wrong - hop.before)}`;
	let rows;
	switch (kind) {
		case "off1":
			rows = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "hp-mini__row",
				children: [
					start,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Arc, {
						label: hopped,
						mod: "hp-mini__arc--lit"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pad, {
						n: hop.answer,
						mod: "hp-mini__pad--glow"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pad, {
						n: wrong,
						mod: "hp-mini__pad--ghost"
					})
				]
			});
			break;
		case "stay":
			rows = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "hp-mini__row",
				children: [
					start,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Arc, { mod: "hp-mini__arc--empty" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pad, { mod: "hp-mini__pad--gap" })
				]
			});
			break;
		case "far":
			rows = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "hp-mini__row",
				children: [
					start,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Arc, {
						label: hopped,
						mod: "hp-mini__arc--lit"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pad, { mod: "hp-mini__pad--gap" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Arc, {
						label: hopped,
						mod: "hp-mini__arc--ghost"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pad, {
						n: wrong,
						mod: "hp-mini__pad--ghost"
					})
				]
			});
			break;
		default: rows = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "hp-mini__row",
			children: [
				start,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Arc, {
					label: hopped,
					mod: "hp-mini__arc--lit"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pad, { mod: "hp-mini__pad--gap" })
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "hp-mini__row",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pad, { n: hop.before }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Arc, {
					label: wrongHop,
					mod: "hp-mini__arc--ghost"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pad, {
					n: wrong,
					mod: "hp-mini__pad--ghost"
				})
			]
		})] });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "hp-mini",
		"aria-hidden": "true",
		children: rows
	});
}
//#endregion
//#region src/games/hop/Hops.tsx
/**
* Today's challenge: ten hops. Each hop is a row of lily pads counting in equal steps, with Hop sitting on the pad
* before the glowing gap. The child taps the glow-worm with the missing number and Hop jumps onto the pad; a wrong
* glow-worm wobbles and drifts back, with no penalty. The step ("+2") shows on each hop's arc on bronze days, faintly on
* silver days, and not at all on gold days. The last hop or hops count back: one from the first day a step is secure going forward, up to three, and three on gold days as Hop hops home.
*
* Mistakes that teach (maths review R5, shared/kit/mistakes.ts). The first wrong glow-worm of a hop greys out (and can't be
* tapped again) and a small row of pads shows the mistake behind it, with its line read aloud. The second stops the free
* taps: "Let's look together", Hop hops the row from its first pad saying each number while the 100 board lights them,
* then "Now you try one like it": a sister hop (another fact of the same step and direction, the labels at the child's own
* level, nothing pointed at, never sent). A right glow-worm on it sends the first hop's right pick instead; a wrong one shows why,
* then the first hop comes back with its right glow-worm pointed at. Only the first glow-worm of a hop is scored (shared/hop/play.ts), so a hop found after looking is not a clean right.
*/
var LAND_MS = 750;
var WOBBLE_MS = 500;
/** How long a wrong glow-worm on the sister shows its why-line, before the first hop's right glow-worm is pointed at. */
var SISTER_WHY_MS = 2600;
/** The 100 board only opens by itself where it sits beside the pond (CSS: 900px and wider); on a phone it would cover the pads. */
var wideBoard = () => typeof window !== "undefined" && !!window.matchMedia?.("(min-width: 900px)").matches;
/** The glow-worms in a new order, for "Now you try" (only where they sit changes, not which is which). */
function shuffled(items) {
	const out = [...items];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}
function Hops({ round, help, labels = true, padMetal, scenery, friend, guide = false, seenKinds, markSeen, sound, say, onDone }) {
	const hops = (0, import_react.useMemo)(() => showRound(round), [round]);
	const [taps, setTaps] = (0, import_react.useState)([]);
	const [at, setAt] = (0, import_react.useState)(0);
	const [phase, setPhase] = (0, import_react.useState)("ask");
	const [wobble, setWobble] = (0, import_react.useState)(null);
	/** Three hops in a row began with a wrong glow-worm: full labels for the rest of this round (not saved; the child's own help is). */
	const [boosted, setBoosted] = (0, import_react.useState)(false);
	/** The wrong glow-worms tapped on this hop: greyed out, and not tappable again until "Now you try". */
	const [tried, setTried] = (0, import_react.useState)([]);
	/** The last wrong glow-worm, shown with its picture and line until the next tap. */
	const [why, setWhy] = (0, import_react.useState)(null);
	/** The hop's place in the two-tap flow: the second wrong glow-worm is "Let's look together". */
	const go = (0, import_react.useRef)(NEW_GO);
	const [redo, setRedo] = (0, import_react.useState)(false);
	/** "Now you try one like it": the sister hop (local only, never in `taps`, nothing on it marked) and the child's one wrong glow-worm on it. */
	const [sister, setSister] = (0, import_react.useState)(null);
	/** After a wrong glow-worm on the sister: the first hop's right glow-worm is pointed at, so nobody is stuck. */
	const [stuck, setStuck] = (0, import_react.useState)(false);
	/** How many times "Now you try" has come round on this hop: each reshuffles the glow-worms. */
	const [redoCount, setRedoCount] = (0, import_react.useState)(0);
	const { look, start: startLook, skip: skipLook } = useLookTogether(say);
	const since = (0, import_react.useRef)(Date.now());
	/** When this go appeared, for the note the teacher's Students tab counts. */
	const goShown = (0, import_react.useRef)(Date.now());
	(0, import_react.useEffect)(() => {
		goShown.current = Date.now();
	}, [at]);
	/** Set by the first tap on this question, so the end of its read-aloud no longer restarts the clock. */
	const tappedYet = (0, import_react.useRef)(false);
	const timers = (0, import_react.useRef)([]);
	const heading = (0, import_react.useRef)(null);
	const later = (ms, f) => timers.current.push(window.setTimeout(f, ms));
	(0, import_react.useEffect)(() => {
		const pending = timers.current;
		return () => pending.forEach((t) => window.clearTimeout(t));
	}, []);
	const kinds = useSeenKinds(seenKinds, markSeen);
	const [demoKinds, setDemoKinds] = (0, import_react.useState)([]);
	const thisKind = kindOfKey(round.hops[Math.min(at, round.hops.length - 1)]?.key ?? "");
	const demoFor = isDemoKind(thisKind) && !kinds.has(thisKind) && phase === "ask" && !(guide && at === 0) && (demoKinds.includes(thisKind) || demoKinds.length < 2) ? thisKind : null;
	(0, import_react.useEffect)(() => {
		if (demoFor && !demoKinds.includes(demoFor)) setDemoKinds((d) => [...d, demoFor]);
	}, [demoFor, demoKinds]);
	const demo = useKindDemo({
		kind: demoFor,
		seen: kinds,
		mark: kinds.mark,
		steps: demoFor ? DEMO_STEPS[demoFor] : [],
		say
	});
	const demoActive = demoFor !== null;
	(0, import_react.useEffect)(() => {
		if (at === 0) heading.current?.focus();
		let live = true;
		tappedYet.current = false;
		since.current = Date.now();
		if (demoActive) return;
		say(hopLine(hops[at].spoken, guide && at === 0), () => {
			if (live && !tappedYet.current) since.current = Date.now();
		});
		return () => {
			live = false;
		};
	}, [
		at,
		hops,
		say,
		demoActive
	]);
	const base = hops[Math.min(at, hops.length - 1)];
	const hop = sister ? sister.hop : base;
	const pads = hop.parts.map((p) => p.replace(/,$/, "")).map((p) => p === "?" ? null : Number(p));
	const gap = pads.indexOf(null);
	const sign = round.hops[at]?.key.includes(":back:") ? "−" : "+";
	const helpAt = (i) => labels ? round.hops[i]?.h ?? help : "none";
	const shown = boosted ? "full" : helpAt(at);
	const worms = (0, import_react.useMemo)(() => sister ? sister.hop.choices : redoCount > 0 ? shuffled(hops[Math.min(at, hops.length - 1)].choices) : hops[Math.min(at, hops.length - 1)].choices, [
		hops,
		at,
		redoCount,
		sister
	]);
	/** "Hear it again": the why-line if one is showing, otherwise the question (not the look-together step, and no first-go intro). */
	function hearAgain() {
		if (look) return;
		say(why ? WORDS.why(why.kind, hop) : hopLine(hop.spoken, false), () => {
			if (!tappedYet.current) since.current = Date.now();
		});
	}
	/** The second wrong glow-worm of a hop: Hop hops the row from its first pad to the answer, saying each number. */
	function lookTogether() {
		const counted = hop.terms.slice(0, hop.gap + 1);
		setWhy(null);
		startLook({
			anchor: hop.gap,
			steps: counted.length,
			openingLine: WORDS.lookTogether,
			fillLine: WORDS.lookCount(hop, counted),
			onEnd: () => {
				go.current = stepGo(go.current, "lookDone");
				setTried([]);
				setRedo(true);
				since.current = Date.now();
				const sis = sisterHop(round, at, base);
				if (!sis) setRedoCount((c) => c + 1);
				setSister(sis ? {
					hop: sis,
					wrong: null
				} : null);
				say(WORDS.nowTry, sis ? () => say(hopLine(sis.spoken, false)) : void 0);
			}
		});
	}
	/** A tap on the sister. Never saved or sent: a right one ends the hop with the FIRST hop's right pick, which is what the server replays. */
	function pickSister(s, n) {
		if (s.wrong !== null) return;
		tappedYet.current = true;
		if (n === s.hop.answer) {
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
			hop: s.hop,
			wrong: n
		});
		setTried([n]);
		setWobble(n);
		if (sound) playSound("tap");
		later(WOBBLE_MS, () => setWobble(null));
		const kind = s.hop.wrongs.find((w) => w.n === n).kind;
		setWhy({
			n,
			kind
		});
		say(WORDS.why(kind, s.hop));
		later(SISTER_WHY_MS, () => {
			setSister(null);
			setWhy(null);
			setTried([]);
			setStuck(true);
		});
	}
	/** The hop is found: Hop jumps onto the pad, then the next hop (or the end). */
	function rightTap(next, n) {
		noteQuestion({
			spot: "Glow-worm pond",
			skipped: false,
			ms: Date.now() - goShown.current
		});
		go.current = stepGo(go.current, "right");
		if (thisKind) kinds.mark([thisKind]);
		setWhy(null);
		setRedo(false);
		setPhase("jump");
		say(WORDS.yes(n));
		if (sound) playSound("hop");
		later(1400, () => {
			if (at + 1 >= hops.length) {
				setPhase("done");
				later(LAND_MS, () => onDone(next));
			} else {
				setAt(at + 1);
				setTried([]);
				setRedoCount(0);
				setSister(null);
				setStuck(false);
				setPhase("ask");
			}
		});
	}
	function pick(n) {
		if (phase !== "ask" || look || demoActive || tried.includes(n)) return;
		if (sister) return pickSister(sister, n);
		tappedYet.current = true;
		const now = Date.now();
		const next = [...taps, {
			pick: n,
			ms: now - since.current
		}];
		since.current = now;
		setTaps(next);
		if (n !== hop.answer) {
			setWobble(n);
			setTried([...tried, n]);
			if (sound) playSound("tap");
			later(WOBBLE_MS, () => setWobble(null));
			go.current = stepGo(go.current, "wrong");
			const struggling = labels && !boosted && wrongFirstRun(replay(round, next).answers) >= 3 && round.hops.some((_, i) => i >= at && helpAt(i) !== "full");
			if (struggling) setBoosted(true);
			if (go.current.phase === "look") {
				lookTogether();
				return;
			}
			const kind = hop.wrongs.find((w) => w.n === n).kind;
			setWhy({
				n,
				kind
			});
			const line = WORDS.why(kind, hop);
			if (struggling) say(line, () => say(WORDS.labelsBack));
			else say(line);
			return;
		}
		rightTap(next, n);
	}
	const pointAt = phase === "ask" && !look && !sister && (guide && at === 0 || stuck) ? hop.answer : null;
	const counted = look ? Math.max(look.filled, 0) : null;
	const sitting = counted !== null ? Math.max(counted - 1, 0) : phase === "ask" ? gap - 1 : gap;
	const made = at + (phase === "ask" ? 0 : 1);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `hp-play hp-pond--${scenery}`,
		style: backFor(scenery),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hp-stars",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "hp-sr",
				tabIndex: -1,
				ref: heading,
				children: WORDS.pickWorm
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "hp-top",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "hp-progress",
						"aria-label": WORDS.hopsMade(made, 10),
						children: Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i < made ? "hp-pip hp-pip--done" : "hp-pip" }, i))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HearAgain, {
						prefix: "hp",
						label: WORDS.hearAgain,
						onHear: hearAgain
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HundredsBoard, {
						high: hop.of === 200,
						counting: look && wideBoard() ? hop.terms.slice(0, look.filled) : null
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "hp-ask",
				"aria-live": "polite",
				children: hop.prompt
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "hp-stage",
				children: [
					why && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShowWhy, {
						prefix: "hp",
						tapKey: taps.length,
						picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WhyPicture, {
							hop,
							kind: why.kind,
							wrong: why.n,
							friend
						}),
						line: WORDS.why(why.kind, hop)
					}),
					look && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookTogether, {
						prefix: "hp",
						title: WORDS.lookTogether,
						picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "hp-counted",
							children: hop.terms.slice(0, look.filled).join(", ") || "\xA0"
						}),
						line: WORDS.lookCount(hop, hop.terms.slice(0, hop.gap + 1)),
						skipLabel: WORDS.goOn,
						canSkip: look.canSkip,
						onSkip: skipLook
					}),
					redo && !why && !look && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NowYouTry, {
						prefix: "hp",
						line: WORDS.nowTry
					}),
					demoFor && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoScene, {
						kind: demoFor,
						step: demo.step,
						padMetal,
						friend
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoBar, {
						prefix: "hp",
						skipLabel: WORDS.skipDemo,
						canSkip: demo.canSkip,
						onSkip: demo.skip
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						hidden: demoActive,
						className: "hp-row",
						style: { ["--hp-n"]: pads.length },
						children: [
							pads.slice(0, -1).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `hp-arc hp-arc--${shown}${i === gap - 1 ? " hp-arc--next" : ""}`,
								style: { ["--hp-i"]: i },
								children: shown !== "none" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "hp-arc__label",
									children: [sign, hop.size]
								})
							}, `arc${i}`)),
							pads.map((n, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hp-row__spot",
								style: { ["--hp-i"]: i },
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LilyPad, {
									metal: padMetal,
									value: i === gap ? phase === "ask" && !(counted !== null && counted > gap) ? null : hop.answer : n,
									gap: i === gap && phase === "ask" && !(counted !== null && counted > gap),
									glow: i === gap && phase !== "ask" || counted !== null && i < counted
								})
							}, i)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `hp-row__frog${phase === "jump" ? " hp-row__frog--jump" : ""}`,
								style: { ["--hp-i"]: sitting },
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
									friend,
									pose: phase === "done" ? "cheer" : phase === "jump" ? "leap" : "wait"
								})
							})
						]
					}, at)
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				hidden: demoActive,
				className: `hp-worms${look ? " hp-worms--off" : ""}`,
				role: "group",
				"aria-label": WORDS.pickWorm,
				children: worms.map((n, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					disabled: tried.includes(n) || look !== null || demoActive || sister !== null && sister.wrong !== null,
					className: `hp-worm${wobble === n ? " hp-worm--wobble" : ""}${tried.includes(n) ? " hp-worm--tried" : ""}${phase !== "ask" && n === hop.answer ? " hp-worm--gone" : ""}${n === pointAt ? " hp-worm--pointed" : ""}`,
					style: { ["--hp-i"]: i },
					onClick: () => pick(n),
					"aria-label": n === pointAt ? `${n}, ${WORDS.guideHere}` : String(n),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GlowWorm, { value: n }), n === pointAt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "hp-hand",
						"aria-hidden": "true",
						children: "👆"
					})]
				}, `${at}-${n}`))
			})
		]
	});
}
//#endregion
//#region src/games/hop/HopGame.tsx
/**
* Hop's Glow-worm Pond (docs/HOP-PLAN.md): each day, ten hops counting in tens, fives or twos. Each day's first finish
* changes one magic lily pad (bronze, then silver, then gold); thirty days bring Hop to the Glow-worm Party and win the
* Golden Glow Jar, and a new friend crosses a fresh pond. The screens only show what the backend says.
*/
/** This game talks unless it's turned off: most of its players can't read yet. Remembered on this device. */
var VOICE_KEY = "hop-voice";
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
function HopGame({ backend, onExit, nextGame, extra }) {
	const [state, setState] = (0, import_react.useState)(null);
	const [screen, setScreen] = (0, import_react.useState)({ kind: "loading" });
	const [failed, setFailed] = (0, import_react.useState)(null);
	const fail = (0, import_react.useCallback)((e) => setFailed(e instanceof HopError ? e.message : WORDS.wentWrong), []);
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
	const markSeen = (kinds) => {
		setState((s) => s && {
			...s,
			seen: [.../* @__PURE__ */ new Set([...s.seen, ...kinds])]
		});
		return backend.markSeen(kinds);
	};
	const play = () => backend.start().then((round) => setScreen({
		kind: "play",
		round
	}), fail);
	const done = (seed, taps) => backend.finish(seed, taps).then((result) => {
		setState((s) => s && {
			...s,
			daysDone: result.daysDone,
			lastPadDay: result.lastPadDay,
			step: result.step,
			topSecure: result.topSecure
		});
		setScreen({
			kind: "finish",
			result
		});
		if (soundOn) playSound(result.jar ? "win" : "badge");
	}, fail);
	let body;
	if (failed) body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "hp-message",
		children: failed
	});
	else if (!state || screen.kind === "loading") body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "hp-message",
		children: "…"
	});
	else if (screen.kind === "play") {
		const pond = pondAfter(state.daysDone);
		body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hops, {
			round: screen.round,
			help: pond.help,
			labels: state.labels,
			padMetal: METALS[Math.floor(pond.day / 10)],
			scenery: pond.today,
			friend: pond.friend,
			guide: state.daysDone === 0 && state.lastPadDay === null,
			seenKinds: state.seen,
			markSeen,
			sound: soundOn,
			say: voice.say,
			onDone: (taps) => done(screen.round.seed, taps)
		});
	} else if (screen.kind === "finish") body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Finish, {
		result: screen.result,
		say: voice.say,
		nextGame,
		onNext: () => setScreen({ kind: "home" })
	});
	else body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Home, {
		state,
		say: voice.say,
		onPlay: play
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "hp-root hp-root--cover",
		ref: rootRef,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "hp-bar kit-ph-bar",
				children: [
					onExit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "hp-button",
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
						className: "hp-button",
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
						className: "hp-button",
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "hp-button" })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TurnPhoneCard, { want: "landscape" }),
			body,
			extra?.({ reload })
		]
	});
}
function Home({ state, say, onPlay }) {
	const pond = pondAfter(state.daysDone);
	const name = FRIEND_NAMES[pond.friend];
	const doneToday = state.lastPadDay === state.today;
	const title = pond.day === 0 && pond.jars > 0 ? WORDS.nextFriend(name) : WORDS.wants(name);
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		heading.current?.focus();
		say(homeLine(title, doneToday));
	}, [
		say,
		doneToday,
		title
	]);
	const jar = paint("things/jar");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "hp-home kit-ph-home",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pond, {
			scenery: pond.today,
			pads: pond.pads.map((metal) => ({ metal })),
			friend: pond.friend,
			pose: "wave"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "hp-panel kit-ph-panel",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					tabIndex: -1,
					ref: heading,
					children: title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "hp-day",
					children: WORDS.dayCount(Math.min(pond.day + 1, DAYS_PER_JAR))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NextPartChip, {
					noun: WORDS.part,
					done: doneToday,
					onHear: say
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "hp-chip",
					children: WORDS.counting(state.step)
				}),
				doneToday && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: WORDS.doneToday }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--play hp-play-button kit-ph-go",
					"data-key": "enter",
					onClick: onPlay,
					children: doneToday ? WORDS.playAgain : WORDS.play
				}),
				pond.jars > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "hp-shelf",
					"aria-label": WORDS.jars(pond.jars),
					children: Array.from({ length: pond.jars }, (_, i) => jar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: jar,
						alt: ""
					}, i) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "hp-jar" }, i))
				})
			]
		})]
	});
}
/** A pad changes colour, or, on the thirtieth day, Hop reaches the Glow-worm Party and the Golden Glow Jar is won. */
function Finish({ result, say, nextGame, onNext }) {
	const pond = pondAfter(result.jar ? result.daysDone - 1 : result.daysDone);
	const pads = result.jar ? Array.from({ length: 10 }, () => ({
		metal: "gold",
		glow: true
	})) : pond.pads.map((metal, i) => ({
		metal,
		glow: i === result.padChanged
	}));
	const changed = result.padChanged === null ? null : pads[result.padChanged].metal;
	const name = FRIEND_NAMES[pond.friend];
	const band = finishBand(result.firstRight ?? 5);
	const opening = WORDS.how[band];
	const tail = result.jar ? null : changed ? WORDS.padTurned(changed) : WORDS.doneToday;
	const main = tail === null ? WORDS.jar(name) : `${opening} ${tail}`;
	const stepUp = result.step !== result.stepBefore ? WORDS.stepUp(result.step) : null;
	const signpost = result.topSecure && result.step === result.stepBefore && nextGame ? nextGame : null;
	const line = finishLine(tail === null ? [main, opening] : [opening, tail], band === "tricky", result.step !== result.stepBefore ? result.step : null, !!signpost);
	const cushion = paint("things/jar-cushion");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `hp-home kit-ph-home${result.jar ? " hp-home--jar" : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pond, {
			scenery: result.jar ? "gold" : pond.today,
			pads,
			friend: pond.friend,
			pose: "cheer",
			at: result.jar ? 10 : result.padChanged ?? -1
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(WhatsNext, {
			prefix: "hp",
			game: "hop",
			wearMe: result.jar,
			title: main,
			spoken: line,
			note: stepUp,
			buttonLabel: "OK",
			say,
			onNext,
			children: [
				result.jar && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "hp-chip",
					children: opening
				}),
				band === "tricky" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "hp-chip",
					children: WORDS.trickyChip
				}),
				result.jar && (cushion ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					className: "hp-prize",
					src: cushion,
					alt: "The Golden Glow Jar"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "hp-jar hp-jar--big",
					role: "img",
					"aria-label": "The Golden Glow Jar"
				})),
				signpost && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "hp-signpost",
					onClick: signpost.open,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(signpost.Icon, { size: 56 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: WORDS.signpost })]
				})
			]
		})]
	});
}
//#endregion
//#region src/games/hop/HopPlay.tsx
/**
* Hop's Glow-worm Pond in the hub, on the school's `hop` server function (src/data/hop.ts). The preview plays the same
* screens on the browser-only trial backend instead. Once the twos are secure the finish screen points on to Penguin Pairs,
* when the class has it on (maths review R8).
*/
function HopPlay() {
	const navigate = useNavigate();
	const nextGame = useGameSwitch("korora") ? {
		name: WORDS.signpostGame,
		Icon: penguinPairs.Icon,
		open: () => navigate("/korora")
	} : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HopGame, {
		backend: liveHop,
		onExit: () => navigate("/"),
		nextGame
	});
}
//#endregion
export { HopPlay };

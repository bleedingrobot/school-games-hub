import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound } from "./AchievementPop-DOZROv5k.js";
import { P as WORDS } from "./registry-CrLE76EO.js";
import { o as noteQuestion } from "./questionLog-BICzmRF_.js";
import { c as stepGo, r as NEW_GO } from "./juniorClasses-Dg4bTUHZ.js";
import { S as sisterGo, _ as isBigGarden, a as liveSwamphen, b as rowLengths, d as FRIEND_NAMES, g as fairShare, l as DAYS_PER_GARDEN, m as gardenAfter, p as ROWS, s as SwamphenError, v as pictureFor, w as viewFor, x as showRound, y as pictureOf } from "./swamphen-rc3U012-.js";
import { n as TurnPhoneCard, t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak, t as canReadAloud } from "./speech-B5eBjngU.js";
import { a as swamphen_sit_default, c as pigeon_cheer_default, d as heron_sit_default, f as heron_cheer_default, i as tui_cheer_default, l as kea_sit_default, n as weka_cheer_default, o as swamphen_cheer_default, r as tui_sit_default, s as pigeon_sit_default, t as weka_sit_default, u as kea_cheer_default } from "./weka-sit-BD9gOtqy.js";
import { l as useNavigate } from "./hooks-DndnuZ8k.js";
import { c as useKindDemo, f as WhatsNext, g as HearAgain, l as useSeenKinds, m as PointingHand, o as useGameKeys, p as useGuidedFirstGo, s as DemoBar, u as FirstTimeTip } from "./kit-Bej5Vtz7.js";
import { t as NextPartChip } from "./NextPartChip-0HNYeQW8.js";
import { i as useLookTogether, n as NowYouTry, r as ShowWhy, t as LookTogether } from "./ShowWhy-BVCRGQs-.js";
import { t as finishBand } from "./finishBand-GQLJKZdA.js";
//#region src/games/swamphen/art/paint/back/big-800.webp?url
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var big_800_default = new URL("big-800-BO-IMeEn.webp", import.meta.url).href;
//#endregion
//#region src/games/swamphen/art/paint/back/big.webp?url
var big_default = new URL("big-DLk_akQE.webp", import.meta.url).href;
//#endregion
//#region src/games/swamphen/art/paint/back/bronze-800.webp?url
var bronze_800_default = new URL("bronze-800-CPOTcPpd.webp", import.meta.url).href;
//#endregion
//#region src/games/swamphen/art/paint/back/bronze.webp?url
var bronze_default$1 = new URL("bronze-Crq6pJJG.webp", import.meta.url).href;
//#endregion
//#region src/games/swamphen/art/paint/back/gold-800.webp?url
var gold_800_default = new URL("gold-800-DwnFMkYD.webp", import.meta.url).href;
//#endregion
//#region src/games/swamphen/art/paint/back/gold.webp?url
var gold_default = new URL("gold-DJiR1nlg.webp", import.meta.url).href;
//#endregion
//#region src/games/swamphen/art/paint/back/silver-800.webp?url
var silver_800_default = new URL("silver-800-BdAstVsM.webp", import.meta.url).href;
//#endregion
//#region src/games/swamphen/art/paint/back/silver.webp?url
var silver_default$1 = new URL("silver-BG6CDMWN.webp", import.meta.url).href;
//#endregion
//#region src/games/swamphen/art/paint/garden/gate.webp?url
var gate_default = new URL("gate-B8-JYS8u.webp", import.meta.url).href;
//#endregion
//#region src/games/swamphen/art/paint/garden/mat.webp?url
var mat_default = new URL("mat-tK6GW4KB.webp", import.meta.url).href;
//#endregion
//#region src/games/swamphen/art/paint/reeds/amber.webp?url
var amber_default = new URL("amber-C85q0s2o.webp", import.meta.url).href;
//#endregion
//#region src/games/swamphen/art/paint/reeds/bronze.webp?url
var bronze_default = new URL("bronze-C4eywxyR.webp", import.meta.url).href;
//#endregion
//#region src/games/swamphen/art/paint/reeds/golden-garden.webp?url
var golden_garden_default = new URL("golden-garden-Ca1V7luq.webp", import.meta.url).href;
//#endregion
//#region src/games/swamphen/art/paint/reeds/green.webp?url
var green_default = new URL("green-Ekfxvp2s.webp", import.meta.url).href;
//#endregion
//#region src/games/swamphen/art/paint/reeds/mud.webp?url
var mud_default = new URL("mud-BQDPGWpk.webp", import.meta.url).href;
//#endregion
//#region src/games/swamphen/art/paint/reeds/reed.webp?url
var reed_default = new URL("reed-DBwXiTkT.webp", import.meta.url).href;
//#endregion
//#region src/games/swamphen/art/paint/reeds/silver.webp?url
var silver_default = new URL("silver-CDDz8mWV.webp", import.meta.url).href;
//#endregion
//#region src/games/swamphen/art.tsx
var import_jsx_runtime = require_jsx_runtime();
var FILES = /* #__PURE__ */ Object.assign({
	"./art/paint/back/big-800.webp": big_800_default,
	"./art/paint/back/big.webp": big_default,
	"./art/paint/back/bronze-800.webp": bronze_800_default,
	"./art/paint/back/bronze.webp": bronze_default$1,
	"./art/paint/back/gold-800.webp": gold_800_default,
	"./art/paint/back/gold.webp": gold_default,
	"./art/paint/back/silver-800.webp": silver_800_default,
	"./art/paint/back/silver.webp": silver_default$1,
	"./art/paint/friends/heron-cheer.webp": heron_cheer_default,
	"./art/paint/friends/heron-sit.webp": heron_sit_default,
	"./art/paint/friends/kea-cheer.webp": kea_cheer_default,
	"./art/paint/friends/kea-sit.webp": kea_sit_default,
	"./art/paint/friends/pigeon-cheer.webp": pigeon_cheer_default,
	"./art/paint/friends/pigeon-sit.webp": pigeon_sit_default,
	"./art/paint/friends/swamphen-cheer.webp": swamphen_cheer_default,
	"./art/paint/friends/swamphen-sit.webp": swamphen_sit_default,
	"./art/paint/friends/tui-cheer.webp": tui_cheer_default,
	"./art/paint/friends/tui-sit.webp": tui_sit_default,
	"./art/paint/friends/weka-cheer.webp": weka_cheer_default,
	"./art/paint/friends/weka-sit.webp": weka_sit_default,
	"./art/paint/garden/gate.webp": gate_default,
	"./art/paint/garden/mat.webp": mat_default,
	"./art/paint/reeds/amber.webp": amber_default,
	"./art/paint/reeds/bronze.webp": bronze_default,
	"./art/paint/reeds/golden-garden.webp": golden_garden_default,
	"./art/paint/reeds/green.webp": green_default,
	"./art/paint/reeds/mud.webp": mud_default,
	"./art/paint/reeds/reed.webp": reed_default,
	"./art/paint/reeds/silver.webp": silver_default
});
var paint = (path) => FILES[`./art/paint/${path}.webp`];
/** The home and play background for a day's colour, as CSS variables (a full and a small copy). Nothing if it is not painted. */
function sceneStyle(scenery) {
	const full = paint(`back/${scenery}`);
	if (!full) return void 0;
	return {
		"--sh-back": `url(${full})`,
		"--sh-back-small": `url(${paint(`back/${scenery}-800`) ?? full})`
	};
}
var BODY = {
	swamphen: {
		body: "#2c3a8c",
		belly: "#5a6ad0"
	},
	pigeon: {
		body: "#3f7d5a",
		belly: "#f6f1e4"
	},
	kea: {
		body: "#6a7d2a",
		belly: "#c9742f"
	},
	weka: {
		body: "#7a5a3a",
		belly: "#b08a5a"
	},
	tui: {
		body: "#1f5f6f",
		belly: "#2b3b55"
	},
	heron: {
		body: "#eeeeee",
		belly: "#ffffff"
	}
};
/** A round bird with a red shield and beak, in each friend's colours. */
function Friend({ friend, pose }) {
	const c = BODY[friend];
	const src = paint(`friends/${friend}-${pose === "cheer" ? "cheer" : "sit"}`);
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `sh-friend sh-friend--${pose} sh-friend--painted`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src,
			alt: "",
			"aria-hidden": "true",
			draggable: false
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sh-sr",
			children: FRIEND_NAMES[friend]
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `sh-friend sh-friend--${pose}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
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
					d: "M54 16 L62 17 L60 24 L55 24 Z",
					fill: "#d83a2e"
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
					stroke: "#d8553a",
					strokeWidth: "3",
					strokeLinecap: "round"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sh-sr",
			children: FRIEND_NAMES[friend]
		})]
	});
}
var METAL = {
	mud: "#8a6e4a",
	bronze: "#c8803a",
	silver: "#c9ced6",
	gold: "#f4c20d"
};
/** One reed row on the home screen: a short line of reeds, mud-brown until it changes. */
function ReedRow({ metal, glow = false }) {
	const fill = METAL[metal];
	const reed = paint(`reeds/${metal === "gold" ? "reed" : metal === "mud" ? "mud" : metal}`);
	if (reed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `sh-reedrow sh-reedrow--${metal} sh-reedrow--painted${glow ? " sh-reedrow--glow" : ""}`,
		children: Array.from({ length: 6 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: reed,
			alt: "",
			"aria-hidden": "true",
			draggable: false
		}, i))
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `sh-reedrow sh-reedrow--${metal}${glow ? " sh-reedrow--glow" : ""}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 120 30",
			width: "100%",
			height: "100%",
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "2",
				y: "24",
				width: "116",
				height: "5",
				rx: "2.5",
				fill: "#6a5636"
			}), [
				12,
				32,
				52,
				72,
				92,
				110
			].map((x, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: `M${x} 26 Q${x + (i % 2 ? 4 : -4)} 14 ${x} 4`,
				stroke: fill,
				strokeWidth: "5",
				fill: "none",
				strokeLinecap: "round"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: x,
				cy: "5",
				rx: "4",
				ry: "6",
				fill,
				stroke: "rgba(0,0,0,0.25)",
				strokeWidth: "1"
			})] }, x))]
		})
	});
}
function GoldenGarden() {
	const src = paint("reeds/golden-garden");
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "sh-golden",
		role: "img",
		"aria-label": "The Golden Reed Garden",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src,
			alt: "",
			draggable: false
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "sh-golden",
		role: "img",
		"aria-label": "The Golden Reed Garden",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
			viewBox: "0 0 120 60",
			width: "100%",
			height: "100%",
			"aria-hidden": "true",
			children: [
				8,
				26,
				44
			].map((y) => [
				14,
				34,
				54,
				74,
				94
			].map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: x + (y % 16 ? 8 : 0),
				cy: y,
				rx: "5",
				ry: "7",
				fill: "#f4c20d",
				stroke: "#b8860b",
				strokeWidth: "1.5"
			}, `${x}-${y}`)))
		})
	});
}
var CELL = 26;
var PAD = 8;
var EDGE = 26;
/** How one cell of a garden is drawn: the first row and column always show; only the inside fades or is covered by the mat. */
function cellMode(view, r, c, mat) {
	if (view !== "count" && view !== "rows" && view !== "bars" && view !== "edges") return "none";
	if (mat && r > 0 && c > 0) return "covered";
	if (view === "count" || view === "rows") return "full";
	return r === 0 || c === 0 ? "full" : "faint";
}
/**
* A garden of shoots. The help level's `view` sets how much it says: 'count' shades the rows and counts along them (not the
* last one: the child does the last jump), 'rows' shades them, 'bars' draws each row as a bar, 'edges' only the outline and the
* two edge numbers, and 'peek' and 'plain' show nothing. The total is never drawn.
*/
function Garden({ rows, cols, view, planted, mat = false, cutAt, short = false, small = false, lengths, label }) {
	const drawn = short ? rows + 1 : rows;
	const w = cols * CELL + 16 + (small ? 0 : EDGE) + (view === "count" && !small ? 30 : 0);
	const h = drawn * CELL + 16 + (small ? 0 : EDGE * .8);
	const shown = planted ?? drawn;
	const x0 = PAD + (small ? 0 : EDGE * .5);
	const green = paint("reeds/green");
	const amber = paint("reeds/amber");
	const matSrc = paint("garden/mat");
	const bands = view === "count" || view === "rows" || view === "bars";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: `sh-garden${small ? " sh-garden--small" : ""}`,
		viewBox: `0 0 ${w} ${h}`,
		role: "img",
		"aria-label": label,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: x0 - 4,
				y: 4,
				width: cols * CELL + 8,
				height: drawn * CELL + 8,
				rx: "8",
				fill: "#6b4f2c",
				opacity: view === "plain" || view === "peek" ? .25 : .85
			}),
			Array.from({ length: drawn }, (_, r) => {
				const here = r < shown;
				const cut = cutAt !== void 0 && r >= cutAt;
				const fade = short && r === rows;
				const colour = cut ? "#e8b04a" : r % 2 ? "#9bd06a" : "#7fbe4f";
				const y = PAD + r * CELL;
				const rowCovered = mat && r > 0;
				const len = lengths?.[r] ?? cols;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
					opacity: here ? fade ? .35 : 1 : .15,
					children: [
						bands && here && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: x0,
							y: y + 1,
							width: len * CELL,
							height: 24,
							rx: "6",
							fill: view === "bars" ? colour : colour,
							opacity: view === "bars" ? .95 : .5
						}),
						here && Array.from({ length: len }, (_, c) => {
							const mode = cellMode(view, r, c, mat);
							if (mode === "none" || mode === "covered") return null;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
								opacity: mode === "faint" ? .22 : 1,
								transform: `translate(${x0 + c * CELL + CELL / 2} ${y + CELL / 2})`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
									className: "sh-shoot",
									style: { animationDelay: `${(planted === void 0 ? r * 90 : 0) + c * 35}ms` },
									children: (cut ? amber : green) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("image", {
										href: cut ? amber : green,
										x: "-9",
										y: "-12",
										width: "18",
										height: "24",
										preserveAspectRatio: "xMidYMid meet"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										d: "M0 8 V-2",
										stroke: "#2f6b3f",
										strokeWidth: "3",
										strokeLinecap: "round"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
										cx: "0",
										cy: "-6",
										rx: "3.6",
										ry: "6",
										fill: cut ? "#c9862a" : "#3f8a3f"
									})] })
								})
							}, c);
						}),
						view === "count" && here && r < rows - 1 && !rowCovered && !fade && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
							className: "sh-count",
							style: { animationDelay: `${300 + r * 260}ms` },
							x: x0 + cols * CELL + 8,
							y: y + CELL / 2 + 5,
							fontSize: "14",
							fontWeight: "800",
							fill: "#1b2340",
							children: (r + 1) * cols
						})
					]
				}, r);
			}),
			mat && drawn > 1 && cols > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", { children: matSrc ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("image", {
				href: matSrc,
				x: x0 + CELL,
				y: 34,
				width: (cols - 1) * CELL,
				height: (drawn - 1) * CELL,
				preserveAspectRatio: "none"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: x0 + CELL,
				y: 34,
				width: (cols - 1) * CELL,
				height: (drawn - 1) * CELL,
				rx: "8",
				fill: "#b8793a",
				stroke: "#6b3f14",
				strokeWidth: "3"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: `M${x0 + CELL + 8} 42 H${x0 + cols * CELL - 8}`,
				stroke: "#d9a064",
				strokeWidth: "3",
				strokeDasharray: "6 5"
			})] }) }),
			cutAt !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: `M${x0 - 6} ${PAD + cutAt * CELL} H${x0 + cols * CELL + 6}`,
				stroke: "#d83a2e",
				strokeWidth: "3.5",
				strokeDasharray: "7 4"
			}),
			!small && view !== "plain" && !(view === "peek") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				fontSize: "15",
				fontWeight: "800",
				fill: "#1b2340",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
					x: x0 + cols * CELL / 2,
					y: h - 4,
					textAnchor: "middle",
					children: cols
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
					x: 4,
					y: PAD + drawn * CELL / 2 + 5,
					children: rows
				})]
			})
		]
	});
}
/**
* The Big Garden gate, on the finish screen the day a child passes every step before it: the painted gate's two doors swing
* open on the painted Big Garden, with a burst of golden reeds. Each door is one half of the same painting.
*/
function BigGate({ label }) {
	const gate = paint("garden/gate");
	const big = paint("back/big");
	const reed = paint("reeds/reed");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "sh-gate",
		role: "img",
		"aria-label": label,
		style: {
			"--sh-gate": gate ? `url(${gate})` : void 0,
			"--sh-big": big ? `url(${big})` : void 0
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-gate__garden" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-gate__door sh-gate__door--left" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sh-gate__door sh-gate__door--right" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sh-gate__burst",
				"aria-hidden": "true",
				children: Array.from({ length: 14 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sh-gate__reed",
					style: {
						"--a": `${i * 360 / 14}deg`,
						animationDelay: `${1100 + i % 4 * 90}ms`
					},
					children: reed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: reed,
						alt: "",
						draggable: false
					}) : "🌾"
				}, i))
			})
		]
	});
}
/** A pile of loose shoots, for sharing out and for the scatter card. */
function Pile({ n, label }) {
	const per = 10;
	const rowsN = Math.ceil(n / per);
	const green = paint("reeds/green");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		className: "sh-pile",
		viewBox: `0 0 192 ${rowsN * 22 + 12}`,
		role: "img",
		"aria-label": label,
		children: Array.from({ length: n }, (_, i) => {
			const x = 12 + i % per * 18 + Math.floor(i / per) % 2 * 5 + i * 7 % 5;
			const y = 14 + Math.floor(i / per) * 22 + i * 3 % 6;
			if (green) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("image", {
				href: green,
				x: x - 7,
				y: y - 10,
				width: "14",
				height: "20",
				transform: `rotate(${i * 37 % 50 - 25} ${x} ${y})`
			}, i);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: x,
				cy: y,
				rx: "4",
				ry: "7",
				fill: "#3f8a3f",
				transform: `rotate(${i * 37 % 50 - 25} ${x} ${y})`
			}, i);
		})
	});
}
/** Lanes for sharing: each lane is a button, and one tap deals one shoot into it. */
function DealLanes({ counts, glow = null, more = [], fair = false, still = false, onDeal, laneLabel }) {
	const green = paint("reeds/green");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `sh-lanes${counts.length >= 6 ? " sh-lanes--two" : ""}${fair ? " sh-lanes--fair" : ""}`,
		children: counts.map((n, r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			disabled: still,
			tabIndex: still ? -1 : 0,
			className: `sh-lane${glow === r ? " sh-lane--glow" : ""}${more.includes(r) ? " sh-lane--more" : ""}`,
			"aria-label": laneLabel(r + 1, n),
			onClick: () => onDeal?.(r),
			children: Array.from({ length: n }, (_, i) => green ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: green,
				alt: "",
				className: "sh-lane__reed"
			}, i) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sh-lane__reed",
				"aria-hidden": "true",
				children: "🌱"
			}, i))
		}, r))
	});
}
//#endregion
//#region src/games/swamphen/voiceLines.ts
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/swamphen/";
/** The question a go asks. */
function askLine({ kind, rows, cols, total }) {
	switch (kind) {
		case "equal": return "Which garden has equal rows?";
		case "plant": return `Plant ${rows} rows of ${cols}. How many shoots?`;
		case "mat": return `${rows} rows of ${cols} are under the mat. How many shoots?`;
		case "turn": return `${rows} rows of ${cols}. Turn the garden. Which garden is it now?`;
		case "which": return `Which garden is ${rows} rows of ${cols}?`;
		case "share": return `${total} shoots go into ${rows} equal rows. How many in each row?`;
		case "cut": return `${rows} rows of ${cols}. Here are 5 rows you know, and ${rows - 5} more row${rows - 5 === 1 ? "" : "s"}. How many shoots?`;
		default: return `${rows} rows of ${cols}. Think of 10 rows, then take one row away. How many shoots?`;
	}
}
/** After the first wrong tap: a word on the slip, never the answer. */
var SLIP_LINES = {
	added: "That adds the numbers. Count equal rows instead.",
	joined: "Those two digits are stuck together. Count the rows.",
	short: "That is a row too few. Count every row.",
	spare: "That has an extra row, or a few extra shoots. Count again.",
	forgot: "You left a row out. Count all the rows.",
	minus: "Sharing is not taking away. Deal the shoots into the rows.",
	rows: "That is how many rows there are. How many shoots in each one?",
	turned: "That garden is turned the other way. Look at the rows first.",
	unturned: "That is the garden before it was turned.",
	scatter: "Those shoots are not in rows. Look for equal rows.",
	uneven: "Look again. One row has a different number of shoots.",
	near: "Not quite. Count along the rows."
};
/** "Let's look together": what the garden shows, by kind. */
function lookLine(kind) {
	switch (kind) {
		case "equal": return "Equal rows all have the same number of shoots. Check every row.";
		case "plant": return "Count one row, then jump along the rows.";
		case "mat": return "Count one row. Then jump the same all the way down.";
		case "turn": return "Turning it round swaps the rows and the shoots in a row.";
		case "which": return "Look at the rows first, then the shoots in one row.";
		case "share": return "Deal the shoots out, one for each row, again and again.";
		case "cut": return "Count the 5 rows you know. Then add the rows left.";
		default: return "Ten rows is easy. Then take one row away.";
	}
}
/** What the home screen says: who is planting, and "come back tomorrow" once today's reed row has changed. */
var homeLine = (title, doneToday) => doneToday ? `${title} ${WORDS.doneToday}` : title;
/** What the finish screen says: what happened, how the round went, then "next time: ..." when the child moved on a step. */
var finishLine = (main, how, nextStep) => [
	main,
	how,
	nextStep === 8 ? WORDS.bigGate : null,
	nextStep ? WORDS.nextStep(nextStep) : null
].filter(Boolean).join(" ");
//#endregion
//#region src/games/swamphen/Demo.tsx
/**
* Show me first: the picture for a demo of one kind of go, played the first time that kind comes up (src/kit/useKindDemo.ts).
* Each example is made up and fixed, and is a size the real round cannot ask (see DEMO_KEYS), so it is never the answer to a
* real go. The hand points; nothing here can be tapped and nothing is added to the round's taps.
*/
var DEMO_KINDS = [
	"equal",
	"turn",
	"mat",
	"share",
	"cut",
	"short"
];
var isDemoKind = (kind) => DEMO_KINDS.includes(kind);
var demoSteps = (kind) => WORDS.demo[kind].map((line, i) => ({
	line,
	holdMs: i === 2 ? 600 : 1200
}));
var SHARE_LANES = 6;
var SHARE_TOTAL = 12;
function DemoPicture({ kind, step }) {
	const [dealt, setDealt] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (kind !== "share" || step < 1) return;
		const t = window.setInterval(() => setDealt((n) => Math.min(SHARE_TOTAL, n + 1)), 450);
		return () => window.clearInterval(t);
	}, [kind, step]);
	const hand = (where) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, {
		prefix: "sh",
		className: `sh-hand--${where}`
	});
	if (kind === "equal") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Garden, {
			rows: 3,
			cols: 6,
			view: "rows",
			lengths: step >= 1 ? [
				6,
				6,
				5
			] : void 0,
			label: "A garden of 3 rows of 6 shoots."
		}),
		step === 0 && hand("a"),
		step === 1 && hand("c")
	] });
	if (kind === "turn") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: step >= 1 ? "sh-field--turned" : void 0,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Garden, {
			rows: step >= 1 ? 7 : 2,
			cols: step >= 1 ? 2 : 7,
			view: "rows",
			label: step >= 1 ? "A garden of 7 rows of 2 shoots." : "A garden of 2 rows of 7 shoots."
		})
	});
	if (kind === "short") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Garden, {
		rows: step >= 1 ? 9 : 10,
		cols: 2,
		view: "count",
		short: step >= 1,
		label: "A garden of 10 rows of 2 shoots, then one row taken away."
	}), step === 1 && hand("c")] });
	if (kind === "mat") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Garden, {
			rows: 6,
			cols: 4,
			view: "count",
			mat: step !== 1,
			label: "A garden of 6 rows with 4 shoots in each row, under a mat."
		}),
		step === 0 && hand("a"),
		step === 1 && hand("b")
	] });
	if (kind === "cut") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Garden, {
		rows: 6,
		cols: 2,
		view: "count",
		cutAt: step >= 1 ? 5 : void 0,
		label: "A garden of 6 rows with 2 shoots in each row, cut in two."
	}), step === 1 && hand("c")] });
	const counts = Array.from({ length: SHARE_LANES }, (_, i) => Math.floor(dealt / SHARE_LANES) + (i < dealt % SHARE_LANES ? 1 : 0));
	const left = SHARE_TOTAL - dealt;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "sh-share",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DealLanes, {
			counts,
			glow: step >= 1 && left > 0 ? dealt % SHARE_LANES : null,
			still: true,
			laneLabel: WORDS.lane
		}), left > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pile, {
			n: left,
			label: WORDS.pile(left)
		})]
	});
}
//#endregion
//#region src/games/swamphen/Goes.tsx
/**
* Today's challenge at Swamp Hen's Reed Rows: ten goes in the reed garden (docs/SWAMPHEN-PLAN.md).
*
*  - Equal rows: four pictures, tap the garden whose rows are all the same.
*  - Plant: plant the rows one at a time, then how many shoots?
*  - Under the mat: a garden with a mat over most of it; how many shoots?
*  - Turn: the garden turned round; which garden is it now? (a picture card, picked before it turns)
*  - Which garden: four pictures, tap the one that is R rows of C.
*  - Share: the child deals shoots into equal rows by tapping lanes; once the shares are fair, how many in each row?
*  - Cut: a big garden cut in two to work out; and one row short of ten.
*
* Each go comes with its help level from the server: 5 every row shaded and counted along, down to 0 the sum alone. A wrong tap
* shows why (ShowWhy), a second one is "Let's look together", then "Now you try". The answer is never shown or said before the
* child has found it. Only the taps are sent; the server replays them.
*/
var RIGHT_MS = 1900;
var WOBBLE_MS = 500;
/** The very first go: after this long without a tap the hand points at the Plant button. */
var GUIDE_MS = 2600;
function Goes({ guided = false, round, seenKinds, markSeen, scenery, friend, sound, say, onDone }) {
	const goes = (0, import_react.useMemo)(() => showRound(round), [round]);
	const [taps, setTaps] = (0, import_react.useState)([]);
	const [at, setAt] = (0, import_react.useState)(0);
	const [phase, setPhase] = (0, import_react.useState)("ask");
	const [gs, setGs] = (0, import_react.useState)(NEW_GO);
	const [tapped, setTapped] = (0, import_react.useState)([]);
	const [lastSlip, setLastSlip] = (0, import_react.useState)(null);
	const [whyTap, setWhyTap] = (0, import_react.useState)(0);
	const [wobble, setWobble] = (0, import_react.useState)(null);
	const [peek, setPeek] = (0, import_react.useState)(false);
	const [planted, setPlanted] = (0, import_react.useState)(0);
	const [turned, setTurned] = (0, import_react.useState)(false);
	const [lanes, setLanes] = (0, import_react.useState)([]);
	const [dealt, setDealt] = (0, import_react.useState)([]);
	const [byHand, setByHand] = (0, import_react.useState)(false);
	const [sisterStep, setSisterStep] = (0, import_react.useState)("none");
	const [pose, setPose] = (0, import_react.useState)("sit");
	const [struggle, setStruggle] = (0, import_react.useState)(false);
	const run = (0, import_react.useRef)(0);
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
	const { look, start: startLook, skip } = useLookTogether(say);
	const guideHand = useGuidedFirstGo(guided && at === 0, GUIDE_MS);
	const kinds = useSeenKinds(seenKinds, markSeen);
	const [demoKinds, setDemoKinds] = (0, import_react.useState)([]);
	const base = goes[Math.min(at, goes.length - 1)];
	const sister = (0, import_react.useMemo)(() => sisterGo(round, at, base), [
		round,
		at,
		base
	]);
	const onSister = sister !== null && (gs.phase === "redo" && sisterStep !== "missed" || sisterStep === "right");
	const go = onSister ? sister : base;
	const markRight = sisterStep === "missed" && phase === "ask";
	const demoFor = isDemoKind(go.kind) && !kinds.has(go.kind) && phase === "ask" && !(guided && at === 0) && (demoKinds.includes(go.kind) || demoKinds.length < 2) ? go.kind : null;
	(0, import_react.useEffect)(() => {
		if (demoFor && !demoKinds.includes(demoFor)) setDemoKinds((d) => [...d, demoFor]);
	}, [demoFor, demoKinds]);
	const demo = useKindDemo({
		kind: demoFor,
		seen: kinds,
		mark: kinds.mark,
		steps: demoFor ? demoSteps(demoFor) : [],
		say
	});
	const demoActive = demoFor !== null;
	const wrongs = gs.wrong;
	const pic = pictureFor(go, wrongs, tapped, struggle);
	const canPeek = go.l === 1 && round.help !== "off" && pic.level <= 1;
	const level = pic.level <= 1 && (pic.peekOpen || peek) ? 3 : pic.level;
	const seen = gs.phase === "look" || gs.phase === "redo" ? 5 : level;
	const view = viewFor(seen);
	const plantFirst = go.kind === "plant" && go.l >= 3;
	const needPlant = plantFirst && planted < go.rows;
	const solved = phase !== "ask";
	const isShare = go.kind === "share";
	const pictureCards = go.kind === "which" || go.kind === "turn" || go.kind === "equal";
	const noField = go.kind === "which" || go.kind === "equal";
	const pickLabel = go.kind === "which" ? WORDS.pickGarden : go.kind === "turn" ? WORDS.pickTurned : go.kind === "equal" ? WORDS.pickEqual : WORDS.pickCard;
	const laneCounts = lanes.length === go.rows ? lanes : Array.from({ length: go.rows }, () => 0);
	const left = go.total - laneCounts.reduce((x, y) => x + y, 0);
	const fair = isShare && left === 0 && fairShare(laneCounts);
	const needDeal = isShare && !fair;
	const lowest = Math.min(...laneCounts);
	const more = isShare && left === 0 && !fair ? laneCounts.flatMap((n, i) => n > lowest ? [i] : []) : [];
	const dealtCount = go.total - left;
	const aids = seen >= 4;
	(0, import_react.useEffect)(() => {
		if (at === 0) heading.current?.focus();
		let live = true;
		tappedYet.current = false;
		since.current = Date.now();
		goAt.current = Date.now();
		setPose("sit");
		setPeek(false);
		setPlanted(0);
		setTurned(false);
		setLanes(Array.from({ length: go.rows }, () => 0));
		setDealt([]);
		setByHand(false);
		guideHand.start();
		if (!demoActive && sisterStep !== "missed") say(askLine(go), () => {
			if (live && !tappedYet.current) since.current = Date.now();
		});
		return () => {
			live = false;
		};
	}, [
		at,
		goes,
		demoActive,
		onSister
	]);
	(0, import_react.useEffect)(() => {
		if (!isShare || phase !== "ask" || gs.phase === "look") return;
		if (left === 0 && dealtCount > 0) say(fair ? WORDS.fair : WORDS.unfair);
		else if (aids && dealtCount > 0 && dealtCount % go.rows === 0) say(WORDS.oneEach);
	}, [dealtCount]);
	function deal(lane) {
		if (phase !== "ask" || gs.phase === "look" || left <= 0) return;
		tappedYet.current = true;
		const next = laneCounts.map((n, i) => i === lane ? n + 1 : n);
		setLanes(next);
		setDealt((d) => [...d, lane]);
		if (next.every((n) => n > 0)) setByHand(true);
		if (sound) playSound("tap");
	}
	function dealRound() {
		if (left < go.rows) return;
		tappedYet.current = true;
		setLanes(laneCounts.map((n) => n + 1));
		setDealt((d) => [...d, ...Array.from({ length: go.rows }, (_, i) => i)]);
		if (sound) playSound("tap");
	}
	function takeBack() {
		const last = dealt[dealt.length - 1];
		if (last === void 0) return;
		setLanes(laneCounts.map((n, i) => i === last ? n - 1 : n));
		setDealt((d) => d.slice(0, -1));
	}
	function dealAgain() {
		setLanes(Array.from({ length: go.rows }, () => 0));
		setDealt([]);
		setByHand(false);
	}
	function nextGo(all) {
		clearTimers();
		noteQuestion({
			spot: "Swamphen go",
			skipped: false,
			ms: Math.max(0, Date.now() - goAt.current - RIGHT_MS)
		});
		if (at + 1 < goes.length) {
			setAt(at + 1);
			setPhase("ask");
			setGs(NEW_GO);
			setTapped([]);
			setLastSlip(null);
			setSisterStep("none");
			return;
		}
		setPhase("done");
		later(400, () => onDone(all));
	}
	function plantRow() {
		guideHand.stop();
		tappedYet.current = true;
		setPlanted((n) => Math.min(go.rows, n + 1));
		if (sound) playSound("tap");
	}
	function pick(value) {
		if (phase !== "ask" || gs.phase === "look" || needPlant || needDeal || demoActive) return;
		tappedYet.current = true;
		guideHand.stop();
		const now = Date.now();
		const ms = now - since.current;
		since.current = now;
		if (onSister) {
			if (value !== go.answer) {
				const slip = go.wrongs.find((w) => w.n === value)?.kind ?? "near";
				setLastSlip(slip);
				setWhyTap((n) => n + 1);
				setSisterStep("missed");
				if (sound) playSound("tap");
				say(SLIP_LINES[slip]);
				return;
			}
			const all = [...taps, {
				pick: base.answer,
				ms
			}];
			setTaps(all);
			clearTimers();
			kinds.mark([go.kind]);
			run.current = gs.wrong > 0 ? run.current + 1 : 0;
			if (run.current >= 3) setStruggle(true);
			setSisterStep("right");
			setGs(stepGo(gs, "right"));
			setPhase("right");
			setPose("eat");
			if (go.kind === "turn") setTurned(true);
			say(WORDS.right[at % WORDS.right.length]);
			if (sound) playSound("badge");
			later(RIGHT_MS, () => nextGo(all));
			return;
		}
		const next = [...taps, {
			pick: value,
			ms
		}];
		setTaps(next);
		if (value !== go.answer) {
			const state = stepGo(gs, "wrong");
			setGs(state);
			setTapped((t) => [...t, value]);
			setWobble(value);
			setWhyTap((n) => n + 1);
			if (sound) playSound("tap");
			later(WOBBLE_MS, () => setWobble(null));
			const slip = go.wrongs.find((w) => w.n === value)?.kind ?? "near";
			setLastSlip(slip);
			if (state.phase === "look") {
				if (go.kind === "turn") setTurned(true);
				startLook({
					anchor: at,
					steps: isShare ? go.cols : 3,
					openingLine: WORDS.lookTitle,
					fillLine: lookLine(go.kind),
					onEnd: () => setGs((s) => stepGo(s, "lookDone"))
				});
			} else say(SLIP_LINES[slip]);
			return;
		}
		clearTimers();
		kinds.mark([go.kind]);
		run.current = gs.wrong > 0 ? run.current + 1 : 0;
		if (run.current >= 3) setStruggle(true);
		setGs(stepGo(gs, "right"));
		setPhase("right");
		setPose("eat");
		if (go.kind === "turn") setTurned(true);
		say(WORDS.right[at % WORDS.right.length]);
		if (sound) playSound("badge");
		later(RIGHT_MS, () => nextGo(next));
	}
	const made = at + (phase === "ask" ? 0 : 1);
	const rows = turned ? go.cols : go.rows;
	const cols = turned ? go.rows : go.cols;
	const gardenLabel = WORDS.garden(rows, cols);
	function picture() {
		if (noField) return null;
		if (isShare) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "sh-share",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DealLanes, {
				counts: laneCounts,
				glow: aids && left > 0 && phase === "ask" ? dealtCount % go.rows : null,
				more,
				fair,
				still: phase !== "ask" || gs.phase === "look",
				onDeal: deal,
				laneLabel: WORDS.lane
			}), left > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pile, {
				n: left,
				label: WORDS.pile(left)
			})]
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Garden, {
			rows: go.kind === "short" ? go.rows : rows,
			cols,
			view,
			planted: plantFirst ? planted : void 0,
			mat: go.kind === "mat",
			cutAt: go.kind === "cut" ? 5 : void 0,
			short: go.kind === "short",
			label: gardenLabel
		});
	}
	function lookPicture() {
		if (isShare) {
			const each = look?.filled ?? 0;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sh-share",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DealLanes, {
					counts: Array.from({ length: go.rows }, () => each),
					still: true,
					laneLabel: WORDS.lane
				}), go.total - each * go.rows > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pile, {
					n: go.total - each * go.rows,
					label: ""
				})]
			});
		}
		if (go.kind === "turn") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Garden, {
			rows: go.cols,
			cols: go.rows,
			view: "rows",
			small: true,
			label: ""
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sh-why__icon",
			"aria-hidden": "true",
			children: "👀"
		});
	}
	const cards = phase === "ask" ? pic.choices : go.choices;
	const heard = (n) => pictureCards ? "" : String(n);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `sh-play sh-scene--${scenery}`,
		style: sceneStyle(scenery),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "sh-sr",
				tabIndex: -1,
				ref: heading,
				children: pickLabel
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sh-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sh-progress",
					"aria-label": WORDS.goesDone(made, 10),
					children: Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i < made ? "sh-pip sh-pip--done" : "sh-pip" }, i))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HearAgain, {
					prefix: "sh",
					label: WORDS.hearAgain,
					onHear: () => say(askLine(go))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sh-stage",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sh-stage__friend",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
						friend,
						pose
					})
				}), demoFor ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "sh-ask",
						"aria-live": "polite",
						children: WORDS.demo[demoFor][Math.min(demo.step, 2)]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "sh-field",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoPicture, {
							kind: demoFor,
							step: demo.step
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoBar, {
						prefix: "sh",
						skipLabel: WORDS.skip,
						canSkip: demo.canSkip,
						onSkip: demo.skip
					})
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "sh-ask",
						"aria-live": "polite",
						children: askLine(go)
					}),
					isShare && needDeal && phase === "ask" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "sh-hint",
						children: WORDS.dealIt
					}),
					!noField && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `sh-field${go.kind === "turn" && turned ? " sh-field--turned" : ""}`,
						children: picture()
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sh-tools",
						children: [
							guideHand.pointing && plantFirst && planted === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "sh" }),
							plantFirst && planted < go.rows && phase === "ask" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "sh-button sh-tool",
								onClick: plantRow,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "🌱"
									}),
									" ",
									WORDS.plantRow
								]
							}),
							isShare && phase === "ask" && gs.phase !== "look" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								dealt.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "sh-button sh-tool",
									onClick: takeBack,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											children: "↩"
										}),
										" ",
										WORDS.takeBack
									]
								}),
								byHand && left >= go.rows && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "sh-button sh-tool",
									onClick: dealRound,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											children: "🌱"
										}),
										" ",
										WORDS.dealRound
									]
								}),
								left === 0 && !fair && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "sh-button sh-tool",
									onClick: dealAgain,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											children: "🔁"
										}),
										" ",
										WORDS.dealAgain
									]
								})
							] }),
							go.kind === "turn" && phase === "ask" && level >= 4 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "sh-button sh-tool",
								onClick: () => setTurned((t) => !t),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "🔄"
									}),
									" ",
									turned ? WORDS.turnBack : WORDS.turnIt
								]
							}),
							canPeek && !peek && phase === "ask" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "sh-button sh-tool",
								onClick: () => setPeek(true),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "🍃"
									}),
									" ",
									WORDS.peek
								]
							})
						]
					})
				] })]
			}, at),
			gs.phase === "why" && lastSlip && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShowWhy, {
				prefix: "sh",
				tapKey: whyTap,
				picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sh-why__icon",
					"aria-hidden": "true",
					children: "🤔"
				}),
				line: SLIP_LINES[lastSlip]
			}),
			gs.phase === "look" && look && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookTogether, {
				prefix: "sh",
				title: WORDS.lookTitle,
				picture: lookPicture(),
				line: lookLine(go.kind),
				skipLabel: WORDS.skip,
				canSkip: look.canSkip,
				onSkip: skip
			}),
			sisterStep === "missed" && gs.phase === "redo" && lastSlip && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShowWhy, {
				prefix: "sh",
				tapKey: whyTap,
				picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sh-why__icon",
					"aria-hidden": "true",
					children: "🤔"
				}),
				line: SLIP_LINES[lastSlip]
			}),
			gs.phase === "redo" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NowYouTry, {
				prefix: "sh",
				line: WORDS.nowYouTry
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				hidden: demoActive,
				className: `sh-cards sh-cards--${go.kind}`,
				role: "group",
				"aria-label": pickLabel,
				children: cards.map((n) => {
					const cls = `sh-choice${wobble === n ? " sh-choice--wobble" : ""}${(solved || markRight) && n === go.answer ? " sh-choice--right" : ""}${solved && n !== go.answer ? " sh-choice--off" : ""}`;
					const p = pictureCards ? pictureOf(n) : null;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: gs.phase === "look" || needPlant || needDeal || demoActive,
						className: cls,
						onClick: () => pick(n),
						"aria-label": p ? p.rows ? p.uneven ? WORDS.unevenGarden(p.rows) : WORDS.garden(p.rows, p.cols) : WORDS.pile(p.cols) : heard(n),
						children: p ? p.rows ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Garden, {
							rows: p.rows,
							cols: p.uneven === 2 ? p.cols + 1 : p.cols,
							lengths: p.uneven ? rowLengths(p) : void 0,
							view: "rows",
							small: true,
							label: ""
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pile, {
							n: p.cols,
							label: ""
						}) : n
					}, `${at}-${n}`);
				})
			})
		]
	});
}
//#endregion
//#region src/games/swamphen/SwamphenGame.tsx
/**
* Swamp Hen’s Reed Rows (docs/SWAMPHEN-PLAN.md): each day, ten goes with equal rows of shoots, then the times tables. Each day's first
* finish turns one reed row (mud, then bronze, silver, gold); thirty days win the Golden Reed Garden, and a new friend plants a
* new garden. The screens only show what the backend says. Copied from Pigeon's Number Line (a model, not a dependency).
*/
/** This game talks unless it's turned off: many of its players read slowly. Remembered on this device. */
var VOICE_KEY = "swamphen-voice";
var TIP_KEY = "swamphen-tip-seen";
function readTipSeen() {
	try {
		return localStorage.getItem(TIP_KEY) === "yes";
	} catch {
		return false;
	}
}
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
function SwamphenGame({ backend, onExit, extra }) {
	const [state, setState] = (0, import_react.useState)(null);
	const [screen, setScreen] = (0, import_react.useState)({ kind: "loading" });
	const [failed, setFailed] = (0, import_react.useState)(null);
	const fail = (0, import_react.useCallback)((e) => setFailed(e instanceof SwamphenError ? e.message : WORDS.wentWrong), []);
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
			lastDay: result.lastDay,
			step: result.step,
			level: result.level
		});
		setScreen({
			kind: "finish",
			result
		});
		if (soundOn) playSound(result.goldenGarden ? "win" : "badge");
	}, fail);
	const rootRef = (0, import_react.useRef)(null);
	useGameKeys(rootRef, screen.kind !== "play");
	let body;
	if (failed) body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "sh-message",
		children: failed
	});
	else if (!state || screen.kind === "loading") body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "sh-message",
		children: "…"
	});
	else if (screen.kind === "play") {
		const branch = gardenAfter(state.daysDone);
		body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Goes, {
			guided: state.daysDone === 0,
			round: screen.round,
			seenKinds: state.seen,
			markSeen,
			scenery: isBigGarden(screen.round.step) ? "big" : branch.today,
			friend: branch.friend,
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
		className: "sh-root sh-root--cover",
		ref: rootRef,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sh-bar kit-ph-bar",
				children: [
					onExit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "sh-button",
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
						className: "sh-button",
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
						className: "sh-button",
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "sh-button" })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TurnPhoneCard, { want: "portrait" }),
			body,
			extra?.({ reload })
		]
	});
}
/** The reed garden on the home and finish screens: ten reed rows, and the friend perched on it. */
function Branch({ scenery, rows, friend, pose }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `sh-tree sh-scene--${scenery}`,
		style: sceneStyle(scenery),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "sh-tree__clusters",
			role: "img",
			"aria-label": `${rows.filter((c) => c.metal !== "mud").length} of ${ROWS} reed rows changed`,
			children: rows.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sh-tree__spot",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReedRow, {
					metal: c.metal,
					glow: c.glow
				})
			}, i))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sh-tree__friend",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
				friend,
				pose
			})
		})]
	});
}
function Home({ state, say, onPlay }) {
	const branch = gardenAfter(state.daysDone);
	const name = FRIEND_NAMES[branch.friend];
	const doneToday = state.lastDay === state.today;
	const title = branch.day === 0 && branch.prizes > 0 ? WORDS.nextFriend(name) : WORDS.wants(name);
	const heading = (0, import_react.useRef)(null);
	const [tipAt, setTipAt] = (0, import_react.useState)(() => state.daysDone === 0 && !readTipSeen() ? 0 : null);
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
		className: "sh-home kit-ph-home",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Branch, {
			scenery: branch.today,
			rows: branch.rows.map((metal) => ({ metal })),
			friend: branch.friend,
			pose: "sit"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "sh-panel kit-ph-panel",
			children: [
				tipAt !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FirstTimeTip, {
					prefix: "sh",
					who: WORDS.tipName,
					face: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sh-tip__face",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
							friend: "swamphen",
							pose: "sit"
						})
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
					className: "sh-day",
					children: WORDS.dayCount(Math.min(branch.day + 1, DAYS_PER_GARDEN))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NextPartChip, {
					noun: WORDS.part,
					done: doneToday,
					onHear: say
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "sh-chip",
					children: WORDS.step(state.step)
				}),
				doneToday && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: WORDS.doneToday }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--play sh-play-button kit-ph-go",
					"data-key": "enter",
					onClick: onPlay,
					children: doneToday ? WORDS.playAgain : WORDS.play
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "sh-button sh-hear-home",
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
				branch.prizes > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "sh-shelf",
					"aria-label": WORDS.prizesWon(branch.prizes),
					children: Array.from({ length: branch.prizes }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sh-shelf__prize",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoldenGarden, {})
					}, i))
				})
			]
		})]
	});
}
/** A cluster changes colour, or, on the thirtieth day, the Golden Berry Branch is won. */
function Finish({ result, say, onNext }) {
	const branch = gardenAfter(result.goldenGarden ? result.daysDone - 1 : result.daysDone);
	const rowList = result.goldenGarden ? Array.from({ length: ROWS }, () => ({
		metal: "gold",
		glow: true
	})) : branch.rows.map((metal, i) => ({
		metal,
		glow: i === result.rowChanged
	}));
	const changed = result.rowChanged === null ? null : rowList[result.rowChanged].metal;
	const name = FRIEND_NAMES[branch.friend];
	const main = result.goldenGarden ? WORDS.goldenGarden(name) : changed ? WORDS.rowTurned(changed) : WORDS.doneToday;
	const up = result.step > result.stepBefore ? result.step : null;
	const how = WORDS.how[finishBand(result.firstRight)];
	const line = finishLine(main, how, up);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `sh-home kit-ph-home${result.goldenGarden ? " sh-home--prize" : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Branch, {
			scenery: result.goldenGarden ? "gold" : branch.today,
			rows: rowList,
			friend: branch.friend,
			pose: "cheer"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(WhatsNext, {
			prefix: "sh",
			game: "swamphen",
			wearMe: result.goldenGarden,
			title: main,
			spoken: line,
			buttonLabel: "OK",
			say,
			onNext,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "sh-chip",
					children: how
				}),
				up === 8 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BigGate, { label: WORDS.bigGate }),
				up && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "sh-chip sh-stepup",
					children: [
						WORDS.newStep,
						" ",
						WORDS.nextStep(up)
					]
				}),
				result.goldenGarden && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sh-prize",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoldenGarden, {})
				})
			]
		})]
	});
}
//#endregion
//#region src/games/swamphen/SwamphenPlay.tsx
/**
* Swamp Hen’s Reed Rows in the hub, on the school's `swamphen` server function (src/data/swamphen.ts). The preview plays the same
* screens on the browser-only trial backend instead.
*/
function SwamphenPlay() {
	const navigate = useNavigate();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SwamphenGame, {
		backend: liveSwamphen,
		onExit: () => navigate("/")
	});
}
//#endregion
export { SwamphenPlay };

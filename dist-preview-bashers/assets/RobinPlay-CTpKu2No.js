import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound } from "./AchievementPop-DOZROv5k.js";
import { Gt as numWord, Wt as WORDS } from "./registry-CrLE76EO.js";
import { o as noteQuestion } from "./questionLog-BICzmRF_.js";
import { c as stepGo, r as NEW_GO } from "./juniorClasses-Dg4bTUHZ.js";
import { _ as FRIEND_NAMES, a as liveRobin, c as layoutPoints, d as showRound, f as sisterGo, h as basketsAfter, l as levelFor, p as DAYS_PER_FEAST, s as RobinError, u as redoCards, y as helpShows } from "./robin-CEM3JCnN.js";
import { n as TurnPhoneCard, t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak, t as canReadAloud } from "./speech-B5eBjngU.js";
import { a as pukeko_sit_default, i as robin_cheer_default, n as tui_sit_default, o as kiwi_sit_default, r as robin_sit_default, s as kea_sit_default, t as weka_sit_default } from "./weka-sit-A-d9N81O.js";
import { l as useNavigate } from "./hooks-DndnuZ8k.js";
import { c as useKindDemo, f as WhatsNext, g as HearAgain, l as useSeenKinds, m as PointingHand, o as useGameKeys, p as useGuidedFirstGo, s as DemoBar, u as FirstTimeTip } from "./kit-Bej5Vtz7.js";
import { t as NextPartChip } from "./NextPartChip-0HNYeQW8.js";
import { i as useLookTogether, n as NowYouTry, r as ShowWhy, t as LookTogether } from "./ShowWhy-BVCRGQs-.js";
import { t as finishBand } from "./finishBand-GQLJKZdA.js";
//#region src/games/robin/art/paint/back/forest-800.webp?url
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var forest_800_default = new URL("forest-800-CMY75bEb.webp", import.meta.url).href;
//#endregion
//#region src/games/robin/art/paint/back/forest.webp?url
var forest_default = new URL("forest-DtxOYKLM.webp", import.meta.url).href;
//#endregion
//#region src/games/robin/art/paint/friends/robin-laugh.webp?url
var robin_laugh_default = new URL("robin-laugh-DGRAV-5N.webp", import.meta.url).href;
//#endregion
//#region src/games/robin/art/paint/pieces/basket-bronze.webp?url
var basket_bronze_default = new URL("basket-bronze-BTopvU9S.webp", import.meta.url).href;
//#endregion
//#region src/games/robin/art/paint/pieces/basket-gold.webp?url
var basket_gold_default = new URL("basket-gold-CLp_r92O.webp", import.meta.url).href;
//#endregion
//#region src/games/robin/art/paint/pieces/basket-silver.webp?url
var basket_silver_default = new URL("basket-silver-Fq0lW1iO.webp", import.meta.url).href;
//#endregion
//#region src/games/robin/art/paint/pieces/basket.webp?url
var basket_default = new URL("basket-zM56G9JE.webp", import.meta.url).href;
//#endregion
//#region src/games/robin/art/paint/pieces/berry.webp?url
var berry_default = new URL("berry-CxBy4hC_.webp", import.meta.url).href;
//#endregion
//#region src/games/robin/art/paint/pieces/feast.webp?url
var feast_default = new URL("feast-B7QdkfXJ.webp", import.meta.url).href;
//#endregion
//#region src/games/robin/art/paint/pieces/plate.webp?url
var plate_default = new URL("plate-DeqKvGqK.webp", import.meta.url).href;
//#endregion
//#region src/games/robin/art.tsx
var import_jsx_runtime = require_jsx_runtime();
var FILES = /* #__PURE__ */ Object.assign({
	"./art/paint/back/forest-800.webp": forest_800_default,
	"./art/paint/back/forest.webp": forest_default,
	"./art/paint/friends/kea-sit.webp": kea_sit_default,
	"./art/paint/friends/kiwi-sit.webp": kiwi_sit_default,
	"./art/paint/friends/pukeko-sit.webp": pukeko_sit_default,
	"./art/paint/friends/robin-cheer.webp": robin_cheer_default,
	"./art/paint/friends/robin-laugh.webp": robin_laugh_default,
	"./art/paint/friends/robin-sit.webp": robin_sit_default,
	"./art/paint/friends/tui-sit.webp": tui_sit_default,
	"./art/paint/friends/weka-sit.webp": weka_sit_default,
	"./art/paint/pieces/basket-bronze.webp": basket_bronze_default,
	"./art/paint/pieces/basket-gold.webp": basket_gold_default,
	"./art/paint/pieces/basket-silver.webp": basket_silver_default,
	"./art/paint/pieces/basket.webp": basket_default,
	"./art/paint/pieces/berry.webp": berry_default,
	"./art/paint/pieces/feast.webp": feast_default,
	"./art/paint/pieces/plate.webp": plate_default
});
var paint = (path) => FILES[`./art/paint/${path}.webp`];
/** The painted forest background, as CSS variables (a full and a small copy). Nothing if it is not painted. */
function sceneStyle() {
	const full = paint("back/forest");
	if (!full) return void 0;
	return {
		"--rb-back": `url(${full})`,
		"--rb-back-small": `url(${paint("back/forest-800") ?? full})`
	};
}
var LOOKS = {
	robin: {
		body: "#8a7a5a",
		belly: "#e2552e",
		wing: "#6a5a3c",
		beak: "#3a3a3a",
		bill: "point",
		tufts: true
	},
	kiwi: {
		body: "#8b6b4a",
		belly: "#a98a64",
		wing: "#6e5236",
		beak: "#e8d29a",
		bill: "long"
	},
	kea: {
		body: "#6a8a3a",
		belly: "#a6c060",
		wing: "#4a6a2a",
		beak: "#4a4a4a",
		bill: "hook",
		crest: "#f08a24"
	},
	weka: {
		body: "#7a5a3a",
		belly: "#b89a6a",
		wing: "#563c22",
		beak: "#c9a45a",
		bill: "point"
	},
	pukeko: {
		body: "#2a4a9a",
		belly: "#4a6ac0",
		wing: "#1c3276",
		beak: "#e8462e",
		bill: "flat"
	},
	tui: {
		body: "#233a4a",
		belly: "#35556a",
		wing: "#16262f",
		beak: "#2e2e2e",
		bill: "point",
		crest: "#ffffff"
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
/** A bird of the berry basket: Robin (round and owl-faced), or one of the friends. */
function Bird({ friend, pose = "sit" }) {
	const look = LOOKS[friend];
	const raised = pose === "cheer";
	const src = paint(`friends/${friend}-${pose}`) ?? paint(`friends/${friend}-${pose === "laugh" ? "cheer" : "sit"}`) ?? paint(`friends/${friend}-sit`);
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: `rb-bird rb-bird--${pose} rb-bird--painted`,
		src,
		alt: FRIEND_NAMES[friend],
		draggable: false
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: `rb-bird rb-bird--${pose}`,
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
				d: "M36 20 L34 8 L46 16 Z M64 20 L66 8 L54 16 Z",
				fill: look.wing
			}),
			friend === "robin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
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
/** Robin or a friend, sized by its box, with the name for screen readers. */
function Friend({ friend, pose = "sit" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `rb-friend rb-friend--${pose}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bird, {
			friend,
			pose
		})
	});
}
/** One berry (a red berry with a green leaf). */
function BerrySvg() {
	const src = paint("pieces/berry");
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "rb-berrysvg",
		src,
		alt: "",
		"aria-hidden": "true",
		draggable: false
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "rb-berrysvg",
		viewBox: "0 0 40 40",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "20",
				cy: "23",
				r: "13",
				fill: "#d8283c",
				stroke: "#8c1224",
				strokeWidth: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "15",
				cy: "18",
				rx: "3.5",
				ry: "2.4",
				fill: "#fff",
				fillOpacity: "0.55",
				transform: "rotate(-30 15 18)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M20 10 C14 4 8 7 8 7 C10 13 16 13 20 10 Z",
				fill: "#4f9a34",
				stroke: "#2f6a1c",
				strokeWidth: "1.5"
			})
		]
	});
}
/** A berry button's picture: dimmed once counted. */
function Berry({ dim = false, mark }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `rb-berry${dim ? " rb-berry--dim" : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BerrySvg, {}), mark != null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "rb-berry__mark",
			children: mark
		})]
	});
}
/** A woven basket, front view. */
function BasketSvg({ gold = false }) {
	const src = paint(gold ? "pieces/basket-gold" : "pieces/basket");
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "rb-basketsvg",
		src,
		alt: "",
		"aria-hidden": "true",
		draggable: false
	});
	const [a, b] = gold ? ["#f2c53a", "#b88a00"] : ["#c79a5a", "#7a5a2a"];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "rb-basketsvg",
		viewBox: "0 0 120 70",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M8 20 L112 20 L100 64 Q60 72 20 64 Z",
				fill: a,
				stroke: b,
				strokeWidth: "3",
				strokeLinejoin: "round"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M14 32 H106 M18 44 H102 M22 56 H98",
				stroke: b,
				strokeWidth: "2",
				opacity: "0.7"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "4",
				y: "14",
				width: "112",
				height: "10",
				rx: "5",
				fill: a,
				stroke: b,
				strokeWidth: "3"
			})
		]
	});
}
/**
* The basket for a give go: `placed` berries in it. With `slots`, ten numbered spaces in two rows of five (each berry
* lands in its own space; `lit` marks the space to look at, and counted spaces show their number); without, the berries
* just heap in. With `above`, the number so far shows over the basket.
*/
function Basket({ placed, slots, above, lit = null, label }) {
	const spaces = Math.max(10, Math.ceil(placed / 5) * 5);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rb-basket",
		role: "img",
		"aria-label": label,
		children: [
			above && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "rb-basket__above",
				children: placed
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `rb-basket__spaces${slots ? "" : " rb-basket__spaces--heap"}`,
				children: slots ? Array.from({ length: spaces }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `rb-slot${i < placed ? " rb-slot--full" : ""}${lit === i + 1 ? " rb-slot--lit" : ""}${i % 5 === 4 ? " rb-slot--end" : ""}`,
					children: i < placed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BerrySvg, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rb-slot__n",
						children: i + 1
					})
				}, i)) : Array.from({ length: placed }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rb-heapberry",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BerrySvg, {})
				}, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BasketSvg, {})
		]
	});
}
/** The covered plate of "one more": a cloth over `n` berries, with the number said on it, and one more berry beside it once added. */
function Plate({ n, more }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rb-plate",
		role: "img",
		"aria-label": `A plate with ${n} berries under a cloth${more ? ", and one more berry" : ""}`,
		children: [
			paint("pieces/plate") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: paint("pieces/plate"),
				alt: "",
				"aria-hidden": "true",
				draggable: false
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 200 110",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
						cx: "100",
						cy: "86",
						rx: "90",
						ry: "16",
						fill: "#e8e2d2",
						stroke: "#9a9078",
						strokeWidth: "3"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M24 84 C24 24 176 24 176 84 Q100 98 24 84 Z",
						fill: "#7aa8d8",
						stroke: "#3a6aa0",
						strokeWidth: "3"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M60 78 Q64 48 76 40 M100 78 V36 M140 78 Q136 48 124 40",
						stroke: "#3a6aa0",
						strokeWidth: "2",
						fill: "none",
						opacity: "0.6"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "rb-plate__n",
				children: n
			}),
			more && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "rb-plate__more",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BerrySvg, {})
			})
		]
	});
}
var METAL_FILL = {
	plain: ["#c9b48a", "#7a6a4a"],
	bronze: ["#d98b4a", "#8a4f1c"],
	silver: ["#dfe5ec", "#8d97a5"],
	gold: ["#ffd23f", "#b88a00"]
};
/** One small basket on the log: plain wicker, or bronze, silver or gold. */
function Small({ metal, glow = false }) {
	const [a, b] = METAL_FILL[metal];
	const src = paint(`pieces/${metal === "plain" ? "basket" : metal === "gold" ? "basket-gold" : `basket-${metal}`}`);
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `rb-small rb-small--${metal} rb-small--painted${glow ? " rb-small--glow" : ""}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src,
			alt: "",
			"aria-hidden": "true",
			draggable: false
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `rb-small rb-small--${metal}${glow ? " rb-small--glow" : ""}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 50",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M6 16 L54 16 L48 44 Q30 50 12 44 Z",
					fill: a,
					stroke: b,
					strokeWidth: "2.5",
					strokeLinejoin: "round"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M9 26 H51 M11 35 H49",
					stroke: b,
					strokeWidth: "1.5",
					opacity: "0.7"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M10 16 C10 2 50 2 50 16",
					fill: "none",
					stroke: b,
					strokeWidth: "3",
					strokeLinecap: "round"
				}),
				metal !== "plain" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "24",
					cy: "14",
					r: "5",
					fill: "#d8283c",
					stroke: "#8c1224",
					strokeWidth: "1.2"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "36",
					cy: "14",
					r: "5",
					fill: "#d8283c",
					stroke: "#8c1224",
					strokeWidth: "1.2"
				})] })
			]
		})
	});
}
/** The ten baskets on the log, five to a row. */
function BasketLog({ baskets, glowAt = null }) {
	const changed = baskets.filter((t) => t.metal !== "plain").length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "rb-log",
		role: "img",
		"aria-label": `${changed} of ${baskets.length} baskets changed`,
		children: baskets.map((t, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "rb-log__spot",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Small, {
				metal: t.metal,
				glow: i === glowAt
			})
		}, i))
	});
}
/** The Golden Berry Feast, the grandest basket of all. */
function GoldenFeast() {
	const src = paint("pieces/feast");
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "rb-golden rb-golden--painted",
		src,
		role: "img",
		alt: "The Golden Berry Feast",
		draggable: false
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "rb-golden",
		viewBox: "0 0 140 120",
		role: "img",
		"aria-label": "The Golden Berry Feast",
		children: [
			[
				[40, 40],
				[60, 28],
				[80, 28],
				[100, 40],
				[50, 54],
				[70, 46],
				[90, 54]
			].map(([x, y]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: x,
				cy: y,
				r: "13",
				fill: "#d8283c",
				stroke: "#8c1224",
				strokeWidth: "3"
			}, `${x}-${y}`)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M10 56 L130 56 L116 110 Q70 120 24 110 Z",
				fill: "#ffd23f",
				stroke: "#b88a00",
				strokeWidth: "4",
				strokeLinejoin: "round"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M16 72 H124 M20 88 H120 M24 100 H116",
				stroke: "#b88a00",
				strokeWidth: "3",
				opacity: "0.7"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "6",
				y: "48",
				width: "128",
				height: "12",
				rx: "6",
				fill: "#f2b800",
				stroke: "#b88a00",
				strokeWidth: "4"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M118 10 l4 -10 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 Z",
				fill: "#fff6b0"
			})
		]
	});
}
//#endregion
//#region src/games/robin/voiceLines.ts
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/robin/";
var cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
var berries = (n) => `${numWord(n)} berr${n === 1 ? "y" : "ies"}`;
/** What Bella says as a go starts (and for "Hear it again"). */
function askLine(go) {
	if (go.kind === "give") return `Give me ${berries(go.n)}.`;
	if (go.kind === "counton") return `There are ${berries(go.n)} under the cloth. One more comes. How many now?`;
	return WORDS.promptHowMany;
}
/** After the right answer: one short sentence. Never before the child has settled on it. */
function modelLine(go) {
	if (go.kind === "counton") return `${cap(numWord(go.n))} and one more is ${numWord(go.answer)}.`;
	return `${cap(berries(go.answer))}.`;
}
/** What is said as a berry is counted (levels 5 and 3): just its number. */
var countLine = (n) => cap(numWord(n));
/** Why a wrong card or count is wrong, then Bella's "Count again". */
var whyLine = (kind) => WORDS.why(kind);
/** After a wrong card on a How many go: the child's own count, then "Find the card that says the same." (two clips). */
var ownCountLine = (answer) => [WORDS.youCounted(answer), WORDS.findSame].join("\n");
/** What the home screen says: who wants berries, and "come back tomorrow" once today's basket has turned. */
var homeLine = (title, doneToday) => doneToday ? [title, WORDS.doneToday].join("\n") : title;
/** What the finish screen says: what happened, how the round went, then what changes next time. */
var finishLine = (main, how, next) => [
	main,
	how,
	next
].join("\n");
//#endregion
//#region src/games/robin/demo.tsx
var isDemoKind = (kind) => kind === "howmany" || kind === "counton";
/** The hand's target on each step: `b0`, `b1`, `b2` (a berry), `plate`, `more` (the plate with one more) or `card`. */
var DEMO_STEPS = {
	howmany: [
		{
			line: WORDS.demoHowMany,
			target: "b0"
		},
		{
			line: countLine(1),
			target: "b0",
			holdMs: 900
		},
		{
			line: countLine(2),
			target: "b1",
			holdMs: 900
		},
		{
			line: countLine(3),
			target: "b2",
			holdMs: 900
		},
		{
			line: WORDS.demoPickCard,
			target: "card"
		},
		{ line: WORDS.nowTry }
	],
	counton: [
		{
			line: WORDS.demoCountOn,
			target: "plate"
		},
		{
			line: WORDS.oneMore,
			target: "more"
		},
		{
			line: WORDS.demoCountOnAnswer,
			target: "card"
		},
		{ line: WORDS.nowTry }
	]
};
var RING = layoutPoints("ring", 3, () => 0);
/** The demo's picture: the made-up go, with the hand and what has happened so far. */
function DemoScene({ kind, step }) {
	const target = DEMO_STEPS[kind][step]?.target;
	const card = (n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "rb-cards",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: `rb-choice${target === "card" ? " rb-choice--hint" : ""}`,
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "rb-choice__value",
				children: n
			}), target === "card" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "rb" })]
		})
	});
	if (kind === "counton") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rb-demo__plate",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plate, {
			n: 3,
			more: step >= 1
		}), (target === "plate" || target === "more") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "rb" })]
	}), step >= 2 && card(4)] });
	const counted = Math.min(step, 3);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "rb-group",
		"aria-hidden": "true",
		children: RING.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "rb-berrybtn",
			style: {
				left: `${p.x}%`,
				top: `${p.y}%`
			},
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Berry, {
				dim: i < counted,
				mark: i < counted ? i + 1 : null
			}), target === `b${i}` && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "rb" })]
		}, i))
	}), step >= 4 && card(3)] });
}
//#endregion
//#region src/games/robin/Goes.tsx
/**
* Today's challenge at Robin’s Berry Basket: ten goes of counting out a set (docs/ROBIN-PLAN.md).
*
*  - Give me N: a pile of berries and a basket. Each tap on a pile berry puts it in the basket; the child presses
*    "That's all" when there are N. The game never stops them: stopping is the maths. The pick sent is the count in the basket.
*  - How many: a group of berries (in rows, scattered or in a ring). The child touches each berry (it dims, and the count
*    shows or is said, by help level), then taps the number on one of four cards.
*  - One more: a plate under a cloth shows how many are under it; one more berry comes; how many now? Four cards.
*
* Each go comes with its help level from the server: 5 numbered slots in the basket and Bella says each number; 4 numbered
* slots; 3 a plain basket and Bella says each number; 2 the number above the basket; 1 nothing, but a Peek; 0 a free pile.
* A first wrong tap lifts that go's level by one, a second takes it to the top (levelFor), and three goes in a row with a
* wrong first tap keep the top level for the round. The answer is never shown or said before a right tap.
*
* Mistakes that teach: the first wrong tap says what went wrong, with a small picture; the second is "Let's count again"
* (Robin counts along), then "Now you try!" (a give go shows the lit space to stop at, other goes two cards). Only a go's
* first tap is scored (play.ts). Only the picks are sent; the server replays them.
*/
var RIGHT_MS = 3200;
var WOBBLE_MS = 600;
var LAUGH_MS = 1400;
/** The guided first go: after this pause the hand points at the next berry, then at That's all. */
var GUIDE_MS = 3e3;
/** A How many go: after this pause with no touch, the hand points at the next berry nobody has touched. */
var COUNT_HAND_MS = 3e3;
/** "Count with me": one berry every so often, in the order the group sits. */
var COUNT_WITH_ME_MS = 1500;
/** At most this many demos in one round; any others wait for the next. */
var MAX_DEMOS = 2;
/** The kind whose demo plays before this go, if it has not been seen and the round has room for it. */
var demoBefore = (go, seen, shown) => isDemoKind(go.kind) && !seen.has(go.kind) && shown.length < MAX_DEMOS ? go.kind : null;
/** After a wrong tap: the berries that were counted (or given), as a small row, so the slip can be seen. */
function WhyPicture({ pick, kind }) {
	const shown = Math.min(pick, 24);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `rb-whypic rb-whypic--${kind}`,
		"aria-hidden": "true",
		children: Array.from({ length: shown }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BerrySvg, {}, i))
	});
}
/** After a wrong card on a How many go: the child's own numbered berries, the count, and the wrong card crossed out. */
function OwnCount({ go, marked, pick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rb-owncount",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rb-whypic rb-whypic--own",
				children: go.points.map((_, i) => {
					const k = marked.indexOf(i);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: `rb-own${k === marked.length - 1 && k >= 0 ? " rb-own--last" : ""}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BerrySvg, {}), k >= 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rb-berry__mark",
							children: k + 1
						})]
					}, i);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "rb-owncount__badge",
				"aria-label": WORDS.countBadge(go.answer),
				children: [
					go.answer,
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rb-owncount__tick",
						children: "✓"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "rb-owncount__card",
				"aria-label": WORDS.tappedCard(pick),
				children: pick
			})
		]
	});
}
/** "Let's count again": the berries count up one at a time (in the basket for a give go, marked in the group otherwise). */
function CountingPicture({ go, filled }) {
	const shown = Math.min(filled, go.answer);
	if (go.kind === "give") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Basket, {
		placed: shown,
		slots: true,
		above: false,
		lit: null,
		label: WORDS.basketLabel(shown)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "rb-group",
		role: "img",
		"aria-label": WORDS.groupLabel,
		children: go.points.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "rb-berrybtn",
			style: {
				left: `${p.x}%`,
				top: `${p.y}%`
			},
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Berry, {
				mark: i < shown && go.kind === "howmany" ? i + 1 : null,
				dim: false
			})
		}, i))
	});
}
function Goes({ round, friend, guide = false, sound, say, onDone, seenKinds, saveSeen }) {
	const goes = (0, import_react.useMemo)(() => showRound(round), [round]);
	const { has, mark } = useSeenKinds(seenKinds, saveSeen);
	const seen = { has };
	const [taps, setTaps] = (0, import_react.useState)([]);
	const [at, setAt] = (0, import_react.useState)(0);
	/** The demo before the current go (null: none), and the kinds already demoed this round. */
	const [demo, setDemo] = (0, import_react.useState)(() => {
		const kind = demoBefore(goes[0], seen, []);
		return {
			kind,
			shown: kind ? [kind] : []
		};
	});
	const [phase, setPhase] = (0, import_react.useState)("ask");
	/** The go's place in the two-tap flow (shared/kit/mistakes.ts). */
	const [flow, setFlow] = (0, import_react.useState)(NEW_GO);
	/** The last wrong pick's mistake, shown with its line until the next tap. */
	const [why, setWhy] = (0, import_react.useState)(null);
	const { look, start: startLook, skip: skipLook } = useLookTogether(say);
	const [tapped, setTapped] = (0, import_react.useState)([]);
	/** The two cards of "Now you try" when no sister go could be made, the right one among them. */
	const [redo, setRedo] = (0, import_react.useState)(null);
	/** The sister go of "Now you try one like it": local only, never sent or saved, and nothing on it is marked. */
	const [sister, setSister] = (0, import_react.useState)(null);
	/** Which pile berries are in the basket (give goes), in order; which group berries are counted (the others). */
	const [taken, setTaken] = (0, import_react.useState)([]);
	const [marked, setMarked] = (0, import_react.useState)([]);
	const [wobble, setWobble] = (0, import_react.useState)(null);
	const [needOne, setNeedOne] = (0, import_react.useState)(false);
	const [peek, setPeek] = (0, import_react.useState)(false);
	/** "Count with me" has started (true) for this go, and whether it is still counting. */
	const [withMe, setWithMe] = (0, import_react.useState)(false);
	const [counting, setCounting] = (0, import_react.useState)(false);
	const saidWait = (0, import_react.useRef)(false);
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
	const go = sister ?? base;
	const guided = guide && at === 0;
	const guideHand = useGuidedFirstGo(guided, GUIDE_MS);
	const kindDemo = useKindDemo({
		kind: demo.kind,
		seen,
		mark,
		steps: demo.kind ? DEMO_STEPS[demo.kind] : [],
		say
	});
	/** True from the go's start until its demo has ended or been skipped: the real go waits, and nothing is tappable. */
	const demoing = demo.kind !== null && !seen.has(demo.kind);
	const inRedo = flow.phase === "redo";
	const countedAll = go.kind !== "howmany" || inRedo || flow.phase === "look" || marked.length >= go.n;
	const countHand = useGuidedFirstGo(go.kind === "howmany" && phase === "ask" && !countedAll, COUNT_HAND_MS);
	const { level, peek: canPeekHere } = levelFor(go.l, flow.wrong, struggle, round.help);
	const shows = helpShows(level);
	const peekOpen = peek || flow.wrong >= 1 && level <= 1;
	const slots = shows.slots || peekOpen || inRedo;
	const asking = phase === "ask";
	const placed = taken.length;
	(0, import_react.useEffect)(() => {
		if (at === 0) heading.current?.focus();
		let live_ = true;
		tappedYet.current = false;
		since.current = Date.now();
		goAt.current = Date.now();
		setPose("sit");
		setPeek(false);
		if (!demoing) say(askLine(go), () => {
			if (live_ && !tappedYet.current) since.current = Date.now();
		});
		saidWait.current = false;
		setWithMe(false);
		setCounting(false);
		guideHand.stop();
		guideHand.start();
		countHand.stop();
		countHand.start();
		return () => {
			live_ = false;
		};
	}, [
		at,
		goes,
		demoing
	]);
	const helpKey = look ? "look" : why && asking ? `why${taps.length}` : "";
	(0, import_react.useEffect)(() => {
		if (helpKey) document.querySelector(".rb-why")?.scrollIntoView({
			block: "nearest",
			behavior: "smooth"
		});
	}, [helpKey]);
	function nextGo(all) {
		clearTimers();
		noteQuestion({
			spot: "Robin go",
			skipped: false,
			ms: Math.max(0, Date.now() - goAt.current - RIGHT_MS)
		});
		guideHand.stop();
		countHand.stop();
		if (at + 1 < goes.length) {
			setAt(at + 1);
			setPhase("ask");
			setFlow(NEW_GO);
			setWhy(null);
			setTapped([]);
			setRedo(null);
			setSister(null);
			setTaken([]);
			setMarked([]);
			setNeedOne(false);
			setDemo((d) => {
				const kind = demoBefore(goes[at + 1], seen, d.shown);
				return {
					kind,
					shown: kind ? [...d.shown, kind] : d.shown
				};
			});
			return;
		}
		setPhase("done");
		later(400, () => onDone(all));
	}
	function pick(n) {
		if (phase !== "ask" || look || tapped.includes(n)) return;
		if (!countedAll) {
			if (!saidWait.current) {
				saidWait.current = true;
				say(WORDS.touchFirstSay);
			}
			return;
		}
		tappedYet.current = true;
		guideHand.stop();
		setNeedOne(false);
		const now = Date.now();
		if (sister && n !== sister.answer) {
			const kind = sister.kind === "give" ? n > sister.answer ? "over" : "under" : sister.wrongs.find((w) => w.n === n)?.kind ?? "near";
			setWhy({
				pick: n,
				kind,
				go: sister,
				marked
			});
			setSister(null);
			setRedo(base.kind === "give" ? null : redoCards(base, []));
			setTapped([]);
			setTaken([]);
			setMarked([]);
			setPose("laugh");
			if (sound) playSound("tap");
			later(LAUGH_MS, () => setPose("sit"));
			since.current = now;
			say(sister.kind === "howmany" ? ownCountLine(sister.answer) : whyLine(kind));
			return;
		}
		const next = [...taps, {
			pick: sister ? base.answer : n,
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
				const sis = sisterGo(round, at, go);
				const two = sis || go.kind === "give" ? null : redoCards(go, nowTapped);
				startLook({
					anchor: 0,
					steps: Math.max(1, go.answer),
					openingLine: WORDS.lookTogether,
					fillLine: WORDS.lookFill,
					stepLine: countLine,
					onEnd: () => {
						setFlow((f) => stepGo(f, "lookDone"));
						setTapped([]);
						setRedo(two);
						setSister(sis);
						setTaken([]);
						setMarked([]);
						since.current = Date.now();
						say(WORDS.nowTry, sis ? () => say(askLine(sis)) : void 0);
					}
				});
				return;
			}
			const kind = go.kind === "give" ? n > go.answer ? "over" : "under" : go.wrongs.find((w) => w.n === n)?.kind ?? "near";
			setWhy({
				pick: n,
				kind
			});
			say(go.kind === "howmany" ? ownCountLine(go.answer) : whyLine(kind));
			return;
		}
		clearTimers();
		mark([go.kind]);
		setWhy(null);
		setPhase("right");
		setPose("cheer");
		if (go.kind === "give") setTaken(Array.from({ length: go.answer }, (_, i) => i));
		else setMarked(go.points.map((_, i) => i));
		run.current = flow.wrong > 0 ? run.current + 1 : 0;
		if (run.current >= 3) setStruggle(true);
		say(modelLine(go));
		if (sound) playSound("badge");
		later(RIGHT_MS, () => nextGo(next));
	}
	/** A pile berry goes into the basket. */
	function takeBerry(i) {
		if (!asking || look || taken.includes(i)) return;
		tappedYet.current = true;
		guideHand.stop();
		setNeedOne(false);
		setTaken([...taken, i]);
		if (shows.says) say(countLine(placed + 1));
		if (guided) guideHand.start();
	}
	const putBack = () => asking && !look && placed > 0 && setTaken(taken.slice(0, -1));
	/** A group berry is counted (when the help lets it be marked). */
	function markBerry(i) {
		if (!asking || look || counting || marked.includes(i)) return;
		tappedYet.current = true;
		setMarked([...marked, i]);
		countHand.stop();
		if ((shows.says || inRedo) && !withMe) say(countLine(marked.length + 1));
		countHand.start();
	}
	/** "Count with me": Bella counts the berries one at a time, stops one short, and the child touches the last one. */
	function countWithMe() {
		if (!asking || look || counting || marked.length > 0 || go.kind !== "howmany") return;
		tappedYet.current = true;
		countHand.stop();
		setWithMe(true);
		const upTo = Math.max(0, go.n - 1);
		if (upTo === 0) return;
		setCounting(true);
		for (let k = 0; k < upTo; k++) later(k * COUNT_WITH_ME_MS, () => {
			setMarked((m) => [...m, k]);
			say(countLine(k + 1));
		});
		later(upTo * COUNT_WITH_ME_MS, () => setCounting(false));
	}
	function thatsAll() {
		if (!asking || look) return;
		if (placed === 0) {
			setNeedOne(true);
			say(WORDS.putOneFirst);
			return;
		}
		if (tapped.includes(placed) || guided && placed !== go.answer) return;
		pick(placed);
	}
	const made = at + (phase === "ask" ? 0 : 1);
	const cards = inRedo && redo ? redo : go.choices;
	const nextBerry = go.kind === "give" ? go.points.findIndex((_, i) => !taken.includes(i)) : -1;
	const guideOnAll = guided && go.kind === "give" && placed === go.answer;
	const pointing = guideHand.pointing && asking;
	const guidedBlock = guided && go.kind === "give" && placed !== go.answer;
	const countedNow = marked.length;
	const helpOpen = why !== null && asking || look !== null;
	const waiting = go.kind === "howmany" && !countedAll;
	const nextToTouch = go.kind === "howmany" ? go.points.findIndex((_, i) => !marked.includes(i)) : -1;
	const handOnBerry = waiting && !counting && (countHand.pointing || withMe && marked.length === go.n - 1);
	if (demoing && demo.kind) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rb-play rb-scene",
		style: sceneStyle(),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "rb-sr",
				tabIndex: -1,
				ref: heading,
				children: WORDS.demoTitle
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rb-top",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rb-progress",
					"aria-label": WORDS.goesDone(made, 10),
					children: Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i < made ? "rb-pip rb-pip--done" : "rb-pip" }, i))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rb-ask",
				"aria-live": "polite",
				children: DEMO_STEPS[demo.kind][kindDemo.step]?.line
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rb-stage",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rb-stage__friend",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
						friend,
						pose: "sit"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoScene, {
					kind: demo.kind,
					step: kindDemo.step
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoBar, {
				prefix: "rb",
				skipLabel: WORDS.skipDemo,
				canSkip: kindDemo.canSkip,
				onSkip: kindDemo.skip
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rb-play rb-scene",
		style: sceneStyle(),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "rb-sr",
				tabIndex: -1,
				ref: heading,
				children: go.kind === "give" ? WORDS.pickGive : WORDS.pickCard
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rb-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rb-progress",
					"aria-label": WORDS.goesDone(made, 10),
					children: Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i < made ? "rb-pip rb-pip--done" : "rb-pip" }, i))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HearAgain, {
					prefix: "rb",
					label: WORDS.hearAgain,
					onHear: () => say(askLine(go))
				})]
			}),
			go.kind === "give" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "rb-ask",
				"aria-hidden": "true",
				children: ["Give me ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: go.n })]
			}),
			go.kind === "howmany" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rb-ask",
				"aria-hidden": "true",
				children: WORDS.promptHowMany
			}),
			go.kind === "counton" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rb-ask",
				"aria-hidden": "true",
				children: WORDS.promptCountOn
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `rb-stage${helpOpen ? " rb-stage--help" : ""}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rb-stage__friend",
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
							friend,
							pose
						})
					}),
					go.kind === "give" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rb-give",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rb-pile",
								role: "group",
								"aria-label": WORDS.pileLabel,
								children: go.points.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: `rb-berrybtn${taken.includes(i) ? " rb-berrybtn--gone" : ""}`,
									style: {
										left: `${p.x}%`,
										top: `${p.y}%`
									},
									disabled: !asking || look !== null || taken.includes(i),
									onClick: () => takeBerry(i),
									"aria-label": `${WORDS.pileLabel}, ${i + 1}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Berry, {}), pointing && guided && i === nextBerry && placed < go.answer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "rb" })]
								}, i))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Basket, {
								placed,
								slots,
								above: shows.numberAbove,
								lit: inRedo && !sister && asking ? go.answer : null,
								label: WORDS.basketLabel(placed)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rb-give__row",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "rb-button rb-takeback",
										onClick: putBack,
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
										className: "button button--play rb-thatsall",
										onClick: thatsAll,
										"aria-disabled": !asking || look !== null || placed === 0 || guidedBlock || tapped.includes(placed),
										"aria-label": guideOnAll && pointing ? `${WORDS.thatsAll}, ${WORDS.guideHere}` : WORDS.thatsAll,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												"aria-hidden": "true",
												children: "✓"
											}),
											" ",
											WORDS.thatsAll,
											pointing && guideOnAll && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "rb" })
										]
									}),
									needOne && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "rb-needone",
										"aria-hidden": "true",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BerrySvg, {}), "→🧺"]
									})
								]
							})
						]
					}),
					go.kind === "howmany" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rb-group",
							role: "group",
							"aria-label": WORDS.groupLabel,
							children: go.points.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: `rb-berrybtn${peekOpen && !shows.dims ? " rb-berrybtn--peek" : ""}`,
								style: {
									left: `${p.x}%`,
									top: `${p.y}%`
								},
								disabled: !asking || look !== null || counting || marked.includes(i),
								onClick: () => markBerry(i),
								"aria-label": `${WORDS.groupLabel}, ${i + 1}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Berry, {
									dim: marked.includes(i),
									mark: marked.includes(i) && (shows.says || shows.dims || inRedo) ? marked.indexOf(i) + 1 : null
								}), handOnBerry && i === nextToTouch && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "rb" })]
							}, i))
						}),
						(shows.numberAbove || peekOpen) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "rb-count",
							"aria-live": "polite",
							children: countedNow
						}),
						waiting && !withMe && marked.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "rb-button rb-countwithme",
							onClick: countWithMe,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "🙋"
								}),
								" ",
								WORDS.countWithMe
							]
						}),
						counting && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rb-button rb-countwithme rb-countwithme--busy",
							"aria-live": "polite",
							children: WORDS.countingNow
						}),
						asking && canPeekHere && level <= 1 && !peekOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "rb-button rb-peek",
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
					] }),
					go.kind === "counton" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plate, {
						n: go.n,
						more: true
					})
				]
			}, at),
			why && asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShowWhy, {
				prefix: "rb",
				tapKey: taps.length,
				picture: (why.go ?? go).kind === "howmany" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OwnCount, {
					go: why.go ?? go,
					marked: why.marked ?? marked,
					pick: why.pick
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WhyPicture, {
					pick: why.pick,
					kind: why.kind
				}),
				line: (why.go ?? go).kind === "howmany" ? ownCountLine((why.go ?? go).answer).split("\n").join(" ") : WORDS.why(why.kind)
			}),
			look && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookTogether, {
				prefix: "rb",
				title: WORDS.lookTogether,
				picture: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CountingPicture, {
					go,
					filled: look.filled
				}),
				line: WORDS.lookFill,
				skipLabel: WORDS.goOn,
				canSkip: look.canSkip,
				onSkip: skipLook
			}),
			inRedo && !why && asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NowYouTry, {
				prefix: "rb",
				line: WORDS.nowTry
			}),
			go.kind !== "give" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rb-cards",
				role: "group",
				"aria-label": WORDS.pickCard,
				children: cards.map((n) => {
					const off = asking && tapped.includes(n) || !asking && n !== go.answer;
					const hint = inRedo && !sister && asking && n === go.answer;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: asking && (look !== null || tapped.includes(n)),
						"aria-disabled": waiting && asking ? true : void 0,
						className: `rb-choice${waiting && asking ? " rb-choice--wait" : ""}${off ? " rb-choice--off" : ""}${wobble === n ? " rb-choice--wobble" : ""}${hint ? " rb-choice--hint" : ""}${!asking && n === go.answer ? " rb-choice--right" : ""}`,
						onClick: () => pick(n),
						"aria-label": hint ? `${n}, ${WORDS.guideHere}` : String(n),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rb-choice__value",
							children: n
						}), hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "rb" })]
					}, `${at}-${n}`);
				})
			}),
			waiting && asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rb-wait",
				"aria-live": "polite",
				children: WORDS.touchFirstWrite
			})
		]
	});
}
//#endregion
//#region src/games/robin/RobinGame.tsx
/**
* Robin’s Berry Basket (docs/ROBIN-PLAN.md): each day, ten goes at counting out a set for Robin: giving exactly N berries,
* saying how many there are, and one more. Each day's first finish turns one of ten baskets on the log (plain, then bronze,
* silver and gold); thirty days win the Golden Berry Feast, and a friend comes for berries. The screens only show what the
* backend says. Built on the shape of Parrot's See-saw.
*/
/** This game talks unless it's turned off: most of its players can't read yet. Remembered on this device. */
var VOICE_KEY = "robin-voice";
var TIP_KEY = "robin-tip-seen";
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
function RobinGame({ backend, onExit, extra }) {
	const [state, setState] = (0, import_react.useState)(null);
	const [screen, setScreen] = (0, import_react.useState)({ kind: "loading" });
	const [failed, setFailed] = (0, import_react.useState)(null);
	const fail = (0, import_react.useCallback)((e) => setFailed(e instanceof RobinError ? e.message : WORDS.wentWrong), []);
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
			level: result.level,
			kindLevels: result.kindLevels
		});
		setScreen({
			kind: "finish",
			result
		});
		if (soundOn) playSound(result.feast ? "win" : "badge");
	}, fail);
	const rootRef = (0, import_react.useRef)(null);
	useGameKeys(rootRef, screen.kind !== "play");
	let body;
	if (failed) body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "rb-message",
		children: failed
	});
	else if (!state || screen.kind === "loading") body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "rb-message",
		children: "…"
	});
	else if (screen.kind === "play") {
		const row = basketsAfter(state.daysDone);
		body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Goes, {
			round: screen.round,
			friend: row.friend,
			guide: state.daysDone === 0 && state.lastDay === null,
			sound: soundOn,
			say: voice.say,
			seenKinds: state.seen,
			saveSeen: (kinds) => {
				setState((s) => s && {
					...s,
					seen: [.../* @__PURE__ */ new Set([...s.seen, ...kinds])]
				});
				return backend.markSeen(kinds);
			},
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
		className: "rb-root rb-root--cover",
		ref: rootRef,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rb-bar kit-ph-bar",
				children: [
					onExit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "rb-button",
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
						className: "rb-button",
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
						className: "rb-button",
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "rb-button" })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TurnPhoneCard, { want: "portrait" }),
			body,
			extra?.({ reload })
		]
	});
}
/** The log on the home and finish screens: ten baskets, and who is picking berries. */
function Log({ baskets, friend, glowAt = null, pose }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rb-logbox rb-scene",
		style: sceneStyle(),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BasketLog, {
			baskets,
			glowAt
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "rb-logbox__friend",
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
	const row = basketsAfter(state.daysDone);
	const name = FRIEND_NAMES[row.friend];
	const doneToday = state.lastDay === state.today;
	const title = row.day === 0 && row.feasts > 0 ? WORDS.nextFriend(name) : WORDS.wants(name);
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
		className: "rb-home kit-ph-home",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Log, {
			baskets: row.baskets.map((metal) => ({ metal })),
			friend: row.friend,
			pose: "sit"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rb-panel kit-ph-panel",
			children: [
				tipAt !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FirstTimeTip, {
					prefix: "rb",
					who: WORDS.tipName,
					face: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rb-tip__face",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bird, { friend: "robin" })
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
					className: "rb-day",
					children: WORDS.dayCount(Math.min(row.day + 1, DAYS_PER_FEAST))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NextPartChip, {
					noun: WORDS.part,
					done: doneToday,
					onHear: say
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rb-chip",
					children: WORDS.step(state.step)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--play rb-play-button kit-ph-go",
					"data-key": "enter",
					onClick: onPlay,
					children: doneToday ? WORDS.playAgain : WORDS.play
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "rb-button rb-hear-home",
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
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "rb-button rb-hear-home",
					onClick: () => setTipAt(0),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "🎓"
						}),
						" ",
						WORDS.replayGuide
					]
				}),
				row.feasts > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rb-shelf",
					"aria-label": WORDS.feastsWon(row.feasts),
					children: Array.from({ length: row.feasts }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rb-shelf__feast",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoldenFeast, {})
					}, i))
				})
			]
		})]
	});
}
/** A basket changes colour, or, on the thirtieth day, the Golden Berry Feast is won; and what changes next time. */
function Finish({ result, say, onNext }) {
	const row = basketsAfter(result.feast ? result.daysDone - 1 : result.daysDone);
	const things = result.feast ? row.baskets.map(() => ({ metal: "gold" })) : row.baskets.map((metal) => ({ metal }));
	const changed = result.changed === null ? null : things[result.changed].metal;
	const name = FRIEND_NAMES[row.friend];
	const main = result.feast ? WORDS.goldenFeast(name) : changed ? WORDS.basketTurned(changed) : WORDS.doneToday;
	const next = result.step !== result.stepBefore ? WORDS.nextStep(result.step) : result.level < result.levelBefore ? WORDS.lessHelp : result.level > result.levelBefore ? WORDS.moreHelp : WORDS.sameAgain;
	const how = WORDS.how[finishBand(result.firstRight)];
	const [showing, setShowing] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `rb-home kit-ph-home${result.feast ? " rb-home--prize" : ""}${showing ? " rb-showing" : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Log, {
			baskets: things,
			friend: row.friend,
			glowAt: result.changed,
			pose: "cheer"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(WhatsNext, {
			prefix: "rb",
			game: "robin",
			wearMe: result.feast,
			title: main,
			spoken: finishLine(main, how, next),
			buttonLabel: WORDS.ok,
			say,
			onNext,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rb-chip",
					children: how
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rb-chip",
					children: next
				}),
				result.feast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rb-prize",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoldenFeast, {})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "rb-button rb-showme",
					onClick: () => {
						setShowing(true);
						say(WORDS.pressOk);
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "👉"
						}),
						" ",
						WORDS.showMe
					]
				})
			]
		})]
	});
}
//#endregion
//#region src/games/robin/RobinPlay.tsx
/**
* Robin’s Berry Basket in the hub, on the school's `robin` server function (src/data/robin.ts). The preview plays the same
* screens on the browser-only trial backend instead.
*/
function RobinPlay() {
	const navigate = useNavigate();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RobinGame, {
		backend: liveRobin,
		onExit: () => navigate("/")
	});
}
//#endregion
export { RobinPlay };

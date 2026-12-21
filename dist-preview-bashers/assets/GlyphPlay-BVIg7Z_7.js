import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { Go as TOP_TEMPLE, Ho as liveGlyph, Uo as GlyphError, Wo as TEMPLES } from "./registry-CrLE76EO.js";
import { o as noteQuestion } from "./questionLog-BICzmRF_.js";
import { a as stopSpeaking, i as speak, t as canReadAloud } from "./speech-B5eBjngU.js";
import { l as useNavigate } from "./hooks-DndnuZ8k.js";
import { a as KeyBadge, m as PointingHand, o as useGameKeys } from "./kit-Bej5Vtz7.js";
import { r as ShowWhy } from "./ShowWhy-BVCRGQs-.js";
//#region src/games/glyph/guide.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var RIGHT = [
	5,
	6,
	9,
	10
];
var TRAPS = [
	[1, 3],
	[2, 3],
	[1, 4],
	[3, 4],
	[1, 5],
	[2, 5],
	[3, 5],
	[4, 5],
	[3, 8],
	[5, 6],
	[1, 6],
	[7, 8]
];
var RIGHT_TILES = [
	[2, 4],
	[3, 6],
	[4, 8],
	[5, 10]
];
function guideWall() {
	const tiles = Array.from({ length: 16 }, () => ({
		n: 0,
		d: 0
	}));
	RIGHT.forEach((c, i) => tiles[c] = {
		n: RIGHT_TILES[i][0],
		d: RIGHT_TILES[i][1]
	});
	let t = 0;
	tiles.forEach((f, c) => {
		if (!f.d) tiles[c] = {
			n: TRAPS[t][0],
			d: TRAPS[t++][1]
		};
	});
	return {
		kind: 1,
		gold: {
			n: 1,
			d: 2
		},
		tiles,
		glyphs: [
			[
				0,
				6,
				9,
				10
			],
			RIGHT,
			[
				3,
				5,
				9,
				10
			],
			[
				5,
				6,
				9,
				15
			]
		]
	};
}
//#endregion
//#region src/games/glyph/HowToPlay.tsx
/** How to play, on its own page. Every number is read from the game's settings (shared/glyph/config.ts). */
var import_jsx_runtime = require_jsx_runtime();
function HowToPlay({ onBack }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "gg-howto",
		"aria-labelledby": "gg-how-h",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "gg-map__top",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "gg-how-h",
				className: "gg-h",
				tabIndex: -1,
				ref: heading,
				children: "How to play"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "gg-btn",
				"data-key": "esc",
				onClick: onBack,
				children: "Back"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "gg-howto__body",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "gg-h3",
					children: "The gold stone"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Each wall of the temple has a gold stone with a fraction on it. Tap every tile that is worth the same. Tapped tiles glow green. Tap again to put one out." })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "gg-h3",
					children: "Light the runes"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"When you have your tiles, press ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Light the runes" }),
					". ",
					4,
					" glyphs slide out. Pick the one that matches your green tiles, or press \"None of them match\"."
				] })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "gg-h3",
					children: "Two goes"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"You get ",
					2,
					" goes at each wall. If your first go is not right, you see why, then you try again from your tiles. After a second miss the right tiles light up for you and the wall opens, with no star."
				] })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "gg-h3",
					children: "Help"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "A fraction bar can sit under the gold stone. The lens lays a tile's bar beside it. The arrows show what the top and bottom were times-ed by. Help never lights a tile for you." })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "gg-h3",
						children: "Temples"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						9,
						" walls make a temple. Open ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: 7 }),
						" at the first go to pass it and open the next. There are ",
						TEMPLES.length,
						" temples:"
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", { children: TEMPLES.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: t.name }, t.id)) })
				] })
			]
		})]
	});
}
//#endregion
//#region shared/glyph/fractions.ts
var gcd = (a, b) => b === 0 ? Math.abs(a) : gcd(b, a % b);
var simplest = ({ n, d }) => {
	const g = gcd(n, d);
	return {
		n: n / g,
		d: d / g
	};
};
var equal = (a, b) => a.n * b.d === b.n * a.d;
var fracText = ({ n, d }) => `${n}/${d}`;
function arrowsBetween(gold, tile) {
	const up = tile.d >= gold.d;
	const step = (from, to) => up ? to % from === 0 ? to / from : null : from % to === 0 ? from / to : null;
	return {
		way: up ? "times" : "divide",
		top: step(gold.n, tile.n),
		bottom: step(gold.d, tile.d)
	};
}
/** Which named mistake a wrong tile shows, for the show-why line (the first that fits, most telling first). */
function mistakeOf(gold, tile) {
	if (equal(tile, gold)) throw new Error("mistakeOf: the tile is right");
	const base = simplest(gold);
	for (const f of [gold, base]) {
		if (tile.d - f.d === tile.n - f.n && tile.d > f.d) return "add-same";
		if (tile.d === f.d) return tile.n % f.n === 0 ? "top-only" : "same-bottom";
		if (tile.n === f.n) return tile.d % f.d === 0 ? "bottom-only" : "same-top";
	}
	for (const f of [gold, base]) {
		const a = arrowsBetween(f, tile);
		if (a.top !== null && a.bottom !== null) return "diff-mult";
		if (a.top !== null || a.bottom !== null) return "near-miss";
	}
	return "near-miss";
}
//#endregion
//#region shared/glyph/glyphs.ts
/**
* The temple's glyphs: rune shapes of 4 to 6 cells on the 4 × 4 grid. Each wall's right tiles sit on one of these, so
* the lit tiles make a real rune. Drawn by hand: '#' is a cell, '.' is empty, rows top to bottom.
*/
var DRAWN = [
	"#... #... #... ##..",
	".... .##. .##. ....",
	"#..# .... .... #..#",
	".#.. ###. .... ....",
	"#... .#.. ..#. ...#",
	"..#. ..#. .##. ....",
	"##.. .... .... ..##",
	".#.. .#.. .#.. .#..",
	".... #### .... ....",
	"#... ##.. .#.. ....",
	"...# ..#. .#.. #...",
	".##. .... .##. ....",
	"#... #... #... ###.",
	".#.. ###. .#.. ....",
	"#.#. .#.. #.#. ....",
	"..#. ..#. ###. ....",
	"##.. .#.. .##. ....",
	"#... .#.. ..#. ..##",
	".... .##. .#.. ##..",
	"#..# .##. .... ..#.",
	"##.# .... .... #...",
	"...# ...# ..## ...#",
	".#.. .#.. ###. ....",
	"#... ##.. .##. ....",
	"#..# #..# .... #..#",
	"###. #... ##.. ....",
	".##. #..# .##. ....",
	"#... ###. ..#. ..##",
	".#.. ###. .#.. .#..",
	"#.#. .#.. #.#. ...#",
	"##.. ##.. .... ..##",
	"..## ..#. .##. .#..",
	"#... #... #### ....",
	".#.# .... #.#. .#.."
];
var cellsOf = (drawing) => {
	const flat = drawing.replace(/ /g, "");
	if (flat.length !== 16) throw new Error(`glyph drawing must have 16 cells: ${drawing}`);
	return [...flat].flatMap((ch, i) => ch === "#" ? [i] : []);
};
DRAWN.map(cellsOf);
/** The same cells, in order (for comparing a lit set with a glyph). */
var sameCells = (a, b) => {
	if (a.length !== b.length) return false;
	const x = [...a].sort((p, q) => p - q);
	const y = [...b].sort((p, q) => p - q);
	return x.every((v, i) => v === y[i]);
};
var rowCol = (cell) => [Math.floor(cell / 4), cell % 4];
//#endregion
//#region shared/glyph/play.ts
/**
* Playing a wall and replaying a temple go (docs/GLYPH-PLAN.md, "How a wall works"). The browser judges each go at once
* with `judgeGo` so the wall can open or shake; the server re-runs every go with `replayTemple` on the walls it makes
* from its own seed, so nothing that counts comes from the browser.
*/
/** The right cells of a wall, worked out from its tiles (the browser has no answer, only the tiles). */
var rightCells = (wall) => wall.tiles.flatMap((t, c) => equal(t, wall.gold) ? [c] : []);
/** Which glyph the lit cells make, or -1 if none. */
var glyphOfLit = (wall, lit) => wall.glyphs.findIndex((g) => sameCells(g, lit));
/**
* Judges one go. Throws on a go the screen can't send: a cell off the grid or twice, a pick that doesn't match the lit
* cells, or "none match" when one does.
*/
function judgeGo(wall, go) {
	const lit = go.lit;
	if (!Array.isArray(lit) || lit.some((c) => !Number.isInteger(c) || c < 0 || c >= wall.tiles.length)) throw new Error("bad cells");
	if (new Set(lit).size !== lit.length) throw new Error("a cell twice");
	const made = glyphOfLit(wall, lit);
	if (go.pick === null) {
		if (made !== -1) throw new Error("a glyph matches");
	} else if (go.pick !== made) throw new Error("the glyph picked does not match the lit tiles");
	const right = rightCells(wall);
	const wrong = lit.filter((c) => !right.includes(c));
	const missed = right.filter((c) => !lit.includes(c));
	const mistakes = wrong.map((c) => mistakeOf(wall.gold, wall.tiles[c]));
	if (missed.length) mistakes.push("missed");
	return {
		outcome: !wrong.length && !missed.length ? "open" : made === -1 ? "nomatch" : "trap",
		wrong,
		missed,
		mistakes
	};
}
var templeOpen = (p, temple) => temple >= 1 && temple <= Math.min(TOP_TEMPLE, p.passed + 1);
//#endregion
//#region src/games/glyph/art/paint/back/map-800.webp?url
var map_800_default = new URL("map-800-DrjEQLEI.webp", import.meta.url).href;
//#endregion
//#region src/games/glyph/art/paint/back/map.webp?url
var map_default = new URL("map-CeOI-D59.webp", import.meta.url).href;
//#endregion
//#region src/games/glyph/art/paint/back/wall-800.webp?url
var wall_800_default = new URL("wall-800-DDGqeFzY.webp", import.meta.url).href;
//#endregion
//#region src/games/glyph/art/paint/back/wall.webp?url
var wall_default = new URL("wall-BunrcR3e.webp", import.meta.url).href;
//#endregion
//#region src/games/glyph/art/paint/monkeys/brown.webp?url
var brown_default = new URL("brown-DpsvpCyS.webp", import.meta.url).href;
//#endregion
//#region src/games/glyph/art/paint/monkeys/gold.webp?url
var gold_default$1 = new URL("gold-BCqAxqiq.webp", import.meta.url).href;
//#endregion
//#region src/games/glyph/art/paint/monkeys/grey.webp?url
var grey_default = new URL("grey-BpRSCsd4.webp", import.meta.url).href;
//#endregion
//#region src/games/glyph/art/paint/stones/gold.webp?url
var gold_default = new URL("gold-BeeoKCi8.webp", import.meta.url).href;
//#endregion
//#region src/games/glyph/art/paint/stones/tile.webp?url
var tile_default = new URL("tile-C06-BZYb.webp", import.meta.url).href;
//#endregion
//#region src/games/glyph/art.ts
var FILES = /* #__PURE__ */ Object.assign({
	"./art/paint/back/map-800.webp": map_800_default,
	"./art/paint/back/map.webp": map_default,
	"./art/paint/back/wall-800.webp": wall_800_default,
	"./art/paint/back/wall.webp": wall_default,
	"./art/paint/monkeys/brown.webp": brown_default,
	"./art/paint/monkeys/gold.webp": gold_default$1,
	"./art/paint/monkeys/grey.webp": grey_default,
	"./art/paint/stones/gold.webp": gold_default,
	"./art/paint/stones/tile.webp": tile_default
});
var paint = (path) => FILES[`./art/paint/${path}.webp`];
//#endregion
//#region src/games/glyph/Art.tsx
/** Glyph Gates' drawn stand-ins (paintings go in later): glyphs, fraction bars, monkeys, the lock and the star. */
/** A glyph: a 4 × 4 mini grid with the glyph's cells lit. `ghost` shows the empty cells faintly. */
function GlyphPicture({ cells, size = 96, tone = "green" }) {
	const step = 25;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		className: `gg-glyph-svg gg-glyph-svg--${tone}`,
		width: size,
		height: size,
		viewBox: "0 0 100 100",
		"aria-hidden": "true",
		children: Array.from({ length: 16 }, (_, c) => {
			const [r, k] = rowCol(c);
			const on = cells.includes(c);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: k * step + 2,
				y: r * step + 2,
				width: 21,
				height: 21,
				rx: "4",
				className: on ? "gg-gl-on" : "gg-gl-off"
			}, c);
		})
	});
}
/** A fraction bar: `d` equal parts with `n` shaded. All bars are the same length, so equal fractions look equal. */
function FractionBar({ frac, tone = "gold", label }) {
	const w = 240;
	const part = w / frac.d;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		className: `gg-bar gg-bar--${tone}`,
		viewBox: `0 0 ${w} 26`,
		role: "img",
		"aria-label": label,
		children: Array.from({ length: frac.d }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: i * part + .75,
			y: "2",
			width: part - 1.5,
			height: "22",
			rx: frac.d > 20 ? 0 : 3,
			className: i < frac.n ? "gg-bar-on" : "gg-bar-off"
		}, i))
	});
}
/** A monkey: the painted one (`which`) if it is there, else a drawn cartoon; hops when `cheer` is set. */
function Monkey({ cheer = false, flip = false, which = "brown" }) {
	const src = paint(`monkeys/${which}`);
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: `gg-monkey gg-monkey--painted${cheer ? " gg-monkey--cheer" : ""}`,
		src,
		alt: "",
		"aria-hidden": "true",
		draggable: false,
		style: flip ? { scale: "-1 1" } : void 0
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: `gg-monkey${cheer ? " gg-monkey--cheer" : ""}`,
		viewBox: "0 0 80 90",
		width: "64",
		height: "72",
		"aria-hidden": "true",
		style: flip ? { transform: "scaleX(-1)" } : void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				className: "gg-monkey__armL",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M20 52 Q6 44 8 24",
					stroke: "#7a4a24",
					strokeWidth: "9",
					strokeLinecap: "round",
					fill: "none"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "8",
					cy: "22",
					r: "6",
					fill: "#c98f5a"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				className: "gg-monkey__armR",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M60 52 Q74 44 72 24",
					stroke: "#7a4a24",
					strokeWidth: "9",
					strokeLinecap: "round",
					fill: "none"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "72",
					cy: "22",
					r: "6",
					fill: "#c98f5a"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "40",
				cy: "64",
				rx: "19",
				ry: "21",
				fill: "#8a5630"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "40",
				cy: "68",
				rx: "11",
				ry: "13",
				fill: "#e2b98a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "16",
				cy: "36",
				r: "9",
				fill: "#8a5630"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "16",
				cy: "36",
				r: "5",
				fill: "#e2b98a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "64",
				cy: "36",
				r: "9",
				fill: "#8a5630"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "64",
				cy: "36",
				r: "5",
				fill: "#e2b98a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "40",
				cy: "36",
				r: "20",
				fill: "#8a5630"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "40",
				cy: "42",
				rx: "14",
				ry: "12",
				fill: "#e2b98a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "33",
				cy: "34",
				r: "4",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "47",
				cy: "34",
				r: "4",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "34",
				cy: "35",
				r: "2",
				fill: "#222"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "48",
				cy: "35",
				r: "2",
				fill: "#222"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M32 46 Q40 54 48 46",
				stroke: "#5a2f14",
				strokeWidth: "2.5",
				fill: "none",
				strokeLinecap: "round"
			})
		]
	});
}
/** A little padlock. */
function Lock() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 24 24",
		width: "22",
		height: "22",
		"aria-hidden": "true",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M7 11V8a5 5 0 0 1 10 0v3",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "2.4",
			strokeLinecap: "round"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "4.5",
			y: "11",
			width: "15",
			height: "10",
			rx: "2.5",
			fill: "currentColor"
		})]
	});
}
/** A star made of glyph squares: gold when earned. */
function GlyphStar({ on }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		viewBox: "0 0 24 24",
		width: "18",
		height: "18",
		"aria-hidden": "true",
		className: on ? "gg-star gg-star--on" : "gg-star",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 2l3 7 7 .6-5.3 4.7 1.7 7.2L12 17.8 5.6 21.5l1.7-7.2L2 9.6 9 9z" })
	});
}
/** Left-to-right arrow for ×-arrows: a curved arrow from the gold stone's number to the tile's. */
function ArrowCurve({ label, tone = "gold" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `gg-arrow gg-arrow--${tone}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 60 18",
			width: "60",
			height: "18",
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M2 14 Q30 -4 56 12",
				fill: "none",
				strokeWidth: "2.5",
				strokeLinecap: "round"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M50 6 L57 12 L48 16",
				fill: "none",
				strokeWidth: "2.5",
				strokeLinecap: "round",
				strokeLinejoin: "round"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: label })]
	});
}
/** A fraction stacked: numerator, line, denominator. */
function Stack({ frac }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "gg-frac",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: frac.n }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "gg-frac__line" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: frac.d })
		]
	});
}
//#endregion
//#region src/games/glyph/MapScreen.tsx
/** The jungle map: six temples on a path (a drawn stand-in; the painting goes in later). */
/** Where each temple button sits, in percent of the map, wide and narrow (wide: just below the six painted temples, in order). */
var WIDE = [
	[24, 88],
	[27, 68],
	[44, 58],
	[60, 88],
	[80, 82],
	[79, 48]
];
var NARROW = [
	[26, 88],
	[72, 74],
	[28, 60],
	[72, 46],
	[28, 32],
	[66, 16]
];
var stars = (best) => best >= 9 ? 3 : best >= 7 ? 2 : best > 0 ? 1 : 0;
function PathSvg({ points, className }) {
	const d = points.map(([x, y], i) => `${i ? "L" : "M"}${x * 10} ${y * 10}`).join(" ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		className,
		viewBox: "0 0 1000 1000",
		preserveAspectRatio: "none",
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d,
			fill: "none",
			stroke: "#d9c089",
			strokeWidth: "26",
			strokeLinecap: "round",
			strokeLinejoin: "round",
			strokeDasharray: "2 38",
			vectorEffect: "non-scaling-stroke"
		})
	});
}
function Foliage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		className: "gg-map__trees",
		viewBox: "0 0 400 200",
		preserveAspectRatio: "xMidYMid slice",
		"aria-hidden": "true",
		children: [
			[
				20,
				150,
				1.2
			],
			[
				90,
				40,
				.9
			],
			[
				170,
				170,
				1.1
			],
			[
				250,
				30,
				1
			],
			[
				330,
				150,
				1.3
			],
			[
				380,
				50,
				.8
			],
			[
				210,
				100,
				.7
			],
			[
				50,
				100,
				.7
			]
		].map(([x, y, s], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
			transform: `translate(${x} ${y}) scale(${s})`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "-4",
					y: "0",
					width: "8",
					height: "26",
					fill: "#5a3b1e"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "0",
					cy: "-6",
					r: "24",
					fill: "#2f7d3a"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "-14",
					cy: "6",
					r: "16",
					fill: "#3c9347"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "14",
					cy: "6",
					r: "16",
					fill: "#276b32"
				})
			]
		}, i))
	});
}
function MapScreen({ progress, busy, error, onPlay, onHowTo, onReplayGuide, onExit }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	const painted = !!paint("back/map");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "gg-map",
		"aria-labelledby": "gg-map-h",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "gg-map__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "gg-map-h",
					className: "gg-h",
					tabIndex: -1,
					ref: heading,
					children: "Glyph Gates"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "gg-soft",
					children: "Light the tiles that match the gold stone and open the temple walls."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "gg-map__btns",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "gg-btn",
						onClick: onHowTo,
						children: "How to play"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "gg-btn",
						onClick: onReplayGuide,
						disabled: busy,
						children: "Replay the guide"
					})]
				})]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "gg-error",
				role: "alert",
				children: error
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `gg-map__land${painted ? " gg-map__land--painted" : ""}`,
				style: painted ? {
					["--gg-bg"]: `url(${paint("back/map")})`,
					["--gg-bg-s"]: `url(${paint("back/map-800") ?? paint("back/map")})`
				} : void 0,
				children: [
					!painted && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Foliage, {}),
					!painted && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PathSvg, {
						points: WIDE,
						className: "gg-map__path gg-map__path--wide"
					}),
					!painted && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PathSvg, {
						points: NARROW,
						className: "gg-map__path gg-map__path--narrow"
					}),
					TEMPLES.map((t, i) => {
						const open = templeOpen(progress, t.id);
						const best = progress.best[t.id] ?? 0;
						const passed = progress.passed >= t.id;
						const label = open ? `${t.name}, temple ${t.id}${best ? `, best ${best} of 9 first go` : ""}${passed ? ", passed" : ""}` : `${t.name}, locked`;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: `gg-temple${open ? "" : " gg-temple--locked"}${passed ? " gg-temple--passed" : ""}`,
							style: {
								["--x"]: `${WIDE[i][0]}%`,
								["--y"]: `${WIDE[i][1]}%`,
								["--mx"]: `${NARROW[i][0]}%`,
								["--my"]: `${NARROW[i][1]}%`
							},
							"aria-label": label,
							"aria-disabled": !open,
							"data-key": String(i + 1),
							disabled: busy && open,
							onClick: () => open && onPlay(t.id),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: String(i + 1) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "gg-temple__stone",
									"aria-hidden": "true",
									children: open ? t.id : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "gg-temple__name",
									children: t.name
								}),
								open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "gg-temple__best",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "gg-stars",
										"aria-hidden": "true",
										children: [
											1,
											2,
											3
										].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GlyphStar, { on: k <= stars(best) }, k))
									}), best ? `${best} of 9` : "Not yet"]
								})
							]
						}, t.id);
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "gg-soft gg-map__pass",
				children: [
					"Open ",
					7,
					" of ",
					9,
					" walls at the first go to pass a temple."
				]
			}),
			onExit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "gg-btn",
				"data-key": "esc",
				onClick: onExit,
				children: "Back to activities"
			})
		]
	});
}
//#endregion
//#region src/games/glyph/words.ts
/** Glyph Gates' words: the next-step line and the "why" lines for each named mistake (docs/GLYPH-PLAN.md, mistakes table). */
/** The words a screen reader says for a fraction: "five sixths", or "20 over 24" for the big ones. */
var NAMES = [
	"zero",
	"one",
	"two",
	"three",
	"four",
	"five",
	"six",
	"seven",
	"eight",
	"nine",
	"ten",
	"eleven",
	"twelve"
];
var PARTS = [
	"",
	"",
	"half",
	"third",
	"quarter",
	"fifth",
	"sixth",
	"seventh",
	"eighth",
	"ninth",
	"tenth",
	"eleventh",
	"twelfth"
];
function spokenFrac({ n, d }) {
	if (d > 12 || n > 12) return `${n} over ${d}`;
	if (d === 2) return n === 1 ? "one half" : `${NAMES[n]} halves`;
	return `${NAMES[n]} ${PARTS[d]}${n === 1 ? "" : "s"}`;
}
/** The one-sentence next step under the grid: one action, real numbers. */
function nextStep(gold, litCount, phase) {
	if (phase === "open") return "The wall is opening!";
	if (phase === "glyphs") return PICK_GLYPH;
	if (litCount === 0) return `Find the tiles equal to ${fracText(gold)}. You've lit 0.`;
	return `Find the tiles equal to ${fracText(gold)}. You've lit ${litCount}. Press Light the runes when you're done.`;
}
var WALL_ASK = "Find the tiles equal to the gold stone";
var PICK_GLYPH = "Pick the glyph that matches your green tiles.";
var NO_MATCH = "None of the glyphs match your tiles. Look again.";
var PRESS_LIGHT = "Press Light the runes.";
/** The results, said and shown the same way. */
var RESULT_PASSED = "Temple passed!";
var RESULT_CLOSE = "So close. Try again to pass the temple.";
var LOOK_CLOSELY = "Look closely: that glyph doesn't match your green tiles.";
var LOOK_CLOSELY_NONE = "Look closely: one of the glyphs does match your green tiles.";
/**
* What Bella says for each mistake: the same idea as the shown line, in fixed words (no tile fractions or counts, which change
* every wall). The shown line starts with these words for the kinds that need no number.
*/
var WHY_VOICE = {
	"add-same": "Adding the same number to the top and bottom changes the size. Times both by the same number.",
	"top-only": "Only the top was multiplied, so there are more pieces but they are the same size.",
	"bottom-only": "Only the bottom was multiplied, so each piece got smaller but you still have the same number of pieces.",
	"same-bottom": "The pieces are the same size, but you have a different number of them.",
	"same-top": "Same number of pieces, but the pieces are a different size.",
	"near-miss": "The top and bottom need the same number of times.",
	"diff-mult": "The top and bottom were not changed by the same number. Both need the same.",
	missed: "That tile is worth the same as the gold stone. Times or divide both top and bottom by the same number."
};
/** The guided first wall's lines, one lit thing at a time (step 0 the stone, 1 tap tiles, 2 press, 3 pick the glyph). */
function guideLine(step, gold, wrong, next) {
	if (step === 0) return `This is the gold stone: ${fracText(gold)}. The tiles to light are the ones worth the same.`;
	if (step === 1) return wrong ? `${fracText(wrong)} is not worth ${fracText(gold)}. Tap it again to put it out.` : `Tap a tile worth ${fracText(gold)}. Try ${next ? fracText(next) : "one"}.`;
	return step === 2 ? "Now press Light the runes." : PICK_GLYPH;
}
/** Words for the first thing that was wrong with a go. */
function whyOf(wall, judged) {
	const g = wall.gold;
	if (judged.wrong.length) {
		const cell = judged.wrong[0];
		const t = wall.tiles[cell];
		const kind = judged.mistakes[0];
		return {
			line: {
				"add-same": `${WHY_VOICE["add-same"]} ${fracText(t)} is not ${fracText(g)}.`,
				"top-only": `${WHY_VOICE["top-only"]} ${fracText(t)} is bigger than ${fracText(g)}.`,
				"bottom-only": `Only the bottom was multiplied, so each piece got smaller but you still have ${t.n}. ${fracText(t)} is smaller than ${fracText(g)}.`,
				"same-bottom": `Same pieces, but ${t.n} of them, not ${g.n}. ${fracText(t)} is not ${fracText(g)}.`,
				"same-top": `${WHY_VOICE["same-top"]} ${fracText(t)} is not ${fracText(g)}.`,
				"near-miss": nearMiss(g, t),
				"diff-mult": diffMult(g, t)
			}[kind],
			cell,
			kind
		};
	}
	if (judged.missed.length) {
		const cell = judged.missed[0];
		const t = wall.tiles[cell];
		const a = arrowsBetween(g, t);
		const how = a.way === "times" ? `${g.n} × ${a.top} over ${g.d} × ${a.bottom}` : `${g.n} ÷ ${a.top} over ${g.d} ÷ ${a.bottom}`;
		return {
			line: `${fracText(t)} is ${how}, so it's worth ${fracText(g)} too.`,
			cell,
			kind: "missed"
		};
	}
	return null;
}
function nearMiss(g, t) {
	const a = arrowsBetween(g, t);
	if (a.top !== null && a.bottom === null) return `${g.n} × ${a.top} = ${t.n}, but ${g.d} × ${a.top} = ${g.d * a.top}, not ${t.d}.`;
	if (a.bottom !== null && a.top === null) return `${g.d} × ${a.bottom} = ${t.d}, but ${g.n} × ${a.bottom} = ${g.n * a.bottom}, not ${t.n}.`;
	return `The top and bottom need the same number of times. ${fracText(t)} is close, but not the same as ${fracText(g)}.`;
}
function diffMult(g, t) {
	const a = arrowsBetween(g, t);
	const sign = a.way === "times" ? "times" : "divided by";
	return `The top was ${sign} ${a.top} but the bottom ${sign} ${a.bottom}. Both need the same.`;
}
/** The sums the ×-arrows show between the gold stone and a tile. */
function arrowWords(gold, tile) {
	const a = arrowsBetween(gold, tile);
	const op = a.way === "times" ? "×" : "÷";
	const part = (from, k, to) => k === null ? `no whole number takes ${from} to ${to}` : `${from} ${op} ${k} = ${to}`;
	return `${part(gold.n, a.top, tile.n)}, ${part(gold.d, a.bottom, tile.d)}`;
}
//#endregion
//#region src/games/glyph/voiceLines.ts
/**
* The key lines Glyph Gates reads aloud, each with a recorded clip (public/voice/glyph/<slug>.mp3, made with Kokoro by
* scripts/voice-clips.py) in Bella's voice. Not everything is voiced (James, 5 Nov 2026): the wall's ask, the fixed next-step
* lines, the mistakes in fixed words, the guided first wall and the temple result. Nothing with this wall's fractions or
* counts in it, and never the gold stone read out (it changes every wall). Built from words.ts so text and clips can't drift.
*/
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/glyph/";
function allVoiceLines() {
	const lines = /* @__PURE__ */ new Set([
		WALL_ASK,
		PICK_GLYPH,
		PRESS_LIGHT,
		NO_MATCH,
		LOOK_CLOSELY,
		LOOK_CLOSELY_NONE,
		...Object.values(WHY_VOICE),
		RESULT_PASSED,
		RESULT_CLOSE
	]);
	const wall = guideWall();
	const right = rightCells(wall);
	lines.add(guideLine(0, wall.gold));
	wall.tiles.forEach((t, c) => {
		if (!right.includes(c)) lines.add(guideLine(1, wall.gold, t));
	});
	for (const c of right) lines.add(guideLine(1, wall.gold, void 0, wall.tiles[c]));
	lines.add(guideLine(1, wall.gold));
	lines.add(guideLine(2, wall.gold));
	lines.add(guideLine(3, wall.gold));
	return [...lines];
}
var recorded = null;
/** Is this one of the recorded lines? */
function isRecorded(text) {
	recorded ??= new Set(allVoiceLines());
	return recorded.has(text);
}
//#endregion
//#region src/games/glyph/voice.ts
/**
* Bella reads Glyph Gates' key lines aloud (James, 5 Nov 2026): only the lines in voiceLines.ts, each from a recorded clip
* (public/voice/glyph/<slug>.mp3). A line with this wall's fractions in it stays quiet rather than switching to the
* browser's voice. On unless turned off; remembered on this device (the same Voice on / Voice off button as Sky Isles).
*/
var VOICE_KEY = "glyph-voice";
function useGlyphVoice() {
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
	const say = (0, import_react.useCallback)((text, onEnd) => {
		if (on && text && isRecorded(text)) speak(text, VOICE_FOLDER, onEnd);
	}, [on]);
	(0, import_react.useEffect)(() => () => stopSpeaking(), []);
	return {
		on,
		setOn,
		say,
		available: canReadAloud()
	};
}
//#endregion
//#region src/games/glyph/ResultsScreen.tsx
function ResultsScreen({ temple, result, points, onNext, onAgain, onMap, say }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	(0, import_react.useEffect)(() => say?.(result.passed ? RESULT_PASSED : RESULT_CLOSE), [say, result.passed]);
	const name = TEMPLES.find((t) => t.id === temple)?.name ?? "";
	const stars = result.firstGoes >= 9 ? 3 : result.passed ? 2 : result.firstGoes > 0 ? 1 : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "gg-results",
		"aria-labelledby": "gg-res-h",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "gg-results__monkeys",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Monkey, { cheer: result.passed }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Monkey, {
					cheer: result.passed,
					flip: true
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "gg-res-h",
				className: "gg-h",
				tabIndex: -1,
				ref: heading,
				children: result.passed ? `${name} is open!` : `${name}: nearly there`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "gg-results__big",
				children: [
					result.firstGoes,
					" of ",
					9,
					" walls opened first go"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "gg-stars gg-stars--big",
				"aria-hidden": "true",
				children: [
					1,
					2,
					3
				].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GlyphStar, { on: k <= stars }, k))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: result.passed ? RESULT_PASSED : `${RESULT_CLOSE} Open 7 first go to pass.` }),
			points > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "gg-points",
				children: [
					"+",
					points,
					" points"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "gg-results__btns",
				children: [
					result.passed && temple < TOP_TEMPLE && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "gg-btn gg-btn--primary",
						"data-key": "enter",
						onClick: onNext,
						children: "Next temple"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: `gg-btn${result.passed ? "" : " gg-btn--primary"}`,
						"data-key": result.passed && temple < TOP_TEMPLE ? void 0 : "enter",
						onClick: onAgain,
						children: "Try again"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "gg-btn",
						"data-key": "esc",
						onClick: onMap,
						children: "Map"
					})
				]
			})
		]
	});
}
//#endregion
//#region src/games/glyph/WallScreen.tsx
/**
* One temple wall (docs/GLYPH-PLAN.md): light the tiles equal to the gold stone, press Light the runes, pick the glyph. The
* browser judges each go with `judgeGo` so the wall can open or shake; the server re-runs every go. The help ladder never
* lights a tile. A guided wall (`guide`) can't fail: the hand steps through it and nothing is counted.
*/
var OPEN_MS = 1200;
var REVEAL_STEP_MS = 650;
function WallScreen({ wall, index, templeName, help, guide = false, marks = [], onDone, onSkipGuide, onLeave, say }) {
	const heading = (0, import_react.useRef)(null);
	const t0 = (0, import_react.useRef)(performance.now());
	const used = (0, import_react.useRef)(0);
	const timers = (0, import_react.useRef)([]);
	const [lit, setLit] = (0, import_react.useState)([]);
	const [phase, setPhase] = (0, import_react.useState)("tiles");
	const [goes, setGoes] = (0, import_react.useState)([]);
	const [why, setWhy] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)("");
	const [shake, setShake] = (0, import_react.useState)(0);
	const [lensMode, setLensMode] = (0, import_react.useState)(false);
	const [lensTile, setLensTile] = (0, import_react.useState)(null);
	const [lastTap, setLastTap] = (0, import_react.useState)(null);
	const [arrowsOn, setArrowsOn] = (0, import_react.useState)(false);
	const [revealed, setRevealed] = (0, import_react.useState)(0);
	const [intro, setIntro] = (0, import_react.useState)(false);
	const right = (0, import_react.useMemo)(() => rightCells(wall), [wall]);
	const made = glyphOfLit(wall, lit);
	const wrongGo = goes.length > 0;
	const showBar = !guide && (help >= 1 || wrongGo);
	const lensAvail = !guide && (help >= 2 || wrongGo);
	const arrowsAvail = !guide && (help >= 3 || wrongGo);
	const locked = phase !== "tiles";
	const arrowTile = lensTile ?? lastTap;
	(0, import_react.useEffect)(() => {
		heading.current?.focus();
		const pending = timers.current;
		return () => pending.forEach((t) => window.clearTimeout(t));
	}, []);
	const later = (ms, f) => timers.current.push(window.setTimeout(f, ms));
	(0, import_react.useEffect)(() => {
		if (showBar) used.current = Math.max(used.current, 1);
	}, [showBar]);
	(0, import_react.useEffect)(() => {
		if (lensTile !== null) used.current = Math.max(used.current, 2);
	}, [lensTile]);
	(0, import_react.useEffect)(() => {
		if (arrowsOn && arrowTile !== null) used.current = Math.max(used.current, 3);
	}, [arrowsOn, arrowTile]);
	const tap = (c) => {
		if (lensMode) {
			setLensTile(c);
			setLensMode(false);
			return;
		}
		if (locked) return;
		setLastTap(c);
		setNote("");
		setLit((l) => l.includes(c) ? l.filter((x) => x !== c) : [...l, c]);
	};
	const guideReady = !guide || lit.length === right.length && lit.every((c) => right.includes(c));
	const light = () => {
		if (!lit.length) return setNote("Light at least one tile first.");
		if (!guideReady) return setNote(`Light the tiles worth ${fracText(wall.gold)}: ${right.map((c) => fracText(wall.tiles[c])).join(", ")}.`);
		setNote("");
		setLensMode(false);
		setPhase("glyphs");
	};
	const submit = (pick) => {
		if (guide) {
			setPhase("open");
			later(OPEN_MS, () => onDone(null));
			return;
		}
		const go = {
			lit: [...lit],
			pick,
			ms: Math.round(performance.now() - t0.current)
		};
		const judged = judgeGo(wall, go);
		const all = [...goes, go];
		setGoes(all);
		const play = () => ({
			goes: all,
			help: used.current
		});
		const noteWall = () => noteQuestion({
			spot: "Glyph wall",
			skipped: false,
			ms: Math.round(performance.now() - t0.current)
		});
		if (judged.outcome === "open") {
			noteWall();
			setWhy(null);
			setPhase("open");
			later(OPEN_MS, () => onDone(play()));
			return;
		}
		setShake((s) => s + 1);
		if (all.length >= 2) {
			noteWall();
			setWhy(null);
			setPhase("reveal");
			setLit([]);
			right.forEach((_, k) => later((k + 1) * REVEAL_STEP_MS, () => setRevealed(k + 1)));
			later((right.length + 2) * REVEAL_STEP_MS + 600, () => onDone(play()));
			return;
		}
		const w = whyOf(wall, judged);
		setWhy(w && {
			...w,
			judged
		});
		setNote(judged.outcome === "nomatch" ? NO_MATCH : "");
		setPhase("tiles");
	};
	const pickGlyph = (i) => {
		if (made !== i) return setNote(LOOK_CLOSELY);
		setNote("");
		submit(i);
	};
	const noneMatch = () => {
		if (made !== -1) return setNote(LOOK_CLOSELY_NONE);
		setNote("");
		submit(null);
	};
	const wrongLit = lit.find((c) => !right.includes(c));
	const nextRight = right.find((c) => !lit.includes(c));
	const guideStep = !guide ? -1 : !intro ? 0 : phase === "glyphs" ? 3 : guideReady ? 2 : 1;
	const handTile = guideStep === 1 ? wrongLit ?? nextRight ?? null : null;
	const guideLine$1 = guideLine(Math.max(guideStep, 0), wall.gold, wrongLit === void 0 ? void 0 : wall.tiles[wrongLit], nextRight === void 0 ? void 0 : wall.tiles[nextRight]);
	(0, import_react.useEffect)(() => {
		if (!guide) say?.(WALL_ASK);
	}, [say, guide]);
	(0, import_react.useEffect)(() => {
		if (guide) say?.(guideLine$1);
		else if (phase === "glyphs") say?.(PICK_GLYPH);
	}, [
		say,
		guide,
		guideLine$1,
		phase
	]);
	(0, import_react.useEffect)(() => {
		if (note) say?.(note);
	}, [say, note]);
	(0, import_react.useEffect)(() => {
		if (why) say?.(WHY_VOICE[why.kind], () => say(PRESS_LIGHT));
	}, [say, why]);
	const skip = (0, import_react.useCallback)(() => onSkipGuide?.(), [onSkipGuide]);
	const arrowInfo = arrowTile !== null ? arrowsBetween(wall.gold, wall.tiles[arrowTile]) : null;
	const same = (c) => equal(wall.tiles[c], wall.gold);
	const cheering = phase === "open";
	const wallBg = paint("back/wall") ? {
		["--gg-bg"]: `url(${paint("back/wall")})`,
		["--gg-bg-s"]: `url(${paint("back/wall-800") ?? paint("back/wall")})`,
		["--gg-gold-img"]: paint("stones/gold") ? `url(${paint("stones/gold")})` : "none",
		["--gg-tile-img"]: paint("stones/tile") ? `url(${paint("stones/tile")})` : "none"
	} : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `gg-wall${cheering ? " gg-wall--open" : ""}${paint("back/wall") ? " gg-wall--painted" : ""}`,
		"aria-labelledby": "gg-wall-h",
		style: wallBg,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "gg-wall__top",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "gg-wall-h",
						className: "gg-h",
						tabIndex: -1,
						ref: heading,
						children: guide ? "Practice wall" : `Wall ${index + 1} of 9`
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "gg-soft",
						children: guide ? "Mango the monkey will show you." : templeName
					})] }),
					!guide && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "gg-dots",
						"aria-label": "Walls opened",
						children: Array.from({ length: 9 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { className: marks[i] ? `gg-dot gg-dot--${marks[i]}` : i === index ? "gg-dot gg-dot--now" : "gg-dot" }, i))
					}),
					guide ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "gg-btn",
						onClick: skip,
						children: "Skip the guide"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "gg-btn",
						onClick: onLeave,
						children: "Leave temple"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "gg-ask",
				children: WALL_ASK
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "gg-wall__body",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "gg-stone",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "gg-stone__name",
								children: "Gold stone"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `gg-stone__face${guideStep === 0 ? " gg-pointed" : ""}`,
								role: "img",
								"aria-label": `The gold stone: ${spokenFrac(wall.gold)}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stack, { frac: wall.gold }), guideStep === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "gg" })]
							}),
							showBar && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FractionBar, {
								frac: wall.gold,
								label: `Bar for ${spokenFrac(wall.gold)}`
							}),
							showBar && lensTile !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "gg-compare",
								"aria-live": "polite",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "gg-soft",
									children: fracText(wall.tiles[lensTile])
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FractionBar, {
									frac: wall.tiles[lensTile],
									tone: same(lensTile) ? "green" : "red",
									label: `Bar for ${spokenFrac(wall.tiles[lensTile])}: ${same(lensTile) ? "the same length" : "a different length"}`
								})]
							}),
							(lensAvail || arrowsAvail) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "gg-tools",
								children: [lensAvail && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "gg-btn gg-btn--tool",
									"aria-pressed": lensMode,
									onClick: () => {
										setLensMode((m) => !m);
										setNote("");
									},
									children: "Lens"
								}), arrowsAvail && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "gg-btn gg-btn--tool",
									"aria-pressed": arrowsOn,
									onClick: () => setArrowsOn((a) => !a),
									children: "× arrows"
								})]
							}),
							lensMode && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "gg-soft",
								role: "status",
								children: "Tap a tile to lay its bar beside the gold stone's."
							}),
							arrowsOn && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "gg-arrows",
								role: "status",
								children: arrowInfo && arrowTile !== null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "gg-arrows__row",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: fracText(wall.gold) }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowCurve, {
											tone: arrowInfo.top === arrowInfo.bottom ? "gold" : "red",
											label: arrowInfo.top !== null && arrowInfo.top === arrowInfo.bottom ? `${arrowInfo.way === "times" ? "×" : "÷"}${arrowInfo.top}` : `top ${arrowInfo.way === "times" ? "×" : "÷"}${arrowInfo.top ?? "?"}, bottom ${arrowInfo.way === "times" ? "×" : "÷"}${arrowInfo.bottom ?? "?"}`
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: fracText(wall.tiles[arrowTile]) })
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: arrowWords(wall.gold, wall.tiles[arrowTile]) })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Tap a tile first, then I can show its arrows." })
							})
						]
					}, `stone-${index}`),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "gg-gridwrap",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: `gg-grid${shake ? " gg-grid--shake" : ""}${phase === "reveal" ? " gg-grid--reveal" : ""}`,
								role: "group",
								"aria-label": "Wall tiles",
								style: { ["--gg-n"]: 4 },
								children: wall.tiles.map((t, c) => {
									const on = lit.includes(c);
									const gold = phase === "reveal" && right.indexOf(c) !== -1 && right.indexOf(c) < revealed;
									const bad = !!why && why.cell === c && (why.kind === "missed" ? !on : on);
									const chip = gold ? arrowsBetween(wall.gold, t) : null;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: `gg-tile${on ? " gg-tile--lit" : ""}${gold ? " gg-tile--gold" : ""}${bad ? why?.kind === "missed" ? " gg-tile--missed" : " gg-tile--bad" : ""}${lensMode ? " gg-tile--lens" : ""}${lensTile === c ? " gg-tile--seen" : ""}`,
										"aria-pressed": on,
										"aria-label": spokenFrac(t),
										onClick: () => tap(c),
										disabled: phase === "open" || phase === "reveal",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stack, { frac: t }),
											chip && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "gg-chip",
												children: [chip.way === "times" ? "×" : "÷", chip.top]
											}),
											handTile === c && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "gg" })
										]
									}, c);
								})
							}, shake),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "gg-next",
								role: "status",
								"aria-live": "polite",
								children: phase === "reveal" ? `Here they are: these tiles are all worth ${fracText(wall.gold)}. ${revealed ? arrowWords(wall.gold, wall.tiles[right[Math.min(revealed, right.length) - 1]]) : ""}` : phase === "tiles" && lit.length > 0 && !guide ? `${nextStep(wall.gold, lit.length, "tiles")}` : phase === "tiles" && guide && guideStep === 2 ? PRESS_LIGHT : nextStep(wall.gold, lit.length, phase === "open" ? "open" : phase === "glyphs" ? "glyphs" : "tiles")
							}),
							guide && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "gg-tip",
								role: "status",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Mango:" }),
									" ",
									guideLine$1,
									guideStep === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "gg-btn gg-btn--primary gg-btn--small",
										"data-key": "enter",
										onClick: () => setIntro(true),
										children: "Next"
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "gg-side",
						children: [
							phase === "tiles" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: `gg-btn gg-btn--primary gg-light${lit.length ? " gg-light--ready" : ""}`,
								"aria-disabled": !lit.length || !guideReady,
								"data-key": "enter",
								onClick: light,
								children: ["Light the runes", guideStep === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "gg" })]
							}),
							(phase === "glyphs" || phase === "open") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "gg-glyphs",
								role: "group",
								"aria-label": "Glyphs",
								children: [wall.glyphs.map((g, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: `gg-glyph${phase === "open" && i === made ? " gg-glyph--right" : ""}`,
									"aria-label": `Glyph ${i + 1}`,
									onClick: () => pickGlyph(i),
									disabled: phase === "open",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GlyphPicture, {
										cells: g,
										size: 88
									}), guideStep === 3 && i === made && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "gg" })]
								}, i)), !guide && phase === "glyphs" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "gg-btn gg-none",
									onClick: noneMatch,
									children: "None of them match"
								})]
							}),
							note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "gg-note",
								role: "status",
								children: note
							}),
							why && phase === "tiles" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShowWhy, {
								prefix: "gg",
								tapKey: goes.length,
								line: why.line,
								picture: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "gg-why__bars",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FractionBar, {
										frac: wall.gold,
										label: `Bar for ${spokenFrac(wall.gold)}`
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FractionBar, {
										frac: wall.tiles[why.cell],
										tone: why.kind === "missed" ? "green" : "red",
										label: `Bar for ${spokenFrac(wall.tiles[why.cell])}`
									})]
								})
							}),
							why && phase === "tiles" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "gg-soft",
								children: "One more go. Fix your tiles and press Light the runes again."
							})
						]
					})
				]
			}),
			cheering && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "gg-cheer",
				role: "status",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Monkey, {
						cheer: true,
						which: "brown"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Monkey, {
						cheer: true,
						flip: true,
						which: "grey"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Monkey, {
						cheer: true,
						which: "gold"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "gg-cheer__say",
						children: "The wall opens!"
					})
				]
			})
		]
	});
}
//#endregion
//#region src/games/glyph/GlyphGame.tsx
/**
* Glyph Gates: the map, the guide, the temple walls, the results and How to play (docs/GLYPH-PLAN.md). The game only talks to
* the backend it is given: the trial one in the preview, the school's server in the hub.
*/
function TempleRun({ start, onFinish, onLeave, say }) {
	const [plays, setPlays] = (0, import_react.useState)([]);
	const name = TEMPLES.find((t) => t.id === start.temple)?.name ?? "";
	const marks = plays.map((p) => p.goes.length === 1 && p.goes[0].pick !== null ? "first" : "help");
	const idx = plays.length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WallScreen, {
		wall: start.walls[idx],
		index: idx,
		templeName: name,
		help: start.help,
		marks,
		onDone: (play) => {
			const all = [...plays, play];
			setPlays(all);
			if (all.length >= 9) onFinish(all);
		},
		onLeave: () => onLeave(plays),
		say
	}, idx);
}
function GlyphGame({ backend, extra, onExit }) {
	const [screen, setScreen] = (0, import_react.useState)("map");
	const [loaded, setLoaded] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [run, setRun] = (0, import_react.useState)(null);
	const [after, setAfter] = (0, import_react.useState)(null);
	const [res, setRes] = (0, import_react.useState)(null);
	const gwall = (0, import_react.useMemo)(guideWall, []);
	const voice = useGlyphVoice();
	const rootRef = (0, import_react.useRef)(null);
	useGameKeys(rootRef);
	const reload = (0, import_react.useCallback)(() => {
		setFailed(false);
		backend.load().then(setLoaded, () => setFailed(true));
	}, [backend]);
	(0, import_react.useEffect)(reload, [reload]);
	const begin = async (temple) => {
		setBusy(true);
		setError(null);
		try {
			setRun(await backend.start(temple));
			setScreen("play");
		} catch (e) {
			setError(e instanceof GlyphError ? e.message : "Couldn't open that temple. Please try again.");
			setScreen("map");
		}
		setBusy(false);
	};
	const play = (temple) => {
		if (temple === 1 && loaded && !loaded.progress.guideSeen) {
			setAfter(1);
			setScreen("guide");
		} else begin(temple);
	};
	const guideDone = () => {
		const next = after;
		setAfter(null);
		setLoaded((l) => l ? {
			...l,
			progress: {
				...l.progress,
				guideSeen: true
			}
		} : l);
		backend.guideSeen().catch(() => void 0);
		if (next) begin(next);
		else setScreen("map");
	};
	const finish = async (plays) => {
		if (!run) return;
		if (!plays.length) {
			setRun(null);
			return setScreen("map");
		}
		setBusy(true);
		try {
			const r = await backend.finish(run.seed, plays);
			if ("already" in r && r.already) setScreen("map");
			else if ("result" in r) {
				setLoaded((l) => l ? {
					...l,
					progress: r.progress
				} : l);
				if (r.result.finished) {
					setRes({
						temple: run.temple,
						result: r.result,
						points: r.points
					});
					setScreen("results");
				} else setScreen("map");
			}
		} catch (e) {
			setError(e instanceof GlyphError ? e.message : "Couldn't save that go. Please try again.");
			setScreen("map");
		}
		setBusy(false);
	};
	if (failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "gg-root",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "gg-error",
			role: "alert",
			children: "Glyph Gates couldn't load."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "gg-btn",
			onClick: reload,
			children: "Try again"
		})]
	});
	if (!loaded) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "gg-root",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "gg-loading",
			role: "status",
			children: "Loading Glyph Gates…"
		})
	});
	if (!loaded.enabled) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "gg-root",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "gg-error",
			role: "status",
			children: "Glyph Gates isn’t switched on for your class yet."
		}), onExit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "gg-btn",
			onClick: onExit,
			children: "Back to activities"
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "gg-root",
		"data-screen": screen,
		ref: rootRef,
		children: [
			voice.available && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "gg-btn gg-voice",
				"aria-label": "Read aloud",
				"aria-pressed": voice.on,
				onClick: () => voice.setOn(!voice.on),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: voice.on ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					"aria-hidden": "true",
					children: [" ", voice.on ? "Voice on" : "Voice off"]
				})]
			}),
			screen === "map" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapScreen, {
				progress: loaded.progress,
				busy,
				error,
				onPlay: play,
				onHowTo: () => setScreen("howto"),
				onReplayGuide: () => {
					setAfter(null);
					setScreen("guide");
				},
				onExit
			}), extra?.({ reload })] }),
			screen === "howto" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlay, { onBack: () => setScreen("map") }),
			screen === "guide" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WallScreen, {
				wall: gwall,
				index: 0,
				templeName: "",
				help: 0,
				guide: true,
				onDone: guideDone,
				onSkipGuide: guideDone,
				onLeave: guideDone,
				say: voice.say
			}, "guide"),
			screen === "play" && run && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TempleRun, {
				start: run,
				onFinish: (p) => void finish(p),
				onLeave: (p) => void finish(p),
				say: voice.say
			}, run.seed),
			screen === "results" && res && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResultsScreen, {
				temple: res.temple,
				result: res.result,
				points: res.points,
				say: voice.say,
				onNext: () => play(res.temple + 1),
				onAgain: () => play(res.temple),
				onMap: () => setScreen("map")
			})
		]
	});
}
//#endregion
//#region src/games/glyph/GlyphPlay.tsx
/** Glyph Gates in the hub, on the school's `glyph` server function (src/data/glyph.ts). Back goes to the Activities page. */
function GlyphPlay() {
	const navigate = useNavigate();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GlyphGame, {
		backend: liveGlyph,
		onExit: () => navigate("/activities")
	});
}
//#endregion
export { GlyphPlay };

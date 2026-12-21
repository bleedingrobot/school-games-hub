const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./renderer-gqC1reC3.js","./speed-B16ILRMR.js","./supabase-DvvZNEBB.js","./rolldown-runtime-Bk_YeHJf.js","./profile-Cd519782.js","./teacher-CycJeEhG.js","./classSettings-BdKcg3Cg.js","./useSetting-BROqE9cY.js","./react-DWkRC8Qv.js","./focus-BKraHPbi.js","./ladder-DXE0-xb9.js","./seededRandom-BjQa-DaJ.js","./place-3nR5JgA_.js","./gameFunction-CDIvCaCG.js","./ladder-B3nY03dU.js","./questionLog-BICzmRF_.js","./multiplayer-YK1nK4Dy.js","./mathsQuestion-DdVGBEsE.js"])))=>i.map(i=>d[i]);
import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { _a as SchoolPlayerList, ga as ClassTag } from "./registry-CrLE76EO.js";
import { t as __vitePreload } from "./preload-helper-u78yZ8EC.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { l as useNavigate } from "./hooks-DndnuZ8k.js";
import { n as useAuth } from "./AuthContext-bSOSpC-1.js";
import { A as AIM_X, B as mixSeed, C as startFight, D as helperKind, E as bowKind, F as copyLand, H as arrowKind, J as PACK_MS, K as DUEL_TURN_MS, L as surfaceRow, N as archerCols, O as isHelperId, R as WORLD_IDS, S as roundSeeds, T as BOWS, U as botArrows, V as ARROWS, W as isArrowId, X as WORLD_WIND_MAX, Y as SNOOZE_MS, _ as sellPrice, a as serverDuelLink, b as nextPlayer, c as duelScores, d as LEVEL_SPEND, f as TOP_LEVEL, g as onDiscount, h as nextGoal, j as AIM_Y, k as shieldKind, l as duelSetup, m as buyProblem, n as setSize, o as serverTransport, p as armoryLevel, q as HERE_EVERY_MS, r as archeryApi, s as duelOpen, t as limitMs, u as seatOf, v as shopItems, w as takeShot, x as playShot, y as toNextLevel, z as makeRandom } from "./speed-B16ILRMR.js";
import { a as KeyBadge, o as useGameKeys } from "./kit-Bej5Vtz7.js";
import { D as century_bow_default, E as hasUnlock, n as useCenturyDays, t as CenturyLock } from "./unlocks-BMuyowh_.js";
import { n as starPlayer } from "./lobbyStars-I9dfFTvE.js";
import { t as factText } from "./factText-BsjWSF4-.js";
import { t as useAskFromHub } from "./useAskFromHub-ByxiFns4.js";
//#region src/games/archery/CoinCount.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
/** The pupil's coins: a gold coin and the number, read out as "320 coins". */
function CoinCount({ coins, onEarn }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "ar-coins",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 32 32",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "16",
						cy: "17",
						r: "13",
						fill: "#b9780c"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "16",
						cy: "15",
						r: "13",
						fill: "#ffc83d",
						stroke: "#2a1c14",
						strokeWidth: "2"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "16",
						cy: "15",
						r: "9",
						fill: "none",
						stroke: "#e39a17",
						strokeWidth: "2"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M16 9.5l1.7 3.5 3.8.5-2.8 2.6.7 3.8-3.4-1.8-3.4 1.8.7-3.8-2.8-2.6 3.8-.5z",
						fill: "#fff3b8"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: coins }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "ar-sr",
				children: " coins"
			}),
			onEarn && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "button button--light ar-btn ar-coins__plus",
				"aria-label": "Earn more coins in a speed round",
				onClick: onEarn,
				children: "+"
			})
		]
	});
}
//#endregion
//#region src/games/archery/art/util.ts
/**
* Small drawing helpers shared by the Archery Challenge fight art (all drawn in code, no images).
* Everything here is only for the picture: nothing feeds back into the rules.
*/
var TAU = Math.PI * 2;
var D2R = Math.PI / 180;
/** The cartoon outline colour used everywhere. */
var OL$1 = "#2a1c14";
/** Chunky display font for cartoon words and numbers (falls back to what the device has). */
var FONT_DISPLAY = "'Baloo 2', 'Arial Rounded MT Bold', 'Trebuchet MS', Verdana, sans-serif";
var clamp$2 = (v, a, b) => v < a ? a : v > b ? b : v;
var lerp = (a, b, t) => a + (b - a) * t;
var ease = (t) => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) * (-2 * t + 2) / 2;
var outBack = (t) => {
	const c = 1.9;
	const u = t - 1;
	return 1 + 2.9 * u * u * u + c * u * u;
};
/** A small seeded random number maker (for the picture only). Gives 0 ≤ n < 1. */
function rng(seed) {
	let a = seed >>> 0;
	return () => {
		a = a + 1831565813 | 0;
		let t = Math.imul(a ^ a >>> 15, 1 | a);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
/** A repeatable 0–1 number for a spot (so redrawing part of the land gives the same details). */
function hash2(x, y, salt = 0) {
	let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(salt | 0, 2246822519);
	h = Math.imul(h ^ h >>> 13, 1274126177);
	h ^= h >>> 16;
	return (h >>> 0) / 4294967296;
}
/** A fresh off-screen canvas, at least 1 × 1. */
function mk(w, h) {
	const c = document.createElement("canvas");
	c.width = Math.max(1, Math.ceil(w));
	c.height = Math.max(1, Math.ceil(h));
	return c;
}
function ctx2d(c) {
	return c.getContext("2d");
}
function rr(g, x, y, w, h, r) {
	if (g instanceof CanvasRenderingContext2D) g.beginPath();
	r = Math.min(r, w / 2, h / 2);
	g.moveTo(x + r, y);
	g.arcTo(x + w, y, x + w, y + h, r);
	g.arcTo(x + w, y + h, x, y + h, r);
	g.arcTo(x, y + h, x, y, r);
	g.arcTo(x, y, x + w, y, r);
	g.closePath();
}
function starPath(g, x, y, r, rot) {
	g.beginPath();
	for (let i = 0; i < 10; i++) {
		const a = rot + i * Math.PI / 5 - Math.PI / 2;
		const q = i % 2 ? r * .5 : r;
		g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
	}
	g.closePath();
}
function drawStar(g, x, y, r, rot, alpha = 1) {
	g.globalAlpha = alpha;
	starPath(g, x, y, r, rot);
	g.fillStyle = "#ffd93d";
	g.fill();
	g.lineWidth = Math.max(.8, r * .22);
	g.strokeStyle = "#b85c00";
	g.lineJoin = "round";
	g.stroke();
	g.globalAlpha = 1;
}
/** "#rrggbb" plus an alpha, as an rgba() string. */
function rgba(hex, a) {
	const n = parseInt(hex.slice(1), 16);
	return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
}
//#endregion
//#region src/games/archery/art/archers.ts
/** A painting of the Century Bow, if there is one (art/paint/century-bow.webp); otherwise the drawn stand-in below. */
var PAINT = /* #__PURE__ */ Object.assign({ "./paint/century-bow.webp": century_bow_default });
var centuryImg;
function centuryPaint() {
	if (centuryImg === void 0) {
		const url = Object.values(PAINT)[0];
		centuryImg = url && typeof Image !== "undefined" ? Object.assign(new Image(), { src: url }) : null;
	}
	return centuryImg && centuryImg.complete && centuryImg.naturalWidth > 0 ? centuryImg : null;
}
var ARROW_STYLES = {
	arrow: {
		len: 66,
		f: 1,
		fl: "#e8453c",
		fl2: "#ffffff",
		head: "#d8e2ee",
		shaft: "#e0b070",
		trail: "255,255,255"
	},
	bot: {
		len: 66,
		f: 1,
		fl: "#ff9f43",
		fl2: "#ffe1b8",
		head: "#9ff3ff",
		shaft: "#c7d3e6",
		trail: "200,250,255"
	},
	steel: {
		len: 70,
		f: 1.08,
		fl: "#3d6fd8",
		fl2: "#dfe8ff",
		head: "#cfd8e6",
		shaft: "#9aa6b8",
		trail: "220,235,255"
	},
	giant: {
		len: 118,
		f: 1.7,
		fl: "#ffcf3f",
		fl2: "#ff7a1f",
		head: "#ffd23f",
		shaft: "#c98b4a",
		trail: "255,215,90"
	},
	rain: {
		len: 66,
		f: 1,
		fl: "#3d8bff",
		fl2: "#bfe0ff",
		head: "#d8e2ee",
		shaft: "#e0b070",
		trail: "190,225,255"
	},
	digger: {
		len: 70,
		f: 1,
		fl: "#8a5a34",
		fl2: "#d9a46a",
		head: "#9aa6b8",
		shaft: "#e0b070",
		trail: "255,240,220",
		drill: true
	},
	roll: {
		len: 66,
		f: 1,
		fl: "#2fb36a",
		fl2: "#b9f0c8",
		head: "#d8e2ee",
		shaft: "#e0b070",
		trail: "235,220,190",
		log: true
	},
	goo: {
		len: 66,
		f: 1,
		fl: "#5fd35a",
		fl2: "#d6ffc8",
		head: "#7ee06a",
		shaft: "#e0b070",
		trail: "200,255,190"
	},
	skip: {
		len: 64,
		f: 1,
		fl: "#36c2e0",
		fl2: "#d8f7ff",
		head: "#d8e2ee",
		shaft: "#e0b070",
		trail: "210,245,255"
	},
	shaker: {
		len: 68,
		f: 1.05,
		fl: "#ff7a1f",
		fl2: "#ffe1b8",
		head: "#8a5a34",
		shaft: "#c98b4a",
		trail: "255,220,180"
	},
	bolt: {
		len: 48,
		f: 1.15,
		fl: "#3a3a48",
		fl2: "#9aa6b8",
		head: "#cfd8e6",
		shaft: "#6b4428",
		trail: "255,255,255"
	},
	owl: {
		len: 66,
		f: 1,
		fl: "#8a5a34",
		fl2: "#f1d29a",
		head: "#d8e2ee",
		shaft: "#e0b070",
		trail: "255,240,210"
	},
	dumper: {
		len: 70,
		f: 1.1,
		fl: "#8a5a34",
		fl2: "#f1d29a",
		head: "#a2683a",
		shaft: "#d9a86c",
		trail: "240,220,190",
		sack: true
	},
	firework: {
		len: 66,
		f: 1,
		fl: "#ff4fa3",
		fl2: "#ffd23f",
		head: "#ff7a1f",
		shaft: "#9a4bd8",
		trail: "255,170,220"
	},
	glass: {
		len: 70,
		f: 1.05,
		fl: "#9fe8ff",
		fl2: "#ffffff",
		head: "#e8fbff",
		shaft: "#bfefff",
		trail: "200,245,255",
		glass: true
	}
};
/** How an arrow looks, from its id and who shot it. */
function arrowLook(id, player, bot = player === 1) {
	switch (id) {
		case "plain": return bot ? "bot" : "arrow";
		case "steel": return "steel";
		case "log": return "roll";
		case "mole":
		case "sneaky": return "digger";
		case "mud": return "dumper";
		case "rain": return "rain";
		case "skip": return "skip";
		case "goo": return "goo";
		case "shaker": return "shaker";
		case "owl": return "owl";
		case "firework": return "firework";
		case "bolt": return "bolt";
		case "giant": return "giant";
		case "glass": return "glass";
		default: return "arrow";
	}
}
/** An arrow pointing right, its tail at x0 (units). */
function arrowShape(g, x0, look) {
	const A = ARROW_STYLES[look] ?? ARROW_STYLES.arrow, f = A.f, x1 = x0 + A.len, hd = 13 * f;
	g.lineJoin = "round";
	g.lineCap = "round";
	for (const s of [-1, 1]) {
		g.beginPath();
		g.moveTo(x0 - 2 * f, s * 8 * f);
		g.lineTo(x0 + 9 * f, s * 8 * f);
		g.lineTo(x0 + 19 * f, s * 1.2);
		g.lineTo(x0 + 5 * f, s * 1.2);
		g.closePath();
		g.fillStyle = s < 0 ? A.fl : A.fl2;
		g.fill();
		g.lineWidth = 1.6 * f;
		g.strokeStyle = OL$1;
		g.stroke();
	}
	g.beginPath();
	g.moveTo(x0, 0);
	g.lineTo(x1 - hd * .6, 0);
	g.strokeStyle = OL$1;
	g.lineWidth = 5.6 * f;
	g.stroke();
	g.strokeStyle = A.shaft;
	g.lineWidth = 3 * f;
	g.stroke();
	if (A.sack) {
		g.fillStyle = "#b98a52";
		g.beginPath();
		g.ellipse(x1 - hd * 1.4, 0, 9 * f, 7 * f, 0, 0, TAU);
		g.fill();
		g.lineWidth = 1.6;
		g.strokeStyle = OL$1;
		g.stroke();
	}
	if (A.log) {
		const lx = x1 - 18 * f;
		rr(g, lx - 16 * f, -7.5 * f, 30 * f, 15 * f, 6 * f);
		g.fillStyle = "#9a6234";
		g.fill();
		g.lineWidth = 1.8;
		g.strokeStyle = OL$1;
		g.stroke();
		g.beginPath();
		g.ellipse(lx + 14 * f, 0, 4.5 * f, 7.5 * f, 0, 0, TAU);
		g.fillStyle = "#e8bd84";
		g.fill();
		g.stroke();
		return;
	}
	g.beginPath();
	g.moveTo(x1, 0);
	g.lineTo(x1 - hd, -hd * .5);
	g.lineTo(x1 - hd * .7, 0);
	g.lineTo(x1 - hd, hd * .5);
	g.closePath();
	g.fillStyle = A.head;
	g.fill();
	g.lineWidth = 1.8 * f;
	g.strokeStyle = A.glass ? "#3f8fb8" : OL$1;
	g.stroke();
	if (A.drill) {
		g.strokeStyle = "#5d6878";
		g.lineWidth = 1.5;
		g.beginPath();
		g.moveTo(x1 - hd * .8, -hd * .35);
		g.lineTo(x1 - hd * .45, hd * .2);
		g.stroke();
	} else {
		g.strokeStyle = "rgba(255,255,255,.75)";
		g.lineWidth = 1.4 * f;
		g.beginPath();
		g.moveTo(x1 - hd * .85, -hd * .3);
		g.lineTo(x1 - hd * .15, -hd * .05);
		g.stroke();
	}
}
function arrowLength(look) {
	return (ARROW_STYLES[look] ?? ARROW_STYLES.arrow).len;
}
var STYLE = {
	hero: {
		sleeve: "#3f9f55",
		hand: "#f8cfa4",
		bow: "#a8612a",
		bowHi: "#e9a866",
		tip: "#ffd23f",
		string: "#fbf4e4",
		grip: "#6b3a1c"
	},
	bot: {
		sleeve: "#7d92b5",
		hand: "#cad8ee",
		bow: "#33415e",
		bowHi: "#7ff0ff",
		tip: "#7ff0ff",
		string: "#c8fbff",
		grip: "#ff9f43"
	},
	rival: {
		sleeve: "#3b74c9",
		hand: "#d9a173",
		bow: "#7a3b22",
		bowHi: "#d98a5c",
		tip: "#ffffff",
		string: "#fbf4e4",
		grip: "#3a2412"
	}
};
/** The colours of an archer drawn in the hero's style: yours, or a classmate's. */
var BODY = {
	hero: {
		quiverTips: [
			"#e8453c",
			"#ffffff",
			"#e8453c"
		],
		tunicHi: "#55bd69",
		tunicLo: "#2e8646",
		tunicFlat: "#41a157",
		buckle: "#ffcf3f",
		skin: "#f8cfa4",
		ear: "#f3bf91",
		hair: "#7a4a24",
		hoodHi: "#4fb565",
		hoodLo: "#2e8646",
		hoodFlat: "#3d9e55",
		feather: "#e8453c",
		cheek: "rgba(255,130,120,.5)"
	},
	rival: {
		quiverTips: [
			"#ffd23f",
			"#ffffff",
			"#ffd23f"
		],
		tunicHi: "#5b9cf0",
		tunicLo: "#2a5aa8",
		tunicFlat: "#3f78cf",
		buckle: "#e6edf7",
		skin: "#d9a173",
		ear: "#c98d60",
		hair: "#2b1a10",
		hoodHi: "#4f8fe6",
		hoodLo: "#24508f",
		hoodFlat: "#3a6fbf",
		feather: "#ffd23f",
		cheek: "rgba(230,110,90,.45)"
	}
};
/** Each bow's colours (the Starter Bow keeps the archer's own). */
var BOW_LOOKS = {
	long: {
		bow: "#6b3a1c",
		bowHi: "#c08a52",
		tip: "#efe6cc"
	},
	recurve: {
		bow: "#8a1f2b",
		bowHi: "#ff8a7a",
		tip: "#2a2a33"
	},
	hunter: {
		bow: "#3d6b2f",
		bowHi: "#a8d860",
		tip: "#e8a33a"
	},
	golden: {
		bow: "#d9a520",
		bowHi: "#fff4b0",
		tip: "#fffbe0"
	}
};
/** Where the middle of the bow is (it bends out more as the string is pulled). */
var bendOf = (a) => 13 + (51 + a.draw * 6) / 2;
function armsBow(g, a, t, br, base) {
	const bowLook = a.bow ? BOW_LOOKS[a.bow] : void 0;
	const o = a.century ? {
		...base,
		bow: "#e0a817",
		bowHi: "#fff6b8",
		tip: "#fff8d6"
	} : bowLook ? {
		...base,
		...bowLook
	} : base;
	g.save();
	g.translate(2, -55 + br);
	g.rotate(-a.aim * D2R);
	const nock = 26 - a.draw * 26;
	const wob = a.stringWob > 0 ? Math.sin(t * 95) * a.stringWob * 7 : 0;
	const pulled = a.draw > .03;
	const hx = pulled ? nock : 18, hy = pulled ? 0 : 4;
	g.beginPath();
	g.moveTo(0, 1);
	g.quadraticCurveTo(hx * .5 - 7, 11, hx, hy);
	g.strokeStyle = OL$1;
	g.lineWidth = 11;
	g.stroke();
	g.strokeStyle = o.sleeve;
	g.lineWidth = 7;
	g.stroke();
	const bend = 51 + a.draw * 6;
	g.beginPath();
	g.moveTo(26, -43);
	g.quadraticCurveTo(bend, 0, 26, 43);
	const paint = a.century ? centuryPaint() : null;
	if (paint) g.drawImage(paint, 20, -50, (bend - 26) / 2 + 14, 100);
	else {
		g.strokeStyle = OL$1;
		g.lineWidth = 9;
		g.stroke();
		g.strokeStyle = o.bow;
		g.lineWidth = 5.6;
		g.stroke();
		g.beginPath();
		g.moveTo(27.5, -36);
		g.quadraticCurveTo(bend - 3.5, 0, 27.5, 36);
		g.strokeStyle = o.bowHi;
		g.lineWidth = 1.8;
		g.stroke();
		if (a.century) {
			g.strokeStyle = OL$1;
			g.lineWidth = 2.4;
			for (const y of [
				-30,
				-20,
				-10,
				10,
				20,
				30
			]) {
				const x = 26 + (bend - 26) * (1 - y / 43 * (y / 43));
				g.beginPath();
				g.moveTo(x - 3.6, y);
				g.lineTo(x + 3.6, y);
				g.stroke();
			}
		}
		for (const y of [-43, 43]) {
			g.beginPath();
			g.arc(26, y, 3.4, 0, TAU);
			g.fillStyle = o.tip;
			g.fill();
			g.lineWidth = 1.5;
			g.strokeStyle = OL$1;
			g.stroke();
		}
	}
	if (a.bow === "golden" || a.century) {
		const y = -40 + t * .8 % 1 * 80;
		const x = 26 + (bendOf(a) - 26) * (1 - y / 43 * (y / 43));
		g.beginPath();
		g.arc(x, y, 2.4, 0, TAU);
		g.fillStyle = "rgba(255,255,230,.9)";
		g.fill();
	}
	const mid = pulled ? nock : 26 + wob;
	g.beginPath();
	g.moveTo(26, -43);
	g.lineTo(mid, 0);
	g.lineTo(26, 43);
	g.strokeStyle = o.string;
	g.lineWidth = 2.2;
	g.stroke();
	if (a.hasArrow) {
		g.save();
		arrowShape(g, pulled ? nock - 2 : 20, a.arrowLook);
		g.restore();
	}
	g.beginPath();
	g.moveTo(0, 0);
	g.lineTo(37, 0);
	g.strokeStyle = OL$1;
	g.lineWidth = 11;
	g.stroke();
	g.strokeStyle = o.sleeve;
	g.lineWidth = 7;
	g.stroke();
	rr(g, 33, -8, 8, 16, 3);
	g.fillStyle = o.grip;
	g.fill();
	g.lineWidth = 1.5;
	g.strokeStyle = OL$1;
	g.stroke();
	g.beginPath();
	g.arc(37, 0, 5.6, 0, TAU);
	g.fillStyle = o.hand;
	g.fill();
	g.lineWidth = 2;
	g.strokeStyle = OL$1;
	g.stroke();
	g.beginPath();
	g.arc(hx, hy, 5.2, 0, TAU);
	g.fillStyle = o.hand;
	g.fill();
	g.stroke();
	g.restore();
}
function heroBody(g, a, t, br, simple) {
	const c = a.kind === "rival" ? BODY.rival : BODY.hero;
	g.save();
	g.translate(-13, -50 + br * .5);
	g.rotate(-.38);
	for (const [i, tip] of [
		[-5, c.quiverTips[0]],
		[0, c.quiverTips[1]],
		[5, c.quiverTips[2]]
	]) {
		g.strokeStyle = "#d8b07a";
		g.lineWidth = 2.5;
		g.beginPath();
		g.moveTo(i, -6);
		g.lineTo(i, -24);
		g.stroke();
		g.beginPath();
		g.moveTo(i, -33);
		g.lineTo(i - 3.6, -22);
		g.lineTo(i, -24.5);
		g.lineTo(i + 3.6, -22);
		g.closePath();
		g.fillStyle = tip;
		g.fill();
		g.lineWidth = 1.3;
		g.strokeStyle = OL$1;
		g.stroke();
	}
	rr(g, -8, -10, 16, 34, 5);
	g.fillStyle = "#8b4a22";
	g.fill();
	g.lineWidth = 2.5;
	g.strokeStyle = OL$1;
	g.stroke();
	g.fillStyle = "#c98a3c";
	g.fillRect(-7, -3, 14, 4);
	g.restore();
	for (const lx of [-8, 5]) {
		rr(g, lx - 4.5, -27, 9, 22, 4);
		g.fillStyle = "#4b3a2c";
		g.fill();
		g.lineWidth = 2.3;
		g.strokeStyle = OL$1;
		g.stroke();
		rr(g, lx - 5.5, -9, 13, 10, 4.5);
		g.fillStyle = "#7a4524";
		g.fill();
		g.stroke();
	}
	g.beginPath();
	g.moveTo(-14, -22);
	g.quadraticCurveTo(-17, -42, -11, -58 + br);
	g.lineTo(11, -58 + br);
	g.quadraticCurveTo(17, -42, 14, -22);
	g.lineTo(9, -17);
	g.lineTo(4, -22);
	g.lineTo(-1, -17);
	g.lineTo(-6, -22);
	g.lineTo(-10, -17);
	g.closePath();
	if (simple) g.fillStyle = c.tunicFlat;
	else {
		const tg = g.createLinearGradient(-14, 0, 14, 0);
		tg.addColorStop(0, c.tunicHi);
		tg.addColorStop(1, c.tunicLo);
		g.fillStyle = tg;
	}
	g.fill();
	g.lineWidth = 2.5;
	g.strokeStyle = OL$1;
	g.stroke();
	g.fillStyle = "#6b3a1c";
	g.fillRect(-14.5, -34, 29, 5);
	rr(g, -3, -35.5, 7, 8, 1.5);
	g.fillStyle = c.buckle;
	g.fill();
	g.lineWidth = 1.5;
	g.stroke();
	const hy = -81 + br;
	g.beginPath();
	g.arc(3, hy, 21, 0, TAU);
	g.fillStyle = c.skin;
	g.fill();
	g.lineWidth = 2.5;
	g.strokeStyle = OL$1;
	g.stroke();
	g.beginPath();
	g.arc(-15, hy + 2, 5, 0, TAU);
	g.fillStyle = c.ear;
	g.fill();
	g.stroke();
	g.fillStyle = c.hair;
	g.beginPath();
	g.moveTo(-18, hy - 2);
	g.quadraticCurveTo(-16, hy - 20, 4, hy - 21);
	g.quadraticCurveTo(20, hy - 20, 24, hy - 9);
	g.quadraticCurveTo(14, hy - 12, 6, hy - 9);
	g.quadraticCurveTo(-4, hy - 12, -10, hy - 4);
	g.closePath();
	g.fill();
	g.beginPath();
	g.moveTo(-23, hy - 5);
	g.quadraticCurveTo(-8, hy - 38, 24, hy - 18);
	g.quadraticCurveTo(31, hy - 12, 23, hy - 10);
	g.quadraticCurveTo(0, hy - 19, -23, hy - 5);
	g.closePath();
	if (simple) g.fillStyle = c.hoodFlat;
	else {
		const hg = g.createLinearGradient(0, hy - 38, 0, hy - 5);
		hg.addColorStop(0, c.hoodHi);
		hg.addColorStop(1, c.hoodLo);
		g.fillStyle = hg;
	}
	g.fill();
	g.lineWidth = 2.5;
	g.stroke();
	g.save();
	g.translate(-9, hy - 21);
	g.rotate(-1.05 + Math.sin(t * 3) * .05);
	g.beginPath();
	g.ellipse(0, -13, 4.8, 15, 0, 0, TAU);
	g.fillStyle = c.feather;
	g.fill();
	g.lineWidth = 1.8;
	g.stroke();
	g.restore();
	const bl = a.blinkFor > 0 ? .12 : 1;
	if (a.koT >= 0 || a.dizzy > .5) {
		g.strokeStyle = OL$1;
		g.lineWidth = 2;
		for (const ex of [10, 19]) {
			g.beginPath();
			g.arc(ex, hy - 1, 3.2, 0, 4.5);
			g.stroke();
		}
	} else for (const ex of [10, 19]) {
		g.beginPath();
		g.ellipse(ex, hy - 1, 2.9, 4.2 * bl, 0, 0, TAU);
		g.fillStyle = OL$1;
		g.fill();
		if (bl > .5) {
			g.beginPath();
			g.arc(ex + 1, hy - 2.6, 1.1, 0, TAU);
			g.fillStyle = "#fff";
			g.fill();
		}
	}
	if (a.draw > .3 && a.cheer <= 0) {
		g.strokeStyle = OL$1;
		g.lineWidth = 2;
		g.beginPath();
		g.moveTo(7, hy - 8);
		g.lineTo(12, hy - 6.5);
		g.moveTo(17, hy - 6.5);
		g.lineTo(22, hy - 8.5);
		g.stroke();
	}
	g.fillStyle = c.cheek;
	g.beginPath();
	g.arc(16, hy + 7, 4.2, 0, TAU);
	g.fill();
	g.strokeStyle = OL$1;
	g.lineWidth = 2;
	g.beginPath();
	if (a.cheer > 0) {
		g.arc(14, hy + 6, 5, .05 * Math.PI, .95 * Math.PI);
		g.closePath();
		g.fillStyle = "#8a2a2a";
		g.fill();
	} else if (a.draw > .3) {
		g.moveTo(11, hy + 10);
		g.lineTo(17, hy + 9.5);
	} else g.arc(14, hy + 7, 4.3, .2 * Math.PI, .85 * Math.PI);
	g.stroke();
	armsBow(g, a, t, br, a.kind === "rival" ? STYLE.rival : STYLE.hero);
}
function botBody(g, a, t, br, simple) {
	for (const lx of [-8, 5]) {
		rr(g, lx - 4, -25, 8, 20, 3);
		g.fillStyle = "#5d6f8c";
		g.fill();
		g.lineWidth = 2.3;
		g.strokeStyle = OL$1;
		g.stroke();
		rr(g, lx - 6.5, -8, 14, 9, 4.5);
		g.fillStyle = "#3b4a63";
		g.fill();
		g.stroke();
	}
	rr(g, -16, -59 + br, 32, 37, 10);
	if (simple) g.fillStyle = "#93a7c6";
	else {
		const bg = g.createLinearGradient(-16, 0, 16, 0);
		bg.addColorStop(0, "#b7cae3");
		bg.addColorStop(1, "#6b80a4");
		g.fillStyle = bg;
	}
	g.fill();
	g.lineWidth = 2.5;
	g.strokeStyle = OL$1;
	g.stroke();
	const pulse = .6 + .4 * Math.sin(t * 4);
	g.beginPath();
	g.arc(0, -42 + br, 8 * pulse + 2, 0, TAU);
	g.fillStyle = "rgba(255,176,46,.3)";
	g.fill();
	g.beginPath();
	g.arc(0, -42 + br, 5, 0, TAU);
	g.fillStyle = "#ffb02e";
	g.fill();
	g.lineWidth = 1.6;
	g.stroke();
	g.fillStyle = "#4a5b7a";
	for (const [bx, by] of [
		[-11, -54],
		[11, -54],
		[-11, -27],
		[11, -27]
	]) {
		g.beginPath();
		g.arc(bx, by + br, 1.6, 0, TAU);
		g.fill();
	}
	const hy = -85 + br;
	g.strokeStyle = OL$1;
	g.lineWidth = 2.2;
	g.beginPath();
	g.moveTo(1, hy - 18);
	g.lineTo(1, hy - 31);
	g.stroke();
	const on = Math.sin(t * 5) > 0;
	g.beginPath();
	g.arc(1, hy - 33, 4.8, 0, TAU);
	g.fillStyle = on ? "#ff6b6b" : "#b33a3a";
	g.fill();
	g.stroke();
	if (on) {
		g.beginPath();
		g.arc(1, hy - 33, 9, 0, TAU);
		g.fillStyle = "rgba(255,107,107,.25)";
		g.fill();
	}
	for (const ex of [-20, 22]) {
		g.beginPath();
		g.arc(ex, hy, 5, 0, TAU);
		g.fillStyle = "#ff9f43";
		g.fill();
		g.lineWidth = 2;
		g.strokeStyle = OL$1;
		g.stroke();
	}
	rr(g, -20, hy - 18, 42, 36, 13);
	if (simple) g.fillStyle = "#a5b6d0";
	else {
		const hg = g.createLinearGradient(-20, 0, 22, 0);
		hg.addColorStop(0, "#cbdaee");
		hg.addColorStop(1, "#7d92b5");
		g.fillStyle = hg;
	}
	g.fill();
	g.lineWidth = 2.5;
	g.strokeStyle = OL$1;
	g.stroke();
	g.fillStyle = "rgba(255,255,255,.45)";
	rr(g, -15, hy - 15, 14, 4, 2);
	g.fill();
	rr(g, -11, hy - 10, 30, 22, 8);
	g.fillStyle = "#16213a";
	g.fill();
	g.fillStyle = "#6ff3ff";
	g.strokeStyle = "#6ff3ff";
	if (a.koT >= 0 || a.dizzy > .5) {
		g.lineWidth = 1.8;
		for (const ex of [-1, 11]) {
			g.beginPath();
			for (let k = 0; k < 14; k++) {
				const an = k * .9 + t * 8, rad = k * .28;
				g.lineTo(ex + 3 + Math.cos(an) * rad, hy + Math.sin(an) * rad);
			}
			g.stroke();
		}
	} else {
		const bl = a.blinkFor > 0 ? .15 : 1;
		const eh = a.cheer > 0 ? .45 : 1;
		rr(g, 0, hy - 5 * bl * eh, 5, 10 * bl * eh, 2.5);
		g.fill();
		rr(g, 11, hy - 5 * bl * eh, 5, 10 * bl * eh, 2.5);
		g.fill();
		g.lineWidth = 1.6;
		g.beginPath();
		g.arc(8, hy + 4, a.cheer > 0 ? 5 : 3.5, .15 * Math.PI, .85 * Math.PI);
		g.stroke();
	}
	armsBow(g, a, t, br, STYLE.bot);
}
/**
* Draws an archer with their feet at (0, 0) of the current transform, `K` field px per unit.
* `t` is the time in seconds (breathing, blinking lights).
*/
function drawFigure(g, a, t, K, simple, phase) {
	g.save();
	g.fillStyle = "rgba(20,10,0,.24)";
	g.beginPath();
	g.ellipse(0, 1 * K, 26 * K, 6 * K, 0, 0, TAU);
	g.fill();
	let rot = 0;
	if (a.hitT > 0) rot += Math.sin(a.hitT * 26) * .16 * a.hitT;
	if (a.koT >= 0) rot += Math.sin(a.koT * 14) * .22;
	g.rotate(rot * a.dir);
	const sq = a.squash * .2;
	g.scale(K * a.dir * (1 + sq), K * (1 - sq));
	const br = Math.sin(t * 2.4 + phase) * 1.2;
	g.lineJoin = "round";
	g.lineCap = "round";
	if (a.kind === "bot") botBody(g, a, t, br, simple);
	else heroBody(g, a, t, br, simple);
	g.restore();
	if (a.dizzy > 0 || a.koT >= 0) {
		const cy = -128 * K, al = a.koT >= 0 ? 1 : Math.min(1, a.dizzy);
		for (let i = 0; i < 3; i++) {
			const an = t * 5 + i * TAU / 3;
			drawStar(g, Math.cos(an) * 22 * K, cy + Math.sin(an) * 6 * K, 6.5 * K, t * 3, al);
		}
	}
}
//#endregion
//#region src/games/archery/ItemIcon.tsx
/**
* A little picture of an Armory item, drawn in code with the game's own art (the same arrows that fly in fights):
* arrows on a diagonal, shields, bows, an apple and an umbrella. Decorative: the item's name is always next to it.
*/
var BOW_COLOURS = {
	starter: ["#a8612a", "#e9a866"],
	long: ["#6b3a1c", "#c08a52"],
	recurve: ["#8a1f2b", "#ff8a7a"],
	hunter: ["#3d6b2f", "#a8d860"],
	golden: ["#d9a520", "#fff4b0"]
};
function drawItem(g, kind, id) {
	g.lineJoin = "round";
	g.lineCap = "round";
	if (kind === "gear" && isArrowId(id)) {
		const look = arrowLook(id, 0);
		const len = arrowLength(look);
		const k = 44 / (len + 12);
		g.save();
		g.translate(32, 32);
		g.rotate(-Math.PI / 4);
		g.scale(k, k);
		arrowShape(g, -len / 2, look);
		g.restore();
		return;
	}
	if (id === "apple") {
		g.beginPath();
		g.arc(26, 36, 13, 0, TAU);
		g.arc(38, 36, 13, 0, TAU);
		g.fillStyle = "#e8453c";
		g.fill();
		g.lineWidth = 2;
		g.strokeStyle = OL$1;
		g.stroke();
		g.fillStyle = "rgba(255,255,255,.55)";
		g.beginPath();
		g.ellipse(25, 31, 4, 6, -.5, 0, TAU);
		g.fill();
		g.beginPath();
		g.moveTo(32, 25);
		g.quadraticCurveTo(33, 16, 37, 13);
		g.strokeStyle = "#6b3a1c";
		g.lineWidth = 3;
		g.stroke();
		g.beginPath();
		g.ellipse(41, 17, 7, 3.5, -.4, 0, TAU);
		g.fillStyle = "#5fd35a";
		g.fill();
		g.lineWidth = 1.5;
		g.strokeStyle = OL$1;
		g.stroke();
		return;
	}
	if (id === "umbrella") {
		g.beginPath();
		g.moveTo(32, 30);
		g.lineTo(32, 52);
		g.quadraticCurveTo(32, 57, 27, 55);
		g.strokeStyle = OL$1;
		g.lineWidth = 3;
		g.stroke();
		g.beginPath();
		g.moveTo(8, 32);
		g.quadraticCurveTo(32, 2, 56, 32);
		g.quadraticCurveTo(48, 27, 44, 32);
		g.quadraticCurveTo(38, 27, 32, 32);
		g.quadraticCurveTo(26, 27, 20, 32);
		g.quadraticCurveTo(14, 27, 8, 32);
		g.fillStyle = "#ff4fa3";
		g.fill();
		g.lineWidth = 2;
		g.stroke();
		return;
	}
	if (kind === "shield") {
		if (id === "bubble") {
			const rg = g.createRadialGradient(26, 24, 3, 32, 32, 24);
			rg.addColorStop(0, "rgba(255,255,255,.9)");
			rg.addColorStop(.6, "rgba(160,230,255,.35)");
			rg.addColorStop(1, "rgba(90,190,240,.75)");
			g.beginPath();
			g.arc(32, 32, 23, 0, TAU);
			g.fillStyle = rg;
			g.fill();
			g.lineWidth = 2;
			g.strokeStyle = "#2aa7d6";
			g.stroke();
			return;
		}
		if (id === "charm") {
			g.strokeStyle = "#2aa7d6";
			g.lineWidth = 4;
			for (const [y, w] of [
				[22, 34],
				[32, 40],
				[42, 28]
			]) {
				g.beginPath();
				g.moveTo(32 - w / 2, y);
				g.quadraticCurveTo(32, y - 8, 32 + w / 2, y);
				g.quadraticCurveTo(32 + w / 2 + 6, y + 5, 32 + w / 2 - 3, y + 7);
				g.stroke();
			}
			return;
		}
		g.beginPath();
		g.arc(32, 32, 22, 0, TAU);
		g.fillStyle = "#a8612a";
		g.fill();
		g.lineWidth = 2.5;
		g.strokeStyle = OL$1;
		g.stroke();
		g.beginPath();
		g.arc(32, 32, 15, 0, TAU);
		g.strokeStyle = "#e9a866";
		g.lineWidth = 2;
		g.stroke();
		g.beginPath();
		g.arc(32, 32, 5, 0, TAU);
		g.fillStyle = "#cfd8e6";
		g.fill();
		g.lineWidth = 1.5;
		g.strokeStyle = OL$1;
		g.stroke();
		return;
	}
	const [c1, c2] = BOW_COLOURS[id] ?? BOW_COLOURS.starter;
	const curve = id === "recurve" ? 18 : id === "long" ? 14 : 20;
	g.beginPath();
	g.moveTo(24, 6);
	g.lineTo(24, 58);
	g.strokeStyle = "#fbf4e4";
	g.lineWidth = 1.5;
	g.stroke();
	g.beginPath();
	g.moveTo(24, 6);
	if (id === "recurve") g.bezierCurveTo(50, 10, 34, 54, 24, 58);
	else g.quadraticCurveTo(24 + curve * 2, 32, 24, 58);
	g.strokeStyle = OL$1;
	g.lineWidth = 7;
	g.stroke();
	g.strokeStyle = c1;
	g.lineWidth = 4.5;
	g.stroke();
	g.strokeStyle = c2;
	g.lineWidth = 1.5;
	g.stroke();
	if (id === "golden") {
		g.fillStyle = "#fffbe0";
		for (const [x, y] of [
			[40, 20],
			[45, 34],
			[38, 47]
		]) {
			g.beginPath();
			g.arc(x, y, 2, 0, TAU);
			g.fill();
		}
	}
}
function ItemIcon({ kind, id, size = 52 }) {
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const c = ref.current;
		if (!c) return;
		let g = null;
		try {
			g = c.getContext("2d");
		} catch {
			g = null;
		}
		if (!g) return;
		const ratio = Math.min(2, typeof window !== "undefined" && window.devicePixelRatio || 1);
		c.width = Math.round(size * ratio);
		c.height = Math.round(size * ratio);
		g.setTransform(size / 64 * ratio, 0, 0, size / 64 * ratio, 0, 0);
		g.clearRect(0, 0, 64, 64);
		drawItem(g, kind, id);
	}, [
		kind,
		id,
		size
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref,
		className: "ar-icon",
		width: size,
		height: size,
		style: {
			width: size,
			height: size
		},
		"aria-hidden": "true"
	});
}
//#endregion
//#region src/games/archery/ArmoryScreen.tsx
/**
* The Armory (docs/ARCHERY-PLAN.md, section 4): wooden shelves of arrows (by Armory level), helpers, shields and
* More Bows. Everything is bought and sold through the server, at the shop's own prices. Items above your Armory
* level show what level opens them. "More Bows" on the home screen opens straight at the bows.
*/
var SHELVES = [
	{
		id: "arrows",
		name: "Arrows",
		note: "Each one changes how a shot plays. Used up when you shoot them."
	},
	{
		id: "helpers",
		name: "Helpers",
		note: "Used up when they help."
	},
	{
		id: "shields",
		name: "Shields",
		note: "Keep them for good. Each lasts a whole fight, then breaks."
	},
	{
		id: "bows",
		name: "More Bows",
		note: "Keep them for good. A bow never helps you aim."
	}
];
function shelfOf(item) {
	if (item.kind === "shield") return "shields";
	if (item.kind === "bow") return "bows";
	return item.id === "apple" || item.id === "umbrella" ? "helpers" : "arrows";
}
var PROBLEM_WORDS = {
	coins: "You haven't got enough coins for that yet. A speed round earns more!",
	level: "Spend more in the Armory to open that one.",
	full: `You can carry 5 of each.`,
	owned: "You already have that.",
	none: "You haven't got one to sell."
};
function ArmoryScreen({ api, state, discount = false, onState, onExit, onEarn, startShelf = "arrows" }) {
	const [shelf, setShelf] = (0, import_react.useState)(startShelf);
	const [note, setNote] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(null);
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	const level = armoryLevel(state.spent);
	const next = toNextLevel(state.spent);
	const pct = next === null ? 100 : Math.round(100 * state.spent / (state.spent + next));
	const items = shopItems().filter((i) => shelfOf(i) === shelf).map((i) => onDiscount(i, discount));
	const fullPrice = new Map(shopItems().map((i) => [`${i.kind}:${i.id}`, i.price]));
	const have = (i) => i.kind === "gear" ? state.gear[i.id] ?? 0 : i.kind === "shield" ? state.shields.includes(i.id) ? 1 : 0 : state.bows.includes(i.id) ? 1 : 0;
	async function trade(action, i) {
		setBusy(`${action}:${i.kind}:${i.id}`);
		setNote("");
		const r = await api.shop(action, i.kind, i.id);
		setBusy(null);
		if (!r.ok) {
			setNote(r.message);
			return;
		}
		onState(r.value.state);
		if (r.value.result === "ok") setNote(action === "buy" ? `Bought ${i.qty > 1 ? `${i.qty} ` : ""}${i.name}${i.qty > 1 ? "s" : ""}!` : `Sold one ${i.name} for ${sellPrice(i)} coins.`);
		else setNote(PROBLEM_WORDS[r.value.result] ?? "That couldn't be done.");
	}
	const groups = shelf === "arrows" ? Array.from({ length: TOP_LEVEL }, (_, k) => ({
		level: k + 1,
		items: items.filter((i) => i.level === k + 1)
	})).filter((g) => g.items.length) : [{
		level: 0,
		items
	}];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ar-armory",
		"aria-labelledby": "ar-armory-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ar-armory__head",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "ar-armory-title",
						ref: heading,
						tabIndex: -1,
						className: "ar-plaque",
						children: "Armory"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ar-armory__level",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["Armory level ", level] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ar-levelbar",
								role: "meter",
								"aria-label": "Armory level progress",
								"aria-valuemin": 0,
								"aria-valuemax": 100,
								"aria-valuenow": pct,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${pct}%` } })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: next === null ? "Top level: everything is open!" : `Spend ${next} more coins to reach level ${level + 1}.` })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoinCount, {
						coins: state.coins,
						onEarn
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light ar-btn",
						"data-key": "esc",
						onClick: onExit,
						children: "Back"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ar-tabs",
				role: "tablist",
				"aria-label": "Shelves",
				children: SHELVES.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					role: "tab",
					"data-key": String(i + 1),
					"aria-selected": shelf === s.id,
					className: "button button--light ar-btn ar-tab",
					onClick: () => setShelf(s.id),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: String(i + 1) }), s.name]
				}, s.id))
			}),
			discount && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ar-armory__discount",
				children: "Discount day! Every arrow is half price today."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ar-armory__shelfnote",
				children: SHELVES.find((s) => s.id === shelf).note
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ar-armory__note",
				role: "status",
				"aria-live": "polite",
				children: note
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ar-shelves",
				role: "tabpanel",
				"aria-label": SHELVES.find((s) => s.id === shelf).name,
				children: groups.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ar-shelf",
					children: [g.level > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "ar-shelf__tier",
						children: [
							"Level ",
							g.level,
							g.level > level ? " (locked)" : ""
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "ar-items",
						children: g.items.map((i) => {
							const owned = have(i);
							const problem = buyProblem(state, i);
							const locked = problem === "level";
							const kept = i.kind !== "gear";
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "ar-item",
								"data-locked": locked || void 0,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemIcon, {
										kind: i.kind,
										id: i.id
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "ar-item__text",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", { children: i.name }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: i.does }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "ar-item__have",
												children: kept ? owned ? "Yours" : "" : `You have ${owned}`
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "ar-item__buy",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "ar-price",
												children: [
													fullPrice.get(`${i.kind}:${i.id}`) !== i.price && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("s", {
														className: "ar-price__was",
														children: fullPrice.get(`${i.kind}:${i.id}`)
													}),
													i.price,
													" coins",
													i.qty > 1 ? ` for ${i.qty}` : ""
												]
											}),
											locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "ar-item__lock",
												children: ["Opens at level ", i.level]
											}) : kept && owned ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												className: "button button--light ar-btn ar-small",
												disabled: !!busy,
												onClick: () => void trade("sell", i),
												"aria-label": `Sell ${i.name} for ${sellPrice(i)} coins`,
												children: [
													"Sell (",
													sellPrice(i),
													")"
												]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "button button--play ar-btn ar-small",
												disabled: !!busy || problem === "full",
												"aria-label": `Buy ${i.name} for ${i.price} coins`,
												onClick: () => void trade("buy", i),
												children: busy === `buy:${i.kind}:${i.id}` ? "…" : problem === "full" ? "Full" : "Buy"
											}),
											!kept && owned > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												className: "button button--light ar-btn ar-small",
												disabled: !!busy,
												"aria-label": `Sell one ${i.name} for ${sellPrice(i)} coins`,
												onClick: () => void trade("sell", i),
												children: [
													"Sell 1 (",
													sellPrice(i),
													")"
												]
											})
										]
									})
								]
							}, `${i.kind}:${i.id}`);
						})
					})]
				}, g.level))
			})
		]
	});
}
//#endregion
//#region shared/archery/bot.ts
/**
* Archery Challenge's bots (docs/ARCHERY-PLAN.md, section 6). Pure functions: a bot gets the fight so
* far (seed, setup, shots) and picks the next shot for whoever's turn it is. It only uses the fight's
* own seeded random numbers, so the same fight always gets the same bot shot (and a replay agrees).
*
* - Easy: an angle that looks like it gets over the hill (50–65°, with its own lean for the round),
*   a guessed power first, then walks its power towards the target (too far → less, too short →
*   more), with big wobble (±8 power, ±5°) that settles a little as the round goes on. It ignores the
*   wind (short at full power → it aims flatter).
* - Medium: works out the power for a 45–60° shot with no wind, picking (by sums, not by flying) the
*   flattest angle whose arc clears the land between the archers (up to 80° if nothing in 45–60
*   clears). It keeps that angle for the round while it still clears, and corrects its power from
*   where its own last arrow landed (70% of the miss). ±4 power wobble, settling to ±2.
* - Hard: the same, but its sums allow for the wind; then it flies the shot on a copy of the round,
*   up to 3 times, correcting the power (a step, then a secant step; a steeper angle if the hill
*   keeps stopping it). ±3 power wobble. It shoots a Steel Arrow when its flights say it will land close.
* - Every bot misses on purpose some of the time (BOT_TUNING.missChance), so a 9-year-old can win.
*
* Stage 3: each level has a small fixed kit of special arrows (BOT_KITS) and a shield (BOT_SHIELDS), and only
* ever picks arrows in `botArrows()` (never the pupil's Glass Arrow). When a bot decides to shoot a special
* arrow, it picks its strongest one left (BOT_SPECIALS: arrows that fly like a Plain Arrow, so its aim holds).
* Directions come from the aim table (AIM_X/AIM_Y), never Math.sin/cos.
*/
var BOT_LEVELS = [
	"easy",
	"medium",
	"hard"
];
/** Each level's fixed small kit (special arrows for the whole fight; Plain is unlimited). Tuned with scripts/archery-sim.mjs. */
var BOT_KITS = {
	easy: { steel: 1 },
	medium: {
		steel: 2,
		rain: 1
	},
	hard: {
		steel: 3,
		firework: 1
	}
};
/** Each level's shield (full every round). */
var BOT_SHIELDS = {
	easy: null,
	medium: null,
	hard: null
};
/** Each level's name (James, 21 Oct 2026: a name per level). */
var BOT_NAMES = {
	easy: "Pip",
	medium: "Robin",
	hard: "Hawk"
};
/** The special arrows a bot will shoot, strongest first. They all fly like a Plain Arrow, so the bot's aim still holds. */
var BOT_SPECIALS = [
	"giant",
	"firework",
	"rain",
	"steel"
];
/** A bot's whole setup for a fight: its kit and its shield. */
function botSetup(level) {
	return {
		quiver: { ...BOT_KITS[level] },
		shield: BOT_SHIELDS[level]
	};
}
var BOT_TUNING = {
	easy: {
		powerWobble: 8,
		angleWobble: 5,
		missChance: .15,
		missMin: 8,
		missMax: 16,
		settle: .2,
		floor: .25
	},
	medium: {
		powerWobble: 4,
		angleWobble: 0,
		missChance: .2,
		missMin: 8,
		missMax: 16,
		settle: .15,
		floor: .5
	},
	hard: {
		powerWobble: 3,
		angleWobble: 0,
		missChance: .25,
		missMin: 8,
		missMax: 16,
		settle: 0,
		floor: 1
	}
};
/** Easy's angle: the flattest from 50° that looks like it clears the hill (preferring up to 65°), leaning up to ±EASY_LEAN° for the round. */
var EASY_ANGLE_FROM = 50;
var EASY_ANGLE_PREFER = 65;
var EASY_LEAN = 4;
/** A shot at this power or more counts as full power (see shortAtFullPower). */
var FULL_POWER = 97;
var LOWER_STEP = 5;
var LOWER_MOST = 30;
/** Easy's walk: power points changed per px of miss, and the smallest and biggest step. */
var EASY_PX_PER_POINT = 12;
var EASY_STEP_MIN = 2;
var EASY_STEP_MAX = 12;
/** Medium corrects this share of its last miss (if that arrow went at about the same angle and landed within reach). */
var MEDIUM_CORRECT = .7;
var MEDIUM_CORRECT_RANGE = 220;
var MEDIUM_CORRECT_MAX = 15;
/** The arc should clear the land between the archers by the first of these (px) it can, else the next. */
var CLEAR_MARGINS = [24, 6];
/** The steepest angle Medium and Hard aim with. */
var ANGLE_MOST = 80;
/** Medium's angles: the flattest that clears from MEDIUM_FROM°, preferring up to MEDIUM_PREFER°. Hard's likewise. */
var MEDIUM_FROM = 45;
var MEDIUM_PREFER = 60;
var HARD_FROM = 40;
var HARD_PREFER = 60;
/** Hard: biggest power change one correction makes. */
var HARD_STEP_MAX = 25;
/** Hard shoots a special arrow when its best flight hurts the target or lands this close (px). */
var HARD_STEEL_NEAR = 30;
/** Medium shoots a special arrow (this often) when its last arrow this round hurt the target. */
var MEDIUM_STEEL_CHANCE = .5;
/** Easy shoots a special arrow at random this often, while it has one. */
var EASY_STEEL_CHANCE = .15;
/** Replays the fight so far (startFight + takeShot). Throws if a shot is refused or the fight is over. */
function replayFight(seed, setup, shots) {
	const run = startFight(seed, setup);
	for (const s of shots) {
		const taken = takeShot(run, s);
		if (taken.problem) throw new Error(`bot: bad shot in the fight so far: ${taken.problem}`);
	}
	if (nextPlayer(run) === null) throw new Error("bot: the fight is over");
	return run;
}
/** Replays the fight so far, works out whose turn it is, and picks that player's shot. */
function chooseBotShot(turn) {
	return chooseBotShotWithInfo(turn).shot;
}
function chooseBotShotWithInfo(turn) {
	return chooseForRun(replayFight(turn.seed, turn.setup, turn.shots), turn.level);
}
function aimFor(round, player) {
	const me = round.archers[player];
	const them = round.archers[1 - player];
	const dir = them.x >= me.x ? 1 : -1;
	const [l, r] = dir > 0 ? [me, them] : [them, me];
	const from = archerCols(l.x)[1] + 1;
	const to = archerCols(r.x)[0] - 1;
	const between = [];
	for (let c = from; c <= to; c++) between.push({
		x: c * 3 + 3 / 2,
		top: surfaceRow(round.land, c) * 3
	});
	return {
		player,
		round,
		dir,
		dist: Math.abs(them.x - me.x),
		tx: them.x,
		ty: them.y - 12,
		between
	};
}
/** The angle a shooter uses for an "up and over" angle a (0–90) towards the target. */
var toward = (aim, a) => aim.dir > 0 ? a : 180 - a;
/** The 0–90 angle of a shot towards the target. */
var upAngle = (aim, angle) => aim.dir > 0 ? angle : 180 - angle;
/** Where the arrow leaves the bow for angle a (0–90, towards the target). */
function launchPoint(aim, a) {
	const me = aim.round.archers[aim.player];
	return {
		x: me.x + aim.dir * AIM_X[a] * 4,
		y: me.y - 15 - AIM_Y[a] * 4
	};
}
/**
* How high (px, up from the launch point) an arc is when it has gone `dx` px towards the target, or
* -Infinity if it never gets that far (a strong headwind). `ax` is the wind's push towards the target
* (px/s²; 0 for "no wind" sums). Worked out with sums, not by flying it.
*/
function arcHeight(a, power, ax, dx) {
	const v = power * 6;
	const vx = AIM_X[a] * v;
	const vy = AIM_Y[a] * v;
	let t;
	if (ax === 0) {
		if (vx <= 0) return -Infinity;
		t = dx / vx;
	} else {
		const disc = vx * vx + 2 * ax * dx;
		if (disc < 0) return -Infinity;
		t = (Math.sqrt(disc) - vx) / ax;
		if (!(t > 0)) return -Infinity;
	}
	return vy * t - 300 * t * t / 2;
}
/** The wind's push towards the target, px/s² (what Hard allows for; the others use 0). */
var windToward = (aim) => aim.round.wind * 6 * aim.dir;
/**
* The power (not rounded) that lands an angle-a shot on the target's middle, or Infinity if even full
* power can't. With `ax` = 0 it's the exact no-wind sum; with wind it's found by halving the range
* (the arc at the target gets higher as the power goes up).
*/
function powerFor(aim, a, ax = 0) {
	const p = launchPoint(aim, a);
	const d = (aim.tx - p.x) * aim.dir;
	const rise = p.y - aim.ty;
	if (d <= 0) return Infinity;
	if (ax === 0) {
		const c = AIM_X[a];
		const s = AIM_Y[a];
		if (c <= 0) return Infinity;
		const denom = 2 * c * (d * s - rise * c);
		if (denom <= 0) return Infinity;
		return Math.sqrt(300 * d * d / denom) / 6;
	}
	if (arcHeight(a, 100, ax, d) < rise) return Infinity;
	let lo = 0;
	let hi = 100;
	for (let i = 0; i < 24; i++) {
		const mid = (lo + hi) / 2;
		if (arcHeight(a, mid, ax, d) < rise) lo = mid;
		else hi = mid;
	}
	return hi;
}
/** How far (px) an arc clears the land between the archers at its lowest (negative: it hits). */
function clearance(aim, a, power, ax) {
	const p = launchPoint(aim, a);
	let worst = Infinity;
	for (const col of aim.between) {
		const dx = (col.x - p.x) * aim.dir;
		if (dx <= 0) continue;
		const margin = arcHeight(a, power, ax, dx) - (p.y - col.top);
		if (margin < worst) worst = margin;
	}
	return worst;
}
/**
* The angle (0–90, towards the target) and power for a shot: the flattest angle from `from`° up whose
* arc clears the land between the archers, preferring `from`–`prefer`°, then up to ANGLE_MOST; if none
* clears, the one that clears best (its arrow will blast the hill down).
*/
function pickAim(aim, ax, from, prefer) {
	let best = {
		a: from,
		power: 100
	};
	let bestClear = -Infinity;
	const tried = [];
	for (let a = from; a <= ANGLE_MOST; a++) {
		const power = powerFor(aim, a, ax);
		if (power > 100) continue;
		const clear = clearance(aim, a, power, ax);
		tried.push({
			a,
			power,
			clear
		});
		if (clear > bestClear) {
			bestClear = clear;
			best = {
				a,
				power
			};
		}
	}
	for (const margin of CLEAR_MARGINS) {
		for (const t of tried) if (t.a <= prefer && t.clear >= margin) return t;
		for (const t of tried) if (t.clear >= margin) return t;
	}
	return best;
}
/** How far past the target (along the shot, px) a hit landed: + too far, − too short. */
function missOf(aim, hit) {
	if (hit.kind === "archer" && hit.archer === 1 - aim.player) return 0;
	return (hit.x - aim.tx) * aim.dir;
}
/** This player's last shot in the round being played, or null. */
function lastOwnShot(run, player) {
	for (let i = run.records.length - 1; i >= 0; i--) {
		const r = run.records[i];
		if (r.round !== run.round.index) return null;
		if (r.player === player) return r;
	}
	return null;
}
/** Flies a shot on a copy of the round (the real round never changes). */
function trial(aim, shot) {
	const round = aim.round;
	const copy = {
		...round,
		land: copyLand(round.land),
		archers: [{ ...round.archers[0] }, { ...round.archers[1] }]
	};
	const rec = playShot(copy, aim.player, shot);
	return {
		shot,
		damage: rec.damage[1 - aim.player],
		selfDamage: rec.damage[aim.player],
		miss: missOf(aim, rec.hit),
		hit: rec.hit
	};
}
var clampP = (p) => p < 0 ? 0 : p > 100 ? 100 : Math.round(p);
var clampA = (a) => a < 0 ? 0 : a > 180 ? 180 : Math.round(a);
var limit = (n, most) => n > most ? most : n < -most ? -most : n;
/** Power change that moves the landing by `miss` px (range grows with power², so dRange/dPower ≈ 2·range/power). */
var powerStep = (aim, power, miss) => -miss * (power > 1 ? power : 1) / (2 * (aim.dist > 50 ? aim.dist : 50));
var override = null;
/** The strongest special arrow this player can shoot now (in their setup, their level's kit and the bots' list, with one left), or null. */
function bestSpecial(run, player, level) {
	const allowed = new Set(botArrows().map((a) => a.id));
	const kit = override?.kit ?? BOT_KITS[level];
	for (const id of override?.specials ?? BOT_SPECIALS) {
		if (!override?.specials && !allowed.has(id)) continue;
		const have = Math.min(run.setup.players[player].quiver[id] ?? 0, kit[id] ?? 0);
		if ((run.used[player][id] ?? 0) < have) return id;
	}
	return null;
}
/** How many shots this player has taken in the round being played. */
function ownShots(run, player) {
	let n = 0;
	for (let i = run.records.length - 1; i >= 0 && run.records[i].round === run.round.index; i--) if (run.records[i].player === player) n++;
	return n;
}
/** A whole-number wobble of up to ±`most`, settling as the bot gets its eye in this round (BotTuning.settle). */
function wobble(rng, run, player, level, most) {
	const t = BOT_TUNING[level];
	const k = 1 - t.settle * ownShots(run, player);
	const w = Math.round(most * (k > t.floor ? k : t.floor));
	return w > 0 ? rng.range(-w, w) : 0;
}
/**
* How many of this player's arrows this round fell short at (nearly) full power. Easy and Medium don't
* allow for the wind, so a headwind can leave them short at full power: each such arrow makes them aim
* LOWER_STEP° flatter (a flatter arrow goes further), down to LOWER_MOST°.
*/
function shortAtFullPower(run, aim) {
	let n = 0;
	for (let i = run.records.length - 1; i >= 0 && run.records[i].round === run.round.index; i--) {
		const r = run.records[i];
		if (r.player === aim.player && r.shot.power >= FULL_POWER && missOf(aim, r.hit) < -20) n++;
	}
	return n;
}
function planEasy(run, aim, rng) {
	const p = aim.player;
	const lean = makeRandom(mixSeed(run.seed, 8e3 + run.round.index * 2 + p)).range(-4, EASY_LEAN);
	const flatter = shortAtFullPower(run, aim) * LOWER_STEP;
	const angleBase = Math.max(LOWER_MOST, pickAim(aim, 0, EASY_ANGLE_FROM, EASY_ANGLE_PREFER).a + lean - flatter);
	const last = lastOwnShot(run, p);
	let power;
	if (!last) power = 30 + aim.dist / 22 + rng.range(-10, 10);
	else {
		const miss = missOf(aim, last.hit);
		const step = last.damage[1 - p] > 0 && Math.abs(miss) < 20 ? 0 : Math.min(EASY_STEP_MAX, Math.max(EASY_STEP_MIN, Math.round(Math.abs(miss) / EASY_PX_PER_POINT)));
		power = last.shot.power - Math.sign(miss) * step;
	}
	const t = BOT_TUNING.easy;
	const angle = toward(aim, angleBase + wobble(rng, run, p, "easy", t.angleWobble));
	power += wobble(rng, run, p, "easy", t.powerWobble);
	const special = bestSpecial(run, p, "easy");
	const arrow = special && rng.fraction() < EASY_STEEL_CHANCE ? special : "plain";
	return {
		angle,
		power,
		arrow,
		sims: 0
	};
}
function planMedium(run, aim, rng) {
	const p = aim.player;
	const last = lastOwnShot(run, p);
	let a = -1;
	let power = 0;
	if (last && last.hit.kind !== "timeout") {
		const la = upAngle(aim, last.shot.angle);
		const miss = missOf(aim, last.hit);
		const stuckShort = last.shot.power >= FULL_POWER && miss < -20;
		if (la >= LOWER_MOST && la <= ANGLE_MOST && Math.abs(miss) < MEDIUM_CORRECT_RANGE && !stuckShort) {
			const fresh = powerFor(aim, la, 0);
			if (fresh <= 100 && clearance(aim, la, fresh, 0) >= CLEAR_MARGINS[CLEAR_MARGINS.length - 1]) {
				a = la;
				power = last.shot.power + limit(powerStep(aim, last.shot.power, miss) * MEDIUM_CORRECT, MEDIUM_CORRECT_MAX);
			}
		}
	}
	if (a < 0) {
		const fresh = pickAim(aim, 0, MEDIUM_FROM, MEDIUM_PREFER);
		const flatter = shortAtFullPower(run, aim) * LOWER_STEP;
		a = Math.max(LOWER_MOST, fresh.a - flatter);
		const p1 = flatter ? powerFor(aim, a, 0) : fresh.power;
		power = p1 > 100 ? 100 : p1;
	}
	const t = BOT_TUNING.medium;
	power += wobble(rng, run, p, "medium", t.powerWobble);
	const lastHurt = !!last && last.damage[1 - p] > 0;
	const special = bestSpecial(run, p, "medium");
	const arrow = lastHurt && special && rng.fraction() < MEDIUM_STEEL_CHANCE ? special : "plain";
	return {
		angle: toward(aim, a + wobble(rng, run, p, "medium", t.angleWobble)),
		power,
		arrow,
		sims: 0
	};
}
/** Is a trial blocked by land well short of the target (so more power alone may not help)? */
var blocked = (t) => t.hit.kind === "land" && t.miss < -60;
function better(a, b) {
	const sa = a.damage - a.selfDamage;
	const sb = b.damage - b.selfDamage;
	if (sa !== sb) return sa > sb;
	return Math.abs(a.miss) < Math.abs(b.miss);
}
function planHard(run, aim, rng) {
	const p = aim.player;
	const ax = windToward(aim);
	const first = pickAim(aim, ax, HARD_FROM, HARD_PREFER);
	let a = first.a;
	const p0 = clampP(Math.min(first.power, 100));
	const trials = [];
	const fly = (angle, power) => {
		const t = trial(aim, {
			angle: toward(aim, angle),
			power: clampP(power),
			arrow: "plain"
		});
		trials.push(t);
		return t;
	};
	const t0 = fly(a, p0);
	let next = null;
	if (t0.damage <= 0) {
		let p1 = clampP(p0 + limit(powerStep(aim, p0, t0.miss), HARD_STEP_MAX));
		if (p1 === p0) p1 = clampP(p0 + (t0.miss > 0 ? -1 : 1));
		const t1 = fly(a, p1);
		if (t1.damage <= 0) {
			if (blocked(t0) && blocked(t1) && a < ANGLE_MOST) {
				a = a + 12 > ANGLE_MOST ? ANGLE_MOST : a + 12;
				const p2 = clampP(Math.min(powerFor(aim, a, ax), 100));
				const t2 = fly(a, p2);
				if (t2.damage <= 0) next = {
					angle: toward(aim, a),
					power: clampP(p2 + limit(powerStep(aim, p2, t2.miss), HARD_STEP_MAX)),
					arrow: "plain"
				};
			} else {
				const secant = (pa, ma, pz, mz, fallback) => mz !== ma ? pz - mz * (pz - pa) / (mz - ma) : fallback;
				const p2 = clampP(nearGuess(secant(p0, t0.miss, p1, t1.miss, p1 + powerStep(aim, p1, t1.miss)), p1));
				const t2 = fly(a, p2);
				if (t2.damage <= 0) {
					const [u, w] = Math.abs(t1.miss) < Math.abs(t0.miss) ? [t0, t1] : [t1, t0];
					next = {
						angle: toward(aim, a),
						power: clampP(nearGuess(secant(u.shot.power, u.miss, t2.shot.power, t2.miss, t2.shot.power + powerStep(aim, t2.shot.power, t2.miss)), w.shot.power)),
						arrow: "plain"
					};
				}
			}
		}
	}
	let best = trials[0];
	for (const t of trials) if (better(t, best)) best = t;
	const chosen = best.damage > 0 || !next || Math.abs(best.miss) < 12 ? best.shot : next;
	const t = BOT_TUNING.hard;
	const arrow = ((best.damage > 0 || Math.abs(best.miss) < HARD_STEEL_NEAR) && chosen === best.shot ? bestSpecial(run, p, "hard") : null) ?? "plain";
	const power = chosen.power + wobble(rng, run, p, "hard", t.powerWobble);
	return {
		angle: chosen.angle,
		power,
		arrow,
		sims: trials.length
	};
}
/** Keeps a secant guess sensible: a finite number within HARD_STEP_MAX of where it started. */
function nearGuess(guess, from) {
	if (!Number.isFinite(guess)) return from;
	return from + limit(guess - from, HARD_STEP_MAX);
}
/**
* Picks the next shot for whoever's turn it is in a fight being played (the run isn't changed).
* `chooseBotShot` replays the fight and calls this; the simulator calls it on its own run.
*/
function chooseForRun(run, level, simOverride = null) {
	const player = nextPlayer(run);
	if (player === null) throw new Error("bot: the fight is over");
	override = simOverride;
	try {
		return choose(run, level, player);
	} finally {
		override = null;
	}
}
function choose(run, level, player) {
	const rng = makeRandom(mixSeed(run.seed, 7e3 + run.records.length));
	const aim = aimFor(run.round, player);
	const plan = level === "easy" ? planEasy(run, aim, rng) : level === "medium" ? planMedium(run, aim, rng) : planHard(run, aim, rng);
	const t = BOT_TUNING[level];
	let power = plan.power;
	let arrow = override?.always ? bestSpecial(run, player, level) ?? plan.arrow : plan.arrow;
	const deliberateMiss = rng.fraction() < t.missChance;
	if (deliberateMiss) {
		power += (rng.int(2) === 0 ? -1 : 1) * rng.range(t.missMin, t.missMax);
		arrow = "plain";
	}
	return {
		shot: {
			angle: clampA(plan.angle),
			power: clampP(power),
			arrow
		},
		player,
		sims: plan.sims,
		deliberateMiss
	};
}
//#endregion
//#region src/games/archery/text.ts
/** Words the Archery Challenge screens show (docs/ARCHERY-PLAN.md, section 3). Numbers come from the config. */
var WORLD_NAMES = {
	forest: "Forest",
	desert: "Desert",
	snow: "Snow",
	city: "City"
};
/** Each world's twist, in one line (shown on its button and when a fight starts). */
var WORLD_HINTS = {
	forest: `Trees stop arrows until you blast them away. Gentle wind (up to ${WORLD_WIND_MAX.forest}).`,
	desert: `Sand slides after a blast. Strong wind (up to ${WORLD_WIND_MAX.desert}).`,
	snow: "Slippery! Land on a slope and you slide. Ice blocks bounce arrows once.",
	city: "Buildings are tough: blasts only chip them, so you can hide behind them."
};
/** Short arrow names for small screens and the HUD. */
var ARROW_SHORT = {
	plain: "Plain",
	steel: "Steel",
	log: "Log",
	mole: "Mole",
	mud: "Mud",
	rain: "Rain",
	skip: "Skip",
	goo: "Goo",
	shaker: "Shaker",
	owl: "Owl",
	firework: "Firework",
	sneaky: "Sneaky",
	bolt: "Bolt",
	giant: "Giant",
	glass: "Glass"
};
var LEVEL_NAMES = {
	easy: "Easy",
	medium: "Medium",
	hard: "Hard"
};
/** The wind in words, for screen readers: "Wind 6 to the right", "No wind". */
function windWords(wind) {
	if (wind === 0) return "No wind";
	return `Wind ${Math.abs(wind)} to the ${wind > 0 ? "right" : "left"}`;
}
//#endregion
//#region src/games/archery/Classmates.tsx
/**
* Finding someone to fight (docs/ARCHERY-PLAN.md, section 7, Stage 6), inside the game: the players at school who have
* Archery Challenge open right now (display names only; my class first, then other classes, docs/plans/play-anyone), a challenge sent with the world picked,
* the pop-up when someone challenges you, and the waits in between ("Waiting for Mia to say yes…").
*/
/** Seconds until an ISO time, by the server's clock (never below 0), ticking once a second. */
function useSecondsUntil(deadline, serverNow) {
	const left = () => Math.max(0, Math.ceil((Date.parse(deadline) - serverNow()) / 1e3));
	const [secs, setSecs] = (0, import_react.useState)(left);
	(0, import_react.useEffect)(() => {
		setSecs(left());
		const timer = setInterval(() => setSecs(left()), 1e3);
		return () => clearInterval(timer);
	}, [deadline]);
	return secs;
}
function ClassmatesScreen({ online, offline, world, sending, problem, onWorld, onChallenge, onRefresh, onBack }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ar-page",
		"aria-labelledby": "ar-mates-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ar-page__head",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "ar-mates-title",
					ref: heading,
					tabIndex: -1,
					children: "Challenge a friend"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light ar-btn",
					"data-key": "esc",
					onClick: onBack,
					children: "Back"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "One round, one turn each. Win the round to win the fight! You both bring whatever you've packed." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "1. Where?" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ar-choices",
				children: WORLD_IDS.map((w, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: `button button--light ar-btn ar-choice ar-choice--${w}`,
					"data-key": String(i + 1),
					"aria-pressed": world === w,
					onClick: () => onWorld(w),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: String(i + 1) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: WORLD_NAMES[w] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: WORLD_HINTS[w] })
					]
				}, w))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "2. Who?" }),
			problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ar-problem",
				role: "alert",
				children: problem
			}),
			online === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ar-help",
				role: "status",
				children: offline ? "The school server could not be reached. Check the Wi-Fi." : "Looking for players…"
			}) : online.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ar-help",
				role: "status",
				children: "Nobody else has Archery Challenge open right now. Ask a friend to open it, then look again."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SchoolPlayerList, {
				people: online,
				onStar: starPlayer,
				label: "Players in Archery Challenge now",
				listClassName: "ar-mates",
				itemClassName: "ar-mate",
				row: (c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "ar-mate__name",
					children: [c.name, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClassTag, { player: c })]
				}), c.snoozed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ar-mate__busy",
					children: "Not now"
				}) : c.busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ar-mate__busy",
					children: "In a fight"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--play ar-btn",
					disabled: sending,
					"aria-label": `Challenge ${c.name} in the ${WORLD_NAMES[world]}`,
					onClick: () => onChallenge(c),
					children: "Challenge"
				})] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ar-page__go",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light ar-btn",
					onClick: onRefresh,
					children: "Look again"
				})
			})
		]
	});
}
/** Someone has challenged you: a pop-up over whatever screen you're on, answered with a tap or the keyboard. */
function ChallengeAsk({ ask, serverNow, busy, problem, onAccept, onDecline, onSnooze, onGone }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), [ask.duel]);
	const secs = useSecondsUntil(ask.deadline, serverNow);
	(0, import_react.useEffect)(() => {
		if (secs <= 0) onGone?.();
	}, [secs <= 0]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "ar-ask",
		role: "alertdialog",
		"aria-modal": "true",
		"aria-labelledby": "ar-ask-title",
		"aria-describedby": "ar-ask-words",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ar-ask__card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					id: "ar-ask-title",
					ref: heading,
					tabIndex: -1,
					children: [ask.from, " challenges you!"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					id: "ar-ask-words",
					children: [
						"A fight in the ",
						WORLD_NAMES[ask.world],
						": one round, one turn each. Answer within ",
						secs,
						" seconds."
					]
				}),
				problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "ar-problem",
					role: "alert",
					children: problem
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ar-row",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--play ar-btn",
							"data-key": "enter",
							disabled: busy,
							onClick: onAccept,
							children: "Accept"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--light ar-btn",
							disabled: busy,
							onClick: onDecline,
							children: "Say no"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "button button--light ar-btn",
							disabled: busy,
							onClick: onSnooze,
							children: [
								"Snooze ",
								ask.from,
								" for ",
								SNOOZE_MS / 6e4,
								" min"
							]
						})
					]
				})
			]
		})
	});
}
/** A wait between screens: for an answer, or for the other player to pack. */
function DuelWait({ title, words, deadline, serverNow, onCancel, cancelLabel, onTimeUp }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), [title]);
	const secs = useSecondsUntil(deadline, serverNow);
	(0, import_react.useEffect)(() => {
		if (secs > 0) return;
		const timer = setTimeout(() => onTimeUp?.(), 1500);
		return () => clearTimeout(timer);
	}, [secs <= 0]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ar-page ar-page--narrow",
		"aria-labelledby": "ar-wait-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "ar-wait-title",
				ref: heading,
				tabIndex: -1,
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: words }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "ar-help",
				role: "timer",
				"aria-label": `${secs} seconds left`,
				children: [secs, " seconds left"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ar-page__go",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light ar-btn",
					"data-key": "esc",
					onClick: onCancel,
					children: cancelLabel
				})
			})
		]
	});
}
/** A challenge that never became a fight (they said no, it ran out, or it was called off). */
function DuelNotStarted({ title, words, onBack }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), [title]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ar-page ar-page--narrow",
		"aria-labelledby": "ar-nostart-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "ar-nostart-title",
				ref: heading,
				tabIndex: -1,
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: words }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ar-page__go",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--play ar-btn",
					"data-key": "enter",
					onClick: onBack,
					children: "OK"
				})
			})
		]
	});
}
//#endregion
//#region src/games/archery/botThread.ts
/**
* Asks an Archery Challenge bot for its shot. In the browser it thinks in a Web Worker; if workers
* aren't available (or one breaks), it thinks on the page instead. Both give exactly the same shot,
* because the choice only depends on the fight so far (seed, setup, shots) and the level.
*/
function onThePage(turn) {
	return new Promise((resolve, reject) => setTimeout(() => {
		try {
			resolve(chooseBotShot(turn));
		} catch (e) {
			reject(e);
		}
	}, 0));
}
function startArcheryBot() {
	let worker = null;
	try {
		worker = new Worker(new URL(
			/* @vite-ignore */
			new URL("botWorker-B2Ach0xB.js", import.meta.url).href,
			"" + import.meta.url
		), { type: "module" });
	} catch {
		worker = null;
	}
	let nextId = 0;
	const waiting = /* @__PURE__ */ new Map();
	if (worker) {
		worker.onmessage = (event) => {
			waiting.get(event.data.id)?.(event.data.shot);
			waiting.delete(event.data.id);
		};
		worker.onerror = () => {
			worker?.terminate();
			worker = null;
			for (const answer of waiting.values()) answer(null);
			waiting.clear();
		};
	}
	return {
		async decide(turn) {
			if (!worker) return onThePage(turn);
			const id = nextId++;
			return await new Promise((resolve) => {
				waiting.set(id, resolve);
				worker.postMessage({
					id,
					turn
				});
			}) ?? onThePage(turn);
		},
		close() {
			worker?.terminate();
			worker = null;
		}
	};
}
//#endregion
//#region src/games/archery/prefs.ts
/**
* A pupil's Archery Challenge choices and best fight scores, kept on this device only for now
* (the server keeps the best scores from Stage 4). Storage can be blocked: everything still works,
* it just isn't remembered.
*/
var DEFAULT_PREFS = {
	simple: false,
	lessMotion: null
};
var PREFS_KEY = "archery-prefs-v1";
var BEST_KEY = "archery-best-v1";
function parsePrefs(raw) {
	const o = raw && typeof raw === "object" ? raw : {};
	return {
		simple: typeof o.simple === "boolean" ? o.simple : DEFAULT_PREFS.simple,
		lessMotion: typeof o.lessMotion === "boolean" ? o.lessMotion : null
	};
}
function loadPrefs() {
	try {
		return parsePrefs(JSON.parse(localStorage.getItem(PREFS_KEY) ?? "{}"));
	} catch {
		return DEFAULT_PREFS;
	}
}
function savePrefs(prefs) {
	try {
		localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
	} catch {}
}
/** Does the pupil want gentler movement (their own choice, or else the device's setting)? */
function wantsLessMotion(prefs) {
	if (prefs.lessMotion !== null) return prefs.lessMotion;
	return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function loadBests() {
	try {
		const o = JSON.parse(localStorage.getItem(BEST_KEY) ?? "{}");
		const out = {};
		for (const w of WORLD_IDS) if (typeof o[w] === "number" && Number.isFinite(o[w]) && o[w] >= 0) out[w] = Math.floor(o[w]);
		return out;
	} catch {
		return {};
	}
}
/** Keeps a fight's score if it's the best in that world. Returns whether it was a new best. */
function saveBest(world, score) {
	const bests = loadBests();
	if ((bests[world] ?? -1) >= score) return false;
	bests[world] = score;
	try {
		localStorage.setItem(BEST_KEY, JSON.stringify(bests));
	} catch {}
	return true;
}
var CHOICES_KEY = "archery-choices-v1";
function loadChoices() {
	try {
		const o = JSON.parse(localStorage.getItem(CHOICES_KEY) ?? "{}");
		const world = WORLD_IDS.find((w) => w === o.world) ?? "forest";
		const level = BOT_LEVELS.find((l) => l === o.level) ?? "easy";
		const p = o.pack;
		return {
			world,
			level,
			pack: p && typeof p === "object" && p.quiver && typeof p.quiver === "object" ? {
				quiver: { ...p.quiver },
				shield: p.shield ?? null,
				bow: p.bow ?? "starter"
			} : null
		};
	} catch {
		return {
			world: "forest",
			level: "easy",
			pack: null
		};
	}
}
function saveChoices(c) {
	try {
		localStorage.setItem(CHOICES_KEY, JSON.stringify(c));
	} catch {}
}
var CENTURY_BOW_KEY = "archery-century-bow-v1";
/** Did the pupil pick the Century Bow look (Century Club, looks only, this device)? */
function loadCenturyBow() {
	try {
		return localStorage.getItem(CENTURY_BOW_KEY) === "1";
	} catch {
		return false;
	}
}
function saveCenturyBow(on) {
	try {
		localStorage.setItem(CENTURY_BOW_KEY, on ? "1" : "0");
	} catch {}
}
/** Is the Century Bow look worn? Only once it is open; a pick that is not open falls back to the plain look. */
function wearsCenturyBow(days) {
	return loadCenturyBow() && hasUnlock("archery-bow", days ?? 0);
}
//#endregion
//#region src/games/archery/FightScreen.tsx
/**
* The fight screen against a bot (docs/ARCHERY-PLAN.md, sections 1 and 10): the canvas picture with the
* HUD around it, aiming by buttons, sliders, keys and touch, the bot's turns, rounds and the fight's end.
*
* The rules run in `shared/archery` one shot at a time (`startFight` / `takeShot`), exactly as a replay
* would, and the bot's shots go into the same shot list. The canvas drawing is in `renderer.ts`.
*
* James (21 Oct 2026): no aiming help of any kind. Angle and power are plain numbers that stay where the
* player left them between turns. Touch aiming changes only the numbers and the archer's pose.
*/
/** A starter bag when none is given: a few Steel Arrows (Plain never runs out), no shield, the Starter Bow. */
var STARTER_PACK = {
	quiver: { steel: 4 },
	shield: null,
	bow: "starter"
};
var clamp$1 = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
var wait$1 = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
/** A new fight's seed. Only the screen picks it (the server will in Stage 4); the rules never use Math.random. */
var freshSeed = () => Math.random() * 4294967296 >>> 0;
function FightScreen({ world, level, onExit, seed: fixedSeed, pack = STARTER_PACK, onFinished, onLeave, onPlayAgain, onRoundOver, best: serverBest }) {
	const [seed, setSeed] = (0, import_react.useState)(() => fixedSeed ?? freshSeed());
	const setup = (0, import_react.useMemo)(() => ({
		world,
		players: [{
			...pack,
			quiver: { ...pack.quiver }
		}, botSetup(level)]
	}), [
		world,
		level,
		pack
	]);
	const BOT_NAME = BOT_NAMES[level];
	const run = (0, import_react.useMemo)(() => startFight(seed, setup), [seed, setup]);
	const runRef = (0, import_react.useRef)(run);
	runRef.current = run;
	const shots = (0, import_react.useRef)([]);
	const [, setVersion] = (0, import_react.useState)(0);
	const bump = () => setVersion((v) => v + 1);
	const [prefs, setPrefs] = (0, import_react.useState)(() => loadPrefs());
	const lessMotion = wantsLessMotion(prefs);
	const { soundOn } = useSound();
	const soundRef = (0, import_react.useRef)(soundOn);
	soundRef.current = soundOn;
	const beep = (0, import_react.useCallback)((s) => {
		if (soundRef.current) playSound(s);
	}, []);
	const [phase, setPhase] = (0, import_react.useState)("loading");
	const phaseRef = (0, import_react.useRef)("loading");
	phaseRef.current = phase;
	const [aim, setAim] = (0, import_react.useState)({
		angle: 55,
		power: 60
	});
	const aimRef = (0, import_react.useRef)(aim);
	aimRef.current = aim;
	const [arrow, setArrow] = (0, import_react.useState)("plain");
	const [eatApple, setEatApple] = (0, import_react.useState)(false);
	const [pickerOpen, setPickerOpen] = (0, import_react.useState)(false);
	/** Who shot the arrow now flying (the rules move the turn on before the picture shows the shot). */
	const [shooter, setShooter] = (0, import_react.useState)(0);
	const [message, setMessage] = (0, import_react.useState)("");
	const [settingsOpen, setSettingsOpen] = (0, import_react.useState)(false);
	const [problem, setProblem] = (0, import_react.useState)("");
	const [newBest, setNewBest] = (0, import_react.useState)(false);
	const [best, setBest] = (0, import_react.useState)(() => serverBest ?? loadBests()[world] ?? 0);
	const [saveLine, setSaveLine] = (0, import_react.useState)("");
	const canvas = (0, import_react.useRef)(null);
	const stage = (0, import_react.useRef)(null);
	const top = (0, import_react.useRef)(null);
	const bottom = (0, import_react.useRef)(null);
	const viewRef = (0, import_react.useRef)(null);
	const botRef = (0, import_react.useRef)(null);
	const gone = (0, import_react.useRef)(false);
	const heading = (0, import_react.useRef)(null);
	const dialogHeading = (0, import_react.useRef)(null);
	const round = run.round;
	const me = round.archers[0];
	const them = round.archers[1];
	/** How many of an arrow or helper the player has left in this fight. */
	const left = (id) => Math.max(0, (setup.players[0].quiver[id] ?? 0) - (run.used[0][id] ?? 0));
	const packed = ARROWS.filter((a) => !a.unlimited && (setup.players[0].quiver[a.id] ?? 0) > 0);
	const specialsLeft = packed.reduce((n, a) => n + left(a.id), 0);
	const applesLeft = left("apple");
	const arrowLeft = arrow === "plain" ? Infinity : left(arrow);
	const nextWind = bowKind(setup.players[0].bow).id === "hunter" && run.winner === null ? roundSeeds(seed, round.index + 1, world).wind : null;
	const stabbed = (me.shardsBy ?? -1) >= 0 && !me.popped;
	const score = run.records.reduce((n, r) => n + (r.player === 0 ? r.damage[1] : 0), 0);
	const botLabel = `${BOT_NAME} (${LEVEL_NAMES[level]})`;
	const lastRound = run.rounds[run.rounds.length - 1];
	(0, import_react.useEffect)(() => {
		gone.current = false;
		botRef.current = startArcheryBot();
		return () => {
			gone.current = true;
			botRef.current?.close();
			botRef.current = null;
		};
	}, []);
	(0, import_react.useEffect)(() => {
		const el = canvas.current;
		if (!el) return;
		let view = null;
		let dead = false;
		__vitePreload(() => import("./renderer-gqC1reC3.js").then((m) => {
			if (dead) return;
			view = m.createFightView(el, {
				lessMotion,
				simple: prefs.simple,
				names: ["You", BOT_NAMES[level]],
				century: centuryRef.current
			});
			viewRef.current = view;
			if (new URLSearchParams(window.location.search).has("debug")) window.__archeryStats = () => view?.stats();
			resize();
			view.setRound(run.round);
			landed().then(startTurn);
		}), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17]), import.meta.url).catch(() => {
			if (!dead) setProblem("Your device could not draw the battlefield. Try another browser, or ask your teacher.");
		});
		return () => {
			dead = true;
			view?.dispose();
			viewRef.current = null;
		};
	}, [run]);
	(0, import_react.useEffect)(() => {
		viewRef.current?.setOptions({
			lessMotion,
			simple: prefs.simple
		});
	}, [lessMotion, prefs.simple]);
	const century = wearsCenturyBow(useCenturyDays());
	const centuryRef = (0, import_react.useRef)(century);
	centuryRef.current = century;
	(0, import_react.useEffect)(() => {
		viewRef.current?.setOptions({ century });
	}, [century]);
	/** Tells the picture how big it is and which parts the HUD covers. */
	const resize = (0, import_react.useCallback)(() => {
		const el = stage.current;
		const view = viewRef.current;
		if (!el || !view) return;
		const r = el.getBoundingClientRect();
		const t = top.current?.getBoundingClientRect();
		const b = bottom.current?.getBoundingClientRect();
		const insets = {
			top: t ? Math.max(0, t.bottom - r.top) : 0,
			bottom: b ? Math.max(0, r.bottom - b.top) : 0,
			left: 0,
			right: 0
		};
		view.resize(r.width, r.height, insets);
	}, []);
	(0, import_react.useEffect)(() => {
		const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => resize());
		for (const el of [
			stage.current,
			top.current,
			bottom.current
		]) if (el) observer?.observe(el);
		window.addEventListener("resize", resize);
		return () => {
			observer?.disconnect();
			window.removeEventListener("resize", resize);
		};
	}, [resize]);
	(0, import_react.useEffect)(() => {
		heading.current?.focus({ preventScroll: true });
	}, []);
	(0, import_react.useEffect)(() => {
		if (phase === "round-over" || phase === "fight-over" || settingsOpen || pickerOpen || problem) dialogHeading.current?.focus();
	}, [
		phase,
		settingsOpen,
		pickerOpen,
		problem
	]);
	(0, import_react.useEffect)(() => {
		if (phase === "aim") viewRef.current?.setAim(0, aim.angle, .15);
	}, [aim.angle, phase]);
	/** Whoever's turn it is now: the player aims, or the bot thinks. */
	function startTurn() {
		if (gone.current || run.winner !== null) return;
		const turn = run.round.turn;
		viewRef.current?.setTurn(turn);
		bump();
		if (turn === 0) {
			setPhase("aim");
			viewRef.current?.setAim(0, aimRef.current.angle, .15);
			if ((run.round.archers[0].shardsBy ?? -1) >= 0) setMessage(`Glass shards! Hit ${BOT_NAME} this turn, or you pop.`);
		} else {
			setPhase("bot");
			botTurn();
		}
	}
	async function botTurn() {
		const bot = botRef.current;
		if (!bot) return;
		setMessage(`${BOT_NAME} is thinking…`);
		const thisRun = run;
		const [shot] = await Promise.all([bot.decide({
			seed,
			setup,
			shots: shots.current.slice(),
			level
		}), wait$1(lessMotion ? 300 : 700)]);
		if (gone.current || runRef.current !== thisRun || run.winner !== null) return;
		await viewRef.current?.aimTo(1, shot.angle, shot.power / 100, lessMotion ? 0 : 650);
		if (gone.current || runRef.current !== thisRun) return;
		await fire(shot);
	}
	/** Plays one shot (the player's or the bot's) and moves the fight on. */
	async function fire(shot) {
		const view = viewRef.current;
		const player = run.round.turn;
		const landBefore = copyLand(run.round.land);
		const archersBefore = [{ ...run.round.archers[0] }, { ...run.round.archers[1] }];
		const taken = takeShot(run, shot, true);
		if (taken.problem || !taken.record) {
			setMessage(`That shot can't be played: ${taken.problem}.`);
			if (player === 0) setPhase("aim");
			return;
		}
		shots.current.push(shot);
		setShooter(player);
		setPhase("flying");
		setMessage("");
		beep("flick");
		const rec = taken.record;
		const ended = taken.ended ?? run.round;
		const landAfter = copyLand(ended.land);
		await view?.playShot({
			player,
			record: rec,
			landBefore,
			landAfter,
			archersBefore,
			gooAfter: ended.goo
		});
		if (gone.current) return;
		if (rec.damage[0] + rec.damage[1] > 0) beep("boom");
		setMessage(describeShot(player, rec));
		if (taken.ended) {
			const w = taken.ended.winner;
			if (w === 0 || w === 1) view?.celebrate(w);
			beep(w === 0 ? "win" : "end");
			if (run.winner !== null) {
				const finalScore = run.records.reduce((n, r) => n + (r.player === 0 ? r.damage[1] : 0), 0);
				setPhase("fight-over");
				if (onFinished) {
					setSaveLine("Saving your fight…");
					const thisRun = run;
					onFinished(shots.current.slice()).then((saved) => {
						if (gone.current || runRef.current !== thisRun) return;
						setNewBest(!!saved.best);
						if (saved.bestScore !== void 0) setBest(saved.bestScore);
						setSaveLine(saved.line ?? "");
					});
				} else {
					const isBest = saveBest(world, finalScore);
					setNewBest(isBest);
					setBest(loadBests()[world] ?? finalScore);
				}
			} else {
				setPhase("round-over");
				onRoundOver?.(run.rounds.length);
			}
			bump();
			return;
		}
		startTurn();
	}
	function describeShot(player, rec) {
		const { damage, after } = rec;
		const name = (i) => i === 0 ? "You" : BOT_NAME;
		const obj = (i) => i === 0 ? "you" : BOT_NAME;
		const who = name(player);
		const other = player === 0 ? 1 : 0;
		const parts = [];
		if (rec.apple > 0) parts.push(`${who} ate an Apple (+${rec.apple}).`);
		const hitThem = damage[other] - rec.goo[other];
		if (hitThem > 0) parts.push(`${who} hit ${obj(other)} for ${hitThem}.`);
		else parts.push(rec.hit.kind === "gone" ? `${who} shot off the edge.` : `${who} missed.`);
		const hurtSelf = damage[player] - rec.goo[player] - rec.sting;
		if (hurtSelf > 0) parts.push(`${who} got hurt too (${hurtSelf}).`);
		for (const i of [0, 1]) if (rec.goo[i] > 0) parts.push(`The goo stung ${obj(i)} (${rec.goo[i]}).`);
		for (const i of [0, 1]) if (rec.umbrella[i]) parts.push(`${i === 0 ? "Your" : `${BOT_NAME}'s`} Umbrella opened.`);
		if (rec.glass === "broke") parts.push(`${who} hit back and broke the glass shards${rec.sting ? ` (they stung for ${rec.sting})` : ""}.`);
		if (rec.glass === "popped") parts.push(`${who} didn't hit back, so the glass shards popped ${player === 0 ? "you" : BOT_NAME}!`);
		if ((after[other].shardsBy ?? -1) === player && rec.shot.arrow === "glass") parts.push(`Glass shards stuck in ${obj(other)}! ${other === 0 ? "Hit back next turn, or you pop." : `${BOT_NAME} must hit back next turn, or pop.`}`);
		if (after[other].popped && rec.glass !== "popped") parts.push(`${name(other)} popped!`);
		return parts.join(" ");
	}
	function shoot() {
		if (phaseRef.current !== "aim" || !viewRef.current) return;
		const a = aimRef.current;
		const use = arrow !== "plain" && left(arrow) <= 0 ? "plain" : arrow;
		const apple = eatApple && applesLeft > 0 && me.health < 100;
		if (use !== "plain" && left(use) <= 1) setArrow("plain");
		else if (use !== arrow) setArrow("plain");
		setEatApple(false);
		fire({
			angle: a.angle,
			power: a.power,
			arrow: use,
			...apple ? { apple: true } : {}
		});
	}
	function nudge(which, by) {
		if (phaseRef.current !== "aim") return;
		setAim((a) => ({
			...a,
			[which]: clamp$1(a[which] + by, 0, which === "angle" ? 180 : 100)
		}));
	}
	function nextRound() {
		viewRef.current?.setRound(run.round);
		setPhase("loading");
		setMessage(`Round ${run.round.index + 1}. ${windWords(run.round.wind)}.`);
		heading.current?.focus({ preventScroll: true });
		landed().then(startTurn);
	}
	/** Waits while the archers drop onto the new land (about a second; a moment with less motion). */
	function landed() {
		return wait$1(lessMotion ? 150 : 1100);
	}
	function leave() {
		if (onLeave && run.winner === null && shots.current.length > 0) onLeave(shots.current.slice());
		else onExit();
	}
	function playAgain() {
		if (onPlayAgain) {
			onPlayAgain();
			return;
		}
		shots.current = [];
		setNewBest(false);
		setArrow("plain");
		setEatApple(false);
		setPhase("loading");
		setMessage("");
		setSeed(freshSeed());
		heading.current?.focus({ preventScroll: true });
	}
	function changePrefs(next) {
		setPrefs(next);
		savePrefs(next);
	}
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
			if (e.ctrlKey || e.metaKey || e.altKey || settingsOpen || pickerOpen) return;
			const t = e.target;
			if (t instanceof HTMLInputElement || t instanceof HTMLSelectElement || t instanceof HTMLTextAreaElement) return;
			const step = e.shiftKey ? 5 : 1;
			if (e.key === "ArrowLeft") nudge("angle", step);
			else if (e.key === "ArrowRight") nudge("angle", -step);
			else if (e.key === "ArrowUp") nudge("power", step);
			else if (e.key === "ArrowDown") nudge("power", -step);
			else if (e.key === " " && !(t instanceof HTMLButtonElement)) shoot();
			else return;
			e.preventDefault();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	});
	const drag = (0, import_react.useRef)(null);
	function pullFrom(e) {
		const view = viewRef.current;
		const el = stage.current;
		const hands = view?.archerOnScreen(0);
		if (!view || !el || !hands) return null;
		const r = el.getBoundingClientRect();
		const dx = hands.x - (e.clientX - r.left);
		const dy = hands.y - (e.clientY - r.top);
		let angle = Math.round(Math.atan2(-dy, dx) * 180 / Math.PI);
		if (angle < 0) angle = angle < -90 ? 180 : 0;
		const reach = Math.max(90, Math.min(r.width, r.height) * .4);
		const power = Math.round(clamp$1(Math.sqrt(dx * dx + dy * dy) / reach, 0, 1) * 100);
		return {
			angle: clamp$1(angle, 0, 180),
			power
		};
	}
	function pointerDown(e) {
		if (phaseRef.current !== "aim") return;
		const view = viewRef.current;
		const el = stage.current;
		const hands = view?.archerOnScreen(0);
		if (!view || !el || !hands) return;
		const r = el.getBoundingClientRect();
		if (!(Math.hypot(e.clientX - r.left - hands.x, e.clientY - r.top - hands.y) < Math.max(70, r.height * .14))) return;
		drag.current = { id: e.pointerId };
		el.setPointerCapture?.(e.pointerId);
		e.preventDefault();
	}
	function pointerMove(e) {
		if (!drag.current || drag.current.id !== e.pointerId || phaseRef.current !== "aim") return;
		const next = pullFrom(e);
		if (!next) return;
		setAim(next);
		viewRef.current?.setAim(0, next.angle, next.power / 100);
	}
	function pointerUp(e) {
		if (!drag.current || drag.current.id !== e.pointerId) return;
		drag.current = null;
		viewRef.current?.setAim(0, aimRef.current.angle, .15);
	}
	const myTurn = phase === "aim";
	const turnWords = phase === "loading" ? "Getting ready…" : phase === "aim" ? "Your turn" : phase === "bot" ? `${BOT_NAME}'s turn` : phase === "flying" ? shooter === 0 ? "Your shot" : `${BOT_NAME}'s shot` : "Round over";
	const healthPct = (h) => `${clamp$1(h / 100 * 100, 0, 100)}%`;
	const wind = round.wind;
	const roundWinWords = lastRound?.winner === 0 ? `You win round ${lastRound.index + 1}!` : lastRound?.winner === 1 ? `${BOT_NAME} wins round ${lastRound.index + 1}` : `Round ${(lastRound?.index ?? 0) + 1} is a draw`;
	const fightWords = run.winner === 0 ? "You won the fight!" : run.winner === 1 ? `${BOT_NAME} won the fight` : "The fight is a draw";
	const pictureWords = `${WORLD_NAMES[world]} battlefield, round ${round.index + 1}. Your archer on the left has ${me.popped ? "popped" : `${me.health} health`}; ${BOT_NAME} on the right has ${them.popped ? "popped" : `${them.health} health`}. ${windWords(wind)}.`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ar-fight",
		"aria-labelledby": "ar-fight-title",
		"data-less-motion": lessMotion || void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				id: "ar-fight-title",
				ref: heading,
				tabIndex: -1,
				className: "ar-sr",
				children: [
					"Archery Challenge: ",
					WORLD_NAMES[world],
					", against ",
					botLabel
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: stage,
				className: "ar-stage",
				onPointerDown: pointerDown,
				onPointerMove: pointerMove,
				onPointerUp: pointerUp,
				onPointerCancel: pointerUp,
				onContextMenu: (e) => e.preventDefault(),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
					ref: canvas,
					className: "ar-canvas",
					role: "img",
					"aria-label": pictureWords
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				ref: top,
				className: "ar-top",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ar-card",
						"data-turn": (phase === "flying" ? shooter : round.turn) === 0 && phase !== "round-over" && phase !== "fight-over" ? true : void 0,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ar-card__name",
								children: "You"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ar-bar",
								role: "meter",
								"aria-label": "Your health",
								"aria-valuemin": 0,
								"aria-valuemax": 100,
								"aria-valuenow": me.health,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ar-bar__fill",
									style: { width: healthPct(me.health) },
									"data-low": me.health < 35 || void 0
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ar-card__num",
								children: me.health
							}),
							me.guard && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldPips, {
								archer: me,
								who: "Your"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ar-wins",
								"aria-label": `Rounds won: ${run.roundWins[0]}`,
								children: "★".repeat(run.roundWins[0])
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ar-mid",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ar-turn",
								"data-bot": (phase === "flying" ? shooter : round.turn) === 1 || void 0,
								"aria-live": "polite",
								children: turnWords
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "ar-wind",
								"aria-label": windWords(wind),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "Wind"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ar-wind__arrow",
										"aria-hidden": "true",
										"data-dir": wind > 0 ? "right" : wind < 0 ? "left" : "none",
										children: wind > 0 ? "→" : wind < 0 ? "←" : "·"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
										"aria-hidden": "true",
										children: Math.abs(wind)
									})
								]
							}),
							nextWind !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "ar-nextwind",
								title: "Hunter's Bow: next round's wind",
								children: [
									"Next: ",
									nextWind > 0 ? "→" : nextWind < 0 ? "←" : "·",
									" ",
									Math.abs(nextWind),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "ar-sr",
										children: [
											" (",
											windWords(nextWind),
											" next round, from your Hunter's Bow)"
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "ar-round",
								children: ["Round ", round.index + 1]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ar-card ar-card--bot",
						"data-turn": (phase === "flying" ? shooter : round.turn) === 1 && phase !== "round-over" && phase !== "fight-over" ? true : void 0,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ar-card__name",
								children: botLabel
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ar-bar",
								role: "meter",
								"aria-label": `${BOT_NAME}'s health`,
								"aria-valuemin": 0,
								"aria-valuemax": 100,
								"aria-valuenow": them.health,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ar-bar__fill",
									style: { width: healthPct(them.health) },
									"data-low": them.health < 35 || void 0
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ar-card__num",
								children: them.health
							}),
							them.guard && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldPips, {
								archer: them,
								who: `${BOT_NAME}'s`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ar-wins",
								"aria-label": `Rounds won: ${run.roundWins[1]}`,
								children: "★".repeat(run.roundWins[1])
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ar-topbtns",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--light ar-btn ar-iconbtn",
							"aria-label": "Settings",
							"aria-expanded": settingsOpen,
							onClick: () => setSettingsOpen(true),
							children: "⚙"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--light ar-btn",
							onClick: leave,
							children: "Leave"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ar-toast",
				role: "status",
				"aria-live": "polite",
				children: message
			}),
			stabbed && myTurn && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "ar-warn",
				role: "alert",
				children: [
					"Glass shards! Hit ",
					BOT_NAME,
					" this turn, or you pop."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ar-rotate",
				children: "Turn your phone sideways for a bigger view."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				ref: bottom,
				className: "ar-bottom",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ar-stats",
						"aria-label": "Your fight",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "ar-stat",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Arrows" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
									"aria-label": `${specialsLeft} special arrows left`,
									children: specialsLeft
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "ar-stat",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Score" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: score })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "ar-stat",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Best" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: Math.max(best, phase === "fight-over" ? score : 0) })]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ar-dial",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--light ar-btn ar-step",
								"aria-label": "Angle down",
								disabled: !myTurn,
								onClick: () => nudge("angle", -1),
								children: "−"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "ar-dial__label",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Angle ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("output", { children: [aim.angle, "°"] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									className: "ar-range",
									min: 0,
									max: 180,
									step: 1,
									value: aim.angle,
									disabled: !myTurn,
									onChange: (e) => setAim((a) => ({
										...a,
										angle: Number(e.target.value)
									}))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--light ar-btn ar-step",
								"aria-label": "Angle up",
								disabled: !myTurn,
								onClick: () => nudge("angle", 1),
								children: "+"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ar-dial",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--light ar-btn ar-step",
								"aria-label": "Power down",
								disabled: !myTurn,
								onClick: () => nudge("power", -1),
								children: "−"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "ar-dial__label",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Power ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("output", { children: aim.power })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									className: "ar-range",
									min: 0,
									max: 100,
									step: 1,
									value: aim.power,
									disabled: !myTurn,
									onChange: (e) => setAim((a) => ({
										...a,
										power: Number(e.target.value)
									}))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--light ar-btn ar-step",
								"aria-label": "Power up",
								disabled: !myTurn,
								onClick: () => nudge("power", 1),
								children: "+"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ar-quiver",
						role: "group",
						"aria-label": "Arrow and helpers",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "button button--light ar-btn ar-pick",
							"aria-haspopup": "dialog",
							"aria-label": `Arrow: ${arrowKind(arrow).name}, ${arrow === "plain" ? "never runs out" : `${arrowLeft} left`}. Choose another arrow`,
							onClick: () => setPickerOpen(true),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ar-pick__long",
									children: arrowKind(arrow).name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ar-pick__short",
									"aria-hidden": "true",
									children: ARROW_SHORT[arrow]
								}),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: arrow === "plain" ? "∞" : arrowLeft }),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "▾"
								})
							]
						}), (setup.players[0].quiver.apple ?? 0) > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "button button--light ar-btn ar-pick",
							"aria-pressed": eatApple,
							disabled: applesLeft <= 0 || me.health >= 100,
							"aria-label": `Eat an Apple with this shot (+15 health), ${applesLeft} left`,
							onClick: () => setEatApple((v) => !v),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "Apple"
								}),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
									"aria-hidden": "true",
									children: applesLeft
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--play ar-btn ar-shoot",
						disabled: !myTurn,
						onClick: shoot,
						children: "Shoot"
					})
				]
			}),
			phase === "loading" && !problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ar-loading",
				role: "status",
				children: WORLD_HINTS[world]
			}),
			problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ar-overlay",
				role: "alertdialog",
				"aria-labelledby": "ar-problem-title",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ar-panel",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "ar-problem-title",
							ref: dialogHeading,
							tabIndex: -1,
							children: "The battlefield won't start"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: problem }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--play ar-btn",
							"data-key": "enter",
							onClick: onExit,
							children: "Back"
						})
					]
				})
			}),
			phase === "round-over" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ar-overlay ar-overlay--soft",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": "ar-round-title",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ar-panel",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "ar-round-title",
							ref: dialogHeading,
							tabIndex: -1,
							children: roundWinWords
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "ar-score",
							children: [
								"Rounds: You ",
								run.roundWins[0],
								" – ",
								run.roundWins[1],
								" ",
								BOT_NAME
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "First to win 2 rounds wins the fight. The next round has new land and new wind." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "ar-row",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--play ar-btn",
								"data-key": "enter",
								onClick: nextRound,
								children: "Next round"
							})
						})
					]
				})
			}),
			phase === "fight-over" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ar-overlay ar-overlay--soft",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": "ar-end-title",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ar-panel",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "ar-end-title",
							ref: dialogHeading,
							tabIndex: -1,
							children: fightWords
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "ar-score",
							children: [
								"Rounds: You ",
								run.roundWins[0],
								" – ",
								run.roundWins[1],
								" ",
								BOT_NAME
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Your score (damage you did): ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: score }),
							newBest ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
								" A new best in the ",
								WORLD_NAMES[world],
								"!"
							] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [" Best here: ", best] })
						] }),
						saveLine && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "ar-help",
							role: "status",
							children: saveLine
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ar-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--play ar-btn",
								"data-key": "enter",
								onClick: playAgain,
								children: "Play again"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--light ar-btn",
								onClick: onExit,
								children: "Choose another fight"
							})]
						})
					]
				})
			}),
			pickerOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ar-overlay",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": "ar-picker-title",
				onKeyDown: (e) => {
					if (e.key === "Escape") {
						setPickerOpen(false);
						heading.current?.focus({ preventScroll: true });
					}
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ar-panel ar-panel--wide",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "ar-picker-title",
							ref: dialogHeading,
							tabIndex: -1,
							children: "Choose an arrow"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "ar-arrows",
							children: [arrowKind("plain"), ...packed].map((a) => {
								const n = a.unlimited ? Infinity : left(a.id);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "button button--light ar-btn ar-arrow",
									"aria-pressed": arrow === a.id,
									disabled: n <= 0,
									onClick: () => {
										setArrow(a.id);
										setPickerOpen(false);
										heading.current?.focus({ preventScroll: true });
									},
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: a.name }),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "ar-arrow__n",
											children: a.unlimited ? "∞" : `${n} left`
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "ar-arrow__does",
											children: a.does
										})
									]
								}, a.id);
							})
						}),
						packed.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "ar-help",
							children: "You didn't pack any special arrows for this fight."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--light ar-btn",
							onClick: () => {
								setPickerOpen(false);
								heading.current?.focus({ preventScroll: true });
							},
							children: "Back"
						})
					]
				})
			}),
			settingsOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ar-overlay",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": "ar-settings-title",
				onKeyDown: (e) => {
					if (e.key === "Escape") {
						setSettingsOpen(false);
						heading.current?.focus({ preventScroll: true });
					}
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ar-panel",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "ar-settings-title",
							ref: dialogHeading,
							tabIndex: -1,
							children: "Settings"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "ar-check",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: prefs.simple,
								onChange: (e) => changePrefs({
									...prefs,
									simple: e.target.checked
								})
							}), "Simpler graphics (smoother on a slow device)"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "ar-check",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: lessMotion,
								onChange: (e) => changePrefs({
									...prefs,
									lessMotion: e.target.checked
								})
							}), "Less motion (no shaking or swooping)"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "ar-help",
							children: "Keys: ← → angle, ↑ ↓ power (hold Shift for 5 at a time), space to shoot. On a touch screen, drag back from your archer like pulling a bowstring, then press Shoot."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--play ar-btn",
							onClick: () => {
								setSettingsOpen(false);
								heading.current?.focus({ preventScroll: true });
							},
							children: "Done"
						})
					]
				})
			})
		]
	});
}
/** A shield's points, next to an archer's health. */
function ShieldPips({ archer, who }) {
	const kind = shieldKind(archer.guard);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "ar-shield",
		"data-kind": kind.id,
		role: "meter",
		"aria-label": `${who} ${kind.name}`,
		"aria-valuemin": 0,
		"aria-valuemax": kind.soak,
		"aria-valuenow": archer.shield,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "ar-shield__fill",
			style: { width: `${Math.round(archer.shield / kind.soak * 100)}%` }
		})
	});
}
//#endregion
//#region src/games/archery/DuelScreen.tsx
/**
* A fight against a classmate (docs/ARCHERY-PLAN.md, section 7, Stage 6): the same picture and HUD as a bot fight,
* but every turn goes through the server, which plays it with the game's own engine. Both screens replay the fight's
* turn list with the same engine and show each new turn as it arrives, so both pupils see the same arrows, blasts,
* goo and shards. One round: win it, win the fight (James, 22 Oct 2026).
*
* Each turn has DUEL_TURN_MS on the server's clock, shown as a plain countdown (a warning colour for the last 10 s,
* nothing flashing). When it runs out, either screen asks the server to use the turn up; the server checks its own
* clock. On the classmate's turn the controls are off.
*
* No aiming help of any kind (James, 21 Oct 2026): angle and power are plain numbers. Angles are shown from the way
* your archer faces, so the right-hand archer's 50° is the same lob as the left-hand archer's 50°.
*/
var clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
var wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
/** Seconds left on a turn, shown whole (never below 0). */
var secondsLeft = (deadline, now) => Math.max(0, Math.ceil((Date.parse(deadline) - now) / 1e3));
function DuelScreen({ duel, me, serverNow, onShot, onTimesUp, onLeave, onReply, onDone }) {
	const seat = Math.max(0, seatOf(duel, me));
	const other = 1 - seat;
	const them = seat === 0 ? duel.name_b : duel.name_a;
	const world = duel.world;
	const setup = (0, import_react.useMemo)(() => duelSetup(world, [duel.packs[0] ?? {
		quiver: {},
		shield: null
	}, duel.packs[1] ?? {
		quiver: {},
		shield: null
	}]), [duel.id]);
	const run = (0, import_react.useMemo)(() => startFight(duel.seed, setup), [duel.seed, setup]);
	/** How many of the fight's turns the picture has shown (and the run has played). */
	const shown = (0, import_react.useRef)(0);
	const [, setVersion] = (0, import_react.useState)(0);
	const bump = () => setVersion((v) => v + 1);
	const duelRef = (0, import_react.useRef)(duel);
	duelRef.current = duel;
	const [prefs, setPrefs] = (0, import_react.useState)(() => loadPrefs());
	const lessMotion = wantsLessMotion(prefs);
	const { soundOn } = useSound();
	const soundRef = (0, import_react.useRef)(soundOn);
	soundRef.current = soundOn;
	const beep = (0, import_react.useCallback)((s) => {
		if (soundRef.current) playSound(s);
	}, []);
	const [phase, setPhase] = (0, import_react.useState)("loading");
	const phaseRef = (0, import_react.useRef)("loading");
	phaseRef.current = phase;
	/** Angle as shown: from the way your archer faces (0 straight ahead, 90 straight up). */
	const [aim, setAim] = (0, import_react.useState)({
		angle: 55,
		power: 60
	});
	const aimRef = (0, import_react.useRef)(aim);
	aimRef.current = aim;
	const [arrow, setArrow] = (0, import_react.useState)("plain");
	const [eatApple, setEatApple] = (0, import_react.useState)(false);
	const [pickerOpen, setPickerOpen] = (0, import_react.useState)(false);
	const [settingsOpen, setSettingsOpen] = (0, import_react.useState)(false);
	const [leaveOpen, setLeaveOpen] = (0, import_react.useState)(false);
	const [shooter, setShooter] = (0, import_react.useState)(0);
	/** The turn being shown was used up by the timer. */
	const [passing, setPassing] = (0, import_react.useState)(false);
	const [message, setMessage] = (0, import_react.useState)("");
	const [problem, setProblem] = (0, import_react.useState)("");
	const [now, setNow] = (0, import_react.useState)(() => serverNow());
	const canvas = (0, import_react.useRef)(null);
	const stage = (0, import_react.useRef)(null);
	const top = (0, import_react.useRef)(null);
	const bottom = (0, import_react.useRef)(null);
	const viewRef = (0, import_react.useRef)(null);
	const gone = (0, import_react.useRef)(false);
	const playing = (0, import_react.useRef)(false);
	const timesUpSent = (0, import_react.useRef)(-1);
	const heading = (0, import_react.useRef)(null);
	const dialogHeading = (0, import_react.useRef)(null);
	/** The engine's angle for the angle shown (the right-hand archer faces left). */
	const toEngine = (shownAngle) => seat === 0 ? shownAngle : 180 - shownAngle;
	const round = run.round;
	const mine = round.archers[seat];
	const theirs = round.archers[other];
	const left = (id) => Math.max(0, (setup.players[seat].quiver[id] ?? 0) - (run.used[seat][id] ?? 0));
	const packed = ARROWS.filter((a) => !a.unlimited && (setup.players[seat].quiver[a.id] ?? 0) > 0);
	const specialsLeft = packed.reduce((n, a) => n + left(a.id), 0);
	const applesLeft = left("apple");
	const arrowLeft = arrow === "plain" ? Infinity : left(arrow);
	const stabbed = (mine.shardsBy ?? -1) >= 0 && !mine.popped;
	const score = duelScores(run)[seat];
	const caughtUp = shown.current >= duel.turns.length;
	const fightOver = !duelOpen(duel) && caughtUp;
	(0, import_react.useEffect)(() => {
		gone.current = false;
		return () => {
			gone.current = true;
		};
	}, []);
	(0, import_react.useEffect)(() => {
		const el = canvas.current;
		if (!el) return;
		let view = null;
		let dead = false;
		for (; shown.current < duelRef.current.turns.length; shown.current++) takeShot(run, duelRef.current.turns[shown.current]);
		__vitePreload(() => import("./renderer-gqC1reC3.js").then((m) => {
			if (dead) return;
			const names = seat === 0 ? ["You", them] : [them, "You"];
			view = m.createFightView(el, {
				lessMotion,
				simple: prefs.simple,
				names,
				looks: seat === 0 ? ["hero", "rival"] : ["rival", "hero"],
				century: centuryRef.current
			});
			if (new URLSearchParams(window.location.search).has("debug")) {
				const w = window;
				const c = el;
				(w.__archeryDuelViews ??= []).push(() => c.checkVisibility?.({ visibilityProperty: true }) ?? true ? view?.stats() : null);
				w.__archeryStats = () => w.__archeryDuelViews.map((f) => f()).find(Boolean);
			}
			viewRef.current = view;
			resize();
			view.setRound(run.round);
			view.setAim(seat, toEngine(aimRef.current.angle), .15);
			wait(lessMotion ? 150 : 1100).then(() => {
				if (dead) return;
				setPhase("wait");
				catchUp();
			});
		}), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17]), import.meta.url).catch(() => {
			if (!dead) setProblem("Your device could not draw the battlefield. Try another browser, or ask your teacher.");
		});
		return () => {
			dead = true;
			view?.dispose();
			viewRef.current = null;
		};
	}, [run]);
	(0, import_react.useEffect)(() => {
		viewRef.current?.setOptions({
			lessMotion,
			simple: prefs.simple
		});
	}, [lessMotion, prefs.simple]);
	const century = wearsCenturyBow(useCenturyDays());
	const centuryRef = (0, import_react.useRef)(century);
	centuryRef.current = century;
	(0, import_react.useEffect)(() => {
		viewRef.current?.setOptions({ century });
	}, [century]);
	const resize = (0, import_react.useCallback)(() => {
		const el = stage.current;
		const view = viewRef.current;
		if (!el || !view) return;
		const r = el.getBoundingClientRect();
		const t = top.current?.getBoundingClientRect();
		const b = bottom.current?.getBoundingClientRect();
		const insets = {
			top: t ? Math.max(0, t.bottom - r.top) : 0,
			bottom: b ? Math.max(0, r.bottom - b.top) : 0,
			left: 0,
			right: 0
		};
		view.resize(r.width, r.height, insets);
	}, []);
	(0, import_react.useEffect)(() => {
		const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => resize());
		for (const el of [
			stage.current,
			top.current,
			bottom.current
		]) if (el) observer?.observe(el);
		window.addEventListener("resize", resize);
		return () => {
			observer?.disconnect();
			window.removeEventListener("resize", resize);
		};
	}, [resize]);
	(0, import_react.useEffect)(() => {
		heading.current?.focus({ preventScroll: true });
	}, []);
	const over = phase === "over";
	(0, import_react.useEffect)(() => {
		if (over || settingsOpen || pickerOpen || leaveOpen || problem) dialogHeading.current?.focus();
	}, [
		over,
		settingsOpen,
		pickerOpen,
		leaveOpen,
		problem
	]);
	(0, import_react.useEffect)(() => {
		if (phase === "aim") viewRef.current?.setAim(seat, toEngine(aim.angle), .15);
	}, [aim.angle, phase]);
	(0, import_react.useEffect)(() => {
		if (phaseRef.current !== "loading") catchUp();
	}, [duel.turns.length, duel.status]);
	/** Shows every turn the picture hasn't shown yet, then whoever's turn it is. */
	async function catchUp() {
		if (playing.current || !viewRef.current) return;
		playing.current = true;
		try {
			while (!gone.current && shown.current < duelRef.current.turns.length) {
				const turn = duelRef.current.turns[shown.current];
				shown.current++;
				await showTurn(turn);
			}
		} finally {
			playing.current = false;
		}
		if (gone.current) return;
		const d = duelRef.current;
		if (!duelOpen(d) || run.winner !== null) {
			setPhase("over");
			const w = d.winner;
			if (d.ending === "finished" && w !== null) {
				viewRef.current?.celebrate(w);
				beep(w === seat ? "win" : "end");
			}
			bump();
			return;
		}
		startTurn();
	}
	/** Whoever's turn it is now: you aim, or you wait for your classmate. */
	function startTurn() {
		const turn = run.round.turn;
		viewRef.current?.setTurn(turn);
		bump();
		if (turn === seat) {
			setPhase("aim");
			viewRef.current?.setAim(seat, toEngine(aimRef.current.angle), .15);
			if ((run.round.archers[seat].shardsBy ?? -1) >= 0) setMessage(`Glass shards! Hit ${them} this turn, or you pop.`);
		} else setPhase("wait");
	}
	/** Plays one turn in the run and shows it (a classmate's arrow swings their bow round first). */
	async function showTurn(turn) {
		const view = viewRef.current;
		const player = run.round.turn;
		const landBefore = copyLand(run.round.land);
		const archersBefore = [{ ...run.round.archers[0] }, { ...run.round.archers[1] }];
		if (player !== seat && !turn.pass) await view?.aimTo(player, turn.angle, turn.power / 100, lessMotion ? 0 : 650);
		const taken = takeShot(run, turn, true);
		if (!taken.record) return;
		setShooter(player);
		setPassing(!!turn.pass);
		setPhase("flying");
		setMessage(turn.pass ? player === seat ? "Your time ran out, so your turn was used up." : `${them}'s time ran out.` : "");
		if (!turn.pass) beep("flick");
		const rec = taken.record;
		const ended = taken.ended ?? run.round;
		await view?.playShot({
			player,
			record: rec,
			landBefore,
			landAfter: copyLand(ended.land),
			archersBefore,
			gooAfter: ended.goo
		});
		if (gone.current) return;
		if (rec.damage[0] + rec.damage[1] > 0) beep("boom");
		const words = describe(player, rec);
		if (words) setMessage(turn.pass ? `${player === seat ? "Your time ran out." : `${them}'s time ran out.`} ${words}` : words);
		bump();
	}
	function describe(player, rec) {
		const { damage, after } = rec;
		const name = (i) => i === seat ? "You" : them;
		const obj = (i) => i === seat ? "you" : them;
		const who = name(player);
		const otherOne = 1 - player;
		const parts = [];
		if (!rec.shot.pass) {
			if (rec.apple > 0) parts.push(`${who} ate an Apple (+${rec.apple}).`);
			const hit = damage[otherOne] - rec.goo[otherOne];
			if (hit > 0) parts.push(`${who} hit ${obj(otherOne)} for ${hit}.`);
			else parts.push(rec.hit.kind === "gone" ? `${who} shot off the edge.` : `${who} missed.`);
			const self = damage[player] - rec.goo[player] - rec.sting;
			if (self > 0) parts.push(`${who} got hurt too (${self}).`);
		}
		for (const i of [0, 1]) if (rec.goo[i] > 0) parts.push(`The goo stung ${obj(i)} (${rec.goo[i]}).`);
		for (const i of [0, 1]) if (rec.umbrella[i]) parts.push(`${i === seat ? "Your" : `${them}'s`} Umbrella opened.`);
		if (rec.glass === "broke") parts.push(`${who} hit back and broke the glass shards${rec.sting ? ` (they stung for ${rec.sting})` : ""}.`);
		if (rec.glass === "popped") parts.push(`${who === "You" ? "You didn't" : `${them} didn't`} hit back, so the glass shards popped ${obj(player)}!`);
		if ((after[otherOne].shardsBy ?? -1) === player && rec.shot.arrow === "glass" && !rec.shot.pass) parts.push(`Glass shards stuck in ${obj(otherOne)}! ${otherOne === seat ? "Hit back next turn, or you pop." : `${them} must hit back next turn, or pop.`}`);
		if (after[otherOne].popped && rec.glass !== "popped") parts.push(`${name(otherOne)} popped!`);
		return parts.join(" ");
	}
	async function shoot() {
		if (phaseRef.current !== "aim" || !viewRef.current) return;
		const d = duelRef.current;
		if (Date.parse(d.deadline) <= serverNow()) return;
		const a = aimRef.current;
		const use = arrow !== "plain" && left(arrow) <= 0 ? "plain" : arrow;
		const apple = eatApple && applesLeft > 0 && mine.health < 100;
		if (use !== "plain" && left(use) <= 1) setArrow("plain");
		else if (use !== arrow) setArrow("plain");
		setEatApple(false);
		setPhase("sending");
		setMessage("");
		const r = await onShot(d.version, {
			angle: toEngine(a.angle),
			power: a.power,
			arrow: use,
			...apple ? { apple: true } : {}
		});
		if (gone.current) return;
		onReply(r);
		if (!r.ok) {
			setMessage(r.message);
			if (phaseRef.current === "sending") {
				if (r.duel && r.duel.version !== d.version) setPhase("wait");
				else setPhase("aim");
			}
		}
	}
	const ticking = duel.status === "playing" && !over;
	(0, import_react.useEffect)(() => {
		if (!ticking) return;
		const timer = setInterval(() => {
			const t = serverNow();
			const d = duelRef.current;
			setNow((prev) => secondsLeft(d.deadline, prev) === secondsLeft(d.deadline, t) ? prev : t);
			if (d.status === "playing" && t > Date.parse(d.deadline) + 2e3 && timesUpSent.current !== d.version) {
				timesUpSent.current = d.version;
				wait(Math.random() * 800).then(async () => {
					if (gone.current || duelRef.current.version !== d.version) return;
					const r = await onTimesUp();
					if (!gone.current) onReply(r);
				});
			}
		}, 250);
		return () => clearInterval(timer);
	}, [
		ticking,
		serverNow,
		onTimesUp,
		onReply
	]);
	function nudge(which, by) {
		if (phaseRef.current !== "aim") return;
		setAim((a) => ({
			...a,
			[which]: clamp(a[which] + by, 0, which === "angle" ? 180 : 100)
		}));
	}
	function changePrefs(next) {
		setPrefs(next);
		savePrefs(next);
	}
	async function leaveNow() {
		setLeaveOpen(false);
		heading.current?.focus({ preventScroll: true });
		const r = await onLeave();
		if (gone.current) return;
		onReply(r);
		if (!r.ok) setMessage(r.message);
	}
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
			if (e.ctrlKey || e.metaKey || e.altKey || settingsOpen || pickerOpen || leaveOpen || over) return;
			const t = e.target;
			if (t instanceof HTMLInputElement || t instanceof HTMLSelectElement || t instanceof HTMLTextAreaElement) return;
			const step = e.shiftKey ? 5 : 1;
			const towardsLeft = seat === 0 ? step : -step;
			if (e.key === "ArrowLeft") nudge("angle", towardsLeft);
			else if (e.key === "ArrowRight") nudge("angle", -towardsLeft);
			else if (e.key === "ArrowUp") nudge("power", step);
			else if (e.key === "ArrowDown") nudge("power", -step);
			else if (e.key === " " && !(t instanceof HTMLButtonElement)) shoot();
			else return;
			e.preventDefault();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	});
	const drag = (0, import_react.useRef)(null);
	function pullFrom(e) {
		const view = viewRef.current;
		const el = stage.current;
		const hands = view?.archerOnScreen(seat);
		if (!view || !el || !hands) return null;
		const r = el.getBoundingClientRect();
		const dx = hands.x - (e.clientX - r.left);
		const dy = hands.y - (e.clientY - r.top);
		let angle = Math.round(Math.atan2(-dy, dx) * 180 / Math.PI);
		if (angle < 0) angle = angle < -90 ? 180 : 0;
		const reach = Math.max(90, Math.min(r.width, r.height) * .4);
		const power = Math.round(clamp(Math.sqrt(dx * dx + dy * dy) / reach, 0, 1) * 100);
		return {
			angle: clamp(seat === 0 ? angle : 180 - angle, 0, 180),
			power
		};
	}
	function pointerDown(e) {
		if (phaseRef.current !== "aim") return;
		const view = viewRef.current;
		const el = stage.current;
		const hands = view?.archerOnScreen(seat);
		if (!view || !el || !hands) return;
		const r = el.getBoundingClientRect();
		if (Math.hypot(e.clientX - r.left - hands.x, e.clientY - r.top - hands.y) >= Math.max(70, r.height * .14)) return;
		drag.current = { id: e.pointerId };
		el.setPointerCapture?.(e.pointerId);
		e.preventDefault();
	}
	function pointerMove(e) {
		if (!drag.current || drag.current.id !== e.pointerId || phaseRef.current !== "aim") return;
		const next = pullFrom(e);
		if (!next) return;
		setAim(next);
		viewRef.current?.setAim(seat, toEngine(next.angle), next.power / 100);
	}
	function pointerUp(e) {
		if (!drag.current || drag.current.id !== e.pointerId) return;
		drag.current = null;
		viewRef.current?.setAim(seat, toEngine(aimRef.current.angle), .15);
	}
	const myTurn = phase === "aim";
	const turnOf = phase === "flying" ? shooter : round.turn;
	const secs = secondsLeft(duel.deadline, now);
	const timeUp = duel.status === "playing" && secs <= 0;
	const showClock = duel.status === "playing" && (phase === "aim" || phase === "wait" || phase === "sending");
	const turnWords = phase === "loading" ? "Getting ready…" : phase === "over" ? "Fight over" : phase === "flying" ? passing ? "Time's up" : shooter === seat ? "Your shot" : `${them}'s shot` : phase === "sending" ? "Shooting…" : myTurn ? "Your turn" : `${them} is aiming…`;
	const healthPct = (h) => `${clamp(h / 100 * 100, 0, 100)}%`;
	const wind = round.wind;
	const nameOf = (i) => i === seat ? "You" : them;
	const pictureWords = `${WORLD_NAMES[world]} battlefield. ${seat === 0 ? "Your archer is on the left" : "Your archer is on the right"} with ${mine.popped ? "no health left" : `${mine.health} health`}; ${them} has ${theirs.popped ? "popped" : `${theirs.health} health`}. ${windWords(wind)}.`;
	const endTitle = (() => {
		if (duel.ending === "finished") return duel.winner === seat ? "You won the fight!" : duel.winner === other ? `${them} won the fight` : "The fight is a draw";
		if (duel.ending === "left") return duel.leaver === seat ? `You left. ${them} wins` : `${them} left, so you win`;
		if (duel.ending === "timeouts") return "The fight has stopped";
		if (duel.ending === "switched-off" || duel.ending === "duels-off") return "The fight has stopped";
		if (duel.ending === "idle") return "The fight was put away";
		return "The fight is over";
	})();
	const endWords = (() => {
		if (duel.ending === "finished") return `+${duel.winner === seat ? 4 : 3} points for finishing${duel.winner === seat ? " and winning" : ""}.`;
		if (duel.ending === "left") return "No points this time, because the fight didn't finish.";
		if (duel.ending === "timeouts") return `${duel.leaver === seat ? "Your" : `${them}'s`} time ran out 3 turns in a row. Nobody gets points.`;
		if (duel.ending === "switched-off") return "Your teacher switched Archery Challenge off. Nobody gets points.";
		if (duel.ending === "duels-off") return "Your teacher switched fights against friends off for now. Nobody gets points, and any arrows you didn't use are back in your bag.";
		if (duel.ending === "idle") return "Nobody shot for a long time. Nobody gets points.";
		return "";
	})();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ar-fight",
		"aria-labelledby": "ar-duel-title",
		"data-less-motion": lessMotion || void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				id: "ar-duel-title",
				ref: heading,
				tabIndex: -1,
				className: "ar-sr",
				children: [
					"Archery Challenge: ",
					WORLD_NAMES[world],
					", against ",
					them
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: stage,
				className: "ar-stage",
				onPointerDown: pointerDown,
				onPointerMove: pointerMove,
				onPointerUp: pointerUp,
				onPointerCancel: pointerUp,
				onContextMenu: (e) => e.preventDefault(),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
					ref: canvas,
					className: "ar-canvas",
					role: "img",
					"aria-label": pictureWords
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				ref: top,
				className: "ar-top",
				children: [[0, 1].map((i) => {
					const a = round.archers[i];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `ar-card${i === 1 ? " ar-card--bot" : ""}`,
						"data-turn": turnOf === i && !over ? true : void 0,
						"data-classmate": i === other || void 0,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ar-card__name",
								children: nameOf(i)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ar-bar",
								role: "meter",
								"aria-label": i === seat ? "Your health" : `${them}'s health`,
								"aria-valuemin": 0,
								"aria-valuemax": 100,
								"aria-valuenow": a.health,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ar-bar__fill",
									style: { width: healthPct(a.health) },
									"data-low": a.health < 35 || void 0
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ar-card__num",
								children: a.health
							}),
							a.guard && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldPips, {
								archer: a,
								who: i === seat ? "Your" : `${them}'s`
							})
						]
					}, i);
				}).reduce((out, card, i) => i === 0 ? [card] : [
					...out,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ar-mid",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ar-turn",
								"data-bot": turnOf === other && !over || void 0,
								"aria-live": "polite",
								children: turnWords
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "ar-wind",
								"aria-label": windWords(wind),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "Wind"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ar-wind__arrow",
										"aria-hidden": "true",
										"data-dir": wind > 0 ? "right" : wind < 0 ? "left" : "none",
										children: wind > 0 ? "→" : wind < 0 ? "←" : "·"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
										"aria-hidden": "true",
										children: Math.abs(wind)
									})
								]
							}),
							duel.status === "playing" && !over && (showClock ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "ar-clock",
								role: "timer",
								"data-warn": secs <= 10 || void 0,
								"aria-label": `${secs} seconds left for ${round.turn === seat ? "your" : `${them}'s`} turn`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: round.turn === seat ? "Your time" : `${them}`
									}),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
										"aria-hidden": "true",
										children: secs
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: " s"
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "ar-clock",
								"aria-hidden": "true",
								style: { visibility: "hidden" },
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Your time" }),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: secs }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: " s" })
								]
							}))
						]
					}, "mid"),
					card
				], []), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ar-topbtns",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light ar-btn ar-iconbtn",
						"aria-label": "Settings",
						"aria-expanded": settingsOpen,
						onClick: () => setSettingsOpen(true),
						children: "⚙"
					}), !over && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light ar-btn",
						onClick: () => setLeaveOpen(true),
						children: "Leave"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ar-toast",
				role: "status",
				"aria-live": "polite",
				children: message
			}),
			myTurn && showClock && secs <= 10 && secs > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ar-sr",
				role: "status",
				children: secs <= 5 ? `${secs} seconds left` : "10 seconds left"
			}),
			stabbed && myTurn && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "ar-warn",
				role: "alert",
				children: [
					"Glass shards! Hit ",
					them,
					" this turn, or you pop."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ar-rotate",
				children: "Turn your phone sideways for a bigger view."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				ref: bottom,
				className: "ar-bottom",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ar-stats",
						"aria-label": "Your fight",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "ar-stat",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Arrows" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
								"aria-label": `${specialsLeft} special arrows left`,
								children: specialsLeft
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "ar-stat",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Score" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: score })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ar-dial",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--light ar-btn ar-step",
								"aria-label": "Angle down",
								disabled: !myTurn || timeUp,
								onClick: () => nudge("angle", -1),
								children: "−"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "ar-dial__label",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Angle ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("output", { children: [aim.angle, "°"] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									className: "ar-range",
									min: 0,
									max: 180,
									step: 1,
									value: aim.angle,
									disabled: !myTurn || timeUp,
									onChange: (e) => setAim((a) => ({
										...a,
										angle: Number(e.target.value)
									}))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--light ar-btn ar-step",
								"aria-label": "Angle up",
								disabled: !myTurn || timeUp,
								onClick: () => nudge("angle", 1),
								children: "+"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ar-dial",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--light ar-btn ar-step",
								"aria-label": "Power down",
								disabled: !myTurn || timeUp,
								onClick: () => nudge("power", -1),
								children: "−"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "ar-dial__label",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Power ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("output", { children: aim.power })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									className: "ar-range",
									min: 0,
									max: 100,
									step: 1,
									value: aim.power,
									disabled: !myTurn || timeUp,
									onChange: (e) => setAim((a) => ({
										...a,
										power: Number(e.target.value)
									}))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--light ar-btn ar-step",
								"aria-label": "Power up",
								disabled: !myTurn || timeUp,
								onClick: () => nudge("power", 1),
								children: "+"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ar-quiver",
						role: "group",
						"aria-label": "Arrow and helpers",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "button button--light ar-btn ar-pick",
							"aria-haspopup": "dialog",
							"aria-label": `Arrow: ${arrowKind(arrow).name}, ${arrow === "plain" ? "never runs out" : `${arrowLeft} left`}. Choose another arrow`,
							onClick: () => setPickerOpen(true),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ar-pick__long",
									children: arrowKind(arrow).name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ar-pick__short",
									"aria-hidden": "true",
									children: ARROW_SHORT[arrow]
								}),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: arrow === "plain" ? "∞" : arrowLeft }),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "▾"
								})
							]
						}), (setup.players[seat].quiver.apple ?? 0) > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "button button--light ar-btn ar-pick",
							"aria-pressed": eatApple,
							disabled: applesLeft <= 0 || mine.health >= 100,
							"aria-label": `Eat an Apple with this shot (+15 health), ${applesLeft} left`,
							onClick: () => setEatApple((v) => !v),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "Apple"
								}),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
									"aria-hidden": "true",
									children: applesLeft
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--play ar-btn ar-shoot",
						disabled: !myTurn || timeUp,
						onClick: () => void shoot(),
						children: "Shoot"
					})
				]
			}),
			phase === "loading" && !problem && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "ar-loading",
				role: "status",
				children: [
					"One round against ",
					them,
					": win it to win the fight. ",
					WORLD_HINTS[world]
				]
			}),
			problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ar-overlay",
				role: "alertdialog",
				"aria-labelledby": "ar-duel-problem",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ar-panel",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "ar-duel-problem",
							ref: dialogHeading,
							tabIndex: -1,
							children: "The battlefield won't start"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: problem }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--play ar-btn",
							"data-key": "enter",
							onClick: () => void leaveNow().then(onDone),
							children: "Back"
						})
					]
				})
			}),
			over && fightOver && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ar-overlay ar-overlay--soft",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": "ar-duel-end",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ar-panel",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "ar-duel-end",
							ref: dialogHeading,
							tabIndex: -1,
							children: endTitle
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Your score (damage you did): ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: score })] }),
						endWords && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: endWords }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "ar-help",
							children: "Any arrows and helpers you didn't use are back in your bag."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "ar-row",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--play ar-btn",
								"data-key": "enter",
								onClick: onDone,
								children: "Done"
							})
						})
					]
				})
			}),
			leaveOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ar-overlay",
				role: "alertdialog",
				"aria-modal": "true",
				"aria-labelledby": "ar-duel-leave",
				onKeyDown: (e) => {
					if (e.key === "Escape") {
						setLeaveOpen(false);
						heading.current?.focus({ preventScroll: true });
					}
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ar-panel",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							id: "ar-duel-leave",
							ref: dialogHeading,
							tabIndex: -1,
							children: [
								"Are you sure? ",
								them,
								" will win."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Nobody gets points when someone leaves. Any arrows you didn't use come back to your bag." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ar-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--danger ar-btn",
								onClick: () => void leaveNow(),
								children: "Leave the fight"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--light ar-btn",
								onClick: () => {
									setLeaveOpen(false);
									heading.current?.focus({ preventScroll: true });
								},
								children: "Keep fighting"
							})]
						})
					]
				})
			}),
			pickerOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ar-overlay",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": "ar-duel-picker",
				onKeyDown: (e) => {
					if (e.key === "Escape") {
						setPickerOpen(false);
						heading.current?.focus({ preventScroll: true });
					}
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ar-panel ar-panel--wide",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "ar-duel-picker",
							ref: dialogHeading,
							tabIndex: -1,
							children: "Choose an arrow"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "ar-arrows",
							children: [arrowKind("plain"), ...packed].map((a) => {
								const n = a.unlimited ? Infinity : left(a.id);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "button button--light ar-btn ar-arrow",
									"aria-pressed": arrow === a.id,
									disabled: n <= 0,
									onClick: () => {
										setArrow(a.id);
										setPickerOpen(false);
										heading.current?.focus({ preventScroll: true });
									},
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: a.name }),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "ar-arrow__n",
											children: a.unlimited ? "∞" : `${n} left`
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "ar-arrow__does",
											children: a.does
										})
									]
								}, a.id);
							})
						}),
						packed.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "ar-help",
							children: "You didn't pack any special arrows for this fight."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--light ar-btn",
							onClick: () => {
								setPickerOpen(false);
								heading.current?.focus({ preventScroll: true });
							},
							children: "Back"
						})
					]
				})
			}),
			settingsOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ar-overlay",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": "ar-duel-settings",
				onKeyDown: (e) => {
					if (e.key === "Escape") {
						setSettingsOpen(false);
						heading.current?.focus({ preventScroll: true });
					}
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ar-panel",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "ar-duel-settings",
							ref: dialogHeading,
							tabIndex: -1,
							children: "Settings"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "ar-check",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: prefs.simple,
								onChange: (e) => changePrefs({
									...prefs,
									simple: e.target.checked
								})
							}), "Simpler graphics (smoother on a slow device)"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "ar-check",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: lessMotion,
								onChange: (e) => changePrefs({
									...prefs,
									lessMotion: e.target.checked
								})
							}), "Less motion (no shaking or swooping)"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "ar-help",
							children: "Keys: ← → turn your bow, ↑ ↓ power (hold Shift for 5 at a time), space to shoot. On a touch screen, drag back from your archer like pulling a bowstring, then press Shoot. Each turn has a time limit: shoot before it runs out."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--play ar-btn",
							onClick: () => {
								setSettingsOpen(false);
								heading.current?.focus({ preventScroll: true });
							},
							children: "Done"
						})
					]
				})
			})
		]
	});
}
//#endregion
//#region src/games/archery/FightSetup.tsx
/**
* Before a fight (docs/ARCHERY-PLAN.md, section 1): pick a world and a bot, then pack your quiver from what you own:
* how many of each arrow and helper to bring, which shield and which bow. What you pack is taken out of your bag
* when the fight starts; anything you don't use comes back at the end.
*/
var LEVEL_HINTS = {
	easy: "Guesses, then walks its shots towards you. Ignores the wind.",
	medium: "Works out a good shot, but forgets the wind at first.",
	hard: "Thinks about the wind too. Still misses sometimes!"
};
var itemName = (id) => isHelperId(id) ? helperKind(id).name : arrowKind(id).name;
function botKit(l) {
	const parts = Object.entries(BOT_KITS[l]).map(([id, n]) => `${n} ${arrowKind(id).name}${(n ?? 0) > 1 ? "s" : ""}`);
	const sh = BOT_SHIELDS[l];
	return `Brings ${parts.join(", ")}${sh ? ` and a ${shieldKind(sh).name}` : ""}.`;
}
function PickScreen({ world, level, onWorld, onLevel, onNext, onBack, onClassmate }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ar-page",
		"aria-labelledby": "ar-pick-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ar-page__head",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "ar-pick-title",
					ref: heading,
					tabIndex: -1,
					children: "Pick your fight"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light ar-btn",
					"data-key": "esc",
					onClick: onBack,
					children: "Back"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "1. Where?" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ar-choices",
				children: WORLD_IDS.map((w, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: `button button--light ar-btn ar-choice ar-choice--${w}`,
					"data-key": String(i + 1),
					"aria-pressed": world === w,
					onClick: () => onWorld(w),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: String(i + 1) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: WORLD_NAMES[w] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: WORLD_HINTS[w] })
					]
				}, w))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", { children: ["2. Against which bot?", onClassmate && " Or a friend?"] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ar-choices ar-choices--three",
				children: BOT_LEVELS.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "button button--light ar-btn ar-choice",
					"aria-pressed": level === l,
					onClick: () => onLevel(l),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
							BOT_NAMES[l],
							" (",
							LEVEL_NAMES[l],
							")"
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: LEVEL_HINTS[l] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: botKit(l) })
					]
				}, l))
			}),
			onClassmate && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ar-page__alt",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light ar-btn",
					onClick: onClassmate,
					children: "Against a friend instead"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ar-page__go",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--play ar-btn ar-btn--big",
					"data-key": "enter",
					onClick: onNext,
					children: "Next: pack your quiver"
				})
			})
		]
	});
}
/** What to pack by default: the last pack, trimmed to what you still own. */
function trimPack(p, state) {
	const quiver = {};
	for (const [id, n] of Object.entries(p?.quiver ?? {})) {
		const k = Math.min(n, state.gear[id] ?? 0, 5);
		if (k > 0) quiver[id] = k;
	}
	return {
		quiver,
		shield: p?.shield && state.shields.includes(p.shield) ? p.shield : null,
		bow: p?.bow && p.bow !== "starter" && state.bows.includes(p.bow) ? p.bow : "starter"
	};
}
function PackScreen({ state, world, level, vs, note, initial, busy, problem, onFight, onArmory, onBack, backLabel = "Back" }) {
	const [pack, setPack] = (0, import_react.useState)(initial);
	const days = useCenturyDays();
	const centuryOpen = hasUnlock("archery-bow", days ?? 0);
	const [century, setCentury] = (0, import_react.useState)(loadCenturyBow);
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	const owned = Object.entries(state.gear).filter(([, n]) => n > 0);
	const arrows = owned.filter(([id]) => isArrowId(id));
	const helpers = owned.filter(([id]) => isHelperId(id));
	const step = (id, by) => {
		const n = Math.max(0, Math.min((pack.quiver[id] ?? 0) + by, state.gear[id] ?? 0, 5));
		const quiver = {
			...pack.quiver,
			[id]: n
		};
		if (!n) delete quiver[id];
		setPack({
			...pack,
			quiver
		});
	};
	const row = ([id, n]) => {
		const k = pack.quiver[id] ?? 0;
		const name = itemName(id);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: "ar-packrow",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemIcon, {
					kind: "gear",
					id,
					size: 40
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "ar-packrow__name",
					children: [
						name,
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
							"(you have ",
							n,
							")"
						] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "ar-packrow__count",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--light ar-btn ar-step",
							"aria-label": `One less ${name}`,
							disabled: k <= 0,
							onClick: () => step(id, -1),
							children: "−"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("output", {
							"aria-label": `${name}: ${k} packed`,
							children: k
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--light ar-btn ar-step",
							"aria-label": `One more ${name}`,
							disabled: k >= Math.min(n, 5),
							onClick: () => step(id, 1),
							children: "+"
						})
					]
				})
			]
		}, id);
	};
	const bows = ["starter", ...state.bows];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ar-page",
		"aria-labelledby": "ar-pack-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ar-page__head",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "ar-pack-title",
					ref: heading,
					tabIndex: -1,
					children: "Pack your quiver"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light ar-btn",
					"data-key": "esc",
					onClick: onBack,
					children: backLabel
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				WORLD_NAMES[world],
				", against ",
				vs ?? (level ? `${BOT_NAMES[level]} (${LEVEL_NAMES[level]})` : "a bot"),
				". Plain Arrows are free and never run out. Anything you pack but don't use comes back after the fight."
			] }),
			note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ar-help",
				role: "status",
				children: note
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Special arrows" }),
			arrows.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "ar-packlist",
				children: arrows.map(row)
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "ar-help",
				children: [
					"No special arrows yet. Earn coins in a speed round and visit the ",
					onArmory ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light ar-btn ar-small",
						onClick: onArmory,
						children: "Armory"
					}) : "Armory",
					"."
				]
			}),
			helpers.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Helpers" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "ar-packlist",
				children: helpers.map(row)
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Shield" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ar-choices ar-choices--three",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light ar-btn ar-choice",
					"aria-pressed": !pack.shield,
					onClick: () => setPack({
						...pack,
						shield: null
					}),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "No shield" })
				}), state.shields.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "button button--light ar-btn ar-choice",
					"aria-pressed": pack.shield === s,
					onClick: () => setPack({
						...pack,
						shield: s
					}),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: shieldKind(s).name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: shieldKind(s).does })]
				}, s))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Bow" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ar-choices ar-choices--three",
				children: bows.map((b) => {
					const kind = BOWS.find((x) => x.id === b);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "button button--light ar-btn ar-choice",
						"aria-pressed": (pack.bow ?? "starter") === b,
						onClick: () => setPack({
							...pack,
							bow: b
						}),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: kind.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: kind.does })]
					}, b);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ar-choices ar-choices--three",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "button button--light ar-btn ar-choice",
					"aria-pressed": centuryOpen && century,
					disabled: !centuryOpen,
					onClick: () => {
						saveCenturyBow(!century);
						setCentury(!century);
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Century Bow look" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "A golden ladder bow. Only how it looks: it plays just the same." })]
				}), !centuryOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CenturyLock, { unlock: "archery-bow" })]
			}),
			problem && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ar-problem",
				role: "alert",
				children: problem
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ar-page__go",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--play ar-btn ar-btn--big",
					"data-key": "enter",
					disabled: busy,
					onClick: () => onFight(pack),
					children: busy ? "Starting…" : "Fight!"
				})
			})
		]
	});
}
function layer(L) {
	const W = L.cw + 100;
	const H = L.ch + 40 + 40;
	const c = mk(W * L.ratio, H * L.ratio);
	const g = ctx2d(c);
	g.scale(L.ratio, L.ratio);
	const U = L.s * 960 / 1600;
	const Y = (y) => 40 + L.oy + y * U;
	return {
		c,
		f: {
			g,
			U,
			Y,
			W,
			H,
			fx0: 50 + L.ox,
			fx1: 50 + L.ox + 960 * L.s
		}
	};
}
/**
* The sky, drawn live each frame from ready-made gradients (cheaper on memory than a full-screen
* image). Returns a painter for a context already scaled to CSS px.
*/
function makeSky(L, w) {
	const probe = ctx2d(mk(1, 1));
	const horizon = L.oy + 540 * L.s * .8;
	const gr = probe.createLinearGradient(0, 0, 0, Math.max(40, horizon));
	gr.addColorStop(0, w.sky[0]);
	gr.addColorStop(.55, w.sky[1]);
	gr.addColorStop(1, w.sky[2]);
	let glow = null;
	let moon = null;
	let mx = 0, my = 0, mr = 0;
	if (w.sun) {
		const s = w.sun;
		const x = L.ox + s.x * 960 * L.s, y = L.oy + s.y * 540 * L.s, r = s.r * L.s;
		glow = probe.createRadialGradient(x, y, r * .5, x, y, r * 6);
		glow.addColorStop(0, s.glow);
		glow.addColorStop(1, "rgba(255,255,255,0)");
	}
	if (w.moon) {
		const m = w.moon;
		mx = L.ox + m.x * 960 * L.s;
		my = L.oy + m.y * 540 * L.s;
		mr = m.r * L.s;
		glow = probe.createRadialGradient(mx, my, mr, mx, my, mr * 5);
		glow.addColorStop(0, "rgba(255,230,200,.35)");
		glow.addColorStop(1, "rgba(255,230,200,0)");
		moon = mk(mr * 3 * L.ratio, mr * 3 * L.ratio);
		const tg = ctx2d(moon);
		tg.scale(L.ratio, L.ratio);
		tg.translate(mr * 1.5, mr * 1.5);
		tg.beginPath();
		tg.arc(0, 0, mr, 0, TAU);
		tg.fillStyle = "#fff1d2";
		tg.fill();
		tg.fillStyle = "#f0dcb4";
		for (const [cx, cy, cr] of [
			[
				-.33,
				-.22,
				.17
			],
			[
				.22,
				.28,
				.22
			],
			[
				-.11,
				.44,
				.11
			]
		]) {
			tg.beginPath();
			tg.arc(cx * mr, cy * mr, cr * mr, 0, TAU);
			tg.fill();
		}
		tg.globalCompositeOperation = "destination-out";
		tg.beginPath();
		tg.arc(mr * .55, -mr * .3, mr * .92, 0, TAU);
		tg.fill();
	}
	return (g) => {
		g.fillStyle = gr;
		g.fillRect(0, 0, L.cw, L.ch);
		if (glow) {
			g.fillStyle = glow;
			g.fillRect(0, 0, L.cw, L.ch);
		}
		if (moon) g.drawImage(moon, mx - mr * 1.5, my - mr * 1.5, mr * 3, mr * 3);
	};
}
function peaks(f, r, o) {
	const { g, U, Y, W, H } = f;
	const pts = [];
	let x = -40;
	let up = true;
	while (x < W + 80) {
		const y = up ? o.y0 - o.amp * (.55 + .45 * r()) : o.y0 - o.amp * (.05 + .22 * r());
		pts.push([
			x,
			Y(y),
			up
		]);
		x += o.step * U * (.6 + .7 * r());
		up = !up;
	}
	const path = new Path2D();
	path.moveTo(-40, H);
	for (let i = 0; i < pts.length; i++) {
		const p = pts[i], n = pts[i + 1];
		if (!n) {
			path.lineTo(p[0], p[1]);
			break;
		}
		if (i === 0) path.lineTo(p[0], p[1]);
		const mx = (p[0] + n[0]) / 2 + (r() - .5) * 8 * U, my = (p[1] + n[1]) / 2 + (r() - .3) * 14 * U;
		path.lineTo(mx, my);
		path.lineTo(n[0], n[1]);
	}
	path.lineTo(W + 80, H);
	path.closePath();
	const gr = g.createLinearGradient(0, Y(o.y0 - o.amp), 0, Y(o.y0 + 140));
	gr.addColorStop(0, o.top);
	gr.addColorStop(1, o.bot);
	g.fillStyle = gr;
	g.fill(path);
	g.save();
	g.clip(path);
	for (let i = 1; i < pts.length - 1; i++) {
		const p = pts[i], n = pts[i + 1];
		if (!p[2]) continue;
		g.fillStyle = `rgba(25,35,70,${o.shade})`;
		g.beginPath();
		g.moveTo(p[0], p[1]);
		g.lineTo(n[0], n[1]);
		g.lineTo(n[0] + (n[0] - p[0]) * .3, H);
		g.lineTo(p[0] + (n[0] - p[0]) * .12, H);
		g.closePath();
		g.fill();
		if (o.snow && p[1] < Y(o.y0 - o.amp * .62)) {
			const Lp = pts[i - 1], fr = .34;
			const a = [lerp(p[0], Lp[0], fr), lerp(p[1], Lp[1], fr)], b = [lerp(p[0], n[0], fr), lerp(p[1], n[1], fr)];
			g.beginPath();
			g.moveTo(p[0], p[1] - 4 * U);
			g.lineTo(b[0], b[1]);
			for (let k = 1; k < 4; k++) g.lineTo(lerp(b[0], a[0], k / 4), lerp(b[1], a[1], k / 4) + (k % 2 ? 12 : -1) * U);
			g.lineTo(a[0], a[1]);
			g.closePath();
			g.fillStyle = o.snow;
			g.fill();
			g.fillStyle = "rgba(120,150,200,.25)";
			g.beginPath();
			g.moveTo(p[0], p[1] - 4 * U);
			g.lineTo(b[0], b[1]);
			g.lineTo(lerp(b[0], a[0], .3), lerp(b[1], a[1], .3) + 10 * U);
			g.closePath();
			g.fill();
		}
	}
	g.restore();
}
function hills(f, o) {
	const { g, U, Y, W, H } = f;
	const fy = (x) => Y(o.y0 + o.a1 * Math.sin(x / U / o.l1 + o.p1) + o.a2 * Math.sin(x / U / o.l2 + o.p2));
	const path = new Path2D();
	path.moveTo(-10, H);
	for (let x = -10; x <= W + 10; x += 6) path.lineTo(x, fy(x));
	path.lineTo(W + 10, H);
	path.closePath();
	const gr = g.createLinearGradient(0, Y(o.y0 - o.a1 - o.a2), 0, Y(o.y0 + 220));
	gr.addColorStop(0, o.top);
	gr.addColorStop(1, o.bot);
	g.fillStyle = gr;
	g.fill(path);
	if (o.rim) {
		g.save();
		g.clip(path);
		g.beginPath();
		for (let x = -10; x <= W + 10; x += 6) g.lineTo(x, fy(x) + 3 * U);
		g.strokeStyle = o.rim;
		g.lineWidth = 7 * U;
		g.globalAlpha = .55;
		g.stroke();
		g.restore();
	}
	return fy;
}
function pine(g, x, y, s, c1, c2, snow) {
	g.save();
	g.translate(x, y);
	g.scale(s, s);
	g.fillStyle = "#5b3b24";
	g.fillRect(-4, -16, 8, 18);
	for (const [by, hw, ht] of [
		[
			-12,
			34,
			42
		],
		[
			-38,
			28,
			38
		],
		[
			-62,
			20,
			34
		]
	]) {
		g.beginPath();
		g.moveTo(-hw, by);
		g.quadraticCurveTo(0, by + 7, hw, by);
		g.lineTo(0, by - ht);
		g.closePath();
		g.fillStyle = c1;
		g.fill();
		g.beginPath();
		g.moveTo(-hw, by);
		g.quadraticCurveTo(-hw * .5, by + 5, 0, by + 6);
		g.lineTo(0, by - ht);
		g.closePath();
		g.fillStyle = c2;
		g.fill();
		if (snow) {
			g.beginPath();
			g.moveTo(-hw * .5, by - ht * .5);
			g.lineTo(0, by - ht);
			g.lineTo(hw * .5, by - ht * .5);
			g.quadraticCurveTo(hw * .25, by - ht * .38, 0, by - ht * .48);
			g.quadraticCurveTo(-hw * .25, by - ht * .38, -hw * .5, by - ht * .5);
			g.fillStyle = snow;
			g.fill();
		}
	}
	g.restore();
}
function roundTree(g, x, y, s, c1, c2) {
	g.save();
	g.translate(x, y);
	g.scale(s, s);
	g.fillStyle = "#6b4428";
	g.fillRect(-4, -32, 8, 34);
	const blobs = [
		[
			0,
			-54,
			26
		],
		[
			-19,
			-40,
			18
		],
		[
			19,
			-41,
			19
		],
		[
			2,
			-74,
			18
		]
	];
	g.fillStyle = c1;
	for (const [bx, by, r] of blobs) {
		g.beginPath();
		g.arc(bx, by, r, 0, TAU);
		g.fill();
	}
	g.fillStyle = c2;
	for (const [bx, by, r] of blobs) {
		g.beginPath();
		g.arc(bx - r * .25, by - r * .28, r * .6, 0, TAU);
		g.fill();
	}
	g.restore();
}
function cactus(g, x, y, s, c1, c2) {
	g.save();
	g.translate(x, y);
	g.scale(s, s);
	g.lineCap = "round";
	g.lineJoin = "round";
	g.strokeStyle = c1;
	g.lineWidth = 17;
	g.beginPath();
	g.moveTo(0, 0);
	g.lineTo(0, -64);
	g.stroke();
	g.lineWidth = 11;
	g.beginPath();
	g.moveTo(0, -28);
	g.lineTo(-17, -28);
	g.lineTo(-17, -48);
	g.stroke();
	g.beginPath();
	g.moveTo(0, -38);
	g.lineTo(16, -38);
	g.lineTo(16, -56);
	g.stroke();
	g.strokeStyle = c2;
	g.lineWidth = 4;
	g.beginPath();
	g.moveTo(-3, -4);
	g.lineTo(-3, -62);
	g.moveTo(-19, -31);
	g.lineTo(-19, -47);
	g.moveTo(14, -41);
	g.lineTo(14, -55);
	g.stroke();
	g.restore();
}
function skyline(f, r, o) {
	const { g, U, Y, W, H } = f;
	let x = -20;
	while (x < W + 20) {
		const bw = (o.wMin + r() * (o.wMax - o.wMin)) * U, bh = o.hMin + r() * (o.hMax - o.hMin);
		const top = Y(o.base - bh);
		g.fillStyle = o.c;
		g.fillRect(x, top, bw, H - top);
		if (o.c2) {
			g.fillStyle = o.c2;
			g.fillRect(x, top, Math.max(3, bw * .16), H - top);
		}
		if (r() < .35) {
			g.fillStyle = o.c;
			g.fillRect(x + bw * .25, top - 16 * U, bw * .35, 16 * U);
		}
		if (r() < .3) {
			g.strokeStyle = o.c;
			g.lineWidth = 3 * U;
			g.beginPath();
			g.moveTo(x + bw * .72, top);
			g.lineTo(x + bw * .72, top - 36 * U);
			g.stroke();
		}
		if (o.detail && r() < .22) {
			const tx = x + bw * .45;
			g.strokeStyle = o.c;
			g.lineWidth = 3 * U;
			g.beginPath();
			g.moveTo(tx + 3 * U, top);
			g.lineTo(tx + 3 * U, top - 18 * U);
			g.moveTo(tx + 23 * U, top);
			g.lineTo(tx + 23 * U, top - 18 * U);
			g.stroke();
			g.fillStyle = o.c;
			rr(g, tx, top - 42 * U, 26 * U, 26 * U, 5 * U);
			g.fill();
			g.beginPath();
			g.moveTo(tx - 2 * U, top - 42 * U);
			g.lineTo(tx + 13 * U, top - 54 * U);
			g.lineTo(tx + 28 * U, top - 42 * U);
			g.fill();
		}
		const cols = Math.floor((bw - 12 * U) / (o.wx * U));
		for (let wy = top + 14 * U; wy < Y(o.base) - 10 * U; wy += o.wy * U) for (let i = 0; i < cols; i++) if (r() < o.lit) {
			g.fillStyle = o.win;
			g.globalAlpha = .45 + r() * .55;
			g.fillRect(x + 8 * U + i * o.wx * U, wy, o.ww * U, o.wh * U);
			g.globalAlpha = 1;
		}
		x += bw + (r() < .3 ? r() * 24 * U : 0);
	}
}
function mesa(f, x, wd, ht, base, c1, c2) {
	const { g, U, Y, H } = f;
	const top = Y(base - ht), b = Y(base);
	const p = new Path2D();
	p.moveTo(x, H);
	p.lineTo(x + 10 * U, top + 30 * U);
	p.lineTo(x + 22 * U, top + 4 * U);
	p.quadraticCurveTo(x + 26 * U, top, x + 34 * U, top);
	p.lineTo(x + wd - 36 * U, top);
	p.quadraticCurveTo(x + wd - 26 * U, top, x + wd - 20 * U, top + 8 * U);
	p.lineTo(x + wd - 8 * U, top + 36 * U);
	p.lineTo(x + wd, H);
	p.closePath();
	const gr = g.createLinearGradient(0, top, 0, b + 60 * U);
	gr.addColorStop(0, c1);
	gr.addColorStop(1, c2);
	g.fillStyle = gr;
	g.fill(p);
	g.save();
	g.clip(p);
	g.fillStyle = "rgba(120,50,20,.13)";
	const hpx = b - top;
	for (let k = .22; k < 1; k += .2) g.fillRect(x, top + hpx * k, wd, hpx * .07);
	g.fillStyle = "rgba(255,240,220,.25)";
	g.fillRect(x, top, wd, 4 * U);
	g.fillStyle = "rgba(90,30,10,.16)";
	g.beginPath();
	g.moveTo(x + wd * .68, top);
	g.lineTo(x + wd, top);
	g.lineTo(x + wd, H);
	g.lineTo(x + wd * .6, H);
	g.closePath();
	g.fill();
	g.restore();
}
function haze(f, w, from, to, alpha) {
	const { g, Y, W, H } = f;
	g.save();
	g.globalCompositeOperation = "source-atop";
	const hz = g.createLinearGradient(0, Y(from), 0, Y(to));
	hz.addColorStop(0, "rgba(255,255,255,0)");
	hz.addColorStop(1, w.haze);
	g.globalAlpha = alpha;
	g.fillStyle = hz;
	g.fillRect(0, 0, W, H);
	g.restore();
}
function paintFar(L, w, world) {
	const { c, f } = layer(L);
	const r = rng(w.seed);
	if (world === "forest" || world === "snow") {
		peaks(f, r, {
			y0: 470,
			amp: 300,
			step: 150,
			top: w.farBack[0],
			bot: w.farBack[1],
			snow: w.snowcap,
			shade: .08
		});
		peaks(f, r, {
			y0: 545,
			amp: 220,
			step: 120,
			top: w.farFront[0],
			bot: w.farFront[1],
			snow: world === "snow" ? "#ffffff" : null,
			shade: .12
		});
	} else if (world === "desert") {
		hills(f, {
			y0: 560,
			a1: 16,
			l1: 170,
			p1: 1,
			a2: 8,
			l2: 60,
			p2: 2,
			top: w.farBack[0],
			bot: w.farBack[1],
			rim: null
		});
		let x = 20 * f.U;
		while (x < f.W) {
			const wd = (150 + r() * 170) * f.U, ht = 160 + r() * 150;
			mesa(f, x, wd, ht, 600, w.farFront[1], w.farFront[0]);
			x += wd + (120 + r() * 220) * f.U;
		}
	} else {
		skyline(f, r, {
			base: 600,
			wMin: 50,
			wMax: 110,
			hMin: 200,
			hMax: 420,
			c: w.farBack[0],
			win: "#ffd9a0",
			lit: .18,
			wx: 12,
			wy: 16,
			ww: 5,
			wh: 7
		});
		skyline(f, r, {
			base: 640,
			wMin: 60,
			wMax: 120,
			hMin: 140,
			hMax: 320,
			c: w.farFront[0],
			win: "#ffd9a0",
			lit: .25,
			wx: 12,
			wy: 16,
			ww: 5,
			wh: 7
		});
	}
	haze(f, w, 360, 700, .6);
	return c;
}
function paintMid(L, w, world) {
	const { c, f } = layer(L);
	const r = rng(w.seed + 7);
	if (world === "city") skyline(f, r, {
		base: 690,
		wMin: 70,
		wMax: 150,
		hMin: 90,
		hMax: 260,
		c: w.hill[0],
		c2: w.hill[1],
		win: "#ffd98a",
		lit: .42,
		detail: true,
		wx: 18,
		wy: 22,
		ww: 8,
		wh: 10
	});
	else {
		const fy = hills(f, {
			y0: world === "desert" ? 620 : 610,
			a1: 28,
			l1: 210,
			p1: r() * 6,
			a2: 14,
			l2: 90,
			p2: r() * 6,
			top: w.hill[1],
			bot: w.hill[0],
			rim: world === "snow" ? "#ffffff" : "rgba(255,255,255,.5)"
		});
		let x = -20;
		while (x < f.W + 20) {
			x += (world === "desert" ? 120 + r() * 160 : 34 + r() * 70) * f.U;
			const y = fy(x) + 6 * f.U, sc = (.75 + r() * .5) * f.U;
			if (world === "forest") {
				if (r() < .55) pine(f.g, x, y, sc, w.treeA, w.treeB, null);
				else roundTree(f.g, x, y, sc, w.treeA, w.treeB);
			} else if (world === "snow") pine(f.g, x, y, sc, w.treeA, w.treeB, "#ffffff");
			else cactus(f.g, x, y, sc, w.treeA, w.treeB);
		}
	}
	haze(f, w, 460, 820, .3);
	return c;
}
/** The corners' soft darkening, plus a haze over the scenery beyond the field's sides (the land ends there). Drawn live. */
function makeOverlay(L, w) {
	const probe = ctx2d(mk(1, 1));
	const cx = L.cw / 2, cy = L.ch * .45;
	const rg = probe.createRadialGradient(cx, cy, Math.min(L.cw, L.ch) * .45, cx, cy, Math.hypot(L.cw, L.ch) * .62);
	rg.addColorStop(0, "rgba(0,0,0,0)");
	rg.addColorStop(1, w.moon ? "rgba(15,0,35,.34)" : "rgba(40,25,10,.2)");
	const x0 = L.ox, x1 = L.ox + 960 * L.s;
	const sides = [];
	for (const [from, to] of [[x0, 0], [x1, L.cw]]) {
		if (Math.abs(to - from) < 1) continue;
		const lg = probe.createLinearGradient(from, 0, to, 0);
		lg.addColorStop(0, w.moon ? "rgba(20,10,40,.28)" : "rgba(30,40,60,.16)");
		lg.addColorStop(1, w.moon ? "rgba(20,10,40,.4)" : "rgba(30,40,60,.3)");
		sides.push([
			lg,
			Math.min(from, to),
			Math.abs(to - from)
		]);
	}
	return (g) => {
		for (const [lg, x, wd] of sides) {
			g.fillStyle = lg;
			g.fillRect(x, 0, wd, L.ch);
		}
		g.fillStyle = rg;
		g.fillRect(0, 0, L.cw, L.ch);
	};
}
/** A fluffy cloud, `w` CSS px wide. */
function cloudSprite(ratio, seed, c1, c2, w) {
	const r = rng(seed), h = w * .56;
	const c = mk(w * ratio, h * ratio), g = ctx2d(c);
	g.scale(ratio, ratio);
	const n = 5 + Math.floor(r() * 3);
	const puffs = [];
	for (let i = 0; i < n; i++) {
		const t = i / (n - 1);
		const pr = h * (.2 + .17 * r()) * (1 - Math.abs(t - .5) * .9);
		puffs.push([
			w * .14 + w * .72 * t,
			h * .6 - pr * .55 - r() * h * .07,
			pr
		]);
	}
	const base = h * .74;
	g.fillStyle = c2;
	for (const p of puffs) {
		g.beginPath();
		g.arc(p[0], p[1], p[2], 0, TAU);
		g.fill();
	}
	rr(g, w * .1, base - h * .22, w * .8, h * .22, h * .11);
	g.fill();
	g.save();
	g.beginPath();
	g.rect(0, 0, w, base - h * .08);
	g.clip();
	g.fillStyle = c1;
	for (const p of puffs) {
		g.beginPath();
		g.arc(p[0], p[1] - 2, p[2] * .96, 0, TAU);
		g.fill();
	}
	g.fillRect(w * .13, base - h * .25, w * .74, h * .1);
	g.restore();
	g.fillStyle = "rgba(255,255,255,.55)";
	for (const p of puffs) {
		g.beginPath();
		g.arc(p[0] - p[2] * .28, p[1] - p[2] * .35, p[2] * .42, 0, TAU);
		g.fill();
	}
	return {
		c,
		w,
		h
	};
}
/** A tumbleweed of radius R CSS px. */
function tumbleSprite(ratio, R) {
	const size = R * 2.4;
	const c = mk(size * ratio, size * ratio), g = ctx2d(c);
	g.scale(ratio, ratio);
	g.translate(size / 2, size / 2);
	const r = rng(5);
	g.strokeStyle = "#8a5b2a";
	g.lineWidth = Math.max(1, R * .09);
	for (let i = 0; i < 16; i++) {
		g.beginPath();
		g.arc((r() - .5) * R * .8, (r() - .5) * R * .8, R * (.35 + r() * .5), r() * TAU, r() * TAU + 2);
		g.stroke();
	}
	g.strokeStyle = "#c9965a";
	g.lineWidth = Math.max(.8, R * .06);
	for (let i = 0; i < 8; i++) {
		g.beginPath();
		g.arc((r() - .5) * R * .6, (r() - .5) * R * .6, R * (.3 + r() * .5), r() * TAU, r() * TAU + 2);
		g.stroke();
	}
	return {
		c,
		w: size,
		h: size
	};
}
//#endregion
//#region src/games/archery/art/worlds.ts
var WORLDS = {
	forest: {
		seed: 11,
		sky: [
			"#58b3ec",
			"#a6dbf6",
			"#ffe8c0"
		],
		sun: {
			x: .8,
			y: .16,
			r: 34,
			c: "#fff6c2",
			glow: "rgba(255,240,170,.6)",
			rays: "rgba(255,250,220,.15)"
		},
		moon: null,
		farBack: ["#a3c7e6", "#cfe3f2"],
		farFront: ["#7ea9d3", "#a7c6e3"],
		haze: "#e5f2fa",
		snowcap: "#f4f9ff",
		hill: ["#4f9a45", "#8fcd6c"],
		treeA: "#2c7543",
		treeB: "#47a05c",
		soil: ["#b0927a", "#4a3832"],
		strata: "#5e4a3e",
		surf: "#5cbf45",
		surf2: "#a6e86f",
		surfShade: "#2f6a2a",
		pebble: ["#6a4224", "#cf9b68"],
		dust: ["#f1dfbd", "#c9a677"],
		cloud: ["#ffffff", "#cfe2f2"],
		weather: "leaves",
		hitWord: "THUD!",
		scar: "#4a2e1e"
	},
	desert: {
		seed: 23,
		sky: [
			"#3f9fdc",
			"#93d0ee",
			"#ffdc9c"
		],
		sun: {
			x: .78,
			y: .17,
			r: 44,
			c: "#fff3b8",
			glow: "rgba(255,196,90,.55)",
			rays: "rgba(255,230,170,.15)"
		},
		moon: null,
		farBack: ["#ebbe95", "#f6dbbb"],
		farFront: ["#d58f5c", "#ebb07e"],
		haze: "#ffe8c6",
		snowcap: null,
		hill: ["#e09d4f", "#f8d08c"],
		treeA: "#3e8a4e",
		treeB: "#62b36b",
		soil: ["#e8a466", "#873e20"],
		strata: "#a9542a",
		surf: "#f6cf7c",
		surf2: "#fff0c4",
		surfShade: "#b7783a",
		pebble: ["#a65e2a", "#f8d49a"],
		dust: ["#fbe7c2", "#ddb176"],
		cloud: ["#fffaf0", "#f0d6b8"],
		weather: "sand",
		hitWord: "POOF!",
		scar: "#7a3a1c"
	},
	snow: {
		seed: 37,
		sky: [
			"#5594d4",
			"#a7d0f1",
			"#f0f8ff"
		],
		sun: {
			x: .2,
			y: .15,
			r: 28,
			c: "#ffffff",
			glow: "rgba(255,255,255,.75)",
			rays: null
		},
		moon: null,
		farBack: ["#b7cee8", "#dae8f6"],
		farFront: ["#90b0d8", "#b9cfea"],
		haze: "#ecf5ff",
		snowcap: "#ffffff",
		hill: ["#c8dcf0", "#f7fbff"],
		treeA: "#2a5a70",
		treeB: "#41808f",
		soil: ["#a9bbd1", "#3d5072"],
		strata: "#6f84a3",
		surf: "#ffffff",
		surf2: "#ffffff",
		surfShade: "#7ea6d6",
		pebble: ["#5b80aa", "#e6f3ff"],
		dust: ["#ffffff", "#cfe2f4"],
		cloud: ["#ffffff", "#d5e2f0"],
		weather: "snow",
		hitWord: "FLUMP!",
		scar: "#34466a"
	},
	city: {
		seed: 53,
		sky: [
			"#2b285e",
			"#94578f",
			"#ffb077"
		],
		sun: null,
		moon: {
			x: .84,
			y: .15,
			r: 24
		},
		farBack: ["#6f5c9f", "#8a74b0"],
		farFront: ["#4f4384", "#62529a"],
		haze: "#e7a28c",
		snowcap: null,
		hill: ["#3a3160", "#4c4178"],
		treeA: "#2c5a46",
		treeB: "#3d7a5a",
		soil: ["#b06a50", "#4a2630"],
		strata: "#7e3e30",
		surf: "#b8b0c8",
		surf2: "#e6e0f0",
		surfShade: "#4a3a52",
		pebble: ["#7a3a33", "#e6a184"],
		dust: ["#f6e1d3", "#c9a29a"],
		cloud: ["#f6c1c4", "#b985a6"],
		weather: "city",
		hitWord: "THWACK!",
		scar: "#3a1c22"
	}
};
//#endregion
//#region src/games/archery/HomeScene.tsx
/**
* The home screen's picture (the pupil's drawing: an archer on a rock, drawing a big bow): the world's own sky, far
* mountains and hills from the fight art, a rock in front, your archer drawing the bow and loosing an arrow at a target,
* again and again. It fills the screen behind the buttons. With less motion it's a still picture (bow drawn).
*/
/** Seconds in one shot: draw, hold, fly, stuck in the target. */
var CYCLE = 4.2;
/** The archer and the target stand on the screen itself (not the backdrop's field), in a space kept clear above Play:
* the archer's feet at HERO_AT of the width and height, the target at TARGET_X of the width. */
var HERO_AT = {
	x: .3,
	y: .6
};
var TARGET_X = .7;
/** Where they stand, in the foreground's own units (the archer's feet at 0, 0). */
var HERO = {
	x: 0,
	y: 0
};
var K = .95;
function homeLayout(cw, ch, ratio) {
	const s = Math.max(cw / 960, ch / 540);
	return {
		cw,
		ch,
		ratio,
		s,
		ox: (cw - 960 * s) / 2,
		oy: ch - 540 * s,
		below: 40,
		insets: {
			top: 0,
			right: 0,
			bottom: 0,
			left: 0
		}
	};
}
function drawRock(g, top, side) {
	g.save();
	g.translate(-340, -452);
	g.beginPath();
	g.moveTo(170, 560);
	g.lineTo(200, 480);
	g.lineTo(250, 458);
	g.lineTo(300, 452);
	g.lineTo(380, 452);
	g.lineTo(430, 462);
	g.lineTo(470, 500);
	g.lineTo(500, 560);
	g.closePath();
	const gr = g.createLinearGradient(0, 450, 0, 560);
	gr.addColorStop(0, top);
	gr.addColorStop(1, side);
	g.fillStyle = gr;
	g.fill();
	g.lineWidth = 3;
	g.strokeStyle = OL$1;
	g.stroke();
	g.strokeStyle = "rgba(30,20,10,.35)";
	g.lineWidth = 2;
	g.beginPath();
	g.moveTo(260, 470);
	g.lineTo(285, 505);
	g.lineTo(275, 540);
	g.moveTo(400, 470);
	g.lineTo(420, 500);
	g.stroke();
	g.strokeStyle = "rgba(255,255,255,.35)";
	g.lineWidth = 3;
	g.beginPath();
	g.moveTo(252, 460);
	g.lineTo(300, 455);
	g.lineTo(378, 455);
	g.stroke();
	g.restore();
}
function drawTarget(g, TARGET, wobble) {
	g.save();
	g.translate(TARGET.x, TARGET.y);
	g.fillStyle = "#8a5a34";
	g.fillRect(-4, -10, 8, 80);
	g.strokeStyle = OL$1;
	g.lineWidth = 2;
	g.strokeRect(-4, -10, 8, 80);
	g.rotate(wobble * .06);
	for (const [r, c] of [
		[34, "#ffffff"],
		[27, "#2a2a35"],
		[21, "#2f80ed"],
		[14, "#e53935"],
		[7, "#ffd23f"]
	]) {
		g.beginPath();
		g.arc(0, -40, r, 0, TAU);
		g.fillStyle = c;
		g.fill();
	}
	g.beginPath();
	g.arc(0, -40, 34, 0, TAU);
	g.lineWidth = 3;
	g.strokeStyle = OL$1;
	g.stroke();
	g.restore();
}
/**
* Simpler graphics (the player's setting, or by itself when frames are slow for a second or so, as in a fight): a
* lower pixel density, and at the second step a little lower still, with the loop at about 30 frames a second.
*/
function HomeScene({ world = "forest", bow = "starter", lessMotion, simple = false }) {
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const canvas = ref.current;
		if (!canvas) return;
		let g = null;
		try {
			g = canvas.getContext("2d");
		} catch {
			g = null;
		}
		if (!g || typeof requestAnimationFrame !== "function") return;
		const ctx = g;
		const pal = WORLDS[world];
		let L = null;
		let back = null;
		let raf = 0;
		let gone = false;
		const start = performance.now();
		let level = simple ? 1 : 0;
		let slowSwitches = 0;
		let last = 0, windowAt = 0, windowFrames = 0, windowSlow = 0, fpsFrames = 0, fpsAt = start, fps = 0;
		if (new URLSearchParams(window.location.search).has("debug")) window.__archeryHomeStats = () => ({
			fps,
			level,
			slowSwitches,
			ratio: L?.ratio ?? 0
		});
		const fig = {
			kind: "hero",
			dir: 1,
			aim: 14,
			draw: 0,
			hasArrow: true,
			arrowLook: "arrow",
			hitT: 0,
			squash: 0,
			stringWob: 0,
			blinkFor: 0,
			dizzy: 0,
			koT: -1,
			cheer: 0,
			bow
		};
		function build() {
			const r = canvas.getBoundingClientRect();
			const d = window.devicePixelRatio || 1;
			const ratio = level === 0 ? Math.min(1.5, d) : level === 1 ? Math.min(1, d) : Math.min(1, d) * .75;
			const cw = Math.max(1, r.width), ch = Math.max(1, r.height);
			canvas.width = Math.round(cw * ratio);
			canvas.height = Math.round(ch * ratio);
			L = homeLayout(cw, ch, ratio);
			back = document.createElement("canvas");
			back.width = canvas.width;
			back.height = canvas.height;
			const bg = back.getContext("2d");
			if (!bg) return;
			bg.setTransform(ratio, 0, 0, ratio, 0, 0);
			makeSky(L, pal)(bg);
			const far = paintFar(L, pal, world);
			const mid = paintMid(L, pal, world);
			bg.drawImage(far, -50, -40, far.width / ratio, far.height / ratio);
			bg.drawImage(mid, -50, -40, mid.width / ratio, mid.height / ratio);
		}
		/** Counts slow frames (after the first second): most of 60 slow steps the graphics down, as the fight does. */
		function measure(now) {
			const interval = last ? now - last : 16;
			last = now;
			fpsFrames++;
			if (now - fpsAt >= 1e3) {
				fps = Math.round(fpsFrames * 1e3 / (now - fpsAt));
				fpsFrames = 0;
				fpsAt = now;
			}
			if (now - start < 1e3 || document.hidden) return;
			if (!windowFrames) windowAt = now;
			windowFrames++;
			if (interval > (level === 2 ? 70 : 40)) windowSlow++;
			if (windowFrames >= 60 || windowFrames >= 8 && now - windowAt >= 2e3) {
				if (windowSlow > windowFrames * .6 && level < 2) {
					level++;
					slowSwitches++;
					build();
				}
				windowFrames = 0;
				windowSlow = 0;
			}
		}
		function frame(now) {
			if (gone || !L || !back) return;
			if (!lessMotion) {
				if (level === 2 && last && now - last < 28) {
					raf = requestAnimationFrame(frame);
					return;
				}
				measure(now);
			}
			const t = lessMotion ? 1.6 : (now - start) / 1e3;
			const c = t % CYCLE;
			ctx.setTransform(1, 0, 0, 1, 0, 0);
			ctx.drawImage(back, 0, 0);
			const u = clamp$2(Math.min(L.cw / 960, L.ch / 540) * 1.15, .45, 1.8);
			ctx.setTransform(L.ratio * u, 0, 0, L.ratio * u, L.ratio * L.cw * HERO_AT.x, L.ratio * L.ch * HERO_AT.y);
			const TARGET = {
				x: L.cw * (TARGET_X - HERO_AT.x) / u,
				y: 18
			};
			drawRock(ctx, pal.surf, pal.soil[1] ?? "#4a3832");
			const flying = c >= 1.9 && c < 2.45;
			const stuck = c >= 2.45;
			fig.draw = c < 1.4 ? ease(c / 1.4) : c < 1.9 ? 1 : 0;
			fig.hasArrow = !flying && !stuck;
			fig.stringWob = c >= 1.9 && c < 2.4 ? 1 - (c - 1.9) / .5 : 0;
			fig.cheer = stuck && c > 2.7 ? 1 : 0;
			const hit = stuck ? Math.max(0, 1 - (c - 2.45) * 4) : 0;
			drawTarget(ctx, TARGET, Math.sin((c - 2.45) * 30) * hit);
			ctx.save();
			ctx.translate(HERO.x, HERO.y);
			drawFigure(ctx, fig, t, K, false, 0);
			ctx.restore();
			if (flying || stuck) {
				const k = flying ? (c - 1.9) / .55 : 1;
				const hx = HERO.x + 40, hy = HERO.y - 55;
				const tx = TARGET.x - 6, ty = TARGET.y - 40;
				const x = lerp(hx, tx, k);
				const y = lerp(hy, ty, k) - Math.sin(k * Math.PI) * 60;
				const dx = tx - hx, dy = ty - hy - Math.cos(k * Math.PI) * 60 * Math.PI;
				ctx.save();
				ctx.translate(x, y);
				ctx.rotate(Math.atan2(dy, dx));
				ctx.scale(.5, .5);
				arrowShape(ctx, -62, "arrow");
				ctx.restore();
				if (flying) {
					ctx.strokeStyle = "rgba(255,255,255,.6)";
					ctx.lineWidth = 2;
					ctx.beginPath();
					const k0 = clamp$2(k - .25, 0, 1);
					ctx.moveTo(lerp(hx, tx, k0), lerp(hy, ty, k0) - Math.sin(k0 * Math.PI) * 60);
					ctx.lineTo(x, y);
					ctx.stroke();
				}
			}
			if (!lessMotion) raf = requestAnimationFrame(frame);
		}
		build();
		raf = requestAnimationFrame(frame);
		const onResize = () => {
			build();
			if (lessMotion) raf = requestAnimationFrame(frame);
		};
		const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(onResize);
		observer?.observe(canvas);
		return () => {
			gone = true;
			cancelAnimationFrame(raf);
			observer?.disconnect();
		};
	}, [
		world,
		bow,
		lessMotion,
		simple
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref,
		className: "ar-home__scene",
		"aria-hidden": "true"
	});
}
//#endregion
//#region src/games/archery/HomeScreen.tsx
/**
* The home screen, in the pupil's own layout (docs/ARCHERY-PLAN.md, section 1): the title banner at the top, the coins
* top right, the four world buttons around the archer on a rock, a big Play button, and along the bottom More Bows,
* Armory and the speed round ("Earn coins: speed round", with something to save up for under it, or the pupil's words:
* "Maths to get better").
*/
var WORLD_ICONS = {
	forest: "M12 2 4 12h4l-5 6h7v4h4v-4h7l-5-6h4z",
	desert: "M10 22V5a2 2 0 0 1 4 0v17zM14 12h3V8a1.5 1.5 0 0 1 3 0v6a2 2 0 0 1-2 2h-4zM10 14H7a2 2 0 0 1-2-2V9a1.5 1.5 0 0 1 3 0v2h2z",
	snow: "M11 2h2v7.3l6.3-3.6 1 1.7L14 11l6.3 3.6-1 1.7L13 12.7V22h-2v-9.3l-6.3 3.6-1-1.7L10 11 3.7 7.4l1-1.7L11 9.3z",
	city: "M2 22V11h5V6h6v6h3V3h6v19z"
};
function HomeScreen({ coins, goal, world, bow, lessMotion, simple = false, onPlay, onWorld, onArmory, onBows, onSpeed, onHowTo, onExit, onClassmate }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus({ preventScroll: true }), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ar-home",
		"aria-labelledby": "ar-home-title",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HomeScene, {
			world,
			bow,
			lessMotion,
			simple
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ar-home__ui",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ar-home__top",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ar-home__corner",
							children: [onExit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--light ar-btn",
								"data-key": "esc",
								onClick: onExit,
								children: "Leave"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--light ar-btn",
								onClick: onHowTo,
								children: "How to play"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							id: "ar-home-title",
							ref: heading,
							tabIndex: -1,
							className: "ar-banner",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Archery" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Challenge" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "ar-home__corner ar-home__corner--right",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoinCount, {
								coins,
								onEarn: onSpeed
							})
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "ar-home__worlds",
					role: "group",
					"aria-label": "Pick a world to fight in",
					children: WORLD_IDS.map((w, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: `button button--play ar-btn ar-chunky ar-chunky--${w}`,
						"data-key": String(i + 1),
						onClick: () => onWorld(w),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: String(i + 1) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
								viewBox: "0 0 24 24",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
									d: WORLD_ICONS[w],
									fill: "#fff"
								})
							}),
							WORLD_NAMES[w]
						]
					}, w))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ar-home__go",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "button button--play ar-btn ar-chunky ar-chunky--play",
						"data-key": "enter",
						onClick: onPlay,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
							viewBox: "0 0 24 24",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M3 13h13l-3 3 1.5 1.5L21 12l-6.5-5.5L13 8l3 3H3z",
								fill: "#fff"
							})
						}), "Play"]
					}), onClassmate && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "button button--play ar-btn ar-chunky ar-chunky--mates",
						onClick: onClassmate,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
							viewBox: "0 0 24 24",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M8 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM1 20c0-3.5 3-6 7-6s7 2.5 7 6zm14.5 0c0-2-.7-3.8-2-5.1.8-.3 1.6-.4 2.5-.4 3.6 0 7 2.1 7 5.5z",
								fill: "#fff"
							})
						}), "Challenge a classmate"]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ar-home__bottom",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--play ar-btn ar-chunky ar-chunky--bows",
							onClick: onBows,
							children: "More Bows"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--play ar-btn ar-chunky ar-chunky--armory",
							onClick: onArmory,
							children: "Armory"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--play ar-btn ar-chunky ar-chunky--speed",
							onClick: onSpeed,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Earn coins: speed round", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: goal ?? "Maths to get better" })] })
						})
					]
				})
			]
		})]
	});
}
//#endregion
//#region src/games/archery/HowToPlay.tsx
/**
* How to play. Every number comes from the game's own rules, so changing a number changes this page.
*/
function HowToPlay({ onBack }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ar-page ar-how",
		"aria-labelledby": "ar-how-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ar-page__head",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "ar-how-title",
					ref: heading,
					tabIndex: -1,
					children: "How to play"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light ar-btn",
					"data-key": "enter esc",
					onClick: onBack,
					children: "Back"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Fights" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"Take turns with the bot. Set your ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "angle" }),
					" and ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "power" }),
					", then Shoot. There's no aiming line: watch where your arrow lands, and change the numbers a bit. The wind pushes arrows; it stays the same all round."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"Each archer has ",
					100,
					" health in every round. At 0 you pop! First to win ",
					2,
					" rounds wins the fight."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"No single arrow can take more than ",
					70,
					" from you, so one lucky shot never ends a round."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Keys: ← → angle, ↑ ↓ power (Shift for 5 at a time), space to shoot. On a touch screen, drag back from your archer like pulling a bowstring." })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Fights against friends" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Challenge a friend" }), " shows who at school has the game open, your class first. Pick a world and challenge them; they can say yes or no."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"You both pack your quivers, then it's ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "one round" }),
					": win it to win the fight. Whoever did more maths brings better gear!"
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"Each turn has ",
					DUEL_TURN_MS / 1e3,
					" seconds. If the time runs out, that turn is missed. Miss ",
					3,
					" in a row and the fight stops."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Leaving part-way lets the other player win, and nobody gets points." })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "The worlds" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: WORLD_IDS.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [WORLD_NAMES[w], ":"] }),
				" ",
				WORLD_HINTS[w]
			] }, w)) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Coins come from maths" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Supply chest:" }),
					" before every bot fight, ",
					3,
					" questions for ",
					10,
					" coins each, to spend as you pack."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Loot chest:" }),
					" after every fight, ",
					3,
					" questions (",
					10,
					" seconds each). Each right answer earns ",
					20,
					" coins if you won, ",
					10,
					" if you didn't."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Restock:" }),
					" between rounds of a bot fight, ",
					3,
					" quick questions for ",
					10,
					" coins each."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Speed round:" }),
					" ",
					10,
					" questions from your maths. The first has ",
					10,
					" seconds, the next 9, and so on down to ",
					5,
					". ",
					10,
					" coins for each one right in time."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"Get ",
					3,
					" or more right in a row and each one earns ",
					5,
					" extra. A wrong answer just moves on."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"Maths can earn up to ",
					600,
					" coins a day. After that you can still practise."
				] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "The Armory" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"Spend coins on special arrows, helpers, shields and bows. You can carry ",
					5,
					" of each arrow or helper."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"Spending raises your Armory level and opens more of the shop (level 5 at ",
					LEVEL_SPEND[LEVEL_SPEND.length - 1],
					" coins spent)."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Pack what you want before each fight. Anything you don't use comes back." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"An Apple gives +",
					15,
					" health. An Umbrella opens by itself when you fall."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"The ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Glass Arrow" }),
					": its shards stick in them. On their next turn they must hit you back, or they pop! Hitting back breaks the shards (they still sting for ",
					12,
					")."
				] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Points" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"Finish a fight against a bot: ",
					2,
					" points (",
					3,
					" if you win). Against a friend: ",
					3,
					" points (",
					4,
					" if you win)."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"Get ",
					5,
					" or more right in a speed round: ",
					1,
					" point."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					"A New Season starts everyone again with ",
					100,
					" coins and no gear."
				] })
			] })
		]
	});
}
//#endregion
//#region src/games/archery/LootArt.tsx
/**
* Pictures for the maths over a fight (docs/ARCHERY-QUESTIONS-PLAN.md), in the game's own style (thick dark outlines,
* warm wood): a loot chest whose lid opens wider and fills with more coins for each right answer, and a quiver that
* fills with arrows for a restock. Decorative: the words beside them say the same thing.
*/
var OL = "#2a1c14";
/** A loot chest. `filled` right answers so far (0 = shut), out of `of`. */
function LootChest({ filled, of }) {
	const open = Math.min(1, filled / Math.max(1, of));
	const lid = 32 * open;
	const coins = Array.from({ length: Math.min(filled * 3, 9) }, (_, i) => i);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "ar-loot",
		viewBox: "0 -12 120 112",
		width: "120",
		height: "112",
		"aria-hidden": "true",
		children: [
			filled > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "60",
				cy: "52",
				rx: 30 + 14 * open,
				ry: 14 + 8 * open,
				fill: "#fff3a6",
				opacity: .35 + .4 * open
			}),
			coins.map((i) => {
				const x = 34 + i % 5 * 13 + (i >= 5 ? 6 : 0);
				const y = 56 - Math.floor(i / 5) * 8 - i % 2 * 3;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
					cx: x,
					cy: y,
					rx: "7",
					ry: "5",
					fill: "#ffd23f",
					stroke: OL,
					strokeWidth: "2"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
					cx: x,
					cy: y - 1,
					rx: "3",
					ry: "2",
					fill: "#fff4b0"
				})] }, i);
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "22",
				y: "56",
				width: "76",
				height: "36",
				rx: "5",
				fill: "#a8612a",
				stroke: OL,
				strokeWidth: "3.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "22",
				y: "66",
				width: "76",
				height: "6",
				fill: "#7a3f17"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "34",
				y: "56",
				width: "8",
				height: "36",
				fill: "#d9a520",
				stroke: OL,
				strokeWidth: "2.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "78",
				y: "56",
				width: "8",
				height: "36",
				fill: "#d9a520",
				stroke: OL,
				strokeWidth: "2.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "53",
				y: "62",
				width: "14",
				height: "14",
				rx: "3",
				fill: "#ffd23f",
				stroke: OL,
				strokeWidth: "2.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "60",
				cy: "69",
				r: "2.3",
				fill: OL
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				transform: `translate(0 ${-6 * open}) rotate(${lid} 98 56)`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M22 56 V44 Q60 26 98 44 V56 Z",
					fill: "#c07a3a",
					stroke: OL,
					strokeWidth: "3.5",
					strokeLinejoin: "round"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M34 54 V38.5 M86 54 V38.5",
					stroke: "#d9a520",
					strokeWidth: "8"
				})]
			})
		]
	});
}
/** A quiver for a restock, with one more arrow for each right answer (`filled` of `of`). Arrows sit point-down, so
* their feathers stick out of the top. */
function RestockQuiver({ filled, of }) {
	const n = Math.max(0, Math.min(filled, of));
	const feathers = [
		"#e8453c",
		"#ffd23f",
		"#4aa3df",
		"#a8d860",
		"#c86bd8"
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "ar-loot",
		viewBox: "0 0 120 100",
		width: "120",
		height: "100",
		"aria-hidden": "true",
		children: [filled > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
			cx: "60",
			cy: "40",
			rx: 20 + 6 * n,
			ry: 12 + 3 * n,
			fill: "#fff3a6",
			opacity: "0.6"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
			transform: "rotate(14 60 60)",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M44 44 Q20 60 46 92",
					fill: "none",
					stroke: OL,
					strokeWidth: "7",
					strokeLinecap: "round"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M44 44 Q20 60 46 92",
					fill: "none",
					stroke: "#7a3f17",
					strokeWidth: "4",
					strokeLinecap: "round"
				}),
				Array.from({ length: n }, (_, i) => {
					const x = 52 + (i - (n - 1) / 2) * 9;
					const top = 14 + i % 2 * 5;
					const c = feathers[i % feathers.length];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: x,
							y1: top + 4,
							x2: x,
							y2: "44",
							stroke: OL,
							strokeWidth: "4",
							strokeLinecap: "round"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
							x1: x,
							y1: top + 4,
							x2: x,
							y2: "44",
							stroke: "#e9a866",
							strokeWidth: "2",
							strokeLinecap: "round"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: `M${x} ${top + 2} L${x - 6} ${top - 4} L${x - 6} ${top + 10} L${x} ${top + 16} Z`,
							fill: c,
							stroke: OL,
							strokeWidth: "2",
							strokeLinejoin: "round"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: `M${x} ${top + 2} L${x + 6} ${top - 4} L${x + 6} ${top + 10} L${x} ${top + 16} Z`,
							fill: c,
							stroke: OL,
							strokeWidth: "2",
							strokeLinejoin: "round"
						})
					] }, i);
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M36 40 H70 L66 96 H40 Z",
					fill: "#3d6b2f",
					stroke: OL,
					strokeWidth: "3.5",
					strokeLinejoin: "round"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M38 54 H68 M40 84 H66",
					stroke: "#a8d860",
					strokeWidth: "4"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					x: "33",
					y: "35",
					width: "40",
					height: "9",
					rx: "3",
					fill: "#a8612a",
					stroke: OL,
					strokeWidth: "3"
				})
			]
		})]
	});
}
//#endregion
//#region src/games/archery/SpeedRound.tsx
/**
* A question set, the only way to earn coins (docs/ARCHERY-PLAN.md, section 5, and docs/ARCHERY-QUESTIONS-PLAN.md):
*
* - the speed round (Home or the Armory): 10 questions, the first has 10 seconds, the next 9 … down to 5;
* - the loot chest after a fight: 3 questions, 10 seconds each, more coins for a win;
* - a restock between rounds of a bot fight: 3 questions, 10 seconds each.
*
* The server sends one question at a time from the pupil's maths focus and marks it. Each right answer in time earns
* coins (plus a streak bonus from the third in a row). A wrong answer moves straight on; so does running out of time.
* Every question is shown with the hub's own question box (QuestionModal).
*/
/** The question box's feedback pause, shortened: a speed round keeps moving (×0.6 of the usual). */
var FEEDBACK_SCALE = .6;
/** How long "Time's up!" shows before the next question (ms). */
var TIMEOUT_PAUSE = 1400;
function SpeedRound({ api, coins, coinsLeft, set = { kind: "speed" }, won, onCoins, onCoinsLeft, onExit, exitLabel = "Back", timeScale = 1 }) {
	const [phase, setPhase] = (0, import_react.useState)({ kind: "intro" });
	const [earned, setEarned] = (0, import_react.useState)(0);
	const [right, setRight] = (0, import_react.useState)(0);
	const [secondsLeft, setSecondsLeft] = (0, import_react.useState)(10);
	const kind = set.kind;
	const speed = kind === "speed";
	const title = kind === "chest" ? "Loot chest" : kind === "supply" ? "Supply chest" : kind === "restock" ? "Restock" : "Speed round";
	const isChest = kind === "chest" || kind === "supply";
	const { soundOn } = useSound();
	const heading = (0, import_react.useRef)(null);
	const shownAt = (0, import_react.useRef)(0);
	const answered = (0, import_react.useRef)(false);
	const gone = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => () => {
		gone.current = true;
	}, []);
	(0, import_react.useEffect)(() => {
		if (phase.kind === "intro" || phase.kind === "done" || phase.kind === "problem") heading.current?.focus();
	}, [phase.kind]);
	async function start() {
		setPhase({ kind: "starting" });
		setEarned(0);
		setRight(0);
		const r = await api.roundStart(set);
		if (gone.current) return;
		if (!r.ok) {
			setPhase({
				kind: "problem",
				message: r.message
			});
			return;
		}
		onCoinsLeft(r.value.coinsLeft);
		ask(r.value.seed, r.value.earns, r.value.questions, r.value.perRight, {
			question: r.value.question,
			limitMs: r.value.limitMs
		});
	}
	function ask(seed, earns, total, perRight, q) {
		answered.current = false;
		shownAt.current = performance.now();
		setSecondsLeft(Math.ceil(q.limitMs / 1e3));
		setPhase({
			kind: "question",
			seed,
			earns,
			total,
			perRight,
			q
		});
	}
	(0, import_react.useEffect)(() => {
		if (phase.kind !== "question") return;
		const { seed, earns, total, perRight, q } = phase;
		const tick = window.setInterval(() => {
			const left = q.limitMs - (performance.now() - shownAt.current);
			setSecondsLeft(Math.max(0, Math.ceil(left / 1e3)));
			if (left > 0 || answered.current) return;
			answered.current = true;
			window.clearInterval(tick);
			(async () => {
				const r = await api.roundAnswer(seed, q.question.slot, null, q.limitMs);
				if (gone.current) return;
				if (!r.ok) {
					setPhase({
						kind: "problem",
						message: r.message
					});
					return;
				}
				if (soundOn) playSound("end");
				setPhase({
					kind: "timed-out",
					seed,
					earns,
					total,
					fact: factText(q.question, r.value.answer),
					next: r.value.next
				});
				window.setTimeout(() => {
					if (gone.current) return;
					if (r.value.next) ask(seed, earns, total, perRight, r.value.next);
					else finish(earns, r.value.right, total, !!r.value.point);
				}, TIMEOUT_PAUSE * timeScale);
			})();
		}, 100);
		return () => window.clearInterval(tick);
	}, [phase.kind === "question" ? phase.q.question.slot : -1, phase.kind === "question" ? phase.seed : ""]);
	function finish(earns, rightCount, total, point) {
		setPhase({
			kind: "done",
			earns,
			right: rightCount,
			total,
			point
		});
	}
	const after = (0, import_react.useRef)(null);
	async function submit(value, ms) {
		if (phase.kind !== "question") throw new Error("No question");
		if (answered.current) throw new Error("Too late: the time ran out.");
		answered.current = true;
		const { seed, q } = phase;
		const r = await api.roundAnswer(seed, q.question.slot, value, ms);
		if (!r.ok) {
			answered.current = false;
			throw new Error(r.message);
		}
		const v = r.value;
		after.current = {
			next: v.next,
			right: v.right,
			point: !!v.point
		};
		setRight(v.right);
		if (v.coins > 0) {
			setEarned((e) => e + v.coins);
			if (v.total !== void 0) onCoins(v.total);
		}
		const reward = v.coins > 0 ? `+${v.coins} coins` : v.correct && phase.earns ? "Right, but just too slow for coins" : void 0;
		return {
			correct: v.correct,
			fact: factText(q.question, v.answer),
			boxBefore: 0,
			boxAfter: 0,
			answer: v.answer,
			...reward ? { reward } : {}
		};
	}
	function done() {
		if (phase.kind !== "question") return;
		const a = after.current;
		after.current = null;
		if (!a) return;
		if (a.next) ask(phase.seed, phase.earns, phase.total, phase.perRight, a.next);
		else finish(phase.earns, a.right, phase.total, a.point);
	}
	const slot = phase.kind === "question" ? phase.q.question.slot : 0;
	const total = phase.kind === "question" || phase.kind === "timed-out" ? phase.total : setSize(kind);
	const earns = phase.kind === "question" || phase.kind === "timed-out" ? phase.earns : coinsLeft > 0;
	const perRight = phase.kind === "question" ? phase.perRight : kind === "chest" ? won ? 20 : 10 : 10;
	const leftToday = coinsLeft > 0 ? `Coins from maths left today: ${coinsLeft} of 600.` : `You've earned today's 600 coins from maths. You can still practise (no coins), and your maths still counts.`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ar-speed",
		"aria-labelledby": "ar-speed-title",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ar-speed__card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ar-speed__head",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "ar-speed-title",
						ref: heading,
						tabIndex: -1,
						children: title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoinCount, { coins })]
				}),
				!speed && (isChest ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LootChest, {
					filled: phase.kind === "done" ? phase.right : right,
					of: total
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RestockQuiver, {
					filled: phase.kind === "done" ? phase.right : right,
					of: total
				})),
				phase.kind === "intro" && speed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "ar-speed__big",
						children: [
							10,
							" questions. The first has ",
							10,
							" seconds, the next 9, then 8 … down to ",
							5,
							"!"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Each right answer in time earns ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [10, " coins"] }),
						", and ",
						3,
						" or more in a row earn ",
						5,
						" extra each. A wrong answer just moves on to the next one. Get ",
						5,
						" or more right for a hub point."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "ar-speed__note",
						children: leftToday
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ar-row",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--play ar-btn ar-btn--big",
							"data-key": "enter",
							onClick: () => void start(),
							children: "Start"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--light ar-btn",
							"data-key": "esc",
							onClick: onExit,
							children: exitLabel
						})]
					})
				] }),
				phase.kind === "intro" && !speed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "ar-speed__big",
						children: kind === "chest" ? `${won ? "You won! " : ""}Fill your chest: 3 questions, ${perRight} coins for each one right!` : kind === "supply" ? `Grab supplies before the battle: 3 questions, ${perRight} coins each. Spend them as you pack!` : `Restock before the next round: 3 quick questions, ${perRight} coins each!`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						10,
						" seconds for each. Get all ",
						3,
						" right for a ",
						5,
						"-coin streak bonus."
					] }),
					coinsLeft <= 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "ar-speed__note",
						children: leftToday
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ar-row",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--play ar-btn ar-btn--big",
							"data-key": "enter",
							onClick: () => void start(),
							children: isChest ? "Open the chest" : "Start"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--light ar-btn ar-btn--small",
							"data-key": "esc",
							onClick: onExit,
							children: "Skip"
						})]
					})
				] }),
				phase.kind === "starting" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "status",
					children: "Getting your questions…"
				}),
				(phase.kind === "question" || phase.kind === "timed-out") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "ar-pips",
					"aria-label": `Question ${slot + 1} of ${total}`,
					children: Array.from({ length: total }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						"data-state": i < slot ? "done" : i === slot ? "now" : void 0,
						children: [limitMs(i, kind) / 1e3, "s"]
					}, i))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "ar-speed__note",
					children: [
						"Right so far: ",
						right,
						". Coins ",
						speed ? "this round" : "so far",
						": ",
						earned,
						".",
						earns ? "" : " (Practice: no coins.)"
					]
				})] }),
				phase.kind === "timed-out" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "ar-speed__timeout",
					role: "status",
					children: ["Time's up! ", phase.fact]
				}),
				phase.kind === "done" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "ar-speed__big",
						children: [
							"You got ",
							phase.right,
							" of ",
							phase.total,
							" right",
							phase.earns ? ` and earned ${earned} coins` : "",
							"!"
						]
					}),
					phase.point && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"+1 hub point for ",
						5,
						" or more right."
					] }),
					!phase.earns && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "ar-speed__note",
						children: "That was practice: no coins, but your maths still counts."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ar-row",
						children: [speed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--play ar-btn",
							"data-key": "enter",
							onClick: () => void start(),
							children: "Another round"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: `button ${speed ? "button--light" : "button--play"} ar-btn`,
							"data-key": speed ? "esc" : "enter esc",
							onClick: onExit,
							children: exitLabel
						})]
					})
				] }),
				phase.kind === "problem" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					children: phase.message
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ar-row",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--play ar-btn",
						"data-key": "enter",
						onClick: () => setPhase({ kind: "intro" }),
						children: "Try again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light ar-btn",
						"data-key": "esc",
						onClick: onExit,
						children: exitLabel
					})]
				})] })
			]
		}), phase.kind === "question" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
			question: {
				...phase.q.question,
				id: phase.q.question.slot
			},
			title: `Question ${slot + 1} of ${total}`,
			spot: title,
			note: earns ? `${phase.perRight} coins if you're quick!` : "Practice: no coins",
			secondsLeft,
			scribble: false,
			timeScale: FEEDBACK_SCALE * timeScale,
			onSubmit: submit,
			onDone: done
		})]
	});
}
//#endregion
//#region src/multiplayer/useGameChecks.ts
/**
* How often a game with classmates checks for changes in case a live update was missed (docs/SERVER-LOAD-PLAN.md, S.3). Rarely
* while live updates work. When they break, soon at first and then less and less often, because if they break for a whole class
* at once, the server is probably struggling already and a class asking every 4 seconds would make it worse.
*/
var CHECK_EVERY_MS = {
	live: 2e4,
	down: [
		4e3,
		8e3,
		16e3,
		3e4
	]
};
/** Each wait is made up to a quarter longer, at random, so a class doesn't ask in step. */
var SPREAD = .25;
/** No wait is longer than this, so an opponent's move shows within 30 seconds even with live updates broken (James, 19 Oct 2026). */
var LONGEST_WAIT_MS = 3e4;
/** The wait before check number `step` (0 is the first) since live updates were last working or not. */
function checkGap(live, step, random = Math.random) {
	const gap = live ? CHECK_EVERY_MS.live : CHECK_EVERY_MS.down[Math.min(step, CHECK_EVERY_MS.down.length - 1)];
	return Math.min(LONGEST_WAIT_MS, Math.round(gap * (1 + SPREAD * random())));
}
/**
* Checks the game now and then while it is `active`. Nothing is checked while the tab is hidden (the game's own "coming back
* to the tab" check looks again straight away). Your own moves never wait for this: they go straight to the server.
*/
function useGameChecks(active, live, check) {
	const latest = (0, import_react.useRef)(check);
	(0, import_react.useEffect)(() => {
		latest.current = check;
	}, [check]);
	const isLive = live === "live";
	(0, import_react.useEffect)(() => {
		if (!active) return;
		let step = 0;
		let timer;
		const wait = () => {
			timer = setTimeout(() => {
				step += 1;
				if (document.visibilityState !== "hidden") latest.current();
				wait();
			}, checkGap(isLive, step));
		};
		wait();
		return () => clearTimeout(timer);
	}, [active, isLive]);
}
//#endregion
//#region src/games/archery/useDuels.ts
/**
* Keeps a pupil's classmate fights up to date while the game is open (docs/ARCHERY-PLAN.md, section 7, Stage 6):
*
* - "I'm here" every HERE_EVERY_MS (a little more, at random, so a class doesn't ask in step), which also brings who
*   else in the class is here and any challenges. Not while the tab is hidden, or during a classmate fight (the fight
*   has its own checks, and the pupil shows as busy anyway).
* - Realtime on the pupil's fights: a challenge to them, a yes or no, a pack, every turn.
* - While a fight is open, a check now and then in case a Realtime change was missed (`useGameChecks`, the hub's
*   pattern for games with classmates).
*
* Newer versions of a fight always win, so a late message can never take it backwards.
*
* Classmate fights have their own teacher switch (Stage 7): "I'm here" says when it's off, and then the game hides
* everything to do with them (the server refuses them anyway, and ends any open fight fairly).
*/
/** Newer wins: the same fight at a higher version, or an open fight over an ended or missing one. */
function newer(prev, next) {
	if (!prev) return true;
	if (prev.id === next.id) return next.version > prev.version;
	return duelOpen(next) && (!duelOpen(prev) || next.id > prev.id);
}
function useDuels(link, me, paused) {
	const [online, setOnline] = (0, import_react.useState)(null);
	const [asks, setAsks] = (0, import_react.useState)([]);
	const [duel, setDuel] = (0, import_react.useState)(null);
	const [live, setLive] = (0, import_react.useState)("connecting");
	const [off, setOff] = (0, import_react.useState)(false);
	const [duelsOff, setDuelsOff] = (0, import_react.useState)(null);
	const [offline, setOffline] = (0, import_react.useState)(false);
	const offset = (0, import_react.useRef)(0);
	const forgotten = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const duelRef = (0, import_react.useRef)(null);
	duelRef.current = duel;
	const accept = (0, import_react.useCallback)((next) => {
		if (!next || forgotten.current.has(next.id)) return;
		setAsks((list) => {
			const without = list.filter((a) => a.duel !== next.id);
			return next.status === "asked" && next.seat_b === me ? [...without, {
				duel: next.id,
				from: next.name_a,
				world: next.world,
				deadline: next.deadline
			}] : without;
		});
		if (next.status === "asked" && next.seat_b === me) return;
		if (next.seat_b === me && next.status !== "packing" && next.status !== "playing" && !(next.status === "done" && next.ending)) {
			if (duelRef.current?.id !== next.id) return;
		}
		setDuel((prev) => newer(prev, next) ? next : prev);
	}, [me]);
	const refresh = (0, import_react.useCallback)(async () => {
		if (!link) return;
		const r = await link.here();
		if (!r) {
			setOffline(true);
			return;
		}
		setOffline(false);
		setOff(!!r.off);
		setDuelsOff(!!r.duelsOff);
		setOnline(r.online);
		setAsks((list) => {
			const now = Date.now() + offset.current;
			const fresh = r.asks.filter((a) => !forgotten.current.has(a.duel) && Date.parse(a.deadline) > now);
			return [...list.filter((a) => !fresh.some((f) => f.duel === a.duel) && Date.parse(a.deadline) > now), ...fresh];
		});
		if (r.duel) accept(r.duel);
	}, [link, accept]);
	(0, import_react.useEffect)(() => {
		if (!link) return;
		link.clockOffset().then((ms) => offset.current = ms);
	}, [link]);
	(0, import_react.useEffect)(() => {
		if (!link || paused) return;
		let timer;
		let stopped = false;
		const beat = () => {
			if (stopped) return;
			if (document.visibilityState !== "hidden") refresh();
			timer = setTimeout(beat, Math.round(HERE_EVERY_MS * (1 + .2 * Math.random())));
		};
		beat();
		const again = () => document.visibilityState === "visible" && void refresh();
		document.addEventListener("visibilitychange", again);
		return () => {
			stopped = true;
			clearTimeout(timer);
			document.removeEventListener("visibilitychange", again);
		};
	}, [
		link,
		paused,
		refresh
	]);
	(0, import_react.useEffect)(() => {
		if (!link || !me) return;
		return link.watch(me, (row, id) => {
			if (row) accept(row);
			else link.read(id).then((r) => r && r !== "offline" && accept(r));
		}, setLive);
	}, [
		link,
		me,
		accept
	]);
	const checkFight = (0, import_react.useCallback)(() => {
		const d = duelRef.current;
		if (!link || !d) return;
		link.read(d.id).then((r) => r && r !== "offline" && accept(r));
	}, [link, accept]);
	useGameChecks(!!duel && duelOpen(duel), live, checkFight);
	const forget = (0, import_react.useCallback)((id) => {
		forgotten.current.add(id);
		setAsks((list) => list.filter((a) => a.duel !== id));
		setDuel((d) => d && d.id === id && !duelOpen(d) ? null : d);
	}, []);
	return {
		online,
		asks,
		duel,
		live,
		off,
		duelsOn: duelsOff === false,
		offline,
		serverNow: () => Date.now() + offset.current,
		refresh,
		accept,
		forget
	};
}
//#endregion
//#region src/games/archery/ArcheryGame.tsx
/**
* The whole Archery Challenge game (docs/ARCHERY-PLAN.md, section 1): home, picking a fight, packing the quiver,
* the fight, the speed round, the Armory and How to play. Everything that counts goes through `api` (the school's
* server, or the preview's trial one): coins, gear, every purchase, every fight's seed and result.
*
* Fights against classmates (Stage 6): with a `duels` link, the game says "I'm here" while it's open, shows the
* classmates who are too, pops up challenges over any screen, and plays the fight one turn at a time through `api`.
* While the teacher has classmate fights switched off (Stage 7), none of that shows.
*/
function ArcheryGame({ api, onExit, extra, duels: link, me = "", onServer = false }) {
	const [screen, setScreen] = (0, import_react.useState)({ kind: "loading" });
	const rootRef = (0, import_react.useRef)(null);
	const [state, setState] = (0, import_react.useState)(null);
	/** Coins from a quest's Game Coins pouch, opened as the game loaded (shown once on Home). */
	const [pouch, setPouch] = (0, import_react.useState)(0);
	const [coinsLeft, setCoinsLeft] = (0, import_react.useState)(600);
	/** The teacher's Discount day: every arrow half price today (the server sets the real price). */
	const [discount, setDiscount] = (0, import_react.useState)(false);
	const choices = loadChoices();
	const [world, setWorld] = (0, import_react.useState)(choices.world);
	const [level, setLevel] = (0, import_react.useState)(choices.level);
	const [lastPack, setLastPack] = (0, import_react.useState)(choices.pack);
	const [starting, setStarting] = (0, import_react.useState)(false);
	const [packProblem, setPackProblem] = (0, import_react.useState)("");
	const [overFight, setOverFight] = (0, import_react.useState)(null);
	useGameKeys(rootRef, !overFight);
	const prefs = loadPrefs();
	const lessMotion = wantsLessMotion(prefs);
	const [mateWorld, setMateWorld] = (0, import_react.useState)(choices.world);
	const [duelBusy, setDuelBusy] = (0, import_react.useState)(false);
	const [duelProblem, setDuelProblem] = (0, import_react.useState)("");
	const [askProblem, setAskProblem] = (0, import_react.useState)("");
	const [inFight, setInFight] = (0, import_react.useState)(false);
	const duels = useDuels(link, me, inFight);
	const duel = duels.duel;
	const [saves, setSaves] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (duel?.status === "done") setSaves((n) => n + 1);
	}, [duel?.id, duel?.status]);
	(0, import_react.useEffect)(() => setInFight(screen.kind === "duel" && duel?.status === "playing"), [screen.kind, duel?.status]);
	async function load() {
		setScreen({ kind: "loading" });
		await api.flush();
		const r = await api.load();
		if (!r.ok) {
			setScreen(r.why === "game-off" ? {
				kind: "off",
				message: r.message
			} : {
				kind: "offline",
				message: r.message
			});
			return;
		}
		setState(r.value.state);
		setPouch(typeof r.value.state.pouch === "number" && r.value.state.pouch > 0 ? r.value.state.pouch : 0);
		setCoinsLeft(r.value.coinsLeft);
		setDiscount(r.value.discount === true);
		setScreen({ kind: "home" });
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	(0, import_react.useEffect)(() => saveChoices({
		world,
		level,
		pack: lastPack
	}), [
		world,
		level,
		lastPack
	]);
	const setCoins = (coins) => setState((s) => s ? {
		...s,
		coins
	} : s);
	const openDuel = duel && duelOpen(duel) ? duel.id : null;
	(0, import_react.useEffect)(() => {
		if (openDuel !== null && screen.kind !== "loading" && screen.kind !== "off" && screen.kind !== "offline") setScreen({ kind: "duel" });
	}, [openDuel]);
	(0, import_react.useEffect)(() => {
		if (duels.off) setScreen({
			kind: "off",
			message: "Archery Challenge is not switched on for your class."
		});
	}, [duels.off]);
	const matesOn = !!link && duels.duelsOn;
	(0, import_react.useEffect)(() => {
		if (!matesOn && link) setScreen((s) => s.kind === "classmates" ? { kind: "home" } : s);
	}, [matesOn, link]);
	/** Shows what a classmate-fight request came to: the fight as it now is, and the Armory if it changed. */
	const took = (0, import_react.useCallback)((r) => {
		if (r.duel) duels.accept(r.duel);
		if (r.state) setState(r.state);
		if (!r.ok && r.why === "game-off" && !r.duel) setScreen({
			kind: "off",
			message: r.message
		});
		if (!r.ok && r.code === "duels-off") duels.refresh();
	}, [duels]);
	async function challenge(who) {
		setDuelBusy(true);
		setDuelProblem("");
		setWorld(mateWorld);
		const r = await api.duelChallenge(who.id, mateWorld);
		setDuelBusy(false);
		took(r);
		if (!r.ok) {
			setDuelProblem(r.message);
			duels.refresh();
		}
	}
	async function answer(id, accept, snooze = false) {
		setDuelBusy(true);
		setAskProblem("");
		const r = await (snooze ? api.duelSnooze(id) : api.duelAnswer(id, accept));
		setDuelBusy(false);
		if (!accept || !r.ok && (r.code === "late" || r.code === "busy")) {
			duels.forget(id);
			if (!r.ok && accept) setDuelProblem(r.message);
			return;
		}
		took(r);
		if (!r.ok) setAskProblem(r.message);
	}
	const hubReady = screen.kind !== "loading" && screen.kind !== "off" && screen.kind !== "offline" && matesOn;
	useAskFromHub(hubReady ? duels.asks.map((a) => a.duel) : [], (id) => void answer(id, true));
	async function packForDuel(d, pack) {
		setStarting(true);
		setPackProblem("");
		setLastPack(pack);
		const r = await api.duelPack(d.id, pack);
		setStarting(false);
		took(r);
		if (!r.ok) setPackProblem(r.message);
	}
	async function leaveDuel(d) {
		const r = await api.duelLeave(d.id);
		took(r);
	}
	/** Puts an ended classmate fight away and goes home (with the gear that came back). */
	function doneWithDuel(d) {
		duels.forget(d.id);
		setDuelProblem("");
		const seat = seatOf(d, me);
		const chest = d.status === "done" && (seat === 0 || seat === 1) && [
			"finished",
			"left",
			"timeouts"
		].includes(d.ending ?? "") && d.leaver !== seat;
		setScreen(chest ? {
			kind: "chest",
			duel: d.id,
			won: d.winner === seat
		} : { kind: "home" });
		api.load().then((r) => {
			if (r.ok) setState(r.value.state);
		});
	}
	async function startFight(pack) {
		setStarting(true);
		setPackProblem("");
		setLastPack(pack);
		const r = await api.fightStart(world, level, pack);
		setStarting(false);
		if (!r.ok) {
			setPackProblem(r.message);
			return;
		}
		setState(r.value.state);
		setOverFight(null);
		setScreen({
			kind: "fight",
			fight: r.value
		});
	}
	async function finished(fight, shots) {
		const r = await api.fightFinish(fight.fight, shots);
		if (!r.ok) return { line: r.message };
		setState(r.value.state);
		setSaves((n) => n + 1);
		if (r.value.result === "ok") setOverFight({
			set: {
				kind: "chest",
				fight: fight.fight
			},
			won: r.value.winner === 0
		});
		const pts = r.value.points;
		return {
			best: r.value.best,
			bestScore: r.value.state.best[fight.world],
			line: r.value.result === "duplicate" ? "Saved." : `Saved: +${pts} point${pts === 1 ? "" : "s"}. Any arrows you didn't use are back in your bag.`
		};
	}
	async function leaveFight(fight, shots) {
		const r = await api.fightFinish(fight.fight, shots, true);
		if (r.ok) setState(r.value.state);
		setScreen({ kind: "home" });
	}
	if (screen.kind === "loading") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "ar-shell",
		ref: rootRef,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "ar-wait",
			role: "status",
			children: "Opening the Armory…"
		})
	});
	if (screen.kind === "off" || screen.kind === "offline" || !state) {
		const message = screen.kind === "off" || screen.kind === "offline" ? screen.message : "";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "ar-shell",
			ref: rootRef,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "ar-page",
				"aria-labelledby": "ar-closed-title",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "ar-closed-title",
						children: screen.kind === "off" ? "Archery Challenge is closed" : "Archery Challenge can't open just now"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: message }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ar-row",
						children: [screen.kind !== "off" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--play ar-btn",
							"data-key": "enter",
							onClick: () => void load(),
							children: "Try again"
						}), onExit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--light ar-btn",
							"data-key": "esc",
							onClick: onExit,
							children: "Back"
						})]
					})
				]
			})
		});
	}
	const home = () => setScreen({ kind: "home" });
	const speed = (from = "home") => setScreen({
		kind: "speed",
		from
	});
	let body = null;
	switch (screen.kind) {
		case "home":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HomeScreen, {
					coins: state.coins,
					goal: goalWords(state),
					world,
					bow: lastPack?.bow ?? "starter",
					lessMotion,
					simple: prefs.simple,
					onPlay: () => setScreen({ kind: "pick" }),
					onWorld: (w) => {
						setWorld(w);
						setScreen({ kind: "pick" });
					},
					onArmory: () => setScreen({
						kind: "armory",
						shelf: "arrows"
					}),
					onBows: () => setScreen({
						kind: "armory",
						shelf: "bows"
					}),
					onSpeed: () => speed("home"),
					onHowTo: () => setScreen({ kind: "how" }),
					onExit,
					onClassmate: matesOn ? () => setScreen({ kind: "classmates" }) : void 0
				}),
				pouch > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "ar-pouch",
					role: "status",
					children: [
						"💰 Quest pouch: +",
						pouch,
						" coins!",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ar-pouch__ok",
							onClick: () => setPouch(0),
							children: "OK"
						})
					]
				}),
				extra?.(() => void load())
			] });
			break;
		case "pick":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PickScreen, {
				world,
				level,
				onWorld: setWorld,
				onLevel: setLevel,
				onBack: home,
				onNext: () => setScreen({ kind: "supply" }),
				onClassmate: matesOn ? () => {
					setMateWorld(world);
					setScreen({ kind: "classmates" });
				} : void 0
			});
			break;
		case "supply":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpeedRound, {
				api,
				coins: state.coins,
				coinsLeft,
				set: { kind: "supply" },
				onCoins: setCoins,
				onCoinsLeft: setCoinsLeft,
				onExit: () => setScreen({ kind: "pack" }),
				exitLabel: "Pack your quiver"
			}, "supply");
			break;
		case "pack":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PackScreen, {
				state,
				world,
				level,
				initial: trimPack(lastPack, state),
				busy: starting,
				problem: packProblem,
				onFight: (p) => void startFight(p),
				onArmory: () => setScreen({
					kind: "armory",
					shelf: "arrows"
				}),
				onBack: () => setScreen({ kind: "pick" })
			});
			break;
		case "fight": {
			const f = screen.fight;
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FightScreen, {
				world: f.world,
				level: f.opponent,
				seed: f.seed,
				pack: f.pack,
				best: state.best[f.world] ?? 0,
				onExit: home,
				onFinished: (shots) => finished(f, shots),
				onLeave: (shots) => void leaveFight(f, shots),
				onPlayAgain: () => setScreen({ kind: "supply" }),
				onRoundOver: (played) => setOverFight({ set: {
					kind: "restock",
					fight: f.fight,
					step: played
				} })
			}, f.fight), overFight && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ar-over",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpeedRound, {
					api,
					coins: state.coins,
					coinsLeft,
					set: overFight.set,
					won: overFight.won,
					onCoins: setCoins,
					onCoinsLeft: setCoinsLeft,
					onExit: () => setOverFight(null),
					exitLabel: overFight.set.kind === "chest" ? "See how the fight ended" : "Back to the fight"
				}, JSON.stringify(overFight.set))
			})] });
			break;
		}
		case "speed":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpeedRound, {
				api,
				coins: state.coins,
				coinsLeft,
				onCoins: setCoins,
				onCoinsLeft: setCoinsLeft,
				onExit: () => screen.from === "armory" ? setScreen({
					kind: "armory",
					shelf: "arrows"
				}) : home()
			});
			break;
		case "chest":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpeedRound, {
				api,
				coins: state.coins,
				coinsLeft,
				set: {
					kind: "chest",
					duel: screen.duel
				},
				won: screen.won,
				onCoins: setCoins,
				onCoinsLeft: setCoinsLeft,
				onExit: home,
				exitLabel: "Home"
			}, screen.duel);
			break;
		case "armory":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArmoryScreen, {
				api,
				state,
				discount,
				onState: setState,
				startShelf: screen.shelf,
				onExit: home,
				onEarn: () => speed("armory")
			});
			break;
		case "how":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlay, { onBack: home });
			break;
		case "classmates":
			body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClassmatesScreen, {
				online: duels.online,
				offline: duels.offline,
				world: mateWorld,
				sending: duelBusy,
				problem: duelProblem,
				onWorld: setMateWorld,
				onChallenge: (c) => void challenge(c),
				onRefresh: () => void duels.refresh(),
				onBack: home
			});
			break;
		case "duel": body = duel ? duelBody(duel) : null;
	}
	/** The classmate fight's screen: waiting for an answer, packing, waiting for them to pack, the fight, or why it didn't happen. */
	function duelBody(d) {
		const seat = Math.max(0, seatOf(d, me));
		const them = seat === 0 ? d.name_b : d.name_a;
		if (d.status === "asked") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DuelWait, {
			title: `Waiting for ${them} to say yes…`,
			words: `You challenged ${them} to a fight in the ${WORLD_NAMES[d.world]}.`,
			deadline: d.deadline,
			serverNow: duels.serverNow,
			cancelLabel: "Call it off",
			onCancel: () => void leaveDuel(d),
			onTimeUp: () => void duels.refresh()
		});
		if (d.status === "packing") {
			if (!d.packs[seat]) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PackScreen, {
				state,
				world: d.world,
				vs: them,
				initial: trimPack(lastPack, state),
				busy: starting,
				problem: packProblem,
				note: `${them} is packing too. You both have ${Math.round(PACK_MS / 6e4)} minutes.`,
				onFight: (p) => void packForDuel(d, p),
				onBack: () => void leaveDuel(d),
				backLabel: "Leave"
			});
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DuelWait, {
				title: `Waiting for ${them} to pack…`,
				words: "The fight starts as soon as you've both packed.",
				deadline: d.deadline,
				serverNow: duels.serverNow,
				cancelLabel: "Leave",
				onCancel: () => void leaveDuel(d),
				onTimeUp: () => void duels.refresh()
			});
		}
		if (d.status === "playing" || d.status === "done") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DuelScreen, {
			duel: d,
			me,
			serverNow: duels.serverNow,
			onShot: (version, shot) => api.duelShot(d.id, version, shot),
			onTimesUp: () => api.duelTimesUp(d.id),
			onLeave: () => api.duelLeave(d.id),
			onReply: took,
			onDone: () => doneWithDuel(d)
		}, d.id);
		const [title, words] = d.status === "declined" ? seat === 0 ? [`${them} said no`, "Maybe next time! Try another friend, or a bot."] : ["Challenge turned down", "Maybe next time!"] : d.status === "expired" ? ["The challenge ran out", seat === 0 ? `${them} didn't answer in time.` : "It wasn't answered in time."] : ["The fight was called off", "It didn't start, so any arrows you packed are back in your bag."];
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DuelNotStarted, {
			title,
			words,
			onBack: () => doneWithDuel(d)
		});
	}
	const ask = screen.kind !== "duel" && matesOn ? duels.asks[0] : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "ar-shell",
		"data-screen": screen.kind,
		ref: rootRef,
		children: [
			body,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
				games: ["archery"],
				watch: saves,
				off: !onServer
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
				games: ["archery"],
				watch: saves,
				off: !onServer
			}),
			ask && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChallengeAsk, {
				ask,
				serverNow: duels.serverNow,
				busy: duelBusy,
				problem: askProblem,
				onAccept: () => void answer(ask.duel, true),
				onDecline: () => void answer(ask.duel, false),
				onSnooze: () => void answer(ask.duel, false, true),
				onGone: () => duels.forget(ask.duel)
			}, ask.duel)
		]
	});
}
/** Home's "something to save up for" line. */
function goalWords(a) {
	const g = nextGoal(a);
	if (!g) return void 0;
	return g.need > 0 ? `${g.need} more coins for the ${g.item.name}` : `You can buy the ${g.item.name}!`;
}
//#endregion
//#region src/games/archery/ArcheryPlay.tsx
/**
* Archery Challenge in the hub: the whole game, talking to the school's `archery` server function as the signed-in
* pupil. (The preview runs the same game on a pretend server in the browser.)
*/
function ArcheryPlay() {
	const { profile } = useAuth();
	const navigate = useNavigate();
	const api = (0, import_react.useMemo)(() => archeryApi(serverTransport, profile?.id ?? "me"), [profile?.id]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArcheryGame, {
		api,
		duels: serverDuelLink,
		me: profile?.id ?? "",
		onServer: true,
		onExit: () => navigate("/")
	});
}
//#endregion
export { ArcheryPlay, outBack as C, rr as E, mk as S, rng as T, ctx2d as _, paintFar as a, hash2 as b, ARROW_STYLES as c, arrowShape as d, drawFigure as f, clamp$2 as g, TAU as h, makeSky as i, arrowLength as l, OL$1 as m, cloudSprite as n, paintMid as o, FONT_DISPLAY as p, makeOverlay as r, tumbleSprite as s, WORLDS as t, arrowLook as u, drawStar as v, rgba as w, lerp as x, ease as y };

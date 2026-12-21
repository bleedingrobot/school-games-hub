import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound } from "./AchievementPop-DOZROv5k.js";
import { Qr as WORDS } from "./registry-CrLE76EO.js";
import { o as noteQuestion } from "./questionLog-BICzmRF_.js";
import { c as stepGo, r as NEW_GO } from "./juniorClasses-Dg4bTUHZ.js";
import { S as tapValue, _ as marksFor, a as livePigeon, b as sisterGo, f as FRIEND_NAMES, g as kindOfKey, l as tapRight, m as branchAfter, s as PigeonError, u as DAYS_PER_BRANCH, v as pictureFor, y as showRound } from "./pigeon-DgdmUbW_.js";
import { n as TurnPhoneCard, t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak, t as canReadAloud } from "./speech-B5eBjngU.js";
import { a as parrot_sit_default, c as fantail_cheer_default, i as pigeon_cheer_default, l as bellbird_sit_default, n as sparrow_cheer_default, o as parrot_cheer_default, r as pigeon_sit_default, s as fantail_sit_default, t as sparrow_sit_default, u as bellbird_cheer_default } from "./sparrow-sit-BW6d21dZ.js";
import { l as useNavigate } from "./hooks-DndnuZ8k.js";
import { _ as NumberLine, c as useKindDemo, f as WhatsNext, g as HearAgain, l as useSeenKinds, m as PointingHand, o as useGameKeys, p as useGuidedFirstGo, s as DemoBar } from "./kit-Bej5Vtz7.js";
import { t as NextPartChip } from "./NextPartChip-0HNYeQW8.js";
import { i as useLookTogether, n as NowYouTry, r as ShowWhy, t as LookTogether } from "./ShowWhy-BVCRGQs-.js";
import { t as finishBand } from "./finishBand-GQLJKZdA.js";
//#region src/games/pigeon/art/paint/back/bronze-800.webp?url
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var bronze_800_default = new URL("bronze-800-CdEd6lAR.webp", import.meta.url).href;
//#endregion
//#region src/games/pigeon/art/paint/back/bronze.webp?url
var bronze_default$1 = new URL("bronze-CsEYyTwj.webp", import.meta.url).href;
//#endregion
//#region src/games/pigeon/art/paint/back/gold-800.webp?url
var gold_800_default = new URL("gold-800-8UMMNBWT.webp", import.meta.url).href;
//#endregion
//#region src/games/pigeon/art/paint/back/gold.webp?url
var gold_default$1 = new URL("gold-C5Zam3Hl.webp", import.meta.url).href;
//#endregion
//#region src/games/pigeon/art/paint/back/silver-800.webp?url
var silver_800_default = new URL("silver-800-BFUmGHJS.webp", import.meta.url).href;
//#endregion
//#region src/games/pigeon/art/paint/back/silver.webp?url
var silver_default$1 = new URL("silver-QOn1fJw_.webp", import.meta.url).href;
//#endregion
//#region src/games/pigeon/art/paint/berries/bronze.webp?url
var bronze_default = new URL("bronze-DCCfHBHO.webp", import.meta.url).href;
//#endregion
//#region src/games/pigeon/art/paint/berries/gold.webp?url
var gold_default = new URL("gold-DSsGycwX.webp", import.meta.url).href;
//#endregion
//#region src/games/pigeon/art/paint/berries/golden-branch.webp?url
var golden_branch_default = new URL("golden-branch-4vKjfnC9.webp", import.meta.url).href;
//#endregion
//#region src/games/pigeon/art/paint/berries/green.webp?url
var green_default = new URL("green-C_Ig25Zm.webp", import.meta.url).href;
//#endregion
//#region src/games/pigeon/art/paint/berries/silver.webp?url
var silver_default = new URL("silver-BOJVDbLY.webp", import.meta.url).href;
//#endregion
//#region src/games/pigeon/art/paint/friends/bellbird-eat.webp?url
var bellbird_eat_default = new URL("bellbird-eat-C50xTd6h.webp", import.meta.url).href;
//#endregion
//#region src/games/pigeon/art/paint/friends/fantail-eat.webp?url
var fantail_eat_default = new URL("fantail-eat-CBT8Pv1Z.webp", import.meta.url).href;
//#endregion
//#region src/games/pigeon/art/paint/friends/parrot-eat.webp?url
var parrot_eat_default = new URL("parrot-eat-hC6bv1V7.webp", import.meta.url).href;
//#endregion
//#region src/games/pigeon/art/paint/friends/pigeon-eat.webp?url
var pigeon_eat_default = new URL("pigeon-eat-p1f_SANf.webp", import.meta.url).href;
//#endregion
//#region src/games/pigeon/art/paint/friends/sparrow-eat.webp?url
var sparrow_eat_default = new URL("sparrow-eat-DPcYzK6X.webp", import.meta.url).href;
//#endregion
//#region src/games/pigeon/art/paint/line/branch.webp?url
var branch_default = new URL("branch-DtkRs83A.webp", import.meta.url).href;
//#endregion
//#region src/games/pigeon/art.tsx
var import_jsx_runtime = require_jsx_runtime();
var FILES = /* #__PURE__ */ Object.assign({
	"./art/paint/back/bronze-800.webp": bronze_800_default,
	"./art/paint/back/bronze.webp": bronze_default$1,
	"./art/paint/back/gold-800.webp": gold_800_default,
	"./art/paint/back/gold.webp": gold_default$1,
	"./art/paint/back/silver-800.webp": silver_800_default,
	"./art/paint/back/silver.webp": silver_default$1,
	"./art/paint/berries/bronze.webp": bronze_default,
	"./art/paint/berries/gold.webp": gold_default,
	"./art/paint/berries/golden-branch.webp": golden_branch_default,
	"./art/paint/berries/green.webp": green_default,
	"./art/paint/berries/silver.webp": silver_default,
	"./art/paint/friends/bellbird-cheer.webp": bellbird_cheer_default,
	"./art/paint/friends/bellbird-eat.webp": bellbird_eat_default,
	"./art/paint/friends/bellbird-sit.webp": bellbird_sit_default,
	"./art/paint/friends/fantail-cheer.webp": fantail_cheer_default,
	"./art/paint/friends/fantail-eat.webp": fantail_eat_default,
	"./art/paint/friends/fantail-sit.webp": fantail_sit_default,
	"./art/paint/friends/parrot-cheer.webp": parrot_cheer_default,
	"./art/paint/friends/parrot-eat.webp": parrot_eat_default,
	"./art/paint/friends/parrot-sit.webp": parrot_sit_default,
	"./art/paint/friends/pigeon-cheer.webp": pigeon_cheer_default,
	"./art/paint/friends/pigeon-eat.webp": pigeon_eat_default,
	"./art/paint/friends/pigeon-sit.webp": pigeon_sit_default,
	"./art/paint/friends/sparrow-cheer.webp": sparrow_cheer_default,
	"./art/paint/friends/sparrow-eat.webp": sparrow_eat_default,
	"./art/paint/friends/sparrow-sit.webp": sparrow_sit_default,
	"./art/paint/line/branch.webp": branch_default
});
var paint = (path) => FILES[`./art/paint/${path}.webp`];
/** The branch background for a day's colour, as CSS variables (a full and a small copy). Nothing if it is not painted. */
function sceneStyle(scenery) {
	const full = paint(`back/${scenery}`);
	if (!full) return void 0;
	const small = paint(`back/${scenery}-800`) ?? full;
	return {
		"--pg-back": `url(${full})`,
		"--pg-back-small": `url(${small})`
	};
}
var BODY = {
	pigeon: {
		body: "#3f7d5a",
		belly: "#f6f1e4"
	},
	sparrow: {
		body: "#1f5f6f",
		belly: "#2b3b55"
	},
	fantail: {
		body: "#4a4a4f",
		belly: "#f4efe6"
	},
	bellbird: {
		body: "#7b8f2a",
		belly: "#c9d27a"
	},
	parrot: {
		body: "#7a5a3a",
		belly: "#c4572f"
	}
};
/** A round bird with a beak, in each friend's colours. */
function Friend({ friend, pose }) {
	const c = BODY[friend];
	const src = paint(`friends/${friend}-${pose}`);
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `pg-friend pg-friend--${pose} pg-friend--painted`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src,
			alt: "",
			"aria-hidden": "true",
			draggable: false
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "pg-sr",
			children: FRIEND_NAMES[friend]
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `pg-friend pg-friend--${pose}`,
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
			className: "pg-sr",
			children: FRIEND_NAMES[friend]
		})]
	});
}
var METAL = {
	green: "#6a9a45",
	bronze: "#c8803a",
	silver: "#c9ced6",
	gold: "#f4c20d"
};
/** One cluster of berries: green until it changes. */
function Cluster({ metal, glow = false }) {
	const fill = METAL[metal];
	const src = paint(`berries/${metal}`);
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `pg-cluster pg-cluster--${metal}${glow ? " pg-cluster--glow" : ""}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src,
			alt: "",
			"aria-hidden": "true",
			draggable: false
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `pg-cluster pg-cluster--${metal}${glow ? " pg-cluster--glow" : ""}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 40 44",
			width: "100%",
			height: "100%",
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M20 2 Q24 8 22 12",
					stroke: "#4a6b2b",
					strokeWidth: "3",
					fill: "none",
					strokeLinecap: "round"
				}),
				[
					[12, 18],
					[28, 18],
					[20, 28],
					[10, 34],
					[30, 34]
				].map(([x, y], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: x,
					cy: y,
					r: "7.5",
					fill,
					stroke: "rgba(0,0,0,0.25)",
					strokeWidth: "1.2"
				}, i)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "10",
					cy: "15",
					r: "2",
					fill: "rgba(255,255,255,0.55)"
				})
			]
		})
	});
}
function GoldenBranch() {
	const src = paint("berries/golden-branch");
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "pg-golden",
		role: "img",
		"aria-label": "The Golden Berry Branch",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src,
			alt: "",
			draggable: false
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "pg-golden",
		role: "img",
		"aria-label": "The Golden Berry Branch",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 120 50",
			width: "100%",
			height: "100%",
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M4 40 Q60 20 116 36",
				stroke: "#8a6a2c",
				strokeWidth: "5",
				fill: "none",
				strokeLinecap: "round"
			}), [
				22,
				44,
				66,
				88,
				108
			].map((x, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: x,
				cy: i % 2 ? 32 : 24,
				r: "7",
				fill: "#f4c20d",
				stroke: "#b8860b",
				strokeWidth: "1.5"
			}, x))]
		})
	});
}
//#endregion
//#region src/games/pigeon/demo.tsx
/** The kind of go that has a demo. Every other kind is just marked seen when a go of it is finished. */
var DEMO_KIND = "zoom";
var hasDemo = (go) => kindOfKey(go.key) === DEMO_KIND;
/** The hand's target on each step: `line` (the whole branch), `lens` (the zoom lens) or `spot` (where 27 is on the lens). */
var DEMO_STEPS = [
	{
		line: WORDS.demoTiny,
		target: "line"
	},
	{
		line: WORDS.demoLens,
		target: "lens"
	},
	{
		line: WORDS.demoFind,
		target: "spot"
	},
	{ line: WORDS.nowYouTry }
];
var GO = {
	n: 27,
	answer: 27,
	lo: 20,
	hi: 30,
	max: 100,
	lens: {
		lo: 20,
		hi: 30
	},
	kind: "place"
};
var WHOLE = {
	...GO,
	lo: 0,
	hi: 100,
	lens: null
};
/** The demo's picture: the made-up branch, then its lens, then the spot, with the hand. */
function DemoScene({ step }) {
	const target = DEMO_STEPS[step]?.target;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pg-branch",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberLine, {
			...lineFor(step === 0 ? WHOLE : GO, 5, step >= 2 ? [{
				value: 27,
				label: "27",
				tone: "landmark"
			}] : []),
			label: "A branch from 0 to 100 with a zoom lens.",
			className: "pg-line"
		}), target && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, {
			prefix: "pg",
			className: `pg-hand--${target}`
		})]
	});
}
/** The kit line is 544 picture units wide between its ends; a label needs about this much room under it. */
var LINE_UNITS = 544;
var LABEL_SPAN = 20;
/** The big unit of the line the child works on: 100 on the 1000 line, 1 on a lens ten wide or less, else 10 (as "Let's look together" names the marks). */
function bigUnit(go) {
	return go.max >= 1e3 && !go.lens ? 100 : go.lens && go.hi - go.lo <= 10 ? 1 : 10;
}
/** An arc from `from` to `to` on a line from `lo` to `hi`, labelled when it is wide enough to hold the words. */
function jump(from, to, lo, hi, label, side) {
	return {
		from,
		to,
		...Math.abs(to - from) / (hi - lo) * LINE_UNITS >= LABEL_SPAN ? { label } : {},
		...side ? { side } : {}
	};
}
var signed = (d) => `${d > 0 ? "+" : "-"}${Math.abs(d)}`;
/**
* What the line shows for this go once the child has been wrong twice. `tappedValue` is the child's last wrong answer in the
* line's own units (the value under the tap for a place go, the card for the others), or null if there is none.
*/
function reasonFor(go, tappedValue) {
	const { lo, hi } = go;
	const onLine = (v) => v !== null && v >= lo && v <= hi;
	const ring = onLine(tappedValue) ? [{
		value: tappedValue,
		look: "ring"
	}] : [];
	const size = bigUnit(go);
	if (go.kind === "place") {
		const low = Math.max(lo, Math.floor(go.n / size) * size);
		const arcs = [];
		for (let v = lo; v + size <= low; v += size) arcs.push(jump(v, v + size, lo, hi, `+${size}`));
		if (go.n > low) arcs.push(jump(low, go.n, lo, hi, `+${go.n - low}`));
		return {
			points: [...ring, {
				value: go.n,
				label: String(go.n),
				tone: "landmark"
			}],
			arcs: arcs.slice(-10)
		};
	}
	if (go.kind === "read") {
		const below = Math.floor(go.n / size) * size;
		const low = size === 1 ? lo : Math.max(lo, below === go.n ? go.n - size : below);
		const small = Math.max(1, size / 10);
		const arcs = [];
		for (let v = low; v < go.n; v += small) arcs.push(jump(v, Math.min(go.n, v + small), lo, hi, `+${Math.min(go.n, v + small) - v}`));
		return {
			points: [{
				value: go.n,
				look: "arrow"
			}, ...ring],
			arcs: arcs.slice(0, 10)
		};
	}
	if (go.kind === "tens") {
		const arcs = [jump(go.n, go.answer, lo, hi, signed(go.answer - go.n))];
		if (onLine(tappedValue) && tappedValue !== go.n) arcs.push(jump(go.n, tappedValue, lo, hi, signed(tappedValue - go.n), "below"));
		return {
			points: [{
				value: go.n,
				label: String(go.n)
			}, ...ring],
			arcs
		};
	}
	const posts = go.posts ?? [go.answer, go.answer];
	const gaps = posts.map((p) => Math.abs(p - go.n));
	const nearer = gaps[0] <= gaps[1] ? 0 : 1;
	const arcs = posts.map((p, i) => jump(go.n, p, lo, hi, String(gaps[i]), i === nearer ? void 0 : "below"));
	return {
		points: [{
			value: go.n,
			label: String(go.n)
		}, ...ring],
		arcs
	};
}
//#endregion
//#region src/games/pigeon/voiceLines.ts
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/pigeon/";
/** The question a go asks. */
function askLine({ kind, n, step10, max }) {
	if (kind === "place") return `Where does ${n} go on the branch?`;
	if (kind === "read") return "What number is at the arrow?";
	if (kind === "tens") return `What is ten ${step10 > 0 ? "more" : "less"} than ${n}?`;
	return `Which ${max >= 1e3 ? "hundred" : "ten"} is ${n} nearest to?`;
}
/** After the first wrong tap on a card go: a word on the slip, never the answer. */
var SLIP_LINES = {
	reverse: "Those digits are the wrong way round. Look at the tens first.",
	ten: "That is a whole ten away. Look again.",
	one: "Close! Count along from the nearest ten.",
	mirror: "That is on the other side of the branch.",
	near: "Look at which post is nearer."
};
/** After a wrong card on a nearest go that is not the other post: it is too far away. */
var NEAR_FAR_LINES = { ten: "That one is too far away. Look at the nearest two." };
/** The short line after a wrong tap: the place lines, the near go's own far line, or the slip's line. */
function slipLine(go, slip) {
	if (go.kind === "place") return PLACE_LINES[slip];
	if (go.kind === "near" && slip === "ten") return NEAR_FAR_LINES.ten;
	return SLIP_LINES[slip];
}
/** After a wrong place tap: which side the child's spot is on. */
var PLACE_LINES = {
	early: "That is too early. Try further along.",
	late: "That is too far. Try nearer the start."
};
/** "Let's look together": what the branch draws, by kind (place goes count jumps up to the number). */
function lookLine(go) {
	if (go.kind === "place") {
		const size = go.max >= 1e3 ? 100 : 10;
		const low = Math.floor(go.n / size) * size;
		return low === go.n ? `${go.n} is ${go.n / size} ${size === 100 ? "hundred" : "ten"}${go.n === size ? "" : "s"}. Count the jumps.` : `${go.n} is ${low} and ${go.n - low} more. Count the jumps.`;
	}
	if (go.kind === "read") return "Count the little jumps up from the nearest big number.";
	if (go.kind === "tens") return `Ten ${(go.step10 ?? 10) > 0 ? "more is one ten along" : "less is one ten back"}. The other jump is a different size.`;
	const word = go.max >= 1e3 ? "hundred" : "ten";
	return `Count how far ${go.n} is from the ${word} below and the ${word} above. The nearer one wins.`;
}
/** What the home screen says: who is flying, and "come back tomorrow" once today's cluster has changed. */
var homeLine = (title, doneToday) => doneToday ? `${title} ${WORDS.doneToday}` : title;
/** What the finish screen says: the reward, how the round went, then "next time: ..." when the child moved on a step. */
var finishLine = (main, how, nextStep) => [
	main,
	how,
	nextStep ? WORDS.nextStep(nextStep) : null
].filter(Boolean).join(" ");
//#endregion
//#region src/games/pigeon/Goes.tsx
/**
* Today's challenge at Pigeon's Number Line: ten goes on the berry branch (docs/PIGEON-PLAN.md).
*
*  - Place: tap where a number goes on the line (a lens on the zoom steps).
*  - Read: what number is at the arrow? Four number cards.
*  - Ten more, ten less: four number cards.
*  - Closer: which ten (or hundred) is the number nearest to? Four cards.
*
* Each go comes with its help level from the server (marksFor): 5 every ten marked (only the ends and the middle written), down to 0 the two ends. A wrong tap
* shows why (ShowWhy), a second one is "Let's look together" (LookTogether, the branch with every number marked and Bella
* naming the two marks either side), then "Now you try". The answer is never shown or said before the child has found it.
* Only the taps are sent; the server replays them.
*/
/**
* Height kept above and below the line (kit `room`), so it never moves when the reason is drawn. The most any go needs: the
* tallest jump arc and its label is about 60 picture units (a jump is never wider than a tenth of the line, or two tenths for
* a wrong ten more card), the arrow and its label 64. The same on the zoom lens, which needs nothing below.
*/
var ROOM = 72;
var ROOM_BELOW = 72;
var LENS_ROOM = 72;
var RIGHT_MS = 1900;
var WOBBLE_MS = 500;
/** How long a wrong tap on the sister shows its why-line, before the original go's right answer is marked. */
var SISTER_WHY_MS = 2600;
/** The very first go: after this long without a tap the hand points at the line. */
var GUIDE_MS = 2600;
var permilleOf = (go, value) => Math.min(1e3, Math.max(0, Math.round((value - go.lo) / (go.hi - go.lo) * 1e3)));
/** The kit line for a go at a help level, with the extra marks and points a screen wants. */
function lineFor(go, level, points, extraMarks = [], arcs = [], showPosts = false) {
	const mainMarks = marksFor(level, 0, go.max);
	const toLandmarks = (named) => named.map((value) => ({ value }));
	/** Big marks with no number written: the child counts them. Put first so a named mark wins in `dedupe`. */
	const toBig = (big) => big.map((value) => ({
		value,
		label: null
	}));
	const tickStep = (ticks) => ticks.length > 1 ? ticks[1] - ticks[0] : void 0;
	const posts = showPosts && go.posts ? go.posts.map((value) => ({ value })) : [];
	const landmarks = dedupe([
		...toBig(mainMarks.big),
		...toLandmarks(mainMarks.named),
		...posts,
		...go.lens ? [] : extraMarks
	]);
	const props = {
		min: 0,
		max: go.max,
		step: tickStep(mainMarks.ticks),
		landmarks
	};
	const branch = paint("line/branch");
	if (branch) props.backdrop = {
		href: branch,
		height: 36,
		middle: .68,
		opacity: .7
	};
	if (go.lens) {
		const lensMarks = marksFor(level, go.lens.lo, go.lens.hi);
		props.lens = {
			from: go.lens.lo,
			to: go.lens.hi,
			step: tickStep(lensMarks.ticks),
			landmarks: dedupe([
				...toBig(lensMarks.big),
				...toLandmarks(lensMarks.named),
				...extraMarks
			]),
			points,
			arcs,
			room: LENS_ROOM
		};
		props.room = 0;
		props.roomBelow = 0;
	} else {
		props.points = points;
		props.arcs = arcs;
		props.room = ROOM;
		props.roomBelow = ROOM_BELOW;
	}
	return props;
}
var dedupe = (marks) => [...new Map(marks.map((m) => [m.value, m])).values()];
function Goes({ guided = false, round, scenery, friend, sound, say, onDone, seenKinds, saveSeen }) {
	const goes = (0, import_react.useMemo)(() => showRound(round), [round]);
	const seenSet = useSeenKinds(seenKinds, saveSeen);
	const [taps, setTaps] = (0, import_react.useState)([]);
	const [at, setAt] = (0, import_react.useState)(0);
	const [phase, setPhase] = (0, import_react.useState)("ask");
	const [gs, setGs] = (0, import_react.useState)(NEW_GO);
	const [tapped, setTapped] = (0, import_react.useState)([]);
	const [lastSlip, setLastSlip] = (0, import_react.useState)(null);
	const [whyTap, setWhyTap] = (0, import_react.useState)(0);
	/** How many wrong taps there were when "Let's look together" began, so a later wrong tap in the redo says its slip line again. */
	const [tapsAtLook, setTapsAtLook] = (0, import_react.useState)(0);
	/** "Now you try one like it": the sister go (local only, never in `taps`) and the child's one wrong tap on it. Null when there is none. */
	const [sis, setSis] = (0, import_react.useState)(null);
	/** After a wrong tap on the sister: the original go's right answer is marked, so nobody is stuck. */
	const [stuck, setStuck] = (0, import_react.useState)(false);
	const [wobble, setWobble] = (0, import_react.useState)(null);
	const [peek, setPeek] = (0, import_react.useState)(false);
	const [pose, setPose] = (0, import_react.useState)("sit");
	const [struggle, setStruggle] = (0, import_react.useState)(false);
	const run = (0, import_react.useRef)(0);
	const since = (0, import_react.useRef)(Date.now());
	/** When this go appeared, for the question note. */
	const goAt = (0, import_react.useRef)(Date.now());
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
	const { look, start: startLook, skip } = useLookTogether(say);
	const guideHand = useGuidedFirstGo(guided && at === 0, GUIDE_MS);
	const go = goes[Math.min(at, goes.length - 1)];
	/** True from the go's start until its demo has ended or been skipped: the real go waits, and nothing is tappable. */
	const demoing = hasDemo(go) && !seenSet.has("zoom");
	const kindDemo = useKindDemo({
		kind: demoing ? DEMO_KIND : null,
		seen: seenSet,
		mark: seenSet.mark,
		steps: DEMO_STEPS,
		say
	});
	/** The go on screen: the sister during "Now you try", else the go itself. */
	const cur = sis ? sis.go : go;
	const curTapped = sis ? sis.wrong === null ? [] : [sis.wrong] : tapped;
	const wrongs = sis ? 0 : gs.wrong;
	const pic = pictureFor(cur, wrongs, curTapped, struggle);
	const canPeek = go.l === 1 && round.help !== "off" && pic.level <= 1;
	const level = pic.level <= 1 && (pic.peekOpen || peek) ? 3 : pic.level;
	const seen = gs.phase === "look" || gs.phase === "redo" ? 5 : level;
	(0, import_react.useEffect)(() => {
		if (at === 0) heading.current?.focus();
		let live = true;
		tappedYet.current = false;
		since.current = Date.now();
		goAt.current = Date.now();
		setPose("sit");
		setPeek(false);
		guideHand.start();
		if (!demoing) say(askLine(go), () => {
			if (live && !tappedYet.current) since.current = Date.now();
		});
		return () => {
			live = false;
		};
	}, [
		at,
		goes,
		demoing
	]);
	(0, import_react.useEffect)(() => {
		if (sis && sis.wrong === null) say(WORDS.nowYouTry, () => say(askLine(sis.go)));
	}, [sis?.go]);
	function nextGo(all) {
		clearTimers();
		noteQuestion({
			spot: "Pigeon number line",
			skipped: false,
			ms: Math.max(0, Date.now() - goAt.current - RIGHT_MS)
		});
		setSis(null);
		setStuck(false);
		if (at + 1 < goes.length) {
			setAt(at + 1);
			setPhase("ask");
			setGs(NEW_GO);
			setTapped([]);
			setLastSlip(null);
			setTapsAtLook(0);
			return;
		}
		setPhase("done");
		later(400, () => onDone(all));
	}
	/** A right tap finishes the go: the card is shown right, the friend eats, and the next go comes. */
	function rightTap(next) {
		clearTimers();
		const kind = kindOfKey(go.key);
		if (kind) seenSet.mark([kind]);
		setGs(stepGo(gs, "right"));
		run.current = gs.wrong > 0 ? run.current + 1 : 0;
		if (run.current >= 3) setStruggle(true);
		setPhase("right");
		setPose("eat");
		say(WORDS.right[at % WORDS.right.length]);
		if (sound) playSound("badge");
		later(RIGHT_MS, () => nextGo(next));
	}
	/** A tap on the sister. It is never saved or sent: a right one ends the go with the ORIGINAL go's right pick, which is what the server replays. */
	function pickSister(sister, value) {
		if (sis?.wrong != null) return;
		tappedYet.current = true;
		if (tapRight(sister, value)) {
			const now = Date.now();
			const next = [...taps, {
				pick: go.kind === "place" ? permilleOf(go, go.n) : go.answer,
				ms: now - since.current
			}];
			since.current = now;
			setTaps(next);
			rightTap(next);
			return;
		}
		const slip = sister.kind === "place" ? tapValue(sister, value) < sister.n ? "early" : "late" : sister.wrongs.find((w) => w.n === value)?.kind ?? "one";
		setSis({
			go: sister,
			wrong: value
		});
		setLastSlip(slip);
		setWobble(value);
		setWhyTap((n) => n + 1);
		if (sound) playSound("tap");
		later(WOBBLE_MS, () => setWobble(null));
		say(slipLine(sister, slip));
		later(SISTER_WHY_MS, () => {
			setSis(null);
			setLastSlip(null);
			setStuck(true);
		});
	}
	function pick(value) {
		if (phase !== "ask" || gs.phase === "look") return;
		if (sis) return pickSister(sis.go, value);
		tappedYet.current = true;
		guideHand.stop();
		const now = Date.now();
		const next = [...taps, {
			pick: value,
			ms: now - since.current
		}];
		since.current = now;
		setTaps(next);
		if (!tapRight(go, value)) {
			const state = stepGo(gs, "wrong");
			setGs(state);
			setTapped((t) => [...t, value]);
			setWobble(value);
			setWhyTap((n) => n + 1);
			if (sound) playSound("tap");
			later(WOBBLE_MS, () => setWobble(null));
			const slip = go.kind === "place" ? tapValue(go, value) < go.n ? "early" : "late" : go.wrongs.find((w) => w.n === value)?.kind ?? "one";
			setLastSlip(slip);
			if (state.phase === "look") {
				setTapsAtLook(tapped.length + 1);
				startLook({
					anchor: at,
					steps: 3,
					openingLine: WORDS.lookTitle,
					fillLine: lookLine(go),
					onEnd: () => {
						const sister = sisterGo(round, at, go);
						setSis(sister ? {
							go: sister,
							wrong: null
						} : null);
						setGs((s) => stepGo(s, "lookDone"));
					}
				});
			} else say(slipLine(go, slip));
			return;
		}
		rightTap(next);
	}
	const made = at + (phase === "ask" ? 0 : 1);
	const solved = phase !== "ask";
	const slipText = lastSlip ? slipLine(cur, lastSlip) : "";
	const lastTap = curTapped.length ? curTapped[curTapped.length - 1] : null;
	/** The child's last wrong answer in the line's own units: where they tapped, or the card. */
	const lastValue = lastTap === null ? null : cur.kind === "place" ? tapValue(cur, lastTap) : lastTap;
	const ringAt = lastValue !== null && !solved && lastValue >= cur.lo && lastValue <= cur.hi ? [{
		value: lastValue,
		look: "ring"
	}] : [];
	const marked = solved || stuck;
	const rightDot = marked ? [{
		value: cur.kind === "near" || cur.kind === "tens" ? cur.answer : cur.n,
		label: String(cur.kind === "near" || cur.kind === "tens" ? cur.answer : cur.n),
		tone: "landmark"
	}] : [];
	const arrow = cur.kind === "read" && !solved ? [{
		value: cur.n,
		look: "arrow"
	}] : [];
	const mark = cur.kind === "tens" || cur.kind === "near" ? [{
		value: cur.n,
		label: String(cur.n)
	}] : [];
	const reason = (gs.phase === "look" || gs.phase === "redo") && !solved && (!sis || sis.wrong !== null) ? reasonFor(cur, lastValue) : null;
	const points = reason ? [...reason.points, ...stuck && cur.kind !== "place" ? rightDot : []] : [
		...arrow,
		...mark,
		...ringAt,
		...rightDot
	];
	const arcs = reason ? reason.arcs : [];
	const bandMarks = pic.band ? pic.band.map((value) => ({ value })) : [];
	const lookMarks = look && go.kind === "place" ? lookMarksFor(go, look.filled) : [];
	const lineProps = lineFor(cur, seen, points, [...bandMarks, ...lookMarks], arcs, gs.phase === "look" || gs.phase === "redo" || solved);
	const label = cur.kind === "place" ? `A branch from ${cur.lens ? cur.lens.lo : 0} to ${cur.lens ? cur.lens.hi : cur.max}. Tap where ${cur.n} goes.` : cur.kind === "read" ? `A branch from 0 to ${cur.max} with an arrow at a number.` : `A branch from 0 to ${cur.max}.`;
	const canTapLine = cur.kind === "place" && phase === "ask" && gs.phase !== "look";
	const cards = phase === "ask" ? pic.choices : cur.choices;
	const picture = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberLine, {
		...lineProps,
		label,
		onPick: canTapLine ? (v) => pick(permilleOf(cur, v)) : void 0,
		pickOn: cur.lens ? "lens" : "line",
		className: "pg-line"
	});
	if (demoing) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `pg-play pg-scene--${scenery}`,
		style: sceneStyle(scenery),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "pg-sr",
				tabIndex: -1,
				ref: heading,
				children: WORDS.demoTitle
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pg-top",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pg-progress",
					"aria-label": WORDS.goesDone(made, 10),
					children: Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i < made ? "pg-pip pg-pip--done" : "pg-pip" }, i))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pg-stage",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "pg-stage__friend",
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
							friend,
							pose: "sit"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "pg-ask",
						"aria-live": "polite",
						children: DEMO_STEPS[kindDemo.step]?.line
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoScene, { step: kindDemo.step })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoBar, {
				prefix: "pg",
				skipLabel: WORDS.skip,
				canSkip: kindDemo.canSkip,
				onSkip: kindDemo.skip
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `pg-play pg-scene--${scenery}`,
		style: sceneStyle(scenery),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "pg-sr",
				tabIndex: -1,
				ref: heading,
				children: cur.kind === "place" ? WORDS.tapLine : WORDS.pickCard
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pg-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pg-progress",
					"aria-label": WORDS.goesDone(made, 10),
					children: Array.from({ length: 10 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i < made ? "pg-pip pg-pip--done" : "pg-pip" }, i))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HearAgain, {
					prefix: "pg",
					label: WORDS.hearAgain,
					onHear: () => say(askLine(cur))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pg-stage",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "pg-stage__friend",
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
							friend,
							pose
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "pg-ask",
						"aria-live": "polite",
						children: askLine(cur)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `pg-branch${canTapLine ? " pg-branch--tap" : ""}`,
						children: [picture, guideHand.pointing && canTapLine && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "pg" })]
					}),
					canPeek && !peek && phase === "ask" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "pg-button pg-peek",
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
			}, `${at}${sis ? "s" : ""}`),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pg-reason",
				children: [
					gs.phase === "why" && lastSlip && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShowWhy, {
						prefix: "pg",
						tapKey: whyTap,
						picture: null,
						line: slipText
					}),
					gs.phase === "look" && look && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LookTogether, {
						prefix: "pg",
						title: WORDS.lookTitle,
						picture: null,
						line: lookLine(go),
						skipLabel: WORDS.skip,
						canSkip: look.canSkip,
						onSkip: skip
					}),
					gs.phase === "redo" && (sis ? sis.wrong === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NowYouTry, {
						prefix: "pg",
						line: WORDS.nowYouTry
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShowWhy, {
						prefix: "pg",
						tapKey: whyTap,
						picture: null,
						line: slipText
					}) : stuck && (tapped.length <= tapsAtLook || !lastSlip) ? null : tapped.length <= tapsAtLook || !lastSlip ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NowYouTry, {
						prefix: "pg",
						line: WORDS.nowYouTry
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShowWhy, {
						prefix: "pg",
						tapKey: whyTap,
						picture: null,
						line: slipText
					}))
				]
			}),
			cur.kind !== "place" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `pg-cards pg-cards--${cur.kind}`,
				role: "group",
				"aria-label": WORDS.pickCard,
				children: cards.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: gs.phase === "look",
					className: `pg-choice${wobble === n ? " pg-choice--wobble" : ""}${marked && n === cur.answer ? " pg-choice--right" : ""}${solved && n !== cur.answer ? " pg-choice--off" : ""}`,
					onClick: () => pick(n),
					"aria-label": String(n),
					children: n
				}, `${at}${sis ? "s" : ""}-${n}`))
			})
		]
	});
}
/** What "Let's look together" fills in for a place go: the mark below, then the mark above the number. */
function lookMarksFor(go, filled) {
	const size = go.max >= 1e3 && !go.lens ? 100 : go.lens && go.hi - go.lo <= 10 ? 1 : 10;
	const low = Math.floor(go.n / size) * size;
	return [...filled >= 1 ? [{ value: low }] : [], ...filled >= 2 && low + size <= go.hi ? [{ value: low + size }] : []];
}
//#endregion
//#region src/games/pigeon/PigeonGame.tsx
/**
* Pigeon’s Number Line (docs/PIGEON-PLAN.md): each day, ten goes on the berry branch, placing, reading and comparing numbers on a
* line. Each day's first finish turns one berry cluster (bronze, then silver, then gold); thirty days win the Golden Berry
* Branch, and a new friend flies a new branch. The screens only show what the backend says. Copied from Tūī’s Ten Tree (a model, not a dependency).
*/
/** This game talks unless it's turned off: many of its players read slowly. Remembered on this device. */
var VOICE_KEY = "pigeon-voice";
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
function PigeonGame({ backend, onExit, extra }) {
	const [state, setState] = (0, import_react.useState)(null);
	const [screen, setScreen] = (0, import_react.useState)({ kind: "loading" });
	const [failed, setFailed] = (0, import_react.useState)(null);
	const fail = (0, import_react.useCallback)((e) => setFailed(e instanceof PigeonError ? e.message : WORDS.wentWrong), []);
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
		if (soundOn) playSound(result.goldenBranch ? "win" : "badge");
	}, fail);
	const rootRef = (0, import_react.useRef)(null);
	useGameKeys(rootRef, screen.kind !== "play");
	let body;
	if (failed) body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "pg-message",
		children: failed
	});
	else if (!state || screen.kind === "loading") body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "pg-message",
		children: "…"
	});
	else if (screen.kind === "play") {
		const branch = branchAfter(state.daysDone);
		body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Goes, {
			guided: state.daysDone === 0,
			round: screen.round,
			scenery: branch.today,
			friend: branch.friend,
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
		className: "pg-root pg-root--cover",
		ref: rootRef,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pg-bar kit-ph-bar",
				children: [
					onExit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "pg-button",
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
						className: "pg-button",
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
						className: "pg-button",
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "pg-button" })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TurnPhoneCard, { want: "landscape" }),
			body,
			extra?.({ reload })
		]
	});
}
/** The berry branch on the home and finish screens: ten clusters along the branch, and the friend perched on it. */
function Branch({ scenery, clusters, friend, pose }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `pg-tree pg-scene--${scenery}`,
		style: sceneStyle(scenery),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "pg-tree__clusters",
			role: "img",
			"aria-label": `${clusters.filter((c) => c.metal !== "green").length} of 10 clusters changed`,
			children: clusters.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "pg-tree__spot",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cluster, {
					metal: c.metal,
					glow: c.glow
				})
			}, i))
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "pg-tree__friend",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Friend, {
				friend,
				pose
			})
		})]
	});
}
function Home({ state, say, onPlay }) {
	const branch = branchAfter(state.daysDone);
	const name = FRIEND_NAMES[branch.friend];
	const doneToday = state.lastDay === state.today;
	const title = branch.day === 0 && branch.prizes > 0 ? WORDS.nextFriend(name) : WORDS.wants(name);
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
		className: "pg-home kit-ph-home",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Branch, {
			scenery: branch.today,
			clusters: branch.clusters.map((metal) => ({ metal })),
			friend: branch.friend,
			pose: "sit"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pg-panel kit-ph-panel",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					tabIndex: -1,
					ref: heading,
					children: title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "pg-day",
					children: WORDS.dayCount(Math.min(branch.day + 1, DAYS_PER_BRANCH))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NextPartChip, {
					noun: WORDS.part,
					done: doneToday,
					onHear: say
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "pg-chip",
					children: WORDS.step(state.step)
				}),
				doneToday && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: WORDS.doneToday }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--play pg-play-button kit-ph-go",
					"data-key": "enter",
					onClick: onPlay,
					children: doneToday ? WORDS.playAgain : WORDS.play
				}),
				branch.prizes > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "pg-shelf",
					"aria-label": WORDS.prizesWon(branch.prizes),
					children: Array.from({ length: branch.prizes }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "pg-shelf__prize",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoldenBranch, {})
					}, i))
				})
			]
		})]
	});
}
/** A cluster changes colour, or, on the thirtieth day, the Golden Berry Branch is won. */
function Finish({ result, say, onNext }) {
	const branch = branchAfter(result.goldenBranch ? result.daysDone - 1 : result.daysDone);
	const clusters = result.goldenBranch ? Array.from({ length: 10 }, () => ({
		metal: "gold",
		glow: true
	})) : branch.clusters.map((metal, i) => ({
		metal,
		glow: i === result.clusterChanged
	}));
	const changed = result.clusterChanged === null ? null : clusters[result.clusterChanged].metal;
	const name = FRIEND_NAMES[branch.friend];
	const main = result.goldenBranch ? WORDS.goldenBranch(name) : changed ? WORDS.clusterTurned(changed) : WORDS.doneToday;
	const up = result.step !== result.stepBefore ? result.step : null;
	const how = WORDS.how[finishBand(result.firstRight)];
	const line = finishLine(main, how, up);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `pg-home kit-ph-home${result.goldenBranch ? " pg-home--prize" : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Branch, {
			scenery: result.goldenBranch ? "gold" : branch.today,
			clusters,
			friend: branch.friend,
			pose: "cheer"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(WhatsNext, {
			prefix: "pg",
			game: "pigeon",
			wearMe: result.goldenBranch,
			title: main,
			spoken: line,
			buttonLabel: "OK",
			say,
			onNext,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "pg-chip",
					children: how
				}),
				up && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "pg-chip",
					children: WORDS.nextStep(up)
				}),
				result.goldenBranch && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pg-prize",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoldenBranch, {})
				})
			]
		})]
	});
}
//#endregion
//#region src/games/pigeon/PigeonPlay.tsx
/**
* Pigeon’s Number Line in the hub, on the school's `pigeon` server function (src/data/pigeon.ts). The preview plays the same
* screens on the browser-only trial backend instead.
*/
function PigeonPlay() {
	const navigate = useNavigate();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PigeonGame, {
		backend: livePigeon,
		onExit: () => navigate("/")
	});
}
//#endregion
export { PigeonPlay };

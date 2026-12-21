import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { $ as MOMENT_TITLE, Q as MOMENT_LINE, X as SpoutError, Y as liveSpout, Z as BONUS_SHARE } from "./registry-CrLE76EO.js";
import { t as sharedAudio } from "./audio-ZrG5zczU.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { t as MusicButton } from "./GameMusic-D725CURl.js";
import { An as Vector3, Cn as TorusGeometry, Dt as Matrix4, E as ConeGeometry, En as UnsignedByteType, F as DirectionalLight, H as Float32BufferAttribute, Ht as PerspectiveCamera, In as QuestionModal, K as Frustum, Kt as Points, L as DynamicDrawUsage, Ot as Mesh, Q as IcosahedronGeometry, S as ClampToEdgeWrapping, W as Fog, Wt as PlaneGeometry, Y as Group, Yt as Quaternion, Z as HemisphereLight, _ as BufferGeometry, _n as Sprite, _t as LinearFilter, an as SRGBColorSpace, bn as Texture, bt as LinearSRGBColorSpace, cn as ShaderMaterial, g as BufferAttribute, h as BoxGeometry, in as RingGeometry, j as DataTexture, jn as Vector4, jt as MeshLambertMaterial, k as CylinderGeometry, kt as MeshBasicMaterial, l as WebGLRenderer, mn as SphereGeometry, n as mergeGeometries, nn as RedFormat, pn as Sphere, rn as RepeatWrapping, rt as InstancedMesh, sn as Scene, v as CanvasTexture, vn as SpriteMaterial, w as Color, x as CircleGeometry, xn as TextureLoader, z as Euler } from "./index-BBKM3kX_.js";
import { $ as airport_panel_default, A as suburb_pavement_default, B as moon_plate_default, C as denseCore_default$1, D as suburb_wall_default, E as cashValue_default, F as prop_stone_default, G as harbor_dock_default, H as moon_dust_default, I as prop_leaves_default, J as farm_planks_default, K as farm_wheat_default, L as prop_cloth_default, M as spaceport_sand_default, N as spaceport_pad_default, O as suburb_roof_default, P as prop_wood_default, Q as downtown_plaza_default, R as prop_carpaint_default, S as eventHorizon_default$1, T as combo_default, U as harbor_planks_default, V as moon_panel_default, W as harbor_metal_default, X as downtown_wall_default, Y as farm_dirt_default, Z as downtown_roof_default, _ as headStart_default, a as farm_800_default, at as farm_default, b as gravityWell_default$1, c as wormhole_default$1, d as speed_default$1, et as airport_apron_default, f as roundTime_default, g as magnet_default$1, h as mega_default$1, i as harbor_800_default, it as harbor_default, j as suburb_grass_default, k as suburb_road_default, l as vortex_default$1, m as offline_default, n as spaceport_800_default, nt as spaceport_default, o as downtown_800_default, ot as downtown_default, p as quantumHelpers_default$1, q as farm_shingles_default, r as moon_800_default, rt as moon_default, s as airport_800_default, st as airport_default, t as suburb_800_default, tt as suburb_default, u as startSize_default$1, v as hawking_default, w as dash_default, x as golden_default, y as growth_default, z as prop_bark_default } from "./suburb-800-D7TdPoFI.js";
import { t as pip_default } from "./pip-DMKKrI1Y.js";
import { t as spout_small_default } from "./spout-small-DvAFpZhR.js";
//#region src/games/spout/words.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Every fixed line Spout Town shows and Bella can say (docs/SPOUT-PLAN.md): Pip's welcome guide, the brick cart lines and
* How to play (its numbers read from shared/spout/config.ts). The screens use these words and voiceLines.ts builds the
* clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here
* (the question pop-up has its own Hear it).
*/
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/spout/";
/** Pip the pūkeko's welcome guide, one card at a time (first go, and again from How to play). */
var GUIDE = [
	{
		title: "Welcome to Spout Town!",
		say: "Kia ora, I am Pip! You steer a magic spout. Drag, or use the mouse or arrow keys, to move it over the bare land."
	},
	{
		title: "Build what glows",
		say: "Green plots fit your spout. Pass over them and they pop up out of the ground! Build lots to grow, then you can build houses, towers and even planes."
	},
	{
		title: "Maths moments",
		say: "When the clock runs out, answer a maths question for extra time. After a round, answer for rent day bonus cash."
	},
	{
		title: "The shop",
		say: "Spend your cash on upgrades. Every buy needs a right answer. A wrong answer keeps your cash safe."
	}
];
var GUIDE_DONE = "Time to build!";
var SAY_VISIT_DONE = "Brick cart finished! Well done.";
/** The brick cart line beside the buttons. */
var visitLine = (answered) => `Brick cart: ${answered} of 5`;
var visitDone = (points) => `Brick cart finished! +${points} points`;
var HOW_TO_PLAY = [
	"Steer the spout: drag on a screen, or move the mouse, or use the arrow keys or W A S D.",
	"Green plots fit your spout. Pass over one and it is built. Each one gives cash and helps you grow.",
	"Grey plots are too big for now. Grow first, then come back.",
	"Build big enough and new maps open, from the suburb to the farm, the city, the harbour, the airport and space!",
	`When the clock runs out, answer a maths question for 10 more seconds.`,
	`After a round, tap Rent day and answer for ${BONUS_SHARE * 100} percent more cash.`,
	"In the shop, every upgrade needs a right answer. A wrong answer keeps your cash, so just try again.",
	"Use Dash, Sprinkle Burst and Mega Spout with the round buttons, or the keys 1, 2 and 3.",
	`A brick cart is 5 maths moments. Finish one for 2 points, plus 1 for each right answer.`
];
//#endregion
//#region src/games/spout/Goals.tsx
/**
* Spout Town's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
* from the server's tallies (the same numbers the achievements are counted from). The game's own Builder medals and
* Town Book are in its own tabs.
*/
var import_jsx_runtime = require_jsx_runtime();
/** The same goals as the migrations (the spout migration: achievements and the trophy). */
var GOALS = [
	{
		emoji: "🧱",
		name: "First Brick Cart",
		how: "Finish your first brick cart (answer 5 maths questions).",
		measure: "visits",
		goal: 1
	},
	{
		emoji: "⏱️",
		name: "Beat the Clock",
		how: "When the clock runs out, answer right for extra time.",
		measure: "overtime",
		goal: 1
	},
	{
		emoji: "💰",
		name: "Rent Collector",
		how: "Win 10 rent days after rounds.",
		measure: "bonus",
		goal: 10
	},
	{
		emoji: "🛒",
		name: "Smart Builder",
		how: "Buy 10 things in the shop.",
		measure: "shop",
		goal: 10
	},
	{
		emoji: "⏰",
		name: "Time Keeper",
		how: "Win extra time 25 times.",
		measure: "overtime",
		goal: 25
	},
	{
		emoji: "🏗️",
		name: "Busy Builder",
		how: "Finish 25 brick carts.",
		measure: "visits",
		goal: 25
	},
	{
		emoji: "📅",
		name: "Daily Builder",
		how: "Finish a brick cart on 10 different days.",
		measure: "days",
		goal: 10
	},
	{
		emoji: "🏙️",
		name: "Master Builder",
		how: "Buy 50 things in the shop.",
		measure: "shop",
		goal: 50
	},
	{
		emoji: "💥",
		name: "Big Bang!",
		how: "Start your town again with a Big Bang for Stardust.",
		measure: "singularities",
		goal: 1
	},
	{
		emoji: "⭐",
		name: "Star Maker",
		how: "Reach Big Bang tier 5.",
		measure: "tier",
		goal: 5
	},
	{
		emoji: "🌌",
		name: "Whole New Universe",
		how: "Reach Big Bang tier 10.",
		measure: "tier",
		goal: 10,
		reward: "Wins the gold title “The Creator”!"
	},
	{
		emoji: "🏆",
		name: "Spout Town Cup (trophy)",
		how: "Finish a brick cart on 20 different days.",
		measure: "days",
		goal: 20,
		trophy: true
	}
];
function Goals({ load, onClose }) {
	const [tallies, setTallies] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let live = true;
		load().then((t) => {
			if (live) setTallies(t);
		}).catch(() => {});
		return () => {
			live = false;
		};
	}, [load]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "spg-cover spg-cover--soft",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "spg-card spg-goals",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "spg-goals-title",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "spg-goals-title",
					children: "Goals"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "spg-goals__sub",
					children: "Things to do in Spout Town. Extra time, rent days and shop buys each need one maths answer."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "spg-goals__list",
					children: GOALS.map((g) => {
						const have = tallies ? Math.min(g.goal, tallies[g.measure] ?? 0) : 0;
						const done = !!tallies && have >= g.goal;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: `spg-goal${done ? " spg-goal--done" : ""}${g.trophy ? " spg-goal--trophy" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "spg-goal__emoji",
									"aria-hidden": "true",
									children: done ? "✅" : g.emoji
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "spg-goal__words",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: g.name }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: g.how }),
										g.reward && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "spg-goal__reward",
											children: ["🏅 ", g.reward]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "spg-goal__bar",
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${have / g.goal * 100}%` } })
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "spg-goal__count",
									children: tallies ? `${have}/${g.goal}` : "…"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "spg-say",
									onClick: () => speak(`${g.name}. ${g.how}`, VOICE_FOLDER),
									"aria-label": `Hear: ${g.name}`,
									children: "🔈"
								})
							]
						}, g.name);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "spg-card__btns",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "spg-hbtn spg-hbtn--main",
						onClick: onClose,
						autoFocus: true,
						children: "Close"
					})
				})
			]
		})
	});
}
//#endregion
//#region src/games/spout/HubButtons.tsx
/**
* Spout Town fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to the
* hub, How to play and the sound switch sit on the game instead (top left, under the size ring: the game's own bar is along the top).
*/
function HubButtons({ onHelp, onGoals }) {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "spg-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "spg-hbtn",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "spg-hbtn__word",
					children: "Hub"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "spg-hbtn",
				onClick: onGoals,
				"aria-label": "Goals",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "🏆"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "spg-hbtn__word",
					"aria-hidden": "true",
					children: "Goals"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "spg-hbtn",
				onClick: onHelp,
				"aria-label": "How to play",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: "spg-hbtn__icon",
					children: "?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "spg-hbtn__word",
					"aria-hidden": "true",
					children: "How to play"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "spg-hbtn",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "spg-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MusicButton, { className: "spg-hbtn" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "spg-hbtn" })
		]
	});
}
//#endregion
//#region src/games/spout/town/config/balance.ts
/**
* Every tunable economy number lives here. Formulas that use them are in core/economy.ts.
* Spout Town: every number is Snack Hole's, unchanged. Only names, descriptions and spout
* colours differ (ids are kept so saves, balance and art file names match).
*/
var SIZE$1 = {
	baseRadius: .75,
	radiusGrowth: 1.125,
	/**
	* XP needed for L -> L+1 is xpCoef * R(L)^xpExp * ramp(L), and a prop gives
	* footprint^objXpExp XP. Equal exponents keep the number of your-size props needed per level
	* constant, so growth does not stall as the hole gets bigger. ramp(L) =
	* min(1, (L + rampStart) / rampLevels) makes the first few levels quick.
	*/
	xpCoef: 8,
	xpExp: 2,
	objXpExp: 2,
	rampStart: 2,
	rampLevels: 6,
	/** Fraction of the first level's XP the hole starts each round with. */
	startXp: .5,
	/**
	* Props close to the hole's size give extra XP: x(1 + frontierBonus * (f / (fit R))^frontierExp).
	* Sparse top tiers (a few huge landmarks) still grow you; piles of tiny props matter less.
	*/
	frontierBonus: 3,
	frontierExp: 3,
	/** Object fits when footprint <= fit * R. */
	fit: .9,
	speedBase: 4.5,
	speedPerRadius: 2.1
};
/**
* Cash value of a prop: coef * footprint^exp * (1 + height / heightDiv) * type multiplier. A low
* exponent keeps income growing steadily with size instead of jumping when a tier of big props
* becomes edible.
*/
var VALUE = {
	coef: 6,
	exp: 1.3,
	heightDiv: 20
};
var ROUND = {
	baseTime: 60,
	perLevel: 10
};
/**
* A round ends early once nothing reachable is left (see World.snackedOut). It pays a bonus of
* `bonusPerSecond` x round cash per second left, up to `bonusCap`.
*/
var ROUND_END = {
	checkEvery: .5,
	endDelay: 1.6,
	bonusPerSecond: .01,
	bonusCap: .5
};
var COMBO = {
	baseWindow: 1.2,
	windowPerLevel: .15,
	perStack: .02,
	baseCap: 2,
	capPerLevel: .15
};
var MAGNET = {
	/** pull range = R * (rangeBase + rangePerLevel * lvl) for lvl >= 1 */
	rangeBase: .15,
	rangePerLevel: .12,
	/** pull speed = (pullBase + pullPerRadius * R) * (1 + pullPerLevel * lvl) */
	pullBase: 2,
	pullPerRadius: 1.5,
	pullPerLevel: .08
};
/**
* Capped tracks with few, chunky levels (each one changes a round by ~10% or more). Costs grow
* geometrically (base * growth^level) and no track has milestone multipliers. Every price here
* is in Suburb money: the shop multiplies it by the newest unlocked map's value multiplier and
* 4^tier (economy.ts, priceScale). Helper and ability prices are fixed instead (HELPERS, ABILITIES).
*/
var UPGRADES = [
	{
		id: "startSize",
		name: "Starting Size",
		icon: "⭕",
		desc: "Start each round with a bigger spout.",
		base: 55,
		growth: 1.25,
		max: 50,
		unlockAt: 0
	},
	{
		id: "speed",
		name: "Speed",
		icon: "💨",
		desc: "Zoom around the map 8% faster.",
		base: 75,
		growth: 3.25,
		max: 8,
		unlockAt: 0
	},
	{
		id: "cashValue",
		name: "Rent",
		icon: "💰",
		desc: "Everything you build earns 26% more.",
		base: 125,
		growth: 2.8,
		max: 10,
		unlockAt: 0
	},
	{
		id: "roundTime",
		name: "Round Time",
		icon: "⏱️",
		desc: "+10 seconds per round.",
		base: 500,
		growth: 2.8,
		max: 4,
		unlockAt: 0
	},
	{
		id: "growth",
		name: "Growth Rate",
		icon: "📈",
		desc: "Gain size 10% faster.",
		base: 185,
		growth: 2.8,
		max: 6,
		unlockAt: 100
	},
	{
		id: "magnet",
		name: "Long Spray",
		icon: "💦",
		desc: "Build plots that fit from a little further away.",
		base: 250,
		growth: 2.95,
		max: 8,
		unlockAt: 300
	},
	{
		id: "combo",
		name: "Combo Window",
		icon: "🔥",
		desc: "Longer combo window and a higher combo cap.",
		base: 620,
		growth: 2.5,
		max: 8,
		unlockAt: 1500
	},
	{
		id: "golden",
		name: "Golden Touch",
		icon: "✨",
		desc: "More plots are golden. Golden plots are worth x10.",
		base: 6200,
		growth: 2.35,
		max: 8,
		unlockAt: 15e3
	},
	{
		id: "offline",
		name: "Offline Vault",
		icon: "🌙",
		desc: "Earn for 1 more hour while you are away.",
		base: 3700,
		growth: 3,
		max: 4,
		unlockAt: 5e3
	}
];
/** Golden props: chance per prop each round (base + per Golden Touch level) and value multiplier. */
var GOLDEN = {
	baseChance: .01,
	chancePerLevel: .01,
	valueMul: 10
};
/**
* In-round random events (not in the hub demo). At round start each event the map
* supports rolls its `chance`; the ones that hit play one at a time, the first after `firstAt`
* seconds and the next `gap` seconds after the previous ends, while at least `minLeft` seconds
* remain (an event that no longer fits is skipped).
*/
var EVENTS = {
	chance: {
		rush: .3,
		ufo: .25,
		stampede: .35
	},
	firstAt: [8, 16],
	gap: [4, 8],
	minLeft: 12,
	rush: {
		count: 18,
		duration: 16
	},
	ufo: {
		drops: 10,
		dropEvery: .8,
		crossTime: 13
	},
	stampede: {
		count: 18,
		duration: 18,
		speed: [5, 6.5]
	}
};
var CASH_VALUE = { perLevel: .26 };
var SPEED_PER_LEVEL = .08;
var GROWTH_PER_LEVEL = .1;
/**
* Coming back pays `roundsPerHour` x the average cash of your last `recentRounds` rounds per hour
* away, up to the cap. A full 8 h base cap is worth 4 rounds: a welcome-back bonus, never better
* than playing.
*/
var OFFLINE = {
	baseCapHours: 8,
	capPerLevel: 1,
	roundsPerHour: .5,
	minSeconds: 180,
	recentRounds: 5
};
var HELPERS = {
	unlockAt: 800,
	/** Fixed cash prices, x4 per Singularity tier only: unlocking a map never raises them. */
	countCosts: [
		38e3,
		617e3,
		656e4,
		177e6
	],
	levelBase: 132e3,
	levelGrowth: 2.51,
	levelMax: 10,
	baseRadius: .7,
	radiusGrowth: 1.13,
	maxRadius: 2.4,
	roundCashShare: .84,
	speed: 5
};
var ABILITIES = [
	{
		id: "dash",
		name: "Dash",
		icon: "⚡",
		key: "Space / 1",
		desc: "Burst of speed.",
		unlockCost: 3e5,
		levelCost: 267e4,
		levelGrowth: 3.25,
		unlockAt: 2500,
		duration: .6,
		cooldown: 7,
		startCharge: 1,
		maxLevel: 5
	},
	{
		id: "vortex",
		name: "Sprinkle Burst",
		icon: "🎇",
		key: "2",
		desc: "Builds every plot that fits nearby.",
		unlockCost: 222e4,
		levelCost: 741e4,
		levelGrowth: 3.34,
		unlockAt: 5e4,
		duration: 4,
		cooldown: 22,
		startCharge: 0,
		maxLevel: 5
	},
	{
		id: "mega",
		name: "Mega Spout",
		icon: "⛲",
		key: "3",
		desc: "For a short time your ring grows wider: +35%, and +10% more per level.",
		unlockCost: 369e5,
		levelCost: 856e5,
		levelGrowth: 2.32,
		unlockAt: 15e5,
		duration: 4,
		cooldown: 30,
		startCharge: 0,
		maxLevel: 5
	}
];
var ABILITY_LEVEL = {
	cooldownPerLevel: .12,
	durationPerLevel: .2,
	dashSpeed: 2.8,
	vortexRange: 3,
	vortexPull: 3,
	/** Mega Mouth radius x(megaScale + megaScalePerLevel * (level - 1)): x1.35 at level 1, x1.75 at 5. */
	megaScale: 1.35,
	megaScalePerLevel: .1
};
var MAPS$1 = [
	{
		id: "suburb",
		name: "Sunny Suburb",
		icon: "🏡",
		blurb: "Build leafy streets, parks and cosy houses.",
		goal: 16,
		needsSingularities: 0,
		valueMul: 1,
		sizeOffset: 0,
		xpMul: 1,
		seed: 1101
	},
	{
		id: "farm",
		name: "Happy Farm",
		icon: "🚜",
		blurb: "Build barns, fields and lots of animals.",
		goal: 18,
		needsSingularities: 0,
		valueMul: 9.7,
		sizeOffset: 9,
		xpMul: .81,
		seed: 3303
	},
	{
		id: "downtown",
		name: "Downtown",
		icon: "🏙️",
		blurb: "Build busy streets and towering skyscrapers.",
		goal: 25,
		needsSingularities: 0,
		valueMul: 50,
		sizeOffset: 16,
		xpMul: .63,
		seed: 2202
	},
	{
		id: "harbor",
		name: "Harbor",
		icon: "⚓",
		blurb: "Build containers, cranes and giant ships.",
		goal: 23,
		needsSingularities: 0,
		valueMul: 233,
		sizeOffset: 24,
		xpMul: .49,
		seed: 4404
	},
	{
		id: "airport",
		name: "Airport",
		icon: "✈️",
		blurb: "Build jets, hangars and a huge terminal.",
		goal: 27,
		needsSingularities: 1,
		valueMul: 870,
		sizeOffset: 26,
		xpMul: .94,
		seed: 5505
	},
	{
		id: "spaceport",
		name: "Spaceport",
		icon: "🚀",
		blurb: "Build launch towers, crawlers and rockets ready to fly.",
		goal: 28,
		needsSingularities: 2,
		valueMul: 970,
		sizeOffset: 36,
		xpMul: .87,
		seed: 7707
	},
	{
		id: "moon",
		name: "Moon Base",
		icon: "🌙",
		blurb: "Build big domes, moon buggies and suspicious cheese.",
		goal: 24,
		needsSingularities: 3,
		valueMul: 1080,
		sizeOffset: 37,
		xpMul: .81,
		seed: 6606
	}
];
/**
* Cash prices follow the newest unlocked map's value multiplier raised to this power (see
* priceScale): below 1, unlocking a map raises prices a little less than it raises payouts.
*/
var MAP_PRICE = { exp: .95 };
var MAP_COMPLETE_BONUS = .25;
/** Share of a map eaten that counts as clearing it (its 100% mark and MAP_COMPLETE_BONUS). */
var MAP_CLEARED_FRACTION = .9995;
/**
* ...but never before it spans this share of the map's width, so maps of small props (Suburb,
* Farm) still let the hole grow about as big, next to the map, as the others do.
*/
var MAP_SIZE_MIN_SPAN = .15;
/**
* Casual Tour: the maps in order with the base hole (no upgrades, abilities, helpers or golden
* props), no timer and no cash. The first map starts at size 1 and every later one at
* `entryLevel`, so the hole never drops back to a speck. Reaching a map's size goal opens the next
* one. Props give XP without the map's `xpMul`, which only slows upgraded players. Once what is
* left cannot grow the hole, it grows a level every ROUND_END.checkEvery seconds while a prop is
* still too big to fit, after waiting up to `catchUpPatience` for the props its size brought
* within reach to be eaten (World catch-up): no crumb hunt between size tiers, and every map can
* be cleared. `par` is the clear time in seconds for a map's third star: the casual player's
* median clear in `npm run sim:tour`, rounded up to 30 s, plus 30 s. Moon Base is 30 s over that,
* so third stars earned before `catchUpPatience` existed stay earned.
*/
var TOUR = {
	entryLevel: 10,
	/** Built-in magnet (Magnet upgrade levels; fractions allowed): the base hole has no upgrades. */
	magnetLevel: .5,
	/** Seconds catch-up waits for the player to eat the props the hole's size brought within reach. */
	catchUpPatience: 15,
	par: {
		suburb: 420,
		farm: 510,
		downtown: 300,
		harbor: 330,
		airport: 450,
		spaceport: 390,
		moon: 540
	}
};
/**
* Singularity. Dark Matter is based on lifetime cash: you have earned
* floor(coef * (lifetimeCash / divisor)^exponent) DM in total, and each Singularity pays what you
* have not claimed yet, so resetting at the same point again pays less and less. It becomes
* available once `unlockMap` is unlocked. After the first run that reaches the Moon Base goal,
* every such run raises the tier: maps start min(tier, tierSizeCap) sizes smaller, pay and cost
* tierScale^tier times more, and Dark Matter gains are x(1 + tierDmBonus * tier). The size cap
* keeps tiers endless: past it a tier only scales the numbers, so every map goal stays reachable
* (uncapped, Moon Base would start at size 1 from about tier 33). Each Singularity already done,
* up to `singularityDmCap`, also raises Dark Matter gains by `singularityDmBonus`: the first
* Singularity (and so the second run) pays as before, later ones pay x2 for the same lifetime
* cash. A higher cap keeps raising gains after the first ones, so later runs shrink fast
* (balance/NOTES.md).
*/
var PRESTIGE = {
	coef: 1.75,
	divisor: 1e6,
	exponent: .25,
	bonusPerDm: .1,
	unlockMap: "downtown",
	tierScale: 4,
	tierDmBonus: .1,
	singularityDmBonus: 1,
	singularityDmCap: 1,
	tierSizeCap: 10,
	/**
	* The Singularity panel calls it a good time to collapse once the Dark Matter formula has grown by
	* this share since the last Singularity (dmGrowth: before multipliers, so they do not move it).
	*/
	goodGain: .5
};
var DM_UPGRADES = [
	{
		id: "eventHorizon",
		name: "Bright Star",
		icon: "⭐",
		desc: "+25% cash per level.",
		base: 2,
		growth: 1.5,
		max: 25
	},
	{
		id: "denseCore",
		name: "Strong Spout",
		icon: "💪",
		desc: "+1 starting size per level.",
		base: 3,
		growth: 1.7,
		max: 20
	},
	{
		id: "headStart",
		name: "Head Start",
		icon: "🎁",
		desc: "Start each run with cash (x10 per level).",
		base: 2,
		growth: 2,
		max: 10
	},
	{
		id: "quantumHelpers",
		name: "Spout Twins",
		icon: "👯",
		desc: "Little spouts are 50% bigger and faster per level.",
		base: 3,
		growth: 1.8,
		max: 4
	},
	{
		id: "gravityWell",
		name: "Wide Spray",
		icon: "💦",
		desc: "+1 Long Spray level for free, per level.",
		base: 3,
		growth: 1.8,
		max: 10
	},
	{
		id: "hawking",
		name: "Night Shift",
		icon: "🌙",
		desc: "+4 h of earning while you are away.",
		base: 10,
		growth: 1,
		max: 1
	},
	{
		id: "wormhole",
		name: "Keep the Map",
		icon: "🗺️",
		desc: "Keep your unlocked maps through a Big Bang.",
		base: 40,
		growth: 1,
		max: 1
	}
];
/** Quantum Helpers: helper radius and speed bonus per level. */
var QUANTUM_PER_LEVEL = .5;
var SKINS = [
	{
		id: "classic",
		name: "Fountain Blue",
		rim: "#3cc8ff",
		glow: "#a6ecff",
		swirl: "spiral",
		swirlColor: "#1673c9",
		cost: 0
	},
	{
		id: "mint",
		name: "Mint Splash",
		rim: "#3be0b0",
		glow: "#8affd9",
		swirl: "rings",
		swirlColor: "#14715a",
		cost: 0,
		achievement: "eat1000"
	},
	{
		id: "sunset",
		name: "Sunset Spray",
		rim: "#ff8a3d",
		glow: "#ffc06b",
		swirl: "spiral",
		swirlColor: "#8c2f1b",
		cost: 0,
		achievement: "combo50"
	},
	{
		id: "ocean",
		name: "Deep Sea",
		rim: "#2fa8ff",
		glow: "#85d4ff",
		swirl: "rings",
		swirlColor: "#0c3d7a",
		cost: 3
	},
	{
		id: "candy",
		name: "Candy Fizz",
		rim: "#ff5fb4",
		glow: "#ffa6d8",
		swirl: "stars",
		swirlColor: "#8c1d63",
		cost: 6
	},
	{
		id: "gold",
		name: "Golden Gush",
		rim: "#ffd23d",
		glow: "#fff09a",
		swirl: "stars",
		swirlColor: "#8c6a00",
		cost: 15
	},
	{
		id: "toxic",
		name: "Lime Fizz",
		rim: "#9dff2f",
		glow: "#d6ff8a",
		swirl: "spiral",
		swirlColor: "#3b7a0c",
		cost: 10
	},
	{
		id: "galaxy",
		name: "Galaxy Mist",
		rim: "#d38cff",
		glow: "#ffffff",
		swirl: "galaxy",
		swirlColor: "#2a1a6e",
		cost: 30
	},
	{
		id: "void",
		name: "Moonlight",
		rim: "#dfe6ff",
		glow: "#ffffff",
		swirl: "none",
		swirlColor: "#5b6b9c",
		cost: 0,
		achievement: "prestige3"
	},
	{
		id: "nebula",
		name: "Nebula Spray",
		rim: "#5ad1ff",
		glow: "#c7a4ff",
		swirl: "galaxy",
		swirlColor: "#3a1f7a",
		cost: 0,
		achievement: "tier1"
	},
	{
		id: "aurora",
		name: "Aurora Splash",
		rim: "#4dffb8",
		glow: "#a3f7ff",
		swirl: "rings",
		swirlColor: "#0f5c63",
		cost: 0,
		achievement: "tier3"
	},
	{
		id: "supernova",
		name: "Supernova Spray",
		rim: "#ffef5a",
		glow: "#ff9a3d",
		swirl: "stars",
		swirlColor: "#a3200f",
		cost: 0,
		achievement: "tier5"
	},
	{
		id: "quasar",
		name: "Quasar Jet",
		rim: "#ffffff",
		glow: "#7ae3ff",
		swirl: "galaxy",
		swirlColor: "#06123a",
		cost: 0,
		achievement: "tier10"
	}
];
var ACHIEVEMENT_BONUS = .02;
var SET_BONUS = .05;
//#endregion
//#region src/games/spout/town/audio/music.ts
/** The seven CC0 tracks (see README.md), as served file addresses. Only the address is made at import time. */
var FILES$1 = /* #__PURE__ */ Object.assign({
	"../../../snack/hole/music/airport.mp3": airport_default,
	"../../../snack/hole/music/downtown.mp3": downtown_default,
	"../../../snack/hole/music/farm.mp3": farm_default,
	"../../../snack/hole/music/harbor.mp3": harbor_default,
	"../../../snack/hole/music/moon.mp3": moon_default,
	"../../../snack/hole/music/spaceport.mp3": spaceport_default,
	"../../../snack/hole/music/suburb.mp3": suburb_default
});
var urlOf = (name) => FILES$1[`../../../snack/hole/music/${name}.mp3`] ?? FILES$1["../../../snack/hole/music/suburb.mp3"];
var FADE = 1.2;
/** First and last sample (seconds) louder than the noise floor, so the loop has no silent gap. */
function audibleRange(buf) {
	const floor = .001;
	let first = buf.length;
	let last = 0;
	for (let c = 0; c < buf.numberOfChannels; c++) {
		const d = buf.getChannelData(c);
		let i = 0;
		while (i < d.length && Math.abs(d[i]) < floor) i++;
		let j = d.length - 1;
		while (j > i && Math.abs(d[j]) < floor) j--;
		first = Math.min(first, i);
		last = Math.max(last, j);
	}
	if (last <= first) return {
		start: 0,
		end: buf.duration
	};
	return {
		start: first / buf.sampleRate,
		end: (last + 1) / buf.sampleRate
	};
}
var Music = class {
	ctx;
	out;
	/** Compressed track bytes per style; a failed download is dropped so the next visit retries. */
	files = /* @__PURE__ */ new Map();
	/** The decoded track for the current style. */
	decoded = null;
	current = null;
	style = "";
	/** Bumped by every setSong and stop; a load may start playback only if it is still the latest. */
	request = 0;
	constructor(ctx, out) {
		this.ctx = ctx;
		this.out = out;
	}
	fetchFile(style) {
		let p = this.files.get(style);
		if (!p) {
			p = fetch(urlOf(style)).then((r) => r.ok ? r.arrayBuffer() : Promise.reject(/* @__PURE__ */ new Error(`${r.status}`)));
			p.catch(() => {
				if (this.files.get(style) === p) this.files.delete(style);
			});
			this.files.set(style, p);
		}
		return p;
	}
	load(style) {
		if (this.decoded?.style !== style) {
			const track = this.fetchFile(style).then((data) => this.ctx.decodeAudioData(data.slice(0))).then((buffer) => ({
				buffer,
				...audibleRange(buffer)
			})).catch(() => {
				if (this.decoded?.track === track) this.decoded = null;
				return null;
			});
			this.decoded = {
				style,
				track
			};
		}
		return this.decoded.track;
	}
	/** Switches to the map's track (cross-fade); a no-op if it is already playing. */
	setSong(style) {
		if (style === this.style) return;
		this.style = style;
		const request = ++this.request;
		this.load(style).then((track) => {
			if (request !== this.request) return;
			if (!track) {
				this.style = "";
				return;
			}
			const ctx = this.ctx;
			const t = ctx.currentTime;
			this.fadeOut(t);
			const src = ctx.createBufferSource();
			src.buffer = track.buffer;
			src.loop = true;
			src.loopStart = track.start;
			src.loopEnd = track.end;
			const gain = ctx.createGain();
			gain.gain.setValueAtTime(1e-4, t);
			gain.gain.exponentialRampToValueAtTime(1, t + FADE);
			src.connect(gain).connect(this.out);
			src.start(t, track.start);
			this.current = {
				src,
				gain
			};
		});
	}
	/** Fades the music out and releases the decoded track (music turned off or muted). */
	stop() {
		this.style = "";
		this.request++;
		this.decoded = null;
		this.fadeOut(this.ctx.currentTime);
	}
	/** Stops everything at once and drops the loaded tracks (the game is closing). */
	dispose() {
		this.style = "";
		this.request++;
		this.decoded = null;
		this.files.clear();
		const cur = this.current;
		this.current = null;
		if (cur) {
			try {
				cur.src.stop();
			} catch {}
			cur.src.disconnect();
			cur.gain.disconnect();
		}
	}
	fadeOut(t) {
		const old = this.current;
		if (!old) return;
		this.current = null;
		old.gain.gain.cancelScheduledValues(t);
		old.gain.gain.setValueAtTime(Math.max(1e-4, old.gain.gain.value), t);
		old.gain.gain.exponentialRampToValueAtTime(1e-4, t + FADE);
		old.src.stop(t + FADE + .05);
		old.src.onended = () => old.gain.disconnect();
	}
};
//#endregion
//#region src/games/spout/town/audio/audio.ts
/** Music bus level per game state (times MUSIC_LEVEL). */
var MUSIC_MODE = {
	hub: .7,
	round: 1,
	paused: .35
};
var MUSIC_LEVEL = .45;
/** At most GULP_MAX gulps start per GULP_WINDOW seconds; a vortex or magnet swallows hundreds a second. */
var GULP_WINDOW = .05;
var GULP_MAX = 3;
/**
* Sound effects and ambience are synthesised with WebAudio: gulps (pitch drops with size), combo
* chimes, level-up arpeggios, fanfare, UI clicks and an ambient bed per map. Background music is
* a CC0 track per map (see music.ts). Everything plays through the site's shared sound player, which is
* never suspended or closed here: muting only turns the levels down (and stops the music).
*/
var Audio = class {
	ctx = null;
	master = null;
	sfx = null;
	ambient = null;
	musicBus = null;
	music = null;
	tunes = true;
	musicMode = "hub";
	ambientNodes = [];
	noiseBuf = null;
	/** Gulps started in the current GULP_WINDOW, and when that window opened (ctx seconds). */
	gulpsInWindow = 0;
	gulpWindowAt = -1;
	/** Recent gulp density (decays over ~0.6 s); fast streaks play each gulp quieter. */
	gulpEnergy = 0;
	gulpAt = 0;
	lastChime = 0;
	volume = .7;
	muted = false;
	ambientOn = true;
	ambientStyle = "";
	/** Next time (ctx seconds) an ambient one-shot (bird, gull) may play. */
	nextCritter = 0;
	/** Tab hidden: nothing plays in the background. */
	hidden = false;
	/** The page's sound button (setSnackSound): off mutes everything, on top of the game's own settings. */
	external = false;
	destroyed = false;
	/** Builds the sound graph on the shared player. Safe to call again; call it from the start and on any tap. */
	unlock() {
		if (this.destroyed) return;
		if (!this.ctx) {
			const ctx = sharedAudio();
			if (!ctx) return;
			this.ctx = ctx;
			this.master = ctx.createGain();
			this.master.gain.value = 0;
			this.master.connect(ctx.destination);
			this.sfx = ctx.createGain();
			this.sfx.connect(this.master);
			this.ambient = ctx.createGain();
			this.ambient.gain.value = 0;
			this.ambient.connect(this.master);
			const len = ctx.sampleRate * 2;
			this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
			const d = this.noiseBuf.getChannelData(0);
			for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
			this.musicBus = ctx.createGain();
			this.musicBus.gain.value = 0;
			this.musicBus.connect(this.master);
			this.music = new Music(ctx, this.musicBus);
			this.applyVolume();
			if (this.ambientStyle) this.setAmbient(this.ambientStyle, true);
			else this.syncSong();
		} else sharedAudio();
	}
	/** Muted, at volume 0 or turned off by the page. */
	get silent() {
		return this.external || this.muted || this.volume <= 0;
	}
	/** Nothing should sound: silent, or the tab is hidden. */
	get quiet() {
		return this.silent || this.hidden;
	}
	/** The context for a new effect, or null when effects are silent (no context, muted, volume 0 or hidden). */
	fx() {
		const ctx = this.ctx;
		return !ctx || this.quiet ? null : ctx;
	}
	/** Silences all sound while the tab is hidden. */
	setHidden(hidden) {
		this.hidden = hidden;
		this.applyVolume();
		this.syncSong();
	}
	/** The page's sound button: false mutes the effects, ambience and music. */
	setExternalSound(on) {
		this.external = !on;
		this.applyVolume();
		this.syncSong();
	}
	setVolume(v, muted, ambient, tunes) {
		this.volume = v;
		this.muted = muted;
		this.ambientOn = ambient;
		this.tunes = tunes;
		this.applyVolume();
		this.syncSong();
	}
	/** Stops the music and ambience and unplugs the game's sound from the shared player (which stays open). */
	destroy() {
		this.destroyed = true;
		this.music?.dispose();
		this.music = null;
		for (const n of this.ambientNodes) {
			try {
				n.stop?.();
			} catch {}
			n.disconnect();
		}
		this.ambientNodes = [];
		this.master?.disconnect();
		this.sfx?.disconnect();
		this.ambient?.disconnect();
		this.musicBus?.disconnect();
		this.master = this.sfx = this.ambient = this.musicBus = this.ctx = null;
	}
	/**
	* Music plays the current map's track only while music is on and audible (no download
	* otherwise). Volume 0 and the page's mute stop it like mute.
	*/
	syncSong() {
		if (!this.music) return;
		if (this.tunes && !this.quiet && this.ambientStyle) this.music.setSong(this.ambientStyle);
		else this.music.stop();
	}
	/** Music is a bit quieter in the hub and ducks while paused. */
	setMusicMode(mode) {
		this.musicMode = mode;
		this.applyVolume();
	}
	applyVolume() {
		if (!this.master || !this.ctx || !this.ambient) return;
		this.master.gain.setTargetAtTime(this.quiet ? 0 : this.volume, this.ctx.currentTime, .05);
		this.ambient.gain.setTargetAtTime(this.ambientOn ? .22 : 0, this.ctx.currentTime, .3);
		this.musicBus?.gain.setTargetAtTime(this.tunes ? MUSIC_LEVEL * MUSIC_MODE[this.musicMode] : 0, this.ctx.currentTime, .4);
	}
	endFrame() {
		const ctx = this.ctx;
		if (!ctx) return;
		if (this.quiet || ctx.state !== "running") return;
		if (!this.ambientOn) return;
		const critter = CRITTERS[this.ambientStyle];
		if (!critter || ctx.currentTime < this.nextCritter) return;
		if (this.nextCritter > 0) critter.kind === "gull" ? this.gull(ctx.currentTime + .05) : this.bird(ctx.currentTime + .05);
		this.nextCritter = ctx.currentTime + critter.min + Math.random() * (critter.max - critter.min);
	}
	env(g, t, peak, attack, decay) {
		g.gain.value = 0;
		g.gain.setValueAtTime(1e-4, t);
		g.gain.exponentialRampToValueAtTime(peak, t + attack);
		g.gain.exponentialRampToValueAtTime(1e-4, t + attack + decay);
	}
	tone(freq, type, t, peak, attack, decay, endFreq) {
		if (!this.ctx || !this.sfx) return;
		const o = this.ctx.createOscillator();
		const g = this.ctx.createGain();
		o.type = type;
		o.frequency.setValueAtTime(freq, t);
		if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, t + attack + decay);
		this.env(g, t, peak, attack, decay);
		o.connect(g).connect(this.sfx);
		o.start(t);
		o.stop(t + attack + decay + .05);
	}
	noise(t, dur, peak, filterFreq, q = 1, endFreq, type = "lowpass") {
		if (!this.ctx || !this.sfx || !this.noiseBuf) return;
		const src = this.ctx.createBufferSource();
		src.buffer = this.noiseBuf;
		src.playbackRate.value = .7 + Math.random() * .6;
		const f = this.ctx.createBiquadFilter();
		f.type = type;
		f.frequency.setValueAtTime(filterFreq, t);
		if (endFreq) f.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
		f.Q.value = q;
		const g = this.ctx.createGain();
		this.env(g, t, peak, .01, dur);
		src.connect(f).connect(g).connect(this.sfx);
		src.start(t, Math.random());
		src.stop(t + dur + .05);
	}
	/** Marimba-ish note: fundamental plus a fast-fading 4th partial for the wooden attack. */
	mallet(freq, t, vol, decay) {
		this.tone(freq, "sine", t, vol, .004, decay);
		this.tone(freq * 4, "sine", t, vol * .22, .002, decay * .16);
		this.tone(freq * 2, "triangle", t, vol * .1, .003, decay * .35);
	}
	/** Soft bell: slightly inharmonic partials, slow decay. */
	bell(freq, t, vol, decay) {
		this.tone(freq, "sine", t, vol, .006, decay);
		this.tone(freq * 2.01, "sine", t, vol * .35, .004, decay * .6);
		this.tone(freq * 3.02, "sine", t, vol * .12, .003, decay * .35);
	}
	/**
	* Gulp: bigger footprint = deeper, longer, louder. Capped per time window (not per frame, so a
	* 120 Hz screen gets no more); stacked gulps drop the extra partial and the noise layer.
	*/
	gulp(footprint) {
		const ctx = this.fx();
		if (!ctx) return;
		const now = ctx.currentTime;
		if (now - this.gulpWindowAt >= GULP_WINDOW || now < this.gulpWindowAt) {
			this.gulpWindowAt = now;
			this.gulpsInWindow = 0;
		}
		if (this.gulpsInWindow >= GULP_MAX) return;
		const n = this.gulpsInWindow++;
		this.gulpEnergy = this.gulpEnergy * Math.exp(-(now - this.gulpAt) / .6) + 1;
		this.gulpAt = now;
		const t = now + (n + 1) * .012;
		const size = Math.min(1, Math.log2(1 + footprint) / 5);
		const base = 620 * Math.pow(.42, size * 2.2) * (.92 + Math.random() * .16);
		const dur = .09 + size * .35;
		const duck = 1 / (1 + .12 * Math.max(0, this.gulpEnergy - 2));
		const vol = (.12 + size * .25) * duck;
		this.tone(base * .7, "sine", t, vol, .01, dur, base * 1.9);
		if (n > 0) return;
		this.tone(base * .45, "triangle", t + .02, vol * .6, .015, dur * .8, base * 1.1);
		if (size > .45) this.noise(t, dur * 1.4, vol * .5, 900, 1, 120);
	}
	/** Golden plot built: bright coin-like double ding. */
	goldDing() {
		const ctx = this.fx();
		if (!ctx) return;
		const t = ctx.currentTime;
		this.bell(1975.5, t, .07, .35);
		this.bell(2637, t + .07, .08, .6);
		this.noise(t + .05, .3, .025, 7e3, .7, 11e3, "highpass");
	}
	/** Landmark built: deep rumble and crumbling debris; `full` adds a low boom and a bell chord. */
	landmark(footprint, full) {
		const ctx = this.fx();
		if (!ctx) return;
		const t = ctx.currentTime;
		const size = Math.min(1, Math.log2(1 + footprint) / 5);
		const k = full ? 1 : .55;
		this.tone(70 - size * 25, "sine", t, .3 * k, .02, full ? 1.2 : .6, 28);
		this.noise(t, full ? 1.4 : .7, .22 * k, 500, .8, 70);
		for (let i = 0; i < (full ? 6 : 3); i++) this.noise(t + .08 + i * .11 + Math.random() * .05, .12, .06 * k, 900 + Math.random() * 900, 2, void 0, "bandpass");
		if (full) [
			0,
			7,
			12
		].forEach((s) => this.bell(261.6 * Math.pow(2, s / 12), t + .45, .035, 1.2));
	}
	/** Short announcement jingle for a random event. */
	eventStinger(id) {
		const ctx = this.fx();
		if (!ctx) return;
		const t = ctx.currentTime;
		if (id === "rush") for (const dt of [0, .22]) {
			this.tone(415, "sawtooth", t + dt, .05, .01, .16);
			this.tone(523, "sawtooth", t + dt, .04, .01, .16);
		}
		else if (id === "ufo") for (let i = 0; i < 6; i++) this.tone(600 + i * 120, "sine", t + i * .07, .05, .005, .12, 900 + i * 160);
		else {
			for (let i = 0; i < 8; i++) this.noise(t + i * .09, .08, .08, 220, 1.5, void 0, "lowpass");
			[
				0,
				4,
				7,
				12
			].forEach((s, i) => this.mallet(392 * Math.pow(2, s / 12), t + .1 + i * .08, .06, .25));
		}
	}
	/** Combo milestone: a mallet note that climbs a pentatonic scale with the streak. */
	combo(step) {
		const ctx = this.fx();
		if (!ctx) return;
		const now = ctx.currentTime;
		if (now - this.lastChime < .06) return;
		this.lastChime = now;
		const scale = [
			0,
			2,
			4,
			7,
			9,
			12,
			14,
			16,
			19,
			21,
			24
		];
		const f = 392 * Math.pow(2, scale[Math.min(scale.length - 1, step)] / 12);
		this.mallet(f, now, .09, .3);
	}
	/** The combo multiplier just hit its cap: one sparkly flourish, then silence for the streak. */
	comboMax() {
		const ctx = this.fx();
		if (!ctx) return;
		const t = ctx.currentTime;
		[
			0,
			4,
			7,
			12,
			16
		].forEach((s, i) => this.mallet(784 * Math.pow(2, s / 12), t + i * .045, .07, .35));
		this.bell(1568, t + .24, .05, .9);
		this.noise(t + .2, .6, .03, 6e3, .8, 9e3, "highpass");
	}
	levelUp() {
		const ctx = this.fx();
		if (!ctx) return;
		const t = ctx.currentTime;
		[
			0,
			4,
			7,
			12
		].forEach((s, i) => this.tone(440 * Math.pow(2, s / 12), "triangle", t + i * .06, .13, .01, .22));
		this.noise(t, .4, .05, 3e3, .7, 8e3, "bandpass");
	}
	/** Round results: bright mallet run into a soft major chord. `big` for a cleared map. */
	fanfare(big = false) {
		const ctx = this.fx();
		if (!ctx) return;
		const t = ctx.currentTime;
		const run = big ? [
			0,
			4,
			7,
			12,
			16,
			19,
			24
		] : [
			0,
			4,
			7,
			12
		];
		run.forEach((s, i) => this.mallet(523.25 * Math.pow(2, s / 12), t + i * .075, .08, .35));
		const t2 = t + run.length * .075 + .04;
		for (const s of big ? [
			0,
			4,
			7,
			12,
			16
		] : [
			0,
			4,
			7,
			12
		]) this.bell(523.25 * Math.pow(2, s / 12), t2, .045, big ? 1.8 : 1.3);
		this.tone(130.8, "sine", t2, .1, .02, .8);
		for (let i = 0; i < (big ? 8 : 4); i++) this.tone(2093 * Math.pow(2, Math.floor(Math.random() * 5) * 2 / 12), "sine", t2 + .1 + i * .07, .02, .003, .25);
	}
	/** Time's up: a bright two-note bell over a soft low thump (replaces the referee whistle). */
	whistle() {
		const ctx = this.fx();
		if (!ctx) return;
		const t = ctx.currentTime;
		this.bell(1760, t, .08, 1.1);
		this.bell(2217.5, t, .05, 1);
		this.tone(110, "sine", t, .16, .005, .35, 55);
	}
	/** Last seconds: soft wood ticks at 5 and 4, rising mallet beeps at 3, 2, 1. */
	tick(secondsLeft) {
		const ctx = this.fx();
		if (!ctx) return;
		const t = ctx.currentTime;
		if (secondsLeft > 3) {
			this.tone(1100, "sine", t, .05, .002, .05, 700);
			this.noise(t, .03, .04, 2400, 5, void 0, "bandpass");
			return;
		}
		this.mallet(880, t, .1, .22);
		this.tone(440, "sine", t, .04, .004, .15);
	}
	click() {
		const ctx = this.fx();
		if (!ctx) return;
		this.tone(700, "triangle", ctx.currentTime, .06, .003, .05, 500);
	}
	buy() {
		const ctx = this.fx();
		if (!ctx) return;
		const t = ctx.currentTime;
		this.tone(1318.5, "square", t, .04, .003, .08);
		this.tone(1760, "square", t + .07, .04, .003, .16);
		this.tone(2637, "sine", t + .07, .04, .003, .25);
	}
	deny() {
		const ctx = this.fx();
		if (!ctx) return;
		this.tone(180, "sawtooth", ctx.currentTime, .05, .005, .12, 120);
	}
	ability(kind) {
		const ctx = this.fx();
		if (!ctx) return;
		const t = ctx.currentTime;
		if (kind === "dash") {
			this.noise(t, .4, .2, 300, 1.5, 3500, "bandpass");
			this.tone(95, "sine", t, .22, .005, .25, 40);
			this.tone(420, "triangle", t, .05, .01, .16, 1300);
		} else if (kind === "vortex") {
			this.noise(t, 1.2, .15, 200, 4, 2e3, "bandpass");
			this.tone(80, "sawtooth", t, .05, .1, 1.2, 160);
		} else {
			this.tone(150, "sine", t, .25, .02, .6, 60);
			this.tone(300, "triangle", t, .08, .02, .5, 120);
		}
	}
	achievement() {
		const ctx = this.fx();
		if (!ctx) return;
		const t = ctx.currentTime;
		[
			0,
			7,
			12,
			16,
			19
		].forEach((s, i) => this.tone(523.25 * Math.pow(2, s / 12), "sine", t + i * .07, .1, .005, .4));
	}
	singularity() {
		const ctx = this.fx();
		if (!ctx) return;
		const t = ctx.currentTime;
		this.tone(400, "sawtooth", t, .12, .05, 2.5, 30);
		this.noise(t, 2.5, .2, 6e3, 1, 60);
		[
			0,
			7,
			12,
			19,
			24
		].forEach((s, i) => this.tone(220 * Math.pow(2, s / 12), "sine", t + 2.2 + i * .1, .1, .01, 1.2));
	}
	/** One songbird phrase: a few quick chirps, sweeping up, down, or a short trill. */
	bird(t) {
		const ctx = this.ctx;
		if (!ctx || !this.ambient) return;
		const out = this.panned(Math.random() * 1.4 - .7, .18 + Math.random() * .12);
		const kind = Math.floor(Math.random() * 3);
		const base = 2300 + Math.random() * 1700;
		const n = kind === 2 ? 1 : 2 + Math.floor(Math.random() * 4);
		for (let i = 0; i < n; i++) {
			const st = t + i * (.09 + Math.random() * .05);
			const o = ctx.createOscillator();
			const g = ctx.createGain();
			o.type = "sine";
			const dur = kind === 2 ? .35 : .06 + Math.random() * .04;
			if (kind === 0) {
				o.frequency.setValueAtTime(base * .85, st);
				o.frequency.exponentialRampToValueAtTime(base * 1.35, st + dur);
			} else if (kind === 1) {
				o.frequency.setValueAtTime(base * 1.3, st);
				o.frequency.exponentialRampToValueAtTime(base * .8, st + dur);
			} else {
				o.frequency.value = base;
				const lfo = ctx.createOscillator();
				const lg = ctx.createGain();
				lfo.frequency.value = 26 + Math.random() * 10;
				lg.gain.value = base * .12;
				lfo.connect(lg).connect(o.frequency);
				lfo.start(st);
				lfo.stop(st + dur + .05);
			}
			g.gain.value = 0;
			g.gain.setValueAtTime(1e-4, st);
			g.gain.exponentialRampToValueAtTime(1, st + .008);
			g.gain.exponentialRampToValueAtTime(1e-4, st + dur);
			o.connect(g).connect(out);
			o.start(st);
			o.stop(st + dur + .05);
		}
	}
	/** Distant seagull: two or three falling "kee-ow" cries. */
	gull(t) {
		const ctx = this.ctx;
		if (!ctx) return;
		const out = this.panned(Math.random() * 1.6 - .8, .1 + Math.random() * .08);
		const f = ctx.createBiquadFilter();
		f.type = "bandpass";
		f.frequency.value = 1400;
		f.Q.value = 1.2;
		f.connect(out);
		const n = 2 + Math.floor(Math.random() * 2);
		const base = 950 + Math.random() * 300;
		for (let i = 0; i < n; i++) {
			const st = t + i * .32;
			const o = ctx.createOscillator();
			const g = ctx.createGain();
			o.type = "sawtooth";
			o.frequency.setValueAtTime(base * 1.25, st);
			o.frequency.exponentialRampToValueAtTime(base * .7, st + .26);
			g.gain.value = 0;
			g.gain.setValueAtTime(1e-4, st);
			g.gain.exponentialRampToValueAtTime(1, st + .03);
			g.gain.exponentialRampToValueAtTime(1e-4, st + .28);
			o.connect(g).connect(f);
			o.start(st);
			o.stop(st + .32);
		}
	}
	/** A gain (and stereo position when supported) feeding the ambient bus; auto-disconnects. */
	panned(pan, gain) {
		const ctx = this.ctx;
		const g = ctx.createGain();
		g.gain.value = gain;
		if (typeof ctx.createStereoPanner === "function") {
			const p = ctx.createStereoPanner();
			p.pan.value = pan;
			g.connect(p).connect(this.ambient);
			setTimeout(() => {
				g.disconnect();
				p.disconnect();
			}, 3e3);
		} else {
			g.connect(this.ambient);
			setTimeout(() => g.disconnect(), 3e3);
		}
		return g;
	}
	/**
	* Looping ambient bed per map: filtered noise shaped into wind, surf or hum by a slow LFO on
	* its level and filter, plus occasional critters (see CRITTERS).
	*/
	setAmbient(style, force = false) {
		if (style === this.ambientStyle && !force) {
			this.syncSong();
			return;
		}
		this.ambientStyle = style;
		this.nextCritter = 0;
		this.syncSong();
		if (!this.ctx || !this.ambient || !this.noiseBuf) return;
		for (const n of this.ambientNodes) {
			try {
				n.stop?.();
			} catch {}
			n.disconnect();
		}
		this.ambientNodes = [];
		const ctx = this.ctx;
		const bed = BEDS[style] ?? BEDS.suburb;
		const src = ctx.createBufferSource();
		src.buffer = this.noiseBuf;
		src.loop = true;
		const f = ctx.createBiquadFilter();
		f.type = "lowpass";
		f.frequency.value = bed.freq;
		f.Q.value = .4;
		const g = ctx.createGain();
		g.gain.value = bed.gain;
		const lfo = ctx.createOscillator();
		lfo.frequency.value = bed.rate;
		const lfoGain = ctx.createGain();
		lfoGain.gain.value = bed.gain * bed.depth;
		lfo.connect(lfoGain).connect(g.gain);
		const lfoF = ctx.createGain();
		lfoF.gain.value = bed.freq * bed.sweep;
		lfo.connect(lfoF).connect(f.frequency);
		src.connect(f).connect(g).connect(this.ambient);
		src.start();
		lfo.start();
		this.ambientNodes.push(src, f, g, lfo, lfoGain, lfoF);
		if (style === "moon") {
			const o = ctx.createOscillator();
			o.type = "sine";
			o.frequency.value = 55;
			const og = ctx.createGain();
			og.gain.value = .05;
			o.connect(og).connect(this.ambient);
			o.start();
			this.ambientNodes.push(o, og);
		}
	}
};
/** Noise bed per map: lowpass cutoff, level, swell rate (Hz), swell depth and filter sweep (fractions). */
var BEDS = {
	suburb: {
		freq: 420,
		gain: .26,
		rate: .07,
		depth: .4,
		sweep: .3
	},
	downtown: {
		freq: 380,
		gain: .35,
		rate: .08,
		depth: .2,
		sweep: .1
	},
	farm: {
		freq: 300,
		gain: .22,
		rate: .06,
		depth: .55,
		sweep: .45
	},
	harbor: {
		freq: 520,
		gain: .3,
		rate: .13,
		depth: .7,
		sweep: .35
	},
	airport: {
		freq: 300,
		gain: .35,
		rate: .08,
		depth: .25,
		sweep: .1
	},
	spaceport: {
		freq: 460,
		gain: .3,
		rate: .1,
		depth: .5,
		sweep: .3
	},
	moon: {
		freq: 140,
		gain: .35,
		rate: .08,
		depth: .15,
		sweep: .1
	}
};
/** Occasional ambient one-shots: seconds between them. */
var CRITTERS = {
	farm: {
		kind: "bird",
		min: 1.2,
		max: 4.5
	},
	suburb: {
		kind: "bird",
		min: 3,
		max: 8
	},
	harbor: {
		kind: "gull",
		min: 5,
		max: 12
	},
	spaceport: {
		kind: "gull",
		min: 7,
		max: 16
	}
};
//#endregion
//#region src/games/spout/town/config/objects.ts
/**
* Prop catalogue. Dimensions are in metres at scale 1: w = length along local +X (forward),
* d = depth along Z, h = height. Footprint radius, cash value and XP are derived from them so
* the geometry builders in render/props.ts only have to respect these extents.
*/
var T = (id, name, w, d, h, set, extra = {}) => ({
	id,
	name,
	w,
	d,
	h,
	set,
	...extra
});
var OBJECT_TYPES = [
	T("cone", "Traffic Cone", .5, .5, .75, "street"),
	T("hydrant", "Fire Hydrant", .45, .45, .85, "street"),
	T("trash", "Trash Can", .6, .6, 1, "street"),
	T("mailbox", "Mailbox", .5, .45, 1.25, "street"),
	T("sign", "Stop Sign", .4, .4, 2.4, "street"),
	T("lamp", "Street Lamp", .4, .4, 4.5, "street"),
	T("bench", "Bench", 1.8, .7, .9, "street"),
	T("barrier", "Road Barrier", 1.8, .4, 1, "street"),
	T("phonebooth", "Phone Booth", 1, 1, 2.4, "street", { solid: "box" }),
	T("busstop", "Bus Shelter", 3.2, 1.4, 2.6, "street"),
	T("kiosk", "Newsstand", 2.4, 2, 2.6, "street", { solid: "box" }),
	T("flower", "Flower Pot", .8, .8, .7, "nature"),
	T("rock", "Rock", .9, .8, .6, "nature"),
	T("bush", "Bush", 1.2, 1.2, 1, "nature"),
	T("tree", "Oak Tree", 2.6, 2.6, 5, "nature"),
	T("pine", "Pine Tree", 2.2, 2.2, 6, "nature"),
	T("palm", "Palm Tree", 2.4, 2.4, 6.5, "nature"),
	T("person", "Pedestrian", .5, .45, 1.8, "people"),
	T("dog", "Dog", .9, .35, .6, "people"),
	T("worker", "Dock Worker", .5, .45, 1.8, "people"),
	T("pilot", "Pilot", .5, .45, 1.85, "people"),
	T("gnome", "Garden Gnome", .3, .3, .5, "park", { valueMul: 3 }),
	T("picnic", "Picnic Table", 2, 1.6, .8, "park"),
	T("slide", "Slide", 3.2, 1, 2.2, "park"),
	T("swing", "Swing Set", 3.4, 1.8, 2.4, "park"),
	T("statue", "Statue", 2, 2, 4.5, "park", {
		valueMul: 1.5,
		solid: "box",
		landmark: true
	}),
	T("fountain", "Fountain", 4, 4, 2.5, "park", {
		solid: "round",
		landmark: true
	}),
	T("bike", "Bicycle", 1.7, .5, 1.1, "vehicles"),
	T("car", "Car", 4.2, 1.9, 1.5, "vehicles", { solid: "box" }),
	T("taxi", "Taxi", 4.3, 1.9, 1.7, "vehicles", { solid: "box" }),
	T("van", "Van", 4.8, 2.1, 2.3, "vehicles", { solid: "box" }),
	T("icecream", "Ice Cream Truck", 5, 2.2, 2.8, "vehicles", {
		valueMul: 1.5,
		solid: "box",
		landmark: true
	}),
	T("truck", "Box Truck", 8, 2.6, 3.4, "vehicles", {
		solid: "box",
		landmark: true
	}),
	T("schoolbus", "School Bus", 9, 2.5, 3, "vehicles", {
		solid: "box",
		landmark: true
	}),
	T("bus", "City Bus", 10, 2.6, 3.2, "vehicles", {
		solid: "box",
		landmark: true
	}),
	T("shed", "Garden Shed", 2.6, 2.2, 2.4, "buildings", { solid: "box" }),
	T("house", "Cottage", 7, 6.5, 6, "buildings", {
		solid: "box",
		landmark: true
	}),
	T("house2", "Family House", 8, 7, 8.5, "buildings", {
		solid: "box",
		landmark: true
	}),
	T("shop", "Corner Shop", 9, 7, 5, "buildings", {
		solid: "box",
		landmark: true
	}),
	T("gasstation", "Gas Station", 12, 9, 5, "buildings", {
		solid: "box",
		landmark: true
	}),
	T("apartment", "Apartment Block", 12, 10, 18, "buildings", {
		solid: "box",
		landmark: true
	}),
	T("office", "Office Tower", 14, 14, 30, "buildings", {
		solid: "box",
		landmark: true
	}),
	T("townhall", "Town Hall", 22, 16, 18, "buildings", {
		valueMul: 1.5,
		solid: "box",
		landmark: true
	}),
	T("skyscraper", "Skyscraper", 16, 16, 55, "buildings", {
		solid: "box",
		landmark: true
	}),
	T("glasstower", "Glass Tower", 18, 18, 75, "buildings", {
		solid: "box",
		landmark: true
	}),
	T("megatower", "Mega Tower", 26, 26, 120, "buildings", {
		valueMul: 1.5,
		solid: "box",
		landmark: true
	}),
	T("chicken", "Chicken", .5, .35, .5, "farm"),
	T("pumpkin", "Pumpkin", .7, .7, .5, "farm"),
	T("pig", "Pig", 1.2, .7, .8, "farm"),
	T("sheep", "Sheep", 1.3, .8, 1, "farm"),
	T("fence", "Fence", 3, .2, 1.1, "farm"),
	T("haybale", "Hay Bale", 1.6, 1.6, 1.2, "farm"),
	T("scarecrow", "Scarecrow", 1.6, .4, 2.4, "farm"),
	T("corn", "Corn Patch", 1.6, 1.6, 2.4, "farm"),
	T("cow", "Cow", 2.2, .9, 1.6, "farm"),
	T("horse", "Horse", 2.2, .7, 1.9, "farm"),
	T("tractor", "Tractor", 3.6, 2, 2.6, "farm", { solid: "box" }),
	T("greenhouse", "Greenhouse", 10, 6, 4, "farm", {
		solid: "box",
		landmark: true
	}),
	T("silo", "Silo", 5, 5, 14, "farm", {
		solid: "round",
		landmark: true
	}),
	T("watertower", "Water Tower", 6, 6, 16, "farm", {
		solid: "round",
		landmark: true
	}),
	T("windmill", "Windmill", 6, 6, 15, "farm", {
		solid: "round",
		landmark: true
	}),
	T("farmhouse", "Farmhouse", 9, 8, 8, "farm", {
		solid: "box",
		landmark: true
	}),
	T("barn", "Big Red Barn", 12, 9, 9, "farm", {
		solid: "box",
		landmark: true
	}),
	T("seagull", "Seagull", .6, .4, .4, "harbor"),
	T("barrel", "Barrel", .7, .7, 1, "harbor"),
	T("buoy", "Buoy", .8, .8, 1.2, "harbor"),
	T("crate", "Crate", 1.2, 1.2, 1.2, "harbor"),
	T("fishstall", "Fish Stall", 3, 2.4, 2.6, "harbor", { solid: "box" }),
	T("forklift", "Forklift", 2.6, 1.3, 2.4, "harbor"),
	T("boat", "Rowboat", 5, 2, 1.8, "harbor"),
	T("container", "Shipping Container", 6, 2.4, 2.6, "harbor", { solid: "box" }),
	T("fishingboat", "Fishing Boat", 9, 3.4, 4.5, "harbor", {
		solid: "box",
		landmark: true
	}),
	T("lighthouse", "Lighthouse", 6, 6, 22, "harbor", {
		valueMul: 1.5,
		solid: "round",
		landmark: true
	}),
	T("yacht", "Yacht", 14, 4.5, 5, "harbor", {
		solid: "box",
		landmark: true
	}),
	T("crane", "Gantry Crane", 10, 10, 28, "harbor", { landmark: true }),
	T("warehouse", "Warehouse", 20, 14, 9, "harbor", {
		solid: "box",
		landmark: true
	}),
	T("cargoship", "Cargo Ship", 60, 12, 14, "harbor", {
		valueMul: 1.5,
		solid: "box",
		landmark: true
	}),
	T("runwaylight", "Runway Light", .3, .3, .4, "airport"),
	T("suitcase", "Suitcase", .6, .3, .8, "airport"),
	T("windsock", "Windsock", .4, .4, 4, "airport"),
	T("luggagecart", "Luggage Cart", 2.4, 1.4, 1.2, "airport"),
	T("stairtruck", "Stair Truck", 5, 2.2, 3.5, "airport", { solid: "box" }),
	T("radar", "Radar Dish", 4, 4, 6, "airport", { landmark: true }),
	T("fueltruck", "Fuel Truck", 8, 2.6, 3, "airport", { solid: "box" }),
	T("smallplane", "Prop Plane", 8, 9, 2.8, "airport", { landmark: true }),
	T("controltower", "Control Tower", 8, 8, 32, "airport", {
		solid: "box",
		landmark: true
	}),
	T("hangar", "Hangar", 24, 20, 12, "airport", {
		solid: "box",
		landmark: true
	}),
	T("jet", "Jet Liner", 30, 28, 9, "airport", { landmark: true }),
	T("terminal", "Terminal", 50, 22, 14, "airport", {
		valueMul: 1.5,
		solid: "box",
		landmark: true
	}),
	T("jumbo", "Jumbo Jet", 45, 44, 13, "airport", {
		valueMul: 1.5,
		landmark: true
	}),
	T("hardhat", "Hard Hat", .45, .4, .3, "spaceport"),
	T("engineer", "Engineer", .5, .45, 1.8, "spaceport"),
	T("satellite", "Satellite", 1.6, 1, 1.2, "spaceport", { valueMul: 1.5 }),
	T("gator", "Alligator", 2.6, .8, .5, "spaceport"),
	T("balloon", "Weather Balloon", 2, 2, 6, "spaceport"),
	T("buggy", "Crew Buggy", 2.6, 1.4, 1.7, "spaceport"),
	T("rocketengine", "Rocket Engine", 2.2, 2.2, 3, "spaceport", { valueMul: 1.5 }),
	T("capsule", "Space Capsule", 3.6, 3.6, 3.2, "spaceport", {
		valueMul: 1.5,
		solid: "round"
	}),
	T("astrovan", "Astrovan", 6.2, 2.4, 3, "spaceport", { solid: "box" }),
	T("cryotank", "Fuel Sphere", 9, 9, 10, "spaceport", {
		solid: "round",
		landmark: true
	}),
	T("rocketstage", "Rocket Stage", 20, 4.6, 5, "spaceport", {
		solid: "box",
		landmark: true
	}),
	T("launchtower", "Launch Tower", 10, 10, 60, "spaceport", {
		solid: "box",
		landmark: true
	}),
	T("telescope", "Radio Telescope", 18, 18, 20, "spaceport", { landmark: true }),
	T("moonrocket", "Moon Rocket", 12, 12, 115, "spaceport", {
		solid: "round",
		landmark: true
	}),
	T("missioncontrol", "Mission Control", 34, 22, 12, "spaceport", {
		solid: "box",
		landmark: true
	}),
	T("shuttle", "Space Shuttle", 37, 24, 17, "spaceport", { landmark: true }),
	T("crawler", "Crawler", 40, 35, 8, "spaceport", {
		solid: "box",
		landmark: true
	}),
	T("rockethall", "Rocket Hall", 52, 42, 60, "spaceport", {
		solid: "box",
		landmark: true
	}),
	T("moonrock", "Moon Rock", 1, .9, .6, "moon"),
	T("flag", "Flag", 1, .1, 2.2, "moon", { valueMul: 2 }),
	T("astronaut", "Astronaut", .7, .6, 1.9, "moon"),
	T("alienplant", "Alien Plant", 1.2, 1.2, 1.8, "moon", { valueMul: 1.5 }),
	T("crystal", "Space Crystal", 2, 2, 3.5, "moon", { valueMul: 2 }),
	T("cheese", "Moon Cheese", 3, 3, 1.6, "moon", { valueMul: 3 }),
	T("boulder", "Boulder", 4, 3.5, 3, "moon", { solid: "round" }),
	T("solarpanel", "Solar Panel", 4, 2.4, 1.6, "moon"),
	T("rover", "Moon Rover", 3.4, 2.4, 2, "moon", { solid: "box" }),
	T("dish", "Satellite Dish", 4, 4, 5, "moon"),
	T("lander", "Lunar Lander", 7, 7, 6, "moon", {
		solid: "round",
		landmark: true
	}),
	T("rocket", "Rocket", 6, 6, 38, "moon", {
		valueMul: 1.5,
		solid: "round",
		landmark: true
	}),
	T("ufo", "UFO", 10, 10, 3, "moon", {
		valueMul: 2.5,
		hover: 4,
		landmark: true
	}),
	T("dome", "Habitat Dome", 12, 12, 6, "moon", {
		solid: "round",
		landmark: true
	}),
	T("bigdome", "Biodome", 22, 22, 11, "moon", {
		solid: "round",
		landmark: true
	}),
	T("moonbase", "Moon Base HQ", 36, 36, 16, "moon", {
		valueMul: 1.5,
		solid: "round",
		landmark: true
	})
];
var TYPE_INDEX = {};
OBJECT_TYPES.forEach((t, i) => TYPE_INDEX[t.id] = i);
function typeId(id) {
	const i = TYPE_INDEX[id];
	if (i === void 0) throw new Error(`Unknown object type ${id}`);
	return i;
}
/** Footprint radius: generous fraction of the half diagonal, at least 12% of the height. */
function footprintOf(t, scale = 1) {
	const diag = Math.hypot(t.w, t.d);
	return Math.max(.425 * diag, .12 * t.h) * scale;
}
function solidShape(t, scale = 1) {
	if (!t.solid) return null;
	if (t.solid === "round") {
		const r = Math.min(t.w, t.d) / 2 * scale;
		return {
			round: true,
			hw: r,
			hd: r
		};
	}
	return {
		round: false,
		hw: t.w / 2 * scale,
		hd: t.d / 2 * scale
	};
}
/** Distance from point (px, pz) to a solid placed at (x, z) with yaw `rot`; 0 when inside. */
function distToSolid(s, x, z, rot, px, pz) {
	const dx = px - x;
	const dz = pz - z;
	if (s.round) return Math.max(0, Math.hypot(dx, dz) - s.hw);
	const c = Math.cos(rot);
	const sn = Math.sin(rot);
	const lx = dx * c - dz * sn;
	const lz = dx * sn + dz * c;
	return Math.hypot(Math.max(0, Math.abs(lx) - s.hw), Math.max(0, Math.abs(lz) - s.hd));
}
function baseValueOf(t, scale = 1) {
	const f = footprintOf(t, scale);
	const h = t.h * scale;
	return Math.max(1, Math.round(VALUE.coef * Math.pow(f, VALUE.exp) * (1 + h / VALUE.heightDiv) * (t.valueMul ?? 1)));
}
function xpOf(t, scale = 1) {
	return Math.pow(footprintOf(t, scale), SIZE$1.objXpExp);
}
var SET_NAMES = {
	street: "Street Furniture",
	nature: "Nature",
	people: "People & Pets",
	park: "Park Life",
	vehicles: "Vehicles",
	buildings: "Buildings",
	farm: "Farmyard",
	harbor: "Harbor",
	airport: "Airport",
	spaceport: "Spaceport",
	moon: "Moon Base"
};
//#endregion
//#region src/games/spout/town/core/rng.ts
/** Small deterministic PRNG (mulberry32) so maps and simulations are reproducible. */
var Rng = class {
	s;
	constructor(seed) {
		this.s = seed >>> 0 || 2654435769;
	}
	next() {
		let t = this.s = this.s + 1831565813 >>> 0;
		t = Math.imul(t ^ t >>> 15, t | 1);
		t ^= t + Math.imul(t ^ t >>> 7, t | 61);
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	}
	range(a, b) {
		return a + (b - a) * this.next();
	}
	int(a, b) {
		return Math.floor(this.range(a, b + 1));
	}
	chance(p) {
		return this.next() < p;
	}
	pick(arr) {
		return arr[Math.floor(this.next() * arr.length)];
	}
	sign() {
		return this.next() < .5 ? -1 : 1;
	}
	/**
	* Shuffles `arr` in place (Fisher-Yates) and returns it. Never shuffle with a random sort
	* comparator: its result and draw count depend on the engine's sort, so maps would differ by browser.
	*/
	shuffle(arr) {
		for (let i = arr.length - 1; i > 0; i--) {
			const j = this.int(0, i);
			[arr[i], arr[j]] = [arr[j], arr[i]];
		}
		return arr;
	}
	/** Weighted pick from [item, weight] pairs. */
	weighted(items) {
		let total = 0;
		for (const [, w] of items) total += w;
		let r = this.next() * total;
		for (const [it, w] of items) {
			r -= w;
			if (r <= 0) return it;
		}
		return items[items.length - 1][0];
	}
};
//#endregion
//#region src/games/spout/town/core/spatial.ts
var SpatialGrid = class {
	cellSize;
	half;
	n;
	cells;
	constructor(size, cellSize = 8) {
		this.cellSize = cellSize;
		this.half = size / 2;
		this.n = Math.ceil(size / cellSize) + 2;
		this.cells = Array.from({ length: this.n * this.n }, () => []);
	}
	coord(v) {
		const c = Math.floor((v + this.half) / this.cellSize) + 1;
		return c < 0 ? 0 : c >= this.n ? this.n - 1 : c;
	}
	keyFor(x, z) {
		return this.coord(x) + this.coord(z) * this.n;
	}
	insert(item) {
		item.cell = this.keyFor(item.x, item.z);
		this.cells[item.cell].push(item);
	}
	remove(item) {
		if (item.cell < 0) return;
		const arr = this.cells[item.cell];
		const i = arr.indexOf(item);
		if (i >= 0) {
			arr[i] = arr[arr.length - 1];
			arr.pop();
		}
		item.cell = -1;
	}
	/** Call after changing an item's position. */
	update(item) {
		const key = this.keyFor(item.x, item.z);
		if (key === item.cell) return;
		this.remove(item);
		item.cell = key;
		this.cells[key].push(item);
	}
	/** Visits every item whose cell overlaps the square around (x, z) with half-size r. */
	query(x, z, r, visit) {
		const x0 = this.coord(x - r);
		const x1 = this.coord(x + r);
		const z0 = this.coord(z - r);
		const z1 = this.coord(z + r);
		for (let cz = z0; cz <= z1; cz++) {
			const row = cz * this.n;
			for (let cx = x0; cx <= x1; cx++) {
				const arr = this.cells[row + cx];
				for (let i = arr.length - 1; i >= 0; i--) if (i < arr.length) visit(arr[i]);
			}
		}
	}
	count() {
		let c = 0;
		for (const arr of this.cells) c += arr.length;
		return c;
	}
};
//#endregion
//#region src/games/spout/town/core/mapgen/builder.ts
/** A smaller prop counts as "inside" a solid when its core (this fraction of its footprint) overlaps it. */
var INSIDE_CORE = .4;
/** Only props at least this much bigger can swallow a smaller one visually. */
var INSIDE_RATIO = 1.5;
function shapeExtent(s) {
	return s.round ? s.hw : Math.hypot(s.hw, s.hd);
}
var PALETTE = {
	car: [
		15223370,
		3900150,
		16106818,
		3719538,
		16777215,
		2963272,
		15764004,
		10182117,
		6211813,
		12633292
	],
	shirt: [
		15223370,
		3900150,
		16106818,
		3719538,
		16744118,
		10182117,
		15764004,
		6211813,
		16777215,
		4871528
	],
	house: [
		16774102,
		16766629,
		13494271,
		16763358,
		14218692,
		16245153,
		15324671,
		16777215
	],
	building: [
		14279404,
		12373212,
		15787736,
		15259076,
		13031656,
		14472176,
		14870736
	],
	container: [
		15223370,
		3900150,
		3719538,
		15764004,
		16106818,
		10182117,
		2864049
	],
	flower: [
		16736162,
		16765501,
		16742981,
		11762687,
		16777215
	]
};
var MapBuilder = class {
	id;
	size;
	rng;
	half;
	paint = [];
	spawns = [];
	graphs = [];
	/** Each graph's neighbours both ways, for spawns: `adj` lists only the ways out on a one-way graph. */
	links = [];
	blocks = [];
	traffic;
	herd;
	placer;
	solids;
	maxR = 1;
	maxSolid = 1;
	constructor(id, size, seed) {
		this.id = id;
		this.size = size;
		this.rng = new Rng(seed);
		this.half = size / 2;
		this.placer = new SpatialGrid(size, 8);
		this.solids = new SpatialGrid(size, 8);
	}
	rect(x, z, w, d, c, r = 0) {
		this.paint.push({
			k: "rect",
			x,
			z,
			w,
			d,
			c,
			r: r || void 0
		});
	}
	rectArea(a, c) {
		this.rect((a.x0 + a.x1) / 2, (a.z0 + a.z1) / 2, a.x1 - a.x0, a.z1 - a.z0, c);
	}
	circle(x, z, r, c) {
		this.paint.push({
			k: "circle",
			x,
			z,
			r,
			c
		});
	}
	ring(x, z, r0, r1, c) {
		this.paint.push({
			k: "ring",
			x,
			z,
			r0,
			r1,
			c
		});
	}
	reserve(x, z, r) {
		const c = {
			x,
			z,
			r,
			cell: -1
		};
		this.placer.insert(c);
		this.maxR = Math.max(this.maxR, r);
	}
	reserveArea(a) {
		const step = 3;
		for (let x = a.x0 + step / 2; x < a.x1; x += step) for (let z = a.z0 + step / 2; z < a.z1; z += step) this.reserve(x, z, step * .75);
	}
	/** Water and other ground that wandering movers must stay out of (also reserved for props). */
	blockCircle(x, z, r) {
		this.reserve(x, z, r);
		this.blocks.push({
			x,
			z,
			r
		});
	}
	/**
	* Whether a prop of reservation radius r fits at (x, z): clear of every reserved circle and
	* every solid body. A solid candidate (`shape`) must also not cover reserved circle centres.
	*/
	isFree(x, z, r, shape, rot = 0) {
		if (Math.abs(x) > this.half - r || Math.abs(z) > this.half - r) return false;
		let free = true;
		const reach = shape ? Math.max(r, shapeExtent(shape)) : r;
		this.placer.query(x, z, reach + this.maxR, (c) => {
			if (!free) return;
			const dx = c.x - x;
			const dz = c.z - z;
			const rr = c.r + r;
			if (dx * dx + dz * dz < rr * rr) free = false;
			else if (shape && distToSolid(shape, x, z, rot, c.x, c.z) < c.r * .6) free = false;
		});
		if (!free) return false;
		this.solids.query(x, z, reach + this.maxSolid, (s) => {
			if (free && distToSolid(s.shape, s.x, s.z, s.rot, x, z) < r) free = false;
		});
		return free;
	}
	put(type, x, z, rot = 0, opts = {}) {
		const ti = TYPE_INDEX[type];
		if (ti === void 0) throw new Error(`unknown type ${type}`);
		const def = OBJECT_TYPES[ti];
		const scale = opts.scale ?? 1;
		const f = footprintOf(def, scale);
		const r = f * (opts.pad ?? .8);
		const shape = opts.move ? null : solidShape(def, scale);
		if (!opts.force && !opts.move && !this.isFree(x, z, r, shape ?? void 0, rot)) return false;
		if (!opts.move) this.reserve(x, z, r);
		if (shape) {
			const ext = shapeExtent(shape);
			this.solids.insert({
				x,
				z,
				rot,
				shape,
				ext,
				f,
				cell: -1
			});
			this.maxSolid = Math.max(this.maxSolid, ext);
		}
		this.spawns.push({
			type,
			x,
			z,
			rot,
			scale,
			tint: opts.tint ?? 16777215,
			move: opts.move
		});
		return true;
	}
	/** Deepest overlap test: is (x, z) within `margin` of a solid at least `minF` big? */
	insideSolid(x, z, margin, minF) {
		let hit = false;
		this.solids.query(x, z, margin + this.maxSolid, (s) => {
			if (!hit && s.f >= minF && distToSolid(s.shape, s.x, s.z, s.rot, x, z) < margin) hit = true;
		});
		return hit;
	}
	/**
	* Final clean-up: forced layouts can still drop small props into bigger buildings, and wander
	* movers start anywhere in their area. Drop the former and move the latter out.
	*/
	resolveOverlaps() {
		const kept = [];
		for (const s of this.spawns) {
			const def = OBJECT_TYPES[TYPE_INDEX[s.type]];
			const f = footprintOf(def, s.scale);
			if (!s.move) {
				if (!this.insideSolid(s.x, s.z, Math.max(.2, f * INSIDE_CORE), f * INSIDE_RATIO)) kept.push(s);
				continue;
			}
			if (s.move.kind === "wander") {
				const m = s.move;
				const blocked = (x, z) => this.insideSolid(x, z, 1.1 + f * .3, 0) || this.blocks.some((b) => Math.hypot(x - b.x, z - b.z) < b.r + 1);
				for (let tries = 0; tries < 40 && blocked(s.x, s.z); tries++) {
					s.x = this.rng.range(m.x0, m.x1);
					s.z = this.rng.range(m.z0, m.z1);
				}
			}
			kept.push(s);
		}
		this.spawns.length = 0;
		this.spawns.push(...kept);
	}
	/** Random placements inside an area; returns how many succeeded. */
	scatter(type, a, count, opts = {}) {
		let placed = 0;
		const tries = count * (opts.tries ?? 6);
		for (let i = 0; i < tries && placed < count; i++) {
			const t = typeof type === "string" ? type : type();
			const x = this.rng.range(a.x0, a.x1);
			const z = this.rng.range(a.z0, a.z1);
			const s = opts.scale ? this.rng.range(opts.scale[0], opts.scale[1]) : 1;
			if (this.put(t, x, z, this.rng.range(0, Math.PI * 2), {
				scale: s,
				tint: opts.tint?.(),
				pad: opts.pad
			})) placed++;
		}
		return placed;
	}
	wanderer(type, a, speed, opts = {}) {
		const x = this.rng.range(a.x0, a.x1);
		const z = this.rng.range(a.z0, a.z1);
		this.put(type, x, z, this.rng.range(0, Math.PI * 2), {
			tint: opts.tint,
			scale: opts.scale,
			move: {
				kind: "wander",
				...a,
				speed: speed * this.rng.range(.8, 1.2),
				flee: opts.flee
			}
		});
	}
	/**
	* Adds a graph for graph movers. On a one-way graph they drive each edge only from its first node
	* to its second, so movers sharing a lane never meet head-on.
	*/
	addGraph(nodes, edges, oneWay = false) {
		const links = nodes.map(() => []);
		const adj = oneWay ? nodes.map(() => []) : links;
		for (const [a, b] of edges) {
			links[a].push(b);
			links[b].push(a);
			if (oneWay) adj[a].push(b);
		}
		this.graphs.push({
			nodes,
			adj
		});
		this.links.push(links);
		return this.graphs.length - 1;
	}
	/** Puts a graph mover at a random edge of the given graph. */
	graphMover(type, graph, lane, speed, opts = {}) {
		const g = this.graphs[graph];
		const links = this.links[graph];
		let a = this.rng.int(0, g.nodes.length - 1);
		if (links[a].length === 0) return;
		let b = this.rng.pick(links[a]);
		const t = this.rng.range(.15, .85);
		const x = g.nodes[a].x + (g.nodes[b].x - g.nodes[a].x) * t;
		const z = g.nodes[a].z + (g.nodes[b].z - g.nodes[a].z) * t;
		if (!g.adj[a].includes(b)) [a, b] = [b, a];
		this.put(type, x, z, 0, {
			tint: opts.tint,
			scale: opts.scale,
			move: {
				kind: "graph",
				graph,
				lane,
				speed: speed * this.rng.range(.85, 1.15),
				flee: opts.flee,
				from: a,
				to: b
			}
		});
	}
	tint(list) {
		return this.rng.pick(list);
	}
	build(base, outside, theme, start = {
		x: 0,
		z: 0
	}) {
		this.resolveOverlaps();
		return {
			id: this.id,
			size: this.size,
			half: this.half,
			base,
			outside,
			paint: this.paint,
			spawns: this.spawns,
			graphs: this.graphs,
			theme,
			start,
			blocks: this.blocks,
			traffic: this.traffic,
			herd: this.herd
		};
	}
};
function buildRoadGrid(b, xs, zs, style) {
	const { roadW, walkW } = style;
	const hw = roadW / 2;
	const minX = xs[0];
	const maxX = xs[xs.length - 1];
	const minZ = zs[0];
	const maxZ = zs[zs.length - 1];
	const len = (a, c) => c - a;
	for (const z of zs) b.rect((minX + maxX) / 2, z, len(minX, maxX) + roadW + walkW * 2, roadW + walkW * 2, style.walk);
	for (const x of xs) b.rect(x, (minZ + maxZ) / 2, roadW + walkW * 2, len(minZ, maxZ) + roadW + walkW * 2, style.walk);
	for (const z of zs) b.rect((minX + maxX) / 2, z, len(minX, maxX) + roadW, roadW, style.asphalt);
	for (const x of xs) b.rect(x, (minZ + maxZ) / 2, roadW, len(minZ, maxZ) + roadW, style.asphalt);
	const segments = [];
	const walks = [];
	const dash = style.dash ?? 2.4;
	const clear = hw + walkW + .5;
	const markLine = (x0, z0, x1, z1) => {
		const horiz = z0 === z1;
		const usable = (horiz ? x1 - x0 : z1 - z0) - roadW * 2;
		if (usable <= 0) return;
		const n = Math.floor(usable / (dash * 2));
		const start = (horiz ? x0 : z0) + roadW + (usable - n * dash * 2) / 2 + dash / 2;
		for (let k = 0; style.line && k < n; k++) {
			const p = start + k * dash * 2;
			if (horiz) b.rect(p, z0, dash, .22, style.line);
			else b.rect(x0, p, .22, dash, style.line);
		}
		if (style.crosswalk) for (const end of [0, 1]) {
			const base = horiz ? end === 0 ? x0 + hw + 1.4 : x1 - hw - 1.4 : end === 0 ? z0 + hw + 1.4 : z1 - hw - 1.4;
			for (let s = -hw + .9; s < hw - .5; s += 1.2) if (horiz) b.rect(base, z0 + s + .3, 2, .6, style.crosswalk);
			else b.rect(x0 + s + .3, base, .6, 2, style.crosswalk);
		}
	};
	for (const z of zs) for (let i = 0; i < xs.length - 1; i++) {
		segments.push({
			x0: xs[i],
			z0: z,
			x1: xs[i + 1],
			z1: z
		});
		markLine(xs[i], z, xs[i + 1], z);
		for (const side of [-1, 1]) {
			const off = side * (hw + walkW / 2);
			walks.push({
				x0: xs[i] + clear,
				z0: z + off,
				x1: xs[i + 1] - clear,
				z1: z + off,
				nx: 0,
				nz: side
			});
		}
	}
	for (const x of xs) for (let j = 0; j < zs.length - 1; j++) {
		segments.push({
			x0: x,
			z0: zs[j],
			x1: x,
			z1: zs[j + 1]
		});
		markLine(x, zs[j], x, zs[j + 1]);
		for (const side of [-1, 1]) {
			const off = side * (hw + walkW / 2);
			walks.push({
				x0: x + off,
				z0: zs[j] + clear,
				x1: x + off,
				z1: zs[j + 1] - clear,
				nx: side,
				nz: 0
			});
		}
	}
	const nodes = [];
	const edges = [];
	for (let j = 0; j < zs.length; j++) for (let i = 0; i < xs.length; i++) nodes.push({
		x: xs[i],
		z: zs[j]
	});
	for (let j = 0; j < zs.length; j++) for (let i = 0; i < xs.length; i++) {
		const n = i + j * xs.length;
		if (i < xs.length - 1) edges.push([n, n + 1]);
		if (j < zs.length - 1) edges.push([n, n + xs.length]);
	}
	const graph = b.addGraph(nodes, edges);
	for (const s of segments) {
		const area = s.z0 === s.z1 ? {
			x0: s.x0 - hw,
			x1: s.x1 + hw,
			z0: s.z0 - hw - walkW * .6,
			z1: s.z0 + hw + walkW * .6
		} : {
			x0: s.x0 - hw - walkW * .6,
			x1: s.x0 + hw + walkW * .6,
			z0: s.z0 - hw,
			z1: s.z1 + hw
		};
		b.reserveArea(area);
	}
	const blocks = [];
	const inset = hw + walkW;
	for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) blocks.push({
		x0: xs[i] + inset,
		x1: xs[i + 1] - inset,
		z0: zs[j] + inset,
		z1: zs[j + 1] - inset,
		i,
		j
	});
	return {
		xs,
		zs,
		style,
		graph,
		blocks,
		walks,
		segments
	};
}
/** Places props along sidewalks at a rough spacing. `pick` returns a type or null to skip. */
function decorateWalks(b, grid, spacing, pick, edgeOffset = .6) {
	const { walkW } = grid.style;
	for (const w of grid.walks) {
		const horiz = w.z0 === w.z1;
		const L = horiz ? w.x1 - w.x0 : w.z1 - w.z0;
		const n = Math.max(1, Math.floor(L / spacing));
		for (let k = 0; k <= n; k++) {
			const t = (k + b.rng.range(-.2, .2)) / n;
			const type = pick(b.rng);
			if (!type) continue;
			const out = (walkW / 2 - edgeOffset) * (horiz ? w.nz : w.nx);
			const x = horiz ? w.x0 + L * t : w.x0 + out;
			const z = horiz ? w.z0 + out : w.z0 + L * t;
			const rot = horiz ? w.nz > 0 ? Math.PI / 2 : -Math.PI / 2 : w.nx > 0 ? Math.PI : 0;
			b.put(type, x, z, rot, {
				force: true,
				tint: b.tint(PALETTE.flower)
			});
		}
	}
}
/** Parks cars along the curb of road segments. */
function parkCars(b, grid, chance, types) {
	const hw = grid.style.roadW / 2;
	for (const s of grid.segments) {
		const horiz = s.z0 === s.z1;
		const L = horiz ? s.x1 - s.x0 : s.z1 - s.z0;
		for (const side of [-1, 1]) {
			if (!b.rng.chance(chance)) continue;
			const off = side * (hw - 1.15);
			for (let p = hw + 5; p < L - hw - 5; p += b.rng.range(6, 9)) {
				if (!b.rng.chance(.6)) continue;
				const type = b.rng.weighted(types);
				const x = horiz ? s.x0 + p : s.x0 + off;
				const z = horiz ? s.z0 + off : s.z0 + p;
				const rot = horiz ? side > 0 ? 0 : Math.PI : side > 0 ? Math.PI / 2 : -Math.PI / 2;
				b.put(type, x, z, rot, {
					force: true,
					tint: b.tint(PALETTE.car)
				});
			}
		}
	}
}
function subdivide(a, nx, nz) {
	const out = [];
	const w = (a.x1 - a.x0) / nx;
	const d = (a.z1 - a.z0) / nz;
	for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) out.push({
		x0: a.x0 + i * w,
		x1: a.x0 + (i + 1) * w,
		z0: a.z0 + j * d,
		z1: a.z0 + (j + 1) * d
	});
	return out;
}
function shrink(a, m) {
	return {
		x0: a.x0 + m,
		x1: a.x1 - m,
		z0: a.z0 + m,
		z1: a.z1 - m
	};
}
var center = (a) => ({
	x: (a.x0 + a.x1) / 2,
	z: (a.z0 + a.z1) / 2
});
var areaOf = (a) => (a.x1 - a.x0) * (a.z1 - a.z0);
/** `n` evenly spaced points on a circle of radius `r` around (x, z), the first on the +X side. */
function ringPoints(n, x, z, r) {
	const out = [];
	for (let k = 0; k < n; k++) {
		const ang = k / n * Math.PI * 2;
		out.push({
			k,
			ang,
			x: x + Math.cos(ang) * r,
			z: z + Math.sin(ang) * r
		});
	}
	return out;
}
/**
* The four strips between a square core (|x| and |z| up to `edge`) and the map border, 1 m in from
* it: north and south span the full width, west and east fill the gap between them.
*/
function ringStrips(b, edge) {
	const H = b.size / 2 - 1;
	return [
		{
			x0: -H,
			x1: H,
			z0: -H,
			z1: -edge
		},
		{
			x0: -H,
			x1: H,
			z0: edge,
			z1: H
		},
		{
			x0: -H,
			x1: -edge,
			z0: -edge,
			z1: edge
		},
		{
			x0: edge,
			x1: H,
			z0: -edge,
			z1: edge
		}
	];
}
/**
* A row of parking bays along X at `z`: a stripe of length `stripe` every 3 m from `x0` while
* x < `x1`, each bay holding a car or van (nose to +Z or -Z) at chance `fill`.
*/
function parkingRow(b, x0, x1, z, stripe, fill) {
	for (let x = x0; x < x1; x += 3) {
		b.rect(x, z, .15, stripe, "#f4f4f4");
		if (b.rng.chance(fill)) b.put(b.rng.chance(.85) ? "car" : "van", x + 1.5, z, Math.PI / 2 + (b.rng.chance(.5) ? Math.PI : 0), {
			force: true,
			tint: b.tint(PALETTE.car)
		});
	}
}
/** Rotation that makes a building's front (+X) face direction (dx, dz). */
function faceDir(dx, dz) {
	return Math.atan2(-dz, dx);
}
/** Ring of cones, barriers and hydrants around the map start so the first seconds are full of snacks. */
function startSnacks(b, hw, x = 0, z = 0) {
	for (const p of ringPoints(10, x, z, 3.2)) b.put("cone", p.x, p.z, 0, { force: true });
	b.put("barrier", x, z - hw + 1.4, 0, { force: true });
	b.put("barrier", x, z + hw - 1.4, 0, { force: true });
	for (const [dx, dz] of [
		[-7, -7],
		[7, -7],
		[-7, 7],
		[7, 7]
	]) {
		b.put("hydrant", x + dx, z + dz, 0, { force: true });
		b.put("cone", x + dx * .6, z + dz * 1.2, 0, { force: true });
	}
}
/** Fence segments around a rectangle, leaving a gate gap on one side. */
function fenceRect(b, a, gate = true) {
	const seg = 3;
	[
		[
			a.x0,
			a.z0,
			a.x1,
			a.z0,
			0
		],
		[
			a.x0,
			a.z1,
			a.x1,
			a.z1,
			0
		],
		[
			a.x0,
			a.z0,
			a.x0,
			a.z1,
			Math.PI / 2
		],
		[
			a.x1,
			a.z0,
			a.x1,
			a.z1,
			Math.PI / 2
		]
	].forEach(([x0, z0, x1, z1, rot], si) => {
		const L = Math.hypot(x1 - x0, z1 - z0);
		const n = Math.floor(L / seg);
		for (let k = 0; k < n; k++) {
			if (gate && si === 1 && k === Math.floor(n / 2)) continue;
			const t = (k + .5) / n;
			b.put("fence", x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, rot, { force: true });
		}
	});
}
/** Striped crop field paint. */
function fieldPaint(b, a, colors, stripe = 2.4, vertical = false) {
	b.rectArea(a, colors[0]);
	let k = 0;
	if (vertical) for (let x = a.x0; x < a.x1; x += stripe) b.rect(x + stripe / 2, (a.z0 + a.z1) / 2, stripe * .55, a.z1 - a.z0, colors[1 + k++ % (colors.length - 1)]);
	else for (let z = a.z0; z < a.z1; z += stripe) b.rect((a.x0 + a.x1) / 2, z + stripe / 2, a.x1 - a.x0, stripe * .55, colors[1 + k++ % (colors.length - 1)]);
}
/** Dense nature ring between the playable core and the map edge. */
function natureRing(b, edge, types, density, scale = [.7, 1.4]) {
	for (const s of ringStrips(b, edge)) b.scatter(() => b.rng.weighted(types), s, Math.floor(areaOf(s) / density), { scale });
}
//#endregion
//#region src/games/spout/town/core/mapgen/airport.ts
var RUNWAY_Z = -118;
var TAXI_Z = -84;
/** Terminal centre. Its jet bridges (x = -16, 0, 16) end in a rotunda at z 16.3 to 18.7. */
var TERMINAL_Z = 34;
/** Apron's landside edge: the terminal and the hangar doors open onto it. */
var APRON_END = 24;
/** Where parked noses stop: beside the jet bridges, and in a line on the remote stands. */
var GATE_NOSE = 17.5;
var REMOTE_NOSE = -30;
var START$1 = {
	x: 0,
	z: -24
};
var APRON = "#bfc3c8";
var STAND = "#b2b6bc";
var YELLOW = "#f5c542";
/** Nose and tail ahead of and behind a plane's centre, and its wingspan, at scale 1 (render/props.ts). */
var PLANE = {
	jet: {
		nose: 16.2,
		tail: 16.9,
		span: 28
	},
	jumbo: {
		nose: 24.7,
		tail: 25.8,
		span: 43
	},
	smallplane: {
		nose: 4,
		tail: 4,
		span: 9
	}
};
function generateAirport(seed) {
	const b = new MapBuilder("airport", 320, seed);
	const rng = b.rng;
	for (const x of [-132, 132]) b.rect(x, -101, 14, 34, "#60646c");
	b.rect(0, TAXI_Z, 278, 14, "#60646c");
	b.rect(0, RUNWAY_Z, 290, 28, "#4b4f57");
	b.rect(0, -130.5, 286, .6, "#f4f4f4");
	b.rect(0, -105.5, 286, .6, "#f4f4f4");
	for (let x = -120; x <= 120; x += 10) b.rect(x, RUNWAY_Z, 5, .7, "#f4f4f4");
	for (const end of [-1, 1]) for (let k = -4; k <= 4; k++) b.rect(end * 138, RUNWAY_Z + k * 2.6, 8, 1.2, "#f4f4f4");
	b.rect(0, TAXI_Z, 264.4, .4, YELLOW);
	for (const x of [-132, 132]) b.rect(x, -101, .4, 34, YELLOW);
	const apron = {
		x0: -125,
		x1: 125,
		z0: -77,
		z1: APRON_END
	};
	b.rectArea(apron, APRON);
	b.reserveArea({
		x0: -145,
		x1: 145,
		z0: -132,
		z1: -77
	});
	for (let x = -138; x <= 138; x += 10) {
		b.put("runwaylight", x, -132.2, 0, { force: true });
		b.put("runwaylight", x, -103.8, 0, { force: true });
	}
	for (let x = -126; x <= 126; x += 14) {
		b.put("runwaylight", x, -91.6, 0, {
			force: true,
			tint: 3900150
		});
		b.put("runwaylight", x, -76.4, 0, {
			force: true,
			tint: 3900150
		});
	}
	b.put("windsock", -100, -138, 0, { force: true });
	b.put("windsock", 100, -138, Math.PI, { force: true });
	const loop = b.addGraph([
		{
			x: -132,
			z: RUNWAY_Z
		},
		{
			x: 132,
			z: RUNWAY_Z
		},
		{
			x: 132,
			z: TAXI_Z
		},
		{
			x: -132,
			z: TAXI_Z
		}
	], [
		[0, 1],
		[1, 2],
		[2, 3],
		[3, 0]
	], true);
	b.graphMover("jet", loop, 0, 10, {
		tint: 3900150,
		scale: .5
	});
	b.graphMover("smallplane", loop, 0, 9, { tint: 15223370 });
	b.graphMover("smallplane", loop, 0, 9, { tint: 3719538 });
	b.graphMover("jumbo", loop, 0, 8, {
		tint: 15223370,
		scale: .85
	});
	const liveries = [
		3900150,
		15223370,
		3719538,
		10182117,
		15764004
	];
	const leads = [];
	const stand = (type, x, noseZ, scale, pad = true) => {
		const p = PLANE[type];
		const z = noseZ - p.nose * scale;
		if (pad) b.rect(x, z, p.span * scale + 6, (p.nose + p.tail) * scale + 6, STAND);
		b.rect(x, (TAXI_Z + noseZ) / 2, .4, noseZ - TAXI_Z, YELLOW);
		b.rect(x, noseZ + .6, 4, .5, YELLOW);
		leads.push({
			x,
			noseZ
		});
		return {
			x,
			z,
			scale,
			tail: z - p.tail * scale
		};
	};
	const gates = [stand("jet", -18.8, GATE_NOSE, .6), stand("jet", 18.8, GATE_NOSE, .55)];
	const prop = stand("smallplane", 0, GATE_NOSE, 1, false);
	const jumbo = stand("jumbo", -80, REMOTE_NOSE, .7);
	const remote = [stand("jet", 52, REMOTE_NOSE, .9), stand("jet", 92, REMOTE_NOSE, .7)];
	b.rect(0, 29, 52, 10, APRON);
	b.put("terminal", 0, TERMINAL_Z, Math.PI, { force: true });
	for (const s of [...gates, remote[0]]) {
		const side = Math.sign(s.x);
		b.put("jet", s.x, s.z, faceDir(0, 1), {
			force: true,
			scale: s.scale,
			tint: b.tint(liveries),
			pad: .6
		});
		b.put("stairtruck", s.x + side * (1.9 * s.scale + 1.4), s.z + 10 * s.scale, faceDir(0, 1), { force: true });
		for (let k = 0; k < 4; k++) b.put("cone", s.x - 6 + k * 4, s.tail - 3, 0, { force: true });
		b.put("luggagecart", s.x - side * 3.2, s.z - 10 * s.scale, 0, { force: true });
	}
	b.put("jumbo", jumbo.x, jumbo.z, faceDir(0, 1), {
		force: true,
		scale: jumbo.scale,
		tint: b.tint(liveries),
		pad: .6
	});
	b.put("jet", remote[1].x, remote[1].z, faceDir(0, 1), {
		force: true,
		scale: remote[1].scale,
		tint: b.tint(liveries),
		pad: .6
	});
	for (const [x, scale] of [[-100, 1], [100, .5]]) {
		const depth = 24 * scale;
		b.rect(x, APRON_END + depth / 2 + 1, 20 * scale + 4, depth + 2, APRON);
		b.put("hangar", x, APRON_END + depth / 2, faceDir(0, -1), {
			force: true,
			scale
		});
	}
	for (const [x, z, rot] of [
		[
			-106,
			14,
			faceDir(0, -1)
		],
		[
			-94,
			14,
			faceDir(0, -1)
		],
		[
			100,
			14,
			faceDir(0, -1)
		],
		[
			prop.x,
			prop.z,
			faceDir(0, 1)
		]
	]) b.put("smallplane", x, z, rot, {
		force: true,
		tint: b.tint(liveries)
	});
	b.rect(58, 33, 16, 18, APRON);
	b.put("controltower", 58, 35, 0, { force: true });
	b.put("radar", -142, -60, 0, { force: true });
	b.put("radar", 142, -60, 0, { force: true });
	const apronInner = shrink({
		...apron,
		z1: 14
	}, 4);
	for (let i = 0; i < 10; i++) b.wanderer("luggagecart", apronInner, 3);
	for (let i = 0; i < 5; i++) b.wanderer("fueltruck", apronInner, 3.5);
	for (let i = 0; i < 3; i++) b.wanderer("bus", apronInner, 4);
	for (let i = 0; i < 40; i++) b.wanderer("worker", apronInner, 1.3, { flee: true });
	for (let i = 0; i < 24; i++) b.wanderer("pilot", apronInner, 1.2, { flee: true });
	for (const { x, noseZ } of leads) for (let z = -75; z < noseZ - 3; z += 10) if (Math.hypot(x - START$1.x, z - START$1.z) > 6) b.put("runwaylight", x, z, 0, {
		force: true,
		tint: 3719538
	});
	b.scatter("cone", apronInner, 110);
	b.scatter("suitcase", apronInner, 120, { tint: () => b.tint(PALETTE.container) });
	b.scatter("barrier", apronInner, 14);
	b.scatter("luggagecart", apronInner, 16);
	b.scatter("barrel", apronInner, 20, { tint: () => b.tint(PALETTE.container) });
	b.scatter("crate", apronInner, 16);
	b.scatter("stairtruck", apronInner, 4);
	b.scatter("fueltruck", apronInner, 3);
	for (const p of ringPoints(12, START$1.x, START$1.z, 3.4)) b.put(p.k % 2 ? "suitcase" : "cone", p.x, p.z, p.ang, {
		force: true,
		tint: b.tint(PALETTE.container)
	});
	for (let i = 0; i < 6; i++) b.wanderer("pilot", {
		x0: START$1.x - 8,
		x1: START$1.x + 8,
		z0: START$1.z - 8,
		z1: START$1.z + 8
	}, 1.1, { flee: true });
	const grid = buildRoadGrid(b, [
		-120,
		-40,
		40,
		120
	], [
		62,
		112,
		150
	], {
		roadW: 10,
		walkW: 2.4,
		asphalt: "#5a5f68",
		walk: "#d3cec2",
		line: "#f4f0e0",
		crosswalk: "#f2f2f2"
	});
	const hw = grid.style.roadW / 2;
	const forecourt = {
		x0: -30,
		x1: 30,
		z0: 45,
		z1: 62 - hw - 2.4
	};
	b.rectArea({
		...forecourt,
		z0: TERMINAL_Z
	}, "#e2ddd1");
	for (let i = 0; i < 24; i++) b.wanderer("person", forecourt, 1.2, {
		flee: true,
		tint: b.tint(PALETTE.shirt)
	});
	b.scatter("suitcase", forecourt, 20, { tint: () => b.tint(PALETTE.container) });
	b.scatter("bench", forecourt, 4);
	b.scatter("trash", forecourt, 3);
	grid.blocks.forEach((blk, i) => {
		const c = center(blk);
		if (i % 3 === 1) {
			b.rectArea(blk, "#d2ccbf");
			b.put("apartment", c.x - 10, c.z, faceDir(0, -1), {
				force: true,
				tint: b.tint(PALETTE.building),
				scale: 1.1
			});
			b.put("shop", c.x + 14, c.z - 4, faceDir(0, -1), {
				force: true,
				tint: b.tint(PALETTE.house)
			});
			b.scatter("tree", blk, 5, { scale: [.7, 1] });
			b.scatter("palm", blk, 3);
		} else {
			const lot = shrink(blk, 1);
			b.rectArea(lot, "#6b7079");
			for (let z = lot.z0 + 4; z < lot.z1 - 2; z += 9) parkingRow(b, lot.x0 + 2, lot.x1 - 1, z, 5, .62);
		}
	});
	decorateWalks(b, grid, 6, (r) => r.weighted([
		["lamp", 10],
		["palm", 5],
		["trash", 4],
		["bench", 3],
		["busstop", 2],
		["sign", 2],
		["hydrant", 3],
		[null, 20]
	]));
	parkCars(b, grid, .3, [["taxi", 4], ["car", 3]]);
	const lane = 1.8;
	b.traffic = {
		graph: grid.graph,
		lane,
		speed: 9,
		types: [
			"taxi",
			"taxi",
			"car",
			"bus"
		]
	};
	for (let i = 0; i < 12; i++) b.graphMover("taxi", grid.graph, lane, 9);
	for (let i = 0; i < 10; i++) b.graphMover("car", grid.graph, lane, 9, { tint: b.tint(PALETTE.car) });
	for (let i = 0; i < 4; i++) b.graphMover("bus", grid.graph, lane, 6.5);
	for (let i = 0; i < 26; i++) b.graphMover("person", grid.graph, rng.sign() * (hw + 1.2), 1.4, {
		flee: true,
		tint: b.tint(PALETTE.shirt)
	});
	for (const g of [
		{
			x0: -159,
			x1: 159,
			z0: -159,
			z1: -134
		},
		{
			x0: -159,
			x1: -141,
			z0: -134,
			z1: 50
		},
		{
			x0: 141,
			x1: 159,
			z0: -134,
			z1: 50
		}
	]) {
		const area = (g.x1 - g.x0) * (g.z1 - g.z0);
		b.scatter(() => rng.weighted([
			["bush", 3],
			["tree", 2],
			["rock", 1]
		]), g, Math.floor(area / 60), { scale: [.7, 1.2] });
	}
	b.scatter("forklift", apronInner, 18, { scale: [1.2, 1.45] });
	b.scatter("luggagecart", apronInner, 16, { scale: [1.3, 1.6] });
	b.scatter("car", apronInner, 12, {
		scale: [.88, 1],
		tint: () => b.tint([16106818, 16777215])
	});
	b.scatter("van", apronInner, 10, {
		scale: [.88, .98],
		tint: () => b.tint([16777215, 16106818])
	});
	return b.build("#9fd06e", "#8cc15e", {
		sky: "#a6d6fb",
		fog: "#d4ebfb",
		sun: "#fff3e0",
		hemiSky: "#ddefff",
		hemiGround: "#7d7a6a",
		sunIntensity: 2.3
	}, START$1);
}
//#endregion
//#region src/games/spout/town/core/mapgen/downtown.ts
function plazaPaint(b, a) {
	b.rectArea(a, "#e4dfd2");
	const c = center(a);
	b.circle(c.x, c.z, Math.min(a.x1 - a.x0, a.z1 - a.z0) * .32, "#d6d0c0");
}
function planters(b, a, n) {
	b.scatter("tree", shrink(a, 1.5), n, { scale: [.6, .8] });
	b.scatter("flower", shrink(a, 1), Math.ceil(n * .8), { tint: () => b.tint(PALETTE.flower) });
	b.scatter("bench", shrink(a, 1.5), Math.ceil(n / 2));
}
function towerBlock(b, a, type) {
	plazaPaint(b, a);
	const c = center(a);
	b.put(type, c.x, c.z, b.rng.pick([0, Math.PI / 2]), {
		force: true,
		tint: b.tint(PALETTE.building)
	});
	planters(b, a, 6);
	b.scatter("trash", a, 2);
	b.scatter("kiosk", a, 1);
	for (let i = 0; i < 6; i++) b.wanderer("person", shrink(a, 1), 1.3, {
		flee: true,
		tint: b.tint(PALETTE.shirt)
	});
}
function officeBlock(b, a) {
	b.rectArea(a, "#d3cec2");
	for (const lot of subdivide(a, 2, 2)) {
		const c = center(lot);
		const t = b.rng.weighted([
			["office", 3],
			["apartment", 3],
			["shop", 1]
		]);
		const dx = c.x < (a.x0 + a.x1) / 2 ? -1 : 1;
		b.put(t, c.x, c.z, faceDir(dx, 0), {
			force: true,
			tint: b.tint(t === "shop" ? PALETTE.house : PALETTE.building),
			scale: t === "office" ? b.rng.range(.85, 1.05) : 1
		});
	}
	b.scatter("tree", a, 3, { scale: [.6, .8] });
	b.scatter("trash", a, 2);
	b.scatter("bike", a, 2, { tint: () => b.tint(PALETTE.car) });
}
function plazaBlock(b, a, hall) {
	plazaPaint(b, a);
	const c = center(a);
	if (hall) {
		b.put("townhall", c.x, c.z - 3, faceDir(0, 1), { force: true });
		b.put("statue", c.x, c.z + 11, 0, { force: true });
	} else {
		b.put("fountain", c.x, c.z, 0, { force: true });
		b.put("statue", c.x - 9, c.z - 9, .6, { force: true });
		b.put("statue", c.x + 9, c.z + 9, -2.4, { force: true });
	}
	planters(b, a, 8);
	b.scatter("phonebooth", a, 2);
	b.scatter("kiosk", a, 2);
	b.scatter("icecream", a, 1);
	b.scatter("trash", a, 3);
	b.scatter("busstop", a, 1);
	for (let i = 0; i < 14; i++) b.wanderer("person", shrink(a, 1), 1.2, {
		flee: true,
		tint: b.tint(PALETTE.shirt)
	});
	for (let i = 0; i < 2; i++) b.wanderer("dog", shrink(a, 1), 1.7, {
		flee: true,
		tint: 13208399
	});
}
function cityPark(b, a) {
	b.rectArea(a, "#7fcf60");
	const c = center(a);
	b.rect(c.x, c.z, a.x1 - a.x0, 3, "#e8d9b0", .6);
	b.rect(c.x, c.z, a.x1 - a.x0, 3, "#e8d9b0", -.6);
	b.circle(c.x, c.z, 5, "#e8d9b0");
	b.put("fountain", c.x, c.z, 0, { force: true });
	b.scatter(() => b.rng.chance(.6) ? "tree" : "pine", shrink(a, 2), 16, { scale: [.8, 1.3] });
	b.scatter("bush", a, 10);
	b.scatter("bench", a, 6);
	b.scatter("picnic", a, 3);
	b.scatter("flower", a, 6, { tint: () => b.tint(PALETTE.flower) });
	b.scatter("lamp", a, 4);
	for (let i = 0; i < 10; i++) b.wanderer("person", shrink(a, 1), 1.1, {
		flee: true,
		tint: b.tint(PALETTE.shirt)
	});
	for (let i = 0; i < 4; i++) b.wanderer("dog", shrink(a, 1), 1.8, {
		flee: true,
		tint: b.rng.pick([
			13208399,
			5981750,
			15921128
		])
	});
}
function parkingBlock(b, a) {
	b.rectArea(a, "#6b7079");
	const rows = 4;
	const rowD = (a.z1 - a.z0) / rows;
	for (let r = 0; r < rows; r++) parkingRow(b, a.x0 + 2, a.x1 - 2, a.z0 + rowD * (r + .5), rowD * .6, .55);
	b.scatter("cone", a, 6);
	b.scatter("barrier", a, 2);
}
function generateDowntown(seed) {
	const b = new MapBuilder("downtown", 250, seed);
	const rng = b.rng;
	const lines = [
		-100,
		-50,
		0,
		50,
		100
	];
	const grid = buildRoadGrid(b, lines, lines, {
		roadW: 12,
		walkW: 3,
		asphalt: "#555a63",
		walk: "#d1ccbf",
		line: "#f2d24b",
		crosswalk: "#f2f2f2"
	});
	const hw = grid.style.roadW / 2;
	startSnacks(b, hw);
	const kinds = {
		"1,1": "park",
		"2,1": "mega",
		"1,2": "hall",
		"2,2": "plaza",
		"0,0": "sky",
		"3,3": "glass",
		"3,0": "sky",
		"0,3": "parking",
		"2,0": "glass",
		"0,2": "sky"
	};
	for (const blk of grid.blocks) {
		const k = kinds[`${blk.i},${blk.j}`] ?? "office";
		if (k === "park") cityPark(b, blk);
		else if (k === "mega") towerBlock(b, blk, "megatower");
		else if (k === "hall") plazaBlock(b, blk, true);
		else if (k === "plaza") plazaBlock(b, blk, false);
		else if (k === "sky") towerBlock(b, blk, "skyscraper");
		else if (k === "glass") towerBlock(b, blk, "glasstower");
		else if (k === "parking") parkingBlock(b, blk);
		else officeBlock(b, blk);
	}
	decorateWalks(b, grid, 5.5, (r) => r.weighted([
		["lamp", 14],
		["tree", 8],
		["hydrant", 6],
		["trash", 9],
		["bench", 5],
		["sign", 3],
		["flower", 5],
		["bike", 3],
		["busstop", 3],
		["phonebooth", 3],
		["kiosk", 2],
		["mailbox", 3],
		["cone", 3],
		[null, 24]
	]));
	parkCars(b, grid, .55, [
		["car", 6],
		["taxi", 3],
		["van", 2],
		["truck", .6]
	]);
	const lane = 2.2;
	b.traffic = {
		graph: grid.graph,
		lane,
		speed: 9,
		types: [
			"car",
			"taxi",
			"taxi",
			"bus"
		]
	};
	for (let i = 0; i < 30; i++) b.graphMover("car", grid.graph, lane, 9, { tint: b.tint(PALETTE.car) });
	for (let i = 0; i < 16; i++) b.graphMover("taxi", grid.graph, lane, 9.5);
	for (let i = 0; i < 5; i++) b.graphMover("bus", grid.graph, lane, 6.5);
	for (let i = 0; i < 4; i++) b.graphMover("truck", grid.graph, lane, 7, { tint: b.tint(PALETTE.car) });
	for (let i = 0; i < 4; i++) b.graphMover("van", grid.graph, lane, 8, { tint: b.tint(PALETTE.car) });
	for (let i = 0; i < 90; i++) b.graphMover("person", grid.graph, rng.sign() * (hw + 1.5), 1.5, {
		flee: true,
		tint: b.tint(PALETTE.shirt)
	});
	const edge = lines[lines.length - 1] + hw + grid.style.walkW + 1;
	for (const s of ringStrips(b, edge)) {
		b.rectArea(s, "#c3beb2");
		const area = areaOf(s);
		b.scatter("apartment", s, Math.floor(area / 500), { tint: () => b.tint(PALETTE.building) });
		b.scatter("shop", s, Math.floor(area / 700), { tint: () => b.tint(PALETTE.house) });
		b.scatter(() => rng.weighted([
			["tree", 4],
			["bush", 3],
			["trash", 1],
			["lamp", 1],
			["bench", 1]
		]), s, Math.floor(area / 40), { scale: [.7, 1.1] });
	}
	return b.build("#bdb9ae", "#a9a59a", {
		sky: "#9cc9f0",
		fog: "#c9dcef",
		sun: "#fff0d8",
		hemiSky: "#d6e6ff",
		hemiGround: "#7a7266",
		sunIntensity: 2.2
	}, {
		x: 0,
		z: 0
	});
}
//#endregion
//#region src/games/spout/town/core/mapgen/farm.ts
function farmstead(b, a) {
	const rng = b.rng;
	b.rectArea(a, "#9fd46e");
	const c = center(a);
	const yard = {
		x0: c.x - 22,
		x1: c.x + 22,
		z0: c.z - 16,
		z1: c.z + 16
	};
	b.rectArea(yard, "#d9c79a");
	b.put("farmhouse", c.x - 28, c.z - 24, faceDir(1, 0), { force: true });
	b.put("barn", c.x + 26, c.z - 22, faceDir(-1, 0), { force: true });
	b.put("silo", c.x + 38, c.z - 6, 0, { force: true });
	b.put("silo", c.x + 38, c.z + 2, 0, {
		force: true,
		scale: .85
	});
	b.put("watertower", c.x - 36, c.z + 6, 0, { force: true });
	b.put("greenhouse", c.x - 24, c.z + 28, 0, { force: true });
	b.put("greenhouse", c.x - 10, c.z + 28, 0, { force: true });
	b.put("shed", c.x + 6, c.z - 28, faceDir(0, 1), { force: true });
	b.put("tractor", c.x + 12, c.z - 10, .4, {
		force: true,
		tint: 16777215
	});
	b.put("truck", c.x - 12, c.z - 6, 1.2, {
		force: true,
		tint: b.tint(PALETTE.car)
	});
	b.scatter("haybale", yard, 8);
	b.scatter("crate", yard, 4);
	b.scatter("barrel", yard, 4, { tint: () => b.tint(PALETTE.container) });
	const run = {
		x0: c.x + 8,
		x1: c.x + 30,
		z0: c.z + 14,
		z1: c.z + 34
	};
	b.rectArea(run, "#c8b98a");
	fenceRect(b, run);
	for (let i = 0; i < 26; i++) b.wanderer("chicken", shrink(run, 1), .9, { flee: true });
	b.scatter("pumpkin", shrink(a, 2), 10);
	b.scatter("tree", shrink(a, 2), 10, { scale: [.8, 1.3] });
	b.scatter("bush", shrink(a, 2), 10);
	for (let i = 0; i < 5; i++) b.wanderer("person", yard, 1.1, {
		flee: true,
		tint: b.tint(PALETTE.shirt)
	});
	for (let i = 0; i < 2; i++) b.wanderer("dog", shrink(a, 4), 1.8, {
		flee: true,
		tint: rng.pick([13208399, 3025448])
	});
}
function crops(b, a) {
	const parts = subdivide(a, 2, 2).map((p) => shrink(p, 2));
	fieldPaint(b, parts[0], ["#a3c464", "#8fb052"]);
	for (let x = parts[0].x0 + 2; x < parts[0].x1 - 1; x += 3.4) for (let z = parts[0].z0 + 2; z < parts[0].z1 - 1; z += 3.4) b.put("corn", x, z, b.rng.range(0, 6), { force: true });
	b.put("scarecrow", center(parts[0]).x, center(parts[0]).z, 0, {
		force: true,
		tint: 3900150
	});
	fieldPaint(b, parts[1], ["#8b6b45", "#7a5c3a"], 2, true);
	for (let x = parts[1].x0 + 1.5; x < parts[1].x1 - 1; x += 2.6) for (let z = parts[1].z0 + 1.5; z < parts[1].z1 - 1; z += 2.6) if (b.rng.chance(.6)) b.put("pumpkin", x, z, b.rng.range(0, 6), {
		force: true,
		scale: b.rng.range(.8, 1.5)
	});
	b.put("scarecrow", center(parts[1]).x, center(parts[1]).z, .8, {
		force: true,
		tint: 15223370
	});
	fieldPaint(b, parts[2], ["#e8cf6a", "#d9bb52"]);
	b.scatter("haybale", parts[2], 18);
	b.put("tractor", center(parts[2]).x, center(parts[2]).z, 0, { force: true });
	fieldPaint(b, parts[3], [
		"#7fbf5a",
		"#6aa848",
		"#8b6b45"
	], 1.8, true);
	b.put("greenhouse", center(parts[3]).x, parts[3].z0 + 5, 0, { force: true });
	b.put("greenhouse", center(parts[3]).x, parts[3].z1 - 5, 0, { force: true });
	b.scatter("scarecrow", parts[3], 2, { tint: () => b.tint(PALETTE.shirt) });
	for (let i = 0; i < 4; i++) b.wanderer("person", shrink(a, 3), 1, {
		flee: true,
		tint: b.tint(PALETTE.shirt)
	});
}
function pasture(b, a) {
	b.rectArea(a, "#8fd067");
	const c = center(a);
	const pen = shrink(a, 4);
	fenceRect(b, pen);
	b.circle(c.x + 18, c.z + 18, 10, "#e9d9a8");
	b.circle(c.x + 18, c.z + 18, 9, "#5cb8e6");
	b.blockCircle(c.x + 18, c.z + 18, 10);
	b.put("windmill", c.x - 30, c.z - 30, .4, { force: true });
	b.scatter("tree", pen, 8, { scale: [.9, 1.3] });
	b.scatter("haybale", pen, 10);
	b.scatter("rock", pen, 6, { scale: [.8, 1.6] });
	const inner = shrink(pen, 2);
	for (let i = 0; i < 18; i++) b.wanderer("cow", inner, .6);
	for (let i = 0; i < 26; i++) b.wanderer("sheep", inner, .7, { flee: true });
	for (let i = 0; i < 8; i++) b.wanderer("horse", inner, 1);
}
function orchard(b, a) {
	b.rectArea(a, "#98d36c");
	const halves = subdivide(a, 2, 1);
	const o = shrink(halves[0], 3);
	for (let x = o.x0 + 2; x < o.x1; x += 6) for (let z = o.z0 + 2; z < o.z1; z += 6) b.put("tree", x + b.rng.range(-.5, .5), z + b.rng.range(-.5, .5), b.rng.range(0, 6), {
		force: true,
		scale: b.rng.range(.7, .95)
	});
	const h = halves[1];
	const c = center(h);
	b.put("farmhouse", c.x, h.z0 + 12, faceDir(0, -1), {
		force: true,
		scale: .9
	});
	b.put("barn", c.x + 8, h.z1 - 14, faceDir(0, -1), {
		force: true,
		scale: .85
	});
	b.put("windmill", h.x1 - 8, h.z0 + 8, 0, { force: true });
	b.put("silo", h.x0 + 6, h.z1 - 8, 0, { force: true });
	const sty = {
		x0: c.x - 18,
		x1: c.x + 2,
		z0: c.z - 8,
		z1: c.z + 8
	};
	b.rectArea(sty, "#a57b52");
	fenceRect(b, sty);
	for (let i = 0; i < 14; i++) b.wanderer("pig", shrink(sty, 1), .7, { flee: true });
	b.scatter("haybale", h, 6);
	b.scatter("pumpkin", h, 8);
	for (let i = 0; i < 10; i++) b.wanderer("chicken", shrink(h, 3), .9, { flee: true });
}
function generateFarm(seed) {
	const b = new MapBuilder("farm", 280, seed);
	const rng = b.rng;
	const lines = [
		-110,
		0,
		110
	];
	const grid = buildRoadGrid(b, lines, lines, {
		roadW: 7,
		walkW: 1.4,
		asphalt: "#b8925f",
		walk: "#a8c76a"
	});
	const hw = grid.style.roadW / 2;
	for (const p of ringPoints(12, 0, 0, 3.5)) b.put("pumpkin", p.x, p.z, p.ang, { force: true });
	for (let i = 0; i < 14; i++) b.wanderer("chicken", {
		x0: -8,
		x1: 8,
		z0: -8,
		z1: 8
	}, .8, { flee: true });
	b.put("haybale", -6, -6, 0, { force: true });
	b.put("haybale", 6, 6, 0, { force: true });
	const kinds = [
		"farmstead",
		"crops",
		"pasture",
		"orchard"
	];
	grid.blocks.forEach((blk, i) => {
		const k = kinds[i % kinds.length];
		if (k === "farmstead") farmstead(b, blk);
		else if (k === "crops") crops(b, blk);
		else if (k === "pasture") pasture(b, blk);
		else orchard(b, blk);
	});
	decorateWalks(b, grid, 7, (r) => r.weighted([
		["fence", 10],
		["tree", 6],
		["haybale", 3],
		["mailbox", 1],
		["pumpkin", 3],
		["bush", 4],
		["scarecrow", 1],
		[null, 20]
	]), .3);
	const lane = 1.6;
	b.traffic = {
		graph: grid.graph,
		lane,
		speed: 6,
		types: [
			"tractor",
			"tractor",
			"truck",
			"car"
		]
	};
	for (let i = 0; i < 6; i++) b.graphMover("tractor", grid.graph, lane, 4);
	for (let i = 0; i < 3; i++) b.graphMover("truck", grid.graph, lane, 6, { tint: b.tint(PALETTE.car) });
	for (let i = 0; i < 4; i++) b.graphMover("car", grid.graph, lane, 7, { tint: b.tint(PALETTE.car) });
	for (let i = 0; i < 2; i++) b.graphMover("van", grid.graph, lane, 6, { tint: b.tint(PALETTE.car) });
	for (let i = 0; i < 16; i++) b.graphMover("person", grid.graph, rng.sign() * (hw + .7), 1.2, {
		flee: true,
		tint: b.tint(PALETTE.shirt)
	});
	for (let i = 0; i < 6; i++) b.graphMover("dog", grid.graph, rng.sign() * (hw + .7), 1.8, {
		flee: true,
		tint: 13208399
	});
	b.herd = [
		["cow", 4],
		["sheep", 4],
		["pig", 2],
		["horse", 2]
	];
	natureRing(b, lines[2] + hw + grid.style.walkW + 1, [
		["tree", 4],
		["pine", 4],
		["bush", 3],
		["rock", 2],
		["haybale", 1]
	], 24);
	return b.build("#9cd46c", "#86c25a", {
		sky: "#aee0ff",
		fog: "#d8f0ff",
		sun: "#fff4d6",
		hemiSky: "#dff2ff",
		hemiGround: "#8a7a4a",
		sunIntensity: 2.3
	}, {
		x: 0,
		z: 0
	});
}
//#endregion
//#region src/games/spout/town/core/mapgen/harbor.ts
var WATER_Z = 50;
function containerYard(b, a) {
	b.rectArea(a, "#bdb7aa");
	const inner = shrink(a, 3);
	for (let z = inner.z0 + 2; z < inner.z1 - 2; z += 4.2) for (let x = inner.x0 + 4; x < inner.x1 - 4; x += 7) if (b.rng.chance(.78)) b.put("container", x, z, 0, {
		force: true,
		tint: b.tint(PALETTE.container)
	});
	for (let i = 0; i < 5; i++) b.wanderer("forklift", inner, 2.2);
	for (let i = 0; i < 6; i++) b.wanderer("worker", inner, 1.2, { flee: true });
	b.scatter("cone", a, 8);
}
function warehouses(b, a) {
	b.rectArea(a, "#c4beb1");
	subdivide(a, 1, 2).forEach((hf, i) => {
		const c = center(hf);
		b.put("warehouse", c.x, c.z, faceDir(0, i === 0 ? -1 : 1), {
			force: true,
			tint: b.tint([
				11121599,
				9417689,
				13213818,
				10471840
			])
		});
	});
	b.scatter("crate", a, 18);
	b.scatter("barrel", a, 14, { tint: () => b.tint(PALETTE.container) });
	b.scatter("forklift", a, 2);
	for (let i = 0; i < 6; i++) b.wanderer("worker", shrink(a, 2), 1.2, { flee: true });
}
function fishMarket(b, a) {
	b.rectArea(a, "#ddd6c6");
	const c = center(a);
	for (let x = a.x0 + 5; x < a.x1 - 4; x += 5.5) for (const z of [
		c.z - 9,
		c.z - 3,
		c.z + 3,
		c.z + 9
	]) b.put("fishstall", x, z, faceDir(0, z < c.z ? 1 : -1), { force: true });
	b.scatter("crate", a, 10);
	b.scatter("barrel", a, 6, { tint: () => b.tint(PALETTE.container) });
	b.scatter("trash", a, 4);
	for (let i = 0; i < 18; i++) b.wanderer("person", shrink(a, 1), 1.1, {
		flee: true,
		tint: b.tint(PALETTE.shirt)
	});
	for (let i = 0; i < 12; i++) b.wanderer("seagull", shrink(a, 1), 1.8, { flee: true });
}
function townBlock(b, a) {
	b.rectArea(a, "#cfc9bc");
	const lots = subdivide(a, 2, 2);
	b.put("apartment", center(lots[0]).x, center(lots[0]).z, 0, {
		force: true,
		tint: b.tint(PALETTE.building)
	});
	b.put("shop", center(lots[1]).x, center(lots[1]).z, faceDir(0, -1), {
		force: true,
		tint: b.tint(PALETTE.house)
	});
	b.put("shop", center(lots[2]).x, center(lots[2]).z, faceDir(0, 1), {
		force: true,
		tint: b.tint(PALETTE.house)
	});
	const lot = shrink(lots[3], 1);
	b.rectArea(lot, "#6b7079");
	for (let x = lot.x0 + 2; x < lot.x1 - 1; x += 3) if (b.rng.chance(.6)) b.put("car", x, (lot.z0 + lot.z1) / 2, Math.PI / 2, {
		force: true,
		tint: b.tint(PALETTE.car)
	});
	b.scatter("palm", a, 4);
	b.scatter("bench", a, 3);
	for (let i = 0; i < 6; i++) b.wanderer("person", shrink(a, 1), 1.2, {
		flee: true,
		tint: b.tint(PALETTE.shirt)
	});
}
function generateHarbor(seed) {
	const size = 280;
	const b = new MapBuilder("harbor", size, seed);
	const rng = b.rng;
	const H = size / 2;
	b.rect(0, 450, 1800, 800, "#4aa0d8");
	b.rect(0, 52, 1800, 4, "#7cc4ea");
	const grid = buildRoadGrid(b, [
		-105,
		-35,
		35,
		105
	], [
		-105,
		-35,
		26
	], {
		roadW: 10,
		walkW: 2.4,
		asphalt: "#575c64",
		walk: "#cfc9bb",
		line: "#f4f0e0"
	});
	const hw = grid.style.roadW / 2;
	startSnacks(b, hw, -35, -35);
	const kinds = [
		"yard",
		"warehouse",
		"yard",
		"market",
		"town",
		"warehouse"
	];
	grid.blocks.forEach((blk, i) => {
		const k = kinds[i % kinds.length];
		if (k === "yard") containerYard(b, blk);
		else if (k === "warehouse") warehouses(b, blk);
		else if (k === "market") fishMarket(b, blk);
		else townBlock(b, blk);
	});
	const quay = {
		x0: -140,
		x1: H,
		z0: 26 + hw + grid.style.walkW,
		z1: WATER_Z
	};
	b.rectArea(quay, "#d2ccbd");
	b.rect(0, 49.4, size, 1.2, "#f5c542");
	for (let x = -110; x <= 110; x += 44) b.put("crane", x, 44, 0, {
		force: true,
		pad: .4
	});
	b.scatter("container", quay, 10, { tint: () => b.tint(PALETTE.container) });
	b.scatter("crate", quay, 14);
	b.scatter("barrel", quay, 12, { tint: () => b.tint(PALETTE.container) });
	for (let i = 0; i < 14; i++) b.wanderer("seagull", shrink(quay, 1), 1.8, { flee: true });
	for (let i = 0; i < 10; i++) b.wanderer("worker", shrink(quay, 1), 1.2, { flee: true });
	for (const px of [
		-110,
		-75,
		-40
	]) {
		b.rect(px, 68, 5, 36, "#a8743f");
		b.reserveArea({
			x0: px - 2.5,
			x1: px + 2.5,
			z0: WATER_Z,
			z1: 86
		});
		for (let z = 56; z < 84; z += 8) {
			const t = rng.weighted([["boat", 4], ["fishingboat", 2]]);
			b.put(t, px + rng.sign() * 6, z, rng.chance(.5) ? 0 : Math.PI, {
				force: true,
				tint: b.tint(PALETTE.container)
			});
		}
		b.put("barrel", px, 84, 0, { force: true });
	}
	b.put("cargoship", 50, 64, 0, {
		force: true,
		pad: .5
	});
	b.put("yacht", -10, 90, .3, { force: true });
	b.put("yacht", 110, 95, 2.8, { force: true });
	b.circle(95, 108, 13, "#ead9a6");
	b.circle(95, 108, 9, "#9fcf6a");
	b.put("lighthouse", 95, 108, 0, { force: true });
	b.scatter("rock", {
		x0: 84,
		x1: 106,
		z0: 97,
		z1: 119
	}, 10, { scale: [.8, 2.2] });
	b.scatter("palm", {
		x0: 88,
		x1: 102,
		z0: 101,
		z1: 115
	}, 3);
	for (let i = 0; i < 6; i++) b.wanderer("seagull", {
		x0: 86,
		x1: 104,
		z0: 99,
		z1: 117
	}, 1.8, { flee: true });
	const sea = {
		x0: -136,
		x1: 136,
		z0: 58,
		z1: 136
	};
	b.scatter("buoy", sea, 16);
	for (let i = 0; i < 6; i++) b.wanderer("boat", sea, 3, { tint: b.tint(PALETTE.container) });
	for (let i = 0; i < 3; i++) b.wanderer("fishingboat", sea, 2, { tint: b.tint(PALETTE.container) });
	decorateWalks(b, grid, 6, (r) => r.weighted([
		["lamp", 10],
		["palm", 4],
		["trash", 5],
		["bench", 3],
		["hydrant", 4],
		["crate", 4],
		["barrel", 4],
		["cone", 3],
		["sign", 2],
		[null, 22]
	]));
	parkCars(b, grid, .35, [
		["car", 4],
		["van", 2],
		["truck", 2]
	]);
	const lane = 1.8;
	b.traffic = {
		graph: grid.graph,
		lane,
		speed: 7,
		types: [
			"truck",
			"car",
			"car",
			"van"
		]
	};
	for (let i = 0; i < 10; i++) b.graphMover("truck", grid.graph, lane, 6.5, { tint: b.tint(PALETTE.car) });
	for (let i = 0; i < 10; i++) b.graphMover("car", grid.graph, lane, 8, { tint: b.tint(PALETTE.car) });
	for (let i = 0; i < 4; i++) b.graphMover("fueltruck", grid.graph, lane, 6);
	for (let i = 0; i < 30; i++) b.graphMover(rng.chance(.5) ? "worker" : "person", grid.graph, rng.sign() * (hw + 1.2), 1.3, {
		flee: true,
		tint: b.tint(PALETTE.shirt)
	});
	const [north, , west, east] = ringStrips(b, 105 + hw + grid.style.walkW + 1);
	for (const s of [
		north,
		{
			...west,
			z1: 26
		},
		{
			...east,
			z1: 26
		}
	]) {
		const area = areaOf(s);
		b.scatter("container", s, Math.floor(area / 180), { tint: () => b.tint(PALETTE.container) });
		b.scatter(() => rng.weighted([
			["palm", 3],
			["bush", 3],
			["crate", 2],
			["barrel", 2],
			["rock", 1]
		]), s, Math.floor(area / 35), { scale: [.8, 1.2] });
	}
	return b.build("#c7c1b4", "#b5ae9f", {
		sky: "#9fd3f5",
		fog: "#cfe9f7",
		sun: "#fff1dc",
		hemiSky: "#d9efff",
		hemiGround: "#6f7a80",
		sunIntensity: 2.2
	}, {
		x: -35,
		z: -35
	});
}
//#endregion
//#region src/games/spout/town/core/size.ts
/**
* Hole size formulas. They live apart from core/economy.ts so map generation can use them while
* the economy reads generated maps (see mapMaxLevel) without an import cycle.
*/
function radiusForLevel(level) {
	return SIZE$1.baseRadius * Math.pow(SIZE$1.radiusGrowth, level);
}
/** Biggest level whose radius is at most `r`. */
function levelForRadius(r) {
	return Math.max(0, Math.floor(Math.log(r / SIZE$1.baseRadius) / Math.log(SIZE$1.radiusGrowth) + 1e-9));
}
function xpForLevel(level) {
	const r = radiusForLevel(level);
	const ramp = Math.min(1, (level + SIZE$1.rampStart) / SIZE$1.rampLevels);
	return SIZE$1.xpCoef * Math.pow(r, SIZE$1.xpExp) * ramp;
}
/** XP multiplier for eating a prop of footprint `f` at radius `r`: props near the size limit count more. */
function frontierXpMult(f, r) {
	return 1 + SIZE$1.frontierBonus * Math.pow(Math.min(1, f / (SIZE$1.fit * r)), SIZE$1.frontierExp);
}
function holeSpeed(radius, speedMult) {
	return (SIZE$1.speedBase + SIZE$1.speedPerRadius * radius) * speedMult;
}
/** Smallest level whose radius can swallow an object with this footprint. */
function levelToEat(footprint) {
	return Math.max(0, Math.ceil(Math.log(footprint / (SIZE$1.fit * SIZE$1.baseRadius)) / Math.log(SIZE$1.radiusGrowth) - 1e-9));
}
//#endregion
//#region src/games/spout/town/core/mapgen/ladder.ts
/** Size level a spawn becomes edible at. */
function spawnLevel(s) {
	return levelToEat(footprintOf(OBJECT_TYPES[typeId(s.type)], s.scale));
}
/**
* Makes sure growth always has a next snack on this map:
*
* 1. Every level below the biggest prop that has nothing new to eat gets a few props shrunk into
*    it from the nearest level above that has several. Donors are spread evenly along X, so the
*    result is deterministic.
* 2. Gaps that are left (right below lone landmarks) and are longer than `maxGap` levels are
*    closed by shrinking everything above them by the excess, which keeps the landmarks'
*    order and relative size.
*/
function fillLadder(map, maxStep = 6, maxGap = 1) {
	const lv = map.spawns.map(spawnLevel);
	let top = Math.max(...lv);
	const count = /* @__PURE__ */ new Map();
	for (const l of lv) count.set(l, (count.get(l) ?? 0) + 1);
	for (let g = 1; g < top; g++) {
		if (count.get(g)) continue;
		for (let d = g + 1; d <= Math.min(top, g + maxStep); d++) {
			const n = count.get(d) ?? 0;
			if (n < 2) continue;
			const take = Math.max(1, Math.min(3, Math.floor(n / 4)));
			const donors = lv.map((l, i) => l === d ? i : -1).filter((i) => i >= 0).sort((a, b) => map.spawns[a].x - map.spawns[b].x);
			for (let k = 0; k < take; k++) {
				const i = donors[Math.floor((k + .5) * donors.length / take)];
				const s = map.spawns[i];
				const f = footprintOf(OBJECT_TYPES[typeId(s.type)], s.scale);
				s.scale *= SIZE$1.fit * radiusForLevel(g) * .95 / f;
				lv[i] = g;
			}
			count.set(d, n - take);
			count.set(g, take);
			break;
		}
	}
	let run = 0;
	for (let g = 1; g <= top; g++) {
		if (!count.get(g)) {
			run++;
			continue;
		}
		if (run > maxGap) {
			const shift = run - maxGap;
			const k = Math.pow(SIZE$1.radiusGrowth, -shift);
			const moved = /* @__PURE__ */ new Map();
			lv.forEach((l, i) => {
				if (l < g) return;
				map.spawns[i].scale *= k;
				lv[i] = spawnLevel(map.spawns[i]);
				moved.set(lv[i], (moved.get(lv[i]) ?? 0) + 1);
			});
			for (const l of [...count.keys()]) if (l >= g - shift) count.delete(l);
			for (const [l, n] of moved) count.set(l, n);
			top = Math.max(...lv);
			g -= shift;
		}
		run = 0;
	}
}
//#endregion
//#region src/games/spout/town/core/mapgen/moon.ts
var HQ = {
	x: 0,
	z: -40
};
/** Beside the south spoke, so the start's snacks are not on the rover track. */
var START = {
	x: 14,
	z: 32
};
/** Inner ring road round the HQ (8 corners at this radius) and the paved base around it. */
var INNER = 22;
var PLAZA = 50;
var DOME_R = 40;
var TRACK_W = 7;
var TRACK = "#b9b6ae";
var PAVED = "#c9cbd2";
function generateMoon(seed) {
	const size = 300;
	const b = new MapBuilder("moon", size, seed);
	const rng = b.rng;
	const H = size / 2 - 2;
	const outer = [
		{
			x: 0,
			z: -132
		},
		{
			x: 84,
			z: -132
		},
		{
			x: 100,
			z: -116
		},
		{
			x: 100,
			z: -40
		},
		{
			x: 100,
			z: 80
		},
		{
			x: 84,
			z: 96
		},
		{
			x: 0,
			z: 96
		},
		{
			x: -84,
			z: 96
		},
		{
			x: -100,
			z: 80
		},
		{
			x: -100,
			z: -40
		},
		{
			x: -100,
			z: -116
		},
		{
			x: -84,
			z: -132
		}
	];
	const inner = ringPoints(8, HQ.x, HQ.z, INNER).map((p) => ({
		x: p.x,
		z: p.z
	}));
	const nodes = [...outer, ...inner];
	const edges = [];
	for (let i = 0; i < 12; i++) edges.push([i, (i + 1) % 12]);
	for (let i = 0; i < 8; i++) edges.push([12 + i, 12 + (i + 1) % 8]);
	edges.push([12, 3], [14, 6], [16, 9], [18, 0]);
	const segs = edges.map(([p, q]) => ({
		a: nodes[p],
		b: nodes[q]
	}));
	const distToTrack = (x, z) => {
		let d = Infinity;
		for (const { a, b: c } of segs) {
			const dx = c.x - a.x;
			const dz = c.z - a.z;
			const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)));
			d = Math.min(d, Math.hypot(x - a.x - dx * t, z - a.z - dz * t));
		}
		return d;
	};
	const solar = {
		x0: 54,
		x1: 86,
		z0: -123,
		z1: -60
	};
	const dishes = {
		x0: -92,
		x1: -48,
		z0: -104,
		z1: -84
	};
	const pads = [
		{
			x: 126,
			z: 40
		},
		{
			x: -126,
			z: -80
		},
		{
			x: -40,
			z: 124
		}
	];
	const landers = [
		{
			x: 124,
			z: -112
		},
		{
			x: -70,
			z: -64
		},
		{
			x: 44,
			z: 122
		}
	];
	const biodomes = [{
		x: -56,
		z: 52,
		scale: .8
	}, {
		x: 58,
		z: 36,
		scale: .7
	}];
	const keepOut = [
		{
			x: HQ.x,
			z: HQ.z,
			r: 54
		},
		{
			x: START.x,
			z: START.z,
			r: 14
		},
		...pads.map((p) => ({
			...p,
			r: 14
		})),
		...landers.map((p) => ({
			...p,
			r: 8
		})),
		...biodomes.map((p) => ({
			...p,
			r: 16
		}))
	];
	const inArea = (a, x, z, r) => x > a.x0 - r && x < a.x1 + r && z > a.z0 - r && z < a.z1 + r;
	const craters = [];
	for (let i = 0; i < 600 && craters.length < 46; i++) {
		const r = craters.length < 8 && i < 200 ? rng.range(12, 22) : rng.range(3, 10);
		const x = rng.range(-148 + r, H - r);
		const z = rng.range(-148 + r, H - r);
		const R = r * 1.12;
		if (distToTrack(x, z) < R + TRACK_W / 2 + 2) continue;
		if (keepOut.some((k) => Math.hypot(x - k.x, z - k.z) < R + k.r)) continue;
		if (inArea(solar, x, z, R + 2) || inArea(dishes, x, z, R + 2)) continue;
		if (craters.some((c) => Math.hypot(x - c.x, z - c.z) < R + c.r)) continue;
		b.circle(x, z, R, "#c4c5cb");
		b.circle(x, z, r, "#8f9097");
		b.circle(x + r * .15, z + r * .15, r * .7, "#9c9da4");
		craters.push({
			x,
			z,
			r: R
		});
	}
	b.circle(HQ.x, HQ.z, PLAZA, PAVED);
	b.ring(HQ.x, HQ.z, 49, PLAZA, "#b0b1b8");
	b.circle(HQ.x, HQ.z, INNER - TRACK_W / 2 - 1, "#d6d8de");
	for (const { a, b: c } of segs) {
		const L = Math.hypot(c.x - a.x, c.z - a.z);
		b.rect((a.x + c.x) / 2, (a.z + c.z) / 2, L, TRACK_W, TRACK, Math.atan2(c.z - a.z, c.x - a.x));
		for (let t = 0; t <= L; t += 3) b.reserve(a.x + (c.x - a.x) * t / L, a.z + (c.z - a.z) * t / L, 4.5);
	}
	for (const n of nodes) b.circle(n.x, n.z, TRACK_W / 2, TRACK);
	const tracks = b.addGraph(nodes, edges);
	b.put("moonbase", HQ.x, HQ.z, 0, {
		force: true,
		scale: .62
	});
	[
		30,
		150,
		210,
		240,
		300,
		330
	].forEach((deg, k) => {
		const a = deg * Math.PI / 180;
		const x = HQ.x + Math.cos(a) * DOME_R;
		const z = HQ.z + Math.sin(a) * DOME_R;
		b.put("dome", x, z, faceDir(-Math.cos(a), -Math.sin(a)), {
			force: true,
			scale: k === 0 ? .9 : 1
		});
	});
	for (const d of biodomes) {
		b.circle(d.x, d.z, 11 * d.scale + 4, PAVED);
		b.put("bigdome", d.x, d.z, d.x > 0 ? 1 : 0, {
			force: true,
			scale: d.scale
		});
	}
	b.rectArea(solar, "#b0b1b8");
	for (let x = solar.x0 + 4; x < solar.x1 - 2; x += 6) for (let z = solar.z0 + 4; z < solar.z1 - 2; z += 5) b.put("solarpanel", x, z, 0, { force: true });
	for (const { x, z } of pads) {
		b.circle(x, z, 10, "#6e6f76");
		b.ring(x, z, 9, 10, "#f5c542");
		b.put("rocket", x, z, 0, { force: true });
	}
	landers.forEach(({ x, z }, i) => {
		b.circle(x, z, 6, "#b0b1b8");
		b.put("lander", x, z, [
			.4,
			1.4,
			.2
		][i], { force: true });
	});
	b.rectArea(dishes, "#b0b1b8");
	for (let i = 0; i < 5; i++) b.put("dish", dishes.x0 + 6 + i * 8, dishes.z0 + 6 + i % 2 * 8, faceDir(1, -1), { force: true });
	for (const p of ringPoints(12, START.x, START.z, 3.6)) b.put(p.k % 3 === 0 ? "flag" : "moonrock", p.x, p.z, p.ang, {
		force: true,
		tint: 15223370,
		scale: p.k % 3 === 0 ? 1 : rng.range(.4, .7)
	});
	for (let i = 0; i < 6; i++) b.wanderer("astronaut", {
		x0: START.x - 10,
		x1: START.x + 10,
		z0: START.z - 10,
		z1: START.z + 10
	}, .9, {
		flee: true,
		tint: 15223370
	});
	const all = {
		x0: -148,
		x1: H,
		z0: -148,
		z1: H
	};
	b.scatter("moonrock", all, 1100, { scale: [.35, 2.4] });
	b.scatter("boulder", all, 67, { scale: [.6, 1.8] });
	b.scatter("crystal", all, 26, {
		scale: [.7, 1.6],
		tint: () => rng.pick([
			11558143,
			4579560,
			16736180
		])
	});
	b.scatter("alienplant", all, 90, { scale: [.7, 1.3] });
	b.scatter("cheese", all, 10, { scale: [.8, 1.4] });
	b.scatter("flag", all, 40, { tint: () => rng.pick([
		15223370,
		3900150,
		3719538,
		16106818
	]) });
	b.scatter("solarpanel", all, 12);
	b.scatter("dish", all, 6);
	for (let i = 0, made = 0; i < 40 && made < 5; i++) {
		const cx = rng.range(-128, 128);
		const cz = rng.range(-128, 128);
		if (distToTrack(cx, cz) < 16 || keepOut.some((k) => Math.hypot(cx - k.x, cz - k.z) < k.r + 12)) continue;
		b.scatter("crystal", {
			x0: cx - 10,
			x1: cx + 10,
			z0: cz - 10,
			z1: cz + 10
		}, 8, {
			scale: [.5, 1.4],
			tint: () => rng.pick([
				11558143,
				4579560,
				16736180
			])
		});
		b.scatter("alienplant", {
			x0: cx - 12,
			x1: cx + 12,
			z0: cz - 12,
			z1: cz + 12
		}, 6);
		made++;
	}
	for (let i = 0; i < 60; i++) b.wanderer("astronaut", shrink(all, 10), 1, {
		flee: true,
		tint: rng.pick([
			15223370,
			3900150,
			3719538,
			16106818
		])
	});
	for (let i = 0; i < 10; i++) b.graphMover("rover", tracks, 2.2, 4);
	b.traffic = {
		graph: tracks,
		lane: 2.2,
		speed: 5,
		types: ["rover"]
	};
	for (let i = 0; i < 3; i++) b.wanderer("ufo", shrink(all, 30), 2.5);
	return b.build("#a5a6ac", "#7f8087", {
		sky: "#0b0d1f",
		fog: "#1a1d35",
		sun: "#ffffff",
		hemiSky: "#b8c4ff",
		hemiGround: "#3a3a44",
		sunIntensity: 2.6
	}, START);
}
//#endregion
//#region src/games/spout/town/core/mapgen/spaceport.ts
/** Beach from here east, then the ocean to the map edge. */
var COAST_X = 112;
var PADS = [{
	x: 82,
	z: -72
}, {
	x: 82,
	z: 66
}];
var HALL = {
	x: -55,
	z: -5
};
/** Astrovan stripe colour (its stripe is tinted; untinted it would be white on silver). */
var VAN_STRIPE = 3900150;
function generateSpaceport(seed) {
	const size = 300;
	const b = new MapBuilder("spaceport", size, seed);
	const rng = b.rng;
	const land = {
		x0: -149,
		x1: 108,
		z0: -149,
		z1: size / 2 - 1
	};
	b.rect(131, 0, size / 2 - COAST_X, size, "#e8d7a2");
	b.rect(136, 0, size / 2 - COAST_X - 10, size, "#3d8ed6");
	for (let z = -140; z <= 140; z += 14) b.rect(124 + rng.range(0, 6), z, rng.range(6, 12), .6, "#9fd0f0");
	b.reserveArea({
		x0: 110,
		x1: size / 2,
		z0: -150,
		z1: size / 2
	});
	const sea = {
		x0: 128,
		x1: 143,
		z0: -139,
		z1: 139
	};
	for (let i = 0; i < 3; i++) b.wanderer("fishingboat", sea, 2.2, { tint: b.tint([
		16777215,
		3900150,
		15223370
	]) });
	for (let i = 0; i < 5; i++) b.wanderer("boat", sea, 2, { tint: b.tint(PALETTE.container) });
	const way = [
		{
			x: HALL.x + 30,
			z: HALL.z
		},
		{
			x: 25,
			z: HALL.z
		},
		{
			x: PADS[0].x - 22,
			z: PADS[0].z + 22
		},
		{
			x: PADS[1].x - 22,
			z: PADS[1].z - 22
		}
	];
	const wayEdges = [
		[0, 1],
		[1, 2],
		[1, 3]
	];
	const crawlerway = b.addGraph(way, wayEdges);
	for (const [p, q] of wayEdges) {
		const A = way[p];
		const B = way[q];
		const L = Math.hypot(B.x - A.x, B.z - A.z);
		const rot = Math.atan2(B.z - A.z, B.x - A.x);
		b.rect((A.x + B.x) / 2, (A.z + B.z) / 2, L + 18, 18, "#d6ccb4", rot);
		b.rect((A.x + B.x) / 2, (A.z + B.z) / 2, L + 10, 4, "#9cc46a", rot);
		for (let t = 0; t <= L; t += 4) b.reserve(A.x + (B.x - A.x) * t / L, A.z + (B.z - A.z) * t / L, 9);
	}
	for (const n of way) b.circle(n.x, n.z, 9, "#d6ccb4");
	b.graphMover("crawler", crawlerway, 0, 1.6);
	PADS.forEach((p, i) => {
		b.circle(p.x, p.z, 27, "#c9c8c2");
		b.ring(p.x, p.z, 25, 26, "#f5c542");
		b.rect(p.x, p.z, 44, 7, "#55585e");
		const s = i === 0 ? 1 : .9;
		b.put("moonrocket", p.x, p.z, 0, {
			force: true,
			scale: s
		});
		b.put("launchtower", p.x - 5 - 4.6 * s, p.z, 0, { force: true });
		for (const q of ringPoints(6, p.x, p.z, 31)) b.put("lamp", q.x, q.z, 0, {
			force: true,
			scale: 2.4
		});
		const side = i === 0 ? -1 : 1;
		b.put("cryotank", p.x - 30, p.z + side * 34, 0, { force: true });
		b.put("cryotank", p.x + 6, p.z + side * 40, 0, {
			force: true,
			scale: .85
		});
		b.put("cryotank", p.x - 12, p.z + side * 46, 0, {
			force: true,
			scale: .7
		});
		b.scatter("barrel", {
			x0: p.x - 40,
			x1: p.x + 20,
			z0: p.z + side * 30 - 12,
			z1: p.z + side * 30 + 12
		}, 18, { tint: () => b.tint(PALETTE.container) });
		b.scatter("crate", {
			x0: p.x - 40,
			x1: p.x + 20,
			z0: p.z + side * 30 - 12,
			z1: p.z + side * 30 + 12
		}, 10);
	});
	b.rect(HALL.x, HALL.z, 74, 64, "#c4c2ba");
	b.put("rockethall", HALL.x, HALL.z, 0, { force: true });
	b.put("rocketstage", HALL.x + 4, HALL.z + 36, 0, { force: true });
	b.put("rocketstage", HALL.x - 6, HALL.z - 36, Math.PI, {
		force: true,
		scale: .85
	});
	b.put("crawler", HALL.x - 2, HALL.z + 62, faceDir(1, 0), { force: true });
	for (let k = 0; k < 8; k++) b.put("rocketengine", HALL.x - 30 + k * 5, HALL.z - 50, 0, {
		force: true,
		scale: 1 + k % 4 * .2
	});
	const yard = shrink({
		x0: HALL.x - 37,
		x1: HALL.x + 37,
		z0: HALL.z - 32,
		z1: HALL.z + 32
	}, 2);
	b.scatter("forklift", yard, 10, { scale: [1, 1.4] });
	b.scatter("container", yard, 12, { tint: () => b.tint(PALETTE.container) });
	b.scatter("crate", yard, 30);
	b.scatter("cone", yard, 40);
	for (let i = 0; i < 16; i++) b.wanderer("engineer", yard, 1.2, {
		flee: true,
		tint: b.tint([
			16777215,
			3900150,
			15764004
		])
	});
	for (let i = 0; i < 4; i++) b.wanderer("buggy", yard, 3.5, { tint: b.tint([
		16777215,
		16106818,
		3900150
	]) });
	b.circle(-100, -108, 34, "#b9c98e");
	b.put("telescope", -112, -118, faceDir(1, 1), { force: true });
	b.put("telescope", -78, -124, faceDir(0, 1), {
		force: true,
		scale: .9
	});
	b.put("telescope", -118, -84, faceDir(1, 0), {
		force: true,
		scale: .85
	});
	for (let i = 0; i < 6; i++) b.put("radar", -96 + i % 3 * 9, -100 + Math.floor(i / 3) * 9, rng.range(0, Math.PI * 2), {
		force: true,
		scale: .8
	});
	b.scatter("satellite", {
		x0: -135,
		x1: -65,
		z0: -140,
		z1: -75
	}, 14);
	b.scatter("balloon", {
		x0: -135,
		x1: -65,
		z0: -140,
		z1: -75
	}, 6, { tint: () => b.tint([16777215, 15764004]) });
	const STRIP_Z = -134;
	b.rect(10, STRIP_Z, 150, 16, "#5c6068");
	for (let x = -60; x <= 80; x += 10) b.rect(x, STRIP_Z, 5, .6, "#f4f4f4");
	b.reserveArea({
		x0: -66,
		x1: 86,
		z0: -143,
		z1: -125
	});
	b.put("shuttle", 15, -104, 0, { force: true });
	b.put("stairtruck", 22, -94, faceDir(0, -1), { force: true });
	b.put("astrovan", -2, -88, 0, {
		force: true,
		tint: VAN_STRIPE
	});
	b.put("astrovan", 8, -86, 0, {
		force: true,
		scale: 1.2,
		tint: VAN_STRIPE
	});
	const START = {
		x: 0,
		z: 42
	};
	b.circle(START.x, START.z, 24, "#e2ddd1");
	b.ring(START.x, START.z, 24, 25, "#c9c3b5");
	for (const p of ringPoints(8, START.x, START.z, 17)) {
		const k = p.k % 4;
		if (k === 0) b.put("capsule", p.x, p.z, p.ang, { force: true });
		else if (k === 1) b.put("rocketengine", p.x, p.z, p.ang, {
			force: true,
			scale: 1.3
		});
		else if (k === 2) b.put("satellite", p.x, p.z, p.ang, {
			force: true,
			scale: 1.6
		});
		else b.put("balloon", p.x, p.z, 0, {
			force: true,
			tint: b.tint([16777215, 15764004])
		});
	}
	b.put("rocketstage", START.x, START.z - 32, 0, {
		force: true,
		scale: .6
	});
	for (const p of ringPoints(12, START.x, START.z, 3.6)) b.put(p.k % 3 ? "hardhat" : "satellite", p.x, p.z, p.ang, {
		force: true,
		tint: b.tint([
			16106818,
			16777215,
			15764004
		]),
		scale: p.k % 3 ? 1 : .7
	});
	const garden = shrink({
		x0: START.x - 22,
		x1: START.x + 22,
		z0: START.z - 22,
		z1: START.z + 22
	}, 2);
	b.scatter("bench", garden, 6);
	b.scatter("trash", garden, 4);
	b.scatter("hardhat", garden, 30, { tint: () => b.tint([
		16106818,
		16777215,
		15764004,
		3900150
	]) });
	for (let i = 0; i < 24; i++) b.wanderer("person", garden, 1.1, {
		flee: true,
		tint: b.tint(PALETTE.shirt)
	});
	for (const [px, pz, r] of [
		[
			30,
			114,
			13
		],
		[
			12,
			-58,
			10
		],
		[
			-128,
			30,
			11
		]
	]) {
		b.circle(px, pz, r + 5, "#86a85a");
		b.circle(px, pz, r, "#5aa3c9");
		b.blockCircle(px, pz, r);
		const shore = {
			x0: px - r - 12,
			x1: px + r + 12,
			z0: pz - r - 12,
			z1: pz + r + 12
		};
		for (let i = 0; i < 5; i++) b.wanderer("gator", shore, 1.2, { flee: true });
		b.scatter("bush", shore, 10, { scale: [.6, 1.2] });
	}
	b.herd = [["gator", 1]];
	const grid = buildRoadGrid(b, [
		-140,
		-95,
		-50,
		-5
	], [98, 140], {
		roadW: 10,
		walkW: 2.4,
		asphalt: "#5a5f68",
		walk: "#d3cec2",
		line: "#f4f0e0",
		crosswalk: "#f2f2f2"
	});
	const hw = grid.style.roadW / 2;
	grid.blocks.forEach((blk, i) => {
		const c = center(blk);
		if (i === 1) {
			b.rectArea(blk, "#d2ccbf");
			b.put("shop", c.x, c.z, faceDir(0, -1), {
				force: true,
				tint: b.tint(PALETTE.building),
				scale: 1.2
			});
			b.scatter("palm", blk, 4);
		} else {
			const lot = shrink(blk, 1);
			b.rectArea(lot, "#6b7079");
			for (let z = lot.z0 + 4; z < lot.z1 - 2; z += 9) parkingRow(b, lot.x0 + 2, lot.x1 - 1, z, 5, .6);
		}
	});
	decorateWalks(b, grid, 6, (r) => r.weighted([
		["lamp", 10],
		["palm", 6],
		["trash", 4],
		["bench", 3],
		["busstop", 2],
		["hydrant", 3],
		[null, 20]
	]));
	parkCars(b, grid, .3, [["car", 4], ["van", 1]]);
	const lane = 1.8;
	b.traffic = {
		graph: grid.graph,
		lane,
		speed: 9,
		types: [
			"astrovan",
			"car",
			"car",
			"bus"
		]
	};
	for (let i = 0; i < 6; i++) b.graphMover("astrovan", grid.graph, lane, 8, { tint: VAN_STRIPE });
	for (let i = 0; i < 8; i++) b.graphMover("car", grid.graph, lane, 9, { tint: b.tint(PALETTE.car) });
	for (let i = 0; i < 3; i++) b.graphMover("bus", grid.graph, lane, 6.5);
	for (let i = 0; i < 16; i++) b.graphMover("person", grid.graph, rng.sign() * (hw + 1.2), 1.4, {
		flee: true,
		tint: b.tint(PALETTE.shirt)
	});
	b.put("missioncontrol", -100, 60, faceDir(1, 0), { force: true });
	b.scatter("cryotank", land, 5, { scale: [.6, .95] });
	b.scatter("rocketstage", land, 4, { scale: [.65, .95] });
	b.scatter("astrovan", land, 10, {
		scale: [1, 1.35],
		tint: () => VAN_STRIPE
	});
	b.scatter("capsule", land, 8, { scale: [.8, 1.4] });
	b.scatter("rocketengine", land, 16, { scale: [.8, 1.6] });
	b.scatter("buggy", land, 16, { tint: () => b.tint([
		16777215,
		16106818,
		3900150
	]) });
	b.scatter("balloon", land, 10, { tint: () => b.tint([16777215, 15764004]) });
	b.scatter("satellite", land, 16, { scale: [.7, 1.4] });
	b.scatter("hardhat", land, 90, { tint: () => b.tint([
		16106818,
		16777215,
		15764004,
		3900150
	]) });
	b.scatter("cone", land, 50);
	b.scatter("crate", land, 25);
	b.scatter("palm", land, 70, { scale: [.7, 1.2] });
	b.scatter(() => rng.weighted([["bush", 4], ["rock", 1]]), land, 240, { scale: [.6, 1.5] });
	for (let i = 0; i < 40; i++) b.wanderer("engineer", shrink(land, 10), 1.2, {
		flee: true,
		tint: b.tint([
			16777215,
			3900150,
			15764004
		])
	});
	for (let i = 0; i < 8; i++) b.wanderer("buggy", shrink(land, 10), 3.5, { tint: b.tint([
		16777215,
		16106818,
		3900150
	]) });
	return b.build("#a9c97a", "#8fb866", {
		sky: "#9fd3f5",
		fog: "#d6ecf7",
		sun: "#fff4e0",
		hemiSky: "#e2f2ff",
		hemiGround: "#7d8a5a",
		sunIntensity: 2.3
	}, START);
}
//#endregion
//#region src/games/spout/town/core/mapgen/suburb.ts
var DIRS = {
	N: [0, -1],
	S: [0, 1],
	W: [-1, 0],
	E: [1, 0]
};
var LAWNS = [
	"#8ed36b",
	"#93d870",
	"#89cf66",
	"#97da74"
];
function residential(b, a) {
	const rng = b.rng;
	subdivide(a, 2, 2).forEach((lot, k) => {
		b.rectArea(shrink(lot, .3), rng.pick(LAWNS));
		const ix = k % 2;
		const iz = Math.floor(k / 2);
		const [dx, dz] = DIRS[rng.pick([ix === 0 ? "W" : "E", iz === 0 ? "N" : "S"])];
		const c = center(lot);
		const big = rng.chance(.45);
		const type = big ? "house2" : "house";
		const depth = big ? 8 : 7;
		const setback = rng.range(3.2, 4.2);
		const horizFacing = dz !== 0;
		const lateral = rng.range(-1.4, 1.4);
		let hx;
		let hz;
		if (horizFacing) {
			hx = c.x + lateral;
			hz = dz < 0 ? lot.z0 + setback + depth / 2 : lot.z1 - setback - depth / 2;
		} else {
			hz = c.z + lateral;
			hx = dx < 0 ? lot.x0 + setback + depth / 2 : lot.x1 - setback - depth / 2;
		}
		const rot = faceDir(dx, dz);
		const side2 = rng.sign();
		const lat = (big ? 3.5 : 3.25) + 2;
		const dwLen = setback + depth * .6;
		if (horizFacing) {
			const x = hx + side2 * lat;
			const z0 = dz < 0 ? lot.z0 : lot.z1 - dwLen;
			b.rect(x, z0 + dwLen / 2, 3, dwLen, "#c9c4b8");
		} else {
			const z = hz + side2 * lat;
			const x0 = dx < 0 ? lot.x0 : lot.x1 - dwLen;
			b.rect(x0 + dwLen / 2, z, dwLen, 3, "#c9c4b8");
		}
		b.put(type, hx, hz, rot, {
			tint: b.tint(PALETTE.house),
			force: true
		});
		const edgeX = horizFacing ? hx + side2 * lat : dx < 0 ? lot.x0 + 1.2 : lot.x1 - 1.2;
		const edgeZ = horizFacing ? dz < 0 ? lot.z0 + 1.2 : lot.z1 - 1.2 : hz + side2 * lat;
		if (rng.chance(.6)) {
			const cx = horizFacing ? edgeX : edgeX - dx * 3.4;
			const cz = horizFacing ? edgeZ - dz * 3.4 : edgeZ;
			b.put(rng.chance(.8) ? "car" : "van", cx, cz, rot + (rng.chance(.5) ? Math.PI : 0), {
				tint: b.tint(PALETTE.car),
				force: true
			});
		}
		const mx = horizFacing ? edgeX - side2 * 2.1 : edgeX;
		const mz = horizFacing ? edgeZ : edgeZ - side2 * 2.1;
		b.put("mailbox", mx, mz, rot, { force: true });
		const yard = shrink(lot, 1.2);
		b.scatter("tree", yard, rng.int(1, 2), { scale: [.75, 1.15] });
		b.scatter("bush", yard, rng.int(2, 4), { scale: [.8, 1.3] });
		b.scatter("flower", yard, rng.int(1, 3), { tint: () => b.tint(PALETTE.flower) });
		if (rng.chance(.35)) b.scatter("gnome", yard, rng.int(1, 2));
		if (rng.chance(.35)) b.scatter("shed", yard, 1);
		if (rng.chance(.18)) b.scatter("swing", yard, 1);
		if (rng.chance(.2)) b.scatter("picnic", yard, 1);
		if (rng.chance(.15)) b.scatter("trash", yard, 1);
		if (rng.chance(.3)) b.wanderer("dog", yard, 1.6, {
			flee: true,
			tint: 13208399
		});
	});
}
function park(b, a) {
	const rng = b.rng;
	b.rectArea(a, "#7fd05e");
	const c = center(a);
	const w = a.x1 - a.x0;
	const d = a.z1 - a.z0;
	b.rect(c.x, c.z, w, 2.6, "#e8d9b0");
	b.rect(c.x, c.z, 2.6, d, "#e8d9b0");
	b.circle(c.x, c.z, 4.6, "#e8d9b0");
	b.reserveArea({
		x0: a.x0,
		x1: a.x1,
		z0: c.z - 1.3,
		z1: c.z + 1.3
	});
	b.reserveArea({
		x0: c.x - 1.3,
		x1: c.x + 1.3,
		z0: a.z0,
		z1: a.z1
	});
	b.put("fountain", c.x, c.z, 0, { force: true });
	const quads = subdivide(a, 2, 2).map((q) => shrink(q, 1.8));
	const order = rng.shuffle([
		0,
		1,
		2,
		3
	]);
	const pq = quads[order[0]];
	const pc = center(pq);
	b.circle(pc.x, pc.z, 6.2, "#f0e1b5");
	b.circle(pc.x, pc.z, 5.4, "#5cb8e6");
	b.circle(pc.x, pc.z, 3.2, "#4aa6d8");
	b.blockCircle(pc.x, pc.z, 6.2);
	b.scatter("bush", pq, 4);
	b.scatter("rock", pq, 3, { scale: [.7, 1.4] });
	const gq = quads[order[1]];
	b.rectArea(shrink(gq, .5), "#f2dfa7");
	b.scatter("swing", gq, 1);
	b.scatter("slide", gq, 2);
	b.scatter("bench", gq, 2);
	const lq = quads[order[2]];
	b.scatter("picnic", lq, 3);
	b.scatter("tree", lq, 3, { scale: [.9, 1.25] });
	b.scatter("statue", lq, 1);
	const wq = quads[order[3]];
	b.scatter(() => rng.chance(.5) ? "tree" : "pine", wq, 7, { scale: [.8, 1.3] });
	b.scatter("bush", wq, 5);
	for (const q of quads) {
		b.scatter("flower", q, 2, { tint: () => b.tint(PALETTE.flower) });
		b.scatter("trash", q, 1);
		b.scatter("lamp", q, 1);
	}
	for (let k = -2; k <= 2; k++) {
		if (k === 0) continue;
		const t = k * (w / 6);
		b.put("bench", c.x + t, c.z - 2.4, Math.PI / 2, { force: true });
		b.put("bench", c.x + 2.4, c.z + t, 0, { force: true });
	}
	for (let i = 0; i < 9; i++) b.wanderer("person", shrink(a, 1), 1.2, {
		flee: true,
		tint: b.tint(PALETTE.shirt)
	});
	for (let i = 0; i < 3; i++) b.wanderer("dog", shrink(a, 1), 1.8, {
		flee: true,
		tint: rng.pick([
			13208399,
			5981750,
			15921128
		])
	});
}
function shops(b, a) {
	const rng = b.rng;
	b.rectArea(a, "#d8d2c4");
	const halves = subdivide(a, 1, 2);
	const front = rng.chance(.5) ? halves[0] : halves[1];
	const back = front === halves[0] ? halves[1] : halves[0];
	const facingNorth = front === halves[0];
	const n = 3;
	const w = (front.x1 - front.x0) / n;
	for (let i = 0; i < n; i++) {
		const x = front.x0 + w * (i + .5);
		const z = facingNorth ? front.z0 + 4.5 : front.z1 - 4.5;
		if (i === 1 && rng.chance(.6)) b.put("gasstation", x, (front.z0 + front.z1) / 2, faceDir(0, facingNorth ? -1 : 1), { force: true });
		else b.put("shop", x, z, faceDir(0, facingNorth ? -1 : 1), {
			tint: b.tint(PALETTE.house),
			force: true
		});
	}
	const lot = shrink(back, 1);
	b.rectArea(lot, "#6b7079");
	const rows = 6;
	const sw = (lot.x1 - lot.x0) / rows;
	for (let i = 0; i <= rows; i++) b.rect(lot.x0 + i * sw, (lot.z0 + lot.z1) / 2, .18, (lot.z1 - lot.z0) * .7, "#f4f4f4");
	for (let i = 0; i < rows; i++) {
		if (!rng.chance(.7)) continue;
		b.put(rng.chance(.85) ? "car" : "van", lot.x0 + sw * (i + .5), (lot.z0 + lot.z1) / 2, Math.PI / 2 + (rng.chance(.5) ? Math.PI : 0), {
			tint: b.tint(PALETTE.car),
			force: true
		});
	}
	b.scatter("trash", a, 3);
	b.scatter("bike", a, 4, { tint: () => b.tint(PALETTE.car) });
	b.scatter("bench", a, 2);
	b.scatter("kiosk", a, 1);
	b.scatter("icecream", a, 1, { tint: () => 16777215 });
	b.scatter("cone", a, 4);
	for (let i = 0; i < 5; i++) b.wanderer("person", a, 1.2, {
		flee: true,
		tint: b.tint(PALETTE.shirt)
	});
}
function generateSuburb(seed) {
	const b = new MapBuilder("suburb", 230, seed);
	const rng = b.rng;
	const lines = [
		-92,
		-46,
		0,
		46,
		92
	];
	const grid = buildRoadGrid(b, lines, lines, {
		roadW: 10,
		walkW: 2.4,
		asphalt: "#5d626b",
		walk: "#dcd6c8",
		line: "#f6f1dc",
		crosswalk: "#f2f2f2"
	});
	const hw = grid.style.roadW / 2;
	startSnacks(b, hw);
	const special = {
		"1,1": "park",
		"3,2": "park",
		"2,1": "shops",
		"0,3": "shops",
		"2,3": "park"
	};
	for (const blk of grid.blocks) {
		const kind = special[`${blk.i},${blk.j}`];
		if (kind === "park") park(b, blk);
		else if (kind === "shops") shops(b, blk);
		else residential(b, blk);
	}
	decorateWalks(b, grid, 6.5, (r) => r.weighted([
		["lamp", 14],
		["tree", 12],
		["hydrant", 6],
		["trash", 7],
		["bench", 5],
		["mailbox", 3],
		["sign", 3],
		["flower", 6],
		["bike", 3],
		["busstop", 2],
		["cone", 4],
		["phonebooth", 1],
		[null, 30]
	]));
	parkCars(b, grid, .45, [
		["car", 8],
		["van", 2],
		["truck", .5]
	]);
	for (let k = 0; k < 6; k++) {
		const s = rng.pick(grid.segments);
		const horiz = s.z0 === s.z1;
		const t = rng.range(.3, .7);
		const bx = s.x0 + (s.x1 - s.x0) * t;
		const bz = s.z0 + (s.z1 - s.z0) * t;
		const side = rng.sign() * (hw - 1);
		for (let c = -3; c <= 3; c++) b.put(c % 3 === 0 ? "barrier" : "cone", horiz ? bx + c * 1.6 : bx + side, horiz ? bz + side : bz + c * 1.6, horiz ? 0 : Math.PI / 2, { force: true });
	}
	const lane = grid.style.roadW * .18;
	b.traffic = {
		graph: grid.graph,
		lane,
		speed: 8,
		types: [
			"car",
			"car",
			"car",
			"van"
		]
	};
	for (let i = 0; i < 22; i++) b.graphMover("car", grid.graph, lane, 8, { tint: b.tint(PALETTE.car) });
	for (let i = 0; i < 3; i++) b.graphMover("van", grid.graph, lane, 7, { tint: b.tint(PALETTE.car) });
	b.graphMover("icecream", grid.graph, lane, 5);
	b.graphMover("schoolbus", grid.graph, lane, 6);
	b.graphMover("bus", grid.graph, lane, 6);
	b.graphMover("truck", grid.graph, lane, 6, { tint: b.tint(PALETTE.car) });
	for (let i = 0; i < 55; i++) b.graphMover("person", grid.graph, rng.sign() * (hw + 1.2), 1.4, {
		flee: true,
		tint: b.tint(PALETTE.shirt)
	});
	const edge = lines[lines.length - 1] + hw + grid.style.walkW + 1;
	for (const s of ringStrips(b, edge)) {
		const area = areaOf(s);
		b.scatter(() => rng.weighted([
			["tree", 4],
			["pine", 5],
			["bush", 3],
			["rock", 2]
		]), s, Math.floor(area / 22), { scale: [.7, 1.4] });
		b.scatter("flower", s, Math.floor(area / 400), { tint: () => b.tint(PALETTE.flower) });
	}
	return b.build("#8ed36b", "#78bf58", {
		sky: "#a8dcff",
		fog: "#cfeaff",
		sun: "#fff2d9",
		hemiSky: "#cfe9ff",
		hemiGround: "#8a7a5a",
		sunIntensity: 2.2
	}, {
		x: 0,
		z: 0
	});
}
//#endregion
//#region src/games/spout/town/core/mapgen/index.ts
var GENERATORS = {
	suburb: generateSuburb,
	downtown: generateDowntown,
	farm: generateFarm,
	harbor: generateHarbor,
	airport: generateAirport,
	spaceport: generateSpaceport,
	moon: generateMoon
};
var cache$2 = /* @__PURE__ */ new Map();
/** Maps are deterministic per id; generation is cached because rounds replay the same layout. */
function generateMap(id) {
	let m = cache$2.get(id);
	if (!m) {
		const def = MAPS$1.find((d) => d.id === id);
		m = GENERATORS[id](def.seed);
		fillLadder(m);
		cache$2.set(id, m);
	}
	return m;
}
//#endregion
//#region src/games/spout/town/core/save.ts
function record(keys, v) {
	const r = {};
	for (const k of keys) r[k] = v;
	return r;
}
function defaultSave(now = Date.now()) {
	return {
		version: 4,
		cash: 0,
		runCash: 0,
		lifetimeCash: 0,
		dm: 0,
		dmTotal: 0,
		dmClaimed: 0,
		tier: 0,
		upgrades: record(UPGRADES.map((u) => u.id), 0),
		helpers: 0,
		helperLevel: 0,
		abilities: record(ABILITIES.map((a) => a.id), 0),
		maps: {
			...record(MAPS$1.map((m) => m.id), false),
			suburb: true
		},
		selectedMap: "suburb",
		mapBest: record(MAPS$1.map((m) => m.id), 0),
		map100: record(MAPS$1.map((m) => m.id), false),
		mapLevel: record(MAPS$1.map((m) => m.id), 0),
		recentRoundCash: [],
		dmUpgrades: record(DM_UPGRADES.map((u) => u.id), 0),
		skins: ["classic"],
		skin: "classic",
		tour: {
			active: false,
			selectedMap: "suburb",
			maps: {
				...record(MAPS$1.map((m) => m.id), false),
				suburb: true
			},
			bestLevel: record(MAPS$1.map((m) => m.id), 0),
			bestPct: record(MAPS$1.map((m) => m.id), 0),
			bestClear: record(MAPS$1.map((m) => m.id), 0)
		},
		gulpedia: {},
		achievements: [],
		flags: {},
		stats: {
			rounds: 0,
			totalEaten: 0,
			bestCombo: 0,
			biggestF: 0,
			biggestType: "",
			bestLevel: 0,
			bestRoundCash: 0,
			prestiges: 0,
			playSeconds: 0,
			abilitiesUsed: 0
		},
		settings: {
			volume: .7,
			muted: false,
			music: true,
			tunes: true,
			scientific: false,
			shadows: true,
			shake: true,
			floaters: true,
			quality: "auto",
			abilitySide: "left"
		},
		lastSeen: now,
		created: now
	};
}
function isObj(v) {
	return typeof v === "object" && v !== null && !Array.isArray(v);
}
/**
* Deep-merge loaded data onto defaults so new fields get sane values and bad types are dropped.
* Every number in a save is a finite count, amount or timestamp, so anything else (NaN, Infinity,
* negatives) falls back to the default. Only the default's own keys are copied, so inherited names
* like `constructor` or `toString` never sneak in.
*/
function mergeInto(def, src) {
	if (!isObj(def) || !isObj(src)) {
		if (isObj(def)) return def;
		if (typeof def === "number") return typeof src === "number" && Number.isFinite(src) && src >= 0 ? src : def;
		if (typeof def === typeof src && !Array.isArray(def)) return src;
		if (Array.isArray(def) && Array.isArray(src)) return src;
		return def;
	}
	const out = { ...def };
	for (const [k, v] of Object.entries(src)) if (Object.prototype.hasOwnProperty.call(out, k)) out[k] = mergeInto(out[k], v);
	return out;
}
var OBJECT_IDS = new Set(OBJECT_TYPES.map((o) => o.id));
var SKIN_IDS = new Set(SKINS.map((s) => s.id));
var QUALITIES = [
	"auto",
	"high",
	"low"
];
var ABILITY_SIDES = ["right", "left"];
/** Whole number in [0, max]. */
function level(v, max = Infinity) {
	return Math.min(max, Math.floor(v));
}
/** No DM upgrade has ever had more levels than this, so levels past it come from edited saves. */
var DM_LEVEL_EVER = 20;
/** The price curve levels above a lowered cap were bought on, where it differs from today's. */
var DM_OLD_CURVE = { hawking: {
	base: 5,
	growth: 2
} };
/** Clamps merged numbers to what the game can actually reach and drops unknown ids. */
function clampToGame(s) {
	for (const u of UPGRADES) s.upgrades[u.id] = level(s.upgrades[u.id], u.max);
	for (const a of ABILITIES) s.abilities[a.id] = level(s.abilities[a.id], a.maxLevel);
	for (const u of DM_UPGRADES) {
		const owned = Math.min(level(s.dmUpgrades[u.id]), DM_LEVEL_EVER);
		const c = DM_OLD_CURVE[u.id] ?? u;
		for (let l = u.max; l < owned; l++) s.dm += Math.ceil(c.base * Math.pow(c.growth, l));
		s.dmUpgrades[u.id] = level(s.dmUpgrades[u.id], u.max);
	}
	s.helpers = level(s.helpers, HELPERS.countCosts.length);
	s.helperLevel = level(s.helperLevel, HELPERS.levelMax);
	s.tier = level(s.tier);
	for (const m of MAPS$1) {
		s.mapBest[m.id] = Math.min(1, s.mapBest[m.id]);
		s.mapLevel[m.id] = level(s.mapLevel[m.id]);
	}
	s.recentRoundCash = s.recentRoundCash.filter((c) => typeof c === "number" && Number.isFinite(c) && c >= 0).slice(-OFFLINE.recentRounds);
	s.skins = [.../* @__PURE__ */ new Set(["classic", ...s.skins.filter((id) => SKIN_IDS.has(id))])];
	if (!s.skins.includes(s.skin)) s.skin = "classic";
	s.achievements = [...new Set(s.achievements.filter((id) => typeof id === "string"))];
	if (!OBJECT_IDS.has(s.stats.biggestType)) s.stats.biggestType = "";
	s.settings.volume = Math.min(1, s.settings.volume);
	if (!QUALITIES.includes(s.settings.quality)) s.settings.quality = "auto";
	if (!ABILITY_SIDES.includes(s.settings.abilitySide)) s.settings.abilitySide = "left";
	s.maps.suburb = true;
	for (let i = MAPS$1.length - 2; i >= 0; i--) if (s.maps[MAPS$1[i + 1].id]) s.maps[MAPS$1[i].id] = true;
	if (!MAPS$1.some((m) => m.id === s.selectedMap) || s.maps[s.selectedMap] !== true) s.selectedMap = "suburb";
	const t = s.tour;
	t.maps.suburb = true;
	for (let i = MAPS$1.length - 2; i >= 0; i--) if (t.maps[MAPS$1[i + 1].id]) t.maps[MAPS$1[i].id] = true;
	if (!MAPS$1.some((m) => m.id === t.selectedMap) || t.maps[t.selectedMap] !== true) t.selectedMap = "suburb";
	for (const m of MAPS$1) {
		t.bestLevel[m.id] = level(t.bestLevel[m.id]);
		t.bestPct[m.id] = Math.min(1, t.bestPct[m.id]);
	}
}
/** Version migrations: each step upgrades from version n to n+1. */
var MIGRATIONS = {
	0: () => {},
	1: (d) => {
		if (!isObj(d.mapBest)) return;
		const done = isObj(d.map100) ? d.map100 : {};
		for (const k of Object.keys(d.mapBest)) d.mapBest[k] = done[k] === true ? 1 : 0;
	},
	2: (d) => {
		for (const k of Object.keys(d)) if (k !== "settings") delete d[k];
	},
	3: (d) => {
		if (typeof d.dmClaimed === "number" && Number.isFinite(d.dmClaimed)) d.dmClaimed = Math.floor(d.dmClaimed * 1.75 / 2.5);
	}
};
function migrate(raw, now = Date.now()) {
	if (!isObj(raw)) return defaultSave(now);
	const data = { ...raw };
	let v = typeof data.version === "number" && Number.isFinite(data.version) ? Math.max(0, Math.floor(data.version)) : 0;
	while (v < 4) {
		MIGRATIONS[v]?.(data);
		v++;
	}
	data.version = 4;
	const merged = mergeInto(defaultSave(now), data);
	const g = {};
	if (isObj(data.gulpedia)) {
		for (const [k, c] of Object.entries(data.gulpedia)) if (OBJECT_IDS.has(k) && typeof c === "number" && Number.isFinite(c) && c >= 1) g[k] = Math.floor(c);
	}
	merged.gulpedia = g;
	const flags = {};
	if (isObj(data.flags)) {
		for (const [k, v] of Object.entries(data.flags)) if (v === true) flags[k] = true;
	}
	merged.flags = flags;
	clampToGame(merged);
	return merged;
}
/** True for parsed JSON that is a Snack Hole save (any version), not just any object. */
function looksLikeSave(raw) {
	return isObj(raw) && typeof raw.version === "number";
}
function serialize(save) {
	return JSON.stringify(save, (_, v) => v === Infinity ? Number.MAX_VALUE : v);
}
/**
* The save in `text`, or null when it is not JSON of a save. Only unreadable text returns null: an
* error inside migrate() is a bug and throws, so the game stops instead of starting a fresh save.
*/
function parseSave(text, now = Date.now()) {
	let raw;
	try {
		raw = JSON.parse(text);
	} catch {
		return null;
	}
	return looksLikeSave(raw) ? migrate(raw, now) : null;
}
/** Inverse of encodeSaveText; throws on text that is not base64. */
function decodeSaveText(text) {
	const bin = atob(text.replace(/\s+/g, ""));
	return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}
//#endregion
//#region src/games/spout/town/core/economy.ts
function geomCost(base, growth, level) {
	return base * Math.pow(growth, level);
}
/** Total cost of buying n levels starting at `level`. */
function geomBulkCost(base, growth, level, n) {
	if (n <= 0) return 0;
	if (growth === 1) return base * n;
	return base * Math.pow(growth, level) * (Math.pow(growth, n) - 1) / (growth - 1);
}
var upgradeDef = (id) => UPGRADES.find((u) => u.id === id);
var abilityDef = (id) => ABILITIES.find((a) => a.id === id);
var dmUpgradeDef = (id) => DM_UPGRADES.find((u) => u.id === id);
var mapDef = (id) => MAPS$1.find((m) => m.id === id);
var maxLevels = /* @__PURE__ */ new Map();
/**
* Biggest size level a hole reaches on a map: the level that swallows the map's biggest prop, plus
* MAP_SIZE_HEADROOM, and at least the level whose hole spans MAP_SIZE_MIN_SPAN of the map's width.
* A bigger hole would only cover the map.
*/
function mapMaxLevel(mapId) {
	let l = maxLevels.get(mapId);
	if (l === void 0) {
		const map = generateMap(mapId);
		const eatAll = Math.max(...map.spawns.map(spawnLevel)) + 3;
		l = Math.max(eatAll, levelForRadius(MAP_SIZE_MIN_SPAN * map.size / 2));
		maxLevels.set(mapId, l);
	}
	return l;
}
function cashValueMult(level) {
	return 1 + CASH_VALUE.perLevel * level;
}
function magnetRangeFrac(level) {
	return level <= 0 ? 0 : MAGNET.rangeBase + MAGNET.rangePerLevel * level;
}
function goldChance(level) {
	return GOLDEN.baseChance + GOLDEN.chancePerLevel * level;
}
function comboWindow(level) {
	return COMBO.baseWindow + COMBO.windowPerLevel * level;
}
function comboCap(level) {
	return COMBO.baseCap + COMBO.capPerLevel * level;
}
function comboMult(stack, cap) {
	if (stack <= 1) return 1;
	return Math.min(1 + COMBO.perStack * (stack - 1), cap);
}
function helperRadius(level, quantum = 0) {
	return Math.min(HELPERS.maxRadius, HELPERS.baseRadius * Math.pow(HELPERS.radiusGrowth, level)) * (1 + QUANTUM_PER_LEVEL * quantum);
}
/** Every Singularity tier multiplies map payouts and all cash prices by the same factor. */
function tierCostMul(tier) {
	return Math.pow(PRESTIGE.tierScale, tier);
}
/**
* Upgrade prices are in the newest unlocked map's money: x its value multiplier (to the power
* MAP_PRICE.exp), and x4 per Singularity tier like the payouts. Unlocking a map raises them along
* with income, so the shop keeps something worth buying on every map. The cost functions below take
* this as `scale`.
*/
function priceScale(save) {
	let mul = 1;
	for (const m of MAPS$1) if (save.maps[m.id]) mul = Math.pow(m.valueMul, MAP_PRICE.exp);
	return mul * tierCostMul(save.tier);
}
/**
* Helper and ability prices are fixed, x4 per Singularity tier only: they are big one-off goals,
* and a price the player is saving up for should not jump when a map unlocks.
*/
function fixedPriceScale(save) {
	return tierCostMul(save.tier);
}
function upgradeCost(id, level, scale = 1) {
	const d = upgradeDef(id);
	return geomCost(d.base, d.growth, level) * scale;
}
/** Human-readable effect of an upgrade at a given level. */
function upgradeEffectText(id, level) {
	switch (id) {
		case "startSize": return `Size ${level + 1}`;
		case "roundTime": return `${ROUND.baseTime + ROUND.perLevel * level}s`;
		case "speed": return `+${Math.round(SPEED_PER_LEVEL * level * 100)}%`;
		case "cashValue": return `x${cashValueMult(level).toFixed(2)}`;
		case "growth": return `+${Math.round(GROWTH_PER_LEVEL * level * 100)}% XP`;
		case "magnet": return level === 0 ? "Off" : `${Math.round(magnetRangeFrac(level) * 100)}% range`;
		case "combo": return `${comboWindow(level).toFixed(2)}s, cap x${comboCap(level).toFixed(1)}`;
		case "golden": return `${(goldChance(level) * 100).toFixed(1)}% golden`;
		case "offline": return `${OFFLINE.baseCapHours + OFFLINE.capPerLevel * level}h`;
	}
}
function isUpgradeVisible(save, d) {
	return save.runCash >= d.unlockAt || save.upgrades[d.id] > 0 || save.stats.prestiges > 0;
}
function gulpSetTypes(set) {
	return OBJECT_TYPES.filter((t) => t.set === set).map((t) => t.id);
}
function completedSets(save) {
	return [...new Set(OBJECT_TYPES.map((t) => t.set))].filter((s) => gulpSetTypes(s).every((id) => (save.gulpedia[id] ?? 0) > 0));
}
function dmLevel(save, id) {
	return save.dmUpgrades[id] ?? 0;
}
function cashBreakdown(save) {
	const upgrade = cashValueMult(save.upgrades.cashValue);
	const darkMatter = 1 + PRESTIGE.bonusPerDm * save.dmTotal;
	const eventHorizon = 1 + .25 * dmLevel(save, "eventHorizon");
	const achievements = 1 + ACHIEVEMENT_BONUS * save.achievements.length;
	const sets = 1 + SET_BONUS * completedSets(save).length;
	const maps = 1 + MAP_COMPLETE_BONUS * Object.values(save.map100).filter(Boolean).length;
	return {
		upgrade,
		darkMatter,
		eventHorizon,
		achievements,
		sets,
		maps,
		total: upgrade * darkMatter * eventHorizon * achievements * sets * maps
	};
}
function globalCashMult(save) {
	return cashBreakdown(save).total;
}
function abilityCooldown(id, level) {
	return abilityDef(id).cooldown * Math.pow(1 - ABILITY_LEVEL.cooldownPerLevel, Math.max(0, level - 1));
}
function abilityDuration(id, level) {
	return abilityDef(id).duration * (1 + ABILITY_LEVEL.durationPerLevel * Math.max(0, level - 1));
}
/** Mega Mouth radius multiplier at an ability level (1 while locked). */
function megaScale(level) {
	return level <= 0 ? 1 : ABILITY_LEVEL.megaScale + ABILITY_LEVEL.megaScalePerLevel * (level - 1);
}
/** Cost to go from `level` to level+1 (level 0 = locked, so this is the unlock price). */
function abilityCost(id, level, scale = 1) {
	const d = abilityDef(id);
	return (level <= 0 ? d.unlockCost : d.levelCost * Math.pow(d.levelGrowth, level - 1)) * scale;
}
function isAbilityVisible(save, d) {
	return save.runCash >= d.unlockAt || save.abilities[d.id] > 0;
}
function helperCountCost(owned, scale = 1) {
	return (HELPERS.countCosts[owned] ?? Infinity) * scale;
}
function helperLevelCost(level, scale = 1) {
	return geomCost(HELPERS.levelBase, HELPERS.levelGrowth, level) * scale;
}
function offlineCapSeconds(save) {
	return (OFFLINE.baseCapHours + OFFLINE.capPerLevel * save.upgrades.offline + 4 * dmLevel(save, "hawking")) * 3600;
}
/** Average cash of the last few rounds: what time away is paid against. */
function recentRoundIncome(save) {
	const r = save.recentRoundCash;
	return r.length ? r.reduce((a, b) => a + b, 0) / r.length : 0;
}
/** Offline earnings per hour away. */
function offlineRate(save) {
	return recentRoundIncome(save) * OFFLINE.roundsPerHour;
}
function computeOffline(save, now) {
	const awaySeconds = Math.max(0, (now - save.lastSeen) / 1e3);
	if (awaySeconds < OFFLINE.minSeconds) return {
		awaySeconds,
		creditedSeconds: 0,
		earned: 0
	};
	const creditedSeconds = Math.min(awaySeconds, offlineCapSeconds(save));
	return {
		awaySeconds,
		creditedSeconds,
		earned: offlineRate(save) * creditedSeconds / 3600
	};
}
/** Dark Matter earned in total from `lifetimeCash`, before tier bonuses. */
function dmForLifetime(lifetimeCash) {
	return Math.floor(PRESTIGE.coef * Math.pow(Math.max(0, lifetimeCash) / PRESTIGE.divisor, PRESTIGE.exponent));
}
/** Lifetime cash at which the formula reaches `dm` Dark Matter (for the progress bar). */
function lifetimeForDm(dm) {
	return PRESTIGE.divisor * Math.pow(Math.max(0, dm) / PRESTIGE.coef, 1 / PRESTIGE.exponent);
}
/** Dark Matter multiplier from the Singularity tier. */
function tierDmMult(tier) {
	return 1 + PRESTIGE.tierDmBonus * tier;
}
/** Dark Matter multiplier from the Singularities already done (x1 before the first). */
function singularityDmMult(prestiges) {
	return 1 + PRESTIGE.singularityDmBonus * Math.min(prestiges, PRESTIGE.singularityDmCap);
}
/** Both Dark Matter multipliers on a Singularity's gain: tier and Singularities done. */
function dmGainMult(save) {
	return tierDmMult(save.tier) * singularityDmMult(save.stats.prestiges);
}
/** A Singularity needs the prestige map unlocked this run. */
function prestigeUnlocked(save) {
	return save.maps[PRESTIGE.unlockMap];
}
/** Dark Matter a Singularity pays once the formula reaches `formulaDm` (0 while it is locked). */
function dmGainAt(save, formulaDm) {
	if (!prestigeUnlocked(save)) return 0;
	const base = formulaDm - save.dmClaimed;
	return base > 0 ? Math.floor(base * dmGainMult(save) + 1e-9) : 0;
}
/** Dark Matter a Singularity would pay right now (0 while it is locked). */
function dmGain(save) {
	return dmGainAt(save, dmForLifetime(save.lifetimeCash));
}
/**
* How much a Singularity now would grow the Dark Matter formula's total, as a share of what is
* already claimed (Infinity before the first). The multipliers are left out, so the panel's
* PRESTIGE.goodGain hint comes at the same lifetime cash however much they pay.
*/
function dmGrowth(save) {
	return save.dmClaimed > 0 ? (dmForLifetime(save.lifetimeCash) - save.dmClaimed) / save.dmClaimed : Infinity;
}
/** Whether this run reached the Moon Base goal, which raises the tier on the next Singularity. */
function tierUpReady(save) {
	const moon = MAPS$1[MAPS$1.length - 1];
	return save.mapLevel[moon.id] >= moon.goal;
}
function dmUpgradeCost(id, level) {
	const d = dmUpgradeDef(id);
	return Math.ceil(geomCost(d.base, d.growth, level));
}
function headStartCash(save) {
	const lvl = dmLevel(save, "headStart");
	return lvl <= 0 ? 0 : 300 * Math.pow(10, lvl - 1);
}
/** Applies a Singularity: returns the new save. */
function applyPrestige(save, now = Date.now()) {
	const gained = dmGain(save);
	const fresh = defaultSave(now);
	const keepMaps = dmLevel(save, "wormhole") > 0;
	const next = {
		...fresh,
		lifetimeCash: save.lifetimeCash,
		dm: save.dm + gained,
		dmTotal: save.dmTotal + gained,
		dmClaimed: Math.max(save.dmClaimed, dmForLifetime(save.lifetimeCash)),
		tier: save.tier + (tierUpReady(save) ? 1 : 0),
		dmUpgrades: { ...save.dmUpgrades },
		maps: keepMaps ? { ...save.maps } : fresh.maps,
		selectedMap: keepMaps ? save.selectedMap : "suburb",
		mapBest: { ...save.mapBest },
		map100: { ...save.map100 },
		skins: [...save.skins],
		skin: save.skin,
		tour: structuredClone(save.tour),
		gulpedia: { ...save.gulpedia },
		achievements: [...save.achievements],
		flags: { ...save.flags },
		stats: {
			...save.stats,
			prestiges: save.stats.prestiges + 1
		},
		settings: { ...save.settings },
		created: save.created
	};
	next.cash = headStartCash(next);
	return next;
}
function singularityPreview(save, now = Date.now()) {
	const after = applyPrestige(save, now);
	const b = cashBreakdown(save);
	return {
		dm: after.dm - save.dm,
		after,
		upgradeLevels: Object.values(save.upgrades).reduce((a, v) => a + v, 0),
		abilities: ABILITIES.filter((a) => save.abilities[a.id] > 0).map((a) => a.id),
		lostMaps: MAPS$1.filter((m) => save.maps[m.id] && !after.maps[m.id]).map((m) => m.id),
		keptMult: b.total / b.upgrade,
		keptMultAfter: globalCashMult(after)
	};
}
/**
* Size levels a Singularity tier takes off every map: one per tier up to `tierSizeCap`. Past the
* cap tiers only scale payouts, prices and Dark Matter, so map goals stay reachable at any tier.
*/
function tierSizePenalty(tier) {
	return Math.min(tier, PRESTIGE.tierSizeCap);
}
/**
* Starting size level on a map: upgrades minus that map's size offset and the tier's size penalty,
* up to the map's max size.
*/
function startLevel(save, mapId = save.selectedMap) {
	const level = save.upgrades.startSize + dmLevel(save, "denseCore") - mapDef(mapId).sizeOffset - tierSizePenalty(save.tier);
	return Math.min(mapMaxLevel(mapId), Math.max(0, level));
}
function roundTimeFor(save) {
	return ROUND.baseTime + ROUND.perLevel * save.upgrades.roundTime;
}
/** Early-finish bonus as a fraction of round cash, for `secondsLeft` unused seconds. */
function timeBonusFrac(secondsLeft) {
	return Math.min(ROUND_END.bonusCap, ROUND_END.bonusPerSecond * Math.max(0, Math.floor(secondsLeft)));
}
function buildRoundConfig(save, mapId = save.selectedMap) {
	const abilities = {};
	for (const a of ABILITIES) {
		const lvl = save.abilities[a.id];
		abilities[a.id] = {
			level: lvl,
			duration: abilityDuration(a.id, lvl),
			cooldown: abilityCooldown(a.id, lvl)
		};
	}
	return {
		mapId,
		casual: false,
		mapCleared: save.map100[mapId],
		mapMul: mapDef(mapId).valueMul * tierCostMul(save.tier),
		roundTime: roundTimeFor(save),
		startLevel: startLevel(save, mapId),
		maxLevel: mapMaxLevel(mapId),
		speedMult: 1 + SPEED_PER_LEVEL * save.upgrades.speed,
		cashMult: globalCashMult(save),
		xpMult: (1 + GROWTH_PER_LEVEL * save.upgrades.growth) * mapDef(mapId).xpMul,
		magnetLevel: save.upgrades.magnet + dmLevel(save, "gravityWell"),
		comboWindow: comboWindow(save.upgrades.combo),
		comboCap: comboCap(save.upgrades.combo),
		helpers: save.helpers,
		helperRadius: helperRadius(save.helperLevel, dmLevel(save, "quantumHelpers")),
		helperSpeedMult: 1 + QUANTUM_PER_LEVEL * dmLevel(save, "quantumHelpers"),
		goldChance: goldChance(save.upgrades.golden),
		abilities
	};
}
function earn(save, amount) {
	if (!(amount > 0)) return;
	save.cash = Math.min(Number.MAX_VALUE, save.cash + amount);
	save.runCash = Math.min(Number.MAX_VALUE, save.runCash + amount);
	save.lifetimeCash = Math.min(Number.MAX_VALUE, save.lifetimeCash + amount);
}
/** Hub addition (Buy max): how many levels of an upgrade the cash buys right now, and what they cost together. */
function maxAffordable(save, id) {
	const d = upgradeDef(id);
	const lvl = save.upgrades[id];
	const scale = priceScale(save);
	let count = 0;
	let cost = 0;
	while (count < d.max - lvl) {
		const next = geomBulkCost(d.base, d.growth, lvl, count + 1) * scale;
		if (!(next <= save.cash)) break;
		count += 1;
		cost = next;
	}
	return {
		count,
		cost
	};
}
/** Hub addition (Buy max): how many steps up from `level` (to `limit`) the budget covers, each priced by `costAt`. */
function maxSteps(level, limit, budget, costAt) {
	let count = 0;
	let cost = 0;
	while (level + count < limit) {
		const c = costAt(level + count);
		if (!(cost + c <= budget)) break;
		cost += c;
		count += 1;
	}
	return {
		count,
		cost
	};
}
/** Hub addition (Buy max): helper holes the cash buys right now, and what they cost together. */
function maxHelpers(save) {
	const scale = fixedPriceScale(save);
	return maxSteps(save.helpers, HELPERS.countCosts.length, save.cash, (n) => helperCountCost(n, scale));
}
/** Hub addition (Buy max): Helper Training levels the cash buys right now. */
function maxHelperLevels(save) {
	if (save.helpers <= 0) return {
		count: 0,
		cost: 0
	};
	const scale = fixedPriceScale(save);
	return maxSteps(save.helperLevel, HELPERS.levelMax, save.cash, (lv) => helperLevelCost(lv, scale));
}
/** Hub addition (Buy max): ability levels (the unlock counts as one) the cash buys right now. */
function maxAbility(save, id) {
	const scale = fixedPriceScale(save);
	return maxSteps(save.abilities[id], abilityDef(id).maxLevel, save.cash, (lv) => abilityCost(id, lv, scale));
}
/** Hub addition (Buy max): Dark Matter tree levels the unspent DM buys right now. */
function maxDm(save, id) {
	return maxSteps(dmLevel(save, id), dmUpgradeDef(id).max, save.dm, (lv) => dmUpgradeCost(id, lv));
}
function buyUpgrade(save, id, n) {
	const d = upgradeDef(id);
	const lvl = save.upgrades[id];
	const room = d.max - lvl;
	const count = Math.min(n, room);
	if (count <= 0) return 0;
	const cost = geomBulkCost(d.base, d.growth, lvl, count) * priceScale(save);
	if (cost > save.cash) return 0;
	save.cash -= cost;
	save.upgrades[id] = lvl + count;
	return count;
}
function buyHelper(save) {
	const cost = helperCountCost(save.helpers, fixedPriceScale(save));
	if (save.cash < cost) return false;
	save.cash -= cost;
	save.helpers += 1;
	return true;
}
function buyHelperLevel(save) {
	if (save.helperLevel >= HELPERS.levelMax || save.helpers <= 0) return false;
	const cost = helperLevelCost(save.helperLevel, fixedPriceScale(save));
	if (save.cash < cost) return false;
	save.cash -= cost;
	save.helperLevel += 1;
	return true;
}
function buyAbility(save, id) {
	const lvl = save.abilities[id];
	if (lvl >= abilityDef(id).maxLevel) return false;
	const cost = abilityCost(id, lvl, fixedPriceScale(save));
	if (save.cash < cost) return false;
	save.cash -= cost;
	save.abilities[id] = lvl + 1;
	return true;
}
/**
* Why a map is still locked, or null once it can unlock: the previous map must be unlocked and
* its size goal reached this run, and enough Singularities must have happened.
*/
function mapLockReason(save, id) {
	const idx = MAPS$1.findIndex((m) => m.id === id);
	if (idx <= 0) return null;
	const prev = MAPS$1[idx - 1];
	const need = MAPS$1[idx].needsSingularities;
	if (save.stats.prestiges < need) return `Needs ${need} Big Bang${need === 1 ? "" : "s"} (you have ${save.stats.prestiges})`;
	if (!save.maps[prev.id]) return `Unlock ${prev.name} first`;
	if (save.mapLevel[prev.id] < prev.goal) return `Reach size ${prev.goal + 1} on ${prev.name}`;
	return null;
}
/** Unlocks every map whose requirements are met; returns the newly unlocked ones in order. */
function unlockMaps(save) {
	const out = [];
	for (const m of MAPS$1) {
		if (save.maps[m.id] || mapLockReason(save, m.id)) continue;
		save.maps[m.id] = true;
		out.push(m.id);
	}
	return out;
}
/** Records a finished round: best size on the map and recent income (for offline earnings). */
function noteRound(save, mapId, level, cash) {
	save.mapLevel[mapId] = Math.max(save.mapLevel[mapId], level);
	save.recentRoundCash.push(cash);
	const extra = save.recentRoundCash.length - OFFLINE.recentRounds;
	if (extra > 0) save.recentRoundCash.splice(0, extra);
}
function buyDmUpgrade(save, id) {
	const d = dmUpgradeDef(id);
	const lvl = dmLevel(save, id);
	if (lvl >= d.max) return false;
	const cost = dmUpgradeCost(id, lvl);
	if (save.dm < cost) return false;
	save.dm -= cost;
	save.dmUpgrades[id] = lvl + 1;
	return true;
}
//#endregion
//#region src/games/spout/town/core/achievements.ts
/** Built any of these prop types (the save's Town Book counts keep Snack Hole's `gulpedia` key). */
var ate = (s, ...ids) => ids.some((id) => (s.gulpedia[id] ?? 0) > 0);
var discovered = (s) => Object.keys(s.gulpedia).length;
var ACHIEVEMENTS = [
	{
		id: "firstBite",
		name: "First Brick",
		desc: "Build your first thing.",
		icon: "🧱",
		check: (s) => s.stats.totalEaten >= 1
	},
	{
		id: "eat100",
		name: "Builder",
		desc: "Build 100 things.",
		icon: "🔨",
		check: (s) => s.stats.totalEaten >= 100
	},
	{
		id: "eat1000",
		name: "Busy Builder",
		desc: "Build 1,000 things.",
		icon: "🏗️",
		check: (s) => s.stats.totalEaten >= 1e3,
		skin: "mint"
	},
	{
		id: "eat10k",
		name: "Town Maker",
		desc: "Build 10,000 things.",
		icon: "🏘️",
		check: (s) => s.stats.totalEaten >= 1e4
	},
	{
		id: "eat100k",
		name: "City Maker",
		desc: "Build 100,000 things.",
		icon: "🌆",
		check: (s) => s.stats.totalEaten >= 1e5
	},
	{
		id: "car",
		name: "Car Park",
		desc: "Build a car.",
		icon: "🚗",
		check: (s) => ate(s, "car", "taxi")
	},
	{
		id: "house",
		name: "Home Sweet Home",
		desc: "Build a house.",
		icon: "🏠",
		check: (s) => ate(s, "house", "house2")
	},
	{
		id: "bus",
		name: "All Aboard",
		desc: "Build a city bus.",
		icon: "🚌",
		check: (s) => ate(s, "bus")
	},
	{
		id: "skyscraper",
		name: "Skyline",
		desc: "Build a skyscraper.",
		icon: "🏙️",
		check: (s) => ate(s, "skyscraper", "glasstower")
	},
	{
		id: "megatower",
		name: "Tallest Tower",
		desc: "Build the Mega Tower.",
		icon: "🗼",
		check: (s) => ate(s, "megatower")
	},
	{
		id: "cow",
		name: "Moo-ve In",
		desc: "Build a cow.",
		icon: "🐄",
		check: (s) => ate(s, "cow")
	},
	{
		id: "cargoship",
		name: "Ship Shape",
		desc: "Build a cargo ship.",
		icon: "🚢",
		check: (s) => ate(s, "cargoship")
	},
	{
		id: "jumbo",
		name: "Cleared for Take-off",
		desc: "Build a jumbo jet.",
		icon: "✈️",
		check: (s) => ate(s, "jumbo")
	},
	{
		id: "cheese",
		name: "Made of Cheese",
		desc: "Build moon cheese.",
		icon: "🧀",
		check: (s) => ate(s, "cheese")
	},
	{
		id: "ufo",
		name: "Close Encounter",
		desc: "Build a UFO.",
		icon: "🛸",
		check: (s) => ate(s, "ufo")
	},
	{
		id: "combo25",
		name: "Combo Starter",
		desc: "Reach a x25 combo.",
		icon: "🔥",
		check: (s) => s.stats.bestCombo >= 25
	},
	{
		id: "combo50",
		name: "Combo Crew",
		desc: "Reach a x50 combo.",
		icon: "🔥",
		check: (s) => s.stats.bestCombo >= 50,
		skin: "sunset"
	},
	{
		id: "combo150",
		name: "Combo Legend",
		desc: "Reach a x150 combo.",
		icon: "☄️",
		check: (s) => s.stats.bestCombo >= 150
	},
	{
		id: "combo500",
		name: "Unstoppable",
		desc: "Reach a x500 combo.",
		icon: "💫",
		check: (s) => s.stats.bestCombo >= 500
	},
	{
		id: "size10",
		name: "Growing Up",
		desc: "Reach size 10 in a round.",
		icon: "📏",
		check: (s) => s.stats.bestLevel >= 10
	},
	{
		id: "size20",
		name: "Big Spout",
		desc: "Reach size 20 in a round.",
		icon: "📐",
		check: (s) => s.stats.bestLevel >= 20
	},
	{
		id: "size30",
		name: "Super Spout",
		desc: "Reach size 30 in a round.",
		icon: "🌀",
		check: (s) => s.stats.bestLevel >= 30
	},
	{
		id: "round1k",
		name: "Pocket Money",
		desc: "Earn $1K in one round.",
		icon: "💵",
		check: (s) => s.stats.bestRoundCash >= 1e3
	},
	{
		id: "round100k",
		name: "Payday",
		desc: "Earn $100K in one round.",
		icon: "💰",
		check: (s) => s.stats.bestRoundCash >= 1e5
	},
	{
		id: "round10m",
		name: "Jackpot",
		desc: "Earn $10M in one round.",
		icon: "🤑",
		check: (s) => s.stats.bestRoundCash >= 1e7
	},
	{
		id: "rich",
		name: "Millionaire",
		desc: "Earn $1M in total.",
		icon: "🏦",
		check: (s) => s.lifetimeCash >= 1e6
	},
	{
		id: "billion",
		name: "Billionaire",
		desc: "Earn $1B in total.",
		icon: "💎",
		check: (s) => s.lifetimeCash >= 1e9
	},
	{
		id: "map100",
		name: "Whole Town",
		desc: "Build 100% of any map.",
		icon: "🏘️",
		check: (s) => Object.values(s.map100).some(Boolean)
	},
	{
		id: "allmaps",
		name: "World Tour",
		desc: "Unlock every map.",
		icon: "🗺️",
		check: (s) => MAPS$1.every((m) => s.maps[m.id])
	},
	{
		id: "helper",
		name: "Little Helper",
		desc: "Get a little spout.",
		icon: "👶",
		check: (s) => s.helpers >= 1
	},
	{
		id: "helpers4",
		name: "Spout Family",
		desc: "Own 4 little spouts.",
		icon: "👨‍👩‍👧‍👦",
		check: (s) => s.helpers >= 4
	},
	{
		id: "abilities",
		name: "Power Up",
		desc: "Unlock all abilities.",
		icon: "⚡",
		check: (s) => ABILITIES.every((a) => s.abilities[a.id] > 0)
	},
	{
		id: "gulp50",
		name: "Collector",
		desc: "Fill in 50 Town Book pages.",
		icon: "📖",
		check: (s) => discovered(s) >= 50
	},
	{
		id: "gulpAll",
		name: "Encyclopedic",
		desc: "Fill in every Town Book page.",
		icon: "📚",
		check: (s) => discovered(s) >= OBJECT_TYPES.length
	},
	{
		id: "sets3",
		name: "Set Builder",
		desc: "Complete 3 Town Book sets.",
		icon: "🧩",
		check: (s) => completedSets(s).length >= 3
	},
	{
		id: "prestige1",
		name: "Big Bang",
		desc: "Make your first Big Bang.",
		icon: "💥",
		check: (s) => s.stats.prestiges >= 1
	},
	{
		id: "prestige3",
		name: "Bright Star",
		desc: "Make 3 Big Bangs.",
		icon: "🌠",
		check: (s) => s.stats.prestiges >= 3,
		skin: "void"
	},
	{
		id: "prestige10",
		name: "Star Factory",
		desc: "Make 10 Big Bangs.",
		icon: "✨",
		check: (s) => s.stats.prestiges >= 10
	},
	{
		id: "tier1",
		name: "Bigger Universe",
		desc: "Reach Big Bang tier 1.",
		icon: "🌌",
		check: (s) => s.tier >= 1,
		skin: "nebula"
	},
	{
		id: "tier3",
		name: "Cosmic Builder",
		desc: "Reach Big Bang tier 3.",
		icon: "🌠",
		check: (s) => s.tier >= 3,
		skin: "aurora"
	},
	{
		id: "tier5",
		name: "Star Builder",
		desc: "Reach Big Bang tier 5.",
		icon: "☀️",
		check: (s) => s.tier >= 5,
		skin: "supernova"
	},
	{
		id: "tier10",
		name: "Whole New Universe",
		desc: "Reach Big Bang tier 10.",
		icon: "🌟",
		check: (s) => s.tier >= 10,
		skin: "quasar"
	}
];
var KNOWN = new Set(ACHIEVEMENTS.map((a) => a.id));
/**
* Grants any newly met achievements; returns them so the UI can celebrate. Unknown ids (from an
* edited or imported save) are dropped first, since each entry pays +2% cash.
*/
function checkAchievements(save) {
	if (save.achievements.some((id) => !KNOWN.has(id))) save.achievements = save.achievements.filter((id) => KNOWN.has(id));
	const got = [];
	for (const a of ACHIEVEMENTS) {
		if (save.achievements.includes(a.id)) continue;
		if (a.check(save)) {
			save.achievements.push(a.id);
			if (a.skin && !save.skins.includes(a.skin)) save.skins.push(a.skin);
			got.push(a);
		}
	}
	return got;
}
//#endregion
//#region src/games/spout/town/core/roundEvents.ts
/** Seconds a runner spends detouring around solids before it barges through (no endless pacing in a pocket). */
var RUNNER_PATIENCE = 4;
/** Paint jobs for rush hour traffic. */
var RUSH_TINTS = [
	15223370,
	3900150,
	16106818,
	3719538,
	16777215,
	15764004,
	10182117
];
/**
* Random round events, Spout Town's names for Snack Hole's: Delivery rush ('rush': a convoy of
* vehicle plots lands on the roads, each drives off once built), Sky drop ('ufo': a built flier
* crosses and drops golden plots) and Parade ('stampede': a line of animal plots walks across the
* map; build them as they pass). Same timing and chances as Snack Hole. `setup` rolls which events visit the round and stages their props off-stage
* (DORMANT); `update` runs one event at a time. The owning World calls in from its step and
* draws every random number from its seeded Rng, so a round replays exactly from its seed.
*/
var RoundEvents = class {
	w;
	/** Event in progress, if any. */
	current = null;
	on = false;
	/** Countdown to the next event while none is running. */
	timer = 0;
	/** Time left on the running event. */
	left = 0;
	/** Events rolled for this round, in play order. */
	plan = [];
	rushPool = [];
	herd = [];
	ufo = null;
	drops = [];
	dropTimer = 0;
	dropping = [];
	/** Runners that reached the edge of the stage this step. */
	leaving = [];
	constructor(w) {
		this.w = w;
	}
	/** The event UFO while it is crossing the map. */
	get ufoFlying() {
		return this.ufo && this.ufo.state === 2 ? this.ufo : null;
	}
	/** Off-stage props for the events this map supports, then the roll for which events visit. */
	setup() {
		const { map, rng } = this.w;
		const tr = map.traffic;
		if (tr) for (let i = 0; i < EVENTS.rush.count; i++) {
			const o = this.stageObj(rng.pick(tr.types), 1, rng.pick(RUSH_TINTS));
			o.mv = 1;
			o.graph = tr.graph;
			o.lane = tr.lane;
			o.speed = tr.speed * rng.range(.85, 1.15);
			this.rushPool.push(o);
		}
		this.ufo = this.stageObj("ufo", .7, 4579560);
		this.ufo.mv = 3;
		this.ufo.fly = true;
		const counts = /* @__PURE__ */ new Map();
		for (const s of map.spawns) {
			const def = OBJECT_TYPES[typeId(s.type)];
			const f = footprintOf(def, 1);
			if (!s.move && f >= .3 && f <= 1.2 && def.h <= 1.5) counts.set(s.type, (counts.get(s.type) ?? 0) + 1);
		}
		const dropType = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "cone";
		for (let i = 0; i < EVENTS.ufo.drops; i++) {
			const o = this.stageObj(dropType, rng.range(.9, 1.3));
			this.w.makeGolden(o);
			this.drops.push(o);
		}
		if (map.herd) for (let i = 0; i < EVENTS.stampede.count; i++) {
			const o = this.stageObj(rng.weighted(map.herd));
			o.mv = 3;
			this.herd.push(o);
		}
		const kinds = ["ufo"];
		if (this.rushPool.length) kinds.push("rush");
		if (this.herd.length) kinds.push("stampede");
		this.plan = rng.shuffle(kinds.filter((k) => rng.chance(EVENTS.chance[k])));
		this.timer = rng.range(EVENTS.firstAt[0], EVENTS.firstAt[1]);
		this.on = this.plan.length > 0;
	}
	/**
	* Nothing in reach is left to build: if an event is still to come (and there is time for it),
	* start it right away and return true, so its plots arrive instead of the round ending.
	*/
	hurry() {
		if (!this.on || !this.plan.length || this.w.timeLeft <= EVENTS.minLeft) return false;
		this.timer = 0;
		return true;
	}
	/** Once per step, after the movers: clears runners that left, drops UFO snacks and runs the event clock. */
	update(dt) {
		const movers = this.w.movers;
		for (const o of this.leaving) {
			const i = movers.indexOf(o);
			if (i >= 0) {
				movers[i] = movers[movers.length - 1];
				movers.pop();
			}
		}
		this.leaving.length = 0;
		this.updateDrops(dt);
		if (!this.w.running || !this.on) return;
		if (this.current) this.updateEvent(dt);
		else {
			this.timer -= dt;
			if (this.timer <= 0) {
				if (this.w.timeLeft > EVENTS.minLeft && this.plan.length) this.start(this.plan.shift());
				else this.on = false;
			}
		}
	}
	/** MV_RUN: straight run, sidestepping solids (unless flying); leaves the stage on arrival. */
	updateRunner(o, dt) {
		const w = this.w;
		const dx = o.tx - o.x;
		const dz = o.tz - o.z;
		const d = Math.hypot(dx, dz);
		const step = o.speed * dt;
		o.bob += dt * (4 + o.speed * 3);
		o.dirty = true;
		if (d <= step) {
			o.state = 3;
			this.leaving.push(o);
			return;
		}
		const ux = dx / d;
		const uz = dz / d;
		let nx = o.x + ux * step;
		let nz = o.z + uz * step;
		if (o.fly || !w.blocked(nx, nz)) o.detour = 0;
		else if (o.detour < RUNNER_PATIENCE && !w.blocked(o.x, o.z)) {
			o.detour += dt;
			const s = (o.id & 1) * 2 - 1;
			search: for (const fwd of [1, 0]) for (const side of [s, -s]) {
				const ax = o.x + (ux * fwd - uz * side) * step * .8;
				const az = o.z + (uz * fwd + ux * side) * step * .8;
				if (!w.blocked(ax, az)) {
					nx = ax;
					nz = az;
					break search;
				}
			}
			if (w.blocked(nx, nz)) return;
		}
		o.rot = lerpAngle(o.rot, Math.atan2(-(nz - o.z), nx - o.x), 1 - Math.exp(-8 * dt));
		o.x = nx;
		o.z = nz;
	}
	/** A DORMANT event prop; its weight stays 0, so it never counts toward map %. */
	stageObj(type, scale = 1, tint = 16777215) {
		const o = this.w.initObj(type, scale, tint);
		o.state = 3;
		o.event = true;
		return o;
	}
	/** Brings a staged prop on stage at (x, z): as a plot to build, or (the Sky drop flier) built. */
	activate(o, x, z, state = 0) {
		const w = this.w;
		o.x = x;
		o.z = z;
		o.state = state;
		o.dirty = true;
		o.bob = w.rng.range(0, 10);
		if (o.mv === 0) w.grid.insert(o);
		else w.movers.push(o);
	}
	start(id) {
		const { map, rng, main: h } = this.w;
		this.current = id;
		const H = map.half - 4;
		const clamp = (v) => Math.max(-H, Math.min(H, v));
		if (id === "rush") {
			this.left = EVENTS.rush.duration;
			const g = map.graphs[map.traffic.graph];
			for (const o of this.rushPool) {
				if (o.state !== 3) continue;
				let a = 0;
				let b = 0;
				for (let tries = 0; tries < 12; tries++) {
					a = rng.int(0, g.nodes.length - 1);
					if (!g.adj[a].length) continue;
					b = rng.pick(g.adj[a]);
					if (Math.hypot(g.nodes[a].x - h.x, g.nodes[a].z - h.z) > 30 + h.r * 4) break;
				}
				if (!g.adj[a].length) continue;
				o.from = a;
				o.to = b;
				o.wait = rng.range(0, 1.5);
				this.activate(o, g.nodes[a].x, g.nodes[a].z);
				this.w.initGraphMover(o);
			}
		} else if (id === "ufo") {
			const u = this.ufo;
			const dir = rng.chance(.5) ? 1 : -1;
			const R = 46 + h.r * 3;
			const z = clamp(h.z - (5 + h.r * 1.3 + u.f * .5));
			u.tx = clamp(h.x + dir * R);
			u.tz = z;
			u.speed = R * 2 / EVENTS.ufo.crossTime;
			u.rot = dir > 0 ? 0 : Math.PI;
			this.activate(u, clamp(h.x - dir * R), z, 2);
			this.left = EVENTS.ufo.crossTime + 2;
			this.dropTimer = 0;
		} else {
			this.left = EVENTS.stampede.duration;
			const dir = rng.chance(.5) ? 1 : -1;
			const R = 42 + h.r * 3;
			const z0 = h.z + rng.range(-3, 3);
			for (const o of this.herd) {
				if (o.state !== 3) continue;
				const dz = rng.range(-6, 6);
				const lag = rng.range(0, 10);
				o.tx = clamp(h.x + dir * (R + 30));
				o.tz = clamp(z0 + dz);
				o.speed = rng.range(EVENTS.stampede.speed[0], EVENTS.stampede.speed[1]);
				o.rot = dir > 0 ? 0 : Math.PI;
				o.detour = 0;
				this.activate(o, clamp(h.x - dir * (R + lag)), clamp(z0 + dz));
			}
		}
		this.w.events.push({
			k: "event",
			id,
			on: true
		});
	}
	updateEvent(dt) {
		const { main, rng } = this.w;
		if (this.current === "ufo") {
			const u = this.ufo;
			if (u.state === 2 && Math.hypot(u.x - main.x, u.z - main.z) < 34 + main.r * 2) {
				this.dropTimer -= dt;
				const next = this.drops.find((o) => o.state === 3);
				if (next && this.dropTimer <= 0) {
					this.dropTimer = EVENTS.ufo.dropEvery;
					next.y = u.y + 1;
					next.dropVy = 0;
					this.activate(next, u.x + rng.range(-1, 1), u.z + rng.range(-1, 1));
					this.dropping.push(next);
				}
			}
		}
		this.left -= dt;
		if (this.left <= 0 || this.current === "ufo" && this.ufo.state !== 2 || this.current === "stampede" && !this.herd.some((o) => o.state === 0)) {
			this.w.events.push({
				k: "event",
				id: this.current,
				on: false
			});
			this.current = null;
			this.timer = rng.range(EVENTS.gap[0], EVENTS.gap[1]);
			if (!this.plan.length) this.on = false;
		}
	}
	updateDrops(dt) {
		const d = this.dropping;
		for (let i = d.length - 1; i >= 0; i--) {
			const o = d[i];
			if (o.state !== 0) {
				d[i] = d[d.length - 1];
				d.pop();
				continue;
			}
			o.dropVy += 14 * dt;
			o.y -= o.dropVy * dt;
			o.dirty = true;
			if (o.y <= o.baseY) {
				o.y = o.baseY;
				d[i] = d[d.length - 1];
				d.pop();
			}
		}
	}
};
//#endregion
//#region src/games/spout/town/core/traffic.ts
/** Seconds between a vehicle's looks at the traffic around it; its speed factor holds in between. */
var SENSE_EVERY = .1;
/** Free road ahead (m) below which a vehicle slows down; it stops once none is left. */
var SLOW = 4;
/** Gap (m) a vehicle keeps to the bumper of the one ahead. */
var GAP = .8;
/** Side clearance (m). Smaller than GAP, so a car waiting at a junction stays out of the cross lane. */
var SIDE_GAP = .15;
/** Seconds ahead a vehicle predicts the others' moves, so it yields before cross traffic is in its lane. */
var AHEAD = .5;
/**
* A junction reaches this far (m) past its lanes: room for a car turning across it on the diagonal.
* A vehicle waiting for it keeps its nose outside, and further back while a bigger vehicle turns.
*/
var JUNCTION = 2.5;
/** Headings closer than this (cosine) drive the same way: they share a junction and queue instead. */
var SAME_WAY = .7;
/** Headings closer than this (cosine) count as straight on: a wide vehicle turning more swings its corners out. */
var TURNED = .995;
/** Longest chain of waiting vehicles followed when looking for a ring. */
var RING = 8;
/**
* Sets `o.brake`, the speed factor that keeps road vehicle `o` from driving through others. It
* slows for the nearest vehicle whose box is, or within AHEAD seconds will be, ahead in its path,
* and stops GAP short of it. Before a junction it also waits while a vehicle going another way is
* in it or reached it first, and until its road out has room. Road vehicles are the graph movers
* that do not flee (pedestrians walk the same graphs on the sidewalk lanes). World calls this a
* few times a second per vehicle (SENSE_EVERY), not every frame.
*/
function senseTraffic(o, movers, graphs) {
	const od = OBJECT_TYPES[o.t];
	const hl = od.w * o.s * .5;
	const hw = od.d * o.s * .5;
	let cx = o.tx - o.x;
	let cz = o.tz - o.z;
	const cd = Math.hypot(cx, cz);
	if (cd > .001) {
		cx /= cd;
		cz /= cd;
	} else {
		cx = Math.cos(o.rot);
		cz = -Math.sin(o.rot);
	}
	const n = graphs[o.graph].nodes[o.to];
	let gate = o.phase === 1 ? (n.x - o.x) * cx + (n.z - o.z) * cz - hl - Math.abs(o.lane) - JUNCTION : -1;
	if (gate >= 7) gate = -1;
	const reach = Math.max(hl, hw) + GAP + SLOW + (gate > 0 ? 2 * (Math.abs(o.lane) + JUNCTION) + 3 : 0);
	let free = SLOW;
	let clear = 0;
	let blocker = null;
	for (let i = 0; i < movers.length; i++) {
		const q = movers[i];
		if (q === o || q.mv !== 1 || q.flee || q.graph !== o.graph) continue;
		const dx = q.x - o.x;
		const dz = q.z - o.z;
		const qd = OBJECT_TYPES[q.t];
		const ql = qd.w * q.s * .5;
		const qw = qd.d * q.s * .5;
		const far = reach + ql + qw + q.speed * AHEAD;
		if (Math.abs(dx) > far || Math.abs(dz) > far) continue;
		const qr = Math.hypot(ql, qw);
		const wide = qr - ql > GAP;
		const look = reach + (wide ? qr : Math.max(ql, qw)) + q.speed * AHEAD;
		if (Math.abs(dx) > look || Math.abs(dz) > look) continue;
		let mx = q.tx - q.x;
		let mz = q.tz - q.z;
		const md = Math.hypot(mx, mz);
		const ux = md > .001 ? mx / md : Math.cos(q.rot);
		const uz = md > .001 ? mz / md : -Math.sin(q.rot);
		const way = ux * cx + uz * cz;
		const qx = Math.cos(q.rot);
		const qz = -Math.sin(q.rot);
		let swing = wide && qx * ux + qz * uz < TURNED;
		if (wide && !swing && q.phase === 1 && q.next >= 0) {
			const nodes = graphs[q.graph].nodes;
			const a = nodes[q.from];
			const b = nodes[q.to];
			const c = nodes[q.next];
			const ax = b.x - a.x;
			const az = b.z - a.z;
			const bx = c.x - b.x;
			const bz = c.z - b.z;
			swing = ax * bx + az * bz < TURNED * Math.hypot(ax, az) * Math.hypot(bx, bz) && Math.hypot(q.x - b.x, q.z - b.z) < qr + Math.abs(q.lane);
		}
		if (gate > 0 && gate < free && q.phase === 1 && q.from === o.to && q.to === o.next) {
			if (Math.hypot(q.x - n.x, q.z - n.z) - ql - Math.abs(o.lane) - JUNCTION - 2 * hl - GAP < 0) {
				free = gate;
				clear = -Infinity;
				blocker = q;
				continue;
			}
		}
		if (gate > 0 && way < SAME_WAY) {
			const wait = gate - Math.max(0, (ql + qw) * .71 + .3 - JUNCTION);
			if (wait < free) {
				let first;
				if (q.phase === 1 && q.to === o.to) {
					const qGate = (n.x - q.x) * ux + (n.z - q.z) * uz - ql - Math.abs(q.lane) - JUNCTION;
					first = qGate < gate || qGate === gate && q.id < o.id;
				} else first = Math.hypot(q.x - n.x, q.z - n.z) - ql < Math.abs(q.lane) + JUNCTION;
				if (first) {
					free = wait;
					clear = -Infinity;
					blocker = q;
					continue;
				}
			}
		}
		const along = dx * cx + dz * cz;
		if (along <= 0 || way < -.8) continue;
		if (md > .001) {
			const k = Math.min(md, q.speed * q.brake * AHEAD) / md;
			mx *= k;
			mz *= k;
		}
		const cos = qx * cx + qz * cz;
		const sin = Math.abs(qx * cz - qz * cx);
		const ac = Math.abs(cos);
		const ext = hw + (swing ? qr : ql * sin + qw * ac);
		const s0 = dz * cx - dx * cz;
		const s1 = s0 + mz * cx - mx * cz;
		if ((s0 > 0 !== s1 > 0 ? -ext : Math.min(Math.abs(s0), Math.abs(s1)) - ext) > SIDE_GAP) continue;
		const f = along - (swing ? qr : ql * ac + qw * sin) - hl - GAP;
		if (f < free) {
			free = f;
			clear = Math.abs(s0) - ext;
			blocker = q;
		}
	}
	o.clear = clear;
	if (blocker) {
		let first = o;
		let p = blocker;
		for (let k = 0; k < RING && p && p !== o; k++) {
			if (p.clear > first.clear || p.clear === first.clear && p.id < first.id) first = p;
			p = p.blocker;
		}
		if (p === o && first === o) blocker = null;
	}
	o.blocker = blocker;
	o.brake = blocker ? Math.max(0, free / SLOW) : 1;
}
/** Seconds a building takes to rise out of the ground. */
var RISE_TIME = .4;
/** A prop in the world. Plain mutable class so V8 keeps one hidden shape. */
var WObj = class {
	id = 0;
	t = 0;
	x = 0;
	z = 0;
	y = 0;
	baseY = 0;
	rot = 0;
	s = 1;
	tint = 16777215;
	f = 0;
	h = 0;
	value = 0;
	xp = 0;
	w = 0;
	state = 0;
	cell = -1;
	/** Index inside the renderer's instanced mesh for this type. */
	inst = -1;
	/** Which renderer mesh `inst` is in: 0 none, 1 the built prop mesh, 2 the plot ghost mesh. */
	ik = 0;
	mv = 0;
	speed = 0;
	flee = false;
	graph = 0;
	lane = 0;
	from = 0;
	to = 0;
	/** Road vehicles: the node they turn toward at `to`, picked on the way in (-1 until then). */
	next = -1;
	phase = 0;
	tx = 0;
	tz = 0;
	wait = 0;
	/** MV_RUN: seconds spent detouring around the current obstacle (see RUNNER_PATIENCE). */
	detour = 0;
	/**
	* Road vehicles (see senseTraffic): speed factor from the traffic ahead, the vehicle it waits on,
	* the side room it has past that vehicle, seconds to its next look.
	*/
	brake = 1;
	blocker = null;
	clear = 0;
	sense = 0;
	x0 = 0;
	x1 = 0;
	z0 = 0;
	z1 = 0;
	bob = 0;
	hole = -1;
	ox = 0;
	oz = 0;
	tilt = 0;
	tdx = 0;
	tdz = 0;
	vy = 0;
	ft = 0;
	wob = 0;
	dirty = true;
	/** Worth GOLDEN.valueMul x; drawn gold. */
	gold = false;
	/** Bonus prop from a random event: excluded from map % and the size hints. */
	event = false;
	/** MV_RUN only: flies (ignores solid props). */
	fly = false;
	/** Falling from the sky (UFO drops). */
	dropVy = 0;
};
var WHole = class {
	x = 0;
	z = 0;
	vx = 0;
	vz = 0;
	/** Radius from size level (before Mega Spout). */
	baseR = 1;
	/** Current, smoothly tweened radius used for building and drawing. */
	r = 1;
	level = 0;
	xp = 0;
	main = true;
	tx = 0;
	tz = 0;
	think = 0;
	target = null;
};
var blockCache = /* @__PURE__ */ new WeakMap();
var MOVE_FREE = 0;
var MOVE_ARRIVED = 1;
var MOVE_BLOCKED = 2;
function blockMapFor(map) {
	let bm = blockCache.get(map);
	if (bm) return bm;
	const n = Math.ceil(map.size);
	const half = map.size / 2;
	const cells = new Int32Array(n * n);
	const best = new Float32Array(n * n);
	const margin = .35;
	const raster = (x, z, ext, hit, value, f) => {
		const i0 = Math.max(0, Math.floor(x - ext + half));
		const i1 = Math.min(n - 1, Math.floor(x + ext + half));
		const j0 = Math.max(0, Math.floor(z - ext + half));
		const j1 = Math.min(n - 1, Math.floor(z + ext + half));
		for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
			const k = i + j * n;
			if (cells[k] < 0 || best[k] >= f) continue;
			if (!hit(i + .5 - half, j + .5 - half)) continue;
			cells[k] = value;
			best[k] = f;
		}
	};
	map.spawns.forEach((s, idx) => {
		if (s.move) return;
		const def = OBJECT_TYPES[typeId(s.type)];
		const shape = solidShape(def, s.scale);
		if (!shape) return;
		const ext = (shape.round ? shape.hw : Math.hypot(shape.hw, shape.hd)) + margin + 1;
		raster(s.x, s.z, ext, (cx, cz) => distToSolid(shape, s.x, s.z, s.rot, cx, cz) <= margin, idx + 1, footprintOf(def, s.scale));
	});
	for (const b of map.blocks) raster(b.x, b.z, b.r + 1, (cx, cz) => Math.hypot(cx - b.x, cz - b.z) <= b.r, -1, Infinity);
	bm = {
		n,
		half,
		cells
	};
	blockCache.set(map, bm);
	return bm;
}
function lerpAngle(a, b, t) {
	let d = b - a;
	while (d > Math.PI) d -= Math.PI * 2;
	while (d < -Math.PI) d += Math.PI * 2;
	return a + d * t;
}
/**
* Spends `g.xp` on size levels, one level's cost at a time, up to level `max`. Returns how many
* levels `g` gained.
*/
function spendXp(g, max) {
	const from = g.level;
	let need = xpForLevel(g.level);
	while (g.level < max && g.xp >= need) {
		g.xp -= need;
		g.level++;
		need = xpForLevel(g.level);
	}
	return g.level - from;
}
var World = class {
	map;
	cfg;
	opts;
	objects = [];
	movers = [];
	/** Props rising out of the ground this moment (RISING). */
	rising = [];
	holes = [];
	grid;
	events = [];
	rng;
	abilities = {
		dash: {
			cd: 0,
			active: 0
		},
		vortex: {
			cd: 0,
			active: 0
		},
		mega: {
			cd: 0,
			active: 0
		}
	};
	input = {
		x: 0,
		z: 0
	};
	time = 0;
	timeLeft;
	running = true;
	ended = false;
	endReason = null;
	/** World time when the round stopped (0 while it runs). */
	endedAt = 0;
	/** Cash paid for finishing early (already included in `cash`). */
	timeBonus = 0;
	/** The timer ran out and the round waits for the page's answer (the clock and everything else stands still). */
	awaitingOvertime = false;
	overtimeOffered = false;
	endDelay = 0;
	reachCheck = 0;
	/** Casual rounds: seconds catch-up has waited for the props the current size brought within reach. */
	catchUpWait = 0;
	/** Objects sorted by footprint, for reachableLeft. */
	bySize = [];
	/** Map props grouped by type, each sorted by footprint, for nextSnack. `i` skips built ones. */
	byType = null;
	cash = 0;
	helperCash = 0;
	eaten = 0;
	helperEaten = 0;
	biggest = null;
	combo = 0;
	comboTimer = 0;
	comboBest = 0;
	weightTotal = 0;
	weightEaten = 0;
	maxF = 1;
	levelsGained = 0;
	/** Count of built objects per type id, for the Town Book. (Field names kept from Snack Hole.) */
	eatenByType = /* @__PURE__ */ new Map();
	/** Golden props (for sparkles). */
	golden = [];
	goldEaten = 0;
	block;
	roundEvents;
	/** Road vehicles among the movers, in mover order, rebuilt each step: all senseTraffic looks at. */
	roads = [];
	constructor(map, cfg, opts = {}) {
		this.map = map;
		this.cfg = cfg;
		this.opts = opts;
		this.rng = new Rng(opts.seed ?? 12345);
		this.grid = new SpatialGrid(map.size, 8);
		this.block = blockMapFor(map);
		this.timeLeft = opts.demo ? Infinity : cfg.roundTime;
		for (const a of ABILITIES) this.abilities[a.id].cd = cfg.abilities[a.id].cooldown * (1 - a.startCharge);
		for (const s of map.spawns) {
			const o = this.initObj(s.type, s.scale, s.tint);
			o.x = s.x;
			o.z = s.z;
			o.rot = s.rot;
			o.w = o.f * o.f;
			this.weightTotal += o.w;
			this.maxF = Math.max(this.maxF, o.f);
			const mv = s.move;
			if (mv) {
				o.speed = mv.speed;
				o.flee = !!mv.flee;
				o.bob = this.rng.range(0, 10);
				if (mv.kind === "graph") {
					o.mv = 1;
					o.graph = mv.graph;
					o.lane = mv.lane;
					o.from = mv.from;
					o.to = mv.to;
					this.initGraphMover(o);
				} else {
					o.mv = 2;
					o.x0 = mv.x0;
					o.x1 = mv.x1;
					o.z0 = mv.z0;
					o.z1 = mv.z1;
					o.tx = o.x;
					o.tz = o.z;
					o.wait = this.rng.range(0, 2);
				}
				this.movers.push(o);
			} else this.grid.insert(o);
		}
		this.roundEvents = new RoundEvents(this);
		if (!opts.demo) this.roundEvents.setup();
		for (const o of this.objects) {
			if (o.gold || this.rng.next() >= cfg.goldChance) continue;
			this.makeGolden(o);
		}
		const main = new WHole();
		main.x = map.start.x;
		main.z = map.start.z;
		main.level = Math.min(cfg.startLevel, cfg.maxLevel);
		main.baseR = main.r = radiusForLevel(main.level);
		main.xp = xpForLevel(main.level) * SIZE$1.startXp;
		this.holes.push(main);
		for (let i = 0; i < cfg.helpers; i++) {
			const h = new WHole();
			const ang = i / Math.max(1, cfg.helpers) * Math.PI * 2 + .6;
			h.main = false;
			h.x = map.start.x + Math.cos(ang) * 14;
			h.z = map.start.z + Math.sin(ang) * 14;
			h.baseR = h.r = cfg.helperRadius;
			h.think = i * .1;
			this.holes.push(h);
		}
	}
	get main() {
		return this.holes[0];
	}
	/** Random event in progress, if any. */
	get eventId() {
		return this.roundEvents.current;
	}
	/** The event UFO while it is crossing the map. */
	get ufoFlying() {
		return this.roundEvents.ufoFlying;
	}
	/**
	* A new prop of `type`, appended to `objects` with its size, value and XP for this round. The
	* caller places it and sets weight and movement. Also used by RoundEvents for its props.
	*/
	initObj(type, scale, tint) {
		const t = typeId(type);
		const def = OBJECT_TYPES[t];
		const o = new WObj();
		o.id = this.objects.length;
		o.t = t;
		o.s = scale;
		o.tint = tint;
		o.f = footprintOf(def, scale);
		o.h = def.h * scale;
		o.baseY = o.y = def.hover ?? 0;
		o.value = baseValueOf(def, scale) * this.cfg.mapMul;
		o.xp = xpOf(def, scale);
		this.objects.push(o);
		return o;
	}
	/** Also used by RoundEvents for the UFO drops. */
	makeGolden(o) {
		o.gold = true;
		o.value *= GOLDEN.valueMul;
		this.golden.push(o);
	}
	get percentEaten() {
		return this.weightTotal > 0 ? this.weightEaten / this.weightTotal : 0;
	}
	get comboMultiplier() {
		return comboMult(this.combo, this.cfg.comboCap);
	}
	/** The main hole reached this map's max size and grows no more. */
	get atMaxSize() {
		return this.main.level >= this.cfg.maxLevel;
	}
	/** XP progress (0..1) toward the next size level; full at max size. */
	get levelProgress() {
		if (this.atMaxSize) return 1;
		return Math.min(1, this.main.xp / xpForLevel(this.main.level));
	}
	/**
	* What the main hole can still eat this round: the props that fit now, plus the ones that would
	* fit after growing on all of those (props are taken smallest first, so one pass reaches the
	* fixed point). While Mega Spout is active or will recharge before time runs out, the enlarged
	* mouth counts too. Dormant event props are not counted. `levels` is how many more size levels
	* that food is worth, `cash` what it would pay (before combo) and `weight` its share of map %.
	*/
	reachable() {
		if (this.bySize.length !== this.objects.length) this.bySize = [...this.objects].sort((a, b) => a.f - b.f);
		const mega = this.abilities.mega;
		const megaUsable = this.cfg.abilities.mega.level > 0 && (mega.active > 0 || mega.cd <= this.timeLeft);
		const mouth = SIZE$1.fit * (megaUsable ? megaScale(this.cfg.abilities.mega.level) : 1);
		const grow = {
			level: this.main.level,
			xp: this.main.xp
		};
		let r = radiusForLevel(grow.level);
		let fit = mouth * r;
		let need = xpForLevel(grow.level);
		let count = 0;
		let cash = 0;
		let weight = 0;
		for (const o of this.bySize) {
			if (o.state !== 0) continue;
			if (o.f > fit) break;
			count++;
			cash += o.value * this.cfg.cashMult;
			weight += o.w;
			grow.xp += o.xp * this.cfg.xpMult * frontierXpMult(o.f, r);
			if (grow.xp >= need && spendXp(grow, this.cfg.maxLevel)) {
				r = radiusForLevel(grow.level);
				fit = mouth * r;
				need = xpForLevel(grow.level);
			}
		}
		return {
			count,
			levels: grow.level - this.main.level,
			cash,
			weight
		};
	}
	reachableLeft() {
		return this.reachable().count;
	}
	/**
	* The next kind of prop the main hole grows into, for the HUD hint: among the prop types with
	* nothing the hole can eat right now, the smallest prop still on the map. Map spawns are scaled
	* per instance, so this goes by each prop's own footprint. Null once every type left has an
	* edible prop. Event props are left out. Cheap per frame: map props never come back once eaten,
	* so each type's cursor only moves forward.
	*/
	nextSnack() {
		if (!this.byType) {
			const groups = /* @__PURE__ */ new Map();
			for (const o of this.objects) {
				if (o.event) continue;
				const g = groups.get(o.t);
				if (g) g.push(o);
				else groups.set(o.t, [o]);
			}
			this.byType = [...groups.values()].map((objs) => ({
				objs: objs.sort((a, b) => a.f - b.f),
				i: 0
			}));
		}
		const fit = SIZE$1.fit * this.main.r;
		let next = null;
		for (const g of this.byType) {
			while (g.i < g.objs.length && g.objs[g.i].state !== 0) g.i++;
			const o = g.objs[g.i];
			if (o && o.f > fit && (!next || o.f < next.f)) next = o;
		}
		return next;
	}
	/**
	* "Town built!": nothing in reach is left to build (the name is kept from Snack Hole, where it
	* meant nothing left to eat). Crumbs the spout cannot grow on keep it going:
	* ending a round while something still fits reads as a bug to players, and quitting from the
	* pause menu is theirs to choose.
	*/
	snackedOut() {
		return this.reachable().count === 0;
	}
	abilityReady(id) {
		return this.cfg.abilities[id].level > 0 && this.abilities[id].cd <= 0 && this.running;
	}
	useAbility(id) {
		if (!this.abilityReady(id)) return false;
		const c = this.cfg.abilities[id];
		this.abilities[id].active = c.duration;
		this.abilities[id].cd = c.cooldown;
		this.events.push({
			k: "ability",
			id
		});
		return true;
	}
	/** Also used by RoundEvents for rush hour traffic. */
	initGraphMover(o) {
		const g = this.map.graphs[o.graph];
		const a = g.nodes[o.from];
		const b = g.nodes[o.to];
		const dx = b.x - a.x;
		const dz = b.z - a.z;
		const L = Math.hypot(dx, dz) || 1;
		o.x += -dz / L * o.lane;
		o.z += dx / L * o.lane;
		o.rot = Math.atan2(-dz, dx);
		o.sense = o.id % 10 * (SENSE_EVERY / 10);
		o.next = -1;
		this.setGraphTarget(o, 1);
	}
	setGraphTarget(o, phase) {
		const g = this.map.graphs[o.graph];
		const a = g.nodes[o.from];
		const b = g.nodes[o.to];
		const dx = b.x - a.x;
		const dz = b.z - a.z;
		const L = Math.hypot(dx, dz) || 1;
		const ux = dx / L;
		const uz = dz / L;
		const rx = -uz;
		const rz = ux;
		const c = Math.min(Math.abs(o.lane), L * .3);
		o.phase = phase;
		if (phase === 0) {
			o.tx = a.x + rx * o.lane + ux * c;
			o.tz = a.z + rz * o.lane + uz * c;
		} else {
			o.tx = b.x + rx * o.lane - ux * c;
			o.tz = b.z + rz * o.lane - uz * c;
		}
	}
	advanceGraph(o) {
		if (o.phase === 0) {
			this.setGraphTarget(o, 1);
			return;
		}
		const next = o.next >= 0 ? o.next : this.pickNext(o);
		o.next = -1;
		o.from = o.to;
		o.to = next;
		this.setGraphTarget(o, 0);
	}
	/** The node a graph mover heads for after the one it drives to. */
	pickNext(o) {
		const adj = this.map.graphs[o.graph].adj[o.to];
		let next = o.from;
		if (adj.length > 1) for (let tries = 0; tries < 6; tries++) {
			next = adj[Math.floor(this.rng.next() * adj.length)];
			if (next !== o.from) break;
		}
		else if (adj.length === 1) next = adj[0];
		return next;
	}
	/** True where a wanderer may not walk: inside a built (or rising) solid prop or a pond. */
	blocked(x, z) {
		const b = this.block;
		const i = Math.floor(x + b.half);
		const j = Math.floor(z + b.half);
		if (i < 0 || j < 0 || i >= b.n || j >= b.n) return false;
		const v = b.cells[i + j * b.n];
		if (v === 0) return false;
		if (v < 0) return true;
		const st = this.objects[v - 1].state;
		return st === 2 || st === 1;
	}
	moveToward(o, speed, dt, avoid = false) {
		const dx = o.tx - o.x;
		const dz = o.tz - o.z;
		const d = Math.hypot(dx, dz);
		const step = speed * dt;
		if (d <= step || d < 1e-4) {
			if (avoid && this.blocked(o.tx, o.tz)) return MOVE_BLOCKED;
			o.x = o.tx;
			o.z = o.tz;
			return MOVE_ARRIVED;
		}
		const nx = o.x + dx / d * step;
		const nz = o.z + dz / d * step;
		if (avoid && this.blocked(nx, nz) && !this.blocked(o.x, o.z)) return MOVE_BLOCKED;
		o.x = nx;
		o.z = nz;
		o.rot = lerpAngle(o.rot, Math.atan2(-dz, dx), 1 - Math.exp(-10 * dt));
		return MOVE_FREE;
	}
	/** Next wander target inside the mover's area, preferring spots outside solid props. */
	pickWanderTarget(o) {
		const span = 10;
		for (let tries = 0; tries < 6; tries++) {
			o.tx = Math.min(o.x1, Math.max(o.x0, o.x + this.rng.range(-10, span)));
			o.tz = Math.min(o.z1, Math.max(o.z0, o.z + this.rng.range(-10, span)));
			if (!this.blocked(o.tx, o.tz) && !this.blocked((o.x + o.tx) / 2, (o.z + o.tz) / 2)) return;
		}
	}
	updateMover(o, dt) {
		if (o.mv === 3) {
			this.roundEvents.updateRunner(o, dt);
			return;
		}
		if (o.state !== 2) return;
		if (o.wait > 0) {
			o.wait -= dt;
			return;
		}
		o.bob += dt * (4 + o.speed * 3);
		if (o.mv === 1) {
			let speed = o.speed;
			if (!o.flee) {
				if (o.phase === 1 && o.next < 0) o.next = this.pickNext(o);
				o.sense -= dt;
				if (o.sense <= 0) {
					o.sense = SENSE_EVERY;
					senseTraffic(o, this.roads, this.map.graphs);
				}
				speed *= o.brake;
			}
			if (this.moveToward(o, speed, dt) === MOVE_ARRIVED) this.advanceGraph(o);
		} else {
			const res = this.moveToward(o, o.speed, dt, true);
			if (res !== MOVE_FREE) {
				o.wait = res === MOVE_BLOCKED ? this.rng.range(.1, .5) : this.rng.range(.4, 3);
				this.pickWanderTarget(o);
			}
		}
		o.dirty = true;
	}
	clampToMap(o) {
		const h = this.map.half - .5;
		if (o.x < -h) o.x = -h;
		else if (o.x > h) o.x = h;
		if (o.z < -h) o.z = -h;
		else if (o.z > h) o.z = h;
	}
	moveMain(dt) {
		const h = this.main;
		const dash = this.abilities.dash.active > 0;
		let ix = this.input.x;
		let iz = this.input.z;
		if (!this.running) ix = iz = 0;
		const mag = Math.hypot(ix, iz);
		if (mag > 1) {
			ix /= mag;
			iz /= mag;
		}
		let speed = holeSpeed(h.baseR, this.cfg.speedMult);
		if (dash) {
			speed *= ABILITY_LEVEL.dashSpeed;
			if (mag < .2) {
				const v = Math.hypot(h.vx, h.vz);
				if (v > .01) {
					ix = h.vx / v;
					iz = h.vz / v;
				}
			} else {
				ix /= Math.max(mag, 1e-6);
				iz /= Math.max(mag, 1e-6);
			}
		}
		const k = 1 - Math.exp(-(dash ? 14 : 9) * dt);
		h.vx += (ix * speed - h.vx) * k;
		h.vz += (iz * speed - h.vz) * k;
		h.x += h.vx * dt;
		h.z += h.vz * dt;
		this.clampToMap(h);
	}
	findHelperTarget(h) {
		const fit = SIZE$1.fit * h.r;
		let best = null;
		let bestD = Infinity;
		const visit = (o) => {
			if (o.state !== 0 || o.f > fit) return;
			const d = (o.x - h.x) ** 2 + (o.z - h.z) ** 2;
			if (d < bestD) {
				bestD = d;
				best = o;
			}
		};
		this.grid.query(h.x, h.z, 24, visit);
		for (const o of this.movers) if (Math.abs(o.x - h.x) < 24 && Math.abs(o.z - h.z) < 24) visit(o);
		return best;
	}
	moveHelper(h, dt) {
		h.think -= dt;
		if (h.think <= 0 || h.target && h.target.state !== 0) {
			h.think = .5 + this.rng.next() * .3;
			h.target = this.findHelperTarget(h);
			if (!h.target) {
				const H = this.map.half - 10;
				h.tx = Math.max(-H, Math.min(H, h.x + this.rng.range(-40, 40)));
				h.tz = Math.max(-H, Math.min(H, h.z + this.rng.range(-40, 40)));
			}
		}
		const tx = h.target ? h.target.x : h.tx;
		const tz = h.target ? h.target.z : h.tz;
		const dx = tx - h.x;
		const dz = tz - h.z;
		const d = Math.hypot(dx, dz);
		const speed = HELPERS.speed * this.cfg.helperSpeedMult * (1 + .4 * h.r) * (this.running ? 1 : 0);
		const k = 1 - Math.exp(-5 * dt);
		const ix = d > .05 ? dx / d : 0;
		const iz = d > .05 ? dz / d : 0;
		h.vx += (ix * speed - h.vx) * k;
		h.vz += (iz * speed - h.vz) * k;
		h.x += h.vx * dt;
		h.z += h.vz * dt;
		this.clampToMap(h);
	}
	processHole(hi) {
		const H = this.holes[hi];
		const R = H.r;
		const fit = SIZE$1.fit * R;
		let spray = 0;
		if (H.main) {
			const vortex = this.abilities.vortex;
			let frac = magnetRangeFrac(this.cfg.magnetLevel);
			if (vortex.active > 0) {
				const into = this.cfg.abilities.vortex.duration - vortex.active;
				frac += ABILITY_LEVEL.vortexRange * Math.min(1, Math.max(.15, into / .6));
			}
			spray = H.baseR * frac;
		}
		const wobR = H.main ? Math.min(this.maxF, 2.5 * R + 6) * .8 : 0;
		const qr = R + Math.max(spray, wobR);
		const visit = (o) => {
			if (o.state !== 0) return;
			const dx = o.x - H.x;
			const dz = o.z - H.z;
			const d2 = dx * dx + dz * dz;
			if (o.f <= fit) {
				const inner = R - .25 * o.f + spray;
				if (d2 < inner * inner) this.build(o, hi, dx, dz);
			} else if (H.main) {
				const reach = R + o.f * .7;
				if (d2 < reach * reach) {
					const w = Math.min(1, 1.3 - Math.sqrt(d2) / reach);
					if (w > o.wob) o.wob = w;
					o.dirty = true;
				}
			}
		};
		this.grid.query(H.x, H.z, qr, visit);
		const movers = this.movers;
		for (let i = movers.length - 1; i >= 0; i--) {
			const o = movers[i];
			if (Math.abs(o.x - H.x) < qr + o.f && Math.abs(o.z - H.z) < qr + o.f) visit(o);
		}
	}
	/**
	* Snack Hole's swallow turned round: the plot starts to rise (RISING, then BUILT in
	* updateRising) and pays exactly what swallowing it paid: cash, XP, combo, golden x10, the
	* helper share, map % and the Town Book count. It stays in the grid and the mover list (a built
	* mover starts on its path), but only plots are ever built, so it is never built twice.
	*/
	build(o, hi, dx, dz) {
		o.state = 1;
		o.hole = hi;
		o.ox = dx;
		o.oz = dz;
		o.ft = 0;
		o.vy = 0;
		o.tilt = 0;
		o.wob = 0;
		o.y = o.baseY - o.h - .2;
		this.rising.push(o);
		o.dirty = true;
		this.weightEaten += o.w;
		this.eatenByType.set(o.t, (this.eatenByType.get(o.t) ?? 0) + 1);
		if (o.gold) this.goldEaten++;
		const H = this.holes[hi];
		let cash;
		if (H.main) {
			this.eaten++;
			this.combo = this.comboTimer > 0 ? this.combo + 1 : 1;
			this.comboTimer = this.cfg.comboWindow;
			if (this.combo > this.comboBest) this.comboBest = this.combo;
			cash = o.value * this.cfg.cashMult * comboMult(this.combo, this.cfg.comboCap);
			if (!this.biggest || o.f > this.biggest.f) this.biggest = o;
			this.gainXp(o.xp * this.cfg.xpMult * frontierXpMult(o.f, H.baseR));
		} else {
			this.helperEaten++;
			cash = o.value * this.cfg.cashMult * HELPERS.roundCashShare;
			this.helperCash += cash;
		}
		this.cash += cash;
		this.events.push({
			k: "build",
			o,
			hole: hi,
			cash,
			combo: H.main ? this.combo : 0
		});
	}
	gainXp(xp) {
		if (this.atMaxSize) return;
		const h = this.main;
		const from = h.level;
		h.xp += xp;
		if (!spendXp(h, this.cfg.maxLevel)) return;
		for (let l = from + 1; l <= h.level; l++) this.events.push({
			k: "level",
			level: l
		});
		this.levelsGained += h.level - from;
		h.baseR = radiusForLevel(h.level);
	}
	/**
	* A casual round is due a free level when what fits cannot pay for one and a map prop is still
	* too big to fit. While props the current size brought within reach are left, it first waits up
	* to TOUR.catchUpPatience seconds for the player to eat them: each new tier gets its turn, a
	* landmark nobody has found holds the hole back no longer than that, and once everything fits the
	* hole stops growing. Event props come and go, so they are left out.
	*/
	catchUpDue() {
		if (this.atMaxSize || this.reachable().levels > 0) {
			this.catchUpWait = 0;
			return false;
		}
		const fit = SIZE$1.fit * radiusForLevel(this.main.level);
		const fitBefore = SIZE$1.fit * radiusForLevel(this.main.level - 1);
		let tooBig = false;
		let tierLeft = false;
		for (const o of this.objects) {
			if (o.state !== 0 || o.event) continue;
			if (o.f > fit) tooBig = true;
			else if (o.f > fitBefore) tierLeft = true;
		}
		if (tooBig && tierLeft) {
			this.catchUpWait += ROUND_END.checkEvery;
			if (this.catchUpWait < TOUR.catchUpPatience) return false;
		}
		this.catchUpWait = 0;
		return tooBig;
	}
	/** One free size level for a casual round where nothing left can grow the hole. */
	catchUp() {
		const h = this.main;
		this.events.push({ k: "catchUp" });
		h.xp = Math.max(h.xp, xpForLevel(h.level));
		this.gainXp(0);
	}
	/** Rising buildings: up out of the ground over RISE_TIME with a small overshoot, then BUILT. */
	updateRising(dt) {
		const f = this.rising;
		for (let i = f.length - 1; i >= 0; i--) {
			const o = f[i];
			if (o.state !== 1) {
				f[i] = f[f.length - 1];
				f.pop();
				continue;
			}
			o.ft += dt;
			const t = Math.min(1, o.ft / RISE_TIME);
			const c1 = 1.2;
			const u = t - 1;
			const e = 1 + 2.2 * u * u * u + c1 * u * u;
			o.y = o.baseY + (e - 1) * (o.h + .2);
			o.dirty = true;
			if (t >= 1) {
				o.y = o.baseY;
				o.state = 2;
				f[i] = f[f.length - 1];
				f.pop();
			}
		}
	}
	/** The player ended the round from the pause menu: it stops now, with no overtime question. */
	endNow() {
		this.overtimeOffered = true;
		this.timeLeft = 0;
	}
	/** The page's answer to the overtime question: a right answer adds 10 s, anything else lets the round end. */
	resolveOvertime(extend) {
		if (!this.awaitingOvertime) return;
		this.awaitingOvertime = false;
		if (extend) this.timeLeft = 10;
	}
	step(dt) {
		if (this.awaitingOvertime) return;
		this.time += dt;
		if (this.running && !this.opts.demo) {
			const before = Math.ceil(this.timeLeft);
			this.timeLeft -= dt;
			const after = Math.ceil(this.timeLeft);
			if (after < before && after <= 5 && after >= 1) this.events.push({
				k: "tick",
				s: after
			});
			const cleared = this.weightEaten >= this.weightTotal * MAP_CLEARED_FRACTION;
			let snackedOut = false;
			if (!cleared && this.timeLeft > 0) {
				this.reachCheck -= dt;
				if (this.reachCheck <= 0) {
					this.reachCheck = ROUND_END.checkEvery;
					if (this.cfg.casual) {
						if (this.catchUpDue()) this.catchUp();
					} else if (!this.roundEvents.current && this.snackedOut() && !this.roundEvents.hurry()) snackedOut = true;
				}
			}
			let timeUp = this.timeLeft <= 0;
			if (timeUp && !cleared && !snackedOut && this.opts.offerOvertime && !this.cfg.casual && !this.overtimeOffered && this.reachable().count > 0) {
				this.overtimeOffered = true;
				this.awaitingOvertime = true;
				this.timeLeft = 0;
				timeUp = false;
			}
			if (timeUp || cleared || snackedOut) {
				this.timeLeft = Math.max(0, this.timeLeft);
				this.running = false;
				this.endedAt = this.time;
				this.endReason = cleared ? "cleared" : snackedOut ? "snackedOut" : "timeUp";
				const bonusFrac = this.endReason === "timeUp" ? 0 : timeBonusFrac(this.timeLeft);
				this.timeBonus = this.cash * bonusFrac;
				this.cash += this.timeBonus;
				this.endDelay = cleared ? 2.4 : ROUND_END.endDelay;
				this.events.push(snackedOut ? {
					k: "snackedOut",
					bonusFrac
				} : { k: cleared ? "cleared" : "timeUp" });
				if (this.combo > 0) this.events.push({
					k: "comboEnd",
					n: this.combo
				});
				this.combo = 0;
				this.comboTimer = 0;
			}
		} else if (!this.running && !this.ended) {
			this.endDelay -= dt;
			if (this.endDelay <= 0 && this.rising.length === 0) {
				this.ended = true;
				this.events.push({ k: "end" });
			}
		}
		for (const id of [
			"dash",
			"vortex",
			"mega"
		]) {
			const a = this.abilities[id];
			if (a.cd > 0) a.cd -= dt;
			if (a.active > 0) a.active -= dt;
		}
		this.moveMain(dt);
		for (let i = 1; i < this.holes.length; i++) this.moveHelper(this.holes[i], dt);
		const mega = this.abilities.mega.active > 0 ? megaScale(this.cfg.abilities.mega.level) : 1;
		const kr = 1 - Math.exp(-5 * dt);
		const main = this.main;
		main.r += (main.baseR * mega - main.r) * kr;
		const movers = this.movers;
		const roads = this.roads;
		roads.length = 0;
		for (let i = 0; i < movers.length; i++) if (movers[i].mv === 1 && !movers[i].flee) roads.push(movers[i]);
		for (let i = 0; i < movers.length; i++) this.updateMover(movers[i], dt);
		this.roundEvents.update(dt);
		if (this.running) for (let i = 0; i < this.holes.length; i++) this.processHole(i);
		this.updateRising(dt);
		if (this.comboTimer > 0) {
			this.comboTimer -= dt;
			if (this.comboTimer <= 0) {
				this.events.push({
					k: "comboEnd",
					n: this.combo
				});
				this.combo = 0;
			}
		}
	}
};
//#endregion
//#region src/games/spout/town/core/bot.ts
/**
* Greedy steering used by the balance simulation and the hub attract mode:
* chase the buildable plot nearby with the most size XP per distance, otherwise roam. Map goals are
* sizes, so chasing growth is the faster way forward: chasing cash instead reached Moon Base
* 10-15% later in the balance sim.
*/
var Bot = class {
	skill;
	opts;
	think = 0;
	target = null;
	roamX = 0;
	roamZ = 0;
	cands = [];
	vals = [];
	constructor(skill = 1, opts = {}) {
		this.skill = skill;
		this.opts = opts;
	}
	steer(world, dt) {
		const h = world.main;
		const rng = this.opts.rng ?? world.rng;
		this.think -= dt;
		if (this.think <= 0 || !this.target || this.target.state !== 0 || this.target.f > SIZE$1.fit * h.r) {
			this.think = .3 / this.skill;
			this.target = this.pick(world, rng);
			if (!this.target) {
				const H = world.map.half * .8;
				this.roamX = (rng.next() * 2 - 1) * H;
				this.roamZ = (rng.next() * 2 - 1) * H;
			}
		}
		const tx = this.target ? this.target.x : this.roamX;
		const tz = this.target ? this.target.z : this.roamZ;
		const dx = tx - h.x;
		const dz = tz - h.z;
		const d = Math.hypot(dx, dz);
		if (d < .05) return {
			x: 0,
			z: 0
		};
		return {
			x: dx / d,
			z: dz / d
		};
	}
	pick(world, rng) {
		const h = world.main;
		const fit = SIZE$1.fit * h.r;
		const search = 10 + 5 * h.r;
		const over = h.r * 1.5 + 2;
		const cluster = this.opts.cluster ?? 0;
		let best = null;
		let bestScore = 0;
		const cands = this.cands;
		const vals = this.vals;
		cands.length = 0;
		vals.length = 0;
		const consider = (o) => {
			if (o.state !== 0 || o.f > fit) return;
			const v = o.xp * frontierXpMult(o.f, h.baseR) + .01;
			if (cluster > 0) {
				cands.push(o);
				vals.push(v);
				return;
			}
			const score = v / (Math.hypot(o.x - h.x, o.z - h.z) + over);
			if (score > bestScore) {
				bestScore = score;
				best = o;
			}
		};
		world.grid.query(h.x, h.z, search, consider);
		for (const o of world.movers) if (Math.abs(o.x - h.x) < search && Math.abs(o.z - h.z) < search) consider(o);
		if (cluster > 0) {
			const r2 = (cluster * h.r) ** 2;
			for (let i = 0; i < cands.length; i++) {
				const a = cands[i];
				let sum = 0;
				for (let j = 0; j < cands.length; j++) {
					const dx = a.x - cands[j].x;
					const dz = a.z - cands[j].z;
					if (dx * dx + dz * dz <= r2) sum += vals[j];
				}
				const score = sum / (Math.hypot(a.x - h.x, a.z - h.z) + over);
				if (score > bestScore) {
					bestScore = score;
					best = a;
				}
			}
		}
		if (best) return best;
		let bestD = Infinity;
		const objs = world.objects;
		for (let i = 0; i < 80; i++) {
			const o = objs[Math.floor(rng.next() * objs.length)];
			if (o.state !== 0 || o.f > fit) continue;
			const d = Math.hypot(o.x - h.x, o.z - h.z);
			if (d < bestD) {
				bestD = d;
				best = o;
			}
		}
		return best;
	}
};
//#endregion
//#region src/games/spout/town/core/format.ts
var SUFFIXES = [
	"",
	"K",
	"M",
	"B",
	"T",
	"Qa",
	"Qi"
];
var useScientific = false;
function setScientific(on) {
	useScientific = on;
}
function sig3(m) {
	if (m < 10) return m.toFixed(2);
	if (m < 100) return m.toFixed(1);
	return m.toFixed(0);
}
/**
* Formats a number for display: 999, 1.23K, 45.6M, 7.89B ... Qi, then scientific (1.23e21).
* Values below 1000 are floored to whole numbers.
*/
function formatNumber(n, sci = useScientific) {
	if (!Number.isFinite(n)) return n > 0 ? "∞" : "-∞";
	if (n < 0) return "-" + formatNumber(-n, sci);
	if (n < 1e3) return Math.floor(n).toString();
	let exp = Math.floor(Math.log10(n));
	if (sci || exp >= SUFFIXES.length * 3) {
		let m = n / Math.pow(10, exp);
		if (Number(m.toFixed(2)) >= 10) {
			m /= 10;
			exp += 1;
		}
		return `${m.toFixed(2)}e${exp}`;
	}
	let tier = Math.floor(exp / 3);
	let m = n / Math.pow(1e3, tier);
	let s = sig3(m);
	if (Number(s) >= 1e3) {
		tier += 1;
		if (tier >= SUFFIXES.length) return formatNumber(n, true);
		m = n / Math.pow(1e3, tier);
		s = sig3(m);
	}
	return s + SUFFIXES[tier];
}
/** Like formatNumber but keeps decimals for small values (rates such as 0.42/s). */
function formatRate(n, sci = useScientific) {
	if (Number.isFinite(n) && n >= 0 && n < 100) {
		if (n === 0) return "0";
		return n < 10 ? n.toFixed(2) : n.toFixed(1);
	}
	return formatNumber(n, sci);
}
function formatCash(n) {
	return "$" + formatNumber(n);
}
/** 65 -> "1:05", 3725 -> "1h 02m". */
function formatDuration(seconds) {
	const s = Math.max(0, Math.floor(seconds));
	if (s >= 3600) return `${Math.floor(s / 3600)}h ${Math.floor(s % 3600 / 60).toString().padStart(2, "0")}m`;
	return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
}
function formatPercent(frac, digits = 1) {
	const p = Math.max(0, frac) * 100;
	if (p >= 99.95 && p < 100) return 99.9.toFixed(digits) + "%";
	return p.toFixed(digits) + "%";
}
//#endregion
//#region src/games/spout/town/core/round.ts
function summarizeRound(w) {
	return {
		mapId: w.cfg.mapId,
		cash: w.cash,
		eaten: w.eaten + w.helperEaten,
		comboBest: w.comboBest,
		level: w.main.level,
		percentEaten: w.percentEaten,
		biggest: w.biggest,
		eatenByType: w.eatenByType,
		time: w.endedAt || w.time
	};
}
/**
* Books a finished round into the save: cash, stats and records, Gulpedia counts, the map's best
* share and size, recent income, and any maps it unlocks. Achievements are left to the caller.
*/
function settleRound(s, r) {
	const total = r.cash;
	earn(s, total);
	const st = s.stats;
	st.rounds += 1;
	st.totalEaten += r.eaten;
	const bestCombo = r.comboBest > st.bestCombo && st.rounds > 1 && r.comboBest >= 5;
	st.bestCombo = Math.max(st.bestCombo, r.comboBest);
	st.bestLevel = Math.max(st.bestLevel, r.level + 1);
	const bestRound = total > st.bestRoundCash && st.rounds > 1;
	st.bestRoundCash = Math.max(st.bestRoundCash, total);
	if (r.biggest && r.biggest.f > st.biggestF) {
		st.biggestF = r.biggest.f;
		st.biggestType = OBJECT_TYPES[r.biggest.t].id;
	}
	const discovered = [];
	for (const [t, n] of r.eatenByType) {
		const id = OBJECT_TYPES[t].id;
		if (!s.gulpedia[id]) discovered.push(t);
		s.gulpedia[id] = (s.gulpedia[id] ?? 0) + n;
	}
	const { mapId, percentEaten: pct } = r;
	const bestPercent = pct > s.mapBest[mapId] + 1e-6 && s.mapBest[mapId] > 0 && pct >= .001;
	s.mapBest[mapId] = Math.max(s.mapBest[mapId], pct);
	const cleared = pct >= MAP_CLEARED_FRACTION;
	const completed = cleared && !s.map100[mapId];
	if (completed) s.map100[mapId] = true;
	noteRound(s, mapId, r.level, total);
	const unlockedMaps = unlockMaps(s);
	for (const id of unlockedMaps) s.selectedMap = id;
	return {
		total,
		bestCombo,
		bestRound,
		bestPercent,
		cleared,
		completed,
		discovered,
		unlockedMaps
	};
}
//#endregion
//#region src/games/spout/town/core/tour.ts
/**
* Casual Tour: the maps in order with the base hole and no timer, cash or shop (TOUR in
* config/balance.ts). Progress lives in `save.tour` and touches nothing else in the save.
*/
/** Size level (0-based) the hole starts at on a Tour map. */
function tourStartLevel(mapId) {
	return mapId === MAPS$1[0].id ? 0 : Math.min(TOUR.entryLevel, mapMaxLevel(mapId));
}
function nextTourMap(mapId) {
	return MAPS$1[MAPS$1.findIndex((m) => m.id === mapId) + 1];
}
/** A Tour round: the base hole (no upgrades, abilities, helpers or golden props), no timer, no cash. */
function tourRoundConfig(mapId) {
	return {
		...buildRoundConfig(defaultSave(0), mapId),
		casual: true,
		roundTime: Infinity,
		startLevel: tourStartLevel(mapId),
		xpMult: 1,
		magnetLevel: TOUR.magnetLevel,
		cashMult: 0,
		goldChance: 0
	};
}
/** Why a Tour map is still closed, or null once it is open. */
function tourLockReason(save, id) {
	if (save.tour.maps[id]) return null;
	const prev = MAPS$1[MAPS$1.findIndex((m) => m.id === id) - 1];
	return `Reach size ${prev.goal + 1} on ${prev.name}`;
}
/**
* Opens the map after `mapId` once `level` reaches its goal, and selects it for the next PLAY;
* returns it when it was closed until now.
*/
function openNextTourMap(save, mapId, level) {
	const next = nextTourMap(mapId);
	if (!next || save.tour.maps[next.id] || level < mapDef(mapId).goal) return null;
	save.tour.maps[next.id] = true;
	save.tour.selectedMap = next.id;
	return next.id;
}
/** Every Tour map's goal is reached: the Tour is complete. */
function tourComplete(save) {
	return MAPS$1.every((m) => save.tour.bestLevel[m.id] >= m.goal);
}
/** Stars across every Tour map. */
function tourStarTotal(save) {
	return MAPS$1.reduce((n, m) => n + tourStars(save, m.id), 0);
}
/** Stars on a Tour map: goal reached, map cleared, cleared within par. */
function tourStars(save, id) {
	const t = save.tour;
	const clear = t.bestClear[id];
	return (t.bestLevel[id] >= mapDef(id).goal ? 1 : 0) + (clear > 0 ? 1 : 0) + (clear > 0 && clear <= TOUR.par[id] ? 1 : 0);
}
/** Books a finished Tour round into `save.tour`: records, clear time and the next map. */
function settleTour(save, r) {
	const t = save.tour;
	const id = r.mapId;
	const starsBefore = tourStars(save, id);
	const finishedBefore = tourComplete(save);
	const allBefore = tourStarTotal(save);
	const played = t.bestPct[id] > 0;
	const cleared = r.percentEaten >= MAP_CLEARED_FRACTION;
	const bestLevel = played && r.level > t.bestLevel[id];
	const bestPercent = played && r.percentEaten > t.bestPct[id] + 1e-6;
	const bestTime = cleared && t.bestClear[id] > 0 && r.time < t.bestClear[id];
	t.bestLevel[id] = Math.max(t.bestLevel[id], r.level);
	t.bestPct[id] = Math.max(t.bestPct[id], r.percentEaten);
	if (cleared && (t.bestClear[id] === 0 || r.time < t.bestClear[id])) t.bestClear[id] = r.time;
	const opened = openNextTourMap(save, id, r.level);
	const allStars = MAPS$1.length * 3;
	return {
		cleared,
		starsBefore,
		stars: tourStars(save, id),
		bestLevel,
		bestPercent,
		bestTime,
		opened,
		finished: !finishedBefore && tourComplete(save),
		perfect: allBefore < allStars && tourStarTotal(save) === allStars
	};
}
//#endregion
//#region src/games/spout/town/persistence.ts
/** How long a change waits before the save text is handed to the page (a flush sends it sooner). */
var SAVE_DELAY_MS = 2e3;
/**
* Where the save lives: the page keeps it (the `savedText` given to startSpoutTown and the `hooks.save` calls).
* Changes are handed over about 2 s after the last one, and at once on a flush (round end, pagehide, destroy).
*/
var SaveStore = class {
	sink;
	timer = 0;
	dirty = null;
	lastText = null;
	constructor(sink) {
		this.sink = sink;
	}
	/** The save in `text`; null or text the game cannot read gives a new save. Plain save JSON or its base64 form both load. */
	load(text) {
		if (!text) return defaultSave();
		try {
			const save = parseSave(text) ?? parseSave(decodeSaveText(text));
			if (save) return save;
		} catch {}
		return defaultSave();
	}
	/** Marks `save` changed: its text goes to the page after a short wait. */
	write(save) {
		this.dirty = save;
		if (!this.timer) this.timer = window.setTimeout(() => this.flush(), SAVE_DELAY_MS);
	}
	/** Hands over any waiting change now. */
	flush() {
		window.clearTimeout(this.timer);
		this.timer = 0;
		const save = this.dirty;
		if (!save) return;
		this.dirty = null;
		const text = serialize(save);
		if (text === this.lastText) return;
		this.lastText = text;
		this.sink(text);
	}
	/** Flushes, and stops the timer. */
	dispose() {
		this.flush();
	}
};
//#endregion
//#region src/games/spout/town/render/dashTrail.ts
var POOL = 18;
/**
* Dash visuals on the ground: glowing rim "after-images" left behind while dashing (a comet
* tail of rings) and a fast shockwave ring when the dash starts.
*/
var DashTrail = class {
	group = new Group();
	echoes = [];
	next = 0;
	spawn = 0;
	lastX = 0;
	lastZ = 0;
	constructor() {
		const geo = new RingGeometry(.88, 1, 56);
		geo.rotateX(-Math.PI / 2);
		for (let i = 0; i < POOL; i++) {
			const mat = new MeshBasicMaterial({
				color: 16777215,
				transparent: true,
				opacity: 0,
				depthWrite: false,
				blending: 2,
				polygonOffset: true,
				polygonOffsetFactor: -3,
				polygonOffsetUnits: -3
			});
			const mesh = new Mesh(geo, mat);
			mesh.visible = false;
			mesh.renderOrder = 2;
			this.group.add(mesh);
			this.echoes.push({
				mesh,
				mat,
				life: 0,
				max: 1,
				r0: 1,
				r1: 1,
				peak: 1
			});
		}
	}
	emit(x, z, r0, r1, life, peak, color) {
		const e = this.echoes[this.next];
		this.next = (this.next + 1) % POOL;
		e.mesh.position.set(x, .035, z);
		e.mesh.visible = true;
		e.mat.color.set(color);
		e.life = e.max = life;
		e.r0 = r0;
		e.r1 = r1;
		e.peak = peak;
	}
	/** Expanding ring when the dash kicks in. */
	shockwave(x, z, r, color) {
		this.emit(x, z, r, r * 2.6 + 2, .45, 1, color);
		this.emit(x, z, r * .9, r * 1.8 + 1, .3, .8, "#ffffff");
	}
	update(dt, x, z, r, dashing, color) {
		if (dashing) {
			this.spawn -= dt;
			const moved = Math.hypot(x - this.lastX, z - this.lastZ);
			if (this.spawn <= 0 || moved > r * .5) {
				this.spawn = .04;
				this.lastX = x;
				this.lastZ = z;
				this.emit(x, z, r, r * 1.08, .42, .75, color);
			}
		} else {
			this.lastX = x;
			this.lastZ = z;
		}
		for (const e of this.echoes) {
			if (e.life <= 0) continue;
			e.life -= dt;
			if (e.life <= 0) {
				e.mesh.visible = false;
				continue;
			}
			const t = 1 - e.life / e.max;
			const s = e.r0 + (e.r1 - e.r0) * (1 - (1 - t) * (1 - t));
			e.mesh.scale.set(s, 1, s);
			e.mat.opacity = e.peak * (1 - t) * (1 - t);
		}
	}
};
/** Shared uniforms: every ground material discards fragments inside these circles. */
var holeUniforms = {
	uHoles: { value: Array.from({ length: 8 }, () => new Vector4(0, 0, 0, 0)) },
	uHoleCount: { value: 0 },
	uFadeDepth: { value: 3 },
	/** Seconds, for animated prop effects (golden glint). */
	uTime: { value: 0 }
};
var CUT_FRAG = `
  for (int i = 0; i < 8; i++) {
    if (i >= uHoleCount) break;
    vec2 hd = vHHWorld.xz - uHoles[i].xy;
    if (dot(hd, hd) < uHoles[i].z * uHoles[i].z) discard;
  }
`;
/** Patches a ground material so it is cut open wherever a hole is. */
function applyHoleCut(mat) {
	mat.onBeforeCompile = (shader) => {
		shader.uniforms.uHoles = holeUniforms.uHoles;
		shader.uniforms.uHoleCount = holeUniforms.uHoleCount;
		shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vHHWorld;").replace("#include <project_vertex>", "#include <project_vertex>\nvHHWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;");
		shader.fragmentShader = shader.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vHHWorld;\nuniform vec4 uHoles[8];\nuniform int uHoleCount;`).replace("void main() {", "void main() {\n" + CUT_FRAG);
	};
	mat.customProgramCacheKey = () => "holecut";
}
/**
* Material for all props: flat-shaded Lambert with vertex colours, per-instance tint applied
* only to parts flagged `tintable`, and darkening as things sink into a hole. `gold` makes the
* golden-prop variant (whole prop gold with a moving glint).
*/
function createPropMaterial(gold = false) {
	const mat = new MeshLambertMaterial({
		vertexColors: true,
		flatShading: true
	});
	patchPropShader(mat, gold ? "prop-gold" : "prop", { gold: gold ? { value: 1 } : void 0 });
	return mat;
}
/**
* See-through version of the prop material for a single (non-instanced) prop that blocks the
* view of the hole. Tint comes from a uniform instead of the instance colour; draw it after a
* depth-only pass of the same mesh so only its front surface blends.
*/
function createGhostMaterial() {
	const mat = new MeshLambertMaterial({
		vertexColors: true,
		flatShading: true,
		transparent: true,
		depthWrite: false
	});
	const tint = new Color(1, 1, 1);
	const gold = { value: 0 };
	patchPropShader(mat, "ghost", {
		tint,
		gold
	});
	return {
		mat,
		tint,
		gold
	};
}
/**
* Faint see-through ghost of an unbuilt plot (Spout Town). One instanced mesh per prop type: the
* instance colour is the plot's fit hint (green, pale or grey; gold for golden plots) and tints
* the whole prop, lit a little from within so it reads as a hologram of what will go there.
*/
function createPlotMaterial() {
	const mat = new MeshLambertMaterial({
		vertexColors: true,
		flatShading: true,
		transparent: true,
		opacity: 1,
		depthWrite: false
	});
	mat.onBeforeCompile = (shader) => {
		shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying float vPlotA;").replace("#include <color_vertex>", `
  vPlotA = 0.35;
#if defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
  vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR
  vColor.rgb = color;
#endif
#ifdef USE_INSTANCING_COLOR
  vColor.rgb = mix( vColor.rgb, instanceColor.rgb, 0.65 );
  // Grey (too big) ghosts are only a faint hint; coloured ones (fits, next, golden) show more.
  float plotSat = max( instanceColor.r, max( instanceColor.g, instanceColor.b ) ) - min( instanceColor.r, min( instanceColor.g, instanceColor.b ) );
  vPlotA = mix( 0.12, 0.5, smoothstep( 0.08, 0.5, plotSat ) );
#endif
`);
		shader.fragmentShader = shader.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vPlotA;").replace("#include <color_fragment>", "#include <color_fragment>\n  diffuseColor.a *= vPlotA;").replace("#include <opaque_fragment>", "outgoingLight = outgoingLight * 0.75 + vColor.rgb * 0.45;\n#include <opaque_fragment>");
	};
	mat.customProgramCacheKey = () => "plot";
	return mat;
}
function patchPropShader(mat, key, opts) {
	const { tint, gold } = opts;
	mat.onBeforeCompile = (shader) => {
		shader.uniforms.uFadeDepth = holeUniforms.uFadeDepth;
		if (tint) shader.uniforms.uTint = { value: tint };
		if (gold) {
			shader.uniforms.uGold = gold;
			shader.uniforms.uTime = holeUniforms.uTime;
		}
		const goldDecl = gold ? "\nuniform float uGold;\nvarying vec3 vHHP;" : "";
		shader.vertexShader = shader.vertexShader.replace("#include <common>", `#include <common>\nattribute float tintable;\nvarying float vHHY;${tint ? "\nuniform vec3 uTint;" : ""}${goldDecl}`).replace("#include <color_vertex>", `
#if defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
  vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR
  vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
  vColor.rgb *= mix( vec3( 1.0 ), instanceColor.rgb, tintable );
#endif
${tint ? "  vColor.rgb *= mix( vec3( 1.0 ), uTint, tintable );" : ""}
${gold ? "  if ( uGold > 0.5 ) { float gl = dot( vColor.rgb, vec3( 0.299, 0.587, 0.114 ) ); vColor.rgb = vec3( 1.0, 0.76, 0.22 ) * ( 0.45 + 0.85 * gl ); }" : ""}
`).replace("#include <project_vertex>", `#include <project_vertex>
  vec4 hhW = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
  hhW = instanceMatrix * hhW;
#endif
  vec4 hhWorld = modelMatrix * hhW;
  vHHY = hhWorld.y;${gold ? "\n  vHHP = hhWorld.xyz;" : ""}`);
		const glint = gold ? `if ( uGold > 0.5 ) {
  float band = sin( dot( vHHP.xz, vec2( 0.35, 0.22 ) ) + vHHP.y * 0.5 - uTime * 3.0 );
  outgoingLight = outgoingLight * 1.08 + vec3( 1.0, 0.82, 0.4 ) * ( 0.06 + 0.4 * smoothstep( 0.86, 1.0, band ) );
}
` : "";
		shader.fragmentShader = shader.fragmentShader.replace("#include <common>", `#include <common>\nvarying float vHHY;\nuniform float uFadeDepth;${gold ? "\nuniform float uGold;\nuniform float uTime;\nvarying vec3 vHHP;" : ""}`).replace("#include <opaque_fragment>", `${glint}outgoingLight *= clamp( 1.0 + vHHY / uFadeDepth, 0.0, 1.0 );\n#include <opaque_fragment>`);
	};
	mat.customProgramCacheKey = () => key;
}
//#endregion
//#region src/games/spout/town/render/underworld.ts
/**
* "Underworld" look (Spout Town only, on every map: James liked it on Sunny Suburb, 20 Dec 2026): before the spout passes, the land is black, smoky and
* misty. Wherever the spout travels, and round every prop it builds, the land comes to life in full
* colour, and never goes dark again. Add a map id here to try the look on it; empty the set to remove it.
*/
var UNDERWORLD_MAPS = /* @__PURE__ */ new Set([
	"suburb",
	"farm",
	"downtown",
	"harbor",
	"airport",
	"spaceport",
	"moon"
]);
/** The mask: one byte per cell over the map's square (0 = dark, 255 = alive). */
var RES = 256;
/** Share of the land alive at which the sky and fog are fully back to normal. */
var FULL_AT = .6;
var DARK_SKY = new Color(197128);
var DARK_FOG = new Color(328460);
var SMOKE_COUNT = 14;
/** Shared with the ground shader (one mask at a time). */
var lifeUniforms = {
	tLife: { value: null },
	/** x, z of the mask's corner and 1 / size of the square. */
	uLifeBox: { value: new Vector3(0, 0, 1) },
	uUwTime: { value: 0 }
};
/** Patches a ground material so it is dark and smoky where the mask is 0 and normal where it is 1. */
function patchUnderworld(mat) {
	const prev = mat.onBeforeCompile;
	const prevKey = mat.customProgramCacheKey();
	mat.onBeforeCompile = (shader, renderer) => {
		prev.call(mat, shader, renderer);
		shader.uniforms.tLife = lifeUniforms.tLife;
		shader.uniforms.uLifeBox = lifeUniforms.uLifeBox;
		shader.uniforms.uUwTime = lifeUniforms.uUwTime;
		shader.fragmentShader = shader.fragmentShader.replace("#include <common>", `#include <common>
uniform sampler2D tLife;
uniform vec3 uLifeBox;
uniform float uUwTime;
float uwHash( vec2 p ) { return fract( sin( dot( p, vec2( 41.3, 289.1 ) ) ) * 43758.5453 ); }
float uwNoise( vec2 p ) {
  vec2 i = floor( p ); vec2 f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( uwHash( i ), uwHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( uwHash( i + vec2( 0.0, 1.0 ) ), uwHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}`).replace("#include <opaque_fragment>", `{
  vec2 uwP = vHHWorld.xz;
  float uwLife = texture2D( tLife, ( uwP - uLifeBox.xy ) * uLifeBox.z ).r;
  // Smoky, curling edge: the noise only bites in the soft middle of the blob.
  float uwN = uwNoise( uwP * 0.45 + vec2( uUwTime * 0.12, -uUwTime * 0.07 ) ) * 0.65 + uwNoise( uwP * 1.3 - uUwTime * 0.2 ) * 0.35;
  float uwL = smoothstep( 0.3, 0.7, uwLife + ( uwN - 0.5 ) * 0.7 * 4.0 * uwLife * ( 1.0 - uwLife ) );
  float uwLum = dot( outgoingLight, vec3( 0.299, 0.587, 0.114 ) );
  // Underworld: near black with a cold violet cast, faint embers of purple and teal drifting in the dark.
  float uwHaze = uwNoise( uwP * 0.16 + vec2( uUwTime * 0.05, uUwTime * 0.03 ) );
  vec3 uwDark = vec3( uwLum * 0.13 ) * vec3( 0.75, 0.7, 1.0 ) + vec3( 0.006, 0.004, 0.016 ) + vec3( 0.07, 0.02, 0.1 ) * pow( uwHaze, 4.0 ) + vec3( 0.0, 0.05, 0.065 ) * pow( uwNoise( uwP * 0.3 - uUwTime * 0.04 ), 5.0 );
  // A bright rim where the colour is spreading.
  float uwRim = smoothstep( 0.0, 0.35, uwL ) * ( 1.0 - smoothstep( 0.35, 0.9, uwL ) );
  outgoingLight = mix( uwDark, outgoingLight, uwL ) + vec3( 0.25, 0.75, 1.0 ) * uwRim * 0.28;
}
#include <opaque_fragment>`);
	};
	mat.customProgramCacheKey = () => `${prevKey}-underworld`;
}
var smokeTexture = () => {
	const c = document.createElement("canvas");
	c.width = c.height = 64;
	const g = c.getContext("2d");
	const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
	grad.addColorStop(0, "rgba(255,255,255,0.9)");
	grad.addColorStop(.45, "rgba(255,255,255,0.35)");
	grad.addColorStop(1, "rgba(255,255,255,0)");
	g.fillStyle = grad;
	g.fillRect(0, 0, 64, 64);
	return new CanvasTexture(c);
};
/**
* The life mask, the dark mood (sky, fog, lights) and the smoke. One per renderer; `reset` for a
* new world. Nothing here changes for maps outside UNDERWORLD_MAPS (`active` stays false).
*/
var Underworld = class {
	group = new Group();
	active = false;
	mask = new Uint8Array(RES * RES);
	tex = new DataTexture(this.mask, RES, RES, RedFormat, UnsignedByteType);
	alive = 0;
	dirty = false;
	half = 115;
	cell = 1;
	/** Share of the land alive, smoothed (0..1 of FULL_AT). */
	reveal = 0;
	done = /* @__PURE__ */ new Uint8Array(0);
	growers = [];
	lastX = NaN;
	lastZ = NaN;
	lastR = 0;
	smoke = [];
	smokeSeed = [];
	smokeTex = null;
	emberT = 0;
	time = 0;
	constructor() {
		this.tex.magFilter = LinearFilter;
		this.tex.minFilter = LinearFilter;
		this.tex.wrapS = this.tex.wrapT = ClampToEdgeWrapping;
		this.tex.generateMipmaps = false;
		this.tex.unpackAlignment = 1;
		this.group.visible = false;
	}
	/** New world: everything dark again (or the effect off for maps outside the set). */
	reset(map, w) {
		this.active = UNDERWORLD_MAPS.has(map.id);
		this.group.visible = this.active;
		lifeUniforms.tLife.value = this.tex;
		this.mask.fill(0);
		this.alive = 0;
		this.reveal = 0;
		this.growers = [];
		this.lastX = NaN;
		this.done = new Uint8Array(w.objects.length);
		this.half = map.half;
		this.cell = map.size / RES;
		lifeUniforms.uLifeBox.value.set(-map.half, -map.half, 1 / map.size);
		this.tex.needsUpdate = true;
		if (!this.active) return;
		if (this.smoke.length === 0) {
			this.smokeTex = smokeTexture();
			for (let i = 0; i < SMOKE_COUNT; i++) {
				const mat = new SpriteMaterial({
					map: this.smokeTex,
					color: 3024464,
					transparent: true,
					opacity: 0,
					depthWrite: false,
					fog: false
				});
				const s = new Sprite(mat);
				s.renderOrder = 3;
				this.smoke.push(s);
				this.group.add(s);
				this.smokeSeed.push({
					x: Math.random(),
					z: Math.random(),
					s: .7 + Math.random() * .8,
					sp: (.4 + Math.random()) * .35,
					ph: Math.random() * 6.28
				});
			}
		}
	}
	/** Alive at a world point (0..1), from the mask. */
	lifeAt(x, z) {
		const i = Math.floor((x + this.half) / this.cell);
		const j = Math.floor((z + this.half) / this.cell);
		if (i < 0 || j < 0 || i >= RES || j >= RES) return 1;
		return this.mask[j * RES + i] / 255;
	}
	/** Soft blob of life: solid to 70% of the radius, fading out to the edge. Life never goes down. */
	stamp(x, z, r) {
		const c = this.cell;
		const i0 = Math.max(0, Math.floor((x - r + this.half) / c));
		const i1 = Math.min(255, Math.ceil((x + r + this.half) / c));
		const j0 = Math.max(0, Math.floor((z - r + this.half) / c));
		const j1 = Math.min(255, Math.ceil((z + r + this.half) / c));
		const inv = 1 / r;
		for (let j = j0; j <= j1; j++) {
			const dz = (j + .5) * c - this.half - z;
			for (let i = i0; i <= i1; i++) {
				const dx = (i + .5) * c - this.half - x;
				const d = Math.sqrt(dx * dx + dz * dz) * inv;
				if (d >= 1) continue;
				const t = d <= .7 ? 1 : 1 - (d - .7) / .3;
				const v = Math.round(255 * t * t * (3 - 2 * t));
				const k = j * RES + i;
				const old = this.mask[k];
				if (v > old) {
					if (old < 128 && v >= 128) this.alive++;
					this.mask[k] = v;
					this.dirty = true;
				}
			}
		}
	}
	/** Each frame: paint life round the spout and the new buildings, then set the mood. */
	update(dt, world, camX, camZ, camDist, rig) {
		if (!this.active) return;
		this.time += dt;
		lifeUniforms.uUwTime.value = this.time;
		const h = world.main;
		const r = h.r * 1.7 + 3;
		if (Number.isNaN(this.lastX)) {
			this.lastX = h.x;
			this.lastZ = h.z;
		}
		const dist = Math.hypot(h.x - this.lastX, h.z - this.lastZ);
		if (dist > .12 || Math.abs(r - this.lastR) > .05) {
			const steps = Math.max(1, Math.ceil(dist / (r * .4)));
			for (let s = 1; s <= steps; s++) this.stamp(this.lastX + (h.x - this.lastX) * s / steps, this.lastZ + (h.z - this.lastZ) * s / steps, r);
			this.lastX = h.x;
			this.lastZ = h.z;
			this.lastR = r;
		}
		if (this.done.length !== world.objects.length) this.done = new Uint8Array(world.objects.length);
		for (const o of world.objects) {
			if (o.state === 0 || o.state === 3 || this.done[o.id]) continue;
			this.done[o.id] = 1;
			const def = OBJECT_TYPES[o.t];
			this.growers.push({
				x: o.x,
				z: o.z,
				r: Math.max(def.w, def.d) * o.s * .5 + 3.5,
				k: 0
			});
			if (!rig.low) {
				const n = Math.min(14, 6 + Math.round(o.f));
				for (let k = 0; k < n; k++) {
					const a = Math.random() * Math.PI * 2;
					const rr = Math.random() * o.f * .5;
					const col = [
						"#ffe27a",
						"#7ff6ff",
						"#ff9bd6",
						"#9bff9b"
					][k & 3];
					rig.particles.emit(o.x + Math.cos(a) * rr, .2, o.z + Math.sin(a) * rr, Math.cos(a) * 2, 2 + Math.random() * 3, Math.sin(a) * 2, col, .35 + o.f * .1, .7 + Math.random() * .5, -4);
				}
			}
		}
		for (let i = this.growers.length - 1; i >= 0; i--) {
			const g = this.growers[i];
			g.k = Math.min(1, g.k + dt / 1.4);
			this.stamp(g.x, g.z, g.r * (1 - (1 - g.k) * (1 - g.k)));
			if (g.k >= 1) this.growers.splice(i, 1);
		}
		if (this.dirty) {
			this.dirty = false;
			this.tex.needsUpdate = true;
		}
		const want = Math.min(1, this.alive / (RES * RES) / FULL_AT);
		this.reveal += (want - this.reveal) * (1 - Math.exp(-2 * dt));
		const m = this.reveal;
		const bg = rig.scene.background;
		const fog = rig.scene.fog;
		const th = this.theme;
		if (bg && th) bg.copy(DARK_SKY).lerp(th.sky, m);
		if (fog && th) fog.color.copy(DARK_FOG).lerp(th.fog, m);
		const dim = .62 + .38 * m;
		rig.hemi.intensity = th ? th.hemi * dim : rig.hemi.intensity;
		rig.sun.intensity = th ? th.sun * dim : rig.sun.intensity;
		if (rig.low) {
			for (const s of this.smoke) s.visible = false;
			return;
		}
		const span = camDist * 1.5;
		for (let i = 0; i < this.smoke.length; i++) {
			const sd = this.smokeSeed[i];
			const t = this.time * sd.sp + sd.ph;
			const x = camX + ((sd.x * 2 + t * .05 + 4) % 2 - 1) * span + Math.sin(t) * camDist * .15;
			const z = camZ + ((sd.z * 2 - t * .035 + 4) % 2 - 1) * span + Math.cos(t * .8) * camDist * .15;
			const sp = this.smoke[i];
			sp.position.set(x, .6 + .5 * Math.sin(t * 1.3), z);
			const size = camDist * .9 * sd.s;
			sp.scale.set(size, size * .55, 1);
			const edge = Math.abs((sd.x * 2 + t * .05 + 4) % 2 - 1);
			const mat = sp.material;
			const target = .15 * (1 - this.lifeAt(x, z)) * (1 - edge * edge * edge);
			mat.opacity += (target - mat.opacity) * Math.min(1, dt * 3);
			sp.visible = mat.opacity > .01;
		}
		this.emberT += dt;
		if (this.emberT > .09) {
			this.emberT = 0;
			const x = camX + (Math.random() - .5) * camDist * 1.8;
			const z = camZ + (Math.random() - .5) * camDist * 1.4;
			if (this.lifeAt(x, z) < .3) rig.particles.emit(x, .2, z, (Math.random() - .5) * .6, .8 + Math.random() * 1.2, (Math.random() - .5) * .6, Math.random() < .6 ? "#b06bff" : "#4fe0ff", .14 + Math.random() * .12, 1.6 + Math.random() * 1.2, 0);
		}
	}
	/** The map's normal colours (the mood blends towards them). Set by the renderer. */
	theme = null;
	dispose() {
		this.tex.dispose();
		this.smokeTex?.dispose();
		for (const s of this.smoke) s.material.dispose();
	}
};
//#endregion
//#region src/games/spout/town/render/paint.ts
/**
* Optional painted detail: tileable textures on the ground and on the big buildings of each map, and shared material
* textures (leaves, bark, wood, car paint, stone, cloth) on the props of every map. Each texture only adds detail: it
* is divided by its own mean colour (detail around 1.0) and multiplied into the existing colours, so every map and
* prop keeps its look and brightness.
*
* Found by file name in src/games/snack/art/world/ (docs/snack-world-art/config.json paints them). Each set (a map's
* ground, a map's buildings, each prop material) is only used once all of its files are there, and nothing is drawn
* with a texture until they have loaded, so without the paintings the game looks exactly as before. Off on the lowest
* graphics quality. (Spout Town shares Snack Hole's paintings; this file is a copy of Snack Hole's.) Plot ghosts never take them.
*/
var FILES = /* #__PURE__ */ Object.assign({
	"../../../snack/art/world/airport-apron.webp": airport_apron_default,
	"../../../snack/art/world/airport-panel.webp": airport_panel_default,
	"../../../snack/art/world/downtown-plaza.webp": downtown_plaza_default,
	"../../../snack/art/world/downtown-roof.webp": downtown_roof_default,
	"../../../snack/art/world/downtown-wall.webp": downtown_wall_default,
	"../../../snack/art/world/farm-dirt.webp": farm_dirt_default,
	"../../../snack/art/world/farm-planks.webp": farm_planks_default,
	"../../../snack/art/world/farm-shingles.webp": farm_shingles_default,
	"../../../snack/art/world/farm-wheat.webp": farm_wheat_default,
	"../../../snack/art/world/harbor-dock.webp": harbor_dock_default,
	"../../../snack/art/world/harbor-metal.webp": harbor_metal_default,
	"../../../snack/art/world/harbor-planks.webp": harbor_planks_default,
	"../../../snack/art/world/moon-dust.webp": moon_dust_default,
	"../../../snack/art/world/moon-panel.webp": moon_panel_default,
	"../../../snack/art/world/moon-plate.webp": moon_plate_default,
	"../../../snack/art/world/prop-bark.webp": prop_bark_default,
	"../../../snack/art/world/prop-carpaint.webp": prop_carpaint_default,
	"../../../snack/art/world/prop-cloth.webp": prop_cloth_default,
	"../../../snack/art/world/prop-leaves.webp": prop_leaves_default,
	"../../../snack/art/world/prop-stone.webp": prop_stone_default,
	"../../../snack/art/world/prop-wood.webp": prop_wood_default,
	"../../../snack/art/world/spaceport-pad.webp": spaceport_pad_default,
	"../../../snack/art/world/spaceport-sand.webp": spaceport_sand_default,
	"../../../snack/art/world/suburb-grass.webp": suburb_grass_default,
	"../../../snack/art/world/suburb-pavement.webp": suburb_pavement_default,
	"../../../snack/art/world/suburb-road.webp": suburb_road_default,
	"../../../snack/art/world/suburb-roof.webp": suburb_roof_default,
	"../../../snack/art/world/suburb-wall.webp": suburb_wall_default
});
function fileUrl(name) {
	return Object.entries(FILES).find(([path]) => path.endsWith(`/${name}.webp`))?.[1] ?? null;
}
var _sc = new Color();
function srgbOf(c) {
	const s = _sc.copy(c).convertLinearToSRGB();
	const max = Math.max(s.r, s.g, s.b);
	const min = Math.min(s.r, s.g, s.b);
	return {
		r: s.r,
		g: s.g,
		b: s.b,
		lum: .299 * s.r + .587 * s.g + .114 * s.b,
		sat: max - min,
		hex: c.getHex()
	};
}
/** Is `hex` one of `list` (each channel within 2/255, as colours go through linear floats and back)? */
function near(hex, list) {
	for (const h of list) if (Math.abs((hex >> 16 & 255) - (h >> 16 & 255)) <= 2 && Math.abs((hex >> 8 & 255) - (h >> 8 & 255)) <= 2 && Math.abs((hex & 255) - (h & 255)) <= 2) return true;
	return false;
}
var isGrass = (s) => s.g > s.r + .06 && s.g > s.b + .12;
var isRoad = (s) => s.sat < .1 && s.lum > .25 && s.lum < .5;
/** Pale paving, paths and sand, but not road markings (near white) or water (blue). */
var isPale = (s) => s.lum > .62 && s.lum < .91 && s.sat < .25 && s.b <= s.r + .02;
var GRASS = {
	file: "suburb-grass",
	tile: 4,
	test: isGrass
};
var ROAD = {
	file: "suburb-road",
	tile: 4,
	test: isRoad
};
/** Up to 3 ground textures per map (a texture kind is stored per ground vertex, from its colour). */
var GROUND = {
	suburb: [
		GRASS,
		ROAD,
		{
			file: "suburb-pavement",
			tile: 4,
			test: isPale
		}
	],
	farm: [
		GRASS,
		{
			file: "farm-wheat",
			tile: 3,
			test: (s) => s.r > .8 && s.g > .68 && s.b < .55
		},
		{
			file: "farm-dirt",
			tile: 3,
			test: (s) => s.r >= s.g && s.g >= s.b && s.r - s.b > .15 && s.lum < .91
		}
	],
	downtown: [
		GRASS,
		ROAD,
		{
			file: "downtown-plaza",
			tile: 3,
			test: isPale
		}
	],
	harbor: [
		ROAD,
		{
			file: "harbor-dock",
			tile: 4,
			test: isPale
		},
		{
			file: "harbor-planks",
			tile: 2,
			test: (s) => s.r > s.g && s.g > s.b && s.r - s.b > .3 && s.lum > .3 && s.lum < .6
		}
	],
	airport: [
		GRASS,
		ROAD,
		{
			file: "airport-apron",
			tile: 5,
			test: (s) => s.lum > .6 && s.lum < .91 && s.sat < .2
		}
	],
	spaceport: [
		GRASS,
		{
			file: "spaceport-sand",
			tile: 4,
			test: (s) => s.r > s.b + .1 && s.r >= s.g && s.lum > .6 && s.lum < .92 && s.sat > .1
		},
		{
			file: "spaceport-pad",
			tile: 5,
			test: (s) => s.sat <= .1 && s.lum > .25 && s.lum < .91
		}
	],
	moon: [{
		file: "moon-plate",
		tile: 3,
		test: (s) => near(s.hex, [
			13224914,
			14080222,
			11579832,
			7237494
		])
	}, {
		file: "moon-dust",
		tile: 5,
		test: (s) => s.sat < .12 && s.lum < .9
	}]
};
var C$1 = {
	offwhite: 15394524,
	white: 16250866,
	lightgrey: 12896720,
	grey: 9212829,
	steel: 11121599,
	darkred: 11022898,
	brick: 12605502
};
/** Building part rules per prop type (shared by every map; a map's table picks which types use them). */
var FACADE_PARTS = {
	house: [{
		slot: 1,
		face: "side",
		tint: true
	}, {
		slot: 2,
		face: "slope",
		tint: false
	}],
	house2: [{
		slot: 1,
		face: "side",
		tint: true
	}, {
		slot: 2,
		face: "slope",
		tint: false
	}],
	shop: [{
		slot: 1,
		face: "side",
		tint: true
	}, {
		slot: 2,
		face: "slope",
		tint: false
	}],
	barn: [{
		slot: 1,
		face: "side",
		col: [C$1.darkred]
	}, {
		slot: 2,
		face: "slope",
		col: [7219754]
	}],
	farmhouse: [{
		slot: 1,
		face: "side",
		col: [C$1.offwhite]
	}, {
		slot: 2,
		face: "slope",
		col: [C$1.brick]
	}],
	apartment: [
		{
			slot: 1,
			face: "side",
			tint: true
		},
		{
			slot: 2,
			face: "top",
			tint: true
		},
		{
			slot: 2,
			face: "top",
			col: [C$1.lightgrey]
		}
	],
	office: [
		{
			slot: 1,
			face: "side",
			tint: true
		},
		{
			slot: 2,
			face: "top",
			tint: true
		},
		{
			slot: 2,
			face: "top",
			col: [C$1.grey]
		}
	],
	skyscraper: [
		{
			slot: 1,
			face: "side",
			tint: true
		},
		{
			slot: 2,
			face: "top",
			tint: true
		},
		{
			slot: 2,
			face: "top",
			col: [C$1.grey]
		}
	],
	megatower: [{
		slot: 1,
		face: "side",
		col: [C$1.steel]
	}, {
		slot: 2,
		face: "top",
		col: [C$1.steel]
	}],
	warehouse: [{
		slot: 1,
		face: "side",
		tint: true
	}, {
		slot: 2,
		face: "up",
		col: [C$1.lightgrey]
	}],
	container: [{
		slot: 1,
		face: "side",
		tint: true
	}, {
		slot: 2,
		face: "top",
		tint: true
	}],
	terminal: [{
		slot: 1,
		face: "side",
		col: [C$1.offwhite]
	}, {
		slot: 2,
		face: "up",
		col: [C$1.steel]
	}],
	hangar: [{
		slot: 1,
		face: "endx",
		col: [C$1.steel]
	}, {
		slot: 2,
		face: "notx",
		col: [C$1.steel, C$1.lightgrey]
	}],
	controltower: [{
		slot: 1,
		face: "side",
		col: [C$1.offwhite]
	}],
	rockethall: [{
		slot: 1,
		face: "side",
		col: [C$1.offwhite, C$1.lightgrey]
	}, {
		slot: 2,
		face: "top",
		col: [C$1.offwhite, C$1.lightgrey]
	}],
	missioncontrol: [{
		slot: 1,
		face: "side",
		col: [C$1.offwhite, C$1.lightgrey]
	}, {
		slot: 2,
		face: "top",
		col: [C$1.offwhite, C$1.lightgrey]
	}],
	moonbase: [{
		slot: 1,
		face: "side",
		col: [
			C$1.offwhite,
			C$1.lightgrey,
			C$1.white
		]
	}, {
		slot: 2,
		face: "top",
		col: [C$1.lightgrey]
	}],
	dome: [{
		slot: 1,
		face: "side",
		col: [C$1.offwhite, C$1.lightgrey]
	}]
};
/** Up to 2 building textures per map (wall and roof; they may be the same picture, or another map's). */
var FACADES = {
	suburb: {
		wall: "suburb-wall",
		roof: "suburb-roof",
		wallTile: 2.8,
		roofTile: 2.6,
		types: /* @__PURE__ */ new Set([
			"house",
			"house2",
			"shop"
		])
	},
	farm: {
		wall: "farm-planks",
		roof: "farm-shingles",
		wallTile: 2.5,
		roofTile: 2.4,
		types: /* @__PURE__ */ new Set(["barn", "farmhouse"])
	},
	downtown: {
		wall: "downtown-wall",
		roof: "downtown-roof",
		wallTile: 4,
		roofTile: 5,
		types: /* @__PURE__ */ new Set([
			"apartment",
			"office",
			"skyscraper",
			"megatower"
		])
	},
	harbor: {
		wall: "harbor-metal",
		roof: "harbor-metal",
		wallTile: 3,
		roofTile: 3,
		types: /* @__PURE__ */ new Set(["warehouse", "container"])
	},
	airport: {
		wall: "airport-panel",
		roof: "harbor-metal",
		wallTile: 3,
		roofTile: 3,
		types: /* @__PURE__ */ new Set([
			"terminal",
			"hangar",
			"controltower"
		])
	},
	spaceport: {
		wall: "airport-panel",
		roof: "downtown-roof",
		wallTile: 4,
		roofTile: 5,
		types: /* @__PURE__ */ new Set(["rockethall", "missioncontrol"])
	},
	moon: {
		wall: "moon-panel",
		roof: "moon-panel",
		wallTile: 3,
		roofTile: 3,
		types: /* @__PURE__ */ new Set(["moonbase", "dome"])
	}
};
/** Shared prop materials, on every map: the attribute value is the index + 1. */
var PROP_MATS = [
	{
		file: "prop-leaves",
		tile: 1.2
	},
	{
		file: "prop-bark",
		tile: .8
	},
	{
		file: "prop-wood",
		tile: 1
	},
	{
		file: "prop-carpaint",
		tile: 2
	},
	{
		file: "prop-stone",
		tile: 1.5
	},
	{
		file: "prop-cloth",
		tile: .5
	}
];
var P_LEAVES = 1;
var P_BARK = 2;
var P_WOOD = 3;
var P_CAR = 4;
var P_STONE = 5;
var P_CLOTH = 6;
var LEAF_HEX = [
	6078282,
	4168250,
	3115594,
	3645525,
	7328090
];
var BARK_HEX = [9067059, 10254922];
var WOOD_HEX = [11038783, 8015402];
var STONE_HEX = [
	14078148,
	C$1.offwhite,
	10133670,
	9342871,
	8224390
];
/** Vehicle parts that keep their flat colour: glass, tyres, trim, lights. */
var VEHICLE_PLAIN = [
	8308976,
	4161456,
	2369067,
	3817287,
	2237739,
	16773800,
	2764083
];
var SKIN = 15910043;
var TREES = /* @__PURE__ */ new Set([
	"tree",
	"pine",
	"palm",
	"bush"
]);
var WOOD_TYPES = /* @__PURE__ */ new Set([
	"bench",
	"picnic",
	"crate",
	"shed",
	"fishstall",
	"windmill",
	"scarecrow",
	"busstop",
	"farmhouse",
	"mailbox"
]);
var VEHICLES = /* @__PURE__ */ new Set([
	"car",
	"taxi",
	"van",
	"truck",
	"schoolbus",
	"bus",
	"icecream",
	"fueltruck",
	"stairtruck",
	"forklift",
	"tractor",
	"buggy",
	"astrovan",
	"boat",
	"fishingboat",
	"yacht",
	"smallplane",
	"jet",
	"jumbo"
]);
var STONE_TYPES = /* @__PURE__ */ new Set([
	"statue",
	"fountain",
	"rock",
	"moonrock",
	"boulder",
	"townhall",
	"lighthouse",
	"greenhouse"
]);
/** People: clothes are the parts below the head that are not skin (heads, hats and visors stay plain). */
var PEOPLE = /* @__PURE__ */ new Set([
	"person",
	"worker",
	"pilot",
	"engineer",
	"astronaut"
]);
/**
* The prop material of one part (by prop type, the part's colour, whether it is tinted, and its top height), 0 for
* none. Faces, animals and tiny props stay plain.
*/
function propMaterialOf(type, hex, tint, topY) {
	if (TREES.has(type)) {
		if (near(hex, LEAF_HEX)) return P_LEAVES;
		if (near(hex, BARK_HEX)) return P_BARK;
		return 0;
	}
	if (PEOPLE.has(type)) return topY <= 1.43 && !near(hex, [SKIN, 15777856]) ? P_CLOTH : 0;
	if (type === "scarecrow" && tint) return P_CLOTH;
	if (type === "fence") return P_WOOD;
	if (WOOD_TYPES.has(type)) return near(hex, WOOD_HEX) ? P_WOOD : 0;
	if (VEHICLES.has(type)) return tint || !near(hex, VEHICLE_PLAIN) ? P_CAR : 0;
	if (STONE_TYPES.has(type)) return near(hex, STONE_HEX) ? P_STONE : 0;
	return 0;
}
var cache$1 = /* @__PURE__ */ new Map();
function entry(file) {
	let e = cache$1.get(file);
	if (!e) {
		e = {
			tex: null,
			mean: new Color(1, 1, 1),
			state: 0
		};
		cache$1.set(file, e);
	}
	return e;
}
/** Are all of these pictures there (in the build)? */
function exists(files) {
	return files.every((f) => fileUrl(f) !== null);
}
function ready(files) {
	return files.every((f) => cache$1.get(f)?.state === 2);
}
var enabled = true;
/** Graphics quality: the paintings are off on 'low'. */
function setPaintQuality(q) {
	enabled = q !== "low";
	refresh();
}
/** Mean colour of an image (linear), from a small copy of it. */
function meanColour(img, out) {
	const n = 32;
	const cv = document.createElement("canvas");
	cv.width = cv.height = n;
	const ctx = cv.getContext("2d", { willReadFrequently: true });
	if (!ctx) return;
	ctx.drawImage(img, 0, 0, n, n);
	const px = ctx.getImageData(0, 0, n, n).data;
	const c = new Color();
	let r = 0;
	let g = 0;
	let b = 0;
	for (let i = 0; i < px.length; i += 4) {
		c.setRGB(px[i] / 255, px[i + 1] / 255, px[i + 2] / 255, SRGBColorSpace);
		r += c.r;
		g += c.g;
		b += c.b;
	}
	const k = 1 / 1024;
	out.setRGB(Math.max(.02, r * k), Math.max(.02, g * k), Math.max(.02, b * k), LinearSRGBColorSpace);
}
/** Starts loading the pictures (each once; shared between sets). Returns false if any is missing. */
function load(files) {
	if (!exists(files) || typeof document === "undefined") return false;
	const loader = new TextureLoader();
	for (const f of files) {
		const e = entry(f);
		if (e.state !== 0) continue;
		e.state = 1;
		const tex = loader.load(fileUrl(f), (t) => {
			meanColour(t.image, e.mean);
			e.state = 2;
			refresh();
		}, void 0, () => {
			e.state = 3;
		});
		tex.wrapS = tex.wrapT = RepeatWrapping;
		tex.colorSpace = SRGBColorSpace;
		tex.anisotropy = 4;
		e.tex = tex;
	}
	return true;
}
var white = () => new Color(1, 1, 1);
/** Shared by every painted material; the ground and building slots hold the current map's pictures. */
var uniforms = {
	uPaintGround: { value: 0 },
	tGround0: { value: null },
	tGround1: { value: null },
	tGround2: { value: null },
	uGroundMean0: { value: white() },
	uGroundMean1: { value: white() },
	uGroundMean2: { value: white() },
	/** 1 / metres per tile, per ground slot. */
	uGroundScale: { value: new Vector3(.25, .25, .25) },
	uPaintFacade: { value: 0 },
	tWall: { value: null },
	tRoof: { value: null },
	uMeanWall: { value: white() },
	uMeanRoof: { value: white() },
	uWallScale: { value: 1 / 2.8 },
	uRoofScale: { value: 1 / 2.6 },
	tProp1: { value: null },
	tProp2: { value: null },
	tProp3: { value: null },
	tProp4: { value: null },
	tProp5: { value: null },
	tProp6: { value: null },
	/** Per prop material (index = attribute value, 0 unused): on switch, mean colour, 1 / metres per tile. */
	uPropOn: { value: [
		0,
		0,
		0,
		0,
		0,
		0,
		0
	] },
	uPropMean: { value: Array.from({ length: 7 }, () => new Vector3(1, 1, 1)) },
	uPropScale: { value: [0, ...PROP_MATS.map((m) => 1 / m.tile)] }
};
var GROUND_T = [
	"tGround0",
	"tGround1",
	"tGround2"
];
var GROUND_M = [
	"uGroundMean0",
	"uGroundMean1",
	"uGroundMean2"
];
var PROP_T = [
	"tProp1",
	"tProp2",
	"tProp3",
	"tProp4",
	"tProp5",
	"tProp6"
];
var groundMap = null;
var facadeMap = null;
var propFiles = PROP_MATS.map((m) => m.file);
/** Prop materials whose picture is there (others stay plain). */
var propHas = propFiles.map((f) => exists([f]));
function groundFiles(map) {
	return (GROUND[map] ?? []).map((k) => k.file);
}
function facadeFiles(map) {
	const f = FACADES[map];
	return f ? [f.wall, f.roof] : [];
}
function refresh() {
	uniforms.uPaintGround.value = enabled && groundMap !== null && ready(groundFiles(groundMap)) ? 1 : 0;
	if (groundMap) groundFiles(groundMap).forEach((f, i) => uniforms[GROUND_M[i]].value.copy(entry(f).mean));
	uniforms.uPaintFacade.value = enabled && facadeMap !== null && ready(facadeFiles(facadeMap)) ? 1 : 0;
	if (facadeMap) {
		const f = FACADES[facadeMap];
		uniforms.uMeanWall.value.copy(entry(f.wall).mean);
		uniforms.uMeanRoof.value.copy(entry(f.roof).mean);
	}
	propFiles.forEach((f, i) => {
		const e = cache$1.get(f);
		uniforms.uPropOn.value[i + 1] = enabled && e?.state === 2 ? 1 : 0;
		if (e?.state === 2) uniforms.uPropMean.value[i + 1].set(e.mean.r, e.mean.g, e.mean.b);
	});
}
/** Are the ground paintings in use on this map (and loading)? Binds them as the current map's. */
function groundPainted(map) {
	const kinds = GROUND[map];
	if (!kinds || !load(kinds.map((k) => k.file))) return false;
	groundMap = map;
	kinds.forEach((k, i) => {
		uniforms[GROUND_T[i]].value = entry(k.file).tex;
		uniforms.uGroundScale.value.setComponent(i, 1 / k.tile);
	});
	for (let i = kinds.length; i < 3; i++) uniforms[GROUND_T[i]].value = null;
	refresh();
	return true;
}
/** The prop types whose walls and roofs take this map's building paintings (and starts loading them), or null. */
function facadesPainted(map) {
	const f = FACADES[map];
	if (!f || !load([f.wall, f.roof])) return null;
	facadeMap = map;
	uniforms.tWall.value = entry(f.wall).tex;
	uniforms.tRoof.value = entry(f.roof).tex;
	uniforms.uWallScale.value = 1 / f.wallTile;
	uniforms.uRoofScale.value = 1 / f.roofTile;
	refresh();
	return f.types;
}
/** Can this prop type take building paintings on some map (then its geometry gets facadeAttributes)? */
function facadeTypeExists(type) {
	if (!FACADE_PARTS[type]) return false;
	return Object.values(FACADES).some((f) => f.types.has(type) && exists([f.wall, f.roof]));
}
/** Are any building paintings there at all? */
function facadesExist() {
	return Object.values(FACADES).some((f) => exists([f.wall, f.roof]));
}
/** Are any prop material paintings there (then prop geometries get propAttributes and the prop material the patch)? */
function propPaintExists() {
	return propHas.some(Boolean);
}
/** Starts loading the prop material paintings that are there. */
function loadPropPaint() {
	if (typeof document === "undefined") return;
	propFiles.forEach((f, i) => {
		if (!propHas[i]) return;
		load([f]);
		uniforms[PROP_T[i]].value = entry(f).tex;
	});
	refresh();
}
/** Which of the map's ground textures a painted colour takes (slot + 1), or none. */
function groundKind(map, c) {
	const kinds = GROUND[map];
	if (!kinds) return 0;
	const s = srgbOf(c);
	for (let i = 0; i < kinds.length; i++) if (kinds[i].test(s)) return i + 1;
	return 0;
}
/** Adds the painted ground detail to the ground material (on top of any patch it already has). */
function patchGroundPaint(mat, strength = .85) {
	const prev = mat.onBeforeCompile;
	const prevKey = mat.customProgramCacheKey();
	mat.onBeforeCompile = (shader, renderer) => {
		prev.call(mat, shader, renderer);
		for (const k of [
			"uPaintGround",
			...GROUND_T,
			...GROUND_M,
			"uGroundScale"
		]) shader.uniforms[k] = uniforms[k];
		shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nattribute float gpaint;\nvarying float vGPaint;\nvarying vec2 vGPos;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvGPaint = gpaint;\nvGPos = position.xz;");
		shader.fragmentShader = shader.fragmentShader.replace("#include <common>", `#include <common>
varying float vGPaint;
varying vec2 vGPos;
uniform float uPaintGround;
uniform sampler2D tGround0;
uniform sampler2D tGround1;
uniform sampler2D tGround2;
uniform vec3 uGroundMean0;
uniform vec3 uGroundMean1;
uniform vec3 uGroundMean2;
uniform vec3 uGroundScale;`).replace("#include <color_fragment>", `#include <color_fragment>
if ( uPaintGround > 0.5 ) {
  // Tile size by slot (the kind is the same over a whole shape); gradients taken outside the branch.
  vec2 gUv = vGPos * ( vGPaint < 1.5 ? uGroundScale.x : vGPaint < 2.5 ? uGroundScale.y : uGroundScale.z );
  vec2 gdx = dFdx( gUv );
  vec2 gdy = dFdy( gUv );
  if ( vGPaint > 0.5 ) {
    vec3 gt;
    if ( vGPaint < 1.5 ) gt = textureGrad( tGround0, gUv, gdx, gdy ).rgb / uGroundMean0;
    else if ( vGPaint < 2.5 ) gt = textureGrad( tGround1, gUv, gdx, gdy ).rgb / uGroundMean1;
    else gt = textureGrad( tGround2, gUv, gdx, gdy ).rgb / uGroundMean2;
    diffuseColor.rgb *= mix( vec3( 1.0 ), clamp( gt, 0.0, 2.0 ), ${strength.toFixed(3)} );
  }
}`);
	};
	mat.customProgramCacheKey = () => `${prevKey}-gpaint`;
}
var _a = new Vector3();
var _b = new Vector3();
var _cc = new Vector3();
var _n = new Vector3();
var _vn = new Vector3();
var _col = new Color();
/** Outward unit normal of triangle `t` (from its corners, turned to agree with the vertex normals). */
function faceNormal(pos, nor, t) {
	_a.fromBufferAttribute(pos, t * 3);
	_b.fromBufferAttribute(pos, t * 3 + 1).sub(_a);
	_cc.fromBufferAttribute(pos, t * 3 + 2).sub(_a);
	_n.crossVectors(_b, _cc);
	_vn.set(0, 0, 0);
	for (let k = 0; k < 3; k++) _vn.x += nor.getX(t * 3 + k), _vn.y += nor.getY(t * 3 + k), _vn.z += nor.getZ(t * 3 + k);
	if (_n.dot(_vn) < 0) _n.negate();
	if (_n.lengthSq() < 1e-12) _n.copy(_vn);
	return _n.normalize();
}
function faceMatches(face, n) {
	switch (face) {
		case "side": return Math.abs(n.y) < .3;
		case "slope": return n.y > .3 && n.y < .9;
		case "top": return n.y > .9;
		case "up": return n.y > .3;
		case "endx": return Math.abs(n.x) > .5;
		case "notx": return Math.abs(n.x) <= .5;
	}
}
/**
* Adds `facade` (1 wall, 2 roof, 0 plain) and `fuv` (object-space metres on the face's own plane, walls measured up
* from the ground) to a building geometry, by the type's part rules. The geometry is not indexed (every triangle has
* its own corners), so each triangle is mapped flat on its own plane.
*/
function facadeAttributes(g, type) {
	if (g.getAttribute("facade")) return;
	const rules = FACADE_PARTS[type] ?? [];
	const pos = g.getAttribute("position");
	const nor = g.getAttribute("normal");
	const tint = g.getAttribute("tintable");
	const col = g.getAttribute("color");
	const n = pos.count;
	const facade = new Float32Array(n);
	const fuv = new Float32Array(n * 2);
	const along = new Vector3();
	const up = new Vector3();
	const p = new Vector3();
	for (let t = 0; t < n / 3; t++) {
		const i0 = t * 3;
		const nv = faceNormal(pos, nor, t);
		const tinted = tint ? tint.getX(i0) > .5 : false;
		const hex = col ? _col.setRGB(col.getX(i0), col.getY(i0), col.getZ(i0)).getHex() : 0;
		let kind = 0;
		for (const r of rules) {
			if (r.tint !== void 0 && r.tint !== tinted) continue;
			if (r.col && (tinted || !near(hex, r.col))) continue;
			if (!faceMatches(r.face, nv)) continue;
			kind = r.slot;
			break;
		}
		if (!kind) continue;
		along.set(-nv.z, 0, nv.x);
		if (along.lengthSq() < 1e-4) along.set(1, 0, 0);
		along.normalize();
		up.crossVectors(along, nv).normalize();
		for (let k = 0; k < 3; k++) {
			const i = i0 + k;
			facade[i] = kind;
			p.fromBufferAttribute(pos, i);
			fuv[i * 2] = p.dot(along);
			fuv[i * 2 + 1] = p.dot(up);
		}
	}
	g.setAttribute("facade", new BufferAttribute(facade, 1));
	g.setAttribute("fuv", new BufferAttribute(fuv, 2));
}
/** Adds `pmat` (the shared prop material of each part, 0 plain; see propMaterialOf) to a prop geometry. */
function propAttributes(g, type) {
	if (g.getAttribute("pmat")) return;
	const pos = g.getAttribute("position");
	const tint = g.getAttribute("tintable");
	const col = g.getAttribute("color");
	const facade = g.getAttribute("facade");
	const n = pos.count;
	const pmat = new Float32Array(n);
	for (let t = 0; t < n / 3; t++) {
		const i0 = t * 3;
		if (facade && facade.getX(i0) > .5) continue;
		const tinted = tint ? tint.getX(i0) > .5 : false;
		const m = propMaterialOf(type, col ? _col.setRGB(col.getX(i0), col.getY(i0), col.getZ(i0)).getHex() : 0, tinted, Math.max(pos.getY(i0), pos.getY(i0 + 1), pos.getY(i0 + 2)));
		if (m && propHas[m - 1]) pmat[i0] = pmat[i0 + 1] = pmat[i0 + 2] = m;
	}
	g.setAttribute("pmat", new BufferAttribute(pmat, 1));
}
/**
* Adds the paintings to a prop material: with `facade`, the current map's wall and roof textures on faces marked by
* facadeAttributes (a uniform `gate` also has to be 1 when given, for a material shared by props of every type, such
* as the see-through occluder); with `props`, the shared material textures on parts marked by propAttributes,
* mapped in object space along the face's main axis. A pixel takes at most one texture lookup.
*/
function patchPaint(mat, opts, strength = .8) {
	const { gate, props } = opts;
	const facade = opts.facade || !!gate;
	if (!facade && !props) return;
	const prev = mat.onBeforeCompile;
	const prevKey = mat.customProgramCacheKey();
	mat.onBeforeCompile = (shader, renderer) => {
		prev.call(mat, shader, renderer);
		let vDecl = "";
		let vMain = "";
		let fDecl = "";
		let fMain = "";
		if (facade) {
			for (const k of [
				"uPaintFacade",
				"tWall",
				"tRoof",
				"uMeanWall",
				"uMeanRoof",
				"uWallScale",
				"uRoofScale"
			]) shader.uniforms[k] = uniforms[k];
			if (gate) shader.uniforms.uFacadeGate = gate;
			vDecl += "\nattribute float facade;\nattribute vec2 fuv;\nvarying float vFacade;\nvarying vec2 vFuv;";
			vMain += "\nvFacade = facade;\nvFuv = fuv;";
			fDecl += `
varying float vFacade;
varying vec2 vFuv;
uniform float uPaintFacade;
uniform sampler2D tWall;
uniform sampler2D tRoof;
uniform vec3 uMeanWall;
uniform vec3 uMeanRoof;
uniform float uWallScale;
uniform float uRoofScale;${gate ? "\nuniform float uFacadeGate;" : ""}`;
			fMain += `
if ( uPaintFacade > 0.5${gate ? " && uFacadeGate > 0.5" : ""} ) {
  // Walls centred on the prop's middle line, starting at the ground.
  vec2 fUv = vFacade < 1.5 ? vFuv * uWallScale + vec2( 0.5, 0.0 ) : vFuv * uRoofScale;
  vec2 fdx = dFdx( fUv );
  vec2 fdy = dFdy( fUv );
  if ( vFacade > 0.5 ) {
    vec3 ft = vFacade < 1.5 ? textureGrad( tWall, fUv, fdx, fdy ).rgb / uMeanWall : textureGrad( tRoof, fUv, fdx, fdy ).rgb / uMeanRoof;
    diffuseColor.rgb *= mix( vec3( 1.0 ), clamp( ft, 0.0, 2.0 ), ${strength.toFixed(3)} );
  }
}`;
		}
		if (props) {
			for (const k of [
				...PROP_T,
				"uPropOn",
				"uPropMean",
				"uPropScale"
			]) shader.uniforms[k] = uniforms[k];
			vDecl += "\nattribute float pmat;\nvarying float vPMat;\nvarying vec3 vPPos;";
			vMain += "\nvPMat = pmat;\nvPPos = position;";
			fDecl += `
varying float vPMat;
varying vec3 vPPos;
uniform sampler2D tProp1;
uniform sampler2D tProp2;
uniform sampler2D tProp3;
uniform sampler2D tProp4;
uniform sampler2D tProp5;
uniform sampler2D tProp6;
uniform float uPropOn[ 7 ];
uniform vec3 uPropMean[ 7 ];
uniform float uPropScale[ 7 ];`;
			fMain += `
{
  int pk = int( vPMat + 0.5 );
  // Object space, projected along the face's main axis (the face normal from the position's gradients).
  vec3 pdx = dFdx( vPPos );
  vec3 pdy = dFdy( vPPos );
  vec3 pn = abs( cross( pdx, pdy ) );
  vec2 pUv = ( pn.x > pn.y && pn.x > pn.z ? vPPos.zy : pn.y > pn.z ? vPPos.xz : vPPos.xy ) * uPropScale[ pk ];
  vec2 pgx = dFdx( pUv );
  vec2 pgy = dFdy( pUv );
  if ( pk > 0 && uPropOn[ pk ] > 0.5 ) {
    vec3 pt;
    if ( pk == 1 ) pt = textureGrad( tProp1, pUv, pgx, pgy ).rgb;
    else if ( pk == 2 ) pt = textureGrad( tProp2, pUv, pgx, pgy ).rgb;
    else if ( pk == 3 ) pt = textureGrad( tProp3, pUv, pgx, pgy ).rgb;
    else if ( pk == 4 ) pt = textureGrad( tProp4, pUv, pgx, pgy ).rgb;
    else if ( pk == 5 ) pt = textureGrad( tProp5, pUv, pgx, pgy ).rgb;
    else pt = textureGrad( tProp6, pUv, pgx, pgy ).rgb;
    diffuseColor.rgb *= mix( vec3( 1.0 ), clamp( pt / uPropMean[ pk ], 0.0, 2.0 ), ${strength.toFixed(3)} );
  }
}`;
		}
		shader.vertexShader = shader.vertexShader.replace("#include <common>", `#include <common>${vDecl}`).replace("#include <begin_vertex>", `#include <begin_vertex>${vMain}`);
		shader.fragmentShader = shader.fragmentShader.replace("#include <common>", `#include <common>${fDecl}`).replace("#include <color_fragment>", `#include <color_fragment>${fMain}`);
	};
	mat.customProgramCacheKey = () => `${prevKey}-paint${facade ? gate ? "G" : "F" : ""}${props ? "P" : ""}`;
}
//#endregion
//#region src/games/spout/town/render/ground.ts
/**
* Ground = one flat mesh of painted shapes (roads, lawns, water...) drawn in array order with
* depth writes off (painter's algorithm inside a single draw call), followed by an invisible
* depth-only plane. Spout Town never cuts them open (no pit: the hole count stays 0), so the depth
* plane hides the part of a building still below y=0 as it rises out of the ground.
*/
var Ground = class {
	group = new Group();
	decal;
	depth;
	constructor(map) {
		const pos = [];
		const col = [];
		const painted = groundPainted(map.id);
		const kinds = [];
		let kind = 0;
		const c = new Color();
		const setColour = (v) => {
			c.set(v);
			if (painted) kind = groundKind(map.id, c);
		};
		const tri = (ax, az, bx, bz, cx, cz) => {
			pos.push(ax, 0, az, cx, 0, cz, bx, 0, bz);
			for (let i = 0; i < 3; i++) col.push(c.r, c.g, c.b);
			if (painted) kinds.push(kind, kind, kind);
		};
		const quad = (pts) => {
			tri(pts[0][0], pts[0][1], pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
			tri(pts[0][0], pts[0][1], pts[2][0], pts[2][1], pts[3][0], pts[3][1]);
		};
		const rect = (x, z, w, d, r = 0) => {
			const hw = w / 2;
			const hd = d / 2;
			const cs = Math.cos(r);
			const sn = Math.sin(r);
			const p = (lx, lz) => [x + lx * cs - lz * sn, z + lx * sn + lz * cs];
			quad([
				p(-hw, -hd),
				p(hw, -hd),
				p(hw, hd),
				p(-hw, hd)
			]);
		};
		const segs = (r) => Math.max(12, Math.min(64, Math.round(r * 4)));
		const paint = (p) => {
			setColour(p.c);
			if (p.k === "rect") rect(p.x, p.z, p.w, p.d, p.r ?? 0);
			else if (p.k === "circle") {
				const n = segs(p.r);
				for (let i = 0; i < n; i++) {
					const a0 = i / n * Math.PI * 2;
					const a1 = (i + 1) / n * Math.PI * 2;
					tri(p.x, p.z, p.x + Math.cos(a0) * p.r, p.z + Math.sin(a0) * p.r, p.x + Math.cos(a1) * p.r, p.z + Math.sin(a1) * p.r);
				}
			} else {
				const n = segs(p.r1);
				for (let i = 0; i < n; i++) {
					const a0 = i / n * Math.PI * 2;
					const a1 = (i + 1) / n * Math.PI * 2;
					const [c0, s0, c1, s1] = [
						Math.cos(a0),
						Math.sin(a0),
						Math.cos(a1),
						Math.sin(a1)
					];
					quad([
						[p.x + c0 * p.r0, p.z + s0 * p.r0],
						[p.x + c0 * p.r1, p.z + s0 * p.r1],
						[p.x + c1 * p.r1, p.z + s1 * p.r1],
						[p.x + c1 * p.r0, p.z + s1 * p.r0]
					]);
				}
			}
		};
		setColour(map.outside);
		const out = map.size * 3;
		const band = out - map.half + 1;
		for (const k of [-1, 1]) {
			rect(0, k * (out - band / 2), out * 2, band);
			rect(k * (out - band / 2), 0, band, out * 2);
		}
		setColour(map.base);
		rect(0, 0, map.size, map.size);
		for (const p of map.paint) paint(p);
		const geo = new BufferGeometry();
		geo.setAttribute("position", new Float32BufferAttribute(pos, 3));
		geo.setAttribute("color", new Float32BufferAttribute(col, 3));
		if (painted) geo.setAttribute("gpaint", new Float32BufferAttribute(kinds, 1));
		const normals = new Float32Array(pos.length);
		for (let i = 1; i < normals.length; i += 3) normals[i] = 1;
		geo.setAttribute("normal", new BufferAttribute(normals, 3));
		geo.computeBoundingSphere();
		const mat = new MeshLambertMaterial({
			vertexColors: true,
			depthWrite: false
		});
		applyHoleCut(mat);
		if (painted) patchGroundPaint(mat);
		if (UNDERWORLD_MAPS.has(map.id)) patchUnderworld(mat);
		this.decal = new Mesh(geo, mat);
		this.decal.receiveShadow = true;
		this.decal.renderOrder = -2;
		this.decal.frustumCulled = false;
		const depthMat = new MeshBasicMaterial({ colorWrite: false });
		applyHoleCut(depthMat);
		const plane = new PlaneGeometry(map.size * 6, map.size * 6);
		plane.rotateX(-Math.PI / 2);
		this.depth = new Mesh(plane, depthMat);
		this.depth.renderOrder = -1;
		this.depth.frustumCulled = false;
		this.group.add(this.decal, this.depth);
	}
	dispose() {
		for (const m of [this.decal, this.depth]) {
			m.geometry.dispose();
			m.material.dispose();
		}
	}
};
//#endregion
//#region src/games/spout/town/render/holeView.ts
var SWIRL_MODE = {
	none: 0,
	spiral: 1,
	rings: 2,
	stars: 3,
	galaxy: 4
};
/**
* Spout Town's spout: Snack Hole's hole turned round. No pit any more (the ground is not cut
* open): a shallow pool of glowing water inside the ring, a bright rim, a soft outer glow and a
* low see-through column of spray rising from the rim. The skin's swirl pattern plays on the
* water; the upward droplets are particles (GameRenderer.render calls Particles.spray).
*/
var poolFrag = `
uniform vec3 uRim;
uniform vec3 uSwirl;
uniform float uTime;
uniform float uMode;
uniform float uPulse;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = atan(p.y, p.x);
  // Ripples running outward from the middle, like water pushed up from below.
  float ripple = 0.5 + 0.5 * sin(r * 18.0 - uTime * 5.0);
  float v = 0.0;
  if (uMode > 3.5) {
    float arms = sin(a * 2.0 + log(r + 0.05) * 6.0 - uTime * 1.5);
    v = smoothstep(0.2, 1.0, arms) * (1.0 - r);
    vec2 g = floor((p + 1.0) * 24.0);
    v += step(0.985, hash(g + floor(uTime * 0.5))) * 0.8;
  } else if (uMode > 2.5) {
    vec2 g = floor((p + 1.0) * 14.0 + vec2(uTime * 0.6, 0.0));
    v = step(0.93, hash(g)) * (1.0 - r * 0.7);
  } else if (uMode > 1.5) {
    v = smoothstep(0.55, 1.0, sin(r * 22.0 - uTime * 4.0)) * (1.0 - r);
  } else if (uMode > 0.5) {
    v = smoothstep(0.35, 1.0, sin(a * 3.0 + r * 12.0 + uTime * 3.5)) * (1.0 - r);
  }
  vec3 col = mix(uSwirl, uRim, 0.35 + 0.35 * ripple * r) + vec3(0.25) * (1.0 - r) * (0.6 + 0.4 * ripple);
  col += uRim * v * 0.6 + vec3(1.0) * v * 0.25;
  float alpha = (0.45 + 0.25 * r + 0.15 * ripple) * (0.85 + 0.15 * uPulse);
  gl_FragColor = vec4(col, alpha);
}
`;
var columnVert = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;
var columnFrag = `
uniform vec3 uGlow;
uniform float uTime;
uniform float uPulse;
varying vec2 vUv;
void main() {
  // vUv.x runs round the column, vUv.y from the rim (0) to the top (1).
  float streak = 0.5 + 0.5 * sin(vUv.x * 6.2832 * 14.0 + sin(vUv.x * 40.0) * 1.5);
  float flow = 0.5 + 0.5 * sin(vUv.y * 18.0 - uTime * 9.0 + vUv.x * 30.0);
  float fade = pow(1.0 - vUv.y, 1.6);
  float a = fade * (0.18 + 0.35 * streak * flow) * (0.8 + 0.4 * uPulse);
  gl_FragColor = vec4(uGlow * a, a);
}
`;
var glowFrag = `
uniform vec3 uGlow;
uniform float uPulse;
varying vec2 vUv;
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  // Ring geometry covers r in [inner, 1]; inner edge is the rim.
  float t = clamp((r - 0.74) / 0.26, 0.0, 1.0);
  float a = pow(1.0 - t, 2.2) * (0.6 + 0.3 * uPulse);
  gl_FragColor = vec4(uGlow * a, a);
}
`;
var basicVert = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;
/** Visual part of a spout: glowing pool, bright rim, soft glow and a low column of spray. */
var HoleView = class {
	helper;
	group = new Group();
	pool;
	column;
	rim;
	glow;
	uniforms = {
		uRim: { value: new Color() },
		uSwirl: { value: new Color() },
		uGlow: { value: new Color() },
		uTime: { value: 0 },
		uMode: { value: 1 },
		uPulse: { value: 0 }
	};
	rimMat;
	pulse = 0;
	constructor(skin, helper = false) {
		this.helper = helper;
		const u = this.uniforms;
		const poolGeo = new CircleGeometry(1, 48);
		poolGeo.rotateX(-Math.PI / 2);
		this.pool = new Mesh(poolGeo, new ShaderMaterial({
			uniforms: u,
			vertexShader: basicVert,
			fragmentShader: poolFrag,
			transparent: true,
			depthWrite: false,
			polygonOffset: true,
			polygonOffsetFactor: -1,
			polygonOffsetUnits: -1
		}));
		this.pool.renderOrder = 1;
		const colGeo = new CylinderGeometry(.97, 1, 1, 48, 1, true);
		colGeo.translate(0, .5, 0);
		this.column = new Mesh(colGeo, new ShaderMaterial({
			uniforms: u,
			vertexShader: columnVert,
			fragmentShader: columnFrag,
			transparent: true,
			depthWrite: false,
			blending: 2,
			side: 2
		}));
		this.column.renderOrder = 5;
		const rimGeo = new RingGeometry(1, 1.08, 64);
		rimGeo.rotateX(-Math.PI / 2);
		this.rimMat = new MeshBasicMaterial({
			color: 16777215,
			transparent: true,
			depthWrite: false,
			polygonOffset: true,
			polygonOffsetFactor: -2,
			polygonOffsetUnits: -2
		});
		this.rim = new Mesh(rimGeo, this.rimMat);
		this.rim.renderOrder = 2;
		const glowGeo = new RingGeometry(1, 1.35, 64);
		glowGeo.rotateX(-Math.PI / 2);
		const uv = glowGeo.getAttribute("uv");
		const posAttr = glowGeo.getAttribute("position");
		for (let i = 0; i < uv.count; i++) {
			const x = posAttr.getX(i) / 1.35;
			const z = posAttr.getZ(i) / 1.35;
			uv.setXY(i, x * .5 + .5, -z * .5 + .5);
		}
		this.glow = new Mesh(glowGeo, new ShaderMaterial({
			uniforms: u,
			vertexShader: basicVert,
			fragmentShader: glowFrag,
			transparent: true,
			depthWrite: false,
			blending: 2,
			polygonOffset: true,
			polygonOffsetFactor: -1,
			polygonOffsetUnits: -1
		}));
		this.glow.renderOrder = 1;
		this.group.add(this.pool, this.glow, this.rim, this.column);
		this.setSkin(skin);
	}
	setSkin(skin) {
		const u = this.uniforms;
		u.uRim.value.set(skin.rim);
		u.uSwirl.value.set(skin.swirlColor);
		u.uGlow.value.set(skin.glow);
		u.uMode.value = SWIRL_MODE[skin.swirl];
		if (this.helper) u.uGlow.value.multiplyScalar(.6);
		this.rimMat.color.set(skin.rim);
	}
	/** `dt` (real frame seconds) eases the pulse back down. */
	update(x, z, r, time, visible = true, dt = 1 / 60) {
		this.group.visible = visible && r > .01;
		this.pool.position.set(x, .03, z);
		this.pool.scale.set(r, 1, r);
		this.rim.position.set(x, .04, z);
		this.rim.scale.set(r, 1, r);
		this.glow.position.set(x, .035, z);
		this.glow.scale.set(r, 1, r);
		const colH = Math.min(.6 + r * .55, 6) * (1 + .25 * Math.min(1, this.pulse));
		this.column.position.set(x, 0, z);
		this.column.scale.set(r * 1.02, colH, r * 1.02);
		this.uniforms.uTime.value = time;
		this.pulse *= Math.exp(-5 * dt);
		this.uniforms.uPulse.value = Math.min(1, this.pulse);
	}
	dispose() {
		this.group.traverse((o) => {
			if (o instanceof Mesh) {
				o.geometry.dispose();
				o.material.dispose();
			}
		});
	}
};
//#endregion
//#region src/games/spout/town/render/motion.ts
var query = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
/** The OS asks for reduced motion: skip screen shake, the dash FOV punch and full-screen flashes. */
function reducedMotion() {
	return query?.matches ?? false;
}
//#endregion
//#region src/games/spout/art/marks/smoke-arrow.webp?url
var smoke_arrow_default = new URL("smoke-arrow-B_SVdlqw.webp", import.meta.url).href;
/** Colours of the hints, for the outlines and the ghost tint. */
var HINT_COLORS = {
	[1]: 3534954,
	[2]: 16773544,
	[3]: 9410206
};
/** A plot's hint from its footprint and the fit limits now and NEXT_LEVELS sizes up. */
function plotHint(f, fitNow, fitNext) {
	if (f <= fitNow) return 1;
	if (f <= fitNext) return 2;
	return 3;
}
/** The fit limits plotHint is given: the spout's fit now (Mega Spout included) and NEXT_LEVELS sizes up. */
function hintLimits(w) {
	const h = w.main;
	const mega = h.baseR > 0 ? h.r / h.baseR : 1;
	const fitNow = SIZE$1.fit * h.r;
	const next = Math.min(h.level + 2, w.cfg.maxLevel);
	return {
		fitNow,
		fitNext: Math.max(fitNow, SIZE$1.fit * radiusForLevel(next) * mega)
	};
}
/** Unit square frame (x, z in -0.5..0.5) of `border` width, with an optional see-through fill. */
function frameGeometry(border, fillAlpha, dashes = 0) {
	const pos = [];
	const col = [];
	const quad = (x0, z0, x1, z1, a) => {
		pos.push(x0, 0, z0, x0, 0, z1, x1, 0, z1, x0, 0, z0, x1, 0, z1, x1, 0, z0);
		for (let i = 0; i < 6; i++) col.push(1, 1, 1, a);
	};
	const o = .5;
	const i = .5 - border;
	if (dashes > 0) {
		const seg = 1 / (dashes * 2 - 1);
		for (let k = 0; k < dashes; k++) {
			const a = -.5 + k * 2 * seg;
			const b = a + seg;
			quad(a, -.5, b, -i, 1);
			quad(a, i, b, o, 1);
			quad(-.5, a, -i, b, 1);
			quad(i, a, o, b, 1);
		}
	} else {
		quad(-.5, -.5, o, -i, 1);
		quad(-.5, i, o, o, 1);
		quad(-.5, -i, -i, i, 1);
		quad(i, -i, o, i, 1);
	}
	if (fillAlpha > 0) quad(-i, -i, i, i, fillAlpha);
	const g = new BufferGeometry();
	g.setAttribute("position", new Float32BufferAttribute(pos, 3));
	g.setAttribute("color", new Float32BufferAttribute(col, 4));
	return g;
}
/** The help (arrows over the plots, edge arrows, count) turns on for this share of the round's plots, and at least one. */
var LAST_PLOTS_SHARE = .1;
/** How many plots count as "the last ones" in a round of `total` buildable plots (at least 1). */
function lastPlotsLimit(total) {
	return Math.max(1, Math.round(total * LAST_PLOTS_SHARE));
}
/** True when `left` unbuilt plots (of `total`) are the last 10%: time to point them out. */
function inLastPlots(left, total) {
	return total > 0 && left > 0 && left <= lastPlotsLimit(total);
}
/**
* Buildable plots still waiting. Only props that count toward the map % do (weight > 0): event
* props (UFO drops, stampedes) are DORMANT off stage or just visiting, so they never count.
*/
function countPlotsLeft(w) {
	let left = 0;
	for (const o of w.objects) if (o.state === 0 && o.w > 0) left++;
	return left;
}
/** The painted smoky dark arrow (points straight down): the last-plots marker, in the world and at the screen edge. */
var SMOKE_ARROW_URL = Object.values(/* @__PURE__ */ Object.assign({ "../../art/marks/smoke-arrow.webp": smoke_arrow_default }))[0] ?? "";
/** Glow colours behind the arrow, by fit state (light, so the dark arrow reads on dark ground too). */
var GLOW_COLORS = {
	[1]: 7208864,
	[2]: 15984383,
	[3]: 10133674
};
var ARROW_ASPECT = 192 / 256;
/** Seconds per bounce, and the bounce height in world units. */
var BOUNCE_PERIOD = .6;
var BOUNCE_AMP = 1.3;
function haloTexture() {
	const c = document.createElement("canvas");
	c.width = c.height = 128;
	const g = c.getContext("2d");
	const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
	grad.addColorStop(0, "rgba(255,255,255,0.95)");
	grad.addColorStop(.35, "rgba(255,255,255,0.55)");
	grad.addColorStop(.7, "rgba(200,170,255,0.18)");
	grad.addColorStop(1, "rgba(200,170,255,0)");
	g.fillStyle = grad;
	g.fillRect(0, 0, 128, 128);
	const t = new CanvasTexture(c);
	t.colorSpace = SRGBColorSpace;
	return t;
}
var _m$2 = new Matrix4();
var _q$2 = new Quaternion();
var _p$2 = new Vector3();
var _s$2 = new Vector3();
var _c$2 = new Color();
var _up$1 = new Vector3(0, 1, 0);
/**
* Flat outlines on the ground under every unbuilt plot, one instanced mesh per hint: fits now
* (solid green frame with a see-through green fill, gently pulsing), fits one or two sizes up
* (pale dashed frame: the next goal) and too big (thin grey frame). Rebuilt only when a plot
* changes (built, moved, arrived) or the fit limits move.
*/
var PlotMarks = class {
	group = new Group();
	/** Hint per object id (World.objects index). */
	hint = /* @__PURE__ */ new Uint8Array(0);
	/** A plot changed since the last rebuild. */
	dirty = true;
	meshes = [];
	mats = [];
	lastFit = -1;
	lastNext = -1;
	/** Buildable plots in the round, and how many are still unbuilt (as of the last rebuild). */
	total = 0;
	left = 0;
	/** The last-10% help is on: arrows are drawn over the plots and the HUD shows arrows and the count. */
	helping = false;
	/** Only in a real round (not the hub's demo). Set by the renderer each frame. */
	helpAllowed = false;
	/** Low graphics or reduced motion: arrows stay, but do not bounce or pulse. */
	calm = false;
	lastAllowed = false;
	/** Bouncing smoky arrows (camera-facing sprites) over the plots left in the last 10%. */
	slots = [];
	targets = [];
	arrowTex = null;
	haloTex = null;
	/** Camera distance / normal distance: keeps the arrows a readable size on screen when zoomed out. Set by the renderer. */
	viewScale = 1;
	/** Where each plot was drawn at the last rebuild (NaN: not drawn), to spot plots that moved. */
	px = /* @__PURE__ */ new Float32Array(0);
	pz = /* @__PURE__ */ new Float32Array(0);
	constructor() {
		const geos = [
			frameGeometry(.12, .28),
			frameGeometry(.1, 0, 3),
			frameGeometry(.07, .08)
		];
		const alphas = [
			1,
			.85,
			.55
		];
		for (let k = 0; k < 3; k++) {
			const mat = new MeshBasicMaterial({
				vertexColors: true,
				transparent: true,
				opacity: alphas[k],
				depthWrite: false,
				polygonOffset: true,
				polygonOffsetFactor: -1,
				polygonOffsetUnits: -1
			});
			const mesh = new InstancedMesh(geos[k], mat, 1);
			mesh.count = 0;
			mesh.frustumCulled = false;
			mesh.renderOrder = 0;
			this.mats.push(mat);
			this.meshes.push(mesh);
			this.group.add(mesh);
		}
	}
	/** New round: sizes the meshes for every prop of the world. */
	setWorld(w) {
		const n = Math.max(1, w.objects.length);
		for (let k = 0; k < 3; k++) {
			const old = this.meshes[k];
			if (old.instanceMatrix.count < n) {
				const mesh = new InstancedMesh(old.geometry, this.mats[k], n);
				mesh.frustumCulled = false;
				mesh.renderOrder = old.renderOrder;
				mesh.instanceMatrix.setUsage(DynamicDrawUsage);
				this.group.remove(old);
				old.dispose();
				this.meshes[k] = mesh;
				this.group.add(mesh);
			}
			this.meshes[k].count = 0;
		}
		this.targets.length = 0;
		this.showArrows(0);
		this.total = 0;
		for (const o of w.objects) if (o.w > 0) this.total++;
		this.left = this.total;
		this.helping = false;
		this.hint = new Uint8Array(w.objects.length);
		this.px = new Float32Array(w.objects.length).fill(NaN);
		this.pz = new Float32Array(w.objects.length).fill(NaN);
		this.dirty = true;
		this.lastFit = -1;
	}
	/** A plot is not where its outline was drawn (it walked, dropped in, or just arrived). */
	moved(o) {
		return o.id >= this.px.length || this.px[o.id] !== Math.fround(o.x) || this.pz[o.id] !== Math.fround(o.z);
	}
	/**
	* Re-sorts the plots into the three outline meshes when something changed. Returns true when
	* it did (so the ghosts can pick up their new hint colours).
	*/
	update(w, time) {
		this.mats[0].opacity = .8 + .2 * Math.sin(time * 5);
		this.animateArrows(time);
		const { fitNow, fitNext } = hintLimits(w);
		const flipped = this.helpAllowed !== this.lastAllowed;
		this.lastAllowed = this.helpAllowed;
		const moved = Math.abs(fitNow - this.lastFit) > this.lastFit * .004 || Math.abs(fitNext - this.lastNext) > this.lastNext * .004;
		if (!this.dirty && !moved && !flipped) return false;
		this.dirty = false;
		this.lastFit = fitNow;
		this.lastNext = fitNext;
		if (this.hint.length !== w.objects.length) {
			this.hint = new Uint8Array(w.objects.length);
			this.px = new Float32Array(w.objects.length);
			this.pz = new Float32Array(w.objects.length);
		}
		const counts = [
			0,
			0,
			0
		];
		const objs = w.objects;
		this.left = countPlotsLeft(w);
		this.helping = this.helpAllowed && inLastPlots(this.left, this.total);
		this.targets.length = 0;
		for (let i = 0; i < objs.length; i++) {
			const o = objs[i];
			if (o.state !== 0) {
				this.hint[i] = 0;
				this.px[i] = this.pz[i] = NaN;
				continue;
			}
			this.px[i] = o.x;
			this.pz[i] = o.z;
			const hint = plotHint(o.f, fitNow, fitNext);
			this.hint[i] = hint;
			const mesh = this.meshes[hint - 1];
			const def = OBJECT_TYPES[o.t];
			const sx = Math.max(.7, def.w * o.s * 1.04);
			const sz = Math.max(.7, def.d * o.s * 1.04);
			_q$2.setFromAxisAngle(_up$1, o.rot);
			_p$2.set(o.x, .02, o.z);
			_s$2.set(sx, 1, sz);
			_m$2.compose(_p$2, _q$2, _s$2);
			const k = counts[hint - 1]++;
			mesh.setMatrixAt(k, _m$2);
			mesh.setColorAt(k, _c$2.setHex(HINT_COLORS[hint]));
			if (this.helping && !o.event) {
				const big = Math.max(sx, sz);
				this.targets.push({
					x: o.x,
					z: o.z,
					h: 1.4 + big * .12,
					size: 2.7 + Math.min(1.5, big * .1),
					hint
				});
			}
		}
		this.showArrows(this.targets.length);
		this.animateArrows(time);
		for (let k = 0; k < 3; k++) {
			const mesh = this.meshes[k];
			mesh.count = counts[k];
			mesh.visible = counts[k] > 0;
			mesh.instanceMatrix.needsUpdate = true;
			if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
		}
		return true;
	}
	/** Makes sure `n` arrow slots exist and only the first `n` show. */
	showArrows(n) {
		if (n > 0 && typeof document !== "undefined") {
			if (!this.arrowTex) {
				this.arrowTex = new TextureLoader().load(SMOKE_ARROW_URL);
				this.arrowTex.colorSpace = SRGBColorSpace;
				this.haloTex = haloTexture();
			}
			while (this.slots.length < n) {
				const gm = new SpriteMaterial({
					map: this.haloTex,
					transparent: true,
					depthTest: false,
					depthWrite: false,
					opacity: .9
				});
				const am = new SpriteMaterial({
					map: this.arrowTex,
					transparent: true,
					depthTest: false,
					depthWrite: false
				});
				const glow = new Sprite(gm);
				const arrow = new Sprite(am);
				arrow.center.set(.5, 0);
				glow.renderOrder = 20;
				arrow.renderOrder = 21;
				glow.frustumCulled = arrow.frustumCulled = false;
				this.group.add(glow, arrow);
				this.slots.push({
					glow,
					arrow
				});
			}
		}
		for (let i = 0; i < this.slots.length; i++) this.slots[i].glow.visible = this.slots[i].arrow.visible = i < n && i < this.slots.length;
	}
	/** Bounce every arrow (a smooth hop with a little squash and a breathing glow); static when calm. */
	animateArrows(time) {
		const n = Math.min(this.targets.length, this.slots.length);
		for (let i = 0; i < n; i++) {
			const t = this.targets[i];
			const sl = this.slots[i];
			const ph = this.calm ? .25 : (time / BOUNCE_PERIOD + i * .17) % 1;
			const hop = this.calm ? .5 : Math.abs(Math.sin(ph * Math.PI));
			const k = this.viewScale;
			const hgt = t.size * k;
			const squash = this.calm ? 1 : 1 + .08 * (1 - hop) * (1 - hop);
			sl.arrow.position.set(t.x, t.h + hop * BOUNCE_AMP * k, t.z);
			sl.arrow.scale.set(hgt * ARROW_ASPECT * (2 - squash), hgt * squash, 1);
			sl.glow.position.set(t.x, sl.arrow.position.y + hgt * .5, t.z);
			const g = hgt * 1.45;
			sl.glow.scale.set(g, g, 1);
			const m = sl.glow.material;
			m.color.setHex(GLOW_COLORS[t.hint]);
			m.opacity = this.calm ? .95 : .85 + .15 * Math.sin(time * 5 + i);
		}
	}
	dispose() {
		for (const m of this.meshes) {
			m.geometry.dispose();
			m.dispose();
		}
		for (const m of this.mats) m.dispose();
		for (const sl of this.slots) {
			this.group.remove(sl.glow, sl.arrow);
			sl.glow.material.dispose();
			sl.arrow.material.dispose();
		}
		this.slots.length = 0;
		this.arrowTex?.dispose();
		this.haloTex?.dispose();
	}
};
//#endregion
//#region src/games/spout/town/render/geo.ts
var _m$1 = new Matrix4();
var _q$1 = new Quaternion();
var _e = new Euler();
var _p$1 = new Vector3();
var _s$1 = new Vector3();
var _c$1 = new Color();
/** Builds a geometry from triangles of a convex solid, fixing winding so faces point outward. */
function convex(tris) {
	let cx = 0;
	let cy = 0;
	let cz = 0;
	for (const v of tris) {
		cx += v[0];
		cy += v[1];
		cz += v[2];
	}
	cx /= tris.length;
	cy /= tris.length;
	cz /= tris.length;
	const out = [];
	for (let i = 0; i < tris.length; i += 3) {
		const [a, b, c] = [
			tris[i],
			tris[i + 1],
			tris[i + 2]
		];
		const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
		const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
		const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
		const mx = (a[0] + b[0] + c[0]) / 3 - cx, my = (a[1] + b[1] + c[1]) / 3 - cy, mz = (a[2] + b[2] + c[2]) / 3 - cz;
		if (nx * mx + ny * my + nz * mz < 0) out.push(...a, ...c, ...b);
		else out.push(...a, ...b, ...c);
	}
	const g = new BufferGeometry();
	g.setAttribute("position", new BufferAttribute(new Float32Array(out), 3));
	g.computeVertexNormals();
	return g;
}
/**
* Tiny low-poly modelling kit: primitives with flat vertex colours merged into one geometry.
* Every part carries a `tintable` attribute so instanced meshes can recolour only some parts.
*/
var G = class {
	parts = [];
	add(geo, color, x, y, z, o = {}) {
		const g = geo.index ? geo.toNonIndexed() : geo;
		geo.dispose();
		if (g.getAttribute("uv")) g.deleteAttribute("uv");
		if (g.getAttribute("uv1")) g.deleteAttribute("uv1");
		_e.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0);
		_q$1.setFromEuler(_e);
		_m$1.compose(_p$1.set(x, y, z), _q$1, _s$1.set(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1));
		g.applyMatrix4(_m$1);
		const n = g.getAttribute("position").count;
		const col = new Float32Array(n * 3);
		if (o.tint) {
			const v = Math.max(color >> 16 & 255, color >> 8 & 255, color & 255) / 255;
			const g = Math.round(Math.min(1, Math.max(.5, v / .91)) * 255);
			_c$1.setHex(g << 16 | g << 8 | g);
		} else _c$1.setHex(color);
		for (let i = 0; i < n; i++) {
			col[i * 3] = _c$1.r;
			col[i * 3 + 1] = _c$1.g;
			col[i * 3 + 2] = _c$1.b;
		}
		g.setAttribute("color", new BufferAttribute(col, 3));
		g.setAttribute("tintable", new BufferAttribute(new Float32Array(n).fill(o.tint ? 1 : 0), 1));
		this.parts.push(g);
		return this;
	}
	/** Box centred at (x, y, z). */
	box(w, h, d, x, y, z, color, o) {
		return this.add(new BoxGeometry(w, h, d), color, x, y, z, o);
	}
	/** Box resting on y (bottom face at y). */
	boxB(w, h, d, x, y, z, color, o) {
		return this.box(w, h, d, x, y + h / 2, z, color, o);
	}
	cyl(rt, rb, h, x, y, z, color, seg = 8, o) {
		return this.add(new CylinderGeometry(rt, rb, h, seg), color, x, y, z, o);
	}
	/** Cylinder resting on y. */
	cylB(rt, rb, h, x, y, z, color, seg = 8, o) {
		return this.cyl(rt, rb, h, x, y + h / 2, z, color, seg, o);
	}
	cone(r, h, x, y, z, color, seg = 8, o) {
		return this.add(new ConeGeometry(r, h, seg), color, x, y, z, o);
	}
	ball(r, x, y, z, color, detail = 0, o) {
		return this.add(new IcosahedronGeometry(r, detail), color, x, y, z, o);
	}
	sphere(r, x, y, z, color, ws = 10, hs = 7, o) {
		return this.add(new SphereGeometry(r, ws, hs), color, x, y, z, o);
	}
	dome(r, x, y, z, color, ws = 14, hs = 6, o) {
		return this.add(new SphereGeometry(r, ws, hs, 0, Math.PI * 2, 0, Math.PI / 2), color, x, y, z, o);
	}
	/** Wheel: cylinder lying along Z. */
	wheel(r, wdt, x, y, z, color = 2237739) {
		return this.cyl(r, r, wdt, x, y, z, color, 10, { rx: Math.PI / 2 });
	}
	/**
	* Triangular prism roof: ridge runs along X (length `len`), slopes span Z (`span`),
	* base at y, apex at y + h.
	*/
	roof(len, span, h, x, y, z, color, o) {
		const hl = len / 2;
		const hs = span / 2;
		const A = [
			-hl,
			0,
			-hs
		];
		const B = [
			-hl,
			0,
			hs
		];
		const C = [
			-hl,
			h,
			0
		];
		const D = [
			hl,
			0,
			-hs
		];
		const E = [
			hl,
			0,
			hs
		];
		const F = [
			hl,
			h,
			0
		];
		const tris = [
			A,
			C,
			B,
			D,
			E,
			F,
			A,
			D,
			F,
			A,
			F,
			C,
			B,
			C,
			F,
			B,
			F,
			E,
			A,
			B,
			E,
			A,
			E,
			D
		];
		return this.add(convex(tris), color, x, y, z, o);
	}
	/** Wedge: box whose top slopes from full height at -X to zero at +X. */
	wedge(w, h, d, x, y, z, color, o) {
		const hw = w / 2;
		const hd = d / 2;
		const A = [
			-hw,
			0,
			-hd
		];
		const B = [
			-hw,
			0,
			hd
		];
		const C = [
			hw,
			0,
			hd
		];
		const D = [
			hw,
			0,
			-hd
		];
		const E = [
			-hw,
			h,
			-hd
		];
		const F = [
			-hw,
			h,
			hd
		];
		const tris = [
			A,
			C,
			B,
			A,
			D,
			C,
			A,
			B,
			F,
			A,
			F,
			E,
			A,
			E,
			D,
			B,
			C,
			F,
			E,
			F,
			C,
			E,
			C,
			D
		];
		return this.add(convex(tris), color, x, y, z, o);
	}
	/** Pointed bow: prism whose base (width `beam` along Z) is at x and whose tip is `len` ahead (+X), base at y. */
	bow(len, h, beam, x, y, z, color, o) {
		const hb = beam / 2;
		const A = [
			0,
			0,
			-hb
		];
		const B = [
			0,
			0,
			hb
		];
		const C = [
			len,
			0,
			0
		];
		const D = [
			0,
			h,
			-hb
		];
		const E = [
			0,
			h,
			hb
		];
		const F = [
			len,
			h,
			0
		];
		const tris = [
			A,
			C,
			B,
			D,
			E,
			F,
			A,
			B,
			E,
			A,
			E,
			D,
			B,
			C,
			F,
			B,
			F,
			E,
			A,
			D,
			F,
			A,
			F,
			C
		];
		return this.add(convex(tris), color, x, y, z, o);
	}
	build() {
		const g = mergeGeometries(this.parts, false);
		for (const p of this.parts) p.dispose();
		this.parts = [];
		g.computeBoundingSphere();
		g.computeBoundingBox();
		return g;
	}
};
//#endregion
//#region src/games/spout/town/render/props.ts
/** Toy palette. */
var C = {
	white: 16250866,
	offwhite: 15394524,
	black: 2369067,
	dark: 3817287,
	grey: 9212829,
	lightgrey: 12896720,
	steel: 11121599,
	glass: 8308976,
	glassDark: 4161456,
	wood: 11038783,
	woodDark: 8015402,
	red: 15223370,
	darkred: 11022898,
	orange: 16091692,
	yellow: 16106818,
	green: 5025616,
	leaf: 6078282,
	leafDark: 4168250,
	pine: 3115594,
	blue: 3900150,
	navy: 2768750,
	skin: 15910043,
	brown: 9067059,
	pink: 16752324,
	purple: 10182117,
	stone: 14078148,
	brick: 12605502,
	gold: 15777856,
	cyan: 4579560,
	lamp: 16773800
};
function person(shirt, opts = {}) {
	const g = new G();
	g.boxB(.18, .82, .16, 0, 0, -.1, C.navy).boxB(.18, .82, .16, 0, 0, .1, C.navy);
	g.boxB(.26, .62, .42, 0, .8, 0, shirt, { tint: opts.tint });
	g.boxB(.14, .55, .12, 0, .85, -.28, shirt, { tint: opts.tint }).boxB(.14, .55, .12, 0, .85, .28, shirt, { tint: opts.tint });
	if (opts.vest) g.boxB(.28, .4, .44, 0, .95, 0, C.orange);
	g.box(.28, .3, .28, 0, 1.57, 0, C.skin);
	if (opts.hat !== void 0) g.cylB(.2, .22, .14, 0, 1.71, 0, opts.hat, 10);
	else if (opts.cap !== void 0) g.boxB(.34, .1, .32, .02, 1.72, 0, opts.cap);
	else g.boxB(.3, .08, .3, -.01, 1.72, 0, C.woodDark);
	return g.build();
}
function car(body, tint, extra) {
	const g = new G();
	g.boxB(4.1, .75, 1.85, 0, .3, 0, body, { tint });
	g.boxB(2.2, .55, 1.65, -.25, 1.05, 0, C.glass);
	g.boxB(2, .1, 1.6, -.25, 1.58, 0, body, { tint });
	g.box(.06, .18, .4, 2.06, .75, -.6, C.lamp).box(.06, .18, .4, 2.06, .75, .6, C.lamp);
	g.box(.06, .16, .36, -2.06, .78, -.62, C.red).box(.06, .16, .36, -2.06, .78, .62, C.red);
	for (const x of [-1.35, 1.35]) for (const z of [-.85, .85]) g.wheel(.38, .3, x, .38, z);
	extra?.(g);
	return g.build();
}
function bandedTower(g, w, d, y0, h, wall, glass, floor, tint) {
	g.boxB(w, h, d, 0, y0, 0, wall, { tint });
	for (let y = y0 + floor * .45; y < y0 + h - floor * .4; y += floor) g.boxB(w + .08, floor * .5, d + .08, 0, y, 0, glass);
}
/**
* Airliner, nose toward +X, in units of `scale`: fuselage radius 1 centred at y = 2, low wings
* swept back, engines hanging under the wings, a swept fin and tailplane, and wheeled gear.
*/
function plane(scale, livery, engines, hump = false) {
	const g = new G();
	const s = scale;
	const fy = 2 * s;
	g.cyl(1 * s, 1 * s, 13 * s, 0, fy, 0, C.white, 14, { rz: Math.PI / 2 });
	g.cone(1 * s, 2 * s, 7.5 * s, fy, 0, C.white, 14, { rz: -Math.PI / 2 });
	g.cone(1 * s, 2.4 * s, -7.7 * s, fy, 0, C.white, 14, { rz: Math.PI / 2 });
	g.box(12.6 * s, .22 * s, 2.03 * s, -.2 * s, fy - .15 * s, 0, livery, { tint: true });
	g.box(10.5 * s, .13 * s, 2.02 * s, -.4 * s, fy + .3 * s, 0, C.dark);
	if (hump) {
		g.cyl(.72 * s, .72 * s, 4.6 * s, 3.5 * s, fy + .55 * s, 0, C.white, 12, { rz: Math.PI / 2 });
		g.cone(.72 * s, 1.6 * s, 6.6 * s, fy + .55 * s, 0, C.white, 12, { rz: -Math.PI / 2 });
		g.cone(.72 * s, 2.4 * s, 0, fy + .55 * s, 0, C.white, 12, { rz: Math.PI / 2 });
		g.box(.4 * s, .24 * s, 1 * s, 6.1 * s, fy + .95 * s, 0, C.glassDark);
	} else g.box(.5 * s, .26 * s, 1 * s, 6.65 * s, fy + .82 * s, 0, C.glassDark);
	const sweep = .35;
	const wingX = -.6 * s;
	const wingY = 1.55 * s;
	const span = 7 * s;
	const wingZ = 4.1 * s;
	for (const side of [-1, 1]) {
		g.box(3.2 * s, .16 * s, span, wingX, wingY, side * wingZ, C.offwhite, { ry: -side * sweep });
		g.box(1.4 * s, .12 * s, 2.6 * s, -7.4 * s, fy + .35 * s, side * 1.5 * s, C.offwhite, { ry: -side * .4 });
	}
	const wingCentreX = (z) => wingX - (Math.abs(z) - wingZ) * Math.tan(sweep);
	const engZ = (engines === 4 ? [
		-5.3,
		-2.9,
		2.9,
		5.3
	] : [-3, 3]).map((z) => z * s);
	for (const z of engZ) {
		const x = wingCentreX(z) + 1.1 * s;
		g.cyl(.4 * s, .46 * s, 1.9 * s, x, 1.05 * s, z, C.lightgrey, 12, { rz: Math.PI / 2 });
		g.cyl(.36 * s, .36 * s, .05 * s, x + .96 * s, 1.05 * s, z, C.dark, 12, { rz: Math.PI / 2 });
		g.box(.9 * s, .35 * s, .12 * s, x - .1 * s, 1.4 * s, z, C.lightgrey);
	}
	g.wedge(3.2 * s, 2.7 * s, .22 * s, -6.4 * s, fy + .3 * s, 0, livery, { tint: true });
	const leg = (x, z, h) => {
		g.cylB(.07 * s, .07 * s, h, x, 0, z, C.dark, 6);
		g.wheel(.26 * s, .22 * s, x, .26 * s, z);
	};
	leg(5.2 * s, 0, 1.1 * s);
	for (const z of [-1.1, 1.1]) leg(-.9 * s, z * s, 1.5 * s);
	return g.build();
}
var BUILDERS = {
	cone: () => new G().boxB(.5, .05, .5, 0, 0, 0, C.orange).cone(.2, .68, 0, .39, 0, C.orange, 8).cyl(.13, .15, .12, 0, .4, 0, C.white, 8).build(),
	hydrant: () => new G().cylB(.2, .22, .08, 0, 0, 0, C.darkred, 8).cylB(.15, .15, .55, 0, .08, 0, C.red, 8).cylB(.17, .17, .08, 0, .6, 0, C.darkred, 8).ball(.15, 0, .72, 0, C.red).box(.36, .1, .1, 0, .45, 0, C.darkred).build(),
	trash: () => new G().cylB(.26, .22, .88, 0, 0, 0, 5212763, 8).cylB(.29, .29, .1, 0, .88, 0, 3959622, 8).build(),
	mailbox: () => new G().boxB(.1, .85, .1, 0, 0, 0, C.woodDark).boxB(.48, .28, .32, 0, .82, 0, C.blue).cyl(.16, .16, .48, 0, 1.1, 0, C.blue, 10, { rz: Math.PI / 2 }).boxB(.04, .22, .08, -.1, 1.05, .2, C.red).build(),
	sign: () => new G().cylB(.04, .04, 2, 0, 0, 0, C.grey, 6).cyl(.32, .32, .05, .06, 2.05, 0, C.red, 8, {
		rz: Math.PI / 2,
		rx: Math.PI / 8
	}).cyl(.26, .26, .06, .07, 2.05, 0, C.white, 8, {
		rz: Math.PI / 2,
		rx: Math.PI / 8
	}).cyl(.24, .24, .07, .075, 2.05, 0, C.red, 8, {
		rz: Math.PI / 2,
		rx: Math.PI / 8
	}).build(),
	lamp: () => new G().cylB(.12, .14, .3, 0, 0, 0, C.dark, 8).cylB(.06, .07, 4.1, 0, .3, 0, C.dark, 6).box(.9, .08, .08, .4, 4.35, 0, C.dark).box(.5, .16, .3, .75, 4.28, 0, C.dark).box(.42, .06, .24, .75, 4.18, 0, C.lamp).build(),
	bench: () => {
		const g = new G();
		g.boxB(1.8, .07, .5, 0, .42, .05, C.wood).boxB(1.8, .35, .06, 0, .5, -.24, C.wood);
		for (const x of [-.75, .75]) g.boxB(.07, .45, .45, x, 0, .05, C.dark).boxB(.07, .37, .08, x, .45, -.24, C.dark);
		return g.build();
	},
	barrier: () => {
		const g = new G();
		for (const x of [-.75, .75]) g.boxB(.08, 1, .35, x, 0, 0, C.dark);
		for (const y of [.55, .85]) for (let i = 0; i < 6; i++) g.box(.3, .2, .06, -.75 + i * .3, y, .05, i % 2 ? C.white : C.red);
		return g.build();
	},
	phonebooth: () => new G().boxB(.95, 2.25, .95, 0, 0, 0, C.red).boxB(.97, 1.4, .7, 0, .6, 0, C.glass).boxB(.7, 1.4, .97, 0, .6, 0, C.glass).boxB(1, .15, 1, 0, 2.25, 0, C.darkred).boxB(.6, .12, .98, 0, 2.05, 0, C.white).build(),
	busstop: () => {
		const g = new G();
		g.boxB(3.2, 2.1, .06, 0, .2, -.6, C.glass).boxB(3.3, .1, 1.4, 0, 2.4, -.05, C.dark);
		for (const x of [-1.55, 1.55]) g.boxB(.08, 2.4, .08, x, 0, -.6, C.dark).boxB(.08, 2.4, .08, x, 0, .55, C.dark);
		g.boxB(.06, 1.6, 1, 1.58, .5, 0, C.yellow);
		g.boxB(2.2, .08, .4, -.3, .45, -.35, C.wood);
		return g.build();
	},
	kiosk: () => {
		const g = new G();
		g.boxB(2, 1.9, 1.7, -.1, 0, 0, 3050327).boxB(2.1, .12, 1.8, -.1, 1.9, 0, 2321219);
		g.box(.9, .08, 1.9, 1.15, 1.75, 0, C.red, { rz: -.35 });
		for (let i = 0; i < 5; i++) g.boxB(.15, .6, .22, .95, .6, -.6 + i * .3, [
			C.yellow,
			C.blue,
			C.pink,
			C.white,
			C.orange
		][i]);
		return g.build();
	},
	flower: () => {
		const g = new G();
		g.cylB(.28, .2, .32, 0, 0, 0, 12740926, 8).ball(.28, 0, .45, 0, C.leaf);
		for (let i = 0; i < 5; i++) {
			const a = i / 5 * Math.PI * 2;
			g.ball(.1, Math.cos(a) * .18, .6, Math.sin(a) * .18, C.pink, 0, { tint: true });
		}
		return g.build();
	},
	rock: () => new G().ball(.45, 0, .22, 0, 10133670, 0, {
		sy: .6,
		sz: .9
	}).build(),
	bush: () => new G().ball(.5, -.1, .42, 0, C.leaf).ball(.38, .25, .38, .15, C.leafDark).ball(.35, .05, .6, -.2, C.leaf).build(),
	tree: () => new G().cylB(.18, .26, 2.3, 0, 0, 0, C.brown, 7).ball(1.25, 0, 3.5, 0, C.leaf, 1).ball(.85, .55, 3, .45, C.leafDark, 0).ball(.8, -.5, 4.1, -.3, 7328090, 0).build(),
	pine: () => new G().cylB(.16, .22, 1.4, 0, 0, 0, C.brown, 6).cone(1.1, 2.4, 0, 2.4, 0, C.pine, 8).cone(.85, 2, 0, 3.7, 0, 3645525, 8).cone(.58, 1.6, 0, 4.9, 0, C.pine, 8).build(),
	palm: () => {
		const g = new G();
		for (let i = 0; i < 6; i++) g.cylB(.2 - i * .015, .22 - i * .015, 1, i * .12, i * .98, 0, 10254922, 7, { rz: -.12 });
		for (let i = 0; i < 6; i++) {
			const a = i / 6 * Math.PI * 2;
			g.box(2.2, .08, .5, .7 + Math.cos(a) * 1, 5.9, Math.sin(a) * 1, C.leafDark, {
				ry: -a,
				rz: -.35
			});
		}
		g.ball(.3, .7, 5.95, 0, C.brown);
		return g.build();
	},
	person: () => person(C.red, { tint: true }),
	worker: () => person(C.blue, {
		hat: C.yellow,
		vest: true
	}),
	pilot: () => person(C.white, { cap: C.navy }),
	dog: () => {
		const g = new G();
		g.boxB(.6, .26, .24, 0, .3, 0, C.white, { tint: true });
		g.box(.26, .24, .22, .38, .62, 0, C.white, { tint: true }).box(.12, .1, .12, .54, .58, 0, C.dark);
		for (const x of [-.22, .22]) for (const z of [-.08, .08]) g.boxB(.07, .3, .07, x, 0, z, C.white, { tint: true });
		g.box(.25, .06, .06, -.38, .6, 0, C.white, {
			tint: true,
			rz: .7
		});
		return g.build();
	},
	gnome: () => new G().cylB(.12, .14, .2, 0, 0, 0, C.blue, 8).ball(.09, 0, .27, 0, C.skin).cone(.075, .16, .08, .2, 0, C.white, 6, { rx: Math.PI }).cone(.1, .22, 0, .42, 0, C.red, 8).build(),
	picnic: () => {
		const g = new G();
		g.boxB(2, .08, .8, 0, .72, 0, C.wood);
		for (const z of [-.65, .65]) g.boxB(2, .06, .3, 0, .42, z, C.wood);
		for (const x of [-.8, .8]) {
			g.box(.08, .86, .08, x, .39, -.3, C.woodDark, { rx: .5 }).box(.08, .86, .08, x, .39, .3, C.woodDark, { rx: -.5 });
			g.boxB(.08, .06, 1.6, x, .36, 0, C.woodDark);
		}
		return g.build();
	},
	slide: () => {
		const g = new G();
		for (const z of [-.4, .4]) g.boxB(.08, 2.2, .08, -1.4, 0, z, C.blue).boxB(.08, 1.6, .08, -.9, 0, z, C.blue);
		for (let y = .3; y < 1.6; y += .35) g.box(.06, .06, .8, -1.4, y, 0, C.yellow);
		g.boxB(.6, .1, .9, -1.15, 1.55, 0, C.yellow);
		g.box(2.7, .08, .7, .35, .85, 0, C.red, { rz: -.55 });
		g.box(2.7, .2, .06, .35, .95, -.36, C.red, { rz: -.55 }).box(2.7, .2, .06, .35, .95, .36, C.red, { rz: -.55 });
		return g.build();
	},
	swing: () => {
		const g = new G();
		const top = 2.35;
		const spread = .85;
		const lean = Math.atan2(spread, top);
		const len = Math.hypot(spread, top) + .06;
		for (const x of [-1.55, 1.55]) {
			for (const s of [-1, 1]) {
				g.box(.12, len, .12, x, top / 2, s * spread / 2, C.red, { rx: -s * lean });
				g.cylB(.11, .13, .08, x, 0, s * spread, C.darkred, 8);
			}
			g.box(.08, .08, 1.148936170212766, x, .9, 0, C.darkred);
			g.ball(.11, x, top, 0, C.darkred);
		}
		g.cyl(.08, .08, 3.3, 0, top, 0, C.red, 8, { rz: Math.PI / 2 });
		const seatY = .55;
		const chain = 1.75;
		for (const [x, seat] of [[-.7, C.yellow], [.7, C.blue]]) {
			g.box(.03, chain, .03, x - .2, 1.455, 0, C.grey).box(.03, chain, .03, x + .2, 1.455, 0, C.grey);
			g.boxB(.52, .06, .26, x, seatY, 0, seat);
		}
		return g.build();
	},
	statue: () => new G().boxB(1.6, 1.2, 1.6, 0, 0, 0, C.stone).boxB(1.8, .15, 1.8, 0, 1.2, 0, C.offwhite).cylB(.3, .4, 1.6, 0, 1.35, 0, 6988682, 8).ball(.28, 0, 3.2, 0, 6988682).box(.15, .9, .15, 0, 3.3, .38, 6988682, { rx: .3 }).cone(.12, .35, 0, 3.85, .52, C.gold, 6).build(),
	fountain: () => new G().cylB(2, 2, .55, 0, 0, 0, C.stone, 16).cylB(1.75, 1.75, .08, 0, .52, 0, 6078704, 16).cylB(.3, .38, 1.5, 0, .5, 0, C.stone, 8).cylB(.85, .4, .3, 0, 1.6, 0, C.stone, 12).cylB(.72, .72, .06, 0, 1.87, 0, 6078704, 12).cone(.25, .7, 0, 2.25, 0, 12446207, 8).build(),
	bike: () => {
		const g = new G();
		g.cyl(.33, .33, .05, -.55, .33, 0, C.black, 12, { rx: Math.PI / 2 }).cyl(.33, .33, .05, .55, .33, 0, C.black, 12, { rx: Math.PI / 2 });
		g.box(1.1, .06, .06, 0, .6, 0, C.red, { tint: true }).box(.06, .6, .06, -.15, .55, 0, C.red, {
			tint: true,
			rz: .3
		});
		g.box(.06, .6, .06, .5, .65, 0, C.red, {
			tint: true,
			rz: -.2
		});
		g.box(.25, .06, .12, -.25, .9, 0, C.black).box(.06, .06, .5, .58, .98, 0, C.dark);
		return g.build();
	},
	car: () => car(C.red, true),
	taxi: () => car(C.yellow, false, (g) => g.boxB(.6, .18, .35, -.25, 1.68, 0, C.white).box(4.12, .12, 1.87, 0, .75, 0, C.black)),
	van: () => {
		const g = new G();
		g.boxB(4.7, 1.75, 2.05, 0, .35, 0, C.white, { tint: true });
		g.boxB(.6, .8, 1.9, 2.1, 1.1, 0, C.glass, { rz: .15 });
		g.boxB(3.4, .5, 2.08, -.5, 1.35, 0, C.glass);
		for (const x of [-1.5, 1.6]) for (const z of [-.95, .95]) g.wheel(.4, .3, x, .4, z);
		return g.build();
	},
	icecream: () => {
		const g = new G();
		g.boxB(4.9, 2, 2.15, 0, .35, 0, C.white);
		g.boxB(4.92, .35, 2.17, 0, .9, 0, C.pink);
		g.boxB(.7, .8, 2, 2.15, 1.3, 0, C.glass, { rz: .15 });
		g.boxB(1.8, .9, .05, -.6, 1.25, 1.08, C.glassDark);
		g.cone(.35, .8, -.8, 2.75, 0, 15908976, 8, { rx: Math.PI }).ball(.42, -.8, 3.2, 0, C.pink, 1);
		for (const x of [-1.6, 1.6]) for (const z of [-1, 1]) g.wheel(.42, .3, x, .42, z);
		return g.build();
	},
	truck: () => {
		const g = new G();
		g.boxB(1.9, 2.3, 2.4, 3, .5, 0, C.red, { tint: true });
		g.boxB(.1, .9, 2.1, 3.96, 1.6, 0, C.glass);
		g.boxB(5.8, 2.8, 2.55, -1, .6, 0, C.offwhite);
		for (const x of [
			-3,
			-1.9,
			3
		]) for (const z of [-1.15, 1.15]) g.wheel(.5, .35, x, .5, z);
		return g.build();
	},
	schoolbus: () => {
		const g = new G();
		g.boxB(7.4, 2.3, 2.45, -.7, .45, 0, C.yellow);
		g.boxB(7.31, .7, 2.47, -.755, 1.75, 0, C.glassDark);
		g.boxB(7.42, .12, 2.49, -.72, 1.2, 0, C.black);
		g.boxB(.06, .7, 2.2, 3.02, 1.75, 0, C.glass).boxB(.08, .72, .08, 3.03, 1.74, 0, C.yellow);
		for (const z of [-.9, .9]) g.boxB(.06, .16, .26, 3.02, 2.52, z, C.red);
		g.boxB(1.5, 1.05, 2.2, 3.75, .45, 0, C.yellow);
		g.boxB(.06, .55, 1.1, 4.52, .75, 0, C.dark);
		for (const z of [-.8, .8]) g.box(.06, .22, .28, 4.52, 1.15, z, C.lamp);
		g.boxB(.2, .22, 2.35, 4.58, .38, 0, C.black);
		for (const x of [-3, 3.7]) for (const z of [-1.1, 1.1]) g.wheel(.5, .35, x, .5, z);
		return g.build();
	},
	bus: () => {
		const g = new G();
		g.boxB(9.9, 2.6, 2.55, 0, .45, 0, C.blue, { tint: false });
		g.boxB(9.92, .9, 2.57, 0, 1.6, 0, C.glassDark);
		g.boxB(.1, 1.6, 2.2, 4.96, .95, 0, C.glass);
		g.boxB(9, .2, 2, 0, 3.05, 0, C.offwhite);
		g.boxB(9.94, .25, 2.59, 0, .75, 0, C.white);
		for (const x of [-3.4, 3.2]) for (const z of [-1.15, 1.15]) g.wheel(.5, .35, x, .5, z);
		return g.build();
	},
	shed: () => new G().boxB(2.4, 1.7, 2, 0, 0, 0, C.wood).roof(2.6, 2.3, .7, 0, 1.7, 0, C.darkred).boxB(.06, 1.2, .7, 1.21, 0, 0, C.woodDark).build(),
	house: () => {
		const g = new G();
		g.boxB(6, 3.4, 5.6, 0, 0, 0, C.offwhite, { tint: true });
		g.roof(6.6, 6.8, 2.4, 0, 3.4, 0, C.red, { ry: Math.PI / 2 });
		g.boxB(.1, 2, 1.1, 3, 0, 0, C.woodDark);
		for (const z of [-1.8, 1.8]) g.boxB(.1, 1, 1.1, 3, 1.4, z, C.glass);
		for (const x of [-1.5, 1.2]) g.boxB(1.1, 1, 5.65, x, 1.4, 0, C.glass);
		g.boxB(.7, 1.6, .7, -1.4, 4.2, 1.6, C.brick);
		return g.build();
	},
	house2: () => {
		const g = new G();
		g.boxB(7, 5.6, 6.2, -.3, 0, 0, C.offwhite, { tint: true });
		g.roof(7.8, 7.2, 2.8, -.3, 5.6, 0, C.navy, { ry: Math.PI / 2 });
		g.boxB(1.2, .2, 3.6, 3.5, 2.6, 0, C.white);
		for (const z of [-1.5, 1.5]) g.boxB(.15, 2.6, .15, 3.9, 0, z, C.white);
		g.boxB(.1, 2.1, 1.1, 3.22, 0, 0, C.woodDark);
		for (const y of [1.2, 3.8]) for (const z of [-2, 2]) g.boxB(.1, 1, 1, 3.22, y, z, C.glass);
		g.boxB(.1, 1, 1, 3.22, 3.8, 0, C.glass);
		for (const y of [1.2, 3.8]) for (const x of [-2.2, .8]) g.boxB(1, 1, 6.25, x, y, 0, C.glass);
		return g.build();
	},
	shop: () => {
		const g = new G();
		g.boxB(8.4, 4.4, 6.6, -.2, 0, 0, C.offwhite, { tint: true });
		g.boxB(.1, 2, 5.6, 4.02, .3, 0, C.glass);
		g.boxB(.12, 2.2, 1, 4.05, 0, 0, C.woodDark);
		for (let i = 0; i < 7; i++) g.box(1.3, .1, .94, 4.4, 2.7, -2.85 + i * .95, i % 2 ? C.white : C.red, { rz: -.4 });
		g.boxB(.3, .9, 5, 4.05, 3.2, 0, C.yellow);
		g.boxB(8.6, .25, 6.8, -.2, 4.4, 0, C.lightgrey);
		return g.build();
	},
	gasstation: () => {
		const g = new G();
		g.boxB(4, 3.2, 7, -3.8, 0, 0, C.offwhite);
		g.boxB(.1, 1.6, 4.5, -1.78, .4, 0, C.glass);
		g.boxB(4.2, .4, 7.2, -3.8, 3.2, 0, C.red);
		for (const x of [.6, 4.4]) for (const z of [-2.8, 2.8]) g.boxB(.3, 4.2, .3, x, 0, z, C.white);
		g.boxB(5.6, .6, 8, 2.5, 4.2, 0, C.red).boxB(5.7, .15, 8.1, 2.5, 4.1, 0, C.white);
		for (const z of [-1.4, 1.4]) g.boxB(.6, 1.4, .4, 2.5, 0, z, C.blue).boxB(.62, .3, .42, 2.5, 1, z, C.white);
		g.boxB(.2, 1.5, .8, -1.7, 3.6, 0, C.yellow);
		return g.build();
	},
	apartment: () => {
		const g = new G();
		bandedTower(g, 11, 9.4, 0, 16.5, C.offwhite, C.glassDark, 3.2, true);
		g.boxB(11.4, .4, 9.8, 0, 16.5, 0, C.lightgrey);
		g.cylB(1, 1, 1.4, -2.5, 16.9, 2, C.wood, 8).boxB(1.6, .8, 1.2, 2.5, 16.9, -2, C.grey);
		g.boxB(.15, 2.4, 1.8, 5.55, 0, 0, C.woodDark);
		return g.build();
	},
	office: () => {
		const g = new G();
		bandedTower(g, 13, 13, 0, 27, C.lightgrey, C.glass, 3, true);
		g.boxB(9, 2.5, 9, 0, 27, 0, C.grey);
		g.cylB(.15, .15, 3, 2, 29.5, 2, C.dark, 6);
		return g.build();
	},
	skyscraper: () => {
		const g = new G();
		bandedTower(g, 15, 15, 0, 22, C.lightgrey, C.glassDark, 3.2, true);
		bandedTower(g, 12.5, 12.5, 22, 18, C.lightgrey, C.glassDark, 3.2, true);
		bandedTower(g, 9.5, 9.5, 40, 11, C.lightgrey, C.glassDark, 3.2, true);
		g.boxB(6, 1.5, 6, 0, 51, 0, C.grey).cylB(.25, .4, 3.5, 0, 52.5, 0, C.dark, 6).ball(.35, 0, 56, 0, C.red);
		return g.build();
	},
	glasstower: () => {
		const g = new G();
		g.cylB(8.6, 9, 70, 0, 0, 0, C.glass, 8, { tint: false });
		for (let y = 4; y < 70; y += 5) g.cylB(8.9, 9.1, .5, 0, y, 0, C.white, 8);
		g.cylB(6, 8.6, 4, 0, 70, 0, C.steel, 8).cylB(.3, .6, 6, 0, 74, 0, C.dark, 6);
		return g.build();
	},
	townhall: () => {
		const g = new G();
		g.boxB(18, 9, 14, -1, 0, 0, C.stone);
		for (let z = -5.5; z <= 5.5; z += 2.2) g.cylB(.5, .55, 7.5, 9.2, .6, z, C.offwhite, 10);
		g.boxB(2.5, .6, 15, 9, 0, 0, C.offwhite).boxB(3, .8, 15, 9, 8, 0, C.offwhite);
		g.roof(3, 15, 2.6, 9, 8.8, 0, C.stone);
		for (const y of [2, 5.5]) g.boxB(18.1, 1.4, 14.1, -1, y, 0, C.glassDark);
		g.boxB(5, 5, 5, -1, 9, 0, C.offwhite).dome(2.6, -1, 14, 0, 6988682).cyl(.9, .9, .12, 1.56, 11.5, 0, C.white, 12, { rz: Math.PI / 2 });
		g.cylB(.15, .15, 3, -1, 16.4, 0, C.gold, 6);
		return g.build();
	},
	megatower: () => {
		const g = new G();
		bandedTower(g, 25, 25, 0, 30, C.steel, C.glassDark, 4, false);
		bandedTower(g, 21, 21, 30, 30, C.steel, C.glassDark, 4, false);
		bandedTower(g, 16, 16, 60, 28, C.steel, C.glassDark, 4, false);
		bandedTower(g, 11, 11, 88, 18, C.steel, C.glassDark, 4, false);
		g.cylB(.6, 1.6, 14, 0, 106, 0, C.lightgrey, 8).ball(.8, 0, 120, 0, C.red);
		return g.build();
	},
	chicken: () => new G().ball(.2, 0, .28, 0, C.white, 0, { sx: 1.2 }).ball(.11, .17, .45, 0, C.white).box(.05, .08, .04, .17, .57, 0, C.red).cone(.04, .1, .29, .44, 0, C.orange, 4, { rz: -Math.PI / 2 }).boxB(.03, .12, .03, 0, 0, -.06, C.orange).boxB(.03, .12, .03, 0, 0, .06, C.orange).build(),
	pumpkin: () => new G().ball(.34, 0, .24, 0, C.orange, 1, { sy: .7 }).cylB(.04, .05, .14, 0, .42, 0, C.green, 5).build(),
	pig: () => {
		const g = new G();
		g.boxB(.95, .5, .55, 0, .22, 0, C.pink).box(.3, .32, .4, .55, .52, 0, C.pink).box(.06, .14, .2, .72, .48, 0, 16743080);
		for (const x of [-.3, .3]) for (const z of [-.18, .18]) g.boxB(.12, .24, .12, x, 0, z, C.pink);
		g.box(.1, .12, .08, .5, .74, -.14, C.pink).box(.1, .12, .08, .5, .74, .14, C.pink);
		return g.build();
	},
	sheep: () => {
		const g = new G();
		g.ball(.45, 0, .6, 0, C.white, 1, {
			sx: 1.35,
			sz: .9
		});
		g.box(.25, .3, .26, .6, .72, 0, C.black);
		for (const x of [-.3, .3]) for (const z of [-.18, .18]) g.boxB(.09, .35, .09, x, 0, z, C.black);
		return g.build();
	},
	fence: () => {
		const g = new G();
		for (const x of [
			-1.4,
			0,
			1.4
		]) g.boxB(.14, 1.1, .14, x, 0, 0, C.white);
		g.box(3, .12, .06, 0, .45, 0, C.white).box(3, .12, .06, 0, .85, 0, C.white);
		return g.build();
	},
	haybale: () => new G().cyl(.75, .75, 1.5, 0, .75, 0, 15254106, 12, { rx: Math.PI / 2 }).cyl(.6, .6, 1.52, 0, .75, 0, 13936707, 12, { rx: Math.PI / 2 }).build(),
	scarecrow: () => new G().cylB(.06, .06, 2, 0, 0, 0, C.woodDark, 6).box(.08, .08, 1.5, 0, 1.6, 0, C.woodDark).boxB(.3, .7, .6, 0, 1.15, 0, C.red, { tint: true }).ball(.22, 0, 2.05, 0, 14730634).cylB(.32, .32, .04, 0, 2.2, 0, 13214282, 10).cone(.18, .3, 0, 2.38, 0, 13214282, 8).build(),
	corn: () => {
		const g = new G();
		for (const [x, z] of [
			[0, 0],
			[.45, .3],
			[-.4, .35],
			[.3, -.45],
			[-.35, -.35]
		]) {
			g.cylB(.05, .07, 2.2, x, 0, z, 6072378, 5).cone(.25, .7, x, 1.6, z, 7651918, 5);
			g.cyl(.07, .07, .3, x + .08, 1.3, z, C.yellow, 5);
		}
		return g.build();
	},
	cow: () => {
		const g = new G();
		g.boxB(1.6, .8, .8, 0, .7, 0, C.white);
		g.boxB(.5, .4, .82, -.2, .95, 0, C.black).boxB(.35, .3, .82, .45, .8, 0, C.black);
		g.box(.5, .45, .45, 1, 1.35, 0, C.white).box(.2, .25, .42, 1.28, 1.26, 0, C.pink);
		g.box(.06, .15, .06, .9, 1.65, -.18, C.offwhite).box(.06, .15, .06, .9, 1.65, .18, C.offwhite);
		for (const x of [-.6, .6]) for (const z of [-.28, .28]) g.boxB(.15, .7, .15, x, 0, z, C.white);
		g.box(.25, .12, .3, -.2, .66, 0, C.pink);
		return g.build();
	},
	horse: () => {
		const g = new G();
		g.boxB(1.5, .65, .55, 0, .95, 0, C.brown);
		g.box(.3, .8, .3, .8, 1.7, 0, C.brown, { rz: -.5 }).box(.55, .28, .28, 1.15, 2, 0, C.brown);
		g.box(.12, .5, .08, .7, 1.9, 0, C.woodDark, { rz: -.5 });
		for (const x of [-.55, .55]) for (const z of [-.18, .18]) g.boxB(.12, .95, .12, x, 0, z, C.brown);
		g.box(.1, .6, .1, -.84, 1.17, 0, C.woodDark, { rz: -.4 });
		return g.build();
	},
	tractor: () => {
		const g = new G();
		g.boxB(2, .9, 1, .7, .5, 0, C.green);
		g.boxB(1.2, 1.4, 1.5, -.6, .6, 0, C.green);
		g.boxB(1, .9, 1.4, -.6, 1.5, 0, C.glass).boxB(1.2, .1, 1.6, -.6, 2.4, 0, C.green);
		g.wheel(.75, .45, -.7, .75, -.95, C.black).wheel(.75, .45, -.7, .75, .95, C.black);
		g.wheel(.42, .3, 1.25, .42, -.7, C.black).wheel(.42, .3, 1.25, .42, .7, C.black);
		g.cylB(.06, .06, .9, 1.2, 1.4, .3, C.dark, 6);
		return g.build();
	},
	greenhouse: () => new G().boxB(10, .4, 6, 0, 0, 0, C.stone).boxB(9.8, 2.4, 5.8, 0, .4, 0, 12577258).roof(9.8, 5.8, 1.2, 0, 2.8, 0, 14021876).boxB(.12, 2.4, 1.2, 4.95, .4, 0, C.white).build(),
	silo: () => {
		const g = new G();
		g.cylB(2.4, 2.4, 12, 0, 0, 0, C.lightgrey, 12);
		for (let y = 2; y < 12; y += 2.5) g.cylB(2.45, 2.45, .25, 0, y, 0, C.grey, 12);
		g.dome(2.4, 0, 12, 0, C.steel, 12, 5);
		return g.build();
	},
	watertower: () => {
		const g = new G();
		for (const [x, z] of [
			[-1.8, -1.8],
			[1.8, -1.8],
			[-1.8, 1.8],
			[1.8, 1.8]
		]) g.boxB(.3, 10.5, .3, x, 0, z, C.dark);
		g.cylB(2.8, 2.8, 4, 0, 10.5, 0, C.red, 12).cone(3, 1.6, 0, 15.3, 0, C.darkred, 12);
		g.box(3.8, .15, .15, 0, 5, -1.8, C.dark).box(3.8, .15, .15, 0, 5, 1.8, C.dark);
		return g.build();
	},
	windmill: () => {
		const g = new G();
		g.cylB(1.6, 2.6, 10, 0, 0, 0, C.offwhite, 8, { ry: Math.PI / 8 }).cone(2, 2.4, 0, 11.2, 0, C.darkred, 8, { ry: Math.PI / 8 });
		g.cyl(.3, .3, 1.2, 1.9, 10.2, 0, C.dark, 6, { rz: Math.PI / 2 });
		for (let i = 0; i < 4; i++) g.box(.12, 4.8, .7, 2.4, 10.2, 0, C.wood, {
			rx: i * Math.PI / 2 + .3,
			sy: 1
		});
		g.box(.1, 1.8, 1, 2.35, .9, 0, C.woodDark, { rz: .092 });
		return g.build();
	},
	farmhouse: () => {
		const g = new G();
		g.boxB(8, 4.6, 7, 0, 0, 0, C.offwhite);
		g.roof(8.6, 7.8, 3, 0, 4.6, 0, C.brick);
		g.boxB(1.4, .2, 7.1, 4.6, 2.6, 0, C.wood).boxB(.15, 2.6, .15, 5.2, 0, -3.2, C.wood).boxB(.15, 2.6, .15, 5.2, 0, 3.2, C.wood);
		g.boxB(.1, 2, 1, 4.02, 0, 0, C.woodDark);
		for (const z of [-2.2, 2.2]) g.boxB(.1, 1, 1, 4.02, 1.4, z, C.glass).boxB(.1, 1, 1, 4.02, 3.2, z, C.glass);
		g.boxB(.8, 2, .8, -2, 5.5, 2, C.brick);
		return g.build();
	},
	barn: () => {
		const g = new G();
		g.boxB(11, 5.5, 8.5, 0, 0, 0, C.darkred);
		g.roof(11.6, 9.2, 3.4, 0, 5.5, 0, 7219754, { ry: 0 });
		g.boxB(.15, 4, 4, 5.52, 0, 0, C.red);
		g.box(.18, 5.4, .25, 5.56, 2, 0, C.white, { rx: .78 }).box(.18, 5.4, .25, 5.56, 2, 0, C.white, { rx: -.78 });
		g.boxB(.2, .25, 4.2, 5.56, 4, 0, C.white).boxB(.18, 1.2, 1.4, 5.86, 5.6, 0, C.white);
		return g.build();
	},
	seagull: () => new G().ball(.16, 0, .2, 0, C.white, 0, { sx: 1.6 }).ball(.1, .22, .3, 0, C.white).cone(.04, .12, .34, .29, 0, C.yellow, 4, { rz: -Math.PI / 2 }).box(.25, .04, .38, -.05, .28, -.2, C.lightgrey, { rx: .3 }).box(.25, .04, .38, -.05, .28, .2, C.lightgrey, { rx: -.3 }).boxB(.03, .1, .03, 0, 0, -.05, C.yellow).boxB(.03, .1, .03, 0, 0, .05, C.yellow).build(),
	barrel: () => new G().cylB(.33, .33, .95, 0, 0, 0, C.blue, 10, { tint: true }).cylB(.34, .34, .06, 0, .25, 0, C.dark, 10).cylB(.34, .34, .06, 0, .65, 0, C.dark, 10).build(),
	buoy: () => new G().cylB(.38, .32, .5, 0, 0, 0, C.red, 10).cylB(.36, .38, .2, 0, .5, 0, C.white, 10).cone(.3, .4, 0, .9, 0, C.red, 10).ball(.08, 0, 1.15, 0, C.lamp).build(),
	crate: () => new G().boxB(1.2, 1.2, 1.2, 0, 0, 0, C.wood).boxB(1.22, .12, 1.22, 0, .1, 0, C.woodDark).boxB(1.22, .12, 1.22, 0, 1, 0, C.woodDark).box(.1, 1.5, 1.22, 0, .6, 0, C.woodDark, { rz: .78 }).build(),
	fishstall: () => {
		const g = new G();
		g.boxB(2.6, .9, 1.4, 0, 0, 0, C.wood);
		for (const x of [-1.3, 1.3]) for (const z of [-.7, .7]) g.boxB(.08, z < 0 ? 2.48 : 2.2, .08, x, 0, z, C.dark);
		for (let i = 0; i < 6; i++) g.box(.5, .08, 2, -1.25 + i * .5, 2.35, 0, i % 2 ? C.white : C.blue, { rx: .2 });
		for (let i = 0; i < 6; i++) g.box(.45, .1, .18, -.9 + i % 3 * .8, .95, -.3 + Math.floor(i / 3) * .5, 9414848);
		return g.build();
	},
	forklift: () => {
		const g = new G();
		g.boxB(1.8, .9, 1.2, -.3, .3, 0, C.yellow).boxB(.7, .6, 1.24, -.95, .4, 0, C.dark);
		for (const [x, z] of [
			[-.9, -.5],
			[-.9, .5],
			[.3, -.5],
			[.3, .5]
		]) g.boxB(.06, 1.3, .06, x, 1.2, z, C.dark);
		g.boxB(1.4, .08, 1.2, -.3, 2.45, 0, C.yellow);
		g.boxB(.12, 2.2, 1, .75, .1, 0, C.dark).box(1, .06, .15, 1.25, .15, -.3, C.grey).box(1, .06, .15, 1.25, .15, .3, C.grey);
		for (const x of [-.8, .4]) for (const z of [-.55, .55]) g.wheel(.28, .2, x, .28, z);
		return g.build();
	},
	boat: () => {
		const g = new G();
		g.boxB(3.4, .8, 1.9, -.6, 0, 0, C.white).bow(1.4, .8, 1.9, 1.1, 0, 0, C.white);
		g.boxB(3.42, .2, 1.92, -.61, .35, 0, C.blue, { tint: true }).bow(1.44, .2, 1.92, 1.1, .35, 0, C.blue, { tint: true });
		g.boxB(.15, .5, 1.4, .4, .8, 0, C.glass, { rz: .4 });
		g.boxB(.6, .35, 1.2, -.8, .8, 0, C.offwhite).boxB(.4, .6, .35, -2.4, .3, 0, C.dark);
		return g.build();
	},
	container: () => {
		const g = new G();
		g.boxB(6, 2.6, 2.4, 0, 0, 0, C.red, { tint: true });
		for (let x = -2.6; x <= 2.6; x += .65) g.boxB(.12, 2.5, 2.46, x, .05, 0, C.darkred, { tint: true });
		g.boxB(.06, 2.4, 2.2, 3.02, .1, 0, C.dark);
		return g.build();
	},
	fishingboat: () => {
		const g = new G();
		g.boxB(6.5, 1.6, 3.3, -.9, 0, 0, C.blue, { tint: true }).bow(2.4, 1.6, 3.3, 2.35, 0, 0, C.blue, { tint: true });
		g.boxB(6.52, .25, 3.32, -.91, 1.55, 0, C.white).bow(2.44, .2, 3.32, 2.35, 1.6, 0, C.white);
		g.boxB(2.4, 1.8, 2.4, -1.8, 1.8, 0, C.offwhite).boxB(2.42, .6, 2.42, -1.8, 2.8, 0, C.glassDark).boxB(2.6, .15, 2.6, -1.8, 3.6, 0, C.red);
		g.cylB(.1, .1, 4.2, 1.3, 1.8, 0, C.dark, 6).box(3, .08, .08, 1.3, 4.6, 0, C.dark, { rz: .6 });
		return g.build();
	},
	lighthouse: () => {
		const g = new G();
		g.cylB(3, 3, 1.2, 0, 0, 0, C.stone, 10);
		for (let i = 0; i < 6; i++) g.cylB(2.2 - i * .18, 2.4 - i * .18, 2.8, 0, 1.2 + i * 2.8, 0, i % 2 ? C.white : C.red, 10);
		g.cylB(1.8, 1.8, .3, 0, 18, 0, C.dark, 10).cylB(1.1, 1.1, 1.8, 0, 18.3, 0, C.lamp, 10).cone(1.4, 1.6, 0, 20.9, 0, C.red, 10);
		return g.build();
	},
	yacht: () => {
		const g = new G();
		g.boxB(10.5, 2, 4.4, -1.6, 0, 0, C.white).bow(3.5, 2, 4.4, 3.65, 0, 0, C.white);
		g.boxB(10.52, .3, 4.42, -1.61, .6, 0, C.navy).bow(3.56, .3, 4.43, 3.65, .6, 0, C.navy);
		g.boxB(7, 1.3, 3.6, -2, 2, 0, C.offwhite).boxB(7.02, .6, 3.62, -2, 2.4, 0, C.glassDark);
		g.boxB(4.5, 1.1, 3, -2.6, 3.3, 0, C.white).boxB(4.52, .5, 3.02, -2.6, 3.6, 0, C.glassDark);
		g.cylB(.08, .08, 1.2, -3, 4.4, 0, C.dark, 6);
		return g.build();
	},
	crane: () => {
		const g = new G();
		for (const x of [-4, 4]) for (const z of [-4, 4]) g.boxB(.8, 22, .8, x, 0, z, C.orange);
		for (const x of [-4, 4]) g.box(.5, .5, 8.6, x, 8, 0, C.orange).box(.5, .5, 8.6, x, 16, 0, C.orange);
		for (const x of [-4, 4]) g.box(.8, .8, 8.8, x, 21.6, 0, C.orange);
		g.boxB(28, 1.6, 2.4, 6, 22, 0, C.orange).boxB(4, 2.6, 3.4, -3, 23.6, 0, C.yellow).boxB(1.6, 1.4, 1.6, 2, 21.4, 0, C.glassDark);
		g.box(.1, 8, .1, 14, 18, 0, C.dark).boxB(2.4, .4, 1.4, 14, 13.8, 0, C.yellow);
		return g.build();
	},
	warehouse: () => {
		const g = new G();
		g.boxB(19.6, 7, 13.6, 0, 0, 0, C.steel, { tint: true });
		for (let x = -9; x <= 9; x += 1.5) g.boxB(.2, 7, 13.7, x, 0, 0, C.grey, { tint: true });
		g.roof(19.8, 14, 2, 0, 7, 0, C.lightgrey);
		for (const z of [
			-4,
			0,
			4
		]) g.boxB(.15, 4.5, 3.2, 9.82, 0, z, C.dark);
		return g.build();
	},
	cargoship: () => {
		const g = new G();
		g.boxB(50, 5, 11.6, -4, 0, 0, C.navy).bow(9, 5, 11.6, 21, 0, 0, C.navy);
		g.boxB(50.1, 1.6, 11.7, -4.05, 0, 0, C.darkred).bow(9.1, 1.6, 11.7, 21, 0, 0, C.darkred);
		g.boxB(50.1, .6, 11.8, -3.95, 5, 0, C.white).bow(9.1, .6, 11.8, 21, 5, 0, C.white);
		const cols = [
			C.red,
			C.blue,
			C.green,
			C.orange,
			C.yellow,
			C.purple,
			2864049
		];
		let k = 0;
		for (let x = -14; x <= 20; x += 6.3) for (let z = -4.2; z <= 4.3; z += 2.8) {
			const h = 1 + k * 7 % 3;
			for (let y = 0; y < h; y++) g.boxB(6, 2.5, 2.6, x, 5.6 + y * 2.55, z, cols[(k + y * 3) % cols.length]);
			k++;
		}
		g.boxB(7, 9, 10, -24, 5.6, 0, C.white).boxB(7.1, 1.4, 10.1, -24, 12, 0, C.glassDark).boxB(8, .5, 11.6, -24, 14.2, 0, C.white);
		g.cylB(1.4, 1.6, 4, -26, 14.6, 0, C.red, 10);
		return g.build();
	},
	runwaylight: () => new G().cylB(.12, .14, .25, 0, 0, 0, C.dark, 6).ball(.1, 0, .32, 0, C.lamp).build(),
	suitcase: () => {
		const g = new G();
		g.boxB(.55, .65, .28, 0, .05, 0, C.blue, { tint: true });
		for (const x of [-.2, .2]) {
			g.boxB(.06, .05, .06, x, 0, 0, C.dark);
			g.boxB(.03, .08, .03, x * .4, .7, 0, C.dark);
		}
		g.boxB(.2, .04, .05, 0, .76, 0, C.dark);
		return g.build();
	},
	windsock: () => {
		const g = new G();
		g.cylB(.06, .08, 3.8, 0, 0, 0, C.white, 6);
		for (let i = 0; i < 3; i++) g.cyl(.25 - i * .05, .3 - i * .05, .5, .3 + i * .5, 3.6, 0, i % 2 ? C.white : C.orange, 8, { rz: -Math.PI / 2 });
		return g.build();
	},
	luggagecart: () => {
		const g = new G();
		g.boxB(2.3, .15, 1.3, 0, .35, 0, C.grey).box(.6, .06, .06, 1.4, .4, 0, C.dark);
		for (const x of [-.8, .8]) for (const z of [-.55, .55]) g.wheel(.18, .12, x, .18, z);
		const cols = [
			C.red,
			C.blue,
			C.yellow,
			C.green,
			C.purple
		];
		for (let i = 0; i < 5; i++) g.boxB(.6, .45, .35, -.8 + i % 3 * .75, .5 + Math.floor(i / 3) * .45, i % 3 % 2 * .4 - .2, cols[i]);
		return g.build();
	},
	stairtruck: () => {
		const g = new G();
		g.boxB(4.8, .8, 2.1, 0, .4, 0, C.white).boxB(1.4, 1.2, 2, 1.7, 1.2, 0, C.yellow).boxB(.1, .6, 1.8, 2.42, 1.6, 0, C.glass);
		g.box(4.2, .2, 1.2, -.4, 2.2, 0, C.lightgrey, { rz: .45 });
		g.box(4.2, .6, .06, -.4, 2.6, -.6, C.dark, { rz: .45 }).box(4.2, .6, .06, -.4, 2.6, .6, C.dark, { rz: .45 });
		g.boxB(.15, 1.4, 1, .6, 1.2, 0, C.grey);
		for (const x of [-1.5, 1.5]) for (const z of [-1, 1]) g.wheel(.4, .3, x, .4, z);
		return g.build();
	},
	radar: () => new G().boxB(1.6, 3.6, 1.6, 0, 0, 0, C.offwhite).cylB(.3, .3, .8, 0, 3.6, 0, C.dark, 6).box(3.8, 1.6, .25, 0, 4.9, 0, C.white, { rx: .25 }).box(.3, .3, .8, 0, 4.9, .4, C.dark).build(),
	fueltruck: () => {
		const g = new G();
		g.boxB(1.9, 2.1, 2.4, 3, .5, 0, C.yellow).boxB(.1, .8, 2.1, 3.96, 1.5, 0, C.glass);
		g.cyl(1.2, 1.2, 5.6, -1, 1.75, 0, C.lightgrey, 12, { rz: Math.PI / 2 }).boxB(5.5, .3, 2, -1, .5, 0, C.dark);
		g.cyl(1.22, 1.22, .3, -1, 1.75, 0, C.red, 12, { rz: Math.PI / 2 });
		for (const x of [
			-3,
			-1.8,
			3
		]) for (const z of [-1.1, 1.1]) g.wheel(.5, .35, x, .5, z);
		return g.build();
	},
	smallplane: () => {
		const g = new G();
		g.cyl(.4, .55, 6.5, -.3, 1.3, 0, C.white, 10, { rz: Math.PI / 2 }).cone(.55, .9, 3.4, 1.3, 0, C.white, 10, { rz: -Math.PI / 2 });
		g.box(6.6, .1, 1, -.3, 1.32, 0, C.red, { tint: true });
		g.box(1.5, .15, 9, .6, 1.85, 0, C.white).box(1.52, .17, 1.22, .6, 1.85, -3.9, C.red, { tint: true }).box(1.52, .17, 1.22, .6, 1.85, 3.9, C.red, { tint: true });
		g.box(1.2, .5, .9, 1, 1.75, 0, C.glass);
		g.boxB(1, 1.3, .12, -3.3, 1.3, 0, C.red, { tint: true }).box(.9, .1, 3, -3.3, 1.45, 0, C.white);
		g.box(.08, 1.8, .2, 3.9, 1.3, 0, C.dark);
		g.cylB(.05, .05, 1, 1, 0, -.9, C.dark).cylB(.05, .05, 1, 1, 0, .9, C.dark);
		g.box(.1, .08, 1.85, 1, .95, 0, C.dark);
		g.wheel(.25, .15, 1, .25, -.9).wheel(.25, .15, 1, .25, .9).wheel(.15, .1, -3, .15, 0);
		g.cylB(.04, .04, .75, -3, .15, 0, C.dark, 6);
		return g.build();
	},
	controltower: () => {
		const g = new G();
		g.boxB(7, 3, 7, 0, 0, 0, C.offwhite);
		g.cylB(1.8, 2.3, 23, 0, 3, 0, C.offwhite, 10);
		g.cylB(3.6, 2.4, 1.2, 0, 25.5, 0, C.offwhite, 10).cylB(3.8, 3.6, 3.2, 0, 26.7, 0, C.glassDark, 10);
		g.cylB(4, 4, .6, 0, 29.9, 0, C.offwhite, 10).cylB(.15, .15, 1.6, 0, 30.5, 0, C.red, 6);
		return g.build();
	},
	hangar: () => {
		const g = new G();
		g.boxB(24, .6, 20, 0, 0, 0, C.lightgrey);
		g.add(new CylinderGeometry(10, 10, 23, 14, 1, false, 0, Math.PI), C.steel, 0, .6, 0, { rz: Math.PI / 2 });
		g.add(new CylinderGeometry(9.2, 9.2, .3, 14, 1, false, 0, Math.PI), C.dark, 11.45, .6, 0, { rz: Math.PI / 2 });
		for (let x = -9; x <= 9; x += 4.5) g.add(new CylinderGeometry(10.15, 10.15, .4, 14, 1, true, 0, Math.PI), C.lightgrey, x, .6, 0, { rz: Math.PI / 2 });
		g.boxB(.4, 2, 12, 11.7, 8.4, 0, C.blue);
		return g.build();
	},
	jet: () => plane(1.9, C.blue, 2),
	jumbo: () => plane(2.9, C.red, 4, true),
	terminal: () => {
		const g = new G();
		g.boxB(48, 10, 20, 0, 0, 0, C.offwhite);
		g.boxB(48.2, 6, 20.2, 0, 2, 0, C.glass);
		for (let x = -21; x <= 21; x += 6) g.box(6.2, .6, 22, x, 11, 0, C.steel, { rx: x % 12 === 0 ? .12 : -.12 });
		for (let x = -16; x <= 16; x += 16) g.boxB(2.2, 2.6, 7, x, 4, 13, C.lightgrey).boxB(2.4, 2.4, 2.4, x, 4, 16.5, C.dark).cylB(.3, .4, 4, x, 0, 16.5, C.grey, 6);
		g.boxB(10, 2, .4, 0, 12, -10.3, C.blue);
		return g.build();
	},
	hardhat: () => new G().cylB(.21, .21, .04, 0, 0, 0, C.yellow, 12, { tint: true }).boxB(.1, .03, .24, .18, 0, 0, C.yellow, { tint: true }).dome(.16, 0, .04, 0, C.yellow, 12, 5, { tint: true }).dome(.175, 0, .04, 0, C.yellow, 12, 5, {
		sz: .3,
		tint: true
	}).build(),
	engineer: () => person(C.white, {
		hat: C.yellow,
		tint: true
	}),
	satellite: () => {
		const g = new G();
		g.cylB(.06, .12, .3, 0, 0, 0, C.grey, 6);
		g.boxB(.5, .5, .5, 0, .3, 0, C.gold);
		for (const s of [-1, 1]) g.box(.2, .04, .04, s * .35, .55, 0, C.lightgrey).box(.34, .03, .9, s * .61, .55, 0, 2241402);
		g.cone(.22, .12, 0, .84, 0, C.white, 10, { rx: Math.PI }).cylB(.02, .02, .36, 0, .8, 0, C.dark, 4);
		return g.build();
	},
	gator: () => {
		const g = new G();
		const skin = 5204794;
		g.boxB(1.2, .3, .56, 0, .08, 0, skin);
		g.boxB(.55, .22, .4, .82, .08, 0, skin).boxB(.36, .12, .3, 1.1, .08, 0, 6126149);
		g.box(.9, .16, .3, -.85, .2, 0, skin);
		for (const z of [-.12, .12]) g.ball(.07, .95, .33, z, C.yellow);
		for (const x of [-.4, .4]) for (const z of [-.33, .33]) g.boxB(.16, .12, .14, x, 0, z, skin);
		for (let x = -.45; x <= .46; x += .3) g.box(.12, .08, .3, x, .42, 0, 4085296);
		return g.build();
	},
	balloon: () => new G().boxB(.5, .3, .5, 0, 0, 0, C.grey).cylB(.015, .015, 3.2, 0, .3, 0, C.dark, 4).boxB(.3, .3, .3, 0, 3.5, 0, C.orange).cylB(.015, .015, .6, 0, 3.8, 0, C.dark, 4).sphere(.95, 0, 5, 0, C.white, 12, 9, {
		sy: 1.05,
		tint: true
	}).build(),
	buggy: () => {
		const g = new G();
		g.boxB(2.4, .4, 1.3, 0, .25, 0, C.white, { tint: true }).boxB(.6, .35, 1.2, .85, .65, 0, C.white, { tint: true });
		g.boxB(.5, .45, 1.2, -.1, .65, 0, C.navy).boxB(.15, .6, 1.2, -.35, .65, 0, C.navy).boxB(.6, .4, 1.2, -.85, .65, 0, C.grey);
		for (const x of [-.95, .75]) for (const z of [-.6, .6]) g.cylB(.04, .04, .95, x, .65, z, C.dark, 4);
		g.boxB(2.2, .08, 1.4, -.1, 1.6, 0, C.white, { tint: true });
		g.box(.05, .6, 1.2, .8, 1.3, 0, C.glass, { rz: .15 });
		for (const x of [-.8, .8]) for (const z of [-.6, .6]) g.wheel(.27, .2, x, .27, z);
		return g.build();
	},
	rocketengine: () => {
		const g = new G();
		g.boxB(2.2, .3, 2.2, 0, 0, 0, C.yellow);
		for (let i = 0; i < 4; i++) {
			const a = i / 4 * Math.PI * 2 + Math.PI / 4;
			g.cylB(.07, .07, 1, Math.cos(a) * 1.27, .3, Math.sin(a) * 1.27, C.dark, 6);
			g.box(.7, .12, .12, Math.cos(a) * .96, 1.24, Math.sin(a) * .96, C.dark, { ry: -a });
		}
		g.cylB(.38, 1, 1.7, 0, .45, 0, C.dark, 16).cylB(1.03, 1.03, .1, 0, .45, 0, C.steel, 16);
		g.cylB(.45, .38, .5, 0, 2.15, 0, C.steel, 12).cylB(.6, .6, .35, 0, 2.65, 0, C.gold, 12);
		for (const z of [-.36, .36]) g.cylB(.12, .12, .9, .42, 1.75, z, C.lightgrey, 6);
		return g.build();
	},
	capsule: () => {
		const g = new G();
		g.cylB(1.75, 1.8, .35, 0, 0, 0, C.brown, 16).cylB(.55, 1.75, 2.2, 0, .35, 0, C.offwhite, 16);
		g.cylB(.5, .55, .45, 0, 2.55, 0, C.lightgrey, 12).cylB(.3, .3, .2, 0, 3, 0, C.dark, 10);
		for (const a of [
			.3,
			1.9,
			4.4
		]) g.box(.05, .32, .3, Math.cos(a) * 1.12, 1.55, Math.sin(a) * 1.12, C.glassDark, {
			ry: -a,
			rz: .5
		});
		return g.build();
	},
	astrovan: () => {
		const g = new G();
		const silver = 14212579;
		g.boxB(6, 1.9, 2.3, 0, .45, 0, silver);
		g.cyl(1.15, 1.15, 5.8, 0, 2.35, 0, silver, 14, {
			rz: Math.PI / 2,
			sx: .5
		});
		g.box(5.9, .3, 2.32, 0, 1, 0, C.blue, { tint: true }).box(4.4, .55, 2.33, -.5, 1.75, 0, C.glassDark);
		g.box(.06, .7, 1.9, 3.02, 1.8, 0, C.glass).box(.06, .18, .4, 3.02, .9, -.75, C.lamp).box(.06, .18, .4, 3.02, .9, .75, C.lamp);
		for (const x of [-2, 2]) for (const z of [-1.05, 1.05]) g.wheel(.45, .3, x, .45, z);
		return g.build();
	},
	cryotank: () => {
		const g = new G();
		g.cylB(4.3, 4.4, .4, 0, 0, 0, C.lightgrey, 16);
		for (let i = 0; i < 8; i++) {
			const a = i / 8 * Math.PI * 2;
			g.cylB(.22, .22, 4.8, Math.cos(a) * 3.3, .4, Math.sin(a) * 3.3, C.steel, 6);
		}
		g.sphere(4.2, 0, 5.6, 0, C.white, 16, 12).cyl(4.25, 4.25, .3, 0, 5.6, 0, C.steel, 16).cylB(.7, .7, .2, 0, 9.75, 0, C.grey, 10);
		g.cylB(.3, .3, 5.6, 4, 0, 0, C.yellow, 6);
		return g.build();
	},
	rocketstage: () => {
		const g = new G();
		g.boxB(19.4, .5, 3.6, 0, .3, 0, C.dark);
		for (const x of [
			-8,
			-6.6,
			6.6,
			8
		]) for (const z of [-1.7, 1.7]) g.wheel(.4, .4, x, .4, z);
		for (const x of [-5, 5]) g.boxB(1, 1, 4.4, x, .8, 0, C.yellow);
		g.cyl(2.1, 2.1, 16.5, .6, 2.9, 0, C.white, 16, { rz: Math.PI / 2 });
		for (const x of [-4, 3]) g.cyl(2.13, 2.13, 1.2, x, 2.9, 0, C.dark, 16, { rz: Math.PI / 2 });
		g.cyl(2.13, 2.13, .6, 8.55, 2.9, 0, C.lightgrey, 16, { rz: Math.PI / 2 });
		for (const [y, z] of [
			[2.9, 0],
			[4, 1.1],
			[4, -1.1],
			[1.8, 1.1],
			[1.8, -1.1]
		]) g.cone(.55, 1.4, -8.35, y, z, C.dark, 10, { rz: -Math.PI / 2 });
		return g.build();
	},
	launchtower: () => {
		const g = new G();
		const red = 13915183;
		g.boxB(10, 2, 10, 0, 0, 0, C.grey);
		for (const x of [-3, 3]) for (const z of [-3, 3]) g.boxB(.8, 54, .8, x, 2, z, red);
		for (let y = 8; y < 56; y += 6) {
			for (const s of [-3, 3]) g.box(6.8, .5, .5, 0, y, s, red).box(.5, .5, 6.8, s, y, 0, red);
			if (y < 50) for (const s of [-3, 3]) g.box(8.4, .3, .3, 0, y + 3, s, red, { rz: Math.PI / 4 }).box(.3, .3, 8.4, s, y + 3, 0, red, { rx: Math.PI / 4 });
		}
		for (const y of [
			20,
			33,
			45
		]) g.boxB(2, 1.4, 1.6, 4, y, 0, C.lightgrey);
		g.boxB(7.5, 2, 7.5, 0, 56, 0, red).cylB(.25, .25, 2, 0, 58, 0, C.lightgrey, 6);
		return g.build();
	},
	telescope: () => {
		const g = new G();
		g.cylB(4, 4.5, 3, 0, 0, 0, C.offwhite, 12).cylB(2.5, 2.5, 3, 0, 3, 0, C.lightgrey, 10);
		g.boxB(1.6, 1, 8.2, 0, 6, 0, C.offwhite);
		for (const z of [-3.5, 3.5]) g.boxB(1.2, 5, 1.2, 0, 7, z, C.offwhite);
		g.box(1.6, 1.6, 8.2, 0, 12, 0, C.steel);
		g.cone(8.6, 3.6, .8, 12, 0, C.white, 20, { rz: Math.PI / 2 + .6 });
		g.box(5.2, .3, .3, 4.35, 14.43, 0, C.grey, { rz: .6 }).ball(.6, 6.41, 15.84, 0, C.grey);
		return g.build();
	},
	moonrocket: () => {
		const g = new G();
		g.boxB(12, 3, 12, 0, 0, 0, C.grey);
		g.cylB(4.6, 4.6, 40, 0, 3, 0, C.white, 16);
		for (const y of [3, 37]) g.cylB(4.65, 4.65, 3, 0, y, 0, C.black, 16);
		for (let i = 0; i < 4; i++) {
			const a = i / 4 * Math.PI * 2 + Math.PI / 4;
			g.boxB(1.6, 6, .3, Math.cos(a) * 5.2, 3, Math.sin(a) * 5.2, C.black, { ry: -a });
		}
		g.cylB(4.6, 4.6, 25, 0, 43, 0, C.white, 16).cylB(4.65, 4.65, 1.5, 0, 43, 0, C.black, 16);
		g.cylB(3.3, 4.6, 4, 0, 68, 0, C.white, 16).cylB(3.3, 3.3, 16, 0, 72, 0, C.white, 16).cylB(3.35, 3.35, 2, 0, 80, 0, C.black, 16);
		g.cylB(3, 3.3, 8, 0, 88, 0, C.offwhite, 16).cylB(1, 3, 5, 0, 96, 0, C.lightgrey, 16);
		g.cylB(.4, .4, 10, 0, 101, 0, 13915183, 6).cone(.6, 4, 0, 113, 0, 13915183, 8);
		return g.build();
	},
	missioncontrol: () => {
		const g = new G();
		g.boxB(34, 7, 22, 0, 0, 0, C.offwhite);
		for (const y of [1.5, 4.3]) g.box(34.1, 1.4, 22.1, 0, y, 0, C.glassDark);
		g.boxB(14, 3.5, 12, -4, 7, 0, C.lightgrey).box(14.1, 1.2, 12.1, -4, 8.8, 0, C.glass);
		for (const [x, z] of [[9, 5], [12, -6]]) g.cylB(.15, .15, 1.2, x, 7, z, C.grey, 6).cone(1.5, .8, x, 8.4, z, C.white, 12, { rx: Math.PI });
		g.cylB(.15, .15, 1.5, -8, 10.5, 0, C.dark, 6);
		g.boxB(.2, 2.1, 4, 17.02, 0, 0, C.glassDark).boxB(1.2, .3, 8, 17.6, 3, 0, C.blue);
		return g.build();
	},
	shuttle: () => {
		const g = new G();
		const fy = 4.5;
		g.cyl(2.6, 2.6, 25, -1.5, fy, 0, C.white, 14, { rz: Math.PI / 2 });
		g.cone(2.6, 6, 14, fy, 0, C.white, 14, { rz: -Math.PI / 2 }).cone(1.05, 2.4, 15.8, fy, 0, C.black, 14, { rz: -Math.PI / 2 });
		const seg = Math.PI * 2 / 14;
		g.add(new CylinderGeometry(2.65, 2.65, 25, 5, 1, true, 8 * seg, 5 * seg), C.black, -1.5, fy, 0, { rz: Math.PI / 2 });
		g.bow(20, .6, 24, -14, 2.9, 0, C.white).bow(20, .2, 24, -14, 2.7, 0, C.black);
		g.wedge(7, 10, .6, -10.5, 6.9, 0, C.white);
		for (const z of [-1.6, 1.6]) g.cyl(1, 1, 6, -11, 6.3, z, C.offwhite, 10, { rz: Math.PI / 2 });
		for (const [y, z] of [
			[5.7, 0],
			[3.9, -1],
			[3.9, 1]
		]) g.cone(.9, 1.8, -14.9, y, z, C.dark, 10, { rz: -Math.PI / 2 });
		g.box(1.2, .5, 1.6, 11.8, 6.48, 0, C.glassDark, { rz: -.4 }).box(14, .08, .1, -2, 7.1, 0, C.lightgrey);
		for (const [x, z, h] of [
			[
				10,
				0,
				2.1
			],
			[
				-4,
				-3,
				2.7
			],
			[
				-4,
				3,
				2.7
			]
		]) g.cylB(.15, .15, h, x, 0, z, C.dark, 6).wheel(.5, .4, x, .5, z);
		return g.build();
	},
	crawler: () => {
		const g = new G();
		for (const x of [-13, 13]) for (const z of [-12, 12]) {
			g.boxB(12, 2.6, 9, x, 0, z, C.dark);
			for (let k = -5; k <= 5; k += 1.25) g.box(.4, 2.7, 9.1, x + k, 1.3, z, 2764083);
			g.boxB(5, 1.4, 6, x, 2.6, z, C.grey);
		}
		g.boxB(40, 2.4, 33, 0, 4, 0, C.lightgrey).box(40.1, .5, 33.1, 0, 5.6, 0, C.grey);
		for (const [x, z] of [[18.4, -15.8], [-18.4, 15.8]]) g.boxB(3, 1.6, 3, x, 6.4, z, C.offwhite).box(.1, .8, 2.6, x + Math.sign(x) * 1.55, 7.3, z, C.glass);
		for (const x of [-4, 4]) g.cylB(.5, .5, 1.6, x, 6.4, -14, C.dark, 8);
		return g.build();
	},
	rockethall: () => {
		const g = new G();
		g.boxB(40, 59.4, 42, -6, 0, 0, C.offwhite).boxB(40.2, .6, 42.2, -6, 59.4, 0, C.lightgrey);
		g.boxB(12, 22, 42, 20, 0, 0, C.offwhite).boxB(12.2, .6, 42.2, 20, 22, 0, C.lightgrey);
		for (let x = -24; x <= 12; x += 6) g.boxB(.6, 59.4, 42.2, x, 0, 0, C.lightgrey);
		for (const x of [-18, -4]) for (const s of [-1, 1]) {
			g.boxB(10, 52, .3, x, 0, s * 21.05, C.lightgrey);
			for (let y = 4; y < 52; y += 4) g.box(10.05, .2, .35, x, y, s * 21.05, C.grey);
		}
		for (let k = 0; k < 7; k++) g.boxB(10, 2.6, .3, 8, 30 + k * 2.6, 21.15, k % 2 ? C.white : C.red);
		g.boxB(4.4, 7.8, .35, 5.2, 40.4, 21.2, C.navy);
		return g.build();
	},
	moonrock: () => new G().ball(.5, 0, .22, 0, 9342871, 0, {
		sy: .55,
		sz: .85
	}).build(),
	flag: () => new G().cylB(.03, .03, 2.2, -.45, 0, 0, C.lightgrey, 6).boxB(.9, .55, .03, 0, 1.55, 0, C.red, { tint: true }).boxB(.35, .29, .05, -.25, 1.8, 0, C.navy).build(),
	astronaut: () => {
		const g = new G();
		g.boxB(.22, .75, .2, 0, 0, -.13, C.white).boxB(.22, .75, .2, 0, 0, .13, C.white);
		g.boxB(.42, .7, .55, 0, .72, 0, C.white).boxB(.3, .6, .5, -.32, .8, 0, C.lightgrey);
		g.boxB(.16, .6, .16, 0, .8, -.36, C.white).boxB(.16, .6, .16, 0, .8, .36, C.white);
		g.ball(.3, 0, 1.6, 0, C.white, 1).box(.12, .26, .38, .24, 1.6, 0, C.gold);
		g.box(.05, .2, .2, .22, 1.05, .15, C.red, { tint: true });
		return g.build();
	},
	alienplant: () => {
		const g = new G();
		for (let i = 0; i < 4; i++) {
			const a = i / 4 * Math.PI * 2;
			g.cylB(.05, .08, 1.4 + i * .1, Math.cos(a) * .3, 0, Math.sin(a) * .3, 9129944, 5, {
				rx: Math.sin(a) * .3,
				rz: -Math.cos(a) * .3
			});
			g.ball(.18, Math.cos(a) * .5, 1.5 + i * .1, Math.sin(a) * .5, C.cyan);
		}
		return g.build();
	},
	crystal: () => {
		const g = new G();
		for (const [x, z, h, t] of [
			[
				0,
				0,
				3.2,
				0
			],
			[
				.6,
				.3,
				2,
				.4
			],
			[
				-.5,
				.4,
				2.3,
				-.3
			],
			[
				.2,
				-.6,
				1.6,
				.2
			]
		]) g.cyl(0, .38, h, x, h / 2, z, 11558143, 6, {
			rx: t,
			rz: -t * .5,
			tint: true
		});
		return g.build();
	},
	cheese: () => {
		const g = new G();
		g.add(new CylinderGeometry(1.5, 1.5, 1.4, 16, 1, false, Math.PI / 2, Math.PI * 1.5), 16765773, 0, .7, 0);
		g.boxB(1.5, 1.4, .04, .75, 0, .02, 16769658).boxB(.04, 1.4, 1.5, .02, 0, .75, 16769658);
		for (const [x, y, z] of [
			[
				1.3,
				.8,
				-.5
			],
			[
				-.6,
				.5,
				1.35
			],
			[
				-1.2,
				1,
				-.8
			],
			[
				.4,
				1.43,
				-.6
			]
		]) g.ball(.2, x, y, z, 14723104);
		return g.build();
	},
	boulder: () => new G().ball(1.9, 0, 1.2, 0, 8224390, 1, {
		sy: .75,
		sz: .85
	}).ball(1, 1.2, .6, .6, 9342871, 0).build(),
	solarpanel: () => {
		const g = new G();
		g.cylB(.1, .1, 1, 0, 0, 0, C.grey, 6);
		g.box(3.9, .1, 2.3, 0, 1.15, 0, 2241402, {
			rz: 0,
			rx: .35
		});
		for (let x = -1.5; x <= 1.5; x += 1) g.box(.04, .12, 2.3, x, 1.17, 0, C.lightgrey, { rx: .35 });
		return g.build();
	},
	rover: () => {
		const g = new G();
		g.boxB(3.2, .6, 2, 0, .6, 0, C.offwhite).boxB(1.3, .8, 1.6, .6, 1.2, 0, C.glass).boxB(1, .6, 1.4, -.9, 1.2, 0, C.gold);
		for (const x of [
			-1.1,
			0,
			1.1
		]) for (const z of [-1.05, 1.05]) g.wheel(.42, .35, x, .42, z, C.dark);
		g.cylB(.04, .04, 1, -1.2, 1.8, .5, C.grey, 4).cone(.35, .2, -1.2, 2.7, .5, C.white, 8, { rx: Math.PI });
		return g.build();
	},
	dish: () => new G().cylB(1.2, 1.5, .6, 0, 0, 0, C.lightgrey, 8).cylB(.3, .3, 2.6, 0, .6, 0, C.grey, 6).cone(1.9, .9, .3, 3.4, 0, C.white, 14, { rz: Math.PI / 2 + .6 }).cylB(.05, .05, 1.4, .7, 3.2, 0, C.dark, 4, { rz: -.9 }).build(),
	lander: () => {
		const g = new G();
		g.boxB(3.6, 2, 3.6, 0, 1.6, 0, C.gold, { ry: Math.PI / 4 });
		g.cylB(1.6, 1.8, 1.8, 0, 3.6, 0, C.offwhite, 8).cone(1, .6, 0, 5.7, 0, C.lightgrey, 8);
		for (let i = 0; i < 4; i++) {
			const a = i / 4 * Math.PI * 2 + Math.PI / 4;
			g.box(.15, 2.6, .15, Math.cos(a) * 2.4, 1.2, Math.sin(a) * 2.4, C.lightgrey, {
				rx: -Math.sin(a) * .5,
				rz: Math.cos(a) * .5
			});
			g.cylB(.5, .5, .1, Math.cos(a) * 3, 0, Math.sin(a) * 3, C.lightgrey, 8);
		}
		return g.build();
	},
	rocket: () => {
		const g = new G();
		g.boxB(6, 1, 6, 0, 0, 0, C.grey);
		g.cylB(2.2, 2.2, 26, 0, 1, 0, C.white, 12).cone(2.2, 7, 0, 30.5, 0, C.red, 12);
		for (let y = 6; y < 26; y += 8) g.cylB(2.25, 2.25, .6, 0, y, 0, C.dark, 12);
		for (let i = 0; i < 4; i++) {
			const a = i / 4 * Math.PI * 2;
			g.box(1, 4, .2, Math.cos(a) * 2.6, 3.2, Math.sin(a) * 2.6, C.red, { ry: -a });
		}
		g.cylB(1, 1.2, 1.2, 0, 1, 0, C.dark, 10);
		return g.build();
	},
	ufo: () => new G().sphere(5, 0, 1.2, 0, C.steel, 20, 8, { sy: .22 }).dome(2.2, 0, 1.6, 0, 8189384, 14, 6).cyl(3.8, 3.2, .5, 0, .7, 0, C.dark, 20).cyl(.8, .3, .6, 0, .2, 0, C.lamp, 10).build(),
	dome: () => {
		const g = new G();
		g.cylB(6, 6, .6, 0, 0, 0, C.lightgrey, 16).dome(5.8, 0, .6, 0, 14674160, 16, 6);
		g.boxB(3, 2.4, 2.4, 6, 0, 0, C.offwhite).boxB(.1, 1.8, 1.4, 7.52, 0, 0, C.glassDark);
		return g.build();
	},
	bigdome: () => {
		const g = new G();
		g.cylB(11, 11, .8, 0, 0, 0, C.lightgrey, 20).dome(10.6, 0, .8, 0, 11071704, 20, 8);
		for (let i = 0; i < 4; i++) g.add(new TorusGeometry(10.65, .15, 3, 12, Math.PI), C.white, 0, .8, 0, { ry: i * Math.PI / 4 });
		return g.build();
	},
	moonbase: () => {
		const g = new G();
		g.cylB(10, 11, 8, 0, 0, 0, C.offwhite, 16).dome(9, 0, 8, 0, 14674160, 16, 6).cylB(.4, .4, 6, 0, 16, 0, C.grey, 6);
		for (let i = 0; i < 4; i++) {
			const a = i / 4 * Math.PI * 2;
			g.box(10, 4, 5, Math.cos(a) * 12, 2, Math.sin(a) * 12, C.lightgrey, { ry: -a });
			g.cylB(3, 3, 5, Math.cos(a) * 16, 0, Math.sin(a) * 16, C.white, 12).dome(3, Math.cos(a) * 16, 5, Math.sin(a) * 16, C.glass, 12, 5);
		}
		g.boxB(9.04, 1, 5.04, 0, 3, 0, C.cyan);
		return g.build();
	}
};
//#endregion
//#region src/games/spout/town/render/objectsView.ts
var geoCache = /* @__PURE__ */ new Map();
/** Geometry for a type, built once and shared across rounds. */
function geometryFor(t) {
	let g = geoCache.get(t);
	if (!g) {
		const def = OBJECT_TYPES[t];
		const b = BUILDERS[def.id];
		if (!b) throw new Error(`no builder for ${def.id}`);
		g = b();
		if (facadeTypeExists(def.id)) facadeAttributes(g, def.id);
		if (propPaintExists()) propAttributes(g, def.id);
		geoCache.set(t, g);
	}
	return g;
}
/** Frees the shared prop geometries (the game is closing); the next game builds them again. */
function geometryCacheClear() {
	for (const g of geoCache.values()) g.dispose();
	geoCache.clear();
}
var _m = new Matrix4();
var _q = new Quaternion();
var _qy = new Quaternion();
var _qt = new Quaternion();
var _p = new Vector3();
var _s = new Vector3();
var _axis = new Vector3();
var _up = new Vector3(0, 1, 0);
var _c = new Color();
var ZERO = new Matrix4().makeScale(0, 0, 0);
var _sphere = new Sphere();
var _vp = new Matrix4();
/** Opacity of a built prop that hides the spout from the camera. */
var GHOST_ALPHA = .45;
var MAX_GHOSTS = 24;
/** The prop material, with the shared material paintings when any exist (they start loading here). */
function propMaterial() {
	const mat = createPropMaterial();
	if (propPaintExists()) {
		patchPaint(mat, { props: true });
		loadPropPaint();
	}
	return mat;
}
var depthOnly = new MeshBasicMaterial({
	colorWrite: false,
	transparent: true,
	depthWrite: true
});
function meshKey(o) {
	return o.t * 2 + (o.gold ? 1 : 0);
}
/** Every prop on stage is drawn: plots as ghosts, rising and built ones solid. Off-stage event props are not. */
function drawable(o) {
	return o.state !== 3;
}
/** The mesh kind a prop draws in now: 2 plot ghost, 1 solid. */
function kindOf(o) {
	return o.state === 0 ? 2 : 1;
}
var GOLD_PLOT = 16765501;
/**
* One InstancedMesh per prop type for built (and rising) props, and one per type for the faint
* plot ghosts; syncs instance matrices from the simulation each frame. A mesh draws only the
* props near the view (see cull), packed into its first `count` slots: a prop's slot is
* `o.inst` in the mesh kind `o.ik`, -1 while it is not drawn. A plot that gets built leaves its
* ghost slot (zeroed) and takes a solid one. The ground outlines are PlotMarks.
*/
var ObjectsView = class {
	group = new Group();
	material = propMaterial();
	goldMaterial = createPropMaterial(true);
	/** Prop material plus the wall and roof paintings, for building meshes on painted maps. */
	facadeMaterial = null;
	/** The prop types whose walls and roofs take this world's map paintings, or null. */
	facades = null;
	/** Instanced mesh per prop type, golden props in their own mesh: key = type * 2 + gold. */
	meshes = /* @__PURE__ */ new Map();
	/** The props each mesh draws, in slot order. */
	slots = /* @__PURE__ */ new Map();
	plotMaterial = createPlotMaterial();
	/** Plot ghost mesh per prop type (key = type id), and their slots. */
	plotMeshes = /* @__PURE__ */ new Map();
	plotSlots = /* @__PURE__ */ new Map();
	/** Ground outlines under the plots, with the fit hint of each. */
	marks = new PlotMarks();
	/** Camera and sun shadow frustums the visible set was picked with; null draws everything. */
	view = null;
	shadowView = null;
	/** Bounding spheres grow by this much, so the set stays right while the camera moves on. */
	margin = 0;
	cullView = {
		x: NaN,
		z: NaN,
		dist: 0,
		fov: 0,
		aspect: 0,
		frames: 0
	};
	world = null;
	ghosts = /* @__PURE__ */ new Map();
	ghostPool = [];
	shadows = true;
	setWorld(world, shadows) {
		this.clear();
		this.world = world;
		this.shadows = shadows;
		this.facades = facadesPainted(world.map.id);
		if (this.facades && !this.facadeMaterial) {
			this.facadeMaterial = createPropMaterial();
			patchPaint(this.facadeMaterial, {
				facade: true,
				props: propPaintExists()
			});
		}
		const counts = /* @__PURE__ */ new Map();
		const plotCounts = /* @__PURE__ */ new Map();
		for (const o of world.objects) {
			counts.set(meshKey(o), (counts.get(meshKey(o)) ?? 0) + 1);
			plotCounts.set(o.t, (plotCounts.get(o.t) ?? 0) + 1);
		}
		for (const [t, n] of plotCounts) {
			const mesh = new InstancedMesh(geometryFor(t), this.plotMaterial, n);
			mesh.castShadow = false;
			mesh.receiveShadow = false;
			mesh.instanceMatrix.setUsage(DynamicDrawUsage);
			mesh.frustumCulled = false;
			mesh.renderOrder = 1;
			this.plotMeshes.set(t, mesh);
			this.plotSlots.set(t, []);
			this.group.add(mesh);
		}
		this.marks.setWorld(world);
		if (!this.marks.group.parent) this.group.add(this.marks.group);
		for (const [key, n] of counts) {
			const mesh = new InstancedMesh(geometryFor(key >> 1), key & 1 ? this.goldMaterial : this.isFacade(key >> 1) ? this.facadeMaterial : this.material, n);
			mesh.castShadow = shadows;
			mesh.receiveShadow = shadows;
			mesh.instanceMatrix.setUsage(DynamicDrawUsage);
			mesh.frustumCulled = false;
			this.meshes.set(key, mesh);
			this.slots.set(key, []);
			this.group.add(mesh);
		}
		this.view = this.shadowView = null;
		this.cullView.x = NaN;
		this.refill(0);
	}
	/** Does a prop type take the wall and roof paintings in this world? */
	isFacade(t) {
		return this.facades !== null && this.facades.has(OBJECT_TYPES[t].id);
	}
	/** Is the prop's bounding sphere (plus the margin) in the camera's or the shadow's view? */
	inView(o) {
		if (!this.view) return true;
		_sphere.center.set(o.x, o.y + o.h * .5, o.z);
		_sphere.radius = Math.hypot(o.f, o.h * .5) + this.margin;
		return this.view.intersectsSphere(_sphere) || this.shadowView !== null && this.shadowView.intersectsSphere(_sphere);
	}
	/** Gives every drawable prop in view a slot, in object order, and rewrites all slots. */
	refill(time) {
		for (const list of this.slots.values()) list.length = 0;
		for (const list of this.plotSlots.values()) list.length = 0;
		this.marks.dirty = true;
		for (const o of this.world.objects) {
			o.inst = -1;
			o.ik = 0;
			o.dirty = false;
			if (drawable(o) && this.inView(o)) this.addSlot(o, time);
			else if (this.ghosts.has(o)) this.writeMatrix(this.meshes.get(meshKey(o)), o, time);
		}
		for (const [key, mesh] of this.meshes) this.finishMesh(mesh, this.slots.get(key).length);
		for (const [key, mesh] of this.plotMeshes) this.finishMesh(mesh, this.plotSlots.get(key).length);
	}
	finishMesh(mesh, count) {
		mesh.count = count;
		mesh.visible = count > 0;
		mesh.instanceMatrix.needsUpdate = true;
		if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
	}
	/** The mesh a prop's current slot is in (by `o.ik`), or null while it has none. */
	slotMesh(o) {
		if (o.inst < 0) return null;
		return o.ik === 2 ? this.plotMeshes.get(o.t) : this.meshes.get(meshKey(o));
	}
	/** Ghost colour of a plot: gold for golden plots, else its fit hint. */
	plotColor(o) {
		if (o.gold) return GOLD_PLOT;
		const hint = this.marks.hint[o.id] ?? 0;
		return hint === 0 ? HINT_COLORS[3] : HINT_COLORS[hint];
	}
	addSlot(o, time) {
		const plot = kindOf(o) === 2;
		const mesh = plot ? this.plotMeshes.get(o.t) : this.meshes.get(meshKey(o));
		const list = plot ? this.plotSlots.get(o.t) : this.slots.get(meshKey(o));
		o.inst = list.length;
		o.ik = plot ? 2 : 1;
		list.push(o);
		mesh.count = list.length;
		mesh.visible = true;
		mesh.setColorAt(o.inst, _c.setHex(plot ? this.plotColor(o) : o.tint));
		if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
		this.writeMatrix(mesh, o, time);
	}
	/** New fit hints: recolour every plot ghost that has a slot. */
	recolourPlots() {
		for (const [t, list] of this.plotSlots) {
			if (!list.length) continue;
			const mesh = this.plotMeshes.get(t);
			for (let i = 0; i < list.length; i++) if (list[i].ik === 2 && list[i].inst === i) mesh.setColorAt(i, _c.setHex(this.plotColor(list[i])));
			if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
		}
	}
	/**
	* Picks the props to draw: those whose bounding sphere meets the camera's view or, with
	* shadows on, the sun's shadow camera (props just out of sight still cast shadows into it). The
	* spheres grow by a margin, so the set is picked again only after the view moved about half of
	* it, zoomed, or every half second, instead of every frame.
	*/
	cull(camera, shadowCamera, x, z, dist, time) {
		if (!this.world) return;
		const c = this.cullView;
		const margin = 4 + dist * .15;
		if (Math.hypot(x - c.x, z - c.z) < margin * .5 && Math.abs(dist - c.dist) < dist * .05 && Math.abs(camera.fov - c.fov) < 1 && camera.aspect === c.aspect && ++c.frames < 30) return;
		Object.assign(c, {
			x,
			z,
			dist,
			fov: camera.fov,
			aspect: camera.aspect,
			frames: 0
		});
		this.margin = margin;
		camera.updateMatrixWorld();
		this.view ??= new Frustum();
		this.view.setFromProjectionMatrix(_vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
		if (shadowCamera) {
			shadowCamera.updateMatrixWorld();
			this.shadowView ??= new Frustum();
			this.shadowView.setFromProjectionMatrix(_vp.multiplyMatrices(shadowCamera.projectionMatrix, shadowCamera.matrixWorldInverse));
		} else this.shadowView = null;
		this.refill(time);
	}
	setShadows(on) {
		this.shadows = on;
		this.cullView.x = NaN;
		for (const m of this.meshes.values()) {
			m.castShadow = on;
			m.receiveShadow = on;
		}
		for (const g of this.ghosts.values()) {
			g.color.castShadow = on;
			g.color.receiveShadow = on;
		}
	}
	/** Writes the prop's slot (when it has one) and its see-through copy (when it has one). */
	writeMatrix(mesh, o, time) {
		if (o.state === 3) {
			if (o.inst >= 0) mesh.setMatrixAt(o.inst, ZERO);
			return;
		}
		_qy.setFromAxisAngle(_up, o.rot);
		let y = o.y;
		let sc = o.s;
		if (o.state === 1) {
			const t = Math.min(1, o.ft / .4);
			sc = o.s * (1 + .08 * Math.sin(t * Math.PI));
			_q.copy(_qy);
		} else if (o.wob > .01) {
			const w = o.wob * .07 * Math.sin(time * 18 + o.id);
			const hole = this.world.main;
			const dx = hole.x - o.x;
			const dz = hole.z - o.z;
			const d = Math.hypot(dx, dz) || 1;
			_axis.set(dz / d, 0, -dx / d);
			_qt.setFromAxisAngle(_axis, Math.abs(w) + o.wob * .03);
			_q.multiplyQuaternions(_qt, _qy);
		} else if (o.mv !== 0 && o.h < 2.2 && o.wait <= 0) {
			y += Math.abs(Math.sin(o.bob)) * .06 * o.s;
			_q.copy(_qy);
		} else _q.copy(_qy);
		_p.set(o.x, y, o.z);
		_s.set(sc, sc, sc);
		_m.compose(_p, _q, _s);
		const ghost = this.ghosts.get(o);
		if (ghost) {
			ghost.color.matrix.copy(_m);
			ghost.depth.matrix.copy(_m);
		}
		if (o.inst >= 0) mesh.setMatrixAt(o.inst, ghost ? ZERO : _m);
	}
	acquireGhost(o) {
		if (this.ghosts.size >= MAX_GHOSTS) return null;
		let g = this.ghostPool.pop();
		if (!g) {
			const { mat, tint, gold } = createGhostMaterial();
			const facade = { value: 0 };
			patchPaint(mat, {
				gate: facadesExist() ? facade : void 0,
				props: propPaintExists()
			});
			const depth = new Mesh(void 0, depthOnly);
			const color = new Mesh(void 0, mat);
			for (const m of [depth, color]) {
				m.matrixAutoUpdate = false;
				m.frustumCulled = false;
			}
			depth.renderOrder = 3;
			color.renderOrder = 4;
			g = {
				o: null,
				depth,
				color,
				mat,
				tint,
				gold,
				facade,
				alpha: 1,
				hold: 0
			};
		}
		const geo = geometryFor(o.t);
		g.depth.geometry = geo;
		g.color.geometry = geo;
		g.color.castShadow = this.shadows;
		g.color.receiveShadow = this.shadows;
		g.tint.setHex(o.tint);
		g.gold.value = o.gold ? 1 : 0;
		g.facade.value = !o.gold && this.isFacade(o.t) ? 1 : 0;
		g.o = o;
		g.alpha = 1;
		g.mat.opacity = 1;
		this.group.add(g.depth, g.color);
		this.ghosts.set(o, g);
		o.dirty = true;
		return g;
	}
	releaseGhost(g) {
		this.group.remove(g.depth, g.color);
		if (g.o) {
			this.ghosts.delete(g.o);
			g.o.dirty = true;
		}
		g.o = null;
		this.ghostPool.push(g);
	}
	/** Sight line for visitOccluder, set by updateOcclusion (fields, so no closure per frame). */
	occ = {
		hx: 0,
		hz: 0,
		R: 0,
		fit: 0,
		dx: 0,
		dz: 0,
		L2: 1,
		L: 1,
		camY: 0
	};
	/** Marks a built prop as see-through if it stands on the sight line (built props are tall). */
	visitOccluder = (o) => {
		const { hx, hz, R, dx, dz, L2, L, camY } = this.occ;
		if (o.state !== 2 && o.state !== 1 || o.fly) return;
		const top = o.y + o.h;
		if (top < 1 || top < R * .5) return;
		const ox = o.x - hx;
		const oz = o.z - hz;
		const t = (ox * dx + oz * dz) / L2;
		if (t * L < -(o.f * .6 + R * .3)) return;
		const tc = Math.min(1, Math.max(0, t));
		const qx = ox - dx * tc;
		const qz = oz - dz * tc;
		if (qx * qx + qz * qz > (o.f * .85 + R * .7) ** 2) return;
		if (camY * Math.max(0, t - o.f / L) > top) return;
		const g = this.ghosts.get(o) ?? this.acquireGhost(o);
		if (g) g.hold = .3;
	};
	/**
	* Fades built props that stand between the camera and the spout, so the ring is never hidden
	* behind a building the player just put up.
	*/
	updateOcclusion(dt, cam) {
		const w = this.world;
		if (w && cam) {
			const h = w.main;
			const occ = this.occ;
			occ.hx = h.x;
			occ.hz = h.z;
			occ.R = h.r;
			occ.fit = SIZE$1.fit * h.r;
			occ.dx = cam.x - h.x;
			occ.dz = cam.z - h.z;
			occ.L2 = occ.dx * occ.dx + occ.dz * occ.dz;
			occ.L = Math.sqrt(occ.L2) || 1;
			occ.camY = cam.y;
			const mx = h.x + occ.dx * .5;
			const mz = h.z + occ.dz * .5;
			w.grid.query(mx, mz, occ.L * .5 + Math.min(w.maxF, 30), this.visitOccluder);
			for (const o of w.movers) this.visitOccluder(o);
		}
		for (const g of this.ghosts.values()) {
			const o = g.o;
			if (o.state !== 2 && o.state !== 1 || !w) {
				this.releaseGhost(g);
				continue;
			}
			g.hold -= dt;
			const want = g.hold > 0 ? GHOST_ALPHA : 1;
			g.alpha += (want - g.alpha) * (1 - Math.exp(-10 * dt));
			if (want === 1 && g.alpha > .98) {
				this.releaseGhost(g);
				continue;
			}
			g.mat.opacity = g.alpha;
		}
	}
	update(dt, time) {
		const w = this.world;
		if (!w) return;
		const objs = w.objects;
		for (let i = 0; i < objs.length; i++) {
			const o = objs[i];
			if (o.wob > 0) {
				o.wob = Math.max(0, o.wob - dt * 1.6);
				o.dirty = true;
			}
			if (!o.dirty) continue;
			o.dirty = false;
			if (!this.marks.dirty && (o.state === 0 ? this.marks.moved(o) : this.marks.hint[o.id] !== 0)) this.marks.dirty = true;
			let mesh = this.slotMesh(o);
			if (mesh && o.ik !== kindOf(o)) {
				mesh.setMatrixAt(o.inst, ZERO);
				mesh.instanceMatrix.needsUpdate = true;
				o.inst = -1;
				o.ik = 0;
				mesh = null;
			}
			if (!mesh) {
				if (drawable(o) && this.inView(o)) this.addSlot(o, time);
				else if (this.ghosts.has(o)) this.writeMatrix(this.meshes.get(meshKey(o)), o, time);
				else continue;
				mesh = this.slotMesh(o) ?? this.meshes.get(meshKey(o));
			} else this.writeMatrix(mesh, o, time);
			mesh.instanceMatrix.needsUpdate = true;
		}
		if (this.marks.update(w, time)) this.recolourPlots();
	}
	clear() {
		for (const g of [...this.ghosts.values()]) this.releaseGhost(g);
		for (const m of [...this.meshes.values(), ...this.plotMeshes.values()]) {
			this.group.remove(m);
			m.dispose();
		}
		this.meshes.clear();
		this.slots.clear();
		this.plotMeshes.clear();
		this.plotSlots.clear();
		this.world = null;
	}
};
//#endregion
//#region src/games/spout/town/render/particles.ts
var MAX = 700;
var vert = `
attribute float aSize;
attribute vec3 aColor;
attribute float aAlpha;
varying vec3 vColor;
varying float vAlpha;
uniform float uScale;
void main() {
  vColor = aColor;
  vAlpha = aAlpha;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = aSize * uScale / -mv.z;
  gl_Position = projectionMatrix * mv;
}
`;
var frag = `
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float d = dot(p, p);
  if (d > 1.0) discard;
  float a = (1.0 - d) * vAlpha;
  gl_FragColor = vec4(vColor * a, a);
}
`;
/** CPU-simulated additive sparkle particles (build puffs, spout spray, level-up rings). */
var Particles = class {
	points;
	pos = new Float32Array(MAX * 3);
	vel = new Float32Array(MAX * 3);
	col = new Float32Array(MAX * 3);
	size = new Float32Array(MAX);
	alpha = new Float32Array(MAX);
	life = new Float32Array(MAX);
	maxLife = new Float32Array(MAX);
	baseSize = new Float32Array(MAX);
	grav = new Float32Array(MAX);
	next = 0;
	mat;
	/** Parsed colours by the value emit was given (a handful of skin and effect colours). */
	colors = /* @__PURE__ */ new Map();
	aPos;
	aColor;
	aSize;
	aAlpha;
	/** Particles alive after the last update; 0 means the GPU copy is already all hidden. */
	live = 0;
	/** Emitted since the last update (new colours to upload, or particles to show). */
	emitted = false;
	constructor() {
		const geo = new BufferGeometry();
		this.aPos = new BufferAttribute(this.pos, 3).setUsage(DynamicDrawUsage);
		this.aColor = new BufferAttribute(this.col, 3).setUsage(DynamicDrawUsage);
		this.aSize = new BufferAttribute(this.size, 1).setUsage(DynamicDrawUsage);
		this.aAlpha = new BufferAttribute(this.alpha, 1).setUsage(DynamicDrawUsage);
		geo.setAttribute("position", this.aPos);
		geo.setAttribute("aColor", this.aColor);
		geo.setAttribute("aSize", this.aSize);
		geo.setAttribute("aAlpha", this.aAlpha);
		this.mat = new ShaderMaterial({
			uniforms: { uScale: { value: 400 } },
			vertexShader: vert,
			fragmentShader: frag,
			transparent: true,
			depthWrite: false,
			blending: 2
		});
		this.points = new Points(geo, this.mat);
		this.points.frustumCulled = false;
		this.points.renderOrder = 5;
	}
	setViewportHeight(h) {
		this.mat.uniforms.uScale.value = h * .9;
	}
	emit(x, y, z, vx, vy, vz, color, size, life, gravity = 0) {
		const i = this.next;
		this.next = (this.next + 1) % MAX;
		this.pos[i * 3] = x;
		this.pos[i * 3 + 1] = y;
		this.pos[i * 3 + 2] = z;
		this.vel[i * 3] = vx;
		this.vel[i * 3 + 1] = vy;
		this.vel[i * 3 + 2] = vz;
		let c = this.colors.get(color);
		if (!c) {
			if (this.colors.size > 64) this.colors.clear();
			c = new Color(color);
			this.colors.set(color, c);
		}
		this.col[i * 3] = c.r;
		this.col[i * 3 + 1] = c.g;
		this.col[i * 3 + 2] = c.b;
		this.baseSize[i] = size;
		this.life[i] = life;
		this.maxLife[i] = life;
		this.grav[i] = gravity;
		this.emitted = true;
	}
	/** Burst of sparkles rising out of the hole when something is swallowed. */
	swallowBurst(x, z, r, color, amount, big) {
		const n = Math.min(24, Math.max(2, amount));
		for (let k = 0; k < n; k++) {
			const a = Math.random() * Math.PI * 2;
			const rr = r * (.6 + Math.random() * .5);
			const sp = (1 + Math.random() * 2) * (.5 + r * .25);
			this.emit(x + Math.cos(a) * rr, .1, z + Math.sin(a) * rr, Math.cos(a) * sp * .4, sp * (big ? 2.4 : 1.6), Math.sin(a) * sp * .4, color, (.25 + Math.random() * .35) * (.6 + r * .35), .5 + Math.random() * .5, -2 - r);
		}
	}
	/**
	* A building goes up: a puff of dust round its footprint and sparkles shooting up from it
	* (Spout Town's swallowBurst, centred on the plot instead of the hole).
	*/
	buildPuff(x, z, f, color, amount, big) {
		const n = Math.min(24, Math.max(3, amount));
		const r = Math.max(.4, f * .55);
		for (let k = 0; k < n; k++) {
			const a = Math.random() * Math.PI * 2;
			const dust = k % 3 === 0;
			const sp = (1 + Math.random() * 1.5) * (.6 + r * .3);
			if (dust) this.emit(x + Math.cos(a) * r, .15, z + Math.sin(a) * r, Math.cos(a) * sp, .6 + Math.random(), Math.sin(a) * sp, "#fff4d6", (.4 + Math.random() * .4) * (.6 + r * .3), .45 + Math.random() * .3, -1);
			else {
				const rr = r * Math.random();
				this.emit(x + Math.cos(a) * rr, .2, z + Math.sin(a) * rr, Math.cos(a) * sp * .3, sp * (big ? 2.6 : 1.9), Math.sin(a) * sp * .3, k % 3 === 1 ? "#ffffff" : color, (.22 + Math.random() * .3) * (.6 + r * .3), .55 + Math.random() * .5, -3 - r * .5);
			}
		}
	}
	/**
	* The spout's steady fountain: droplets thrown up and out from round the ring that fall back
	* down. `rate` is droplets per second; call once a frame.
	*/
	spray(x, z, r, color, dt, rate) {
		let n = rate * dt;
		while (n > 0) {
			if (n < 1 && Math.random() > n) break;
			n -= 1;
			const a = Math.random() * Math.PI * 2;
			const rr = r * (.85 + Math.random() * .2);
			const up = (3 + Math.random() * 3) * (.7 + r * .25);
			const out = (.3 + Math.random() * .8) * (.5 + r * .15);
			this.emit(x + Math.cos(a) * rr, .1, z + Math.sin(a) * rr, Math.cos(a) * out, up, Math.sin(a) * out, Math.random() < .35 ? "#ffffff" : color, (.18 + Math.random() * .22) * (.7 + r * .3), .6 + Math.random() * .4, -9 - r);
		}
	}
	/** Expanding ring of sparks around the rim (level up). */
	ringBurst(x, z, r, color) {
		const n = 48;
		for (let k = 0; k < n; k++) {
			const a = k / n * Math.PI * 2;
			const sp = 3 + r * 1.2;
			this.emit(x + Math.cos(a) * r, .2, z + Math.sin(a) * r, Math.cos(a) * sp, 1.5 + Math.random() * 2, Math.sin(a) * sp, color, .5 + r * .25, .8, -3);
		}
	}
	update(dt) {
		if (!this.emitted && (this.live === 0 || dt === 0)) return;
		let live = 0;
		for (let i = 0; i < MAX; i++) {
			if (this.life[i] <= 0) {
				this.alpha[i] = 0;
				this.size[i] = 0;
				continue;
			}
			live++;
			this.life[i] -= dt;
			const t = Math.max(0, this.life[i] / this.maxLife[i]);
			this.vel[i * 3 + 1] += this.grav[i] * dt;
			this.pos[i * 3] += this.vel[i * 3] * dt;
			this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt;
			this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
			this.alpha[i] = Math.min(1, t * 2);
			this.size[i] = this.baseSize[i] * (.4 + .6 * t);
		}
		this.aPos.needsUpdate = true;
		this.aSize.needsUpdate = true;
		this.aAlpha.needsUpdate = true;
		if (this.emitted) this.aColor.needsUpdate = true;
		this.emitted = false;
		this.live = live;
	}
};
//#endregion
//#region src/games/spout/town/render/scene.ts
/** Auto quality: frames slower than this (s) for SLOW_FOR seconds step the pixel ratio down. */
var SLOW_FRAME = 1 / 40;
var SLOW_FOR = 3;
var MIN_PIXEL_RATIO = 1;
/**
* Auto quality's starting pixel ratio. Phones and tablets start at 1.5: still sharp on a small
* screen, with 44% fewer pixels to shade than 2, which keeps them from running hot.
*/
var autoRatioStart = () => typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches ? 1.5 : 2;
var HELPER_SKIN = {
	id: "helper",
	name: "Helper",
	rim: "#5fe0ff",
	glow: "#a8f0ff",
	swirl: "rings",
	swirlColor: "#0f4a66",
	cost: 0
};
/** Owns the three.js renderer, scene, lights, camera rig and all world visuals. */
var GameRenderer = class {
	renderer;
	scene = new Scene();
	camera = new PerspectiveCamera(45, 1, .5, 2e3);
	objects = new ObjectsView();
	particles = new Particles();
	dashTrail = new DashTrail();
	/** Dark-to-colour look of the first map (see underworld.ts). */
	underworld = new Underworld();
	/** 0..1 FOV punch while dashing. */
	fovKick = 0;
	/** 0..1 camera pull-back after building a landmark. */
	zoomKick = 0;
	/** Tractor beam under the event UFO. */
	beam;
	hemi = new HemisphereLight(16777215, 8947814, 1.4);
	sun = new DirectionalLight(16777215, 2.2);
	ground = null;
	holeViews = [];
	map = null;
	skin;
	camTarget = new Vector3();
	camDist = 20;
	yaw = 0;
	pitch = .75;
	camInit = false;
	shakeAmt = 0;
	time = 0;
	/** Real seconds of the last frame (noteFrame), unscaled by slow-motion and ticking while paused. */
	frameDt = 1 / 60;
	shadowsOn = true;
	/** Direction from the view target to the sun. */
	sunDir = new Vector3(-45, 80, 35).normalize();
	scratch = new Vector3();
	quality = "auto";
	/** Pixel ratio cap from auto quality (steps down while frames run slow). */
	autoRatio = autoRatioStart();
	slowFor = 0;
	avgFrame = 1 / 60;
	dpr = window.devicePixelRatio;
	/** Smoothed CPU time spent syncing instance matrices (ms). */
	syncMs = 0;
	constructor(canvas, skin) {
		this.skin = skin;
		this.renderer = new WebGLRenderer({
			canvas,
			antialias: true,
			powerPreference: "high-performance"
		});
		this.renderer.setPixelRatio(this.pixelRatio());
		this.renderer.shadowMap.enabled = true;
		this.renderer.shadowMap.type = 1;
		this.renderer.outputColorSpace = SRGBColorSpace;
		this.renderer.toneMapping = 0;
		this.sun.castShadow = true;
		this.sun.shadow.mapSize.set(2048, 2048);
		this.sun.shadow.bias = -4e-4;
		this.sun.shadow.normalBias = .03;
		this.scene.add(this.hemi, this.sun, this.sun.target);
		this.scene.add(this.objects.group, this.particles.points, this.dashTrail.group, this.underworld.group);
		const beamGeo = new CylinderGeometry(.6, 3.2, 1, 20, 1, true);
		beamGeo.translate(0, -.5, 0);
		this.beam = new Mesh(beamGeo, new MeshBasicMaterial({
			color: 8386303,
			transparent: true,
			opacity: .22,
			depthWrite: false,
			blending: 2,
			side: 2
		}));
		this.beam.visible = false;
		this.beam.renderOrder = 4;
		this.scene.add(this.beam);
		this.resize();
	}
	/** Frees the GPU memory: every geometry, material and texture in the scene, then the renderer and its context. */
	dispose() {
		this.objects.clear();
		this.ground?.dispose();
		this.ground = null;
		this.underworld.dispose();
		for (const v of this.holeViews) v.dispose();
		this.holeViews = [];
		this.scene.traverse((o) => {
			const m = o;
			m.geometry?.dispose();
			const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
			for (const mat of mats) {
				for (const value of Object.values(mat)) if (value instanceof Texture) value.dispose();
				mat.dispose();
			}
		});
		this.scene.clear();
		this.renderer.dispose();
		this.renderer.forceContextLoss();
		geometryCacheClear();
	}
	/** Render resolution: high = up to 2x, low = 1x with smaller shadow maps, auto adapts (from AUTO_RATIO). */
	setQuality(q) {
		setPaintQuality(q);
		this.objects.marks.calm = q === "low" || reducedMotion();
		if (q === this.quality) return;
		this.quality = q;
		this.autoRatio = autoRatioStart();
		this.slowFor = 0;
		const size = q === "low" ? 1024 : 2048;
		if (this.sun.shadow.mapSize.x !== size) {
			this.sun.shadow.mapSize.set(size, size);
			this.sun.shadow.map?.dispose();
			this.sun.shadow.map = null;
		}
		this.resize();
	}
	/**
	* Called once per frame with the real frame time. Auto quality lowers the pixel ratio a step at
	* a time while frames stay slow; it also picks up a new devicePixelRatio (window moved to
	* another screen).
	*/
	noteFrame(dt) {
		this.frameDt = dt;
		if (window.devicePixelRatio !== this.dpr) {
			this.dpr = window.devicePixelRatio;
			this.resize();
		}
		if (this.quality !== "auto" || dt <= 0) return;
		this.avgFrame += (Math.min(dt, .05) - this.avgFrame) * .1;
		this.slowFor = this.avgFrame > SLOW_FRAME ? this.slowFor + dt : 0;
		if (this.slowFor < SLOW_FOR || this.pixelRatio() <= MIN_PIXEL_RATIO) return;
		this.autoRatio = Math.max(MIN_PIXEL_RATIO, this.pixelRatio() - .25);
		this.slowFor = 0;
		this.avgFrame = 1 / 60;
		this.resize();
	}
	pixelRatio() {
		const max = Math.min(window.devicePixelRatio, 2);
		if (this.quality === "low") return Math.min(max, 1);
		if (this.quality === "auto") return Math.min(max, this.autoRatio);
		return max;
	}
	setShadows(on) {
		this.shadowsOn = on;
		this.sun.castShadow = on;
		if (!on && this.sun.shadow.map) {
			this.sun.shadow.map.dispose();
			this.sun.shadow.map = null;
		}
		this.objects.setShadows(on);
	}
	setMap(map) {
		if (this.map === map) return;
		this.map = map;
		if (this.ground) {
			this.scene.remove(this.ground.group);
			this.ground.dispose();
		}
		this.ground = new Ground(map);
		this.scene.add(this.ground.group);
		const th = map.theme;
		this.scene.background = new Color(th.sky);
		this.scene.fog = new Fog(th.fog, 60, 300);
		this.hemi.color.set(th.hemiSky);
		this.hemi.groundColor.set(th.hemiGround);
		this.sun.color.set(th.sun);
		this.sun.intensity = th.sunIntensity;
		this.underworld.theme = {
			sky: new Color(th.sky),
			fog: new Color(th.fog),
			hemi: this.hemi.intensity,
			sun: th.sunIntensity
		};
	}
	setWorld(world) {
		this.setMap(world.map);
		this.underworld.reset(world.map, world);
		this.objects.setWorld(world, this.shadowsOn);
		while (this.holeViews.length < world.holes.length) {
			const v = new HoleView(this.holeViews.length === 0 ? this.skin : HELPER_SKIN, this.holeViews.length > 0);
			this.holeViews.push(v);
			this.scene.add(v.group);
		}
		if (!this.camInit) {
			this.camTarget.set(world.main.x, 0, world.main.z);
			this.camDist = this.desiredDist(world.main.r);
			this.camInit = true;
		}
	}
	setSkin(skin) {
		this.skin = skin;
		this.holeViews[0]?.setSkin(skin);
	}
	get skinColor() {
		return this.skin.glow;
	}
	pulseHole(amount = 1) {
		if (this.holeViews[0]) this.holeViews[0].pulse = Math.max(this.holeViews[0].pulse, amount);
	}
	/** Dash start: shockwave, sparks and a camera FOV punch. */
	dashBurst(world) {
		const h = world.main;
		this.dashTrail.shockwave(h.x, h.z, h.r, this.skin.glow);
		this.particles.ringBurst(h.x, h.z, h.r, this.skin.glow);
		this.pulseHole(1.2);
	}
	/** Landmark built: a dust cloud bursts out round the spout; `full` also pulls the camera back. */
	landmarkBurst(world, f, full) {
		const h = world.main;
		if (full) this.zoomKick = 1;
		this.pulseHole(full ? 1.5 : 1);
		const n = Math.min(full ? 60 : 30, (full ? 24 : 12) + Math.round(f * (full ? 4 : 2)));
		for (let k = 0; k < n; k++) {
			const a = Math.random() * Math.PI * 2;
			const sp = (2 + Math.random() * 4) * (.6 + h.r * .25);
			const col = k % 3 === 0 ? "#fff4d6" : k % 3 === 1 ? "#c9b48f" : this.skin.glow;
			this.particles.emit(h.x + Math.cos(a) * h.r, .3, h.z + Math.sin(a) * h.r, Math.cos(a) * sp, 2 + Math.random() * 5, Math.sin(a) * sp, col, (.5 + Math.random() * .6) * (.7 + h.r * .3), .9 + Math.random() * .6, -5);
		}
		if (full) this.particles.ringBurst(h.x, h.z, h.r * 1.2, "#ffffff");
	}
	shake(amount) {
		this.shakeAmt = Math.min(1.5, Math.max(this.shakeAmt, amount));
	}
	desiredDist(r) {
		const a = this.camera.aspect;
		const portrait = a < 1 ? Math.pow(1 / a, .6) : 1;
		return (13 + 7.5 * r) * portrait;
	}
	resize() {
		const canvas = this.renderer.domElement;
		const w = canvas.clientWidth || window.innerWidth;
		const h = canvas.clientHeight || window.innerHeight;
		const ratio = this.pixelRatio();
		this.renderer.setPixelRatio(ratio);
		this.renderer.setSize(w, h, false);
		this.camera.aspect = w / h;
		this.camera.updateProjectionMatrix();
		this.particles.setViewportHeight(h * ratio);
	}
	/** Screen position (CSS px) of a world point, or null when behind the camera. */
	project(x, y, z) {
		const v = this.scratch.set(x, y, z).project(this.camera);
		if (v.z > 1) return null;
		const canvas = this.renderer.domElement;
		return {
			x: (v.x * .5 + .5) * canvas.clientWidth,
			y: (-v.y * .5 + .5) * canvas.clientHeight
		};
	}
	render(dt, world, mode) {
		this.time += dt;
		if (world) {
			const n = world.holes.length;
			holeUniforms.uHoleCount.value = 0;
			for (let i = 0; i < n; i++) {
				const h = world.holes[i];
				this.holeViews[i]?.update(h.x, h.z, h.r, this.time, true, this.frameDt);
				if (dt > 0) this.particles.spray(h.x, h.z, h.r, i === 0 ? this.skin.glow : HELPER_SKIN.glow, dt, i === 0 ? 26 + h.r * 6 : 8);
			}
			for (let i = n; i < this.holeViews.length; i++) this.holeViews[i].group.visible = false;
			holeUniforms.uFadeDepth.value = Math.max(2, world.main.r * 1.6);
			holeUniforms.uTime.value = this.time;
			this.updateCamera(dt, world, mode);
			this.updateDash(dt, world);
			this.underworld.update(dt, world, this.camTarget.x, this.camTarget.z, this.camDist, {
				scene: this.scene,
				hemi: this.hemi,
				sun: this.sun,
				particles: this.particles,
				low: this.quality === "low" || reducedMotion()
			});
			this.updateGoldAndEvents(dt, world);
			const ts = performance.now();
			this.objects.marks.helpAllowed = mode === "round";
			this.objects.marks.viewScale = Math.min(3, Math.max(.8, this.camDist / 24));
			this.objects.updateOcclusion(dt, mode === "round" ? this.camera.position : null);
			let shadowCam = null;
			if (this.shadowsOn) {
				this.sun.updateMatrixWorld();
				this.sun.target.updateMatrixWorld();
				this.sun.shadow.updateMatrices(this.sun);
				shadowCam = this.sun.shadow.camera;
			}
			this.objects.cull(this.camera, shadowCam, this.camTarget.x, this.camTarget.z, this.camDist, this.time);
			this.objects.update(dt, this.time);
			this.syncMs += (performance.now() - ts - this.syncMs) * .05;
		}
		this.particles.update(dt);
		this.renderer.render(this.scene, this.camera);
	}
	/** Sparkles on golden plots near the view, and the Sky drop flier's beam. */
	updateGoldAndEvents(dt, world) {
		const t = this.camTarget;
		const R = this.camDist * 1.3;
		for (const o of world.golden) {
			if (o.state !== 0 || Math.abs(o.x - t.x) > R || Math.abs(o.z - t.z) > R) continue;
			if (Math.random() > dt * (2 + o.f)) continue;
			const a = Math.random() * Math.PI * 2;
			const rr = Math.random() * o.f * .6;
			this.particles.emit(o.x + Math.cos(a) * rr, o.y + Math.random() * o.h, o.z + Math.sin(a) * rr, 0, .6 + Math.random() * .6, 0, Math.random() < .4 ? "#ffffff" : "#ffd23d", .25 + o.f * .12, .6 + Math.random() * .4, 0);
		}
		const u = world.ufoFlying;
		this.beam.visible = !!u;
		if (u) {
			const top = u.y + .4;
			this.beam.position.set(u.x, top, u.z);
			this.beam.scale.set(u.s, top, u.s);
			this.beam.material.opacity = .16 + .08 * Math.sin(this.time * 9);
		}
	}
	updateDash(dt, world) {
		const h = world.main;
		const dashing = world.abilities.dash.active > 0 && world.running;
		this.dashTrail.update(dt, h.x, h.z, h.r, dashing, this.skin.glow);
		if (!dashing) return;
		this.pulseHole(.7);
		const v = Math.hypot(h.vx, h.vz) || 1;
		const bx = -h.vx / v;
		const bz = -h.vz / v;
		for (let k = 0; k < 3; k++) {
			const a = Math.atan2(bz, bx) + (Math.random() - .5) * 2.2;
			const px = h.x + Math.cos(a) * h.r;
			const pz = h.z + Math.sin(a) * h.r;
			const sp = v * (.15 + Math.random() * .2);
			this.particles.emit(px, .15, pz, bx * sp, .6 + Math.random() * 1.2, bz * sp, k === 0 ? "#ffffff" : this.skin.glow, (.3 + Math.random() * .3) * (.6 + h.r * .3), .35 + Math.random() * .25, -2);
		}
	}
	updateCamera(dt, world, mode) {
		const h = world.main;
		const k = 1 - Math.exp(-3 * dt);
		let wantPitch;
		this.zoomKick *= Math.exp(-1.1 * dt);
		if (mode === "round") {
			const want = this.desiredDist(h.r) * (1 + .35 * this.zoomKick);
			this.camDist += (want - this.camDist) * (1 - Math.exp(-2 * dt));
			this.camTarget.x += (h.x + h.vx * .2 - this.camTarget.x) * (1 - Math.exp(-6 * dt));
			this.camTarget.z += (h.z + h.vz * .2 - this.camTarget.z) * (1 - Math.exp(-6 * dt));
			wantPitch = .98;
			let dy = -this.yaw;
			while (dy > Math.PI) dy -= Math.PI * 2;
			while (dy < -Math.PI) dy += Math.PI * 2;
			this.yaw += dy * (1 - Math.exp(-5 * dt));
		} else {
			const want = this.desiredDist(h.r) * 1.6 + 8;
			this.camDist += (want - this.camDist) * k * .5;
			this.camTarget.x += (h.x - this.camTarget.x) * k;
			this.camTarget.z += (h.z - this.camTarget.z) * k;
			this.yaw += dt * .06;
			wantPitch = .75;
		}
		this.pitch += (wantPitch - this.pitch) * (1 - Math.exp(-3 * dt));
		const pitch = this.pitch;
		const yaw = this.yaw;
		const d = this.camDist;
		let sx = 0;
		let sz = 0;
		if (this.shakeAmt > .001 && dt > 0) {
			sx = (Math.random() - .5) * this.shakeAmt * d * .02;
			sz = (Math.random() - .5) * this.shakeAmt * d * .02;
			this.shakeAmt *= Math.exp(-8 * dt);
		}
		const t = this.camTarget;
		this.camera.position.set(t.x + Math.sin(yaw) * Math.cos(pitch) * d + sx, Math.sin(pitch) * d, t.z + Math.cos(yaw) * Math.cos(pitch) * d + sz);
		this.camera.lookAt(t.x + sx, 0, t.z + sz);
		const dashing = world.abilities.dash.active > 0 && world.running;
		this.fovKick += ((dashing ? 1 : 0) - this.fovKick) * (1 - Math.exp(-(dashing ? 14 : 4) * dt));
		this.camera.fov = 45 + (reducedMotion() ? 0 : 8) * this.fovKick;
		this.camera.near = Math.max(.3, d * .03);
		this.camera.far = d * 8 + 300;
		this.camera.updateProjectionMatrix();
		const fog = this.scene.fog;
		if (fog) {
			fog.near = d * 1.6;
			fog.far = d * 4.5 + 60;
		}
		const ext = d * 1.25 + 10;
		const cam = this.sun.shadow.camera;
		cam.left = -ext;
		cam.right = ext;
		cam.top = ext;
		cam.bottom = -ext;
		cam.near = 1;
		cam.far = 400 + d * 2;
		cam.updateProjectionMatrix();
		const sd = this.sunDir;
		const sk = 150 + d;
		this.sun.position.set(t.x + sd.x * sk, sd.y * sk, t.z + sd.z * sk);
		this.sun.target.position.set(t.x, 0, t.z);
	}
};
//#endregion
//#region src/games/spout/town/render/thumbs.ts
var renderer = null;
/** Set once creating the offscreen renderer failed (no WebGL): later thumbs return '' at once. */
var initFailed = false;
var scene;
var camera;
var mesh;
/** One material for every thumbnail, so its shader compiles once instead of once per thumbnail. */
var material;
/** Background thumbnails wait while set (during rounds), so they never cost a round frame. */
var paused$1 = false;
/** Data URLs keyed by `type:tint` (tint changes the colour of tintable parts). */
var cache = /* @__PURE__ */ new Map();
var SIZE = 96;
var DEFAULT_TINT = 16739179;
var key = (t, tint) => `${t}:${tint}`;
/** Transparent 1x1 GIF shown until a thumbnail is rendered. */
var BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
/** Thumbnails thumbInto renders per animation frame. */
var PER_FRAME = 3;
function init() {
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = SIZE;
	renderer = new WebGLRenderer({
		canvas,
		antialias: true,
		alpha: true,
		preserveDrawingBuffer: true
	});
	renderer.setPixelRatio(1);
	renderer.setSize(SIZE, SIZE, false);
	renderer.outputColorSpace = SRGBColorSpace;
	scene = new Scene();
	scene.add(new HemisphereLight(16777215, 9075290, 1.6));
	const sun = new DirectionalLight(16777215, 1.8);
	sun.position.set(-3, 5, 4);
	scene.add(sun);
	camera = new PerspectiveCamera(30, 1, .1, 2e3);
	material = createPropMaterial();
}
/** Holds background thumbnails (prewarm and thumbInto) while `on`; thumbFor still renders. */
function pauseThumbs(on) {
	paused$1 = on;
}
/** Data URL thumbnail of a prop type, rendered once with an offscreen renderer ('' if it cannot). */
function thumbFor(t, tint = DEFAULT_TINT) {
	const hit = cache.get(key(t, tint));
	if (hit) return hit;
	if (initFailed) return "";
	if (!renderer) try {
		init();
	} catch {
		initFailed = true;
		renderer = null;
		return "";
	}
	const r = renderer;
	try {
		const geo = geometryFor(t);
		if (mesh) scene.remove(mesh);
		mesh = new InstancedMesh(geo, material, 1);
		mesh.setMatrixAt(0, new Matrix4());
		mesh.setColorAt(0, new Color(tint));
		scene.add(mesh);
		const box = geo.boundingBox;
		const sphere = geo.boundingSphere;
		const center = new Vector3();
		box.getCenter(center);
		const dist = sphere.radius / Math.sin(camera.fov * Math.PI / 360) * 1.05;
		const dir = new Vector3(1, .75, 1.2).normalize();
		camera.position.copy(center).addScaledVector(dir, dist);
		camera.near = dist * .05;
		camera.far = dist * 4;
		camera.updateProjectionMatrix();
		camera.lookAt(center);
		r.render(scene, camera);
		const url = r.getContext().isContextLost() ? "" : r.domElement.toDataURL("image/png");
		if (url) cache.set(key(t, tint), url);
		mesh.dispose();
		return url;
	} catch {
		return "";
	}
}
var queue = [];
var pumping = false;
var pumpTimer = 0;
var drawFrame = 0;
/** Renders thumbnails for these types in the background, one every few frames. */
function prewarmThumbs(types) {
	for (const t of types) if (!cache.has(key(t, DEFAULT_TINT)) && !queue.includes(t)) queue.push(t);
	if (pumping || queue.length === 0) return;
	pumping = true;
	const step = () => {
		pumpTimer = 0;
		if (!paused$1) {
			const t = queue.shift();
			if (t !== void 0 && !cache.has(key(t, DEFAULT_TINT))) thumbFor(t);
		}
		if (queue.length) pumpTimer = window.setTimeout(step, paused$1 ? 500 : 40);
		else pumping = false;
	};
	pumpTimer = window.setTimeout(step, 40);
}
/** Cached thumbnail or '' (and schedules it) — never blocks a frame. */
function cachedThumb(t) {
	const hit = cache.get(key(t, DEFAULT_TINT));
	if (hit) return hit;
	prewarmThumbs([t]);
	return "";
}
/** Images waiting for a type's thumbnail, in request order. */
var waiting = /* @__PURE__ */ new Map();
var drawing = false;
/**
* Gives `img` the type's thumbnail without blocking: the cached one at once, otherwise a blank
* placeholder now and the thumbnail a few frames later. Returns `img`.
*/
function thumbInto(img, t) {
	const hit = cache.get(key(t, DEFAULT_TINT));
	img.src = hit ?? BLANK;
	if (hit || initFailed) return img;
	const list = waiting.get(t);
	if (list) list.push(img);
	else waiting.set(t, [img]);
	if (!drawing) {
		drawing = true;
		drawFrame = requestAnimationFrame(drawWaiting);
	}
	return img;
}
function drawWaiting() {
	if (paused$1) {
		drawFrame = requestAnimationFrame(drawWaiting);
		return;
	}
	let drawn = 0;
	for (const [t, imgs] of waiting) {
		if (drawn >= PER_FRAME) break;
		waiting.delete(t);
		const live = imgs.filter((img) => img.isConnected);
		if (live.length === 0) continue;
		const url = thumbFor(t);
		drawn++;
		if (url) for (const img of live) img.src = url;
	}
	if (waiting.size > 0) drawFrame = requestAnimationFrame(drawWaiting);
	else drawing = false;
}
/** Stops the background work and frees the offscreen renderer (the game is closing). Thumbnails already made are kept. */
function disposeThumbs() {
	window.clearTimeout(pumpTimer);
	cancelAnimationFrame(drawFrame);
	pumpTimer = drawFrame = 0;
	pumping = false;
	drawing = false;
	queue.length = 0;
	waiting.clear();
	paused$1 = false;
	if (renderer) {
		material.dispose();
		renderer.dispose();
		renderer.forceContextLoss();
	}
	renderer = null;
	initFailed = false;
}
//#endregion
//#region src/games/spout/town/ui/dom.ts
/** Minimal hyperscript helper for building the HTML overlay. */
function h(tag, attrs = null, ...children) {
	const el = document.createElement(tag);
	if (attrs) for (const [k, v] of Object.entries(attrs)) {
		if (v === void 0 || v === null || v === false) continue;
		if (k === "class") el.className = String(v);
		else if (k === "style") el.setAttribute("style", String(v));
		else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
		else el.setAttribute(k, String(v));
	}
	for (const c of children) {
		if (c === null || c === void 0 || c === false) continue;
		el.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
	}
	return el;
}
/** Sets textContent only when it changed (avoids layout churn in per-frame updates). */
function setText(el, text) {
	if (el.textContent !== text) el.textContent = text;
}
function toggleClass(el, cls, on) {
	if (el.classList.contains(cls) !== on) el.classList.toggle(cls, on);
}
//#endregion
//#region src/games/spout/town/ui/root.ts
/**
* Where this game's screen parts live. `startSpoutTown` sets it once per run: the `.spt-root` element and the `#ui`
* layer inside it. Toasts, dialogs, the joystick and the fatal screen all go inside it, never on the page body.
* One game runs at a time (the page takes the old one down before starting another).
*/
var root = null;
var ui = null;
var paused = false;
function setUiRoots(r, u) {
	root = r;
	ui = u;
	paused = false;
}
function rootEl() {
	if (!root) throw new Error("Spout Town is not running");
	return root;
}
/** The layer that dialogs, toasts and the HUD sit in. */
function uiLayer() {
	if (!ui) throw new Error("Spout Town is not running");
	return ui;
}
/** The page's maths pop-up is open: the game ignores keys and taps and its clock stands still. */
function setKeysPaused(on) {
	paused = on;
}
function isKeysPaused() {
	return paused;
}
/**
* True when a key press is not for the game: it is paused, or the focus is in a box or on a button of the
* page outside the game (a text box, the maths pop-up's buttons).
*/
function keyIgnored(e) {
	if (paused) return true;
	const t = e.target;
	if (!(t instanceof Element)) return false;
	if (root?.contains(t)) return false;
	return t.closest("input, textarea, select, button, [contenteditable=\"\"], [contenteditable=\"true\"]") !== null;
}
//#endregion
//#region src/games/spout/town/ui/dialogs.ts
var layer = null;
function host$1() {
	if (!layer) {
		layer = h("div", { class: "spt-modal-layer" });
		uiLayer().appendChild(layer);
	}
	return layer;
}
/** Open modals, top-most last. Esc and focus trapping act on the top one. */
var stack = [];
var modalIds = 0;
var FOCUSABLE = "button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex=\"-1\"])";
/** A dialog that holds focus itself (results) ignores Enter / gamepad A for this long after opening. */
var BOX_ACTIVATE_DELAY = 600;
/**
* Enter or gamepad A: presses the focused control, or the dialog's primary button when the dialog
* box itself has focus (once it has been open for a moment, so a late Dash press cannot skip it).
*/
function activateFocused() {
	const el = document.activeElement;
	const top = stack[stack.length - 1];
	if (top && el === top.box) {
		if (performance.now() - top.openedAt >= BOX_ACTIVATE_DELAY) top.box.querySelector(".spt-btn.spt-primary")?.click();
	} else el?.click();
}
function onKeydown(e) {
	const top = stack[stack.length - 1];
	if (!top || keyIgnored(e)) return;
	if (e.key === "Escape") {
		if (top.dismissable) top.close();
		e.preventDefault();
		e.stopImmediatePropagation();
	} else if (e.key === "Enter" && document.activeElement === top.box) {
		e.preventDefault();
		activateFocused();
	} else if (e.key === "Tab") {
		const items = [...top.box.querySelectorAll(FOCUSABLE)];
		if (items.length === 0) return;
		const first = items[0];
		const last = items[items.length - 1];
		const inside = top.box.contains(document.activeElement);
		if (e.shiftKey && (document.activeElement === first || !inside)) {
			e.preventDefault();
			last.focus();
		} else if (!e.shiftKey && (document.activeElement === last || !inside)) {
			e.preventDefault();
			first.focus();
		}
	}
}
/**
* Esc closes the top-most dismissable modal; Tab cycles focus inside it (focus trap). Starts listening and gives back
* the way to stop (and forgets any open dialogs: the game is closing).
*/
function installDialogKeys() {
	document.addEventListener("keydown", onKeydown);
	return () => {
		document.removeEventListener("keydown", onKeydown);
		layer = null;
		stack.length = 0;
	};
}
/**
* Dialog box over a dimmed backdrop. It takes focus (the first `.primary` button, else the first
* control), traps Tab inside, closes on Esc and backdrop clicks when dismissable, and hands focus
* back to whatever had it before.
*/
function modal(content, opts = {}) {
	const backdrop = h("div", { class: "spt-modal-backdrop" });
	const box = h("div", {
		class: `spt-modal ${opts.cls ?? ""}`,
		role: "dialog",
		"aria-modal": "true",
		tabindex: "-1"
	}, content);
	const title = box.querySelector("h2, .spt-res-title");
	if (title) {
		title.id ||= `modal-title-${++modalIds}`;
		box.setAttribute("aria-labelledby", title.id);
	}
	backdrop.appendChild(box);
	host$1().appendChild(backdrop);
	const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
	requestAnimationFrame(() => backdrop.classList.add("spt-show"));
	((opts.focusBox ? null : box.querySelector(".spt-btn.spt-primary") ?? box.querySelector(FOCUSABLE)) ?? box).focus({ preventScroll: true });
	let closed = false;
	const close = () => {
		if (closed) return;
		closed = true;
		const i = stack.indexOf(entry);
		if (i >= 0) stack.splice(i, 1);
		box.inert = true;
		backdrop.classList.remove("spt-show");
		setTimeout(() => backdrop.remove(), 250);
		const next = stack[stack.length - 1];
		if (next) next.box.focus({ preventScroll: true });
		else if (opener?.isConnected) opener.focus({ preventScroll: true });
		else document.activeElement?.blur?.();
		opts.onClose?.();
	};
	const entry = {
		box,
		close,
		dismissable: opts.dismissable !== false,
		openedAt: performance.now()
	};
	stack.push(entry);
	if (opts.dismissable !== false) backdrop.addEventListener("click", (e) => {
		if (e.target === backdrop) close();
	});
	return {
		el: box,
		close
	};
}
/** Message with one button. Not dismissable when it has an action of its own. */
function infoDialog(title, body, button = "OK", onClick) {
	const m = modal(h("div", null, h("h2", null, title), h("p", { class: "spt-modal-text" }, body), h("button", {
		class: "spt-btn spt-primary",
		onclick: () => {
			if (onClick) onClick();
			else m.close();
		}
	}, button)), { dismissable: !onClick });
	return m;
}
function anyModalOpen() {
	return !!layer && layer.childElementCount > 0;
}
/** Mid-round pause menu. Closing it (button, backdrop, Esc) resumes via `onClose`. */
function showPause(info, onClose) {
	const t = info.tour;
	const m = modal(h("div", { class: "spt-pause" }, h("h2", null, "⏸ Paused"), h("p", { class: "spt-modal-text" }, t ? `${info.mapName} · ${formatDuration(t.played)} played · ${formatPercent(t.percent)} built` : `${info.mapName} · ${formatDuration(Math.ceil(info.timeLeft))} left · ${formatCash(info.cash)} so far`), h("button", {
		class: "spt-btn spt-primary spt-big",
		onclick: () => m.close()
	}, "Resume"), h("div", { class: "spt-modal-actions" }, h("button", {
		class: "spt-btn spt-ghost",
		onclick: () => info.onSettings()
	}, "Settings"), h("button", {
		class: "spt-btn spt-ghost",
		onclick: () => {
			m.close();
			info.onQuit();
		}
	}, t ? "Leave map" : "End round")), h("p", { class: "spt-set-hint" }, t ? "Press Esc to resume. Leaving keeps your best size and %, but the map starts over next time." : "Press Esc to resume. Ending early keeps the cash you ate.")), {
		cls: "spt-pause-modal",
		onClose
	});
	return m;
}
function confirmDialog(title, body, yes, onYes, danger = false) {
	const m = modal(h("div", null, h("h2", null, title), h("p", { class: "spt-modal-text" }, body), h("div", { class: "spt-modal-actions" }, h("button", {
		class: "spt-btn spt-ghost",
		onclick: () => m.close()
	}, "Cancel"), h("button", {
		class: `spt-btn ${danger ? "spt-danger" : "spt-primary"}`,
		onclick: () => {
			m.close();
			onYes();
		}
	}, yes))));
}
/** How long the Singularity's reset button must be held, and how long a first Enter / gamepad press keeps it armed. */
var HOLD_MS = 1200;
var ARM_MS = 4e3;
/**
* Button that runs `onDone` only after a mouse or touch press held for HOLD_MS. A click that is no
* pointer press (Enter, Space, gamepad A) arms it instead, and a second one while armed runs it.
*/
function holdButton(label, onDone) {
	const fill = h("span", { class: "spt-hold-fill" });
	const text = h("span", { class: "spt-hold-text" }, label);
	let start = 0;
	let raf = 0;
	let armedUntil = 0;
	let timer = 0;
	const say = (msg, ms) => {
		text.textContent = msg;
		clearTimeout(timer);
		timer = window.setTimeout(() => text.textContent = label, ms);
	};
	const stop = () => {
		cancelAnimationFrame(raf);
		start = 0;
		fill.style.transform = "";
	};
	const tick = (now) => {
		const t = Math.min(1, (now - start) / HOLD_MS);
		fill.style.transform = `scaleX(${t})`;
		if (t < 1) raf = requestAnimationFrame(tick);
		else {
			stop();
			onDone();
		}
	};
	return h("button", {
		class: "spt-btn spt-danger spt-hold-btn",
		onpointerdown: (e) => {
			if (e.button !== 0) return;
			stop();
			start = performance.now();
			raf = requestAnimationFrame(tick);
		},
		onpointerup: stop,
		onpointerleave: stop,
		onpointercancel: stop,
		oncontextmenu: (e) => e.preventDefault(),
		onclick: (e) => {
			if (e.detail > 0) return say("Keep holding to reset", 1500);
			const now = performance.now();
			if (now < armedUntil) return onDone();
			armedUntil = now + ARM_MS;
			say("Press again to reset", ARM_MS);
		}
	}, fill, text);
}
/**
* Big Bang (Singularity) confirm: a table of what the run has now and what the next one starts with, and a
* reset button that has to be held, so a stray click cannot cost a whole run.
*/
function singularityDialog(save, p, onConfirm) {
	const a = p.after;
	const mapName = (id) => mapDef(id).name;
	const rows = [
		{
			label: "Start size",
			now: String(startLevel(save) + 1),
			after: String(startLevel(a) + 1),
			good: false
		},
		{
			label: "Map",
			now: mapName(save.selectedMap),
			after: mapName(a.selectedMap),
			good: false
		},
		{
			label: "Cash",
			now: formatCash(save.cash),
			after: formatCash(a.cash),
			good: false
		},
		{
			label: "Upgrades",
			now: `${p.upgradeLevels} levels`,
			after: "0 levels",
			good: false
		},
		{
			label: "Little spouts",
			now: String(save.helpers),
			after: String(a.helpers),
			good: false
		},
		{
			label: "Abilities",
			now: String(p.abilities.length),
			after: "0",
			good: false
		},
		{
			label: "Permanent cash bonus",
			now: `x${formatRate(p.keptMult)}`,
			after: `x${formatRate(p.keptMultAfter)}`,
			good: true
		},
		{
			label: "Stardust",
			now: formatNumber(save.dm),
			after: formatNumber(a.dm),
			good: true
		},
		{
			label: "Tier",
			now: String(save.tier),
			after: String(a.tier)
		}
	];
	const m = modal(h("div", { class: "spt-sing-confirm" }, h("h2", null, `Big Bang for +${formatNumber(p.dm)} Stardust?`), h("table", { class: "spt-compare" }, h("thead", null, h("tr", null, h("th", null), h("th", null, "Now"), h("th", null, "After"))), h("tbody", null, ...rows.filter((r) => r.now !== r.after).map((r) => h("tr", null, h("td", null, r.label), h("td", null, r.now), h("td", { class: r.good === void 0 ? "" : r.good ? "spt-gain" : "spt-lose" }, r.after))))), h("p", { class: "spt-modal-text" }, "Your next run starts small but grows faster: the cash bonus applies to every round."), h("div", { class: "spt-modal-actions" }, h("button", {
		class: "spt-btn spt-ghost",
		onclick: () => m.close()
	}, "Keep playing"), holdButton("Hold to reset", () => {
		m.close();
		onConfirm();
	}))));
}
/** End-of-round summary with a counting-up cash total. */
function showResults(r, onContinue) {
	const cashEl = h("div", { class: "spt-res-cash" }, "$0");
	let total = r.cash;
	const bonusNote = h("div", { class: "spt-res-small spt-hidden" });
	let bonusBtn = null;
	const continueBtn = h("button", {
		class: "spt-btn spt-primary spt-big",
		onclick: () => m.close()
	}, "Continue");
	if (r.bonus && r.cash > 0) {
		const ask = r.bonus;
		const btn = h("button", { class: "spt-btn spt-bonus-offer" }, h("span", null, "💰 Rent day: +25% cash!", h("small", null, "Answer a maths question")));
		const settle = (text) => {
			btn.className = "spt-btn spt-ghost spt-bonus-btn";
			btn.textContent = text;
			continueBtn.classList.remove("spt-skip");
		};
		btn.addEventListener("click", () => {
			if (btn.disabled) return;
			btn.disabled = true;
			ask().catch(() => 0).then((extra) => {
				if (extra > 0) {
					total += extra;
					if (cashEl.firstChild) cashEl.firstChild.textContent = `+${formatCash(total)}`;
					bonusNote.textContent = `incl. ${formatCash(extra)} from rent day`;
					bonusNote.classList.remove("spt-hidden");
					settle("Rent added!");
				} else settle("No rent this time");
			});
		});
		bonusBtn = btn;
		continueBtn.classList.add("spt-skip");
	}
	const stat = (label, value, isNew = false) => h("div", { class: "spt-res-stat" }, h("div", { class: "spt-res-label" }, label), h("div", { class: "spt-res-value" }, value, isNew ? h("span", { class: "spt-new-badge" }, "NEW BEST") : null));
	const disc = r.discoveries.length > 0 ? h("div", { class: "spt-res-disc" }, h("div", { class: "spt-res-label" }, `New in the Town Book (${r.discoveries.length})`), h("div", { class: "spt-res-chips" }, ...r.discoveries.slice(0, 12).map((d) => h("div", { class: "spt-chip" }, d.img ? h("img", {
		src: d.img,
		alt: ""
	}) : null, d.name)))) : null;
	const m = modal(h("div", { class: "spt-results" }, h("div", { class: "spt-res-title" }, r.endReason === "cleared" ? "🏘️ MAP BUILT!" : r.endReason === "snackedOut" ? "🏗️ TOWN BUILT!" : "TIME'S UP!"), h("div", { class: "spt-res-sub" }, r.mapName), r.endReason === "snackedOut" ? h("div", { class: "spt-res-hint" }, "Everything left is too big. Upgrade Starting Size to come back bigger.") : null, cashEl, bonusNote, r.timeBonus > 0 ? h("div", { class: "spt-res-small" }, `incl. ${formatCash(r.timeBonus)} time bonus for finishing early`) : null, r.helperCash > 0 ? h("div", { class: "spt-res-small" }, `incl. ${formatCash(r.helperCash)} from little spouts`) : null, h("div", { class: "spt-res-grid" }, h("div", { class: "spt-res-stat spt-big" }, h("div", { class: "spt-res-label" }, "Biggest build"), h("div", { class: "spt-res-biggest" }, r.biggestImg ? h("img", {
		src: r.biggestImg,
		alt: ""
	}) : null, r.biggestName || "—")), stat("Map built", formatPercent(r.percent), r.bestPercent), stat("Best combo", `×${r.combo}`, r.bestCombo), stat("Built", `${formatNumber(r.eaten)}${r.gold > 0 ? ` · ✨${r.gold}` : ""}`), stat("Size reached", String(r.level + 1))), r.completed ? h("div", { class: "spt-res-bonus" }, "+25% permanent cash bonus for clearing this map!") : null, disc, bonusBtn ? h("div", { class: "spt-modal-actions" }, bonusBtn) : null, continueBtn), {
		cls: "spt-results-modal",
		dismissable: false,
		onClose: onContinue,
		focusBox: true
	});
	const start = performance.now();
	const dur = 900;
	const tick = (now) => {
		const t = Math.min(1, (now - start) / dur);
		const e = 1 - Math.pow(1 - t, 3);
		cashEl.textContent = `+${formatCash(total * e)}`;
		if (t < 1) requestAnimationFrame(tick);
		else if (r.bestRound) cashEl.appendChild(h("span", { class: "spt-new-badge" }, "RECORD"));
	};
	requestAnimationFrame(tick);
}
/** End of a casual Tour round: stars, records and the way on to the next map. */
function showTourResults(r, onTour, onNext) {
	const stat = (label, value, isNew = false) => h("div", { class: "spt-res-stat" }, h("div", { class: "spt-res-label" }, label), h("div", { class: "spt-res-value" }, value, isNew ? h("span", { class: "spt-new-badge" }, "NEW BEST") : null));
	const stars = [
		0,
		1,
		2
	].map((i) => h("span", { class: i >= r.stars ? "" : i >= r.stars - r.newStars ? "spt-on spt-new" : "spt-on" }, "★"));
	let after = onTour;
	const m = modal(h("div", { class: "spt-results" }, h("div", { class: "spt-res-title" }, r.cleared ? "🏘️ MAP BUILT!" : "🏗️ NICE BUILDING!"), h("div", { class: "spt-res-sub" }, `${r.mapName} · Casual Tour`), h("div", {
		class: "spt-res-stars",
		role: "img",
		"aria-label": `${r.stars} of 3 stars`
	}, ...stars), h("div", { class: "spt-res-small" }, `★ Reach size ${r.goal + 1} · ★ Clear the map · ★ Clear it within ${formatDuration(r.par)}`), r.opened ? h("div", { class: "spt-res-bonus" }, `${r.opened.icon} ${r.opened.name} is open!`) : null, h("div", { class: "spt-res-grid" }, h("div", { class: "spt-res-stat spt-big" }, h("div", { class: "spt-res-label" }, "Biggest build"), h("div", { class: "spt-res-biggest" }, r.biggestImg ? h("img", {
		src: r.biggestImg,
		alt: ""
	}) : null, r.biggestName || "—")), stat(r.cleared ? "Clear time" : "Time played", formatDuration(r.time), r.bestTime), stat("Map built", formatPercent(r.percent), r.bestPercent), stat("Size reached", String(r.level + 1), r.bestLevel), stat("Best combo", `×${r.combo}`), stat("Built", formatNumber(r.eaten))), onNext && r.next ? h("div", { class: "spt-modal-actions" }, h("button", {
		class: "spt-btn spt-ghost",
		onclick: () => m.close()
	}, "Tour"), h("button", {
		class: "spt-btn spt-primary",
		onclick: () => {
			after = onNext;
			m.close();
		}
	}, `Next: ${r.next.icon} ${r.next.name} ▶`)) : h("button", {
		class: "spt-btn spt-primary spt-big",
		onclick: () => m.close()
	}, "Continue")), {
		cls: "spt-results-modal",
		dismissable: false,
		onClose: () => after(),
		focusBox: true
	});
}
/** The Tour's finish line: every map's goal reached, or every star earned. */
function showTourComplete(r, onClose) {
	const stat = (label, value) => h("div", { class: "spt-res-stat" }, h("div", { class: "spt-res-label" }, label), h("div", { class: "spt-res-value" }, value));
	const m = modal(h("div", { class: "spt-results" }, h("div", { class: "spt-offline-icon" }, r.perfect ? "🌟" : "🏆"), h("div", { class: "spt-res-title" }, r.perfect ? "PERFECT TOUR!" : "TOUR COMPLETE!"), h("p", { class: "spt-modal-text" }, r.perfect ? "Every star on every map. There is nothing left to build." : "From one little spout in Sunny Suburb to building the Moon Base."), h("div", { class: "spt-res-grid" }, stat("Stars", `★ ${r.stars} of ${r.maxStars}`), stat("Maps cleared", `${r.cleared} of ${r.maps}`)), r.perfect ? null : h("div", { class: "spt-res-hint" }, "Clear every map within par for all the stars."), h("button", {
		class: "spt-btn spt-primary spt-big",
		onclick: () => m.close()
	}, "Continue")), {
		cls: "spt-results-modal",
		dismissable: false,
		onClose,
		focusBox: true
	});
}
function showOffline(seconds, credited, earned, capped) {
	const m = modal(h("div", { class: "spt-offline" }, h("div", { class: "spt-offline-icon" }, "🌙"), h("h2", null, "While you were away"), h("p", { class: "spt-modal-text" }, `You were gone for ${formatDuration(seconds)}. Your spout kept building${capped ? ` (capped at ${formatDuration(credited)})` : ""}.`), h("div", { class: "spt-res-cash" }, `+${formatCash(earned)}`), h("button", {
		class: "spt-btn spt-primary spt-big",
		onclick: () => m.close()
	}, "Collect")));
}
var QUALITY_LABELS = {
	auto: "Auto",
	high: "High",
	low: "Low (faster)"
};
var SIDE_LABELS = {
	right: "Right",
	left: "Left"
};
function showSettings(api) {
	const s = api.settings;
	const quality = h("select", { "aria-label": "Graphics quality" }, ...Object.entries(QUALITY_LABELS).map(([v, label]) => h("option", { value: v }, label)));
	quality.value = s.quality;
	quality.addEventListener("change", () => {
		s.quality = quality.value;
		api.apply();
	});
	const side = h("select", { "aria-label": "Ability buttons" }, ...Object.entries(SIDE_LABELS).map(([v, label]) => h("option", { value: v }, label)));
	side.value = s.abilitySide;
	side.addEventListener("change", () => {
		s.abilitySide = side.value;
		api.apply();
	});
	const toggle = (label, key) => {
		const input = h("input", { type: "checkbox" });
		input.checked = Boolean(s[key]);
		input.addEventListener("change", () => {
			s[key] = input.checked;
			api.apply();
		});
		return h("label", { class: "spt-set-row" }, h("span", null, label), input);
	};
	const vol = h("input", {
		type: "range",
		min: "0",
		max: "1",
		step: "0.05"
	});
	vol.value = String(s.volume);
	vol.addEventListener("input", () => {
		s.volume = Number(vol.value);
		api.apply();
	});
	const m = modal(h("div", { class: "spt-settings" }, h("h2", null, "Settings"), h("label", { class: "spt-set-row" }, h("span", null, "Volume"), vol), toggle("Mute all", "muted"), toggle("Music", "tunes"), toggle("Ambient sound", "music"), toggle("Scientific notation", "scientific"), h("label", { class: "spt-set-row" }, h("span", null, "Graphics quality"), quality), toggle("Shadows", "shadows"), toggle("Screen shake", "shake"), toggle("Floating numbers", "floaters"), matchMedia("(any-pointer: coarse)").matches ? h("label", { class: "spt-set-row" }, h("span", null, "Ability buttons"), side) : null, h("div", { class: "spt-modal-actions spt-wrap" }, h("button", {
		class: "spt-btn spt-danger",
		onclick: () => confirmDialog("Start again from the beginning?", "This wipes ALL your progress, including Stardust, builder medals and skins. It can’t be undone.", "Reset progress", () => {
			m.close();
			api.reset();
		}, true)
	}, "Reset progress")), h("button", {
		class: "spt-btn spt-primary",
		onclick: () => m.close()
	}, "Done")));
}
//#endregion
//#region src/games/spout/town/ui/toast.ts
var host = null;
function container() {
	if (!host) {
		host = h("div", {
			class: "spt-toasts",
			role: "status",
			"aria-live": "polite"
		});
		uiLayer().appendChild(host);
	}
	return host;
}
/** Forgets the toast box (the game is closing, its elements go with the root). */
function resetToasts() {
	host = null;
}
/** Small notification card that slides in and fades out. */
function toast(title, body = "", opts = {}) {
	const c = container();
	const el = h("div", { class: `spt-toast ${opts.kind ?? ""}` }, opts.img ? h("img", {
		class: "spt-toast-img",
		src: opts.img,
		alt: ""
	}) : opts.icon ? h("div", { class: "spt-toast-icon" }, opts.icon) : null, h("div", { class: "spt-toast-text" }, h("div", { class: "spt-toast-title" }, title), body ? h("div", { class: "spt-toast-body" }, body) : null));
	c.appendChild(el);
	while (c.children.length > (rootEl().clientWidth < 760 ? 2 : 4)) c.removeChild(c.firstChild);
	setTimeout(() => el.classList.add("spt-out"), opts.ms ?? 3200);
	setTimeout(() => el.remove(), (opts.ms ?? 3200) + 500);
}
//#endregion
//#region src/games/spout/town/round-fx.ts
/** Seconds of landmark slow-motion. */
var SLOWMO = 1.1;
var EVENT_TEXT = {
	rush: ["🚚 DELIVERY RUSH!", "New plots on the roads"],
	ufo: ["📦 SKY DROP!", "Build the golden crates"],
	stampede: ["🎉 PARADE!", "Build them as they pass"]
};
/**
* Turns the World's events into what the player sees and hears each frame: particles, sounds,
* banners, floaters, toasts, screen shake and landmark slow-motion. Also presents the end of a
* round (map unlocks, fanfare, results screen).
*/
var RoundFeedback = class {
	d;
	floatersThisFrame = 0;
	/** The combo multiplier reached its cap this streak (plays one flourish, then stays quiet). */
	comboMaxed = false;
	/** Landmark celebration: slow-motion seconds left, cooldown, and banner hold. */
	slowmo = 0;
	landmarkCd = 0;
	landmarkBannerUntil = 0;
	/** Prop types first built this round (the save's Town Book only counts them when it ends). */
	roundDiscoveries = /* @__PURE__ */ new Set();
	constructor(d) {
		this.d = d;
	}
	/** A new round starts. */
	newRound() {
		this.roundDiscoveries.clear();
	}
	/** Simulation speed for this frame. Landmark slow-motion drops to 30% speed and eases back over SLOWMO seconds. */
	timeScale(realDt, paused) {
		let timeScale = 1;
		if (this.slowmo > 0 && !paused) {
			this.slowmo = Math.max(0, this.slowmo - realDt);
			const k = 1 - this.slowmo / SLOWMO;
			timeScale = .3 + .7 * k * k;
		}
		if (this.landmarkCd > 0) this.landmarkCd -= realDt;
		return timeScale;
	}
	/** Screen shake, unless the player turned it off or prefers reduced motion. */
	shake(amount) {
		if (this.d.save().settings.shake && !reducedMotion()) this.d.renderer.shake(amount);
	}
	/** Full-screen white flash (Singularity), unless the player prefers reduced motion. */
	flash() {
		if (reducedMotion()) return;
		const el = h("div", { class: "spt-flash" });
		uiLayer().appendChild(el);
		setTimeout(() => el.remove(), 1600);
	}
	/** Toasts for the maps a finished round unlocked. */
	mapsUnlocked(ids) {
		for (const id of ids) {
			const m = mapDef(id);
			toast(`${m.name} unlocked!`, m.sizeOffset ? `A bigger world: you start ${m.sizeOffset} sizes smaller here.` : "Everything is worth more here.", { icon: m.icon });
		}
	}
	/** A Tour round reached its goal and opened the next map. */
	tourOpened(id) {
		const m = mapDef(id);
		this.d.hud.banner("NEXT MAP OPEN!", `${m.icon} ${m.name}`);
		toast(`${m.name} is open!`, "Keep building, or leave from the pause menu and head there.", { icon: m.icon });
	}
	/** The results screen for a settled Tour round. `opened` is the map the round opened, if any. */
	showTourResults(w, r, opened, onTour, onNext) {
		if (!r.cleared) this.d.audio.fanfare();
		const m = mapDef(w.cfg.mapId);
		const next = nextTourMap(m.id);
		const biggest = w.biggest;
		const place = (id) => ({
			name: mapDef(id).name,
			icon: mapDef(id).icon
		});
		showTourResults({
			mapName: m.name,
			cleared: r.cleared,
			time: w.endedAt || w.time,
			percent: w.percentEaten,
			level: w.main.level,
			combo: w.comboBest,
			eaten: w.eaten,
			biggestName: biggest ? OBJECT_TYPES[biggest.t].name : "",
			biggestImg: biggest ? thumbFor(biggest.t, biggest.tint) : "",
			stars: r.stars,
			newStars: r.stars - r.starsBefore,
			goal: m.goal,
			par: TOUR.par[m.id],
			bestLevel: r.bestLevel,
			bestPercent: r.bestPercent,
			bestTime: r.bestTime,
			opened: opened ? place(opened) : null,
			next: next ? place(next.id) : null
		}, onTour, onNext);
	}
	/** The celebration for finishing the Tour (`perfect`: for earning every star). */
	tourComplete(perfect, onClose) {
		const t = this.d.save().tour;
		this.d.audio.fanfare(true);
		this.flash();
		this.shake(1);
		showTourComplete({
			perfect,
			stars: tourStarTotal(this.d.save()),
			maxStars: MAPS$1.length * 3,
			cleared: MAPS$1.filter((m) => t.bestClear[m.id] > 0).length,
			maps: MAPS$1.length
		}, onClose);
	}
	/** The results screen for a settled round, with the end fanfare. */
	showRoundResults(w, r, onContinue, bonus = null) {
		if (!r.cleared) this.d.audio.fanfare();
		const biggest = w.biggest;
		showResults({
			cash: r.total,
			helperCash: w.helperCash,
			timeBonus: w.timeBonus,
			endReason: w.endReason ?? "timeUp",
			eaten: w.eaten + w.helperEaten,
			gold: w.goldEaten,
			biggestName: biggest ? OBJECT_TYPES[biggest.t].name : "",
			biggestImg: biggest ? thumbFor(biggest.t, biggest.tint) : "",
			percent: w.percentEaten,
			bestPercent: r.bestPercent,
			completed: r.completed,
			combo: w.comboBest,
			bestCombo: r.bestCombo,
			level: w.main.level,
			bestRound: r.bestRound,
			discoveries: r.discovered.map((t) => ({
				name: OBJECT_TYPES[t].name,
				img: thumbFor(t)
			})),
			mapName: mapDef(w.cfg.mapId).name,
			bonus
		}, onContinue);
	}
	handleEvents(w) {
		const { renderer, audio, hud } = this.d;
		const state = this.d.state();
		const inRound = state === "round" || state === "results";
		this.floatersThisFrame = 0;
		for (const e of w.events) switch (e.k) {
			case "build": {
				const big = e.o.f >= 3;
				renderer.particles.buildPuff(e.o.x, e.o.z, e.o.f, e.hole === 0 ? renderer.skinColor : "#a8f0ff", Math.round(3 + e.o.f * 3), big);
				if (!inRound) break;
				audio.gulp(e.o.f);
				if (e.hole === 0) {
					this.onMainBuild(w, e.o, e.cash);
					this.comboSound(w, e.combo);
				} else if (this.d.save().settings.floaters && this.floatersThisFrame < 2 && hud.floaterCount < 30) {
					const p = renderer.project(e.o.x, e.o.h, e.o.z);
					if (p) hud.floater(p.x, p.y, `+${formatCash(e.cash)}`, "spt-helper", .75);
				}
				if (big) this.shake(Math.min(1, e.o.f / (w.main.r * 3)));
				break;
			}
			case "level": {
				if (!inRound) break;
				const hole = w.main;
				renderer.particles.ringBurst(hole.x, hole.z, hole.baseR, renderer.skinColor);
				renderer.pulseHole(1);
				audio.levelUp();
				const unlocked = this.newlyEdible(w, e.level);
				const max = e.level >= w.cfg.maxLevel;
				if (performance.now() < this.landmarkBannerUntil) {
					const p = renderer.project(hole.x, 0, hole.z);
					if (p) hud.floater(p.x, p.y - 90, max ? "MAX SIZE!" : `SIZE ${e.level + 1}!`, "spt-combo", 1.2);
				} else if (max) hud.banner("MAX SIZE", `Size ${e.level + 1}: the biggest you get on this map`, "spt-small");
				else hud.banner(`SIZE ${e.level + 1}`, unlocked ? `Now you can build: ${unlocked}` : "", "spt-small");
				break;
			}
			case "comboEnd":
				this.comboMaxed = false;
				if (inRound && e.n >= 15 && this.d.save().settings.floaters) {
					const p = renderer.project(w.main.x, 0, w.main.z);
					if (p) hud.floater(p.x, p.y - 60, `COMBO ×${e.n}!`, "spt-combo", 1.3);
				}
				break;
			case "ability":
				audio.ability(e.id);
				this.d.save().stats.abilitiesUsed++;
				if (e.id === "mega") renderer.pulseHole(1.5);
				if (e.id === "dash") {
					renderer.dashBurst(w);
					this.shake(.35);
				}
				break;
			case "event":
				if (inRound && e.on) {
					audio.eventStinger(e.id);
					const [title, sub] = EVENT_TEXT[e.id];
					hud.banner(title, sub);
				}
				break;
			case "tick":
				audio.tick(e.s);
				break;
			case "timeUp":
				hud.hideHint();
				if (w.cfg.casual) break;
				audio.whistle();
				hud.banner("TIME'S UP!", "", "spt-big");
				break;
			case "cleared":
				hud.hideHint();
				audio.fanfare(true);
				this.shake(1);
				hud.banner("MAP BUILT!", "You built the whole town", "spt-big");
				break;
			case "snackedOut":
				hud.hideHint();
				audio.whistle();
				hud.banner("TOWN BUILT!", `Nothing left your size${e.bonusFrac > 0 ? ` · Time bonus +${Math.round(e.bonusFrac * 100)}%` : ""}`, "spt-big");
				break;
			case "end": this.d.onEnd();
		}
	}
	/**
	* Combo chimes climb every 5 builds; past the top of the scale only every 25th rings, and
	* once the multiplier is capped one flourish plays and the streak goes quiet.
	*/
	comboSound(w, combo) {
		if (combo <= 1) this.comboMaxed = false;
		if (this.comboMaxed) return;
		if (combo > 1 && w.comboMultiplier >= w.cfg.comboCap - 1e-9) {
			this.comboMaxed = true;
			this.d.audio.comboMax();
			if (this.d.save().settings.floaters) {
				const p = this.d.renderer.project(w.main.x, 0, w.main.z);
				if (p) this.d.hud.floater(p.x, p.y - 70, "MAX COMBO!", "spt-combo", 1.2);
			}
			return;
		}
		if (combo < 5 || combo % 5 !== 0) return;
		const step = combo / 5;
		if (step <= 10 || combo % 25 === 0) this.d.audio.combo(Math.min(step, 10));
	}
	onMainBuild(w, o, cash) {
		const { renderer, audio, hud } = this.d;
		const s = this.d.save();
		const t = o.t;
		const f = o.f;
		const casual = w.cfg.casual;
		if (o.gold) {
			audio.goldDing();
			renderer.particles.buildPuff(o.x, o.z, o.f, "#ffd23d", 16, true);
		}
		if (!casual && s.settings.floaters && (o.gold || this.floatersThisFrame < 4 && hud.floaterCount < 40)) {
			this.floatersThisFrame++;
			const p = renderer.project(o.x, Math.min(o.h, 4), o.z);
			if (p) {
				const scale = Math.min(2.2, .85 + Math.log10(1 + f) * .9) * (o.gold ? 1.25 : 1);
				hud.floater(p.x, p.y, `${o.gold ? "✨ " : ""}+${formatCash(cash)}`, o.gold ? "spt-gold" : w.combo >= 25 ? "spt-hot" : "", scale);
			}
		}
		this.maybeLandmark(w, o, cash);
		if (!casual) hud.bumpCash();
		renderer.pulseHole(Math.min(1, .25 + f / w.main.r));
		const id = OBJECT_TYPES[t].id;
		if (casual) this.roundDiscoveries.add(t);
		else if (!s.gulpedia[id] && !this.roundDiscoveries.has(t)) {
			this.roundDiscoveries.add(t);
			toast(`New: ${OBJECT_TYPES[t].name}`, "Added to the Town Book", {
				img: cachedThumb(t) || void 0,
				icon: "✨",
				kind: "spt-gulp",
				ms: 2200
			});
		}
	}
	/**
	* Landmarks get two tiers. The first one of a kind ever (new to the Town Book) gets the full
	* moment: slow-motion, camera pull-back, dust, rumble and a banner. Later ones near your size
	* limit get a light version (dust, rumble, shake) that does not interrupt play. Casual rounds
	* book nothing into the Town Book, so there the first of a kind in the round gets the full moment.
	*/
	maybeLandmark(w, o, cash) {
		const { renderer, audio } = this.d;
		const def = OBJECT_TYPES[o.t];
		if (!def.landmark || this.d.state() !== "round") return;
		if ((w.cfg.casual || !this.d.save().gulpedia[def.id]) && !this.roundDiscoveries.has(o.t)) {
			this.landmarkCd = 2.5;
			this.slowmo = SLOWMO;
			this.landmarkBannerUntil = performance.now() + 1500;
			renderer.landmarkBurst(w, o.f, true);
			this.shake(.9);
			audio.landmark(o.f, true);
			this.d.hud.banner("NEW LANDMARK!", w.cfg.casual ? def.name : `${o.gold ? "✨ Golden " : ""}${def.name} · +${formatCash(cash)}`);
			return;
		}
		if (this.landmarkCd > 0 || o.f < .55 * SIZE$1.fit * w.main.r) return;
		this.landmarkCd = 2.5;
		renderer.landmarkBurst(w, o.f, false);
		this.shake(.5);
		audio.landmark(o.f, false);
	}
	/** Names of prop types that just became buildable at this level (for the level-up banner). */
	newlyEdible(w, level) {
		const fitNow = SIZE$1.fit * radiusForLevel(level);
		const fitBefore = SIZE$1.fit * radiusForLevel(level - 1);
		const names = /* @__PURE__ */ new Set();
		for (const o of w.objects) {
			if (o.event) continue;
			if (o.f <= fitNow && o.f > fitBefore) names.add(OBJECT_TYPES[o.t].name);
		}
		return [...names].slice(0, 3).join(", ");
	}
};
//#endregion
//#region src/games/spout/town/settings-flow.ts
/** Pushes the player's settings to number formatting, audio, graphics and the HUD layout. */
function applySettings(st, audio, renderer) {
	setScientific(st.scientific);
	audio.setVolume(st.volume, st.muted, st.music, st.tunes);
	renderer.setShadows(st.shadows);
	renderer.setQuality(st.quality);
	rootEl().classList.toggle("spt-abilities-left", st.abilitySide === "left");
}
/** Opens the Settings dialog: options, and a confirmed reset of the progress. */
function openSettingsDialog(f) {
	showSettings({
		settings: f.save().settings,
		apply: f.onChange,
		reset: () => f.replaceSave(defaultSave())
	});
}
//#endregion
//#region src/games/spout/town/ui/fatal.ts
/**
* Full-screen message (inside the game's own box) for problems the game cannot recover from: no WebGL, a failed
* start, or a frame that keeps throwing. Plain DOM, so it works even when the renderer never came up.
*/
function showFatal(title, body, actions = []) {
	rootEl().querySelector(".spt-fatal")?.remove();
	const el = h("div", {
		class: "spt-fatal",
		role: "alertdialog",
		"aria-modal": "true",
		"aria-labelledby": "spt-fatal-title",
		"aria-describedby": "spt-fatal-body"
	}, h("div", { class: "spt-fatal-box" }, h("div", { class: "spt-brand-hole spt-fatal-hole" }), h("h1", { id: "spt-fatal-title" }, title), h("p", { id: "spt-fatal-body" }, body), actions.length ? h("div", { class: "spt-modal-actions" }, ...actions.map((a, i) => h("button", {
		class: `spt-btn ${i === 0 ? "spt-primary" : "spt-ghost"}`,
		onclick: a.onClick
	}, a.label))) : null));
	uiLayer().appendChild(el);
	el.querySelector("button")?.focus();
}
//#endregion
//#region src/games/spout/art/icons/denseCore.webp?url
var denseCore_default = new URL("denseCore-Cxm9w-uB.webp", import.meta.url).href;
//#endregion
//#region src/games/spout/art/icons/eventHorizon.webp?url
var eventHorizon_default = new URL("eventHorizon-CIdfsMwX.webp", import.meta.url).href;
//#endregion
//#region src/games/spout/art/icons/gravityWell.webp?url
var gravityWell_default = new URL("gravityWell-C0Boz2RR.webp", import.meta.url).href;
//#endregion
//#region src/games/spout/art/icons/magnet.webp?url
var magnet_default = new URL("magnet-BTjdV0j3.webp", import.meta.url).href;
//#endregion
//#region src/games/spout/art/icons/mega.webp?url
var mega_default = new URL("mega-Be7ZNfJ3.webp", import.meta.url).href;
//#endregion
//#region src/games/spout/art/icons/quantumHelpers.webp?url
var quantumHelpers_default = new URL("quantumHelpers-4v72FZsA.webp", import.meta.url).href;
//#endregion
//#region src/games/spout/art/icons/speed.webp?url
var speed_default = new URL("speed-CrKkwuZX.webp", import.meta.url).href;
//#endregion
//#region src/games/spout/art/icons/startSize.webp?url
var startSize_default = new URL("startSize-CxfsbMNv.webp", import.meta.url).href;
//#endregion
//#region src/games/spout/art/icons/vortex.webp?url
var vortex_default = new URL("vortex-BXWp-sMU.webp", import.meta.url).href;
//#endregion
//#region src/games/spout/art/icons/wormhole.webp?url
var wormhole_default = new URL("wormhole-SdC8knn4.webp", import.meta.url).href;
//#endregion
//#region src/games/spout/town/art.ts
var ICONS = /* #__PURE__ */ Object.assign({
	"../art/icons/denseCore.webp": denseCore_default,
	"../art/icons/eventHorizon.webp": eventHorizon_default,
	"../art/icons/gravityWell.webp": gravityWell_default,
	"../art/icons/magnet.webp": magnet_default,
	"../art/icons/mega.webp": mega_default,
	"../art/icons/quantumHelpers.webp": quantumHelpers_default,
	"../art/icons/speed.webp": speed_default,
	"../art/icons/startSize.webp": startSize_default,
	"../art/icons/vortex.webp": vortex_default,
	"../art/icons/wormhole.webp": wormhole_default
});
var SNACK = /* #__PURE__ */ Object.assign({
	"../../snack/art/icons/cashValue.webp": cashValue_default,
	"../../snack/art/icons/combo.webp": combo_default,
	"../../snack/art/icons/dash.webp": dash_default,
	"../../snack/art/icons/denseCore.webp": denseCore_default$1,
	"../../snack/art/icons/eventHorizon.webp": eventHorizon_default$1,
	"../../snack/art/icons/golden.webp": golden_default,
	"../../snack/art/icons/gravityWell.webp": gravityWell_default$1,
	"../../snack/art/icons/growth.webp": growth_default,
	"../../snack/art/icons/hawking.webp": hawking_default,
	"../../snack/art/icons/headStart.webp": headStart_default,
	"../../snack/art/icons/magnet.webp": magnet_default$1,
	"../../snack/art/icons/mega.webp": mega_default$1,
	"../../snack/art/icons/offline.webp": offline_default,
	"../../snack/art/icons/quantumHelpers.webp": quantumHelpers_default$1,
	"../../snack/art/icons/roundTime.webp": roundTime_default,
	"../../snack/art/icons/speed.webp": speed_default$1,
	"../../snack/art/icons/startSize.webp": startSize_default$1,
	"../../snack/art/icons/vortex.webp": vortex_default$1,
	"../../snack/art/icons/wormhole.webp": wormhole_default$1
});
var MAPS = /* #__PURE__ */ Object.assign({
	"../../snack/art/maps/airport-800.webp": airport_800_default,
	"../../snack/art/maps/downtown-800.webp": downtown_800_default,
	"../../snack/art/maps/farm-800.webp": farm_800_default,
	"../../snack/art/maps/harbor-800.webp": harbor_800_default,
	"../../snack/art/maps/moon-800.webp": moon_800_default,
	"../../snack/art/maps/spaceport-800.webp": spaceport_800_default,
	"../../snack/art/maps/suburb-800.webp": suburb_800_default
});
/** Snack Hole icons that fit Spout Town as they are (coins, clock, chart, flame, golden cone, moon vault, bolt, gift, star burst). */
var SNACK_ICONS = /* @__PURE__ */ new Set([
	"cashValue",
	"roundTime",
	"growth",
	"combo",
	"golden",
	"offline",
	"dash",
	"headStart",
	"hawking"
]);
var find = (all, file) => Object.entries(all).find(([path]) => path.endsWith(`/${file}.webp`))?.[1] ?? null;
/** The painted shop icon for an upgrade, ability or Stardust id, or the emoji when it isn't painted. */
function shopIcon(id, emoji) {
	const url = find(ICONS, id) ?? (SNACK_ICONS.has(id) ? find(SNACK, id) : null);
	return url ? h("img", {
		class: "spt-card-img",
		src: url,
		alt: "",
		draggable: "false"
	}) : emoji;
}
/** The painted postcard for a map (Snack Hole's: they show the places, not the hole), or the emoji. */
function mapIcon(id, emoji) {
	const url = find(MAPS, `${id}-800`);
	return url ? h("img", {
		class: "spt-card-img spt-card-img--map",
		src: url,
		alt: "",
		draggable: "false"
	}) : emoji;
}
//#endregion
//#region src/games/spout/town/ui/cards.ts
/** Shop card with live-updating level, effect line and buy button. */
function card(spec) {
	const lvl = h("span", { class: "spt-card-lvl" });
	const effect = h("div", { class: "spt-card-effect" });
	const btnLabel = h("div", { class: "spt-buy-label" });
	const btnCost = h("div", { class: "spt-buy-cost" });
	const done = h("div", { class: "spt-card-done" });
	const btn = spec.button ? h("button", {
		class: "spt-buy",
		onclick: (e) => {
			e.stopPropagation();
			spec.button.onClick();
		}
	}, btnLabel, btnCost) : null;
	const el = h("div", { class: `spt-card ${spec.cls ?? ""}` }, h("div", { class: "spt-card-icon" }, spec.icon), h("div", { class: "spt-card-body" }, h("div", { class: "spt-card-title" }, spec.title, " ", lvl), h("div", { class: "spt-card-desc" }, spec.desc), effect), btn, done);
	const update = () => {
		setText(lvl, spec.level?.() ?? "");
		if (spec.effect) setText(effect, spec.effect());
		if (spec.button && btn) {
			const d = spec.button.doneText?.() ?? null;
			btn.style.display = d ? "none" : "";
			done.style.display = d ? "" : "none";
			if (d) setText(done, d);
			else {
				const label = spec.button.label();
				const cost = spec.button.cost();
				setText(btnLabel, label);
				setText(btnCost, cost);
				const can = spec.button.can();
				toggleClass(btn, "spt-can", can);
				toggleClass(el, "spt-affordable", can);
				const name = `${spec.title}: ${label} for ${cost}${can ? "" : " (not enough yet)"}`;
				if (btn.getAttribute("aria-label") !== name) btn.setAttribute("aria-label", name);
			}
		} else done.style.display = "none";
	};
	update();
	return {
		el,
		update
	};
}
function lockedCard(icon, title, hint) {
	return h("div", { class: "spt-card spt-locked" }, h("div", { class: "spt-card-icon" }, "🔒"), h("div", { class: "spt-card-body" }, h("div", { class: "spt-card-title" }, `${icon} ${title}`), h("div", { class: "spt-card-desc" }, hint)));
}
function section(title, sub) {
	return h("div", { class: "spt-section" }, h("div", { class: "spt-section-title" }, title), sub ? h("div", { class: "spt-section-sub" }, sub) : null);
}
//#endregion
//#region src/games/spout/town/ui/tabs.ts
var TABS = [
	{
		id: "upgrades",
		icon: "⭕",
		name: "Upgrades",
		visible: () => true
	},
	{
		id: "helpers",
		icon: "👯",
		name: "Little spouts",
		visible: (s) => s.runCash >= HELPERS.unlockAt * .6 || s.helpers > 0 || s.stats.prestiges > 0
	},
	{
		id: "abilities",
		icon: "⚡",
		name: "Abilities",
		visible: (s) => s.runCash >= ABILITIES[0].unlockAt * .6 || s.stats.prestiges > 0
	},
	{
		id: "maps",
		icon: "🗺️",
		name: "Maps",
		visible: (s) => s.stats.rounds >= 2 || s.stats.prestiges > 0
	},
	{
		id: "singularity",
		icon: "💥",
		name: "Big Bang",
		visible: (s) => s.maps.farm || s.stats.prestiges > 0
	},
	{
		id: "gulpedia",
		icon: "📖",
		name: "Town Book",
		visible: (s) => s.stats.rounds >= 1
	},
	{
		id: "trophies",
		icon: "🏅",
		name: "Builder medals",
		visible: (s) => s.achievements.length > 0
	},
	{
		id: "skins",
		icon: "🎨",
		name: "Skins",
		visible: (s) => s.skins.length > 1 || s.stats.prestiges > 0
	}
];
var cost = (n) => formatCash(n);
/** Hub addition (Buy max): the remembered Buy ×1 / Buy max choice, shared by every shop tab. */
var isMax = (s) => s.flags.buyMax === true;
/** Hub addition (Buy max): how many one tap buys in the current mode (at least 1). */
var tapCount = (s, m) => isMax(s) ? Math.max(1, m.count) : 1;
/**
* Hub addition: the Buy ×1 / Buy max switch. Max buys every level the cash covers, for one maths question.
* Cards pushed after it is made are refreshed when it flips.
*/
function buyModeSwitch(s, cards) {
	const one = h("button", {
		class: "spt-mode-btn",
		"aria-pressed": "false"
	}, "Buy ×1");
	const max = h("button", {
		class: "spt-mode-btn",
		"aria-pressed": "false"
	}, "Buy max");
	const first = cards.length;
	const showMode = () => {
		for (const [b, on] of [[one, !isMax(s)], [max, isMax(s)]]) {
			b.classList.toggle("spt-on", on);
			b.setAttribute("aria-pressed", String(on));
		}
		for (const c of cards.slice(first)) c.update();
	};
	const setMax = (on) => {
		if (on) s.flags.buyMax = true;
		else delete s.flags.buyMax;
		showMode();
	};
	one.onclick = () => setMax(false);
	max.onclick = () => setMax(true);
	showMode();
	return h("div", {
		class: "spt-mode-switch spt-buy-mode",
		role: "group",
		"aria-label": "How many to buy"
	}, one, max);
}
/** Hub addition (Buy max): the button label, "+N" when max covers more than one. */
var plusLabel = (s, m, single = "+1") => {
	const n = isMax(s) ? m().count : 0;
	return n > 1 ? `+${n}` : single;
};
function upgradesTab(api, cards) {
	const s = api.save;
	const root = h("div", { class: "spt-tab-body" });
	if (s.stats.rounds >= 1 && s.stats.prestiges === 0 && Object.values(s.upgrades).every((v) => v === 0)) root.appendChild(h("div", { class: "spt-tip" }, "💡 Upgrades carry over to every round. Buy one, then hit PLAY to go again!"));
	root.appendChild(buyModeSwitch(s, cards));
	let teaser = false;
	for (const d of UPGRADES) {
		if (!isUpgradeVisible(s, d)) {
			if (!teaser) {
				teaser = true;
				root.appendChild(lockedCard(d.icon, d.name, `Earn ${cost(d.unlockAt)} total to unlock.`));
			}
			continue;
		}
		const c = card({
			icon: shopIcon(d.id, d.icon),
			title: d.name,
			desc: d.desc,
			level: () => `Lv ${s.upgrades[d.id]}/${d.max}`,
			effect: () => {
				const lvl = s.upgrades[d.id];
				if (lvl >= d.max) return `${upgradeEffectText(d.id, lvl)} (max)`;
				const n = tapCount(s, maxAffordable(s, d.id));
				return `${upgradeEffectText(d.id, lvl)} → ${upgradeEffectText(d.id, lvl + n)}`;
			},
			button: {
				label: () => plusLabel(s, () => maxAffordable(s, d.id)),
				cost: () => {
					const m = isMax(s) ? maxAffordable(s, d.id) : null;
					return cost(m && m.count > 1 ? m.cost : upgradeCost(d.id, s.upgrades[d.id], priceScale(s)));
				},
				can: () => s.upgrades[d.id] < d.max && s.cash >= upgradeCost(d.id, s.upgrades[d.id], priceScale(s)),
				onClick: () => api.buyUpgrade(d.id, isMax(s)),
				doneText: () => s.upgrades[d.id] >= d.max ? "MAXED" : null
			}
		});
		cards.push(c);
		root.appendChild(c.el);
	}
	return root;
}
function helpersTab(api, cards) {
	const s = api.save;
	const root = h("div", { class: "spt-tab-body" });
	root.appendChild(section("Little Spouts", "Mini spouts that roam during rounds and build small plots for you."));
	if (s.runCash < HELPERS.unlockAt && s.helpers === 0) {
		root.appendChild(lockedCard("👯", "Little Spouts", `Earn ${cost(HELPERS.unlockAt)} total to unlock.`));
		return root;
	}
	root.appendChild(buyModeSwitch(s, cards));
	const count = card({
		icon: "⛲",
		title: "Little Spouts",
		desc: `Each one roams during rounds and builds small plots for ${Math.round(HELPERS.roundCashShare * 100)}% of their value.`,
		level: () => `${s.helpers}/${HELPERS.countCosts.length}`,
		effect: () => `${s.helpers} → ${Math.min(HELPERS.countCosts.length, s.helpers + tapCount(s, maxHelpers(s)))} little spouts`,
		button: {
			label: () => plusLabel(s, () => maxHelpers(s)),
			cost: () => {
				const m = isMax(s) ? maxHelpers(s) : null;
				return cost(m && m.count > 1 ? m.cost : helperCountCost(s.helpers, fixedPriceScale(s)));
			},
			can: () => s.cash >= helperCountCost(s.helpers, fixedPriceScale(s)),
			onClick: () => api.buyHelper(isMax(s)),
			doneText: () => s.helpers >= HELPERS.countCosts.length ? "MAXED" : null
		}
	});
	cards.push(count);
	root.appendChild(count.el);
	if (s.helpers > 0) {
		const lvl = card({
			icon: "📶",
			title: "Spout Training",
			desc: "Bigger little spouts build bigger plots.",
			level: () => `Lv ${s.helperLevel}/${HELPERS.levelMax}`,
			effect: () => {
				const q = dmLevel(s, "quantumHelpers");
				return `radius ${helperRadius(s.helperLevel, q).toFixed(2)}m → ${helperRadius(Math.min(HELPERS.levelMax, s.helperLevel + tapCount(s, maxHelperLevels(s))), q).toFixed(2)}m`;
			},
			button: {
				label: () => plusLabel(s, () => maxHelperLevels(s)),
				cost: () => {
					const m = isMax(s) ? maxHelperLevels(s) : null;
					return cost(m && m.count > 1 ? m.cost : helperLevelCost(s.helperLevel, fixedPriceScale(s)));
				},
				can: () => s.cash >= helperLevelCost(s.helperLevel, fixedPriceScale(s)),
				onClick: () => api.buyHelperLevel(isMax(s)),
				doneText: () => s.helperLevel >= HELPERS.levelMax ? "MAXED" : null
			}
		});
		cards.push(lvl);
		root.appendChild(lvl.el);
	}
	return root;
}
function abilitiesTab(api, cards) {
	const s = api.save;
	const root = h("div", { class: "spt-tab-body" });
	root.appendChild(section("Abilities", "Use during rounds with the keys shown or the on-screen buttons."));
	root.appendChild(buyModeSwitch(s, cards));
	let teaser = false;
	for (const a of ABILITIES) {
		if (!isAbilityVisible(s, a)) {
			if (!teaser) {
				teaser = true;
				root.appendChild(lockedCard(a.icon, a.name, `Earn ${cost(a.unlockAt)} total to reveal.`));
			}
			continue;
		}
		const c = card({
			icon: shopIcon(a.id, a.icon),
			title: a.name,
			desc: `${a.desc} Key: ${a.key}.`,
			level: () => s.abilities[a.id] > 0 ? `Lv ${s.abilities[a.id]}/${a.maxLevel}` : "Locked",
			effect: () => {
				const l = s.abilities[a.id];
				const size = (lv) => a.id === "mega" ? `+${Math.round((megaScale(lv) - 1) * 100)}%, ` : "";
				if (l === 0) return `${size(1)}${abilityDuration(a.id, 1).toFixed(1)}s, every ${abilityCooldown(a.id, 1).toFixed(0)}s`;
				const now = `${size(l)}${abilityDuration(a.id, l).toFixed(1)}s / ${abilityCooldown(a.id, l).toFixed(1)}s cd`;
				if (l >= a.maxLevel) return now;
				const to = Math.min(a.maxLevel, l + tapCount(s, maxAbility(s, a.id)));
				return `${now} → ${size(to)}${abilityDuration(a.id, to).toFixed(1)}s / ${abilityCooldown(a.id, to).toFixed(1)}s`;
			},
			button: {
				label: () => {
					const n = isMax(s) ? maxAbility(s, a.id).count : 0;
					if (s.abilities[a.id] === 0) return n > 1 ? `Unlock +${n - 1}` : "Unlock";
					return n > 1 ? `+${n}` : "+1";
				},
				cost: () => {
					const m = isMax(s) ? maxAbility(s, a.id) : null;
					return cost(m && m.count > 1 ? m.cost : abilityCost(a.id, s.abilities[a.id], fixedPriceScale(s)));
				},
				can: () => s.cash >= abilityCost(a.id, s.abilities[a.id], fixedPriceScale(s)),
				onClick: () => api.buyAbility(a.id, isMax(s)),
				doneText: () => s.abilities[a.id] >= a.maxLevel ? "MAXED" : null
			}
		});
		if (AUTO_ABILITIES.includes(a.id) && s.abilities[a.id] > 0) {
			const flag = `auto_${a.id}`;
			const btn = h("button", {
				class: "spt-auto-toggle",
				"aria-pressed": "false"
			});
			const show = () => {
				const on = s.flags[flag] === true;
				btn.textContent = on ? "🔁 Auto: on" : "🔁 Auto: off";
				btn.classList.toggle("spt-on", on);
				btn.setAttribute("aria-pressed", String(on));
			};
			btn.onclick = (e) => {
				e.stopPropagation();
				if (s.flags[flag]) delete s.flags[flag];
				else s.flags[flag] = true;
				show();
			};
			show();
			c.el.querySelector(".spt-card-body")?.appendChild(btn);
		}
		cards.push(c);
		root.appendChild(c.el);
	}
	return root;
}
/** Abilities that can be set to fire on their own as soon as they are ready (save.flags.auto_<id>). */
var AUTO_ABILITIES = [
	"dash",
	"vortex",
	"mega"
];
function mapsTab(api, cards) {
	const s = api.save;
	const root = h("div", { class: "spt-tab-body" });
	root.appendChild(section("Maps", `Reach the size goal on a map to unlock the next one. Build 100% of a map for a permanent +${MAP_COMPLETE_BONUS * 100}% cash bonus.`));
	MAPS$1.forEach((m, i) => {
		if (!s.maps[m.id]) {
			root.appendChild(lockedCard(m.icon, m.name, `${mapLockReason(s, m.id) ?? "Play a round to unlock"}.`));
			return;
		}
		const next = MAPS$1[i + 1];
		const max = mapMaxLevel(m.id);
		const c = card({
			icon: mapIcon(m.id, m.icon),
			title: m.name,
			cls: s.selectedMap === m.id ? "spt-selected" : "",
			desc: `${m.blurb}${m.sizeOffset ? ` A bigger world: you start ${m.sizeOffset} sizes smaller here.` : ""}`,
			level: () => s.map100[m.id] ? "✅ 100%" : `best ${formatPercent(s.mapBest[m.id])}`,
			effect: () => next && !s.maps[next.id] ? `Goal: size ${m.goal + 1} (best ${s.mapLevel[m.id] + 1}) → ${next.name}` : `Best size ${Math.min(s.mapLevel[m.id], max) + 1} · max ${max + 1}`,
			button: {
				label: () => "Select",
				cost: () => "",
				can: () => true,
				onClick: () => api.selectMap(m.id),
				doneText: () => s.selectedMap === m.id ? "PLAYING" : null
			}
		});
		cards.push(c);
		root.appendChild(c.el);
	});
	return root;
}
/** Filled and empty stars, out of 3. */
function starText(n) {
	return "★".repeat(n) + "☆".repeat(3 - n);
}
/** The hub panel in Tour mode: every Tour map with its stars and records, in place of the shop tabs. */
function tourPanel(api, cards) {
	const s = api.save;
	const t = s.tour;
	const root = h("div", { class: "spt-tab-body" });
	root.appendChild(section(tourComplete(s) ? "Casual Tour 🏆" : "Casual Tour", "No timer, no shop, no cash: start small and grow on each map at your own pace. Reach the size goal to open the next map. Stars: reach the goal, clear the map, clear it within par."));
	for (const m of MAPS$1) {
		if (!t.maps[m.id]) {
			root.appendChild(lockedCard(m.icon, m.name, `${tourLockReason(s, m.id)}.`));
			continue;
		}
		const c = card({
			icon: mapIcon(m.id, m.icon),
			title: m.name,
			cls: t.selectedMap === m.id ? "spt-selected" : "",
			desc: `${m.blurb} You start at size ${tourStartLevel(m.id) + 1}.`,
			level: () => starText(tourStars(s, m.id)),
			effect: () => {
				const goal = `Goal size ${m.goal + 1} · par ${formatDuration(TOUR.par[m.id])}`;
				if (t.bestPct[m.id] <= 0) return goal;
				const clear = t.bestClear[m.id] > 0 ? `, cleared in ${formatDuration(t.bestClear[m.id])}` : "";
				return `${goal} · best size ${t.bestLevel[m.id] + 1}, ${formatPercent(t.bestPct[m.id])}${clear}`;
			},
			button: {
				label: () => "Select",
				cost: () => "",
				can: () => true,
				onClick: () => api.selectTourMap(m.id),
				doneText: () => t.selectedMap === m.id ? "SELECTED" : null
			}
		});
		cards.push(c);
		root.appendChild(c.el);
	}
	return root;
}
/** The Singularity panel's "Resets" and "You keep" lists, with this run's numbers. */
function singularityLedger(s, p) {
	const list = (names) => names.length ? names.join(", ") : "none";
	const keepMaps = dmLevel(s, "wormhole") > 0;
	const resets = [
		["Cash", formatCash(s.cash)],
		["Upgrades", p.upgradeLevels ? `${p.upgradeLevels} levels` : "none"],
		["Little spouts", s.helpers ? `${s.helpers}${s.helperLevel ? ` (Lv ${s.helperLevel})` : ""}` : "none"],
		["Abilities", list(p.abilities.map((id) => ABILITIES.find((a) => a.id === id).name))]
	];
	if (!keepMaps) resets.push(["Unlocked maps", list(p.lostMaps.map((id) => MAPS$1.find((m) => m.id === id).name))]);
	return {
		resets,
		keeps: [
			["Permanent cash bonus", `x${formatRate(p.keptMult)} → x${formatRate(p.keptMultAfter)}`],
			["Stardust", `${formatNumber(s.dm)} → ${formatNumber(p.after.dm)}`],
			...keepMaps ? [["Unlocked maps", "Keep the Map"]] : [],
			["Builder medals", `${s.achievements.length}/${ACHIEVEMENTS.length}`],
			["Town Book", `${Object.keys(s.gulpedia).length}/${OBJECT_TYPES.length}`],
			["Stardust tree, skins, 100% maps, records", ""]
		]
	};
}
function ledgerRows(title, rows) {
	return [h("div", { class: "spt-ledger-title" }, title), ...rows.map(([k, v]) => h("div", { class: "spt-ledger-row" }, h("span", null, k), v ? h("b", null, v) : null))];
}
function singularityTab(api, cards) {
	const s = api.save;
	const root = h("div", { class: "spt-tab-body" });
	const gain = h("div", { class: "spt-sing-gain" });
	const sub = h("div", { class: "spt-sing-sub" });
	const bar = h("div", { class: "spt-progress-fill" });
	const barText = h("div", { class: "spt-progress-text" });
	const resets = h("div", { class: "spt-ledger spt-lose" });
	const keeps = h("div", { class: "spt-ledger spt-keep" });
	const btn = h("button", {
		class: "spt-sing-btn",
		onclick: () => api.prestige()
	}, "Big Bang for Stardust");
	const info = h("div", { class: "spt-sing-info" });
	root.append(h("div", { class: "spt-sing-hero" }, h("div", { class: "spt-sing-orb" }), gain, sub, h("div", { class: "spt-progress" }, bar, barText), resets, keeps, btn, info));
	let ledgerKey = "";
	cards.push({
		el: gain,
		update: () => {
			const p = singularityPreview(s);
			const dm = p.dm;
			if (!prestigeUnlocked(s)) gain.textContent = `Unlock ${MAPS$1.find((m) => m.id === PRESTIGE.unlockMap).name} to make a Big Bang`;
			else if (dm > 0) {
				const pct = s.dmTotal > 0 ? ` (+${Math.round(dm / s.dmTotal * 100)}%)` : "";
				gain.textContent = `+${formatNumber(dm)} Stardust${pct}`;
			} else gain.textContent = "Not enough built yet";
			const keepMaps = dmLevel(s, "wormhole") > 0;
			setText(sub, dm > 0 ? `Restart ${keepMaps ? "this run" : `from ${MAPS$1.find((m) => m.id === p.after.selectedMap).name}`} with a bigger permanent cash bonus.` : "A Big Bang restarts your run for Stardust, a cash bonus that lasts forever.");
			const ledger = singularityLedger(s, p);
			const key = JSON.stringify(ledger);
			if (key !== ledgerKey) {
				ledgerKey = key;
				resets.replaceChildren(...ledgerRows("Resets this run", ledger.resets));
				keeps.replaceChildren(...ledgerRows("You keep", ledger.keeps));
			}
			setText(btn, dm > 0 ? `Big Bang for +${formatNumber(dm)} Stardust` : "Big Bang for Stardust");
			const have = dmForLifetime(s.lifetimeCash);
			const next = lifetimeForDm(have + 1);
			const prev = lifetimeForDm(have);
			const frac = Math.min(1, Math.max(0, (s.lifetimeCash - prev) / (next - prev)));
			bar.style.width = `${(frac * 100).toFixed(1)}%`;
			const step = dmGainAt(s, have + 1) - dmGainAt(s, have);
			barText.textContent = `${formatCash(s.lifetimeCash)} / ${formatCash(next)} lifetime for ${step > 1 ? `+${formatNumber(step)} Stardust` : "the next Stardust"}`;
			btn.disabled = dm <= 0;
			const worth = dm > 0 && s.dmClaimed > 0 && dmGrowth(s) >= PRESTIGE.goodGain ? " Good time for a Big Bang." : "";
			const tier = s.tier > 0 || tierUpReady(s) ? ` Tier ${s.tier}${tierUpReady(s) ? ` → ${s.tier + 1} on Big Bang (${s.tier < PRESTIGE.tierSizeCap ? "bigger world, " : ""}x${PRESTIGE.tierScale} payouts and prices, Stardust x${tierDmMult(s.tier + 1).toFixed(1)})` : ""}.` : "";
			const gate = MAPS$1.find((m) => m.needsSingularities > s.stats.prestiges);
			const gateText = gate ? ` ${gate.name} needs ${gate.needsSingularities} Big Bang${gate.needsSingularities === 1 ? "" : "s"}${s.stats.prestiges > 0 ? ` (you have ${s.stats.prestiges})` : ""}.` : "";
			const sMult = singularityDmMult(s.stats.prestiges);
			const growth = sMult > 1 ? ` Your Big Bangs raise Stardust gains x${formatRate(sMult)}.` : "";
			info.textContent = `Each Stardust ever earned gives +${PRESTIGE.bonusPerDm * 100}% cash forever (you have ${formatNumber(s.dmTotal)}).${headStartCash(s) > 0 ? ` Head Start gives ${formatCash(headStartCash(s))}.` : ""}${growth}${gateText}${worth}${tier}`;
		}
	});
	root.appendChild(section("Stardust Tree", `Unspent: ${formatNumber(s.dm)} Stardust`));
	root.appendChild(buyModeSwitch(s, cards));
	for (const d of DM_UPGRADES) {
		const c = card({
			icon: shopIcon(d.id, d.icon),
			title: d.name,
			desc: d.desc,
			level: () => `Lv ${dmLevel(s, d.id)}/${d.max}`,
			button: {
				label: () => plusLabel(s, () => maxDm(s, d.id)),
				cost: () => {
					const m = isMax(s) ? maxDm(s, d.id) : null;
					return `${formatNumber(m && m.count > 1 ? m.cost : dmUpgradeCost(d.id, dmLevel(s, d.id)))} Stardust`;
				},
				can: () => s.dm >= dmUpgradeCost(d.id, dmLevel(s, d.id)),
				onClick: () => api.buyDm(d.id, isMax(s)),
				doneText: () => dmLevel(s, d.id) >= d.max ? "MAXED" : null
			}
		});
		cards.push(c);
		root.appendChild(c.el);
	}
	const b = cashBreakdown(s);
	root.appendChild(section("Cash multiplier", `x${formatRate(b.total)} total`));
	root.appendChild(h("div", { class: "spt-breakdown" }, ...[
		["Rent upgrade", b.upgrade],
		["Stardust", b.darkMatter],
		["Bright Star", b.eventHorizon],
		["Achievements", b.achievements],
		["Town Book sets", b.sets],
		["100% maps", b.maps]
	].map(([k, v]) => h("div", { class: "spt-bd-row" }, h("span", null, String(k)), h("b", null, `x${formatRate(v)}`)))));
	return root;
}
function gulpediaTab(api) {
	const s = api.save;
	const root = h("div", { class: "spt-tab-body" });
	const found = Object.keys(s.gulpedia).length;
	const done = completedSets(s);
	root.appendChild(section("Town Book", `${found}/${OBJECT_TYPES.length} discovered · ${done.length} sets complete (+5% cash each)`));
	const sets = [...new Set(OBJECT_TYPES.map((t) => t.set))];
	for (const set of sets) {
		const ids = gulpSetTypes(set);
		const have = ids.filter((id) => (s.gulpedia[id] ?? 0) > 0).length;
		const grid = h("div", { class: "spt-gulp-grid" });
		for (const id of ids) {
			const t = OBJECT_TYPES.findIndex((o) => o.id === id);
			const n = s.gulpedia[id] ?? 0;
			const def = OBJECT_TYPES[t];
			grid.appendChild(h("div", {
				class: `spt-gulp-item ${n > 0 ? "" : "spt-unknown"}`,
				title: n > 0 ? `${def.name}: built ${formatNumber(n)}` : "Not discovered yet"
			}, n > 0 ? thumbInto(h("img", { alt: def.name }), t) : h("div", { class: "spt-gulp-q" }, "?"), h("div", { class: "spt-gulp-name" }, n > 0 ? def.name : "???"), n > 0 ? h("div", { class: "spt-gulp-count" }, `×${formatNumber(n)}`) : null));
		}
		root.append(h("div", { class: `spt-gulp-set ${have === ids.length ? "spt-complete" : ""}` }, h("div", { class: "spt-gulp-set-title" }, `${SET_NAMES[set]} ${have}/${ids.length}${have === ids.length ? " ✅" : ""}`), grid));
	}
	return root;
}
function trophiesTab(api) {
	const s = api.save;
	const root = h("div", { class: "spt-tab-body" });
	root.appendChild(section("Builder medals", `${s.achievements.length}/${ACHIEVEMENTS.length} · each gives +2% cash`));
	const grid = h("div", { class: "spt-ach-grid" });
	for (const a of ACHIEVEMENTS) {
		const got = s.achievements.includes(a.id);
		grid.appendChild(h("div", {
			class: `spt-ach ${got ? "spt-got" : ""}`,
			title: a.desc
		}, h("div", { class: "spt-ach-icon" }, got ? a.icon : "🔒"), h("div", { class: "spt-ach-name" }, a.name), h("div", { class: "spt-ach-desc" }, a.desc + (a.skin ? " (unlocks a skin)" : ""))));
	}
	root.appendChild(grid);
	return root;
}
function skinsTab(api, cards) {
	const s = api.save;
	const root = h("div", { class: "spt-tab-body" });
	root.appendChild(section("Spout Colours", "Fun ring colours and water patterns."));
	for (const sk of SKINS) {
		const owned = s.skins.includes(sk.id);
		const c = card({
			icon: h("div", {
				class: "spt-skin-swatch",
				style: `--rim:${sk.rim};--glow:${sk.glow};--swirl:${sk.swirlColor}`
			}),
			title: sk.name,
			desc: owned ? `Pattern: ${sk.swirl}` : sk.achievement ? `Unlock: ${ACHIEVEMENTS.find((a) => a.id === sk.achievement)?.name ?? "achievement"}` : `${sk.cost} Stardust`,
			button: {
				label: () => s.skins.includes(sk.id) ? "Equip" : "Buy",
				cost: () => s.skins.includes(sk.id) ? "" : `${sk.cost} Stardust`,
				can: () => s.skins.includes(sk.id) || sk.cost > 0 && !sk.achievement && s.dm >= sk.cost,
				onClick: () => s.skins.includes(sk.id) ? api.equipSkin(sk.id) : api.buySkin(sk.id),
				doneText: () => s.skin === sk.id ? "EQUIPPED" : !s.skins.includes(sk.id) && sk.achievement ? "LOCKED" : null
			}
		});
		cards.push(c);
		root.appendChild(c.el);
	}
	return root;
}
function renderTab(id, api, cards) {
	switch (id) {
		case "upgrades": return upgradesTab(api, cards);
		case "helpers": return helpersTab(api, cards);
		case "abilities": return abilitiesTab(api, cards);
		case "maps": return mapsTab(api, cards);
		case "singularity": return singularityTab(api, cards);
		case "gulpedia": return gulpediaTab(api);
		case "trophies": return trophiesTab(api);
		case "skins": return skinsTab(api, cards);
	}
}
//#endregion
//#region src/games/spout/town/ui/hub.ts
/**
* Between-rounds screen: top bar, big Play button and the tabbed shop panel. A Classic / Tour
* switch above PLAY flips it into Tour mode: a star count instead of cash, a Tour map picker, and
* the Tour map list in place of the shop.
*/
var Hub = class {
	api;
	root;
	cashWrap;
	cash;
	dm;
	stars;
	tabBar;
	content;
	modeSwitch;
	classicBtn;
	tourBtn;
	prevMap;
	nextMap;
	playMap;
	playMapName;
	playMapStars;
	/** Hub addition: an obvious way to the Maps tab (the tab icons have no names on phones). */
	changeMap;
	playInfo;
	roundsInfo;
	playBtn;
	cards = [];
	tab = "upgrades";
	tabButtons = /* @__PURE__ */ new Map();
	dirty = true;
	acc = 0;
	lastCash = -1;
	/** What the player last clicked in the panel: a rebuild keeps its card at the same place on screen. */
	pressed = null;
	onPlay = null;
	onSettings = null;
	constructor(parent, api) {
		this.api = api;
		this.cash = h("div", { class: "spt-top-cash" });
		this.cashWrap = h("div", { class: "spt-top-cash-wrap" }, this.cash);
		this.dm = h("div", { class: "spt-top-dm" });
		this.stars = h("div", { class: "spt-top-stars spt-hidden" });
		const settings = h("button", {
			class: "spt-icon-btn",
			title: "Settings",
			"aria-label": "Settings",
			onclick: () => this.onSettings?.()
		}, "⚙️");
		this.tabBar = h("div", {
			class: "spt-tab-bar",
			role: "tablist",
			"aria-label": "Shop"
		});
		this.content = h("div", {
			class: "spt-tab-content",
			role: "tabpanel",
			tabindex: "-1"
		});
		this.content.addEventListener("click", (e) => this.pressed = e.target instanceof Element ? e.target : null, true);
		this.classicBtn = h("button", {
			class: "spt-mode-btn",
			onclick: () => api.setTourMode(false)
		}, "Classic");
		this.tourBtn = h("button", {
			class: "spt-mode-btn",
			onclick: () => api.setTourMode(true)
		}, "🧭 Tour");
		this.modeSwitch = h("div", {
			class: "spt-mode-switch",
			role: "group",
			"aria-label": "Game mode"
		}, this.classicBtn, this.tourBtn);
		this.prevMap = h("button", {
			class: "spt-icon-btn spt-map-step",
			"aria-label": "Previous Tour map",
			onclick: () => this.stepTourMap(-1)
		}, "‹");
		this.nextMap = h("button", {
			class: "spt-icon-btn spt-map-step",
			"aria-label": "Next Tour map",
			onclick: () => this.stepTourMap(1)
		}, "›");
		this.playMapName = h("span");
		this.playMapStars = h("span", { class: "spt-play-stars" });
		this.playMap = h("div", { class: "spt-play-map" }, this.playMapName, this.playMapStars);
		this.changeMap = h("button", {
			class: "spt-change-map",
			onclick: () => this.openMaps()
		}, "🗺️ Change map");
		this.playInfo = h("div", { class: "spt-play-info" });
		this.roundsInfo = h("div", { class: "spt-play-info spt-rounds-left spt-hidden" });
		this.playBtn = h("button", {
			class: "spt-play-btn",
			onclick: () => this.onPlay?.()
		}, h("span", { class: "spt-play-icon" }, "▶"), "PLAY");
		this.root = h("div", { class: "spt-hub spt-hidden" }, h("div", { class: "spt-topbar" }, h("div", { class: "spt-brand" }, h("span", { class: "spt-brand-hole" }), h("span", { class: "spt-brand-text" }, "Spout Town")), h("div", { class: "spt-top-stats" }, this.cashWrap, this.dm, this.stars), settings), h("div", { class: "spt-play-area" }, this.modeSwitch, h("div", { class: "spt-play-map-row" }, this.prevMap, this.playMap, this.nextMap), this.changeMap, this.playBtn, this.playInfo, this.roundsInfo), h("div", { class: "spt-panel" }, this.tabBar, this.content));
		parent.appendChild(this.root);
	}
	show(on) {
		toggleClass(this.root, "spt-hidden", !on);
		if (on) this.dirty = true;
	}
	get visible() {
		return !this.root.classList.contains("spt-hidden");
	}
	markDirty() {
		this.dirty = true;
	}
	selectTab(id) {
		this.tab = id;
		this.pressed = null;
		this.api.save.flags[`tab_${id}`] = true;
		this.dirty = true;
	}
	/** Opens the Maps tab and brings the panel into view. */
	openMaps() {
		this.selectTab("maps");
		this.rebuild();
		this.content.scrollTop = 0;
		this.content.closest(".spt-panel")?.scrollIntoView({
			behavior: "smooth",
			block: "start"
		});
	}
	/** Selects the open Tour map `dir` steps before or after the selected one. */
	stepTourMap(dir) {
		const s = this.api.save;
		const open = MAPS$1.filter((m) => s.tour.maps[m.id]);
		const to = open[open.findIndex((m) => m.id === s.tour.selectedMap) + dir];
		if (to) this.api.selectTourMap(to.id);
	}
	/**
	* Rebuilding replaces every button. Focus moves to the same tab or the same position in the
	* panel afterwards; otherwise it would drop to <body>, where Enter / Space start a round.
	* The card the player pressed (or focused) stays where it was on screen, even when a purchase
	* changed the height of text above it, so the panel does not jump under the pointer.
	*/
	rebuild() {
		const s = this.api.save;
		const focused = document.activeElement;
		const focusTab = focused instanceof HTMLElement && this.tabBar.contains(focused) ? focused.dataset.tab : void 0;
		const panelButtons = () => [...this.content.querySelectorAll("button, select, input")];
		const focusIndex = focused instanceof HTMLElement && this.content.contains(focused) ? panelButtons().indexOf(focused) : -2;
		this.tabBar.innerHTML = "";
		this.tabButtons.clear();
		const tour = s.tour.active;
		toggleClass(this.tabBar, "spt-hidden", tour);
		const visible = tour ? [] : TABS.filter((t) => t.visible(s));
		if (!tour && !visible.some((t) => t.id === this.tab)) this.tab = "upgrades";
		if (!tour) {
			s.flags.tab_upgrades = true;
			s.flags[`tab_${this.tab}`] = true;
		}
		for (const t of visible) {
			const isNew = !s.flags[`tab_${t.id}`];
			const b = h("button", {
				class: `spt-tab-btn ${t.id === this.tab ? "spt-on" : ""}`,
				title: t.name,
				role: "tab",
				"aria-label": isNew ? `${t.name} (new)` : t.name,
				"aria-selected": String(t.id === this.tab),
				"data-tab": t.id,
				onclick: () => this.selectTab(t.id)
			}, h("span", { class: "spt-tab-icon" }, t.icon), h("span", { class: "spt-tab-name" }, t.name), isNew ? h("span", { class: "spt-tab-new" }, "NEW") : null);
			this.tabButtons.set(t.id, b);
			this.tabBar.appendChild(b);
		}
		const top = (el) => el.getBoundingClientRect().top - this.content.getBoundingClientRect().top;
		const body = this.content.firstElementChild;
		let anchor = this.pressed ?? (focusIndex >= 0 ? focused : null);
		while (anchor && anchor.parentElement !== body) anchor = anchor.parentElement;
		const anchorIndex = anchor && body ? [...body.children].indexOf(anchor) : -1;
		const anchorTop = anchor ? top(anchor) : 0;
		const scroll = this.content.scrollTop;
		this.content.innerHTML = "";
		this.cards = [];
		this.content.appendChild(tour ? tourPanel(this.api, this.cards) : renderTab(this.tab, this.api, this.cards));
		for (const c of this.cards) c.update();
		this.content.scrollTop = scroll;
		const again = anchorIndex >= 0 ? this.content.firstElementChild?.children[anchorIndex] : void 0;
		if (again) this.content.scrollTop += top(again) - anchorTop;
		this.pressed = null;
		this.dirty = false;
		if (focusTab) (this.tabButtons.get(focusTab) ?? this.tabButtons.get(this.tab))?.focus({ preventScroll: true });
		else if (focusIndex >= -1) {
			const items = panelButtons();
			(items[Math.min(Math.max(0, focusIndex), items.length - 1)] ?? this.content).focus({ preventScroll: true });
		}
	}
	/** Keeps tab visibility in sync as cash crosses unlock thresholds, and the panel with the mode. */
	visibleSignature() {
		const s = this.api.save;
		const tabs = TABS.filter((t) => t.visible(s)).map((t) => t.id).join(",");
		return `${s.tour.active}:${tabs}`;
	}
	lastSig = "";
	update(dt) {
		if (!this.visible) return;
		const s = this.api.save;
		const sig = this.visibleSignature();
		if (sig !== this.lastSig) {
			this.lastSig = sig;
			this.dirty = true;
		}
		if (this.dirty) {
			this.rebuild();
			this.lastCash = -1;
		}
		this.acc += dt;
		if (this.acc < .1 && s.cash === this.lastCash) return;
		this.acc = 0;
		this.lastCash = s.cash;
		const tour = s.tour.active;
		for (const [b, on] of [[this.classicBtn, !tour], [this.tourBtn, tour]]) {
			toggleClass(b, "spt-on", on);
			b.setAttribute("aria-pressed", String(on));
		}
		toggleClass(this.cashWrap, "spt-hidden", tour);
		toggleClass(this.dm, "spt-hidden", tour || !(s.dmTotal > 0 || s.dm > 0));
		toggleClass(this.stars, "spt-hidden", !tour);
		toggleClass(this.prevMap, "spt-hidden", !tour);
		toggleClass(this.nextMap, "spt-hidden", !tour);
		toggleClass(this.changeMap, "spt-hidden", tour || !TABS.find((t) => t.id === "maps").visible(s));
		if (tour) {
			this.updateTour(s);
			for (const c of this.cards) c.update();
			return;
		}
		setText(this.cash, formatCash(s.cash));
		setText(this.dm, s.dmTotal > 0 || s.dm > 0 ? `✨ ${formatNumber(s.dm)} Stardust` : "");
		const m = mapDef(s.selectedMap);
		setText(this.playMapName, `${m.icon} ${m.name}`);
		setText(this.playMapStars, "");
		const first = s.stats.rounds === 0;
		const start = startLevel(s);
		const maxed = start >= mapMaxLevel(s.selectedMap) ? " (max)" : "";
		setText(this.playInfo, first ? `${roundTimeFor(s)}s · steer with mouse, touch or WASD` : `${roundTimeFor(s)}s · start size ${start + 1}${maxed} · ${goalText(s)}`);
		this.showRoundsLeft();
		for (const c of this.cards) c.update();
	}
	updateTour(s) {
		const id = s.tour.selectedMap;
		const m = mapDef(id);
		const open = MAPS$1.filter((o) => s.tour.maps[o.id]);
		const i = open.findIndex((o) => o.id === id);
		this.prevMap.disabled = i <= 0;
		this.nextMap.disabled = i >= open.length - 1;
		setText(this.stars, `★ ${tourStarTotal(s)} of ${MAPS$1.length * 3}`);
		setText(this.playMapName, `${m.icon} ${m.name}`);
		setText(this.playMapStars, starText(tourStars(s, id)));
		setText(this.playInfo, `No timer · start size ${tourStartLevel(id) + 1} · goal size ${m.goal + 1} · par ${formatDuration(TOUR.par[id])}`);
		this.showRoundsLeft();
	}
	/** Hub addition (10 rounds a day): how many are left, on its own line under PLAY. */
	showRoundsLeft() {
		const n = this.api.roundsLeft;
		setText(this.roundsInfo, n === null ? "" : n === 0 ? "No rounds left today. Come back tomorrow!" : `${n} round${n === 1 ? "" : "s"} left today`);
		toggleClass(this.roundsInfo, "spt-hidden", n === null);
	}
};
/** Size goal for the selected map, or the best % once the next map is unlocked. */
function goalText(s) {
	const i = MAPS$1.findIndex((m) => m.id === s.selectedMap);
	const m = MAPS$1[i];
	const next = MAPS$1[i + 1];
	if (next && !s.maps[next.id]) return `goal size ${m.goal + 1} (best ${s.mapLevel[m.id] + 1})`;
	return `best ${formatPercent(s.mapBest[m.id])}${s.map100[m.id] ? " ✅" : ""}`;
}
//#endregion
//#region src/games/spout/town/ui/hud.ts
/** Arrows at the screen edge toward the nearest off-screen plots that fit now (last 10% help). */
var MAX_ARROWS = 3;
var _v = new Vector3();
/**
* In-round overlay: timer, size badge, cash, combo meter, ability buttons, floaters, banners. A
* casual Tour round has no timer or cash: the timer counts up and the cash pill shows the size goal.
*/
var Hud = class {
	root;
	timer;
	sizeRing;
	sizeNum;
	snack;
	cash;
	pct;
	combo;
	comboText;
	comboMult;
	comboBar;
	abilityBar;
	abilities = [];
	floaterLayer;
	bannerEl;
	hintEl;
	hintTimer = 0;
	left;
	arrows = [];
	arrowDist = new Float32Array(MAX_ARROWS);
	arrowPick = new Int32Array(MAX_ARROWS);
	pool = [];
	shownCash = 0;
	casual = false;
	onAbility = null;
	onPause = null;
	constructor(parent) {
		this.timer = h("div", { class: "spt-hud-timer" }, "1:00");
		this.sizeNum = h("div", { class: "spt-size-num" }, "1");
		this.sizeRing = h("div", { class: "spt-size-ring" }, this.sizeNum);
		this.snack = h("div", { class: "spt-size-snack" });
		this.cash = h("div", { class: "spt-hud-cash" }, "$0");
		this.pct = h("div", { class: "spt-hud-pct" }, "0% built");
		this.left = h("div", {
			class: "spt-hud-left spt-hidden",
			role: "status"
		}, "");
		for (let i = 0; i < MAX_ARROWS; i++) this.arrows.push(h("div", {
			class: "spt-edge-arrow spt-hidden",
			"aria-hidden": "true"
		}, h("span", null, h("img", {
			src: SMOKE_ARROW_URL,
			alt: "",
			draggable: "false"
		}))));
		const pauseBtn = h("button", {
			class: "spt-icon-btn spt-hud-pause",
			title: "Pause (Esc)",
			"aria-label": "Pause"
		}, "⏸");
		pauseBtn.addEventListener("pointerdown", (e) => {
			e.stopPropagation();
			e.preventDefault();
		});
		pauseBtn.addEventListener("click", () => this.onPause?.());
		this.comboText = h("div", { class: "spt-combo-text" });
		this.comboMult = h("div", { class: "spt-combo-mult" });
		this.comboBar = h("div", { class: "spt-combo-bar-fill" });
		this.combo = h("div", { class: "spt-hud-combo" }, this.comboText, this.comboMult, h("div", { class: "spt-combo-bar" }, this.comboBar));
		this.abilityBar = h("div", { class: "spt-hud-abilities" });
		this.floaterLayer = h("div", { class: "spt-floaters" });
		this.bannerEl = h("div", {
			class: "spt-banner",
			role: "status",
			"aria-live": "polite"
		});
		this.hintEl = h("div", { class: "spt-hud-hint spt-hidden" });
		this.root = h("div", { class: "spt-hud spt-hidden" }, h("div", { class: "spt-hud-top" }, h("div", { class: "spt-hud-size" }, this.sizeRing, h("div", { class: "spt-size-info" }, h("div", { class: "spt-size-label" }, "SIZE"), this.snack)), this.timer, h("div", { class: "spt-hud-right" }, this.cash, this.pct, this.left, pauseBtn)), this.combo, this.abilityBar, this.floaterLayer, this.bannerEl, this.hintEl, ...this.arrows);
		parent.appendChild(this.root);
	}
	show(on) {
		toggleClass(this.root, "spt-hidden", !on);
	}
	/** `auto`: abilities set to fire on their own; their buttons show AUTO. */
	setup(world, auto = []) {
		this.shownCash = 0;
		this.casual = world.cfg.casual;
		this.abilityBar.innerHTML = "";
		this.abilities = [];
		for (const a of ABILITIES) {
			if (world.cfg.abilities[a.id].level <= 0) continue;
			const cd = h("div", { class: "spt-ab-cd" });
			const label = h("div", { class: "spt-ab-key" }, a.key.split(" / ").pop());
			const el = h("button", {
				class: "spt-ab-btn",
				title: `${a.name} (${a.key})`,
				"aria-label": `${a.name} (${a.key})`
			}, h("div", {
				class: "spt-ab-icon",
				"aria-hidden": "true"
			}, a.icon), cd, label);
			el.addEventListener("pointerdown", (e) => {
				e.stopPropagation();
				e.preventDefault();
				this.onAbility?.(a.id);
			});
			el.addEventListener("click", (e) => {
				if (e.detail === 0) this.onAbility?.(a.id);
			});
			if (auto.includes(a.id)) el.classList.add("spt-auto");
			this.abilityBar.appendChild(el);
			this.abilities.push({
				id: a.id,
				el,
				cd,
				label
			});
		}
		toggleClass(this.combo, "spt-active", false);
		this.bannerEl.className = "spt-banner";
	}
	/** Coaching tip at the bottom of the screen; hides itself after `seconds`. */
	hint(text, seconds = 7) {
		this.hintEl.textContent = text;
		this.hintEl.classList.remove("spt-hidden");
		this.hintTimer = seconds;
	}
	hideHint() {
		this.hintTimer = 0;
		this.hintEl.classList.add("spt-hidden");
	}
	update(world, dt) {
		if (this.hintTimer > 0) {
			this.hintTimer -= dt;
			if (this.hintTimer <= 0) this.hideHint();
		}
		const t = world.timeLeft;
		setText(this.timer, this.casual ? formatDuration(world.endedAt || world.time) : formatDuration(Math.ceil(t)));
		toggleClass(this.timer, "spt-urgent", !this.casual && t <= 10 && world.running);
		const lvl = world.main.level;
		setText(this.sizeNum, String(lvl + 1));
		const p = Math.round(world.levelProgress * 100);
		this.sizeRing.style.setProperty("--p", `${p}%`);
		const next = world.nextSnack();
		setText(this.snack, next ? `Next: ${OBJECT_TYPES[next.t].name} @ ${levelToEat(next.f) + 1}` : world.atMaxSize ? "Max size! Build it all!" : "Build it all!");
		if (this.casual) {
			const goal = mapDef(world.cfg.mapId).goal;
			setText(this.cash, `${lvl >= goal ? "✅" : "🎯"} Size ${goal + 1}`);
		} else {
			this.shownCash += (world.cash - this.shownCash) * Math.min(1, dt * 10);
			if (world.cash - this.shownCash < .5) this.shownCash = world.cash;
			setText(this.cash, formatCash(this.shownCash));
		}
		setText(this.pct, `${formatPercent(world.percentEaten)} built`);
		const c = world.combo;
		toggleClass(this.combo, "spt-active", c >= 3);
		if (c >= 3) {
			setText(this.comboText, `COMBO ×${c}`);
			const capped = world.comboMultiplier >= world.cfg.comboCap - 1e-9;
			setText(this.comboMult, this.casual ? "" : `cash ×${world.comboMultiplier.toFixed(2)}${capped ? " · MAX" : ""}`);
			this.comboBar.style.transform = `scaleX(${Math.max(0, world.comboTimer / world.cfg.comboWindow)})`;
			toggleClass(this.combo, "spt-hot", c >= 25);
		}
		for (const b of this.abilities) {
			const st = world.abilities[b.id];
			const cfg = world.cfg.abilities[b.id];
			const frac = st.cd > 0 ? st.cd / cfg.cooldown : 0;
			b.cd.style.setProperty("--cd", `${Math.round(frac * 360)}deg`);
			toggleClass(b.el, "spt-ready", frac <= 0 && world.running);
			toggleClass(b.el, "spt-active", st.active > 0);
			setText(b.label, st.cd > 0 ? String(Math.ceil(st.cd)) : ABILITIES.find((a) => a.id === b.id).key.split(" / ").pop() ?? "");
		}
	}
	/**
	* The last-10% help: "3 plots left" under the percent, and up to three arrows at the screen edge
	* pointing to the nearest plots that fit now and are off screen. Cheap: only runs for a few plots.
	*/
	updatePlotHelp(w, marks, camera, width, height) {
		const on = marks.helping && w.running;
		toggleClass(this.root, "spt-calm", marks.calm);
		toggleClass(this.left, "spt-hidden", !on);
		if (!on) {
			for (const a of this.arrows) toggleClass(a, "spt-hidden", true);
			return;
		}
		setText(this.left, marks.left === 1 ? "1 plot left!" : `${marks.left} plots left`);
		let n = 0;
		const objs = w.objects;
		for (let i = 0; i < objs.length; i++) {
			const o = objs[i];
			if (o.state !== 0 || o.event || marks.hint[i] !== 1) continue;
			_v.set(o.x, 0, o.z).project(camera);
			if (_v.z <= 1 && Math.abs(_v.x) < .94 && Math.abs(_v.y) < .9) continue;
			const d = (o.x - w.main.x) ** 2 + (o.z - w.main.z) ** 2;
			let k;
			if (n < MAX_ARROWS) k = n++;
			else if (d < this.arrowDist[2]) k = 2;
			else continue;
			while (k > 0 && this.arrowDist[k - 1] > d) {
				this.arrowDist[k] = this.arrowDist[k - 1];
				this.arrowPick[k] = this.arrowPick[k - 1];
				k--;
			}
			this.arrowDist[k] = d;
			this.arrowPick[k] = i;
		}
		const cx = width / 2;
		const cy = height / 2;
		const mx = 40;
		const top = 110;
		const bottom = 120;
		const cornerL = width < 700 ? 200 : 290;
		const cornerR = width < 700 ? 150 : 220;
		const cornerH = width < 700 ? 150 : 175;
		for (let a = 0; a < MAX_ARROWS; a++) {
			const el = this.arrows[a];
			if (a >= n) {
				toggleClass(el, "spt-hidden", true);
				continue;
			}
			const o = objs[this.arrowPick[a]];
			_v.set(o.x, 0, o.z).project(camera);
			if (_v.z > 1) {
				_v.x = -_v.x;
				_v.y = -_v.y;
			}
			const dx = _v.x * cx;
			const dy = -_v.y * cy;
			const tx = dx === 0 ? Infinity : (dx > 0 ? width - mx - cx : cx - mx) / Math.abs(dx);
			const ty = dy === 0 ? Infinity : (dy > 0 ? height - bottom - cy : cy - top) / Math.abs(dy);
			let t = Math.min(tx, ty);
			if (!Number.isFinite(t)) t = 0;
			let x = cx + dx * t;
			let y = cy + dy * t;
			if (y < cornerH) {
				const onTop = ty <= tx;
				if (x < cornerL) onTop ? x = cornerL : y = cornerH;
				else if (x > width - cornerR) onTop ? x = width - cornerR : y = cornerH;
			}
			toggleClass(el, "spt-hidden", false);
			el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) rotate(${(Math.atan2(dy, dx) - Math.PI / 2).toFixed(3)}rad)`;
		}
	}
	bumpCash() {
		this.cash.classList.remove("spt-bump");
		this.cash.offsetWidth;
		this.cash.classList.add("spt-bump");
	}
	floater(x, y, text, cls = "", scale = 1) {
		let el = this.pool.pop();
		if (!el) el = h("div", { class: "spt-floater" });
		el.className = `spt-floater ${cls}`;
		el.textContent = text;
		el.style.left = `${x}px`;
		el.style.top = `${y}px`;
		el.style.setProperty("--s", String(scale));
		this.floaterLayer.appendChild(el);
		const done = () => {
			el.removeEventListener("animationend", done);
			el.remove();
			if (this.pool.length < 60) this.pool.push(el);
		};
		el.addEventListener("animationend", done);
	}
	get floaterCount() {
		return this.floaterLayer.childElementCount;
	}
	banner(text, sub = "", cls = "") {
		this.bannerEl.innerHTML = "";
		this.bannerEl.append(h("div", { class: "spt-banner-main" }, text), sub ? h("div", { class: "spt-banner-sub" }, sub) : "");
		this.bannerEl.className = "spt-banner";
		this.bannerEl.offsetWidth;
		this.bannerEl.className = `spt-banner spt-show ${cls}`;
	}
};
//#endregion
//#region src/games/spout/town/ui/input.ts
/** Standard gamepad mapping: A, B, X, Y, LB, RB, LT, RT, then Start at 9 and the d-pad at 12–15. */
var PAD = {
	a: 0,
	b: 1,
	x: 2,
	y: 3,
	lb: 4,
	rb: 5,
	lt: 6,
	rt: 7,
	start: 9,
	up: 12,
	down: 13,
	left: 14,
	right: 15
};
var STICK_DEADZONE = .2;
/**
* Steering input. Mouse: direction from screen centre to the pointer. Touch: virtual joystick
* from where the finger went down. Keyboard (WASD / arrows) overrides everything, then a
* gamepad's left stick or d-pad. Keys are read by physical position (`KeyboardEvent.code`), so
* WASD works on AZERTY and other layouts too.
* Output is a world-space vector: screen right = +X, screen up = -Z, magnitude 0..1.
*/
var Input = class {
	keys = /* @__PURE__ */ new Set();
	pad = null;
	padDown = [];
	mouse = null;
	touchId = null;
	touchOrigin = {
		x: 0,
		y: 0
	};
	touchCur = {
		x: 0,
		y: 0
	};
	surface;
	undo = [];
	joy;
	knob;
	enabled = false;
	onAbility = null;
	onKey = null;
	/** A gamepad button went down (see PAD); fires whether or not steering is enabled. */
	onPadButton = null;
	constructor(surface) {
		this.surface = surface;
		this.joy = document.createElement("div");
		this.joy.className = "spt-joystick";
		this.knob = document.createElement("div");
		this.knob.className = "spt-joystick-knob";
		this.joy.appendChild(this.knob);
		uiLayer().appendChild(this.joy);
		const on = (target, type, fn) => {
			target.addEventListener(type, fn);
			this.undo.push(() => target.removeEventListener(type, fn));
		};
		on(window, "keydown", (e) => {
			if (keyIgnored(e)) return;
			const tag = e.target?.tagName;
			if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
			const c = e.code;
			this.keys.add(c);
			if (this.enabled && !e.repeat) {
				if (c === "Space" || c === "Digit1" || c === "Numpad1") this.onAbility?.(0);
				if (c === "Digit2" || c === "Numpad2") this.onAbility?.(1);
				if (c === "Digit3" || c === "Numpad3") this.onAbility?.(2);
			}
			if (this.enabled && (c === "Space" || c.startsWith("Arrow"))) e.preventDefault();
			this.onKey?.(e.key);
		});
		on(window, "keyup", (e) => this.keys.delete(e.code));
		on(window, "blur", () => {
			this.keys.clear();
			this.mouse = null;
		});
		surface.addEventListener("pointermove", (e) => {
			if (e.pointerType === "mouse") this.mouse = {
				x: e.clientX,
				y: e.clientY
			};
		});
		surface.addEventListener("pointerleave", (e) => {
			if (e.pointerType === "mouse") this.mouse = null;
		});
		const leave = () => this.mouse = null;
		document.addEventListener("mouseleave", leave);
		this.undo.push(() => document.removeEventListener("mouseleave", leave));
		surface.addEventListener("touchstart", (e) => {
			if (!this.enabled || isKeysPaused() || this.touchId !== null) return;
			const t = e.changedTouches[0];
			this.touchId = t.identifier;
			this.touchOrigin = {
				x: t.clientX,
				y: t.clientY
			};
			this.touchCur = { ...this.touchOrigin };
			this.updateJoystick(true);
			e.preventDefault();
		}, { passive: false });
		surface.addEventListener("touchmove", (e) => {
			for (const t of Array.from(e.changedTouches)) if (t.identifier === this.touchId) {
				this.touchCur = {
					x: t.clientX,
					y: t.clientY
				};
				this.updateJoystick(true);
			}
			e.preventDefault();
		}, { passive: false });
		const end = (e) => {
			for (const t of Array.from(e.changedTouches)) if (t.identifier === this.touchId) {
				this.touchId = null;
				this.updateJoystick(false);
			}
		};
		surface.addEventListener("touchend", end);
		surface.addEventListener("touchcancel", end);
	}
	joyRadius() {
		const r = this.surface.getBoundingClientRect();
		return Math.min(70, Math.min(r.width, r.height) * .14);
	}
	updateJoystick(show) {
		this.joy.style.display = show && this.enabled ? "block" : "none";
		if (!show) return;
		const R = this.joyRadius();
		const box = this.surface.getBoundingClientRect();
		this.joy.style.left = `${this.touchOrigin.x - box.left}px`;
		this.joy.style.top = `${this.touchOrigin.y - box.top}px`;
		this.joy.style.width = this.joy.style.height = `${R * 2}px`;
		let dx = this.touchCur.x - this.touchOrigin.x;
		let dy = this.touchCur.y - this.touchOrigin.y;
		const d = Math.hypot(dx, dy);
		if (d > R) {
			dx = dx / d * R;
			dy = dy / d * R;
		}
		this.knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
	}
	/** Reads the first connected gamepad; call once per frame before vector(). */
	pollGamepad() {
		let pads = [];
		try {
			if (typeof navigator.getGamepads === "function") pads = navigator.getGamepads();
		} catch {}
		this.pad = null;
		for (const p of pads) if (p?.connected) {
			this.pad = p;
			break;
		}
		const buttons = this.pad?.buttons ?? [];
		for (let i = 0; i < buttons.length; i++) {
			const down = buttons[i].pressed;
			if (down && !this.padDown[i]) this.onPadButton?.(i);
			this.padDown[i] = down;
		}
		if (!this.pad) this.padDown.length = 0;
	}
	/** Gamepad steering: d-pad, else the left stick past its deadzone (rescaled to 0..1). */
	padVector() {
		const p = this.pad;
		if (!p) return null;
		const b = (i) => p.buttons[i]?.pressed ? 1 : 0;
		const dx = b(PAD.right) - b(PAD.left);
		const dz = b(PAD.down) - b(PAD.up);
		if (dx || dz) {
			const m = Math.hypot(dx, dz);
			return {
				x: dx / m,
				z: dz / m
			};
		}
		const ax = p.axes[0] ?? 0;
		const az = p.axes[1] ?? 0;
		const d = Math.hypot(ax, az);
		if (d < STICK_DEADZONE) return null;
		const m = Math.min(1, (d - STICK_DEADZONE) / .8);
		return {
			x: ax / d * m,
			z: az / d * m
		};
	}
	vector() {
		if (!this.enabled || isKeysPaused()) return {
			x: 0,
			z: 0
		};
		let kx = 0;
		let kz = 0;
		if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) kx -= 1;
		if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) kx += 1;
		if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) kz -= 1;
		if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) kz += 1;
		if (kx || kz) {
			const m = Math.hypot(kx, kz);
			return {
				x: kx / m,
				z: kz / m
			};
		}
		const pad = this.padVector();
		if (pad) return pad;
		if (this.touchId !== null) {
			const R = this.joyRadius();
			const dx = this.touchCur.x - this.touchOrigin.x;
			const dy = this.touchCur.y - this.touchOrigin.y;
			const d = Math.hypot(dx, dy);
			if (d < R * .12) return {
				x: 0,
				z: 0
			};
			const m = Math.min(1, d / (R * .8));
			return {
				x: dx / d * m,
				z: dy / d * m
			};
		}
		if (this.mouse) {
			const box = this.surface.getBoundingClientRect();
			const cx = box.left + box.width / 2;
			const cy = box.top + box.height / 2;
			const dx = this.mouse.x - cx;
			const dy = this.mouse.y - cy;
			const d = Math.hypot(dx, dy);
			const minDim = Math.min(box.width, box.height);
			if (d < minDim * .035) return {
				x: 0,
				z: 0
			};
			const m = Math.min(1, d / (minDim * .24));
			return {
				x: dx / d * m,
				z: dy / d * m
			};
		}
		return {
			x: 0,
			z: 0
		};
	}
	reset() {
		this.touchId = null;
		this.keys.clear();
		this.updateJoystick(false);
	}
	/** Removes the window and document listeners and the joystick. */
	destroy() {
		for (const u of this.undo) u();
		this.undo.length = 0;
		this.joy.remove();
	}
};
//#endregion
//#region src/games/spout/town/game.ts
/** Consecutive failing frames before the game stops and shows an error screen. */
var MAX_FAILED_FRAMES = 30;
var Game = class {
	root;
	hooks;
	save;
	renderer;
	audio = new Audio();
	input;
	hud;
	hub;
	state = "hub";
	world = null;
	bot = new Bot(.8);
	saveTimer = 0;
	last = performance.now();
	hubRestart = 0;
	hiddenAt = 0;
	/** Map the current Tour round opened, for its results screen. */
	tourOpened = null;
	/** Open pause menu during a round; the simulation is frozen while set. */
	pauseMenu = null;
	store;
	/** Per-frame round feedback: sounds, particles, banners, floaters, shake and slow-motion. */
	fx;
	/** Shown while the WebGL context is lost. */
	gpuNotice = null;
	failedFrames = 0;
	crashed = false;
	destroyed = false;
	raf = 0;
	/** The page's maths pop-up is open (setPaused): the simulation stands still. */
	pageHold = false;
	/** Waiting for the shop question's answer: no second tap starts another. */
	shopBusy = false;
	/** Waiting for the overtime question's answer. */
	overtimeAsked = false;
	/** Undoes for every window / document listener this game added. */
	undo = [];
	resizer;
	stopDialogKeys;
	constructor(container, root, canvas, ui, savedText, hooks) {
		this.root = root;
		this.hooks = hooks;
		setUiRoots(root, ui);
		this.stopDialogKeys = installDialogKeys();
		this.store = new SaveStore((text) => hooks.save(text));
		this.save = this.store.load(savedText);
		setScientific(this.save.settings.scientific);
		this.renderer = new GameRenderer(canvas, this.currentSkin());
		this.renderer.setShadows(this.save.settings.shadows);
		this.renderer.setQuality(this.save.settings.quality);
		this.input = new Input(canvas);
		this.hud = new Hud(ui);
		this.roundsLeft = hooks.roundsLeft ?? null;
		this.hub = new Hub(ui, this);
		const { renderer, audio, hud } = this;
		this.fx = new RoundFeedback({
			renderer,
			audio,
			hud,
			save: () => this.save,
			state: () => this.state,
			onEnd: () => this.onRoundEnd()
		});
		this.resizer = new ResizeObserver(() => this.renderer.resize());
		this.resizer.observe(container);
		this.hub.onPlay = () => this.play();
		this.hub.onSettings = () => this.openSettings();
		this.hud.onAbility = (id) => this.useAbility(id);
		this.hud.onPause = () => this.pause();
		this.input.onAbility = (slot) => this.useAbility(ABILITIES[slot].id);
		this.input.onPadButton = (b) => this.onPadButton(b);
		this.input.onKey = (key) => {
			if (key === "Escape" && this.state === "hub" && !anyModalOpen()) this.openSettings();
			if (key === "Escape" && this.state === "round" && !anyModalOpen()) this.pause();
			if ((key === "Enter" || key === " ") && this.state === "hub" && !anyModalOpen() && this.noFocus()) this.play();
		};
		const unlock = () => this.audio.unlock();
		this.listen(window, "pointerdown", unlock);
		this.listen(window, "keydown", unlock);
		this.listen(window, "pagehide", () => this.persist(true));
		this.listen(document, "visibilitychange", () => this.onVisibility());
		this.listen(canvas, "webglcontextlost", () => this.onContextLost());
		this.listen(canvas, "webglcontextrestored", () => this.onContextRestored());
		applySettings(this.save.settings, this.audio, this.renderer);
	}
	listen(target, type, fn) {
		target.addEventListener(type, fn);
		this.undo.push(() => target.removeEventListener(type, fn));
	}
	/** Nothing in the page has the focus, so Enter and Space mean PLAY. */
	noFocus() {
		const a = document.activeElement;
		return !a || a === document.body || a === this.root;
	}
	start() {
		const now = Date.now();
		const off = computeOffline(this.save, now);
		this.enterHub();
		this.creditOffline(off);
		this.grantAchievements();
		this.persist(true);
		this.raf = requestAnimationFrame((t) => this.frame(t));
	}
	onVisibility() {
		if (this.crashed) return;
		if (document.hidden) {
			this.hiddenAt = Date.now();
			this.pause(true);
			this.audio.setHidden(true);
			this.persist(true);
		} else if (this.hiddenAt) {
			this.audio.setHidden(false);
			this.creditOffline(computeOffline({
				...this.save,
				lastSeen: this.hiddenAt
			}, Date.now()));
			this.hiddenAt = 0;
			this.last = performance.now();
		}
	}
	creditOffline(off) {
		if (!(off.earned > 0)) return;
		earn(this.save, off.earned);
		showOffline(off.awaySeconds, off.creditedSeconds, off.earned, off.awaySeconds > off.creditedSeconds);
	}
	/**
	* Marks the save changed: its text goes to the page about 2 s later, or at once when `now` is set (round end,
	* pagehide, closing). A round only counts once it ends, so a page closed mid-round keeps nothing from it.
	*/
	persist(now = false) {
		if (this.destroyed) return;
		this.save.lastSeen = Date.now();
		this.store.write(this.save);
		if (now) this.store.flush();
	}
	onContextLost() {
		this.pause(true);
		this.gpuNotice ??= infoDialog("Graphics paused", "The graphics card reset. The game will continue as soon as the picture comes back.", "Reload", () => location.reload());
	}
	onContextRestored() {
		this.gpuNotice?.close();
		this.gpuNotice = null;
	}
	/** Replaces the whole save (reset). */
	replaceSave(next) {
		this.save = next;
		applySettings(this.save.settings, this.audio, this.renderer);
		this.renderer.setSkin(this.currentSkin());
		this.grantAchievements();
		this.hub.selectTab("upgrades");
		this.enterHub();
		this.persist(true);
		return true;
	}
	currentSkin() {
		return SKINS.find((s) => s.id === this.save.skin) ?? SKINS[0];
	}
	setState(st) {
		this.state = st;
		this.root.classList.toggle("spt-in-round", st !== "hub");
		pauseThumbs(st === "round");
	}
	enterHub() {
		this.resume();
		this.setState("hub");
		this.input.enabled = false;
		this.input.reset();
		this.hud.show(false);
		this.hub.show(true);
		this.startDemo();
		this.audio.setAmbient(this.hubMap());
		this.audio.setMusicMode("hub");
	}
	/** The map PLAY starts: the selected Tour map in Tour mode, else the selected map. */
	hubMap() {
		return this.save.tour.active ? this.save.tour.selectedMap : this.save.selectedMap;
	}
	/** Attract mode behind the hub: a bot-driven hole roams the map PLAY starts. */
	startDemo() {
		const mapId = this.hubMap();
		const cfg = this.save.tour.active ? tourRoundConfig(mapId) : buildRoundConfig(this.save, mapId);
		cfg.startLevel = Math.max(5, cfg.startLevel + 3);
		cfg.helpers = 0;
		cfg.cashMult = 0;
		this.world = new World(generateMap(mapId), cfg, {
			demo: true,
			seed: Date.now() & 65535
		});
		this.renderer.setWorld(this.world);
		this.hubRestart = 0;
		prewarmThumbs(new Set(this.world.objects.map((o) => o.t)));
	}
	play() {
		if (this.state !== "hub" || anyModalOpen() || this.frozen() || this.roundAsking) return;
		const go = () => {
			if (this.save.tour.active) this.startTour(this.save.tour.selectedMap);
			else this.begin(() => buildRoundConfig(this.save));
		};
		if (!this.hooks.startRound) return go();
		this.roundAsking = true;
		this.hooks.startRound().catch(() => ({
			ok: false,
			left: void 0,
			message: "Spout Town couldn’t be reached. Try again soon."
		})).then((r) => {
			this.roundAsking = false;
			if (this.destroyed) return;
			if (r.left !== void 0) this.roundsLeft = r.left;
			this.hub.markDirty();
			if (!r.ok) {
				this.audio.deny();
				toast(r.message ?? "No more rounds today.", "Your shop still works.", { icon: "🌙" });
				return;
			}
			if (this.state === "hub" && !anyModalOpen()) go();
		});
	}
	/** Hub addition: rounds left today (null: no limit), shown under PLAY. */
	roundsLeft = null;
	roundAsking = false;
	/** Starts a casual Tour round on an open Tour map, selecting it for the hub's next PLAY. */
	startTour(id) {
		if (!this.save.tour.maps[id]) return;
		this.save.tour.selectedMap = id;
		this.begin(() => tourRoundConfig(id));
	}
	begin(config) {
		try {
			this.startRound(config());
		} catch (err) {
			console.error(err);
			this.crash(err);
		}
	}
	startRound(cfg) {
		this.audio.unlock();
		this.audio.click();
		this.setState("round");
		this.hub.show(false);
		this.world = new World(generateMap(cfg.mapId), cfg, {
			seed: (Date.now() & 16777215) + 1,
			offerOvertime: true
		});
		this.renderer.setWorld(this.world);
		this.hud.setup(this.world, AUTO_ABILITIES.filter((id) => this.save.flags[`auto_${id}`]));
		this.hud.show(true);
		this.input.enabled = true;
		this.fx.newRound();
		this.tourOpened = null;
		const map = mapDef(cfg.mapId);
		const firstEver = this.save.stats.rounds === 0 && MAPS$1.every((m) => this.save.tour.bestPct[m.id] === 0);
		const steer = matchMedia("(pointer: coarse)").matches ? "👆 Drag anywhere to steer the spout" : "🖱️ Point where you want to go (or use WASD / arrows)";
		if (cfg.casual) {
			const next = nextTourMap(cfg.mapId);
			this.hud.banner("GO!", `${map.name} · Casual Tour`);
			if (firstEver) this.hud.hint(steer, 9);
			else this.hud.hint(next && !this.save.tour.maps[next.id] ? `🎯 Reach size ${map.goal + 1} to open ${next.name}` : "🏗️ No timer: build it all at your own pace", 6);
		} else if (firstEver) {
			this.hud.banner("BUILD!", "Steer over the green plots to build them");
			this.hud.hint(steer, 9);
		} else {
			this.hud.banner("GO!", map.name);
			if (this.save.stats.rounds === 1) this.hud.hint("Green plots fit! Too big? Build more to grow.", 5);
			else if (cfg.abilities.dash.level > 0 && this.save.stats.abilitiesUsed === 0) this.hud.hint("⚡ Press Space or tap the ability button to Dash", 6);
			else this.hud.hideHint();
		}
		this.audio.setAmbient(cfg.mapId);
		this.audio.setMusicMode("round");
	}
	/** Opens the pause menu mid-round; `silent` skips the click (tab hidden, GPU reset, other tab). */
	pause(silent = false) {
		const w = this.world;
		if (this.state !== "round" || this.pauseMenu || !w || !w.running || this.frozen()) return;
		this.input.enabled = false;
		this.input.reset();
		if (!silent) this.audio.click();
		this.audio.setMusicMode("paused");
		this.pauseMenu = showPause({
			timeLeft: w.timeLeft,
			cash: w.cash,
			mapName: mapDef(w.cfg.mapId).name,
			tour: w.cfg.casual ? {
				played: w.time,
				percent: w.percentEaten
			} : null,
			onSettings: () => this.openSettings(),
			onQuit: () => {
				if (this.world === w && w.running) w.endNow();
			}
		}, () => this.resume());
	}
	resume() {
		const menu = this.pauseMenu;
		if (!menu) return;
		this.pauseMenu = null;
		menu.close();
		if (this.state === "round") {
			this.input.enabled = true;
			this.audio.setMusicMode("round");
		}
	}
	/** The round's `end` event. A failed end-of-round would leave the game stuck without a results screen. */
	onRoundEnd() {
		if (this.state !== "round") return;
		try {
			this.endRound();
		} catch (err) {
			console.error(err);
			this.crash(err);
		}
	}
	endRound() {
		const w = this.world;
		this.setState("results");
		this.input.enabled = false;
		this.input.reset();
		if (w.cfg.casual) {
			const r = settleTour(this.save, summarizeRound(w));
			this.persist(true);
			const next = nextTourMap(w.cfg.mapId);
			const then = (go) => r.finished || r.perfect ? () => this.fx.tourComplete(r.perfect, go) : go;
			const onNext = next && this.save.tour.maps[next.id] ? then(() => this.startTour(next.id)) : null;
			this.fx.showTourResults(w, r, this.tourOpened ?? r.opened, then(() => this.enterHub()), onNext);
			return;
		}
		const r = settleRound(this.save, summarizeRound(w));
		this.fx.mapsUnlocked(r.unlockedMaps);
		this.grantAchievements();
		this.persist(true);
		const bonus = r.total > 0 ? () => this.bonusBite(r.total) : null;
		this.fx.showRoundResults(w, r, () => this.enterHub(), bonus);
	}
	/**
	* The next frame is requested before this one runs, so one exception cannot stop the loop. A
	* frame that keeps failing stops the game with an error screen instead of a silent freeze.
	*/
	frame(now) {
		if (this.crashed || this.destroyed) return;
		this.raf = requestAnimationFrame((t) => this.frame(t));
		try {
			this.tick(now);
			this.failedFrames = 0;
		} catch (err) {
			console.error(err);
			if (++this.failedFrames >= MAX_FAILED_FRAMES) this.crash(err);
		}
	}
	crash(err) {
		this.crashed = true;
		let saved = false;
		try {
			this.persist(true);
			saved = true;
		} catch (e) {
			console.error(e);
		}
		try {
			this.audio.setHidden(true);
		} catch (e) {
			console.error(e);
		}
		const progress = saved ? "Your progress is saved." : "Your latest progress could not be saved.";
		showFatal("Spout Town hit a problem", `The game stopped because of an error: ${err instanceof Error ? err.message : String(err)}. ${progress}`, [{
			label: "Reload",
			onClick: () => location.reload()
		}]);
	}
	tick(now) {
		this.input.pollGamepad();
		const realDt = Math.min(.1, Math.max(0, (now - this.last) / 1e3));
		this.last = now;
		const paused = this.frozen();
		const timeScale = this.fx.timeScale(realDt, paused);
		const dt = paused ? 0 : realDt * timeScale;
		const s = this.save;
		if (!paused) s.stats.playSeconds += realDt;
		const w = this.world;
		if (w && !paused) {
			if (this.state === "round") w.input = this.input.vector();
			else if (this.state === "hub") w.input = this.bot.steer(w, dt);
			const steps = Math.min(8, Math.max(1, Math.ceil(dt / .034)));
			for (let i = 0; i < steps; i++) w.step(dt / steps);
			try {
				this.fx.handleEvents(w);
			} finally {
				w.events.length = 0;
			}
			if (this.state === "round") {
				for (const id of AUTO_ABILITIES) if (s.flags[`auto_${id}`] && w.abilityReady(id)) this.useAbility(id);
			}
			if (this.state === "round" && w.cfg.casual) this.noteTourGoal(w);
			if (w.awaitingOvertime) this.askOvertime(w);
			if (this.state === "hub") {
				this.hubRestart += dt;
				if (w.percentEaten > .35 && this.hubRestart > 45 || this.hubRestart > 240) this.startDemo();
			}
		}
		this.renderer.noteFrame(realDt);
		this.renderer.render(paused ? 0 : realDt * timeScale, this.world, this.state === "hub" ? "hub" : "round");
		if (w && this.state !== "hub") {
			this.hud.update(w, paused ? 0 : realDt);
			const cv = this.renderer.renderer.domElement;
			this.hud.updatePlotHelp(w, this.renderer.objects.marks, this.renderer.camera, cv.clientWidth, cv.clientHeight);
		}
		this.hub.update(realDt);
		this.audio.endFrame();
		this.saveTimer += realDt;
		if (this.saveTimer >= 20) {
			this.saveTimer = 0;
			this.persist();
			this.grantAchievements();
		}
	}
	/** Opens the next Tour map the moment the round reaches the goal, so leaving the tab keeps it. */
	noteTourGoal(w) {
		const opened = openNextTourMap(this.save, w.cfg.mapId, w.main.level);
		if (!opened) return;
		this.tourOpened = opened;
		this.fx.tourOpened(opened);
		this.persist();
	}
	/**
	* Gamepad buttons. Dialogs: A presses the focused button, B or Start closes (like Esc). Hub: A or
	* Start plays. Round: A / RB Dash, X / LB Vortex, Y / RT Mega Mouth, Start pauses.
	*/
	onPadButton(b) {
		if (this.frozenByPage()) return;
		if (anyModalOpen()) {
			if (b === PAD.a) activateFocused();
			else if (b === PAD.b || b === PAD.start) document.dispatchEvent(new KeyboardEvent("keydown", {
				key: "Escape",
				bubbles: true
			}));
			return;
		}
		if (this.state === "hub" && (b === PAD.a || b === PAD.start)) this.play();
		else if (this.state === "round") {
			if (b === PAD.start) this.pause();
			else if (b === PAD.a || b === PAD.rb) this.useAbility("dash");
			else if (b === PAD.x || b === PAD.lb) this.useAbility("vortex");
			else if (b === PAD.y || b === PAD.rt) this.useAbility("mega");
		}
	}
	useAbility(id) {
		if (this.state !== "round" || !this.world || this.frozen()) return;
		if (!this.world.useAbility(id) && this.world.cfg.abilities[id].level > 0) this.audio.deny();
	}
	afterPurchase(ok, structural = false) {
		if (ok) {
			this.audio.buy();
			this.grantAchievements();
			if (structural) this.hub.markDirty();
		} else this.audio.deny();
	}
	/**
	* A purchase that spends cash. It is tried on a copy of the save first (so nothing is asked when it could not be
	* bought), then the page asks its maths question; only a right answer buys it, a wrong one keeps the cash.
	*/
	buyGated(buy, done) {
		if (this.shopBusy || this.destroyed || this.frozen()) return;
		if (!buy(structuredClone(this.save))) {
			this.audio.deny();
			return;
		}
		this.shopBusy = true;
		this.hooks.ask("shop").catch(() => false).then((right) => {
			this.shopBusy = false;
			if (this.destroyed) return;
			if (!right) {
				this.audio.deny();
				toast("Not bought. Tap again for a new question.", "", { icon: "🤔" });
				return;
			}
			done(buy(this.save));
		});
	}
	/** `max`: buy every level the cash covers, for one maths question (hub addition, Buy max). */
	buyUpgrade(id, max = false) {
		const before = this.save.upgrades[id];
		const firstEver = Object.values(this.save.upgrades).every((v) => v === 0);
		let got = 0;
		this.buyGated((s) => {
			const n = buyUpgrade(s, id, max ? Math.max(1, maxAffordable(s, id).count) : 1);
			if (s === this.save) got = n;
			return n > 0;
		}, (ok) => this.afterPurchase(ok, firstEver || before + got >= upgradeDef(id).max));
	}
	/** `max` (Buy max, hub addition): buy every one the cash covers, for one maths question. */
	buyHelper(max = false) {
		this.buyGated((s) => repeatBuy(() => buyHelper(s), max), (ok) => this.afterPurchase(ok, true));
	}
	buyHelperLevel(max = false) {
		this.buyGated((s) => repeatBuy(() => buyHelperLevel(s), max), (ok) => this.afterPurchase(ok));
	}
	buyAbility(id, max = false) {
		const was = this.save.abilities[id];
		this.buyGated((s) => repeatBuy(() => buyAbility(s, id), max), (ok) => {
			this.afterPurchase(ok, was === 0);
			if (ok && was === 0) toast(`${abilityDef(id).name} unlocked!`, `Press ${abilityDef(id).key} during a round.`, { icon: abilityDef(id).icon });
		});
	}
	/** True while the simulation must stand still: the pause menu, the page's maths pop-up, or the overtime question. */
	frozen() {
		return this.pauseMenu !== null || this.frozenByPage();
	}
	frozenByPage() {
		return this.pageHold || this.world?.awaitingOvertime === true;
	}
	/** The timer ran out with something still to eat: the round waits for the answer to a maths question, once. */
	askOvertime(w) {
		if (this.overtimeAsked) return;
		this.overtimeAsked = true;
		this.input.reset();
		this.hooks.ask("overtime").catch(() => false).then((right) => {
			this.overtimeAsked = false;
			if (this.destroyed || this.world !== w) return;
			w.resolveOvertime(right);
			if (right) {
				this.audio.levelUp();
				this.hud.banner("Extra time! +10 s", "", "spt-small");
			}
		});
	}
	/** The results screen's Bonus bite: a right answer adds 25% of the round's cash. Resolves with the extra cash (0 if wrong). */
	async bonusBite(roundCash) {
		if (!await this.hooks.ask("bonus").catch(() => false) || this.destroyed) return 0;
		const extra = roundCash * .25;
		if (!(extra > 0)) return 0;
		earn(this.save, extra);
		this.audio.buy();
		this.grantAchievements();
		this.persist(true);
		return extra;
	}
	selectMap(id) {
		if (!this.save.maps[id] || this.state !== "hub") return;
		this.save.selectedMap = id;
		this.afterHubMapChange();
	}
	selectTourMap(id) {
		if (!this.save.tour.maps[id] || this.state !== "hub" || id === this.save.tour.selectedMap) return;
		this.save.tour.selectedMap = id;
		this.afterHubMapChange();
	}
	/** The Classic / Tour switch above PLAY. */
	setTourMode(on) {
		if (this.state !== "hub" || this.save.tour.active === on) return;
		this.save.tour.active = on;
		this.afterHubMapChange();
	}
	/** The map behind the hub follows what PLAY starts. */
	afterHubMapChange() {
		this.audio.click();
		this.startDemo();
		this.audio.setAmbient(this.hubMap());
		this.hub.markDirty();
	}
	buyDm(id, max = false) {
		this.afterPurchase(repeatBuy(() => buyDmUpgrade(this.save, id), max), true);
	}
	buySkin(id) {
		const sk = SKINS.find((s) => s.id === id);
		if (!sk || sk.achievement || this.save.skins.includes(id) || this.save.dm < sk.cost) {
			this.audio.deny();
			return;
		}
		this.save.dm -= sk.cost;
		this.save.skins.push(id);
		this.afterPurchase(true, true);
		this.equipSkin(id);
	}
	equipSkin(id) {
		if (!this.save.skins.includes(id)) return;
		this.save.skin = id;
		this.renderer.setSkin(this.currentSkin());
		this.audio.click();
		this.hub.markDirty();
	}
	prestige() {
		const preview = singularityPreview(this.save);
		if (preview.dm <= 0) {
			this.audio.deny();
			return;
		}
		singularityDialog(this.save, preview, () => this.doPrestige());
	}
	doPrestige() {
		this.save = applyPrestige(this.save);
		this.audio.singularity();
		this.fx.shake(1.5);
		this.grantAchievements();
		this.persist(true);
		this.fx.flash();
		this.hub.selectTab("singularity");
		this.enterHub();
	}
	grantAchievements() {
		for (const a of checkAchievements(this.save)) {
			this.audio.achievement();
			toast(`🏅 ${a.name}`, `${a.desc} (+2% cash)${a.skin ? " · new skin!" : ""}`, {
				icon: a.icon,
				kind: "spt-ach"
			});
			this.hub.markDirty();
		}
	}
	openSettings() {
		openSettingsDialog({
			save: () => this.save,
			onChange: () => {
				applySettings(this.save.settings, this.audio, this.renderer);
				this.hub.markDirty();
				this.persist();
			},
			replaceSave: (next) => this.replaceSave(next)
		});
	}
	/** The page's maths pop-up is open (or closed again): the clock and the keys stand still. */
	setPaused(on) {
		if (this.destroyed || this.pageHold === on) return;
		this.pageHold = on;
		setKeysPaused(on);
		if (on) this.input.reset();
	}
	setSound(on) {
		if (!this.destroyed) this.audio.setExternalSound(on);
	}
	/** Stops the loop, removes every listener, frees the graphics and sound and hands over the last save. */
	destroy() {
		if (this.destroyed) return;
		if (!this.crashed) this.persist(true);
		else this.store.flush();
		this.destroyed = true;
		cancelAnimationFrame(this.raf);
		for (const u of this.undo) u();
		this.undo.length = 0;
		this.resizer.disconnect();
		this.stopDialogKeys();
		this.input.destroy();
		this.pauseMenu = null;
		this.gpuNotice = null;
		this.audio.destroy();
		this.store.dispose();
		this.renderer.dispose();
		disposeThumbs();
		resetToasts();
		setUiRoots(null, null);
	}
};
/** Hub addition (Buy max): one buy, or (max) buy again until it fails. True if at least one was bought. */
function repeatBuy(buyOne, max) {
	if (!buyOne()) return false;
	if (max) for (let i = 0; i < 1e4 && buyOne(); i++);
	return true;
}
//#endregion
//#region src/games/spout/town/index.ts
/** three.js needs WebGL 2; checked up front so players get a message instead of a blank page. */
function hasWebGL2() {
	try {
		const gl = document.createElement("canvas").getContext("webgl2");
		gl?.getExtension("WEBGL_lose_context")?.loseContext();
		return gl !== null;
	} catch {
		return false;
	}
}
function startSpoutTown(container, savedText, hooks) {
	const root = document.createElement("div");
	root.className = "spt-root";
	const canvas = document.createElement("canvas");
	canvas.id = "spt-game";
	canvas.setAttribute("aria-label", "Spout Town game view");
	const ui = document.createElement("div");
	ui.id = "spt-ui";
	root.append(canvas, ui);
	container.appendChild(root);
	setUiRoots(root, ui);
	let game = null;
	let destroyed = false;
	if (!hasWebGL2()) showFatal("Spout Town can’t run on this device", "The game draws its 3D world with WebGL 2, which is switched off or not supported here. Try turning on hardware acceleration in the browser settings, or use a different browser.");
	else try {
		game = new Game(container, root, canvas, ui, savedText, hooks);
		game.start();
	} catch (err) {
		console.error(err);
		try {
			game?.destroy();
		} catch (e) {
			console.error(e);
		}
		game = null;
		setUiRoots(root, ui);
		showFatal("Spout Town could not start", `Something went wrong while loading the game: ${err instanceof Error ? err.message : String(err)}`);
	}
	return {
		destroy() {
			if (destroyed) return;
			destroyed = true;
			game?.destroy();
			setUiRoots(null, null);
			root.remove();
		},
		setPaused(paused) {
			if (!destroyed) game?.setPaused(paused);
		},
		setSound(on) {
			if (!destroyed) game?.setSound(on);
		}
	};
}
//#endregion
//#region src/games/spout/SpoutGame.tsx
/** The painted home card behind "Opening Spout Town…" (docs/spout-art/config.json), if it's painted yet. */
/** Pip the pūkeko, Tiny Town's painted guide (the same file, so the site keeps one copy), on Spout Town's welcome cards. */
var PIP = Object.values([pip_default])[0] ?? null;
var COVER = Object.values([spout_small_default])[0] ?? null;
var shown = (q) => ({
	id: q.slot,
	parts: q.parts,
	spoken: q.spoken,
	prompt: q.prompt,
	choices: q.choices,
	choiceLabels: q.choiceLabels,
	maxLength: q.maxLength,
	input: q.input,
	figure: q.figure
});
/** "6 × 7 = 42" from the question's parts, putting the answer where the question mark was. */
function factText(parts, answer) {
	if (!Number.isFinite(answer)) return "";
	return parts.some((p) => p.includes("?")) ? parts.map((p) => p.replace("?", String(answer))).join(" ") : `${parts.join(" ")} = ${answer}`;
}
/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
function SpoutGame({ backend, trial = false }) {
	const [status, setStatus] = (0, import_react.useState)({ kind: "loading" });
	const [asking, setAsking] = (0, import_react.useState)(null);
	const [answered, setAnswered] = (0, import_react.useState)(0);
	const [toast, setToast] = (0, import_react.useState)(null);
	const [guide, setGuide] = (0, import_react.useState)(null);
	const [help, setHelp] = (0, import_react.useState)(false);
	const [goals, setGoals] = (0, import_react.useState)(false);
	/** Goes up when a question closes after the server marked it, so the achievement pop-up and Trophy won line look again. */
	const [earnKey, setEarnKey] = (0, import_react.useState)(null);
	const marked = (0, import_react.useRef)(false);
	const { soundOn } = useSound();
	const stage = (0, import_react.useRef)(null);
	const town = (0, import_react.useRef)(null);
	const visit = (0, import_react.useRef)(null);
	const resolver = (0, import_react.useRef)(null);
	const version = (0, import_react.useRef)(0);
	const saving = (0, import_react.useRef)(Promise.resolve());
	/** Fresh tallies for the Goals list (the same numbers the achievements count). */
	const loadTallies = (0, import_react.useCallback)(async () => (await backend.load()).tallies ?? null, [backend]);
	const load = (0, import_react.useCallback)(async () => {
		setStatus({ kind: "loading" });
		try {
			const data = await backend.load();
			if (!data.enabled) return setStatus({ kind: "off" });
			version.current = data.version;
			visit.current = data.visit;
			setAnswered(data.visit?.answered ?? 0);
			setStatus({
				kind: "ready",
				data
			});
			if (!data.town && data.tallies.visits === 0) setGuide(0);
		} catch (e) {
			setStatus({
				kind: "failed",
				why: e instanceof SpoutError ? e.message : "Spout Town couldn’t be reached. Check the internet and try again."
			});
		}
	}, [backend]);
	(0, import_react.useEffect)(() => void load(), [load]);
	const flash = (0, import_react.useCallback)((text) => {
		setToast(text);
		window.setTimeout(() => setToast((t) => t === text ? null : t), 3500);
	}, []);
	const save = (0, import_react.useCallback)((state) => {
		saving.current = saving.current.then(async () => {
			for (let tries = 0; tries < 2; tries++) try {
				const r = await backend.save(version.current, state);
				version.current = r.version;
				if (r.ok) return;
			} catch {
				return;
			}
		});
	}, [backend]);
	const ask = (0, import_react.useCallback)(async (activity) => {
		let v = visit.current;
		try {
			if (!v || v.answered >= v.questions.length) {
				v = await backend.start();
				visit.current = v;
				setAnswered(v.answered);
			}
		} catch (e) {
			flash(e instanceof SpoutError ? e.message : "Spout Town couldn’t get a question. Try again in a moment.");
			return false;
		}
		const question = v.questions[v.answered];
		if (!question) return false;
		town.current?.setPaused(true);
		return new Promise((resolve) => {
			resolver.current = resolve;
			setAsking({
				activity,
				seed: v.seed,
				question
			});
		});
	}, [backend, flash]);
	const ready = status.kind === "ready" ? status.data : null;
	(0, import_react.useEffect)(() => {
		if (!ready || !stage.current) return;
		const savedText = typeof ready.town?.text === "string" ? ready.town.text : null;
		const startRound = async () => {
			try {
				return {
					ok: true,
					left: (await backend.round()).roundsLeft
				};
			} catch (e) {
				return {
					ok: false,
					left: e instanceof SpoutError && e.code === "turns" ? 0 : void 0,
					message: e instanceof SpoutError ? e.message : "Spout Town couldn’t be reached. Try again soon."
				};
			}
		};
		const handle = startSpoutTown(stage.current, savedText, {
			ask,
			save: (text) => save({ text }),
			startRound,
			roundsLeft: ready.roundsLeft ?? null
		});
		town.current = handle;
		return () => {
			handle.destroy();
			town.current = null;
		};
	}, [
		ready,
		ask,
		save,
		backend
	]);
	(0, import_react.useEffect)(() => town.current?.setSound(soundOn), [soundOn, ready]);
	(0, import_react.useEffect)(() => town.current?.setPaused(asking !== null || guide !== null || help || goals), [
		asking,
		guide,
		help,
		goals
	]);
	(0, import_react.useEffect)(() => () => stopSpeaking(), []);
	function finishAsk(right) {
		const resolve = resolver.current;
		resolver.current = null;
		setAsking(null);
		if (marked.current) {
			marked.current = false;
			setEarnKey((k) => (k ?? 0) + 1);
		}
		town.current?.setPaused(false);
		resolve?.(right);
	}
	async function mark(a, value, ms) {
		try {
			const r = await backend.answer(a.seed, a.question.slot, value, ms, a.activity);
			const v = visit.current;
			if (!r.again) marked.current = true;
			if (v && v.seed === a.seed && !r.again) {
				v.answered = a.question.slot + 1;
				setAnswered(v.answered);
			}
			if (r.finished) {
				visit.current = null;
				setAnswered(0);
				flash(visitDone(r.points));
				if (soundOn) speak(SAY_VISIT_DONE, VOICE_FOLDER);
			}
			return {
				correct: r.correct,
				fact: factText(a.question.parts, r.answer),
				boxBefore: 0,
				boxAfter: 0,
				answer: r.answer,
				...r.correct ? { reward: rewardLine(a.activity) } : {}
			};
		} catch (e) {
			if (e instanceof SpoutError && e.code === "ended") visit.current = null;
			return {
				correct: false,
				fact: "",
				boxBefore: 0,
				boxAfter: 0
			};
		}
	}
	const guideNext = () => {
		if (guide === null) return;
		if (guide >= GUIDE.length - 1) {
			setGuide(null);
			if (soundOn) speak(GUIDE_DONE, VOICE_FOLDER);
		} else setGuide(guide + 1);
	};
	(0, import_react.useEffect)(() => {
		if (guide !== null && soundOn) speak(GUIDE[guide].say, VOICE_FOLDER);
	}, [guide, soundOn]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "spg-window",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "spg-stage",
				ref: stage
			}),
			status.kind !== "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "spg-cover spg-cover--painted",
				style: COVER ? { backgroundImage: `url(${COVER})` } : void 0,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "spg-card",
					role: "status",
					children: [
						status.kind === "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Opening Spout Town…" }),
						status.kind === "off" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Your teacher has turned Spout Town off for now." }),
						status.kind === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: status.why }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "spg-hbtn spg-hbtn--main",
							onClick: () => void load(),
							children: "Try again"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							className: "spg-hbtn",
							href: "#/",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "⌂"
							}), " Back to the hub"]
						})
					]
				})
			}),
			ready && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "spg-top",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "spg-visit",
						"aria-label": visitLine(answered),
						children: [Array.from({ length: 5 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `spg-dot ${i < answered ? "spg-dot--done" : ""}`,
							"aria-hidden": "true"
						}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "spg-visit__words",
							children: visitLine(answered)
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {
						onHelp: () => setHelp(true),
						onGoals: () => setGoals(true)
					})]
				}),
				toast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "spg-toast",
					role: "status",
					children: toast
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["spout"],
					watch: earnKey,
					off: trial
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: ["spout"],
					watch: earnKey,
					off: trial
				})
			] }),
			asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: shown(asking.question),
				title: MOMENT_TITLE[asking.activity],
				note: MOMENT_LINE[asking.activity],
				spot: "spout",
				onSubmit: (value, ms) => mark(asking, value, ms),
				onDone: (res) => finishAsk(res.correct)
			}),
			guide !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "spg-cover spg-cover--soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "spg-card spg-guide",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "spg-guide-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "spg-guide__count",
							children: [
								guide + 1,
								" of ",
								GUIDE.length
							]
						}),
						PIP && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							className: "spg-guide__pip",
							src: PIP,
							alt: "Pip the pūkeko"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "spg-guide-title",
							children: GUIDE[guide].title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: GUIDE[guide].say }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "spg-card__btns",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "spg-hbtn",
									onClick: () => speak(GUIDE[guide].say, "voice/spout/"),
									children: "Hear it"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "spg-hbtn",
									onClick: () => setGuide(null),
									children: "Skip"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "spg-hbtn spg-hbtn--main",
									onClick: guideNext,
									autoFocus: true,
									children: guide >= GUIDE.length - 1 ? "Let’s go!" : "Next"
								})
							]
						})
					]
				})
			}),
			goals && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Goals, {
				load: loadTallies,
				onClose: () => setGoals(false)
			}),
			help && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "spg-cover spg-cover--soft",
				onClick: () => setHelp(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "spg-card spg-help",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "spg-help-title",
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "spg-help-title",
							children: "How to play"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: HOW_TO_PLAY.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "spg-say",
							onClick: () => speak(line, "voice/spout/"),
							"aria-label": "Hear it",
							children: "🔈"
						}), line] }, line)) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "spg-card__btns",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "spg-hbtn",
								onClick: () => {
									setHelp(false);
									setGuide(0);
								},
								children: "Replay the guide"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "spg-hbtn spg-hbtn--main",
								onClick: () => setHelp(false),
								autoFocus: true,
								children: "Close"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "spg-credit",
							children: "Based on Snack Hole by SamadiPour (MIT licence), github.com/SamadiPour/snack-hole-game, played in reverse. Its music is free (CC0) from OpenGameArt: OwlishMedia, Memoraphile, Joth, Ruskerdax, Of Far Different Nature, MintoDog and Synth-thetic."
						})
					]
				})
			})
		]
	});
}
function rewardLine(activity) {
	switch (activity) {
		case "overtime": return "Extra time! Keep building.";
		case "bonus": return "Rent collected!";
		case "shop": return "Bought!";
	}
}
//#endregion
//#region src/games/spout/SpoutPlay.tsx
/** Spout Town in the hub, on the school's `spout` server function (src/data/spout.ts). */
function SpoutPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpoutGame, { backend: liveSpout });
}
//#endregion
export { SpoutPlay };

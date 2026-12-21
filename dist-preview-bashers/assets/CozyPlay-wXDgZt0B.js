import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { Cl as CozyError, Sl as liveCozy, Tl as MOMENT_TITLE, wl as MOMENT_LINE } from "./registry-CrLE76EO.js";
import { t as sharedAudio } from "./audio-ZrG5zczU.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { t as MusicButton } from "./GameMusic-D725CURl.js";
import { In as QuestionModal, u as three_module_exports } from "./index-BBKM3kX_.js";
//#region src/games/cozy/words.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Every fixed line Cozy Island shows and Bella can say (docs/COZY-PLAN.md): the welcome guide, the visit lines and How to
* play (its numbers read from shared/cozy/config.ts). The screens use these words and voiceLines.ts builds the clip list
* from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here (the question
* pop-up has its own Hear it).
*/
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/cozy/";
/** The welcome guide, one card at a time (first visit, and again from How to play). */
var GUIDE = [
	{
		title: "Welcome to Cozy Island!",
		say: "Welcome to Cozy Island! This is Mochi the cat. Tap a glowing spot to try something."
	},
	{
		title: "Maths moments",
		say: "When a fish bites, a plant is ripe, a dish is cooking or a bird lands, answer a maths question."
	},
	{
		title: "Right answers",
		say: "A right answer lands the fish, picks the plant, finishes the dish or snaps the photo."
	},
	{
		title: "Take a break",
		say: "Tea and the sunset are calm breaks. There is no maths there, just breathe and rest."
	}
];
var GUIDE_DONE = "Have fun on the island!";
var SAY_VISIT_DONE = "Visit finished! Well done.";
/** The visit line on the top bar. */
var visitLine = (answered) => `Visit: ${answered} of 6`;
var visitDone = (points) => `Visit finished! +${points} points`;
var HOW_TO_PLAY = [
	"Tap a glowing spot on the island (or the buttons) to go fishing, gardening, birdwatching or cooking.",
	"Fishing: tap to cast, wait for a real bite, then reel it in. Answer the maths question to land your fish.",
	"Garden: plant a seed and water it. Plants keep growing while you are away. Answer to pick a ripe one.",
	"Birds: tap a bird when it lands. Answer to take its photo for your journal.",
	"Campfire: cook a dish from fish and plants you have. Answer to finish it.",
	"A wrong answer shows the right one. Your food stays safe, so you can try again.",
	`A visit is 6 maths moments. Finish one for 2 points, plus 1 for each right answer.`,
	"Tea and the sunset are calm breaks with no maths. Pet Mochi whenever you like!"
];
//#endregion
//#region src/games/cozy/Goals.tsx
/**
* Cozy Island's Goals list (James, 18 Dec 2026 NZ: "an in-game achievement list to guide players on what they can do"):
* every achievement and the trophy with how far along the pupil is and what to do, plus the island's own collections.
* Progress comes from the server's tallies (the same numbers the achievements are counted from) and the island's journals.
*/
var import_jsx_runtime = require_jsx_runtime();
/** The same goals as the migrations (20261218012309_cozy.sql achievements, 20261218061309_cozy_trophy.sql trophy). */
var GOALS = [
	{
		emoji: "🏝️",
		name: "Island Visitor",
		how: "Finish your first visit (answer all 6 questions).",
		measure: "visits",
		goal: 1
	},
	{
		emoji: "🎣",
		name: "First Catch",
		how: "Go fishing at the dock and land your first fish.",
		measure: "fish",
		goal: 1
	},
	{
		emoji: "🌻",
		name: "Green Thumb",
		how: "Plant seeds in the garden, water them, then pick 10 plants.",
		measure: "garden",
		goal: 10
	},
	{
		emoji: "🍲",
		name: "Campfire Cook",
		how: "Cook 10 dishes at the campfire with what you catch and grow.",
		measure: "cook",
		goal: 10
	},
	{
		emoji: "🐦",
		name: "Bird Spotter",
		how: "Sit by the bird feeder and snap 12 bird photos.",
		measure: "bird",
		goal: 12
	},
	{
		emoji: "🛶",
		name: "Island Regular",
		how: "Finish 25 visits.",
		measure: "visits",
		goal: 25
	},
	{
		emoji: "🐱",
		name: "Mochi’s Friend",
		how: "Visit the island on 10 different days.",
		measure: "days",
		goal: 10
	},
	{
		emoji: "🐟",
		name: "Master Angler",
		how: "Land 50 fish.",
		measure: "fish",
		goal: 50
	},
	{
		emoji: "🏆",
		name: "Cozy Island Cup (trophy)",
		how: "Finish a visit on 20 different days.",
		measure: "days",
		goal: 20,
		trophy: true
	}
];
var COLLECTIONS = [
	{
		key: "fish",
		emoji: "🐠",
		name: "Fish journal",
		how: "Different fish bite in different seasons and at night."
	},
	{
		key: "birds",
		emoji: "📷",
		name: "Bird journal",
		how: "New birds visit the feeder at different times."
	},
	{
		key: "plants",
		emoji: "🌱",
		name: "Garden",
		how: "Grow every kind of seed. Some only grow in one season."
	},
	{
		key: "dishes",
		emoji: "📖",
		name: "Cookbook",
		how: "Cook every recipe. Each one needs different food."
	}
];
function Goals({ load, collections, onClose }) {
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
		className: "ci-cover ci-cover--soft",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ci-card ci-goals",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "ci-goals-title",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "ci-goals-title",
					children: "Goals"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "ci-goals__sub",
					children: "Things to do on Cozy Island. Every fish, harvest, dish and bird photo needs one maths answer."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "ci-goals__list",
					children: GOALS.map((g) => {
						const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
						const done = !!tallies && have >= g.goal;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: `ci-goal${done ? " ci-goal--done" : ""}${g.trophy ? " ci-goal--trophy" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ci-goal__emoji",
									"aria-hidden": "true",
									children: done ? "✅" : g.emoji
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "ci-goal__words",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: g.name }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: g.how }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "ci-goal__bar",
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${have / g.goal * 100}%` } })
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ci-goal__count",
									children: tallies ? `${have}/${g.goal}` : "…"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ci-say",
									onClick: () => speak(`${g.name}. ${g.how}`, VOICE_FOLDER),
									"aria-label": `Hear: ${g.name}`,
									children: "🔈"
								})
							]
						}, g.name);
					})
				}),
				collections && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Collect them all" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "ci-goals__list",
					children: COLLECTIONS.map((c) => {
						const [have, all] = collections[c.key];
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: `ci-goal${have >= all ? " ci-goal--done" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ci-goal__emoji",
									"aria-hidden": "true",
									children: have >= all ? "✅" : c.emoji
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "ci-goal__words",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: c.name }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: c.how }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "ci-goal__bar",
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${have / all * 100}%` } })
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ci-goal__count",
									children: `${have}/${all}`
								})
							]
						}, c.key);
					})
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "ci-card__btns",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "ci-hbtn ci-hbtn--main",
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
//#region src/games/cozy/HubButtons.tsx
/**
* Cozy Island fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to the
* hub, How to play and the sound switch sit on the island instead (top right: the island's own menu is top left).
*/
function HubButtons({ onHelp, onGoals }) {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "ci-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "ci-hbtn",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ci-hbtn__word",
					children: "Hub"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "ci-hbtn",
				onClick: onGoals,
				"aria-label": "Goals",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "🏆"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ci-hbtn__word",
					"aria-hidden": "true",
					children: "Goals"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "ci-hbtn",
				onClick: onHelp,
				"aria-label": "How to play",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: "ci-hbtn__icon",
					children: "?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ci-hbtn__word",
					"aria-hidden": "true",
					children: "How to play"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "ci-hbtn",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ci-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MusicButton, { className: "ci-hbtn" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "ci-hbtn" })
		]
	});
}
//#endregion
//#region src/games/cozy/art/birds/barn-owl.webp?url
var barn_owl_default = new URL("barn-owl-Dr3JVEaA.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/birds/barn-swallow.webp?url
var barn_swallow_default = new URL("barn-swallow-4Sg0hcFG.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/birds/blue-jay.webp?url
var blue_jay_default = new URL("blue-jay-BSYOnf7y.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/birds/blue-tit.webp?url
var blue_tit_default = new URL("blue-tit-CL9uDvO5.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/birds/cardinal.webp?url
var cardinal_default = new URL("cardinal-bFpAXr3J.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/birds/goldfinch.webp?url
var goldfinch_default = new URL("goldfinch-CHzUdS-x.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/birds/hummingbird.webp?url
var hummingbird_default = new URL("hummingbird-BDVTMvyG.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/birds/kingfisher.webp?url
var kingfisher_default = new URL("kingfisher-BvXqxPBZ.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/birds/robin.webp?url
var robin_default = new URL("robin-BYEviluW.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/birds/snow-bunting.webp?url
var snow_bunting_default = new URL("snow-bunting-BI9oypmb.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/birds/sparrow.webp?url
var sparrow_default = new URL("sparrow-DT8aEZOR.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/birds/waxwing.webp?url
var waxwing_default = new URL("waxwing-BAqQ9sKc.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/dishes/campfire-grilled-fish.webp?url
var campfire_grilled_fish_default = new URL("campfire-grilled-fish-Rz-jrDdu.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/dishes/cedar-plank-salmon.webp?url
var cedar_plank_salmon_default = new URL("cedar-plank-salmon-BTU2ORGV.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/dishes/fish-treat-for-mochi.webp?url
var fish_treat_for_mochi_default = new URL("fish-treat-for-mochi-_FPFPT-h.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/dishes/grilled-watermelon-skewers.webp?url
var grilled_watermelon_skewers_default = new URL("grilled-watermelon-skewers-kUdFhVcT.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/dishes/pumpkin-soup.webp?url
var pumpkin_soup_default = new URL("pumpkin-soup-BMdSLxfo.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/dishes/skillet-strawberry-cake.webp?url
var skillet_strawberry_cake_default = new URL("skillet-strawberry-cake-B1Pp3YGr.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/dishes/toasted-sunflower-seeds.webp?url
var toasted_sunflower_seeds_default = new URL("toasted-sunflower-seeds-CKS-bgiw.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/dishes/tomato-fish-stew.webp?url
var tomato_fish_stew_default = new URL("tomato-fish-stew-CgjepLaw.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/fish/arctic-char.webp?url
var arctic_char_default = new URL("arctic-char-DRtaUhMp.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/fish/aurora-koi.webp?url
var aurora_koi_default = new URL("aurora-koi-CXaxhHLB.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/fish/bluegill.webp?url
var bluegill_default = new URL("bluegill-D91YYRRc.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/fish/brown-trout.webp?url
var brown_trout_default = new URL("brown-trout-DqV4Vypk.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/fish/burbot.webp?url
var burbot_default = new URL("burbot-DQ3xoGo9.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/fish/catfish.webp?url
var catfish_default = new URL("catfish-BSRgisco.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/fish/cherry-salmon.webp?url
var cherry_salmon_default = new URL("cherry-salmon-B-ptxUSZ.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/fish/common-carp.webp?url
var common_carp_default = new URL("common-carp-aQf1d3Oe.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/fish/crappie.webp?url
var crappie_default = new URL("crappie-DQZhWYe2.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/fish/golden-koi.webp?url
var golden_koi_default = new URL("golden-koi-BxuVRuCT.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/fish/golden-trout.webp?url
var golden_trout_default = new URL("golden-trout-CjVI47qY.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/fish/largemouth-bass.webp?url
var largemouth_bass_default = new URL("largemouth-bass-Ca8vfUdm.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/fish/mahi-mahi.webp?url
var mahi_mahi_default = new URL("mahi-mahi-CNvRKHbc.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/fish/northern-pike.webp?url
var northern_pike_default = new URL("northern-pike-BBExZiKI.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/fish/perch.webp?url
var perch_default = new URL("perch-DXrp_We-.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/fish/pufferfish.webp?url
var pufferfish_default = new URL("pufferfish-D6dqO6xH.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/fish/rainbow-trout.webp?url
var rainbow_trout_default = new URL("rainbow-trout-DJ-laAYb.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/fish/smelt.webp?url
var smelt_default = new URL("smelt-zqrXtov9.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/fish/sockeye-salmon.webp?url
var sockeye_salmon_default = new URL("sockeye-salmon-BpqsMNfD.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/fish/sturgeon.webp?url
var sturgeon_default = new URL("sturgeon-PG2_tSX5.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/fish/whitefish.webp?url
var whitefish_default = new URL("whitefish-BjlB0l39.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/plants/daisy.webp?url
var daisy_default = new URL("daisy-CRkRcIh7.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/plants/moonflower.webp?url
var moonflower_default = new URL("moonflower-x77EIRKx.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/plants/pumpkin.webp?url
var pumpkin_default = new URL("pumpkin-Cr0Ol2Ny.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/plants/snowdrop.webp?url
var snowdrop_default = new URL("snowdrop-CEV9f7uk.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/plants/strawberry.webp?url
var strawberry_default = new URL("strawberry-Da6LIXGV.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/plants/sunflower.webp?url
var sunflower_default = new URL("sunflower-C4cvP9By.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/plants/tomato.webp?url
var tomato_default = new URL("tomato-DGU5xLPw.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/plants/tulip.webp?url
var tulip_default = new URL("tulip-BorpnWQV.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/plants/watermelon.webp?url
var watermelon_default = new URL("watermelon-C4W9C5rs.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/scenes/cover-800.webp?url
var cover_800_default = new URL("cover-800-BYFmYokm.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/scenes/cover.webp?url
var cover_default = new URL("cover-Cvyt9iP5.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/island/art.ts
var FILES$2 = /* #__PURE__ */ Object.assign({
	"../art/birds/barn-owl.webp": barn_owl_default,
	"../art/birds/barn-swallow.webp": barn_swallow_default,
	"../art/birds/blue-jay.webp": blue_jay_default,
	"../art/birds/blue-tit.webp": blue_tit_default,
	"../art/birds/cardinal.webp": cardinal_default,
	"../art/birds/goldfinch.webp": goldfinch_default,
	"../art/birds/hummingbird.webp": hummingbird_default,
	"../art/birds/kingfisher.webp": kingfisher_default,
	"../art/birds/robin.webp": robin_default,
	"../art/birds/snow-bunting.webp": snow_bunting_default,
	"../art/birds/sparrow.webp": sparrow_default,
	"../art/birds/waxwing.webp": waxwing_default,
	"../art/dishes/campfire-grilled-fish.webp": campfire_grilled_fish_default,
	"../art/dishes/cedar-plank-salmon.webp": cedar_plank_salmon_default,
	"../art/dishes/fish-treat-for-mochi.webp": fish_treat_for_mochi_default,
	"../art/dishes/grilled-watermelon-skewers.webp": grilled_watermelon_skewers_default,
	"../art/dishes/pumpkin-soup.webp": pumpkin_soup_default,
	"../art/dishes/skillet-strawberry-cake.webp": skillet_strawberry_cake_default,
	"../art/dishes/toasted-sunflower-seeds.webp": toasted_sunflower_seeds_default,
	"../art/dishes/tomato-fish-stew.webp": tomato_fish_stew_default,
	"../art/fish/arctic-char.webp": arctic_char_default,
	"../art/fish/aurora-koi.webp": aurora_koi_default,
	"../art/fish/bluegill.webp": bluegill_default,
	"../art/fish/brown-trout.webp": brown_trout_default,
	"../art/fish/burbot.webp": burbot_default,
	"../art/fish/catfish.webp": catfish_default,
	"../art/fish/cherry-salmon.webp": cherry_salmon_default,
	"../art/fish/common-carp.webp": common_carp_default,
	"../art/fish/crappie.webp": crappie_default,
	"../art/fish/golden-koi.webp": golden_koi_default,
	"../art/fish/golden-trout.webp": golden_trout_default,
	"../art/fish/largemouth-bass.webp": largemouth_bass_default,
	"../art/fish/mahi-mahi.webp": mahi_mahi_default,
	"../art/fish/northern-pike.webp": northern_pike_default,
	"../art/fish/perch.webp": perch_default,
	"../art/fish/pufferfish.webp": pufferfish_default,
	"../art/fish/rainbow-trout.webp": rainbow_trout_default,
	"../art/fish/smelt.webp": smelt_default,
	"../art/fish/sockeye-salmon.webp": sockeye_salmon_default,
	"../art/fish/sturgeon.webp": sturgeon_default,
	"../art/fish/whitefish.webp": whitefish_default,
	"../art/plants/daisy.webp": daisy_default,
	"../art/plants/moonflower.webp": moonflower_default,
	"../art/plants/pumpkin.webp": pumpkin_default,
	"../art/plants/snowdrop.webp": snowdrop_default,
	"../art/plants/strawberry.webp": strawberry_default,
	"../art/plants/sunflower.webp": sunflower_default,
	"../art/plants/tomato.webp": tomato_default,
	"../art/plants/tulip.webp": tulip_default,
	"../art/plants/watermelon.webp": watermelon_default,
	"../art/scenes/cover-800.webp": cover_800_default,
	"../art/scenes/cover.webp": cover_default
});
var artSlug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
function islandPicture(folder, name) {
	return FILES$2[`../art/${folder}/${artSlug(name)}.webp`] ?? null;
}
/** A small round picture for a journal row or toast; `unknown` shows it as a dark shape (not found yet). */
function pictureEl(folder, name, unknown = false) {
	const url = islandPicture(folder, name);
	if (!url) return null;
	const img = document.createElement("img");
	img.src = url;
	img.alt = "";
	img.decoding = "async";
	img.loading = "lazy";
	img.className = "ci-pic" + (unknown ? " ci-pic--unknown" : "");
	return img;
}
//#endregion
//#region src/games/cozy/island/activities.ts
function installActivities(Cozy, THREE) {
	const ui = Cozy.ui;
	const sound = Cozy.sound;
	const progress = Cozy.progress;
	const SEEDS = [
		{
			id: "daisy",
			name: "Daisy",
			color: "#FFF8E8",
			minutes: 5,
			size: .16
		},
		{
			id: "tulip",
			name: "Tulip",
			color: "#F4809E",
			minutes: 15,
			size: .16
		},
		{
			id: "tomato",
			name: "Tomato",
			color: "#E5402F",
			minutes: 25,
			size: .14
		},
		{
			id: "sunflower",
			name: "Sunflower",
			color: "#FFD23F",
			minutes: 50,
			size: .24
		},
		{
			id: "moonflower",
			name: "Moonflower",
			color: "#BFD9FF",
			minutes: 90,
			size: .2
		},
		{
			id: "strawberry",
			name: "Strawberry",
			color: "#E8434F",
			minutes: 20,
			size: .14,
			season: "spring"
		},
		{
			id: "watermelon",
			name: "Watermelon",
			color: "#5DAA4F",
			minutes: 40,
			size: .26,
			season: "summer"
		},
		{
			id: "pumpkin",
			name: "Pumpkin",
			color: "#E8862F",
			minutes: 45,
			size: .28,
			season: "autumn"
		},
		{
			id: "snowdrop",
			name: "Snowdrop",
			color: "#F4F8FF",
			minutes: 10,
			size: .14,
			season: "winter"
		}
	];
	function seedById(id) {
		return SEEDS.find((seed) => seed.id === id) || null;
	}
	function availableSeeds() {
		const season = Cozy.season.current();
		return SEEDS.filter((seed) => seed.season === season).concat(SEEDS.filter((seed) => !seed.season));
	}
	function formatMinutes(minutes) {
		return minutes < 60 ? `${Math.max(1, Math.round(minutes))} min` : `${(minutes / 60).toFixed(1).replace(".0", "")} h`;
	}
	/** A little label that floats over a spot in the 3D island (planting, chopping …). `place(null)` hides it. */
	function floatTag(game, extraClass) {
		const tag = document.createElement("div");
		tag.className = `ci-bed-tag ${extraClass || ""}`;
		tag.setAttribute("aria-hidden", "true");
		ui.root.appendChild(tag);
		const v = new THREE.Vector3();
		let shown = "";
		return { place(position, text, lift = .8) {
			let show = !!position && !Cozy.paused && !Cozy.asking;
			if (show) {
				v.copy(position);
				v.y += lift;
				v.project(game.world.camera);
				show = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
			}
			tag.classList.toggle("ci-on", show);
			if (!show) return;
			const canvas = game.world.renderer.domElement;
			tag.style.transform = `translate(${(v.x + 1) / 2 * canvas.clientWidth}px, ${(1 - v.y) / 2 * canvas.clientHeight}px) translate(-50%, -100%)`;
			if (text !== shown) {
				shown = text;
				tag.textContent = text;
			}
		} };
	}
	/** Real-time plant growth (keeps growing while the tab is closed). Water at planting + once around halfway. */
	class PlotModel {
		constructor(storageKey) {
			this.key = storageKey;
			const saved = storageKey ? Cozy.store.get(storageKey, null) : null;
			this.seedId = saved ? saved.seedId : "";
			this.grownMs = saved ? saved.grownMs : 0;
			this.lastTick = saved ? saved.lastTick : 0;
			this.waterEnds = saved ? saved.waterEnds : 0;
		}
		get seed() {
			return seedById(this.seedId);
		}
		totalMs() {
			const seed = this.seed;
			return seed ? seed.minutes * 6e4 : 1;
		}
		projected(now) {
			if (!this.seed) return 0;
			const growEnd = Math.min(now, this.waterEnds);
			return this.grownMs + Math.max(0, growEnd - this.lastTick);
		}
		stage(now) {
			if (!this.seed) return "empty";
			if (this.projected(now) >= this.totalMs()) return "bloomed";
			return now >= this.waterEnds ? "thirsty" : "growing";
		}
		growth(now) {
			return this.seed ? Math.min(1, this.projected(now) / this.totalMs()) : 0;
		}
		minutesLeft(now) {
			return Math.max(0, (this.totalMs() - this.projected(now)) / 6e4);
		}
		plant(seedId, now) {
			this.seedId = seedId;
			this.grownMs = 0;
			this.lastTick = now;
			this.waterEnds = 0;
			this.save();
		}
		water(now) {
			this.grownMs = this.projected(now);
			this.lastTick = now;
			this.waterEnds = now + this.totalMs() * .55;
			this.save();
		}
		harvest() {
			const seed = this.seed;
			this.seedId = "";
			this.grownMs = 0;
			this.waterEnds = 0;
			this.save();
			return seed;
		}
		save() {
			if (this.key) Cozy.store.set(this.key, {
				seedId: this.seedId,
				grownMs: this.grownMs,
				lastTick: this.lastTick,
				waterEnds: this.waterEnds
			});
		}
	}
	/** Plant-bed interaction for the garden. */
	class BedSet {
		constructor(game, positions, keyPrefix, phaseOffset) {
			this.game = game;
			this.beds = positions.map((position, i) => ({
				model: new PlotModel(`${keyPrefix}.${i}`),
				visual: new Cozy.world.PlantVisual(game.world.scene, position, phaseOffset + i * 1.7),
				shownSeed: null
			}));
			this.selectedSeed = 0;
			this.wateringProgress = 0;
			this.dripTimer = 0;
			this.hovered = null;
			this.clock = () => Date.now();
			this.labelsOn = false;
			for (const bed of this.beds) {
				const tag = document.createElement("div");
				tag.className = "ci-bed-tag";
				tag.setAttribute("aria-hidden", "true");
				ui.root.appendChild(tag);
				bed.tag = tag;
				bed.tagText = "";
				bed.tagSeed = null;
			}
		}
		/** Shows the floating labels while `on` (the garden is open, or the camera is near the beds). */
		updateLabels(on) {
			const camera = this.game.world.camera;
			const canvas = this.game.world.renderer.domElement;
			const w = canvas.clientWidth;
			const h = canvas.clientHeight;
			const now = this.clock();
			const v = new THREE.Vector3();
			for (const bed of this.beds) {
				const seed = bed.model.seed;
				let show = on && !!seed && !Cozy.paused && !Cozy.asking;
				if (show) {
					v.copy(bed.visual.root.position);
					v.y += .95;
					v.project(camera);
					show = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
				}
				bed.tag.classList.toggle("ci-on", show);
				if (!show) continue;
				bed.tag.style.transform = `translate(${(v.x + 1) / 2 * w}px, ${(1 - v.y) / 2 * h}px) translate(-50%, -100%)`;
				const stage = bed.model.stage(now);
				const text = stage === "bloomed" ? `${seed.name} is ready to pick!` : stage === "thirsty" ? bed.model.growth(now) < .01 ? `${seed.name} · hold to water` : `${seed.name} · thirsty, hold to water` : `${seed.name} · ${formatMinutes(bed.model.minutesLeft(now))} left`;
				if (text !== bed.tagText || bed.tagSeed !== seed.id) {
					bed.tagText = text;
					bed.tagSeed = seed.id;
					bed.tag.className = `ci-bed-tag ci-on ci-bed-tag--${stage}`;
					bed.tag.textContent = "";
					const pic = pictureEl("plants", seed.name);
					if (pic) bed.tag.appendChild(pic);
					const words = document.createElement("span");
					words.textContent = text;
					bed.tag.appendChild(words);
					if (stage === "growing") {
						const bar = document.createElement("span");
						bar.className = "ci-bed-bar";
						bar.appendChild(document.createElement("span"));
						bed.tag.appendChild(bar);
					}
				}
				const fill = bed.tag.querySelector(".ci-bed-bar > span");
				if (fill) fill.style.width = `${Math.round(bed.model.growth(now) * 100)}%`;
			}
		}
		currentSeed() {
			const seeds = availableSeeds();
			return seeds[(this.selectedSeed % seeds.length + seeds.length) % seeds.length];
		}
		hitObjects() {
			return this.beds.map((bed) => bed.visual.hit);
		}
		updateVisuals(time) {
			const now = this.clock();
			for (const bed of this.beds) {
				const seed = bed.model.seed;
				if (bed.shownSeed !== bed.model.seedId) {
					bed.shownSeed = bed.model.seedId;
					bed.visual.setPlant(!!seed, seed ? seed.color : null, seed ? seed.size : 0);
				}
				bed.visual.update(bed.model.growth(now), bed.model.stage(now) === "thirsty", time);
			}
		}
		/** Returns true if something under the pointer was handled. */
		interact(dt, canPlant, canHarvest, canWater = true) {
			const input = this.game.input;
			const seedCount = availableSeeds().length;
			if (input.pressed("KeyQ")) {
				this.selectedSeed = (this.selectedSeed + seedCount - 1) % seedCount;
				sound.tick(.05, 1800);
			}
			if (input.pressed("KeyE")) {
				this.selectedSeed = (this.selectedSeed + 1) % seedCount;
				sound.tick(.05, 1800);
			}
			const hit = this.game.pick(this.hitObjects());
			this.hovered = hit ? this.beds.find((bed) => bed.visual.hit === hit.object) : null;
			let watering = false;
			if (this.hovered) {
				const bed = this.hovered;
				const now = this.clock();
				const stage = bed.model.stage(now);
				if (stage === "empty" && input.primaryPressed && canPlant) {
					const seed = this.currentSeed();
					bed.model.plant(seed.id, now);
					sound.thud();
					Cozy.world.FX.puff(bed.visual.root.position.clone().add(new THREE.Vector3(0, .1, 0)), "#B89A7A", .2);
				} else if (stage === "thirsty" && input.primaryHeld && canWater) {
					watering = true;
					this.wateringProgress += dt / 1.2;
					this.dripTimer -= dt;
					if (this.dripTimer <= 0) {
						this.dripTimer = .08;
						const above = bed.visual.root.position.clone().add(new THREE.Vector3(Cozy.rand(-.1, .1), .9, Cozy.rand(-.1, .1)));
						Cozy.world.FX.splash(above, 1, "#9FD4FF");
					}
					if (this.wateringProgress >= 1) {
						bed.model.water(now);
						this.wateringProgress = 0;
						sound.softChime();
					}
				} else if (stage === "bloomed" && input.primaryPressed && canHarvest) Cozy.askMaths("garden", (right) => {
					if (!right) {
						ui.toast("Not yet! Try picking it again.", 4);
						return;
					}
					if (bed.model.stage(this.clock()) !== "bloomed") return;
					const seed = bed.model.harvest();
					progress.add("harvest");
					progress.add("harvest_" + seed.name);
					Cozy.pantry.add("crops", seed.id);
					Cozy.events.emit("harvest", seed);
					sound.pop();
					Cozy.world.FX.splash(bed.visual.root.position.clone().add(new THREE.Vector3(0, .4, 0)), 8, seed.color);
					ui.toast(`You picked a ${seed.name}! (${progress.get("harvest_" + seed.name)} so far)`, 4, pictureEl("plants", seed.name));
				});
			}
			if (watering) sound.startLoop("pour");
			else {
				sound.stopLoop("pour");
				this.wateringProgress = Math.max(0, this.wateringProgress - dt);
			}
			return this.hovered;
		}
		status(bed, canPlant, canHarvest) {
			const now = this.clock();
			const seed = bed.model.seed;
			switch (bed.model.stage(now)) {
				case "empty": return canPlant ? `Click to plant ${this.currentSeed().name}` : "Empty bed";
				case "thirsty": return bed.model.growth(now) < .01 ? "Hold to water the seed" : `${seed.name} is thirsty. Hold to water.`;
				case "growing": return `${seed.name} · ${Math.round(bed.model.growth(now) * 100)}% · ~${formatMinutes(bed.model.minutesLeft(now))} left`;
				default: return canHarvest ? `Click to pick the ${seed.name}` : `${seed.name} is ready`;
			}
		}
		seedLabel() {
			const seed = this.currentSeed();
			const when = seed.season ? ` · ${Cozy.season.name(seed.season)} only` : "";
			return {
				title: `Q  ‹  ${seed.name}  ›  E`,
				sub: `${formatMinutes(seed.minutes)} to grow${when}`
			};
		}
		thirstyCount() {
			const now = this.clock();
			return this.beds.filter((bed) => bed.model.stage(now) === "thirsty").length;
		}
		stopSounds() {
			sound.stopLoop("pour");
			this.wateringProgress = 0;
		}
	}
	/** Rarity sets how often a fish bites (weight) and how hard it fights (difficulty). */
	const RARITY = {
		common: {
			weight: 6,
			difficulty: .25,
			stars: "",
			label: "common"
		},
		uncommon: {
			weight: 2.5,
			difficulty: .45,
			stars: "(uncommon)",
			label: "uncommon"
		},
		rare: {
			weight: .8,
			difficulty: .65,
			stars: "(rare)",
			label: "rare"
		},
		legendary: {
			weight: .2,
			difficulty: .82,
			stars: "(legendary)",
			label: "legendary"
		}
	};
	const ALL_YEAR = [
		"spring",
		"summer",
		"autumn",
		"winter"
	];
	/** Species list. Names stay stable: catches are saved as progress 'fish_<name>'. */
	const FISH = [
		{
			name: "Bluegill",
			rarity: "common",
			seasons: ALL_YEAR,
			kg: [.1, .5],
			color: "#7FA7C9",
			accent: "#E8A04A",
			note: "A friendly regular under the dock."
		},
		{
			name: "Perch",
			rarity: "common",
			seasons: ALL_YEAR,
			kg: [.2, 1],
			color: "#C9B458",
			accent: "#E36B3A",
			note: "Striped and curious."
		},
		{
			name: "Rainbow Trout",
			rarity: "uncommon",
			seasons: ALL_YEAR,
			kg: [.5, 2.5],
			color: "#C7CDB8",
			accent: "#E39BB0",
			note: "A pink stripe that catches the sunset."
		},
		{
			name: "Golden Koi",
			rarity: "legendary",
			seasons: ALL_YEAR,
			kg: [1.5, 4],
			color: "#F2A23A",
			accent: "#FFF1D6",
			note: "Said to grant one quiet afternoon."
		},
		{
			name: "Crappie",
			rarity: "common",
			seasons: ["spring"],
			kg: [.2, .9],
			color: "#B9C4B0",
			accent: "#5E6B58",
			note: "Speckled like spring rain."
		},
		{
			name: "Cherry Salmon",
			rarity: "uncommon",
			seasons: ["spring"],
			kg: [.3, 1.2],
			color: "#D8B9C0",
			accent: "#F28BA8",
			note: "Swims up with the blossom petals."
		},
		{
			name: "Northern Pike",
			rarity: "rare",
			seasons: ["spring", "autumn"],
			kg: [2, 8],
			color: "#6E8B4E",
			accent: "#D9D18A",
			note: "Long, patient, a little grumpy."
		},
		{
			name: "Golden Trout",
			rarity: "rare",
			seasons: ["spring"],
			kg: [.4, 1.5],
			color: "#F0C04A",
			accent: "#D9573A",
			note: "Only rises when the meltwater is clear."
		},
		{
			name: "Largemouth Bass",
			rarity: "common",
			seasons: ["summer"],
			kg: [.5, 3],
			color: "#7E9A5A",
			accent: "#3F5230",
			note: "Loves the warm shallows by the lilies."
		},
		{
			name: "Pufferfish",
			rarity: "uncommon",
			seasons: ["summer"],
			kg: [.2, 1],
			color: "#E8D49A",
			accent: "#8A7448",
			note: "Puffs up, then forgives you."
		},
		{
			name: "Catfish",
			rarity: "rare",
			seasons: ["summer", "autumn"],
			kg: [2, 12],
			color: "#7A6E62",
			accent: "#C9B9A2",
			night: true,
			note: "Whiskers that know every secret of the lake."
		},
		{
			name: "Mahi-mahi",
			rarity: "rare",
			seasons: ["summer"],
			kg: [4, 14],
			color: "#3FB08A",
			accent: "#F2D33A",
			note: "A flash of green and gold far out past the dock."
		},
		{
			name: "Common Carp",
			rarity: "common",
			seasons: ["autumn"],
			kg: [1, 6],
			color: "#B89A5A",
			accent: "#7A5E32",
			note: "Slow and steady, like a Sunday."
		},
		{
			name: "Brown Trout",
			rarity: "uncommon",
			seasons: ["autumn", "winter"],
			kg: [.5, 3],
			color: "#A88158",
			accent: "#D9573A",
			note: "Freckled with autumn colours."
		},
		{
			name: "Sockeye Salmon",
			rarity: "uncommon",
			seasons: ["autumn"],
			kg: [2, 5],
			color: "#D9483A",
			accent: "#3F7A5A",
			note: "Comes home red when the leaves turn."
		},
		{
			name: "Sturgeon",
			rarity: "rare",
			seasons: ["autumn"],
			kg: [10, 30],
			color: "#8A8F98",
			accent: "#5A5F68",
			note: "Older than the cabin. Much older."
		},
		{
			name: "Whitefish",
			rarity: "common",
			seasons: ["winter"],
			kg: [.4, 1.8],
			color: "#D8DEE6",
			accent: "#9AA6B4",
			note: "Hard to see against the snow light."
		},
		{
			name: "Smelt",
			rarity: "common",
			seasons: ["winter"],
			kg: [.05, .2],
			color: "#C4D6DE",
			accent: "#6E9AAA",
			note: "Tiny, silvery, smells faintly of cucumber."
		},
		{
			name: "Arctic Char",
			rarity: "uncommon",
			seasons: ["winter"],
			kg: [1, 4],
			color: "#6E7F96",
			accent: "#F28A5A",
			note: "Cold-water jewel with a sunset belly."
		},
		{
			name: "Burbot",
			rarity: "rare",
			seasons: ["winter"],
			kg: [1, 5],
			color: "#6B6A4E",
			accent: "#B5AE7A",
			night: true,
			note: "Only bites on the darkest, coziest days."
		},
		{
			name: "Aurora Koi",
			rarity: "legendary",
			seasons: ["winter"],
			kg: [2, 5],
			color: "#9FE3E0",
			accent: "#C7A3F2",
			night: true,
			note: "Its scales shimmer like northern lights."
		}
	];
	FISH.forEach((fish) => {
		fish.difficulty = RARITY[fish.rarity].difficulty;
	});
	/** Night fish bite 3x as often after dark; rare and legendary fish 1.5x as often in the rain. */
	function biteWeight(fish, night, rain) {
		const rainy = rain > .5 && (fish.rarity === "rare" || fish.rarity === "legendary") ? 1.5 : 1;
		return RARITY[fish.rarity].weight * (fish.night && night > .6 ? 3 : 1) * rainy;
	}
	const fishBook = {
		caught(fish) {
			return progress.get("fish_" + fish.name);
		},
		best(fish) {
			return Cozy.store.get("fishBest", {})[fish.name] || 0;
		},
		/** Returns true if this is a new personal best. */
		record(fish, kg) {
			const bests = Cozy.store.get("fishBest", {});
			const isBest = kg > (bests[fish.name] || 0);
			if (isBest) {
				bests[fish.name] = kg;
				Cozy.store.set("fishBest", bests);
			}
			return isBest;
		},
		speciesCount() {
			return FISH.filter((fish) => this.caught(fish) > 0).length;
		},
		inSeason(season) {
			return FISH.filter((fish) => fish.seasons.includes(season));
		}
	};
	function seasonList(fish) {
		const when = fish.seasons.length === 4 ? "all year" : fish.seasons.map((id) => Cozy.season.name(id)).join(" & ");
		return fish.night ? `${when} · loves night` : when;
	}
	function createFishing(game) {
		const { world } = game;
		const places = world.places;
		const scene = world.scene;
		const els = {
			hint: ui.el("fish-hint"),
			bars: ui.el("fish-bars"),
			progress: ui.el("fish-progress"),
			tension: ui.el("fish-tension"),
			count: ui.el("fish-count"),
			journal: ui.el("fish-journal"),
			list: ui.el("fish-list")
		};
		let showJournal = false;
		const bobber = new THREE.Group();
		const top = new THREE.Mesh(new THREE.SphereGeometry(.08, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), Cozy.world.material("#E4473C"));
		const bottom = new THREE.Mesh(new THREE.SphereGeometry(.08, 12, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), Cozy.world.material("#FAF5EC"));
		bobber.add(top, bottom);
		scene.add(bobber);
		const lineSegments = 24;
		const lineGeometry = new THREE.BufferGeometry();
		lineGeometry.setAttribute("position", new THREE.BufferAttribute(/* @__PURE__ */ new Float32Array(75), 3));
		const line = new THREE.Line(lineGeometry, new THREE.LineBasicMaterial({
			color: "#FFFFFF",
			transparent: true,
			opacity: .7
		}));
		line.frustumCulled = false;
		scene.add(line);
		const state = {
			mode: "idle",
			timer: 0,
			castT: 0,
			castFrom: new THREE.Vector3(),
			castPoint: new THREE.Vector3(),
			dip: 0,
			nibbles: 0,
			nibbling: false,
			fish: null,
			progress: 0,
			tension: 0,
			seed: 0,
			reelStart: new THREE.Vector3(),
			message: "Click or Space to cast",
			jumping: null
		};
		const hangPosition = (time) => places.rodTip.clone().add(new THREE.Vector3(0, -.6, Math.sin(time * 1.3) * .03));
		bobber.position.copy(hangPosition(0));
		function pickFish() {
			const pool = fishBook.inSeason(Cozy.season.current());
			const night = world.night;
			const rain = world.rain;
			const total = pool.reduce((sum, fish) => sum + biteWeight(fish, night, rain), 0);
			let roll = Math.random() * total;
			for (const fish of pool) {
				roll -= biteWeight(fish, night, rain);
				if (roll <= 0) return fish;
			}
			return pool[pool.length - 1];
		}
		function renderJournal() {
			const season = Cozy.season.current();
			els.list.innerHTML = "";
			for (const fish of FISH) {
				const caught = fishBook.caught(fish);
				const row = document.createElement("div");
				row.className = "ci-fish-row" + (fish.seasons.includes(season) ? " ci-in-season" : "");
				const swatch = document.createElement("span");
				swatch.className = "ci-fish-swatch";
				swatch.style.background = caught ? `linear-gradient(90deg, ${fish.color} 60%, ${fish.accent} 60%)` : "rgba(255,245,225,0.15)";
				const fishPic = pictureEl("fish", fish.name, !caught);
				const name = document.createElement("span");
				name.className = "ci-fish-name";
				const stars = RARITY[fish.rarity].stars;
				name.textContent = caught ? `${fish.name} ${stars}` : `? ? ?  ${stars}`;
				name.title = caught ? fish.note : `${RARITY[fish.rarity].label} · ${seasonList(fish)}`;
				const info = document.createElement("span");
				info.className = "ci-fish-info";
				info.textContent = caught ? `×${caught} · best ${fishBook.best(fish).toFixed(2)} kg` : seasonList(fish);
				row.append(fishPic ?? swatch, name, info);
				els.list.appendChild(row);
			}
			ui.setText(ui.el("fish-journal-title"), `Fish journal  ${fishBook.speciesCount()}/${FISH.length}`);
			ui.setText(ui.el("fish-journal-sub"), `${Cozy.season.name()} · highlighted fish are biting now`);
		}
		function finish(message, hold) {
			sound.stopReel();
			state.mode = "result";
			state.timer = hold || 1.8;
			state.message = message;
			state.nibbling = false;
		}
		function startCast() {
			state.mode = "casting";
			state.castT = 0;
			state.message = "";
			state.castFrom.copy(bobber.position);
			const distance = Cozy.rand(3, 7);
			state.castPoint.copy(places.rodTip).addScaledVector(places.castDirection, distance);
			state.castPoint.y = 0;
			sound.whoosh();
		}
		function jumpFish(fish) {
			const kg = state.caughtKg || fish.kg[0];
			const size = .8 + .8 * Cozy.clamp01((kg - fish.kg[0]) / Math.max(.01, fish.kg[1] - fish.kg[0]));
			const group = new THREE.Group();
			const bodyMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(.5, 1), Cozy.world.material(fish.color, { roughness: .4 }));
			bodyMesh.scale.set(.12, .09, .26);
			const tail = new THREE.Mesh(new THREE.ConeGeometry(.08, .14, 4), Cozy.world.material(fish.accent));
			tail.rotation.x = -Math.PI / 2;
			tail.position.z = -.16;
			const fin = new THREE.Mesh(new THREE.ConeGeometry(.035, .09, 3), Cozy.world.material(fish.accent));
			fin.position.set(0, .06, .01);
			group.add(bodyMesh, tail, fin);
			group.scale.setScalar(size);
			group.position.copy(bobber.position);
			scene.add(group);
			state.jumping = {
				group,
				t: 0,
				from: bobber.position.clone(),
				to: places.playerSpot.clone().add(new THREE.Vector3(0, .9, 0))
			};
			if (fish.rarity === "legendary" || fish.rarity === "rare") {
				const sparkle = fish.rarity === "legendary" ? "#FFE9A8" : "#E8FAFF";
				Cozy.world.FX.splash(bobber.position.clone().add(new THREE.Vector3(0, .3, 0)), fish.rarity === "legendary" ? 30 : 14, sparkle);
			}
		}
		/** Records a catch (journal, pantry, stats), plays the jump + sounds and returns the weight. */
		function landFish(fish) {
			const kg = Cozy.rand(fish.kg[0], fish.kg[1]);
			const isNewSpecies = fishBook.caught(fish) === 0;
			progress.add("fish");
			progress.add("fish_" + fish.name);
			Cozy.pantry.add("fish", fish.name);
			const isBest = fishBook.record(fish, kg);
			sound.jingle();
			if (fish.rarity === "legendary") sound.softChime();
			Cozy.world.FX.splash(bobber.position, 20);
			state.caughtKg = kg;
			jumpFish(fish);
			Cozy.events.emit("catch", fish);
			if (isNewSpecies) ui.toast(`New species: ${fish.name} (${RARITY[fish.rarity].label}). "${fish.note}"  Journal ${fishBook.speciesCount()}/${FISH.length}`, 6, pictureEl("fish", fish.name));
			else if (isBest) ui.toast(`New personal best for ${fish.name}: ${kg.toFixed(2)} kg!`, 4);
			if (showJournal) renderJournal();
			return kg;
		}
		const fishTag = floatTag(game);
		return {
			id: "fishing",
			name: "Fishing",
			key: 1,
			station: places.playerSpot,
			focus: places.playerSpot,
			from: places.fishingFrom,
			distance: 9,
			pitch: .42,
			hint: "Cast, wait for the big dip, then hold to reel.",
			enter() {
				state.mode = "idle";
				state.message = "Click or Space to cast";
				showJournal = false;
				ui.show(els.journal, false);
			},
			exit() {
				sound.stopReel();
				if (state.mode !== "asking") state.mode = "idle";
				showJournal = false;
				ui.show(els.journal, false);
			},
			update(dt, time, active) {
				const input = game.input;
				const pressed = active && input.primaryPressed;
				const held = active && input.primaryHeld;
				if (active && input.pressed("KeyJ")) {
					showJournal = !showJournal;
					if (showJournal) renderJournal();
					ui.show(els.journal, showJournal);
				}
				state.dip *= Math.max(0, 1 - dt * 3);
				const waveAt = (p) => Cozy.world.waveHeight(p.x, p.z, time);
				switch (state.mode) {
					case "idle":
						bobber.position.lerp(hangPosition(time), Math.min(1, dt * 6));
						if (pressed) startCast();
						break;
					case "casting": {
						state.castT = Math.min(1, state.castT + dt / .9);
						const p = state.castFrom.clone().lerp(state.castPoint, state.castT);
						p.y += Math.sin(state.castT * Math.PI) * 2.5;
						bobber.position.copy(p);
						if (state.castT >= 1) {
							sound.plop(1);
							Cozy.world.FX.ripple(state.castPoint, 1);
							Cozy.world.FX.splash(state.castPoint, 10);
							state.dip = -.12;
							state.mode = "waiting";
							state.timer = Cozy.rand(2, 6) * (1 - .4 * world.rain);
							state.nibbles = Math.floor(Math.random() * 4);
							state.message = "Waiting... (click to reel in)";
						}
						break;
					}
					case "waiting":
					case "bite": {
						const shake = state.mode === "bite" ? Math.sin(time * 40) * .03 : 0;
						bobber.position.set(state.castPoint.x + shake, waveAt(state.castPoint) + state.dip + Math.sin(time * 2.1) * .01, state.castPoint.z);
						state.timer -= dt;
						if (state.mode === "waiting") {
							if (pressed) {
								finish(state.nibbling ? "Too early! It was only nibbling." : "Reeled in... nothing yet.");
								break;
							}
							if (state.timer <= 0) {
								if (state.nibbles > 0) {
									state.nibbles--;
									state.nibbling = true;
									state.dip = -.05;
									state.timer = Cozy.rand(.7, 1.8);
									sound.tick(.06, 1400);
									Cozy.world.FX.ripple(state.castPoint, .4);
								} else {
									state.mode = "bite";
									state.timer = 1.1;
									state.fish = pickFish();
									state.dip = -.35;
									state.message = "Bite! Click now!";
									sound.splash(1);
									Cozy.events.emit("bite", state.fish);
									Cozy.world.FX.splash(state.castPoint, 16);
									Cozy.world.FX.ripple(state.castPoint, 1.4);
								}
							}
						} else if (pressed) {
							state.mode = "reeling";
							state.progress = .15;
							state.tension = .2;
							state.seed = Math.random() * 100;
							state.reelStart.copy(state.castPoint);
							state.message = "Hold to reel. Let go when the line gets tight!";
						} else if (state.timer <= 0) finish("It got away...");
						break;
					}
					case "reeling": {
						const difficulty = state.fish.difficulty;
						const perlin = Cozy.clamp01(.5 + .75 * Cozy.noise2(time * (.8 + difficulty * 1.5), state.seed));
						const surge = Cozy.clamp01(perlin * 1.6 - .5);
						if (held) {
							state.progress += .22 * (1 - .5 * difficulty) * dt;
							state.tension += (.55 + .6 * difficulty * surge * 2) * dt;
							if (!sound.loops.reel) sound.startReel(.07);
						} else {
							state.progress -= (.04 + surge * difficulty * .1) * dt;
							state.tension -= .9 * dt;
							sound.stopReel();
						}
						state.progress = Math.max(0, state.progress);
						state.tension = Cozy.clamp01(state.tension);
						if (state.tension >= 1) {
							sound.snap();
							finish("Snap! The line broke.");
							break;
						}
						if (state.progress >= 1) {
							const fish = state.fish;
							sound.stopReel();
							state.mode = "asking";
							state.message = "Nearly there...";
							Cozy.askMaths("fish", (right) => {
								if (state.mode !== "asking") return;
								if (right) finish(`You caught a ${landFish(fish).toFixed(2)} kg ${fish.name}! ${RARITY[fish.rarity].stars}`.trim(), 3.2);
								else {
									Cozy.world.FX.splash(bobber.position, 8);
									sound.splash(.6);
									ui.toast("It wriggled free! Cast again.", 4);
									state.mode = "idle";
									state.nibbling = false;
									state.message = "Click or Space to cast";
								}
							});
							break;
						}
						const landing = hangPosition(time);
						landing.y = 0;
						const target = state.reelStart.clone().lerp(landing, state.progress);
						const thrashX = Cozy.noise2(time * 6, state.seed + 3) * surge * .6;
						const thrashZ = Cozy.noise2(time * 6, state.seed + 7) * surge * .6;
						bobber.position.set(target.x + thrashX, waveAt(target) + state.dip - surge * .08, target.z + thrashZ);
						if (surge > .7 && Math.random() < dt * 3) Cozy.world.FX.splash(bobber.position, 4);
						break;
					}
					case "asking": {
						const landing = hangPosition(time);
						bobber.position.set(landing.x, waveAt(landing) + Math.sin(time * 8) * .02, landing.z);
						break;
					}
					case "result":
						bobber.position.lerp(hangPosition(time), Math.min(1, dt * 6));
						state.timer -= dt;
						if (state.timer <= 0) {
							state.mode = "idle";
							state.message = "Click or Space to cast";
						}
				}
				if (state.jumping) {
					const jump = state.jumping;
					jump.t += dt / 1.1;
					const p = jump.from.clone().lerp(jump.to, Math.min(1, jump.t));
					p.y += Math.sin(Math.min(1, jump.t) * Math.PI) * 1.4;
					jump.group.position.copy(p);
					jump.group.rotation.x = -jump.t * Math.PI * 2;
					jump.group.rotation.y = Math.atan2(jump.to.x - jump.from.x, jump.to.z - jump.from.z);
					if (jump.t >= 1.2) {
						scene.remove(jump.group);
						state.jumping = null;
					}
				}
				const a = places.rodTip;
				const b = bobber.position;
				const sag = .6 * (state.mode === "asking" ? .2 : state.mode === "reeling" ? 1 - state.tension : state.mode === "idle" || state.mode === "result" ? .1 : 1) * Math.min(1, a.distanceTo(b) / 5);
				const control = a.clone().add(b).multiplyScalar(.5);
				control.y -= sag * 2;
				const positions = lineGeometry.attributes.position;
				for (let i = 0; i <= lineSegments; i++) {
					const t = i / lineSegments;
					const u = 1 - t;
					positions.setXYZ(i, u * u * a.x + 2 * u * t * control.x + t * t * b.x, u * u * a.y + 2 * u * t * control.y + t * t * b.y, u * u * a.z + 2 * u * t * control.z + t * t * b.z);
				}
				positions.needsUpdate = true;
				const fishText = !active ? null : {
					idle: "🎣 Click to cast",
					waiting: "⏳ Wait for the big dip...",
					bite: "❗ Bite! Click now!",
					reeling: state.tension > .75 ? "✋ Let go! Too tight" : "🎣 Hold to reel in"
				}[state.mode];
				fishTag.place(fishText ? state.mode === "idle" ? places.rodTip : bobber.position : null, fishText, .5);
				if (active) {
					ui.setText(els.hint, state.message);
					ui.show(els.bars, state.mode === "reeling" || state.mode === "asking");
					ui.bar(els.progress, state.progress);
					ui.bar(els.tension, state.tension);
					els.tension.style.background = `hsl(${Math.round(40 - state.tension * 35)}, 80%, ${Math.round(70 - state.tension * 12)}%)`;
					const season = Cozy.season.current();
					const biting = fishBook.inSeason(season);
					const newHere = biting.filter((fish) => fishBook.caught(fish) === 0).length;
					ui.setText(els.count, `Caught ${progress.get("fish")} · Journal ${fishBook.speciesCount()}/${FISH.length} · ${biting.length} biting${newHere ? ` (${newHere} new)` : ""}${world.rain > .5 ? " · rain: quicker bites" : ""}`);
				}
			}
		};
	}
	function createGarden(game) {
		const places = game.world.places;
		const beds = new BedSet(game, places.gardenPlots, "garden", 0);
		const plantTag = floatTag(game);
		const els = {
			title: ui.el("garden-seed"),
			sub: ui.el("garden-sub"),
			thirsty: ui.el("garden-thirsty"),
			bar: ui.el("garden-water")
		};
		let rainCheck = 0;
		/** Rain waters your own garden (even while you're busy elsewhere on the island). */
		function rainWatering(dt) {
			rainCheck -= dt;
			if (rainCheck > 0 || game.world.rain < .6 || game.world.seasonLook && game.world.seasonLook.snow) return;
			rainCheck = 3;
			const now = beds.clock();
			let watered = 0;
			for (const bed of beds.beds) if (bed.model.stage(now) === "thirsty") {
				bed.model.water(now);
				watered++;
				Cozy.world.FX.splash(bed.visual.root.position.clone().add(new THREE.Vector3(0, .5, 0)), 5, "#9FD4FF");
			}
			if (watered) ui.toast(watered === 1 ? "The rain watered a thirsty plant in your garden." : `The rain watered ${watered} plants in your garden.`, 4);
		}
		return {
			id: "garden",
			name: "Garden",
			key: 2,
			station: places.gardenCenter,
			focus: places.gardenCenter,
			from: null,
			distance: 8,
			pitch: .8,
			hint: "Plant a seed. It keeps growing while you are away.",
			beds,
			enter() {},
			exit() {
				beds.stopSounds();
			},
			update(dt, time, active) {
				beds.updateVisuals(time);
				const cam = game.world.camera.position;
				beds.updateLabels(active || cam.distanceTo(beds.beds[0].visual.root.position) < 16);
				rainWatering(dt);
				if (!active) {
					plantTag.place(null);
					return;
				}
				const emptyBed = beds.beds.find((bed) => !bed.model.seed);
				const seedNow = beds.currentSeed();
				plantTag.place(emptyBed && seedNow ? emptyBed.visual.root.position : null, seedNow ? `🌱 Click to plant ${seedNow.name}` : "", .7);
				const hovered = beds.interact(dt, true, true);
				ui.tooltip(hovered ? beds.status(hovered, true, true) : null);
				const label = beds.seedLabel();
				ui.setText(els.title, label.title);
				ui.setText(els.sub, label.sub);
				const thirsty = beds.thirstyCount();
				ui.setText(els.thirsty, thirsty === 0 ? "" : thirsty === 1 ? "1 plant is thirsty" : `${thirsty} plants are thirsty`);
				ui.show(els.bar.parentElement, beds.wateringProgress > .01);
				ui.bar(els.bar, beds.wateringProgress);
			}
		};
	}
	const TEAS = [
		{
			name: "Chamomile",
			mood: "Calm and sleepy",
			phases: [
				4,
				4,
				6,
				0
			],
			cycles: 4,
			color: "rgba(242, 204, 115, 0.55)",
			cup: "#D9A845"
		},
		{
			name: "Green tea",
			mood: "Ready to learn",
			phases: [
				4,
				4,
				4,
				4
			],
			cycles: 3,
			color: "rgba(158, 209, 115, 0.55)",
			cup: "#8DB85A"
		},
		{
			name: "Peppermint",
			mood: "Fresh and cool",
			phases: [
				4,
				2,
				5,
				0
			],
			cycles: 4,
			color: "rgba(140, 219, 184, 0.55)",
			cup: "#6FBF96"
		}
	];
	const PHASE_LABELS = [
		"Breathe in",
		"Hold",
		"Breathe out",
		"Hold"
	];
	function createTea(game) {
		const places = game.world.places;
		const els = {
			panel: ui.el("tea-panel"),
			title: ui.el("tea-title"),
			sub: ui.el("tea-sub"),
			bar: ui.el("tea-heat"),
			breath: ui.el("breath"),
			circle: ui.el("breath-circle"),
			label: ui.el("breath-label"),
			count: ui.el("breath-count"),
			cycle: ui.el("breath-cycle")
		};
		const s = {
			step: "choose",
			tea: 0,
			timer: 0,
			phase: 0,
			phaseTimer: 0,
			cycle: 0,
			scale: .35,
			sips: 0,
			startTime: 0,
			steamTimer: 0
		};
		const teaTag = floatTag(game);
		const startPhase = () => {
			if (TEAS[s.tea].phases[s.phase] <= 0) return;
			if (s.phase === 0) sound.bowl(196);
			else if (s.phase === 2) sound.bowl(147);
		};
		return {
			id: "tea",
			name: "Tea Porch",
			key: 3,
			station: places.teaSpot,
			focus: places.teaSpot,
			from: places.teaFrom,
			distance: 6,
			pitch: .55,
			hint: "Pick a tea. Breathe in... and out while it brews.",
			enter() {
				s.step = "choose";
			},
			exit() {
				sound.stopLoop("kettle");
				ui.show(els.breath, false);
			},
			update(dt, time, active) {
				const input = game.input;
				const pressed = active && input.primaryPressed;
				s.steamTimer -= dt;
				const cupOut = s.step === "steeping" || s.step === "ready";
				if (game.world.teaCup) {
					game.world.teaCup.visible = cupOut;
					if (cupOut) {
						game.world.teaCupTea.material.color.set(TEAS[s.tea].cup);
						game.world.teaCupTea.position.y = s.step === "ready" ? .012 + .021 * (s.sips / 3) : .033;
					}
				}
				const steamSource = s.step === "heating" ? places.kettle : s.step === "steeping" || s.step === "ready" ? places.cup : null;
				if (steamSource && s.steamTimer <= 0) {
					s.steamTimer = s.step === "heating" ? .12 + .4 * (1 - s.timer / 6) : .35;
					Cozy.world.FX.puff(steamSource.clone().add(new THREE.Vector3(Cozy.rand(-.03, .03), 0, Cozy.rand(-.03, .03))), "#FFFFFF", .35);
				}
				if (!active) {
					teaTag.place(null);
					return;
				}
				const tea = TEAS[s.tea];
				switch (s.step) {
					case "choose":
						if (input.pressed("KeyQ")) s.tea = (s.tea + TEAS.length - 1) % TEAS.length;
						if (input.pressed("KeyE")) s.tea = (s.tea + 1) % TEAS.length;
						if (pressed) {
							s.step = "heating";
							s.timer = 0;
							sound.startLoop("kettle");
						}
						break;
					case "heating":
						s.timer += dt;
						sound.setLoopPitch("kettle", 220 + s.timer * 80);
						if (s.timer >= 6) {
							sound.stopLoop("kettle");
							sound.startLoop("pour");
							setTimeout(() => sound.stopLoop("pour"), 1300);
							s.step = "steeping";
							s.phase = 0;
							s.phaseTimer = 0;
							s.cycle = 0;
							s.startTime = time;
							startPhase();
						}
						break;
					case "steeping": {
						if (pressed) {
							s.step = "ready";
							s.sips = 3;
							break;
						}
						s.phaseTimer += dt;
						let guard = 0;
						while (s.phaseTimer >= tea.phases[s.phase] && guard++ < 8) {
							s.phaseTimer -= tea.phases[s.phase];
							s.phase++;
							if (s.phase >= 4) {
								s.phase = 0;
								s.cycle++;
								if (s.cycle >= tea.cycles) {
									s.step = "ready";
									s.sips = 3;
									break;
								}
							}
							startPhase();
						}
						const duration = tea.phases[s.phase];
						const t = duration > 0 ? s.phaseTimer / duration : 1;
						const eased = .5 - .5 * Math.cos(t * Math.PI);
						const from = [
							.35,
							1,
							1,
							.35
						][s.phase];
						const to = [
							1,
							1,
							.35,
							.35
						][s.phase];
						s.scale = from + (to - from) * eased;
						break;
					}
					case "ready":
						if (pressed) {
							sound.sip();
							s.sips--;
							if (s.sips <= 0) {
								s.step = "done";
								progress.add("tea_cups");
								progress.add("mindful_seconds", Math.round(time - s.startTime));
							}
						}
						break;
					case "done": if (pressed) s.step = "choose";
				}
				const breathing = s.step === "steeping";
				ui.show(els.breath, breathing);
				ui.show(els.panel, !breathing);
				ui.show(els.bar.parentElement, s.step === "heating");
				if (breathing) {
					const duration = tea.phases[s.phase];
					els.circle.style.transform = `scale(${s.scale.toFixed(3)})`;
					els.circle.style.background = tea.color;
					ui.setText(els.label, PHASE_LABELS[s.phase]);
					ui.setText(els.count, String(Math.max(1, Math.ceil(duration - s.phaseTimer))));
					ui.setText(els.cycle, `Breath ${s.cycle + 1} of ${tea.cycles} · click to skip`);
				} else {
					const rhythm = tea.phases.filter((p, i) => p > 0 || i < 3).join("-");
					const texts = {
						choose: [`Q  ‹  ${tea.name}  ›  E`, `${tea.mood} · breathe ${rhythm} · click to brew`],
						heating: ["Warming the kettle...", "Listen to it hum."],
						ready: [`Your ${tea.name} is ready`, `Click to sip (${s.sips} sips left)`],
						done: ["Ahh. Nice and calm.", `${progress.get("tea_cups")} cups so far · click to make another`]
					}[s.step];
					ui.setText(els.title, texts[0]);
					ui.setText(els.sub, texts[1]);
					ui.bar(els.bar, s.timer / 6);
				}
				const tagText = {
					choose: `🍵 Click to brew ${tea.name}`,
					heating: "♨️ Kettle warming...",
					ready: `☕ Click to sip! (${s.sips} left)`,
					done: "🍵 Click to make another cup"
				}[s.step];
				teaTag.place(s.step === "steeping" ? null : s.step === "ready" ? places.cup : places.kettle, tagText, .45);
			}
		};
	}
	const BIRDS = [
		{
			name: "Sparrow",
			body: "#94734F",
			accent: "#DCC7A5",
			weight: 8,
			size: .9
		},
		{
			name: "Robin",
			body: "#80664F",
			accent: "#F27F40",
			weight: 6,
			size: 1
		},
		{
			name: "Blue Tit",
			body: "#598CD9",
			accent: "#FFE05A",
			weight: 5,
			size: .85
		},
		{
			name: "Goldfinch",
			body: "#FFD940",
			accent: "#262020",
			weight: 3,
			size: .85
		},
		{
			name: "Cardinal",
			body: "#D92626",
			accent: "#8C1419",
			weight: 2,
			size: 1.1
		},
		{
			name: "Kingfisher",
			body: "#1A99BF",
			accent: "#F28C33",
			weight: .5,
			size: 1
		},
		{
			name: "Barn Swallow",
			body: "#2B3A67",
			accent: "#C8553D",
			weight: 4,
			size: .9,
			seasons: ["spring", "summer"]
		},
		{
			name: "Hummingbird",
			body: "#3FA34D",
			accent: "#C2185B",
			weight: 2,
			size: .6,
			seasons: ["summer"]
		},
		{
			name: "Blue Jay",
			body: "#3D6FC4",
			accent: "#F0F0F0",
			weight: 3,
			size: 1.15,
			seasons: ["autumn"]
		},
		{
			name: "Waxwing",
			body: "#B59A7A",
			accent: "#F5D547",
			weight: 3,
			size: .95,
			seasons: ["autumn", "winter"]
		},
		{
			name: "Snow Bunting",
			body: "#F2F2F2",
			accent: "#8C6A4F",
			weight: 4,
			size: .9,
			seasons: ["winter"]
		},
		{
			name: "Barn Owl",
			body: "#D9B98C",
			accent: "#FFF6E8",
			weight: 1,
			size: 1.6,
			night: true
		}
	];
	const BIRD_SEASON_NAMES = {
		spring: "spring",
		summer: "summer",
		autumn: "autumn",
		winter: "winter"
	};
	function birdIsAround(bird, season, night) {
		if (!!bird.night !== night) return false;
		return !bird.seasons || bird.seasons.includes(season);
	}
	function birdWhen(bird) {
		const parts = [];
		if (bird.seasons) parts.push(bird.seasons.map((season) => BIRD_SEASON_NAMES[season]).join(" & "));
		if (bird.night) parts.push("after dark");
		return parts.length ? parts.join(", ") : "all year, by day";
	}
	function createBirds(game) {
		const { world } = game;
		const places = world.places;
		const scene = world.scene;
		const els = {
			hint: ui.el("bird-hint"),
			journal: ui.el("bird-journal"),
			list: ui.el("bird-list"),
			flash: ui.el("flash")
		};
		const birds = [];
		let nextSpawn = 2;
		let showJournal = false;
		const seenCount = () => BIRDS.filter((b) => progress.get("bird_" + b.name) > 0).length;
		const isNight = () => world.night > .6;
		/** Birds that visit right now (season + day/night). */
		function birdsAround() {
			const season = Cozy.season.current();
			return BIRDS.filter((b) => birdIsAround(b, season, isNight()));
		}
		function pickSpecies() {
			const around = birdsAround();
			const total = around.reduce((sum, b) => sum + b.weight, 0);
			let roll = Math.random() * total;
			for (const b of around) {
				roll -= b.weight;
				if (roll <= 0) return b;
			}
			return around[0];
		}
		function spawn() {
			if (birds.length >= (isNight() ? 1 : 4)) return;
			const free = places.perches.filter((perch) => !birds.some((b) => b.perch === perch && b.mode !== "leaving"));
			if (free.length === 0) return;
			const perch = Cozy.randomFrom(free);
			const species = pickSpecies();
			const model = Cozy.world.buildBirdModel(species);
			const angle = Math.random() * Math.PI * 2;
			const from = perch.clone().add(new THREE.Vector3(Math.cos(angle) * 18, 6, Math.sin(angle) * 18));
			model.group.position.copy(from);
			scene.add(model.group);
			const bird = {
				species,
				model,
				perch,
				mode: "arriving",
				yaw: 0,
				targetYaw: 0,
				nextAction: 0,
				action: -1,
				actionTime: 0,
				nextSong: 0,
				stayUntil: 0
			};
			startFlight(bird, from, perch.clone());
			birds.push(bird);
		}
		function startFlight(bird, from, to) {
			bird.from = from;
			bird.to = to;
			bird.t = 0;
			const distance = from.distanceTo(to);
			bird.duration = Math.min(4, Math.max(1.2, distance / 6));
			bird.control = from.clone().add(to).multiplyScalar(.5).add(new THREE.Vector3(0, Math.max(1.5, distance * .25), 0));
		}
		function bezier(bird, t) {
			const u = 1 - t;
			return bird.from.clone().multiplyScalar(u * u).add(bird.control.clone().multiplyScalar(2 * u * t)).add(bird.to.clone().multiplyScalar(t * t));
		}
		function panFor(position) {
			const projected = position.clone().project(world.camera);
			return Math.max(-.9, Math.min(.9, projected.x));
		}
		function photograph(bird) {
			sound.shutter();
			els.flash.classList.remove("ci-go");
			els.flash.offsetWidth;
			els.flash.classList.add("ci-go");
			const key = "bird_" + bird.species.name;
			const first = progress.get(key) === 0;
			progress.add(key);
			progress.add("photos");
			ui.toast(first ? `New species! ${bird.species.name} added to your journal (${seenCount()}/${BIRDS.length})` : `Lovely shot of a ${bird.species.name}.`, first ? 5 : 3, pictureEl("birds", bird.species.name));
		}
		function renderJournal() {
			els.list.innerHTML = "";
			const around = birdsAround();
			for (const b of BIRDS) {
				const photos = progress.get("bird_" + b.name);
				const row = document.createElement("div");
				row.className = around.includes(b) ? "ci-row ci-in-season" : "ci-row";
				const when = around.includes(b) ? "around now" : birdWhen(b);
				const birdPic = pictureEl("birds", b.name, photos === 0);
				const words = document.createElement("span");
				words.textContent = photos > 0 ? `${b.name}  ·  ${photos} photo${photos === 1 ? "" : "s"}  ·  ${when}` : `? ? ?  ·  ${when}`;
				if (birdPic) row.classList.add("ci-row--pic");
				row.append(...birdPic ? [birdPic, words] : [words]);
				els.list.appendChild(row);
			}
			ui.setText(ui.el("bird-journal-title"), `Bird journal  ${seenCount()}/${BIRDS.length}`);
		}
		const birdTag = floatTag(game);
		return {
			id: "birds",
			name: "Birdwatching",
			key: 4,
			station: places.feederSpot,
			focus: places.feederSpot,
			from: places.birdFrom,
			distance: 5,
			pitch: .26,
			hint: "Sit still... click a bird to take its photo. J opens your bird journal.",
			enter() {},
			exit() {
				showJournal = false;
				ui.show(els.journal, false);
			},
			update(dt, time, active) {
				nextSpawn -= dt;
				if (nextSpawn <= 0) {
					nextSpawn = Cozy.rand(4, 12) * (1 + 1.5 * world.rain);
					spawn();
				}
				for (let i = birds.length - 1; i >= 0; i--) {
					const bird = birds[i];
					const group = bird.model.group;
					if (bird.mode === "perched") {
						if (time >= bird.nextAction) {
							bird.action = Math.floor(Math.random() * 3);
							bird.actionTime = 0;
							if (bird.action !== 1) bird.targetYaw += Cozy.rand(-1.2, 1.2);
							bird.nextAction = time + Cozy.rand(1.5, 4);
						}
						bird.actionTime += dt;
						const hop = bird.action === 0 && bird.actionTime < .3 ? Math.sin(bird.actionTime / .3 * Math.PI) * .06 : 0;
						const peck = bird.action === 1 && bird.actionTime < .5 ? Math.sin(bird.actionTime / .5 * Math.PI) * .6 : 0;
						bird.yaw += (bird.targetYaw - bird.yaw) * Math.min(1, dt * 8);
						group.position.copy(bird.perch).add(new THREE.Vector3(0, hop, 0));
						group.rotation.set(peck, bird.yaw, 0, "YXZ");
						if (time >= bird.nextSong) {
							if (bird.species.night) {
								bird.nextSong = time + Cozy.rand(9, 16);
								sound.owl();
							} else {
								bird.nextSong = time + Cozy.rand(4, 10);
								sound.birdSong(panFor(group.position), .07);
							}
						}
						if (time >= bird.stayUntil && !bird.held) {
							bird.mode = "leaving";
							const angle = Math.random() * Math.PI * 2;
							startFlight(bird, group.position.clone(), group.position.clone().add(new THREE.Vector3(Math.cos(angle) * 20, 8, Math.sin(angle) * 20)));
						}
					} else {
						bird.t += dt / bird.duration;
						const t = Math.min(1, bird.t);
						const eased = bird.mode === "arriving" ? 1 - (1 - t) * (1 - t) : t * t;
						const position = bezier(bird, eased);
						const ahead = bezier(bird, Math.min(1, eased + .02)).sub(position);
						if (ahead.x * ahead.x + ahead.z * ahead.z > 1e-6) {
							bird.yaw = Math.atan2(ahead.x, ahead.z);
							bird.targetYaw = bird.yaw;
						}
						group.position.copy(position);
						group.rotation.set(0, bird.yaw, 0);
						if (t >= 1) {
							if (bird.mode === "arriving") {
								bird.mode = "perched";
								bird.stayUntil = time + Cozy.rand(15, 35);
								bird.nextAction = time + Cozy.rand(1, 3);
								bird.nextSong = time + Cozy.rand(.5, 3);
							} else {
								scene.remove(group);
								birds.splice(i, 1);
								continue;
							}
						}
					}
					const flap = bird.mode === "perched" ? 1.25 : Math.sin(time * 26) * .95;
					bird.model.wingLeft.rotation.z = flap;
					bird.model.wingRight.rotation.z = -flap;
				}
				if (!active) {
					birdTag.place(null);
					return;
				}
				if (game.input.pressed("KeyJ")) {
					showJournal = !showJournal;
					if (showJournal) renderJournal();
				}
				ui.show(els.journal, showJournal);
				const perched = birds.find((b) => b.mode === "perched" && !b.held);
				if (perched) birdTag.place(perched.model.group.position, "📷 Click the bird!", .35);
				else birdTag.place(birds.some((b) => b.held) ? null : places.feederSpot, "🐦 Wait for a bird...", 1.4);
				const hit = game.pick(birds.map((b) => b.model.hit));
				const hovered = hit ? birds.find((b) => b.model.hit === hit.object) : null;
				ui.tooltip(hovered ? `${hovered.species.name} - click to take a photo` : null);
				if (hovered && game.input.primaryPressed && hovered.mode === "perched") {
					const bird = hovered;
					bird.held = true;
					Cozy.askMaths("bird", (right) => {
						bird.held = false;
						if (!birds.includes(bird)) return;
						if (right) {
							photograph(bird);
							if (showJournal) renderJournal();
						} else {
							ui.toast("It flew off! Wait for the next bird.", 4);
							bird.stayUntil = 0;
						}
					});
				}
				ui.setText(els.hint, `Click a bird to photograph · J journal (${seenCount()}/${BIRDS.length})`);
			}
		};
	}
	const STRETCHES = [
		["Roll your shoulders back, slowly, five times.", 12],
		["Tilt your head to the left... hold... now to the right.", 14],
		["Shake out your hands, like you are drying them.", 10],
		["Link your fingers and reach up high, like a tall tree.", 10],
		["Close your eyes. Take three slow breaths.", 15]
	];
	function createViewpoint(game) {
		const places = game.world.places;
		const els = {
			title: ui.el("view-title"),
			sub: ui.el("view-sub"),
			bar: ui.el("view-bar")
		};
		const s = {
			step: "rest",
			timer: 0,
			index: 0
		};
		const viewTag = floatTag(game);
		return {
			id: "viewpoint",
			name: "Sunset Viewpoint",
			key: 5,
			station: places.viewpointSpot,
			focus: places.viewpointSpot,
			from: places.viewpointFrom,
			distance: 3.5,
			pitch: .12,
			hint: "Look far away and rest your eyes.",
			enter() {
				s.step = "rest";
				s.timer = 0;
			},
			exit() {},
			update(dt, time, active) {
				viewTag.place(active && (s.step === "offer" || s.step === "done") ? places.viewpointSpot : null, s.step === "offer" ? "🙆 Click for a stretch" : "👀 Click to rest your eyes again", 1.2);
				if (!active) return;
				s.timer += dt;
				const pressed = game.input.primaryPressed;
				switch (s.step) {
					case "rest":
						ui.setText(els.title, "Look far away at the mountains and rest your eyes.");
						ui.setText(els.sub, String(Math.max(1, Math.ceil(20 - s.timer))));
						ui.bar(els.bar, s.timer / 20);
						if (s.timer >= 20) {
							progress.add("eye_rests");
							sound.softChime();
							s.step = "offer";
							s.timer = 0;
						}
						break;
					case "offer":
						ui.setText(els.title, "Eyes rested. Well done!");
						ui.setText(els.sub, "Click for a quick stretch, or go back to the island.");
						ui.bar(els.bar, 1);
						if (pressed) {
							s.step = "stretch";
							s.index = 0;
							s.timer = 0;
							sound.bowl(220);
						}
						break;
					case "stretch": {
						const [text, seconds] = STRETCHES[s.index];
						ui.setText(els.title, text);
						ui.setText(els.sub, `${s.index + 1} / ${STRETCHES.length} · click to skip`);
						ui.bar(els.bar, s.timer / seconds);
						if (s.timer >= seconds || pressed) {
							s.index++;
							s.timer = 0;
							if (s.index >= STRETCHES.length) {
								s.step = "done";
								progress.add("stretch_sessions");
								sound.softChime();
							} else sound.bowl(220);
						}
						break;
					}
					case "done":
						ui.setText(els.title, "All done. Your body says thanks!");
						ui.setText(els.sub, "Click to rest your eyes again.");
						if (pressed) {
							s.step = "rest";
							s.timer = 0;
						}
				}
			}
		};
	}
	/** Ingredients: { fish: 'any' | 'small' | [names] } or { crop: seedId }.
	*  `heat` is the comfy zone on the heat bar; `seconds` is cooking time spent in that zone. */
	const RECIPES = [
		{
			id: "grilled_fish",
			name: "Campfire Grilled Fish",
			needs: [{ fish: "any" }],
			heat: [.4, .7],
			seconds: 6,
			note: "Smoky, simple, perfect."
		},
		{
			id: "fish_stew",
			name: "Tomato Fish Stew",
			needs: [{ fish: "any" }, { crop: "tomato" }],
			heat: [.3, .55],
			seconds: 8,
			note: "Slow bubbles, big flavour."
		},
		{
			id: "cedar_salmon",
			name: "Cedar-Plank Salmon",
			needs: [{ fish: ["Cherry Salmon", "Sockeye Salmon"] }],
			heat: [.5, .78],
			seconds: 8,
			note: "Spring or autumn salmon on a warm plank."
		},
		{
			id: "pumpkin_soup",
			name: "Pumpkin Soup",
			needs: [{ crop: "pumpkin" }],
			heat: [.3, .55],
			seconds: 8,
			note: "Orange, velvety, autumn in a bowl."
		},
		{
			id: "strawberry_cake",
			name: "Skillet Strawberry Cake",
			needs: [{ crop: "strawberry" }],
			heat: [.35, .6],
			seconds: 7,
			note: "Spring berries, golden edges."
		},
		{
			id: "watermelon_skewers",
			name: "Grilled Watermelon Skewers",
			needs: [{ crop: "watermelon" }],
			heat: [.5, .8],
			seconds: 5,
			note: "Sweet, charred, summery."
		},
		{
			id: "sunflower_seeds",
			name: "Toasted Sunflower Seeds",
			needs: [{ crop: "sunflower" }],
			heat: [.4, .65],
			seconds: 5,
			note: "A crunchy snack for a busy day."
		},
		{
			id: "cat_treat",
			name: "Fish Treat for Mochi",
			needs: [{ fish: "small" }],
			heat: [.3, .55],
			seconds: 4,
			note: "Mochi approves. Mochi always approves."
		}
	];
	/** Gives the player credit for catches / harvests made before the pantry existed (once, capped). */
	function backfillPantry() {
		if (Cozy.store.get("pantryInit", false)) return;
		for (const fish of FISH) Cozy.pantry.add("fish", fish.name, Math.min(3, progress.get("fish_" + fish.name)));
		for (const seed of SEEDS) Cozy.pantry.add("crops", seed.id, Math.min(3, progress.get("harvest_" + seed.name)));
		Cozy.store.set("pantryInit", true);
	}
	/** Turns a recipe's needs into concrete pantry items, or reports what's missing. */
	function resolveRecipe(recipe) {
		const items = [];
		const missing = [];
		for (const need of recipe.needs) {
			if (need.crop) {
				const seed = seedById(need.crop);
				const have = Cozy.pantry.count("crops", need.crop);
				(have > 0 ? items : missing).push({
					kind: "crops",
					key: need.crop,
					label: seed.name,
					have
				});
				continue;
			}
			let options = FISH;
			if (need.fish === "small") options = FISH.filter((fish) => fish.rarity === "common");
			else if (Array.isArray(need.fish)) options = FISH.filter((fish) => need.fish.includes(fish.name));
			else options = FISH.filter((fish) => fish.rarity !== "legendary");
			const best = options.map((fish) => ({
				fish,
				have: Cozy.pantry.count("fish", fish.name)
			})).sort((a, b) => b.have - a.have)[0];
			if (best && best.have > 0) items.push({
				kind: "fish",
				key: best.fish.name,
				label: best.fish.name,
				have: best.have
			});
			else {
				const label = Array.isArray(need.fish) ? need.fish.join(" or ") : need.fish === "small" ? "a common fish" : "any fish";
				missing.push({
					kind: "fish",
					label,
					have: 0
				});
			}
		}
		return {
			items,
			missing
		};
	}
	function createCooking(game) {
		const { world } = game;
		const places = world.places;
		const els = {
			title: ui.el("cook-title"),
			sub: ui.el("cook-sub"),
			bars: ui.el("cook-bars"),
			zone: ui.el("cook-zone"),
			marker: ui.el("cook-marker"),
			progress: ui.el("cook-progress"),
			book: ui.el("cook-book"),
			list: ui.el("cook-list")
		};
		const cookTag = floatTag(game);
		const s = {
			step: "choose",
			recipe: 0,
			chops: 0,
			heat: .3,
			progress: 0,
			inZone: 0,
			total: 0,
			steamTimer: 0,
			crackleTimer: 0,
			stars: 0
		};
		let showBook = false;
		backfillPantry();
		function renderBook() {
			els.list.innerHTML = "";
			for (const recipe of RECIPES) {
				const { missing } = resolveRecipe(recipe);
				const cooked = progress.get("dish_" + recipe.id);
				const row = document.createElement("div");
				row.className = "ci-fish-row" + (missing.length === 0 ? " ci-in-season" : "");
				const swatch = document.createElement("span");
				swatch.className = "ci-fish-swatch";
				swatch.style.background = missing.length === 0 ? "#9ED99A" : "rgba(255,245,225,0.15)";
				const dishPic = pictureEl("dishes", recipe.name, !cooked);
				const name = document.createElement("span");
				name.className = "ci-fish-name";
				name.textContent = recipe.name;
				name.title = recipe.note;
				const info = document.createElement("span");
				info.className = "ci-fish-info";
				info.textContent = `${recipe.needs.map((need) => {
					if (need.crop) return seedById(need.crop).name;
					if (need.fish === "small") return "common fish";
					return Array.isArray(need.fish) ? "salmon" : "fish";
				}).join(" + ")}${cooked ? ` · cooked ×${cooked}` : ""}`;
				row.append(dishPic ?? swatch, name, info);
				els.list.appendChild(row);
			}
			const known = RECIPES.filter((recipe) => progress.get("dish_" + recipe.id) > 0).length;
			ui.setText(ui.el("cook-book-title"), `Cookbook  ${known}/${RECIPES.length}`);
		}
		function setBook(visible) {
			showBook = visible;
			if (visible) renderBook();
			ui.show(els.book, visible);
		}
		/** MATHS MOMENT (cook): the dish waits over the fire; a right answer uses the ingredients and serves it, otherwise
		*  nothing is used up and the cook goes back to choosing a recipe. */
		function serve() {
			const recipe = RECIPES[s.recipe];
			sound.setLoopVolume("sizzle", .4);
			s.step = "asking";
			Cozy.askMaths("cook", (right) => {
				if (s.step !== "asking") return;
				const { items, missing } = resolveRecipe(recipe);
				if (!right || missing.length) {
					sound.stopLoop("sizzle");
					if (!right) ui.toast("Oops, it burnt a little! Your food is safe, try again.", 5);
					s.step = "choose";
					return;
				}
				items.forEach((item) => Cozy.pantry.take(item.kind, item.key));
				finishDish(recipe);
			});
		}
		function finishDish(recipe) {
			const ratio = s.total > 0 ? s.inZone / s.total : 1;
			s.stars = ratio > .8 ? 3 : ratio > .55 ? 2 : 1;
			progress.add("dishes");
			progress.add("dish_" + recipe.id);
			if (recipe.id !== "cat_treat") Cozy.pantry.add("dishes", recipe.id);
			if (s.stars === 3) progress.add("perfect_dishes");
			sound.stopLoop("sizzle");
			sound.jingle();
			Cozy.world.FX.splash(places.pot.clone().add(new THREE.Vector3(0, .25, 0)), 14, "#FFE3A8");
			Cozy.events.emit("cooked", recipe);
			const known = RECIPES.filter((r) => progress.get("dish_" + r.id) > 0).length;
			ui.toast(recipe.id === "cat_treat" ? `${recipe.name} is ready! ${"★".repeat(s.stars)} Mochi gobbles it up.` : `${recipe.name} is ready! ${"★".repeat(s.stars)} It's in your Cookbook (${known} of ${RECIPES.length}). Try a new recipe next!`, 6, pictureEl("dishes", recipe.name));
			s.step = "done";
		}
		return {
			id: "cooking",
			name: "Campfire Cooking",
			key: 6,
			station: places.campfire,
			focus: places.campfire,
			from: places.campfireFrom,
			distance: 5.5,
			pitch: .5,
			hint: "Cook what you caught and grew. Q/E pick a recipe, J opens the cookbook.",
			enter() {
				if (s.step !== "asking") s.step = "choose";
				sound.startLoop("fire");
				setBook(false);
			},
			exit() {
				sound.stopLoop("fire");
				sound.stopLoop("sizzle");
				if (s.step !== "asking") s.step = "choose";
				world.campfire.heat = .35;
				setBook(false);
			},
			update(dt, time, active) {
				if (!active) {
					cookTag.place(null);
					return;
				}
				const input = game.input;
				const pressed = input.primaryPressed;
				let recipe = RECIPES[s.recipe];
				if (input.pressed("KeyJ")) setBook(!showBook);
				s.crackleTimer -= dt;
				if (s.crackleTimer <= 0) {
					s.crackleTimer = .4 + Math.random() * 1.6 * (1.2 - world.campfire.heat);
					sound.crackle();
				}
				switch (s.step) {
					case "choose":
						if (input.pressed("KeyQ")) {
							s.recipe = (s.recipe + RECIPES.length - 1) % RECIPES.length;
							sound.tick(.05, 1800);
						}
						if (input.pressed("KeyE")) {
							s.recipe = (s.recipe + 1) % RECIPES.length;
							sound.tick(.05, 1800);
						}
						world.campfire.heat += (.35 - world.campfire.heat) * Math.min(1, dt * 2);
						if (pressed) {
							const { missing } = resolveRecipe(RECIPES[s.recipe]);
							if (missing.length) ui.toast(`You need ${missing.map((item) => item.label).join(" + ")}. Catch or grow it first.`, 4);
							else {
								s.step = "prep";
								s.chops = 0;
							}
						}
						break;
					case "prep":
						if (pressed) {
							s.chops++;
							sound.chop();
							Cozy.world.FX.splash(places.crate.clone(), 3, s.chops % 2 ? "#FFE3A8" : "#9ED99A");
							if (s.chops >= 4) {
								s.step = "cook";
								s.heat = .25;
								s.progress = 0;
								s.inZone = 0;
								s.total = 0;
								sound.startLoop("sizzle");
							}
						}
						break;
					case "cook": {
						s.heat = Cozy.clamp01(s.heat + (input.primaryHeld ? .45 : -.28) * dt);
						const [low, high] = recipe.heat;
						const inZone = s.heat >= low && s.heat <= high;
						s.total += dt;
						if (inZone) s.inZone += dt;
						s.progress = Math.min(1, s.progress + dt / recipe.seconds * (inZone ? 1 : .3));
						world.campfire.heat = s.heat;
						sound.setLoopVolume("sizzle", .3 + s.heat * 1.4);
						s.steamTimer -= dt;
						if (s.steamTimer <= 0) {
							s.steamTimer = s.heat > .88 ? .12 : .35;
							const smoky = s.heat > .88;
							Cozy.world.FX.puff(places.pot.clone().add(new THREE.Vector3(Cozy.rand(-.08, .08), .1, Cozy.rand(-.08, .08))), smoky ? "#8A8480" : "#FFFFFF", smoky ? .5 : .35);
						}
						if (s.progress >= 1) serve();
						break;
					}
					case "asking":
						world.campfire.heat += (.45 - world.campfire.heat) * Math.min(1, dt * 2);
						break;
					case "done":
						world.campfire.heat += (.35 - world.campfire.heat) * Math.min(1, dt * 2);
						if (pressed) s.step = "choose";
				}
				recipe = RECIPES[s.recipe];
				ui.show(els.bars, s.step === "cook" || s.step === "asking");
				let title = "";
				let sub = "";
				if (s.step === "choose") {
					const { items, missing } = resolveRecipe(recipe);
					title = `Q  ‹  ${recipe.name}  ›  E`;
					sub = missing.length ? `needs ${missing.map((item) => item.label).join(" + ")} · ${recipe.note}` : `uses ${items.map((item) => `${item.label} (${item.have} in pantry)`).join(" + ")} · click to cook`;
				} else if (s.step === "prep") {
					title = "Chop chop";
					sub = `click to chop (${4 - s.chops} left)`;
				} else if (s.step === "asking") {
					title = "Almost ready...";
					sub = recipe.name;
					ui.bar(els.progress, 1);
				} else if (s.step === "cook") {
					const [low, high] = recipe.heat;
					title = s.heat > .88 ? "Too hot! Let the fire settle" : s.heat < low ? "Hold to fan the fire" : "Just right... keep it cozy";
					sub = `${recipe.name} · keep the flame in the green zone`;
					els.zone.style.left = `${low * 100}%`;
					els.zone.style.width = `${(high - low) * 100}%`;
					els.marker.style.left = `calc(${(s.heat * 100).toFixed(1)}% - 3px)`;
					ui.bar(els.progress, s.progress);
				} else {
					title = `${recipe.name} · ${s.stars} of 3`;
					sub = `Saved in your Cookbook · ${progress.get("dishes")} dishes cooked · Next for a new recipe, or click to cook again`;
				}
				ui.setText(els.title, title);
				ui.setText(els.sub, sub);
				if (s.step === "prep") cookTag.place(places.crate, `🔪 Click to chop! (${4 - s.chops} left)`, .6);
				else if (s.step === "cook") cookTag.place(places.pot, s.heat < recipe.heat[0] ? "🔥 Hold to fan the fire" : s.heat > .88 ? "Let go! Too hot" : "Just right!", .9);
				else if (s.step === "choose" && !resolveRecipe(recipe).missing.length) cookTag.place(places.pot, `🍳 Click to cook ${recipe.name}`, .9);
				else cookTag.place(null);
				if (showBook && Math.random() < dt * 2) renderBook();
			}
		};
	}
	const CAT_NAME = "Mochi";
	const CAT_LINES = {
		catch: [
			"{cat} stares at your {fish} with enormous eyes.",
			"{cat} meows approvingly at the {fish}.",
			"{cat} pretends not to care about the {fish}."
		],
		treat: ["{cat} crunches the treat and purrs like a little engine.", "{cat} headbutts your hand. Best day ever."],
		harvest: ["{cat} sniffs the {crop} and sneezes."]
	};
	function createCat(game) {
		const cat = game.world.cat;
		const state = {
			excited: 0,
			look: 0,
			lookTarget: 0,
			lookTimer: 2,
			blinkTimer: 3,
			blink: 0,
			sleep: 0,
			nuzzle: 0,
			zzzTimer: 0,
			meowCooldown: 0
		};
		const say = (key, values) => {
			let line = Cozy.randomFrom(CAT_LINES[key]).replace("{cat}", CAT_NAME);
			for (const [name, value] of Object.entries(values || {})) line = line.replace(`{${name}}`, value);
			ui.toast(line, 4);
		};
		Cozy.events.on("bite", () => {
			state.excited = Math.max(state.excited, 1.5);
		});
		Cozy.events.on("catch", (fish) => {
			state.excited = 4;
			if (state.meowCooldown <= 0) {
				sound.meow();
				state.meowCooldown = 6;
			}
			if (Math.random() < .35) state.sayLater = {
				at: 1.8,
				key: "catch",
				values: { fish: fish.name }
			};
		});
		Cozy.events.on("cooked", (recipe) => {
			if (recipe.id === "cat_treat") {
				progress.add("cat_treats");
				state.excited = 3;
				state.nuzzle = 2;
				sound.purr(2.4);
				say("treat");
			}
		});
		const catTag = floatTag(game);
		function friendship() {
			return Math.min(5, Math.floor(progress.get("cat_pets") / 8) + progress.get("cat_treats"));
		}
		return {
			name: CAT_NAME,
			hit: cat.hit,
			friendship,
			isHome: () => true,
			pet() {
				const pets = progress.add("cat_pets");
				state.nuzzle = 1.6;
				state.sleep = Math.min(state.sleep, .4);
				sound.purr(1.8);
				const top = cat.root.position.clone().add(new THREE.Vector3(0, .6, 0));
				Cozy.world.FX.splash(top, 6, "#FF9EB5");
				if (pets === 1) ui.toast(`This is ${CAT_NAME}, the dock cat. She likes chin scratches and fish.`, 5);
				else if (pets % 8 === 0) ui.toast(`${CAT_NAME} trusts you a little more (friendship ${friendship()})`, 3);
			},
			update(dt, time) {
				const near = game.world.camera.position.distanceTo(cat.root.position) < 11;
				catTag.place(near && progress.get("cat_pets") < 3 ? cat.root.position : null, `🐱 Click to pet ${CAT_NAME}`, .75);
				if (state.sayLater) {
					state.sayLater.at -= dt;
					if (state.sayLater.at <= 0) {
						say(state.sayLater.key, state.sayLater.values);
						state.sayLater = null;
					}
				}
				state.excited = Math.max(0, state.excited - dt);
				state.nuzzle = Math.max(0, state.nuzzle - dt);
				state.meowCooldown -= dt;
				const wantsSleep = (game.world.night > .7 || game.world.rain > .6) && state.excited <= 0 && state.nuzzle <= 0 ? 1 : 0;
				state.sleep += (wantsSleep - state.sleep) * Math.min(1, dt * .8);
				const sleep = state.sleep;
				cat.body.rotation.x = -.08 * (1 - sleep) + Math.sin(time * 1.4) * .01;
				cat.body.position.y = -.1 * sleep;
				cat.body.scale.set(1 + .12 * sleep, 1 - .25 * sleep, 1 + .1 * sleep);
				const hop = state.excited > 3 ? Math.abs(Math.sin(time * 9)) * .05 : 0;
				cat.root.position.y = game.world.places.cat.y + hop;
				state.lookTimer -= dt;
				if (state.lookTimer <= 0) {
					state.lookTimer = 2 + Math.random() * 4;
					state.lookTarget = Cozy.rand(-.7, .7);
				}
				const target = state.excited > 0 ? -.35 : state.lookTarget;
				state.look += (target - state.look) * Math.min(1, dt * 3);
				cat.head.rotation.y = state.look * (1 - sleep);
				cat.head.rotation.x = .55 * sleep + (state.nuzzle > 0 ? Math.sin(time * 6) * .15 : 0);
				cat.head.rotation.z = state.nuzzle > 0 ? Math.sin(time * 5) * .2 : 0;
				cat.head.position.y = .36 - .12 * sleep;
				state.blinkTimer -= dt;
				if (state.blinkTimer <= 0) {
					state.blinkTimer = 2.5 + Math.random() * 4;
					state.blink = .15;
				}
				state.blink -= dt;
				const closed = sleep > .5 || state.nuzzle > 0 || state.blink > 0;
				cat.eyes.forEach((eye) => {
					eye.scale.y = closed ? .003 : .022;
				});
				cat.ears.forEach((ear, index) => {
					ear.rotation.x = Math.max(0, Math.sin(time * .7 + index * 2) - .96) * 6;
				});
				const speed = state.excited > 0 ? 6 : 1.6;
				const amount = state.excited > 0 ? .35 : .22;
				cat.tail.forEach((pivot, index) => {
					const curl = .35 * sleep;
					pivot.rotation.y = Math.sin(time * speed - index * .6) * amount * (1 - sleep * .8) + curl;
					pivot.rotation.x = index === 0 ? .35 - .3 * sleep : -.05;
				});
				if (sleep > .8) {
					state.zzzTimer -= dt;
					if (state.zzzTimer <= 0) {
						state.zzzTimer = 1.6;
						Cozy.world.FX.puff(cat.root.position.clone().add(new THREE.Vector3(.05, .45, 0)), "#DDE6FF", .25);
					}
				}
			}
		};
	}
	Cozy.activities = {
		createCooking,
		createCat,
		RECIPES,
		createFishing,
		createGarden,
		createTea,
		createBirds,
		createViewpoint,
		SEEDS,
		FISH,
		RARITY,
		BIRDS,
		fishSpeciesCount: () => fishBook.speciesCount(),
		birdSpeciesCount: () => BIRDS.filter((b) => progress.get("bird_" + b.name) > 0).length,
		/** What's been found so far, for the Goals list (CozyGame). */
		collections: () => ({
			fish: [fishBook.speciesCount(), FISH.length],
			birds: [BIRDS.filter((b) => progress.get("bird_" + b.name) > 0).length, BIRDS.length],
			dishes: [RECIPES.filter((r) => progress.get("dish_" + r.id) > 0).length, RECIPES.length],
			plants: [SEEDS.filter((seed) => progress.get("harvest_" + seed.name) > 0).length, SEEDS.length]
		})
	};
}
//#endregion
//#region src/games/cozy/island/core.ts
/** Builds the core of one island into `Cozy`. env: { root, saved, onSave, sharedAudio }. */
function installCore(Cozy, env) {
	const root = env.root;
	function mulberry32(seed) {
		return function() {
			seed |= 0;
			seed = seed + 1831565813 | 0;
			let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
			t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
			return ((t ^ t >>> 14) >>> 0) / 4294967296;
		};
	}
	Cozy.rng = mulberry32(7);
	Cozy.rand = function(min, max) {
		return min + (max - min) * Cozy.rng();
	};
	Cozy.randomFrom = function(list) {
		return list[Math.floor(Math.random() * list.length)];
	};
	const permutation = /* @__PURE__ */ new Uint8Array(512);
	(function buildPermutation() {
		const table = [];
		for (let i = 0; i < 256; i++) table.push(i);
		const shuffle = mulberry32(1337);
		for (let i = 255; i > 0; i--) {
			const j = Math.floor(shuffle() * (i + 1));
			const swap = table[i];
			table[i] = table[j];
			table[j] = swap;
		}
		for (let i = 0; i < 512; i++) permutation[i] = table[i & 255];
	})();
	function fade(t) {
		return t * t * t * (t * (t * 6 - 15) + 10);
	}
	function gradient(hash, x, y) {
		switch (hash & 7) {
			case 0: return x + y;
			case 1: return -x + y;
			case 2: return x - y;
			case 3: return -x - y;
			case 4: return x;
			case 5: return -x;
			case 6: return y;
			default: return -y;
		}
	}
	function lerp(t, a, b) {
		return a + t * (b - a);
	}
	/** Classic 2D Perlin noise, roughly in [-1, 1]. */
	Cozy.noise2 = function(x, y) {
		const cellX = Math.floor(x) & 255;
		const cellY = Math.floor(y) & 255;
		x -= Math.floor(x);
		y -= Math.floor(y);
		const u = fade(x);
		const v = fade(y);
		const a = permutation[cellX] + cellY;
		const b = permutation[cellX + 1] + cellY;
		return lerp(v, lerp(u, gradient(permutation[a], x, y), gradient(permutation[b], x - 1, y)), lerp(u, gradient(permutation[a + 1], x, y - 1), gradient(permutation[b + 1], x - 1, y - 1)));
	};
	Cozy.clamp01 = function(value) {
		return Math.max(0, Math.min(1, value));
	};
	Cozy.smoothstep = function(edge0, edge1, x) {
		const t = Cozy.clamp01((x - edge0) / (edge1 - edge0));
		return t * t * (3 - 2 * t);
	};
	/** In-memory copy of the island's save (same keys the original kept in localStorage, values kept as JSON text so
	*  every read is a fresh copy). Changes go to env.onSave about 2 s after the last one. */
	const SAVE_KEY = /^(p\.[A-Za-z0-9_ -]{1,40}|garden\.\d{1,2}|pantry|pantryInit|fishBest)$/;
	const SAVE_DELAY_MS = 2e3;
	const SAVE_LIMIT = 6e4;
	const memory = /* @__PURE__ */ new Map();
	if (env.saved && typeof env.saved === "object") {
		for (const [key, value] of Object.entries(env.saved)) if (SAVE_KEY.test(key) && value !== void 0) try {
			memory.set(key, JSON.stringify(value));
		} catch (error) {}
	}
	let saveTimer = 0;
	let saveDirty = false;
	function snapshot() {
		const state = {};
		for (const [key, raw] of memory) state[key] = JSON.parse(raw);
		return state;
	}
	function flushSave() {
		window.clearTimeout(saveTimer);
		saveTimer = 0;
		if (!saveDirty || Cozy.dead) return;
		saveDirty = false;
		const state = snapshot();
		if (JSON.stringify(state).length > SAVE_LIMIT) {
			console.warn("Cozy Island: the save is too big to keep");
			return;
		}
		try {
			env.onSave(state);
		} catch (error) {
			console.error(error);
		}
	}
	Cozy.store = {
		get(key, fallback) {
			const raw = memory.get(key);
			return raw === void 0 ? fallback : JSON.parse(raw);
		},
		set(key, value) {
			if (!SAVE_KEY.test(key)) return;
			const raw = JSON.stringify(value);
			if (memory.get(key) === raw) return;
			memory.set(key, raw);
			saveDirty = true;
			if (!saveTimer) saveTimer = window.setTimeout(flushSave, SAVE_DELAY_MS);
		},
		snapshot,
		flush: flushSave
	};
	/** Stats + inventory: fish, harvest, tea_cups, mindful_seconds, photos, bird_*, focus_sessions, rare_seeds, eye_rests, stretch_sessions */
	Cozy.progress = {
		get(key) {
			return Cozy.store.get("p." + key, 0);
		},
		add(key, amount) {
			const value = this.get(key) + (amount === void 0 ? 1 : amount);
			Cozy.store.set("p." + key, value);
			return value;
		},
		trySpend(key, amount) {
			const cost = amount === void 0 ? 1 : amount;
			if (this.get(key) < cost) return false;
			this.add(key, -cost);
			return true;
		}
	};
	/** The island follows the real calendar, New Zealand seasons (southern hemisphere). */
	const SEASON_IDS = [
		"spring",
		"summer",
		"autumn",
		"winter"
	];
	const SEASON_NAMES = {
		spring: "Spring",
		summer: "Summer",
		autumn: "Autumn",
		winter: "Winter"
	};
	const listeners = [];
	function calendarSeason(date) {
		const month = date.getMonth();
		if (month >= 2 && month <= 4) return "autumn";
		if (month >= 5 && month <= 7) return "winter";
		if (month >= 8 && month <= 10) return "spring";
		return "summer";
	}
	Cozy.calendarSeason = calendarSeason;
	Cozy.season = {
		IDS: SEASON_IDS,
		NAMES: SEASON_NAMES,
		current() {
			return calendarSeason(/* @__PURE__ */ new Date());
		},
		name(id) {
			return SEASON_NAMES[id || this.current()];
		},
		label() {
			return this.name();
		},
		/** Call now and then: picks up the calendar rolling over to a new season. */
		notifyIfChanged(before) {
			const now = this.current();
			if (now !== before) listeners.forEach((listener) => listener(now, before));
		},
		onChange(listener) {
			listeners.push(listener);
		}
	};
	/** Follows the device clock. */
	Cozy.daytime = {
		/** Target hour 0..24 (the world eases toward it so changes glide). */
		hours() {
			const now = /* @__PURE__ */ new Date();
			return now.getHours() + now.getMinutes() / 60;
		},
		phaseName(hour) {
			if (hour < 5) return "night";
			if (hour < 7.5) return "dawn";
			if (hour < 11) return "morning";
			if (hour < 16.5) return "day";
			if (hour < 20) return "sunset";
			if (hour < 21.5) return "dusk";
			return "night";
		},
		label() {
			const hour = this.hours();
			const clock = `${String(Math.floor(hour)).padStart(2, "0")}:${String(Math.floor(hour % 1 * 60)).padStart(2, "0")}`;
			return `${this.phaseName(hour)} ${clock}`;
		}
	};
	/** Soft rain comes and goes in 3-hour spells, the same for everyone on a given day (seeded by the date).
	*  In winter a "rainy" spell is a grey, snowy day. */
	const RAIN_CHANCE = {
		spring: .35,
		summer: .2,
		autumn: .35,
		winter: .3
	};
	function hash01(text) {
		let hash = 2166136261;
		for (let i = 0; i < text.length; i++) {
			hash ^= text.charCodeAt(i);
			hash = Math.imul(hash, 16777619);
		}
		return (hash >>> 0) % 1e4 / 1e4;
	}
	Cozy.weather = {
		isRaining() {
			const now = /* @__PURE__ */ new Date();
			return hash01(`${now.getFullYear()}-${now.getMonth()}-${now.getDate()}-${Math.floor(now.getHours() / 3)}`) < RAIN_CHANCE[Cozy.season.current()];
		},
		label() {
			return this.isRaining() ? Cozy.season.current() === "winter" ? "snowy" : "rainy" : "clear";
		}
	};
	const eventHandlers = {};
	/** Tiny event bus: 'bite', 'catch' (fish), 'cooked' (recipe), 'harvest' (seed). */
	Cozy.events = {
		on(name, handler) {
			(eventHandlers[name] = eventHandlers[name] || []).push(handler);
		},
		emit(name, data) {
			(eventHandlers[name] || []).forEach((handler) => handler(data));
		}
	};
	/** Ingredients for cooking: fish by species name, crops by seed id; cooked dishes by recipe id. */
	Cozy.pantry = {
		KINDS: [
			"fish",
			"crops",
			"dishes"
		],
		read() {
			const pantry = Cozy.store.get("pantry", {});
			for (const kind of this.KINDS) pantry[kind] = pantry[kind] || {};
			return pantry;
		},
		count(kind, key) {
			return this.read()[kind][key] || 0;
		},
		add(kind, key, amount) {
			const pantry = this.read();
			pantry[kind][key] = Math.max(0, (pantry[kind][key] || 0) + (amount === void 0 ? 1 : amount));
			Cozy.store.set("pantry", pantry);
		},
		take(kind, key, amount) {
			const needed = amount === void 0 ? 1 : amount;
			if (this.count(kind, key) < needed) return false;
			this.add(kind, key, -needed);
			return true;
		}
	};
	/** True while the island must ignore keys and pointer: the maths pop-up is open (paused), a maths moment is
	*  waiting for its answer, or a short grace time after one (so the key that answered it does nothing here). */
	Cozy.blocked = () => Cozy.paused || Cozy.asking || performance.now() < Cozy.blockUntil;
	Cozy.paused = false;
	Cozy.asking = false;
	Cozy.blockUntil = 0;
	const cleanups = [];
	Cozy.listen = (target, type, handler, options) => {
		target.addEventListener(type, handler, options);
		cleanups.push(() => target.removeEventListener(type, handler, options));
	};
	Cozy.removeListeners = () => {
		while (cleanups.length) cleanups.pop()();
	};
	const Input = {
		keysDown: /* @__PURE__ */ new Set(),
		keysPressed: /* @__PURE__ */ new Set(),
		pointer: {
			x: 0,
			y: 0
		},
		left: false,
		right: false,
		leftPressed: false,
		rightPressed: false,
		rightReleased: false,
		rightDragDistance: 0,
		dragX: 0,
		dragY: 0,
		wheel: 0,
		touchOrbit: false,
		touches: /* @__PURE__ */ new Map(),
		pinchDistance: 0,
		/** On-screen buttons call this so a tap does exactly what the matching key does. */
		tap(code) {
			if (!Cozy.blocked()) this.keysPressed.add(code);
		},
		/** Forget every key, button and drag (when the island is paused or a maths moment starts). */
		clear() {
			this.keysDown.clear();
			this.keysPressed.clear();
			this.left = false;
			this.right = false;
			this.touches.clear();
			this.pinchDistance = 0;
			this.endFrame();
		},
		setPointer(event) {
			const box = root.getBoundingClientRect();
			this.pointer.x = event.clientX - box.left;
			this.pointer.y = event.clientY - box.top;
		},
		init(canvas) {
			Cozy.listen(window, "keydown", (event) => {
				if (Cozy.blocked() || isTyping(event)) return;
				if (!this.keysDown.has(event.code)) this.keysPressed.add(event.code);
				this.keysDown.add(event.code);
				if (event.code === "Space" || event.code.startsWith("Arrow")) event.preventDefault();
			});
			Cozy.listen(window, "keyup", (event) => {
				this.keysDown.delete(event.code);
			});
			Cozy.listen(window, "blur", () => {
				this.keysDown.clear();
				this.left = false;
				this.right = false;
			});
			canvas.addEventListener("contextmenu", (event) => event.preventDefault());
			canvas.addEventListener("pointerdown", (event) => {
				if (Cozy.blocked()) return;
				try {
					canvas.setPointerCapture(event.pointerId);
				} catch (error) {}
				this.setPointer(event);
				if (event.pointerType === "touch") {
					this.touches.set(event.pointerId, {
						x: event.clientX,
						y: event.clientY
					});
					if (this.touches.size === 2) {
						this.left = false;
						this.leftPressed = false;
						this.pinchDistance = this.touchSpread();
						return;
					}
					if (this.touches.size > 2) return;
				}
				if (event.button === 0) {
					this.left = true;
					this.leftPressed = true;
				} else if (event.button === 2) {
					this.right = true;
					this.rightPressed = true;
					this.rightDragDistance = 0;
				}
			});
			const releaseTouch = (event) => {
				if (event.pointerType !== "touch") return;
				this.touches.delete(event.pointerId);
				if (this.touches.size < 2) this.pinchDistance = 0;
			};
			canvas.addEventListener("pointercancel", (event) => {
				releaseTouch(event);
				this.left = false;
			});
			canvas.addEventListener("pointerup", (event) => {
				releaseTouch(event);
				if (event.button === 0) this.left = false;
				else if (event.button === 2) {
					this.right = false;
					this.rightReleased = true;
				}
			});
			canvas.addEventListener("pointermove", (event) => {
				if (Cozy.blocked()) return;
				if (event.pointerType === "touch" && this.touches.has(event.pointerId)) {
					const last = this.touches.get(event.pointerId);
					const dx = event.clientX - last.x;
					const dy = event.clientY - last.y;
					last.x = event.clientX;
					last.y = event.clientY;
					if (this.touches.size >= 2) {
						this.dragX += dx / this.touches.size;
						this.dragY += dy / this.touches.size;
						const spread = this.touchSpread();
						if (this.pinchDistance > 0 && spread > 0) this.wheel += (this.pinchDistance / spread - 1) * 10;
						this.pinchDistance = spread;
						return;
					}
					if (this.touchOrbit) {
						this.dragX += dx;
						this.dragY += dy;
					}
				}
				this.setPointer(event);
				if (this.right) {
					this.dragX += event.movementX;
					this.dragY += event.movementY;
					this.rightDragDistance += Math.abs(event.movementX) + Math.abs(event.movementY);
				}
			});
			canvas.addEventListener("wheel", (event) => {
				event.preventDefault();
				if (!Cozy.blocked()) this.wheel += Math.sign(event.deltaY);
			}, { passive: false });
		},
		touchSpread() {
			const points = [...this.touches.values()];
			if (points.length < 2) return 0;
			return Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
		},
		pressed(code) {
			return this.keysPressed.has(code);
		},
		get primaryPressed() {
			return this.leftPressed || this.pressed("Space");
		},
		get primaryHeld() {
			return this.left || this.keysDown.has("Space");
		},
		endFrame() {
			this.keysPressed.clear();
			this.leftPressed = false;
			this.rightPressed = false;
			this.rightReleased = false;
			this.dragX = 0;
			this.dragY = 0;
			this.wheel = 0;
		}
	};
	/** Keys typed into a box, a dialog (the maths pop-up) or another page control are not island keys. */
	function isTyping(event) {
		if (event.ctrlKey || event.metaKey || event.altKey) return true;
		const target = event.target;
		if (!target || !target.closest || target === document.body || target === document.documentElement) return false;
		if (target.closest("input, textarea, select, [contenteditable=\"\"], [contenteditable=\"true\"], dialog, [role=\"dialog\"], [role=\"alertdialog\"]")) return true;
		return !root.contains(target) && !!target.closest("button, a, [role=\"button\"]");
	}
	Cozy.input = Input;
	/** Asks the site's maths question for a reward moment ('fish' | 'garden' | 'cook' | 'bird').
	*  Only one at a time: returns false (and asks nothing) while another is waiting. Input is ignored while it
	*  waits; `done(right)` runs once it is answered, unless the island was closed meanwhile. A failed ask counts
	*  as not right, so no reward is given without an answer. */
	Cozy.askMaths = (activity, done) => {
		if (Cozy.asking || Cozy.dead) return false;
		Cozy.asking = true;
		Input.clear();
		let answer;
		try {
			answer = Promise.resolve(env.ask(activity));
		} catch (error) {
			answer = Promise.reject(error);
		}
		answer.then((right) => right === true, (error) => {
			console.error(error);
			return false;
		}).then((right) => {
			Cozy.asking = false;
			Cozy.blockUntil = performance.now() + 300;
			Input.clear();
			if (!Cozy.dead) try {
				done(right);
			} catch (error) {
				console.error(error);
			}
		});
		return true;
	};
	const TOUCH_SCREEN = !!(window.matchMedia && window.matchMedia("(hover: none) and (pointer: coarse)").matches);
	/** On phones and tablets the hints say "tap" instead of "click". */
	function forScreen(text) {
		if (!TOUCH_SCREEN || typeof text !== "string") return text;
		return text.replace(/\bClick\b/g, "Tap").replace(/\bclick\b/g, "tap").replace(/\bclicking\b/g, "tapping").replace(/\bQ\s+‹\s*/g, "‹ ").replace(/\s*›\s+E\b/g, " ›").replace(/\bQ\/E (pick|change|choose)\b/g, "the ‹ › buttons $1").replace(/\bQ\/E\b/g, "‹ ›").replace(/ or Space\b/g, "").replace(/\bJ (journal|opens)\b/g, (match, word) => word === "journal" ? "journal" : "the Journal button opens").replace(/([.!?]\s+)the Journal button/g, "$1The Journal button");
	}
	Cozy.ui = {
		touchScreen: TOUCH_SCREEN,
		/** The island's root element (for labels that float over the 3D scene). */
		root,
		/** The island's own elements: id "fish-hint" is #ci-fish-hint inside the island root. */
		el(id) {
			return root.querySelector("#ci-" + id);
		},
		setText(element, text) {
			text = forScreen(text);
			if (element && element.textContent !== text) element.textContent = text;
		},
		show(element, visible) {
			if (!element) return;
			const display = visible ? "" : "none";
			if (element.style.display !== display) element.style.display = display;
		},
		toastTimer: 0,
		clearToast() {
			this.toastTimer = 0;
			const toast = this.el("toast");
			if (toast) toast.classList.remove("ci-visible");
		},
		toast(text, seconds, picture) {
			const toast = this.el("toast");
			if (!toast || Cozy.dead) return;
			toast.textContent = forScreen(text);
			toast.classList.toggle("ci-toast--pic", !!picture);
			if (picture) toast.prepend(picture);
			toast.classList.add("ci-visible");
			this.toastTimer = seconds || 4;
		},
		tooltip(text) {
			const tip = this.el("tooltip");
			if (!text) {
				this.show(tip, false);
				return;
			}
			this.setText(tip, text);
			this.show(tip, true);
			tip.style.transform = `translate(${Input.pointer.x + 18}px, ${Input.pointer.y + 10}px)`;
		},
		update(dt) {
			if (this.toastTimer > 0) {
				this.toastTimer -= dt;
				if (this.toastTimer <= 0) this.clearToast();
			}
		},
		bar(element, value) {
			if (element) element.style.width = `${Math.round(Cozy.clamp01(value) * 1e3) / 10}%`;
		}
	};
	const Sound = {
		ctx: null,
		master: null,
		muted: false,
		buffers: {},
		timers: {
			lap: 2,
			bird: 3,
			frog: 9,
			cricket: 5,
			owl: 20,
			drip: 0,
			thunder: 40
		},
		loops: {},
		night: 0,
		evening: .7,
		rain: 0,
		roof: 0,
		nodes: [],
		/** Builds the island's sounds on the site's one shared sound player (never a new AudioContext). */
		start() {
			if (this.ctx) return;
			const ctx = env.sharedAudio();
			if (!ctx) return;
			this.ctx = ctx;
			const compressor = ctx.createDynamicsCompressor();
			compressor.threshold.value = -18;
			compressor.ratio.value = 3;
			this.master = ctx.createGain();
			this.master.gain.value = this.muted ? 0 : .85;
			this.master.connect(compressor);
			compressor.connect(ctx.destination);
			this.compressor = compressor;
			this.buffers.white = this.makeNoise("white");
			this.buffers.pink = this.makeNoise("pink");
			this.buffers.brown = this.makeNoise("brown");
			this.startAmbience();
		},
		setMuted(muted) {
			this.muted = !!muted;
			if (this.ctx && this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : .85, this.ctx.currentTime, .15);
		},
		/** Stops every island sound and lets go of the shared player (which stays open for the rest of the site). */
		stop() {
			if (!this.ctx) return;
			for (const node of this.nodes) try {
				node.stop();
			} catch (error) {}
			for (const name of Object.keys(this.loops)) {
				const loop = this.loops[name];
				if (loop && loop.source) try {
					loop.source.stop();
				} catch (error) {}
			}
			this.nodes = [];
			this.loops = {};
			try {
				this.compressor.disconnect();
				this.master.disconnect();
			} catch (error) {}
			this.ctx = null;
		},
		makeNoise(color) {
			const ctx = this.ctx;
			const length = ctx.sampleRate * 3;
			const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
			const data = buffer.getChannelData(0);
			let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
			for (let i = 0; i < length; i++) {
				const white = Math.random() * 2 - 1;
				if (color === "white") data[i] = white * .5;
				else if (color === "pink") {
					b0 = .99886 * b0 + white * .0555179;
					b1 = .99332 * b1 + white * .0750759;
					b2 = .969 * b2 + white * .153852;
					b3 = .8665 * b3 + white * .3104856;
					b4 = .55 * b4 + white * .5329522;
					b5 = -.7616 * b5 - white * .016898;
					data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * .5362) * .11;
					b6 = white * .115926;
				} else {
					last = (last + .02 * white) / 1.02;
					data[i] = last * 3.5;
				}
			}
			return buffer;
		},
		noiseSource(color, loop) {
			const source = this.ctx.createBufferSource();
			source.buffer = this.buffers[color];
			source.loop = !!loop;
			return source;
		},
		/** gain node with attack / release envelope, routed through an optional panner. */
		envelope(startTime, attack, hold, release, peak, pan) {
			const gain = this.ctx.createGain();
			gain.gain.setValueAtTime(1e-4, startTime);
			gain.gain.linearRampToValueAtTime(peak, startTime + attack);
			gain.gain.setValueAtTime(peak, startTime + attack + hold);
			gain.gain.exponentialRampToValueAtTime(1e-4, startTime + attack + hold + release);
			if (pan !== void 0 && this.ctx.createStereoPanner) {
				const panner = this.ctx.createStereoPanner();
				panner.pan.value = pan;
				gain.connect(panner);
				panner.connect(this.master);
			} else gain.connect(this.master);
			return gain;
		},
		startAmbience() {
			const ctx = this.ctx;
			const water = this.noiseSource("brown", true);
			const waterFilter = ctx.createBiquadFilter();
			waterFilter.type = "lowpass";
			waterFilter.frequency.value = 420;
			const waterGain = ctx.createGain();
			waterGain.gain.value = .22;
			const waterLfo = ctx.createOscillator();
			waterLfo.frequency.value = .11;
			const waterLfoDepth = ctx.createGain();
			waterLfoDepth.gain.value = .08;
			waterLfo.connect(waterLfoDepth);
			waterLfoDepth.connect(waterGain.gain);
			water.connect(waterFilter);
			waterFilter.connect(waterGain);
			waterGain.connect(this.master);
			water.start();
			waterLfo.start();
			this.nodes.push(water, waterLfo);
			const wind = this.noiseSource("pink", true);
			const windFilter = ctx.createBiquadFilter();
			windFilter.type = "bandpass";
			windFilter.frequency.value = 650;
			windFilter.Q.value = .6;
			const windSweep = ctx.createOscillator();
			windSweep.frequency.value = .045;
			const windSweepDepth = ctx.createGain();
			windSweepDepth.gain.value = 260;
			windSweep.connect(windSweepDepth);
			windSweepDepth.connect(windFilter.frequency);
			const windGain = ctx.createGain();
			windGain.gain.value = .05;
			wind.connect(windFilter);
			windFilter.connect(windGain);
			windGain.connect(this.master);
			wind.start(0, 1.3);
			windSweep.start();
			this.nodes.push(wind, windSweep);
		},
		update(dt) {
			if (!this.ctx) return;
			const timers = this.timers;
			timers.lap -= dt;
			timers.bird -= dt;
			timers.frog -= dt;
			timers.cricket -= dt;
			timers.owl -= dt;
			timers.drip -= dt;
			timers.thunder -= dt;
			if (this.rain > .04) {
				this.startLoop("rain");
				this.setLoopVolume("rain", this.rain);
				if (timers.drip <= 0) {
					timers.drip = .05 + Math.random() * .12 / Math.max(.2, this.rain * (.4 + this.roof));
					this.tick(.012 + .05 * this.roof * Math.random(), 600 + Math.random() * (this.roof > .3 ? 900 : 2600));
				}
				if (timers.thunder <= 0) {
					timers.thunder = 70 + Math.random() * 90;
					if (this.rain > .7) this.thunder();
				}
			} else if (this.loops.rain) this.stopLoop("rain");
			if (timers.lap <= 0) {
				timers.lap = 1.8 + Math.random() * 3.5;
				this.lap();
			}
			if (timers.bird <= 0) {
				timers.bird = (5 + Math.random() * 10) * (1 + this.night * 2);
				if (Math.random() > this.night) this.birdSong(Math.random() * 1.6 - .8, .05);
			}
			if (timers.frog <= 0) {
				timers.frog = (14 + Math.random() * 20) * (1 - this.night * .5);
				this.frog();
			}
			if (timers.cricket <= 0) {
				timers.cricket = this.night > .5 ? 1.2 + Math.random() * 2.5 : 6 + Math.random() * 9;
				if (this.evening > .4) this.crickets();
			}
			if (timers.owl <= 0) {
				timers.owl = 25 + Math.random() * 35;
				if (this.night > .7) this.owl();
			}
			if (this.loops.reel) {
				this.loops.reel.timer -= dt;
				if (this.loops.reel.timer <= 0) {
					this.loops.reel.timer = this.loops.reel.interval;
					this.tick(.05, 3200 + Math.random() * 600);
				}
			}
		},
		lap() {
			const t = this.ctx.currentTime;
			const source = this.noiseSource("pink");
			const filter = this.ctx.createBiquadFilter();
			filter.type = "bandpass";
			filter.frequency.setValueAtTime(380 + Math.random() * 250, t);
			filter.frequency.linearRampToValueAtTime(220, t + .9);
			filter.Q.value = 1.2;
			const gain = this.envelope(t, .25, .1, .8, .07 + Math.random() * .05, Math.random() * 1.2 - .6);
			source.connect(filter);
			filter.connect(gain);
			source.start(t, Math.random() * 2, 1.4);
		},
		birdSong(pan, volume) {
			const t0 = this.ctx.currentTime;
			const notes = 2 + Math.floor(Math.random() * 4);
			const base = 2200 + Math.random() * 1600;
			for (let i = 0; i < notes; i++) {
				const t = t0 + i * (.09 + Math.random() * .08);
				const osc = this.ctx.createOscillator();
				osc.type = "sine";
				const start = base * (.9 + Math.random() * .25);
				osc.frequency.setValueAtTime(start, t);
				osc.frequency.exponentialRampToValueAtTime(start * (1.15 + Math.random() * .35), t + .06);
				osc.frequency.exponentialRampToValueAtTime(start * .95, t + .1);
				const gain = this.envelope(t, .01, .04, .06, volume, pan);
				osc.connect(gain);
				osc.start(t);
				osc.stop(t + .2);
			}
		},
		frog() {
			const t0 = this.ctx.currentTime;
			for (let i = 0; i < 2; i++) {
				const t = t0 + i * .16;
				const osc = this.ctx.createOscillator();
				osc.type = "sawtooth";
				osc.frequency.setValueAtTime(150, t);
				osc.frequency.linearRampToValueAtTime(110, t + .1);
				const filter = this.ctx.createBiquadFilter();
				filter.type = "lowpass";
				filter.frequency.value = 500;
				const gain = this.envelope(t, .01, .05, .06, .035, -.5 + Math.random());
				osc.connect(filter);
				filter.connect(gain);
				osc.start(t);
				osc.stop(t + .2);
			}
		},
		crickets() {
			const t0 = this.ctx.currentTime;
			const pan = Math.random() * 1.6 - .8;
			const pulses = 6 + Math.floor(Math.random() * 6);
			for (let i = 0; i < pulses; i++) {
				const t = t0 + i * .07;
				const osc = this.ctx.createOscillator();
				osc.frequency.value = 4400 + Math.random() * 200;
				const gain = this.envelope(t, .005, .02, .03, .012, pan);
				osc.connect(gain);
				osc.start(t);
				osc.stop(t + .08);
			}
		},
		owl() {
			const t0 = this.ctx.currentTime;
			const pan = Math.random() * 1.4 - .7;
			[
				0,
				.42,
				.62
			].forEach((offset, i) => {
				const t = t0 + offset;
				const osc = this.ctx.createOscillator();
				osc.type = "sine";
				const pitch = i === 0 ? 390 : 360;
				osc.frequency.setValueAtTime(pitch, t);
				osc.frequency.linearRampToValueAtTime(pitch * .9, t + .22);
				const filter = this.ctx.createBiquadFilter();
				filter.type = "lowpass";
				filter.frequency.value = 900;
				const gain = this.envelope(t, .04, .08, .16, i === 0 ? .05 : .035, pan);
				osc.connect(filter);
				filter.connect(gain);
				osc.start(t);
				osc.stop(t + .35);
			});
		},
		/** A soft, distant rumble (never a crack). */
		thunder() {
			if (!this.ctx) return;
			const t = this.ctx.currentTime;
			const source = this.noiseSource("brown");
			const filter = this.ctx.createBiquadFilter();
			filter.type = "lowpass";
			filter.frequency.setValueAtTime(140, t);
			filter.frequency.linearRampToValueAtTime(70, t + 3.5);
			const gain = this.envelope(t, .8, .6, 2.6, .22, Math.random() * 1.2 - .6);
			source.connect(filter);
			filter.connect(gain);
			source.start(t, Math.random(), 4.5);
		},
		/** Wood crackle from the campfire: a few tiny bright clicks. */
		crackle() {
			if (!this.ctx) return;
			const pops = 1 + Math.floor(Math.random() * 3);
			for (let i = 0; i < pops; i++) setTimeout(() => this.tick(.025 + Math.random() * .03, 900 + Math.random() * 1800), i * (30 + Math.random() * 90));
		},
		chop() {
			if (!this.ctx) return;
			const t = this.ctx.currentTime;
			const osc = this.ctx.createOscillator();
			osc.type = "sine";
			osc.frequency.setValueAtTime(210, t);
			osc.frequency.exponentialRampToValueAtTime(90, t + .08);
			const body = this.envelope(t, .002, .01, .08, .16);
			osc.connect(body);
			osc.start(t);
			osc.stop(t + .15);
			this.tick(.07, 2400);
		},
		meow() {
			if (!this.ctx) return;
			const t = this.ctx.currentTime;
			const osc = this.ctx.createOscillator();
			osc.type = "sawtooth";
			osc.frequency.setValueAtTime(480, t);
			osc.frequency.linearRampToValueAtTime(760, t + .18);
			osc.frequency.linearRampToValueAtTime(430, t + .5);
			const formant = this.ctx.createBiquadFilter();
			formant.type = "bandpass";
			formant.Q.value = 3;
			formant.frequency.setValueAtTime(900, t);
			formant.frequency.linearRampToValueAtTime(1600, t + .2);
			formant.frequency.linearRampToValueAtTime(800, t + .5);
			const gain = this.envelope(t, .05, .25, .2, .09, .3);
			osc.connect(formant);
			formant.connect(gain);
			osc.start(t);
			osc.stop(t + .6);
		},
		purr(seconds) {
			if (!this.ctx) return;
			const t = this.ctx.currentTime;
			const duration = seconds || 1.8;
			const source = this.noiseSource("brown", true);
			const filter = this.ctx.createBiquadFilter();
			filter.type = "lowpass";
			filter.frequency.value = 220;
			const rumble = this.ctx.createGain();
			rumble.gain.value = .5;
			const lfo = this.ctx.createOscillator();
			lfo.frequency.value = 24;
			const lfoDepth = this.ctx.createGain();
			lfoDepth.gain.value = .5;
			lfo.connect(lfoDepth);
			lfoDepth.connect(rumble.gain);
			const gain = this.envelope(t, .25, duration - .6, .35, .5, .25);
			source.connect(filter);
			filter.connect(rumble);
			rumble.connect(gain);
			source.start(t, Math.random() * 2);
			source.stop(t + duration + .1);
			lfo.start(t);
			lfo.stop(t + duration + .1);
		},
		tick(volume, frequency) {
			if (!this.ctx) return;
			const t = this.ctx.currentTime;
			const source = this.noiseSource("white");
			const filter = this.ctx.createBiquadFilter();
			filter.type = "bandpass";
			filter.frequency.value = frequency || 2500;
			filter.Q.value = 4;
			const gain = this.envelope(t, .002, .005, .03, volume || .08);
			source.connect(filter);
			filter.connect(gain);
			source.start(t, Math.random() * 2, .06);
		},
		whoosh() {
			if (!this.ctx) return;
			const t = this.ctx.currentTime;
			const source = this.noiseSource("pink");
			const filter = this.ctx.createBiquadFilter();
			filter.type = "bandpass";
			filter.Q.value = 1.5;
			filter.frequency.setValueAtTime(400, t);
			filter.frequency.exponentialRampToValueAtTime(2200, t + .25);
			filter.frequency.exponentialRampToValueAtTime(600, t + .6);
			const gain = this.envelope(t, .08, .1, .45, .18);
			source.connect(filter);
			filter.connect(gain);
			source.start(t, Math.random(), .8);
		},
		plop(size) {
			if (!this.ctx) return;
			const scale = size || 1;
			const t = this.ctx.currentTime;
			const osc = this.ctx.createOscillator();
			osc.type = "sine";
			osc.frequency.setValueAtTime(520 / Math.sqrt(scale), t);
			osc.frequency.exponentialRampToValueAtTime(140 / Math.sqrt(scale), t + .12);
			const gain = this.envelope(t, .004, .02, .14, .25 * Math.min(1.5, scale));
			osc.connect(gain);
			osc.start(t);
			osc.stop(t + .3);
			this.splash(.4 * scale);
		},
		splash(size) {
			if (!this.ctx) return;
			const t = this.ctx.currentTime;
			const source = this.noiseSource("white");
			const filter = this.ctx.createBiquadFilter();
			filter.type = "lowpass";
			filter.frequency.setValueAtTime(3e3, t);
			filter.frequency.exponentialRampToValueAtTime(500, t + .4);
			const gain = this.envelope(t, .005, .03, .4, .12 * (size || 1));
			source.connect(filter);
			filter.connect(gain);
			source.start(t, Math.random() * 2, .6);
		},
		chime(notes, volume, spacing) {
			if (!this.ctx) return;
			const t0 = this.ctx.currentTime;
			notes.forEach((frequency, i) => {
				const t = t0 + i * (spacing || .12);
				[
					1,
					2.01,
					3.02
				].forEach((partial, j) => {
					const osc = this.ctx.createOscillator();
					osc.frequency.value = frequency * partial;
					const gain = this.envelope(t, .005, .02, 1.4 - j * .35, (volume || .1) / (j + 1));
					osc.connect(gain);
					osc.start(t);
					osc.stop(t + 2);
				});
			});
		},
		jingle() {
			this.chime([
				523,
				659,
				784,
				1047
			], .09, .11);
		},
		softChime() {
			this.chime([659, 880], .07, .25);
		},
		bowl(frequency) {
			if (!this.ctx) return;
			const t = this.ctx.currentTime;
			[
				1,
				2.71,
				5.4
			].forEach((partial, i) => {
				const osc = this.ctx.createOscillator();
				osc.frequency.value = frequency * partial;
				const gain = this.envelope(t, .03, .1, 3.2 - i * .8, .06 / (i + 1));
				osc.connect(gain);
				osc.start(t);
				osc.stop(t + 4);
			});
		},
		snap() {
			this.tick(.25, 1800);
			this.splash(.5);
		},
		pop() {
			if (!this.ctx) return;
			const t = this.ctx.currentTime;
			const osc = this.ctx.createOscillator();
			osc.frequency.setValueAtTime(380, t);
			osc.frequency.exponentialRampToValueAtTime(900, t + .06);
			const gain = this.envelope(t, .003, .02, .08, .15);
			osc.connect(gain);
			osc.start(t);
			osc.stop(t + .15);
		},
		thud() {
			if (!this.ctx) return;
			const t = this.ctx.currentTime;
			const source = this.noiseSource("brown");
			const filter = this.ctx.createBiquadFilter();
			filter.type = "lowpass";
			filter.frequency.value = 300;
			const gain = this.envelope(t, .005, .03, .15, .35);
			source.connect(filter);
			filter.connect(gain);
			source.start(t, Math.random(), .25);
		},
		shutter() {
			this.tick(.2, 4e3);
			setTimeout(() => this.tick(.15, 2500), 70);
		},
		sip() {
			if (!this.ctx) return;
			const t = this.ctx.currentTime;
			const source = this.noiseSource("pink");
			const filter = this.ctx.createBiquadFilter();
			filter.type = "bandpass";
			filter.frequency.setValueAtTime(900, t);
			filter.frequency.linearRampToValueAtTime(1400, t + .35);
			filter.Q.value = 3;
			const gain = this.envelope(t, .08, .15, .2, .09);
			source.connect(filter);
			filter.connect(gain);
			source.start(t, Math.random(), .6);
		},
		/** Continuous filtered-noise loops: 'pour' (watering / tea), 'kettle', 'sizzle' (pan), 'fire' (campfire). */
		startLoop(name) {
			if (!this.ctx || this.loops[name]) return;
			const LOOPS = {
				pour: {
					noise: "pink",
					type: "bandpass",
					frequency: 1500,
					q: .9,
					gain: .12
				},
				kettle: {
					noise: "brown",
					type: "bandpass",
					frequency: 260,
					q: 2,
					gain: .25
				},
				sizzle: {
					noise: "white",
					type: "bandpass",
					frequency: 4200,
					q: .8,
					gain: .05
				},
				fire: {
					noise: "brown",
					type: "lowpass",
					frequency: 380,
					q: .7,
					gain: .16
				},
				rain: {
					noise: "pink",
					type: "lowpass",
					frequency: 2800,
					q: .4,
					gain: .14
				}
			};
			const config = LOOPS[name] || LOOPS.pour;
			const t = this.ctx.currentTime;
			const source = this.noiseSource(config.noise, true);
			const filter = this.ctx.createBiquadFilter();
			filter.type = config.type;
			filter.frequency.value = config.frequency;
			filter.Q.value = config.q;
			const gain = this.ctx.createGain();
			gain.gain.setValueAtTime(1e-4, t);
			gain.gain.exponentialRampToValueAtTime(config.gain, t + .4);
			source.connect(filter);
			filter.connect(gain);
			gain.connect(this.master);
			source.start(t, Math.random() * 2);
			this.loops[name] = {
				source,
				gain,
				filter,
				base: config.gain
			};
		},
		/** 0..1 volume multiplier for a running loop. */
		setLoopVolume(name, amount) {
			const loop = this.loops[name];
			if (loop && loop.gain && loop.base) loop.gain.gain.setTargetAtTime(Math.max(1e-4, loop.base * amount), this.ctx.currentTime, .15);
		},
		setLoopPitch(name, frequency) {
			const loop = this.loops[name];
			if (loop && loop.filter) loop.filter.frequency.setTargetAtTime(frequency, this.ctx.currentTime, .2);
		},
		stopLoop(name) {
			const loop = this.loops[name];
			if (!loop || !this.ctx) return;
			const t = this.ctx.currentTime;
			if (loop.gain) {
				loop.gain.gain.cancelScheduledValues(t);
				loop.gain.gain.setTargetAtTime(1e-4, t, .12);
				loop.source.stop(t + .6);
			}
			delete this.loops[name];
		},
		startReel(interval) {
			this.loops.reel = {
				timer: 0,
				interval: interval || .07
			};
		},
		stopReel() {
			delete this.loops.reel;
		}
	};
	Object.keys(Sound).forEach((key) => {
		const method = Sound[key];
		if (typeof method !== "function" || key === "start" || key === "setMuted" || key === "stop") return;
		Sound[key] = function soundIfReady(...args) {
			if (!this.ctx) return;
			return method.apply(this, args);
		};
	});
	Cozy.sound = Sound;
}
//#endregion
//#region src/games/cozy/island/main.ts
/** Builds the island inside `root` (the .ci-root element) and starts its loop. */
function runIsland(Cozy, THREE, root) {
	const ui = Cozy.ui;
	const sound = Cozy.sound;
	const input = Cozy.input;
	const progress = Cozy.progress;
	const appEl = ui.el("app");
	const world = Cozy.world.build(appEl);
	const canvas = world.renderer.domElement;
	input.init(canvas);
	const raycaster = new THREE.Raycaster();
	const ndc = new THREE.Vector2();
	function pick(objects) {
		const width = Math.max(1, canvas.clientWidth);
		const height = Math.max(1, canvas.clientHeight);
		ndc.set(input.pointer.x / width * 2 - 1, -(input.pointer.y / height) * 2 + 1);
		raycaster.setFromCamera(ndc, world.camera);
		const hits = raycaster.intersectObjects(objects, false);
		return hits.length ? hits[0] : null;
	}
	const EXPLORE = {
		focus: new THREE.Vector3(2, .5, 0),
		yaw: .85,
		pitch: .55,
		distance: 42
	};
	const rig = {
		focus: EXPLORE.focus.clone(),
		yaw: EXPLORE.yaw,
		pitch: EXPLORE.pitch,
		distance: EXPLORE.distance,
		current: {
			focus: EXPLORE.focus.clone(),
			yaw: EXPLORE.yaw,
			pitch: EXPLORE.pitch,
			distance: EXPLORE.distance
		}
	};
	/** Narrow, tall screens (phones held upright) step back a little so the whole island fits. */
	function exploreDistance() {
		const aspect = world.camera.aspect || 1;
		return aspect < 1 ? Math.min(70, EXPLORE.distance / Math.max(.55, aspect)) : EXPLORE.distance;
	}
	function focusRig(activity) {
		if (!activity) {
			rig.focus.copy(EXPLORE.focus);
			rig.yaw = EXPLORE.yaw;
			rig.pitch = EXPLORE.pitch;
			rig.distance = exploreDistance();
			return;
		}
		rig.focus.copy(activity.focus).add(new THREE.Vector3(0, 1, 0));
		rig.pitch = activity.pitch;
		rig.distance = activity.distance;
		if (activity.from) {
			const dx = activity.from.x - activity.focus.x;
			const dz = activity.from.z - activity.focus.z;
			rig.yaw = Math.atan2(dx, dz);
		}
		frameWithoutOcclusion();
	}
	const occluders = [];
	world.scene.traverse((object) => {
		if (object.isMesh && !object.userData.noOcclude && !(object.material && object.material.transparent)) occluders.push(object);
	});
	const occlusionRay = new THREE.Raycaster();
	function cameraOffset(yaw, pitch, distance) {
		return new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(distance);
	}
	/** Distance from the focus to the first blocking surface along a few rays
	*  that cover the centre and edges of the view. */
	function clearDistance(focus, yaw, pitch, distance) {
		const ignoreNear = 1.3;
		const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
		const camera = focus.clone().add(cameraOffset(yaw, pitch, distance));
		const halfWidth = Math.max(1.2, distance * .42);
		let nearest = distance;
		[
			-1,
			-.5,
			0,
			.5,
			1
		].forEach((side) => {
			const origin = focus.clone().addScaledVector(right, side * halfWidth);
			const toCamera = camera.clone().sub(origin);
			const length = toCamera.length();
			occlusionRay.set(origin, toCamera.normalize());
			occlusionRay.near = ignoreNear;
			occlusionRay.far = length;
			const hit = occlusionRay.intersectObjects(occluders, false)[0];
			if (hit) nearest = Math.min(nearest, hit.distance);
		});
		return nearest;
	}
	function frameWithoutOcclusion() {
		const preferredYaw = rig.yaw;
		let bestYaw = preferredYaw;
		let bestClear = -1;
		for (let step = 0; step <= 16; step++) {
			const yaw = preferredYaw + (step % 2 ? 1 : -1) * Math.ceil(step / 2) * .17;
			const clear = clearDistance(rig.focus, yaw, rig.pitch, rig.distance);
			if (clear >= rig.distance - .01) {
				rig.yaw = yaw;
				return;
			}
			if (clear > bestClear) {
				bestClear = clear;
				bestYaw = yaw;
			}
		}
		rig.yaw = bestYaw;
		rig.distance = Math.max(2.5, bestClear - .6);
	}
	const reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
	function updateRig(dt, time) {
		if (input.dragX || input.dragY) {
			rig.yaw -= input.dragX * .005;
			rig.pitch = Math.min(1.35, Math.max(.06, rig.pitch + input.dragY * .003));
		}
		if (input.wheel) rig.distance = Math.min(80, Math.max(2.5, rig.distance * (1 + input.wheel * .1)));
		const k = 1 - Math.exp(-3.5 * dt);
		const c = rig.current;
		let deltaYaw = rig.yaw - c.yaw;
		deltaYaw = Math.atan2(Math.sin(deltaYaw), Math.cos(deltaYaw));
		c.yaw += deltaYaw * k;
		c.pitch += (rig.pitch - c.pitch) * k;
		c.distance += (rig.distance - c.distance) * k;
		c.focus.lerp(rig.focus, k);
		const swayAmount = reduceMotion ? 0 : .12;
		const sway = new THREE.Vector3(Math.sin(time * .25), Math.sin(time * .32 + 1) * .5, Math.cos(time * .18)).multiplyScalar(swayAmount);
		const offset = new THREE.Vector3(Math.sin(c.yaw) * Math.cos(c.pitch), Math.sin(c.pitch), Math.cos(c.yaw) * Math.cos(c.pitch)).multiplyScalar(c.distance);
		world.camera.position.copy(c.focus).add(offset).add(sway);
		world.camera.lookAt(c.focus);
		world.sky.position.copy(world.camera.position);
	}
	const game = {
		world,
		input,
		pick,
		refocus: (activity) => focusRig(activity)
	};
	const A = Cozy.activities;
	const activities = [
		A.createFishing(game),
		A.createGarden(game),
		A.createTea(game),
		A.createBirds(game),
		A.createViewpoint(game),
		A.createCooking(game)
	];
	const cat = A.createCat(game);
	let catHovered = false;
	const stationHits = [];
	const stationMarkers = [];
	activities.forEach((activity) => {
		const hit = new THREE.Mesh(new THREE.SphereGeometry(1.8, 10, 8), new THREE.MeshBasicMaterial({
			transparent: true,
			opacity: 0,
			depthWrite: false
		}));
		hit.position.copy(activity.station).add(new THREE.Vector3(0, .8, 0));
		hit.userData.activity = activity;
		world.scene.add(hit);
		stationHits.push(hit);
		const marker = new THREE.Group();
		const gem = new THREE.Mesh(new THREE.OctahedronGeometry(.4, 0), Cozy.world.material("#FFD08A", { emissive: 1.4 }));
		marker.add(gem);
		const glow = Cozy.world.glowSprite("#FFC46B", 2.6, .75);
		marker.add(glow);
		const beam = new THREE.Mesh(new THREE.CylinderGeometry(.06, .32, 3, 10, 1, true), new THREE.MeshBasicMaterial({
			color: "#FFD79A",
			transparent: true,
			opacity: .22,
			depthWrite: false,
			blending: THREE.AdditiveBlending,
			side: THREE.DoubleSide
		}));
		beam.position.y = -1.7;
		marker.add(beam);
		marker.position.copy(activity.station).add(new THREE.Vector3(0, 3.2, 0));
		marker.userData = {
			gem,
			base: marker.position.clone(),
			phase: Math.random() * 6
		};
		world.scene.add(marker);
		stationMarkers.push(marker);
	});
	const els = {
		explore: ui.el("explore"),
		list: ui.el("explore-list"),
		title: ui.el("activity-title"),
		rail: ui.el("mode-rail"),
		railList: ui.el("mode-list"),
		back: ui.el("back-button"),
		actTools: ui.el("act-tools"),
		actPrev: ui.el("act-prev"),
		actNext: ui.el("act-next"),
		actJournal: ui.el("act-journal"),
		actBack: ui.el("act-back"),
		exploreToggle: ui.el("explore-toggle"),
		journal: ui.el("journal"),
		journalRows: ui.el("journal-rows"),
		journalClose: ui.el("journal-close"),
		status: ui.el("island-status")
	};
	const SEASON_WELCOME = {
		spring: "Spring on the island: blossom on the trees, strawberries in the seed bag.",
		summer: "Summer on the island: warm water, bass by the lilies, watermelon seeds.",
		autumn: "Autumn on the island: falling leaves, salmon coming home, pumpkin seeds.",
		winter: "Winter on the island: soft snow, Arctic char under the dock, snowdrop seeds."
	};
	Cozy.events.on("rainbow", () => {
		progress.add("rainbows");
		sound.softChime();
		ui.toast("The rain has stopped. Look, a rainbow over the lake!", 6);
	});
	let shownSeason = Cozy.season.current();
	let seasonCheckTimer = 0;
	let timeLabelTimer = 0;
	let wasRaining = Cozy.weather.isRaining();
	const capital = (word) => word.charAt(0).toUpperCase() + word.slice(1);
	/** A quiet line on the island menu: "Summer · Day · Clear". */
	function showClockLabels() {
		const phase = Cozy.daytime.phaseName(Cozy.daytime.hours());
		ui.setText(els.status, `${Cozy.season.name()} · ${capital(phase)} · ${capital(Cozy.weather.label())}`);
	}
	Cozy.season.onChange((season) => {
		shownSeason = season;
		Cozy.world.applySeason(world, season);
		showClockLabels();
		sound.softChime();
		ui.toast(SEASON_WELCOME[season], 5);
	});
	showClockLabels();
	function updateSeason(dt) {
		timeLabelTimer -= dt;
		if (timeLabelTimer <= 0) {
			timeLabelTimer = 1;
			showClockLabels();
			const raining = Cozy.weather.isRaining();
			if (raining !== wasRaining) {
				wasRaining = raining;
				const snowy = Cozy.season.current() === "winter";
				ui.toast(raining ? snowy ? "A soft, snowy spell settles over the island." : "Soft rain is falling. Fish bite sooner, and the rain waters your garden." : "The sky is clearing up.", 5);
			}
		}
		seasonCheckTimer -= dt;
		if (seasonCheckTimer <= 0) {
			seasonCheckTimer = 60;
			Cozy.season.notifyIfChanged(shownSeason);
		}
	}
	const SHORT_NAMES = {
		fishing: "Fishing",
		garden: "Garden",
		tea: "Tea",
		birds: "Birds",
		viewpoint: "Sunset",
		cooking: "Cooking"
	};
	const ICONS = {
		fishing: "fish",
		garden: "sprout",
		tea: "cup",
		birds: "bird",
		viewpoint: "sunset",
		cooking: "flame"
	};
	const ACTION_LABELS = {
		garden: { cycle: "seed" },
		tea: { cycle: "tea" },
		cooking: {
			cycle: "recipe",
			journal: "Cookbook"
		},
		fishing: { journal: "Fish journal" },
		birds: { journal: "Bird journal" }
	};
	/** A button that never keeps keyboard focus, so Space still casts / reels after a click. */
	function onPress(button, handler) {
		button.addEventListener("click", (event) => {
			event.preventDefault();
			if (!Cozy.blocked()) handler();
			button.blur();
		});
	}
	/** One line icon from the inline SVG sprite (no emoji anywhere in the UI). */
	function svgIcon(name) {
		return `<svg class="ci-ico" aria-hidden="true"><use href="#ci-i-${name}"/></svg>`;
	}
	const railButtons = /* @__PURE__ */ new Map();
	activities.forEach((activity) => {
		const icon = svgIcon(ICONS[activity.id] || "island");
		const short = SHORT_NAMES[activity.id] || activity.name;
		const row = document.createElement("button");
		row.type = "button";
		row.className = "ci-ui-btn ci-row ci-clickable";
		row.setAttribute("aria-label", activity.name);
		row.title = `${activity.name} (${activity.key})`;
		row.innerHTML = `<span class="ci-key">${activity.key}</span><span class="ci-row-icon" aria-hidden="true">${icon}</span> <span class="ci-name-long">${activity.name}</span><span class="ci-name-short" aria-hidden="true">${short}</span>`;
		onPress(row, () => switchTo(activity));
		els.list.appendChild(row);
		const railButton = document.createElement("button");
		railButton.type = "button";
		railButton.className = "ci-ui-btn ci-rail-btn";
		railButton.setAttribute("aria-label", activity.name);
		railButton.title = `${activity.name} (${activity.key})`;
		railButton.innerHTML = `<span class="ci-rail-icon" aria-hidden="true">${icon}</span><span class="ci-rail-label"><span class="ci-name-long">${activity.name}</span><span class="ci-name-short" aria-hidden="true">${short}</span></span><span class="ci-key">${activity.key}</span>`;
		onPress(railButton, () => switchTo(activity));
		els.railList.appendChild(railButton);
		railButtons.set(activity, railButton);
	});
	const journalTile = document.createElement("button");
	journalTile.type = "button";
	journalTile.className = "ci-ui-btn ci-row ci-clickable ci-tool";
	journalTile.title = "Journal (J)";
	journalTile.dataset.key = "KeyJ";
	journalTile.innerHTML = `<span class="ci-key">J</span><span class="ci-tool-icon" aria-hidden="true">${svgIcon("book")}</span><span class="ci-tool-text">journal</span><span class="ci-tool-short" aria-hidden="true">Journal</span>`;
	els.list.appendChild(journalTile);
	function markRailEnd() {
		const rail = els.rail;
		rail.classList.toggle("ci-at-end", rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2);
	}
	els.rail.addEventListener("scroll", markRailEnd, { passive: true });
	onPress(els.back, () => switchTo(null));
	onPress(els.actBack, () => switchTo(null));
	onPress(els.journalClose, () => {
		showJournal = false;
		ui.show(els.journal, false);
	});
	/** Fold the island menu away (or back out) so the scene can breathe on small screens. */
	function setExploreCollapsed(collapsed) {
		els.explore.classList.toggle("ci-collapsed", collapsed);
		els.exploreToggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
		els.exploreToggle.setAttribute("aria-label", collapsed ? "Show menu" : "Hide menu");
		els.exploreToggle.querySelector(".ci-toggle-text").textContent = collapsed ? "Menu" : "Hide";
	}
	onPress(els.exploreToggle, () => setExploreCollapsed(!els.explore.classList.contains("ci-collapsed")));
	const dragStart = {
		x: 0,
		y: 0,
		active: false
	};
	appEl.addEventListener("pointerdown", (event) => {
		dragStart.active = event.pointerType === "touch" && !current && !Cozy.blocked();
		dragStart.x = event.clientX;
		dragStart.y = event.clientY;
	});
	appEl.addEventListener("pointermove", (event) => {
		if (!dragStart.active || current) return;
		if (Math.hypot(event.clientX - dragStart.x, event.clientY - dragStart.y) > 32) {
			dragStart.active = false;
			setExploreCollapsed(true);
		}
	});
	appEl.addEventListener("pointerup", () => {
		dragStart.active = false;
	});
	root.querySelectorAll("[data-key]").forEach((button) => {
		onPress(button, () => input.tap(button.dataset.key));
	});
	/** Put the previous / next / journal chips inside the current activity's HUD panel. */
	function placeActionChips(activity) {
		const labels = activity ? ACTION_LABELS[activity.id] : null;
		const host = activity && (root.querySelector(`#ci-hud-${activity.id} .ci-hud`) || ui.el("hud-" + activity.id));
		if (!host) {
			ui.show(els.actTools, false);
			return;
		}
		host.appendChild(els.actTools);
		els.actTools.classList.toggle("ci-only-back", !labels);
		if (!labels) {
			els.actPrev.hidden = true;
			els.actNext.hidden = true;
			els.actJournal.hidden = true;
			ui.show(els.actTools, true);
			return;
		}
		const cycle = labels.cycle;
		els.actPrev.hidden = !cycle;
		els.actNext.hidden = !cycle;
		els.actJournal.hidden = !labels.journal;
		if (cycle) {
			els.actPrev.setAttribute("aria-label", `Previous ${cycle}`);
			els.actNext.setAttribute("aria-label", `Next ${cycle}`);
			els.actPrev.querySelector(".ci-chip-text").textContent = "Previous";
			els.actNext.querySelector(".ci-chip-text").textContent = "Next";
		}
		if (labels.journal) {
			els.actJournal.setAttribute("aria-label", labels.journal);
			els.actJournal.querySelector(".ci-chip-text").textContent = labels.journal;
		}
		ui.show(els.actTools, true);
	}
	let current = null;
	let showJournal = false;
	function switchTo(next) {
		if (next === current) return;
		if (current) current.exit();
		current = next;
		showJournal = false;
		ui.show(els.journal, false);
		activities.forEach((activity) => ui.show(ui.el("hud-" + activity.id), activity === current));
		ui.show(els.explore, !current);
		ui.show(els.rail, !!current);
		root.classList.toggle("ci-in-activity", !!current);
		ui.show(els.title, !!current);
		railButtons.forEach((button, activity) => button.setAttribute("aria-current", activity === current ? "true" : "false"));
		const activeTab = current ? railButtons.get(current) : null;
		if (activeTab && els.rail.scrollWidth > els.rail.clientWidth + 1) els.rail.scrollLeft = Math.max(0, activeTab.offsetLeft - els.rail.clientWidth / 2 + activeTab.offsetWidth / 2);
		markRailEnd();
		placeActionChips(current);
		if (current) {
			current.enter();
			ui.setText(els.title, current.name);
			const hud = ui.el("hud-" + current.id);
			if (hud) {
				let hintLine = hud.querySelector(".ci-hud-hint");
				if (!hintLine) {
					hintLine = document.createElement("div");
					hintLine.className = "ci-hud-hint";
					(hud.querySelector(".ci-hud") || hud).appendChild(hintLine);
				}
				ui.setText(hintLine, current.hint);
				ui.clearToast();
			} else ui.toast(current.hint, 5);
			sound.tick(.05, 1200);
		} else {
			ui.clearToast();
			setExploreCollapsed(false);
		}
		focusRig(current);
	}
	function updateHub() {
		activities.forEach((activity) => {
			if (input.pressed("Digit" + activity.key) || input.pressed("Numpad" + activity.key)) switchTo(activity);
		});
		if (input.pressed("Escape")) {
			if (current) switchTo(null);
			else showJournal = false;
		}
		if (current) return;
		if (input.pressed("KeyJ")) {
			showJournal = !showJournal;
			if (showJournal) renderJournal();
		}
		ui.show(els.journal, showJournal);
		const hit = pick(stationHits);
		if (hit && !catHovered) {
			ui.tooltip(`Click: ${hit.object.userData.activity.name}`);
			if (input.leftPressed) switchTo(hit.object.userData.activity);
		}
	}
	const STATS = [
		["Fish caught", "fish"],
		["Plants picked", "harvest"],
		["Cups of tea", "tea_cups"],
		["Bird photos", "photos"],
		["Eye rests", "eye_rests"],
		["Stretch breaks", "stretch_sessions"]
	];
	function renderJournal() {
		els.journalRows.innerHTML = "";
		const rows = STATS.map(([label, key]) => [label, progress.get(key)]);
		rows.push(["Calm minutes", Math.floor(progress.get("mindful_seconds") / 60)]);
		rows.push(["Fish kinds found", `${A.fishSpeciesCount()}/${A.FISH.length}`]);
		rows.push(["Dishes cooked", progress.get("dishes")]);
		rows.push([`${cat.name} the cat`, cat.friendship() ? `friendship ${cat.friendship()}` : `${progress.get("cat_pets")} pats`]);
		rows.push(["Bird kinds seen", `${A.birdSpeciesCount()}/${A.BIRDS.length}`]);
		rows.push(["Rainbows seen", progress.get("rainbows")]);
		rows.push(["Season", Cozy.season.label()]);
		rows.push(["Time", capital(Cozy.daytime.label())]);
		rows.push(["Weather", capital(Cozy.weather.label())]);
		for (const [label, value] of rows) {
			const row = document.createElement("div");
			row.className = "ci-row";
			const name = document.createElement("span");
			name.textContent = label;
			const amount = document.createElement("span");
			amount.textContent = String(value);
			row.append(name, amount);
			els.journalRows.appendChild(row);
		}
	}
	let lastWidth = 0;
	let lastHeight = 0;
	function resizeView() {
		const width = Math.max(1, Math.round(root.clientWidth));
		const height = Math.max(1, Math.round(root.clientHeight));
		if (width === lastWidth && height === lastHeight) return;
		lastWidth = width;
		lastHeight = height;
		world.resize(width, height);
		if (!current) rig.distance = exploreDistance();
	}
	const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(() => resizeView()) : null;
	if (resizeObserver) resizeObserver.observe(root);
	else Cozy.listen(window, "resize", resizeView);
	resizeView();
	let last = performance.now();
	let time = 0;
	let frameId = 0;
	let wasBlocked = false;
	let pausedFrame = false;
	function schedule() {
		frameId = window.requestAnimationFrame(frame);
	}
	function frame() {
		frameId = 0;
		if (Cozy.dead) return;
		const now = performance.now();
		const dt = Math.max(0, Math.min(.05, (now - last) / 1e3));
		pausedFrame = Cozy.paused && !pausedFrame;
		if (pausedFrame) {
			schedule();
			return;
		}
		last = now;
		time += dt;
		try {
			step(dt);
		} catch (error) {
			console.error(error);
		} finally {
			input.endFrame();
		}
		schedule();
	}
	function step(dt) {
		ui.tooltip(null);
		const blocked = Cozy.blocked();
		if (blocked && !wasBlocked) input.clear();
		wasBlocked = blocked;
		input.touchOrbit = !current;
		if (!blocked) {
			catHovered = !!pick([cat.hit]);
			if (catHovered && input.leftPressed) {
				cat.pet();
				input.leftPressed = false;
			}
			updateHub();
			if (catHovered) ui.tooltip(`Pat ${cat.name}`);
		} else catHovered = false;
		updateSeason(dt);
		activities.forEach((activity) => activity.update(dt, time, activity === current));
		cat.update(dt, time);
		stationMarkers.forEach((marker) => {
			marker.visible = !current;
			marker.position.y = marker.userData.base.y + Math.sin(time * 1.6 + marker.userData.phase) * .15;
			marker.userData.gem.rotation.y = time * 1.2;
		});
		updateRig(dt, time);
		const cabinDistance = rig.current.focus.distanceTo(world.places.teaSpot);
		sound.roof = Cozy.clamp01(1 - (cabinDistance - 3) / 6) * Cozy.clamp01(1.4 - rig.current.distance / 12);
		Cozy.world.update(world, time, dt);
		sound.update(dt);
		ui.update(dt);
		world.renderer.render(world.scene, world.camera);
	}
	switchTo(null);
	rig.current.focus.copy(rig.focus);
	rig.current.yaw = rig.yaw;
	rig.current.pitch = rig.pitch;
	rig.current.distance = rig.distance;
	ui.toast("Welcome to the island. Click a glowing spot to start.", 5);
	schedule();
	function disposeScene() {
		const materials = /* @__PURE__ */ new Set();
		const textures = /* @__PURE__ */ new Set();
		world.scene.traverse((object) => {
			if (object.geometry) object.geometry.dispose();
			const list = Array.isArray(object.material) ? object.material : object.material ? [object.material] : [];
			for (const material of list) materials.add(material);
		});
		for (const material of materials) {
			for (const value of Object.values(material)) if (value && value.isTexture) textures.add(value);
			material.dispose();
		}
		textures.forEach((texture) => texture.dispose());
	}
	return {
		destroy() {
			if (Cozy.dead) return;
			Cozy.store.flush();
			Cozy.dead = true;
			if (frameId) {
				window.cancelAnimationFrame(frameId);
				frameId = 0;
			}
			if (resizeObserver) resizeObserver.disconnect();
			Cozy.removeListeners();
			sound.stop();
			try {
				disposeScene();
				world.renderer.dispose();
				world.renderer.forceContextLoss();
			} catch (error) {
				console.error(error);
			}
		},
		setPaused(paused) {
			Cozy.paused = !!paused;
			if (!paused) Cozy.blockUntil = performance.now() + 300;
			input.clear();
		},
		setSound(on) {
			sound.setMuted(!on);
		},
		backToIsland() {
			showJournal = false;
			ui.show(els.journal, false);
			switchTo(null);
		},
		debug: {
			world,
			activities,
			switchTo,
			rig,
			cat,
			current: () => current,
			pick
		}
	};
}
//#endregion
//#region src/games/cozy/island/markup.ts
var ISLAND_MARKUP = `
<svg class="ci-icon-sprite" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
    <symbol id="ci-i-fish" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12c2.6-3.4 6-5 9.5-5 2.3 0 4.2.9 5.6 2.4L21.5 7v10l-2.9-2.4C17.2 16.1 15.3 17 13 17c-3.5 0-6.9-1.6-9.5-5z"/><circle cx="8" cy="11" r=".9" fill="currentColor" stroke="none"/></symbol>
    <symbol id="ci-i-sprout" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21v-9"/><path d="M12 12C12 8.5 9.5 6 5 6c0 4 2.7 6 7 6z"/><path d="M12 10c0-3.6 2.5-6 7-6 0 4.2-2.8 6-7 6z"/><path d="M7.5 21h9"/></symbol>
    <symbol id="ci-i-cup" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h13v3a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z"/><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M8.5 3.5c-.8 1 .8 2 0 3.5"/><path d="M12.5 3.5c-.8 1 .8 2 0 3.5"/></symbol>
    <symbol id="ci-i-bird" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15c2.2 0 4.2-1.2 5.2-3.4C9.4 8.4 11.6 6.5 14.5 6.5c2 0 3.5 1.1 4.1 2.6L21.5 10l-2.7 1.1C18.4 15.3 15 18 10.5 18H4l2.6-2.2C5.3 15.7 4 15.5 3 15z"/><circle cx="15.5" cy="9.2" r=".85" fill="currentColor" stroke="none"/></symbol>
    <symbol id="ci-i-sunset" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17h18"/><path d="M7 17a5 5 0 0 1 10 0"/><path d="M12 6.5v2"/><path d="M5.8 9.8l1.4 1.4"/><path d="M18.2 9.8l-1.4 1.4"/><path d="M8 20.5h8"/></symbol>
    <symbol id="ci-i-flame" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c1 3.6 5 5.4 5 10a5 5 0 0 1-10 0c0-2.6 1.4-4.2 2.6-5.2.3 1.6 1 2.6 2 3.1-.1-3.1-1-5.4.4-7.9z"/></symbol>
    <symbol id="ci-i-book" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10.5 5 8 4.5 4 5v13c4-.5 6.5 0 8 1.5 1.5-1.5 4-2 8-1.5V5c-4-.5-6.5 0-8 1.5z"/><path d="M12 6.5v13"/></symbol>
    <symbol id="ci-i-back" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12h-14"/><path d="M11 6l-6 6 6 6"/></symbol>
    <symbol id="ci-i-chev-left" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6l-6 6 6 6"/></symbol>
    <symbol id="ci-i-chev-right" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 6l6 6-6 6"/></symbol>
    <symbol id="ci-i-chev-down" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9.5l6 6 6-6"/></symbol>
    <symbol id="ci-i-island" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 16.5a7 7 0 0 1 14 0"/><path d="M2.5 19.5c1.6 0 1.6-1 3.2-1s1.6 1 3.2 1 1.6-1 3.2-1 1.6 1 3.2 1 1.6-1 3.2-1 1.6 1 3 1"/><circle cx="17.5" cy="6" r="2"/></symbol>
  </svg>
<div id="ci-app" class="ci-app"></div>

<div id="ci-explore" class="ci-panel">
  <div class="ci-explore-head">
    <h2><svg class="ci-ico ci-brand-mark" aria-hidden="true"><use href="#ci-i-island"/></svg>Cozy Island</h2>
    <span class="ci-head-hint ci-only-touch">Tap a glowing spot · drag to look</span>
    <button type="button" class="ci-ui-btn ci-explore-toggle" id="ci-explore-toggle" aria-expanded="true" aria-controls="ci-explore-body" aria-label="Hide menu"><span class="ci-toggle-text">Hide</span><svg class="ci-ico ci-toggle-arrow" aria-hidden="true"><use href="#ci-i-chev-down"/></svg></button>
  </div>
  <div id="ci-explore-body">
    <p class="ci-explore-sub ci-only-mouse">Click a glowing spot or press 1 to 6. Right-drag to look around.</p>
    <div id="ci-explore-list" role="group" aria-label="Activities"></div>
    <div class="ci-controls ci-small">
      <div class="ci-hint-line ci-only-touch">Tap a glowing spot · drag to look · pinch to zoom</div>
      <div class="ci-island-status" id="ci-island-status" aria-live="off"></div>
    </div>
  </div>
</div>
<div id="ci-activity-title" class="ci-panel" style="display:none"></div>
<nav id="ci-mode-rail" class="ci-panel" style="display:none" aria-label="Activities">
  <button type="button" class="ci-ui-btn ci-rail-btn ci-rail-back" id="ci-back-button" aria-label="Back to the island">
    <span class="ci-rail-icon" aria-hidden="true"><svg class="ci-ico" aria-hidden="true"><use href="#ci-i-back"/></svg></span><span class="ci-rail-label">Island</span><span class="ci-key">Esc</span>
  </button>
  <div id="ci-mode-list" role="group" aria-label="Switch activity"></div>
</nav>
<div id="ci-act-tools" class="ci-act-tools" style="display:none">
  <button type="button" class="ci-ui-btn ci-chip ci-act-back" id="ci-act-back" aria-label="Back to the island"><svg class="ci-ico" aria-hidden="true"><use href="#ci-i-back"/></svg><span class="ci-chip-text">Island</span></button>
  <button type="button" class="ci-ui-btn ci-chip" id="ci-act-prev" data-key="KeyQ" aria-label="Previous"><span class="ci-key">Q</span><svg class="ci-ico" aria-hidden="true"><use href="#ci-i-chev-left"/></svg><span class="ci-chip-text">Previous</span></button>
  <button type="button" class="ci-ui-btn ci-chip" id="ci-act-next" data-key="KeyE" aria-label="Next"><span class="ci-chip-text">Next</span><svg class="ci-ico ci-ico-after" aria-hidden="true"><use href="#ci-i-chev-right"/></svg><span class="ci-key">E</span></button>
  <button type="button" class="ci-ui-btn ci-chip" id="ci-act-journal" data-key="KeyJ" aria-label="Journal"><svg class="ci-ico" aria-hidden="true"><use href="#ci-i-book"/></svg><span class="ci-chip-text">Journal</span><span class="ci-key">J</span></button>
</div>
<div id="ci-toast" class="ci-panel" role="status" aria-live="polite"></div>
<div id="ci-tooltip" class="ci-panel" style="display:none"></div>

<div id="ci-hud-fishing" class="ci-panel ci-hud" style="display:none">
  <div class="ci-hud-title" id="ci-fish-hint"></div>
  <div class="ci-bars" id="ci-fish-bars" style="display:none">
    <div class="ci-bar"><div class="ci-fill ci-sage" id="ci-fish-progress"></div></div>
    <div class="ci-bar"><div class="ci-fill ci-warm" id="ci-fish-tension"></div></div>
  </div>
  <div class="ci-hud-sub" id="ci-fish-count"></div>
</div>
<div id="ci-fish-journal" class="ci-panel" style="display:none">
  <h2 id="ci-fish-journal-title">Fish journal</h2>
  <div id="ci-fish-journal-sub"></div>
  <div id="ci-fish-list"></div>
</div>

<div id="ci-hud-cooking" class="ci-panel ci-hud" style="display:none">
  <div class="ci-hud-title" id="ci-cook-title"></div>
  <div class="ci-hud-sub" id="ci-cook-sub"></div>
  <div class="ci-bars" id="ci-cook-bars" style="display:none">
    <div class="ci-bar ci-heat-bar"><div class="ci-heat-zone" id="ci-cook-zone"></div><div class="ci-heat-marker" id="ci-cook-marker"></div></div>
    <div class="ci-bar"><div class="ci-fill ci-sage" id="ci-cook-progress"></div></div>
  </div>
</div>
<div id="ci-cook-book" class="ci-panel" style="display:none">
  <h2 id="ci-cook-book-title">Cookbook</h2>
  <div id="ci-cook-list"></div>
</div>

<div id="ci-hud-garden" class="ci-panel ci-hud" style="display:none">
  <div class="ci-hud-title" id="ci-garden-seed"></div>
  <div class="ci-hud-sub" id="ci-garden-sub"></div>
  <div class="ci-hud-sub" id="ci-garden-thirsty"></div>
  <div class="ci-bars"><div class="ci-bar" style="display:none"><div class="ci-fill ci-sage" id="ci-garden-water"></div></div></div>
</div>

<div id="ci-hud-tea" style="display:none">
  <div id="ci-tea-panel" class="ci-panel ci-hud">
    <div class="ci-hud-title" id="ci-tea-title"></div>
    <div class="ci-hud-sub" id="ci-tea-sub"></div>
    <div class="ci-bars"><div class="ci-bar" style="display:none"><div class="ci-fill ci-warm" id="ci-tea-heat"></div></div></div>
  </div>
  <div id="ci-breath" style="display:none">
    <div id="ci-breath-ring"></div>
    <div id="ci-breath-circle"></div>
    <div id="ci-breath-text"><div id="ci-breath-label"></div><div id="ci-breath-count"></div></div>
    <div id="ci-breath-cycle"></div>
  </div>
</div>

<div id="ci-hud-birds" class="ci-panel ci-hud" style="display:none">
  <div class="ci-hud-title" id="ci-bird-hint"></div>
</div>
<div id="ci-bird-journal" class="ci-panel" style="display:none">
  <h2 id="ci-bird-journal-title">Bird journal</h2>
  <div id="ci-bird-list"></div>
</div>

<div id="ci-hud-viewpoint" class="ci-panel ci-hud" style="display:none">
  <div class="ci-hud-title" id="ci-view-title"></div>
  <div class="ci-hud-sub" id="ci-view-sub"></div>
  <div class="ci-bars"><div class="ci-bar"><div class="ci-fill ci-warm" id="ci-view-bar"></div></div></div>
</div>

<div id="ci-journal" class="ci-panel" style="display:none" role="region" aria-label="Island journal">
  <h2>Island journal</h2>
  <div id="ci-journal-rows"></div>
  <div class="ci-journal-foot">
    <button type="button" class="ci-close-btn" id="ci-journal-close">Close</button>
  </div>
  <p class="ci-credit">Made with Cozy Island by Juwen Lie (MIT)</p>
</div>

<div id="ci-flash"></div>
`;
//#endregion
//#region src/games/cozy/art/paint/bark.webp?url
var bark_default = new URL("bark-Bc4InlHy.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/paint/foliage.webp?url
var foliage_default = new URL("foliage-BQ7JO1d7.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/paint/grass.webp?url
var grass_default = new URL("grass-CPgGryNf.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/paint/pine.webp?url
var pine_default = new URL("pine-Ch3wobv4.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/paint/roof.webp?url
var roof_default = new URL("roof-CidoaB-Y.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/paint/sand.webp?url
var sand_default = new URL("sand-BtTe9NuE.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/paint/soil.webp?url
var soil_default = new URL("soil-C33VXRUE.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/paint/stone.webp?url
var stone_default = new URL("stone-BAsWAOdU.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/paint/wall.webp?url
var wall_default = new URL("wall-CR2xmkrx.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/paint/wood.webp?url
var wood_default = new URL("wood-DWEotkUs.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/island/paint.ts
var FILES$1 = /* #__PURE__ */ Object.assign({
	"../art/paint/bark.webp": bark_default,
	"../art/paint/foliage.webp": foliage_default,
	"../art/paint/grass.webp": grass_default,
	"../art/paint/pine.webp": pine_default,
	"../art/paint/roof.webp": roof_default,
	"../art/paint/sand.webp": sand_default,
	"../art/paint/soil.webp": soil_default,
	"../art/paint/stone.webp": stone_default,
	"../art/paint/wall.webp": wall_default,
	"../art/paint/wood.webp": wood_default
});
var url$1 = (name) => FILES$1[`../art/paint/${name}.webp`];
var LOOK = {
	foliage: {
		size: 1.6,
		strength: .9
	},
	pine: {
		size: 1.4,
		strength: .85
	},
	bark: {
		size: .7,
		strength: .8
	},
	wood: {
		size: 1.2,
		strength: .75
	},
	roof: {
		size: 1.4,
		strength: .8
	},
	wall: {
		size: 1.6,
		strength: .55
	},
	stone: {
		size: 1.1,
		strength: .85
	},
	soil: {
		size: 1.2,
		strength: .8
	}
};
var GROUND = {
	grass: {
		size: 4.5,
		strength: .95
	},
	sand: {
		size: 3.5,
		strength: .8
	}
};
function loadTile(THREE, name, anisotropy) {
	const u = url$1(name);
	if (!u) return null;
	const average = new THREE.Vector3(1, 1, 1);
	const texture = new THREE.TextureLoader().load(u, (t) => {
		try {
			const c = document.createElement("canvas");
			c.width = c.height = 16;
			const g = c.getContext("2d");
			if (!g) return;
			g.drawImage(t.image, 0, 0, 16, 16);
			const d = g.getImageData(0, 0, 16, 16).data;
			const sum = [
				0,
				0,
				0
			];
			for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) sum[k] += (d[i + k] / 255) ** 2.2;
			const n = d.length / 4;
			average.set(Math.max(.02, sum[0] / n), Math.max(.02, sum[1] / n), Math.max(.02, sum[2] / n));
		} catch {}
	});
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
	texture.anisotropy = anisotropy;
	return {
		texture,
		average
	};
}
var VERT_DECL = "varying vec3 vPaintPos;\nvarying vec3 vPaintNrm;\n";
var VERT_BODY = `
  vPaintPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
  vPaintNrm = normalize(mat3(modelMatrix) * objectNormal);
`;
/** Lays a painted tile on a palette material (trees, rocks, the cottage …). */
function paintMaterial(material, tile, size, strength, kind) {
	material.flatShading = false;
	material.onBeforeCompile = (shader) => {
		shader.uniforms.uPaint = { value: tile.texture };
		shader.uniforms.uPaintAvg = { value: tile.average };
		shader.uniforms.uPaintScale = { value: 1 / size };
		shader.uniforms.uPaintStrength = { value: strength };
		shader.vertexShader = VERT_DECL + shader.vertexShader.replace("#include <worldpos_vertex>", `#include <worldpos_vertex>${VERT_BODY}`);
		shader.fragmentShader = `${VERT_DECL}uniform sampler2D uPaint;\nuniform vec3 uPaintAvg;\nuniform float uPaintScale;\nuniform float uPaintStrength;\n` + shader.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
  {
    vec3 w = pow(abs(normalize(vPaintNrm)), vec3(4.0));
    w /= (w.x + w.y + w.z);
    vec3 p = vPaintPos * uPaintScale;
    vec3 t = texture2D(uPaint, p.zy).rgb * w.x + texture2D(uPaint, p.xz).rgb * w.y + texture2D(uPaint, p.xy).rgb * w.z;
    diffuseColor.rgb *= mix(vec3(1.0), clamp(t / uPaintAvg, 0.0, 2.2), uPaintStrength);
  }`);
	};
	material.customProgramCacheKey = () => `cozy-paint-${kind}`;
	material.needsUpdate = true;
}
/** Lays painted grass and sand on the ground: `paintGrass` (0 sand … 1 grass) is a vertex attribute set by the world. */
function paintGround(material, grass, sand) {
	material.flatShading = false;
	material.onBeforeCompile = (shader) => {
		Object.assign(shader.uniforms, {
			uGrass: { value: grass.texture },
			uGrassAvg: { value: grass.average },
			uSand: { value: sand.texture },
			uSandAvg: { value: sand.average }
		});
		shader.vertexShader = `attribute float paintGrass;\nvarying float vPaintGrass;\n${VERT_DECL}` + shader.vertexShader.replace("#include <worldpos_vertex>", `#include <worldpos_vertex>${VERT_BODY}  vPaintGrass = paintGrass;\n`);
		shader.fragmentShader = `varying float vPaintGrass;\n${VERT_DECL}uniform sampler2D uGrass;\nuniform vec3 uGrassAvg;\nuniform sampler2D uSand;\nuniform vec3 uSandAvg;\n` + shader.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
  {
    vec3 g = texture2D(uGrass, vPaintPos.xz * ${(1 / GROUND.grass.size).toFixed(4)}).rgb / uGrassAvg;
    vec3 s = texture2D(uSand, vPaintPos.xz * ${(1 / GROUND.sand.size).toFixed(4)}).rgb / uSandAvg;
    vec3 gm = mix(vec3(1.0), clamp(g, 0.0, 2.2), ${GROUND.grass.strength.toFixed(2)});
    vec3 sm = mix(vec3(1.0), clamp(s, 0.0, 2.2), ${GROUND.sand.strength.toFixed(2)});
    diffuseColor.rgb *= mix(sm, gm, smoothstep(0.15, 0.85, vPaintGrass));
  }`);
	};
	material.customProgramCacheKey = () => "cozy-paint-ground";
	material.needsUpdate = true;
}
/** True when the ground tiles are painted (the world then smooths the ground and its colours). */
var groundPainted = () => !!(url$1("grass") && url$1("sand"));
/**
* Paints the island once it is built. `materials` are the world's palette materials keyed by their colour + options
* (the world's material cache), `kinds` maps a palette colour to its tile.
*/
function paintIsland(THREE, renderer, terrain, materials, kinds) {
	const anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
	const tiles = /* @__PURE__ */ new Map();
	const tileOf = (k) => {
		if (!tiles.has(k)) tiles.set(k, loadTile(THREE, k, anisotropy));
		return tiles.get(k) ?? null;
	};
	const grass = tileOf("grass");
	const sand = tileOf("sand");
	if (grass && sand && terrain) paintGround(terrain.material, grass, sand);
	for (const [key, mat] of materials) {
		const kind = kinds[key.slice(0, 7).toUpperCase()];
		if (!kind || kind === "grass" || kind === "sand" || mat.transparent) continue;
		const tile = tileOf(kind);
		if (tile) paintMaterial(mat, tile, LOOK[kind].size, LOOK[kind].strength, kind);
	}
}
//#endregion
//#region src/games/cozy/art/sky/cloud-big.webp?url
var cloud_big_default = new URL("cloud-big-1MtyhAHD.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/sky/cloud-long.webp?url
var cloud_long_default = new URL("cloud-long-Dkzf0fGO.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/sky/hills.webp?url
var hills_default = new URL("hills-CjIjFEmv.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/sky/islands.webp?url
var islands_default = new URL("islands-kW-jQfaP.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/art/sky/mountains.webp?url
var mountains_default = new URL("mountains-ClgZDfhs.webp", import.meta.url).href;
//#endregion
//#region src/games/cozy/island/sky.ts
var FILES = /* #__PURE__ */ Object.assign({
	"../art/sky/cloud-big.webp": cloud_big_default,
	"../art/sky/cloud-long.webp": cloud_long_default,
	"../art/sky/hills.webp": hills_default,
	"../art/sky/islands.webp": islands_default,
	"../art/sky/mountains.webp": mountains_default
});
var url = (name) => FILES[`../art/sky/${name}.webp`];
function hasBackdrop() {
	return !!(url("mountains") || url("hills"));
}
/** Deterministic 0..1 noise so the ring is the same on every visit. */
function rand(seed) {
	const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
}
function buildBackdrop(THREE, world) {
	const loader = new THREE.TextureLoader();
	const textures = {};
	const texture = (name) => {
		if (!textures[name]) {
			const t = loader.load(url(name), (loaded) => {
				for (const mesh of [...meshes, ...clouds]) if (mesh.userData.picture === name) mesh.scale.x = mesh.scale.y * (loaded.image.width / Math.max(1, loaded.image.height));
			});
			t.colorSpace = THREE.SRGBColorSpace;
			t.anisotropy = 4;
			textures[name] = t;
		}
		return textures[name];
	};
	const meshes = [];
	const clouds = [];
	const SINK = {
		mountains: .03,
		hills: .17,
		islands: .1
	};
	const far = ["mountains", "hills"].filter((n) => url(n));
	const pieces = [];
	const farCount = 11;
	for (let k = 0; k < farCount; k++) pieces.push({
		name: far[k % far.length],
		angle: k / farCount * Math.PI * 2 + (rand(k) - .5) * .12,
		radius: 128 + rand(k + 50) * 12,
		height: 13 + rand(k + 90) * 6,
		order: 0
	});
	if (url("islands")) {
		const nearCount = 5;
		for (let k = 0; k < nearCount; k++) pieces.push({
			name: "islands",
			angle: (k + .5) / nearCount * Math.PI * 2 + (rand(k + 200) - .5) * .5,
			radius: 100 + rand(k + 300) * 8,
			height: 4.5 + rand(k + 400) * 1.5,
			order: 1
		});
	}
	const geometry = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0);
	for (const piece of pieces) {
		const material = new THREE.MeshBasicMaterial({
			map: texture(piece.name),
			transparent: true,
			alphaTest: .04,
			depthWrite: false,
			fog: true
		});
		const mesh = new THREE.Mesh(geometry, material);
		mesh.userData.picture = piece.name;
		mesh.userData.noOcclude = true;
		const base = -1.2 - piece.height * (SINK[piece.name] ?? 0);
		mesh.position.set(Math.cos(piece.angle) * piece.radius, base, Math.sin(piece.angle) * piece.radius);
		mesh.scale.set(piece.height * 2.4, piece.height, 1);
		mesh.lookAt(0, base, 0);
		if (rand(piece.angle * 10) > .5) mesh.scale.x *= -1;
		mesh.renderOrder = -.8 + piece.order * .05;
		world.scene.add(mesh);
		meshes.push(mesh);
	}
	for (const mesh of [...meshes, ...clouds]) mesh.userData.mirror = mesh.userData.mirror ?? Math.sign(mesh.scale.x);
	const resize = () => {
		for (const mesh of [...meshes, ...clouds]) mesh.scale.x = Math.abs(mesh.scale.x) * (mesh.userData.mirror ?? 1);
	};
	const cloudNames = ["cloud-big", "cloud-long"].filter((n) => url(n));
	if (cloudNames.length) {
		const count = 9;
		for (let k = 0; k < count; k++) {
			const name = cloudNames[k % cloudNames.length];
			const material = new THREE.MeshBasicMaterial({
				map: texture(name),
				transparent: true,
				depthWrite: false,
				fog: false,
				opacity: .9
			});
			const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
			mesh.userData.picture = name;
			const angle = k / count * Math.PI * 2 + rand(k + 600) * .4;
			const lift = THREE.MathUtils.degToRad(5 + rand(k + 700) * 10);
			const distance = 320;
			mesh.position.set(Math.cos(angle) * Math.cos(lift) * distance, Math.sin(lift) * distance, Math.sin(angle) * Math.cos(lift) * distance);
			const size = 55 + rand(k + 800) * 45;
			mesh.scale.set(size * 1.8, size, 1);
			mesh.lookAt(0, 0, 0);
			mesh.renderOrder = -.9;
			world.sky.add(mesh);
			clouds.push(mesh);
		}
	}
	const dim = new THREE.Color();
	world.backdrop = {
		meshes,
		/** Called from the daylight update: dim at night, take the sky's colours on the clouds, thin out in rain. */
		update(key, rain) {
			resize();
			const night = key.night;
			dim.setRGB(1, 1, 1).multiplyScalar(1 - .72 * night);
			for (const mesh of meshes) mesh.material.color.copy(dim);
			for (const cloud of clouds) {
				cloud.material.color.copy(key.mid).lerp(new THREE.Color(1, 1, 1), .55).multiplyScalar(1 - .7 * night);
				cloud.material.opacity = .9 * (1 - .5 * rain) * (1 - .6 * night);
			}
		}
	};
}
//#endregion
//#region src/games/cozy/island/world.ts
function installWorld(Cozy, THREE) {
	const C = {
		ISLAND_RADIUS: 14,
		SEABED: -2.6,
		DOCK_Y: -2,
		DOCK_LENGTH: 10,
		DOCK_WIDTH: 2,
		DOCK_HEIGHT: .6,
		CABIN: {
			x: -4,
			y: 3
		},
		CABIN_FLOOR: 1.3,
		GARDEN: {
			x: -.5,
			y: 7.5
		},
		GARDEN_FLOOR: 1.05,
		VIEWPOINT: {
			x: -8.5,
			y: -.5
		},
		VIEWPOINT_FLOOR: 1.2,
		SUNSET: normalize2({
			x: -.94,
			y: .34
		}),
		CAMPFIRE: {
			x: -5.4,
			y: -.9
		},
		CAMPFIRE_FLOOR: 1.15,
		MEADOWS: [
			{
				x: -5,
				y: -5.5
			},
			{
				x: .5,
				y: -7.5
			},
			{
				x: 6,
				y: -6
			},
			{
				x: 6.5,
				y: 4
			}
		],
		MEADOW_FLOOR: .95
	};
	C.PADS = [
		[
			C.CABIN,
			C.CABIN_FLOOR,
			4.2,
			6
		],
		[
			C.GARDEN,
			C.GARDEN_FLOOR,
			2.6,
			4
		],
		[
			C.VIEWPOINT,
			C.VIEWPOINT_FLOOR,
			1.5,
			3.5
		],
		[
			C.CAMPFIRE,
			C.CAMPFIRE_FLOOR,
			1.7,
			2.8
		]
	].concat(C.MEADOWS.map((centre) => [
		centre,
		C.MEADOW_FLOOR,
		2.3,
		3.4
	]));
	const PALETTE = {
		grass: "#7FB069",
		grassDark: "#6FA35C",
		sand: "#E8D3A2",
		seabed: "#5E8F86",
		water: "#4FB3BF",
		wood: "#A9744F",
		woodDark: "#6B4632",
		wall: "#F3E3C3",
		roof: "#C8553D",
		stone: "#9C9A91",
		window: "#FFC46B",
		pine: "#3E7C59",
		leaf: "#8CC084",
		leafAlt: "#7DB574",
		trunk: "#7A5136",
		rock: "#8F8C86",
		bush: "#6FA36B",
		pink: "#F4A6C0",
		yellow: "#FFE08A",
		white: "#FFF6E8",
		lily: "#5E9E5A",
		lantern: "#FFB45E",
		metal: "#8A9BA8",
		bobberRed: "#E4473C",
		cork: "#C9A27A",
		soil: "#6B4A35",
		teal: "#5FA8A0",
		mountain: "#8E9FC4",
		skin: "#F2C9A5",
		shirt: "#7A9CC6",
		hat: "#E8C170"
	};
	/** Which painted tile (./paint.ts) each palette colour wears. */
	const PAINT_KINDS = {
		[PALETTE.leaf]: "foliage",
		[PALETTE.leafAlt]: "foliage",
		[PALETTE.bush]: "foliage",
		[PALETTE.lily]: "foliage",
		[PALETTE.pine]: "pine",
		[PALETTE.trunk]: "bark",
		[PALETTE.wood]: "wood",
		[PALETTE.woodDark]: "wood",
		[PALETTE.cork]: "wood",
		[PALETTE.roof]: "roof",
		[PALETTE.wall]: "wall",
		[PALETTE.stone]: "stone",
		[PALETTE.rock]: "stone",
		[PALETTE.soil]: "soil"
	};
	/** Season looks. Materials are recoloured in place (the batched meshes share them), so a season
	*  change costs no rebuild. `weather` picks the falling-particle style. */
	const SEASON_LOOKS = {
		spring: {
			grass: ["#8CC46E", "#7DB862"],
			sand: PALETTE.sand,
			leaf: "#F29BB8",
			leafAlt: "#F7C4D4",
			bush: "#7DB86A",
			pine: "#3E7C59",
			mountain: "#8E9FC4",
			lily: "#5E9E5A",
			water: "#4FB3BF",
			fog: "#F0C3AE",
			hemiSky: "#C6CCF2",
			flowers: true,
			snow: false,
			fireflies: true,
			weather: "petals"
		},
		summer: {
			grass: [PALETTE.grass, PALETTE.grassDark],
			sand: PALETTE.sand,
			leaf: PALETTE.leaf,
			leafAlt: PALETTE.leafAlt,
			bush: PALETTE.bush,
			pine: PALETTE.pine,
			mountain: PALETTE.mountain,
			lily: PALETTE.lily,
			water: PALETTE.water,
			fog: "#F0C3AE",
			hemiSky: "#C6CCF2",
			flowers: true,
			snow: false,
			fireflies: true,
			weather: "fluff"
		},
		autumn: {
			grass: ["#ADA65A", "#9E9A4E"],
			sand: PALETTE.sand,
			leaf: "#E38B3A",
			leafAlt: "#C8553A",
			bush: "#B07A3C",
			pine: "#3A6E50",
			mountain: "#9A98B8",
			lily: "#7E8E4A",
			water: "#4AA6B4",
			fog: "#EFB89A",
			hemiSky: "#D0C4E0",
			flowers: true,
			snow: false,
			fireflies: false,
			weather: "leaves"
		},
		winter: {
			grass: ["#EEF3F7", "#E1E9F0"],
			sand: "#E3DACB",
			leaf: "#EEF2F6",
			leafAlt: "#DCE5EE",
			bush: "#E2EAF0",
			pine: "#2F5E46",
			mountain: "#C9D2E6",
			lily: "#4E7E5E",
			water: "#4E9FBA",
			fog: "#E3D2D6",
			hemiSky: "#D6DCF6",
			flowers: false,
			snow: true,
			fireflies: false,
			weather: "snow"
		}
	};
	const WEATHER = {
		petals: {
			count: 170,
			size: .17,
			fall: .55,
			sway: .9,
			colors: [
				"#F7C6D4",
				"#F4A6C0",
				"#FFE3EC"
			]
		},
		fluff: {
			count: 45,
			size: .1,
			fall: -.12,
			sway: .5,
			colors: ["#FFF8E8", "#FFFDF5"]
		},
		leaves: {
			count: 130,
			size: .22,
			fall: .75,
			sway: 1.3,
			colors: [
				"#E38B3A",
				"#C8553A",
				"#E8B04A"
			]
		},
		snow: {
			count: 340,
			size: .16,
			fall: .9,
			sway: .35,
			colors: ["#FFFFFF", "#F2F6FF"]
		}
	};
	const WEATHER_MAX = 340;
	const WEATHER_HALF = 30;
	const WEATHER_TOP = 16;
	/** Lighting keyframes over the day (hours). The 18.5 key is the original sunset look.
	*  `night` dims birds / wakes crickets + stars; `glow` drives lanterns, windows, fireflies, campfire. */
	const NIGHT_KEY = {
		top: "#0B1430",
		mid: "#1B2850",
		bottom: "#2E3A66",
		sun: "#9DB2FF",
		sunI: .6,
		hemiSky: "#4A5A94",
		hemiGround: "#1C1C2A",
		hemiI: .65,
		ambient: .14,
		fog: "#1A2444",
		water: "#1F4A66",
		exposure: 1,
		disc: "#DDE6FF",
		discI: .7,
		night: 1,
		glow: 1
	};
	const DAY_KEYS = [
		Object.assign({ hour: 0 }, NIGHT_KEY),
		Object.assign({ hour: 5 }, NIGHT_KEY),
		{
			hour: 6.5,
			top: "#56689F",
			mid: "#E2A5A6",
			bottom: "#FFB48C",
			sun: "#FFB27A",
			sunI: 1.5,
			hemiSky: "#A4A8D8",
			hemiGround: "#5A4E48",
			hemiI: .85,
			ambient: .2,
			fog: "#E2B1A6",
			water: "#3E93A8",
			exposure: 1,
			disc: "#FFD9B0",
			discI: 1,
			night: .3,
			glow: .5
		},
		{
			hour: 9,
			top: "#6FA6E6",
			mid: "#C9E0F2",
			bottom: "#FCE6CC",
			sun: "#FFE8C8",
			sunI: 2.6,
			hemiSky: "#C8DAF7",
			hemiGround: "#7A6A55",
			hemiI: 1.1,
			ambient: .25,
			fog: "#D6E5EE",
			water: "#4FB3BF",
			exposure: 1,
			disc: "#FFF2DC",
			discI: .8,
			night: 0,
			glow: .05
		},
		{
			hour: 13,
			top: "#5895DE",
			mid: "#B8D8F0",
			bottom: "#E4F0F4",
			sun: "#FFF5E2",
			sunI: 2.9,
			hemiSky: "#D0E2FF",
			hemiGround: "#7A6A55",
			hemiI: 1.15,
			ambient: .25,
			fog: "#CADFEA",
			water: "#4FB8C4",
			exposure: 1,
			disc: "#FFF8EC",
			discI: .7,
			night: 0,
			glow: 0
		},
		{
			hour: 16.5,
			top: "#7EA0DC",
			mid: "#E2D4D2",
			bottom: "#FFD2A6",
			sun: "#FFDDAA",
			sunI: 2.8,
			hemiSky: "#CCD0F0",
			hemiGround: "#7A6A55",
			hemiI: 1.15,
			ambient: .25,
			fog: "#E8D2C4",
			water: "#4FB3BF",
			exposure: 1,
			disc: "#FFE6C0",
			discI: .9,
			night: 0,
			glow: .2
		},
		{
			hour: 18.5,
			top: "#8FA8E0",
			mid: "#F5C4C0",
			bottom: "#FFB38A",
			sun: "#FFC68C",
			sunI: 2.7,
			hemiSky: "#C6CCF2",
			hemiGround: "#7A6A55",
			hemiI: 1.15,
			ambient: .25,
			fog: "#F0C3AE",
			water: "#4FB3BF",
			exposure: 1,
			disc: "#FFD194",
			discI: 1,
			night: 0,
			glow: .7
		},
		{
			hour: 20.3,
			top: "#26305E",
			mid: "#6E5684",
			bottom: "#D0806E",
			sun: "#FF9468",
			sunI: .9,
			hemiSky: "#6A6CA8",
			hemiGround: "#3A3040",
			hemiI: .75,
			ambient: .16,
			fog: "#5E4E70",
			water: "#2F6A84",
			exposure: 1,
			disc: "#FFB08A",
			discI: .6,
			night: .65,
			glow: .95
		},
		Object.assign({ hour: 22 }, NIGHT_KEY),
		Object.assign({ hour: 24 }, NIGHT_KEY)
	];
	const COLOR_FIELDS = [
		"top",
		"mid",
		"bottom",
		"sun",
		"hemiSky",
		"hemiGround",
		"fog",
		"water",
		"disc"
	];
	const NUMBER_FIELDS = [
		"sunI",
		"hemiI",
		"ambient",
		"exposure",
		"discI",
		"night",
		"glow"
	];
	function normalize2(v) {
		const length = Math.hypot(v.x, v.y);
		return {
			x: v.x / length,
			y: v.y / length
		};
	}
	/** Blender (x, y, z-up) -> three.js (x, y-up, z). */
	function toV(x, y, z) {
		return new THREE.Vector3(x, z, -y);
	}
	function heightAt(x, y) {
		const sx = x * .09;
		const sy = y * .09;
		const radius = C.ISLAND_RADIUS * (1 + .18 * Cozy.noise2(sx * .7 + 11.3, sy * .7 + 4.1));
		const d = Math.hypot(x, y) / radius;
		let h = 2 * (1 - d * d) - .4 + .35 * Cozy.noise2(sx * 2 + 5.2, sy * 2 + 1.3);
		for (const [centre, padHeight, inner, outer] of C.PADS) {
			const distance = Math.hypot(x - centre.x, y - centre.y);
			if (distance < outer) {
				const blend = Cozy.smoothstep(outer, inner, distance);
				h = h * (1 - blend) + padHeight * blend;
			}
		}
		return Math.max(h, C.SEABED);
	}
	function waveHeight(x, z, t) {
		return .05 * Math.sin(.35 * x + 1.1 * t) + .04 * Math.sin(.35 * z - .9 * t + 1.7) + .025 * Math.sin(.8 * (x + z) + 1.7 * t);
	}
	const materialCache = /* @__PURE__ */ new Map();
	function material(color, options) {
		const opts = options || {};
		const key = color + JSON.stringify(opts);
		if (!materialCache.has(key)) materialCache.set(key, new THREE.MeshStandardMaterial({
			color,
			flatShading: true,
			roughness: opts.roughness !== void 0 ? opts.roughness : .85,
			metalness: opts.metalness || 0,
			emissive: opts.emissive ? new THREE.Color(color) : new THREE.Color(0),
			emissiveIntensity: opts.emissive || 0,
			side: opts.doubleSide ? THREE.DoubleSide : THREE.FrontSide,
			transparent: opts.opacity !== void 0,
			opacity: opts.opacity !== void 0 ? opts.opacity : 1
		}));
		return materialCache.get(key);
	}
	/** Matrix from Blender-axis position / XYZ-euler rotation / scale. */
	function matB(position, rotation, scale) {
		const p = position || [
			0,
			0,
			0
		];
		const r = rotation || [
			0,
			0,
			0
		];
		const s = scale || [
			1,
			1,
			1
		];
		const quaternion = new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[2], -r[1], "YZX"));
		return new THREE.Matrix4().compose(toV(p[0], p[1], p[2]), quaternion, new THREE.Vector3(s[0], s[2], s[1]));
	}
	const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
	/** Merges many static pieces into one mesh per material (keeps draw calls low on laptops). */
	class Batcher {
		constructor() {
			this.groups = /* @__PURE__ */ new Map();
			this.frame = null;
		}
		add(geometry, color, matrix, options) {
			const key = color + JSON.stringify(options || {});
			if (!this.groups.has(key)) this.groups.set(key, {
				color,
				options: options || {},
				parts: []
			});
			const piece = geometry.index ? geometry.toNonIndexed() : geometry.clone();
			piece.applyMatrix4(this.frame ? this.frame.clone().multiply(matrix) : matrix);
			this.groups.get(key).parts.push(piece);
		}
		box(color, size, position, rotation, options) {
			this.add(UNIT_BOX, color, matB(position, rotation, size), options);
		}
		cylinder(color, radiusBottom, radiusTop, depth, position, segments, rotation, options) {
			const geometry = new THREE.CylinderGeometry(radiusTop, radiusBottom, depth, segments || 8);
			this.add(geometry, color, matB(position, rotation), options);
			geometry.dispose();
		}
		/** Cylinder along an arbitrary three.js direction starting at `start` (three.js coords). */
		cylinderAlong(color, radiusBottom, radiusTop, start, direction, length, segments) {
			const geometry = new THREE.CylinderGeometry(radiusTop, radiusBottom, length, segments || 6);
			const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
			const centre = start.clone().addScaledVector(direction, length / 2);
			this.add(geometry, color, new THREE.Matrix4().compose(centre, quaternion, new THREE.Vector3(1, 1, 1)));
			geometry.dispose();
		}
		ico(color, radius, position, scale, jitter, detail) {
			const geometry = new THREE.IcosahedronGeometry(radius, detail === void 0 ? 1 : detail);
			if (jitter) {
				const positions = geometry.attributes.position;
				const offsets = /* @__PURE__ */ new Map();
				for (let i = 0; i < positions.count; i++) {
					const key = `${positions.getX(i).toFixed(3)},${positions.getY(i).toFixed(3)},${positions.getZ(i).toFixed(3)}`;
					if (!offsets.has(key)) offsets.set(key, [
						Cozy.rand(-jitter, jitter),
						Cozy.rand(-jitter, jitter),
						Cozy.rand(-jitter, jitter)
					]);
					const offset = offsets.get(key);
					positions.setXYZ(i, positions.getX(i) + offset[0], positions.getY(i) + offset[1], positions.getZ(i) + offset[2]);
				}
			}
			this.add(geometry, color, matB(position, null, scale));
			geometry.dispose();
		}
		build(parent, castShadow) {
			for (const group of this.groups.values()) {
				let vertexCount = 0;
				for (const part of group.parts) vertexCount += part.attributes.position.count;
				const positions = new Float32Array(vertexCount * 3);
				const normals = new Float32Array(vertexCount * 3);
				let offset = 0;
				for (const part of group.parts) {
					positions.set(part.attributes.position.array, offset);
					normals.set(part.attributes.normal.array, offset);
					offset += part.attributes.position.array.length;
					part.dispose();
				}
				const geometry = new THREE.BufferGeometry();
				geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
				geometry.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
				geometry.computeBoundingSphere();
				const mesh = new THREE.Mesh(geometry, material(group.color, group.options));
				mesh.castShadow = castShadow !== false && !group.options.emissive;
				mesh.receiveShadow = true;
				parent.add(mesh);
			}
			this.groups.clear();
		}
	}
	let glowTexture = null;
	function getGlowTexture() {
		if (!glowTexture) {
			const canvas = document.createElement("canvas");
			canvas.width = 64;
			canvas.height = 64;
			const context = canvas.getContext("2d");
			const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
			gradient.addColorStop(0, "rgba(255,255,255,1)");
			gradient.addColorStop(.25, "rgba(255,255,255,0.6)");
			gradient.addColorStop(1, "rgba(255,255,255,0)");
			context.fillStyle = gradient;
			context.fillRect(0, 0, 64, 64);
			glowTexture = new THREE.CanvasTexture(canvas);
			glowTexture.colorSpace = THREE.SRGBColorSpace;
		}
		return glowTexture;
	}
	function glowSprite(color, size, opacity) {
		const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
			map: getGlowTexture(),
			color,
			transparent: true,
			opacity: opacity === void 0 ? .8 : opacity,
			depthWrite: false,
			blending: THREE.AdditiveBlending,
			fog: false
		}));
		sprite.scale.setScalar(size);
		return sprite;
	}
	const FX = {
		scene: null,
		drops: [],
		rings: [],
		puffs: [],
		ringGeometry: null,
		init(scene) {
			this.scene = scene;
			this.ringGeometry = new THREE.RingGeometry(.85, 1, 32).rotateX(-Math.PI / 2);
		},
		splash(position, count, color) {
			for (let i = 0; i < count; i++) {
				const sprite = glowSprite(color || "#E8FAFF", Cozy.rand(.08, .16), .9);
				sprite.material.blending = THREE.NormalBlending;
				sprite.position.copy(position);
				const angle = Math.random() * Math.PI * 2;
				const speed = Cozy.rand(.6, 1.6);
				this.drops.push({
					sprite,
					velocity: new THREE.Vector3(Math.cos(angle) * speed, Cozy.rand(1.5, 3.2), Math.sin(angle) * speed),
					life: 1.2
				});
				this.scene.add(sprite);
			}
		},
		ripple(position, size) {
			const mesh = new THREE.Mesh(this.ringGeometry, new THREE.MeshBasicMaterial({
				color: "#F4FFFF",
				transparent: true,
				opacity: .6,
				depthWrite: false
			}));
			mesh.position.set(position.x, position.y + .03, position.z);
			mesh.scale.setScalar(.1);
			this.rings.push({
				mesh,
				age: 0,
				size: size || 1
			});
			this.scene.add(mesh);
		},
		/** Soft rising puff (steam, dust). */
		puff(position, color, rise) {
			const sprite = glowSprite(color || "#FFFFFF", .15, .35);
			sprite.material.blending = THREE.NormalBlending;
			sprite.position.copy(position);
			this.puffs.push({
				sprite,
				age: 0,
				rise: rise || .5,
				drift: Cozy.rand(-.1, .1)
			});
			this.scene.add(sprite);
		},
		update(dt) {
			for (let i = this.drops.length - 1; i >= 0; i--) {
				const drop = this.drops[i];
				drop.velocity.y -= 9 * dt;
				drop.sprite.position.addScaledVector(drop.velocity, dt);
				drop.life -= dt;
				if (drop.life <= 0 || drop.sprite.position.y < -.2) {
					this.scene.remove(drop.sprite);
					drop.sprite.material.dispose();
					this.drops.splice(i, 1);
				}
			}
			for (let i = this.rings.length - 1; i >= 0; i--) {
				const ring = this.rings[i];
				ring.age += dt;
				const t = ring.age / 1.6;
				ring.mesh.scale.setScalar(.1 + t * 1.4 * ring.size);
				ring.mesh.material.opacity = .6 * (1 - t);
				if (t >= 1) {
					this.scene.remove(ring.mesh);
					ring.mesh.material.dispose();
					this.rings.splice(i, 1);
				}
			}
			for (let i = this.puffs.length - 1; i >= 0; i--) {
				const puff = this.puffs[i];
				puff.age += dt;
				const t = puff.age / 2.2;
				puff.sprite.position.y += puff.rise * dt;
				puff.sprite.position.x += puff.drift * dt;
				puff.sprite.scale.setScalar(.15 + t * .5);
				puff.sprite.material.opacity = .35 * (1 - t);
				if (t >= 1) {
					this.scene.remove(puff.sprite);
					puff.sprite.material.dispose();
					this.puffs.splice(i, 1);
				}
			}
		}
	};
	/** Stem + leaves + bloom + thirsty water-drop, grown by Update(growth, thirsty). Same as Unity PlantVisual. */
	class PlantVisual {
		constructor(parent, position, swayPhase) {
			this.root = new THREE.Group();
			this.root.position.copy(position);
			parent.add(this.root);
			this.parts = new THREE.Group();
			this.root.add(this.parts);
			this.swayPhase = swayPhase;
			this.droop = 0;
			this.hasPlant = false;
			this.bloomSize = 0;
			const stemMaterial = material("#5C9A4C");
			const leafMaterial = material("#78BD66");
			this.stem = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 2, 6), stemMaterial);
			this.leafLeft = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), leafMaterial);
			this.leafRight = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), leafMaterial);
			this.bloomMaterial = new THREE.MeshStandardMaterial({
				color: "#ffffff",
				flatShading: true,
				roughness: .6
			});
			this.bloom = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), this.bloomMaterial);
			this.drop = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), material("#73B8FF", { emissive: .4 }));
			this.drop.scale.set(.05, .07, .05);
			[
				this.stem,
				this.leafLeft,
				this.leafRight,
				this.bloom
			].forEach((mesh) => {
				mesh.castShadow = true;
				this.parts.add(mesh);
			});
			this.root.add(this.drop);
			this.planted = new THREE.Group();
			const mound = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), material("#4A2F20"));
			mound.scale.set(.34, .07, .26);
			mound.receiveShadow = true;
			this.planted.add(mound);
			const stick = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .42, 5), material(PALETTE.cork));
			stick.position.set(.24, .21, .12);
			this.markerMaterial = new THREE.MeshStandardMaterial({
				color: "#ffffff",
				roughness: .7
			});
			const flag = new THREE.Mesh(new THREE.BoxGeometry(.16, .11, .015), this.markerMaterial);
			flag.position.set(.24, .38, .12);
			stick.castShadow = flag.castShadow = true;
			this.planted.add(stick, flag);
			this.root.add(this.planted);
			this.hit = new THREE.Mesh(new THREE.BoxGeometry(.8, .6, .6), new THREE.MeshBasicMaterial({
				transparent: true,
				opacity: 0,
				depthWrite: false
			}));
			this.hit.position.y = .3;
			this.root.add(this.hit);
			this.setPlant(false);
		}
		setPlant(hasPlant, bloomColor, bloomSize) {
			this.hasPlant = hasPlant;
			this.bloomSize = bloomSize || 0;
			this.parts.visible = hasPlant;
			this.planted.visible = hasPlant;
			if (hasPlant && bloomColor) {
				this.bloomMaterial.color.set(bloomColor);
				this.markerMaterial.color.set(bloomColor);
			}
		}
		update(growth, thirsty, time) {
			this.drop.visible = this.hasPlant && thirsty;
			if (this.drop.visible) this.drop.position.y = .7 + Math.sin(time * 3) * .04;
			if (!this.hasPlant) return;
			const eased = growth * growth * (3 - 2 * growth);
			this.droop += ((thirsty && growth > .01 ? .3 : 0) - this.droop) * .05;
			this.parts.rotation.z = this.droop + Math.sin(time * 1.3 + this.swayPhase) * .05 * eased;
			const height = .09 + .36 * eased;
			this.stem.scale.set(.015, height / 2, .015);
			this.stem.position.y = height / 2;
			const leaf = .05 + .11 * eased;
			this.leafLeft.scale.set(leaf, leaf * .35, leaf * .6);
			this.leafRight.scale.set(leaf, leaf * .35, leaf * .6);
			this.leafLeft.position.set(-leaf * .45, height * .45, 0);
			this.leafRight.position.set(leaf * .45, height * .6, 0);
			const bloom = this.bloomSize * Cozy.clamp01((growth - .75) / .25);
			this.bloom.visible = bloom > .001;
			this.bloom.scale.setScalar(bloom);
			this.bloom.position.y = height + bloom * .3;
		}
	}
	/** Low-poly bird (faces +z). Returns { group, wingLeft, wingRight }. */
	function buildBirdModel(species) {
		const group = new THREE.Group();
		const body = material(species.body);
		const accent = material(species.accent);
		const beak = material("#F2A541");
		const dark = material("#221A1A");
		const add = (geometry, mat, position, scale, rotation) => {
			const mesh = new THREE.Mesh(geometry, mat);
			mesh.position.set(position[0], position[1], position[2]);
			mesh.scale.set(scale[0], scale[1], scale[2]);
			if (rotation) mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
			mesh.castShadow = true;
			group.add(mesh);
			return mesh;
		};
		const sphere = new THREE.IcosahedronGeometry(.5, 1);
		add(sphere, body, [
			0,
			.1,
			0
		], [
			.16,
			.15,
			.22
		]);
		add(sphere, accent, [
			0,
			.08,
			.06
		], [
			.13,
			.11,
			.15
		]);
		add(sphere, body, [
			0,
			.19,
			.08
		], [
			.11,
			.11,
			.11
		]);
		add(UNIT_BOX, beak, [
			0,
			.185,
			.15
		], [
			.025,
			.025,
			.06
		]);
		add(sphere, dark, [
			-.04,
			.205,
			.12
		], [
			.018,
			.018,
			.018
		]);
		add(sphere, dark, [
			.04,
			.205,
			.12
		], [
			.018,
			.018,
			.018
		]);
		add(UNIT_BOX, accent, [
			0,
			.12,
			-.15
		], [
			.08,
			.02,
			.12
		], [
			-.35,
			0,
			0
		]);
		const wing = (side) => {
			const pivot = new THREE.Group();
			pivot.position.set(.07 * side, .13, 0);
			const mesh = new THREE.Mesh(UNIT_BOX, accent);
			mesh.position.set(.06 * side, 0, -.01);
			mesh.scale.set(.12, .02, .15);
			mesh.castShadow = true;
			pivot.add(mesh);
			group.add(pivot);
			return pivot;
		};
		const wingLeft = wing(-1);
		const wingRight = wing(1);
		group.scale.setScalar(species.size || 1);
		const hit = new THREE.Mesh(new THREE.SphereGeometry(.28, 8, 6), new THREE.MeshBasicMaterial({
			transparent: true,
			opacity: 0,
			depthWrite: false
		}));
		hit.position.y = .12;
		group.add(hit);
		return {
			group,
			wingLeft,
			wingRight,
			hit
		};
	}
	function build(container) {
		const width = Math.max(1, container.clientWidth);
		const height = Math.max(1, container.clientHeight);
		const small = Math.min(width, window.innerWidth || width) < 760;
		const renderer = new THREE.WebGLRenderer({
			antialias: !small || (window.devicePixelRatio || 1) < 2,
			powerPreference: "high-performance"
		});
		renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
		renderer.setSize(width, height);
		renderer.outputColorSpace = THREE.SRGBColorSpace;
		renderer.toneMapping = THREE.ACESFilmicToneMapping;
		renderer.toneMappingExposure = 1;
		renderer.shadowMap.enabled = true;
		renderer.shadowMap.type = THREE.PCFShadowMap;
		container.appendChild(renderer.domElement);
		const scene = new THREE.Scene();
		scene.fog = new THREE.Fog("#F0C3AE", 55, 200);
		const camera = new THREE.PerspectiveCamera(40, width / height, .1, 900);
		FX.init(scene);
		const elevation = THREE.MathUtils.degToRad(18);
		const sunDirection = new THREE.Vector3(C.SUNSET.x * Math.cos(elevation), Math.sin(elevation), -C.SUNSET.y * Math.cos(elevation)).normalize();
		const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), new THREE.ShaderMaterial({
			side: THREE.BackSide,
			depthWrite: false,
			uniforms: {
				topColor: { value: new THREE.Color("#8FA8E0") },
				midColor: { value: new THREE.Color("#F5C4C0") },
				bottomColor: { value: new THREE.Color("#FFB38A") },
				sunDirection: { value: sunDirection },
				discColor: { value: new THREE.Color("#FFD194") },
				discStrength: { value: 1 }
			},
			vertexShader: `
        varying vec3 vDirection;
        void main() {
          vDirection = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
			fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 bottomColor;
        uniform vec3 sunDirection;
        uniform vec3 discColor;
        uniform float discStrength;
        varying vec3 vDirection;
        void main() {
          vec3 direction = normalize(vDirection);
          float h = direction.y;
          vec3 color = mix(bottomColor, midColor, smoothstep(-0.05, 0.16, h));
          color = mix(color, topColor, smoothstep(0.16, 0.7, h));
          float facing = max(dot(direction, sunDirection), 0.0);
          color += discColor * discStrength * (pow(facing, 300.0) * 2.5 + pow(facing, 8.0) * 0.35);
          gl_FragColor = vec4(color, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
		}));
		sky.renderOrder = -1;
		sky.userData.noOcclude = true;
		scene.add(sky);
		const hemi = new THREE.HemisphereLight("#C6CCF2", "#7A6A55", 1.15);
		scene.add(hemi);
		const ambient = new THREE.AmbientLight("#FFE2C8", .25);
		scene.add(ambient);
		const sun = new THREE.DirectionalLight("#FFC68C", 2.7);
		sun.position.copy(sunDirection).multiplyScalar(70);
		sun.castShadow = true;
		sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
		sun.shadow.camera.left = -32;
		sun.shadow.camera.right = 32;
		sun.shadow.camera.top = 32;
		sun.shadow.camera.bottom = -32;
		sun.shadow.camera.near = 1;
		sun.shadow.camera.far = 160;
		sun.shadow.bias = -4e-4;
		sun.shadow.normalBias = .03;
		scene.add(sun);
		scene.add(sun.target);
		const world = {
			renderer,
			scene,
			camera,
			sky,
			sun,
			hemi,
			ambient,
			C,
			toV,
			heightAt,
			waveHeight,
			lanterns: [],
			windowGlows: [],
			fireflies: null,
			places: {},
			pines: [],
			season: null,
			hour: Cozy.daytime.hours(),
			night: 0,
			glow: .7,
			rain: Cozy.weather.isRaining() ? 1 : 0,
			rainbow: 0
		};
		buildTerrainAndWater(world);
		const batch = new Batcher();
		world.places;
		buildDock(world, batch);
		buildCabin(world, batch);
		buildCampfire(world, batch);
		buildGarden(world, batch);
		buildFeeder(world, batch);
		buildBench(world, batch);
		buildPaths(world, batch);
		buildNature(world, batch);
		buildFishingProps(world, batch);
		if (hasBackdrop()) buildBackdrop(THREE, world);
		else buildBackdrop$1(world, batch);
		batch.build(scene);
		buildFireflies(world);
		buildSeasonal(world);
		buildNightSky(world);
		buildRain(world);
		buildRainbow(world);
		world.cat = buildCat(world);
		applySeason(world, Cozy.season.current());
		paintIsland(THREE, renderer, world.terrain, materialCache, PAINT_KINDS);
		updateDaylight(world, 0, true);
		world.resize = (w, h) => {
			camera.aspect = Math.max(1, w) / Math.max(1, h);
			camera.updateProjectionMatrix();
			renderer.setSize(Math.max(1, w), Math.max(1, h));
		};
		return world;
	}
	function sampleDayKeys(hour) {
		let index = 0;
		while (index < DAY_KEYS.length - 2 && DAY_KEYS[index + 1].hour <= hour) index++;
		const a = DAY_KEYS[index];
		const b = DAY_KEYS[index + 1];
		const t = Cozy.smoothstep(0, 1, (hour - a.hour) / Math.max(.001, b.hour - a.hour));
		const result = {};
		for (const field of COLOR_FIELDS) result[field] = new THREE.Color(a[field]).lerp(new THREE.Color(b[field]), t);
		for (const field of NUMBER_FIELDS) result[field] = a[field] + (b[field] - a[field]) * t;
		return result;
	}
	/** Sun arcs from the east (6:00) to the sunset side (20:00); the moon takes over at night. */
	function lightDirection(hour) {
		const setAzimuth = Math.atan2(C.SUNSET.y, C.SUNSET.x);
		const progress = Cozy.clamp01((hour - 6) / 14);
		const elevation = Math.max(THREE.MathUtils.degToRad(4), Math.sin(progress * Math.PI) * THREE.MathUtils.degToRad(62));
		const azimuth = setAzimuth + Math.PI * (1 - progress);
		const sunDir = new THREE.Vector3(Math.cos(elevation) * Math.cos(azimuth), Math.sin(elevation), -Math.cos(elevation) * Math.sin(azimuth));
		const moonElevation = THREE.MathUtils.degToRad(42);
		const moonAzimuth = setAzimuth + Math.PI * .62;
		const moonDir = new THREE.Vector3(Math.cos(moonElevation) * Math.cos(moonAzimuth), Math.sin(moonElevation), -Math.cos(moonElevation) * Math.sin(moonAzimuth));
		let moonBlend = 0;
		if (hour >= 19.5) moonBlend = Cozy.smoothstep(19.5, 20.6, hour);
		else if (hour <= 6.5) moonBlend = 1 - Cozy.smoothstep(5.4, 6.5, hour);
		return sunDir.lerp(moonDir, moonBlend).normalize();
	}
	/** Eases the shown hour toward the target (always forwards around the clock) and relights everything. */
	function updateDaylight(world, dt, instant) {
		const target = Cozy.daytime.hours();
		if (instant) world.hour = target;
		else {
			const ahead = ((target - world.hour) % 24 + 24) % 24;
			const step = Math.min(ahead, Math.max(5e-4, ahead * 2.2 * dt));
			world.hour = (world.hour + step) % 24;
		}
		const key = sampleDayKeys(world.hour);
		const look = world.seasonLook || SEASON_LOOKS.summer;
		const day = 1 - key.night;
		const rainTarget = Cozy.weather.isRaining() ? 1 : 0;
		world.rain = instant ? rainTarget : world.rain + (rainTarget - world.rain) * Math.min(1, dt * .35);
		const rain = world.rain;
		const overcast = new THREE.Color(key.night > .5 ? "#1C2333" : "#8E98A8");
		key.top.lerp(overcast, .7 * rain);
		key.mid.lerp(overcast, .6 * rain);
		key.bottom.lerp(overcast, .55 * rain);
		key.fog.lerp(overcast, .6 * rain);
		key.sunI *= 1 - .65 * rain;
		key.discI *= 1 - .9 * rain;
		key.hemiI *= 1 - .12 * rain;
		key.water.lerp(new THREE.Color("#3B6670"), .45 * rain);
		const uniforms = world.sky.material.uniforms;
		uniforms.topColor.value.copy(key.top);
		uniforms.midColor.value.copy(key.mid);
		uniforms.bottomColor.value.copy(key.bottom);
		uniforms.discColor.value.copy(key.disc);
		uniforms.discStrength.value = key.discI;
		const direction = lightDirection(world.hour);
		uniforms.sunDirection.value.copy(direction);
		world.sun.position.copy(direction).multiplyScalar(70);
		world.sun.color.copy(key.sun);
		world.sun.intensity = key.sunI;
		world.hemi.color.copy(key.hemiSky).lerp(new THREE.Color(look.hemiSky), .35 * day);
		world.hemi.groundColor.copy(key.hemiGround);
		world.hemi.intensity = key.hemiI;
		world.ambient.intensity = key.ambient;
		world.scene.fog.color.copy(key.fog).lerp(new THREE.Color(look.fog), .35 * day);
		world.scene.fog.near = 55 - 28 * rain;
		world.scene.fog.far = 200 - 85 * rain;
		world.water.material.color.set(look.water).lerp(key.water, Math.max(.3, key.night));
		world.renderer.toneMappingExposure = key.exposure;
		world.night = key.night;
		world.glow = key.glow;
		if (world.backdrop) world.backdrop.update(key, rain);
		world.stars.material.opacity = Math.pow(key.night, 1.5) * .9 * (1 - rain);
		world.stars.visible = key.night > .02;
		for (const glow of world.windowGlows) glow.material.opacity = .55 * Math.min(1.3, .3 + key.glow);
		if (world.porchLight) world.porchLight.intensity = 8 * (.3 + key.glow);
		world.fireflies.points.visible = look.fireflies && key.glow > .45 && rain < .4;
		Cozy.sound.night = key.night;
		Cozy.sound.evening = key.glow;
		Cozy.sound.rain = look.snow ? 0 : rain;
		if (world.rainbowFx) updateRainbow(world, instant ? 0 : dt, direction, day, !!look.snow);
	}
	const RAIN_DROPS = 1400;
	const RAIN_HALF = 16;
	const RAIN_TOP = 10;
	const RAIN_BOTTOM = -12;
	/** Short slanted streaks in a box that travels with the camera. */
	function buildRain(world) {
		const positions = new Float32Array(RAIN_DROPS * 6);
		const drops = [];
		for (let i = 0; i < RAIN_DROPS; i++) drops.push({
			x: Cozy.rand(-16, RAIN_HALF),
			y: Cozy.rand(RAIN_BOTTOM, RAIN_TOP),
			z: Cozy.rand(-16, RAIN_HALF),
			speed: Cozy.rand(13, 19)
		});
		const geometry = new THREE.BufferGeometry();
		geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
		const streaks = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({
			color: "#C9D6E6",
			transparent: true,
			opacity: 0,
			depthWrite: false
		}));
		streaks.frustumCulled = false;
		world.scene.add(streaks);
		world.rainFx = {
			streaks,
			drops,
			rippleTimer: 0
		};
	}
	function updateRain(world, dt) {
		const fx = world.rainFx;
		const amount = world.seasonLook && world.seasonLook.snow ? 0 : world.rain;
		fx.streaks.visible = amount > .02;
		if (!fx.streaks.visible) return;
		fx.streaks.material.opacity = .42 * amount;
		fx.streaks.position.copy(world.camera.position);
		const positions = fx.streaks.geometry.attributes.position;
		const wind = 2.2;
		for (let i = 0; i < RAIN_DROPS; i++) {
			const drop = fx.drops[i];
			drop.y -= drop.speed * dt;
			drop.x += wind * dt;
			if (drop.y < RAIN_BOTTOM) {
				drop.y = RAIN_TOP;
				drop.x = Cozy.rand(-16, RAIN_HALF);
				drop.z = Cozy.rand(-16, RAIN_HALF);
			}
			const length = .45;
			positions.setXYZ(i * 2, drop.x, drop.y, drop.z);
			positions.setXYZ(i * 2 + 1, drop.x - wind * .03, drop.y + length, drop.z);
		}
		positions.needsUpdate = true;
		fx.rippleTimer -= dt;
		if (fx.rippleTimer <= 0) {
			fx.rippleTimer = .07 / amount;
			const forward = new THREE.Vector3();
			world.camera.getWorldDirection(forward);
			forward.y = 0;
			forward.normalize();
			const spot = world.camera.position.clone().addScaledVector(forward, Cozy.rand(4, 22));
			spot.x += Cozy.rand(-8, 8);
			spot.z += Cozy.rand(-8, 8);
			if (heightAt(spot.x, -spot.z) < -.4) {
				spot.y = .02;
				FX.ripple(spot, Cozy.rand(.25, .5));
			}
		}
	}
	const RAINBOW_SECONDS = 240;
	const RAINBOW_DISTANCE = 300;
	const RAINBOW_MAX_SUN = THREE.MathUtils.degToRad(24);
	function rainbowMaterial(innerDeg, outerDeg, strength, reverse) {
		const inner = RAINBOW_DISTANCE * Math.tan(THREE.MathUtils.degToRad(innerDeg));
		const outer = RAINBOW_DISTANCE * Math.tan(THREE.MathUtils.degToRad(outerDeg));
		return {
			material: new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				side: THREE.DoubleSide,
				toneMapped: false,
				uniforms: {
					inner: { value: inner },
					outer: { value: outer },
					opacity: { value: 0 },
					strength: { value: strength },
					reverse: { value: reverse ? 1 : 0 }
				},
				vertexShader: `
        varying vec2 vLocal;
        varying float vHeight;
        void main() {
          vLocal = position.xy;
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vHeight = worldPosition.y - cameraPosition.y;
          gl_Position = projectionMatrix * viewMatrix * worldPosition;
        }`,
				fragmentShader: `
        uniform float inner;
        uniform float outer;
        uniform float opacity;
        uniform float strength;
        uniform float reverse;
        varying vec2 vLocal;
        varying float vHeight;
        void main() {
          float t = clamp((length(vLocal) - inner) / (outer - inner), 0.0, 1.0);
          float band = t;
          if (reverse > 0.5) {
            band = 1.0 - t;
          }
          // red on the outside of the bow, violet on the inside
          float hue = (1.0 - band) * 0.78;
          vec3 rgb = clamp(abs(mod(hue * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
          rgb = mix(vec3(1.0), rgb, 0.85);
          float alpha = pow(sin(t * 3.14159), 0.7) * opacity * strength * smoothstep(0.0, 25.0, vHeight);
          gl_FragColor = vec4(rgb, alpha);
        }`
			}),
			inner,
			outer
		};
	}
	function buildRainbow(world) {
		const group = new THREE.Group();
		const bows = [rainbowMaterial(39.5, 42.5, .5, false), rainbowMaterial(50.5, 53.5, .18, true)].map((bow) => {
			const mesh = new THREE.Mesh(new THREE.RingGeometry(bow.inner, bow.outer, 128, 1, 0, Math.PI), bow.material);
			mesh.frustumCulled = false;
			mesh.renderOrder = -.5;
			mesh.userData.noOcclude = true;
			group.add(mesh);
			return mesh;
		});
		group.visible = false;
		world.scene.add(group);
		world.rainbowFx = {
			group,
			bows,
			timer: 0,
			amount: 0,
			wasRaining: Cozy.weather.isRaining()
		};
	}
	/** Starts a rainbow when a daytime shower ends; keeps it opposite the sun. */
	function updateRainbow(world, dt, sunDirection, day, snowy) {
		const fx = world.rainbowFx;
		const raining = Cozy.weather.isRaining();
		if (fx.wasRaining && !raining && day > .6 && !snowy) {
			fx.timer = RAINBOW_SECONDS;
			Cozy.events.emit("rainbow");
		}
		fx.wasRaining = raining;
		fx.timer = Math.max(0, fx.timer - dt);
		const fadeOut = Math.min(1, fx.timer / 30);
		const target = fx.timer > 0 ? fadeOut : 0;
		fx.amount += (target - fx.amount) * Math.min(1, dt * .5);
		const visible = fx.amount * (1 - world.rain) * Cozy.smoothstep(.5, .9, day);
		world.rainbow = visible;
		fx.group.visible = visible > .01;
		if (!fx.group.visible) return;
		const elevation = Math.min(RAINBOW_MAX_SUN, Math.max(0, Math.asin(Math.min(1, sunDirection.y))));
		const antisolar = new THREE.Vector3(-sunDirection.x, 0, -sunDirection.z).normalize().multiplyScalar(Math.cos(elevation)).add(new THREE.Vector3(0, -Math.sin(elevation), 0));
		fx.group.position.copy(world.camera.position);
		fx.bows.forEach((mesh) => {
			mesh.position.copy(antisolar).multiplyScalar(RAINBOW_DISTANCE);
			mesh.lookAt(fx.group.position);
			mesh.material.uniforms.opacity.value = visible;
		});
	}
	function buildNightSky(world) {
		const count = 650;
		const positions = new Float32Array(count * 3);
		for (let i = 0; i < count; i++) {
			const y = .08 + Math.pow(Math.random(), .7) * .92;
			const angle = Math.random() * Math.PI * 2;
			const ring = Math.sqrt(1 - y * y);
			positions.set([
				Math.cos(angle) * ring * 450,
				y * 450,
				Math.sin(angle) * ring * 450
			], i * 3);
		}
		const geometry = new THREE.BufferGeometry();
		geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
		const stars = new THREE.Points(geometry, new THREE.PointsMaterial({
			color: "#F4F6FF",
			size: 1.8,
			sizeAttenuation: false,
			transparent: true,
			opacity: 0,
			depthWrite: false,
			fog: false
		}));
		stars.frustumCulled = false;
		world.sky.add(stars);
		world.stars = stars;
	}
	function buildCampfire(world, batch) {
		const centre = C.CAMPFIRE;
		const floor = heightAt(centre.x, centre.y);
		for (let k = 0; k < 9; k++) {
			const angle = k / 9 * Math.PI * 2;
			batch.ico(PALETTE.stone, .13, [
				centre.x + Math.cos(angle) * .5,
				centre.y + Math.sin(angle) * .5,
				floor + .06
			], [
				1,
				1,
				.7
			], .03, 1);
		}
		for (let k = 0; k < 3; k++) batch.box(PALETTE.trunk, [
			.62,
			.11,
			.11
		], [
			centre.x,
			centre.y,
			floor + .08
		], [
			0,
			.25,
			k * 2.1
		]);
		const apex = toV(centre.x, centre.y, floor + 1.35);
		for (let k = 0; k < 3; k++) {
			const angle = k * (Math.PI * 2 / 3) + .4;
			const foot = toV(centre.x + Math.cos(angle) * .7, centre.y + Math.sin(angle) * .7, floor);
			const leg = apex.clone().sub(foot);
			batch.cylinderAlong(PALETTE.woodDark, .035, .03, foot, leg.clone().normalize(), leg.length(), 5);
		}
		batch.cylinderAlong(PALETTE.metal, .008, .008, toV(centre.x, centre.y, floor + .78), new THREE.Vector3(0, 1, 0), .57, 4);
		batch.cylinder("#3A3A40", .2, .24, .26, [
			centre.x,
			centre.y,
			floor + .65
		], 12, null, {
			metalness: .4,
			roughness: .5
		});
		for (const [angle, length] of [[.6, 1.1], [2.6, 1]]) {
			const seat = {
				x: centre.x + Math.cos(angle) * 1.45,
				y: centre.y + Math.sin(angle) * 1.45
			};
			batch.cylinder(PALETTE.trunk, .17, .17, length, [
				seat.x,
				seat.y,
				heightAt(seat.x, seat.y) + .15
			], 8, [
				Math.PI / 2,
				0,
				angle + Math.PI / 2
			]);
		}
		const crate = {
			x: centre.x + Math.cos(4.3) * 1.3,
			y: centre.y + Math.sin(4.3) * 1.3
		};
		const crateFloor = heightAt(crate.x, crate.y);
		batch.box(PALETTE.wood, [
			.5,
			.36,
			.26
		], [
			crate.x,
			crate.y,
			crateFloor + .13
		], [
			0,
			0,
			4.3
		]);
		[
			"#E5402F",
			"#E8862F",
			"#FFD23F",
			"#5DAA4F"
		].forEach((color, k) => {
			batch.ico(color, .07, [
				crate.x + (k - 1.5) * .1,
				crate.y + Cozy.rand(-.06, .06),
				crateFloor + .3
			], null, 0, 1);
		});
		const flames = new THREE.Group();
		flames.position.copy(toV(centre.x, centre.y, floor + .12));
		const flameMaterials = [
			"#FF7A2E",
			"#FFB341",
			"#FFE07A"
		].map((color) => new THREE.MeshBasicMaterial({
			color,
			transparent: true,
			opacity: .9,
			depthWrite: false
		}));
		const flameParts = [];
		[
			[
				.2,
				.55,
				0
			],
			[
				.14,
				.42,
				1
			],
			[
				.08,
				.3,
				2
			]
		].forEach(([radius, height, layer]) => {
			for (let k = 0; k < (layer === 0 ? 3 : 2); k++) {
				const cone = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 6), flameMaterials[layer]);
				cone.position.set(Cozy.rand(-.07, .07), height / 2, Cozy.rand(-.07, .07));
				cone.userData = {
					height,
					phase: Math.random() * 10,
					noOcclude: true
				};
				flames.add(cone);
				flameParts.push(cone);
			}
		});
		world.scene.add(flames);
		const light = new THREE.PointLight("#FF8A3D", 4, 9, 2);
		light.position.copy(toV(centre.x, centre.y, floor + .7));
		world.scene.add(light);
		const glow = glowSprite("#FF9A4A", 1.8, .6);
		glow.position.copy(toV(centre.x, centre.y, floor + .35));
		world.scene.add(glow);
		const places = world.places;
		places.campfire = toV(centre.x, centre.y, floor);
		places.pot = toV(centre.x, centre.y, floor + .8);
		places.crate = toV(crate.x, crate.y, crateFloor + .3);
		places.campfireFrom = toV(centre.x + 3, centre.y - 2.2, floor);
		world.campfire = {
			flames,
			flameParts,
			light,
			glow,
			heat: .35,
			emberTimer: 0
		};
	}
	function updateCampfire(world, time, dt) {
		const fire = world.campfire;
		const heat = fire.heat;
		const size = .55 + heat * .9;
		for (const cone of fire.flameParts) {
			const flicker = .85 + .25 * Math.sin(time * 9 + cone.userData.phase) * Math.sin(time * 4.3 + cone.userData.phase * 2);
			cone.scale.set(size * (.9 + .1 * flicker), size * flicker, size * (.9 + .1 * flicker));
			cone.position.y = cone.userData.height * size * flicker / 2;
			cone.rotation.y = time * .6 + cone.userData.phase;
		}
		const flicker = .85 + .15 * Math.sin(time * 11) * Math.sin(time * 5.7 + 1);
		fire.light.intensity = (2.5 + 4 * heat) * (.6 + world.glow * .8) * flicker;
		fire.glow.material.opacity = (.35 + .4 * heat) * (.5 + world.glow * .6) * flicker;
		fire.emberTimer -= dt;
		if (fire.emberTimer <= 0) {
			fire.emberTimer = .3 - heat * .18;
			const ember = fire.flames.position.clone().add(new THREE.Vector3(Cozy.rand(-.15, .15), .4 + heat * .3, Cozy.rand(-.15, .15)));
			FX.puff(ember, "#FFB060", .08);
		}
	}
	/** A small low-poly cat (sitting pose); parts are returned so callers can animate them. */
	function buildCatModel() {
		const fur = material("#E39A4E");
		const cream = material("#F7E6CC");
		const dark = material("#2A1E18");
		const pink = material("#F29CA8");
		const sphere = new THREE.IcosahedronGeometry(1, 2);
		const part = (geometry, mat, position, scale, parent) => {
			const mesh = new THREE.Mesh(geometry, mat);
			mesh.position.set(position[0], position[1], position[2]);
			if (scale) mesh.scale.set(scale[0], scale[1], scale[2]);
			mesh.castShadow = true;
			parent.add(mesh);
			return mesh;
		};
		const root = new THREE.Group();
		const body = new THREE.Group();
		root.add(body);
		part(sphere, fur, [
			0,
			.15,
			-.02
		], [
			.14,
			.16,
			.2
		], body);
		part(sphere, cream, [
			0,
			.17,
			.1
		], [
			.08,
			.11,
			.08
		], body);
		for (const side of [-1, 1]) {
			part(new THREE.CylinderGeometry(.025, .028, .16, 6), fur, [
				side * .05,
				.07,
				.12
			], null, body);
			part(sphere, cream, [
				side * .05,
				0,
				.14
			], [
				.03,
				.02,
				.04
			], body);
			part(sphere, fur, [
				side * .09,
				.07,
				-.08
			], [
				.06,
				.07,
				.1
			], body);
		}
		const head = new THREE.Group();
		head.position.set(0, .36, .1);
		body.add(head);
		part(sphere, fur, [
			0,
			0,
			0
		], [
			.11,
			.1,
			.1
		], head);
		part(sphere, cream, [
			0,
			-.03,
			.07
		], [
			.055,
			.04,
			.045
		], head);
		part(sphere, pink, [
			0,
			-.005,
			.1
		], [
			.012,
			.01,
			.01
		], head);
		const eyes = [-1, 1].map((side) => part(sphere, dark, [
			side * .04,
			.02,
			.085
		], [
			.016,
			.022,
			.012
		], head));
		const ears = [-1, 1].map((side) => {
			const ear = part(new THREE.ConeGeometry(.04, .08, 4), fur, [
				side * .06,
				.1,
				0
			], null, head);
			ear.rotation.z = -side * .35;
			return ear;
		});
		const tail = [];
		let parent = body;
		let offset = [
			0,
			.05,
			-.2
		];
		for (let k = 0; k < 6; k++) {
			const pivot = new THREE.Group();
			pivot.position.set(offset[0], offset[1], offset[2]);
			parent.add(pivot);
			const segment = part(new THREE.CylinderGeometry(.022, .026, .075, 6), k === 5 ? cream : fur, [
				0,
				0,
				-.035
			], null, pivot);
			segment.rotation.x = Math.PI / 2;
			tail.push(pivot);
			parent = pivot;
			offset = [
				0,
				0,
				-.07
			];
		}
		const hit = new THREE.Mesh(new THREE.SphereGeometry(.38, 10, 8), new THREE.MeshBasicMaterial({
			transparent: true,
			opacity: 0,
			depthWrite: false
		}));
		hit.position.y = .2;
		root.add(hit);
		root.traverse((object) => {
			object.userData.noOcclude = true;
		});
		return {
			root,
			body,
			head,
			eyes,
			ears,
			tail,
			hit
		};
	}
	function buildCat(world) {
		const cat = buildCatModel();
		const root = cat.root;
		const places = world.places;
		const deckTop = C.DOCK_HEIGHT + .035;
		root.position.copy(toV(places.dockEnd - 1.85, C.DOCK_Y + .62, deckTop));
		root.rotation.y = 2.67;
		root.scale.setScalar(1.15);
		world.scene.add(root);
		places.cat = root.position.clone();
		return Object.assign(cat, { baseYaw: root.rotation.y });
	}
	function buildTerrainAndWater(world) {
		const { scene } = world;
		const plane = new THREE.PlaneGeometry(52, 52, 96, 96);
		plane.rotateX(-Math.PI / 2);
		const indexed = plane.attributes.position;
		for (let i = 0; i < indexed.count; i++) {
			const x = indexed.getX(i);
			const z = indexed.getZ(i);
			indexed.setY(i, heightAt(x, -z));
		}
		const terrain = plane.toNonIndexed();
		plane.dispose();
		const positions = terrain.attributes.position;
		const colors = new Float32Array(positions.count * 3);
		const faces = [];
		for (let i = 0; i < positions.count; i += 3) {
			const h = (positions.getY(i) + positions.getY(i + 1) + positions.getY(i + 2)) / 3;
			const kind = h > .45 ? "grass" : h > -.9 ? "sand" : "seabed";
			faces.push({
				kind,
				variant: Math.random() < .5 ? 0 : 1,
				shade: Cozy.rand(-.02, .02)
			});
		}
		terrain.setAttribute("color", new THREE.BufferAttribute(colors, 3));
		terrain.computeVertexNormals();
		let shared = null;
		if (groundPainted()) {
			const groups = /* @__PURE__ */ new Map();
			for (let i = 0; i < positions.count; i++) {
				const key = `${positions.getX(i).toFixed(3)},${positions.getZ(i).toFixed(3)}`;
				if (!groups.has(key)) groups.set(key, []);
				groups.get(key).push(i);
			}
			shared = [...groups.values()];
			const normals = terrain.attributes.normal;
			const n = new THREE.Vector3();
			for (const group of shared) {
				n.set(0, 0, 0);
				for (const i of group) n.x += normals.getX(i), n.y += normals.getY(i), n.z += normals.getZ(i);
				n.normalize();
				for (const i of group) normals.setXYZ(i, n.x, n.y, n.z);
			}
			const grassy = new Float32Array(positions.count);
			faces.forEach((face, f) => {
				for (let k = 0; k < 3; k++) grassy[f * 3 + k] = face.kind === "grass" ? 1 : 0;
			});
			for (const group of shared) {
				let sum = 0;
				for (const i of group) sum += grassy[i];
				for (const i of group) grassy[i] = sum / group.length;
			}
			terrain.setAttribute("paintGrass", new THREE.BufferAttribute(grassy, 1));
		}
		const terrainMesh = new THREE.Mesh(terrain, new THREE.MeshStandardMaterial({
			vertexColors: true,
			flatShading: true,
			roughness: .95
		}));
		terrainMesh.receiveShadow = true;
		terrainMesh.name = "terrain";
		scene.add(terrainMesh);
		world.terrain = terrainMesh;
		world.terrainFaces = faces;
		world.terrainShared = shared;
		paintTerrain(world, SEASON_LOOKS.summer);
		const seabed = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), material(PALETTE.seabed));
		seabed.position.y = C.SEABED;
		seabed.userData.noOcclude = true;
		scene.add(seabed);
		const waterGeometry = new THREE.PlaneGeometry(180, 180, 110, 110);
		waterGeometry.rotateX(-Math.PI / 2);
		const water = new THREE.Mesh(waterGeometry, new THREE.MeshStandardMaterial({
			color: PALETTE.water,
			flatShading: true,
			roughness: .12,
			metalness: .05,
			transparent: true,
			opacity: .78
		}));
		water.receiveShadow = true;
		water.userData.noOcclude = true;
		scene.add(water);
		world.water = water;
	}
	function paintTerrain(world, look) {
		const colors = world.terrain.geometry.attributes.color;
		const color = new THREE.Color();
		world.terrainFaces.forEach((face, f) => {
			if (face.kind === "grass") {
				color.set(look.grass[face.variant]);
				color.offsetHSL(0, 0, face.shade);
			} else if (face.kind === "sand") {
				color.set(look.sand);
				color.offsetHSL(0, 0, face.shade * .75);
			} else color.set(PALETTE.seabed);
			for (let k = 0; k < 3; k++) colors.setXYZ(f * 3 + k, color.r, color.g, color.b);
		});
		if (world.terrainShared) for (const group of world.terrainShared) {
			let r = 0, g = 0, b = 0;
			for (const i of group) r += colors.getX(i), g += colors.getY(i), b += colors.getZ(i);
			const n = group.length;
			for (const i of group) colors.setXYZ(i, r / n, g / n, b / n);
		}
		colors.needsUpdate = true;
	}
	let discTexture = null;
	function getDiscTexture() {
		if (!discTexture) {
			const canvas = document.createElement("canvas");
			canvas.width = 32;
			canvas.height = 32;
			const context = canvas.getContext("2d");
			const gradient = context.createRadialGradient(16, 16, 0, 16, 16, 16);
			gradient.addColorStop(0, "rgba(255,255,255,1)");
			gradient.addColorStop(.55, "rgba(255,255,255,0.9)");
			gradient.addColorStop(1, "rgba(255,255,255,0)");
			context.fillStyle = gradient;
			context.fillRect(0, 0, 32, 32);
			discTexture = new THREE.CanvasTexture(canvas);
		}
		return discTexture;
	}
	/** Snow caps for the pines + one particle system reused for petals / fluff / leaves / snow. */
	function buildSeasonal(world) {
		const snowBatch = new Batcher();
		for (const pine of world.pines) for (const tier of pine.tiers) {
			const capDepth = tier.depth * .45;
			const capRadius = tier.radius * .45 * 1.08;
			snowBatch.cylinder("#F7FAFC", capRadius, 0, capDepth * 1.04, [
				pine.x,
				pine.y,
				tier.centre + tier.depth / 2 - capDepth / 2 + .01
			], 7, [
				0,
				0,
				tier.rotation
			]);
		}
		const snowCaps = new THREE.Group();
		snowBatch.build(snowCaps);
		world.scene.add(snowCaps);
		const positions = new Float32Array(WEATHER_MAX * 3);
		const colors = new Float32Array(WEATHER_MAX * 3);
		const particles = [];
		for (let i = 0; i < WEATHER_MAX; i++) particles.push({
			x: Cozy.rand(-30, WEATHER_HALF),
			y: Cozy.rand(0, WEATHER_TOP),
			z: Cozy.rand(-30, WEATHER_HALF),
			speed: Cozy.rand(.7, 1.3),
			phase: Math.random() * 100
		});
		const geometry = new THREE.BufferGeometry();
		geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
		geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
		const points = new THREE.Points(geometry, new THREE.PointsMaterial({
			size: .16,
			map: getDiscTexture(),
			vertexColors: true,
			transparent: true,
			opacity: .95,
			depthWrite: false,
			alphaTest: .05
		}));
		points.frustumCulled = false;
		world.scene.add(points);
		world.seasonal = {
			snowCaps,
			weather: {
				points,
				particles,
				style: null
			}
		};
	}
	function applySeason(world, season) {
		const look = SEASON_LOOKS[season] || SEASON_LOOKS.summer;
		world.season = season;
		world.seasonLook = look;
		paintTerrain(world, look);
		material(PALETTE.leaf).color.set(look.leaf);
		material(PALETTE.leafAlt).color.set(look.leafAlt);
		material(PALETTE.bush).color.set(look.bush);
		material(PALETTE.pine).color.set(look.pine);
		material(PALETTE.mountain).color.set(look.mountain);
		material(PALETTE.lily).color.set(look.lily);
		if (world.flowers) world.flowers.visible = look.flowers;
		world.seasonal.snowCaps.visible = look.snow;
		const style = WEATHER[look.weather];
		const weather = world.seasonal.weather;
		weather.style = style;
		weather.points.material.size = style.size;
		weather.points.geometry.setDrawRange(0, style.count);
		const colors = weather.points.geometry.attributes.color;
		const color = new THREE.Color();
		for (let i = 0; i < WEATHER_MAX; i++) {
			color.set(style.colors[i % style.colors.length]);
			colors.setXYZ(i, color.r, color.g, color.b);
		}
		colors.needsUpdate = true;
	}
	function updateWeather(world, time, dt) {
		const weather = world.seasonal.weather;
		const style = weather.style;
		if (!style) return;
		const positions = weather.points.geometry.attributes.position;
		for (let i = 0; i < style.count; i++) {
			const p = weather.particles[i];
			p.y -= style.fall * p.speed * dt;
			p.x += Math.sin(time * .7 + p.phase) * style.sway * dt;
			p.z += Math.cos(time * .55 + p.phase * 1.3) * style.sway * .6 * dt;
			if (p.y < -.2 || p.y > WEATHER_TOP) {
				p.y = style.fall > 0 ? WEATHER_TOP : .3;
				p.x = Cozy.rand(-30, WEATHER_HALF);
				p.z = Cozy.rand(-30, WEATHER_HALF);
			}
			positions.setXYZ(i, p.x, p.y, p.z);
		}
		positions.needsUpdate = true;
	}
	function updateWater(world, time) {
		const positions = world.water.geometry.attributes.position;
		for (let i = 0; i < positions.count; i++) positions.setY(i, waveHeight(positions.getX(i), positions.getZ(i), time));
		positions.needsUpdate = true;
	}
	function findDockStart() {
		for (let x = 0; x < 30; x += .05) if (Math.max(heightAt(x, C.DOCK_Y - 1.1), heightAt(x, C.DOCK_Y), heightAt(x, C.DOCK_Y + 1.1)) < C.DOCK_HEIGHT - .15) return x;
		return 10;
	}
	function addLantern(world, batch, x, y, deckTop) {
		batch.cylinder(PALETTE.woodDark, .06, .05, 1.4, [
			x,
			y,
			deckTop + .7
		], 6);
		batch.box(PALETTE.lantern, [
			.2,
			.2,
			.24
		], [
			x,
			y,
			deckTop + 1.52
		], null, { emissive: 2.2 });
		batch.cylinder(PALETTE.woodDark, .19, 0, .16, [
			x,
			y,
			deckTop + 1.72
		], 4);
		const position = toV(x, y, deckTop + 1.52);
		const light = new THREE.PointLight("#FFB066", 6, 7, 2);
		light.position.copy(position);
		world.scene.add(light);
		const glow = glowSprite("#FFB45E", 1.4, .7);
		glow.position.copy(position);
		world.scene.add(glow);
		world.lanterns.push({
			light,
			glow,
			phase: Math.random() * 10
		});
	}
	function buildDock(world, batch) {
		const places = world.places;
		const start = findDockStart();
		const end = start + C.DOCK_LENGTH;
		places.dockStart = start;
		places.dockEnd = end;
		const pitch = .32;
		const count = Math.floor(C.DOCK_LENGTH / pitch);
		for (let k = 0; k < count; k++) {
			const x = start + (k + .5) * pitch;
			batch.box(PALETTE.wood, [
				.29,
				C.DOCK_WIDTH,
				.07
			], [
				x,
				C.DOCK_Y,
				C.DOCK_HEIGHT + Cozy.rand(-.012, .012)
			], [
				0,
				0,
				THREE.MathUtils.degToRad(Cozy.rand(-1.5, 1.5))
			]);
		}
		for (const side of [-1, 1]) batch.box(PALETTE.woodDark, [
			C.DOCK_LENGTH,
			.14,
			.14
		], [
			start + C.DOCK_LENGTH / 2,
			C.DOCK_Y + side * .75,
			C.DOCK_HEIGHT - .1
		]);
		const postBottom = C.SEABED - .1;
		const postTop = C.DOCK_HEIGHT + .08;
		const postXs = [];
		for (let n = 0; n < Math.floor(C.DOCK_LENGTH / 2); n++) postXs.push(start + .3 + 2 * n);
		postXs.push(end - .15);
		for (const x of postXs) for (const side of [-1, 1]) batch.cylinder(PALETTE.woodDark, .1, .1, postTop - postBottom, [
			x,
			C.DOCK_Y + side * (C.DOCK_WIDTH / 2 - .05),
			(postTop + postBottom) / 2
		], 8);
		const deckTop = C.DOCK_HEIGHT + .035;
		addLantern(world, batch, start + .4, C.DOCK_Y + .95, deckTop);
		addLantern(world, batch, end - .3, C.DOCK_Y + .95, deckTop);
	}
	function buildCabin(world, batch) {
		const places = world.places;
		const yaw = Math.atan2(C.DOCK_Y - C.CABIN.y, places.dockStart - C.CABIN.x);
		const floorTop = .2;
		const wallTop = 2.6;
		const halfY = 1.6;
		const slope = .75;
		const ridge = 3.9000000000000004;
		const porchDepth = 1.8;
		const frame = matB([
			C.CABIN.x,
			C.CABIN.y,
			C.CABIN_FLOOR
		], [
			0,
			0,
			yaw
		]);
		const toWorld = (lx, ly, lz) => {
			const cos = Math.cos(yaw);
			const sin = Math.sin(yaw);
			return {
				x: C.CABIN.x + lx * cos - ly * sin,
				y: C.CABIN.y + lx * sin + ly * cos,
				z: C.CABIN_FLOOR + lz
			};
		};
		batch.frame = frame;
		batch.box(PALETTE.stone, [
			4.4,
			3.6,
			.6
		], [
			0,
			0,
			-.09999999999999998
		]);
		batch.box(PALETTE.wall, [
			4,
			2 * halfY,
			2.4
		], [
			0,
			0,
			2.8000000000000003 / 2
		]);
		for (let i = 0; i < 6; i++) {
			const z0 = wallTop + i * (1.2000000000000002 / 6);
			const width = 2 * halfY * (1 - i / 6);
			batch.box(PALETTE.wall, [
				4,
				width,
				1.2000000000000002 / 6
			], [
				0,
				0,
				z0 + 1.2000000000000002 / 12
			]);
		}
		const eaveY = 2;
		const slabLength = Math.hypot(eaveY, slope * eaveY) + .1;
		const slabAngle = Math.atan(slope);
		for (const side of [-1, 1]) batch.box(PALETTE.roof, [
			4.7,
			slabLength,
			.12
		], [
			0,
			side * eaveY / 2,
			ridge - slope * eaveY / 2
		], [
			-side * slabAngle,
			0,
			0
		]);
		batch.box(PALETTE.woodDark, [
			.08,
			.9,
			1.6
		], [
			2.02,
			0,
			1
		]);
		batch.box(PALETTE.wood, [
			porchDepth,
			3.6,
			.6
		], [
			2.9,
			0,
			-.09999999999999998
		]);
		batch.box(PALETTE.stone, [
			.4,
			1,
			.1
		], [
			4,
			0,
			.05000000000000002
		]);
		for (const side of [-1, 1]) for (const wx of [-.9, .9]) {
			batch.box(PALETTE.window, [
				.9,
				.06,
				.7
			], [
				wx,
				side * 1.62,
				1.6
			], null, { emissive: 1.6 });
			batch.box(PALETTE.wood, [
				1,
				.2,
				.18
			], [
				wx,
				side * 1.7000000000000002,
				1.12
			]);
			for (let k = 0; k < 5; k++) batch.ico(PALETTE.pink, .07, [
				wx - .36 + k * .18,
				side * 1.7000000000000002,
				1.26
			], null, 0, 0);
		}
		batch.box(PALETTE.stone, [
			.5,
			.5,
			1.6
		], [
			-1.2,
			.8,
			3.6000000000000005
		]);
		const table = {
			x: 2.85,
			y: 1.15
		};
		batch.box(PALETTE.woodDark, [
			.7,
			.7,
			.05
		], [
			table.x,
			table.y,
			.8200000000000001
		]);
		batch.cylinder(PALETTE.woodDark, .05, .05, .6, [
			table.x,
			table.y,
			.5
		], 6);
		const chair = {
			x: table.x + .62,
			y: table.y
		};
		batch.box(PALETTE.wood, [
			.45,
			.45,
			.05
		], [
			chair.x,
			chair.y,
			.62
		]);
		batch.box(PALETTE.wood, [
			.05,
			.45,
			.5
		], [
			chair.x + .2,
			chair.y,
			.8999999999999999
		]);
		for (const dx of [-.18, .18]) for (const dy of [-.18, .18]) batch.cylinder(PALETTE.woodDark, .025, .025, .4, [
			chair.x + dx,
			chair.y + dy,
			.4
		], 5);
		const kettle = {
			x: table.x - .12,
			y: table.y + .1
		};
		batch.cylinder(PALETTE.metal, .1, .09, .14, [
			kettle.x,
			kettle.y,
			.915
		], 10, null, {
			metalness: .5,
			roughness: .35
		});
		batch.cylinder(PALETTE.metal, .05, 0, .05, [
			kettle.x,
			kettle.y,
			1.01
		], 10, null, {
			metalness: .5,
			roughness: .35
		});
		batch.frame = null;
		for (const side of [-1, 1]) for (const wx of [-.9, .9]) {
			const p = toWorld(wx, side * 1.7200000000000002, 1.6);
			const glow = glowSprite("#FFC46B", 1.1, .55);
			glow.position.copy(toV(p.x, p.y, p.z));
			world.scene.add(glow);
			world.windowGlows.push(glow);
		}
		const porch = toWorld(2.5, .75, 2);
		const porchLight = new THREE.PointLight("#FFB066", 8, 8, 2);
		porchLight.position.copy(toV(porch.x, porch.y, porch.z));
		world.scene.add(porchLight);
		world.porchLight = porchLight;
		const kettleWorld = toWorld(kettle.x, kettle.y, 1.045);
		const cupWorld = toWorld(table.x + .12, table.y - .1, .9249999999999999);
		const tea = toWorld(table.x, table.y, floorTop);
		const teaFrom = toWorld(7.3, 1.6, 0);
		const pathStart = toWorld(4.3, 0, 0);
		places.kettle = toV(kettleWorld.x, kettleWorld.y, kettleWorld.z);
		places.cup = toV(cupWorld.x, cupWorld.y, cupWorld.z);
		const cup = new THREE.Group();
		const cupBody = new THREE.Mesh(new THREE.CylinderGeometry(.045, .04, .07, 10), material(PALETTE.white));
		const cupTea = new THREE.Mesh(new THREE.CylinderGeometry(.038, .038, .005, 10), new THREE.MeshStandardMaterial({
			color: "#B5763A",
			roughness: .4
		}));
		cupTea.position.y = .033;
		cup.add(cupBody, cupTea);
		cup.position.copy(places.cup).add(new THREE.Vector3(0, -.045, 0));
		cup.visible = false;
		world.scene.add(cup);
		world.teaCup = cup;
		world.teaCupTea = cupTea;
		places.teaSpot = toV(tea.x, tea.y, tea.z);
		places.teaFrom = toV(teaFrom.x, teaFrom.y, teaFrom.z);
		places.pathStart2 = {
			x: pathStart.x,
			y: pathStart.y
		};
	}
	function buildGarden(world, batch) {
		const centre = C.GARDEN;
		const floor = heightAt(centre.x, centre.y);
		const places = world.places;
		places.gardenPlots = [];
		for (const bedY of [
			-1.2,
			0,
			1.2
		]) {
			batch.box(PALETTE.wood, [
				2.2,
				.9,
				.3
			], [
				centre.x,
				centre.y + bedY,
				floor + .1
			]);
			batch.box(PALETTE.soil, [
				2,
				.7,
				.04
			], [
				centre.x,
				centre.y + bedY,
				floor + .22
			]);
			for (const bedX of [-.55, .55]) places.gardenPlots.push(toV(centre.x + bedX, centre.y + bedY, floor + .24));
		}
		const fencePosts = buildFence(batch, centre, floor, 1.8, 2.2, .7, .8, [.3, .6], 0);
		const can = {
			x: centre.x + .9,
			y: centre.y - 2.2 - .5
		};
		const canFloor = heightAt(can.x, can.y);
		batch.cylinder(PALETTE.teal, .12, .11, .22, [
			can.x,
			can.y,
			canFloor + .11
		], 10, null, {
			metalness: .3,
			roughness: .5
		});
		batch.cylinder(PALETTE.teal, .02, .015, .3, [
			can.x + .18,
			can.y,
			canFloor + .2
		], 6, [
			0,
			THREE.MathUtils.degToRad(55),
			0
		]);
		places.gardenCenter = toV(centre.x, centre.y, floor);
		places.fencePerches = [toV(centre.x + 1.8, centre.y, floor + .75), toV(centre.x - 1.8, centre.y + 2.2, floor + .75)];
		return fencePosts;
	}
	/** Rectangular picket fence with a gate gap on the local -y side. Returns post positions. */
	function buildFence(batch, centre, floor, halfX, halfY, spacing, postHeight, railHeights, yaw) {
		const cos = Math.cos(yaw);
		const sin = Math.sin(yaw);
		const rotate = (p) => ({
			x: centre.x + p.x * cos - p.y * sin,
			y: centre.y + p.x * sin + p.y * cos
		});
		const corners = [
			{
				x: -halfX,
				y: -halfY
			},
			{
				x: halfX,
				y: -halfY
			},
			{
				x: halfX,
				y: halfY
			},
			{
				x: -halfX,
				y: halfY
			}
		];
		const posts = [];
		for (let side = 0; side < 4; side++) {
			const a = corners[side];
			const b = corners[(side + 1) % 4];
			const length = Math.hypot(b.x - a.x, b.y - a.y);
			const count = Math.max(2, Math.round(length / spacing));
			const points = [];
			for (let k = 0; k <= count; k++) points.push({
				x: a.x + (b.x - a.x) * k / count,
				y: a.y + (b.y - a.y) * k / count
			});
			points.slice(0, -1).forEach((p) => posts.push(rotate(p)));
			for (let k = 0; k < count; k++) {
				const mid = {
					x: (points[k].x + points[k + 1].x) / 2,
					y: (points[k].y + points[k + 1].y) / 2
				};
				if (side === 0 && Math.abs(mid.x) < .45) continue;
				const angle = Math.atan2(points[k + 1].y - points[k].y, points[k + 1].x - points[k].x) + yaw;
				const world = rotate(mid);
				for (const railZ of railHeights) batch.box(PALETTE.woodDark, [
					length / count,
					.04,
					.05
				], [
					world.x,
					world.y,
					floor + railZ
				], [
					0,
					0,
					angle
				]);
			}
		}
		for (const post of posts) batch.box(PALETTE.woodDark, [
			.08,
			.08,
			postHeight
		], [
			post.x,
			post.y,
			floor + postHeight / 2 - .05
		], [
			0,
			0,
			yaw
		]);
		return posts;
	}
	function buildFeeder(world, batch) {
		const p = {
			x: C.GARDEN.x + 2.8,
			y: C.GARDEN.y - 1.8
		};
		const floor = heightAt(p.x, p.y);
		const tray = floor + 1.5;
		batch.cylinder(PALETTE.woodDark, .05, .05, 1.55, [
			p.x,
			p.y,
			floor + .725
		], 6);
		batch.box(PALETTE.wood, [
			.6,
			.6,
			.04
		], [
			p.x,
			p.y,
			tray
		]);
		batch.cylinder(PALETTE.woodDark, .035, .035, .35, [
			p.x,
			p.y,
			tray + .19
		], 6);
		batch.cylinder(PALETTE.roof, .5, 0, .3, [
			p.x,
			p.y,
			tray + .5
		], 4, [
			0,
			0,
			Math.PI / 4
		]);
		for (let i = 0; i < 10; i++) batch.ico(PALETTE.yellow, .02, [
			p.x + Cozy.rand(-.2, .2),
			p.y + Cozy.rand(-.2, .2),
			tray + .03
		], null, 0, 0);
		const places = world.places;
		places.feederSpot = toV(p.x, p.y, floor);
		places.birdFrom = toV(C.GARDEN.x, C.GARDEN.y, C.GARDEN_FLOOR);
		places.perches = [
			[.26, 0],
			[-.26, 0],
			[0, .26],
			[0, -.26]
		].map(([dx, dy]) => toV(p.x + dx, p.y + dy, tray + .02)).concat(places.fencePerches);
	}
	function buildBench(world, batch) {
		const p = C.VIEWPOINT;
		const facing = C.SUNSET;
		const floor = heightAt(p.x, p.y);
		const yaw = Math.atan2(-facing.x, facing.y);
		batch.frame = matB([
			p.x,
			p.y,
			floor - .02
		], [
			0,
			0,
			yaw
		]);
		batch.box(PALETTE.wood, [
			1.4,
			.42,
			.06
		], [
			0,
			0,
			.45
		]);
		batch.box(PALETTE.wood, [
			1.4,
			.05,
			.36
		], [
			0,
			-.21,
			.72
		], [
			THREE.MathUtils.degToRad(12),
			0,
			0
		]);
		for (const dx of [-.6, .6]) for (const dy of [-.15, .15]) batch.cylinder(PALETTE.woodDark, .03, .03, .45, [
			dx,
			dy,
			.225
		], 6);
		batch.frame = null;
		world.places.viewpointSpot = toV(p.x, p.y, floor);
		world.places.viewpointFrom = toV(p.x - facing.x * 3, p.y - facing.y * 3, floor);
	}
	function buildPaths(world, batch) {
		const places = world.places;
		const start = places.pathStart2;
		const dockEnd = {
			x: places.dockStart - .3,
			y: C.DOCK_Y
		};
		const gate = {
			x: C.GARDEN.x,
			y: C.GARDEN.y - 2.6
		};
		const stones = (a, b, skipFirst) => {
			const length = Math.hypot(b.x - a.x, b.y - a.y);
			const dir = {
				x: (b.x - a.x) / length,
				y: (b.y - a.y) / length
			};
			const steps = Math.floor(length / .85);
			for (let k = skipFirst ? 1 : 0; k <= steps; k++) {
				const side = Cozy.rand(-.15, .15);
				const p = {
					x: a.x + dir.x * k * .85 - dir.y * side,
					y: a.y + dir.y * k * .85 + dir.x * side
				};
				const radius = Cozy.rand(.22, .3);
				batch.cylinder(PALETTE.stone, radius, radius * .9, .06, [
					p.x,
					p.y,
					heightAt(p.x, p.y) + .03
				], 7);
			}
		};
		stones(start, dockEnd, false);
		stones(start, gate, true);
		places.pathSegments = [[start, dockEnd], [start, gate]];
	}
	function distanceToSegment(p, a, b) {
		const abx = b.x - a.x;
		const aby = b.y - a.y;
		const t = Cozy.clamp01(((p.x - a.x) * abx + (p.y - a.y) * aby) / (abx * abx + aby * aby));
		return Math.hypot(p.x - (a.x + abx * t), p.y - (a.y + aby * t));
	}
	function buildNature(world, batch) {
		const places = world.places;
		const feeder = {
			x: C.GARDEN.x + 2.8,
			y: C.GARDEN.y - 1.8
		};
		const isClear = (x, y, margin) => {
			const p = {
				x,
				y
			};
			if (Math.hypot(x - C.CABIN.x, y - C.CABIN.y) < 5 + margin) return false;
			if (Math.hypot(x - C.GARDEN.x, y - C.GARDEN.y) < 3.4 + margin) return false;
			if (C.MEADOWS.some((h) => Math.hypot(x - h.x, y - h.y) < 2.8 + margin)) return false;
			if (Math.hypot(x - C.CAMPFIRE.x, y - C.CAMPFIRE.y) < 2.4 + margin) return false;
			if (Math.hypot(x - feeder.x, y - feeder.y) < 1 + margin) return false;
			if (x > places.dockStart - 2.5 - margin && Math.abs(y - C.DOCK_Y) < 2 + margin) return false;
			if (places.pathSegments.some(([a, b]) => distanceToSegment(p, a, b) < 1 + margin)) return false;
			const ox = x - C.VIEWPOINT.x;
			const oy = y - C.VIEWPOINT.y;
			if (Math.hypot(ox, oy) < 2 + margin) return false;
			const along = ox * C.SUNSET.x + oy * C.SUNSET.y;
			const across = Math.abs(ox * C.SUNSET.y - oy * C.SUNSET.x);
			if (along > 0 && across < 3 + margin) return false;
			return true;
		};
		const scatter = (count, minH, maxH, spacing, accept, extent) => {
			const points = [];
			const range = extent || C.ISLAND_RADIUS * 1.2;
			for (let attempt = 0; attempt < 6e3 && points.length < count; attempt++) {
				const x = Cozy.rand(-range, range);
				const y = Cozy.rand(-range, range);
				const h = heightAt(x, y);
				if (h < minH || h > maxH || !accept(x, y)) continue;
				if (points.some((q) => Math.hypot(q.x - x, q.y - y) < spacing)) continue;
				points.push({
					x,
					y,
					h
				});
			}
			return points;
		};
		for (const p of scatter(30, .7, 99, 2, (x, y) => isClear(x, y, .8) && x - y < 12)) {
			const s = Cozy.rand(.75, 1.3);
			const z = p.h - .05;
			if (Math.random() < .6) {
				batch.cylinder(PALETTE.trunk, .14 * s, .1 * s, 1 * s, [
					p.x,
					p.y,
					z + .5 * s
				], 6);
				const pine = {
					x: p.x,
					y: p.y,
					tiers: []
				};
				[
					[
						1.1,
						1.4,
						1.5
					],
					[
						.85,
						1.2,
						2.3
					],
					[
						.55,
						1,
						3
					]
				].forEach(([r, d, h]) => {
					const rotation = Math.random() * 6;
					batch.cylinder(PALETTE.pine, r * s, 0, d * s, [
						p.x,
						p.y,
						z + h * s
					], 7, [
						0,
						0,
						rotation
					]);
					pine.tiers.push({
						radius: r * s,
						depth: d * s,
						centre: z + h * s,
						rotation
					});
				});
				world.pines.push(pine);
			} else {
				const leafColor = Math.random() < .5 ? PALETTE.leaf : PALETTE.leafAlt;
				batch.cylinder(PALETTE.trunk, .16 * s, .12 * s, 1.4 * s, [
					p.x,
					p.y,
					z + .7 * s
				], 6);
				batch.ico(leafColor, 1.1 * s, [
					p.x,
					p.y,
					z + 2.2 * s
				], null, .12 * s);
				batch.ico(leafColor, .7 * s, [
					p.x + .5 * s,
					p.y + .3 * s,
					z + 2.75 * s
				], null, .08 * s);
			}
		}
		for (const p of scatter(16, .55, 99, 1.2, (x, y) => isClear(x, y, .2))) batch.ico(PALETTE.bush, Cozy.rand(.35, .6), [
			p.x,
			p.y,
			p.h + .15
		], [
			1,
			1,
			.75
		], .06);
		for (const p of scatter(18, -.5, .45, 1.2, (x, y) => !(x > places.dockStart - 1 && Math.abs(y - C.DOCK_Y) < 1.8))) {
			const size = Cozy.rand(.3, .9);
			batch.ico(PALETTE.rock, size, [
				p.x,
				p.y,
				p.h
			], [
				1,
				Cozy.rand(.7, 1),
				Cozy.rand(.5, .75)
			], size * .15, 1);
		}
		const flowerBatch = new Batcher();
		const flowerColors = [
			PALETTE.pink,
			PALETTE.yellow,
			PALETTE.white
		];
		for (const p of scatter(12, .6, 99, 2.5, (x, y) => isClear(x, y, 0))) {
			const color = Cozy.randomFrom(flowerColors);
			for (let i = 0; i < 7; i++) {
				const fx = p.x + Cozy.rand(-.6, .6);
				const fy = p.y + Cozy.rand(-.6, .6);
				flowerBatch.ico(color, .07, [
					fx,
					fy,
					heightAt(fx, fy) + .12
				], null, 0, 0);
			}
		}
		world.flowers = new THREE.Group();
		flowerBatch.build(world.flowers, false);
		world.scene.add(world.flowers);
		const boat = {
			x: places.dockStart + 5.5,
			y: C.DOCK_Y + 2
		};
		for (const p of scatter(14, -1.4, -.4, .9, (x, y) => Math.abs(y - C.DOCK_Y) > 2.2 && Math.hypot(x - boat.x, y - boat.y) > 2.5, C.ISLAND_RADIUS * 1.4)) {
			const r = Cozy.rand(.25, .4);
			batch.cylinder(PALETTE.lily, r, r, .02, [
				p.x,
				p.y,
				.06
			], 10);
			if (Math.random() < .3) batch.cylinder(PALETTE.pink, 0, .1, .1, [
				p.x,
				p.y,
				.12
			], 5);
		}
		const hull = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), material(PALETTE.wood, { doubleSide: true }));
		hull.scale.set(1.7, .5, .7);
		hull.position.copy(toV(boat.x, boat.y, .22));
		hull.rotation.y = THREE.MathUtils.degToRad(7);
		hull.castShadow = true;
		world.scene.add(hull);
		for (const seat of [-.45, .45]) batch.box(PALETTE.woodDark, [
			.2,
			1.2,
			.05
		], [
			boat.x + seat,
			boat.y,
			.1
		]);
		world.boat = hull;
	}
	function buildFishingProps(world, batch) {
		const places = world.places;
		const end = places.dockEnd;
		const deckTop = C.DOCK_HEIGHT + .035;
		const stool = {
			x: end - 1.3,
			y: C.DOCK_Y + .25
		};
		batch.box(PALETTE.wood, [
			.42,
			.42,
			.06
		], [
			stool.x,
			stool.y,
			deckTop + .45
		]);
		for (const dx of [-.16, .16]) for (const dy of [-.16, .16]) batch.cylinder(PALETTE.woodDark, .025, .025, .42, [
			stool.x + dx,
			stool.y + dy,
			deckTop + .21
		], 5);
		batch.cylinder(PALETTE.metal, .2, .25, .32, [
			end - 1.75,
			C.DOCK_Y - .5,
			deckTop + .16
		], 12, null, {
			metalness: .4,
			roughness: .4
		});
		batch.box(PALETTE.roof, [
			.42,
			.26,
			.18
		], [
			end - 2.4,
			C.DOCK_Y + .45,
			deckTop + .09
		]);
		const seat = deckTop + .48;
		batch.cylinder(PALETTE.shirt, .17, .14, .5, [
			stool.x,
			stool.y,
			seat + .25
		], 8);
		batch.ico(PALETTE.skin, .13, [
			stool.x,
			stool.y,
			seat + .62
		], null, 0, 1);
		batch.cylinder(PALETTE.hat, .26, .26, .03, [
			stool.x,
			stool.y,
			seat + .71
		], 12);
		batch.cylinder(PALETTE.hat, .13, .1, .12, [
			stool.x,
			stool.y,
			seat + .78
		], 10);
		batch.box(PALETTE.shirt, [
			.4,
			.09,
			.09
		], [
			stool.x + .2,
			stool.y - .12,
			seat + .35
		], [
			0,
			0,
			-.5
		]);
		const base = toV(end - .8, C.DOCK_Y - .55, deckTop + .5);
		const blenderDir = {
			x: Math.cos(THREE.MathUtils.degToRad(38)),
			y: .12,
			z: Math.sin(THREE.MathUtils.degToRad(38))
		};
		const direction = new THREE.Vector3(blenderDir.x, blenderDir.z, -blenderDir.y).normalize();
		const rodLength = 2.6;
		batch.cylinder(PALETTE.woodDark, .05, .05, .5, [
			end - .8,
			C.DOCK_Y - .55,
			deckTop + .25
		], 8);
		batch.cylinderAlong(PALETTE.woodDark, .03, .012, base, direction, rodLength, 6);
		batch.cylinderAlong(PALETTE.cork, .045, .045, base.clone().addScaledVector(direction, .08), direction, .45, 8);
		places.rodTip = base.clone().addScaledVector(direction, rodLength);
		places.playerSpot = toV(stool.x, stool.y, deckTop);
		places.fishingFrom = toV(places.dockStart, C.DOCK_Y, C.DOCK_HEIGHT);
		places.castDirection = new THREE.Vector3(1, 0, -.12).normalize();
	}
	function buildBackdrop$1(world, batch) {
		for (let k = 0; k < 9; k++) {
			const angle = THREE.MathUtils.degToRad(k * 40 + Cozy.rand(-12, 12));
			const distance = Cozy.rand(75, 95);
			const height = Cozy.rand(10, 22);
			batch.cylinder(PALETTE.mountain, Cozy.rand(14, 24), 0, height, [
				Math.cos(angle) * distance,
				Math.sin(angle) * distance,
				height / 2 - 1
			], 6, [
				0,
				0,
				Math.random() * 6
			]);
		}
	}
	function buildFireflies(world) {
		const count = 40;
		const positions = /* @__PURE__ */ new Float32Array(120);
		const bases = [];
		for (let i = 0; i < count; i++) {
			const angle = Math.random() * Math.PI * 2;
			const radius = Math.random() * C.ISLAND_RADIUS;
			const x = Math.cos(angle) * radius;
			const y = Math.sin(angle) * radius;
			const ground = Math.max(heightAt(x, y), 0);
			bases.push(toV(x, y, ground + Cozy.rand(.6, 2.4)));
		}
		const geometry = new THREE.BufferGeometry();
		geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
		const points = new THREE.Points(geometry, new THREE.PointsMaterial({
			size: .22,
			map: getGlowTexture(),
			color: "#E8FF9C",
			transparent: true,
			opacity: .9,
			depthWrite: false,
			blending: THREE.AdditiveBlending,
			fog: false
		}));
		world.scene.add(points);
		world.fireflies = {
			points,
			bases,
			phases: bases.map(() => Math.random() * 100)
		};
	}
	function update(world, time, dt) {
		updateDaylight(world, dt, false);
		updateWater(world, time);
		const lanternLevel = .3 + world.glow;
		for (const lantern of world.lanterns) {
			const flicker = .9 + .1 * Math.sin(time * 7 + lantern.phase) * Math.sin(time * 3.1 + lantern.phase);
			lantern.light.intensity = 6 * flicker * lanternLevel;
			lantern.glow.material.opacity = Math.min(.9, .65 * flicker * lanternLevel);
		}
		const ff = world.fireflies;
		const positions = ff.points.geometry.attributes.position;
		for (let i = 0; i < ff.bases.length; i++) {
			const base = ff.bases[i];
			const phase = ff.phases[i];
			positions.setXYZ(i, base.x + Math.sin(time * .3 + phase) * .8, base.y + Math.sin(time * .5 + phase * 2) * .3, base.z + Math.cos(time * .27 + phase) * .8);
		}
		positions.needsUpdate = true;
		ff.points.material.opacity = (.6 + .3 * Math.sin(time * 1.7)) * Math.min(1, world.glow * 1.2);
		updateWeather(world, time, dt);
		updateCampfire(world, time, dt);
		updateRain(world, dt);
		if (world.boat) {
			world.boat.position.y = .22 + Math.sin(time * 1.2) * .04;
			world.boat.rotation.z = Math.sin(time * .8) * .03;
		}
		FX.update(dt);
	}
	Cozy.world = {
		build,
		update,
		applySeason,
		PlantVisual,
		buildBirdModel,
		buildCatModel,
		glowSprite,
		material,
		FX,
		C,
		toV,
		heightAt,
		waveHeight
	};
}
//#endregion
//#region src/games/cozy/island/index.ts
/**
* Cozy Island: the playable 3D world of the `cozy` game. Adapted from "Cozy Island" by Juwen Lie (MIT licence, see
* LICENSE-cozy-island.txt and README.md in this folder).
*
* `startIsland` builds one island inside `container` (which should fill the window) and returns a handle to pause it,
* mute it, send it back to the island view and take it down. Nothing is built at import time, so it can be started
* again after `destroy()` (React StrictMode mounts twice in development).
*/
var internals = /* @__PURE__ */ new WeakMap();
function startIsland(container, saved, hooks) {
	const root = document.createElement("div");
	root.className = "ci-root";
	root.innerHTML = ISLAND_MARKUP;
	container.appendChild(root);
	const Cozy = {};
	let inner = null;
	try {
		installCore(Cozy, {
			root,
			saved,
			onSave: (state) => hooks.save(state),
			ask: (activity) => hooks.ask(activity),
			sharedAudio
		});
		installWorld(Cozy, three_module_exports);
		installActivities(Cozy, three_module_exports);
		inner = runIsland(Cozy, three_module_exports, root);
		Cozy.sound.start();
	} catch (error) {
		inner?.destroy();
		root.remove();
		throw error;
	}
	const running = inner;
	let destroyed = false;
	const handle = {
		destroy() {
			if (destroyed) return;
			destroyed = true;
			running.destroy();
			root.remove();
		},
		setPaused(paused) {
			if (!destroyed) running.setPaused(paused);
		},
		setSound(on) {
			if (!destroyed) running.setSound(on);
		},
		backToIsland() {
			if (!destroyed) running.backToIsland();
		},
		collections() {
			const a = Cozy.activities;
			return destroyed || !a?.collections ? null : a.collections();
		}
	};
	internals.set(handle, running);
	return handle;
}
//#endregion
//#region src/games/cozy/CozyGame.tsx
/**
* Cozy Island (docs/COZY-PLAN.md): the whole game screen. The 3D island (./island, ported from Juwen Lie's MIT Cozy
* Island) runs in a full-window layer; at each maths moment it asks here, and the shared question pop-up shows the next
* question of the visit, which the server made from the pupil's own focus and marks (way A). A right answer lets the
* island give its reward; a wrong one shows the right answer and the island holds the reward back.
*/
/** The painted island behind "Rowing to the island…" (docs/cozy-collect-art/config.json). */
var COVER = islandPicture("scenes", "cover-800");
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
function CozyGame({ backend, trial = false }) {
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
	const island = (0, import_react.useRef)(null);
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
			if (!data.island && data.tallies.visits === 0) setGuide(0);
		} catch (e) {
			setStatus({
				kind: "failed",
				why: e instanceof CozyError ? e.message : "Cozy Island couldn’t be reached. Check the internet and try again."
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
			flash(e instanceof CozyError ? e.message : "The island couldn’t get a question. Try again in a moment.");
			return false;
		}
		const question = v.questions[v.answered];
		if (!question) return false;
		island.current?.setPaused(true);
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
		const handle = startIsland(stage.current, ready.island, {
			ask,
			save
		});
		island.current = handle;
		return () => {
			handle.destroy();
			island.current = null;
		};
	}, [
		ready,
		ask,
		save
	]);
	(0, import_react.useEffect)(() => island.current?.setSound(soundOn), [soundOn, ready]);
	(0, import_react.useEffect)(() => island.current?.setPaused(asking !== null || guide !== null || help || goals), [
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
		island.current?.setPaused(false);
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
			if (e instanceof CozyError && e.code === "ended") visit.current = null;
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
		className: "ci-window",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ci-stage",
				ref: stage
			}),
			status.kind !== "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ci-cover ci-cover--painted",
				style: COVER ? { backgroundImage: `url(${COVER})` } : void 0,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ci-card",
					role: "status",
					children: [
						status.kind === "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Rowing to the island…" }),
						status.kind === "off" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Your teacher has turned Cozy Island off for now." }),
						status.kind === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: status.why }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ci-hbtn ci-hbtn--main",
							onClick: () => void load(),
							children: "Try again"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							className: "ci-hbtn",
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
					className: "ci-top",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "ci-visit",
						"aria-label": visitLine(answered),
						children: [Array.from({ length: 6 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `ci-dot ${i < answered ? "ci-dot--done" : ""}`,
							"aria-hidden": "true"
						}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ci-visit__words",
							children: visitLine(answered)
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {
						onHelp: () => setHelp(true),
						onGoals: () => setGoals(true)
					})]
				}),
				toast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "ci-toast",
					role: "status",
					children: toast
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["cozy"],
					watch: earnKey,
					off: trial
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: ["cozy"],
					watch: earnKey,
					off: trial
				})
			] }),
			asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: shown(asking.question),
				title: MOMENT_TITLE[asking.activity],
				note: MOMENT_LINE[asking.activity],
				spot: "cozy",
				onSubmit: (value, ms) => mark(asking, value, ms),
				onDone: (res) => finishAsk(res.correct)
			}),
			guide !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ci-cover ci-cover--soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ci-card ci-guide",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "ci-guide-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "ci-guide__count",
							children: [
								guide + 1,
								" of ",
								GUIDE.length
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "ci-guide-title",
							children: GUIDE[guide].title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: GUIDE[guide].say }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ci-card__btns",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ci-hbtn",
									onClick: () => speak(GUIDE[guide].say, "voice/cozy/"),
									children: "Hear it"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ci-hbtn",
									onClick: () => setGuide(null),
									children: "Skip"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ci-hbtn ci-hbtn--main",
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
				collections: island.current?.collections() ?? null,
				onClose: () => setGoals(false)
			}),
			help && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "ci-cover ci-cover--soft",
				onClick: () => setHelp(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ci-card ci-help",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "ci-help-title",
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "ci-help-title",
							children: "How to play"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: HOW_TO_PLAY.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "ci-say",
							onClick: () => speak(line, "voice/cozy/"),
							"aria-label": "Hear it",
							children: "🔈"
						}), line] }, line)) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ci-card__btns",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "ci-hbtn",
								onClick: () => {
									setHelp(false);
									setGuide(0);
								},
								children: "Replay the guide"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "ci-hbtn ci-hbtn--main",
								onClick: () => setHelp(false),
								autoFocus: true,
								children: "Close"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "ci-credit",
							children: "The island comes from Cozy Island by Juwen Lie (MIT licence)."
						})
					]
				})
			})
		]
	});
}
function rewardLine(activity) {
	switch (activity) {
		case "fish": return "You landed it!";
		case "garden": return "Picked!";
		case "cook": return "Yum, it’s ready!";
		case "bird": return "Snap! Photo taken.";
	}
}
//#endregion
//#region src/games/cozy/CozyPlay.tsx
/** Cozy Island in the hub, on the school's `cozy` server function (src/data/cozy.ts). */
function CozyPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CozyGame, { backend: liveCozy });
}
//#endregion
export { CozyPlay };

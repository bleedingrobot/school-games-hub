import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { D as WALL_JUMP_VX, E as WALL_JUMP_V, O as WALL_SLIDE, T as RUN_SPEED, _ as BOT_W, c as buildCourse, d as tileAt, f as MEDALS, g as BOT_H, h as BOSS_HITS, i as liveNeonJump, l as levelById, m as BOLT, o as NeonJumpError, p as BELT_SPEED, s as LEVELS, u as levelByN, v as DOUBLE_V, w as RELEASE_GRAVITY, x as GENTLE_SPEED, y as DT } from "./neonjump-B0r75DTd.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak, o as useReadAloud } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { a as useMusic } from "./music-FT9h0hzh.js";
import { t as MusicButton } from "./GameMusic-D725CURl.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { a as KeyBadge, l as useSeenKinds, m as PointingHand, o as useGameKeys, u as FirstTimeTip } from "./kit-Bej5Vtz7.js";
import { E as hasUnlock, c as century_abacus_jump_default, n as useCenturyDays, s as century_abacus_default, t as CenturyLock } from "./unlocks-BMuyowh_.js";
import { d as opensTomorrow, i as gearsFound, l as lookOpen, n as LOOKS, o as levelOpen, r as chipsFound, s as levelRecord, t as DEFAULT_WEARING, u as nextStep } from "./collection-CPQJHQnf.js";
//#region src/games/neonjump/Pixel.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
/**
* Pixel, the small hologram helper who guides a pupil's first go (docs/NEONJUMP-PLAN.md section 5.7). Drawn in code: a
* flickering cyan screen-face with scan lines. `PixelSays` is her speech bubble; the kit's FirstTimeTip uses her face.
*/
function PixelFace({ size = 56 }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "nj-pixel",
		width: size,
		height: size,
		viewBox: "0 0 64 64",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
				id: "nj-pixel-g",
				x1: "0",
				y1: "0",
				x2: "0",
				y2: "1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "0",
					stopColor: "#9ff8ff",
					stopOpacity: "0.9"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
					offset: "1",
					stopColor: "#3ef0ff",
					stopOpacity: "0.35"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pattern", {
				id: "nj-pixel-scan",
				width: "4",
				height: "4",
				patternUnits: "userSpaceOnUse",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
					width: "4",
					height: "1.4",
					fill: "#ffffff",
					opacity: "0.25"
				})
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M22 58 L32 48 L42 58 Z",
				fill: "#3ef0ff",
				opacity: "0.35"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "10",
				y: "8",
				width: "44",
				height: "38",
				rx: "10",
				fill: "url(#nj-pixel-g)",
				stroke: "#e8fdff",
				strokeWidth: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "10",
				y: "8",
				width: "44",
				height: "38",
				rx: "10",
				fill: "url(#nj-pixel-scan)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "21",
				y: "20",
				width: "7",
				height: "10",
				rx: "2",
				fill: "#06243a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "36",
				y: "20",
				width: "7",
				height: "10",
				rx: "2",
				fill: "#06243a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M24 36 Q32 42 40 36",
				stroke: "#06243a",
				strokeWidth: "3",
				fill: "none",
				strokeLinecap: "round"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
				x1: "32",
				y1: "8",
				x2: "32",
				y2: "2",
				stroke: "#e8fdff",
				strokeWidth: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "32",
				cy: "2",
				r: "2.5",
				fill: "#ff3fd8"
			})
		]
	});
}
/** Pixel with a speech bubble. */
function PixelSays({ text, onSkip, skipLabel = "Skip guide" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "nj-pixelsays",
		"data-nojump": true,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PixelFace, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "nj-bubble",
				role: "status",
				"aria-live": "polite",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Pixel:" }),
					" ",
					text
				]
			}),
			onSkip && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "nj-btn nj-btn--small nj-btn--ghost",
				onClick: onSkip,
				children: skipLabel
			})
		]
	});
}
//#endregion
//#region src/games/neonjump/words.ts
/**
* Every fixed line Neon Jump shows and Bella can say (docs/NEONJUMP-PLAN.md section 5.7): Pixel the hologram helper's
* guide and tips, How to play (its numbers read from shared/neonjump/config.ts), level names and new things, and the
* results. The screens use these words, and voiceLines.ts builds the clip list from the same functions, so text and clips
* can't drift. Maths questions and changing numbers are never read aloud.
*/
var sec$1 = (steps) => steps / 60;
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/neonjump/";
/** Pixel's lines in the guided first go (level 1) and the first-time tips. */
var PIXEL = {
	hello: "Hi, I’m Pixel! Press the right arrow to run. Press Space to jump.",
	helloTouch: "Hi, I’m Pixel! Hold the right button to run. Tap the big button to jump.",
	gap: "A gap! Jump when you reach the glowing arrow.",
	bump: "Oops! Just 3 seconds. You beam back and keep going.",
	station: "The clock is stopped. Take your time.",
	undock: "Press jump to run on.",
	item: "Grab the bits! Spend them in the Workshop.",
	chip: "A data chip! There are 3 hidden on every level.",
	portal: "Run into the portal to finish!",
	door: "Run into the door with the answer!",
	drone: "Jump on top of it!",
	boss: "Answer at the pad to drop the shield. Then jump on the glowing core!",
	skipped: "Guide skipped. You can replay it from How to play."
};
/** Short lines said once the guide is done. */
var SHORT = {
	charged: "Charged! 3 seconds off.",
	shortcut: "Shortcut!",
	overload: "Overload! The shield is down.",
	shieldDown: "Shield down! Jump on the core!",
	bossBeaten: "You beat the boss!",
	portalOpen: "The portal is open!"
};
var MEDAL_LINE = {
	gold: "Gold medal!",
	silver: "Silver medal!",
	bronze: "Bronze medal!"
};
var RESULT_LINES = {
	newGold: "A new gold medal!",
	newBest: "New best time!",
	newLevel: "A new level is open!",
	tomorrow: "Well done! The next level opens tomorrow. One new level opens each day.",
	allChips: "All 3 data chips!",
	gear: "You found the golden gear!",
	look: "You unlocked a new look in the Workshop!",
	notChecked: "That run couldn’t be checked, so it wasn’t saved."
};
var BOSS_NAMES = {
	"glitch-king": "The Glitch King",
	"mega-core": "Mega Core"
};
/** How to play, one block per heading. Every number comes from the game's settings. */
function howToPlay() {
	return [
		{
			id: "run",
			title: "Run and jump",
			text: "Run with the arrow keys, or A and D. Jump with Space, W or the up arrow. On a tablet, hold the arrow buttons and tap the big jump button. From level 2, press jump again in the air for a double jump."
		},
		{
			id: "bumps",
			title: "Bumps",
			text: `Fall in a gap or touch a laser, spikes or an enemy, and Bit Bot beams back to the last station. It is just ${sec$1(180)} seconds added. There is no game over.`
		},
		{
			id: "stomp",
			title: "Drones",
			text: `Jump on top of a drone to pop it. Each one gives 5 bits.`
		},
		{
			id: "stations",
			title: "Charging stations",
			text: `At a station the clock stops and a maths question pops up. Take your time. A right answer takes ${sec$1(180)} seconds off. A wrong one loses nothing: you see the right answer.`
		},
		{
			id: "doors",
			title: "Answer doors",
			text: `From level 3 a sign shows a quick question. Then come doors with numbers. Run into the door with the answer for a shortcut: ${sec$1(120)} seconds off and 10 bits.`
		},
		{
			id: "items",
			title: "Things to find",
			text: `Grab energy bits on the way. Every level hides 3 data chips and 1 golden gear. A power core gives you a shield for ${sec$1(480)} seconds.`
		},
		{
			id: "bosses",
			title: "Bosses",
			text: `Level 5 has the Glitch King and level 10 has Mega Core. Answer at the pad and the shield drops for ${sec$1(360)} seconds. Then jump on the glowing core. The Glitch King needs ${BOSS_HITS["glitch-king"]} hits and Mega Core needs ${BOSS_HITS["mega-core"]}.`
		},
		{
			id: "medals",
			title: "Medals",
			text: "Every finish earns a medal from your time: bronze, silver or gold. Few bumps and right answers are the way to gold."
		},
		{
			id: "gentle",
			title: "Gentle mode",
			text: `Everything moves at ${Math.round(GENTLE_SPEED * 100)} percent speed and you get more time to jump off an edge. Finishing still opens the next level. Gold needs normal mode.`
		},
		{
			id: "workshop",
			title: "The Workshop",
			text: `Spend bits and golden gears on new looks for Bit Bot. Looks never change how Bit Bot plays. Replays can earn up to 300 bits a day.`
		},
		{
			id: "levels",
			title: "Ten worlds",
			text: "Finish a level to open the next one. One new level opens each day. You can play any open level as often as you like."
		}
	];
}
/** Every next-step line the map can say (collection.ts nextStep), except ones with a changing chip count. */
function nextStepLines() {
	return [
		`Tap ${LEVELS[0].name} to start.`,
		...LEVELS.slice(1).map((l) => `Play ${l.name} next (level ${l.n}).`),
		"A new level opens tomorrow. Try for a better medal today!",
		...LEVELS.map((l) => MEDALS[l.id]?.gold ? `Gold on ${l.name} needs ${MEDALS[l.id].gold} s.` : `Try for gold on ${l.name}.`),
		"Find every data chip to build Glitch Bot.",
		"Every level done with gold! You beat the Core."
	];
}
//#endregion
//#region src/games/neonjump/HowToPlay.tsx
/** How to play, on its own page. Every number is read from the game's settings (shared/neonjump/config.ts via words.ts). */
function HowToPlay({ onBack, onReplayGuide, busy = false, talk }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "nj-howto",
		"aria-labelledby": "nj-how-h",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "nj-top",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "nj-top__title",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "nj-how-h",
					className: "nj-logo",
					tabIndex: -1,
					ref: heading,
					children: "How to play"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "nj-top__buttons",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "nj-btn nj-btn--ghost",
					disabled: busy,
					onClick: onReplayGuide,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PixelFace, { size: 26 }), " Replay the guide"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "nj-btn",
					"data-key": "enter esc",
					onClick: onBack,
					children: "Back"
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "nj-howto__body",
			children: howToPlay().map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "nj-howto__card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "nj-h3",
						children: [h.title, talk && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "nj-say",
							"aria-label": `Read “${h.title}” to me`,
							onClick: () => talk(h.text),
							children: "🔈"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: h.text }),
					h.id === "levels" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "nj-howto__levels",
						children: LEVELS.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [l.name, "."] }),
							" ",
							l.newThing
						] }, l.id))
					})
				]
			}, h.id))
		})]
	});
}
//#endregion
//#region src/games/neonjump/HubButtons.tsx
/**
* Neon Jump covers the whole window, over the hub's bar (docs/game-guide/3-files-and-clashes.md "Full window"), so the
* way back to the hub and the sound switch sit on the game's own screens.
*/
function HubButtons() {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "nj-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "nj-btn nj-btn--ghost nj-hubbtn",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), " Hub"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MusicButton, { className: "nj-btn nj-btn--ghost nj-hubbtn" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "nj-btn nj-btn--ghost nj-hubbtn",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "nj-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "nj-btn nj-btn--ghost nj-hubbtn" })
		]
	});
}
//#endregion
//#region src/games/neonjump/art/paint/back/boot-up-800.webp?url
var boot_up_800_default = new URL("boot-up-800-B-Vh3s6n.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/back/boot-up.webp?url
var boot_up_default = new URL("boot-up-L4aMsPrX.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/back/byte-bridges-800.webp?url
var byte_bridges_800_default = new URL("byte-bridges-800-CPVapXsz.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/back/byte-bridges.webp?url
var byte_bridges_default = new URL("byte-bridges-BEtRWgYJ.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/back/cloud-server-800.webp?url
var cloud_server_800_default = new URL("cloud-server-800-DMZtch35.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/back/cloud-server.webp?url
var cloud_server_default = new URL("cloud-server-B1g3Slhg.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/back/data-stream-800.webp?url
var data_stream_800_default = new URL("data-stream-800-qD8sSQ50.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/back/data-stream.webp?url
var data_stream_default = new URL("data-stream-CJ8MO0h2.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/back/firewall-falls-800.webp?url
var firewall_falls_800_default = new URL("firewall-falls-800-eF_wGdMy.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/back/firewall-falls.webp?url
var firewall_falls_default = new URL("firewall-falls-Duqzw61D.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/back/glitch-factory-800.webp?url
var glitch_factory_800_default = new URL("glitch-factory-800-BPVe5cCX.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/back/glitch-factory.webp?url
var glitch_factory_default = new URL("glitch-factory-CtRg7XBb.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/back/laser-lanes-800.webp?url
var laser_lanes_800_default = new URL("laser-lanes-800-DGm2ZtyV.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/back/laser-lanes.webp?url
var laser_lanes_default = new URL("laser-lanes-DboVX_Go.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/back/magnet-mines-800.webp?url
var magnet_mines_800_default = new URL("magnet-mines-800-CgiSQJT_.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/back/magnet-mines.webp?url
var magnet_mines_default = new URL("magnet-mines-CJ7Ucd-e.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/back/map-800.webp?url
var map_800_default = new URL("map-800-1uwbojm-.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/back/map.webp?url
var map_default = new URL("map-DfIYE4jE.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/back/the-core-800.webp?url
var the_core_800_default = new URL("the-core-800-BDOpLehh.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/back/the-core.webp?url
var the_core_default = new URL("the-core-IabNREEB.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/back/virus-maze-800.webp?url
var virus_maze_800_default = new URL("virus-maze-800-B7c6ZaQG.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/back/virus-maze.webp?url
var virus_maze_default = new URL("virus-maze-BNK47Vyo.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/back/workshop-800.webp?url
var workshop_800_default = new URL("workshop-800-dAJPLCLB.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/back/workshop.webp?url
var workshop_default = new URL("workshop-BH7Wtlrd.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/enemies/crawler.webp?url
var crawler_default = new URL("crawler-JMxZePY2.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/enemies/drone.webp?url
var drone_default = new URL("drone-27aWd1JZ.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/enemies/glitch-king.webp?url
var glitch_king_default = new URL("glitch-king-D1Q0ZXV-.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/enemies/mega-core.webp?url
var mega_core_default = new URL("mega-core-G1sPxo_Z.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/hero/bitbot-jump.webp?url
var bitbot_jump_default = new URL("bitbot-jump-BQW8KJRo.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/hero/bitbot.webp?url
var bitbot_default = new URL("bitbot-D5MKmWI1.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/items/bit.webp?url
var bit_default = new URL("bit-UWnunNEI.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/items/chip.webp?url
var chip_default = new URL("chip-DstIHHz0.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/items/core.webp?url
var core_default = new URL("core-gXOi36eN.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/items/gear.webp?url
var gear_default = new URL("gear-D0DGSpIA.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/things/portal.webp?url
var portal_default = new URL("portal-Bvewn_MM.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art/paint/things/station.webp?url
var station_default = new URL("station-BfwQYwxe.webp", import.meta.url).href;
//#endregion
//#region src/games/neonjump/art.ts
var FILES = /* #__PURE__ */ Object.assign({
	"./art/paint/back/boot-up-800.webp": boot_up_800_default,
	"./art/paint/back/boot-up.webp": boot_up_default,
	"./art/paint/back/byte-bridges-800.webp": byte_bridges_800_default,
	"./art/paint/back/byte-bridges.webp": byte_bridges_default,
	"./art/paint/back/cloud-server-800.webp": cloud_server_800_default,
	"./art/paint/back/cloud-server.webp": cloud_server_default,
	"./art/paint/back/data-stream-800.webp": data_stream_800_default,
	"./art/paint/back/data-stream.webp": data_stream_default,
	"./art/paint/back/firewall-falls-800.webp": firewall_falls_800_default,
	"./art/paint/back/firewall-falls.webp": firewall_falls_default,
	"./art/paint/back/glitch-factory-800.webp": glitch_factory_800_default,
	"./art/paint/back/glitch-factory.webp": glitch_factory_default,
	"./art/paint/back/laser-lanes-800.webp": laser_lanes_800_default,
	"./art/paint/back/laser-lanes.webp": laser_lanes_default,
	"./art/paint/back/magnet-mines-800.webp": magnet_mines_800_default,
	"./art/paint/back/magnet-mines.webp": magnet_mines_default,
	"./art/paint/back/map-800.webp": map_800_default,
	"./art/paint/back/map.webp": map_default,
	"./art/paint/back/the-core-800.webp": the_core_800_default,
	"./art/paint/back/the-core.webp": the_core_default,
	"./art/paint/back/virus-maze-800.webp": virus_maze_800_default,
	"./art/paint/back/virus-maze.webp": virus_maze_default,
	"./art/paint/back/workshop-800.webp": workshop_800_default,
	"./art/paint/back/workshop.webp": workshop_default,
	"./art/paint/enemies/crawler.webp": crawler_default,
	"./art/paint/enemies/drone.webp": drone_default,
	"./art/paint/enemies/glitch-king.webp": glitch_king_default,
	"./art/paint/enemies/mega-core.webp": mega_core_default,
	"./art/paint/hero/bitbot-jump.webp": bitbot_jump_default,
	"./art/paint/hero/bitbot.webp": bitbot_default,
	"./art/paint/hero/century-abacus-jump.webp": century_abacus_jump_default,
	"./art/paint/hero/century-abacus.webp": century_abacus_default,
	"./art/paint/items/bit.webp": bit_default,
	"./art/paint/items/chip.webp": chip_default,
	"./art/paint/items/core.webp": core_default,
	"./art/paint/items/gear.webp": gear_default,
	"./art/paint/things/portal.webp": portal_default,
	"./art/paint/things/station.webp": station_default
});
var artUrl = (path) => FILES[`./art/paint/${path}.webp`];
/** Each level's backdrop file name (the world's name in lower case). */
var BACKDROPS = {
	"1": "boot-up",
	"2": "data-stream",
	"3": "byte-bridges",
	"4": "laser-lanes",
	"5": "glitch-factory",
	"6": "firewall-falls",
	"7": "magnet-mines",
	"8": "cloud-server",
	"9": "virus-maze",
	"10": "the-core"
};
/** A level's backdrop: the 800 px copy for small screens, the full one otherwise. */
function backdropUrl(level, small = false) {
	const name = BACKDROPS[level] ?? BACKDROPS[LEVELS[0].id];
	return small && artUrl(`back/${name}-800`) || artUrl(`back/${name}`);
}
var screenUrl = (name, small = false) => small && artUrl(`back/${name}-800`) || artUrl(`back/${name}`);
var cache = /* @__PURE__ */ new Map();
/** A loaded picture ready to draw, or null (not loaded yet, missing, or no DOM). Starts the download the first time. */
function picture(path) {
	if (typeof Image === "undefined") return null;
	let img = cache.get(path);
	if (img === void 0) {
		const url = artUrl(path);
		if (!url) {
			cache.set(path, null);
			return null;
		}
		img = new Image();
		img.decoding = "async";
		img.src = url;
		cache.set(path, img);
	}
	return img && img.complete && img.naturalWidth > 0 ? img : null;
}
/** Starts downloading the pictures a level needs, so they are ready when the robot gets there. */
function preload(paths) {
	for (const p of paths) picture(p);
}
//#endregion
//#region src/games/neonjump/look.ts
/** Each level's neon: line colour, second colour, and the faint fill inside solid blocks. */
var LEVEL_TINT = {
	"1": {
		a: "#3ef0ff",
		b: "#62ff9a",
		fill: "rgba(30, 140, 170, 0.16)"
	},
	"2": {
		a: "#3ef0ff",
		b: "#ff3fd8",
		fill: "rgba(40, 120, 190, 0.16)"
	},
	"3": {
		a: "#ff3fd8",
		b: "#3ef0ff",
		fill: "rgba(150, 40, 150, 0.16)"
	},
	"4": {
		a: "#ff4d6d",
		b: "#ff3fd8",
		fill: "rgba(170, 30, 60, 0.16)"
	},
	"5": {
		a: "#ffa23e",
		b: "#3ef0ff",
		fill: "rgba(170, 90, 30, 0.16)"
	},
	"6": {
		a: "#ff7a3e",
		b: "#ff3fd8",
		fill: "rgba(170, 60, 30, 0.16)"
	},
	"7": {
		a: "#3ef0ff",
		b: "#a66bff",
		fill: "rgba(60, 60, 170, 0.18)"
	},
	"8": {
		a: "#8fd8ff",
		b: "#ffffff",
		fill: "rgba(80, 130, 190, 0.16)"
	},
	"9": {
		a: "#62ff9a",
		b: "#ff3fd8",
		fill: "rgba(30, 120, 70, 0.18)"
	},
	"10": {
		a: "#ff3fd8",
		b: "#ffd23e",
		fill: "rgba(150, 30, 120, 0.18)"
	}
};
var tintOf = (level) => LEVEL_TINT[level] ?? LEVEL_TINT["1"];
/** Visor colours by look id (the rainbow one cycles). */
var VISOR = {
	"visor-cyan": "#3ef0ff",
	"visor-magenta": "#ff3fd8",
	"visor-lime": "#9dff3e",
	"visor-red": "#ff3e4d",
	"visor-white": "#ffffff",
	"visor-gold": "#ffd23e",
	"visor-violet": "#9b5cff",
	"visor-rainbow": "#ff3fd8"
};
/** Shell tints (null: the painting as it is). */
var SHELL = {
	"shell-classic": null,
	"shell-chrome": "#b8c6dc",
	"shell-carbon": "#3d3a55",
	"shell-neon": "#3ef0ff",
	"shell-glitch": "#8f3dff",
	"shell-gold": "#ffc23a"
};
var TRAIL = {
	"trail-line": "#3ef0ff",
	"trail-pixels": "#ff3fd8",
	"trail-sparks": "#ff9a3e",
	"trail-rainbow": "#ff3fd8",
	"trail-flames": "#4d8bff",
	"trail-code": "#62ff9a"
};
var ANTENNA_COLOUR = {
	"antenna-spark": "#ffe14d",
	"antenna-dish": "#3ef0ff",
	"antenna-heart": "#ff4d8d",
	"antenna-bolt": "#ffd23e",
	"antenna-star": "#ff3fd8",
	"antenna-crown": "#ffc23a"
};
var rainbow = (time, offset = 0) => `hsl(${Math.floor((time * 120 + offset) % 360)}, 100%, 62%)`;
var glows = /* @__PURE__ */ new Map();
/** A soft round glow of `colour`, 64 px, drawn with 'lighter' to make light. Made once per colour. */
function glowSprite(colour) {
	if (typeof document === "undefined") return null;
	let g = glows.get(colour);
	if (!g) {
		g = document.createElement("canvas");
		g.width = g.height = 64;
		const c = g.getContext("2d");
		if (c) {
			const grad = c.createRadialGradient(32, 32, 0, 32, 32, 32);
			grad.addColorStop(0, colour);
			grad.addColorStop(.25, colour);
			grad.addColorStop(1, "rgba(0,0,0,0)");
			c.globalAlpha = 1;
			c.fillStyle = grad;
			c.fillRect(0, 0, 64, 64);
			const hot = c.createRadialGradient(32, 32, 0, 32, 32, 10);
			hot.addColorStop(0, "rgba(255,255,255,0.9)");
			hot.addColorStop(1, "rgba(255,255,255,0)");
			c.fillStyle = hot;
			c.fillRect(0, 0, 64, 64);
		}
		glows.set(colour, g);
	}
	return g;
}
/** Draws a glow of `colour` centred at (x, y), `r` px across its half. */
function glow(ctx, colour, x, y, r, alpha = 1) {
	const g = glowSprite(colour);
	if (!g || r <= 0 || alpha <= 0) return;
	const op = ctx.globalCompositeOperation;
	const a = ctx.globalAlpha;
	ctx.globalCompositeOperation = "lighter";
	ctx.globalAlpha = a * Math.min(1, alpha);
	ctx.drawImage(g, x - r, y - r, r * 2, r * 2);
	ctx.globalCompositeOperation = op;
	ctx.globalAlpha = a;
}
/** Where things are on each painting (source pixels): the crop, the visor and the top of the head. */
var POSES = {
	run: {
		path: "hero/bitbot",
		sx: 130,
		sy: 0,
		sw: 254,
		sh: 333,
		visor: [
			115,
			58,
			108,
			95
		],
		head: .1
	},
	jump: {
		path: "hero/bitbot-jump",
		sx: 0,
		sy: 0,
		sw: 293,
		sh: 384,
		visor: [
			128,
			52,
			95,
			92
		],
		head: .1
	}
};
var dressed = /* @__PURE__ */ new Map();
/** The painting with the shell and visor colours laid over it (cached per look). Null until the picture loads. */
function dressedBot(pose, shell, visor) {
	const p = POSES[pose];
	const img = picture(p.path);
	if (!img) return null;
	const key = `${pose}|${shell}|${visor}`;
	let out = dressed.get(key);
	if (out) return out;
	out = document.createElement("canvas");
	out.width = p.sw;
	out.height = p.sh;
	const c = out.getContext("2d");
	if (!c) return img;
	c.drawImage(img, p.sx, p.sy, p.sw, p.sh, 0, 0, p.sw, p.sh);
	if (shell) {
		c.globalCompositeOperation = "color";
		c.fillStyle = shell;
		c.fillRect(0, 0, p.sw, p.sh);
	}
	if (visor) {
		const [vx, vy, vw, vh] = p.visor;
		c.globalCompositeOperation = "color";
		c.fillStyle = visor;
		c.fillRect(vx, vy, vw, vh);
		c.globalCompositeOperation = "lighter";
		c.globalAlpha = .25;
		c.fillRect(vx + vw * .1, vy + vh * .15, vw * .8, vh * .7);
		c.globalAlpha = 1;
	}
	c.globalCompositeOperation = "destination-in";
	c.drawImage(img, p.sx, p.sy, p.sw, p.sh, 0, 0, p.sw, p.sh);
	c.globalCompositeOperation = "source-over";
	if (dressed.size > 40) dressed.clear();
	dressed.set(key, out);
	return out;
}
/** Abacus Bot is kept in this browser only; it is a look, not something the server checks. */
var ABACUS_KEY = "neonjump-abacus";
var abacusWorn = () => {
	try {
		return localStorage.getItem(ABACUS_KEY) === "1";
	} catch {
		return false;
	}
};
var setAbacusWorn = (on) => {
	try {
		localStorage.setItem(ABACUS_KEY, on ? "1" : "0");
	} catch {}
};
var BEAD_ROWS = [
	"#ff3fd8",
	"#3ef0ff",
	"#ffd23e"
];
/** Stand-in Abacus Bot trim: a wooden frame over his middle with three rows of sliding beads. Origin at his feet. */
function drawAbacusBeads(ctx, h, time) {
	const s = h / 10;
	const x0 = -2 * s, w = 4 * s, y0 = -5.4 * s;
	ctx.save();
	ctx.fillStyle = "rgba(80, 40, 10, 0.55)";
	ctx.strokeStyle = "#ffd89a";
	ctx.lineWidth = Math.max(1.2, s * .25);
	ctx.fillRect(x0, y0, w, 2.6 * s);
	ctx.strokeRect(x0, y0, w, 2.6 * s);
	BEAD_ROWS.forEach((c, r) => {
		const y = y0 + (.5 + r * .8) * s;
		ctx.beginPath();
		ctx.moveTo(x0, y);
		ctx.lineTo(x0 + w, y);
		ctx.stroke();
		ctx.fillStyle = c;
		for (let i = 0; i < 4; i++) {
			const slide = Math.sin(time * (1 + r * .4) + i) * .15 * s;
			ctx.beginPath();
			ctx.arc(x0 + (.6 + i * .9) * s + slide, y, s * .3, 0, Math.PI * 2);
			ctx.fill();
		}
	});
	ctx.restore();
}
function visorColour(look) {
	return look.wearing.visor === "visor-rainbow" ? `hsl(${Math.floor(look.time * 2) * 60 % 360}, 100%, 60%)` : VISOR[look.wearing.visor] ?? VISOR["visor-cyan"];
}
/**
* Bit Bot standing with his feet at (x, feet), `h` px tall, facing 1 (right) or −1. `sx`/`sy` squash and stretch him
* (1 = as painted). Looks are drawn in code over the painting; the stand-in is drawn when the painting hasn't loaded.
*/
function drawBot(ctx, x, feet, h, o) {
	const p = POSES[o.pose];
	const shell = SHELL[o.look.wearing.shell] ?? null;
	const visor = o.look.wearing.visor === "visor-cyan" ? null : visorColour(o.look);
	const abacus = !!o.look.abacus;
	const paintedAbacus = abacus ? picture(o.pose === "jump" ? "hero/century-abacus-jump" : "hero/century-abacus") : null;
	const art = paintedAbacus ?? dressedBot(o.pose, abacus ? "#d9a35a" : shell, visor);
	const w = paintedAbacus ? h * paintedAbacus.naturalWidth / paintedAbacus.naturalHeight : h * p.sw / p.sh;
	ctx.save();
	ctx.globalAlpha *= o.alpha ?? 1;
	ctx.translate(x, feet);
	ctx.scale((o.sx ?? 1) * (o.facing < 0 ? -1 : 1), o.sy ?? 1);
	if (o.look.wearing.shell === "shell-glitch" && Math.floor(o.look.time * 7) % 9 === 0) ctx.translate(h * .05, 0);
	glow(ctx, visor ?? VISOR["visor-cyan"], (p.visor[0] + p.visor[2] / 2) / p.sw * w - w / 2, -h + (p.visor[1] + p.visor[3] / 2) / p.sh * h, h * .45, .35);
	if (art) ctx.drawImage(art, -w / 2, -h, w, h);
	else drawStandInBot(ctx, h, o.pose, visor ?? VISOR["visor-cyan"], abacus ? "#d9a35a" : shell);
	if (abacus && !paintedAbacus) drawAbacusBeads(ctx, h, o.look.time);
	if (o.flash && art) {
		ctx.globalCompositeOperation = "lighter";
		ctx.globalAlpha *= o.flash;
		ctx.drawImage(art, -w / 2, -h, w, h);
		ctx.globalCompositeOperation = "source-over";
	}
	if (o.look.wearing.antenna) drawAntenna(ctx, o.look.wearing.antenna, 0, -h * (1 - p.head) - h * .02, h, o.look.time);
	ctx.restore();
}
/** Bit Bot drawn in code: a cube head with a glowing visor on a small body (the stand-in). Origin at his feet. */
function drawStandInBot(ctx, h, pose, visor, shell) {
	const body = shell ?? "#ff3fd8";
	const s = h / 10;
	ctx.lineJoin = "round";
	ctx.lineWidth = Math.max(1.5, s * .35);
	ctx.strokeStyle = body;
	ctx.fillStyle = "rgba(40, 8, 50, 0.92)";
	const legs = pose === "jump" ? [[
		-1.6,
		-2.6,
		1.2,
		2.2
	], [
		.6,
		-3,
		1.2,
		2.2
	]] : [[
		-1.6,
		-2.4,
		1.2,
		2.4
	], [
		.5,
		-2.4,
		1.2,
		2.4
	]];
	for (const [lx, ly, lw, lh] of legs) {
		ctx.fillRect(lx * s, ly * s, lw * s, lh * s);
		ctx.strokeRect(lx * s, ly * s, lw * s, lh * s);
	}
	ctx.fillRect(-2.4 * s, -5.6 * s, 4.8 * s, 3.4 * s);
	ctx.strokeRect(-2.4 * s, -5.6 * s, 4.8 * s, 3.4 * s);
	ctx.fillRect(-3 * s, -9.6 * s, 6 * s, 4 * s);
	ctx.strokeRect(-3 * s, -9.6 * s, 6 * s, 4 * s);
	ctx.fillStyle = visor;
	ctx.fillRect(-1.8 * s, -8.8 * s, 4.2 * s, 2.4 * s);
	ctx.fillStyle = "#ffffff";
	ctx.fillRect(-.6 * s, -8 * s, .7 * s, .9 * s);
	ctx.fillRect(1.2 * s, -8 * s, .7 * s, .9 * s);
	ctx.beginPath();
	ctx.moveTo(0, -9.6 * s);
	ctx.lineTo(0, -10 * s);
	ctx.stroke();
}
/** A Workshop antenna on top of Bit Bot's head, drawn in code. */
function drawAntenna(ctx, id, x, y, h, time) {
	const c = ANTENNA_COLOUR[id] ?? "#ffffff";
	const s = h / 10;
	ctx.save();
	ctx.translate(x, y);
	ctx.strokeStyle = c;
	ctx.fillStyle = c;
	ctx.lineWidth = Math.max(1.5, s * .3);
	ctx.lineCap = "round";
	ctx.beginPath();
	ctx.moveTo(0, 0);
	ctx.lineTo(0, -1.6 * s);
	ctx.stroke();
	ctx.translate(0, -1.6 * s);
	glow(ctx, c, 0, -.6 * s, s * 1.8, .8);
	if (id === "antenna-spark") {
		const k = .7 + .3 * Math.sin(time * 12);
		star(ctx, 0, -.6 * s, 4, s * .9 * k, s * .25);
	} else if (id === "antenna-dish") {
		ctx.beginPath();
		ctx.arc(0, -.2 * s, s * 1.1, Math.PI * 1.1, Math.PI * 1.9);
		ctx.stroke();
	} else if (id === "antenna-heart") {
		ctx.beginPath();
		const r = s * .5;
		ctx.moveTo(0, 0);
		ctx.bezierCurveTo(-r * 2.4, -r * 1.4, -r * .8, -r * 3, 0, -r * 1.6);
		ctx.bezierCurveTo(r * .8, -r * 3, r * 2.4, -r * 1.4, 0, 0);
		ctx.fill();
	} else if (id === "antenna-bolt") {
		ctx.beginPath();
		ctx.moveTo(-.3 * s, 0);
		ctx.lineTo(.5 * s, -.7 * s);
		ctx.lineTo(-.2 * s, -.8 * s);
		ctx.lineTo(.6 * s, -1.7 * s);
		ctx.stroke();
	} else if (id === "antenna-star") {
		ctx.rotate(time * 2);
		star(ctx, 0, 0, 5, s * .9, s * .4);
	} else if (id === "antenna-crown") {
		ctx.beginPath();
		ctx.moveTo(-s, 0);
		ctx.lineTo(-s, -1.1 * s);
		ctx.lineTo(-.5 * s, -.5 * s);
		ctx.lineTo(0, -1.3 * s);
		ctx.lineTo(.5 * s, -.5 * s);
		ctx.lineTo(s, -1.1 * s);
		ctx.lineTo(s, 0);
		ctx.closePath();
		ctx.fill();
	}
	ctx.restore();
}
function star(ctx, x, y, points, outer, inner) {
	ctx.beginPath();
	for (let i = 0; i < points * 2; i++) {
		const r = i % 2 === 0 ? outer : inner;
		const a = i / (points * 2) * Math.PI * 2 - Math.PI / 2;
		ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
	}
	ctx.closePath();
	ctx.fill();
}
//#endregion
//#region src/games/neonjump/MapScreen.tsx
/**
* The map: a glowing circuit trace across the painted circuit board, with the 10 levels as chips along it (docs/
* NEONJUMP-PLAN.md section 1). Open chips glow, finished ones show their medal and chips found, the next one waits for
* tomorrow when one new level has opened today. The next-step line always says one thing to do.
*/
var MEDAL_WORD = {
	gold: "Gold",
	silver: "Silver",
	bronze: "Bronze"
};
var fmtSeconds = (s) => s === null ? "" : `${s.toFixed(1)} s`;
/** Narrow windows (phones upright) get a tall board; wide ones a wide board. */
function useNarrow() {
	const q = "(max-width: 700px)";
	const [narrow, setNarrow] = (0, import_react.useState)(() => typeof matchMedia === "function" && matchMedia(q).matches);
	(0, import_react.useEffect)(() => {
		if (typeof matchMedia !== "function") return;
		const m = matchMedia(q);
		const on = () => setNarrow(m.matches);
		m.addEventListener?.("change", on);
		return () => m.removeEventListener?.("change", on);
	}, []);
	return narrow;
}
/** Each level's spot on the board, in % of the board (a snake of 2 rows of 5, or 5 rows of 2 when narrow). */
function spots(narrow) {
	return LEVELS.map((_, i) => {
		if (narrow) {
			const row = Math.floor(i / 2);
			return {
				x: (row % 2 === 0 ? i % 2 : 1 - i % 2) === 0 ? 27 : 73,
				y: 9 + row * 20.5
			};
		}
		const row = Math.floor(i / 5);
		return {
			x: 10 + (row === 0 ? i % 5 : 4 - i % 5) * 20,
			y: row === 0 ? 27 : 73
		};
	});
}
/** The circuit trace between the spots: right angles, like a real board. */
function tracePath(points) {
	let d = `M ${points[0].x} ${points[0].y}`;
	for (let i = 1; i < points.length; i++) {
		const a = points[i - 1];
		const b = points[i];
		if (a.y === b.y) d += ` L ${b.x} ${b.y}`;
		else {
			const mid = (a.y + b.y) / 2;
			d += ` L ${a.x} ${mid} L ${b.x} ${mid} L ${b.x} ${b.y}`;
		}
	}
	return d;
}
function MapScreen({ loaded, gentle, onGentle, onPlay, onWorkshop, onHowTo, busy, error, voice, talk }) {
	const { progress, today, unlimited } = loaded;
	const double = loaded.double === true;
	const step = nextStep(progress, today, unlimited, double);
	(0, import_react.useEffect)(() => talk?.(step), [step, talk]);
	const narrow = useNarrow();
	const pts = spots(narrow);
	const vb = narrow ? "0 0 100 100" : "0 0 100 100";
	const next = LEVELS.find((l) => levelRecord(progress, l.id).finishes === 0 && levelOpen(progress, l.n, today, unlimited, double));
	const tomorrow = opensTomorrow(progress, today, unlimited, double) ? LEVELS.find((l) => !levelOpen(progress, l.n, today, unlimited, double)) : void 0;
	const lit = LEVELS.filter((l) => levelRecord(progress, l.id).finishes > 0).length;
	const back = screenUrl("map", narrow);
	const never = lit === 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "nj-map",
		"aria-labelledby": "nj-map-h",
		style: back ? { ["--nj-back"]: `url(${back})` } : void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "nj-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "nj-top__title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							id: "nj-map-h",
							className: "nj-logo",
							children: ["Neon ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Jump" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "nj-next",
							role: "status",
							children: loaded.goesLeft === 0 ? `That’s your goes for today. Come back tomorrow!` : step
						}),
						loaded.goesLeft !== null && loaded.goesLeft > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "nj-goes",
							children: [
								loaded.goesLeft,
								" ",
								loaded.goesLeft === 1 ? "go" : "goes",
								" left today"
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "nj-top__buttons",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "nj-wallet",
							"aria-label": `${progress.bits} bits, ${progress.gears} golden gears, ${chipsFound(progress)} of 30 data chips`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "nj-ico nj-ico--bit",
									"aria-hidden": "true"
								}), progress.bits] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "nj-ico nj-ico--gear",
									"aria-hidden": "true"
								}), progress.gears] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "nj-ico nj-ico--chip",
										"aria-hidden": "true"
									}),
									chipsFound(progress),
									"/30"
								] })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "nj-btn",
							"data-key": "w",
							onClick: onWorkshop,
							children: "Workshop"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "nj-btn nj-btn--ghost",
							"data-key": "h",
							onClick: onHowTo,
							children: "How to play"
						}),
						voice?.available && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "nj-btn nj-btn--ghost",
							"aria-pressed": voice.on,
							onClick: () => voice.setOn(!voice.on),
							children: voice.on ? "🗣️ Voice on" : "🔈 Voice off"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})
					]
				})]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "nj-error",
				role: "alert",
				children: error
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `nj-board${narrow ? " nj-board--tall" : ""}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					className: "nj-board__trace",
					viewBox: vb,
					preserveAspectRatio: "none",
					"aria-hidden": "true",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: tracePath(pts),
						className: "nj-trace nj-trace--base",
						vectorEffect: "non-scaling-stroke"
					}), lit > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: tracePath(pts.slice(0, Math.min(LEVELS.length, lit + 1))),
						className: "nj-trace nj-trace--lit",
						vectorEffect: "non-scaling-stroke"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "nj-chips",
					children: LEVELS.map((l, i) => {
						const rec = levelRecord(progress, l.id);
						const open = levelOpen(progress, l.n, today, unlimited, double);
						const isNext = next?.n === l.n;
						const isTomorrow = tomorrow?.n === l.n;
						const best = loaded.maths ? rec.best : rec.bestPlain;
						const tint = tintOf(l.id);
						const state = rec.finishes > 0 ? "done" : open ? "open" : isTomorrow ? "tomorrow" : "locked";
						const tapHere = isNext && never && l.n === 1;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "nj-chipspot",
							style: {
								left: `${pts[i].x}%`,
								top: `${pts[i].y}%`,
								["--nj-a"]: tint.a,
								["--nj-b"]: tint.b
							},
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "nj-chipbtn",
								"data-state": state,
								"data-next": isNext || void 0,
								"data-key": [l.n <= 9 ? String(l.n) : "", isNext ? "enter" : ""].filter(Boolean).join(" ") || void 0,
								disabled: !open || busy,
								onClick: () => onPlay(l.n),
								"aria-label": `Level ${l.n}, ${l.name}${open ? "" : isTomorrow ? ", opens tomorrow" : ", locked"}${rec.medal ? `, ${MEDAL_WORD[rec.medal]} medal` : ""}`,
								children: [
									l.n <= 9 && open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: String(l.n) }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "nj-chipbtn__chip",
										"aria-hidden": "true",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "nj-chipbtn__n",
											children: open ? l.n : "🔒"
										}), rec.medal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `nj-medal nj-medal--${rec.medal}` })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "nj-chipbtn__name",
										children: l.name
									}),
									!(narrow && tapHere) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "nj-chipbtn__line",
										children: [
											state === "done" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "nj-dots",
												"aria-hidden": "true",
												children: [rec.chips.map((c, k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: c ? "nj-dot nj-dot--on" : "nj-dot" }, k)), rec.gear ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "nj-dot nj-dot--gear" }) : null]
											}), best !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "nj-chipbtn__best",
												children: fmtSeconds(best)
											})] }),
											state === "open" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "nj-chipbtn__go",
												children: isNext ? "Play!" : "Open"
											}),
											state === "tomorrow" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "nj-chipbtn__dim",
												children: "Opens tomorrow"
											}),
											l.boss && state !== "done" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "nj-chipbtn__boss",
												children: "Boss!"
											})
										]
									}),
									tapHere && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "nj-tapplay",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PointingHand, { prefix: "nj" }), " Tap to play"]
									})
								]
							})
						}, l.id);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "nj-mapfoot",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "nj-gentle",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: gentle,
						onChange: (e) => onGentle(e.target.checked)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Gentle mode 🪶" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Slower lasers, drones and platforms. Gold needs normal mode." })] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "nj-mapfoot__note",
					children: [
						loaded.unlimited ? "♾️ Unlimited today: the next level opens as soon as you finish one." : double ? "2️⃣ Double Turns Day: two new levels and twice the goes today." : "One new level opens each day. Replays are always free.",
						" ",
						"Golden gears: ",
						gearsFound(progress),
						"/10."
					]
				})]
			})
		]
	});
}
//#endregion
//#region shared/neonjump/engine.ts
/**
* Neon Jump's physics (docs/plans/neonjump/CONTRACT.md "Engine"). One step is 1/60 s. The input each step is a bitmask
* (LEFT 1, RIGHT 2, JUMP 4); a run is the list of masks, sent as changes (`encodeInputs`). The browser plays it live and
* the server replays the same list (`replayRun`) with its own boss marks, so both always agree. Pure: no Math.random, no
* Date, no Math.sin; the same course, inputs and boss marks always give the same state.
*
* Exports (the screens and the server use these; keep them stable):
*   newRun(course) -> RunState
*   stepRun(course, s, mask, ctx) -> StepEvent[]    one step; `ctx` = { maths, bossRight } (StepContext)
*   replayRun(course, masks, bossRight, opts?) -> Replay { valid, state, steps }
*   scoreRun(s, { stationsRight, doorsRight }) -> Score
*   medalFor(course, seconds, maths, gentle?) -> Medal
*   encodeInputs(masks) -> string,  decodeInputs(text) -> number[] | null
*   drawing helpers: worldTime, moverAt, enemyAt, laserOn, fallerTop, crumbleBroken, bossAt, boltsAt, floorLit,
*                    shieldDown, portalOpen, itemsGot
*   stateKey(s)   a short text of the state (determinism checks)
*
* Rules in short: the clock `t` counts steps that aren't docked (and starts on the first key). A bump (spikes, laser,
* enemy side, fall, glitch wall, boss, bolt, lit floor) is +3 s and a beam back to the last station; items picked stay
* picked. A station docks once (the clock stops) until the next JUMP press. Crossing a door column picks the lane you are
* in. In a boss arena each dock on the pad asks the next boss question; a right one drops the shield for 6 s and a stomp
* on the boss is a hit; a wrong one cools the pad for 3 s. When the questions run out (or maths is off) touching the pad
* drops the shield ("Overload!"). The portal opens when the boss is beaten (or straight away on other levels).
*/
var EPS = 1e-6;
var HALF = BOT_W / 2;
var C_SOLID = "#".charCodeAt(0);
var C_ONEWAY = "=".charCodeAt(0);
var C_SPIKE = "^".charCodeAt(0);
var C_LASER = "L".charCodeAt(0);
var C_LBELT = "<".charCodeAt(0);
var C_RBELT = ">".charCodeAt(0);
var C_SPRING = "T".charCodeAt(0);
var C_FAN = "F".charCodeAt(0);
var C_CRUMBLE = "%".charCodeAt(0);
function newRun(course) {
	return {
		step: 0,
		t: 0,
		mode: "ready",
		outcome: "running",
		x: course.start.x,
		y: course.start.y,
		vx: 0,
		vy: 0,
		facing: 1,
		ground: true,
		ride: -1,
		belt: 0,
		coyote: 0,
		buffer: 0,
		doubled: false,
		wall: 0,
		wallLock: 0,
		launched: false,
		prevMask: 0,
		bumps: 0,
		safeUntil: 0,
		shieldUntil: 0,
		respawn: -1,
		dock: -1,
		docked: course.stations.map(() => false),
		doors: course.doors.map(() => null),
		got: course.items.map(() => false),
		bits: 0,
		chips: Array.from({ length: course.chipsOf }, () => false),
		gear: false,
		cores: 0,
		stomps: 0,
		alive: course.enemies.map(() => true),
		crumble: Array.from({ length: course.crumbles }, () => -1),
		fall: course.fallers.map(() => -1),
		chaseX: course.def.chaseWall ? course.start.x - 9 : -1e9,
		boss: course.boss ? {
			hits: 0,
			asked: 0,
			downUntil: 0,
			coolUntil: 0,
			beaten: false
		} : null
	};
}
/** The world's clock at run clock `t` (Gentle runs it at 0.8×). */
var worldTime = (course, t) => t * course.worldSpeed;
/** 0 → 1 → 0 over `period`, starting `offset` in. */
function tri(w, period, offset) {
	const p = (w + offset) % period / period;
	return p < .5 ? p * 2 : 2 - p * 2;
}
var smooth = (u) => u * u * (3 - 2 * u);
/** A moving platform's left edge and top at run clock `t`. */
function moverAt(course, m, t) {
	const u = smooth(tri(worldTime(course, t), m.period, m.offset)) * m.range;
	return m.axis === "x" ? {
		x: m.x + u,
		y: m.y
	} : {
		x: m.x,
		y: m.y - u
	};
}
/** An enemy's middle x and feet y at run clock `t`. */
function enemyAt(course, e, t) {
	return {
		x: e.x0 + (e.x1 - e.x0) * tri(worldTime(course, t), e.period, e.offset),
		y: e.y
	};
}
/** Is the laser in this cell on at run clock `t`? */
function laserOn(course, c, r, t) {
	const laser = course.def.laser;
	if (!laser || c < 0 || c >= course.width || r < 0 || r >= 14) return false;
	const off = course.laserOff[r * course.width + c];
	if (off < 0) return false;
	return (worldTime(course, t) + off) % laser.period < laser.on;
}
/** How far a falling block has dropped (0 until it goes). */
function fallDrop(course, s, i, t) {
	const at = s.fall[i];
	if (at < 0) return 0;
	const e = (t - at) * course.worldSpeed - 24;
	if (e <= 0) return 0;
	const sec = e / 60;
	return 15 * sec * sec;
}
/** A falling block's top at run clock `t` (it's gone once below the map). */
var fallerTop = (course, s, i, t = s.t) => course.fallers[i].r + fallDrop(course, s, i, t);
/** Is crumbling block k broken at run clock `t`? */
function crumbleBroken(course, s, k, t = s.t) {
	const at = s.crumble[k];
	if (at < 0) return false;
	const e = (t - at) * course.worldSpeed;
	return e >= 30 && e < 210;
}
/** Mega Core's phase (0, 1, 2) from its hits; the Glitch King is always 0. */
var bossPhase = (course, s) => course.boss?.kind === "mega-core" && s.boss ? s.boss.hits < 2 ? 0 : s.boss.hits < 4 ? 1 : 2 : 0;
var BOSS_MOVES = {
	"glitch-king": [{
		amp: 5,
		period: 400
	}],
	"mega-core": [
		{
			amp: 4,
			period: 380
		},
		{
			amp: 6,
			period: 320
		},
		{
			amp: 3.5,
			period: 260
		}
	]
};
/** The boss's middle x and box bottom at run clock `t`, and whether its shield is down. */
function bossAt(course, s, t = s.t) {
	const b = course.boss;
	if (!b || !s.boss) return null;
	const moves = BOSS_MOVES[b.kind];
	const m = moves[Math.min(moves.length - 1, bossPhase(course, s))];
	return {
		x: s.boss.beaten ? b.x : b.x + m.amp * (2 * smooth(tri(worldTime(course, t), m.period, 0)) - 1),
		bottom: b.bottom,
		w: b.w,
		h: b.h,
		shield: !(t < s.boss.downUntil)
	};
}
var BOLT_COLUMNS = [
	4,
	13,
	8,
	17,
	6,
	15,
	10,
	19,
	3,
	12
];
/** How often bolts fall (steps; 0: none) for the boss's current phase. */
function boltEvery(course, s) {
	if (!course.boss || !s.boss || s.boss.beaten) return 0;
	if (course.boss.kind === "glitch-king") return s.boss.hits === 0 ? 150 : 120;
	const phase = bossPhase(course, s);
	return phase === 0 ? 0 : phase === 1 ? 100 : 130;
}
/** The glitch bolts falling at run clock `t` (middle x and bottom y), for the arena's boss. */
function boltsAt(course, s, t = s.t) {
	const every = boltEvery(course, s);
	const b = course.boss;
	if (!every || !b) return [];
	const w = worldTime(course, t);
	const fallSteps = (b.floor + 1) / BOLT.speed * 60;
	const out = [];
	const last = Math.floor(w / every);
	for (let k = Math.max(0, Math.floor((w - fallSteps) / every)); k <= last; k++) {
		const x = b.arena + BOLT_COLUMNS[k % BOLT_COLUMNS.length] + .5;
		if (course.pad && Math.abs(x - (course.pad.c + .5)) < 2) continue;
		const y = (w - k * every) / 60 * BOLT.speed;
		if (y > 0 && y < b.floor + BOLT.size) out.push({
			x,
			y
		});
	}
	return out;
}
/** Mega Core's last phase lights floor squares (2 tiles wide) in turn: is the arena floor under column `c` lit? */
function floorLit(course, s, c, t = s.t) {
	const b = course.boss;
	if (!b || b.kind !== "mega-core" || !s.boss || s.boss.beaten || bossPhase(course, s) < 2 || c < b.arena) return false;
	if (course.pad && Math.abs(c - course.pad.c) <= 2) return false;
	const w = worldTime(course, t);
	const beat = Math.floor(w / 150);
	return w % 150 >= 90 && (Math.floor((c - b.arena) / 2) + beat) % 2 === 0;
}
var portalOpen = (course, s) => !course.boss || !!s.boss?.beaten;
function solidAt(course, s, c, r, oneWay) {
	const code = tileAt(course, c, r);
	if (code === C_SOLID || code === C_LBELT || code === C_RBELT || code === C_SPRING) return true;
	if (code === C_CRUMBLE) return !crumbleBroken(course, s, course.crumbleAt[r * course.width + c]);
	return oneWay && code === C_ONEWAY;
}
function rowsOf(y) {
	return [Math.floor(y - BOT_H + EPS), Math.floor(y - EPS)];
}
function moveX(course, s, dx) {
	if (dx === 0) return;
	let nx = s.x + dx;
	const [r0, r1] = rowsOf(s.y);
	if (dx > 0) {
		const c = Math.floor(nx + HALF - EPS);
		for (let r = r0; r <= r1; r++) if (solidAt(course, s, c, r, false)) {
			nx = c - HALF;
			s.vx = Math.min(0, s.vx);
			break;
		}
	} else {
		const c = Math.floor(nx - HALF + EPS);
		for (let r = r0; r <= r1; r++) if (solidAt(course, s, c, r, false)) {
			nx = c + 1 + HALF;
			s.vx = Math.max(0, s.vx);
			break;
		}
	}
	s.x = nx;
}
/** Moves down or up; lands on tiles, moving platforms and falling blocks. Says what it landed on. */
function moveY(course, s, dy, events) {
	const oldY = s.y;
	let ny = s.y + dy;
	const c0 = Math.floor(s.x - HALF + EPS);
	const c1 = Math.floor(s.x + HALF - EPS);
	s.ground = false;
	s.ride = -1;
	s.belt = 0;
	let landedTile = -1;
	if (dy > 0) {
		const r = Math.floor(ny);
		if (r >= oldY - EPS) {
			for (let c = c0; c <= c1; c++) if (solidAt(course, s, c, r, oldY <= r + EPS)) {
				ny = r;
				landedTile = tileAt(course, c, r);
				if (c === Math.floor(s.x)) break;
			}
		}
	} else if (dy < 0) {
		const r = Math.floor(ny - BOT_H);
		if (r < Math.floor(oldY - .95 + EPS)) {
			for (let c = c0; c <= c1; c++) if (solidAt(course, s, c, r, false)) {
				ny = r + 1 + BOT_H;
				s.vy = Math.max(0, s.vy);
				break;
			}
		}
	}
	if (landedTile >= 0) {
		s.y = ny;
		s.vy = 0;
		s.ground = true;
		const under = Math.floor(ny);
		if (landedTile === C_LBELT) s.belt = -1;
		else if (landedTile === C_RBELT) s.belt = 1;
		else if (landedTile === C_SPRING) {
			s.vy = -28;
			s.ground = false;
			s.launched = true;
			events.push({
				type: "spring",
				x: s.x,
				y: s.y
			});
		}
		for (let c = c0; c <= c1; c++) if (tileAt(course, c, under) === C_CRUMBLE) {
			const k = course.crumbleAt[under * course.width + c];
			const at = s.crumble[k];
			if (at < 0 || (s.t - at) * course.worldSpeed >= 210) s.crumble[k] = s.t;
		}
		return;
	}
	s.y = ny;
	if (s.vy >= 0) {
		for (const m of course.movers) {
			const now = moverAt(course, m, s.t);
			if (s.x + HALF <= now.x || s.x - HALF >= now.x + m.w) continue;
			if (oldY - moverAt(course, m, s.t - 1).y <= .02 && s.y - now.y >= -.02 && s.y - now.y <= .6) {
				s.y = now.y;
				s.vy = 0;
				s.ground = true;
				s.ride = m.i;
				return;
			}
		}
		for (const f of course.fallers) {
			if (s.x + HALF <= f.c || s.x - HALF >= f.c + 1) continue;
			const top = fallerTop(course, s, f.i, s.t);
			if (top > 16) continue;
			if (oldY - fallerTop(course, s, f.i, s.t - 1) <= .02 && s.y - top >= -.02 && s.y - top <= .6) {
				s.y = top;
				s.vy = 0;
				s.ground = true;
				s.ride = 1e3 + f.i;
				if (s.fall[f.i] < 0) s.fall[f.i] = s.t;
				return;
			}
		}
	}
}
function touchingWall(course, s, side) {
	const c = Math.floor(side > 0 ? s.x + HALF + .03 : s.x - HALF - .03);
	const [r0, r1] = rowsOf(s.y);
	for (let r = r0; r <= r1; r++) if (solidAt(course, s, c, r, false)) return true;
	return false;
}
var overlaps = (l, t, r, b, s) => s.x + HALF > l && s.x - HALF < r && s.y > t && s.y - .95 < b;
function respawn(course, s) {
	let c = Math.floor(course.start.x);
	let feet = course.start.y;
	if (s.respawn === -2 && course.pad) {
		c = course.pad.c;
		feet = course.pad.r + 1;
	} else if (s.respawn >= 0) {
		c = course.stations[s.respawn].c;
		feet = course.stations[s.respawn].r + 1;
	}
	s.x = c + .5;
	s.y = feet;
	s.vx = 0;
	s.vy = 0;
	s.ground = true;
	s.ride = -1;
	s.belt = 0;
	s.coyote = 0;
	s.buffer = 0;
	s.doubled = false;
	s.wallLock = 0;
	s.launched = false;
	s.safeUntil = s.t + 60;
	s.crumble.fill(-1);
	s.fall.fill(-1);
	if (course.def.chaseWall) s.chaseX = s.x - 9;
}
/** A bump unless safe or shielded. Returns true if the run beamed back. */
function bump(course, s, reason, events) {
	if (reason !== "fall" && reason !== "wall") {
		if (s.t < s.safeUntil) return false;
		if (s.t < s.shieldUntil) {
			s.shieldUntil = 0;
			s.safeUntil = s.t + 60;
			s.vy = -12;
			events.push({
				type: "shield",
				x: s.x,
				y: s.y
			});
			return false;
		}
	}
	events.push({
		type: "bump",
		x: s.x,
		y: s.y,
		reason
	});
	s.bumps++;
	respawn(course, s);
	return true;
}
function bossSlotsOf(course, ctx) {
	if (!course.boss || !ctx.maths) return 0;
	return Math.min(course.boss.slots, ctx.bossSlots ?? course.boss.slots);
}
/**
* One step with input `mask`. Returns what happened (often nothing). Waiting for the first key and docked steps don't
* count on the clock; a docked robot undocks on the next JUMP press (the browser lets the press through only after the
* question is done).
*/
function stepRun(course, s, mask, ctx) {
	const events = [];
	if (s.mode === "done") return events;
	if (s.step >= 21600) {
		s.mode = "done";
		s.outcome = "timeout";
		events.push({
			type: "finish",
			x: s.x,
			y: s.y
		});
		return events;
	}
	s.step++;
	const pressed = (mask & 4) !== 0 && (s.prevMask & 4) === 0;
	s.prevMask = mask;
	if (s.mode === "ready") {
		if ((mask & 7) === 0) return events;
		s.mode = "run";
	}
	if (s.mode === "docked") {
		if (!pressed) return events;
		s.mode = "run";
		const at = s.dock;
		s.dock = -1;
		if (at === -2 && s.boss) {
			const i = s.boss.asked++;
			const right = i < bossSlotsOf(course, ctx) && ctx.bossRight[i] === true;
			events.push({
				type: "undock",
				x: s.x,
				y: s.y,
				station: -2,
				right
			});
			if (right) {
				s.boss.downUntil = s.t + 360;
				events.push({
					type: "boss-down",
					x: s.x,
					y: s.y,
					until: s.boss.downUntil
				});
			} else s.boss.coolUntil = s.t + 180;
		} else events.push({
			type: "undock",
			x: s.x,
			y: s.y,
			station: at
		});
		return events;
	}
	s.t++;
	const def = course.def;
	if (def.chaseWall) s.chaseX += def.chaseWall * DT * course.worldSpeed;
	const dir = (mask & 2 ? 1 : 0) - (mask & 1 ? 1 : 0);
	if (dir !== 0) s.facing = dir > 0 ? 1 : -1;
	if (s.wallLock > 0) s.wallLock--;
	else {
		const target = dir * RUN_SPEED;
		const dv = (s.ground ? dir ? 60 : 70 : dir ? 40 : 18) * DT;
		if (s.vx < target) s.vx = Math.min(target, s.vx + dv);
		else if (s.vx > target) s.vx = Math.max(target, s.vx - dv);
	}
	if (pressed) s.buffer = 6;
	if (s.buffer > 0) {
		if (s.ground || s.coyote > 0) {
			s.vy = -23;
			s.ground = false;
			s.coyote = 0;
			s.buffer = 0;
			s.launched = false;
			events.push({
				type: "jump",
				x: s.x,
				y: s.y
			});
		} else if (def.wallJump && s.wall !== 0) {
			s.vy = -WALL_JUMP_V;
			s.vx = -s.wall * WALL_JUMP_VX;
			s.facing = s.wall > 0 ? -1 : 1;
			s.wallLock = 9;
			s.buffer = 0;
			s.doubled = false;
			s.launched = false;
			events.push({
				type: "wall-jump",
				x: s.x,
				y: s.y
			});
		} else if (pressed && def.doubleJump && !s.doubled) {
			s.vy = -DOUBLE_V;
			s.doubled = true;
			s.buffer = 0;
			s.launched = false;
			events.push({
				type: "double",
				x: s.x,
				y: s.y
			});
		} else s.buffer--;
	}
	if (!s.ground && s.coyote > 0) s.coyote--;
	let fan = false;
	{
		const c = Math.floor(s.x);
		const [r0, r1] = rowsOf(s.y);
		for (let r = r0; r <= r1 && !fan; r++) fan = tileAt(course, c, r) === C_FAN;
	}
	let g = 62;
	if (s.vy >= 0 || fan) s.launched = false;
	if (s.vy < 0 && (mask & 4) === 0 && !s.launched && !fan) g *= RELEASE_GRAVITY;
	s.vy += g * DT;
	if (fan) {
		const was = s.vy;
		s.vy -= 115 * DT;
		if (was >= -9 && s.vy < -9) s.vy = -9;
	}
	if (def.wallJump && !s.ground && s.wall !== 0 && s.wall === dir && s.vy > 4.5) s.vy = WALL_SLIDE;
	if (s.vy > 20) s.vy = 20;
	let carryX = 0;
	let carryY = 0;
	if (s.ride >= 1e3) {
		const i = s.ride - 1e3;
		carryY = fallerTop(course, s, i, s.t) - fallerTop(course, s, i, s.t - 1);
	} else if (s.ride >= 0) {
		const m = course.movers[s.ride];
		const a = moverAt(course, m, s.t - 1);
		const b = moverAt(course, m, s.t);
		carryX = b.x - a.x;
		carryY = b.y - a.y;
	}
	const wasGround = s.ground;
	const prevX = s.x;
	const prevY = s.y;
	moveX(course, s, s.vx * DT + carryX + s.belt * BELT_SPEED * DT);
	moveY(course, s, s.vy * DT + carryY, events);
	if (s.ground) {
		s.coyote = course.coyote;
		s.doubled = false;
		if (!wasGround) events.push({
			type: "land",
			x: s.x,
			y: s.y
		});
	}
	s.wall = s.ground ? 0 : touchingWall(course, s, 1) ? 1 : touchingWall(course, s, -1) ? -1 : 0;
	if (s.y - .95 > 15.5) {
		bump(course, s, "fall", events);
		return events;
	}
	if (s.x - HALF < s.chaseX) {
		bump(course, s, "wall", events);
		return events;
	}
	{
		const c0 = Math.floor(s.x - HALF + EPS);
		const c1 = Math.floor(s.x + HALF - EPS);
		const [r0, r1] = rowsOf(s.y);
		for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) {
			const code = tileAt(course, c, r);
			if (code === C_SPIKE && overlaps(c + .12, r + .45, c + .88, r + 1, s)) {
				if (bump(course, s, "spikes", events)) return events;
			} else if (code === C_LASER && laserOn(course, c, r, s.t) && overlaps(c + .3, r, c + .7, r + 1, s)) {
				if (bump(course, s, "laser", events)) return events;
			}
		}
	}
	for (const e of course.enemies) {
		if (!s.alive[e.i]) continue;
		const at = enemyAt(course, e, s.t);
		if (!overlaps(at.x - e.w / 2, at.y - e.h, at.x + e.w / 2, at.y, s)) continue;
		if (s.vy > 0 && prevY <= at.y - e.h + .3) {
			s.alive[e.i] = false;
			s.stomps++;
			s.vy = -14;
			s.launched = true;
			events.push({
				type: "stomp",
				x: at.x,
				y: at.y - e.h / 2
			});
		} else if (bump(course, s, "enemy", events)) return events;
	}
	if (course.boss && s.boss && !s.boss.beaten) {
		if (s.x >= course.boss.arena && course.pad) s.respawn = -2;
		const b = bossAt(course, s);
		if (overlaps(b.x - b.w / 2, b.bottom - b.h, b.x + b.w / 2, b.bottom, s)) {
			if (!b.shield && s.vy > 0 && prevY <= b.bottom - b.h + .35) {
				s.boss.hits++;
				s.boss.downUntil = s.t;
				s.vy = -14;
				s.launched = true;
				events.push({
					type: "boss-hit",
					x: b.x,
					y: b.bottom - b.h,
					hits: s.boss.hits
				});
				if (s.boss.hits >= course.boss.hits) {
					s.boss.beaten = true;
					events.push({
						type: "boss-beaten",
						x: b.x,
						y: b.bottom - b.h / 2
					});
				}
			} else if (b.shield) {
				if (bump(course, s, "boss", events)) return events;
			}
		}
		for (const bolt of boltsAt(course, s)) {
			const h = BOLT.size / 2;
			if (overlaps(bolt.x - h, bolt.y - BOLT.size, bolt.x + h, bolt.y, s) && bump(course, s, "bolt", events)) return events;
		}
		if (s.ground && Math.abs(s.y - course.boss.floor) < .01 && floorLit(course, s, Math.floor(s.x)) && bump(course, s, "floor", events)) return events;
	}
	{
		const c0 = Math.max(0, Math.floor(s.x - HALF - 1));
		const c1 = Math.min(course.width - 1, Math.floor(s.x + HALF));
		for (let c = c0; c <= c1; c++) for (const i of course.itemCols[c]) {
			if (s.got[i]) continue;
			const it = course.items[i];
			if (!overlaps(it.c + .15, it.r + .15, it.c + .85, it.r + .85, s)) continue;
			s.got[i] = true;
			const ev = {
				type: it.kind,
				x: it.c + .5,
				y: it.r + .5,
				item: i
			};
			if (it.kind === "bit") s.bits++;
			else if (it.kind === "chip") {
				s.chips[it.k] = true;
				ev.k = it.k;
			} else if (it.kind === "gear") s.gear = true;
			else {
				s.cores++;
				s.shieldUntil = s.t + 480;
			}
			events.push(ev);
		}
	}
	for (const d of course.doors) {
		if (s.doors[d.i] !== null) continue;
		const line = d.c + .5;
		if (prevX < line && s.x >= line) {
			const mid = s.y - BOT_H / 2;
			let lane = d.lanes.findIndex((l) => mid >= l.top && mid < l.bottom);
			if (lane < 0) {
				let best = Infinity;
				d.lanes.forEach((l, k) => {
					const dist = Math.min(Math.abs(mid - l.top), Math.abs(mid - l.bottom));
					if (dist < best) {
						best = dist;
						lane = k;
					}
				});
			}
			s.doors[d.i] = lane;
			events.push({
				type: "door",
				x: line,
				y: mid,
				slot: d.slot,
				group: d.i,
				lane
			});
		}
	}
	for (const st of course.stations) {
		if (s.docked[st.i]) continue;
		if (s.x < st.c + .5) continue;
		s.docked[st.i] = true;
		s.respawn = st.i;
		if (ctx.maths) {
			s.mode = "docked";
			s.dock = st.i;
			s.x = st.c + .5;
			s.y = st.r + 1;
			s.vx = 0;
			s.vy = 0;
			s.ground = true;
			s.ride = -1;
			events.push({
				type: "dock",
				x: s.x,
				y: s.y,
				slot: st.i,
				station: st.i
			});
			return events;
		}
		events.push({
			type: "checkpoint",
			x: s.x,
			y: s.y,
			station: st.i
		});
	}
	if (course.pad && s.boss && !s.boss.beaten) {
		const p = course.pad;
		if (s.x >= p.c && s.x <= p.c + 1 && s.ground && Math.abs(s.y - (p.r + 1)) < .01) {
			s.respawn = -2;
			if (s.t >= s.boss.downUntil && s.t >= s.boss.coolUntil) {
				if (s.boss.asked < bossSlotsOf(course, ctx)) {
					s.mode = "docked";
					s.dock = -2;
					s.x = p.c + .5;
					s.vx = 0;
					events.push({
						type: "dock",
						x: s.x,
						y: s.y,
						slot: course.bossBase + s.boss.asked,
						station: -2
					});
					return events;
				}
				s.boss.downUntil = s.t + 360;
				events.push({
					type: "boss-down",
					x: s.x,
					y: s.y,
					until: s.boss.downUntil,
					overload: true
				});
			}
		}
	}
	if (portalOpen(course, s) && overlaps(course.portal.c, course.portal.r - 1, course.portal.c + 1, course.portal.r + 1, s)) {
		s.mode = "done";
		s.outcome = "finished";
		events.push({
			type: "finish",
			x: s.x,
			y: s.y
		});
	}
	return events;
}
/**
* Inputs as text: `step:mask` pairs for every change, comma separated, ending with `length:-` (the run's length).
* e.g. "0:2,30:6,41:2,900:-".
*/
function encodeInputs(masks) {
	const out = [];
	let last = -1;
	masks.forEach((m, i) => {
		if (m !== last) out.push(`${i}:${m}`);
		last = m;
	});
	out.push(`${masks.length}:-`);
	return out.join(",");
}
//#endregion
//#region src/games/neonjump/effects.ts
/**
* The run's flash (docs/NEONJUMP-PLAN.md section 6): sparks, "+1"s, pixel break-ups, dust, light trails and neon
* fireworks, in world tiles so they scroll with the level. Looks only: nothing here touches the physics. With reduced
* motion there are far fewer particles, and the play screen turns off shake and flashes.
*/
var MAX = 700;
var Fx = class {
	reduced;
	particles = [];
	texts = [];
	rings = [];
	/** The double-jump light trail: recent robot positions with their age. */
	trail = [];
	trailFor = 0;
	constructor(reduced = false) {
		this.reduced = reduced;
	}
	n(count) {
		return this.reduced ? Math.max(1, Math.round(count / 4)) : count;
	}
	add(p) {
		if (this.particles.length >= MAX) this.particles.shift();
		this.particles.push({
			...p,
			max: p.life
		});
	}
	/** A ring of sparks bursting out. */
	burst(x, y, colour, count = 10, speed = 4, size = .22) {
		const n = this.n(count);
		for (let i = 0; i < n; i++) {
			const a = i / n * Math.PI * 2 + Math.random() * .4;
			const v = speed * (.6 + Math.random() * .6);
			this.add({
				x,
				y,
				vx: Math.cos(a) * v,
				vy: Math.sin(a) * v,
				life: .45 + Math.random() * .35,
				colour,
				size,
				kind: "glow",
				gravity: 2
			});
		}
	}
	/** Streaks flying out (chips, gears, boss hits). */
	streaks(x, y, colour, count = 14, speed = 9) {
		const n = this.n(count);
		for (let i = 0; i < n; i++) {
			const a = Math.random() * Math.PI * 2;
			const v = speed * (.5 + Math.random() * .7);
			this.add({
				x,
				y,
				vx: Math.cos(a) * v,
				vy: Math.sin(a) * v,
				life: .5 + Math.random() * .4,
				colour,
				size: .5,
				kind: "streak",
				gravity: 6
			});
		}
	}
	/** Square pixels breaking off (a bump) or cube shards (a boss hit). */
	pixels(x, y, colours, count = 28, speed = 6, size = .16) {
		const n = this.n(count);
		for (let i = 0; i < n; i++) {
			const a = Math.random() * Math.PI * 2;
			const v = speed * Math.random();
			this.add({
				x: x + (Math.random() - .5) * .6,
				y: y - Math.random() * .9,
				vx: Math.cos(a) * v,
				vy: Math.sin(a) * v - 2,
				life: .6 + Math.random() * .5,
				colour: colours[i % colours.length],
				size: size * (.6 + Math.random() * .8),
				kind: "square",
				gravity: 14
			});
		}
	}
	/** Dust puffing out sideways from the feet. */
	dust(x, y, colour = "#9fe8ff") {
		const n = this.n(8);
		for (let i = 0; i < n; i++) {
			const side = i % 2 === 0 ? 1 : -1;
			this.add({
				x: x + side * .2,
				y: y - .05,
				vx: side * (1.5 + Math.random() * 2),
				vy: -Math.random() * 1.2,
				life: .35 + Math.random() * .2,
				colour,
				size: .12,
				kind: "square",
				gravity: 0
			});
		}
	}
	/** A trail particle behind Bit Bot (the Workshop trails). */
	trailBit(kind, x, y, colour) {
		if (this.reduced && Math.random() < .6) return;
		const char = kind === "trail-code" ? Math.random() < .5 ? "0" : "1" : void 0;
		this.add({
			x: x + (Math.random() - .5) * .2,
			y: y + (Math.random() - .5) * .3,
			vx: (Math.random() - .5) * .6,
			vy: kind === "trail-flames" ? -1.5 : kind === "trail-code" ? 1.5 : (Math.random() - .5) * .6,
			life: .5,
			colour,
			size: kind === "trail-pixels" ? .16 : .14,
			kind: char ? "char" : kind === "trail-pixels" ? "square" : "glow",
			gravity: kind === "trail-sparks" ? 5 : 0,
			char
		});
	}
	/** A neon firework of light lines. */
	firework(x, y, colour) {
		this.streaks(x, y, colour, 18, 7);
		this.burst(x, y, "#ffffff", 6, 2, .3);
	}
	text(x, y, text, colour = "#ffffff", big = false) {
		if (this.texts.length > 30) this.texts.shift();
		this.texts.push({
			x,
			y,
			text,
			colour,
			life: big ? 1.4 : .8,
			max: big ? 1.4 : .8,
			big
		});
	}
	ring(x, y, colour, r = 2, life = .5) {
		this.rings.push({
			x,
			y,
			colour,
			r,
			life,
			max: life
		});
	}
	/** Starts the double-jump light trail. */
	lightTrail() {
		this.trailFor = .45;
	}
	update(dt, bot) {
		for (const p of this.particles) {
			p.life -= dt;
			p.vy += p.gravity * dt;
			p.x += p.vx * dt;
			p.y += p.vy * dt;
		}
		this.particles = this.particles.filter((p) => p.life > 0);
		for (const t of this.texts) {
			t.life -= dt;
			t.y -= dt * (t.big ? .6 : 1.4);
		}
		this.texts = this.texts.filter((t) => t.life > 0);
		for (const r of this.rings) r.life -= dt;
		this.rings = this.rings.filter((r) => r.life > 0);
		for (const t of this.trail) t.age += dt;
		this.trail = this.trail.filter((t) => t.age < .35);
		if (this.trailFor > 0) {
			this.trailFor -= dt;
			this.trail.push({
				x: bot.x,
				y: bot.y - .5,
				age: 0
			});
		}
	}
	draw(ctx, v) {
		const T = v.T;
		if (this.trail.length > 1) {
			ctx.save();
			ctx.lineCap = "round";
			ctx.globalCompositeOperation = "lighter";
			for (let i = 1; i < this.trail.length; i++) {
				const a = this.trail[i - 1];
				const b = this.trail[i];
				const k = 1 - b.age / .35;
				ctx.strokeStyle = `rgba(62, 240, 255, ${.55 * k})`;
				ctx.lineWidth = T * .55 * k;
				ctx.beginPath();
				ctx.moveTo(v.x(a.x), v.y(a.y));
				ctx.lineTo(v.x(b.x), v.y(b.y));
				ctx.stroke();
				ctx.strokeStyle = `rgba(255, 255, 255, ${.7 * k})`;
				ctx.lineWidth = T * .12 * k;
				ctx.stroke();
			}
			ctx.restore();
		}
		for (const r of this.rings) {
			const k = 1 - r.life / r.max;
			ctx.strokeStyle = r.colour;
			ctx.globalAlpha = 1 - k;
			ctx.lineWidth = Math.max(1, T * .12 * (1 - k));
			ctx.beginPath();
			ctx.arc(v.x(r.x), v.y(r.y), r.r * T * (.2 + .8 * k), 0, Math.PI * 2);
			ctx.stroke();
			ctx.globalAlpha = 1;
		}
		for (const p of this.particles) {
			const k = p.life / p.max;
			const x = v.x(p.x);
			const y = v.y(p.y);
			if (p.kind === "glow") glow(ctx, p.colour, x, y, p.size * T * (.6 + k), k);
			else if (p.kind === "square") {
				ctx.globalAlpha = Math.min(1, k * 1.5);
				ctx.fillStyle = p.colour;
				const s = p.size * T;
				ctx.fillRect(x - s / 2, y - s / 2, s, s);
				ctx.globalAlpha = 1;
			} else if (p.kind === "char") {
				ctx.globalAlpha = k;
				ctx.fillStyle = p.colour;
				ctx.font = `700 ${Math.round(T * .35)}px ui-monospace, monospace`;
				ctx.fillText(p.char ?? "0", x, y);
				ctx.globalAlpha = 1;
			} else {
				ctx.save();
				ctx.globalCompositeOperation = "lighter";
				ctx.strokeStyle = p.colour;
				ctx.globalAlpha = k;
				ctx.lineWidth = Math.max(1.5, T * .07);
				ctx.beginPath();
				ctx.moveTo(x, y);
				ctx.lineTo(x - p.vx * T * .05, y - p.vy * T * .05);
				ctx.stroke();
				ctx.restore();
			}
		}
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		for (const t of this.texts) {
			const k = t.life / t.max;
			const pop = t.big ? 1 + Math.max(0, (k - .85) * 3) : 1;
			ctx.globalAlpha = Math.min(1, k * 2);
			ctx.font = `900 ${Math.round(T * (t.big ? .75 : .5) * pop)}px system-ui, sans-serif`;
			ctx.lineWidth = Math.max(2, T * .1);
			ctx.strokeStyle = "rgba(8, 4, 24, 0.85)";
			ctx.strokeText(t.text, v.x(t.x), v.y(t.y));
			ctx.fillStyle = t.colour;
			ctx.fillText(t.text, v.x(t.x), v.y(t.y));
			ctx.globalAlpha = 1;
		}
	}
};
//#endregion
//#region src/games/neonjump/renderer.ts
/**
* Draws a Neon Jump run on a Canvas 2D (docs/NEONJUMP-PLAN.md section 6). Drawing never changes the physics: it reads the
* engine's state and the drawing helpers in shared/neonjump/engine.ts.
*
* Layers, back to front: the level's painting (cover, drifting slowly), a drawn mid layer of neon circuit towers, the
* level's tiles as glowing neon outlines, moving things, doors and signs, stations, the portal, items, enemies and the
* boss, Bit Bot, the effects, and a near layer of glowing cables. Level 9 is dark apart from a circle round the visor.
*
* Kept quick on Chromebooks: the tiles are drawn once into cached chunks (that is where shadowBlur is used), the mid and
* near layers are cached strips, and every glow is a pre-made sprite drawn with 'lighter'.
*/
var CH = (s) => s.charCodeAt(0);
var SOLID = /* @__PURE__ */ new Set([
	CH("#"),
	CH("<"),
	CH(">"),
	CH("T")
]);
var C = {
	oneway: CH("="),
	spike: CH("^"),
	laser: CH("L"),
	lbelt: CH("<"),
	rbelt: CH(">"),
	spring: CH("T"),
	fan: CH("F"),
	crumble: CH("%")
};
/** Columns in one cached chunk of tiles. */
var CW = 12;
/** A small stable hash of a cell (for the circuit traces inside blocks). */
var hash = (c, r) => {
	let h = c * 374761393 + r * 668265263 | 0;
	h = (h ^ h >>> 13) * 1274126177;
	return (h ^ h >>> 16) >>> 0;
};
var Scene = class {
	course;
	w = 1;
	h = 1;
	dpr = 1;
	/** One tile in CSS pixels, and the screen y of row 0. */
	T = 32;
	oy = 0;
	tint;
	chunks = /* @__PURE__ */ new Map();
	mid = null;
	near = null;
	dark = null;
	broken = /* @__PURE__ */ new Set();
	small = false;
	constructor(course) {
		this.course = course;
		this.tint = tintOf(course.def.id);
	}
	resize(w, h, dpr) {
		this.w = Math.max(1, w);
		this.h = Math.max(1, h);
		this.dpr = dpr;
		this.T = Math.max(12, Math.min(this.h / 15.2, this.w / 16));
		this.oy = this.h - 14 * this.T;
		this.small = this.w * dpr < 1100;
		this.chunks.clear();
		this.mid = this.near = this.dark = null;
	}
	/** How many columns fit across. */
	get cols() {
		return this.w / this.T;
	}
	make(w, h) {
		if (typeof document === "undefined") return null;
		const c = document.createElement("canvas");
		c.width = Math.max(1, Math.round(w));
		c.height = Math.max(1, Math.round(h));
		const ctx = c.getContext("2d");
		return ctx ? [c, ctx] : null;
	}
	/** The level's tiles for columns k·CW … as glowing neon outlines, drawn once. */
	chunk(k) {
		const hit = this.chunks.get(k);
		if (hit) return hit;
		const q = Math.min(this.dpr, 1.5);
		const T = this.T;
		const made = this.make(CW * T * q + 2 * T * q, 14 * T * q);
		if (!made) return null;
		const [cv, ctx] = made;
		ctx.scale(q, q);
		ctx.translate(T, 0);
		const course = this.course;
		const { a, b, fill } = this.tint;
		const c0 = k * CW;
		const solid = (c, r) => SOLID.has(tileAt(course, c, r));
		for (let c = c0 - 1; c <= c0 + CW; c++) for (let r = 0; r < 14; r++) {
			if (!solid(c, r)) continue;
			const x = (c - c0) * T;
			const y = r * T;
			ctx.fillStyle = "rgba(6, 4, 22, 0.9)";
			ctx.fillRect(x, y, T + .5, T + .5);
			ctx.fillStyle = fill;
			ctx.fillRect(x, y, T + .5, T + .5);
			const h = hash(c, r);
			if (solid(c, r - 1) && h % 3 === 0) {
				ctx.strokeStyle = b;
				ctx.globalAlpha = .35;
				ctx.lineWidth = 1;
				ctx.beginPath();
				const px = x + T * (.2 + h % 5 * .12);
				ctx.moveTo(px, y);
				ctx.lineTo(px, y + T * .5);
				ctx.lineTo(px + T * .3 * (h % 2 ? 1 : -1), y + T * .75);
				ctx.stroke();
				ctx.fillStyle = b;
				ctx.fillRect(px + T * .3 * (h % 2 ? 1 : -1) - 2, y + T * .75 - 2, 4, 4);
				ctx.globalAlpha = 1;
			}
		}
		const edges = new Path2D();
		const tops = new Path2D();
		for (let c = c0 - 1; c <= c0 + CW; c++) for (let r = 0; r < 14; r++) {
			if (!solid(c, r)) continue;
			const x = (c - c0) * T;
			const y = r * T;
			if (!solid(c, r - 1)) {
				tops.moveTo(x, y + 1);
				tops.lineTo(x + T, y + 1);
			}
			if (!solid(c, r + 1) && r < 13) {
				edges.moveTo(x, y + T - 1);
				edges.lineTo(x + T, y + T - 1);
			}
			if (!solid(c - 1, r)) {
				edges.moveTo(x + 1, y);
				edges.lineTo(x + 1, y + T);
			}
			if (!solid(c + 1, r)) {
				edges.moveTo(x + T - 1, y);
				edges.lineTo(x + T - 1, y + T);
			}
		}
		ctx.lineCap = "round";
		ctx.shadowColor = a;
		ctx.shadowBlur = T * .35;
		ctx.strokeStyle = a;
		ctx.lineWidth = Math.max(1.5, T * .07);
		ctx.globalAlpha = .8;
		ctx.stroke(edges);
		ctx.globalAlpha = 1;
		ctx.lineWidth = Math.max(2, T * .1);
		ctx.stroke(tops);
		ctx.shadowBlur = 0;
		ctx.strokeStyle = "rgba(255,255,255,0.75)";
		ctx.lineWidth = Math.max(1, T * .03);
		ctx.stroke(tops);
		for (let c = c0 - 1; c <= c0 + CW; c++) for (let r = 0; r < 14; r++) {
			const t = tileAt(course, c, r);
			const x = (c - c0) * T;
			const y = r * T;
			if (t === C.oneway) {
				ctx.fillStyle = "rgba(10, 6, 30, 0.85)";
				ctx.fillRect(x, y, T, T * .22);
				ctx.shadowColor = b;
				ctx.shadowBlur = T * .3;
				ctx.strokeStyle = b;
				ctx.lineWidth = Math.max(1.5, T * .08);
				ctx.beginPath();
				ctx.moveTo(x, y + 1);
				ctx.lineTo(x + T, y + 1);
				ctx.stroke();
				ctx.shadowBlur = 0;
				ctx.globalAlpha = .5;
				ctx.lineWidth = 1;
				ctx.beginPath();
				for (let i = 0; i < 3; i++) {
					ctx.moveTo(x + T * (.15 + i * .3), y + T * .22);
					ctx.lineTo(x + T * (.25 + i * .3), y + T * .38);
				}
				ctx.stroke();
				ctx.globalAlpha = 1;
			} else if (t === C.spike) {
				ctx.shadowColor = "#ff3e6c";
				ctx.shadowBlur = T * .3;
				ctx.fillStyle = "rgba(80, 6, 30, 0.9)";
				ctx.strokeStyle = "#ff4d7a";
				ctx.lineWidth = Math.max(1.5, T * .06);
				ctx.beginPath();
				for (let i = 0; i < 3; i++) {
					const sx = x + T * (.05 + i * .3);
					ctx.moveTo(sx, y + T);
					ctx.lineTo(sx + T * .15, y + T * .42);
					ctx.lineTo(sx + T * .3, y + T);
				}
				ctx.fill();
				ctx.stroke();
				ctx.shadowBlur = 0;
			} else if (t === C.laser) {
				const up = tileAt(course, c, r - 1) !== C.laser;
				const down = tileAt(course, c, r + 1) !== C.laser;
				ctx.fillStyle = "#2a0a18";
				ctx.strokeStyle = "#ff4d6d";
				ctx.lineWidth = 1.5;
				if (up) {
					ctx.fillRect(x + T * .25, y, T * .5, T * .18);
					ctx.strokeRect(x + T * .25, y, T * .5, T * .18);
				}
				if (down) {
					ctx.fillRect(x + T * .25, y + T * .82, T * .5, T * .18);
					ctx.strokeRect(x + T * .25, y + T * .82, T * .5, T * .18);
				}
			}
		}
		if (this.chunks.size > 8) this.chunks.delete(this.chunks.keys().next().value);
		this.chunks.set(k, cv);
		return cv;
	}
	/** The mid layer: neon circuit towers, a strip that repeats. */
	midLayer() {
		if (this.mid) return this.mid;
		const q = Math.min(this.dpr, 1.25);
		const W = Math.round(this.w * 1.4);
		const made = this.make(W * q, this.h * q);
		if (!made) return null;
		const [cv, ctx] = made;
		ctx.scale(q, q);
		const { a, b } = this.tint;
		const base = this.oy + 12 * this.T;
		let seed = hash(this.course.def.n, 7);
		const rnd = () => {
			seed = hash(seed, 13);
			return seed % 1e3 / 1e3;
		};
		ctx.lineWidth = 1.5;
		for (let x = 0; x < W; x += this.T * (2.2 + rnd() * 2)) {
			const tw = this.T * (1.4 + rnd() * 1.6);
			const th = this.h * (.25 + rnd() * .45);
			const colour = rnd() < .5 ? a : b;
			ctx.fillStyle = "rgba(8, 4, 26, 0.55)";
			ctx.fillRect(x, base - th, tw, th);
			ctx.shadowColor = colour;
			ctx.shadowBlur = 8;
			ctx.strokeStyle = colour;
			ctx.globalAlpha = .35;
			ctx.strokeRect(x, base - th, tw, th);
			ctx.shadowBlur = 0;
			for (let wy = base - th + 8; wy < base - 6; wy += 14) for (let wx = x + 6; wx < x + tw - 6; wx += 12) if (rnd() < .3) ctx.fillStyle = colour, ctx.fillRect(wx, wy, 4, 3);
			ctx.beginPath();
			ctx.moveTo(x + tw / 2, base - th);
			ctx.lineTo(x + tw / 2, base - th - 14);
			ctx.lineTo(x + tw / 2 + 12, base - th - 22);
			ctx.stroke();
			ctx.globalAlpha = 1;
		}
		this.mid = cv;
		return cv;
	}
	/** The near layer: glowing cables hanging from the top, a strip that repeats. */
	nearLayer() {
		if (this.near) return this.near;
		const q = Math.min(this.dpr, 1.25);
		const W = Math.round(this.w * 1.3);
		const H = Math.round(this.h * .3);
		const made = this.make(W * q, H * q);
		if (!made) return null;
		const [cv, ctx] = made;
		ctx.scale(q, q);
		const { a, b } = this.tint;
		let seed = hash(this.course.def.n, 99);
		const rnd = () => {
			seed = hash(seed, 31);
			return seed % 1e3 / 1e3;
		};
		ctx.lineCap = "round";
		for (let i = 0; i < 5; i++) {
			const x0 = rnd() * W;
			const span = W * (.2 + rnd() * .3);
			const sag = H * (.3 + rnd() * .5);
			const colour = i % 2 ? a : b;
			ctx.shadowColor = colour;
			ctx.shadowBlur = 10;
			ctx.strokeStyle = colour;
			ctx.lineWidth = 2 + rnd() * 2;
			for (const shift of [
				0,
				-W,
				W
			]) {
				ctx.beginPath();
				ctx.moveTo(x0 + shift, -4);
				ctx.quadraticCurveTo(x0 + shift + span / 2, sag * 2, x0 + shift + span, -4);
				ctx.stroke();
			}
		}
		ctx.shadowBlur = 0;
		this.near = cv;
		return cv;
	}
	/** Level 9's darkness: black with a soft see-through circle in the middle, twice the screen so it can move. */
	darkLayer() {
		if (this.dark) return this.dark;
		const made = this.make(this.w * 2, this.h * 2);
		if (!made) return null;
		const [cv, ctx] = made;
		ctx.fillStyle = "rgba(2, 1, 8, 0.94)";
		ctx.fillRect(0, 0, cv.width, cv.height);
		const r = this.T * 4.2;
		const g = ctx.createRadialGradient(this.w, this.h, r * .35, this.w, this.h, r);
		g.addColorStop(0, "rgba(0,0,0,1)");
		g.addColorStop(1, "rgba(0,0,0,0)");
		ctx.globalCompositeOperation = "destination-out";
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, cv.width, cv.height);
		this.dark = cv;
		return cv;
	}
	draw(ctx, inp) {
		const { course } = this;
		const s = inp.state;
		const T = this.T;
		const w = this.w;
		const h = this.h;
		const { a, b } = this.tint;
		const camX = inp.camX;
		const v = {
			x: (wx) => (wx - camX) * T,
			y: (wy) => this.oy + wy * T,
			T
		};
		const t = s.t;
		const time = inp.time;
		ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
		ctx.fillStyle = "#05030f";
		ctx.fillRect(0, 0, w, h);
		const back = picture(backdropUrlPath(course.def.id, this.small));
		if (back) {
			const k = Math.max(w / back.naturalWidth, h / back.naturalHeight) * 1.12;
			const dw = back.naturalWidth * k;
			const dh = back.naturalHeight * k;
			const pan = dw - w;
			const u = inp.reduced ? .5 : .5 + .5 * Math.sin(time * .04 + camX * .012);
			ctx.drawImage(back, -pan * u, (h - dh) / 2, dw, dh);
		} else {
			const g = ctx.createLinearGradient(0, 0, 0, h);
			g.addColorStop(0, "#0a0624");
			g.addColorStop(1, "#1a0838");
			ctx.fillStyle = g;
			ctx.fillRect(0, 0, w, h);
		}
		const shade = ctx.createLinearGradient(0, 0, 0, h);
		shade.addColorStop(0, "rgba(4, 2, 16, 0.2)");
		shade.addColorStop(1, "rgba(4, 2, 16, 0.55)");
		ctx.fillStyle = shade;
		ctx.fillRect(0, 0, w, h);
		const mid = this.midLayer();
		if (mid) {
			const mw = mid.width / Math.min(this.dpr, 1.25);
			const off = (camX * T * .3 % mw + mw) % mw;
			ctx.drawImage(mid, -off, 0, mw, h);
			ctx.drawImage(mid, mw - off, 0, mw, h);
		}
		ctx.save();
		ctx.translate(inp.shakeX, inp.shakeY);
		if (inp.zoom !== 1) {
			const fx = v.x(s.x);
			const fy = v.y(s.y - 1);
			ctx.translate(fx, fy);
			ctx.scale(inp.zoom, inp.zoom);
			ctx.translate(-fx, -fy);
		}
		const c0 = Math.max(0, Math.floor(camX) - 2);
		const c1 = Math.min(course.width - 1, Math.ceil(camX + this.cols) + 2);
		const q = Math.min(this.dpr, 1.5);
		for (let k = Math.floor(c0 / CW); k <= Math.floor(c1 / CW); k++) {
			const cv = this.chunk(k);
			if (cv) ctx.drawImage(cv, v.x(k * CW) - T, this.oy, cv.width / q, cv.height / q);
		}
		for (let c = c0; c <= c1; c++) for (let r = 0; r < 14; r++) {
			const code = tileAt(course, c, r);
			const x = v.x(c);
			const y = v.y(r);
			if (code === C.lbelt || code === C.rbelt) {
				if (SOLID.has(tileAt(course, c, r - 1))) continue;
				const dir = code === C.rbelt ? 1 : -1;
				const shift = (time * 3.5 * dir % 1 + 1) % 1;
				ctx.strokeStyle = b;
				ctx.lineWidth = Math.max(1.5, T * .07);
				ctx.beginPath();
				for (let i = -1; i < 3; i++) {
					const cx = x + T * ((i + shift) / 2.5 + .2);
					if (cx < x || cx > x + T) continue;
					ctx.moveTo(cx - dir * T * .1, y + T * .15);
					ctx.lineTo(cx + dir * T * .05, y + T * .3);
					ctx.lineTo(cx - dir * T * .1, y + T * .45);
				}
				ctx.stroke();
			} else if (code === C.spring) {
				const squash = .5 + .5 * Math.abs(Math.sin(time * 4 + c));
				glow(ctx, "#ffe14d", x + T / 2, y, T * .8, .45);
				ctx.fillStyle = "#ffe14d";
				ctx.fillRect(x + T * .1, y - T * .12 * squash, T * .8, T * .14);
				ctx.strokeStyle = "#ffe14d";
				ctx.lineWidth = 2;
				ctx.beginPath();
				for (let i = 0; i <= 4; i++) ctx.lineTo(x + T * (i % 2 ? .3 : .7), y + T * .05 + i * T * .14);
				ctx.stroke();
			} else if (code === C.fan) {
				if (tileAt(course, c, r + 1) !== C.fan) {
					ctx.save();
					ctx.translate(x + T / 2, y + T * .85);
					ctx.strokeStyle = "#bff6ff";
					ctx.lineWidth = 2;
					ctx.beginPath();
					ctx.ellipse(0, 0, T * .48, T * .12, 0, 0, Math.PI * 2);
					ctx.stroke();
					const spin = inp.reduced ? 0 : time * 14;
					for (let i = 0; i < 3; i++) {
						const ang = spin + i * Math.PI * 2 / 3;
						ctx.beginPath();
						ctx.moveTo(0, 0);
						ctx.lineTo(Math.cos(ang) * T * .42, Math.sin(ang) * T * .1);
						ctx.stroke();
					}
					ctx.restore();
				}
				const n = inp.reduced ? 1 : 2;
				for (let i = 0; i < n; i++) {
					const k = ((time * 1.6 + i * .5 + c % 3 * .33) % 1 + 1) % 1;
					glow(ctx, "#9fe8ff", x + T * (.3 + .4 * ((i + c) % 2)), y + T * (1 - k), T * .14, .7 * (1 - k));
				}
			} else if (code === C.laser) {
				const on = laserOn(course, c, r, t);
				const soon = !on && laserOn(course, c, r, t + 20);
				const lx = x + T / 2;
				if (on) {
					glow(ctx, "#ff2d55", lx, y + T / 2, T * .75, .55);
					ctx.strokeStyle = "#ff6b85";
					ctx.lineWidth = Math.max(2, T * .12);
					ctx.beginPath();
					ctx.moveTo(lx, y);
					ctx.lineTo(lx, y + T);
					ctx.stroke();
					ctx.strokeStyle = "#fff";
					ctx.lineWidth = Math.max(1, T * .04);
					ctx.stroke();
				} else {
					ctx.strokeStyle = soon ? "rgba(255, 120, 140, 0.55)" : "rgba(255, 80, 110, 0.18)";
					ctx.lineWidth = 1;
					ctx.setLineDash([3, 5]);
					ctx.beginPath();
					ctx.moveTo(lx, y);
					ctx.lineTo(lx, y + T);
					ctx.stroke();
					ctx.setLineDash([]);
				}
			} else if (code === C.crumble) {
				const kk = course.crumbleAt[r * course.width + c];
				if (crumbleBroken(course, s, kk)) {
					if (!this.broken.has(kk)) {
						this.broken.add(kk);
						inp.fx.pixels(c + .5, r + .9, [
							a,
							"#ffffff",
							b
						], 12, 3, .18);
					}
					continue;
				}
				this.broken.delete(kk);
				const at = s.crumble[kk];
				const going = at >= 0 && (t - at) * course.worldSpeed < 30;
				const jig = going && !inp.reduced ? Math.sin(time * 60) * T * .04 : 0;
				ctx.fillStyle = "rgba(30, 10, 40, 0.9)";
				ctx.fillRect(x + jig, y, T, T * .9);
				ctx.strokeStyle = going ? "#ffb84d" : b;
				ctx.lineWidth = 1.5;
				ctx.strokeRect(x + jig + 1, y + 1, T - 2, T * .9 - 2);
				ctx.beginPath();
				ctx.moveTo(x + jig + T * .3, y + 1);
				ctx.lineTo(x + jig + T * .45, y + T * .45);
				ctx.lineTo(x + jig + T * .35, y + T * .88);
				ctx.moveTo(x + jig + T * .45, y + T * .45);
				ctx.lineTo(x + jig + T * .75, y + T * .55);
				ctx.stroke();
			}
		}
		for (const f of course.fallers) {
			if (f.c < c0 - 1 || f.c > c1) continue;
			const top = fallerTop(course, s, f.i);
			if (top > 15) continue;
			const jig = s.fall[f.i] >= 0 && (t - s.fall[f.i]) * course.worldSpeed < 24 && !inp.reduced ? Math.sin(time * 70) * T * .05 : 0;
			const x = v.x(f.c) + jig;
			const y = v.y(top);
			ctx.fillStyle = "rgba(20, 10, 46, 0.95)";
			ctx.fillRect(x, y, T, T);
			ctx.strokeStyle = "#a66bff";
			ctx.lineWidth = 2;
			ctx.strokeRect(x + 1, y + 1, T - 2, T - 2);
			ctx.fillStyle = "#d4b8ff";
			ctx.beginPath();
			ctx.moveTo(x + T * .3, y + T * .35);
			ctx.lineTo(x + T * .7, y + T * .35);
			ctx.lineTo(x + T * .5, y + T * .7);
			ctx.fill();
		}
		for (const m of course.movers) {
			const at = moverAt(course, m, t);
			if (at.x + m.w < c0 - 1 || at.x > c1 + 1) continue;
			const x = v.x(at.x);
			const y = v.y(at.y);
			glow(ctx, b, x + m.w * T / 2, y + T * .2, m.w * T * .55, .3);
			ctx.fillStyle = "rgba(12, 6, 34, 0.95)";
			ctx.fillRect(x, y, m.w * T, T * .42);
			ctx.strokeStyle = b;
			ctx.lineWidth = Math.max(1.5, T * .08);
			ctx.strokeRect(x + 1, y + 1, m.w * T - 2, T * .42 - 2);
			ctx.fillStyle = "#ffffff";
			for (let i = 0; i < m.w; i++) ctx.fillRect(x + i * T + T * .42, y + T * .16, T * .16, T * .1);
		}
		if (course.boss?.kind === "mega-core") for (let c = Math.max(c0, course.boss.arena); c <= c1; c++) {
			const lit = floorLit(course, s, c);
			const soon = !lit && floorLit(course, s, c, t + 30);
			if (!lit && !soon) continue;
			const x = v.x(c);
			const y = v.y(course.boss.floor);
			if (lit) glow(ctx, "#ff2d55", x + T / 2, y, T * .9, .6);
			ctx.fillStyle = lit ? "rgba(255, 45, 85, 0.65)" : "rgba(255, 190, 60, 0.3)";
			ctx.fillRect(x + 1, y, T - 2, T * .3);
		}
		course.doors.forEach((d) => {
			const picked = s.doors[d.i];
			const sign = inp.signs[d.i];
			if (sign && d.signX > c0 - 8 && d.signX < c1 + 4) this.drawSign(ctx, v, d.signX, sign, time, picked !== null);
			if (d.c < c0 - 1 || d.c > c1 + 1) return;
			d.lanes.forEach((lane, k) => {
				const x = v.x(d.c);
				const y = v.y(lane.top);
				const hh = (lane.bottom - lane.top) * T;
				const open = picked === k;
				const right = open ? inp.doorRight[d.i] : null;
				const colour = open ? right === true ? "#ffe14d" : "#3ef0ff" : picked !== null ? "rgba(160, 140, 200, 0.5)" : k % 2 ? a : b;
				const pulse = picked === null && !inp.reduced ? .5 + .5 * Math.sin(time * 5 + k) : .6;
				glow(ctx, colour, x + T / 2, y + hh / 2, hh * .6, picked === null ? .25 + .25 * pulse : open ? .6 : .1);
				ctx.fillStyle = open ? "rgba(255, 255, 255, 0.12)" : "rgba(8, 4, 26, 0.75)";
				ctx.fillRect(x + T * .1, y, T * .8, hh);
				ctx.strokeStyle = colour;
				ctx.lineWidth = Math.max(2, T * .09);
				ctx.strokeRect(x + T * .1, y + 1, T * .8, hh - 2);
				const label = inp.labels?.[d.i]?.[k];
				const cy = y + hh / 2;
				ctx.textAlign = "center";
				ctx.textBaseline = "middle";
				if (label !== void 0) {
					const txt = String(label);
					const r = Math.max(T * .48, T * .2 * txt.length);
					ctx.fillStyle = "rgba(8, 4, 26, 0.92)";
					ctx.beginPath();
					ctx.roundRect(x + T / 2 - r, cy - T * .42, r * 2, T * .84, T * .3);
					ctx.fill();
					ctx.strokeStyle = colour;
					ctx.lineWidth = 2;
					ctx.stroke();
					ctx.fillStyle = "#ffffff";
					ctx.font = `900 ${Math.round(T * (txt.length > 3 ? .42 : .55))}px system-ui, sans-serif`;
					ctx.fillText(txt, x + T / 2, cy + 1);
				} else {
					ctx.fillStyle = colour;
					ctx.font = `900 ${Math.round(T * .6)}px system-ui, sans-serif`;
					ctx.fillText("→", x + T / 2, cy);
				}
			});
		});
		const stationArt = picture("things/station");
		const drawStation = (c, r, state) => {
			const x = v.x(c + .5);
			const feet = v.y(r + 1);
			const colour = state === "done" ? "#62ff9a" : state === "pad" ? "#ff3fd8" : state === "cool" ? "#ff4d6d" : "#3ef0ff";
			const beat = inp.reduced ? .6 : .5 + .5 * Math.sin(time * 4);
			const sh = T * 1.7;
			if (state === "new" || state === "pad") {
				const top = v.y(0);
				const base = feet - sh;
				const len = Math.max(0, base - top);
				const rgb = state === "pad" ? "255, 63, 216" : "62, 240, 255";
				const g = ctx.createLinearGradient(0, top, 0, base);
				g.addColorStop(0, `rgba(${rgb}, 0.06)`);
				g.addColorStop(1, `rgba(${rgb}, 0.32)`);
				ctx.fillStyle = g;
				ctx.fillRect(x - T * .3, top, T * .6, len);
				ctx.fillStyle = `rgba(${rgb}, ${.5 + .3 * beat})`;
				ctx.fillRect(x - T * .05, top, T * .1, len);
				if (len > 0) {
					const count = Math.max(6, Math.round(len / (T * (inp.reduced ? 1.6 : .55))));
					const speed = inp.reduced ? 0 : T * 4.5;
					ctx.save();
					ctx.globalCompositeOperation = "lighter";
					for (let k = 0; k < count; k++) {
						const seed = Math.sin(k * 12.9898 + c * 78.233) * 43758.5453;
						const f = seed - Math.floor(seed);
						const y = base - (f * len + time * speed * (.7 + .6 * f)) % len;
						const sway = inp.reduced ? 0 : Math.sin(time * 3 + k * 1.7) * T * .16 * f;
						const size = T * (.05 + .07 * f);
						ctx.fillStyle = k % 3 === 0 ? "rgba(255, 255, 255, 0.9)" : `rgba(${rgb}, 0.85)`;
						ctx.beginPath();
						ctx.arc(x + sway + (f - .5) * T * .3, y, size, 0, Math.PI * 2);
						ctx.fill();
					}
					ctx.restore();
				}
			}
			glow(ctx, colour, x, feet - T * .8, T * 1.1, .35 + .3 * beat);
			if (stationArt) ctx.drawImage(stationArt, x - sh * 209 / 320 / 2, feet - sh, sh * 209 / 320, sh);
			else {
				ctx.fillStyle = "rgba(30, 8, 50, 0.95)";
				ctx.fillRect(x - T * .4, feet - sh, T * .8, sh);
				ctx.strokeStyle = "#ff3fd8";
				ctx.lineWidth = 2;
				ctx.strokeRect(x - T * .4, feet - sh, T * .8, sh);
				ctx.fillStyle = colour;
				ctx.font = `900 ${Math.round(T * .7)}px system-ui`;
				ctx.textAlign = "center";
				ctx.fillText("⚡", x, feet - sh / 2);
			}
			ctx.fillStyle = colour;
			ctx.fillRect(x - T * .32, feet - sh - T * .08, T * .64, T * .08);
		};
		for (const st of course.stations) {
			if (st.c < c0 - 1 || st.c > c1 + 1) continue;
			drawStation(st.c, st.r, s.dock === st.i ? "here" : s.docked[st.i] ? "done" : "new");
		}
		if (course.pad && course.pad.c >= c0 - 1 && course.pad.c <= c1 + 1) drawStation(course.pad.c, course.pad.r, s.boss && t < s.boss.coolUntil ? "cool" : "pad");
		{
			const p = course.portal;
			if (p.c >= c0 - 3 && p.c <= c1 + 3) {
				const x = v.x(p.c + .5);
				const feet = v.y(p.r + 1);
				const open = portalOpen(course, s);
				const ph = T * 2.5;
				glow(ctx, open ? "#3ef0ff" : "#5a4a7a", x, feet - ph / 2, ph * .75, open ? .6 : .2);
				if (open && !inp.reduced) {
					ctx.save();
					ctx.translate(x, feet - ph / 2);
					ctx.rotate(time * 2);
					ctx.strokeStyle = "rgba(62, 240, 255, 0.6)";
					ctx.lineWidth = 2;
					for (let i = 0; i < 3; i++) {
						ctx.beginPath();
						ctx.arc(0, 0, ph * (.22 + i * .07), i, i + 2.2);
						ctx.stroke();
					}
					ctx.restore();
				}
				const art = picture("things/portal");
				ctx.globalAlpha = open ? 1 : .45;
				if (art) ctx.drawImage(art, x - ph * 337 / 384 / 2, feet - ph, ph * 337 / 384, ph);
				else {
					ctx.strokeStyle = "#ff3fd8";
					ctx.lineWidth = 4;
					ctx.beginPath();
					ctx.ellipse(x, feet - ph / 2, ph * .35, ph * .48, 0, 0, Math.PI * 2);
					ctx.stroke();
				}
				ctx.globalAlpha = 1;
			}
		}
		const ITEM = {
			bit: {
				art: "items/bit",
				size: .62,
				colour: "#3ef0ff"
			},
			chip: {
				art: "items/chip",
				size: .85,
				colour: "#ff3fd8"
			},
			gear: {
				art: "items/gear",
				size: .95,
				colour: "#ffd23e"
			},
			core: {
				art: "items/core",
				size: .95,
				colour: "#9fe8ff"
			}
		};
		for (let c = c0; c <= c1; c++) for (const i of course.itemCols[c]) {
			if (s.got[i]) continue;
			const it = course.items[i];
			const look = ITEM[it.kind];
			const bob = inp.reduced ? 0 : Math.sin(time * 3 + it.c * .7) * T * .08;
			const x = v.x(it.c + .5);
			const y = v.y(it.r + .5) + bob;
			const size = look.size * T;
			glow(ctx, look.colour, x, y, size * (it.kind === "bit" ? .8 : 1.1), it.kind === "bit" ? .45 : .7);
			const art = picture(look.art);
			if (art) {
				const ratio = art.naturalWidth / art.naturalHeight;
				const dw = ratio >= 1 ? size : size * ratio;
				const dh = ratio >= 1 ? size / ratio : size;
				if (it.kind === "gear" && !inp.reduced) {
					ctx.save();
					ctx.translate(x, y);
					ctx.rotate(Math.sin(time * 1.5) * .4);
					ctx.drawImage(art, -dw / 2, -dh / 2, dw, dh);
					ctx.restore();
				} else ctx.drawImage(art, x - dw / 2, y - dh / 2, dw, dh);
			} else {
				ctx.fillStyle = look.colour;
				ctx.beginPath();
				if (it.kind === "bit") ctx.roundRect(x - size * .22, y - size * .4, size * .44, size * .8, 3);
				else ctx.arc(x, y, size * .4, 0, Math.PI * 2);
				ctx.fill();
			}
		}
		for (const e of course.enemies) {
			if (!s.alive[e.i]) continue;
			const at = enemyAt(course, e, t);
			if (at.x < c0 - 2 || at.x > c1 + 2) continue;
			const before = enemyAt(course, e, t - 1);
			const dir = at.x >= before.x ? 1 : -1;
			const x = v.x(at.x);
			const feet = v.y(at.y);
			const art = picture(e.kind === "drone" ? "enemies/drone" : "enemies/crawler");
			const bob = e.kind === "drone" && !inp.reduced ? Math.sin(time * 6 + e.i) * T * .06 : 0;
			glow(ctx, "#ff2d6b", x, feet - e.h * T / 2 + bob, T * .9, .3);
			ctx.save();
			ctx.translate(x, feet + bob);
			ctx.scale(dir, 1);
			if (art) {
				const dw = e.kind === "drone" ? T * 1.45 : T * 1.05;
				const dh = dw * art.naturalHeight / art.naturalWidth;
				ctx.drawImage(art, -dw / 2, -dh + (e.kind === "drone" ? dh * .15 : 0), dw, dh);
			} else {
				ctx.fillStyle = "#2a0820";
				ctx.strokeStyle = "#ff4d8d";
				ctx.lineWidth = 2;
				ctx.beginPath();
				ctx.ellipse(0, -e.h * T * .5, e.w * T * .5, e.h * T * .5, 0, 0, Math.PI * 2);
				ctx.fill();
				ctx.stroke();
				ctx.fillStyle = "#ff2d55";
				ctx.beginPath();
				ctx.arc(e.w * T * .2, -e.h * T * .5, T * .1, 0, Math.PI * 2);
				ctx.fill();
			}
			ctx.restore();
		}
		const boss = bossAt(course, s);
		if (boss && course.boss && s.boss && !s.boss.beaten) {
			const kind = course.boss.kind;
			const x = v.x(boss.x);
			const top = v.y(boss.bottom - boss.h);
			const phase = kind === "mega-core" ? s.boss.hits < 2 ? 0 : s.boss.hits < 4 ? 1 : 2 : 0;
			const colour = phase === 2 ? "#ff2d55" : phase === 1 ? "#ffa23e" : "#ff3fd8";
			const art = picture(kind === "glitch-king" ? "enemies/glitch-king" : "enemies/mega-core");
			const dh = kind === "glitch-king" ? T * 2.6 : T * 3.6;
			const coreAt = kind === "glitch-king" ? .33 : .27;
			const hover = inp.reduced ? 0 : Math.sin(time * 2.2) * T * .06;
			glow(ctx, colour, x, top + T * .3, T * 2.4, .4);
			if (art) {
				const dw = dh * art.naturalWidth / art.naturalHeight;
				ctx.drawImage(art, x - dw / 2, top - dh * coreAt + hover, dw, dh);
				if (inp.bossFlash > 0) {
					ctx.globalCompositeOperation = "lighter";
					ctx.globalAlpha = inp.bossFlash;
					ctx.drawImage(art, x - dw / 2, top - dh * coreAt + hover, dw, dh);
					ctx.globalAlpha = 1;
					ctx.globalCompositeOperation = "source-over";
				}
			} else {
				ctx.fillStyle = "rgba(40, 6, 50, 0.95)";
				ctx.strokeStyle = colour;
				ctx.lineWidth = 3;
				const bw = boss.w * T;
				ctx.fillRect(x - bw / 2, top, bw, boss.h * T);
				ctx.strokeRect(x - bw / 2, top, bw, boss.h * T);
			}
			glow(ctx, boss.shield ? colour : "#ffffff", x, top + T * .15, T * (boss.shield ? .5 : .9), boss.shield ? .5 : .9);
			if (boss.shield) {
				const wob = inp.reduced ? 0 : Math.sin(time * 6) * .03;
				ctx.strokeStyle = colour;
				ctx.globalAlpha = .55;
				ctx.lineWidth = Math.max(2, T * .08);
				ctx.beginPath();
				ctx.ellipse(x, top + boss.h * T * .4, boss.w * T * (.75 + wob), dh * .62, 0, 0, Math.PI * 2);
				ctx.stroke();
				ctx.globalAlpha = .12;
				ctx.fillStyle = colour;
				ctx.fill();
				ctx.globalAlpha = 1;
			} else {
				const k = inp.reduced ? 0 : Math.abs(Math.sin(time * 6)) * T * .3;
				ctx.fillStyle = "#ffffff";
				ctx.beginPath();
				ctx.moveTo(x - T * .3, top - T * 1.2 - k);
				ctx.lineTo(x + T * .3, top - T * 1.2 - k);
				ctx.lineTo(x, top - T * .7 - k);
				ctx.fill();
			}
			const left = course.boss.hits - s.boss.hits;
			for (let i = 0; i < course.boss.hits; i++) {
				ctx.fillStyle = i < left ? colour : "rgba(255,255,255,0.2)";
				ctx.fillRect(x - course.boss.hits * T * .36 / 2 + i * T * .36, top - dh * coreAt - T * .35, T * .28, T * .16);
			}
		}
		for (const bolt of boltsAt(course, s)) {
			const x = v.x(bolt.x);
			const y = v.y(bolt.y);
			const z = T * .6;
			glow(ctx, "#ff3fd8", x, y - z / 2, z, .6);
			ctx.fillStyle = "rgba(60, 6, 60, 0.95)";
			ctx.strokeStyle = "#ff7ae8";
			ctx.lineWidth = 2;
			ctx.fillRect(x - z / 2, y - z, z, z);
			ctx.strokeRect(x - z / 2, y - z, z, z);
		}
		if (course.def.chaseWall && s.chaseX > camX - 2) {
			const x = v.x(s.chaseX);
			const g = ctx.createLinearGradient(x - T * 3, 0, x, 0);
			g.addColorStop(0, "rgba(120, 10, 120, 0.85)");
			g.addColorStop(1, "rgba(255, 63, 216, 0.55)");
			ctx.fillStyle = g;
			ctx.fillRect(Math.min(0, x - T * 3), 0, Math.max(T * 3, x - Math.min(0, x - T * 3)), h);
			for (let i = 0; i < 12; i++) {
				const yy = hash(i, Math.floor(time * 10)) % 1e3 / 1e3 * h;
				ctx.fillStyle = i % 2 ? "rgba(62, 240, 255, 0.6)" : "rgba(255, 255, 255, 0.5)";
				ctx.fillRect(x - T * (.2 + i % 4 * .4), yy, T * (.4 + i % 3 * .3), 3);
			}
			glow(ctx, "#ff3fd8", x, v.y(s.y - .5), T * 2, .4);
		}
		if (inp.arrow !== null) {
			const k = inp.reduced ? 0 : Math.abs(Math.sin(time * 5)) * T * .35;
			const x = v.x(inp.arrow + .5);
			const y = v.y(10.2) - k;
			glow(ctx, "#ffe14d", x, y, T * 1.1, .7);
			ctx.fillStyle = "#ffe14d";
			ctx.beginPath();
			ctx.moveTo(x - T * .4, y - T * .5);
			ctx.lineTo(x + T * .4, y - T * .5);
			ctx.lineTo(x, y + T * .2);
			ctx.fill();
		}
		const bot = inp.bot;
		if (!bot.hidden) {
			const x = v.x(bot.x);
			const feet = v.y(bot.y);
			const hh = (bot.pose === "jump" ? 1.5 : 1.35) * T * bot.scale;
			if (s.t < s.shieldUntil) {
				glow(ctx, "#9fe8ff", x, feet - hh / 2, hh * .9, .45);
				ctx.strokeStyle = "rgba(160, 240, 255, 0.8)";
				ctx.lineWidth = 2;
				ctx.beginPath();
				ctx.arc(x, feet - hh / 2, hh * .62, 0, Math.PI * 2);
				ctx.stroke();
			}
			if (inp.charge !== null) {
				const r = T * 1.1;
				ctx.strokeStyle = "rgba(62, 240, 255, 0.25)";
				ctx.lineWidth = Math.max(3, T * .14);
				ctx.beginPath();
				ctx.arc(x, feet - hh / 2, r, 0, Math.PI * 2);
				ctx.stroke();
				ctx.strokeStyle = "#3ef0ff";
				ctx.beginPath();
				ctx.arc(x, feet - hh / 2, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * inp.charge);
				ctx.stroke();
				glow(ctx, "#3ef0ff", x, feet - hh / 2, r * 1.3, .25 + .25 * inp.charge);
			}
			if (bot.beam < 1) {
				const g = ctx.createLinearGradient(0, 0, 0, feet);
				g.addColorStop(0, "rgba(62, 240, 255, 0)");
				g.addColorStop(1, `rgba(62, 240, 255, ${.6 * (1 - bot.beam)})`);
				ctx.fillStyle = g;
				ctx.fillRect(x - T * .5, 0, T, feet);
			}
			ctx.save();
			if (bot.spin) {
				ctx.translate(x, feet - hh / 2);
				ctx.rotate(bot.spin);
				ctx.translate(-x, -(feet - hh / 2));
			}
			drawBot(ctx, x, feet, hh, {
				pose: bot.pose,
				facing: s.facing,
				sx: bot.sx,
				sy: bot.sy * (bot.beam < 1 ? Math.max(.05, bot.beam) : 1),
				look: inp.look,
				alpha: bot.alpha
			});
			ctx.restore();
		}
		inp.fx.draw(ctx, v);
		ctx.restore();
		const near = this.nearLayer();
		if (near) {
			const nw = near.width / Math.min(this.dpr, 1.25);
			const off = (camX * T * 1.25 % nw + nw) % nw;
			ctx.globalAlpha = .7;
			ctx.drawImage(near, -off, 0, nw, near.height / Math.min(this.dpr, 1.25));
			ctx.drawImage(near, nw - off, 0, nw, near.height / Math.min(this.dpr, 1.25));
			ctx.globalAlpha = 1;
		}
		if (course.def.dark) {
			const dark = this.darkLayer();
			if (dark) ctx.drawImage(dark, v.x(s.x) - w, v.y(s.y - .6) - h, w * 2, h * 2);
		}
		if (inp.pulse !== null) {
			const k = inp.pulse;
			const r = Math.hypot(w, h) * k;
			ctx.strokeStyle = `rgba(62, 240, 255, ${.8 * (1 - k)})`;
			ctx.lineWidth = Math.max(4, T * .5 * (1 - k));
			ctx.beginPath();
			ctx.arc(v.x(s.x), v.y(s.y - .6), r, 0, Math.PI * 2);
			ctx.stroke();
		}
		if (inp.flash && inp.flash.alpha > 0) {
			ctx.globalAlpha = inp.flash.alpha;
			ctx.fillStyle = inp.flash.colour;
			ctx.fillRect(0, 0, w, h);
			ctx.globalAlpha = 1;
		}
	}
	/** A door group's floating sign: the question, and "Run into the answer!". */
	drawSign(ctx, v, x, text, time, done) {
		const T = v.T;
		const cx = v.x(x);
		const cy = v.y(3) + Math.sin(time * 2) * T * .1;
		ctx.font = `900 ${Math.round(T * .6)}px system-ui, sans-serif`;
		const tw = Math.max(ctx.measureText(text).width, T * 3.2) + T * .8;
		const th = T * 1.35;
		ctx.globalAlpha = done ? .45 : 1;
		glow(ctx, "#ffe14d", cx, cy, tw * .6, .3);
		ctx.fillStyle = "rgba(10, 6, 30, 0.92)";
		ctx.beginPath();
		ctx.roundRect(cx - tw / 2, cy - th / 2, tw, th, T * .2);
		ctx.fill();
		ctx.strokeStyle = "#ffe14d";
		ctx.lineWidth = Math.max(2, T * .07);
		ctx.stroke();
		ctx.strokeStyle = "rgba(255, 225, 77, 0.6)";
		ctx.beginPath();
		ctx.moveTo(cx, cy + th / 2);
		ctx.lineTo(cx, cy + th / 2 + T * .8);
		ctx.stroke();
		ctx.fillStyle = "#ffffff";
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText(text, cx, cy - T * .12);
		ctx.font = `700 ${Math.round(T * .28)}px system-ui, sans-serif`;
		ctx.fillStyle = "#ffe14d";
		ctx.fillText("Run into the answer!", cx, cy + T * .42);
		ctx.globalAlpha = 1;
	}
};
/** The painting's path for picture(): the 800 px copy on small screens. */
function backdropUrlPath(level, small) {
	const name = BACKDROPS[level] ?? BACKDROPS["1"];
	return small && artUrl(`back/${name}-800`) ? `back/${name}-800` : `back/${name}`;
}
//#endregion
//#region src/games/neonjump/PlayScreen.tsx
/**
* The run (docs/NEONJUMP-PLAN.md sections 1 and 6): a full-window canvas, a fixed-step loop, the clock and items along the
* top, touch buttons, and the shared question pop-up at stations and the boss pad.
*
* The physics steps 60 times a second whatever the screen does (real time is added up and spent in 1/60 s steps). Every
* step's input (LEFT | RIGHT | JUMP) is recorded, and the list goes to the server on finish, which replays it with its
* own marks (engine.ts replayRun). Steps are skipped only while nothing can happen: before the first key, and while the
* question pop-up is open; a skipped step is never recorded, so the replay sees exactly the steps played here.
*/
var STEP_MS = 1e3 / 60;
var MAX_STEPS_A_FRAME = 5;
/** The pupil's buttons, held, with the jump gate: after a question closes, a held jump must be let go and pressed again. */
var Pad = class {
	held = 0;
	/** Set when a question closes: JUMP is ignored until the button is let go. */
	gate = false;
	mask() {
		let m = this.held;
		if (this.gate) {
			if (m & 4) m &= -5;
			else this.gate = false;
		}
		return m;
	}
};
/** One physics step with this input, recorded first (exactly what the server replays). */
function advance(course, state, mask, masks, ctx) {
	masks.push(mask);
	return stepRun(course, state, mask, ctx);
}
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
var sec = (steps) => steps / 60;
function PlayScreen({ backend, start, progress, guide = false, firstTime = false, talk = () => void 0, onGuideDone, seen, markSeen, onFinished, onLeave, autoplay, speed = 1 }) {
	const def = levelById(start.level) ?? LEVELS[0];
	const course = (0, import_react.useMemo)(() => buildCourse(def, start.gentle), [def, start.gentle]);
	const ctx = (0, import_react.useMemo)(() => ({
		maths: start.maths,
		bossRight: [],
		bossSlots: start.bossCount
	}), [start]);
	const { soundOn } = useSound();
	const soundRef = (0, import_react.useRef)(soundOn);
	soundRef.current = soundOn;
	const stageRef = (0, import_react.useRef)(null);
	const canvasRef = (0, import_react.useRef)(null);
	const G = (0, import_react.useRef)(null);
	if (G.current === null) G.current = {
		state: newRun(course),
		pad: new Pad(),
		masks: [],
		bossRight: ctx.bossRight,
		paused: null,
		stationsRight: 0,
		doorsRight: 0,
		doorRight: course.doors.map(() => null),
		time: 0,
		camX: 0,
		shake: 0,
		squash: 0,
		beam: 1,
		bossFlash: 0,
		flash: null,
		flashTimes: [],
		pulse: null,
		slow: 0,
		intro: 0,
		introDone: false,
		clear: null,
		reply: void 0,
		replied: false,
		docked: 0,
		trailClock: 0,
		lastBit: 0,
		seenDoor: false,
		seenDrone: false,
		guideStep: guide ? "hello" : "done"
	};
	const [hud, setHud] = (0, import_react.useState)({
		tenths: 0,
		bits: 0,
		chips: [
			false,
			false,
			false
		],
		gear: false,
		shield: false,
		docked: false,
		sign: null,
		ready: true
	});
	const [question, setQuestion] = (0, import_react.useState)(null);
	const [confirm, setConfirm] = (0, import_react.useState)(false);
	const [bubble, setBubble] = (0, import_react.useState)(null);
	const [tip, setTip] = (0, import_react.useState)(null);
	const [banner, setBanner] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(null);
	const [announce, setAnnounce] = (0, import_react.useState)("");
	const [guiding, setGuiding] = (0, import_react.useState)(guide);
	const [boss, setBoss] = (0, import_react.useState)(false);
	const guidingRef = (0, import_react.useRef)(guide);
	const talkRef = (0, import_react.useRef)(talk);
	talkRef.current = talk;
	const bubbleTimer = (0, import_react.useRef)(void 0);
	const tipTimer = (0, import_react.useRef)(void 0);
	const bannerTimer = (0, import_react.useRef)(void 0);
	const touchy = (0, import_react.useMemo)(() => typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches, []);
	useMusic(boss ? "game-neonjump-boss" : null, soundOn);
	const say = (text, ms = 5e3) => {
		talkRef.current(text);
		setBubble(text);
		setAnnounce(text);
		clearTimeout(bubbleTimer.current);
		if (ms) bubbleTimer.current = setTimeout(() => setBubble(null), ms);
	};
	const showTip = (kind, text) => {
		if (seen?.(kind)) return;
		markSeen?.([kind]);
		talkRef.current(text);
		setTip(text);
		clearTimeout(tipTimer.current);
		tipTimer.current = setTimeout(() => setTip(null), 6e3);
	};
	const showBanner = (text, kind, sub, ms = 1600) => {
		setBanner({
			text,
			sub,
			kind,
			key: Date.now()
		});
		clearTimeout(bannerTimer.current);
		bannerTimer.current = setTimeout(() => setBanner(null), ms);
	};
	const play = (s) => {
		if (soundRef.current) playSound(s);
	};
	const skipGuide = () => {
		guidingRef.current = false;
		setGuiding(false);
		const g = G.current;
		g.guideStep = "done";
		say(PIXEL.skipped, 3500);
		onGuideDone?.(true);
	};
	(0, import_react.useEffect)(() => {
		const bit = (e) => {
			const k = e.key.toLowerCase();
			if (k === "arrowleft" || k === "a") return 1;
			if (k === "arrowright" || k === "d") return 2;
			if (k === " " || e.code === "Space" || k === "arrowup" || k === "w") return 4;
			return 0;
		};
		const down = (e) => {
			const g = G.current;
			if (g.paused === "question" || g.paused === "leave") return;
			const t = e.target;
			if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
			const b = bit(e);
			if (!b) return;
			if (t && /^(BUTTON|A)$/.test(t.tagName)) t.blur();
			e.preventDefault();
			g.pad.held |= b;
		};
		const up = (e) => {
			const b = bit(e);
			if (b) G.current.pad.held &= ~b;
		};
		const clear = () => {
			G.current.pad.held = 0;
		};
		window.addEventListener("keydown", down);
		window.addEventListener("keyup", up);
		window.addEventListener("blur", clear);
		return () => {
			window.removeEventListener("keydown", down);
			window.removeEventListener("keyup", up);
			window.removeEventListener("blur", clear);
		};
	}, []);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		const stage = stageRef.current;
		const c2d = canvas?.getContext("2d");
		if (!canvas || !stage || !c2d) return;
		const g = G.current;
		const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
		const upright = typeof matchMedia === "function" ? matchMedia("(orientation: portrait) and (max-width: 760px)") : null;
		const scene = new Scene(course);
		const fx = new Fx(reduced);
		const look = {
			wearing: progress.wearing,
			time: 0,
			abacus: abacusWorn()
		};
		preload([
			"hero/bitbot",
			"hero/bitbot-jump",
			"items/bit",
			"items/chip",
			"items/gear",
			"items/core",
			"things/station",
			"things/portal",
			...course.enemies.some((e) => e.kind === "drone") ? ["enemies/drone"] : [],
			...course.enemies.some((e) => e.kind === "crawler") ? ["enemies/crawler"] : [],
			...course.boss ? [course.boss.kind === "glitch-king" ? "enemies/glitch-king" : "enemies/mega-core"] : []
		]);
		let dpr = 1;
		const resize = () => {
			const r = stage.getBoundingClientRect();
			dpr = Math.min(2, window.devicePixelRatio || 1);
			const w = Math.max(1, Math.round(r.width));
			const h = Math.max(1, Math.round(r.height));
			canvas.width = Math.round(w * dpr);
			canvas.height = Math.round(h * dpr);
			scene.resize(w, h, dpr);
		};
		resize();
		const ro = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
		ro?.observe(stage);
		g.camX = Math.max(0, course.start.x - scene.cols * .3);
		let gapAt = null;
		if (guide) {
			for (let c = Math.floor(course.start.x) + 2; c < course.width; c++) if (tileAt(course, c, 12) !== 35 && tileAt(course, c, 12) !== 60 && tileAt(course, c, 12) !== 62) {
				gapAt = c - 1;
				break;
			}
			say(touchy ? PIXEL.helloTouch : PIXEL.hello, 0);
		} else if (firstTime && def.n > 1) say(def.newThing, 6e3);
		const flash = (colour, alpha) => {
			if (reduced) return;
			g.flashTimes = g.flashTimes.filter((x) => g.time - x < 1);
			if (g.flashTimes.length >= 3) return;
			g.flashTimes.push(g.time);
			g.flash = {
				colour,
				alpha
			};
		};
		const shake = (amount) => {
			if (!reduced) g.shake = Math.max(g.shake, amount);
		};
		const onEvent = (ev) => {
			const s = g.state;
			switch (ev.type) {
				case "bit":
					fx.burst(ev.x, ev.y, "#3ef0ff", 8, 3.5, .18);
					fx.text(ev.x, ev.y - .4, "+1", "#9ff8ff");
					if (g.time - g.lastBit > .06) play("blip");
					g.lastBit = g.time;
					break;
				case "chip":
					fx.streaks(ev.x, ev.y, "#ff3fd8", 18, 9);
					fx.ring(ev.x, ev.y, "#ff3fd8", 2.5);
					fx.text(ev.x, ev.y - .6, `Data chip ${s.chips.filter(Boolean).length}/3!`, "#ff9bf0", true);
					flash("#ff3fd8", .22);
					play("chest");
					setAnnounce("Data chip found!");
					break;
				case "gear":
					fx.streaks(ev.x, ev.y, "#ffd23e", 22, 10);
					fx.ring(ev.x, ev.y, "#ffd23e", 3);
					fx.text(ev.x, ev.y - .6, "Golden gear!", "#ffe680", true);
					play("rare");
					setAnnounce("Golden gear found!");
					break;
				case "core":
					fx.ring(ev.x, ev.y, "#9fe8ff", 2.5);
					fx.burst(ev.x, ev.y, "#9fe8ff", 12);
					fx.text(ev.x, ev.y - .6, "Shield!", "#cff8ff", true);
					play("shield");
					break;
				case "shield":
					fx.ring(ev.x, ev.y - .5, "#9fe8ff", 2);
					fx.text(ev.x, ev.y - 1.2, "Saved by the shield!", "#cff8ff");
					play("shield");
					break;
				case "stomp":
					fx.burst(ev.x, ev.y, "#ff4d6d", 14, 5);
					fx.pixels(ev.x, ev.y + .3, [
						"#ff4d6d",
						"#ffffff",
						"#3ef0ff"
					], 14, 5, .14);
					fx.text(ev.x, ev.y - .5, `+5`, "#ffe14d");
					shake(.18);
					play("capture");
					break;
				case "bump":
					fx.pixels(ev.x, ev.y, [
						"#ff3fd8",
						"#3ef0ff",
						"#ffffff",
						"#c03aff"
					], 30, 6);
					fx.text(ev.x, ev.y - 1.2, `+${sec(180)} s`, "#ff9bb0");
					g.beam = 0;
					shake(.22);
					play("knock");
					if (guidingRef.current && g.guideStep !== "done") say(PIXEL.bump, 4e3);
					else setAnnounce(`Bump. Plus ${sec(180)} seconds.`);
					break;
				case "land":
					g.squash = .2;
					fx.dust(ev.x, ev.y);
					break;
				case "jump":
					g.squash = -.12;
					play("tap");
					break;
				case "double":
					fx.lightTrail();
					fx.burst(ev.x, ev.y - .3, "#3ef0ff", 6, 2.5, .16);
					play("hop");
					break;
				case "wall-jump":
					fx.dust(ev.x, ev.y - .5);
					play("hop");
					break;
				case "spring":
					fx.burst(ev.x, ev.y, "#ffe14d", 10, 4);
					play("warp");
					break;
				case "checkpoint":
					fx.ring(ev.x, ev.y - .6, "#62ff9a", 2);
					fx.text(ev.x, ev.y - 1.6, "Checkpoint!", "#a8ffc8");
					play("item");
					break;
				case "dock": {
					play("item");
					fx.ring(ev.x, ev.y - .6, "#3ef0ff", 2);
					const isBoss = ev.station === -2;
					const slot = ev.slot ?? -1;
					const q = isBoss ? start.boss[slot - start.bossBase] : start.stations[slot];
					if (q) {
						g.paused = "question";
						g.pad.held = 0;
						g.docked = 0;
						setQuestion({
							q,
							boss: isBoss ? slot - start.bossBase : null
						});
						if (guidingRef.current && g.guideStep !== "done") say(PIXEL.station, 0);
					}
					break;
				}
				case "undock":
					setBubble(null);
					break;
				case "door": {
					fx.ring(ev.x, ev.y, "#ffffff", 2.2);
					fx.burst(ev.x, ev.y, "#3ef0ff", 10, 4);
					play("door");
					const group = ev.group ?? 0;
					if (!start.maths) break;
					backend.door(start.seed, group, ev.lane ?? 0).then((r) => {
						g.doorRight[group] = r.correct;
						if (r.correct) {
							g.doorsRight++;
							showBanner(SHORT.shortcut, "good", `−${sec(120)} s  ·  +10 bits`);
							fx.streaks(g.state.x, g.state.y - .5, "#ffe14d", 20, 9);
							fx.text(g.state.x, g.state.y - 1.4, `+10`, "#ffe14d", true);
							g.pulse = 0;
							flash("#3ef0ff", .18);
							play("portal");
							talkRef.current(SHORT.shortcut);
						}
					}, () => showBanner("Door picked!", "plain", void 0, 1100));
					break;
				}
				case "boss-down":
					fx.ring(ev.x, ev.y - .5, "#ffffff", 3);
					showBanner(ev.overload ? "Overload!" : "Shield down!", "good", "Jump on the glowing core!", 1800);
					talkRef.current(ev.overload ? SHORT.overload : SHORT.shieldDown);
					play("zap");
					break;
				case "boss-hit":
					fx.pixels(ev.x, ev.y, [
						"#ff3fd8",
						"#3ef0ff",
						"#ffffff",
						"#ffa23e"
					], 30, 9, .28);
					fx.streaks(ev.x, ev.y, "#ffffff", 12, 10);
					g.bossFlash = 1;
					shake(.5);
					play("boom");
					break;
				case "boss-beaten":
					fx.firework(ev.x, ev.y, "#ff3fd8");
					fx.firework(ev.x - 1, ev.y - 1, "#3ef0ff");
					fx.firework(ev.x + 1, ev.y - .5, "#ffe14d");
					flash("#ffffff", .85);
					g.slow = 1.1;
					shake(.7);
					play("ultra");
					showBanner(SHORT.bossBeaten, "boss", SHORT.portalOpen, 2400);
					talkRef.current(SHORT.bossBeaten);
					setBoss(false);
					break;
				case "finish": if (g.clear === null) {
					g.clear = 0;
					g.paused = "end";
					play("win");
					setSaving("saving");
					const send = () => backend.finish(start.seed, encodeInputs(g.masks)).then((r) => {
						g.reply = r;
					}, () => setSaving("failed"));
					sendRef.current = send;
					send();
					guidingRef.current = false;
				}
			}
		};
		let raf = 0;
		let last = performance.now();
		let acc = 0;
		let auto = 0;
		const frame = (now) => {
			const real = Math.min(.1, (now - last) / 1e3);
			last = now;
			const dt = g.slow > 0 ? real * .3 : real;
			g.slow = Math.max(0, g.slow - real);
			g.time += real;
			look.time = g.time;
			const s = g.state;
			const sideways = !upright?.matches;
			if (!g.paused && sideways && s.mode !== "done") {
				acc += dt * 1e3 * speed;
				let steps = 0;
				while (acc >= STEP_MS && steps < MAX_STEPS_A_FRAME * speed && !g.paused && s.mode !== "done") {
					acc -= STEP_MS;
					steps++;
					const mask = autoplay ? autoplay[auto++] ?? 0 : g.pad.mask();
					if (s.mode === "ready" && mask === 0 && !autoplay) continue;
					for (const ev of advance(course, s, mask, g.masks, ctx)) onEvent(ev);
				}
				if (steps >= MAX_STEPS_A_FRAME * speed) acc = 0;
			} else acc = 0;
			if (guidingRef.current) {
				if (g.guideStep === "hello" && s.mode !== "ready") {
					g.guideStep = "run";
					setBubble(null);
				} else if (g.guideStep === "run" && gapAt !== null && s.x > gapAt - 7) {
					g.guideStep = "gap";
					say(PIXEL.gap, 0);
				} else if (g.guideStep === "gap" && gapAt !== null && s.x > gapAt + 3 && s.ground) {
					g.guideStep = "past-gap";
					setBubble(null);
				} else if (g.guideStep === "past-gap" && s.x > course.portal.c - 12) {
					g.guideStep = "portal";
					say(PIXEL.portal, 4e3);
				}
			}
			const viewRight = g.camX + scene.cols;
			if (!g.seenDoor && course.doors.some((d) => d.signX < viewRight)) {
				g.seenDoor = true;
				if (start.maths) showTip("door", PIXEL.door);
			}
			if (!g.seenDrone && course.enemies.some((e) => e.kind === "drone" && e.x0 < viewRight - 2)) {
				g.seenDrone = true;
				showTip("drone", PIXEL.drone);
			}
			if (course.boss && !g.introDone && s.x >= course.boss.arena) {
				g.introDone = true;
				g.intro = reduced ? 0 : 2.4;
				setBoss(true);
				showBanner(BOSS_NAMES[course.boss.kind], "boss", `${course.boss.hits} hits to win`, 2600);
				talkRef.current(BOSS_NAMES[course.boss.kind]);
				if (start.maths) setTimeout(() => showTip("boss", PIXEL.boss), 2600);
			}
			const cols = scene.cols;
			let target = s.x - cols * (s.facing > 0 ? .34 : .55);
			const min = course.boss && g.introDone && s.x >= course.boss.arena ? course.boss.arena : 0;
			target = Math.max(min, Math.min(course.width - cols, target));
			g.camX += (target - g.camX) * Math.min(1, real * 6);
			if (Math.abs(target - g.camX) > cols) g.camX = target;
			g.camX = Math.max(0, Math.min(Math.max(0, course.width - cols), g.camX));
			g.shake = Math.max(0, g.shake - real);
			g.bossFlash = Math.max(0, g.bossFlash - real * 3);
			g.squash *= Math.pow(5e-4, real);
			g.beam = Math.min(1, g.beam + real * 2.2);
			g.intro = Math.max(0, g.intro - real);
			if (g.flash) {
				g.flash.alpha -= real * 2.5;
				if (g.flash.alpha <= 0) g.flash = null;
			}
			if (g.pulse !== null) {
				g.pulse += real * 1.4;
				if (g.pulse >= 1) g.pulse = null;
			}
			if (s.mode === "docked") g.docked = Math.min(1, g.docked + real * .8);
			const trail = progress.wearing.trail;
			if (trail && s.mode === "run" && Math.abs(s.vx) > 1) {
				g.trailClock += real;
				while (g.trailClock > .03) {
					g.trailClock -= .03;
					fx.trailBit(trail, s.x - s.facing * .35, s.y - .45, trail === "trail-rainbow" ? rainbow(g.time) : TRAIL[trail] ?? "#3ef0ff");
				}
			}
			let botX = s.x;
			let botY = s.y;
			let scale = 1;
			let spin = 0;
			if (g.clear !== null) {
				g.clear += real;
				const k = Math.min(1, g.clear / .9);
				const px = course.portal.c + .5;
				const py = course.portal.r + .2;
				botX = s.x + (px - s.x) * k;
				botY = s.y + (py - s.y) * k;
				scale = 1 - k;
				spin = k * Math.PI * 3;
				if (!reduced && Math.floor(g.clear / .18) !== Math.floor((g.clear - real) / .18) && g.clear < 2) {
					const colours = [
						"#ff3fd8",
						"#3ef0ff",
						"#ffe14d",
						"#62ff9a"
					];
					fx.firework(px + (Math.random() - .5) * 8, 2 + Math.random() * 6, colours[Math.floor(Math.random() * colours.length)]);
				}
				if (g.reply !== void 0 && g.clear > 1.6 && !g.replied) {
					g.replied = true;
					onFinishedRef.current(g.reply, g.doorRight);
				}
			}
			fx.update(dt, {
				x: s.x,
				y: s.y
			});
			const moving = s.ground && Math.abs(s.vx) > 1;
			const bob = reduced ? 0 : moving ? Math.sin(g.time * 22) * .04 : Math.sin(g.time * 3) * .015;
			const air = !s.ground && s.mode !== "docked";
			const sq = g.squash;
			const sx = air ? .94 : 1 + sq;
			const sy = air ? 1.07 : 1 - sq + bob;
			const zoom = g.intro > 0 ? 1 + .25 * Math.min(1, g.intro / 2.4) : 1;
			const shakeAmt = g.shake * scene.T * .6;
			scene.draw(c2d, {
				state: s,
				time: g.time,
				camX: g.camX,
				zoom,
				shakeX: shakeAmt ? (Math.random() - .5) * shakeAmt : 0,
				shakeY: shakeAmt ? (Math.random() - .5) * shakeAmt : 0,
				bot: {
					pose: air ? "jump" : "run",
					sx,
					sy,
					alpha: 1,
					scale,
					spin,
					x: botX,
					y: botY,
					hidden: scale <= .02,
					beam: g.beam
				},
				look,
				labels: start.maths ? course.doors.map((d) => start.doors.find((x) => x.group === d.i)?.labels ?? []) : null,
				signs: course.doors.map((d) => start.maths ? start.doors.find((x) => x.group === d.i)?.parts.join(" ") ?? null : null),
				doorRight: g.doorRight,
				charge: s.mode === "docked" ? g.docked : null,
				arrow: guidingRef.current && (g.guideStep === "gap" || g.guideStep === "run") ? gapAt : null,
				bossFlash: g.bossFlash,
				fx,
				reduced,
				flash: g.flash,
				pulse: g.pulse
			});
			const steps = s.t + s.bumps * 180 - g.stationsRight * 180 - g.doorsRight * 120;
			const tenths = Math.max(0, Math.floor(steps / 6));
			const near = start.maths ? course.doors.find((d) => s.doors[d.i] === null && s.x > d.signX - 4 && s.x < d.c + 1) : void 0;
			const sign = near ? start.doors.find((x) => x.group === near.i)?.parts.join(" ") ?? null : null;
			const shield = s.t < s.shieldUntil;
			const docked = s.mode === "docked";
			const ready = s.mode === "ready";
			setHud((o) => o.tenths === tenths && o.bits === s.bits && o.gear === s.gear && o.shield === shield && o.docked === docked && o.sign === sign && o.ready === ready && o.chips.every((c, i) => c === s.chips[i]) ? o : {
				tenths,
				bits: s.bits,
				chips: [...s.chips],
				gear: s.gear,
				shield,
				docked,
				sign,
				ready
			});
			raf = requestAnimationFrame(frame);
		};
		raf = requestAnimationFrame(frame);
		return () => {
			cancelAnimationFrame(raf);
			ro?.disconnect();
			clearTimeout(bubbleTimer.current);
			clearTimeout(tipTimer.current);
			clearTimeout(bannerTimer.current);
		};
	}, []);
	const onFinishedRef = (0, import_react.useRef)(onFinished);
	onFinishedRef.current = onFinished;
	const sendRef = (0, import_react.useRef)(null);
	const g = G.current;
	const askLeave = () => {
		if (g.paused === "question" || g.clear !== null) return;
		g.paused = "leave";
		g.pad.held = 0;
		setConfirm(true);
	};
	const stay = () => {
		g.paused = null;
		setConfirm(false);
	};
	const touch = (b) => ({
		onPointerDown: (e) => {
			e.preventDefault();
			e.currentTarget.setPointerCapture?.(e.pointerId);
			g.pad.held |= b;
		},
		onPointerUp: () => {
			g.pad.held &= ~b;
		},
		onPointerCancel: () => {
			g.pad.held &= ~b;
		},
		onLostPointerCapture: () => {
			g.pad.held &= ~b;
		},
		onContextMenu: (e) => e.preventDefault()
	});
	const secText = (hud.tenths / 10).toFixed(1);
	const q = question?.q;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "nj-play",
		"data-boss": boss || void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "nj-stage",
				ref: stageRef,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
					ref: canvasRef,
					className: "nj-canvas",
					role: "img",
					"aria-label": `${def.name}. Run with the arrow keys and jump with Space.`
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "nj-hud",
				"data-nojump": true,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "nj-hud__left",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "nj-time",
							"aria-label": `Time ${secText} seconds`,
							children: [
								hud.docked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "nj-time__stop",
									"aria-hidden": "true",
									children: "⏸"
								}),
								secText,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: " s" })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "nj-count",
							"aria-label": `${hud.bits} bits`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "nj-ico nj-ico--bit",
								"aria-hidden": "true"
							}), hud.bits]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "nj-slots",
							"aria-label": `Data chips ${hud.chips.filter(Boolean).length} of 3`,
							children: hud.chips.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `nj-slot${c ? " nj-slot--chip" : ""}`,
								"aria-hidden": "true"
							}, i))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `nj-slot nj-slot--gearbox${hud.gear ? " nj-slot--gear" : ""}`,
							"aria-label": hud.gear ? "Golden gear found" : "Golden gear not found yet"
						}),
						hud.shield && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "nj-chip nj-chip--shield",
							children: "Shield"
						}),
						start.gentle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "nj-chip",
							title: "Gentle mode",
							"aria-label": "Gentle mode",
							children: "🪶"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "nj-hud__right",
					children: [guiding && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "nj-btn nj-btn--small nj-btn--ghost",
						onClick: skipGuide,
						children: "Skip guide"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "nj-btn nj-btn--small",
						onClick: askLeave,
						children: "Leave"
					})]
				})]
			}),
			hud.sign && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "nj-signbar",
				role: "status",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "nj-signbar__label",
					children: "Run into the answer"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "nj-signbar__sum",
					children: hud.sign
				})]
			}),
			hud.ready && !guiding && !confirm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "nj-start",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "nj-start__title",
					children: def.name
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "nj-start__sub",
					children: touchy ? "Hold ▶ to run" : "Press → or Space to start"
				})]
			}),
			hud.docked && !q && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "nj-undock",
				role: "status",
				children: PIXEL.undock
			}),
			banner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `nj-banner nj-banner--${banner.kind}`,
				role: "status",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "nj-banner__text",
					children: banner.text
				}), banner.sub && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "nj-banner__sub",
					children: banner.sub
				})]
			}, banner.key),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "nj-talk",
				children: [bubble && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PixelSays, {
					text: bubble,
					onSkip: guiding ? skipGuide : void 0
				}), tip && !bubble && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FirstTimeTip, {
					prefix: "nj",
					who: "Pixel",
					face: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PixelFace, { size: 44 }),
					say: tip,
					n: 0,
					of: 1,
					nextLabel: "Next",
					lastLabel: "Got it",
					closeLabel: "Close the tip",
					onNext: () => setTip(null),
					onClose: () => setTip(null)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "nj-touch",
				"data-nojump": true,
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "nj-touch__move",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						tabIndex: -1,
						className: "nj-tbtn",
						...touch(1),
						children: "◀"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						tabIndex: -1,
						className: "nj-tbtn",
						...touch(2),
						children: "▶"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					tabIndex: -1,
					className: "nj-tbtn nj-tbtn--jump",
					...touch(4),
					children: "Jump"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "nj-turn",
				role: "alert",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "nj-turn__phone",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Turn me sideways!" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "nj-turn__sub",
						children: "Neon Jump plays with your phone on its side."
					})
				]
			}),
			confirm && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "nj-confirm",
				role: "alertdialog",
				"aria-label": "Leave this level?",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "nj-confirm__box",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Leave this level?" }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "This run won’t be saved." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "nj-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "nj-btn nj-btn--play",
								onClick: stay,
								autoFocus: true,
								children: "Keep going"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "nj-btn nj-btn--ghost",
								onClick: onLeave,
								children: "Leave"
							})]
						})
					]
				})
			}),
			saving === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "nj-confirm",
				role: "alertdialog",
				"aria-label": "Couldn’t save",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "nj-confirm__box",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Your run couldn’t be saved." }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Check the internet, then try again." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "nj-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "nj-btn nj-btn--play",
								autoFocus: true,
								onClick: () => {
									setSaving("saving");
									sendRef.current?.();
								},
								children: "Try again"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "nj-btn nj-btn--ghost",
								onClick: onLeave,
								children: "Map"
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "nj-sr",
				"aria-live": "polite",
				children: announce
			}),
			q && question && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: shown(q),
				title: question.boss !== null ? "Boss pad!" : "Charging station",
				note: question.boss !== null ? "Right answer: the shield drops. The clock is stopped." : `Right answer: ${sec(180)} seconds off. The clock is stopped.`,
				spot: "neonjump",
				onSubmit: async (value, ms) => {
					let r;
					try {
						r = await backend.answer(start.seed, q.slot, value, ms);
					} catch {
						r = {
							correct: false,
							answer: NaN
						};
					}
					if (question.boss !== null) g.bossRight[question.boss] = r.correct;
					return {
						correct: r.correct,
						fact: factText(q.parts, r.answer),
						boxBefore: 0,
						boxAfter: 0,
						answer: r.answer,
						...r.correct ? { reward: question.boss !== null ? "The shield is dropping!" : `${sec(180)} seconds off!` } : {}
					};
				},
				onDone: (res) => {
					if (res.correct) {
						if (question.boss === null) {
							g.stationsRight++;
							talkRef.current(SHORT.charged);
						}
						g.pulse = 0;
						if (!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) g.flash = {
							colour: "#3ef0ff",
							alpha: .25
						};
						play("heal");
					}
					g.docked = 1;
					g.pad.gate = true;
					g.paused = null;
					setQuestion(null);
					if (guidingRef.current) say(PIXEL.undock, 0);
				}
			})
		]
	});
}
//#endregion
//#region src/games/neonjump/ResultsScreen.tsx
/**
* The results (docs/NEONJUMP-PLAN.md sections 1 and 6): the medal slams down, the time and where every second went, the
* items counted up one by one, the answer doors, and what opened. Everything here is the server's: it replayed the run.
*/
var secs = (steps) => (steps / 60).toFixed(1);
var reducedMotion$1 = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Counts from 0 up to `to` over about a second (straight to it with reduced motion). */
function useCountUp(to, delay = 0) {
	const [n, setN] = (0, import_react.useState)(() => reducedMotion$1() ? to : 0);
	(0, import_react.useEffect)(() => {
		if (reducedMotion$1()) return setN(to);
		let raf = 0;
		const startAt = performance.now() + delay;
		const tick = (now) => {
			const k = Math.max(0, Math.min(1, (now - startAt) / 1100));
			setN(Math.round(to * (1 - Math.pow(1 - k, 3))));
			if (k < 1) raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	}, [to, delay]);
	return n;
}
function ResultsScreen({ reply, level, gentle, maths, today, unlimited, double = false, onNext, onAgain, onMap, talk }) {
	const def = levelByN(level) ?? LEVELS[0];
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		heading.current?.focus();
		if (!reply) return talk?.(RESULT_LINES.notChecked);
		const u = reply.unlocks;
		talk?.(u.levelTomorrow ? RESULT_LINES.tomorrow : u.newLevel ? RESULT_LINES.newLevel : u.newGold ? RESULT_LINES.newGold : MEDAL_LINE[reply.medal]);
	}, []);
	const bits = useCountUp(reply?.items.bits ?? 0, 700);
	const back = backdropUrl(def.id, true);
	const style = back ? { ["--nj-back"]: `url(${back})` } : void 0;
	if (!reply) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "nj-results",
		"aria-labelledby": "nj-res-h",
		style,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "nj-results__card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "nj-res-h",
					className: "nj-h",
					tabIndex: -1,
					ref: heading,
					children: def.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: RESULT_LINES.notChecked }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "nj-row",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "nj-btn nj-btn--play nj-btn--big",
						"data-key": "enter",
						onClick: onAgain,
						children: "Again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "nj-btn nj-btn--ghost",
						"data-key": "esc",
						onClick: onMap,
						children: "Map"
					})]
				})
			]
		})
	});
	const { score, unlocks, items } = reply;
	const bumps = Math.round(score.bumpSteps / 180);
	const stations = Math.round(score.stationBonus / 180);
	const doors = Math.round(score.doorBonus / 120);
	const nextOpen = level < LEVELS.length && levelOpen(reply.progress, level + 1, today, unlimited, double);
	const looks = unlocks.looks.map((id) => LOOKS.find((l) => l.id === id)?.name).filter(Boolean);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "nj-results",
		"aria-labelledby": "nj-res-h",
		style,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "nj-results__rays",
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "nj-results__card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					id: "nj-res-h",
					className: "nj-h",
					tabIndex: -1,
					ref: heading,
					children: [
						def.name,
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "nj-results__done",
							children: "cleared!"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "nj-results__top",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `nj-bigmedal nj-bigmedal--${reply.medal}`,
						role: "img",
						"aria-label": `${MEDAL_WORD[reply.medal]} medal`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: MEDAL_WORD[reply.medal] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "nj-results__time",
							"aria-label": `Your time: ${fmtSeconds(score.seconds)}`,
							children: [
								score.seconds.toFixed(1),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: " s" }),
								gentle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									title: "Gentle mode",
									"aria-label": "Gentle mode",
									children: " 🪶"
								})
							]
						}),
						unlocks.newBest && !unlocks.firstFinish && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "nj-party",
							children: ["⭐ ", RESULT_LINES.newBest]
						}),
						unlocks.newGold && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "nj-party",
							children: ["🥇 ", RESULT_LINES.newGold]
						}),
						gentle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "nj-dim",
							children: "Gentle mode finish. Gold needs normal mode."
						})
					] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "nj-results__cols",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "nj-table",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", {
							className: "nj-sr",
							children: "Where your seconds went"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								children: "Running"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [secs(score.running), " s"] })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
								scope: "row",
								children: [
									"Bumps (",
									bumps,
									" × ",
									secs(180).replace(".0", ""),
									" s)"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "nj-plus",
								children: [
									"+",
									secs(score.bumpSteps),
									" s"
								]
							})] }),
							maths && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
								scope: "row",
								children: [
									"Stations right (",
									stations,
									" × ",
									secs(180).replace(".0", ""),
									" s)"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "nj-minus",
								children: [
									"−",
									secs(score.stationBonus),
									" s"
								]
							})] }),
							maths && def.n >= 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
								scope: "row",
								children: [
									"Right doors (",
									doors,
									" × ",
									secs(120).replace(".0", ""),
									" s)"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "nj-minus",
								children: [
									"−",
									secs(score.doorBonus),
									" s"
								]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "nj-table__total",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "row",
									children: "Your time"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [score.seconds.toFixed(1), " s"] })]
							})
						] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "nj-found",
						"aria-label": `Found ${items.bits} of ${items.bitsOf} bits, ${items.chips.filter(Boolean).length} of ${items.chipsOf} data chips${items.gear ? " and the golden gear" : ""}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "nj-found__row",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "nj-ico nj-ico--bit",
										"aria-hidden": "true"
									}),
									" Bits ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: bits }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "nj-dim",
										children: ["/", items.bitsOf]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "nj-found__row",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "nj-ico nj-ico--chip",
										"aria-hidden": "true"
									}),
									" Chips",
									items.chips.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `nj-tick${c ? " nj-tick--on" : ""}`,
										style: { animationDelay: `${1.4 + i * .35}s` },
										"aria-hidden": "true",
										children: c ? "✓" : "·"
									}, i))
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "nj-found__row",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "nj-ico nj-ico--gear",
										"aria-hidden": "true"
									}),
									" Gear",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `nj-tick${items.gear ? " nj-tick--on nj-tick--gold" : ""}`,
										style: { animationDelay: "2.5s" },
										"aria-hidden": "true",
										children: items.gear ? "✓" : "·"
									})
								]
							}),
							items.stomps > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "nj-found__row nj-dim",
								children: ["Drones popped: ", items.stomps]
							}),
							reply.boss && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "nj-found__row",
								children: reply.boss.beaten ? "💥 Boss beaten!" : `Boss hits: ${reply.boss.hits}`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "nj-found__row nj-dim",
								children: [
									"+",
									unlocks.bitsBanked,
									" bits banked",
									unlocks.capped ? " (today’s replay bits are full)" : ""
								]
							})
						]
					})]
				}),
				maths && reply.doors.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "nj-doorlist",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "nj-h3",
						children: "Answer doors"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: reply.doors.map((d, i) => {
						const ok = d.picked !== null && d.picked === d.right;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: ok ? "nj-doorrow nj-doorrow--ok" : "nj-doorrow",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "nj-doorrow__sum",
								children: factText(d.parts, d.answer)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ok ? "✓ Shortcut!" : d.picked === null ? "No door picked" : "The long way this time" })]
						}, i);
					}) })]
				}),
				(unlocks.newLevel || unlocks.levelTomorrow || looks.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "nj-unlocks",
					role: "status",
					children: [
						unlocks.newLevel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["🗺️ ", RESULT_LINES.newLevel] }),
						unlocks.levelTomorrow && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["🌙 ", RESULT_LINES.tomorrow] }),
						looks.map((name) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["🤖 New look: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: name })] }, name))
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "nj-row nj-row--end",
					children: [
						nextOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "nj-btn nj-btn--play nj-btn--big",
							"data-key": "enter",
							onClick: () => onNext(level + 1),
							children: ["Next level: ", LEVELS[level].name]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: nextOpen ? "nj-btn" : "nj-btn nj-btn--play nj-btn--big",
							"data-key": nextOpen ? "a" : "enter",
							onClick: onAgain,
							children: "Again"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "nj-btn nj-btn--ghost",
							"data-key": "esc",
							onClick: onMap,
							children: "Map"
						})
					]
				})
			]
		})]
	});
}
//#endregion
//#region src/games/neonjump/Workshop.tsx
/**
* The Workshop (docs/NEONJUMP-PLAN.md section 3): spend bits and golden gears on looks for Bit Bot, and pick what he
* wears. Looks only: nothing here changes how he plays. The server checks every buy.
*/
var SLOTS = [
	{
		id: "visor",
		name: "Visors"
	},
	{
		id: "antenna",
		name: "Antennas"
	},
	{
		id: "trail",
		name: "Trails"
	},
	{
		id: "shell",
		name: "Shells"
	}
];
var reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Bit Bot on the Workshop's platform, wearing `wearing`, his trail streaming behind him. */
function BotPreview({ wearing, size, label, abacus }) {
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const canvas = ref.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx) return;
		const dpr = Math.min(2, window.devicePixelRatio || 1);
		const w = size * 1.5;
		const h = size;
		canvas.width = w * dpr;
		canvas.height = h * dpr;
		const still = reducedMotion();
		const fx = new Fx(still);
		const T = size / 3;
		const v = {
			x: (x) => w / 2 + x * T,
			y: (y) => h * .86 + y * T,
			T
		};
		let raf = 0;
		let last = performance.now();
		let clock = 0;
		const draw = (now) => {
			const dt = Math.min(.1, (now - last) / 1e3);
			last = now;
			const t = still ? 0 : now / 1e3;
			if (wearing.trail && !still) {
				clock += dt;
				while (clock > .04) {
					clock -= .04;
					fx.trailBit(wearing.trail, -.45, -.45 + Math.sin(t * 3) * .05, wearing.trail === "trail-rainbow" ? rainbow(t) : TRAIL[wearing.trail] ?? "#3ef0ff");
				}
				for (const p of fx.particles) p.vx -= dt * 4;
			}
			fx.update(dt, {
				x: 0,
				y: 0
			});
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			ctx.clearRect(0, 0, w, h);
			glow(ctx, "#3ef0ff", w / 2, h * .88, size * .5, .5);
			ctx.strokeStyle = "rgba(62, 240, 255, 0.8)";
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.ellipse(w / 2, h * .88, size * .42, size * .07, 0, 0, Math.PI * 2);
			ctx.stroke();
			fx.draw(ctx, v);
			const bob = still ? 0 : Math.sin(t * 3) * size * .015;
			drawBot(ctx, w / 2, h * .86 + bob, size * .74, {
				pose: "run",
				facing: 1,
				look: {
					wearing,
					time: t,
					abacus
				}
			});
			if (!still) raf = requestAnimationFrame(draw);
		};
		raf = requestAnimationFrame(draw);
		return () => cancelAnimationFrame(raf);
	}, [
		wearing.visor,
		wearing.antenna,
		wearing.trail,
		wearing.shell,
		size,
		abacus
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref,
		className: "nj-preview",
		style: {
			width: size * 1.5,
			height: size
		},
		role: "img",
		"aria-label": label
	});
}
/** A small round swatch for a look. */
function Swatch({ look }) {
	const colour = look.slot === "visor" ? VISOR[look.id] : look.slot === "shell" ? SHELL[look.id] ?? "#ff3fd8" : look.slot === "trail" ? TRAIL[look.id] : ANTENNA_COLOUR[look.id];
	const rainbowy = look.id.endsWith("rainbow");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `nj-swatch nj-swatch--${look.slot}`,
		style: { ["--nj-sw"]: rainbowy ? void 0 : colour ?? "#ffffff" },
		"data-rainbow": rainbowy || void 0,
		"aria-hidden": "true"
	});
}
function Workshop({ progress, onBack, onBuy, onWear }) {
	const [slot, setSlot] = (0, import_react.useState)("visor");
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [message, setMessage] = (0, import_react.useState)(null);
	const heading = (0, import_react.useRef)(null);
	const days = useCenturyDays();
	const abacusOpen = hasUnlock("neonjump-abacus", days ?? 0);
	const [abacusPick, setAbacusPick] = (0, import_react.useState)(abacusWorn);
	const abacus = abacusOpen && abacusPick;
	const pickAbacus = (on) => {
		setAbacusPick(on);
		setAbacusWorn(on);
		setMessage(on ? "Now wearing Abacus Bot." : "Taken off.");
	};
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	const back = screenUrl("workshop");
	const wearing = progress.wearing;
	const act = async (id, run, done) => {
		setBusy(id);
		setMessage(null);
		const err = await run();
		setMessage(err ?? done);
		setBusy(null);
	};
	const looks = LOOKS.filter((l) => l.slot === slot);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "nj-workshop",
		"aria-labelledby": "nj-ws-h",
		style: back ? { ["--nj-back"]: `url(${back})` } : void 0,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "nj-top",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "nj-top__title",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "nj-ws-h",
					className: "nj-logo",
					tabIndex: -1,
					ref: heading,
					children: "Workshop"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "nj-next",
					children: "Looks only: every Bit Bot plays the same."
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "nj-top__buttons",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "nj-wallet",
					"aria-label": `${progress.bits} bits, ${progress.gears} golden gears`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "nj-ico nj-ico--bit",
						"aria-hidden": "true"
					}), progress.bits] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "nj-ico nj-ico--gear",
						"aria-hidden": "true"
					}), progress.gears] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "nj-btn",
					"data-key": "esc",
					onClick: onBack,
					children: "Back to the map"
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "nj-ws",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "nj-ws__stage",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BotPreview, {
					wearing,
					abacus,
					size: 200,
					label: "Bit Bot wearing your looks"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "nj-ws__shop",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "nj-tabs",
						role: "tablist",
						"aria-label": "Kinds of look",
						children: SLOTS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "tab",
							"aria-selected": slot === s.id,
							className: "nj-tab",
							onClick: () => setSlot(s.id),
							children: s.name
						}, s.id))
					}),
					message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "nj-ws__msg",
						role: "status",
						children: message
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "nj-grid",
						role: "tabpanel",
						"aria-label": SLOTS.find((s) => s.id === slot)?.name,
						children: [
							(slot === "antenna" || slot === "trail") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "nj-card",
								"aria-pressed": wearing[slot] === null,
								disabled: busy !== null,
								onClick: () => void act("none", () => onWear(slot, null), "Taken off."),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "nj-swatch nj-swatch--none",
										"aria-hidden": "true",
										children: "–"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "nj-card__name",
										children: "None"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "nj-card__sub",
										children: wearing[slot] === null ? "Wearing" : "Take it off"
									})
								]
							}) }),
							slot === "shell" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: abacusOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "nj-card",
								"data-on": abacus || void 0,
								"aria-pressed": abacus,
								disabled: busy !== null,
								onClick: () => pickAbacus(!abacus),
								title: "Bit Bot as a wooden abacus with sliding beads",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "nj-swatch nj-swatch--shell",
										style: { ["--nj-sw"]: "#d9a35a" },
										"aria-hidden": "true"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "nj-card__name",
										children: "Abacus Bot"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "nj-card__sub",
										children: abacus ? "Wearing" : "Wear it"
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "nj-card",
								"data-locked": true,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "nj-swatch nj-swatch--shell",
										style: { ["--nj-sw"]: "#d9a35a" },
										"aria-hidden": "true"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "nj-card__name",
										children: "Abacus Bot"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CenturyLock, { unlock: "neonjump-abacus" })
								]
							}) }),
							looks.map((l) => {
								const owned = progress.owned.includes(l.id);
								const on = wearing[slot] === l.id || !wearing[slot] && DEFAULT_WEARING[slot] === l.id;
								const open = lookOpen(progress, l.id);
								const afford = progress.bits >= l.bits && progress.gears >= l.gears;
								const price = [l.bits ? `${l.bits} bits` : "", l.gears ? `${l.gears} gear${l.gears === 1 ? "" : "s"}` : ""].filter(Boolean).join(" + ");
								let sub;
								let click;
								if (owned) {
									sub = on ? "Wearing" : "Wear it";
									click = on ? void 0 : () => void act(l.id, () => onWear(slot, l.id), `Now wearing the ${l.name}.`);
								} else if (!open) sub = l.rule === "all-chips" ? "Find all 30 data chips" : "Gold on all 10 levels";
								else {
									sub = afford ? `Buy: ${price}` : `${price}`;
									click = afford ? () => void act(l.id, () => onBuy(l.id), `You got the ${l.name}! Tap it to wear it.`) : void 0;
								}
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "nj-card",
									"data-locked": !owned && (!open || !afford) || void 0,
									"data-on": on || void 0,
									"aria-pressed": owned ? on : void 0,
									"aria-disabled": !click || void 0,
									disabled: busy !== null && busy !== l.id,
									onClick: click,
									title: l.look,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Swatch, { look: l }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "nj-card__name",
											children: l.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "nj-card__sub",
											children: busy === l.id ? "…" : sub
										})
									]
								}) }, l.id);
							})
						]
					})
				]
			})]
		})]
	});
}
//#endregion
//#region src/games/neonjump/voiceLines.ts
/**
* Every line Bella says in Neon Jump (a clip each: public/voice/neonjump/<slug>.mp3, recorded by
* `python3 -I scripts/voice-clips.py neonjump`). Built from words.ts, the same words the screens show.
*/
function allVoiceLines() {
	const lines = [
		...Object.values(PIXEL),
		...Object.values(SHORT),
		...Object.values(BOSS_NAMES),
		...LEVELS.map((l) => l.name),
		...LEVELS.map((l) => l.newThing),
		...Object.values(MEDAL_LINE),
		...Object.values(RESULT_LINES),
		...howToPlay().map((h) => h.text),
		...nextStepLines()
	];
	return [...new Set(lines)];
}
var said = null;
/** The line itself if Bella has a clip for it, otherwise null (so changing numbers and questions are never read). */
function voiceLine(text) {
	said ??= new Set(allVoiceLines());
	return said.has(text) ? text : null;
}
//#endregion
//#region src/games/neonjump/NeonJumpGame.tsx
/**
* Neon Jump: the map, the Workshop, How to play, the run and the results (docs/NEONJUMP-PLAN.md). Everything sits in one
* full-window layer (`.nj-window`) over the hub. The game only talks to the backend it is given: the school's server in
* the hub, the trial one in the preview.
*/
var GENTLE_KEY = "neonjump-gentle";
var readGentle = () => {
	try {
		return localStorage.getItem(GENTLE_KEY) === "1";
	} catch {
		return false;
	}
};
/**
* Which first-time tips a pupil has had, from what they have done (the server keeps no separate list for Neon Jump):
* finishing level 2 means drones were met, level 3 the doors, level 5 a boss.
*/
var seenFrom = (p) => [
	...levelRecord(p, "2").finishes > 0 ? ["drone"] : [],
	...levelRecord(p, "3").finishes > 0 ? ["door"] : [],
	...levelRecord(p, "5").finishes > 0 ? ["boss"] : []
];
function NeonJumpGame({ backend, extra, onServer = false, autoplay }) {
	const [screen, setScreen] = (0, import_react.useState)("map");
	const rootRef = (0, import_react.useRef)(null);
	useGameKeys(rootRef, screen !== "play");
	const [loaded, setLoaded] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const [gentle, setGentle] = (0, import_react.useState)(readGentle);
	const [run, setRun] = (0, import_react.useState)(null);
	const [level, setLevel] = (0, import_react.useState)(1);
	const [guide, setGuide] = (0, import_react.useState)(false);
	const [firstTime, setFirstTime] = (0, import_react.useState)(false);
	const [reply, setReply] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const voice = useReadAloud({ defaultOn: true });
	const talk = (0, import_react.useCallback)((text) => {
		const line = voiceLine(text);
		if (voice.on && line) speak(line, VOICE_FOLDER);
	}, [voice.on]);
	(0, import_react.useEffect)(() => stopSpeaking, []);
	const reload = (0, import_react.useCallback)(() => {
		setFailed(false);
		backend.load().then(setLoaded, () => setFailed(true));
	}, [backend]);
	(0, import_react.useEffect)(reload, [reload]);
	const initialSeen = (0, import_react.useMemo)(() => loaded ? seenFrom(loaded.progress) : [], [loaded === null]);
	const tips = useSeenKinds(initialSeen, () => Promise.resolve());
	const setProgress = (progress) => setLoaded((l) => l ? {
		...l,
		progress
	} : l);
	const chooseGentle = (on) => {
		setGentle(on);
		try {
			localStorage.setItem(GENTLE_KEY, on ? "1" : "0");
		} catch {}
	};
	const begin = async (n, replayGuide = false) => {
		setBusy(true);
		setError(null);
		try {
			const def = levelByN(n) ?? LEVELS[0];
			const r = await backend.start(def.id, gentle);
			const p = loaded?.progress;
			const finishes = p ? levelRecord(p, def.id).finishes : 0;
			setGuide(n === 1 && (replayGuide || !p?.guideDone && finishes === 0));
			setFirstTime(finishes === 0);
			setRun(r);
			setLoaded((l) => l && l.goesLeft !== null ? {
				...l,
				goesLeft: Math.max(0, l.goesLeft - 1)
			} : l);
			setLevel(n);
			setScreen("play");
		} catch (e) {
			setError(e instanceof NeonJumpError ? e.message : "Couldn’t start that level. Please try again.");
			setScreen("map");
		}
		setBusy(false);
	};
	const guideDone = () => {
		backend.guideDone().then(setProgress, () => void 0);
	};
	const workshop = async (act) => {
		try {
			setProgress(await act());
			return null;
		} catch (e) {
			return e instanceof NeonJumpError ? e.message : "That didn’t work. Please try again.";
		}
	};
	if (failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, {
		rootRef,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "nj-root nj-root--text",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "nj-error",
				role: "alert",
				children: "Neon Jump couldn’t load."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "nj-row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "nj-btn nj-btn--play",
					"data-key": "enter",
					onClick: reload,
					children: "Try again"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})]
			})]
		})
	});
	if (!loaded) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, {
		rootRef,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "nj-root nj-root--text",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "nj-loading",
				role: "status",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "nj-loading__bot",
					"aria-hidden": "true"
				}), "Powering up Neon Jump…"]
			})
		})
	});
	if (!loaded.enabled) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, {
		rootRef,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "nj-root nj-root--text",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "nj-error",
				role: "status",
				children: "Neon Jump isn’t switched on for your class yet."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, {
		rootRef,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "nj-root",
			"data-screen": screen,
			children: [
				screen === "map" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapScreen, {
					loaded,
					gentle,
					onGentle: chooseGentle,
					onPlay: (n) => void begin(n),
					busy,
					error,
					onWorkshop: () => setScreen("workshop"),
					onHowTo: () => setScreen("howto"),
					voice,
					talk
				}), extra?.({ reload })] }),
				screen === "workshop" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Workshop, {
					progress: loaded.progress,
					onBack: () => setScreen("map"),
					onBuy: (id) => workshop(() => backend.buy(id)),
					onWear: (slot, id) => workshop(() => backend.wear(slot, id))
				}),
				screen === "howto" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlay, {
					onBack: () => setScreen("map"),
					onReplayGuide: () => void begin(1, true),
					busy,
					talk
				}),
				screen === "play" && run && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayScreen, {
					backend,
					start: run,
					progress: loaded.progress,
					guide,
					firstTime,
					talk,
					seen: tips.has,
					markSeen: tips.mark,
					onGuideDone: guideDone,
					autoplay: autoplay?.(run.level, run.gentle)?.masks,
					speed: autoplay?.(run.level, run.gentle)?.speed,
					onLeave: () => {
						setRun(null);
						setScreen("map");
						reload();
					},
					onFinished: (r, doorRight) => {
						setReply({
							reply: r,
							doorRight
						});
						if (r) setLoaded((l) => l ? {
							...l,
							progress: r.progress
						} : l);
						setScreen("results");
					}
				}, run.seed),
				screen === "results" && reply && run && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResultsScreen, {
					reply: reply.reply,
					level,
					gentle: run.gentle,
					maths: run.maths,
					today: loaded.today,
					unlimited: loaded.unlimited,
					double: loaded.double === true,
					talk,
					onNext: (n) => void begin(n),
					onAgain: () => void begin(level),
					onMap: () => {
						setScreen("map");
						reload();
					}
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: ["neonjump"],
					watch: reply?.reply ?? null,
					off: !onServer
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["neonjump"],
					watch: reply?.reply ?? null,
					off: !onServer
				})
			]
		})
	});
}
/** Neon Jump covers the whole window, over the hub's bar (docs/game-guide/3-files-and-clashes.md "Full window"). */
function Window({ children, rootRef }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "nj-window",
		ref: rootRef,
		children
	});
}
//#endregion
//#region src/games/neonjump/NeonJumpPlay.tsx
/**
* Neon Jump in the hub, on the school's `neonjump` server function (src/data/neonjump.ts). The preview plays the same
* screens on the browser-only trial backend instead (./trial.ts).
*/
function NeonJumpPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NeonJumpGame, {
		backend: liveNeonJump,
		onServer: true
	});
}
//#endregion
export { NeonJumpPlay };

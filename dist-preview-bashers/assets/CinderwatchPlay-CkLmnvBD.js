import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { hu as landByN, mu as POINTS, pu as LANDS } from "./registry-CrLE76EO.js";
import { t as askGameFunction } from "./gameFunction-CDIvCaCG.js";
import { a as turnsToday } from "./unlimited-D6gB6xjU.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
//#region shared/cinderwatch/progress.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* A pupil's Cinderwatch progress as cinderwatch_saves.progress keeps it, and the pure rules on it: which lands are open, what a
* finished battle adds, and the next-step line. The migration's counts read these same field names.
*/
var landsWon = (p) => LANDS.filter((l) => (p.lands[String(l.n)]?.wins ?? 0) > 0).length;
/** Land 1 is always open; each next land opens the NZ day after the one before it is first won (one new land a day).
* `today` is the NZ day (YYYY-MM-DD). */
/** Lands first won today. */
var newToday = (p, today) => Object.values(p.lands).filter((r) => r.wonOn === today).length;
/** Land 1 is always open; each next land opens the NZ day after the one before it is first won (one new land a day).
* `today` is the NZ day (YYYY-MM-DD). The teacher's "Unlimited today" opens it straight away; a Century Chest Double Turns
* Day (`double`) lets two new lands open today. A land once won stays open. */
var landOpen = (p, n, today, unlimited = false, double = false) => {
	if (!landByN(n)) return false;
	if (n === 1 || (p.lands[String(n)]?.wins ?? 0) > 0) return true;
	const before = p.lands[String(n - 1)];
	if (!before || before.wins === 0) return false;
	return unlimited || !before.wonOn || before.wonOn < today || newToday(p, today) < turnsToday(1, double);
};
/** Is land n waiting for tomorrow (the land before it is won, but today's new land is used)? */
var opensTomorrow = (p, n, today, unlimited = false, double = false) => !!landByN(n) && n > 1 && (p.lands[String(n - 1)]?.wins ?? 0) > 0 && !landOpen(p, n, today, unlimited, double);
/** The furthest open land. */
var furthestOpen = (p, today, unlimited = false, double = false) => LANDS.filter((l) => landOpen(p, l.n, today, unlimited, double)).reduce((m, l) => Math.max(m, l.n), 1);
//#endregion
//#region src/games/cinderwatch/art/land-amber-800.webp?url
var land_amber_800_default = new URL("land-amber-800-CPIqI4ng.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-amber.webp?url
var land_amber_default = new URL("land-amber-MDi-Qnje.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-ashen-800.webp?url
var land_ashen_800_default = new URL("land-ashen-800-IieqF9VA.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-ashen.webp?url
var land_ashen_default = new URL("land-ashen-C1gw2u3N.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-blossom-800.webp?url
var land_blossom_800_default = new URL("land-blossom-800-DVPJDSqL.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-blossom.webp?url
var land_blossom_default = new URL("land-blossom-VE9gYSs9.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-canyon-800.webp?url
var land_canyon_800_default = new URL("land-canyon-800-DnIW3Diz.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-canyon.webp?url
var land_canyon_default = new URL("land-canyon-DbmbDhaS.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-crown-800.webp?url
var land_crown_800_default = new URL("land-crown-800-CNtS_9ix.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-crown.webp?url
var land_crown_default = new URL("land-crown-6fAZ_JYA.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-crystal-800.webp?url
var land_crystal_800_default = new URL("land-crystal-800-Bsk47iJS.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-crystal.webp?url
var land_crystal_default = new URL("land-crystal-BoGCO3h7.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-downs-800.webp?url
var land_downs_800_default = new URL("land-downs-800-BJaqzI3F.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-downs.webp?url
var land_downs_default = new URL("land-downs-BkOx6_VS.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-dunes-800.webp?url
var land_dunes_800_default = new URL("land-dunes-800-XdCpBZ7y.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-dunes.webp?url
var land_dunes_default = new URL("land-dunes-D7IXY5mn.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-ember-800.webp?url
var land_ember_800_default = new URL("land-ember-800-m8PuJBCz.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-ember.webp?url
var land_ember_default = new URL("land-ember-DqHctaTS.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-fen-800.webp?url
var land_fen_800_default = new URL("land-fen-800-Dnsa9UpP.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-fen.webp?url
var land_fen_default = new URL("land-fen-DSVDtDOO.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-frost-800.webp?url
var land_frost_800_default = new URL("land-frost-800-UYGb8_W-.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-frost.webp?url
var land_frost_default = new URL("land-frost-fsXOnIrN.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-glacier-800.webp?url
var land_glacier_800_default = new URL("land-glacier-800-DTfCGqKe.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-glacier.webp?url
var land_glacier_default = new URL("land-glacier-Cu2euJc-.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-gloop-800.webp?url
var land_gloop_800_default = new URL("land-gloop-800-CZSIRwXA.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-gloop.webp?url
var land_gloop_default = new URL("land-gloop-BoLm8DLz.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-glow-800.webp?url
var land_glow_800_default = new URL("land-glow-800-ByGnDQJ9.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-glow.webp?url
var land_glow_default = new URL("land-glow-DW_bwQk9.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-moor-800.webp?url
var land_moor_800_default = new URL("land-moor-800-DieMuLOS.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-moor.webp?url
var land_moor_default = new URL("land-moor-BOA8yAvb.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-moss-800.webp?url
var land_moss_800_default = new URL("land-moss-800-DYPY3ID3.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-moss.webp?url
var land_moss_default = new URL("land-moss-ufCkMVIk.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-rift-800.webp?url
var land_rift_800_default = new URL("land-rift-800-DOZcQQJO.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-rift.webp?url
var land_rift_default = new URL("land-rift-DCXa34KS.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-savanna-800.webp?url
var land_savanna_800_default = new URL("land-savanna-800-Cy9XKD3J.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-savanna.webp?url
var land_savanna_default = new URL("land-savanna-Ig05Dq2i.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-star-800.webp?url
var land_star_800_default = new URL("land-star-800-yD6REPy0.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-star.webp?url
var land_star_default = new URL("land-star-B_rdDci1.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-storm-800.webp?url
var land_storm_800_default = new URL("land-storm-800-9B825IOH.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/land-storm.webp?url
var land_storm_default = new URL("land-storm-CDjPDnHK.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/map-800.webp?url
var map_800_default = new URL("map-800-CCvqxrQh.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art/map.webp?url
var map_default = new URL("map-D2SE6YsN.webp", import.meta.url).href;
//#endregion
//#region src/games/cinderwatch/art.ts
var FILES = /* #__PURE__ */ Object.assign({
	"./art/land-amber-800.webp": land_amber_800_default,
	"./art/land-amber.webp": land_amber_default,
	"./art/land-ashen-800.webp": land_ashen_800_default,
	"./art/land-ashen.webp": land_ashen_default,
	"./art/land-blossom-800.webp": land_blossom_800_default,
	"./art/land-blossom.webp": land_blossom_default,
	"./art/land-canyon-800.webp": land_canyon_800_default,
	"./art/land-canyon.webp": land_canyon_default,
	"./art/land-crown-800.webp": land_crown_800_default,
	"./art/land-crown.webp": land_crown_default,
	"./art/land-crystal-800.webp": land_crystal_800_default,
	"./art/land-crystal.webp": land_crystal_default,
	"./art/land-downs-800.webp": land_downs_800_default,
	"./art/land-downs.webp": land_downs_default,
	"./art/land-dunes-800.webp": land_dunes_800_default,
	"./art/land-dunes.webp": land_dunes_default,
	"./art/land-ember-800.webp": land_ember_800_default,
	"./art/land-ember.webp": land_ember_default,
	"./art/land-fen-800.webp": land_fen_800_default,
	"./art/land-fen.webp": land_fen_default,
	"./art/land-frost-800.webp": land_frost_800_default,
	"./art/land-frost.webp": land_frost_default,
	"./art/land-glacier-800.webp": land_glacier_800_default,
	"./art/land-glacier.webp": land_glacier_default,
	"./art/land-gloop-800.webp": land_gloop_800_default,
	"./art/land-gloop.webp": land_gloop_default,
	"./art/land-glow-800.webp": land_glow_800_default,
	"./art/land-glow.webp": land_glow_default,
	"./art/land-moor-800.webp": land_moor_800_default,
	"./art/land-moor.webp": land_moor_default,
	"./art/land-moss-800.webp": land_moss_800_default,
	"./art/land-moss.webp": land_moss_default,
	"./art/land-rift-800.webp": land_rift_800_default,
	"./art/land-rift.webp": land_rift_default,
	"./art/land-savanna-800.webp": land_savanna_800_default,
	"./art/land-savanna.webp": land_savanna_default,
	"./art/land-star-800.webp": land_star_800_default,
	"./art/land-star.webp": land_star_default,
	"./art/land-storm-800.webp": land_storm_800_default,
	"./art/land-storm.webp": land_storm_default,
	"./art/map-800.webp": map_800_default,
	"./art/map.webp": map_default
});
var artUrl = (name) => FILES[`./art/${name}.webp`];
/** Two colours per land, for the card when its picture isn't painted yet. */
var LAND_COLOURS = {
	ashen: ["#3b3550", "#1a1724"],
	frost: ["#7fa6c9", "#2b3f5c"],
	fen: ["#3f6b45", "#16261b"],
	ember: ["#b4471e", "#3a120a"],
	dunes: ["#d29a55", "#5a3320"],
	moss: ["#5c8a34", "#1e3016"],
	amber: ["#e08a24", "#4a2410"],
	crystal: ["#b8a0e8", "#3a2e5a"],
	glow: ["#3ab0c8", "#0e1e2a"],
	canyon: ["#c0603c", "#4a1e12"],
	glacier: ["#a0d0ff", "#2a4a70"],
	rift: ["#9a50d0", "#1a1028"],
	downs: ["#7ab040", "#2a4a1a"],
	moor: ["#4aa090", "#142420"],
	savanna: ["#e0c060", "#6a4a1e"],
	blossom: ["#ffa8cc", "#5a2a40"],
	storm: ["#8090a8", "#20242e"],
	gloop: ["#a0d030", "#243010"],
	star: ["#7a70e0", "#141030"],
	crown: ["#ffb040", "#4a1408"]
};
//#endregion
//#region src/games/cinderwatch/backend.ts
/**
* What Cinderwatch's screens ask of the `cinderwatch` server function, exactly as shared/cinderwatch/server.ts reads them
* (`body.type`). Nothing that counts is decided here: the server marks every answer and checks every finished battle.
*/
var CinderwatchError = class extends Error {
	code;
	constructor(message, code) {
		super(message);
		this.code = code;
	}
};
async function ask(body) {
	const r = await askGameFunction("cinderwatch", body, "Cinderwatch couldn’t be reached. Check the internet and try again.");
	if (r.status === 200) return r.body;
	throw new CinderwatchError(typeof r.body.error === "string" ? r.body.error : "Something went wrong. Please try again soon.", typeof r.body.code === "string" ? r.body.code : void 0);
}
var cinderwatchServer = {
	load: async () => await ask({ type: "load" }),
	start: async (land) => await ask({
		type: "start",
		land
	}),
	answer: async (seed, slot, value, ms) => await ask({
		type: "answer",
		seed,
		slot,
		value,
		ms
	}),
	/** Null: the server couldn't check the battle (it isn't saved). */
	finish: async (seed, end) => {
		try {
			return await ask({
				type: "finish",
				seed,
				...end
			});
		} catch (e) {
			if (e instanceof CinderwatchError && (e.code === "not-done" || e.code === "too-fast" || e.code === "bad" || e.code === "ended")) return null;
			throw e;
		}
	},
	guideDone: async () => (await ask({ type: "guide" })).progress
};
//#endregion
//#region src/games/cinderwatch/words.ts
/**
* Every fixed line Cinderwatch shows and Bella can say: the guide, How to play (numbers from shared/cinderwatch/config.ts), the
* land lines and the results. The screens use these words and voiceLines.ts builds the clip list from them, so text and
* clips can't drift. Maths questions and changing numbers are never read aloud.
*/
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/cinderwatch/";
/** The guided first battle, one line at a time (CinderwatchGame's guide steps). */
var GUIDE = {
	flag: "Monsters are coming for the beacon! Tap a glowing flag on the ground to build a tower.",
	pick: "Pick a tower. The archer tower is a good first one.",
	answer: "Answer the question to build your tower. The battle waits for you.",
	built: "Your tower shoots by itself! Build more towers as you earn gold.",
	wrong: "Not quite. Your gold is safe. Tap the flag and try another question.",
	upgrade: "Tip: tap a tower you have built to make it stronger.",
	boss: "The boss is coming! Keep building and upgrading."
};
var SHORT = {
	ask: "Answer to build",
	askUp: "Answer to upgrade",
	noteBuild: "A right answer builds it. A wrong answer keeps your gold.",
	right: "Built!",
	rightUp: "Upgraded!",
	wrongLine: "No tower this time. Your gold is safe.",
	pick: "Pick a land",
	locked: "Win the land before this one to open it.",
	tomorrow: "Opens tomorrow. One new land each day."
};
var RESULT_LINES = {
	won: "You saved the beacon!",
	lost: "The beacon went out.",
	lostCheer: "Build towers near the start of the road, and upgrade the busy ones. You can do it!",
	firstWin: "Tomorrow a new land opens:",
	openNow: "A new land is open!",
	allLands: "You have won every land!",
	notSaved: "That battle couldn’t be saved. Play again to try for points."
};
function landLine(n) {
	const land = LANDS[n - 1];
	return land ? `${land.name}. ${land.blurb} The boss is ${land.boss}.` : "";
}
function howToPlay() {
	return [
		{
			title: "Guard the beacon",
			text: `Monsters walk along the road to the beacon. Each one that gets there puts out a flame. You have 20 flames.`
		},
		{
			title: "Build towers with maths",
			text: "Tap a glowing flag, pick a tower, and answer one question. A right answer builds it. A wrong answer keeps your gold, so you can try again."
		},
		{
			title: "Four towers",
			text: "Archer towers shoot far and hit flying monsters. Bombards blast groups. Storm spires zap with lightning. Guard posts send soldiers to block the road."
		},
		{
			title: "Upgrade",
			text: "Tap a tower you have built to make it stronger. That takes a right answer too. You can also sell a tower to get some gold back."
		},
		{
			title: "Five waves, then a boss",
			text: `Each battle has 5 waves. The boss comes on the last one. Beat it to win the land and open the next one.`
		},
		{
			title: "Win",
			text: `You need at least 2 towers to win, so get your answers right!`
		},
		{
			title: "Points",
			text: `${POINTS.wave} point for each wave you survive, ${POINTS.win} more for beating the boss, and ${POINTS.firstWin} more the first time you win a land. Your first 8 battles each day earn points.`
		},
		{
			title: "Buttons",
			text: "Pause, speed and sound are at the bottom. Drag to move around, and pinch or use plus and minus to zoom. The Map button takes you back."
		}
	];
}
//#endregion
//#region src/games/cinderwatch/HowToPlay.tsx
var import_jsx_runtime = require_jsx_runtime();
/** How to play, every number from shared/cinderwatch/config.ts. Each card can be read aloud. */
function HowToPlay({ onClose }) {
	const head = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => head.current?.focus(), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cw-sheet",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "cw-howto-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cw-sheet__box",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "cw-howto-title",
					ref: head,
					tabIndex: -1,
					children: "How to play Cinderwatch"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "cw-howto",
					children: howToPlay().map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: h.title }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: h.text }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "cw-btn cw-btn--small cw-btn--ghost",
							onClick: () => speak(h.text, VOICE_FOLDER),
							"aria-label": `Hear: ${h.title}`,
							children: "🔈 Hear it"
						})
					] }, h.title))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "cw-btn cw-btn--play",
					onClick: onClose,
					children: "Got it"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "cw-credit",
					children: "Cinderwatch is an open-source game by kevintngo (MIT licence), changed for our school."
				})
			]
		})
	});
}
//#endregion
//#region src/games/cinderwatch/HubButtons.tsx
/** Cinderwatch covers the whole window, so the way back to the hub and the sound switch sit on its own screens. */
function HubButtons() {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "cw-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "cw-btn cw-btn--ghost",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), " Hub"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "cw-btn cw-btn--ghost",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "cw-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "cw-btn cw-btn--ghost" })
		]
	});
}
//#endregion
//#region src/games/cinderwatch/CinderwatchGame.tsx
/**
* Cinderwatch in the hub (docs/CINDERWATCH-PLAN.md): the land map, a battle, and the results. The 3D battle is the original
* Cinderwatch (MIT, by kevintngo), built into public/cinderwatch/ by scripts/cinderwatch-engine.mjs and shown in a full-window
* frame. The frame asks this page for a question before every build or upgrade (a `cw: 'ask'` message); this page asks the
* server's question for that slot with the shared QuestionModal and tells the frame whether to build. The server marks every
* answer and checks the finished battle.
*/
var factText = (parts, answer) => {
	if (!Number.isFinite(answer)) return "";
	return parts.some((p) => p.includes("?")) ? parts.map((p) => p.replace("?", String(answer))).join(" ") : `${parts.join(" ")} = ${answer}`;
};
var engineUrl = (battle, land) => `./cinderwatch/index.html#seed=${Number(battle.seed.slice(-6)) || 1}&biome=${land.key}&level=${land.level}`;
function CinderwatchGame({ server = cinderwatchServer }) {
	const [load, setLoad] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [howTo, setHowTo] = (0, import_react.useState)(false);
	const [battle, setBattle] = (0, import_react.useState)(null);
	const [starting, setStarting] = (0, import_react.useState)(false);
	const refresh = (0, import_react.useCallback)(() => {
		setError(null);
		server.load().then(setLoad, (e) => setError(e instanceof Error ? e.message : "Cinderwatch couldn’t be reached."));
	}, [server]);
	(0, import_react.useEffect)(refresh, [refresh]);
	const startLand = async (land) => {
		setStarting(true);
		setError(null);
		try {
			setBattle({
				start: await server.start(land.n),
				land
			});
		} catch (e) {
			setError(e instanceof Error ? e.message : "That didn’t work. Try again.");
		} finally {
			setStarting(false);
		}
	};
	if (battle) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Battle, {
		server,
		start: battle.start,
		land: battle.land,
		onMap: (progress) => {
			setBattle(null);
			if (progress) setLoad((l) => l ? {
				...l,
				progress
			} : l);
			refresh();
		},
		onAgain: (land) => {
			setBattle(null);
			startLand(land);
		}
	}, battle.start.seed);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cw-window",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapScreen, {
			load,
			error,
			starting,
			onPlay: startLand,
			onHowTo: () => setHowTo(true),
			onRetry: refresh
		}), howTo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlay, { onClose: () => setHowTo(false) })]
	});
}
function MapScreen({ load, error, starting, onPlay, onHowTo, onRetry }) {
	const head = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => head.current?.focus(), []);
	const back = artUrl("map");
	const p = load?.progress;
	const furthest = p && load ? furthestOpen(p, load.today, load.unlimited, load.double) : 1;
	(0, import_react.useEffect)(() => {
		if (furthest > 3) document.getElementById(`cw-land-${furthest}`)?.scrollIntoView({ block: "center" });
	}, [furthest]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cw-map",
		style: back ? { backgroundImage: `url(${back})` } : void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "cw-map__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					ref: head,
					tabIndex: -1,
					className: "cw-title",
					children: "Cinderwatch"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "cw-error",
				role: "alert",
				children: [
					error,
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cw-btn cw-btn--small",
						onClick: onRetry,
						children: "Try again"
					})
				]
			}),
			load && !load.enabled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cw-error",
				children: "Cinderwatch isn’t switched on for your class yet."
			}),
			load && p && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "cw-next",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: load.nextStep }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cw-btn cw-btn--small cw-btn--ghost",
						onClick: () => speak(load.nextStep, "voice/cinderwatch/"),
						"aria-label": "Hear it",
						children: "🔈"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "cw-lands",
					"aria-label": SHORT.pick,
					children: LANDS.map((land) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LandCard, {
						land,
						progress: p,
						today: load.today,
						unlimited: load.unlimited,
						double: load.double,
						disabled: starting || !load.enabled,
						onPlay: () => onPlay(land)
					}, land.n))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "cw-map__foot",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cw-btn cw-btn--ghost",
						onClick: onHowTo,
						children: "How to play"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "cw-stats",
						children: [
							landsWon(p),
							" of ",
							LANDS.length,
							" lands won · ",
							p.battles,
							" battles · ",
							p.slain,
							" monsters stopped",
							load.pointBattlesLeft === 0 ? " · no more points today" : ""
						]
					})]
				})
			] }),
			!load && !error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "cw-next",
				children: "Lighting the beacon…"
			})
		]
	});
}
function LandCard({ land, progress, today, unlimited, double, disabled, onPlay }) {
	const open = landOpen(progress, land.n, today, unlimited, double);
	const soon = !open && opensTomorrow(progress, land.n, today, unlimited, double);
	const rec = progress.lands[String(land.n)];
	const pic = artUrl(`land-${land.key}`);
	const [a, b] = LAND_COLOURS[land.key];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		id: `cw-land-${land.n}`,
		className: `cw-land${open ? "" : " cw-land--locked"}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "cw-land__pic",
			style: { backgroundImage: pic ? `url(${pic})` : `linear-gradient(160deg, ${a}, ${b})` },
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cw-land__body",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", { children: [
					land.n,
					". ",
					land.name
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: land.blurb }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "cw-land__rec",
					children: rec?.wins ? `Won ✓ · best: ${rec.bestFlames} of 20 flames left` : rec ? `Best: ${rec.best} of 5 waves` : open ? `Boss: ${land.boss}` : soon ? SHORT.tomorrow : SHORT.locked
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "cw-land__btns",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cw-btn cw-btn--play",
						disabled: !open || disabled,
						onClick: onPlay,
						children: open ? rec?.wins ? "Play again" : "Play" : "🔒 Locked"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cw-btn cw-btn--small cw-btn--ghost",
						onClick: () => speak(landLine(land.n), VOICE_FOLDER),
						"aria-label": `Hear about ${land.name}`,
						children: "🔈"
					})]
				})
			]
		})]
	});
}
function Battle({ server, start, land, onMap, onAgain }) {
	const frame = (0, import_react.useRef)(null);
	const slot = (0, import_react.useRef)(0);
	const ended = (0, import_react.useRef)(false);
	const [asking, setAsking] = (0, import_react.useState)(null);
	const [end, setEnd] = (0, import_react.useState)(null);
	const [leaving, setLeaving] = (0, import_react.useState)(false);
	const [guide, setGuide] = (0, import_react.useState)(start.firstBattle ? "flag" : null);
	const guideOn = (0, import_react.useRef)(start.firstBattle);
	const seenUpgradeTip = (0, import_react.useRef)(false);
	const { soundOn } = useSound();
	const post = (0, import_react.useCallback)((msg) => {
		frame.current?.contentWindow?.postMessage(msg, window.location.origin);
	}, []);
	const say = (0, import_react.useCallback)((step) => {
		if (!guideOn.current) return;
		setGuide(step);
		if (step) speak(GUIDE[step], VOICE_FOLDER);
	}, []);
	(0, import_react.useEffect)(() => {
		post({
			cw: "mute",
			on: !soundOn
		});
	}, [soundOn, post]);
	(0, import_react.useEffect)(() => () => stopSpeaking(), []);
	(0, import_react.useEffect)(() => {
		const onMessage = (e) => {
			if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
			const d = e.data;
			if (!d || typeof d.cw !== "string") return;
			if (d.cw === "ready") {
				post({
					cw: "mute",
					on: !soundOn
				});
				if (guideOn.current) say("flag");
			} else if (d.cw === "ask" && typeof d.id === "number") {
				const n = slot.current;
				if (n >= start.questions.length) {
					post({
						cw: "answer",
						id: d.id,
						ok: true
					});
					return;
				}
				slot.current = n + 1;
				frame.current?.blur();
				window.focus();
				setAsking({
					id: d.id,
					what: d.what === "upgrade" ? "upgrade" : "build",
					name: typeof d.name === "string" ? d.name : "tower",
					slot: n
				});
				if (guideOn.current) say("answer");
			} else if (d.cw === "wave" && typeof d.k === "number") {
				if (d.k === 2 && !seenUpgradeTip.current) {
					seenUpgradeTip.current = true;
					say("upgrade");
				}
				if (d.k === 5) say("boss");
			} else if (d.cw === "end" && !ended.current) {
				ended.current = true;
				const msg = {
					won: d.won === true,
					waves: Number(d.waves) || 0,
					lives: Number(d.lives) || 0,
					slain: Number(d.slain) || 0
				};
				setGuide(null);
				setEnd({
					msg,
					reply: "saving"
				});
				speak(msg.won ? RESULT_LINES.won : RESULT_LINES.lost, VOICE_FOLDER);
				const finish = {
					won: msg.won,
					waves: msg.won ? 5 : Math.min(4, Math.max(0, Math.floor(msg.waves))),
					flames: msg.won ? Math.min(20, Math.max(1, Math.floor(msg.lives))) : 0,
					slain: Math.max(0, Math.floor(msg.slain))
				};
				server.finish(start.seed, finish).then((reply) => setEnd({
					msg,
					reply
				}), () => setEnd({
					msg,
					reply: null
				}));
			} else if (d.cw === "leave") {
				post({
					cw: "pause",
					on: true
				});
				setLeaving(true);
			}
		};
		window.addEventListener("message", onMessage);
		return () => window.removeEventListener("message", onMessage);
	}, [
		post,
		say,
		server,
		soundOn,
		start
	]);
	const reply = end && end.reply !== "saving" ? end.reply : null;
	const nextLand = reply?.opened ? LANDS[reply.opened - 1] : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cw-window cw-window--battle",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
				ref: frame,
				className: "cw-frame",
				title: `Cinderwatch battle in ${land.name}`,
				src: engineUrl(start, land),
				allow: "autoplay"
			}),
			guide && !asking && !end && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cw-guide",
				role: "status",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: GUIDE[guide] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "cw-btn cw-btn--small cw-btn--ghost",
					onClick: () => {
						guideOn.current = false;
						setGuide(null);
						server.guideDone().catch(() => {});
					},
					children: "Hide tips"
				})]
			}),
			asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: {
					id: asking.slot,
					...pick(start.questions[asking.slot])
				},
				title: asking.what === "upgrade" ? `${SHORT.askUp}: ${asking.name}` : `${SHORT.ask}: ${asking.name}`,
				note: SHORT.noteBuild,
				spot: "cinderwatch",
				onClose: () => {
					post({
						cw: "answer",
						id: asking.id,
						ok: false
					});
					setAsking(null);
				},
				closeLabel: "Not now",
				onSubmit: async (value, ms) => {
					try {
						const r = await server.answer(start.seed, asking.slot, value, ms);
						return {
							correct: r.correct,
							fact: factText(start.questions[asking.slot].parts, r.answer),
							boxBefore: 0,
							boxAfter: 0,
							answer: r.answer,
							...r.correct ? { reward: asking.what === "upgrade" ? SHORT.rightUp : SHORT.right } : {}
						};
					} catch (e) {
						return {
							correct: false,
							fact: e instanceof CinderwatchError ? e.message : "",
							boxBefore: 0,
							boxAfter: 0
						};
					}
				},
				onDone: (res) => {
					post({
						cw: "answer",
						id: asking.id,
						ok: res.correct
					});
					setAsking(null);
					frame.current?.focus();
					say(res.correct ? "built" : "wrong");
				}
			}),
			leaving && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cw-sheet",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": "cw-leave",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "cw-sheet__box cw-sheet__box--small",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "cw-leave",
							children: "Leave this battle?"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "It won’t be saved, so it earns no points." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "cw-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "cw-btn cw-btn--play",
								onClick: () => {
									setLeaving(false);
									post({
										cw: "pause",
										on: false
									});
								},
								children: "Keep playing"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "cw-btn cw-btn--ghost",
								onClick: () => onMap(),
								children: "Back to the map"
							})]
						})
					]
				})
			}),
			end && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cw-results",
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": "cw-results-title",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "cw-results__box",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "cw-results-title",
							children: end.msg.won ? RESULT_LINES.won : RESULT_LINES.lost
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "cw-results__list",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									"🌊 ",
									end.msg.won ? 5 : Math.min(4, end.msg.waves),
									" of ",
									5,
									" waves"
								] }),
								end.msg.won && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									"🔥 ",
									end.msg.lives,
									" of ",
									20,
									" flames left"
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									"⚔️ ",
									end.msg.slain,
									" monsters stopped"
								] }),
								reply && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									"🏰 ",
									reply.right,
									" towers built or upgraded"
								] }),
								reply && reply.points > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									"⭐ +",
									reply.points,
									" points"
								] })
							]
						}),
						end.reply === "saving" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Saving…" }),
						end.reply === null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: RESULT_LINES.notSaved }),
						!end.msg.won && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: RESULT_LINES.lostCheer }),
						reply?.opened && nextLand && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "cw-results__new",
							children: [
								reply.nextOpen ? RESULT_LINES.openNow : RESULT_LINES.firstWin,
								" ",
								nextLand.name
							]
						}),
						reply?.firstWin && !reply.opened && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "cw-results__new",
							children: RESULT_LINES.allLands
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
							games: ["cinderwatch"],
							watch: reply
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
							games: ["cinderwatch"],
							watch: reply
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "cw-row",
							children: [
								nextLand && reply?.nextOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "cw-btn cw-btn--play",
									onClick: () => onAgain(nextLand),
									children: ["On to ", nextLand.name]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: nextLand && reply?.nextOpen ? "cw-btn cw-btn--ghost" : "cw-btn cw-btn--play",
									disabled: end.reply === "saving",
									onClick: () => onAgain(land),
									children: [
										"Play ",
										land.name,
										" again"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "cw-btn cw-btn--ghost",
									disabled: end.reply === "saving",
									onClick: () => onMap(reply?.progress),
									children: "Map"
								})
							]
						})
					]
				})
			})
		]
	});
}
/** What the question box shows (the server keeps the answer). */
function pick(q) {
	return {
		parts: q.parts,
		spoken: q.spoken,
		prompt: q.prompt,
		choices: q.choices,
		choiceLabels: q.choiceLabels,
		maxLength: q.maxLength,
		input: q.input,
		figure: q.figure
	};
}
//#endregion
//#region src/games/cinderwatch/CinderwatchPlay.tsx
/** Cinderwatch in the hub, on the school's `cinderwatch` server function. */
function CinderwatchPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CinderwatchGame, {});
}
//#endregion
export { CinderwatchPlay };

import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, n as playSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { t as sharedAudio } from "./audio-ZrG5zczU.js";
import { r as nzDate } from "./dayArc-D4VWiOnm.js";
import { A as RESPAWN_LOW, F as WINGS, N as UNLOCK_RUNS, P as WALL_WIDTH, S as DASH_START, T as LEAD_IN_SECONDS, a as TRAIL, b as DASH_END, c as isBoss, d as levelById, f as levelByN, g as trailPlace, h as seasonWords, i as SEASONAL_LEVELS, m as pickupOf, n as LEVELS, o as buildCourse, p as levelLabel, r as LEVELS2, s as inSeason, t as BOSS_LEVELS, u as isWorld2, w as GENTLE_SPEED, x as DASH_MAX_SECONDS, y as BIRD_SIZE } from "./levels--oYHrn-u.js";
import { a as liveToonFlap, s as ToonFlapError } from "./toonflap-uRnMxyIR.js";
import { n as TurnPhoneCard, t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak, o as useReadAloud } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { t as MusicButton } from "./GameMusic-D725CURl.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { a as KeyBadge, o as useGameKeys } from "./kit-Bej5Vtz7.js";
import { E as hasUnlock, n as useCenturyDays, t as CenturyLock } from "./unlocks-BMuyowh_.js";
import { c as COLOURS, d as hatsUnlocked, f as stickersUnlocked, g as stepRun, h as presentsGot, i as drawTrailSwatch, l as HATS, m as newRun, n as drawFlyer, o as stepTrail, p as encodeFlaps, r as drawScene, s as screenArt, u as STICKERS } from "./renderer-CaHMK0c0.js";
import { _ as shiny, a as finishesToUnlock, b as unlockRuns, g as seasonalLine, h as opensTomorrow, l as levelOpen, m as openedLevel, n as TRAILS, o as flyersUnlocked, p as nextStep, t as FLYERS, u as levelRecord, v as skyDashOpen, y as trailsUnlocked } from "./collection-DoCFdfue.js";
//#region shared/toonflap/dash.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Sky Dash (docs/TOON-FLAP-PLAN.md, section 9, stage F.7): the classic one-touch version, open after level 5.
*
* It runs on the same physics as the levels (engine.ts stepRun), on an endless-looking course made from the run's seed.
* stepRun treats a bump the level way (+3 s, try again in front of the wall); Sky Dash then decides: a spare feather or the
* revive potion saves the run, otherwise it ends there. Feathers come from checks answered right (the server marks them),
* so the server replays a dash with the same marks and gets the same walls.
*/
/** Sky Dash as a level: the Cosmic Storm sky (world 10), medium wings. */
var DASH_DEF = {
	n: 10,
	id: "dash",
	name: "Sky Dash",
	world: "cartoon outer space",
	seconds: DASH_MAX_SECONDS,
	pace: "medium",
	gap: DASH_START.gap,
	spacing: DASH_START.spacing,
	checks: 0,
	answerWalls: 0,
	answerGaps: 2,
	wander: DASH_START.wander,
	features: [],
	newThing: "One bump and the dash is over. Get checks right for spare feathers."
};
function stream(seed) {
	let s = seed % 2147483646 + 1;
	return () => {
		s = s * 48271 % 2147483647;
		return s / 2147483647;
	};
}
/** The seed's own number (the last 9 digits), so each dash has its own course and the server builds the same one. */
var seedNumber = (seed) => Number(seed.slice(-9)) || 1;
/** A dash's course: long enough for the longest dash (DASH_MAX_SECONDS), with a perch (a check) every 30 s of flying. */
function buildDashCourse(seed) {
	const speed = WINGS[DASH_DEF.pace].speed;
	const random = stream(seedNumber(seed));
	const mid = 5;
	const endX = 2 + speed * DASH_MAX_SECONDS + 20;
	const walls = [];
	let x = 2 + speed * LEAD_IN_SECONDS;
	let lastY = mid;
	for (let i = 0; x < endX; i++) {
		const p = Math.min(1, i / 80);
		const spacing = DASH_START.spacing + (DASH_END.spacing - DASH_START.spacing) * p;
		const h = (DASH_START.gap + (DASH_END.gap - DASH_START.gap) * p) * BIRD_SIZE;
		const reach = i === 0 ? .6 : DASH_START.wander + (DASH_END.wander - DASH_START.wander) * p;
		const maxJump = 2.2 + spacing * .6;
		let y = mid + (random() * 2 - 1) * reach;
		y = Math.max(lastY - maxJump, Math.min(lastY + maxJump, y));
		const room = h / 2 + .8;
		y = Math.max(room, Math.min(10 - room, y));
		walls.push({
			i,
			x,
			gaps: [{
				y,
				h
			}]
		});
		lastY = y;
		x += speed * spacing;
	}
	const perches = [];
	for (let c = 1;; c++) {
		const target = 2 + speed * 30 * c;
		const w = walls.findIndex((wall, k) => k + 1 < walls.length && wall.x <= target && walls[k + 1].x > target);
		if (w < 0) break;
		const a = walls[w].x + WALL_WIDTH;
		perches.push({
			i: perches.length,
			x: a + (walls[w + 1].x - a) / 2,
			y: walls[w + 1].gaps[0].y - RESPAWN_LOW
		});
	}
	const big = 9999;
	return {
		def: DASH_DEF,
		speed,
		walls,
		perches,
		signs: [],
		zones: [],
		presents: [],
		nestX: walls[walls.length - 1].x + WALL_WIDTH + 4,
		medals: {
			gold: big,
			silver: big,
			goldPlain: big,
			silverPlain: big
		},
		maxSteps: DASH_MAX_SECONDS * 60
	};
}
var newDash = (course) => ({
	run: newRun(course),
	feathers: 0,
	feathersUsed: 0,
	potionUsed: false,
	crashed: false
});
/** A check answered right: a spare feather (up to the most you can hold). */
function earnFeather(d) {
	d.feathers = Math.min(3, d.feathers + 1);
}
/**
* One dash step. After a bump stepRun has already put the bird back to hover in front of the wall; Sky Dash then spends a
* feather or the potion, or ends the run (the score stays the walls passed).
*/
function stepDash(course, d, flap, potion) {
	const event = stepRun(course, d.run, flap);
	if (event !== "bump") return {
		event,
		save: null
	};
	if (d.feathers > 0) {
		d.feathers--;
		d.feathersUsed++;
		return {
			event,
			save: "feather"
		};
	}
	if (potion && !d.potionUsed) {
		d.potionUsed = true;
		return {
			event,
			save: "potion"
		};
	}
	d.crashed = true;
	d.run.mode = "done";
	return {
		event,
		save: "crash"
	};
}
/** The score: walls flown past. */
var dashWalls = (d) => d.run.nextWall;
//#endregion
//#region src/games/toonflap/guide.ts
/**
* Toon Flap's guide for new players and its read-aloud lines (docs/TOON-FLAP-PLAN.md, sections 7 and 8).
*
* - **Guided first go:** level 1 with a dotted ghost path and Pī's bubbles, for a pupil who has never finished a level (or
*   who taps "Replay the guide" on the map). Bumps never end a run, so it can't fail. It can be skipped.
* - **First-time tips:** each level's new thing, said as the level starts. Help fades: Lots (the first 3 finishes of a
*   level), Some (only the first), Off. The pupil picks on the map; it is kept on this device.
* - **Bella** (scripts/voice-clips.py toonflap) says only the fixed lines in `allVoiceLines()`. Maths questions and lines
*   with changing numbers are never read aloud: `voiceLine()` gives null for anything not on the list.
*/
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/toonflap/";
var HELP_SETTINGS = [
	{
		id: "lots",
		name: "Lots"
	},
	{
		id: "some",
		name: "Some"
	},
	{
		id: "off",
		name: "Off"
	}
];
/** How many finishes of a level still show its tip. */
var TIP_FINISHES = {
	lots: 3,
	some: 1,
	off: 0
};
/** Is the tip for this level still shown, after `finishes` finishes of it? */
var showTip = (help, finishes) => finishes < TIP_FINISHES[help];
/** Pī's lines in the guided first go and the first-time bubbles. */
var GUIDE = {
	start: "Tap to flap. Each tap lifts me up.",
	path: "Follow the dotted path through the gaps.",
	bump: "Bump! Just 3 seconds. Keep going.",
	check: "A check! The clock stops. Get it right to take 3 seconds off.",
	rest: "A rest. Tap to fly on.",
	sign: "Fly through the right answer for a tailwind.",
	nest: "You made it to the nest!",
	skipped: "Guide skipped. You can replay it from the map."
};
/** Short lines said without a bubble once the guide is done. */
var SHORT = {
	check: "Check!",
	bump: "Bump!",
	nest: "Nest!"
};
var MEDAL_LINE = {
	gold: "Gold medal!",
	silver: "Silver medal!",
	bronze: "Bronze medal!"
};
var RESULT_LINES = {
	newGold: "A new gold! That flyer is shiny now.",
	newBest: "New best time!",
	potion: "You earned a revive potion!",
	flyer: "You unlocked a new flyer!",
	trail: "You got a new trail!",
	notChecked: "That run couldn’t be checked, so it wasn’t saved.",
	newLevel: "A new level is open!",
	tomorrow: "Well done! The next level opens tomorrow. One new level opens each day.",
	allPresents: "Every present! Merry Christmas!",
	allFound: "Every one! Well done!",
	bossWin: "You beat the boss!",
	bossLoss: "The boss got away! Try again."
};
/** On screen after a boss flight (the voice says the general lines above). */
var bossWinText = (name) => `You beat ${name}!`;
var bossLossText = (name, hits, needed) => `${hits} of ${needed} hits. ${name} got away! Try again.`;
/** Sky Dash's fixed lines (stage F.7). Walls flown past change, so they are never said. */
var DASH_LINES = {
	name: "Sky Dash",
	start: DASH_DEF.newThing,
	check: "A check! Get it right for a spare feather.",
	feather: "A spare feather saved you!",
	potion: "Your potion brought you back!",
	over: "Dash over!",
	seasonBest: "Your best dash this season!",
	locked: "Finish Donut Town to open Sky Dash."
};
/** Every next-step line the map can show (collection.ts nextStep). */
function nextStepLines() {
	return [
		`Tap ${LEVELS[0].name} to start.`,
		...TRAIL.slice(1).map((l) => `Fly ${l.name} next (level ${l.label ?? l.n}).`),
		...TRAIL.map((l) => `Try for gold on ${l.name}.`),
		"Every level done with gold! Try Sky Dash.",
		"A new level opens tomorrow. Try for a better medal today!",
		...SEASONAL_LEVELS.map((l) => seasonalLine(l.name))
	];
}
/** Every line Bella says. A clip each: public/voice/toonflap/<slug>.mp3. */
function allVoiceLines() {
	const lines = [
		...Object.values(GUIDE),
		...Object.values(SHORT),
		...[...TRAIL, ...SEASONAL_LEVELS].map((l) => l.name),
		...[
			...TRAIL,
			...SEASONAL_LEVELS,
			...BOSS_LEVELS
		].map((l) => l.newThing),
		...Object.values(MEDAL_LINE),
		...Object.values(RESULT_LINES),
		...nextStepLines(),
		...Object.values(DASH_LINES)
	];
	return [...new Set(lines)];
}
var said = null;
/** The line itself if Bella has a clip for it, otherwise null (so changing numbers and questions are never read). */
function voiceLine(text) {
	said ??= new Set(allVoiceLines());
	return said.has(text) ? text : null;
}
var HELP_KEY = "toonflap-help";
var GUIDE_KEY = "toonflap-guide-skipped";
function readHelp() {
	try {
		const v = localStorage.getItem(HELP_KEY);
		return v === "some" || v === "off" ? v : "lots";
	} catch {
		return "lots";
	}
}
function saveHelp(help) {
	try {
		localStorage.setItem(HELP_KEY, help);
	} catch {}
}
/** Was the guide skipped on this device? Then it isn't offered again until "Replay the guide". */
function guideSkipped() {
	try {
		return localStorage.getItem(GUIDE_KEY) === "1";
	} catch {
		return false;
	}
}
function setGuideSkipped(on) {
	try {
		if (on) localStorage.setItem(GUIDE_KEY, "1");
		else localStorage.removeItem(GUIDE_KEY);
	} catch {}
}
//#endregion
//#region shared/toonflap/cup.ts
/**
* The Weekly Cup (Expansion 2, docs/plans/toonflap-expansions/PLAN.md): the same 3 levels for everyone, Monday to Friday
* 3 pm (NZ). A pupil's Cup time is their best time on each of the 3 levels this week added up (Gentle wings flights don't
* count). The class board ranks everyone who has flown all 3; at Friday 3 pm the top 3 of each class get the Toon Cup
* (bronze, silver, gold). Opens after Donut Town (level 5), so every Cup level is already open for everyone in it.
*/
/** The levels a Cup can pick from: World 1's first 5. */
var CUP_POOL = LEVELS.slice(0, 5).map((l) => l.id);
/** Is the Cup open to this pupil (Donut Town finished)? */
var cupOpen = (p) => levelRecord(p, CUP_POOL[CUP_POOL.length - 1]).finishes > 0;
//#endregion
//#region src/games/toonflap/CupPanel.tsx
/** The Weekly Cup panel on the map (Expansion 2): this week's 3 levels, your time on each, and the class board. */
var import_jsx_runtime = require_jsx_runtime();
function CupPanel({ load, onPlay, busy, outOfWins }) {
	const [board, setBoard] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let live = true;
		load().then((b) => live && setBoard(b), () => live && setFailed(true));
		return () => {
			live = false;
		};
	}, [load]);
	if (failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "tf-error",
		role: "alert",
		children: "The Weekly Cup couldn’t load. Please try again soon."
	});
	if (!board) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "tf-loading",
		role: "status",
		children: "Loading the Cup…"
	});
	const rows = board.rows.some((r) => r.me) || !board.mine ? board.rows : [...board.rows, board.mine];
	const total = board.levels.reduce((sum, id) => sum + (board.times[id] ?? 0), 0);
	const flown = board.levels.filter((id) => board.times[id] !== void 0).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "tf-cup",
		role: "region",
		"aria-label": "Weekly Cup",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "tf-cup__when",
				role: "status",
				children: board.open ? "Closes Friday 3 pm" : "Closed: results are in"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "tf-dim",
				children: board.open ? "Fly these 3 levels this week. Your best time on each one counts. Gentle wings flights do not count." : "A new Cup opens on Monday."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "tf-cup__levels",
				children: board.levels.map((id) => {
					const def = levelById(id);
					if (!def) return null;
					const look = lookOf(def.n);
					const t = board.times[id];
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "tf-cup__level",
						style: {
							["--tf-a"]: look.a,
							["--tf-b"]: look.b
						},
						disabled: !board.open || busy || outOfWins,
						onClick: () => onPlay(def.n),
						"aria-label": `${def.name}${t !== void 0 ? `, your time ${fmtSeconds(t)}` : ", not flown yet"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tf-stop__node",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tf-stop__icon",
									children: look.icon
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tf-stop__name",
								children: def.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tf-stop__best",
								children: t !== void 0 ? fmtSeconds(t) : "Not flown yet"
							})
						]
					}) }, id);
				})
			}),
			flown > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "tf-cup__total",
				children: flown === board.levels.length ? `Your Cup time: ${fmtSeconds(total)}` : `${flown} of ${board.levels.length} flown. Fly all 3 to get on the board.`
			}),
			rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "tf-dim",
				children: "Nobody in your class has flown all 3 yet. Be the first!"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "tf-table tf-board",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", {
						className: "tf-h3",
						children: "Class board this week"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							children: "Place"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							children: "Name"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							children: "Time"
						})
					] }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: r.me ? "tf-board__me" : void 0,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: r.place }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: r.me && r.name !== "You" ? `${r.name} (you)` : r.name }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: fmtSeconds(r.total) })
						]
					}, `${r.place}-${i}`)) })
				]
			})
		]
	});
}
//#endregion
//#region src/games/toonflap/HubButtons.tsx
/**
* Toon Flap covers the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to
* the hub and the sound switch sit next to the game's name on the map.
*/
function HubButtons() {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "tf-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "tf-btn tf-btn--ghost tf-hubbtn",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), " Hub"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MusicButton, { className: "tf-btn tf-btn--ghost tf-hubbtn" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "tf-btn tf-btn--ghost tf-hubbtn",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "tf-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "tf-btn tf-btn--ghost tf-hubbtn" })
		]
	});
}
//#endregion
//#region src/games/toonflap/MapScreen.tsx
/** The map: a cartoon trail through the 10 worlds, and World 2's 10 (Toon Studios, levels 11 to 20) (docs/TOON-FLAP-PLAN.md, section 1). Tap a lit stop to fly it. */
/** A painted picture as a soft page background (the list stays easy to read over it). */
var paintedBackground = (url) => url ? {
	backgroundImage: `linear-gradient(rgba(255,255,255,0.55), rgba(255,255,255,0.7)), url(${url})`,
	backgroundSize: "cover",
	backgroundPosition: "center top",
	backgroundAttachment: "local"
} : void 0;
/** The revive potion: James's painting, or the emoji until it loads. */
function PotionIcon({ size = 22 }) {
	const url = screenArt("potion");
	return url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: url,
		alt: "",
		width: size,
		height: size,
		style: { verticalAlign: "middle" }
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		"aria-hidden": "true",
		children: "🧪"
	});
}
/** Each world's colours (top, bottom, accent) and a picture word, for its stop on the trail. */
var LEVEL_LOOK = [
	{
		a: "#A9D8F0",
		b: "#9CCB6B",
		icon: "🌻"
	},
	{
		a: "#F7E3A1",
		b: "#D9783B",
		icon: "🌵"
	},
	{
		a: "#2E9BD6",
		b: "#FF7FA8",
		icon: "🫧"
	},
	{
		a: "#EFE2C2",
		b: "#F2C744",
		icon: "🧀"
	},
	{
		a: "#6FB8E8",
		b: "#FBE48A",
		icon: "🍩"
	},
	{
		a: "#2B2A5C",
		b: "#7FB069",
		icon: "👻"
	},
	{
		a: "#8FC3E8",
		b: "#F4F6F8",
		icon: "🌲"
	},
	{
		a: "#F7C77A",
		b: "#F26B1D",
		icon: "🌋"
	},
	{
		a: "#141E4A",
		b: "#FF3E9A",
		icon: "🤖"
	},
	{
		a: "#1D2340",
		b: "#F28C38",
		icon: "🪐"
	},
	{
		a: "#2FB7C8",
		b: "#D7263D",
		icon: "🎄"
	},
	{
		a: "#cfcfcf",
		b: "#3a3a3a",
		icon: "🎞️"
	},
	{
		a: "#f4ecd6",
		b: "#d7263d",
		icon: "📰"
	},
	{
		a: "#ffd1e8",
		b: "#9be3c8",
		icon: "🍬"
	},
	{
		a: "#f29c4b",
		b: "#1f4d4a",
		icon: "🦉"
	},
	{
		a: "#ffe14d",
		b: "#e8344e",
		icon: "💥"
	},
	{
		a: "#4fb3a9",
		b: "#e2443b",
		icon: "🎩"
	},
	{
		a: "#a9d6f5",
		b: "#7cc576",
		icon: "☁️"
	},
	{
		a: "#5c94fc",
		b: "#4a56e8",
		icon: "👾"
	},
	{
		a: "#e8b21c",
		b: "#d6302b",
		icon: "🧱"
	},
	{
		a: "#f28a3b",
		b: "#5b2a86",
		icon: "⚡"
	},
	{
		a: "#0b1431",
		b: "#f5d76e",
		icon: "⭐"
	},
	{
		a: "#ffb3d9",
		b: "#9a6a4a",
		icon: "🥚"
	},
	{
		a: "#4b5568",
		b: "#ffd166",
		icon: "⛈️"
	},
	{
		a: "#0a0f2e",
		b: "#ff3e9a",
		icon: "🤖"
	},
	{
		a: "#2a1f5a",
		b: "#f4ecd6",
		icon: "🖋️"
	},
	{
		a: "#ff9a5c",
		b: "#d6317f",
		icon: "🎈"
	}
];
var lookOf = (n) => LEVEL_LOOK[n - 1] ?? LEVEL_LOOK[0];
var MEDAL_ICON = {
	gold: "🥇",
	silver: "🥈",
	bronze: "🥉"
};
var MEDAL_WORD = {
	gold: "Gold",
	silver: "Silver",
	bronze: "Bronze"
};
var fmtSeconds = (s) => s === null ? "" : `${s.toFixed(1)} s`;
function MapScreen({ progress, today, winsLeft, dashesLeft, maths, gentle, onGentle, onPlay, onDash, onHangar, onHowTo, busy, error, help = "lots", onHelp, onReplayGuide, voice, talk, loadCup }) {
	const step = nextStep(progress, today);
	(0, import_react.useEffect)(() => talk?.(step), [step, talk]);
	const outOfWins = winsLeft === 0;
	const dashOpen = skyDashOpen(progress);
	const outOfDashes = dashesLeft === 0;
	const next = TRAIL.find((l) => levelRecord(progress, l.id).finishes === 0 && levelOpen(progress, l.n, today));
	const world2Open = levelRecord(progress, LEVELS[LEVELS.length - 1].id).finishes > 0;
	const [cup, setCup] = (0, import_react.useState)(false);
	const cupLoad = (0, import_react.useCallback)(() => (loadCup ?? (() => Promise.reject(/* @__PURE__ */ new Error("no cup"))))(), [loadCup]);
	const [world, setWorld] = (0, import_react.useState)(() => world2Open && (!next || isWorld2(next)) ? 2 : 1);
	const shown = world === 2 && world2Open ? LEVELS2 : LEVELS;
	const bossesHere = BOSS_LEVELS.filter((b) => shown.some((l) => l.id === b.boss?.after));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "tf-map",
		"aria-labelledby": "tf-map-h",
		style: paintedBackground(screenArt("map")),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TurnPhoneCard, {
				want: "landscape",
				game: "toonflap"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "tf-map__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "tf-map-h",
					className: "tf-h",
					children: "Toon Flap"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "tf-next",
					role: "status",
					children: step
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "tf-map__buttons",
					children: [
						winsLeft === null && dashesLeft === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tf-chip tf-chip--turns",
							children: "♾️ Unlimited today"
						}) : typeof winsLeft === "number" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "tf-chip tf-chip--turns",
							title: "Wins and Sky Dash goes left today",
							children: [
								"🏁 ",
								winsLeft,
								" ",
								winsLeft === 1 ? "win" : "wins",
								" left",
								dashOpen && typeof dashesLeft === "number" ? ` · ☄️ ${dashesLeft} ${dashesLeft === 1 ? "dash" : "dashes"}` : ""
							]
						}),
						progress.potions > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "tf-chip tf-chip--potion",
							title: "Revive potions: each cancels one bump in a run",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PotionIcon, {}),
								" × ",
								progress.potions
							]
						}),
						loadCup && cupOpen(progress) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "tf-btn",
							"aria-pressed": cup,
							onClick: () => setCup((o) => !o),
							children: "🏆 Weekly Cup"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "tf-btn",
							onClick: onHangar,
							children: "Hangar"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "tf-btn tf-btn--ghost",
							onClick: onHowTo,
							children: "How to play"
						}),
						voice?.available && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "tf-btn tf-btn--ghost",
							"aria-pressed": voice.on,
							onClick: () => voice.setOn(!voice.on),
							children: voice.on ? "🔊 Voice on" : "🔈 Voice off"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "tf-gentle",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					checked: gentle,
					onChange: (e) => onGentle(e.target.checked)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Gentle wings 🪶" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Slower and wider gaps. Gold needs normal wings." })] })]
			}),
			onHelp && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "tf-help",
				role: "group",
				"aria-label": "Tips",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "tf-help__label",
						children: "Tips:"
					}),
					HELP_SETTINGS.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "tf-btn tf-btn--small tf-btn--ghost",
						"aria-pressed": help === h.id,
						onClick: () => onHelp(h.id),
						children: h.name
					}, h.id)),
					onReplayGuide && (progress.levels.garden?.finishes ?? 0) > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "tf-btn tf-btn--small tf-btn--ghost",
						disabled: busy,
						onClick: onReplayGuide,
						children: "Replay the guide"
					})
				]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "tf-error",
				role: "alert",
				children: error
			}),
			cup && loadCup && cupOpen(progress) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CupPanel, {
				load: cupLoad,
				onPlay,
				busy,
				outOfWins
			}),
			outOfWins && !error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "tf-done-today",
				role: "status",
				children: "That’s all your wins today. Great flying! New wins tomorrow."
			}),
			SEASONAL_LEVELS.filter((l) => inSeason(l, today)).map((l) => {
				const rec = levelRecord(progress, l.id);
				const open = levelOpen(progress, l.n, today);
				const look = lookOf(l.n);
				const best = maths ? rec.best : rec.bestPlain;
				const sleigh = FLYERS.find((f) => f.level === l.id);
				const left = finishesToUnlock(progress, l.id);
				const xmas = l.id === "xmas";
				const special = xmas ? "Christmas" : l.name.split(" ")[0];
				const pick = pickupOf(l);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "tf-stop tf-festive",
					"data-open": open,
					style: {
						["--tf-a"]: look.a,
						["--tf-b"]: look.b
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "tf-stop__btn",
						"data-key": "0",
						disabled: !open || busy || outOfWins,
						onClick: () => onPlay(l.n),
						"aria-label": `${l.name}, special ${special} level${open ? "" : ", locked"}${rec.medal ? `, ${MEDAL_WORD[rec.medal]} medal` : ""}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: "0" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tf-stop__node",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tf-stop__icon",
									children: open ? look.icon : "🔒"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "tf-stop__body",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "tf-stop__name",
									children: [
										l.name,
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "tf-festive__tag",
											children: [special, " special"]
										})
									]
								}), open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "tf-stop__line",
										children: [
											rec.medal ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												title: MEDAL_WORD[rec.medal],
												children: MEDAL_ICON[rec.medal]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "tf-dim",
												children: "No medal yet"
											}),
											best !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "tf-stop__best",
												children: fmtSeconds(best)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "tf-dim",
												children: xmas ? "Here until the end of January" : `Here in ${seasonWords(l)}`
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "tf-stop__line tf-dim",
										children: [
											"3 ",
											pick.many,
											" = 1 revive potion",
											xmas && progress.sack ? ` (${progress.sack} of 3 in your sack)` : ""
										]
									}),
									sleigh && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "tf-stop__flyer",
										children: left === 0 ? `${sleigh.name} unlocked` : `${unlockRuns(l.id) - left} of ${unlockRuns(l.id)} to unlock the ${sleigh.name}`
									})
								] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tf-stop__line tf-dim",
									children: "Finish Toon Garden to open it."
								})]
							})
						]
					}), xmas && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "tf-festive__kids",
						children: "Our pupils’ ideas and drawings: the trees, presents, grumpy Santa, Elf Snow Globe and Santa’s factory."
					})]
				}, l.id);
			}),
			world2Open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "tf-worlds",
				role: "group",
				"aria-label": "Worlds",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "tf-btn tf-btn--small",
					"aria-pressed": world === 1,
					onClick: () => setWorld(1),
					children: "World 1: Toon Trail"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "tf-btn tf-btn--small",
					"aria-pressed": world === 2,
					onClick: () => setWorld(2),
					children: "🎬 World 2: Toon Studios"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "tf-trail",
				"data-world": world,
				children: shown.map((l) => {
					const rec = levelRecord(progress, l.id);
					const num = levelLabel(l);
					const key = world === 2 ? (num - 10) % 10 : num;
					const open = levelOpen(progress, l.n, today);
					const flyer = FLYERS.find((f) => f.level === l.id);
					const left = finishesToUnlock(progress, l.id);
					const best = maths ? rec?.best ?? null : rec?.bestPlain ?? null;
					const isNext = next?.n === l.n;
					const look = lookOf(l.n);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "tf-stop",
						"data-open": open,
						"data-next": isNext || void 0,
						style: {
							["--tf-a"]: look.a,
							["--tf-b"]: look.b
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "tf-stop__btn",
							"data-key": [key >= 1 && key <= 9 ? String(key) : "", isNext ? "enter" : ""].filter(Boolean).join(" ") || void 0,
							disabled: !open || busy || outOfWins,
							onClick: () => onPlay(l.n),
							"aria-label": `${l.name}${open ? "" : ", locked"}${rec?.medal ? `, ${MEDAL_WORD[rec.medal]} medal` : ""}`,
							children: [
								key >= 1 && key <= 9 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: String(key) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tf-stop__node",
									"aria-hidden": "true",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "tf-stop__icon",
										children: open ? look.icon : "🔒"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "tf-stop__body",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "tf-stop__name",
											children: [world === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "tf-stop__num",
												children: num
											}), l.name]
										}),
										open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "tf-stop__line",
											children: [rec?.medal ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												title: MEDAL_WORD[rec.medal],
												children: MEDAL_ICON[rec.medal]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "tf-dim",
												children: "No medal yet"
											}), best !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "tf-stop__best",
												children: fmtSeconds(best)
											})]
										}), flyer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "tf-stop__flyer",
											children: left === 0 ? `${flyer.name} unlocked` : `${unlockRuns(l.id) - left} of ${unlockRuns(l.id)} to unlock the ${flyer.name}`
										})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "tf-stop__line tf-dim",
											children: trailPlace(l.n) === openedLevel(progress) + 1 && opensTomorrow(progress, today) ? "Opens tomorrow. One new level a day." : "Locked. Finish the one before."
										}),
										isNext && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "tf-stop__go",
											children: "Fly this one!"
										})
									]
								})
							]
						})
					}, l.id);
				})
			}),
			bossesHere.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "tf-bosses",
				role: "group",
				"aria-label": "Showdowns",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "tf-h3",
					children: "Showdowns 💥"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "tf-bosses__list",
					children: bossesHere.map((l) => {
						const rec = levelRecord(progress, l.id);
						const open = levelOpen(progress, l.n, today);
						const look = lookOf(l.n);
						const after = levelById(l.boss?.after ?? "");
						const wins = rec.wins ?? 0;
						const flyer = FLYERS.find((f) => f.bossWins === l.id);
						const best = maths ? rec.best : rec.bestPlain;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "tf-stop tf-boss",
							"data-open": open,
							"data-beaten": wins > 0 || void 0,
							style: {
								["--tf-a"]: look.a,
								["--tf-b"]: look.b
							},
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "tf-stop__btn",
								disabled: !open || busy || outOfWins,
								onClick: () => onPlay(l.n),
								"aria-label": `${l.boss?.name}, boss flight${open ? "" : ", locked"}${wins > 0 ? `, beaten ${wins} ${wins === 1 ? "time" : "times"}` : ""}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tf-stop__node",
									"aria-hidden": "true",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "tf-stop__icon",
										children: open ? look.icon : "🔒"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "tf-stop__body",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "tf-stop__name",
										children: [l.boss?.name, wins > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "tf-boss__badge",
											children: "Beaten!"
										})]
									}), open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "tf-stop__line",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
												wins,
												" ",
												wins === 1 ? "win" : "wins"
											] }), best !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "tf-stop__best",
												children: fmtSeconds(best)
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "tf-stop__line tf-dim",
											children: [
												"Hit ",
												l.boss?.name,
												" ",
												3,
												" times with right answer gaps."
											]
										}),
										flyer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "tf-stop__flyer",
											children: wins >= 5 ? `${flyer.name} unlocked` : `${wins} of 5 wins to unlock ${flyer.name}`
										})
									] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "tf-stop__line tf-dim",
										children: [
											"Finish ",
											after?.name ?? "the level before",
											" to open it."
										]
									})]
								})]
							})
						}, l.id);
					})
				})]
			}),
			onDash && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "tf-stop tf-dash",
				"data-open": skyDashOpen(progress),
				style: {
					["--tf-a"]: "#1D2340",
					["--tf-b"]: "#7B5CFF"
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "tf-stop__btn",
					"data-key": LEVELS.length < 9 ? String(LEVELS.length + 1) : void 0,
					disabled: !dashOpen || busy || outOfDashes,
					onClick: onDash,
					"aria-label": `Sky Dash${skyDashOpen(progress) ? "" : ", locked"}`,
					children: [
						LEVELS.length < 9 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: String(LEVELS.length + 1) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tf-stop__node",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tf-stop__icon",
								children: skyDashOpen(progress) ? "☄️" : "🔒"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "tf-stop__body",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tf-stop__name",
								children: DASH_LINES.name
							}), skyDashOpen(progress) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "tf-stop__line",
								children: [outOfDashes ? "That’s all your dashes today. Back tomorrow!" : "One bump ends it. How far can you fly?", progress.dashBest ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "tf-stop__best",
									children: [
										"Best ",
										progress.dashBest,
										" walls"
									]
								}) : null]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tf-stop__line tf-dim",
								children: DASH_LINES.locked
							})]
						})
					]
				})
			})
		]
	});
}
//#endregion
//#region src/games/toonflap/PlayScreen.tsx
/**
* The run: a canvas, a fixed-step loop and a few buttons over the top (docs/TOON-FLAP-PLAN.md, sections 1 and 7).
*
* The physics steps 60 times a second whatever the screen is doing (real time is added up and spent in 1/60 s steps). Every
* flap is recorded as the step number it was applied on, so the server can replay the same run (engine.ts replayRun). The
* pupil never learns here whether a gap was right: the results screen says.
*/
var STEP_MS$1 = 1e3 / 60;
var MAX_STEPS_A_FRAME$1 = 5;
/**
* One physics step with the pupil's flap (if any). The flap is recorded as the step it is applied on BEFORE stepping, and
* only while the run is going: this is exactly what replayRun checks. While the bird hovers no time passes, so the next flap
* is recorded at the same step number the bird is waiting on.
*/
function advance(course, state, flapQueued, flaps) {
	const flap = flapQueued && state.mode !== "done";
	if (flap) flaps.push(state.t);
	return stepRun(course, state, flap);
}
var cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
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
function PlayScreen({ backend, start, progress, picks, onFinished, onLeave, guide = false, tip = false, talk = () => void 0, onSkipGuide }) {
	const def = levelById(start.level) ?? LEVELS[0];
	const course = (0, import_react.useMemo)(() => buildCourse(def, start.gentle), [def, start.gentle]);
	const { soundOn } = useSound();
	const soundRef = (0, import_react.useRef)(soundOn);
	soundRef.current = soundOn;
	const stageRef = (0, import_react.useRef)(null);
	const canvasRef = (0, import_react.useRef)(null);
	const barRef = (0, import_react.useRef)(null);
	const rootRef = (0, import_react.useRef)(null);
	const bubbleTimer = (0, import_react.useRef)(void 0);
	const G = (0, import_react.useRef)(null);
	if (G.current === null) G.current = {
		state: newRun(course),
		flaps: [],
		queued: false,
		paused: null,
		before: null,
		rightChecks: 0,
		potionUsed: false,
		shake: 0,
		dizzy: 0,
		flapAnim: 0,
		whoosh: 0,
		time: 0,
		seen: /* @__PURE__ */ new Set(),
		bumpTold: false,
		pathTold: false,
		signTold: false,
		particles: [],
		finishing: false,
		asked: /* @__PURE__ */ new Set(),
		rightGaps: 0,
		smashed: /* @__PURE__ */ new Map(),
		hits: 0,
		hurtAt: -99
	};
	const [hud, setHud] = (0, import_react.useState)({
		tenths: 0,
		bumps: 0,
		perches: 0,
		hover: "start",
		sign: null,
		potionUsed: false,
		gifts: 0,
		hits: 0
	});
	const [card, setCard] = (0, import_react.useState)(null);
	const [reading, setReading] = (0, import_react.useState)(false);
	const [confirm, setConfirm] = (0, import_react.useState)(false);
	const [bubble, setBubble] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [announce, setAnnounce] = (0, import_react.useState)("");
	const [guiding, setGuiding] = (0, import_react.useState)(guide);
	const helpRef = (0, import_react.useRef)(guide || tip);
	const talkRef = (0, import_react.useRef)(talk);
	talkRef.current = talk;
	const pick = pickupOf(def);
	const flyerId = picks.flyer;
	const shiny$2 = shiny(progress, FLYERS.find((f) => f.id === flyerId) ?? FLYERS[0]);
	const labels = (0, import_react.useMemo)(() => start.maths ? start.signs.map((s) => s.labels) : null, [start]);
	const say = (text) => {
		talkRef.current(text);
		setBubble(text);
		setAnnounce(text);
		clearTimeout(bubbleTimer.current);
		bubbleTimer.current = setTimeout(() => setBubble(null), 4200);
	};
	const play = (s) => {
		if (soundRef.current) playSound(s);
	};
	const go = () => {
		const g = G.current;
		if (g.paused !== "read") return;
		g.paused = null;
		g.queued = false;
		setReading(false);
	};
	const flap = () => {
		const g = G.current;
		if (g.paused || g.finishing) return;
		if (helpRef.current && guiding && !g.pathTold && g.state.mode === "hover" && g.state.hover === "start") {
			g.pathTold = true;
			setTimeout(() => helpRef.current && say(GUIDE.path), 1400);
		}
		g.queued = true;
	};
	const skipGuide = () => {
		helpRef.current = false;
		setGuiding(false);
		onSkipGuide?.();
		say(GUIDE.skipped);
	};
	const flapRef = (0, import_react.useRef)(flap);
	flapRef.current = flap;
	const goRef = (0, import_react.useRef)(go);
	goRef.current = go;
	const readingRef = (0, import_react.useRef)(reading);
	readingRef.current = reading;
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
			if (e.key === "Enter" && readingRef.current && !(e.target instanceof HTMLButtonElement)) {
				e.preventDefault();
				goRef.current();
				return;
			}
			if (e.key !== " " && e.key !== "ArrowUp" && e.code !== "Space") return;
			const t = e.target;
			if (t && /^(BUTTON|INPUT|TEXTAREA|SELECT|A)$/.test(t.tagName)) return;
			e.preventDefault();
			if (!e.repeat) flapRef.current();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, []);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		const stage = stageRef.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !stage || !ctx) return;
		const g = G.current;
		const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
		let dpr = 1;
		let w = 0;
		let h = 0;
		const resize = () => {
			const r = stage.getBoundingClientRect();
			dpr = Math.min(2, window.devicePixelRatio || 1);
			w = Math.max(1, Math.round(r.width));
			h = Math.max(1, Math.round(r.height));
			canvas.width = Math.round(w * dpr);
			canvas.height = Math.round(h * dpr);
		};
		resize();
		const ro = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
		ro?.observe(stage);
		if (guide) say(GUIDE.start);
		else if (tip) say(def.newThing);
		const boss = isBoss(def);
		const hitBoss = () => {
			g.hits++;
			g.hurtAt = g.time;
			g.shake = Math.max(g.shake, .3);
			play("boom");
			setAnnounce(g.hits >= 3 ? `Hit! ${def.boss?.name} is beaten.` : `Hit! ${g.hits} of 3.`);
		};
		const onEvent = (ev) => {
			const s = g.state;
			if (ev === "bump") {
				g.shake = .45;
				g.dizzy = .9;
				play("knock");
				if (!g.bumpTold && helpRef.current) {
					g.bumpTold = true;
					say(GUIDE.bump);
				} else setAnnounce("Bump. Plus 3 seconds.");
			} else if (ev === "perch") {
				play("item");
				const idx = s.perches - 1;
				if (start.maths && start.checks[idx]) {
					g.paused = "card";
					setCard(idx);
					talkRef.current(helpRef.current ? GUIDE.check : SHORT.check);
				} else if (helpRef.current) say(GUIDE.rest);
				else setAnnounce(GUIDE.rest);
			} else if (ev === "pick") {
				g.whoosh = .6;
				play("wormhole");
				const i = s.picks.findIndex((p, k) => p !== null && !g.asked.has(k));
				const pick = i >= 0 ? s.picks[i] : null;
				if (boss && !start.maths && i >= 0) hitBoss();
				if (i >= 0 && pick !== null && start.maths) {
					g.asked.add(i);
					const wall = course.signs[i]?.wall;
					backend.gap(start.seed, i, pick).then((right) => {
						if (!right) return;
						g.rightGaps++;
						if (boss) hitBoss();
						if (course.def.features.includes("smash") && wall !== void 0) {
							g.smashed.set(wall, g.time);
							g.shake = Math.max(g.shake, .25);
							play("boom");
						}
					}).catch(() => {});
				}
			} else if (ev === "spring") play("hop");
			else if (ev === "portal") play("portal");
			else if (ev === "key") play("door");
			else if (ev === "present") play("chest");
			else if (ev === "finish" && !g.finishing) {
				g.finishing = true;
				g.paused = "end";
				play("win");
				if (helpRef.current) say(GUIDE.nest);
				setSaving(true);
				backend.finish(start.seed, encodeFlaps(g.flaps), g.potionUsed).then(onFinished);
			}
		};
		let raf = 0;
		let last = performance.now();
		let acc = 0;
		const frame = (now) => {
			const dt = Math.min(.1, (now - last) / 1e3);
			last = now;
			g.time += dt;
			g.shake = Math.max(0, g.shake - dt);
			g.dizzy = Math.max(0, g.dizzy - dt);
			g.flapAnim = Math.max(0, g.flapAnim - dt);
			g.whoosh = Math.max(0, g.whoosh - dt);
			const over = () => g.state.mode === "done";
			if (!g.paused && !over()) {
				acc += dt * 1e3;
				let steps = 0;
				while (acc >= STEP_MS$1 && steps < MAX_STEPS_A_FRAME$1 && !g.paused && !over()) {
					acc -= STEP_MS$1;
					steps++;
					const queued = g.queued;
					g.queued = false;
					if (queued) {
						g.flapAnim = .18;
						play("hop");
					}
					onEvent(advance(course, g.state, queued, g.flaps));
				}
				if (steps >= MAX_STEPS_A_FRAME$1) acc = 0;
			} else acc = 0;
			const s = g.state;
			if (start.maths) course.signs.forEach((sign) => {
				if (!g.seen.has(sign.i) && s.x >= sign.x) {
					g.seen.add(sign.i);
					const info = start.signs[sign.i];
					if (info) setAnnounce(`Answer sign: ${info.parts.join(" ")}`);
					if (info && helpRef.current && !g.signTold) {
						g.signTold = true;
						say(GUIDE.sign);
					}
					if (start.readTime && info) {
						g.paused = "read";
						g.queued = false;
						setReading(true);
					}
				}
			});
			const sign = start.maths ? course.signs.find((x) => g.seen.has(x.i) && s.picks[x.i] === null)?.i ?? null : null;
			const steps = s.t + (s.bumps - (g.potionUsed ? 1 : 0)) * 180 - g.rightChecks * 180;
			const tenths = Math.max(0, Math.floor(steps / 6));
			const hover = s.mode === "hover" ? s.hover : null;
			const gifts = presentsGot(s);
			setHud((o) => o.tenths === tenths && o.bumps === s.bumps && o.perches === s.perches && o.hover === hover && o.sign === sign && o.potionUsed === g.potionUsed && o.gifts === gifts && o.hits === g.hits ? o : {
				tenths,
				bumps: s.bumps,
				perches: s.perches,
				hover,
				sign,
				potionUsed: g.potionUsed,
				gifts,
				hits: g.hits
			});
			if (barRef.current) barRef.current.style.width = `${Math.max(0, Math.min(1, (s.x - 2) / (course.nestX - 2))) * 100}%`;
			stepTrail(g.particles, s.x, s.y, dt, s.mode === "fly" && !g.paused);
			const pose = g.dizzy > 0 ? "dizzy" : s.mode === "hover" && s.hover === "perch" ? "perched" : s.mode === "done" ? "cheer" : g.flapAnim > 0 ? "up" : "glide";
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			const chase = Math.max(0, Math.min(1, .15 + s.bumps * .18 - (g.rightChecks + g.rightGaps) * .12));
			drawScene(ctx, {
				course,
				state: s,
				w,
				h,
				time: g.time,
				reduced,
				shake: reduced ? 0 : g.shake * 24,
				flyer: flyerId,
				shiny: shiny$2,
				trail: picks.trail,
				particles: g.particles,
				pose,
				labels,
				ghostPath: def.n === 1 && helpRef.current,
				chase,
				smashed: g.smashed,
				bossHits: g.hits,
				bossHurt: g.time - g.hurtAt,
				look: picks.looks?.[flyerId]
			});
			if (g.whoosh > 0 && !reduced) {
				ctx.strokeStyle = `rgba(255,255,255,${g.whoosh})`;
				ctx.lineWidth = 3;
				const bx = w * .3;
				const by = h / 2;
				for (let i = 0; i < 5; i++) {
					ctx.beginPath();
					ctx.moveTo(bx - 20 - i * 14, by + (i - 2) * 16);
					ctx.lineTo(bx - 90 - i * 14, by + (i - 2) * 16);
					ctx.stroke();
				}
			}
			raf = requestAnimationFrame(frame);
		};
		raf = requestAnimationFrame(frame);
		return () => {
			cancelAnimationFrame(raf);
			ro?.disconnect();
			clearTimeout(bubbleTimer.current);
		};
	}, []);
	const g = G.current;
	const sec = (hud.tenths / 10).toFixed(1);
	const bumpsLeft = hud.bumps - (hud.potionUsed ? 1 : 0);
	const canPotion = progress.potions > 0 && !hud.potionUsed && hud.bumps > 0;
	const activeSign = hud.sign !== null ? start.signs[hud.sign] : void 0;
	const marks = course.perches.map((p) => (p.x - 2) / (course.nestX - 2));
	const askLeave = () => {
		if (g.paused === "card" || g.finishing) return;
		g.before = g.paused;
		g.paused = "leave";
		setConfirm(true);
	};
	const stay = () => {
		g.paused = g.before;
		g.before = null;
		g.queued = false;
		setConfirm(false);
	};
	const q = card !== null ? start.checks[card] : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "tf-play",
		ref: rootRef,
		onPointerDown: (e) => {
			if (e.target.closest("[data-noflap]")) return;
			flap();
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "tf-stage",
				ref: stageRef,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
						ref: canvasRef,
						className: "tf-canvas",
						role: "img",
						"aria-label": `${def.name}. Tap, click or press Space to flap.`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "tf-bar",
						"aria-hidden": "true",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "tf-bar__fill",
								ref: barRef
							}),
							marks.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `tf-bar__mark${hud.perches > i ? " tf-bar__mark--done" : ""}`,
								style: { left: `${m * 100}%` },
								children: "✓"
							}, i)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tf-bar__nest",
								children: "🪺"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "tf-hud",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "tf-hud__left",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "tf-time",
									"aria-label": `Time ${sec} seconds`,
									children: [sec, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: " s" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "tf-chip",
									children: ["Bumps ", bumpsLeft]
								}),
								isBoss(def) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: `tf-chip tf-chip--boss${hud.hits >= 3 ? " tf-chip--boss-won" : ""}`,
									"aria-label": `${def.boss?.name}: ${hud.hits} of 3 hits`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: def.boss?.name }),
										" 💥 ",
										hud.hits,
										"/",
										3
									]
								}),
								course.presents.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "tf-chip tf-chip--gifts",
									"aria-label": `${cap(pick.many)} ${hud.gifts} of ${course.presents.length}`,
									children: [
										pick.emoji,
										" ",
										hud.gifts,
										"/",
										course.presents.length
									]
								}),
								start.gentle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tf-chip",
									title: "Gentle wings",
									children: "🪶"
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "tf-hud__right",
							children: [guiding && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "tf-btn tf-btn--small tf-btn--ghost",
								"data-noflap": true,
								onClick: skipGuide,
								children: "Skip guide"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "tf-btn tf-btn--small",
								"data-noflap": true,
								onClick: askLeave,
								children: "Leave"
							})]
						})]
					}),
					confirm && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "tf-confirm",
						role: "alertdialog",
						"aria-label": "Leave this flight?",
						"data-noflap": true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "tf-confirm__box",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Leave this flight?" }) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "This run won't be saved." }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "tf-row",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "tf-btn",
										onClick: stay,
										autoFocus: true,
										children: "Keep flying"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "tf-btn tf-btn--ghost",
										onClick: onLeave,
										children: "Leave"
									})]
								})
							]
						})
					}),
					saving && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "tf-saving",
						role: "status",
						children: "Checking your flight…"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "tf-dock",
				children: [
					activeSign && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "tf-sign",
						role: "status",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tf-sign__label",
							children: "Fly through the answer"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tf-sign__sum",
							children: activeSign.parts.join(" ")
						})]
					}),
					reading && !confirm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "tf-go-wrap",
						"data-noflap": true,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "tf-btn tf-btn--go",
							onClick: go,
							children: "Go"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tf-go-note",
							children: "Read it, then tap Go (or press Enter). The clock is stopped."
						})]
					}),
					(canPotion || hud.potionUsed) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "tf-potion",
						"data-noflap": true,
						children: hud.potionUsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tf-chip tf-chip--good",
							children: "Potion used: −3 s"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "tf-btn tf-btn--potion",
							onClick: () => {
								g.potionUsed = true;
								setAnnounce("Potion used. Minus 3 seconds.");
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PotionIcon, {}), " Use a potion (cancels one bump)"]
						})
					}),
					bubble && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "tf-bubble",
						role: "status",
						children: bubble
					}),
					hud.hover === "start" && !card && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "tf-tap tf-tap--start",
						children: [
							def.n === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tf-tap__hand",
								"aria-hidden": "true",
								children: "👆"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tf-tap__text",
								children: "Tap to start"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "tf-tap__sub",
								children: ["Tap", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "kb-hint",
									children: ", click or press Space"
								})]
							})
						]
					}),
					hud.hover === "perch" && !card && !confirm && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "tf-tap",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tf-tap__text",
							children: start.maths && start.checks[hud.perches - 1] ? "Tap to fly on" : "A rest. Tap to fly on."
						})
					}),
					hud.hover === "bump" && !confirm && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "tf-tap tf-tap--small",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tf-tap__text",
							children: "Tap to fly again"
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "tf-pad",
				"data-noflap": true,
				onPointerDown: (e) => {
					e.stopPropagation();
					flap();
				},
				onClick: (e) => {
					if (e.detail === 0) flap();
				},
				children: "Tap to flap"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "tf-sr",
				"aria-live": "polite",
				children: announce
			}),
			q && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"data-noflap": true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
					question: shown(q),
					title: "Check!",
					note: "Right answer: 3 seconds off. The clock is stopped.",
					onSubmit: async (value, ms) => {
						const r = await backend.answer(start.seed, q.slot, value, ms);
						return {
							correct: r.correct,
							fact: factText(q.parts, r.answer),
							boxBefore: 0,
							boxAfter: 0,
							answer: r.answer,
							...r.correct ? { reward: "3 seconds off!" } : {}
						};
					},
					onDone: (res) => {
						if (res.correct) g.rightChecks++;
						g.paused = null;
						g.queued = false;
						setCard(null);
					}
				})
			})
		]
	});
}
//#endregion
//#region src/games/toonflap/xmasBeat.ts
/**
* Sky Dash Christmas (a pupil's idea, 26 Nov 2026: "Sky Dash is now like a rhythm dash, but Christmas edition"). In
* December and January Sky Dash plays in Christmas Coast's look, and every wall you pass rings the next note of a jingly
* tune with a beat, and the screen pulses on it, so a good dash plays the whole tune. Looks and sound only: the course,
* the physics and the server's replay are exactly Sky Dash's.
*/
/** Is it Sky Dash Christmas time (Christmas Coast's months) on NZ day `today`? */
var christmasDash = (today) => SEASONAL_LEVELS.some((l) => l.id === "xmas" && inSeason(l, today));
/** Our own little tune (semitones above C5), one note a wall; it loops. */
var TUNE = [
	4,
	7,
	12,
	7,
	9,
	7,
	4,
	0,
	2,
	4,
	7,
	4,
	2,
	0,
	2,
	7,
	4,
	7,
	12,
	14,
	12,
	9,
	7,
	4,
	5,
	4,
	2,
	4,
	0,
	2,
	0,
	-5
];
var context = null;
function note(semi, at, len, volume, type) {
	if (!context) return;
	const osc = context.createOscillator();
	const gain = context.createGain();
	osc.type = type;
	osc.frequency.setValueAtTime(523.25 * Math.pow(2, semi / 12), at);
	gain.gain.setValueAtTime(1e-4, at);
	gain.gain.exponentialRampToValueAtTime(volume, at + .01);
	gain.gain.exponentialRampToValueAtTime(1e-4, at + len);
	osc.connect(gain).connect(context.destination);
	osc.start(at);
	osc.stop(at + len + .02);
}
/** Sleigh-bell shake: a short burst of bright noise. */
function bells(at, volume) {
	if (!context) return;
	const buffer = context.createBuffer(1, Math.floor(context.sampleRate * .12), context.sampleRate);
	const data = buffer.getChannelData(0);
	for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
	const src = context.createBufferSource();
	src.buffer = buffer;
	const hp = context.createBiquadFilter();
	hp.type = "highpass";
	hp.frequency.value = 6e3;
	const gain = context.createGain();
	gain.gain.value = volume;
	src.connect(hp).connect(gain).connect(context.destination);
	src.start(at);
}
/** The beat for wall number `wall` (1, 2, …): a bell note of the tune, a low thump and sleigh bells. */
function playBeat(wall) {
	try {
		context = sharedAudio();
		if (!context) return;
		const now = context.currentTime;
		const semi = TUNE[(wall - 1) % TUNE.length];
		note(semi, now, .5, .16, "sine");
		note(semi + 12, now, .25, .05, "triangle");
		note(-24, now, .18, .22, "sine");
		bells(now, .08);
		bells(now + .15, .05);
	} catch {}
}
//#endregion
//#region src/games/toonflap/DashScreen.tsx
/**
* Sky Dash (docs/TOON-FLAP-PLAN.md, section 9, stage F.7): the classic one-touch mode on an endless course from the run's
* seed. A bump ends the dash unless a spare feather (one for each check answered right) or the revive potion (if the
* pupil brought one) saves it. The score is walls flown past. Flaps are recorded like a level run, and the server replays
* the dash with its own marks (shared/toonflap/dash.ts replayDash), so the score can't be made up.
*/
var STEP_MS = 1e3 / 60;
var MAX_STEPS_A_FRAME = 5;
function DashScreen({ backend, start, progress, picks, today, onFinished, onLeave, talk = () => void 0 }) {
	const course = (0, import_react.useMemo)(() => buildDashCourse(start.seed), [start.seed]);
	const festive = christmasDash(today);
	const beatRef = (0, import_react.useRef)({
		walls: 0,
		pulse: 0
	});
	const attempt = (progress.dashes ?? 0) + 1;
	const best = progress.dashBest ?? 0;
	const { soundOn } = useSound();
	const soundRef = (0, import_react.useRef)(soundOn);
	soundRef.current = soundOn;
	const stageRef = (0, import_react.useRef)(null);
	const canvasRef = (0, import_react.useRef)(null);
	const bubbleTimer = (0, import_react.useRef)(void 0);
	const G = (0, import_react.useRef)(null);
	if (G.current === null) G.current = {
		dash: newDash(course),
		flaps: [],
		queued: false,
		paused: null,
		before: null,
		shake: 0,
		dizzy: 0,
		flapAnim: 0,
		time: 0,
		particles: [],
		finishing: false
	};
	const [bring, setBring] = (0, import_react.useState)(progress.potions > 0);
	const bringRef = (0, import_react.useRef)(bring);
	bringRef.current = bring;
	const [hud, setHud] = (0, import_react.useState)({
		walls: 0,
		feathers: 0,
		hover: "start",
		potionUsed: false
	});
	const [card, setCard] = (0, import_react.useState)(null);
	const [confirm, setConfirm] = (0, import_react.useState)(false);
	const [bubble, setBubble] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [announce, setAnnounce] = (0, import_react.useState)("");
	const talkRef = (0, import_react.useRef)(talk);
	talkRef.current = talk;
	const flyerId = picks.flyer;
	const shiny$1 = shiny(progress, FLYERS.find((f) => f.id === flyerId) ?? FLYERS[0]);
	const say = (text) => {
		talkRef.current(text);
		setBubble(text);
		setAnnounce(text);
		clearTimeout(bubbleTimer.current);
		bubbleTimer.current = setTimeout(() => setBubble(null), 3200);
	};
	const play = (s) => {
		if (soundRef.current) playSound(s);
	};
	const flap = () => {
		const g = G.current;
		if (g.paused || g.finishing) return;
		g.queued = true;
	};
	const flapRef = (0, import_react.useRef)(flap);
	flapRef.current = flap;
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
			if (e.key !== " " && e.key !== "ArrowUp" && e.code !== "Space") return;
			const t = e.target;
			if (t && /^(BUTTON|INPUT|TEXTAREA|SELECT|A)$/.test(t.tagName)) return;
			e.preventDefault();
			if (!e.repeat) flapRef.current();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, []);
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		const stage = stageRef.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !stage || !ctx) return;
		const g = G.current;
		const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
		let dpr = 1;
		let w = 0;
		let h = 0;
		const resize = () => {
			const r = stage.getBoundingClientRect();
			dpr = Math.min(2, window.devicePixelRatio || 1);
			w = Math.max(1, Math.round(r.width));
			h = Math.max(1, Math.round(r.height));
			canvas.width = Math.round(w * dpr);
			canvas.height = Math.round(h * dpr);
		};
		resize();
		const ro = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
		ro?.observe(stage);
		talkRef.current(DASH_LINES.start);
		setAnnounce(DASH_LINES.start);
		const end = () => {
			if (g.finishing) return;
			g.finishing = true;
			g.paused = "end";
			setSaving(true);
			backend.dashFinish(start.seed, encodeFlaps(g.flaps), bringRef.current).then(onFinished, () => onFinished(null));
		};
		const onEvent = (ev, save) => {
			const d = g.dash;
			if (ev === "bump") {
				g.shake = .45;
				g.dizzy = .9;
				play("knock");
				if (save === "feather") say(DASH_LINES.feather);
				else if (save === "potion") say(DASH_LINES.potion);
				else {
					say(DASH_LINES.over);
					end();
				}
			} else if (ev === "perch") {
				play("item");
				const idx = d.run.perches - 1;
				if (start.maths && start.checks[idx]) {
					g.paused = "card";
					setCard(idx);
					talkRef.current(DASH_LINES.check);
				}
			} else if (ev === "finish") {
				play("win");
				end();
			}
		};
		let raf = 0;
		let last = performance.now();
		let acc = 0;
		const frame = (now) => {
			const dt = Math.min(.1, (now - last) / 1e3);
			last = now;
			g.time += dt;
			g.shake = Math.max(0, g.shake - dt);
			g.dizzy = Math.max(0, g.dizzy - dt);
			g.flapAnim = Math.max(0, g.flapAnim - dt);
			const s = g.dash.run;
			if (!g.paused && s.mode !== "done") {
				acc += dt * 1e3;
				let steps = 0;
				while (acc >= STEP_MS && steps < MAX_STEPS_A_FRAME && !g.paused && g.dash.run.mode !== "done") {
					acc -= STEP_MS;
					steps++;
					const flapNow = g.queued;
					g.queued = false;
					if (flapNow) {
						g.flapAnim = .18;
						play("hop");
						g.flaps.push(g.dash.run.t);
					}
					const { event, save } = stepDash(course, g.dash, flapNow, bringRef.current);
					onEvent(event, save);
				}
				if (steps >= MAX_STEPS_A_FRAME) acc = 0;
			} else acc = 0;
			const walls = dashWalls(g.dash);
			const b = beatRef.current;
			b.pulse = Math.max(0, b.pulse - dt * 2.5);
			if (festive && walls > b.walls) {
				b.walls = walls;
				b.pulse = 1;
				if (soundRef.current) playBeat(walls);
			}
			const hover = s.mode === "hover" ? s.hover : null;
			setHud((o) => o.walls === walls && o.feathers === g.dash.feathers && o.hover === hover && o.potionUsed === g.dash.potionUsed ? o : {
				walls,
				feathers: g.dash.feathers,
				hover,
				potionUsed: g.dash.potionUsed
			});
			stepTrail(g.particles, s.x, s.y, dt, s.mode === "fly" && !g.paused);
			const pose = g.dizzy > 0 ? "dizzy" : s.mode === "hover" && s.hover === "perch" ? "perched" : g.flapAnim > 0 ? "up" : "glide";
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			drawScene(ctx, {
				course,
				state: s,
				w,
				h,
				time: g.time,
				reduced,
				shake: reduced ? 0 : g.shake * 24,
				flyer: flyerId,
				shiny: shiny$1,
				trail: picks.trail,
				particles: g.particles,
				pose,
				labels: null,
				ghostPath: false,
				look: picks.looks?.[flyerId],
				...festive ? {
					world: 11,
					beat: b.pulse
				} : {}
			});
			raf = requestAnimationFrame(frame);
		};
		raf = requestAnimationFrame(frame);
		return () => {
			cancelAnimationFrame(raf);
			ro?.disconnect();
			clearTimeout(bubbleTimer.current);
		};
	}, []);
	const g = G.current;
	const askLeave = () => {
		if (g.paused === "card" || g.finishing) return;
		g.before = g.paused;
		g.paused = "leave";
		setConfirm(true);
	};
	const stay = () => {
		g.paused = g.before;
		g.before = null;
		g.queued = false;
		setConfirm(false);
	};
	const q = card !== null ? start.checks[card] : null;
	const feathers = Array.from({ length: 3 }, (_, i) => i < hud.feathers);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "tf-play tf-play--dash",
		onPointerDown: (e) => {
			if (e.target.closest("[data-noflap]")) return;
			flap();
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "tf-stage",
				ref: stageRef,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
						ref: canvasRef,
						className: "tf-canvas",
						role: "img",
						"aria-label": "Sky Dash. Tap, click or press Space to flap. One bump ends the dash."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "tf-hud",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "tf-hud__left",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "tf-time",
									"aria-label": `${hud.walls} walls`,
									children: [hud.walls, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: " walls" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tf-chip",
									"aria-label": `${hud.feathers} spare feathers`,
									title: "Spare feathers: each saves you from one bump",
									children: feathers.map((on, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										style: { opacity: on ? 1 : .3 },
										children: "🪶"
									}, i))
								}),
								hud.potionUsed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tf-chip tf-chip--good",
									children: "Potion used"
								}),
								festive && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "tf-chip tf-chip--xmas",
									children: ["Sky Dash Christmas · Attempt ", attempt]
								}),
								festive && best > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "tf-xmasbar",
									role: "img",
									"aria-label": `${Math.min(100, Math.round(hud.walls / best * 100))}% of your best`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${Math.min(100, hud.walls / best * 100)}%` } }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: hud.walls >= best ? "New best!" : `${Math.round(hud.walls / best * 100)}% to your best` })]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "tf-hud__right",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "tf-btn tf-btn--small",
								"data-noflap": true,
								onClick: askLeave,
								children: "Leave"
							})
						})]
					}),
					confirm && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "tf-confirm",
						role: "alertdialog",
						"aria-label": "Leave this dash?",
						"data-noflap": true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "tf-confirm__box",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Leave this dash?" }) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "It won't be saved." }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "tf-row",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "tf-btn",
										onClick: stay,
										autoFocus: true,
										children: "Keep flying"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "tf-btn tf-btn--ghost",
										onClick: onLeave,
										children: "Leave"
									})]
								})
							]
						})
					}),
					saving && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "tf-saving",
						role: "status",
						children: "Checking your dash…"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "tf-dock",
				children: [
					bubble && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "tf-bubble",
						role: "status",
						children: bubble
					}),
					hud.hover === "start" && !card && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "tf-tap tf-tap--start",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tf-tap__text",
								children: festive ? "Sky Dash Christmas! Tap to start" : "Tap to start"
							}),
							festive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tf-tap__sub",
								children: "Every wall rings the next note of the tune. Fly far to hear it all! (A pupil’s idea)"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tf-tap__sub",
								children: "One bump ends the dash. Checks give spare feathers."
							}),
							progress.potions > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "tf-dash-potion",
								"data-noflap": true,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: bring,
										onChange: (e) => setBring(e.target.checked)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PotionIcon, {}),
									" Bring a revive potion (used only if a bump would end the dash)"
								]
							})
						]
					}),
					hud.hover === "perch" && !card && !confirm && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "tf-tap",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tf-tap__text",
							children: "Tap to fly on"
						})
					}),
					hud.hover === "bump" && !confirm && !saving && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "tf-tap tf-tap--small",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tf-tap__text",
							children: "Tap to fly again"
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "tf-pad",
				"data-noflap": true,
				onPointerDown: (e) => {
					e.stopPropagation();
					flap();
				},
				onClick: (e) => {
					if (e.detail === 0) flap();
				},
				children: "Tap to flap"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "tf-sr",
				"aria-live": "polite",
				children: announce
			}),
			q && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"data-noflap": true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
					question: {
						id: q.slot,
						parts: q.parts,
						spoken: q.spoken,
						prompt: q.prompt,
						choices: q.choices,
						choiceLabels: q.choiceLabels,
						maxLength: q.maxLength,
						input: q.input,
						figure: q.figure
					},
					title: "Check!",
					note: "Right answer: a spare feather. The dash is paused.",
					onSubmit: async (value, ms) => {
						const r = await backend.answer(start.seed, q.slot, value, ms);
						return {
							correct: r.correct,
							fact: factText(q.parts, r.answer),
							boxBefore: 0,
							boxAfter: 0,
							answer: r.answer,
							...r.correct ? { reward: "A spare feather!" } : {}
						};
					},
					onDone: (res) => {
						if (res.correct) earnFeather(g.dash);
						g.paused = null;
						g.queued = false;
						setCard(null);
					}
				})
			})
		]
	});
}
//#endregion
//#region src/games/toonflap/DashResults.tsx
/** After a Sky Dash: walls flown past, the best, and the class board this season (docs/TOON-FLAP-PLAN.md, section 9). */
function DashBoardTable({ board }) {
	const rows = board.rows.some((r) => r.me) || !board.mine ? board.rows : [...board.rows, board.mine];
	if (rows.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "tf-dim",
		children: "No dashes in your class yet this season."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
		className: "tf-table tf-board",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", {
				className: "tf-h3",
				children: "Class board this season"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
					scope: "col",
					children: "Place"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
					scope: "col",
					children: "Name"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
					scope: "col",
					children: "Walls"
				})
			] }) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
				className: r.me ? "tf-board__me" : void 0,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: r.place }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: r.me && r.name !== "You" ? `${r.name} (you)` : r.name }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: r.walls })
				]
			}, `${r.place}-${i}`)) })
		]
	});
}
function DashResults({ reply, onAgain, onMap, talk }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		heading.current?.focus();
		talk?.(!reply ? RESULT_LINES.notChecked : reply.seasonBest ? DASH_LINES.seasonBest : DASH_LINES.over);
	}, []);
	if (!reply) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "tf-results",
		"aria-labelledby": "tf-res-h",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "tf-res-h",
				className: "tf-h",
				tabIndex: -1,
				ref: heading,
				children: "Sky Dash"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "tf-card-note",
				children: RESULT_LINES.notChecked
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "tf-row",
				children: [onAgain && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "tf-btn tf-btn--big",
					"data-key": "enter",
					onClick: onAgain,
					children: "Dash again"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "tf-btn tf-btn--ghost",
					"data-key": onAgain ? "esc" : "enter esc",
					onClick: onMap,
					children: "Map"
				})]
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "tf-results",
		"aria-labelledby": "tf-res-h",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "tf-res-h",
				className: "tf-h",
				tabIndex: -1,
				ref: heading,
				children: "Sky Dash"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "tf-results__main",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "tf-results__big",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "tf-results__time",
							"aria-label": `${reply.walls} walls`,
							children: [reply.walls, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: " walls" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "tf-dim",
							children: [
								"Your best ever: ",
								reply.best,
								" walls"
							]
						}),
						reply.feathersUsed > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"🪶 Spare feathers saved you ",
							reply.feathersUsed,
							" ",
							reply.feathersUsed === 1 ? "time" : "times",
							"."
						] }),
						reply.potionUsed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PotionIcon, { size: 18 }), " Your potion brought you back once."] })
					]
				}), reply.board && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashBoardTable, { board: reply.board })]
			}),
			(reply.seasonBest || reply.newBest) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "tf-party",
				role: "status",
				children: [reply.newBest && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "tf-party__line",
					children: "⭐ New best ever!"
				}), reply.seasonBest && !reply.newBest && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "tf-party__line",
					children: ["⭐ ", DASH_LINES.seasonBest]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "tf-row tf-row--end",
				children: [onAgain && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "tf-btn tf-btn--big tf-btn--play",
					"data-key": "enter",
					onClick: onAgain,
					children: "Dash again"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "tf-btn tf-btn--ghost",
					"data-key": onAgain ? "esc" : "enter esc",
					onClick: onMap,
					children: "Map"
				})]
			})
		]
	});
}
//#endregion
//#region src/games/toonflap/century.ts
/**
* Century Club looks for Toon Flap (shared/century/unlocks.ts): the Ladder Lark flyer and the Rainbow-rung trail. They are
* looks only. The server's saved picks only know the earned flyers and trails, so these two are remembered on this device
* and laid over the saved picks; the flight, hit box and scores are the same.
*/
var LARK = "century-lark";
var RUNG_TRAIL = "century-trail";
var LARK_UNLOCK = "toonflap-lark";
var TRAIL_UNLOCK = "toonflap-trail";
var KEY = "toonflap-century";
var readCentury = () => {
	try {
		const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
		return {
			lark: v?.lark === true,
			trail: v?.trail === true
		};
	} catch {
		return {
			lark: false,
			trail: false
		};
	}
};
var saveCentury = (c) => {
	try {
		localStorage.setItem(KEY, JSON.stringify(c));
	} catch {}
};
/** The saved picks with the century looks laid over them. Still locked (or days not loaded)? The normal look. */
var withCentury = (saved, c, days) => ({
	flyer: c.lark && hasUnlock("toonflap-lark", days ?? 0) ? LARK : saved.flyer,
	trail: c.trail && hasUnlock("toonflap-trail", days ?? 0) ? RUNG_TRAIL : saved.trail,
	...saved.looks ? { looks: saved.looks } : {}
});
//#endregion
//#region src/games/toonflap/Hangar.tsx
/** The Hangar: pick any flyer and trail you have unlocked. They only change how the bird looks, never how it flies. */
var reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
/** A small canvas that draws a flyer (and, if given, its trail behind it) with the same code the run uses. */
function FlyerCanvas({ flyer, trail, gold, size, label, look }) {
	const ref = (0, import_react.useRef)(null);
	const lookKey = `${look?.colour ?? ""}|${look?.hat ?? ""}|${look?.sticker ?? ""}`;
	(0, import_react.useEffect)(() => {
		const canvas = ref.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx) return;
		const dpr = Math.min(2, window.devicePixelRatio || 1);
		const w = trail ? size * 2 : size;
		canvas.width = w * dpr;
		canvas.height = size * dpr;
		const still = reducedMotion();
		let raf = 0;
		let lastDraw = 0;
		const draw = (now) => {
			if (now - lastDraw > 50 || still) {
				lastDraw = now;
				const t = still ? 0 : now / 1e3;
				ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
				ctx.clearRect(0, 0, w, size);
				if (trail) drawTrailSwatch(ctx, trail, size * 1.1, size, t);
				drawFlyer(ctx, flyer, trail ? size * 1.5 : size / 2, size / 2 + (still ? 0 : Math.sin(t * 3) * size * .03), size * .78, "glide", gold, t, look);
			}
			if (!still) raf = requestAnimationFrame(draw);
		};
		draw(0);
		if (!still) raf = requestAnimationFrame(draw);
		return () => cancelAnimationFrame(raf);
	}, [
		flyer,
		trail,
		gold,
		size,
		lookKey
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref,
		className: "tf-fcanvas",
		style: {
			width: trail ? size * 2 : size,
			height: size
		},
		role: label ? "img" : void 0,
		"aria-label": label,
		"aria-hidden": label ? void 0 : true
	});
}
function TrailCanvas({ trail, size }) {
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const canvas = ref.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx) return;
		const dpr = Math.min(2, window.devicePixelRatio || 1);
		canvas.width = size * 2 * dpr;
		canvas.height = size * dpr;
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		drawTrailSwatch(ctx, trail, size * 2, size, 0);
	}, [trail, size]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref,
		className: "tf-fcanvas",
		style: {
			width: size * 2,
			height: size
		},
		"aria-hidden": "true"
	});
}
function Hangar({ progress, today, picks, days, onPick, onBack }) {
	const flyers = flyersUnlocked(progress, today);
	const trails = trailsUnlocked(progress);
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	const how = (f) => {
		if (f.window) return "Free for everyone until Boxing Day (26 December)";
		if (f.cleanOn) return `Fly ${levelById(f.cleanOn)?.name ?? ""} with no bumps (December and January)`;
		if (f.allPresents) {
			const sky = levelById(f.allPresents);
			return `Grab every ${sky ? pickupOf(sky).one : "present"} in one flight of ${sky?.name ?? ""} (${sky ? seasonWords(sky) : ""})`;
		}
		if (f.bossWins) return `Beat ${levelById(f.bossWins)?.boss?.name ?? "the boss"} 5 times`;
		if (f.id === "silver-screen") return "Gold on all 10 World 2 levels";
		if (f.level === null) return "Gold on every level";
		const sky = levelById(f.level);
		const seasonal = sky?.months ? ` (${seasonWords(sky)})` : "";
		const left = finishesToUnlock(progress, f.level);
		const name = levelById(f.level)?.name ?? "";
		const runs = unlockRuns(f.level);
		return `Finish ${name} ${runs} times${left < runs ? ` (${left} to go)` : ""}${seasonal}`;
	};
	const larkOpen = hasUnlock(LARK_UNLOCK, days ?? 0);
	const rungOpen = hasUnlock(TRAIL_UNLOCK, days ?? 0);
	const lookOf = (id) => picks.looks?.[id] ?? {};
	const setLook = (id, next) => {
		const clean = {};
		if (next.colour) clean.colour = next.colour;
		if (next.hat) clean.hat = next.hat;
		if (next.sticker) clean.sticker = next.sticker;
		const looks = { ...picks.looks ?? {} };
		if (clean.colour || clean.hat || clean.sticker) looks[id] = clean;
		else delete looks[id];
		onPick({
			...picks,
			looks
		});
	};
	const canDress = picks.flyer !== "century-lark" && flyers.includes(picks.flyer);
	const hats = hatsUnlocked(progress);
	const stickers = stickersUnlocked(progress);
	const current = picks.flyer === "century-lark" ? { name: "Ladder Lark" } : FLYERS.find((f) => f.id === picks.flyer) ?? FLYERS[0];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "tf-hangar",
		"aria-labelledby": "tf-hangar-h",
		style: paintedBackground(screenArt("hangar")),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "tf-map__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "tf-hangar-h",
					className: "tf-h",
					tabIndex: -1,
					ref: heading,
					children: "Hangar"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "tf-btn",
					"data-key": "enter esc",
					onClick: onBack,
					children: "Back to the map"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "tf-hangar__now",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlyerCanvas, {
					flyer: picks.flyer,
					trail: picks.trail,
					gold: picks.flyer === "century-lark" ? false : shiny(progress, current),
					size: 96,
					label: `Your flyer: ${current.name}`,
					look: canDress ? lookOf(picks.flyer) : void 0
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: current.name }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "tf-dim",
						children: [picks.trail ? `Trail: ${picks.trail === "century-trail" ? "Rainbow-rung trail" : TRAILS.find((t) => t.id === picks.trail)?.name}` : "No trail", ". Every flyer flies the same."]
					})
				] })]
			}),
			canDress && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "tf-shop",
				role: "group",
				"aria-label": "Flyer Workshop",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "tf-h3",
						children: "Flyer Workshop 🎨"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "tf-dim",
						children: [
							"Dress up your ",
							current.name,
							". It only changes how it looks, never how it flies."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "tf-shop__label",
						children: "Colour"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "tf-shop__row",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "tf-swatch tf-swatch--none",
							"aria-pressed": !lookOf(picks.flyer).colour,
							onClick: () => setLook(picks.flyer, {
								...lookOf(picks.flyer),
								colour: void 0
							}),
							children: "None"
						}), COLOURS.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "tf-swatch",
							style: { background: k.hex },
							"aria-label": k.name,
							title: k.name,
							"aria-pressed": lookOf(picks.flyer).colour === k.id,
							onClick: () => setLook(picks.flyer, {
								...lookOf(picks.flyer),
								colour: k.id
							})
						}, k.id))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "tf-shop__label",
						children: "Hat"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "tf-shop__row",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "tf-extra",
							"aria-pressed": !lookOf(picks.flyer).hat,
							onClick: () => setLook(picks.flyer, {
								...lookOf(picks.flyer),
								hat: void 0
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tf-extra__pic",
								"aria-hidden": "true",
								children: "–"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tf-extra__name",
								children: "No hat"
							})]
						}), HATS.map((h) => {
							const have = hats.includes(h.id);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "tf-extra",
								"data-locked": !have || void 0,
								"aria-disabled": !have || void 0,
								"aria-pressed": have ? lookOf(picks.flyer).hat === h.id : void 0,
								onClick: () => have && setLook(picks.flyer, {
									...lookOf(picks.flyer),
									hat: h.id
								}),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "tf-extra__pic",
										"aria-hidden": "true",
										children: h.emoji
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "tf-extra__name",
										children: h.name
									}),
									!have && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "tf-extra__how",
										children: h.how
									})
								]
							}, h.id);
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "tf-shop__label",
						children: "Sticker"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "tf-shop__row",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "tf-extra",
							"aria-pressed": !lookOf(picks.flyer).sticker,
							onClick: () => setLook(picks.flyer, {
								...lookOf(picks.flyer),
								sticker: void 0
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tf-extra__pic",
								"aria-hidden": "true",
								children: "–"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tf-extra__name",
								children: "No sticker"
							})]
						}), STICKERS.map((st) => {
							const have = stickers.includes(st.id);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "tf-extra",
								"data-locked": !have || void 0,
								"aria-disabled": !have || void 0,
								"aria-pressed": have ? lookOf(picks.flyer).sticker === st.id : void 0,
								onClick: () => have && setLook(picks.flyer, {
									...lookOf(picks.flyer),
									sticker: st.id
								}),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "tf-extra__pic",
										"aria-hidden": "true",
										children: st.emoji
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "tf-extra__name",
										children: st.name
									}),
									!have && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "tf-extra__how",
										children: st.how
									})
								]
							}, st.id);
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "tf-h3",
				children: "Flyers"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "tf-grid",
				children: [FLYERS.map((f) => {
					const have = flyers.includes(f.id);
					const gold = shiny(progress, f);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "tf-card",
						"data-locked": !have || void 0,
						"data-gold": have && gold || void 0,
						"aria-pressed": have ? picks.flyer === f.id : void 0,
						"aria-disabled": !have || void 0,
						onClick: () => have && onPick({
							...picks,
							flyer: f.id
						}),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlyerCanvas, {
								flyer: f.id,
								gold: have && gold,
								size: 72,
								look: have ? lookOf(f.id) : void 0
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tf-card__name",
								children: f.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tf-card__sub",
								children: have ? gold ? "Shiny! Gold earned" : picks.flyer === f.id ? "Flying with this one" : "Tap to pick" : how(f)
							}),
							f.drawnByPupils && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tf-card__sub tf-kids",
								children: "Drawn by our pupils"
							})
						]
					}) }, f.id);
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "tf-card",
					"data-locked": !larkOpen || void 0,
					"aria-pressed": larkOpen ? picks.flyer === LARK : void 0,
					"aria-disabled": !larkOpen || void 0,
					onClick: () => larkOpen && onPick({
						...picks,
						flyer: "century-lark"
					}),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlyerCanvas, {
							flyer: LARK,
							gold: false,
							size: 72
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tf-card__name",
							children: "Ladder Lark"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tf-card__sub",
							children: larkOpen ? picks.flyer === "century-lark" ? "Flying with this one" : "Tap to pick" : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CenturyLock, { unlock: LARK_UNLOCK })
						})
					]
				}) })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "tf-h3",
				children: "Trails"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "tf-grid",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "tf-card",
						"aria-pressed": picks.trail === null,
						onClick: () => onPick({
							...picks,
							trail: null
						}),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tf-fcanvas tf-none",
								"aria-hidden": "true",
								children: "–"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tf-card__name",
								children: "No trail"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tf-card__sub",
								children: picks.trail === null ? "Picked" : "Tap to pick"
							})
						]
					}) }),
					TRAILS.map((t) => {
						const have = trails.includes(t.id);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "tf-card",
							"data-locked": !have || void 0,
							"aria-pressed": have ? picks.trail === t.id : void 0,
							"aria-disabled": !have || void 0,
							onClick: () => have && onPick({
								...picks,
								trail: t.id
							}),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrailCanvas, {
									trail: t.id,
									size: 56
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tf-card__name",
									children: t.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tf-card__sub",
									children: have ? picks.trail === t.id ? "Picked" : "Tap to pick" : t.how
								})
							]
						}) }, t.id);
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "tf-card",
						"data-locked": !rungOpen || void 0,
						"aria-pressed": rungOpen ? picks.trail === RUNG_TRAIL : void 0,
						"aria-disabled": !rungOpen || void 0,
						onClick: () => rungOpen && onPick({
							...picks,
							trail: "century-trail"
						}),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrailCanvas, {
								trail: RUNG_TRAIL,
								size: 56
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tf-card__name",
								children: "Rainbow-rung trail"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tf-card__sub",
								children: rungOpen ? picks.trail === "century-trail" ? "Picked" : "Tap to pick" : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CenturyLock, { unlock: TRAIL_UNLOCK })
							})
						]
					}) })
				]
			})
		]
	});
}
//#endregion
//#region src/games/toonflap/HowToPlay.tsx
/** How to play, on its own page. Every number is read from the game's settings (shared/toonflap/config.ts). */
var sec = (steps) => steps / 60;
function HowToPlay({ onBack }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "tf-howto",
		"aria-labelledby": "tf-how-h",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "tf-map__top",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "tf-how-h",
				className: "tf-h",
				tabIndex: -1,
				ref: heading,
				children: "How to play"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "tf-btn",
				"data-key": "enter esc",
				onClick: onBack,
				children: "Back"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "tf-howto__body",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "tf-h3",
					children: "Flying"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Tap, click or press ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Space" }),
					" to flap. Each flap lifts your bird up. Gravity pulls it down. Fly through the gaps to reach the nest. Your time counts up. Beat it next time!"
				] })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "tf-h3",
					children: "Bumps"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"If you hit a wall, the floor or the top, it is just ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [sec(180), " seconds"] }),
					" added. You never have to start again. Tap to fly on."
				] })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "tf-h3",
					children: "Checks"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"A perch is a check. Your bird lands and ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "the clock stops" }),
					". Answer the maths question. Get it right and ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [sec(180), " seconds"] }),
					" come off. Get it wrong and nothing is lost: you see the right answer."
				] })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "tf-h3",
					children: "Answer gaps"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"A sign shows a quick sum. The next wall has gaps with numbers. Fly through the one with the right answer for a tailwind: ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [sec(120), " seconds"] }),
					" off. The first gap you fly through is your answer. The results tell you how you did."
				] })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "tf-h3",
					children: "Medals"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Every finish earns a medal. Bronze, silver or gold, from your time. Few bumps and right answers are the way to gold." })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "tf-h3",
					children: "Gentle wings 🪶"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Slower (",
					Math.round(GENTLE_SPEED * 100),
					"% speed) and wider gaps. You can use it on any level. Finishing still opens the next level. Gold needs normal wings."
				] })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "tf-h3",
						children: "Flyers, trails and potions"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Finish a level ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [UNLOCK_RUNS.easy, " times"] }),
						" to unlock its flyer (",
						UNLOCK_RUNS.hard,
						" times from level ",
						6,
						"). Win gold to make it shiny. Trails are earned too. They only change how your bird looks, never how it flies."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Sometimes you earn a 🧪 revive potion. Hold up to ",
						3,
						". Use one in a run to cancel a bump."
					] })
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "tf-h3",
					children: "Sky Dash ☄️"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Opens when you finish level ",
					5,
					". The classic way: ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "one bump and the dash is over" }),
					". It goes on and gets harder. Your score is how many walls you fly past. Every ",
					30,
					" seconds there is a check: get it right for a ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "spare feather" }),
					" 🪶 that saves you from one bump (hold up to ",
					3,
					"). Bring a revive potion to come back once. Your best this season goes on your class board."
				] })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "tf-h3",
						children: "The 10 worlds"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Finish a level to open the next one. ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "One new level opens each day" }),
						", so come back tomorrow for the next world. You can fly any open level as often as you like."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "tf-howto__levels",
						children: LEVELS.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [l.name, "."] }),
							" ",
							l.newThing
						] }, l.id))
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "tf-h3",
						children: "World 2: Toon Studios 🎬"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Finish Cosmic Storm to open ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "World 2" }),
						": levels 11 to 20, each in a new cartoon style with something new to fly through. Right answers still take time off, and in Brick Town the right gap bursts the whole wall for ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [sec(180), " seconds"] }),
						" off. Each level has its own flyer, and gold on all 10 unlocks the ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Silver Screen Star" }),
						"."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "tf-howto__levels",
						start: 11,
						children: LEVELS2.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [l.name, "."] }),
							" ",
							l.newThing
						] }, l.id))
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "tf-h3",
					children: "Boss flights 💥"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Each boss waits after a level: ",
					BOSS_LEVELS.map((b) => `${b.boss?.name} (after ${[...LEVELS, ...LEVELS2].find((l) => l.id === b.boss?.after)?.name})`).join(", "),
					". The boss hangs in the sky and throws things that push you. Fly through the ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "right answer gap" }),
					" to hit it. ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [3, " hits"] }),
					" and you win! Bumps only add time. They never end the fight. Beat a boss ",
					5,
					" times to unlock its flyer."
				] })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "tf-h3",
					children: "The Weekly Cup 🏆"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Opens when you finish Donut Town. Each week has 3 levels, the same for everyone. Fly them any time from Monday to ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Friday 3 pm" }),
					". Your best time on each one is added up, and your class board shows who is quickest. The top 3 in each class win a Toon Cup. Gentle wings flights do not count."
				] })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "tf-h3",
					children: "The Flyer Workshop 🎨"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "In the Hangar, pick a colour, a hat and a sticker for any flyer you have unlocked. Some hats and stickers are earned by beating bosses or finishing special levels. It only changes how your flyer looks, never how it flies." })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "tf-h3",
					children: "Matariki Sky ⭐ and Easter Egg Sky 🥚"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Two special skies that come once a year. ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Matariki Sky" }),
					" is a winter night sky, open in June and July. Collect the glowing stars as you fly. ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Easter Egg Sky" }),
					" is a bright spring sky, open in April. Find the hidden eggs. In both, 3 stars or eggs make a revive potion. Grab every one in a single flight to unlock a special flyer."
				] })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "tf-h3",
					children: "Christmas Coast 🎄"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"A special summer Christmas level, open in ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "December and January" }),
					" once you have finished Toon Garden. Grab the 🎁 presents as you fly. Get every present in one flight to unlock the ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Santa Fantail" }),
					". Finish it ",
					5,
					" times for the ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Surf Sleigh" }),
					", and win gold for a candy cane trail. Flyers you unlock stay all year."
				] })] })
			]
		})]
	});
}
//#endregion
//#region src/games/toonflap/ResultsScreen.tsx
/** The results: the time, the medal, where every second went, and what you unlocked (docs/TOON-FLAP-PLAN.md, section 7). */
var secs = (steps) => (steps / 60).toFixed(1);
function ResultsScreen({ reply, today, level, gentle, maths, onNext, onAgain, onMap, talk }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		heading.current?.focus();
		if (!reply.valid) return talk?.(RESULT_LINES.notChecked);
		const u = reply.unlocks;
		const allGifts = !!reply.presents && reply.presents.got === reply.presents.of;
		const pickLine = levelByN(level)?.id === "xmas" ? RESULT_LINES.allPresents : RESULT_LINES.allFound;
		const bossLine = u.boss ? u.boss.win ? RESULT_LINES.bossWin : RESULT_LINES.bossLoss : null;
		const news = bossLine && !u.flyers.length ? bossLine : u.levelTomorrow ? RESULT_LINES.tomorrow : u.newLevel ? RESULT_LINES.newLevel : u.flyers.length ? RESULT_LINES.flyer : allGifts ? pickLine : u.flyers.length ? RESULT_LINES.flyer : u.newGold ? RESULT_LINES.newGold : u.potion ? RESULT_LINES.potion : u.trails.length ? RESULT_LINES.trail : null;
		talk?.(news ?? MEDAL_LINE[reply.medal]);
	}, []);
	const def = levelByN(level) ?? LEVELS[0];
	const { score, unlocks } = reply;
	const pick = pickupOf(def);
	const bossName = def.boss?.name ?? def.name;
	const giftFlyer = FLYERS.find((f) => f.allPresents === def.id);
	if (!reply.valid) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "tf-results",
		"aria-labelledby": "tf-res-h",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "tf-res-h",
				className: "tf-h",
				tabIndex: -1,
				ref: heading,
				children: def.name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "tf-card-note",
				children: RESULT_LINES.notChecked
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "tf-row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "tf-btn tf-btn--big",
					"data-key": "enter",
					onClick: onAgain,
					children: "Fly again"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "tf-btn tf-btn--ghost",
					"data-key": "esc",
					onClick: onMap,
					children: "Map"
				})]
			})
		]
	});
	const bumps = Math.round(score.bumpSteps / 180);
	const checks = Math.round(score.checkBonus / 180);
	const tails = Math.round(score.tailwind / (def.features.includes("smash") ? 180 : 120));
	const nextDef = trailPlace(level) > 0 ? TRAIL[trailPlace(level)] : void 0;
	const nextOpen = !!nextDef && levelOpen(reply.progress, nextDef.n, today);
	const newFlyers = unlocks.flyers.map((id) => FLYERS.find((f) => f.id === id)).filter((f) => !!f);
	const newTrails = unlocks.trails.map((id) => TRAILS.find((t) => t.id === id)).filter((t) => !!t);
	const celebrate = unlocks.newLevel || newFlyers.length > 0 || newTrails.length > 0 || unlocks.potion || unlocks.newGold || unlocks.newBest;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "tf-results",
		"aria-labelledby": "tf-res-h",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "tf-res-h",
				className: "tf-h",
				tabIndex: -1,
				ref: heading,
				children: def.name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "tf-results__main",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "tf-results__big",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "tf-results__time",
							"aria-label": `Your time: ${fmtSeconds(score.seconds)}`,
							children: [
								score.seconds.toFixed(1),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: " s" }),
								gentle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tf-feather",
									title: "Gentle wings",
									role: "img",
									"aria-label": "Gentle wings",
									children: "🪶"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "tf-results__medal",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tf-results__medalicon",
									"aria-hidden": "true",
									children: MEDAL_ICON[reply.medal]
								}),
								" ",
								MEDAL_WORD[reply.medal]
							]
						}),
						gentle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "tf-dim",
							children: "Gentle wings finish. Gold needs normal wings."
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "tf-table",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", {
						className: "tf-sr",
						children: "Where your seconds went"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "row",
							children: "Flying time"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [secs(score.flying), " s"] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
							scope: "row",
							children: [
								"Bumps (",
								bumps,
								" × 3 s)"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [
							"+",
							secs(score.bumpSteps),
							" s"
						] })] }),
						score.potion && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
							scope: "row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PotionIcon, { size: 18 }), " Potion"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [
							"−",
							secs(180),
							" s"
						] })] }),
						maths && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
							scope: "row",
							children: [
								"Checks right (",
								checks,
								" × 3 s)"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [
							"−",
							secs(score.checkBonus),
							" s"
						] })] }),
						maths && def.answerWalls > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
							scope: "row",
							children: [
								"Tailwinds (",
								tails,
								" × 2 s)"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [
							"−",
							secs(score.tailwind),
							" s"
						] })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "tf-table__total",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								children: "Your time"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [score.seconds.toFixed(1), " s"] })]
						})
					] })]
				})]
			}),
			maths && reply.signs.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "tf-signs",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "tf-h3",
					children: "Answer signs"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: reply.signs.map((s, i) => {
					const ok = s.picked !== null && s.picked === s.right;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: ok ? "tf-sign-row tf-sign-row--ok" : "tf-sign-row",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tf-sign-row__sum",
							children: factText(s.parts, s.answer)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ok ? "✓ Right gap. Tailwind!" : s.picked === null ? "No gap picked" : "Different gap this time" })]
					}, i);
				}) })]
			}),
			reply.presents && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "tf-gifts",
				role: "status",
				children: [
					pick.emoji,
					" ",
					reply.presents.got === reply.presents.of ? `Every ${pick.one}! All ${reply.presents.of}.` : `${reply.presents.got} of ${reply.presents.of} ${pick.many}.`,
					reply.presents.got < reply.presents.of && giftFlyer && !reply.progress.seasonal?.[def.id]?.allPresents ? ` Grab them all in one flight to unlock the ${giftFlyer.name}.` : ""
				]
			}),
			unlocks.boss && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: unlocks.boss.win ? "tf-party tf-bossline tf-bossline--win" : "tf-card-note tf-bossline",
				role: "status",
				children: unlocks.boss.win ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "tf-party__line",
					children: ["💥 ", bossWinText(bossName)]
				}), unlocks.boss.first && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "tf-party__line",
					children: [
						"🎉 Your very first win against ",
						bossName,
						"! Beat it again to earn its flyer."
					]
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: bossLossText(bossName, Math.min(unlocks.boss.hits, 3), 3) }) })
			}),
			celebrate && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "tf-party",
				role: "status",
				children: [
					unlocks.newGold && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "tf-party__line",
						children: "🥇 A new gold! That flyer is shiny now."
					}),
					unlocks.newBest && !unlocks.firstFinish && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "tf-party__line",
						children: "⭐ New best time!"
					}),
					unlocks.potion && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "tf-party__line",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PotionIcon, { size: 28 }),
							" ",
							unlocks.potionFromPresents ? "3 presents made a revive potion!" : "You earned a revive potion!"
						]
					}),
					unlocks.newLevel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "tf-party__line",
						children: ["🗺️ ", RESULT_LINES.newLevel]
					}),
					newFlyers.map((f) => f && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "tf-party__item",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlyerCanvas, {
							flyer: f.id,
							gold: false,
							size: 72
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "tf-party__line",
							children: ["You unlocked a new flyer! ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: f.name })]
						})]
					}, f.id)),
					newTrails.map((t) => t && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "tf-party__item",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrailCanvas, {
							trail: t.id,
							size: 56
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "tf-party__line",
							children: [
								RESULT_LINES.trail,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: t.name })
							]
						})]
					}, t.id))
				]
			}),
			unlocks.levelTomorrow && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "tf-card-note",
				role: "status",
				children: RESULT_LINES.tomorrow
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "tf-row tf-row--end",
				children: [
					nextOpen && nextDef && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "tf-btn tf-btn--big tf-btn--play",
						"data-key": "enter",
						onClick: () => onNext(nextDef.n),
						children: ["Next level: ", nextDef.name]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: nextOpen ? "tf-btn" : "tf-btn tf-btn--big tf-btn--play",
						"data-key": nextOpen ? void 0 : "enter",
						onClick: onAgain,
						children: "Fly again"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "tf-btn tf-btn--ghost",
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
//#region src/games/toonflap/ToonFlapGame.tsx
/**
* Toon Flap: the map, the Hangar, How to play, the run and the results (docs/TOON-FLAP-PLAN.md). The game only talks to the
* backend it is given: the trial one in the preview, the school's server in stage F.3.
*/
var GENTLE_KEY = "toonflap-gentle";
var readGentle = () => {
	try {
		return localStorage.getItem(GENTLE_KEY) === "1";
	} catch {
		return false;
	}
};
function ToonFlapGame({ backend, extra, onServer = false }) {
	const [screen, setScreen] = (0, import_react.useState)("map");
	const rootRef = (0, import_react.useRef)(null);
	useGameKeys(rootRef, screen !== "play" && screen !== "dash");
	const [loaded, setLoaded] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const [gentle, setGentle] = (0, import_react.useState)(readGentle);
	const [run, setRun] = (0, import_react.useState)(null);
	const [level, setLevel] = (0, import_react.useState)(1);
	const [reply, setReply] = (0, import_react.useState)(null);
	const [dashReply, setDashReply] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [help, setHelp] = (0, import_react.useState)(readHelp);
	const days = useCenturyDays();
	const [century, setCentury] = (0, import_react.useState)(readCentury);
	const [guide, setGuide] = (0, import_react.useState)(false);
	const [tip, setTip] = (0, import_react.useState)(false);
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
	const chooseGentle = (on) => {
		setGentle(on);
		try {
			localStorage.setItem(GENTLE_KEY, on ? "1" : "0");
		} catch {}
	};
	const chooseHelp = (h) => {
		setHelp(h);
		saveHelp(h);
	};
	const begin = async (n, replayGuide = false) => {
		setBusy(true);
		setError(null);
		try {
			const def = levelByN(n) ?? LEVELS[0];
			const r = await backend.start(def.id, gentle);
			const p = loaded?.progress;
			const finishes = p ? levelRecord(p, def.id).finishes : 0;
			const never = !p || Object.values(p.levels).every((l) => !l || l.finishes === 0);
			if (replayGuide) setGuideSkipped(false);
			setGuide(n === 1 && (replayGuide || never && !guideSkipped()));
			setTip(showTip(help, finishes));
			setLoaded((l) => l ? {
				...l,
				winsLeft: r.winsLeft,
				dashesLeft: r.dashesLeft
			} : l);
			setRun(r);
			setLevel(n);
			setScreen("play");
		} catch (e) {
			setError(e instanceof ToonFlapError ? e.message : "Couldn't start that flight. Please try again.");
			setScreen("map");
		}
		setBusy(false);
	};
	const beginDash = async () => {
		setBusy(true);
		setError(null);
		try {
			const r = await backend.dashStart();
			setLoaded((l) => l ? {
				...l,
				winsLeft: r.winsLeft,
				dashesLeft: r.dashesLeft
			} : l);
			setRun(r);
			setScreen("dash");
		} catch (e) {
			setError(e instanceof ToonFlapError ? e.message : "Couldn't start Sky Dash. Please try again.");
			setScreen("map");
		}
		setBusy(false);
	};
	const pick = (picks) => {
		const c = {
			lark: picks.flyer === LARK,
			trail: picks.trail === RUNG_TRAIL
		};
		setCentury(c);
		saveCentury(c);
		const saved = {
			flyer: c.lark ? loaded?.picks.flyer ?? "fantail" : picks.flyer,
			trail: c.trail ? loaded?.picks.trail ?? null : picks.trail,
			...picks.looks ? { looks: picks.looks } : {}
		};
		if (saved.flyer === loaded?.picks.flyer && saved.trail === loaded?.picks.trail && JSON.stringify(saved.looks ?? {}) === JSON.stringify(loaded?.picks.looks ?? {})) return;
		setLoaded((l) => l ? {
			...l,
			picks: saved
		} : l);
		backend.savePicks(saved);
	};
	const loadCup = (0, import_react.useCallback)(() => backend.cup(), [backend]);
	const shown = loaded ? withCentury(loaded.picks, century, days) : null;
	if (failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, {
		rootRef,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "tf-root",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "tf-error",
				role: "alert",
				children: "Toon Flap couldn't load."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "tf-row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "tf-btn",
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
			className: "tf-root",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "tf-loading",
				role: "status",
				children: "Loading Toon Flap…"
			})
		})
	});
	if (!loaded.enabled) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, {
		rootRef,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "tf-root",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "tf-error",
				role: "status",
				children: "Toon Flap isn’t switched on for your class yet."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, {
		rootRef,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "tf-root",
			"data-screen": screen,
			children: [
				screen === "map" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapScreen, {
					progress: loaded.progress,
					today: loaded.today ?? nzDate(/* @__PURE__ */ new Date()),
					winsLeft: loaded.winsLeft,
					dashesLeft: loaded.dashesLeft,
					maths: loaded.maths,
					gentle,
					onGentle: chooseGentle,
					onPlay: (n) => void begin(n),
					onDash: () => void beginDash(),
					onHangar: () => setScreen("hangar"),
					onHowTo: () => setScreen("howto"),
					busy,
					error,
					help,
					onHelp: chooseHelp,
					onReplayGuide: () => void begin(1, true),
					voice,
					talk,
					loadCup
				}), extra?.({ reload })] }),
				screen === "hangar" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hangar, {
					progress: loaded.progress,
					today: loaded.today ?? nzDate(/* @__PURE__ */ new Date()),
					picks: shown ?? loaded.picks,
					days,
					onPick: pick,
					onBack: () => setScreen("map")
				}),
				screen === "howto" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlay, { onBack: () => setScreen("map") }),
				screen === "play" && run && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlayScreen, {
					backend,
					start: run,
					progress: loaded.progress,
					picks: shown ?? loaded.picks,
					guide,
					tip,
					talk,
					onSkipGuide: () => setGuideSkipped(true),
					onLeave: () => {
						setRun(null);
						setScreen("map");
					},
					onFinished: (r) => {
						setReply(r);
						if (r.valid) setLoaded((l) => l ? {
							...l,
							progress: r.progress,
							winsLeft: typeof l.winsLeft === "number" ? Math.max(0, l.winsLeft - 1) : l.winsLeft
						} : l);
						setScreen("results");
					}
				}, run.seed),
				screen === "dash" && run && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashScreen, {
					backend,
					start: run,
					progress: loaded.progress,
					picks: shown ?? loaded.picks,
					today: loaded.today ?? nzDate(/* @__PURE__ */ new Date()),
					talk,
					onLeave: () => {
						setRun(null);
						setScreen("map");
					},
					onFinished: (r) => {
						setDashReply(r);
						if (r) setLoaded((l) => l ? {
							...l,
							progress: r.progress
						} : l);
						setScreen("dash-results");
					}
				}, run.seed),
				screen === "dash-results" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashResults, {
					talk,
					reply: dashReply,
					onAgain: loaded.dashesLeft === 0 ? void 0 : () => void beginDash(),
					onMap: () => setScreen("map")
				}),
				screen === "results" && reply && run && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResultsScreen, {
					talk,
					today: loaded.today ?? nzDate(/* @__PURE__ */ new Date()),
					reply,
					level,
					gentle: run.gentle,
					maths: run.maths,
					onNext: (n) => void begin(n),
					onAgain: () => void begin(level),
					onMap: () => setScreen("map")
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: ["toonflap"],
					watch: reply ?? dashReply,
					off: !onServer
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["toonflap"],
					watch: reply ?? dashReply,
					off: !onServer
				})
			]
		})
	});
}
/** Toon Flap covers the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader). */
function Window({ children, rootRef }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "tf-window",
		ref: rootRef,
		children
	});
}
//#endregion
//#region src/games/toonflap/ToonFlapPlay.tsx
/**
* Toon Flap in the hub, on the school's `toonflap` server function (src/data/toonflap.ts). The preview plays the same
* screens on the browser-only trial backend instead.
*/
function ToonFlapPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToonFlapGame, {
		backend: liveToonFlap,
		onServer: true
	});
}
//#endregion
export { ToonFlapPlay };

import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { Cu as TABLE_NAME, Su as TABLE_IDS, Tu as isTableId, _u as CatDuckError, bu as MOMENT_LINE, gu as liveCatDuck, vu as LEVEL_TARGETS, wu as isActivity, xu as MOMENT_TITLE } from "./registry-CrLE76EO.js";
import "./ladder-DXE0-xb9.js";
import "./mathsQuestion-DdVGBEsE.js";
import "./serverQuestions-Cgvqi0_2.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { t as catduck_default } from "./catduck-8ntE_Tst.js";
//#region shared/catduck/server.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var emptyLevels = () => Object.fromEntries(TABLE_IDS.map((t) => [t, {
	cleared: 0,
	today: 0
}]));
//#endregion
//#region src/games/catduck/words.ts
/**
* Every fixed line CatDuck Pinball shows around the table and Bella can say (docs/CATDUCK-PLAN.md): the welcome guide,
* the maths set lines and How to play (numbers from shared/catduck/config.ts). The screens use these words and
* voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions are never read aloud here
* (the question pop-up has its own Hear it).
*/
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/catduck/";
/** The welcome guide, one card at a time (first go, and again from How to play). */
var GUIDE = [
	{
		title: "Welcome to CatDuck Pinball!",
		say: "Welcome to CatDuck Pinball! A cat and a duck share a pond. Keep the silver ball bouncing."
	},
	{
		title: "Launch",
		say: "Hold your finger on the table to pull the plunger back, then let go to launch the ball."
	},
	{
		title: "Flip",
		say: "Press the left half of the table for the left flipper, and the right half for the right flipper. On a keyboard, use the arrow keys."
	},
	{
		title: "Six tables",
		say: `Pick a table with the arrows. Each table has 10 levels: reach the score to clear one. Clear all 10 to open Endless mode.`
	},
	{
		title: "Score big",
		say: "Bounce off the lily pads, light C A T for double score, and ride the ramps to spell D U C K for an extra ball."
	},
	{
		title: "Maths moments",
		say: "Lost your last ball? Answer a maths question for a rescue ball. You can also win a lucky start, a bonus after a game, and new balls to play with."
	}
];
var GUIDE_DONE = "Flip away!";
var SAY_VISIT_DONE = "Maths set done! Well done.";
/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
var visitLine = (answered) => `Maths: ${answered} of 5`;
var visitDone = (points) => `Maths set done! +${points} points`;
var HOW_TO_PLAY = [
	"Hold your finger on the table to pull the plunger, then let go to launch. On a keyboard, hold Space.",
	"Press the left or right half of the table to flip that flipper. On a keyboard, use the left and right arrow keys.",
	"Bumpers give points. Hit all five targets for a big bonus.",
	"Roll over the three letters at the top for double score. Ride the ramps to spell the word for an extra ball.",
	"A ball down the right lane is saved. A ball down the middle is lost. You have three balls.",
	`There are six tables. Each has 10 levels: reach the level's score and the game ends, cleared. Your next game plays the next level.`,
	`You can clear 2 levels a day on each table. After that, play free, or try another table.`,
	`Clear all 10 levels of a table to open Endless mode: each time you lose the ball, a right answer brings it back.`,
	"Lost your last ball? Answer a maths question right for a rescue ball, once a game.",
	`Before a game, try a lucky start: a right answer doubles your score for the first 30 seconds.`,
	`After a game, try the bonus: a right answer adds 20 percent to your score.`,
	"New balls unlock as your best score grows. The first time you play with one, answer a maths question to try it.",
	`A maths set is 5 maths moments. Finish one for 2 points, plus 1 for each right answer.`
];
//#endregion
//#region src/games/catduck/Goals.tsx
/**
* CatDuck Pinball's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
* from the server's tallies (the same numbers the achievements are counted from). 
*/
var import_jsx_runtime = require_jsx_runtime();
/** The same names as the migration: [table, emoji, level 5, level 10, trophy]. */
var TABLE_GOAL_NAMES = [
	[
		"pond",
		"🪷",
		"Lily Hopper",
		"Lily Pond Master",
		null
	],
	[
		"candy",
		"🍭",
		"Sugar Rush",
		"Candy King",
		"Candy Crown Trophy"
	],
	[
		"snow",
		"❄️",
		"Snowball Roller",
		"Snowy Summit",
		"Snowflake Trophy"
	],
	[
		"jungle",
		"🍌",
		"Vine Swinger",
		"Temple Explorer",
		"Golden Banana Trophy"
	],
	[
		"space",
		"🚀",
		"Lift Off",
		"Star Captain",
		"Rocket Trophy"
	],
	[
		"pirate",
		"🏴‍☠️",
		"Deckhand",
		"Pirate Captain",
		"Treasure Chest Trophy"
	]
];
/** The same goals as the migration (20261220180725_catduck.sql: achievements and the trophy). */
var GOALS = [
	{
		emoji: "🐱",
		name: "First Flip",
		how: "Finish your first maths set (answer 5 maths questions).",
		measure: "visits",
		goal: 1
	},
	{
		emoji: "🦆",
		name: "Saved by the Duck",
		how: "Answer right for a rescue ball.",
		measure: "rescue",
		goal: 1
	},
	{
		emoji: "🍀",
		name: "Lucky Cat",
		how: "Win 5 lucky starts.",
		measure: "lucky",
		goal: 5
	},
	{
		emoji: "🐟",
		name: "Pond Bonus",
		how: "Win the pond bonus 10 times.",
		measure: "bonus",
		goal: 10
	},
	{
		emoji: "🔮",
		name: "Ball Collector",
		how: "Play with 5 new balls.",
		measure: "wear",
		goal: 5
	},
	{
		emoji: "🛟",
		name: "Never Give Up",
		how: "Win 10 rescue balls.",
		measure: "rescue",
		goal: 10
	},
	{
		emoji: "🎓",
		name: "Pond Champion",
		how: "Finish 25 maths sets.",
		measure: "visits",
		goal: 25
	},
	{
		emoji: "☀️",
		name: "Pond Days",
		how: "Finish a maths set on 10 different days.",
		measure: "days",
		goal: 10
	},
	{
		emoji: "🏆",
		name: "Golden Lily Pad Trophy",
		how: "Finish a maths set on 20 different days.",
		measure: "days",
		goal: 20,
		trophy: true
	},
	...TABLE_LEVEL_GOALS(),
	{
		emoji: "♾️",
		name: "Keep Rolling",
		how: "Keep an Endless game going with 10 right answers.",
		measure: "endless",
		goal: 10
	},
	{
		emoji: "🌈",
		name: "Never Stop",
		how: "Keep Endless games going with 50 right answers.",
		measure: "endless",
		goal: 50
	}
];
/** Each table's two level achievements and (for the five new tables) its trophy. */
function TABLE_LEVEL_GOALS() {
	const out = [];
	for (const [t, emoji, half, all, trophy] of TABLE_GOAL_NAMES) {
		out.push({
			emoji,
			name: half,
			how: `Clear level 5 of ${TABLE_NAME[t]}.`,
			measure: `levels:${t}`,
			goal: 5
		});
		out.push({
			emoji,
			name: all,
			how: `Clear all 10 levels of ${TABLE_NAME[t]}.`,
			measure: `levels:${t}`,
			goal: 10
		});
		if (trophy) out.push({
			emoji: "🏆",
			name: trophy,
			how: `Clear all 10 levels of ${TABLE_NAME[t]}.`,
			measure: `levels:${t}`,
			goal: 10,
			trophy: true
		});
	}
	return out;
}
var have = (p, m) => m.startsWith("levels:") ? p.levels[m.slice(7)]?.cleared ?? 0 : p.tallies[m] ?? 0;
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
		className: "cd-cover cd-cover--soft",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "cd-card cd-goals",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "cd-goals-title",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "cd-goals-title",
					children: "Goals"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "cd-goals__sub",
					children: "Things to do in CatDuck Pinball. Rescue balls, lucky starts, pond bonuses, new balls and Endless mode each need one maths answer."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "cd-goals__list",
					children: GOALS.map((g) => {
						const got = tallies ? Math.min(g.goal, have(tallies, g.measure)) : 0;
						const done = !!tallies && got >= g.goal;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: `cd-goal${done ? " cd-goal--done" : ""}${g.trophy ? " cd-goal--trophy" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "cd-goal__emoji",
									"aria-hidden": "true",
									children: done ? "✅" : g.emoji
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "cd-goal__words",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: g.name }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: g.how }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "cd-goal__bar",
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${got / g.goal * 100}%` } })
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "cd-goal__count",
									children: tallies ? `${got}/${g.goal}` : "…"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "cd-say",
									onClick: () => speak(`${g.name}. ${g.how}`, VOICE_FOLDER),
									"aria-label": `Hear: ${g.name}`,
									children: "🔈"
								})
							]
						}, g.name);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "cd-card__btns",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "cd-hbtn cd-hbtn--main",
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
//#region src/games/catduck/HubButtons.tsx
/**
* CatDuck Pinball fills the whole window, over the hub's bar, so the way back to the hub, Goals, How to play and the sound switch
* sit on the game's own slim bar instead (the garden keeps its own music and settings inside).
*/
function HubButtons({ onHelp, onGoals }) {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "cd-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "cd-hbtn",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "cd-hbtn__word",
					children: "Hub"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "cd-hbtn",
				onClick: onGoals,
				"aria-label": "Goals",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "🏆"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "cd-hbtn__word",
					"aria-hidden": "true",
					children: "Goals"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "cd-hbtn",
				onClick: onHelp,
				"aria-label": "How to play",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: "cd-hbtn__icon",
					children: "?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "cd-hbtn__word",
					"aria-hidden": "true",
					children: "How to play"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "cd-hbtn",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "cd-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "cd-hbtn" })
		]
	});
}
//#endregion
//#region src/games/catduck/CatDuckGame.tsx
/** The painted home card behind "Opening CatDuck Pinball…" (docs/catduck-art/config.json), if it's painted yet. */
var COVER = Object.values([catduck_default])[0] ?? null;
var FRAME_URL = `./catduck/index.html`;
/** The frame's changes reach the school's server at most this often while playing (and straight away for a new best). */
var SAVE_EVERY_MS = 2e4;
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
/** The server keeps the save as `{ text }`; anything else (or nothing) is a new player. */
function readSave(stash) {
	if (!stash || typeof stash.text !== "string") return {};
	try {
		const o = JSON.parse(stash.text);
		if (!o || typeof o !== "object" || Array.isArray(o)) return {};
		return Object.fromEntries(Object.entries(o).filter(([k, v]) => k.startsWith("catduck-") && typeof v === "string"));
	} catch {
		return {};
	}
}
/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
function CatDuckGame({ backend, trial = false }) {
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
	const frame = (0, import_react.useRef)(null);
	const visit = (0, import_react.useRef)(null);
	const version = (0, import_react.useRef)(0);
	const save = (0, import_react.useRef)({});
	const unsaved = (0, import_react.useRef)(false);
	const lastSave = (0, import_react.useRef)(0);
	const saveTimer = (0, import_react.useRef)(null);
	const saving = (0, import_react.useRef)(Promise.resolve());
	/** Every table's levels, as the server keeps them (sent to the table with the save). */
	const levels = (0, import_react.useRef)(emptyLevels());
	/** Fresh tallies and levels for the Goals list (the same numbers the achievements count). */
	const loadTallies = (0, import_react.useCallback)(async () => {
		const r = await backend.load();
		return {
			tallies: r.tallies,
			levels: r.levels ?? emptyLevels()
		};
	}, [backend]);
	const load = (0, import_react.useCallback)(async () => {
		setStatus({ kind: "loading" });
		try {
			const data = await backend.load();
			if (!data.enabled) return setStatus({ kind: "off" });
			version.current = data.version;
			visit.current = data.visit;
			save.current = readSave(data.stash);
			levels.current = data.levels ?? emptyLevels();
			setAnswered(data.visit?.answered ?? 0);
			setStatus({
				kind: "ready",
				data
			});
			if (!data.stash && data.tallies.visits === 0) setGuide(0);
		} catch (e) {
			setStatus({
				kind: "failed",
				why: e instanceof CatDuckError ? e.message : "CatDuck Pinball couldn’t be reached. Check the internet and try again."
			});
		}
	}, [backend]);
	(0, import_react.useEffect)(() => void load(), [load]);
	const flash = (0, import_react.useCallback)((text) => {
		setToast(text);
		window.setTimeout(() => setToast((t) => t === text ? null : t), 3500);
	}, []);
	const post = (0, import_react.useCallback)((msg) => {
		frame.current?.contentWindow?.postMessage(msg, window.location.origin);
	}, []);
	const saveNow = (0, import_react.useCallback)(() => {
		if (saveTimer.current !== null) window.clearTimeout(saveTimer.current);
		saveTimer.current = null;
		if (!unsaved.current) return;
		unsaved.current = false;
		lastSave.current = Date.now();
		const text = JSON.stringify(save.current);
		if (text.length > 2e4) return;
		saving.current = saving.current.then(async () => {
			for (let tries = 0; tries < 2; tries++) try {
				const r = await backend.save(version.current, { text });
				version.current = r.version;
				if (r.ok) return;
			} catch {
				unsaved.current = true;
				return;
			}
		});
	}, [backend]);
	const keep = (0, import_react.useCallback)((data, now) => {
		save.current = data;
		unsaved.current = true;
		const wait = now ? 0 : Math.max(0, SAVE_EVERY_MS - (Date.now() - lastSave.current));
		if (wait === 0) saveNow();
		else if (saveTimer.current === null) saveTimer.current = window.setTimeout(saveNow, wait);
	}, [saveNow]);
	(0, import_react.useEffect)(() => {
		const away = () => {
			if (document.visibilityState === "hidden") saveNow();
		};
		document.addEventListener("visibilitychange", away);
		return () => {
			document.removeEventListener("visibilitychange", away);
			saveNow();
			stopSpeaking();
		};
	}, [saveNow]);
	(0, import_react.useEffect)(() => {
		post({
			cd: "mute",
			on: !soundOn
		});
	}, [soundOn, post]);
	const ask = (0, import_react.useCallback)(async (activity, name, id) => {
		let v = visit.current;
		try {
			if (!v || v.answered >= v.questions.length) {
				v = await backend.start();
				visit.current = v;
				setAnswered(v.answered);
			}
		} catch (e) {
			flash(e instanceof CatDuckError ? e.message : "CatDuck Pinball couldn’t get a question. Try again in a moment.");
			post({
				cd: "answer",
				id,
				ok: false
			});
			return;
		}
		const question = v.questions[v.answered];
		if (!question) {
			post({
				cd: "answer",
				id,
				ok: false
			});
			return;
		}
		frame.current?.blur();
		window.focus();
		setAsking({
			activity,
			name,
			seed: v.seed,
			question,
			id
		});
	}, [
		backend,
		flash,
		post
	]);
	(0, import_react.useEffect)(() => {
		const onMessage = (e) => {
			if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
			const d = e.data;
			if (!d || typeof d.cd !== "string") return;
			if (d.cd === "hello") post({
				cd: "init",
				data: save.current,
				mute: !soundOn,
				config: {
					luckySeconds: 30,
					bonusPercent: 20,
					targets: LEVEL_TARGETS,
					levelsCount: 10,
					levelsPerDay: 2,
					levels: levels.current
				}
			});
			else if (d.cd === "save" && d.data && typeof d.data === "object") keep(readSave({ text: JSON.stringify(d.data) }), d.now === true);
			else if (d.cd === "level" && typeof d.id === "number") {
				const id = d.id;
				if (!isTableId(d.table) || typeof d.level !== "number" || typeof d.score !== "number") return post({
					cd: "levelDone",
					id,
					ok: false,
					levels: levels.current
				});
				backend.level(d.table, d.level, d.score).then((r) => {
					levels.current = r.levels;
					post({
						cd: "levelDone",
						id,
						ok: true,
						levels: r.levels
					});
					setEarnKey((k) => (k ?? 0) + 1);
				}, (e) => {
					post({
						cd: "levelDone",
						id,
						ok: false,
						why: e instanceof CatDuckError ? e.message : "That level couldn’t be saved. Check the internet.",
						levels: levels.current
					});
					backend.load().then((r) => {
						if (r.levels) levels.current = r.levels;
						post({
							cd: "levels",
							levels: levels.current
						});
					}).catch(() => {});
				});
			} else if (d.cd === "ask" && typeof d.id === "number") {
				const id = d.id;
				if (!isActivity(d.what)) return post({
					cd: "answer",
					id,
					ok: false
				});
				ask(d.what, typeof d.name === "string" ? d.name.slice(0, 60) : null, id);
			}
		};
		window.addEventListener("message", onMessage);
		return () => window.removeEventListener("message", onMessage);
	}, [
		ask,
		keep,
		post,
		soundOn
	]);
	function finishAsk(a, right) {
		setAsking(null);
		if (marked.current) {
			marked.current = false;
			setEarnKey((k) => (k ?? 0) + 1);
		}
		post({
			cd: "answer",
			id: a.id,
			ok: right
		});
		frame.current?.focus();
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
			if (e instanceof CatDuckError && e.code === "ended") visit.current = null;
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
	const ready = status.kind === "ready";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "cd-window",
		children: [
			ready && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "cd-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {
					onHelp: () => setHelp(true),
					onGoals: () => setGoals(true)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "cd-visit",
					"aria-label": visitLine(answered),
					children: [Array.from({ length: 5 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `cd-dot ${i < answered ? "cd-dot--done" : ""}`,
						"aria-hidden": "true"
					}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "cd-visit__words",
						children: visitLine(answered)
					})]
				})]
			}),
			ready && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
				ref: frame,
				className: "cd-frame",
				title: "CatDuck Pinball table",
				src: FRAME_URL,
				allow: "autoplay"
			}),
			status.kind !== "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cd-cover cd-cover--painted",
				style: COVER ? { backgroundImage: `url(${COVER})` } : void 0,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "cd-card",
					role: "status",
					children: [
						status.kind === "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Opening CatDuck Pinball…" }),
						status.kind === "off" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Your teacher has turned CatDuck Pinball off for now." }),
						status.kind === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: status.why }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "cd-hbtn cd-hbtn--main",
							onClick: () => void load(),
							children: "Try again"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							className: "cd-hbtn",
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
				toast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "cd-toast",
					role: "status",
					children: toast
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["catduck"],
					watch: earnKey,
					off: trial
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: ["catduck"],
					watch: earnKey,
					off: trial
				})
			] }),
			asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: shown(asking.question),
				title: asking.name ? `${MOMENT_TITLE[asking.activity].replace(/!$/, "")}: ${asking.name}` : MOMENT_TITLE[asking.activity],
				note: MOMENT_LINE[asking.activity],
				spot: "catduck",
				onClose: () => finishAsk(asking, false),
				closeLabel: "Not now",
				onSubmit: (value, ms) => mark(asking, value, ms),
				onDone: (res) => finishAsk(asking, res.correct)
			}),
			guide !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "cd-cover cd-cover--soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "cd-card cd-guide",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "cd-guide-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "cd-guide__count",
							children: [
								guide + 1,
								" of ",
								GUIDE.length
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "cd-guide-title",
							children: GUIDE[guide].title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: GUIDE[guide].say }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "cd-card__btns",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "cd-hbtn",
									onClick: () => speak(GUIDE[guide].say, "voice/catduck/"),
									children: "Hear it"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "cd-hbtn",
									onClick: () => setGuide(null),
									children: "Skip"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "cd-hbtn cd-hbtn--main",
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
				className: "cd-cover cd-cover--soft",
				onClick: () => setHelp(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "cd-card cd-help",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "cd-help-title",
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "cd-help-title",
							children: "How to play"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: HOW_TO_PLAY.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "cd-say",
							onClick: () => speak(line, "voice/catduck/"),
							"aria-label": "Hear it",
							children: "🔈"
						}), line] }, line)) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "cd-card__btns",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "cd-hbtn",
								onClick: () => {
									setHelp(false);
									setGuide(0);
								},
								children: "Replay the guide"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "cd-hbtn cd-hbtn--main",
								onClick: () => setHelp(false),
								autoFocus: true,
								children: "Close"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "cd-credit",
							children: "CatDuck Pinball is by bindy, MIT licence: github.com/bindy/makefun-pinball-20261209. The pond table, the rules and the sounds are from that game; touch flippers, ball colours, the five other tables, levels, Endless mode, the paintings and the maths moments were added for Games Hub."
						})
					]
				})
			})
		]
	});
}
function rewardLine(activity) {
	switch (activity) {
		case "rescue": return "Right! Here comes a rescue ball.";
		case "lucky": return `Right! Double score for 30 seconds.`;
		case "bonus": return `Right! +20% score.`;
		case "wear": return "Right! The new ball is yours.";
		case "endless": return "Right! Here comes the ball. Keep going!";
	}
}
//#endregion
//#region src/games/catduck/CatDuckPlay.tsx
/** CatDuck Pinball in the hub, on the school's `catduck` server function (src/data/catduck.ts). */
function CatDuckPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CatDuckGame, { backend: liveCatDuck });
}
//#endregion
export { CatDuckPlay };

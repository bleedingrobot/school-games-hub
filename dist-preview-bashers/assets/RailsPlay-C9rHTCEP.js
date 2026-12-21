import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { _n as RailsError, bn as MOMENT_TITLE, gn as liveRails, xn as isActivity, yn as MOMENT_LINE } from "./registry-CrLE76EO.js";
import { t as sharedAudio } from "./audio-ZrG5zczU.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { t as rails_default } from "./rails-BTupwDLT.js";
//#region src/games/rails/sfx.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Rail Builder's sounds, made in the browser (no sound files). The railway frame asks for them by name (`sfx`); they play
* on the hub's shared audio, which iPads wake on the first tap, and only while the hub's sound switch is on.
*/
var SOUNDS = [
	"build",
	"coin",
	"coins",
	"goal",
	"upgrade",
	"no"
];
var isSound = (v) => typeof v === "string" && SOUNDS.includes(v);
/** Each sound as notes: [frequency Hz, start s, length s, wave, loudness]. */
var NOTES = {
	build: [[
		196,
		0,
		.12,
		"triangle",
		.35
	], [
		294,
		.07,
		.14,
		"triangle",
		.3
	]],
	coin: [[
		1318,
		0,
		.08,
		"square",
		.08
	], [
		1760,
		.06,
		.14,
		"square",
		.08
	]],
	coins: [
		[
			784,
			0,
			.1,
			"triangle",
			.25
		],
		[
			988,
			.08,
			.1,
			"triangle",
			.25
		],
		[
			1175,
			.16,
			.1,
			"triangle",
			.25
		],
		[
			1568,
			.24,
			.25,
			"triangle",
			.25
		]
	],
	goal: [
		[
			523,
			0,
			.14,
			"triangle",
			.3
		],
		[
			659,
			.12,
			.14,
			"triangle",
			.3
		],
		[
			784,
			.24,
			.14,
			"triangle",
			.3
		],
		[
			1047,
			.36,
			.4,
			"triangle",
			.3
		]
	],
	upgrade: [
		[
			392,
			0,
			.1,
			"sawtooth",
			.12
		],
		[
			523,
			.08,
			.1,
			"sawtooth",
			.12
		],
		[
			659,
			.16,
			.22,
			"sawtooth",
			.12
		]
	],
	no: [[
		150,
		0,
		.18,
		"square",
		.12
	], [
		120,
		.12,
		.2,
		"square",
		.12
	]]
};
function playSound(name) {
	const ctx = sharedAudio();
	if (!ctx) return;
	const now = ctx.currentTime;
	for (const [freq, start, len, wave, loud] of NOTES[name]) {
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.type = wave;
		osc.frequency.value = freq;
		gain.gain.setValueAtTime(1e-4, now + start);
		gain.gain.exponentialRampToValueAtTime(loud, now + start + .015);
		gain.gain.exponentialRampToValueAtTime(1e-4, now + start + len);
		osc.connect(gain).connect(ctx.destination);
		osc.start(now + start);
		osc.stop(now + start + len + .05);
	}
}
//#endregion
//#region src/games/rails/words.ts
/**
* Every fixed line Rail Builder shows around the railway and Bella can say (docs/RAILS-PLAN.md): the welcome guide, the
* maths set line and How to play (numbers from shared/rails/config.ts). The screens use these words and voiceLines.ts
* builds the clip list from them, so text and clips can't drift. Maths questions are never read aloud here (the question
* pop-up has its own Hear it).
*/
/** Relative to the page, so it works at any address the site is served from. */
var VOICE_FOLDER = "voice/rails/";
/** The welcome guide, one card at a time (first go, and again from How to play). */
var GUIDE = [
	{
		title: "Welcome to Rail Builder!",
		say: "Welcome to Rail Builder! Build a railway across the hills, rivers and mountains."
	},
	{
		title: "Tap to build",
		say: "Tap the ground and a new station appears there. The track and a train come with it."
	},
	{
		title: "Passengers",
		say: "Passengers wait at your stations. The trains carry them and you earn gold."
	},
	{
		title: "Goals",
		say: "Follow the goal card to grow your railway. Each goal you finish pays gold."
	},
	{
		title: "Maths moments",
		say: `Low on gold? Tap Gold delivery and answer a maths question for 300 gold. You can also double a goal’s gold, and cut the ribbon on new trains.`
	}
];
var GUIDE_DONE = "All aboard!";
var SAY_VISIT_DONE = "Maths set done! Well done.";
/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
var visitLine = (answered) => `Maths: ${answered} of 5`;
var visitDone = (points) => `Maths set done! +${points} points`;
var HOW_TO_PLAY = [
	"Tap the ground to build a station there. The track runs from your last station, and a train starts running on it.",
	"Tap a station first to build from that one instead. Tap two stations, one after the other, to join them.",
	"Stations and track cost gold. Bridges and tunnels cost more. Passengers pay gold when a train carries them.",
	"Tap an Upgrade tag over a track for a faster train, or one that carries more people.",
	"Follow the goal card. Every goal you finish pays gold.",
	`Tap Gold delivery and answer a maths question for 300 gold. You get 8 gold deliveries a day.`,
	"When you finish a goal, answer a maths question to double its gold.",
	"The first time you buy each new kind of train, answer a maths question to cut the ribbon and get it free.",
	"Tap a train to ride along with it. Drag to look around, and pinch or scroll to zoom.",
	`A maths set is 5 maths moments. Finish one for 2 points, plus 1 for each right answer.`
];
//#endregion
//#region src/games/rails/Goals.tsx
/**
* Rail Builder' Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
* from the server's tallies (the same numbers the achievements are counted from). 
*/
var import_jsx_runtime = require_jsx_runtime();
/** The same goals as the migration (the rails migration: achievements and the trophy). */
var GOALS = [
	{
		emoji: "🚂",
		name: "First Train",
		how: "Finish your first maths set (answer 5 maths questions).",
		measure: "visits",
		goal: 1
	},
	{
		emoji: "🪙",
		name: "Gold Getter",
		how: "Answer right at a gold delivery.",
		measure: "grant",
		goal: 1
	},
	{
		emoji: "✂️",
		name: "Ribbon Cutter",
		how: "Cut the ribbon on 2 new kinds of train.",
		measure: "ribbon",
		goal: 2
	},
	{
		emoji: "🎉",
		name: "Double Up",
		how: "Double the gold of 2 goals.",
		measure: "bonus",
		goal: 2
	},
	{
		emoji: "💰",
		name: "Gold Rush",
		how: "Answer right at 10 gold deliveries.",
		measure: "grant",
		goal: 10
	},
	{
		emoji: "🚄",
		name: "Full Fleet",
		how: "Cut the ribbon on all 3 new kinds of train.",
		measure: "ribbon",
		goal: 3
	},
	{
		emoji: "🎓",
		name: "Railway Scholar",
		how: "Finish 25 maths sets.",
		measure: "visits",
		goal: 25
	},
	{
		emoji: "📅",
		name: "Timetable Days",
		how: "Finish a maths set on 10 different days.",
		measure: "days",
		goal: 10
	},
	{
		emoji: "🏆",
		name: "Golden Locomotive Trophy",
		how: "Finish a maths set on 20 different days.",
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
		className: "rl-cover rl-cover--soft",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rl-card rl-goals",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "rl-goals-title",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "rl-goals-title",
					children: "Goals"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rl-goals__sub",
					children: "Things to do in Rail Builder. Gold deliveries, doubled goals and ribbons each need one maths answer."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "rl-goals__list",
					children: GOALS.map((g) => {
						const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
						const done = !!tallies && have >= g.goal;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: `rl-goal${done ? " rl-goal--done" : ""}${g.trophy ? " rl-goal--trophy" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rl-goal__emoji",
									"aria-hidden": "true",
									children: done ? "✅" : g.emoji
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "rl-goal__words",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: g.name }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: g.how }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rl-goal__bar",
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${have / g.goal * 100}%` } })
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rl-goal__count",
									children: tallies ? `${have}/${g.goal}` : "…"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "rl-say",
									onClick: () => speak(`${g.name}. ${g.how}`, VOICE_FOLDER),
									"aria-label": `Hear: ${g.name}`,
									children: "🔈"
								})
							]
						}, g.name);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rl-card__btns",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "rl-hbtn rl-hbtn--main",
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
//#region src/games/rails/HubButtons.tsx
/**
* Rail Builder fills the whole window, over the hub's bar, so the way back to the hub, Goals, How to play and the sound switch
* sit on the game's own slim bar instead (the railway keeps its own sound and settings inside).
*/
function HubButtons({ onHelp, onGoals }) {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "rl-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "rl-hbtn",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rl-hbtn__word",
					children: "Hub"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "rl-hbtn",
				onClick: onGoals,
				"aria-label": "Goals",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "🏆"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rl-hbtn__word",
					"aria-hidden": "true",
					children: "Goals"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "rl-hbtn",
				onClick: onHelp,
				"aria-label": "How to play",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: "rl-hbtn__icon",
					children: "?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rl-hbtn__word",
					"aria-hidden": "true",
					children: "How to play"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "rl-hbtn",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rl-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "rl-hbtn" })
		]
	});
}
//#endregion
//#region src/games/rails/RailsGame.tsx
/** The painted home card behind "Opening Rail Builder…" (docs/rails-art/config.json), if it's painted yet. */
var COVER = Object.values([rails_default])[0] ?? null;
var FRAME_URL = `./rails/index.html`;
/** The frame's changes reach the school's server at most this often while playing (and straight away after a win). */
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
/** The server keeps the railway as `{ text }`; anything else (or nothing) is a new country. */
function readRailway(stash) {
	if (!stash || typeof stash.text !== "string") return {};
	try {
		const o = JSON.parse(stash.text);
		if (!o || typeof o !== "object" || Array.isArray(o)) return {};
		return Object.fromEntries(Object.entries(o).filter(([k, v]) => k.startsWith("rail-builder:") && typeof v === "string"));
	} catch {
		return {};
	}
}
/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
function RailsGame({ backend, trial = false }) {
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
	const railway = (0, import_react.useRef)({});
	const bigWarned = (0, import_react.useRef)(0);
	const unsaved = (0, import_react.useRef)(false);
	const lastSave = (0, import_react.useRef)(0);
	const saveTimer = (0, import_react.useRef)(null);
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
			railway.current = readRailway(data.stash);
			setAnswered(data.visit?.answered ?? 0);
			setStatus({
				kind: "ready",
				data
			});
			if (!data.stash && data.tallies.visits === 0) setGuide(0);
		} catch (e) {
			setStatus({
				kind: "failed",
				why: e instanceof RailsError ? e.message : "Rail Builder couldn’t be reached. Check the internet and try again."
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
		const text = JSON.stringify(railway.current);
		if (JSON.stringify({ text }).length > 6e4) {
			if (Date.now() - bigWarned.current > 6e4) {
				bigWarned.current = Date.now();
				flash("Your railway is so big it can’t all be saved. New stations from now on may not be kept.");
			}
			return;
		}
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
		railway.current = data;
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
			rb: "mute",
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
			flash(e instanceof RailsError ? e.message : "Rail Builder couldn’t get a question. Try again in a moment.");
			post({
				rb: "answer",
				id,
				ok: false
			});
			return;
		}
		const question = v.questions[v.answered];
		if (!question) {
			post({
				rb: "answer",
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
			if (!d || typeof d.rb !== "string") return;
			if (d.rb === "hello") post({
				rb: "init",
				data: railway.current,
				mute: !soundOn,
				config: {
					grantsADay: 8,
					grantGold: 300
				}
			});
			else if (d.rb === "save" && d.data && typeof d.data === "object") keep(readRailway({ text: JSON.stringify(d.data) }), d.now === true);
			else if (d.rb === "ask" && typeof d.id === "number") {
				const id = d.id;
				if (!isActivity(d.what)) return post({
					rb: "answer",
					id,
					ok: false
				});
				ask(d.what, typeof d.name === "string" ? d.name.slice(0, 60) : null, id);
			} else if (d.rb === "sfx" && soundOn && isSound(d.name)) playSound(d.name);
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
			rb: "answer",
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
			if (e instanceof RailsError && e.code === "ended") visit.current = null;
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
		className: "rl-window",
		children: [
			ready && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rl-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {
					onHelp: () => setHelp(true),
					onGoals: () => setGoals(true)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "rl-visit",
					"aria-label": visitLine(answered),
					children: [Array.from({ length: 5 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `rl-dot ${i < answered ? "rl-dot--done" : ""}`,
						"aria-hidden": "true"
					}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rl-visit__words",
						children: visitLine(answered)
					})]
				})]
			}),
			ready && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
				ref: frame,
				className: "rl-frame",
				title: "Rail Builder railway",
				src: FRAME_URL,
				allow: "autoplay"
			}),
			status.kind !== "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rl-cover rl-cover--painted",
				style: COVER ? { backgroundImage: `url(${COVER})` } : void 0,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rl-card",
					role: "status",
					children: [
						status.kind === "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Opening Rail Builder…" }),
						status.kind === "off" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Your teacher has turned Rail Builder off for now." }),
						status.kind === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: status.why }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "rl-hbtn rl-hbtn--main",
							onClick: () => void load(),
							children: "Try again"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							className: "rl-hbtn",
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
					className: "rl-toast",
					role: "status",
					children: toast
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["rails"],
					watch: earnKey,
					off: trial
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: ["rails"],
					watch: earnKey,
					off: trial
				})
			] }),
			asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: shown(asking.question),
				title: asking.name ? `${MOMENT_TITLE[asking.activity].replace(/!$/, "")}: ${asking.name}` : MOMENT_TITLE[asking.activity],
				note: MOMENT_LINE[asking.activity],
				spot: "rails",
				onClose: () => finishAsk(asking, false),
				closeLabel: "Not now",
				onSubmit: (value, ms) => mark(asking, value, ms),
				onDone: (res) => finishAsk(asking, res.correct)
			}),
			guide !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rl-cover rl-cover--soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rl-card rl-guide",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "rl-guide-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "rl-guide__count",
							children: [
								guide + 1,
								" of ",
								GUIDE.length
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "rl-guide-title",
							children: GUIDE[guide].title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: GUIDE[guide].say }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rl-card__btns",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "rl-hbtn",
									onClick: () => speak(GUIDE[guide].say, "voice/rails/"),
									children: "Hear it"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "rl-hbtn",
									onClick: () => setGuide(null),
									children: "Skip"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "rl-hbtn rl-hbtn--main",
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
				className: "rl-cover rl-cover--soft",
				onClick: () => setHelp(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rl-card rl-help",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "rl-help-title",
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "rl-help-title",
							children: "How to play"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: HOW_TO_PLAY.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "rl-say",
							onClick: () => speak(line, "voice/rails/"),
							"aria-label": "Hear it",
							children: "🔈"
						}), line] }, line)) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rl-card__btns",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "rl-hbtn",
								onClick: () => {
									setHelp(false);
									setGuide(0);
								},
								children: "Replay the guide"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "rl-hbtn rl-hbtn--main",
								onClick: () => setHelp(false),
								autoFocus: true,
								children: "Close"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "rl-credit",
							children: "Based on Rail Builder by Simon Glenn (simonsoliloquy.com), MIT or Apache 2.0 licence: github.com/SimonSoliloquy/railbuilder. The map, the stations, the track and the trains are from that game; the gold, goals, sounds, maths moments and pictures were added for Games Hub. Made with three.js (MIT)."
						})
					]
				})
			})
		]
	});
}
function rewardLine(activity) {
	switch (activity) {
		case "grant": return `Right! +300 gold for your railway.`;
		case "bonus": return "Right! The goal’s gold is paid again.";
		case "ribbon": return "Right! Snip! This train is free.";
	}
}
//#endregion
//#region src/games/rails/RailsPlay.tsx
/** Rails in the hub, on the school's `rails` server function (src/data/rails.ts). */
function RailsPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RailsGame, { backend: liveRails });
}
//#endregion
export { RailsPlay };

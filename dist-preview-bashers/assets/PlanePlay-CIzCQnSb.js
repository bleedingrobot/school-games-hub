import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { Kr as livePlane, Xr as MOMENT_TITLE, Yr as MOMENT_LINE, Zr as isActivity, qr as PlaneError } from "./registry-CrLE76EO.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { t as plane_default } from "./plane-CxyUAlfe.js";
//#region src/games/plane/words.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Every fixed line Paper Plane shows around the game and Bella can say (docs/PLANE-PLAN.md): the welcome guide, the maths
* set lines and How to play (numbers from shared/plane/config.ts). The screens use these words and voiceLines.ts builds
* the clip list from them, so text and clips can't drift. Maths questions are never read aloud here (the question pop-up
* has its own Hear it).
*/
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/plane/";
/** The welcome guide, one card at a time (first go, and again from How to play). */
var GUIDE = [
	{
		title: "Welcome to Paper Plane!",
		say: "Welcome to Paper Plane! Throw your paper plane out of the window. How far can it fly over the town?"
	},
	{
		title: "Throw",
		say: "Press on the screen, pull back, aim, and let go. Pull further back for a harder throw."
	},
	{
		title: "Fly",
		say: "While it flies, hold the screen to lift the nose. Look for warm air rising over roofs and sunny fields."
	},
	{
		title: "Maths moments",
		say: "After each round of three throws, answer a maths question to stamp it in your log book. You can also answer one for a tail wind, a bonus throw, or a new paper."
	}
];
var GUIDE_DONE = "Off you go! Happy flying.";
var SAY_VISIT_DONE = "Maths set done! Well done.";
/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
var visitLine = (answered) => `Maths: ${answered} of 5`;
var visitDone = (points) => `Maths set done! +${points} points`;
var HOW_TO_PLAY = [
	"Press on the screen near the plane, pull back, aim and let go. The plane flies the other way to your pull.",
	"Pull further for a harder throw. A throw aimed at the ceiling stalls and lands at your feet.",
	"While it flies, hold the screen, or the space bar, to lift the nose. It slows down and sinks less.",
	"Warm roofs and sunny fields send up rising air. Cold water pulls air down. Wind against a hill lifts the plane.",
	"Every day has a new sky, the same for everyone in the class. Free flight gives you a sky of your own.",
	"You get three throws a round. Your best throw today shows as a faint line.",
	"Log book: after each round, answer a maths question to stamp the round in your log book.",
	"Checkpoints: every 200 metres the plane stops for a maths question. Answer right and a gust carries it on.",
	"Tail wind: before a throw, answer a maths question and a tail wind pushes that throw much further.",
	"Bonus throw: at the end of a round, answer a maths question for one more throw.",
	"Paper: the papers with a star need a right answer the first time, then they are yours.",
	`A maths set is 5 maths moments. Finish one for 2 points, plus 1 for each right answer.`
];
//#endregion
//#region src/games/plane/Goals.tsx
/**
* Paper Plane's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
* from the server's tallies (the same numbers the achievements are counted from). 
*/
var import_jsx_runtime = require_jsx_runtime();
/** The same goals as the migration (20261221202528_plane.sql and 20261222073100_plane_checkpoints.sql: achievements and trophies). */
var GOALS = [
	{
		emoji: "✈️",
		name: "First Flight",
		how: "Stamp a round of throws in your log book.",
		measure: "rounds",
		goal: 1
	},
	{
		emoji: "🌬️",
		name: "Tail Wind",
		how: "Win a tail wind with a right answer.",
		measure: "wind",
		goal: 1
	},
	{
		emoji: "🎯",
		name: "One More Go",
		how: "Win 3 bonus throws.",
		measure: "extra",
		goal: 3
	},
	{
		emoji: "🎨",
		name: "Paper Box",
		how: "Win 4 new papers.",
		measure: "paper",
		goal: 4
	},
	{
		emoji: "📒",
		name: "Frequent Flyer",
		how: "Stamp 25 rounds in your log book.",
		measure: "rounds",
		goal: 25
	},
	{
		emoji: "🪁",
		name: "Wind Rider",
		how: "Win 25 tail winds.",
		measure: "wind",
		goal: 25
	},
	{
		emoji: "🎓",
		name: "Plane Scholar",
		how: "Finish 25 maths sets.",
		measure: "visits",
		goal: 25
	},
	{
		emoji: "🏁",
		name: "Checkpoint!",
		how: "Pass a 200 m checkpoint with a right answer.",
		measure: "gates",
		goal: 1
	},
	{
		emoji: "🛫",
		name: "Long Hauler",
		how: "Pass 25 checkpoints with right answers.",
		measure: "gates",
		goal: 25
	},
	{
		emoji: "☀️",
		name: "Sky Days",
		how: "Stamp a round in your log book on 10 different days.",
		measure: "roundDays",
		goal: 10
	},
	{
		emoji: "🏆",
		name: "Golden Wings Trophy",
		how: "Stamp a round in your log book on 20 different days.",
		measure: "roundDays",
		goal: 20,
		trophy: true
	},
	{
		emoji: "🏆",
		name: "Checkpoint Cup",
		how: "Pass 100 checkpoints with right answers.",
		measure: "gates",
		goal: 100,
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
		className: "pp-cover pp-cover--soft",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pp-card pp-goals",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "pp-goals-title",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "pp-goals-title",
					children: "Goals"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "pp-goals__sub",
					children: "Things to do in Paper Plane. The log book stamp, each 200 m checkpoint, a tail wind, a bonus throw and each new paper need one maths answer."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "pp-goals__list",
					children: GOALS.map((g) => {
						const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
						const done = !!tallies && have >= g.goal;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: `pp-goal${done ? " pp-goal--done" : ""}${g.trophy ? " pp-goal--trophy" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "pp-goal__emoji",
									"aria-hidden": "true",
									children: done ? "✅" : g.emoji
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "pp-goal__words",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: g.name }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: g.how }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "pp-goal__bar",
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${have / g.goal * 100}%` } })
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "pp-goal__count",
									children: tallies ? `${have}/${g.goal}` : "…"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "pp-say",
									onClick: () => speak(`${g.name}. ${g.how}`, VOICE_FOLDER),
									"aria-label": `Hear: ${g.name}`,
									children: "🔈"
								})
							]
						}, g.name);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pp-card__btns",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "pp-hbtn pp-hbtn--main",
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
//#region src/games/plane/HubButtons.tsx
/**
* Paper Plane fills the whole window, over the hub's bar, so the way back to the hub, Goals, How to play and the sound switch
* sit on the game's own slim bar instead (the garden keeps its own music and settings inside).
*/
function HubButtons({ onHelp, onGoals }) {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "pp-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "pp-hbtn",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pp-hbtn__word",
					children: "Hub"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "pp-hbtn",
				onClick: onGoals,
				"aria-label": "Goals",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "🏆"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pp-hbtn__word",
					"aria-hidden": "true",
					children: "Goals"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "pp-hbtn",
				onClick: onHelp,
				"aria-label": "How to play",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: "pp-hbtn__icon",
					children: "?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pp-hbtn__word",
					"aria-hidden": "true",
					children: "How to play"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "pp-hbtn",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pp-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "pp-hbtn" })
		]
	});
}
//#endregion
//#region src/games/plane/PlaneGame.tsx
/** The painted home card behind "Opening Paper Plane…" (docs/plane-art/config.json), if it's painted yet. */
var COVER = Object.values([plane_default])[0] ?? null;
var FRAME_URL = `./plane/index.html`;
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
/** The keys the frame saves (vendor/paper-plane/hub.patch, src/store.ts): `save`, the original's one save (best distance,
*  today's best flight, papers won, rounds logged). */
var SAVE_KEYS = ["save"];
/** The server keeps the save as `{ text }`; anything else (or nothing) is a new player. */
function readSave(stash) {
	if (!stash || typeof stash.text !== "string") return {};
	try {
		const o = JSON.parse(stash.text);
		if (!o || typeof o !== "object" || Array.isArray(o)) return {};
		return Object.fromEntries(Object.entries(o).filter(([k, v]) => SAVE_KEYS.includes(k) && typeof v === "string"));
	} catch {
		return {};
	}
}
/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
function PlaneGame({ backend, trial = false }) {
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
	/** Fresh tallies for the Goals list (the same numbers the achievements count). */
	const loadTallies = (0, import_react.useCallback)(async () => (await backend.load()).tallies ?? null, [backend]);
	const load = (0, import_react.useCallback)(async () => {
		setStatus({ kind: "loading" });
		try {
			const data = await backend.load();
			if (!data.enabled) return setStatus({ kind: "off" });
			version.current = data.version;
			visit.current = data.visit;
			save.current = readSave(data.stash);
			setAnswered(data.visit?.answered ?? 0);
			setStatus({
				kind: "ready",
				data
			});
			if (!data.stash && data.tallies.visits === 0 && data.tallies.rounds === 0) setGuide(0);
		} catch (e) {
			setStatus({
				kind: "failed",
				why: e instanceof PlaneError ? e.message : "Paper Plane couldn’t be reached. Check the internet and try again."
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
		if (text.length > 6e4) return;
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
			pp: "mute",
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
			flash(e instanceof PlaneError ? e.message : "Paper Plane couldn’t get a question. Try again in a moment.");
			post({
				pp: "answer",
				id,
				ok: false
			});
			return;
		}
		const question = v.questions[v.answered];
		if (!question) {
			post({
				pp: "answer",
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
			if (!d || typeof d.pp !== "string") return;
			if (d.pp === "hello") post({
				pp: "init",
				data: save.current,
				mute: !soundOn
			});
			else if (d.pp === "save" && d.data && typeof d.data === "object") keep(readSave({ text: JSON.stringify(d.data) }), d.now === true);
			else if (d.pp === "ask" && typeof d.id === "number") {
				const id = d.id;
				if (!isActivity(d.what)) return post({
					pp: "answer",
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
			pp: "answer",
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
			if (e instanceof PlaneError && e.code === "ended") visit.current = null;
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
		className: "pp-window",
		children: [
			ready && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pp-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {
					onHelp: () => setHelp(true),
					onGoals: () => setGoals(true)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "pp-visit",
					"aria-label": visitLine(answered),
					children: [Array.from({ length: 5 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `pp-dot ${i < answered ? "pp-dot--done" : ""}`,
						"aria-hidden": "true"
					}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "pp-visit__words",
						children: visitLine(answered)
					})]
				})]
			}),
			ready && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
				ref: frame,
				className: "pp-frame",
				title: "Paper Plane",
				src: FRAME_URL,
				allow: "autoplay"
			}),
			status.kind !== "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pp-cover pp-cover--painted",
				style: COVER ? { backgroundImage: `url(${COVER})` } : void 0,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pp-card",
					role: "status",
					children: [
						status.kind === "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Opening Paper Plane…" }),
						status.kind === "off" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Your teacher has turned Paper Plane off for now." }),
						status.kind === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: status.why }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "pp-hbtn pp-hbtn--main",
							onClick: () => void load(),
							children: "Try again"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							className: "pp-hbtn",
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
					className: "pp-toast",
					role: "status",
					children: toast
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["plane"],
					watch: earnKey,
					off: trial
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: ["plane"],
					watch: earnKey,
					off: trial
				})
			] }),
			asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: shown(asking.question),
				title: asking.name ? `${MOMENT_TITLE[asking.activity].replace(/!$/, "")}: ${asking.name}` : MOMENT_TITLE[asking.activity],
				note: MOMENT_LINE[asking.activity],
				spot: "plane",
				onClose: () => finishAsk(asking, false),
				closeLabel: "Not now",
				onSubmit: (value, ms) => mark(asking, value, ms),
				onDone: (res) => finishAsk(asking, res.correct)
			}),
			guide !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pp-cover pp-cover--soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pp-card pp-guide",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "pp-guide-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "pp-guide__count",
							children: [
								guide + 1,
								" of ",
								GUIDE.length
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "pp-guide-title",
							children: GUIDE[guide].title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: GUIDE[guide].say }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pp-card__btns",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "pp-hbtn",
									onClick: () => speak(GUIDE[guide].say, "voice/plane/"),
									children: "Hear it"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "pp-hbtn",
									onClick: () => setGuide(null),
									children: "Skip"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "pp-hbtn pp-hbtn--main",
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
				className: "pp-cover pp-cover--soft",
				onClick: () => setHelp(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pp-card pp-help",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "pp-help-title",
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "pp-help-title",
							children: "How to play"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: HOW_TO_PLAY.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "pp-say",
							onClick: () => speak(line, "voice/plane/"),
							"aria-label": "Hear it",
							children: "🔈"
						}), line] }, line)) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pp-card__btns",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "pp-hbtn",
								onClick: () => {
									setHelp(false);
									setGuide(0);
								},
								children: "Replay the guide"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "pp-hbtn pp-hbtn--main",
								onClick: () => setHelp(false),
								autoFocus: true,
								children: "Close"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "pp-credit",
							children: "Paper Plane is based on Paper Plane by Pratyush Shivam, MIT licence: github.com/pratyushshivam/paper-plane. The room, the town, the glider physics, the daily sky and the sounds are from that game; the maths moments, the tail wind, the bonus throw, the papers, the log book and the pictures were added for Games Hub. The font is Geist (SIL Open Font Licence)."
						})
					]
				})
			})
		]
	});
}
function rewardLine(activity) {
	switch (activity) {
		case "wind": return "Right! A tail wind for your next throw.";
		case "extra": return "Right! One more throw.";
		case "paper": return "Right! The paper is yours.";
		case "log": return "Right! Stamped in your log book.";
		case "gate": return "Right! A gust carries you on.";
	}
}
//#endregion
//#region src/games/plane/PlanePlay.tsx
/** Paper Plane in the hub, on the school's `plane` server function (src/data/plane.ts). */
function PlanePlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlaneGame, { backend: livePlane });
}
//#endregion
export { PlanePlay };

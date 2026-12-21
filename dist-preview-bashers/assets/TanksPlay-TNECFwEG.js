import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { A as MOMENT_LINE, M as REWARD, N as isActivity, O as liveTanks, j as MOMENT_TITLE, k as TanksError } from "./registry-CrLE76EO.js";
import { a as stopSpeaking, i as speak } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { t as tanks_default } from "./tanks-DyqNe3EL.js";
//#region src/games/tanks/words.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Every fixed line Battle Tank Arena shows and Bella can say (docs/TANKS-PLAN.md): the welcome guide, the maths set lines
* and How to play (its numbers read from shared/tanks/config.ts). The screens use these words and voiceLines.ts builds
* the clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here
* (the question pop-up has its own Hear it).
*/
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/tanks/";
/** The welcome guide, one card at a time (first go, and again from Goals). */
var GUIDE = [
	{
		title: "Welcome to Battle Tank Arena!",
		say: "Welcome to Battle Tank Arena! Drive your tank, collect gems and beat the boss at the end of every stage."
	},
	{
		title: "Drive and aim",
		say: "On a tablet, the left thumb drives and the right thumb aims and fires. On a computer, use W A S D to drive and the mouse to aim."
	},
	{
		title: "Gems and skills",
		say: "Knocked out tanks drop gems. Collect enough gems and you pick a new skill, like fireballs or lightning."
	},
	{
		title: "Maths moments",
		say: "A power crate, a second chance, double coins and new tank paints each need a maths answer. A wrong answer is fine. You see the right one and carry on."
	}
];
var GUIDE_DONE = "Roll out!";
var SAY_VISIT_DONE = "Maths set done! Well done.";
/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
var visitLine = (answered) => `Maths: ${answered} of 5`;
var visitDone = (points) => `Maths set done! +${points} points`;
var HOW_TO_PLAY = [
	"There are 10 levels of 5 stages. Finish the stage mission, then beat the boss to open the next stage.",
	"On a tablet the left thumb drives and the right thumb aims and fires. On a computer, W A S D or the arrows drive, the mouse aims, and holding the mouse or Space fires.",
	"Knocked out tanks drop gems and coins. Gems level up your tank: pick one of three skills each time. Coins buy Garage upgrades that stay forever.",
	`Once a stage, after 40 seconds, a gold Power crate button shows. A right answer gives you a free skill.`,
	"If your tank is knocked out, you get one second chance a stage. A right answer brings it back with half its health.",
	"After you beat a boss, a right answer doubles the coins you won in that stage.",
	`Pick a tank paint in the Garage. The first is free, and the other 6 each need one right answer.`,
	`A maths set is 5 maths moments. Finish one for 2 points, plus 1 for each right answer.`,
	"Based on Battle Tank Arena by Bot-Dot-Net, MIT licence."
];
//#endregion
//#region src/games/tanks/Goals.tsx
/**
* Battle Tank Arena's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
* from the server's tallies (the same numbers the achievements are counted from). 
*/
var import_jsx_runtime = require_jsx_runtime();
/** The same goals as the migration (20261221205204_tanks.sql: achievements and the trophy). */
var GOALS = [
	{
		emoji: "🪖",
		name: "First Set",
		how: "Finish your first maths set (answer 5 maths questions).",
		measure: "visits",
		goal: 1
	},
	{
		emoji: "🎁",
		name: "Power Up",
		how: "Win a Power crate 5 times.",
		measure: "crate",
		goal: 5
	},
	{
		emoji: "🔧",
		name: "Back in Action",
		how: "Win a second chance.",
		measure: "revive",
		goal: 1
	},
	{
		emoji: "🎨",
		name: "Fresh Paint",
		how: "Unlock 3 tank paints.",
		measure: "paint",
		goal: 3
	},
	{
		emoji: "🪙",
		name: "Coin Doubler",
		how: "Double your coins after a boss 10 times.",
		measure: "doubled",
		goal: 10
	},
	{
		emoji: "📅",
		name: "Tank Days",
		how: "Play on 10 different days.",
		measure: "days",
		goal: 10
	},
	{
		emoji: "🌈",
		name: "Full Colours",
		how: "Unlock all 6 tank paints.",
		measure: "paint",
		goal: 6
	},
	{
		emoji: "⚡",
		name: "Skill Master",
		how: "Win a Power crate 25 times.",
		measure: "crate",
		goal: 25
	},
	{
		emoji: "🥇",
		name: "Tank Commander",
		how: "Finish 25 maths sets.",
		measure: "visits",
		goal: 25
	},
	{
		emoji: "🏆",
		name: "Golden Tank Trophy",
		how: "Finish a maths set on 20 different days.",
		measure: "days",
		goal: 20,
		trophy: true
	}
];
function Goals({ load, onClose, onGuide }) {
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
		className: "tk-cover tk-cover--soft",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "tk-card tk-goals",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "tk-goals-title",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "tk-goals-title",
					children: "Goals"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "tk-goals__sub",
					children: "Things to do in Battle Tank Arena. A Power crate, a second chance, double coins and a new tank paint each need one maths answer."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "tk-goals__list",
					children: GOALS.map((g) => {
						const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
						const done = !!tallies && have >= g.goal;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: `tk-goal${done ? " tk-goal--done" : ""}${g.trophy ? " tk-goal--trophy" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tk-goal__emoji",
									"aria-hidden": "true",
									children: done ? "✅" : g.emoji
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "tk-goal__words",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: g.name }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: g.how }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "tk-goal__bar",
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${have / g.goal * 100}%` } })
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "tk-goal__count",
									children: tallies ? `${have}/${g.goal}` : "…"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "tk-say",
									onClick: () => speak(`${g.name}. ${g.how}`, VOICE_FOLDER),
									"aria-label": `Hear: ${g.name}`,
									children: "🔈"
								})
							]
						}, g.name);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "How to play" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: HOW_TO_PLAY.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, line)) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "tk-card__btns",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "tk-hbtn",
						onClick: onGuide,
						children: "Replay the guide"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "tk-hbtn tk-hbtn--main",
						onClick: onClose,
						autoFocus: true,
						children: "Close"
					})]
				})
			]
		})
	});
}
//#endregion
//#region src/games/tanks/TanksGame.tsx
/** The painted home card behind "Opening Battle Tank Arena…" (docs/tanks-art/config.json), if it's painted yet. */
var COVER = Object.values([tanks_default])[0] ?? null;
/** The game's own page (public/tanks/). */
var KICK_URL = `./tanks/index.html`;
/** Every key the game keeps in localStorage starts with this. */
var PREFIX = "tanks.";
/** The longest wait between saves while the game keeps changing its save. */
var SAVE_GAP_MS = 2e4;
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
/** The game's localStorage keys, as one JSON text for the server. */
function readGameKeys(storage) {
	const out = {};
	for (let i = 0; i < storage.length; i++) {
		const k = storage.key(i);
		if (k && k.startsWith(PREFIX)) out[k] = storage.getItem(k) ?? "";
	}
	return JSON.stringify(out);
}
/** Clears the game's keys and writes these instead (a pupil's own save, or nothing for a new pupil). */
function writeGameKeys(storage, text) {
	const old = [];
	for (let i = 0; i < storage.length; i++) {
		const k = storage.key(i);
		if (k && k.startsWith(PREFIX)) old.push(k);
	}
	for (const k of old) storage.removeItem(k);
	let keys = {};
	try {
		const parsed = text ? JSON.parse(text) : {};
		if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) keys = parsed;
	} catch {
		keys = {};
	}
	for (const [k, v] of Object.entries(keys)) if (k.startsWith(PREFIX) && typeof v === "string") storage.setItem(k, v);
}
/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
function TanksGame({ backend, trial = false }) {
	const [status, setStatus] = (0, import_react.useState)({ kind: "loading" });
	const [asking, setAsking] = (0, import_react.useState)(null);
	const [answered, setAnswered] = (0, import_react.useState)(0);
	const [toast, setToast] = (0, import_react.useState)(null);
	const [guide, setGuide] = (0, import_react.useState)(null);
	const [goals, setGoals] = (0, import_react.useState)(false);
	const [gameUp, setGameUp] = (0, import_react.useState)(false);
	const [playing, setPlaying] = (0, import_react.useState)(false);
	const [earnKey, setEarnKey] = (0, import_react.useState)(null);
	const marked = (0, import_react.useRef)(false);
	const { soundOn, setSoundOn } = useSound();
	const frame = (0, import_react.useRef)(null);
	const visit = (0, import_react.useRef)(null);
	const resolver = (0, import_react.useRef)(null);
	const version = (0, import_react.useRef)(0);
	const saving = (0, import_react.useRef)(Promise.resolve());
	const lastSaved = (0, import_react.useRef)(null);
	const saveTimer = (0, import_react.useRef)(null);
	const lastSaveAt = (0, import_react.useRef)(0);
	const loadTallies = (0, import_react.useCallback)(async () => (await backend.load()).tallies ?? null, [backend]);
	const load = (0, import_react.useCallback)(async () => {
		setStatus({ kind: "loading" });
		try {
			const data = await backend.load();
			if (!data.enabled) return setStatus({ kind: "off" });
			version.current = data.version;
			visit.current = data.visit;
			setAnswered(data.visit?.answered ?? 0);
			const text = typeof data.stash?.text === "string" ? data.stash.text : null;
			writeGameKeys(window.localStorage, text);
			lastSaved.current = readGameKeys(window.localStorage);
			setStatus({
				kind: "ready",
				data
			});
			if (!data.stash && data.tallies.visits === 0) setGuide(0);
		} catch (e) {
			setStatus({
				kind: "failed",
				why: e instanceof TanksError ? e.message : "Battle Tank Arena couldn’t be reached. Check the internet and try again."
			});
		}
	}, [backend]);
	(0, import_react.useEffect)(() => void load(), [load]);
	const flash = (0, import_react.useCallback)((text) => {
		setToast(text);
		window.setTimeout(() => setToast((t) => t === text ? null : t), 3500);
	}, []);
	/** Saves the game's keys now, if they changed: one save at a time, in order; a clash takes the version kept and saves again. */
	const saveNow = (0, import_react.useCallback)(() => {
		if (saveTimer.current !== null) {
			window.clearTimeout(saveTimer.current);
			saveTimer.current = null;
		}
		const text = readGameKeys(window.localStorage);
		if (text === lastSaved.current) return;
		lastSaved.current = text;
		lastSaveAt.current = Date.now();
		saving.current = saving.current.then(async () => {
			for (let tries = 0; tries < 2; tries++) try {
				const r = await backend.save(version.current, { text });
				version.current = r.version;
				if (r.ok) return;
			} catch {
				lastSaved.current = null;
				return;
			}
		});
	}, [backend]);
	/** The game said its save changed: save soon (straight away if the last save was long enough ago). */
	const saveSoon = (0, import_react.useCallback)(() => {
		if (saveTimer.current !== null) return;
		const wait = Math.max(0, SAVE_GAP_MS - (Date.now() - lastSaveAt.current));
		saveTimer.current = window.setTimeout(() => {
			saveTimer.current = null;
			saveNow();
		}, wait);
	}, [saveNow]);
	(0, import_react.useEffect)(() => {
		if (status.kind !== "ready") return;
		const hidden = () => {
			if (document.hidden) saveNow();
		};
		document.addEventListener("visibilitychange", hidden);
		window.addEventListener("pagehide", saveNow);
		return () => {
			document.removeEventListener("visibilitychange", hidden);
			window.removeEventListener("pagehide", saveNow);
			saveNow();
			saving.current.then(() => writeGameKeys(window.localStorage, null));
		};
	}, [status.kind, saveNow]);
	const post = (0, import_react.useCallback)((m) => {
		frame.current?.contentWindow?.postMessage({
			tanks: 1,
			...m
		}, window.location.origin);
	}, []);
	const ask = (0, import_react.useCallback)(async (activity) => {
		let v = visit.current;
		try {
			if (!v || v.answered >= v.questions.length) {
				v = await backend.start();
				visit.current = v;
				setAnswered(v.answered);
			}
		} catch (e) {
			flash(e instanceof TanksError ? e.message : "Battle Tank Arena couldn’t get a question. Try again in a moment.");
			return false;
		}
		const question = v.questions[v.answered];
		if (!question) return false;
		post({
			type: "pause",
			on: true
		});
		return new Promise((resolve) => {
			resolver.current = resolve;
			setAsking({
				activity,
				seed: v.seed,
				question
			});
		});
	}, [
		backend,
		flash,
		post
	]);
	(0, import_react.useEffect)(() => () => stopSpeaking(), []);
	function finishAsk(right) {
		const resolve = resolver.current;
		resolver.current = null;
		setAsking(null);
		post({
			type: "pause",
			on: false
		});
		frame.current?.focus();
		if (marked.current) {
			marked.current = false;
			setEarnKey((k) => (k ?? 0) + 1);
		}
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
				...r.correct ? { reward: REWARD[a.activity] } : {}
			};
		} catch (e) {
			if (e instanceof TanksError && e.code === "ended") visit.current = null;
			return {
				correct: false,
				fact: "",
				boxBefore: 0,
				boxAfter: 0
			};
		}
	}
	(0, import_react.useEffect)(() => {
		if (status.kind !== "ready") return;
		const onMessage = (e) => {
			if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
			const m = e.data;
			if (!m || m.tanks !== 1) return;
			if (m.type === "ready") setGameUp(true);
			else if (m.type === "dirty") saveSoon();
			else if (m.type === "phase") setPlaying(m.playing === true);
			else if (m.type === "home") window.location.hash = "#/";
			else if (m.type === "goals") setGoals(true);
			else if (m.type === "sound") setSoundOn(m.on === true);
			else if (m.type === "ask" && typeof m.id === "number" && isActivity(m.kind)) {
				const id = m.id;
				ask(m.kind).then((right) => post({
					type: "answer",
					id,
					right
				}));
			}
		};
		window.addEventListener("message", onMessage);
		return () => window.removeEventListener("message", onMessage);
	}, [
		status.kind,
		ask,
		post,
		saveSoon,
		setSoundOn
	]);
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
	const covered = guide !== null || goals;
	(0, import_react.useEffect)(() => {
		if (gameUp && !asking) post({
			type: "pause",
			on: covered
		});
	}, [
		covered,
		gameUp,
		asking,
		post
	]);
	(0, import_react.useEffect)(() => {
		if (gameUp) post({
			type: "sound",
			on: soundOn
		});
	}, [
		gameUp,
		soundOn,
		post
	]);
	const ready = status.kind === "ready";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "tk-window",
		children: [
			ready && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
				ref: frame,
				className: "tk-frame",
				title: "Battle Tank Arena",
				src: KICK_URL,
				allow: "autoplay; fullscreen"
			}),
			(!ready || !gameUp) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "tk-cover tk-cover--painted",
				style: COVER ? { backgroundImage: `url(${COVER})` } : void 0,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "tk-card",
					role: "status",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "tk-logo",
							children: "Battle Tank Arena"
						}),
						(status.kind === "loading" || ready && !gameUp) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Engines on, commander. The arena is waiting." }),
						(status.kind === "loading" || ready && !gameUp) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "tk-wait",
							children: "Opening Battle Tank Arena…"
						}),
						status.kind === "off" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Your teacher has turned Battle Tank Arena off for now." }),
						status.kind === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: status.why }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "tk-hbtn tk-hbtn--main",
							onClick: () => void load(),
							children: "Try again"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							className: "tk-hbtn",
							href: "#/",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "⌂"
							}), " Back to the hub"]
						})
					]
				})
			}),
			ready && gameUp && !playing && !asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "tk-top",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "tk-visit",
					"aria-label": visitLine(answered),
					children: [visitLine(answered), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "tk-dots",
						"aria-hidden": "true",
						children: Array.from({ length: 5 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: i < answered ? "tk-dot tk-dot--on" : "tk-dot" }, i))
					})]
				})
			}),
			ready && earnKey !== null && !asking && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "tk-earn",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["tanks"],
					watch: earnKey,
					off: trial
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: ["tanks"],
					watch: earnKey,
					off: trial
				})]
			}),
			toast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "tk-toast",
				role: "status",
				children: toast
			}),
			asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: shown(asking.question),
				title: MOMENT_TITLE[asking.activity],
				note: MOMENT_LINE[asking.activity],
				spot: "tanks",
				onSubmit: (value, ms) => mark(asking, value, ms),
				onDone: (res) => finishAsk(res.correct)
			}),
			guide !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "tk-cover tk-cover--soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "tk-card tk-guide",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "tk-guide-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "tk-guide__count",
							children: [
								guide + 1,
								" of ",
								GUIDE.length
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "tk-guide-title",
							children: GUIDE[guide].title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: GUIDE[guide].say }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "tk-card__btns",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "tk-hbtn",
									onClick: () => speak(GUIDE[guide].say, "voice/tanks/"),
									children: "Hear it"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "tk-hbtn",
									onClick: () => setGuide(null),
									children: "Skip"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "tk-hbtn tk-hbtn--main",
									onClick: guideNext,
									autoFocus: true,
									children: guide >= GUIDE.length - 1 ? "Let’s roll!" : "Next"
								})
							]
						})
					]
				})
			}),
			goals && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Goals, {
				load: loadTallies,
				onClose: () => setGoals(false),
				onGuide: () => {
					setGoals(false);
					setGuide(0);
				}
			})
		]
	});
}
//#endregion
//#region src/games/tanks/TanksPlay.tsx
/** Battle Tank Arena in the hub, on the school's `tanks` server function (src/data/tanks.ts). */
function TanksPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TanksGame, { backend: liveTanks });
}
//#endregion
export { TanksPlay };

import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { J as isActivity, K as MOMENT_LINE, U as liveSquirm, W as SquirmError, q as MOMENT_TITLE } from "./registry-CrLE76EO.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { t as squirm_default } from "./squirm-CFdGN0FE.js";
//#region src/games/squirm/words.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Every fixed line Squirm shows around the garden and Bella can say (docs/SQUIRM-PLAN.md): the welcome guide, the maths
* set lines and How to play (numbers from shared/squirm/config.ts). The screens use these words and voiceLines.ts builds
* the clip list from them, so text and clips can't drift. Maths questions are never read aloud here (the question pop-up
* has its own Hear it).
*/
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/squirm/";
/** The welcome guide, one card at a time (first go, and again from How to play). */
var GUIDE = [
	{
		title: "Welcome to Squirm!",
		say: "Welcome to Squirm! Help a little worm crawl home through a cosy garden."
	},
	{
		title: "Crawl",
		say: "Swipe, tap next to the worm, or use the arrow keys to crawl one square at a time."
	},
	{
		title: "The burrow",
		say: "Touch every flag, then crawl into the burrow. The worm must be exactly the length on its sign. Snacks make it longer or shorter."
	},
	{
		title: "Stuck?",
		say: "Undo takes a move back. Hint shows the next move, using a hint seed. Out of seeds? Answer a maths question for a hint."
	},
	{
		title: "Maths moments",
		say: "Win a patch, then answer a maths question for bonus seeds. Open a garden gate to each new chapter, and try on new hats with a right answer."
	}
];
var GUIDE_DONE = "Off you wiggle!";
var SAY_VISIT_DONE = "Maths set done! Well done.";
/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
var visitLine = (answered) => `Maths: ${answered} of 5`;
var visitDone = (points) => `Maths set done! +${points} points`;
var HOW_TO_PLAY = [
	"Swipe, tap a square next to the worm, or use the arrow keys to crawl. The worm keeps its length and can’t crawl back into itself.",
	"Touch every flag, then crawl into the burrow at exactly the length on its sign. Snacks make the worm longer or shorter.",
	"Finish a patch in the fewest moves, called par, for three stars. Each chapter brings something new, like keys, tunnels, rain and snails.",
	"Undo takes back a move. Hold Undo to start the patch again.",
	"A hint shows the next move and uses one hint seed. Out of seeds? Answer a maths question for a free hint.",
	`After every win, try the bonus: a right answer grows 2 hint seeds.`,
	`Each new chapter has a garden gate. Answer a maths question to open it. 2 new chapters open each day.`,
	"The daily patch and the meadow are always open, and they grow hint seeds too.",
	"Earn hats, colours, patterns and extras for the wardrobe. The first time you wear one, answer a maths question to try it on.",
	`A maths set is 5 maths moments. Finish one for 2 points, plus 1 for each right answer.`
];
//#endregion
//#region src/games/squirm/Goals.tsx
/**
* Squirm's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
* from the server's tallies (the same numbers the achievements are counted from). 
*/
var import_jsx_runtime = require_jsx_runtime();
/** The same goals as the migration (20261220162021_squirm.sql: achievements and the trophy). */
var GOALS = [
	{
		emoji: "🐛",
		name: "First Wiggle",
		how: "Finish your first maths set (answer 5 maths questions).",
		measure: "visits",
		goal: 1
	},
	{
		emoji: "💡",
		name: "Bright Idea",
		how: "Answer right to get a hint on a patch.",
		measure: "hint",
		goal: 1
	},
	{
		emoji: "🚪",
		name: "Gatekeeper",
		how: "Open 5 garden gates to new chapters.",
		measure: "gate",
		goal: 5
	},
	{
		emoji: "🌱",
		name: "Seed Saver",
		how: "Win bonus seeds 10 times.",
		measure: "bonus",
		goal: 10
	},
	{
		emoji: "🎩",
		name: "Dress Up",
		how: "Try on 5 wardrobe items.",
		measure: "wear",
		goal: 5
	},
	{
		emoji: "🌻",
		name: "Seed Hoarder",
		how: "Win bonus seeds 25 times.",
		measure: "bonus",
		goal: 25
	},
	{
		emoji: "🎓",
		name: "Worm Scholar",
		how: "Finish 25 maths sets.",
		measure: "visits",
		goal: 25
	},
	{
		emoji: "☀️",
		name: "Garden Days",
		how: "Finish a maths set on 10 different days.",
		measure: "days",
		goal: 10
	},
	{
		emoji: "🏆",
		name: "Golden Burrow Trophy",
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
		className: "sq-cover sq-cover--soft",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "sq-card sq-goals",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "sq-goals-title",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "sq-goals-title",
					children: "Goals"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "sq-goals__sub",
					children: "Things to do in Squirm. Hints, bonus seeds, garden gates and trying on wardrobe items each need one maths answer."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "sq-goals__list",
					children: GOALS.map((g) => {
						const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
						const done = !!tallies && have >= g.goal;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: `sq-goal${done ? " sq-goal--done" : ""}${g.trophy ? " sq-goal--trophy" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "sq-goal__emoji",
									"aria-hidden": "true",
									children: done ? "✅" : g.emoji
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "sq-goal__words",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: g.name }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: g.how }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "sq-goal__bar",
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${have / g.goal * 100}%` } })
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "sq-goal__count",
									children: tallies ? `${have}/${g.goal}` : "…"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "sq-say",
									onClick: () => speak(`${g.name}. ${g.how}`, VOICE_FOLDER),
									"aria-label": `Hear: ${g.name}`,
									children: "🔈"
								})
							]
						}, g.name);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sq-card__btns",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "sq-hbtn sq-hbtn--main",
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
//#region src/games/squirm/HubButtons.tsx
/**
* Squirm fills the whole window, over the hub's bar, so the way back to the hub, Goals, How to play and the sound switch
* sit on the game's own slim bar instead (the garden keeps its own music and settings inside).
*/
function HubButtons({ onHelp, onGoals }) {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "sq-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "sq-hbtn",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sq-hbtn__word",
					children: "Hub"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "sq-hbtn",
				onClick: onGoals,
				"aria-label": "Goals",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "🏆"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sq-hbtn__word",
					"aria-hidden": "true",
					children: "Goals"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "sq-hbtn",
				onClick: onHelp,
				"aria-label": "How to play",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: "sq-hbtn__icon",
					children: "?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sq-hbtn__word",
					"aria-hidden": "true",
					children: "How to play"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "sq-hbtn",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sq-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "sq-hbtn" })
		]
	});
}
//#endregion
//#region src/games/squirm/SquirmGame.tsx
/** The painted home card behind "Opening Squirm…" (docs/squirm-art/config.json), if it's painted yet. */
var COVER = Object.values([squirm_default])[0] ?? null;
var FRAME_URL = `./squirm/index.html`;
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
/** The server keeps the garden as `{ text }`; anything else (or nothing) is a new garden. */
function readGarden(stash) {
	if (!stash || typeof stash.text !== "string") return {};
	try {
		const o = JSON.parse(stash.text);
		if (!o || typeof o !== "object" || Array.isArray(o)) return {};
		return Object.fromEntries(Object.entries(o).filter(([k, v]) => k.startsWith("squirm-") && typeof v === "string"));
	} catch {
		return {};
	}
}
/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
function SquirmGame({ backend, trial = false }) {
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
	const garden = (0, import_react.useRef)({});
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
			garden.current = readGarden(data.stash);
			setAnswered(data.visit?.answered ?? 0);
			setStatus({
				kind: "ready",
				data
			});
			if (!data.stash && data.tallies.visits === 0) setGuide(0);
		} catch (e) {
			setStatus({
				kind: "failed",
				why: e instanceof SquirmError ? e.message : "Squirm couldn’t be reached. Check the internet and try again."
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
		const text = JSON.stringify(garden.current);
		if (text.length > 15e4) return;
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
		garden.current = data;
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
			sq: "mute",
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
			flash(e instanceof SquirmError ? e.message : "Squirm couldn’t get a question. Try again in a moment.");
			post({
				sq: "answer",
				id,
				ok: false
			});
			return;
		}
		const question = v.questions[v.answered];
		if (!question) {
			post({
				sq: "answer",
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
			if (!d || typeof d.sq !== "string") return;
			if (d.sq === "hello") post({
				sq: "init",
				data: garden.current,
				mute: !soundOn,
				config: {
					gatesADay: 2,
					bonusSeeds: 2
				}
			});
			else if (d.sq === "save" && d.data && typeof d.data === "object") keep(readGarden({ text: JSON.stringify(d.data) }), d.now === true);
			else if (d.sq === "ask" && typeof d.id === "number") {
				const id = d.id;
				if (!isActivity(d.what)) return post({
					sq: "answer",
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
			sq: "answer",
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
			if (e instanceof SquirmError && e.code === "ended") visit.current = null;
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
		className: "sq-window",
		children: [
			ready && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sq-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {
					onHelp: () => setHelp(true),
					onGoals: () => setGoals(true)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "sq-visit",
					"aria-label": visitLine(answered),
					children: [Array.from({ length: 5 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `sq-dot ${i < answered ? "sq-dot--done" : ""}`,
						"aria-hidden": "true"
					}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sq-visit__words",
						children: visitLine(answered)
					})]
				})]
			}),
			ready && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
				ref: frame,
				className: "sq-frame",
				title: "Squirm garden",
				src: FRAME_URL,
				allow: "autoplay"
			}),
			status.kind !== "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-cover sq-cover--painted",
				style: COVER ? { backgroundImage: `url(${COVER})` } : void 0,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sq-card",
					role: "status",
					children: [
						status.kind === "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Opening Squirm…" }),
						status.kind === "off" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Your teacher has turned Squirm off for now." }),
						status.kind === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: status.why }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "sq-hbtn sq-hbtn--main",
							onClick: () => void load(),
							children: "Try again"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							className: "sq-hbtn",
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
					className: "sq-toast",
					role: "status",
					children: toast
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["squirm"],
					watch: earnKey,
					off: trial
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: ["squirm"],
					watch: earnKey,
					off: trial
				})
			] }),
			asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: shown(asking.question),
				title: asking.name ? `${MOMENT_TITLE[asking.activity].replace(/!$/, "")}: ${asking.name}` : MOMENT_TITLE[asking.activity],
				note: MOMENT_LINE[asking.activity],
				spot: "squirm",
				onClose: () => finishAsk(asking, false),
				closeLabel: "Not now",
				onSubmit: (value, ms) => mark(asking, value, ms),
				onDone: (res) => finishAsk(asking, res.correct)
			}),
			guide !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sq-cover sq-cover--soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sq-card sq-guide",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "sq-guide-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "sq-guide__count",
							children: [
								guide + 1,
								" of ",
								GUIDE.length
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "sq-guide-title",
							children: GUIDE[guide].title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: GUIDE[guide].say }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "sq-card__btns",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "sq-hbtn",
									onClick: () => speak(GUIDE[guide].say, "voice/squirm/"),
									children: "Hear it"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "sq-hbtn",
									onClick: () => setGuide(null),
									children: "Skip"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "sq-hbtn sq-hbtn--main",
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
				className: "sq-cover sq-cover--soft",
				onClick: () => setHelp(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sq-card sq-help",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "sq-help-title",
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "sq-help-title",
							children: "How to play"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: HOW_TO_PLAY.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "sq-say",
							onClick: () => speak(line, "voice/squirm/"),
							"aria-label": "Hear it",
							children: "🔈"
						}), line] }, line)) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "sq-card__btns",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "sq-hbtn",
								onClick: () => {
									setHelp(false);
									setGuide(0);
								},
								children: "Replay the guide"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "sq-hbtn sq-hbtn--main",
								onClick: () => setHelp(false),
								autoFocus: true,
								children: "Close"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "sq-credit",
							children: "Squirm is by Farzin Mirzaie, MIT licence: github.com/farzinmirzaie/squirm. The garden, the patches, the worm, the wardrobe, the music and the sounds are from that game; the maths moments, garden gates and pictures were added for Games Hub. Made with three.js (MIT)."
						})
					]
				})
			})
		]
	});
}
function rewardLine(activity) {
	switch (activity) {
		case "hint": return "Right! Here’s your hint.";
		case "bonus": return `Right! +2 hint seeds.`;
		case "gate": return "Right! The gate swings open.";
		case "wear": return "Right! It’s yours to wear.";
	}
}
//#endregion
//#region src/games/squirm/SquirmPlay.tsx
/** Squirm in the hub, on the school's `squirm` server function (src/data/squirm.ts). */
function SquirmPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquirmGame, { backend: liveSquirm });
}
//#endregion
export { SquirmPlay };

import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { Cn as QuimbleError, Dn as isActivity, En as MOMENT_TITLE, Sn as liveQuimble, Tn as MOMENT_LINE } from "./registry-CrLE76EO.js";
import { n as TurnPhoneCard, t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { t as quimble_default } from "./quimble-KdaRTknm.js";
//#region src/games/quimble/words.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Every fixed line Quimbleshaw shows around the table and Bella can say (docs/QUIMBLE-PLAN.md): the welcome guide,
* the maths set lines and How to play (numbers from shared/quimble/config.ts). The screens use these words and
* voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions are never read aloud here
* (the question pop-up has its own Hear it).
*/
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/quimble/";
/** The welcome guide, one card at a time (first go, and again from How to play). */
var GUIDE = [
	{
		title: "Welcome to Quimbleshaw!",
		say: "Welcome to Lord Quimbleshaw's ballroom! Hats are falling from the ceiling. Whoever wears the most hats when the bell rings wins."
	},
	{
		title: "Catch",
		say: "Walk into a falling hat and it lands on your head. Every hat makes your tower taller and wobblier."
	},
	{
		title: "Steal",
		say: "Jump onto a rival's tower to knock their top hats off, then catch them first. Your rivals are bots."
	},
	{
		title: "Move",
		say: "Press the arrows at the bottom of the screen to run and jump. On a keyboard, use the arrow keys."
	},
	{
		title: "Maths moments",
		say: "Answer a maths question for a lucky start, a bonus feather, to keep your feathers after a bad round, or to wear a new outfit."
	}
];
var GUIDE_DONE = "Hats on!";
var SAY_VISIT_DONE = "Maths set done! Well done.";
/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
var visitLine = (answered) => `Maths: ${answered} of 5`;
var visitDone = (points) => `Maths set done! +${points} points`;
var HOW_TO_PLAY = [
	"Run with the left and right arrows. Jump with the up arrow. Press down to drop through a ledge.",
	"Walk into a falling hat to wear it. Turn too sharply or land too hard and your hats spill.",
	"Land on a rival's tower to knock their hats off. Only the hats on your head count when the bell rings.",
	"Special hats give a power for a few seconds: a magnet, an iron helm, a propeller cap, or a lit keg that pops hats off everyone close by.",
	"First place wins two feathers and second wins one. Third loses one and last loses two. Five feathers lift you a rank.",
	`Before a round, try a lucky start: a right answer puts 3 hats on your head.`,
	"After a bad round, answer a maths question right to keep your feathers. After a good round, answer right for a bonus feather.",
	"New outfits unlock as your rank grows. The first time you wear one, answer a maths question to try it.",
	`A maths set is 5 maths moments. Finish one for 2 points, plus 1 for each right answer.`
];
//#endregion
//#region src/games/quimble/Goals.tsx
/**
* Quimbleshaw's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
* from the server's tallies (the same numbers the achievements are counted from). 
*/
var import_jsx_runtime = require_jsx_runtime();
/** The same goals as the migration (20261220213925_quimble.sql: achievements and the trophy). */
var GOALS = [
	{
		emoji: "🎩",
		name: "Hat Trick",
		how: "Finish your first maths set (answer 5 maths questions).",
		measure: "visits",
		goal: 1
	},
	{
		emoji: "🪶",
		name: "Feather Saver",
		how: "Answer right to keep your feathers after a bad round.",
		measure: "rescue",
		goal: 1
	},
	{
		emoji: "🍀",
		name: "Head Start",
		how: "Win 5 lucky starts.",
		measure: "lucky",
		goal: 5
	},
	{
		emoji: "🦚",
		name: "Fine Feathered",
		how: "Win 10 bonus feathers.",
		measure: "bonus",
		goal: 10
	},
	{
		emoji: "👔",
		name: "Best Dressed",
		how: "Wear 5 new outfits.",
		measure: "wear",
		goal: 5
	},
	{
		emoji: "🛡️",
		name: "Unshakeable",
		how: "Keep your feathers 10 times.",
		measure: "rescue",
		goal: 10
	},
	{
		emoji: "🎓",
		name: "Lord of the Ballroom",
		how: "Finish 25 maths sets.",
		measure: "visits",
		goal: 25
	},
	{
		emoji: "☀️",
		name: "Ballroom Regular",
		how: "Finish a maths set on 10 different days.",
		measure: "days",
		goal: 10
	},
	{
		emoji: "🏆",
		name: "Golden Hat Stand Trophy",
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
		className: "qs-cover qs-cover--soft",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "qs-card qs-goals",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "qs-goals-title",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "qs-goals-title",
					children: "Goals"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "qs-goals__sub",
					children: "Things to do in Quimbleshaw. Lucky starts, kept feathers, bonus feathers and new outfits each need one maths answer."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "qs-goals__list",
					children: GOALS.map((g) => {
						const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
						const done = !!tallies && have >= g.goal;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: `qs-goal${done ? " qs-goal--done" : ""}${g.trophy ? " qs-goal--trophy" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "qs-goal__emoji",
									"aria-hidden": "true",
									children: done ? "✅" : g.emoji
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "qs-goal__words",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: g.name }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: g.how }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "qs-goal__bar",
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${have / g.goal * 100}%` } })
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "qs-goal__count",
									children: tallies ? `${have}/${g.goal}` : "…"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "qs-say",
									onClick: () => speak(`${g.name}. ${g.how}`, VOICE_FOLDER),
									"aria-label": `Hear: ${g.name}`,
									children: "🔈"
								})
							]
						}, g.name);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "qs-card__btns",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "qs-hbtn qs-hbtn--main",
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
//#region src/games/quimble/HubButtons.tsx
/**
* Quimbleshaw fills the whole window, over the hub's bar, so the way back to the hub, Goals, How to play and the sound switch
* sit on the game's own slim bar instead (the garden keeps its own music and settings inside).
*/
function HubButtons({ onHelp, onGoals }) {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "qs-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "qs-hbtn",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "qs-hbtn__word",
					children: "Hub"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "qs-hbtn",
				onClick: onGoals,
				"aria-label": "Goals",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "🏆"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "qs-hbtn__word",
					"aria-hidden": "true",
					children: "Goals"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "qs-hbtn",
				onClick: onHelp,
				"aria-label": "How to play",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: "qs-hbtn__icon",
					children: "?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "qs-hbtn__word",
					"aria-hidden": "true",
					children: "How to play"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "qs-hbtn",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "qs-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "qs-hbtn" })
		]
	});
}
//#endregion
//#region src/games/quimble/QuimbleGame.tsx
/** The painted home card behind "Opening Quimbleshaw…" (docs/quimble-art/config.json), if it's painted yet. */
var COVER = Object.values([quimble_default])[0] ?? null;
var FRAME_URL = `./quimble/index.html`;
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
		return Object.fromEntries(Object.entries(o).filter(([k, v]) => k.startsWith("quimble-") && typeof v === "string"));
	} catch {
		return {};
	}
}
/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
function QuimbleGame({ backend, trial = false }) {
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
			if (!data.stash && data.tallies.visits === 0) setGuide(0);
		} catch (e) {
			setStatus({
				kind: "failed",
				why: e instanceof QuimbleError ? e.message : "Quimbleshaw couldn’t be reached. Check the internet and try again."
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
			qs: "mute",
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
			flash(e instanceof QuimbleError ? e.message : "Quimbleshaw couldn’t get a question. Try again in a moment.");
			post({
				qs: "answer",
				id,
				ok: false
			});
			return;
		}
		const question = v.questions[v.answered];
		if (!question) {
			post({
				qs: "answer",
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
			if (!d || typeof d.qs !== "string") return;
			if (d.qs === "hello") post({
				qs: "init",
				data: save.current,
				mute: !soundOn,
				config: { luckyHats: 3 }
			});
			else if (d.qs === "save" && d.data && typeof d.data === "object") keep(readSave({ text: JSON.stringify(d.data) }), d.now === true);
			else if (d.qs === "ask" && typeof d.id === "number") {
				const id = d.id;
				if (!isActivity(d.what)) return post({
					qs: "answer",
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
			qs: "answer",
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
			if (e instanceof QuimbleError && e.code === "ended") visit.current = null;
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
		className: "qs-window",
		children: [
			ready && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "qs-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {
					onHelp: () => setHelp(true),
					onGoals: () => setGoals(true)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "qs-visit",
					"aria-label": visitLine(answered),
					children: [Array.from({ length: 5 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `qs-dot ${i < answered ? "qs-dot--done" : ""}`,
						"aria-hidden": "true"
					}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "qs-visit__words",
						children: visitLine(answered)
					})]
				})]
			}),
			ready && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
				ref: frame,
				className: "qs-frame",
				title: "Quimbleshaw ballroom",
				src: FRAME_URL,
				allow: "autoplay"
			}),
			ready && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TurnPhoneCard, {
				want: "landscape",
				game: "quimble"
			}),
			status.kind !== "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "qs-cover qs-cover--painted",
				style: COVER ? { backgroundImage: `url(${COVER})` } : void 0,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "qs-card",
					role: "status",
					children: [
						status.kind === "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Opening Quimbleshaw…" }),
						status.kind === "off" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Your teacher has turned Quimbleshaw off for now." }),
						status.kind === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: status.why }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "qs-hbtn qs-hbtn--main",
							onClick: () => void load(),
							children: "Try again"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							className: "qs-hbtn",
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
					className: "qs-toast",
					role: "status",
					children: toast
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["quimble"],
					watch: earnKey,
					off: trial
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: ["quimble"],
					watch: earnKey,
					off: trial
				})
			] }),
			asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: shown(asking.question),
				title: asking.name ? `${MOMENT_TITLE[asking.activity].replace(/!$/, "")}: ${asking.name}` : MOMENT_TITLE[asking.activity],
				note: MOMENT_LINE[asking.activity],
				spot: "quimble",
				onClose: () => finishAsk(asking, false),
				closeLabel: "Not now",
				onSubmit: (value, ms) => mark(asking, value, ms),
				onDone: (res) => finishAsk(asking, res.correct)
			}),
			guide !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "qs-cover qs-cover--soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "qs-card qs-guide",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "qs-guide-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "qs-guide__count",
							children: [
								guide + 1,
								" of ",
								GUIDE.length
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "qs-guide-title",
							children: GUIDE[guide].title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: GUIDE[guide].say }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "qs-card__btns",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "qs-hbtn",
									onClick: () => speak(GUIDE[guide].say, "voice/quimble/"),
									children: "Hear it"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "qs-hbtn",
									onClick: () => setGuide(null),
									children: "Skip"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "qs-hbtn qs-hbtn--main",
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
				className: "qs-cover qs-cover--soft",
				onClick: () => setHelp(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "qs-card qs-help",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "qs-help-title",
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "qs-help-title",
							children: "How to play"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: HOW_TO_PLAY.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "qs-say",
							onClick: () => speak(line, "voice/quimble/"),
							"aria-label": "Hear it",
							children: "🔈"
						}), line] }, line)) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "qs-card__btns",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "qs-hbtn",
								onClick: () => {
									setHelp(false);
									setGuide(0);
								},
								children: "Replay the guide"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "qs-hbtn qs-hbtn--main",
								onClick: () => setHelp(false),
								autoFocus: true,
								children: "Close"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "qs-credit",
							children: "Quimbleshaw is by Marcus Quinn, MIT licence: github.com/marcusquinn/quimbleshaw. The ballroom, the hats, the bots and the rules are from that game; its font is Press Start 2P (SIL Open Font Licence). Touch buttons, outfits and the maths moments were added for Games Hub."
						})
					]
				})
			})
		]
	});
}
function rewardLine(activity) {
	switch (activity) {
		case "rescue": return "Right! You keep your feathers.";
		case "lucky": return `Right! You start with 3 hats.`;
		case "bonus": return "Right! One more feather.";
		case "wear": return "Right! The new outfit is yours.";
	}
}
//#endregion
//#region src/games/quimble/QuimblePlay.tsx
/** Quimbleshaw in the hub, on the school's `quimble` server function (src/data/quimble.ts). */
function QuimblePlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuimbleGame, { backend: liveQuimble });
}
//#endregion
export { QuimblePlay };

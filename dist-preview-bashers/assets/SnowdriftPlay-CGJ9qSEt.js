import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { at as MOMENT_TITLE, it as MOMENT_LINE, nt as SnowdriftError, ot as isActivity, tt as liveSnowdrift } from "./registry-CrLE76EO.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { t as snowdrift_default } from "./snowdrift-CtnJffAf.js";
//#region src/games/snowdrift/words.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Every fixed line Snowdrift Valley shows around the valley and Bella can say (docs/SNOWDRIFT-PLAN.md): the welcome guide,
* the maths set lines and How to play (numbers from shared/snowdrift/config.ts). The screens use these words and
* voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions are never read aloud here
* (the question pop-up has its own Hear it).
*/
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/snowdrift/";
/** The welcome guide, one card at a time (first go, and again from How to play). */
var GUIDE = [
	{
		title: "Welcome to Snowdrift Valley!",
		say: "Welcome to Snowdrift Valley! A cozy snowy town full of penguin friends, ready for Christmas."
	},
	{
		title: "Waddle",
		say: "Use the stick, the arrow keys, or tap the snow to waddle. Jump, then hold jump to glide on your scarf."
	},
	{
		title: "Things to do",
		say: "Belly slide down the Summit Chute, fish through the ice, brew cocoa in the café, and roll giant snowballs."
	},
	{
		title: "Hidden gifts",
		say: "Fifteen gifts are hidden around the valley. Your little Snowpuff pet points when one is near."
	},
	{
		title: "Maths moments",
		say: "Found a gift? Answer a maths question for bonus coins. You can also double a fish, catch the lucky snowflake, and get Outfitter deals."
	}
];
var GUIDE_DONE = "Have fun in the snow!";
var SAY_VISIT_DONE = "Maths set done! Well done.";
/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
var visitLine = (answered) => `Maths: ${answered} of 5`;
var visitDone = (points) => `Maths set done! +${points} points`;
var HOW_TO_PLAY = [
	"Waddle with the stick or the arrow keys, or tap the snow to walk there. Drag the screen to look around.",
	"Tap Jump, then hold it in the air to glide on your scarf. Tap Slide to belly slide down the hills.",
	"Walk up to a friend, a fishing hole or the café counter and tap the action button to talk, fish or brew.",
	"Fifteen gifts are hidden around the valley. Your Snowpuff pet points at gifts that are close by.",
	`When you find a gift, answer a maths question right for 25 more coins.`,
	"After you catch a fish, tap Double coins and answer right to double what it is worth.",
	`Tap the lucky snowflake when it sparkles: a right answer gives 20 coins. It comes back after a while.`,
	"At the Town Outfitter, try the deal: a right answer gets that item for half price.",
	`A maths set is 5 maths moments. Finish one for 2 points, plus 1 for each right answer.`
];
//#endregion
//#region src/games/snowdrift/Goals.tsx
/**
* Snowdrift Valley's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
* from the server's tallies (the same numbers the achievements are counted from). 
*/
var import_jsx_runtime = require_jsx_runtime();
/** The same goals as the migration (20261221053040_snowdrift.sql: achievements and the trophy). */
var GOALS = [
	{
		emoji: "🐧",
		name: "First Waddle",
		how: "Finish your first maths set (answer 5 maths questions).",
		measure: "visits",
		goal: 1
	},
	{
		emoji: "🎁",
		name: "Gift Bonus",
		how: "Answer right for a gift bonus.",
		measure: "gift",
		goal: 1
	},
	{
		emoji: "❄️",
		name: "Lucky Snowflakes",
		how: "Win 5 lucky snowflakes.",
		measure: "flake",
		goal: 5
	},
	{
		emoji: "🐟",
		name: "Double Catch",
		how: "Double the coins for 10 fish.",
		measure: "fish",
		goal: 10
	},
	{
		emoji: "🧣",
		name: "Bargain Hunter",
		how: "Get 5 Outfitter deals.",
		measure: "shop",
		goal: 5
	},
	{
		emoji: "🎄",
		name: "Gift Finder",
		how: "Win 10 gift bonuses.",
		measure: "gift",
		goal: 10
	},
	{
		emoji: "🎓",
		name: "Valley Champion",
		how: "Finish 25 maths sets.",
		measure: "visits",
		goal: 25
	},
	{
		emoji: "☕",
		name: "Cozy Days",
		how: "Finish a maths set on 10 different days.",
		measure: "days",
		goal: 10
	},
	{
		emoji: "🏆",
		name: "Snowflake Trophy",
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
		className: "sd-cover sd-cover--soft",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "sd-card sd-goals",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "sd-goals-title",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "sd-goals-title",
					children: "Goals"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "sd-goals__sub",
					children: "Things to do in Snowdrift Valley. Gift bonuses, lucky snowflakes, double catches and Outfitter deals each need one maths answer."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "sd-goals__list",
					children: GOALS.map((g) => {
						const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
						const done = !!tallies && have >= g.goal;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: `sd-goal${done ? " sd-goal--done" : ""}${g.trophy ? " sd-goal--trophy" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "sd-goal__emoji",
									"aria-hidden": "true",
									children: done ? "✅" : g.emoji
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "sd-goal__words",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: g.name }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: g.how }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "sd-goal__bar",
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${have / g.goal * 100}%` } })
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "sd-goal__count",
									children: tallies ? `${have}/${g.goal}` : "…"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "sd-say",
									onClick: () => speak(`${g.name}. ${g.how}`, VOICE_FOLDER),
									"aria-label": `Hear: ${g.name}`,
									children: "🔈"
								})
							]
						}, g.name);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sd-card__btns",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "sd-hbtn sd-hbtn--main",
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
//#region src/games/snowdrift/HubButtons.tsx
/**
* Snowdrift Valley fills the whole window, over the hub's bar, so the way back to the hub, Goals, How to play and the sound switch
* sit on the game's own slim bar instead (the garden keeps its own music and settings inside).
*/
function HubButtons({ onHelp, onGoals }) {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "sd-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "sd-hbtn",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sd-hbtn__word",
					children: "Hub"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "sd-hbtn",
				onClick: onGoals,
				"aria-label": "Goals",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "🏆"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sd-hbtn__word",
					"aria-hidden": "true",
					children: "Goals"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "sd-hbtn",
				onClick: onHelp,
				"aria-label": "How to play",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: "sd-hbtn__icon",
					children: "?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sd-hbtn__word",
					"aria-hidden": "true",
					children: "How to play"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "sd-hbtn",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sd-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "sd-hbtn" })
		]
	});
}
//#endregion
//#region src/games/snowdrift/SnowdriftGame.tsx
/** The painted home card behind "Opening Snowdrift Valley…" (docs/snowdrift-art/config.json), if it's painted yet. */
var COVER = Object.values([snowdrift_default])[0] ?? null;
var FRAME_URL = `./snowdrift/index.html`;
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
		return Object.fromEntries(Object.entries(o).filter(([k, v]) => k.startsWith("snowdrift-") && typeof v === "string"));
	} catch {
		return {};
	}
}
/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
function SnowdriftGame({ backend, trial = false }) {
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
				why: e instanceof SnowdriftError ? e.message : "Snowdrift Valley couldn’t be reached. Check the internet and try again."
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
			sd: "mute",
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
			flash(e instanceof SnowdriftError ? e.message : "Snowdrift Valley couldn’t get a question. Try again in a moment.");
			post({
				sd: "answer",
				id,
				ok: false
			});
			return;
		}
		const question = v.questions[v.answered];
		if (!question) {
			post({
				sd: "answer",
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
			if (!d || typeof d.sd !== "string") return;
			if (d.sd === "hello") post({
				sd: "init",
				data: save.current,
				mute: !soundOn,
				config: {
					giftBonus: 25,
					flakeCoins: 20,
					flakeEvery: 90
				}
			});
			else if (d.sd === "save" && d.data && typeof d.data === "object") keep(readSave({ text: JSON.stringify(d.data) }), d.now === true);
			else if (d.sd === "ask" && typeof d.id === "number") {
				const id = d.id;
				if (!isActivity(d.what)) return post({
					sd: "answer",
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
			sd: "answer",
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
			if (e instanceof SnowdriftError && e.code === "ended") visit.current = null;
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
		className: "sd-window",
		children: [
			ready && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sd-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {
					onHelp: () => setHelp(true),
					onGoals: () => setGoals(true)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "sd-visit",
					"aria-label": visitLine(answered),
					children: [Array.from({ length: 5 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `sd-dot ${i < answered ? "sd-dot--done" : ""}`,
						"aria-hidden": "true"
					}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sd-visit__words",
						children: visitLine(answered)
					})]
				})]
			}),
			ready && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
				ref: frame,
				className: "sd-frame",
				title: "Snowdrift Valley",
				src: FRAME_URL,
				allow: "autoplay"
			}),
			status.kind !== "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sd-cover sd-cover--painted",
				style: COVER ? { backgroundImage: `url(${COVER})` } : void 0,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sd-card",
					role: "status",
					children: [
						status.kind === "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Opening Snowdrift Valley…" }),
						status.kind === "off" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Your teacher has turned Snowdrift Valley off for now." }),
						status.kind === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: status.why }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "sd-hbtn sd-hbtn--main",
							onClick: () => void load(),
							children: "Try again"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							className: "sd-hbtn",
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
					className: "sd-toast",
					role: "status",
					children: toast
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["snowdrift"],
					watch: earnKey,
					off: trial
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: ["snowdrift"],
					watch: earnKey,
					off: trial
				})
			] }),
			asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: shown(asking.question),
				title: asking.name ? `${MOMENT_TITLE[asking.activity].replace(/!$/, "")}: ${asking.name}` : MOMENT_TITLE[asking.activity],
				note: MOMENT_LINE[asking.activity],
				spot: "snowdrift",
				onClose: () => finishAsk(asking, false),
				closeLabel: "Not now",
				onSubmit: (value, ms) => mark(asking, value, ms),
				onDone: (res) => finishAsk(asking, res.correct)
			}),
			guide !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sd-cover sd-cover--soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sd-card sd-guide",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "sd-guide-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "sd-guide__count",
							children: [
								guide + 1,
								" of ",
								GUIDE.length
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "sd-guide-title",
							children: GUIDE[guide].title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: GUIDE[guide].say }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "sd-card__btns",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "sd-hbtn",
									onClick: () => speak(GUIDE[guide].say, "voice/snowdrift/"),
									children: "Hear it"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "sd-hbtn",
									onClick: () => setGuide(null),
									children: "Skip"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "sd-hbtn sd-hbtn--main",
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
				className: "sd-cover sd-cover--soft",
				onClick: () => setHelp(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sd-card sd-help",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "sd-help-title",
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "sd-help-title",
							children: "How to play"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: HOW_TO_PLAY.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "sd-say",
							onClick: () => speak(line, "voice/snowdrift/"),
							"aria-label": "Hear it",
							children: "🔈"
						}), line] }, line)) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "sd-card__btns",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "sd-hbtn",
								onClick: () => {
									setHelp(false);
									setGuide(0);
								},
								children: "Replay the guide"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "sd-hbtn sd-hbtn--main",
								onClick: () => setHelp(false),
								autoFocus: true,
								children: "Close"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "sd-credit",
							children: "Based on Snowdrift Valley (test-penguin-game) by zaydm2, MIT licence: github.com/zaydm2/test-penguin-game. 3D by Three.js (MIT). The valley, penguins, fishing, café and sounds are from that game; touch controls, the hub's save and the maths moments were added for Games Hub. Chat and typed names were taken out."
						})
					]
				})
			})
		]
	});
}
function rewardLine(activity) {
	switch (activity) {
		case "gift": return `Right! +25 coins.`;
		case "flake": return `Right! +20 coins.`;
		case "fish": return "Right! Double coins for this catch.";
		case "shop": return "Right! Half price.";
	}
}
//#endregion
//#region src/games/snowdrift/SnowdriftPlay.tsx
/** Snowdrift Valley in the hub, on the school's `snowdrift` server function (src/data/snowdrift.ts). */
function SnowdriftPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SnowdriftGame, { backend: liveSnowdrift });
}
//#endregion
export { SnowdriftPlay };

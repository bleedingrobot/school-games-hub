import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { _d as liveBlocky, bd as MOMENT_TITLE, vd as BlockyError, yd as MOMENT_LINE } from "./registry-CrLE76EO.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { t as blocky_default } from "./blocky-CKpVYpgO.js";
//#region src/games/blocky/words.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Every fixed line Blocky Survivors shows and Bella can say (docs/BLOCKY-PLAN.md): the welcome guide, the power set lines
* and How to play (its numbers read from shared/blocky/config.ts). The screens use these words and voiceLines.ts builds
* the clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here
* (the question pop-up has its own Hear it).
*/
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/blocky/";
/** The welcome guide, one card at a time (first go, and again from How to play). */
var GUIDE = [
	{
		title: "Welcome to Blocky Survivors!",
		say: "Welcome to Blocky Survivors! Pick a robot and stay alive as long as you can while the blocks close in."
	},
	{
		title: "Just move",
		say: "Your robot attacks all by itself. You only move: drag anywhere on a tablet, or use the arrow keys on a computer."
	},
	{
		title: "Collect and level up",
		say: "Smashed blocks drop gems. Grab them to level up, then pick one of three cards to power up your robot."
	},
	{
		title: "Maths moments",
		say: "When the power crate is full, tap it and answer right for a bonus card. If you fall, answer right for a second wind. And after a boss chest, answer to open it again."
	}
];
var GUIDE_DONE = "Let’s go!";
var SAY_VISIT_DONE = "Power set done! Great work.";
/** The maths set line beside the buttons (a "power set" on the server and the teacher's pages). */
var visitLine = (answered) => `Maths: ${answered} of 5`;
var visitDone = (points) => `Power set done! +${points} points`;
var HOW_TO_PLAY = [
	"Pick one of three robots. Each has its own weapon and its own special move.",
	"Your robot attacks by itself. You just move: drag anywhere on a tablet or phone, or use the arrow keys or WASD on a computer.",
	"Tap the special move button, or press Space, when it is charged.",
	"Smashed blocks drop gems. Collect them to level up, then pick one of three cards: a new weapon, a gadget, or a level up for one you have.",
	"Big bosses come along every few minutes. Beat one for a boss chest.",
	`The Power crate fills up after ${Math.round(3) / 2} minutes of play. Tap it and answer right for a bonus card.`,
	"If your robot falls, answer right for a Second wind and jump back up with full health. You get one Second wind each run.",
	"Picked up a boss chest? Answer right with Double chest! and you open it again.",
	`A power set is 5 maths moments. Finish one for 2 points, plus 1 for each right answer.`
];
//#endregion
//#region src/games/blocky/Goals.tsx
/**
* Blocky Survivors's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
* from the server's tallies (the same numbers the achievements are counted from). 
*/
var import_jsx_runtime = require_jsx_runtime();
/** The same goals as the migration (20261220202447_blocky.sql: achievements and the trophy). */
var GOALS = [
	{
		emoji: "🟦",
		name: "First Power Set",
		how: "Finish your first power set (answer 5 maths questions).",
		measure: "visits",
		goal: 1
	},
	{
		emoji: "📦",
		name: "Crate Cracker",
		how: "Win a Power crate.",
		measure: "crate",
		goal: 1
	},
	{
		emoji: "💨",
		name: "Second Wind",
		how: "When your robot falls, answer right to jump back up.",
		measure: "revive",
		goal: 1
	},
	{
		emoji: "🎁",
		name: "Double Chest",
		how: "After a boss chest, answer right to open it again.",
		measure: "chest",
		goal: 1
	},
	{
		emoji: "🧰",
		name: "Crate Collector",
		how: "Win 10 Power crates.",
		measure: "crate",
		goal: 10
	},
	{
		emoji: "💪",
		name: "Never Give Up",
		how: "Win 10 Second winds.",
		measure: "revive",
		goal: 10
	},
	{
		emoji: "🧱",
		name: "Block Buster",
		how: "Finish 25 power sets.",
		measure: "visits",
		goal: 25
	},
	{
		emoji: "📅",
		name: "Daily Survivor",
		how: "Finish a power set on 10 different days.",
		measure: "days",
		goal: 10
	},
	{
		emoji: "🏆",
		name: "Golden Block Trophy",
		how: "Finish a power set on 20 different days.",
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
		className: "bk-cover bk-cover--soft",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bk-card bk-goals",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "bk-goals-title",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "bk-goals-title",
					children: "Goals"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "bk-goals__sub",
					children: "Things to do in Blocky Survivors. The Power crate, a Second wind and Double chest! each need one maths answer."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "bk-goals__list",
					children: GOALS.map((g) => {
						const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
						const done = !!tallies && have >= g.goal;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: `bk-goal${done ? " bk-goal--done" : ""}${g.trophy ? " bk-goal--trophy" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bk-goal__emoji",
									"aria-hidden": "true",
									children: done ? "✅" : g.emoji
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "bk-goal__words",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: g.name }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: g.how }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "bk-goal__bar",
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${have / g.goal * 100}%` } })
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bk-goal__count",
									children: tallies ? `${have}/${g.goal}` : "…"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "bk-say",
									onClick: () => speak(`${g.name}. ${g.how}`, VOICE_FOLDER),
									"aria-label": `Hear: ${g.name}`,
									children: "🔈"
								})
							]
						}, g.name);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "bk-card__btns",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "bk-hbtn bk-hbtn--main",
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
//#region src/games/blocky/HubButtons.tsx
/**
* Blocky Survivors fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to the
* hub, How to play and the sound switch sit on the game instead (the game's own buttons fill the corners). The game makes its own music, so there is no hub music button: the sound switch mutes it all.
*/
function HubButtons({ onHelp, onGoals }) {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "bk-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "bk-hbtn",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "bk-hbtn__word",
					children: "Hub"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "bk-hbtn",
				onClick: onGoals,
				"aria-label": "Goals",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "🏆"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "bk-hbtn__word",
					"aria-hidden": "true",
					children: "Goals"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "bk-hbtn",
				onClick: onHelp,
				"aria-label": "How to play",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: "bk-hbtn__icon",
					children: "?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "bk-hbtn__word",
					"aria-hidden": "true",
					children: "How to play"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "bk-hbtn",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "bk-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "bk-hbtn" })
		]
	});
}
//#endregion
//#region src/games/blocky/BlockyGame.tsx
/** The painted home card behind "Opening Blocky Survivors…" (docs/blocky-art/config.json), if it's painted yet. */
var COVER = Object.values([blocky_default])[0] ?? null;
/** The game's own page (public/blocky/, built from ./engine). */
var ENGINE_URL = `./blocky/index.html`;
/** Every key the game keeps in localStorage starts with this. */
var PREFIX = "blocky-survivors.";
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
function BlockyGame({ backend, trial = false }) {
	const [status, setStatus] = (0, import_react.useState)({ kind: "loading" });
	const [asking, setAsking] = (0, import_react.useState)(null);
	const [answered, setAnswered] = (0, import_react.useState)(0);
	const [toast, setToast] = (0, import_react.useState)(null);
	const [guide, setGuide] = (0, import_react.useState)(null);
	const [help, setHelp] = (0, import_react.useState)(false);
	const [goals, setGoals] = (0, import_react.useState)(false);
	const [gameUp, setGameUp] = (0, import_react.useState)(false);
	/** A Double chest! offer, until when. */
	const [offer, setOffer] = (0, import_react.useState)(null);
	/** Seconds of play in the Power crate (full at CRATE_SECONDS). */
	const [crate, setCrate] = (0, import_react.useState)(0);
	/** The frame says a run is playing (for the crate). */
	const [playing, setPlaying] = (0, import_react.useState)(false);
	const [earnKey, setEarnKey] = (0, import_react.useState)(null);
	const marked = (0, import_react.useRef)(false);
	const { soundOn } = useSound();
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
				why: e instanceof BlockyError ? e.message : "Blocky Survivors couldn’t be reached. Check the internet and try again."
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
			blocky: 1,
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
			flash(e instanceof BlockyError ? e.message : "Blocky Survivors couldn’t get a question. Try again in a moment.");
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
			if (e instanceof BlockyError && e.code === "ended") visit.current = null;
			return {
				correct: false,
				fact: "",
				boxBefore: 0,
				boxAfter: 0
			};
		}
	}
	const busy = (0, import_react.useRef)(false);
	busy.current = !!asking || guide !== null || help || goals;
	(0, import_react.useEffect)(() => {
		if (status.kind !== "ready") return;
		const onMessage = (e) => {
			if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
			const m = e.data;
			if (!m || m.blocky !== 1) return;
			if (m.type === "ready") {
				setGameUp(true);
				post({ type: "hello" });
			} else if (m.type === "dirty") saveSoon();
			else if (m.type === "tick") {
				const on = m.playing === true;
				setPlaying(on);
				if (on && !busy.current && !document.hidden) setCrate((c) => Math.min(90, c + 1));
			} else if (m.type === "chest") {
				if (!busy.current) setOffer({ until: Date.now() + 9e3 });
			} else if (m.type === "ask" && m.kind === "revive" && typeof m.id === "number") {
				const id = m.id;
				setOffer(null);
				ask("revive").then((right) => post({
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
		saveSoon
	]);
	(0, import_react.useEffect)(() => {
		if (!offer) return;
		const t = window.setTimeout(() => setOffer((o) => o === offer ? null : o), Math.max(0, offer.until - Date.now()));
		return () => window.clearTimeout(t);
	}, [offer]);
	async function takeOffer() {
		if (!offer) return;
		setOffer(null);
		if (await ask("chest")) post({
			type: "grant",
			what: "chest"
		});
	}
	async function openCrate() {
		if (crate < 90 || asking || !playing) return;
		setCrate(0);
		if (await ask("crate")) post({
			type: "grant",
			what: "card"
		});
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
	const covered = guide !== null || help || goals;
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
	const crateFull = crate >= 90;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bk-window",
		children: [
			ready && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
				ref: frame,
				className: "bk-frame",
				title: "Blocky Survivors",
				src: ENGINE_URL,
				allow: "autoplay; fullscreen"
			}),
			(!ready || !gameUp) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bk-cover bk-cover--painted",
				style: COVER ? { backgroundImage: `url(${COVER})` } : void 0,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bk-card",
					role: "status",
					children: [
						(status.kind === "loading" || ready && !gameUp) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Opening Blocky Survivors…" }),
						status.kind === "off" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Your teacher has turned Blocky Survivors off for now." }),
						status.kind === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: status.why }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "bk-hbtn bk-hbtn--main",
							onClick: () => void load(),
							children: "Try again"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							className: "bk-hbtn",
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
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bk-top",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {
						onHelp: () => setHelp(true),
						onGoals: () => setGoals(true)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "bk-top__row",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "bk-visit",
							"aria-label": visitLine(answered),
							children: [Array.from({ length: 5 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `bk-dot ${i < answered ? "bk-dot--done" : ""}`,
								"aria-hidden": "true"
							}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bk-visit__words",
								children: visitLine(answered)
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: `bk-hbtn bk-crate${crateFull ? " bk-crate--full" : ""}`,
							onClick: () => void openCrate(),
							disabled: !crateFull || !playing,
							"aria-label": crateFull ? "Power crate is full: tap for a maths question and a bonus card" : "Power crate filling up while you play",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "📦"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bk-crate__bar",
									"aria-hidden": "true",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${crate / 90 * 100}%` } })
								}),
								crateFull && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bk-hbtn__word",
									children: "Power crate!"
								})
							]
						})]
					})]
				}),
				offer && !asking && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "bk-offer",
					onClick: () => void takeOffer(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "🎁 Double chest?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Answer a maths question to open the chest again" })]
				}),
				toast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "bk-toast",
					role: "status",
					children: toast
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["blocky"],
					watch: earnKey,
					off: trial
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: ["blocky"],
					watch: earnKey,
					off: trial
				})
			] }),
			asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: shown(asking.question),
				title: MOMENT_TITLE[asking.activity],
				note: MOMENT_LINE[asking.activity],
				spot: "blocky",
				onSubmit: (value, ms) => mark(asking, value, ms),
				onDone: (res) => finishAsk(res.correct)
			}),
			guide !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bk-cover bk-cover--soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bk-card bk-guide",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "bk-guide-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "bk-guide__count",
							children: [
								guide + 1,
								" of ",
								GUIDE.length
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "bk-guide-title",
							children: GUIDE[guide].title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: GUIDE[guide].say }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bk-card__btns",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "bk-hbtn",
									onClick: () => speak(GUIDE[guide].say, "voice/blocky/"),
									children: "Hear it"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "bk-hbtn",
									onClick: () => setGuide(null),
									children: "Skip"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "bk-hbtn bk-hbtn--main",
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
				className: "bk-cover bk-cover--soft",
				onClick: () => setHelp(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bk-card bk-help",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "bk-help-title",
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "bk-help-title",
							children: "How to play"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: HOW_TO_PLAY.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "bk-say",
							onClick: () => speak(line, "voice/blocky/"),
							"aria-label": "Hear it",
							children: "🔈"
						}), line] }, line)) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bk-card__btns",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "bk-hbtn",
								onClick: () => {
									setHelp(false);
									setGuide(0);
								},
								children: "Replay the guide"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "bk-hbtn bk-hbtn--main",
								onClick: () => setHelp(false),
								autoFocus: true,
								children: "Close"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "bk-credit",
							children: "Blocky Survivors is by Eduardo Sotero, MIT licence: github.com/dudusotero/blocky-survivors. The robots, blocks, bosses, weapons and the title music are from that game (art made with PixelLab and music with ACE-Step for it, MIT). It runs on Phaser (MIT). Games Hub added the maths moments."
						})
					]
				})
			})
		]
	});
}
var REWARD = {
	chest: "Double chest! Pick another card.",
	revive: "Second wind! Back on your feet.",
	crate: "Power crate! Pick a bonus card."
};
//#endregion
//#region src/games/blocky/BlockyPlay.tsx
/** Blocky Survivors in the hub, on the school's `blocky` server function (src/data/blocky.ts). */
function BlockyPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BlockyGame, { backend: liveBlocky });
}
//#endregion
export { BlockyPlay };

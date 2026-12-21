import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { ac as MOMENT_LINE, cc as isActivity, ic as DiscDogsError, oc as MOMENT_TITLE, rc as liveDiscDogs, sc as REWARD } from "./registry-CrLE76EO.js";
import { n as TurnPhoneCard } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { t as discdogs_default } from "./discdogs-C4qa5Bqh.js";
//#region src/games/discdogs/discs.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var DISCS = [
	{
		id: "classic",
		name: "Classic Red",
		main: "#ff5a4a",
		light: "#ffa090"
	},
	{
		id: "ocean",
		name: "Ocean Blue",
		main: "#2f8cff",
		light: "#9cd0ff"
	},
	{
		id: "lime",
		name: "Lime Zinger",
		main: "#6fd23a",
		light: "#c8f59a"
	},
	{
		id: "sunny",
		name: "Sunny Yellow",
		main: "#ffc928",
		light: "#fff0a0"
	},
	{
		id: "grape",
		name: "Grape Fizz",
		main: "#9a5cff",
		light: "#d6b8ff"
	},
	{
		id: "candy",
		name: "Candy Stripe",
		main: "#ff6fb5",
		light: "#ffffff",
		look: "stripe"
	},
	{
		id: "rainbow",
		name: "Rainbow",
		main: "#ff5a4a",
		light: "#ffffff",
		look: "rainbow"
	},
	{
		id: "gold",
		name: "Golden Glow",
		main: "#e8b54f",
		light: "#fff3b0",
		look: "glow"
	}
];
/** Discs that need a right answer (all but the Classic). */
var DISCS_TO_UNLOCK = DISCS.length - 1;
var OWNED_KEY = "zoomies-discs";
var PICKED_KEY = "zoomies-disc";
/** The discs this pupil owns (the Classic always). */
function ownedDiscs(storage) {
	let list = [];
	try {
		list = JSON.parse(storage.getItem(OWNED_KEY) ?? "[]");
	} catch {
		list = [];
	}
	const ids = new Set(DISCS.map((d) => d.id));
	return ["classic", ...Array.isArray(list) ? list.filter((v) => typeof v === "string" && ids.has(v) && v !== "classic") : []];
}
function pickedDisc(storage) {
	const id = storage.getItem(PICKED_KEY) ?? "classic";
	return ownedDiscs(storage).includes(id) ? id : "classic";
}
function ownDisc(storage, id) {
	const owned = new Set(ownedDiscs(storage));
	owned.add(id);
	owned.delete("classic");
	storage.setItem(OWNED_KEY, JSON.stringify([...owned]));
}
function pickDisc(storage, id) {
	storage.setItem(PICKED_KEY, id);
}
//#endregion
//#region src/games/discdogs/words.ts
/**
* Every fixed line Disc Dogs shows and Bella can say (docs/DISCDOGS-PLAN.md): the welcome guide, the maths set lines and
* How to play (its numbers read from shared/discdogs/config.ts). The screens use these words and voiceLines.ts builds the
* clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here
* (the question pop-up has its own Hear it).
*/
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/discdogs/";
/** The welcome guide, one card at a time (first go, and again from Goals). */
var GUIDE = [
	{
		icon: "🏁",
		title: "Score in the end zone",
		say: "Your dogs play frisbee against the cats. Catch the disc in the cats’ end zone, on the right, to score. First to 3 wins."
	},
	{
		icon: "👆",
		title: "Tap a dog to throw",
		say: "When you have the disc, you can’t run. Tap one of your dogs to throw it to them. Then you become the dog that catches it."
	},
	{
		icon: "✨",
		title: "Throw to a free dog",
		say: "Pick a dog with no cat near them. Short throws are safest. Long throws wobble, and the wind pushes them. You have 7 seconds to throw."
	},
	{
		icon: "🏃",
		title: "Run and block",
		say: "When the cats have the disc, drag anywhere to run. Get under their throw to knock it down."
	},
	{
		icon: "⚡",
		title: "Zoomies!",
		say: "Good plays fill your meter at the top. Tap it when it is full for zoomies: fast dogs and rocket throws."
	},
	{
		icon: "🧮",
		title: "Maths moments",
		say: "Score a point and a bonus question pops up. A treat before a match, a rematch and a new disc need a maths answer too. A wrong answer is fine. You see the right one and carry on."
	}
];
var GUIDE_DONE = "Let’s play!";
var SAY_VISIT_DONE = "Maths set done! Well done.";
/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
var visitLine = (answered) => `Maths: ${answered} of 5`;
var visitDone = (points) => `Maths set done! +${points} points`;
var HOW_TO_PLAY = [
	"Your dogs play ultimate frisbee against the cats. Get the disc into the cats’ end zone, on the right. First to 3, or whoever is ahead when the minute is up.",
	"Tap a dog to throw to it, and you become the dog that catches it. Hold before letting go for a faster, flatter throw. You have 7 seconds to throw.",
	"Drag anywhere to run. On a keyboard, use the arrow keys, Space to throw and Shift to switch dog.",
	"The wind box in the bottom corner shows the wind. The aim line bends to show where the disc will land.",
	"Good plays fill your meter. Tap it when it is full for zoomies: fast dogs and rocket throws. Run over a bone, a star or a squeaky duck to grab it.",
	"Win the Park Cup against five cat teams to open the City Cup at night. Win a match for a bronze paw, by 2 for silver, 3 to 0 for gold.",
	`Score a point and a bonus question pops up. A right answer gives every dog speed bones for 6 seconds at the next kickoff.`,
	"Before each cup match, a pre-match treat can start the match with Zoomies ready. A right answer turns it on.",
	"Lost a cup match? A rematch comes up once a round. A right answer lets you play that match again.",
	`Pick a disc with the Discs button. The Classic disc is free, and the other ${DISCS_TO_UNLOCK} each need one right answer.`,
	`A maths set is 5 maths moments. Finish one for 2 points, plus 1 for each right answer.`,
	"Based on Disc Dogs by BillBaggs, MIT licence. Dog and cat pictures by LuizMelo, CC0."
];
//#endregion
//#region src/games/discdogs/Goals.tsx
/**
* Disc Dogs's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
* from the server's tallies (the same numbers the achievements are counted from).
*/
var import_jsx_runtime = require_jsx_runtime();
/** The same goals as the migration (20261221195212_discdogs.sql: achievements and the trophy). */
var GOALS = [
	{
		emoji: "🥏",
		name: "First Set",
		how: "Finish your first maths set (answer 5 maths questions).",
		measure: "visits",
		goal: 1
	},
	{
		emoji: "🦴",
		name: "Good Dog",
		how: "Win 5 point bonuses.",
		measure: "bonus",
		goal: 5
	},
	{
		emoji: "🍖",
		name: "Treat Time",
		how: "Win a pre-match treat.",
		measure: "treat",
		goal: 1
	},
	{
		emoji: "🎨",
		name: "Disc Collector",
		how: "Unlock 3 new discs.",
		measure: "disc",
		goal: 3
	},
	{
		emoji: "🔁",
		name: "Never Give Up",
		how: "Win a rematch after a lost match.",
		measure: "rematch",
		goal: 1
	},
	{
		emoji: "🐕",
		name: "Top Dog",
		how: "Win 25 point bonuses.",
		measure: "bonus",
		goal: 25
	},
	{
		emoji: "☀️",
		name: "Park Days",
		how: "Play on 10 different days.",
		measure: "days",
		goal: 10
	},
	{
		emoji: "🌈",
		name: "Every Disc",
		how: "Unlock all 7 new discs.",
		measure: "disc",
		goal: 7
	},
	{
		emoji: "🥇",
		name: "Pack Leader",
		how: "Finish 25 maths sets.",
		measure: "visits",
		goal: 25
	},
	{
		emoji: "🏆",
		name: "Golden Frisbee Trophy",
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
		className: "dd-cover dd-cover--soft",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "dd-card dd-goals",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "dd-goals-title",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "dd-goals-title",
					children: "Goals"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "dd-goals__sub",
					children: "Things to do in Disc Dogs. A point bonus, a pre-match treat, a rematch and a new disc each need one maths answer."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "dd-goals__list",
					children: GOALS.map((g) => {
						const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
						const done = !!tallies && have >= g.goal;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: `dd-goal${done ? " dd-goal--done" : ""}${g.trophy ? " dd-goal--trophy" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "dd-goal__emoji",
									"aria-hidden": "true",
									children: done ? "✅" : g.emoji
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "dd-goal__words",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: g.name }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: g.how }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "dd-goal__bar",
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${have / g.goal * 100}%` } })
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "dd-goal__count",
									children: tallies ? `${have}/${g.goal}` : "…"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dd-say",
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
					className: "dd-card__btns",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "dd-hbtn",
						onClick: onGuide,
						children: "Replay the guide"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "dd-hbtn dd-hbtn--main",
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
//#region src/games/discdogs/DiscDogsGame.tsx
/** The painted home card behind "Opening Disc Dogs…" (docs/discdogs-art/config.json), if it's painted yet. */
var COVER = Object.values([discdogs_default])[0] ?? null;
/** The game's own page (public/discdogs/). */
var FRAME_URL = `./discdogs/index.html`;
/** Every key the game keeps in localStorage starts with this. */
var PREFIX = "zoomies";
/** The longest wait between saves while the game keeps changing its save. */
var SAVE_GAP_MS = 2e4;
/** The game's cup screens, where the hub's buttons show. */
var CUP_SCREENS = [
	"title",
	"table",
	"matchup",
	"champions",
	"final"
];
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
/** A little drawn disc for the picker (the game draws the same designs in pixels). */
function DiscPicture({ disc, size = 46 }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: size,
		height: size * .6,
		viewBox: "0 0 40 24",
		"aria-hidden": "true",
		className: disc.look === "glow" ? "dd-disc--glow" : void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "20",
				cy: "14",
				rx: "18",
				ry: "8",
				fill: "#000",
				opacity: "0.25"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "20",
				cy: "12",
				rx: "18",
				ry: "8",
				fill: disc.main
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "20",
				cy: "11",
				rx: "12",
				ry: "4.5",
				fill: "none",
				stroke: disc.light,
				strokeWidth: "1.5",
				opacity: "0.8"
			}),
			disc.look === "rainbow" && [
				"#ff5a4a",
				"#ffa83a",
				"#ffe14a",
				"#6fd23a",
				"#2f8cff",
				"#9a5cff"
			].map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: 9 + i * 4,
				y: "9",
				width: "4",
				height: "3",
				fill: c
			}, c)),
			disc.look === "stripe" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M8 11 h6 M17 11 h6 M26 11 h6",
				stroke: disc.light,
				strokeWidth: "2.5"
			}),
			!disc.look && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "14",
				y: "9",
				width: "12",
				height: "2",
				rx: "1",
				fill: disc.light
			}),
			disc.look === "glow" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "14",
				y: "9",
				width: "12",
				height: "2",
				rx: "1",
				fill: disc.light
			})
		]
	});
}
/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
function DiscDogsGame({ backend, trial = false }) {
	const [status, setStatus] = (0, import_react.useState)({ kind: "loading" });
	const [asking, setAsking] = (0, import_react.useState)(null);
	const [answered, setAnswered] = (0, import_react.useState)(0);
	const [toast, setToast] = (0, import_react.useState)(null);
	const [guide, setGuide] = (0, import_react.useState)(null);
	const [goals, setGoals] = (0, import_react.useState)(false);
	const [discs, setDiscs] = (0, import_react.useState)(false);
	const [discTick, setDiscTick] = (0, import_react.useState)(0);
	const [gameUp, setGameUp] = (0, import_react.useState)(false);
	const [screen, setScreen] = (0, import_react.useState)("title");
	const [treatOpen, setTreatOpen] = (0, import_react.useState)(false);
	const [rematchId, setRematchId] = (0, import_react.useState)(null);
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
				why: e instanceof DiscDogsError ? e.message : "Disc Dogs couldn’t be reached. Check the internet and try again."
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
			dd: 1,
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
			flash(e instanceof DiscDogsError ? e.message : "Disc Dogs couldn’t get a question. Try again in a moment.");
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
			if (e instanceof DiscDogsError && e.code === "ended") visit.current = null;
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
			if (!m || m.dd !== 1) return;
			if (m.type === "ready") setGameUp(true);
			else if (m.type === "dirty") saveSoon();
			else if (m.type === "screen" && typeof m.screen === "string") {
				setScreen(m.screen);
				setTreatOpen(m.screen === "matchup");
			} else if (m.type === "sound") setSoundOn(m.on === true);
			else if (m.type === "ask" && typeof m.id === "number" && isActivity(m.kind)) {
				const id = m.id;
				if (m.kind === "rematch") setRematchId(id);
				else ask(m.kind).then((right) => post({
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
	const takeTreat = () => {
		setTreatOpen(false);
		ask("treat").then((right) => {
			if (right) post({ type: "treat" });
		});
	};
	const answerRematch = (want) => {
		const id = rematchId;
		setRematchId(null);
		if (id === null) return;
		if (!want) post({
			type: "answer",
			id,
			right: false
		});
		else ask("rematch").then((right) => post({
			type: "answer",
			id,
			right
		}));
	};
	const chooseDisc = (id) => {
		pickDisc(window.localStorage, id);
		post({ type: "disc" });
		setDiscTick((t) => t + 1);
		saveSoon();
	};
	const unlockDisc = (id) => {
		setDiscs(false);
		ask("disc").then((right) => {
			if (right) {
				ownDisc(window.localStorage, id);
				chooseDisc(id);
			}
			setDiscs(true);
		});
	};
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
	const covered = guide !== null || goals || discs;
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
	const onCupScreen = CUP_SCREENS.includes(screen);
	const owned = discs ? ownedDiscs(window.localStorage) : [];
	const picked = discs ? pickedDisc(window.localStorage) : "classic";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "dd-window",
		children: [
			ready && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
				ref: frame,
				className: "dd-frame",
				title: "Disc Dogs",
				src: FRAME_URL,
				allow: "autoplay; fullscreen"
			}),
			ready && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TurnPhoneCard, {
				want: "landscape",
				game: "discdogs"
			}),
			(!ready || !gameUp) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "dd-cover dd-cover--painted",
				style: COVER ? { backgroundImage: `url(${COVER})` } : void 0,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dd-card",
					role: "status",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "dd-logo",
							children: "Disc Dogs"
						}),
						(status.kind === "loading" || ready && !gameUp) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "The dogs are warming up. Grab your frisbee!" }),
						(status.kind === "loading" || ready && !gameUp) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "dd-wait",
							children: "Opening Disc Dogs…"
						}),
						status.kind === "off" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Your teacher has turned Disc Dogs off for now." }),
						status.kind === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: status.why }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dd-hbtn dd-hbtn--main",
							onClick: () => void load(),
							children: "Try again"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							className: "dd-hbtn",
							href: "#/",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "⌂"
							}), " Back to the hub"]
						})
					]
				})
			}),
			ready && gameUp && onCupScreen && !asking && !covered && rematchId === null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "dd-visit",
				"aria-label": visitLine(answered),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "dd-visit__words",
					children: visitLine(answered)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "dd-dots",
					"aria-hidden": "true",
					children: Array.from({ length: 5 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: i < answered ? "dd-dot dd-dot--on" : "dd-dot" }, i))
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-hubbtns",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						className: "dd-hbtn",
						href: "#/",
						"aria-label": "Back to the hub",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "⌂"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "dd-hbtn__word",
							children: "Hub"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "dd-hbtn",
						onClick: () => setGuide(0),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "❓"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "dd-hbtn__word",
							children: "How to play"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "dd-hbtn",
						onClick: () => setDiscs(true),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "🥏"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "dd-hbtn__word",
							children: "Discs"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "dd-hbtn",
						onClick: () => setGoals(true),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "🎯"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "dd-hbtn__word",
							children: "Goals"
						})]
					})
				]
			})] }),
			ready && gameUp && screen === "matchup" && treatOpen && !asking && !covered && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-treat",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "double-offer",
					onClick: takeTreat,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "🍖"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Pre-match treat!", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Answer a maths question to start with Zoomies ready" })] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "dd-treat__or",
					children: "or tap the field to just play"
				})]
			}),
			rematchId !== null && !asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "dd-cover dd-cover--soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dd-card dd-rematch",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "dd-rematch-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "dd-rematch-title",
							children: "So close!"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Answer a maths question to play that match again. The loss is forgotten." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "double-offer",
							onClick: () => answerRematch(true),
							autoFocus: true,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "🔁"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Rematch!", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "One maths question" })] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "dd-card__btns dd-card__btns--centre",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dd-hbtn double-skip",
								onClick: () => answerRematch(false),
								children: "No thanks"
							})
						})
					]
				})
			}),
			ready && earnKey !== null && !asking && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "dd-earn",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["discdogs"],
					watch: earnKey,
					off: trial
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: ["discdogs"],
					watch: earnKey,
					off: trial
				})]
			}),
			toast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "dd-toast",
				role: "status",
				children: toast
			}),
			asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: shown(asking.question),
				title: MOMENT_TITLE[asking.activity],
				note: MOMENT_LINE[asking.activity],
				spot: "discdogs",
				onSubmit: (value, ms) => mark(asking, value, ms),
				onDone: (res) => finishAsk(res.correct)
			}),
			discs && !asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "dd-cover dd-cover--soft",
				onClick: () => setDiscs(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dd-card dd-discs",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "dd-discs-title",
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "dd-discs-title",
							children: "Discs"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "dd-goals__sub",
							children: "Pick the disc your dogs throw. Each new disc needs one right maths answer."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "dd-discs__list",
							children: DISCS.map((d) => {
								const have = owned.includes(d.id);
								const on = picked === d.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: `dd-discs__item${on ? " dd-discs__item--on" : ""}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscPicture, { disc: d }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: d.name }),
										on ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "dd-discs__using",
											children: "Using ✓"
										}) : have ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "dd-hbtn",
											onClick: () => chooseDisc(d.id),
											children: "Use"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "dd-hbtn dd-hbtn--main",
											onClick: () => unlockDisc(d.id),
											children: "🔒 Unlock"
										})
									]
								}, d.id);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "dd-card__btns",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dd-hbtn dd-hbtn--main",
								onClick: () => setDiscs(false),
								autoFocus: true,
								children: "Close"
							})
						})
					]
				})
			}),
			guide !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "dd-cover dd-cover--soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "dd-card dd-guide",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "dd-guide-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "dd-guide__count",
							children: [
								guide + 1,
								" of ",
								GUIDE.length
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "dd-guide__icon",
							"aria-hidden": "true",
							children: GUIDE[guide].icon
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "dd-guide-title",
							children: GUIDE[guide].title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: GUIDE[guide].say }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "dd-card__btns",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dd-hbtn",
									onClick: () => speak(GUIDE[guide].say, "voice/discdogs/"),
									children: "Hear it"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dd-hbtn",
									onClick: () => setGuide(null),
									children: "Skip"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dd-hbtn dd-hbtn--main",
									onClick: guideNext,
									autoFocus: true,
									children: guide >= GUIDE.length - 1 ? "Let’s play!" : "Next"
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
//#region src/games/discdogs/DiscDogsPlay.tsx
/** Disc Dogs in the hub, on the school's `discdogs` server function (src/data/discdogs.ts). */
function DiscDogsPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscDogsGame, { backend: liveDiscDogs });
}
//#endregion
export { DiscDogsPlay };

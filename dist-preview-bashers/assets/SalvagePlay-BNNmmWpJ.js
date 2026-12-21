const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./start-CnEkkjqC.js","./audio-ZrG5zczU.js","./preload-helper-u78yZ8EC.js","./observable.pure-BWIYtjZV.js","./math.vector.pure-DS8aX5Sb.js","./performanceConfigurator-DEFZAeu7.js","./engineStore-BX_QCK5a.js","./math.scalar.functions-Yqr9y4m2.js","./rolldown-runtime-Bk_YeHJf.js","./typeStore-Dj0SBy6w.js","./math.color.pure-qvkFKpFQ.js","./animation.pure-Dw_tq9KX.js","./decorators.serialization-3k3vGl4R.js","./decorators-Dnd3Vmqw.js","./devTools-CGEJIhrn.js","./node-C8WEhJ9n.js","./math.size-DipjcOjW.js","./webRequest-CoEiEhmJ.js","./domManagement-Dpdt2ChI.js","./precisionDate-Bh0g6gtZ.js","./logger-BcrUU1RW.js","./tools.pure-BYA49613.js","./tools.functions-3mwZLfbs.js","./halfFloat-ZPnvq6QW.js","./guid-y4FfV73h.js","./smartArray-BCwDpu76.js","./scene.pure-DeIhBLAQ.js","./lightConstants-D7RlOZVD.js","./math.frustum-VqsSN9M-.js","./buffer.pure-CSTEGYmM.js","./thinEngine.pure-CvynmrDi.js","./abstractEngine.pure-BnoX2oRG.js","./shaderStore-CeBEoMrR.js","./internalTexture-Dnw3RMam.js","./math.plane-BRqcnV-S.js","./renderingManager-G8nDMe7R.js","./sceneComponent-BGNG33YR.js","./pointerEvents-zh44lnSN.js","./keyboardEvents-krnh_uvT.js","./deviceInputEvents-unLtJFLL.js","./webAudioParameterComponent-m3KCufD0.js","./spatialWebAudioUpdaterComponent-Cdmu89eC.js","./audioEngineV2-F2Jgisko.js","./baseTexture.pure-C35MnI6q.js","./texture.pure-DP8fIk2b.js","./compatibilityOptions-Cf3WuxrY.js","./drawWrapper-DnTG6ogk.js","./effectRenderer.pure-sbq3Q8s_.js","./math.viewport-1tvuc1Mk.js","./postProcess.pure-C7UssZXw.js","./renderTargetTexture.pure-lQvH_CgE.js","./brdfTextureTools-Ka7XA9dR.js","./material.pure-Drxifhni.js","./pushMaterial-C0BFCzLv.js","./imageProcessing-DAmwn9a5.js","./materialHelper.geometryrendering-D_7r62Bk.js","./material.detailMapConfiguration-nyiwXAWO.js","./math.axis-BGTMoDqG.js","./sphericalPolynomial.pure-DSe3pvSt.js","./cubemapToSphericalPolynomial-BewUFq2g.js","./standardMaterial.pure-DFWYKAN1.js","./mesh.pure-C34y_Lqc.js","./thinInstanceMesh.pure-FxfKFUB6.js","./clipPlaneFragment-DBn5RULk.js","./sceneUboDeclaration-sJbbZJcw.js","./objectIdFunctions-5FnAcu1K.js","./helperFunctions-BLDBxCr9.js","./reflectionFunction-CTo2X7ek.js","./bumpFragment-C410fPcm.js","./pbrIBLFunctions-DF16vDpW.js","./pbrBRDFFunctions-DbcETpY_.js","./openpbrTransmissionLayerData-CnSk09Ur.js","./light-B0wfD6-M.js","./shaderMaterial.pure-CP_uqZPM.js","./spotLight.pure-CgRET6d8.js","./start-tSrc6THZ.css"])))=>i.map(i=>d[i]);
import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { At as RECHARGE_AMOUNT, Dt as APPRAISE_BONUS, Et as SalvageError, Ot as MOMENT_LINE, Tt as liveSalvage, jt as RECHARGE_BELOW, kt as MOMENT_TITLE } from "./registry-CrLE76EO.js";
import { t as __vitePreload } from "./preload-helper-u78yZ8EC.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
//#region src/games/salvage/words.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Every fixed line Deep Salvage shows and Bella can say (docs/SALVAGE-PLAN.md): the welcome guide, the trip lines and
* How to play (its numbers read from shared/salvage/config.ts). The screens use these words and voiceLines.ts builds the
* clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here
* (the question pop-up has its own Hear it).
*/
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/salvage/";
/** The welcome guide, one card at a time (first go, and again from How to play). */
var GUIDE = [
	{
		title: "Welcome to Deep Salvage!",
		say: "Welcome to Deep Salvage! Dive for treasure in your little yellow submarine."
	},
	{
		title: "Steer and grab",
		say: "Steer the submarine with the arrow keys, the mouse or your finger. Use the arm to grab crates from the sea floor."
	},
	{
		title: "Sonar and the ship",
		say: "Ping the sonar to find wrecks. Take your cargo back to the ship to sell it, then buy upgrades to dive deeper."
	},
	{
		title: "Maths moments",
		say: "Upgrades, appraisals, the emergency winch and recharging each need a maths answer. A wrong answer is fine. You see the right one and carry on."
	}
];
var GUIDE_DONE = "Dive, dive, dive!";
var SAY_VISIT_DONE = "Maths set done! Well done.";
/** The maths set line beside the buttons (a "trip" on the server and the teacher's pages). */
var visitLine = (answered) => `Maths: ${answered} of 5`;
var visitDone = (points) => `Maths set done! +${points} points`;
var HOW_TO_PLAY = [
	"Steer the submarine with the arrow keys or W, A, S and D, or drag on a screen. Dive down the reef and into the trench.",
	"Ping the sonar to find wrecks. Grab crates and treasure with the arm and keep them in the hold.",
	"Your battery and hull run down as you dive. Watch the gauges, and head back to the ship before they run out.",
	"Dock at the ship to sell your cargo for credits. Then upgrade the hull, battery, lights, sonar, arm and hold to dive deeper.",
	"Find the six wrecks and read their logbook pages. At the very bottom, light the lantern of the old station.",
	"Upgrades need a right answer in the workshop. A wrong answer keeps your credits, and you can try again with a new question.",
	`When you dock with a haul, an appraisal: a right answer makes the haul pay ${Math.round(APPRAISE_BONUS * 100)}% more.`,
	"If the power runs out or the hull gives out, the emergency winch: a right answer keeps your finds safe in the basket. A wrong answer lets them slip out and lie where you found them.",
	`When the battery is under ${Math.round(RECHARGE_BELOW * 100)}%, a Recharge button shows once a dive: a right answer gives ${Math.round(RECHARGE_AMOUNT * 100)}% battery back.`,
	`A maths set is 5 maths moments. Finish one for 2 points, plus 1 for each right answer.`,
	"Based on Deep Salvage by Brombach Technologies (oryn.dev), MIT licence."
];
//#endregion
//#region src/games/salvage/Goals.tsx
/**
* Deep Salvage's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
* from the server's tallies (the same numbers the achievements are counted from). 
*/
var import_jsx_runtime = require_jsx_runtime();
/** The same goals as the migration (20261220161837_salvage.sql: achievements and the trophy). */
var GOALS = [
	{
		emoji: "🤿",
		name: "First Salvage",
		how: "Finish your first trip (answer 5 maths questions).",
		measure: "visits",
		goal: 1
	},
	{
		emoji: "🔧",
		name: "Mechanic",
		how: "Fit 5 upgrades in the workshop.",
		measure: "upgrade",
		goal: 5
	},
	{
		emoji: "🔍",
		name: "Sharp Eye",
		how: "Win 10 appraisals.",
		measure: "appraise",
		goal: 10
	},
	{
		emoji: "⚓",
		name: "Saved by the Winch",
		how: "Winch your finds up safely 3 times.",
		measure: "winch",
		goal: 3
	},
	{
		emoji: "🔋",
		name: "Full Charge",
		how: "Recharge the battery 10 times.",
		measure: "recharge",
		goal: 10
	},
	{
		emoji: "🌊",
		name: "Sea Days",
		how: "Dive on 10 different days.",
		measure: "days",
		goal: 10
	},
	{
		emoji: "🛠️",
		name: "Master Mechanic",
		how: "Fit 18 upgrades.",
		measure: "upgrade",
		goal: 18
	},
	{
		emoji: "🐙",
		name: "Deep Diver",
		how: "Finish 25 trips.",
		measure: "visits",
		goal: 25
	},
	{
		emoji: "🏆",
		name: "Golden Helmet Trophy",
		how: "Take a trip on 20 different days.",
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
		className: "sv-cover sv-cover--soft",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "sv-card sv-goals",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "sv-goals-title",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "sv-goals-title",
					children: "Goals"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "sv-goals__sub",
					children: "Things to do in Deep Salvage. Upgrades, appraisals, the emergency winch and recharging each need one maths answer."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "sv-goals__list",
					children: GOALS.map((g) => {
						const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
						const done = !!tallies && have >= g.goal;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: `sv-goal${done ? " sv-goal--done" : ""}${g.trophy ? " sv-goal--trophy" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "sv-goal__emoji",
									"aria-hidden": "true",
									children: done ? "✅" : g.emoji
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "sv-goal__words",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: g.name }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: g.how }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "sv-goal__bar",
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${have / g.goal * 100}%` } })
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "sv-goal__count",
									children: tallies ? `${have}/${g.goal}` : "…"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "sv-say",
									onClick: () => speak(`${g.name}. ${g.how}`, VOICE_FOLDER),
									"aria-label": `Hear: ${g.name}`,
									children: "🔈"
								})
							]
						}, g.name);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "sv-card__btns",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "sv-hbtn sv-hbtn--main",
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
//#region src/games/salvage/HubButtons.tsx
/**
* Deep Salvage fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to the
* hub, How to play and the sound switch sit on the game instead (top left, shown on the ship and the pause screen; the sea has its own music).
*/
function HubButtons({ onHelp, onGoals, onBack }) {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "sv-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "sv-hbtn",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sv-hbtn__word",
					children: "Hub"
				})]
			}),
			onBack && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "sv-hbtn",
				onClick: onBack,
				"aria-label": "Back to the ship",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⚓"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sv-hbtn__word",
					"aria-hidden": "true",
					children: "Ship"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "sv-hbtn",
				onClick: onGoals,
				"aria-label": "Goals",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "🏆"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sv-hbtn__word",
					"aria-hidden": "true",
					children: "Goals"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "sv-hbtn",
				onClick: onHelp,
				"aria-label": "How to play",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: "sv-hbtn__icon",
					children: "?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sv-hbtn__word",
					"aria-hidden": "true",
					children: "How to play"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "sv-hbtn",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sv-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "sv-hbtn" })
		]
	});
}
//#endregion
//#region src/games/salvage/SalvageGame.tsx
/**
* Deep Salvage (docs/SALVAGE-PLAN.md): the whole game screen. The sea (./sea, Brombach Technologies' MIT Deep Salvage on
* Babylon.js, same world, rules, sounds and screens) runs on a full-window canvas. At each maths moment (fitting an
* upgrade, the appraisal when docking with a haul, the emergency winch, a recharge) the sea waits and asks here, and the
* shared question pop-up shows the next question of the trip, which the server made from the pupil's own focus and marks
* (way A). A right answer gives the reward; a wrong one shows the right answer and the game carries on without it.
*/
/** The painted home card behind "Opening Deep Salvage…" (docs/salvage-art/config.json), if it's painted yet. */
var COVER = Object.values([])[0] ?? null;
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
function rewardLine(activity) {
	switch (activity) {
		case "upgrade": return "Fitted! Your sub is better.";
		case "appraise": return `Great eye! The haul pays ${Math.round(APPRAISE_BONUS * 100)}% more.`;
		case "winch": return "Winched up safe, finds and all!";
		case "recharge": return `Battery +${Math.round(RECHARGE_AMOUNT * 100)}%!`;
	}
}
/** The saved game is kept as text in the stash ({ text }); anything odd starts fresh. */
function readSaved(stash) {
	const text = stash?.text;
	if (typeof text !== "string" || !text) return null;
	try {
		const v = JSON.parse(text);
		return v && typeof v === "object" ? v : null;
	} catch {
		return null;
	}
}
/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
function SalvageGame({ backend, trial = false }) {
	const [status, setStatus] = (0, import_react.useState)({ kind: "loading" });
	const [asking, setAsking] = (0, import_react.useState)(null);
	const [answered, setAnswered] = (0, import_react.useState)(0);
	const [toast, setToast] = (0, import_react.useState)(null);
	const [guide, setGuide] = (0, import_react.useState)(null);
	const [help, setHelp] = (0, import_react.useState)(false);
	const [goals, setGoals] = (0, import_react.useState)(false);
	const [seaState, setSeaState] = (0, import_react.useState)("starting");
	const [earnKey, setEarnKey] = (0, import_react.useState)(null);
	const marked = (0, import_react.useRef)(false);
	const { soundOn, setSoundOn } = useSound();
	const soundNow = (0, import_react.useRef)(soundOn);
	soundNow.current = soundOn;
	const box = (0, import_react.useRef)(null);
	const ui = (0, import_react.useRef)(null);
	const sea = (0, import_react.useRef)(null);
	const visit = (0, import_react.useRef)(null);
	const resolver = (0, import_react.useRef)(null);
	const version = (0, import_react.useRef)(0);
	const saving = (0, import_react.useRef)(Promise.resolve());
	const loadTallies = (0, import_react.useCallback)(async () => (await backend.load()).tallies ?? null, [backend]);
	const load = (0, import_react.useCallback)(async () => {
		setStatus({ kind: "loading" });
		try {
			const data = await backend.load();
			if (!data.enabled) return setStatus({ kind: "off" });
			version.current = data.version;
			visit.current = data.visit;
			setAnswered(data.visit?.answered ?? 0);
			setStatus({
				kind: "ready",
				data
			});
			if (!data.stash && data.tallies.visits === 0) setGuide(0);
		} catch (e) {
			setStatus({
				kind: "failed",
				why: e instanceof SalvageError ? e.message : "Deep Salvage couldn’t be reached. Check the internet and try again."
			});
		}
	}, [backend]);
	(0, import_react.useEffect)(() => void load(), [load]);
	const flash = (0, import_react.useCallback)((text) => {
		setToast(text);
		window.setTimeout(() => setToast((t) => t === text ? null : t), 3500);
	}, []);
	const store = (0, import_react.useCallback)((data) => {
		let text;
		try {
			text = JSON.stringify(data);
		} catch {
			return;
		}
		saving.current = saving.current.then(async () => {
			for (let tries = 0; tries < 2; tries++) try {
				const r = await backend.save(version.current, { text });
				version.current = r.version;
				if (r.ok) return;
			} catch {
				return;
			}
		});
	}, [backend]);
	const ask = (0, import_react.useCallback)(async (activity) => {
		let v = visit.current;
		try {
			if (!v || v.answered >= v.questions.length) {
				v = await backend.start();
				visit.current = v;
				setAnswered(v.answered);
			}
		} catch (e) {
			flash(e instanceof SalvageError ? e.message : "Deep Salvage couldn’t get a question. Try again in a moment.");
			return false;
		}
		const question = v.questions[v.answered];
		if (!question) return false;
		return new Promise((resolve) => {
			resolver.current = resolve;
			setAsking({
				activity,
				seed: v.seed,
				question
			});
		});
	}, [backend, flash]);
	(0, import_react.useEffect)(() => () => stopSpeaking(), []);
	function finishAsk(right) {
		const resolve = resolver.current;
		resolver.current = null;
		setAsking(null);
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
				if (soundNow.current) speak(SAY_VISIT_DONE, VOICE_FOLDER);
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
			if (e instanceof SalvageError && e.code === "ended") visit.current = null;
			return {
				correct: false,
				fact: "",
				boxBefore: 0,
				boxAfter: 0
			};
		}
	}
	const askRef = (0, import_react.useRef)(ask);
	askRef.current = ask;
	const ready = status.kind === "ready";
	const saved = ready ? readSaved(status.data.stash) : null;
	const savedRef = (0, import_react.useRef)(saved);
	savedRef.current = saved;
	(0, import_react.useEffect)(() => {
		if (!ready || !box.current || !ui.current) return;
		let gone = false;
		const hooks = {
			saved: savedRef.current,
			store,
			ask: (moment) => askRef.current(moment),
			state: (s) => setSeaState(s),
			toggleSound: () => {
				const on = !soundNow.current;
				setSoundOn(on);
				return on;
			},
			soundOn: soundNow.current,
			appraiseBonus: APPRAISE_BONUS,
			rechargeAmount: RECHARGE_AMOUNT,
			rechargeBelow: RECHARGE_BELOW
		};
		__vitePreload(async () => {
			const { startSea } = await import("./start-CnEkkjqC.js");
			return { startSea };
		}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75]), import.meta.url).then(({ startSea }) => gone ? null : startSea(box.current, ui.current, hooks, () => gone)).then((s) => {
			if (!s) return;
			if (gone) s.stop();
			else sea.current = s;
		}).catch((e) => {
			console.error(e);
			if (!gone) setSeaState("failed");
		});
		return () => {
			gone = true;
			sea.current?.stop();
			sea.current = null;
		};
	}, [
		ready,
		store,
		setSoundOn
	]);
	(0, import_react.useEffect)(() => sea.current?.setVolume(soundOn ? 1 : 0), [soundOn]);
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
	const showButtons = ready && (seaState === "ship" || seaState === "menu" || seaState === "ending" || seaState === "starting") && !asking;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "sv-window",
		children: [
			ready && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sv-sea",
				ref: box,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					ref: ui,
					className: "sv-sea__ui"
				})
			}),
			(status.kind !== "ready" || seaState === "starting" || seaState === "failed") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sv-cover sv-cover--painted",
				style: COVER ? { backgroundImage: `url(${COVER})` } : void 0,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sv-card",
					role: "status",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "sv-logo",
							children: "Deep Salvage"
						}),
						(status.kind === "loading" || ready && seaState === "starting") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Deep below the waves lie old wrecks full of treasure. Time to dive." }),
						(status.kind === "loading" || ready && seaState === "starting") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "sv-wait",
							children: "Opening Deep Salvage…"
						}),
						status.kind === "off" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Your teacher has turned Deep Salvage off for now." }),
						status.kind === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: status.why }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "sv-hbtn sv-hbtn--main",
							onClick: () => void load(),
							children: "Try again"
						})] }),
						ready && seaState === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "This device couldn’t start the 3D sea. Try another browser, or a newer device." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							className: "sv-hbtn",
							href: "#/",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "⌂"
							}), " Back to the hub"]
						})
					]
				})
			}),
			showButtons && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sv-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {
					onHelp: () => setHelp(true),
					onGoals: () => setGoals(true),
					onBack: null
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "sv-visit",
					"aria-label": visitLine(answered),
					children: [visitLine(answered), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sv-dots",
						"aria-hidden": "true",
						children: Array.from({ length: 5 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: i < answered ? "sv-dot sv-dot--on" : "sv-dot" }, i))
					})]
				})]
			}),
			ready && earnKey !== null && !asking && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sv-earn",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["salvage"],
					watch: earnKey,
					off: trial
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: ["salvage"],
					watch: earnKey
				})]
			}),
			toast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sv-toast",
				role: "status",
				children: toast
			}),
			asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: shown(asking.question),
				title: MOMENT_TITLE[asking.activity],
				note: MOMENT_LINE[asking.activity],
				spot: "salvage",
				onSubmit: (value, ms) => mark(asking, value, ms),
				onDone: (res) => finishAsk(res.correct)
			}),
			guide !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sv-cover sv-cover--soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sv-card sv-guide",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "sv-guide-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "sv-guide__count",
							children: [
								guide + 1,
								" of ",
								GUIDE.length
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "sv-guide-title",
							children: GUIDE[guide].title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: GUIDE[guide].say }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "sv-card__btns",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "sv-hbtn",
									onClick: () => speak(GUIDE[guide].say, "voice/salvage/"),
									children: "Hear it"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "sv-hbtn",
									onClick: () => setGuide(null),
									children: "Skip"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "sv-hbtn sv-hbtn--main",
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
				className: "sv-cover sv-cover--soft",
				onClick: () => setHelp(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sv-card sv-help",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "sv-help-title",
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "sv-help-title",
							children: "How to play"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: HOW_TO_PLAY.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, line)) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "sv-card__btns",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "sv-hbtn",
								onClick: () => {
									setHelp(false);
									setGuide(0);
								},
								children: "Replay the guide"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "sv-hbtn sv-hbtn--main",
								onClick: () => setHelp(false),
								autoFocus: true,
								children: "Close"
							})]
						})
					]
				})
			})
		]
	});
}
//#endregion
//#region src/games/salvage/SalvagePlay.tsx
/** Deep Salvage in the hub, on the school's `salvage` server function (src/data/salvage.ts). */
function SalvagePlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SalvageGame, { backend: liveSalvage });
}
//#endregion
export { SalvagePlay };

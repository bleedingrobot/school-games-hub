import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { Do as liveHearthlight, Oo as HearthlightError, ko as isActivity } from "./registry-CrLE76EO.js";
import { a as stopSpeaking, i as speak } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
//#region src/games/hearthlight/words.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Hearthlight solo's own words (docs/HEARTHLIGHT-PLAN.md): How to play, the pop-up titles at each maths moment and the
* lantern lines. The fixed lines are read aloud by Bella (public/voice/hearthlight, voiceLines.ts).
*/
var VOICE_FOLDER = "hearthlight";
var HOW_TO_PLAY = [
	"You have moved into a little cottage in Marigold Cove. Farm, fish, forage, make friends and help the town grow.",
	"On a laptop, walk with the arrow keys or W A S D. Press E to talk, open and use things. Press Escape for the menu.",
	"On an iPad, drag on the left side to walk, and tap the buttons on the right.",
	"Pay with maths! When you buy something at a shop, answer a question to pay for it.",
	"Open a chest with maths. A right answer finds half as much treasure again.",
	"Fund a town project by counting out the coins with a maths question.",
	"Every new morning starts with three maths questions. Each right one earns 15 coins.",
	`Eight questions light a lantern. A lantern earns 2 points, plus 1 for each right answer.`,
	"Your game saves by itself, so you can carry on next time on any device."
];
/** The pop-up's title and note at each maths moment. */
var MOMENT = {
	shop: {
		title: "Pay with maths!",
		note: "Answer to buy it.",
		right: "Paid! It’s yours."
	},
	chest: {
		title: "Open it with maths!",
		note: "Right, and you find extra treasure.",
		right: "Extra treasure!"
	},
	project: {
		title: "Count it out!",
		note: "Answer to fund the town project.",
		right: "Funded!"
	},
	morning: {
		title: "Morning maths",
		note: "Right answers earn 15 coins each.",
		right: "+15 coins!"
	}
};
var SAY_LANTERN_DONE = "You lit a lantern! Well done.";
var lanternLine = (answered) => `Lantern: ${answered} of 8 questions`;
var lanternDone = (points) => `🏮 Lantern lit! +${points} points`;
//#endregion
//#region src/games/hearthlight/HearthlightGame.tsx
/**
* Hearthlight solo (docs/HEARTHLIGHT-PLAN.md): the game page. Hearthlight itself (public/hearthlight, MIT, by the
* Hearthlight authors) runs unchanged in a full-window frame, in its hub `solo` mode. When it reaches a maths moment
* (a shop buy, a chest, a town project, a new morning) it asks this page (`{hl:'ask', id, kind}`), waiting paused; this page
* shows the shared question pop-up, marks the answer on the `hearthlight` server (way A) and answers `{hl:'asked', id, right}`.
*
* The game keeps its save in its own localStorage key; this page owns it: the pupil's server copy goes in before the frame
* loads (or the key is cleared, so a shared iPad never shows another pupil's cove), and it is sent back whenever it changes.
*/
var import_jsx_runtime = require_jsx_runtime();
/** The game's own save key (public/hearthlight/src/state.js). */
var SAVE_KEY = "hearthlight.save.v1";
/** How often a changed save goes to the server. */
var SAVE_EVERY_MS = 15e3;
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
/** The game's address: its page with `{ solo: true }` in the hash (public/hearthlight/config.js). */
function soloPage() {
	return `./hearthlight/index.html#${btoa(JSON.stringify({ solo: true })).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`;
}
function readSave() {
	try {
		return localStorage.getItem(SAVE_KEY);
	} catch {
		return null;
	}
}
function HearthlightGame({ backend, trial = false }) {
	const [status, setStatus] = (0, import_react.useState)({ kind: "loading" });
	const [asking, setAsking] = (0, import_react.useState)(null);
	const [answered, setAnswered] = (0, import_react.useState)(0);
	const [toast, setToast] = (0, import_react.useState)(null);
	const [help, setHelp] = (0, import_react.useState)(false);
	const [earnKey, setEarnKey] = (0, import_react.useState)(null);
	const { soundOn } = useSound();
	const frame = (0, import_react.useRef)(null);
	const kept = (0, import_react.useRef)(null);
	const sending = (0, import_react.useRef)(false);
	const marked = (0, import_react.useRef)(false);
	const lastRight = (0, import_react.useRef)(null);
	const load = (0, import_react.useCallback)(async () => {
		setStatus({ kind: "loading" });
		try {
			const data = await backend.load();
			if (!data.enabled) return setStatus({ kind: "off" });
			try {
				if (data.save) localStorage.setItem(SAVE_KEY, data.save);
				else localStorage.removeItem(SAVE_KEY);
			} catch {}
			kept.current = data.save;
			setAnswered(data.lantern?.answered ?? 0);
			setStatus({
				kind: "ready",
				data
			});
		} catch (e) {
			setStatus({
				kind: "failed",
				why: e instanceof HearthlightError ? e.message : "Hearthlight couldn’t be reached. Check the internet and try again."
			});
		}
	}, [backend]);
	(0, import_react.useEffect)(() => void load(), [load]);
	const flash = (0, import_react.useCallback)((text) => {
		setToast(text);
		window.setTimeout(() => setToast((t) => t === text ? null : t), 3500);
	}, []);
	const upload = (0, import_react.useCallback)(async () => {
		const text = readSave();
		if (!text || text === kept.current || sending.current) return;
		sending.current = true;
		try {
			await backend.save(text);
			kept.current = text;
		} catch {} finally {
			sending.current = false;
		}
	}, [backend]);
	const ready = status.kind === "ready";
	(0, import_react.useEffect)(() => {
		if (!ready) return;
		const tick = window.setInterval(() => void upload(), SAVE_EVERY_MS);
		const away = () => {
			(frame.current?.contentWindow)?.game?.saveBeforeLeaving?.();
			upload();
		};
		const hidden = () => {
			if (document.visibilityState === "hidden") away();
		};
		window.addEventListener("pagehide", away);
		document.addEventListener("visibilitychange", hidden);
		return () => {
			window.clearInterval(tick);
			window.removeEventListener("pagehide", away);
			document.removeEventListener("visibilitychange", hidden);
			upload();
		};
	}, [ready, upload]);
	const reply = (0, import_react.useCallback)((id, right) => {
		frame.current?.contentWindow?.postMessage({
			hl: "asked",
			id,
			right
		}, window.location.origin);
		frame.current?.focus();
	}, []);
	(0, import_react.useEffect)(() => {
		if (!ready) return;
		const on = (e) => {
			if (e.source !== frame.current?.contentWindow || e.origin !== window.location.origin) return;
			const m = e.data;
			if (m?.hl === "ready") {
				frame.current?.focus();
				return;
			}
			if (m?.hl !== "ask" || typeof m.id !== "string" || !isActivity(m.kind)) return;
			const id = m.id, kind = m.kind;
			backend.ask(kind).then((a) => setAsking({
				id,
				kind,
				question: a.question,
				slot: a.slot
			}), (err) => {
				flash(err instanceof HearthlightError ? err.message : "Hearthlight couldn’t reach the maths. Carry on!");
				reply(id, null);
			});
		};
		window.addEventListener("message", on);
		return () => window.removeEventListener("message", on);
	}, [
		ready,
		backend,
		flash,
		reply
	]);
	async function mark(a, value, ms) {
		try {
			const r = await backend.answer(value, ms);
			if (!r.again) marked.current = true;
			lastRight.current = r.correct;
			if (!r.again) setAnswered(r.finished ? 0 : a.slot + 1);
			if (r.finished) {
				flash(lanternDone(r.points));
				if (soundOn) speak(SAY_LANTERN_DONE, VOICE_FOLDER);
			}
			return {
				correct: r.correct,
				fact: factText(a.question.parts, r.answer),
				boxBefore: 0,
				boxAfter: 0,
				answer: r.answer,
				...r.correct ? { reward: MOMENT[a.kind].right } : {}
			};
		} catch {
			lastRight.current = null;
			return {
				correct: false,
				fact: "",
				boxBefore: 0,
				boxAfter: 0
			};
		}
	}
	function finishAsk(right) {
		const a = asking;
		setAsking(null);
		if (marked.current) {
			marked.current = false;
			setEarnKey((k) => (k ?? 0) + 1);
		}
		const said = lastRight.current === null ? null : right;
		lastRight.current = null;
		if (a) reply(a.id, said);
	}
	(0, import_react.useEffect)(() => () => stopSpeaking(), []);
	const leave = () => {
		(frame.current?.contentWindow)?.game?.saveBeforeLeaving?.();
		upload();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "hls-window",
		children: [
			ready && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
				ref: frame,
				className: "hls-game",
				title: "Hearthlight",
				src: soloPage(),
				allow: "autoplay; fullscreen; gamepad"
			}),
			!ready && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hls-cover",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "hls-card",
					role: "status",
					children: [
						status.kind === "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Lighting the hearth…" }),
						status.kind === "off" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Your teacher has turned Hearthlight off for now." }),
						status.kind === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: status.why }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "hls-btn hls-btn--main",
							onClick: () => void load(),
							children: "Try again"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							className: "hls-btn",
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
					className: "hls-top",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							className: "hls-hbtn",
							href: "#/",
							onClick: leave,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "⌂"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hls-hbtn__word",
								children: "Hub"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "hls-hbtn",
							onClick: () => setHelp(true),
							"aria-label": "How to play",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "?"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "hls-lantern",
							"aria-label": lanternLine(answered),
							title: lanternLine(answered),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "🏮"
							}), Array.from({ length: 8 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `hls-dot ${i < answered ? "hls-dot--done" : ""}`,
								"aria-hidden": "true"
							}, i))]
						})
					]
				}),
				toast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "hls-toast",
					role: "status",
					children: toast
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["hearthlight"],
					watch: earnKey,
					off: trial
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: ["hearthlight"],
					watch: earnKey,
					off: trial
				})
			] }),
			asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: shown(asking.question),
				title: MOMENT[asking.kind].title,
				note: MOMENT[asking.kind].note,
				spot: "hearthlight",
				onSubmit: (value, ms) => mark(asking, value, ms),
				onDone: (res) => finishAsk(res.correct)
			}),
			help && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hls-cover hls-cover--soft",
				onClick: () => {
					setHelp(false);
					frame.current?.focus();
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "hls-card hls-help",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "hls-help-title",
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "hls-help-title",
							children: "How to play"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: HOW_TO_PLAY.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "hls-say",
							onClick: () => speak(line, "hearthlight"),
							"aria-label": "Hear it",
							children: "🔈"
						}), line] }, line)) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "hls-btns",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "hls-btn hls-btn--main",
								onClick: () => {
									setHelp(false);
									frame.current?.focus();
								},
								autoFocus: true,
								children: "Close"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "hls-credit",
							children: "Hearthlight is by the Hearthlight authors (github.com/Hearthlight/hearthlight.github.io), shared under the MIT licence. Games Hub added the maths moments."
						})
					]
				})
			})
		]
	});
}
//#endregion
//#region src/games/hearthlight/HearthlightPlay.tsx
/** Hearthlight solo in the hub, on the school's `hearthlight` server function (src/data/hearthlight.ts). */
function HearthlightPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HearthlightGame, { backend: liveHearthlight });
}
//#endregion
export { HearthlightPlay };

import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { C as VOICE_FOLDER, D as nextStep, E as NEXT_STEPS, S as KIRI_LINES, T as howToPlay, w as dollars, x as KIRI } from "./registry-CrLE76EO.js";
import { t as askGameFunction } from "./gameFunction-CDIvCaCG.js";
import { n as TurnPhoneCard } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak, o as useReadAloud } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { n as pollEvery, t as gated } from "./calls-BxI4nq_C.js";
//#region src/games/thrill/backend.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* What Thrill Park's screens ask of the server: the calls of the `thrill` function, exactly as shared/thrill/server.ts reads
* them (`body.type`). The school's server is `liveThrill`; the preview runs the very same rules in the browser through
* `fromServer` with memory services. Nothing about maths is decided here: the server makes and marks every question.
*/
/** A refusal or failure, with words a child can be shown, and the server's code ('busy', 'turns' ...). */
var ThrillError = class extends Error {
	code;
	constructor(message, code) {
		super(message);
		this.code = code;
	}
};
function fromServer(send) {
	async function ask(body) {
		const r = await send(body);
		if (r.status === 200) return r.body;
		throw new ThrillError(typeof r.body.error === "string" ? r.body.error : "Something went wrong. Please try again soon.", typeof r.body.code === "string" ? r.body.code : void 0);
	}
	return {
		load: async () => await ask({ type: "load" }),
		grant: async () => await ask({ type: "grant" }),
		answer: async (seed, slot, value, ms) => await ask({
			type: "answer",
			seed,
			slot,
			value,
			ms
		}),
		finish: async (seed) => await ask({
			type: "finish",
			seed
		}),
		save: async (park, scenario, name) => await ask({
			type: "save",
			park,
			scenario,
			name
		}),
		guideDone: async () => (await ask({ type: "guide" })).progress
	};
}
/** The real school server. */
var liveThrill = fromServer((body) => askGameFunction("thrill", body, "Thrill Park couldn’t be reached. Check the internet and try again.", 3e4));
//#endregion
//#region src/games/thrill/voiceLines.ts
/**
* Every line Bella says in Thrill Park (a clip each: public/voice/thrill/<slug>.mp3, made by
* `python3 -I scripts/voice-clips.py thrill`). Built from words.ts, the same words the screens show.
*/
function allVoiceLines() {
	return [.../* @__PURE__ */ new Set([...KIRI_LINES, ...howToPlay().map((h) => h.text)])];
}
var said = null;
/** The line itself if Bella has a clip for it, otherwise null (so questions and changing numbers are never read). */
function voiceLine(text) {
	said ??= new Set(allVoiceLines());
	return said.has(text) ? text : null;
}
//#endregion
//#region src/games/thrill/art/paint/guide/kiri.webp?url
var kiri_default = new URL("kiri-CLT8k7pN.webp", import.meta.url).href;
//#endregion
//#region src/games/thrill/art.ts
var FILES = /* #__PURE__ */ Object.assign({ "./art/paint/guide/kiri.webp": kiri_default });
var artUrl = (path) => FILES[`./art/paint/${path}.webp`];
//#endregion
//#region src/games/thrill/ThrillGame.tsx
/**
* Thrill Park (docs/THRILL-PLAN.md): the pupil's theme park, run by OpenCoaster in a frame (public/thrill/, built from
* vendor/opencoaster) filling the window under the hub's slim bar. The bar has the way back to the hub, Park grant (maths
* questions in the shared question box that add park money) and Kiri the guide. The park is sent to the server every few
* minutes, on Save my park and on leaving. The frame and this page talk through `window.__thrillHost` (here) and the frame's
* `__oc` (vendor/opencoaster/hub.patch, src/hub.ts there); both are on the school site, so nothing leaves it.
*/
var import_jsx_runtime = require_jsx_runtime();
/** How often an open park saves itself. */
var SAVE_EVERY_MS = 18e4;
/** "6 × 7 = 42" from a question's parts and its answer. */
function factText(parts, answer) {
	if (!Number.isFinite(answer)) return "";
	return parts.some((p) => p.includes("?")) ? parts.map((p) => p.replace("?", String(answer))).join(" ") : `${parts.join(" ")} = ${answer}`;
}
async function zip(bytes) {
	const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream("gzip"));
	const out = new Uint8Array(await new Response(stream).arrayBuffer());
	let text = "";
	for (let i = 0; i < out.length; i += 32768) text += String.fromCharCode(...out.subarray(i, i + 32768));
	return btoa(text);
}
async function unzip(text) {
	const raw = atob(text);
	const bytes = new Uint8Array(raw.length);
	for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
	const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
	return new Uint8Array(await new Response(stream).arrayBuffer());
}
function ThrillGame({ backend, onServer = false, gameUrl }) {
	const [loaded, setLoaded] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const [progress, setProgress] = (0, import_react.useState)(null);
	const [grantsLeft, setGrantsLeft] = (0, import_react.useState)(null);
	const [grant, setGrant] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [say, setSay] = (0, import_react.useState)(null);
	const [sheet, setSheet] = (0, import_react.useState)(null);
	const [finished, setFinished] = (0, import_react.useState)(null);
	const [open, setOpen] = (0, import_react.useState)(null);
	const [rides, setRides] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)("idle");
	const [hostReady, setHostReady] = (0, import_react.useState)(false);
	const frameRef = (0, import_react.useRef)(null);
	/** The pupil's saved park (as the server keeps it) and which scenario it is. */
	const savedRef = (0, import_react.useRef)(null);
	const openRef = (0, import_react.useRef)(null);
	openRef.current = open;
	const progressRef = (0, import_react.useRef)(null);
	progressRef.current = progress;
	/** Park money from a grant the pupil left open last time, added once a park is open. */
	const owedRef = (0, import_react.useRef)(0);
	const voice = useReadAloud({ defaultOn: true });
	const talk = (0, import_react.useCallback)((text, tone) => {
		setSay({
			text,
			tone
		});
		const line = voiceLine(text);
		if (voice.on && line) speak(line, VOICE_FOLDER);
	}, [voice.on]);
	(0, import_react.useEffect)(() => stopSpeaking, []);
	const oc = () => {
		try {
			return (frameRef.current?.contentWindow)?.__oc ?? null;
		} catch {
			return null;
		}
	};
	const load = (0, import_react.useCallback)(() => {
		setFailed(false);
		backend.load().then((r) => {
			setLoaded(r);
			setProgress(r.progress);
			setGrantsLeft(r.grantsLeft);
			owedRef.current += r.owed;
			savedRef.current = r.park && r.scenario ? {
				park: r.park,
				scenario: r.scenario,
				name: r.name ?? "My park"
			} : null;
			if (!r.progress.guideDone && r.enabled) setSheet("welcome");
		}, () => setFailed(true));
	}, [backend]);
	(0, import_react.useEffect)(load, [load]);
	/** Sends the open park to the server (one save at a time; a save already out answers null). */
	const saveNow = (0, import_react.useCallback)(async () => {
		const game = oc();
		const park = openRef.current ?? game?.park() ?? null;
		if (!game || !park) return false;
		return await gated("thrill-save", async () => {
			setSaving("saving");
			try {
				const text = await zip(await game.save());
				const r = await backend.save(text, park.scenarioId, park.scenarioName);
				savedRef.current = {
					park: text,
					scenario: park.scenarioId,
					name: park.scenarioName
				};
				setProgress(r.progress);
				setRides(r.rides);
				setSaving("saved");
				if (r.won) talk(KIRI.won, "good");
				return true;
			} catch (e) {
				setSaving("failed");
				throw e;
			}
		}, 5e3) === true;
	}, [backend, talk]);
	(0, import_react.useEffect)(() => {
		window.__thrillHost = {
			hasPark: () => savedRef.current !== null,
			wins: () => progressRef.current?.wins ?? [],
			continuePark: () => {
				const saved = savedRef.current;
				const game = oc();
				if (!saved || !game) return;
				unzip(saved.park).then((bytes) => game.load(bytes, {
					scenarioId: saved.scenario,
					scenarioName: saved.name
				})).catch(() => setSay({
					text: "Your park couldn’t be opened. Please try again.",
					tone: "bad"
				}));
			},
			saveNow: async () => {
				if (!await saveNow()) throw new Error("Your park couldn’t be saved. Please try again.");
			},
			changed: (kind, park) => {
				setOpen(park);
				openRef.current = park;
				if (kind === "title") {
					setRides(null);
					return;
				}
				const game = oc();
				if (game && owedRef.current > 0) {
					game.addCash(owedRef.current);
					owedRef.current = 0;
				}
				setRides(game?.stats()?.rides ?? 0);
				if (kind === "started") window.setTimeout(() => void saveNow(), 4e3);
			}
		};
		setHostReady(true);
		return () => {
			delete window.__thrillHost;
		};
	}, [saveNow]);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		const stop = pollEvery(SAVE_EVERY_MS, () => saveNow(), { now: false });
		const hide = () => {
			if (document.visibilityState === "hidden") saveNow();
		};
		document.addEventListener("visibilitychange", hide);
		return () => {
			stop();
			document.removeEventListener("visibilitychange", hide);
		};
	}, [open, saveNow]);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		return pollEvery(5e3, () => {
			const r = oc()?.stats()?.rides;
			if (typeof r === "number") setRides(r);
		}, { now: false });
	}, [open]);
	const holding = grant !== null || sheet !== null;
	(0, import_react.useEffect)(() => {
		oc()?.hold(holding);
		if (holding) frameRef.current?.blur();
	}, [holding]);
	const leave = async (event) => {
		if (!openRef.current) return;
		event.preventDefault();
		setSay({ text: "Saving your park…" });
		await saveNow().catch(() => false);
		window.location.hash = "#/";
	};
	const getGrant = async () => {
		if (busy) return;
		if (!openRef.current) {
			talk(KIRI.openPark, "bad");
			return;
		}
		setBusy(true);
		setFinished(null);
		try {
			const reply = await backend.grant();
			if (!reply.maths || reply.questions.length === 0) afterGrant(await backend.finish(reply.seed));
			else {
				setGrant({
					reply,
					slot: 0,
					right: 0
				});
				talk(KIRI.grant);
			}
		} catch (e) {
			if (e instanceof ThrillError && e.code === "turns") {
				setGrantsLeft(0);
				talk(KIRI.noGrants, "bad");
			} else setSay({
				text: e instanceof Error && e.message ? e.message : "Couldn’t get a park grant. Please try again.",
				tone: "bad"
			});
		}
		setBusy(false);
	};
	const afterGrant = (done) => {
		setProgress(done.progress);
		setGrantsLeft(done.grantsLeft);
		setFinished(done);
		const game = oc();
		if (game && openRef.current) game.addCash(done.cash);
		else owedRef.current += done.cash;
		talk(done.perfect ? KIRI.grantPerfect : done.right > 0 || !loaded?.maths ? KIRI.grantGood : KIRI.grantSome, "good");
		window.setTimeout(() => void saveNow(), 1500);
	};
	const nextQuestion = async (slot, right) => {
		if (!grant) return;
		if (slot + 1 < grant.reply.questions.length) {
			setGrant({
				...grant,
				slot: slot + 1,
				right
			});
			return;
		}
		const seed = grant.reply.seed;
		setGrant(null);
		try {
			afterGrant(await backend.finish(seed));
		} catch (e) {
			setSay({
				text: e instanceof Error && e.message ? e.message : "Your park grant will be there next time.",
				tone: "bad"
			});
		}
	};
	if (failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "th-card",
		role: "alert",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Thrill Park couldn’t load." }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "th-row",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "th-btn th-btn--go",
				onClick: load,
				children: "Try again"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				className: "th-btn",
				href: "#/",
				children: "⌂ Hub"
			})]
		})]
	}) });
	if (!loaded || !progress) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "th-card th-loading",
		role: "status",
		children: "Opening the gates…"
	}) });
	if (!loaded.enabled) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "th-card",
		role: "status",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Thrill Park isn’t switched on for your class yet." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			className: "th-btn",
			href: "#/",
			children: "⌂ Hub"
		})]
	}) });
	const step = nextStep(progress, open ? rides : null, grantsLeft);
	const q = grant ? grant.reply.questions[grant.slot] : null;
	const src = gameUrl ?? `./thrill/index.html?hub=1`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Window, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "th-bar",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					className: "th-btn th-btn--small",
					href: "#/",
					onClick: (e) => void leave(e),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "⌂"
					}), " Hub"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: `th-btn th-btn--go${open && grantsLeft !== 0 && rides !== null && rides > 0 && progress.grants === 0 ? " th-btn--pulse" : ""}`,
					disabled: busy || grantsLeft === 0,
					onClick: () => void getGrant(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "💰"
						}),
						" Park grant",
						grantsLeft !== null ? ` (${grantsLeft} left)` : ""
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `th-kiri${say?.tone ? ` th-kiri--${say.tone}` : ""}`,
					"aria-live": "polite",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KiriFace, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: finished ? `+${dollars(finished.cash)}! ${say?.text ?? ""}` : say?.text ?? step }),
						say && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "th-kiri__x",
							"aria-label": "Close",
							onClick: () => {
								setSay(null);
								setFinished(null);
							},
							children: "×"
						})
					]
				}),
				open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `th-saved th-saved--${saving}`,
					title: "Your park saves by itself every few minutes",
					children: saving === "saving" ? "Saving…" : saving === "failed" ? "Not saved yet" : saving === "saved" ? "Saved" : ""
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "th-btn th-btn--small",
					onClick: () => setSheet("howto"),
					"aria-label": "How to play",
					children: "?"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "th-btn th-btn--small",
					"aria-pressed": voice.on,
					onClick: () => voice.setOn(!voice.on),
					title: "Kiri’s voice",
					children: voice.on ? "🗣️" : "🔇"
				})
			]
		}),
		hostReady && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
			ref: frameRef,
			className: "th-frame",
			src,
			title: "Thrill Park",
			allow: "fullscreen"
		}),
		hostReady && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TurnPhoneCard, {
			want: "landscape",
			game: "thrill"
		}),
		grant && q && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
			question: {
				id: q.slot,
				parts: q.parts,
				spoken: q.spoken,
				prompt: q.prompt,
				choices: q.choices,
				choiceLabels: q.choiceLabels,
				maxLength: q.maxLength,
				input: q.input,
				figure: q.figure
			},
			title: `Park grant: question ${grant.slot + 1} of 5`,
			note: `${grant.right} right so far. Each right answer gives park money.`,
			spot: "thrill",
			onClose: () => void nextQuestion(grant.slot, grant.right),
			closeLabel: "Skip",
			onSubmit: async (value, ms) => {
				try {
					const r = await backend.answer(grant.reply.seed, q.slot, value, ms);
					return {
						correct: r.correct,
						fact: factText(q.parts, r.answer),
						boxBefore: 0,
						boxAfter: 0,
						answer: r.answer,
						...r.correct ? { reward: "+ park money!" } : {}
					};
				} catch {
					return {
						correct: false,
						fact: "",
						boxBefore: 0,
						boxAfter: 0
					};
				}
			},
			onDone: (res) => void nextQuestion(grant.slot, grant.right + (res.correct ? 1 : 0))
		}, `${grant.reply.seed}:${grant.slot}`),
		sheet === "welcome" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
			onClose: () => {
				setSheet(null);
				backend.guideDone().then(setProgress, () => void 0);
				talk(NEXT_STEPS.start);
			},
			label: "Let’s build!",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KiriFace, { big: true }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: KIRI.welcome }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: KIRI.build }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: KIRI.money }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Tap ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Park grant" }),
					" for ",
					5,
					" questions. Right answers give your park more money."
				] })
			]
		}),
		sheet === "howto" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
			onClose: () => setSheet(null),
			label: "Back to my park",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "How to play" }),
				howToPlay().map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [h.title, "."] }),
					" ",
					h.text,
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "th-say",
						"aria-label": `Read “${h.title}” aloud`,
						onClick: () => talk(h.text),
						children: "🔊"
					})
				] }, h.title)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "th-credit",
					children: "Thrill Park is built on OpenCoaster by Tilework Tech and the OpenCoaster contributors (github.com/tilework-tech/opencoaster), shared under the MIT licence. Thank you!"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
			games: ["thrill"],
			watch: `${progress.wins.length}`,
			off: !onServer
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
			games: ["thrill"],
			watch: finished ?? `${progress.ridesBest}:${progress.guestsBest}:${progress.wins.length}`,
			off: !onServer
		})
	] });
}
function Sheet({ children, onClose, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "th-sheet-back",
		role: "dialog",
		"aria-modal": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "th-sheet",
			children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "th-btn th-btn--go",
				autoFocus: true,
				onClick: onClose,
				children: label
			})]
		})
	});
}
/** Kiri: a kea park manager (olive green, orange under the wings, red cap), drawn until the painting arrives. */
function KiriFace({ big = false }) {
	const s = big ? 96 : 40;
	const painted = artUrl("guide/kiri");
	if (painted) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "th-kiriface",
		src: painted,
		width: s,
		height: s,
		alt: ""
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "th-kiriface",
		width: s,
		height: s,
		viewBox: "0 0 64 64",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "32",
				cy: "38",
				r: "22",
				fill: "#5f7a2e"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M12 44 Q16 58 28 56 L20 40 Z",
				fill: "#e0752b"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M52 44 Q48 58 36 56 L44 40 Z",
				fill: "#e0752b"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "32",
				cy: "36",
				r: "15",
				fill: "#7b9a3c"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M28 38 Q32 52 38 44 Q36 38 32 37 Z",
				fill: "#4a4036"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "25",
				cy: "33",
				r: "4.5",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "39",
				cy: "33",
				r: "4.5",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "26",
				cy: "33",
				r: "2.2",
				fill: "#111"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "38",
				cy: "33",
				r: "2.2",
				fill: "#111"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M12 22 Q32 2 52 22 Z",
				fill: "#e8392b",
				stroke: "#8a1c13",
				strokeWidth: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "30",
				y: "18",
				width: "30",
				height: "5",
				rx: "2.5",
				fill: "#e8392b",
				stroke: "#8a1c13",
				strokeWidth: "2"
			})
		]
	});
}
/** Thrill Park covers the whole window, over the hub's bar (docs/game-guide/3-files-and-clashes.md "Full window"). */
function Window({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "th-window",
		children
	});
}
//#endregion
//#region src/games/thrill/ThrillPlay.tsx
/** Thrill Park in the hub, on the school's `thrill` server function (./backend.ts). */
function ThrillPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThrillGame, {
		backend: liveThrill,
		onServer: true
	});
}
//#endregion
export { ThrillPlay };

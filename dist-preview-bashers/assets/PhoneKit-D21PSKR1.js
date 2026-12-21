import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
//#region src/components/phoneFullScreen.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var doc = () => document;
var canFullScreen = () => typeof document !== "undefined" && !!(doc().fullscreenEnabled || doc().webkitFullscreenEnabled);
var isFullScreen = () => typeof document !== "undefined" && !!(doc().fullscreenElement || doc().webkitFullscreenElement);
function enterFullScreen() {
	const el = document.documentElement;
	try {
		if (el.requestFullscreen) el.requestFullscreen({ navigationUI: "hide" }).catch(() => {});
		else el.webkitRequestFullscreen?.();
	} catch {}
}
function exitFullScreen() {
	if (!isFullScreen()) return;
	try {
		if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
		else doc().webkitExitFullscreen?.();
	} catch {}
}
/** Whether the page is full screen now, kept up to date (the phone's back swipe leaves it too). */
function useFullScreen() {
	const [on, setOn] = (0, import_react.useState)(isFullScreen);
	(0, import_react.useEffect)(() => {
		const changed = () => setOn(isFullScreen());
		document.addEventListener("fullscreenchange", changed);
		document.addEventListener("webkitfullscreenchange", changed);
		return () => {
			document.removeEventListener("fullscreenchange", changed);
			document.removeEventListener("webkitfullscreenchange", changed);
		};
	}, []);
	return on;
}
//#endregion
//#region src/components/phoneKit.css
var import_jsx_runtime = require_jsx_runtime();
//#endregion
//#region src/components/PhoneKit.tsx
/**
* The shared phone parts every game uses (James, 30 Nov 2026: every game reviewed on a phone, each with its own way round).
*
* - PhoneFullScreenButton: the ⛶ switch for a game's own button row (on phones that can go full screen; not iPhones).
* - TurnPhoneCard: a friendly "Turn your phone sideways" (or upright) card, shown only on a phone held the wrong way for
*   that game. Computers, Chromebooks and iPads never see it: it lives behind phone-only screen sizes.
* - useTouchScreen: puts `is-touch` on the page while a touch screen is in use, so keyboard hints (`.kb-hint`, `kbd`)
*   can hide there.
*/
/** Android phones can turn a full-screen page round for the player; iPhones can't (no full screen, no lock). */
var canLockTurn = () => canFullScreen() && typeof screen !== "undefined" && typeof screen.orientation?.lock === "function";
/** Goes full screen, then locks the screen the game's way round (Android). Must run straight after a tap. */
function turnForMe(want) {
	enterFullScreen();
	const lock = () => screen.orientation.lock?.(want).catch(() => {});
	if (document.fullscreenElement) lock();
	else document.addEventListener("fullscreenchange", lock, { once: true });
}
function PhoneFullScreenButton({ className = "" }) {
	const full = useFullScreen();
	if (!canFullScreen()) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		className: `phone-fullbtn ${className}`,
		"aria-pressed": full,
		onClick: () => full ? exitFullScreen() : enterFullScreen(),
		title: full ? "Leave full screen" : "Full screen",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
			viewBox: "0 0 24 24",
			width: "20",
			height: "20",
			"aria-hidden": "true",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "2.6",
			strokeLinecap: "round",
			strokeLinejoin: "round",
			children: full ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: full ? "Leave full screen" : "Full screen"
		})]
	});
}
/**
* On Android phones a "Turn it for me" button goes full screen and locks the screen the right way round.
* Shown over the game only on a phone held the wrong way: a landscape game on a narrow upright phone (max-width 480px),
* or a portrait game on a short sideways phone (max-height 520px). "Play anyway" hides it until the game is opened again;
* with `game` set it stays hidden for that game until the browser tab closes (so a menu shown again and again asks once).
*/
function TurnPhoneCard({ want, game }) {
	const key = game ? `turn-phone-shut:${game}` : "";
	const [shut, setShut] = (0, import_react.useState)(() => {
		try {
			return !!key && sessionStorage.getItem(key) === "1";
		} catch {
			return false;
		}
	});
	if (shut) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: `turn-phone turn-phone--want-${want}`,
		role: "dialog",
		"aria-label": want === "landscape" ? "Turn your phone sideways" : "Turn your phone upright",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "turn-phone__card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "turn-phone__phone",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "turn-phone__title",
					children: want === "landscape" ? "Turn your phone sideways" : "Turn your phone upright"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "turn-phone__why",
					children: "This game fits your screen best that way round."
				}),
				canLockTurn() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "turn-phone__turn",
					onClick: () => turnForMe(want),
					children: "Turn it for me"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "turn-phone__anyway",
					onClick: () => {
						setShut(true);
						try {
							if (key) sessionStorage.setItem(key, "1");
						} catch {}
					},
					children: "Play anyway"
				})
			]
		})
	});
}
var coarse = () => typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
/** Marks the page `is-touch` on a touch screen (and after any touch), and takes it off again after a real mouse move. */
function useTouchScreen() {
	(0, import_react.useEffect)(() => {
		const root = document.documentElement;
		const set = (on) => root.classList.toggle("is-touch", on);
		set(coarse());
		const touched = (e) => {
			if (e.pointerType === "touch" || e.pointerType === "pen") set(true);
		};
		const moused = (e) => {
			if (e.pointerType === "mouse" && !coarse()) set(false);
		};
		window.addEventListener("pointerdown", touched, true);
		window.addEventListener("pointermove", moused, true);
		return () => {
			window.removeEventListener("pointerdown", touched, true);
			window.removeEventListener("pointermove", moused, true);
			set(false);
		};
	}, []);
}
//#endregion
export { TurnPhoneCard as n, useTouchScreen as r, PhoneFullScreenButton as t };

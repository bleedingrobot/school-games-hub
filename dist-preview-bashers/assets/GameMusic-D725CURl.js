import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_react_dom } from "./react-dom-C4ABt8b6.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { i as trackUrl, o as useMusicSettings, r as setMusic, t as canSetVolume } from "./music-FT9h0hzh.js";
//#region src/games/classlive/music.css
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_react_dom = require_react_dom();
//#endregion
//#region src/games/GameMusic.tsx
/**
* Background music behind the easy and complex maths games (James, 25 Nov 2026 NZ): one looping track per game, made
* on James's PC with a local music model (src/games/classlive/music/game-<id>.mp3), kept on or off on this device (the
* same switch as Class Live's music on iPads). A game with no track yet plays nothing and shows no button.
*
* The switch sits in each game's own top row of buttons, beside Hub and Sound (<MusicButton>), never floating over the
* game (James, 2 Dec 2026: the old corner button sat at the bottom and covered game buttons). Where the device lets a
* page set the volume, tapping 🎵 while it plays opens a small panel under it with an off switch and a volume slider;
* while off, one tap turns it on. Elsewhere (iPhones) a tap just turns it on or off. Off shows the 🎵 crossed out,
* so it never looks like a second sound button.
*/
var import_jsx_runtime = require_jsx_runtime();
/** The game page now showing, so its <MusicButton>s (in the game's top row, or the hub bar above a game that keeps it) find the track. */
var pageId = null;
var listeners = /* @__PURE__ */ new Set();
var watch = (fn) => {
	listeners.add(fn);
	return () => {
		listeners.delete(fn);
	};
};
var usePageId = () => (0, import_react.useSyncExternalStore)(watch, () => pageId, () => null);
/**
* The 🎵 switch for a game's top row. `className` is the game's own button style so it matches Hub and Sound.
* `track` names a track outright (a game outside the hub page, or one with its own); otherwise the page's game track.
*/
function MusicButton({ className, track }) {
	const id = usePageId();
	const t = track ?? (id ? `game-${id}` : null);
	const { on, volume } = useMusicSettings();
	const [open, setOpen] = (0, import_react.useState)(false);
	const box = (0, import_react.useRef)(null);
	const pop = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		const away = (e) => {
			const n = e.target;
			if (!box.current?.contains(n) && !pop.current?.contains(n)) setOpen(false);
		};
		const shut = () => setOpen(false);
		document.addEventListener("pointerdown", away);
		window.addEventListener("resize", shut);
		return () => {
			document.removeEventListener("pointerdown", away);
			window.removeEventListener("resize", shut);
		};
	}, [open]);
	if (!t || !trackUrl(t)) return null;
	const toggle = () => setMusic(on ? { on: false } : {
		on: true,
		volume: volume > 0 ? volume : .35
	});
	const tap = () => {
		if (!on) {
			toggle();
			return;
		}
		if (canSetVolume) setOpen(!open);
		else toggle();
	};
	const place = () => {
		const r = box.current?.getBoundingClientRect();
		if (!r) return {};
		return r.left + r.width / 2 > window.innerWidth / 2 ? {
			top: r.bottom + 6,
			right: Math.max(8, window.innerWidth - r.right)
		} : {
			top: r.bottom + 6,
			left: Math.max(8, r.left)
		};
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "game-music-btn",
		ref: box,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: `${className}${on ? "" : " game-music-btn--off"}`,
			"aria-pressed": on,
			"aria-label": "Music",
			"aria-expanded": canSetVolume && on ? open : void 0,
			onClick: tap,
			title: on ? "Music is on: tap for the volume" : "Music is off: tap to turn it on",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "game-music-btn__note",
				"aria-hidden": "true",
				children: "🎵"
			})
		}), open && on && (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			ref: pop,
			className: "game-music-pop",
			style: place(),
			role: "group",
			"aria-label": "Music",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "game-music-pop__switch",
				"aria-pressed": on,
				onClick: () => {
					toggle();
					setOpen(false);
				},
				children: "🔇 Turn music off"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				type: "range",
				className: "cl-music__vol",
				min: 0,
				max: 100,
				step: 5,
				value: Math.round(volume * 100),
				"aria-label": "Music volume",
				onChange: (e) => setMusic({ volume: Number(e.target.value) / 100 })
			})]
		}), document.body)]
	});
}
//#endregion
export { MusicButton as t };

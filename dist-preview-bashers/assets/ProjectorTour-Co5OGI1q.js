import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_react_dom } from "./react-dom-C4ABt8b6.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { n as fetchClassSystems } from "./trader-Buq9g9Ob.js";
import { F as describeSystem, H as pieceName, t as ViewerBox } from "./trader-CAKcSDRJ.js";
//#region src/games/trader/forge/ProjectorTour.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_react_dom = require_react_dom();
var import_jsx_runtime = require_jsx_runtime();
var lessMotionWanted = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
function ProjectorTour({ classId, onClose, load = fetchClassSystems }) {
	const overlay = (0, import_react.useRef)(null);
	const heading = (0, import_react.useRef)(null);
	const viewer = (0, import_react.useRef)(null);
	const [systems, setSystems] = (0, import_react.useState)(null);
	const [problem, setProblem] = (0, import_react.useState)("");
	/** Positions in `systems` still in this showing, and which of them is on screen. */
	const [order, setOrder] = (0, import_react.useState)([]);
	const [at, setAt] = (0, import_react.useState)(0);
	const [lessMotion] = (0, import_react.useState)(lessMotionWanted);
	const latestClose = (0, import_react.useRef)(onClose);
	latestClose.current = onClose;
	(0, import_react.useEffect)(() => {
		let dead = false;
		load(classId).then((list) => {
			if (dead) return;
			setSystems(list);
			setOrder(list.map((_, i) => i));
		}, (error) => !dead && setProblem(error instanceof FriendlyError ? error.message : "Something went wrong. Please try again."));
		return () => {
			dead = true;
		};
	}, [classId]);
	(0, import_react.useEffect)(() => {
		const el = overlay.current;
		heading.current?.focus();
		let full = false;
		const changed = () => {
			if (document.fullscreenElement === el) full = true;
			else if (full) latestClose.current();
		};
		document.addEventListener("fullscreenchange", changed);
		try {
			el?.requestFullscreen?.().catch(() => {});
		} catch {}
		const key = (e) => {
			if (e.key === "Escape") latestClose.current();
			if (e.key === "Tab" && el) {
				const items = [...el.querySelectorAll("button:not(:disabled)")];
				if (!items.length) return;
				const first = items[0];
				const last = items[items.length - 1];
				if (e.shiftKey && (document.activeElement === first || document.activeElement === heading.current)) {
					e.preventDefault();
					last.focus();
				} else if (!e.shiftKey && document.activeElement === last) {
					e.preventDefault();
					first.focus();
				}
			}
		};
		document.addEventListener("keydown", key);
		return () => {
			document.removeEventListener("fullscreenchange", changed);
			document.removeEventListener("keydown", key);
			if (document.fullscreenElement === el) document.exitFullscreen?.().catch(() => {});
		};
	}, []);
	const showing = order.length ? order[at % order.length] : null;
	const design = showing !== null && systems ? systems[showing] : null;
	(0, import_react.useEffect)(() => {
		if (order.length < 2) return;
		const timer = window.setTimeout(() => setAt((a) => (a + 1) % order.length), 6e4);
		return () => window.clearTimeout(timer);
	}, [at, order]);
	(0, import_react.useEffect)(() => {
		const v = viewer.current;
		if (!v || !design) return;
		v.tour(false);
		v.focus(null);
		if (!lessMotion) v.tour(true);
	}, [showing]);
	const next = () => setAt((a) => order.length ? (a + 1) % order.length : 0);
	const skip = () => {
		const left = order.filter((_, i) => i !== at % order.length);
		setOrder(left);
		setAt((a) => left.length ? a % left.length : 0);
	};
	const name = design ? `The ${pieceName(design)} System` : "";
	return (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "st-root stp",
		ref: overlay,
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "stp-h",
		children: [
			design && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ViewerBox, {
				design,
				showPlans: false,
				labels: false,
				reducedMotion: lessMotion,
				interactive: false,
				className: "stp__view",
				label: `${name}, in 3D`,
				onReady: (v) => {
					viewer.current = v;
					if (v) v.tour(!lessMotion);
				}
			}),
			!design && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "stp__empty",
				role: "status",
				children: problem || (!systems ? "Getting the class’s systems…" : order.length || !systems.length ? "Nobody in this class has built a sun yet." : "That was every system. Well done, everyone!")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "stp__bottom",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "stp-h",
						ref: heading,
						tabIndex: -1,
						className: "stp__name",
						"aria-live": "polite",
						children: design ? name : "Our solar systems"
					}),
					design && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "st-sr",
						children: describeSystem(design)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "stp__bar",
						children: [
							order.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "stp__count",
								children: [
									at % order.length + 1,
									" of ",
									order.length
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "st-btn",
								disabled: order.length < 2,
								onClick: next,
								children: "Next ▶"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "st-btn",
								disabled: !design,
								onClick: skip,
								children: "Skip this one"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "st-btn st-btn--primary",
								onClick: onClose,
								children: "Stop (Esc)"
							})
						]
					})
				]
			})
		]
	}), document.body);
}
//#endregion
export { ProjectorTour };

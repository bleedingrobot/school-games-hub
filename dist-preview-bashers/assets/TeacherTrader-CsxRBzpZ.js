const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./ProjectorTour-Co5OGI1q.js","./rolldown-runtime-Bk_YeHJf.js","./react-DWkRC8Qv.js","./react-dom-C4ABt8b6.js","./jsx-runtime-bWfWZBRE.js","./profile-Cd519782.js","./supabase-DvvZNEBB.js","./trader-Buq9g9Ob.js","./classSettings-BdKcg3Cg.js","./gameFunction-CDIvCaCG.js","./ladder-B3nY03dU.js","./focus-BKraHPbi.js","./ladder-DXE0-xb9.js","./seededRandom-BjQa-DaJ.js","./place-3nR5JgA_.js","./questionLog-BICzmRF_.js","./trader-CAKcSDRJ.js","./preload-helper-u78yZ8EC.js","./trader-D9jHqHN_.css"])))=>i.map(i=>d[i]);
import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { t as __vitePreload } from "./preload-helper-u78yZ8EC.js";
import { o as resetTraderShip, t as clearTraderForgeNames } from "./trader-Buq9g9Ob.js";
import { a as saveForgeTyping, c as saveTraderLoans, d as useTraderClassSettings, i as saveForge, m as useTraderForgeTyping, p as useTraderForge, s as saveTraderJumps, t as FORGE_TYPING_ABOUT } from "./teacher-3-udw5T7.js";
import { a as SettingToggle, i as SettingNumber } from "./Settings-OMRfrYgt.js";
//#region src/pages/TeacherTrader.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var ProjectorTour = (0, import_react.lazy)(() => __vitePreload(() => import("./ProjectorTour-Co5OGI1q.js").then((m) => ({ default: m.ProjectorTour })), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18]), import.meta.url));
var errorText = (error) => error instanceof FriendlyError ? error.message : "Something went wrong. Please try again.";
function TraderSettings({ classId }) {
	const settings = useTraderClassSettings(classId);
	const forge = useTraderForge(classId);
	const typing = useTraderForgeTyping(classId);
	const [touring, setTouring] = (0, import_react.useState)(false);
	const opener = (0, import_react.useRef)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "panel teacher__switch",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingNumber, {
				label: "Jumps a day",
				about: "How many jumps between planets each student gets a day.",
				value: settings.value?.jumps ?? null,
				loadFailed: settings.failed,
				min: 1,
				max: 30,
				save: (n) => saveTraderJumps(n, classId)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingToggle, {
				label: "Bank",
				about: "Open: students can borrow up to 500 credits at 10% a week, and nothing bad happens if they take a while to pay it back.",
				value: settings.value?.loans ?? null,
				loadFailed: settings.failed,
				save: (on) => saveTraderLoans(on, classId)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingToggle, {
				label: "Star Forge",
				about: "Off hides the Forge for this class. Ships already made are kept.",
				value: forge.value ?? null,
				loadFailed: forge.failed,
				save: (on) => saveForge(on, classId)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingToggle, {
				label: "Pupils can type names in the Forge",
				about: FORGE_TYPING_ABOUT,
				value: typing.value ?? null,
				loadFailed: typing.failed,
				save: (on) => saveForgeTyping(on, classId)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Projector tour." }), " Fly through each student’s solar system in turn, full screen, about a minute each. It shows each system’s name, never the student’s."] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				ref: opener,
				type: "button",
				className: "button button--light",
				onClick: () => setTouring(true),
				children: "🌌 Show the class’s systems"
			})] }),
			touring && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
				fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "status",
					children: "Opening the tour…"
				}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProjectorTour, {
					classId,
					onClose: () => {
						setTouring(false);
						window.setTimeout(() => opener.current?.focus(), 0);
					}
				})
			}),
			settings.value?.enabled === false && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "panel__empty",
				children: "Star Trader is off for this class, so these only matter once it’s on."
			})
		]
	});
}
/** One student's part of the page: put their ship back at the start (a fresh Flea and 100 credits). */
function TraderStudentPanel({ student }) {
	const [confirming, setConfirming] = (0, import_react.useState)(false);
	const [status, setStatus] = (0, import_react.useState)(null);
	const [clearing, setClearing] = (0, import_react.useState)(false);
	const [clearStatus, setClearStatus] = (0, import_react.useState)(null);
	async function clearNames() {
		setClearStatus("Clearing…");
		try {
			await clearTraderForgeNames(student);
			setClearing(false);
			setClearStatus("Done. Their sun, planets and system go back to word-list names.");
		} catch (error) {
			setClearStatus(errorText(error));
		}
	}
	async function reset() {
		setStatus("Resetting…");
		try {
			await resetTraderShip(student);
			setConfirming(false);
			setStatus("Done. They start again with a Flea and 100 credits next time they play.");
		} catch (error) {
			setStatus(errorText(error));
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "Star Trader",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Star Trader" }),
			confirming ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Put this student’s ship back at the start? They lose their ship, cargo and money.",
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--danger",
					onClick: () => void reset(),
					children: "Yes, reset it"
				}),
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light",
					onClick: () => setConfirming(false),
					children: "Cancel"
				})
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "button button--light",
				onClick: () => setConfirming(true),
				children: "Reset this student’s ship…"
			}),
			status && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				children: status
			}),
			clearing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Clear every name this student typed in the Star Forge?",
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--danger",
					onClick: () => void clearNames(),
					children: "Yes, clear them"
				}),
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light",
					onClick: () => setClearing(false),
					children: "Cancel"
				})
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "button button--light",
				onClick: () => setClearing(true),
				children: "Clear Forge names…"
			}),
			clearStatus && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				children: clearStatus
			})
		]
	});
}
//#endregion
export { TraderSettings, TraderStudentPanel };

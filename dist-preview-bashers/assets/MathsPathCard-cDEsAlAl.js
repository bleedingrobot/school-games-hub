import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { dt as tableFacts, ft as CAMPAIGN_STEPS, ut as parseFactKey } from "./ladder-DXE0-xb9.js";
import { i as placeProgress } from "./place-3nR5JgA_.js";
import { c as isTeacherFocus, o as hasFocus } from "./focus-BKraHPbi.js";
import { n as ladderFrom, t as fetchMyLadder } from "./ladder-B3nY03dU.js";
import { n as partOf } from "./Dashboard-ZHqQ2WLi.js";
import { t as Link } from "./lib-BpAMa-ZI.js";
import { n as useAuth } from "./AuthContext-bSOSpC-1.js";
//#region src/maths/ladderPath.css
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
//#endregion
//#region src/maths/LadderPath.tsx
/**
* A student's own path along the maths ladder (docs/MATHS-FOCUS-PLAN.md section 5b): secure skills filled in, "You are here",
* the rest greyed, and a line saying how far along they are. A small strip that opens into the whole path. Only their own
* progress, no ranks, and skills have names, never year levels. Times-table skills open into their tables.
*/
var import_jsx_runtime = require_jsx_runtime();
/** How a skill is shown: 'secure', 'past' (behind them, but not shown secure yet), 'here' (the one they're on) or 'next'. */
function state(p) {
	if (p.skill.inAuto === false && p.passedOver) return "next";
	return p.status === "secure" ? p.passedOver ? "past" : "secure" : p.status === "current" ? "here" : "next";
}
var STATE_TEXT = {
	secure: "Secure",
	past: "Skipped",
	here: "You are here",
	next: "Coming up"
};
var SYMBOL = {
	secure: "✓",
	past: "↷",
	here: "▶",
	next: ""
};
/** The tables a skill covers (×3, ×4, ×8), with whether each one is secure (the same 70% rule as the skill). */
function tablesOf(p, byKey) {
	if (p.skill.table === void 0 || p.skill.tablesStep === void 0) return [];
	const step = CAMPAIGN_STEPS[p.skill.tablesStep];
	if (!step) return [];
	return [p.skill.table].map((table) => {
		const keys = tableFacts(table).filter((k) => parseFactKey(k).b <= (step.upTo ?? 12));
		const share = keys.filter((k) => (byKey.get(k)?.box ?? 0) >= 2).length / keys.length;
		return {
			table,
			secure: p.status === "secure" && !p.passedOver || share >= .7
		};
	});
}
function LadderPath({ progress, facts, teacherSkills = [] }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const panelId = (0, import_react.useId)();
	const built = progress.skills.filter((p) => p.skill.built && !(p.status === "upcoming" && p.share === 1));
	const byKey = new Map(facts.map((f) => [f.key, f]));
	const teacher = new Set(teacherSkills);
	const here = built.find((p) => p.status === "current");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "ladder-path",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "ladder-path__count",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
						progress.secureCount,
						" of ",
						progress.builtCount
					] }),
					" ",
					"skills secure"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "ladder-path__strip",
				"aria-label": "My maths path",
				children: built.map((p, i) => {
					const s = state(p);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "ladder-path__stop",
						"data-state": s,
						"data-pick": teacher.has(p.skill.id) || void 0,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ladder-path__dot",
							"aria-hidden": "true",
							children: SYMBOL[s]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "sr-only",
							children: [
								i + 1,
								". ",
								p.skill.label,
								". ",
								STATE_TEXT[s],
								".",
								teacher.has(p.skill.id) ? " Your teacher’s pick." : ""
							]
						})]
					}, p.skill.id);
				})
			}),
			here ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "ladder-path__here",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "You are here:" }),
					" ",
					here.skill.label
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ladder-path__here",
				children: "You have every skill on the path secure. Brilliant!"
			}),
			teacher.size > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "ladder-path__pick",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "⭐"
					}),
					" Your teacher’s pick:",
					" ",
					built.filter((p) => teacher.has(p.skill.id)).map((p) => p.skill.label.replace(/^Times tables: /, "")).join(", ")
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "button button--light-outline",
				"aria-expanded": open,
				"aria-controls": panelId,
				onClick: () => setOpen((o) => !o),
				children: open ? "Hide my whole path" : "See my whole path"
			}),
			open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				id: panelId,
				className: "ladder-path__list",
				children: built.map((p) => {
					const s = state(p);
					const tables = tablesOf(p, byKey);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "ladder-path__row",
						"data-state": s,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ladder-path__dot",
							"aria-hidden": "true",
							children: SYMBOL[s]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "ladder-path__what",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ladder-path__name",
									children: p.skill.label
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "ladder-path__state",
									children: [STATE_TEXT[s], teacher.has(p.skill.id) && " · Your teacher’s pick"]
								}),
								tables.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "ladder-path__tables",
									"aria-label": "Tables in this skill",
									children: tables.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										"data-secure": t.secure || void 0,
										children: [
											"×",
											t.table,
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "sr-only",
												children: t.secure ? " secure" : " not yet"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												"aria-hidden": "true",
												children: t.secure ? " ✓" : ""
											})
										]
									}, t.table))
								})
							]
						})]
					}, p.skill.id);
				})
			})
		]
	});
}
//#endregion
//#region src/components/MathsPathCard.tsx
/**
* "My maths path" on a student's home page: where they are on the maths ladder, a short "you moved up!" when they pass a skill, and
* (until it is done or skipped) an offer of the warm-up that finds their starting place. It only appears when the class has auto
* switched on, so a class that has not turned it on sees nothing new. Loaded on its own so the maths code stays out of the home
* page's first download. On the home page it takes its part of the page's one request (`homePage`, null while that is on its way);
* anywhere else it asks for itself. `folded` puts it inside the "My maths" box with the path folded away behind "Show my path"
* ("You moved up!" and the warm-up offer still show open).
*/
var seenKey = (id) => `maths-path-seen:${id}`;
var read = (key) => {
	try {
		return window.localStorage.getItem(key);
	} catch {
		return null;
	}
};
var write = (key, value) => {
	try {
		window.localStorage.setItem(key, value);
	} catch {}
};
function MathsPathCard({ homePage, folded = false }) {
	const { profile } = useAuth();
	const [data, setData] = (0, import_react.useState)(null);
	const [passed, setPassed] = (0, import_react.useState)(null);
	const [open, setOpen] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (homePage === null) return;
		let current = true;
		partOf(homePage, "ladder", ladderFrom, fetchMyLadder).then((d) => current && setData(d), () => void 0);
		return () => {
			current = false;
		};
	}, [homePage]);
	const ladder = data?.focus.ladder;
	const placed = data && ladder?.on ? placeProgress(data.facts, ladder, data.settings) : null;
	const progress = placed && {
		...placed,
		skills: placed.skills.filter((p) => p.skill.inAuto !== false)
	};
	const myId = profile?.id;
	const secureNow = progress ? progress.skills.filter((p) => p.status === "secure" && !p.passedOver).map((p) => p.skill.id) : null;
	const secureKey = secureNow?.join(",");
	(0, import_react.useEffect)(() => {
		if (!progress || !myId || !secureNow) return;
		const before = read(seenKey(myId));
		if (before === null) {
			write(seenKey(myId), secureNow.join(","));
			return;
		}
		const known = new Set(before.split(",").filter(Boolean));
		const fresh = progress.skills.filter((p) => secureNow.includes(p.skill.id) && !known.has(p.skill.id)).map((p) => p.skill.label);
		if (fresh.length) setPassed(fresh);
	}, [secureKey, myId]);
	if (!data || !progress) return null;
	const teacherSkills = hasFocus(data.focus) && isTeacherFocus(data.focus) ? data.focus.skills : [];
	function dismiss() {
		if (myId && secureNow) write(seenKey(myId), secureNow.join(","));
		setPassed(null);
	}
	const news = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [passed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "moved-up",
		role: "status",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				children: "🎉"
			}),
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "You moved up!" }),
			" ",
			passed.length === 1 ? passed[0] : `${passed[0]} and more`,
			" ",
			passed.length === 1 ? "is" : "are",
			" secure now."
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "button button--light-outline",
			onClick: dismiss,
			children: "Great!"
		})]
	}), !ladder.placed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "placement-offer",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Find your starting place before you play: about 10 quick questions, once only." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/placement",
			className: "button button--primary",
			children: "Find my starting place"
		})]
	})] });
	const path = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LadderPath, {
		progress,
		facts: data.facts,
		teacherSkills
	});
	if (folded) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "my-maths__path",
		children: [
			news,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "my-maths__count",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "🪜"
					}),
					" My path:",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
						progress.secureCount,
						" of ",
						progress.builtCount
					] }),
					" ",
					"skills secure"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "button button--light-outline my-maths__toggle",
				"aria-expanded": open,
				"aria-controls": "my-maths-path",
				onClick: () => setOpen(!open),
				children: open ? "Hide my path" : "Show my path"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				id: "my-maths-path",
				hidden: !open,
				children: path
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "panel",
		"aria-labelledby": "path-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				id: "path-title",
				className: "panel__title",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "🪜"
				}), " My maths path"]
			}),
			news,
			path
		]
	});
}
//#endregion
export { MathsPathCard as default };

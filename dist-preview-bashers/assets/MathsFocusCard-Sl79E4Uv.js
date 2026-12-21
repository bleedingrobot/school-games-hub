import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { r as LADDER } from "./ladder-DXE0-xb9.js";
import { c as isTeacherFocus, d as skillList, i as focusNote, o as hasFocus, t as AUTO_FOCUS, u as parseFocus } from "./focus-BKraHPbi.js";
import { n as fetchMyFocus, r as saveMyFocus, t as clearMyFocus } from "./focus-DrfIQcIq.js";
import { n as partOf } from "./Dashboard-ZHqQ2WLi.js";
//#region shared/maths/pat.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var PAT_TESTS = [
	{
		year: 3,
		label: "PAT Year 3 (Test 1A)",
		skills: [
			"facts-10",
			"shapes-2d-3d",
			"oclock",
			"story-20",
			"repeat-pattern",
			"clock-quarters",
			"name-fractions",
			"shape-names-y2",
			"tables-4",
			"tables-8",
			"groups-sentence",
			"place-1000",
			"compare-1000",
			"count-10-100",
			"order-numbers",
			"add-2digit",
			"story-100",
			"missing-y3",
			"pattern-y3",
			"area-squares",
			"coins-make",
			"fraction-names",
			"fraction-group",
			"polygon-sides",
			"units-y3",
			"calendar",
			"turns-lr",
			"symmetry",
			"likely-y4",
			"scales",
			"graphs"
		],
		focus: [
			"story-100",
			"graphs",
			"clock-quarters",
			"turns-lr",
			"fraction-group",
			"add-2digit",
			"coins-make",
			"missing-y3",
			"units-y3",
			"shape-names-y2",
			"count-10-100",
			"groups-sentence"
		]
	},
	{
		year: 4,
		label: "PAT Year 4 (Test 1)",
		skills: [
			"teens-add",
			"equal-groups-20",
			"half-quarter-of",
			"repeat-pattern",
			"fraction-compare-small",
			"shape-names-y2",
			"tables-5",
			"groups-sentence",
			"place-1000",
			"count-10-100",
			"order-numbers",
			"tens-in",
			"ordinals-big",
			"add-2digit",
			"story-100",
			"missing-y3",
			"tables-3",
			"pattern-steps",
			"area-squares",
			"cube-stack",
			"tables-8",
			"coins-make",
			"open-sentences",
			"balance-sides",
			"fraction-names",
			"fraction-compare-same",
			"tables-6",
			"units-y3",
			"calendar",
			"turns-lr",
			"symmetry",
			"likely-y4",
			"scales",
			"graphs",
			"metric-mm-km",
			"clock-minute",
			"time-past-to"
		],
		focus: [
			"calendar",
			"time-past-to",
			"fraction-compare-small",
			"likely-y4",
			"tables-8",
			"add-2digit",
			"story-100",
			"units-y3",
			"tens-in",
			"area-squares",
			"graphs",
			"coins-make"
		]
	},
	{
		year: 5,
		label: "PAT Year 5 (Test 2)",
		skills: [
			"groups-sentence",
			"tens-in",
			"add-2digit",
			"story-100",
			"missing-y3",
			"pattern-steps",
			"pattern-times",
			"area-squares",
			"coins-make",
			"place-10000",
			"count-4digit",
			"open-sentences",
			"balance-sides",
			"unit-fraction-of",
			"fraction-group",
			"fraction-add-same",
			"tables-7",
			"multiples",
			"calendar",
			"turns-lr",
			"symmetry",
			"likely-y4",
			"scales",
			"graphs",
			"times-2by1",
			"hundred-frame",
			"derived-facts",
			"compass-4",
			"money-y5"
		],
		focus: [
			"hundred-frame",
			"graphs",
			"scales",
			"balance-sides",
			"add-2digit",
			"fraction-add-same",
			"derived-facts",
			"fraction-group",
			"tables-7",
			"unit-fraction-of",
			"multiples",
			"turns-lr"
		]
	},
	{
		year: 6,
		label: "PAT Year 6 (Test 3)",
		skills: [
			"times-0-1",
			"tens-in",
			"tidy-tricks",
			"pattern-steps",
			"area-squares",
			"balance-sides",
			"fraction-names",
			"fraction-add-same",
			"turns-lr",
			"scales",
			"graphs",
			"times-2by1",
			"place-million",
			"hundred-frame",
			"derived-facts",
			"elapsed",
			"money-y5",
			"fraction-of",
			"equivalent-fractions",
			"chance-words",
			"spinner",
			"pattern-next",
			"ratio"
		],
		focus: [
			"tidy-tricks",
			"pattern-next",
			"fraction-of",
			"fraction-add-same",
			"scales",
			"balance-sides",
			"turns-lr",
			"hundred-frame",
			"graphs",
			"times-2by1",
			"money-y5",
			"derived-facts"
		]
	}
];
/** Every PAT-tagged skill, any test. */
var PAT_SKILL_IDS = new Set(PAT_TESTS.flatMap((t) => t.skills));
/** The PAT tests a skill is tagged for ("PAT Y4"), for a small label beside it. */
var patYearsOf = (skill) => PAT_TESTS.filter((t) => t.skills.includes(skill)).map((t) => t.year);
//#endregion
//#region src/maths/SkillPicker.tsx
/**
* The maths skills a focus can name, as tick boxes: one strand at a time (a row of strand buttons, each with how many are
* ticked), or every match for a search. Ticked skills show as chips at the top, so nothing picked is ever out of sight. Used by the teacher's Set focus screen and by a
* student choosing their own focus. Only skills the games can ask today are listed (the rest come as the ladder is built).
*/
var import_jsx_runtime = require_jsx_runtime();
var STAGE_NAMES = {
	"early-facts": "Early number facts",
	"times-tables": "Times tables",
	"place-value": "Place value",
	rounding: "Rounding",
	"order-of-operations": "Order of operations",
	"fractions-decimals-percentages": "Fractions, decimals and percentages",
	integers: "Negative numbers",
	algebra: "Algebra",
	"measurement-geometry": "Measurement and angles",
	"data-chance": "Data and chance"
};
/** The skills on offer, in ladder order. */
var OFFERED_SKILLS = LADDER.filter((s) => s.built);
function SkillPicker({ value, onChange, legend = "Skills", disabled = false, showPat = false }) {
	const id = (0, import_react.useId)();
	const stages = [...new Set(OFFERED_SKILLS.map((s) => s.stage))];
	const firstPicked = OFFERED_SKILLS.find((s) => value.includes(s.id))?.stage;
	const [stage, setStage] = (0, import_react.useState)(firstPicked ?? stages[0]);
	const [find, setFind] = (0, import_react.useState)("");
	const toggle = (skill) => onChange(OFFERED_SKILLS.map((s) => s.id).filter((s) => s === skill ? !value.includes(s) : value.includes(s)));
	const words = find.trim().toLowerCase();
	const patWord = (skill) => showPat && PAT_SKILL_IDS.has(skill) ? " pat" : "";
	const shown = words ? OFFERED_SKILLS.filter((s) => `${s.label} ${STAGE_NAMES[s.stage]}${patWord(s.id)}`.toLowerCase().includes(words)) : stage === "pat" ? OFFERED_SKILLS.filter((s) => PAT_SKILL_IDS.has(s.id)) : OFFERED_SKILLS.filter((s) => s.stage === stage);
	const offered = new Set(OFFERED_SKILLS.map((s) => s.id));
	const picked = OFFERED_SKILLS.filter((s) => value.includes(s.id));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
		className: "skill-picker",
		disabled,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", { children: legend }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "skill-picker__bar",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "skill-picker__find",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sr-only",
						children: "Find a skill"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "search",
						value: find,
						placeholder: "Find a skill (halves, ×7, angles…)",
						onChange: (e) => setFind(e.target.value)
					})]
				}), picked.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "skill-picker__clear",
					onClick: () => onChange([]),
					children: [
						"Clear ",
						picked.length,
						" picked"
					]
				})]
			}),
			picked.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "skill-picker__picked",
				"aria-label": "Picked skills",
				children: picked.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => toggle(s.id),
					"aria-label": `Take off ${s.label}`,
					children: [
						s.label,
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "×"
						})
					]
				}) }, s.id))
			}),
			!words && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "skill-picker__stages",
				role: "group",
				"aria-label": "Strand",
				children: [stages.map((st) => {
					const n = picked.filter((s) => s.stage === st).length;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"aria-pressed": st === stage,
						onClick: () => setStage(st),
						children: [STAGE_NAMES[st], n > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "skill-picker__count",
							children: n
						})]
					}, st);
				}), showPat && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					"aria-pressed": stage === "pat",
					onClick: () => setStage("pat"),
					children: ["PAT", picked.some((s) => PAT_SKILL_IDS.has(s.id)) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "skill-picker__count",
						children: picked.filter((s) => PAT_SKILL_IDS.has(s.id)).length
					})]
				})]
			}),
			showPat && !words && stage === "pat" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "skill-picker__pat",
				role: "group",
				"aria-label": "PAT focus",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "One tap sets a focus on the 12 skills each PAT test needs most (where our pupils scored lowest):" }), PAT_TESTS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => onChange(t.focus.filter((s) => offered.has(s))),
					children: t.label
				}, t.year))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "skill-picker__stage",
				role: "group",
				"aria-labelledby": `${id}-shown`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					id: `${id}-shown`,
					className: "sr-only",
					children: words ? `Skills matching ${find.trim()}` : stage === "pat" ? "PAT skills" : STAGE_NAMES[stage]
				}), shown.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "skill-picker__none",
					children: [
						"No skill matches “",
						find.trim(),
						"”."
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: shown.map((skill) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: value.includes(skill.id),
						onChange: () => toggle(skill.id)
					}),
					" ",
					skill.label,
					words && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "skill-picker__strand",
						children: STAGE_NAMES[skill.stage]
					}),
					showPat && (stage === "pat" || words) && PAT_SKILL_IDS.has(skill.id) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "skill-picker__strand",
						children: ["PAT ", patYearsOf(skill.id).map((y) => `Y${y}`).join(", ")]
					})
				] }) }, skill.id)) })]
			})
		]
	});
}
//#endregion
//#region src/components/MathsFocusCard.tsx
/**
* "My maths focus" on a student's home page: what the games are asking right now and why, and (when their teacher allows it, and
* no teacher focus is running) a way to pick their own skills or go back to auto. Loaded on its own so the maths code stays out of the
* home page's first download. On the home page it takes its part of the page's one request (`homePage`, null while that is on its
* way); anywhere else it asks for itself. Given the maths path (`path`), it becomes the home page's one "My maths" box, with the
* path under the focus.
*/
var errorText = (error) => error instanceof FriendlyError ? error.message : "Something went wrong. Please try again.";
function MathsFocusCard({ homePage, path }) {
	const [focus, setFocus] = (0, import_react.useState)(null);
	const [choosing, setChoosing] = (0, import_react.useState)(false);
	const [skills, setSkills] = (0, import_react.useState)([]);
	const [onlyThese, setOnlyThese] = (0, import_react.useState)(false);
	const [status, setStatus] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (homePage === null) return;
		let current = true;
		partOf(homePage, "focus", parseFocus, fetchMyFocus).catch(() => AUTO_FOCUS).then((f) => current && setFocus(f));
		return () => {
			current = false;
		};
	}, [homePage]);
	if (!focus) return null;
	const teacher = hasFocus(focus) && isTeacherFocus(focus);
	const note = focusNote(focus);
	const underneath = teacher && focus.canChoose && focus.own ? skillList(focus.own.skills) : null;
	function open() {
		const mine = focus?.own ?? (focus && focus.source === "student" ? focus : null);
		setSkills(mine?.skills ?? []);
		setOnlyThese(mine?.onlyThese ?? false);
		setChoosing(true);
		setStatus(null);
	}
	async function run(job, message) {
		setStatus("Saving…");
		try {
			setFocus(await job());
			setChoosing(false);
			setStatus(message);
		} catch (error) {
			setStatus(errorText(error));
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `panel focus-card${path ? " my-maths" : ""}`,
		"aria-labelledby": "focus-card-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				id: "focus-card-title",
				className: "panel__title",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "🎯"
					}),
					" ",
					path ? "My maths" : "My maths focus"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [note ?? "Auto: the games pick the next maths for you, starting with what you are ready for.", teacher && " You can’t change it until it ends."] }),
			underneath && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "focus-card__small",
				children: [
					"After that you go back to your own pick: ",
					underneath,
					"."
				]
			}),
			!teacher && !focus.canChoose && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "focus-card__small",
				children: "Your teacher has set the games to pick for you."
			}),
			!teacher && focus.canChoose && !choosing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "button button--light-outline",
				onClick: open,
				children: hasFocus(focus) ? "Change my focus" : "Pick my own focus"
			}),
			choosing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "focus-card__form",
				onSubmit: (e) => {
					e.preventDefault();
					run(() => saveMyFocus(skills, onlyThese), "Saved. The games use it from your next level or game.");
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkillPicker, {
						value: skills,
						onChange: setSkills,
						legend: "Which maths do you want to practise?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "focus-card__only",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: onlyThese,
							onChange: (e) => setOnlyThese(e.target.checked)
						}), " Only these (no questions from earlier skills)"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "focus-card__actions",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "button button--primary",
								disabled: skills.length === 0,
								children: "Save my focus"
							}),
							focus.own && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--light-outline",
								onClick: () => void run(clearMyFocus, "Back to auto."),
								children: "Back to auto"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "button button--light-outline",
								onClick: () => setChoosing(false),
								children: "Cancel"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "focus-card__status",
				children: status
			}),
			path
		]
	});
}
//#endregion
export { MathsFocusCard as default };

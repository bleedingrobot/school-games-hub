import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { t as useSetting } from "./useSetting-BROqE9cY.js";
import { it as wrongNote, lt as factKey, mt as TABLES, tt as mastery, ut as parseFactKey } from "./ladder-DXE0-xb9.js";
import { t as shortCache } from "./shortCache-aO8EVQRw.js";
import { i as SettingNumber, n as SettingChoice, t as SettingChips } from "./Settings-OMRfrYgt.js";
import { c as saveGemKeepSettings, i as fetchStudentGemKeep, n as fetchClassGemKeep, r as fetchGemKeepSettings } from "./gemKeep-BWkGF_kB.js";
import { t as CAMPAIGN } from "./levels-BH3VBaCF.js";
/* empty css                          */
//#region src/pages/TeacherGemKeep.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function errorText(error) {
	return error instanceof FriendlyError ? error.message : "Something went wrong. Please try again.";
}
var levelName = (id) => {
	const i = CAMPAIGN.findIndex((l) => l.id === id);
	return i < 0 ? id : `${i + 1}. ${CAMPAIGN[i].name}`;
};
var factLabel = (key) => {
	const f = parseFactKey(key);
	return f ? `${f.a} × ${f.b}` : key;
};
var share = (right, asked) => asked ? `${Math.round(right / asked * 100)}%` : "–";
var MASTERY = {
	"not-tried": {
		label: "Not tried",
		mark: "",
		about: "not asked yet"
	},
	learning: {
		label: "Learning",
		mark: "L",
		about: "still getting it wrong or slow"
	},
	secure: {
		label: "Secure",
		mark: "S",
		about: "right, getting quicker"
	},
	fluent: {
		label: "Fluent",
		mark: "F",
		about: "right and quick on two different days"
	}
};
/**
* The drawer on the Games table (docs/TEACHER-VIEW-PLAN.md, 4.5), for the header's class: Gem Keep's settings, then its class
* report. Gem Keep is always on, so there is no switch here.
*/
function GemKeepTeacherSettings({ classId }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GemKeepSettingsPanel, { classId }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GemKeepClassReport, { classId })] });
}
var MODES = [{
	value: "calm",
	label: "Calm",
	detail: "The game pauses while a question is up."
}, {
	value: "challenge",
	label: "Challenge",
	detail: "The game keeps going, slowly, while a question is up."
}];
var MISSING = [
	{
		value: "level-4",
		label: "From level 4"
	},
	{
		value: "always",
		label: "Always"
	},
	{
		value: "never",
		label: "Never"
	}
];
var toMissing = (m) => m === void 0 ? "level-4" : m ? "always" : "never";
var fromMissing = (m) => m === "level-4" ? void 0 : m === "always";
var ANSWERS = [{
	value: "typing",
	label: "Typing",
	detail: "Students type each answer."
}, {
	value: "choice",
	label: "Multiple choice",
	detail: "Students pick from four answers."
}];
var TABLE_CHIPS = TABLES.map((t) => ({
	value: t,
	label: `×${t}`
}));
function GemKeepSettingsPanel({ classId }) {
	const loaded = useSetting(() => fetchGemKeepSettings(classId), [classId]);
	const s = loaded.value;
	const latest = (0, import_react.useRef)(null);
	const queue = (0, import_react.useRef)(Promise.resolve());
	(0, import_react.useEffect)(() => {
		latest.current = loaded.value;
	}, [loaded.value]);
	function saver(key) {
		return (value) => {
			const run = queue.current.then(async () => {
				const before = latest.current;
				if (!before) throw new Error("not loaded");
				const next = {
					...before,
					[key]: value
				};
				latest.current = next;
				try {
					await saveGemKeepSettings(next, classId);
				} catch (error) {
					if (latest.current) latest.current = {
						...latest.current,
						[key]: before[key]
					};
					throw error;
				}
			});
			queue.current = run.catch(() => void 0);
			return run;
		};
	}
	const failed = loaded.failed;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "panel gk-teacher teacher__switch",
		"aria-labelledby": "gk-settings-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "gk-settings-title",
				className: "panel__title",
				children: "Gem Keep settings"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Changes reach students the next time they open Gem Keep." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingChoice, {
				label: "Questions",
				options: MODES,
				value: s?.mode ?? null,
				loadFailed: failed,
				save: saver("mode")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingChips, {
				label: "Times tables on",
				about: "Gem Keep asks from each pupil's maths ladder. Times tables switched off here are left out.",
				options: TABLE_CHIPS,
				value: s?.enabledTables ?? null,
				loadFailed: failed,
				save: saver("enabledTables")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingChoice, {
				label: "Missing numbers",
				about: "Questions like ? × 8 = 56. From level 4 means they start at the fourth level of the campaign.",
				options: MISSING,
				value: s ? toMissing(s.missingFactor) : null,
				loadFailed: failed,
				save: (m) => saver("missingFactor")(fromMissing(m))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingChoice, {
				label: "How students answer",
				options: ANSWERS,
				value: s ? s.multipleChoice ? "choice" : "typing" : null,
				loadFailed: failed,
				save: (a) => saver("multipleChoice")(a === "choice")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingNumber, {
				label: "Level Key pass mark",
				about: "Right answers out of 10 a student needs to pass a Level Key, which opens the next level. The Level Key is 5 questions, so this is halved: 8 means 4 of 5.",
				min: 5,
				max: 10,
				suffix: "out of 10",
				value: s?.keyPassMark ?? null,
				loadFailed: failed,
				save: saver("keyPassMark")
			})
		]
	});
}
/** How the class is getting on: its hardest facts and how far its students have got. */
function GemKeepClassReport({ classId }) {
	const [data, setData] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let current = true;
		setData(null);
		setFailed(null);
		fetchClassGemKeep(classId).then((d) => current && setData(d)).catch((error) => current && setFailed(errorText(error)));
		return () => {
			current = false;
		};
	}, [classId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "panel gk-teacher",
		"aria-labelledby": "gk-class-title",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
			id: "gk-class-title",
			className: "panel__title",
			children: ["Gem Keep: this class", data && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "panel__count",
				children: [data.players, " playing"]
			})]
		}), failed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "panel__empty",
			children: failed
		}) : !data ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "panel__empty",
			children: "Loading…"
		}) : data.players === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "panel__empty",
			children: "No students in this class have played Gem Keep since the new season started."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "gk-teacher__class",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "stats-table",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", { children: "Hardest facts (most often wrong)" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							children: "Fact"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							children: "Right"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							children: "Asked"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							children: "Students"
						})
					] }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: data.hardest.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						colSpan: 4,
						children: "Not enough answers yet."
					}) }) : data.hardest.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "row",
							children: factLabel(f.key)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: share(f.correct, f.attempts) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: f.attempts }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: f.students })
					] }, f.key)) })
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "stats-table",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", { children: "How far students have got" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							children: "Level"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							children: "Won"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							children: "Key passed"
						})
					] }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: CAMPAIGN.map((level) => {
						const row = data.levels.find((l) => l.levelId === level.id);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								children: levelName(level.id)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: row?.won ?? 0 }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: row?.keys ?? 0 })
						] }, level.id);
					}) })
				]
			})]
		})]
	});
}
var keysText = (keys) => `${keys} Level Key${keys === 1 ? "" : "s"} passed`;
/** One line for the student's folded Games row: "12 of 30 stars, 4 Level Keys passed", or nothing before they've played. */
async function gemKeepStudentSummary(student) {
	const data = await fetchStudentGemKeep(student);
	if (data.levels.length === 0) return null;
	return `${data.levels.reduce((n, l) => n + l.stars, 0)} of ${CAMPAIGN.length * 3} stars, ${keysText(data.levels.filter((l) => l.keyPassed).length)}`;
}
/** One student's Gem Keep, inside their panel on the teacher page. */
function GemKeepStudentPanel({ student }) {
	const [data, setData] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let current = true;
		fetchStudentGemKeep(student).then((d) => current && setData(d)).catch((error) => current && setFailed(errorText(error)));
		return () => {
			current = false;
		};
	}, [student]);
	if (failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "panel__empty",
		children: failed
	});
	if (!data) return null;
	if (data.levels.length === 0 && data.facts.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "gk-teacher__none",
		children: "Gem Keep: not played yet."
	});
	const stars = data.levels.reduce((n, l) => n + l.stars, 0);
	const keys = data.levels.filter((l) => l.keyPassed).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "gk-teacher__student",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
				className: "gk-teacher__heading",
				children: [
					"Gem Keep: ",
					stars,
					" of ",
					CAMPAIGN.length * 3,
					" stars, ",
					keysText(keys)
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "gk-teacher__levels",
				"aria-label": "Gem Keep levels",
				children: CAMPAIGN.map((level) => {
					const row = data.levels.find((l) => l.levelId === level.id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						"data-played": !!row || void 0,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "gk-teacher__level-name",
								children: levelName(level.id)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-label": `${row?.stars ?? 0} stars`,
								children: "★".repeat(row?.stars ?? 0) || "–"
							}),
							row?.keyPassed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-label": "Level Key passed",
								children: "🗝️"
							})
						]
					}, level.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FactGrid, { facts: data.facts })
		]
	});
}
/** The 12 × 12 grid: each square is one fact, coloured by how well it's known. */
function FactGrid({ facts }) {
	const byKey = new Map(facts.map((f) => [f.key, f]));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "gk-grid-wrap",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
			className: "gk-grid",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", { children: "Times tables: how well each fact is known" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
					scope: "col",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sr-only",
						children: "times"
					}), "×"]
				}), TABLES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
					scope: "col",
					children: c
				}, c))] }) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: TABLES.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
					scope: "row",
					children: r
				}), TABLES.map((c) => {
					const stats = byKey.get(factKey(r, c));
					const m = mastery(stats);
					const detail = (stats?.attempts ? `, ${stats.correct} of ${stats.attempts} right` : "") + (wrongNote(stats?.wrong) ? `. ${wrongNote(stats?.wrong)}` : "");
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
						"data-mastery": m,
						title: `${r} × ${c}: ${MASTERY[m].label}${detail}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: MASTERY[m].mark
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "sr-only",
							children: [
								r,
								" × ",
								c,
								": ",
								MASTERY[m].label,
								detail
							]
						})]
					}, c);
				})] }, r)) })
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "gk-grid__legend",
			"aria-label": "Key",
			children: Object.keys(MASTERY).map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "gk-grid__swatch",
				"data-mastery": m,
				"aria-hidden": "true",
				children: MASTERY[m].mark
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: MASTERY[m].label }),
				": ",
				MASTERY[m].about
			] })] }, m))
		})]
	});
}
/** The class's hardest times-tables facts, for the merged table on the Maths tab (stage 5). */
async function gemKeepHardest(classId) {
	return (await shortCache(`gem-keep:${classId}`, () => fetchClassGemKeep(classId))).hardest.map((f) => ({
		question: factLabel(f.key),
		topic: "Times tables",
		attempts: f.attempts,
		correct: f.correct,
		students: f.students
	}));
}
//#endregion
export { GemKeepStudentPanel, GemKeepTeacherSettings, gemKeepHardest, gemKeepStudentSummary };

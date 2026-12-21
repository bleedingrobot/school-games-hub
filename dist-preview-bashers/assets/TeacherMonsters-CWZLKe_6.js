import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { Ci as saveMonstersAlien, _i as fetchMonstersAlien, gi as fetchClassMonsters, hi as fetchClassAliens, vi as fetchMonstersSettings, yi as fetchStudentMonsters } from "./registry-CrLE76EO.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { t as useSetting } from "./useSetting-BROqE9cY.js";
import { G as TOPICS, O as EARLY_FACTS, W as BANDED_PACKS, Y as BandedPack, d as GENERATED, ut as parseFactKey } from "./ladder-DXE0-xb9.js";
import { t as shortCache } from "./shortCache-aO8EVQRw.js";
import { t as whenPlayed } from "./Dashboard-ZHqQ2WLi.js";
import { b as speciesOf } from "./rules-CUAl8mHs.js";
import { a as SettingToggle } from "./Settings-OMRfrYgt.js";
/* empty css                          */
//#region src/teacher/alerts.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* One line per student with saves or requests a game turned down this week: "Maths Monsters turned down 3 saves from Speedy
* Otter 27 this week". Made-up names only, since Today may be on a projector.
*/
function refusalAlerts(refusals, game, thing, now = Date.now()) {
	const since = now - 6048e5;
	const counts = /* @__PURE__ */ new Map();
	for (const r of refusals) {
		if (Date.parse(r.at) < since) continue;
		counts.set(r.name, (counts.get(r.name) ?? 0) + 1);
	}
	return [...counts].map(([name, n]) => ({
		id: `${game.id}:${name}`,
		text: `${game.name} turned down ${n === 1 ? `a ${thing}` : `${n} ${thing}s`} from ${name} this week`,
		section: `games/${game.id}`
	}));
}
//#endregion
//#region src/pages/TeacherMonsters.tsx
/**
* Maths Monsters on the teacher pages: where the questions come from and the class report (each topic's answers, the hardest
* questions, badges, saves the server check turned down) in the Games table's drawer, for the header's class; and each
* student's game. Loaded only when opened. The on/off switch is in the Games table row (src/games/monsters/teacher.ts).
*/
var import_jsx_runtime = require_jsx_runtime();
var errorText = (error) => error instanceof FriendlyError ? error.message : "Something went wrong. Please try again.";
/** The ladder's own packs, which Maths Monsters doesn't ask but whose records show here too. */
var LADDER_PACKS = {
	"early-facts": EARLY_FACTS,
	generated: GENERATED
};
var TOPIC_LABEL = {
	...Object.fromEntries(TOPICS.map((t) => [t.id, t.label])),
	...Object.fromEntries(Object.entries(LADDER_PACKS).map(([id, def]) => [id, def.label]))
};
var share = (right, asked) => asked ? `${Math.round(right / asked * 100)}%` : "–";
var packs = /* @__PURE__ */ new Map();
/** A question's key in words a teacher can read: "7 + 8", "7 × 8" or what kind of question it is. */
function keyLabel(pack, key) {
	const times = parseFactKey(key);
	if (times) return `${times.a} × ${times.b}`;
	const sum = /^(add|sub):(\d+)([+-])(\d+)$/.exec(key);
	if (sum) return `${sum[2]} ${sum[3] === "+" ? "+" : "−"} ${sum[4]}`;
	const definition = pack in BANDED_PACKS ? BANDED_PACKS[pack] : LADDER_PACKS[pack];
	if (definition) {
		if (!packs.has(pack)) packs.set(pack, new BandedPack(definition));
		return packs.get(pack).labelOf(key) ?? key;
	}
	return key;
}
var REASON = {
	stale: "saved from an out-of-date copy (another Chromebook?)",
	"pool-mismatch": "monsters or exp that no battle explains",
	badge: "a badge without a won Tower battle",
	paid: "a prize without a won battle",
	bag: "items that were never found",
	speed: "walked faster than possible",
	pace: "more battles than the steps allow",
	"answer-pace": "answers faster than a person can give",
	"answer-time": "answers with impossible times",
	"battle-answer": "a battle answer that didn’t add up"
};
var reasonText = (code) => REASON[code] ?? `check failed (${code})`;
/**
* The drawer on the Games table (docs/TEACHER-VIEW-PLAN.md, 4.5), for the header's class: where the questions come from, then the class report.
* The on/off switch is in the table row.
*/
function MonstersTeacherSettings({ classId }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonstersTopicsPanel, { classId }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonstersAlienPanel, { classId }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonstersClassReport, { classId })
	] });
}
/** Since 26 Nov 2026 every question comes from the student's maths ladder (or the focus set for them), like the other games. */
function MonstersTopicsPanel({ classId }) {
	const settings = useSetting(() => fetchMonstersSettings(classId), [classId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "panel gk-teacher teacher__switch",
		"aria-labelledby": "mm-settings-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "mm-settings-title",
				className: "panel__title",
				children: "Maths Monsters settings"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Every question comes from each student’s own ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "maths ladder" }),
				", the same as the other games, and every answer counts towards it. To aim it at particular skills, set a focus on the ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Set focus" }),
				" page. A monster’s type only decides who is strong against who."
			] }),
			settings.value?.enabled === false && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "panel__empty",
				children: "Maths Monsters is off for this class, so this only matters once it’s on."
			})
		]
	});
}
/**
* The alien world (docs/plans/monsters-alien-world/PLAN.md AW.10): the switch that keeps a class on Earth, and where each
* student is: Earth finished, landed, Star badges, aliens in the book, comet visitors, the Star Keeper.
*/
function MonstersAlienPanel({ classId }) {
	const alien = useSetting(() => fetchMonstersAlien(classId), [classId]);
	const [rows, setRows] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let current = true;
		setRows(null);
		setFailed(null);
		fetchClassAliens(classId).then((r) => current && setRows(r)).catch((error) => current && setFailed(errorText(error)));
		return () => {
			current = false;
		};
	}, [classId]);
	const yes = (on) => on ? "✓" : "–";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "panel gk-teacher",
		"aria-labelledby": "mm-alien-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "mm-alien-title",
				className: "panel__title",
				children: "Maths Monsters: the alien world"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Students who finish the whole Earth world (all 6 Tower badges, the 3 sleeping giants and the Teacher’s big question) can build a rocket and fly to",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: " Planet Numora" }),
				", where every monster is an alien. Turn this off to keep the class on Earth for now."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingToggle, {
				label: "Alien world",
				about: "On: students who finish Earth can fly to Planet Numora. Off: the rocket stays on its pad. Nothing is lost either way.",
				value: alien.value,
				loadFailed: alien.failed,
				save: (on) => saveMonstersAlien(on, classId)
			}),
			failed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "panel__empty",
				children: failed
			}) : !rows ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "panel__empty",
				children: "Loading…"
			}) : rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "panel__empty",
				children: "No students in this class have started Maths Monsters yet."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "stats-table",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", { children: "Where each student is" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							children: "Student"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							children: "Earth done"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							children: "Landed"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							children: "Star badges"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							children: "Aliens"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							children: "Comets"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							children: "Star Keeper"
						})
					] }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
							scope: "row",
							children: [r.name, r.realName && r.realName !== r.name ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
								" (",
								r.realName,
								")"
							] }) : null]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: yes(r.earthDone) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: yes(r.landed) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [r.starBadges, " of 6"] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: r.aliens }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: r.comets }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: yes(r.keeper) })
					] }, r.realName || r.name)) })
				]
			})
		]
	});
}
/** How the class is getting on: each topic, the hardest questions, badges, and saves the server check turned down. */
function MonstersClassReport({ classId }) {
	const [data, setData] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let current = true;
		setData(null);
		setFailed(null);
		fetchClassMonsters(classId).then((d) => current && setData(d)).catch((error) => current && setFailed(errorText(error)));
		return () => {
			current = false;
		};
	}, [classId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "panel gk-teacher",
		"aria-labelledby": "mm-class-title",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
			id: "mm-class-title",
			className: "panel__title",
			children: ["Maths Monsters: this class", data && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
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
			children: "No students in this class have started Maths Monsters yet."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "gk-teacher__class",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "stats-table",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", { children: "Each topic" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "col",
								children: "Topic"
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
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: data.topics.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								children: TOPIC_LABEL[t.pack] ?? t.pack
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: share(t.correct, t.attempts) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: t.attempts }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: t.students })
						] }, t.pack)) })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "gk-teacher__wide",
					tabIndex: 0,
					role: "group",
					"aria-label": "Hardest questions",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "stats-table",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", { children: "Hardest questions (most often wrong)" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									children: "Question"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									children: "Topic"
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
								colSpan: 5,
								children: "Not enough answers yet."
							}) }) : data.hardest.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "row",
									children: keyLabel(f.pack, f.key)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: TOPIC_LABEL[f.pack] ?? f.pack }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: share(f.correct, f.attempts) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: f.attempts }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: f.students })
							] }, `${f.pack}/${f.key}`)) })
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "stats-table",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", { children: "Tower badges" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							children: "Students with at least"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							children: "Students"
						})] }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: data.badges.map((n, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("th", {
							scope: "row",
							children: [
								i + 1,
								" badge",
								i === 0 ? "" : "s"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: n })] }, i)) })
					]
				}),
				data.refusals.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "stats-table",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", { children: "Saves the game turned down (last 2 weeks). Their last good save is untouched." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "col",
								children: "Student"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "col",
								children: "What was wrong"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "col",
								children: "When"
							})
						] }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: data.refusals.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								children: r.realName || r.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: reasonText(r.reason) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: whenPlayed(r.at) })
						] }, i)) })
					]
				})
			]
		})]
	});
}
var plural = (n, one) => `${n} ${one}${n === 1 ? "" : "s"}`;
/** One line for the student's folded Games row: "12 of 54 monsters, 2 of 6 badges", or nothing before they've played. */
async function monstersStudentSummary(student) {
	const data = await fetchStudentMonsters(student);
	if (!data.save) return null;
	return `${data.save.owned} of 54 monsters, ${data.save.badges} of 6 badges${data.refused > 0 ? `, ${plural(data.refused, "save")} turned down` : ""}`;
}
/** One student's Maths Monsters, inside their panel on the teacher page. */
function MonstersStudentPanel({ student }) {
	const [data, setData] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let current = true;
		fetchStudentMonsters(student).then((d) => current && setData(d)).catch((error) => current && setFailed(errorText(error)));
		return () => {
			current = false;
		};
	}, [student]);
	if (failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "panel__empty",
		children: failed
	});
	if (!data) return null;
	if (!data.save) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "gk-teacher__none",
		children: "Maths Monsters: not played yet."
	});
	const { save } = data;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "gk-teacher__student",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
				className: "gk-teacher__heading",
				children: [
					"Maths Monsters: ",
					save.owned,
					" of 54 monsters, ",
					save.badges,
					" of 6 badges"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Team: ",
				save.team.map((m) => `${speciesOf(m.species).name} (level ${m.level})`).join(", "),
				". Last saved ",
				whenPlayed(save.savedAt),
				".",
				data.refused > 0 && ` ${data.refused} save${data.refused === 1 ? "" : "s"} turned down this week.`
			] }),
			data.topics.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "stats-table",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", { children: "How they are getting on in each topic" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							children: "Topic"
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
							children: "Fluent facts"
						})
					] }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: data.topics.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "row",
							children: TOPIC_LABEL[t.pack] ?? t.pack
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: share(t.correct, t.attempts) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: t.attempts }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [
							t.fluent,
							" of ",
							t.facts
						] })
					] }, t.pack)) })
				]
			})
		]
	});
}
var classReport = (classId) => shortCache(`monsters:${classId}`, () => fetchClassMonsters(classId));
/** The class's hardest questions, for the merged table on the Maths tab (stage 5). */
async function monstersHardest(classId) {
	return (await classReport(classId)).hardest.map((f) => ({
		question: keyLabel(f.pack, f.key),
		topic: TOPIC_LABEL[f.pack] ?? f.pack,
		attempts: f.attempts,
		correct: f.correct,
		students: f.students
	}));
}
/** Saves the game turned down this week, for Today's "Needs you" (stage 5). */
async function monstersAlerts(classId) {
	return refusalAlerts((await classReport(classId)).refusals, {
		id: "monsters",
		name: "Maths Monsters"
	}, "save");
}
//#endregion
export { MonstersStudentPanel, MonstersTeacherSettings, TOPIC_LABEL, keyLabel, monstersAlerts, monstersHardest, monstersStudentSummary, refusalAlerts as t };

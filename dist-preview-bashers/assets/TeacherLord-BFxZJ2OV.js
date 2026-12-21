import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { ca as fetchLordSchoolSeason, da as resetLordHero, fa as saveLordChange, ha as saveLordSchoolSeason, la as fetchLordSettings, ma as saveLordLiveArena, pa as saveLordHoliday, sa as fetchClassLord, ua as fetchStudentLord } from "./registry-CrLE76EO.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { t as useSetting } from "./useSetting-BROqE9cY.js";
import { G as TOPICS } from "./ladder-DXE0-xb9.js";
import { t as shortCache } from "./shortCache-aO8EVQRw.js";
import "./events-Cj9h1v1j.js";
import { t as whenPlayed } from "./Dashboard-ZHqQ2WLi.js";
import { a as SettingToggle, i as SettingNumber, r as SettingDate } from "./Settings-OMRfrYgt.js";
/* empty css                          */
import { TOPIC_LABEL as TOPIC_LABEL$1, keyLabel, t as refusalAlerts } from "./TeacherMonsters-CWZLKe_6.js";
//#region src/pages/TeacherLord.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var errorText = (error) => error instanceof FriendlyError ? error.message : "Something went wrong. Please try again.";
var TOPIC_LABEL = {
	...Object.fromEntries(TOPICS.map((t) => [t.id, t.label])),
	...TOPIC_LABEL$1,
	money: "Gold and shopping",
	patterns: "Number patterns"
};
var topicLabel = (pack) => TOPIC_LABEL[pack] ?? pack;
var share = (right, asked) => asked ? `${Math.round(right / asked * 100)}%` : "–";
var REASON = {
	tampered: "a fight that didn’t play out the way it was sent",
	stale: "saved from an out-of-date copy (another Chromebook?)",
	"bad-request": "a request the game could not read",
	tools: "tried the test tools",
	proof: "a maths answer the game could not read",
	"proof-pack": "a question from the wrong topic",
	"proof-key": "a question the game never asked",
	"proof-answer": "an answer that was not a number",
	"proof-level": "a question too hard or too easy for the hero",
	"proof-params": "a question with numbers that did not fit",
	"proof-kind": "a times-table question of an unknown kind",
	"ask-ticket": "an answer to a question the game never asked",
	"ask-unmarked": "an answer the game had not checked",
	"ask-used": "one right answer used twice"
};
var reasonText = (code) => REASON[code] ?? `check failed (${code})`;
/**
* The drawer on the Games table (docs/TEACHER-VIEW-PLAN.md, 4.5), for the header's class: forest fights and the season date,
* then the class report. Questions come from each pupil's maths focus, set on the shared Set focus page. The on/off switch (which pauses the season clock) is in the table row.
*/
function LordTeacherSettings({ classId }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LordSettingsPanel, { classId }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LordClassReport, { classId })] });
}
function LordSettingsPanel({ classId }) {
	const settings = useSetting(() => fetchLordSettings(classId), [classId]);
	const school = useSetting(() => fetchLordSchoolSeason(), []);
	const s = settings.value;
	const schoolSeason = school.value?.live ? school.value.season : null;
	const live = schoolSeason !== null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [schoolSeason && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SchoolSeasonBox, { first: schoolSeason }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "panel gk-teacher teacher__switch",
		"aria-labelledby": "dm-settings-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "dm-settings-title",
				className: "panel__title",
				children: live ? "Dragon Maths for this class" : "Dragon Maths settings"
			}),
			s && !s.enabled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "panel__empty",
				children: live ? "Dragon Maths is off for this class, so this only matters once it’s on. The school’s seasons carry on while it’s off." : s.pausedSince ? `Dragon Maths has been off for this class since ${s.pausedSince}, so its season clock is paused. Switch it on in the Games table to carry on the season where it left off.` : "Dragon Maths is off for this class, so this only matters once it’s on."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingNumber, {
				label: "Forest fights a day",
				about: "Pupils get the new number from their next day. Unused fights pile up for a missed day or two.",
				min: 1,
				max: 30,
				value: s?.forestPerDay ?? null,
				loadFailed: settings.failed,
				save: (forestPerDay) => saveLordChange({ forestPerDay }, classId)
			}),
			!live && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingDate, {
				label: "First day of season 1",
				about: "Seasons run 35 days, one after the other, from this day. Each new season everyone starts again at level 1 (dragon stars, achievements and the Hall of Heroes stay). Saving a date also ends a pause: the seasons count from the new date.",
				value: school.value ? s?.seasonStart ?? null : null,
				loadFailed: settings.failed || school.failed,
				save: (seasonStart) => saveLordChange({ seasonStart }, classId)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "panel__empty",
				children: "Dragon Maths asks each pupil questions from their maths focus, like the other maths games. Change it on the Set focus page."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingToggle, {
				label: "Classmate clashes",
				about: "Pupils with Dragon Maths open can challenge a classmate to a live arena clash: each round both pick Hammer, Sword or Net and answer a maths question. Same class only, no chat. The winner gets gold and the other side half that, for the first 3 clashes a day. Off to start. Practice clashes against computer heroes are always on.",
				value: s ? s.liveArena === true : null,
				loadFailed: settings.failed,
				save: (on) => saveLordLiveArena(on, classId)
			})
		]
	})] });
}
var longDate = (day) => (/* @__PURE__ */ new Date(`${day}T00:00:00Z`)).toLocaleDateString("en-NZ", {
	day: "numeric",
	month: "short",
	timeZone: "UTC"
});
/** "Season 3 for the whole school, 12 days left." and, while paused, since when. */
function schoolSeasonLine(season) {
	if (season.pausedSince) {
		const where = season.number ? `Season ${season.number} for the whole school, ${season.daysLeft === 0 ? "on its last day" : `${season.daysLeft} days left`}.` : "";
		return `Paused for the holidays since ${longDate(season.pausedSince)}. ${where}`.trim();
	}
	if (season.number) return `Season ${season.number} for the whole school, ${season.daysLeft === 0 ? "last day" : `${season.daysLeft} ${season.daysLeft === 1 ? "day" : "days"} left`}.`;
	if (season.startsIn !== null) return `Season 1 starts in ${season.startsIn} ${season.startsIn === 1 ? "day" : "days"} for the whole school.`;
	return "Season 1 starts for the whole school when a class switches Dragon Maths on.";
}
/**
* The school's one season date and holiday pause (docs/DRAGON-SCHOOL-SEASON.md, 2.5). A school admin sets them here until the
* Admin page (stage 6); every other teacher sees where the season is, read-only.
*/
function SchoolSeasonBox({ first }) {
	const [season, setSeason] = (0, import_react.useState)(first);
	(0, import_react.useEffect)(() => setSeason(first), [first]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "panel gk-teacher teacher__switch",
		"aria-labelledby": "dm-school-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "dm-school-title",
				className: "panel__title",
				children: "Seasons (whole school)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				children: schoolSeasonLine(season)
			}),
			season.canChange ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingDate, {
				label: "First day of season 1 (whole school)",
				about: "Every class's seasons run 35 days, one after the other, from this day. Each new season everyone starts again at level 1 (dragon stars, achievements, points and the Hall of Heroes stay). You can move it earlier (the next season starts sooner) but not so late that the season number would go down.",
				value: season.start ?? "",
				save: async (start) => setSeason(await saveLordSchoolSeason(start))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingToggle, {
				label: "Holiday pause (whole school)",
				about: "On closes Dragon Maths for every class and stops the season clock. Off opens it again for every class that has it on, and the season carries on where it left off.",
				value: season.pausedSince !== null,
				save: async (on) => setSeason(await saveLordHoliday(on))
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Set by a school admin." })
		]
	});
}
/** How the class is getting on: its season, heroes at each level, the hardest questions, the Hall of Heroes and refused requests. */
function LordClassReport({ classId }) {
	const [data, setData] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let current = true;
		setData(null);
		setFailed(null);
		fetchClassLord(classId).then((d) => current && setData(d)).catch((error) => current && setFailed(errorText(error)));
		return () => {
			current = false;
		};
	}, [classId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "panel gk-teacher",
		"aria-labelledby": "dm-class-title",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
			id: "dm-class-title",
			className: "panel__title",
			children: ["Dragon Maths: this class", data && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "panel__count",
				children: [data.thisSeason, " playing this season"]
			})]
		}), failed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "panel__empty",
			children: failed
		}) : !data ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "panel__empty",
			children: "Loading…"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "gk-teacher__class",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: data.season.number ? `Season ${data.season.number}, ${data.season.daysLeft === 0 ? "last day" : `${data.season.daysLeft} days left`}. ${data.players} ${data.players === 1 ? "pupil has" : "pupils have"} a hero.` : "The first season has not started yet." }),
				data.season.number && data.thisSeason > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "stats-table",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", { children: "Heroes at each level this season" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							children: "Level"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							children: "Heroes"
						})] }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: data.levels.map((n, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "row",
							children: i + 1 === 12 ? `${i + 1} (the dragon is next)` : i + 1
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: n })] }, i)) })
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
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: topicLabel(f.pack) }),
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
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", { children: "Hall of Heroes" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "col",
								children: "Season"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "col",
								children: "Hero"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "col",
								children: "Dragons beaten"
							})
						] }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: data.hall.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							colSpan: 3,
							children: "Nobody has beaten the Red Dragon yet."
						}) }) : data.hall.map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								children: h.season
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: h.realName || h.name }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: h.kills })
						] }, i)) })
					]
				}),
				data.refusals.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "stats-table",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", { children: "Requests the game turned down (last 2 weeks). Nothing was changed for them." }),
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
/** One line for the student's folded Games row: "Level 5 mage, season 2, 1 dragon star", or nothing without a hero. */
async function lordStudentSummary(student) {
	const { hero, refused } = await fetchStudentLord(student);
	if (!hero) return null;
	return `Level ${hero.level} ${hero.heroClass}, season ${hero.season}${hero.stars > 0 ? `, ${plural(hero.stars, "dragon star")}` : ""}${refused > 0 ? `, ${plural(refused, "request")} turned down` : ""}`;
}
/** One student's Dragon Maths, inside their panel on the teacher page. */
function LordStudentPanel({ student }) {
	const [data, setData] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(null);
	const [confirming, setConfirming] = (0, import_react.useState)(false);
	const [status, setStatus] = (0, import_react.useState)(null);
	const [version, setVersion] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		let current = true;
		fetchStudentLord(student).then((d) => current && setData(d)).catch((error) => current && setFailed(errorText(error)));
		return () => {
			current = false;
		};
	}, [student, version]);
	async function reset() {
		setStatus("Resetting…");
		try {
			await resetLordHero(student);
			setConfirming(false);
			setStatus("Done. They will pick a class next time they play.");
			setVersion((v) => v + 1);
		} catch (error) {
			setStatus(errorText(error));
		}
	}
	if (failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "panel__empty",
		children: failed
	});
	if (!data) return null;
	if (!data.hero) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "gk-teacher__none",
		children: "Dragon Maths: no hero."
	}), status && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "status",
		className: "teacher__status",
		children: status
	})] });
	const { hero } = data;
	const stats = hero.stats;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "gk-teacher__student",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
				className: "gk-teacher__heading",
				children: [
					"Dragon Maths: level ",
					hero.level,
					" ",
					hero.heroClass,
					", season ",
					hero.season,
					hero.stars > 0 && `, ${hero.stars} dragon ${hero.stars === 1 ? "star" : "stars"}`
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Last saved ",
				whenPlayed(hero.savedAt),
				".",
				stats && ` All seasons: ${stats.forestWins} forest wins, ${stats.masterWins} masters, ${stats.arenaWins} arena wins, ${stats.riddles} right answers, ${stats.dragons} dragons.`,
				data.refused > 0 && ` ${data.refused} request${data.refused === 1 ? "" : "s"} turned down this week.`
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
							children: topicLabel(t.pack)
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
			}),
			data.hardest.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "stats-table",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", { children: "Their hardest questions (most often wrong)" }),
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
						})
					] }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: data.hardest.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "row",
							children: keyLabel(f.pack, f.key)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: topicLabel(f.pack) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: share(f.correct, f.attempts) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: f.attempts })
					] }, `${f.pack}/${f.key}`)) })
				]
			}),
			confirming ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Start this hero again from level 1? Their points, achievements and Hall of Heroes entries stay.",
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--danger",
					onClick: () => void reset(),
					children: "Yes, reset the hero"
				}),
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light-outline",
					onClick: () => setConfirming(false),
					children: "Cancel"
				})
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "button button--light-outline",
				onClick: () => setConfirming(true),
				children: "Reset this hero…"
			}),
			status && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "teacher__status",
				children: status
			})
		]
	});
}
var classReport = (classId) => shortCache(`dragon-maths:${classId}`, () => fetchClassLord(classId));
/** The class's hardest questions, for the merged table on the Maths tab (stage 5). */
async function lordHardest(classId) {
	return (await classReport(classId)).hardest.map((f) => ({
		question: keyLabel(f.pack, f.key),
		topic: topicLabel(f.pack),
		attempts: f.attempts,
		correct: f.correct,
		students: f.students
	}));
}
/** Requests the game turned down this week, for Today's "Needs you" (stage 5). */
async function lordAlerts(classId) {
	const data = await classReport(classId);
	return refusalAlerts(data.refusals, {
		id: "dragon-maths",
		name: "Dragon Maths"
	}, "request");
}
//#endregion
export { LordStudentPanel, LordTeacherSettings, lordAlerts, lordHardest, lordStudentSummary };

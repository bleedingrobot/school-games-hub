import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { Bl as fetchClansEnabled } from "./registry-CrLE76EO.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { t as useSetting } from "./useSetting-BROqE9cY.js";
import { t as shortCache } from "./shortCache-aO8EVQRw.js";
import { t as whenPlayed } from "./Dashboard-ZHqQ2WLi.js";
import { t as Link } from "./lib-BpAMa-ZI.js";
import { n as useAuth } from "./AuthContext-bSOSpC-1.js";
import { a as SettingToggle, i as SettingNumber } from "./Settings-OMRfrYgt.js";
import { _ as saveClanMathsSettings, a as fetchClanRaidsEnabled, b as startClansNewSeason, c as fetchClassClanMaths, d as kindLabel, f as listHeroNames, ft as MEMBER_NAMES, g as saveClanLiveDuels, h as resetClan, i as fetchClanMathsStudent, n as fetchClanLiveDuels, r as fetchClanMathsSettings, s as fetchClanTypedNames, t as fetchClanInfo, v as saveClanRaidsEnabled, y as saveClanTypedNames } from "./clans-BV7Ux6h7.js";
/* empty css                          */
//#region src/pages/teacher-clans.css
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
//#endregion
//#region src/pages/TeacherClans.tsx
/**
* Clan Quest on the teacher pages. In the Games table's drawer, for the header's class: made-up hero names, the maths
* settings, raids on classmates and the class report. Under Students: the fame season (with the other seasons) and each pupil's clan, with a button to reset it.
* Loaded only when opened. The on/off switch is in the Games table row (src/games/clans/teacher.ts).
*/
var import_jsx_runtime = require_jsx_runtime();
var errorText = (error) => error instanceof FriendlyError ? error.message : "Something went wrong. Please try again.";
/**
* The drawer on the Games table (docs/TEACHER-VIEW-PLAN.md, 4.5): the class's settings and report. (The village groups went with
* "My Village" on 28 Oct 2026: every clan builds its own village, so there is nothing for a teacher to set up.)
*/
function ClansTeacherSettings({ classId }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClansSettingsPanel, { classId }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClansClassReport, { classId })] });
}
/** Made-up hero names, the maths settings and raids on classmates, for one class. Each saves at once. */
function ClansSettingsPanel({ classId }) {
	const enabled = useSetting(() => fetchClansEnabled(classId), [classId]);
	const typedNames = useSetting(() => fetchClanTypedNames(classId), [classId]);
	const raids = useSetting(() => fetchClanRaidsEnabled(classId), [classId]);
	const duels = useSetting(() => fetchClanLiveDuels(classId), [classId]);
	const maths = useSetting(() => fetchClanMathsSettings(classId), [classId]);
	const m = maths.value;
	const queue = (0, import_react.useRef)(Promise.resolve());
	(0, import_react.useEffect)(() => {
		queue.current = Promise.resolve();
	}, [classId]);
	function saver(key) {
		return (value) => {
			const run = queue.current.then(() => saveClanMathsSettings({ [key]: value }, classId));
			queue.current = run.catch(() => void 0);
			return run;
		};
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "panel gk-teacher teacher__switch",
		"aria-labelledby": "cq-settings-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "cq-settings-title",
				className: "panel__title",
				children: "Clan Quest settings"
			}),
			enabled.value === false && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "panel__empty",
				children: "Clan Quest is off for this class, so these only matter once it’s on."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingToggle, {
				label: "Made-up hero names",
				about: "On: pupils can pick a hero name from the list or type their own (letters only, up to 12, rude words refused). Only the pupil and you see hero names. Off: names come from the list; names already made are kept.",
				value: typedNames.value,
				loadFailed: typedNames.failed,
				save: async (on) => {
					await saveClanTypedNames(on, classId);
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Maths" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Clan Quest’s questions come from each child’s own maths.",
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: `/teacher/${classId}/maths`,
					children: "Set a focus on the Set focus page."
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingNumber, {
				label: "Mine fights a day",
				about: "Everyone’s mine fights come back at midnight.",
				min: 1,
				max: 30,
				value: m?.fightsPerDay ?? null,
				loadFailed: maths.failed,
				save: saver("fightsPerDay")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "panel__empty",
				children: "There is no Practice Mode: nothing in Clan Quest is a test."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Raids" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingToggle, {
				label: "Village Raids on classmates",
				about: "Clans raid a computer-played copy of a classmate's village, 3 times a day. Nobody ever loses gold, heroes, troops or buildings: both sides are paid by the game.",
				value: raids.value,
				loadFailed: raids.failed,
				save: async (on) => {
					await saveClanRaidsEnabled(on, classId);
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingToggle, {
				label: "Live duels",
				about: "Two classmates' clans duel live, round by round (Charge, Volley or Shield Wall, then a maths question). Clan names only, three ready-made cheers, no chat. Nobody loses anything. On to start.",
				value: duels.value,
				loadFailed: duels.failed,
				save: async (on) => {
					await saveClanLiveDuels(on, classId);
				}
			})
		]
	});
}
var share = (k) => k.attempts > 0 ? `${Math.round(100 * k.correct / k.attempts)}%` : "–";
/** How the class is getting on with Clan Quest's story questions: no pupil names. */
function ClansClassReport({ classId }) {
	const [data, setData] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let current = true;
		setData(null);
		setFailed(null);
		fetchClassClanMaths(classId).then((d) => current && setData(d)).catch((error) => current && setFailed(errorText(error)));
		return () => {
			current = false;
		};
	}, [classId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "panel gk-teacher",
		"aria-labelledby": "cq-class-title",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			id: "cq-class-title",
			className: "panel__title",
			children: "Clan Quest maths: this class"
		}), failed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "panel__empty",
			children: failed
		}) : !data ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "panel__empty",
			children: "Loading…"
		}) : data.players === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "panel__empty",
			children: "Nobody has answered a Clan Quest question yet."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "gk-teacher__class",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					data.players,
					" ",
					data.players === 1 ? "pupil has" : "pupils have",
					" answered Clan Quest questions. Only you can see this."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "gk-teacher__wide",
					tabIndex: 0,
					role: "group",
					"aria-label": "Questions most often wrong",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "stats-table",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", { children: "Questions most often wrong" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									children: "Question"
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
									children: "Pupils"
								})
							] }) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: data.hardest.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								colSpan: 4,
								children: "Nothing has been wrong often enough to list yet."
							}) }) : data.hardest.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "row",
									children: kindLabel(k.key)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: share(k) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: k.attempts }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: k.students })
							] }, k.key)) })
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", { children: "Every kind of question" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "gk-teacher__wide",
					tabIndex: 0,
					role: "group",
					"aria-label": "Every kind of question",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "stats-table",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", { children: "Every kind of question" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "col",
									children: "Question"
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
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: data.kinds.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "row",
									children: kindLabel(k.key)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: share(k) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: k.attempts })
							] }, k.key)) })
						]
					})
				})] })
			]
		})]
	});
}
/**
* A new fame season: every clan's fame goes back to 0; clans, gold, levels and achievements stay. It sits with the other
* seasons at the bottom of the teacher page (the game's SeasonPanels). The database only touches the pupils in the classes
* this teacher teaches, or every pupil at the school for a school admin.
*/
function ClansSeasonPanel() {
	const { profile } = useAuth();
	const isAdmin = profile?.school_admin === true;
	const [season, setSeason] = (0, import_react.useState)(null);
	const [asking, setAsking] = (0, import_react.useState)(false);
	const [typed, setTyped] = (0, import_react.useState)("");
	const [status, setStatus] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		fetchClanMathsSettings().then((s) => setSeason(s.season), () => void 0);
	}, []);
	async function start() {
		setStatus("Starting…");
		try {
			const out = await startClansNewSeason(typed);
			setSeason(out.season);
			setAsking(false);
			setTyped("");
			setStatus(`Season ${out.season} has begun. Every clan’s fame is 0 again. Clans, gold, levels and achievements stay.`);
		} catch (error) {
			setStatus(errorText(error));
		}
	}
	if (season === null) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "panel gk-teacher teacher__switch",
		"aria-labelledby": "cq-season-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "cq-season-title",
				className: "panel__title",
				children: "Clan Quest fame season"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"It is season ",
				season,
				". Fame is what the scoreboard ranks clans by. A new season sets fame back to 0 and keeps everything else, for",
				" ",
				isAdmin ? "every pupil at the school." : "the pupils in the classes you teach.",
				" ",
				"(The school-wide “new points season” below only clears Clan Quest’s points, not fame.)"
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Clan Quest seasons follow the Dragon Maths season dates (5 weeks). When the season clock is on, every clan starts fresh at each new season; badges and the Hall of Legends stay." }),
			asking ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
					"Type NEW SEASON to confirm",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						value: typed,
						onChange: (e) => setTyped(e.target.value)
					})
				] }),
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "button button--danger",
					disabled: typed !== "NEW SEASON",
					onClick: () => void start(),
					children: ["Start season ", season + 1]
				}),
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light-outline",
					onClick: () => {
						setAsking(false);
						setTyped("");
					},
					children: "Cancel"
				})
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "button button--light-outline",
				onClick: () => setAsking(true),
				children: "Start a new season…"
			}),
			status && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "gk-teacher__status",
				children: status
			})
		]
	});
}
/** One line for the student's folded Games row: "Red Banner, day 4, average level 3.5", or nothing without a clan. */
async function clansStudentSummary(student) {
	const info = await fetchClanInfo(student);
	if (!info) return null;
	return `${info.name}, day ${info.day}, average level ${info.averageLevel}`;
}
function ClansStudentPanel({ student }) {
	const [info, setInfo] = (0, import_react.useState)(void 0);
	const [maths, setMaths] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(null);
	const [confirming, setConfirming] = (0, import_react.useState)(false);
	const [status, setStatus] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let current = true;
		setInfo(void 0);
		setMaths(null);
		fetchClanMathsStudent(student).then((m) => current && setMaths(m), () => void 0);
		fetchClanInfo(student).then((d) => current && setInfo(d), (error) => current && setFailed(errorText(error)));
		return () => {
			current = false;
		};
	}, [student]);
	async function listNames() {
		setStatus("Changing the names…");
		try {
			const changed = await listHeroNames(student);
			setInfo(await fetchClanInfo(student));
			setStatus(changed === 0 ? "There were no made-up names to change." : `Done. ${changed === 1 ? "One name was" : `${changed} names were`} swapped for names from the list.`);
		} catch (error) {
			setStatus(errorText(error));
		}
	}
	async function reset() {
		setStatus("Resetting…");
		try {
			await resetClan(student);
			setConfirming(false);
			setInfo(null);
			setStatus("Done. They will make a new clan next time they open Clan Quest.");
		} catch (error) {
			setStatus(errorText(error));
		}
	}
	if (failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "panel__empty",
		children: failed
	});
	if (info === void 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "gk-teacher",
		"aria-label": "Clan Quest",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Clan Quest" }),
			info ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: info.name }),
					": day ",
					info.day,
					", average level",
					" ",
					info.averageLevel,
					", ",
					info.gold,
					" gold, ",
					info.followers,
					" followers,",
					" ",
					info.fightsLeft,
					" mine fights left today",
					info.inFight ? " (in the middle of a fight)" : "",
					". Last played",
					" ",
					whenPlayed(info.lastPlayed),
					".",
					maths?.fame != null && ` Fame ${maths.fame}.`
				] }),
				info.heroes && info.heroes.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Heroes: ",
					info.heroes.join(", "),
					".",
					" ",
					info.heroes.some((h) => !MEMBER_NAMES.includes(h)) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light-outline",
						onClick: () => void listNames(),
						children: "Swap made-up names for list names"
					})
				] }),
				maths && maths.kinds.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Maths in Clan Quest (hardest first; only you see this):" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: maths.kinds.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					kindLabel(k.key),
					": ",
					k.correct,
					" of ",
					k.attempts,
					" right"
				] }, k.key)) })] }),
				confirming ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Delete this clan so they can make a new one? Their points and achievements stay.",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--danger",
						onClick: () => void reset(),
						children: "Yes, reset the clan"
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
					children: "Reset this clan…"
				})
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "panel__empty",
				children: "No clan yet."
			}),
			status && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "gk-teacher__status",
				children: status
			})
		]
	});
}
/** The class's hardest kinds of question, for the merged table on the Maths tab (stage 5). */
async function clansHardest(classId) {
	return (await shortCache(`clan-quest:${classId}`, () => fetchClassClanMaths(classId))).hardest.map((k) => ({
		question: kindLabel(k.key),
		topic: null,
		attempts: k.attempts,
		correct: k.correct,
		students: k.students ?? 0
	}));
}
//#endregion
export { ClansSeasonPanel, ClansStudentPanel, ClansTeacherSettings, clansHardest, clansStudentSummary };

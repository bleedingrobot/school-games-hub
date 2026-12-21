import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { Ba as resetIslesIsland, Fa as fetchIslesClass, Ia as fetchIslesHalls, La as fetchIslesSettings, Ra as fetchIslesStudent, Va as saveIslesSetting } from "./registry-CrLE76EO.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { t as useSetting } from "./useSetting-BROqE9cY.js";
import { D as LIGHTHOUSE } from "./engine-L9p6a3vm.js";
import { t as whenPlayed } from "./Dashboard-ZHqQ2WLi.js";
import { a as SettingToggle } from "./Settings-OMRfrYgt.js";
/* empty css                          */
//#region src/pages/TeacherIsles.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var errorText = (error) => error instanceof FriendlyError ? error.message : "Something went wrong. Please try again.";
var PLACE = [
	"",
	"1st",
	"2nd",
	"3rd"
];
var lighthouseText = (stages) => stages >= LIGHTHOUSE.length ? "lit" : `${stages} of ${LIGHTHOUSE.length}`;
var when = (ended) => (/* @__PURE__ */ new Date(`${ended}T12:00:00Z`)).toLocaleDateString("en-NZ", {
	day: "numeric",
	month: "long",
	year: "numeric",
	timeZone: "UTC"
});
/** A class's Hall of the Skies: each season's top 3 islands by island worth, and every lit Lighthouse. */
function HallTable({ seasons, caption }) {
	if (!seasons.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "panel__empty",
		children: "No Hall of the Skies yet: the first is made at the next New Season."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
		className: "stats-table",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", { children: caption }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
					scope: "col",
					children: "Season ending"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
					scope: "col",
					children: "Place"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
					scope: "col",
					children: "Student"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
					scope: "col",
					children: "Island"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
					scope: "col",
					children: "Worth"
				})
			] }) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: seasons.flatMap((s) => s.entries.map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: when(s.ended) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: e.place ? PLACE[e.place] : "Lit the Lighthouse" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
					scope: "row",
					children: e.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: e.islandName ?? "–" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: e.worth })
			] }, `${s.ended}-${i}`))) })
		]
	});
}
/** The drawer on the Games table, for the header's class. */
function IslesTeacherSettings({ classId }) {
	const settings = useSetting(() => fetchIslesSettings(classId), [classId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "panel teacher__switch",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingToggle, {
			label: "Sky Races",
			about: "On: students can race their sky-boat against the Gull Riders or a classmate’s island, twice a day. Each right answer is a gust of wind. Nobody loses anything in a race.",
			value: settings.value?.races ?? null,
			loadFailed: settings.failed,
			save: (on) => saveIslesSetting({ races: on }, classId)
		}), settings.value?.enabled === false && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "panel__empty",
			children: "Sky Isles is off for this class, so this only matters once it’s on."
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IslesClassReportPanel, { classId })] });
}
function IslesClassReportPanel({ classId }) {
	const [data, setData] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let current = true;
		setData(null);
		setFailed(null);
		fetchIslesClass(classId).then((d) => current && setData(d)).catch((error) => current && setFailed(errorText(error)));
		return () => {
			current = false;
		};
	}, [classId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "panel gk-teacher",
		"aria-labelledby": "si-class-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "si-class-title",
				className: "panel__title",
				children: "Sky Isles: this class"
			}),
			failed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "panel__empty",
				children: failed
			}),
			data && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				data.students.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "stats-table",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", { children: "Each student’s island this season" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "col",
								children: "Student"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "col",
								children: "Island"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "col",
								children: "Building spots"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "col",
								children: "Lighthouse"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "col",
								children: "Turns"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "col",
								children: "Last played"
							})
						] }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: data.students.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								children: s.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: s.islandName ?? "–" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: s.spots }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: lighthouseText(s.lighthouse) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: s.turns }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: s.lastPlayed ? whenPlayed(s.lastPlayed) : "–" })
						] }, s.id)) })
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "panel__empty",
					children: "Nobody in this class has an island yet."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "gk-teacher__heading",
					children: "Hall of the Skies"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HallTable, {
					seasons: data.hall,
					caption: "This class’s Hall of the Skies"
				})
			] })
		]
	});
}
/** One line for the student's folded Games row: "11 building spots, Lighthouse 2 of 4, 30 turns", or nothing before they've played. */
async function islesStudentSummary(student) {
	const s = await fetchIslesStudent(student);
	if (!s) return null;
	return `${s.spots} building spots, Lighthouse ${lighthouseText(s.lighthouse)}, ${s.turns} turn${s.turns === 1 ? "" : "s"}`;
}
/** One student's island, inside their panel on the teacher page, with "start their island again". */
function IslesStudentPanel({ student }) {
	const [data, setData] = (0, import_react.useState)(void 0);
	const [failed, setFailed] = (0, import_react.useState)(null);
	const [confirming, setConfirming] = (0, import_react.useState)(false);
	const [status, setStatus] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let current = true;
		fetchIslesStudent(student).then((d) => current && setData(d)).catch((error) => current && setFailed(errorText(error)));
		return () => {
			current = false;
		};
	}, [student]);
	async function reset() {
		setStatus("Starting again…");
		try {
			await resetIslesIsland(student);
			setConfirming(false);
			setData(null);
			setStatus("Done. They get a fresh island next time they play. Their achievements, points, island name and Sky Keeper stay.");
		} catch (error) {
			setStatus(errorText(error));
		}
	}
	if (failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "panel__empty",
		children: failed
	});
	if (data === void 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "gk-teacher__student",
		"aria-label": "Sky Isles",
		children: [data ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
				className: "gk-teacher__heading",
				children: [
					"Sky Isles: ",
					data.islandName ?? "an island with no name yet",
					", ",
					data.spots,
					" building spots"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Sky Lighthouse ",
				lighthouseText(data.lighthouse),
				". ",
				data.turns,
				" turns played this season, ",
				data.islanders,
				" islanders, ",
				data.decorations,
				" decorations,",
				" ",
				data.racesWon,
				" Sky Races won.",
				data.lastPlayed && ` Last played ${whenPlayed(data.lastPlayed)}.`
			] }),
			confirming ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Start this student’s island again? They lose this season’s island. Achievements, points, the island’s name and the Hall of the Skies stay.",
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--danger",
					onClick: () => void reset(),
					children: "Yes, start again"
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
				children: "Start this student’s island again…"
			})
		] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "gk-teacher__none",
			children: "Sky Isles: no island this season yet."
		}), status && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			role: "status",
			children: status
		})]
	});
}
/** Every class's Hall of the Skies, in "Seasons and end of year". Hidden until there is one. */
function IslesSeasonPanel() {
	const [halls, setHalls] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		fetchIslesHalls().then(setHalls, () => setHalls([]));
	}, []);
	if (!halls?.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "panel gk-teacher teacher__switch",
		"aria-labelledby": "si-hall-title",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "si-hall-title",
				className: "panel__title",
				children: "Sky Isles: Hall of the Skies"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Each New Season adds each class’s top 3 islands by island worth (building spots, building levels, islanders, decorations and the Sky Lighthouse; never maths), and everyone who lit their Sky Lighthouse. It is kept for good, and students see their own class’s in the game." }),
			halls.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HallTable, {
				seasons: h.seasons,
				caption: h.className
			}, h.classId))
		]
	});
}
//#endregion
export { IslesSeasonPanel, IslesStudentPanel, IslesTeacherSettings, islesStudentSummary };

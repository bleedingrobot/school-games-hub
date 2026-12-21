import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as saveArcheryDuels, n as useArcheryClassSwitch, r as useArcheryDuels } from "./teacher-CycJeEhG.js";
import { i as fetchArcherySummary } from "./speed-B16ILRMR.js";
import { a as SettingToggle } from "./Settings-OMRfrYgt.js";
//#region src/pages/TeacherArchery.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
function ArcherySettings({ classId }) {
	const on = useArcheryClassSwitch(classId);
	const duels = useArcheryDuels(classId);
	const [summary, setSummary] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let current = true;
		setSummary(null);
		fetchArcherySummary(classId).then((s) => current && setSummary(s), () => void 0);
		return () => {
			current = false;
		};
	}, [classId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "panel teacher__switch",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingToggle, {
				label: "Classmate fights",
				about: "Students can challenge someone in their own class who has the game open, for a one-round fight, one turn each, through the school’s server. A fight someone leaves gives nobody points. Off stops any fights being played (everyone gets their unused arrows back) and leaves fights against the bots.",
				value: duels.value,
				loadFailed: duels.failed,
				save: (next) => saveArcheryDuels(next, classId)
			}),
			on.value === false && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "panel__empty",
				children: "Archery Challenge is off for this class, so this only matters once it’s on."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Points: finishing a bot fight ",
				2,
				" (",
				3,
				" for a win), finishing a fight against a classmate ",
				3,
				" (",
				4,
				" for a win), and ",
				1,
				" for ",
				5,
				" or more right in a speed round, all inside the daily points cap."
			] }),
			summary && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "This week" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				"aria-label": "Archery Challenge this week",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						summary.played,
						" of ",
						plural(summary.pupils, "pupil"),
						" played in the last 7 days."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						plural(summary.botFights, "fight"),
						" against the bots and ",
						plural(summary.duels, "fight"),
						" between classmates finished."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [plural(summary.rounds, "speed round"), " in the last day."] })
				]
			})] })
		]
	});
}
//#endregion
export { ArcherySettings };

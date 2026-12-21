import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as BOND_SETS, n as fetchStudentBondMatch } from "./bondMatch-YY4Ly5d2.js";
//#region src/pages/teacher-bond-match.css
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
//#endregion
//#region src/pages/TeacherBondMatch.tsx
var import_jsx_runtime = require_jsx_runtime();
var SIZES = [
	"small",
	"medium",
	"large"
];
var SIZE_LETTER = {
	small: "S",
	medium: "M",
	large: "L"
};
var plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
/** One line for the student's folded Games row: "5 games, 6 stars", or null before their first game. */
async function bondMatchSummary(student) {
	const data = await fetchStudentBondMatch(student);
	if (data.games === 0) return null;
	return `${plural(data.games, "game")}, ${plural(data.bests.reduce((n, b) => n + b.stars, 0), "star")}`;
}
/**
* A student's Bond Match stars, per bond set and board size. Shows nothing at all until the student has played
* a game (so nothing appears on the teacher page while Bond Match is switched off), and nothing if it can't load.
*/
function BondMatchStudentPanel({ student }) {
	const [data, setData] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let current = true;
		fetchStudentBondMatch(student).then((d) => current && setData(d)).catch(() => current && setData(null));
		return () => {
			current = false;
		};
	}, [student]);
	if (!data || data.games === 0) return null;
	const rows = BOND_SETS.map((set) => ({
		set,
		mine: data.bests.filter((b) => b.bondId === set.id)
	})).filter((r) => r.mine.length > 0);
	const stars = data.bests.reduce((n, b) => n + b.stars, 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bmt",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
			className: "bmt__heading",
			children: [
				"Bond Match: ",
				data.games,
				" game",
				data.games === 1 ? "" : "s",
				" played, ",
				stars,
				" star",
				stars === 1 ? "" : "s",
				" across ",
				data.bests.length,
				" board",
				data.bests.length === 1 ? "" : "s"
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "bmt__list",
			"aria-label": "Bond Match stars",
			children: rows.map(({ set, mine }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "bmt__name",
				children: set.label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "bmt__sizes",
				children: SIZES.map((size) => {
					const best = mine.find((b) => b.size === size);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						"aria-label": `${size} ${best ? `${best.stars} stars, ${best.flips} flips` : "not played"}`,
						children: [
							SIZE_LETTER[size],
							" ",
							best ? "★".repeat(best.stars) : "–"
						]
					}, size);
				})
			})] }, set.id))
		})]
	});
}
//#endregion
export { BondMatchStudentPanel, bondMatchSummary };

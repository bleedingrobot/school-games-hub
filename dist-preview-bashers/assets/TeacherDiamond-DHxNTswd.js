import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { a as restartDiamondStudent, r as fetchDiamondStudent } from "./diamond-BVVZYsyF.js";
import { E as LAST_LEVEL } from "./config-Bqt0HubR.js";
//#region src/pages/TeacherDiamond.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var errorText = (error) => error instanceof FriendlyError ? error.message : "Something went wrong. Please try again.";
/** "Level 6 · 7 gems found · found the diamond", or null if they haven't played. */
async function diamondStudentSummary(student) {
	const s = await fetchDiamondStudent(student);
	if (!s) return null;
	return [
		s.deepest ? `Passed level ${s.deepest} of ${LAST_LEVEL}` : "Not past level 1 yet",
		`${s.kinds} of 10 gems found`,
		...s.found ? ["found the diamond"] : []
	].join(" · ");
}
function DiamondStudentPanel({ student }) {
	const [confirming, setConfirming] = (0, import_react.useState)(false);
	const [status, setStatus] = (0, import_react.useState)(null);
	async function restart() {
		setStatus("Starting again…");
		try {
			await restartDiamondStudent(student);
			setConfirming(false);
			setStatus("Done. They start again at level 1 next time they play, with their claw upgrades kept.");
		} catch (error) {
			setStatus(errorText(error));
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "Diamond Drop",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Diamond Drop" }),
			confirming ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Send this student back to level 1? They lose their levels, stars, coins and Gem Book this season. Their claw upgrades, achievements and any place in the Hall stay.",
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--danger",
					onClick: () => void restart(),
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
				children: "Start this student again…"
			}),
			status && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				children: status
			})
		]
	});
}
//#endregion
export { DiamondStudentPanel, diamondStudentSummary };

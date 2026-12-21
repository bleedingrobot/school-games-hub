import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { r as resetCircuitStudent } from "./circuit-BWwRrIRK.js";
//#region src/pages/TeacherCircuit.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var errorText = (error) => error instanceof FriendlyError ? error.message : "Something went wrong. Please try again.";
function CircuitStudentPanel({ student }) {
	const [confirming, setConfirming] = (0, import_react.useState)(false);
	const [status, setStatus] = (0, import_react.useState)(null);
	async function reset() {
		setStatus("Starting again…");
		try {
			await resetCircuitStudent(student);
			setConfirming(false);
			setStatus("Done. They start again at road 1, with Volt’s guided first go.");
		} catch (error) {
			setStatus(errorText(error));
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "Circuit Racer",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Circuit Racer" }),
			confirming ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Start this student again from road 1? They lose their roads, medals and stars, their racer goes back to Spark and Volt’s tips show again. Their points and achievements stay.",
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
export { CircuitStudentPanel };

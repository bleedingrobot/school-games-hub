import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as fetchMyTrophies } from "./trophies-BX24VIqB.js";
//#region src/trophies/trophyWon.css
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
//#endregion
//#region src/trophies/TrophyWonLine.tsx
var import_jsx_runtime = require_jsx_runtime();
/**
* The small "Trophy won!" line a game shows when the server has just given one of its trophies (cards P7 and P8 of
* docs/plans/profile/PLAN.md). The big "New trophy!" moment is the hub's own (card P5); this only says it happened.
*
* The server decides every trophy. This line only reads the pupil's own trophies when the game opens, and again each
* time `watch` changes to a new value that isn't null (a game passes something that changes after a finished go has
* been saved, such as the points it was given), and names any of `games`' trophies that are new or won again.
* `off` (a trial with no server) shows nothing and asks nothing.
*/
function TrophyWonLine({ games, watch, off = false }) {
	const counts = (0, import_react.useRef)(null);
	const last = (0, import_react.useRef)(watch);
	const [line, setLine] = (0, import_react.useState)(null);
	const key = games.join(",");
	(0, import_react.useEffect)(() => {
		if (off) return;
		let live = true;
		fetchMyTrophies().then((t) => {
			if (live && !counts.current) counts.current = new Map(t.trophies.filter((x) => key.split(",").includes(x.game)).map((x) => [x.id, x.count]));
		}).catch(() => void 0);
		return () => void (live = false);
	}, [key, off]);
	(0, import_react.useEffect)(() => {
		if (off || watch === null || watch === void 0 || Object.is(watch, last.current)) return;
		last.current = watch;
		let live = true;
		fetchMyTrophies().then((t) => {
			if (!live) return;
			const mine = t.trophies.filter((x) => key.split(",").includes(x.game));
			const before = counts.current;
			counts.current = new Map(mine.map((x) => [x.id, x.count]));
			if (!before) return;
			const won = mine.filter((x) => x.count > (before.get(x.id) ?? 0));
			if (won.length) setLine(won.map((x) => `${x.name} (${x.tier})`).join(", "));
		}).catch(() => void 0);
		return () => void (live = false);
	}, [
		watch,
		key,
		off
	]);
	(0, import_react.useEffect)(() => {
		if (!line) return;
		const t = setTimeout(() => setLine(null), 8e3);
		return () => clearTimeout(t);
	}, [line]);
	if (!line) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "trophy-won",
		role: "status",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				children: "🏆"
			}),
			" Trophy won! ",
			line,
			". ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "trophy-won__more",
				children: "See it on your profile."
			})
		]
	});
}
//#endregion
export { TrophyWonLine as t };

import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import "./supabase-DvvZNEBB.js";
import { r as onSettingsForgotten, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import "./AuthContext-bSOSpC-1.js";
//#region src/data/settingsChanges.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var latest = /* @__PURE__ */ new Map();
onSettingsForgotten(() => latest.clear());
/** The setting column behind a game's On switch and its Maths switch. */
var SWITCH_COLUMN = {
	"dragon-maths": "lord_enabled",
	"clan-quest": "clans_enabled"
};
var gameSwitchColumn = (gameId) => SWITCH_COLUMN[gameId] ?? `${gameId.replace(/-/g, "_")}_enabled`;
//#endregion
//#region src/data/classSwitches.ts
/**
* Every game's teacher switch from ONE settings read, so the home page's cards arrive together instead of one by one
* (dashboard plan D5). Returns the ids of the games switched on, or null while loading. A game is on only when its column is
* exactly true, the same rule as each game's own fetch*Enabled. A failed read counts as all off, like the old hooks.
*/
function useClassSwitches(gameIds) {
	const [on, setOn] = (0, import_react.useState)(null);
	const key = gameIds.join(",");
	(0, import_react.useEffect)(() => {
		let current = true;
		const ids = key ? key.split(",") : [];
		readSettings(ids.map(gameSwitchColumn)).then((row) => current && setOn(new Set(ids.filter((id) => row?.[gameSwitchColumn(id)] === true))), () => current && setOn(/* @__PURE__ */ new Set()));
		return () => {
			current = false;
		};
	}, [key]);
	return on;
}
/** One game's teacher switch for the pupil's class: true, false, or null while loading (from the same remembered settings read). */
function useGameSwitch(gameId) {
	const on = useClassSwitches([gameId]);
	return on ? on.has(gameId) : null;
}
//#endregion
export { useGameSwitch as t };

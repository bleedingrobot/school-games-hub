import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
//#region src/teacher/useSetting.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Loads a setting: null until it arrives, and again whenever `deps` change (a new class). Waits while `enabled` is false (the
* class isn't known yet). `failed` is set if it couldn't be read.
*/
function useSetting(load, deps, enabled = true) {
	const [state, setState] = (0, import_react.useState)({
		value: null,
		failed: false
	});
	(0, import_react.useEffect)(() => {
		if (!enabled) return;
		let current = true;
		setState({
			value: null,
			failed: false
		});
		load().then((value) => current && setState({
			value,
			failed: false
		}), () => current && setState({
			value: null,
			failed: true
		}));
		return () => {
			current = false;
		};
	}, [enabled, ...deps]);
	return state;
}
//#endregion
export { useSetting as t };

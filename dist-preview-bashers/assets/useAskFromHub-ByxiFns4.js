import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
//#region src/multiplayer/useAskFromHub.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/** The `ask` in the hash address (`#/archery?ask=7`), or 0. */
function askInAddress(hash = window.location.hash) {
	const query = hash.split("?")[1] ?? "";
	const id = Number(new URLSearchParams(query).get("ask"));
	return Number.isSafeInteger(id) && id > 0 ? id : 0;
}
function dropAskFromAddress(key = "ask") {
	const [path, query = ""] = window.location.hash.split("?");
	const params = new URLSearchParams(query);
	params.delete(key);
	const rest = params.toString();
	window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}${path}${rest ? `?${rest}` : ""}`);
}
function useAskFromHub(asks, onYes) {
	const [wanted, setWanted] = (0, import_react.useState)(askInAddress);
	const yes = (0, import_react.useRef)(onYes);
	yes.current = onYes;
	(0, import_react.useEffect)(() => {
		if (!wanted || !asks.includes(wanted)) return;
		setWanted(0);
		dropAskFromAddress();
		yes.current(wanted);
	}, [wanted, asks]);
}
/**
* The Lobby (stage 3) opens a game at one screen as `#/<game>?open=<screen>`: `live` for the fight, clash or duel screen
* (after the Lobby sent a challenge, or for "Carry on"), `race` for a Sky race, `raid` for a Village Raid. Once the game
* is `ready` (loaded, with a hero, clan or island), this calls `onOpen` with that word, once, and takes it out of the address.
*/
function openInAddress(hash = window.location.hash) {
	const query = hash.split("?")[1] ?? "";
	const what = new URLSearchParams(query).get("open") ?? "";
	return /^[a-z]{1,12}$/.test(what) ? what : "";
}
function useOpenFromHub(ready, onOpen) {
	const [wanted, setWanted] = (0, import_react.useState)(openInAddress);
	const go = (0, import_react.useRef)(onOpen);
	go.current = onOpen;
	(0, import_react.useEffect)(() => {
		if (!wanted || !ready) return;
		setWanted("");
		dropAskFromAddress("open");
		go.current(wanted);
	}, [wanted, ready]);
}
//#endregion
export { useOpenFromHub as n, useAskFromHub as t };

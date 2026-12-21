import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
//#region src/kit/keyLabels.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/** The words on the label for a key. */
function labelFor(key) {
	const k = key.toLowerCase();
	if (k === "enter") return "Enter";
	if (k === "escape" || k === "esc") return "Esc";
	return k.length === 1 ? k.toUpperCase() : key;
}
function setLabel(el, label) {
	if (el.getAttribute("data-key-label") !== label) el.setAttribute("data-key-label", label);
}
/**
* Puts the labels on. With no `keys`, it reads each button's own `data-key` (the kit's way): the first letter, Enter or
* Esc in it. Number keys are skipped, as those buttons show a `KeyBadge`. With `keys`, the first key listed wins.
*/
function labelButtons(box, keys) {
	if (!keys) {
		for (const el of box.querySelectorAll("button[data-key]")) {
			const key = (el.getAttribute("data-key") ?? "").split(/\s+/).find((k) => k && !/^\d$/.test(k));
			if (key && !el.querySelector(".kit-key")) setLabel(el, labelFor(key));
		}
		return;
	}
	const done = /* @__PURE__ */ new Set();
	for (const [key, selector] of Object.entries(keys)) for (const el of box.querySelectorAll(selector)) {
		if (el.tagName !== "BUTTON" || done.has(el) || el.querySelector(".kit-key")) continue;
		done.add(el);
		setLabel(el, labelFor(key));
	}
}
/** Labels now, then again after the screen changes (once per batch of changes, so busy games stay quick). */
function useKeyLabels(root, keys, on) {
	(0, import_react.useEffect)(() => {
		const box = root.current;
		if (!box || !on) return;
		box.setAttribute("data-keys-on", "");
		labelButtons(box, keys);
		let queued = false;
		let live = true;
		const watch = new MutationObserver(() => {
			if (queued) return;
			queued = true;
			queueMicrotask(() => {
				queued = false;
				if (live) labelButtons(box, keys);
			});
		});
		watch.observe(box, {
			childList: true,
			subtree: true
		});
		return () => {
			live = false;
			watch.disconnect();
			box.removeAttribute("data-keys-on");
		};
	}, [
		root,
		keys,
		on
	]);
}
//#endregion
export { useKeyLabels as t };

//#region src/lib/calls.ts
/**
* The two safe ways to call the server again and again. On 26 Nov 2026 the database crashed when every iPad in a class
* sent a new call before its last one had answered (Ghost Tag, 28 pupils): the calls piled up faster than the database
* could answer them. Any repeating network call goes through one of these two, never a bare setInterval
* (scripts/network-timers.test.ts checks).
*
* - `pollEvery`: ask on a timer. The next ask waits until the last one has answered, and a failure rests for longer
*   (with a random extra, so a whole class doesn't come back at the same moment).
* - `gated`: for calls fired by the game loop or a joystick. One call of each kind at a time; extras while one is out are
*   skipped (they answer null, which callers treat as "nothing new this time"), and a failure rests before the next.
*/
var busy = /* @__PURE__ */ new Set();
var restUntil = /* @__PURE__ */ new Map();
/** One `kind` of call at a time, with a `restMs` pause after a failed (thrown or null) answer. */
async function gated(kind, call, restMs = 2e3) {
	if (busy.has(kind) || (restUntil.get(kind) ?? 0) > Date.now()) return null;
	busy.add(kind);
	try {
		const out = await call();
		if (out === null) restUntil.set(kind, Date.now() + restMs);
		return out;
	} catch {
		restUntil.set(kind, Date.now() + restMs);
		return null;
	} finally {
		busy.delete(kind);
	}
}
/**
* Calls `call` every `everyMs`, counting from when the last call answered, so there is never more than one out at once.
* `call` returning `false` (or throwing) counts as a failure and rests for longer. Returns the way to stop.
*/
function pollEvery(everyMs, call, options = {}) {
	const { now = true, restMs = 4e3, onlyWhenShowing = true } = options;
	let stopped = false;
	let running = false;
	let timer;
	const hidden = () => onlyWhenShowing && typeof document !== "undefined" && document.visibilityState === "hidden";
	const later = (ms) => {
		clearTimeout(timer);
		if (!stopped) timer = setTimeout(() => void run(), ms);
	};
	const run = async () => {
		if (stopped || running) return;
		if (hidden()) return later(everyMs);
		running = true;
		let failed = false;
		try {
			failed = await call() === false;
		} catch {
			failed = true;
		} finally {
			running = false;
		}
		later(failed ? everyMs + restMs + Math.random() * 4e3 : everyMs);
	};
	const back = () => {
		if (!stopped && !running && typeof document !== "undefined" && document.visibilityState === "visible") run();
	};
	if (onlyWhenShowing && typeof document !== "undefined") document.addEventListener("visibilitychange", back);
	if (now) run();
	else later(everyMs);
	return () => {
		stopped = true;
		clearTimeout(timer);
		if (onlyWhenShowing && typeof document !== "undefined") document.removeEventListener("visibilitychange", back);
	};
}
//#endregion
export { pollEvery as n, gated as t };

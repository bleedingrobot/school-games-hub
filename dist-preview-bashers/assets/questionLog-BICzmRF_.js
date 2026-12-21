import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
//#region src/maths/questionLog.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var sink = null;
var openSpots = [];
/** A question box's question is showing. Call the returned function when it goes. */
function questionOpened(spot) {
	openSpots.push(spot);
	let closed = false;
	return () => {
		if (closed) return;
		closed = true;
		const i = openSpots.lastIndexOf(spot);
		if (i >= 0) openSpots.splice(i, 1);
	};
}
var inARow = 0;
/** Counts a marked answer; returns how many right answers in a row there now are. */
function countAnswer(correct) {
	inARow = correct ? inARow + 1 : 0;
	return inARow;
}
function noteQuestion(note) {
	if (note.skipped && note.ms >= 300) inARow = 0;
	if (!sink || note.skipped && note.ms < 300) return;
	try {
		sink({
			spot: note.spot,
			skipped: note.skipped,
			ms: Math.round(note.ms),
			at: Date.now()
		});
	} catch {}
}
var skipMode = "on";
var skipsUsed = 0;
var rule = {
	canSkip: true,
	left: null
};
var ruleWatchers = /* @__PURE__ */ new Set();
function ruleChanged() {
	const left = skipMode === "limited" ? Math.max(0, 3 - skipsUsed) : null;
	const canSkip = skipMode === "on" || skipMode === "limited" && left > 0;
	if (rule.canSkip === canSkip && rule.left === left) return;
	rule = {
		canSkip,
		left
	};
	ruleWatchers.forEach((watcher) => watcher());
}
/** Uses one skip, if one may be used now. False means "answer it first". */
function spendSkip() {
	if (!rule.canSkip) return false;
	if (skipMode === "limited") {
		skipsUsed += 1;
		ruleChanged();
	}
	return true;
}
function skipRule() {
	return rule;
}
/** The rule, kept up to date in a component. */
function useSkipRule() {
	return (0, import_react.useSyncExternalStore)((watcher) => {
		ruleWatchers.add(watcher);
		return () => ruleWatchers.delete(watcher);
	}, skipRule, skipRule);
}
/** The kind of question from a box's title: "Power-up pad: Shield" → "Power-up pad"; numbers left out. */
function spotFromTitle(title) {
	return title.split(":")[0].replace(/\d+/g, "").replace(/\s+/g, " ").trim().slice(0, 40).trim() || "Question";
}
var helpSink = null;
/** Help me was opened. Never rejects, and gives up after `waitMs` so a slow network can't hold up the answer. */
function helpOpened(kind, waitMs = 1500) {
	if (!helpSink) return Promise.resolve();
	const sent = helpSink.opened(kind).catch(() => void 0);
	return Promise.race([sent, new Promise((done) => setTimeout(done, waitMs))]);
}
/** "Show me" was tapped. Only noted for the teacher; never rejects and never holds anything up. */
function helpShown(kind) {
	try {
		helpSink?.shown?.(kind).catch(() => void 0);
	} catch {}
}
function helpCancelled() {
	try {
		helpSink?.cancelled();
	} catch {}
}
var knownFacts = null;
/** The pupil's secure facts, loaded once per page the first time Help me opens. Empty when nothing is set or it fails. */
function helpKnownFacts() {
	if (!helpSink?.known) return Promise.resolve(/* @__PURE__ */ new Set());
	knownFacts ??= helpSink.known().then((keys) => new Set(keys)).catch(() => {
		knownFacts = null;
		return /* @__PURE__ */ new Set();
	});
	return knownFacts;
}
//#endregion
export { helpShown as a, skipRule as c, useSkipRule as d, helpOpened as i, spendSkip as l, helpCancelled as n, noteQuestion as o, helpKnownFacts as r, questionOpened as s, countAnswer as t, spotFromTitle as u };

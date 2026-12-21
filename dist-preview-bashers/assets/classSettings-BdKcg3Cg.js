import { t as supabase } from "./supabase-DvvZNEBB.js";
//#region src/data/settingsMemory.ts
var SETTINGS_KEEP_MS = 3e5;
var kept = null;
var pending = null;
var generation = 0;
var hiddenAt = null;
var watching = false;
function watchTab() {
	if (watching || typeof document === "undefined") return;
	watching = true;
	document.addEventListener("visibilitychange", () => {
		if (document.visibilityState === "hidden") hiddenAt = Date.now();
		else {
			if (hiddenAt !== null && Date.now() - hiddenAt > 3e5) forgetSettings();
			hiddenAt = null;
		}
	});
}
/** The remembered row if it is younger than `maxAgeMs` (5 minutes unless said); otherwise `read` is called (once, however many callers ask). */
function rememberedSettings(read, maxAgeMs = SETTINGS_KEEP_MS) {
	watchTab();
	if (kept && Date.now() - kept.at < maxAgeMs) return Promise.resolve(kept.row);
	if (pending) return pending;
	const mine = generation;
	const request = read().then((row) => {
		if (mine === generation) {
			pending = null;
			if (row) kept = {
				row,
				at: Date.now()
			};
		}
		return row;
	}, (error) => {
		if (mine === generation) pending = null;
		throw error;
	});
	pending = request;
	return request;
}
function forgetSettings() {
	generation += 1;
	kept = null;
	pending = null;
	for (const listener of forgotten) listener();
}
/** Called whenever the remembered row is forgotten (a teacher saved something): lets "Changed by…" lines read again. */
var forgotten = /* @__PURE__ */ new Set();
function onSettingsForgotten(listener) {
	forgotten.add(listener);
	return () => void forgotten.delete(listener);
}
//#endregion
//#region src/data/classSettings.ts
/**
* Reading the settings of one class for the Teacher page's class picker.
*
* A student (or a teacher with no picker) reads the one settings row that applies to them straight from the table; the
* database only lets them see that one. That row is read whole (a signed-in person may read every column) and remembered
* for 5 minutes (settingsMemory.ts), so every switch on every page shares one request. A teacher who has picked a class
* reads that class's row through a function that checks they teach it. Either way the caller gets the row, or null if it
* could not be read.
*
* A picked class's row is shared too (3 Dec 2026): the Games and Progress tabs ask for it once per game row, about 40 times
* each on opening, and it is the same row every time. Callers within CLASS_KEEP_MS of each other share one request; a
* failed read is not kept, and every saved setting (forgetSettings) drops it at once.
*/
/** `maxAgeMs` (pupils' row only) is how old a remembered row may be before it is read again; the default is 5 minutes.
* `columns` are the ones the caller uses; with no class picked the whole row comes back (it is shared by every caller). */
async function readSettings(_columns, classId, maxAgeMs) {
	if (classId) return classRow(classId);
	return rememberedSettings(async () => {
		const { data, error } = await supabase.from("app_settings").select("*").maybeSingle();
		if (error || !data) return null;
		return data;
	}, maxAgeMs);
}
var classRows = /* @__PURE__ */ new Map();
onSettingsForgotten(() => classRows.clear());
function classRow(classId) {
	const hit = classRows.get(classId);
	if (hit && Date.now() - hit.at < 1e4) return hit.row;
	const entry = {
		at: Date.now(),
		row: (async () => {
			const { data, error } = await supabase.rpc("teacher_class_settings", { target_class: classId });
			if (error || !data || typeof data !== "object") return null;
			return data;
		})()
	};
	classRows.set(classId, entry);
	const drop = () => {
		if (classRows.get(classId) === entry) classRows.delete(classId);
	};
	entry.row.then((row) => {
		if (!row) drop();
	}, drop);
	return entry.row;
}
//#endregion
export { forgetSettings as n, onSettingsForgotten as r, readSettings as t };

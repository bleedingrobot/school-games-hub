import { t as supabase } from "./supabase-DvvZNEBB.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { t as AUTO_FOCUS, u as parseFocus } from "./focus-BKraHPbi.js";
//#region src/data/focus.ts
/**
* The maths focus (docs/MATHS-FOCUS-PLAN.md). The database decides every student's focus; these functions only ask for it,
* let a student save their own choice, and let teachers set, extend and end focuses. Every one is checked on the server.
*/
/** Messages we wrote in the database are safe to show; anything else gets the fallback. */
function fail(error, fallback) {
	if (error?.code && ["22023", "42501"].includes(error.code) && error.message && !error.message.includes("permission denied")) throw new FriendlyError(error.message);
	throw new FriendlyError(fallback);
}
/**
* My focus right now, or an error if it cannot be read. A game uses this between levels and keeps the focus it has when it fails,
* so a dropped connection never changes the maths halfway through a visit.
*/
async function tryFetchMyFocus() {
	const { data, error } = await supabase.rpc("my_maths_focus");
	if (error || !data) throw new FriendlyError("We couldn’t load your maths focus.");
	return parseFocus(data);
}
/** My focus right now. If it cannot be read the answer is auto, so a screen never waits on it or breaks. */
async function fetchMyFocus() {
	try {
		return await tryFetchMyFocus();
	} catch {
		return AUTO_FOCUS;
	}
}
/** Saves my own choice (kept underneath any teacher focus). Returns my focus as it is now. */
async function saveMyFocus(skills, onlyThese) {
	const { data, error } = await supabase.rpc("set_my_maths_focus", {
		skills,
		only_these: onlyThese
	});
	if (error || !data) fail(error, "We couldn’t save that. Please try again.");
	return parseFocus(data);
}
/** Back to auto. */
async function clearMyFocus() {
	const { data, error } = await supabase.rpc("clear_my_maths_focus");
	if (error || !data) fail(error, "We couldn’t change that. Please try again.");
	return parseFocus(data);
}
//#endregion
export { tryFetchMyFocus as i, fetchMyFocus as n, saveMyFocus as r, clearMyFocus as t };

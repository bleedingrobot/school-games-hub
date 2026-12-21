import { t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
//#region src/games/brawl/teacherData.ts
/**
* Bolt Brawlers' teacher settings, read and saved through the shared class-settings plumbing: the on/off switch, the maths
* switch and "gentle for all". `teacher_set_brawl` (the migration) leaves out any argument given as null.
*/
async function fetchBrawlSettings(classId) {
	const row = await readSettings([
		"brawl_enabled",
		"brawl_maths",
		"brawl_gentle"
	], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Bolt Brawlers settings.");
	const maths = [
		"off",
		"choose",
		"on"
	].find((m) => m === row.brawl_maths) ?? "on";
	return {
		enabled: row.brawl_enabled === true,
		maths,
		gentle: row.brawl_gentle === true
	};
}
var fetchBrawlEnabled = async (classId) => (await fetchBrawlSettings(classId)).enabled;
/** Saves one setting (teacher_set_brawl leaves out the others). */
async function saveBrawlSetting(change, classId) {
	const { error } = await supabase.rpc("teacher_set_brawl", {
		enabled: change.enabled ?? null,
		maths: change.maths ?? null,
		gentle: change.gentle ?? null,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
//#endregion
export { fetchBrawlSettings as n, saveBrawlSetting as r, fetchBrawlEnabled as t };

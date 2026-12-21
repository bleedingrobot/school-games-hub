import { t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
//#region src/data/classlive.ts
/** Class Live's teacher settings (docs/CLASSLIVE-PLAN.md): the on/off switch and first names on the projector. */
async function fetchClassLiveEnabled(classId) {
	const row = await readSettings(["classlive_enabled"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Class Live setting.");
	return row.classlive_enabled === true;
}
async function fetchClassLiveNames(classId) {
	const row = await readSettings(["classlive_names"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Class Live setting.");
	return row.classlive_names !== false;
}
async function save(args, classId) {
	const { error } = await supabase.rpc("teacher_set_classlive", {
		enabled: args.enabled ?? null,
		names: args.names ?? null,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
var saveClassLiveEnabled = (enabled, classId) => save({ enabled }, classId);
var saveClassLiveNames = (names, classId) => save({ names }, classId);
//#endregion
export { saveClassLiveNames as i, fetchClassLiveNames as n, saveClassLiveEnabled as r, fetchClassLiveEnabled as t };

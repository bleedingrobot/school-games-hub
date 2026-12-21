import { t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
//#region src/data/showdown.ts
/** Class Showdown's teacher settings (docs/SHOWDOWN-PLAN.md): the on/off switch and first names on the projector. */
async function fetchShowdownEnabled(classId) {
	const row = await readSettings(["showdown_enabled"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Class Showdown setting.");
	return row.showdown_enabled === true;
}
async function fetchShowdownNames(classId) {
	const row = await readSettings(["showdown_names"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Class Showdown setting.");
	return row.showdown_names !== false;
}
async function save(args, classId) {
	const { error } = await supabase.rpc("teacher_set_showdown", {
		enabled: args.enabled ?? null,
		names: args.names ?? null,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
var saveShowdownEnabled = (enabled, classId) => save({ enabled }, classId);
var saveShowdownNames = (names, classId) => save({ names }, classId);
//#endregion
export { saveShowdownNames as i, fetchShowdownNames as n, saveShowdownEnabled as r, fetchShowdownEnabled as t };

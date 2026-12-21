import { t as supabase } from "./supabase-DvvZNEBB.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { u as parseFocus } from "./focus-BKraHPbi.js";
//#region src/data/ladder.ts
/**
* A student's place on the maths ladder (docs/MATHS-FOCUS-PLAN.md sections 5 and 5b): reading what the home page's path needs, and
* sending the placement check to the server to be checked and stored.
*/
async function fetchMyLadder() {
	const { data, error } = await supabase.rpc("my_ladder");
	const ladder = error ? null : ladderFrom(data);
	if (!ladder) throw new FriendlyError("We couldn’t load your maths path.");
	return ladder;
}
/** What my_ladder() said, or null if it said nothing usable (someone outside a school). */
function ladderFrom(data) {
	if (!data || typeof data !== "object") return null;
	const raw = data;
	return {
		facts: Array.isArray(raw.facts) ? raw.facts : [],
		settings: {
			enabledTables: raw.settings?.enabledTables,
			division: raw.settings?.division
		},
		focus: parseFocus(raw.focus)
	};
}
//#endregion
export { ladderFrom as n, fetchMyLadder as t };

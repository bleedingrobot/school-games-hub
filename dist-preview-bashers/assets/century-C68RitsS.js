import { t as supabase } from "./supabase-DvvZNEBB.js";
import "./profile-Cd519782.js";
//#region src/data/century.ts
/** Daily 100s done, for the ladder-only looks in other games (shared/century/unlocks.ts). 0 if it can't load. */
async function fetchCenturyDays() {
	const { data, error } = await supabase.rpc("my_century_days");
	return error || typeof data !== "number" ? 0 : data;
}
//#endregion
export { fetchCenturyDays as t };

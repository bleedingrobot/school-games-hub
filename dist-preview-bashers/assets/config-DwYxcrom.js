import { i as SUPABASE_URL, r as SUPABASE_PUBLISHABLE_KEY, t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
//#region src/games/kingdom/backend.ts
/** A refusal from the server, with its words and its code (e.g. 'game-off', 'gone'). */
var KingdomError = class extends Error {
	code;
	status;
	constructor(message, code, status) {
		super(message);
		this.code = code;
		this.status = status;
	}
};
/** The reply's body, or a KingdomError with the server's words. */
function readReply(status, body) {
	if (status === 200) return body;
	throw new KingdomError(typeof body.error === "string" ? body.error : "Something went wrong. Try again in a moment.", typeof body.code === "string" ? body.code : void 0, status);
}
//#endregion
//#region src/data/kingdom.ts
/**
* Kingdom Keeper's talking to the server (docs/KINGDOM-PLAN.md, section 5). The `kingdom` server function keeps the
* whole reign: the browser sends a year's decisions or a council answer and gets the reign back as it now is.
* The preview uses the browser-only trial instead (src/games/kingdom/trialBackend.ts).
*/
/** The real school server. */
var liveKingdom = {
	trial: false,
	async send(body) {
		const { data } = await supabase.auth.getSession();
		const token = data.session?.access_token;
		if (!token) throw new KingdomError("Please sign in again.", "signed-out", 401);
		let response;
		try {
			response = await fetch(`${SUPABASE_URL}/functions/v1/kingdom`, {
				method: "POST",
				signal: AbortSignal.timeout(12e3),
				headers: {
					Authorization: `Bearer ${token}`,
					apikey: SUPABASE_PUBLISHABLE_KEY,
					"Content-Type": "application/json"
				},
				body: JSON.stringify(body)
			});
		} catch {
			throw new KingdomError("Riverstone couldn't be reached. Check the internet and try again.", "offline");
		}
		let parsed = {};
		try {
			parsed = await response.json();
		} catch {}
		return readReply(response.status, parsed);
	}
};
async function fetchKingdomEnabled(classId) {
	const row = await readSettings(["kingdom_enabled"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Kingdom Keeper setting.");
	return row.kingdom_enabled === true;
}
async function saveKingdomEnabled(enabled, classId) {
	const { error } = await supabase.rpc("teacher_set_kingdom", {
		enabled,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
//#endregion
//#region shared/kingdom/config.ts
/** Riverstone at the first report: 95 people plus 5 who came, 2,800 bushels, 1,000 acres, a harvest of 3 an acre, rats ate 200. */
var START = {
	people: 95,
	newcomers: 5,
	grain: 2800,
	land: 1e3,
	harvestPerAcre: 3,
	ratsAte: 200
};
/** More than this share of the people going hungry in one year brings a warning; the second time it ends the reign. */
var HUNGRY_LIMIT = .45;
/** The builder's boon: newcomers are multiplied by this. */
var BUILD_BOON = 1.5;
/** The most a pupil may type for one decision (it stops silly numbers reaching the server). */
var MOST_TYPED = 1e6;
/**
* The end-of-reign rating, from the average share of people who went hungry each year (as a percent, Hamurabi's own
* thresholds) and the people in the city at the end. Hamurabi used acres a person instead, but then every council boon
* that grows the city (fewer leave to sickness, more newcomers) made the rating worse: the simulator showed more right
* answers giving fewer Legendary reigns. The first rating whose two tests both pass is given.
*/
var RATINGS = [
	{
		id: "legendary",
		name: "Legendary ruler",
		hungryAtMost: 3,
		peopleAtLeast: 150
	},
	{
		id: "good",
		name: "Good ruler",
		hungryAtMost: 10,
		peopleAtLeast: 100
	},
	{
		id: "fair",
		name: "Fair ruler",
		hungryAtMost: 33,
		peopleAtLeast: 60
	}
];
var HARD_TIMES = {
	id: "hard",
	name: "Hard times"
};
/** Points: finishing a reign, the extra for a Good (or better) and a Legendary reign, and a reign that ended early. */
var POINTS = {
	finish: 3,
	good: 1,
	legendary: 1,
	early: 1
};
//#endregion
export { POINTS as a, fetchKingdomEnabled as c, MOST_TYPED as i, liveKingdom as l, HARD_TIMES as n, RATINGS as o, HUNGRY_LIMIT as r, START as s, BUILD_BOON as t, saveKingdomEnabled as u };

import { t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { t as askGameFunction } from "./gameFunction-CDIvCaCG.js";
import "./serverQuestions-Cgvqi0_2.js";
//#region shared/orderup/levels.ts
var p = (key, short, big, ...srcs) => srcs.map((src) => ({
	src,
	key,
	short,
	big
}));
[
	...p("bedmas:left-to-right", true, true, "a − b + c", "a + b − c", "a − b − c"),
	...p("bedmas:left-to-right", true, false, "a × b ÷ c", "a ÷ b × c"),
	...p("bedmas:left-to-right", false, true, "a − b + c − d", "a + b − c + d", "a − b − c + d"),
	...p("bedmas:left-to-right", false, false, "a ÷ b × c ÷ d", "a × b ÷ c × d")
], [
	...p("bedmas:mul-first", true, false, "a + b × c", "a − b × c", "a × b + c", "a × b − c"),
	...p("bedmas:div-first", true, false, "a + b ÷ c", "a − b ÷ c", "a ÷ b + c", "a ÷ b − c"),
	...p("bedmas:mixed", false, false, "a + b × c − d", "a × b + c × d", "a × b − c × d", "a − b ÷ c + d", "a + b × c ÷ d")
], [
	...p("bedmas:brackets-first", true, false, "(a + b) × c", "(a − b) × c", "a × (b + c)", "a × (b − c)"),
	...p("bedmas:brackets-div", true, false, "(a + b) ÷ c", "(a − b) ÷ c", "a ÷ (b + c)", "a ÷ (b − c)"),
	...p("bedmas:mixed-brackets", false, false, "(a + b) × c − d", "a + b × (c − d)", "(a − b) × c + d", "(a + b) × (c − d)", "(a + b) ÷ (c − d)", "a × (b + c) − d")
], [...p(null, true, false, "a² + b", "a × b²", "a³ − b", "(a + b)²", "(a − b)²", "a² − b"), ...p(null, false, false, "a² + b × c", "(a + b)² − c", "a × (b − c)²", "a³ + b²", "(a + b)² ÷ c", "a² − b²")], [...p(null, true, false, "a + b × (c − d)", "(a + b)² − c × d", "a² ÷ (b + c)", "(a − b) × c²"), ...p(null, false, false, "a − (b + c)² ÷ d", "((a + b) × c − d) ÷ e", "a × (b + (c − d) × e)", "(a² − b) ÷ (c + d)", "a + b × c² − (d + e)", "((a − b)² + c) × d")];
//#endregion
//#region shared/orderup/progress.ts
var HELP_SETTINGS = [
	"fade",
	"always",
	"hints"
];
//#endregion
//#region src/games/orderup/backend.ts
/** A refusal or failure, with words a pupil (or their teacher) can be shown. */
var OrderUpError = class extends Error {
	code;
	constructor(message, code) {
		super(message);
		this.code = code;
	}
};
function fromServer(send) {
	async function ask(body) {
		const r = await send(body);
		if (r.status === 200) return r.body;
		throw new OrderUpError(typeof r.body.error === "string" ? r.body.error : "Something went wrong. Please try again soon.", typeof r.body.code === "string" ? r.body.code : void 0);
	}
	return {
		load: async () => await ask({ action: "load" }),
		start: async (level) => (await ask({
			action: "start",
			level
		})).set,
		bag: async (seed, slot, events) => await ask({
			action: "bag",
			seed,
			slot,
			events
		}),
		markSeen: (kinds) => ask({
			action: "seen",
			kinds
		})
	};
}
//#endregion
//#region src/data/orderup.ts
/**
* Order Up!'s talking to the server (docs/ORDERUP-PLAN.md). The `orderup` server function keeps the pupil's place, makes each
* set of bags and replays every bag. The teacher's parts are at the foot.
*/
/** The real school server. */
var liveOrderUp = fromServer(async (body) => {
	return askGameFunction("orderup", body, "The diner couldn’t be reached. Check the internet and try again.");
});
async function fetchOrderUpSettings(classId) {
	const row = await readSettings(["orderup_enabled", "orderup_help"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Order Up! settings.");
	const help = HELP_SETTINGS.includes(row.orderup_help) ? row.orderup_help : "fade";
	return {
		enabled: row.orderup_enabled === true,
		help
	};
}
var fetchOrderUpEnabled = async (classId) => (await fetchOrderUpSettings(classId)).enabled;
/** Saves one setting or both (teacher_set_orderup leaves out the other). */
async function saveOrderUpSetting(change, classId) {
	const { error } = await supabase.rpc("teacher_set_orderup", {
		enabled: change.enabled ?? null,
		help: change.help ?? null,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
var cache = null;
/** The class report (cached for a minute: the Games table and the drawer both ask). */
function fetchOrderUpClass(classId) {
	if (cache && cache.classId === classId && Date.now() - cache.at < 6e4) return cache.value;
	const value = (async () => {
		const { data, error } = await supabase.rpc("teacher_orderup_class", { target_class: classId });
		if (error || !data) {
			cache = null;
			throw new FriendlyError("We couldn’t load Order Up! for this class.");
		}
		return data;
	})();
	cache = {
		classId,
		at: Date.now(),
		value
	};
	return value;
}
//#endregion
export { saveOrderUpSetting as a, liveOrderUp as i, fetchOrderUpEnabled as n, OrderUpError as o, fetchOrderUpSettings as r, fetchOrderUpClass as t };

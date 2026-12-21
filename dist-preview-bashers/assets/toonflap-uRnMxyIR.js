import { t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { t as askGameFunction } from "./gameFunction-CDIvCaCG.js";
//#region src/games/toonflap/backend.ts
/** A refusal or failure, with words a child (or their teacher) can be shown. */
var ToonFlapError = class extends Error {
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
		throw new ToonFlapError(typeof r.body.error === "string" ? r.body.error : "Something went wrong. Please try again soon.", typeof r.body.code === "string" ? r.body.code : void 0);
	}
	return {
		load: async () => await ask({ action: "load" }),
		savePicks: async (picks) => {
			await ask({
				action: "picks",
				flyer: picks.flyer,
				trail: picks.trail,
				...picks.looks ? { looks: picks.looks } : {}
			});
		},
		start: async (level, gentle) => await ask({
			action: "start",
			level,
			gentle
		}),
		answer: async (seed, slot, value, ms) => {
			const r = await ask({
				action: "answer",
				seed,
				slot,
				value,
				ms
			});
			return {
				correct: r.correct === true,
				answer: Number(r.answer)
			};
		},
		gap: async (seed, sign, pick) => (await ask({
			action: "gap",
			seed,
			sign,
			pick
		})).right === true,
		finish: async (seed, flaps, potion) => {
			try {
				return await ask({
					action: "finish",
					seed,
					flaps,
					potion
				});
			} catch (e) {
				if (e instanceof ToonFlapError && (e.code === "not-done" || e.code === "too-fast")) return { valid: false };
				throw e;
			}
		},
		dashStart: async () => await ask({ action: "dash" }),
		dashFinish: async (seed, flaps, potion) => {
			try {
				return await ask({
					action: "dash-finish",
					seed,
					flaps,
					potion
				});
			} catch (e) {
				if (e instanceof ToonFlapError && (e.code === "not-done" || e.code === "too-fast")) return null;
				throw e;
			}
		},
		board: async () => await ask({ action: "board" }),
		cup: async () => await ask({ action: "cup" })
	};
}
//#endregion
//#region src/data/toonflap.ts
/**
* Toon Flap's talking to the server (docs/TOON-FLAP-PLAN.md). The `toonflap` server function makes each run's checks,
* marks them once and replays the flaps to check the time. The preview uses the browser-only trial instead (trialBackend
* in src/games/toonflap/backend.ts). The teacher's switch is at the foot.
*/
/** The real school server. */
var liveToonFlap = fromServer(async (body) => {
	return askGameFunction("toonflap", body, "Toon Flap couldn’t be reached. Check the internet and try again.");
});
async function fetchToonFlapSettings(classId) {
	const row = await readSettings([
		"toonflap_enabled",
		"toonflap_maths",
		"toonflap_read_time"
	], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Toon Flap settings.");
	const maths = [
		"off",
		"choose",
		"on"
	].find((m) => m === row.toonflap_maths) ?? "on";
	return {
		enabled: row.toonflap_enabled === true,
		maths,
		readTime: row.toonflap_read_time !== false
	};
}
var fetchToonFlapEnabled = async (classId) => (await fetchToonFlapSettings(classId)).enabled;
/** The teacher's Games table line for a class. */
async function fetchToonFlapClass(classId) {
	const { data, error } = await supabase.rpc("teacher_toonflap_class", { target_class: classId });
	if (error || !data) throw new FriendlyError("We couldn’t load Toon Flap for this class.");
	return data;
}
/** One student's flights, or null if they haven't played. */
async function fetchToonFlapStudent(student) {
	const { data, error } = await supabase.rpc("teacher_toonflap_student", { student });
	if (error) throw new FriendlyError("We couldn’t load Toon Flap for this student.");
	return data ?? null;
}
/** Saves any of the settings (teacher_set_toonflap leaves out the rest). */
async function saveToonFlapSetting(change, classId) {
	const { error } = await supabase.rpc("teacher_set_toonflap", {
		enabled: change.enabled ?? null,
		maths: change.maths ?? null,
		read_time: change.readTime ?? null,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
//#endregion
export { liveToonFlap as a, fetchToonFlapStudent as i, fetchToonFlapEnabled as n, saveToonFlapSetting as o, fetchToonFlapSettings as r, ToonFlapError as s, fetchToonFlapClass as t };

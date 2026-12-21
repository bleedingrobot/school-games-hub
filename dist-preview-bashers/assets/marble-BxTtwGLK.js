import { i as SUPABASE_URL, r as SUPABASE_PUBLISHABLE_KEY, t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { t as parseMathsSwitch } from "./mathsSwitch-5gxr6yXn.js";
import { a as turnsToday } from "./unlimited-D6gB6xjU.js";
import { t as doorsFromMask } from "./maths-66ldHmIk.js";
//#region src/data/marble.ts
/**
* Marble Rush's saving and loading (stage M.4).
*
* Before a run the marble server function hands out a stamped seed. When the run is finished, the
* recorded inputs are put in a small queue kept in this browser (one per student) and sent to the
* server, which replays them itself and keeps the time it works out. A dropped Wi-Fi connection just
* means the queue is sent later; sending a run twice is safe (the seed saves once).
*/
var queueKey = (player) => `sgh-marble-queue:${player}`;
/** How long a run waits for the server to start before it is played without it. */
var START_TIMEOUT_MS = 6e3;
var memoryQueues = /* @__PURE__ */ new Map();
function readQueue(player) {
	const mem = memoryQueues.get(player);
	if (mem) return mem;
	try {
		const raw = JSON.parse(localStorage.getItem(queueKey(player)) ?? "[]");
		return Array.isArray(raw) ? raw : [];
	} catch {
		return [];
	}
}
function writeQueue(player, items) {
	memoryQueues.set(player, items);
	try {
		if (items.length) localStorage.setItem(queueKey(player), JSON.stringify(items));
		else localStorage.removeItem(queueKey(player));
	} catch {}
}
function enqueueRun(player, report) {
	writeQueue(player, [...readQueue(player).filter((r) => r.seed !== report.seed), report].slice(-12));
}
async function post(body, keepalive = false, timeoutMs = 0) {
	try {
		const { data } = await supabase.auth.getSession();
		const token = data.session?.access_token;
		if (!token) return null;
		return await fetch(`${SUPABASE_URL}/functions/v1/marble`, {
			method: "POST",
			keepalive,
			...timeoutMs ? { signal: AbortSignal.timeout(timeoutMs) } : {},
			headers: {
				Authorization: `Bearer ${token}`,
				apikey: SUPABASE_PUBLISHABLE_KEY,
				"Content-Type": "application/json"
			},
			body: JSON.stringify(body)
		});
	} catch {
		return null;
	}
}
/**
* Starts a run: a stamped seed, and (if the teacher allows maths and the student wants it) the run's questions and open doors.
* Null if the server can't be reached; the run can still be played without maths, it just won't be saved.
*/
async function startRun(course, mode, maths = false) {
	const response = await post({
		action: "start",
		course,
		mode,
		maths
	}, false, START_TIMEOUT_MS);
	if (response?.status === 409) return "done-today";
	if (!response?.ok) return null;
	try {
		const body = await response.json();
		if (typeof body.seed !== "string" || typeof body.stamp !== "string" || !Array.isArray(body.doors) || !Array.isArray(body.gates)) return null;
		return {
			seed: body.seed,
			stamp: body.stamp,
			maths: body.maths === true,
			rescue: body.rescue === true,
			doors: body.doors.filter((d) => Number.isInteger(d)),
			gates: body.gates,
			pits: Array.isArray(body.pits) ? body.pits : [],
			rescues: Array.isArray(body.rescues) ? body.rescues : [],
			gems: Array.isArray(body.gems) ? body.gems : [],
			rightGems: Array.isArray(body.rightGems) ? body.rightGems.filter((d) => Number.isInteger(d)) : [],
			...body.runsLeft === null || typeof body.runsLeft === "number" ? { runsLeft: body.runsLeft } : {}
		};
	} catch {
		return null;
	}
}
/**
* Runs left today (10 a day): a number, null on an "Unlimited today" day, or undefined if it can't be read (the server
* still checks at the start of every run).
*/
async function fetchMarbleRunsLeft(onLimit) {
	try {
		const { data, error } = await supabase.rpc("my_moves_left");
		const raw = data;
		if (error || typeof raw?.marble?.runs !== "number") return void 0;
		if (Array.isArray(raw.unlimited) && raw.unlimited.includes("marble")) return null;
		const limit = turnsToday(10, Array.isArray(raw.double) && raw.double.includes("marble"));
		onLimit?.(limit);
		return Math.max(0, limit - raw.marble.runs);
	} catch {
		return;
	}
}
/** The server's mark for a pit-stop or rescue answer: null if it could not be reached (the question is then just skipped). */
async function answerQuestion(started, course, mode, slot, answer, ms) {
	const response = await post({
		action: "answer",
		seed: started.seed,
		stamp: started.stamp,
		course,
		mode,
		slot,
		answer,
		ms
	});
	if (!response?.ok) return null;
	try {
		const body = await response.json();
		return typeof body.right === "boolean" && typeof body.answer === "number" ? {
			right: body.right,
			answer: body.answer
		} : null;
	} catch {
		return null;
	}
}
var chain = Promise.resolve();
/** Sends the queue one run at a time. Never throws: says whether everything got through. */
function flushRuns(player, keepalive = false) {
	const next = chain.then(() => sendRuns(player, keepalive));
	chain = next.catch(() => false);
	return next;
}
async function sendRuns(player, keepalive) {
	for (let round = 0; round < 13; round++) {
		const first = readQueue(player)[0];
		if (!first) return true;
		const response = await post({
			action: "save",
			...first
		}, keepalive);
		if (!response) return false;
		if (response.ok || response.status === 400) writeQueue(player, readQueue(player).filter((r) => r.seed !== first.seed));
		else return false;
	}
	return readQueue(player).length === 0;
}
/** The student's saved bests (without questions), or null if the server can't be reached. */
async function loadServerBests(maths = false) {
	try {
		const { data, error } = await supabase.rpc("my_marble");
		if (error || !Array.isArray(data)) return null;
		const out = {};
		for (const b of data) {
			if (b.maths !== maths) continue;
			out[b.course] = {
				...out[b.course],
				[b.mode]: b.steps
			};
		}
		return out;
	} catch {
		return null;
	}
}
/** A recorded run to race against, or null (none yet, or the server can't be reached). */
async function loadGhost(course, mode, which, maths = false) {
	try {
		const { data, error } = await supabase.rpc("marble_ghost", {
			in_course: course,
			in_mode: mode,
			in_maths: maths,
			which
		});
		if (error || !data || typeof data !== "object") return null;
		const g = data;
		if (typeof g.name !== "string" || typeof g.steps !== "number" || typeof g.inputs !== "string") return null;
		return {
			name: g.name,
			steps: g.steps,
			inputs: g.inputs,
			doors: doorsFromMask(typeof g.doors === "number" ? g.doors : 0),
			gems: doorsFromMask(typeof g.gems === "number" ? g.gems : 0, 16)
		};
	} catch {
		return null;
	}
}
/** The class board for a course and mode (with or without maths), or null if it can't be loaded. */
async function loadBoard(course, mode, maths = false) {
	try {
		const { data, error } = await supabase.rpc("marble_board", {
			in_course: course,
			in_mode: mode,
			in_maths: maths
		});
		if (error || !data || typeof data !== "object" || !Array.isArray(data.top)) return null;
		return data;
	} catch {
		return null;
	}
}
/** What the teacher allows for Marble Rush maths in a class. If a student's game can't read it, maths stays off. */
async function fetchMarbleSwitches(classId) {
	const row = await readSettings(["marble_maths", "marble_rescue"], classId);
	if (!row && classId) throw new FriendlyError("We couldn’t load this setting.");
	return {
		maths: parseMathsSwitch(row?.marble_maths),
		rescue: row ? row.marble_rescue !== false : true
	};
}
async function saveMarbleMaths(mode, classId) {
	const { error } = await supabase.rpc("teacher_set_marble_maths", {
		mode,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
async function saveMarbleRescue(enabled, classId) {
	const { error } = await supabase.rpc("teacher_set_marble_rescue", {
		enabled,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
//#endregion
export { flushRuns as a, loadServerBests as c, startRun as d, fetchMarbleSwitches as i, saveMarbleMaths as l, enqueueRun as n, loadBoard as o, fetchMarbleRunsLeft as r, loadGhost as s, answerQuestion as t, saveMarbleRescue as u };

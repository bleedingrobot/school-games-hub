import { i as SUPABASE_URL, r as SUPABASE_PUBLISHABLE_KEY, t as supabase } from "./supabase-DvvZNEBB.js";
import "./ladder-B3nY03dU.js";
import "./questionLog-BICzmRF_.js";
//#region src/lib/errorLog.ts
/** A file in the code without the site address, query or hash: "/assets/Marble-abc123.js:1:2345". */
function shortUrl(url) {
	try {
		const u = new URL(url);
		return u.origin === (typeof location === "undefined" ? "" : location.origin) ? u.pathname : `${u.host}${u.pathname}`;
	} catch {
		return url;
	}
}
/** Where in the code: the first line of the stack that names a file, as file:line:column. */
function sourceOf(stack, fallback = "") {
	for (const line of (stack ?? "").split("\n")) {
		const m = /((?:https?:\/\/)?[^\s()@]+?):(\d+):(\d+)\)?\s*$/.exec(line);
		if (m) return `${shortUrl(m[1])}:${m[2]}:${m[3]}`.slice(0, 200);
	}
	return fallback.slice(0, 200);
}
var log = null;
function messageOf(reason) {
	if (reason instanceof Error) return {
		message: `${reason.name}: ${reason.message}`,
		stack: reason.stack
	};
	if (typeof reason === "string") return { message: reason };
	try {
		return { message: JSON.stringify(reason) ?? String(reason) };
	} catch {
		return { message: String(reason) };
	}
}
/** Notes an error from anywhere in the site (the crash screen, a failed server call). Never throws. */
function reportError(kind, error, source) {
	try {
		if (!log) return;
		const { message, stack } = messageOf(error);
		log.note(kind, message, source ?? sourceOf(stack));
	} catch {}
}
//#endregion
//#region src/lib/gameFunction.ts
/**
* Sends a request to one of the site's server functions (supabase/functions/<name>) as the signed-in pupil, the same
* way for every game (shared code item 5, Dec 2026; before, each game's data file had its own copy of this block).
*/
/**
* The server's reply (an empty or broken body still gives its status), 'signed-out' when nobody is signed in, or
* 'unreachable' when the request didn't get through (no internet, or no answer within `timeoutMs`).
*/
async function callGameFunction(name, body, options = {}) {
	const { data } = await supabase.auth.getSession();
	const token = data.session?.access_token;
	if (!token) return "signed-out";
	let response;
	try {
		response = await fetch(`${SUPABASE_URL}/functions/v1/${name}`, {
			method: "POST",
			signal: AbortSignal.timeout(options.timeoutMs ?? 12e3),
			...options.keepalive ? { keepalive: true } : {},
			headers: {
				Authorization: `Bearer ${token}`,
				apikey: SUPABASE_PUBLISHABLE_KEY,
				"Content-Type": "application/json"
			},
			body: JSON.stringify(body)
		});
	} catch {
		return "unreachable";
	}
	let parsed = {};
	try {
		parsed = await response.json();
	} catch {}
	if (response.status >= 500 && response.status !== 503) {
		const said = typeof parsed.error === "string" ? `: ${parsed.error}` : "";
		reportError("call", `${name} answered ${response.status}${said}`, `functions/${name}`);
	}
	return {
		status: response.status,
		body: parsed
	};
}
/**
* The same, always as a reply a game's backend understands: 401 "Please sign in again." when signed out, and 503 with
* `offline` (the game's own words) when the server couldn't be reached.
*/
async function askGameFunction(name, body, offline, timeoutMs) {
	const reply = await callGameFunction(name, body, { timeoutMs });
	if (reply === "signed-out") return {
		status: 401,
		body: { error: "Please sign in again." }
	};
	if (reply === "unreachable") return {
		status: 503,
		body: { error: offline }
	};
	return reply;
}
//#endregion
export { callGameFunction as n, askGameFunction as t };

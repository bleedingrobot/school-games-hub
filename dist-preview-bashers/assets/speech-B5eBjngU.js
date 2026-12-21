import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
//#region src/speech.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var STORAGE_KEY = "sgh-read-aloud";
/** The saved choice wins; with nothing saved (or storage blocked) use `fallback`. */
function readSaved(fallback = false) {
	try {
		const saved = localStorage.getItem(STORAGE_KEY);
		if (saved === "true") return true;
		if (saved === "false") return false;
		return fallback;
	} catch {
		return fallback;
	}
}
/** Can this browser talk at all? */
var canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
var canPlayClips = () => typeof Audio !== "undefined" && typeof window !== "undefined";
/** "Yes! 5: 3 and 2." → "yes-5-3-and-2", the clip's file name. */
function voiceSlug(text) {
	return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
/** Can this device read aloud at all, with clips or its own voice? */
var canReadAloud = () => canSpeak() || canPlayClips();
var clip = null;
/** Goes up each time something new is said or speech is stopped, so a line that was cut off never reports "finished". */
var turn = 0;
/** `onEnd` wrapped so it runs at most once, and only while this is still the line being said. */
function finisher(onEnd) {
	if (!onEnd) return () => {};
	const mine = turn;
	let done = false;
	return () => {
		if (done || mine !== turn) return;
		done = true;
		onEnd();
	};
}
/** Novelty and robotic voices that come with Macs and iPads (Fred, Albert, Bubbles, the Eloquence voices...): never used. */
var NOVELTY = /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|eddy|flo|fred|good news|grandma|grandpa|hysterical|jester|junior|kathy|organ|pipe organ|princess|ralph|reed|rocko|sandy|shelley|superstar|trinoids|whisper|wobble|zarvox)\b/i;
var LANG_SCORE = {
	"en-nz": 40,
	"en-au": 30,
	"en-gb": 25,
	"en-ie": 20,
	"en-us": 20
};
/**
* How nice a voice sounds, best highest (James, 4 Dec 2026: the default iMac voice was very poor). English only; Kiwi, then
* Australian, British and American; the downloaded Premium/Enhanced, Siri, Natural (Edge) and Google (Chrome) voices well above
* the rest; novelty voices never. Below 0 means don't use it.
*/
function voiceScore(v) {
	const lang = v.lang.replace("_", "-").toLowerCase();
	if (!lang.startsWith("en")) return -1;
	if (NOVELTY.test(v.name)) return -1;
	let score = LANG_SCORE[lang.slice(0, 5)] ?? 10;
	if (/premium/i.test(v.name)) score += 60;
	else if (/enhanced/i.test(v.name)) score += 50;
	if (/siri/i.test(v.name)) score += 45;
	if (/natural|neural/i.test(v.name)) score += 45;
	if (/google/i.test(v.name)) score += 35;
	if (/compact/i.test(v.name)) score -= 20;
	if (/\b(samantha|karen|daniel|moira|serena|kate|catherine|lee|matilda|aria|jenny|libby|sonia|natasha|william)\b/i.test(v.name)) score += 15;
	return score;
}
/** The nicest English voice on this device, or null to let the browser choose. */
function bestVoice(voices) {
	let best = null;
	let bestScore = -1;
	for (const v of voices) {
		const score = voiceScore(v);
		if (score > bestScore) {
			best = v;
			bestScore = score;
		}
	}
	return best;
}
/** Chosen once the device's voices have loaded (some browsers load them late, then fire voiceschanged). */
var chosen;
function deviceVoice() {
	if (chosen !== void 0) return chosen;
	const voices = window.speechSynthesis.getVoices?.() ?? [];
	if (!voices.length) {
		window.speechSynthesis.addEventListener?.("voiceschanged", () => chosen = void 0, { once: true });
		return null;
	}
	chosen = bestVoice(voices);
	return chosen;
}
try {
	if (canSpeak()) deviceVoice();
} catch {}
function browserVoice(text, finished) {
	if (!canSpeak()) {
		finished();
		return;
	}
	try {
		window.speechSynthesis.cancel();
		const u = new SpeechSynthesisUtterance(text);
		const voice = deviceVoice();
		if (voice) u.voice = voice;
		u.lang = voice?.lang ?? "en-NZ";
		u.rate = .85;
		u.onend = finished;
		u.onerror = finished;
		window.speechSynthesis.speak(u);
	} catch {
		finished();
	}
}
/**
* Says it now, stopping anything still being said. With a clip folder, plays `<folder><slug>.mp3`
* and only falls back to the browser's voice if that clip can't play. Does nothing where there is no voice.
* `onEnd` runs once when the line has finished (or failed, or there is no voice to say it), and never if it was
* stopped or replaced by newer speech, so a game can start an answer clock after the question has been heard.
*/
function speak(text, clipFolder, onEnd) {
	stopSpeaking();
	const finished = finisher(onEnd);
	if (!text) {
		finished();
		return;
	}
	if (!clipFolder || !canPlayClips()) {
		browserVoice(text, finished);
		return;
	}
	try {
		const audio = new Audio(`${clipFolder}${voiceSlug(text)}.mp3`);
		clip = audio;
		let fellBack = false;
		const fallBack = () => {
			if (fellBack || clip !== audio) return;
			fellBack = true;
			clip = null;
			browserVoice(text, finished);
		};
		audio.addEventListener("ended", finished);
		audio.addEventListener("error", fallBack);
		const playing = audio.play();
		if (playing && typeof playing.catch === "function") playing.catch((err) => {
			if (err?.name === "NotAllowedError" && typeof window !== "undefined") {
				const retry = () => {
					window.removeEventListener("pointerdown", retry, true);
					window.removeEventListener("keydown", retry, true);
					if (clip !== audio) return;
					audio.play()?.catch?.(fallBack);
				};
				window.addEventListener("pointerdown", retry, true);
				window.addEventListener("keydown", retry, true);
				return;
			}
			fallBack();
		});
	} catch {
		browserVoice(text, finished);
	}
}
function stopSpeaking() {
	turn++;
	if (clip) {
		try {
			clip.pause();
		} catch {}
		clip = null;
	}
	try {
		if (canSpeak()) window.speechSynthesis.cancel();
	} catch {}
}
/** The "Read to me" setting, shared by every screen that asks for it. */
function useReadAloud(options) {
	const defaultOn = options?.defaultOn ?? false;
	const [on, setOnState] = (0, import_react.useState)(() => readSaved(defaultOn));
	return {
		on,
		setOn: (0, import_react.useCallback)((value) => {
			setOnState(value);
			if (!value) stopSpeaking();
			try {
				localStorage.setItem(STORAGE_KEY, String(value));
			} catch {}
		}, []),
		available: canReadAloud()
	};
}
//#endregion
export { stopSpeaking as a, speak as i, canSpeak as n, useReadAloud as o, readSaved as r, voiceSlug as s, canReadAloud as t };

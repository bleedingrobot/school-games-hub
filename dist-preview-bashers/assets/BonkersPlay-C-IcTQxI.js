import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { $u as SPECIAL, Ju as liveBonkers, Qu as POINTS, Xu as AUTO_SHARE, Yu as BonkersError, Zu as BOOSTS, ad as expectedGear, ed as STARS, id as basePower, nd as SURPRISES, rd as TOUGH, td as STARS_TO_TRAINER } from "./registry-CrLE76EO.js";
import { t as sharedAudio } from "./audio-ZrG5zczU.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak, o as useReadAloud, r as readSaved } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { a as useMusic, i as trackUrl, o as useMusicSettings, r as setMusic } from "./music-FT9h0hzh.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { E as hasUnlock, n as useCenturyDays, t as CenturyLock, w as century_sticker_default } from "./unlocks-BMuyowh_.js";
//#region src/games/bonkers/sound/bq-defeat.mp3
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var bq_defeat_default = new URL("bq-defeat-DEksqsxN.mp3", import.meta.url).href;
//#endregion
//#region src/games/bonkers/sound/bq-victory-big.mp3
var bq_victory_big_default = new URL("bq-victory-big-D0Nu1o6W.mp3", import.meta.url).href;
//#endregion
//#region src/games/bonkers/sound/bq-victory.mp3
var bq_victory_default = new URL("bq-victory-Ds_D903G.mp3", import.meta.url).href;
//#endregion
//#region src/games/bonkers/sfx.ts
var STINGERS = /* #__PURE__ */ Object.assign({
	"./sound/bq-defeat.mp3": bq_defeat_default,
	"./sound/bq-victory-big.mp3": bq_victory_big_default,
	"./sound/bq-victory.mp3": bq_victory_default
});
var stinger = (name) => STINGERS[`./sound/${name}.mp3`];
/** Everything starts a moment from now, so the first edge of a sound is never cut off. */
var LEAD = .02;
var ctx = null;
var out = null;
var noiseBuf = null;
function audio() {
	try {
		ctx = sharedAudio();
		if (!ctx) return null;
		if (!out) {
			const comp = ctx.createDynamicsCompressor();
			comp.threshold.value = -8;
			comp.ratio.value = 4;
			comp.knee.value = 6;
			const master = ctx.createGain();
			master.gain.value = .8;
			comp.connect(master).connect(ctx.destination);
			out = comp;
		}
		return {
			c: ctx,
			o: out
		};
	} catch {
		return null;
	}
}
var rand = (a, b) => a + Math.random() * (b - a);
var jitter = (x, by = .08) => x * rand(1 - by, 1 + by);
/** One of n versions, never the same as last time for that sound. */
var lastPick = /* @__PURE__ */ new Map();
function pick(key, n) {
	const prev = lastPick.get(key) ?? -1;
	let i = Math.floor(Math.random() * n);
	if (n > 1 && i === prev) i = (i + 1 + Math.floor(Math.random() * (n - 1))) % n;
	lastPick.set(key, i);
	return i;
}
function envelope(c, t, vol, attack, dur) {
	const g = c.createGain();
	g.gain.setValueAtTime(1e-4, t);
	g.gain.exponentialRampToValueAtTime(Math.max(vol, 2e-4), t + attack);
	g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
	return g;
}
/** One note, sliding from f to `to`, with an optional wobble (vibrato) and a soft top cut. */
function tone(a, p) {
	const { c, o } = a;
	const t = c.currentTime + LEAD + (p.at ?? 0);
	const osc = c.createOscillator();
	osc.type = p.type ?? "sine";
	osc.frequency.setValueAtTime(p.f, t);
	if (p.to && p.to !== p.f) osc.frequency.exponentialRampToValueAtTime(p.to, t + p.dur);
	let node = osc;
	if (p.lowpass) {
		const lp = c.createBiquadFilter();
		lp.type = "lowpass";
		lp.frequency.value = p.lowpass;
		node = node.connect(lp);
	}
	const g = envelope(c, t, p.vol, p.attack ?? .005, p.dur);
	node.connect(g).connect(o);
	osc.start(t);
	osc.stop(t + p.dur + .05);
	if (p.wobble) {
		const lfo = c.createOscillator();
		const depth = c.createGain();
		lfo.frequency.value = p.wobbleHz ?? 7;
		depth.gain.value = p.wobble;
		lfo.connect(depth).connect(osc.frequency);
		lfo.start(t);
		lfo.stop(t + p.dur + .05);
	}
}
/** A burst of filtered noise (thuds, whooshes, crashes), its filter sliding from f to `to`. */
function noise(a, p) {
	const { c, o } = a;
	const t = c.currentTime + LEAD + (p.at ?? 0);
	if (!noiseBuf) {
		noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
		const d = noiseBuf.getChannelData(0);
		for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
	}
	const src = c.createBufferSource();
	src.buffer = noiseBuf;
	const f = c.createBiquadFilter();
	f.type = p.type ?? "lowpass";
	f.Q.value = p.q ?? 1;
	f.frequency.setValueAtTime(p.f, t);
	if (p.to && p.to !== p.f) f.frequency.exponentialRampToValueAtTime(p.to, t + p.dur);
	const g = envelope(c, t, p.vol, p.attack ?? .003, p.dur);
	src.connect(f).connect(g).connect(o);
	src.start(t, Math.random() * 1.5);
	src.stop(t + p.dur + .05);
}
var thud = (a, at = 0, k = 1) => {
	tone(a, {
		f: jitter(150) * k,
		to: 42,
		dur: .22,
		vol: .9,
		at
	});
	noise(a, {
		f: 2200,
		to: 160,
		dur: .12,
		vol: .7,
		at
	});
};
var whoosh = (a, at = 0, dur = .18, up = true, vol = .3) => noise(a, {
	type: "bandpass",
	f: up ? 400 : 2600,
	to: up ? 3200 : 300,
	q: 1.4,
	dur,
	vol,
	at,
	attack: dur * .6
});
var sparkle = (a, at = 0, n = 5, vol = .12) => {
	const notes = [
		1568,
		1760,
		2093,
		2349,
		2637,
		3136,
		3520
	];
	for (let i = 0; i < n; i++) tone(a, {
		f: notes[Math.floor(Math.random() * notes.length)],
		dur: .22,
		vol,
		at: at + i * rand(.035, .07)
	});
};
var boom = (a, at = 0, size = 1) => {
	noise(a, {
		f: 1800,
		to: 60,
		dur: .6 * size,
		vol: .6,
		at
	});
	tone(a, {
		f: 70,
		to: 28,
		dur: .5 * size,
		vol: .8,
		at
	});
};
var crash = (a, at = 0, dur = 1.2, vol = .18) => noise(a, {
	type: "highpass",
	f: 5e3,
	to: 3e3,
	dur,
	vol,
	at
});
/** A brassy note: two detuned saws through a filter. */
var brass = (a, f, at, dur, vol = .12, wobble = 0) => {
	tone(a, {
		type: "sawtooth",
		f,
		dur,
		vol,
		at,
		attack: .03,
		lowpass: 2400,
		wobble,
		wobbleHz: 5.5
	});
	tone(a, {
		type: "sawtooth",
		f: f * 1.006,
		dur,
		vol: vol * .8,
		at,
		attack: .03,
		lowpass: 2e3
	});
	tone(a, {
		type: "square",
		f: f / 2,
		dur,
		vol: vol * .35,
		at,
		attack: .03,
		lowpass: 900
	});
};
var slideWhistle = (a, from, to, at = 0, dur = .45, vol = .12) => tone(a, {
	f: from,
	to,
	dur,
	vol,
	at,
	attack: .02,
	wobble: 6,
	wobbleHz: 9
});
/** A number from a name, so each monster always has the same voice. */
function hash(s) {
	let h = 7;
	for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 100003;
	return h;
}
/** The monster's growl, squeak or grumble: pitch and wobble from its name, deeper for big ones. */
function growl(a, cue, at = 0, long = false) {
	const h = hash(cue.foe ?? "monster");
	const base = (cue.big ? 55 : 90) + h % 7 * (cue.big ? 9 : 22);
	const kind = h % 3;
	const dur = (long ? .6 : .32) * rand(.9, 1.15);
	const up = kind === 1;
	tone(a, {
		type: "sawtooth",
		f: jitter(base),
		to: jitter(base * (up ? 1.6 : .7)),
		dur,
		vol: .28,
		at,
		attack: .04,
		wobble: base * .12,
		wobbleHz: 14 + h % 9,
		lowpass: 1400
	});
	tone(a, {
		type: kind === 2 ? "square" : "triangle",
		f: jitter(base * 2.01),
		to: base * (up ? 2.8 : 1.3),
		dur,
		vol: .1,
		at,
		attack: .04,
		lowpass: 2200
	});
	if (cue.big) noise(a, {
		type: "bandpass",
		f: 300,
		q: 2,
		dur,
		vol: .12,
		at,
		attack: .05
	});
}
var SMASHES = {
	knight: [
		(a, k) => {
			thud(a, 0, k);
			[
				523,
				1361,
				2143
			].forEach((f) => tone(a, {
				type: "square",
				f: jitter(f, .04) * k,
				dur: .35,
				vol: .05,
				at: .005,
				lowpass: 5e3
			}));
		},
		(a, k) => {
			thud(a, 0, k);
			tone(a, {
				type: "triangle",
				f: jitter(880) * k,
				to: 860 * k,
				dur: .5,
				vol: .12,
				wobble: 12,
				wobbleHz: 30
			});
		},
		(a, k) => {
			noise(a, {
				type: "bandpass",
				f: 900 * k,
				q: 6,
				dur: .15,
				vol: .5
			});
			thud(a, .02, k * .8);
		}
	],
	dazzler: [
		(a, k) => {
			tone(a, {
				type: "sawtooth",
				f: jitter(1800) * k,
				to: 180,
				dur: .16,
				vol: .12,
				lowpass: 4e3
			});
			thud(a, .03, k);
			sparkle(a, .05, 2);
		},
		(a, k) => {
			tone(a, {
				type: "square",
				f: jitter(600) * k,
				to: 2400,
				dur: .09,
				vol: .07
			});
			tone(a, {
				type: "square",
				f: 2400,
				to: 300,
				dur: .12,
				vol: .07,
				at: .09
			});
			thud(a, .08, k);
		},
		(a, k) => {
			thud(a, 0, k);
			[
				784,
				988,
				1175
			].forEach((f, i) => tone(a, {
				type: "triangle",
				f: f * k,
				dur: .12,
				vol: .09,
				at: .03 + i * .04
			}));
		}
	],
	granny: [
		(a, k) => {
			thud(a, 0, k);
			tone(a, {
				f: jitter(220) * k,
				to: 330 * k,
				dur: .35,
				vol: .2,
				wobble: 60,
				wobbleHz: 16,
				at: .02
			});
		},
		(a, k) => {
			noise(a, {
				f: 600,
				to: 120,
				dur: .2,
				vol: .6
			});
			tone(a, {
				f: jitter(110) * k,
				to: 55,
				dur: .25,
				vol: .6
			});
		},
		(a, k) => {
			thud(a, 0, k);
			tone(a, {
				type: "triangle",
				f: jitter(300) * k,
				to: 150,
				dur: .3,
				vol: .18,
				wobble: 40,
				wobbleHz: 12,
				at: .03
			});
		}
	],
	ninja: [
		(a, k) => {
			whoosh(a, 0, .12, true, .35);
			noise(a, {
				type: "bandpass",
				f: 3200 * k,
				q: 3,
				dur: .05,
				vol: .6,
				at: .11
			});
			thud(a, .11, k);
		},
		(a, k) => {
			whoosh(a, 0, .09, false, .3);
			whoosh(a, .08, .09, true, .3);
			thud(a, .16, k);
		},
		(a, k) => {
			noise(a, {
				type: "highpass",
				f: 2500,
				dur: .04,
				vol: .5
			});
			thud(a, .01, k);
			tone(a, {
				type: "square",
				f: 1200 * k,
				to: 600,
				dur: .05,
				vol: .05
			});
		}
	]
};
/** Each hero's special move. */
var SPECIALS = {
	knight: (a) => {
		boom(a, 0, 1.4);
		[
			196,
			393,
			589,
			911
		].forEach((f, i) => tone(a, {
			type: "sine",
			f,
			dur: 2.2,
			vol: .18 / (i + 1),
			at: .01,
			wobble: 2,
			wobbleHz: 4
		}));
		crash(a, 0, 1.6);
	},
	dazzler: (a) => {
		[
			523,
			659,
			784,
			1047,
			1319,
			1568
		].forEach((f, i) => tone(a, {
			type: "square",
			f,
			dur: .12,
			vol: .06,
			at: i * .06
		}));
		sparkle(a, .3, 10, .07);
		boom(a, .4);
	},
	granny: (a) => {
		for (let i = 0; i < 4; i++) whoosh(a, i * .16, .16, i % 2 === 0, .32);
		slideWhistle(a, 400, 1600, 0, .6);
		thud(a, .65);
	},
	ninja: (a) => {
		slideWhistle(a, 1500, 300, 0, .5, .14);
		noise(a, {
			f: 900,
			to: 200,
			dur: .25,
			vol: .6,
			at: .5
		});
		boom(a, .5, .8);
		sparkle(a, .7, 3);
	}
};
var C = {
	G3: 196,
	C4: 262,
	E4: 330,
	G4: 392,
	A4: 440,
	C5: 523,
	D5: 587,
	E5: 659,
	G5: 784,
	C6: 1047
};
function fanfare(a, big) {
	const n = pick("fanfare", 2);
	const runs = [[
		[
			C.G4,
			0,
			.12
		],
		[
			C.G4,
			.13,
			.12
		],
		[
			C.G4,
			.26,
			.12
		],
		[
			C.C5,
			.4,
			.9
		]
	], [
		[
			C.C5,
			0,
			.14
		],
		[
			C.E5,
			.15,
			.14
		],
		[
			C.G5,
			.3,
			.14
		],
		[
			C.E5,
			.45,
			.12
		],
		[
			C.G5,
			.58,
			.9
		]
	]][n];
	runs.forEach(([f, at, d]) => brass(a, f, at, d, .13));
	const end = runs.at(-1)[1];
	[
		C.C4,
		C.E4,
		C.G4
	].forEach((f) => brass(a, f, end, 1.2, .07));
	boom(a, end, .7);
	crash(a, end, 1.4);
	for (let i = 0; i < 6; i++) noise(a, {
		type: "bandpass",
		f: 180,
		q: 1,
		dur: .07,
		vol: .25,
		at: end - .35 + i * .05
	});
	if (big) {
		[
			C.C5,
			C.E5,
			C.G5,
			C.C6
		].forEach((f, i) => brass(a, f, end + 1 + i * .12, i === 3 ? 1.4 : .11, .12));
		[
			C.C4,
			C.E4,
			C.G4,
			C.C5
		].forEach((f) => brass(a, f, end + 1.36, 1.6, .06));
		boom(a, end + 1.36, 1.2);
		crash(a, end + 1.36, 2);
		sparkle(a, end + 1.4, 12, .06);
	} else sparkle(a, end + .1, 6, .06);
}
function sadTrombone(a) {
	[
		[
			233,
			0,
			.32
		],
		[
			220,
			.36,
			.32
		],
		[
			208,
			.72,
			.32
		],
		[
			196,
			1.08,
			1
		]
	].forEach(([f, at, d], i) => brass(a, f, at, d, .22, i === 3 ? 8 : 0));
}
var stingerEl = null;
/** Plays a recorded stinger if there is one; false when there isn't (or it can't play). */
function playStinger(name) {
	const url = stinger(name);
	if (!url || typeof Audio === "undefined") return false;
	try {
		stingerEl?.pause();
		const el = new Audio(url);
		el.volume = .8;
		stingerEl = el;
		el.play()?.catch?.(() => void 0);
		return true;
	} catch {
		return false;
	}
}
/** Plays one of Smash Quest's sounds. */
function playBq(sound, cue = {}) {
	if (sound === "win" || sound === "win-big") {
		if (playStinger(sound === "win-big" ? "bq-victory-big" : "bq-victory")) return;
	}
	if (sound === "lose" && playStinger("bq-defeat")) return;
	const a = audio();
	if (!a) return;
	try {
		const hero = cue.hero ?? "knight";
		const times = cue.times ?? 1;
		switch (sound) {
			case "tap": {
				const v = pick("tap", 3);
				tone(a, {
					type: v === 2 ? "triangle" : "sine",
					f: jitter([
						520,
						700,
						880
					][v]),
					to: [
						1040,
						1100,
						1320
					][v],
					dur: .07,
					vol: .3
				});
				break;
			}
			case "pick":
				[
					C.C5,
					C.E5,
					C.G5
				].forEach((f, i) => tone(a, {
					type: "triangle",
					f,
					dur: .14,
					vol: .22,
					at: i * .06
				}));
				sparkle(a, .2, 3);
				break;
			case "smash": {
				const fns = SMASHES[hero];
				fns[pick(`smash-${hero}`, fns.length)](a, rand(.9, 1.15));
				break;
			}
			case "big": {
				const fns = SMASHES[hero];
				whoosh(a, 0, .14, true, .3);
				fns[pick(`smash-${hero}`, fns.length)](a, .8);
				boom(a, .08, times >= 3 ? 1.1 : .8);
				if (times >= 3) [
					C.C4,
					C.E4,
					C.G4
				].forEach((f) => brass(a, f * 2, .1, .35, .08));
				sparkle(a, .15, times >= 3 ? 6 : 3);
				break;
			}
			case "mega":
				whoosh(a, 0, .25, true, .4);
				[
					466,
					554,
					698
				].forEach((f) => {
					brass(a, f, .05, .22, .07);
					brass(a, f, .32, .22, .07);
					brass(a, f, .6, .5, .08);
				});
				boom(a, .25, 1.6);
				crash(a, .25, 1.8, .22);
				sparkle(a, .5, 10, .07);
				break;
			case "special":
				SPECIALS[hero](a);
				break;
			case "swing": {
				const v = pick("swing", 3);
				whoosh(a, 0, .16, v !== 1, .32);
				growl(a, cue, .02);
				thud(a, .18, cue.big ? .6 : .85);
				if (v === 2) tone(a, {
					f: 900,
					to: 300,
					dur: .2,
					vol: .08,
					at: .2
				});
				break;
			}
			case "ouch": {
				const v = pick("ouch", 3);
				thud(a, 0, .8);
				if (v === 0) tone(a, {
					f: 600,
					to: 150,
					dur: .4,
					vol: .14,
					wobble: 50,
					wobbleHz: 18,
					at: .05
				});
				if (v === 1) slideWhistle(a, 1200, 350, .05, .35);
				if (v === 2) [
					880,
					660,
					440
				].forEach((f, i) => tone(a, {
					type: "triangle",
					f,
					dur: .12,
					vol: .1,
					at: .08 + i * .09
				}));
				growl(a, cue, .1);
				break;
			}
			case "miss": {
				const v = pick("miss", 2);
				whoosh(a, 0, .2, v === 0, .45);
				slideWhistle(a, v === 0 ? 900 : 700, v === 0 ? 260 : 200, .12, .5, .2);
				break;
			}
			case "boost":
				if (times >= 10) {
					[
						0,
						.22,
						.44
					].forEach((at, i) => [
						466,
						554,
						698
					].forEach((f) => brass(a, f, at, i === 2 ? .6 : .18, .07)));
					sparkle(a, .5, 8);
				} else if (times >= 3) {
					for (let i = 0; i < 10; i++) noise(a, {
						type: "bandpass",
						f: 220,
						dur: .06,
						vol: .18 + i * .02,
						at: i * .045
					});
					[
						C.G4,
						C.C5,
						C.E5
					].forEach((f, i) => brass(a, f, .45 + i * .09, i === 2 ? .4 : .09, .09));
				} else if (times >= 2) {
					[C.C5, C.G5].forEach((f, i) => tone(a, {
						type: "triangle",
						f,
						dur: .18,
						vol: .22,
						at: i * .1
					}));
					sparkle(a, .15, 3);
				} else tone(a, {
					type: "triangle",
					f: jitter(C.G5, .03),
					dur: .15,
					vol: .1
				});
				break;
			case "appear":
				whoosh(a, 0, .25, false, .25);
				growl(a, cue, .15, true);
				if (cue.big) boom(a, .1, 1);
				break;
			case "trainer":
				for (let i = 0; i < 14; i++) noise(a, {
					type: "bandpass",
					f: 160,
					dur: .06,
					vol: .15 + i * .015,
					at: i * .05
				});
				boom(a, .75, 1.2);
				[C.G3, C.C4].forEach((f, i) => brass(a, f, .75 + i * .25, i ? .7 : .22, .12));
				growl(a, {
					...cue,
					big: true
				}, 1.4, true);
				break;
			case "win":
			case "win-big":
				fanfare(a, sound === "win-big");
				break;
			case "lose":
				sadTrombone(a);
				break;
			case "chest":
				tone(a, {
					type: "sawtooth",
					f: 110,
					to: 170,
					dur: .45,
					vol: .06,
					wobble: 25,
					wobbleHz: 23,
					lowpass: 900
				});
				for (let i = 0; i < 9; i++) tone(a, {
					type: "square",
					f: jitter(i % 2 ? 1976 : 1480, .03),
					dur: .09,
					vol: .08,
					at: .5 + i * rand(.05, .09),
					lowpass: 6e3
				});
				sparkle(a, .6, 8);
				break;
			case "levelup":
				[
					C.C5,
					C.E5,
					C.G5,
					C.C6,
					C.E5,
					C.G5,
					C.C6
				].forEach((f, i) => tone(a, {
					type: "square",
					f,
					dur: .1,
					vol: .05,
					at: i * .07,
					lowpass: 5e3
				}));
				[
					C.C4,
					C.E4,
					C.G4,
					C.C5
				].forEach((f) => brass(a, f, .5, 1, .06));
				crash(a, .5, 1.2, .12);
				sparkle(a, .55, 8);
				break;
			case "buy":
				tone(a, {
					type: "square",
					f: 988,
					dur: .07,
					vol: .11,
					lowpass: 6e3
				});
				tone(a, {
					type: "square",
					f: 1319,
					dur: .3,
					vol: .11,
					at: .07,
					lowpass: 6e3
				});
				sparkle(a, .12, 4);
				break;
			case "wear": {
				const v = pick("wear", 2);
				whoosh(a, 0, .12, v === 0, .35);
				tone(a, {
					type: "triangle",
					f: v ? C.E5 : C.G5,
					dur: .18,
					vol: .2,
					at: .1
				});
				break;
			}
		}
	} catch {}
}
//#endregion
//#region src/games/bonkers/keys.ts
/**
* Enter or Space presses the screen's big button (James, 28 Nov 2026: "make sure enter or space bar progresses
* through the turn"): Answer it!, Next fight!, Fight!, See what you got, Back home. Left alone while a question
* pop-up is open (it has its own keys), and when a button or box has the focus (the key already works there).
*/
function useEnterGoes() {
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
			if (e.key !== "Enter" && e.key !== " " || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
			if (e.target?.closest("button, a, input, textarea, select, [contenteditable=\"true\"], [role=\"button\"]")) return;
			if (document.querySelector("[aria-modal=\"true\"]")) return;
			const go = document.querySelector(".bq-btn--big:not([disabled])");
			if (!go) return;
			e.preventDefault();
			go.click();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, []);
}
//#endregion
//#region shared/bonkers/content.ts
/**
* Smash Quest's names and words (docs/BONKERS-PLAN.md): the classes, zones, monsters, trainers, gear and quests. Kept
* apart from the numbers (config.ts) so the words can change without touching the pace. Emoji are drawn stand-ins until
* the bouncy-cartoon paintings (stage B.6).
*/
var CLASSES = [
	"knight",
	"dazzler",
	"granny",
	"ninja"
];
var LOOKS = [
	"boy",
	"girl",
	"animal"
];
var CLASS_INFO = {
	knight: {
		id: "knight",
		name: "Kitchen Knight",
		names: {
			boy: "Kitchen Knight",
			girl: "Kitchen Knight",
			animal: "Kitchen Knight Badger"
		},
		animal: "badger",
		emoji: {
			boy: "🧑‍🍳",
			girl: "👩‍🍳",
			animal: "🦡"
		},
		colour: "#e8833a",
		blurb: "A saucepan helmet, a flowery apron and a very big rolling pin.",
		move: {
			name: "Mighty Whack",
			does: "Your next right answer hits three times as hard."
		}
	},
	dazzler: {
		id: "dazzler",
		name: "Disco Dazzler",
		names: {
			boy: "Disco Dazzler",
			girl: "Disco Dazzler",
			animal: "Disco Dazzler Flamingo"
		},
		animal: "flamingo",
		emoji: {
			boy: "🕺",
			girl: "💃",
			animal: "🦩"
		},
		colour: "#c04fd8",
		blurb: "Sparkly cape, giant sunglasses and the dance moves of a legend.",
		move: {
			name: "Dazzle Dance",
			does: "The monster is so dazzled it can’t smash you this question, and a right answer hits harder."
		}
	},
	granny: {
		id: "granny",
		name: "Pirate Granny",
		names: {
			boy: "Pirate Grandad",
			girl: "Pirate Granny",
			animal: "Pirate Parrot"
		},
		animal: "parrot",
		emoji: {
			boy: "👴",
			girl: "👵",
			animal: "🦜"
		},
		colour: "#2f8fbf",
		blurb: "An eye patch, two knitting needles and absolutely no fear.",
		move: {
			name: "Wool Whirlwind",
			does: "The monster is tied up in wool and can’t smash you for 2 questions."
		}
	},
	ninja: {
		id: "ninja",
		name: "Bin Ninja",
		names: {
			boy: "Bin Ninja",
			girl: "Bin Ninja",
			animal: "Bin Ninja Raccoon"
		},
		animal: "raccoon",
		emoji: {
			boy: "🥷",
			girl: "🥷",
			animal: "🦝"
		},
		colour: "#4a5a6a",
		blurb: "A bin-lid shield, sneaky socks and a pocket full of banana peels.",
		move: {
			name: "Banana Peel",
			does: "The monster slips: a right answer hits twice as hard and you pinch 2 stickers."
		}
	}
};
var m = (id, name, emoji, colour, line, ouch) => ({
	id,
	name,
	emoji,
	colour,
	line,
	ouch
});
var ZONES = [
	{
		id: "laundry",
		name: "Laundry Swamp",
		opens: 1,
		sky: ["#bfe8ff", "#e8f7ff"],
		ground: "#8fcf8a",
		monsters: [
			m("sock-goblin", "Sock Goblin", "🧦", "#3fb0e8", "It smells like a PE bag. It is proud of this.", "My toes! My lovely holey toes!"),
			m("lint-monster", "Lint Monster", "🌫️", "#a9a9c8", "A fluffy grey blob. It has eaten 400 odd socks.", "Fluff! Everywhere! Fluff!"),
			m("angry-pegs", "Angry Pegs", "📎", "#f2c14e", "Three clothes pegs who want to pinch your nose.", "We’ll be back… on the line.")
		],
		big: m("odd-sock-king", "The Odd Sock King", "👑", "#7a5cd6", "He has one sock of every kind. He wants yours.", "My kingdom… for a matching pair!")
	},
	{
		id: "playground",
		name: "Playground of Peril",
		opens: 2,
		sky: ["#bde4ff", "#effaff"],
		ground: "#e8c27a",
		monsters: [
			m("seesaw-serpent", "Seesaw Serpent", "🎢", "#5ac85a", "Up it goes. Down it goes. It never stops going.", "I feel… a bit… seasick…"),
			m("swing-gremlin", "Swing Gremlin", "😈", "#e8703a", "It swings higher than anyone is allowed to.", "Wheeee… oof. Off I fall."),
			m("sandpit-shark", "Sandpit Shark", "🦈", "#8a9aaa", "Dun-dun. Dun-dun. It swims through the sandpit.", "Sand in my gills! Bleurgh!")
		],
		big: m("lost-hat-hydra", "The Lost Hat Hydra", "🧢", "#3f7fe8", "Five heads. Every one wearing somebody’s lost sunhat.", "Fine! Take your hats back!")
	},
	{
		id: "custard",
		name: "Custard Caves",
		opens: 3,
		sky: ["#ffe8a8", "#fff5d6"],
		ground: "#f2cf5a",
		monsters: [
			m("jelly-knight", "Jelly Knight", "🍮", "#e8506a", "It wobbles bravely. It wobbles a lot.", "Wobble… wobble… flop."),
			m("grumpy-teapot", "Grumpy Teapot", "🫖", "#d9895a", "It is short and stout and VERY cross.", "Tip me over and pour me out!"),
			m("sprinkle-bat", "Sprinkle Bat", "🦇", "#ff7ac8", "It flaps about dropping hundreds and thousands.", "Eeek! My sprinkles!")
		],
		big: m("custard-blob", "Big Custard Blob", "🟡", "#f0b429", "It is warm. It is lumpy. It is coming for you.", "Glorp. Glorp. Glorp.")
	},
	{
		id: "bouncy",
		name: "Bouncy Castle Ruins",
		opens: 4,
		sky: ["#c9d8ff", "#eef2ff"],
		ground: "#ff9fb0",
		monsters: [
			m("balloon-ogre", "Balloon Ogre", "🎈", "#e84a4a", "A huge ogre made of party balloons. It squeaks when it walks.", "POP! Oh no, that was my arm."),
			m("trampoline-troll", "Trampoline Troll", "🤸", "#5ac85a", "It boings at you from every direction.", "Boing… boing… bonk."),
			m("party-popper-imp", "Party Popper Imp", "🎉", "#f28c28", "It goes off at the worst possible moment.", "Pff. Streamers everywhere.")
		],
		big: m("bouncy-dragon", "The Bouncy Dragon", "🐉", "#3fbf8f", "An inflatable dragon. Its roar is mostly wheezing.", "Pssssssssssssss…")
	},
	{
		id: "beach",
		name: "Bach Beach Bother",
		opens: 5,
		sky: ["#a8e4ff", "#e8f8ff"],
		ground: "#f2dca0",
		monsters: [
			m("jandal-crab", "Jandal Crab", "🦀", "#e85a3a", "It wears four jandals and slaps them all at once.", "Flip-flop… flip… flop."),
			m("chip-seagull", "Chip-Stealing Seagull", "🐦", "#c8c8d8", "MINE? MINE? MINE? It wants your hot chips.", "Mine… not mine… sorry."),
			m("sunblock-slime", "Sunblock Slime", "🧴", "#ffffff", "A big white blob. Slip, slop, SLIME.", "You forgot to rub me in!")
		],
		big: m("captain-sandcastle", "Captain Sandcastle", "🏰", "#e8b45a", "A sandcastle with a moat, a flag and a very bad temper.", "The tide! The tide is coming in!")
	},
	{
		id: "supermarket",
		name: "Supermarket of Doom",
		opens: 6,
		sky: ["#d6f5e3", "#f2fff7"],
		ground: "#c9c9c9",
		monsters: [
			m("trolley-beast", "Trolley Beast", "🛒", "#8a9aaa", "It has one wobbly wheel and a bad attitude.", "Clatter! Clang! Squeak!"),
			m("shouty-banana", "Shouty Banana", "🍌", "#f5d63c", "IT ONLY KNOWS HOW TO SHOUT.", "I’M… OKAY… THANKS."),
			m("frozen-pea-swarm", "Frozen Pea Swarm", "🫛", "#6ccf5c", "Two hundred angry frozen peas, all at once.", "We’re melting! Mushy!")
		],
		big: m("manager-of-mayhem", "The Manager of Mayhem", "🧾", "#b84ad8", "Clean-up on aisle you!", "Store… closing… early…")
	},
	{
		id: "toiletroll",
		name: "Toilet Roll Towers",
		opens: 7,
		sky: ["#e6dcff", "#f7f3ff"],
		ground: "#f2f2f2",
		monsters: [
			m("roll-mummy", "Roll Mummy", "🧻", "#e8e0d0", "It is wrapped in two-ply. It is very soft and very angry.", "Unravelling… unravelling…"),
			m("bubble-bath-beast", "Bubble Bath Beast", "🫧", "#8fd8ff", "A giant blob of bubbles that smells of strawberries.", "Pop… pop… pop… pop."),
			m("rubber-duck-gang", "Rubber Duck Gang", "🦆", "#ffd23c", "Six squeaky ducks in tiny sunglasses.", "SQUEAK! (that means sorry)")
		],
		big: m("plunger-pirate", "The Plunger Pirate", "🪠", "#c43c3c", "Arr! It sticks its plunger on everything.", "Shloop! Unstuck!")
	},
	{
		id: "shed",
		name: "Garden Shed of Secrets",
		opens: 8,
		sky: ["#cfe8c0", "#f0fae8"],
		ground: "#7aa85a",
		monsters: [
			m("lawnmower-lion", "Lawnmower Lion", "🦁", "#e8a83a", "Its mane is freshly mowed. It roars like an engine.", "Splutter… cough… out of petrol."),
			m("gnome-gang", "Garden Gnome Gang", "🍄", "#e84a4a", "Five gnomes with fishing rods. None of them have caught a fish.", "We’re just… garden ornaments now."),
			m("hose-snake", "Hose Snake", "🐍", "#3fb04a", "It squirts cold water at the worst moment.", "Pssssht… all out of water.")
		],
		big: m("compost-king", "The Compost Heap King", "🥬", "#6a5a3a", "A crown of banana skins. A cape of old lettuce. A smell of… worms.", "I shall return… as lovely soil.")
	},
	{
		id: "volcano",
		name: "Volcano of Slight Annoyance",
		opens: 9,
		sky: ["#ffc9a8", "#ffe8da"],
		ground: "#c8643c",
		monsters: [
			m("toaster-dragon", "Toaster Dragon", "🍞", "#e8a040", "It breathes toast. Slightly burnt toast.", "Ding! I’m done."),
			m("lava-lamp", "Lava Lamp", "🪔", "#ff5a8a", "Groovy, gloopy and grumpy.", "Bloop… bloop… switched off."),
			m("hot-sauce-hydra", "Hot Sauce Hydra", "🌶️", "#e83a2a", "Three heads, all spicy, none polite.", "Water! WATER!")
		],
		big: m("mild-dragon", "The Dragon of Mild Inconvenience", "🐲", "#d84a3a", "It’s not evil. It just keeps parking in your spot.", "Fine. FINE. I’ll move.")
	},
	{
		id: "fridge",
		name: "Fridge Frontier",
		opens: 10,
		sky: ["#d8f2ff", "#f5fcff"],
		ground: "#cfe6f2",
		monsters: [
			m("fish-finger-yeti", "Fish Finger Yeti", "🐟", "#f2a83a", "A huge furry beast made of frozen fish fingers.", "Crunchy on the outside…"),
			m("brain-freeze", "Brain-Freeze Ice Cream", "🍦", "#ffb0d8", "One lick and your head goes OWWW.", "I’m… melting… drip."),
			m("leftover-lasagne", "Leftover Lasagne", "🍝", "#e8703a", "It’s been at the back of the fridge since last term.", "Throw me out! I deserve it.")
		],
		big: m("frost-fridge-giant", "The Frost Fridge Giant", "🧊", "#7ac8f2", "Shut the door! You’re letting all the cold out!", "Defrosting… defrosting… drip.")
	}
];
var zoneById = (id) => ZONES.find((z) => z.id === id);
var TRAINERS = [
	{
		to: 2,
		name: "Coach Crumpet",
		emoji: "🥯",
		colour: "#d9a35a",
		line: "Twenty laps of the duck pond! Or one fight with me.",
		beaten: "Well buttered! You’re level 2!"
	},
	{
		to: 3,
		name: "Sir Reginald the Very Tall Snail",
		emoji: "🐌",
		colour: "#7ac870",
		line: "I shall defeat you… eventually. I am quite slow.",
		beaten: "Most impressive. I’ll tell my shell."
	},
	{
		to: 4,
		name: "Madame Moustache",
		emoji: "🥸",
		colour: "#8a5a3a",
		line: "My moustache has won forty duels!",
		beaten: "Mon dieu! My moustache is shaking!"
	},
	{
		to: 5,
		name: "Captain Custard",
		emoji: "🦸",
		colour: "#f2c14e",
		line: "Nobody gets past Captain Custard!",
		beaten: "Somebody got past Captain Custard."
	},
	{
		to: 6,
		name: "Professor Pickle",
		emoji: "🥒",
		colour: "#5aa83c",
		line: "I have done the sums. You cannot win.",
		beaten: "I must have carried the one wrong."
	},
	{
		to: 7,
		name: "The Great Gazebo",
		emoji: "⛺",
		colour: "#e85a8a",
		line: "I am a garden tent. Fear my flapping!",
		beaten: "Folded flat. Well done."
	},
	{
		to: 8,
		name: "Lady Lasagne",
		emoji: "🍝",
		colour: "#e8703a",
		line: "Layer upon layer of pure power!",
		beaten: "Delicious work, hero."
	},
	{
		to: 9,
		name: "Baron Von Bubblewrap",
		emoji: "🫧",
		colour: "#9ad8ff",
		line: "Pop me if you can!",
		beaten: "Pop… pop… pop… I’m out."
	},
	{
		to: 10,
		name: "King Kevin the Enormous Toddler",
		emoji: "👶",
		colour: "#ffb0c8",
		line: "NO NAP! FIGHT!",
		beaten: "Okay. Nap now. You’re level 10!"
	}
];
var trainerFor = (level) => TRAINERS.find((t) => t.to === level + 1);
/** Gear: four slots, each with a ladder of ever sillier pieces. Power is what it adds to every right hit. */
var SLOTS = [
	"weapon",
	"shoes",
	"cape",
	"shield"
];
var GEAR_NAMES = {
	weapon: [
		["Wooden Spoon", "🥄"],
		["Rolling Pin of Doom", "🪵"],
		["Spaghetti Whip", "🍝"],
		["Baguette Sword", "🥖"],
		["Rubber Chicken of Justice", "🐔"],
		["Fish Slapper", "🐟"],
		["Pool Noodle of Power", "🌀"]
	],
	shoes: [
		["Fluffy Slippers", "🥿"],
		["Clown Shoes of Stomping", "🤡"],
		["High Heels of Distraction", "👠"],
		["Jet-Powered Slippers", "🚀"],
		["Roller Skates of Speed", "🛼"],
		["Moon Boots", "🌙"],
		["Golden Gumboots", "🥾"]
	],
	cape: [
		["Tea Towel", "🧣"],
		["Bath Towel of Bravery", "🛁"],
		["Shower Curtain Cape", "🚿"],
		["Picnic Blanket", "🧺"],
		["Bubble Wrap Cape", "🫧"],
		["Sparkly Curtain Cape", "✨"],
		["Superhero Duvet", "🛏️"]
	],
	shield: [
		["Bin Lid", "🗑️"],
		["Pizza Box Shield", "🍕"],
		["Saucepan Shield", "🍳"],
		["Giant Biscuit", "🍪"],
		["Trampoline Shield", "🥏"],
		["Umbrella of Fury", "☂️"],
		["Disco Ball Shield", "🪩"]
	]
};
var GEAR_POWER = {
	weapon: 2,
	shoes: 1,
	cape: 1,
	shield: 1
};
var GEAR = SLOTS.flatMap((slot) => GEAR_NAMES[slot].map(([name, emoji], tier) => ({
	id: `${slot}-${tier}`,
	slot,
	tier,
	name,
	emoji,
	power: tier * GEAR_POWER[slot]
})));
var gearById = (id) => GEAR.find((g) => g.id === id);
/**
* What each piece of gear says it does (James, 28 Nov 2026: "need to feel like upgrades, even if it's just make
* pretend"). Flavour only: the one real number is `power`, which the hero's smash power already counts.
*/
var GEAR_STATS = {
	weapon: [[
		"💥",
		"Smash",
		3
	], [
		"🎯",
		"Crit",
		2
	]],
	shoes: [[
		"🌀",
		"Dodge",
		5
	], [
		"💨",
		"Speed",
		2
	]],
	cape: [[
		"✨",
		"Swoosh",
		4
	], [
		"🍀",
		"Luck",
		2
	]],
	shield: [[
		"🛡️",
		"Block",
		5
	], [
		"💪",
		"Toughness",
		3
	]]
};
var gearStats = (g) => GEAR_STATS[g.slot].map(([icon, label, step]) => ({
	icon,
	label,
	value: 1 + g.tier * step
}));
GEAR_NAMES.weapon.length - 1;
/** Silly titles that come with each level. */
var LEVEL_TITLES = [
	"",
	"Brand New Hero",
	"Puddle Splasher",
	"Sock Botherer",
	"Jelly Wobbler",
	"Custard Champion",
	"Trolley Tamer",
	"Duck Defeater",
	"Toast Master",
	"Legend-ish",
	"Smash Legend"
];
/** The innkeeper. */
var INNKEEPER = {
	name: "Granny Jetpack",
	emoji: "👵🏼"
};
var SHOP = [
	{
		id: "hat-paper-crown",
		kind: "hat",
		name: "Paper Crown",
		emoji: "👑",
		price: 5
	},
	{
		id: "hat-party",
		kind: "hat",
		name: "Party Hat",
		emoji: "🥳",
		price: 10
	},
	{
		id: "hat-propeller",
		kind: "hat",
		name: "Propeller Cap",
		emoji: "🧢",
		price: 12
	},
	{
		id: "hat-chef",
		kind: "hat",
		name: "Chef’s Hat",
		emoji: "👨‍🍳",
		price: 15
	},
	{
		id: "hat-viking",
		kind: "hat",
		name: "Viking Helmet",
		emoji: "⛑️",
		price: 20
	},
	{
		id: "hat-wizard",
		kind: "hat",
		name: "Wizard Hat",
		emoji: "🧙",
		price: 25
	},
	{
		id: "hat-top-hat",
		kind: "hat",
		name: "Fancy Top Hat",
		emoji: "🎩",
		price: 30
	},
	{
		id: "hat-unicorn",
		kind: "hat",
		name: "Unicorn Horn",
		emoji: "🦄",
		price: 40
	},
	{
		id: "hat-golden-crown",
		kind: "hat",
		name: "Golden Crown",
		emoji: "👑",
		price: 60
	},
	{
		id: "pet-pet-rock",
		kind: "pet",
		name: "Pet Rock",
		emoji: "🪨",
		price: 8
	},
	{
		id: "pet-rubber-duck",
		kind: "pet",
		name: "Rubber Duck",
		emoji: "🦆",
		price: 15
	},
	{
		id: "pet-hamster",
		kind: "pet",
		name: "Hamster Ball",
		emoji: "🐹",
		price: 20
	},
	{
		id: "pet-flying-toast",
		kind: "pet",
		name: "Flying Toast",
		emoji: "🍞",
		price: 25
	},
	{
		id: "pet-jelly-slime",
		kind: "pet",
		name: "Jelly Slime",
		emoji: "🟢",
		price: 35
	},
	{
		id: "pet-baby-dragon",
		kind: "pet",
		name: "Baby Dragon",
		emoji: "🐉",
		price: 50
	},
	{
		id: "hat-traffic-cone",
		kind: "hat",
		name: "Traffic Cone",
		emoji: "🚧",
		price: 18
	},
	{
		id: "hat-teapot",
		kind: "hat",
		name: "Teapot Helmet",
		emoji: "🫖",
		price: 22
	},
	{
		id: "hat-pineapple",
		kind: "hat",
		name: "Pineapple Hat",
		emoji: "🍍",
		price: 28
	},
	{
		id: "hat-pirate",
		kind: "hat",
		name: "Pirate Hat",
		emoji: "🏴‍☠️",
		price: 35
	},
	{
		id: "hat-astronaut",
		kind: "hat",
		name: "Space Helmet",
		emoji: "🧑‍🚀",
		price: 45
	},
	{
		id: "hat-cake",
		kind: "hat",
		name: "Birthday Cake Hat",
		emoji: "🎂",
		price: 55
	},
	{
		id: "pet-snail",
		kind: "pet",
		name: "Racing Snail",
		emoji: "🐌",
		price: 12
	},
	{
		id: "pet-penguin",
		kind: "pet",
		name: "Tiny Penguin",
		emoji: "🐧",
		price: 30
	},
	{
		id: "pet-kiwi",
		kind: "pet",
		name: "Kiwi in a Scarf",
		emoji: "🥝",
		price: 40
	},
	{
		id: "pet-robot",
		kind: "pet",
		name: "Toaster Robot",
		emoji: "🤖",
		price: 60
	},
	{
		id: "dance-chicken",
		kind: "dance",
		name: "Chicken Dance",
		emoji: "🐔",
		price: 15
	},
	{
		id: "dance-worm",
		kind: "dance",
		name: "The Worm",
		emoji: "🪱",
		price: 20
	},
	{
		id: "dance-spin",
		kind: "dance",
		name: "Tornado Spin",
		emoji: "🌪️",
		price: 25
	},
	{
		id: "dance-bow",
		kind: "dance",
		name: "Very Fancy Bow",
		emoji: "🙇",
		price: 30
	}
];
/**
* Gear sets (C5): all four slots at the same tier or better makes a set, with a name and a glow on the hero. Index =
* the lowest tier worn.
*/
var GEAR_SETS = [
	"",
	"Wobbly Set",
	"Silly Set",
	"Breakfast Set",
	"Bouncy Set",
	"Fancy Set",
	"Golden Set"
];
var gearSetName = (gear) => GEAR_SETS[Math.min(...SLOTS.map((s) => gear[s]))] || null;
/**
* Legend ranks past level 10 (C6): the XP bar keeps filling, LEGEND_STARS a rank. After Rainbow it counts up
* (Rainbow Legend ×2…). Each rank's cape glows its colour.
*/
var LEGEND_RANKS = [
	{
		name: "Bronze Legend",
		colour: "#cd7f32"
	},
	{
		name: "Silver Legend",
		colour: "#c0c8d8"
	},
	{
		name: "Gold Legend",
		colour: "#ffcc33"
	},
	{
		name: "Diamond Legend",
		colour: "#7ae8ff"
	},
	{
		name: "Rainbow Legend",
		colour: "#ff5ac8"
	}
];
function legendRank(ranks) {
	if (ranks <= 0) return null;
	const top = LEGEND_RANKS.length;
	const r = LEGEND_RANKS[Math.min(ranks, top) - 1];
	return ranks > top ? {
		...r,
		name: `${r.name} ×${ranks - top + 1}`
	} : r;
}
var shopItem = (id) => typeof id === "string" ? SHOP.find((x) => x.id === id) : void 0;
/** Every monster the Monster Book has a page for, zone by zone (the big one last). */
var BOOK_MONSTERS = ZONES.flatMap((z) => [...z.monsters, z.big]);
/** Monster quirks (C3, docs/plans/bonkers-content/PLAN.md): they change the fight, never the maths. */
var QUIRKS = {
	sleepy: {
		name: "Sleepy",
		emoji: "😴",
		does: "Too sleepy to swing at you before your first question."
	},
	showoff: {
		name: "Show-off",
		emoji: "💃",
		does: "Busy dancing: your first right answer smashes it flat."
	},
	armoured: {
		name: "Armoured",
		emoji: "🛡️",
		does: "Your first big smash knocks its armour off. Then smash it again!"
	},
	thief: {
		name: "Sticker Thief",
		emoji: "🦹",
		does: "Smash it for 2 extra stickers. If it wins, it pinches your sticker!"
	}
};
/** Wandering events (C3): one surprise between two fights on about half of adventures. */
var WANDERS = {
	duckling: {
		title: "A lost duckling!",
		emoji: "🐥",
		line: "A tiny duckling is lost. You walk it home to its mum. Quack quack, thank you!",
		gift: "+2 stars"
	},
	picnic: {
		title: "Granny’s picnic!",
		emoji: "🧺",
		line: "Granny Jetpack zooms past and drops a picnic. Scones! Jam! Extra hearts!",
		gift: "+2 hearts next fight"
	},
	chest: {
		title: "A mystery chest!",
		emoji: "🎁",
		line: "A little chest is sitting by the path. It burps, then spits out stickers.",
		gift: "+2 stickers"
	}
};
//#endregion
//#region src/games/bonkers/art/paint/bosses/captain-lost-property.webp?url
var captain_lost_property_default = new URL("captain-lost-property-C63mZ2Nj.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/bosses/glitter-gremlin.webp?url
var glitter_gremlin_default = new URL("glitter-gremlin-rUNI52uD.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/bosses/homework-hydra.webp?url
var homework_hydra_default = new URL("homework-hydra-Czw8Htet.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/bosses/lunchbox-lurker.webp?url
var lunchbox_lurker_default = new URL("lunchbox-lurker-DrAeCJBu.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/bosses/mega-mess-monster.webp?url
var mega_mess_monster_default = new URL("mega-mess-monster-DhFIjaQ9.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/bosses/queen-puddle-splash.webp?url
var queen_puddle_splash_default = new URL("queen-puddle-splash-BrEI18f7.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/bosses/sir-squeaks-a-lot.webp?url
var sir_squeaks_a_lot_default = new URL("sir-squeaks-a-lot-449SKIwT.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/dances/bow.webp?url
var bow_default = new URL("bow-nL5FWHiK.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/dances/chicken.webp?url
var chicken_default = new URL("chicken-XGEc7c07.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/dances/spin.webp?url
var spin_default = new URL("spin-UBwH1vxH.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/dances/worm.webp?url
var worm_default = new URL("worm-DScqBORj.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/cape-0.webp?url
var cape_0_default = new URL("cape-0-CMvrG5hT.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/cape-1.webp?url
var cape_1_default = new URL("cape-1-84hdgVbq.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/cape-2.webp?url
var cape_2_default = new URL("cape-2-C0Y1kCf_.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/cape-3.webp?url
var cape_3_default = new URL("cape-3-DZpyYUzD.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/cape-4.webp?url
var cape_4_default = new URL("cape-4-Dm0LLIsZ.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/cape-5.webp?url
var cape_5_default = new URL("cape-5-DMEnUQFQ.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/cape-6.webp?url
var cape_6_default = new URL("cape-6-CQHSCBO-.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/shield-0.webp?url
var shield_0_default = new URL("shield-0-BvHFfGCE.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/shield-1.webp?url
var shield_1_default = new URL("shield-1-mUxv3jIP.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/shield-2.webp?url
var shield_2_default = new URL("shield-2-CG_jTAJC.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/shield-3.webp?url
var shield_3_default = new URL("shield-3-DMo__ztC.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/shield-4.webp?url
var shield_4_default = new URL("shield-4-CXtSHQY2.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/shield-5.webp?url
var shield_5_default = new URL("shield-5-CcPs7xos.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/shield-6.webp?url
var shield_6_default = new URL("shield-6-DtvzyXQf.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/shoes-0.webp?url
var shoes_0_default = new URL("shoes-0-B9naYMSM.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/shoes-1.webp?url
var shoes_1_default = new URL("shoes-1-gCngS9bv.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/shoes-2.webp?url
var shoes_2_default = new URL("shoes-2-2PnAzchy.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/shoes-3.webp?url
var shoes_3_default = new URL("shoes-3-D_S7E2FF.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/shoes-4.webp?url
var shoes_4_default = new URL("shoes-4-AlfQemGU.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/shoes-5.webp?url
var shoes_5_default = new URL("shoes-5-3GAE6Du6.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/shoes-6.webp?url
var shoes_6_default = new URL("shoes-6-DcjaLdRX.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/weapon-0.webp?url
var weapon_0_default = new URL("weapon-0-CakoWpph.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/weapon-1.webp?url
var weapon_1_default = new URL("weapon-1-B5e5nP7w.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/weapon-2.webp?url
var weapon_2_default = new URL("weapon-2-B9IWW1m7.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/weapon-3.webp?url
var weapon_3_default = new URL("weapon-3-D5e1igb7.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/weapon-4.webp?url
var weapon_4_default = new URL("weapon-4-gWaXzz0C.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/weapon-5.webp?url
var weapon_5_default = new URL("weapon-5-M-B0eGNw.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/gear/weapon-6.webp?url
var weapon_6_default = new URL("weapon-6-BiWbjxaq.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/hats/astronaut.webp?url
var astronaut_default = new URL("astronaut-CiFAsJBe.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/hats/cake.webp?url
var cake_default = new URL("cake-cbUkiDUZ.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/hats/chef.webp?url
var chef_default = new URL("chef-BFSxKFIY.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/hats/golden-crown.webp?url
var golden_crown_default = new URL("golden-crown-CJwFa6KF.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/hats/paper-crown.webp?url
var paper_crown_default = new URL("paper-crown-Bni7v4hD.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/hats/party.webp?url
var party_default = new URL("party-DLwIi36D.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/hats/pineapple.webp?url
var pineapple_default = new URL("pineapple-B7eg4unf.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/hats/pirate.webp?url
var pirate_default = new URL("pirate-1eTmPQW6.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/hats/propeller.webp?url
var propeller_default = new URL("propeller-Bp90uBlj.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/hats/teapot.webp?url
var teapot_default = new URL("teapot-CzdjQvGJ.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/hats/top-hat.webp?url
var top_hat_default = new URL("top-hat-BV35EUhL.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/hats/traffic-cone.webp?url
var traffic_cone_default = new URL("traffic-cone-B8ZkerxO.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/hats/unicorn.webp?url
var unicorn_default = new URL("unicorn-AtNUSgxh.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/hats/viking.webp?url
var viking_default = new URL("viking-BWcT7NGD.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/hats/wizard.webp?url
var wizard_default = new URL("wizard-BAD09Xwh.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/bin-ninja-animal-1.webp?url
var bin_ninja_animal_1_default = new URL("bin-ninja-animal-1-NJvX7Pqf.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/bin-ninja-animal-2.webp?url
var bin_ninja_animal_2_default = new URL("bin-ninja-animal-2-B3YIY5p2.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/bin-ninja-animal-3.webp?url
var bin_ninja_animal_3_default = new URL("bin-ninja-animal-3-Bgp7UzCD.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/bin-ninja-animal-4.webp?url
var bin_ninja_animal_4_default = new URL("bin-ninja-animal-4-CsCDG-Mc.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/bin-ninja-boy-1.webp?url
var bin_ninja_boy_1_default = new URL("bin-ninja-boy-1-D8R7L4g6.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/bin-ninja-boy-2.webp?url
var bin_ninja_boy_2_default = new URL("bin-ninja-boy-2-CEBfFvkM.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/bin-ninja-boy-3.webp?url
var bin_ninja_boy_3_default = new URL("bin-ninja-boy-3-D96CwUTD.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/bin-ninja-boy-4.webp?url
var bin_ninja_boy_4_default = new URL("bin-ninja-boy-4-B6r10_3a.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/bin-ninja-girl-1.webp?url
var bin_ninja_girl_1_default = new URL("bin-ninja-girl-1-D08jJXzk.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/bin-ninja-girl-2.webp?url
var bin_ninja_girl_2_default = new URL("bin-ninja-girl-2-CSeuVNxJ.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/bin-ninja-girl-3.webp?url
var bin_ninja_girl_3_default = new URL("bin-ninja-girl-3-BPLqfUPv.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/bin-ninja-girl-4.webp?url
var bin_ninja_girl_4_default = new URL("bin-ninja-girl-4-B-ljYG7U.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/disco-dazzler-animal-1.webp?url
var disco_dazzler_animal_1_default = new URL("disco-dazzler-animal-1-93-pzxlg.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/disco-dazzler-animal-2.webp?url
var disco_dazzler_animal_2_default = new URL("disco-dazzler-animal-2-C6YJBHrx.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/disco-dazzler-animal-3.webp?url
var disco_dazzler_animal_3_default = new URL("disco-dazzler-animal-3-CtA_2uqO.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/disco-dazzler-animal-4.webp?url
var disco_dazzler_animal_4_default = new URL("disco-dazzler-animal-4-B1ozyV_f.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/disco-dazzler-boy-1.webp?url
var disco_dazzler_boy_1_default = new URL("disco-dazzler-boy-1-BrENSQNN.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/disco-dazzler-boy-2.webp?url
var disco_dazzler_boy_2_default = new URL("disco-dazzler-boy-2-CVraoYL7.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/disco-dazzler-boy-3.webp?url
var disco_dazzler_boy_3_default = new URL("disco-dazzler-boy-3-A6f9q1m6.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/disco-dazzler-boy-4.webp?url
var disco_dazzler_boy_4_default = new URL("disco-dazzler-boy-4-Di6T6xEC.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/disco-dazzler-girl-1.webp?url
var disco_dazzler_girl_1_default = new URL("disco-dazzler-girl-1-DKZI9lGX.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/disco-dazzler-girl-2.webp?url
var disco_dazzler_girl_2_default = new URL("disco-dazzler-girl-2-DZoe1DUh.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/disco-dazzler-girl-3.webp?url
var disco_dazzler_girl_3_default = new URL("disco-dazzler-girl-3-DtPiiLaK.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/disco-dazzler-girl-4.webp?url
var disco_dazzler_girl_4_default = new URL("disco-dazzler-girl-4-HCUDoOC4.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/kitchen-knight-animal-1.webp?url
var kitchen_knight_animal_1_default = new URL("kitchen-knight-animal-1-CnDdTHJQ.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/kitchen-knight-animal-2.webp?url
var kitchen_knight_animal_2_default = new URL("kitchen-knight-animal-2-QYKJlhis.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/kitchen-knight-animal-3.webp?url
var kitchen_knight_animal_3_default = new URL("kitchen-knight-animal-3-CUlEgIEq.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/kitchen-knight-animal-4.webp?url
var kitchen_knight_animal_4_default = new URL("kitchen-knight-animal-4-JFexQRGJ.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/kitchen-knight-boy-1.webp?url
var kitchen_knight_boy_1_default = new URL("kitchen-knight-boy-1-DYeYnSyt.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/kitchen-knight-boy-2.webp?url
var kitchen_knight_boy_2_default = new URL("kitchen-knight-boy-2-C9OVH63x.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/kitchen-knight-boy-3.webp?url
var kitchen_knight_boy_3_default = new URL("kitchen-knight-boy-3-C8w_Y741.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/kitchen-knight-boy-4.webp?url
var kitchen_knight_boy_4_default = new URL("kitchen-knight-boy-4-DAzXbhoD.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/kitchen-knight-girl-1.webp?url
var kitchen_knight_girl_1_default = new URL("kitchen-knight-girl-1-Z8L3wO5q.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/kitchen-knight-girl-2.webp?url
var kitchen_knight_girl_2_default = new URL("kitchen-knight-girl-2-UvOGPE4u.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/kitchen-knight-girl-3.webp?url
var kitchen_knight_girl_3_default = new URL("kitchen-knight-girl-3-DBI1Mf5m.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/kitchen-knight-girl-4.webp?url
var kitchen_knight_girl_4_default = new URL("kitchen-knight-girl-4-FSV6q5aw.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/pirate-granny-animal-1.webp?url
var pirate_granny_animal_1_default = new URL("pirate-granny-animal-1-C-4acu8X.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/pirate-granny-animal-2.webp?url
var pirate_granny_animal_2_default = new URL("pirate-granny-animal-2-BDpDqjnw.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/pirate-granny-animal-3.webp?url
var pirate_granny_animal_3_default = new URL("pirate-granny-animal-3-jbg5jenJ.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/pirate-granny-animal-4.webp?url
var pirate_granny_animal_4_default = new URL("pirate-granny-animal-4-B87tAQee.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/pirate-granny-boy-1.webp?url
var pirate_granny_boy_1_default = new URL("pirate-granny-boy-1-BpZaQ6Ed.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/pirate-granny-boy-2.webp?url
var pirate_granny_boy_2_default = new URL("pirate-granny-boy-2-BLTXctMh.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/pirate-granny-boy-3.webp?url
var pirate_granny_boy_3_default = new URL("pirate-granny-boy-3-BDekDnm-.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/pirate-granny-boy-4.webp?url
var pirate_granny_boy_4_default = new URL("pirate-granny-boy-4-C2vJo5S6.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/pirate-granny-girl-1.webp?url
var pirate_granny_girl_1_default = new URL("pirate-granny-girl-1-BIiqCbYz.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/pirate-granny-girl-2.webp?url
var pirate_granny_girl_2_default = new URL("pirate-granny-girl-2-C3E8m602.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/pirate-granny-girl-3.webp?url
var pirate_granny_girl_3_default = new URL("pirate-granny-girl-3-DFvwAlF6.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/heroes/pirate-granny-girl-4.webp?url
var pirate_granny_girl_4_default = new URL("pirate-granny-girl-4-C3s3EkIW.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/angry-pegs.webp?url
var angry_pegs_default = new URL("angry-pegs-6SrODf6g.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/balloon-ogre.webp?url
var balloon_ogre_default = new URL("balloon-ogre-A_FlskJx.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/bouncy-dragon.webp?url
var bouncy_dragon_default = new URL("bouncy-dragon-BuZIfkLo.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/brain-freeze.webp?url
var brain_freeze_default = new URL("brain-freeze-LDJAYanj.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/bubble-bath-beast.webp?url
var bubble_bath_beast_default = new URL("bubble-bath-beast-CNpv1EzE.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/captain-sandcastle.webp?url
var captain_sandcastle_default = new URL("captain-sandcastle-ZIifDwEf.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/chip-seagull.webp?url
var chip_seagull_default = new URL("chip-seagull-DTLyDOdX.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/compost-king.webp?url
var compost_king_default = new URL("compost-king-BqqO1_Rk.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/custard-blob.webp?url
var custard_blob_default = new URL("custard-blob-BQ3DvvNu.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/fish-finger-yeti.webp?url
var fish_finger_yeti_default = new URL("fish-finger-yeti-CefbuNeg.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/frost-fridge-giant.webp?url
var frost_fridge_giant_default = new URL("frost-fridge-giant-BrrU3oz_.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/frozen-pea-swarm.webp?url
var frozen_pea_swarm_default = new URL("frozen-pea-swarm-NwwBecSZ.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/gnome-gang.webp?url
var gnome_gang_default = new URL("gnome-gang-D8UnACPJ.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/grumpy-teapot.webp?url
var grumpy_teapot_default = new URL("grumpy-teapot-rtEaRb0z.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/hose-snake.webp?url
var hose_snake_default = new URL("hose-snake-C_1BZuyp.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/hot-sauce-hydra.webp?url
var hot_sauce_hydra_default = new URL("hot-sauce-hydra-Dt9sJdax.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/jandal-crab.webp?url
var jandal_crab_default = new URL("jandal-crab-CtqQ_jaE.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/jelly-knight.webp?url
var jelly_knight_default = new URL("jelly-knight-CSfp-NfX.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/lava-lamp.webp?url
var lava_lamp_default = new URL("lava-lamp-2ZsJjoYh.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/lawnmower-lion.webp?url
var lawnmower_lion_default = new URL("lawnmower-lion-BAFlyG5_.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/leftover-lasagne.webp?url
var leftover_lasagne_default = new URL("leftover-lasagne-DoUksUCh.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/lint-monster.webp?url
var lint_monster_default = new URL("lint-monster-B4---2mM.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/lost-hat-hydra.webp?url
var lost_hat_hydra_default = new URL("lost-hat-hydra-DpVA7dVQ.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/manager-of-mayhem.webp?url
var manager_of_mayhem_default = new URL("manager-of-mayhem-DMewPihJ.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/mild-dragon.webp?url
var mild_dragon_default = new URL("mild-dragon-CXIu-aWF.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/odd-sock-king.webp?url
var odd_sock_king_default = new URL("odd-sock-king-CkiPqRI-.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/party-popper-imp.webp?url
var party_popper_imp_default = new URL("party-popper-imp-CTtkhJwB.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/plunger-pirate.webp?url
var plunger_pirate_default = new URL("plunger-pirate-aOrP7PAY.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/roll-mummy.webp?url
var roll_mummy_default = new URL("roll-mummy-C9Tn-CP0.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/rubber-duck-gang.webp?url
var rubber_duck_gang_default = new URL("rubber-duck-gang-Dq7Qzxec.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/sandpit-shark.webp?url
var sandpit_shark_default = new URL("sandpit-shark-Dz5lrUMl.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/seesaw-serpent.webp?url
var seesaw_serpent_default = new URL("seesaw-serpent-Yrb3R9zW.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/shouty-banana.webp?url
var shouty_banana_default = new URL("shouty-banana-tDsMPA1n.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/sock-goblin.webp?url
var sock_goblin_default = new URL("sock-goblin-Bk7UF-UW.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/sprinkle-bat.webp?url
var sprinkle_bat_default = new URL("sprinkle-bat-DY-u5Dyx.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/sunblock-slime.webp?url
var sunblock_slime_default = new URL("sunblock-slime-BN6VOCN1.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/swing-gremlin.webp?url
var swing_gremlin_default = new URL("swing-gremlin-DTXC5i0a.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/toaster-dragon.webp?url
var toaster_dragon_default = new URL("toaster-dragon-DjgTkXjp.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/trampoline-troll.webp?url
var trampoline_troll_default = new URL("trampoline-troll-BpOsmZUv.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/monsters/trolley-beast.webp?url
var trolley_beast_default = new URL("trolley-beast-BtDjf3Cf.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/people/granny-jetpack.webp?url
var granny_jetpack_default = new URL("granny-jetpack-D-4ASfsi.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/pets/baby-dragon.webp?url
var baby_dragon_default = new URL("baby-dragon-3oPxfFrR.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/pets/flying-toast.webp?url
var flying_toast_default = new URL("flying-toast-DHk8ux_N.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/pets/hamster.webp?url
var hamster_default = new URL("hamster-BUvTTdtZ.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/pets/jelly-slime.webp?url
var jelly_slime_default = new URL("jelly-slime-veNiOpfs.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/pets/kiwi.webp?url
var kiwi_default = new URL("kiwi-D9o2bBXy.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/pets/penguin.webp?url
var penguin_default = new URL("penguin-DVv-0Mgo.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/pets/pet-rock.webp?url
var pet_rock_default = new URL("pet-rock-Coah5G4n.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/pets/robot.webp?url
var robot_default = new URL("robot-DogaqtGs.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/pets/rubber-duck.webp?url
var rubber_duck_default = new URL("rubber-duck-BNRIWmmj.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/pets/snail.webp?url
var snail_default = new URL("snail-DK-K3cNg.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/scenes/heropick-800.webp?url
var heropick_800_default = new URL("heropick-800-BKmR2XFS.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/scenes/heropick.webp?url
var heropick_default = new URL("heropick-w8YWIPcl.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/scenes/home-800.webp?url
var home_800_default = new URL("home-800-BwYrw9-V.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/scenes/home.webp?url
var home_default = new URL("home-WBRwTGmV.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/trainers/baron-bubblewrap.webp?url
var baron_bubblewrap_default = new URL("baron-bubblewrap-CP7WxWCT.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/trainers/captain-custard.webp?url
var captain_custard_default = new URL("captain-custard-Ce1nWsOy.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/trainers/coach-crumpet.webp?url
var coach_crumpet_default = new URL("coach-crumpet-B1aYsYqE.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/trainers/great-gazebo.webp?url
var great_gazebo_default = new URL("great-gazebo-BZWUsAXc.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/trainers/king-kevin.webp?url
var king_kevin_default = new URL("king-kevin-BTLW3c46.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/trainers/lady-lasagne.webp?url
var lady_lasagne_default = new URL("lady-lasagne-Cz9sjO-s.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/trainers/madame-moustache.webp?url
var madame_moustache_default = new URL("madame-moustache-Dja7xOWQ.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/trainers/professor-pickle.webp?url
var professor_pickle_default = new URL("professor-pickle-CgK7huqF.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/trainers/sir-reginald.webp?url
var sir_reginald_default = new URL("sir-reginald-LHlo4-94.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/ui/chest-closed.webp?url
var chest_closed_default = new URL("chest-closed-gRFYkV8N.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/ui/chest-open.webp?url
var chest_open_default = new URL("chest-open-Bexm9IrK.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/zones/beach-800.webp?url
var beach_800_default = new URL("beach-800-CC5_nefB.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/zones/beach.webp?url
var beach_default = new URL("beach-CFaDSK8_.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/zones/bouncy-800.webp?url
var bouncy_800_default = new URL("bouncy-800-BVyL_RK3.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/zones/bouncy.webp?url
var bouncy_default = new URL("bouncy-CKi2Aoye.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/zones/custard-800.webp?url
var custard_800_default = new URL("custard-800-HDrKzEEr.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/zones/custard.webp?url
var custard_default = new URL("custard-CEtVbNU2.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/zones/fridge-800.webp?url
var fridge_800_default = new URL("fridge-800-D8FYM-Mv.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/zones/fridge.webp?url
var fridge_default = new URL("fridge-tUtC2uVd.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/zones/laundry-800.webp?url
var laundry_800_default = new URL("laundry-800-D9dvfZ_h.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/zones/laundry.webp?url
var laundry_default = new URL("laundry-CJNJcOxo.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/zones/playground-800.webp?url
var playground_800_default = new URL("playground-800-BVNHNifU.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/zones/playground.webp?url
var playground_default = new URL("playground-CzBEIXOK.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/zones/shed-800.webp?url
var shed_800_default = new URL("shed-800-BKeAFazD.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/zones/shed.webp?url
var shed_default = new URL("shed-Bk-6hTkk.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/zones/supermarket-800.webp?url
var supermarket_800_default = new URL("supermarket-800-CdivjhTT.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/zones/supermarket.webp?url
var supermarket_default = new URL("supermarket-CXOjOb2B.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/zones/toiletroll-800.webp?url
var toiletroll_800_default = new URL("toiletroll-800-Coq_tAWM.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/zones/toiletroll.webp?url
var toiletroll_default = new URL("toiletroll-DrRZX1XQ.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/zones/volcano-800.webp?url
var volcano_800_default = new URL("volcano-800-CZBOqwTQ.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art/paint/zones/volcano.webp?url
var volcano_default = new URL("volcano-BF0W0djz.webp", import.meta.url).href;
//#endregion
//#region src/games/bonkers/art.tsx
var import_jsx_runtime = require_jsx_runtime();
var FILES = /* #__PURE__ */ Object.assign({
	"./art/paint/bosses/captain-lost-property.webp": captain_lost_property_default,
	"./art/paint/bosses/glitter-gremlin.webp": glitter_gremlin_default,
	"./art/paint/bosses/homework-hydra.webp": homework_hydra_default,
	"./art/paint/bosses/lunchbox-lurker.webp": lunchbox_lurker_default,
	"./art/paint/bosses/mega-mess-monster.webp": mega_mess_monster_default,
	"./art/paint/bosses/queen-puddle-splash.webp": queen_puddle_splash_default,
	"./art/paint/bosses/sir-squeaks-a-lot.webp": sir_squeaks_a_lot_default,
	"./art/paint/dances/bow.webp": bow_default,
	"./art/paint/dances/chicken.webp": chicken_default,
	"./art/paint/dances/spin.webp": spin_default,
	"./art/paint/dances/worm.webp": worm_default,
	"./art/paint/gear/cape-0.webp": cape_0_default,
	"./art/paint/gear/cape-1.webp": cape_1_default,
	"./art/paint/gear/cape-2.webp": cape_2_default,
	"./art/paint/gear/cape-3.webp": cape_3_default,
	"./art/paint/gear/cape-4.webp": cape_4_default,
	"./art/paint/gear/cape-5.webp": cape_5_default,
	"./art/paint/gear/cape-6.webp": cape_6_default,
	"./art/paint/gear/shield-0.webp": shield_0_default,
	"./art/paint/gear/shield-1.webp": shield_1_default,
	"./art/paint/gear/shield-2.webp": shield_2_default,
	"./art/paint/gear/shield-3.webp": shield_3_default,
	"./art/paint/gear/shield-4.webp": shield_4_default,
	"./art/paint/gear/shield-5.webp": shield_5_default,
	"./art/paint/gear/shield-6.webp": shield_6_default,
	"./art/paint/gear/shoes-0.webp": shoes_0_default,
	"./art/paint/gear/shoes-1.webp": shoes_1_default,
	"./art/paint/gear/shoes-2.webp": shoes_2_default,
	"./art/paint/gear/shoes-3.webp": shoes_3_default,
	"./art/paint/gear/shoes-4.webp": shoes_4_default,
	"./art/paint/gear/shoes-5.webp": shoes_5_default,
	"./art/paint/gear/shoes-6.webp": shoes_6_default,
	"./art/paint/gear/weapon-0.webp": weapon_0_default,
	"./art/paint/gear/weapon-1.webp": weapon_1_default,
	"./art/paint/gear/weapon-2.webp": weapon_2_default,
	"./art/paint/gear/weapon-3.webp": weapon_3_default,
	"./art/paint/gear/weapon-4.webp": weapon_4_default,
	"./art/paint/gear/weapon-5.webp": weapon_5_default,
	"./art/paint/gear/weapon-6.webp": weapon_6_default,
	"./art/paint/hats/astronaut.webp": astronaut_default,
	"./art/paint/hats/cake.webp": cake_default,
	"./art/paint/hats/chef.webp": chef_default,
	"./art/paint/hats/golden-crown.webp": golden_crown_default,
	"./art/paint/hats/paper-crown.webp": paper_crown_default,
	"./art/paint/hats/party.webp": party_default,
	"./art/paint/hats/pineapple.webp": pineapple_default,
	"./art/paint/hats/pirate.webp": pirate_default,
	"./art/paint/hats/propeller.webp": propeller_default,
	"./art/paint/hats/teapot.webp": teapot_default,
	"./art/paint/hats/top-hat.webp": top_hat_default,
	"./art/paint/hats/traffic-cone.webp": traffic_cone_default,
	"./art/paint/hats/unicorn.webp": unicorn_default,
	"./art/paint/hats/viking.webp": viking_default,
	"./art/paint/hats/wizard.webp": wizard_default,
	"./art/paint/heroes/bin-ninja-animal-1.webp": bin_ninja_animal_1_default,
	"./art/paint/heroes/bin-ninja-animal-2.webp": bin_ninja_animal_2_default,
	"./art/paint/heroes/bin-ninja-animal-3.webp": bin_ninja_animal_3_default,
	"./art/paint/heroes/bin-ninja-animal-4.webp": bin_ninja_animal_4_default,
	"./art/paint/heroes/bin-ninja-boy-1.webp": bin_ninja_boy_1_default,
	"./art/paint/heroes/bin-ninja-boy-2.webp": bin_ninja_boy_2_default,
	"./art/paint/heroes/bin-ninja-boy-3.webp": bin_ninja_boy_3_default,
	"./art/paint/heroes/bin-ninja-boy-4.webp": bin_ninja_boy_4_default,
	"./art/paint/heroes/bin-ninja-girl-1.webp": bin_ninja_girl_1_default,
	"./art/paint/heroes/bin-ninja-girl-2.webp": bin_ninja_girl_2_default,
	"./art/paint/heroes/bin-ninja-girl-3.webp": bin_ninja_girl_3_default,
	"./art/paint/heroes/bin-ninja-girl-4.webp": bin_ninja_girl_4_default,
	"./art/paint/heroes/disco-dazzler-animal-1.webp": disco_dazzler_animal_1_default,
	"./art/paint/heroes/disco-dazzler-animal-2.webp": disco_dazzler_animal_2_default,
	"./art/paint/heroes/disco-dazzler-animal-3.webp": disco_dazzler_animal_3_default,
	"./art/paint/heroes/disco-dazzler-animal-4.webp": disco_dazzler_animal_4_default,
	"./art/paint/heroes/disco-dazzler-boy-1.webp": disco_dazzler_boy_1_default,
	"./art/paint/heroes/disco-dazzler-boy-2.webp": disco_dazzler_boy_2_default,
	"./art/paint/heroes/disco-dazzler-boy-3.webp": disco_dazzler_boy_3_default,
	"./art/paint/heroes/disco-dazzler-boy-4.webp": disco_dazzler_boy_4_default,
	"./art/paint/heroes/disco-dazzler-girl-1.webp": disco_dazzler_girl_1_default,
	"./art/paint/heroes/disco-dazzler-girl-2.webp": disco_dazzler_girl_2_default,
	"./art/paint/heroes/disco-dazzler-girl-3.webp": disco_dazzler_girl_3_default,
	"./art/paint/heroes/disco-dazzler-girl-4.webp": disco_dazzler_girl_4_default,
	"./art/paint/heroes/kitchen-knight-animal-1.webp": kitchen_knight_animal_1_default,
	"./art/paint/heroes/kitchen-knight-animal-2.webp": kitchen_knight_animal_2_default,
	"./art/paint/heroes/kitchen-knight-animal-3.webp": kitchen_knight_animal_3_default,
	"./art/paint/heroes/kitchen-knight-animal-4.webp": kitchen_knight_animal_4_default,
	"./art/paint/heroes/kitchen-knight-boy-1.webp": kitchen_knight_boy_1_default,
	"./art/paint/heroes/kitchen-knight-boy-2.webp": kitchen_knight_boy_2_default,
	"./art/paint/heroes/kitchen-knight-boy-3.webp": kitchen_knight_boy_3_default,
	"./art/paint/heroes/kitchen-knight-boy-4.webp": kitchen_knight_boy_4_default,
	"./art/paint/heroes/kitchen-knight-girl-1.webp": kitchen_knight_girl_1_default,
	"./art/paint/heroes/kitchen-knight-girl-2.webp": kitchen_knight_girl_2_default,
	"./art/paint/heroes/kitchen-knight-girl-3.webp": kitchen_knight_girl_3_default,
	"./art/paint/heroes/kitchen-knight-girl-4.webp": kitchen_knight_girl_4_default,
	"./art/paint/heroes/pirate-granny-animal-1.webp": pirate_granny_animal_1_default,
	"./art/paint/heroes/pirate-granny-animal-2.webp": pirate_granny_animal_2_default,
	"./art/paint/heroes/pirate-granny-animal-3.webp": pirate_granny_animal_3_default,
	"./art/paint/heroes/pirate-granny-animal-4.webp": pirate_granny_animal_4_default,
	"./art/paint/heroes/pirate-granny-boy-1.webp": pirate_granny_boy_1_default,
	"./art/paint/heroes/pirate-granny-boy-2.webp": pirate_granny_boy_2_default,
	"./art/paint/heroes/pirate-granny-boy-3.webp": pirate_granny_boy_3_default,
	"./art/paint/heroes/pirate-granny-boy-4.webp": pirate_granny_boy_4_default,
	"./art/paint/heroes/pirate-granny-girl-1.webp": pirate_granny_girl_1_default,
	"./art/paint/heroes/pirate-granny-girl-2.webp": pirate_granny_girl_2_default,
	"./art/paint/heroes/pirate-granny-girl-3.webp": pirate_granny_girl_3_default,
	"./art/paint/heroes/pirate-granny-girl-4.webp": pirate_granny_girl_4_default,
	"./art/paint/monsters/angry-pegs.webp": angry_pegs_default,
	"./art/paint/monsters/balloon-ogre.webp": balloon_ogre_default,
	"./art/paint/monsters/bouncy-dragon.webp": bouncy_dragon_default,
	"./art/paint/monsters/brain-freeze.webp": brain_freeze_default,
	"./art/paint/monsters/bubble-bath-beast.webp": bubble_bath_beast_default,
	"./art/paint/monsters/captain-sandcastle.webp": captain_sandcastle_default,
	"./art/paint/monsters/century-sticker.webp": century_sticker_default,
	"./art/paint/monsters/chip-seagull.webp": chip_seagull_default,
	"./art/paint/monsters/compost-king.webp": compost_king_default,
	"./art/paint/monsters/custard-blob.webp": custard_blob_default,
	"./art/paint/monsters/fish-finger-yeti.webp": fish_finger_yeti_default,
	"./art/paint/monsters/frost-fridge-giant.webp": frost_fridge_giant_default,
	"./art/paint/monsters/frozen-pea-swarm.webp": frozen_pea_swarm_default,
	"./art/paint/monsters/gnome-gang.webp": gnome_gang_default,
	"./art/paint/monsters/grumpy-teapot.webp": grumpy_teapot_default,
	"./art/paint/monsters/hose-snake.webp": hose_snake_default,
	"./art/paint/monsters/hot-sauce-hydra.webp": hot_sauce_hydra_default,
	"./art/paint/monsters/jandal-crab.webp": jandal_crab_default,
	"./art/paint/monsters/jelly-knight.webp": jelly_knight_default,
	"./art/paint/monsters/lava-lamp.webp": lava_lamp_default,
	"./art/paint/monsters/lawnmower-lion.webp": lawnmower_lion_default,
	"./art/paint/monsters/leftover-lasagne.webp": leftover_lasagne_default,
	"./art/paint/monsters/lint-monster.webp": lint_monster_default,
	"./art/paint/monsters/lost-hat-hydra.webp": lost_hat_hydra_default,
	"./art/paint/monsters/manager-of-mayhem.webp": manager_of_mayhem_default,
	"./art/paint/monsters/mild-dragon.webp": mild_dragon_default,
	"./art/paint/monsters/odd-sock-king.webp": odd_sock_king_default,
	"./art/paint/monsters/party-popper-imp.webp": party_popper_imp_default,
	"./art/paint/monsters/plunger-pirate.webp": plunger_pirate_default,
	"./art/paint/monsters/roll-mummy.webp": roll_mummy_default,
	"./art/paint/monsters/rubber-duck-gang.webp": rubber_duck_gang_default,
	"./art/paint/monsters/sandpit-shark.webp": sandpit_shark_default,
	"./art/paint/monsters/seesaw-serpent.webp": seesaw_serpent_default,
	"./art/paint/monsters/shouty-banana.webp": shouty_banana_default,
	"./art/paint/monsters/sock-goblin.webp": sock_goblin_default,
	"./art/paint/monsters/sprinkle-bat.webp": sprinkle_bat_default,
	"./art/paint/monsters/sunblock-slime.webp": sunblock_slime_default,
	"./art/paint/monsters/swing-gremlin.webp": swing_gremlin_default,
	"./art/paint/monsters/toaster-dragon.webp": toaster_dragon_default,
	"./art/paint/monsters/trampoline-troll.webp": trampoline_troll_default,
	"./art/paint/monsters/trolley-beast.webp": trolley_beast_default,
	"./art/paint/people/granny-jetpack.webp": granny_jetpack_default,
	"./art/paint/pets/baby-dragon.webp": baby_dragon_default,
	"./art/paint/pets/flying-toast.webp": flying_toast_default,
	"./art/paint/pets/hamster.webp": hamster_default,
	"./art/paint/pets/jelly-slime.webp": jelly_slime_default,
	"./art/paint/pets/kiwi.webp": kiwi_default,
	"./art/paint/pets/penguin.webp": penguin_default,
	"./art/paint/pets/pet-rock.webp": pet_rock_default,
	"./art/paint/pets/robot.webp": robot_default,
	"./art/paint/pets/rubber-duck.webp": rubber_duck_default,
	"./art/paint/pets/snail.webp": snail_default,
	"./art/paint/scenes/heropick-800.webp": heropick_800_default,
	"./art/paint/scenes/heropick.webp": heropick_default,
	"./art/paint/scenes/home-800.webp": home_800_default,
	"./art/paint/scenes/home.webp": home_default,
	"./art/paint/trainers/baron-bubblewrap.webp": baron_bubblewrap_default,
	"./art/paint/trainers/captain-custard.webp": captain_custard_default,
	"./art/paint/trainers/coach-crumpet.webp": coach_crumpet_default,
	"./art/paint/trainers/great-gazebo.webp": great_gazebo_default,
	"./art/paint/trainers/king-kevin.webp": king_kevin_default,
	"./art/paint/trainers/lady-lasagne.webp": lady_lasagne_default,
	"./art/paint/trainers/madame-moustache.webp": madame_moustache_default,
	"./art/paint/trainers/professor-pickle.webp": professor_pickle_default,
	"./art/paint/trainers/sir-reginald.webp": sir_reginald_default,
	"./art/paint/ui/chest-closed.webp": chest_closed_default,
	"./art/paint/ui/chest-open.webp": chest_open_default,
	"./art/paint/zones/beach-800.webp": beach_800_default,
	"./art/paint/zones/beach.webp": beach_default,
	"./art/paint/zones/bouncy-800.webp": bouncy_800_default,
	"./art/paint/zones/bouncy.webp": bouncy_default,
	"./art/paint/zones/custard-800.webp": custard_800_default,
	"./art/paint/zones/custard.webp": custard_default,
	"./art/paint/zones/fridge-800.webp": fridge_800_default,
	"./art/paint/zones/fridge.webp": fridge_default,
	"./art/paint/zones/laundry-800.webp": laundry_800_default,
	"./art/paint/zones/laundry.webp": laundry_default,
	"./art/paint/zones/playground-800.webp": playground_800_default,
	"./art/paint/zones/playground.webp": playground_default,
	"./art/paint/zones/shed-800.webp": shed_800_default,
	"./art/paint/zones/shed.webp": shed_default,
	"./art/paint/zones/supermarket-800.webp": supermarket_800_default,
	"./art/paint/zones/supermarket.webp": supermarket_default,
	"./art/paint/zones/toiletroll-800.webp": toiletroll_800_default,
	"./art/paint/zones/toiletroll.webp": toiletroll_default,
	"./art/paint/zones/volcano-800.webp": volcano_800_default,
	"./art/paint/zones/volcano.webp": volcano_default
});
var paint = (path) => FILES[`./art/paint/${path}.webp`];
var CLASS_FILE = {
	knight: "kitchen-knight",
	dazzler: "disco-dazzler",
	granny: "pirate-granny",
	ninja: "bin-ninja"
};
/** The hero's look grows with the level: 1-2, 3-5, 6-8, 9-10. */
var heroBand = (level) => level >= 9 ? 4 : level >= 6 ? 3 : level >= 3 ? 2 : 1;
var heroArt = (cls, look, level) => paint(`heroes/${CLASS_FILE[cls]}-${look}-${heroBand(level)}`);
/** Trainers in level order (content.ts TRAINERS). */
var TRAINER_FILES = [
	"coach-crumpet",
	"sir-reginald",
	"madame-moustache",
	"captain-custard",
	"professor-pickle",
	"great-gazebo",
	"lady-lasagne",
	"baron-bubblewrap",
	"king-kevin"
];
var trainerArt = (toLevel) => paint(`trainers/${TRAINER_FILES[toLevel - 2] ?? ""}`);
var monsterArt = (id) => paint(`monsters/${id}`);
/** The small copy, for the quest cards. */
var zoneArt = (id) => paint(`zones/${id}-800`) ?? paint(`zones/${id}`);
/** The full-size painting, for a fight filling the window. */
var zoneBigArt = (id) => paint(`zones/${id}`) ?? paint(`zones/${id}-800`);
/** The Ladder Legend sticker, the Monster Book's Century Club slot (painted: monsters/century-sticker.webp). */
var centuryStickerArt = () => paint("monsters/century-sticker");
var gearArt = (id) => paint(`gear/${id}`);
var BOSS_FILES = {
	"Captain Lost Property": "captain-lost-property",
	"The Lunchbox Lurker": "lunchbox-lurker",
	"Sir Squeaks-a-Lot": "sir-squeaks-a-lot",
	"The Glitter Gremlin": "glitter-gremlin",
	"The Mega Mess Monster": "mega-mess-monster",
	"Queen Puddle-Splash": "queen-puddle-splash",
	"The Infinite Homework Hydra": "homework-hydra"
};
var bossArt = (name) => paint(`bosses/${BOSS_FILES[name] ?? ""}`);
var grannyArt = () => paint("people/granny-jetpack");
var chestArt = (open) => paint(`ui/chest-${open ? "open" : "closed"}`);
var homeArt = () => paint("scenes/home") ?? paint("scenes/home-800");
/** The stage the heroes are picked on (Home's painting until it's painted). */
var heroPickArt = () => paint("scenes/heropick") ?? homeArt();
/** A painted picture sized by the font size around it (like the emoji it replaces), or the emoji if not painted yet. */
function Pic({ src, emoji, className }) {
	return src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: `bq-pic${className ? ` ${className}` : ""}`,
		src,
		alt: "",
		draggable: false
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: emoji });
}
/** The sticker shop's hats and pets (ids like 'hat-viking', 'pet-hamster'). */
var shopArt = (id) => id.startsWith("dance-") ? paint(`dances/${id.slice(6)}`) : paint(`${id.startsWith("hat-") ? "hats" : "pets"}/${id.slice(4)}`);
//#endregion
//#region shared/bonkers/season.ts
/** Fridays 1 to 4: a different boss each week. */
var FRIDAY_BOSSES = [
	{
		name: "Captain Lost Property",
		emoji: "🧥",
		blurb: "Made of every jumper nobody came back for."
	},
	{
		name: "The Lunchbox Lurker",
		emoji: "🥪",
		blurb: "It ate your sandwich. And the container."
	},
	{
		name: "Sir Squeaks-a-Lot",
		emoji: "🪑",
		blurb: "A chair that squeaks louder every day."
	},
	{
		name: "The Glitter Gremlin",
		emoji: "✨",
		blurb: "You will find its glitter for years."
	}
];
/** The last Friday: one mega boss a season, taking turns. */
var MEGA_BOSSES = [
	{
		name: "The Mega Mess Monster",
		emoji: "🌋",
		blurb: "Every mess in the school, rolled into one."
	},
	{
		name: "Queen Puddle-Splash",
		emoji: "🌧️",
		blurb: "She brings the wet lunchtime. All of them."
	},
	{
		name: "The Infinite Homework Hydra",
		emoji: "🐍",
		blurb: "Finish one page and two more grow back."
	}
];
/** Every boss in one list: the 4 Friday bosses, then the 3 mega bosses (a boss quest's `monster` is the index). */
var ALL_BOSSES = [...FRIDAY_BOSSES, ...MEGA_BOSSES];
/** "Friday boss today!", "Friday boss in 2 days", "Mega boss tomorrow"… for the timeline's headline. */
function nextBossWords(v) {
	const s = v.stops.find((x) => x.state === "today" || x.state === "next");
	if (!s) return `New season in ${v.days - v.day + 1} day${v.days - v.day + 1 === 1 ? "" : "s"}!`;
	const who = s.kind === "mega" ? "Mega boss" : "Friday boss";
	const gap = s.day - v.day;
	if (gap === 0) return `${who} today: ${s.boss.name}!`;
	return `${who} ${gap === 1 ? "tomorrow" : `in ${gap} days`}: ${s.boss.name}`;
}
//#endregion
//#region shared/bonkers/engine.ts
/**
* Smash Quest's rules (docs/BONKERS-PLAN.md), as pure functions shared by the server, the preview and the simulator:
* a pupil's progress, today's two quests, making an adventure, and replaying it from the server's marks. Nothing here
* reads the clock or a random number of its own: the same inputs always give the same adventure and the same result.
*/
/** Power on every right hit: the level's own plus the gear worn. */
function heroPower(p) {
	const gear = SLOTS.reduce((sum, slot) => sum + (GEAR.find((g) => g.slot === slot && g.tier === p.gear[slot])?.power ?? 0), 0);
	return basePower(p.level) + gear;
}
var starsToTrainer = (level) => level >= 10 ? 0 : STARS_TO_TRAINER[level];
var trainerReady = (p) => p.level < 10 && p.stars >= starsToTrainer(p.level);
/** How many it takes to finish the quest. */
var questTarget = (q) => q.kind === "wins" ? q.fights - 1 : q.kind === "big" || q.kind === "boss" ? 1 : 3;
/** A monster's health at a level: this many ordinary right hits (`hits`), so better gear makes fights shorter. */
var foeHp = (level, hits) => Math.round((basePower(level) + expectedGear(level)) * hits);
/**
* The question's moment as it plays for this foe: a gentle adventure, or a Show-off monster's first question (it's busy
* dancing), set up so any right answer finishes it.
*/
function momentFor(adv, slot, foe, fightQuestions) {
	const raw = adv.moments?.[slot] ?? {
		autos: 0,
		boost: 1
	};
	if (adv.gentle || foe?.quirk === "showoff" && fightQuestions === 0) return {
		...raw,
		finish: raw.boost
	};
	return raw;
}
function trainerFoe(level) {
	const t = trainerFor(level);
	return {
		id: `trainer-${level + 1}`,
		name: t?.name ?? "Trainer",
		hp: foeHp(level, 20),
		big: true
	};
}
function questDone(adv, results) {
	const fights = results.filter((r) => !r.trainer);
	const q = adv.quest;
	if (q.kind === "wins") return fights.filter((r) => r.outcome === "won").length >= questTarget(q);
	if (q.kind === "big" || q.kind === "boss") return fights.some((r) => r.foe.big && r.outcome === "won");
	const hunted = zoneById(q.zone)?.monsters[q.monster].id;
	return fights.filter((r) => r.foe.id === hunted && r.outcome === "won").length >= questTarget(q);
}
/** The monster's hits on the hero while they smash, before a question: never the last heart. Tied up (Wool Whirlwind): none. */
function monsterSwings(hearts, moment, tiedUp, asleep = false) {
	if (!moment.autos || tiedUp || asleep) return 0;
	return Math.max(0, Math.min(2, hearts - 1));
}
/**
* The hero's own smashes before a question. One question a fight (James, 27 Nov 2026): they wear the monster down until
* the question's boosted smash is enough to finish it, so a right answer always wins the fight. Never the last smash.
* Adventures from before moments (no autos) keep the old rules.
*/
function autoSmash(power, foeHp, moment) {
	if (!moment.autos) return 0;
	const own = Math.max(1, Math.round(power * AUTO_SHARE)) * moment.autos;
	const toFinish = foeHp - Math.round(power * (moment.finish ?? moment.boost));
	return Math.max(0, Math.min(Math.max(own, toFinish), foeHp - 1));
}
/** Hearts at the start of a fight (or a trainer fight) in this adventure. */
var startHearts = (adv, trainer) => adv.rules === 2 ? trainer ? TOUGH.trainerHearts : TOUGH.hearts : trainer ? 13 : 10;
/** Plays the adventure through the server's marks, in order. The fight screen and the server both use it. */
function replay(adv, marks) {
	const { power, cls, level, stars: startStars } = adv.start;
	const tough = adv.rules === 2;
	const heartsFor = (trainer) => startHearts(adv, trainer);
	const fresh = (foe, trainer, extraHearts = 0) => ({
		foe,
		foeHp: foe.hp,
		hearts: heartsFor(trainer) + extraHearts,
		maxHearts: heartsFor(trainer) + extraHearts,
		specialUsed: false,
		calm: 0,
		questions: 0,
		rights: 0,
		armour: foe.quirk === "armoured"
	});
	let phase = adv.foes.length ? "fight" : "done";
	let fight = 0;
	let cur = adv.foes.length ? fresh(adv.foes[0], false) : null;
	const results = [];
	const blows = [];
	let stars = 0;
	let stickers = 0;
	let done = false;
	let trainerMet = false;
	let trainerWon = false;
	const afterFights = () => {
		done = questDone(adv, results);
		if (done) stars += STARS.quest;
		if (adv.quest.kind !== "boss" && level < 10 && startStars + stars >= starsToTrainer(level)) {
			trainerMet = true;
			phase = "trainer";
			cur = fresh(trainerFoe(level), true);
		} else {
			phase = "done";
			cur = null;
		}
	};
	for (let slot = 0; slot < marks.length && cur && phase !== "done"; slot++) {
		const mark = marks[slot];
		const swung = monsterSwings(cur.hearts, adv.moments?.[slot] ?? {
			autos: 0,
			boost: 1
		}, cur.calm > 0, cur.foe.quirk === "sleepy" && cur.questions === 0);
		cur.hearts -= swung;
		const useSpecial = mark.special && !cur.specialUsed;
		if (useSpecial) cur.specialUsed = true;
		let times = 1;
		let shield = cur.calm > 0;
		if (useSpecial) {
			if (cls === "knight") times = SPECIAL.knight.times;
			if (cls === "dazzler") {
				times = SPECIAL.dazzler.times;
				shield = true;
			}
			if (cls === "granny") {
				cur.calm = SPECIAL.granny.calmQuestions;
				shield = true;
			}
			if (cls === "ninja") times = SPECIAL.ninja.times;
		}
		const moment = momentFor(adv, slot, cur.foe, cur.questions);
		const autoHit = autoSmash(power, cur.foeHp, moment);
		cur.foeHp -= autoHit;
		const hit = mark.right ? Math.round(power * moment.boost * times) : 0;
		cur.foeHp = Math.max(0, cur.foeHp - hit);
		const cracked = cur.armour && mark.right && cur.foeHp === 0;
		if (cracked) {
			cur.foeHp = 1;
			cur.armour = false;
			shield = true;
		}
		const hurt = shield ? 0 : tough ? cur.foeHp > 0 ? (moment.counter ?? 1) + (mark.right ? 0 : 2) : 0 : mark.right ? 0 : 2;
		const ouch = hurt > 0;
		cur.hearts = Math.max(adv.gentle ? 1 : 0, cur.hearts - hurt);
		if (cur.calm > 0) cur.calm -= 1;
		cur.questions += 1;
		if (mark.right) cur.rights += 1;
		if (useSpecial && cls === "ninja" && mark.right) stickers += SPECIAL.ninja.stickers;
		const ended = cur.foeHp <= 0 ? "won" : cur.hearts <= 0 ? "bonked" : null;
		blows.push({
			slot,
			right: mark.right,
			special: useSpecial,
			auto: autoHit,
			boost: moment.boost,
			hit,
			swung,
			ouch,
			hurt,
			foeHp: cur.foeHp,
			hearts: cur.hearts,
			ended,
			...cracked ? { cracked: true } : {}
		});
		if (!ended) continue;
		const trainer = phase === "trainer";
		const fightStickers = trainer ? 0 : ended === "won" ? 1 + (cur.foe.golden ? SURPRISES.goldenStickers : 0) + (cur.foe.quirk === "thief" ? SURPRISES.thiefStickers : 0) : 1 - (cur.foe.quirk === "thief" && !adv.gentle ? Math.min(stickers + 1, SURPRISES.thiefPinch) : 0);
		results.push({
			foe: cur.foe,
			trainer,
			outcome: ended,
			questions: cur.questions,
			rights: cur.rights,
			...trainer ? {} : { stickers: fightStickers }
		});
		if (trainer) {
			trainerWon = ended === "won";
			phase = "done";
			cur = null;
			break;
		}
		stars += ended === "won" ? STARS.win : STARS.bonked;
		stickers += fightStickers;
		let extraHearts = 0;
		if (adv.event?.after === fight) {
			if (adv.event.kind === "duckling") stars += SURPRISES.ducklingStars;
			if (adv.event.kind === "chest") stickers += SURPRISES.chestStickers;
			if (adv.event.kind === "picnic") extraHearts = SURPRISES.picnicHearts;
		}
		fight += 1;
		if (fight < adv.foes.length) cur = fresh(adv.foes[fight], false, extraHearts);
		else afterFights();
	}
	if (!adv.foes.length && phase !== "done") phase = "done";
	return {
		phase,
		fight: phase === "trainer" ? adv.foes.length : fight,
		foe: cur?.foe ?? null,
		foeHp: cur?.foeHp ?? 0,
		hearts: cur?.hearts ?? 0,
		maxHearts: cur?.maxHearts ?? heartsFor(false),
		specialUsed: cur?.specialUsed ?? false,
		calm: cur?.calm ?? 0,
		fightQuestions: cur?.questions ?? 0,
		armour: cur?.armour ?? false,
		results,
		blows,
		slot: marks.length,
		stars,
		stickers,
		questDone: done,
		trainerMet,
		trainerWon
	};
}
//#endregion
//#region src/games/bonkers/words.ts
/** "Win 4 of 5 fights in Laundry Swamp" and its short title. */
function questWords(q) {
	const zone = zoneById(q.zone);
	const where = zone?.name ?? "the wilds";
	if (q.kind === "big") return {
		title: `Smash the big one`,
		what: `${q.fights} fights in ${where}, and ${zone?.big.name ?? "a big monster"} waits at the end!`
	};
	if (q.kind === "hunt") {
		const mon = zone?.monsters[q.monster];
		return {
			title: `${mon?.name ?? "Monster"} hunt`,
			what: `Smash ${questTarget(q)} ${mon?.name ?? "monsters"} in ${where} (${q.fights} fights).`
		};
	}
	return {
		title: `Wild wander`,
		what: `Win ${questTarget(q)} of ${q.fights} fights in ${where}.`
	};
}
var levelTitle = (level) => LEVEL_TITLES[level] ?? "";
var xp = (stars) => stars * 10;
/**
* Everything Granny Jetpack says, word for word, so Bella can read each line from its own clip (voiceLines.ts). No line
* has a number that changes, so the clips stay a short list.
*/
var GRANNY = {
	welcome: `Welcome home, dearie! I’m ${INNKEEPER.name}. Pick your hero!`,
	pick: `Welcome home! I’m ${INNKEEPER.name}. Pick your hero, dearie. You keep them all season!`,
	newLook: "A new look? Lovely! Your class stays the same all season.",
	legend: "Level 10! You’re a Smash Legend. The mega boss is coming soon…",
	doneToday: "That’s today’s adventure done. Have a cuppa and come back next school day!",
	firstQuest: "Pick a quest, dearie. Your hero smashes away, and every right answer is a MEGA smash!",
	trainerReady: (trainer) => `Your XP bar is full! ${trainer} is waiting after your next adventure’s fights.`,
	fillBar: (trainer) => `Fill your XP bar and ${trainer} will see you. Pick a quest!`,
	trainerHere: "Your XP bar is full, so your trainer wants a fight! Beat them to go up a level.",
	tipSmash: "Your hero smashes all by themselves! Now answer the question for a giant boosted smash.",
	tipSpecial: "See your special move? Use it once a fight for an extra big smash!",
	tipWon: "You won! Every win gives you XP. Fill the bar and a trainer comes to test you.",
	tipLost: "Oof! Wrong answers and small boosts let the monster smash back. Never mind, on to the next one!",
	tipChest: "Adventure over! Open the chest to see what you got.",
	tipResults: "Spend your stickers on hats and pets in the shop. See you next school day!"
};
/** Granny Jetpack's one-line next step at home. */
function grannySays(p, waiting) {
	if (!p.hero) return GRANNY.welcome;
	if (p.level >= 10) return GRANNY.legend;
	const t = trainerFor(p.level);
	if (trainerReady(p)) return GRANNY.trainerReady(t?.name ?? "Your trainer");
	if (waiting === 0) return GRANNY.doneToday;
	if (p.stats.adventures === 0) return GRANNY.firstQuest;
	return GRANNY.fillBar(t?.name ?? "your trainer");
}
//#endregion
//#region src/games/bonkers/voice.ts
/** Bella's clips (public/voice/bonkers/), relative to the page so it works under the site's sub-path too. */
var VOICE_FOLDER = "voice/bonkers/";
/**
* Says a line from its clip, stopping whatever was being said. Checks the saved voice choice at the moment of speaking,
* so the speaker button counts straight away. Speech stops when the screen goes. Copied from Bond Match.
*/
function useBella() {
	const { soundOn } = useSound();
	(0, import_react.useEffect)(() => stopSpeaking, []);
	return (0, import_react.useCallback)((line) => {
		if (!soundOn || !readSaved(true) || !line) return;
		speak(line, VOICE_FOLDER);
	}, [soundOn]);
}
//#endregion
//#region src/games/bonkers/Granny.tsx
/** Granny Jetpack with her one line in a speech bubble, read aloud by Bella when the line is new. */
function Granny({ line, className }) {
	const say = useBella();
	(0, import_react.useEffect)(() => {
		say(line);
	}, [line, say]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `bq-granny${className ? ` ${className}` : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "bq-granny__face",
			"aria-hidden": "true",
			children: grannyArt() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
				src: grannyArt(),
				emoji: ""
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [INNKEEPER.emoji, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "bq-granny__jet",
				children: "🚀"
			})] })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "bq-granny__bubble",
			"aria-live": "polite",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [INNKEEPER.name, ":"] }),
				" ",
				line
			]
		})]
	});
}
//#endregion
//#region src/games/bonkers/Screens.tsx
/** Smash Quest's calm screens: picking a hero, home, and what an adventure earned. */
var LOOK_WORDS = {
	boy: "Boy",
	girl: "Girl",
	animal: "Animal"
};
/** A calm screen filling the window: its painting edge to edge, the content on top (docs/FULL-WINDOW.md). */
function Screen({ label, pic, className, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `bq-screen${className ? ` ${className}` : ""}`,
		"aria-label": label,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "bq-stage__bg",
			style: pic ? { background: `center bottom / cover no-repeat url(${pic})` } : void 0,
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "bq-screen__inner",
			children
		})]
	});
}
function HeroPick({ hero, busy, onPick }) {
	const [cls, setCls] = (0, import_react.useState)(hero?.cls ?? null);
	const [look, setLook] = (0, import_react.useState)(hero?.look ?? "girl");
	const info = cls ? CLASS_INFO[cls] : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Screen, {
		label: "Pick your hero",
		pic: heroPickArt(),
		className: "bq-hero-pick",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "bq-shout",
				children: hero ? "A new look!" : "Pick your hero!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Granny, { line: hero ? GRANNY.newLook : GRANNY.pick }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bq-classes",
				children: CLASSES.map((c) => {
					const ci = CLASS_INFO[c];
					const locked = !!hero && hero.cls !== c;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: `bq-class${cls === c ? " bq-class--on" : ""}`,
						style: { "--bq-c": ci.colour },
						"aria-pressed": cls === c,
						disabled: locked,
						onClick: () => setCls(c),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bq-class__emoji",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
									src: heroArt(c, look, 1),
									emoji: ci.emoji[look]
								})
							}),
							cls === c && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bq-class__tick",
								"aria-hidden": "true",
								children: "✔"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: ci.names[look] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bq-class__blurb",
								children: ci.blurb
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "bq-class__move",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [ci.move.name, ":"] }),
									" ",
									ci.move.does
								]
							})
						]
					}, c);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bq-looks",
				role: "group",
				"aria-label": "Look",
				children: LOOKS.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: `bq-btn bq-btn--soft${look === l ? " bq-btn--picked" : ""}`,
					"aria-pressed": look === l,
					onClick: () => setLook(l),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: info ? info.emoji[l] : l === "boy" ? "🧒" : l === "girl" ? "👧" : "🐾"
						}),
						" ",
						l === "animal" && info ? info.animal[0].toUpperCase() + info.animal.slice(1) : LOOK_WORDS[l]
					]
				}, l))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "bq-btn bq-btn--big bq-btn--go bq-pickgo",
				disabled: !cls || busy,
				onClick: () => cls && onPick(cls, look),
				children: info ? `Be the ${info.names[look]}!` : "Pick a hero"
			})
		]
	});
}
/** C5/C6: a Legend rank's colour, or a gold glow for a full gear set. */
var heroGlow = (p) => legendRank(p.legend ?? 0)?.colour ?? (gearSetName(p.gear) ? "#ffd23c" : null);
function HeroBadge({ hero, p }) {
	const ci = CLASS_INFO[hero.cls];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bq-badge",
		style: { "--bq-c": ci.colour },
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "bq-badge__emoji",
			"aria-hidden": "true",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
				src: heroArt(hero.cls, hero.look, p.level),
				emoji: ci.emoji[hero.look]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: ci.names[hero.look] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "bq-badge__lvl",
				children: [
					"Level ",
					p.level,
					": ",
					legendRank(p.legend ?? 0)?.name ?? levelTitle(p.level)
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "bq-badge__pow",
				children: [
					"Smash power ",
					heroPower(p),
					" · ",
					p.stickers,
					" stickers"
				]
			})
		] })]
	});
}
function StarBar({ p }) {
	if (p.level >= 10) {
		const next = legendRank((p.legend ?? 0) + 1);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bq-bar bq-bar--legend",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bq-bar__label",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					"✨ ",
					xp(p.stars),
					" / ",
					xp(60),
					" XP"
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["🏆 Next: ", next?.name] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bq-bar__track",
				role: "progressbar",
				"aria-label": "XP to your next Legend rank",
				"aria-valuemin": 0,
				"aria-valuemax": xp(60),
				"aria-valuenow": xp(p.stars),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "bq-bar__fill",
					style: {
						width: `${Math.min(100, 100 * p.stars / 60)}%`,
						background: next?.colour
					}
				})
			})]
		});
	}
	const need = starsToTrainer(p.level);
	const t = trainerFor(p.level);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bq-bar",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bq-bar__label",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
				"✨ ",
				xp(p.stars),
				" / ",
				xp(need),
				" XP"
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
				t?.emoji,
				" ",
				t?.name
			] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "bq-bar__track",
			role: "progressbar",
			"aria-label": "XP to your trainer",
			"aria-valuemin": 0,
			"aria-valuemax": xp(need),
			"aria-valuenow": xp(p.stars),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bq-bar__fill",
				style: { width: `${Math.min(100, 100 * p.stars / need)}%` }
			})
		})]
	});
}
function LevelRoad({ level }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
		className: "bq-road",
		"aria-label": `Level ${level} of 10`,
		children: Array.from({ length: 10 }, (_, i) => i + 1).map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
			className: n < level ? "bq-road--done" : n === level ? "bq-road--now" : "",
			children: n
		}, n))
	});
}
/** A piece of gear's stat lines: "+16 Smash", "+5 Crit"… (flavour, see gearStats). */
function Stats({ g }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "bq-stats",
		children: gearStats(g).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "bq-stat",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: s.icon
				}),
				" +",
				s.value,
				" ",
				s.label
			]
		}, s.label))
	});
}
function GearRow({ p }) {
	const set = gearSetName(p.gear);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [set && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "bq-gear__set",
		children: [
			"🧥 ",
			set,
			"! All four slots match."
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "bq-gear",
		"aria-label": "Your gear",
		children: SLOTS.map((slot) => {
			const g = GEAR.find((x) => x.slot === slot && x.tier === p.gear[slot]);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				title: g?.name,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "bq-gear__icon",
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
							src: g && gearArt(g.id),
							emoji: g?.emoji ?? ""
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "bq-gear__name",
						children: g?.name
					}),
					g && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stats, { g })
				]
			}, slot);
		})
	})] });
}
var SHORT_DAY = (d) => (/* @__PURE__ */ new Date(`${d}T12:00:00Z`)).toLocaleDateString("en-NZ", {
	day: "numeric",
	month: "short",
	timeZone: "UTC"
});
/** The season's boss road: a Friday boss each week and the mega boss on the last Friday. Tap a stop for its line. */
function SeasonTimeline({ season, boss }) {
	const [open, setOpen] = (0, import_react.useState)(null);
	const pick = season.stops.find((s) => s.week === open) ?? season.stops.find((s) => s.state === "today" || s.state === "next") ?? null;
	const along = Math.min(100, Math.max(0, 100 * (season.day - 1) / Math.max(1, season.days - 1)));
	const stopWords = (s) => s.state === "beaten-time" ? "Been and gone" : s.state === "today" ? "Today!" : SHORT_DAY(s.date);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "bq-panel bq-season",
		"aria-label": `Season ${season.number}, week ${season.week} of ${season.weeks}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bq-season__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "bq-season__title",
					children: [
						"Season ",
						season.number,
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Week ",
							season.week,
							" of ",
							season.weeks
						] })
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "bq-season__next",
					children: nextBossWords(season)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bq-season__road",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "bq-season__track",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "bq-season__fill",
						style: { width: `${along}%` }
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "bq-season__stops",
					children: season.stops.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: `bq-season__stop bq-season__stop--${s.state} bq-season__stop--${s.kind}${pick?.week === s.week ? " bq-season__stop--picked" : ""}`,
						"aria-pressed": pick?.week === s.week,
						"aria-label": `${s.kind === "mega" ? "Mega boss" : `Week ${s.week} Friday boss`}: ${s.boss.name}, ${stopWords(s)}`,
						onClick: () => setOpen(s.week),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bq-season__emoji",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
									src: bossArt(s.boss.name),
									emoji: s.boss.emoji
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bq-season__label",
								children: s.kind === "mega" ? "MEGA" : `Wk ${s.week}`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bq-season__when",
								children: stopWords(s)
							})
						]
					}) }, s.week))
				})]
			}),
			boss && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BossBar, { boss }),
			pick && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "bq-season__note",
				"aria-live": "polite",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
						pick.boss.emoji,
						" ",
						pick.boss.name
					] }),
					" ",
					pick.kind === "mega" ? "(the season’s mega boss)" : `(Friday, week ${pick.week})`,
					": ",
					pick.boss.blurb,
					pick.state === "beaten-time" ? "" : " Your class chips away at it all week!"
				]
			})
		]
	});
}
/** How far the class has dented this week's boss (B.3). */
function BossBar({ boss }) {
	const pc = Math.min(100, Math.round(100 * boss.dealt / Math.max(1, boss.hp)));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `bq-bossbar${boss.beaten ? " bq-bossbar--beaten" : ""}${boss.mega ? " bq-bossbar--mega" : ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "bq-bossbar__face",
			"aria-hidden": "true",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
				src: bossArt(boss.name),
				emoji: boss.emoji
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bq-bossbar__words",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: boss.beaten ? `Your class beat ${boss.name}! 🎉` : `Your class vs ${boss.name}` }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "bq-bossbar__track",
					role: "progressbar",
					"aria-label": `Your class has dented ${boss.name}`,
					"aria-valuemin": 0,
					"aria-valuemax": 100,
					"aria-valuenow": pc,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "bq-bossbar__fill",
						style: { width: `${pc}%` }
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "bq-bossbar__hint",
					children: boss.beaten ? "Everyone who helped wins a trophy!" : boss.today ? boss.fought ? `${pc}% done. Your classmates can finish it today!` : `${pc}% done. Boss fight today: finish it!` : `${pc}% dented. Every right answer helps, then Friday's boss fight finishes it.`
				})
			]
		})]
	});
}
/** Friday's boss fight, on top of the day's quests (it never uses up an adventure). */
function BossQuest({ boss, busy, onGo }) {
	const pc = Math.min(100, Math.round(100 * boss.dealt / Math.max(1, boss.hp)));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		className: `bq-quest bq-quest--boss${boss.mega ? " bq-quest--mega" : ""}`,
		disabled: busy,
		onClick: onGo,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "bq-quest__zone",
				children: boss.mega ? "MEGA BOSS" : "FRIDAY BOSS"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "bq-quest__face",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
					src: bossArt(boss.name),
					emoji: boss.emoji
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "bq-quest__words",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: boss.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					"Your class has dented it ",
					pc,
					"%. Win your boss fight to finish it! (It doesn’t use an adventure.)"
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "bq-quest__go",
				children: "FIGHT!"
			})
		]
	});
}
function Inn({ loaded, busy, note, onQuest, onChangeLook, onShop, onBook }) {
	const p = loaded.progress;
	const out = loaded.waiting === 0;
	const ci = p.hero ? CLASS_INFO[p.hero.cls] : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Screen, {
		label: "Home",
		pic: homeArt(),
		className: "bq-home",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bq-home__hero",
			style: ci ? { "--bq-c": ci.colour } : void 0,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Granny, {
					line: grannySays(p, loaded.waiting),
					className: "bq-granny--fly"
				}),
				p.hero && ci && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bq-home__me",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "bq-home__figure",
						"aria-hidden": "true",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroFigure, {
							cls: p.hero.cls,
							look: p.hero.look,
							level: p.level,
							hat: p.hat,
							pet: p.pet,
							glow: heroGlow(p)
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "bq-home__lvl",
						"aria-hidden": "true",
						children: ["Lv ", p.level]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bq-panel bq-inn__hero",
					children: [
						p.hero && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroBadge, {
							hero: p.hero,
							p
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StarBar, { p }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LevelRoad, { level: p.level }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GearRow, { p }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "bq-link",
							onClick: onChangeLook,
							children: "Change your look"
						})
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bq-home__go",
			children: [
				loaded.season && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeasonTimeline, {
					season: loaded.season,
					boss: loaded.boss ?? null
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bq-home__row",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bq-home__more",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "bq-btn bq-btn--small bq-btn--shop",
							onClick: onShop,
							children: ["🛍️ Sticker shop ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["🏷️ ", p.stickers] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "bq-btn bq-btn--small bq-btn--book",
							onClick: onBook,
							children: "📖 Monster Book"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "bq-h2 bq-h2--banner",
						children: ["Today’s quests", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "bq-waiting",
							children: loaded.waiting === null ? "Unlimited today" : `${loaded.waiting} adventure${loaded.waiting === 1 ? "" : "s"} waiting`
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bq-quests",
					children: [loaded.boss?.quest && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BossQuest, {
						boss: loaded.boss,
						busy,
						onGo: () => onQuest(loaded.boss.quest.id)
					}), loaded.quests.map((q, i) => {
						const zone = zoneById(q.zone);
						const w = questWords(q);
						const mon = q.kind === "big" ? zone?.big : q.kind === "hunt" ? zone?.monsters[q.monster] : zone?.monsters[0];
						const pic = zone && zoneArt(zone.id);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "bq-quest",
							disabled: busy || out,
							onClick: () => onQuest(q.id),
							style: {
								background: pic ? `center bottom / cover no-repeat url(${pic})` : `linear-gradient(${zone?.sky[0]}, ${zone?.sky[1]} 70%, ${zone?.ground} 70%)`,
								animationDelay: `${i * .15}s`
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bq-quest__zone",
									children: zone && zone.opens > p.level ? `🚪 Mystery Door: ${zone.name}` : zone?.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bq-quest__face",
									"aria-hidden": "true",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
										src: mon && monsterArt(mon.id),
										emoji: mon?.emoji ?? ""
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "bq-quest__words",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: w.title }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: w.what })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bq-quest__go",
									children: out ? "Tomorrow!" : "GO!"
								})
							]
						}, q.id);
					})]
				}),
				note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "bq-note",
					role: "alert",
					children: note
				})
			]
		})]
	});
}
function Results({ before, result, current, onInn, offline }) {
	useEnterGoes();
	const r = replay(current.adventure, current.marks);
	const fights = r.results.filter((x) => !x.trainer);
	const won = fights.filter((x) => x.outcome === "won").length;
	const trainer = trainerFor(before.level);
	const w = questWords(current.adventure.quest);
	const { soundOn } = useSound();
	(0, import_react.useEffect)(() => {
		if (!soundOn) return;
		playBq("chest");
		if (!(!!result.levelUp || current.adventure.quest.kind === "boss" && !!result.boss?.beaten)) return;
		const t = setTimeout(() => playBq(result.levelUp ? "levelup" : "win-big"), 1100);
		return () => clearTimeout(t);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Screen, {
		label: "Adventure done",
		pic: homeArt(),
		className: "bq-results-screen",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bq-rays bq-rays--gold",
				"aria-hidden": "true"
			}),
			result.gear.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "bq-results__chest",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
					src: chestArt(true),
					emoji: "🧰"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bq-results bq-panel",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "bq-h2 bq-h2--shout",
						children: result.levelUp ? `Level ${result.levelUp}! ${levelTitle(result.levelUp)}!` : "Adventure done!"
					}),
					result.levelUp && trainer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "bq-big-line",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: trainer.emoji
							}),
							" ",
							trainer.beaten
						]
					}),
					r.trainerMet && !r.trainerWon && trainer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "bq-big-line",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: trainer.emoji
							}),
							" ",
							trainer.name,
							" won this time. They’ll be waiting next adventure!"
						]
					}),
					current.adventure.quest.kind === "boss" && result.boss?.beaten && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "bq-shout bq-shout--small",
						children: [
							"Your class beat ",
							result.boss.name,
							"!"
						]
					}),
					before.stats.adventures === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Granny, {
						line: GRANNY.tipResults,
						className: "bq-granny--tip"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "bq-tally",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["🥊 Fights won: ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
								won,
								" of ",
								fights.length
							] })] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
								r.questDone ? "✅" : "➖",
								" ",
								w.title,
								": ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: r.questDone ? "done!" : "not this time" })
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["✨ XP: ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["+", xp(result.starsEarned)] })] }),
							result.stickers > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["🏷️ Stickers: ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["+", result.stickers] })] }),
							result.bossDamage > 0 && result.boss && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
								"👹 You dented ",
								result.boss.name,
								": ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: result.bossDamage })
							] })
						]
					}),
					result.gear.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bq-chest",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "bq-chest__lid",
								"aria-hidden": "true",
								children: chestArt(true) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
									src: chestArt(true),
									emoji: ""
								}) : "🧰✨"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Treasure chest!" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: result.gear.map((id) => {
								const g = gearById(id);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "bq-chest__item",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "bq-gear__icon",
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
												src: g && gearArt(g.id),
												emoji: g?.emoji ?? ""
											})
										}),
										" ",
										g?.name,
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "bq-chest__new",
											children: "NEW!"
										}),
										g && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stats, { g })
									]
								}, id);
							}) })
						]
					}),
					result.points > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "bq-points",
						children: [
							"+",
							result.points,
							" hub points"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StarBar, { p: result.progress }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "bq-btn bq-btn--big bq-btn--go",
						onClick: onInn,
						children: "Back home"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
				games: ["bonkers"],
				watch: result,
				off: offline,
				atOpen: true
			})
		]
	});
}
//#endregion
//#region src/games/bonkers/Shop.tsx
/**
* Smash Quest's sticker shop and Monster Book (docs/BONKERS-PLAN.md, stage B.2), and the hero as drawn everywhere: the
* painting with the hat worn on top and the pet at their side. Looks only: nothing here changes a fight.
*/
/** The hero with their hat and pet. Sized by the font size around it, like `Pic`. */
function HeroFigure({ cls, look, level, hat, pet, dance, glow }) {
	const h = shopItem(hat);
	const p = shopItem(pet);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `bq-figure${dance ? ` bq-figure--${dance}` : ""}${glow ? " bq-figure--glow" : ""}`,
		style: glow ? { "--bq-glow": glow } : void 0,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
				src: heroArt(cls, look, level),
				emoji: CLASS_INFO[cls].emoji[look]
			}),
			h && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: `bq-figure__hat bq-figure__hat--${cls}`,
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
					src: shopArt(h.id),
					emoji: h.emoji
				})
			}),
			p && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "bq-figure__pet",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
					src: shopArt(p.id),
					emoji: p.emoji
				})
			})
		]
	});
}
function Shop({ progress, busy, note, onBuy, onWear, onHome }) {
	const [kind, setKind] = (0, import_react.useState)("hat");
	const [trying, setTrying] = (0, import_react.useState)(null);
	const owned = progress.owned ?? [];
	const hero = progress.hero;
	const tryOn = shopItem(trying);
	const hat = tryOn?.kind === "hat" ? tryOn.id : progress.hat;
	const pet = tryOn?.kind === "pet" ? tryOn.id : progress.pet;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Screen, {
		label: "Sticker shop",
		pic: homeArt(),
		className: "bq-shop",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "bq-shout",
				children: "Sticker Shop"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bq-shop__grid",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bq-shop__me",
					children: [
						hero && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "bq-shop__figure",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroFigure, {
								cls: hero.cls,
								look: hero.look,
								level: progress.level,
								hat,
								pet,
								dance: tryOn?.kind === "dance" ? tryOn.id : null
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "bq-shop__stickers",
							"aria-live": "polite",
							children: [
								"🏷️ ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: progress.stickers }),
								" sticker",
								progress.stickers === 1 ? "" : "s"
							]
						}),
						tryOn && !owned.includes(tryOn.id) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "bq-shop__trying",
							children: ["Trying on the ", tryOn.name]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bq-panel bq-shop__panel",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "bq-tabs",
							role: "tablist",
							"aria-label": "Shop",
							children: [
								"hat",
								"pet",
								"dance"
							].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								role: "tab",
								"aria-selected": kind === k,
								className: `bq-tab${kind === k ? " bq-tab--on" : ""}`,
								onClick: () => {
									setKind(k);
									setTrying(null);
								},
								children: k === "hat" ? "🎩 Hats" : k === "pet" ? "🐾 Pets" : "💃 Dances"
							}, k))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "bq-shop__items",
							children: SHOP.filter((x) => x.kind === kind).map((x) => {
								const mine = owned.includes(x.id);
								const wearing = (x.kind === "hat" ? progress.hat : x.kind === "pet" ? progress.pet : progress.dance) === x.id;
								const short = progress.stickers < x.price;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: `bq-item${trying === x.id ? " bq-item--trying" : ""}${wearing ? " bq-item--wearing" : ""}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "bq-item__look",
										onClick: () => setTrying(trying === x.id ? null : x.id),
										"aria-label": `Try on the ${x.name}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "bq-item__pic",
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
												src: shopArt(x.id),
												emoji: x.emoji
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "bq-item__name",
											children: x.name
										})]
									}), mine ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: `bq-btn bq-btn--small${wearing ? " bq-btn--picked" : " bq-btn--soft"}`,
										disabled: busy,
										onClick: () => {
											setTrying(null);
											onWear(x.kind, wearing ? null : x.id);
										},
										children: wearing ? "✔ Wearing" : "Wear it"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "bq-btn bq-btn--small",
										disabled: busy || short,
										onClick: () => {
											setTrying(null);
											onBuy(x.id);
										},
										title: short ? `You need ${x.price - progress.stickers} more stickers` : void 0,
										children: ["🏷️ ", x.price]
									})]
								}, x.id);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "bq-hint",
							children: kind === "dance" ? "Tap one to see the dance. Your hero does it after every win!" : "Tap one to try it on. Win fights to earn stickers!"
						}),
						note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "bq-note",
							role: "alert",
							children: note
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "bq-btn bq-btn--big bq-shop__home",
				onClick: onHome,
				children: "Back home"
			})
		]
	});
}
function MonsterBook({ progress, onHome }) {
	const book = progress.book ?? {};
	const gold = progress.goldBook ?? {};
	const golds = Object.keys(gold).length;
	const days = useCenturyDays();
	const legend = hasUnlock("bonkers-sticker", days ?? 0);
	const found = BOOK_MONSTERS.filter((m) => (book[m.id] ?? 0) > 0).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Screen, {
		label: "Monster Book",
		pic: homeArt(),
		className: "bq-book",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "bq-shout",
				children: "Monster Book"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "bq-book__count",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: found }),
					" of ",
					BOOK_MONSTERS.length,
					" monsters smashed",
					golds ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						" · ✨ ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: golds }),
						" golden"
					] }) : null
				]
			}),
			ZONES.map((z) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bq-panel bq-book__zone",
				"aria-label": z.name,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "bq-book__title",
					children: [z.name, [...z.monsters, z.big].every((m) => (book[m.id] ?? 0) > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "bq-book__done",
						children: " 🏅 Zone complete!"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "bq-book__pages",
					children: [...z.monsters, z.big].map((m) => {
						const n = book[m.id] ?? 0;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: `bq-page${n ? "" : " bq-page--unknown"}${m === z.big ? " bq-page--big" : ""}${gold[m.id] ? " bq-page--gold" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bq-page__pic",
									"aria-hidden": "true",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
										src: monsterArt(m.id),
										emoji: m.emoji
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: n ? m.name : "???" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "bq-page__n",
									children: n ? `Smashed ×${n}` : m === z.big ? "The big one" : "Not met yet"
								}),
								n > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "bq-page__line",
									children: [
										"“",
										m.ouch,
										"”"
									]
								}),
								gold[m.id] > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "bq-page__n",
									children: ["✨ Golden ×", gold[m.id]]
								})
							]
						}, m.id);
					})
				})]
			}, z.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bq-panel bq-book__zone",
				"aria-label": "Century Club",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "bq-book__title",
					children: "Century Club"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "bq-book__pages",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: `bq-page bq-page--big bq-page--legend${legend ? "" : " bq-page--unknown"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bq-page__pic",
								"aria-hidden": "true",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
									src: legend ? centuryStickerArt() : void 0,
									emoji: "🪜"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: legend ? "Ladder Legend" : "???" }),
							legend ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "bq-page__n",
								children: "Sticker stuck in!"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CenturyLock, { unlock: "bonkers-sticker" })
						]
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "bq-btn bq-btn--big bq-shop__home",
				onClick: onHome,
				children: "Back home"
			})
		]
	});
}
//#endregion
//#region src/games/bonkers/Fight.tsx
/**
* Smash Quest's fights: every hit is a maths question (always 4 choices). The server marks each answer and sends the
* next question; this screen replays the marks with the same rules (shared/bonkers/engine.ts) to show the smashes, hearts and
* health, so what the pupil sees is exactly what the server will save.
*/
var shown = (q) => ({
	id: q.slot,
	parts: q.parts,
	spoken: q.spoken,
	prompt: q.prompt,
	choices: q.choices,
	choiceLabels: q.choiceLabels,
	maxLength: q.maxLength,
	input: q.input,
	figure: q.figure
});
/** "6 × 7 = 42" from the question's parts, putting the answer where the question mark was. */
function factText(parts, answer) {
	if (!Number.isFinite(answer)) return "";
	return parts.some((p) => p.includes("?")) ? parts.map((p) => p.replace("?", String(answer))).join(" ") : `${parts.join(" ")} = ${answer}`;
}
/** How a foe looks: a zone monster, the zone's big one, or a trainer. */
function looks(foe, zoneId, level) {
	if (foe.id.startsWith("boss-")) {
		const b = ALL_BOSSES[Number(foe.id.slice(5))];
		return {
			emoji: b?.emoji ?? "👹",
			art: b ? bossArt(b.name) : void 0,
			colour: "#c04fd8",
			line: b?.blurb ?? "You and whose class?",
			ouch: "Noooo! Beaten by a whole class!"
		};
	}
	if (foe.id.startsWith("trainer-")) {
		const t = trainerFor(level);
		return {
			emoji: t?.emoji ?? "🏋️",
			art: t ? trainerArt(t.to) : void 0,
			colour: t?.colour ?? "#888",
			line: t?.line ?? "Fight me!",
			ouch: t?.beaten ?? "Well done!"
		};
	}
	const zone = zoneById(zoneId);
	const mon = zone ? [...zone.monsters, zone.big].find((m) => m.id === foe.id) : void 0;
	return {
		emoji: mon?.emoji ?? "👾",
		art: mon ? monsterArt(mon.id) : void 0,
		colour: mon?.colour ?? "#888",
		line: mon?.line ?? "Grrr!",
		ouch: mon?.ouch ?? "Ouch!"
	};
}
function Hearts({ n, of, full = "❤️", label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "bq-hearts",
		"aria-label": `${label ?? ""}${n} of ${of} hearts`,
		children: Array.from({ length: of }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"aria-hidden": "true",
			children: i < n ? full : "🤍"
		}, i))
	});
}
/** The order the blows land before a question: the monster swings back after every second smash (any left over at the end). */
function blowOrder(smashes, swings) {
	const out = [];
	let left = swings;
	for (let i = 0; i < smashes; i++) {
		out.push("smash");
		if (left > 0 && i % 2 === 1) {
			out.push("swing");
			left -= 1;
		}
	}
	while (left-- > 0) out.push("swing");
	return out;
}
var AUTO_FIRST_MS = 1e3;
var AUTO_STEP_MS = 900;
/** Comic words for each smash, taking turns. */
var POWS = [
	"POW!",
	"BONK!",
	"WHAM!",
	"SPLAT!",
	"BOING!",
	"THWACK!",
	"KAPOW!",
	"SPLODGE!"
];
/** A comic starburst: the spiky shape behind a smash word. */
function Burst({ word, tone, big }) {
	const pts = Array.from({ length: 24 }, (_, i) => {
		const a = Math.PI * 2 * i / 24;
		const r = i % 2 ? 30 : 50;
		return `${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`;
	}).join(" ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `bq-burst bq-burst--${tone}${big ? " bq-burst--big" : ""}`,
		"aria-hidden": "true",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
			viewBox: "0 0 100 100",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: pts })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: word })]
	});
}
/** The full-window stage every fight screen sits on: the zone's painting edge to edge, with the fight's top bar. */
function Stage({ label, bg, top, fx, className, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `bq-stage${fx ? ` bq-stage--${fx}` : ""}${className ? ` ${className}` : ""}`,
		"aria-label": label,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bq-stage__bg",
				style: { background: bg },
				"aria-hidden": "true"
			}),
			top,
			children
		]
	});
}
function Fight({ backend, progress, start, onDone }) {
	const [view, setView] = (0, import_react.useState)(start);
	const [asking, setAsking] = (0, import_react.useState)(null);
	const [pause, setPause] = (0, import_react.useState)(null);
	const [lastBlow, setLastBlow] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const pending = (0, import_react.useRef)(null);
	const [played, setPlayed] = (0, import_react.useState)({
		slot: -1,
		n: 0
	});
	useEnterGoes();
	(0, import_react.useEffect)(() => {
		document.querySelector(".bq-layer")?.scrollTo?.(0, 0);
	}, [pause?.kind]);
	const adv = view.adventure;
	const r = replay(adv, view.marks);
	const slotNow = view.marks.length;
	const moment = momentFor(adv, slotNow, r.foe, r.fightQuestions);
	const autosNow = moment.autos;
	const swingsNow = monsterSwings(r.hearts, moment, r.calm > 0, r.foe?.quirk === "sleepy" && r.fightQuestions === 0);
	const stepsNow = autosNow + swingsNow;
	const stepShown = played.slot === slotNow ? played.n : 0;
	const ready = stepsNow === 0 || stepShown > stepsNow;
	const kinds = blowOrder(autosNow, swingsNow);
	const shownKinds = kinds.slice(0, stepShown);
	const swingsShown = shownKinds.filter((k) => k === "swing").length;
	const smashesShown = shownKinds.length - swingsShown;
	const swingingNow = !ready && kinds[stepShown - 1] === "swing";
	(0, import_react.useEffect)(() => {
		if (pause || ready) return;
		const t = setTimeout(() => setPlayed({
			slot: slotNow,
			n: stepShown + 1
		}), stepShown === 0 ? AUTO_FIRST_MS : AUTO_STEP_MS);
		return () => clearTimeout(t);
	}, [
		slotNow,
		stepShown,
		pause,
		ready
	]);
	const cls = adv.start.cls;
	const hero = progress.hero ?? {
		cls,
		look: "girl"
	};
	const ci = CLASS_INFO[cls];
	const zone = zoneById(adv.quest.zone);
	const quest = questWords(adv.quest);
	const firstTime = progress.stats.adventures === 0;
	const tip = (line) => firstTime ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Granny, {
		line,
		className: "bq-granny--tip"
	}) : null;
	const { soundOn } = useSound();
	const foeNow = r.foe;
	const foeCue = {
		foe: foeNow?.name,
		big: foeNow?.big || foeNow?.id.startsWith("trainer-")
	};
	(0, import_react.useEffect)(() => {
		if (!soundOn || pause || !foeNow || r.phase === "done") return;
		playBq("appear", foeCue);
	}, [
		foeNow?.id,
		r.fight,
		pause?.kind,
		soundOn
	]);
	(0, import_react.useEffect)(() => {
		if (!soundOn || !pause) return;
		if (pause.kind === "trainer") {
			playBq("trainer", foeCue);
			return;
		}
		if (pause.kind === "event") {
			playBq("chest");
			return;
		}
		const b = pause.blow;
		const big = pause.foe.big || pause.foe.id.startsWith("trainer-");
		if (b.right) playBq(b.special ? "special" : b.boost >= 10 ? "mega" : "big", {
			hero: cls,
			times: b.boost
		});
		else playBq("ouch", {
			foe: pause.foe.name,
			big: pause.foe.big
		});
		const t = setTimeout(() => playBq(b.ended === "won" ? big ? "win-big" : "win" : "lose"), 450);
		return () => clearTimeout(t);
	}, [pause, soundOn]);
	const finish = async () => {
		setSaving(true);
		setError(null);
		try {
			await onDone(view);
		} catch (e) {
			setError(e instanceof Error ? e.message : "That couldn’t be saved. Try again.");
			setSaving(false);
		}
	};
	const fightDots = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
		className: "bq-dots",
		"aria-label": `Fight ${Math.min(r.fight + 1, adv.foes.length)} of ${adv.foes.length}`,
		children: [adv.foes.map((f, i) => {
			const res = r.results.filter((x) => !x.trainer)[i];
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
				className: res ? `bq-dots--${res.outcome}` : i === r.fight && r.phase === "fight" ? "bq-dots--now" : "",
				children: f.big ? "★" : i + 1
			}, i);
		}), r.trainerMet && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
			className: r.phase === "trainer" ? "bq-dots--now" : r.trainerWon ? "bq-dots--won" : "bq-dots--bonked",
			children: "🏋️"
		})]
	});
	const header = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bq-fight__top",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "bq-fight__where",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: zone?.name }),
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: quest.title })
			]
		}), fightDots]
	});
	const zonePic = zone && zoneBigArt(zone.id);
	const bg = zonePic ? `center bottom / cover no-repeat url(${zonePic})` : zone ? `linear-gradient(${zone.sky[0]}, ${zone.sky[1]} 62%, ${zone.ground} 62%)` : void 0;
	const heroPic = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroFigure, {
		cls,
		look: hero.look,
		level: adv.start.level,
		hat: progress.hat,
		pet: progress.pet,
		glow: heroGlow(progress)
	});
	const dancingPic = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroFigure, {
		cls,
		look: hero.look,
		level: adv.start.level,
		hat: progress.hat,
		pet: progress.pet,
		glow: heroGlow(progress),
		dance: progress.dance
	});
	if (pause?.kind === "ended") {
		const look = looks(pause.foe, adv.quest.zone, adv.start.level);
		const won = pause.blow.ended === "won";
		const trainer = pause.foe.id.startsWith("trainer-");
		const wander = !trainer && adv.event?.after === pause.index;
		const next = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "bq-btn bq-btn--big bq-btn--go",
			onClick: () => setPause(wander ? { kind: "event" } : r.phase === "trainer" && !trainer ? { kind: "trainer" } : null),
			children: r.phase === "done" ? "Finish the adventure" : r.phase === "trainer" && !trainer ? "Something’s coming…" : "Next fight!"
		});
		return won ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Stage, {
			label: "Fight over",
			bg,
			top: header,
			className: "bq-victory",
			fx: "flash",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "bq-rays",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "bq-victory__confetti",
					"aria-hidden": "true",
					children: [
						"⭐",
						"🎉",
						"✨",
						"💥",
						"🌟",
						"🎊",
						"⭐",
						"✨",
						"🎉",
						"🌟"
					].map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						style: { "--i": i },
						children: c
					}, i))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "bq-victory__banner",
					children: "VICTORY!"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bq-victory__scene",
					"aria-hidden": "true",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "bq-fighter__body bq-victory__hero",
						children: dancingPic
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "bq-fighter__body bq-victory__foe",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
							src: look.art,
							emoji: look.emoji
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bq-panel bq-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "bq-h2",
							children: [
								"You smashed ",
								pause.foe.name,
								"!"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "bq-speech",
							children: [
								pause.foe.name,
								": “",
								look.ouch,
								"”"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "bq-victory__loot",
							children: [
								!trainer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "bq-pop",
									style: { animationDelay: "0.5s" },
									children: [
										"✨ ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["+", xp(STARS.win)] }),
										" XP"
									]
								}),
								!trainer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "bq-pop",
									style: { animationDelay: "0.7s" },
									children: [
										"🏷️ ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["+", 1 + (pause.foe.golden ? SURPRISES.goldenStickers : 0) + (pause.foe.quirk === "thief" ? SURPRISES.thiefStickers : 0)] }),
										" stickers",
										pause.foe.golden ? " (golden!)" : ""
									]
								}),
								pause.foe.golden && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "bq-pop",
									style: { animationDelay: "0.8s" },
									children: [
										"📖 ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Gold page" }),
										" in your Monster Book!"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "bq-pop",
									style: { animationDelay: "0.9s" },
									children: [
										"❤️ ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: pause.blow.hearts }),
										" of ",
										startHearts(adv, trainer),
										" hearts left"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "bq-pop",
									style: { animationDelay: "1.1s" },
									children: [
										"🪙 ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: ["+", trainer ? POINTS.trainer : POINTS.fightWon] }),
										" hub points"
									]
								})
							]
						}),
						r.results.filter((x) => x.outcome === "won").length === 1 && tip(GRANNY.tipWon),
						next
					]
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Stage, {
			label: "Fight over",
			bg,
			top: header,
			className: "bq-lost",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bq-solo",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "bq-fighter__body bq-lost__foe",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
						src: look.art,
						emoji: look.emoji
					})
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bq-panel bq-center bq-pop",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "bq-h2",
						children: [
							"Smashed! ",
							pause.foe.name,
							" wins this one."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Nothing lost, hero. Dust yourself off!" }),
					!trainer && (pause.foe.quirk === "thief" && !adv.gentle ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "bq-big-line",
						children: [
							"✨ +",
							xp(STARS.bonked),
							" XP · 🦹 It pinched your sticker!"
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "bq-big-line",
						children: [
							"✨ +",
							xp(STARS.bonked),
							" XP · 🏷️ +",
							1,
							" sticker"
						]
					})),
					r.results.filter((x) => x.outcome !== "won").length === 1 && tip(GRANNY.tipLost),
					next
				]
			})]
		});
	}
	if (pause?.kind === "event" && adv.event) {
		const w = WANDERS[adv.event.kind];
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Stage, {
			label: w.title,
			bg,
			top: header,
			className: "bq-wander",
			fx: "flash",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "bq-rays bq-rays--slow",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "bq-solo",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "bq-fighter__body bq-wander__pic",
						children: w.emoji
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bq-panel bq-center bq-pop",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "bq-h2 bq-h2--shout",
							children: w.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "bq-speech",
							children: w.line
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "bq-big-line",
							children: ["🎁 ", w.gift]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "bq-btn bq-btn--big bq-btn--go",
							onClick: () => setPause(r.phase === "trainer" ? { kind: "trainer" } : null),
							children: r.phase === "done" ? "Finish the adventure" : r.phase === "trainer" ? "Something’s coming…" : "Next fight!"
						})
					]
				})
			]
		});
	}
	if (pause?.kind === "trainer" && r.foe) {
		const look = looks(r.foe, adv.quest.zone, adv.start.level);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Stage, {
			label: "Your trainer",
			bg,
			top: header,
			className: "bq-trainer",
			fx: "flash",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "bq-rays bq-rays--slow",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bq-versus",
					"aria-hidden": "true",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "bq-fighter__body bq-versus__hero",
							children: heroPic
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "bq-versus__vs",
							children: "VS"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "bq-fighter__body bq-versus__foe",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
								src: look.art,
								emoji: look.emoji
							})
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bq-panel bq-center bq-pop",
					children: [
						r.questDone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "bq-big-line",
							children: [
								"✅ Quest done! +",
								xp(STARS.quest),
								" XP"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Granny, {
							line: GRANNY.trainerHere,
							className: "bq-granny--tip"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "bq-h2",
							children: r.foe.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "bq-speech",
							children: [
								"“",
								look.line,
								"”"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Beat them to reach level ",
							adv.start.level + 1,
							". You have ",
							r.maxHearts,
							" hearts this time."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "bq-btn bq-btn--big bq-btn--go",
							onClick: () => setPause(null),
							children: "Fight!"
						})
					]
				})
			]
		});
	}
	if (r.phase === "done") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Stage, {
		label: "Adventure over",
		bg,
		top: header,
		className: "bq-done",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bq-rays bq-rays--gold",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bq-solo",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "bq-fighter__body bq-done__chest",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
						src: chestArt(false),
						emoji: "🧰"
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bq-panel bq-center bq-pop",
				children: [
					r.questDone && !r.trainerMet && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "bq-big-line",
						children: [
							"✅ Quest done! +",
							xp(STARS.quest),
							" XP"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "bq-h2 bq-h2--shout",
						children: "Adventure over!"
					}),
					tip(GRANNY.tipChest),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "bq-btn bq-btn--big bq-btn--go",
						disabled: saving,
						onClick: () => void finish(),
						children: saving ? "Saving…" : "Open the chest!"
					}),
					error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "bq-note",
						role: "alert",
						children: error
					})
				]
			})
		]
	});
	const foe = r.foe;
	const look = looks(foe, adv.quest.zone, adv.start.level);
	const blow = lastBlow && !lastBlow.ended && r.blows.at(-1)?.slot === lastBlow.slot ? lastBlow : null;
	const q = view.question;
	const autoHit = autoSmash(adv.start.power, r.foeHp, moment);
	const landedBy = (n) => moment.autos ? Math.floor(autoHit * Math.min(n, moment.autos) / moment.autos) : 0;
	const smashing = !ready && stepShown >= 1 && !swingingNow;
	const thisSmash = smashing ? landedBy(smashesShown) - landedBy(smashesShown - 1) : 0;
	const heartsNow = r.hearts - (ready ? swingsNow : swingsShown);
	const hpNow = r.foeHp - (ready ? autoHit : landedBy(smashesShown));
	const boost = BOOSTS.find((b) => b.times === moment.boost);
	const answerShown = !!blow && stepShown === 0;
	const hitByAnswer = answerShown && blow.right;
	const ouchByAnswer = answerShown && blow.ouch;
	const heroHurt = ouchByAnswer || swingingNow;
	const foeHurt = hitByAnswer || thisSmash > 0;
	const fx = hitByAnswer ? blow.boost >= 10 || blow.special ? "mega" : "big" : thisSmash > 0 ? "hit" : heroHurt ? "ouch" : answerShown ? "miss" : void 0;
	const fxKey = `${slotNow}-${stepShown}-${blow?.slot ?? "x"}`;
	const answer = async (value, ms) => {
		if (!q || !asking) throw new Error("No question");
		try {
			const a = await backend.answer(view.seed, q.slot, value, ms, asking.special);
			pending.current = a;
			return {
				correct: a.correct,
				fact: factText(q.parts, a.answer),
				boxBefore: 0,
				boxAfter: 0,
				answer: a.answer,
				...a.correct ? { reward: "SMASH!" } : {}
			};
		} catch (e) {
			setError(e instanceof Error ? e.message : "That couldn’t be marked. Try again.");
			setAsking(null);
			throw e;
		}
	};
	const landed = () => {
		const a = pending.current;
		pending.current = null;
		setAsking(null);
		if (!a) return;
		const next = {
			...view,
			marks: a.marks,
			question: a.question
		};
		const b = replay(adv, a.marks).blows.at(-1) ?? null;
		setView(next);
		setLastBlow(b);
		if (b?.ended) setPause({
			kind: "ended",
			blow: b,
			foe,
			index: r.fight
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FightStage, {
		fx,
		fxKey,
		cue: {
			hero: cls,
			foe: foe.name,
			big: foe.big,
			times: hitByAnswer ? blow.boost : moment.boost,
			special: hitByAnswer && blow.special,
			swing: swingingNow,
			back: hitByAnswer && blow.ouch
		},
		label: `Fight: ${foe.name}`,
		bg,
		header,
		splash: ready && q ? `${slotNow}` : null,
		boostTimes: moment.boost,
		after: asking && q && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
			question: shown(q),
			title: asking.special ? `${ci.move.name}! ×${moment.boost}` : boost?.name ?? "Smash it!",
			note: asking.special ? ci.move.does : `Right: a ×${moment.boost} smash. Wrong: no smash, and it smashes you back hard!`,
			spot: "Smash Quest",
			onSubmit: answer,
			onDone: landed
		}),
		children: [
			ready && q && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `bq-splash bq-splash--x${moment.boost}`,
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["⚡ ", boost?.name ?? "SMASH TIME!"] })
			}, `splash-${slotNow}`),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bq-arena",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `bq-fighter bq-fighter--hero${heroHurt ? " bq-shake" : ""}${smashing ? " bq-lunge" : ""}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bq-plate",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: ci.names[hero.look] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hearts, {
									n: heartsNow,
									of: r.maxHearts
								}),
								r.calm > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "bq-tag",
									children: ["🧶 Tied up for ", r.calm]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "bq-fighter__body",
							"aria-hidden": "true",
							children: heroPic
						}),
						heroHurt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Burst, {
							word: "OUCH!",
							tone: "ouch"
						}),
						heroHurt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "bq-dmg bq-dmg--ouch",
							"aria-hidden": "true",
							children: [
								"−",
								ouchByAnswer ? blow.hurt ?? 2 : 1,
								" ❤️"
							]
						})
					]
				}, `h${fxKey}`), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `bq-fighter bq-fighter--foe${foe.big ? " bq-fighter--big" : ""}${foe.golden ? " bq-fighter--golden" : ""}${foeHurt ? " bq-wobble" : ""}${swingingNow ? " bq-lunge bq-lunge--back" : ""}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bq-plate",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: foe.golden ? `✨ Golden ${foe.name}` : foe.name }),
								foe.quirk && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "bq-tag",
									title: QUIRKS[foe.quirk].does,
									children: [
										QUIRKS[foe.quirk].emoji,
										" ",
										QUIRKS[foe.quirk].name,
										foe.quirk === "armoured" && !r.armour ? " (armour off!)" : ""
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hearts, {
									n: Math.ceil(10 * hpNow / foe.hp),
									of: 10,
									full: "💜",
									label: `${foe.name}’s health: `
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "bq-fighter__body",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pic, {
								src: look.art,
								emoji: look.emoji
							})
						}),
						!blow && !ready && stepShown === 0 && r.foeHp === foe.hp && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "bq-bubble",
							children: [
								"“",
								look.line,
								"”",
								foe.quirk && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
									QUIRKS[foe.quirk].emoji,
									" ",
									QUIRKS[foe.quirk].does
								] })] })
							]
						}),
						thisSmash > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Burst, {
							word: POWS[(slotNow * 3 + stepShown) % POWS.length],
							tone: "hit"
						}),
						thisSmash > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "bq-dmg",
							"aria-hidden": "true",
							children: ["−", thisSmash]
						}),
						hitByAnswer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Burst, {
							word: blow.special ? ci.move.name.toUpperCase() + "!" : `×${blow.boost} SMASH!`,
							tone: blow.boost >= 10 || blow.special ? "mega" : "hit",
							big: true
						}),
						hitByAnswer && blow.hit > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "bq-dmg bq-dmg--big",
							"aria-hidden": "true",
							children: ["−", blow.hit]
						}),
						answerShown && !blow.right && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Burst, {
							word: "MISS!",
							tone: "ouch"
						})
					]
				}, `f${fxKey}`)]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bq-panel",
				children: [
					answerShown && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: `bq-blow-line${blow.right ? "" : " bq-smash-line--ouch"}`,
						"aria-live": "polite",
						children: blow.right ? `${blow.special ? `${ci.move.name}! ×${blow.boost} MEGA SMASH!` : `SMASH! ×${blow.boost} damage!`}${blow.cracked ? ` CLANG! Its armour flies off! Smash it again!` : blow.ouch ? ` …but ${foe.name} is still standing and smashes back!` : ""}` : blow.ouch ? "Missed… and it smashed you back!" : "Missed… but it couldn’t smash you back!"
					}),
					smashing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "bq-smash-line",
						"aria-live": "polite",
						children: [
							"💥 ",
							ci.names[hero.look],
							" smashes! ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								smashesShown,
								" of ",
								moment.autos
							] })
						]
					}),
					swingingNow && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "bq-smash-line bq-smash-line--ouch",
						"aria-live": "polite",
						children: [
							"👊 ",
							foe.name,
							" smashes back!"
						]
					}),
					!answerShown && !smashing && !swingingNow && !ready && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "bq-smash-line",
						children: "Get ready…"
					}),
					ready && q && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `bq-boost bq-pop bq-boost--x${moment.boost}`,
						role: "status",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "bq-boost__name",
								children: ["⚡ ", boost?.name ?? "SMASH TIME!"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "bq-boost__what",
								children: [
									"Answer right to smash for ×",
									moment.boost,
									" damage!",
									moment.boost >= 10 ? " That’s ABSURD!" : ""
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bq-actions",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "bq-btn bq-btn--big bq-btn--go",
									disabled: !!asking,
									onClick: () => setAsking({ special: false }),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "💥"
									}), " Answer it!"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "bq-btn bq-btn--special",
									style: { "--bq-c": ci.colour },
									disabled: !!asking || r.specialUsed,
									onClick: () => setAsking({ special: true }),
									title: ci.move.does,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											children: "✨"
										}),
										" ",
										ci.move.name,
										r.specialUsed ? " (used)" : ""
									]
								})]
							}),
							firstTime && slotNow === 0 && tip(GRANNY.tipSmash) || firstTime && slotNow === 1 && !r.specialUsed && tip(GRANNY.tipSpecial) || /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "bq-hint",
								children: r.specialUsed ? "Special move used this fight." : `${ci.move.name}: ${ci.move.does} Once a fight.`
							})
						]
					}),
					error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "bq-note",
						role: "alert",
						children: error
					})
				]
			})
		]
	});
}
/** The fight's stage, with a flash and a screen shake on every smash and a sound to go with it (sfx.ts). */
function FightStage({ fx, fxKey, cue, label, bg, header, splash, boostTimes, after, children }) {
	const { soundOn } = useSound();
	(0, import_react.useEffect)(() => {
		if (!soundOn || !fx) return;
		if (fx === "hit") playBq("smash", cue);
		else if (fx === "big") playBq("big", cue);
		else if (fx === "mega") playBq(cue.special ? "special" : "mega", cue);
		else if (fx === "ouch") playBq(cue.swing ? "swing" : "ouch", cue);
		else if (fx === "miss") playBq("miss", cue);
		if (cue.back) {
			const t = setTimeout(() => playBq("swing", cue), 450);
			return () => clearTimeout(t);
		}
	}, [
		fxKey,
		fx,
		soundOn
	]);
	(0, import_react.useEffect)(() => {
		if (soundOn && splash !== null) playBq("boost", { times: boostTimes });
	}, [
		splash,
		boostTimes,
		soundOn
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Stage, {
		label,
		bg,
		top: header,
		className: splash !== null && boostTimes >= 10 ? "bq-stage--absurd" : void 0,
		children: [
			fx && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `bq-flash bq-flash--${fx}`,
				"aria-hidden": "true"
			}, `flash-${fxKey}`),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `bq-world${fx ? ` bq-world--${fx}` : ""}`,
				children
			}, `world-${fxKey}`),
			after
		]
	});
}
//#endregion
//#region src/games/bonkers/HubButtons.tsx
/**
* Smash Quest covers the whole window, over the hub's bar, so the way back to the hub, Bella's speaker (she reads Granny
* Jetpack aloud), the music switch (once the game has music) and the sound switch sit in its top bar.
*/
function HubButtons() {
	const { soundOn, setSoundOn } = useSound();
	const voice = useReadAloud({ defaultOn: true });
	const voiceOn = voice.on && soundOn;
	const music = useMusicSettings();
	const hasMusic = !!trackUrl("game-bonkers");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "bq-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "bq-btn bq-btn--ghost",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), " Hub"]
			}),
			voice.available && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: `bq-btn bq-btn--ghost${voiceOn ? "" : " bq-btn--dim"}`,
				"aria-pressed": voice.on,
				"aria-label": "Read aloud",
				onClick: () => voice.setOn(!voice.on),
				title: !soundOn ? "Read aloud: turn the sound on to hear it" : voice.on ? "Read aloud is on: click to stop" : "Read aloud is off: click to turn on",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "🗣️"
				})
			}),
			hasMusic && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: `bq-btn bq-btn--ghost${music.on ? "" : " bq-btn--dim"}`,
				"aria-pressed": music.on,
				"aria-label": "Music",
				onClick: () => setMusic(music.on ? { on: false } : {
					on: true,
					volume: music.volume > 0 ? music.volume : .35
				}),
				title: music.on ? "Music is on: click to stop it" : "Music is off: click to turn it on",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "🎵"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "bq-btn bq-btn--ghost",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "bq-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "bq-btn bq-btn--ghost" })
		]
	});
}
//#endregion
//#region src/games/bonkers/BonkersGame.tsx
/**
* Smash Quest's screens (docs/BONKERS-PLAN.md), on any backend: the school's server (BonkersPlay) or the preview's
* trial in the browser. The path is fixed, like a Sky Isles turn: home > pick 1 of 2 quests > the fights > the
* trainer (when the star bar is full) > the chest > back home. Drawn stand-ins (emoji) until the paintings (B.6).
*/
/** Reloads the page, once for each adventure (never a loop). False when it already did. */
function reloadOnce(seed) {
	const key = `bq-reloaded-${seed}`;
	try {
		if (sessionStorage.getItem(key)) return false;
		sessionStorage.setItem(key, "1");
	} catch {
		return false;
	}
	window.location.reload();
	return true;
}
var words = (e) => e instanceof BonkersError || e instanceof Error ? e.message : "Something went wrong. Please try again soon.";
function BonkersGame({ backend, extra }) {
	const [view, setView] = (0, import_react.useState)({ at: "loading" });
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [note, setNote] = (0, import_react.useState)(null);
	const { soundOn } = useSound();
	const sfx = (...a) => {
		if (soundOn) playBq(...a);
	};
	const track = view.at === "fight" ? view.current.adventure.quest.kind === "boss" ? "game-bonkers-boss" : "game-bonkers-fight" : "game-bonkers";
	useMusic(track, true);
	const load = (0, import_react.useCallback)(async () => {
		setView({ at: "loading" });
		try {
			const loaded = await backend.load();
			if (loaded.current) setView({
				at: "fight",
				loaded,
				current: loaded.current
			});
			else setView({
				at: loaded.progress.hero ? "inn" : "hero",
				loaded
			});
		} catch (e) {
			setView({
				at: "error",
				message: words(e)
			});
		}
	}, [backend]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	(0, import_react.useEffect)(() => {
		document.querySelector(".bq-layer")?.scrollTo?.(0, 0);
	}, [view.at]);
	const pickHero = async (loaded, cls, look) => {
		setBusy(true);
		try {
			const progress = await backend.hero(cls, look);
			sfx("pick");
			setView({
				at: "inn",
				loaded: {
					...loaded,
					progress
				}
			});
		} catch (e) {
			setNote(words(e));
		} finally {
			setBusy(false);
		}
	};
	const shopping = async (loaded, act, sound) => {
		setBusy(true);
		setNote(null);
		try {
			const progress = await act();
			sfx(sound);
			setView({
				at: "shop",
				loaded: {
					...loaded,
					progress
				}
			});
		} catch (e) {
			setNote(words(e));
		} finally {
			setBusy(false);
		}
	};
	const buy = (loaded, id) => shopping(loaded, () => backend.buy(id), "buy");
	const wear = (loaded, kind, id) => shopping(loaded, () => backend.wear(kind, id), "wear");
	const startQuest = async (loaded, quest) => {
		setBusy(true);
		setNote(null);
		try {
			const r = await backend.start(quest);
			const next = {
				...loaded,
				...r.progress ? { progress: r.progress } : {},
				...r.waiting !== void 0 ? { waiting: r.waiting } : {}
			};
			setView({
				at: "fight",
				loaded: next,
				current: r.current
			});
		} catch (e) {
			if (e instanceof BonkersError && e.code === "stale") {
				load();
				return;
			}
			setNote(words(e));
		} finally {
			setBusy(false);
		}
	};
	const finish = async (loaded, current) => {
		try {
			const result = await backend.finish(current.seed);
			setView({
				at: "results",
				loaded,
				before: loaded.progress,
				result,
				current
			});
		} catch (e) {
			if (e instanceof BonkersError && e.code === "ended") {
				load();
				return;
			}
			if (e instanceof BonkersError && e.code === "not-done" && reloadOnce(current.seed)) return;
			throw e;
		}
	};
	const backToInn = (loaded, result) => setView({
		at: "inn",
		loaded: {
			...loaded,
			progress: result.progress,
			waiting: result.waiting,
			quests: result.quests,
			current: null,
			boss: result.boss ?? loaded.boss
		}
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bq-layer",
		"data-testid": "bonkers",
		onPointerDown: (e) => {
			if (e.target.closest?.(".bq-btn:not(:disabled), .bq-quest:not(:disabled)")) sfx("tap");
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "bq-top",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "bq-title",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "🥄"
				}), " Smash Quest"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "bq-main",
			children: [
				view.at === "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "bq-loading",
					role: "status",
					children: "Polishing the rolling pins…"
				}),
				view.at === "error" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bq-card bq-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: view.message }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "bq-btn",
						onClick: () => void load(),
						children: "Try again"
					})]
				}),
				(view.at === "inn" || view.at === "hero") && !view.loaded.enabled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "bq-card bq-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Smash Quest isn’t switched on for your class yet." })
				}),
				view.at === "hero" && view.loaded.enabled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroPick, {
					busy,
					hero: view.loaded.progress.hero,
					onPick: (cls, look) => void pickHero(view.loaded, cls, look)
				}),
				view.at === "inn" && view.loaded.enabled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inn, {
					loaded: view.loaded,
					busy,
					note,
					onQuest: (id) => void startQuest(view.loaded, id),
					onChangeLook: () => setView({
						at: "hero",
						loaded: view.loaded
					}),
					onShop: () => {
						setNote(null);
						setView({
							at: "shop",
							loaded: view.loaded
						});
					},
					onBook: () => setView({
						at: "book",
						loaded: view.loaded
					})
				}),
				view.at === "shop" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shop, {
					progress: view.loaded.progress,
					busy,
					note,
					onBuy: (id) => void buy(view.loaded, id),
					onWear: (k, id) => void wear(view.loaded, k, id),
					onHome: () => {
						setNote(null);
						setView({
							at: "inn",
							loaded: view.loaded
						});
					}
				}),
				view.at === "book" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MonsterBook, {
					progress: view.loaded.progress,
					onHome: () => setView({
						at: "inn",
						loaded: view.loaded
					})
				}),
				view.at === "fight" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fight, {
					backend,
					progress: view.loaded.progress,
					start: view.current,
					onDone: (current) => finish(view.loaded, current)
				}),
				view.at === "results" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Results, {
					before: view.before,
					result: view.result,
					current: view.current,
					onInn: () => backToInn(view.loaded, view.result),
					offline: backend.offline
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: ["bonkers"],
					watch: view.at === "results" ? view.result : null,
					off: backend.offline
				}),
				extra?.({ reload: () => void load() })
			]
		})]
	});
}
//#endregion
//#region src/games/bonkers/BonkersPlay.tsx
/**
* Smash Quest in the hub, on the school's `bonkers` server function (./data.ts). The preview plays the same screens on
* the browser-only trial backend instead.
*/
function BonkersPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BonkersGame, { backend: liveBonkers });
}
//#endregion
export { BonkersPlay };

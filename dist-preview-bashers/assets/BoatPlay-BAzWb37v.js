import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { gd as MOMENT_TITLE, hd as MOMENT_LINE, md as BoatError, pd as liveBoat } from "./registry-CrLE76EO.js";
import { t as sharedAudio } from "./audio-ZrG5zczU.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { t as MusicButton } from "./GameMusic-D725CURl.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { t as boat_default } from "./boat-BF2c5y4T.js";
//#region src/games/boat/art/looks/dots.webp?url
var dots_default = new URL("dots-ELWh8AxU.webp", import.meta.url).href;
//#endregion
//#region src/games/boat/art/looks/dragon.webp?url
var dragon_default = new URL("dragon-BHqydFq1.webp", import.meta.url).href;
//#endregion
//#region src/games/boat/art/looks/gold.webp?url
var gold_default = new URL("gold-Dg_zmSZa.webp", import.meta.url).href;
//#endregion
//#region src/games/boat/art/looks/leaf.webp?url
var leaf_default = new URL("leaf-C9vrQtoZ.webp", import.meta.url).href;
//#endregion
//#region src/games/boat/art/looks/map.webp?url
var map_default = new URL("map-jyGt4ZVx.webp", import.meta.url).href;
//#endregion
//#region src/games/boat/art/looks/newspaper.webp?url
var newspaper_default = new URL("newspaper-CbhYqusA.webp", import.meta.url).href;
//#endregion
//#region src/games/boat/art/looks/plain.webp?url
var plain_default = new URL("plain-DWUlBX_b.webp", import.meta.url).href;
//#endregion
//#region src/games/boat/art/looks/rainbow.webp?url
var rainbow_default = new URL("rainbow-Cg6PBF93.webp", import.meta.url).href;
//#endregion
//#region src/games/boat/art/looks/sky.webp?url
var sky_default = new URL("sky-Dw-y3bHU.webp", import.meta.url).href;
//#endregion
//#region src/games/boat/art/looks/stars.webp?url
var stars_default = new URL("stars-8PsYnNnA.webp", import.meta.url).href;
//#endregion
//#region src/games/boat/art/looks/sunset.webp?url
var sunset_default = new URL("sunset-BEFpbhiu.webp", import.meta.url).href;
//#endregion
//#region src/games/boat/words.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Every fixed line Paper Boat shows and Bella can say (docs/BOAT-PLAN.md): the welcome guide, the voyage lines and
* How to play (its numbers read from shared/boat/config.ts). The screens use these words and voiceLines.ts builds the
* clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here
* (the question pop-up has its own Hear it).
*/
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/boat/";
/** The welcome guide, one card at a time (first go, and again from How to play). */
var GUIDE = [
	{
		title: "Welcome to Paper Boat!",
		say: "Welcome to Paper Boat! Sail your little paper boat down a rainy street at night."
	},
	{
		title: "Steer",
		say: "Drag your finger, move the mouse, or use the arrow keys to steer left and right."
	},
	{
		title: "Lanterns and bumps",
		say: "Catch the glowing lanterns. Dodge leaves, bottle caps, drains and whirlpools. Three bumps and your boat sinks."
	},
	{
		title: "Voyages and storms",
		say: "Sail a voyage to the harbour for lanterns and stars. A new voyage opens each day. The Storm run never ends, and it gives pearls."
	},
	{
		title: "Maths moments",
		say: "Sinking? Answer a maths question to bail out. At a lock gate, answer for a reward. Spend lanterns on boats, and pearls on flags and wakes, in the Boat Shed."
	}
];
var GUIDE_DONE = "Set sail!";
var SAY_VISIT_DONE = "Maths set done! Well done.";
/** The maths set line beside the buttons (a "voyage" on the server and the teacher's pages). */
var visitLine = (answered) => `Maths: ${answered} of 5`;
var visitDone = (points) => `Maths set done! +${points} points`;
var HOW_TO_PLAY = [
	"Drag on a screen, move the mouse, or use the arrow keys or A and D to steer the boat left and right.",
	"Catch lanterns and fireflies for points. Lanterns in a row score more.",
	"Leaves, bottle caps, drain grates and whirlpools soak the boat. Three bumps and it sinks.",
	"Voyages: sail to the harbour. Win a star for getting there, one for catching half the lanterns, and one for 1 bump or none.",
	"A new voyage opens each day once you reach the harbour of the newest one. The water is the same every try.",
	"A voyage pays its lanterns the first time. After that, only lanterns past your best, and new stars, earn more.",
	"The Storm run never ends, and the water gets faster the longer you sail. It gives pearls instead of lanterns.",
	"Sinking? Answer a maths question to bail out and keep sailing.",
	`At a lock gate, answer a maths question for 5 lanterns, or 5 pearls in a storm, and calmer water. The gate opens only on a right answer.`,
	`After a sail, try the bonus: a right answer gives double the lanterns or pearls from that sail.`,
	"In the Boat Shed, lanterns buy boats, and pearls buy flags and wakes. Every buy needs a right answer. A wrong answer keeps what you have.",
	`A maths set is 5 maths moments. Finish one for 2 points, plus 1 for each right answer.`
];
//#endregion
//#region src/games/boat/Goals.tsx
/**
* Paper Boat's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
* from the server's tallies (the same numbers the achievements are counted from). 
*/
var import_jsx_runtime = require_jsx_runtime();
/** The same goals as the migration (20261219063814_boat.sql: achievements and the trophy). */
var GOALS = [
	{
		emoji: "⛵",
		name: "First Voyage",
		how: "Finish your first maths set (answer 5 maths questions).",
		measure: "visits",
		goal: 1
	},
	{
		emoji: "🪣",
		name: "Bail Out",
		how: "When your boat sinks, answer right to bail out.",
		measure: "bail",
		goal: 1
	},
	{
		emoji: "🚪",
		name: "Lock Keeper",
		how: "Win the lock keeper's lanterns 5 times.",
		measure: "lock",
		goal: 5
	},
	{
		emoji: "🏮",
		name: "Lantern Bonus",
		how: "Win 10 lantern bonuses after a sail.",
		measure: "bonus",
		goal: 10
	},
	{
		emoji: "🎨",
		name: "Boat Builder",
		how: "Buy 5 boats in the Boat Shed.",
		measure: "shop",
		goal: 5
	},
	{
		emoji: "🛟",
		name: "Unsinkable",
		how: "Bail out 25 times.",
		measure: "bail",
		goal: 25
	},
	{
		emoji: "⚓",
		name: "Old Salt",
		how: "Finish 25 maths sets.",
		measure: "visits",
		goal: 25
	},
	{
		emoji: "🌧️",
		name: "Rainy Days",
		how: "Finish a maths set on 10 different days.",
		measure: "days",
		goal: 10
	},
	{
		emoji: "🏆",
		name: "Golden Boat Trophy",
		how: "Finish a maths set on 20 different days.",
		measure: "days",
		goal: 20,
		trophy: true
	}
];
function Goals({ load, onClose }) {
	const [tallies, setTallies] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let live = true;
		load().then((t) => {
			if (live) setTallies(t);
		}).catch(() => {});
		return () => {
			live = false;
		};
	}, [load]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pb-cover pb-cover--soft",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pb-card pb-goals",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "pb-goals-title",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "pb-goals-title",
					children: "Goals"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "pb-goals__sub",
					children: "Things to do in Paper Boat. Bailing out, lock gates, lantern bonuses and Boat Shed buys each need one maths answer."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "pb-goals__list",
					children: GOALS.map((g) => {
						const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
						const done = !!tallies && have >= g.goal;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: `pb-goal${done ? " pb-goal--done" : ""}${g.trophy ? " pb-goal--trophy" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "pb-goal__emoji",
									"aria-hidden": "true",
									children: done ? "✅" : g.emoji
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "pb-goal__words",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: g.name }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: g.how }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "pb-goal__bar",
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${have / g.goal * 100}%` } })
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "pb-goal__count",
									children: tallies ? `${have}/${g.goal}` : "…"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "pb-say",
									onClick: () => speak(`${g.name}. ${g.how}`, VOICE_FOLDER),
									"aria-label": `Hear: ${g.name}`,
									children: "🔈"
								})
							]
						}, g.name);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pb-card__btns",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "pb-hbtn pb-hbtn--main",
						onClick: onClose,
						autoFocus: true,
						children: "Close"
					})
				})
			]
		})
	});
}
//#endregion
//#region src/games/boat/HubButtons.tsx
/**
* Paper Boat fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to the
* hub, How to play and the sound switch sit on the game instead (top left; the score, lanterns and drops sit top right).
*/
function HubButtons({ onHelp, onGoals, onBack }) {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "pb-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "pb-hbtn",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pb-hbtn__word",
					children: "Hub"
				})]
			}),
			onBack && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "pb-hbtn",
				onClick: onBack,
				"aria-label": "Back to the harbour",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⚓"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pb-hbtn__word",
					"aria-hidden": "true",
					children: "Harbour"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "pb-hbtn",
				onClick: onGoals,
				"aria-label": "Goals",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "🏆"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pb-hbtn__word",
					"aria-hidden": "true",
					children: "Goals"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "pb-hbtn",
				onClick: onHelp,
				"aria-label": "How to play",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: "pb-hbtn__icon",
					children: "?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pb-hbtn__word",
					"aria-hidden": "true",
					children: "How to play"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "pb-hbtn",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pb-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MusicButton, { className: "pb-hbtn" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "pb-hbtn" })
		]
	});
}
//#endregion
//#region src/games/boat/river/levels.ts
var L = (n, name, length, speed, density, locks, grates, whirls) => ({
	n,
	name,
	length,
	speed,
	density,
	locks,
	grates,
	whirls,
	seed: 7919 * n + 104729
});
var LEVELS = [
	L(1, "Puddle Lane", 70, [1.1, 1.5], [0, .1], 0, false, false),
	L(2, "Gutter Run", 85, [1.2, 1.7], [.05, .2], 1, false, false),
	L(3, "Leafy Drain", 95, [1.3, 1.8], [.1, .3], 1, true, false),
	L(4, "Bus Stop Bend", 105, [1.3, 1.9], [.15, .35], 1, true, false),
	L(5, "Market Street", 115, [1.4, 2], [.2, .4], 1, true, false),
	L(6, "Bottle Cap Alley", 125, [1.4, 2.1], [.25, .5], 2, true, false),
	L(7, "Whirlpool Corner", 130, [1.5, 2.2], [.25, .5], 2, true, true),
	L(8, "Lamp Post Row", 140, [1.5, 2.3], [.3, .55], 2, true, true),
	L(9, "Firefly Park", 150, [1.6, 2.4], [.3, .6], 2, true, true),
	L(10, "Old Mill Canal", 160, [1.6, 2.5], [.35, .65], 3, true, true),
	L(11, "Grate Street", 170, [1.7, 2.6], [.4, .7], 3, true, true),
	L(12, "Storm Drain", 180, [1.8, 2.7], [.45, .75], 3, true, true),
	L(13, "Lighthouse Road", 190, [1.8, 2.8], [.5, .8], 3, true, true),
	L(14, "Thunder Bridge", 200, [1.9, 2.9], [.55, .85], 3, true, true),
	L(15, "Harbour Lights", 215, [2, 3], [.6, .9], 4, true, true)
];
/** Stars for reaching the harbour: 1 for getting there, 1 for catching half the lanterns, 1 for one bump or none. */
function starsFor(r) {
	return 1 + (r.spawned > 0 && r.caught >= Math.ceil(r.spawned * .5) ? 1 : 0) + (r.bumps <= 1 ? 1 : 0);
}
//#endregion
//#region src/games/boat/river/river.ts
/**
* Paper Boat's river: heybono's MIT Paper Boat (github.com/heybono/paper-boat, LICENSE-paper-boat.txt), its one-file game
* moved into a module. The water shader, the spawning, the steering, the scoring, the drawing and the made-in-code
* sounds are the original's, line for line where they could be. Changed for the hub (docs/BOAT-PLAN.md):
*   - no page of its own: the screens around it (title, HUD, results, the Boat Shed) are React (../BoatGame.tsx),
*     told what happens through `hooks`, and the game is started, paused and steered on through the returned methods;
*   - three hits no longer end the sail at once: the boat sinks, then waits (`down`) for a bail-out question
*     (`bail()` dries it to one drop left) or the end (`endSail()`);
*   - lock gates: every LOCK_EVERY seconds of sailing a lock gate crosses the stream; the boat stops at it (`lock`) and
*     `openLock(right)` swings it open (a right answer adds LOCK_LANTERNS lanterns and CALM_SECONDS of calmer water);
*   - the current eases up to its speed instead of jumping (after a lock or a bail-out);
*   - boat looks from the Boat Shed (`setLook`): paper colours, a pattern and a flag;
*   - sound on the hub's one shared player (src/lib/audio.ts), switched by `setSound`; no demo or capture mode; no best
*     score in localStorage (the game's save keeps it); controls listen on the game's own canvas.
*/
function createRiver(gc, cc, hooks) {
	"use strict";
	const ctx = cc.getContext("2d");
	let gl = null;
	try {
		gl = gc.getContext("webgl", {
			antialias: false,
			alpha: false,
			depth: false,
			preserveDrawingBuffer: false,
			powerPreference: "high-performance"
		});
	} catch (e) {}
	let dead = false, paused = false, soundOn = true, look = null, flag = null, wake = null;
	const FS = `precision highp float;
uniform vec2 R,C;uniform float RS,T,S,W,F,GW,N,HU;uniform vec4 L[16];uniform vec3 LC[16];uniform vec4 B;uniform vec3 V[3];
float h21(vec2 p){p=fract(p*vec2(233.34,851.73));p+=dot(p,p+23.45);return fract(p.x*p.y);}
vec2 h22(vec2 p){float n=h21(p);return vec2(n,h21(p+n+17.17));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
float wh(vec2 q){vec2 f=vec2(q.x*1.6,q.y*.7);float a=fbm(f*1.7+vec2(0.,-T*.25));float b=fbm(f*3.9+vec2(T*.15,-T*.7)+a*2.);return a*.55+b*.45;}
vec2 rings(vec2 q,float sc,float sp){vec2 g=q*sc,id=floor(g),f=fract(g)-.5;float ph=T*sp+h21(id)*9.,k=floor(ph),t=fract(ph);
 if(h21(id+k*.71)>.6)return vec2(0);vec2 c=(h22(id+k*.137)-.5)*.3,d=f-c;float r=length(d),x=r-t*.36;
 return d/(r+1e-3)*(-x*70.)*exp(-x*x*1100.)*(1.-t)*(1.-t);}
vec3 pal(float t){t=fract(t)*5.;if(t<1.)return vec3(1.,.12,.5);if(t<2.)return vec3(.05,.8,1.);if(t<3.)return vec3(1.,.5,.1);if(t<4.)return vec3(.55,.22,1.);return vec3(.15,1.,.55);}
const float CH=1.8;
vec2 npos(float ci,float sd){float h=h21(vec2(ci,sd*3.1+5.));return vec2(sd*(1.6+.25*h),(ci+.5)*CH+sd*.6);}
vec3 ncol(float ci,float sd){return pal(h21(vec2(ci,sd*7.31+3.))*4.7+sd*.23);}
float non(float ci,float sd){float h=h21(vec2(ci*1.7,sd+11.));if(h<.1)return 0.;if(h>.82){float f=h21(vec2(floor(T*11.),ci));if(f<.22)return .12;}return 1.;}
vec3 nrefl(vec2 q){vec3 a=vec3(0);for(int s=0;s<2;s++){float sd=float(s)*2.-1.;float c0=floor((q.y-sd*.6)/CH);
 for(int k=-1;k<=1;k++){float ci=c0+float(k);vec2 d=q-npos(ci,sd);float o=non(ci,sd);if(o<=0.)continue;
 float ex=exp(-abs(d.x)*1.1);a+=ncol(ci,sd)*o*(exp(-d.y*d.y*22.)*.35+exp(-d.y*d.y*220.)*.9)*ex;}}return a;}
vec3 npool(vec2 q){vec3 a=vec3(0);for(int s=0;s<2;s++){float sd=float(s)*2.-1.;float c0=floor((q.y-sd*.6)/CH);
 for(int k=-1;k<=1;k++){float ci=c0+float(k);vec2 d=q-npos(ci,sd);a+=ncol(ci,sd)*non(ci,sd)*exp(-length(d*vec2(.8,1.1))*1.5);}}return a;}
vec3 nsign(vec2 q){vec3 a=vec3(0);float sd=sign(q.x);float c0=floor((q.y-sd*.6)/CH);
 for(int k=-1;k<=1;k++){float ci=c0+float(k);vec2 d=q-npos(ci,sd);float o=non(ci,sd);if(o<=0.)continue;float ty=h21(vec2(ci,sd+2.))*4.;float z;
  if(ty<1.)z=abs(length(d)-.2);
  else if(ty<2.){vec2 b=abs(d)-vec2(.11,.3);z=abs(length(max(b,0.))+min(max(b.x,b.y),0.));}
  else if(ty<3.)z=abs(d.x-.06*sin(d.y*26.))+max(abs(d.y)-.3,0.);
  else{vec2 e=vec2(abs(d.x),d.y);z=min(abs(e.y+e.x*1.1-.08),abs(e.y+e.x*1.1+.12))+max(e.x-.22,0.);}
  vec3 c=ncol(ci,sd);a+=o*(c*(exp(-z*14.)*.5+exp(-z*60.))+mix(c,vec3(1),.6)*smoothstep(.016,.004,z));}
 return a;}
vec3 water(vec2 p,float ax,vec3 lan){
 vec2 pp=p;float core=0.,spir=0.;
 for(int i=0;i<3;i++){float st=V[i].z;if(st<=0.)continue;vec2 d=pp-V[i].xy;float r=length(d);float a=st*3.*exp(-r*2.6);float cs=cos(a),sn=sin(a);pp=V[i].xy+mat2(cs,sn,-sn,cs)*d;
  core+=st*exp(-r*r*55.);spir+=st*smoothstep(.5,1.,sin(atan(d.y,d.x)*3.+log(r+.02)*7.+T*9.))*exp(-r*r*7.)*smoothstep(.03,.13,r);}
 vec2 q=vec2(pp.x,pp.y-W);
 float e=.02,h0=wh(q),hx=wh(q+vec2(e,0.)),hy=wh(q+vec2(0.,e));
 vec2 g=vec2(hx-h0,hy-h0)/e*.1;
 g+=rings(q,3.2,1.1)*.7+rings(q+vec2(.37,.11),5.3,1.5)*.5;
 vec2 bd=p-B.xy;float foam=0.;float al=bd.y+.16;
 if(al>0.){float v=abs(bd.x)-al*.36-.05;float wk=exp(-v*v*450.)*exp(-al*1.3)*B.w;g+=vec2(sign(bd.x),.4)*wk*sin(al*45.-T*14.)*.8;foam+=wk*.55;}
 float br=length(bd*vec2(1.,.55));float bw=exp(-pow((br-.12)*28.,2.))*B.w;g+=bd/(length(bd)+1e-3)*bw*.4*sin(T*5.+br*30.);foam+=bw*.2;
 float edge=smoothstep(.78,1.,ax);float fb=fbm(vec2(q.x*6.,q.y*2.5-T*1.2));
 foam+=edge*smoothstep(.5,.85,fb)*.45+smoothstep(.97,1.,ax)*.3;g+=edge*(fb-.5)*vec2(1.5,1.);
 vec2 rp=p+g*.4;vec3 n=normalize(vec3(-g,1.));
 float gg=length(g);float fr=.35+.65*clamp(gg*1.1,0.,1.);
 vec3 rf=vec3(.016,.028,.055)+vec3(.02,.03,.05)*(1.-p.y/HU);
 rf+=nrefl(vec2(rp.x,rp.y-S));
 for(int i=0;i<16;i++){if(float(i)>=N)break;vec2 d=rp-L[i].xy;d.y*=.55;rf+=LC[i]*L[i].w*exp(-dot(d,d)/(L[i].z*L[i].z*.035))*1.3;}
 vec3 pool=npool(vec2(p.x,p.y-S));
 vec3 c=vec3(.004,.012,.022)+vec3(0.,.01,.018)*h0+lan*(.12+.3*h0*h0)+rf*fr*1.2+pool*.05*(.5+h0);
 c+=foam*(vec3(.1,.13,.17)+lan*.5+pool*.1);c+=clamp(gg-.25,0.,1.)*(vec3(.05,.07,.1)+lan*.4+pool*.15);
 c=c*(1.-min(core,1.)*.85)+spir*(vec3(.09,.13,.18)+lan*.35);
 return c;}
vec3 bank(vec2 p,float ax,vec3 lan){
 vec2 wb=vec2(p.x,p.y-S);float cb=ax-1.;vec3 pool=npool(wb);vec3 c;
 if(cb<.12){float t=vn(wb*vec2(40.,12.))*.5+vn(wb*vec2(9.,3.))*.5;
  c=vec3(.07,.075,.085)*(.6+.6*t)+pool*.3+lan*.25;
  c*=.4+.6*smoothstep(0.,.035,cb);c+=smoothstep(.095,.12,cb)*(pool*.25+vec3(.02));
 }else{vec2 tl=fract(wb*2.2);float gl=min(min(tl.x,1.-tl.x),min(tl.y,1.-tl.y));float ti=h21(floor(wb*2.2));
  c=vec3(.045,.045,.055)*(.75+.5*ti)*(.6+.4*smoothstep(0.,.04,gl));
  float pd=smoothstep(.56,.6,fbm(wb*1.1+7.));vec2 g=rings(wb,4.,1.2)*.5;
  vec3 prf=c*.8+vec3(.02,.03,.05)+nrefl(wb+g*.4)*1.2+nsign(vec2(wb.x,wb.y)+g*.25)*.35+vec3(.05,.07,.1)*clamp(length(g)*2.,0.,1.);
  c=mix(c+pool*.22+lan*.2,prf+pool*.18,pd);
  c+=nsign(wb);c*=mix(1.,.3,smoothstep(2.1,2.9,ax));}
 return c;}
void main(){
 vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/RS;vec2 p=vec2((px.x-C.x)/C.y,px.y/C.y);float ax=abs(p.x);
 vec3 lan=vec3(0);for(int i=0;i<16;i++){if(float(i)>=N)break;vec2 d=p-L[i].xy;lan+=LC[i]*L[i].w*exp(-dot(d,d)/(L[i].z*L[i].z));}
 vec3 c;if(ax<1.)c=water(p,ax,lan);else c=bank(p,ax,lan);
 c+=vec3(.012,.018,.03)*smoothstep(HU*.5,0.,p.y);
 c*=1.+GW*.22;c+=F*vec3(.05,.09,.15);
 vec2 uv=px/(R/RS)-.5;c*=1.-.55*pow(length(uv*vec2(1.,1.15)),2.2);
 c=1.-exp(-c*1.5);c=pow(c,vec3(.92));
 c+=(h21(px+fract(T*7.)*91.)-.5)*.016;
 gl_FragColor=vec4(c,1.);}`;
	let U = {}, glOK = false;
	function initGL() {
		if (!gl) return;
		const mk = (t, s) => {
			const o = gl.createShader(t);
			gl.shaderSource(o, s);
			gl.compileShader(o);
			if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) {
				console.warn(gl.getShaderInfoLog(o));
				return null;
			}
			return o;
		};
		const v = mk(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"), f = mk(gl.FRAGMENT_SHADER, FS);
		if (!v || !f) return;
		const pr = gl.createProgram();
		gl.attachShader(pr, v);
		gl.attachShader(pr, f);
		gl.linkProgram(pr);
		if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
			console.warn(gl.getProgramInfoLog(pr));
			return;
		}
		gl.useProgram(pr);
		const b = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, b);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
			-1,
			-1,
			3,
			-1,
			-1,
			3
		]), gl.STATIC_DRAW);
		gl.enableVertexAttribArray(0);
		gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
		"R C RS T S W F GW N HU L LC B V".split(" ").forEach((n) => U[n] = gl.getUniformLocation(pr, n));
		glOK = true;
	}
	initGL();
	let VW, VH, DPR, u, cx, HU, BY, rs = 1, q = 1;
	function setGL() {
		if (!glOK) return;
		const s = Math.min(devicePixelRatio || 1, 1.5) * q;
		gc.width = Math.max(1, Math.round(VW * s));
		gc.height = Math.max(1, Math.round(VH * s));
		rs = gc.width / VW;
		gl.viewport(0, 0, gc.width, gc.height);
	}
	function resize() {
		VW = Math.max(1, cc.clientWidth || innerWidth);
		VH = Math.max(1, cc.clientHeight || innerHeight);
		DPR = Math.min(devicePixelRatio || 1, 2);
		u = Math.min(VW * .4, VH * .22);
		cx = VW / 2;
		HU = VH / u;
		BY = HU - 1.25;
		cc.width = Math.round(VW * DPR);
		cc.height = Math.round(VH * DPR);
		setGL();
		initRain();
	}
	const mul = (s) => () => {
		s = s + 1831565813 | 0;
		let t = Math.imul(s ^ s >>> 15, 1 | s);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
	const R2 = mul(99);
	const cl = (v, a, b) => v < a ? a : v > b ? b : v;
	const G = {
		state: "title",
		t: 0,
		pt: 0,
		S: 0,
		W: 0,
		speed: .7,
		bx: 0,
		bvx: 0,
		tx: null,
		drag: 0,
		soak: 0,
		inv: 0,
		bonus: 0,
		d0: 0,
		lan: 0,
		combo: 0,
		comboT: 0,
		glow: .6,
		flash: 0,
		shake: 0,
		sinkT: 0,
		overT: 0,
		rows: 0,
		nextY: 0,
		objs: [],
		parts: [],
		pops: [],
		bursts: [],
		rng: mul(Date.now() & 65535),
		score: 0,
		nextLock: 30,
		lockOut: false,
		calm: 0,
		lv: null,
		storm: false,
		bumps: 0,
		lanPick: 0,
		lanSpawn: 0,
		nextLockA: 0,
		sr: null
	};
	G.sr = G.rng;
	function add(k, x, y, o) {
		const r = G.sr;
		if (k === "lan" && G.lv && G.state === "play") G.lanSpawn++;
		const ob = Object.assign({
			k,
			x,
			y,
			px: x,
			rot: r() * 6.28,
			vr: (r() - .5) * 1.2,
			ph: r() * 6.28,
			c: r(),
			vx: 0,
			a: 1
		}, o || {});
		G.objs.push(ob);
		return ob;
	}
	function trail(wy) {
		const r = G.sr;
		const n = 3 + (r() * 3 | 0), x0 = r() * 1.2 - .6, amp = .15 + r() * .3, ph = r() * 6;
		for (let i = 0; i < n; i++) add("lan", cl(x0 + Math.sin(i * .8 + ph) * amp, -.8, .8), wy - i * .34);
		return {
			gap: (n - 1) * .34,
			x: x0
		};
	}
	function debris(wy, x) {
		const r = G.sr;
		if (r() < .6) add("leaf", x, wy, { vx: (r() - .5) * .12 });
		else add("cap", x, wy);
	}
	function flies(wy, x) {
		const r = G.sr;
		const n = 3 + (r() * 3 | 0);
		for (let i = 0; i < n; i++) add("fly", cl(x + (r() - .5) * .5, -.8, .8), wy + (r() - .5) * .4);
	}
	function spawnRow() {
		const r = G.sr, wy = G.nextY, lv = G.lv, play = G.state === "play" || G.state === "sink" || lv && G.state !== "title";
		const A = lv ? BY - wy - G.d0 : 0, pg = lv ? Math.min(1, A / lv.length) : 0;
		if (lv && A >= lv.length) {
			add("dock", 0, wy - .5, { open: 0 });
			G.nextY = -1e9;
			return;
		}
		if (lv && G.lanes > 0 && A >= G.nextLockA) {
			add("lock", 0, wy - .5, { open: 0 });
			G.lanes--;
			G.nextLockA += lv.length / (lv.locks + 1);
			G.rows++;
			G.nextY -= 1.9;
			return;
		}
		if (!lv && G.state === "play" && G.rows >= 2 && !G.lockOut && G.pt + (BY + 1.2) / Math.max(.8, G.speed) >= G.nextLock) {
			add("lock", 0, wy - .5, { open: 0 });
			G.lockOut = true;
			G.rows++;
			G.nextY -= 1.9;
			return;
		}
		const d = lv ? lv.density[0] + (lv.density[1] - lv.density[0]) * pg : play ? Math.min(1, Math.max(0, G.pt - G.calm) / 70) : 0;
		let gap = .95 - .3 * d + r() * .45;
		let R = r();
		if (lv && !lv.grates && R >= .72 && R < .86) R = .5;
		if (!play || G.rows < 2) {
			if (R < .65) gap += trail(wy).gap;
			else {
				flies(wy, r() * 1.2 - .6);
				if (!play && r() < .5) debris(wy - .5, r() * 1.4 - .7);
			}
		} else if (R < .26) {
			const t = trail(wy);
			gap += t.gap;
			if (r() < .35 + d * .5) {
				const ox = t.x > 0 ? -.45 - r() * .35 : .45 + r() * .35;
				debris(wy - t.gap * .5, ox);
			}
		} else if (R < .38) {
			const x = r() * 1.2 - .6;
			flies(wy, x);
			debris(wy - .35, x > 0 ? x - .6 - r() * .2 : x + .6 + r() * .2);
		} else if (R < .72) {
			const x1 = r() * 1.5 - .75;
			debris(wy, x1);
			if (r() < .25 + d * .6) {
				let x2 = x1 + (x1 > 0 ? -1 : 1) * (.7 + r() * .5);
				debris(wy - (r() - .5) * .2, cl(x2, -.8, .8));
			}
			if (r() < .4) add("lan", x1 > 0 ? x1 - .42 : x1 + .42, wy - .45);
		} else if (R < .86) {
			const x = r() * 1.2 - .6;
			add("grate", x, wy, { rot: (r() - .5) * .25 });
			add("lan", x > 0 ? x - .6 : x + .6, wy);
			if (r() < .5) add("lan", x > 0 ? x - .6 : x + .6, wy - .34);
		} else if (lv ? lv.whirls && A > 15 : G.pt > 10) {
			const x = r() * .9 - .45;
			add("whirl", x, wy);
			gap += .5;
			const s = r() < .5 ? -1 : 1;
			add("lan", cl(x + s * .52, -.82, .82), wy);
			add("lan", cl(x + s * .4, -.82, .82), wy - .4);
		} else debris(wy, r() * 1.4 - .7);
		G.rows++;
		G.nextY -= gap;
	}
	let AC = null, MG = null, FX = null, NB = null, loops = [], plinkTimer = 0;
	function unlock() {
		if (AC || dead) return;
		AC = sharedAudio();
		if (!AC) return;
		MG = AC.createGain();
		MG.gain.value = soundOn ? .9 : 0;
		const cp = AC.createDynamicsCompressor();
		MG.connect(cp);
		cp.connect(AC.destination);
		FX = AC.createGain();
		FX.gain.value = .35;
		const dl = AC.createDelay(1);
		dl.delayTime.value = .27;
		const fb = AC.createGain();
		fb.gain.value = .38;
		const lp = AC.createBiquadFilter();
		lp.frequency.value = 2200;
		FX.connect(dl);
		dl.connect(lp);
		lp.connect(fb);
		fb.connect(dl);
		lp.connect(MG);
		const len = AC.sampleRate * 2;
		NB = AC.createBuffer(1, len, AC.sampleRate);
		const d = NB.getChannelData(0);
		for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
		const bb = AC.createBuffer(1, len, AC.sampleRate), e = bb.getChannelData(0);
		let l = 0;
		for (let i = 0; i < len; i++) {
			l = (l + .02 * (Math.random() * 2 - 1)) / 1.02;
			e[i] = l * 3.5;
		}
		const loop = (buf, type, f, gv) => {
			const s = AC.createBufferSource();
			s.buffer = buf;
			s.loop = true;
			const fl = AC.createBiquadFilter();
			fl.type = type;
			fl.frequency.value = f;
			const g = AC.createGain();
			g.gain.value = gv;
			s.connect(fl);
			fl.connect(g);
			g.connect(MG);
			s.start();
			loops.push(s);
			return fl;
		};
		loop(NB, "highpass", 900, .07);
		loop(bb, "lowpass", 380, .35);
		plinkTimer = setInterval(() => {
			if (AC && soundOn && !paused && Math.random() < .55) plink();
		}, 65);
	}
	function env(g, t, a, v, dcy) {
		g.gain.setValueAtTime(0, t);
		g.gain.linearRampToValueAtTime(v, t + a);
		g.gain.exponentialRampToValueAtTime(1e-4, t + a + dcy);
	}
	function plink() {
		const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(), f = 1600 + Math.random() * 2800;
		o.frequency.setValueAtTime(f, t);
		o.frequency.exponentialRampToValueAtTime(f * .55, t + .06);
		env(g, t, .003, .004 + Math.random() * .012, .07);
		o.connect(g);
		g.connect(MG);
		o.start(t);
		o.stop(t + .1);
	}
	const SCALE = [
		0,
		2,
		4,
		7,
		9,
		12,
		14,
		16,
		19,
		21,
		24,
		26,
		28
	];
	function chime(n, soft) {
		if (!AC || !MG) return;
		const t = AC.currentTime, f = 523.25 * Math.pow(2, SCALE[Math.min(n, 12)] / 12);
		[
			[
				f,
				"sine",
				soft ? .07 : .16
			],
			[
				f * 2.003,
				"triangle",
				soft ? .02 : .05
			],
			[
				f * 3.01,
				"sine",
				.02
			]
		].forEach(([fr, ty, v]) => {
			const o = AC.createOscillator(), g = AC.createGain();
			o.type = ty;
			o.frequency.value = fr;
			env(g, t, .006, v, 1.3);
			o.connect(g);
			g.connect(MG);
			g.connect(FX);
			o.start(t);
			o.stop(t + 1.5);
		});
	}
	function bump() {
		if (!AC || !MG) return;
		const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
		o.frequency.setValueAtTime(170, t);
		o.frequency.exponentialRampToValueAtTime(45, t + .3);
		env(g, t, .005, .55, .35);
		o.connect(g);
		g.connect(MG);
		o.start(t);
		o.stop(t + .45);
		const s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g2 = AC.createGain();
		s.buffer = NB;
		fl.type = "bandpass";
		fl.frequency.value = 900;
		fl.Q.value = .7;
		env(g2, t, .004, .5, .3);
		s.connect(fl);
		fl.connect(g2);
		g2.connect(MG);
		s.start(t, Math.random());
		s.stop(t + .4);
	}
	function sinkSnd() {
		if (!AC || !MG) return;
		const t = AC.currentTime;
		for (let i = 0; i < 9; i++) {
			const o = AC.createOscillator(), g = AC.createGain(), tt = t + i * .13 + Math.random() * .05, f = 220 + Math.random() * 260;
			o.frequency.setValueAtTime(f, tt);
			o.frequency.exponentialRampToValueAtTime(f * 2.2, tt + .08);
			env(g, tt, .005, .18, .1);
			o.connect(g);
			g.connect(MG);
			o.start(tt);
			o.stop(tt + .2);
		}
		const o = AC.createOscillator(), g = AC.createGain();
		o.type = "triangle";
		o.frequency.setValueAtTime(330, t);
		o.frequency.exponentialRampToValueAtTime(70, t + 1.6);
		env(g, t, .02, .18, 1.6);
		o.connect(g);
		g.connect(MG);
		g.connect(FX);
		o.start(t);
		o.stop(t + 1.8);
	}
	/** The gate's creak and thud (hub): a low falling tone and a soft knock. */
	function gateSnd() {
		if (!AC || !MG) return;
		const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
		o.type = "sawtooth";
		o.frequency.setValueAtTime(95, t);
		o.frequency.exponentialRampToValueAtTime(60, t + .6);
		env(g, t, .05, .05, .6);
		const fl = AC.createBiquadFilter();
		fl.type = "lowpass";
		fl.frequency.value = 500;
		o.connect(fl);
		fl.connect(g);
		g.connect(MG);
		o.start(t);
		o.stop(t + .8);
	}
	function setSound(on) {
		soundOn = on;
		if (MG) MG.gain.setTargetAtTime(on ? .9 : 0, AC.currentTime, .05);
	}
	function prefill() {
		G.objs = [];
		G.nextY = BY - 1.05 - G.S;
		while (G.nextY + G.S > -.7) spawnRow();
	}
	/** Set sail: a voyage (hub, `level` from levels.ts) or, with none, the original endless sail (the Storm run, pearls). */
	function start(level) {
		unlock();
		G.state = "play";
		G.pt = 0;
		G.soak = 0;
		G.inv = 1;
		G.bonus = 0;
		G.d0 = G.S;
		G.lan = 0;
		G.combo = 0;
		G.sinkT = 0;
		G.rows = 0;
		G.bx = cl(G.bx, -.8, .8);
		G.nextLock = 30;
		G.lockOut = false;
		G.calm = 0;
		G.lv = level || null;
		G.storm = !level;
		G.bumps = 0;
		G.lanPick = 0;
		G.lanSpawn = 0;
		G.home = false;
		if (level) {
			G.sr = mul(level.seed);
			G.bx = 0;
			G.bvx = 0;
			G.lanes = level.locks;
			G.nextLockA = level.length / (level.locks + 1);
			G.parts = [];
			G.bursts = [];
			G.pops = [];
			G.objs = [];
			G.nextY = BY - 1.05 - G.S;
			while (G.nextY + G.S > -.7) spawnRow();
		} else {
			G.sr = G.rng;
			G.objs = G.objs.filter((o) => o.k === "lan" || o.k === "fly");
		}
		ui();
	}
	function hit(o) {
		G.soak++;
		G.bumps++;
		G.inv = 1.4;
		G.flash = 1;
		G.shake = .35;
		G.combo = 0;
		bump();
		for (let i = 0; i < 16; i++) {
			const a = G.rng() * 6.28, s = .4 + G.rng() * 1.2;
			G.parts.push({
				t: "sp",
				x: G.bx,
				y: BY - .05,
				vx: Math.cos(a) * s,
				vy: Math.sin(a) * s - .6,
				l: 0,
				m: .5 + G.rng() * .4
			});
		}
		if (G.soak >= 3) {
			G.state = "sink";
			G.sinkT = 0;
			sinkSnd();
		}
		ui();
	}
	function pick(o) {
		o.a = 0;
		const big = o.k === "lan";
		G.combo++;
		G.comboT = 2.6;
		const pts = big ? 25 + 5 * Math.min(G.combo - 1, 10) : 10;
		G.bonus += pts;
		if (big) {
			G.lan++;
			G.lanPick++;
		}
		G.glow = Math.min(1.6, G.glow + (big ? .45 : .15));
		chime(G.combo - 1, !big);
		G.bursts.push({
			x: o.px,
			y: o.y,
			t: 0,
			big
		});
		for (let i = 0; i < (big ? 14 : 6); i++) {
			const a = G.rng() * 6.28, s = .2 + G.rng() * .8;
			G.parts.push({
				t: "gl",
				x: o.px,
				y: o.y + G.S,
				vx: Math.cos(a) * s,
				vy: Math.sin(a) * s - .4,
				l: 0,
				m: .6 + G.rng() * .5
			});
		}
		G.pops.push({
			x: o.px,
			y: o.y + G.S - .18,
			t: 0,
			s: "+" + pts
		});
		ui();
	}
	/** Soaked through and sunk (hub): wait for a bail-out or the end. */
	function sunk() {
		G.state = "down";
		ui();
		hooks.onSunk();
	}
	/** A right bail-out answer (hub): back up with one drop of water left, a moment safe, the water just ahead cleared. */
	function bail() {
		if (G.state !== "down") return;
		G.state = "play";
		G.soak = 2;
		G.inv = 2.2;
		G.sinkT = 0;
		G.flash = .6;
		G.objs = G.objs.filter((o) => o.k === "lan" || o.k === "fly" || o.k === "lock" || o.k === "dock" || o.y + G.S < BY - 1.6 || o.y + G.S > BY + .4);
		for (let i = 0; i < 18; i++) {
			const a = G.rng() * 6.28, s = .3 + G.rng() * .9;
			G.parts.push({
				t: "sp",
				x: G.bx,
				y: BY,
				vx: Math.cos(a) * s,
				vy: Math.sin(a) * s - .8,
				l: 0,
				m: .5 + G.rng() * .5
			});
		}
		chime(4);
		ui();
	}
	/** The boat has reached a lock gate (hub). */
	function atLock(o) {
		G.state = "lock";
		G.speed = 0;
		G.bvx = 0;
		G.tx = null;
		G.lockAt = o;
		ui();
		hooks.onLock();
	}
	/** The gate swings open (hub) once the question is answered right (or couldn't be asked); `right` adds the lock keeper's lanterns and calmer water. */
	function openLock(right) {
		const o = G.lockAt;
		if (G.state !== "lock" || !o) return;
		o.opening = true;
		G.state = "play";
		G.lockAt = null;
		G.lockOut = false;
		G.nextLock = G.pt + 45;
		G.inv = Math.max(G.inv, 1);
		gateSnd();
		if (right) {
			G.lan += 5;
			G.bonus += 125;
			G.calm = Math.min(G.pt, G.calm + 15);
			G.glow = 1.6;
			for (let i = 0; i < 5; i++) G.bursts.push({
				x: (i - 2) * .3,
				y: BY - G.S - .5,
				t: -i * .08,
				big: true
			});
			G.pops.push({
				x: 0,
				y: BY - .6,
				t: 0,
				s: "+5" + (G.storm ? " pearls" : " lanterns")
			});
			chime(6);
		}
		ui();
	}
	/** Into the harbour (hub): the voyage is done. */
	function reachHome() {
		G.state = "home";
		G.home = true;
		G.bvx = 0;
		G.tx = null;
		G.glow = 1.6;
		chime(8);
		for (let i = 0; i < 8; i++) G.bursts.push({
			x: (i - 3.5) * .22,
			y: BY - G.S - .7,
			t: -i * .07,
			big: true
		});
		ui();
		hooks.onHome({
			score: G.score,
			lanterns: G.lan,
			seconds: Math.round(G.pt),
			caught: G.lanPick,
			spawned: G.lanSpawn,
			bumps: G.bumps
		});
	}
	function gameOver() {
		G.state = "over";
		G.overT = 0;
		ui();
		hooks.onOver({
			score: G.score,
			lanterns: G.lan,
			seconds: Math.round(G.pt)
		});
	}
	function endSail() {
		if (G.state === "down" || G.state === "sink" || G.state === "play" || G.state === "lock") gameOver();
	}
	function toTitle() {
		G.state = "title";
		G.soak = 0;
		G.lockAt = null;
		G.lv = null;
		G.storm = false;
		G.sr = G.rng;
		G.objs = G.objs.filter((o) => o.k !== "lock" && o.k !== "dock");
		if (G.nextY < -1e8) G.nextY = -G.S - .7;
		ui();
	}
	function auto(gentle) {
		let bx = 0, bc = 1e9;
		for (let x = -.82; x <= .821; x += .04) {
			let c = Math.abs(x - G.bx) * .35 + x * x * .15;
			for (const o of G.objs) {
				if (!o.a || o.k === "lock") continue;
				const sy = o.y + G.S, ah = BY - sy;
				if (ah < -.25 || ah > 2.8) continue;
				const w = 1 / (1 + Math.max(0, ah) * .7);
				const dx = x - (o.px ?? o.x);
				if (o.k === "lan" || o.k === "fly") {
					if (!gentle) c -= w * (o.k === "lan" ? 5 : 2) * Math.exp(-dx * dx / .03);
				} else {
					const rr = o.k === "grate" ? .36 : o.k === "whirl" ? .5 : .22;
					const e = Math.exp(-dx * dx / (rr * rr));
					c += w * (gentle ? 3 : 14) * e + (Math.abs(dx) < rr && !gentle ? w * 25 : 0);
				}
			}
			if (c < bc) {
				bc = c;
				bx = x;
			}
		}
		G.tx = bx;
	}
	const keys = {};
	let ptr = null;
	const KEY_SPEED = 1.7;
	const steering = () => G.state === "play" && !paused;
	const onKeyDown = (e) => {
		if (!steering()) return;
		const t = e.target;
		if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
		if (/Arrow|^Key[AD]$/.test(e.code)) {
			if (/Arrow/.test(e.code)) e.preventDefault();
			keys[e.code] = 1;
		}
	};
	const onKeyUp = (e) => {
		keys[e.code] = 0;
	};
	const onDown = (e) => {
		unlock();
		ptr = {
			id: e.pointerId,
			x: e.clientX,
			type: e.pointerType
		};
	};
	const onMove = (e) => {
		if (!steering()) return;
		if (e.pointerType === "mouse") {
			const b = cc.getBoundingClientRect();
			G.tx = cl((e.clientX - b.left - cx) / u, -.86, .86);
		} else if (ptr && ptr.id === e.pointerId) {
			G.drag += (e.clientX - ptr.x) / u * 1.2;
			ptr.x = e.clientX;
			G.tx = null;
		}
	};
	const up = (e) => {
		if (ptr && ptr.id === e.pointerId) {
			ptr = null;
			if (e.pointerType !== "mouse") G.bvx = 0;
		}
	};
	const onBlur = () => {
		for (const k in keys) keys[k] = 0;
	};
	addEventListener("keydown", onKeyDown);
	addEventListener("keyup", onKeyUp);
	cc.addEventListener("pointerdown", onDown);
	cc.addEventListener("pointermove", onMove);
	cc.addEventListener("pointerup", up);
	cc.addEventListener("pointercancel", up);
	addEventListener("blur", onBlur);
	function step(dt) {
		G.t += dt;
		const st = G.state;
		if (st === "play") {
			G.pt += dt;
			const lv = G.lv, pg = lv ? cl((G.S - G.d0) / lv.length, 0, 1) : 0;
			const want = lv ? lv.speed[0] + (lv.speed[1] - lv.speed[0]) * pg : Math.min(3.8, 1.2 + .034 * Math.max(0, G.pt - G.calm));
			G.speed += (want - G.speed) * Math.min(1, dt * (G.speed < want ? 1.2 : 3));
		} else if (st === "title") G.speed += (.75 - G.speed) * dt;
		else if (st === "lock") G.speed = 0;
		else if (st === "home") G.speed += (0 - G.speed) * Math.min(1, dt * 3);
		else G.speed += (.45 - G.speed) * dt * 1.5;
		if (st === "play") for (const o of G.objs) {
			if (o.k !== "lock" && o.k !== "dock" || o.opening) continue;
			const ah = BY - (o.y + G.S);
			if (ah < 1.8) G.speed = Math.min(G.speed, .35 + ah * .9);
			if (ah < .42) {
				if (o.k === "dock") reachHome();
				else atLock(o);
			}
		}
		const ds = G.speed * dt;
		G.S += ds;
		G.W += ds * .45;
		while (G.nextY + G.S > -.7) spawnRow();
		if (st === "play" || st === "title") {
			if (st === "title") auto(true);
			else if (G.autoplay) auto(false);
			let ax = 0, moved = 0;
			if (keys.ArrowLeft || keys.KeyA) ax--;
			if (keys.ArrowRight || keys.KeyD) ax++;
			if (ax && st === "play") {
				G.tx = null;
				G.keyed = 1;
				G.bvx += (ax * KEY_SPEED - G.bvx) * Math.min(1, dt * 9);
			} else if (G.drag) {
				G.keyed = 0;
				G.bx += G.drag;
				G.bvx += (G.drag / dt * .5 - G.bvx) * Math.min(1, dt * 20);
				G.drag = 0;
				moved = 1;
			} else if (ptr && ptr.type !== "mouse") {
				G.bvx *= Math.pow(.001, dt);
				moved = 1;
			} else if (G.tx != null) {
				G.keyed = 0;
				const tv = cl((G.tx - G.bx) * 9, -2.7, 2.7);
				G.bvx += (tv - G.bvx) * Math.min(1, dt * 12);
			} else if (G.keyed) {
				G.bvx *= Math.pow(1e-5, dt);
				if (Math.abs(G.bvx) < .02) {
					G.bvx = 0;
					G.keyed = 0;
				}
			} else G.bvx *= Math.pow(.01, dt);
			if (!moved) G.bx += G.bvx * dt;
			if (G.bx < -.86) {
				G.bx = -.86;
				G.bvx = Math.max(0, G.bvx);
			}
			if (G.bx > .86) {
				G.bx = .86;
				G.bvx = Math.min(0, G.bvx);
			}
		} else G.drag = 0;
		if (st === "sink") {
			G.sinkT += dt;
			if (G.sinkT > 1.5) sunk();
		}
		if (st === "over") G.overT += dt;
		G.inv = Math.max(0, G.inv - dt);
		G.flash = Math.max(0, G.flash - dt * 2.5);
		G.shake = Math.max(0, G.shake - dt);
		G.glow += (.35 - G.glow) * dt * .6;
		if ((G.comboT -= dt) < 0) G.combo = 0;
		const t = G.t, live = st === "play";
		for (const o of G.objs) {
			if (!o.a) continue;
			if (o.k === "lock") {
				if (o.opening) o.open = Math.min(1, o.open + dt * 1.4);
				continue;
			}
			if (o.k === "dock") continue;
			o.rot += o.vr * dt * (o.k === "leaf" ? 1 : .3);
			if (o.k === "leaf") o.x = cl(o.x + o.vx * dt, -.85, .85);
			o.px = o.k === "fly" ? o.x + Math.sin(t * 1.3 + o.ph) * .12 : o.x;
			const sy = o.y + G.S + (o.k === "fly" ? Math.cos(t * 1.7 + o.ph * 2) * .08 : 0), dx = G.bx - o.px, dy = BY - sy;
			if (o.k === "whirl" && (live || st === "title")) {
				const d = Math.hypot(dx, dy);
				if (d < .8 && live) {
					const pl = 1.3 * (1 - d / .8);
					G.bx -= dx / (d + .001) * pl * dt;
				}
				if (live && d < .14 && G.inv <= 0) hit(o);
			} else if (o.k === "lan" || o.k === "fly") {
				if (st === "play" || st === "title") {
					const r = o.k === "lan" ? .17 : .15;
					if (dx * dx + dy * dy < r * r && st === "play") pick(o);
				}
			} else if (live && G.inv <= 0) {
				if (o.k === "grate") {
					const qx = Math.abs(dx) - .22, qy = Math.abs(dy) - .13;
					if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) < .07) hit(o);
				} else {
					const r = (o.k === "leaf" ? .08 : .065) + .08;
					if (dx * dx + dy * dy < r * r) hit(o);
				}
			}
		}
		G.objs = G.objs.filter((o) => o.a && (o.y + G.S < HU + 1 || o.k === "dock" && G.state === "home"));
		if (st !== "over" && st !== "down" && G.rng() < (wake ? .85 : .6)) G.parts.push({
			t: "fo",
			c: wake ? wake.colours[(G.t * 3 | 0) % wake.colours.length] : null,
			x: G.bx + (G.rng() - .5) * .1,
			y: BY + .12,
			vx: (G.rng() - .5) * .15,
			vy: 0,
			l: 0,
			m: 1 + G.rng() * .8
		});
		for (const p of G.parts) {
			p.l += dt;
			p.x += p.vx * dt;
			p.y += p.vy * dt;
			if (p.t === "fo") p.y += G.speed * dt * .55;
			else {
				p.y += G.speed * dt;
				p.vy += (p.t === "sp" ? 3 : .2) * dt;
				p.vx *= .98;
			}
		}
		G.parts = G.parts.filter((p) => p.l < p.m);
		for (const b of G.bursts) b.t += dt;
		G.bursts = G.bursts.filter((b) => b.t < 1);
		for (const p of G.pops) {
			p.t += dt;
			p.y += G.speed * dt * .6 - .5 * dt;
		}
		G.pops = G.pops.filter((p) => p.t < 1);
		if (st === "play" || st === "sink" || st === "lock" || st === "down") G.score = Math.floor((G.S - G.d0) * 10) + G.bonus;
		stepRain(dt);
	}
	let rain = [];
	function initRain() {
		rain = [];
		const n = Math.round(Math.min(260, VW * VH / 4500));
		for (let i = 0; i < n; i++) rain.push({
			x: R2() * VW * 1.2,
			y: R2() * VH,
			l: 10 + R2() * 22,
			s: .8 + R2() * .6,
			a: .08 + R2() * .2
		});
	}
	function stepRain(dt) {
		const v = VH * 1.5;
		for (const r of rain) {
			r.y += v * r.s * dt;
			r.x -= v * r.s * dt * .12;
			if (r.y > VH + 30) {
				r.y = -30 - R2() * 40;
				r.x = R2() * VW * 1.2;
			}
		}
	}
	function rr(x, y, w, h, r) {
		ctx.beginPath();
		ctx.moveTo(x + r, y);
		ctx.arcTo(x + w, y, x + w, y + h, r);
		ctx.arcTo(x + w, y + h, x, y + h, r);
		ctx.arcTo(x, y + h, x, y, r);
		ctx.arcTo(x, y, x + w, y, r);
		ctx.closePath();
	}
	function shadow(X, Y, rx, ry, a) {
		const g = ctx.createRadialGradient(X, Y, 0, X, Y, rx);
		g.addColorStop(0, `rgba(0,0,0,${a})`);
		g.addColorStop(1, "rgba(0,0,0,0)");
		ctx.save();
		ctx.translate(X, Y);
		ctx.scale(1, ry / rx);
		ctx.translate(-X, -Y);
		ctx.fillStyle = g;
		ctx.beginPath();
		ctx.arc(X, Y, rx, 0, 6.29);
		ctx.fill();
		ctx.restore();
	}
	const LEAF = [
		[
			214,
			120,
			40
		],
		[
			232,
			168,
			52
		],
		[
			160,
			60,
			30
		],
		[
			150,
			150,
			50
		],
		[
			196,
			92,
			36
		]
	], CAPS = [
		"#c23a3a",
		"#2f6fb8",
		"#d4a62a",
		"#3e9a6a",
		"#b9bcc2"
	];
	function lightAt(x, y) {
		let w = 0;
		for (const o of G.objs) if (o.a && o.k === "lan") {
			const dx = o.px - x, dy = o.y + G.S - y;
			w += Math.exp(-(dx * dx + dy * dy) / .25);
		}
		for (const b of G.bursts) {
			const dx = b.x - x, dy = b.y + G.S - y;
			w += Math.exp(-(dx * dx + dy * dy) / .4) * (1 - Math.max(0, b.t)) * 1.5;
		}
		return Math.min(1, w);
	}
	/** A canal lock gate across the stream (hub): two timber leaves hinged on stone posts, each post with a lantern. */
	function drawLock(o, Y) {
		const s = u, t = G.t, hw = u * 1.02, h = .13 * s, op = o.open;
		for (const side of [-1, 1]) {
			const hx = cx + side * hw;
			ctx.save();
			ctx.translate(hx, Y);
			ctx.rotate(-side * op * 1.45);
			shadow(-side * hw * .5, h * .6, hw * .55, h * 1.4, .45);
			ctx.fillStyle = "#4a2f1c";
			rr(side < 0 ? 0 : -hw, -h, hw, h * 2, h * .25);
			ctx.fill();
			ctx.fillStyle = "#6b4428";
			for (let i = 0; i < 3; i++) {
				rr(side < 0 ? h * .2 : -hw + h * .2, -h + h * .18 + i * h * .58, hw - h * .4, h * .42, h * .12);
				ctx.fill();
			}
			ctx.strokeStyle = "rgba(30,18,10,.8)";
			ctx.lineWidth = Math.max(1, s * .01);
			rr(side < 0 ? 0 : -hw, -h, hw, h * 2, h * .25);
			ctx.stroke();
			ctx.fillStyle = "#c99a3e";
			for (const k of [.18, .82]) {
				rr(side < 0 ? hw * k - h * .12 : -hw * k - h * .12, -h, h * .24, h * 2, h * .08);
				ctx.fill();
			}
			ctx.restore();
			ctx.fillStyle = "#3b3f47";
			rr(hx - h * .9, Y - h * 1.6, h * 1.8, h * 3.2, h * .3);
			ctx.fill();
			ctx.strokeStyle = "rgba(180,190,210,.3)";
			ctx.lineWidth = 1;
			ctx.stroke();
			const fl = .85 + .15 * Math.sin(t * 9 + side * 2);
			ctx.globalCompositeOperation = "lighter";
			const g = ctx.createRadialGradient(hx, Y, 0, hx, Y, s * .5);
			g.addColorStop(0, `rgba(255,190,90,${.55 * fl})`);
			g.addColorStop(1, "rgba(255,120,30,0)");
			ctx.fillStyle = g;
			ctx.beginPath();
			ctx.arc(hx, Y, s * .5, 0, 6.29);
			ctx.fill();
			ctx.globalCompositeOperation = "source-over";
			ctx.fillStyle = "#ffe2a0";
			rr(hx - h * .4, Y - h * .4, h * .8, h * .8, h * .15);
			ctx.fill();
		}
	}
	/** The harbour at the end of a voyage (hub): a timber jetty across the stream, bunting and two lamps. */
	const BUNT = [
		"#ff4d6d",
		"#ffd166",
		"#4dd06a",
		"#4da3ff",
		"#c77dff"
	];
	function drawDock(o, Y) {
		const s = u, t = G.t, hw = u * 1.05, h = .16 * s;
		shadow(cx, Y + h * .8, hw * 1.1, h * 1.6, .5);
		ctx.fillStyle = "#5a3a22";
		rr(cx - hw, Y - h * .1, hw * 2, h * 1.2, h * .2);
		ctx.fill();
		ctx.fillStyle = "#7a5132";
		for (let i = 0; i < 14; i++) {
			rr(cx - hw + i * hw * 2 / 14 + 1, Y - h * .05, hw * 2 / 14 - 2, h * 1.1, h * .1);
			ctx.fill();
		}
		ctx.strokeStyle = "rgba(30,18,10,.8)";
		ctx.lineWidth = Math.max(1, s * .01);
		rr(cx - hw, Y - h * .1, hw * 2, h * 1.2, h * .2);
		ctx.stroke();
		for (const side of [-1, 1]) {
			const px = cx + side * hw * .92;
			ctx.fillStyle = "#2f333a";
			rr(px - h * .12, Y - h * 2.6, h * .24, h * 2.6, h * .08);
			ctx.fill();
			const fl = .85 + .15 * Math.sin(t * 7 + side);
			ctx.globalCompositeOperation = "lighter";
			const g = ctx.createRadialGradient(px, Y - h * 2.6, 0, px, Y - h * 2.6, s * .6);
			g.addColorStop(0, `rgba(255,220,140,${.6 * fl})`);
			g.addColorStop(1, "rgba(255,150,60,0)");
			ctx.fillStyle = g;
			ctx.beginPath();
			ctx.arc(px, Y - h * 2.6, s * .6, 0, 6.29);
			ctx.fill();
			ctx.globalCompositeOperation = "source-over";
			ctx.fillStyle = "#fff1c4";
			ctx.beginPath();
			ctx.arc(px, Y - h * 2.6, h * .28, 0, 6.29);
			ctx.fill();
		}
		const x0 = cx - hw * .92, x1 = cx + hw * .92, y0 = Y - h * 2.4, sag = h * .9;
		ctx.strokeStyle = "rgba(230,230,230,.7)";
		ctx.lineWidth = Math.max(1, s * .006);
		ctx.beginPath();
		ctx.moveTo(x0, y0);
		ctx.quadraticCurveTo(cx, y0 + sag * 2, x1, y0);
		ctx.stroke();
		for (let i = 1; i < 12; i++) {
			const k = i / 12, x = x0 + (x1 - x0) * k, y = y0 + 4 * sag * k * (1 - k), wv = Math.sin(t * 4 + i) * h * .06;
			ctx.fillStyle = BUNT[i % BUNT.length];
			ctx.beginPath();
			ctx.moveTo(x - h * .2, y);
			ctx.lineTo(x + h * .2, y);
			ctx.lineTo(x + wv, y + h * .45);
			ctx.closePath();
			ctx.fill();
		}
	}
	function drawObj(o, X, Y) {
		const s = u, t = G.t;
		if (o.k === "leaf") {
			const L = .11 * s, Wd = .055 * s, c = LEAF[o.c * 5 | 0];
			shadow(X + .025 * s, Y + .04 * s, L * 1.1, L * .7, .45);
			ctx.save();
			ctx.translate(X, Y);
			ctx.rotate(o.rot);
			const g = ctx.createLinearGradient(-Wd, 0, Wd, 0);
			g.addColorStop(0, `rgb(${c[0] * .75 | 0},${c[1] * .7 | 0},${c[2] * .7 | 0})`);
			g.addColorStop(1, `rgb(${c[0] * .45 | 0},${c[1] * .4 | 0},${c[2] * .4 | 0})`);
			ctx.fillStyle = g;
			ctx.beginPath();
			ctx.moveTo(0, -L);
			ctx.quadraticCurveTo(Wd * 1.5, -L * .1, 0, L * .85);
			ctx.quadraticCurveTo(-Wd * 1.5, -L * .1, 0, -L);
			ctx.fill();
			ctx.strokeStyle = "rgba(255,230,190,.28)";
			ctx.lineWidth = Math.max(1, s * .006);
			ctx.beginPath();
			ctx.moveTo(0, -L * .85);
			ctx.lineTo(0, L * 1.05);
			for (let i = -2; i <= 2; i++) {
				ctx.moveTo(0, i * L * .25);
				ctx.lineTo(Wd * .6, i * L * .25 - L * .18);
				ctx.moveTo(0, i * L * .25);
				ctx.lineTo(-Wd * .6, i * L * .25 - L * .18);
			}
			ctx.stroke();
			ctx.restore();
		} else if (o.k === "cap") {
			const r = .06 * s;
			shadow(X + .02 * s, Y + .035 * s, r * 1.3, r * 1.1, .5);
			ctx.save();
			ctx.translate(X, Y);
			ctx.rotate(o.rot);
			ctx.fillStyle = CAPS[o.c * 5 | 0];
			ctx.beginPath();
			for (let i = 0; i < 42; i++) {
				const a = i / 42 * 6.283, rad = i & 1 ? r : r * .9;
				ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
			}
			ctx.closePath();
			ctx.fill();
			ctx.fillStyle = "rgba(0,0,0,.25)";
			ctx.beginPath();
			ctx.arc(0, 0, r * .78, 0, 6.29);
			ctx.fill();
			ctx.fillStyle = CAPS[o.c * 5 | 0];
			ctx.beginPath();
			ctx.arc(0, 0, r * .7, 0, 6.29);
			ctx.fill();
			ctx.strokeStyle = "rgba(255,255,255,.35)";
			ctx.lineWidth = Math.max(1, r * .12);
			ctx.beginPath();
			ctx.arc(0, 0, r * .55, 3.6, 5.2);
			ctx.stroke();
			ctx.restore();
		} else if (o.k === "grate") {
			const w = .22 * s, h = .13 * s;
			shadow(X, Y + .03 * s, w * 1.3, h * 1.3, .55);
			ctx.save();
			ctx.translate(X, Y);
			ctx.rotate(o.rot);
			ctx.fillStyle = "#23272d";
			rr(-w, -h, w * 2, h * 2, h * .18);
			ctx.fill();
			ctx.fillStyle = "#050608";
			for (let i = 0; i < 7; i++) {
				rr(-w * .82 + i * w * .273, -h * .72, w * .15, h * 1.44, w * .05);
				ctx.fill();
			}
			ctx.strokeStyle = "rgba(170,190,210,.28)";
			ctx.lineWidth = Math.max(1, s * .008);
			rr(-w, -h, w * 2, h * 2, h * .18);
			ctx.stroke();
			ctx.fillStyle = "rgba(200,220,240,.18)";
			for (let i = 0; i < 5; i++) {
				const a = t * 2 + i * 1.3 + o.ph;
				ctx.beginPath();
				ctx.arc(-w + (i * .37 + t * .3) % 1 * w * 2, -h - 3 - Math.abs(Math.sin(a)) * 4, 1.6, 0, 6.29);
				ctx.fill();
			}
			ctx.restore();
		} else if (o.k === "lan" && G.storm) {
			const r = .065 * s, fl = .85 + .15 * Math.sin(t * 9 + o.ph);
			ctx.globalCompositeOperation = "lighter";
			const g = ctx.createRadialGradient(X, Y, 0, X, Y, r * 4);
			g.addColorStop(0, `rgba(150,210,255,${.5 * fl})`);
			g.addColorStop(1, "rgba(80,140,255,0)");
			ctx.fillStyle = g;
			ctx.beginPath();
			ctx.arc(X, Y, r * 4, 0, 6.29);
			ctx.fill();
			ctx.globalCompositeOperation = "source-over";
			const yy = Y + Math.sin(t * 2 + o.ph) * 1.5, pg = ctx.createRadialGradient(X - r * .35, yy - r * .35, r * .1, X, yy, r * 1.1);
			pg.addColorStop(0, "#ffffff");
			pg.addColorStop(.5, "#dfe9ff");
			pg.addColorStop(1, "#9fb4e6");
			ctx.fillStyle = pg;
			ctx.beginPath();
			ctx.arc(X, yy, r, 0, 6.29);
			ctx.fill();
			ctx.fillStyle = `rgba(255,240,255,${.7 * fl})`;
			ctx.beginPath();
			ctx.arc(X - r * .35, yy - r * .35, r * .25, 0, 6.29);
			ctx.fill();
		} else if (o.k === "lan") {
			const r = .07 * s, fl = .85 + .15 * Math.sin(t * 13 + o.ph) * Math.sin(t * 7.3 + o.ph * 2);
			ctx.globalCompositeOperation = "lighter";
			const g = ctx.createRadialGradient(X, Y, 0, X, Y, r * 4.5);
			g.addColorStop(0, `rgba(255,180,80,${.5 * fl})`);
			g.addColorStop(.35, `rgba(255,120,40,${.16 * fl})`);
			g.addColorStop(1, "rgba(255,90,20,0)");
			ctx.fillStyle = g;
			ctx.beginPath();
			ctx.arc(X, Y, r * 4.5, 0, 6.29);
			ctx.fill();
			ctx.globalCompositeOperation = "source-over";
			ctx.save();
			ctx.translate(X, Y + Math.sin(t * 2 + o.ph) * 1.5);
			ctx.rotate(o.rot * .3);
			ctx.fillStyle = "#3a2414";
			rr(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4, r * .3);
			ctx.fill();
			const pg = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.4);
			pg.addColorStop(0, "#fffbe8");
			pg.addColorStop(.3, "#ffd27a");
			pg.addColorStop(1, "#e2701e");
			ctx.fillStyle = pg;
			rr(-r, -r, r * 2, r * 2, r * .22);
			ctx.fill();
			ctx.strokeStyle = "rgba(90,40,10,.55)";
			ctx.lineWidth = Math.max(1, r * .1);
			ctx.beginPath();
			ctx.moveTo(0, -r);
			ctx.lineTo(0, r);
			ctx.moveTo(-r, 0);
			ctx.lineTo(r, 0);
			ctx.stroke();
			ctx.fillStyle = `rgba(255,255,240,${fl})`;
			ctx.beginPath();
			ctx.arc(0, 0, r * .28, 0, 6.29);
			ctx.fill();
			ctx.restore();
		} else if (o.k === "fly") {
			const pu = .6 + .4 * Math.sin(t * 5 + o.ph * 3);
			ctx.globalCompositeOperation = "lighter";
			const r = .09 * s;
			const g = ctx.createRadialGradient(X, Y, 0, X, Y, r);
			g.addColorStop(0, `rgba(210,255,120,${.55 * pu})`);
			g.addColorStop(1, "rgba(120,255,80,0)");
			ctx.fillStyle = g;
			ctx.beginPath();
			ctx.arc(X, Y, r, 0, 6.29);
			ctx.fill();
			ctx.fillStyle = `rgba(250,255,210,${.9 * pu})`;
			ctx.beginPath();
			ctx.arc(X, Y, Math.max(1.5, s * .012), 0, 6.29);
			ctx.fill();
			ctx.globalCompositeOperation = "source-over";
		}
	}
	function mixc(a, b, t) {
		return `rgb(${a[0] + (b[0] - a[0]) * t | 0},${a[1] + (b[1] - a[1]) * t | 0},${a[2] + (b[2] - a[2]) * t | 0})`;
	}
	function wetc(c, soak, lit) {
		const wet = [
			c[0] * .62,
			c[1] * .7,
			c[2] * .82
		];
		const k = soak / 3 * .85;
		return mixc([
			c[0] + (wet[0] - c[0]) * k,
			c[1] + (wet[1] - c[1]) * k,
			c[2] + (wet[2] - c[2]) * k
		], [
			255,
			226,
			180
		], lit * .3);
	}
	const PLAIN = {
		hull: [
			238,
			228,
			208
		],
		inner: [
			196,
			184,
			160
		],
		left: [
			255,
			251,
			240
		],
		right: [
			214,
			203,
			180
		],
		pattern: null,
		ink: "rgba(80,65,50,.45)",
		flag: null
	};
	/** The look's pattern over the boat's folds (hub). */
	function pattern(lk, L, Wd) {
		const p = lk.pattern;
		if (!p) return;
		ctx.save();
		ctx.beginPath();
		ctx.moveTo(0, -L * .78);
		ctx.lineTo(Wd * .72, -L * .38);
		ctx.lineTo(Wd * .66, L * .45);
		ctx.lineTo(0, L * .74);
		ctx.lineTo(-Wd * .66, L * .45);
		ctx.lineTo(-Wd * .72, -L * .38);
		ctx.closePath();
		ctx.clip();
		ctx.strokeStyle = lk.ink;
		ctx.fillStyle = lk.ink;
		ctx.lineWidth = Math.max(1, u * .007);
		if (p === "lines") {
			ctx.beginPath();
			for (let y = -L; y < L; y += L * .11) {
				ctx.moveTo(-Wd, y);
				ctx.lineTo(Wd * .15, y);
			}
			ctx.stroke();
			ctx.fillRect(Wd * .2, -L * .4, Wd * .4, L * .25);
		} else if (p === "stripes") {
			const cols = lk.stripes;
			const n = cols.length;
			for (let i = 0; i < n; i++) {
				ctx.fillStyle = cols[i];
				ctx.globalAlpha = .75;
				ctx.fillRect(-Wd, -L + i * L * 2 / n, Wd * 2, L * 2 / n + 1);
			}
			ctx.globalAlpha = 1;
		} else if (p === "dots") for (let y = -L; y < L; y += L * .2) for (let x = -Wd; x < Wd; x += Wd * .42) {
			ctx.beginPath();
			ctx.arc(x + ((y / L * 5 | 0) & 1) * Wd * .21, y, Wd * .09, 0, 6.29);
			ctx.fill();
		}
		else if (p === "dash") {
			ctx.setLineDash([L * .07, L * .06]);
			ctx.lineWidth = Math.max(1.5, u * .01);
			ctx.beginPath();
			ctx.moveTo(-Wd * .5, L * .5);
			ctx.quadraticCurveTo(Wd * .6, L * .1, -Wd * .2, -L * .2);
			ctx.quadraticCurveTo(-Wd * .7, -L * .45, Wd * .25, -L * .55);
			ctx.stroke();
			ctx.setLineDash([]);
			ctx.lineWidth = Math.max(1.5, u * .012);
			const x = Wd * .25, y = -L * .55, k = Wd * .12;
			ctx.beginPath();
			ctx.moveTo(x - k, y - k);
			ctx.lineTo(x + k, y + k);
			ctx.moveTo(x + k, y - k);
			ctx.lineTo(x - k, y + k);
			ctx.stroke();
		} else if (p === "stars") for (let i = 0; i < 9; i++) {
			const x = Math.sin(i * 2.4) * Wd * .6, y = Math.cos(i * 1.7) * L * .6, k = Wd * (.07 + i % 3 * .03);
			ctx.beginPath();
			for (let j = 0; j < 10; j++) {
				const a = j * Math.PI / 5 - Math.PI / 2, r = j & 1 ? k * .45 : k;
				ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
			}
			ctx.closePath();
			ctx.fill();
		}
		else if (p === "shine") {
			const g = ctx.createLinearGradient(-Wd, -L, Wd, L);
			g.addColorStop(0, "rgba(255,255,255,0)");
			g.addColorStop(.45 + .1 * Math.sin(G.t * 1.5), "rgba(255,255,230,.55)");
			g.addColorStop(.6 + .1 * Math.sin(G.t * 1.5), "rgba(255,255,255,0)");
			ctx.fillStyle = g;
			ctx.fillRect(-Wd, -L, Wd * 2, L * 2);
		} else if (p === "scales") for (let y = -L; y < L; y += L * .13) for (let x = -Wd; x < Wd; x += Wd * .3) {
			ctx.beginPath();
			ctx.arc(x + ((y / L * 8 | 0) & 1) * Wd * .15, y, Wd * .14, 0, Math.PI);
			ctx.stroke();
		}
		ctx.restore();
	}
	/** A Storm-shop flag on the mast (hub). */
	function drawFlag(f, L, Wd, t) {
		ctx.strokeStyle = "rgba(40,30,20,.85)";
		ctx.lineWidth = Math.max(1, u * .008);
		ctx.beginPath();
		ctx.moveTo(0, -L * .1);
		ctx.lineTo(0, -L * .7);
		ctx.stroke();
		const wv = Math.sin(t * 6) * Wd * .1, top = -L * .7, bot = -L * .4, len = Wd * .85;
		ctx.save();
		ctx.beginPath();
		ctx.moveTo(0, top);
		ctx.lineTo(len, (top + bot) / 2 + wv);
		ctx.lineTo(0, bot);
		ctx.closePath();
		ctx.clip();
		const c = f.colours, w = len, h = bot - top;
		ctx.fillStyle = c[0];
		ctx.fillRect(0, top, w, h);
		if (f.style === "split") {
			ctx.fillStyle = c[1];
			ctx.fillRect(0, top + h / 2, w, h / 2);
		} else if (f.style === "stripes") for (let i = 0; i < 6; i++) {
			ctx.fillStyle = c[i % c.length];
			ctx.fillRect(0, top + i * h / 6, w, h / 6 + .5);
		}
		else if (f.style === "check") {
			const k = h / 4;
			for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) {
				ctx.fillStyle = c[(i + j) % 2];
				ctx.fillRect(i * k, top + j * k, k + .5, k + .5);
			}
		} else if (f.style === "bolt") {
			ctx.fillStyle = c[1];
			ctx.beginPath();
			ctx.moveTo(w * .15, top + h * .1);
			ctx.lineTo(w * .5, top + h * .1);
			ctx.lineTo(w * .3, top + h * .45);
			ctx.lineTo(w * .55, top + h * .45);
			ctx.lineTo(w * .1, top + h * .95);
			ctx.lineTo(w * .25, top + h * .55);
			ctx.lineTo(w * .05, top + h * .55);
			ctx.closePath();
			ctx.fill();
		} else if (f.style === "star") {
			ctx.fillStyle = c[1];
			const x = w * .3, y = (top + bot) / 2, k = h * .32;
			ctx.beginPath();
			for (let j = 0; j < 10; j++) {
				const a = j * Math.PI / 5 - Math.PI / 2, r = j & 1 ? k * .45 : k;
				ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
			}
			ctx.closePath();
			ctx.fill();
		}
		ctx.restore();
	}
	function drawBoat(X, Y) {
		const s = u, t = G.t;
		let sc = 1, al = 1;
		const lk = look || PLAIN;
		if (G.state === "sink") {
			const k = Math.min(1, G.sinkT / 1.4);
			sc = 1 - k * .55;
			al = 1 - k;
		}
		if (G.state === "over" || G.state === "down") return;
		if (G.inv > 0 && G.state === "play" && (G.inv * 10 | 0) % 2) al *= .45;
		const tilt = cl(G.bvx * .12, -.3, .3) + Math.sin(t * 2.1) * .04 + (G.state === "sink" ? G.sinkT * 1.2 : 0);
		const L = .235 * s, Wd = .11 * s, lit = lightAt(G.bx, BY);
		ctx.save();
		ctx.globalAlpha = al;
		shadow(X + .03 * s, Y + .05 * s, L * 1.15, L * .75, .5);
		ctx.translate(X, Y + G.soak * .012 * s);
		ctx.rotate(tilt);
		ctx.scale(sc * (1 - Math.abs(G.bvx) * .03), sc * (1 + Math.sin(t * 3) * .015));
		const P = [
			[0, -L],
			[Wd, -L * .5],
			[Wd * .92, L * .55],
			[0, L * .95],
			[-Wd * .92, L * .55],
			[-Wd, -L * .5]
		];
		ctx.beginPath();
		P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
		ctx.closePath();
		ctx.fillStyle = wetc(lk.hull, G.soak, lit);
		ctx.fill();
		ctx.strokeStyle = "rgba(30,25,20,.7)";
		ctx.lineWidth = Math.max(1, s * .008);
		ctx.stroke();
		ctx.fillStyle = wetc(lk.inner, G.soak, lit);
		ctx.beginPath();
		ctx.moveTo(0, -L * .78);
		ctx.lineTo(Wd * .72, -L * .38);
		ctx.lineTo(Wd * .66, L * .45);
		ctx.lineTo(0, L * .74);
		ctx.lineTo(-Wd * .66, L * .45);
		ctx.lineTo(-Wd * .72, -L * .38);
		ctx.closePath();
		ctx.fill();
		pattern(lk, L, Wd);
		ctx.fillStyle = wetc(lk.left, G.soak, lit);
		ctx.beginPath();
		ctx.moveTo(0, -L * .68);
		ctx.lineTo(-Wd * .42, L * .02);
		ctx.lineTo(0, L * .62);
		ctx.closePath();
		ctx.fill();
		ctx.fillStyle = wetc(lk.right, G.soak, lit);
		ctx.beginPath();
		ctx.moveTo(0, -L * .68);
		ctx.lineTo(Wd * .42, L * .02);
		ctx.lineTo(0, L * .62);
		ctx.closePath();
		ctx.fill();
		ctx.strokeStyle = lk.ink || "rgba(80,65,50,.45)";
		ctx.beginPath();
		ctx.moveTo(0, -L * .68);
		ctx.lineTo(0, L * .62);
		ctx.stroke();
		if (flag) drawFlag(flag, L, Wd, t);
		else if (lk.flag) {
			ctx.strokeStyle = "rgba(40,30,20,.85)";
			ctx.lineWidth = Math.max(1, s * .008);
			ctx.beginPath();
			ctx.moveTo(0, -L * .1);
			ctx.lineTo(0, -L * .62);
			ctx.stroke();
			const wv = Math.sin(t * 6) * Wd * .08;
			ctx.fillStyle = lk.flag;
			ctx.beginPath();
			ctx.moveTo(0, -L * .62);
			ctx.lineTo(Wd * .62, -L * .52 + wv);
			ctx.lineTo(0, -L * .4);
			ctx.closePath();
			ctx.fill();
		}
		if (G.soak) {
			ctx.fillStyle = "rgba(40,60,90,.22)";
			for (let i = 0; i < G.soak * 3; i++) {
				const a = i * 2.4, rr2 = i * .37 % 1 * .6;
				ctx.beginPath();
				ctx.arc(Math.cos(a) * Wd * rr2, Math.sin(a) * L * rr2, Wd * (.18 + i * .29 % 1 * .2), 0, 6.29);
				ctx.fill();
			}
		}
		ctx.restore();
	}
	function draw2D() {
		ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
		ctx.clearRect(0, 0, VW, VH);
		if (!glOK) {
			const g = ctx.createLinearGradient(0, 0, 0, VH);
			g.addColorStop(0, "#0b1626");
			g.addColorStop(1, "#04070d");
			ctx.fillStyle = g;
			ctx.fillRect(0, 0, VW, VH);
			ctx.fillStyle = "#14171c";
			ctx.fillRect(0, 0, cx - u, VH);
			ctx.fillRect(cx + u, 0, VW, VH);
		}
		const sh = G.shake > 0 ? Math.sin(G.t * 90) * G.shake * 10 : 0;
		ctx.translate(sh, 0);
		const order = {
			grate: 0,
			leaf: 1,
			cap: 1,
			lan: 2,
			fly: 3,
			whirl: -1,
			lock: -2
		};
		const os = G.objs.filter((o) => o.a && o.k !== "whirl" && o.k !== "lock" && o.k !== "dock").sort((a, b) => order[a.k] - order[b.k]);
		for (const p of G.parts) if (p.t === "fo") {
			const k = p.l / p.m;
			if (p.c) {
				ctx.fillStyle = `rgba(${p.c[0]},${p.c[1]},${p.c[2]},${.6 * (1 - k)})`;
				if (wake && wake.glow) ctx.globalCompositeOperation = "lighter";
			} else ctx.fillStyle = `rgba(210,225,240,${.22 * (1 - k)})`;
			ctx.beginPath();
			ctx.arc(cx + p.x * u, p.y * u, u * (p.c ? .016 : .012) * (1 + k * 2), 0, 6.29);
			ctx.fill();
			ctx.globalCompositeOperation = "source-over";
		}
		for (const o of G.objs) if (o.a && o.k === "lock") drawLock(o, (o.y + G.S) * u);
		for (const o of G.objs) if (o.a && o.k === "dock") drawDock(o, (o.y + G.S) * u);
		for (const o of os) if (o.k === "grate") drawObj(o, cx + o.px * u, (o.y + G.S) * u);
		for (const o of os) {
			if (o.k === "grate" || o.k === "fly") continue;
			drawObj(o, cx + o.px * u, (o.y + G.S) * u);
		}
		drawBoat(cx + G.bx * u, BY * u);
		for (const o of os) {
			if (o.k !== "fly") continue;
			drawObj(o, cx + o.px * u, (o.y + G.S + Math.cos(G.t * 1.7 + o.ph * 2) * .08) * u);
		}
		ctx.globalCompositeOperation = "lighter";
		for (const p of G.parts) {
			if (p.t === "fo") continue;
			const k = p.l / p.m;
			ctx.fillStyle = p.t === "gl" ? G.storm ? `rgba(170,215,255,${1 - k})` : `rgba(255,200,110,${1 - k})` : `rgba(170,210,255,${.8 * (1 - k)})`;
			ctx.beginPath();
			ctx.arc(cx + p.x * u, p.y * u, Math.max(1.2, u * .012) * (p.t === "gl" ? 1.3 - k : 1), 0, 6.29);
			ctx.fill();
		}
		ctx.globalCompositeOperation = "source-over";
		ctx.strokeStyle = "rgba(190,210,240,1)";
		ctx.lineWidth = 1;
		ctx.lineCap = "round";
		for (const r of rain) {
			ctx.globalAlpha = r.a;
			ctx.beginPath();
			ctx.moveTo(r.x, r.y);
			ctx.lineTo(r.x + r.l * .12, r.y - r.l);
			ctx.stroke();
		}
		ctx.globalAlpha = 1;
		ctx.textAlign = "center";
		ctx.font = `700 ${Math.round(u * .11)}px ui-rounded,system-ui,sans-serif`;
		for (const p of G.pops) {
			ctx.fillStyle = `rgba(255,214,150,${1 - p.t})`;
			ctx.fillText(p.s, cx + p.x * u, p.y * u - p.t * u * .25);
		}
	}
	const LA = /* @__PURE__ */ new Float32Array(64), LCA = /* @__PURE__ */ new Float32Array(48), VA = /* @__PURE__ */ new Float32Array(9);
	function render() {
		if (glOK) {
			let n = 0;
			const put = (x, y, r, i, c) => {
				if (n >= 16) return;
				LA.set([
					x,
					y,
					r,
					i
				], n * 4);
				LCA.set(c, n * 3);
				n++;
			};
			for (const b of G.bursts) {
				if (b.t < 0) continue;
				const k = b.t;
				put(b.x, b.y + G.S, .3 + k * 1.6, (1 - k) * (b.big ? 1.6 : .7), b.big ? G.storm ? [
					.5,
					.75,
					1
				] : [
					1,
					.62,
					.25
				] : [
					.6,
					1,
					.35
				]);
			}
			const gb = 1 + G.glow * .35;
			for (const o of G.objs) {
				if (!o.a || o.k !== "lock" && o.k !== "dock") continue;
				const sy = o.y + G.S;
				if (sy < -1 || sy > HU + 1) continue;
				put(-1.02, sy, .4, .9, [
					1,
					.6,
					.25
				]);
				put(1.02, sy, .4, .9, [
					1,
					.6,
					.25
				]);
			}
			for (const o of G.objs) {
				if (!o.a || o.k !== "lan") continue;
				const sy = o.y + G.S;
				if (sy < -1 || sy > HU + 1) continue;
				put(o.px, sy, .36, (.85 + .15 * Math.sin(G.t * 13 + o.ph)) * gb, G.storm ? [
					.45,
					.7,
					1
				] : [
					1,
					.55,
					.2
				]);
			}
			for (const o of G.objs) {
				if (!o.a || o.k !== "fly") continue;
				const sy = o.y + G.S;
				if (sy < -1 || sy > HU + 1) continue;
				put(o.px, sy, .25, (.4 + .25 * Math.sin(G.t * 5 + o.ph * 3)) * gb, [
					.5,
					1,
					.25
				]);
			}
			VA.fill(0);
			let vn = 0;
			for (const o of G.objs) {
				if (o.k !== "whirl" || vn >= 3) continue;
				const sy = o.y + G.S;
				if (sy < -1.5 || sy > HU + 1.5) continue;
				VA.set([
					o.x,
					sy,
					1
				], vn * 3);
				vn++;
			}
			const sh = G.shake > 0 ? Math.sin(G.t * 90) * G.shake * 10 : 0;
			gl.uniform2f(U.R, gc.width, gc.height);
			gl.uniform2f(U.C, cx + sh, u);
			gl.uniform1f(U.RS, rs);
			gl.uniform1f(U.T, G.t);
			gl.uniform1f(U.S, G.S);
			gl.uniform1f(U.W, G.W);
			gl.uniform1f(U.F, G.flash);
			gl.uniform1f(U.GW, G.glow);
			gl.uniform1f(U.N, n);
			gl.uniform1f(U.HU, HU);
			gl.uniform4fv(U.L, LA);
			gl.uniform3fv(U.LC, LCA);
			const bw = G.state === "over" || G.state === "down" ? 0 : G.state === "sink" ? Math.max(0, 1 - G.sinkT) : 1;
			gl.uniform4f(U.B, G.bx, BY, G.speed, bw);
			gl.uniform3fv(U.V, VA);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		}
		draw2D();
		hud();
	}
	let lastHud = "";
	function ui() {
		lastHud = "";
		hud();
	}
	function hud() {
		const lv = G.lv, far = lv ? Math.round(cl((G.S - G.d0) / lv.length, 0, 1) * 100) : -1;
		const h = {
			state: G.state,
			score: G.score,
			lanterns: G.lan,
			soak: G.soak,
			far
		};
		const id = `${h.state}:${h.score}:${h.lanterns}:${h.soak}:${far}`;
		if (id !== lastHud) {
			lastHud = id;
			hooks.onHud(h);
		}
	}
	resize();
	addEventListener("resize", resize);
	G.S = 0;
	prefill();
	ui();
	const STEP = 1 / 120;
	let last = performance.now(), acc = 0, ft = 0, fc = 0, raf = 0;
	const loop = (now) => {
		if (dead) return;
		raf = requestAnimationFrame(loop);
		const dt = Math.min(.1, (now - last) / 1e3);
		last = now;
		if (cc.clientWidth && (Math.round(cc.clientWidth) !== Math.round(VW) || Math.round(cc.clientHeight) !== Math.round(VH))) resize();
		if (!paused) {
			acc += dt;
			let k = 0;
			while (acc >= STEP && k < 24) {
				step(STEP);
				acc -= STEP;
				k++;
			}
			if (k >= 24) acc = 0;
		}
		render();
		ft += dt;
		fc++;
		if (fc === 90) {
			if (ft / fc > .024 && q > .5) {
				q *= .85;
				setGL();
			}
			ft = 0;
			fc = 0;
		}
	};
	raf = requestAnimationFrame(loop);
	return {
		start,
		bail,
		endSail,
		openLock,
		toTitle,
		setSound,
		setPaused(p) {
			paused = p;
			if (p) for (const k in keys) keys[k] = 0;
		},
		setLook(l) {
			look = l;
		},
		setFlag(f) {
			flag = f;
		},
		setWake(w) {
			wake = w;
		},
		state() {
			return G.state;
		},
		destroy() {
			dead = true;
			cancelAnimationFrame(raf);
			clearInterval(plinkTimer);
			for (const s of loops) try {
				s.stop();
			} catch (e) {}
			loops = [];
			try {
				MG && MG.disconnect();
			} catch (e) {}
			removeEventListener("keydown", onKeyDown);
			removeEventListener("keyup", onKeyUp);
			removeEventListener("blur", onBlur);
			removeEventListener("resize", resize);
			cc.removeEventListener("pointerdown", onDown);
			cc.removeEventListener("pointermove", onMove);
			cc.removeEventListener("pointerup", up);
			cc.removeEventListener("pointercancel", up);
		},
		/** For tests and screenshots: the live state. */
		debug: G
	};
}
//#endregion
//#region src/games/boat/river/RiverCanvas.tsx
/**
* The river on screen: the two canvases (the water shader underneath, the boat, lanterns and rain on top) and the typed
* face of river.ts. The game screen (../BoatGame.tsx) owns everything around it and steers it through `RiverControl`.
*/
var RiverCanvas = (0, import_react.forwardRef)(function RiverCanvas(p, ref) {
	const water = (0, import_react.useRef)(null);
	const top = (0, import_react.useRef)(null);
	const river = (0, import_react.useRef)(null);
	const props = (0, import_react.useRef)(p);
	props.current = p;
	(0, import_react.useEffect)(() => {
		if (!water.current || !top.current) return;
		const r = createRiver(water.current, top.current, {
			onHud: (h) => props.current.onHud(h),
			onSunk: () => props.current.onSunk(),
			onLock: () => props.current.onLock(),
			onOver: (e) => props.current.onOver(e),
			onHome: (e) => props.current.onHome(e)
		});
		river.current = r;
		r.setSound(props.current.sound);
		r.setLook(props.current.look);
		r.setFlag(props.current.flag);
		r.setWake(props.current.wake);
		r.setPaused(props.current.paused);
		return () => {
			r.destroy();
			river.current = null;
		};
	}, []);
	(0, import_react.useEffect)(() => river.current?.setSound(p.sound), [p.sound]);
	(0, import_react.useEffect)(() => river.current?.setLook(p.look), [p.look]);
	(0, import_react.useEffect)(() => river.current?.setFlag(p.flag), [p.flag]);
	(0, import_react.useEffect)(() => river.current?.setWake(p.wake), [p.wake]);
	(0, import_react.useEffect)(() => river.current?.setPaused(p.paused), [p.paused]);
	(0, import_react.useImperativeHandle)(ref, () => ({
		start: (level) => river.current?.start(level ?? null),
		bail: () => river.current?.bail(),
		endSail: () => river.current?.endSail(),
		openLock: (right) => river.current?.openLock(right),
		state: () => river.current?.state() ?? "title",
		toTitle: () => river.current?.toTitle()
	}), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref: water,
		className: "pb-canvas",
		"aria-hidden": "true"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref: top,
		className: "pb-canvas pb-canvas--top",
		"aria-label": "The rainy street river. Drag, move the mouse or use the arrow keys to steer the boat."
	})] });
});
//#endregion
//#region src/games/boat/river/stash.ts
/**
* Paper Boat's own save (the `stash`, kept by the server as { text } and deciding nothing that counts): lanterns (from
* voyages) and pearls (from Storm runs) to spend, the voyages open and their best goes, the best Storm score and the Boat
* Shed's boats, flags and wakes. Plus the looks themselves: the paper a boat is folded
* from, drawn in code by river.ts (colours, a pattern, a flag) with a painted picture in the shed.
*/
var LEVEL_COUNT = LEVELS.length;
/** Lighter and darker shades of one paper colour, for the folds. */
var shades = (c) => {
	const k = (f) => [
		Math.min(255, Math.round(c[0] * f)),
		Math.min(255, Math.round(c[1] * f)),
		Math.min(255, Math.round(c[2] * f))
	];
	return {
		hull: c,
		inner: k(.82),
		left: k(1.08),
		right: k(.9)
	};
};
var LOOKS = [
	{
		id: "newspaper",
		name: "Newspaper",
		price: 25,
		emoji: "📰",
		...shades([
			214,
			212,
			204
		]),
		pattern: "lines",
		ink: "rgba(40,40,45,.55)",
		flag: null
	},
	{
		id: "sky",
		name: "Sky blue",
		price: 40,
		emoji: "💙",
		...shades([
			150,
			200,
			245
		]),
		pattern: null,
		ink: "rgba(30,60,110,.5)",
		flag: "#ffffff"
	},
	{
		id: "leaf",
		name: "Leaf green",
		price: 55,
		emoji: "🍃",
		...shades([
			140,
			205,
			120
		]),
		pattern: null,
		ink: "rgba(30,80,30,.5)",
		flag: "#ffe066"
	},
	{
		id: "sunset",
		name: "Sunset",
		price: 80,
		emoji: "🌅",
		...shades([
			255,
			160,
			110
		]),
		pattern: "stripes",
		ink: "rgba(120,40,30,.5)",
		flag: "#ffe066",
		stripes: [
			"#ff7a59",
			"#ffb14a",
			"#ff5f8f"
		]
	},
	{
		id: "dots",
		name: "Polka dots",
		price: 110,
		emoji: "🩷",
		...shades([
			255,
			150,
			200
		]),
		pattern: "dots",
		ink: "rgba(255,255,255,.85)",
		flag: "#ffffff"
	},
	{
		id: "rainbow",
		name: "Rainbow",
		price: 160,
		emoji: "🌈",
		...shades([
			245,
			245,
			245
		]),
		pattern: "stripes",
		ink: "rgba(60,60,60,.45)",
		flag: "#ff4d6d",
		stripes: [
			"#ff4d4d",
			"#ff9f1c",
			"#ffe14d",
			"#4dd06a",
			"#4da3ff",
			"#9b5de5"
		]
	},
	{
		id: "map",
		name: "Treasure map",
		price: 210,
		emoji: "🗺️",
		...shades([
			232,
			205,
			150
		]),
		pattern: "dash",
		ink: "rgba(190,40,30,.85)",
		flag: "#8b5a2b"
	},
	{
		id: "dragon",
		name: "Dragon scales",
		price: 270,
		emoji: "🐉",
		...shades([
			90,
			175,
			120
		]),
		pattern: "scales",
		ink: "rgba(20,70,40,.7)",
		flag: "#ff6b3d"
	},
	{
		id: "stars",
		name: "Starry night",
		price: 350,
		emoji: "🌟",
		...shades([
			60,
			70,
			140
		]),
		pattern: "stars",
		ink: "rgba(255,230,120,.95)",
		flag: "#ffe066"
	},
	{
		id: "gold",
		name: "Gold foil",
		price: 480,
		emoji: "👑",
		...shades([
			240,
			196,
			80
		]),
		pattern: "shine",
		ink: "rgba(120,80,10,.6)",
		flag: "#d62839"
	}
];
var FLAGS = [
	{
		id: "cherry",
		name: "Cherry red",
		price: 60,
		style: "solid",
		colours: ["#e63946"]
	},
	{
		id: "split",
		name: "Sea and sand",
		price: 100,
		style: "split",
		colours: ["#2a9df4", "#ffd166"]
	},
	{
		id: "candy",
		name: "Candy stripes",
		price: 150,
		style: "stripes",
		colours: [
			"#ff6fa8",
			"#ffffff",
			"#7bdff2"
		]
	},
	{
		id: "check",
		name: "Finish flag",
		price: 220,
		style: "check",
		colours: ["#111111", "#ffffff"]
	},
	{
		id: "bolt",
		name: "Lightning",
		price: 300,
		style: "bolt",
		colours: ["#3a0ca3", "#ffd60a"]
	},
	{
		id: "star",
		name: "Lucky star",
		price: 400,
		style: "star",
		colours: ["#0b3d91", "#ffe066"]
	}
];
var WAKES = [
	{
		id: "bubbles",
		name: "Bubbles",
		price: 80,
		colours: [[
			150,
			220,
			255
		]],
		glow: false
	},
	{
		id: "minty",
		name: "Mint fizz",
		price: 130,
		colours: [[
			140,
			255,
			190
		]],
		glow: true
	},
	{
		id: "candy",
		name: "Candy floss",
		price: 200,
		colours: [[
			255,
			140,
			210
		], [
			190,
			150,
			255
		]],
		glow: true
	},
	{
		id: "fire",
		name: "Fire trail",
		price: 280,
		colours: [[
			255,
			120,
			40
		], [
			255,
			210,
			70
		]],
		glow: true
	},
	{
		id: "gold",
		name: "Gold sparkle",
		price: 380,
		colours: [[
			255,
			215,
			90
		]],
		glow: true
	},
	{
		id: "rainbow",
		name: "Rainbow",
		price: 500,
		colours: [
			[
				255,
				80,
				80
			],
			[
				255,
				170,
				50
			],
			[
				255,
				235,
				80
			],
			[
				90,
				220,
				110
			],
			[
				80,
				160,
				255
			],
			[
				170,
				110,
				240
			]
		],
		glow: true
	}
];
var fresh = () => ({
	lanterns: 0,
	pearls: 0,
	best: 0,
	sails: 0,
	longest: 0,
	looks: [],
	wear: null,
	flags: [],
	flag: null,
	wakes: [],
	wake: null,
	voyages: {},
	open: 1,
	openedOn: ""
});
var count = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
var ids = (v, known) => {
	const ok = new Set(known.map((k) => k.id));
	return Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === "string" && ok.has(x)))] : [];
};
var worn = (v, have) => typeof v === "string" && have.includes(v) ? v : null;
function readStash(text) {
	if (!text) return fresh();
	try {
		const v = JSON.parse(text);
		const looks = ids(v.looks, LOOKS);
		const flags = ids(v.flags, FLAGS);
		const wakes = ids(v.wakes, WAKES);
		const voyages = {};
		if (v.voyages && typeof v.voyages === "object") for (const [k, b] of Object.entries(v.voyages)) {
			const n = Number(k);
			if (!Number.isInteger(n) || n < 1 || n > LEVEL_COUNT || !b || typeof b !== "object") continue;
			const bb = b;
			voyages[k] = {
				stars: Math.min(3, count(bb.stars)),
				lanterns: count(bb.lanterns)
			};
		}
		return {
			lanterns: count(v.lanterns),
			pearls: count(v.pearls),
			best: count(v.best),
			sails: count(v.sails),
			longest: count(v.longest),
			looks,
			wear: worn(v.wear, looks),
			flags,
			flag: worn(v.flag, flags),
			wakes,
			wake: worn(v.wake, wakes),
			voyages,
			open: Math.min(LEVEL_COUNT, Math.max(1, count(v.open))),
			openedOn: typeof v.openedOn === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v.openedOn) ? v.openedOn : ""
		};
	} catch {
		return fresh();
	}
}
var writeStash = (s) => JSON.stringify(s);
/** The stash after a Storm run: its pearls added, the best score and longest sail kept. */
function afterStorm(s, sail) {
	return {
		...s,
		pearls: s.pearls + sail.lanterns,
		best: Math.max(s.best, sail.score),
		sails: s.sails + 1,
		longest: Math.max(s.longest, sail.seconds)
	};
}
/** What reaching a voyage's harbour pays: lanterns past the best so far, and STAR_LANTERNS for each new star. */
function voyagePay(s, n, run) {
	const was = s.voyages[String(n)];
	const newStars = Math.max(0, run.stars - (was?.stars ?? 0));
	return {
		pay: Math.max(0, run.lanterns - (was?.lanterns ?? 0)) + newStars * 10,
		newStars
	};
}
/**
* The stash after reaching a voyage's harbour: the pay added, the best kept, and the next voyage opened if this was the
* newest and none opened today (`tomorrow` when it has to wait for the next NZ day).
*/
function afterVoyage(s, n, run, today) {
	const { pay, newStars } = voyagePay(s, n, run);
	const was = s.voyages[String(n)];
	const best = {
		stars: Math.max(was?.stars ?? 0, run.stars),
		lanterns: Math.max(was?.lanterns ?? 0, run.lanterns)
	};
	let next = {
		...s,
		lanterns: s.lanterns + pay,
		sails: s.sails + 1,
		longest: Math.max(s.longest, run.seconds),
		voyages: {
			...s.voyages,
			[String(n)]: best
		}
	};
	let opened = false;
	let tomorrow = false;
	if (n === s.open && n < LEVEL_COUNT) {
		if (s.openedOn === today) tomorrow = true;
		else {
			next = {
				...next,
				open: s.open + 1,
				openedOn: today
			};
			opened = true;
		}
	}
	return {
		stash: next,
		pay,
		newStars,
		opened,
		tomorrow
	};
}
/** Today in New Zealand, YYYY-MM-DD (a new voyage opens once a NZ day). */
function nzToday(now = /* @__PURE__ */ new Date()) {
	const parts = new Intl.DateTimeFormat("en-NZ", {
		timeZone: "Pacific/Auckland",
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).formatToParts(now);
	const part = (type) => parts.find((x) => x.type === type)?.value ?? "";
	return `${part("year")}-${part("month")}-${part("day")}`;
}
//#endregion
//#region src/games/boat/BoatGame.tsx
/** The painted home card behind "Opening Paper Boat…" (docs/boat-art/config.json), if it's painted yet. */
var COVER = Object.values([boat_default])[0] ?? null;
/** The Boat Shed's painted boats (docs/boat-art/config.json), by look id. */
var LOOK_ART = Object.fromEntries(Object.entries(/* #__PURE__ */ Object.assign({
	"./art/looks/dots.webp": dots_default,
	"./art/looks/dragon.webp": dragon_default,
	"./art/looks/gold.webp": gold_default,
	"./art/looks/leaf.webp": leaf_default,
	"./art/looks/map.webp": map_default,
	"./art/looks/newspaper.webp": newspaper_default,
	"./art/looks/plain.webp": plain_default,
	"./art/looks/rainbow.webp": rainbow_default,
	"./art/looks/sky.webp": sky_default,
	"./art/looks/stars.webp": stars_default,
	"./art/looks/sunset.webp": sunset_default
})).map(([path, url]) => [path.replace(/^.*\/([^/]+)\.webp$/, "$1"), url]));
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
/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
function BoatGame({ backend, trial = false }) {
	const [status, setStatus] = (0, import_react.useState)({ kind: "loading" });
	const [asking, setAsking] = (0, import_react.useState)(null);
	const [answered, setAnswered] = (0, import_react.useState)(0);
	const [toast, setToast] = (0, import_react.useState)(null);
	const [guide, setGuide] = (0, import_react.useState)(null);
	const [help, setHelp] = (0, import_react.useState)(false);
	const [goals, setGoals] = (0, import_react.useState)(false);
	const [screen, setScreen] = (0, import_react.useState)({ kind: "title" });
	const [stash, setStash] = (0, import_react.useState)(() => readStash(null));
	const [hud, setHud] = (0, import_react.useState)({
		state: "title",
		score: 0,
		lanterns: 0,
		soak: 0,
		far: -1
	});
	/** Goes up when a question closes after the server marked it, so the achievement pop-up and Trophy won line look again. */
	const [earnKey, setEarnKey] = (0, import_react.useState)(null);
	const marked = (0, import_react.useRef)(false);
	const { soundOn } = useSound();
	const river = (0, import_react.useRef)(null);
	const visit = (0, import_react.useRef)(null);
	const resolver = (0, import_react.useRef)(null);
	const version = (0, import_react.useRef)(0);
	const saving = (0, import_react.useRef)(Promise.resolve());
	const stashNow = (0, import_react.useRef)(stash);
	stashNow.current = stash;
	/** Fresh tallies for the Goals list (the same numbers the achievements count). */
	const loadTallies = (0, import_react.useCallback)(async () => (await backend.load()).tallies ?? null, [backend]);
	const load = (0, import_react.useCallback)(async () => {
		setStatus({ kind: "loading" });
		try {
			const data = await backend.load();
			if (!data.enabled) return setStatus({ kind: "off" });
			version.current = data.version;
			visit.current = data.visit;
			setAnswered(data.visit?.answered ?? 0);
			setStash(readStash(typeof data.stash?.text === "string" ? data.stash.text : null));
			setStatus({
				kind: "ready",
				data
			});
			if (!data.stash && data.tallies.visits === 0) setGuide(0);
		} catch (e) {
			setStatus({
				kind: "failed",
				why: e instanceof BoatError ? e.message : "Paper Boat couldn’t be reached. Check the internet and try again."
			});
		}
	}, [backend]);
	(0, import_react.useEffect)(() => void load(), [load]);
	const flash = (0, import_react.useCallback)((text) => {
		setToast(text);
		window.setTimeout(() => setToast((t) => t === text ? null : t), 3500);
	}, []);
	const save = (0, import_react.useCallback)((next) => {
		setStash(next);
		stashNow.current = next;
		const text = writeStash(next);
		saving.current = saving.current.then(async () => {
			for (let tries = 0; tries < 2; tries++) try {
				const r = await backend.save(version.current, { text });
				version.current = r.version;
				if (r.ok) return;
			} catch {
				return;
			}
		});
	}, [backend]);
	const ask = (0, import_react.useCallback)(async (activity) => {
		let v = visit.current;
		try {
			if (!v || v.answered >= v.questions.length) {
				v = await backend.start();
				visit.current = v;
				setAnswered(v.answered);
			}
		} catch (e) {
			flash(e instanceof BoatError ? e.message : "Paper Boat couldn’t get a question. Try again in a moment.");
			return null;
		}
		const question = v.questions[v.answered];
		if (!question) return null;
		return new Promise((resolve) => {
			resolver.current = resolve;
			setAsking({
				activity,
				seed: v.seed,
				question
			});
		});
	}, [backend, flash]);
	(0, import_react.useEffect)(() => () => stopSpeaking(), []);
	function finishAsk(right) {
		const resolve = resolver.current;
		resolver.current = null;
		setAsking(null);
		if (marked.current) {
			marked.current = false;
			setEarnKey((k) => (k ?? 0) + 1);
		}
		resolve?.(right);
	}
	const markFailed = (0, import_react.useRef)(false);
	async function mark(a, value, ms) {
		try {
			const r = await backend.answer(a.seed, a.question.slot, value, ms, a.activity);
			const v = visit.current;
			if (!r.again) marked.current = true;
			if (v && v.seed === a.seed && !r.again) {
				v.answered = a.question.slot + 1;
				setAnswered(v.answered);
			}
			if (r.finished) {
				visit.current = null;
				setAnswered(0);
				flash(visitDone(r.points));
				if (soundOn) speak(SAY_VISIT_DONE, VOICE_FOLDER);
			}
			return {
				correct: r.correct,
				fact: factText(a.question.parts, r.answer),
				boxBefore: 0,
				boxAfter: 0,
				answer: r.answer,
				...r.correct ? { reward: rewardLine(a.activity) } : {}
			};
		} catch (e) {
			if (e instanceof BoatError && e.code === "ended") visit.current = null;
			markFailed.current = true;
			return {
				correct: false,
				fact: "",
				boxBefore: 0,
				boxAfter: 0
			};
		}
	}
	const setSail = (level) => {
		setScreen({
			kind: "sail",
			sunk: false,
			level
		});
		river.current?.start(level);
	};
	const toHarbour = () => {
		river.current?.toTitle();
		setScreen({ kind: "title" });
	};
	const onSunk = (0, import_react.useCallback)(() => setScreen((s) => s.kind === "sail" ? {
		...s,
		sunk: true
	} : s), []);
	const onLock = (0, import_react.useCallback)(() => {
		(async () => {
			for (;;) {
				markFailed.current = false;
				const right = await ask("lock");
				if (river.current?.state() !== "lock") return;
				if (right !== false || markFailed.current) return river.current.openLock(right === true);
			}
		})();
	}, [ask]);
	const sailingLevel = (0, import_react.useRef)(null);
	sailingLevel.current = screen.kind === "sail" ? screen.level : null;
	const onOver = (0, import_react.useCallback)((end) => {
		const level = sailingLevel.current;
		if (level) {
			setScreen({
				kind: "lost",
				level,
				far: Math.min(99, Math.round(hudNow.current.far ?? 0))
			});
			return;
		}
		const before = stashNow.current;
		save(afterStorm(before, end));
		setScreen({
			kind: "done",
			end,
			best: end.score > before.best && before.best > 0,
			bonus: end.lanterns > 0 ? "ready" : "tried",
			pearls: end.lanterns
		});
	}, [save]);
	const onHome = (0, import_react.useCallback)((end) => {
		const level = sailingLevel.current;
		if (!level) return;
		const stars = starsFor(end);
		const r = afterVoyage(stashNow.current, level.n, {
			stars,
			lanterns: end.lanterns,
			seconds: end.seconds
		}, nzToday());
		save(r.stash);
		setScreen({
			kind: "home",
			level,
			end,
			stars,
			newStars: r.newStars,
			pay: r.pay,
			opened: r.opened,
			tomorrow: r.tomorrow,
			bonus: r.pay > 0 ? "ready" : "tried"
		});
	}, [save]);
	const hudNow = (0, import_react.useRef)(hud);
	hudNow.current = hud;
	async function bailOut() {
		if (!await ask("bail")) return;
		river.current?.bail();
		setScreen((s) => s.kind === "sail" ? {
			...s,
			sunk: false
		} : s);
	}
	async function bonusAsk() {
		if (screen.kind !== "done" && screen.kind !== "home" || screen.bonus !== "ready") return;
		const s = screen;
		const right = await ask("bonus");
		if (s.kind === "done") {
			const extra = right ? s.pearls * 1 : 0;
			if (right) save({
				...stashNow.current,
				pearls: stashNow.current.pearls + extra
			});
			setScreen({
				...s,
				bonus: right ? "won" : "tried",
				pearls: s.pearls + extra
			});
		} else {
			const extra = right ? s.pay * 1 : 0;
			if (right) save({
				...stashNow.current,
				lanterns: stashNow.current.lanterns + extra
			});
			setScreen({
				...s,
				bonus: right ? "won" : "tried",
				pay: s.pay + extra
			});
		}
	}
	async function buy(id) {
		const look = LOOKS.find((l) => l.id === id);
		if (!look || stash.looks.includes(id) || stash.lanterns < look.price) return;
		if (!await ask("shop")) return;
		const now = stashNow.current;
		save({
			...now,
			lanterns: now.lanterns - look.price,
			looks: [...now.looks, id],
			wear: id
		});
	}
	async function buyFlag(f) {
		if (stash.flags.includes(f.id) || stash.pearls < f.price) return;
		if (!await ask("shop")) return;
		const now = stashNow.current;
		save({
			...now,
			pearls: now.pearls - f.price,
			flags: [...now.flags, f.id],
			flag: f.id
		});
	}
	async function buyWake(w) {
		if (stash.wakes.includes(w.id) || stash.pearls < w.price) return;
		if (!await ask("shop")) return;
		const now = stashNow.current;
		save({
			...now,
			pearls: now.pearls - w.price,
			wakes: [...now.wakes, w.id],
			wake: w.id
		});
	}
	const wear = (id) => save({
		...stash,
		wear: id
	});
	const guideNext = () => {
		if (guide === null) return;
		if (guide >= GUIDE.length - 1) {
			setGuide(null);
			if (soundOn) speak(GUIDE_DONE, VOICE_FOLDER);
		} else setGuide(guide + 1);
	};
	(0, import_react.useEffect)(() => {
		if (guide !== null && soundOn) speak(GUIDE[guide].say, VOICE_FOLDER);
	}, [guide, soundOn]);
	const ready = status.kind === "ready";
	const paused = guide !== null || help || goals;
	const sailing = screen.kind === "sail" ? screen : null;
	const look = LOOKS.find((l) => l.id === stash.wear) ?? null;
	const flagOn = FLAGS.find((f) => f.id === stash.flag) ?? null;
	const wakeOn = WAKES.find((w) => w.id === stash.wake) ?? null;
	const totalStars = Object.values(stash.voyages).reduce((n, b) => n + b.stars, 0);
	const storm = sailing ? !sailing.level : screen.kind === "done";
	const hudLevel = sailing ? sailing.level : screen.kind === "home" || screen.kind === "lost" ? screen.level : null;
	const today = nzToday();
	const waitsForTomorrow = stash.openedOn === today && (stash.voyages[String(stash.open)]?.stars ?? 0) > 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pb-window",
		children: [
			ready && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RiverCanvas, {
				ref: river,
				look,
				flag: flagOn,
				wake: wakeOn,
				paused,
				sound: soundOn,
				onHud: setHud,
				onSunk,
				onLock,
				onOver,
				onHome
			}),
			status.kind !== "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pb-cover pb-cover--painted",
				style: COVER ? { backgroundImage: `url(${COVER})` } : void 0,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pb-card",
					role: "status",
					children: [
						status.kind === "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Opening Paper Boat…" }),
						status.kind === "off" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Your teacher has turned Paper Boat off for now." }),
						status.kind === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: status.why }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "pb-hbtn pb-hbtn--main",
							onClick: () => void load(),
							children: "Try again"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							className: "pb-hbtn",
							href: "#/",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "⌂"
							}), " Back to the hub"]
						})
					]
				})
			}),
			ready && screen.kind === "title" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pb-title",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pb-title__box",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "pb-logo",
							children: "Paper Boat"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "pb-sub",
							children: "A rainy night. A rain-swollen street. One tiny paper boat."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "pb-how",
							children: "Catch lanterns · dodge the bumps · steer with a drag, the mouse or the arrow keys"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pb-row",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "pb-big",
									onClick: () => setScreen({ kind: "voyages" }),
									autoFocus: true,
									children: "⛵ Voyages"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "pb-big pb-big--storm",
									onClick: () => setSail(null),
									children: "⛈️ Storm run"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "pb-big pb-big--quiet",
									onClick: () => setScreen({
										kind: "shed",
										tab: "boats"
									}),
									children: "🎨 Boat Shed"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "pb-best",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"🏮 ",
									stash.lanterns,
									" lanterns"
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
										className: "pb-pearl",
										"aria-hidden": "true"
									}),
									" ",
									stash.pearls,
									" pearls"
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"⭐ ",
									totalStars,
									" of ",
									LEVELS.length * 3
								] }),
								stash.best > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Storm best ", stash.best] })
							]
						})
					]
				})
			}),
			ready && screen.kind === "voyages" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pb-menu",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pb-menu__inner",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "pb-menu__title",
							children: "Voyages"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "pb-menu__sub",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "pb-chip",
								children: [
									"⭐ ",
									totalStars,
									" of ",
									LEVELS.length * 3
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "pb-chip pb-chip--quiet",
								children: "Sail to the harbour. A new voyage opens each day."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
							className: "pb-levels",
							children: LEVELS.map((lv) => {
								const best = stash.voyages[String(lv.n)];
								const open = lv.n <= stash.open;
								const why = lv.n === stash.open + 1 && waitsForTomorrow ? "Opens tomorrow" : `Reach voyage ${lv.n - 1} first`;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: `pb-level${open ? "" : " pb-level--shut"}${lv.n === stash.open && !best ? " pb-level--new" : ""}`,
									disabled: !open,
									onClick: () => setSail(lv),
									"aria-label": open ? `Voyage ${lv.n}, ${lv.name}: ${best ? `${best.stars} of 3 stars` : "not sailed yet"}` : `Voyage ${lv.n}: ${why}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "pb-level__n",
											children: open ? lv.n : "🔒"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "pb-level__name",
											children: lv.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "pb-level__stars",
											"aria-hidden": "true",
											children: open ? [
												1,
												2,
												3
											].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
												className: best && best.stars >= k ? "pb-star pb-star--on" : "pb-star",
												children: "★"
											}, k)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: why })
										}),
										open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "pb-level__locks",
											children: lv.locks ? `${lv.locks} lock gate${lv.locks === 1 ? "" : "s"}` : "No gates"
										})
									]
								}) }, lv.n);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "pb-menu__note",
							children: [
								"⭐ Reach the harbour · ⭐ catch half the lanterns · ⭐ 1 bump or none. Each new star gives ",
								10,
								" lanterns."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "pb-row",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "pb-big pb-big--quiet",
								onClick: () => setScreen({ kind: "title" }),
								children: "Back"
							})
						})
					]
				})
			}),
			ready && screen.kind === "shed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pb-menu",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pb-menu__inner",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "pb-menu__title",
							children: "The Boat Shed"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pb-tabs",
							role: "tablist",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "tab",
								"aria-selected": screen.tab === "boats",
								className: `pb-tab${screen.tab === "boats" ? " pb-tab--on" : ""}`,
								onClick: () => setScreen({
									kind: "shed",
									tab: "boats"
								}),
								children: ["Boats · 🏮 ", stash.lanterns]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "tab",
								"aria-selected": screen.tab === "flags",
								className: `pb-tab${screen.tab === "flags" ? " pb-tab--on" : ""}`,
								onClick: () => setScreen({
									kind: "shed",
									tab: "flags"
								}),
								children: [
									"Flags and wakes · ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
										className: "pb-pearl",
										"aria-hidden": "true"
									}),
									" ",
									stash.pearls
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "pb-menu__sub",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "pb-chip pb-chip--quiet",
								children: [screen.tab === "boats" ? "Voyages earn lanterns." : "Storm runs earn pearls.", " Every buy needs a right answer. A wrong answer keeps what you have."]
							})
						}),
						screen.tab === "boats" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "pb-looks",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: `pb-look${stash.wear === null ? " pb-look--on" : ""}`,
								onClick: () => wear(null),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "pb-look__pic",
										"aria-hidden": "true",
										children: LOOK_ART.plain ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: LOOK_ART.plain,
											alt: ""
										}) : "⛵"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "pb-look__name",
										children: "Plain paper"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "pb-look__price",
										children: stash.wear === null ? "Sailing" : "Sail it"
									})
								]
							}) }), LOOKS.map((l) => {
								const have = stash.looks.includes(l.id);
								const afford = stash.lanterns >= l.price;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: `pb-look${stash.wear === l.id ? " pb-look--on" : ""}`,
									disabled: !have && !afford,
									onClick: () => have ? wear(l.id) : void buy(l.id),
									"aria-label": have ? `${l.name}: ${stash.wear === l.id ? "sailing" : "sail it"}` : `${l.name}: ${l.price} lanterns`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "pb-look__pic",
											"aria-hidden": "true",
											children: LOOK_ART[l.id] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: LOOK_ART[l.id],
												alt: ""
											}) : l.emoji
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "pb-look__name",
											children: l.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "pb-look__price",
											children: have ? stash.wear === l.id ? "Sailing" : "Sail it" : `🏮 ${l.price}`
										})
									]
								}) }, l.id);
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "pb-menu__h",
								children: "Flags"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "pb-looks pb-looks--small",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: `pb-look${stash.flag === null ? " pb-look--on" : ""}`,
									onClick: () => save({
										...stash,
										flag: null
									}),
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "pb-look__pic",
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlagPic, { flag: null })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "pb-look__name",
											children: "The boat's own"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "pb-look__price",
											children: stash.flag === null ? "Flying" : "Fly it"
										})
									]
								}) }), FLAGS.map((f) => {
									const have = stash.flags.includes(f.id);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: `pb-look${stash.flag === f.id ? " pb-look--on" : ""}`,
										disabled: !have && stash.pearls < f.price,
										onClick: () => have ? save({
											...stash,
											flag: f.id
										}) : void buyFlag(f),
										"aria-label": have ? `${f.name}: ${stash.flag === f.id ? "flying" : "fly it"}` : `${f.name}: ${f.price} pearls`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "pb-look__pic",
												"aria-hidden": "true",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlagPic, { flag: f })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "pb-look__name",
												children: f.name
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "pb-look__price",
												children: have ? stash.flag === f.id ? "Flying" : "Fly it" : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
														className: "pb-pearl",
														"aria-hidden": "true"
													}),
													" ",
													f.price
												] })
											})
										]
									}) }, f.id);
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "pb-menu__h",
								children: "Wakes"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "pb-looks pb-looks--small",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: `pb-look${stash.wake === null ? " pb-look--on" : ""}`,
									onClick: () => save({
										...stash,
										wake: null
									}),
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "pb-look__pic",
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WakePic, { wake: null })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "pb-look__name",
											children: "Plain foam"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "pb-look__price",
											children: stash.wake === null ? "On" : "Use it"
										})
									]
								}) }), WAKES.map((w) => {
									const have = stash.wakes.includes(w.id);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: `pb-look${stash.wake === w.id ? " pb-look--on" : ""}`,
										disabled: !have && stash.pearls < w.price,
										onClick: () => have ? save({
											...stash,
											wake: w.id
										}) : void buyWake(w),
										"aria-label": have ? `${w.name}: ${stash.wake === w.id ? "on" : "use it"}` : `${w.name}: ${w.price} pearls`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "pb-look__pic",
												"aria-hidden": "true",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WakePic, { wake: w })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "pb-look__name",
												children: w.name
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "pb-look__price",
												children: have ? stash.wake === w.id ? "On" : "Use it" : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
														className: "pb-pearl",
														"aria-hidden": "true"
													}),
													" ",
													w.price
												] })
											})
										]
									}) }, w.id);
								})]
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pb-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "pb-big",
								onClick: () => setScreen({ kind: "voyages" }),
								children: "⛵ Voyages"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "pb-big pb-big--quiet",
								onClick: () => setScreen({ kind: "title" }),
								children: "Back"
							})]
						})
					]
				})
			}),
			ready && (sailing || screen.kind === "done" || screen.kind === "home" || screen.kind === "lost") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pb-hud",
				"aria-live": "off",
				children: [
					hudLevel ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "pb-far",
						"aria-label": `Voyage ${hudLevel.n}: ${Math.max(0, hud.far)}% of the way to the harbour`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
							hudLevel.n,
							". ",
							hudLevel.name
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "pb-far__bar",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${Math.max(0, hud.far)}%` } })
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "pb-score",
						"aria-label": `Score ${hud.score}`,
						children: hud.score
					}),
					storm ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "pb-chip pb-chip--dark",
						"aria-label": `${hud.lanterns} pearls`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
								className: "pb-pearl",
								"aria-hidden": "true"
							}),
							" ",
							hud.lanterns
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "pb-chip pb-chip--dark",
						"aria-label": `${hud.lanterns} lanterns`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
								className: "pb-lan",
								"aria-hidden": "true"
							}),
							" ",
							hud.lanterns
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "pb-drops",
						"aria-label": `${3 - hud.soak} of 3 dry`,
						children: [
							0,
							1,
							2
						].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
							className: i < hud.soak ? "pb-drop pb-drop--wet" : "pb-drop",
							"aria-hidden": "true"
						}, i))
					})
				]
			}),
			ready && sailing?.sunk && !asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pb-cover pb-cover--soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pb-card pb-dead",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "pb-dead-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "pb-dead-title",
							className: "pb-dead__words",
							children: "Soaked through!"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Answer a maths question to bail out the water and keep sailing." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pb-card__btns",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "pb-hbtn",
								onClick: () => river.current?.endSail(),
								children: sailing.level ? "Stop this voyage" : "End the sail"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "pb-hbtn pb-hbtn--main",
								onClick: () => void bailOut(),
								autoFocus: true,
								children: "🪣 Bail out"
							})]
						})
					]
				})
			}),
			ready && screen.kind === "done" && !asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pb-cover pb-cover--soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pb-card pb-done",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "pb-done-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "pb-done-title",
							children: screen.best ? "New Storm best!" : "What a storm!"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "pb-done__score",
							children: screen.end.score
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
							className: "pb-done__stats",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Pearls" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: ["+", screen.pearls] })] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Sailed" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: [screen.end.seconds, "s"] })] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Best" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: Math.max(stash.best, screen.end.score) })] })
							]
						}),
						screen.bonus === "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "pb-done__note",
							children: [
								"Pearl bonus: a right answer doubles these ",
								screen.end.lanterns,
								" pearls."
							]
						}),
						screen.bonus === "won" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "pb-done__note",
							children: "Bonus won! Double pearls."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "pb-done__note pb-done__note--quiet",
							children: "Pearls buy flags and wakes in the Boat Shed."
						}),
						screen.bonus === "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "double-offer",
							onClick: () => void bonusAsk(),
							autoFocus: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["✨ Double my pearls!", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Answer a maths question" })] })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pb-card__btns",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: screen.bonus === "ready" ? "pb-hbtn double-skip" : "pb-hbtn",
								onClick: () => setScreen({
									kind: "shed",
									tab: "flags"
								}),
								children: "🎨 Boat Shed"
							}), screen.bonus === "ready" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "pb-hbtn double-skip",
								onClick: () => setSail(null),
								children: "Sail again"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "pb-hbtn pb-hbtn--main",
								onClick: () => setSail(null),
								autoFocus: true,
								children: "Sail again"
							})]
						})
					]
				})
			}),
			ready && screen.kind === "home" && !asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pb-cover pb-cover--soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pb-card pb-done",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "pb-home-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "pb-home-title",
							children: "Harbour reached!"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "pb-done__level",
							children: [
								screen.level.n,
								". ",
								screen.level.name
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "pb-done__stars",
							"aria-label": `${screen.stars} of 3 stars`,
							children: [
								1,
								2,
								3
							].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
								className: screen.stars >= k ? "pb-star pb-star--on" : "pb-star",
								"aria-hidden": "true",
								children: "★"
							}, k))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "pb-done__why",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
									className: "pb-ok",
									children: "Reached the harbour"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: screen.end.caught >= Math.ceil(screen.end.spawned * .5) ? "pb-ok" : "",
									children: [
										"Caught ",
										screen.end.caught,
										" of ",
										screen.end.spawned,
										" lanterns (half is ",
										Math.ceil(screen.end.spawned * .5),
										")"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: screen.end.bumps <= 1 ? "pb-ok" : "",
									children: [screen.end.bumps === 0 ? "No bumps" : `${screen.end.bumps} bump${screen.end.bumps === 1 ? "" : "s"}`, " (1 or none for a star)"]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
							className: "pb-done__stats",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Lanterns earned" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: ["+", screen.pay] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "New stars" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: screen.newStars })] })]
						}),
						screen.pay === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "pb-done__note pb-done__note--quiet",
							children: "Beat your best lanterns or win a new star on this voyage to earn more."
						}),
						screen.bonus === "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "pb-done__note",
							children: [
								"🏮 Lantern bonus: a right answer doubles these ",
								screen.pay,
								" lanterns."
							]
						}),
						screen.bonus === "won" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "pb-done__note",
							children: "🏮 Bonus won! Double lanterns."
						}),
						screen.opened && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "pb-done__note",
							children: [
								"⛵ Voyage ",
								screen.level.n + 1,
								" is open!"
							]
						}),
						screen.tomorrow && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "pb-done__note",
							children: [
								"⛵ Voyage ",
								screen.level.n + 1,
								" opens tomorrow."
							]
						}),
						screen.bonus === "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "double-offer",
							onClick: () => void bonusAsk(),
							autoFocus: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["🏮 Double my lanterns!", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Answer a maths question" })] })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pb-card__btns",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: screen.bonus === "ready" ? "pb-hbtn double-skip" : "pb-hbtn",
									onClick: () => {
										river.current?.toTitle();
										setScreen({ kind: "voyages" });
									},
									children: "Voyages"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: screen.bonus === "ready" ? "pb-hbtn double-skip" : "pb-hbtn",
									onClick: () => setSail(screen.level),
									children: "Sail again"
								}),
								screen.bonus === "ready" ? null : screen.opened ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "pb-hbtn pb-hbtn--main",
									onClick: () => setSail(LEVELS[screen.level.n] ?? null),
									autoFocus: true,
									children: "Next voyage"
								}) : null
							]
						})
					]
				})
			}),
			ready && screen.kind === "lost" && !asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pb-cover pb-cover--soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pb-card pb-done",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "pb-lost-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "pb-lost-title",
							children: "So close!"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "pb-done__level",
							children: [
								screen.level.n,
								". ",
								screen.level.name
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"You sailed ",
							screen.far,
							"% of the way to the harbour. The water is the same every try, so you can learn the way."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pb-card__btns",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "pb-hbtn",
								onClick: () => {
									river.current?.toTitle();
									setScreen({ kind: "voyages" });
								},
								children: "Voyages"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "pb-hbtn pb-hbtn--main",
								onClick: () => setSail(screen.level),
								autoFocus: true,
								children: "Try again"
							})]
						})
					]
				})
			}),
			ready && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pb-top",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {
						onHelp: () => setHelp(true),
						onGoals: () => setGoals(true),
						onBack: screen.kind === "shed" || screen.kind === "voyages" || screen.kind === "done" || screen.kind === "home" || screen.kind === "lost" ? toHarbour : null
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "pb-visit",
						"aria-label": visitLine(answered),
						children: [Array.from({ length: 5 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `pb-dot ${i < answered ? "pb-dot--done" : ""}`,
							"aria-hidden": "true"
						}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "pb-visit__words",
							children: visitLine(answered)
						})]
					})]
				}),
				toast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "pb-toast",
					role: "status",
					children: toast
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["boat"],
					watch: earnKey,
					off: trial
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: ["boat"],
					watch: earnKey,
					off: trial
				})
			] }),
			asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: shown(asking.question),
				title: MOMENT_TITLE[asking.activity],
				note: storm && (asking.activity === "lock" || asking.activity === "bonus") ? STORM_LINE[asking.activity] : MOMENT_LINE[asking.activity],
				spot: "boat",
				onSubmit: (value, ms) => mark(asking, value, ms),
				onDone: (res) => finishAsk(res.correct)
			}),
			guide !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pb-cover pb-cover--soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pb-card pb-guide",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "pb-guide-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "pb-guide__count",
							children: [
								guide + 1,
								" of ",
								GUIDE.length
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "pb-guide-title",
							children: GUIDE[guide].title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: GUIDE[guide].say }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pb-card__btns",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "pb-hbtn",
									onClick: () => speak(GUIDE[guide].say, "voice/boat/"),
									children: "Hear it"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "pb-hbtn",
									onClick: () => setGuide(null),
									children: "Skip"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "pb-hbtn pb-hbtn--main",
									onClick: guideNext,
									autoFocus: true,
									children: guide >= GUIDE.length - 1 ? "Let’s go!" : "Next"
								})
							]
						})
					]
				})
			}),
			goals && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Goals, {
				load: loadTallies,
				onClose: () => setGoals(false)
			}),
			help && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pb-cover pb-cover--soft",
				onClick: () => setHelp(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pb-card pb-help",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "pb-help-title",
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "pb-help-title",
							children: "How to play"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: HOW_TO_PLAY.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "pb-say",
							onClick: () => speak(line, "voice/boat/"),
							"aria-label": "Hear it",
							children: "🔈"
						}), line] }, line)) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pb-card__btns",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "pb-hbtn",
								onClick: () => {
									setHelp(false);
									setGuide(0);
								},
								children: "Replay the guide"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "pb-hbtn pb-hbtn--main",
								onClick: () => setHelp(false),
								autoFocus: true,
								children: "Close"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "pb-credit",
							children: "Paper Boat is by heybono, MIT licence: github.com/heybono/paper-boat. The rainy street, the water, the rules and the sounds are from that game; the voyages, harbours, lock gates, pearls, the Boat Shed and the pictures were added for Games Hub."
						})
					]
				})
			})
		]
	});
}
/** The Storm run's lines where pearls stand in for lanterns. */
var STORM_LINE = {
	lock: `Answer right to open the gate, for 5 pearls and calmer water.`,
	bonus: "Answer right to double the pearls from this storm."
};
function rewardLine(activity) {
	switch (activity) {
		case "bail": return "Bailed out! Keep sailing.";
		case "lock": return `The gate opens! +5 and calmer water.`;
		case "bonus": return "Bonus! Doubled.";
		case "shop": return "Bought! Set sail in style.";
	}
}
/** A shop flag, drawn like the one on the mast. */
function FlagPic({ flag }) {
	const c = flag?.colours ?? ["#ffe066"];
	const id = `pbf-${flag?.id ?? "own"}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 60 60",
		className: "pb-flagpic",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("clipPath", {
				id,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M18 10 L50 22 L18 34 Z" })
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "15",
				y: "8",
				width: "3",
				height: "44",
				rx: "1.5",
				fill: "#5b4632"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
				clipPath: `url(#${id})`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "18",
						y: "10",
						width: "32",
						height: "24",
						fill: c[0]
					}),
					flag?.style === "split" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "18",
						y: "22",
						width: "32",
						height: "12",
						fill: c[1]
					}),
					flag?.style === "stripes" && [
						0,
						1,
						2,
						3,
						4,
						5
					].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: "18",
						y: 10 + i * 4,
						width: "32",
						height: "4",
						fill: c[i % c.length]
					}, i)),
					flag?.style === "check" && [
						0,
						1,
						2,
						3,
						4,
						5,
						6,
						7
					].flatMap((i) => [
						0,
						1,
						2,
						3,
						4,
						5
					].map((j) => (i + j) % 2 ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: 18 + i * 4,
						y: 10 + j * 4,
						width: "4",
						height: "4",
						fill: c[1]
					}, `${i}-${j}`))),
					flag?.style === "bolt" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M22 12 L32 12 L27 20 L33 20 L21 33 L25 23 L20 23 Z",
						fill: c[1]
					}),
					flag?.style === "star" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						d: "M27 15 L28.8 20 L34 20 L29.8 23 L31.4 28 L27 25 L22.6 28 L24.2 23 L20 20 L25.2 20 Z",
						fill: c[1]
					})
				]
			})
		]
	});
}
/** A shop wake: a curl of foam in its colours. */
function WakePic({ wake }) {
	const cols = wake ? wake.colours.map(([r, g, b]) => `rgb(${r},${g},${b})`) : ["rgb(210,225,240)"];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 60 60",
		className: "pb-wakepic",
		children: [Array.from({ length: 9 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: 30 + Math.sin(i * .9) * 9,
			cy: 12 + i * 5,
			r: 2.2 + i * .45,
			fill: cols[i % cols.length],
			opacity: 1 - i * .08
		}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M30 4 L36 14 L34 20 L26 20 L24 14 Z",
			fill: "#efe6d2",
			stroke: "#3a2f25",
			strokeWidth: "1"
		})]
	});
}
//#endregion
//#region src/games/boat/BoatPlay.tsx
/** Paper Boat in the hub, on the school's `boat` server function (src/data/boat.ts). */
function BoatPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BoatGame, { backend: liveBoat });
}
//#endregion
export { BoatPlay };

import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { Da as MOMENT_LINE, Ea as KleptoError, Oa as MOMENT_TITLE, Ta as liveKlepto } from "./registry-CrLE76EO.js";
import { t as sharedAudio } from "./audio-ZrG5zczU.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { t as MusicButton } from "./GameMusic-D725CURl.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { t as klepto_default } from "./klepto-Q7X763Rg.js";
//#region src/games/klepto/words.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Every fixed line KleptoKitty shows and Bella can say (docs/KLEPTO-PLAN.md): the welcome guide, the heist lines and
* How to play (its numbers read from shared/klepto/config.ts). The screens use these words and voiceLines.ts builds the
* clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here
* (the question pop-up has its own Hear it).
*/
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/klepto/";
/** The welcome guide, one card at a time (first go, and again from How to play). */
var GUIDE = [
	{
		title: "Welcome to KleptoKitty!",
		say: "Welcome to KleptoKitty! You are a sneaky cat burglar. Swipe, or use the arrow keys, to slide through the mansion."
	},
	{
		title: "Slide, grab, escape",
		say: "The cat slides until it hits a wall. Find the key, grab the loot, then escape through the door."
	},
	{
		title: "Watch out!",
		say: "Do not let the guard dogs see you. Stay out of red lasers and away from spikes."
	},
	{
		title: "Maths moments",
		say: "Caught? Answer a maths question for a second chance. Out of time? Answer for extra time. After a mansion, crack the safe for double loot."
	}
];
var GUIDE_DONE = "Time for a heist!";
var SAY_VISIT_DONE = "Heist finished! Well done.";
/** The heist line beside the buttons. */
var visitLine = (answered) => `Heist: ${answered} of 5`;
var visitDone = (points) => `Heist finished! +${points} points`;
var HOW_TO_PLAY = [
	"Swipe on a screen, drag with the mouse, or use the arrow keys or W A S D. The cat slides until it hits a wall.",
	"Find the key, grab the loot, then escape through the door. Without the key the door stays locked.",
	"Guard dogs shine a torch ahead. If one sees you, it chases you. Red lasers and floor spikes stop you too.",
	`You have 30 seconds in each mansion.`,
	"Caught, zapped or spiked? Answer a maths question for a second chance from your last stop.",
	`Out of time? Answer a maths question for 10 more seconds.`,
	"After each mansion, crack the safe: a right answer doubles the diamonds from that mansion.",
	"Spend diamonds on hats in the Wardrobe. Every buy needs a right answer. A wrong answer keeps your diamonds.",
	"Earn stars: one for escaping, one for all the loot, one for escaping in 20 seconds or less.",
	"One new mansion opens each day. Escape all twenty to open the night heists.",
	`A heist is 5 maths moments. Finish one for 2 points, plus 1 for each right answer.`
];
//#endregion
//#region src/games/klepto/Goals.tsx
/**
* KleptoKitty's Goals list: every achievement and the trophy with how far along the pupil is and what to do. Progress comes
* from the server's tallies (the same numbers the achievements are counted from). 
*/
var import_jsx_runtime = require_jsx_runtime();
/** The same goals as the migration (20261218184704_klepto.sql: achievements and the trophy). */
var GOALS = [
	{
		emoji: "🐈",
		name: "First Heist",
		how: "Finish your first heist (answer 5 maths questions).",
		measure: "visits",
		goal: 1
	},
	{
		emoji: "😺",
		name: "Nine Lives",
		how: "When you are caught, answer right for a second chance.",
		measure: "life",
		goal: 1
	},
	{
		emoji: "⏱️",
		name: "Beat the Clock",
		how: "Win extra time 5 times.",
		measure: "clock",
		goal: 5
	},
	{
		emoji: "🔐",
		name: "Safecracker",
		how: "Crack 10 safes after a mansion.",
		measure: "safe",
		goal: 10
	},
	{
		emoji: "🎩",
		name: "Fancy Cat",
		how: "Buy 5 looks in the Wardrobe.",
		measure: "shop",
		goal: 5
	},
	{
		emoji: "🐾",
		name: "Slippery Cat",
		how: "Win a second chance 25 times.",
		measure: "life",
		goal: 25
	},
	{
		emoji: "💎",
		name: "Master Thief",
		how: "Finish 25 heists.",
		measure: "visits",
		goal: 25
	},
	{
		emoji: "🌙",
		name: "Night Prowler",
		how: "Finish a heist on 10 different days.",
		measure: "days",
		goal: 10
	},
	{
		emoji: "🏆",
		name: "Golden Paw Trophy",
		how: "Finish a heist on 20 different days.",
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
		className: "kk-cover kk-cover--soft",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "kk-card kk-goals",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "kk-goals-title",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "kk-goals-title",
					children: "Goals"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "kk-goals__sub",
					children: "Things to do in KleptoKitty. Second chances, extra time, safes and Wardrobe buys each need one maths answer."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "kk-goals__list",
					children: GOALS.map((g) => {
						const have = tallies ? Math.min(g.goal, tallies[g.measure]) : 0;
						const done = !!tallies && have >= g.goal;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: `kk-goal${done ? " kk-goal--done" : ""}${g.trophy ? " kk-goal--trophy" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "kk-goal__emoji",
									"aria-hidden": "true",
									children: done ? "✅" : g.emoji
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "kk-goal__words",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: g.name }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: g.how }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "kk-goal__bar",
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${have / g.goal * 100}%` } })
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "kk-goal__count",
									children: tallies ? `${have}/${g.goal}` : "…"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "kk-say",
									onClick: () => speak(`${g.name}. ${g.how}`, VOICE_FOLDER),
									"aria-label": `Hear: ${g.name}`,
									children: "🔈"
								})
							]
						}, g.name);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "kk-card__btns",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "kk-hbtn kk-hbtn--main",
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
//#region src/games/klepto/HubButtons.tsx
/**
* KleptoKitty fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to the
* hub, How to play and the sound switch sit on the game instead (top left; the clock and loot sit top right).
*/
function HubButtons({ onHelp, onGoals, onBack }) {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "kk-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "kk-hbtn",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "kk-hbtn__word",
					children: "Hub"
				})]
			}),
			onBack && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "kk-hbtn",
				onClick: onBack,
				"aria-label": "Back to the mansions",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "🏰"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "kk-hbtn__word",
					"aria-hidden": "true",
					children: "Mansions"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "kk-hbtn",
				onClick: onGoals,
				"aria-label": "Goals",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "🏆"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "kk-hbtn__word",
					"aria-hidden": "true",
					children: "Goals"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "kk-hbtn",
				onClick: onHelp,
				"aria-label": "How to play",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: "kk-hbtn__icon",
					children: "?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "kk-hbtn__word",
					"aria-hidden": "true",
					children: "How to play"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "kk-hbtn",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "kk-sr",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MusicButton, { className: "kk-hbtn" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "kk-hbtn" })
		]
	});
}
var CAT_SPEED = .5;
var CAT_SIZE = .5;
var DOG_SPEED = .1;
var DOG_SIZE = .9;
var DOG_SIGHT = 8;
var CAMERA_TURN = .01;
var CAMERA_REACH = 6;
var SAFE_FRAMES = 120;
var DEATH_WORDS = {
	caught: "Caught!",
	zapped: "Zapped!",
	spiked: "Spiked!",
	time: "Time up!"
};
var STEP = {
	up: [0, 1],
	down: [0, -1],
	left: [-1, 0],
	right: [1, 0]
};
var Mansion = class {
	width;
	height;
	walls;
	loot = [];
	dogs = [];
	cameras = [];
	spikes = [];
	key;
	exit;
	start;
	/** The cat's tile, and how far (0..1) it has slid towards the next one. */
	cat;
	dir = null;
	progress = 0;
	facingLeft = false;
	/** The tile its last slide started from (a second chance puts it back here). */
	lastStop;
	hasKey = false;
	/** Frames since the key was taken (it flies off for 50). */
	keyFlight = 0;
	lockedOut = 0;
	moves = 0;
	taken = 0;
	/** Frames played, and the clock's length in frames. */
	frame = 0;
	limit = 1800;
	safeFrames = 0;
	dead = null;
	out = false;
	/** One press kept from while the cat was sliding. */
	queued = null;
	/** Sounds this frame, for the game to play. */
	sounds = [];
	constructor(rows) {
		this.height = rows.length;
		this.width = rows[0].length;
		this.walls = rows.map((r) => [...r].map((c) => c === "1"));
		let key = null;
		let exit = null;
		let start = null;
		let lootCount = 0;
		rows.forEach((r, y) => [...r].forEach((c, x) => {
			if (c === "P") start = {
				x,
				y
			};
			else if (c === "K") key = {
				x,
				y
			};
			else if (c === "E") exit = {
				x,
				y
			};
			else if (c === "L") this.loot.push({
				x,
				y,
				kind: (x * 7 + y * 3 + lootCount++) % 4,
				taken: false
			});
			else if (c === "D") this.dogs.push(newDog(x, y));
			else if (c === "S") this.spikes.push({
				x,
				y
			});
			else if (c === "C") this.cameras.push({
				pos: {
					x: x + .5,
					y: y + .5
				},
				angle: 0,
				end: {
					x: x + .5,
					y: y + .5
				},
				hitWall: false
			});
		}));
		if (!start || !key || !exit) throw new Error("A mansion needs a cat, a key and a way out.");
		this.start = start;
		this.key = key;
		this.exit = exit;
		this.cat = { ...this.start };
		this.lastStop = { ...this.start };
	}
	get levelLoot() {
		return this.loot.length;
	}
	/** Seconds left on the clock (whole, as shown). */
	get secondsLeft() {
		return Math.max(0, Math.ceil((this.limit - this.frame) / 60));
	}
	get playing() {
		return !this.dead && !this.out;
	}
	get moving() {
		return this.dir !== null;
	}
	/** The cat's middle, where it is drawn and what dogs and lasers touch. */
	catPos() {
		const [dx, dy] = this.dir ? STEP[this.dir] : [0, 0];
		return {
			x: this.cat.x + .5 + dx * this.progress,
			y: this.cat.y + .5 + dy * this.progress
		};
	}
	isWall(x, y) {
		if (x < 0 || y < 0 || x >= this.width || y >= this.height) return true;
		return this.walls[y][x];
	}
	results() {
		return {
			seconds: Math.floor(this.frame / 60),
			loot: this.taken,
			levelLoot: this.levelLoot,
			moves: this.moves
		};
	}
	/** A swipe, key or tap. Taken now if the cat is still, else kept for when it stops. */
	press(d) {
		if (!this.playing) return;
		if (this.dir) this.queued = d;
		else this.go(d);
	}
	go(d) {
		const [dx, dy] = STEP[d];
		if (this.isWall(this.cat.x + dx, this.cat.y + dy)) return;
		if (!this.hasKey && this.cat.x + dx === this.key.x && this.cat.y + dy === this.key.y) {
			this.takeKey();
			return;
		}
		if (d !== this.dir) this.moves += 1;
		this.lastStop = { ...this.cat };
		this.dir = d;
		this.progress = 0;
		if (dx) this.facingLeft = dx < 0;
	}
	takeKey() {
		this.hasKey = true;
		this.sounds.push("key");
	}
	/** One frame (1/60 s). */
	step() {
		this.sounds = [];
		if (!this.playing) return;
		this.frame += 1;
		if (this.safeFrames > 0) this.safeFrames -= 1;
		if (this.hasKey) this.keyFlight += 1;
		if (this.lockedOut > 0) this.lockedOut -= 1;
		this.moveCat();
		if (!this.playing) return;
		for (const dog of this.dogs) this.moveDog(dog);
		for (const cam of this.cameras) this.turnCamera(cam);
		this.checkDanger();
		if (this.playing && this.frame >= this.limit) this.die("time");
	}
	moveCat() {
		if (!this.dir) {
			if (this.queued) {
				const q = this.queued;
				this.queued = null;
				this.go(q);
			}
			return;
		}
		this.progress += CAT_SPEED;
		if (this.progress < 1) return;
		const [dx, dy] = STEP[this.dir];
		this.cat = {
			x: this.cat.x + dx,
			y: this.cat.y + dy
		};
		this.progress = 0;
		if (this.frame % 6 === 0) this.sounds.push("step");
		this.enterTile();
		if (!this.playing) return;
		const nx = this.cat.x + dx;
		const ny = this.cat.y + dy;
		if (this.isWall(nx, ny)) return this.stop();
		if (!this.hasKey && nx === this.key.x && ny === this.key.y) {
			this.takeKey();
			this.stop();
		}
	}
	stop() {
		this.dir = null;
		this.progress = 0;
		if (this.queued) {
			const q = this.queued;
			this.queued = null;
			this.go(q);
		}
	}
	enterTile() {
		const { x, y } = this.cat;
		for (const l of this.loot) if (!l.taken && l.x === x && l.y === y) {
			l.taken = true;
			this.taken += 1;
			this.sounds.push("pickup");
		}
		if (x === this.exit.x && y === this.exit.y) {
			if (this.hasKey) {
				this.out = true;
				this.dir = null;
				this.sounds.push("open");
			} else this.lockedOut = 60;
		}
	}
	dogBlocked(x, y) {
		const h = DOG_SIZE / 2;
		const left = Math.floor(x - h);
		const right = Math.floor(x + h - 1e-6);
		const bottom = Math.floor(y - h);
		const top = Math.floor(y + h - 1e-6);
		for (let ty = bottom; ty <= top; ty++) for (let tx = left; tx <= right; tx++) if (this.isWall(tx, ty)) return true;
		return false;
	}
	moveDog(dog) {
		if (dog.chasing) {
			const c = this.catPos();
			const vx = c.x >= dog.pos.x ? DOG_SPEED : -.1;
			const vy = c.y >= dog.pos.y ? DOG_SPEED : -.1;
			if (!this.dogBlocked(dog.pos.x + vx, dog.pos.y)) dog.pos.x += vx;
			if (!this.dogBlocked(dog.pos.x, dog.pos.y + vy)) dog.pos.y += vy;
			dog.facing = dog.pos.x >= c.x ? -1 : 1;
			return;
		}
		const nx = dog.pos.x + DOG_SPEED * dog.dir;
		if (this.dogBlocked(nx, dog.pos.y)) dog.dir *= -1;
		else dog.pos.x = nx;
		dog.facing = dog.dir;
		if (this.frame < 5) return;
		let reach = DOG_SIGHT;
		for (let d = .25; d <= DOG_SIGHT; d += .25) if (this.isWall(Math.floor(dog.pos.x + d * dog.facing), Math.floor(dog.pos.y))) {
			reach = d;
			break;
		}
		dog.sight = {
			x: dog.pos.x + reach * dog.facing,
			y: dog.pos.y
		};
		if (this.safeFrames > 0) return;
		const c = this.catPos();
		const ahead = (c.x - dog.pos.x) * dog.facing;
		if (Math.abs(c.y - dog.pos.y) < CAT_SIZE / 2 && ahead > -.5 / 2 && ahead < reach + CAT_SIZE / 2) {
			dog.chasing = true;
			this.sounds.push("spotted");
		}
	}
	turnCamera(cam) {
		cam.angle += CAMERA_TURN;
		const dx = Math.cos(cam.angle);
		const dy = Math.sin(cam.angle);
		let reach = CAMERA_REACH;
		cam.hitWall = false;
		for (let d = .05; d <= CAMERA_REACH; d += .05) if (this.isWall(Math.floor(cam.pos.x + dx * d), Math.floor(cam.pos.y + dy * d))) {
			reach = Math.max(0, d - .2);
			cam.hitWall = true;
			break;
		}
		cam.end = {
			x: cam.pos.x + dx * reach,
			y: cam.pos.y + dy * reach
		};
	}
	/** Are the spikes up this frame? (All together, as in the original.) */
	spikesUp() {
		return Math.sin(this.frame / 60) > .5;
	}
	/** How high the spikes stand (-1..1), for drawing. */
	spikeWave() {
		return Math.sin(this.frame / 60);
	}
	checkDanger() {
		if (this.safeFrames > 0) return;
		const c = this.catPos();
		const touch = 1.4 / 2;
		for (const dog of this.dogs) if (Math.abs(dog.pos.x - c.x) < touch && Math.abs(dog.pos.y - c.y) < touch) return this.die("caught");
		for (const cam of this.cameras) if (segmentHitsBox(cam.pos, cam.end, c, CAT_SIZE / 2)) return this.die("zapped");
		if (this.spikesUp()) {
			for (const s of this.spikes) if (Math.abs(s.x + .5 - c.x) < .6 && Math.abs(s.y + .5 - c.y) < .6) return this.die("spiked");
		}
	}
	die(why) {
		this.dead = why;
		this.dir = null;
		this.queued = null;
		this.sounds.push(why === "time" ? "siren" : "hit");
		if (why === "caught") this.sounds.push("siren");
	}
	/** A right "Nine lives" answer: back to the last stop, dogs back on patrol, two seconds safe. */
	secondChance() {
		if (!this.dead || this.dead === "time") return;
		this.dead = null;
		this.cat = { ...this.lastStop };
		this.dir = null;
		this.progress = 0;
		for (const dog of this.dogs) Object.assign(dog, newDog(dog.start.x - .5, dog.start.y - .5));
		this.safeFrames = SAFE_FRAMES;
	}
	/** A right "Extra time" answer. */
	addTime(seconds) {
		if (this.dead !== "time") return;
		this.dead = null;
		this.limit = this.frame + seconds * 60;
	}
};
function newDog(x, y) {
	const pos = {
		x: x + .5,
		y: y + .5
	};
	return {
		start: { ...pos },
		pos: { ...pos },
		dir: 1,
		facing: 1,
		chasing: false,
		sight: { ...pos }
	};
}
/** Does the line from a to b pass through the square of half-size h round c? */
function segmentHitsBox(a, b, c, h) {
	let t0 = 0;
	let t1 = 1;
	const d = {
		x: b.x - a.x,
		y: b.y - a.y
	};
	for (const [p, q] of [
		[-d.x, a.x - (c.x - h)],
		[d.x, c.x + h - a.x],
		[-d.y, a.y - (c.y - h)],
		[d.y, c.y + h - a.y]
	]) {
		if (p === 0) {
			if (q < 0) return false;
			continue;
		}
		const r = q / p;
		if (p < 0) {
			if (r > t1) return false;
			if (r > t0) t0 = r;
		} else {
			if (r < t0) return false;
			if (r < t1) t1 = r;
		}
	}
	return true;
}
/** Every tile the cat can stop on and pass over from its start, with and without the key: used to check made-up mansions. */
function canEscape(rows) {
	const m = new Mansion(rows);
	const seen = /* @__PURE__ */ new Set();
	const queue = [{
		...m.start,
		key: false
	}];
	while (queue.length) {
		const s = queue.shift();
		const id = `${s.x},${s.y},${s.key}`;
		if (seen.has(id)) continue;
		seen.add(id);
		for (const [dx, dy] of Object.values(STEP)) {
			let { x, y } = s;
			let key = s.key;
			for (;;) {
				const nx = x + dx;
				const ny = y + dy;
				if (m.isWall(nx, ny)) break;
				if (!key && nx === m.key.x && ny === m.key.y) {
					key = true;
					break;
				}
				x = nx;
				y = ny;
				if (key && x === m.exit.x && y === m.exit.y) return true;
			}
			if (x !== s.x || y !== s.y || key !== s.key) queue.push({
				x,
				y,
				key
			});
		}
	}
	return false;
}
/** Tiles the cat can pass over (any slide, with or without the key): where made-up loot may go. */
function passable(rows) {
	const m = new Mansion(rows);
	const seen = /* @__PURE__ */ new Set();
	const over = /* @__PURE__ */ new Set();
	const queue = [{
		...m.start,
		key: false
	}];
	while (queue.length) {
		const s = queue.shift();
		const id = `${s.x},${s.y},${s.key}`;
		if (seen.has(id)) continue;
		seen.add(id);
		for (const [dx, dy] of Object.values(STEP)) {
			let { x, y } = s;
			let key = s.key;
			for (;;) {
				const nx = x + dx;
				const ny = y + dy;
				if (m.isWall(nx, ny)) break;
				if (!key && nx === m.key.x && ny === m.key.y) {
					key = true;
					break;
				}
				x = nx;
				y = ny;
				over.add(`${x},${y}`);
			}
			if (x !== s.x || y !== s.y || key !== s.key) queue.push({
				x,
				y,
				key
			});
		}
	}
	return over;
}
/**
* Can one run take every piece of loot and still get out? (James, 21 Dec 2026: some mansions had loot in rooms the cat
* could slide into but never leave, or past the way out, so "all the loot" could not be done.)
* Every stop the cat can reach (tile, key or not) is a point and every slide a line carrying the loot it passes; points that
* can all reach each other are one group (any loot inside a group can be taken, as often as wanted), groups lead one way to
* other groups, and a slide into the way out with the key ends the run. Yes if some walk through the groups to the way out
* passes every piece of loot.
*/
function canTakeAllLoot(rows) {
	const m = new Mansion(rows);
	const lootAt = new Map(m.loot.map((l, i) => [`${l.x},${l.y}`, 1n << BigInt(i)]));
	const all = (1n << BigInt(m.loot.length)) - 1n;
	const ids = /* @__PURE__ */ new Map();
	const stops = [];
	const slides = [];
	const ways = [];
	const stopId = (x, y, key) => {
		const id = `${x},${y},${key}`;
		let n = ids.get(id);
		if (n === void 0) {
			n = stops.length;
			ids.set(id, n);
			stops.push({
				x,
				y,
				key
			});
			slides.push([]);
			ways.push([]);
		}
		return n;
	};
	stopId(m.start.x, m.start.y, false);
	for (let i = 0; i < stops.length; i++) {
		const s = stops[i];
		for (const [dx, dy] of Object.values(STEP)) {
			let { x, y, key } = s;
			let loot = 0n;
			let out = false;
			for (;;) {
				const nx = x + dx;
				const ny = y + dy;
				if (m.isWall(nx, ny)) break;
				if (!key && nx === m.key.x && ny === m.key.y) {
					key = true;
					break;
				}
				x = nx;
				y = ny;
				loot |= lootAt.get(`${x},${y}`) ?? 0n;
				if (key && x === m.exit.x && y === m.exit.y) {
					out = true;
					break;
				}
			}
			if (out) ways[i].push(loot);
			else if (x !== s.x || y !== s.y || key !== s.key) slides[i].push({
				to: stopId(x, y, key),
				loot
			});
		}
	}
	const order = new Array(stops.length).fill(-1);
	const low = new Array(stops.length).fill(0);
	const group = new Array(stops.length).fill(-1);
	const onStack = new Array(stops.length).fill(false);
	const stack = [];
	let count = 0;
	let groups = 0;
	const visit = (v) => {
		order[v] = low[v] = count++;
		stack.push(v);
		onStack[v] = true;
		for (const { to } of slides[v]) if (order[to] < 0) {
			visit(to);
			low[v] = Math.min(low[v], low[to]);
		} else if (onStack[to]) low[v] = Math.min(low[v], order[to]);
		if (low[v] === order[v]) {
			let w;
			do {
				w = stack.pop();
				onStack[w] = false;
				group[w] = groups;
			} while (w !== v);
			groups++;
		}
	};
	visit(0);
	const inside = new Array(groups).fill(0n);
	const onward = Array.from({ length: groups }, () => []);
	const outs = Array.from({ length: groups }, () => []);
	stops.forEach((_, v) => {
		for (const s of slides[v]) if (group[s.to] === group[v]) inside[group[v]] |= s.loot;
		else onward[group[v]].push({
			to: group[s.to],
			loot: s.loot
		});
		outs[group[v]].push(...ways[v]);
	});
	const tried = /* @__PURE__ */ new Set();
	const walk = (g, had) => {
		const loot = had | inside[g];
		const id = `${g},${loot}`;
		if (tried.has(id)) return false;
		tried.add(id);
		if (outs[g].some((l) => (loot | l) === all)) return true;
		return onward[g].some((s) => walk(s.to, loot | s.loot));
	};
	return walk(group[0], 0n);
}
//#endregion
//#region src/games/klepto/art/camera.webp?url
var camera_default = new URL("camera-Cmo5C9Q-.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/cat.webp?url
var cat_default = new URL("cat-DZBeBSwz.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/dog.webp?url
var dog_default = new URL("dog-CKNIMuXk.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/exit-open.webp?url
var exit_open_default = new URL("exit-open-UlnQUUTx.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/exit-shut.webp?url
var exit_shut_default = new URL("exit-shut-B3ntfOdH.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/face-B.webp?url
var face_B_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/klepto/art/face-G.webp?url
var face_G_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/klepto/art/face-R.webp?url
var face_R_default = new URL("face-R-DwG8haj-.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/face-S.webp?url
var face_S_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/klepto/art/floor-B.webp?url
var floor_B_default = new URL("floor-B-ZwtYpX3V.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/floor-G.webp?url
var floor_G_default = new URL("floor-G-Dzt7GlEO.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/floor-R.webp?url
var floor_R_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/klepto/art/floor-S.webp?url
var floor_S_default = new URL("floor-S-DgFAyNSa.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/gem-0.webp?url
var gem_0_default = new URL("gem-0-DgFuezOf.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/gem-1.webp?url
var gem_1_default = new URL("gem-1-CHR5sBDg.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/gem-2.webp?url
var gem_2_default = new URL("gem-2-CLJGO-Mx.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/gem-3.webp?url
var gem_3_default = new URL("gem-3-l1NGwQNO.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/key.webp?url
var key_default = new URL("key-DnfXmh0_.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/looks/beanie.webp?url
var beanie_default = new URL("beanie-Dq_j79MI.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/looks/beret.webp?url
var beret_default = new URL("beret-C6z87mbl.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/looks/crown.webp?url
var crown_default = new URL("crown-pQPVDQbP.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/looks/flowers.webp?url
var flowers_default = new URL("flowers-CsyklodG.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/looks/party.webp?url
var party_default = new URL("party-BQD0KdaH.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/looks/pirate.webp?url
var pirate_default = new URL("pirate-CvlbQAdo.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/looks/santa.webp?url
var santa_default = new URL("santa-DwlMUkOg.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/looks/tophat.webp?url
var tophat_default = new URL("tophat-DWTSsbYm.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/looks/viking.webp?url
var viking_default = new URL("viking-_Su84pN-.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/looks/wizard.webp?url
var wizard_default = new URL("wizard-nZOz5TNr.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/spike.webp?url
var spike_default = new URL("spike-Di7zy0Hu.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/wall-B.webp?url
var wall_B_default = new URL("wall-B-75QA2pcw.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/wall-G.webp?url
var wall_G_default = new URL("wall-G-BrpfxWtT.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/wall-R.webp?url
var wall_R_default = new URL("wall-R-_QORZA3r.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/art/wall-S.webp?url
var wall_S_default = new URL("wall-S-C_fs2ry7.webp", import.meta.url).href;
//#endregion
//#region src/games/klepto/heist/sheet.gif
var sheet_default = "data:image/gif;base64,R0lGODlhIAAgAOMEABsmMr4mM/93qOuJMZ2dnaPOJ/fia//x6P///52dnZ2dnZ2dnZ2dnZ2dnZ2dnZ2dnSH5BAEKAA8ALAAAAAAgACAAAATa8MlJH5i3UmR6zRYGjBkymQ8qDRQ5hkAxFhJi25JBsZgcSy5BKaV6dAY8EUCofBFNRV3L5aQ+b9FkUxOq3SpSzQXEraXA2vIjMGFvKlj1qQ3fYItcFV5/x6n1dih9fmWAg4d4FAQ4i4FefWUEiyaTbyd3fzeTRXtfVwiTm5qHhVihfaJxXJKsraikmCmpoK+ImLR3s7OIcnmDn72+kE/BwrFncJ7ByqvHjw8EEqKRv9JxkkCOU0AArNnW33Ui3NAoILOXE7vlmNGCcpIIB37uZvVzZhXxKveJvREAOw==";
//#endregion
//#region src/games/klepto/heist/render.ts
/** The original's palettes (public/globals.js): light (wall top), mid (wall face), dark (floor). */
var PALETTES = {
	R: [
		[
			.9,
			.6,
			.2
		],
		[
			.9,
			.4,
			.1
		],
		[
			.4,
			.2,
			.1
		]
	],
	G: [
		[
			.3,
			.7,
			.2
		],
		[
			.2,
			.5,
			.1
		],
		[
			.2,
			.3,
			.2
		]
	],
	B: [
		[
			.7,
			.86,
			.9
		],
		[
			.2,
			.6,
			.9
		],
		[
			0,
			.3,
			.5
		]
	],
	S: [
		[
			.9,
			.9,
			.8
		],
		[
			.6,
			.6,
			.5
		],
		[
			.3,
			.3,
			.2
		]
	]
};
var css = ([r, g, b], scale = 1, a = 1) => `rgba(${Math.round(r * scale * 255)},${Math.round(g * scale * 255)},${Math.round(b * scale * 255)},${a})`;
/** The original's loot colours (hues), one per painted treasure kind. */
var LOOT_HUES = [
	.75,
	0,
	.1,
	.5
];
var byName = new Map(Object.entries(/* @__PURE__ */ Object.assign({
	"../art/camera.webp": camera_default,
	"../art/cat.webp": cat_default,
	"../art/dog.webp": dog_default,
	"../art/exit-open.webp": exit_open_default,
	"../art/exit-shut.webp": exit_shut_default,
	"../art/face-B.webp": face_B_default,
	"../art/face-G.webp": face_G_default,
	"../art/face-R.webp": face_R_default,
	"../art/face-S.webp": face_S_default,
	"../art/floor-B.webp": floor_B_default,
	"../art/floor-G.webp": floor_G_default,
	"../art/floor-R.webp": floor_R_default,
	"../art/floor-S.webp": floor_S_default,
	"../art/gem-0.webp": gem_0_default,
	"../art/gem-1.webp": gem_1_default,
	"../art/gem-2.webp": gem_2_default,
	"../art/gem-3.webp": gem_3_default,
	"../art/key.webp": key_default,
	"../art/looks/beanie.webp": beanie_default,
	"../art/looks/beret.webp": beret_default,
	"../art/looks/crown.webp": crown_default,
	"../art/looks/flowers.webp": flowers_default,
	"../art/looks/party.webp": party_default,
	"../art/looks/pirate.webp": pirate_default,
	"../art/looks/santa.webp": santa_default,
	"../art/looks/tophat.webp": tophat_default,
	"../art/looks/viking.webp": viking_default,
	"../art/looks/wizard.webp": wizard_default,
	"../art/spike.webp": spike_default,
	"../art/wall-B.webp": wall_B_default,
	"../art/wall-G.webp": wall_G_default,
	"../art/wall-R.webp": wall_R_default,
	"../art/wall-S.webp": wall_S_default
})).map(([path, url]) => [path.replace(/^.*\/art\//, "").replace(/\.webp$/, ""), url]));
var images = /* @__PURE__ */ new Map();
function picture(name) {
	const url = name === "sheet" ? sheet_default : byName.get(name);
	if (!url) return null;
	let img = images.get(name);
	if (!img) {
		img = new Image();
		img.src = url;
		images.set(name, img);
	}
	return img.complete && img.naturalWidth > 0 ? img : null;
}
/** The url of a painted picture, for the menus. */
var paintingUrl = (name) => byName.get(name) ?? null;
/** Starts every picture loading (called once when the game opens). */
function preloadPictures() {
	picture("sheet");
	for (const name of byName.keys()) picture(name);
}
/** The original sheet's 8 px tile i (4 across). */
function drawSheetTile(ctx, i, x, y, w, h) {
	const sheet = picture("sheet");
	if (!sheet) return false;
	ctx.drawImage(sheet, i % 4 * 8, Math.floor(i / 4) * 8, 8, 8, x, y, w, h);
	return true;
}
var tinted = /* @__PURE__ */ new Map();
/** A sheet tile in one colour (the original tints its white sprites). */
function tintedTile(i, colour) {
	const id = `${i}:${colour}`;
	const kept = tinted.get(id);
	if (kept) return kept;
	const sheet = picture("sheet");
	if (!sheet) return null;
	const c = document.createElement("canvas");
	c.width = 8;
	c.height = 8;
	const g = c.getContext("2d");
	if (!g) return null;
	g.drawImage(sheet, i % 4 * 8, Math.floor(i / 4) * 8, 8, 8, 0, 0, 8, 8);
	g.globalCompositeOperation = "multiply";
	g.fillStyle = colour;
	g.fillRect(0, 0, 8, 8);
	g.globalCompositeOperation = "destination-in";
	g.drawImage(sheet, i % 4 * 8, Math.floor(i / 4) * 8, 8, 8, 0, 0, 8, 8);
	tinted.set(id, c);
	return c;
}
/** How big a tile is: about the original's 13.5 by 24 tiles on a phone, closer in on big screens. */
function tileSize(width, height) {
	return Math.max(Math.min(width / 13.5, height / 24), Math.min(width, height) / 16);
}
/** `topPad` is canvas pixels covered by buttons at the top: the camera may go that far past the top wall. */
function viewFor(m, width, height, focus, topPad = 0) {
	const tile = tileSize(width, height);
	const pad = topPad / tile;
	const halfW = width / tile / 2;
	const halfH = height / tile / 2;
	const clampAxis = (v, half, size) => size <= half * 2 ? size / 2 : Math.min(Math.max(v, half), size - half);
	return {
		tile,
		width,
		height,
		centre: {
			x: clampAxis(focus.x, halfW, m.width),
			y: clampAxis(focus.y, halfH, m.height + pad)
		}
	};
}
var toScreen = (v, p) => ({
	x: (p.x - v.centre.x) * v.tile + v.width / 2,
	y: v.height / 2 - (p.y - v.centre.y) * v.tile
});
/** The mansion's floor and walls, drawn once at a tile size (redrawn when the size changes or a painting arrives). */
var Backdrop = class {
	m;
	palette;
	canvas = null;
	key = "";
	constructor(m, palette) {
		this.m = m;
		this.palette = palette;
	}
	get(tile) {
		const t = Math.max(4, Math.round(tile));
		const key = `${t}:${[
			`floor-${this.palette}`,
			`wall-${this.palette}`,
			`face-${this.palette}`
		].map((n) => picture(n) ? "1" : "0").join("") + (picture("sheet") ? "s" : "")}`;
		if (this.canvas && key === this.key) return this.canvas;
		const c = document.createElement("canvas");
		c.width = this.m.width * t;
		c.height = this.m.height * t;
		const g = c.getContext("2d");
		if (!g) return null;
		g.imageSmoothingEnabled = true;
		const [light, mid, dark] = PALETTES[this.palette];
		const H = this.m.height;
		const yOf = (row) => (H - 1 - row) * t;
		const floor = picture(`floor-${this.palette}`);
		if (floor) {
			const pat = g.createPattern(floor, "repeat");
			if (pat) {
				pat.setTransform(new DOMMatrix().scale(t * 4 / floor.naturalWidth));
				g.fillStyle = pat;
				g.fillRect(0, 0, c.width, c.height);
			}
		} else {
			let seed = 7;
			const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
			for (let y = 0; y < H; y += 2) for (let x = 0; x < this.m.width; x += 2) {
				g.fillStyle = css(dark, .75 + rnd() * .25);
				g.fillRect(x * t, yOf(y + 1), t * 2, t * 2);
			}
		}
		const wall = picture(`wall-${this.palette}`);
		const face = picture(`face-${this.palette}`);
		const wallPat = wall ? g.createPattern(wall, "repeat") : null;
		wallPat?.setTransform(new DOMMatrix().scale(t * 4 / wall.naturalWidth));
		for (let y = 0; y < H; y++) for (let x = 0; x < this.m.width; x++) {
			if (!this.m.walls[y][x]) continue;
			g.fillStyle = wallPat ?? css(light);
			g.fillRect(x * t, yOf(y), t, t);
			if (y > 0 && !this.m.walls[y - 1][x]) {
				if (face) g.drawImage(face, x * t, yOf(y - 1), t, t);
				else {
					const brick = tintedTile(this.palette === "R" || this.palette === "B" ? 9 : 8, css(mid));
					if (brick) g.drawImage(brick, x * t, yOf(y - 1), t, t);
					else {
						g.fillStyle = css(mid);
						g.fillRect(x * t, yOf(y - 1), t, t);
					}
				}
			}
		}
		this.canvas = c;
		this.key = key;
		return c;
	}
};
/** One frame of the mansion. */
function drawMansion(ctx, m, backdrop, v, o) {
	const T = v.tile;
	ctx.fillStyle = "#141634";
	ctx.fillRect(0, 0, v.width, v.height);
	const bg = backdrop.get(T);
	const origin = toScreen(v, {
		x: 0,
		y: m.height
	});
	if (bg) ctx.drawImage(bg, origin.x, origin.y, m.width * T, m.height * T);
	const at = (p) => toScreen(v, p);
	const t = o.now;
	{
		const p = at({
			x: m.exit.x + .5,
			y: m.exit.y + .5
		});
		const open = m.hasKey;
		const pic = picture(open ? "exit-open" : "exit-shut");
		if (pic) drawPic(ctx, pic, p.x, p.y, T * 1.15, false);
		else {
			ctx.fillStyle = "#000";
			ctx.fillRect(p.x - T / 2, p.y - T / 2, T, T);
			ctx.fillStyle = open ? "#ff0" : "rgb(153,102,25)";
			ctx.fillRect(p.x - T * .4, p.y - T * .4, T * .8, T * .8);
			if (!open) {
				ctx.fillStyle = "#000";
				ctx.fillRect(p.x - T * .3, p.y - T * .1, T * .2, T * .2);
			} else {
				const s = Math.abs(Math.sin(t * 2)) * .8;
				ctx.fillStyle = "#f80";
				ctx.fillRect(p.x - T * s / 2, p.y - T * s / 2, T * s, T * s);
			}
		}
		if (open) glow(ctx, p.x, p.y, T * .9, "rgba(255,220,80,0.35)");
	}
	const wave = m.spikeWave();
	for (const s of m.spikes) {
		const p = at({
			x: s.x + .5,
			y: s.y + .5
		});
		if (wave <= 0) {
			ctx.fillStyle = "rgba(255,255,255,0.5)";
			ellipse(ctx, p.x - T * .25, p.y + T * .2, T * .25, T * .1);
			ellipse(ctx, p.x + T * .25, p.y + T * .2, T * .25, T * .1);
			continue;
		}
		const h = T * wave;
		const pic = picture("spike");
		const lift = (1 - wave) * T * .3;
		if (pic) ctx.drawImage(pic, p.x - T / 2, p.y + T * .45 - h - lift + T * .05, T, h);
		else drawSheetTile(ctx, 5, p.x - T / 2, p.y + T / 2 - h - lift, T, h);
	}
	for (const l of m.loot) {
		if (l.taken) continue;
		const p = at({
			x: l.x + .5,
			y: l.y + .5
		});
		shadow(ctx, p.x, p.y + T * .4, T * .4, T * .12);
		const pic = picture(`gem-${l.kind}`);
		if (pic) drawPic(ctx, pic, p.x, p.y, T * .95, false);
		else {
			const gem = tintedTile(11, hsl(LOOT_HUES[l.kind], 1, .6));
			if (gem) ctx.drawImage(gem, p.x - T * .45, p.y - T * .35, T * .9, T * .7);
		}
		const phase = Math.sin(t * 2 + l.x * .7 + l.y * 1.3);
		if (Math.cos(t * 2 + l.x * .7 + l.y * 1.3) > 0) {
			const off = Math.max(-.2, Math.min(.2, phase * .5)) * T;
			ctx.fillStyle = "#fff";
			ctx.fillRect(p.x + off - T * .1, p.y - off - T * .1, T * .2, T * .2);
			if (off >= .19 * T) {
				ctx.fillRect(p.x + off - T * .3, p.y - off - T * .05, T * .6, T * .1);
				ctx.fillRect(p.x + off - T * .05, p.y - off - T * .3, T * .1, T * .6);
			}
		}
	}
	if (!m.hasKey || m.keyFlight < 50) {
		const fly = m.hasKey ? m.keyFlight : 0;
		const p = at({
			x: m.key.x + .5 + fly * .5,
			y: m.key.y + .5 + fly * .4 + (m.hasKey ? 0 : Math.sin(t * 3) * .08)
		});
		if (!m.hasKey) shadow(ctx, p.x, p.y + T * .45, T * .35, T * .1);
		const pic = picture("key");
		if (pic) drawPic(ctx, pic, p.x, p.y, T * 1.05, false);
		else drawSheetTile(ctx, 3, p.x - T / 2, p.y - T / 2, T, T);
		if (!m.hasKey) glow(ctx, p.x, p.y, T * .8, "rgba(255,230,120,0.25)");
	}
	for (const cam of m.cameras) {
		const a = at(cam.pos);
		const b = at(cam.end);
		ctx.strokeStyle = "rgba(255,0,0,1)";
		ctx.lineWidth = T * .2;
		ctx.lineCap = "round";
		ctx.beginPath();
		ctx.moveTo(a.x, a.y);
		ctx.lineTo(b.x, b.y);
		ctx.stroke();
		if (cam.hitWall) {
			ctx.fillStyle = "#f00";
			ellipse(ctx, b.x, b.y, T * .3, T * .3);
		}
		const pic = picture("camera");
		ctx.save();
		ctx.translate(a.x, a.y);
		ctx.rotate(-cam.angle);
		if (pic) drawPic(ctx, pic, 0, 0, T * .95, false);
		else drawSheetTile(ctx, 12, -T * .4, -T * .4, T * .8, T * .8);
		ctx.restore();
	}
	const dogPic = picture("dog");
	for (const dog of m.dogs) {
		const p = at(dog.pos);
		if (!dog.chasing && m.frame >= 5) {
			const s = at(dog.sight);
			ctx.strokeStyle = "rgba(230,204,102,0.5)";
			ctx.lineWidth = T * .5;
			ctx.lineCap = "butt";
			ctx.beginPath();
			ctx.moveTo(p.x, p.y);
			ctx.lineTo(s.x - dog.facing * T * .5, s.y);
			ctx.stroke();
			glow(ctx, s.x - dog.facing * T * .25, s.y, T * .6, "rgba(230,204,102,0.55)");
		}
		shadow(ctx, p.x, p.y + T * .45, T * .45, T * .13);
		const bob = Math.sin(t * 30 + dog.start.x) > 0 ? 1 : 0;
		if (dogPic) {
			ctx.save();
			if (dog.chasing) ctx.filter = "sepia(1) saturate(6) hue-rotate(-50deg)";
			drawPic(ctx, dogPic, p.x, p.y - bob * T * .04, T * 1.25, dog.facing < 0);
			ctx.restore();
		} else {
			const tile = tintedTile(13 + bob, dog.chasing ? "#f00" : "#fff");
			if (tile) drawFlipped(ctx, tile, p.x, p.y, T * .9, dog.facing < 0);
			ctx.fillStyle = dog.chasing ? "#000" : "#f00";
			ctx.fillRect(p.x + (dog.facing < 0 ? -.5 : -.1) * T, p.y - T * .25, T * .6, T * .3 * .5);
		}
		if (dog.chasing) bang(ctx, p.x, p.y - T * .95, T);
	}
	const c = m.catPos();
	const p = at(c);
	if (m.dead) {
		const pic = picture("cat");
		ctx.save();
		ctx.translate(p.x, p.y);
		ctx.rotate(Math.PI / 2);
		ctx.globalAlpha = .85;
		if (pic) {
			ctx.filter = "brightness(0.25)";
			drawPic(ctx, pic, 0, 0, T * 1.2, false);
		} else drawSheetTile(ctx, 2, -T * .6, -T * .6, T * 1.2, T * 1.2);
		ctx.restore();
	} else if (!m.out) {
		const blink = m.safeFrames > 0 && Math.floor(m.safeFrames / 6) % 2 === 0;
		if (m.moving) {
			const [dx, dy] = m.dir === "left" ? [-1, 0] : m.dir === "right" ? [1, 0] : m.dir === "up" ? [0, 1] : [0, -1];
			ctx.strokeStyle = "rgba(0,0,0,0.2)";
			ctx.lineWidth = T * .2;
			for (const [len, off] of [[1.6, 0], [.9, .3]]) {
				const a = at({
					x: c.x + (dy ? off : 0),
					y: c.y + (dx ? off : 0)
				});
				const b = at({
					x: c.x - dx * len + (dy ? off : 0),
					y: c.y - dy * len + (dx ? off : 0)
				});
				ctx.beginPath();
				ctx.moveTo(a.x, a.y);
				ctx.lineTo(b.x, b.y);
				ctx.stroke();
			}
		}
		shadow(ctx, p.x, p.y + T * .38, T * .45, T * .13);
		if (!blink) {
			const pic = picture("cat");
			const hop = m.moving ? Math.abs(Math.sin(t * 25)) * T * .06 : Math.sin(t * 3) * T * .015;
			if (pic) drawPic(ctx, pic, p.x, p.y - T * .12 - hop, T * 1.25, m.facingLeft);
			else {
				const frame = m.moving && Math.sin(t * 50) > 0 ? 1 : 0;
				ctx.fillStyle = "#fff";
				ctx.fillRect(p.x + (m.facingLeft ? -.5 : -.1) * T, p.y - T * .3, T * .6, T * .2);
				const sheet = picture("sheet");
				if (sheet) {
					ctx.save();
					ctx.translate(p.x, p.y - T * .2);
					if (m.facingLeft) ctx.scale(-1, 1);
					ctx.imageSmoothingEnabled = false;
					ctx.drawImage(sheet, frame * 8, 0, 8, 8, -T / 2, -T / 2, T, T);
					ctx.restore();
				}
			}
			if (o.hat) {
				const hat = picture(`looks/${o.hat.id}`);
				const hx = p.x + (m.facingLeft ? -.12 : .12) * T;
				if (hat) drawPic(ctx, hat, hx, p.y - T * .72 - hop, T * .7, m.facingLeft);
				else {
					ctx.font = `${Math.round(T * .55)}px system-ui, sans-serif`;
					ctx.textAlign = "center";
					ctx.textBaseline = "middle";
					ctx.fillText(o.hat.emoji, hx, p.y - T * .62 - hop);
				}
			}
		}
		if (m.lockedOut > 0) label(ctx, "LOCKED", p.x, p.y - T * 1.4, T * .8, "#f33");
	}
	if (m.dead) {
		ctx.fillStyle = "rgba(255,0,0,0.3)";
		ctx.fillRect(0, 0, v.width, v.height);
	}
}
function drawPic(ctx, img, x, y, size, flip) {
	const s = size / Math.max(img.naturalWidth, img.naturalHeight);
	const w = img.naturalWidth * s;
	const h = img.naturalHeight * s;
	if (!flip) {
		ctx.drawImage(img, x - w / 2, y - h / 2, w, h);
		return;
	}
	ctx.save();
	ctx.translate(x, y);
	ctx.scale(-1, 1);
	ctx.drawImage(img, -w / 2, -h / 2, w, h);
	ctx.restore();
}
function drawFlipped(ctx, img, x, y, size, flip) {
	ctx.save();
	ctx.imageSmoothingEnabled = false;
	ctx.translate(x, y);
	if (flip) ctx.scale(-1, 1);
	ctx.drawImage(img, -size / 2, -size / 2, size, size);
	ctx.restore();
}
function ellipse(ctx, x, y, rx, ry) {
	ctx.beginPath();
	ctx.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, Math.PI * 2);
	ctx.fill();
}
function shadow(ctx, x, y, rx, ry) {
	ctx.fillStyle = "rgba(0,0,0,0.25)";
	ellipse(ctx, x, y, rx, ry);
}
function glow(ctx, x, y, r, colour) {
	const g = ctx.createRadialGradient(x, y, 0, x, y, r);
	g.addColorStop(0, colour);
	g.addColorStop(1, "rgba(0,0,0,0)");
	ctx.fillStyle = g;
	ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function bang(ctx, x, y, T) {
	label(ctx, "!", x, y, T * .9, "#ff3b3b");
}
function label(ctx, text, x, y, size, colour) {
	ctx.save();
	ctx.font = `900 ${Math.round(size)}px "Baloo 2", "Arial Rounded MT Bold", system-ui, sans-serif`;
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.lineWidth = size / 5;
	ctx.strokeStyle = "rgba(0,0,0,0.6)";
	ctx.strokeText(text, x, y);
	ctx.fillStyle = colour;
	ctx.fillText(text, x, y);
	ctx.restore();
}
function hsl(h, s, l) {
	return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}
//#endregion
//#region src/games/klepto/heist/sfx.ts
/**
* KleptoKitty's sound effects: the original's ZzFX recipes (src/data.js in github.com/eoinmcg/kleptokitty), made by the
* ZzFX sample maker as LittleJS has it (ZzFX by Frank Force, MIT; LittleJS by Frank Force, MIT), played on the hub's one
* shared sound player (src/lib/audio.ts), so iPads wake it on the first tap.
*/
var RATE = 44100;
/** The original's sounds (D.sfx). */
var RECIPES = {
	click: [1, .5],
	siren: [
		,
		0,
		960,
		,
		1,
		.01,
		,
		.8,
		-.01,
		,
		-190,
		.5,
		,
		.05,
		,
		,
		1
	],
	pickup: [
		,
		,
		491,
		.01,
		.06,
		.07,
		1,
		2.7,
		,
		,
		419,
		.09,
		,
		,
		,
		,
		,
		.65,
		.02,
		,
		257
	],
	hit: [
		2.4,
		,
		51,
		.02,
		.1,
		.12,
		2,
		1.6,
		,
		,
		,
		,
		.01,
		2,
		,
		.2,
		.11,
		.74,
		.08,
		.28
	],
	key: [
		.8,
		,
		444,
		.09,
		.24,
		.35,
		,
		3.7,
		,
		,
		81,
		.09,
		.03,
		,
		,
		,
		,
		.54,
		.23,
		.29,
		211
	],
	open: [
		1.1,
		,
		250,
		.07,
		.24,
		.26,
		,
		2,
		,
		164,
		211,
		.07,
		.08,
		,
		,
		.1,
		,
		.75,
		.12,
		.09,
		115
	],
	spotted: [
		,
		.1,
		75,
		.03,
		.08,
		.17,
		1,
		1.88,
		7.83,
		,
		,
		,
		,
		.4
	],
	ui: [1, 0]
};
RECIPES.step = RECIPES.click;
/** LittleJS's default sound volume. */
var VOLUME = .3;
var made = /* @__PURE__ */ new Map();
function playSound(name) {
	const ctx = sharedAudio();
	const recipe = RECIPES[name];
	if (!ctx || !recipe) return;
	let buffer = made.get(name);
	if (!buffer) {
		const samples = zzfxG(...recipe);
		buffer = ctx.createBuffer(1, Math.max(1, samples.length), RATE);
		buffer.getChannelData(0).set(samples);
		made.set(name, buffer);
	}
	const src = ctx.createBufferSource();
	const gain = ctx.createGain();
	gain.gain.value = VOLUME * (name === "step" ? .35 : 1);
	src.buffer = buffer;
	src.connect(gain).connect(ctx.destination);
	src.start();
}
function zzfxG(volume = 1, randomness = .05, frequency = 220, attack = 0, sustain = 0, release = .1, shape = 0, shapeCurve = 1, slide = 0, deltaSlide = 0, pitchJump = 0, pitchJumpTime = 0, repeatTime = 0, noise = 0, modulation = 0, bitCrush = 0, delay = 0, sustainVolume = 1, decay = 0, tremolo = 0, filter = 0) {
	let sampleRate = RATE, PI2 = Math.PI * 2, startSlide = slide *= 500 * PI2 / sampleRate / sampleRate, startFrequency = frequency *= (1 + (Math.random() * 2 - 1) * randomness) * PI2 / sampleRate, modOffset = 0, repeat = 0, crush = 0, jump = 1, length, b = [], t = 0, i = 0, s = 0, f, quality = 2, w = PI2 * Math.abs(filter) * 2 / sampleRate, cos = Math.cos(w), alpha = Math.sin(w) / 2 / quality, a0 = 1 + alpha, a1 = -2 * cos / a0, a2 = (1 - alpha) / a0, b0 = (1 + Math.sign(filter) * cos) / 2 / a0, b1 = -(Math.sign(filter) + cos) / a0, b2 = b0, x2 = 0, x1 = 0, y2 = 0, y1 = 0;
	attack = attack * sampleRate || 9;
	decay *= sampleRate;
	sustain *= sampleRate;
	release *= sampleRate;
	delay *= sampleRate;
	deltaSlide *= 500 * PI2 / sampleRate ** 3;
	modulation *= PI2 / sampleRate;
	pitchJump *= PI2 / sampleRate;
	pitchJumpTime *= sampleRate;
	repeatTime = repeatTime * sampleRate | 0;
	for (length = attack + decay + sustain + release + delay | 0; i < length; b[i++] = s * volume) {
		if (!(++crush % (bitCrush * 100 | 0))) {
			s = shape ? shape > 1 ? shape > 2 ? shape > 3 ? shape > 4 ? t / PI2 % 1 < shapeCurve / 2 ? 1 : -1 : Math.sin(t ** 3) : Math.max(Math.min(Math.tan(t), 1), -1) : 1 - (2 * t / PI2 % 2 + 2) % 2 : 1 - 4 * Math.abs(Math.round(t / PI2) - t / PI2) : Math.sin(t);
			s = (repeatTime ? 1 - tremolo + tremolo * Math.sin(PI2 * i / repeatTime) : 1) * (shape > 4 ? s : Math.sign(s) * Math.abs(s) ** shapeCurve) * (i < attack ? i / attack : i < attack + decay ? 1 - (i - attack) / decay * (1 - sustainVolume) : i < attack + decay + sustain ? sustainVolume : i < length - delay ? (length - i - delay) / release * sustainVolume : 0);
			s = delay ? s / 2 + (delay > i ? 0 : (i < length - delay ? 1 : (length - i) / delay) * b[i - delay | 0] / 2 / volume) : s;
			if (filter) s = y1 = b2 * x2 + b1 * (x2 = x1) + b0 * (x1 = s) - a2 * y2 - a1 * (y2 = y1);
		}
		f = (frequency += slide += deltaSlide) * Math.cos(modulation * modOffset++);
		t += f + f * noise * Math.sin(i ** 5);
		if (jump && ++jump > pitchJumpTime) {
			frequency += pitchJump;
			startFrequency += pitchJump;
			jump = 0;
		}
		if (repeatTime && !(++repeat % repeatTime)) {
			frequency = startFrequency;
			slide = startSlide;
			jump ||= 1;
		}
	}
	return b;
}
//#endregion
//#region src/games/klepto/heist/HeistCanvas.tsx
/**
* One mansion on screen: the 60-frames-a-second loop, the drawing and the controls (swipe, or drag with the mouse, or the
* arrow keys / W A S D, as in the original). The game screen (../KleptoGame.tsx) owns everything around it.
*/
var KEYS = {
	ArrowUp: "up",
	ArrowDown: "down",
	ArrowLeft: "left",
	ArrowRight: "right",
	KeyW: "up",
	KeyS: "down",
	KeyA: "left",
	KeyD: "right"
};
/** A swipe shorter than this (CSS pixels) is a tap, as in the original (20). */
var SWIPE = 20;
function HeistCanvas(p) {
	const canvas = (0, import_react.useRef)(null);
	const props = (0, import_react.useRef)(p);
	props.current = p;
	(0, import_react.useEffect)(() => {
		preloadPictures();
		const el = canvas.current;
		if (!el) return;
		const ctx = el.getContext("2d");
		if (!ctx) return;
		const m = p.mansion;
		const backdrop = new Backdrop(m, p.palette);
		let raf = 0;
		let last = performance.now();
		let spare = 0;
		let told = false;
		let waiting = false;
		let shown = "";
		const started = performance.now();
		const size = () => {
			const dpr = Math.min(2, window.devicePixelRatio || 1);
			const w = Math.max(1, Math.round(el.clientWidth * dpr));
			const h = Math.max(1, Math.round(el.clientHeight * dpr));
			if (el.width !== w || el.height !== h) {
				el.width = w;
				el.height = h;
			}
		};
		let frames = 0;
		let topPad = 0;
		const frame = (now) => {
			raf = requestAnimationFrame(frame);
			size();
			const dt = Math.min(.25, (now - last) / 1e3);
			last = now;
			const cur = props.current;
			if (!cur.paused) {
				spare += dt;
				while (spare >= 1 / 60) {
					spare -= 1 / 60;
					m.step();
					if (cur.sound) for (const s of m.sounds) playSound(s);
					if (!m.playing) break;
				}
			} else spare = 0;
			const info = {
				seconds: m.secondsLeft,
				loot: m.taken,
				hasKey: m.hasKey
			};
			const id = `${info.seconds}:${info.loot}:${info.hasKey}`;
			if (id !== shown) {
				shown = id;
				cur.onTick(info);
			}
			if (m.playing) told = false;
			else if (!told && !waiting) {
				waiting = true;
				window.setTimeout(() => {
					waiting = false;
					if (m.playing || told) return;
					told = true;
					if (m.out) props.current.onEnd({
						out: true,
						results: m.results()
					});
					else if (m.dead) props.current.onEnd({
						out: false,
						why: m.dead
					});
				}, m.out ? 350 : 700);
			}
			if (frames++ % 30 === 0) {
				const box = el.getBoundingClientRect();
				let bottom = 0;
				for (const n of document.querySelectorAll(".kk-top, .kk-hud")) bottom = Math.max(bottom, n.getBoundingClientRect().bottom - box.top);
				topPad = Math.max(0, bottom + 6) * (el.height / Math.max(1, box.height));
			}
			const view = viewFor(m, el.width, el.height, m.catPos(), topPad);
			drawMansion(ctx, m, backdrop, view, {
				hat: cur.hat,
				now: (now - started) / 1e3
			});
		};
		raf = requestAnimationFrame(frame);
		const press = (d) => {
			if (props.current.paused) return;
			m.press(d);
		};
		const onKey = (e) => {
			const d = KEYS[e.code];
			if (!d || e.repeat) return;
			const t = e.target;
			if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
			e.preventDefault();
			press(d);
		};
		let from = null;
		const down = (e) => {
			from = {
				x: e.clientX,
				y: e.clientY,
				id: e.pointerId
			};
		};
		const swipe = (e) => {
			if (!from || from.id !== e.pointerId) return;
			const dx = e.clientX - from.x;
			const dy = e.clientY - from.y;
			if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE) return;
			from = null;
			press(Math.abs(dx) > Math.abs(dy) ? dx > 0 ? "right" : "left" : dy > 0 ? "down" : "up");
		};
		const up = () => {
			from = null;
		};
		window.addEventListener("keydown", onKey);
		el.addEventListener("pointerdown", down);
		el.addEventListener("pointermove", swipe);
		el.addEventListener("pointerup", up);
		el.addEventListener("pointercancel", up);
		return () => {
			cancelAnimationFrame(raf);
			window.removeEventListener("keydown", onKey);
			el.removeEventListener("pointerdown", down);
			el.removeEventListener("pointermove", swipe);
			el.removeEventListener("pointerup", up);
			el.removeEventListener("pointercancel", up);
		};
	}, [p.mansion]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref: canvas,
		className: "kk-canvas",
		"aria-label": "The mansion. Swipe, drag or use the arrow keys to slide the cat."
	});
}
//#endregion
//#region src/games/klepto/heist/levels.ts
/**
* The seven mansions of the original KleptoKitty (src/data/levels.js in github.com/eoinmcg/kleptokitty, MIT, Eoin McGrath),
* copied exactly. Each is rows of tiles, the first row at the bottom of the screen (as the original draws them):
*   1 wall   0 floor   P the cat   K the key   E the way out   L loot   D a guard dog   S floor spikes   C a security camera
* The wall colours follow the original too: mansion n uses palette 'GBSRBGRB'[n].
*/
var ORIGINAL_MANSIONS = [
	[
		"1111111111111111",
		"1LLLLLL1LLLLLLL1",
		"1000000000000001",
		"1000100001000001",
		"100010P001000001",
		"1000100001000001",
		"10001000E1000001",
		"1000111111000001",
		"1000000000000001",
		"1000000000000001",
		"1000000000000001",
		"1111000000000001",
		"1111000000000111",
		"1111000000000111",
		"11110D0000000111",
		"1000000000000111",
		"1000000000000001",
		"1000000000000001",
		"1K00000000100001",
		"1111111111111111"
	],
	[
		"11111111111111111111",
		"1000000000P000000001",
		"10000000000000000001",
		"100000000100000000L1",
		"100000000111000000L1",
		"10L000000100000000L1",
		"111000000100000000L1",
		"100000011100000000L1",
		"100000000100000000L1",
		"10000000011100000001",
		"10000000010000000001",
		"100D0000000000000001",
		"10000000000000D00001",
		"10L01000000000000001",
		"11111111111100000001",
		"1K000000100000000001",
		"1000000000000LLLLL01",
		"10000000000000000011",
		"10000000001111111111",
		"100D0000000010000001",
		"10000000000000000001",
		"11111110000000000001",
		"10010000000000000001",
		"10000000000000000011",
		"10000000000000000001",
		"10111100000000000001",
		"10000000000E10000101",
		"11111111111111111111"
	],
	[
		"1111111111111111111111111111111111111111",
		"10P0000000110001L00000LLLL000000000000E1",
		"100000000010C000L00000000010000000000001",
		"1000000000100000L00000000010000000000001",
		"100000D000100000L00000000110000000000001",
		"11111111SS100010L00000000010000000000001",
		"1000000000111111L00000000011000011000001",
		"1000000000000S01L00000000010000011100001",
		"1000000000000S01111111SS1110000011000001",
		"1000000000000S00001000000000000011000001",
		"1000000000000S0000000000000000001100D001",
		"1010000000000S00000000000000000011000001",
		"1111111111111110000000000000000011000011",
		"1LLL111000000C10000000000000000011000001",
		"1L00000000000000000000000000000111000001",
		"1L00000000000010000000100000000011000011",
		"1L0K000000011111111111111000000000000001",
		"1L00000000000000100000000000000000000001",
		"1LLLLLLLLLLL0000000000000000000000000001",
		"1111111111111111111111111111111111111111"
	],
	[
		"11111111111111111111",
		"1000001L000K10000001",
		"10000010000010000001",
		"100000100C0010000001",
		"1L000010000010000001",
		"10000011000010000001",
		"1000000S000010000001",
		"1L00000S000000000001",
		"10000001000000000001",
		"10000111111111000001",
		"10000011000010000001",
		"1L0000100P0E10000001",
		"10000010000010000001",
		"10000010000010000001",
		"10000010000000000001",
		"1L000010000000000011",
		"10000010000000000011",
		"10000000000000000001",
		"1L0000L000L000L00001",
		"11111111111111111111"
	],
	[
		"111111111111111111111111111111",
		"1P0001000000001000000000000001",
		"100001000000000000000000000001",
		"100000000000000000000000000001",
		"100000000000000000000000000001",
		"111111000000000000000000000011",
		"1E0000000000000L00000000000001",
		"100000000000000L00000000000001",
		"1SSSSS000000000L00000000000001",
		"100000000000000L00000000000001",
		"1L0000000000000L00000000000001",
		"1L0000000000000L00000000000001",
		"1L0000000000000L00000000000001",
		"100000000000000L00000000000001",
		"100100000000000L00000000000001",
		"100100000000000L00000000000001",
		"100100000000000L00000000000001",
		"100100000000000L00000000000001",
		"101100000000000L00000000000001",
		"10L100000000000L00000000000001",
		"10L100000000000L00000000000001",
		"10L100000000000L00000000000001",
		"10L100000000000L00000000000001",
		"100100000000000L00000000000001",
		"110100000000000L00000000000001",
		"1L0100000000000L00000000000001",
		"1L0100000000000L00000000000001",
		"1L0100000000000L00000000000001",
		"100100000000000L00001111111111",
		"100100000000000L00001000000001",
		"101100010000000000001000000001",
		"100100010000000000000000000001",
		"100100010000000100000000000001",
		"100100010000000000001000000001",
		"100111110000000000001000000001",
		"10000010000000000C001000000001",
		"100000100000000000001000000001",
		"1C0000100000000000001000000001",
		"100010100000000000001000000001",
		"1000101000000000000010D0000001",
		"100010100000000000001000000001",
		"100010100000000000001111110001",
		"111110100000000000000000010001",
		"1LLLLL100000000000000000010001",
		"1L0D00100000000000000000010001",
		"1L000K100000000000000000010001",
		"1L0000111111111111111111110001",
		"1L00000001000S0000000000000001",
		"1L00000000000S0000100000000001",
		"111111111111111111111111111111"
	],
	[
		"111111111111111111111111111111",
		"1E00001LLLLL00P00LLLLL00000001",
		"100000100000011100000010000001",
		"100000100000000000000000000001",
		"1000D010000000C000000000000001",
		"100000100000000000000110000001",
		"100000100000000000000010000001",
		"100000000000000000000010D00001",
		"1SSS00000000000000000010000001",
		"101111111111111111111111111101",
		"10000LLLLLLLLLLLLLLLLLL01000L1",
		"1000000000000000000000000000L1",
		"1100000000000000000000000100L1",
		"100010000000000000000000010001",
		"100000000000000000000000010001",
		"100000011111111111000000010011",
		"100000010000000000000000010001",
		"100000010000000000000000110C01",
		"100000010000000000000000010001",
		"10000001000000D000100000011001",
		"100000010000000000000000010001",
		"100000010000000000000000010011",
		"100000010000000000000000010C01",
		"10000001000D000000100000010001",
		"100000010000000000000000010011",
		"100000010000000000000000010001",
		"100000011111111110000000010001",
		"100000000000000000000000010001",
		"1000000000000010000000000000K1",
		"111111111111111111111111111111"
	],
	[
		"1111111111",
		"10LLLLLL01",
		"1000000001",
		"1K00000001",
		"1000000001",
		"1000000011",
		"1000000001",
		"1100000001",
		"1000000001",
		"1000000001",
		"1000000011",
		"10D0000001",
		"1000000001",
		"1100000001",
		"1000000001",
		"1000000011",
		"1100000001",
		"1000000001",
		"1001111001",
		"1000000001",
		"100L000001",
		"100L000001",
		"1C0L0000C1",
		"100L000001",
		"100L000001",
		"101L110001",
		"1010000001",
		"10010P0101",
		"1001000101",
		"1010000001",
		"1010110011",
		"1000000001",
		"1000000001",
		"1C000000C1",
		"1000000001",
		"1000000001",
		"1000000001",
		"1000000001",
		"1000000001",
		"100L000001",
		"100L000001",
		"100L000011",
		"100L000001",
		"100L000001",
		"110L000001",
		"100L000001",
		"100L000001",
		"100L000001",
		"1LLLLLLLE1",
		"1111111111"
	]
];
/**
* Mansions 8 to 20: designed for Games Hub (not in the original game) in the same tiles and rules, gently harder one
* by one (4 to 12 slides on the shortest way out). `heist.test.ts` checks every one can be escaped.
*/
var MORE_MANSIONS = [
	[
		"1111111111111111",
		"1LLLLL1000LLLLL1",
		"1000001000000001",
		"1011101011101101",
		"1000000000000001",
		"1000000000000001",
		"1011111011111101",
		"1000000P00000001",
		"1000000000000001",
		"1011111011111101",
		"1000000000000001",
		"1000000000000001",
		"1011101011101101",
		"1000001000000001",
		"1000D01000000001",
		"10000010LLLLLL01",
		"1011111111111101",
		"1KLLLLLLE0000001",
		"1111111111111111"
	],
	[
		"1111111111111111111111",
		"10LLLLLLLLLLLLLLLLLL01",
		"1010010D10000100100101",
		"1000000000000000000001",
		"1K00000000000000000001",
		"1010010010000100100101",
		"1000000000000000000001",
		"10000C0000000000000001",
		"1010010010000100100101",
		"10000000000000000000E1",
		"10000000000P0000000001",
		"1010010010000100100101",
		"1000000D00000000000001",
		"1000000000000000000001",
		"1111111111111111111111"
	],
	[
		"11111111111111111111",
		"1E000000000000000001",
		"11111111111111111101",
		"1000000LLLLLL0000001",
		"10111111111111111101",
		"10100000000000000101",
		"1010111111111111S101",
		"101010000000000L0101",
		"1010100P00000K0L0101",
		"10101111111111110101",
		"1010S000000000000101",
		"10111111111111110101",
		"1000LLLLLLLL00000001",
		"11111111111111111111"
	],
	[
		"1111111111111111111111",
		"1P00000000100000000001",
		"1000000000100000000001",
		"100000000000000000C001",
		"1000000000000000000001",
		"1000000000000000000001",
		"1111110000111100C01111",
		"1LLLL10000100000000001",
		"1000010000100000C00001",
		"100000000000LLLLLLLL01",
		"1000000001000000000001",
		"1000000001111000000001",
		"1000000000000000000001",
		"10000000000000000000L1",
		"10LLLLLLLL000000000001",
		"1000K00000000000E00001",
		"1111111111111111111111"
	],
	[
		"111111111111111111",
		"1E00000010000000K1",
		"100000001000000001",
		"100000000000000001",
		"111111000001111111",
		"1LLLL0000000LLLL01",
		"100001000001000001",
		"100000000000000001",
		"10000000P000000001",
		"100001000001000001",
		"1LLLL0000100LLLL01",
		"111111000001111111",
		"10000000000D000001",
		"10D000001000000001",
		"1LLLLLL01000000001",
		"111111111111111111"
	],
	[
		"11111111111111111111",
		"1P0LLLLLLLLLLLLLL0S1",
		"10000000C00000000001",
		"10011111111111110001",
		"10010LLLLLLLLLL01001",
		"10010000000000001001",
		"10010000000000001S01",
		"100100011110000010K1",
		"10010000000000000001",
		"1001LLLL0E0000001001",
		"10011111110111111001",
		"10000000000S00000001",
		"10000000000000000001",
		"11111111111111111111"
	],
	[
		"111111111111",
		"1LLLLLLLLL01",
		"1000000000E1",
		"1S0001000001",
		"100000000001",
		"110000000011",
		"1K0000000001",
		"100000001001",
		"100000000001",
		"100100000001",
		"10LLLLLL0001",
		"1000000S0D11",
		"100000000001",
		"110000000001",
		"100010000001",
		"100000010001",
		"1L00000000P1",
		"111111111111"
	],
	[
		"111111111111111111111",
		"1PLLLLLL0100000000001",
		"1011111101011111111K1",
		"100000010100000000101",
		"1111101101011111S0101",
		"1LLLLLLLLL01000000101",
		"101111111101011111101",
		"101LLLLLLL010000D0001",
		"101011111111111110101",
		"101000000000000000101",
		"101111110111111110101",
		"1000L0010000000000001",
		"11111101111111111S101",
		"1LLLL0E000000000000L1",
		"111111111111111111111"
	],
	[
		"11111111111111111111111111",
		"1P000000010000000000000001",
		"1000000001000000C000000001",
		"1001000000000D00S00000S001",
		"11110111111111011111111111",
		"10010000000000010000000001",
		"10S00000000000000000000001",
		"1LLLLLLLLL0100000000000001",
		"11111111110111111111101111",
		"10000000000100000000000001",
		"1000C000000000000000000001",
		"10000000000000000000001001",
		"1LLLLLLLL0000000K0LLLLLLE1",
		"11111111111111111111111111"
	],
	[
		"1111111111111111111111111111",
		"1P00000000000000000000000001",
		"111111111111111111111111D101",
		"1LLLLLLLL0000000000000000001",
		"1011111111111111111111111111",
		"10000000000000000000000000L1",
		"1111111111111111111101111101",
		"10000000000000K00000S00000L1",
		"1011111111111111111111111111",
		"10000D0LLLLLLE0000000000S001",
		"1111111111111111111111111111"
	],
	[
		"11111111111111",
		"1LLLLLLLLLLLE1",
		"10000000000001",
		"10111101111101",
		"10000100000001",
		"100001000000D1",
		"11110111101111",
		"10010000000001",
		"10000000000001",
		"10111111110001",
		"10000000000001",
		"1000000P000001",
		"11111011111101",
		"1S000000000001",
		"1000000000D001",
		"10111111111101",
		"1K000000000001",
		"1LLLLLLLLLLLL1",
		"11111111111111"
	],
	[
		"1111111111111111",
		"1LLLLLLLLLLLLLE1",
		"1000000000000001",
		"1011111001111101",
		"1000C00000000001",
		"10000001000S0001",
		"1111100111100111",
		"1SC0D10000000001",
		"1000000000000001",
		"1011111001111101",
		"1000000000000001",
		"1000000000000S01",
		"1111100111100111",
		"1000010000000001",
		"1K000000P0000001",
		"1011111001111101",
		"1000000000000001",
		"100000100000D001",
		"1111100000011111",
		"1LLLL00100SLLLL1",
		"1111111111111111"
	],
	[
		"11111111111111111111111111",
		"1P00000001000000000000LLL1",
		"10000000010000000S00000001",
		"10011111110000000000000001",
		"100000000000011111111100E1",
		"10000000000001000000000001",
		"11111111100001000000000001",
		"1LLLLLL0000001000D00000001",
		"10000000000001000000000001",
		"1000000000000S000111111111",
		"10000000000000000000000001",
		"10011111111111111100000D01",
		"10000D0000000000S100C00001",
		"1LLLLLLLLLL00K00C10000LLL1",
		"11111111111111111111111111"
	]
];
/**
* All twenty by id: 1-7 the original seven, 8-20 the thirteen made for Games Hub. The id is the number each had when it
* went live and is the key of its best run in a pupil's save, so it never changes.
*/
var MANSIONS_BY_ID = [...ORIGINAL_MANSIONS, ...MORE_MANSIONS];
/**
* The order pupils play them (James, 18 Dec 2026: easier new ones early, the hard originals later), by id. Difficulty is
* the slides on the shortest way out: 4, 5, 6, 6, 6, 6, 7, 8, 8, 8, 10, 11, 11, 12, 12, 14, 15, 20, 22, 23.
*/
var PLAY_ORDER = [
	8,
	9,
	10,
	11,
	12,
	13,
	14,
	2,
	15,
	16,
	17,
	18,
	19,
	1,
	20,
	6,
	4,
	3,
	5,
	7
];
/** Mansion n (1-20, in play order). */
var MANSIONS = PLAY_ORDER.map((id) => MANSIONS_BY_ID[id - 1]);
/** The id (save key) of mansion n in play order. */
var mansionId = (n) => PLAY_ORDER[n - 1] ?? n;
/** The original's palette letter for each mansion (Green, Blue, Stone, Red). */
var PALETTE_ORDER = "GBSRBGRB";
var paletteOf = (n) => PALETTE_ORDER[n % 8];
/** Mansion n's walls (each keeps the colours of its id). */
var mansionPalette = (n) => paletteOf(mansionId(n) - 1);
//#endregion
//#region src/games/klepto/heist/nights.ts
/**
* Night heists: a fresh mansion for every night after the original seven (docs/KLEPTO-PLAN.md). The original game came
* with a mansion maker page (public/procgen.html); this is the same idea, made for its sliding cat: rooms of wall bars and
* pillars, then the cat, key, way out, loot and guards placed only where a sliding cat can reach, and the whole mansion
* thrown away and made again unless `canEscape` and `canTakeAllLoot` say it can be won with all its loot. Same night number, same mansion, on any device.
*/
/** A small seeded random (mulberry32). */
function seeded(seed) {
	let a = seed >>> 0;
	return () => {
		a = a + 1831565813 >>> 0;
		let t = a;
		t = Math.imul(t ^ t >>> 15, t | 1);
		t ^= t + Math.imul(t ^ t >>> 7, t | 61);
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
/** How busy night n is: more guards, then cameras and spikes. */
function nightRecipe(night) {
	const n = Math.max(1, night);
	return {
		width: 16 + Math.min(14, n * 2 % 16),
		height: 20 + Math.min(14, n * 3 % 16),
		dogs: Math.min(4, 1 + Math.floor(n / 2)),
		cameras: n >= 3 ? Math.min(3, Math.floor((n - 1) / 3)) : 0,
		spikes: n >= 2 ? Math.min(6, n) : 0,
		loot: Math.min(30, 12 + n * 2)
	};
}
function nightMansion(night) {
	for (let attempt = 0; attempt < 400; attempt++) {
		const rows = tryNight(night, seeded(night * 7919 + attempt * 104729 + 17));
		if (rows) return rows;
	}
	return [
		"1111111111111111",
		"1P0000000000000L",
		"1000000000000001",
		"10000K0000000001",
		"1000000000000001",
		"10L00000000000E1",
		"1111111111111111"
	].map((r) => r.slice(0, 15) + "1");
}
function tryNight(night, rnd) {
	const r = nightRecipe(night);
	const W = r.width;
	const H = r.height;
	const g = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => x === 0 || y === 0 || x === W - 1 || y === H - 1 ? "1" : "0"));
	const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
	const bars = Math.floor(W * H / 28);
	for (let i = 0; i < bars; i++) {
		const across = rnd() < .5;
		const len = int(2, across ? Math.floor(W / 2) : Math.floor(H / 3));
		const x = int(1, W - 2);
		const y = int(1, H - 2);
		for (let k = 0; k < len; k++) {
			const xx = across ? x + k : x;
			const yy = across ? y : y + k;
			if (xx > 0 && yy > 0 && xx < W - 1 && yy < H - 1) g[yy][xx] = "1";
		}
	}
	for (let i = 0; i < Math.floor(W * H / 40); i++) g[int(1, H - 2)][int(1, W - 2)] = "1";
	const floor = () => {
		for (let t = 0; t < 200; t++) {
			const x = int(1, W - 2);
			const y = int(1, H - 2);
			if (g[y][x] === "0") return [x, y];
		}
		return null;
	};
	const p = floor();
	if (!p) return null;
	g[p[1]][p[0]] = "P";
	const rowsNow = () => g.map((row) => row.join(""));
	const pickFrom = (set, far, min) => {
		const list = [...set].map((s) => s.split(",").map(Number)).filter(([x, y]) => g[y][x] === "0" && Math.abs(x - far[0]) + Math.abs(y - far[1]) >= min);
		return list.length ? list[Math.floor(rnd() * list.length)] : null;
	};
	const k = pickFrom(reachWithoutKey(rowsNow()), p, Math.floor((W + H) / 3));
	if (!k) return null;
	g[k[1]][k[0]] = "K";
	const e = pickFrom(reachWithoutKey(rowsNow()), k, Math.floor((W + H) / 4));
	if (!e) return null;
	g[e[1]][e[0]] = "E";
	const rows = rowsNow();
	if (!canEscape(rows)) return null;
	const spots = [...passable(rows)].map((s) => s.split(",").map(Number)).filter(([x, y]) => g[y][x] === "0");
	if (spots.length < r.loot + r.dogs + r.spikes + r.cameras + 4) return null;
	shuffle(spots, rnd);
	let i = 0;
	for (let n = 0; n < r.loot; n++, i++) g[spots[i][1]][spots[i][0]] = "L";
	let dogs = 0;
	for (; i < spots.length && dogs < r.dogs; i++) {
		const [x, y] = spots[i];
		if (Math.abs(x - p[0]) + Math.abs(y - p[1]) < 7 || y === p[1]) continue;
		if (g[y][x - 1] === "1" && g[y][x + 1] === "1") continue;
		g[y][x] = "D";
		dogs++;
	}
	let cams = 0;
	for (; i < spots.length && cams < r.cameras; i++) {
		const [x, y] = spots[i];
		if (Math.abs(x - p[0]) + Math.abs(y - p[1]) < 7) continue;
		g[y][x] = "C";
		cams++;
	}
	let spikes = 0;
	for (; i < spots.length && spikes < r.spikes; i++) {
		const [x, y] = spots[i];
		if (Math.abs(x - p[0]) + Math.abs(y - p[1]) < 3) continue;
		g[y][x] = "S";
		spikes++;
	}
	const done = g.map((row) => row.join(""));
	return canEscape(done) && canTakeAllLoot(done) ? done : null;
}
/** Tiles a sliding cat passes over so far (a key or way out not placed yet waits in a walled-in corner nothing reaches). */
function reachWithoutKey(rows) {
	const r = [...rows];
	if (!r.some((row) => row.includes("K"))) r[0] = "K" + r[0].slice(1);
	if (!r.some((row) => row.includes("E"))) r[0] = r[0].slice(0, -1) + "E";
	return passable(r);
}
function shuffle(a, rnd) {
	for (let i = a.length - 1; i > 0; i--) {
		const j = Math.floor(rnd() * (i + 1));
		[a[i], a[j]] = [a[j], a[i]];
	}
}
//#endregion
//#region src/games/klepto/heist/stash.ts
/**
* KleptoKitty's own save (the `stash` the server keeps as { text }, docs/KLEPTO-PLAN.md): diamonds, looks bought and worn,
* the best run in each mansion and how many night heists are done. It decides nothing that counts: points, achievements
* and quests come only from the server's marked answers. Read with care (an old or odd save becomes a fresh one).
*/
var freshStash = () => ({
	v: 1,
	diamonds: 0,
	best: {},
	nights: 0,
	looks: [],
	wear: null,
	escapes: 0,
	open: 1,
	openedOn: ""
});
/** The Wardrobe: a painted hat each (src/games/klepto/art/looks/<id>.webp), price in diamonds. */
var LOOKS = [
	{
		id: "beanie",
		name: "Red beanie",
		price: 50,
		emoji: "🧶"
	},
	{
		id: "party",
		name: "Party hat",
		price: 80,
		emoji: "🥳"
	},
	{
		id: "beret",
		name: "Painter’s beret",
		price: 120,
		emoji: "🎨"
	},
	{
		id: "flowers",
		name: "Flower crown",
		price: 160,
		emoji: "🌼"
	},
	{
		id: "pirate",
		name: "Pirate hat",
		price: 200,
		emoji: "🏴‍☠️"
	},
	{
		id: "tophat",
		name: "Top hat",
		price: 260,
		emoji: "🎩"
	},
	{
		id: "wizard",
		name: "Wizard hat",
		price: 320,
		emoji: "🧙"
	},
	{
		id: "viking",
		name: "Viking helmet",
		price: 400,
		emoji: "⚔️"
	},
	{
		id: "crown",
		name: "Gold crown",
		price: 500,
		emoji: "👑"
	},
	{
		id: "santa",
		name: "Santa hat",
		price: 600,
		emoji: "🎅"
	}
];
var int = (v, max) => typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0;
function readStash(text) {
	if (!text) return freshStash();
	try {
		const raw = JSON.parse(text);
		if (!raw || typeof raw !== "object" || raw.v !== 1) return freshStash();
		const best = {};
		for (let n = 1; n <= MANSIONS.length; n++) {
			const b = raw.best?.[String(n)];
			if (b && typeof b === "object") best[String(n)] = {
				stars: int(b.stars, 3),
				loot: int(b.loot, 999),
				seconds: int(b.seconds, 9999),
				moves: int(b.moves, 9999)
			};
		}
		const ids = new Set(LOOKS.map((l) => l.id));
		const looks = Array.isArray(raw.looks) ? [...new Set(raw.looks.filter((l) => typeof l === "string" && ids.has(l)))] : [];
		return {
			v: 1,
			diamonds: int(raw.diamonds, 1e7),
			best,
			nights: int(raw.nights, 1e5),
			looks,
			wear: typeof raw.wear === "string" && looks.includes(raw.wear) ? raw.wear : null,
			escapes: int(raw.escapes, 1e7),
			open: typeof raw.open === "number" ? Math.max(1, int(raw.open, 1e5)) : Math.max(1, Math.min(MANSIONS.length, 1 + Object.values(best).filter((b) => b.stars > 0).length), int(raw.nights, 1e5) > 0 ? MANSIONS.length + int(raw.nights, 1e5) + 1 : 0),
			openedOn: typeof raw.openedOn === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.openedOn) ? raw.openedOn : ""
		};
	} catch {
		return freshStash();
	}
}
var writeStash = (s) => JSON.stringify(s);
/** Today's New Zealand date ('YYYY-MM-DD'): a new level may open once each NZ day. */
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
/** Mansions open to play (1 to 20). */
var mansionsOpen = (s) => Math.min(MANSIONS.length, s.open);
/** Night heists open once mansion 20 is escaped (and a day has turned). */
var nightsOpen = (s) => s.open > MANSIONS.length;
/** The newest night heist open (1 on); replayable until the next one opens. */
var nightOpen = (s) => Math.max(1, s.open - MANSIONS.length);
/** The level number of a mansion or a night heist. */
var levelOf = (w) => w.kind === "mansion" ? w.n : MANSIONS.length + w.n;
/** After escaping a level: opens the next if this was the newest and none opened today; `tomorrow` when it must wait. */
function afterEscape(s, level, today) {
	if (level !== s.open) return {
		stash: s,
		tomorrow: false
	};
	if (s.openedOn === today) return {
		stash: s,
		tomorrow: true
	};
	return {
		stash: {
			...s,
			open: s.open + 1,
			openedOn: today
		},
		tomorrow: false
	};
}
/** Stars for a run: 1 for escaping, 1 for every piece of loot, 1 for escaping within 20 seconds. */
function starsFor(r) {
	return 1 + (r.loot >= r.levelLoot ? 1 : 0) + (r.seconds <= 20 ? 1 : 0);
}
var diamondsFor = (loot, multiplier = 1) => loot * 10 * multiplier;
/** Keeps the better of two runs, field by field (stars and loot up, time and moves down). */
function better(a, b) {
	if (!a) return b;
	return {
		stars: Math.max(a.stars, b.stars),
		loot: Math.max(a.loot, b.loot),
		seconds: Math.min(a.seconds, b.seconds),
		moves: Math.min(a.moves, b.moves)
	};
}
//#endregion
//#region src/games/klepto/KleptoGame.tsx
/** The painted home card behind the title and "Opening KleptoKitty…" (docs/klepto-art/config.json), if it's painted yet. */
var COVER = Object.values([klepto_default])[0] ?? null;
/** What each mansion is called on its card (the original numbers them only). */
/** Names by mansion id (see PLAY_ORDER in heist/levels.ts for the order they are played). */
var MANSION_NAMES = [
	"The Green Room",
	"The Blue Hall",
	"The Long Gallery",
	"The Copper Study",
	"The Tall Tower",
	"The Garden Wing",
	"The Red Chimney",
	"The Library",
	"The Ballroom",
	"The Spiral Stair",
	"The Laser Gallery",
	"The Kennels",
	"The Vault",
	"The Clock Tower",
	"The Garden Maze",
	"The Greenhouse",
	"The Long Hall",
	"The Attic",
	"The Treasure Tower",
	"The Moonlit Palace"
];
var PALETTE_WORD = {
	G: "green",
	B: "blue",
	S: "stone",
	R: "red"
};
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
var nameOf = (n) => MANSION_NAMES[mansionId(n) - 1];
var keyOf = (n) => String(mansionId(n));
var whichName = (w) => w.kind === "mansion" ? `Mansion ${w.n}: ${nameOf(w.n)}` : `Night heist ${w.n}`;
var rowsOf = (w) => w.kind === "mansion" ? MANSIONS[w.n - 1] : nightMansion(w.n);
var paletteFor = (w) => w.kind === "mansion" ? mansionPalette(w.n) : paletteOf(w.n + 2);
/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
function KleptoGame({ backend, trial = false }) {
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
		seconds: 30,
		loot: 0,
		hasKey: false
	});
	/** The words shown big for a moment as a mansion starts (the original's "Level n" and first-go tips). */
	const [banner, setBanner] = (0, import_react.useState)(null);
	/** Goes up when a question closes after the server marked it, so the achievement pop-up and Trophy won line look again. */
	const [earnKey, setEarnKey] = (0, import_react.useState)(null);
	const marked = (0, import_react.useRef)(false);
	const { soundOn } = useSound();
	const visit = (0, import_react.useRef)(null);
	const resolver = (0, import_react.useRef)(null);
	const version = (0, import_react.useRef)(0);
	const saving = (0, import_react.useRef)(Promise.resolve());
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
				why: e instanceof KleptoError ? e.message : "KleptoKitty couldn’t be reached. Check the internet and try again."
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
			flash(e instanceof KleptoError ? e.message : "KleptoKitty couldn’t get a question. Try again in a moment.");
			return false;
		}
		const question = v.questions[v.answered];
		if (!question) return false;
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
			if (e instanceof KleptoError && e.code === "ended") visit.current = null;
			return {
				correct: false,
				fact: "",
				boxBefore: 0,
				boxAfter: 0
			};
		}
	}
	const startPlay = (0, import_react.useCallback)((which) => {
		setHud({
			seconds: 30,
			loot: 0,
			hasKey: false
		});
		setScreen({
			kind: "play",
			which,
			mansion: new Mansion(rowsOf(which)),
			dead: null,
			usedLife: 0
		});
		const lines = which.kind === "mansion" && which.n === 1 ? [
			window.matchMedia("(pointer: coarse)").matches ? "Swipe to move" : "Arrows to move",
			"Find the key",
			"Grab loot",
			"Escape"
		] : [which.kind === "mansion" ? `Mansion ${which.n}` : `Night ${which.n}`];
		lines.forEach((line, i) => window.setTimeout(() => setBanner(line), i * 1600));
		window.setTimeout(() => setBanner(null), lines.length * 1600);
	}, []);
	const onEnd = (0, import_react.useCallback)((end) => {
		setScreen((s) => {
			if (s.kind !== "play") return s;
			if (!end.out) return {
				...s,
				dead: end.why
			};
			const stars = starsFor(end.results);
			const diamonds = diamondsFor(end.results.loot);
			const next = {
				...stash,
				diamonds: stash.diamonds + diamonds,
				escapes: stash.escapes + 1,
				best: { ...stash.best }
			};
			if (s.which.kind === "mansion") next.best[keyOf(s.which.n)] = better(stash.best[keyOf(s.which.n)], {
				stars,
				loot: end.results.loot,
				seconds: end.results.seconds,
				moves: end.results.moves
			});
			else next.nights = Math.max(stash.nights, s.which.n);
			const opened = afterEscape(next, levelOf(s.which), nzToday());
			save(opened.stash);
			return {
				kind: "done",
				which: s.which,
				mansion: s.mansion,
				results: end.results,
				stars,
				safe: end.results.loot > 0 ? "ready" : "tried",
				diamonds,
				tomorrow: opened.tomorrow
			};
		});
	}, [save, stash]);
	async function secondChance() {
		if (screen.kind !== "play" || !screen.dead) return;
		const s = screen;
		if (!await ask(s.dead === "time" ? "clock" : "life")) return;
		if (s.dead === "time") s.mansion.addTime(10);
		else s.mansion.secondChance();
		setScreen({
			...s,
			dead: null,
			usedLife: s.usedLife + 1
		});
	}
	async function crackSafe() {
		if (screen.kind !== "done" || screen.safe !== "ready") return;
		const s = screen;
		const right = await ask("safe");
		const extra = right ? diamondsFor(s.results.loot, 1) : 0;
		if (right) save({
			...stash,
			diamonds: stash.diamonds + extra
		});
		setScreen({
			...s,
			safe: right ? "cracked" : "tried",
			diamonds: s.diamonds + extra
		});
	}
	async function buy(id) {
		const look = LOOKS.find((l) => l.id === id);
		if (!look || stash.looks.includes(id) || stash.diamonds < look.price) return;
		if (!await ask("shop")) return;
		save({
			...stash,
			diamonds: stash.diamonds - look.price,
			looks: [...stash.looks, id],
			wear: id
		});
	}
	const wear = (id) => save({
		...stash,
		wear: id
	});
	const nextAfter = (w) => {
		const next = w.kind === "night" ? {
			kind: "night",
			n: w.n + 1
		} : w.n < MANSIONS.length ? {
			kind: "mansion",
			n: w.n + 1
		} : {
			kind: "night",
			n: 1
		};
		return levelOf(next) <= stash.open ? next : null;
	};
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
	const paused = asking !== null || guide !== null || help || goals;
	const playing = screen.kind === "play" ? screen : null;
	const shownMansion = screen.kind === "play" || screen.kind === "done" ? screen : null;
	const open = mansionsOpen(stash);
	const totalStars = (0, import_react.useMemo)(() => Object.values(stash.best).reduce((n, b) => n + b.stars, 0), [stash]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "kk-window",
		children: [
			shownMansion && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeistCanvas, {
				mansion: shownMansion.mansion,
				palette: paletteFor(shownMansion.which),
				hat: LOOKS.find((l) => l.id === stash.wear) ?? null,
				paused: paused || !playing || playing.dead !== null,
				sound: soundOn,
				onTick: setHud,
				onEnd
			}),
			status.kind !== "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "kk-cover kk-cover--painted",
				style: COVER ? { backgroundImage: `url(${COVER})` } : void 0,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "kk-card",
					role: "status",
					children: [
						status.kind === "loading" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Opening KleptoKitty…" }),
						status.kind === "off" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Your teacher has turned KleptoKitty off for now." }),
						status.kind === "failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: status.why }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "kk-hbtn kk-hbtn--main",
							onClick: () => void load(),
							children: "Try again"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							className: "kk-hbtn",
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
				className: "kk-title",
				style: COVER ? { backgroundImage: `url(${COVER})` } : void 0,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "kk-title__box",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "kk-logo",
							children: "KleptoKitty"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "kk-rhyme",
							children: [
								"“",
								"If a black cat crosses your path, count your diamonds, for they may vanish by dawn.",
								"”"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "kk-big",
							onClick: () => setScreen({ kind: "map" }),
							autoFocus: true,
							children: "Start the heist"
						})
					]
				})
			}),
			ready && screen.kind === "map" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "kk-menu",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "kk-menu__inner",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "kk-menu__title",
							children: "Pick a mansion"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "kk-menu__sub",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "kk-chip",
									children: [
										"💎 ",
										stash.diamonds,
										" diamonds"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "kk-chip",
									children: [
										"⭐ ",
										totalStars,
										" of ",
										MANSIONS.length * 3,
										" stars"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "kk-chip kk-chip--btn",
									onClick: () => setScreen({ kind: "wardrobe" }),
									children: "🎩 Wardrobe"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
							className: "kk-mansions",
							children: [MANSIONS.map((rows, i) => {
								const n = i + 1;
								const best = stash.best[keyOf(n)];
								const locked = n > open && !best;
								const tomorrow = n === open + 1 && stash.openedOn === nzToday() && (stash.best[keyOf(open)]?.stars ?? 0) > 0;
								const pal = mansionPalette(n);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: `kk-mansion kk-mansion--${PALETTE_WORD[pal]}`,
									disabled: locked,
									onClick: () => startPlay({
										kind: "mansion",
										n
									}),
									"aria-label": locked ? `Mansion ${n}: locked. ${tomorrow ? "Opens tomorrow." : `Escape mansion ${n - 1} first.`}` : `Mansion ${n}: ${nameOf(n)}, ${best?.stars ?? 0} stars`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "kk-mansion__n",
											children: locked ? "🔒" : n
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "kk-mansion__name",
											children: nameOf(n)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "kk-mansion__size",
											children: locked && tomorrow ? "Opens tomorrow" : `${rows[0].length} × ${rows.length}`
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "kk-stars",
											"aria-hidden": "true",
											children: [
												0,
												1,
												2
											].map((k) => k < (best?.stars ?? 0) ? "★" : "☆").join("")
										})
									]
								}) }, n);
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "kk-mansion kk-mansion--night",
								disabled: !nightsOpen(stash),
								onClick: () => startPlay({
									kind: "night",
									n: nightOpen(stash)
								}),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "kk-mansion__n",
										children: nightsOpen(stash) ? "🌙" : "🔒"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "kk-mansion__name",
										children: nightsOpen(stash) ? `Night heist ${nightOpen(stash)}` : "Night heists"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "kk-mansion__size",
										children: nightsOpen(stash) ? `${stash.nights} done` : (stash.best[keyOf(MANSIONS.length)]?.stars ?? 0) > 0 ? "Open tomorrow" : `Escape all ${MANSIONS.length} first`
									})
								]
							}) })]
						})
					]
				})
			}),
			ready && screen.kind === "wardrobe" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "kk-menu",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "kk-menu__inner",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "kk-menu__title",
							children: "The Wardrobe"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "kk-menu__sub",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "kk-chip",
								children: [
									"💎 ",
									stash.diamonds,
									" diamonds"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "kk-chip kk-chip--quiet",
								children: "Every buy needs a right answer. A wrong answer keeps your diamonds."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "kk-looks",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: `kk-look${stash.wear === null ? " kk-look--on" : ""}`,
								onClick: () => wear(null),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "kk-look__pic",
										"aria-hidden": "true",
										children: "🐈‍⬛"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "kk-look__name",
										children: "No hat"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "kk-look__price",
										children: stash.wear === null ? "Wearing" : "Wear"
									})
								]
							}) }), LOOKS.map((l) => {
								const have = stash.looks.includes(l.id);
								const pic = paintingUrl(`looks/${l.id}`);
								const afford = stash.diamonds >= l.price;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: `kk-look${stash.wear === l.id ? " kk-look--on" : ""}`,
									disabled: !have && !afford,
									onClick: () => have ? wear(l.id) : void buy(l.id),
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "kk-look__pic",
											"aria-hidden": "true",
											children: pic ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: pic,
												alt: ""
											}) : l.emoji
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "kk-look__name",
											children: l.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "kk-look__price",
											children: have ? stash.wear === l.id ? "Wearing" : "Wear" : `💎 ${l.price}`
										})
									]
								}) }, l.id);
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "kk-row",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "kk-big kk-big--quiet",
								onClick: () => setScreen({ kind: "map" }),
								children: "Back to the mansions"
							})
						})
					]
				})
			}),
			ready && playing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "kk-hud",
				"aria-live": "off",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "kk-chip kk-chip--dark",
						children: whichName(playing.which)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "kk-chip kk-chip--dark",
						children: [
							"💎 ",
							hud.loot,
							"/",
							playing.mansion.levelLoot
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `kk-chip kk-chip--dark${hud.hasKey ? " kk-chip--key" : ""}`,
						children: hud.hasKey ? "🗝️ Got the key" : "🗝️ Find the key"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `kk-clock${hud.seconds <= 5 ? " kk-clock--low" : ""}`,
						"aria-label": `${hud.seconds} seconds left`,
						children: hud.seconds
					})
				]
			}),
			ready && playing && banner && !playing.dead && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "kk-banner",
				"aria-live": "polite",
				children: banner
			}),
			ready && playing?.dead && !asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "kk-cover kk-cover--soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "kk-card kk-dead",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "kk-dead-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "kk-dead-title",
							className: "kk-dead__words",
							children: DEATH_WORDS[playing.dead]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: playing.dead === "time" ? `Answer a maths question for 10 more seconds.` : "Answer a maths question to slip away and carry on from your last stop." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "kk-card__btns",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "kk-hbtn",
									onClick: () => setScreen({ kind: "map" }),
									children: "Mansions"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "kk-hbtn",
									onClick: () => startPlay(playing.which),
									children: "Start again"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "kk-hbtn kk-hbtn--main",
									onClick: () => void secondChance(),
									autoFocus: true,
									children: playing.dead === "time" ? "⏱️ Extra time" : "😺 Nine lives"
								})
							]
						})
					]
				})
			}),
			ready && screen.kind === "done" && !asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "kk-cover kk-cover--soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "kk-card kk-done",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "kk-done-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "kk-done-title",
							children: screen.which.kind === "mansion" && screen.which.n === MANSIONS.length ? "Victory!" : "Mansion complete!"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "kk-done__name",
							children: whichName(screen.which)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "kk-stars kk-stars--big",
							"aria-label": `${screen.stars} stars`,
							children: [
								0,
								1,
								2
							].map((k) => k < screen.stars ? "★" : "☆").join("")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
							className: "kk-done__stats",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Time" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: [screen.results.seconds, "s"] })] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Loot" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: [Math.floor(screen.results.loot / Math.max(1, screen.results.levelLoot) * 100), "%"] })] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Moves" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: screen.results.moves })] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Diamonds" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: ["+", screen.diamonds] })] })
							]
						}),
						screen.safe === "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "kk-done__safe",
							children: "🔐 Crack the safe: a right answer doubles these diamonds."
						}),
						screen.safe === "cracked" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "kk-done__safe",
							children: "🔓 Safe cracked! Double diamonds."
						}),
						screen.safe === "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "double-offer",
							onClick: () => void crackSafe(),
							autoFocus: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["🔐 Double my diamonds!", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Crack the safe with a maths question" })] })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "kk-card__btns",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: screen.safe === "ready" ? "kk-hbtn double-skip" : "kk-hbtn",
									onClick: () => setScreen({ kind: "map" }),
									children: "Mansions"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: screen.safe === "ready" ? "kk-hbtn double-skip" : "kk-hbtn",
									onClick: () => startPlay(screen.which),
									children: "Play again"
								}),
								screen.safe === "ready" ? null : (() => {
									const next = nextAfter(screen.which);
									return next ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "kk-hbtn kk-hbtn--main",
										onClick: () => startPlay(next),
										autoFocus: true,
										children: next.kind === "night" && screen.which.kind === "mansion" ? "🌙 Night heists" : "Next mansion"
									}) : screen.tomorrow ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "kk-done__safe",
										children: [
											"🌙 ",
											screen.which.kind === "mansion" && screen.which.n < MANSIONS.length ? `Mansion ${screen.which.n + 1}` : "The next night heist",
											" opens tomorrow. One new mansion a day!"
										]
									}) : null;
								})()
							]
						})
					]
				})
			}),
			ready && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "kk-top",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {
						onHelp: () => setHelp(true),
						onGoals: () => setGoals(true),
						onBack: screen.kind === "play" || screen.kind === "done" || screen.kind === "wardrobe" ? () => setScreen({ kind: "map" }) : null
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "kk-visit",
						"aria-label": visitLine(answered),
						children: [Array.from({ length: 5 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `kk-dot ${i < answered ? "kk-dot--done" : ""}`,
							"aria-hidden": "true"
						}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "kk-visit__words",
							children: visitLine(answered)
						})]
					})]
				}),
				toast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "kk-toast",
					role: "status",
					children: toast
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
					games: ["klepto"],
					watch: earnKey,
					off: trial
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
					games: ["klepto"],
					watch: earnKey,
					off: trial
				})
			] }),
			asking && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: shown(asking.question),
				title: MOMENT_TITLE[asking.activity],
				note: MOMENT_LINE[asking.activity],
				spot: "klepto",
				onSubmit: (value, ms) => mark(asking, value, ms),
				onDone: (res) => finishAsk(res.correct)
			}),
			guide !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "kk-cover kk-cover--soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "kk-card kk-guide",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "kk-guide-title",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "kk-guide__count",
							children: [
								guide + 1,
								" of ",
								GUIDE.length
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "kk-guide-title",
							children: GUIDE[guide].title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: GUIDE[guide].say }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "kk-card__btns",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "kk-hbtn",
									onClick: () => speak(GUIDE[guide].say, "voice/klepto/"),
									children: "Hear it"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "kk-hbtn",
									onClick: () => setGuide(null),
									children: "Skip"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "kk-hbtn kk-hbtn--main",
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
				className: "kk-cover kk-cover--soft",
				onClick: () => setHelp(false),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "kk-card kk-help",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "kk-help-title",
					onClick: (e) => e.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "kk-help-title",
							children: "How to play"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: HOW_TO_PLAY.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "kk-say",
							onClick: () => speak(line, "voice/klepto/"),
							"aria-label": "Hear it",
							children: "🔈"
						}), line] }, line)) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "kk-card__btns",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "kk-hbtn",
								onClick: () => {
									setHelp(false);
									setGuide(0);
								},
								children: "Replay the guide"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "kk-hbtn kk-hbtn--main",
								onClick: () => setHelp(false),
								autoFocus: true,
								children: "Close"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "kk-credit",
							children: "KleptoKitty is by Eoin McGrath (eoinmcg), made for the js13kGames 2025 game jam with LittleJS, MIT licence: github.com/eoinmcg/kleptokitty. Seven of the mansions, the rules and the sounds are his (the other thirteen are new, made in the same style); the pictures are painted for Games Hub."
						})
					]
				})
			})
		]
	});
}
function rewardLine(activity) {
	switch (activity) {
		case "life": return "Slipped away! Keep sneaking.";
		case "clock": return `+10 seconds!`;
		case "safe": return "Safe cracked! Double diamonds.";
		case "shop": return "Bought! Looking sharp.";
	}
}
//#endregion
//#region src/games/klepto/KleptoPlay.tsx
/** KleptoKitty in the hub, on the school's `klepto` server function (src/data/klepto.ts). */
function KleptoPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KleptoGame, { backend: liveKlepto });
}
//#endregion
export { KleptoPlay };

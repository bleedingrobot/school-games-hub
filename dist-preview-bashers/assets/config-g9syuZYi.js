var DT = 1 / 30;
var steps = (seconds) => Math.round(seconds * 30);
/** The countdown before GO. */
var COUNTDOWN_STEPS = steps(3);
/** A race never runs longer than this (a stuck replay can't spin forever). */
var MAX_RACE_STEPS = steps(480);
/** Turn radius by speed (m/s → m): SuperTuxKart's curve, times the class's turn factor. */
var TURN_RADIUS = [
	[0, 2],
	[10, 7.5],
	[25, 15],
	[45, 30]
];
/** Off the tarmac (inside the walls): top speed and pull are cut to this. */
var ROUGH_FACTOR = .6;
/** Car size for bumps: a car is two circles this far apart along it. */
var CAR_RADIUS = 1.05;
var CAR_HALF_LENGTH = .95;
/** James's numbers (1 Dec 2026), from SuperTuxKart's light / medium / heavy karts. */
var CLASSES = {
	sprint: {
		name: "Sprint",
		speed: .95,
		engine: .8,
		mass: .6,
		turn: 1,
		start: 1,
		knock: 1
	},
	muscle: {
		name: "Muscle",
		speed: 1,
		engine: .875,
		mass: .75,
		turn: 1.15,
		start: .8,
		knock: .8
	},
	heavy: {
		name: "Heavy",
		speed: 1.05,
		engine: 1,
		mass: 1,
		turn: 1.3,
		start: .6,
		knock: .6
	}
};
/** Heavy cars lose a little grip in hard corners near top speed (turn rate × this). */
var HEAVY_GRIP_LOSS = .88;
/** James's 9 cars (section 5). */
var CARS = [
	{
		id: "mudlark",
		name: "Mudlark",
		driver: "Rosa \"Gravel\" Reyes",
		cls: "sprint",
		body: "hatch",
		paint: "#2f9e44",
		trim: "#8a5a2b",
		starter: true
	},
	{
		id: "sandflea",
		name: "Sandflea",
		driver: "Kip Dusty",
		cls: "sprint",
		body: "buggy",
		paint: "#f2a900",
		trim: "#3b3b3b"
	},
	{
		id: "barebones",
		name: "Bare Bones",
		driver: "Nova Quick",
		cls: "sprint",
		body: "street",
		paint: "#e8e8e8",
		trim: "#e03131"
	},
	{
		id: "inferno",
		name: "Inferno",
		driver: "Blaze Marlowe",
		cls: "muscle",
		body: "coupe",
		paint: "#c92a2a",
		trim: "#ff922b",
		starter: true
	},
	{
		id: "chromedome",
		name: "Chromedome",
		driver: "Dee \"Shine\" Okafor",
		cls: "muscle",
		body: "hotrod",
		paint: "#adb5bd",
		trim: "#1c7ed6"
	},
	{
		id: "nighthawk",
		name: "Night Hawk",
		driver: "Agent Vex",
		cls: "muscle",
		body: "pursuit",
		paint: "#1a1b1e",
		trim: "#7048e8"
	},
	{
		id: "bigstomp",
		name: "Big Stomp",
		driver: "Tank Tavita",
		cls: "heavy",
		body: "monster",
		paint: "#1971c2",
		trim: "#fcc419",
		starter: true
	},
	{
		id: "roadtitan",
		name: "Road Titan",
		driver: "Ma Haulberg",
		cls: "heavy",
		body: "rig",
		paint: "#e67700",
		trim: "#495057"
	},
	{
		id: "hookjaw",
		name: "Hookjaw",
		driver: "Rusty Ngata",
		cls: "heavy",
		body: "tow",
		paint: "#5c940d",
		trim: "#212529"
	}
];
var carById = (id) => CARS.find((c) => c.id === id) ?? CARS[0];
/** Slide this long for blue flames, this long for orange. */
var SLIDE_LEVEL_1 = steps(1);
var SLIDE_LEVEL_2 = steps(3);
/** Chief's guided first go: blue flames from a slide this short (so the first try works). */
var GUIDE_SLIDE_STEPS = steps(.4);
/** Rain (the Harbour Cup's twist): turning grip × this. */
var WET_GRIP = .88;
/** While sliding, steering turns between these shares of the slide's own turn (steer out = wide, steer in = tight). */
var SLIDE_TURN_MIN = .2;
var SLIDE_TURN_MAX = .8;
/** The slide's own turn rate, × a full-lock turn at that speed. */
var SLIDE_TURN_RATE = 1.45;
/** Blue and orange boosts: extra m/s, how long, then a fade. */
var SLIDE_BOOSTS = [{
	add: 4.5,
	steps: steps(3)
}, {
	add: 6.5,
	steps: steps(4)
}];
var BOOST_FADE_STEPS = steps(1);
/** Press the throttle this soon after GO: big or small boost (× the class's start factor). */
var LAUNCH_BIG_STEPS = steps(.3);
var LAUNCH_SMALL_STEPS = steps(.5);
/** The boost lasts this long (then fades). */
var LAUNCH_STEPS = steps(1);
/** Holding the throttle in the last part of the countdown stalls the engine this long after GO. */
var FALSE_START_WINDOW = steps(1);
var STALL_STEPS = steps(1);
/** Fully charged after this long in the box (and at least this fast). */
var SLIP_CHARGE_STEPS = steps(2.5);
var SLIP_FADE_STEPS = steps(2);
/** A charge shorter than this gives nothing. */
var SLIP_MIN_CHARGE = steps(.5);
var NITRO_ENGINE = 1.2;
/** The extra lingers this long after letting go. */
var NITRO_LINGER_STEPS = steps(1);
/** A collected can comes back after this long. */
var PICKUP_RESPAWN_STEPS = steps(2);
var PICKUP_RADIUS = 1.6;
var PAD_STEPS = steps(1.5);
/** Scraping a wall or obstacle: speed × this each step you push into it (plus the share of speed going into it). */
var SCRAPE_SLOW = .985;
/** Off the track or into a pit: the tow crane lifts you back this long. */
var TOW_STEPS = steps(1.2);
/** Further out than the wall line by this much counts as off the track (only where there is no wall). */
var OFF_TRACK_MARGIN = 1.5;
/** Spun out (weapons, Stage 3): this long × the class's knock factor, then safe this long. */
var SPIN_STEPS = steps(1.5);
var SAFE_STEPS = steps(7);
/** Bumps weaker than this are just a nudge (no "bump" event). */
var BUMP_EVENT = 2.5;
/** Body roll: radians per m/s² of sideways pull, and the most it leans. */
var ROLL_PER_G = .012;
var ROLL_MAX = .16;
/** Airborne this long before landing makes a "land" (bounce, dust, shake). */
var AIR_STEPS = steps(.2);
/** A crate is smashed within this of its centre, and is back after 2 s (like a nitro can). */
var CRATE_RADIUS = 1.8;
/** The weapon roulette spins this long after a crate before the weapon lands (the answer is marked meanwhile). */
var ROULETTE_STEPS = steps(1);
/** No Homing Missiles or Hunter Drones from crates in the first 15 s of a race. */
var NO_HOMING_STEPS = steps(15);
/** A dropped item can't hit the car that dropped it for this long. */
var OWN_SAFE_STEPS = steps(1);
/** Oil Slick: the car that hits it slows to 30% for 1 s; worn as armour it lasts 10 s and stops one hit. */
var OIL_SLOW = .3;
var OIL_SLOW_STEPS = steps(1);
var OIL_RADIUS = 1.7;
var OIL_LIFE_STEPS = steps(40);
var ARMOUR_STEPS = steps(10);
/** A skipped question (James, 3 Dec 2026): no weapon; the car spins out and its oiled tyres hold it to 60% of its top speed,
* with no nitro, for 30 s. */
var SKIP_SLOW = .6;
var SKIP_STEPS = steps(30);
var MISSILE_TURN = 3.2;
var MISSILE_LIFE_STEPS = steps(5);
var BALL_LIFE_STEPS = steps(4);
var TURBO_STEPS = steps(3.5);
var HOOK_STEPS = steps(1.5);
var MUD_MIN_STEPS = steps(3);
var MUD_MAX_STEPS = steps(4.5);
/** Scrambler: crates and oil slicks swap for 5 s. */
var SCRAMBLE_STEPS = steps(5);
/** Crusher: 10 s of a press on your roof; cars within 3 m are flattened to half speed for 5 s. */
var CRUSHER_STEPS = steps(10);
var CRUSH_SLOW = .5;
var CRUSH_SLOW_STEPS = steps(5);
var DRONE_SLOW = .5;
var DRONE_SLOW_STEPS = steps(2);
var DRONE_LIFE_STEPS = steps(25);
/** EMP Pulse: every car ahead slows to 60%, for 1 s plus up to 2 s more the further ahead and up to 1 s more the faster. */
var EMP_SLOW = .6;
/** Falling Girder: its shadow warns the leader first, then it drops: 0.2× speed for 2 s. */
var GIRDER_WARN_STEPS = steps(.8);
var GIRDER_SLOW = .2;
var GIRDER_SLOW_STEPS = steps(2);
var BOT_LEVELS = {
	easy: {
		name: "Easy",
		speed: .6,
		nitro: false,
		slip: false,
		falseStart: .08,
		aim: 0,
		slideBend: 0,
		launch: 6,
		launchSpread: 20,
		ease: .25
	},
	medium: {
		name: "Medium",
		speed: .8,
		nitro: true,
		slip: false,
		falseStart: .04,
		aim: 1,
		slideBend: .7,
		launch: 2,
		launchSpread: 14,
		ease: .18
	},
	hard: {
		name: "Hard",
		speed: .92,
		nitro: true,
		slip: true,
		falseStart: .01,
		aim: 1,
		slideBend: .8,
		launch: 0,
		launchSpread: 8,
		ease: .1
	},
	expert: {
		name: "Expert",
		speed: 1,
		nitro: true,
		slip: true,
		falseStart: 0,
		aim: 2,
		slideBend: .82,
		launch: 0,
		launchSpread: 3,
		ease: .05
	}
};
var RUBBER_PUSH = .1;
/** Seconds after GO when the last car is knocked out: 30 s, then every 20 s, then every 10 s. */
var ELIMINATIONS = [
	30,
	50,
	70,
	80,
	90,
	100,
	110
];
var TAU = Math.PI * 2;
/** sin(x) to about 1e-9 from + − × ÷ only (Math.sin may differ in the last bits between browsers). */
function sin(x) {
	let a = x - TAU * Math.floor((x + Math.PI) / TAU);
	if (a > Math.PI / 2) a = Math.PI - a;
	else if (a < -Math.PI / 2) a = -Math.PI - a;
	const a2 = a * a;
	return a * (1 + a2 * (-1 / 6 + a2 * (1 / 120 + a2 * (-1 / 5040 + a2 * (1 / 362880 + a2 * (-1 / 39916800 + a2 * (1 / 6227020800 + a2 * (-1 / 1307674368e3))))))));
}
var cos = (x) => sin(x + Math.PI / 2);
//#endregion
export { RUBBER_PUSH as $, LAUNCH_SMALL_STEPS as A, OFF_TRACK_MARGIN as B, GIRDER_SLOW as C, steps as Ct, HEAVY_GRIP_LOSS as D, GUIDE_SLIDE_STEPS as E, MUD_MAX_STEPS as F, OWN_SAFE_STEPS as G, OIL_RADIUS as H, MUD_MIN_STEPS as I, PICKUP_RESPAWN_STEPS as J, PAD_STEPS as K, NITRO_ENGINE as L, MAX_RACE_STEPS as M, MISSILE_LIFE_STEPS as N, HOOK_STEPS as O, MISSILE_TURN as P, ROULETTE_STEPS as Q, NITRO_LINGER_STEPS as R, FALSE_START_WINDOW as S, sin as St, GIRDER_WARN_STEPS as T, OIL_SLOW as U, OIL_LIFE_STEPS as V, OIL_SLOW_STEPS as W, ROLL_PER_G as X, ROLL_MAX as Y, ROUGH_FACTOR as Z, DRONE_SLOW as _, TURBO_STEPS as _t, BOT_LEVELS as a, SLIDE_BOOSTS as at, ELIMINATIONS as b, carById as bt, CAR_HALF_LENGTH as c, SLIDE_TURN_MAX as ct, COUNTDOWN_STEPS as d, SLIP_CHARGE_STEPS as dt, SAFE_STEPS as et, CRATE_RADIUS as f, SLIP_FADE_STEPS as ft, DRONE_LIFE_STEPS as g, TOW_STEPS as gt, CRUSH_SLOW_STEPS as h, STALL_STEPS as ht, BOOST_FADE_STEPS as i, SKIP_STEPS as it, LAUNCH_STEPS as j, LAUNCH_BIG_STEPS as k, CAR_RADIUS as l, SLIDE_TURN_MIN as lt, CRUSH_SLOW as m, SPIN_STEPS as mt, ARMOUR_STEPS as n, SCRAPE_SLOW as nt, BUMP_EVENT as o, SLIDE_LEVEL_1 as ot, CRUSHER_STEPS as p, SLIP_MIN_CHARGE as pt, PICKUP_RADIUS as q, BALL_LIFE_STEPS as r, SKIP_SLOW as rt, CARS as s, SLIDE_LEVEL_2 as st, AIR_STEPS as t, SCRAMBLE_STEPS as tt, CLASSES as u, SLIDE_TURN_RATE as ut, DRONE_SLOW_STEPS as v, TURN_RADIUS as vt, GIRDER_SLOW_STEPS as w, EMP_SLOW as x, cos as xt, DT as y, WET_GRIP as yt, NO_HOMING_STEPS as z };

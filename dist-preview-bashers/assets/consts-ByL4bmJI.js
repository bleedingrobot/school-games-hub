//#region src/games/boostball/engine/sim/consts.ts
var CM = 1 / 50;
var DT = 1 / 120;
-650 * CM;
var ARENA = {
	halfX: 4e3 * CM,
	halfY: 5e3 * CM,
	height: 2e3 * CM,
	cornerCut: 1152 * CM,
	cornerRadius: 864 * CM,
	filletFloor: 256 * CM,
	filletCeil: 512 * CM,
	goalHalfW: 900 * CM,
	goalH: 640 * CM,
	goalDepth: 880 * CM,
	goalFillet: 150 * CM,
	margin: 1.9 * CM
};
var GOAL_SCORE_EXTRA = 4.25 * CM;
var ARENA_FRICTION = .6;
var ARENA_RESTITUTION = .3;
var BALL = {
	radius: 91.25 * CM,
	mass: 30,
	drag: .03,
	friction: .35,
	restitution: .6,
	maxSpeed: 6e3 * CM,
	maxAngSpeed: 6
};
2300 * CM;
var CAR_MAX_ANG_SPEED = 5.5;
var CAR_WORLD_FRICTION = .3;
var CAR_WORLD_RESTITUTION = .3;
var CAR_CAR_FRICTION = .09;
var CAR_CAR_RESTITUTION = .1;
var CAR_HATCH = {
	name: "hatch",
	hitboxSize: [
		120.507,
		86.6994,
		38.6591
	],
	hitboxOffset: [
		13.8757,
		0,
		20.755
	],
	frontWheel: {
		radius: 12.5,
		suspensionRest: 38.755,
		offset: [
			51.25,
			25.9,
			20.755
		]
	},
	backWheel: {
		radius: 15,
		suspensionRest: 37.055,
		offset: [
			-33.75,
			29.5,
			20.755
		]
	},
	dodgeDeadzone: .5
};
var SUSPENSION = {
	forceScaleFront: 36 - 1 / 4,
	forceScaleBack: 54.265,
	stiffness: 500,
	dampingCompression: 25,
	dampingRelaxation: 40,
	maxTravel: 12 * CM,
	subtraction: .05
};
var THROTTLE_TORQUE = 72e3 * CM;
var BRAKE_TORQUE = 2625 * CM;
var COASTING_BRAKE_FACTOR = .15;
var BRAKING_NO_THROTTLE_SPEED_THRESH = .01;
var THROTTLE_DEADZONE = .001;
var THROTTLE_AIR_ACCEL = 200 / 3 * CM;
var ROLLING_FRICTION_SCALE = 113.73963;
var STEER_ANGLE_FROM_SPEED = [
	[0, .53356],
	[500, .3193],
	[1e3, .18203],
	[1500, .1057],
	[1750, .08507],
	[3e3, .03454]
];
var POWERSLIDE_STEER_ANGLE_FROM_SPEED = [[0, .39235], [2500, .1261]];
var DRIVE_SPEED_TORQUE_FACTOR = [
	[0, 1],
	[1400, .1],
	[1410, 0]
];
var NON_STICKY_FRICTION_FACTOR = [
	[0, .1],
	[.7075, .5],
	[1, 1]
];
var LAT_FRICTION = [[0, 1], [1, .2]];
var LONG_FRICTION = [];
var HANDBRAKE_LAT_FRICTION_FACTOR = [[0, .1]];
var HANDBRAKE_LONG_FRICTION_FACTOR = [[0, .5], [1, .9]];
var BOOST_USED_PER_SECOND = 100 / 3;
var BOOST_MIN_TIME = .1;
var BOOST_ACCEL_GROUND = 2975 / 3 * CM;
var BOOST_ACCEL_AIR = 3175 / 3 * CM;
var BOOST_SPAWN_AMOUNT = 100 / 3;
2200 * CM;
2100 * CM;
var JUMP_ACCEL = 4375 / 3 * CM;
var JUMP_IMMEDIATE_FORCE = 875 / 3 * CM;
var JUMP_MIN_TIME = .025;
var JUMP_RESET_TIME_PAD = 1 / 40;
var JUMP_MAX_TIME = .2;
var JUMP_PRE_MIN_ACCEL_SCALE = .62;
var DOUBLEJUMP_MAX_DELAY = 1.25;
var FLIP_Z_DAMP_120 = .35;
var FLIP_Z_DAMP_START = .15;
var FLIP_Z_DAMP_END = .21;
var FLIP_TORQUE_TIME = .65;
var FLIP_PITCHLOCK_EXTRA_TIME = .3;
500 * CM;
var FLIP_SIDE_IMPULSE_MAX_SPEED_SCALE = 1.9;
var FLIP_BACKWARD_IMPULSE_MAX_SPEED_SCALE = 2.5;
var FLIP_BACKWARD_IMPULSE_SCALE_X = 16 / 15;
var CAR_TORQUE_SCALE = 2 * Math.PI / 65536 * 1e3;
var AIR_CONTROL_TORQUE = {
	pitch: 130,
	yaw: 95,
	roll: 400
};
var AIR_CONTROL_DAMPING = {
	pitch: 30,
	yaw: 20,
	roll: 50
};
200 * CM;
var AUTOFLIP_TIME = .4;
var AUTOFLIP_NORMZ_THRESH = Math.SQRT1_2;
var AUTOFLIP_ROLL_THRESH = 2.8;
100 * CM;
var BALL_CAR_EXTRA_IMPULSE_Z_SCALE = .35;
var BALL_CAR_EXTRA_IMPULSE_FORWARD_SCALE = .65;
var BALL_CAR_EXTRA_IMPULSE_MAXDELTAVEL = 4600;
var BALL_CAR_EXTRA_IMPULSE_FACTOR = [
	[0, .65],
	[500, .65],
	[2300, .55],
	[4600, .3]
];
var BUMP_COOLDOWN_TIME = .25;
var BUMP_MIN_FORWARD_DIST = 64.5;
var BUMP_VEL_GROUND = [
	[0, 5 / 6],
	[1400, 1100],
	[2200, 1530]
];
var BUMP_VEL_AIR = [
	[0, 5 / 6],
	[1400, 1390],
	[2200, 1945]
];
var BUMP_UPWARD_VEL = [
	[0, 2 / 6],
	[1400, 278],
	[2200, 417]
];
var CAR_SPAWN_REST_Z = 17 * CM;
var CAR_RESPAWN_Z = 36 * CM;
var PAD = {
	cylHeight: 95 * CM,
	cylRadBig: 208 * CM,
	cylRadSmall: 144 * CM,
	boxHeight: 64 * CM,
	boxRadBig: 160 * CM,
	boxRadSmall: 120 * CM,
	cooldownBig: 10,
	cooldownSmall: 4,
	amountBig: 100,
	amountSmall: 12
};
var mirror4 = (x, y) => [
	[x, y],
	[-x, y],
	[x, -y],
	[-x, -y]
];
var mirrorY = (x, y) => [[x, y], [x, -y]];
var mirrorX = (x, y) => [[x, y], [-x, y]];
var PADS_BIG = [...mirrorX(3500, 0), ...mirror4(3e3, 4e3)];
var PADS_SMALL = [
	...mirrorX(1e3, 0),
	...mirrorY(0, 1e3),
	...mirrorY(0, 2750),
	...mirrorY(0, 4140),
	...mirror4(2e3, 1010),
	...mirror4(1750, 2250),
	...mirror4(3500, 2430),
	...mirror4(920, 3230),
	...mirror4(1750, 4090)
];
var KICKOFF_SPOTS = [
	[
		-2e3,
		-2500,
		Math.PI / 4
	],
	[
		2e3,
		-2500,
		3 * Math.PI / 4
	],
	[
		-250,
		-3750,
		Math.PI / 2
	],
	[
		250,
		-3750,
		Math.PI / 2
	],
	[
		0,
		-4500,
		Math.PI / 2
	]
];
var RESPAWN_SPOTS = [
	[
		-2250,
		-4500,
		Math.PI / 2
	],
	[
		-2625,
		-4500,
		Math.PI / 2
	],
	[
		2250,
		-4500,
		Math.PI / 2
	],
	[
		2625,
		-4500,
		Math.PI / 2
	]
];
//#endregion
export { JUMP_MAX_TIME as $, CAR_RESPAWN_Z as A, FLIP_BACKWARD_IMPULSE_MAX_SPEED_SCALE as B, BUMP_UPWARD_VEL as C, CAR_CAR_RESTITUTION as D, CAR_CAR_FRICTION as E, CM as F, FLIP_Z_DAMP_120 as G, FLIP_PITCHLOCK_EXTRA_TIME as H, COASTING_BRAKE_FACTOR as I, GOAL_SCORE_EXTRA as J, FLIP_Z_DAMP_END as K, DOUBLEJUMP_MAX_DELAY as L, CAR_TORQUE_SCALE as M, CAR_WORLD_FRICTION as N, CAR_HATCH as O, CAR_WORLD_RESTITUTION as P, JUMP_IMMEDIATE_FORCE as Q, DRIVE_SPEED_TORQUE_FACTOR as R, BUMP_MIN_FORWARD_DIST as S, BUMP_VEL_GROUND as T, FLIP_SIDE_IMPULSE_MAX_SPEED_SCALE as U, FLIP_BACKWARD_IMPULSE_SCALE_X as V, FLIP_TORQUE_TIME as W, HANDBRAKE_LONG_FRICTION_FACTOR as X, HANDBRAKE_LAT_FRICTION_FACTOR as Y, JUMP_ACCEL as Z, BOOST_SPAWN_AMOUNT as _, THROTTLE_TORQUE as _t, ARENA_RESTITUTION as a, LONG_FRICTION as at, BRAKING_NO_THROTTLE_SPEED_THRESH as b, AUTOFLIP_TIME as c, PADS_BIG as ct, BALL_CAR_EXTRA_IMPULSE_FORWARD_SCALE as d, RESPAWN_SPOTS as dt, JUMP_MIN_TIME as et, BALL_CAR_EXTRA_IMPULSE_MAXDELTAVEL as f, ROLLING_FRICTION_SCALE as ft, BOOST_MIN_TIME as g, THROTTLE_DEADZONE as gt, BOOST_ACCEL_GROUND as h, THROTTLE_AIR_ACCEL as ht, ARENA_FRICTION as i, LAT_FRICTION as it, CAR_SPAWN_REST_Z as j, CAR_MAX_ANG_SPEED as k, BALL as l, PADS_SMALL as lt, BOOST_ACCEL_AIR as m, SUSPENSION as mt, AIR_CONTROL_TORQUE as n, JUMP_RESET_TIME_PAD as nt, AUTOFLIP_NORMZ_THRESH as o, NON_STICKY_FRICTION_FACTOR as ot, BALL_CAR_EXTRA_IMPULSE_Z_SCALE as p, STEER_ANGLE_FROM_SPEED as pt, FLIP_Z_DAMP_START as q, ARENA as r, KICKOFF_SPOTS as rt, AUTOFLIP_ROLL_THRESH as s, PAD as st, AIR_CONTROL_DAMPING as t, JUMP_PRE_MIN_ACCEL_SCALE as tt, BALL_CAR_EXTRA_IMPULSE_FACTOR as u, POWERSLIDE_STEER_ANGLE_FROM_SPEED as ut, BOOST_USED_PER_SECOND as v, BUMP_VEL_AIR as w, BUMP_COOLDOWN_TIME as x, BRAKE_TORQUE as y, DT as z };

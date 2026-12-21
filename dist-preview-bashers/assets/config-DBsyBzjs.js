var DT = 1 / 60;
/** How high one height level is, in tile widths. 0.5 means a slope that drops one level over one tile is a gentle hill. */
var LEVEL = .5;
var BALL_RADIUS = .3;
var MAX_SPEED = 4.5;
/** The marble can climb or drop this much (in tiles) in one go without it counting as a wall or a cliff. */
var STEP_UP = .3;
var STEP_DOWN = .3;
/** Sticky and slippery floors. `steer` multiplies the push, `drag` is the share of speed lost each step, `max` the speed limit. */
var SURFACES = {
	normal: {
		steer: 1,
		drag: .012,
		max: MAX_SPEED
	},
	ice: {
		steer: .3,
		drag: .0015,
		max: MAX_SPEED
	},
	mud: {
		steer: 1.3,
		drag: .06,
		max: 2.5
	},
	/** Brake pads (`p`, Marble Loco ideas, Dec 2026): slow the marble right down before a tricky bit, but still steer well. */
	brake: {
		steer: 1.2,
		drag: .1,
		max: 1.8
	}
};
/** In the air the player can only nudge the marble. */
var AIR_STEER = .3;
/** A bounce off a wall keeps this share of the speed. */
var BOUNCE = .45;
/** Bumpers push the marble out of a circle this big, at this speed. */
var BUMPER_RADIUS = .45;
var BUMPER_SPEED = 3.5;
/** Tiles a marble is never put back on: gaps, walls, the finish, and anything timed, bouncy or pushing. */
var UNSAFE_TILES = ".=fqtgjbewnoxldryRLUV";
/**
* Question stops (James, 20 Oct 2026: "2 more maths checks, for 1 sec off and .5 second off"). Like a pit stop (the clock
* stops, a question, recorded), but not a checkpoint: `k` takes 1 second off for a right answer, `h` half a second.
* What each kind of stop takes off for a right answer, in steps, by tile letter.
*/
var STOP_BONUS_STEPS = {
	c: 120,
	k: 60,
	h: 30
};
/** The marble picks a gem up when it is this close to it (tiles). */
var GEM_PICKUP_RADIUS = .5;
/** A fall asks a rescue question at most once in this many steps of play. */
var RESCUE_GAP_STEPS = 1200;
/** Below the lowest floor by this much, a falling marble is gone. */
var KILL_BELOW = 1.5;
/** A run that takes longer than this (count-up) is stopped. */
var MAX_RUN_STEPS = 18e3;
/**
* Timed hazards. Everything is worked out from the step number, so the same run always meets the same hazard
* at the same moment (no randomness, nothing to remember). Times are in steps (60 a second).
* Made gentler on 18 Nov 2026 (James: kids found timing the geysers too hard): longer warnings, trapdoors and crane arms open longer.
*/
var TIMED = {
	/** A geyser puffs every `period` steps; for the first `warn` it only steams (a warning), then for `active` it throws the marble up. */
	geyser: {
		period: 180,
		warn: 30,
		active: 30,
		boost: 1
	},
	/** A trapdoor is solid for `solid` steps out of every `period`, then drops away. It flickers for the last `warn` steps before. */
	trapdoor: {
		period: 240,
		solid: 210,
		warn: 45
	},
	/** A gate (a sweeping arm) is open for `open` steps out of every `period`, then shuts. */
	gate: {
		period: 210,
		open: 150,
		warn: 40
	}
};
/** Crumbling tiles (`x`): shake for `warn` steps after the marble first rolls on, then fall away for `gone` steps, then come back. */
var CRUMBLE = {
	warn: 40,
	gone: 240
};
/** Boost strips (`R` east, `L` west, `U` north, `V` south): launch the marble along the arrow at `speed`, above the usual speed limit for `steps` steps. */
var BOOST = {
	speed: 7,
	steps: 50
};
/**
* Moving platforms (`l` east-west, `d` north-south, a rectangle of them over a gap): a platform `size` tiles long slides along the
* lane and back, `stepsPerTile` steps a tile, resting `dwell` steps at each end so it is easy to get on and off. A marble on it is carried along.
*/
var PLATFORM = {
	stepsPerTile: 40,
	dwell: 60,
	size: 2
};
/**
* Turning bridges (`r`, a plus shape): the middle is always there; the east-west arms are there for `hold` steps, then
* the bridge turns for `turn` steps (only the middle is there), then the north-south arms for `hold` steps, then it turns back.
*/
var BRIDGE = {
	hold: 150,
	turn: 30
};
/**
* Sweepers (`y`, a post with a bar through it): the bar, `length` tiles each side of the post, goes round once every `period`
* steps and shoves a marble it hits sideways at least `push` tiles/s.
*/
var SWEEPER = {
	period: 320,
	length: 1.4,
	thick: .12,
	push: 2.5
};
//#endregion
export { UNSAFE_TILES as S, STEP_UP as _, BRIDGE as a, SWEEPER as b, CRUMBLE as c, KILL_BELOW as d, LEVEL as f, STEP_DOWN as g, RESCUE_GAP_STEPS as h, BOUNCE as i, DT as l, PLATFORM as m, BALL_RADIUS as n, BUMPER_RADIUS as o, MAX_RUN_STEPS as p, BOOST as r, BUMPER_SPEED as s, AIR_STEER as t, GEM_PICKUP_RADIUS as u, STOP_BONUS_STEPS as v, TIMED as x, SURFACES as y };

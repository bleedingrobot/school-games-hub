import { t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
import { t as askGameFunction } from "./gameFunction-CDIvCaCG.js";
var DT = 1 / 60;
/** Bit Bot's hit box (x is the middle of the box, y is its feet). */
var BOT_W = .75;
var BOT_H = .95;
/** Running: top speed and how quickly it gets there or stops. */
var RUN_SPEED = 7.5;
/** Gravity is this much stronger while rising with the jump button let go (a short hop). */
var RELEASE_GRAVITY = 2.6;
/** The double jump (level 2 on): about 2.6 tiles more. */
var DOUBLE_V = 18.5;
/** Wall jumps (level 6 on): sliding down a wall you push into is slow, and a jump kicks you off it. */
var WALL_SLIDE = 4.5;
var WALL_JUMP_V = 18.5;
var WALL_JUMP_VX = 8.5;
/** Conveyor belts `<` `>` carry you this fast. */
var BELT_SPEED = 3.5;
/** Below the map by this much is a fall (a bump). */
var FALL_OUT = 1.5;
/** Most boss questions a run can ask (after that the pad just drops the shield: "Overload!"). */
var BOSS_SLOTS = {
	"glitch-king": 8,
	"mega-core": 12
};
var BOSS_HITS = {
	"glitch-king": 3,
	"mega-core": 5
};
/** The boss's box (w × h tiles; it hovers with its bottom at its `B` cell's bottom). */
var BOSS_SIZE = {
	"glitch-king": {
		w: 2.6,
		h: 1.3
	},
	"mega-core": {
		w: 3.2,
		h: 1.6
	}
};
/** Falling glitch bolts in the arena: one every `every` steps, falling `speed` tiles/s, `size` tiles square. */
var BOLT = {
	size: .6,
	speed: 7
};
/** A run longer than this (all steps, docked too) is stopped: 6 minutes. */
var MAX_RUN_STEPS = 21600;
/** Gentle mode (per pupil, any level): hazards, enemies and moving things at 0.8× speed, coyote time doubled. */
var GENTLE_SPEED = .8;
/** Points (copy Toon Flap): only the first point runs of a day earn points. */
var POINTS = {
	finish: 2,
	firstFinish: 5,
	newGold: 3
};
//#endregion
//#region shared/neonjump/medals.ts
var MEDALS = {
	"1": {
		gold: 33,
		silver: 40,
		goldPlain: 40,
		silverPlain: 49
	},
	"2": {
		gold: 40,
		silver: 49,
		goldPlain: 47,
		silverPlain: 57
	},
	"3": {
		gold: 42,
		silver: 51,
		goldPlain: 55,
		silverPlain: 66
	},
	"4": {
		gold: 43,
		silver: 52,
		goldPlain: 58,
		silverPlain: 70
	},
	"5": {
		gold: 45,
		silver: 55,
		goldPlain: 59,
		silverPlain: 72
	},
	"6": {
		gold: 58,
		silver: 71,
		goldPlain: 76,
		silverPlain: 92
	},
	"7": {
		gold: 46,
		silver: 56,
		goldPlain: 76,
		silverPlain: 93
	},
	"8": {
		gold: 45,
		silver: 55,
		goldPlain: 64,
		silverPlain: 78
	},
	"9": {
		gold: 44,
		silver: 54,
		goldPlain: 65,
		silverPlain: 79
	},
	"10": {
		gold: 85,
		silver: 103,
		goldPlain: 99,
		silverPlain: 120
	}
};
//#endregion
//#region shared/neonjump/levels.ts
/**
* The 10 Neon Jump levels as ASCII maps (docs/NEONJUMP-PLAN.md section 2; legend in docs/plans/neonjump/CONTRACT.md), and
* `buildCourse`, which turns a level into the course the engine plays. Each level is the same course every time; only
* which answer door is right comes from the run's seed (maths.ts).
*
* Exports (used by the engine, the screens and the server; keep them stable):
*   LEVELS: LevelDef[]           the 10 levels, `id` is "1".."10" (the database's level column), `map` is 14 strings
*   levelById(id), levelByN(n)   find one
*   buildCourse(def, gentle?)    -> Course (parsed map: tiles, items, enemies, stations, doors, movers, boss …)
*   tileAt(course, c, r)         the static tile at a cell ('#' outside the left and right ends, '.' above and below)
*   Course, LevelDef, Item, Enemy, Station, DoorGroup, Mover, Faller, BossDef, LevelMedals
*
* Map legend, one character a tile (every row the same length, `ROWS` rows):
*   #  solid           =  one-way platform   ^  spikes          L  laser (on/off, `def.laser`)
*   m  moving platform (a run of m is one platform; `def.movers`)   <  >  conveyor belts (solid)
*   T  spring          F  fan (pushes up)    %  crumbling block  v  falling block
*   E  drone (patrols left and right, `def.drone`)   c  crawler (walks its floor)
*   o  bit   C  data chip (3 a level)   G  golden gear (1)   *  power core (8 s shield)
*   S  station (the one in a boss arena is the boss pad)   D  answer door (a column of D's across 2 or 3 lanes)
*   @  start   P  portal (the finish)   B  boss (its box's bottom middle)   .  empty
*/
/** Puts pieces side by side into a full map (ROWS rows). Throws if a piece's rows differ in length. */
function join(...pieces) {
	const out = Array.from({ length: 14 }, () => "");
	for (const piece of pieces) {
		if (piece.length > 14) throw new Error(`neonjump: a piece has ${piece.length} rows`);
		const w = piece[0].length;
		[...Array.from({ length: 14 - piece.length }, () => ".".repeat(w)), ...piece].forEach((row, r) => {
			if (row.length !== w) throw new Error(`neonjump: piece row "${row}" is ${row.length} long, not ${w}`);
			out[r] += row;
		});
	}
	return out;
}
var fill = (w, ch = ".") => ch.repeat(w);
/** The same piece with every other bit taken out (for levels that would have too many). */
var thin = (piece) => {
	let k = 0;
	return piece.map((row) => row.replace(/o/g, () => k++ % 2 === 0 ? "o" : "."));
};
/** A power core (8 s shield) on flat floor, just before a hard bit. */
var CORE = [
	"....*...",
	"########",
	"########"
];
/** A row of `w` with `bits` bits in the middle. */
var bitRow = (w, bits) => {
	const at = Math.floor((w - bits) / 2);
	return fill(at) + fill(bits, "o") + fill(w - at - bits);
};
/** Flat floor, `w` wide, with an optional row of bits `lift` tiles up. */
function flat(w, bits = 0, lift = 1) {
	const rows = [
		...Array.from({ length: 12 }, () => fill(w)),
		fill(w, "#"),
		fill(w, "#")
	];
	if (bits) rows[12 - lift] = bitRow(w, bits);
	return rows;
}
/** A gap in the floor, `w` wide, with bits arcing over it on row `row`. */
function pit(w, bits = 0, row = 9) {
	const rows = Array.from({ length: 14 }, () => fill(w));
	if (bits) rows[row] = bitRow(w, bits);
	return rows;
}
/** A charging station on flat floor. */
var station = (w = 8) => [
	".".repeat(3) + "S" + ".".repeat(w - 4),
	fill(w, "#"),
	fill(w, "#")
];
/** The finish: the portal on flat floor. */
var PORTAL = [
	"............",
	".......P....",
	"############",
	"############"
];
/** Bit Bot's start. */
var START = [
	".@......",
	"########",
	"########"
];
/**
* Answer doors: 2 or 3 stacked corridors with the same shape (top lane first), each with a door `D` in the same column.
* A shaft on the left climbs to every lane on one-way steps (a double jump each); after the doors each lane runs on and
* drops into the open. The corridors' bits are the same in every lane.
*/
function doors(lanes) {
	const W = 28;
	const c0 = 9;
	const c1 = 24;
	const D = 12;
	const g = Array.from({ length: 14 }, () => Array.from({ length: W }, () => "."));
	for (const r of [12, 13]) g[r].fill("#");
	const bands = lanes === 3 ? [
		[1, 3],
		[5, 7],
		[9, 11]
	] : [[5, 7], [9, 11]];
	for (let r = 0; r < bands[0][0]; r++) for (let c = lanes === 3 ? 0 : c0; c <= c1; c++) g[r][c] = "#";
	bands.forEach(([top, bottom], k) => {
		for (let r = top; r <= bottom; r++) g[r][D] = "D";
		for (const c of [
			15,
			17,
			19,
			21
		]) g[bottom][c] = "o";
		if (k < bands.length - 1) {
			const floor = bottom + 1;
			for (let c = 8; c <= c1; c++) g[floor][c] = "#";
			for (let c = 3; c <= 7; c++) g[floor][c] = "=";
		}
	});
	return g.map((row) => row.join(""));
}
/** The boss arena (30 wide): the pad on the left, the boss in the middle, the portal on the right, two ledges. */
var ARENA_W = 30;
function arena() {
	return [
		fill(ARENA_W, "#"),
		fill(ARENA_W),
		fill(ARENA_W),
		fill(ARENA_W),
		fill(ARENA_W),
		fill(ARENA_W),
		fill(ARENA_W),
		".......===..........===.......",
		fill(ARENA_W),
		"...............B..............",
		fill(ARENA_W),
		"...S.......................P..",
		fill(ARENA_W, "#"),
		fill(ARENA_W, "#")
	];
}
/** The boss's arena starts this many columns before the end of the map. */
var arenaAt = (map) => map[0].length - ARENA_W;
var L1_HILL = [
	"......oooo......",
	".....######.....",
	"..oo.######.oo..",
	"..############..",
	"################",
	"################"
];
var L1_LEDGE_CHIP = [
	"...........C....",
	"..........===...",
	"................",
	"................",
	"......===.......",
	"................",
	"................",
	"..===...........",
	"................",
	"..o..o..o..o..o.",
	"################",
	"################"
];
var L1_TWIN_PITS = [
	"...ooo....ooo...",
	"................",
	"................",
	"................",
	"##...######...##",
	"##...######...##"
];
var L1_STAIRS = [
	"..........oooo..........",
	".........#####..........",
	".........######.........",
	".....oo..#######........",
	".....############.......",
	".oo..############.......",
	".#################......",
	"########################",
	"########################"
];
var L1_GEAR = [
	".......G......",
	"......===.....",
	"..............",
	"..............",
	"..===.........",
	"..............",
	"......ooo.....",
	"#####...######",
	"#####...######"
];
var L1_BLOCKS = [
	"...oo....oo....oo...",
	"....................",
	"...##....##....##...",
	"...##....##....##...",
	"####################",
	"####################"
];
var L1_HIGH_CHIP = [
	".........C....",
	"........===...",
	"..............",
	"....===.......",
	"..............",
	"..............",
	".===..........",
	"..............",
	"..o..o.....o..",
	"##############",
	"##############"
];
var L1 = join(START, flat(10, 5), pit(2, 2), flat(8, 3), L1_HILL, pit(3, 3), flat(6), L1_LEDGE_CHIP, station(), L1_TWIN_PITS, flat(6, 4), L1_STAIRS, pit(3, 3), flat(6, 4), L1_GEAR, flat(6, 4), station(), L1_BLOCKS, L1_HIGH_CHIP, pit(3, 3), flat(8, 6), [
	"......ooo...........",
	"..............ooo...",
	".....=====...=====..",
	"....................",
	"###......####.....##",
	"###......####.....##"
], flat(6, 4), [
	"......C.....",
	"............",
	"#####...####",
	"#####...####"
], flat(8, 6), PORTAL);
var L2_WIDE = [
	"....oooo....",
	"..o......o..",
	"............",
	"............",
	"............",
	"............",
	"###......###",
	"###......###"
];
var L2_DRONE = [
	"................",
	".......E........",
	"..o..o....o..o..",
	"################",
	"################"
];
var L2_TOWER = [
	".......C......",
	"......===.....",
	"..............",
	"..............",
	"..............",
	"..............",
	"......####....",
	"..oo..####.oo.",
	"......####....",
	"......####....",
	"##############",
	"##############"
];
var L2_WALL = [
	".....oooo.....",
	"..............",
	"..............",
	".....####.....",
	".....####.....",
	".....####.....",
	".....####.....",
	"##############",
	"##############"
];
var L2_DRONE_GAP = [
	"......E......",
	".............",
	"....ooooo....",
	".............",
	".............",
	"###.......###",
	"###.......###"
];
var L2_GEAR = [
	"...........G....",
	"..........===...",
	"................",
	"................",
	"................",
	".....===........",
	"................",
	"................",
	"................",
	"..o..........o..",
	"################",
	"################"
];
var L2_ISLANDS = [
	".........................",
	".....ooo.......ooo.......",
	".........................",
	"....#####.....#####......",
	"....#####.....#####......",
	".........................",
	"##.....................##",
	"##.....................##"
];
var L2_HIGH_CHIP = [
	"....C.........",
	"...===........",
	"..............",
	"..............",
	"..............",
	"........===...",
	"..............",
	"..............",
	"..............",
	"..o..o..o..o..",
	"##############",
	"##############"
];
var L2_LOW_CHIP = [
	".....C......",
	"............",
	"..oo....oo..",
	"###......###",
	"###......###"
];
var L2_DRONE_PAIR = [
	"....................",
	".....E.......E......",
	"..o..o..o..o..o..o..",
	"####################",
	"####################"
];
var L2 = join(START, flat(10, 5), L2_WIDE, flat(6, 3), L2_DRONE, L2_TOWER, flat(4), L2_WIDE, station(), L2_WALL, flat(4, 2), L2_DRONE_GAP, flat(6, 4), L2_GEAR, L2_ISLANDS, flat(4, 2), station(), L2_DRONE_PAIR, L2_HIGH_CHIP, L2_WIDE, flat(6, 4), L2_LOW_CHIP, flat(6, 4), L2_ISLANDS, flat(4, 3), L2_DRONE, PORTAL);
var L3_BRIDGE = [
	"......oooo......",
	"................",
	"................",
	"..mmm...........",
	"................",
	"................",
	"##............##",
	"##............##"
];
var L3_LIFT = [
	"..........oooo..",
	".........#######",
	".........#######",
	".........#######",
	".........#######",
	"...mmm...#######",
	".........#######",
	".........#######",
	"##.......#######",
	"##.......#######"
];
var L3_DOWN = [
	"##......",
	"###.....",
	"###.....",
	"####....",
	"####....",
	"#####...",
	"#####...",
	"########",
	"########"
];
var L3 = join(START, flat(10, 6), L3_BRIDGE, flat(8, 6), L2_DRONE, L3_LIFT, L3_DOWN, station(), [
	"..........C.....",
	".........===....",
	"................",
	"................",
	"................",
	"....mmm.........",
	"................",
	"................",
	"................",
	"..o..o..o..o..o.",
	"################",
	"################"
], L3_BRIDGE, flat(6, 3), doors(2), flat(6, 4), station(), [
	".........G..........",
	"........===.........",
	"....................",
	"....................",
	"....................",
	"....mmm.............",
	"........ooo.........",
	"....................",
	"##................##",
	"##................##"
], flat(6, 4), L2_HIGH_CHIP, [
	".............ooo..",
	"............====..",
	".......oo.........",
	"......===.........",
	"..oo..............",
	".====.............",
	"..................",
	"..................",
	"##################",
	"##################"
], L3_BRIDGE, flat(4), station(), [
	"......C......",
	".............",
	"..oo.....oo..",
	"###.......###",
	"###.......###"
], flat(8, 6), L2_WIDE, flat(6, 4), PORTAL);
var L4_GATE = [
	".....L......",
	".....L......",
	".....L......",
	".....L......",
	".....L......",
	".....L......",
	".....L......",
	".....L......",
	".....L......",
	".....L......",
	".....L......",
	"..o..L..o...",
	"############",
	"############"
];
var L4_DOUBLE_GATE = [
	"....L....L....",
	"....L....L....",
	"....L....L....",
	"....L....L....",
	"....L....L....",
	"....L....L....",
	"....L....L....",
	"....L....L....",
	"....L....L....",
	"....L....L....",
	"....L....L....",
	"..o.L.oo.L.o..",
	"##############",
	"##############"
];
var L4 = join(START, flat(8, 4), L4_GATE, flat(6, 3), L2_WIDE, L4_GATE, L2_DRONE, station(), [
	".....C.........",
	"....===........",
	"...............",
	"...............",
	"........===....",
	"...............",
	"...............",
	"..===..........",
	"...............",
	"..o..o..o..o...",
	"###############",
	"###############"
], L4_DOUBLE_GATE, flat(4, 3), L1_LEDGE_CHIP, doors(2), [
	"......L......",
	"......L......",
	"......L......",
	"......L......",
	"......L......",
	"......L......",
	"......L......",
	"....ooLoo....",
	"......L......",
	"......L......",
	"......L......",
	"......L......",
	"###.......###",
	"###.......###"
], flat(4, 2), station(), L3_BRIDGE, L4_GATE, flat(4, 2), [
	"......L...L.......",
	"......L...L.......",
	"......L.G.L.......",
	"......L===L.......",
	"......L...L.......",
	"......L...L.......",
	"......L...L.......",
	"..===.L...L.......",
	"......L...L.......",
	"......L...L.......",
	"......L...L.......",
	"..o...L.o.L...o...",
	"##################",
	"##################"
], [
	".....C......",
	"............",
	"..oo....oo..",
	"###......###",
	"###......###"
], flat(4), doors(2), L4_DOUBLE_GATE, flat(4, 2), station(), L2_DRONE_GAP, L4_GATE, flat(6, 4), PORTAL);
var L5_BELT = [
	"....oooooo......",
	"................",
	"..<<<<<<<<<<<<..",
	"##^^^^^^^^^^^^##",
	"################"
];
var L5_BELT_UP = [
	"..........ooo.....",
	".........>>>>>....",
	"..................",
	"....>>>>>.........",
	"..................",
	"..................",
	"##^^^^^^^^^^^^^^##",
	"##################"
];
var L5_SPIKES = [
	".....ooo......",
	"..............",
	"..............",
	"..............",
	"####^^^^^#####",
	"##############"
];
var L5_HIGH_CHIP = [
	"........C.......",
	".......===......",
	"................",
	"................",
	"...>>>>.........",
	"................",
	"................",
	"................",
	"..o..o.....o..o.",
	"################",
	"################"
];
var L5_GEAR = [
	"..........G.......",
	".........===......",
	"..................",
	"..................",
	"....<<<<..........",
	"..................",
	"..................",
	".......^^^^.......",
	"..o...######...o..",
	"##################",
	"##################"
];
var L5 = join(join(START, flat(10, 6), L5_BELT, flat(8, 5), L2_DRONE, L5_SPIKES, flat(6, 4), station(), L5_HIGH_CHIP, L5_BELT_UP, flat(4), doors(2), flat(8, 6), L5_SPIKES, station(), L5_GEAR, L5_BELT, flat(4, 2), doors(3), [
	"......C......",
	".............",
	"..o.......o..",
	"###^^^^^^^###",
	"#############"
], flat(4, 3), station(), L2_DRONE, L1_HIGH_CHIP, flat(6, 4)), arena());
var L6_SHAFT = [
	"......####......",
	"......####......",
	"...#..####......",
	"...#..####......",
	"...#..####......",
	"...#..####......",
	"...#..####......",
	"...#..####......",
	"...#..####......",
	"...#..####......",
	"...#............",
	"................",
	"################",
	"################"
];
var L6_CLIMB = [
	"..........ooo.......",
	".........#####......",
	"...#.....#####......",
	"...#.....#####......",
	"...#..o..#####......",
	"...#.....#####......",
	"...#..o..#####......",
	"...#.....#####......",
	"...#..o..#####......",
	"...#.....#####......",
	"...#.....#####......",
	".........#####......",
	"####################",
	"####################"
];
var L6_SPRING = [
	"........ooo.....",
	".......=====....",
	"................",
	"................",
	"................",
	"................",
	"................",
	"................",
	".......#####....",
	".......#####....",
	"..T....#####....",
	"################",
	"################"
];
var L6_SPRING_GAP = [
	".....ooo.....",
	".............",
	".............",
	".............",
	".............",
	".............",
	".............",
	".............",
	"..T.......T..",
	"###.......###",
	"###.......###"
];
var L6_HIGH_CHIP = [
	".C..............",
	"###.............",
	"..#.............",
	"..#..#..........",
	"..#..#..........",
	"..#..#..........",
	"..#..#..........",
	"..#..#..........",
	"..#..#..........",
	".....#..........",
	".....#..........",
	"..o..#..o..o..o.",
	"################",
	"################"
];
var L6_GEAR = [
	"......G..........",
	".....###.........",
	".................",
	"...#.............",
	"...#.....#.......",
	"...#.....#.......",
	"...#.....#.......",
	"...#.....#.......",
	"...#.....#.......",
	".........#.......",
	"...^^^^^^#.......",
	"..T#######..o..o.",
	"#################",
	"#################"
];
var L6_LOW_CHIP = [
	"......C......",
	".............",
	"..oo.....oo..",
	"###^^^^^^^###",
	"#############"
];
var L6 = join(START, flat(8, 4), L6_SPRING, flat(6, 3), L6_CLIMB, flat(4, 2), station(), L6_SHAFT, flat(4, 2), L2_DRONE, doors(3), flat(6, 4), L6_SPRING_GAP, station(), L6_HIGH_CHIP, L6_CLIMB, flat(4, 2), CORE, L6_GEAR, doors(3), flat(6, 4), station(), L6_LOW_CHIP, L6_SPRING, flat(6, 4), L2_HIGH_CHIP, L6_CLIMB, flat(6, 4), PORTAL);
var L7_FALLERS = [
	".....ooooooo.....",
	".................",
	".................",
	"...vv..vv..vv....",
	".................",
	".................",
	"##.............##",
	"##.............##"
];
var L7_RAIL_UP = [
	"............oooo..",
	"...........#######",
	"...........#######",
	"...........#######",
	"...........#######",
	"...........#######",
	"...........#######",
	"...mmm.....#######",
	"...........#######",
	"...........#######",
	"##.........#######",
	"##.........#######"
];
var L7_RAIL_ACROSS = [
	".......oooo.........",
	"....................",
	"....................",
	"..mmm...............",
	"....................",
	"....................",
	"##................##",
	"##................##"
];
var L7 = join(START, flat(8, 4), L7_FALLERS, flat(6, 3), L2_DRONE, L7_RAIL_UP, L3_DOWN, station(), [
	"...........C....",
	"..........===...",
	"................",
	"................",
	"................",
	".....vv.........",
	"................",
	"................",
	"..o..o..o..o..o.",
	"################",
	"################"
], L7_RAIL_ACROSS, flat(4), L1_LEDGE_CHIP, doors(3), flat(6, 4), station(), L7_FALLERS, L4_GATE, flat(4, 2), doors(3), [
	"..........G.........",
	".........===........",
	"....................",
	"....................",
	"....................",
	"....mmm.............",
	"....................",
	"........^^^^........",
	".......######.......",
	"....................",
	"##vv............vv##",
	"##................##"
], flat(4, 2), station(), L7_RAIL_ACROSS, flat(4), doors(3), [
	".......C.......",
	"...............",
	"...vv.....vv...",
	"##...........##",
	"##...........##"
], flat(4, 2), station(), L7_FALLERS, flat(6, 4), PORTAL);
var L8_FAN = [
	"..................",
	".........ooo......",
	"........=====.....",
	"....F.............",
	"....F.............",
	"....F.............",
	"....F.............",
	"....F.............",
	"....F.............",
	"....F........#####",
	"....F........#####",
	"....F........#####",
	"###.F.....########",
	"###.F.....########"
];
var L8_CRUMBLE = [
	"......oooo......",
	"................",
	"................",
	"..%%%%%%%%%%%%..",
	"................",
	"................",
	"##............##",
	"##............##"
];
var L8_FAN_GAP = [
	"................",
	".....oooooo.....",
	"................",
	"...FF.....FF....",
	"...FF.....FF....",
	"...FF.....FF....",
	"...FF.....FF....",
	"...FF.....FF....",
	"...FF.....FF....",
	"...FF.....FF....",
	"...FF.....FF....",
	"...FF.....FF....",
	"##.FF.....FF.###",
	"##.FF.....FF.###"
];
var L8_HIGH_CHIP = [
	"........C.......",
	".......===......",
	"....F...........",
	"....F...........",
	"....F...........",
	"....F...........",
	"....F...........",
	"....F...........",
	"....F...........",
	"....F...........",
	"..o.F..o..o..o..",
	"################",
	"################"
];
var L8_GEAR = [
	".............G......",
	"..........%%%%%.....",
	"....................",
	"......%%%%..........",
	"....................",
	"..%%%%..............",
	"....................",
	".........^^^^.......",
	"..o..o..######..o...",
	"####################",
	"####################"
];
var L8_LOW_CHIP = [
	".......C........",
	"................",
	"...%%%%%%%%%%...",
	"##............##",
	"##............##"
];
var L8_DOWN = [
	"##......",
	"###.....",
	"###.....",
	"####....",
	"####....",
	"########",
	"########"
];
var L8 = join(START, flat(8, 4), L8_CRUMBLE, flat(6, 3), L8_FAN, L8_DOWN, station(), L8_HIGH_CHIP, L8_FAN_GAP, flat(4), doors(3), flat(6, 4), station(), L8_CRUMBLE, L2_DRONE, doors(3), CORE, L8_GEAR, flat(4, 2), station(), L8_FAN_GAP, L8_CRUMBLE, flat(4, 3), L2_LOW_CHIP, L2_DRONE_GAP, doors(3), L8_LOW_CHIP, flat(4, 2), station(), L8_FAN, L8_DOWN, flat(6, 4), PORTAL);
var L9_MAZE_A = [
	"##############################",
	"..............................",
	"......o..o..o..o.......C......",
	"..===..#################......",
	".......#......................",
	".......#..o..o..o..o..o..o..o.",
	".......#...#################..",
	"...........#..................",
	"...........#..................",
	"...o..o..o.#..o..o..o..o..o...",
	"############..................",
	"..............................",
	"##############################",
	"##############################"
];
var L9_MAZE_B = [
	"########################",
	"........................",
	"..o..o..o..#####........",
	"###########.............",
	"..........#.....o..o....",
	"..........#..#########..",
	"..........#..#..........",
	"..===.....#..#..........",
	".............#...o..o...",
	"..o..o..o....#..........",
	".....E.......#..........",
	".............#..........",
	"########################",
	"########################"
];
var L9_DRONE_HALL = [
	"....................",
	".......E............",
	"..o..o..o..o..o..o..",
	"####################",
	"####################"
];
var L9 = join(START, flat(8, 4), thin(L9_MAZE_A), flat(4, 2), station(), thin(L9_DRONE_HALL), doors(3), flat(6, 4), thin(L9_MAZE_B), station(), L2_WIDE, flat(4, 2), doors(3), CORE, [
	"####################",
	"...................#",
	"...........G.......#",
	"..........===......#",
	"...................#",
	"...................#",
	"....===............#",
	"...................#",
	"...................#",
	"...^^^^^^^^^^^^^....",
	"..###############...",
	"....................",
	"####################",
	"####################"
], flat(4, 2), station(), thin(L9_MAZE_A), flat(4), doors(3), [
	"......C......",
	".............",
	"..o.......o..",
	"###.......###",
	"###.......###"
], flat(4, 2), station(), thin(L9_DRONE_HALL), CORE, thin(L9_MAZE_B), flat(4, 2), thin(L9_DRONE_HALL), flat(6, 4), PORTAL);
var L10 = join(join(START, flat(8, 4), L3_BRIDGE, L4_GATE, thin(L5_BELT), station(), L7_FALLERS, doors(3), flat(4, 2), L8_FAN, L8_DOWN, L6_SPRING, station(), thin(L1_HIGH_CHIP), L8_CRUMBLE, doors(3), CORE, L4_DOUBLE_GATE, L6_CLIMB, flat(4, 2), station(), L7_RAIL_ACROSS, L6_LOW_CHIP, doors(3), L5_GEAR, thin(L2_DRONE_PAIR), L2_LOW_CHIP, station(), thin(L8_FAN_GAP), doors(3), flat(6, 4)), arena());
var LEVELS = [
	{
		n: 1,
		id: "1",
		name: "Boot Up",
		world: "a glowing circuit board waking up: green and cyan lines, a big friendly power switch",
		seconds: 45,
		newThing: "Run with ◀ ▶ (or A and D). Jump with Space.",
		doubleJump: false,
		wallJump: false,
		map: L1
	},
	{
		n: 2,
		id: "2",
		name: "Data Stream",
		world: "rivers of light running between floating chips",
		seconds: 55,
		newThing: "Press jump again in the air for a double jump. Jump on drones to pop them!",
		doubleJump: true,
		wallJump: false,
		drone: {
			range: 5,
			period: 300
		},
		map: L2
	},
	{
		n: 3,
		id: "3",
		name: "Byte Bridges",
		world: "bridges of glowing bytes over a deep data canyon",
		seconds: 60,
		newThing: "Ride the moving platforms. Run into the door with the answer!",
		doubleJump: true,
		wallJump: false,
		drone: {
			range: 5,
			period: 300
		},
		movers: [
			{
				axis: "x",
				range: 7,
				period: 300
			},
			{
				axis: "y",
				range: 4,
				period: 260
			},
			{
				axis: "y",
				range: 4,
				period: 260
			},
			{
				axis: "x",
				range: 7,
				period: 300
			},
			{
				axis: "x",
				range: 8,
				period: 320
			},
			{
				axis: "x",
				range: 7,
				period: 300
			}
		],
		map: L3
	},
	{
		n: 4,
		id: "4",
		name: "Laser Lanes",
		world: "a server hall with laser gates that blink to the beat",
		seconds: 65,
		newThing: "Laser gates blink on and off. Wait for the beat, then run through.",
		doubleJump: true,
		wallJump: false,
		drone: {
			range: 5,
			period: 280
		},
		laser: {
			period: 120,
			on: 60
		},
		movers: [{
			axis: "x",
			range: 7,
			period: 280
		}],
		map: L4
	},
	{
		n: 5,
		id: "5",
		name: "Glitch Factory",
		world: "a robot factory of conveyor belts, sparks and a glitchy giant drone",
		seconds: 70,
		newThing: "Conveyor belts carry you. Beat the Glitch King: answer at the pad, then jump on him!",
		doubleJump: true,
		wallJump: false,
		drone: {
			range: 5,
			period: 260
		},
		boss: {
			kind: "glitch-king",
			arena: arenaAt(L5)
		},
		map: L5
	},
	{
		n: 6,
		id: "6",
		name: "Firewall Falls",
		world: "tall orange firewalls with springs and glowing waterfalls of code",
		seconds: 75,
		newThing: "Jump at a wall, then jump again to kick off it. Springs throw you high!",
		doubleJump: true,
		wallJump: true,
		drone: {
			range: 5,
			period: 260
		},
		map: L6
	},
	{
		n: 7,
		id: "7",
		name: "Magnet Mines",
		world: "deep mines of magnet rails and falling memory blocks",
		seconds: 75,
		newThing: "Blocks with arrows fall when you stand on them. Keep moving! Magnet rails carry you.",
		doubleJump: true,
		wallJump: true,
		drone: {
			range: 5,
			period: 240
		},
		laser: {
			period: 120,
			on: 60
		},
		movers: [
			{
				axis: "y",
				range: 4,
				period: 260
			},
			{
				axis: "x",
				range: 7,
				period: 280
			},
			{
				axis: "x",
				range: 8,
				period: 300
			},
			{
				axis: "x",
				range: 7,
				period: 260
			}
		],
		map: L7
	},
	{
		n: 8,
		id: "8",
		name: "Cloud Server",
		world: "server racks floating in neon clouds, with big cooling fans",
		seconds: 80,
		newThing: "Fans blow you up. Cracked platforms crumble, so don’t stand still!",
		doubleJump: true,
		wallJump: true,
		drone: {
			range: 5,
			period: 240
		},
		map: L8
	},
	{
		n: 9,
		id: "9",
		name: "Virus Maze",
		world: "a dark maze where a virus glitch creeps after you",
		seconds: 85,
		newThing: "It’s dark! Your visor lights the way. Keep ahead of the glitch wall.",
		doubleJump: true,
		wallJump: true,
		drone: {
			range: 5,
			period: 220
		},
		dark: true,
		chaseWall: 3,
		map: L9
	},
	{
		n: 10,
		id: "10",
		name: "The Core",
		world: "the heart of the computer: a huge glowing core of cubes",
		seconds: 100,
		newThing: "Everything is here! Then beat Mega Core: 5 hits.",
		doubleJump: true,
		wallJump: true,
		drone: {
			range: 5,
			period: 220
		},
		laser: {
			period: 120,
			on: 60
		},
		movers: [{
			axis: "x",
			range: 7,
			period: 280
		}, {
			axis: "x",
			range: 7,
			period: 280
		}],
		boss: {
			kind: "mega-core",
			arena: arenaAt(L10)
		},
		map: L10
	}
];
var isEntity = (ch) => "oCG*EcSD@PBmv".includes(ch);
/** Builds a level's course. `gentle` slows hazards, enemies and moving things to 0.8× and doubles coyote time. */
function buildCourse(def, gentle = false) {
	const rows = def.map;
	const width = rows[0].length;
	if (rows.length !== 14 || rows.some((r) => r.length !== width)) throw new Error(`neonjump: level ${def.id} map isn't 14 even rows`);
	const grid = new Uint8Array(width * 14);
	const crumbleAt = new Int32Array(width * 14).fill(-1);
	const laserOff = new Int32Array(width * 14).fill(-1);
	const items = [];
	const kinds = {
		bit: 0,
		chip: 0,
		gear: 0,
		core: 0
	};
	const enemies = [];
	const stations = [];
	const fallers = [];
	const movers = [];
	let start = {
		x: 1.5,
		y: 12
	};
	let portal = {
		c: width - 2,
		r: 11
	};
	let bossCell = null;
	let crumbles = 0;
	const ch = (c, r) => c >= 0 && c < width && r >= 0 && r < 14 ? rows[r][c] : "#";
	const scale = gentle ? GENTLE_SPEED : 1;
	for (let c = 0; c < width; c++) for (let r = 0; r < 14; r++) {
		const t = rows[r][c];
		grid[r * width + c] = (isEntity(t) ? "." : t).charCodeAt(0);
		if (t === "o" || t === "C" || t === "G" || t === "*") {
			const kind = t === "o" ? "bit" : t === "C" ? "chip" : t === "G" ? "gear" : "core";
			items.push({
				i: items.length,
				kind,
				k: kinds[kind]++,
				c,
				r
			});
		} else if (t === "%") crumbleAt[r * width + c] = crumbles++;
		else if (t === "v") fallers.push({
			i: fallers.length,
			c,
			r
		});
		else if (t === "@") start = {
			x: c + .5,
			y: r + 1
		};
		else if (t === "P") portal = {
			c,
			r
		};
		else if (t === "B") bossCell = {
			c,
			r
		};
		else if (t === "S") {
			let top = r;
			while (top > Math.max(0, r - 5) && !"#=<>%T".includes(ch(c, top - 1))) top--;
			stations.push({
				i: stations.length,
				c,
				r,
				top
			});
		} else if (t === "m" && ch(c - 1, r) !== "m") {
			let w = 1;
			while (ch(c + w, r) === "m") w++;
			const spec = def.movers?.[movers.length % Math.max(1, def.movers.length)] ?? {
				axis: "x",
				range: 3,
				period: 240
			};
			movers.push({
				i: movers.length,
				x: c,
				y: r,
				w,
				axis: spec.axis,
				range: spec.range,
				period: spec.period,
				offset: movers.length * 97 % spec.period
			});
		} else if (t === "E") {
			const spec = def.drone ?? {
				range: 4,
				period: 240
			};
			enemies.push({
				i: enemies.length,
				kind: "drone",
				x0: c + .5 - spec.range / 2,
				x1: c + .5 + spec.range / 2,
				y: r + .8,
				w: .9,
				h: .6,
				period: spec.period,
				offset: enemies.length * 61 % spec.period
			});
		} else if (t === "c") {
			let a = c;
			let b = c;
			const floorOk = (x) => "#<>=%".includes(ch(x, r + 1)) && !"#<>%".includes(ch(x, r));
			while (floorOk(a - 1) && a - c > -12) a--;
			while (floorOk(b + 1) && b - c < 12) b++;
			const speed = def.crawler ?? 1.5;
			const span = Math.max(.5, b - a + 1 - .9);
			const period = Math.max(60, Math.round(2 * span / speed * 60));
			enemies.push({
				i: enemies.length,
				kind: "crawler",
				x0: a + .45,
				x1: b + 1 - .45,
				y: r + 1,
				w: .9,
				h: .5,
				period,
				offset: enemies.length * 61 % period
			});
		}
	}
	let gate = 0;
	for (let c = 0; c < width; c++) for (let r = 0; r < 14; r++) {
		if (rows[r][c] !== "L" || ch(c, r - 1) === "L") continue;
		const off = def.laser && gate % 2 === 1 ? Math.floor(def.laser.period / 2) : 0;
		for (let k = r; ch(c, k) === "L"; k++) laserOff[k * width + c] = off;
		gate++;
	}
	const doors = [];
	for (let c = 0; c < width; c++) {
		const lanes = [];
		for (let r = 0; r < 14; r++) {
			if (rows[r][c] !== "D" || ch(c, r - 1) === "D") continue;
			let b = r;
			while (ch(c, b) === "D") b++;
			lanes.push({
				top: r,
				bottom: b
			});
		}
		if (lanes.length) doors.push({
			i: doors.length,
			c,
			lanes,
			signX: c - RUN_SPEED * 3,
			slot: 0
		});
	}
	const merged = [];
	for (const d of doors) {
		const last = merged[merged.length - 1];
		if (last && d.c - last.c <= 3) {
			last.lanes.push(...d.lanes);
			last.lanes.sort((a, b) => a.top - b.top);
			last.c = Math.max(last.c, d.c);
		} else merged.push({
			...d,
			i: merged.length
		});
	}
	let pad = null;
	let boss = null;
	if (def.boss) {
		const at = stations.findIndex((s) => s.c >= def.boss.arena);
		if (at < 0 || !bossCell) throw new Error(`neonjump: level ${def.id} boss needs a pad S and a B in its arena`);
		pad = {
			c: stations[at].c,
			r: stations[at].r
		};
		stations.splice(at, 1);
		const size = BOSS_SIZE[def.boss.kind];
		const b = bossCell;
		boss = {
			kind: def.boss.kind,
			hits: BOSS_HITS[def.boss.kind],
			slots: BOSS_SLOTS[def.boss.kind],
			arena: def.boss.arena,
			x: b.c + .5,
			bottom: b.r + 1,
			w: size.w,
			h: size.h,
			floor: pad.r + 1
		};
	}
	stations.forEach((s, i) => s.i = i);
	merged.forEach((d, i) => d.slot = stations.length + i);
	const itemCols = Array.from({ length: width }, () => []);
	for (const it of items) itemCols[it.c].push(it.i);
	return {
		def,
		gentle,
		width,
		rows,
		grid,
		worldSpeed: scale,
		coyote: gentle ? 12 : 6,
		start,
		portal,
		items,
		itemCols,
		bitsOf: kinds.bit,
		chipsOf: kinds.chip,
		coresOf: kinds.core,
		enemies,
		stations,
		pad,
		doors: merged,
		movers,
		fallers,
		crumbleAt,
		crumbles,
		laserOff,
		boss,
		bossBase: stations.length + merged.length,
		medals: MEDALS[def.id] ?? {
			gold: def.seconds,
			silver: def.seconds + 20,
			goldPlain: def.seconds + 10,
			silverPlain: def.seconds + 30
		}
	};
}
/** The static tile at a cell: '#' past the left and right ends, '.' above the top and below the bottom. */
function tileAt(course, c, r) {
	if (c < 0 || c >= course.width) return 35;
	if (r < 0 || r >= 14) return 46;
	return course.grid[r * course.width + c];
}
var levelById = (id) => LEVELS.find((l) => l.id === id);
var levelByN = (n) => LEVELS.find((l) => l.n === n);
//#endregion
//#region src/games/neonjump/backend.ts
/** A refusal or failure, with words a child (or their teacher) can be shown. */
var NeonJumpError = class extends Error {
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
		throw new NeonJumpError(typeof r.body.error === "string" ? r.body.error : "Something went wrong. Please try again soon.", typeof r.body.code === "string" ? r.body.code : void 0);
	}
	const mark = (r) => ({
		correct: r.correct === true,
		answer: Number(r.answer)
	});
	const progress = (r) => r.progress;
	return {
		load: async () => await ask({ type: "load" }),
		start: async (level, gentle) => await ask({
			type: "start",
			level,
			gentle
		}),
		answer: async (seed, slot, value, ms) => mark(await ask({
			type: "answer",
			seed,
			slot,
			value,
			ms
		})),
		door: async (seed, group, lane) => mark(await ask({
			type: "door",
			seed,
			group,
			lane
		})),
		finish: async (seed, inputs) => {
			try {
				return await ask({
					type: "finish",
					seed,
					inputs
				});
			} catch (e) {
				if (e instanceof NeonJumpError && (e.code === "not-done" || e.code === "too-fast")) return null;
				throw e;
			}
		},
		buy: async (id) => progress(await ask({
			type: "workshop",
			buy: id
		})),
		wear: async (slot, id) => progress(await ask({
			type: "workshop",
			wear: {
				slot,
				id
			}
		})),
		guideDone: async () => progress(await ask({ type: "guide" }))
	};
}
//#endregion
//#region src/data/neonjump.ts
/**
* Neon Jump's talking to the server (docs/NEONJUMP-PLAN.md section 7). The `neonjump` server function makes and marks
* every question and replays each run's inputs before it saves a time. The preview uses the browser-only trial instead
* (src/games/neonjump/trial.ts). The teacher's parts are at the foot.
*/
/** The real school server. */
var liveNeonJump = fromServer(async (body) => {
	return askGameFunction("neonjump", body, "Neon Jump couldn’t be reached. Check the internet and try again.");
});
async function fetchNeonJumpSettings(classId) {
	const row = await readSettings(["neonjump_enabled", "neonjump_maths"], classId);
	if (!row) throw new FriendlyError("We couldn’t load the Neon Jump settings.");
	const maths = [
		"off",
		"choose",
		"on"
	].find((m) => m === row.neonjump_maths) ?? "on";
	return {
		enabled: row.neonjump_enabled === true,
		maths
	};
}
var fetchNeonJumpEnabled = async (classId) => (await fetchNeonJumpSettings(classId)).enabled;
/** One student's levels, or null if they haven't played (teacher_neonjump_student). */
async function fetchNeonJumpStudent(student) {
	const { data, error } = await supabase.rpc("teacher_neonjump_student", { student });
	if (error) throw new FriendlyError("We couldn’t load Neon Jump for this student.");
	return data ?? null;
}
/** Saves the switch or the maths setting (teacher_set_neonjump leaves out the other). */
async function saveNeonJumpSetting(change, classId) {
	const { error } = await supabase.rpc("teacher_set_neonjump", {
		enabled: change.enabled ?? null,
		maths: change.maths ?? null,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError("We couldn’t change that.");
}
//#endregion
export { POINTS as C, WALL_JUMP_VX as D, WALL_JUMP_V as E, WALL_SLIDE as O, MAX_RUN_STEPS as S, RUN_SPEED as T, BOT_W as _, saveNeonJumpSetting as a, FALL_OUT as b, buildCourse as c, tileAt as d, MEDALS as f, BOT_H as g, BOSS_HITS as h, liveNeonJump as i, levelById as l, BOLT as m, fetchNeonJumpSettings as n, NeonJumpError as o, BELT_SPEED as p, fetchNeonJumpStudent as r, LEVELS as s, fetchNeonJumpEnabled as t, levelByN as u, DOUBLE_V as v, RELEASE_GRAVITY as w, GENTLE_SPEED as x, DT as y };

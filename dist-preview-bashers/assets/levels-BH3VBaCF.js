import { v as level_12_default } from "./gemKeep-BWkGF_kB.js";
var level_01_default = {
	id: "level-1",
	name: "Crystal Valley",
	intro: "A gentle start. Build towers beside the path.",
	toughness: 1,
	startMana: 140,
	map: [
		"................",
		"......^.........",
		"................",
		"..............~~",
		"....^.........~~",
		"................",
		"................",
		"................",
		".^..........^...",
		"~~.............."
	],
	paths: [[
		[-1, 2],
		[3, 2],
		[3, 7],
		[8, 7],
		[8, 2],
		[12, 2],
		[12, 6],
		[14, 6]
	]],
	waves: [
		{ "groups": [{
			"kind": "walker",
			"count": 5,
			"gap": 1.6
		}] },
		{ "groups": [{
			"kind": "walker",
			"count": 8,
			"gap": 1.3
		}] },
		{ "groups": [{
			"kind": "walker",
			"count": 6,
			"gap": 1.2
		}, {
			"kind": "runner",
			"count": 3,
			"gap": 1.5,
			"delay": 4
		}] },
		{ "groups": [{
			"kind": "runner",
			"count": 8,
			"gap": .9
		}] },
		{ "groups": [{
			"kind": "boss",
			"count": 1,
			"gap": 0
		}, {
			"kind": "walker",
			"count": 5,
			"gap": 1.2,
			"delay": 3
		}] },
		{ "groups": [{
			"kind": "swarm",
			"count": 15,
			"gap": .4
		}] },
		{ "groups": [{
			"kind": "walker",
			"count": 10,
			"gap": .9
		}, {
			"kind": "brute",
			"count": 1,
			"gap": 0,
			"delay": 5
		}] },
		{ "groups": [
			{
				"kind": "brute",
				"count": 2,
				"gap": 4
			},
			{
				"kind": "runner",
				"count": 8,
				"gap": .7,
				"delay": 3
			},
			{
				"kind": "walker",
				"count": 8,
				"gap": .8,
				"delay": 6
			}
		] }
	]
};
var level_02_default = {
	id: "level-2",
	name: "Sunny Meadow",
	intro: "Runners are quick. Slow them down with blue gems!",
	toughness: 1.28,
	startMana: 140,
	map: [
		"................",
		".^..............",
		"................",
		".............^..",
		"..^.............",
		".......^........",
		"................",
		"................",
		".......~~.......",
		".......~~......."
	],
	paths: [[
		[-1, 7],
		[4, 7],
		[4, 2],
		[10, 2],
		[10, 7],
		[14, 7]
	]],
	waves: [
		{ "groups": [{
			"kind": "walker",
			"count": 6,
			"gap": 1
		}] },
		{ "groups": [{
			"kind": "walker",
			"count": 7,
			"gap": 1
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 7,
				"gap": 1
			},
			{
				"kind": "runner",
				"count": 4,
				"gap": .8,
				"delay": 4
			},
			{
				"kind": "swarm",
				"count": 13,
				"gap": .35,
				"delay": 6
			}
		] },
		{ "groups": [{
			"kind": "walker",
			"count": 8,
			"gap": .9
		}] },
		{ "groups": [{
			"kind": "boss",
			"count": 1,
			"gap": 6
		}, {
			"kind": "walker",
			"count": 5,
			"gap": .9,
			"delay": 3
		}] },
		{ "groups": [{
			"kind": "walker",
			"count": 10,
			"gap": .9
		}, {
			"kind": "swarm",
			"count": 16,
			"gap": .35,
			"delay": 6
		}] },
		{ "groups": [{
			"kind": "walker",
			"count": 11,
			"gap": .9
		}, {
			"kind": "runner",
			"count": 6,
			"gap": .7,
			"delay": 4
		}] },
		{ "groups": [{
			"kind": "walker",
			"count": 11,
			"gap": .9
		}] }
	]
};
var level_03_default = {
	id: "level-3",
	name: "River Bend",
	intro: "The river winds. So does the path.",
	toughness: 1.83,
	startMana: 140,
	map: [
		".........~~~~~~~",
		"................",
		"................",
		"^...^...........",
		"................",
		"........~~......",
		"........~~.^....",
		"................",
		"................",
		"................"
	],
	paths: [[
		[-1, 1],
		[6, 1],
		[6, 5],
		[2, 5],
		[2, 8],
		[13, 8],
		[13, 3],
		[10, 3]
	]],
	waves: [
		{ "groups": [{
			"kind": "walker",
			"count": 6,
			"gap": 1
		}] },
		{ "groups": [{
			"kind": "walker",
			"count": 7,
			"gap": .9
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 8,
				"gap": .9
			},
			{
				"kind": "runner",
				"count": 5,
				"gap": .7,
				"delay": 4
			},
			{
				"kind": "swarm",
				"count": 14,
				"gap": .35,
				"delay": 6
			}
		] },
		{ "groups": [{
			"kind": "walker",
			"count": 9,
			"gap": .9
		}, {
			"kind": "brute",
			"count": 2,
			"gap": 3,
			"delay": 5
		}] },
		{ "groups": [{
			"kind": "boss",
			"count": 1,
			"gap": 6
		}, {
			"kind": "walker",
			"count": 5,
			"gap": .9,
			"delay": 3
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 10,
				"gap": .9
			},
			{
				"kind": "swarm",
				"count": 17,
				"gap": .35,
				"delay": 6
			},
			{
				"kind": "brute",
				"count": 2,
				"gap": 3,
				"delay": 5
			}
		] },
		{ "groups": [{
			"kind": "walker",
			"count": 11,
			"gap": .8
		}, {
			"kind": "runner",
			"count": 7,
			"gap": .6,
			"delay": 4
		}] },
		{ "groups": [{
			"kind": "walker",
			"count": 12,
			"gap": .8
		}, {
			"kind": "brute",
			"count": 2,
			"gap": 3,
			"delay": 5
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 13,
				"gap": .8
			},
			{
				"kind": "runner",
				"count": 8,
				"gap": .6,
				"delay": 4
			},
			{
				"kind": "swarm",
				"count": 20,
				"gap": .35,
				"delay": 6
			},
			{
				"kind": "brute",
				"count": 2,
				"gap": 3,
				"delay": 5
			}
		] }
	]
};
var level_04_default = {
	id: "level-4",
	name: "Rocky Pass",
	intro: "They come from the east this time.",
	toughness: 2.17,
	startMana: 140,
	map: [
		"................",
		"................",
		".......^^.......",
		"................",
		"..............^.",
		"................",
		"...^...^.^......",
		"................",
		"................",
		"................"
	],
	paths: [[
		[16, 1],
		[11, 1],
		[11, 4],
		[4, 4],
		[4, 1],
		[1, 1],
		[1, 8],
		[12, 8],
		[12, 6]
	]],
	waves: [
		{ "groups": [{
			"kind": "walker",
			"count": 7,
			"gap": .9
		}] },
		{ "groups": [{
			"kind": "walker",
			"count": 8,
			"gap": .9
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 8,
				"gap": .9
			},
			{
				"kind": "runner",
				"count": 5,
				"gap": .7,
				"delay": 4
			},
			{
				"kind": "swarm",
				"count": 15,
				"gap": .35,
				"delay": 6
			}
		] },
		{ "groups": [{
			"kind": "walker",
			"count": 9,
			"gap": .9
		}, {
			"kind": "brute",
			"count": 2,
			"gap": 3,
			"delay": 5
		}] },
		{ "groups": [{
			"kind": "boss",
			"count": 1,
			"gap": 6
		}, {
			"kind": "walker",
			"count": 5,
			"gap": .8,
			"delay": 3
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 11,
				"gap": .8
			},
			{
				"kind": "swarm",
				"count": 18,
				"gap": .35,
				"delay": 6
			},
			{
				"kind": "brute",
				"count": 2,
				"gap": 3,
				"delay": 5
			}
		] },
		{ "groups": [{
			"kind": "walker",
			"count": 12,
			"gap": .8
		}, {
			"kind": "runner",
			"count": 7,
			"gap": .6,
			"delay": 4
		}] },
		{ "groups": [{
			"kind": "walker",
			"count": 12,
			"gap": .8
		}, {
			"kind": "brute",
			"count": 2,
			"gap": 3,
			"delay": 5
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 13,
				"gap": .7
			},
			{
				"kind": "runner",
				"count": 8,
				"gap": .6,
				"delay": 4
			},
			{
				"kind": "swarm",
				"count": 21,
				"gap": .35,
				"delay": 6
			},
			{
				"kind": "brute",
				"count": 2,
				"gap": 3,
				"delay": 5
			}
		] }
	]
};
var level_05_default = {
	id: "level-5",
	name: "The Long Road",
	intro: "A long road gives your towers time. Make it count.",
	toughness: 2.12,
	startMana: 140,
	map: [
		"................",
		"................",
		"................",
		".....^....^.....",
		"................",
		"................",
		"................",
		"................",
		"~...........^...",
		"~..............."
	],
	paths: [[
		[-1, 1],
		[13, 1],
		[13, 5],
		[2, 5],
		[2, 8],
		[10, 8]
	]],
	waves: [
		{ "groups": [{
			"kind": "walker",
			"count": 7,
			"gap": .9
		}] },
		{ "groups": [{
			"kind": "walker",
			"count": 8,
			"gap": .9
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 9,
				"gap": .8
			},
			{
				"kind": "runner",
				"count": 5,
				"gap": .6,
				"delay": 4
			},
			{
				"kind": "swarm",
				"count": 16,
				"gap": .35,
				"delay": 6
			}
		] },
		{ "groups": [{
			"kind": "walker",
			"count": 10,
			"gap": .8
		}, {
			"kind": "brute",
			"count": 2,
			"gap": 3,
			"delay": 5
		}] },
		{ "groups": [{
			"kind": "boss",
			"count": 1,
			"gap": 6
		}, {
			"kind": "walker",
			"count": 6,
			"gap": .8,
			"delay": 3
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 11,
				"gap": .8
			},
			{
				"kind": "swarm",
				"count": 19,
				"gap": .35,
				"delay": 6
			},
			{
				"kind": "brute",
				"count": 2,
				"gap": 3,
				"delay": 5
			}
		] },
		{ "groups": [{
			"kind": "walker",
			"count": 12,
			"gap": .7
		}, {
			"kind": "runner",
			"count": 7,
			"gap": .6,
			"delay": 4
		}] },
		{ "groups": [{
			"kind": "walker",
			"count": 13,
			"gap": .7
		}, {
			"kind": "brute",
			"count": 2,
			"gap": 3,
			"delay": 5
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 14,
				"gap": .7
			},
			{
				"kind": "runner",
				"count": 8,
				"gap": .6,
				"delay": 4
			},
			{
				"kind": "swarm",
				"count": 22,
				"gap": .35,
				"delay": 6
			},
			{
				"kind": "brute",
				"count": 3,
				"gap": 3,
				"delay": 5
			}
		] },
		{ "groups": [{
			"kind": "boss",
			"count": 1,
			"gap": 6
		}, {
			"kind": "walker",
			"count": 8,
			"gap": .7,
			"delay": 3
		}] }
	]
};
var level_06_default = {
	id: "level-6",
	name: "Two Rivers",
	intro: "Two paths now! Watch both sides.",
	toughness: 1.57,
	startMana: 140,
	map: [
		"................",
		"............~~..",
		"..............^.",
		"................",
		"................",
		"................",
		".^..............",
		"....~~..........",
		"....~~..........",
		"................"
	],
	paths: [[
		[-1, 1],
		[3, 1],
		[3, 4],
		[6, 4],
		[6, 2],
		[8, 2],
		[8, 5]
	], [
		[16, 8],
		[12, 8],
		[12, 4],
		[10, 4],
		[10, 7],
		[8, 7],
		[8, 5]
	]],
	waves: [
		{ "groups": [{
			"kind": "walker",
			"count": 8,
			"gap": .8
		}] },
		{ "groups": [{
			"kind": "walker",
			"count": 9,
			"gap": .8
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 9,
				"gap": .8
			},
			{
				"kind": "runner",
				"count": 6,
				"gap": .6,
				"delay": 4
			},
			{
				"kind": "swarm",
				"count": 17,
				"gap": .35,
				"delay": 6
			}
		] },
		{ "groups": [{
			"kind": "walker",
			"count": 10,
			"gap": .8
		}, {
			"kind": "brute",
			"count": 2,
			"gap": 3,
			"delay": 5
		}] },
		{ "groups": [{
			"kind": "boss",
			"count": 1,
			"gap": 6
		}, {
			"kind": "walker",
			"count": 6,
			"gap": .7,
			"delay": 3
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 12,
				"gap": .7
			},
			{
				"kind": "swarm",
				"count": 20,
				"gap": .35,
				"delay": 6
			},
			{
				"kind": "brute",
				"count": 2,
				"gap": 3,
				"delay": 5
			}
		] },
		{ "groups": [{
			"kind": "walker",
			"count": 13,
			"gap": .7
		}, {
			"kind": "runner",
			"count": 8,
			"gap": .6,
			"delay": 4
		}] },
		{ "groups": [{
			"kind": "walker",
			"count": 13,
			"gap": .7
		}, {
			"kind": "brute",
			"count": 3,
			"gap": 3,
			"delay": 5
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 14,
				"gap": .7
			},
			{
				"kind": "runner",
				"count": 9,
				"gap": .6,
				"delay": 4
			},
			{
				"kind": "swarm",
				"count": 23,
				"gap": .35,
				"delay": 6
			},
			{
				"kind": "brute",
				"count": 3,
				"gap": 3,
				"delay": 5
			}
		] },
		{ "groups": [{
			"kind": "boss",
			"count": 1,
			"gap": 6
		}, {
			"kind": "walker",
			"count": 8,
			"gap": .6,
			"delay": 3
		}] }
	]
};
var level_07_default = {
	id: "level-7",
	name: "Frost Ridge",
	intro: "Tough enemies on a long climb.",
	toughness: 2.14,
	startMana: 140,
	map: [
		"................",
		"................",
		"^...............",
		"................",
		"....^...........",
		"........^.......",
		"................",
		"............^...",
		"...............~",
		"...............~"
	],
	paths: [[
		[-1, 8],
		[2, 8],
		[2, 1],
		[6, 1],
		[6, 8],
		[10, 8],
		[10, 1],
		[14, 1],
		[14, 5]
	]],
	waves: [
		{ "groups": [{
			"kind": "walker",
			"count": 8,
			"gap": .8
		}] },
		{ "groups": [{
			"kind": "walker",
			"count": 9,
			"gap": .8
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 10,
				"gap": .7
			},
			{
				"kind": "runner",
				"count": 6,
				"gap": .6,
				"delay": 4
			},
			{
				"kind": "swarm",
				"count": 18,
				"gap": .35,
				"delay": 6
			}
		] },
		{ "groups": [{
			"kind": "walker",
			"count": 11,
			"gap": .7
		}, {
			"kind": "brute",
			"count": 2,
			"gap": 3,
			"delay": 5
		}] },
		{ "groups": [{
			"kind": "boss",
			"count": 1,
			"gap": 6
		}, {
			"kind": "walker",
			"count": 6,
			"gap": .7,
			"delay": 3
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 12,
				"gap": .7
			},
			{
				"kind": "swarm",
				"count": 21,
				"gap": .35,
				"delay": 6
			},
			{
				"kind": "brute",
				"count": 2,
				"gap": 3,
				"delay": 5
			}
		] },
		{ "groups": [{
			"kind": "walker",
			"count": 13,
			"gap": .7
		}, {
			"kind": "runner",
			"count": 8,
			"gap": .6,
			"delay": 4
		}] },
		{ "groups": [{
			"kind": "walker",
			"count": 14,
			"gap": .6
		}, {
			"kind": "brute",
			"count": 3,
			"gap": 3,
			"delay": 5
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 15,
				"gap": .6
			},
			{
				"kind": "runner",
				"count": 9,
				"gap": .5,
				"delay": 4
			},
			{
				"kind": "swarm",
				"count": 24,
				"gap": .35,
				"delay": 6
			},
			{
				"kind": "brute",
				"count": 3,
				"gap": 3,
				"delay": 5
			}
		] },
		{ "groups": [{
			"kind": "boss",
			"count": 1,
			"gap": 6
		}, {
			"kind": "walker",
			"count": 8,
			"gap": .6,
			"delay": 3
		}] },
		{ "groups": [{
			"kind": "boss",
			"count": 1,
			"gap": 6
		}, {
			"kind": "walker",
			"count": 8,
			"gap": .6,
			"delay": 3
		}] }
	]
};
var level_08_default = {
	id: "level-8",
	name: "Twin Gates",
	intro: "Two gates, one Keep.",
	toughness: 1.58,
	startMana: 140,
	map: [
		"......~~~.......",
		"................",
		"................",
		"................",
		"............^...",
		"................",
		"................",
		"........^.......",
		"...^............",
		"................"
	],
	paths: [[
		[-1, 0],
		[4, 0],
		[4, 3],
		[1, 3],
		[1, 6],
		[6, 6],
		[6, 4],
		[7, 4]
	], [
		[16, 9],
		[11, 9],
		[11, 6],
		[14, 6],
		[14, 2],
		[9, 2],
		[9, 4],
		[7, 4]
	]],
	waves: [
		{ "groups": [{
			"kind": "walker",
			"count": 9,
			"gap": .7
		}] },
		{ "groups": [{
			"kind": "walker",
			"count": 10,
			"gap": .7
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 10,
				"gap": .7
			},
			{
				"kind": "runner",
				"count": 6,
				"gap": .6,
				"delay": 4
			},
			{
				"kind": "swarm",
				"count": 19,
				"gap": .35,
				"delay": 6
			}
		] },
		{ "groups": [{
			"kind": "walker",
			"count": 11,
			"gap": .7
		}, {
			"kind": "brute",
			"count": 2,
			"gap": 3,
			"delay": 5
		}] },
		{ "groups": [{
			"kind": "boss",
			"count": 1,
			"gap": 6
		}, {
			"kind": "walker",
			"count": 6,
			"gap": .7,
			"delay": 3
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 13,
				"gap": .6
			},
			{
				"kind": "swarm",
				"count": 22,
				"gap": .35,
				"delay": 6
			},
			{
				"kind": "brute",
				"count": 3,
				"gap": 3,
				"delay": 5
			}
		] },
		{ "groups": [{
			"kind": "walker",
			"count": 14,
			"gap": .6
		}, {
			"kind": "runner",
			"count": 8,
			"gap": .5,
			"delay": 4
		}] },
		{ "groups": [{
			"kind": "walker",
			"count": 14,
			"gap": .6
		}, {
			"kind": "brute",
			"count": 3,
			"gap": 3,
			"delay": 5
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 15,
				"gap": .6
			},
			{
				"kind": "runner",
				"count": 9,
				"gap": .5,
				"delay": 4
			},
			{
				"kind": "swarm",
				"count": 25,
				"gap": .35,
				"delay": 6
			},
			{
				"kind": "brute",
				"count": 3,
				"gap": 3,
				"delay": 5
			}
		] },
		{ "groups": [{
			"kind": "boss",
			"count": 1,
			"gap": 6
		}, {
			"kind": "walker",
			"count": 8,
			"gap": .5,
			"delay": 3
		}] },
		{ "groups": [{
			"kind": "boss",
			"count": 1,
			"gap": 6
		}, {
			"kind": "walker",
			"count": 9,
			"gap": .5,
			"delay": 3
		}] }
	]
};
var level_09_default = {
	id: "level-9",
	name: "Storm Peaks",
	intro: "Bosses travel in pairs up here.",
	toughness: 1.63,
	startMana: 140,
	map: [
		"................",
		"........^.......",
		"................",
		"................",
		".^..............",
		"..............^.",
		"................",
		"................",
		".....^........~~",
		"..............~~"
	],
	paths: [[
		[-1, 8],
		[3, 8],
		[3, 2],
		[6, 2],
		[6, 6],
		[8, 6]
	], [
		[16, 1],
		[12, 1],
		[12, 8],
		[10, 8],
		[10, 4],
		[8, 4],
		[8, 6]
	]],
	waves: [
		{ "groups": [{
			"kind": "walker",
			"count": 9,
			"gap": .7
		}] },
		{ "groups": [{
			"kind": "walker",
			"count": 10,
			"gap": .7
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 11,
				"gap": .7
			},
			{
				"kind": "runner",
				"count": 7,
				"gap": .6,
				"delay": 4
			},
			{
				"kind": "swarm",
				"count": 20,
				"gap": .35,
				"delay": 6
			}
		] },
		{ "groups": [{
			"kind": "walker",
			"count": 12,
			"gap": .6
		}, {
			"kind": "brute",
			"count": 2,
			"gap": 3,
			"delay": 5
		}] },
		{ "groups": [{
			"kind": "boss",
			"count": 2,
			"gap": 6
		}, {
			"kind": "walker",
			"count": 7,
			"gap": .6,
			"delay": 3
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 13,
				"gap": .6
			},
			{
				"kind": "swarm",
				"count": 23,
				"gap": .35,
				"delay": 6
			},
			{
				"kind": "brute",
				"count": 3,
				"gap": 3,
				"delay": 5
			}
		] },
		{ "groups": [{
			"kind": "walker",
			"count": 14,
			"gap": .6
		}, {
			"kind": "runner",
			"count": 9,
			"gap": .5,
			"delay": 4
		}] },
		{ "groups": [{
			"kind": "walker",
			"count": 15,
			"gap": .5
		}, {
			"kind": "brute",
			"count": 3,
			"gap": 3,
			"delay": 5
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 16,
				"gap": .5
			},
			{
				"kind": "runner",
				"count": 10,
				"gap": .4,
				"delay": 4
			},
			{
				"kind": "swarm",
				"count": 26,
				"gap": .35,
				"delay": 6
			},
			{
				"kind": "brute",
				"count": 3,
				"gap": 3,
				"delay": 5
			}
		] },
		{ "groups": [{
			"kind": "boss",
			"count": 2,
			"gap": 6
		}, {
			"kind": "walker",
			"count": 9,
			"gap": .5,
			"delay": 3
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 17,
				"gap": .5
			},
			{
				"kind": "runner",
				"count": 11,
				"gap": .4,
				"delay": 4
			},
			{
				"kind": "brute",
				"count": 3,
				"gap": 3,
				"delay": 5
			}
		] },
		{ "groups": [{
			"kind": "boss",
			"count": 2,
			"gap": 6
		}, {
			"kind": "walker",
			"count": 9,
			"gap": .5,
			"delay": 3
		}] }
	]
};
var level_10_default = {
	id: "level-10",
	name: "Gem Keep Castle",
	intro: "The final stand. Everything you have learned!",
	toughness: 1.17,
	startMana: 140,
	map: [
		"................",
		"................",
		"................",
		"................",
		".............~~.",
		"..........^..~~.",
		"................",
		"^...........^...",
		"................",
		"................"
	],
	paths: [[
		[-1, 0],
		[14, 0],
		[14, 2],
		[1, 2],
		[1, 4],
		[7, 4],
		[7, 6]
	], [
		[16, 9],
		[3, 9],
		[3, 6],
		[7, 6]
	]],
	waves: [
		{ "groups": [{
			"kind": "walker",
			"count": 10,
			"gap": .7
		}] },
		{ "groups": [{
			"kind": "walker",
			"count": 11,
			"gap": .6
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 11,
				"gap": .6
			},
			{
				"kind": "runner",
				"count": 7,
				"gap": .5,
				"delay": 4
			},
			{
				"kind": "swarm",
				"count": 21,
				"gap": .35,
				"delay": 6
			}
		] },
		{ "groups": [{
			"kind": "walker",
			"count": 12,
			"gap": .6
		}, {
			"kind": "brute",
			"count": 3,
			"gap": 3,
			"delay": 5
		}] },
		{ "groups": [{
			"kind": "boss",
			"count": 2,
			"gap": 6
		}, {
			"kind": "walker",
			"count": 7,
			"gap": .6,
			"delay": 3
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 14,
				"gap": .5
			},
			{
				"kind": "swarm",
				"count": 24,
				"gap": .35,
				"delay": 6
			},
			{
				"kind": "brute",
				"count": 3,
				"gap": 3,
				"delay": 5
			}
		] },
		{ "groups": [{
			"kind": "walker",
			"count": 15,
			"gap": .5
		}, {
			"kind": "runner",
			"count": 9,
			"gap": .4,
			"delay": 4
		}] },
		{ "groups": [{
			"kind": "walker",
			"count": 15,
			"gap": .5
		}, {
			"kind": "brute",
			"count": 3,
			"gap": 3,
			"delay": 5
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 16,
				"gap": .5
			},
			{
				"kind": "runner",
				"count": 10,
				"gap": .4,
				"delay": 4
			},
			{
				"kind": "swarm",
				"count": 27,
				"gap": .35,
				"delay": 6
			},
			{
				"kind": "brute",
				"count": 3,
				"gap": 3,
				"delay": 5
			}
		] },
		{ "groups": [{
			"kind": "boss",
			"count": 2,
			"gap": 6
		}, {
			"kind": "walker",
			"count": 9,
			"gap": .5,
			"delay": 3
		}] },
		{ "groups": [
			{
				"kind": "walker",
				"count": 18,
				"gap": .4
			},
			{
				"kind": "runner",
				"count": 11,
				"gap": .3,
				"delay": 4
			},
			{
				"kind": "brute",
				"count": 4,
				"gap": 3,
				"delay": 5
			}
		] },
		{ "groups": [{
			"kind": "boss",
			"count": 2,
			"gap": 6
		}, {
			"kind": "walker",
			"count": 10,
			"gap": .4,
			"delay": 3
		}] }
	]
};
//#endregion
//#region shared/gem-keep/levels/index.ts
/** World 2, the Underdeep (levels 11 to 20, docs/plans/gem-keep-world2/PLAN.md). Opens with level 10's Level Key, like any next level. */
var WORLD_2 = [
	{
		id: "level-11",
		name: "Glow Caves",
		intro: "Glowing caves under the castle. Watch out: bats fly straight over the corners!",
		world: 2,
		toughness: 1.7,
		startMana: 180,
		map: [
			"...............^",
			"................",
			".....#..........",
			"................",
			"................",
			"^...............",
			".........#......",
			"................",
			".#..............",
			"........^......."
		],
		paths: [[
			[-1, 1],
			[12, 1],
			[12, 4],
			[3, 4],
			[3, 7],
			[14, 7],
			[14, 9]
		]],
		waves: [
			{ "groups": [{
				"kind": "walker",
				"count": 9,
				"gap": .8
			}] },
			{ "groups": [{
				"kind": "walker",
				"count": 8,
				"gap": .7
			}, {
				"kind": "bat",
				"count": 4,
				"gap": .9,
				"delay": 3
			}] },
			{ "groups": [{
				"kind": "walker",
				"count": 10,
				"gap": .6
			}, {
				"kind": "runner",
				"count": 5,
				"gap": .6,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "bat",
				"count": 8,
				"gap": .6
			}, {
				"kind": "walker",
				"count": 8,
				"gap": .7,
				"delay": 3
			}] },
			{ "groups": [{
				"kind": "boss",
				"count": 1,
				"gap": 1
			}, {
				"kind": "walker",
				"count": 8,
				"gap": .6,
				"delay": 3
			}] },
			{ "groups": [{
				"kind": "walker",
				"count": 12,
				"gap": .5
			}, {
				"kind": "swarm",
				"count": 16,
				"gap": .35,
				"delay": 5
			}] },
			{ "groups": [{
				"kind": "bat",
				"count": 10,
				"gap": .5
			}, {
				"kind": "brute",
				"count": 2,
				"gap": 3,
				"delay": 4
			}] },
			{ "groups": [
				{
					"kind": "walker",
					"count": 14,
					"gap": .5
				},
				{
					"kind": "bat",
					"count": 8,
					"gap": .5,
					"delay": 4
				},
				{
					"kind": "runner",
					"count": 6,
					"gap": .5,
					"delay": 6
				}
			] },
			{ "groups": [{
				"kind": "boss",
				"count": 2,
				"gap": 6
			}, {
				"kind": "bat",
				"count": 8,
				"gap": .5,
				"delay": 3
			}] }
		]
	},
	level_12_default,
	{
		id: "level-13",
		name: "Bat Bridge",
		intro: "Two paths cross on an old stone bridge. Guard both!",
		world: 2,
		toughness: 1.4,
		startMana: 180,
		map: [
			"...............^",
			"..........#...~~",
			"..............~~",
			"................",
			"................",
			"................",
			".#..............",
			"......#.........",
			"................",
			"^..............."
		],
		paths: [[
			[-1, 2],
			[8, 2],
			[8, 8],
			[14, 8]
		], [
			[4, -1],
			[4, 5],
			[12, 5],
			[12, 8],
			[14, 8]
		]],
		waves: [
			{ "groups": [{
				"kind": "walker",
				"count": 10,
				"gap": .7
			}] },
			{ "groups": [{
				"kind": "bat",
				"count": 8,
				"gap": .7
			}, {
				"kind": "walker",
				"count": 6,
				"gap": .7,
				"delay": 3
			}] },
			{ "groups": [{
				"kind": "walker",
				"count": 12,
				"gap": .5
			}, {
				"kind": "runner",
				"count": 6,
				"gap": .5,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "slime",
				"count": 6,
				"gap": 1
			}, {
				"kind": "bat",
				"count": 8,
				"gap": .6,
				"delay": 3
			}] },
			{ "groups": [{
				"kind": "boss",
				"count": 2,
				"gap": 6
			}, {
				"kind": "walker",
				"count": 8,
				"gap": .6,
				"delay": 3
			}] },
			{ "groups": [{
				"kind": "bat",
				"count": 14,
				"gap": .4
			}, {
				"kind": "swarm",
				"count": 18,
				"gap": .3,
				"delay": 5
			}] },
			{ "groups": [{
				"kind": "walker",
				"count": 14,
				"gap": .5
			}, {
				"kind": "brute",
				"count": 3,
				"gap": 3,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "slime",
				"count": 8,
				"gap": .8
			}, {
				"kind": "bat",
				"count": 10,
				"gap": .5,
				"delay": 4
			}] },
			{ "groups": [
				{
					"kind": "walker",
					"count": 16,
					"gap": .4
				},
				{
					"kind": "runner",
					"count": 10,
					"gap": .4,
					"delay": 4
				},
				{
					"kind": "brute",
					"count": 3,
					"gap": 3,
					"delay": 6
				}
			] },
			{ "groups": [{
				"kind": "boss",
				"count": 2,
				"gap": 6
			}, {
				"kind": "bat",
				"count": 12,
				"gap": .4,
				"delay": 3
			}] }
		]
	},
	{
		id: "level-14",
		name: "Echo Mine",
		intro: "Old mine tunnels. Enemies inside a tunnel can't be hit, so guard the openings. Shell beetles need poison or a big hit!",
		world: 2,
		toughness: 1.2,
		startMana: 180,
		map: [
			"^..............^",
			"................",
			"................",
			".............#..",
			"..#.....#.......",
			"................",
			"................",
			"................",
			"................",
			"........^.....#."
		],
		paths: [[
			[-1, 7],
			[5, 7],
			[5, 1],
			[11, 1],
			[11, 7],
			[15, 7]
		]],
		tunnels: [{
			"path": 0,
			"from": 7,
			"to": 11
		}, {
			"path": 0,
			"from": 16,
			"to": 19
		}],
		waves: [
			{ "groups": [{
				"kind": "walker",
				"count": 10,
				"gap": .7
			}] },
			{ "groups": [{
				"kind": "beetle",
				"count": 4,
				"gap": 1.5
			}, {
				"kind": "walker",
				"count": 6,
				"gap": .7,
				"delay": 3
			}] },
			{ "groups": [{
				"kind": "walker",
				"count": 12,
				"gap": .5
			}, {
				"kind": "bat",
				"count": 6,
				"gap": .6,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "beetle",
				"count": 6,
				"gap": 1.2
			}, {
				"kind": "runner",
				"count": 6,
				"gap": .5,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "boss",
				"count": 1,
				"gap": 1
			}, {
				"kind": "beetle",
				"count": 4,
				"gap": 1.2,
				"delay": 3
			}] },
			{ "groups": [{
				"kind": "slime",
				"count": 8,
				"gap": .8
			}, {
				"kind": "bat",
				"count": 8,
				"gap": .5,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "beetle",
				"count": 8,
				"gap": 1
			}, {
				"kind": "swarm",
				"count": 20,
				"gap": .3,
				"delay": 4
			}] },
			{ "groups": [
				{
					"kind": "walker",
					"count": 16,
					"gap": .4
				},
				{
					"kind": "brute",
					"count": 3,
					"gap": 3,
					"delay": 4
				},
				{
					"kind": "beetle",
					"count": 4,
					"gap": 1,
					"delay": 6
				}
			] },
			{ "groups": [{
				"kind": "bat",
				"count": 12,
				"gap": .4
			}, {
				"kind": "slime",
				"count": 8,
				"gap": .8,
				"delay": 3
			}] },
			{ "groups": [{
				"kind": "walker",
				"count": 16,
				"gap": .4
			}, {
				"kind": "beetle",
				"count": 8,
				"gap": .9,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "boss",
				"count": 2,
				"gap": 6
			}, {
				"kind": "beetle",
				"count": 6,
				"gap": 1,
				"delay": 3
			}] }
		]
	},
	{
		id: "level-15",
		name: "Crystal Lake",
		intro: "A shining underground lake. Rockjaw the Mole King lives here, and he digs!",
		world: 2,
		toughness: .75,
		startMana: 180,
		map: [
			"^...............",
			"................",
			"................",
			"..............#.",
			"......~~~~......",
			"......~~~~......",
			"..............#.",
			"................",
			"................",
			".....#.........^"
		],
		paths: [[
			[-1, 4],
			[3, 4],
			[3, 1],
			[12, 1],
			[12, 8],
			[2, 8],
			[2, 6]
		]],
		waves: [
			{ "groups": [{
				"kind": "walker",
				"count": 10,
				"gap": .6
			}] },
			{ "groups": [{
				"kind": "bat",
				"count": 8,
				"gap": .6
			}, {
				"kind": "slime",
				"count": 4,
				"gap": 1,
				"delay": 3
			}] },
			{ "groups": [{
				"kind": "beetle",
				"count": 6,
				"gap": 1
			}, {
				"kind": "walker",
				"count": 8,
				"gap": .6,
				"delay": 3
			}] },
			{ "groups": [{
				"kind": "walker",
				"count": 12,
				"gap": .5
			}, {
				"kind": "runner",
				"count": 8,
				"gap": .5,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "boss",
				"count": 2,
				"gap": 6
			}, {
				"kind": "bat",
				"count": 8,
				"gap": .5,
				"delay": 3
			}] },
			{ "groups": [{
				"kind": "slime",
				"count": 8,
				"gap": .8
			}, {
				"kind": "beetle",
				"count": 6,
				"gap": 1,
				"delay": 4
			}] },
			{ "groups": [
				{
					"kind": "walker",
					"count": 16,
					"gap": .4
				},
				{
					"kind": "swarm",
					"count": 22,
					"gap": .3,
					"delay": 4
				},
				{
					"kind": "brute",
					"count": 3,
					"gap": 3,
					"delay": 6
				}
			] },
			{ "groups": [{
				"kind": "bat",
				"count": 14,
				"gap": .4
			}, {
				"kind": "beetle",
				"count": 6,
				"gap": 1,
				"delay": 3
			}] },
			{ "groups": [{
				"kind": "slime",
				"count": 10,
				"gap": .8
			}, {
				"kind": "runner",
				"count": 10,
				"gap": .4,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "walker",
				"count": 18,
				"gap": .4
			}, {
				"kind": "brute",
				"count": 4,
				"gap": 3,
				"delay": 4
			}] },
			{ "groups": [
				{
					"kind": "mole",
					"count": 1,
					"gap": 1
				},
				{
					"kind": "walker",
					"count": 10,
					"gap": .5,
					"delay": 4
				},
				{
					"kind": "beetle",
					"count": 4,
					"gap": 1,
					"delay": 8
				}
			] }
		]
	},
	{
		id: "level-16",
		name: "Root Maze",
		intro: "Twisting roots make a maze, with tunnels underneath. Clear the rubble to build in the best spots!",
		world: 2,
		toughness: 1.4,
		startMana: 180,
		map: [
			"................",
			"....#...........",
			"..........#.....",
			"................",
			"......#........^",
			"............#...",
			"................",
			"...#............",
			"^........#......",
			"................"
		],
		paths: [[
			[-1, 0],
			[14, 0],
			[14, 3],
			[1, 3],
			[1, 6],
			[14, 6],
			[14, 9],
			[7, 9]
		]],
		tunnels: [{
			"path": 0,
			"from": 20,
			"to": 24
		}, {
			"path": 0,
			"from": 40,
			"to": 44
		}],
		waves: [
			{ "groups": [{
				"kind": "walker",
				"count": 12,
				"gap": .6
			}] },
			{ "groups": [{
				"kind": "slime",
				"count": 6,
				"gap": 1
			}, {
				"kind": "bat",
				"count": 6,
				"gap": .6,
				"delay": 3
			}] },
			{ "groups": [{
				"kind": "beetle",
				"count": 6,
				"gap": 1
			}, {
				"kind": "runner",
				"count": 8,
				"gap": .5,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "walker",
				"count": 14,
				"gap": .5
			}, {
				"kind": "swarm",
				"count": 20,
				"gap": .3,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "boss",
				"count": 2,
				"gap": 6
			}, {
				"kind": "slime",
				"count": 6,
				"gap": .9,
				"delay": 3
			}] },
			{ "groups": [{
				"kind": "bat",
				"count": 14,
				"gap": .4
			}, {
				"kind": "beetle",
				"count": 6,
				"gap": 1,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "walker",
				"count": 18,
				"gap": .4
			}, {
				"kind": "brute",
				"count": 4,
				"gap": 3,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "slime",
				"count": 10,
				"gap": .7
			}, {
				"kind": "runner",
				"count": 10,
				"gap": .4,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "beetle",
				"count": 10,
				"gap": .8
			}, {
				"kind": "bat",
				"count": 12,
				"gap": .4,
				"delay": 4
			}] },
			{ "groups": [
				{
					"kind": "walker",
					"count": 20,
					"gap": .35
				},
				{
					"kind": "swarm",
					"count": 26,
					"gap": .3,
					"delay": 4
				},
				{
					"kind": "brute",
					"count": 4,
					"gap": 3,
					"delay": 6
				}
			] },
			{ "groups": [{
				"kind": "boss",
				"count": 2,
				"gap": 6
			}, {
				"kind": "beetle",
				"count": 8,
				"gap": .8,
				"delay": 3
			}] }
		]
	},
	{
		id: "level-17",
		name: "Lava Lake",
		intro: "Lava vents puff fire on enemies walking past. A blue gem next to a vent makes it puff faster!",
		world: 2,
		toughness: 2.6,
		startMana: 180,
		map: [
			"^..............^",
			"................",
			"................",
			".....*...*......",
			"...*..........#.",
			".......#...*....",
			".........*......",
			"................",
			".#....~~~....*..",
			"................"
		],
		paths: [[
			[-1, 5],
			[4, 5],
			[4, 2],
			[10, 2],
			[10, 7],
			[15, 7]
		]],
		waves: [
			{ "groups": [{
				"kind": "walker",
				"count": 12,
				"gap": .6
			}] },
			{ "groups": [{
				"kind": "bat",
				"count": 10,
				"gap": .5
			}, {
				"kind": "walker",
				"count": 6,
				"gap": .6,
				"delay": 3
			}] },
			{ "groups": [{
				"kind": "slime",
				"count": 8,
				"gap": .8
			}, {
				"kind": "runner",
				"count": 8,
				"gap": .5,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "beetle",
				"count": 8,
				"gap": 1
			}, {
				"kind": "swarm",
				"count": 20,
				"gap": .3,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "boss",
				"count": 2,
				"gap": 6
			}, {
				"kind": "walker",
				"count": 10,
				"gap": .5,
				"delay": 3
			}] },
			{ "groups": [{
				"kind": "walker",
				"count": 18,
				"gap": .4
			}, {
				"kind": "bat",
				"count": 10,
				"gap": .4,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "slime",
				"count": 10,
				"gap": .7
			}, {
				"kind": "beetle",
				"count": 6,
				"gap": 1,
				"delay": 4
			}] },
			{ "groups": [
				{
					"kind": "walker",
					"count": 20,
					"gap": .35
				},
				{
					"kind": "brute",
					"count": 4,
					"gap": 3,
					"delay": 4
				},
				{
					"kind": "runner",
					"count": 10,
					"gap": .4,
					"delay": 6
				}
			] },
			{ "groups": [{
				"kind": "bat",
				"count": 16,
				"gap": .35
			}, {
				"kind": "slime",
				"count": 8,
				"gap": .7,
				"delay": 3
			}] },
			{ "groups": [{
				"kind": "beetle",
				"count": 10,
				"gap": .8
			}, {
				"kind": "swarm",
				"count": 26,
				"gap": .3,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "boss",
				"count": 2,
				"gap": 6
			}, {
				"kind": "bat",
				"count": 12,
				"gap": .4,
				"delay": 3
			}] }
		]
	},
	{
		id: "level-18",
		name: "Magma Forge",
		intro: "A dark forge deep underground. Towers only see enemies inside their light. Yellow gems shine brightest!",
		world: 2,
		toughness: .9,
		startMana: 180,
		dark: true,
		map: [
			"^...............",
			"................",
			".........*......",
			"...*............",
			"................",
			".....#.........^",
			"..........#.*...",
			"......*.........",
			"................",
			"..........*....#"
		],
		paths: [[
			[16, 1],
			[2, 1],
			[2, 8],
			[13, 8],
			[13, 4],
			[7, 4]
		]],
		waves: [
			{ "groups": [{
				"kind": "walker",
				"count": 12,
				"gap": .6
			}] },
			{ "groups": [{
				"kind": "bat",
				"count": 10,
				"gap": .5
			}, {
				"kind": "beetle",
				"count": 4,
				"gap": 1,
				"delay": 3
			}] },
			{ "groups": [{
				"kind": "slime",
				"count": 8,
				"gap": .8
			}, {
				"kind": "runner",
				"count": 8,
				"gap": .5,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "walker",
				"count": 16,
				"gap": .4
			}, {
				"kind": "swarm",
				"count": 22,
				"gap": .3,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "boss",
				"count": 2,
				"gap": 6
			}, {
				"kind": "beetle",
				"count": 6,
				"gap": 1,
				"delay": 3
			}] },
			{ "groups": [{
				"kind": "bat",
				"count": 16,
				"gap": .35
			}, {
				"kind": "slime",
				"count": 6,
				"gap": .8,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "walker",
				"count": 20,
				"gap": .35
			}, {
				"kind": "brute",
				"count": 4,
				"gap": 3,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "beetle",
				"count": 10,
				"gap": .8
			}, {
				"kind": "runner",
				"count": 12,
				"gap": .4,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "slime",
				"count": 12,
				"gap": .6
			}, {
				"kind": "bat",
				"count": 12,
				"gap": .4,
				"delay": 4
			}] },
			{ "groups": [
				{
					"kind": "walker",
					"count": 22,
					"gap": .3
				},
				{
					"kind": "swarm",
					"count": 28,
					"gap": .25,
					"delay": 4
				},
				{
					"kind": "brute",
					"count": 5,
					"gap": 2.5,
					"delay": 6
				}
			] },
			{ "groups": [{
				"kind": "boss",
				"count": 2,
				"gap": 6
			}, {
				"kind": "beetle",
				"count": 8,
				"gap": .8,
				"delay": 3
			}] }
		]
	},
	{
		id: "level-19",
		name: "Frozen Deep",
		intro: "Icy, dark caves with two ways in. Light up both paths!",
		world: 2,
		toughness: 1.1,
		startMana: 180,
		dark: true,
		map: [
			"................",
			"..............~~",
			"................",
			"........#.......",
			".............#.^",
			".~~.............",
			".~~.....*.......",
			"....#...........",
			"................",
			"^...........#..."
		],
		paths: [[
			[-1, 2],
			[6, 2],
			[6, 5],
			[11, 5]
		], [
			[16, 8],
			[9, 8],
			[9, 7],
			[11, 7],
			[11, 5]
		]],
		tunnels: [{
			"path": 1,
			"from": 2,
			"to": 5
		}],
		waves: [
			{ "groups": [{
				"kind": "walker",
				"count": 12,
				"gap": .6
			}] },
			{ "groups": [{
				"kind": "bat",
				"count": 12,
				"gap": .5
			}, {
				"kind": "slime",
				"count": 4,
				"gap": 1,
				"delay": 3
			}] },
			{ "groups": [{
				"kind": "beetle",
				"count": 8,
				"gap": 1
			}, {
				"kind": "walker",
				"count": 8,
				"gap": .5,
				"delay": 3
			}] },
			{ "groups": [{
				"kind": "slime",
				"count": 10,
				"gap": .7
			}, {
				"kind": "runner",
				"count": 10,
				"gap": .4,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "boss",
				"count": 2,
				"gap": 6
			}, {
				"kind": "bat",
				"count": 10,
				"gap": .4,
				"delay": 3
			}] },
			{ "groups": [{
				"kind": "walker",
				"count": 20,
				"gap": .35
			}, {
				"kind": "swarm",
				"count": 24,
				"gap": .3,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "beetle",
				"count": 10,
				"gap": .8
			}, {
				"kind": "bat",
				"count": 14,
				"gap": .35,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "slime",
				"count": 12,
				"gap": .6
			}, {
				"kind": "brute",
				"count": 4,
				"gap": 3,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "walker",
				"count": 22,
				"gap": .3
			}, {
				"kind": "runner",
				"count": 14,
				"gap": .35,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "bat",
				"count": 20,
				"gap": .3
			}, {
				"kind": "beetle",
				"count": 10,
				"gap": .8,
				"delay": 3
			}] },
			{ "groups": [
				{
					"kind": "slime",
					"count": 14,
					"gap": .5
				},
				{
					"kind": "swarm",
					"count": 30,
					"gap": .25,
					"delay": 4
				},
				{
					"kind": "brute",
					"count": 5,
					"gap": 2.5,
					"delay": 6
				}
			] },
			{ "groups": [
				{
					"kind": "boss",
					"count": 2,
					"gap": 6
				},
				{
					"kind": "beetle",
					"count": 8,
					"gap": .8,
					"delay": 3
				},
				{
					"kind": "bat",
					"count": 10,
					"gap": .4,
					"delay": 6
				}
			] }
		]
	},
	{
		id: "level-20",
		name: "Heart Chamber",
		intro: "The Gem Thief's hideout, with the Heart Gem! Beat him to bring it home. Keep spare gems away: he steals!",
		world: 2,
		toughness: .6,
		startMana: 180,
		map: [
			"...............^",
			"................",
			"......*.........",
			".#.......#......",
			"................",
			"..........*.....",
			"......#.......#.",
			"................",
			"..*...........*.",
			"^..............."
		],
		paths: [[
			[-1, 1],
			[13, 1],
			[13, 4],
			[3, 4],
			[3, 7],
			[8, 7]
		], [
			[16, 5],
			[15, 5],
			[15, 9],
			[10, 9],
			[10, 7],
			[8, 7]
		]],
		tunnels: [{
			"path": 0,
			"from": 20,
			"to": 23
		}],
		waves: [
			{ "groups": [{
				"kind": "walker",
				"count": 12,
				"gap": .6
			}] },
			{ "groups": [{
				"kind": "bat",
				"count": 12,
				"gap": .5
			}, {
				"kind": "slime",
				"count": 6,
				"gap": .9,
				"delay": 3
			}] },
			{ "groups": [{
				"kind": "beetle",
				"count": 8,
				"gap": 1
			}, {
				"kind": "runner",
				"count": 8,
				"gap": .5,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "walker",
				"count": 18,
				"gap": .4
			}, {
				"kind": "swarm",
				"count": 24,
				"gap": .3,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "boss",
				"count": 2,
				"gap": 6
			}, {
				"kind": "slime",
				"count": 8,
				"gap": .8,
				"delay": 3
			}] },
			{ "groups": [{
				"kind": "bat",
				"count": 16,
				"gap": .35
			}, {
				"kind": "beetle",
				"count": 8,
				"gap": .9,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "walker",
				"count": 20,
				"gap": .35
			}, {
				"kind": "brute",
				"count": 4,
				"gap": 3,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "mole",
				"count": 1,
				"gap": 1
			}, {
				"kind": "bat",
				"count": 10,
				"gap": .4,
				"delay": 4
			}] },
			{ "groups": [{
				"kind": "slime",
				"count": 14,
				"gap": .5
			}, {
				"kind": "runner",
				"count": 12,
				"gap": .4,
				"delay": 4
			}] },
			{ "groups": [
				{
					"kind": "beetle",
					"count": 12,
					"gap": .7
				},
				{
					"kind": "swarm",
					"count": 30,
					"gap": .25,
					"delay": 4
				},
				{
					"kind": "brute",
					"count": 5,
					"gap": 2.5,
					"delay": 6
				}
			] },
			{ "groups": [{
				"kind": "walker",
				"count": 24,
				"gap": .3
			}, {
				"kind": "bat",
				"count": 16,
				"gap": .3,
				"delay": 4
			}] },
			{ "groups": [
				{
					"kind": "thief",
					"count": 1,
					"gap": 1
				},
				{
					"kind": "walker",
					"count": 12,
					"gap": .4,
					"delay": 4
				},
				{
					"kind": "beetle",
					"count": 6,
					"gap": .9,
					"delay": 8
				}
			] }
		]
	}
];
/** Both worlds, in order: 20 levels. */
var CAMPAIGN = [...[
	level_01_default,
	level_02_default,
	level_03_default,
	level_04_default,
	level_05_default,
	level_06_default,
	level_07_default,
	level_08_default,
	level_09_default,
	level_10_default
], ...WORLD_2];
//#endregion
export { CAMPAIGN as t };

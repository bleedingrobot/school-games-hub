new Map([
	{
		id: 1,
		name: "A few dots",
		types: [
			"line",
			"clus",
			"angl"
		],
		min: 1,
		max: 3,
		flashStartMs: 1200,
		flashGoodMs: 800,
		activity: "flash"
	},
	{
		id: 2,
		name: "Ten-frame to 5",
		types: ["tenfive"],
		min: 1,
		max: 5,
		flashStartMs: 1200,
		flashGoodMs: 800,
		activity: "flash"
	},
	{
		id: 3,
		name: "Dice and dots",
		types: [
			"dice",
			"dicet",
			"dots"
		],
		min: 4,
		max: 5,
		flashStartMs: 1e3,
		flashGoodMs: 1e3,
		activity: "flash"
	},
	{
		id: 4,
		name: "Five-frames",
		types: [
			"five",
			"fiveplus",
			"pair"
		],
		min: 3,
		max: 7,
		flashStartMs: 1e3,
		flashGoodMs: 600,
		activity: "flash"
	},
	{
		id: 5,
		name: "Ten-frame to 10",
		types: ["ten", "tenpair"],
		min: 5,
		max: 10,
		flashStartMs: 1e3,
		flashGoodMs: 800,
		activity: "flash"
	},
	{
		id: 6,
		name: "Empty squares",
		types: [
			"five",
			"ten",
			"tenpair"
		],
		min: 1,
		max: 7,
		flashStartMs: 1e3,
		flashGoodMs: 800,
		activity: "gap"
	},
	{
		id: 7,
		name: "Mix it up",
		types: ["tenmix"],
		min: 5,
		max: 10,
		flashStartMs: 1e3,
		flashGoodMs: 800,
		activity: "mixed"
	}
].filter((s) => s.activity !== "gap").flatMap((s) => s.types.map((t) => [t, s.id])));
//#endregion

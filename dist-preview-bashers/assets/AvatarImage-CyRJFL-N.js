import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as paintedRing, n as pictureOf, r as paintedFrame, t as TIER_COLOURS } from "./earnedPictures-C7kiZu_8.js";
//#region src/avatar/avatarParts.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* The avatar is a handful of short codes, e.g. { kind: 'robot', eyes: 'star', ... }.
* That's all that gets saved, and the server only accepts short codes and colours,
* so no text or pictures can sneak in. Unknown codes fall back to the defaults.
*/
var AVATAR_OPTIONS = {
	kind: [
		"kid",
		"bear",
		"cat",
		"robot",
		"alien"
	],
	colour: [
		"#ffe0bd",
		"#f1c7a5",
		"#d9a57a",
		"#b57a4f",
		"#8d5a3b",
		"#5c3a24",
		"#2bb3a3",
		"#5b8def",
		"#9b6bff",
		"#ff8a5b",
		"#ffcf4a",
		"#7ed957",
		"#ff6fa8",
		"#a0a8c0"
	],
	eyes: [
		"round",
		"happy",
		"sleepy",
		"wink",
		"star"
	],
	mouth: [
		"smile",
		"grin",
		"open",
		"tongue"
	],
	top: [
		"none",
		"short",
		"curly",
		"long",
		"cap",
		"beanie",
		"crown",
		"bow",
		"antenna"
	],
	topColour: [
		"#3b2a20",
		"#7a4a26",
		"#e2b347",
		"#d2462e",
		"#1d1b3a",
		"#5b3cc4",
		"#2f9e44",
		"#ff6fa8",
		"#f5f5f5"
	],
	extra: [
		"none",
		"glasses",
		"freckles",
		"blush",
		"headphones"
	],
	bg: [
		"#2bb3a3",
		"#5b8def",
		"#9b6bff",
		"#ff8a5b",
		"#ffcf4a",
		"#7ed957",
		"#ff6fa8",
		"#1d1b3a"
	]
};
var DEFAULT_AVATAR = {
	kind: "kid",
	colour: "#f1c7a5",
	eyes: "round",
	mouth: "smile",
	top: "short",
	topColour: "#3b2a20",
	extra: "none",
	bg: "#2bb3a3"
};
var PARTS = Object.keys(AVATAR_OPTIONS);
/** Turns whatever the database holds into a complete, safe avatar. */
function normaliseAvatar(saved) {
	const result = { ...DEFAULT_AVATAR };
	if (saved && typeof saved === "object") for (const part of PARTS) {
		const value = saved[part];
		if (AVATAR_OPTIONS[part].includes(value)) result[part] = value;
	}
	return result;
}
function randomAvatar(random = Math.random) {
	const result = {};
	for (const part of PARTS) {
		const options = AVATAR_OPTIONS[part];
		result[part] = options[Math.floor(random() * options.length)];
	}
	return result;
}
//#endregion
//#region shared/quests/frames.ts
var QUEST_FRAMES = [
	{
		id: "vine",
		name: "Vine",
		emoji: "🌿",
		colours: [
			"#b8f07a",
			"#4caf50",
			"#1f6b2a"
		],
		bead: "#ff8fb1"
	},
	{
		id: "flame",
		name: "Flame",
		emoji: "🔥",
		colours: [
			"#ffe066",
			"#ff8a1f",
			"#c2261b"
		],
		bead: "#fff3b0"
	},
	{
		id: "starfield",
		name: "Starfield",
		emoji: "🌌",
		colours: [
			"#8f8cff",
			"#3b2f9e",
			"#120d40"
		],
		bead: "#ffe680"
	},
	{
		id: "crystal",
		name: "Crystal",
		emoji: "💎",
		colours: [
			"#e3fbff",
			"#7fd8f0",
			"#3a7fb8"
		],
		bead: "#ffffff"
	},
	{
		id: "ocean",
		name: "Ocean Wave",
		emoji: "🌊",
		colours: [
			"#a8f0ff",
			"#2196c9",
			"#0b4a7a"
		],
		bead: "#e8fbff"
	},
	{
		id: "autumn",
		name: "Autumn Leaves",
		emoji: "🍁",
		colours: [
			"#ffd27a",
			"#e8742a",
			"#8a3a12"
		],
		bead: "#c2261b"
	},
	{
		id: "laurel",
		name: "Golden Laurel",
		emoji: "🏅",
		colours: [
			"#fff1a8",
			"#e6b422",
			"#8a6200"
		],
		bead: "#fff8d6"
	},
	{
		id: "glow-worm",
		name: "Glow-worm",
		emoji: "✨",
		colours: [
			"#c8fff0",
			"#27c4a8",
			"#0b3d4a"
		],
		bead: "#d8ffb0"
	}
];
/**
* Century Club frames (docs/plans/ladder-100/PLAN.md): won for daily 100s (5, 20, 50 and 100 days), never from a quest.
* Mirrored in century_frame_ids() in supabase/migrations/20261203062940_century_awards.sql (a test checks they match).
*/
var CENTURY_FRAMES = [
	{
		id: "century-bronze",
		name: "Bronze Rungs",
		emoji: "🥉",
		colours: [
			"#ffd9b0",
			"#c27a3a",
			"#6b3a12"
		],
		bead: "#fff0dc",
		ladderOnly: true
	},
	{
		id: "century-silver",
		name: "Silver Rungs",
		emoji: "🥈",
		colours: [
			"#ffffff",
			"#b8c4d0",
			"#5a6878"
		],
		bead: "#e8f4ff",
		ladderOnly: true
	},
	{
		id: "century-gold",
		name: "Golden Ladder",
		emoji: "🥇",
		colours: [
			"#fff6b0",
			"#f2c21b",
			"#9a6a00"
		],
		bead: "#ffffff",
		ladderOnly: true
	},
	{
		id: "century-diamond",
		name: "Diamond Ladder",
		emoji: "💎",
		colours: [
			"#ffffff",
			"#9fe8ff",
			"#7a5cff"
		],
		bead: "#ff9ff3",
		ladderOnly: true
	}
];
/**
* Christmas Spirit frames (docs/plans/xmas-spirit/PLAN.md): won for Christmas challenges in December 2026, never from a quest.
* Mirrored in xmas_frame_ids() in supabase/migrations/20261204071553_xmas_spirit.sql (a test checks they match).
*/
var XMAS_FRAMES = [
	{
		id: "xmas-candy",
		name: "Candy Cane",
		emoji: "🍭",
		colours: [
			"#ffffff",
			"#e8302f",
			"#8a1010"
		],
		bead: "#3fae49",
		ladderOnly: true
	},
	{
		id: "xmas-lights",
		name: "Christmas Lights",
		emoji: "🎄",
		colours: [
			"#7fe08a",
			"#1f8a3a",
			"#0b3d1a"
		],
		bead: "#ffd84a",
		ladderOnly: true
	},
	{
		id: "xmas-star",
		name: "Golden Star",
		emoji: "🌟",
		colours: [
			"#fff6b0",
			"#f2c21b",
			"#9a6a00"
		],
		bead: "#ff4a4a",
		ladderOnly: true
	}
];
/**
* Holiday quest frames (docs/plans/holiday-quests/PLAN.md), one per quest, never from a class quest. Mirrored in
* holiday_frame_ids() in supabase/migrations/20261206102927_holiday_quests.sql (a test checks they match).
*/
var HOLIDAY_FRAMES = [
	{
		id: "ny-fireworks",
		name: "Fireworks",
		emoji: "🎆",
		colours: [
			"#fff1a8",
			"#ff4fd8",
			"#3a1a8a"
		],
		bead: "#4fe3ff",
		ladderOnly: true
	},
	{
		id: "waitangi-flax",
		name: "Harakeke",
		emoji: "🌿",
		colours: [
			"#d9e8a0",
			"#5a8a2a",
			"#2a4a14"
		],
		bead: "#f2c14e",
		ladderOnly: true
	},
	{
		id: "easter-egg",
		name: "Easter Egg",
		emoji: "🐣",
		colours: [
			"#fff3b0",
			"#ff9fd0",
			"#7a5cff"
		],
		bead: "#7fe08a",
		ladderOnly: true
	},
	{
		id: "anzac-poppy",
		name: "Red Poppy",
		emoji: "🌺",
		colours: [
			"#ff8a80",
			"#c8102e",
			"#3a0a0a"
		],
		bead: "#1a1a1a",
		ladderOnly: true
	},
	{
		id: "kings-crown",
		name: "Royal Crown",
		emoji: "👑",
		colours: [
			"#fff2a8",
			"#e0b020",
			"#6a3aa0"
		],
		bead: "#e8302f",
		ladderOnly: true
	},
	{
		id: "matariki-stars",
		name: "Matariki Stars",
		emoji: "✨",
		colours: [
			"#eaf6ff",
			"#6aa8ff",
			"#0b1640"
		],
		bead: "#ffffff",
		ladderOnly: true
	},
	{
		id: "labour-tools",
		name: "Tool Belt",
		emoji: "🧰",
		colours: [
			"#ffd89a",
			"#c8782a",
			"#4a2a10"
		],
		bead: "#9aa4ad",
		ladderOnly: true
	}
];
/** Every frame a pupil can own and wear. */
var ALL_FRAMES = [
	...QUEST_FRAMES,
	...CENTURY_FRAMES,
	...XMAS_FRAMES,
	...HOLIDAY_FRAMES
];
var BY_ID = new Map(ALL_FRAMES.map((f) => [f.id, f]));
var questFrame = (id) => typeof id === "string" ? BY_ID.get(id) : void 0;
/** The frame a saved avatar is wearing, if any. */
var frameOf = (avatar) => avatar && typeof avatar === "object" ? questFrame(avatar.frame) : void 0;
//#endregion
//#region src/avatar/AvatarImage.tsx
var import_jsx_runtime = require_jsx_runtime();
var INK = "#1d1b3a";
/** Where a framed avatar sits inside its frame (in the frame's 100 × 100 box). */
var INSIDE = {
	x: 11,
	y: 11,
	width: 78,
	height: 78
};
/** The outer <svg>'s own attributes, or, inside a frame, just its place in the frame. */
function svgBox(size, label, nested) {
	if (nested) return INSIDE;
	return {
		className: "avatar",
		width: size,
		height: size,
		role: label ? "img" : void 0,
		"aria-label": label,
		"aria-hidden": label ? void 0 : true
	};
}
function star(cx, cy, r) {
	const points = Array.from({ length: 10 }, (_, i) => {
		const angle = Math.PI / 5 * i - Math.PI / 2;
		const radius = i % 2 === 0 ? r : r * .45;
		return `${(cx + radius * Math.cos(angle)).toFixed(1)},${(cy + radius * Math.sin(angle)).toFixed(1)}`;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
		points: points.join(" "),
		fill: "#ffcf4a",
		stroke: INK,
		strokeWidth: "1.2"
	});
}
function Head({ a }) {
	switch (a.kind) {
		case "bear": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "27",
				cy: "31",
				r: "11",
				fill: a.colour
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "73",
				cy: "31",
				r: "11",
				fill: a.colour
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "27",
				cy: "31",
				r: "5",
				fill: "rgba(0,0,0,0.18)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "73",
				cy: "31",
				r: "5",
				fill: "rgba(0,0,0,0.18)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "50",
				cy: "56",
				r: "29",
				fill: a.colour
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "50",
				cy: "67",
				rx: "13",
				ry: "10",
				fill: "rgba(255,255,255,0.45)"
			})
		] });
		case "cat": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M23 42 L27 13 L45 30 Z",
				fill: a.colour
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M77 42 L73 13 L55 30 Z",
				fill: a.colour
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "50",
				cy: "56",
				r: "29",
				fill: a.colour
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
				stroke: INK,
				strokeWidth: "1.5",
				strokeLinecap: "round",
				opacity: "0.5",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M22 62 L35 64 M22 69 L35 67 M78 62 L65 64 M78 69 L65 67" })
			})
		] });
		case "robot": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "16",
				y: "48",
				width: "8",
				height: "16",
				rx: "3",
				fill: INK,
				opacity: "0.6"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "76",
				y: "48",
				width: "8",
				height: "16",
				rx: "3",
				fill: INK,
				opacity: "0.6"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "22",
				y: "28",
				width: "56",
				height: "54",
				rx: "13",
				fill: a.colour
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "29",
				y: "44",
				width: "42",
				height: "20",
				rx: "8",
				fill: "rgba(255,255,255,0.35)"
			})
		] });
		case "alien": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
			cx: "50",
			cy: "57",
			rx: "31",
			ry: "27",
			fill: a.colour
		});
		default: return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "21",
				cy: "57",
				r: "7",
				fill: a.colour
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "79",
				cy: "57",
				r: "7",
				fill: a.colour
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "50",
				cy: "56",
				r: "29",
				fill: a.colour
			})
		] });
	}
}
function Eye({ type, x }) {
	const y = 54;
	switch (type) {
		case "happy":
		case "arc": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: `M${x - 5} 55 Q${x} 48 ${x + 5} 55`,
			stroke: INK,
			strokeWidth: "3",
			fill: "none",
			strokeLinecap: "round"
		});
		case "sleepy": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: `M${x - 5} ${y} Q${x} 58 ${x + 5} ${y}`,
			stroke: INK,
			strokeWidth: "3",
			fill: "none",
			strokeLinecap: "round"
		});
		case "star": return star(x, y, 6);
		default: return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: x,
			cy: y,
			r: "4.5",
			fill: INK
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: x + 1.5,
			cy: 52.5,
			r: "1.5",
			fill: "#fff"
		})] });
	}
}
function Mouth({ type }) {
	switch (type) {
		case "grin": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M38 64 Q50 80 62 64 Z",
			fill: INK
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M40.5 65 L59.5 65 L58 68 L42 68 Z",
			fill: "#fff"
		})] });
		case "open": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
			cx: "50",
			cy: "68",
			rx: "5",
			ry: "6",
			fill: INK
		});
		case "tongue": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
			cx: "53",
			cy: "71",
			rx: "4.5",
			ry: "4",
			fill: "#ff6f8a"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M40 66 Q50 75 60 66",
			stroke: INK,
			strokeWidth: "3.5",
			fill: "none",
			strokeLinecap: "round"
		})] });
		default: return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M40 66 Q50 75 60 66",
			stroke: INK,
			strokeWidth: "3.5",
			fill: "none",
			strokeLinecap: "round"
		});
	}
}
function Top({ a }) {
	const c = a.topColour;
	switch (a.top) {
		case "short":
		case "long": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M21 50 C21 28 35 20 50 20 C65 20 79 28 79 50 C72 40 62 35 50 35 C38 35 28 40 21 50 Z",
			fill: c
		});
		case "curly": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
			fill: c,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "27",
					cy: "40",
					r: "9"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "37",
					cy: "29",
					r: "10"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "50",
					cy: "25",
					r: "11"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "63",
					cy: "29",
					r: "10"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "73",
					cy: "40",
					r: "9"
				})
			]
		});
		case "cap": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M22 44 C22 24 36 17 50 17 C64 17 78 24 78 44 Z",
				fill: c
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M50 40 L90 42 Q92 47 86 48 L50 46 Z",
				fill: c
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M50 40 L90 42 Q92 47 86 48 L50 46 Z",
				fill: "rgba(0,0,0,0.2)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "50",
				cy: "18",
				r: "3",
				fill: "rgba(0,0,0,0.25)"
			})
		] });
		case "beanie": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M22 42 C22 22 36 15 50 15 C64 15 78 22 78 42 Z",
				fill: c
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "20",
				y: "35",
				width: "60",
				height: "11",
				rx: "5",
				fill: c
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "20",
				y: "35",
				width: "60",
				height: "11",
				rx: "5",
				fill: "rgba(0,0,0,0.18)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "50",
				cy: "13",
				r: "6.5",
				fill: "#fff"
			})
		] });
		case "crown": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M29 33 L29 15 L39.5 25 L50 11 L60.5 25 L71 15 L71 33 Z",
				fill: "#ffcf4a",
				stroke: "#c99400",
				strokeWidth: "1.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "50",
				cy: "27",
				r: "3.5",
				fill: c
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "37",
				cy: "29",
				r: "2.5",
				fill: c
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "63",
				cy: "29",
				r: "2.5",
				fill: c
			})
		] });
		case "bow": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M70 27 L57 18 L58 36 Z",
				fill: c
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M70 27 L83 18 L82 36 Z",
				fill: c
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "70",
				cy: "27",
				r: "4.5",
				fill: c
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "70",
				cy: "27",
				r: "4.5",
				fill: "rgba(0,0,0,0.2)"
			})
		] });
		case "antenna": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M50 30 L50 11",
			stroke: INK,
			strokeWidth: "3",
			strokeLinecap: "round"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "50",
			cy: "10",
			r: "5.5",
			fill: c
		})] });
		default: return null;
	}
}
function Extras({ a, layer }) {
	if (layer === "face") {
		if (a.extra === "blush") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
			fill: "#ff6f8a",
			opacity: "0.45",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "31",
				cy: "64",
				rx: "5",
				ry: "3.5"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ellipse", {
				cx: "69",
				cy: "64",
				rx: "5",
				ry: "3.5"
			})]
		});
		if (a.extra === "freckles") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
			fill: "#7a4a26",
			opacity: "0.55",
			children: [
				[30, 62],
				[34, 65],
				[28, 66],
				[70, 62],
				[66, 65],
				[72, 66]
			].map(([x, y]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: x,
				cy: y,
				r: "1.3"
			}, `${x}-${y}`))
		});
		return null;
	}
	if (a.extra === "glasses") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
		stroke: INK,
		strokeWidth: "2.5",
		fill: "rgba(255,255,255,0.15)",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "39",
				cy: "54",
				r: "8"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "61",
				cy: "54",
				r: "8"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M47 54 L53 54" })
		]
	});
	if (a.extra === "headphones") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M19 56 C19 20 81 20 81 56",
			stroke: INK,
			strokeWidth: "5",
			fill: "none"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "12",
			y: "47",
			width: "11",
			height: "19",
			rx: "4",
			fill: a.topColour,
			stroke: INK,
			strokeWidth: "2"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "77",
			y: "47",
			width: "11",
			height: "19",
			rx: "4",
			fill: a.topColour,
			stroke: INK,
			strokeWidth: "2"
		})
	] });
	return null;
}
/**
* An earned picture in its bronze, silver or gold ring. Until its painting lands (and if the painting fails to load) it is
* the game's emoji on a disc of the same metal.
*/
function EarnedPicture({ picture, size, label, nested = false }) {
	const id = (0, import_react.useId)();
	const r = nested ? 50 : 41;
	const at = nested ? 0 : 9;
	const wide = nested ? 100 : 82;
	const [light, main, dark] = TIER_COLOURS[picture.tier];
	const ring = paintedRing(picture.tier);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		...svgBox(size, label, nested),
		viewBox: "0 0 100 100",
		"data-pic": picture.id,
		"data-tier": picture.tier,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("defs", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
					id: `${id}-ring`,
					x1: "0",
					y1: "0",
					x2: "1",
					y2: "1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
							offset: "0",
							stopColor: light
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
							offset: "0.5",
							stopColor: main
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
							offset: "1",
							stopColor: dark
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("radialGradient", {
					id: `${id}-disc`,
					cx: "0.35",
					cy: "0.3",
					r: "0.9",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "0",
						stopColor: light
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "1",
						stopColor: main
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("clipPath", {
					id: `${id}-clip`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "50",
						cy: "50",
						r
					})
				})
			] }),
			!nested && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "50",
				cy: "50",
				r: "50",
				fill: `url(#${id}-ring)`
			}),
			!nested && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "50",
				cy: "50",
				r: "43",
				fill: dark
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "50",
				cy: "50",
				r,
				fill: `url(#${id}-disc)`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: "50",
				y: "52",
				fontSize: "46",
				textAnchor: "middle",
				dominantBaseline: "central",
				children: picture.emoji
			}),
			picture.backdrop && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("image", {
				href: picture.backdrop,
				x: at,
				y: at,
				width: wide,
				height: wide,
				preserveAspectRatio: "xMidYMid slice",
				clipPath: `url(#${id}-clip)`
			}),
			picture.art && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("image", {
				href: size <= 80 ? picture.artSmall ?? picture.art : picture.art,
				x: at,
				y: at,
				width: wide,
				height: wide,
				preserveAspectRatio: "xMidYMid slice",
				clipPath: `url(#${id}-clip)`
			}),
			!nested && size >= 120 && ring && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("image", {
				href: ring,
				x: "0",
				y: "0",
				width: "100",
				height: "100"
			})
		]
	});
}
/**
* A Quest Frame (docs/QUEST-REWARDS-PLAN.md, stage 4) around an avatar: the painting once it is painted, and until then (or
* if it fails to load) a ring drawn in the frame's colours with beads around it.
*/
function Framed({ frame, size, label, children }) {
	const id = (0, import_react.useId)();
	const [light, main, dark] = frame.colours;
	const painted = paintedFrame(frame.id);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const drawn = !painted || failed;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "avatar",
		width: size,
		height: size,
		viewBox: "0 0 100 100",
		role: label ? "img" : void 0,
		"aria-label": label,
		"aria-hidden": label ? void 0 : true,
		"data-frame": frame.id,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
				id: `${id}-frame`,
				x1: "0",
				y1: "0",
				x2: "1",
				y2: "1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "0",
						stopColor: light
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "0.5",
						stopColor: main
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
						offset: "1",
						stopColor: dark
					})
				]
			}) }),
			drawn && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "50",
					cy: "50",
					r: "50",
					fill: `url(#${id}-frame)`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: "50",
					cy: "50",
					r: "40",
					fill: dark
				}),
				Array.from({ length: 12 }, (_, i) => {
					const angle = Math.PI / 6 * i;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: 50 + 45 * Math.cos(angle),
						cy: 50 + 45 * Math.sin(angle),
						r: "2.4",
						fill: frame.bead,
						opacity: "0.9"
					}, i);
				})
			] }),
			children,
			painted && !failed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("image", {
				href: size <= 80 ? painted.artSmall : painted.art,
				x: "0",
				y: "0",
				width: "100",
				height: "100",
				onError: () => setFailed(true)
			})
		]
	});
}
/**
* Draws an avatar from its saved codes: the built avatar, or the earned picture the pupil is wearing (`pic`), in their
* Quest Frame if they wear one. An earned picture keeps its metal ring at small sizes, where a frame round it would be too
* busy; from 64 px (profile, dashboard, the frame picker) the frame replaces the ring.
*/
function AvatarImage(props) {
	const size = props.size ?? 96;
	const picture = pictureOf(props.avatar);
	const frame = frameOf(props.avatar);
	if (frame && (!picture || size >= 64)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Framed, {
		frame,
		size,
		label: props.label,
		children: picture ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EarnedPicture, {
			picture,
			size,
			nested: true
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BuiltAvatar, {
			avatar: props.avatar,
			size,
			nested: true
		})
	});
	if (picture) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EarnedPicture, {
		picture,
		size,
		label: props.label
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BuiltAvatar, { ...props });
}
function BuiltAvatar({ avatar, size = 96, label, nested = false }) {
	const a = normaliseAvatar(avatar);
	const clipId = (0, import_react.useId)();
	const layers = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		a.top === "long" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M19 50 C19 26 33 18 50 18 C67 18 81 26 81 50 L83 88 L17 88 Z",
			fill: a.topColour
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Head, { a }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Extras, {
			a,
			layer: "face"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
			type: a.eyes === "wink" ? "round" : a.eyes,
			x: 39
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
			type: a.eyes === "wink" ? "arc" : a.eyes,
			x: 61
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mouth, { type: a.mouth }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Top, { a }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Extras, {
			a,
			layer: "over"
		})
	] });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		...svgBox(size, label, nested),
		viewBox: "0 0 100 100",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("clipPath", {
			id: clipId,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "50",
				cy: "50",
				r: "50"
			})
		}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
			clipPath: `url(#${clipId})`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				width: "100",
				height: "100",
				fill: a.bg
			}), layers]
		})]
	});
}
//#endregion
export { randomAvatar as n, AvatarImage as t };

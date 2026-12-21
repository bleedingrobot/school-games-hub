const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./RunScreen-BlLfen-9.js","./rolldown-runtime-Bk_YeHJf.js","./react-DWkRC8Qv.js","./jsx-runtime-bWfWZBRE.js","./AchievementPop-DOZROv5k.js","./react-dom-C4ABt8b6.js","./registry-CrLE76EO.js","./supabase-DvvZNEBB.js","./classSettings-BdKcg3Cg.js","./profile-Cd519782.js","./teacher-CycJeEhG.js","./useSetting-BROqE9cY.js","./preload-helper-u78yZ8EC.js","./gameFunction-CDIvCaCG.js","./ladder-B3nY03dU.js","./focus-BKraHPbi.js","./ladder-DXE0-xb9.js","./seededRandom-BjQa-DaJ.js","./place-3nR5JgA_.js","./questionLog-BICzmRF_.js","./beanstalk-BHHGMMv-.js","./juniorClasses-Dg4bTUHZ.js","./slips-Bcb8RzFk.js","./help-yJkDNexp.js","./words-Cpi0qzrk.js","./bondMatch-YY4Ly5d2.js","./teacherData-CweowgRv.js","./mathsSwitch-5gxr6yXn.js","./circuit-BWwRrIRK.js","./road-C_TJxNQc.js","./classlive-pHSRIxCZ.js","./teacherData-BP7hMXl-.js","./diamond-BVVZYsyF.js","./config-Bqt0HubR.js","./teacherData-B0evN4Bc.js","./gems-DYn9c8Ny.js","./shortCache-aO8EVQRw.js","./engine-L9p6a3vm.js","./events-Cj9h1v1j.js","./hop-BKaTTk67.js","./words-iRxHyZAE.js","./config-g9syuZYi.js","./items-CN2UkQxX.js","./config-DwYxcrom.js","./words-Dtoh4tj-.js","./korora-CoCRy5em.js","./lizard-ByiGwKy0.js","./dayArc-D4VWiOnm.js","./sister-BibWA0FC.js","./multiplayer-YK1nK4Dy.js","./marble-BxTtwGLK.js","./unlimited-D6gB6xjU.js","./maths-66ldHmIk.js","./neonjump-B0r75DTd.js","./orderup-DCzipNqE.js","./serverQuestions-Cgvqi0_2.js","./mathsQuestion-DdVGBEsE.js","./untimed-BSX7JrLb.js","./parrot-C0nQcUrK.js","./swamphen-rc3U012-.js","./pigeon-DgdmUbW_.js","./words-DYsI2Yp7.js","./pipi-D23Pz7vQ.js","./teacherData-BaLvel9J.js","./robin-CEM3JCnN.js","./showdown--PNW_C8g.js","./stars-708Z1OY9.js","./teacherData-CsN3WQ2d.js","./teacherData-q5Ak8wmU.js","./levels--oYHrn-u.js","./toonflap-uRnMxyIR.js","./teacher-3-udw5T7.js","./trader-Buq9g9Ob.js","./tui-B0yrTmAk.js","./words-B3vrSnKA.js","./words-aBvqv1jx.js","./weka-DrmbI8Cz.js","./registry-nJkNcMrz.css","./audio-ZrG5zczU.js","./AchievementPop-DkIRA3sm.css","./config-DBsyBzjs.js","./index-BBKM3kX_.js","./PhoneKit-D21PSKR1.js","./PhoneKit-FPkEaG-j.css","./speech-B5eBjngU.js","./TrophyWonLine-D_vsJW0g.js","./trophies-BX24VIqB.js","./earnedPictures-C7kiZu_8.js","./weta-cheer-BoWFfH2S.js","./weta-cheer-DRuL3NqA.js","./takahe-cheer-CNqj4jct.js","./lizard-sit-Bh9Oz4ff.js","./robin-QeHVh126.js","./sparrow-sit-BW6d21dZ.js","./weta-cheer-D-JdlsG7.js","./weka-sit-A-d9N81O.js","./weka-sit-BD9gOtqy.js","./tui-cheer-DQZS7ma0.js","./weka-cheer-Ck5bn73h.js","./TrophyWonLine-BH0d3k0z.css","./music-FT9h0hzh.js","./GameMusic-D725CURl.js","./GameMusic-Cu5uMJ1k.css","./index-BLyhmGer.css","./kit-Bej5Vtz7.js","./keyLabels-CTismscV.js","./kit-CxIXvQIa.css","./questions-BQszDssL.js"])))=>i.map(i=>d[i]);
import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { t as __vitePreload } from "./preload-helper-u78yZ8EC.js";
import { i as focusNote } from "./focus-BKraHPbi.js";
import { r as plainSetup } from "./maths-66ldHmIk.js";
import { a as BRIDGE, b as SWEEPER, c as CRUMBLE, f as LEVEL, i as BOUNCE, l as DT, m as PLATFORM, n as BALL_RADIUS, o as BUMPER_RADIUS, r as BOOST, s as BUMPER_SPEED, t as AIR_STEER, v as STOP_BONUS_STEPS, x as TIMED, y as SURFACES } from "./config-DBsyBzjs.js";
import { a as flushRuns, c as loadServerBests, d as startRun, i as fetchMarbleSwitches, n as enqueueRun, o as loadBoard, r as fetchMarbleRunsLeft, s as loadGhost, t as answerQuestion } from "./marble-BxTtwGLK.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { t as MusicButton } from "./GameMusic-D725CURl.js";
import { n as fetchMyFocus } from "./focus-DrfIQcIq.js";
import { n as useAuth } from "./AuthContext-bSOSpC-1.js";
import { a as KeyBadge, o as useGameKeys } from "./kit-Bej5Vtz7.js";
import { E as hasUnlock, n as useCenturyDays, t as CenturyLock } from "./unlocks-BMuyowh_.js";
import { t as AvatarImage } from "./AvatarImage-CyRJFL-N.js";
//#region shared/marble/course.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* A course is data: one letter per tile for what it is, and one digit per tile for how high it is.
* `compileCourse` checks it and makes the lookup the engine uses.
*
* Tile letters
*   .  nothing (a gap, or off the edge): the marble falls
*   #  flat floor          i  ice (slippery)        m  mud (sticky)
*   >  <  ^  v  a slope going DOWN towards east, west, north (up the grid) or south.
*               Its digit is its HIGH edge; the low edge is one level lower.
*   =  a wall or rail the marble bounces off
*   b  a bumper (flat floor with a post in the middle)
*   j  a jump pad          c  a checkpoint (and pit stop)   s  the start (exactly one)
*   k  a 1-second question stop      h  a half-second question stop (maths; flat floor otherwise)
*   f  the finish (one or more)
*   e w n o  a conveyor belt pushing east, west, north (up the grid) or south
*   g  a geyser: steams, then throws the marble into the air, on a timer
*   t  a trapdoor: solid, then drops away, on a timer
*   q  a gate (a sweeping arm): open, then shut like a wall, on a timer. Gates and trapdoors in the same column share a timer.
*   p  a brake pad (sticky: slows the marble right down)
*   x  a crumbling tile: shakes when rolled on, falls away, comes back a few seconds later
*   R L U V  a boost strip launching the marble east, west, north (up the grid) or south
*   l d  a moving-platform lane over a gap (a rectangle of them): a platform slides along it and back, east-west (l) or north-south (d)
*   r  a turning bridge: a plus shape; the middle stays, the arms turn between east-west and north-south
*   y  a sweeper: a post (bounces like a bumper) with a bar going round that shoves the marble
*   A–H  a shortcut door. Shut it is a wall; open it is flat floor. Which are open is decided
*        before the run starts and never changes during it (this is how maths gates will work).
*/
var SLOPES = {
	">": "E",
	"<": "W",
	"^": "N",
	v: "S"
};
var KNOWN = new Set(".#im><^v=bjcsfABCDEFGHewnogtqkhpxRLUVldry".split(""));
function compileCourse(def) {
	const height = def.rows.length;
	const width = def.rows[0]?.length ?? 0;
	if (!height || !width) throw new Error(`${def.id}: empty course`);
	if (def.heights.length !== height) throw new Error(`${def.id}: heights need ${height} rows`);
	const tiles = [];
	let start = null;
	let floorMin = Infinity;
	let doorCount = 0;
	let finishes = 0;
	for (let y = 0; y < height; y++) {
		if (def.rows[y].length !== width || def.heights[y].length !== width) throw new Error(`${def.id}: row ${y} is not ${width} wide`);
		for (let x = 0; x < width; x++) {
			const ch = def.rows[y][x];
			if (!KNOWN.has(ch)) throw new Error(`${def.id}: unknown tile "${ch}" at ${x},${y}`);
			const lv = parseInt(def.heights[y][x], 36);
			if (Number.isNaN(lv)) throw new Error(`${def.id}: bad height at ${x},${y}`);
			const door = ch >= "A" && ch <= "H" ? ch.charCodeAt(0) - 65 : -1;
			if (door >= 0) doorCount = Math.max(doorCount, door + 1);
			if (ch === "s") {
				if (start) throw new Error(`${def.id}: more than one start`);
				start = {
					x: x + .5,
					y: y + .5
				};
			}
			if (ch === "f") finishes++;
			const surface = ch === "i" ? "ice" : ch === "m" ? "mud" : ch === "p" ? "brake" : "normal";
			const slope = SLOPES[ch] ?? null;
			if (ch !== "." && ch !== "=") floorMin = Math.min(floorMin, (slope ? lv - 1 : lv) * LEVEL);
			tiles.push({
				ch,
				level: lv,
				surface,
				slope,
				door
			});
		}
	}
	if (!start) throw new Error(`${def.id}: no start`);
	if (!finishes) throw new Error(`${def.id}: no finish`);
	const gates = def.gates ?? [];
	const tunnelAt = new Uint16Array(width * height);
	const doorsUsed = /* @__PURE__ */ new Set();
	gates.forEach((g, gi) => {
		if (g.tunnels.length < 2 || g.tunnels.length > 3) throw new Error(`${def.id}: gate ${gi} needs 2 or 3 tunnels`);
		g.tunnels.forEach((t, ti) => {
			if (t.door < 0 || t.door >= doorCount || doorsUsed.has(t.door)) throw new Error(`${def.id}: gate ${gi} tunnel ${ti} has a bad or shared door`);
			doorsUsed.add(t.door);
			for (const [x, y] of t.cells) {
				if (x < 0 || y < 0 || x >= width || y >= height) throw new Error(`${def.id}: gate ${gi} tunnel ${ti} is off the course`);
				tunnelAt[y * width + x] = gi * 8 + ti + 1;
			}
		});
	});
	const gems = def.gems ?? [];
	const gemList = [];
	gems.forEach((trail, ti) => {
		const size = trail.groups[0]?.spots.length ?? 0;
		if (!trail.groups.length || size < 2 || size > 3) throw new Error(`${def.id}: gem trail ${ti} needs groups of 2 or 3 gems`);
		trail.groups.forEach((group, gi) => {
			if (group.spots.length !== size) throw new Error(`${def.id}: gem trail ${ti} has groups of different sizes`);
			group.spots.forEach(([x, y], si) => {
				const at = tiles[Math.floor(y) * width + Math.floor(x)];
				if (x < 0 || y < 0 || x >= width || y >= height || !at || at.ch === "." || at.ch === "=" || at.door >= 0) throw new Error(`${def.id}: gem ${ti}.${gi}.${si} is not over a floor tile`);
				gemList.push({
					trail: ti,
					group: gi,
					spot: si,
					x,
					y
				});
			});
		});
	});
	if (gemList.length > 16) throw new Error(`${def.id}: more than 16 gems`);
	const pitAt = new Int16Array(width * height).fill(-1);
	let pitCount = 0;
	const pitValue = [];
	const pitKind = [];
	for (let i = 0; i < tiles.length; i++) {
		const kind = tiles[i].ch;
		if (!(kind in STOP_BONUS_STEPS) || pitAt[i] >= 0) continue;
		pitValue.push(STOP_BONUS_STEPS[kind]);
		pitKind.push(kind);
		const todo = [i];
		pitAt[i] = pitCount;
		while (todo.length) {
			const at = todo.pop();
			const x = at % width;
			const y = Math.floor(at / width);
			for (const [dx, dy] of [
				[1, 0],
				[-1, 0],
				[0, 1],
				[0, -1]
			]) {
				const nx = x + dx;
				const ny = y + dy;
				if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
				const ni = ny * width + nx;
				if (tiles[ni].ch === kind && pitAt[ni] < 0) {
					pitAt[ni] = pitCount;
					todo.push(ni);
				}
			}
		}
		pitCount++;
	}
	const ch = (x, y) => x < 0 || y < 0 || x >= width || y >= height ? "." : tiles[y * width + x].ch;
	const blockOf = (start, letter, seen) => {
		const out = [start];
		seen[start] = 1;
		for (let k = 0; k < out.length; k++) {
			const x = out[k] % width;
			const y = Math.floor(out[k] / width);
			for (const [dx, dy] of [
				[1, 0],
				[-1, 0],
				[0, 1],
				[0, -1]
			]) {
				if (ch(x + dx, y + dy) !== letter) continue;
				const ni = (y + dy) * width + x + dx;
				if (!seen[ni]) {
					seen[ni] = 1;
					out.push(ni);
				}
			}
		}
		return out;
	};
	const boxOf = (block) => {
		const xs = block.map((i) => i % width);
		const ys = block.map((i) => Math.floor(i / width));
		return {
			x0: Math.min(...xs),
			y0: Math.min(...ys),
			x1: Math.max(...xs),
			y1: Math.max(...ys)
		};
	};
	const laneAt = new Int16Array(width * height).fill(-1);
	const lanes = [];
	const seenLane = new Uint8Array(width * height);
	tiles.forEach((t, i) => {
		if (t.ch !== "l" && t.ch !== "d" || seenLane[i]) return;
		const block = blockOf(i, t.ch, seenLane);
		const { x0, y0, x1, y1 } = boxOf(block);
		const axis = t.ch === "l" ? "x" : "y";
		const len = axis === "x" ? x1 - x0 + 1 : y1 - y0 + 1;
		if (block.length !== (x1 - x0 + 1) * (y1 - y0 + 1) || len < PLATFORM.size + 1) throw new Error(`${def.id}: moving-platform lane at ${x0},${y0} must be a rectangle at least ${PLATFORM.size + 1} long`);
		if (block.some((j) => tiles[j].level !== t.level)) throw new Error(`${def.id}: moving-platform lane at ${x0},${y0} must be one height`);
		for (const j of block) laneAt[j] = lanes.length;
		lanes.push({
			axis,
			from: axis === "x" ? x0 : y0,
			len,
			across: axis === "x" ? [y0, y1 + 1] : [x0, x1 + 1],
			level: t.level,
			offset: (x0 * 53 + y0 * 29) % 97
		});
	});
	const bridgeRole = new Int8Array(width * height).fill(-1);
	const bridgeOffset = new Int32Array(width * height);
	const bridges = [];
	const seenBridge = new Uint8Array(width * height);
	tiles.forEach((t, i) => {
		if (t.ch !== "r" || seenBridge[i]) return;
		const block = blockOf(i, "r", seenBridge);
		const { x0, y0, x1, y1 } = boxOf(block);
		const size = x1 - x0 + 1;
		const bw = block.filter((j) => Math.floor(j / width) === y0).length;
		const arm = (size - bw) / 2;
		const plus = (x, y) => {
			const inX = x - x0 >= arm && x - x0 < arm + bw;
			const inY = y - y0 >= arm && y - y0 < arm + bw;
			return inX || inY;
		};
		let count = 0;
		for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (plus(x, y)) count++;
		if (y1 - y0 + 1 !== size || arm < 1 || !Number.isInteger(arm) || count !== block.length || block.some((j) => !plus(j % width, Math.floor(j / width)))) throw new Error(`${def.id}: turning bridge at ${x0},${y0} must be a plus shape`);
		const offset = (x0 * 53 + y0 * 29) % 131;
		for (const j of block) {
			const x = j % width - x0;
			const y = Math.floor(j / width) - y0;
			const midX = x >= arm && x < arm + bw;
			const midY = y >= arm && y < arm + bw;
			bridgeRole[j] = midX && midY ? 0 : midY ? 1 : 2;
			bridgeOffset[j] = offset;
		}
		bridges.push({
			x: x0,
			y: y0,
			arm,
			width: bw,
			level: t.level,
			offset
		});
	});
	const sweepers = [];
	tiles.forEach((t, i) => {
		const x = i % width;
		const y = Math.floor(i / width);
		if (t.ch === "y") sweepers.push({
			x: x + .5,
			y: y + .5,
			level: t.level,
			offset: (x * 53 + y * 29) % 160
		});
	});
	return {
		def,
		width,
		height,
		tiles,
		start,
		floorMin,
		doorCount,
		gates,
		gems,
		gemList,
		tunnelAt,
		pitAt,
		pitCount,
		pitValue,
		pitKind,
		laneAt,
		lanes,
		bridgeRole,
		bridgeOffset,
		bridges,
		sweepers
	};
}
var NZ_COURSE_DEFS = [
	{
		id: "boulder-beach",
		name: "Boulder Beach",
		rows: [
			"......................................................",
			".==================...................................",
			".=#####>>>########=...................................",
			".=#####>>>########=...................................",
			".=s####>>>########=...................................",
			".=#####>>>##b#####=...................................",
			".=#####>>>########=...................................",
			".============#####=...................................",
			"............=#####=...................................",
			"............=#####=...................................",
			"............=vvvvv=...................................",
			"............=vvvvv=...................................",
			"............=vvvvv=...................................",
			"............=ccccc=...................................",
			"............=ccccc=...................................",
			"............=#####=...................................",
			"............=#####=...................................",
			"............=###b#==========================..........",
			"............=#######mm#####A####>>>>#k#####=..........",
			"............=#######mm#####A####>>>>#k#####=..........",
			"............=#######mm======####>>>>#k#####=..........",
			"............=#######mm#####B####>>>>#k#####=..........",
			"............=#######mm#####B####>>>>#k#####=..........",
			"............==========================#####=..........",
			".....................................=#####=..........",
			".....................................=vvvvv=..........",
			".....................................=vvvvv=..........",
			".....................................=vvvvv=..........",
			".....................................=#####==========.",
			".....................................=#######h##>>ff=.",
			".....................................=#######h##>>ff=.",
			".....................................=#######h##>>ff=.",
			".....................................=#######h##>>ff=.",
			".....................................=#######h##>>ff=.",
			".....................................================.",
			"......................................................"
		],
		heights: [
			"000000000000000000000000000000000000000000000000000000",
			"000000000000000000000000000000000000000000000000000000",
			"00mmmmmmlkjjjjjjjj000000000000000000000000000000000000",
			"00mmmmmmlkjjjjjjjj000000000000000000000000000000000000",
			"00mmmmmmlkjjjjjjjj000000000000000000000000000000000000",
			"00mmmmmmlkjjjjjjjj000000000000000000000000000000000000",
			"00mmmmmmlkjjjjjjjj000000000000000000000000000000000000",
			"0000000000000jjjjj000000000000000000000000000000000000",
			"0000000000000jjjjj000000000000000000000000000000000000",
			"0000000000000jjjjj000000000000000000000000000000000000",
			"0000000000000jjjjj000000000000000000000000000000000000",
			"0000000000000iiiii000000000000000000000000000000000000",
			"0000000000000hhhhh000000000000000000000000000000000000",
			"0000000000000ggggg000000000000000000000000000000000000",
			"0000000000000ggggg000000000000000000000000000000000000",
			"0000000000000ggggg000000000000000000000000000000000000",
			"0000000000000ggggg000000000000000000000000000000000000",
			"0000000000000ggggg000000000000000000000000000000000000",
			"0000000000000ggggggggggggggggggggfedccccccc00000000000",
			"0000000000000ggggggggggggggggggggfedccccccc00000000000",
			"0000000000000ggggggggg000000gggggfedccccccc00000000000",
			"0000000000000ggggggggggggggggggggfedccccccc00000000000",
			"0000000000000ggggggggggggggggggggfedccccccc00000000000",
			"00000000000000000000000000000000000000ccccc00000000000",
			"00000000000000000000000000000000000000ccccc00000000000",
			"00000000000000000000000000000000000000ccccc00000000000",
			"00000000000000000000000000000000000000bbbbb00000000000",
			"00000000000000000000000000000000000000aaaaa00000000000",
			"000000000000000000000000000000000000009999900000000000",
			"000000000000000000000000000000000000009999999999987700",
			"000000000000000000000000000000000000009999999999987700",
			"000000000000000000000000000000000000009999999999987700",
			"000000000000000000000000000000000000009999999999987700",
			"000000000000000000000000000000000000009999999999987700",
			"000000000000000000000000000000000000000000000000000000",
			"000000000000000000000000000000000000000000000000000000"
		],
		route: [
			[4.5, 4.5],
			[6.5, 4.5],
			[7.5, 4.5],
			[8.5, 4.5],
			[9.5, 4.5],
			[12.5, 4.5],
			[14.5, 4.5],
			[15.5, 4.5],
			[15.5, 9.5],
			[15.5, 10.5],
			[15.5, 11.5],
			[15.5, 12.5],
			[15.5, 14.5],
			[15.5, 17.5],
			[15.5, 19.5],
			[15.5, 20.5],
			[18.5, 20.5],
			[21.5, 20.5],
			[30.5, 20.5],
			[31.5, 20.5],
			[32.5, 20.5],
			[33.5, 20.5],
			[34.5, 20.5],
			[35.5, 20.5],
			[38.5, 20.5],
			[39.5, 20.5],
			[40.5, 20.5],
			[40.5, 24.5],
			[40.5, 25.5],
			[40.5, 26.5],
			[40.5, 27.5],
			[40.5, 30.5],
			[40.5, 31.5],
			[45.5, 31.5],
			[47.5, 31.5],
			[48.5, 31.5],
			[49.5, 31.5],
			[51.5, 31.5]
		],
		medals: {
			gold: 22,
			silver: 37,
			bronze: 77,
			goldMaths: 18
		},
		hardSeconds: 44,
		gates: [{
			sign: [19, 20],
			after: 18,
			tunnels: [{
				door: 0,
				cells: [
					[22, 18],
					[22, 19],
					[23, 18],
					[23, 19],
					[24, 18],
					[24, 19],
					[25, 18],
					[25, 19],
					[26, 18],
					[26, 19]
				],
				route: [
					[22.5, 19],
					[24.5, 19],
					[26.5, 19],
					[27.5, 19]
				],
				dead: [
					[22.5, 19],
					[24.5, 19],
					[26.5, 19],
					[24.5, 19],
					[22.5, 19]
				]
			}, {
				door: 1,
				cells: [
					[22, 21],
					[22, 22],
					[23, 21],
					[23, 22],
					[24, 21],
					[24, 22],
					[25, 21],
					[25, 22],
					[26, 21],
					[26, 22]
				],
				route: [
					[22.5, 22],
					[24.5, 22],
					[26.5, 22],
					[27.5, 22]
				],
				dead: [
					[22.5, 22],
					[24.5, 22],
					[26.5, 22],
					[24.5, 22],
					[22.5, 22]
				]
			}]
		}]
	},
	{
		id: "crown-range",
		name: "Crown Range Zig-Zag",
		rows: [
			"................................................",
			"...=========================....................",
			"...=##############>>#######=....................",
			"...=#######b######>>#######=....................",
			"...=s#############>>#######=....................",
			"...=###########b##>>#######=....................",
			"...=##############>>#######=....................",
			".=====================#####=....................",
			".=#####<<###B#####mm#######=....................",
			".=#####<<###B#####mm#######=....................",
			".=#####<<###======mm#######=....................",
			".=#####<<###A#####mm#######=....................",
			".=#####<<###A#####mm#######=....................",
			".=#####=====================....................",
			".=#######k#######>>cc#####=.....................",
			".=#######k####b##>>cc#####=.....................",
			".=#######k#######>>cc#####=.....................",
			".=#######kb######>>cc#####=.....................",
			".=#######k#######>>cc#####=.....................",
			".====================#####=====================.",
			"....................=#######mm#####C###>>#####=.",
			"....................=#######mm#####C###>>#####=.",
			"....................=#######mm======###>>#####=.",
			"....................=#######mm#####D###>>#####=.",
			"....................=#######mm#####D###>>#####=.",
			"....................=====================#####=.",
			".....................=#######<<####h##########=.",
			".....................=#######<<##b#h##########=.",
			".....................=#######<<####h##########=.",
			".....................=#######<<####h#b########=.",
			".....................=#######<<####h##########=.",
			".=====================#####====================.",
			".=#####<<###F#####mm#######=....................",
			".=#####<<###F#####mm#######=....................",
			".=#####<<###======mm#######=....................",
			".=#####<<###E#####mm#######=....................",
			".=#####<<###E#####mm#######=....................",
			".=kkkkk=====================....................",
			".=###########>>fff=.............................",
			".=###########>>fff=.............................",
			".=###########>>fff=.............................",
			".=###########>>fff=.............................",
			".=###########>>fff=.............................",
			".==================.............................",
			"................................................"
		],
		heights: [
			"000000000000000000000000000000000000000000000000",
			"000000000000000000000000000000000000000000000000",
			"0000ooooooooooooooonmmmmmmm000000000000000000000",
			"0000ooooooooooooooonmmmmmmm000000000000000000000",
			"0000ooooooooooooooonmmmmmmm000000000000000000000",
			"0000ooooooooooooooonmmmmmmm000000000000000000000",
			"0000ooooooooooooooonmmmmmmm000000000000000000000",
			"0000000000000000000000mmmmm000000000000000000000",
			"00kkkkklmmmmmmmmmmmmmmmmmmm000000000000000000000",
			"00kkkkklmmmmmmmmmmmmmmmmmmm000000000000000000000",
			"00kkkkklmmmm000000mmmmmmmmm000000000000000000000",
			"00kkkkklmmmmmmmmmmmmmmmmmmm000000000000000000000",
			"00kkkkklmmmmmmmmmmmmmmmmmmm000000000000000000000",
			"00kkkkk00000000000000000000000000000000000000000",
			"00kkkkkkkkkkkkkkkkjiiiiiii0000000000000000000000",
			"00kkkkkkkkkkkkkkkkjiiiiiii0000000000000000000000",
			"00kkkkkkkkkkkkkkkkjiiiiiii0000000000000000000000",
			"00kkkkkkkkkkkkkkkkjiiiiiii0000000000000000000000",
			"00kkkkkkkkkkkkkkkkjiiiiiii0000000000000000000000",
			"000000000000000000000iiiii0000000000000000000000",
			"000000000000000000000iiiiiiiiiiiiiiiiiiihggggg00",
			"000000000000000000000iiiiiiiiiiiiiiiiiiihggggg00",
			"000000000000000000000iiiiiiiii000000iiiihggggg00",
			"000000000000000000000iiiiiiiiiiiiiiiiiiihggggg00",
			"000000000000000000000iiiiiiiiiiiiiiiiiiihggggg00",
			"00000000000000000000000000000000000000000ggggg00",
			"0000000000000000000000eeeeeeefgggggggggggggggg00",
			"0000000000000000000000eeeeeeefgggggggggggggggg00",
			"0000000000000000000000eeeeeeefgggggggggggggggg00",
			"0000000000000000000000eeeeeeefgggggggggggggggg00",
			"0000000000000000000000eeeeeeefgggggggggggggggg00",
			"0000000000000000000000eeeee000000000000000000000",
			"00cccccdeeeeeeeeeeeeeeeeeee000000000000000000000",
			"00cccccdeeeeeeeeeeeeeeeeeee000000000000000000000",
			"00cccccdeeee000000eeeeeeeee000000000000000000000",
			"00cccccdeeeeeeeeeeeeeeeeeee000000000000000000000",
			"00cccccdeeeeeeeeeeeeeeeeeee000000000000000000000",
			"00ccccc00000000000000000000000000000000000000000",
			"00ccccccccccccbaaa000000000000000000000000000000",
			"00ccccccccccccbaaa000000000000000000000000000000",
			"00ccccccccccccbaaa000000000000000000000000000000",
			"00ccccccccccccbaaa000000000000000000000000000000",
			"00ccccccccccccbaaa000000000000000000000000000000",
			"000000000000000000000000000000000000000000000000",
			"000000000000000000000000000000000000000000000000"
		],
		route: [
			[6.5, 4.5],
			[7.5, 4.5],
			[10.5, 4.5],
			[13.5, 4.5],
			[16.5, 4.5],
			[17.5, 4.5],
			[18.5, 4.5],
			[19.5, 4.5],
			[22.5, 4.5],
			[23.5, 4.5],
			[24.5, 4.5],
			[24.5, 9.5],
			[24.5, 10.5],
			[21.5, 10.5],
			[18.5, 10.5],
			[9.5, 10.5],
			[9.5, 10.5],
			[8.5, 10.5],
			[7.5, 10.5],
			[5.5, 10.5],
			[4.5, 10.5],
			[4.5, 15.5],
			[4.5, 16.5],
			[9.5, 16.5],
			[12.5, 16.5],
			[15.5, 16.5],
			[16.5, 16.5],
			[17.5, 16.5],
			[18.5, 16.5],
			[20.5, 16.5],
			[22.5, 16.5],
			[23.5, 16.5],
			[23.5, 21.5],
			[23.5, 22.5],
			[26.5, 22.5],
			[29.5, 22.5],
			[38.5, 22.5],
			[38.5, 22.5],
			[39.5, 22.5],
			[40.5, 22.5],
			[42.5, 22.5],
			[43.5, 22.5],
			[43.5, 27.5],
			[43.5, 28.5],
			[38.5, 28.5],
			[35.5, 28.5],
			[32.5, 28.5],
			[31.5, 28.5],
			[30.5, 28.5],
			[29.5, 28.5],
			[26.5, 28.5],
			[25.5, 28.5],
			[24.5, 28.5],
			[24.5, 33.5],
			[24.5, 34.5],
			[21.5, 34.5],
			[18.5, 34.5],
			[9.5, 34.5],
			[9.5, 34.5],
			[8.5, 34.5],
			[7.5, 34.5],
			[5.5, 34.5],
			[4.5, 34.5],
			[4.5, 39.5],
			[4.5, 40.5],
			[9.5, 40.5],
			[12.5, 40.5],
			[13.5, 40.5],
			[14.5, 40.5],
			[17.5, 40.5]
		],
		medals: {
			gold: 52,
			silver: 88,
			bronze: 182,
			goldMaths: 47
		},
		hardSeconds: 104,
		gates: [
			{
				sign: [20, 10],
				after: 15,
				tunnels: [{
					door: 0,
					cells: [
						[17, 12],
						[17, 11],
						[16, 12],
						[16, 11],
						[15, 12],
						[15, 11],
						[14, 12],
						[14, 11],
						[13, 12],
						[13, 11]
					],
					route: [
						[17.5, 12],
						[15.5, 12],
						[13.5, 12],
						[12.5, 12]
					],
					dead: [
						[17.5, 12],
						[15.5, 12],
						[13.5, 12],
						[15.5, 12],
						[17.5, 12]
					]
				}, {
					door: 1,
					cells: [
						[17, 9],
						[17, 8],
						[16, 9],
						[16, 8],
						[15, 9],
						[15, 8],
						[14, 9],
						[14, 8],
						[13, 9],
						[13, 8]
					],
					route: [
						[17.5, 9],
						[15.5, 9],
						[13.5, 9],
						[12.5, 9]
					],
					dead: [
						[17.5, 9],
						[15.5, 9],
						[13.5, 9],
						[15.5, 9],
						[17.5, 9]
					]
				}]
			},
			{
				sign: [27, 22],
				after: 36,
				tunnels: [{
					door: 2,
					cells: [
						[30, 20],
						[30, 21],
						[31, 20],
						[31, 21],
						[32, 20],
						[32, 21],
						[33, 20],
						[33, 21],
						[34, 20],
						[34, 21]
					],
					route: [
						[30.5, 21],
						[32.5, 21],
						[34.5, 21],
						[35.5, 21]
					],
					dead: [
						[30.5, 21],
						[32.5, 21],
						[34.5, 21],
						[32.5, 21],
						[30.5, 21]
					]
				}, {
					door: 3,
					cells: [
						[30, 23],
						[30, 24],
						[31, 23],
						[31, 24],
						[32, 23],
						[32, 24],
						[33, 23],
						[33, 24],
						[34, 23],
						[34, 24]
					],
					route: [
						[30.5, 24],
						[32.5, 24],
						[34.5, 24],
						[35.5, 24]
					],
					dead: [
						[30.5, 24],
						[32.5, 24],
						[34.5, 24],
						[32.5, 24],
						[30.5, 24]
					]
				}]
			},
			{
				sign: [20, 34],
				after: 57,
				tunnels: [{
					door: 4,
					cells: [
						[17, 36],
						[17, 35],
						[16, 36],
						[16, 35],
						[15, 36],
						[15, 35],
						[14, 36],
						[14, 35],
						[13, 36],
						[13, 35]
					],
					route: [
						[17.5, 36],
						[15.5, 36],
						[13.5, 36],
						[12.5, 36]
					],
					dead: [
						[17.5, 36],
						[15.5, 36],
						[13.5, 36],
						[15.5, 36],
						[17.5, 36]
					]
				}, {
					door: 5,
					cells: [
						[17, 33],
						[17, 32],
						[16, 33],
						[16, 32],
						[15, 33],
						[15, 32],
						[14, 33],
						[14, 32],
						[13, 33],
						[13, 32]
					],
					route: [
						[17.5, 33],
						[15.5, 33],
						[13.5, 33],
						[12.5, 33]
					],
					dead: [
						[17.5, 33],
						[15.5, 33],
						[13.5, 33],
						[15.5, 33],
						[17.5, 33]
					]
				}]
			}
		]
	},
	{
		id: "geyser-valley",
		name: "Geyser Valley",
		rows: [
			".........................................................................",
			".===============================.........................................",
			".=#####>>mmm##g######>>cc######=.........................................",
			".=#####>>mmm##g######>>cc######=.........................................",
			".=s####>>mmm##g######>>cc######=.........................................",
			".=#####>>mmm##g######>>cc######=.........................................",
			".=#####>>mmm##g######>>cc######=.........................................",
			".=========================#####=.........................................",
			".........................=vvvvv=.........................................",
			".........................=vvvvv=.........................................",
			".........................=kkkkk=.........................................",
			".........................=#####=.........................................",
			".........................==ggg==.........................................",
			".........................=#####=.........................................",
			".........................=#####=.....................=============.......",
			".........................=#####=.....................=#mm#####C##=.......",
			".........................=#####=======================#mm#####C##=======.",
			".........................=#######mm#####A##mh>>>#######mm======###>>fff=.",
			".........................=#######mm#####A##mh>>>#######mm#####D###>>fff=.",
			".........................=#######mm======##mh>>>g######mm#####D###>>fff=.",
			".........................=#######mm#####B##mh>>>#######mm======###>>fff=.",
			".........................=#######mm#####B##mh>>>#######mm#####E###>>fff=.",
			".........................=============================#mm#####E##=======.",
			".....................................................=#mm======##=.......",
			".....................................................=====....====.......",
			"........................................................................."
		],
		heights: [
			"0000000000000000000000000000000000000000000000000000000000000000000000000",
			"0000000000000000000000000000000000000000000000000000000000000000000000000",
			"00ggggggfeeeeeeeeeeeeedcccccccc000000000000000000000000000000000000000000",
			"00ggggggfeeeeeeeeeeeeedcccccccc000000000000000000000000000000000000000000",
			"00ggggggfeeeeeeeeeeeeedcccccccc000000000000000000000000000000000000000000",
			"00ggggggfeeeeeeeeeeeeedcccccccc000000000000000000000000000000000000000000",
			"00ggggggfeeeeeeeeeeeeedcccccccc000000000000000000000000000000000000000000",
			"00000000000000000000000000ccccc000000000000000000000000000000000000000000",
			"00000000000000000000000000ccccc000000000000000000000000000000000000000000",
			"00000000000000000000000000bbbbb000000000000000000000000000000000000000000",
			"00000000000000000000000000aaaaa000000000000000000000000000000000000000000",
			"00000000000000000000000000aaaaa000000000000000000000000000000000000000000",
			"000000000000000000000000000aaa0000000000000000000000000000000000000000000",
			"00000000000000000000000000aaaaa000000000000000000000000000000000000000000",
			"00000000000000000000000000aaaaa000000000000000000000000000000000000000000",
			"00000000000000000000000000aaaaa000000000000000000000007777777777700000000",
			"00000000000000000000000000aaaaa000000000000000000000007777777777700000000",
			"00000000000000000000000000aaaaaaaaaaaaaaaaaaaa987777777770000007777655500",
			"00000000000000000000000000aaaaaaaaaaaaaaaaaaaa987777777777777777777655500",
			"00000000000000000000000000aaaaaaaaa000000aaaaa987777777777777777777655500",
			"00000000000000000000000000aaaaaaaaaaaaaaaaaaaa987777777770000007777655500",
			"00000000000000000000000000aaaaaaaaaaaaaaaaaaaa987777777777777777777655500",
			"0000000000000000000000000000000000000000000000000000007777777777700000000",
			"0000000000000000000000000000000000000000000000000000007770000007700000000",
			"0000000000000000000000000000000000000000000000000000000000000000000000000",
			"0000000000000000000000000000000000000000000000000000000000000000000000000"
		],
		route: [
			[4.5, 4.5],
			[6.5, 4.5],
			[7.5, 4.5],
			[8.5, 4.5],
			[11.5, 4.5],
			[13.5, 4.5],
			[14.5, 4.5],
			[17.5, 4.5],
			[20.5, 4.5],
			[21.5, 4.5],
			[22.5, 4.5],
			[24.5, 4.5],
			[27.5, 4.5],
			[28.5, 4.5],
			[28.5, 7.5],
			[28.5, 8.5],
			[28.5, 9.5],
			[28.5, 11.5],
			[28.5, 12.5],
			[28.5, 15.5],
			[28.5, 18.5],
			[28.5, 19.5],
			[31.5, 19.5],
			[34.5, 19.5],
			[43.5, 19.5],
			[44.5, 19.5],
			[45.5, 19.5],
			[46.5, 19.5],
			[47.5, 19.5],
			[49.5, 19.5],
			[52.5, 19.5],
			[53.5, 19.5],
			[56.5, 19.5],
			[65.5, 19.5],
			[65.5, 19.5],
			[66.5, 19.5],
			[67.5, 19.5],
			[70.5, 19.5]
		],
		medals: {
			gold: 28,
			silver: 48,
			bronze: 98,
			goldMaths: 24
		},
		hardSeconds: 56,
		gates: [{
			sign: [32, 19],
			after: 24,
			tunnels: [{
				door: 0,
				cells: [
					[35, 17],
					[35, 18],
					[36, 17],
					[36, 18],
					[37, 17],
					[37, 18],
					[38, 17],
					[38, 18],
					[39, 17],
					[39, 18]
				],
				route: [
					[35.5, 18],
					[37.5, 18],
					[39.5, 18],
					[40.5, 18]
				],
				dead: [
					[35.5, 18],
					[37.5, 18],
					[39.5, 18],
					[37.5, 18],
					[35.5, 18]
				]
			}, {
				door: 1,
				cells: [
					[35, 20],
					[35, 21],
					[36, 20],
					[36, 21],
					[37, 20],
					[37, 21],
					[38, 20],
					[38, 21],
					[39, 20],
					[39, 21]
				],
				route: [
					[35.5, 21],
					[37.5, 21],
					[39.5, 21],
					[40.5, 21]
				],
				dead: [
					[35.5, 21],
					[37.5, 21],
					[39.5, 21],
					[37.5, 21],
					[35.5, 21]
				]
			}]
		}, {
			sign: [54, 19],
			after: 33,
			tunnels: [
				{
					door: 2,
					cells: [
						[57, 15],
						[57, 16],
						[58, 15],
						[58, 16],
						[59, 15],
						[59, 16],
						[60, 15],
						[60, 16],
						[61, 15],
						[61, 16]
					],
					route: [
						[57.5, 16],
						[59.5, 16],
						[61.5, 16],
						[62.5, 16]
					],
					dead: [
						[57.5, 16],
						[59.5, 16],
						[61.5, 16],
						[59.5, 16],
						[57.5, 16]
					]
				},
				{
					door: 3,
					cells: [
						[57, 18],
						[57, 19],
						[58, 18],
						[58, 19],
						[59, 18],
						[59, 19],
						[60, 18],
						[60, 19],
						[61, 18],
						[61, 19]
					],
					route: [
						[57.5, 19],
						[59.5, 19],
						[61.5, 19],
						[62.5, 19]
					],
					dead: [
						[57.5, 19],
						[59.5, 19],
						[61.5, 19],
						[59.5, 19],
						[57.5, 19]
					]
				},
				{
					door: 4,
					cells: [
						[57, 21],
						[57, 22],
						[58, 21],
						[58, 22],
						[59, 21],
						[59, 22],
						[60, 21],
						[60, 22],
						[61, 21],
						[61, 22]
					],
					route: [
						[57.5, 22],
						[59.5, 22],
						[61.5, 22],
						[62.5, 22]
					],
					dead: [
						[57.5, 22],
						[59.5, 22],
						[61.5, 22],
						[59.5, 22],
						[57.5, 22]
					]
				}
			]
		}]
	},
	{
		id: "glacier-run",
		name: "Glacier Run",
		rows: [
			".........................................................",
			".==========================..............................",
			".=iiiiiiiii>>>kiiij.i#####=..............................",
			".=iiiiiiiii>>>kiiij.i#####=..............................",
			".=siiiiiiii>>>kiiij.i#####=..............................",
			".=iiiiiiiii>>>kiiij.i#####=..............................",
			".=iiiiiiiii>>>kiiij.i#####=..............................",
			".====================iiiii=..............................",
			"....................=#####=..............................",
			"....................=mmmmm=..............................",
			"....................=mmmmm=..............................",
			"....................=##=##=..............................",
			"....................=##=##=..............................",
			"....................=##=##=..............................",
			"....................=##=##=..............................",
			"....................=##=##=..............................",
			"....................=AA=BB=..............................",
			"....................=#####=..............................",
			"....................=#####=..............................",
			"....................=iiiii=..............................",
			"....................=vvvvv=..............................",
			"....................=vvvvv=..............................",
			"....................=vvvvv=..............................",
			"....................=iiiii=..............................",
			"....................=iiiii=..............................",
			"....................=iiiii=..............................",
			"....................=ccccc=..............................",
			"....................=ccccc=..............................",
			"....................=iiiii=..............................",
			"....................=iiiii=..............................",
			"....................=jjjjj=....=============.............",
			"....................=.....=....=#mm#####C##=.............",
			"....................=iiiii======#mm#####C##=============.",
			"....................=#####iii>>m#mm======##mm>>mmmmmmff=.",
			"....................=#####iii>>m#mm#####D##mm>>mmmmmmff=.",
			"....................=#####iii>>m#mm#####D##mm>>mmmmmmff=.",
			"....................=#####iii>>m#mm======##mm>>mmmmbmff=.",
			"....................=#####iii>>m#mm#####E##mm>>mmmmmmff=.",
			"....................============#mm#####E##=============.",
			"...............................=#mm======##=.............",
			"...............................=====....====.............",
			"........................................................."
		],
		heights: [
			"000000000000000000000000000000000000000000000000000000000",
			"000000000000000000000000000000000000000000000000000000000",
			"00qqqqqqqqqqponnnnn0nnnnnn0000000000000000000000000000000",
			"00qqqqqqqqqqponnnnn0nnnnnn0000000000000000000000000000000",
			"00qqqqqqqqqqponnnnn0nnnnnn0000000000000000000000000000000",
			"00qqqqqqqqqqponnnnn0nnnnnn0000000000000000000000000000000",
			"00qqqqqqqqqqponnnnn0nnnnnn0000000000000000000000000000000",
			"000000000000000000000nnnnn0000000000000000000000000000000",
			"000000000000000000000nnnnn0000000000000000000000000000000",
			"000000000000000000000nnnnn0000000000000000000000000000000",
			"000000000000000000000nnnnn0000000000000000000000000000000",
			"000000000000000000000nn0nn0000000000000000000000000000000",
			"000000000000000000000nn0nn0000000000000000000000000000000",
			"000000000000000000000nn0nn0000000000000000000000000000000",
			"000000000000000000000nn0nn0000000000000000000000000000000",
			"000000000000000000000nn0nn0000000000000000000000000000000",
			"000000000000000000000nn0nn0000000000000000000000000000000",
			"000000000000000000000nnnnn0000000000000000000000000000000",
			"000000000000000000000nnnnn0000000000000000000000000000000",
			"000000000000000000000nnnnn0000000000000000000000000000000",
			"000000000000000000000nnnnn0000000000000000000000000000000",
			"000000000000000000000mmmmm0000000000000000000000000000000",
			"000000000000000000000lllll0000000000000000000000000000000",
			"000000000000000000000kkkkk0000000000000000000000000000000",
			"000000000000000000000kkkkk0000000000000000000000000000000",
			"000000000000000000000kkkkk0000000000000000000000000000000",
			"000000000000000000000kkkkk0000000000000000000000000000000",
			"000000000000000000000kkkkk0000000000000000000000000000000",
			"000000000000000000000kkkkk0000000000000000000000000000000",
			"000000000000000000000kkkkk0000000000000000000000000000000",
			"000000000000000000000kkkkk0000000000000000000000000000000",
			"00000000000000000000000000000000iiiiiiiiiii00000000000000",
			"000000000000000000000kkkkk000000iiiiiiiiiii00000000000000",
			"000000000000000000000kkkkkkkkkjiiii000000iiiiihgggggggg00",
			"000000000000000000000kkkkkkkkkjiiiiiiiiiiiiiiihgggggggg00",
			"000000000000000000000kkkkkkkkkjiiiiiiiiiiiiiiihgggggggg00",
			"000000000000000000000kkkkkkkkkjiiii000000iiiiihgggggggg00",
			"000000000000000000000kkkkkkkkkjiiiiiiiiiiiiiiihgggggggg00",
			"00000000000000000000000000000000iiiiiiiiiii00000000000000",
			"00000000000000000000000000000000iii000000ii00000000000000",
			"000000000000000000000000000000000000000000000000000000000",
			"000000000000000000000000000000000000000000000000000000000"
		],
		route: [
			[4.5, 4.5],
			[6.5, 4.5],
			[9.5, 4.5],
			[10.5, 4.5],
			[11.5, 4.5],
			[12.5, 4.5],
			[13.5, 4.5],
			[16.5, 4.5],
			[17.5, 4.5],
			[18.5, 4.5],
			[19.5, 4.5],
			[22.5, 4.5],
			[23.5, 4.5],
			[23.5, 7.5],
			[23.5, 10.5],
			[23.5, 19.5],
			[23.5, 19.5],
			[23.5, 20.5],
			[23.5, 21.5],
			[23.5, 22.5],
			[23.5, 25.5],
			[23.5, 27.5],
			[23.5, 29.5],
			[23.5, 30.5],
			[23.5, 31.5],
			[23.5, 34.5],
			[23.5, 35.5],
			[28.5, 35.5],
			[29.5, 35.5],
			[30.5, 35.5],
			[31.5, 35.5],
			[34.5, 35.5],
			[43.5, 35.5],
			[44.5, 35.5],
			[45.5, 35.5],
			[46.5, 35.5],
			[49.5, 35.5],
			[52.5, 35.5],
			[54.5, 35.5]
		],
		medals: {
			gold: 27,
			silver: 45,
			bronze: 91,
			goldMaths: 23
		},
		hardSeconds: 54,
		gates: [{
			sign: [23, 8],
			after: 15,
			tunnels: [{
				door: 0,
				cells: [
					[21, 11],
					[22, 11],
					[21, 12],
					[22, 12],
					[21, 13],
					[22, 13],
					[21, 14],
					[22, 14],
					[21, 15],
					[22, 15]
				],
				route: [
					[22, 11.5],
					[22, 13.5],
					[22, 15.5],
					[22, 16.5]
				],
				dead: [
					[22, 11.5],
					[22, 13.5],
					[22, 15.5],
					[22, 13.5],
					[22, 11.5]
				]
			}, {
				door: 1,
				cells: [
					[24, 11],
					[25, 11],
					[24, 12],
					[25, 12],
					[24, 13],
					[25, 13],
					[24, 14],
					[25, 14],
					[24, 15],
					[25, 15]
				],
				route: [
					[25, 11.5],
					[25, 13.5],
					[25, 15.5],
					[25, 16.5]
				],
				dead: [
					[25, 11.5],
					[25, 13.5],
					[25, 15.5],
					[25, 13.5],
					[25, 11.5]
				]
			}]
		}, {
			sign: [32, 35],
			after: 32,
			tunnels: [
				{
					door: 2,
					cells: [
						[35, 31],
						[35, 32],
						[36, 31],
						[36, 32],
						[37, 31],
						[37, 32],
						[38, 31],
						[38, 32],
						[39, 31],
						[39, 32]
					],
					route: [
						[35.5, 32],
						[37.5, 32],
						[39.5, 32],
						[40.5, 32]
					],
					dead: [
						[35.5, 32],
						[37.5, 32],
						[39.5, 32],
						[37.5, 32],
						[35.5, 32]
					]
				},
				{
					door: 3,
					cells: [
						[35, 34],
						[35, 35],
						[36, 34],
						[36, 35],
						[37, 34],
						[37, 35],
						[38, 34],
						[38, 35],
						[39, 34],
						[39, 35]
					],
					route: [
						[35.5, 35],
						[37.5, 35],
						[39.5, 35],
						[40.5, 35]
					],
					dead: [
						[35.5, 35],
						[37.5, 35],
						[39.5, 35],
						[37.5, 35],
						[35.5, 35]
					]
				},
				{
					door: 4,
					cells: [
						[35, 37],
						[35, 38],
						[36, 37],
						[36, 38],
						[37, 37],
						[37, 38],
						[38, 37],
						[38, 38],
						[39, 37],
						[39, 38]
					],
					route: [
						[35.5, 38],
						[37.5, 38],
						[39.5, 38],
						[40.5, 38]
					],
					dead: [
						[35.5, 38],
						[37.5, 38],
						[39.5, 38],
						[37.5, 38],
						[35.5, 38]
					]
				}
			]
		}],
		gems: [{
			sign: [39, 35],
			groups: [
				{
					after: 34,
					spots: [
						[44.5, 33.5],
						[44.5, 35.5],
						[44.5, 37.5]
					]
				},
				{
					after: 37,
					spots: [
						[49.5, 33.5],
						[49.5, 35.5],
						[49.5, 37.5]
					]
				},
				{
					after: 38,
					spots: [
						[52.5, 33.5],
						[52.5, 35.5],
						[52.5, 37.5]
					]
				}
			]
		}]
	},
	{
		id: "windy-welly",
		name: "Windy Welly",
		rows: [
			".........................................",
			".=======================================.",
			".=#####eeeeee##mm#####A###q###>>cc#####=.",
			".=#####eeeeee##mm#####A###q###>>cc#####=.",
			".=s####eeeeee##mm======###q###>>cc#####=.",
			".=#####eeeeee##mm#####B###q###>>cc#####=.",
			".=#####eeeeee##mm#####B###q###>>cc#####=.",
			".=================================ooooo=.",
			".................................=ooooo=.",
			".................................=ooooo=.",
			".................................=ooooo=.",
			".................................=kkkkk=.",
			".................................=ooooo=.",
			".................................=ooooo=.",
			".................................=#####=.",
			".................................=#####=.",
			".................................=qqqqq=.",
			".................................=#####=.",
			".................................=#####=.",
			".................................=#####=.",
			".................................=vvvvv=.",
			".................................=vvvvv=.",
			"...===============================vvvvv=.",
			"...=#####cc<<###q###D#####mm##wwww#####=.",
			"...=#####cc<<###q###D#####mm##wwww#####=.",
			"...=#####cc<<###q###======mm##wwww#####=.",
			"...=#####cc<<###q###C#####mm##wwww#####=.",
			"...=#####cc<<###q###C#####mm##wwww#####=.",
			"...=#####===============================.",
			"...=#####=...............................",
			"...=#####=...............................",
			"...=qqqqq=...............................",
			"...=ooooo=...............................",
			"...=ooooo=...............................",
			"...=ooooo===================.............",
			"...=#######mm#####E###>>fff=.............",
			"...=#######mm#####E###>>fff=.............",
			"...=#######mm======###>>fff=.............",
			"...=#######mm#####F###>>fff=.............",
			"...=#######mm#####F###>>fff=.............",
			"...=========================.............",
			"........................................."
		],
		heights: [
			"00000000000000000000000000000000000000000",
			"00000000000000000000000000000000000000000",
			"00iiiiiiiiiiiiiiiiiiiiiiiiiiiiihggggggg00",
			"00iiiiiiiiiiiiiiiiiiiiiiiiiiiiihggggggg00",
			"00iiiiiiiiiiiiiii000000iiiiiiiihggggggg00",
			"00iiiiiiiiiiiiiiiiiiiiiiiiiiiiihggggggg00",
			"00iiiiiiiiiiiiiiiiiiiiiiiiiiiiihggggggg00",
			"0000000000000000000000000000000000ggggg00",
			"0000000000000000000000000000000000ggggg00",
			"0000000000000000000000000000000000ggggg00",
			"0000000000000000000000000000000000ggggg00",
			"0000000000000000000000000000000000ggggg00",
			"0000000000000000000000000000000000ggggg00",
			"0000000000000000000000000000000000ggggg00",
			"0000000000000000000000000000000000ggggg00",
			"0000000000000000000000000000000000ggggg00",
			"0000000000000000000000000000000000ggggg00",
			"0000000000000000000000000000000000ggggg00",
			"0000000000000000000000000000000000ggggg00",
			"0000000000000000000000000000000000ggggg00",
			"0000000000000000000000000000000000ggggg00",
			"0000000000000000000000000000000000fffff00",
			"0000000000000000000000000000000000eeeee00",
			"0000bbbbbbbcddddddddddddddddddddddddddd00",
			"0000bbbbbbbcddddddddddddddddddddddddddd00",
			"0000bbbbbbbcdddddddd000000ddddddddddddd00",
			"0000bbbbbbbcddddddddddddddddddddddddddd00",
			"0000bbbbbbbcddddddddddddddddddddddddddd00",
			"0000bbbbb00000000000000000000000000000000",
			"0000bbbbb00000000000000000000000000000000",
			"0000bbbbb00000000000000000000000000000000",
			"0000bbbbb00000000000000000000000000000000",
			"0000bbbbb00000000000000000000000000000000",
			"0000bbbbb00000000000000000000000000000000",
			"0000bbbbb00000000000000000000000000000000",
			"0000bbbbbbbbbbbbbbbbbbba99900000000000000",
			"0000bbbbbbbbbbbbbbbbbbba99900000000000000",
			"0000bbbbbbbbb000000bbbba99900000000000000",
			"0000bbbbbbbbbbbbbbbbbbba99900000000000000",
			"0000bbbbbbbbbbbbbbbbbbba99900000000000000",
			"00000000000000000000000000000000000000000",
			"00000000000000000000000000000000000000000"
		],
		route: [
			[4.5, 4.5],
			[6.5, 4.5],
			[8.5, 4.5],
			[11.5, 4.5],
			[12.5, 4.5],
			[13.5, 4.5],
			[16.5, 4.5],
			[25.5, 4.5],
			[25.5, 4.5],
			[26.5, 4.5],
			[29.5, 4.5],
			[30.5, 4.5],
			[31.5, 4.5],
			[33.5, 4.5],
			[35.5, 4.5],
			[36.5, 4.5],
			[36.5, 8.5],
			[36.5, 11.5],
			[36.5, 13.5],
			[36.5, 15.5],
			[36.5, 16.5],
			[36.5, 19.5],
			[36.5, 20.5],
			[36.5, 21.5],
			[36.5, 22.5],
			[36.5, 24.5],
			[36.5, 25.5],
			[31.5, 25.5],
			[30.5, 25.5],
			[29.5, 25.5],
			[26.5, 25.5],
			[17.5, 25.5],
			[17.5, 25.5],
			[16.5, 25.5],
			[13.5, 25.5],
			[12.5, 25.5],
			[11.5, 25.5],
			[9.5, 25.5],
			[7.5, 25.5],
			[6.5, 25.5],
			[6.5, 30.5],
			[6.5, 31.5],
			[6.5, 34.5],
			[6.5, 36.5],
			[6.5, 37.5],
			[9.5, 37.5],
			[12.5, 37.5],
			[21.5, 37.5],
			[21.5, 37.5],
			[22.5, 37.5],
			[23.5, 37.5],
			[26.5, 37.5]
		],
		medals: {
			gold: 49,
			silver: 73,
			bronze: 137,
			goldMaths: 43
		},
		hardSeconds: 98,
		gates: [
			{
				sign: [14, 4],
				after: 7,
				tunnels: [{
					door: 0,
					cells: [
						[17, 2],
						[17, 3],
						[18, 2],
						[18, 3],
						[19, 2],
						[19, 3],
						[20, 2],
						[20, 3],
						[21, 2],
						[21, 3]
					],
					route: [
						[17.5, 3],
						[19.5, 3],
						[21.5, 3],
						[22.5, 3]
					],
					dead: [
						[17.5, 3],
						[19.5, 3],
						[21.5, 3],
						[19.5, 3],
						[17.5, 3]
					]
				}, {
					door: 1,
					cells: [
						[17, 5],
						[17, 6],
						[18, 5],
						[18, 6],
						[19, 5],
						[19, 6],
						[20, 5],
						[20, 6],
						[21, 5],
						[21, 6]
					],
					route: [
						[17.5, 6],
						[19.5, 6],
						[21.5, 6],
						[22.5, 6]
					],
					dead: [
						[17.5, 6],
						[19.5, 6],
						[21.5, 6],
						[19.5, 6],
						[17.5, 6]
					]
				}]
			},
			{
				sign: [28, 25],
				after: 31,
				tunnels: [{
					door: 2,
					cells: [
						[25, 27],
						[25, 26],
						[24, 27],
						[24, 26],
						[23, 27],
						[23, 26],
						[22, 27],
						[22, 26],
						[21, 27],
						[21, 26]
					],
					route: [
						[25.5, 27],
						[23.5, 27],
						[21.5, 27],
						[20.5, 27]
					],
					dead: [
						[25.5, 27],
						[23.5, 27],
						[21.5, 27],
						[23.5, 27],
						[25.5, 27]
					]
				}, {
					door: 3,
					cells: [
						[25, 24],
						[25, 23],
						[24, 24],
						[24, 23],
						[23, 24],
						[23, 23],
						[22, 24],
						[22, 23],
						[21, 24],
						[21, 23]
					],
					route: [
						[25.5, 24],
						[23.5, 24],
						[21.5, 24],
						[20.5, 24]
					],
					dead: [
						[25.5, 24],
						[23.5, 24],
						[21.5, 24],
						[23.5, 24],
						[25.5, 24]
					]
				}]
			},
			{
				sign: [10, 37],
				after: 47,
				tunnels: [{
					door: 4,
					cells: [
						[13, 35],
						[13, 36],
						[14, 35],
						[14, 36],
						[15, 35],
						[15, 36],
						[16, 35],
						[16, 36],
						[17, 35],
						[17, 36]
					],
					route: [
						[13.5, 36],
						[15.5, 36],
						[17.5, 36],
						[18.5, 36]
					],
					dead: [
						[13.5, 36],
						[15.5, 36],
						[17.5, 36],
						[15.5, 36],
						[13.5, 36]
					]
				}, {
					door: 5,
					cells: [
						[13, 38],
						[13, 39],
						[14, 38],
						[14, 39],
						[15, 38],
						[15, 39],
						[16, 38],
						[16, 39],
						[17, 38],
						[17, 39]
					],
					route: [
						[13.5, 39],
						[15.5, 39],
						[17.5, 39],
						[18.5, 39]
					],
					dead: [
						[13.5, 39],
						[15.5, 39],
						[17.5, 39],
						[15.5, 39],
						[13.5, 39]
					]
				}]
			}
		],
		gems: [{
			sign: [36, 14],
			groups: [{
				after: 22,
				spots: [
					[34.5, 19.5],
					[36.5, 19.5],
					[38.5, 19.5]
				]
			}]
		}, {
			sign: [6, 25],
			groups: [{
				after: 41,
				spots: [
					[4.5, 30.5],
					[6.5, 30.5],
					[8.5, 30.5]
				]
			}]
		}],
		wind: {
			dx: 0,
			dy: 1,
			period: 360,
			on: 60,
			warn: 60,
			force: 4
		}
	},
	{
		id: "alpine-crossing",
		name: "Alpine Crossing",
		rows: [
			"......................................................................................",
			".==================================================...................................",
			".=###########>##>##cc>##>####mm#####A###tk########=...................................",
			".=###########>##>##cc>##>####mm#####A###tk########=...................................",
			".=s##########>##>##cc>##>####mm======###tk########=...................................",
			".=###########>##>##cc>##>####mm#####B###tk########=...................................",
			".=###########>##>##cc>##>####mm#####B###tk########=...................................",
			".============================================#####===.................................",
			"..........................................=#########=.................................",
			"..........................................=mmmmmmmmm=.................................",
			"..........................................=mmmmmmmmm=.................................",
			"..........................................=##=##=##==.................................",
			"..........................................=##=##=##=..................................",
			"..........................................=##=##=##=..................................",
			"..........................................=##=##=##=..................................",
			"..........................................=##=##=##=..................................",
			"..........................................=CC=DD=EE==.................................",
			"..........................................=#########=.................................",
			"..........................................=#########=.................................",
			"..........................................===#####===.................................",
			"............................................=#####=...................................",
			"............................................=vvvvv=...................................",
			"............................................=vvvvv=...................................",
			"............................................=#####=...................................",
			"............................................=#####=...................................",
			"............................................=#####=...................................",
			"............................................=ccccc=...................................",
			"............................................=ccccc===================================.",
			"............................................=##########>##>##>##t###>>##mm#####F##ff=.",
			"............................................=##########>##>##>##t###>>##mm#####F##ff=.",
			"............................................=##########>##>##>##t###>>##mm======##ff=.",
			"............................................=##########>##>##>##t###>>##mm#####G##ff=.",
			"............................................=##########>##>##>##t###>>##mm#####G##ff=.",
			"............................................=========================================.",
			"......................................................................................"
		],
		heights: [
			"00000000000000000000000000000000000000000000000000000000000000000000000000000000000000",
			"00000000000000000000000000000000000000000000000000000000000000000000000000000000000000",
			"00uuuuuuuuuuuutttsssssrrrqqqqqqqqqqqqqqqqqqqqqqqqq000000000000000000000000000000000000",
			"00uuuuuuuuuuuutttsssssrrrqqqqqqqqqqqqqqqqqqqqqqqqq000000000000000000000000000000000000",
			"00uuuuuuuuuuuutttsssssrrrqqqqqq000000qqqqqqqqqqqqq000000000000000000000000000000000000",
			"00uuuuuuuuuuuutttsssssrrrqqqqqqqqqqqqqqqqqqqqqqqqq000000000000000000000000000000000000",
			"00uuuuuuuuuuuutttsssssrrrqqqqqqqqqqqqqqqqqqqqqqqqq000000000000000000000000000000000000",
			"000000000000000000000000000000000000000000000qqqqq000000000000000000000000000000000000",
			"0000000000000000000000000000000000000000000qqqqqqqqq0000000000000000000000000000000000",
			"0000000000000000000000000000000000000000000qqqqqqqqq0000000000000000000000000000000000",
			"0000000000000000000000000000000000000000000qqqqqqqqq0000000000000000000000000000000000",
			"0000000000000000000000000000000000000000000qq0qq0qq00000000000000000000000000000000000",
			"0000000000000000000000000000000000000000000qq0qq0qq00000000000000000000000000000000000",
			"0000000000000000000000000000000000000000000qq0qq0qq00000000000000000000000000000000000",
			"0000000000000000000000000000000000000000000qq0qq0qq00000000000000000000000000000000000",
			"0000000000000000000000000000000000000000000qq0qq0qq00000000000000000000000000000000000",
			"0000000000000000000000000000000000000000000qq0qq0qq00000000000000000000000000000000000",
			"0000000000000000000000000000000000000000000qqqqqqqqq0000000000000000000000000000000000",
			"0000000000000000000000000000000000000000000qqqqqqqqq0000000000000000000000000000000000",
			"000000000000000000000000000000000000000000000qqqqq000000000000000000000000000000000000",
			"000000000000000000000000000000000000000000000qqqqq000000000000000000000000000000000000",
			"000000000000000000000000000000000000000000000qqqqq000000000000000000000000000000000000",
			"000000000000000000000000000000000000000000000ppppp000000000000000000000000000000000000",
			"000000000000000000000000000000000000000000000ooooo000000000000000000000000000000000000",
			"000000000000000000000000000000000000000000000ooooo000000000000000000000000000000000000",
			"000000000000000000000000000000000000000000000ooooo000000000000000000000000000000000000",
			"000000000000000000000000000000000000000000000ooooo000000000000000000000000000000000000",
			"000000000000000000000000000000000000000000000ooooo000000000000000000000000000000000000",
			"000000000000000000000000000000000000000000000ooooooooooonnnmmmlllllllkjjjjjjjjjjjjjj00",
			"000000000000000000000000000000000000000000000ooooooooooonnnmmmlllllllkjjjjjjjjjjjjjj00",
			"000000000000000000000000000000000000000000000ooooooooooonnnmmmlllllllkjjjj000000jjjj00",
			"000000000000000000000000000000000000000000000ooooooooooonnnmmmlllllllkjjjjjjjjjjjjjj00",
			"000000000000000000000000000000000000000000000ooooooooooonnnmmmlllllllkjjjjjjjjjjjjjj00",
			"00000000000000000000000000000000000000000000000000000000000000000000000000000000000000",
			"00000000000000000000000000000000000000000000000000000000000000000000000000000000000000"
		],
		route: [
			[4.5, 4.5],
			[6.5, 4.5],
			[9.5, 4.5],
			[11.5, 4.5],
			[12.5, 4.5],
			[13.5, 4.5],
			[15.5, 4.5],
			[16.5, 4.5],
			[18.5, 4.5],
			[20.5, 4.5],
			[21.5, 4.5],
			[23.5, 4.5],
			[24.5, 4.5],
			[26.5, 4.5],
			[27.5, 4.5],
			[30.5, 4.5],
			[39.5, 4.5],
			[39.5, 4.5],
			[40.5, 4.5],
			[42.5, 4.5],
			[43.5, 4.5],
			[45.5, 4.5],
			[46.5, 4.5],
			[47.5, 4.5],
			[47.5, 7.5],
			[47.5, 10.5],
			[47.5, 19.5],
			[47.5, 20.5],
			[47.5, 21.5],
			[47.5, 22.5],
			[47.5, 24.5],
			[47.5, 25.5],
			[47.5, 27.5],
			[47.5, 29.5],
			[47.5, 30.5],
			[52.5, 30.5],
			[53.5, 30.5],
			[54.5, 30.5],
			[55.5, 30.5],
			[57.5, 30.5],
			[58.5, 30.5],
			[60.5, 30.5],
			[61.5, 30.5],
			[63.5, 30.5],
			[64.5, 30.5],
			[67.5, 30.5],
			[68.5, 30.5],
			[69.5, 30.5],
			[70.5, 30.5],
			[73.5, 30.5],
			[82.5, 30.5],
			[83.5, 30.5]
		],
		medals: {
			gold: 35,
			silver: 58,
			bronze: 116,
			goldMaths: 30
		},
		hardSeconds: 70,
		gates: [
			{
				sign: [28, 4],
				after: 16,
				tunnels: [{
					door: 0,
					cells: [
						[31, 2],
						[31, 3],
						[32, 2],
						[32, 3],
						[33, 2],
						[33, 3],
						[34, 2],
						[34, 3],
						[35, 2],
						[35, 3]
					],
					route: [
						[31.5, 3],
						[33.5, 3],
						[35.5, 3],
						[36.5, 3]
					],
					dead: [
						[31.5, 3],
						[33.5, 3],
						[35.5, 3],
						[33.5, 3],
						[31.5, 3]
					]
				}, {
					door: 1,
					cells: [
						[31, 5],
						[31, 6],
						[32, 5],
						[32, 6],
						[33, 5],
						[33, 6],
						[34, 5],
						[34, 6],
						[35, 5],
						[35, 6]
					],
					route: [
						[31.5, 6],
						[33.5, 6],
						[35.5, 6],
						[36.5, 6]
					],
					dead: [
						[31.5, 6],
						[33.5, 6],
						[35.5, 6],
						[33.5, 6],
						[31.5, 6]
					]
				}]
			},
			{
				sign: [47, 8],
				after: 26,
				tunnels: [
					{
						door: 2,
						cells: [
							[43, 11],
							[44, 11],
							[43, 12],
							[44, 12],
							[43, 13],
							[44, 13],
							[43, 14],
							[44, 14],
							[43, 15],
							[44, 15]
						],
						route: [
							[44, 11.5],
							[44, 13.5],
							[44, 15.5],
							[44, 16.5]
						],
						dead: [
							[44, 11.5],
							[44, 13.5],
							[44, 15.5],
							[44, 13.5],
							[44, 11.5]
						]
					},
					{
						door: 3,
						cells: [
							[46, 11],
							[47, 11],
							[46, 12],
							[47, 12],
							[46, 13],
							[47, 13],
							[46, 14],
							[47, 14],
							[46, 15],
							[47, 15]
						],
						route: [
							[47, 11.5],
							[47, 13.5],
							[47, 15.5],
							[47, 16.5]
						],
						dead: [
							[47, 11.5],
							[47, 13.5],
							[47, 15.5],
							[47, 13.5],
							[47, 11.5]
						]
					},
					{
						door: 4,
						cells: [
							[49, 11],
							[50, 11],
							[49, 12],
							[50, 12],
							[49, 13],
							[50, 13],
							[49, 14],
							[50, 14],
							[49, 15],
							[50, 15]
						],
						route: [
							[50, 11.5],
							[50, 13.5],
							[50, 15.5],
							[50, 16.5]
						],
						dead: [
							[50, 11.5],
							[50, 13.5],
							[50, 15.5],
							[50, 13.5],
							[50, 11.5]
						]
					}
				]
			},
			{
				sign: [71, 30],
				after: 50,
				tunnels: [{
					door: 5,
					cells: [
						[74, 28],
						[74, 29],
						[75, 28],
						[75, 29],
						[76, 28],
						[76, 29],
						[77, 28],
						[77, 29],
						[78, 28],
						[78, 29]
					],
					route: [
						[74.5, 29],
						[76.5, 29],
						[78.5, 29],
						[79.5, 29]
					],
					dead: [
						[74.5, 29],
						[76.5, 29],
						[78.5, 29],
						[76.5, 29],
						[74.5, 29]
					]
				}, {
					door: 6,
					cells: [
						[74, 31],
						[74, 32],
						[75, 31],
						[75, 32],
						[76, 31],
						[76, 32],
						[77, 31],
						[77, 32],
						[78, 31],
						[78, 32]
					],
					route: [
						[74.5, 32],
						[76.5, 32],
						[78.5, 32],
						[79.5, 32]
					],
					dead: [
						[74.5, 32],
						[76.5, 32],
						[78.5, 32],
						[76.5, 32],
						[74.5, 32]
					]
				}]
			}
		],
		gems: [{
			sign: [6, 4],
			groups: [{
				after: 4,
				spots: [
					[11.5, 2.5],
					[11.5, 4.5],
					[11.5, 6.5]
				]
			}]
		}, {
			sign: [48, 30],
			groups: [{
				after: 37,
				spots: [
					[53.5, 28.5],
					[53.5, 30.5],
					[53.5, 32.5]
				]
			}]
		}],
		wind: {
			dx: 1,
			dy: 0,
			period: 420,
			on: 60,
			warn: 60,
			force: 3
		}
	},
	{
		id: "wide-hill",
		name: "Wide Hill",
		rows: [
			"..................................................",
			".=========================........................",
			".=#########>>mmm#k#######=........................",
			".=#########>>mmm#k#######=........................",
			".=s########>>mmm#k#######=........................",
			".=#########>>mmm#k#######=........................",
			".=#########>>mmm#k#######=........................",
			".===================#####=........................",
			"...................=#####=........................",
			"...................=vvvvv=........................",
			"...................=vvvvv=........................",
			"...................=ccccc=........................",
			"...................=ccccc=........................",
			"...................=#####=........................",
			"...................=#####========================.",
			"...................=#######mm#####A####>>#######=.",
			"...................=#######mm#####A####>>#######=.",
			"...................=#######mm======####>>#######=.",
			"...................=#######mm#####B####>>#######=.",
			"...................=#######mm#####B####>>#######=.",
			"...................========================#####=.",
			"..........................................=#####=.",
			"..........................................=vvvvv=.",
			"..........................................=vvvvv=.",
			".................................==========hhhhh=.",
			".................................=ff<###########=.",
			".................................=ff<###########=.",
			".................................=ff<###########=.",
			".................................=ff<###########=.",
			".................................=ff<###########=.",
			".................................================.",
			".................................................."
		],
		heights: [
			"00000000000000000000000000000000000000000000000000",
			"00000000000000000000000000000000000000000000000000",
			"00kkkkkkkkkkjiiiiiiiiiiii0000000000000000000000000",
			"00kkkkkkkkkkjiiiiiiiiiiii0000000000000000000000000",
			"00kkkkkkkkkkjiiiiiiiiiiii0000000000000000000000000",
			"00kkkkkkkkkkjiiiiiiiiiiii0000000000000000000000000",
			"00kkkkkkkkkkjiiiiiiiiiiii0000000000000000000000000",
			"00000000000000000000iiiii0000000000000000000000000",
			"00000000000000000000iiiii0000000000000000000000000",
			"00000000000000000000iiiii0000000000000000000000000",
			"00000000000000000000hhhhh0000000000000000000000000",
			"00000000000000000000ggggg0000000000000000000000000",
			"00000000000000000000ggggg0000000000000000000000000",
			"00000000000000000000ggggg0000000000000000000000000",
			"00000000000000000000ggggg0000000000000000000000000",
			"00000000000000000000ggggggggggggggggggggfeeeeeee00",
			"00000000000000000000ggggggggggggggggggggfeeeeeee00",
			"00000000000000000000ggggggggg000000gggggfeeeeeee00",
			"00000000000000000000ggggggggggggggggggggfeeeeeee00",
			"00000000000000000000ggggggggggggggggggggfeeeeeee00",
			"0000000000000000000000000000000000000000000eeeee00",
			"0000000000000000000000000000000000000000000eeeee00",
			"0000000000000000000000000000000000000000000eeeee00",
			"0000000000000000000000000000000000000000000ddddd00",
			"0000000000000000000000000000000000000000000ccccc00",
			"0000000000000000000000000000000000bbcccccccccccc00",
			"0000000000000000000000000000000000bbcccccccccccc00",
			"0000000000000000000000000000000000bbcccccccccccc00",
			"0000000000000000000000000000000000bbcccccccccccc00",
			"0000000000000000000000000000000000bbcccccccccccc00",
			"00000000000000000000000000000000000000000000000000",
			"00000000000000000000000000000000000000000000000000"
		],
		route: [
			[4.5, 4.5],
			[6.5, 4.5],
			[9.5, 4.5],
			[10.5, 4.5],
			[11.5, 4.5],
			[12.5, 4.5],
			[15.5, 4.5],
			[18.5, 4.5],
			[21.5, 4.5],
			[22.5, 4.5],
			[22.5, 8.5],
			[22.5, 9.5],
			[22.5, 10.5],
			[22.5, 12.5],
			[22.5, 15.5],
			[22.5, 16.5],
			[22.5, 17.5],
			[25.5, 17.5],
			[28.5, 17.5],
			[37.5, 17.5],
			[38.5, 17.5],
			[39.5, 17.5],
			[40.5, 17.5],
			[43.5, 17.5],
			[44.5, 17.5],
			[45.5, 17.5],
			[45.5, 21.5],
			[45.5, 22.5],
			[45.5, 23.5],
			[45.5, 26.5],
			[45.5, 27.5],
			[40.5, 27.5],
			[37.5, 27.5],
			[36.5, 27.5],
			[34.5, 27.5]
		],
		medals: {
			gold: 23,
			silver: 39,
			bronze: 81,
			goldMaths: 19
		},
		hardSeconds: 46,
		gates: [{
			sign: [26, 17],
			after: 19,
			tunnels: [{
				door: 0,
				cells: [
					[29, 15],
					[29, 16],
					[30, 15],
					[30, 16],
					[31, 15],
					[31, 16],
					[32, 15],
					[32, 16],
					[33, 15],
					[33, 16]
				],
				route: [
					[29.5, 16],
					[31.5, 16],
					[33.5, 16],
					[34.5, 16]
				],
				dead: [
					[29.5, 16],
					[31.5, 16],
					[33.5, 16],
					[31.5, 16],
					[29.5, 16]
				]
			}, {
				door: 1,
				cells: [
					[29, 18],
					[29, 19],
					[30, 18],
					[30, 19],
					[31, 18],
					[31, 19],
					[32, 18],
					[32, 19],
					[33, 18],
					[33, 19]
				],
				route: [
					[29.5, 19],
					[31.5, 19],
					[33.5, 19],
					[34.5, 19]
				],
				dead: [
					[29.5, 19],
					[31.5, 19],
					[33.5, 19],
					[31.5, 19],
					[29.5, 19]
				]
			}]
		}]
	},
	{
		id: "gap-and-ice",
		name: "Gap and Ice",
		rows: [
			".........................................",
			".========================................",
			".=########>>k##j.#######=................",
			".=########>>k##j.#######=................",
			".=s#######>>k##j.#######=................",
			".=########>>k##j.#######=................",
			".=########>>k##j.#######=................",
			".==================#####=................",
			"..................=#####=................",
			"..................=mmmmm=................",
			"..................=mmmmm=................",
			"..................=##=##=................",
			"..................=##=##=................",
			"..................=##=##=................",
			"..................=##=##=................",
			"..................=##=##=................",
			"..................=AA=BB=................",
			"..................=#####=................",
			"..................=#####=................",
			"..................=#####=................",
			"..................=vvvvv=................",
			"..................=vvvvv=................",
			"..................=ccccc=................",
			"..................=ccccc=................",
			"..................=iiiii=................",
			"..................=iiiii=................",
			"..................=iiiii=................",
			"..................=iiiii=................",
			"..................=iiiii=................",
			"..................=#####================.",
			"..................=##########h#>>######=.",
			"..................=##########h#>>######=.",
			"..................=#######b##h#>>######=.",
			"..................=##########h#>>######=.",
			"..................=##########h#>>######=.",
			"..................================#####=.",
			".................................=#####=.",
			".................................=#####=.",
			".................................=#####=.",
			".................................=#####=.",
			".................................=vvvvv=.",
			".................................=fffff=.",
			".................................=fffff=.",
			".................................=======.",
			"........................................."
		],
		heights: [
			"00000000000000000000000000000000000000000",
			"00000000000000000000000000000000000000000",
			"00mmmmmmmmmlkkkk0kkkkkkk00000000000000000",
			"00mmmmmmmmmlkkkk0kkkkkkk00000000000000000",
			"00mmmmmmmmmlkkkk0kkkkkkk00000000000000000",
			"00mmmmmmmmmlkkkk0kkkkkkk00000000000000000",
			"00mmmmmmmmmlkkkk0kkkkkkk00000000000000000",
			"0000000000000000000kkkkk00000000000000000",
			"0000000000000000000kkkkk00000000000000000",
			"0000000000000000000kkkkk00000000000000000",
			"0000000000000000000kkkkk00000000000000000",
			"0000000000000000000kk0kk00000000000000000",
			"0000000000000000000kk0kk00000000000000000",
			"0000000000000000000kk0kk00000000000000000",
			"0000000000000000000kk0kk00000000000000000",
			"0000000000000000000kk0kk00000000000000000",
			"0000000000000000000kk0kk00000000000000000",
			"0000000000000000000kkkkk00000000000000000",
			"0000000000000000000kkkkk00000000000000000",
			"0000000000000000000kkkkk00000000000000000",
			"0000000000000000000kkkkk00000000000000000",
			"0000000000000000000jjjjj00000000000000000",
			"0000000000000000000iiiii00000000000000000",
			"0000000000000000000iiiii00000000000000000",
			"0000000000000000000iiiii00000000000000000",
			"0000000000000000000iiiii00000000000000000",
			"0000000000000000000iiiii00000000000000000",
			"0000000000000000000iiiii00000000000000000",
			"0000000000000000000iiiii00000000000000000",
			"0000000000000000000iiiii00000000000000000",
			"0000000000000000000iiiiiiiiiiiiihgggggg00",
			"0000000000000000000iiiiiiiiiiiiihgggggg00",
			"0000000000000000000iiiiiiiiiiiiihgggggg00",
			"0000000000000000000iiiiiiiiiiiiihgggggg00",
			"0000000000000000000iiiiiiiiiiiiihgggggg00",
			"0000000000000000000000000000000000ggggg00",
			"0000000000000000000000000000000000ggggg00",
			"0000000000000000000000000000000000ggggg00",
			"0000000000000000000000000000000000ggggg00",
			"0000000000000000000000000000000000ggggg00",
			"0000000000000000000000000000000000ggggg00",
			"0000000000000000000000000000000000fffff00",
			"0000000000000000000000000000000000fffff00",
			"00000000000000000000000000000000000000000",
			"00000000000000000000000000000000000000000"
		],
		route: [
			[4.5, 4.5],
			[6.5, 4.5],
			[9.5, 4.5],
			[10.5, 4.5],
			[11.5, 4.5],
			[14.5, 4.5],
			[15.5, 4.5],
			[16.5, 4.5],
			[19.5, 4.5],
			[20.5, 4.5],
			[21.5, 4.5],
			[21.5, 7.5],
			[21.5, 10.5],
			[21.5, 19.5],
			[21.5, 19.5],
			[21.5, 20.5],
			[21.5, 21.5],
			[21.5, 23.5],
			[21.5, 26.5],
			[21.5, 28.5],
			[21.5, 31.5],
			[21.5, 32.5],
			[26.5, 32.5],
			[27.5, 32.5],
			[30.5, 32.5],
			[31.5, 32.5],
			[32.5, 32.5],
			[35.5, 32.5],
			[36.5, 32.5],
			[36.5, 37.5],
			[36.5, 39.5],
			[36.5, 40.5],
			[36.5, 42.5]
		],
		medals: {
			gold: 23,
			silver: 37,
			bronze: 77,
			goldMaths: 19
		},
		hardSeconds: 46,
		gates: [{
			sign: [21, 8],
			after: 13,
			tunnels: [{
				door: 0,
				cells: [
					[19, 11],
					[20, 11],
					[19, 12],
					[20, 12],
					[19, 13],
					[20, 13],
					[19, 14],
					[20, 14],
					[19, 15],
					[20, 15]
				],
				route: [
					[20, 11.5],
					[20, 13.5],
					[20, 15.5],
					[20, 16.5]
				],
				dead: [
					[20, 11.5],
					[20, 13.5],
					[20, 15.5],
					[20, 13.5],
					[20, 11.5]
				]
			}, {
				door: 1,
				cells: [
					[22, 11],
					[23, 11],
					[22, 12],
					[23, 12],
					[22, 13],
					[23, 13],
					[22, 14],
					[23, 14],
					[22, 15],
					[23, 15]
				],
				route: [
					[23, 11.5],
					[23, 13.5],
					[23, 15.5],
					[23, 16.5]
				],
				dead: [
					[23, 11.5],
					[23, 13.5],
					[23, 15.5],
					[23, 13.5],
					[23, 11.5]
				]
			}]
		}]
	}
];
var LOCO_COURSE_DEFS = [{
	id: "harbour-cranes",
	name: "Harbour Cranes",
	rows: [
		"................................................",
		".=============================..................",
		".=######R########>>###pp#####=..................",
		".=######R########>>###pp#####=..................",
		".=#s####R########>>###pp#####=..................",
		".=######R########>>###pp#####=..................",
		".=######R########>>###pp#####=..................",
		".=======================#####=..................",
		".......................=#####=..................",
		".......................=xxxxx=..................",
		".......................=xxxxx=..................",
		".......................=xxxxx=..................",
		".......................=xxxxx=..................",
		".......................=#####=..................",
		".......................=ccccc=..................",
		".......................=ccccc=..................",
		".......................=#####=..................",
		".......................==ddd==..................",
		"........................=ddd=...................",
		"........................=ddd=...................",
		"........................=ddd=...................",
		"........................=ddd=...................",
		".......................==ddd==..................",
		".......................=#####=..................",
		".......................=#####=..................",
		".......................=#####=..................",
		".......................=kkkkk==================.",
		".......................=#######R>>>>pp###h##ff=.",
		".......................=#######R>>>>pp###h##ff=.",
		".......................=#######R>>>>pp###h##ff=.",
		".......................=#######R>>>>pp###h##ff=.",
		".......................=#######R>>>>pp###h##ff=.",
		".......................========================.",
		"................................................"
	],
	heights: [
		"000000000000000000000000000000000000000000000000",
		"000000000000000000000000000000000000000000000000",
		"00ggggggggggggggggfeeeeeeeeee0000000000000000000",
		"00ggggggggggggggggfeeeeeeeeee0000000000000000000",
		"00ggggggggggggggggfeeeeeeeeee0000000000000000000",
		"00ggggggggggggggggfeeeeeeeeee0000000000000000000",
		"00ggggggggggggggggfeeeeeeeeee0000000000000000000",
		"000000000000000000000000eeeee0000000000000000000",
		"000000000000000000000000eeeee0000000000000000000",
		"000000000000000000000000eeeee0000000000000000000",
		"000000000000000000000000eeeee0000000000000000000",
		"000000000000000000000000eeeee0000000000000000000",
		"000000000000000000000000eeeee0000000000000000000",
		"000000000000000000000000eeeee0000000000000000000",
		"000000000000000000000000eeeee0000000000000000000",
		"000000000000000000000000eeeee0000000000000000000",
		"000000000000000000000000eeeee0000000000000000000",
		"0000000000000000000000000eee00000000000000000000",
		"0000000000000000000000000eee00000000000000000000",
		"0000000000000000000000000eee00000000000000000000",
		"0000000000000000000000000eee00000000000000000000",
		"0000000000000000000000000eee00000000000000000000",
		"0000000000000000000000000eee00000000000000000000",
		"000000000000000000000000eeeee0000000000000000000",
		"000000000000000000000000eeeee0000000000000000000",
		"000000000000000000000000eeeee0000000000000000000",
		"000000000000000000000000eeeee0000000000000000000",
		"000000000000000000000000eeeeeeeeedcbaaaaaaaaaa00",
		"000000000000000000000000eeeeeeeeedcbaaaaaaaaaa00",
		"000000000000000000000000eeeeeeeeedcbaaaaaaaaaa00",
		"000000000000000000000000eeeeeeeeedcbaaaaaaaaaa00",
		"000000000000000000000000eeeeeeeeedcbaaaaaaaaaa00",
		"000000000000000000000000000000000000000000000000",
		"000000000000000000000000000000000000000000000000"
	],
	route: [
		[3.5, 4.5],
		[8.5, 4.5],
		[16.5, 4.5],
		[21.5, 4.5],
		[24, 4.5],
		[26.5, 4.5],
		[26.5, 8],
		[26.5, 13.5],
		[26.5, 15.5],
		[26, 16.5],
		[26, 17.4],
		[26, 21.6],
		[26, 23.5],
		[26.5, 26.5],
		[26.5, 29],
		[29.5, 29],
		[35.5, 29],
		[41.5, 29],
		[44.6, 29]
	],
	medals: {
		gold: 25,
		silver: 43,
		bronze: 88,
		goldMaths: 21
	},
	hardSeconds: 50
}, {
	id: "steampunk-works",
	name: "Steampunk Works",
	rows: [
		"........===========.........=====.............",
		".========#########========..=rrr=.............",
		".=##################>>#cc====rrr===...........",
		".=##################>>#cc##rrrrrrr=...........",
		".=#s#########y######>>#cc##rrrrrrr=...........",
		".=##################>>#cc##rrrrrrr=...........",
		".=##################>>#cc====rrr===...........",
		".========#########========..=rrr=.............",
		"........===========.........=###=.............",
		"...........................==###==............",
		"...........................=#####=............",
		"...........................=#####=............",
		"...........................=ppppp=............",
		"...........................=ppppp=............",
		"...........................=xxxxx=............",
		"...........................=xxxxx=............",
		"...........................=xxxxx=............",
		"...........................=xxxxx=............",
		"...........................=#####=............",
		"...........................=#####=............",
		"........=======............=kkkkk=............",
		"........=#####==============#####=............",
		"........=#####lllllll############=............",
		"........=#####lllllll############=............",
		"........=#####lllllll############=............",
		"........=#####====================............",
		"........=#####=...............................",
		"........=#####=...............................",
		"........=vvvvv=...............................",
		"........=vvvvv==========......................",
		"........=hhhhh#########=========..............",
		"........=##############R#####ff=..............",
		"........=#########y####R#####ff=..............",
		"........=##############R#####ff=..............",
		"........=##############=========..............",
		"........=##############=......................",
		"........================......................",
		".............................................."
	],
	heights: [
		"0000000000000000000000000000000000000000000000",
		"000000000iiiiiiiii00000000000ggg00000000000000",
		"00iiiiiiiiiiiiiiiiiiihggg0000ggg00000000000000",
		"00iiiiiiiiiiiiiiiiiiihgggggggggggg000000000000",
		"00iiiiiiiiiiiiiiiiiiihgggggggggggg000000000000",
		"00iiiiiiiiiiiiiiiiiiihgggggggggggg000000000000",
		"00iiiiiiiiiiiiiiiiiiihggg0000ggg00000000000000",
		"000000000iiiiiiiii00000000000ggg00000000000000",
		"00000000000000000000000000000ggg00000000000000",
		"00000000000000000000000000000ggg00000000000000",
		"0000000000000000000000000000ggggg0000000000000",
		"0000000000000000000000000000ggggg0000000000000",
		"0000000000000000000000000000ggggg0000000000000",
		"0000000000000000000000000000ggggg0000000000000",
		"0000000000000000000000000000ggggg0000000000000",
		"0000000000000000000000000000ggggg0000000000000",
		"0000000000000000000000000000ggggg0000000000000",
		"0000000000000000000000000000ggggg0000000000000",
		"0000000000000000000000000000ggggg0000000000000",
		"0000000000000000000000000000ggggg0000000000000",
		"0000000000000000000000000000ggggg0000000000000",
		"000000000ggggg00000000000000ggggg0000000000000",
		"000000000gggggggggggggggggggggggg0000000000000",
		"000000000gggggggggggggggggggggggg0000000000000",
		"000000000gggggggggggggggggggggggg0000000000000",
		"000000000ggggg00000000000000000000000000000000",
		"000000000ggggg00000000000000000000000000000000",
		"000000000ggggg00000000000000000000000000000000",
		"000000000ggggg00000000000000000000000000000000",
		"000000000fffff00000000000000000000000000000000",
		"000000000eeeeeeeeeeeeee00000000000000000000000",
		"000000000eeeeeeeeeeeeeeeeeeeeee000000000000000",
		"000000000eeeeeeeeeeeeeeeeeeeeee000000000000000",
		"000000000eeeeeeeeeeeeeeeeeeeeee000000000000000",
		"000000000eeeeeeeeeeeeee00000000000000000000000",
		"000000000eeeeeeeeeeeeee00000000000000000000000",
		"0000000000000000000000000000000000000000000000",
		"0000000000000000000000000000000000000000000000"
	],
	route: [
		[3.5, 4.5],
		[8.5, 4.5],
		[11, 2.5],
		[15.5, 2.5],
		[18.5, 4.5],
		[22.5, 4.5],
		[25.6, 4],
		[27.6, 4],
		[30, 4],
		[30, 7],
		[30, 9.5],
		[30, 13],
		[30, 18.5],
		[30, 22.5],
		[26.5, 23],
		[21.4, 23],
		[13.6, 23],
		[11, 23],
		[11, 27],
		[11, 30.5],
		[11, 33.5],
		[15.5, 35],
		[21, 35],
		[22.5, 32],
		[29.5, 32]
	],
	medals: {
		gold: 36,
		silver: 61,
		bronze: 126,
		goldMaths: 33
	},
	hardSeconds: 72
}];
//#endregion
//#region shared/marble/courses.ts
/**
* The courses, as frozen literals (docs/MARBLE-PLAN.md, section 3). The two `test-` courses are for the
* engine's tests and the first screens; the six New Zealand courses come in stage M.3.
* Medal times are set from each course's reference run (`reference.test.ts` keeps them honest).
*/
var TEST_EASY = {
	id: "test-easy",
	name: "Wide Hill",
	rows: [
		"================",
		"=##>>mm##>#>##f=",
		"=##>>mm##>#>##f=",
		"=s#>>mm#c>#>##f=",
		"=##>>mm##>#>##f=",
		"=##>>mm##>#>##f=",
		"================"
	],
	heights: [
		"0000000000000000",
		"0666544444332220",
		"0666544444332220",
		"0666544444332220",
		"0666544444332220",
		"0666544444332220",
		"0000000000000000"
	],
	route: [[8.5, 3.5], [14.5, 3.5]],
	medals: {
		gold: 4,
		silver: 7,
		bronze: 12
	},
	hardSeconds: 15
};
var TEST_HARD = {
	id: "test-hard",
	name: "Gap and Ice",
	rows: [
		"...................",
		"...................",
		"...................",
		".##>j..###iiii##>f.",
		".s#>j..#c#iiiib#>f.",
		".##>j..###iiii##>f.",
		"...................",
		"...................",
		"..................."
	],
	heights: [
		"0000000000000000000",
		"0000000000000000000",
		"0000000000000000000",
		"0555400444444444430",
		"0555400444444444430",
		"0555400444444444430",
		"0000000000000000000",
		"0000000000000000000",
		"0000000000000000000"
	],
	route: [
		[4.5, 4.5],
		[8.5, 4.5],
		[13.5, 3.5],
		[15.5, 3.5],
		[17.5, 4.5]
	],
	medals: {
		gold: 5,
		silver: 9,
		bronze: 15
	},
	hardSeconds: 20
};
var COURSES = [
	...NZ_COURSE_DEFS,
	...LOCO_COURSE_DEFS,
	TEST_EASY,
	TEST_HARD
].map(compileCourse);
function courseById(id) {
	return COURSES.find((c) => c.def.id === id);
}
/** Adds one step to a list of runs, joining it to the last run when the input is the same. */
function pushInput(runs, code) {
	const last = runs[runs.length - 1];
	if (last && last[0] === code && code !== 10 && code !== 11) last[1]++;
	else runs.push([code, 1]);
}
/** "2x1e,0xa" – short and safe to send (the code in hex, then the count in decimal). */
function encodeInputs(runs) {
	return runs.map(([code, n]) => `${code.toString(16)}x${n}`).join(",");
}
var RUN = /^([0-9ab])x([1-9]\d{0,5})$/;
/** Null if the text isn't a well-made list of runs. */
function decodeInputs(text) {
	if (text === "") return [];
	const runs = [];
	let total = 0;
	for (const part of text.split(",")) {
		const m = RUN.exec(part);
		if (!m) return null;
		const n = Number(m[2]);
		total += n;
		if (total > 21600) return null;
		runs.push([parseInt(m[1], 16), n]);
	}
	return runs;
}
/** Plays a recorded list of runs back one step at a time (for a ghost). After the end it gives NONE for ever. */
function inputPlayer(runs) {
	let i = 0;
	let used = 0;
	return () => {
		while (i < runs.length && used >= runs[i][1]) {
			i++;
			used = 0;
		}
		if (i >= runs.length) return 0;
		used++;
		return runs[i][0];
	};
}
//#endregion
//#region shared/marble/engine.ts
/**
* Marble Rush's rules and physics, as plain functions (docs/MARBLE-PLAN.md, section 4).
*
* `newRun` makes the starting state, `stepRun` moves it forward one 1/60-second step with one
* input, and `replay` plays a whole recorded run. The same inputs always give exactly the same
* run, in every browser and on the server, so the server can work out a run's real time itself.
*
* The state is plain numbers: it can be saved, hashed and compared.
*/
var R2 = .7071067811865476;
/** Index = input code. North is up the grid (smaller y). */
var DIRS = [
	[0, 0],
	[0, -1],
	[R2, -.7071067811865476],
	[1, 0],
	[R2, R2],
	[0, 1],
	[-.7071067811865476, R2],
	[-1, 0],
	[-.7071067811865476, -.7071067811865476]
];
var CONVEYORS = {
	e: [1, 0],
	w: [-1, 0],
	n: [0, -1],
	o: [0, 1]
};
var BOOSTS = {
	R: [1, 0],
	L: [-1, 0],
	U: [0, -1],
	V: [0, 1]
};
var WALL = {
	ch: "=",
	level: 0,
	surface: "normal",
	slope: null,
	door: -1
};
var VOID = {
	ch: ".",
	level: 0,
	surface: "normal",
	slope: null,
	door: -1
};
function makeWorld(course, options = {}) {
	return {
		course,
		mode: options.mode ?? "up",
		open: new Set(options.openDoors ?? []),
		rightGems: [...new Set(options.rightGems ?? [])].sort((a, b) => a - b),
		t: 0,
		crumbles: []
	};
}
function tileAt(w, tx, ty) {
	const c = w.course;
	if (tx < 0 || ty < 0 || tx >= c.width || ty >= c.height) return VOID;
	const t = c.tiles[ty * c.width + tx];
	if (t.door >= 0) return w.open.has(t.door) ? {
		...t,
		ch: "#"
	} : WALL;
	if (t.ch === "t") return trapdoorSolid(w.t, tx) ? t : VOID;
	if (t.ch === "q") return gateOpen(w.t, tx) ? {
		...t,
		ch: "#"
	} : WALL;
	if (t.ch === "x") return crumbleGone(w.crumbles, ty * c.width + tx, w.t) ? VOID : t;
	if (t.ch === "r") {
		const i = ty * c.width + tx;
		return bridgeSolid(w.t, c.bridgeRole[i], c.bridgeOffset[i]) ? t : VOID;
	}
	return t;
}
/** True while a crumbling tile has fallen away (from `CRUMBLE.warn` steps after it was first touched, for `CRUMBLE.gone` steps). */
function crumbleGone(crumbles, id, t) {
	for (let i = 0; i < crumbles.length; i += 2) if (crumbles[i] === id) return t >= crumbles[i + 1] + CRUMBLE.warn;
	return false;
}
/** How far along its lane (in tiles, 0 to len − PLATFORM.size) a moving platform is at step `t`. Rests at each end, slides between. */
function platformAt(lane, t) {
	const span = lane.len - PLATFORM.size;
	const leg = span * PLATFORM.stepsPerTile;
	const D = PLATFORM.dwell;
	const p = (t + lane.offset) % (2 * (leg + D));
	if (p < D) return 0;
	if (p < D + leg) return (p - D) / PLATFORM.stepsPerTile;
	if (p < 2 * D + leg) return span;
	return span - (p - 2 * D - leg) / PLATFORM.stepsPerTile;
}
/** Where a turning bridge is in its turn: 0 east-west, 1 turning to north-south, 2 north-south, 3 turning back; with how far through it (0–1). */
function bridgePhase(t, offset) {
	const { hold, turn } = BRIDGE;
	const p = (t + offset) % (2 * (hold + turn));
	if (p < hold) return {
		phase: 0,
		through: p / hold
	};
	if (p < hold + turn) return {
		phase: 1,
		through: (p - hold) / turn
	};
	if (p < 2 * hold + turn) return {
		phase: 2,
		through: (p - hold - turn) / hold
	};
	return {
		phase: 3,
		through: (p - 2 * hold - turn) / turn
	};
}
/** Is this part of a turning bridge there at step `t`? Role 0 the middle (always), 1 an east-west arm, 2 a north-south arm. */
function bridgeSolid(t, role, offset) {
	if (role === 0) return true;
	const { phase } = bridgePhase(t, offset);
	return role === 1 ? phase === 0 : phase === 2;
}
/**
* A sweeper bar's direction (cos, sin) at step `t`, from a table of 64 fixed numbers rather than Math.cos and Math.sin (those
* can differ slightly between browsers). The bar turns from +x towards +y.
*/
function sweeperAngle(t, offset) {
	return TURN[Math.floor((t + offset) % SWEEPER.period * 64 / SWEEPER.period)];
}
var TURN = [
	[1, 0],
	[.995184726672197, .098017140329561],
	[.98078528040323, .195090322016128],
	[.956940335732209, .290284677254462],
	[.923879532511287, .38268343236509],
	[.881921264348355, .471396736825998],
	[.831469612302545, .555570233019602],
	[.773010453362737, .634393284163645],
	[.707106781186548, .707106781186547],
	[.634393284163645, .773010453362737],
	[.555570233019602, .831469612302545],
	[.471396736825998, .881921264348355],
	[.38268343236509, .923879532511287],
	[.290284677254462, .956940335732209],
	[.195090322016128, .98078528040323],
	[.098017140329561, .995184726672197],
	[0, 1],
	[-.098017140329561, .995184726672197],
	[-.195090322016128, .98078528040323],
	[-.290284677254462, .956940335732209],
	[-.38268343236509, .923879532511287],
	[-.471396736825998, .881921264348355],
	[-.555570233019602, .831469612302545],
	[-.634393284163645, .773010453362737],
	[-.707106781186547, .707106781186548],
	[-.773010453362737, .634393284163645],
	[-.831469612302545, .555570233019602],
	[-.881921264348355, .471396736825998],
	[-.923879532511287, .38268343236509],
	[-.956940335732209, .290284677254462],
	[-.98078528040323, .195090322016129],
	[-.995184726672197, .098017140329561],
	[-1, 0],
	[-.995184726672197, -.098017140329561],
	[-.98078528040323, -.195090322016128],
	[-.956940335732209, -.290284677254462],
	[-.923879532511287, -.38268343236509],
	[-.881921264348355, -.471396736825998],
	[-.831469612302545, -.555570233019602],
	[-.773010453362737, -.634393284163645],
	[-.707106781186548, -.707106781186547],
	[-.634393284163646, -.773010453362737],
	[-.555570233019602, -.831469612302545],
	[-.471396736825998, -.881921264348355],
	[-.38268343236509, -.923879532511287],
	[-.290284677254462, -.956940335732209],
	[-.195090322016129, -.98078528040323],
	[-.09801714032956, -.995184726672197],
	[0, -1],
	[.09801714032956, -.995184726672197],
	[.195090322016128, -.98078528040323],
	[.290284677254462, -.956940335732209],
	[.38268343236509, -.923879532511287],
	[.471396736825998, -.881921264348355],
	[.555570233019602, -.831469612302545],
	[.634393284163646, -.773010453362737],
	[.707106781186547, -.707106781186548],
	[.773010453362737, -.634393284163646],
	[.831469612302545, -.555570233019602],
	[.881921264348355, -.471396736825998],
	[.923879532511287, -.38268343236509],
	[.956940335732209, -.290284677254462],
	[.98078528040323, -.195090322016129],
	[.995184726672197, -.098017140329561]
];
/** Hazards in the same column share a timer, so a row of them moves together. */
var trapdoorSolid = (t, tx) => (t + tx * 53) % TIMED.trapdoor.period < TIMED.trapdoor.solid;
var gateOpen = (t, tx) => (t + tx * 53) % TIMED.gate.period < TIMED.gate.open;
/** 0 = quiet, 1 = steaming (a warning), 2 = throwing the marble up. */
function geyserPhase(t, tx, ty) {
	const p = (t + tx * 37 + ty * 91) % TIMED.geyser.period;
	return p < TIMED.geyser.warn ? 1 : p < TIMED.geyser.warn + TIMED.geyser.active ? 2 : 0;
}
/** True while a gust of wind is blowing (and, with `warn`, for the steps just before). */
function windBlowing(w, t, warn = false) {
	const wind = w.course.def.wind;
	if (!wind) return false;
	const p = t % wind.period;
	return warn ? p >= wind.period - wind.warn || p < wind.on : p < wind.on;
}
/** The floor's height (in tiles) at a point, or null for a gap or a wall. */
function floorAt(w, x, y) {
	const tx = Math.floor(x);
	const ty = Math.floor(y);
	const t = tileAt(w, tx, ty);
	if (t.ch === "." || t.ch === "=") return null;
	if (t.ch === "l" || t.ch === "d") {
		const lane = w.course.lanes[w.course.laneAt[ty * w.course.width + tx]];
		const at = lane.from + platformAt(lane, w.t);
		const u = lane.axis === "x" ? x : y;
		return u >= at && u < at + PLATFORM.size ? t.level * LEVEL : null;
	}
	if (!t.slope) return t.level * LEVEL;
	const u = x - tx;
	const v = y - ty;
	const down = t.slope === "E" ? u : t.slope === "W" ? 1 - u : t.slope === "S" ? v : 1 - v;
	return (t.level - down) * LEVEL;
}
var isWall = (w, x, y) => tileAt(w, Math.floor(x), Math.floor(y)).ch === "=";
/** True if the marble can't be there: a wall, or floor too far above it to step up onto. */
function blockedAt(w, s, x, y, axis, sign) {
	const R = BALL_RADIUS;
	const side = R * .7;
	for (let k = -1; k <= 1; k++) {
		const px = axis === "x" ? x + sign * R : x + k * side;
		const py = axis === "y" ? y + sign * R : y + k * side;
		if (isWall(w, px, py)) return true;
		const f = floorAt(w, px, py);
		if (f !== null && f > s.z + (s.grounded ? .3 : .02)) return true;
	}
	return false;
}
function newRun(w) {
	const { x, y } = w.course.start;
	return {
		x,
		y,
		z: floorAt(w, x, y) ?? 0,
		vx: 0,
		vy: 0,
		vz: 0,
		grounded: true,
		steps: 0,
		held: 0,
		penalty: 0,
		refundable: 0,
		bonus: 0,
		falls: 0,
		respawnX: x,
		respawnY: y,
		safeSpots: [],
		checkpoints: [],
		outcome: "running",
		finishSteps: 0,
		padCooldown: 0,
		gateChoices: w.course.gates.map(() => -1),
		pitStops: [],
		pitsPaid: [],
		gemsTaken: [],
		crumbles: [],
		boost: 0
	};
}
/** Time on the clock, in steps: count-up is the time so far; count-down is what is left. */
function clockSteps(w, s) {
	const used = s.steps + s.penalty;
	return w.mode === "up" ? used : w.course.def.hardSeconds * 60 + s.bonus - used;
}
function fall(w, s) {
	s.falls++;
	s.penalty += 120;
	s.refundable = 120;
	const spots = s.safeSpots;
	let spot = -1;
	for (let i = spots.length - 2; i >= 0; i -= 2) if (spots[i + 1] <= s.steps - 60) {
		spot = spots[i];
		break;
	}
	const W = w.course.width;
	s.x = spot >= 0 ? spot % W + .5 : s.respawnX;
	s.y = spot >= 0 ? Math.floor(spot / W) + .5 : s.respawnY;
	s.z = floorAt(w, s.x, s.y) ?? 0;
	s.safeSpots = [Math.floor(s.y) * W + Math.floor(s.x), s.steps - 60];
	s.vx = s.vy = s.vz = 0;
	s.boost = 0;
	s.grounded = true;
}
function checkClock(w, s) {
	if (s.outcome !== "running") return;
	const left = clockSteps(w, s);
	if (w.mode === "down" ? left <= 0 : left >= 18e3) s.outcome = "timeout";
}
/** Plays one 1/60-second step with one input. Changes `s`. Does nothing once the run is over. */
function stepRun(w, s, input) {
	if (s.outcome !== "running") return;
	if (input === 9) {
		s.held++;
		return;
	}
	if (input === 11) {
		const stop = s.pitStops[s.pitStops.length - 1];
		if (stop !== void 0 && !s.pitsPaid.includes(stop)) {
			s.pitsPaid.push(stop);
			s.penalty -= w.course.pitValue[stop];
		}
		return;
	}
	if (input === 10) {
		s.penalty -= s.refundable;
		s.refundable = 0;
		return;
	}
	const c = w.course;
	s.steps++;
	w.t = s.steps;
	for (let i = s.crumbles.length - 2; i >= 0; i -= 2) if (w.t >= s.crumbles[i + 1] + CRUMBLE.warn + CRUMBLE.gone) s.crumbles.splice(i, 2);
	w.crumbles = s.crumbles;
	const dir = DIRS[input] ?? DIRS[0];
	const here = tileAt(w, Math.floor(s.x), Math.floor(s.y));
	let max = SURFACES.normal.max;
	if (s.grounded && (here.ch === "l" || here.ch === "d")) {
		const lane = c.lanes[c.laneAt[Math.floor(s.y) * c.width + Math.floor(s.x)]];
		const moved = platformAt(lane, w.t) - platformAt(lane, w.t - 1);
		if (lane.axis === "x") s.x += moved;
		else s.y += moved;
	}
	if (s.grounded) {
		const surf = SURFACES[here.surface];
		max = surf.max;
		let ax = dir[0] * 9 * surf.steer;
		let ay = dir[1] * 9 * surf.steer;
		if (here.slope) {
			const g = 9 * LEVEL;
			if (here.slope === "E") ax += g;
			else if (here.slope === "W") ax -= g;
			else if (here.slope === "S") ay += g;
			else ay -= g;
		}
		const belt = CONVEYORS[here.ch];
		if (belt) {
			ax += belt[0] * 6;
			ay += belt[1] * 6;
		}
		s.vx = (s.vx + ax * DT) * (1 - surf.drag);
		s.vy = (s.vy + ay * DT) * (1 - surf.drag);
		const launch = BOOSTS[here.ch];
		if (launch) {
			const along = s.vx * launch[0] + s.vy * launch[1];
			if (along < BOOST.speed) {
				s.vx += launch[0] * (BOOST.speed - along);
				s.vy += launch[1] * (BOOST.speed - along);
			}
			s.boost = BOOST.steps;
		}
	} else {
		s.vx += dir[0] * 9 * AIR_STEER * DT;
		s.vy += dir[1] * 9 * AIR_STEER * DT;
		s.vz -= 18 * DT;
	}
	const wind = c.def.wind;
	if (wind && s.steps % wind.period < wind.on) {
		s.vx += wind.dx * wind.force * DT;
		s.vy += wind.dy * wind.force * DT;
	}
	if (s.boost > 0) {
		s.boost--;
		max = BOOST.speed;
	}
	const v2 = s.vx * s.vx + s.vy * s.vy;
	if (v2 > max * max) {
		const k = max / Math.sqrt(v2);
		s.vx *= k;
		s.vy *= k;
	}
	const nx = s.x + s.vx * DT;
	if (s.vx !== 0 && blockedAt(w, s, nx, s.y, "x", s.vx > 0 ? 1 : -1)) s.vx = -s.vx * BOUNCE;
	else s.x = nx;
	const ny = s.y + s.vy * DT;
	if (s.vy !== 0 && blockedAt(w, s, s.x, ny, "y", s.vy > 0 ? 1 : -1)) s.vy = -s.vy * BOUNCE;
	else s.y = ny;
	const floor = floorAt(w, s.x, s.y);
	let gone = false;
	if (s.grounded) {
		if (floor === null || floor < s.z - .3) {
			s.grounded = false;
			s.vz = 0;
		} else s.z = floor;
	}
	if (!s.grounded) {
		s.z += s.vz * DT;
		if (floor !== null && s.z <= floor) {
			if (-s.vz > 14) gone = true;
			else {
				s.z = floor;
				s.vz = 0;
				s.grounded = true;
			}
		}
		if (s.z < c.floorMin - 1.5) gone = true;
	}
	if (gone) {
		fall(w, s);
		checkClock(w, s);
		return;
	}
	if (s.padCooldown > 0) s.padCooldown--;
	const tx = Math.floor(s.x);
	const ty = Math.floor(s.y);
	const on = tileAt(w, tx, ty);
	if (s.grounded && !on.slope && on.surface !== "ice" && !".=fqtgjbewnoxldryRLUV".includes(on.ch)) {
		const id = ty * c.width + tx;
		const spots = s.safeSpots;
		if (spots[spots.length - 2] !== id) {
			spots.push(id, s.steps);
			if (spots.length > 32) spots.splice(0, 2);
		}
	}
	if (on.ch === "x" && s.grounded) {
		const id = ty * c.width + tx;
		let known = false;
		for (let i = 0; i < s.crumbles.length; i += 2) if (s.crumbles[i] === id) known = true;
		if (!known) s.crumbles.push(id, s.steps);
	}
	if (s.grounded) for (const sw of c.sweepers) sweep(w, s, sw.x, sw.y, sw.level, sw.offset);
	const tunnel = c.tunnelAt[ty * c.width + tx];
	if (tunnel) {
		const gate = tunnel - 1 >> 3;
		if (s.gateChoices[gate] < 0) s.gateChoices[gate] = tunnel - 1 & 7;
	}
	if (w.rightGems.length) for (const id of w.rightGems) {
		if (s.gemsTaken.includes(id)) continue;
		const gem = c.gemList[id];
		const gx = s.x - gem.x;
		const gy = s.y - gem.y;
		if (gx * gx + gy * gy >= .25) continue;
		s.gemsTaken.push(id);
		if (s.gemsTaken.length <= 5) s.penalty -= 60;
	}
	if (on.ch === "b" || on.ch === "y") {
		const cx = tx + .5;
		const cy = ty + .5;
		const dx = s.x - cx;
		const dy = s.y - cy;
		const d2 = dx * dx + dy * dy;
		if (d2 < .2025) {
			const d = Math.sqrt(d2);
			const nxv = d < 1e-6 ? 0 : dx / d;
			const nyv = d < 1e-6 ? -1 : dy / d;
			s.x = cx + nxv * BUMPER_RADIUS;
			s.y = cy + nyv * BUMPER_RADIUS;
			s.vx = nxv * BUMPER_SPEED;
			s.vy = nyv * BUMPER_SPEED;
		}
	} else if (on.ch === "g" && s.grounded && s.padCooldown === 0 && geyserPhase(s.steps, tx, ty) === 2) {
		s.grounded = false;
		s.vz = 7 * TIMED.geyser.boost;
		s.padCooldown = 30;
	} else if (on.ch === "j" && s.grounded && s.padCooldown === 0) {
		s.grounded = false;
		s.vz = 7;
		s.padCooldown = 30;
	} else if (on.ch === "c") {
		const id = ty * c.width + tx;
		if (!s.checkpoints.includes(id)) {
			s.checkpoints.push(id);
			if (!s.pitStops.includes(c.pitAt[id])) s.pitStops.push(c.pitAt[id]);
			s.respawnX = tx + .5;
			s.respawnY = ty + .5;
			if (w.mode === "down") s.bonus += 300;
		}
	} else if (on.ch === "k" || on.ch === "h") {
		const stop = c.pitAt[ty * c.width + tx];
		if (!s.pitStops.includes(stop)) s.pitStops.push(stop);
	} else if (on.ch === "f") {
		s.outcome = "finished";
		s.finishSteps = s.steps + s.penalty;
		return;
	}
	checkClock(w, s);
}
/** A sweeper's bar shoves a marble it touches out to the side (forwards, if the bar is coming towards it). */
function sweep(w, s, cx, cy, level, offset) {
	const L = SWEEPER.length;
	const reach = L + BALL_RADIUS + SWEEPER.thick;
	const dx = s.x - cx;
	const dy = s.y - cy;
	if (dx > reach || dx < -reach || dy > reach || dy < -reach || s.z > level * .5 + .4) return;
	const [cs, sn] = sweeperAngle(w.t, offset);
	const a = dx * cs + dy * sn;
	const d = -dx * sn + dy * cs;
	const near = BALL_RADIUS + SWEEPER.thick;
	if (a > L + .05 || a < -L - .05 || d >= near || d <= -near) return;
	const side = d >= 0 ? 1 : -1;
	const nx = -sn * side;
	const ny = cs * side;
	const oldX = s.x;
	const oldY = s.y;
	s.x += nx * (near - d * side);
	s.y += ny * (near - d * side);
	if (isWall(w, s.x, s.y)) {
		s.x = oldX;
		s.y = oldY;
	}
	const into = s.vx * nx + s.vy * ny;
	const want = (a >= 0 ? 1 : -1) === side ? SWEEPER.push : 0;
	if (into < want) {
		s.vx += nx * (want - into);
		s.vy += ny * (want - into);
	}
}
/** Plays a recorded run from the start. Returns null if the inputs aren't well made. */
function replay(course, runs, options = {}) {
	const w = makeWorld(course, options);
	const s = newRun(w);
	let total = 0;
	for (const [code, n] of runs) {
		if (!Number.isInteger(code) || code < 0 || code > 11 || !Number.isInteger(n) || n < 1) return null;
		total += n;
		if (total > 21600) return null;
	}
	for (const [code, n] of runs) {
		for (let i = 0; i < n && s.outcome === "running"; i++) stepRun(w, s, code);
		if (s.outcome !== "running") break;
	}
	return {
		outcome: s.outcome === "running" ? "unfinished" : s.outcome,
		finishSteps: s.outcome === "finished" ? s.finishSteps : 0,
		falls: s.falls,
		checkpoints: s.checkpoints.length,
		held: s.held,
		steps: s.steps,
		state: s
	};
}
/** Medal for a finish time in clock steps, or null. */
function medalFor(course, finishSteps, maths = false) {
	const sec = finishSteps / 60;
	const m = course.def.medals;
	return sec <= (maths ? m.goldMaths ?? m.gold : m.gold) ? "gold" : sec <= m.silver ? "silver" : sec <= m.bronze ? "bronze" : null;
}
/** The floor's height (in tiles) under a point, or null over a gap or a wall. For drawing. */
function floorHeightAt(w, x, y) {
	return floorAt(w, x, y);
}
//#endregion
//#region src/maths/FocusNote.tsx
var import_jsx_runtime = require_jsx_runtime();
/** "Your teacher picked ×6 until Friday": why the questions are what they are. Nothing when there is no focus. */
function FocusNote({ focus, now }) {
	const text = focusNote(focus, now);
	if (!text) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "focus-note",
		role: "status",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				children: "🎯"
			}),
			" ",
			text
		]
	});
}
//#endregion
//#region src/games/marble/hundred.ts
/** Whether the pupil picked the Hundred Marble (Century Club look). Kept on this device only; colours only, no effect on a run. */
var KEY$1 = "marble-hundred-look";
function loadHundred() {
	try {
		return localStorage.getItem(KEY$1) === "1";
	} catch {
		return false;
	}
}
function saveHundred(on) {
	try {
		localStorage.setItem(KEY$1, on ? "1" : "0");
	} catch {}
}
//#endregion
//#region src/games/marble/bests.ts
var KEY = "marble-rush-bests-v1";
/** One copy per student: the school's devices are shared. Without a student it is the old shared key. Runs with maths are kept apart. */
var keyFor = (player, maths = false) => `${KEY}${maths ? "-maths" : ""}${player ? `:${player}` : ""}`;
function loadBests(player, maths = false) {
	try {
		const raw = JSON.parse(localStorage.getItem(keyFor(player, maths)) ?? "{}");
		if (!raw || typeof raw !== "object") return {};
		const out = {};
		for (const [id, v] of Object.entries(raw)) {
			const r = v ?? {};
			const ok = (n) => typeof n === "number" && Number.isInteger(n) && n > 0 && n < 1e6;
			out[id] = {
				...ok(r.up) ? { up: r.up } : {},
				...ok(r.down) ? { down: r.down } : {}
			};
		}
		return out;
	} catch {
		return {};
	}
}
/** Records a finish. Returns the new bests and whether this was a personal best. */
function withFinish(bests, courseId, mode, steps) {
	const old = bests[courseId]?.[mode];
	const isBest = old === void 0 || steps < old;
	if (!isBest) return {
		bests,
		isBest
	};
	return {
		bests: {
			...bests,
			[courseId]: {
				...bests[courseId],
				[mode]: steps
			}
		},
		isBest
	};
}
function saveBests(bests, player, maths = false) {
	try {
		localStorage.setItem(keyFor(player, maths), JSON.stringify(bests));
	} catch {}
}
/** 4.5 seconds → "0:04.50"; for a clock in steps. */
function formatSteps(steps) {
	const total = Math.max(0, Math.floor(steps * 100 / 60));
	const cs = total % 100;
	const sec = Math.floor(total / 100) % 60;
	return `${Math.floor(total / 6e3)}:${String(sec).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
}
/** The faster time of each, for every course and mode in either set (a server copy and a device copy). */
function mergeBests(a, b) {
	const out = {};
	for (const id of /* @__PURE__ */ new Set([...Object.keys(a), ...Object.keys(b)])) {
		const pick = (x, y) => x === void 0 ? y : y === void 0 ? x : Math.min(x, y);
		const up = pick(a[id]?.up, b[id]?.up);
		const down = pick(a[id]?.down, b[id]?.down);
		out[id] = {
			...up !== void 0 ? { up } : {},
			...down !== void 0 ? { down } : {}
		};
	}
	return out;
}
//#endregion
//#region src/games/marble/HowToPlay.tsx
var seconds = (steps) => Math.round(steps / 60);
/**
* The words of "How to play", for a 9-year-old. Every number is read from the game's settings (shared/marble/config.ts),
* never typed in twice. Short sections, two or three short lines each. The maths part is about what it asks and what it never does.
*/
function HowToPlayBody({ mathsAllowed }) {
	const fall = seconds(120);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "marble-howto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Steer your marble down a track as fast as you can. The clock counts up, and you win a bronze, silver or gold medal for your time." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "mh-steer",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						id: "mh-steer",
						children: "Steering"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Use the ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "arrow keys" }),
						" or ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "W A S D" }),
						". On a touch screen or with a mouse, drag the way you want to roll. A thumb stick shows up on a touch screen, and you can move it to the other side. On an iPad or tablet you can press ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Steer: Stick" }),
						" to switch to ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Tilt" }),
						": hold it how you like and tip it the way you want to roll. Press ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Level" }),
						" if it feels off."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "P" }),
						" or ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "Esc" }),
						" pauses. ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", { children: "R" }),
						" starts again."
					] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "mh-falls",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					id: "mh-falls",
					children: "Falling off"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Roll off the edge, or land too hard, and you’re put back on the track a little behind where you fell. A fall costs ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [fall, " seconds"] }),
					", never the whole run."
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "mh-floor",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						id: "mh-floor",
						children: "The ground"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Ice" }),
						" is slippery, so start turning early. ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Mud" }),
						" is sticky and slow. ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Bumpers" }),
						" bounce you. ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Jump pads" }),
						" and",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "geysers" }),
						" throw you into the air. ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Conveyor belts" }),
						" push you along. Watch for ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "crumbling floors" }),
						", ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "sweeping arms" }),
						" ",
						"and ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "gusts of wind" }),
						": they move in a pattern you can learn."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"On the machine courses: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "blue arrow strips" }),
						" launch you fast, ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "red brake pads" }),
						" slow you down, and",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "wooden boards" }),
						" shake and drop away if you stay on them. Hop on a ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "moving platform" }),
						" when it stops at your end and keep still while it carries you. A ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "turning bridge" }),
						" swings round: wait in the middle while it turns. ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Spinning bars" }),
						" shove you sideways."
					] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "mh-hard",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					id: "mh-hard",
					children: "Hard mode"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"After you finish a course you can try it against a countdown. Each checkpoint gives you ",
					seconds(300),
					" more seconds. If the clock runs out, nothing is lost."
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "mh-ghost",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					id: "mh-ghost",
					children: "Ghosts and two players"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Pick ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Race a ghost" }),
					" above the courses. A ghost is a see-through marble that plays back a recorded run: ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "My best" }),
					" is your own best run, ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Just ahead" }),
					" is the classmate just ahead of you, and ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Fastest" }),
					" is the fastest in your class. Nobody has to be online. On a computer you can also play ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "two players" }),
					" on one keyboard. That one isn’t saved."
				] })]
			}),
			mathsAllowed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "marble-howto__big",
					children: "Maths"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Your teacher decides if there are questions. The questions are the maths your class is working on, and a wrong answer ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "never costs you" }),
					" anything except a longer way round. Each gate asks a question and the right tunnel is the shortcut. Pit stops take 2 seconds off for a right answer, and the purple question stops take 1 second or half a second off."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": "mh-gate",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							id: "mh-gate",
							children: "Answer gates"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "A sign shows a question, then the track splits into tunnels with answers over them. Roll into the tunnel with the right answer: its shortcut door is open. A wrong tunnel is a dead end, so you have to back out and try another." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "When a question comes into view the game stops and waits (up to 10 seconds) until you press Go (or Enter), so you can read it. The clock stops too." })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": "mh-pit",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							id: "mh-pit",
							children: "Pit stops and question stops"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"At a checkpoint the clock stops and you get a question. A right answer takes ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [seconds(120), " seconds"] }),
							" off your time. You can always skip it."
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Every course also has two purple ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "question stops" }),
							" across the track. They work the same way: one takes ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "1 second" }),
							" off for a right answer and the other takes ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "half a second" }),
							" off (the sign over each one says which)."
						] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": "mh-rescue",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						id: "mh-rescue",
						children: "Rescue questions"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"If your teacher has them on, a fall asks a question. Get it right and the ",
						fall,
						" seconds the fall cost are given back. You won’t be asked more than once every",
						" ",
						seconds(1200),
						" seconds."
					] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": "mh-gems",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						id: "mh-gems",
						children: "Number gems"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"On some courses a sign shows a question and rows of gems carry answers. Roll through the right gem to take ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [seconds(60), " second"] }),
						" off, up to",
						" ",
						5,
						" a run. Roll through a wrong gem and nothing happens."
					] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": "mh-guess",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						id: "mh-guess",
						children: "Guess your time"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Before you roll you can guess how many seconds the run will take. Get within 10% and you win a star. It never changes your time." })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": "mh-records",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						id: "mh-records",
						children: "Your maths records"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "The answers to gates and to pit and rescue questions go into your maths records, like in the other games, so your teacher can see how you are doing. The gem questions and your time guesses are just for fun and are not saved. Times with maths have their own boards, apart from times without." })]
				})
			] }),
			!mathsAllowed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Without maths, an arrow at each gate shows you the shortcut." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "mh-saved",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					id: "mh-saved",
					children: "What is saved"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Your best time on each course, and the run itself so a ghost can replay it. Class boards show only player names and avatars, never real names." })]
			})
		]
	});
}
//#endregion
//#region src/games/marble/courseInfo.ts
var COURSE_INFO = [
	{
		id: "boulder-beach",
		playable: "boulder-beach",
		name: "Boulder Beach",
		place: "Moeraki Boulders, Otago",
		difficulty: 1,
		blurb: "A wide sandy path with giant round boulders. Learn to steer.",
		didYouKnow: "The Moeraki Boulders on Koekohe Beach are huge round stones that took millions of years to form, slowly, on the seabed."
	},
	{
		id: "crown-range",
		playable: "crown-range",
		name: "Crown Range Zig-Zag",
		place: "Crown Range Road, Central Otago",
		difficulty: 2,
		blurb: "Hairpin bends with rails all the way round, and a snow-pole slalom.",
		didYouKnow: "The Crown Range Road is the highest main road in New Zealand, about 1,076 metres above sea level."
	},
	{
		id: "geyser-valley",
		playable: "geyser-valley",
		name: "Geyser Valley",
		place: "Rotorua",
		difficulty: 3,
		blurb: "Geysers that puff you into the air, and popping mud pots.",
		didYouKnow: "Pōhutu Geyser at Te Puia, Rotorua, can shoot hot water as high as 30 metres."
	},
	{
		id: "glacier-run",
		playable: "glacier-run",
		name: "Glacier Run",
		place: "Franz Josef Glacier, West Coast",
		difficulty: 4,
		blurb: "Slippery ice at the top, then sticky mud and gravel at the bottom.",
		didYouKnow: "Franz Josef Glacier also has a Māori name, Kā Roimata o Hine Hūkatere, which means the tears of Hine Hūkatere."
	},
	{
		id: "windy-welly",
		playable: "windy-welly",
		name: "Windy Welly",
		place: "Wellington",
		difficulty: 5,
		blurb: "Conveyor belts, sweeping crane arms and gusts of wind on a wide wharf.",
		didYouKnow: "The Wellington Cable Car has carried people up the hill to Kelburn since 1902."
	},
	{
		id: "alpine-crossing",
		playable: "alpine-crossing",
		name: "Alpine Crossing",
		place: "Tongariro Alpine Crossing",
		difficulty: 6,
		blurb: "A railed mountain path, two crumbly rocks and a breeze, ending at the Emerald Lakes.",
		didYouKnow: "The Emerald Lakes get their bright colour from minerals washed into the water from the volcanic rock around them."
	},
	{
		id: "harbour-cranes",
		playable: "harbour-cranes",
		name: "Harbour Cranes",
		place: "Port of Tauranga, Bay of Plenty",
		difficulty: 4,
		blurb: "Boost strips, brake pads, wharf boards that crumble, and a crane platform to ride across the water.",
		didYouKnow: "The Port of Tauranga is the biggest port in New Zealand: more cargo goes through it than any other port in the country."
	},
	{
		id: "steampunk-works",
		playable: "steampunk-works",
		name: "Steampunk Works",
		place: "Steampunk HQ, Ōamaru",
		difficulty: 5,
		blurb: "Spinning sweeper arms, a turning bridge, a crumbling floor and a sliding platform.",
		didYouKnow: "Many of Ōamaru's old buildings are made of Ōamaru stone, a creamy white limestone dug from the ground near the town."
	},
	{
		id: "wide-hill",
		playable: "wide-hill",
		name: "Wide Hill",
		place: "Practice course",
		difficulty: 1,
		practice: true,
		blurb: "A wide, gentle track with rails all the way: a mud patch, a gate, a pit stop and two question stops."
	},
	{
		id: "gap-and-ice",
		playable: "gap-and-ice",
		name: "Gap and Ice",
		place: "Practice course",
		difficulty: 2,
		practice: true,
		blurb: "Jump a small gap, roll across the ice and dodge a bumper, with a gate, a pit stop and two question stops."
	}
];
var infoFor = (playableId) => COURSE_INFO.find((c) => c.playable === playableId);
//#endregion
//#region src/games/marble/palette.ts
/** Golden sand and driftwood, for the practice courses and Boulder Beach. */
var SAND = {
	floorA: 15255418,
	floorB: 14465127,
	side: 12160837,
	rail: 8018482,
	ice: 12576501,
	mud: 7162411,
	start: 3900150,
	checkpoint: 16436245,
	stop: 10980346,
	finishA: 16777215,
	finishB: 2042167,
	pad: 16347926,
	bumper: 14753096,
	door: 1483594,
	belt: 5398637,
	geyser: 11817737,
	trapdoor: 9133620,
	gate: 14427686,
	sky: 13625843,
	brake: 12131356,
	boost: 959977,
	crumble: 10776904,
	platform: 6583435,
	bridge: 9584654,
	sweeper: 14427686
};
var make = (over) => ({
	...SAND,
	...over
});
var PALETTES = {
	"crown-range": make({
		floorA: 10134961,
		floorB: 9148324,
		side: 7042691,
		rail: 15067115,
		sky: 14412542,
		start: 2450411
	}),
	"geyser-valley": make({
		floorA: 14262374,
		floorB: 13341018,
		side: 9067051,
		rail: 5978654,
		sky: 15983555,
		mud: 4864555,
		geyser: 8145437
	}),
	"glacier-run": make({
		floorA: 14939386,
		floorB: 13691637,
		side: 9357792,
		rail: 6000038,
		ice: 9425908,
		mud: 7166538,
		sky: 15398651
	}),
	"windy-welly": make({
		floorA: 12042441,
		floorB: 11121597,
		side: 7240326,
		rail: 3426654,
		sky: 13624302,
		gate: 16096779,
		belt: 3885657
	}),
	"harbour-cranes": make({
		floorA: 12174026,
		floorB: 11384511,
		side: 7041664,
		rail: 2046559,
		sky: 13494002,
		platform: 15357964,
		crumble: 10120002
	}),
	"steampunk-works": make({
		floorA: 15195331,
		floorB: 14471090,
		side: 9403740,
		rail: 4143667,
		sky: 15262160,
		bridge: 10576391,
		sweeper: 8138002,
		platform: 5722958,
		crumble: 11569754,
		start: 1013358
	}),
	"alpine-crossing": make({
		floorA: 11031871,
		floorB: 9849399,
		side: 5910050,
		rail: 3811878,
		sky: 14148848,
		trapdoor: 13666890,
		start: 3718648,
		checkpoint: 16638023
	})
};
function paletteFor(courseId) {
	return PALETTES[courseId] ?? SAND;
}
//#endregion
//#region src/games/marble/art/boulder-beach.webp
var boulder_beach_default = new URL("boulder-beach-BH4uUKVA.webp", import.meta.url).href;
//#endregion
//#region src/games/marble/art/boulder-beach-small.webp
var boulder_beach_small_default = new URL("boulder-beach-small-Kx7Sdigv.webp", import.meta.url).href;
//#endregion
//#region src/games/marble/art/crown-range.webp
var crown_range_default = new URL("crown-range-GlGtp-xQ.webp", import.meta.url).href;
//#endregion
//#region src/games/marble/art/crown-range-small.webp
var crown_range_small_default = new URL("crown-range-small-DkKf6mY1.webp", import.meta.url).href;
//#endregion
//#region src/games/marble/art/geyser-valley.webp
var geyser_valley_default = new URL("geyser-valley-0rDRy1uT.webp", import.meta.url).href;
//#endregion
//#region src/games/marble/art/geyser-valley-small.webp
var geyser_valley_small_default = new URL("geyser-valley-small-OKvsKKSd.webp", import.meta.url).href;
//#endregion
//#region src/games/marble/art/glacier-run.webp
var glacier_run_default = new URL("glacier-run-RJeXiyO3.webp", import.meta.url).href;
//#endregion
//#region src/games/marble/art/glacier-run-small.webp
var glacier_run_small_default = new URL("glacier-run-small-D39NYzMO.webp", import.meta.url).href;
//#endregion
//#region src/games/marble/art/windy-welly.webp
var windy_welly_default = new URL("windy-welly-DAVGFIyA.webp", import.meta.url).href;
//#endregion
//#region src/games/marble/art/windy-welly-small.webp
var windy_welly_small_default = new URL("windy-welly-small-CUx71CMh.webp", import.meta.url).href;
//#endregion
//#region src/games/marble/art/alpine-crossing.webp
var alpine_crossing_default = new URL("alpine-crossing-BDAU_4-L.webp", import.meta.url).href;
//#endregion
//#region src/games/marble/art/alpine-crossing-small.webp
var alpine_crossing_small_default = new URL("alpine-crossing-small-DKd6-9fd.webp", import.meta.url).href;
//#endregion
//#region src/games/marble/art/wide-hill.webp
var wide_hill_default = new URL("wide-hill-DpMaQz1j.webp", import.meta.url).href;
//#endregion
//#region src/games/marble/art/wide-hill-small.webp
var wide_hill_small_default = new URL("wide-hill-small-ctWWtKn9.webp", import.meta.url).href;
//#endregion
//#region src/games/marble/art/gap-and-ice.webp
var gap_and_ice_default = new URL("gap-and-ice-lcFGjk0_.webp", import.meta.url).href;
//#endregion
//#region src/games/marble/art/gap-and-ice-small.webp
var gap_and_ice_small_default = new URL("gap-and-ice-small-D_7g-QBM.webp", import.meta.url).href;
//#endregion
//#region src/games/marble/art/harbour-cranes.webp
var harbour_cranes_default = new URL("harbour-cranes-C1oUozPe.webp", import.meta.url).href;
//#endregion
//#region src/games/marble/art/harbour-cranes-small.webp
var harbour_cranes_small_default = new URL("harbour-cranes-small-Cdp112tv.webp", import.meta.url).href;
//#endregion
//#region src/games/marble/art/steampunk-works.webp
var steampunk_works_default = new URL("steampunk-works-DnYKN5VN.webp", import.meta.url).href;
//#endregion
//#region src/games/marble/art/steampunk-works-small.webp
var steampunk_works_small_default = new URL("steampunk-works-small-BeYkhFTl.webp", import.meta.url).href;
//#endregion
//#region src/games/marble/courseArt.ts
/**
* Course pictures for the picker cards and Play buttons.
*
* To add a course picture: put `<course-id>.webp` (big) and `<course-id>-small.webp` in `art/`, then add two
* import lines and one line in ART below. A course with no picture yet gets a soft gradient from its palette.
*/
/** One line per course that has a picture. */
var ART = {
	"boulder-beach": {
		card: boulder_beach_default,
		small: boulder_beach_small_default,
		focus: "center 75%"
	},
	"crown-range": {
		card: crown_range_default,
		small: crown_range_small_default
	},
	"geyser-valley": {
		card: geyser_valley_default,
		small: geyser_valley_small_default
	},
	"glacier-run": {
		card: glacier_run_default,
		small: glacier_run_small_default
	},
	"windy-welly": {
		card: windy_welly_default,
		small: windy_welly_small_default
	},
	"alpine-crossing": {
		card: alpine_crossing_default,
		small: alpine_crossing_small_default
	},
	"wide-hill": {
		card: wide_hill_default,
		small: wide_hill_small_default
	},
	"gap-and-ice": {
		card: gap_and_ice_default,
		small: gap_and_ice_small_default
	},
	"harbour-cranes": {
		card: harbour_cranes_default,
		small: harbour_cranes_small_default
	},
	"steampunk-works": {
		card: steampunk_works_default,
		small: steampunk_works_small_default
	}
};
/** The pictures for a course, or null if it has none yet. */
function courseArt(id) {
	return Object.prototype.hasOwnProperty.call(ART, id) ? ART[id] : null;
}
var hex = (n) => `#${n.toString(16).padStart(6, "0")}`;
/** A soft gradient from the course's colours (sky down to floor), for a course with no picture. */
function courseGradient(id) {
	const p = paletteFor(id);
	return `linear-gradient(160deg, ${hex(p.sky)} 0%, ${hex(p.floorA)} 100%)`;
}
/** The course's own colour, for thin borders. */
function courseAccent(id) {
	return hex(paletteFor(id).side);
}
//#endregion
//#region src/games/marble/HubButtons.tsx
/**
* Marble Rush fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to
* the hub and the sound switch sit in the course picker's top row instead.
*/
function HubButtons() {
	const { soundOn, setSoundOn } = useSound();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "mr-hubbtns",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: "mr-glass",
				href: "#/",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "⌂"
				}), " Hub"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MusicButton, { className: "mr-glass" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "mr-glass",
				"aria-pressed": soundOn,
				onClick: () => setSoundOn(!soundOn),
				title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: soundOn ? "🔊" : "🔇"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sr-only",
					children: "Sound"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "mr-glass" })
		]
	});
}
//#endregion
//#region src/games/marble/ghostCheck.ts
function checkGhost(course, mode, ghost) {
	if (!ghost) return null;
	try {
		const runs = decodeInputs(ghost.inputs);
		const r = runs && replay(course, runs, {
			mode,
			openDoors: ghost.doors,
			rightGems: ghost.gems
		});
		if (!r || r.outcome !== "finished") return null;
		return {
			...ghost,
			steps: r.finishSteps
		};
	} catch {
		return null;
	}
}
//#endregion
//#region src/games/marble/MarblePlay.tsx
var RunScreen = (0, import_react.lazy)(() => __vitePreload(() => import("./RunScreen-BlLfen-9.js").then((m) => ({ default: m.RunScreen })), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106]), import.meta.url));
var GHOST_CHOICES = [
	{
		value: "none",
		label: "None",
		hint: "No ghost: just you"
	},
	{
		value: "mine",
		label: "My best",
		hint: "Your own best run"
	},
	{
		value: "next",
		label: "Just ahead",
		hint: "The classmate just ahead of me"
	},
	{
		value: "top",
		label: "Fastest",
		hint: "The fastest in the class"
	}
];
var MEDAL_ICON = {
	gold: "🥇",
	silver: "🥈",
	bronze: "🥉"
};
var doneTodayText = (limit) => `That's all ${limit} runs for today. See you tomorrow!`;
/**
* `localMaths` is for the stand-alone preview (nobody signed in, no server): the questions are made and marked in this
* browser instead, so the gates and pit stops can be tried. It is never used in the real game.
*/
function MarbleRoot({ localMaths }) {
	const { profile } = useAuth();
	const player = profile?.id ?? "";
	const [plainBests, setPlainBests] = (0, import_react.useState)(() => loadBests(player));
	const [mathsBests, setMathsBests] = (0, import_react.useState)(() => loadBests(player, true));
	const [mathsSwitch, setMathsSwitch] = (0, import_react.useState)(localMaths ? "choose" : "off");
	const localQuestions = (0, import_react.useRef)([]);
	const [showHow, setShowHow] = (0, import_react.useState)(false);
	const [focus, setFocus] = (0, import_react.useState)(null);
	const [pick, setPick] = (0, import_react.useState)(null);
	const [ghostChoice, setGhostChoice] = (0, import_react.useState)("none");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const days = useCenturyDays();
	const [wearPick, setWearPick] = (0, import_react.useState)(loadHundred);
	const hundredOpen = hasUnlock("marble-hundred", days ?? 0);
	const hundred = wearPick && hundredOpen;
	const [saves, setSaves] = (0, import_react.useState)(0);
	const wonLine = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
		games: ["marble"],
		watch: saves || null,
		off: localMaths || !player
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
		games: ["marble"],
		watch: saves || null,
		off: localMaths || !player
	})] });
	const [note, setNote] = (0, import_react.useState)("");
	const [runsLeft, setRunsLeft] = (0, import_react.useState)(void 0);
	/** Today's runs: twice the normal on a Century Chest Double Turns Day. */
	const [runsLimit, setRunsLimit] = (0, import_react.useState)(10);
	const doneToday = runsLeft === 0;
	const runKey = pick ? `${pick.id}-${pick.mode}-${pick.round}` : "";
	const wantMaths = mathsSwitch !== "off";
	const bests = wantMaths ? mathsBests : plainBests;
	(0, import_react.useEffect)(() => {
		let current = true;
		if (!localMaths) {
			fetchMarbleSwitches().then((s) => current && setMathsSwitch(s.maths), () => void 0);
			fetchMyFocus().then((f) => current && setFocus(f), () => void 0);
		}
		return () => {
			current = false;
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (!player || localMaths) return;
		let current = true;
		fetchMarbleRunsLeft(setRunsLimit).then((left) => current && setRunsLeft(left));
		return () => {
			current = false;
		};
	}, [player, saves]);
	(0, import_react.useEffect)(() => {
		if (!player) return;
		let current = true;
		flushRuns(player).then(async () => {
			const [plain, withMaths] = await Promise.all([loadServerBests(false), loadServerBests(true)]);
			if (!current) return;
			if (plain) setPlainBests((have) => {
				const merged = mergeBests(have, plain);
				saveBests(merged, player);
				return merged;
			});
			if (withMaths) setMathsBests((have) => {
				const merged = mergeBests(have, withMaths);
				saveBests(merged, player, true);
				return merged;
			});
		});
		return () => {
			current = false;
		};
	}, [player]);
	const begin = async (id, mode, round, two = false) => {
		setNote("");
		if (doneToday) return;
		setBusy(true);
		const course = courseById(id);
		if (localMaths && !player && !two && wantMaths && course?.gates.length) {
			const { makeRunQuestions } = await __vitePreload(async () => {
				const { makeRunQuestions } = await import("./questions-BQszDssL.js");
				return { makeRunQuestions };
			}, __vite__mapDeps([107,55,15,16,17,18,56,57,1]), import.meta.url);
			const { runSetup, slotPlan } = await __vitePreload(async () => {
				const { runSetup, slotPlan } = await import("./maths-66ldHmIk.js").then((n) => n.n);
				return {
					runSetup,
					slotPlan
				};
			}, __vite__mapDeps([52,1]), import.meta.url);
			const list = makeRunQuestions({
				facts: [],
				settings: {}
			}, slotPlan(course).total, Math.random);
			localQuestions.current = list;
			setBusy(false);
			setPick({
				id,
				mode,
				round,
				ghost: null,
				two,
				started: null,
				setup: runSetup(course, `local-${Math.floor(Math.random() * 1e9)}`, list, true)
			});
			return;
		}
		const [reply, loaded] = await Promise.all([player && !two ? startRun(id, mode, wantMaths) : Promise.resolve(null), !two && ghostChoice !== "none" ? loadGhost(id, mode, ghostChoice, wantMaths) : Promise.resolve(null)]);
		if (reply === "done-today") {
			setBusy(false);
			setRunsLeft(0);
			setPick(null);
			return;
		}
		const started = reply;
		const ghost = course ? checkGhost(course, mode, loaded) : null;
		setBusy(false);
		if (!two && ghostChoice !== "none" && !ghost) setNote("No ghost to race on that course yet, so this one is just you.");
		if (player && !two && !started) setNote("We couldn’t reach the server, so this run is just for fun: it won’t be saved and has no maths questions.");
		if (!course) return;
		setPick({
			id,
			mode,
			round,
			ghost,
			two,
			started,
			setup: started ?? plainSetup(course)
		});
	};
	const course = pick ? courseById(pick.id) : void 0;
	const hasFinished = (id) => bests[id]?.up !== void 0 || plainBests[id]?.up !== void 0 || mathsBests[id]?.up !== void 0;
	if (pick && course) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
		fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "loading",
			role: "status",
			children: "Setting up the course…"
		}),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RunScreen, {
			course,
			mode: pick.mode,
			best: (pick.setup.maths ? mathsBests : plainBests)[pick.id]?.[pick.mode],
			canTryHard: true,
			ghost: pick.ghost,
			twoPlayer: pick.two,
			hundred,
			setup: pick.setup,
			readTime: true,
			onAnswer: (slot, answer, ms) => pick.started ? answerQuestion(pick.started, pick.id, pick.mode, slot, answer, ms) : localMaths ? markHere(localQuestions.current[slot], answer) : Promise.resolve(null),
			onDone: (run) => {
				if (run.outcome !== "finished" || pick.two) return { isBest: false };
				const withMaths = run.maths;
				const next = withFinish(withMaths ? mathsBests : plainBests, run.courseId, run.mode, run.steps);
				(withMaths ? setMathsBests : setPlainBests)(next.bests);
				saveBests(next.bests, player, withMaths);
				const inputs = encodeInputs(run.inputs);
				const started = pick.started;
				if (started && player) {
					enqueueRun(player, {
						seed: started.seed,
						stamp: started.stamp,
						course: run.courseId,
						mode: run.mode,
						inputs
					});
					flushRuns(player).then(() => setSaves((n) => n + 1));
				}
				return { isBest: next.isBest };
			},
			onAgain: () => void begin(pick.id, pick.mode, pick.round + 1, pick.two),
			onHard: () => void begin(pick.id, "down", pick.round + 1),
			onExit: () => setPick(null)
		}, runKey)
	}), wonLine] });
	if (showHow) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlay, {
		mathsAllowed: mathsSwitch !== "off",
		onBack: () => setShowHow(false)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CoursePicker, {
		onHowTo: () => setShowHow(true),
		bests,
		mathsSwitch,
		focus: wantMaths ? focus : null,
		wantMaths,
		onPlay: (id, mode, two) => void begin(id, mode, 0, two),
		hasFinished,
		ghostChoice,
		onGhostChoice: setGhostChoice,
		busy: busy || doneToday,
		note,
		runsLeft,
		runsLimit,
		hundredOpen,
		hundred,
		onHundred: (on) => {
			setWearPick(on);
			saveHundred(on);
		}
	}), wonLine] });
}
/**
* The whole game sits in one layer over the whole window, the hub's bar included (James, 18 Nov 2026: like Star
* Trader). The course picker sits on a big course painting; a run's track fills the window.
*/
function Window({ children }) {
	const art = courseArt("crown-range");
	const style = art ? { "--mr-art": `url("${art.card}")` } : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mr-window",
		style,
		children
	});
}
var MarblePlay = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarbleRoot, { localMaths: false }) });
/** The preview marks its own questions. */
async function markHere(question, answer) {
	const { markQuestion, sameAnswer } = await __vitePreload(async () => {
		const { markQuestion, sameAnswer } = await import("./questions-BQszDssL.js");
		return {
			markQuestion,
			sameAnswer
		};
	}, __vite__mapDeps([107,55,15,16,17,18,56,57,1]), import.meta.url);
	const marked = markQuestion(question);
	return marked ? {
		right: sameAnswer(answer, marked.answer),
		answer: marked.answer
	} : null;
}
/** The How to play screen: its own page with a Back button; the heading takes the focus so a screen reader starts there. */
function HowToPlay({ mathsAllowed, onBack }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	const root = (0, import_react.useRef)(null);
	useGameKeys(root);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "marble-picker marble-howto-screen",
		ref: root,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				ref: heading,
				tabIndex: -1,
				children: "How to play Marble Rush"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "marble-picker__panel",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlayBody, { mathsAllowed })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "button button--play",
				"data-key": "enter esc",
				onClick: onBack,
				children: "Back to the courses"
			})
		]
	});
}
function CoursePicker({ onHowTo, bests, mathsSwitch, focus, wantMaths, onPlay, hasFinished, ghostChoice, onGhostChoice, busy, note, runsLeft, runsLimit, hundredOpen, hundred, onHundred }) {
	const root = (0, import_react.useRef)(null);
	useGameKeys(root);
	const real = (0, import_react.useMemo)(() => COURSE_INFO.filter((c) => !c.practice), []);
	const practice = (0, import_react.useMemo)(() => COURSE_INFO.filter((c) => c.practice), []);
	const card = (c) => {
		const course = c.playable ? courseById(c.playable) : void 0;
		const best = bests[c.id]?.up ?? (c.playable ? bests[c.playable]?.up : void 0);
		const bestHard = c.playable ? bests[c.playable]?.down : void 0;
		const medal = course && best !== void 0 ? medalFor(course, best, wantMaths) : null;
		const slot = [...real, ...practice].indexOf(c);
		const art = courseArt(c.id);
		const style = {
			"--course-grad": courseGradient(c.id),
			"--course-accent": courseAccent(c.id),
			...art ? {
				"--course-art": `url("${art.small}")`,
				"--course-focus": art.focus ?? "center 65%"
			} : {}
		};
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: `marble-course${art ? " marble-course--art" : ""}`,
			style,
			children: [art && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				className: "marble-course__pic",
				src: art.small,
				alt: "",
				loading: "lazy",
				decoding: "async"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "marble-course__body",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "marble-course__head",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: c.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "marble-course__level",
							"aria-label": `Difficulty ${c.difficulty} out of 6`,
							children: ["●".repeat(c.difficulty), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "○".repeat(6 - c.difficulty)
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "marble-course__place",
						children: c.place
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: c.blurb }),
					c.didYouKnow && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
						className: "marble-course__know",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", { children: "Did you know?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: c.didYouKnow })]
					}),
					course ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "marble-course__best",
							children: [best !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Best: ",
								formatSteps(best),
								" ",
								medal && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-label": `${medal} medal`,
									children: MEDAL_ICON[medal]
								})
							] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "No time yet" }), bestHard !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [" · 🔥 ", formatSteps(bestHard)] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "marble-course__buttons",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "button button--play",
									"data-key": slot < 9 ? String(slot + 1) : void 0,
									disabled: busy,
									onClick: () => onPlay(course.def.id, "up"),
									children: [
										slot < 9 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: String(slot + 1) }),
										"Play ",
										c.name
									]
								}),
								hasFinished(course.def.id) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "button button--light",
									disabled: busy,
									onClick: () => onPlay(course.def.id, "down"),
									children: "Hard mode 🔥"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "button button--light",
									disabled: busy,
									onClick: () => onPlay(course.def.id, "up", true),
									"aria-label": `Two players on ${c.name}`,
									children: "2 players 👥"
								})
							]
						}),
						!c.practice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BoardPanel, {
							course: course.def.id,
							name: c.name,
							defaultMaths: wantMaths,
							showMaths: mathsSwitch !== "off"
						})
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "marble-course__soon",
						children: "Coming soon"
					})
				]
			})]
		}, c.id);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "marble-picker",
		ref: root,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "marble-picker__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Marble Rush" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "marble-picker__tools",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light",
						onClick: onHowTo,
						children: "How to play"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubButtons, {})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "marble-picker__bar",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "marble-ghost",
						role: "radiogroup",
						"aria-labelledby": "marble-ghost-label",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							id: "marble-ghost-label",
							className: "marble-ghost__label",
							title: "A ghost is a see-through marble that replays a recorded run. Nobody has to be online.",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "👻"
							}), " Race a ghost"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "marble-ghost__choices",
							children: GHOST_CHOICES.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "marble-ghost__choice",
								title: g.hint,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "radio",
									name: "marble-ghost",
									value: g.value,
									checked: ghostChoice === g.value,
									onChange: () => onGhostChoice(g.value)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: g.label })]
							}, g.value))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "marble-ghost",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "marble-ghost__label",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: hundred,
									disabled: !hundredOpen,
									onChange: (e) => onHundred(e.target.checked)
								}),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "💯"
								}),
								" Wear the Hundred Marble"
							]
						}), !hundredOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CenturyLock, { unlock: "marble-hundred" })]
					}),
					runsLeft !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "marble-picker__runs",
						children: runsLeft === null ? "🔵 Unlimited runs today" : runsLeft === 0 ? `🔵 ${doneTodayText(runsLimit)}` : `🔵 ${runsLeft} of ${runsLimit} runs left today`
					}),
					busy && runsLeft !== 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "status",
						children: "Setting up your run…"
					}),
					note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "status",
						children: note
					}),
					mathsSwitch !== "off" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FocusNote, { focus })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "marble-picker__heading",
				children: "Courses"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "marble-courses",
				children: real.map(card)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "marble-picker__heading",
				children: "Practice courses"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "marble-courses",
				children: practice.map(card)
			})
		]
	});
}
/** The class's fastest times on one course, loaded when the panel is opened. */
function BoardPanel({ course, name, defaultMaths, showMaths }) {
	const [mode, setMode] = (0, import_react.useState)("up");
	const [maths, setMaths] = (0, import_react.useState)(defaultMaths);
	(0, import_react.useEffect)(() => setMaths(defaultMaths), [defaultMaths]);
	const [open, setOpen] = (0, import_react.useState)(false);
	const [board, setBoard] = (0, import_react.useState)(void 0);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		let current = true;
		setBoard(void 0);
		loadBoard(course, mode, maths).then((b) => current && setBoard(b));
		return () => {
			current = false;
		};
	}, [
		open,
		course,
		mode,
		maths
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
		className: "marble-board",
		onToggle: (e) => setOpen(e.currentTarget.open),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", { children: "Class board" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "marble-board__modes",
				role: "group",
				"aria-label": `Board for ${name}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light",
					"aria-pressed": mode === "up",
					onClick: () => setMode("up"),
					children: "Medal runs"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light",
					"aria-pressed": mode === "down",
					onClick: () => setMode("down"),
					children: "Hard mode 🔥"
				})]
			}),
			showMaths && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "marble-board__modes",
				role: "group",
				"aria-label": "With or without maths",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light",
					"aria-pressed": !maths,
					onClick: () => setMaths(false),
					children: "Without maths"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--light",
					"aria-pressed": maths,
					onClick: () => setMaths(true),
					children: "With maths"
				})]
			}),
			board === void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				children: "Loading…"
			}),
			board === null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "The board can’t be reached right now." }),
			board && board.top.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No times yet. Be the first!" }),
			board && board.top.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "marble-board__list",
				children: board.top.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: row.me ? "marble-board__me" : void 0,
					value: row.rank,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
							avatar: row.avatar,
							size: 24
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [row.name, row.me ? " (you)" : ""] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatSteps(row.steps) })
					]
				}, row.rank))
			}),
			board?.me && board.me.rank > 10 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"You are number ",
				board.me.rank,
				" of ",
				board.total,
				": ",
				formatSteps(board.me.steps),
				"."
			] }),
			board && !board.me && board.total > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Finish this course to get on the board." })
		]
	});
}
//#endregion
export { makeWorld as A, formatSteps as C, floorHeightAt as D, clockSteps as E, trapdoorSolid as F, windBlowing as I, decodeInputs as L, newRun as M, MarblePlay, platformAt as N, gateOpen as O, stepRun as P, inputPlayer as R, infoFor as S, bridgePhase as T, crown_range_small_default as _, gap_and_ice_small_default as a, boulder_beach_default as b, wide_hill_default as c, windy_welly_small_default as d, windy_welly_default as f, geyser_valley_default as g, geyser_valley_small_default as h, harbour_cranes_default as i, medalFor as j, geyserPhase as k, alpine_crossing_small_default as l, glacier_run_default as m, steampunk_works_default as n, gap_and_ice_default as o, glacier_run_small_default as p, harbour_cranes_small_default as r, wide_hill_small_default as s, steampunk_works_small_default as t, alpine_crossing_default as u, crown_range_default as v, DIRS as w, paletteFor as x, boulder_beach_small_default as y, pushInput as z };

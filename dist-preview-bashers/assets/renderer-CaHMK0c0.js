import { A as RESPAWN_LOW, C as DT, F as WINGS, M as UNDERWATER, P as WALL_WIDTH, _ as ANSWER_RESPAWN_ROOM, j as SPRING_BOUNCE, k as RESPAWN_BACK, v as BIRD_HALF, y as BIRD_SIZE } from "./levels--oYHrn-u.js";
import { n as century_lark_glide_default, t as century_trail_default } from "./century-trail-Bvtz_V0B.js";
import { c as golds2, f as levelsFinished2, i as bossesClean, r as bossesBeaten, s as golds, u as levelRecord } from "./collection-DoCFdfue.js";
function newRun(course) {
	return {
		t: 0,
		x: 2,
		y: 5,
		vy: 0,
		mode: "hover",
		hover: "start",
		bumps: 0,
		nextWall: 0,
		perches: 0,
		picks: course.signs.map(() => null),
		got: course.presents.map(() => false),
		outcome: "running",
		...course.springs ? { bounces: 0 } : {},
		...course.portals ? { ported: course.portals.map(() => false) } : {},
		...course.keys ? { keys: course.keys.map(() => false) } : {}
	};
}
/** 0 to 1 and back, smoothed at the ends, over `period` steps: a sliding wall's position. No sin, so it is exact everywhere. */
function wave(t, period, offset) {
	const p = (t + offset) % period / period;
	const tri = p < .5 ? p * 2 : 2 - p * 2;
	return tri * tri * (3 - 2 * tri);
}
/** The wall's openings at step `t` (a sliding wall moves them all together). */
function gapsAt(wall, t) {
	if (wall.breathe) {
		const k = 1 - wall.breathe.amp * wave(t, wall.breathe.period, wall.breathe.offset);
		return wall.gaps.map((g) => ({
			y: g.y,
			h: g.h * k
		}));
	}
	if (wall.spin) {
		const g = wall.gaps[0];
		const shift = wall.spin.amp * (2 * wave(t, wall.spin.period, wall.spin.offset) - 1);
		const a = g.y - Math.abs(shift);
		const b = g.y + Math.abs(shift);
		if (b - a <= g.h) return [{
			y: g.y,
			h: b - a + g.h
		}];
		return [{
			y: a,
			h: g.h
		}, {
			y: b,
			h: g.h
		}];
	}
	if (!wall.slide) return wall.gaps;
	const shift = wall.slide.amp * (2 * wave(t, wall.slide.period, wall.slide.offset) - 1);
	return wall.gaps.map((g) => ({
		y: g.y + shift,
		h: g.h
	}));
}
/**
* The wall's openings at step `t` for this run: a gate wall is wide open once its key is grabbed. Use this (not gapsAt)
* wherever there is a run state.
*/
function wallGaps(wall, t, s) {
	if (wall.gate && s?.keys?.[wall.gate.key]) return [wall.gate.open];
	return gapsAt(wall, t);
}
/** Is a timed zone (gust, steam) on at step `t`? Untimed zones always are. */
function zoneOn(zone, t) {
	return !zone.timed || (t + zone.timed.offset) % zone.timed.period < zone.timed.on;
}
function inside(y, g) {
	return y - .3 >= g.y - g.h / 2 && y + .3 <= g.y + g.h / 2;
}
/** Where a bumped bird comes back: in front of the wall it hit (or was heading for), in the middle of its nearest opening. */
function respawn(course, s) {
	const wall = course.walls[s.nextWall];
	if (wall) {
		const before = s.nextWall > 0 ? course.walls[s.nextWall - 1].x + WALL_WIDTH : 2;
		if (wall.answer !== void 0) {
			s.x = before + ANSWER_RESPAWN_ROOM;
			s.y = 5 - RESPAWN_LOW;
		} else {
			s.x = wall.x - (wall.x - before) * RESPAWN_BACK;
			const gaps = wallGaps(wall, s.t, s);
			s.y = gaps.reduce((best, g) => Math.abs(g.y - 5) < Math.abs(best.y - 5) ? g : best, gaps[0]).y - RESPAWN_LOW;
		}
	} else {
		const last = course.walls[course.walls.length - 1];
		s.x = Math.max(last.x + WALL_WIDTH + .5, s.x - 1.5);
		s.y = 5;
	}
	s.vy = 0;
	s.mode = "hover";
	s.hover = "bump";
}
/**
* One step. `flap` is true if the player flapped this step. While hovering, a step without a flap does nothing
* (returns 'wait', no time passes).
*/
function stepRun(course, s, flap) {
	if (s.mode === "done") return null;
	if (s.mode === "hover") {
		if (!flap) return "wait";
		s.mode = "fly";
	}
	const wings = WINGS[course.def.pace];
	const water = course.def.features.includes("underwater");
	let gravity = wings.gravity * (water ? UNDERWATER.gravity : 1);
	const maxFall = wings.maxFall * (water ? UNDERWATER.maxFall : 1);
	let push = 0;
	for (const z of course.zones) if (s.x >= z.x0 && s.x <= z.x1 && zoneOn(z, s.t)) {
		push += z.push;
		gravity *= z.gravity;
	}
	const up = gravity < 0 ? -1 : 1;
	const lift = wings.lift * (water ? UNDERWATER.lift : 1);
	if (flap) s.vy = lift * up;
	s.vy += (push - gravity) * DT;
	if (up > 0) {
		if (s.vy < -maxFall) s.vy = -maxFall;
		if (s.vy > wings.lift * 1.5) s.vy = wings.lift * 1.5;
	} else {
		if (s.vy > maxFall) s.vy = maxFall;
		if (s.vy < -wings.lift * 1.5) s.vy = -wings.lift * 1.5;
	}
	s.y += s.vy * DT;
	s.x += course.speed * DT;
	s.t++;
	let event = null;
	if (s.y - .3 < 0 && course.springs?.some((sp) => s.x >= sp.x0 && s.x <= sp.x1)) {
		s.y = BIRD_HALF;
		s.vy = wings.lift * SPRING_BOUNCE;
		s.bounces = (s.bounces ?? 0) + 1;
		event = "spring";
	}
	for (const p of course.portals ?? []) {
		if (s.ported?.[p.i] || Math.abs(p.x - s.x) > .6 || Math.abs(p.y - s.y) > .6) continue;
		if (s.ported) s.ported[p.i] = true;
		s.y = p.toY;
		s.vy = 0;
		event = "portal";
	}
	for (const k of course.keys ?? []) {
		if (s.keys?.[k.i] || Math.abs(k.x - s.x) > .6 || Math.abs(k.y - s.y) > .6) continue;
		if (s.keys) s.keys[k.i] = true;
		event ??= "key";
	}
	while (s.nextWall < course.walls.length && course.walls[s.nextWall].x + 1.3 < s.x - .3) s.nextWall++;
	let bumped = s.y - .3 < 0 || s.y + .3 > 10;
	for (let w = s.nextWall; !bumped && w < course.walls.length; w++) {
		const wall = course.walls[w];
		if (wall.x > s.x + .3) break;
		const at = wallGaps(wall, s.t, s).findIndex((g) => inside(s.y, g));
		if (at < 0) bumped = true;
		else if (wall.answer !== void 0 && s.picks[wall.answer] === null) {
			s.picks[wall.answer] = at;
			event = "pick";
		}
	}
	if (bumped) {
		s.bumps++;
		respawn(course, s);
		return "bump";
	}
	for (const gift of course.presents) {
		if (s.got[gift.i] || Math.abs(gift.x - s.x) > .6 || Math.abs(gift.y - s.y) > .6) continue;
		s.got[gift.i] = true;
		event ??= "present";
	}
	const perch = course.perches[s.perches];
	if (perch && s.x >= perch.x) {
		s.x = perch.x;
		s.y = perch.y;
		s.vy = 0;
		s.perches++;
		s.mode = "hover";
		s.hover = "perch";
		return "perch";
	}
	if (s.x >= course.nestX) {
		s.mode = "done";
		s.outcome = "finished";
		return "finish";
	}
	if (s.t >= (course.maxSteps ?? 18e3)) {
		s.mode = "done";
		s.outcome = "timeout";
		return "finish";
	}
	return event;
}
/** Flaps as text for sending: each step number as the gap from the one before, in base 36, comma separated. */
function encodeFlaps(flaps) {
	let last = 0;
	return flaps.map((f) => {
		const d = f - last;
		last = f;
		return d.toString(36);
	}).join(",");
}
/** How many presents a run grabbed. */
var presentsGot = (s) => (s.got ?? []).filter(Boolean).length;
//#endregion
//#region shared/toonflap/workshop.ts
/**
* The Flyer Workshop (Expansion 2, docs/plans/toonflap-expansions/PLAN.md): a colour, a hat and a sticker for any
* unlocked flyer. Looks only: every flyer still has the fantail's hit box. Saved with the pupil's picks (`picks.looks`),
* checked by the server like the flyer and trail picks.
*/
/** Colours: a tint over the flyer's painting. Everyone has all of them. */
var COLOURS = [
	{
		id: "red",
		name: "Red",
		hex: "#e5484d"
	},
	{
		id: "orange",
		name: "Orange",
		hex: "#f76b15"
	},
	{
		id: "yellow",
		name: "Yellow",
		hex: "#ffc53d"
	},
	{
		id: "green",
		name: "Green",
		hex: "#30a46c"
	},
	{
		id: "teal",
		name: "Teal",
		hex: "#12a594"
	},
	{
		id: "blue",
		name: "Blue",
		hex: "#0090ff"
	},
	{
		id: "purple",
		name: "Purple",
		hex: "#8e4ec6"
	},
	{
		id: "pink",
		name: "Pink",
		hex: "#d6409f"
	}
];
var finished = (id) => (p) => levelRecord(p, id).finishes > 0;
var beat = (id) => (p) => (levelRecord(p, id).wins ?? 0) > 0;
var HATS = [
	{
		id: "party",
		name: "Party hat",
		emoji: "🥳"
	},
	{
		id: "cap",
		name: "Cap",
		emoji: "🧢"
	},
	{
		id: "bow",
		name: "Bow",
		emoji: "🎀"
	},
	{
		id: "top-hat",
		name: "Top hat",
		emoji: "🎩",
		how: "Finish Old Reel",
		earned: finished("reel")
	},
	{
		id: "crown",
		name: "Crown",
		emoji: "👑",
		how: "Gold on 5 levels",
		earned: (p) => golds(p) + golds2(p) >= 5
	},
	{
		id: "helmet",
		name: "Hero helmet",
		emoji: "⛑️",
		how: "Beat a boss",
		earned: (p) => bossesBeaten(p) >= 1
	},
	{
		id: "wizard",
		name: "Wizard hat",
		emoji: "🧙",
		how: "Beat all 4 bosses",
		earned: (p) => bossesBeaten(p) >= 4
	},
	{
		id: "santa",
		name: "Santa hat",
		emoji: "🎅",
		how: "Finish Christmas Coast",
		earned: finished("xmas")
	},
	{
		id: "bunny-ears",
		name: "Bunny ears",
		emoji: "🐰",
		how: "Finish Easter Egg Sky",
		earned: finished("easter")
	},
	{
		id: "beanie",
		name: "Winter beanie",
		emoji: "🧶",
		how: "Finish Matariki Sky",
		earned: finished("matariki")
	}
];
var STICKERS = [
	{
		id: "heart",
		name: "Heart",
		emoji: "❤️"
	},
	{
		id: "star",
		name: "Star",
		emoji: "⭐"
	},
	{
		id: "bolt",
		name: "Lightning",
		emoji: "⚡"
	},
	{
		id: "film",
		name: "Film",
		emoji: "🎞️",
		how: "Finish 5 World 2 levels",
		earned: (p) => levelsFinished2(p) >= 5
	},
	{
		id: "pow",
		name: "POW!",
		emoji: "💥",
		how: "Finish Pop Art City",
		earned: finished("popart")
	},
	{
		id: "rainbow",
		name: "Rainbow",
		emoji: "🌈",
		how: "Gold on all 10 World 1 levels",
		earned: (p) => golds(p) >= 10
	},
	{
		id: "cloud",
		name: "Storm cloud",
		emoji: "🌩️",
		how: "Beat Grumble Cloud",
		earned: beat("boss-grumble")
	},
	{
		id: "gear",
		name: "Gear",
		emoji: "⚙️",
		how: "Beat Robo Crow",
		earned: beat("boss-crow")
	},
	{
		id: "ink",
		name: "Ink splat",
		emoji: "🖋️",
		how: "Beat Ink Blob",
		earned: beat("boss-ink")
	},
	{
		id: "balloon",
		name: "Balloon",
		emoji: "🎈",
		how: "Beat the Big Balloon Baron",
		earned: beat("boss-baron")
	},
	{
		id: "medal",
		name: "Boss medal",
		emoji: "🏅",
		how: "Beat all 4 bosses with no bumps",
		earned: (p) => bossesClean(p) >= 4
	}
];
var hatsUnlocked = (p) => HATS.filter((h) => !h.earned || h.earned(p)).map((h) => h.id);
var stickersUnlocked = (p) => STICKERS.filter((h) => !h.earned || h.earned(p)).map((h) => h.id);
//#endregion
//#region src/games/toonflap/art/bosses/boss-baron-defeated.webp?url
var boss_baron_defeated_default = new URL("boss-baron-defeated-CHuvtxTm.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/bosses/boss-baron-hurt.webp?url
var boss_baron_hurt_default = new URL("boss-baron-hurt-uSXWciGv.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/bosses/boss-baron-idle.webp?url
var boss_baron_idle_default = new URL("boss-baron-idle-DWXz_4DJ.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/bosses/boss-crow-defeated.webp?url
var boss_crow_defeated_default = new URL("boss-crow-defeated-BC0D43H4.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/bosses/boss-crow-hurt.webp?url
var boss_crow_hurt_default = new URL("boss-crow-hurt-Cb1To7xF.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/bosses/boss-crow-idle.webp?url
var boss_crow_idle_default = new URL("boss-crow-idle-W3obTl4Y.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/bosses/boss-grumble-defeated.webp?url
var boss_grumble_defeated_default = new URL("boss-grumble-defeated-bMSoOO0R.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/bosses/boss-grumble-hurt.webp?url
var boss_grumble_hurt_default = new URL("boss-grumble-hurt-D1ZLtZzo.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/bosses/boss-grumble-idle.webp?url
var boss_grumble_idle_default = new URL("boss-grumble-idle-BCyOHDWm.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/bosses/boss-ink-defeated.webp?url
var boss_ink_defeated_default = new URL("boss-ink-defeated-DlILH5Ix.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/bosses/boss-ink-hurt.webp?url
var boss_ink_hurt_default = new URL("boss-ink-hurt-Jqa8Db1x.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/bosses/boss-ink-idle.webp?url
var boss_ink_idle_default = new URL("boss-ink-idle-B0pORVll.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/card-small.webp?url
var card_small_default = new URL("card-small-i_BPDsnX.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/card.webp?url
var card_default = new URL("card-BRj3Mzmo.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/extras/brick.webp?url
var brick_default = new URL("brick-D2nd0OQ5.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/extras/bubble.webp?url
var bubble_default = new URL("bubble-CE8MMNGp.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/extras/bump-stars.webp?url
var bump_stars_default = new URL("bump-stars-C--9uorZ.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/extras/comet.webp?url
var comet_default = new URL("comet-wugt4pr5.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/extras/egg-pickup.webp?url
var egg_pickup_default = new URL("egg-pickup-hYvMxkEA.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/extras/firefly.webp?url
var firefly_default = new URL("firefly-Db2RYhKM.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/extras/ghost.webp?url
var ghost_default = new URL("ghost-gmN3o79e.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/extras/gust.webp?url
var gust_default = new URL("gust-CLblUI8I.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/extras/jellyfish.webp?url
var jellyfish_default = new URL("jellyfish-Bf5U1c0d.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/extras/key.webp?url
var key_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/extras/portal.webp?url
var portal_default = new URL("portal-D4GnqSpX.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/extras/present.webp?url
var present_default$1 = new URL("present-5GMjSB2p.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/extras/spring.webp?url
var spring_default = new URL("spring-fEr5zZAv.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/extras/star-pickup.webp?url
var star_pickup_default = new URL("star-pickup-CO4v0Kqo.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/extras/steam.webp?url
var steam_default = new URL("steam-CoLhkXuV.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/extras/storm-cloud.webp?url
var storm_cloud_default = new URL("storm-cloud-BY7XbH7H.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/extras/throw-baron.webp?url
var throw_baron_default = new URL("throw-baron-45Z6H7u9.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/extras/throw-crow.webp?url
var throw_crow_default = new URL("throw-crow-BSh-QMAd.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/extras/throw-grumble.webp?url
var throw_grumble_default = new URL("throw-grumble-CZfwpzuL.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/extras/throw-ink.webp?url
var throw_ink_default = new URL("throw-ink-DlHw5NIf.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/baron-balloon-dizzy.webp?url
var baron_balloon_dizzy_default = new URL("baron-balloon-dizzy-DbY6A3qG.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/baron-balloon-glide.webp?url
var baron_balloon_glide_default = new URL("baron-balloon-glide-D8KYfIIZ.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/baron-balloon-up.webp?url
var baron_balloon_up_default = new URL("baron-balloon-up-CiCEKC2S.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/bathtub-boat-dizzy.webp?url
var bathtub_boat_dizzy_default = new URL("bathtub-boat-dizzy-Wg8dWV8I.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/bathtub-boat-glide.webp?url
var bathtub_boat_glide_default = new URL("bathtub-boat-glide-HY5B1JC0.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/bathtub-boat-up.webp?url
var bathtub_boat_up_default = new URL("bathtub-boat-up-DSq8hoy3.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/brick-biplane-dizzy.webp?url
var brick_biplane_dizzy_default = new URL("brick-biplane-dizzy-CRfLWbcB.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/brick-biplane-glide.webp?url
var brick_biplane_glide_default = new URL("brick-biplane-glide-CDWhIfJr.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/brick-biplane-up.webp?url
var brick_biplane_up_default = new URL("brick-biplane-up-BYlCsekR.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/bunny-copter-dizzy.webp?url
var bunny_copter_dizzy_default = new URL("bunny-copter-dizzy-eN7PRjoT.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/bunny-copter-glide.webp?url
var bunny_copter_glide_default = new URL("bunny-copter-glide-BQEnVK4I.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/bunny-copter-up.webp?url
var bunny_copter_up_default = new URL("bunny-copter-up-DH-RLuIl.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/donut-cruiser-dizzy.webp?url
var donut_cruiser_dizzy_default = new URL("donut-cruiser-dizzy-DjdM3TQv.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/donut-cruiser-glide.webp?url
var donut_cruiser_glide_default = new URL("donut-cruiser-glide-BqDJHBBq.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/donut-cruiser-up.webp?url
var donut_cruiser_up_default = new URL("donut-cruiser-up-D-aa6iOn.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/egg-pod-dizzy.webp?url
var egg_pod_dizzy_default = new URL("egg-pod-dizzy-BZXuY30x.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/egg-pod-glide.webp?url
var egg_pod_glide_default = new URL("egg-pod-glide-BRi4byP9.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/egg-pod-up.webp?url
var egg_pod_up_default = new URL("egg-pod-up-eeUZWhNr.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/elf-globe-glide.webp?url
var elf_globe_glide_default = new URL("elf-globe-glide-CTy6fsph.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/fantail-cheer.webp?url
var fantail_cheer_default = new URL("fantail-cheer-CUKcYJ1y.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/fantail-dizzy.webp?url
var fantail_dizzy_default = new URL("fantail-dizzy-Cwemsi-Q.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/fantail-glide.webp?url
var fantail_glide_default = new URL("fantail-glide-Bgn5RzQ4.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/fantail-perched.webp?url
var fantail_perched_default = new URL("fantail-perched-Dd2QOfBt.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/fantail-up.webp?url
var fantail_up_default = new URL("fantail-up-DKkCdxIB.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/grumpy-santa-glide.webp?url
var grumpy_santa_glide_default = new URL("grumpy-santa-glide-BlYczc8p.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/gummy-balloon-dizzy.webp?url
var gummy_balloon_dizzy_default = new URL("gummy-balloon-dizzy-CjwVnrBt.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/gummy-balloon-glide.webp?url
var gummy_balloon_glide_default = new URL("gummy-balloon-glide-BhV9n79z.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/gummy-balloon-up.webp?url
var gummy_balloon_up_default = new URL("gummy-balloon-up-DFC_1yRP.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/hero-pigeon-dizzy.webp?url
var hero_pigeon_dizzy_default = new URL("hero-pigeon-dizzy-Blz4Z3tr.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/hero-pigeon-glide.webp?url
var hero_pigeon_glide_default = new URL("hero-pigeon-glide-Glx1IfsD.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/hero-pigeon-up.webp?url
var hero_pigeon_up_default = new URL("hero-pigeon-up-DQZssQif.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/inky-dizzy.webp?url
var inky_dizzy_default = new URL("inky-dizzy-Ce6MkHQm.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/inky-glide.webp?url
var inky_glide_default = new URL("inky-glide-Cc5Ycn9y.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/inky-up.webp?url
var inky_up_default = new URL("inky-up-D665-_kw.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/jet-bot-dizzy.webp?url
var jet_bot_dizzy_default = new URL("jet-bot-dizzy-DB3PC5uG.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/jet-bot-glide.webp?url
var jet_bot_glide_default = new URL("jet-bot-glide-R2FBsOkL.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/jet-bot-up.webp?url
var jet_bot_up_default = new URL("jet-bot-up-BX6PUZlD.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/lantern-owl-dizzy.webp?url
var lantern_owl_dizzy_default = new URL("lantern-owl-dizzy-4N2BYmMy.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/lantern-owl-glide.webp?url
var lantern_owl_glide_default = new URL("lantern-owl-glide-C6MFZXLz.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/lantern-owl-up.webp?url
var lantern_owl_up_default = new URL("lantern-owl-up-DjWt1ZYG.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/lava-lizard-dizzy.webp?url
var lava_lizard_dizzy_default = new URL("lava-lizard-dizzy-DXgxh97P.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/lava-lizard-glide.webp?url
var lava_lizard_glide_default = new URL("lava-lizard-glide-DRYp9J-c.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/lava-lizard-up.webp?url
var lava_lizard_up_default = new URL("lava-lizard-up-Bd0A-0px.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/leaf-glider-dizzy.webp?url
var leaf_glider_dizzy_default = new URL("leaf-glider-dizzy-DHNkz5cW.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/leaf-glider-glide.webp?url
var leaf_glider_glide_default = new URL("leaf-glider-glide-CYRfJFWg.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/leaf-glider-up.webp?url
var leaf_glider_up_default = new URL("leaf-glider-up-Dovo2olU.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/little-grumble-dizzy.webp?url
var little_grumble_dizzy_default = new URL("little-grumble-dizzy-bTjdrGKh.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/little-grumble-glide.webp?url
var little_grumble_glide_default = new URL("throw-grumble-CZfwpzuL.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/little-grumble-up.webp?url
var little_grumble_up_default = new URL("little-grumble-up-zRjKRzGT.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/mini-van-dizzy.webp?url
var mini_van_dizzy_default = new URL("mini-van-dizzy-CfOMGomr.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/mini-van-glide.webp?url
var mini_van_glide_default = new URL("mini-van-glide-B38ZtcBU.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/mini-van-up.webp?url
var mini_van_up_default = new URL("mini-van-up-B6S-tqqy.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/mousetrap-glider-dizzy.webp?url
var mousetrap_glider_dizzy_default = new URL("mousetrap-glider-dizzy-CljSgvJZ.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/mousetrap-glider-glide.webp?url
var mousetrap_glider_glide_default = new URL("mousetrap-glider-glide-CcLuv44V.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/mousetrap-glider-up.webp?url
var mousetrap_glider_up_default = new URL("mousetrap-glider-up-ODUBJe8a.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/night-ruru-dizzy.webp?url
var night_ruru_dizzy_default = new URL("night-ruru-dizzy-CoDKNq7Y.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/night-ruru-glide.webp?url
var night_ruru_glide_default = new URL("night-ruru-glide-DPZIcoYL.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/night-ruru-up.webp?url
var night_ruru_up_default = new URL("night-ruru-up-aYI4UCB4.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/paper-kite-dizzy.webp?url
var paper_kite_dizzy_default = new URL("paper-kite-dizzy-DtQDYUkc.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/paper-kite-glide.webp?url
var paper_kite_glide_default = new URL("paper-kite-glide-DJBVJtV_.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/paper-kite-up.webp?url
var paper_kite_up_default = new URL("paper-kite-up-CUtNQ5C_.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/pixel-dragon-dizzy.webp?url
var pixel_dragon_dizzy_default = new URL("pixel-dragon-dizzy-BiVZtgWu.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/pixel-dragon-glide.webp?url
var pixel_dragon_glide_default = new URL("pixel-dragon-glide-BKU6YFqu.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/pixel-dragon-up.webp?url
var pixel_dragon_up_default = new URL("pixel-dragon-up-cWHvYip2.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/puppy-plane-dizzy.webp?url
var puppy_plane_dizzy_default = new URL("puppy-plane-dizzy-DE8dQIi0.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/puppy-plane-glide.webp?url
var puppy_plane_glide_default = new URL("puppy-plane-glide-Dhe-tWtS.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/puppy-plane-up.webp?url
var puppy_plane_up_default = new URL("puppy-plane-up-iTVR1yKY.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/rainbow-dizzy.webp?url
var rainbow_dizzy_default = new URL("rainbow-dizzy-z5QYR4ux.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/rainbow-glide.webp?url
var rainbow_glide_default = new URL("rainbow-glide-DIx9FIM3.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/rainbow-up.webp?url
var rainbow_up_default = new URL("rainbow-up-BfYAmOxL.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/robo-crow-dizzy.webp?url
var robo_crow_dizzy_default = new URL("robo-crow-dizzy-DwHoupf6.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/robo-crow-glide.webp?url
var robo_crow_glide_default = new URL("robo-crow-glide-CsuCon0-.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/robo-crow-up.webp?url
var robo_crow_up_default = new URL("robo-crow-up-Bv6ehqHN.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/rocket-carrot-dizzy.webp?url
var rocket_carrot_dizzy_default = new URL("rocket-carrot-dizzy-DW3RBvAa.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/rocket-carrot-glide.webp?url
var rocket_carrot_glide_default = new URL("rocket-carrot-glide-CBEXi1Yf.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/rocket-carrot-up.webp?url
var rocket_carrot_up_default = new URL("rocket-carrot-up-Cj2r6Amg.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/santa-fantail-dizzy.webp?url
var santa_fantail_dizzy_default = new URL("santa-fantail-dizzy-BtDcASsQ.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/santa-fantail-glide.webp?url
var santa_fantail_glide_default = new URL("santa-fantail-glide-C6TN1LRk.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/santa-fantail-up.webp?url
var santa_fantail_up_default = new URL("santa-fantail-up-Bv8Poqxf.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/saucer-kid-dizzy.webp?url
var saucer_kid_dizzy_default = new URL("saucer-kid-dizzy-BSKZnQ61.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/saucer-kid-glide.webp?url
var saucer_kid_glide_default = new URL("saucer-kid-glide-CjhDATSD.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/saucer-kid-up.webp?url
var saucer_kid_up_default = new URL("saucer-kid-up-Coc8FP8A.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/silver-screen-dizzy.webp?url
var silver_screen_dizzy_default = new URL("silver-screen-dizzy-DN6TasyF.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/silver-screen-glide.webp?url
var silver_screen_glide_default = new URL("silver-screen-glide-C3gsucr1.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/silver-screen-up.webp?url
var silver_screen_up_default = new URL("silver-screen-up-CR1lHlir.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/star-kite-dizzy.webp?url
var star_kite_dizzy_default = new URL("star-kite-dizzy-DYdYLueU.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/star-kite-glide.webp?url
var star_kite_glide_default = new URL("star-kite-glide-D9YL2-0e.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/star-kite-up.webp?url
var star_kite_up_default = new URL("star-kite-up-6voeIrZu.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/super-toaster-dizzy.webp?url
var super_toaster_dizzy_default = new URL("super-toaster-dizzy-Crcp--R8.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/super-toaster-glide.webp?url
var super_toaster_glide_default = new URL("super-toaster-glide-BSaPIbMa.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/super-toaster-up.webp?url
var super_toaster_up_default = new URL("super-toaster-up-C1o2Z64-.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/surf-sleigh-dizzy.webp?url
var surf_sleigh_dizzy_default = new URL("surf-sleigh-dizzy-iuzhjTg1.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/surf-sleigh-glide.webp?url
var surf_sleigh_glide_default = new URL("surf-sleigh-glide-C2XYeA2t.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/surf-sleigh-up.webp?url
var surf_sleigh_up_default = new URL("surf-sleigh-up-CIhAkBq5.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/tin-copter-dizzy.webp?url
var tin_copter_dizzy_default = new URL("tin-copter-dizzy-DYLZRmA2.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/tin-copter-glide.webp?url
var tin_copter_glide_default = new URL("tin-copter-glide-CPnXw74s.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/tin-copter-up.webp?url
var tin_copter_up_default = new URL("tin-copter-up-CBde3nnn.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/toilet-rocket-dizzy.webp?url
var toilet_rocket_dizzy_default = new URL("toilet-rocket-dizzy-BWxVE4Eg.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/toilet-rocket-glide.webp?url
var toilet_rocket_glide_default = new URL("toilet-rocket-glide-CvpkMpM_.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/toilet-rocket-up.webp?url
var toilet_rocket_up_default = new URL("toilet-rocket-up-EbKqU9xm.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/unicycle-bird-dizzy.webp?url
var unicycle_bird_dizzy_default = new URL("unicycle-bird-dizzy-D17mq7eQ.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/unicycle-bird-glide.webp?url
var unicycle_bird_glide_default = new URL("unicycle-bird-glide-D7RPlYs3.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/flyers/unicycle-bird-up.webp?url
var unicycle_bird_up_default = new URL("unicycle-bird-up-BZJ6md9M.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/hangar.webp?url
var hangar_default = new URL("hangar-D9s3V6lw.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/hats/hat-beanie.webp?url
var hat_beanie_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/hats/hat-bow.webp?url
var hat_bow_default = new URL("hat-bow-DlViYqou.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/hats/hat-bunny-ears.webp?url
var hat_bunny_ears_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/hats/hat-cap.webp?url
var hat_cap_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/hats/hat-crown.webp?url
var hat_crown_default = new URL("hat-crown-Dxr4ihH-.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/hats/hat-helmet.webp?url
var hat_helmet_default = new URL("hat-helmet-C_VROAnH.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/hats/hat-party.webp?url
var hat_party_default = "data:image/webp;base64,UklGRkIMAABXRUJQVlA4WAoAAAAQAAAAfwAAfwAAQUxQSCgEAAAB8Abbtmnbtrb1PsayjW3btm3btm3btu09Y/+ybds2Z/SoUaNE3joDvdV29CsiJqD4/85y7LxzDM3ZvPcD1fnD81SOX+QowB2+W3ymQfmZ4n7AHMCA3j37ZGZOMDP+WWbwcN+sDPxNRpu9nJqVbTHalTMiJzfI26LSHBlpPo/aMzbNyJk4HXSfOhtT4HSEnmzsrqojkg/OxalYRzAmycX+qjojxuZiITrj+riZi+aHeCeMTYtsTv6T1J5zU5mP4k68vUqrFRk9T9YBFszJ/FRtuf02ICdlD71tqGL5IqsDH0OtwXZFZptbI/0r6ZEpi+yOx1tweor8XorTojNddka6aNU4PzsHYS0hH5GZgb9IrRl7ZWZDjNalH/pnpfk+agNj9azMh9Gu641GTu6Vt4Uxf0amwWnf1ZORS2UdwJg0GyMQnTkzG3tjHZF8WCb6/yR1BGOnTKyJ0VnxTd8slC+hDmEsk4W5MDrterrMwT14xzBmysAkOF3Q9Rk4G+sCztjwhkvqhnFkeLthdFP6aUBwfb+RuoKxQXDLY3RXvNUIrXwe7xLG/KHNhtNt597QblD3cCYPbDxO943TAjsMq4FUDQlrwE+ijhXbhbUBVgvp0z5BNd+SaoGxWFALYdTTeaQMqbwXrwnODCFNjVNX0yUhXYjVBtfogEa4qK+xX0B7YzWSfugfTt9vpBphrBHOihh1Fm80gilfQrXCmCOYmXHq7dwezC2qG874UMbj1N04MpRjsNpJvw0IZEAvCRobBbIBloD0YTOM5odSAhgLhLEwRorOvWUU9+JJ4EwWxFQ4aRqnBXEplohUDQthhDmpGruHsC+WjPRN3wD6/yQlg7FyAKtjpCueL5Mrn8YTwpkpuTkxUjZdm9yd8qQQoxObBCftiv0TOwFLTPzQP6mhlUi9YpWktsWSc54vE+r7pZQcziwJrYgRgK5Pp3weD0DO2GRmxojQOCiZW4KQfhqQyAScGI01EzkKC0J6rZHE4F4pCIzZktgOI0rnlhT6fC6FgRidwBIYcRqH1q98Qh4I+m1A7WbFiNRYq3Y3yUMRbzVqNglOrMbcNTtGFoyrp15DfkPBIEbVal6caCvNUqvJUDjGFLVqPO8ejPvXzVoVi1AFU7FyUfNL6A2ll4uKujeuoVIYqrimUbuicSRYECZObhQpLv0L5gG4wypFokPPA3el5QZXjCnSnfIakCkZmeCeGYu0pz4PMFMCMgOun7Uskh+5wzuAm6tGcnPgjV3HFDE2pz/0LQA3c3VNbuYAbxw0Q7MItDnpZjd9x9/dKjOX2pLcrTLn7z9dv94kjSLevpOtePyDFa36v6ZVf+qEtafsV8Rd9hs/5/r7Xnjv+985rXvvuw9ffuAG80/SvyyyWDb7DZtkstnmm3e++eabd/7ZJ5s4dFCzLP5PE1ZQOCD0BwAAUCUAnQEqgACAAD5hLJNFpCKhlct8+EAGBLQAazUAnQf5v8jPYdqf9C/A3ry6Y+h/MN5l/4/oP9VnmCfpx0nvMB9t3vLelH0AP6H1D/oAeW/+7Hwjf2X/a/sv7Oua8/2btI/0WPr7wRQbX26/wt0u7OP7W+wer1jv6p3neEJ4T4odtOhR00miYNCzyTzyGK0vezPE18mz1OpWnDHVdzV+cEU3Uw/WWQRXoqhZBoJX/tWl222BeYZm+BpPrxc9gu9l3dxAWnaBNz7epi4hor1kxP5WOUM3SHSoJKNmt+ZkukW7FH9ExwqmSqAvIJlo/5pK5Hp3bfGvZ7p0hITlnNXZGWkDFXZsd/7rnwfDKkakDBHzCngIrSZ+HBEnDz58j9xs3Ku13sphDFQbz0sdyz8LLW+0AAD+/qU6tkLAV9yNybBqFyoZHI1d+hC6JowpAN+118X/ezLa2X+rrn8qfxGmv0iV7Mn+mED6pHlm/WLWT8ubmp1SxUr++mnGbHdYVL+1tU4mnHN/8mLLVXY6W5f0nAVrwskOGn5uAg1PvjKFw32AXx92Vz/eOgdNhwiUxIBtYTD/qZKJoqrifHAoWHSPQVtLDuLqwBL32tMA+zDmweGNZgZNe7IG6oordeYHTSQGXP8uHRn/XMNADio2U23Tlah2O6vY0LTA5Lgj9RgDxd5RbWZO9xRupahDTCFYiVjMz5h6oxuInxCEh0UQzeQywof9kEoAywAtg1PPT7Bpm3fxW3V3Y9i05vUJ84JDS9+Fp+0Ol2aTeQbgG0dwuq6nLkcN53TNtwcw7pi0PqTSsiOLfnRm3pDQI7+6yFJWQJ3lyabwUMAje+v8W/gLX7kysmyFVNNS4W3/SKIqp4r4YEni4pqP/9OVr5trM2pPlHX/EOEhAF9yxabYtxlJg4NTyrgO/YnofjF2SrVErmMdkr5aKzhhAi2hk1eukNdoRJ1O8eqEXtSJMT23NMIU35uWqut2B0rOsIf/dk+5S9kPqYVVfCHfm3U77TLiFG0l7jzWU25BfkaqGHx4OePtL9SXa04tXwsEmM3J+WR4620u+HsY/VRk3zBVgBuCkSzd1YKp7+fLKgSvsxBbTk0zAjgIw9iSrOJUUS2hjuPqy5h10dRyUPg+/NX3iY6Y9DPCATL3iV8kdekqaqcbs51ssHQNBZCxmljNxwGiS8lw+Ddh54Ug/0gP0LdALxR58ELWMICj/ii1iG24ZR7x9Pc6vdARuv47Sstx/dH0Xc7COH8enFQKJMNLrJaFr0LwwwjtUn09eOZe18tFC3WFjvzFPEPxlbHkxdmh6dCbaxeYYJFNEAZoDG3kK/hK2AMfdOPj2nNM4s+1QKn14EwtZQ/E/9qwW7cR17JQdTJV1hiL2khK+FncVYeCBecz2OWebgfN/vjsCJxVviMiW9lqzrHGZC9CK8B+CtjSFFOfjcGtUiry1QfyiTXvW6XD6EnZARDRxQ2lzxuy2r2l5RAUUVJv8Cr5S/XZPKnJaxYLX+50aNNxGgoiS0I3PcVSInmb6V8vH6NgSOCrVRJKmhDASUDp07afxot8N9dXkMWOnixoBQtP52st/6W6EhgHsXACzOKpOPrNB5O0NjBu3eS37R5gxweY+7qNji8BwIfoA55Z4/wCsk5yChmW8j9YEbX6V3RrALTgY+xqJnbDNc8/6NlsZhqREvl+cjjfccObMGN9XsDGpDkzpYq1xjZ/DHleZA+S9AP41PhjDFFNRRNvC95IqOG5SxSS8+g2wzypVp6/HN4shD6WG54y1Co3Ay7Nck/XPVWK+uw592y9Z93xcu0ELHy7MSTbz5M/mOxiL0s8sGa+J9njJ6NNUk8a4W991jc3UYRjY8zt2ZOlp2Y2aqV3hpZqAs3uTi4voXZMGkauGwM/NwESbzMNYIchcKrNKcZbD7OLx6B7y/OOsFh8wBpc0F1KPrxqhjPn47P2bcZMrfbjiaJNmSx8PpBj4APQSMuLFQ7BBtnXC3LrOy2bSjUncSdSJMMm6a0eKU56vtl5yziZOMzzqIgrowrggDzfqEd+U5Fgh7Rs+Oz5WrNT8dYtp7drf1hDcPdvSATQnIkNdIjtnM0uEleM2BFqczetT3/x8KlbK61AJ9JAJciIngDUpXmwrmgwJLgV5dF601s7G9IMqlCkp2Imh4C5ybjza+Ldz0JpOm1efDVs478qum+2QYtV0EZuR/QgFtRmiZRj4RfZ6w15LrX0mvJUM2f61Jd019P+iNCHmnFQ8xiSSXNpAQqaxQHY5jbP9DHHmZttoR9wYsD+99PflnH5lt/92avRRkBSLOty3G/S2TVaQ9a8RmwFM+yJw7oyXKc1Mdv/9Tuuj92qnLBc8m4hyqhM7VcfoRHzNi2dnhVqEnR++bm7obuo+9jSk47uJJH1dbHiR3k33yogRxNO0lTkHEn4ayUDt3nzOlqQs2++Ty0T89eIpm8XADjijt7lu+bBE1RYuEV4kJsZekEcIRcLxjEYhw0tzK+NypV37dtGPsMYG93Xgmhcff8J25grnnLhGhCa5vQ/zk/KSKu0MDY+T+LhRDPTSfuYutuFO+ydB7HFK8DweCfFpaj8ypfCyHS0N7ABzyH6UPFfYwKD25hWgddl4Ct1G/MHX8SpKcKf5y42fcxkVvmPZEEGcj3zfd/uRIhOMI2XwvR7xLaNzA6QkB/A1F6OEW9W5gc8qG2QvcCgEJcGKPY3lFAAAAA=";
//#endregion
//#region src/games/toonflap/art/hats/hat-santa.webp?url
var hat_santa_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/hats/hat-top-hat.webp?url
var hat_top_hat_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/hats/hat-wizard.webp?url
var hat_wizard_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/kids/gift-bottom.webp?url
var gift_bottom_default = new URL("gift-bottom-Byf3402c.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/kids/gift-middle.webp?url
var gift_middle_default = new URL("gift-middle-D3Qt9QSk.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/kids/gift-top.webp?url
var gift_top_default = new URL("gift-top-xS4nqaGv.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/kids/present.webp?url
var present_default = new URL("present-CwkAgCya.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/kids/santa.webp?url
var santa_default = new URL("santa-Bcyt2ZnB.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/kids/tree-bottom.webp?url
var tree_bottom_default = new URL("tree-bottom-BEpBKiqn.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/kids/tree-top.webp?url
var tree_top_default = new URL("tree-top-Dq2uMFeg.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/kids/trunk.webp?url
var trunk_default = new URL("trunk-DjOK1J6S.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/map.webp?url
var map_default = new URL("map-xhr3nubU.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/potion.webp?url
var potion_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/stickers/sticker-balloon.webp?url
var sticker_balloon_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/stickers/sticker-bolt.webp?url
var sticker_bolt_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/stickers/sticker-cloud.webp?url
var sticker_cloud_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/stickers/sticker-film.webp?url
var sticker_film_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/stickers/sticker-gear.webp?url
var sticker_gear_default = new URL("sticker-gear-oDzpszhR.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/stickers/sticker-heart.webp?url
var sticker_heart_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/stickers/sticker-ink.webp?url
var sticker_ink_default = "data:image/webp;base64,UklGRkILAABXRUJQVlA4WAoAAAAQAAAAfwAAfwAAQUxQSF4HAAABh8WgbSNJ68wef9D/MYiIXP7lOa85N4ScgzBExpBKkiTJkZRStko1pVNXPYHWtW1nJOtLV1Vj7OmxrW3b9ti2bdu2PZ33fe//WMmX9Jf02T6I6P8EuP+brfXt29CR1eY8gkufdlwtVwGDxR1VdJbYQNuY0kFNI6Ze7UIHddw0wZDOHVInwRJQBndII1FKpXlgj0pgnxMnGXTxiaYu3zC3b3ijDsRwf0XvoL5IUy5EHt1PUv9LaHMANWBWIWL+denND4hFYmF4WN8Rq4GJsqwIpj09dhEDiO4NqvmNGInWxoxwvkoRtrr0QQj1yrUopK8Q0mOGBTMBSdC4l8c2S7sa1BLzUc5HeQz4Z8UPXXLQOmGNS+/UZpYgtsmFvAEfhLE5TAfQT7J8QVxn2tPjU2ISY0YHtSyD7cn2ERJLbEzI8EeCsM157kESYla5oD/xM9NuWRoeqQJqdxv8tiAJkzyaXpoBqmyOwmqJzTwQfs0yBKVeGedVfYqB8arJ41METOBPF/pcxMe4GmWYYpIgttTrWwRQTjrP9YgJHOnvgq/eRj1QJmSYTJLxoOLR8swMEDZ4NNzUGG6/H7kC9hNTHzsb+X2TgjAvrXYCJWGNR2fg5V8VV8yRgqQhfO+3JQ3lzyih9SpK0moP9/25RZ1d5uYPFu7b89+IqN1c623EUkylr0/jSywF49wPg/p/uB2UlD0+eXZd9ZrEiyPbzTWuBUlCeTDAYzWCp5JoSrLxqKE9fnwDsaiKwFvt5ty426glYOhPlYTKMhRvFTURPJVR+dX2ghiJovRpP1dbApaAwa2Z4wdM+PMWSvsK23Prfo3YSBe2BeDc5DYsAROShfZWG5pT74cIvsbzagiu9bVZApiISmwEcLcxl2FvUPyNnkG4sSYp4SpHKjmMEZRMvcJwi9DQUM73zhL9AkZG42UtkNpjs9BQ9O8mn2jkWczIqnbQhToDCQ6F58smdWqIXFTp+cMlELLHjA6mFQ0PE0BvnD969R6gSvY2VrlgKw+x8MBESDRRMpsI26Nw3Am0CICpqhpZTUWA+ZELeG9hcjSJFeDN1oEu6DNloQLw6sLy95td2NUnWBmYwMudXw5sjFzwwxBKUOHcZ02umJtLQXj4buTCrDRVsgxDKb6ys8mFOWjrw9cPt3/S6NP1rlnxhBku0PdIfjK3R8qYhxiFF5a5QHuiYmYiwM6vhrQO+vwQKIVXu1gJZSYxiSakqlECDHKhrjNJAkREVZQSFPa6YKdb7FGiwrRwehJb+RjWNRz3H8SSquXxuBqQ++oZnqZl8bwxJNf48eLtO1dOnzV90TnQktDOQflGrQfQMkCYUhDn3O9oGSj7i+O2ISWAMrE4vc3KwPRZ78JEl9ESwHg6vCjuYDlgsKxXQU6VBGZw4OPOBag+wcoBxIDjH1VDewehPFWAh2+FVblpWiKAxjAnpGgLStlazLxwmncglK/FvBVI7ZunCGWseq+hXSLnomqtxwfrnoJSzsrEvJqnzNt87OKF85efvQQQo6TFluQzYkcbviJGaSuHc1kAiIjWm1HqyvE8lhGLkd3UykjYkcP7tJFdRQFEy8dmZ4suq2YyAZ5cewBo2Sit2XoZmQUu/tpajSqd3z+OlYtw1GVvJaspN96PXOr3aHFMEs1HVLvn0E0wL4E5Fef7LVoUIVXEDDCNYYrLMbqi6mHC3REu42G0EKbEu36ZMPbX3S8AVA24PNDl+jZtlqQxbG5yWScgRTCY09kl1iatvwvw6tgXDS7n1SD1wJ0pLnvjSwpoZpOcb0O31tb+Ta4df35N4qWvKy7H6DwantpYF3bzpyu2rv+he+TyPVkAYaEr0cp9LDiTLmUyECV04agr04VIikosomEsKZOW12YJpiSahbCgTDYh1Ctc/O+rD745ApaDiYiaz4oS+QqlXrg2JnL1o59iWUxIFEtSzpbH2wj1wrqqS+39TM3P4MnWNWuPCWgCFncti7dRq1PWON/3US/l5RdV55zrPF3RBGFpSfyAGoByNvKKrmMexp0eLrXHObTOlMFlEC1HDcBUezn/xUia6dNuzrN6BQUwu99SvJZjCInCHJfxZ+I04Rvn3eONGYBysVK03ncREs1eNWX5zcN40ejnpiN1KMcrxRr5CiFZWOGy/uoh7HIZW9rM6hCOV4s0UFBSlcHtsjSLW4ckEHMkKk6nxyipxq0o028esX2faUoaMbMLE51ESBcWucyTkRRlaKbOYikIfYvyKTFeU7J1NUsye1TJFF1HPTYUJLpp6mFI52zuMJLQxhyXfSOSYjyvFWMYiqdyzuXYioqZtXGnlsNXHigDizHdxEeYlYf7gMTbPVyOvczSxCYVYzteyuBcXJ+Nj/Xu/JrL9YiJx5hi7PRSuxzl41y1S4PLeSJxitGjGPPNR/jahX+AOEE4HRVjPB5qdyoFaLpGLKox9HfFrNwxTbKYMa6ITQepj993RR2JiIGJ8ocrZjRhxekTM7q44n4FmAHfuo568H7gzea+rgNv6d275v7/GlZQOCC+AwAAsCAAnQEqgACAAD5hKJBFJCKhlsquDEAGBLSEOAAVTH/mLWndfs3bjZef97r4GhyA14k5TgrwinswvP2BdMbG7mmbGDUckKCqpqcc/+TtPbmAw/uescYb2a02b/1dKMW5HmWzNglMK4hcFtVhuwB86sliQJxOefjZXC2IXLpRT+CXFqNreD+7QHvaPmQRTu4QbXha4PXF2vWXJEXudr2eIvFzFbU+g212rdTABowV8/KzLQNqXqSlWO0i+RT9MSg35IW7sHO1f1sE7b92GV8D0HaF3PPDb6PMlED0RCPXt6rMECZUAFI7CHoiZ6HeCxWq6Hv1GRU5qVm3ephxn9oQrEsDab81yWn2lGaiHugAAP7VyZ+LskUSTrZWAIbQJuLSkhNSKCnA9WJHhUupfoFbmeFyISg67ONE/uVEvzRqYZjIUNiUnKKHmtKa2rjHtB6wOkdA0KDU0dsmG/jgazxozouH84V4B/5fjFApvyLyqgmNDB7aQM4+hcf1V1uUSjRcj7JtGvLd8+H1aSssgvzKsLlo/EZjiPrB/gJIW8sk3tLXS93r2YsZYLR9QgCMGCGB0ePvXmB9XtN7cCgBrlc+kJYV4JL3Eg66i1mlBFQFFQ58TCMejW9IB+MhpQ5K+mPVK0hARXvh0FxD97h4briVxoDuB4PPPCTj1cyAh6h6SPPur49c2x3IqXv2p6TTIYKKk8I4ab0QuEC/YCR0c+3sNCbCQ5TCoURS76+I5kcqtprj/IMsAjuCnaQXbTcGyyc+EfRGPMzclPTTjp87GxioIRzsGII1kG71HuW91NJLyYVh0ZbFyfPaBk86MyNI6cPw+yJcI1XTt5UG0mdpcRoFmagO64/DSBXGes88tI3/oSJETrs25s02I4ERBOMPkoxTBs3lgiBRIe5GveRZFA2W2A8dEseHuOM6yzOvVH06xGDVn8SdivO+wK42Q2U/9wrG127k942FGoEinwPho6EzZheljL4ekIvAPH9dI+h+pi1L7utW4fPxAIx8yqmGis+9qGKCnp8PkM+l9ZH95bYvszVJWvsLa4/rLM71ci2ZYXikxkQTEc16rgwRDIR52hHMlbDP5voKsJUvQGr/DC5+3orA2THaOywa7ZmBgq16mTKlOBYb7zjHBA5xsWmqMrQkwgW33oyvRG79UFbusL23RvvUggByGd3hKgDbbNfn6rQXtcYbmciHJ13nnXdnYf//YKmsFxjFLi8sBbMWonQ+pkDTkujANLezbAtSRiqQ0WJl+uVNHU15A0O1POAAAA==";
//#endregion
//#region src/games/toonflap/art/stickers/sticker-medal.webp?url
var sticker_medal_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/stickers/sticker-pow.webp?url
var sticker_pow_default = new URL("sticker-pow-CcLZvtiP.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/stickers/sticker-rainbow.webp?url
var sticker_rainbow_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/stickers/sticker-star.webp?url
var sticker_star_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/trails/baubles.webp?url
var baubles_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/trails/candy-canes.webp?url
var candy_canes_default = "data:image/webp;base64,UklGRpQGAABXRUJQVlA4WAoAAAAQAAAAPwAAPwAAQUxQSFECAAABoDRhsGnb6YNn21Zs27ZtGyONNUplav0A284sbxTbNlZ1dXV9wdl99uqHcURMgKzPdiZvf9o11113zu7TumvE1DPfcBpXXzoz3fRbAUwHAtw+M1X3bDB1ml0NTu7kGf8Ergyrxm29LLO/pNBm4alejmm/oLRbuKuTYeSnKG0XTsxwD0r7ytR6O6JUub1a71PzGhgzau2NUrX45ZU6z7vF1Fw9ZHzYqTOdVj2CM7nOXmjEnfOmT97+PTxSfKM6Z8dMNxARGf2ee4R96lwdUi6RgQdSQifUOcUj5pMGLcQCyol1VuFN5g/I4MWhwsF1uu+bNxR2aDiFEtq2juzEXz6g8GZ3UPd9PGDMryRXg6oWpcyQwVujNDs+qpYc+AP/f3qmND7rFjCelfojd7ryhvNWdKRxKUqwcGKCoe+JOdPSzcQIGo9K+hvQiLJLuglqBJ2v+5m2uP/hC8ZciEaUiyXxoQC//EHYdWKi0apqSly5RRJvgwIeM+ZnOsH/FzcekMzHMZzb5ysz7dkCzk/9PL3n8eFQluW5EKWVlWl6X7u34PbbyDSjaVW5WNJ23nMbzv21fh7ZkRaUJZL5KHSowpxUx7VgPinTyD/wkKn9xRuS+XiUqPP/pZl6n7pHnJtvf+P2hZJ5P5Sg+4dd6Ujq7ltuEeVIyb4DStD9l1HZOm+4RQqXSvaFGEF3HZ/uUC8R5WZJfzIhY3a+/Tyi3Cf552OhTdaAzmq3Brcf+muArKTYAP+L/WSNPBhMVRWulzV05Uv8/9uDZI3tLD7tmkt3GCnrvwBWUDggHAQAAHAUAJ0BKkAAQAA+YSiORSQioRgLBgBABgS2AGaB/+iZy94R490z1d31K7ZnzGfsp1OPNd6nP0AOk+/c79TfaMrGvH3409r84Z9g/yHCzK0Mk8RPcW8QNHv6E+dT6e9gn9Vussl9jG8frHwxRAWzRN6QWDJYbIRaA+te3W90rk3XP0DJ2kPgiAx4nZc1vAJTC4H1r2EfssG7KGiliTQ44+itR7k83ikVy8zxRAAA/v3Wf8/8j//7ssAljZLiReErRE1rTwB2rVPrpjy3eEuLLOL+97r1LkTXmiUn54IpdQh6Cm77RP6HxDRxNiiszc//3nrDSofLbbh0SL7khAKDHWYLTRdhLEDDnWvQEXkvtjx/X9/DAX/2XLUW+Vh+qP6kf1j2mxuXDSfGbUiTz+q90/Nj1bNZbbdz8TW3hP3v0U9+EyyzU8rJhO+mV2ErH9nTjwz+vTq/2tqjwBkzwxAFbJkZA//BtjB9jtgi61cDAle3W+YR97yc/65uJXM2W/rmpRbiHnJMKY/4ERPTkVulOOc+vwrNhX88ncFo+ICa5bB6pfU+UvD70o4TmRF02ezfcf/yri7OgeGV7vATQX++/5a//5o+ugPKc2Jly5c48V+R7ZzBR9Z2RbUlhvmIu4rctI5zfU0H6jIJ/vrxA9dA0Jp2sw+Ek2JaICTYtqQ5NVOjVKjcwWVOJq37iAx2YVZJAqremF2YXCkQoS/SJKioKget43hsR5qToDDZs0GeJ/8kASnkCZnHM8j3b2KJteiYR14C5vLN3v9HR9Tv36HYNwxuwXduKxMKhD8LzYEwXFf4b9PqgvlU1uFPeeGy4xWYOYeqiAmjAr7xNzH5726z7gpCeBPaSlRJrQZVad0CTe5uIZdgaKxwTV/cdomF1NHd+I2bDUwUiDiYgmzhUTfaJA6L3KtEnFw+m5Pm78n7HyJGL6SRSx/6We03p0xABwoovaaX/jN8X/AnexSm3t3r/YURUAdNRHlfb66GAmUjOkWkdmlXt4ZbV6f8Kp6yLktl6wbNcs8liBxLhs2N0DUf88EOUhpyXIpoIl947XWBx7CPXRmDVYgvLNP6fhY4GzXbaGwTNW+L1R61gPbVEcHcpdczTK64xVSjjrYoLNKZkn/pAOk8+7CLb5EY3iAeWKKv5R+RSRcdPM7jenunhPs/BL3HTiJOXy/9BhO4cwN/HhLADH0ZqlkARN2FqwTWl6g5xguorZ2xn96UGSsM239tnYhdEXU7wcv0K2Sy5RtlJq0Ycu1y7YjHYtvFYnaBAgNKst4+3wr579VmCd4gOz0Y/N6sZth3yoa7b/qEmGH/77ZhiI+vI+yUwACM1debfFw7fz30pN6y2+L0wGHRnHZ7RD2DSk7nM9rlO16dju6Kbh5qL67BGsj3vCY4AAAA";
//#endregion
//#region src/games/toonflap/art/trails/cheese.webp?url
var cheese_default = "data:image/webp;base64,UklGRj4GAABXRUJQVlA4WAoAAAAQAAAAPwAAPwAAQUxQSOIBAAABkAPZtmlb+9x7v23bZmRFtm0j+vWz/37kzDZj27Yi29apXatWrZrB3ufirOxFETEBJl9joXqDF4ypGShJVh2+/wfcW2NKxi/VdMlHAGAiEgB7mgWxqrrwMwCyLHCFBLjRMxmXVKeTAIgEaTMBz/uk4lB45FuASZC5WOB170SuCk7+B1hGlsUCD9vnJDHgG2AFORQLHKmevRYPARLkWCywuFB2im0ArCCGTPjSMRsd/8EKYkrA9hKZJFcBhPiKBXVPr/B1WEGsWbC5cBrBUYSIvcXnhlENYaGQgDERw4U0QAhrE56h0AGEWO2ZoAYW9ZwFekgmOXMUYZ4zXNMcZ5Cmec4wTTOdXpqGOh019XXaKeIuTj2wGtRzqqohzDVuWShluWC8xViJRWtfwV8QFYJivsQTNUV95gJYBaFqxD41SyOWglSA0MA3GVYHy1FfNy2Cx4GnoZ77vnJgLXd8hQSignHSeIO3omW/zyxHqGRjRLE/sF4iYmYRkVgQ8iJM2TPInIlsJBExs4hIBiGPjDKmcssOvUbOXLRi28Ez1598+YPsCzNFAqXSST9IpAoWKVuhZp0W7boNGDF9Qd7yDYdOXX348nMoSDvsaOIdJFOFi5WuWK1B0/ZdB4yZN7d3cZM/FFZQOCA2BAAAMBUAnQEqQABAAD5dKI9FI6KhFgwHMDgFxLYAZGjgav9Efnd8PbZv+egDltPU15jfsA95n8ZuuA6jz0AP2A62X9xcIa/nPV0/FXKzt6Ypp1M50VwjR/Jz9P+pD/WOrt6LrlRALHCNKiRf+VyDeftm2xHV4RKl17QKqJufi3qe3HPVeW9mKRQZ3FmtDU90rivpFGObh4MWej2w+f/UF1k5tQ0GLcCU5x7d6V5UfrYupO9BwAD+/4YWKdAk0cjnFb+nn9fdAtY2b4HHvZgag4QFtXAqosLW5QBeP1aXG//sxpoeIx1Du//5SZeabtLPSD3p2gVbdMRnv6EvtpVVdBXOCia6HPENBnI2t81Xw3QrrP/cPeUplf16efa9kS/Rt8A5zv/W36tlsn37KQ2i3U6nJqm1nPOTKeDkoLirsuh7829aOe/HuPFP73LN8SrbsxkPnvdEG39wGCAg2F9K0f9y/3l//zmQSjwFAj01sp2NVAz8ZbyZ8358Q/jdy5ezjeBY+FKj5VnjmIQNSByubmVHIQpoyO/vzRH7eYdu7XGJhJkBG6fdvrDZvdO8FSuzr1TeI6ZEBMUjW08T/4Obe5v+4KZRrX3I2fyPQ33KWiR5ZppKngjhcjotlLLU7oVRksnANseK2YGBKsBH4GKw55UrOnZK87AmIwLAmbL3xLUY1aLZ0BKWFHpppb5bSHadm/xUB2Quos/Nw1jVliih9gaukQPGTNtdCjlFTVn5vu+JqpXfNwamPKb11D31cTUAWTJsqrxTLCIangq3f7+LXxG18BUF1nT4V5ubMQYESm27hp+8WJvuQSvqxCytBXuhV729E7CWy2Q9jfZ8Y+Wp5ckv9NSn7fjTiNwYLjfVaFOR8R88NKKY52u8ZvyZ1PSeDaySTCtWp1ncvmnd0f7Ivf+Ar+B6h3/ow0/cczIOE3j055HjLKmBCVYfWhfkGoJYF/9P/KpIZEHO5PZUATcHfe5u0W/Yfvl2kRrt3obH9Q0qUfhYoUSJ/xN3yyaPAywaGU3SHRwTHiq/kJn52yRdbiUrMquvVU+AugrCzfBDsqTsWu4twtPk3c7E8jRgeoInhhg1jCIzrhH/wajSHt/7wKh1Q/WXHnF3s7nJ6QjNrcWvITk5wFUjxDXmR5FHkp7fEVA9q0PSJTdvPABjFJaNWOtsHJvWcEutPXNr8Pk2l8Oi/whJx9bPtL9Cls+kCs9g+18r015NN3lnplC/H/mgtx193hf/xb4OxsDEleqA7+xQ0WacHTWk8I0RFkHWrO0TddEMUVUhS3bjSspaBXIl+xX0hNJ1ZS+cU7oLP8N7s7rlYTOkc4dZQjWc62P7bQ7sPp3sOO2VsPVRDG56nK+G4435iRnGZUDSqL3P78I3A/K9yO7avhv1Yzv72e6+yMBuIjJup0RLGn7/ef/LvPNHJG6Dqe9cp5uAAA==";
//#endregion
//#region src/games/toonflap/art/trails/cookies.webp?url
var cookies_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/trails/donut-crumbs.webp?url
var donut_crumbs_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/trails/film-strip.webp?url
var film_strip_default = "data:image/webp;base64,UklGRkQFAABXRUJQVlA4WAoAAAAQAAAAPwAAPwAAQUxQSMcBAAABBjmQbZu2tZ/t975t27Zt27ZtK2Ro5bZt+2eMXl3sOrWCdZ7O+szmiogJwH/xYhNXDEkRFLKQeHs5Q+lA8bjqz6malLCfN0INkPD1foiQOJptCswPM6spXkjYz+exM6igGU+pnirQfe32KTWjDYAu9P2rhpvLvjAP5TtK7oszQgzmWBpg+tBs491KhFUl4qJTW5whvDl+w9LCkF10NcJDX32ljHuJ5Te+v9pdyWD/ugjj4YwUk82QsFCT5yEAcuD15FuXr16/cFJVj+7ZjT3b1m3YjLVz5wAYM1rHjOyFntqtRUtF89o1Uatq6TJlSxYsBKQlp0AjWQYJnsLSHJt1IJu+nCKH1j1Tx7GC5JBQHwayYpJ6ievDioorIakvq0RWTndxrcW1+TVUlNSW1ZHUmDWQVE9c/d9ePdaaAnIqs46SKrH2v72OkiqzAZLKsYFyAlTiz2CApOJsvByLAmyqpPxsirjJ4maLW2591t3JticcSmFbKPcdADb7gRz6kMz6HD1w6OSZU6o37uHO40/48CUT8DEPpjLXEB4KIFxVI4GoWCAuRVULFC6EouW0bPlatVWbt26lbfuo9h03AdOXLF4SlY3/+ABWUDggVgMAABATAJ0BKkAAQAA+YSaPRSQiIRgKBnxABgS0ht5gQZz1nXkz2H5LDP77Z+NmiY/p/40fmBx4mPP85/Ov2k1hn89/tHJqfIvQi/tvnU/1/mP/Lf8l/wfcQ/kv9W/4f9p/c5MZ759O7znrbaKOKuNQtLiFnPirrNMAyAS//ABM5GGhdhVDs+a+lj/+jLQYFfs2JaB9OFDeLCvJx/NBlSSyg/hwAP7+BufUuAAGEN364jfd0fJehV4ayMq/5z6ObSYhQ5pOXpHXET/cPdli1mzrHk0T+eN/wpShx+/1olv7o5sB6b8eGzAPwZWTuo+EJHfvbM+6E+SkdlvQqfUkRKrE77//TvYWuix1G7hCok2cpER8dDT8qI7AZ/uR6fsgO7NQdby/KeKfPN+MibsuBczVJj5WCjzbSPcJAGpH7q6w+plvxhcIH6ITA9pKiayK37ZJpXugZRq9MwhSW/70MWiSUzmWAaVcXOjyGTfBexeyFHBnw9f4Uumo0nn4ITgv7l0daYm8cQCQWdqoqdf8TSLSyNnu8jfzkrAAzTigDl3pI96A2NkSbevBXBf/8YUAyeOXglZCAv74aVOarCJ43Lq0LWVcOB3FnfwFaQkkNFvWhzJt4m6+z2kBPptX7fW+tGpP+9SxJ6Nk/grsc3KUGE1mP39LGCsEopjm/4SD0JPMYvPGA4mTiWrv/Vu26RuS08vzbOWVu9gUN6YlBUnxIrnc1Pejgjb+kcbPEFszkqZTy4czp7A4I1HVQlfaw9/v+4Q1QxnN26UnkCR0sfCovJW0+cuu9Dqm0ahDgzAe9Iwir8BqKtEs+WazIN4eq9PXhPzYth9uaKzrygJPBag4A1OtXPELr6X/o4fL+WrKZZUY0Zr4Uw/5qQzSI5GPkkd1Xo7QII4hsn01pGGc+g0+NueezXGjf/aVvvyP1R8GAQcjo8zilkJBRgFUA+bjikFSLDN/sy6e1CjjMbhYqpdEpuw9sGvh8y9aX7u0mTmzvRCgv/+i8wwJ26GaqtvM/+Gx//zfMRnPyL+8WfYY85jtIH6Jv+glfv86Jzh6eGBi5xHUqf78Vn/AV/VR5rzMYWhZyBWMiYhlwfIKiVW0vMG9/8/I89PbwPY/6e1eECyPDf2ORUpoyWZAAAAA";
//#endregion
//#region src/games/toonflap/art/trails/flowers.webp?url
var flowers_default = "data:image/webp;base64,UklGRjYIAABXRUJQVlA4WAoAAAAQAAAAPwAAPwAAQUxQSGsCAAABoARtmyHZymPbtm3b9jkr27Z2trmzcW3btm12VPzxxx9/fIvKyqrJvNhGxASY/66l+y9dPriiMeVHrFzSr7R/JfcJ4mePIy57S3rWgABmZgBgZgaogVeVoASrMKysqOpRvrfASM34IJ8/PUHIkNDbn7tVshB92JtCBM0CkKK+lIcgU0blPKo669qj927vXsSUB2dVzpQYdPjJVy9Nq5hFqXOwR9Nrkmaj3HgxEk8WS1X9LzCJCBPwByFjEYBYRIjxU/kURX8Dwa6MPGQkEr4u5LYLBEfNA1fCWqciIvBdNVfQpRXIOzDqugwKgdDJZTfYP9bdDtsgCFCwK2EACEFG6G0p+KNoGCpfFoi1ByNQQfPYfA2GdUpsNcLBkthMDUdHxppBQlFUieX/XDQMkUeNtTtyQWiEujazA5H6J4RpJnkbgpxsXDu/wOqX/nWkhnEv/YGoTyqfVjDuDT9Vhe+jnZoBCs9VMNWhpLDAe82hQ9JJEAJU+bGArRgEQRLa2lqBwmDdaBseDI7ZBodz2NY4FNIFtoIkGgbq2sxqRCEwnjOJBT8A+6fQikmm5KtQ31S+r2VcC9xU8Us1Kmnc+4L8En3IpCym7KJZqTpEGJTGzEcuQRnZSwLhvfyp8l0Ek4gwAa9GmSjeUDCJCBN+KWvS51sJ+28Di1MmhPHl7sB+d2mTaflZ115+6nDfwqbAX9AsdIAx1edcf/mBzY1Nnj+qkgGjuvF3HCid6uf5PCqUY00VYYTxuSsisQhbNMLD+bwyYwFhZgHAzAw8Vdh43vAhxB8/g/j30/Ib/6uPWjimdj5TuuvM6W0Km/+vAFZQOCCkBQAA0BwAnQEqQABAAD5hKI5FJCKhFwtvGEAGBLYATpmJJxPTsJbgDzhRiNsX+wHqA/Xj9juxn/i/UA/on+j6y30APLm9lL+++dhd+v4PoOvWWU26S+836zhB9/egb/Mv8lvLGPu9w1NYmvwN/CvYA/lf+A89z6W88X0T/5fcI/l39r6zv7M+zp+yznQ/sHzuaTsHdtB83FTkDXwsWtFefkIENAc/vJBIvqqRQQL3/n+ys3lnnb86vwtpbsROLA2Jxs1b+cwp1fh2qJl96iglHxX5K6Z0fYpHzx16wwyKPCAf++S7D8i3tvvpiwB+IRo/HgAA/v/+GF4fH+v/BkmQvZE8D0JgZOp1i+Tc/vll/vex0H2g16jxzGgzee9qtLs1AtMOkpwMLrInyQ4lJ5xGEoHSmAixKCVx6+7EFdnbbeLsepjR8YbrWAN8Z6EbQbJpF+WHH1U7PXj8gn9RvrKqiviMSDRRF/e+yOTg5vwaJ/8018X3XfNt+rZRiVkpeIOG5Kmf/v+dHFWW99OpcKXOpf2bWGkbXrxj8DlEP7OvuV14TwlKjhHglH1RRH/NJCe7roo689wSYH3grV8k/YrV+IcjfAB2WyhpfrXkd6MyYLlKOd40t3/hi6GvH/HvI2VB2HieI/OQ54iK/7h9C/0vEW/48Gl1vI8Vvw2CdnFAFKPcs4LxTvJDwuew7MGXonjntEf4y1qW6mNaG+F5/hJP15wtcc6UZQsucIG5VjsZmSkYYZSExtwDZzw6/FwNjD8HtHicTQbZO/cz1h90yVAVi9aKPHuXljMTmu+9WXk9THbqUjOqzRP90MndEujXSFoK7kOpjvwRlR22Ul6tlBuqrhtexu+4e2dLBoxmCQnfV2O9QwqVtu7eGPRnLCorzfadlOeIyC/jayUaqjyg8fYDMF2VmVBiMrZ9PEni0Hr83RYQL1v1VxuF2HszeMkX03IUtPXRtbdrRuYt8hSFGWmzUH/3VF/VUjcOz0Zk0phaSc8DiBjsn4c1OIG8my5G+ej/+z9taSqT5sL1yOTMslY2/17hAB/kgik1VQZNei5V2UNpaemSAX2vHenNPKSXfsacjHyZt6b3RZSOE8XldatMLhm0qLtPOh4l+esVrgH5KJnwZ984im04XUJUZccZkEz78A6WpvUUgnf7/c/uPqcLnfyfojiRET5RVzkh02GQoxJqTnoWaEXAXYKCPNh2ds1lFG4+BTBTp0VyCdHwq9zMfTPDtE6IZB/mQiXsT4T8NZcHemfTMUduCHyE3hzOqLk1TI4Zhyr34NNaaxfr2D35JK+eF3GHQhw+QmKj5/ai3Onfcorez+pNHnmWtwEd3K/00jqnNTiry+3x+4/HwJcB20qGHrJIkPQhLYh3wfTxHj6vnYju4hAJq7yPx1AnulBoyBNtv4OjWgSsC1FLYCMeMuYVq7jDcT3s7uArtgVkbej6z8/4K/10rhml8FxqflfQ2AxssmJ6fLemZ/1/Gng8GvvQ0qqfXuy9j60CvZrBwqZWspE8TeDQsL2GzwejZ5iHFaCXy9N8xou8YdRwtcG5HgTAn2fmErvmBUOeKSbQvDk+o5EKUl37IR7Szfn6WqV88/z30TswzvUNnxQgqQlgcIWvN9Mf/GoHLVEdRHYH/8SdsekUi1vmgLi6hnYgPdzr6RwyXw7z4pFUT2sOmxzPd+lCYI4+2/re5yzY7o/74pGoMQ/kLzAs+6ci5kP8YeiDhzTwPpy3rJc1ULxbBAs5lQVpDEb9+LkUrr//ezv1dzg8+EgY+h7zxIXVf8eESBgUj5R/einDYR0ZVmjub3Osbjnavxk9YJm/1BAP9vRTdS6Bql8RHy3aEVxHuLoouC7aCU74QOXf2Um/0x5QANJTtAN7bpmLjoMOUclER17icRlVIZMkd7qnV5WiuQlzchDc/Lg4mI0AAA==";
//#endregion
//#region src/games/toonflap/art/trails/ink-splats.webp?url
var ink_splats_default = "data:image/webp;base64,UklGRrAEAABXRUJQVlA4WAoAAAAQAAAAPwAAPwAAQUxQSGIDAAABoAXbtiHZ2lnPtm3btm3btm3btm3btm1c34qKHTt27JgfefJUZvbDb0RMgPynnnCXvSYbUNMNAZ12AI3yK9rlzgG0EIrHmwNojyg9PIDOwlBWbdXEqy0/ds7FmPN2p75i1mUn6WdDQBfLeAAznURq71wPHJg3A6YKE1R0vkZZQOpfha4pW2Wd7gYae1RMQ4/jJXP2Ew8YPe9IM0JjvIziXQIiPihSt4T1xqkqjgJOyVsbBeOQjHEjAJzNS8URKHdK9bF0B8W5eaMPQQkfNkbVplgJ59y5p1v1DdzYs2oduvDXhHky/QjcjdMqxh8UkSAoO8Z2FVMA3x4yjvQ73ulgxu5FadJPCCpN1RyMQ1OjjxhywHQdqXOK63DnxXVnX+QUCPp2nkgtuO/oUvs2uJMManSbKNHsBZirmVGrc10joyUmxGnQ2bNqjLmXmbnIG4+xSvIG3gDOdVMVIp2pT+wBr02cVUxZJK5rBof3r77xM0BV+X2UnOrHGsIdwC2AHkvVMEYvohkI8yBpsX0N+2K0V1khtcABR242aWItnPaaM2bidMpPbLv0pg/jtNXVYWkpL07PTIOy09Iw4KXZJXmUGYCrmdPSgJe2mLKQ9HZoqc3BkCUKyRxnGGrJtkR8P6HkT/sRaY92eEwt/XZmXmaJWaZb5GKINhgnSO2z/OnRAmfq+mQWvLlgxKgNyJVYCz7qNLEI2oLvG5kGa4xg3CZmbYOxdhPboM15fD1KfZ0vIprDOLa+4zGiOZTFaxr7LEzBvLHwQaPXMNGS5ygKOERTGBv1tdDzAMr3K04wzpxPE0153NnPzhBqxmNjiIiM8izel6uqRQYvFXnT03MI/3NMSc6HhVnkOEmrivskfz83QFlY0uMRAF4R8NrOq69/8hDCE8oWfRzoSnQ5Vyongzj/tBFEIiJWLERERt8OzNx6/DhaH9ODwX2dqs15e0KRMR/FS84cUjnp3ZS/nUz6Xel3Bu3TkcpxB/k0IiITaAQYR0nurMfecs3ao0n/o004ulSP+iIPS/JhvDR1VhuL24g9U1fgBCPGbNm2DGPZ1J2J3ljtGkPNmDz1Cg7OZO2a3bv+SZF6KhFTtGsqYHFJH+NKRIzTLtnv67WlchpUu9wmbS8kcxfgr/Fblz/T7uuMIf9zAVZQOCAoAQAAcAgAnQEqQABAAD5hKpJGpCIhoSgb+gCADAlpbFWLUA6AAADMC4izFumSpZxH3cJf6y4Qnry9Bl1p3eW3aOn4w6USnLPpUjgSydnLAAD+/Emv3RzRYQH2PkFvuIIunT+GzHWBtxItlKDESfSf5jHIvgUZZX//2kYYKF5vvPWojbskXvRyPhBcx2nmcQfrRKCbn2IjpuMwR7RPnMDw9/zA3irqjjW8b0N6y1Q38bMkgMrK3K5wwnrteyC6khx7+dMMIxrguaCWvwbeEPZBU/Ht+8Ti8Zbs4BSL8HCh9vSvxGUoThlMS8mJsgORBDxh+S2U3SOeW4fmhrobgiGcdo08LtX0p4SG521WRQvuNPy07Hlr2QhDPcOX7x1lSJTaA6zlJEZaTJT5gAA=";
//#endregion
//#region src/games/toonflap/art/trails/jelly-beans.webp?url
var jelly_beans_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/trails/mouse-tail.webp?url
var mouse_tail_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/trails/pineapples.webp?url
var pineapples_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/trails/pixel-blocks.webp?url
var pixel_blocks_default = "data:image/webp;base64,UklGRt4DAABXRUJQVlA4WAoAAAAQAAAAPwAAPwAAQUxQSCgBAAABBjivti1PvvpeNteJrqyE2R3q7oLDRviFNrG721h98yCfJN+L6/1ExATg7ejweDOlfOZ5FktFzgBgBgBmgBfWcgucywD5hWzY4zDmTJ2QqTnlNNBxRKhXTcyEg1ZdXYSyIFMLJtGsw3Ut6mR6xolTa43KkJCxpOG6FySjwL1DrZ/qUqBKvWpxqkoixtQ2pKG82pY8RbXN73ulV6/45askXfHdV3r1im+FLXlKaivyZNS8QhYxpNZHdTkYrWr2EwEZ6uLAqoYQlWVgeBVN+z5VzVelPasW3LdUFuYSTLduRS9vE6plMIwz9DIzAGYwCNtNin57+IxMfZu0K4atzQMTk1PTSX8oEefwFLxziTiHxqfD01NeDs1jLjzBk/64b3xicrDdprwdAVZQOCCQAgAAsA8AnQEqQABAAD5ZJI5FI6IhGPx3bDgFhLYAX3zgbH85PrW9eeB998Kn1W56f6d/UPaJ4lvSg8xHnd9IB+zPWu+gB5Wf7R/C7+2xwgVUCifY5/aWgCQRSw8zqwMtp7MmWKCt9iWkaLTQiosov6/OH87bYtcOh6DMwWbT/wyJfL7U/pltOgAA/vpj1AcxAJfIeAQQ4LyZWsh/Dt9oFeaG8esrj5ppa8KEDvfPsNUFR7XnoeZ4zzXp6i4cyN+ixPirFXHhFcWoHhlpk3CLk2KBOLqGanYkcDdKT9k/xw3OM0PrZgM7a9J2ragUW5ArBqSSYIznEi28gtTLZGTMlzqx4elB/+9s9PJdmduo6GI1oXGc5SBiXa81/Pm9eB1831ugNbp8Fu7qoHI6uixuA1n0dG8xXQUentMXcR5lDWGCK/C4+larKjOemF2rAzM/ha3QkY7KEqjDNxyJ+gOwviWByRWLvdQxeHBKRzStLk3+5g12oWaaQ12AJKArFfuXQJLfE8CP3rtMWiqlUxfcgTe2lar11FMVO03kjY7lUUnhvFaMaO6cGxDoTaRilEEYuUpAcD+Pz4aqRDjzNqF9z3L///CHUUT//+/+UjAqQeGOT+Md4WnpGDfnaGQuv+dVHlvwJTbKEHNG15P+7aQ7KkWq9L7Bqv04IS/lN2CEyCHWOP4ZpCS/ZoBx+3/NAMe91/nIL+V+WpJaDsZAD+VYjTdEkqA2eFv6UjSmClfN+F14HOcAtE23ryt6Vj1tNFXuA4Hw/zQ9jn2W54kNisqqR5Z5g4uCEOk7+OBJPiEn8sv6dkmIRXPGmMg7ugvul9InJg1NaY9a7dOZ2ALEupfyz7iEzw63L4uh3nblTx7flh/MAAA=";
//#endregion
//#region src/games/toonflap/art/trails/pow-stars.webp?url
var pow_stars_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/trails/rainbow-stars.webp?url
var rainbow_stars_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/trails/sprinkles.webp?url
var sprinkles_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/trails/star-dust.webp?url
var star_dust_default = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/trails/thunder-bolts.webp?url
var thunder_bolts_default = "data:image/webp;base64,UklGRqQFAABXRUJQVlA4WAoAAAAQAAAAPwAAPwAAQUxQSCsCAAABoMTatmnbmvvcZ9u2bdu2bdu27VezbdRsv2/b/n9lZmZmfJ2z114reeWImAB6sw1iSclTZ8xZqHStFt1HjS/qVNBg7updB68+eO97QYJjk7sTO41EVVWYmQUvkzvTDL8zs4iqItHf0dKZgyKwaWSwK6n+VLUiyOZKLTBsMqaTq5vtqHyfwpVkP0JtMNqQq2XAsCj6IHBmHowNRklyNfYR1AJjPzmbBwyLgqzuDIGxwJhJzga3IeFUfkzpTmZVhGd0Jnfbw4QTfRpz6CQkHKMsuZtGFKEFJ8nhBmAbOVzaAwnFWEoOp/gVGkb12xQulQMjLGNWUixwZ4kF4MfvP3v73tUje1cvHJg6sqTPoBYS/iRVVPkgsKmqIiLMv2JAVCOUrSTIGBFRcBMaicqf6SPKDkWkBtUp4t7KkTCmU9STomFcDiLLBVZ7Kj+noejrwhiOq2EMSpCL02HdYCC5Waxzx/4jR46YuWj229BEGPvI+UeQBEQ/SOFcaTDiKyMPOb8tIYNm5HwaVo3HWETudwMjruBGzL3gCTSOyrdpyf2CEMRlFCUPlyvHMWhDHqb4Ffp/jFnkYxMY/K/geODFDcj/CN5NQT7mhOC/Kr9nJS8ng/+jBqXIy2Rfqf7HoAX5WQsMAAajyNNjEACMDeRpZigAxrmYLyNgAMHz5ORp7BMoVH/MSL6WB0MZ+cjbvWA1qEzepjOqBi3J39L43WAYeZzye2AaeZ11fH16gwYAVlA4IFIDAAAQEQCdASpAAEAAPmEskUYkIqGhLBVZmIAMCWoBOAFrjsePn6CjlJAZz3iNdKDzAfsB+s3vq+hH0AP126yL0APLW9kDygMwAm7peI4wNKPjE8/fN89S+wR0jfQAYaU/rbuzjGpJ0M/a0qGCRwknWpGPQZaOKtH8SNYzmHQfjlirqhoKqa5G8G3OwSBLg0nKISwAAP7+fLnc0guX/qhif+BPMsa65BJM/mkpRk7DCF+f/59A8z/8oP5c0hOCnXjwlf6e3lxe9n/gRU6TA7pOC9/KWNtVAI4fbZZTdaID/Lc8v7W3xBS3+A0hqx33Djn120beFSYu/UrWfByANq8orbzfB2RzOsP3WHP4aID2LExuBM11gpfRRyYSaB2KYt58aBRF+22Lmtk7reA3isH24+WTuc0WG3scTcB8/6G3R9SzGyNul+YmHMeNg1YMDbjQbyOb8/+r/nB+bL714PfgM9BJe4GcpMIflf/IhYlCiX9KBdM+Ug0eP8SuF8T2o5nXcq2Z64HNG/zEXb/J6gk7f0vPuU5vXx1BirzlKsl/+qLCnJqd07xuG5oCSxvNg3C8VQA08/4aRfAf3wDegCkakJuukbtBZR+lyy7m6q2idNwC9+Azn3bRHHF+BDOx7So7xmuiOS1a4PP6MF7BH7qiMI6W3I1LRAaZjcsuJfAMgcCdGUV1SvOExGCGGSP6RO2E2f/Hexb9fMR+r/8Uc6TvvN92673O+RMXKedf6jEIUWNs8zoS8n7BfOAiXm0XAgnsvwk5ZZ0P5v6irsammVmROypDIAOi0ik1zeBxh8UW+R9WJHAl4zApCOtH9dk/+GdYJx8+q1B+hNkVUZHNlIzOqoJgxJOrkTkJ7MdtJ08t9Vd5j7b82dAdATmiBBad3L1n+KgUWv/qbowy1hNl7Xcfyx3qJoVpHjmSbHj+NUv1Ytkqmo35fw1h4dX4dSaCkd8f2EYTK1xCpW/5fdZ4LyKyW+uXIGiw3QJio2yW2X65OYbMSXm8CVvAmWc018n65K7hI5/3v83Bj7fkBz8bNUJSiO1OG04egsSVfuDuCRBrs4nJVR9N705RU4eZXB91mL+iR4wndDWIAfZW1XeMdqqNNQGQ5xsHUf9C65JJtUiuK0PNXAAA";
//#endregion
//#region src/games/toonflap/art/ui/badge.webp?url
var badge_default = new URL("badge-BPffaAkO.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/ui/nest.webp?url
var nest_default = new URL("nest-Cuee1Q3v.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/ui/perch.webp?url
var perch_default = new URL("perch-Cs2vfZ0F.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/ui/sign.webp?url
var sign_default = new URL("sign-Ds39rZEQ.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/1/back.webp?url
var back_default$26 = new URL("back-ButIO90N.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/1/mid.webp?url
var mid_default$26 = new URL("mid-B-uv1UTB.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/1/wall-bottom.webp?url
var wall_bottom_default$26 = new URL("wall-bottom-CPtXxF-N.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/1/wall-middle.webp?url
var wall_middle_default$26 = new URL("wall-middle-8HYfbUY_.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/1/wall-top.webp?url
var wall_top_default$26 = new URL("wall-top-BSHAn-0m.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/10/back.webp?url
var back_default$25 = new URL("back-Cx7Ds5qV.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/10/mid.webp?url
var mid_default$25 = new URL("mid-oa1hYhol.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/10/wall-bottom.webp?url
var wall_bottom_default$25 = new URL("wall-bottom-BE_FytU7.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/10/wall-middle.webp?url
var wall_middle_default$25 = new URL("wall-middle-D_EMBetf.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/10/wall-top.webp?url
var wall_top_default$25 = new URL("wall-top-rM3ej1lw.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/11/back.webp?url
var back_default$24 = new URL("back-C-yfOEh2.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/11/mid.webp?url
var mid_default$24 = new URL("mid-CNnQQXtB.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/11/wall-bottom.webp?url
var wall_bottom_default$24 = new URL("wall-bottom-CATgt_KH.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/11/wall-middle.webp?url
var wall_middle_default$24 = new URL("wall-middle-C8LGF3xC.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/11/wall-top.webp?url
var wall_top_default$24 = new URL("wall-top-Cen05xOT.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/12/back.webp?url
var back_default$23 = new URL("back-DOcvOrNA.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/12/mid.webp?url
var mid_default$23 = new URL("mid-D92PfncJ.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/12/wall-bottom.webp?url
var wall_bottom_default$23 = new URL("wall-bottom-D8gxuTON.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/12/wall-middle.webp?url
var wall_middle_default$23 = new URL("wall-middle-CO8jLqsQ.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/12/wall-top.webp?url
var wall_top_default$23 = new URL("wall-top-CC4fhZQK.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/13/back.webp?url
var back_default$22 = new URL("back-W8TZVGwL.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/13/mid.webp?url
var mid_default$22 = new URL("mid-CgVnF_W-.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/13/wall-bottom.webp?url
var wall_bottom_default$22 = new URL("wall-bottom-DI23hY6q.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/13/wall-middle.webp?url
var wall_middle_default$22 = new URL("wall-middle-Bckk9Bpp.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/13/wall-top.webp?url
var wall_top_default$22 = new URL("wall-top-DYPA9v9a.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/14/back.webp?url
var back_default$21 = new URL("back-DLTj9lB_.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/14/mid.webp?url
var mid_default$21 = new URL("mid-Cq18-KAo.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/14/wall-bottom.webp?url
var wall_bottom_default$21 = new URL("wall-bottom-CBjOSwZa.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/14/wall-middle.webp?url
var wall_middle_default$21 = new URL("wall-middle-Dg9mFMS5.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/14/wall-top.webp?url
var wall_top_default$21 = new URL("wall-top-B4SbW6bs.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/15/back.webp?url
var back_default$20 = new URL("back-DPE1d7dZ.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/15/mid.webp?url
var mid_default$20 = new URL("mid-CGWC8-R9.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/15/wall-bottom.webp?url
var wall_bottom_default$20 = new URL("wall-bottom-D28473M4.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/15/wall-middle.webp?url
var wall_middle_default$20 = new URL("wall-middle-DSbErbep.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/15/wall-top.webp?url
var wall_top_default$20 = new URL("wall-top-BJ0djCWd.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/16/back.webp?url
var back_default$19 = new URL("back-BPIMAfYz.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/16/mid.webp?url
var mid_default$19 = new URL("mid-DmiVH9rG.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/16/wall-bottom.webp?url
var wall_bottom_default$19 = new URL("wall-bottom-DYET5BNn.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/16/wall-middle.webp?url
var wall_middle_default$19 = new URL("wall-middle-DiN8AKrG.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/16/wall-top.webp?url
var wall_top_default$19 = new URL("wall-top-BM0tKN1y.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/17/back.webp?url
var back_default$18 = new URL("back-CykCxu0-.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/17/mid.webp?url
var mid_default$18 = new URL("mid-D0CPO00T.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/17/wall-bottom.webp?url
var wall_bottom_default$18 = new URL("wall-bottom-BVTpjO-f.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/17/wall-middle.webp?url
var wall_middle_default$18 = new URL("wall-middle-BLYKm4W1.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/17/wall-top.webp?url
var wall_top_default$18 = new URL("wall-top-Dv7qWeiy.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/18/back.webp?url
var back_default$17 = new URL("back-wUR0RthG.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/18/mid.webp?url
var mid_default$17 = new URL("mid-D2DajYGm.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/18/wall-bottom.webp?url
var wall_bottom_default$17 = new URL("wall-bottom-DVu3PEJg.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/18/wall-middle.webp?url
var wall_middle_default$17 = new URL("wall-middle-sF8oHN8S.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/18/wall-top.webp?url
var wall_top_default$17 = new URL("wall-top-B1XLi6nz.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/19/back.webp?url
var back_default$16 = new URL("back-BnmmaI_n.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/19/mid.webp?url
var mid_default$16 = new URL("mid-85sQIrv0.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/19/wall-bottom.webp?url
var wall_bottom_default$16 = new URL("wall-bottom-C3dvLdRz.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/19/wall-middle.webp?url
var wall_middle_default$16 = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/worlds/19/wall-top.webp?url
var wall_top_default$16 = new URL("wall-top-DA12xwkZ.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/2/back.webp?url
var back_default$15 = new URL("back-sFtEN0fs.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/2/mid.webp?url
var mid_default$15 = new URL("mid-BrKSAXmK.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/2/wall-bottom.webp?url
var wall_bottom_default$15 = new URL("wall-bottom-BmrIVshD.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/2/wall-middle.webp?url
var wall_middle_default$15 = new URL("wall-middle-D__FZCx6.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/2/wall-top.webp?url
var wall_top_default$15 = new URL("wall-top-DOsdTbM6.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/20/back.webp?url
var back_default$14 = new URL("back-C6wKrCao.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/20/mid.webp?url
var mid_default$14 = new URL("mid-DNAsSXxR.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/20/wall-bottom.webp?url
var wall_bottom_default$14 = new URL("wall-bottom-CSmqOzMW.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/20/wall-middle.webp?url
var wall_middle_default$14 = new URL("wall-middle-1ukkRd-5.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/20/wall-top.webp?url
var wall_top_default$14 = new URL("wall-top-B7fqoQPA.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/21/back.webp?url
var back_default$13 = new URL("back-BEND-CjI.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/21/mid.webp?url
var mid_default$13 = new URL("mid-CYSOoODw.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/21/wall-bottom.webp?url
var wall_bottom_default$13 = new URL("wall-bottom-DyPZ6GXj.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/21/wall-middle.webp?url
var wall_middle_default$13 = new URL("wall-middle-D_n3GXjB.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/21/wall-top.webp?url
var wall_top_default$13 = new URL("wall-top-CgYerPRI.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/22/back.webp?url
var back_default$12 = new URL("back-DTGYX0jI.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/22/mid.webp?url
var mid_default$12 = new URL("mid-BFoM3CMP.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/22/wall-bottom.webp?url
var wall_bottom_default$12 = new URL("wall-bottom-BoaWZqDZ.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/22/wall-middle.webp?url
var wall_middle_default$12 = new URL("wall-middle-gCMpROLh.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/22/wall-top.webp?url
var wall_top_default$12 = new URL("wall-top-DCwji-Vn.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/23/back.webp?url
var back_default$11 = new URL("back-rLbv8wtT.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/23/mid.webp?url
var mid_default$11 = new URL("mid-CNRQuPG9.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/23/wall-bottom.webp?url
var wall_bottom_default$11 = new URL("wall-bottom-D5cUJMze.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/23/wall-middle.webp?url
var wall_middle_default$11 = new URL("wall-middle-eHTekB73.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/23/wall-top.webp?url
var wall_top_default$11 = new URL("wall-top-C5Pz4Efo.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/24/back.webp?url
var back_default$10 = new URL("back-BdrhNlRI.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/24/mid.webp?url
var mid_default$10 = new URL("mid-CWuXNr8N.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/24/wall-bottom.webp?url
var wall_bottom_default$10 = new URL("wall-bottom-Cr93H8UV.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/24/wall-middle.webp?url
var wall_middle_default$10 = "data:image/webp;base64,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";
//#endregion
//#region src/games/toonflap/art/worlds/24/wall-top.webp?url
var wall_top_default$10 = new URL("wall-top-CtxerSms.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/25/back.webp?url
var back_default$9 = new URL("back-BTLsfDJI.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/25/mid.webp?url
var mid_default$9 = new URL("mid-DvOZ-1m9.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/25/wall-bottom.webp?url
var wall_bottom_default$9 = new URL("wall-bottom-ogSs1AVY.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/25/wall-middle.webp?url
var wall_middle_default$9 = new URL("wall-middle-BtAwfYuD.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/25/wall-top.webp?url
var wall_top_default$9 = new URL("wall-top-B-2rdO3p.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/26/back.webp?url
var back_default$8 = new URL("back-CGFSLkEp.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/26/mid.webp?url
var mid_default$8 = new URL("mid-CcYff912.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/26/wall-bottom.webp?url
var wall_bottom_default$8 = new URL("wall-bottom-CGmtKA7K.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/26/wall-middle.webp?url
var wall_middle_default$8 = new URL("wall-middle-D6cfgJPv.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/26/wall-top.webp?url
var wall_top_default$8 = new URL("wall-top-EAByOnF2.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/27/back.webp?url
var back_default$7 = new URL("back-B9NH3d2B.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/27/mid.webp?url
var mid_default$7 = new URL("mid-CYSOoODw.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/27/wall-bottom.webp?url
var wall_bottom_default$7 = new URL("wall-bottom-Cf7Xay60.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/27/wall-middle.webp?url
var wall_middle_default$7 = new URL("wall-middle-34or5jS1.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/27/wall-top.webp?url
var wall_top_default$7 = new URL("wall-top-DsVNsNHe.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/3/back.webp?url
var back_default$6 = new URL("back-DXIsBYOv.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/3/mid.webp?url
var mid_default$6 = new URL("mid-YxdQ2zs5.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/3/wall-bottom.webp?url
var wall_bottom_default$6 = new URL("wall-bottom-YVKBdk0Y.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/3/wall-middle.webp?url
var wall_middle_default$6 = new URL("wall-middle-BVLXVPX9.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/3/wall-top.webp?url
var wall_top_default$6 = new URL("wall-top-BsoF5TVH.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/4/back.webp?url
var back_default$5 = new URL("back-eWUVcVLL.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/4/mid.webp?url
var mid_default$5 = new URL("mid-C2WIh_nH.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/4/wall-bottom.webp?url
var wall_bottom_default$5 = new URL("wall-bottom-m9VBfGgk.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/4/wall-middle.webp?url
var wall_middle_default$5 = new URL("wall-middle-BQFzGUVc.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/4/wall-top.webp?url
var wall_top_default$5 = new URL("wall-top-B9Susfp_.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/5/back.webp?url
var back_default$4 = new URL("back-D8yjU3Zu.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/5/mid.webp?url
var mid_default$4 = new URL("mid-CWuXNr8N.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/5/wall-bottom.webp?url
var wall_bottom_default$4 = new URL("wall-bottom-CcwmdR7U.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/5/wall-middle.webp?url
var wall_middle_default$4 = new URL("wall-middle-Clccz7UZ.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/5/wall-top.webp?url
var wall_top_default$4 = new URL("wall-top-30jEfzZx.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/6/back.webp?url
var back_default$3 = new URL("back-CiFtW2Ki.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/6/mid.webp?url
var mid_default$3 = new URL("mid-WuQWvcR9.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/6/wall-bottom.webp?url
var wall_bottom_default$3 = new URL("wall-bottom-Dd9E44Gq.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/6/wall-middle.webp?url
var wall_middle_default$3 = new URL("wall-middle-9vzN7_QS.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/6/wall-top.webp?url
var wall_top_default$3 = new URL("wall-top-DuG-bjHl.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/7/back.webp?url
var back_default$2 = new URL("back-BM4Lb9HG.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/7/mid.webp?url
var mid_default$2 = new URL("mid-D0xTuO2j.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/7/wall-bottom.webp?url
var wall_bottom_default$2 = new URL("wall-bottom-DvlxoYvX.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/7/wall-middle.webp?url
var wall_middle_default$2 = new URL("wall-middle-uHXbenL8.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/7/wall-top.webp?url
var wall_top_default$2 = new URL("wall-top-DbCum6W2.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/8/back.webp?url
var back_default$1 = new URL("back-CphRq9u6.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/8/mid.webp?url
var mid_default$1 = new URL("mid-Dl0NVnm3.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/8/wall-bottom.webp?url
var wall_bottom_default$1 = new URL("wall-bottom-Bvt8fUfw.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/8/wall-middle.webp?url
var wall_middle_default$1 = new URL("wall-middle-CO8dLKjY.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/8/wall-top.webp?url
var wall_top_default$1 = new URL("wall-top-XbotgnzL.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/9/back.webp?url
var back_default = new URL("back-C7BdXAX9.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/9/mid.webp?url
var mid_default = new URL("mid-g8LhscKY.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/9/wall-bottom.webp?url
var wall_bottom_default = new URL("wall-bottom-B8UcPvaj.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/9/wall-middle.webp?url
var wall_middle_default = new URL("wall-middle-DS9t4GCL.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/worlds/9/wall-top.webp?url
var wall_top_default = new URL("wall-top-hPK0ZoBB.webp", import.meta.url).href;
//#endregion
//#region src/games/toonflap/art/art.ts
var FILES = /* #__PURE__ */ Object.assign({
	"./bosses/boss-baron-defeated.webp": boss_baron_defeated_default,
	"./bosses/boss-baron-hurt.webp": boss_baron_hurt_default,
	"./bosses/boss-baron-idle.webp": boss_baron_idle_default,
	"./bosses/boss-crow-defeated.webp": boss_crow_defeated_default,
	"./bosses/boss-crow-hurt.webp": boss_crow_hurt_default,
	"./bosses/boss-crow-idle.webp": boss_crow_idle_default,
	"./bosses/boss-grumble-defeated.webp": boss_grumble_defeated_default,
	"./bosses/boss-grumble-hurt.webp": boss_grumble_hurt_default,
	"./bosses/boss-grumble-idle.webp": boss_grumble_idle_default,
	"./bosses/boss-ink-defeated.webp": boss_ink_defeated_default,
	"./bosses/boss-ink-hurt.webp": boss_ink_hurt_default,
	"./bosses/boss-ink-idle.webp": boss_ink_idle_default,
	"./card-small.webp": card_small_default,
	"./card.webp": card_default,
	"./extras/brick.webp": brick_default,
	"./extras/bubble.webp": bubble_default,
	"./extras/bump-stars.webp": bump_stars_default,
	"./extras/comet.webp": comet_default,
	"./extras/egg-pickup.webp": egg_pickup_default,
	"./extras/firefly.webp": firefly_default,
	"./extras/ghost.webp": ghost_default,
	"./extras/gust.webp": gust_default,
	"./extras/jellyfish.webp": jellyfish_default,
	"./extras/key.webp": key_default,
	"./extras/portal.webp": portal_default,
	"./extras/present.webp": present_default$1,
	"./extras/spring.webp": spring_default,
	"./extras/star-pickup.webp": star_pickup_default,
	"./extras/steam.webp": steam_default,
	"./extras/storm-cloud.webp": storm_cloud_default,
	"./extras/throw-baron.webp": throw_baron_default,
	"./extras/throw-crow.webp": throw_crow_default,
	"./extras/throw-grumble.webp": throw_grumble_default,
	"./extras/throw-ink.webp": throw_ink_default,
	"./flyers/baron-balloon-dizzy.webp": baron_balloon_dizzy_default,
	"./flyers/baron-balloon-glide.webp": baron_balloon_glide_default,
	"./flyers/baron-balloon-up.webp": baron_balloon_up_default,
	"./flyers/bathtub-boat-dizzy.webp": bathtub_boat_dizzy_default,
	"./flyers/bathtub-boat-glide.webp": bathtub_boat_glide_default,
	"./flyers/bathtub-boat-up.webp": bathtub_boat_up_default,
	"./flyers/brick-biplane-dizzy.webp": brick_biplane_dizzy_default,
	"./flyers/brick-biplane-glide.webp": brick_biplane_glide_default,
	"./flyers/brick-biplane-up.webp": brick_biplane_up_default,
	"./flyers/bunny-copter-dizzy.webp": bunny_copter_dizzy_default,
	"./flyers/bunny-copter-glide.webp": bunny_copter_glide_default,
	"./flyers/bunny-copter-up.webp": bunny_copter_up_default,
	"./flyers/century-lark-glide.webp": century_lark_glide_default,
	"./flyers/donut-cruiser-dizzy.webp": donut_cruiser_dizzy_default,
	"./flyers/donut-cruiser-glide.webp": donut_cruiser_glide_default,
	"./flyers/donut-cruiser-up.webp": donut_cruiser_up_default,
	"./flyers/egg-pod-dizzy.webp": egg_pod_dizzy_default,
	"./flyers/egg-pod-glide.webp": egg_pod_glide_default,
	"./flyers/egg-pod-up.webp": egg_pod_up_default,
	"./flyers/elf-globe-glide.webp": elf_globe_glide_default,
	"./flyers/fantail-cheer.webp": fantail_cheer_default,
	"./flyers/fantail-dizzy.webp": fantail_dizzy_default,
	"./flyers/fantail-glide.webp": fantail_glide_default,
	"./flyers/fantail-perched.webp": fantail_perched_default,
	"./flyers/fantail-up.webp": fantail_up_default,
	"./flyers/grumpy-santa-glide.webp": grumpy_santa_glide_default,
	"./flyers/gummy-balloon-dizzy.webp": gummy_balloon_dizzy_default,
	"./flyers/gummy-balloon-glide.webp": gummy_balloon_glide_default,
	"./flyers/gummy-balloon-up.webp": gummy_balloon_up_default,
	"./flyers/hero-pigeon-dizzy.webp": hero_pigeon_dizzy_default,
	"./flyers/hero-pigeon-glide.webp": hero_pigeon_glide_default,
	"./flyers/hero-pigeon-up.webp": hero_pigeon_up_default,
	"./flyers/inky-dizzy.webp": inky_dizzy_default,
	"./flyers/inky-glide.webp": inky_glide_default,
	"./flyers/inky-up.webp": inky_up_default,
	"./flyers/jet-bot-dizzy.webp": jet_bot_dizzy_default,
	"./flyers/jet-bot-glide.webp": jet_bot_glide_default,
	"./flyers/jet-bot-up.webp": jet_bot_up_default,
	"./flyers/lantern-owl-dizzy.webp": lantern_owl_dizzy_default,
	"./flyers/lantern-owl-glide.webp": lantern_owl_glide_default,
	"./flyers/lantern-owl-up.webp": lantern_owl_up_default,
	"./flyers/lava-lizard-dizzy.webp": lava_lizard_dizzy_default,
	"./flyers/lava-lizard-glide.webp": lava_lizard_glide_default,
	"./flyers/lava-lizard-up.webp": lava_lizard_up_default,
	"./flyers/leaf-glider-dizzy.webp": leaf_glider_dizzy_default,
	"./flyers/leaf-glider-glide.webp": leaf_glider_glide_default,
	"./flyers/leaf-glider-up.webp": leaf_glider_up_default,
	"./flyers/little-grumble-dizzy.webp": little_grumble_dizzy_default,
	"./flyers/little-grumble-glide.webp": little_grumble_glide_default,
	"./flyers/little-grumble-up.webp": little_grumble_up_default,
	"./flyers/mini-van-dizzy.webp": mini_van_dizzy_default,
	"./flyers/mini-van-glide.webp": mini_van_glide_default,
	"./flyers/mini-van-up.webp": mini_van_up_default,
	"./flyers/mousetrap-glider-dizzy.webp": mousetrap_glider_dizzy_default,
	"./flyers/mousetrap-glider-glide.webp": mousetrap_glider_glide_default,
	"./flyers/mousetrap-glider-up.webp": mousetrap_glider_up_default,
	"./flyers/night-ruru-dizzy.webp": night_ruru_dizzy_default,
	"./flyers/night-ruru-glide.webp": night_ruru_glide_default,
	"./flyers/night-ruru-up.webp": night_ruru_up_default,
	"./flyers/paper-kite-dizzy.webp": paper_kite_dizzy_default,
	"./flyers/paper-kite-glide.webp": paper_kite_glide_default,
	"./flyers/paper-kite-up.webp": paper_kite_up_default,
	"./flyers/pixel-dragon-dizzy.webp": pixel_dragon_dizzy_default,
	"./flyers/pixel-dragon-glide.webp": pixel_dragon_glide_default,
	"./flyers/pixel-dragon-up.webp": pixel_dragon_up_default,
	"./flyers/puppy-plane-dizzy.webp": puppy_plane_dizzy_default,
	"./flyers/puppy-plane-glide.webp": puppy_plane_glide_default,
	"./flyers/puppy-plane-up.webp": puppy_plane_up_default,
	"./flyers/rainbow-dizzy.webp": rainbow_dizzy_default,
	"./flyers/rainbow-glide.webp": rainbow_glide_default,
	"./flyers/rainbow-up.webp": rainbow_up_default,
	"./flyers/robo-crow-dizzy.webp": robo_crow_dizzy_default,
	"./flyers/robo-crow-glide.webp": robo_crow_glide_default,
	"./flyers/robo-crow-up.webp": robo_crow_up_default,
	"./flyers/rocket-carrot-dizzy.webp": rocket_carrot_dizzy_default,
	"./flyers/rocket-carrot-glide.webp": rocket_carrot_glide_default,
	"./flyers/rocket-carrot-up.webp": rocket_carrot_up_default,
	"./flyers/santa-fantail-dizzy.webp": santa_fantail_dizzy_default,
	"./flyers/santa-fantail-glide.webp": santa_fantail_glide_default,
	"./flyers/santa-fantail-up.webp": santa_fantail_up_default,
	"./flyers/saucer-kid-dizzy.webp": saucer_kid_dizzy_default,
	"./flyers/saucer-kid-glide.webp": saucer_kid_glide_default,
	"./flyers/saucer-kid-up.webp": saucer_kid_up_default,
	"./flyers/silver-screen-dizzy.webp": silver_screen_dizzy_default,
	"./flyers/silver-screen-glide.webp": silver_screen_glide_default,
	"./flyers/silver-screen-up.webp": silver_screen_up_default,
	"./flyers/star-kite-dizzy.webp": star_kite_dizzy_default,
	"./flyers/star-kite-glide.webp": star_kite_glide_default,
	"./flyers/star-kite-up.webp": star_kite_up_default,
	"./flyers/super-toaster-dizzy.webp": super_toaster_dizzy_default,
	"./flyers/super-toaster-glide.webp": super_toaster_glide_default,
	"./flyers/super-toaster-up.webp": super_toaster_up_default,
	"./flyers/surf-sleigh-dizzy.webp": surf_sleigh_dizzy_default,
	"./flyers/surf-sleigh-glide.webp": surf_sleigh_glide_default,
	"./flyers/surf-sleigh-up.webp": surf_sleigh_up_default,
	"./flyers/tin-copter-dizzy.webp": tin_copter_dizzy_default,
	"./flyers/tin-copter-glide.webp": tin_copter_glide_default,
	"./flyers/tin-copter-up.webp": tin_copter_up_default,
	"./flyers/toilet-rocket-dizzy.webp": toilet_rocket_dizzy_default,
	"./flyers/toilet-rocket-glide.webp": toilet_rocket_glide_default,
	"./flyers/toilet-rocket-up.webp": toilet_rocket_up_default,
	"./flyers/unicycle-bird-dizzy.webp": unicycle_bird_dizzy_default,
	"./flyers/unicycle-bird-glide.webp": unicycle_bird_glide_default,
	"./flyers/unicycle-bird-up.webp": unicycle_bird_up_default,
	"./hangar.webp": hangar_default,
	"./hats/hat-beanie.webp": hat_beanie_default,
	"./hats/hat-bow.webp": hat_bow_default,
	"./hats/hat-bunny-ears.webp": hat_bunny_ears_default,
	"./hats/hat-cap.webp": hat_cap_default,
	"./hats/hat-crown.webp": hat_crown_default,
	"./hats/hat-helmet.webp": hat_helmet_default,
	"./hats/hat-party.webp": hat_party_default,
	"./hats/hat-santa.webp": hat_santa_default,
	"./hats/hat-top-hat.webp": hat_top_hat_default,
	"./hats/hat-wizard.webp": hat_wizard_default,
	"./kids/gift-bottom.webp": gift_bottom_default,
	"./kids/gift-middle.webp": gift_middle_default,
	"./kids/gift-top.webp": gift_top_default,
	"./kids/present.webp": present_default,
	"./kids/santa.webp": santa_default,
	"./kids/tree-bottom.webp": tree_bottom_default,
	"./kids/tree-top.webp": tree_top_default,
	"./kids/trunk.webp": trunk_default,
	"./map.webp": map_default,
	"./potion.webp": potion_default,
	"./stickers/sticker-balloon.webp": sticker_balloon_default,
	"./stickers/sticker-bolt.webp": sticker_bolt_default,
	"./stickers/sticker-cloud.webp": sticker_cloud_default,
	"./stickers/sticker-film.webp": sticker_film_default,
	"./stickers/sticker-gear.webp": sticker_gear_default,
	"./stickers/sticker-heart.webp": sticker_heart_default,
	"./stickers/sticker-ink.webp": sticker_ink_default,
	"./stickers/sticker-medal.webp": sticker_medal_default,
	"./stickers/sticker-pow.webp": sticker_pow_default,
	"./stickers/sticker-rainbow.webp": sticker_rainbow_default,
	"./stickers/sticker-star.webp": sticker_star_default,
	"./trails/baubles.webp": baubles_default,
	"./trails/candy-canes.webp": candy_canes_default,
	"./trails/century-trail.webp": century_trail_default,
	"./trails/cheese.webp": cheese_default,
	"./trails/cookies.webp": cookies_default,
	"./trails/donut-crumbs.webp": donut_crumbs_default,
	"./trails/film-strip.webp": film_strip_default,
	"./trails/flowers.webp": flowers_default,
	"./trails/ink-splats.webp": ink_splats_default,
	"./trails/jelly-beans.webp": jelly_beans_default,
	"./trails/mouse-tail.webp": mouse_tail_default,
	"./trails/pineapples.webp": pineapples_default,
	"./trails/pixel-blocks.webp": pixel_blocks_default,
	"./trails/pow-stars.webp": pow_stars_default,
	"./trails/rainbow-stars.webp": rainbow_stars_default,
	"./trails/sprinkles.webp": sprinkles_default,
	"./trails/star-dust.webp": star_dust_default,
	"./trails/thunder-bolts.webp": thunder_bolts_default,
	"./ui/badge.webp": badge_default,
	"./ui/nest.webp": nest_default,
	"./ui/perch.webp": perch_default,
	"./ui/sign.webp": sign_default,
	"./worlds/1/back.webp": back_default$26,
	"./worlds/1/mid.webp": mid_default$26,
	"./worlds/1/wall-bottom.webp": wall_bottom_default$26,
	"./worlds/1/wall-middle.webp": wall_middle_default$26,
	"./worlds/1/wall-top.webp": wall_top_default$26,
	"./worlds/10/back.webp": back_default$25,
	"./worlds/10/mid.webp": mid_default$25,
	"./worlds/10/wall-bottom.webp": wall_bottom_default$25,
	"./worlds/10/wall-middle.webp": wall_middle_default$25,
	"./worlds/10/wall-top.webp": wall_top_default$25,
	"./worlds/11/back.webp": back_default$24,
	"./worlds/11/mid.webp": mid_default$24,
	"./worlds/11/wall-bottom.webp": wall_bottom_default$24,
	"./worlds/11/wall-middle.webp": wall_middle_default$24,
	"./worlds/11/wall-top.webp": wall_top_default$24,
	"./worlds/12/back.webp": back_default$23,
	"./worlds/12/mid.webp": mid_default$23,
	"./worlds/12/wall-bottom.webp": wall_bottom_default$23,
	"./worlds/12/wall-middle.webp": wall_middle_default$23,
	"./worlds/12/wall-top.webp": wall_top_default$23,
	"./worlds/13/back.webp": back_default$22,
	"./worlds/13/mid.webp": mid_default$22,
	"./worlds/13/wall-bottom.webp": wall_bottom_default$22,
	"./worlds/13/wall-middle.webp": wall_middle_default$22,
	"./worlds/13/wall-top.webp": wall_top_default$22,
	"./worlds/14/back.webp": back_default$21,
	"./worlds/14/mid.webp": mid_default$21,
	"./worlds/14/wall-bottom.webp": wall_bottom_default$21,
	"./worlds/14/wall-middle.webp": wall_middle_default$21,
	"./worlds/14/wall-top.webp": wall_top_default$21,
	"./worlds/15/back.webp": back_default$20,
	"./worlds/15/mid.webp": mid_default$20,
	"./worlds/15/wall-bottom.webp": wall_bottom_default$20,
	"./worlds/15/wall-middle.webp": wall_middle_default$20,
	"./worlds/15/wall-top.webp": wall_top_default$20,
	"./worlds/16/back.webp": back_default$19,
	"./worlds/16/mid.webp": mid_default$19,
	"./worlds/16/wall-bottom.webp": wall_bottom_default$19,
	"./worlds/16/wall-middle.webp": wall_middle_default$19,
	"./worlds/16/wall-top.webp": wall_top_default$19,
	"./worlds/17/back.webp": back_default$18,
	"./worlds/17/mid.webp": mid_default$18,
	"./worlds/17/wall-bottom.webp": wall_bottom_default$18,
	"./worlds/17/wall-middle.webp": wall_middle_default$18,
	"./worlds/17/wall-top.webp": wall_top_default$18,
	"./worlds/18/back.webp": back_default$17,
	"./worlds/18/mid.webp": mid_default$17,
	"./worlds/18/wall-bottom.webp": wall_bottom_default$17,
	"./worlds/18/wall-middle.webp": wall_middle_default$17,
	"./worlds/18/wall-top.webp": wall_top_default$17,
	"./worlds/19/back.webp": back_default$16,
	"./worlds/19/mid.webp": mid_default$16,
	"./worlds/19/wall-bottom.webp": wall_bottom_default$16,
	"./worlds/19/wall-middle.webp": wall_middle_default$16,
	"./worlds/19/wall-top.webp": wall_top_default$16,
	"./worlds/2/back.webp": back_default$15,
	"./worlds/2/mid.webp": mid_default$15,
	"./worlds/2/wall-bottom.webp": wall_bottom_default$15,
	"./worlds/2/wall-middle.webp": wall_middle_default$15,
	"./worlds/2/wall-top.webp": wall_top_default$15,
	"./worlds/20/back.webp": back_default$14,
	"./worlds/20/mid.webp": mid_default$14,
	"./worlds/20/wall-bottom.webp": wall_bottom_default$14,
	"./worlds/20/wall-middle.webp": wall_middle_default$14,
	"./worlds/20/wall-top.webp": wall_top_default$14,
	"./worlds/21/back.webp": back_default$13,
	"./worlds/21/mid.webp": mid_default$13,
	"./worlds/21/wall-bottom.webp": wall_bottom_default$13,
	"./worlds/21/wall-middle.webp": wall_middle_default$13,
	"./worlds/21/wall-top.webp": wall_top_default$13,
	"./worlds/22/back.webp": back_default$12,
	"./worlds/22/mid.webp": mid_default$12,
	"./worlds/22/wall-bottom.webp": wall_bottom_default$12,
	"./worlds/22/wall-middle.webp": wall_middle_default$12,
	"./worlds/22/wall-top.webp": wall_top_default$12,
	"./worlds/23/back.webp": back_default$11,
	"./worlds/23/mid.webp": mid_default$11,
	"./worlds/23/wall-bottom.webp": wall_bottom_default$11,
	"./worlds/23/wall-middle.webp": wall_middle_default$11,
	"./worlds/23/wall-top.webp": wall_top_default$11,
	"./worlds/24/back.webp": back_default$10,
	"./worlds/24/mid.webp": mid_default$10,
	"./worlds/24/wall-bottom.webp": wall_bottom_default$10,
	"./worlds/24/wall-middle.webp": wall_middle_default$10,
	"./worlds/24/wall-top.webp": wall_top_default$10,
	"./worlds/25/back.webp": back_default$9,
	"./worlds/25/mid.webp": mid_default$9,
	"./worlds/25/wall-bottom.webp": wall_bottom_default$9,
	"./worlds/25/wall-middle.webp": wall_middle_default$9,
	"./worlds/25/wall-top.webp": wall_top_default$9,
	"./worlds/26/back.webp": back_default$8,
	"./worlds/26/mid.webp": mid_default$8,
	"./worlds/26/wall-bottom.webp": wall_bottom_default$8,
	"./worlds/26/wall-middle.webp": wall_middle_default$8,
	"./worlds/26/wall-top.webp": wall_top_default$8,
	"./worlds/27/back.webp": back_default$7,
	"./worlds/27/mid.webp": mid_default$7,
	"./worlds/27/wall-bottom.webp": wall_bottom_default$7,
	"./worlds/27/wall-middle.webp": wall_middle_default$7,
	"./worlds/27/wall-top.webp": wall_top_default$7,
	"./worlds/3/back.webp": back_default$6,
	"./worlds/3/mid.webp": mid_default$6,
	"./worlds/3/wall-bottom.webp": wall_bottom_default$6,
	"./worlds/3/wall-middle.webp": wall_middle_default$6,
	"./worlds/3/wall-top.webp": wall_top_default$6,
	"./worlds/4/back.webp": back_default$5,
	"./worlds/4/mid.webp": mid_default$5,
	"./worlds/4/wall-bottom.webp": wall_bottom_default$5,
	"./worlds/4/wall-middle.webp": wall_middle_default$5,
	"./worlds/4/wall-top.webp": wall_top_default$5,
	"./worlds/5/back.webp": back_default$4,
	"./worlds/5/mid.webp": mid_default$4,
	"./worlds/5/wall-bottom.webp": wall_bottom_default$4,
	"./worlds/5/wall-middle.webp": wall_middle_default$4,
	"./worlds/5/wall-top.webp": wall_top_default$4,
	"./worlds/6/back.webp": back_default$3,
	"./worlds/6/mid.webp": mid_default$3,
	"./worlds/6/wall-bottom.webp": wall_bottom_default$3,
	"./worlds/6/wall-middle.webp": wall_middle_default$3,
	"./worlds/6/wall-top.webp": wall_top_default$3,
	"./worlds/7/back.webp": back_default$2,
	"./worlds/7/mid.webp": mid_default$2,
	"./worlds/7/wall-bottom.webp": wall_bottom_default$2,
	"./worlds/7/wall-middle.webp": wall_middle_default$2,
	"./worlds/7/wall-top.webp": wall_top_default$2,
	"./worlds/8/back.webp": back_default$1,
	"./worlds/8/mid.webp": mid_default$1,
	"./worlds/8/wall-bottom.webp": wall_bottom_default$1,
	"./worlds/8/wall-middle.webp": wall_middle_default$1,
	"./worlds/8/wall-top.webp": wall_top_default$1,
	"./worlds/9/back.webp": back_default,
	"./worlds/9/mid.webp": mid_default,
	"./worlds/9/wall-bottom.webp": wall_bottom_default,
	"./worlds/9/wall-middle.webp": wall_middle_default,
	"./worlds/9/wall-top.webp": wall_top_default
});
({ ...Object.fromEntries([
	"fantail",
	"puppy-plane",
	"rocket-carrot",
	"bathtub-boat",
	"mousetrap-glider",
	"donut-cruiser",
	"mini-van",
	"toilet-rocket",
	"lava-lizard",
	"jet-bot",
	"saucer-kid",
	"rainbow",
	"surf-sleigh",
	"santa-fantail",
	"elf-globe",
	"grumpy-santa",
	"tin-copter",
	"paper-kite",
	"gummy-balloon",
	"lantern-owl",
	"hero-pigeon",
	"unicycle-bird",
	"leaf-glider",
	"pixel-dragon",
	"brick-biplane",
	"super-toaster",
	"silver-screen",
	"night-ruru",
	"star-kite",
	"bunny-copter",
	"egg-pod",
	"little-grumble",
	"robo-crow",
	"inky",
	"baron-balloon"
].map((f) => [f, [
	"glide",
	"up",
	"dizzy"
]])) });
var file = (path) => FILES[`./${path}.webp`];
/** A world's layer, or undefined (draw the stand-in). */
var worldArt = (world, part = "back") => file(`worlds/${world}/${part}`);
/**
* A flyer's picture. A pose with no painting falls back to glide (the game tilts it for up), and
* a flyer with no painting gives undefined.
*/
var flyerArt = (id, pose = "glide") => file(`flyers/${id}-${pose}`) ?? file(`flyers/${id}-glide`);
/** A boss's painting in a pose (id is the boss level's id, e.g. boss-grumble), or undefined (draw the stand-in). */
var bossArt = (id, pose = "idle") => file(`bosses/${id}-${pose}`) ?? file(`bosses/${id}-idle`);
var hatArt = (id) => file(`hats/hat-${id}`);
var stickerArt = (id) => file(`stickers/sticker-${id}`);
var trailArt = (id) => file(`trails/${id}`);
var extraArt = (id) => file(`extras/${id}`);
var uiArt = (id) => file(`ui/${id}`);
var kidsArt = (id) => file(`kids/${id}`);
var screenArt = (id) => file(id);
//#endregion
//#region src/games/toonflap/renderer.ts
/**
* Toon Flap's canvas drawing, with DRAWN STAND-IN art (docs/TOON-FLAP-ART-PLAN.md). One look per level, the 12 flyers and the
* 7 trails. Painted art (art/art.ts) is used instead when a picture is given and has loaded. This file only draws: Math.sin
* is fine here because nothing in it touches the physics.
*
* Units: the course is in "units" (shared/toonflap/config.ts). The sky is SKY units tall; a thin ceiling and a ground strip
* are drawn either side of it, so a bird touching 0 or SKY touches what the pupil sees.
*/
var TAU = Math.PI * 2;
var TOP_PAD = .25;
var VIEW_H = 10 + TOP_PAD + .5;
/** The bird sits this far across the screen. */
var BIRD_AT = .28;
/** The flyer is drawn a little bigger than its hit box so small children can see it (the hit box is still BIRD_SIZE). */
var BIRD_LOOK = 1.4;
/** At least this many units show ahead of the bird, even on a narrow phone. */
var MIN_AHEAD = 7.5;
/** Fog: walls are clear this close to the bird (units ahead), and gone by FOG_FAR. */
var FOG_NEAR = 2.5;
var FOG_FAR = 6;
function makeView(state, w, h) {
	const s = Math.min(h / VIEW_H, w * .72 / MIN_AHEAD);
	return {
		w,
		h,
		s,
		camX: state.x - BIRD_AT * w / s,
		offY: (h - s * VIEW_H) / 2
	};
}
var sx = (v, x) => (x - v.camX) * v.s;
var sy = (v, y) => v.offY + (10 + TOP_PAD - y) * v.s;
var rnd = (i, k) => {
	const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
	return v - Math.floor(v);
};
function rr(c, x, y, w, h, r) {
	const q = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
	c.beginPath();
	c.moveTo(x + q, y);
	c.arcTo(x + w, y, x + w, y + h, q);
	c.arcTo(x + w, y + h, x, y + h, q);
	c.arcTo(x, y + h, x, y, q);
	c.arcTo(x, y, x + w, y, q);
	c.closePath();
}
function circ(c, x, y, r) {
	c.beginPath();
	c.arc(x, y, Math.max(0, r), 0, TAU);
}
function ell(c, x, y, rx, ry, rot = 0) {
	c.beginPath();
	c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU);
}
function paint(c, fill, stroke = null, lw = 1) {
	if (fill) {
		c.fillStyle = fill;
		c.fill();
	}
	if (stroke) {
		c.lineWidth = lw;
		c.strokeStyle = stroke;
		c.lineJoin = "round";
		c.stroke();
	}
}
function poly(c, pts) {
	c.beginPath();
	c.moveTo(pts[0], pts[1]);
	for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
	c.closePath();
}
function star(c, x, y, r, points = 4, inner = .4) {
	c.beginPath();
	for (let i = 0; i < points * 2; i++) {
		const rad = i % 2 === 0 ? r : r * inner;
		const a = i * Math.PI / points - Math.PI / 2;
		if (i === 0) c.moveTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
		else c.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
	}
	c.closePath();
}
var images = /* @__PURE__ */ new Map();
function picture(url) {
	if (!url || typeof Image === "undefined") return null;
	let img = images.get(url);
	if (img === void 0) {
		img = new Image();
		img.src = url;
		images.set(url, img);
	}
	return img && img.complete && img.naturalWidth > 0 ? img : null;
}
/** Draws a painted picture centred on (cx, cy), `w` wide, keeping its shape. */
function blit(c, img, cx, cy, w, alpha = 1) {
	const h = w * img.naturalHeight / img.naturalWidth;
	const a = c.globalAlpha;
	c.globalAlpha = a * alpha;
	c.drawImage(img, cx - w / 2, cy - h / 2, w, h);
	c.globalAlpha = a;
}
/** A few painted extras drifting in the back of a world: jellyfish in the reef, comets in space. */
function extras(p) {
	const id = p.n === 3 ? "jellyfish" : p.n === 10 ? "comet" : null;
	const img = id ? picture(extraArt(id)) : null;
	if (!img) return;
	const { c, v } = p;
	const wob = p.reduced ? 0 : 1;
	layer(p, .25, 9, (i, x0, tile) => {
		const r = rnd(i, 11);
		const size = v.s * (1.1 + r * .7);
		const x = x0 + tile * (.2 + rnd(i, 12) * .6);
		const y = sy(v, 5 + rnd(i, 13) * 4 + (wob ? Math.sin(p.time * .8 + i) * .3 : 0));
		blit(c, img, x, y, size, .85);
	});
}
var WORLDS = [
	{
		skyTop: "#A9D8F0",
		skyBot: "#E6F3F7",
		ink: "#4f6d85",
		ground: "#9CCB6B",
		groundTop: "#7fb04f"
	},
	{
		skyTop: "#F7E3A1",
		skyBot: "#F2B97E",
		ink: "#5e2410",
		ground: "#E5B458",
		groundTop: "#c98f33"
	},
	{
		skyTop: "#2E9BD6",
		skyBot: "#8fdcec",
		ink: "#2a1445",
		ground: "#F2D16B",
		groundTop: "#d9b24a"
	},
	{
		skyTop: "#EFE2C2",
		skyBot: "#E4D3A8",
		ink: "#4a2a14",
		ground: "#f3ead0",
		groundTop: "#2b2b2b"
	},
	{
		skyTop: "#6FB8E8",
		skyBot: "#FBE48A",
		ink: "#1a1a1a",
		ground: "#6FBF4A",
		groundTop: "#8C8C8C"
	},
	{
		skyTop: "#2B2A5C",
		skyBot: "#4F8C8B",
		ink: "#0c0b1f",
		ground: "#1e1b3f",
		groundTop: "#7FB069"
	},
	{
		skyTop: "#8FC3E8",
		skyBot: "#E3F0F8",
		ink: "#4a5d72",
		ground: "#F4F6F8",
		groundTop: "#c9d4de"
	},
	{
		skyTop: "#F7C77A",
		skyBot: "#FBE7C0",
		ink: "#1e1818",
		ground: "#3B3434",
		groundTop: "#F26B1D"
	},
	{
		skyTop: "#141E4A",
		skyBot: "#432a78",
		ink: "#02030c",
		ground: "#0c1030",
		groundTop: "#3EE0FF"
	},
	{
		skyTop: "#1D2340",
		skyBot: "#3b3f78",
		ink: "#0a0d20",
		ground: "#4d4780",
		groundTop: "#C3B1E1"
	},
	{
		skyTop: "#5EC8F2",
		skyBot: "#D9F4FB",
		ink: "#5a1414",
		ground: "#F3DC9B",
		groundTop: "#E2C277"
	},
	{
		skyTop: "#d4d4d4",
		skyBot: "#f3f3f3",
		ink: "#141414",
		ground: "#9c9c9c",
		groundTop: "#262626"
	},
	{
		skyTop: "#fbf3dc",
		skyBot: "#f3e4b8",
		ink: "#1a1a1a",
		ground: "#efe0b0",
		groundTop: "#d62828"
	},
	{
		skyTop: "#ffd1e8",
		skyBot: "#d8fff0",
		ink: "#8a2a5c",
		ground: "#ffb3d9",
		groundTop: "#8ee6c0"
	},
	{
		skyTop: "#1f4a58",
		skyBot: "#f08a3c",
		ink: "#0c1418",
		ground: "#2b2a24",
		groundTop: "#7a4a1e"
	},
	{
		skyTop: "#ffe14d",
		skyBot: "#fff3a8",
		ink: "#111111",
		ground: "#e63946",
		groundTop: "#1d4ed8"
	},
	{
		skyTop: "#bfeee8",
		skyBot: "#fff1d6",
		ink: "#24474a",
		ground: "#3fb8a8",
		groundTop: "#e0453a"
	},
	{
		skyTop: "#9ec9f0",
		skyBot: "#eaf6ff",
		ink: "#4a6a8a",
		ground: "#a9d98a",
		groundTop: "#86c068"
	},
	{
		skyTop: "#3d9bff",
		skyBot: "#a8d8ff",
		ink: "#10204a",
		ground: "#5bb53a",
		groundTop: "#7b4a1f"
	},
	{
		skyTop: "#4fc3f7",
		skyBot: "#c8ecfb",
		ink: "#1a1a1a",
		ground: "#2e9e3e",
		groundTop: "#1c7a2c"
	},
	{
		skyTop: "#5b2a86",
		skyBot: "#ff9a3c",
		ink: "#0d0d0d",
		ground: "#2a1a3a",
		groundTop: "#ff5a36"
	},
	{
		skyTop: "#0b1431",
		skyBot: "#2a3a73",
		ink: "#050810",
		ground: "#0b1226",
		groundTop: "#2c4a6a"
	},
	{
		skyTop: "#c9ecff",
		skyBot: "#ffeaf6",
		ink: "#4a2a3a",
		ground: "#bfe8a8",
		groundTop: "#8fd27a"
	},
	{
		skyTop: "#4b5568",
		skyBot: "#aeb7c4",
		ink: "#12151f",
		ground: "#3c4252",
		groundTop: "#ffd166"
	},
	{
		skyTop: "#0a0f2e",
		skyBot: "#3a1f6e",
		ink: "#02030c",
		ground: "#0c1030",
		groundTop: "#ff3e9a"
	},
	{
		skyTop: "#f4ecd6",
		skyBot: "#c9bfa8",
		ink: "#0d0a24",
		ground: "#1a1030",
		groundTop: "#0d0a24"
	},
	{
		skyTop: "#ff9a5c",
		skyBot: "#ffe0a0",
		ink: "#2a1020",
		ground: "#5a2a4a",
		groundTop: "#ffb02e"
	}
];
/** A world's colours; a number past the list never throws (it gets the first world's). */
var worldOf = (n) => WORLDS[n - 1] ?? WORLDS[0];
/** Repeats `fn` along a layer that scrolls at `factor` of the speed. */
function layer(p, factor, tileUnits, fn) {
	const tile = tileUnits * p.v.s;
	const off = p.reduced ? 0 : p.v.camX * p.v.s * factor;
	for (let i = Math.floor(off / tile) - 1; i * tile - off < p.v.w; i++) fn(i, i * tile - off, tile);
}
/** A rolling silhouette along the layer, filled down to the ground. */
function ridge(p, factor, color, base, amp, wave, kind = "round", snow) {
	const { c, v } = p;
	const off = p.reduced ? 0 : v.camX * v.s * factor;
	const lam = wave * v.s;
	const yAt = (px) => {
		const a = (px + off) / lam;
		if (kind === "round") return sy(v, base + amp * (Math.sin(a) + .5 * Math.sin(a * 2.3 + 1) + .5));
		const f = a - Math.floor(a);
		const tri = f < .5 ? f * 2 : 2 - f * 2;
		return sy(v, base + amp * (tri + .35 * Math.sin(a * 5.1)) * (.6 + .4 * Math.sin(a * .37 + 2)));
	};
	c.beginPath();
	c.moveTo(0, v.h);
	for (let px = 0; px <= v.w + 8; px += 8) c.lineTo(px, yAt(px));
	c.lineTo(v.w + 8, v.h);
	c.closePath();
	c.fillStyle = color;
	c.fill();
	if (snow) {
		c.fillStyle = snow;
		for (let px = 0; px <= v.w; px += 8) {
			const y = yAt(px);
			if (y < sy(v, base + amp * 1.1)) c.fillRect(px, y, 9, Math.max(2, v.s * .28));
		}
	}
}
function clouds(p, factor, color, alpha = .8) {
	const { c, v } = p;
	layer(p, factor, 7, (i, x0, tile) => {
		const x = x0 + rnd(i, 1) * tile * .7;
		const y = sy(v, 7.6 + rnd(i, 2) * 1.6);
		const r = v.s * (.45 + rnd(i, 3) * .3);
		c.globalAlpha = alpha;
		c.fillStyle = color;
		for (const [dx, dy, k] of [
			[
				0,
				0,
				1
			],
			[
				.9,
				.15,
				.8
			],
			[
				-.9,
				.2,
				.75
			],
			[
				.35,
				-.3,
				.8
			]
		]) {
			circ(c, x + dx * r, y + dy * r, r * k);
			c.fill();
		}
		c.globalAlpha = 1;
	});
}
function stars(p, factor, count, color = "#fff") {
	const { c, v } = p;
	layer(p, factor, 12, (i, x0, tile) => {
		for (let k = 0; k < count; k++) {
			const x = x0 + rnd(i, 10 + k) * tile;
			const y = sy(v, .8 + rnd(i, 40 + k) * 9);
			const tw = p.reduced ? 1 : .6 + .4 * Math.sin(p.time * 2 + k * 3 + i);
			c.globalAlpha = tw;
			c.fillStyle = color;
			c.fillRect(x, y, Math.max(1.5, v.s * .07), Math.max(1.5, v.s * .07));
		}
		c.globalAlpha = 1;
	});
}
function windows(c, x, y, w, h, cols, rows, color, i, density = .7) {
	const cw = w / (cols * 2 + 1);
	const ch = h / (rows * 2 + 1);
	c.fillStyle = color;
	for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) if (rnd(i + a * 3.1, b + 7) < density) c.fillRect(x + cw * (1 + a * 2), y + ch * (1 + b * 2), cw, ch);
}
function back(p) {
	const { c, v, n } = p;
	const g = sy(v, 0);
	switch (n) {
		case 1:
			clouds(p, .04, "#ffffff", .85);
			ridge(p, .1, "#bddba0", 2.4, .7, 11);
			ridge(p, .16, "#aed38c", 1.5, .5, 7);
			break;
		case 2:
			c.fillStyle = "#fff1b8";
			circ(c, v.w * .78, sy(v, 8), v.s * .9);
			c.fill();
			layer(p, .1, 7, (i, x0, tile) => {
				const mh = (2.2 + rnd(i, 1) * 2.6) * v.s;
				const mw = tile * (.38 + rnd(i, 2) * .2);
				const x = x0 + rnd(i, 3) * tile * .4;
				poly(c, [
					x,
					g,
					x + mw * .12,
					g - mh,
					x + mw * .88,
					g - mh,
					x + mw,
					g
				]);
				paint(c, "#9a7aa8");
			});
			break;
		case 3:
			layer(p, .05, 6, (i, x0, tile) => {
				const x = x0 + rnd(i, 1) * tile;
				const y = sy(v, 7.4 + rnd(i, 2) * 1.8);
				const r = v.s * .4;
				c.globalAlpha = .55;
				for (let k = 0; k < 5; k++) {
					circ(c, x + Math.cos(k * TAU / 5) * r * 1.3, y + Math.sin(k * TAU / 5) * r * 1.3, r);
					paint(c, k % 2 ? "#ffd0e0" : "#A6E3D9");
				}
				c.globalAlpha = 1;
			});
			layer(p, .14, 4.2, (i, x0, tile) => {
				const h = (1.8 + rnd(i, 1) * 2.4) * v.s;
				const w = tile * .55;
				const x = x0 + rnd(i, 2) * tile * .35;
				rr(c, x, g - h, w, h, w * .45);
				paint(c, [
					"#e7709a",
					"#8E5CC7",
					"#6cc0c0",
					"#f0a050"
				][i & 3]);
				circ(c, x + w / 2, g - h * .6, w * .2);
				paint(c, "#d6f4ff", "#3d2a5a", 2);
			});
			break;
		case 4: {
			c.strokeStyle = "rgba(160,130,90,0.22)";
			c.lineWidth = 1.5;
			const tile = v.s * 1.6;
			const off = p.reduced ? 0 : v.camX * v.s * .1 % tile;
			for (let x = -off; x < v.w; x += tile) {
				c.beginPath();
				c.moveTo(x, 0);
				c.lineTo(x, v.h);
				c.stroke();
			}
			for (let y = sy(v, 0) % tile; y < v.h; y += tile) {
				c.beginPath();
				c.moveTo(0, y);
				c.lineTo(v.w, y);
				c.stroke();
			}
			layer(p, .1, 6, (_i, x0, t) => {
				rr(c, x0 + t * .1, sy(v, 9.6), t * .8, v.s * 2.6, 6);
				paint(c, "rgba(160,102,60,0.55)", "rgba(90,50,20,0.5)", 2);
				rr(c, x0 + t * .2, sy(v, 9.3), t * .28, v.s * 2, 4);
				paint(c, "rgba(180,125,80,0.6)");
				rr(c, x0 + t * .52, sy(v, 9.3), t * .28, v.s * 2, 4);
				paint(c, "rgba(180,125,80,0.6)");
			});
			break;
		}
		case 5:
			clouds(p, .04, "#ffffff", .9);
			layer(p, .08, 13, (_i, x0) => {
				for (const dx of [0, 2.2]) {
					const x = x0 + dx * v.s;
					poly(c, [
						x,
						g,
						x + v.s * .35,
						g - v.s * 2.4,
						x + v.s * 1.15,
						g - v.s * 2.4,
						x + v.s * 1.5,
						g
					]);
					paint(c, "#c9c9d6");
					c.fillStyle = "rgba(255,255,255,0.8)";
					circ(c, x + v.s * .8, g - v.s * 2.7, v.s * .4);
					c.fill();
				}
			});
			ridge(p, .12, "#8fce6c", 1, .35, 9);
			break;
		case 6:
			c.fillStyle = "rgba(255,240,200,0.18)";
			circ(c, v.w * .72, sy(v, 7.5), v.s * 1.9);
			c.fill();
			c.fillStyle = "#f7ecc7";
			circ(c, v.w * .72, sy(v, 7.5), v.s * 1.3);
			c.fill();
			c.fillStyle = "rgba(200,190,150,0.5)";
			circ(c, v.w * .72 - v.s * .4, sy(v, 7.8), v.s * .28);
			c.fill();
			layer(p, .12, 11, (i, x0) => {
				const x = x0 + v.s;
				c.fillStyle = "#3a3470";
				c.fillRect(x, g - v.s * 3, v.s * 5, v.s * 3);
				poly(c, [
					x - v.s * .2,
					g - v.s * 3,
					x + v.s * 2.5,
					g - v.s * 4.6,
					x + v.s * 5.2,
					g - v.s * 3
				]);
				c.fill();
				c.fillRect(x + v.s * .4, g - v.s * 4.8, v.s * .9, v.s * 2);
				poly(c, [
					x + v.s * .3,
					g - v.s * 4.8,
					x + v.s * .85,
					g - v.s * 5.6,
					x + v.s * 1.5,
					g - v.s * 4.8
				]);
				c.fill();
				windows(c, x, g - v.s * 3, v.s * 5, v.s * 3, 4, 2, "#F2A541", i, .6);
			});
			break;
		case 7:
			ridge(p, .08, "#8EA2B8", 2.2, 1.7, 8, "jag", "#F4F6F8");
			ridge(p, .15, "#a8bacb", 1.2, 1, 5.5, "jag", "#ffffff");
			break;
		case 8:
			layer(p, .08, 22, (_i, x0) => {
				const x = x0 + v.s * 4;
				poly(c, [
					x,
					g,
					x + v.s * 5,
					g - v.s * 5.2,
					x + v.s * 7,
					g - v.s * 5.2,
					x + v.s * 12,
					g
				]);
				paint(c, "#7a3028");
				poly(c, [
					x + v.s * 5,
					g - v.s * 5.2,
					x + v.s * 6,
					g - v.s * 4.6,
					x + v.s * 7,
					g - v.s * 5.2
				]);
				paint(c, "#F26B1D");
				c.globalAlpha = .5;
				for (let k = 0; k < 4; k++) {
					const t = p.reduced ? 0 : (p.time * .3 + k * .25) % 1;
					circ(c, x + v.s * 6 + Math.sin(k + p.time * .3) * v.s * .3, g - v.s * (5.6 + t * 2.6), v.s * (.5 + t * .6));
					paint(c, "#d9ccc0");
				}
				c.globalAlpha = 1;
			});
			c.fillStyle = "#3F8F8C";
			c.fillRect(0, g - v.s * .5, v.w, v.s);
			break;
		case 9:
			stars(p, .03, 6, "#bde8ff");
			layer(p, .08, 3, (i, x0, tile) => {
				const h = (2.5 + rnd(i, 1) * 3.5) * v.s;
				const x = x0 + tile * .05;
				c.fillStyle = "#1e2a6e";
				rr(c, x, g - h, tile * .8, h, 6);
				c.fill();
				windows(c, x, g - h, tile * .8, h, 3, Math.max(2, Math.floor(h / v.s / .7)), "#FFD84A", i, .45);
			});
			break;
		case 11:
			c.fillStyle = "#fff4b0";
			circ(c, v.w * .8, sy(v, 8.2), v.s * .9);
			c.fill();
			clouds(p, .04, "#ffffff", .8);
			c.fillStyle = "#3cc2c9";
			c.fillRect(-20, sy(v, 2.2), v.w + 40, g - sy(v, 2.2));
			c.fillStyle = "rgba(255,255,255,0.5)";
			layer(p, .12, 3, (i, x0, tile) => c.fillRect(x0 + rnd(i, 1) * tile, sy(v, 1.6 + rnd(i, 2) * .5), v.s * .6, Math.max(2, v.s * .05)));
			layer(p, .16, 8, (i, x0, tile) => {
				const x = x0 + tile * (.2 + rnd(i, 1) * .5);
				const top = sy(v, 3.2 + rnd(i, 2) * .8);
				c.fillStyle = "#6b4a2b";
				c.fillRect(x - v.s * .12, top, v.s * .24, g - top);
				for (let k = 0; k < 5; k++) {
					circ(c, x + (k - 2) * v.s * .55, top - k % 2 * v.s * .35, v.s * .7);
					paint(c, "#2f6b3a");
				}
				for (let k = 0; k < 9; k++) {
					circ(c, x + (rnd(i, 20 + k) - .5) * v.s * 2.8, top - v.s * .3 + (rnd(i, 40 + k) - .5) * v.s, v.s * .16);
					paint(c, "#d7263d");
				}
			});
			break;
		case 12:
			clouds(p, .04, "#ffffff", .9);
			layer(p, .1, 3.4, (i, x0, tile) => {
				const h = (1.8 + rnd(i, 1) * 2.8) * v.s;
				rr(c, x0 + tile * .1, g - h, tile * .6, h + 12, v.s * .3);
				paint(c, i % 2 ? "#bcbcbc" : "#a8a8a8", "#4a4a4a", 1.5);
				windows(c, x0 + tile * .1, g - h, tile * .6, h, 2, Math.max(1, Math.floor(h / v.s / .9)), "#ececec", i, .6);
			});
			if (p.reduced) {
				c.fillStyle = "rgba(20,20,20,0.18)";
				for (const f of [.23, .61]) c.fillRect(v.w * f, 0, 1.5, v.h);
			} else {
				const f = Math.floor(p.time * 12);
				c.fillStyle = "rgba(20,20,20,0.32)";
				for (let k = 0; k < 4; k++) if (rnd(f, k) < .7) c.fillRect(rnd(f, k + 9) * v.w, 0, 1.5, v.h);
				c.fillStyle = "rgba(20,20,20,0.3)";
				for (let k = 0; k < 10; k++) c.fillRect(rnd(f, k + 20) * v.w, rnd(f, k + 30) * v.h, 2, 2);
				c.fillStyle = `rgba(0,0,0,${.02 + .06 * rnd(f, 77)})`;
				c.fillRect(-20, -20, v.w + 40, v.h + 40);
			}
			break;
		case 13: {
			ridge(p, .08, "#f6d9a0", 2.4, .6, 9);
			const d = v.s * .34;
			const off = p.reduced ? 0 : v.camX * v.s * .05 % d;
			c.beginPath();
			for (let y = d / 2; y < g; y += d) {
				const r = d * .34 * (1 - y / g) + .4;
				for (let x = -off + Math.round(y / d) % 2 * d / 2; x < v.w + d; x += d) {
					c.moveTo(x + r, y);
					c.arc(x, y, r, 0, TAU);
				}
			}
			c.fillStyle = "rgba(214,40,40,0.35)";
			c.fill();
			layer(p, .18, 13, (_i, x0, tile) => {
				const gx = x0 + tile * .55;
				c.fillStyle = "#fffdf3";
				c.fillRect(gx, 0, v.s * .4, v.h);
				c.fillStyle = "#1a1a1a";
				c.fillRect(gx - 2, 0, 3, v.h);
				c.fillRect(gx + v.s * .4 - 1, 0, 3, v.h);
			});
			break;
		}
		case 14:
			clouds(p, .04, "#fff6fb", .9);
			ridge(p, .08, "#ffc2e0", 2.6, .6, 10);
			ridge(p, .14, "#b8f0d8", 1.6, .5, 7);
			layer(p, .12, 4.5, (i, x0, tile) => {
				const x = x0 + tile * (.2 + rnd(i, 1) * .5);
				const r = v.s * (.9 + rnd(i, 2) * .7);
				c.beginPath();
				c.ellipse(x, g, r, r * 1.1, 0, Math.PI, 0);
				c.closePath();
				paint(c, [
					"#ff9ccc",
					"#ffe08a",
					"#a8e6ff",
					"#c9a8ff"
				][i & 3], "#ffffffaa", 2);
				c.fillStyle = "rgba(255,255,255,0.8)";
				for (let k = 0; k < 6; k++) c.fillRect(x + (rnd(i, 10 + k) - .5) * r * 1.4, g - rnd(i, 20 + k) * r * .9 - 4, 3, 3);
			});
			break;
		case 15: {
			c.fillStyle = "#ffb55e";
			circ(c, v.w * .7, sy(v, 2.6), v.s * 1.1);
			c.fill();
			stars(p, .03, 4, "#cfeaff");
			ridge(p, .08, "#2d5560", 2.8, 1, 12, "jag");
			const pine = (x, h, w, col) => {
				c.fillStyle = col;
				for (let k = 0; k < 4; k++) {
					const top = g - h + k * h / 4.6;
					const half = w * (.35 + k * .2);
					poly(c, [
						x,
						top - h * .2,
						x - half,
						top + h * .3,
						x + half,
						top + h * .3
					]);
					c.fill();
				}
				c.fillRect(x - w * .06, g - h * .15, w * .12, h * .15);
			};
			layer(p, .12, 2.2, (i, x0, tile) => pine(x0 + tile * rnd(i, 1), v.s * (2.4 + rnd(i, 2) * 1.6), v.s * .9, "#173640"));
			layer(p, .18, 2.9, (i, x0, tile) => pine(x0 + tile * rnd(i, 3), v.s * (2.8 + rnd(i, 4) * 1.8), v.s * 1.1, "#0f2229"));
			break;
		}
		case 16: {
			c.fillStyle = "rgba(230,57,70,0.28)";
			const d = v.s * .55;
			const off = p.reduced ? 0 : v.camX * v.s * .05 % d;
			c.beginPath();
			for (let y = d / 2; y < g; y += d) for (let x = -off + Math.round(y / d) % 2 * d / 2; x < v.w + d; x += d) {
				c.moveTo(x + d * .22, y);
				c.arc(x, y, d * .22, 0, TAU);
			}
			c.fill();
			layer(p, .06, 16, (i, x0) => {
				const x = x0 + v.s * 5;
				const y = sy(v, 6.6 - rnd(i, 1) * 1.4);
				star(c, x, y, v.s * 1.3, 10, .62);
				paint(c, "#fff", "#111", Math.max(2, v.s * .07));
				c.fillStyle = "#e63946";
				c.font = `900 ${v.s * .7}px system-ui, sans-serif`;
				c.textAlign = "center";
				c.textBaseline = "middle";
				c.fillText("POW!", x, y);
			});
			layer(p, .1, 2.6, (i, x0, tile) => {
				const h = (2 + rnd(i, 1) * 3.4) * v.s;
				c.fillStyle = [
					"#1d4ed8",
					"#e63946",
					"#ff9f1c"
				][i % 3];
				c.fillRect(x0 + tile * .08, g - h, tile * .74, h);
				c.strokeStyle = "#111";
				c.lineWidth = Math.max(2, v.s * .07);
				c.strokeRect(x0 + tile * .08, g - h, tile * .74, h);
				windows(c, x0 + tile * .08, g - h, tile * .74, h, 2, Math.max(1, Math.floor(h / v.s / .8)), "#fff7c2", i, .6);
			});
			break;
		}
		case 17:
			clouds(p, .04, "#ffffff", .9);
			ridge(p, .08, "#8fdccf", 2.8, .9, 9);
			ridge(p, .14, "#5cc5b5", 1.8, .6, 6);
			layer(p, .14, 3.6, (i, x0, tile) => {
				const x = x0 + tile * (.2 + rnd(i, 1) * .5);
				const h = v.s * (1.6 + rnd(i, 2) * .8);
				c.fillStyle = "#7a5a3a";
				c.fillRect(x - v.s * .07, g - h, v.s * .14, h);
				for (let k = 0; k < 4; k++) {
					ell(c, x, g - h - v.s * .2, v.s * (.7 - k * .16), v.s * (.85 - k * .2));
					c.fillStyle = k % 2 ? "#fff" : "#e0453a";
					c.fill();
				}
				ell(c, x, g - h - v.s * .2, v.s * .7, v.s * .85);
				c.strokeStyle = "#24474a";
				c.lineWidth = 2;
				c.stroke();
			});
			break;
		case 18:
			clouds(p, .03, "#ffffff", .9);
			layer(p, .05, 11, (i, x0, tile) => {
				const x = x0 + tile * .4;
				const y = sy(v, 4.8 + rnd(i, 1) * 2.6);
				c.globalAlpha = .75;
				c.fillStyle = "#ffffff";
				for (const [dx, dy, k] of [
					[
						0,
						0,
						1.4
					],
					[
						1.5,
						.3,
						1.1
					],
					[
						-1.5,
						.4,
						1
					],
					[
						.6,
						-.7,
						1.1
					]
				]) {
					circ(c, x + dx * v.s, y + dy * v.s, k * v.s);
					c.fill();
				}
				c.globalAlpha = 1;
			});
			ridge(p, .1, "#cdeab8", 2, .6, 10);
			layer(p, .12, 8, (i, x0, tile) => {
				const x = x0 + tile * (.3 + rnd(i, 1) * .3);
				const y = sy(v, 3.4 + rnd(i, 2) * 2.4) + (p.reduced ? 0 : Math.sin(p.time * .8 + i) * 4);
				poly(c, [
					x - v.s * 1.3,
					y,
					x + v.s * 1.3,
					y,
					x + v.s * .2,
					y + v.s * 1.4
				]);
				paint(c, "#b8946a", "#8a6a44", 1.5);
				ell(c, x, y, v.s * 1.3, v.s * .3);
				paint(c, "#8ed07a", "#5aa04a", 1.5);
				circ(c, x - v.s * .4, y - v.s * .45, v.s * .35);
				paint(c, "#6fbf6a");
			});
			break;
		case 19: {
			const u = Math.max(4, Math.round(v.s * .34));
			layer(p, .04, 9, (i, x0, tile) => {
				const x = Math.round((x0 + tile * rnd(i, 1)) / u) * u;
				const y = Math.round(sy(v, 7 + rnd(i, 2) * 2) / u) * u;
				c.fillStyle = "#ffffff";
				c.fillRect(x, y, u * 6, u * 2);
				c.fillRect(x + u, y - u, u * 3, u);
				c.fillRect(x + u * 2, y - u * 2, u * 2, u);
			});
			const mountain = (x0, cols, rows, col, snow) => {
				const mid = (cols - 1) / 2;
				for (let k = 0; k < cols; k++) {
					const hh = Math.max(1, Math.round(rows * (1 - Math.abs(k - mid) / (mid + 1)))) * u;
					const x = Math.round(x0 / u) * u + k * u;
					c.fillStyle = col;
					c.fillRect(x, Math.round(g / u) * u - hh, u, hh + u);
					if (snow && hh > u * 3) {
						c.fillStyle = "#ffffff";
						c.fillRect(x, Math.round(g / u) * u - hh, u, u * 2);
					}
				}
			};
			layer(p, .07, 6.5, (i, x0) => mountain(x0, 14, 8 + Math.floor(rnd(i, 1) * 3), "#2f5fc4", true));
			layer(p, .13, 4.4, (i, x0, tile) => mountain(x0 + tile * .1, 9, 4 + Math.floor(rnd(i, 2) * 2), "#2e8a3e", false));
			break;
		}
		case 20:
			clouds(p, .04, "#ffffff", .9);
			layer(p, .1, 2.8, (i, x0, tile) => {
				const h = (2 + rnd(i, 1) * 3) * v.s;
				const x = x0 + tile * .08;
				const bw = tile * .76;
				c.fillStyle = [
					"#e53935",
					"#1e88e5",
					"#fdd835",
					"#43a047",
					"#fb8c00"
				][i % 5];
				c.fillRect(x, g - h, bw, h);
				c.strokeStyle = "rgba(0,0,0,0.25)";
				c.lineWidth = 1.5;
				for (let y = g - h; y < g; y += v.s * .4) {
					c.beginPath();
					c.moveTo(x, y);
					c.lineTo(x + bw, y);
					c.stroke();
				}
				c.fillStyle = "rgba(255,255,255,0.45)";
				for (let k = 0; k < 3; k++) {
					rr(c, x + bw * (.1 + k * .3), g - h - v.s * .14, bw * .2, v.s * .16, 3);
					c.fill();
				}
				windows(c, x, g - h, bw, h, 2, Math.max(1, Math.floor(h / v.s / .8)), "#cfeeff", i, .6);
			});
			break;
		case 21: {
			const top = sy(v, 10);
			const cols = [
				"#ffd23f",
				"#ff9a3c",
				"#ff5a36",
				"#d6317f",
				"#8a2fa0",
				"#5b2a86"
			];
			const bh = (g - top) / cols.length;
			cols.forEach((col, k) => {
				c.fillStyle = col;
				c.fillRect(-20, g - bh * (k + 1), v.w + 40, bh + 1);
			});
			c.fillStyle = "#fff2a8";
			c.beginPath();
			c.arc(v.w * .72, g - bh * .3, v.s * 1.5, Math.PI, 0);
			c.fill();
			c.strokeStyle = "#0d0d0d";
			c.lineWidth = Math.max(2, v.s * .07);
			c.stroke();
			layer(p, .1, 2.4, (i, x0, tile) => {
				const h = (1.6 + rnd(i, 1) * 3.2) * v.s;
				c.fillStyle = "#2a1a3a";
				c.fillRect(x0 + tile * .06, g - h, tile * .7, h);
				c.strokeStyle = "#0d0d0d";
				c.lineWidth = Math.max(2, v.s * .07);
				c.strokeRect(x0 + tile * .06, g - h, tile * .7, h);
				windows(c, x0 + tile * .06, g - h, tile * .7, h, 2, Math.max(1, Math.floor(h / v.s / .9)), "#ffb02e", i, .35);
			});
			break;
		}
		case 22: {
			stars(p, .03, 12, "#ffffff");
			stars(p, .06, 6, "#cfe0ff");
			const band = c.createLinearGradient(0, sy(v, 8), v.w, sy(v, 3));
			band.addColorStop(0, "rgba(180,200,255,0)");
			band.addColorStop(.5, "rgba(180,200,255,0.16)");
			band.addColorStop(1, "rgba(180,200,255,0)");
			c.fillStyle = band;
			c.fillRect(0, sy(v, 10), v.w, sy(v, 0) - sy(v, 10));
			const cx = v.w * .72;
			const cy = sy(v, 7.6);
			const halo = c.createRadialGradient(cx, cy, 0, cx, cy, v.s * 1.6);
			halo.addColorStop(0, "rgba(255,240,170,0.5)");
			halo.addColorStop(1, "rgba(255,240,170,0)");
			c.fillStyle = halo;
			circ(c, cx, cy, v.s * 1.6);
			c.fill();
			[
				[0, 0],
				[.5, -.2],
				[-.45, -.25],
				[.2, .4],
				[-.3, .35],
				[.85, .2],
				[-.85, .1]
			].forEach(([dx, dy], k) => {
				const tw = p.reduced ? 1 : .75 + .25 * Math.sin(p.time * 2 + k * 1.7);
				c.globalAlpha = tw;
				star(c, cx + dx * v.s * .7, cy + dy * v.s * .7, v.s * (k === 0 ? .2 : .14), 4, .35);
				c.fillStyle = "#fff6c0";
				c.fill();
			});
			c.globalAlpha = 1;
			ridge(p, .08, "#16264a", 2.6, .9, 12);
			ridge(p, .14, "#101b38", 1.6, .6, 8);
			break;
		}
		case 23:
			clouds(p, .04, "#ffffff", .9);
			ridge(p, .07, "#d5f3ce", 2.2, .7, 10);
			layer(p, .1, 5.5, (i, x0, tile) => {
				const x = x0 + tile * (.3 + rnd(i, 1) * .3);
				const hh = (1.6 + rnd(i, 2) * 1.4) * v.s;
				ell(c, x, g - hh * .5, v.s * .55, hh * .5);
				paint(c, "#9a6a4a", "rgba(60,30,20,0.4)", 2);
				c.save();
				ell(c, x, g - hh * .5, v.s * .55, hh * .5);
				c.clip();
				c.fillStyle = [
					"#ffb3d9",
					"#bde7ff",
					"#fff4b0"
				][i % 3];
				c.fillRect(x - v.s * .6, g - hh * .6, v.s * 1.2, hh * .14);
				c.restore();
			});
			ridge(p, .16, "#c4ecc0", 1.4, .5, 7);
			break;
		case 24:
			clouds(p, .05, "#4e566b", .95);
			clouds(p, .09, "#5d667c", .8);
			layer(p, .1, 3.2, (i, x0, tile) => {
				const h = (1.2 + rnd(i, 1) * 2.2) * v.s;
				const x = x0 + tile * .1;
				const bw = tile * .62;
				c.fillStyle = "#343a4c";
				c.fillRect(x, g - h, bw, h);
				c.fillRect(x + bw * .65, g - h - v.s * .5, bw * .16, v.s * .5);
				windows(c, x, g - h, bw, h, 2, Math.max(1, Math.floor(h / v.s / .8)), "#ffd166", i, .4);
			});
			if (!p.reduced) {
				c.strokeStyle = "rgba(190,210,245,0.35)";
				c.lineWidth = 1.5;
				for (let i = 0; i < 24; i++) {
					const rx = (i * 83.1 + p.time * 40) % (v.w + 60) - 30;
					const ry = (i * 47.3 + p.time * 300) % v.h;
					c.beginPath();
					c.moveTo(rx, ry);
					c.lineTo(rx - 5, ry + 14);
					c.stroke();
				}
			}
			break;
		case 25:
			stars(p, .04, 9, "#9fe8ff");
			layer(p, .1, 3, (i, x0, tile) => {
				const h = (2 + rnd(i, 1) * 3.5) * v.s;
				const x = x0 + tile * .08;
				const bw = tile * .7;
				c.fillStyle = "#10163f";
				c.fillRect(x, g - h, bw, h);
				c.fillStyle = i % 2 ? "#ff3e9a" : "#3ee0ff";
				c.fillRect(x, g - h, bw, Math.max(2, v.s * .07));
				windows(c, x, g - h, bw, h, 2, Math.max(1, Math.floor(h / v.s / .8)), i % 2 ? "#ff7ac0" : "#7ff0ff", i, .5);
				if (i % 3 === 0) c.fillRect(x + bw * .45, g - h - v.s * .7, v.s * .06, v.s * .7);
			});
			break;
		case 26:
			c.fillStyle = "rgba(20,20,40,0.16)";
			layer(p, .05, 6, (i, x0, tile) => {
				const x = x0 + tile * (.1 + rnd(i, 1) * .5);
				const y = sy(v, 6.6 + rnd(i, 2) * 2);
				const r = v.s * (.9 + rnd(i, 3) * .5);
				const d = Math.max(4, v.s * .16);
				for (let a = -r; a < r; a += d) for (let b = -r * .5; b < r * .5; b += d) if (a * a / (r * r) + b * b / (r * r * .25) < 1) {
					circ(c, x + a + (Math.round(b / d) % 2 ? d / 2 : 0), y + b, d * .28);
					c.fill();
				}
			});
			layer(p, .12, 3.4, (i, x0, tile) => {
				const x = x0 + tile * (.1 + rnd(i, 1) * .7);
				const len = (.8 + rnd(i, 2) * 2.2) * v.s;
				const top = sy(v, 10);
				c.fillStyle = "#1a1030";
				c.fillRect(x, top, v.s * .22, len);
				circ(c, x + v.s * .11, top + len, v.s * .2);
				c.fill();
			});
			break;
		case 27:
			c.fillStyle = "#fff2b8";
			circ(c, v.w * .7, sy(v, 3.2), v.s * 1.4);
			c.fill();
			clouds(p, .04, "#ffd1c4", .9);
			layer(p, .07, 7, (i, x0, tile) => {
				const x = x0 + tile * (.2 + rnd(i, 1) * .5);
				const y = sy(v, 5 + rnd(i, 2) * 3) + (p.reduced ? 0 : Math.sin(p.time * .8 + i) * 5);
				const r = v.s * .55;
				circ(c, x, y, r);
				paint(c, [
					"#d6317f",
					"#5b2a86",
					"#ff7a3c"
				][i % 3]);
				rr(c, x - r * .25, y + r * 1.2, r * .5, r * .3, 2);
				paint(c, "#3a2208");
			});
			ridge(p, .12, "#8a3f6a", 1.4, .6, 9);
			break;
		default:
			stars(p, .04, 9, "#ffffff");
			layer(p, .07, 18, (i, x0) => {
				const x = x0 + v.s * 6;
				const y = sy(v, 6.8 - rnd(i, 1) * 1.6);
				c.fillStyle = i % 2 ? "#F28C38" : "#3FB8AF";
				circ(c, x, y, v.s * 1.5);
				c.fill();
				c.fillStyle = "rgba(255,255,255,0.22)";
				circ(c, x - v.s * .5, y - v.s * .5, v.s * .55);
				c.fill();
				c.strokeStyle = "#C3B1E1";
				c.lineWidth = v.s * .16;
				ell(c, x, y, v.s * 2.5, v.s * .55, -.35);
				c.stroke();
			});
	}
}
function mid(p) {
	const { c, v, n } = p;
	const g = sy(v, 0);
	switch (n) {
		case 1:
			layer(p, .32, 6, (i, x0, tile) => {
				const x = x0 + tile * (.2 + rnd(i, 1) * .4);
				if (i % 3 === 0) {
					c.fillStyle = "#F6E7C8";
					c.fillRect(x, g - v.s * 1.1, v.s * 1.6, v.s * 1.1);
					poly(c, [
						x - v.s * .2,
						g - v.s * 1.1,
						x + v.s * .8,
						g - v.s * 1.9,
						x + v.s * 1.8,
						g - v.s * 1.1
					]);
					paint(c, "#D9825B");
				} else {
					c.fillStyle = "#e8e0cf";
					c.fillRect(x, g - v.s * 1.7, v.s * .22, v.s * 1.7);
					for (const [dx, dy, r] of [
						[
							0,
							-1.9,
							.75
						],
						[
							-.5,
							-1.5,
							.55
						],
						[
							.5,
							-1.5,
							.55
						]
					]) {
						circ(c, x + v.s * .11 + dx * v.s, g + dy * v.s, r * v.s);
						paint(c, "#86B864");
					}
				}
			});
			break;
		case 2:
			layer(p, .3, 6, (i, x0, tile) => {
				const x = x0 + tile * .2;
				const mh = (1.2 + rnd(i, 4) * 1.4) * v.s;
				const mw = tile * .5;
				poly(c, [
					x,
					g,
					x + mw * .1,
					g - mh,
					x + mw * .9,
					g - mh,
					x + mw,
					g
				]);
				paint(c, "#d9783b");
				c.fillStyle = "#b8602c";
				c.fillRect(x + mw * .05, g - mh * .55, mw * .9, mh * .08);
			});
			break;
		case 3:
			layer(p, .34, 3, (i, x0, tile) => {
				const x = x0 + tile * .3;
				const h = (1.5 + rnd(i, 1) * 1.6) * v.s;
				c.strokeStyle = "#7fcf3a";
				c.lineWidth = v.s * .3;
				c.lineCap = "round";
				c.beginPath();
				c.moveTo(x, g);
				for (let k = 1; k <= 6; k++) c.lineTo(x + Math.sin(k * 1.3 + i + (p.reduced ? 0 : p.time)) * v.s * .25, g - h * k / 6);
				c.stroke();
			});
			layer(p, .4, 5, (i, x0, tile) => {
				const t = p.reduced ? .4 : (p.time * .18 + rnd(i, 1)) % 1;
				const x = x0 + rnd(i, 2) * tile;
				circ(c, x, sy(v, .5 + t * 9), v.s * (.12 + rnd(i, 3) * .12));
				paint(c, "rgba(255,255,255,0.35)", "rgba(255,255,255,0.8)", 1.5);
			});
			break;
		case 4:
			c.fillStyle = "#b07a48";
			c.fillRect(0, g - v.s * 1.1, v.w, v.s * 1.1);
			c.fillStyle = "#8a5a30";
			c.fillRect(0, g - v.s * 1.1, v.w, v.s * .12);
			layer(p, .3, 9, (i, x0, tile) => {
				if (i % 2) return;
				const x = x0 + tile * .3;
				c.beginPath();
				c.moveTo(x, g - v.s * 1.1);
				c.lineTo(x, g - v.s * 1.1 - v.s * .4);
				c.arc(x + v.s * .65, g - v.s * 1.5, v.s * .65, Math.PI, 0);
				c.lineTo(x + v.s * 1.3, g - v.s * 1.1);
				c.closePath();
				paint(c, "#2a1a10");
			});
			break;
		case 5:
			layer(p, .3, 5, (i, x0, tile) => {
				const x = x0 + tile * (.1 + rnd(i, 1) * .3);
				if (i % 2) {
					c.fillStyle = "#6a4a2a";
					c.fillRect(x + v.s * .2, g - v.s * .9, v.s * .2, v.s * .9);
					circ(c, x + v.s * .3, g - v.s * 1.4, v.s * .7);
					paint(c, "#5eaa3c");
				} else {
					c.fillStyle = i % 4 === 0 ? "#E7A6C0" : "#B9A3D6";
					c.fillRect(x, g - v.s * 1.5, v.s * 2.2, v.s * 1.5);
					poly(c, [
						x - v.s * .1,
						g - v.s * 1.5,
						x + v.s * 1.1,
						g - v.s * 2.2,
						x + v.s * 2.3,
						g - v.s * 1.5
					]);
					paint(c, "#b2573c");
					c.fillStyle = "#fff";
					c.fillRect(x + v.s * .4, g - v.s * 1.1, v.s * .5, v.s * .5);
				}
			});
			break;
		case 6:
			c.fillStyle = "rgba(127,176,105,0.18)";
			c.fillRect(0, g - v.s * 1.6, v.w, v.s * 1.6);
			layer(p, .3, 4.5, (_i, x0, tile) => {
				const x = x0 + tile * .4;
				c.strokeStyle = "#4b3369";
				c.lineWidth = v.s * .14;
				c.lineCap = "round";
				c.beginPath();
				c.moveTo(x, g);
				c.lineTo(x + v.s * .1, g - v.s * 1.6);
				c.moveTo(x + v.s * .08, g - v.s * 1.1);
				c.lineTo(x + v.s * .8, g - v.s * 1.7);
				c.moveTo(x + v.s * .1, g - v.s * 1.4);
				c.lineTo(x - v.s * .6, g - v.s * 1.9);
				c.stroke();
			});
			break;
		case 7:
			layer(p, .3, 4.5, (i, x0, tile) => {
				const x = x0 + tile * (.1 + rnd(i, 1) * .3);
				if (i % 2) for (let k = 0; k < 3; k++) {
					poly(c, [
						x - v.s * (.7 - k * .15),
						g - v.s * (.5 + k * .5),
						x + v.s * .3,
						g - v.s * (1.4 + k * .5),
						x + v.s * (1.3 + k * .15),
						g - v.s * (.5 + k * .5)
					]);
					paint(c, "#2F6B3A");
				}
				else {
					c.fillStyle = i % 4 === 0 ? "#C8423B" : "#E9C24B";
					c.fillRect(x, g - v.s * 1.1, v.s * 1.5, v.s * 1.1);
					poly(c, [
						x - v.s * .1,
						g - v.s * 1.1,
						x + v.s * .75,
						g - v.s * 1.8,
						x + v.s * 1.6,
						g - v.s * 1.1
					]);
					paint(c, "#F4F6F8");
				}
			});
			break;
		case 8:
			layer(p, .3, 6, (i, x0, tile) => {
				const x = x0 + tile * (.2 + rnd(i, 1) * .4);
				ell(c, x, g - v.s * .1, v.s * 1.3, v.s * .3);
				paint(c, "#F26B1D");
				const glow = p.reduced ? .25 : .2 + .12 * Math.sin(p.time * 2 + i);
				c.globalAlpha = glow;
				ell(c, x, g - v.s * .1, v.s * 2, v.s * .7);
				paint(c, "#ffb347");
				c.globalAlpha = 1;
			});
			break;
		case 9:
			layer(p, .3, 2.6, (i, x0, tile) => {
				const h = (1.6 + rnd(i, 1) * 3) * v.s;
				const x = x0 + tile * .1;
				c.fillStyle = "#2b2f7a";
				rr(c, x, g - h, tile * .75, h, 5);
				c.fill();
				c.fillStyle = i % 2 ? "#FF3E9A" : "#3EE0FF";
				c.fillRect(x, g - h, tile * .75, Math.max(2, v.s * .08));
				windows(c, x, g - h, tile * .75, h, 2, Math.max(1, Math.floor(h / v.s / .8)), i % 2 ? "#FF3E9A" : "#FFD84A", i, .5);
			});
			break;
		case 11:
			layer(p, .3, 6, (i, x0, tile) => {
				const x = x0 + tile * (.15 + rnd(i, 1) * .5);
				ell(c, x, g, v.s * 1.6, v.s * .6);
				paint(c, "#ecd08a");
				const size = v.s * (.5 + rnd(i, 2) * .25);
				c.fillStyle = i % 2 ? "#d7263d" : "#1f8a4c";
				c.fillRect(x - size / 2, g - v.s * .4 - size, size, size);
				c.fillStyle = "#ffd166";
				c.fillRect(x - size * .08, g - v.s * .4 - size, size * .16, size);
			});
			break;
		case 12:
			layer(p, .3, 4.4, (i, x0, tile) => {
				const x = x0 + tile * (.2 + rnd(i, 1) * .5);
				const h = v.s * (1.6 + rnd(i, 2) * .9);
				const sway = p.reduced ? 0 : Math.sin(p.time * 1.5 + i) * v.s * .08;
				c.beginPath();
				c.moveTo(x, g);
				c.bezierCurveTo(x - v.s * .4, g - h * .4, x + v.s * .4 + sway, g - h * .7, x + sway, g - h);
				c.lineWidth = v.s * .2;
				c.lineCap = "round";
				c.strokeStyle = "#2a2a2a";
				c.stroke();
				circ(c, x + sway, g - h - v.s * .2, v.s * .55);
				paint(c, i % 2 ? "#e4e4e4" : "#bdbdbd", "#2a2a2a", 2.5);
			});
			break;
		case 13:
			layer(p, .3, 4.6, (i, x0, tile) => {
				const x = x0 + tile * (.15 + rnd(i, 1) * .4);
				const hw = v.s * 1.5;
				const hh = v.s * (1 + rnd(i, 2) * .5);
				c.fillStyle = [
					"#ffd23f",
					"#2563eb",
					"#fffdf3"
				][i % 3];
				c.fillRect(x, g - hh, hw, hh);
				poly(c, [
					x - v.s * .15,
					g - hh,
					x + hw / 2,
					g - hh - v.s * .8,
					x + hw + v.s * .15,
					g - hh
				]);
				paint(c, "#d62828", "#1a1a1a", 2.5);
				c.strokeStyle = "#1a1a1a";
				c.lineWidth = 2.5;
				c.strokeRect(x, g - hh, hw, hh);
				c.fillStyle = "#1a1a1a";
				c.fillRect(x + hw * .4, g - hh * .6, hw * .2, hh * .6);
			});
			break;
		case 14:
			layer(p, .3, 4.2, (i, x0, tile) => {
				const x = x0 + tile * (.2 + rnd(i, 1) * .5);
				if (i % 2) {
					c.fillStyle = "#fff";
					c.fillRect(x - v.s * .05, g - v.s * 1.8, v.s * .1, v.s * 1.8);
					circ(c, x, g - v.s * 1.9, v.s * .6);
					paint(c, "#ff7ab8", "#8a2a5c", 2);
					c.strokeStyle = "#fff";
					c.lineWidth = v.s * .12;
					c.beginPath();
					c.arc(x, g - v.s * 1.9, v.s * .3, 0, TAU * .8);
					c.stroke();
				} else {
					rr(c, x - v.s * .7, g - v.s * 1.4, v.s * 1.4, v.s * 1.4, v.s * .6);
					paint(c, [
						"#ffe08a",
						"#a8e6ff",
						"#c9a8ff"
					][i % 3], "#8a2a5c", 2);
					rr(c, x - v.s * .18, g - v.s * .7, v.s * .36, v.s * .7, v.s * .18);
					paint(c, "#7a3a2a");
				}
			});
			break;
		case 15:
			layer(p, .3, 9, (_i, x0, tile) => {
				const x = x0 + tile * .3;
				c.save();
				c.translate(x, g);
				c.rotate(-.05);
				c.fillStyle = "#4a2f1c";
				c.fillRect(0, -v.s * 1.3, v.s * 1.8, v.s * 1.3);
				poly(c, [
					-v.s * .2,
					-v.s * 1.3,
					v.s * .9,
					-v.s * 2.1,
					v.s * 2,
					-v.s * 1.3
				]);
				paint(c, "#2a1a10");
				c.fillStyle = "#ffcf5e";
				c.fillRect(v.s * .3, -v.s * .95, v.s * .45, v.s * .45);
				c.restore();
			});
			layer(p, .36, 3.1, (i, x0, tile) => {
				const x = x0 + tile * (.2 + rnd(i, 1) * .5);
				ell(c, x, g, v.s * .8, v.s * .55);
				c.fillStyle = "#0f2229";
				c.fill();
				if (i % 2) {
					const blink = !p.reduced && (p.time * .7 + i) % 4 < .25;
					c.fillStyle = "#ffe45e";
					for (const dx of [-.2, .2]) if (blink) c.fillRect(x + dx * v.s - v.s * .07, g - v.s * .35, v.s * .14, 2);
					else {
						circ(c, x + dx * v.s, g - v.s * .35, v.s * .07);
						c.fill();
					}
				}
			});
			break;
		case 16:
			layer(p, .3, 3.6, (i, x0, tile) => {
				const x = x0 + tile * (.2 + rnd(i, 1) * .5);
				const h = v.s * (1.2 + rnd(i, 2) * 1.2);
				c.fillStyle = i % 2 ? "#ffd60a" : "#1d4ed8";
				c.fillRect(x, g - h, v.s * .7, h);
				c.fillStyle = i % 2 ? "#e63946" : "#fff";
				for (let yy = g - h + v.s * .2; yy < g - 2; yy += v.s * .35) circ(c, x + v.s * .35, yy, v.s * .09), c.fill();
				c.strokeStyle = "#111";
				c.lineWidth = 2.5;
				c.strokeRect(x, g - h, v.s * .7, h);
			});
			break;
		case 17:
			layer(p, .3, 7, (i, x0, tile) => {
				const x = x0 + tile * .3;
				const h = v.s * (3 + rnd(i, 1) * 1.6);
				const wob = p.reduced ? 0 : Math.sin(p.time * 1.2 + i) * v.s * .05;
				poly(c, [
					x,
					g,
					x + v.s * .2 + wob,
					g - h,
					x + v.s * 1 + wob,
					g - h,
					x + v.s * 1.2,
					g
				]);
				paint(c, "#fff4de", "#24474a", 2);
				c.fillStyle = "#e0453a";
				for (let k = 0; k < 5; k++) c.fillRect(x + v.s * .1, g - h * (.15 + k * .18), v.s * 1, h * .07);
				poly(c, [
					x + v.s * .1 + wob,
					g - h,
					x + v.s * .6 + wob,
					g - h - v.s * .9,
					x + v.s * 1.1 + wob,
					g - h
				]);
				paint(c, "#e0453a", "#24474a", 2);
			});
			break;
		case 18:
			layer(p, .3, 3.4, (i, x0, tile) => {
				const x = x0 + tile * (.2 + rnd(i, 1) * .5);
				for (const [dx, r] of [
					[-.5, .5],
					[0, .65],
					[.5, .45]
				]) {
					circ(c, x + dx * v.s, g - r * v.s * .6, r * v.s);
					c.fillStyle = "#7fc46a";
					c.fill();
				}
				for (let k = 0; k < 4; k++) {
					circ(c, x + (rnd(i, 5 + k) - .5) * v.s * 1.6, g - v.s * (.3 + rnd(i, 9 + k) * .7), v.s * .1);
					c.fillStyle = [
						"#ff8fb8",
						"#ffe45e",
						"#fff"
					][k % 3];
					c.fill();
				}
			});
			break;
		case 19:
			layer(p, .3, 3.2, (_i, x0, tile) => {
				const u = Math.max(4, Math.round(v.s * .3));
				const x = Math.round((x0 + tile * .3) / u) * u;
				const gy = Math.round(g / u) * u;
				c.fillStyle = "#7b4a1f";
				c.fillRect(x + u, gy - u * 3, u, u * 3);
				c.fillStyle = "#1f7a2a";
				c.fillRect(x - u, gy - u * 5, u * 5, u * 2);
				c.fillRect(x, gy - u * 6, u * 3, u);
				c.fillStyle = "#4ec04a";
				c.fillRect(x - u, gy - u * 5, u * 2, u);
			});
			break;
		case 20:
			layer(p, .3, 3.6, (i, x0, tile) => {
				const x = x0 + tile * (.2 + rnd(i, 1) * .4);
				const hh = v.s * (.8 + rnd(i, 2) * .5);
				c.fillStyle = [
					"#fb8c00",
					"#ab47bc",
					"#26a69a"
				][i % 3];
				c.fillRect(x, g - hh, v.s * 1.4, hh);
				c.fillStyle = "rgba(255,255,255,0.45)";
				for (let k = 0; k < 3; k++) {
					rr(c, x + v.s * (.12 + k * .45), g - hh - v.s * .12, v.s * .3, v.s * .14, 3);
					c.fill();
				}
				c.strokeStyle = "rgba(0,0,0,0.3)";
				c.lineWidth = 2;
				c.strokeRect(x, g - hh, v.s * 1.4, hh);
			});
			break;
		case 21:
			layer(p, .3, 3, (i, x0, tile) => {
				const h = v.s * (1 + rnd(i, 1) * 2);
				const x = x0 + tile * .1;
				c.fillStyle = "#1a1026";
				c.fillRect(x, g - h, tile * .6, h);
				c.fillStyle = "#ff5a36";
				c.fillRect(x, g - h, tile * .6, Math.max(3, v.s * .1));
				c.fillStyle = "#1a1026";
				c.fillRect(x + tile * .3, g - h - v.s * .6, v.s * .06, v.s * .6);
			});
			break;
		case 22:
			ridge(p, .3, "#0a1530", .9, .5, 6);
			layer(p, .34, 4, (i, x0, tile) => {
				const x = x0 + tile * (.2 + rnd(i, 1) * .5);
				const h = v.s * (.9 + rnd(i, 2) * .7);
				poly(c, [
					x,
					g - h,
					x - h * .3,
					g,
					x + h * .3,
					g
				]);
				paint(c, "#06101f");
			});
			break;
		case 23:
			layer(p, .3, 2.4, (i, x0, tile) => {
				const x = x0 + tile * (.1 + rnd(i, 1) * .7);
				if (i % 3 === 0) {
					ell(c, x, g - v.s * .22, v.s * .15, v.s * .2);
					paint(c, [
						"#ffb3d9",
						"#bde7ff",
						"#fff4b0"
					][i % 4 % 3], "rgba(60,30,20,0.35)", 1.5);
				} else {
					c.fillStyle = "#6fbf5a";
					c.fillRect(x, g - v.s * .5, v.s * .05, v.s * .5);
					for (let k = 0; k < 5; k++) {
						ell(c, x + v.s * .025 + Math.cos(k * TAU / 5) * v.s * .12, g - v.s * .55 + Math.sin(k * TAU / 5) * v.s * .12, v.s * .09, v.s * .06, k * TAU / 5);
						c.fillStyle = i % 2 ? "#ff9ccc" : "#ffffff";
						c.fill();
					}
					circ(c, x + v.s * .025, g - v.s * .55, v.s * .06);
					paint(c, "#ffd23f");
				}
			});
			break;
		case 24:
			layer(p, .3, 4.5, (i, x0, tile) => {
				const x = x0 + tile * (.3 + rnd(i, 1) * .3);
				c.fillStyle = "#2a2f3d";
				c.fillRect(x, g - v.s * 1.6, v.s * .1, v.s * 1.6);
				const glow = c.createRadialGradient(x + v.s * .05, g - v.s * 1.65, 0, x + v.s * .05, g - v.s * 1.65, v.s * .9);
				glow.addColorStop(0, "rgba(255,220,110,0.65)");
				glow.addColorStop(1, "rgba(255,220,110,0)");
				c.fillStyle = glow;
				circ(c, x + v.s * .05, g - v.s * 1.65, v.s * .9);
				c.fill();
				circ(c, x + v.s * .05, g - v.s * 1.65, v.s * .16);
				paint(c, "#ffe9a6");
			});
			break;
		case 25:
			layer(p, .3, 4, (i, x0, tile) => {
				const x = x0 + tile * (.2 + rnd(i, 1) * .5);
				const h = v.s * (1 + rnd(i, 2));
				c.fillStyle = "#0a0e2a";
				c.fillRect(x, g - h, v.s * .08, h);
				circ(c, x + v.s * .04, g - h, v.s * .1);
				paint(c, i % 2 ? "#ff3e9a" : "#3ee0ff");
				if (i % 2 === 0) {
					rr(c, x + v.s * .2, g - h * .7, v.s * .9, v.s * .35, 6);
					paint(c, "rgba(10,14,42,0.9)", "#3ee0ff", 2);
				}
			});
			break;
		case 26:
			layer(p, .3, 3.4, (i, x0, tile) => {
				const x = x0 + tile * (.2 + rnd(i, 1) * .5);
				ell(c, x, g - v.s * .08, v.s * (.5 + rnd(i, 2) * .5), v.s * .14);
				paint(c, "#1a1030");
				ell(c, x - v.s * .15, g - v.s * .11, v.s * .12, v.s * .03);
				c.fillStyle = "rgba(255,255,255,0.3)";
				c.fill();
			});
			break;
		case 27:
			ridge(p, .3, "#5a2a4a", .9, .5, 7);
			layer(p, .34, 6, (i, x0, tile) => {
				const x = x0 + tile * (.2 + rnd(i, 1) * .5);
				c.fillStyle = "#3a1a30";
				c.fillRect(x, g - v.s * .8, v.s * .9, v.s * .8);
				poly(c, [
					x - v.s * .1,
					g - v.s * .8,
					x + v.s * .45,
					g - v.s * 1.25,
					x + v.s,
					g - v.s * .8
				]);
				paint(c, "#8a2a3a");
				c.fillStyle = "#ffd166";
				c.fillRect(x + v.s * .35, g - v.s * .5, v.s * .2, v.s * .25);
			});
			break;
		default:
			layer(p, .26, 8, (i, x0, tile) => {
				const x = x0 + tile * .3;
				const top = g - v.s * (2.2 + rnd(i, 1) * 1.2);
				c.fillStyle = "#5b5598";
				c.fillRect(x + v.s * .8, top, v.s * .25, g - top);
				ell(c, x + v.s * .92, top, v.s * 1.1, v.s * .28);
				paint(c, "#F5ECD7", "#2b2f5e", 1.5);
				c.beginPath();
				c.arc(x + v.s * .92, top - v.s * .05, v.s * .5, Math.PI, 0);
				paint(c, "rgba(63,184,175,0.7)");
			});
			layer(p, .4, 5, (i, x0, tile) => {
				const x = x0 + rnd(i, 1) * tile;
				const y = sy(v, 1 + rnd(i, 2) * 8) + (p.reduced ? 0 : Math.sin(p.time + i) * 4);
				ell(c, x, y, v.s * .28, v.s * .2, rnd(i, 5));
				paint(c, "#8a84b8");
			});
	}
}
/**
* How much of each painted wall picture's width is the post itself (measured from the pictures), so the picture is drawn
* wide enough that the post matches the wall's hit box. The end pieces (flowers, caps) may stick out a little sideways.
*/
var POST_SHARE = [
	.41,
	.42,
	.44,
	.58,
	.46,
	.65,
	.67,
	.66,
	.96,
	.4,
	.34
];
var postShare = (n) => POST_SHARE[n - 1] ?? .5;
/**
* A wall piece from the paintings: the repeating middle fills it, and an end piece sits at each edge that meets a gap
* (wall-bottom's end points up, for a wall coming up from the ground; wall-top's points down). False if not painted.
*/
/**
* Christmas Coast's walls take turns (pupils' ideas, 26 Nov 2026): the painted candy cane, then a pupil's drawn Christmas
* tree (pointing up from the ground, hanging upside down from the top), then a pupil's drawn present stack with its bow.
*/
function kidsSegment(p, kind, x, w, y0, y1, capTop, capBot) {
	const { c } = p;
	const middle = picture(kidsArt(kind === "tree" ? "trunk" : "gift-middle"));
	const up = picture(kidsArt(kind === "tree" ? "tree-bottom" : "gift-bottom"));
	const down = picture(kidsArt(kind === "tree" ? "tree-top" : "gift-top"));
	if (!middle || !up || !down) return false;
	const mid = x + w / 2;
	const Wc = kind === "tree" ? w * 1.7 : w * 1.5;
	const tileH = w * (middle.naturalHeight / middle.naturalWidth);
	const capUp = Wc * (up.naturalHeight / up.naturalWidth);
	const capDown = Wc * (down.naturalHeight / down.naturalWidth);
	c.save();
	c.beginPath();
	c.rect(mid - Wc / 2 - 12, y0, Wc + 24, y1 - y0);
	c.clip();
	c.shadowColor = "rgba(0, 0, 30, 0.45)";
	c.shadowBlur = Math.max(4, w * .12);
	const from = capTop ? y0 + capUp * .6 : capBot ? y1 - capDown * .6 : y0;
	if (capBot && !capTop) for (let y = from - tileH; y > y0 - tileH; y -= tileH) c.drawImage(middle, mid - w / 2, y, w, tileH + 1);
	else for (let y = from; y < y1; y += tileH) c.drawImage(middle, mid - w / 2, y, w, tileH + 1);
	if (capTop) c.drawImage(up, mid - Wc / 2, y0, Wc, capUp);
	if (capBot) c.drawImage(down, mid - Wc / 2, y1 - capDown, Wc, capDown);
	c.restore();
	return true;
}
function paintedSegment(p, x, w, y0, y1, capTop, capBot, wallI = 0) {
	const { c, n } = p;
	if (n === 11 && wallI % 3 !== 0 && kidsSegment(p, wallI % 3 === 1 ? "tree" : "gift", x, w, y0, y1, capTop, capBot)) return true;
	const middle = picture(worldArt(n, "wall-middle"));
	const up = picture(worldArt(n, "wall-bottom"));
	const down = picture(worldArt(n, "wall-top"));
	if (!middle || !up || !down) return false;
	const Wm = w / postShare(n);
	const Wc = n === 11 ? Wm : Math.min(Wm, w * 1.4);
	const mid = x + w / 2;
	const tileH = Wc * (middle.naturalHeight / middle.naturalWidth);
	const capH = Wc * (up.naturalHeight / up.naturalWidth);
	c.save();
	c.beginPath();
	c.rect(mid - Wm / 2 - 12, y0, Wm + 24, y1 - y0);
	c.clip();
	c.shadowColor = "rgba(0, 0, 30, 0.45)";
	c.shadowBlur = Math.max(4, w * .12);
	const from = capTop ? y0 + capH * .6 : capBot ? y1 - capH * .6 : y0;
	if (capBot && !capTop) for (let y = from - tileH; y > y0 - tileH; y -= tileH) c.drawImage(middle, mid - Wm / 2, y, Wm, tileH + 1);
	else for (let y = from; y < y1; y += tileH) c.drawImage(middle, mid - Wm / 2, y, Wm, tileH + 1);
	if (capTop) c.drawImage(up, mid - Wc / 2, y0, Wc, capH);
	if (capBot) c.drawImage(down, mid - Wc / 2, y1 - capH, Wc, capH);
	c.restore();
	return true;
}
var LOOK2 = {
	12: {
		fill: "#d0d0d0",
		alt: "#8a8a8a",
		cap: "#f4f4f4",
		pattern: "bands"
	},
	13: {
		fill: "#fff8e0",
		alt: "#d62828",
		cap: "#2563eb",
		pattern: "dots"
	},
	14: {
		fill: "#ff9ccc",
		alt: "#ffffff",
		cap: "#8ee6c0",
		pattern: "candy"
	},
	15: {
		fill: "#4a3020",
		alt: "#2a1c10",
		cap: "#1f4a34",
		pattern: "bark"
	},
	16: {
		fill: "#e63946",
		alt: "#ffd60a",
		cap: "#1d4ed8",
		pattern: "dots"
	},
	17: {
		fill: "#2fb5a5",
		alt: "#e0453a",
		cap: "#fff4de",
		pattern: "candy"
	},
	18: {
		fill: "#f4fbff",
		alt: "#bfe0f5",
		cap: "#9ad28a",
		pattern: "puffs"
	},
	19: {
		fill: "#4ec04a",
		alt: "#2c8a2c",
		cap: "#8be37f",
		pattern: "pixel"
	},
	20: {
		fill: "#e53935",
		alt: "#c62828",
		cap: "#ffd600",
		pattern: "bricks"
	},
	21: {
		fill: "#ff5a36",
		alt: "#ffb02e",
		cap: "#2a1a3a",
		pattern: "bands"
	},
	22: {
		fill: "#1d2a4a",
		alt: "#33436e",
		cap: "#ffd84a",
		pattern: "bands"
	},
	23: {
		fill: "#7a4a2e",
		alt: "#ffb3d9",
		cap: "#fff4b0",
		pattern: "candy"
	},
	24: {
		fill: "#59627a",
		alt: "#8a93ad",
		cap: "#ffd166",
		pattern: "puffs"
	},
	25: {
		fill: "#1b2358",
		alt: "#3ee0ff",
		cap: "#ff3e9a",
		pattern: "pixel"
	},
	26: {
		fill: "#2a1f5a",
		alt: "#5a4aa8",
		cap: "#f4ecd6",
		pattern: "dots"
	},
	27: {
		fill: "#d6317f",
		alt: "#ffd23f",
		cap: "#5b2a86",
		pattern: "candy"
	}
};
var BRICK_COLOURS = [
	"#e53935",
	"#1e88e5",
	"#fdd835",
	"#43a047"
];
/** A small padlock (open or shut) centred on (x, y), `s` pixels wide. */
function padlock(c, x, y, s, open) {
	c.save();
	c.lineWidth = Math.max(2, s * .14);
	c.strokeStyle = "#3a2a08";
	c.lineCap = "round";
	c.beginPath();
	if (open) {
		c.arc(x + s * .28, y - s * .25, s * .26, Math.PI, Math.PI * 1.9);
		c.lineTo(x + s * .54, y - s * .1);
	} else c.arc(x, y - s * .25, s * .26, Math.PI, 0);
	c.stroke();
	rr(c, x - s * .4, y - s * .22, s * .8, s * .62, s * .12);
	paint(c, open ? "#7be37b" : "#ffd23f", "#3a2a08", Math.max(2, s * .08));
	circ(c, x, y + s * .05, s * .09);
	c.fillStyle = "#3a2a08";
	c.fill();
	c.fillRect(x - s * .03, y + s * .05, s * .06, s * .2);
	c.restore();
}
/** One solid piece of a World 2 wall: pattern body, lip at each opening, jelly for breathing walls, blades for spinning ones. */
function segment2(p, wall, x, w, y0, y1, capTop, capBot) {
	const { c, v, n } = p;
	const look = LOOK2[n] ?? LOOK2[12];
	const ink = worldOf(n).ink;
	const lw = Math.max(2, v.s * .07);
	const H = y1 - y0;
	const locked = !!wall.gate && !p.st?.keys?.[wall.gate.key];
	const fill = locked ? "#c9a227" : n === 20 ? BRICK_COLOURS[wall.i % 4] : look.fill;
	const alt = locked ? "#3a2a08" : look.alt;
	const pattern = locked ? "hazard" : look.pattern;
	const jelly = !!wall.breathe;
	const ph = p.reduced ? 0 : p.time * 3;
	c.save();
	if (jelly) c.globalAlpha *= .8;
	c.beginPath();
	if (jelly) {
		const amp = w * .07;
		c.moveTo(x, y0);
		for (let y = y0; y <= y1; y += 6) c.lineTo(x + Math.sin(y / (v.s * .45) + ph) * amp, y);
		for (let y = y1; y >= y0; y -= 6) c.lineTo(x + w + Math.sin(y / (v.s * .45) + ph + 2) * amp, y);
		c.closePath();
	} else c.rect(x, y0, w, H);
	c.fillStyle = fill;
	c.fill();
	c.save();
	c.clip();
	c.fillStyle = alt;
	c.strokeStyle = alt;
	switch (pattern) {
		case "bands":
			for (let y = y0 + v.s * .3; y < y1; y += v.s * .9) c.fillRect(x, y, w, v.s * .28);
			break;
		case "hazard":
			for (let y = y0 - w; y < y1 + w; y += w * .9) {
				poly(c, [
					x,
					y,
					x + w,
					y - w * .5,
					x + w,
					y - w * .1,
					x,
					y + w * .4
				]);
				c.fill();
			}
			break;
		case "dots":
			for (let y = y0 + v.s * .15; y < y1; y += v.s * .3) for (let k = 0; k < 4; k++) {
				circ(c, x + w * (.12 + k * .26) + Math.round(y / (v.s * .3)) % 2 * w * .12, y, v.s * .07);
				c.fill();
			}
			break;
		case "candy":
			for (let y = y0 - w; y < y1 + w; y += w * .9) {
				poly(c, [
					x,
					y,
					x + w,
					y - w * .5,
					x + w,
					y - w * .1,
					x,
					y + w * .4
				]);
				c.fill();
			}
			break;
		case "bark":
			c.lineWidth = Math.max(2, v.s * .05);
			for (const f of [
				.22,
				.5,
				.78
			]) {
				c.beginPath();
				c.moveTo(x + w * f, y0);
				c.lineTo(x + w * f, y1);
				c.stroke();
			}
			for (let k = 0; k * v.s * 1.7 < H; k++) {
				ell(c, x + w * (.3 + .4 * rnd(wall.i, k)), y0 + v.s * (.8 + k * 1.7), w * .1, w * .06);
				c.fill();
			}
			break;
		case "puffs":
			for (let y = y0; y < y1 + v.s; y += v.s * .8) {
				circ(c, x + w * (.25 + .5 * rnd(wall.i, y)), y, w * .4);
				c.fill();
			}
			break;
		case "pixel": {
			const u = w / 4;
			for (let yy = 0; yy * u < H; yy++) for (let k = 0; k < 4; k++) if ((yy + k) % 2 === 0) c.fillRect(x + k * u, y0 + yy * u, u, u);
			break;
		}
		case "bricks":
			c.strokeStyle = "rgba(0,0,0,0.3)";
			c.lineWidth = 2;
			for (let y = y0; y < y1; y += v.s * .45) {
				c.beginPath();
				c.moveTo(x, y);
				c.lineTo(x + w, y);
				c.moveTo(x + w * (Math.round((y - y0) / (v.s * .45)) % 2 ? .3 : .7), y);
				c.lineTo(x + w * (Math.round((y - y0) / (v.s * .45)) % 2 ? .3 : .7), y + v.s * .45);
				c.stroke();
			}
			c.fillStyle = "rgba(255,255,255,0.28)";
			c.fillRect(x + w * .08, y0, w * .14, H);
	}
	if (wall.spin) {
		c.fillStyle = "rgba(255,255,255,0.4)";
		for (let y = y0 - w; y < y1 + w; y += w * 1.3) {
			poly(c, [
				x,
				y + w * .7,
				x + w,
				y,
				x + w,
				y + w * .35,
				x,
				y + w * 1.05
			]);
			c.fill();
		}
	}
	c.restore();
	c.strokeStyle = ink;
	c.lineWidth = lw;
	c.lineJoin = "round";
	if (!jelly) c.strokeRect(x, y0, w, H);
	else c.stroke();
	for (const [on, ey, dir] of [[
		capTop,
		y0,
		1
	], [
		capBot,
		y1,
		-1
	]]) {
		if (!on) continue;
		const lh = v.s * .36;
		rr(c, x - w * .14, dir > 0 ? ey : ey - lh, w * 1.28, lh, lh * .35);
		paint(c, locked ? "#8a6a14" : look.cap, ink, lw);
		if (n === 20) {
			c.fillStyle = look.cap;
			for (let k = 0; k < 2; k++) {
				rr(c, x + w * (.15 + k * .4), (dir > 0 ? ey : ey - lh) - v.s * .1, w * .3, v.s * .12, 3);
				paint(c, look.cap, ink, 1.5);
			}
		}
	}
	c.restore();
}
/** One solid piece of a wall. `capTop`/`capBot` say the piece borders a gap at its top/bottom edge. */
function segment(p, wall, x, w, y0, y1, capTop, capBot, t) {
	const { c, v, n } = p;
	const ink = worldOf(n).ink;
	const lw = Math.max(2, v.s * .07);
	const H = y1 - y0;
	if (H <= 0) return;
	if (paintedSegment(p, x, w, y0, y1, capTop, capBot, wall.i)) return;
	if (n >= 12) {
		segment2(p, wall, x, w, y0, y1, capTop, capBot);
		return;
	}
	const alt = wall.i % 2 === 1;
	c.save();
	c.beginPath();
	c.rect(x - w * .3, capTop ? y0 - v.s * 3 : y0 - 60, w * 1.6, (capTop ? v.s * 3 : 60) + H + (capBot ? v.s * 2 : 60));
	c.clip();
	switch (n) {
		case 1:
			c.fillStyle = "#F6E7C8";
			c.fillRect(x, y0, w, H);
			c.fillStyle = "#e4cfa4";
			c.fillRect(x + w * .68, y0, w * .32, H);
			c.strokeStyle = "#d2b98a";
			c.lineWidth = 2;
			for (let y = y0 + v.s * 1.2; y < y1; y += v.s * 1.6) {
				c.beginPath();
				c.moveTo(x, y);
				c.lineTo(x + w, y);
				c.stroke();
			}
			c.strokeStyle = ink;
			c.lineWidth = lw;
			c.strokeRect(x, y0, w, H);
			if (capTop) {
				poly(c, [
					x,
					y0 + 1,
					x + w / 2,
					y0 - w * .5,
					x + w,
					y0 + 1
				]);
				paint(c, "#F6E7C8", ink, lw);
				const cy = y0 - w * .62;
				c.fillStyle = "#ffd23f";
				for (let k = 0; k < 10; k++) {
					ell(c, x + w / 2 + Math.cos(k * TAU / 10) * w * .3, cy + Math.sin(k * TAU / 10) * w * .3, w * .17, w * .09, k * TAU / 10);
					c.fill();
				}
				circ(c, x + w / 2, cy, w * .2);
				paint(c, "#7b4a1e", ink, 1.5);
				c.fillStyle = ink;
				circ(c, x + w * .44, cy - 1, 1.6);
				c.fill();
				circ(c, x + w * .56, cy - 1, 1.6);
				c.fill();
			}
			if (capBot) {
				poly(c, [
					x,
					y1 - 1,
					x + w / 2,
					y1 + w * .5,
					x + w,
					y1 - 1
				]);
				paint(c, "#F6E7C8", ink, lw);
			}
			break;
		case 2: {
			const g = c.createLinearGradient(x, 0, x + w, 0);
			g.addColorStop(0, "#d9683a");
			g.addColorStop(1, "#a8431f");
			c.fillStyle = g;
			c.fillRect(x, y0, w, H);
			c.fillStyle = "rgba(255,220,160,0.28)";
			for (let y = y0 + v.s * .4; y < y1; y += v.s * .9) c.fillRect(x, y, w, v.s * .22);
			c.strokeStyle = ink;
			c.lineWidth = lw;
			c.strokeRect(x, y0, w, H);
			if (capTop) {
				rr(c, x - w * .1, y0 - v.s * .25, w * 1.2, v.s * .4, v.s * .15);
				paint(c, "#e58a52", ink, lw);
				if (alt) {
					const cx = x + w / 2;
					const cy = y0 - v.s * .25;
					rr(c, cx - w * .11, cy - v.s * 1, w * .22, v.s * 1, w * .1);
					paint(c, "#4f9b3a", ink, 2);
					rr(c, cx - w * .36, cy - v.s * .75, w * .14, v.s * .4, w * .07);
					paint(c, "#4f9b3a", ink, 2);
					rr(c, cx + w * .22, cy - v.s * .62, w * .14, v.s * .4, w * .07);
					paint(c, "#4f9b3a", ink, 2);
				}
			}
			if (capBot) {
				rr(c, x - w * .1, y1 - v.s * .15, w * 1.2, v.s * .4, v.s * .15);
				paint(c, "#e58a52", ink, lw);
			}
			break;
		}
		case 3: {
			const col = [
				"#ff7fa8",
				"#b36be0",
				"#ff9a5a"
			][wall.i % 3];
			c.fillStyle = col;
			c.fillRect(x, y0, w, H);
			c.fillStyle = "rgba(255,255,255,0.28)";
			for (let y = y0 + v.s * .5; y < y1; y += v.s * 1.1) {
				circ(c, x + w * (.3 + .4 * rnd(wall.i, y)), y, v.s * .14);
				c.fill();
			}
			c.strokeStyle = ink;
			c.lineWidth = lw * 1.3;
			c.strokeRect(x, y0, w, H);
			for (const [on, ey, dir] of [[
				capTop,
				y0,
				-1
			], [
				capBot,
				y1,
				1
			]]) {
				if (!on) continue;
				for (let k = 0; k < 3; k++) {
					circ(c, x + w * (.2 + k * .3), ey + dir * 1, w * .2);
					paint(c, col, ink, lw * 1.3);
				}
			}
			break;
		}
		case 4:
			if (alt) {
				c.fillStyle = "#F2C744";
				c.fillRect(x, y0, w, H);
				c.fillStyle = "#d9a82a";
				for (let y = y0 + v.s * .6; y < y1; y += v.s * 1.1) {
					ell(c, x + w * (.25 + .5 * rnd(wall.i, y)), y, v.s * .2, v.s * .14);
					c.fill();
				}
				c.strokeStyle = ink;
				c.lineWidth = lw;
				c.strokeRect(x, y0, w, H);
				for (const [on, ey, dir] of [[
					capTop,
					y0,
					-1
				], [
					capBot,
					y1,
					1
				]]) {
					if (!on) continue;
					poly(c, [
						x - w * .1,
						ey,
						x + w * 1.1,
						ey,
						x + w * .5,
						ey + dir * w * .45
					]);
					paint(c, "#f7d96a", ink, lw);
				}
			} else {
				const g = c.createLinearGradient(x, 0, x + w, 0);
				g.addColorStop(0, "#b87a48");
				g.addColorStop(1, "#8a5530");
				c.fillStyle = g;
				c.fillRect(x, y0, w, H);
				c.strokeStyle = "#6d4224";
				c.lineWidth = 2;
				for (let y = y0 + v.s * .8; y < y1; y += v.s * 1.6) {
					c.beginPath();
					c.moveTo(x, y);
					c.lineTo(x + w, y);
					c.stroke();
				}
				c.strokeStyle = ink;
				c.lineWidth = lw;
				c.strokeRect(x, y0, w, H);
				for (const [on, ey, dir] of [[
					capTop,
					y0,
					-1
				], [
					capBot,
					y1,
					1
				]]) {
					if (!on) continue;
					rr(c, x - w * .12, ey + (dir < 0 ? -v.s * .45 : -v.s * 0), w * 1.24, v.s * .45, v.s * .2);
					paint(c, "#c88a55", ink, lw);
				}
			}
			break;
		case 5:
			if (alt) {
				c.fillStyle = "#8C8C8C";
				c.fillRect(x, y0, w, H);
				c.fillStyle = "#a8a8a8";
				c.fillRect(x + w * .15, y0, w * .2, H);
				c.strokeStyle = ink;
				c.lineWidth = lw;
				c.strokeRect(x, y0, w, H);
				for (const [on, ey, dir] of [[
					capTop,
					y0,
					-1
				], [
					capBot,
					y1,
					1
				]]) {
					if (!on) continue;
					rr(c, x - w * .2, ey + (dir < 0 ? -v.s * .6 : 0), w * 1.4, v.s * .6, v.s * .2);
					paint(c, "#5a5a5a", ink, lw);
					circ(c, x + w / 2, ey + dir * v.s * .1 + (dir < 0 ? -v.s * .1 : v.s * .4), v.s * .28);
					paint(c, "#ffe45e", ink, lw);
				}
			} else {
				c.fillStyle = "#c0583a";
				c.fillRect(x, y0, w, H);
				c.strokeStyle = "rgba(80,20,10,0.35)";
				c.lineWidth = 2;
				for (let y = y0 + v.s * .4; y < y1; y += v.s * .4) {
					c.beginPath();
					c.moveTo(x, y);
					c.lineTo(x + w, y);
					c.stroke();
					const off = Math.round((y - y0) / (v.s * .4)) % 2 ? w * .25 : w * .6;
					c.beginPath();
					c.moveTo(x + off, y);
					c.lineTo(x + off, y + v.s * .4);
					c.stroke();
				}
				c.strokeStyle = ink;
				c.lineWidth = lw;
				c.strokeRect(x, y0, w, H);
				for (const [on, ey, dir] of [[
					capTop,
					y0,
					-1
				], [
					capBot,
					y1,
					1
				]]) {
					if (!on) continue;
					rr(c, x - w * .12, ey + (dir < 0 ? -v.s * .4 : 0), w * 1.24, v.s * .4, v.s * .1);
					paint(c, "#9c3f27", ink, lw);
				}
			}
			break;
		case 6:
			if (alt) {
				c.fillStyle = "#6e4328";
				c.fillRect(x, y0, w, H);
				const cols = [
					"#c0392b",
					"#2e86c1",
					"#d4ac0d",
					"#27ae60",
					"#8e44ad"
				];
				for (let y = y0 + v.s * .2; y < y1 - v.s * .3; y += v.s * 1) {
					for (let k = 0; k < 5; k++) {
						c.fillStyle = cols[(k + Math.round(y / v.s)) % 5];
						c.fillRect(x + w * .06 + k * w * .17, y + k % 2 * v.s * .08, w * .15, v.s * (.7 - k % 2 * .08));
					}
					c.fillStyle = "#3d2412";
					c.fillRect(x, y + v.s * .82, w, v.s * .1);
				}
				c.strokeStyle = ink;
				c.lineWidth = lw * 1.4;
				c.strokeRect(x, y0, w, H);
			} else {
				c.fillStyle = "#6a4a8a";
				c.fillRect(x, y0, w, H);
				c.strokeStyle = "rgba(20,10,40,0.4)";
				c.lineWidth = 2;
				for (let y = y0 + v.s * .45; y < y1; y += v.s * .45) {
					c.beginPath();
					c.moveTo(x, y);
					c.lineTo(x + w, y);
					c.stroke();
				}
				c.strokeStyle = ink;
				c.lineWidth = lw * 1.4;
				c.strokeRect(x, y0, w, H);
			}
			for (const [on, ey, dir] of [[
				capTop,
				y0,
				-1
			], [
				capBot,
				y1,
				1
			]]) {
				if (!on) continue;
				const lean = w * .18 * (wall.i % 2 ? 1 : -1);
				poly(c, [
					x - w * .1,
					ey,
					x + w * 1.1,
					ey,
					x + w * .9 + lean,
					ey + dir * v.s * .5,
					x + w * .1 + lean,
					ey + dir * v.s * .5
				]);
				paint(c, "#4b3369", ink, lw * 1.4);
			}
			break;
		case 7: {
			const tier = v.s * .95;
			const right = [];
			const left = [];
			let ys = y0;
			while (ys < y1) {
				const ny = Math.min(y1, ys + tier);
				right.push(x + w, ys + tier * .45, x + w * .86, ny);
				left.unshift(x + w * .14, ny, x, ys + tier * .45);
				ys = ny;
			}
			poly(c, [
				x,
				y0,
				x + w,
				y0,
				...right,
				...left
			]);
			paint(c, "#2F6B3A", "#1f4a28", lw);
			c.fillStyle = "#3d8a4b";
			c.fillRect(x + w * .1, y0, w * .35, H);
			c.fillStyle = "rgba(0,0,0,0.12)";
			c.fillRect(x + w * .75, y0, w * .25, H);
			c.fillStyle = "#F4F6F8";
			for (let yy = y0 + tier * .3; yy < y1; yy += tier) {
				poly(c, [
					x,
					yy,
					x + w * .5,
					yy - tier * .12,
					x + w,
					yy,
					x + w * .5,
					yy + tier * .22
				]);
				c.fill();
			}
			if (capTop) {
				poly(c, [
					x,
					y0 + 1,
					x + w / 2,
					y0 - w * .7,
					x + w,
					y0 + 1
				]);
				paint(c, "#2F6B3A", "#1f4a28", lw);
				poly(c, [
					x + w * .3,
					y0 - w * .3,
					x + w / 2,
					y0 - w * .7,
					x + w * .7,
					y0 - w * .3
				]);
				paint(c, "#F4F6F8");
			}
			if (capBot) {
				poly(c, [
					x,
					y1 - 1,
					x + w / 2,
					y1 + w * .7,
					x + w,
					y1 - 1
				]);
				paint(c, "#2F6B3A", "#1f4a28", lw);
			}
			break;
		}
		case 8: {
			c.fillStyle = "#3B3434";
			c.fillRect(x, y0, w, H);
			c.fillStyle = "#4d4444";
			c.fillRect(x + w * .1, y0, w * .25, H);
			c.strokeStyle = "#F26B1D";
			c.lineWidth = Math.max(2, v.s * .06);
			c.beginPath();
			let cx = x + w * .5;
			for (let y = y0; y < y1; y += v.s * .7) {
				c.lineTo(cx, y);
				cx = x + w * (.25 + .5 * rnd(wall.i, y));
			}
			c.stroke();
			c.strokeStyle = ink;
			c.lineWidth = lw * 1.3;
			c.strokeRect(x, y0, w, H);
			for (const [on, ey, dir] of [[
				capTop,
				y0,
				-1
			], [
				capBot,
				y1,
				1
			]]) {
				if (!on) continue;
				poly(c, [
					x - w * .05,
					ey,
					x + w * .2,
					ey + dir * v.s * .4,
					x + w * .45,
					ey + dir * v.s * .15,
					x + w * .7,
					ey + dir * v.s * .45,
					x + w * 1.05,
					ey
				]);
				paint(c, "#4d4444", ink, lw * 1.3);
				c.strokeStyle = "#ffb347";
				c.lineWidth = 3;
				c.beginPath();
				c.moveTo(x + w * .1, ey + dir * 2);
				c.lineTo(x + w * .9, ey + dir * 2);
				c.stroke();
			}
			break;
		}
		case 9:
			c.fillStyle = "#0c1030";
			c.fillRect(x, y0, w, H);
			windows(c, x, y0, w, H, 3, Math.max(2, Math.floor(H / v.s / .75)), wall.i % 2 ? "#FF3E9A" : "#FFD84A", wall.i, .5);
			c.strokeStyle = "#3EE0FF";
			c.lineWidth = Math.max(2, v.s * .08);
			c.strokeRect(x, y0, w, H);
			if (capTop) {
				c.beginPath();
				c.moveTo(x + w / 2, y0);
				c.lineTo(x + w / 2, y0 - v.s * .9);
				c.stroke();
				circ(c, x + w / 2, y0 - v.s * .95, v.s * .12);
				paint(c, p.reduced || Math.sin(p.time * 5) > 0 ? "#ff2d55" : "#7a1a2a");
			}
			break;
		case 11:
			c.fillStyle = "#fbf7f2";
			c.fillRect(x, y0, w, H);
			c.save();
			c.beginPath();
			c.rect(x, y0, w, H);
			c.clip();
			c.fillStyle = "#d7263d";
			for (let y = y0 - w; y < y1 + w; y += w * .9) {
				poly(c, [
					x,
					y,
					x + w,
					y - w * .5,
					x + w,
					y - w * .1,
					x,
					y + w * .4
				]);
				c.fill();
			}
			c.restore();
			c.strokeStyle = ink;
			c.lineWidth = lw;
			c.strokeRect(x, y0, w, H);
			for (const [on, ey, dir] of [[
				capTop,
				y0,
				-1
			], [
				capBot,
				y1,
				1
			]]) {
				if (!on) continue;
				const cy = ey + dir * w * .35;
				const pts = [];
				for (let k = 0; k < 10; k++) {
					const r = k % 2 ? w * .2 : w * .45;
					const a = -Math.PI / 2 + k * TAU / 10;
					pts.push(x + w / 2 + Math.cos(a) * r, cy + Math.sin(a) * r);
				}
				poly(c, pts);
				paint(c, "#ffd166", ink, lw);
			}
			break;
		default:
			if (!alt) {
				c.fillStyle = "#3FB8AF";
				c.fillRect(x, y0, w, H);
				c.strokeStyle = "#F28C38";
				c.lineWidth = Math.max(3, v.s * .1);
				for (let y = y0; y < y1; y += v.s * 1.2) {
					c.beginPath();
					c.moveTo(x, y);
					c.lineTo(x + w, y + v.s * 1.2);
					c.moveTo(x + w, y);
					c.lineTo(x, y + v.s * 1.2);
					c.stroke();
				}
				c.strokeStyle = ink;
				c.lineWidth = lw * 1.3;
				c.strokeRect(x, y0, w, H);
			} else {
				c.fillStyle = "#8a84b8";
				c.fillRect(x, y0, w, H);
				c.save();
				c.beginPath();
				c.rect(x, y0, w, H);
				c.clip();
				for (let y = y0; y < y1 + v.s; y += v.s * .9) {
					circ(c, x + w * (.2 + .6 * rnd(wall.i, y)), y, w * .38);
					paint(c, [
						"#a29bd0",
						"#7d77a8",
						"#948ec4"
					][Math.round(y / v.s) % 3], ink, lw);
				}
				c.restore();
			}
			for (const [on, ey, dir] of [[
				capTop,
				y0,
				-1
			], [
				capBot,
				y1,
				1
			]]) {
				if (!on) continue;
				circ(c, x + w / 2, ey + dir * v.s * .12, v.s * .2);
				paint(c, "#F28C38", ink, lw);
			}
	}
	c.restore();
	if (n === 9) {
		const glow = (ey) => {
			c.strokeStyle = "rgba(62,224,255,0.28)";
			c.lineWidth = v.s * .3;
			c.beginPath();
			c.moveTo(x - 4, ey);
			c.lineTo(x + w + 4, ey);
			c.stroke();
			c.strokeStyle = "#9ff3ff";
			c.lineWidth = Math.max(3, v.s * .1);
			c.stroke();
		};
		if (capTop) glow(y0);
		if (capBot) glow(y1);
	}
}
/** Brick Town: a smashed wall bursts into flying bricks for about a second (nothing before or after, the caller draws the wall). */
function drawBricksBurst(p, wall, pieces, age) {
	const { c, v } = p;
	const w = WALL_WIDTH * v.s;
	const x = sx(v, wall.x);
	const look = LOOK2[20];
	const brickImg = picture(extraArt("brick"));
	const a = Math.max(0, Math.min(1, age));
	const move = p.reduced ? .15 : 1;
	let id = 0;
	for (const pc of pieces) {
		const lo = Math.max(pc.lo, -.2);
		const hi = Math.min(pc.hi, 10.2);
		for (let yy = lo + .25; yy < hi; yy += .55) {
			id++;
			const r = (k) => rnd(wall.i * 100 + id, k);
			const bx = x + w * (.2 + r(1) * .6) + (r(2) - .35) * v.s * 7 * a * move;
			const by = sy(v, yy) + (-(r(3) * v.s * 3.5) * a + v.s * 9 * a * a) * move;
			c.save();
			c.translate(bx, by);
			c.rotate((r(4) - .5) * 8 * a * move);
			c.globalAlpha = Math.max(0, 1 - a * a);
			if (brickImg) blit(c, brickImg, 0, 0, w * .7);
			else {
				rr(c, -w * .3, -v.s * .16, w * .6, v.s * .32, 3);
				paint(c, BRICK_COLOURS[id % 4], worldOf(20).ink, 2);
				c.fillStyle = look.cap;
				circ(c, -w * .12, -v.s * .22, v.s * .07);
				c.fill();
				circ(c, w * .12, -v.s * .22, v.s * .07);
				c.fill();
			}
			c.restore();
		}
	}
}
function drawWall(p, wall, t) {
	const { c, v } = p;
	const x = sx(v, wall.x);
	const w = WALL_WIDTH * v.s;
	const gaps = [...wallGaps(wall, t, p.st)].sort((a, b) => a.y - b.y);
	const pieces = [];
	let lo = 0;
	gaps.forEach((g) => {
		pieces.push({
			lo,
			hi: g.y - g.h / 2,
			capTop: true,
			capBot: lo > 0
		});
		lo = g.y + g.h / 2;
	});
	pieces.push({
		lo,
		hi: 10 + TOP_PAD,
		capTop: false,
		capBot: true
	});
	pieces[0].capBot = false;
	const smashAt = p.smashed?.get(wall.i);
	if (smashAt !== void 0) {
		const age = p.time - smashAt;
		if (age < 1) drawBricksBurst(p, wall, pieces, age);
		return;
	}
	for (const pc of pieces) {
		const first = pc === pieces[0];
		const last = pc === pieces[pieces.length - 1];
		segment(p, wall, x, w, sy(v, pc.hi), sy(v, first ? -.5 : pc.lo), !last, !first, t);
	}
	if (wall.spin || wall.gate) {
		let best = pieces[0];
		for (const pc of pieces) if (pc.hi - pc.lo > best.hi - best.lo) best = pc;
		const cy = sy(v, (Math.max(best.lo, 0) + Math.min(best.hi, 10)) / 2);
		if (wall.spin) {
			c.save();
			c.translate(x + w / 2, cy);
			c.rotate(p.reduced ? .4 : p.time * 1.6);
			c.fillStyle = "#ffffff";
			c.strokeStyle = worldOf(p.n).ink;
			c.lineWidth = Math.max(2, v.s * .06);
			for (let k = 0; k < 4; k++) {
				c.save();
				c.rotate(k * TAU / 4);
				rr(c, w * .1, -w * .09, w * .5, w * .18, w * .08);
				paint(c, k % 2 ? "#ffd23f" : "#ffffff", worldOf(p.n).ink, 2);
				c.restore();
			}
			circ(c, 0, 0, w * .2);
			paint(c, "#ef476f", worldOf(p.n).ink, Math.max(2, v.s * .06));
			c.restore();
		}
		if (wall.gate) padlock(c, x + w / 2, wall.spin ? cy + w * .9 : cy, Math.min(w * 1.1, v.s * .9), !!p.st?.keys?.[wall.gate.key]);
	}
}
function drawZone(p, z, t, k) {
	const { c, v } = p;
	const x0 = sx(v, z.x0);
	const x1 = sx(v, z.x1);
	if (x1 < -50 || x0 > v.w + 50) return;
	const on = zoneOn(z, t);
	const wob = p.reduced ? 0 : 1;
	if (z.kind === "ghost") {
		const cx = (x0 + x1) / 2;
		const cy = sy(v, 5 + Math.sin(p.time * 1.7 + k) * .35 * wob);
		const s = v.s;
		c.fillStyle = "rgba(255,255,255,0.07)";
		c.fillRect(x0, sy(v, 10), x1 - x0, v.s * 10);
		const santaImg = p.n === 11 ? picture(kidsArt("santa")) : null;
		const throwImg = p.boss ? picture(extraArt(`throw-${p.boss.slice(5)}`)) : null;
		const ghostImg = santaImg ?? throwImg ?? (p.boss ? null : picture(extraArt("ghost")));
		if (p.boss && !throwImg) {
			c.save();
			c.translate(cx, cy);
			c.scale(s * .95, s * .95);
			c.lineJoin = "round";
			c.lineCap = "round";
			bossThrow(c, p.boss, p.reduced ? 0 : p.time, k);
			c.restore();
		} else if (santaImg) {
			c.save();
			c.translate(cx, cy);
			c.rotate(wob ? Math.sin(p.time * 2.3 + k) * .12 : 0);
			blit(c, santaImg, 0, 0, s * 3.4, 1);
			c.restore();
		} else if (ghostImg) blit(c, ghostImg, cx, cy, s * 2, .92);
		else {
			c.beginPath();
			c.moveTo(cx - s * .8, cy + s * 1);
			c.lineTo(cx - s * .8, cy - s * .3);
			c.bezierCurveTo(cx - s * .8, cy - s * 1.3, cx + s * .8, cy - s * 1.3, cx + s * .8, cy - s * .3);
			c.lineTo(cx + s * .8, cy + s * 1);
			for (let i = 0; i < 4; i++) c.quadraticCurveTo(cx + s * (.6 - i * .4), cy + s * (1.3 + (i % 2 ? -.15 : .15) * (wob ? Math.sin(p.time * 4 + i) + 1 : 1)), cx + s * (.4 - i * .4), cy + s * 1);
			c.closePath();
			paint(c, "rgba(255,255,255,0.92)", "#2b2a5c", Math.max(2, s * .06));
			c.fillStyle = "#2b2a5c";
			ell(c, cx - s * .28, cy - s * .3, s * .11, s * .17);
			c.fill();
			ell(c, cx + s * .28, cy - s * .3, s * .11, s * .17);
			c.fill();
			ell(c, cx, cy + s * .15, s * .14, s * .2);
			c.fill();
		}
		const up = z.push > 0;
		c.strokeStyle = "#ffd84a";
		c.fillStyle = "#ffd84a";
		c.lineWidth = Math.max(3, s * .12);
		c.lineCap = "round";
		const ay = up ? cy - s * 2 : cy + s * 2;
		c.beginPath();
		c.moveTo(cx, up ? ay + s * 1 : ay - s * 1);
		c.lineTo(cx, ay);
		c.stroke();
		poly(c, [
			cx - s * .35,
			up ? ay + s * .1 : ay - s * .1,
			cx + s * .35,
			up ? ay + s * .1 : ay - s * .1,
			cx,
			up ? ay - s * .45 : ay + s * .45
		]);
		c.fill();
	} else if (z.kind === "gust") {
		const dir = z.push > 0 ? -1 : 1;
		if (!on) return;
		const gustImg = picture(extraArt("gust"));
		if (gustImg) {
			const tw = Math.max(v.s * 2.2, (x1 - x0) * .6);
			const th = tw * gustImg.naturalHeight / gustImg.naturalWidth;
			const top = sy(v, 10);
			const drift = wob ? p.time * v.s * 2.5 % tw : 0;
			c.save();
			c.beginPath();
			c.rect(x0, top, x1 - x0, v.s * 10);
			c.clip();
			c.globalAlpha = .85;
			for (let yy = top; yy < top + v.s * 10; yy += th) for (let xx = x0 - drift; xx < x1; xx += tw) c.drawImage(gustImg, xx, yy, tw, th);
			c.restore();
		} else {
			c.strokeStyle = "rgba(255,255,255,0.95)";
			c.lineCap = "round";
			c.lineWidth = Math.max(2, v.s * .07);
			const count = Math.max(6, Math.floor((x1 - x0) / (v.s * .8)) * 3);
			for (let i = 0; i < count; i++) {
				const f = (rnd(i, k) + (wob ? p.time * .9 : 0)) % 1;
				const px = x0 + (i * .37 + rnd(i, 3)) % 1 * (x1 - x0);
				const py = sy(v, 10) + f * v.s * 10;
				c.beginPath();
				c.moveTo(px, py);
				c.lineTo(px + v.s * .7, py + dir * v.s * .35);
				c.stroke();
			}
		}
		const cx = (x0 + x1) / 2;
		const cy = sy(v, 5);
		c.fillStyle = "rgba(255,255,255,0.75)";
		const up = z.push > 0;
		poly(c, [
			cx - v.s * .5,
			cy + (up ? v.s * .3 : -v.s * .3),
			cx + v.s * .5,
			cy + (up ? v.s * .3 : -v.s * .3),
			cx,
			cy + (up ? -v.s * .5 : v.s * .5)
		]);
		c.fill();
	} else if (z.kind === "steam") {
		const phase = (t + (z.timed?.offset ?? 0)) % (z.timed?.period ?? 1);
		const warn = !on && phase >= (z.timed?.period ?? 0) - 36;
		const cx = (x0 + x1) / 2;
		ell(c, cx, sy(v, 0), v.s * .7, v.s * .22);
		paint(c, "#3B3434", "#1e1818", 2);
		if (on || warn) {
			const n = on ? 7 : 2;
			const puff = picture(extraArt("steam"));
			for (let i = 0; i < n; i++) {
				const f = on ? (i / n + (wob ? p.time * 1.6 : 0)) % 1 : i * .15 + .1;
				c.globalAlpha = (on ? .9 : .5) * (1 - f * .6);
				const px = cx + Math.sin(i * 2 + f * 5) * v.s * .35;
				const py = sy(v, .3 + f * (on ? 8 : 1.2));
				const r = v.s * (.35 + f * .5);
				if (puff) blit(c, puff, px, py, r * 2.4);
				else {
					circ(c, px, py, r);
					paint(c, "#F1E9DF");
				}
			}
			c.globalAlpha = 1;
		}
	} else if (z.kind === "flip") {
		const top = sy(v, 10);
		c.fillStyle = on ? "rgba(170,80,230,0.2)" : "rgba(170,80,230,0.08)";
		c.fillRect(x0, top, x1 - x0, v.s * 10);
		c.strokeStyle = "rgba(120,40,180,0.55)";
		c.lineWidth = Math.max(2, v.s * .05);
		c.strokeRect(x0, top, x1 - x0, v.s * 10);
		c.save();
		c.beginPath();
		c.rect(x0, top, x1 - x0, v.s * 10);
		c.clip();
		c.fillStyle = on ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.35)";
		const gapX = v.s * 1.6;
		const gapY = v.s * 2.2;
		const drift = wob ? p.time * v.s * 1.2 % gapY : 0;
		for (let xx = x0 + gapX * .6; xx < x1; xx += gapX) for (let yy = top + v.s * 10 + gapY - drift; yy > top - gapY; yy -= gapY) {
			const a = v.s * .4;
			poly(c, [
				xx - a,
				yy + a * .2,
				xx - a * .4,
				yy + a * .2,
				xx - a * .4,
				yy + a * 1.2,
				xx + a * .4,
				yy + a * 1.2,
				xx + a * .4,
				yy + a * .2,
				xx + a,
				yy + a * .2,
				xx,
				yy - a
			]);
			c.fill();
		}
		c.restore();
		const bx = x0 + v.s * 1.3;
		const by = sy(v, 10 * .78);
		if (bx > -v.s * 2 && bx < v.w + v.s * 2) {
			c.save();
			c.translate(bx, by);
			c.rotate(wob ? Math.sin(p.time * 3 + k) * .06 : 0);
			star(c, 0, 0, v.s * 1, 9, .62);
			paint(c, "#ffe14d", "#6a1fa8", Math.max(2, v.s * .07));
			c.fillStyle = "#6a1fa8";
			c.font = `900 ${v.s * .46}px system-ui, sans-serif`;
			c.textAlign = "center";
			c.textBaseline = "middle";
			c.fillText("FLIP!", 0, 0);
			c.restore();
		}
	} else if (z.kind === "updraft") {
		const top = sy(v, 10);
		c.fillStyle = "rgba(255,255,255,0.1)";
		c.fillRect(x0, top, x1 - x0, v.s * 10);
		c.save();
		c.beginPath();
		c.rect(x0, top, x1 - x0, v.s * 10);
		c.clip();
		c.strokeStyle = "rgba(255,255,255,0.8)";
		c.lineCap = "round";
		c.lineWidth = Math.max(2, v.s * .07);
		const cols = Math.max(2, Math.floor((x1 - x0) / (v.s * .9)));
		for (let i = 0; i < cols; i++) {
			const px = x0 + (i + .5) / cols * (x1 - x0);
			const len = v.s * (1.4 + rnd(i, k) * 1.2);
			const f = (rnd(i, k + 3) + (wob ? p.time * .35 : 0)) % 1;
			const yb = top + v.s * 10 - f * (v.s * 10 + len) + len;
			c.beginPath();
			for (let s = 0; s <= 10; s++) {
				const yy = yb - s / 10 * len;
				const xx = px + Math.sin(s * .9 + i + (wob ? p.time * 2 : 0)) * v.s * .14;
				if (s === 0) c.moveTo(xx, yy);
				else c.lineTo(xx, yy);
			}
			c.globalAlpha = .35 + .5 * Math.sin(f * Math.PI);
			c.stroke();
		}
		c.globalAlpha = 1;
		c.restore();
		const cx = (x0 + x1) / 2;
		const cy = sy(v, 5);
		c.fillStyle = "rgba(255,255,255,0.7)";
		poly(c, [
			cx - v.s * .5,
			cy + v.s * .3,
			cx + v.s * .5,
			cy + v.s * .3,
			cx,
			cy - v.s * .5
		]);
		c.fill();
	} else {
		const cx = (x0 + x1) / 2;
		const rx = (x1 - x0) / 2;
		const cy = sy(v, 5);
		const bubbleImg = picture(extraArt("bubble"));
		if (bubbleImg) {
			const a = c.globalAlpha;
			c.globalAlpha = .5;
			c.drawImage(bubbleImg, cx - rx, cy - v.s * 10 * .46, rx * 2, v.s * 10 * .92);
			c.globalAlpha = a;
			return;
		}
		ell(c, cx, cy, rx, v.s * 10 * .46);
		paint(c, "rgba(180,220,255,0.18)", "rgba(220,240,255,0.8)", Math.max(2, v.s * .06));
		c.strokeStyle = "rgba(255,255,255,0.7)";
		c.lineWidth = 3;
		c.beginPath();
		c.ellipse(cx, cy, rx * .82, v.s * 10 * .38, 0, Math.PI * 1.1, Math.PI * 1.4);
		c.stroke();
		c.fillStyle = "#fff";
		for (let i = 0; i < 4; i++) {
			star(c, cx + (rnd(i, k) - .5) * rx * 1.3, cy + (rnd(i, k + 5) - .5) * v.s * 6 + (wob ? Math.sin(p.time * 1.5 + i) * 5 : 0), v.s * .14);
			c.fill();
		}
	}
}
/** A coiled spring and its pad, across a stretch of ground. */
function drawSpring(p, x0, x1, k) {
	const { c, v } = p;
	const a = sx(v, x0);
	const b = sx(v, x1);
	if (b < -40 || a > v.w + 40) return;
	const g = sy(v, 0);
	const img = picture(extraArt("spring"));
	const squash = p.reduced ? 1 : 1 - .12 * Math.max(0, Math.sin(p.time * 4 + k));
	const num = Math.max(1, Math.round((b - a) / (v.s * 1.3)));
	const cw = (b - a) / num;
	for (let i = 0; i < num; i++) {
		const cx = a + cw * (i + .5);
		if (img) {
			blit(c, img, cx, g - v.s * .2, Math.min(cw, v.s * 1.8));
			continue;
		}
		const h = v.s * .55 * squash;
		const half = Math.min(cw * .3, v.s * .4);
		c.strokeStyle = "#8a8f9a";
		c.lineWidth = Math.max(3, v.s * .09);
		c.lineJoin = "round";
		c.beginPath();
		c.moveTo(cx - half, g);
		for (let s = 0; s < 4; s++) {
			c.lineTo(cx + half, g - h * (s + .5) / 4);
			c.lineTo(cx - half, g - h * (s + 1) / 4);
		}
		c.stroke();
	}
	if (!img) {
		const h = v.s * .55 * squash;
		rr(c, a + cw * .05, g - h - v.s * .16, b - a - cw * .1, v.s * .18, v.s * .08);
		paint(c, "#e63946", "#3a1014", Math.max(2, v.s * .05));
		c.fillStyle = "#ffffffaa";
		c.fillRect(a + cw * .15, g - h - v.s * .13, (b - a) * .5, v.s * .04);
		rr(c, a, g - v.s * .05, b - a, v.s * .08, v.s * .03);
		paint(c, "#5a5f6a");
	}
}
var PORTAL_COLOURS = [
	"#ef476f",
	"#2f9cf0",
	"#7bd13a",
	"#ff9f1c"
];
/** A comic-panel frame: the entry (swirl) or the exit (burst). */
function portalFrame(p, x, y, col, entry, alpha, i) {
	const { c, v } = p;
	const w = v.s * 1;
	const h = v.s * 1.5;
	const img = picture(extraArt("portal"));
	c.save();
	c.globalAlpha *= alpha;
	c.translate(x, y);
	c.rotate(entry ? -.04 : .04);
	rr(c, -w / 2 - v.s * .08, -h / 2 - v.s * .08, w + v.s * .16, h + v.s * .16, v.s * .1);
	paint(c, col, "#111", Math.max(2, v.s * .06));
	if (img) blit(c, img, 0, 0, w * 1.2);
	else {
		rr(c, -w / 2, -h / 2, w, h, v.s * .06);
		paint(c, entry ? "#fffbe6" : "#ffffff", "#111", Math.max(2, v.s * .04));
		c.save();
		c.beginPath();
		c.rect(-w / 2, -h / 2, w, h);
		c.clip();
		if (entry) {
			c.strokeStyle = col;
			c.lineWidth = Math.max(2, v.s * .07);
			c.lineCap = "round";
			c.rotate(p.reduced ? 0 : p.time * 1.5 + i);
			c.beginPath();
			for (let s = 0; s <= 24; s++) {
				const a = s * .5;
				const r = v.s * .03 * s;
				if (s === 0) c.moveTo(0, 0);
				else c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
			}
			c.stroke();
		} else {
			star(c, 0, 0, v.s * .6, 8, .5);
			paint(c, col, "#111", Math.max(2, v.s * .04));
			c.fillStyle = "#fff";
			circ(c, 0, 0, v.s * .14);
			c.fill();
		}
		c.restore();
	}
	c.restore();
}
function drawPortal(p, x, y, toY, i, used) {
	const { c, v } = p;
	const col = PORTAL_COLOURS[i % PORTAL_COLOURS.length];
	const alpha = used ? .22 : 1;
	const wob = p.reduced ? 0 : Math.sin(p.time * 3 + i) * v.s * .05;
	const a = sy(v, y);
	const b = sy(v, toY);
	const dir = b > a ? 1 : -1;
	c.save();
	c.globalAlpha *= alpha;
	c.strokeStyle = col;
	c.fillStyle = col;
	c.lineWidth = Math.max(3, v.s * .09);
	c.lineCap = "round";
	c.setLineDash([v.s * .02, v.s * .28]);
	c.beginPath();
	c.moveTo(x, a + dir * v.s * .95);
	c.lineTo(x, b - dir * v.s * 1);
	c.stroke();
	c.setLineDash([]);
	const tip = b - dir * v.s * .95;
	poly(c, [
		x - v.s * .22,
		tip - dir * v.s * .3,
		x + v.s * .22,
		tip - dir * v.s * .3,
		x,
		tip
	]);
	c.fill();
	c.restore();
	portalFrame(p, x, a + wob, col, true, alpha, i);
	portalFrame(p, x, b - wob, col, false, alpha, i);
}
/** A golden key to grab. */
function drawKey(p, x, y) {
	const { c, v } = p;
	const img = picture(extraArt("key"));
	if (img) {
		blit(c, img, x, y, v.s * 1.2);
		return;
	}
	const s = v.s;
	c.save();
	c.translate(x, y);
	c.rotate(-.5);
	const glow = c.createRadialGradient(0, 0, 0, 0, 0, s * .9);
	glow.addColorStop(0, "rgba(255,230,120,0.55)");
	glow.addColorStop(1, "rgba(255,230,120,0)");
	c.fillStyle = glow;
	circ(c, 0, 0, s * .9);
	c.fill();
	c.lineCap = "round";
	c.strokeStyle = "#7a5410";
	c.lineWidth = s * .2;
	c.beginPath();
	c.moveTo(-s * .1, 0);
	c.lineTo(s * .5, 0);
	c.moveTo(s * .32, 0);
	c.lineTo(s * .32, s * .2);
	c.moveTo(s * .5, 0);
	c.lineTo(s * .5, s * .2);
	c.stroke();
	c.strokeStyle = "#ffd23f";
	c.lineWidth = s * .1;
	c.stroke();
	circ(c, -s * .3, 0, s * .24);
	paint(c, "#ffd23f", "#7a5410", Math.max(2, s * .06));
	circ(c, -s * .3, 0, s * .09);
	paint(c, "#fff3b0", "#7a5410", Math.max(1.5, s * .04));
	c.restore();
}
/** A glowing firefly. */
function drawFirefly(p, x, y, k) {
	const { c, v } = p;
	const tw = p.reduced ? 1 : .65 + .35 * Math.sin(p.time * 4 + k * 2.3);
	const img = picture(extraArt("firefly"));
	if (img) {
		blit(c, img, x, y, v.s * .7, tw);
		return;
	}
	const r = v.s * .4;
	const g = c.createRadialGradient(x, y, 0, x, y, r);
	g.addColorStop(0, `rgba(250,255,140,${.85 * tw})`);
	g.addColorStop(1, "rgba(250,255,140,0)");
	c.fillStyle = g;
	circ(c, x, y, r);
	c.fill();
	c.fillStyle = "#fffde0";
	circ(c, x, y, v.s * .06);
	c.fill();
}
/** A big goofy storm cloud chasing the bird, with silly angry eyes. `chase` 0 is a sliver at the left edge, 1 is right behind the bird. */
function drawStorm(p, chase, bx, by) {
	const { c, v } = p;
	const k = Math.max(0, Math.min(1, chase));
	const R = v.s * 2.1;
	const cx0 = -R * 1.38;
	const cx1 = bx - R * 1.6 - v.s * .5;
	const bob = p.reduced ? 0 : Math.sin(p.time * 2.4) * v.s * .12;
	const cx = cx0 + (cx1 - cx0) * k + (p.reduced ? 0 : Math.sin(p.time * 1.3) * v.s * .1 * k);
	const cy = sy(v, 5.5) + (by - sy(v, 5.5)) * k * .65 + bob;
	c.save();
	const img = picture(extraArt("storm-cloud"));
	if (img) {
		blit(c, img, cx + R * .4, cy, R * 3.4);
		c.restore();
		return;
	}
	const shade = c.createLinearGradient(0, 0, cx + R * 2.4, 0);
	shade.addColorStop(0, `rgba(30,35,60,${.25 * k})`);
	shade.addColorStop(1, "rgba(30,35,60,0)");
	c.fillStyle = shade;
	c.fillRect(0, 0, Math.max(0, cx + R * 2.4), v.h);
	const puffs = [
		[
			-.95,
			.25,
			.7
		],
		[
			-.4,
			-.4,
			.85
		],
		[
			.35,
			-.5,
			.85
		],
		[
			1,
			-.05,
			.75
		],
		[
			.1,
			.35,
			.9
		],
		[
			.8,
			.45,
			.6
		],
		[
			-.7,
			.6,
			.55
		]
	];
	c.lineJoin = "round";
	c.strokeStyle = "#1d2236";
	c.lineWidth = Math.max(4, v.s * .16);
	for (const [dx, dy, r] of puffs) {
		circ(c, cx + dx * R, cy + dy * R, r * R * .72);
		c.stroke();
	}
	for (const [dx, dy, r] of puffs) {
		circ(c, cx + dx * R, cy + dy * R, r * R * .72);
		c.fillStyle = dy > .3 ? "#4a526c" : "#5d6784";
		c.fill();
	}
	const fx = cx + R * .2;
	const fy = cy - R * .05;
	for (const dx of [-.38, .38]) {
		const ex = fx + dx * R;
		circ(c, ex, fy, R * .26);
		paint(c, "#ffffff", "#1d2236", Math.max(2, v.s * .07));
		const look = p.reduced ? .4 : Math.sin(p.time * 3 + dx * 5) * .2 + .4;
		circ(c, ex + R * .1 * look * 2, fy + R * .04, R * .11);
		c.fillStyle = "#111";
		c.fill();
		c.strokeStyle = "#111";
		c.lineWidth = Math.max(3, v.s * .12);
		c.lineCap = "round";
		c.beginPath();
		c.moveTo(ex + dx * R * .3, fy - R * .52);
		c.lineTo(ex - dx * R * .3, fy - R * .3);
		c.stroke();
	}
	c.beginPath();
	c.moveTo(fx - R * .5, fy + R * .38);
	c.quadraticCurveTo(fx, fy + R * .18, fx + R * .5, fy + R * .38);
	c.quadraticCurveTo(fx, fy + R * .68, fx - R * .5, fy + R * .38);
	paint(c, "#2b1230", "#111", 2);
	c.fillStyle = "#fff";
	c.fillRect(fx - R * .06, fy + R * .3, R * .14, R * .14);
	if (p.reduced || Math.floor(p.time * 4) % 3 !== 0) {
		poly(c, [
			cx + R * .9,
			cy + R * .7,
			cx + R * .6,
			cy + R * 1.2,
			cx + R * .82,
			cy + R * 1.2,
			cx + R * .6,
			cy + R * 1.8,
			cx + R * 1.15,
			cy + R * 1.05,
			cx + R * .92,
			cy + R * 1.05,
			cx + R * 1.1,
			cy + R * .7
		]);
		paint(c, "#ffe14d", "#7a5410", 2);
	}
	c.strokeStyle = "rgba(160,200,255,0.8)";
	c.lineWidth = Math.max(2, v.s * .06);
	for (let i = 0; i < 6; i++) {
		const f = p.reduced ? i / 6 : (p.time * 1.2 + i / 6) % 1;
		const rx = cx - R * .8 + i * R * .35;
		const ry = cy + R * .8 + f * R * 1.3;
		c.beginPath();
		c.moveTo(rx, ry);
		c.lineTo(rx - v.s * .1, ry + v.s * .3);
		c.stroke();
	}
	c.restore();
}
/** Two eyes the same way for every boss: wide and cross in idle, squeezed in a hurt, spirals when beaten. */
function bossEye(c, x, y, r, pose, look, time) {
	circ(c, x, y, r);
	paint(c, "#fff", "#111", .05);
	if (pose === "hurt") {
		c.beginPath();
		c.moveTo(x - r * .6, y - r * .6);
		c.lineTo(x + r * .6, y + r * .6);
		c.moveTo(x + r * .6, y - r * .6);
		c.lineTo(x - r * .6, y + r * .6);
		c.lineWidth = .07;
		c.strokeStyle = "#111";
		c.stroke();
	} else if (pose === "defeated") {
		c.beginPath();
		for (let i = 0; i < 24; i++) {
			const a = i * .55 + time * 2;
			const rr2 = r * .08 + i / 24 * r * .72;
			if (i === 0) c.moveTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2);
			else c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2);
		}
		c.lineWidth = .04;
		c.strokeStyle = "#111";
		c.stroke();
	} else {
		circ(c, x - r * .25 + look * r * .1, y + r * .05, r * .42);
		c.fillStyle = "#111";
		c.fill();
	}
}
function bossGrumble(c, pose, time) {
	const droop = pose === "defeated" ? .12 : 0;
	const puffs = [
		[
			-.85,
			.2,
			.5
		],
		[
			-.4,
			-.45,
			.6
		],
		[
			.2,
			-.55,
			.62
		],
		[
			.8,
			-.1,
			.55
		],
		[
			0,
			.2,
			.7
		],
		[
			.6,
			.5,
			.42
		],
		[
			-.6,
			.55,
			.4
		]
	];
	const shade = pose === "hurt" ? ["#8a93ad", "#a4adc4"] : pose === "defeated" ? ["#8d96ab", "#a7afc2"] : ["#4a526c", "#5d6784"];
	for (const [x, y, r] of puffs) {
		circ(c, x, y + droop, r);
		c.lineWidth = .09;
		c.strokeStyle = "#1d2236";
		c.stroke();
	}
	for (const [x, y, r] of puffs) {
		circ(c, x, y + droop, r);
		c.fillStyle = y > .3 ? shade[0] : shade[1];
		c.fill();
	}
	const look = Math.sin(time * 2) * .5;
	for (const dx of [-.4, .28]) {
		bossEye(c, dx, -.1 + droop, .26, pose, look, time);
		c.beginPath();
		if (pose === "defeated") {
			c.moveTo(dx - .25, -.5);
			c.lineTo(dx + .25, -.42);
		} else {
			c.moveTo(dx - Math.sign(dx + .06) * .3, -.5);
			c.lineTo(dx + Math.sign(dx + .06) * .3, -.34);
		}
		c.lineWidth = .14;
		c.lineCap = "round";
		c.strokeStyle = "#1d2236";
		c.stroke();
	}
	c.beginPath();
	if (pose === "hurt") {
		ell(c, -.05, .38, .28, .2);
		paint(c, "#2b1230", "#111", .04);
	} else if (pose === "defeated") {
		c.moveTo(-.3, .4 + droop);
		c.bezierCurveTo(-.15, .3, .05, .5, .2, .38);
		c.lineWidth = .06;
		c.strokeStyle = "#111";
		c.stroke();
	} else {
		c.moveTo(-.35, .48);
		c.quadraticCurveTo(-.05, .28, .25, .48);
		c.lineWidth = .08;
		c.strokeStyle = "#111";
		c.stroke();
	}
	c.strokeStyle = "rgba(160,200,255,0.85)";
	c.lineWidth = .05;
	for (let i = 0; i < 6; i++) {
		const f = (time * 1.4 + i / 6) % 1;
		c.beginPath();
		c.moveTo(-.7 + i * .28, .85 + f * .6);
		c.lineTo(-.73 + i * .28, 1 + f * .6);
		c.stroke();
	}
	if (pose === "idle" && Math.floor(time * 4) % 3 !== 0) {
		poly(c, [
			.75,
			.6,
			.55,
			1,
			.7,
			1,
			.5,
			1.4,
			.95,
			.9,
			.8,
			.9,
			.95,
			.6
		]);
		paint(c, "#ffe14d", "#7a5410", .03);
	}
}
function bossCrow(c, pose, time) {
	const flap = pose === "defeated" ? .2 : Math.sin(time * 8) * .3;
	const flame = pose === "defeated" ? 0 : .2 + Math.abs(Math.sin(time * 18)) * .25;
	rr(c, .5, -.1, .4, .8, .1);
	paint(c, "#4a5568", "#111", .05);
	if (flame > 0) {
		poly(c, [
			.55,
			.7,
			.7,
			.7 + flame * 2,
			.85,
			.7
		]);
		paint(c, "#ff9f1c", "#7a3a00", .03);
	}
	c.save();
	c.translate(.1, -.1);
	c.rotate(flap);
	poly(c, [
		0,
		0,
		.9,
		-.5,
		.75,
		.1,
		.9,
		.35,
		.3,
		.45
	]);
	paint(c, "#4a5568", "#111", .06);
	c.restore();
	ell(c, .15, .3, .7, .55);
	paint(c, pose === "hurt" ? "#a9b6cc" : "#7b8aa3", "#111", .07);
	for (let i = 0; i < 3; i++) {
		circ(c, 0 + i * .22, .45, .05);
		c.fillStyle = "#c3cde0";
		c.fill();
	}
	circ(c, -.45, -.3, .42);
	paint(c, pose === "hurt" ? "#a9b6cc" : "#7b8aa3", "#111", .07);
	poly(c, [
		-.8,
		-.38,
		-1.3,
		-.2,
		-.8,
		-.1
	]);
	paint(c, "#ffb43a", "#111", .05);
	circ(c, -.5, -.38, .2);
	paint(c, "#fff", "#111", .05);
	if (pose === "defeated") {
		c.beginPath();
		c.moveTo(-.6, -.48);
		c.lineTo(-.4, -.28);
		c.moveTo(-.4, -.48);
		c.lineTo(-.6, -.28);
		c.lineWidth = .06;
		c.strokeStyle = "#111";
		c.stroke();
	} else {
		circ(c, -.54, -.38, pose === "hurt" ? .05 : .11);
		c.fillStyle = Math.floor(time * 6) % 2 === 0 || pose === "idle" ? "#ff2b4a" : "#ffd0d6";
		c.fill();
	}
	c.beginPath();
	c.moveTo(-.4, -.7);
	c.lineTo(-.3, -1);
	c.lineWidth = .05;
	c.strokeStyle = "#111";
	c.stroke();
	circ(c, -.3, -1.02, .07);
	c.fillStyle = pose === "defeated" ? "#555" : "#ff2b4a";
	c.fill();
	if (pose === "defeated") for (let i = 0; i < 3; i++) {
		const f = (time * .7 + i / 3) % 1;
		circ(c, -.2 + i * .1, -.9 - f * .7, .1 + f * .12);
		c.fillStyle = `rgba(90,90,100,${.7 * (1 - f)})`;
		c.fill();
	}
}
function bossInk(c, pose, time) {
	const squash = pose === "hurt" ? 1.15 : pose === "defeated" ? 1.35 : 1;
	const tall = pose === "hurt" ? .82 : pose === "defeated" ? .5 : 1;
	c.save();
	c.translate(0, pose === "defeated" ? .4 : 0);
	c.scale(squash, tall);
	c.beginPath();
	for (let i = 0; i <= 36; i++) {
		const a = i / 36 * TAU;
		const r = .95 + Math.sin(a * 4 + time * 3) * .07 + Math.sin(a * 7 - time * 2) * .04;
		const x = Math.cos(a) * r;
		const y = Math.sin(a) * r * .9;
		if (i === 0) c.moveTo(x, y);
		else c.lineTo(x, y);
	}
	c.closePath();
	paint(c, pose === "hurt" ? "#5a4aa8" : "#2a1f5a", "#0d0a24", .07);
	for (const [dx, len] of [
		[-.5, .35],
		[.1, .55],
		[.55, .3]
	]) {
		const l = len + Math.sin(time * 2 + dx * 5) * .06;
		c.beginPath();
		c.moveTo(dx - .1, .75);
		c.quadraticCurveTo(dx - .08, .75 + l, dx, .82 + l);
		c.quadraticCurveTo(dx + .08, .75 + l, dx + .1, .75);
		c.fillStyle = "#2a1f5a";
		c.fill();
	}
	ell(c, -.5, -.5, .2, .1, -.5);
	c.fillStyle = "rgba(255,255,255,0.3)";
	c.fill();
	const roll = pose === "idle" ? Math.sin(time * 3) : 0;
	for (const [dx, r] of [[-.35, .3], [.25, .36]]) {
		circ(c, dx, -.15, r);
		paint(c, "#fff", "#0d0a24", .05);
		if (pose === "idle") {
			circ(c, dx + roll * r * .35, -.15 + Math.cos(time * 3) * r * .2, r * .42);
			c.fillStyle = "#111";
			c.fill();
		} else bossEye(c, dx, -.15, r, pose, 0, time);
	}
	c.beginPath();
	if (pose === "defeated") {
		c.moveTo(-.35, .4);
		c.quadraticCurveTo(0, .3, .35, .4);
		c.lineWidth = .06;
		c.strokeStyle = "#fff";
		c.stroke();
	} else if (pose === "hurt") {
		ell(c, 0, .42, .2, .15);
		paint(c, "#0d0a24", "#fff", .03);
	} else {
		c.moveTo(-.5, .3);
		c.quadraticCurveTo(0, .8, .55, .3);
		c.quadraticCurveTo(0, .45, -.5, .3);
		paint(c, "#fff", "#0d0a24", .04);
	}
	c.restore();
}
function bossBaron(c, pose, time) {
	const sway = Math.sin(time * 2) * .05;
	const deflate = pose === "defeated" ? .7 : 1;
	const squash = pose === "hurt" ? 1.1 : 1;
	c.save();
	c.translate(0, pose === "defeated" ? .25 : 0);
	c.beginPath();
	c.moveTo(-.3, .7 * deflate);
	c.lineTo(-.35, 1);
	c.moveTo(.3, .7 * deflate);
	c.lineTo(.35, 1);
	c.lineWidth = .05;
	c.strokeStyle = "#5a3a1a";
	c.stroke();
	rr(c, -.45, .98 + sway, .9, .5, .08);
	paint(c, "#a56b32", "#3a2208", .06);
	for (const dx of [
		-.25,
		0,
		.25
	]) {
		c.beginPath();
		c.moveTo(dx, 1 + sway);
		c.lineTo(dx, 1.46 + sway);
		c.lineWidth = .03;
		c.strokeStyle = "#3a2208";
		c.stroke();
	}
	c.save();
	c.scale(squash, deflate * (2 - squash));
	ell(c, 0, -.2, .98, .98);
	paint(c, "#e63946", "#111", .07);
	c.save();
	ell(c, 0, -.2, .98, .98);
	c.clip();
	for (let i = 0; i < 5; i++) {
		c.fillStyle = i % 2 ? "#ffd23f" : "#1d8fe0";
		c.fillRect(-.98 + i * .39, -1.3, .2, 2.2);
	}
	c.restore();
	ell(c, 0, -.2, .98, .98);
	c.lineWidth = .07;
	c.strokeStyle = "#111";
	c.stroke();
	c.restore();
	rr(c, -.22, -1.5 * deflate - .05, .44, .36, .05);
	paint(c, "#222", "#000", .04);
	c.fillStyle = "#e63946";
	c.fillRect(-.22, -1.2 * deflate - .04, .44, .07);
	const fy = -.25;
	for (const dx of [-.32, .32]) if (pose === "idle") {
		circ(c, dx, fy, .2);
		paint(c, "#fff", "#111", .05);
		circ(c, dx + .03, -.23, .09);
		c.fillStyle = "#111";
		c.fill();
	} else bossEye(c, dx, fy, .2, pose, 0, time);
	circ(c, .32, fy, .27);
	c.lineWidth = .04;
	c.strokeStyle = "#d4a017";
	c.stroke();
	const lift = pose === "defeated" ? .2 : pose === "hurt" ? -.1 : 0;
	c.beginPath();
	c.moveTo(0, .12);
	c.bezierCurveTo(-.2, .02, -.55, .05 + lift, -.78, .3 + lift);
	c.bezierCurveTo(-.85, .05 + lift, -.55, .25, -.35, .3);
	c.bezierCurveTo(-.15, .4, 0, .3, 0, .3);
	c.bezierCurveTo(0, .3, .15, .4, .35, .3);
	c.bezierCurveTo(.55, .25, .85, .05 + lift, .78, .3 + lift);
	c.bezierCurveTo(.55, .05 + lift, .2, .02, 0, .12);
	paint(c, "#3a2208", "#111", .03);
	c.restore();
}
/** One of a boss's throws (a boss flight's 'ghost' push zones): a puff, a bolt, an ink drop or a balloon. Unit space, about 2 across. */
function bossThrow(c, id, time, k) {
	const bob = Math.sin(time * 3 + k) * .05;
	c.translate(0, bob);
	if (id === "boss-grumble") {
		const puffs = [
			[
				-.4,
				.1,
				.4
			],
			[
				0,
				-.2,
				.48
			],
			[
				.4,
				.1,
				.4
			],
			[
				0,
				.15,
				.45
			]
		];
		for (const [x, y, r] of puffs) {
			circ(c, x, y, r);
			c.lineWidth = .08;
			c.strokeStyle = "#1d2236";
			c.stroke();
		}
		for (const [x, y, r] of puffs) {
			circ(c, x, y, r);
			c.fillStyle = "#6b7491";
			c.fill();
		}
		for (const dx of [-.17, .17]) {
			circ(c, dx, 0, .1);
			paint(c, "#fff", "#111", .03);
		}
		c.beginPath();
		c.moveTo(-.28, -.14);
		c.lineTo(-.06, -.06);
		c.moveTo(.28, -.14);
		c.lineTo(.06, -.06);
		c.lineWidth = .07;
		c.strokeStyle = "#111";
		c.stroke();
	} else if (id === "boss-crow") {
		poly(c, [
			.2,
			-.9,
			-.35,
			.05,
			-.02,
			.05,
			-.25,
			.9,
			.4,
			-.1,
			.05,
			-.1,
			.35,
			-.9
		]);
		paint(c, "#ffe14d", "#7a5410", .05);
		for (let i = 0; i < 3; i++) {
			const a = time * 6 + i * 2.1;
			star(c, Math.cos(a) * .55, Math.sin(a) * .55, .1, 4, .4);
			paint(c, "#fff6b0");
		}
	} else if (id === "boss-ink") {
		c.beginPath();
		c.moveTo(0, -.85);
		c.bezierCurveTo(.2, -.4, .6, -.1, .6, .25);
		c.bezierCurveTo(.6, .65, .3, .85, 0, .85);
		c.bezierCurveTo(-.3, .85, -.6, .65, -.6, .25);
		c.bezierCurveTo(-.6, -.1, -.2, -.4, 0, -.85);
		paint(c, "#2a1f5a", "#0d0a24", .06);
		ell(c, -.22, .25, .1, .2, .4);
		c.fillStyle = "rgba(255,255,255,0.4)";
		c.fill();
		for (const dx of [-.15, .17]) {
			circ(c, dx, .35, .09);
			paint(c, "#fff", "#0d0a24", .03);
			circ(c, dx + .02, .36, .04);
			c.fillStyle = "#111";
			c.fill();
		}
	} else {
		c.beginPath();
		c.moveTo(0, .75);
		c.bezierCurveTo(-.1, .95, .1, 1.05, 0, 1.2);
		c.lineWidth = .03;
		c.strokeStyle = "#5a3a1a";
		c.stroke();
		ell(c, 0, -.1, .6, .72);
		paint(c, k % 2 ? "#1d8fe0" : "#e63946", "#111", .06);
		ell(c, -.2, -.3, .12, .22, .4);
		c.fillStyle = "rgba(255,255,255,0.45)";
		c.fill();
		poly(c, [
			-.1,
			.62,
			.1,
			.62,
			0,
			.78
		]);
		paint(c, k % 2 ? "#1d8fe0" : "#e63946", "#111", .04);
	}
}
/**
* The boss, big on the right ahead of the bird. `hurtAge` is the seconds since its last hit (a big number: none yet);
* `hits` is how many hits so far, `win` the hits it takes to beat it. A painted picture (boss-<id>-idle/hurt/defeated) replaces the stand-in.
*/
function drawBoss(p, id, hits, hurtAge, win) {
	const { c, v } = p;
	const beaten = hits >= win && hurtAge > .9;
	const hurt = hurtAge < .9 && hits > 0;
	const pose = beaten ? "defeated" : hurt ? "hurt" : "idle";
	const R = Math.min(v.s * 1.8, v.w * .17);
	const bob = p.reduced ? 0 : Math.sin(p.time * 1.6) * v.s * .18;
	const shake = hurt && !p.reduced ? Math.sin(hurtAge * 60) * v.s * .12 * (1 - hurtAge / .9) : 0;
	const cx = v.w - R * 1.15 + shake;
	const cy = sy(v, 5.5) + bob + (beaten && !p.reduced ? Math.min(1, (hurtAge - .9) * .5) * v.s * .5 : 0);
	c.save();
	if (hurt) {
		c.globalAlpha = Math.max(0, .55 * (1 - hurtAge / .5));
		circ(c, cx, cy, R * 1.5);
		c.fillStyle = "#ffffff";
		c.fill();
		c.globalAlpha = 1;
	}
	const img = picture(bossArt(id, pose));
	if (img) blit(c, img, cx, cy, R * 2.4);
	else {
		c.translate(cx, cy);
		c.scale(R, R);
		c.lineJoin = "round";
		c.lineCap = "round";
		if (id === "boss-grumble") bossGrumble(c, pose, p.time);
		else if (id === "boss-crow") bossCrow(c, pose, p.time);
		else if (id === "boss-ink") bossInk(c, pose, p.time);
		else bossBaron(c, pose, p.time);
	}
	c.restore();
	if (hurt && !p.reduced) {
		c.save();
		c.fillStyle = "#ffd23f";
		for (let i = 0; i < 5; i++) {
			const a = i * 1.26 + hurtAge * 4;
			star(c, cx + Math.cos(a) * R * 1.1, cy + Math.sin(a) * R * .8 - R * .2, R * .14, 5, .5);
			c.fill();
		}
		c.restore();
	}
}
function drawPerch(p, x, y, passed) {
	const { c, v } = p;
	const px = sx(v, x);
	const top = sy(v, y - BIRD_HALF - .04);
	const post = v.s * .22;
	c.fillStyle = "#8a5a30";
	c.fillRect(px - post / 2, top, post, sy(v, 0) - top);
	c.strokeStyle = "#3d2412";
	c.lineWidth = 2;
	c.strokeRect(px - post / 2, top, post, sy(v, 0) - top);
	rr(c, px - v.s * .65, top - v.s * .04, v.s * 1.3, v.s * .2, v.s * .08);
	paint(c, "#c88a55", "#3d2412", 2);
	const img = picture(uiArt("perch"));
	if (img) {
		const cx = px + v.s * .95;
		const w = v.s * 1.3;
		const h = w * img.naturalHeight / img.naturalWidth;
		c.drawImage(img, cx - w / 2, top - h * .62, w, h);
		if (passed) {
			c.strokeStyle = "#ffffff";
			c.lineWidth = Math.max(3, v.s * .1);
			c.lineCap = "round";
			const ty = top - h * .62 + h * .43;
			c.beginPath();
			c.moveTo(cx - w * .14, ty);
			c.lineTo(cx - w * .03, ty + w * .11);
			c.lineTo(cx + w * .16, ty - w * .12);
			c.stroke();
		}
		return;
	}
	c.strokeStyle = "#3d2412";
	c.beginPath();
	c.moveTo(px + v.s * .55, top);
	c.lineTo(px + v.s * .55, top - v.s * 1);
	c.stroke();
	poly(c, [
		px + v.s * .55,
		top - v.s * 1,
		px + v.s * 1.15,
		top - v.s * .8,
		px + v.s * .55,
		top - v.s * .6
	]);
	paint(c, passed ? "#32c36c" : "#ffd23f", "#3d2412", 2);
}
function drawNest(p, x) {
	const { c, v } = p;
	const px = sx(v, x);
	const g = sy(v, 0);
	c.fillStyle = "#6a4a2a";
	c.fillRect(px - v.s * .15, g - v.s * 5.5, v.s * .3, v.s * 5.5);
	const fx = px + v.s * .15;
	const fy = g - v.s * 5.5;
	for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) {
		c.fillStyle = (a + b) % 2 ? "#222" : "#fff";
		c.fillRect(fx + a * v.s * .32, fy + b * v.s * .32, v.s * .32, v.s * .32);
	}
	const img = picture(uiArt("nest"));
	if (img) {
		blit(c, img, px, g - v.s * .55, v.s * 3);
		return;
	}
	c.beginPath();
	c.ellipse(px, g - v.s * .2, v.s * 1.3, v.s * .55, 0, 0, Math.PI);
	paint(c, "#b88a4a", "#5a3a14", 2.5);
	for (const dx of [
		-.5,
		0,
		.5
	]) {
		ell(c, px + dx * v.s, g - v.s * .55, v.s * .2, v.s * .27);
		paint(c, "#f4f0e0", "#5a3a14", 2);
	}
}
/** A pickup to grab: James's painting, or a drawn present, Matariki star or Easter egg (by world). */
function drawPresent(p, x, y) {
	const { c, v } = p;
	if (p.n === 22) {
		const img = picture(extraArt("star-pickup"));
		if (img) return blit(c, img, x, y, v.s * 1.1);
		const r = v.s * .42;
		const halo = c.createRadialGradient(x, y, 0, x, y, r * 1.8);
		halo.addColorStop(0, "rgba(255,240,170,0.6)");
		halo.addColorStop(1, "rgba(255,240,170,0)");
		c.fillStyle = halo;
		circ(c, x, y, r * 1.8);
		c.fill();
		star(c, x, y, r, 5, .45);
		paint(c, "#ffe45e", "#a8741a", Math.max(2, v.s * .05));
		return;
	}
	if (p.n === 23) {
		const img = picture(extraArt("egg-pickup"));
		if (img) return blit(c, img, x, y, v.s * 1.1);
		const w = v.s * .34;
		const h = v.s * .46;
		ell(c, x, y, w, h);
		paint(c, [
			"#ffb3d9",
			"#bde7ff",
			"#fff4b0",
			"#c9f0c0"
		][Math.abs(Math.round(x / 97)) % 4], "#6b3a1e", Math.max(2, v.s * .05));
		c.save();
		ell(c, x, y, w, h);
		c.clip();
		c.beginPath();
		c.moveTo(x - w, y);
		for (let i = 1; i <= 6; i++) c.lineTo(x - w + i * w / 3, y + (i % 2 ? v.s * .1 : -v.s * .05));
		c.lineWidth = Math.max(3, v.s * .09);
		c.strokeStyle = "rgba(255,255,255,0.85)";
		c.stroke();
		c.restore();
		return;
	}
	const img = picture(kidsArt("present")) ?? picture(extraArt("present"));
	if (img) {
		blit(c, img, x, y, v.s * 1.1);
		return;
	}
	const s = v.s * .75;
	c.fillStyle = "#d7263d";
	rr(c, x - s / 2, y - s / 2, s, s, 4);
	paint(c, "#d7263d", "#5a1414", 2);
	c.fillStyle = "#ffd166";
	c.fillRect(x - s * .09, y - s / 2, s * .18, s);
	c.fillRect(x - s / 2, y - s * .09, s, s * .18);
	ell(c, x - s * .18, y - s * .58, s * .2, s * .12, -.4);
	paint(c, "#ffd166", "#a8741a", 1.5);
	ell(c, x + s * .18, y - s * .58, s * .2, s * .12, .4);
	paint(c, "#ffd166", "#a8741a", 1.5);
}
/** Sky Dash Christmas: falling snow, and a warm pulse round the edges on each beat (none with reduced motion). */
function drawBeat(p, beat) {
	const { c, v } = p;
	if (!p.reduced) {
		c.fillStyle = "rgba(255,255,255,0.85)";
		for (let i = 0; i < 40; i++) {
			const x = (i * 97.3 + p.time * (14 + i % 5 * 6)) % (v.w + 40) - 20;
			const y = (i * 53.7 + p.time * (30 + i % 7 * 9)) % (v.h + 20) - 10;
			c.beginPath();
			c.arc(v.w - x, y, 1.5 + i % 3, 0, TAU);
			c.fill();
		}
	}
	if (beat <= 0 || p.reduced) return;
	const g = c.createRadialGradient(v.w / 2, v.h / 2, Math.min(v.w, v.h) * .3, v.w / 2, v.h / 2, Math.max(v.w, v.h) * .75);
	g.addColorStop(0, "rgba(255,214,102,0)");
	g.addColorStop(1, `rgba(215,38,61,${.35 * beat})`);
	c.fillStyle = g;
	c.fillRect(0, 0, v.w, v.h);
}
function drawScene(c, o) {
	const { course, state: st } = o;
	const n = o.world ?? course.def.n;
	const world = worldOf(n);
	const view = makeView(st, o.w, o.h);
	const p = {
		c,
		v: view,
		n,
		time: o.time,
		reduced: o.reduced,
		st,
		smashed: o.smashed,
		boss: course.def.boss ? course.def.id : void 0
	};
	const v = view;
	c.save();
	if (o.shake > 0) c.translate((Math.random() - .5) * o.shake, (Math.random() - .5) * o.shake);
	const sky = c.createLinearGradient(0, 0, 0, v.h);
	sky.addColorStop(0, world.skyTop);
	sky.addColorStop(1, world.skyBot);
	c.fillStyle = sky;
	c.fillRect(-20, -20, v.w + 40, v.h + 40);
	const backImg = picture(worldArt(n, "back"));
	const midImg = picture(worldArt(n, "mid"));
	if (backImg) tile(c, backImg, v, o.reduced ? 0 : view.camX * v.s * .15);
	else back(p);
	extras(p);
	if (midImg) tileOnGround(c, midImg, v, o.reduced ? 0 : view.camX * v.s * .4, sy(v, 0));
	else mid(p);
	c.fillStyle = n === 9 || n === 10 || n === 6 || n === 15 || n === 22 || n === 25 ? "rgba(10,10,40,0.12)" : "rgba(255,255,255,0.14)";
	c.fillRect(-20, -20, v.w + 40, v.h + 40);
	const gy = sy(v, 0);
	c.fillStyle = world.ground;
	c.fillRect(-20, gy, v.w + 40, v.h);
	if (n === 4) {
		const t = v.s * .9;
		const off = view.camX * v.s % (t * 2);
		for (let x = -off - t * 2; x < v.w; x += t) {
			c.fillStyle = Math.round((x + off) / t) % 2 ? "#2b2b2b" : "#f3ead0";
			c.fillRect(x, gy, t, v.h);
		}
	}
	c.fillStyle = world.groundTop;
	c.fillRect(-20, gy, v.w + 40, Math.max(4, v.s * .14));
	if (n === 19 || n === 20) {
		const t = v.s * .5;
		const off = view.camX * v.s % (t * 2);
		c.fillStyle = n === 19 ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.3)";
		for (let x = -off - t * 2; x < v.w; x += t * 2) if (n === 19) c.fillRect(x, gy + t, t, t);
		else {
			circ(c, x + t * .5, gy + t * .5, t * .28);
			c.fill();
		}
	}
	if (p.boss) drawBoss(p, p.boss, o.bossHits ?? 0, o.bossHurt ?? 99, 3);
	course.zones.forEach((z, i) => drawZone(p, z, st.t, i));
	course.springs?.forEach((sp, i) => drawSpring(p, sp.x0, sp.x1, i));
	const fog = course.def.features.includes("fog");
	const drawPerches = () => {
		course.perches.forEach((pe, i) => {
			if (sx(v, pe.x) > -80 && sx(v, pe.x) < v.w + 80) drawPerch(p, pe.x, pe.y, st.perches > i);
		});
		if (sx(v, course.nestX) < v.w + 100) drawNest(p, course.nestX);
	};
	if (!fog) drawPerches();
	if (o.ghostPath && st.mode !== "done") {
		const pts = course.walls.slice(0, 3).filter((w) => w.x + WALL_WIDTH / 2 > st.x).map((w) => [w.x + WALL_WIDTH / 2, w.gaps[0].y]);
		if (pts.length) {
			c.save();
			c.setLineDash([v.s * .18, v.s * .3]);
			c.lineCap = "round";
			c.lineWidth = Math.max(3, v.s * .1);
			c.strokeStyle = "rgba(255,255,255,0.95)";
			c.beginPath();
			c.moveTo(sx(v, Math.max(st.x, 2)), sy(v, st.x <= 2.01 ? 5 : st.y));
			let px = sx(v, st.x);
			let py = sy(v, st.y);
			for (const [wx, wy] of pts) {
				const nx = sx(v, wx);
				const ny = sy(v, wy);
				c.bezierCurveTo(px + (nx - px) * .5, py, px + (nx - px) * .5, ny, nx, ny);
				px = nx;
				py = ny;
			}
			c.stroke();
			c.restore();
		}
	}
	for (const wall of course.walls) {
		const x = sx(v, wall.x);
		if (x > v.w + 40 || x + 1.3 * v.s < -40) continue;
		const clear = fog ? Math.max(0, Math.min(1, (FOG_FAR - (wall.x - st.x)) / 3.5)) : 1;
		if (clear <= .02) continue;
		c.globalAlpha = clear;
		drawWall(p, wall, st.t);
		if (wall.answer !== void 0 && !o.smashed?.has(wall.i)) drawGapMarks(p, wall, o.labels ? o.labels[wall.answer] : null, st.t);
		c.globalAlpha = 1;
	}
	if (fog) {
		const fx0 = sx(v, st.x + FOG_NEAR - 1);
		const fx1 = sx(v, st.x + FOG_FAR);
		const mist = c.createLinearGradient(fx0, 0, fx1, 0);
		mist.addColorStop(0, "rgba(205,215,220,0)");
		mist.addColorStop(1, "rgba(205,215,220,0.88)");
		c.fillStyle = mist;
		c.fillRect(fx0, 0, v.w - fx0 + 20, sy(v, -.5));
		c.fillStyle = "rgba(205,215,220,0.88)";
		c.fillRect(fx1, 0, v.w - fx1 + 20, sy(v, -.5));
		if (!o.reduced) {
			c.fillStyle = "rgba(235,240,243,0.35)";
			for (let i = 0; i < 5; i++) {
				ell(c, fx0 + (i * .23 + o.time * .02) % 1 * (v.w - fx0), sy(v, 1 + rnd(i, 3) * 6), v.s * 1.6, v.s * .4);
				c.fill();
			}
		}
		drawPerches();
		const next = course.walls[st.nextWall];
		if (next && st.mode !== "done" && next.x - st.x < 14) {
			const mx = sx(v, next.x) + WALL_WIDTH * v.s / 2;
			wallGaps(next, st.t, st).forEach((g, gi) => {
				for (let k = 0; k < 4; k++) {
					const a = (o.reduced ? 0 : o.time * (.7 + k * .15)) + k * 1.7 + gi;
					const r = v.s * (.35 + .25 * rnd(k, gi + 5));
					drawFirefly(p, mx + Math.cos(a) * r, sy(v, g.y) + Math.sin(a * 1.3) * r * .7, k + gi * 4);
				}
			});
		}
	}
	course.portals?.forEach((po) => {
		const px = sx(v, po.x);
		if (px > -60 && px < v.w + 60) drawPortal(p, px, po.y, po.toY, po.i, !!st.ported?.[po.i]);
	});
	course.keys?.forEach((key) => {
		if (st.keys?.[key.i]) return;
		const px = sx(v, key.x);
		if (px < -60 || px > v.w + 60) return;
		drawKey(p, px, sy(v, key.y + (p.reduced ? 0 : Math.sin(p.time * 2.4 + key.i) * .1)));
	});
	course.presents.forEach((gift) => {
		if (st.got?.[gift.i]) return;
		const px = sx(v, gift.x);
		if (px < -60 || px > v.w + 60) return;
		drawPresent(p, px, sy(v, gift.y + (p.reduced ? 0 : Math.sin(p.time * 3 + gift.i) * .08)));
	});
	c.fillStyle = world.skyTop;
	c.fillRect(-20, -20, v.w + 40, sy(v, 10) + 20);
	c.fillStyle = world.ink;
	c.globalAlpha = .5;
	c.fillRect(-20, sy(v, 10) - 2, v.w + 40, 3);
	c.globalAlpha = 1;
	if (course.def.features.includes("chase")) drawStorm(p, o.chase ?? 0, sx(v, st.x), sy(v, st.y));
	if (o.trail) drawTrail(c, o.trail, o.particles, (x) => sx(v, x), (y) => sy(v, y), v.s, o.time);
	const bx = sx(v, st.x);
	const by = sy(v, st.y);
	const size = BIRD_SIZE * v.s * BIRD_LOOK;
	c.save();
	c.translate(bx, by);
	c.rotate(Math.max(-.5, Math.min(.6, -st.vy * .06)) * (st.mode === "hover" ? 0 : 1));
	drawFlyer(c, o.flyer, 0, 0, size, o.pose, o.shiny, o.reduced ? 0 : o.time);
	c.restore();
	if (o.beat !== void 0) drawBeat(p, o.beat);
	c.restore();
	return view;
}
/** The middle layer: the same scale as the back picture (768 rows = the screen), its bottom on the ground line. */
function tileOnGround(c, img, v, off, ground) {
	const h = Math.min(img.naturalHeight * (v.h / 768), ground * .28);
	const w = img.naturalWidth * (h / img.naturalHeight);
	c.save();
	c.globalAlpha = .75;
	for (let x = -(off % w) - w; x < v.w; x += w) c.drawImage(img, x, ground - h, w + 1, h);
	c.restore();
}
function tile(c, img, v, off) {
	const w = img.naturalWidth * (v.h / img.naturalHeight);
	for (let x = -(off % w) - w; x < v.w; x += w) c.drawImage(img, x, 0, w + 1, v.h);
}
/** The numbers (or arrows) in an answer wall's gaps. */
function drawGapMarks(p, wall, labels, t) {
	const { c, v } = p;
	const gaps = wallGaps(wall, t, p.st);
	const x = sx(v, wall.x);
	const w = WALL_WIDTH * v.s;
	gaps.forEach((g, i) => {
		const cy = sy(v, g.y);
		if (labels) {
			const text = String(labels[i] ?? "");
			const fs = Math.max(15, Math.min(v.s * .62, 44));
			c.font = `900 ${fs}px system-ui, "Segoe UI", sans-serif`;
			const bw = Math.max(w * .98, c.measureText(text).width + fs * .7);
			const disc = picture(uiArt("badge")) ?? picture(uiArt("sign"));
			if (disc) blit(c, disc, x + w / 2, cy, Math.max(bw, fs * 1.9));
			else {
				rr(c, x + w / 2 - bw / 2, cy - fs * .7, bw, fs * 1.4, fs * .5);
				paint(c, "#fffbe6", "#1a1a2a", Math.max(2, fs * .09));
			}
			c.fillStyle = "#1a1a2a";
			c.textAlign = "center";
			c.textBaseline = "middle";
			c.fillText(text, x + w / 2, cy + fs * .04);
		} else {
			const a = Math.min(w * .4, v.s * .45);
			poly(c, [
				x + w / 2 - a,
				cy - a * .5,
				x + w / 2,
				cy - a * .5,
				x + w / 2,
				cy - a,
				x + w / 2 + a,
				cy,
				x + w / 2,
				cy + a,
				x + w / 2,
				cy + a * .5,
				x + w / 2 - a,
				cy + a * .5
			]);
			paint(c, "#fffbe6", "#1a1a2a", 2.5);
		}
	});
}
function eyeDot(c, x, y, r, look = .25) {
	circ(c, x, y, r);
	paint(c, "#fff", "#222", .045);
	circ(c, x + r * look, y, r * .5);
	c.fillStyle = "#111";
	c.fill();
}
function wingAngle(pose, time) {
	if (pose === "up") return -.9 + Math.sin(time * 18) * .25;
	if (pose === "dizzy") return .5;
	if (pose === "perched") return .35;
	return Math.sin(time * 9) * .45;
}
function fantail(c, rainbow, pose, time, silver = false) {
	const cols = silver ? [
		"#aeb6c2",
		"#e8ecf1",
		"#aeb6c2",
		"#e8ecf1",
		"#aeb6c2"
	] : rainbow ? [
		"#ef476f",
		"#f78c2a",
		"#ffd166",
		"#06d6a0",
		"#118ab2"
	] : [
		"#3b3a4a",
		"#55546a",
		"#3b3a4a",
		"#55546a",
		"#3b3a4a"
	];
	const spread = pose === "up" ? .34 : .26;
	for (let k = 0; k < 5; k++) {
		const a = Math.PI + (k - 2) * spread;
		ell(c, -.3 + Math.cos(a) * .4, .1 + Math.sin(a) * .4, .42, .13, a);
		paint(c, cols[k], "#222", .045);
		if (!rainbow) {
			ell(c, -.3 + Math.cos(a) * .72, .1 + Math.sin(a) * .72, .1, .09, a);
			c.fillStyle = "#fff";
			c.fill();
		}
	}
	ell(c, .05, .1, .52, .38);
	paint(c, silver ? "#cfd5dd" : rainbow ? "#ffd166" : "#6b5a4a", "#222", .06);
	ell(c, .18, .24, .34, .17);
	paint(c, "#f6e7c8");
	circ(c, .5, -.14, .27);
	paint(c, silver ? "#9aa3b0" : rainbow ? "#06d6a0" : "#4a4036", "#222", .06);
	c.beginPath();
	c.arc(.46, -.3, .2, Math.PI * 1.05, Math.PI * 1.65);
	c.lineWidth = .07;
	c.strokeStyle = "#fff";
	c.stroke();
	poly(c, [
		.72,
		-.2,
		.98,
		-.1,
		.72,
		-.04
	]);
	paint(c, "#ff9f1c", "#222", .04);
	eyeDot(c, .56, -.17, .09);
	c.save();
	c.translate(-.05, .02);
	c.rotate(wingAngle(pose, time));
	ell(c, -.15, 0, .38, .17);
	paint(c, silver ? "#f4f7fa" : rainbow ? "#ef476f" : "#8a7868", "#222", .05);
	c.restore();
	if (silver) {
		c.save();
		c.translate(.18, .36);
		c.rotate(-.2);
		c.fillStyle = "#1a1a1a";
		c.fillRect(-.16, -.1, .32, .22);
		c.fillStyle = "#fff";
		for (let k = 0; k < 3; k++) c.fillRect(-.15 + k * .11, -.1, .05, .07);
		c.restore();
		c.fillStyle = "#fff";
		star(c, .78, -.5, .14, 4, .3);
		c.fill();
	}
}
/** Century Club's Ladder Lark: a golden lark with a little ladder for a tail. Looks only; the hit box is the same square. */
function ladderLark(c, pose, time) {
	c.save();
	c.translate(-.62, .12);
	c.rotate(pose === "up" ? -.25 : .1);
	for (const y of [-.16, .16]) {
		c.beginPath();
		c.moveTo(.25, y);
		c.lineTo(-.5, y * 1.5);
		c.lineWidth = .07;
		c.strokeStyle = "#8a5a14";
		c.stroke();
	}
	[
		"#ef476f",
		"#ffd166",
		"#06d6a0"
	].forEach((col, i) => {
		const x = .12 - i * .2;
		c.beginPath();
		c.moveTo(x, -.16 - i * .03);
		c.lineTo(x, .16 + i * .03);
		c.lineWidth = .08;
		c.strokeStyle = col;
		c.stroke();
	});
	c.restore();
	ell(c, .05, .1, .52, .38);
	paint(c, "#ffc531", "#222", .06);
	ell(c, .18, .24, .34, .17);
	paint(c, "#fff3c4");
	circ(c, .5, -.14, .27);
	paint(c, "#ffd75e", "#222", .06);
	poly(c, [
		.4,
		-.38,
		.38,
		-.62,
		.52,
		-.42
	]);
	paint(c, "#ef476f", "#222", .04);
	poly(c, [
		.72,
		-.2,
		.98,
		-.1,
		.72,
		-.04
	]);
	paint(c, "#ff9f1c", "#222", .04);
	eyeDot(c, .56, -.17, .09);
	c.save();
	c.translate(-.05, .02);
	c.rotate(wingAngle(pose, time));
	ell(c, -.15, 0, .38, .17);
	paint(c, "#e8a317", "#222", .05);
	c.restore();
}
function puppyPlane(c, pose, time) {
	poly(c, [
		-.95,
		-.15,
		.95,
		.15,
		-.55,
		.5
	]);
	paint(c, "#ffffff", "#445", .05);
	poly(c, [
		-.95,
		-.15,
		.95,
		.15,
		-.3,
		.12
	]);
	paint(c, "#dfe8f5", "#445", .04);
	ell(c, -.2, -.05, .3, .25);
	paint(c, "#d9a066", "#222", .05);
	ell(c, .02, -.6, .13, .26, .3 + (Math.sin(time * 9) * .1 + (pose === "up" ? -.3 : 0)));
	paint(c, "#8a5a2e", "#222", .045);
	circ(c, .15, -.38, .3);
	paint(c, "#d9a066", "#222", .05);
	ell(c, .4, -.3, .2, .15);
	paint(c, "#f1d3a8", "#222", .04);
	circ(c, .55, -.35, .06);
	c.fillStyle = "#111";
	c.fill();
	eyeDot(c, .24, -.5, .075);
	ell(c, .4, -.16, .07, .06);
	c.fillStyle = "#ff6f91";
	c.fill();
}
function rocketCarrot(c, pose, time) {
	for (let k = -1; k <= 1; k++) {
		ell(c, -.85, .1 + k * .17, .2, .08, k * .45 + Math.sin(time * 10 + k) * .1);
		paint(c, "#3fae49", "#222", .04);
	}
	poly(c, [
		-.7,
		-.2,
		.95,
		.15,
		-.7,
		.45
	]);
	paint(c, "#f28c28", "#222", .06);
	c.strokeStyle = "#c45f12";
	c.lineWidth = .05;
	for (const x of [
		-.3,
		.1,
		.5
	]) {
		c.beginPath();
		c.moveTo(x, .12 + (x + .7) * .02);
		c.lineTo(x + .1, .28);
		c.stroke();
	}
	for (const dx of [-.08, .1]) {
		ell(c, -.05 + dx, -.78, .07, .22, dx * 1.5);
		paint(c, "#f1ece6", "#222", .04);
	}
	circ(c, 0, -.42, .26);
	paint(c, "#f1ece6", "#222", .05);
	eyeDot(c, .1, -.46, .07);
	circ(c, .22, -.38, .045);
	c.fillStyle = "#ff6f91";
	c.fill();
	ell(c, -.12, -.05, .22, .14);
	paint(c, "#f1ece6", "#222", .045);
}
function bathtub(c, pose, time) {
	const bob = Math.sin(time * 6) * .03;
	ell(c, .05, -.32 + bob, .3, .2);
	paint(c, "#ff8c42", "#222", .05);
	poly(c, [
		-.2,
		-.32 + bob,
		-.45,
		-.5 + bob,
		-.45,
		-.14 + bob
	]);
	paint(c, "#ff8c42", "#222", .045);
	circ(c, .15, -.36 + bob, .1);
	paint(c, "#bfefff", "#2b6a8a", .05);
	circ(c, .15, -.36 + bob, .04);
	c.fillStyle = "#111";
	c.fill();
	for (let i = 0; i < 3; i++) {
		circ(c, -.5 + i * .5, -.72 + Math.sin(time * 4 + i) * .04, .1 - i * .015);
		paint(c, "rgba(220,245,255,0.8)", "#5aa7c9", .03);
	}
	c.beginPath();
	c.moveTo(-.85, -.05);
	c.lineTo(.85, -.05);
	c.lineTo(.7, .45);
	c.quadraticCurveTo(.65, .6, .5, .6);
	c.lineTo(-.5, .6);
	c.quadraticCurveTo(-.65, .6, -.7, .45);
	c.closePath();
	paint(c, "#f4f7fb", "#334", .06);
	rr(c, -.92, -.12, 1.84, .16, .08);
	paint(c, "#ffffff", "#334", .05);
	for (const x of [-.55, .55]) {
		circ(c, x, .68, .1);
		paint(c, "#ffd23f", "#334", .04);
	}
}
function mouseTrap(c, pose, time) {
	rr(c, -.85, .12, 1.7, .5, .08);
	paint(c, "#d9a35c", "#4a2c10", .06);
	c.strokeStyle = "#a8742f";
	c.lineWidth = .04;
	for (const x of [
		-.45,
		0,
		.45
	]) {
		c.beginPath();
		c.moveTo(x, .16);
		c.lineTo(x, .58);
		c.stroke();
	}
	c.strokeStyle = "#9aa4ad";
	c.lineWidth = .07;
	c.beginPath();
	c.moveTo(-.65, .4);
	c.lineTo(-.65, .05);
	c.lineTo(.5, .05);
	c.lineTo(.5, .4);
	c.stroke();
	c.strokeStyle = "#ff9fb0";
	c.lineWidth = .06;
	c.beginPath();
	c.moveTo(-.45, -.05);
	c.quadraticCurveTo(-.85, -.2 + Math.sin(time * 8) * .1, -.9, -.55);
	c.stroke();
	ell(c, -.1, -.18, .45, .3);
	paint(c, "#9aa2ad", "#222", .06);
	circ(c, .35, -.3, .26);
	paint(c, "#9aa2ad", "#222", .06);
	for (const dx of [-.05, .2]) {
		circ(c, .15 + dx, -.58, .14);
		paint(c, "#ffb3c1", "#222", .045);
	}
	circ(c, .58, -.28, .06);
	c.fillStyle = "#ff6f91";
	c.fill();
	eyeDot(c, .42, -.36, .075);
}
function donutCruiser(c, pose, time) {
	c.beginPath();
	c.arc(0, .22, .74, 0, TAU);
	c.moveTo(.24, .22);
	c.arc(0, .22, .24, 0, TAU, true);
	c.fillStyle = "#ff8fb8";
	c.fill("evenodd");
	c.lineWidth = .06;
	c.strokeStyle = "#7a3350";
	c.stroke();
	circ(c, 0, .22, .24);
	c.lineWidth = .045;
	c.stroke();
	const cols = [
		"#fff",
		"#ffe45e",
		"#5ec8ff",
		"#7be37b",
		"#b88bff"
	];
	for (let i = 0; i < 12; i++) {
		const a = i * 2.4;
		const r = .4 + i % 3 * .12;
		c.save();
		c.translate(Math.cos(a) * r, .22 + Math.sin(a) * r);
		c.rotate(i);
		c.fillStyle = cols[i % 5];
		c.fillRect(-.07, -.025, .14, .05);
		c.restore();
	}
	ell(c, 0, -.38, .2, .24);
	paint(c, "#2f80ed", "#222", .045);
	circ(c, .02, -.7, .2);
	paint(c, "#f1c9a0", "#222", .05);
	c.beginPath();
	c.arc(.02, -.74, .21, Math.PI, 0);
	paint(c, "#1f6fd0", "#222", .05);
	rr(c, .1, -.78, .26, .07, .03);
	paint(c, "#1f6fd0", "#222", .04);
	eyeDot(c, .08, -.66, .05);
	c.beginPath();
	c.arc(.05, -.62, .08, .2, Math.PI - .2);
	c.lineWidth = .035;
	c.strokeStyle = "#222";
	c.stroke();
}
function miniVan(c, pose, time) {
	const flap = Math.sin(time * 14) * .25 + (pose === "up" ? -.4 : 0);
	for (const dx of [-.25, .1]) {
		c.save();
		c.translate(dx, -.2);
		c.rotate(-.5 + flap);
		ell(c, 0, -.28, .14, .34);
		paint(c, "#fff4d6", "#222", .045);
		c.restore();
	}
	rr(c, -.9, -.2, 1.8, .72, .18);
	paint(c, "#f28c38", "#222", .06);
	rr(c, -.65, -.22, 1.15, .28, .12);
	paint(c, "#fff4d6", "#222", .04);
	rr(c, -.55, -.15, .45, .2, .05);
	paint(c, "#bfe6ff", "#222", .035);
	rr(c, 0, -.15, .42, .2, .05);
	paint(c, "#bfe6ff", "#222", .035);
	circ(c, .82, .18, .07);
	paint(c, "#ffe45e", "#222", .03);
	for (const x of [-.5, .5]) {
		circ(c, x, .55, .21);
		paint(c, "#2a2a33", "#111", .03);
		circ(c, x, .55, .09);
		c.fillStyle = "#fff4d6";
		c.fill();
	}
}
function toiletRocket(c, pose, time) {
	const f = .8 + Math.sin(time * 22) * .2;
	poly(c, [
		-.75,
		.2,
		-.75 - .45 * f,
		.35,
		-.75,
		.5
	]);
	paint(c, "#ff9f1c", "#222", .04);
	poly(c, [
		-.75,
		.28,
		-.75 - .25 * f,
		.35,
		-.75,
		.42
	]);
	paint(c, "#ffe45e");
	rr(c, -.78, -.45, .42, .7, .07);
	paint(c, "#f4f7fb", "#334", .06);
	ell(c, .1, .12, .62, .3);
	paint(c, "#ffffff", "#334", .06);
	c.beginPath();
	c.moveTo(-.15, .3);
	c.lineTo(0, .62);
	c.lineTo(.35, .62);
	c.lineTo(.4, .38);
	paint(c, "#e6ecf3", "#334", .05);
	circ(c, .1, -.12, .3);
	paint(c, "#d8452f", "#222", .05);
	circ(c, .1, -.5, .24);
	paint(c, "#f1c9a0", "#222", .05);
	c.beginPath();
	c.arc(.1, -.56, .25, Math.PI, 0);
	paint(c, "#2f9e5a", "#222", .05);
	circ(c, .1, -.84, .07);
	paint(c, "#ffe45e", "#222", .04);
	eyeDot(c, .18, -.5, .055);
	c.beginPath();
	c.arc(.14, -.43, .07, .2, Math.PI - .2);
	c.lineWidth = .035;
	c.strokeStyle = "#222";
	c.stroke();
}
function lavaLizard(c, pose, time) {
	const g = .18 + Math.sin(time * 5) * .06;
	circ(c, 0, .3, .8);
	c.fillStyle = `rgba(255,170,60,${g})`;
	c.fill();
	poly(c, [
		-.85,
		.5,
		-.7,
		.1,
		-.2,
		0,
		.4,
		.05,
		.85,
		.2,
		.8,
		.55,
		.2,
		.7,
		-.5,
		.65
	]);
	paint(c, "#5a4a45", "#222", .06);
	c.strokeStyle = "#ffb347";
	c.lineWidth = .06;
	c.beginPath();
	c.moveTo(-.4, .15);
	c.lineTo(-.15, .4);
	c.lineTo(.1, .3);
	c.lineTo(.3, .55);
	c.moveTo(.55, .15);
	c.lineTo(.5, .35);
	c.stroke();
	c.strokeStyle = "#e8532b";
	c.lineWidth = .15;
	c.lineCap = "round";
	c.beginPath();
	c.moveTo(-.3, -.12);
	c.quadraticCurveTo(-.7, -.05, -.9, -.5 + Math.sin(time * 7) * .1);
	c.stroke();
	ell(c, .05, -.2, .5, .2);
	paint(c, "#e8532b", "#222", .055);
	ell(c, .5, -.3, .25, .17, -.1);
	paint(c, "#e8532b", "#222", .055);
	for (let i = 0; i < 4; i++) {
		poly(c, [
			-.3 + i * .22,
			-.34 - i * .01,
			-.2 + i * .22,
			-.52,
			-.1 + i * .22,
			-.36
		]);
		paint(c, "#ffd166", "#222", .03);
	}
	eyeDot(c, .55, -.35, .07);
}
function jetBot(c, pose, time) {
	poly(c, [
		-.62,
		.2,
		-.62 - .2,
		.45 + .35 * (.75 + Math.sin(time * 24) * .25),
		-.4,
		.2
	]);
	paint(c, "#ff9f1c", "#222", .04);
	rr(c, -.7, -.4, .3, .6, .1);
	paint(c, "#e0592a", "#222", .05);
	rr(c, -.4, -.25, .85, .7, .14);
	paint(c, "#9fb4c7", "#222", .06);
	rr(c, -.25, -.75, .6, .45, .14);
	paint(c, "#b7c8d8", "#222", .06);
	rr(c, -.12, -.65, .5, .22, .08);
	paint(c, "#3ee0ff", "#222", .04);
	circ(c, .08, -.54, .04);
	c.fillStyle = "#fff";
	c.fill();
	circ(c, .26, -.54, .04);
	c.fill();
	c.strokeStyle = "#222";
	c.lineWidth = .04;
	c.beginPath();
	c.moveTo(.05, -.75);
	c.lineTo(.05, -.92);
	c.stroke();
	circ(c, .05, -.94, .06);
	paint(c, "#ff3e9a", "#222", .03);
	circ(c, .1, .1, .1);
	paint(c, "#ffd84a", "#222", .04);
	rr(c, .4, -.05, .4, .14, .07);
	paint(c, "#9fb4c7", "#222", .045);
}
function saucerKid(c, pose, time) {
	circ(c, 0, -.1, .5);
	paint(c, "rgba(190,240,255,0.55)", "#4a7a99", .05);
	circ(c, .02, -.15, .3);
	paint(c, "#8be28b", "#222", .05);
	for (const dx of [-.12, .14]) {
		ell(c, dx, -.2, .08, .12, dx > 0 ? -.4 : .4);
		c.fillStyle = "#111";
		c.fill();
	}
	c.strokeStyle = "#6ac96a";
	c.lineWidth = .04;
	for (const dx of [-.13, .13]) {
		c.beginPath();
		c.moveTo(dx, -.4);
		c.lineTo(dx * 1.6, -.7);
		c.stroke();
		circ(c, dx * 1.6, -.72, .06);
		c.fillStyle = "#ffe45e";
		c.fill();
	}
	c.beginPath();
	c.arc(.02, -.08, .08, .2, Math.PI - .2);
	c.lineWidth = .035;
	c.strokeStyle = "#222";
	c.stroke();
	ell(c, 0, .3, .92, .28);
	paint(c, "#c9d3e0", "#222", .06);
	ell(c, 0, .4, .7, .12);
	paint(c, "#9aa7b8");
	for (let i = 0; i < 5; i++) {
		circ(c, -.6 + i * .3, .32, .055);
		c.fillStyle = (Math.floor(time * 4) + i) % 2 ? "#ffe45e" : "#ff6f91";
		c.fill();
	}
}
/** A stud on a toy brick. */
function stud(c, x, y, r, col) {
	rr(c, x - r, y - r * .6, r * 2, r * 1.2, r * .4);
	paint(c, col, "#222", .03);
}
function tinCopter(c, pose, time) {
	rr(c, -.55, -.05, 1.1, .85, .12);
	paint(c, "#cfd6de", "#222", .06);
	c.fillStyle = "#e63946";
	c.fillRect(-.55, .22, 1.1, .3);
	c.strokeStyle = "#8a929c";
	c.lineWidth = .04;
	for (const y of [0, .76]) {
		c.beginPath();
		c.moveTo(-.55, y);
		c.lineTo(.55, y);
		c.stroke();
	}
	rr(c, -.55, -.05, 1.1, .85, .12);
	paint(c, null, "#222", .06);
	circ(c, .15, -.3, .3);
	paint(c, "#f2a65a", "#222", .05);
	poly(c, [
		-.08,
		-.45,
		-.1,
		-.78,
		.1,
		-.55
	]);
	paint(c, "#f2a65a", "#222", .04);
	poly(c, [
		.22,
		-.55,
		.42,
		-.78,
		.4,
		-.42
	]);
	paint(c, "#f2a65a", "#222", .04);
	eyeDot(c, .27, -.32, .08);
	eyeDot(c, .04, -.32, .08);
	c.beginPath();
	c.arc(.15, -.22, .07, .2, Math.PI - .2);
	c.lineWidth = .035;
	c.strokeStyle = "#222";
	c.stroke();
	const wave = Math.sin(time * 8) * .35;
	c.save();
	c.translate(.45, -.1);
	c.rotate(-.9 + wave);
	ell(c, .15, 0, .2, .08);
	paint(c, "#f2a65a", "#222", .04);
	c.restore();
	c.beginPath();
	c.moveTo(-.3, -.05);
	c.lineTo(-.3, -.5);
	c.lineWidth = .06;
	c.strokeStyle = "#555";
	c.stroke();
	ell(c, -.3, -.52, pose === "dizzy" ? .3 : .12 + .55 * Math.abs(Math.cos(time * 22)), .06);
	paint(c, "#ffd166", "#222", .04);
}
function paperKite(c, pose, time) {
	c.beginPath();
	c.moveTo(-.3, .1);
	for (let s = 1; s <= 8; s++) c.lineTo(-.3 - s * .085, .1 + .35 + Math.sin(s * .9 + time * 7) * .08 - s * .02);
	c.lineWidth = .035;
	c.strokeStyle = "#444";
	c.stroke();
	for (let s = 2; s <= 8; s += 3) {
		const bx = -.3 - s * .085;
		const by = .1 + .35 + Math.sin(s * .9 + time * 7) * .08 - s * .02;
		poly(c, [
			bx,
			by,
			bx - .1,
			by - .08,
			bx - .1,
			by + .08
		]);
		paint(c, s === 5 ? "#2563eb" : "#e63946", "#222", .025);
	}
	poly(c, [
		.15,
		-.95,
		.75,
		-.35,
		.2,
		.2,
		-.45,
		-.35
	]);
	paint(c, "#f4ecd2", "#222", .06);
	c.strokeStyle = "#9a9276";
	c.lineWidth = .03;
	for (let k = 0; k < 5; k++) {
		c.beginPath();
		c.moveTo(-.2 + k * .05, -.55 + k * .17);
		c.lineTo(.5 - k * .07, -.55 + k * .17);
		c.stroke();
	}
	c.fillStyle = "#2a2a2a";
	c.fillRect(-.12, -.78, .3, .1);
	c.beginPath();
	c.moveTo(.15, -.95);
	c.lineTo(.2, .2);
	c.moveTo(-.45, -.35);
	c.lineTo(.75, -.35);
	c.lineWidth = .035;
	c.strokeStyle = "#6b5a3a";
	c.stroke();
	circ(c, .15, .38, .19);
	paint(c, "#f1c9a0", "#222", .045);
	c.beginPath();
	c.arc(.15, .34, .2, Math.PI * 1.05, Math.PI * 1.95);
	c.lineWidth = .08;
	c.strokeStyle = "#6a3a1a";
	c.stroke();
	eyeDot(c, .2, .4, .06);
	rr(c, 0, .55, .3, .38, .06);
	paint(c, "#ffffff", "#222", .045);
	c.fillStyle = "#e63946";
	for (let k = 0; k < 3; k++) c.fillRect(0, .6 + k * .12, .3, .06);
	c.beginPath();
	c.moveTo(.28, .6);
	c.lineTo(.2, .2);
	c.lineWidth = .06;
	c.strokeStyle = "#f1c9a0";
	c.stroke();
}
function gummyBalloon(c, pose, time) {
	const sway = Math.sin(time * 3) * .03;
	c.strokeStyle = "#6b4a2b";
	c.lineWidth = .035;
	for (const dx of [-.3, .3]) {
		c.beginPath();
		c.moveTo(dx * 1.1, .25);
		c.lineTo(dx * .6 + sway, .62);
		c.stroke();
	}
	rr(c, -.28 + sway, .6, .56, .32, .06);
	paint(c, "#c88a4a", "#222", .05);
	c.strokeStyle = "#8a5a2a";
	c.lineWidth = .03;
	for (const y of [.7, .8]) {
		c.beginPath();
		c.moveTo(-.28 + sway, y);
		c.lineTo(.28 + sway, y);
		c.stroke();
	}
	for (const dx of [-.38, .38]) {
		circ(c, dx, -.78, .2);
		paint(c, "#ff4f6d", "#222", .05);
		circ(c, dx, -.78, .1);
		c.fillStyle = "#ff9fb0";
		c.fill();
	}
	ell(c, 0, -.3, .7, .62);
	paint(c, "rgba(255,79,109,0.92)", "#222", .06);
	ell(c, -.28, -.55, .17, .1, -.6);
	c.fillStyle = "rgba(255,255,255,0.6)";
	c.fill();
	eyeDot(c, -.2, -.38, .09);
	eyeDot(c, .2, -.38, .09);
	ell(c, 0, -.18, .15, .1);
	paint(c, "#ff9fb0", "#222", .03);
	circ(c, 0, -.22, .04);
	c.fillStyle = "#222";
	c.fill();
	c.beginPath();
	c.arc(0, -.12, .07, .2, Math.PI - .2);
	c.lineWidth = .03;
	c.strokeStyle = "#222";
	c.stroke();
}
function lanternOwl(c, pose, time) {
	const glow = c.createRadialGradient(.55, .5, 0, .55, .5, .65);
	glow.addColorStop(0, "rgba(255,220,110,0.7)");
	glow.addColorStop(1, "rgba(255,220,110,0)");
	c.fillStyle = glow;
	circ(c, .55, .5, .65);
	c.fill();
	c.beginPath();
	c.moveTo(.2, .1);
	c.lineTo(.55, .2);
	c.lineWidth = .05;
	c.strokeStyle = "#5a3a1a";
	c.stroke();
	rr(c, .43, .25, .24, .32, .06);
	paint(c, "#ffd84a", "#222", .05);
	c.fillStyle = "#5a3a1a";
	c.fillRect(.4, .22, .3, .05);
	c.fillRect(.4, .55, .3, .05);
	ell(c, -.1, .05, .55, .6);
	paint(c, "#8a6a4a", "#222", .06);
	ell(c, -.05, .25, .32, .32);
	paint(c, "#e8d3ae");
	poly(c, [
		-.4,
		-.45,
		-.45,
		-.8,
		-.18,
		-.55
	]);
	paint(c, "#6a4a2a", "#222", .045);
	poly(c, [
		.12,
		-.55,
		.28,
		-.8,
		.3,
		-.42
	]);
	paint(c, "#6a4a2a", "#222", .045);
	for (const dx of [-.25, .2]) {
		circ(c, dx, -.25, .23);
		paint(c, "#fff6d0", "#222", .045);
		circ(c, dx + .06, -.25, .1);
		c.fillStyle = "#111";
		c.fill();
	}
	poly(c, [
		0,
		-.18,
		.12,
		-.05,
		-.05,
		-.05
	]);
	paint(c, "#ff9f1c", "#222", .035);
	c.save();
	c.translate(-.45, .05);
	c.rotate(wingAngle(pose, time));
	ell(c, -.1, .1, .34, .2, .3);
	paint(c, "#6a4a2a", "#222", .05);
	c.restore();
}
function heroPigeon(c, pose, time) {
	const f = Math.sin(time * 10) * .08;
	c.beginPath();
	c.moveTo(.1, -.1);
	c.quadraticCurveTo(-.5, -.2 + f, -.95, .15 + f * 2);
	c.lineTo(-.85, .45 + f);
	c.quadraticCurveTo(-.3, .45, .1, .3);
	c.closePath();
	paint(c, "#e63946", "#222", .05);
	ell(c, .05, .1, .5, .38);
	paint(c, "#9aa4b8", "#222", .06);
	ell(c, .18, .24, .32, .17);
	paint(c, "#d8deea");
	star(c, .12, .2, .15, 5, .5);
	paint(c, "#ffd23f", "#222", .025);
	circ(c, .5, -.14, .27);
	paint(c, "#7d879c", "#222", .06);
	ell(c, .5, -.14, .3, .1);
	paint(c, "#2a2a3a");
	poly(c, [
		.72,
		-.15,
		.98,
		-.06,
		.72,
		0
	]);
	paint(c, "#ffb870", "#222", .04);
	for (const dx of [.42, .6]) {
		circ(c, dx, -.15, .065);
		c.fillStyle = "#fff";
		c.fill();
	}
	c.save();
	c.translate(-.05, .02);
	c.rotate(wingAngle(pose, time));
	ell(c, -.15, 0, .38, .17);
	paint(c, "#6d7890", "#222", .05);
	c.restore();
}
function unicycleBird(c, pose, time) {
	c.save();
	c.translate(0, .62);
	c.rotate(time * 5);
	circ(c, 0, 0, .34);
	paint(c, "#fff", "#222", .06);
	for (let k = 0; k < 6; k++) {
		c.beginPath();
		c.moveTo(0, 0);
		c.arc(0, 0, .34, k * TAU / 6, (k + .5) * TAU / 6);
		c.closePath();
		c.fillStyle = k % 2 ? "#2563eb" : "#e63946";
		c.fill();
	}
	circ(c, 0, 0, .34);
	paint(c, null, "#222", .06);
	circ(c, 0, 0, .06);
	paint(c, "#ffd23f", "#222", .03);
	c.restore();
	c.strokeStyle = "#ff9f1c";
	c.lineWidth = .06;
	c.beginPath();
	c.moveTo(-.08, .1);
	c.lineTo(-.12, .5);
	c.moveTo(.1, .1);
	c.lineTo(.14, .5);
	c.stroke();
	ell(c, 0, -.18, .45, .35);
	paint(c, "#59b8d6", "#222", .06);
	ell(c, .1, -.08, .28, .16);
	paint(c, "#e8f6fb");
	circ(c, .38, -.5, .22);
	paint(c, "#59b8d6", "#222", .06);
	poly(c, [
		.55,
		-.55,
		.8,
		-.47,
		.55,
		-.4
	]);
	paint(c, "#ff9f1c", "#222", .035);
	eyeDot(c, .43, -.53, .07);
	c.beginPath();
	c.arc(.36, -.58, .17, Math.PI, 0);
	paint(c, "#e63946", "#222", .04);
	ell(c, .36, -.82, .05 + .4 * Math.abs(Math.cos(time * 20)), .04);
	paint(c, "#ffd166", "#222", .03);
	c.save();
	c.translate(-.15, -.15);
	c.rotate(wingAngle(pose, time));
	ell(c, -.1, 0, .3, .13);
	paint(c, "#3a97b5", "#222", .045);
	c.restore();
}
function leafGlider(c, pose, time) {
	c.beginPath();
	c.moveTo(-.95, .35);
	c.bezierCurveTo(-.5, -.05, .5, -.05, .98, .3);
	c.bezierCurveTo(.5, .85, -.5, .85, -.95, .35);
	c.closePath();
	paint(c, "#5fc060", "#222", .06);
	c.beginPath();
	c.moveTo(-.9, .35);
	c.quadraticCurveTo(0, .4, .9, .3);
	c.lineWidth = .04;
	c.strokeStyle = "#2f8a3a";
	c.stroke();
	for (let k = -2; k <= 2; k++) {
		c.beginPath();
		c.moveTo(k * .28, .38);
		c.lineTo(k * .28 + .14, .62);
		c.moveTo(k * .28, .38);
		c.lineTo(k * .28 + .14, .14);
		c.stroke();
	}
	const puff = Math.sin(time * 6) * .015;
	for (let k = 0; k < 12; k++) {
		const a = k * TAU / 12;
		circ(c, Math.cos(a) * (.4 + puff), -.15 + Math.sin(a) * (.4 + puff), .14);
		c.fillStyle = "#f3b6d2";
		c.fill();
	}
	circ(c, 0, -.15, .4);
	paint(c, "#f8cde0", "#222", .04);
	eyeDot(c, -.08, -.22, .09);
	eyeDot(c, .22, -.22, .09);
	ell(c, .07, -.05, .07, .05);
	paint(c, "#ff7ab0", "#222", .03);
	for (const dx of [-.2, .2]) {
		circ(c, dx, .28, .07);
		paint(c, "#d98bb0", "#222", .03);
	}
}
var DRAGON = [
	"........rr..",
	".rr....gggg.",
	"rrrr..ggwkgg",
	".rr..ggggggo",
	"dd.gggggggoo",
	".ddgyyggggg.",
	"..dgyyygg...",
	"...ggyyg....",
	"...gg.gg....",
	"..dgg.dgg..."
];
var DRAGON_COL = {
	g: "#4ec04a",
	d: "#2c8a2c",
	y: "#ffe45e",
	w: "#ffffff",
	k: "#111111",
	r: "#e63946",
	o: "#ff9f1c"
};
function pixelDragon(c, pose, time) {
	const u = .15;
	const flap = pose === "dizzy" ? 0 : Math.round(Math.sin(time * 10)) * u;
	DRAGON.forEach((row, r) => {
		for (let k = 0; k < row.length; k++) {
			const ch = row[k];
			if (ch === ".") continue;
			const wing = ch === "r" && k < 5;
			c.fillStyle = DRAGON_COL[ch];
			c.fillRect(-.9 + k * u, -.75 + r * u + (wing ? flap : 0), .155, .155);
		}
	});
	c.strokeStyle = "#1a1a1a";
	c.lineWidth = .025;
	DRAGON.forEach((row, r) => {
		for (let k = 0; k < row.length; k++) {
			if (row[k] === ".") continue;
			const open = (dk, dr) => (DRAGON[r + dr]?.[k + dk] ?? ".") === ".";
			const x = -.9 + k * u;
			const y = -.75 + r * u;
			c.beginPath();
			if (open(0, -1)) {
				c.moveTo(x, y);
				c.lineTo(x + u, y);
			}
			if (open(0, 1)) {
				c.moveTo(x, y + u);
				c.lineTo(x + u, y + u);
			}
			if (open(-1, 0)) {
				c.moveTo(x, y);
				c.lineTo(x, y + u);
			}
			if (open(1, 0)) {
				c.moveTo(x + u, y);
				c.lineTo(x + u, y + u);
			}
			c.stroke();
		}
	});
}
function brickBiplane(c, pose, time) {
	rr(c, -.95, -.45, .22, .5, .03);
	paint(c, "#1e88e5", "#222", .05);
	rr(c, -.6, .38, 1.2, .2, .03);
	paint(c, "#fdd835", "#222", .05);
	c.strokeStyle = "#222";
	c.lineWidth = .05;
	for (const dx of [-.4, .4]) {
		c.beginPath();
		c.moveTo(dx, .4);
		c.lineTo(dx, -.4);
		c.stroke();
	}
	rr(c, -.85, -.02, 1.6, .42, .05);
	paint(c, "#e53935", "#222", .06);
	c.fillStyle = "rgba(255,255,255,0.3)";
	c.fillRect(-.8, 0, 1.5, .07);
	for (let k = 0; k < 4; k++) stud(c, -.55 + k * .4, -.08, .1, "#e53935");
	rr(c, -.2, -.38, .32, .38, .04);
	paint(c, "#43a047", "#222", .045);
	circ(c, -.04, -.52, .17);
	paint(c, "#ffd23f", "#222", .045);
	c.beginPath();
	c.arc(-.04, -.55, .18, Math.PI, 0);
	paint(c, "#1e88e5", "#222", .04);
	eyeDot(c, .02, -.5, .045);
	rr(c, -.7, -.68, 1.4, .2, .03);
	paint(c, "#fdd835", "#222", .05);
	for (let k = 0; k < 4; k++) stud(c, -.5 + k * .33, -.74, .08, "#fdd835");
	rr(c, .72, .02, .16, .34, .04);
	paint(c, "#9aa3ad", "#222", .045);
	ell(c, .92, .19, .04, .12 + .28 * Math.abs(Math.cos(time * 22)));
	paint(c, "#444", "#222", .02);
}
function superToaster(c, pose, time) {
	const f = Math.sin(time * 9) * .07;
	c.beginPath();
	c.moveTo(.05, -.12);
	c.quadraticCurveTo(-.5, -.25 + f, -.97, -.02 + f * 2);
	c.lineTo(-.85, .3);
	c.quadraticCurveTo(-.4, .2, -.05, .12);
	c.closePath();
	paint(c, "#e63946", "#222", .05);
	rr(c, -.5, 0, 1.05, .72, .16);
	paint(c, "#c9d2dc", "#222", .06);
	rr(c, -.42, .06, .4, .2, .08);
	paint(c, "rgba(255,255,255,0.55)");
	c.fillStyle = "#e63946";
	circ(c, .35, .5, .07);
	c.fill();
	rr(c, .48, .14, .12, .2, .04);
	paint(c, "#5a5f6a", "#222", .03);
	rr(c, -.38, -.08, .34, .1, .04);
	paint(c, "#2a2a2a");
	rr(c, -.34, -.38, .26, .34, .07);
	paint(c, "#e6b25a", "#222", .04);
	circ(c, .28, -.2, .26);
	paint(c, "#e8b878", "#222", .05);
	circ(c, .14, -.4, .09);
	paint(c, "#e8b878", "#222", .04);
	circ(c, .42, -.4, .09);
	paint(c, "#e8b878", "#222", .04);
	ell(c, .28, -.26, .26, .09);
	paint(c, "#1d4ed8", "#222", .035);
	for (const dx of [.2, .37]) {
		circ(c, dx, -.26, .05);
		c.fillStyle = "#fff";
		c.fill();
	}
	circ(c, .28, -.12, .04);
	c.fillStyle = "#ff7ab0";
	c.fill();
}
function nightRuru(c, pose, time) {
	ell(c, -.05, .05, .6, .62);
	paint(c, "#7a5a3a", "#222", .06);
	ell(c, -.02, .28, .36, .34);
	paint(c, "#e8d3ae");
	poly(c, [
		-.42,
		-.5,
		-.5,
		-.82,
		-.2,
		-.58
	]);
	paint(c, "#5a3d22", "#222", .045);
	poly(c, [
		.2,
		-.58,
		.4,
		-.82,
		.42,
		-.44
	]);
	paint(c, "#5a3d22", "#222", .045);
	for (const dx of [-.25, .22]) {
		circ(c, dx, -.22, .24);
		paint(c, "#ffe9a6", "#222", .045);
		c.fillStyle = "#7a5a3a";
		c.beginPath();
		c.arc(dx, -.22, .24, Math.PI, 0);
		c.closePath();
		c.fill();
		circ(c, dx + .04, -.15, .09);
		c.fillStyle = "#111";
		c.fill();
	}
	poly(c, [
		0,
		-.12,
		.1,
		.02,
		-.06,
		.02
	]);
	paint(c, "#ffb43a", "#222", .035);
	star(c, 0, .3, .14, 5, .45);
	paint(c, "#ffd84a", "#8a6a10", .03);
	c.save();
	c.translate(-.5, .05);
	c.rotate(wingAngle(pose, time));
	ell(c, -.12, .1, .36, .2, .3);
	paint(c, "#5a3d22", "#222", .05);
	c.restore();
}
function starKite(c, pose, time) {
	const glow = c.createRadialGradient(0, 0, 0, 0, 0, 1);
	glow.addColorStop(0, "rgba(255,240,150,0.55)");
	glow.addColorStop(1, "rgba(255,240,150,0)");
	c.fillStyle = glow;
	circ(c, 0, 0, 1);
	c.fill();
	const f = Math.sin(time * 6) * .08;
	c.beginPath();
	c.moveTo(-.3, .15);
	c.quadraticCurveTo(-.65, .3 + f, -.95, .1 + f * 2);
	c.lineWidth = .05;
	c.strokeStyle = "#ffe58a";
	c.stroke();
	for (const [x, y] of [[-.6, .25 + f], [-.9, .1 + f * 2]]) {
		star(c, x, y, .1, 4, .4);
		paint(c, "#fff6b0");
	}
	poly(c, [
		.6,
		0,
		0,
		-.45,
		-.5,
		0,
		0,
		.55
	]);
	paint(c, "#ffd84a", "#8a6a10", .06);
	poly(c, [
		0,
		-.45,
		-.5,
		0,
		0,
		0
	]);
	paint(c, "#fff0a0");
	poly(c, [
		.6,
		0,
		.78,
		.06,
		.6,
		.12
	]);
	paint(c, "#ff9f1c", "#222", .03);
	circ(c, .28, -.05, .09);
	paint(c, "#fff", "#222", .03);
	circ(c, .31, -.05, .04);
	c.fillStyle = "#111";
	c.fill();
	c.save();
	c.translate(-.05, -.1);
	c.rotate(wingAngle(pose, time) * .8);
	poly(c, [
		0,
		0,
		-.2,
		-.5,
		.25,
		-.2
	]);
	paint(c, "#ffc53d", "#8a6a10", .04);
	c.restore();
}
function bunnyCopter(c, pose, time) {
	const spin = time * 14;
	ell(c, 0, .2, .5, .5);
	paint(c, "#fff4f8", "#222", .06);
	ell(c, .05, .38, .28, .26);
	paint(c, "#ffd1e8");
	circ(c, .1, -.22, .32);
	paint(c, "#fff4f8", "#222", .06);
	c.save();
	c.translate(.1, -.5);
	for (const dir of [-1, 1]) {
		c.save();
		c.rotate(Math.sin(spin) * .4 * dir + dir * 1.15);
		ell(c, 0, -.34, .12, .38);
		paint(c, "#fff4f8", "#222", .05);
		ell(c, 0, -.34, .06, .28);
		paint(c, "#ffb3d9");
		c.restore();
	}
	c.restore();
	for (const dx of [0, .22]) {
		circ(c, dx, -.25, .08);
		c.fillStyle = "#111";
		c.fill();
	}
	circ(c, .12, -.14, .06);
	c.fillStyle = "#ff7ab0";
	c.fill();
	ell(c, -.5, .3, .14, .14);
	paint(c, "#fff", "#222", .04);
}
function eggPod(c, pose, time) {
	c.save();
	c.translate(-.45, .1);
	c.rotate(wingAngle(pose, time));
	ell(c, -.1, .05, .3, .16, .3);
	paint(c, "#fff4b0", "#222", .045);
	c.restore();
	ell(c, .05, .12, .52, .66);
	paint(c, "#ffc53d", "#7a4a00", .06);
	c.beginPath();
	c.moveTo(-.47, .1);
	for (let i = 0; i <= 6; i++) c.lineTo(-.47 + i * .17, .1 + (i % 2 ? .1 : -.04));
	c.lineWidth = .05;
	c.strokeStyle = "#fff4b0";
	c.stroke();
	ell(c, -.1, -.08, .1, .2, .5);
	c.fillStyle = "rgba(255,255,255,0.5)";
	c.fill();
	circ(c, .05, -.5, .26);
	paint(c, "#ffe45e", "#222", .05);
	poly(c, [
		.28,
		-.5,
		.46,
		-.45,
		.28,
		-.4
	]);
	paint(c, "#ff9f1c", "#222", .03);
	for (const dx of [-.05, .14]) {
		circ(c, dx, -.56, .06);
		c.fillStyle = "#111";
		c.fill();
	}
	poly(c, [
		-.35,
		-.3,
		-.2,
		-.42,
		-.08,
		-.28,
		.06,
		-.4,
		.2,
		-.28,
		.34,
		-.4,
		.42,
		-.22,
		.4,
		-.1,
		-.35,
		-.1
	]);
	paint(c, "#ffc53d", "#7a4a00", .05);
}
function littleGrumble(c, pose, time) {
	const puffs = [
		[
			-.5,
			.1,
			.38
		],
		[
			-.15,
			-.28,
			.45
		],
		[
			.3,
			-.2,
			.42
		],
		[
			.55,
			.12,
			.34
		],
		[
			.05,
			.12,
			.5
		]
	];
	for (const [x, y, r] of puffs) {
		circ(c, x, y, r);
		c.lineWidth = .09;
		c.strokeStyle = "#1d2236";
		c.stroke();
	}
	for (const [x, y, r] of puffs) {
		circ(c, x, y, r);
		c.fillStyle = "#7d879f";
		c.fill();
	}
	for (const dx of [-.2, .28]) {
		circ(c, dx, 0, .16);
		paint(c, "#fff", "#1d2236", .04);
		circ(c, dx + .04, .02, .07);
		c.fillStyle = "#111";
		c.fill();
		c.beginPath();
		c.moveTo(dx - Math.sign(dx - .04) * .2, -.26);
		c.lineTo(dx + Math.sign(dx - .04) * .2, -.14);
		c.lineWidth = .1;
		c.strokeStyle = "#2b2b2b";
		c.stroke();
	}
	c.beginPath();
	c.moveTo(-.15, .32);
	c.quadraticCurveTo(.05, .2, .25, .32);
	c.lineWidth = .05;
	c.strokeStyle = "#1d2236";
	c.stroke();
	c.strokeStyle = "rgba(150,200,255,0.9)";
	c.lineWidth = .05;
	for (let i = 0; i < 3; i++) {
		const f = (time * 1.6 + i / 3) % 1;
		c.beginPath();
		c.moveTo(-.2 + i * .3, .55 + f * .3);
		c.lineTo(-.23 + i * .3, .68 + f * .3);
		c.stroke();
	}
}
function roboCrow(c, pose, time) {
	poly(c, [
		-.5,
		.15,
		-.5 - (.2 + Math.abs(Math.sin(time * 18)) * .18) * 1.6,
		.3,
		-.5,
		.45
	]);
	paint(c, "#ff9f1c", "#7a3a00", .03);
	rr(c, -.62, -.1, .3, .6, .08);
	paint(c, "#5a6475", "#222", .05);
	ell(c, 0, .2, .55, .45);
	paint(c, "#7b8aa3", "#222", .06);
	ell(c, .05, .32, .3, .22);
	paint(c, "#a9b6cc");
	circ(c, .28, -.3, .3);
	paint(c, "#7b8aa3", "#222", .06);
	poly(c, [
		.5,
		-.36,
		.85,
		-.25,
		.5,
		-.15
	]);
	paint(c, "#ffb43a", "#222", .04);
	circ(c, .34, -.36, .12);
	paint(c, "#fff", "#222", .035);
	circ(c, .36, -.36, .06);
	c.fillStyle = "#ff2b4a";
	c.fill();
	c.beginPath();
	c.moveTo(.28, -.6);
	c.lineTo(.22, -.78);
	c.lineWidth = .04;
	c.strokeStyle = "#222";
	c.stroke();
	circ(c, .22, -.8, .05);
	c.fillStyle = "#ff2b4a";
	c.fill();
	c.save();
	c.translate(-.1, .05);
	c.rotate(wingAngle(pose, time));
	rr(c, -.5, -.06, .55, .2, .06);
	paint(c, "#4a5568", "#222", .05);
	c.restore();
}
function inky(c, pose, time) {
	const w = Math.sin(time * 5) * .04;
	c.beginPath();
	for (let i = 0; i <= 24; i++) {
		const a = i / 24 * TAU;
		const r = .62 + Math.sin(a * 3 + time * 3) * .06 + w;
		const x = Math.cos(a) * r;
		const y = Math.sin(a) * r * .85 + .05;
		if (i === 0) c.moveTo(x, y);
		else c.lineTo(x, y);
	}
	c.closePath();
	paint(c, "#2a1f5a", "#0d0a24", .06);
	c.beginPath();
	c.moveTo(.1, .62);
	c.quadraticCurveTo(.14, .92, .18, .95);
	c.quadraticCurveTo(.24, .9, .2, .62);
	c.fillStyle = "#2a1f5a";
	c.fill();
	ell(c, -.3, -.25, .1, .06, -.5);
	c.fillStyle = "rgba(255,255,255,0.35)";
	c.fill();
	for (const [dx, r, px] of [[
		-.2,
		.2,
		.05
	], [
		.22,
		.24,
		-.04
	]]) {
		circ(c, dx, -.1, r);
		paint(c, "#fff", "#0d0a24", .04);
		circ(c, dx + px + Math.sin(time * 4 + dx) * .03, -.06, r * .45);
		c.fillStyle = "#111";
		c.fill();
	}
	c.beginPath();
	c.moveTo(-.25, .22);
	c.quadraticCurveTo(0, .5, .3, .2);
	c.quadraticCurveTo(0, .3, -.25, .22);
	paint(c, "#fff", "#0d0a24", .035);
}
function baronBalloon(c, pose, time) {
	const sway = Math.sin(time * 3) * .04;
	c.beginPath();
	c.moveTo(-.15, .4);
	c.lineTo(-.2, .62);
	c.moveTo(.15, .4);
	c.lineTo(.2, .62);
	c.lineWidth = .035;
	c.strokeStyle = "#5a3a1a";
	c.stroke();
	rr(c, -.26, .6 + sway, .52, .32, .06);
	paint(c, "#a56b32", "#3a2208", .05);
	ell(c, 0, -.1, .62, .62);
	paint(c, "#e63946", "#222", .06);
	c.save();
	ell(c, 0, -.1, .62, .62);
	c.clip();
	const cols = [
		"#ffd23f",
		"#1d8fe0",
		"#ffd23f",
		"#1d8fe0"
	];
	for (let i = 0; i < 4; i++) {
		c.fillStyle = cols[i];
		c.fillRect(-.62 + i * .31, i % 2 * .3 - .5, .15, .4);
	}
	c.restore();
	ell(c, 0, -.1, .62, .62);
	c.lineWidth = .06;
	c.strokeStyle = "#222";
	c.stroke();
	for (const dx of [-.2, .2]) {
		circ(c, dx, -.2, .1);
		paint(c, "#fff", "#222", .035);
		circ(c, dx + .02, -.19, .045);
		c.fillStyle = "#111";
		c.fill();
	}
	c.beginPath();
	c.moveTo(0, 0);
	c.bezierCurveTo(-.15, -.08, -.4, -.04, -.46, .1);
	c.bezierCurveTo(-.3, .05, -.15, .1, 0, .06);
	c.bezierCurveTo(.15, .1, .3, .05, .46, .1);
	c.bezierCurveTo(.4, -.04, .15, -.08, 0, 0);
	paint(c, "#3a2208", "#111", .02);
}
/** The flyer itself (painted or stand-in), centred on the origin and fitting a square `size` wide. */
function flyerSprite(c, flyerId, size, pose, time) {
	const u = size / 2;
	const img = picture(flyerArt(flyerId, pose));
	if (img) {
		c.drawImage(img, -u, -u, size, size);
		return;
	}
	c.save();
	c.scale(u, u);
	switch (flyerId) {
		case "puppy-plane":
			puppyPlane(c, pose, time);
			break;
		case "rocket-carrot":
			rocketCarrot(c, pose, time);
			break;
		case "bathtub-boat":
			bathtub(c, pose, time);
			break;
		case "mousetrap-glider":
			mouseTrap(c, pose, time);
			break;
		case "donut-cruiser":
			donutCruiser(c, pose, time);
			break;
		case "mini-van":
			miniVan(c, pose, time);
			break;
		case "toilet-rocket":
			toiletRocket(c, pose, time);
			break;
		case "lava-lizard":
			lavaLizard(c, pose, time);
			break;
		case "jet-bot":
			jetBot(c, pose, time);
			break;
		case "saucer-kid":
			saucerKid(c, pose, time);
			break;
		case "rainbow":
			fantail(c, true, pose, time);
			break;
		case "silver-screen":
			fantail(c, false, pose, time, true);
			break;
		case "tin-copter":
			tinCopter(c, pose, time);
			break;
		case "paper-kite":
			paperKite(c, pose, time);
			break;
		case "gummy-balloon":
			gummyBalloon(c, pose, time);
			break;
		case "lantern-owl":
			lanternOwl(c, pose, time);
			break;
		case "hero-pigeon":
			heroPigeon(c, pose, time);
			break;
		case "unicycle-bird":
			unicycleBird(c, pose, time);
			break;
		case "leaf-glider":
			leafGlider(c, pose, time);
			break;
		case "pixel-dragon":
			pixelDragon(c, pose, time);
			break;
		case "brick-biplane":
			brickBiplane(c, pose, time);
			break;
		case "super-toaster":
			superToaster(c, pose, time);
			break;
		case "century-lark":
			ladderLark(c, pose, time);
			break;
		case "night-ruru":
			nightRuru(c, pose, time);
			break;
		case "star-kite":
			starKite(c, pose, time);
			break;
		case "bunny-copter":
			bunnyCopter(c, pose, time);
			break;
		case "egg-pod":
			eggPod(c, pose, time);
			break;
		case "little-grumble":
			littleGrumble(c, pose, time);
			break;
		case "robo-crow":
			roboCrow(c, pose, time);
			break;
		case "inky":
			inky(c, pose, time);
			break;
		case "baron-balloon":
			baronBalloon(c, pose, time);
			break;
		default: fantail(c, false, pose, time);
	}
	c.restore();
}
/**
* Draws with a colour tint over the flyer's own shape (a see-through copy is drawn, then the colour is laid over only where
* it was drawn). False if there is no canvas to do it on (the flyer is then drawn plain).
*/
var tintCanvases = /* @__PURE__ */ new Map();
function tinted(c, hex, size, draw) {
	if (typeof document === "undefined") return false;
	const scale = typeof c.getTransform === "function" ? Math.max(1, Math.hypot(c.getTransform().a, c.getTransform().b)) : 1;
	const side = Math.max(8, Math.ceil(size * 1.7 * scale));
	let off = tintCanvases.get(side);
	if (!off) {
		off = document.createElement("canvas");
		off.width = side;
		off.height = side;
		tintCanvases.set(side, off);
	}
	const o = off.getContext("2d");
	if (!o) return false;
	o.setTransform(1, 0, 0, 1, 0, 0);
	o.clearRect(0, 0, side, side);
	o.save();
	o.translate(side / 2, side / 2);
	o.scale(scale, scale);
	o.lineJoin = "round";
	o.lineCap = "round";
	draw(o);
	o.restore();
	o.globalCompositeOperation = "source-atop";
	o.globalAlpha = .5;
	o.fillStyle = hex;
	o.fillRect(0, 0, side, side);
	o.globalAlpha = 1;
	o.globalCompositeOperation = "source-over";
	c.drawImage(off, -side / 2 / scale, -side / 2 / scale, side / scale, side / scale);
	return true;
}
/** A Workshop hat on top of the head (painted, or its emoji until it is painted). */
function drawHat(c, id, u) {
	const x = u * .2;
	const y = -u * .82;
	const img = picture(hatArt(id));
	if (img) return blit(c, img, x, y, u * .95);
	const emoji = HATS.find((h) => h.id === id)?.emoji;
	if (emoji) emojiAt(c, emoji, x, y, u * .8);
}
/** A Workshop sticker, small on the body. */
function drawSticker(c, id, u) {
	const x = -u * .12;
	const y = u * .3;
	const img = picture(stickerArt(id));
	if (img) return blit(c, img, x, y, u * .55);
	const emoji = STICKERS.find((h) => h.id === id)?.emoji;
	if (emoji) emojiAt(c, emoji, x, y, u * .45);
}
function emojiAt(c, emoji, x, y, size) {
	c.save();
	c.font = `${Math.max(8, Math.round(size))}px sans-serif`;
	c.textAlign = "center";
	c.textBaseline = "middle";
	c.fillStyle = "#000";
	c.fillText(emoji, x, y);
	c.restore();
}
/**
* Draws one flyer centred on (x, y), fitting a square `size` wide (the hit box). Facing right. Tilt the context before calling.
* Pose and time make it flap; `shiny` adds a gold edge and sparkles. A painted picture (art/art.ts) replaces the stand-in.
*/
function drawFlyer(c, flyerId, x, y, size, pose, shiny, time, look) {
	c.save();
	c.translate(x, y);
	c.lineJoin = "round";
	c.lineCap = "round";
	const u = size / 2;
	if (shiny) {
		c.beginPath();
		c.arc(0, 0, u * 1.15, 0, TAU);
		c.fillStyle = "rgba(255,214,64,0.28)";
		c.fill();
		c.lineWidth = Math.max(2, u * .12);
		c.strokeStyle = "#ffd23f";
		c.stroke();
	}
	const tint = look?.colour ? COLOURS.find((k) => k.id === look.colour)?.hex : void 0;
	if (!tint || !tinted(c, tint, size, (cc) => flyerSprite(cc, flyerId, size, pose, time))) flyerSprite(c, flyerId, size, pose, time);
	if (look?.sticker) drawSticker(c, look.sticker, u);
	if (look?.hat) drawHat(c, look.hat, u);
	const ring = pose === "dizzy" ? picture(extraArt("bump-stars")) : null;
	if (ring) {
		c.save();
		c.translate(0, -u * .95);
		c.rotate(time * 1.5);
		c.drawImage(ring, -u * .8, -u * .8, u * 1.6, u * 1.6);
		c.restore();
	} else if (pose === "dizzy") {
		c.fillStyle = "#ffd23f";
		for (let i = 0; i < 3; i++) {
			const a = time * 6 + i * TAU / 3;
			star(c, Math.cos(a) * u * .7, -u * 1 + Math.sin(a) * u * .18, u * .2, 5, .5);
			c.fill();
		}
	}
	if (shiny) {
		c.fillStyle = "#fff6b0";
		for (let i = 0; i < 3; i++) {
			const k = (time * 1.2 + i / 3) % 1;
			const a = i * 2.1 + .5;
			star(c, Math.cos(a) * u * 1.1, Math.sin(a) * u * 1.1, u * .3 * Math.sin(k * Math.PI), 4, .3);
			c.fill();
		}
	}
	c.restore();
}
/** Adds and ages the particles behind the flyer. `moving` is false while the bird hovers. */
function stepTrail(list, birdX, birdY, dt, moving) {
	for (let i = list.length - 1; i >= 0; i--) {
		const q = list[i];
		q.age += dt;
		q.x += q.vx * dt;
		q.y += q.vy * dt;
		if (q.age >= q.life) list.splice(i, 1);
	}
	if (moving && list.length < 40) {
		const last = list[list.length - 1];
		if (!last || last.age > .07 || Math.abs(last.x - birdX) > .35) list.push({
			x: birdX - .35,
			y: birdY + (Math.random() - .5) * .3,
			vx: -.4,
			vy: (Math.random() - .5) * .8,
			age: 0,
			life: .9 + Math.random() * .4,
			k: Math.random()
		});
	}
}
function drawParticle(c, id, x, y, r, k, time) {
	c.save();
	c.translate(x, y);
	c.lineJoin = "round";
	c.rotate(k * 6 + time * (k > .5 ? 1 : -1));
	switch (id) {
		case "flowers":
			for (let i = 0; i < 5; i++) {
				ell(c, Math.cos(i * TAU / 5) * r * .5, Math.sin(i * TAU / 5) * r * .5, r * .4, r * .25, i * TAU / 5);
				c.fillStyle = k > .5 ? "#ff7fc8" : "#ffffff";
				c.fill();
			}
			circ(c, 0, 0, r * .25);
			paint(c, "#ffd23f");
			break;
		case "cookies":
			circ(c, 0, 0, r * .9);
			paint(c, "#c98a4b", "#7a4a1c", 1.5);
			c.fillStyle = "#4a2a14";
			for (const [a, b] of [
				[-.3, -.2],
				[.3, .1],
				[-.1, .4],
				[.2, -.4]
			]) c.fillRect(a * r, b * r, r * .22, r * .22);
			break;
		case "donut-crumbs":
			poly(c, [
				-r * .5,
				-r * .2,
				r * .1,
				-r * .5,
				r * .5,
				r * .1,
				-r * .1,
				r * .4
			]);
			paint(c, k > .5 ? "#ff8fb8" : "#e9c28f");
			c.fillStyle = [
				"#5ec8ff",
				"#ffe45e",
				"#7be37b"
			][Math.floor(k * 3)];
			c.fillRect(r * .2, -r * .7, r * .5, r * .18);
			break;
		case "pineapples":
			ell(c, 0, r * .15, r * .5, r * .65);
			paint(c, "#ffd23f", "#a8741a", 1.5);
			c.strokeStyle = "#d99a1a";
			c.lineWidth = 1;
			c.beginPath();
			c.moveTo(-r * .4, -r * .2);
			c.lineTo(r * .4, r * .6);
			c.moveTo(r * .4, -r * .2);
			c.lineTo(-r * .4, r * .6);
			c.stroke();
			poly(c, [
				-r * .3,
				-r * .4,
				0,
				-r * 1,
				r * .3,
				-r * .4
			]);
			paint(c, "#3fae49");
			break;
		case "cheese":
			poly(c, [
				-r * .7,
				r * .4,
				r * .7,
				r * .4,
				r * .7,
				-r * .1,
				-r * .7,
				-r * .5
			]);
			paint(c, "#F2C744", "#a8801a", 1.5);
			c.fillStyle = "#d9a82a";
			circ(c, -r * .2, 0, r * .14);
			c.fill();
			circ(c, r * .3, r * .15, r * .1);
			c.fill();
			break;
		case "mouse-tail":
			c.strokeStyle = "#ff9fb0";
			c.lineWidth = Math.max(2, r * .3);
			c.lineCap = "round";
			c.beginPath();
			c.moveTo(-r, 0);
			c.quadraticCurveTo(-r * .4, -r * .8, 0, 0);
			c.quadraticCurveTo(r * .4, r * .8, r, 0);
			c.stroke();
			break;
		case "film-strip":
			rr(c, -r * .5, -r * .8, r, r * 1.6, r * .08);
			paint(c, "#1a1a1a", "#555", 1);
			c.fillStyle = "#f4f4f4";
			for (let i = 0; i < 4; i++) {
				c.fillRect(-r * .42, -r * .7 + i * r * .4, r * .14, r * .2);
				c.fillRect(r * .28, -r * .7 + i * r * .4, r * .14, r * .2);
			}
			c.fillStyle = k > .5 ? "#9a9a9a" : "#dcdcdc";
			c.fillRect(-r * .22, -r * .6, r * .44, r * 1.2);
			break;
		case "ink-splats":
			circ(c, 0, 0, r * .55);
			c.fillStyle = k > .5 ? "#16162a" : "#0b0b0b";
			c.fill();
			for (let i = 0; i < 5; i++) {
				circ(c, Math.cos(i * 1.3 + k * 6) * r * .8, Math.sin(i * 1.3 + k * 6) * r * .8, r * (.12 + .06 * ((i + 1) % 3)));
				c.fill();
			}
			break;
		case "pow-stars":
			star(c, 0, 0, r * 1, 9, .55);
			paint(c, "#ffe14d", "#e63946", 2);
			star(c, 0, 0, r * .45, 5, .5);
			paint(c, "#ffffff");
			break;
		case "pixel-blocks": {
			c.rotate(-(k * 6 + time * (k > .5 ? 1 : -1)));
			const q = r * .5;
			c.fillStyle = [
				"#4ec04a",
				"#3d9bff",
				"#ffd23f",
				"#e63946"
			][Math.floor(k * 4) % 4];
			c.fillRect(-q, -q, q * 2, q * 2);
			c.fillStyle = "rgba(255,255,255,0.5)";
			c.fillRect(-q, -q, q * .8, q * .8);
			c.strokeStyle = "#10204a";
			c.lineWidth = 1.5;
			c.strokeRect(-q, -q, q * 2, q * 2);
			break;
		}
		case "sprinkles":
			for (let i = 0; i < 4; i++) {
				c.save();
				c.rotate(i * 1.7 + k * 3);
				rr(c, r * (.1 + .2 * i) - r * .35, r * (i % 2 ? .25 : -.3), r * .7, r * .2, r * .1);
				c.fillStyle = [
					"#ff7ab8",
					"#5ec8ff",
					"#ffe45e",
					"#8ee6c0"
				][(i + Math.floor(k * 4)) % 4];
				c.fill();
				c.restore();
			}
			break;
		case "star-dust":
			star(c, 0, 0, r * .9, 4, .35);
			paint(c, k > .5 ? "#fff6b0" : "#ffffff", "#e8c040", 1);
			circ(c, r * .5, -r * .4, r * .18);
			paint(c, "rgba(255,255,255,0.8)");
			break;
		case "jelly-beans":
			ell(c, 0, 0, r * .8, r * .5, k * 3);
			paint(c, [
				"#ff7ab8",
				"#ffe45e",
				"#8ee6c0",
				"#5ec8ff",
				"#ff9f4a"
			][Math.floor(k * 5) % 5], "rgba(0,0,0,0.25)", 1);
			ell(c, -r * .2, -r * .15, r * .2, r * .1, k * 3);
			paint(c, "rgba(255,255,255,0.55)");
			break;
		case "thunder-bolts":
			poly(c, [
				r * .3,
				-r,
				-r * .5,
				r * .1,
				-r * .05,
				r * .1,
				-r * .3,
				r,
				r * .55,
				-r * .2,
				r * .1,
				-r * .2
			]);
			paint(c, k > .5 ? "#ffe14d" : "#fff6b0", "#7a5410", 1.5);
			break;
		case "century-trail": {
			const hue = Math.floor((k * 360 + time * 60) % 360);
			poly(c, [
				-r * .9,
				-r * .25,
				r * .9,
				-r * .25,
				r * .9,
				r * .25,
				-r * .9,
				r * .25
			]);
			paint(c, `hsl(${hue} 90% 58%)`, "#fff", 1.5);
			break;
		}
		default:
			star(c, 0, 0, r * .9, 5, .45);
			paint(c, `hsl(${Math.floor((k * 360 + time * 120) % 360)} 95% 60%)`, "#fff", 1);
	}
	c.restore();
}
/** The trail behind the flyer: small pictures that drift back and fade. A painted picture (art/art.ts) is used when there is one. */
function drawTrail(c, id, parts, toX, toY, s, time) {
	const img = picture(trailArt(id));
	for (const q of parts) {
		const f = q.age / q.life;
		c.globalAlpha = Math.max(0, 1 - f);
		const r = s * .2 * (1 - f * .4);
		if (img) c.drawImage(img, toX(q.x) - r, toY(q.y) - r, r * 2, r * 2);
		else drawParticle(c, id, toX(q.x), toY(q.y), r, q.k, time);
	}
	c.globalAlpha = 1;
}
/** A few trail pieces in a row, for the Hangar. */
function drawTrailSwatch(c, id, w, h, time) {
	const img = picture(trailArt(id));
	for (let i = 0; i < 4; i++) {
		const r = h * (.2 - i * .025);
		const x = w * (.85 - i * .22);
		const y = h / 2 + Math.sin(i * 1.7 + time) * h * .12;
		c.globalAlpha = 1 - i * .2;
		if (img) c.drawImage(img, x - r, y - r, r * 2, r * 2);
		else drawParticle(c, id, x, y, r, i * .37 % 1, time);
	}
	c.globalAlpha = 1;
}
//#endregion
export { makeView as a, COLOURS as c, hatsUnlocked as d, stickersUnlocked as f, stepRun as g, presentsGot as h, drawTrailSwatch as i, HATS as l, newRun as m, drawFlyer as n, stepTrail as o, encodeFlaps as p, drawScene as r, screenArt as s, TOP_PAD as t, STICKERS as u };

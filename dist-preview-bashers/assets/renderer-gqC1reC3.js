import { F as copyLand, I as dropArcher, M as addDirt, P as carve, X as WORLD_WIND_MAX, k as shieldKind } from "./speed-B16ILRMR.js";
import { C as outBack, E as rr, S as mk, T as rng, _ as ctx2d, a as paintFar, b as hash2, c as ARROW_STYLES, d as arrowShape, f as drawFigure, g as clamp, h as TAU, i as makeSky, l as arrowLength, m as OL, n as cloudSprite, o as paintMid, p as FONT_DISPLAY, r as makeOverlay, s as tumbleSprite, t as WORLDS, u as arrowLook, v as drawStar, w as rgba, x as lerp, y as ease } from "./ArcheryPlay-XyjWUQgP.js";
//#region src/games/archery/art/fx.ts
/**
* Bursts, sparkles, stars, dust, rock chunks and cartoon words (no blood, ever: James, 21 Oct 2026).
* Everything is in field px and moves on the view's fixed steps; drawing blends between steps.
* At most `max` particles live at once (300 at full quality).
*/
var rand = (a, b) => a + Math.random() * (b - a);
var Fx = class {
	parts = [];
	texts = [];
	max = 300;
	/** Gentle mode (reduced motion): fewer, shorter, slower bits. */
	gentle = false;
	add(p) {
		if (this.parts.length >= this.max) this.parts.shift();
		this.parts.push({
			px: p.x,
			py: p.y,
			vx: 0,
			vy: 0,
			life: 1,
			age: 0,
			size: 4,
			rot: 0,
			vr: 0,
			g: 0,
			drag: 0,
			c: "#fff",
			c2: "#fff",
			...p
		});
	}
	count(n) {
		const m = this.gentle ? n * .45 : n;
		return Math.max(1, Math.round(this.max < 200 ? m * .5 : m));
	}
	/** A blast: dust puffs, rock chunks, sparks and a white ring, sized by the blast's radius (px). */
	burst(x, y, radius, dust, chunkColours, stars) {
		const sc = clamp(radius / 30, .35, 2.6);
		const sp = this.gentle ? .55 : 1;
		for (let i = 0; i < this.count(9 * sc + 3); i++) this.add({
			k: "puff",
			x: x + rand(-8, 8) * sc,
			y: y - rand(0, 7),
			vx: rand(-100, 100) * sc * sp,
			vy: rand(-140, -25) * sc * sp,
			life: rand(.7, 1.15),
			size: rand(9, 17) * sc,
			c: dust[0],
			c2: dust[1],
			drag: 3.2
		});
		for (let i = 0; i < this.count(12 * sc + 2); i++) this.add({
			k: "chunk",
			x,
			y: y - 3,
			vx: rand(-180, 180) * sp,
			vy: rand(-310, -95) * sp,
			life: rand(.7, 1.15),
			size: rand(1.8, 4.2) * Math.sqrt(sc),
			rot: rand(0, 6),
			vr: rand(-10, 10),
			g: 720,
			c: chunkColours[i % chunkColours.length]
		});
		for (let i = 0; i < this.count(6 * sc); i++) {
			const a = rand(0, TAU), s = rand(80, 200) * sp;
			this.add({
				k: "spark",
				x,
				y,
				vx: Math.cos(a) * s,
				vy: Math.sin(a) * s,
				life: rand(.25, .5),
				size: rand(2.5, 5),
				c: "#fff2a8",
				drag: 2.3
			});
		}
		if (stars) for (let i = 0; i < this.count(5 * sc + 2); i++) this.add({
			k: "star",
			x,
			y: y - 6,
			vx: rand(-200, 200) * sp,
			vy: rand(-330, -130) * sp,
			life: rand(.8, 1.2),
			size: rand(4, 7.5) * Math.sqrt(sc),
			rot: rand(0, 6),
			vr: rand(-8, 8),
			g: 570
		});
		this.add({
			k: "ring",
			x,
			y: y - 3,
			life: this.gentle ? .35 : .45,
			size: radius * 1.25 + 8
		});
	}
	/** A few sparkles (ice ping, shield, pop). */
	sparkles(x, y, n, colour, speed = 1) {
		for (let i = 0; i < this.count(n); i++) {
			const a = rand(0, TAU), s = rand(70, 190) * speed * (this.gentle ? .5 : 1);
			this.add({
				k: "spark",
				x,
				y,
				vx: Math.cos(a) * s,
				vy: Math.sin(a) * s,
				life: rand(.35, .7),
				size: rand(2.5, 5),
				c: colour,
				drag: 2.3
			});
		}
	}
	/** Small dust puffs where an archer lands. */
	landingDust(x, y, dust, n = 5) {
		for (let i = 0; i < this.count(n); i++) {
			const s = i % 2 ? 1 : -1;
			this.add({
				k: "puff",
				x: x + s * rand(2, 8),
				y: y - 1,
				vx: s * rand(30, 80),
				vy: rand(-40, -10),
				life: rand(.45, .7),
				size: rand(4, 7),
				c: dust[0],
				c2: dust[1],
				drag: 4
			});
		}
	}
	/** The cartoon "poof" when an archer pops: stars, white puffs and a big ring. */
	poof(x, y) {
		for (let i = 0; i < this.count(22); i++) {
			const a = rand(0, TAU), s = rand(90, 300) * (this.gentle ? .5 : 1);
			this.add({
				k: "star",
				x,
				y,
				vx: Math.cos(a) * s,
				vy: Math.sin(a) * s - 120,
				life: rand(.9, 1.4),
				size: rand(4.5, 8.5),
				rot: rand(0, 6),
				vr: rand(-8, 8),
				g: 420
			});
		}
		for (let i = 0; i < this.count(12); i++) this.add({
			k: "puff",
			x: x + rand(-18, 18),
			y: y + rand(-18, 18),
			vx: rand(-70, 70),
			vy: rand(-70, 25),
			life: rand(.7, 1.1),
			size: rand(13, 24),
			c: "#ffffff",
			c2: "#ffd6ec",
			drag: 3
		});
		this.add({
			k: "ring",
			x,
			y,
			life: .55,
			size: 66
		});
	}
	/** Celebration confetti. */
	confetti(x, y, n) {
		const cols = [
			"#ffd23f",
			"#ff4fa3",
			"#36c2e0",
			"#5fd35a",
			"#ff7a1f",
			"#ffffff"
		];
		for (let i = 0; i < this.count(n); i++) this.add({
			k: "confetti",
			x: x + rand(-10, 10),
			y,
			vx: rand(-110, 110),
			vy: rand(-300, -160) * (this.gentle ? .6 : 1),
			life: rand(1.2, 1.8),
			size: rand(2, 3.4),
			rot: rand(0, 6),
			vr: rand(-12, 12),
			g: 380,
			drag: 1.2,
			c: cols[i % cols.length]
		});
	}
	say(s, x, y, size, style = "word") {
		this.texts.push({
			s,
			x: clamp(x, 70, 890),
			y: clamp(y, 40, 520),
			age: 0,
			life: style === "damage" ? 1.35 : this.gentle ? .9 : 1.2,
			size,
			style
		});
	}
	step(dt) {
		const P = this.parts;
		let w = 0;
		for (let i = 0; i < P.length; i++) {
			const p = P[i];
			p.age += dt;
			if (p.age >= p.life) continue;
			p.px = p.x;
			p.py = p.y;
			if (p.drag) {
				const d = Math.exp(-p.drag * dt);
				p.vx *= d;
				p.vy *= d;
			}
			if (p.k === "puff") p.vy -= 14 * dt;
			p.vy += p.g * dt;
			p.x += p.vx * dt;
			p.y += p.vy * dt;
			p.rot += p.vr * dt;
			P[w++] = p;
		}
		P.length = w;
		const T = this.texts;
		w = 0;
		for (let i = 0; i < T.length; i++) {
			T[i].age += dt;
			if (T[i].age < T[i].life) T[w++] = T[i];
		}
		T.length = w;
	}
	clear() {
		this.parts.length = 0;
		this.texts.length = 0;
	}
	draw(g, alpha, minText) {
		for (const p of this.parts) {
			const k = Math.min(1, p.age / p.life);
			const x = p.px + (p.x - p.px) * alpha, y = p.py + (p.y - p.py) * alpha;
			switch (p.k) {
				case "puff": {
					const rad = p.size * (.5 + .9 * (1 - (1 - k) * (1 - k)));
					g.globalAlpha = Math.pow(1 - k, 1.4);
					g.fillStyle = p.c2;
					g.beginPath();
					g.arc(x + rad * .08, y + rad * .15, rad, 0, TAU);
					g.fill();
					g.fillStyle = p.c;
					g.beginPath();
					g.arc(x, y, rad * .9, 0, TAU);
					g.fill();
					g.fillStyle = "rgba(255,255,255,.4)";
					g.beginPath();
					g.arc(x - rad * .3, y - rad * .3, rad * .34, 0, TAU);
					g.fill();
					break;
				}
				case "star":
					drawStar(g, x, y, p.size, p.rot, k > .7 ? (1 - k) / .3 : 1);
					break;
				case "chunk":
					g.save();
					g.translate(x, y);
					g.rotate(p.rot);
					g.globalAlpha = k > .75 ? (1 - k) / .25 : 1;
					g.fillStyle = p.c;
					g.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
					g.lineWidth = .7;
					g.strokeStyle = OL;
					g.strokeRect(-p.size / 2, -p.size / 2, p.size, p.size);
					g.restore();
					break;
				case "ring":
					g.globalAlpha = 1 - k;
					g.lineWidth = 4 * (1 - k) + .6;
					g.strokeStyle = "#ffffff";
					g.beginPath();
					g.arc(x, y, p.size * (.3 + k * .8), 0, TAU);
					g.stroke();
					break;
				case "spark":
					g.globalAlpha = 1 - k;
					g.fillStyle = p.c;
					g.save();
					g.translate(x, y);
					g.rotate(k * 4);
					g.fillRect(-p.size / 2, -.7, p.size, 1.4);
					g.fillRect(-.7, -p.size / 2, 1.4, p.size);
					g.restore();
					break;
				case "confetti":
					g.globalAlpha = k > .8 ? (1 - k) / .2 : 1;
					g.fillStyle = p.c;
					g.save();
					g.translate(x, y);
					g.rotate(p.rot);
					g.fillRect(-p.size / 2, -p.size * .3 * Math.abs(Math.cos(p.rot * 2)), p.size, p.size * .6 * Math.abs(Math.cos(p.rot * 2)) + .3);
					g.restore();
			}
		}
		g.globalAlpha = 1;
		for (const t of this.texts) this.drawText(g, t, minText);
	}
	drawText(g, x, minSize) {
		const k = x.age / x.life;
		const pop = this.gentle ? 1 : x.age < .2 ? outBack(x.age / .2) : 1;
		const al = k > .7 ? 1 - (k - .7) / .3 : 1;
		const size = Math.max(x.size, minSize * (x.style === "word" ? 1.5 : 1));
		const rise = x.style === "damage" ? 26 : 16;
		g.save();
		g.globalAlpha = al;
		g.translate(x.x, x.y - rise * k);
		if (x.style === "word") g.rotate(-.07);
		g.scale(pop, pop);
		g.font = `900 ${size}px ${FONT_DISPLAY}`;
		g.textAlign = "center";
		g.textBaseline = "middle";
		g.lineJoin = "round";
		g.lineWidth = size * .22;
		g.strokeStyle = OL;
		g.strokeText(x.s, 0, 0);
		if (x.style === "damage") g.fillStyle = "#ff6a3d";
		else if (x.style === "small") g.fillStyle = "#ffffff";
		else {
			const tg = g.createLinearGradient(0, -size * .4, 0, size * .4);
			tg.addColorStop(0, "#fff27a");
			tg.addColorStop(1, "#ffa31a");
			g.fillStyle = tg;
		}
		g.fillText(x.s, 0, 0);
		g.restore();
	}
};
/** A little rounded badge (used for names over the archers). */
function badge(g, text, x, y, size, fill, ink) {
	g.font = `800 ${size}px ${FONT_DISPLAY}`;
	const w = g.measureText(text).width + size * .9;
	rr(g, x - w / 2, y - size * .7, w, size * 1.4, size * .5);
	g.fillStyle = fill;
	g.fill();
	g.lineWidth = Math.max(.6, size * .1);
	g.strokeStyle = OL;
	g.stroke();
	g.fillStyle = ink;
	g.textAlign = "center";
	g.textBaseline = "middle";
	g.fillText(text, x, y + size * .04);
}
//#endregion
//#region src/games/archery/art/contour.ts
/**
* Smooth outlines from the land's 3 px cells (marching squares), so the land never shows 3 px
* stair-steps. Each cell is sampled at its middle. The cells are softened a little (a 3 × 3 blur)
* before the outline is found, but every solid cell's middle always stays inside and every empty
* cell's middle outside, so the picture never hides a cell the rules still have (or shows one
* they don't): only the edge between two cells moves, to follow the slope.
*/
var GW = 322;
var GH = 182;
/**
* `inside[i]` for each cell (1 = inside). `below` > 0 treats the rows under the field as inside, and
* adds that many field px of solid ground under the field.
*/
function buildContour(inside, below = 0) {
	const solidBelow = below > 0;
	const b = new Uint8Array(GW * GH);
	for (let r = 0; r < 180; r++) {
		const row = (r + 1) * GW + 1;
		for (let c = 0; c < 320; c++) b[row + c] = inside[r * 320 + c];
	}
	if (solidBelow) for (let c = 1; c <= 320; c++) b[(GH - 1) * GW + c] = 1;
	const v = new Float32Array(GW * GH);
	const at = (c, r) => {
		if (c < 0) c = 0;
		else if (c >= GW) c = GW - 1;
		if (r < 0) r = 0;
		else if (r >= GH) r = GH - 1;
		if (c === 0 || c === GW - 1) return 0;
		return b[r * GW + c];
	};
	for (let r = 0; r < GH; r++) for (let c = 0; c < GW; c++) {
		const i = r * GW + c;
		const f = (at(c - 1, r - 1) + 2 * at(c, r - 1) + at(c + 1, r - 1) + 2 * at(c - 1, r) + 4 * at(c, r) + 2 * at(c + 1, r) + at(c - 1, r + 1) + 2 * at(c, r + 1) + at(c + 1, r + 1)) / 16;
		v[i] = b[i] ? f < .56 ? .56 : f : f > .44 ? .44 : f;
	}
	const fill = new Path2D();
	const edges = new Path2D();
	const px = [
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0
	];
	const py = [
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0
	];
	const iso = [
		false,
		false,
		false,
		false,
		false,
		false,
		false,
		false
	];
	const poly = (n) => {
		fill.moveTo(px[0], py[0]);
		for (let k = 1; k < n; k++) fill.lineTo(px[k], py[k]);
		fill.closePath();
		for (let k = 0; k < n; k++) {
			const k2 = (k + 1) % n;
			if (iso[k] && iso[k2]) {
				edges.moveTo(px[k], py[k]);
				edges.lineTo(px[k2], py[k2]);
			}
		}
	};
	for (let j = 0; j < GH - 1; j++) {
		const y0 = (j - .5) * 3, y1 = y0 + 3;
		let runStart = -1;
		for (let i = 0; i < GW - 1; i++) {
			const x0 = (i - .5) * 3, x1 = x0 + 3;
			const a = v[j * GW + i], bb = v[j * GW + i + 1], c = v[(j + 1) * GW + i + 1], d = v[(j + 1) * GW + i];
			const ia = a >= .5, ib = bb >= .5, ic = c >= .5, id = d >= .5;
			if (ia && ib && ic && id) {
				if (runStart < 0) runStart = x0;
				continue;
			}
			if (runStart >= 0) {
				fill.rect(runStart, y0, x0 - runStart, 3);
				runStart = -1;
			}
			if (!ia && !ib && !ic && !id) continue;
			const cx = [
				x0,
				x1,
				x1,
				x0
			], cy = [
				y0,
				y0,
				y1,
				y1
			], cv = [
				a,
				bb,
				c,
				d
			], ci = [
				ia,
				ib,
				ic,
				id
			];
			const interp = (k, k2, out) => {
				const t = (.5 - cv[k]) / (cv[k2] - cv[k]);
				px[out] = cx[k] + (cx[k2] - cx[k]) * t;
				py[out] = cy[k] + (cy[k2] - cy[k]) * t;
				iso[out] = true;
			};
			const corner = (k, out) => {
				px[out] = cx[k];
				py[out] = cy[k];
				iso[out] = false;
			};
			if (ia === ic && ib === id && ia !== ib && (a + bb + c + d) / 4 < .5) {
				for (const k of ia ? [0, 2] : [1, 3]) {
					corner(k, 0);
					interp(k, (k + 1) % 4, 1);
					interp((k + 3) % 4, k, 2);
					poly(3);
				}
				continue;
			}
			let n = 0;
			for (let k = 0; k < 4; k++) {
				const k2 = (k + 1) % 4;
				if (ci[k]) corner(k, n++);
				if (ci[k] !== ci[k2]) interp(k, k2, n++);
			}
			poly(n);
		}
		if (runStart >= 0) fill.rect(runStart, y0, (GW - 1.5) * 3 - runStart, 3);
	}
	if (solidBelow) fill.rect(0, 541.5, 960, below);
	const outside = new Path2D();
	outside.rect(-5e3, -5e3, 12e3, 12e3);
	outside.addPath(fill);
	return {
		fill,
		outside,
		edges
	};
}
//#endregion
//#region src/games/archery/art/rock.ts
/**
* The textures the land is cut from, painted once per round in field px: layered, cracked, blocky
* rock (Scorched Earth's big cliffs, James 21 Oct 2026), and the Forest's pine trees and the City's
* buildings at the spots where the round put them.
*/
/** A canvas covering the field plus `below` field px under it, at `k` device px per field px. */
function fieldCanvas(k, below) {
	const c = mk(960 * k, (540 + below) * k);
	const g = ctx2d(c);
	g.setTransform(k, 0, 0, k, 0, 0);
	return {
		c,
		g
	};
}
/** Each column's first solid row (ROWS if none), from the land at the start of the round. */
function columnTops(cells, kindTest) {
	const tops = (/* @__PURE__ */ new Int16Array(320)).fill(180);
	for (let c = 0; c < 320; c++) for (let r = 0; r < 180; r++) if (kindTest(cells[r * 320 + c])) {
		tops[c] = r;
		break;
	}
	return tops;
}
function paintRock(k, below, w, world, tops, simple) {
	const { c, g } = fieldCanvas(k, below);
	const H = 540 + below;
	let minTop = 540;
	for (let i = 0; i < tops.length; i++) minTop = Math.min(minTop, tops[i] * 3);
	const topAt = (x) => tops[Math.max(0, Math.min(319, Math.floor(x / 3)))] * 3;
	const gr = g.createLinearGradient(0, minTop, 0, 600);
	gr.addColorStop(0, w.soil[0]);
	gr.addColorStop(1, w.soil[1]);
	g.fillStyle = gr;
	g.fillRect(0, 0, 960, H);
	const deep = g.createLinearGradient(0, 520, 0, 560 + below * .5);
	deep.addColorStop(0, "rgba(10,5,10,0)");
	deep.addColorStop(1, "rgba(10,5,10,.45)");
	g.fillStyle = deep;
	g.fillRect(0, 520, 960, H - 520);
	const r = rng(w.seed * 97 + 13);
	for (let i = 0; i < (simple ? 14 : 30); i++) {
		const x = r() * 960, y = minTop + r() * (600 - minTop), rad = 40 + r() * 90;
		const light = r() < .5;
		const bg = g.createRadialGradient(x, y, 0, x, y, rad);
		bg.addColorStop(0, light ? "rgba(255,235,210,.14)" : "rgba(30,10,20,.16)");
		bg.addColorStop(1, "rgba(0,0,0,0)");
		g.fillStyle = bg;
		g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
	}
	for (let y = minTop - 30; y < H;) {
		const rowH = 12 + r() * 16;
		let x = -r() * 50;
		while (x < 990) {
			const pw = 26 + r() * 52;
			const tilt = .05;
			const j = () => (r() - .5) * 7;
			const ax = x + j(), ay = y + x * tilt + j();
			const bx = x + pw + j(), by = y + (x + pw) * tilt + j();
			const cx = x + pw + j(), cy = by + rowH + j();
			const dx = x + j(), dy = ay + rowH + j();
			const p = new Path2D();
			p.moveTo(ax, ay);
			p.lineTo(ax + (bx - ax) * .4 + j(), ay + (by - ay) * .4 + j() - 1.5);
			p.lineTo(bx, by);
			p.lineTo(cx + j() * .5, (by + cy) / 2 + j());
			p.lineTo(cx, cy);
			p.lineTo((cx + dx) / 2 + j(), (cy + dy) / 2 + j() + 1.5);
			p.lineTo(dx, dy);
			p.closePath();
			const t = r();
			g.fillStyle = t < .5 ? `rgba(255,240,220,${.02 + t * .14})` : `rgba(30,12,20,${.02 + (t - .5) * .2})`;
			g.fill(p);
			g.lineWidth = 1;
			g.strokeStyle = "rgba(255,245,230,.13)";
			g.beginPath();
			g.moveTo(dx, dy);
			g.lineTo(ax, ay);
			g.lineTo(bx, by);
			g.stroke();
			g.strokeStyle = "rgba(25,10,10,.24)";
			g.beginPath();
			g.moveTo(bx, by);
			g.lineTo(cx, cy);
			g.lineTo(dx, dy);
			g.stroke();
			x += pw;
		}
		y += rowH;
	}
	const rs = rng(w.seed * 5);
	for (let y = minTop - 20, kk = 0; y < H + 30; kk++) {
		const th = 9 + rs() * 17;
		g.beginPath();
		for (let x = 0; x <= 960; x += 8) {
			const yy = y + x * .05 + 3 * Math.sin(x / 54 + kk);
			if (x) g.lineTo(x, yy);
			else g.moveTo(x, yy);
		}
		for (let x = 960; x >= 0; x -= 8) g.lineTo(x, y + th + x * .05 + 3 * Math.sin(x / 54 + kk + .5));
		g.closePath();
		g.fillStyle = kk % 3 === 0 ? "rgba(255,240,220,.12)" : kk % 3 === 1 ? "rgba(40,20,20,.13)" : "rgba(120,60,30,.08)";
		g.fill();
		g.beginPath();
		for (let x = 0; x <= 960; x += 8) {
			const yy = y + th + x * .05 + 3 * Math.sin(x / 54 + kk + .5);
			if (x) g.lineTo(x, yy);
			else g.moveTo(x, yy);
		}
		g.strokeStyle = rgba(w.strata, .35);
		g.lineWidth = 1.3;
		g.stroke();
		y += th;
	}
	g.lineCap = "round";
	g.lineJoin = "round";
	const crackCount = simple ? 24 : 40;
	for (let i = 0; i < crackCount; i++) {
		let x = rs() * 960;
		let y = topAt(x) + 14 + rs() * 260;
		const cp = [[x, y]];
		let an = Math.PI / 2 + (rs() - .5) * 1.6;
		const n = 4 + rs() * 5;
		for (let q = 0; q < n; q++) {
			an += (rs() - .5) * 1.1;
			const len = 5 + rs() * 10;
			x += Math.cos(an) * len;
			y += Math.sin(an) * len;
			cp.push([x, y]);
		}
		const br = cp[Math.min(2, cp.length - 1)];
		const bp = [[br[0], br[1]]];
		let bx = br[0], by = br[1], ba = an + (rs() < .5 ? -.9 : .9);
		for (let q = 0; q < 3; q++) {
			ba += (rs() - .5) * .8;
			bx += Math.cos(ba) * 6;
			by += Math.sin(ba) * 6;
			bp.push([bx, by]);
		}
		for (const [col, lw, o] of [[
			"rgba(255,240,220,.22)",
			.8,
			.9
		], [
			"rgba(30,15,15,.45)",
			1.1,
			0
		]]) for (const line of [cp, bp]) {
			g.beginPath();
			line.forEach(([px, py], q) => q ? g.lineTo(px + o, py + o) : g.moveTo(px + o, py + o));
			g.strokeStyle = col;
			g.lineWidth = lw;
			g.stroke();
		}
	}
	const pr = rng(w.seed * 31 + 7);
	for (let i = 0; i < (simple ? 90 : 170); i++) {
		const x = pr() * 960;
		const top = topAt(x);
		const y = top + 12 + pr() * (H - top);
		const rx = 1.5 + pr() * 3.8, ry = rx * (.55 + pr() * .3), rot = pr() * 3;
		g.fillStyle = rgba(w.pebble[0], .55);
		g.beginPath();
		g.ellipse(x, y, rx, ry, rot, 0, TAU);
		g.fill();
		g.fillStyle = rgba(w.pebble[1], .55);
		g.beginPath();
		g.ellipse(x - rx * .25, y - ry * .3, rx * .45, ry * .4, rot, 0, TAU);
		g.fill();
	}
	if (!simple) for (let i = 0; i < 2200; i++) {
		const x = pr() * 960, y = minTop + pr() * (H - minTop);
		g.fillStyle = pr() < .5 ? "rgba(255,245,230,.10)" : "rgba(20,10,10,.13)";
		g.fillRect(x, y, .8 + pr(), .8 + pr());
	}
	if (world === "snow") {
		g.strokeStyle = "rgba(235,247,255,.5)";
		g.lineWidth = 1.1;
		for (let i = 0; i < 30; i++) {
			let x = pr() * 960, y = topAt(x) + 25 + pr() * 200;
			g.beginPath();
			g.moveTo(x, y);
			for (let q = 0; q < 4; q++) {
				x += 4 + pr() * 8;
				y += (pr() - .3) * 8;
				g.lineTo(x, y);
			}
			g.stroke();
		}
	}
	if (world === "city") {
		g.strokeStyle = "rgba(40,15,20,.16)";
		g.lineWidth = 1;
		for (let y = minTop + 20, row = 0; y < 560; y += 7, row++) {
			g.beginPath();
			g.moveTo(0, y);
			g.lineTo(960, y);
			for (let x = row % 2 * 8; x < 960; x += 16) {
				g.moveTo(x, y);
				g.lineTo(x, y + 7);
			}
			g.stroke();
		}
	}
	return c;
}
/** Finds the round's trees (each pine's tip) and buildings (runs of columns with one roof height). */
function findProps(cells) {
	const info = {
		trees: [],
		buildings: []
	};
	const treeTop = (/* @__PURE__ */ new Int16Array(320)).fill(180);
	const treeBot = (/* @__PURE__ */ new Int16Array(320)).fill(-1);
	const bTop = (/* @__PURE__ */ new Int16Array(320)).fill(180);
	const bBot = (/* @__PURE__ */ new Int16Array(320)).fill(-1);
	for (let c = 0; c < 320; c++) for (let r = 0; r < 180; r++) {
		const v = cells[r * 320 + c];
		if (v === 2) {
			if (treeTop[c] === 180) treeTop[c] = r;
			treeBot[c] = r;
		} else if (v === 4) {
			if (bTop[c] === 180) bTop[c] = r;
			bBot[c] = r;
		}
	}
	for (let c = 0; c < 320; c++) {
		const t = treeTop[c];
		if (t === 180) continue;
		const l = c > 0 ? treeTop[c - 1] : 180, rr2 = c < 319 ? treeTop[c + 1] : 180;
		if (t < l && t <= rr2) {
			let a = c, b = c;
			while (a > 0 && treeTop[a - 1] < 180 && treeTop[a - 1] > treeTop[a]) a--;
			while (b < 319 && treeTop[b + 1] < 180 && treeTop[b + 1] > treeTop[b]) b++;
			let base = 0;
			for (let q = a; q <= b; q++) base = Math.max(base, treeBot[q]);
			info.trees.push({
				cx: c,
				apex: t,
				base: base + 1,
				half: Math.max(c - a, b - c)
			});
		}
	}
	for (let c = 0; c < 320;) {
		if (bTop[c] === 180) {
			c++;
			continue;
		}
		let e = c;
		while (e + 1 < 320 && bTop[e + 1] === bTop[c]) e++;
		let base = 0;
		for (let q = c; q <= e; q++) base = Math.max(base, bBot[q]);
		info.buildings.push({
			c0: c,
			c1: e,
			roof: bTop[c],
			base: base + 1,
			style: (c * 7 + bTop[c] * 3) % 4
		});
		c = e + 1;
	}
	return info;
}
var BUILDING_STYLES = [
	{
		wall: "#a5543f",
		wall2: "#7a3a2e",
		brick: true
	},
	{
		wall: "#8d86a8",
		wall2: "#5f5880",
		brick: false
	},
	{
		wall: "#c49a6c",
		wall2: "#946b46",
		brick: true
	},
	{
		wall: "#6a8a96",
		wall2: "#46606c",
		brick: false
	}
];
function paintProps(c, k, w, info) {
	const g = ctx2d(c);
	g.setTransform(k, 0, 0, k, 0, 0);
	g.lineJoin = "round";
	for (const t of info.trees) {
		const x = t.cx * 3 + 3 / 2;
		const top = t.apex * 3 - 1;
		const base = t.base * 3;
		const h = base - top;
		const half = (t.half + 1) * 3 + 1;
		g.fillStyle = "#5b3b24";
		g.fillRect(x - 1.6, base - h * .22, 3.2, h * .22);
		g.fillStyle = "rgba(0,0,0,.25)";
		g.fillRect(x + .4, base - h * .22, 1.2, h * .22);
		const tiers = h > 50 ? 4 : 3;
		for (let i = 0; i < tiers; i++) {
			const hh = h * .84;
			const yBot = top + hh * (1 - i / tiers) + 1;
			const ytip = i === tiers - 1 ? top : Math.max(top, top + hh * (1 - (i + 1.45) / tiers));
			const hw = half * (yBot - top) / h + 1;
			g.beginPath();
			g.moveTo(x - hw, yBot);
			g.quadraticCurveTo(x, yBot + 3, x + hw, yBot);
			g.lineTo(x, ytip);
			g.closePath();
			g.fillStyle = w.treeA;
			g.fill();
			g.beginPath();
			g.moveTo(x - hw, yBot);
			g.quadraticCurveTo(x - hw * .5, yBot + 2, x, yBot + 2.5);
			g.lineTo(x, ytip);
			g.closePath();
			g.fillStyle = w.treeB;
			g.fill();
			g.beginPath();
			g.moveTo(x - hw, yBot);
			g.quadraticCurveTo(x, yBot + 3, x + hw, yBot);
			g.strokeStyle = "rgba(15,40,25,.55)";
			g.lineWidth = .9;
			g.stroke();
		}
		g.strokeStyle = "rgba(190,240,170,.35)";
		g.lineWidth = .7;
		g.beginPath();
		for (let i = 1; i < 5; i++) {
			const yy = top + h * .15 * i;
			g.moveTo(x - 1, yy);
			g.lineTo(x - 3 - i * .8, yy + 3);
		}
		g.stroke();
	}
	for (const b of info.buildings) {
		const st = BUILDING_STYLES[b.style];
		const x0 = b.c0 * 3, x1 = (b.c1 + 1) * 3, y0 = b.roof * 3, y1 = b.base * 3;
		const wg = g.createLinearGradient(x0, 0, x1, 0);
		wg.addColorStop(0, st.wall);
		wg.addColorStop(1, st.wall2);
		g.fillStyle = wg;
		g.fillRect(x0, y0, x1 - x0, y1 - y0);
		if (st.brick) {
			g.strokeStyle = "rgba(40,15,15,.22)";
			g.lineWidth = .5;
			g.beginPath();
			for (let y = y0 + 4, row = 0; y < y1; y += 2.2, row++) {
				g.moveTo(x0, y);
				g.lineTo(x1, y);
				for (let x = x0 + row % 2 * 2.2; x < x1; x += 4.4) {
					g.moveTo(x, y);
					g.lineTo(x, y + 2.2);
				}
			}
			g.stroke();
		} else {
			g.strokeStyle = "rgba(20,15,40,.18)";
			g.lineWidth = .6;
			g.beginPath();
			for (let y = y0 + 12; y < y1; y += 12) {
				g.moveTo(x0, y);
				g.lineTo(x1, y);
			}
			g.stroke();
		}
		const ww = 3.2, wh = 4.2, sx = 6.6, sy = 8;
		const cols = Math.max(1, Math.floor((x1 - x0 - 3) / sx));
		const left = x0 + (x1 - x0 - (cols - 1) * sx - ww) / 2;
		for (let y = y0 + 6, row = 0; y + wh < y1 - 1; y += sy, row++) for (let i = 0; i < cols; i++) {
			const wx = left + i * sx;
			if ((i * 13 + row * 7 + b.c0 * 3) % 10 < 4) {
				g.fillStyle = "rgba(255,214,120,.35)";
				g.fillRect(wx - 1, y - 1, 5.2, 6.2);
				g.fillStyle = "#ffd98a";
			} else g.fillStyle = "#2a2440";
			g.fillRect(wx, y, ww, wh);
			g.fillStyle = "rgba(255,255,255,.25)";
			g.fillRect(wx, y, ww, .8);
		}
		g.fillStyle = "rgba(255,240,230,.55)";
		g.fillRect(x0, y0, x1 - x0, 1.6);
		g.fillStyle = "rgba(30,15,30,.45)";
		g.fillRect(x0, y0 + 1.6, x1 - x0, 1);
	}
}
//#endregion
//#region src/games/archery/art/land.ts
/**
* Draws the land from its cells onto one off-screen canvas, at the screen's resolution, and redraws
* only the part that changed after a shot (docs/ARCHERY-PLAN.md, section 10).
*
* Layers, all cut out with smooth outlines (contour.ts): textured rock (rock.ts), the darker fresh
* earth round craters, each world's top band on the land's ORIGINAL surface only (grass and flowers,
* sand ripples, thick snow with icicles, paving and rubble), the Forest's pines, the City's buildings,
* light from the upper left (faces that rise are lit, faces that fall away are shaded), the Snow's
* see-through ice, and a thin dark cartoon outline.
*/
var CAP_DEPTH = {
	forest: [3, 4],
	desert: [3, 5],
	snow: [4, 6],
	city: [2, 3]
};
var CAP_SLOPE = {
	forest: 2,
	desert: 2,
	snow: 3,
	city: 1
};
var LandArt = class {
	world;
	pal;
	simple;
	canvas;
	g;
	/** Device px per field px. */
	k = 1;
	below = 0;
	/** CSS px per field px (for line widths). */
	s = 1;
	rockTex;
	props;
	/** The top band at the start of the round (grass, sand, snow, paving). */
	cap;
	/** Cells a shot has changed this round: no fresh grass grows on them. */
	disturbed;
	/** Cells a shot has emptied this round (their neighbours show fresh earth). */
	cleared;
	tops;
	cells;
	constructor(L, world, pal, cells, simple) {
		this.world = world;
		this.pal = pal;
		this.simple = simple;
		this.cells = cells.slice();
		this.disturbed = new Uint8Array(cells.length);
		this.cleared = new Uint8Array(cells.length);
		this.tops = columnTops(cells, (v) => v === 1);
		this.cap = this.makeCap();
		this.props = findProps(cells);
		const { c, g } = fieldCanvas(1, 0);
		this.canvas = c;
		this.g = g;
		this.relayout(L, simple);
	}
	/** New size or quality: new textures, then the whole land again. */
	relayout(L, simple) {
		this.simple = simple;
		this.k = L.s * L.ratio;
		this.s = L.s;
		this.below = L.below;
		this.rockTex = paintRock(this.k, this.below, this.pal, this.world, this.tops, simple);
		paintProps(this.rockTex, this.k, this.pal, this.props);
		this.canvas.width = Math.ceil(960 * this.k);
		this.canvas.height = Math.ceil((540 + this.below) * this.k);
		this.render(null);
	}
	makeCap() {
		const cap = /* @__PURE__ */ new Uint8Array(57600);
		const [d0, d1] = CAP_DEPTH[this.world];
		const lim = CAP_SLOPE[this.world];
		const t = this.tops;
		for (let c = 0; c < 320; c++) {
			if (t[c] >= 180) continue;
			const l = c > 0 ? t[c - 1] : t[c], r = c < 319 ? t[c + 1] : t[c];
			if (Math.max(Math.abs(l - t[c]), Math.abs(r - t[c])) > lim) continue;
			const depth = d0 + Math.floor(hash2(c, 3, this.pal.seed) * (d1 - d0 + 1));
			for (let k = 0; k < depth && t[c] + k < 180; k++) {
				const i = (t[c] + k) * 320 + c;
				if (this.cells[i] === 1) cap[i] = 1;
			}
		}
		return cap;
	}
	/** Shows new cells. Redraws only around what changed, and remembers what the shot disturbed. Returns the redrawn area. */
	update(next) {
		let c0 = 320, c1 = -1, r0 = 180, r1 = -1;
		const cur = this.cells;
		for (let i = 0; i < next.length; i++) {
			if (cur[i] === next[i]) continue;
			this.disturbed[i] = 1;
			if (next[i] === 0) this.cleared[i] = 1;
			const c = i % 320, r = i / 320 | 0;
			if (c < c0) c0 = c;
			if (c > c1) c1 = c;
			if (r < r0) r0 = r;
			if (r > r1) r1 = r;
		}
		this.cells = next.slice();
		if (c1 < 0) return null;
		const m = 34;
		const rect = {
			x0: Math.max(0, c0 * 3 - m),
			y0: Math.max(-20, r0 * 3 - m),
			x1: Math.min(960, (c1 + 1) * 3 + m),
			y1: Math.min(540 + this.below, (r1 + 1) * 3 + m)
		};
		this.render(rect);
		return rect;
	}
	/** Draws the land (all of it, or only inside `rect`, in field px). */
	render(rect) {
		const g = this.g, k = this.k, cells = this.cells, pal = this.pal, world = this.world;
		const H = 540 + this.below;
		const R = rect ?? {
			x0: 0,
			y0: -20,
			x1: 960,
			y1: H
		};
		const n = 57600;
		const union = new Uint8Array(n), tree = new Uint8Array(n), bld = new Uint8Array(n), ice = new Uint8Array(n);
		const cap = new Uint8Array(n), scar = new Uint8Array(n);
		let anyTree = false, anyBld = false, anyIce = false, anyScar = false;
		for (let i = 0; i < n; i++) {
			const v = cells[i];
			if (v === 0) continue;
			if (v === 3) {
				ice[i] = 1;
				anyIce = true;
				continue;
			}
			union[i] = 1;
			if (v === 2) {
				tree[i] = 1;
				anyTree = true;
			} else if (v === 4) {
				bld[i] = 1;
				anyBld = true;
			} else {
				if (this.cap[i] && !this.disturbed[i]) cap[i] = 1;
				if (this.disturbed[i] || this.nearCleared(i)) {
					scar[i] = 1;
					anyScar = true;
				}
			}
		}
		const U = buildContour(union, this.below + 10);
		const lw = Math.min(2.4, Math.max(1.1, 1.5 / this.s));
		g.save();
		g.setTransform(k, 0, 0, k, 0, 0);
		g.beginPath();
		g.rect(R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0);
		g.clip();
		g.clearRect(R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0);
		g.lineCap = "round";
		g.lineJoin = "round";
		g.save();
		g.clip(U.fill);
		this.blit(this.rockTex, R);
		if (anyScar) {
			const S = buildContour(scar);
			g.fillStyle = rgba(pal.scar, .32);
			g.fill(S.fill);
		}
		const C = buildContour(cap);
		g.save();
		g.translate(0, world === "snow" ? 3.2 : 2.2);
		g.fillStyle = rgba(pal.surfShade, world === "snow" ? .55 : .5);
		g.fill(C.fill);
		g.restore();
		g.fillStyle = pal.surf;
		g.fill(C.fill);
		g.save();
		g.clip(C.fill);
		this.capDetails(R);
		g.translate(0, 1.4);
		g.fillStyle = pal.surf2;
		g.globalAlpha = world === "snow" ? .9 : .8;
		g.fill(C.outside, "evenodd");
		g.globalAlpha = 1;
		g.restore();
		if (world === "snow") this.icicles(R, cap);
		g.restore();
		let T = null, B = null;
		if (anyTree) {
			T = buildContour(tree);
			g.fillStyle = "#245a37";
			g.fill(T.fill);
			g.save();
			g.clip(T.fill);
			this.blit(this.rockTex, R);
			g.restore();
		}
		if (anyBld) {
			B = buildContour(bld);
			g.fillStyle = "#3b2c44";
			g.fill(B.fill);
			g.save();
			g.clip(B.fill);
			this.blit(this.rockTex, R);
			g.restore();
		}
		g.save();
		g.clip(U.fill);
		const passes = this.simple ? [
			[
				-1.2,
				-.8,
				"rgba(255,248,235,.34)"
			],
			[
				1.6,
				1,
				"rgba(20,8,24,.3)"
			],
			[
				9,
				5,
				"rgba(20,8,24,.18)"
			]
		] : [
			[
				-1.2,
				-.8,
				"rgba(255,248,235,.4)"
			],
			[
				-5,
				-3,
				"rgba(255,245,225,.14)"
			],
			[
				1.6,
				1,
				"rgba(20,8,24,.34)"
			],
			[
				5,
				3,
				"rgba(20,8,24,.2)"
			],
			[
				14,
				8,
				"rgba(20,8,24,.15)"
			],
			[
				32,
				18,
				"rgba(20,8,24,.12)"
			]
		];
		for (const [dx, dy, col] of passes) {
			g.save();
			g.translate(dx, dy);
			g.fillStyle = col;
			g.fill(U.outside, "evenodd");
			g.restore();
		}
		g.restore();
		if (anyIce) {
			const I = buildContour(ice);
			g.fillStyle = "rgba(190,232,255,.62)";
			g.fill(I.fill);
			g.save();
			g.clip(I.fill);
			const ig = g.createLinearGradient(0, R.y0, 0, R.y1);
			ig.addColorStop(0, "rgba(255,255,255,.25)");
			ig.addColorStop(1, "rgba(60,140,210,.25)");
			g.fillStyle = ig;
			g.fillRect(R.x0, R.y0, R.x1 - R.x0, R.y1 - R.y0);
			for (const [dx, dy, col] of [[
				-1.3,
				-1.3,
				"rgba(255,255,255,.85)"
			], [
				1.4,
				1.4,
				"rgba(40,100,170,.35)"
			]]) {
				g.save();
				g.translate(dx, dy);
				g.fillStyle = col;
				g.fill(I.outside, "evenodd");
				g.restore();
			}
			g.strokeStyle = "rgba(255,255,255,.55)";
			g.lineWidth = 1;
			g.beginPath();
			for (let x = Math.floor(R.x0 / 14) * 14 - 40; x < R.x1 + 40; x += 14) {
				g.moveTo(x, R.y1);
				g.lineTo(x + (R.y1 - R.y0) * .6, R.y0);
			}
			g.globalAlpha = .35;
			g.stroke();
			g.globalAlpha = 1;
			g.restore();
			g.strokeStyle = "#3f78b0";
			g.lineWidth = lw * .8;
			g.stroke(I.edges);
		}
		g.strokeStyle = OL;
		g.lineWidth = lw;
		g.stroke(U.edges);
		if (T) {
			g.strokeStyle = "#123320";
			g.lineWidth = lw * .7;
			g.stroke(T.edges);
		}
		if (B) {
			g.strokeStyle = "#24162a";
			g.lineWidth = lw * .7;
			g.stroke(B.edges);
		}
		this.topDetails(R, cap);
		g.restore();
	}
	nearCleared(i) {
		const c = i % 320, r = i / 320 | 0;
		for (let dr = -2; dr <= 2; dr++) {
			const rr = r + dr;
			if (rr < 0 || rr >= 180) continue;
			for (let dc = -2; dc <= 2; dc++) {
				const cc = c + dc;
				if (cc < 0 || cc >= 320) continue;
				if (this.cleared[rr * 320 + cc]) return true;
			}
		}
		return false;
	}
	blit(src, R) {
		const k = this.k;
		const sx = Math.max(0, Math.floor(R.x0 * k)), sy = Math.max(0, Math.floor(R.y0 * k));
		const sw = Math.min(src.width - sx, Math.ceil((R.x1 - R.x0) * k) + 2), sh = Math.min(src.height - sy, Math.ceil((R.y1 - R.y0) * k) + 2);
		if (sw <= 0 || sh <= 0) return;
		this.g.drawImage(src, sx, sy, sw, sh, sx / k, sy / k, sw / k, sh / k);
	}
	/** Texture inside the top band (the band is the clip). */
	capDetails(R) {
		const g = this.g;
		if (this.world === "desert") {
			g.strokeStyle = "rgba(190,130,60,.35)";
			g.lineWidth = .7;
			g.beginPath();
			for (let y = Math.floor(R.y0 / 3.4) * 3.4; y < R.y1; y += 3.4) for (let x = R.x0; x <= R.x1; x += 4) {
				const yy = y + Math.sin(x / 7 + y) * .9;
				if (x === R.x0) g.moveTo(x, yy);
				else g.lineTo(x, yy);
			}
			g.stroke();
		} else if (this.world === "city") {
			g.strokeStyle = "rgba(50,40,70,.45)";
			g.lineWidth = .7;
			g.beginPath();
			for (let x = Math.floor(R.x0 / 12) * 12; x < R.x1; x += 12) {
				g.moveTo(x, R.y0);
				g.lineTo(x, R.y1);
			}
			g.stroke();
		} else if (this.world === "forest") {
			g.strokeStyle = "rgba(30,90,30,.4)";
			g.lineWidth = .6;
			g.beginPath();
			for (let c = Math.max(0, Math.floor(R.x0 / 3)); c < Math.min(320, Math.ceil(R.x1 / 3)); c++) {
				const t = this.tops[c];
				if (t >= 180) continue;
				for (let q = 0; q < 2; q++) {
					const x = c * 3 + hash2(c, q, 11) * 3, y = t * 3 + 3 + hash2(c, q, 12) * 5;
					g.moveTo(x, y);
					g.lineTo(x + .6, y - 1.6);
				}
			}
			g.stroke();
		} else for (let c = Math.max(0, Math.floor(R.x0 / 3)); c < Math.min(320, Math.ceil(R.x1 / 3)); c++) {
			const t = this.tops[c];
			if (t >= 180) continue;
			g.fillStyle = "rgba(150,190,235,.35)";
			g.fillRect(c * 3, t * 3 + 7, 3, 14);
		}
	}
	/** Icicles hanging under the snow where it meets bare rock (drawn inside the rock's clip). */
	icicles(R, cap) {
		const g = this.g;
		g.beginPath();
		for (let c = Math.max(0, Math.floor(R.x0 / 3) - 1); c < Math.min(320, Math.ceil(R.x1 / 3) + 1); c++) {
			if (hash2(c, 5) > .42) continue;
			let last = -1;
			for (let r = 0; r < 180; r++) if (cap[r * 320 + c]) last = r;
			else if (last >= 0) break;
			if (last < 0) continue;
			const x = c * 3 + 1.5, y = (last + 1) * 3 + .5;
			const len = 2.5 + hash2(c, 6) * 4;
			g.moveTo(x - 1.3, y);
			g.lineTo(x, y + len);
			g.lineTo(x + 1.3, y);
		}
		g.fillStyle = "rgba(225,242,255,.95)";
		g.fill();
		g.strokeStyle = "rgba(70,120,180,.6)";
		g.lineWidth = .5;
		g.stroke();
	}
	/** Grass blades and flowers, desert tufts, snow sparkles, city rubble: on the band's top edge only. */
	topDetails(R, cap) {
		const g = this.g, cells = this.cells, pal = this.pal, w = this.world;
		const cFrom = Math.max(0, Math.floor(R.x0 / 3) - 2), cTo = Math.min(320, Math.ceil(R.x1 / 3) + 2);
		const tops = [];
		for (let c = cFrom; c < cTo; c++) {
			let top = -1;
			for (let r = 0; r < 180; r++) {
				const v = cells[r * 320 + c];
				if (v === 0) continue;
				if (v === 1 && cap[r * 320 + c]) top = r;
				break;
			}
			tops.push(top);
		}
		if (w === "forest") {
			for (const [col, hmax, salt] of [
				[
					pal.surfShade,
					3.2,
					1
				],
				[
					pal.surf,
					4.5,
					2
				],
				[
					pal.surf2,
					2.6,
					3
				]
			]) {
				g.beginPath();
				for (let c = cFrom; c < cTo; c++) {
					const top = tops[c - cFrom];
					if (top < 0) continue;
					const y = top * 3 + 1.4;
					for (let q = 0; q < 2; q++) {
						const x = c * 3 + .6 + q * 1.5 + hash2(c, q, salt) * .8;
						const ht = 1.2 + hash2(c, q + 4, salt) * hmax, lean = (hash2(c, q + 8, salt) - .5) * 2.6;
						g.moveTo(x - .9, y);
						g.lineTo(x + lean, y - ht);
						g.lineTo(x + .9, y);
					}
				}
				g.fillStyle = col;
				g.fill();
			}
			for (let c = cFrom; c < cTo; c++) {
				const top = tops[c - cFrom];
				if (top < 0 || hash2(c, 77) > .045) continue;
				const x = c * 3 + 1.5, y = top * 3 - 2.2;
				g.fillStyle = hash2(c, 78) < .5 ? "#ffffff" : hash2(c, 79) < .5 ? "#ffd23f" : "#ff8fb8";
				for (let q = 0; q < 5; q++) {
					g.beginPath();
					g.arc(x + Math.cos(q * 1.26) * 1.3, y + Math.sin(q * 1.26) * 1.3, 1, 0, TAU);
					g.fill();
				}
				g.fillStyle = "#ff9f43";
				g.beginPath();
				g.arc(x, y, .8, 0, TAU);
				g.fill();
			}
		} else if (w === "desert") {
			g.beginPath();
			for (let c = cFrom; c < cTo; c++) {
				const top = tops[c - cFrom];
				if (top < 0 || hash2(c, 41) > .05) continue;
				const x = c * 3 + 1.5, y = top * 3 + 1.2;
				for (let q = -2; q <= 2; q++) {
					g.moveTo(x, y);
					g.lineTo(x + q * 1.6, y - 2.5 - hash2(c, q + 50) * 2.5);
				}
			}
			g.strokeStyle = "#9a6a2c";
			g.lineWidth = .8;
			g.stroke();
		} else if (w === "snow") {
			g.fillStyle = "rgba(255,255,255,.95)";
			for (let c = cFrom; c < cTo; c++) {
				const top = tops[c - cFrom];
				if (top < 0 || hash2(c, 61) > .12) continue;
				const x = c * 3 + hash2(c, 62) * 3, y = top * 3 + 2 + hash2(c, 63) * 6;
				g.fillRect(x - .9, y - .25, 1.8, .5);
				g.fillRect(x - .25, y - .9, .5, 1.8);
			}
		} else for (let c = cFrom; c < cTo; c++) {
			const top = tops[c - cFrom];
			if (top < 0 || hash2(c, 71) > .07) continue;
			const x = c * 3 + 1.5, y = top * 3;
			const rx = 1 + hash2(c, 72) * 1.4;
			g.fillStyle = "#7d7290";
			g.beginPath();
			g.ellipse(x, y, rx, rx * .65, 0, Math.PI, TAU);
			g.fill();
			g.fillStyle = "rgba(255,255,255,.4)";
			g.fillRect(x - rx * .5, y - rx * .5, rx * .6, .4);
		}
	}
};
//#endregion
//#region src/games/archery/art/layout.ts
/**
* Where the 960 × 540 field sits on the canvas, between the HUD's strips (docs/ARCHERY-PLAN.md, section 10).
*/
/** The share of the field's top that may sit under the top HUD strip (always sky there). */
var TUCK = .18;
function computeLayout(cw, ch, insets, ratio) {
	cw = Math.max(1, cw);
	ch = Math.max(1, ch);
	const left = Math.max(0, insets.left), right = Math.max(0, insets.right);
	const top = Math.max(0, insets.top), bottom = Math.max(0, insets.bottom);
	const aw = Math.max(40, cw - left - right);
	const ah = Math.max(40, ch - top - bottom);
	const sw = aw / 960;
	const sh = Math.min(ah / 442.8, (ch - bottom) / 540);
	const s = Math.max(.05, Math.min(sw, sh));
	const fw = 960 * s, fh = 540 * s;
	const ox = Math.round((left + (aw - fw) / 2) * ratio) / ratio;
	const visibleH = fh - Math.min(top, fh * TUCK);
	const spare = Math.max(0, ah - visibleH);
	const fieldBottom = ch - bottom - spare * .5;
	const oy = Math.round((fieldBottom - fh) * ratio) / ratio;
	const below = Math.ceil((ch - (oy + fh)) / s) + 40;
	return {
		cw,
		ch,
		ratio,
		s,
		ox,
		oy,
		below,
		insets: {
			top,
			right,
			bottom,
			left
		}
	};
}
//#endregion
//#region src/games/archery/renderer.ts
/**
* Archery Challenge's fight screen picture (docs/ARCHERY-PLAN.md, section 10): a 2D canvas with our
* own art drawn in code. It only reads the engine's results (rounds, shot records, land) and shows
* them: nothing here changes the rules.
*
* - Its own requestAnimationFrame loop: a fixed 60-steps-a-second update (particles, camera, archers)
*   with drawing blended between steps.
* - Static layers (sky, far and middle backgrounds, the land, the overlay) are drawn once to off-screen
*   canvases and shown as images; after a shot only the changed part of the land is redrawn.
* - Automatic simpler graphics when frames are slow for a while (counted in stats().slowSwitches).
*
* James's rules (21 Oct 2026): no aiming help of any kind (a flying arrow's trail fades within half a
* second and nothing stays on screen), no blood ever, top-notch graphics that stay smooth on Chromebooks.
*/
var DT = 1 / 60;
/** Field px per archer "unit": the figures are about 33 px tall (the hit box is 24). */
var K = .29;
/** A flying arrow's trail lasts this long (James: within half a second). */
var TRAIL_SECONDS = .45;
/** Falling dirt and archers fall at this many px/s². */
var FALL_G = 900;
var MAX_PARTICLES = 300;
var shieldSoak = (id) => shieldKind(id).soak;
var SIMPLE_PARTICLES = 120;
/** A view that does nothing (no 2D canvas, e.g. in tests): every promise resolves straight away. */
function nullView() {
	return {
		setRound() {},
		setAim() {},
		aimTo: () => Promise.resolve(),
		setTurn() {},
		playShot: () => Promise.resolve(),
		celebrate() {},
		resize() {},
		setOptions() {},
		archerOnScreen: () => null,
		stats: () => ({
			fps: 0,
			frameMs: 0,
			quality: "simple",
			pixelRatio: 1,
			particles: 0,
			slowSwitches: 0
		}),
		dispose() {}
	};
}
function createFightView(canvas, options) {
	let g = null;
	try {
		g = canvas.getContext("2d");
	} catch {
		g = null;
	}
	if (!g || typeof requestAnimationFrame !== "function" || typeof Path2D === "undefined") return nullView();
	try {
		return makeView(canvas, g, options);
	} catch {
		return nullView();
	}
}
function makeView(canvas, g, options) {
	const opts = {
		...options,
		names: [...options.names]
	};
	const fx = new Fx();
	let disposed = false;
	let raf = 0;
	let cssW = Math.max(1, canvas.clientWidth || canvas.width || 300);
	let cssH = Math.max(1, canvas.clientHeight || canvas.height || 150);
	let insets = {
		top: 0,
		right: 0,
		bottom: 0,
		left: 0
	};
	let autoLevel = 0;
	let slowSwitches = 0;
	const simpleNow = () => opts.simple || autoLevel > 0;
	const deviceRatio = () => typeof window !== "undefined" && window.devicePixelRatio || 1;
	const pixelRatio = () => {
		const d = deviceRatio();
		if (!simpleNow()) return Math.min(d, 1.5);
		return autoLevel >= 2 ? Math.min(d, 1) * .75 : Math.min(d, 1);
	};
	let L = computeLayout(cssW, cssH, insets, pixelRatio());
	let world = "forest";
	let pal = WORLDS.forest;
	let wind = 0;
	let land = null;
	let hasRound = false;
	let layers = null;
	let tops = (/* @__PURE__ */ new Int16Array(320)).fill(180);
	let windsockCol = 160;
	let windsockY = 300;
	let skyStars = [];
	let weather = [];
	let clouds = [];
	let birds = [];
	let tumble = {
		x: 100,
		rot: 0
	};
	let t = 0;
	let acc = 0;
	let last = 0;
	const cam = {
		y: 0,
		py: 0,
		look: 0,
		plook: 0
	};
	let shake = 0;
	let quietUntil = 0;
	let turn = null;
	let celebrating = null;
	let celebrateT = 0;
	let show = null;
	/** Sticky Goo puddles on the land now. */
	let goo = [];
	const lookOf = (i) => opts.looks?.[i] ?? (i === 0 ? "hero" : "bot");
	const archers = [newArcher(0), newArcher(1)];
	let fpsFrames = 0, fpsAt = 0, fps = 0;
	let workSum = 0, workN = 0, frameMs = 0;
	let windowFrames = 0, windowSlow = 0, windowAt = 0;
	let layouts = 0;
	let shown = true, shownCheckAt = 0;
	function newArcher(i) {
		return {
			fig: {
				kind: lookOf(i),
				dir: i === 0 ? 1 : -1,
				aim: 45,
				draw: 0,
				hasArrow: true,
				arrowLook: lookOf(i) === "bot" ? "bot" : "arrow",
				hitT: 0,
				squash: 0,
				stringWob: 0,
				blinkFor: 0,
				dizzy: 0,
				koT: -1,
				cheer: 0
			},
			x: i === 0 ? 150 : 810,
			y: 400,
			px: 0,
			py: 0,
			lift: 0,
			liftV: 0,
			liftDelay: 0,
			visible: false,
			popped: false,
			health: 100,
			shield: 0,
			shieldMax: 1,
			shownHealth: 100,
			shownShield: 0,
			angle: i === 0 ? 45 : 135,
			blinkT: 1 + i * 1.7,
			path: null,
			seg: 0,
			segT: 0,
			segFrom: null,
			pendingPop: false,
			aimAnim: null,
			guard: null,
			bubble: false,
			bubbleFlash: 0,
			shards: false,
			umbrella: false
		};
	}
	function rebuildLayers() {
		const key = `${world}|${L.cw}|${L.ch}|${L.ratio}|${L.ox}|${L.oy}|${L.s}|${simpleNow()}`;
		if (layers && layers.key === key) return;
		const simple = simpleNow();
		const sky = makeSky(L, pal);
		const far = simple ? null : paintFar(L, pal, world);
		const mid = paintMid(L, pal, world);
		const overlay = simple ? null : makeOverlay(L, pal);
		const cw = 150 * L.s;
		layers = {
			sky,
			far,
			mid,
			overlay,
			back: null,
			clouds: [
				0,
				1,
				2,
				3
			].map((i) => cloudSprite(L.ratio, pal.seed * 10 + i, pal.cloud[0], pal.cloud[1], cw * (.85 + i * .18))),
			tumble: world === "desert" ? tumbleSprite(L.ratio, 7 * L.s) : null,
			key
		};
		const r = rng(pal.seed * 3 + 1);
		skyStars = world === "city" ? Array.from({ length: simple ? 30 : 60 }, () => ({
			x: r() * L.cw,
			y: r() * (L.oy + 200 * L.s),
			s: .6 + r() * 1.4,
			p: r() * TAU
		})) : [];
	}
	function initAmbient() {
		const r = Math.random;
		const simple = simpleNow();
		const n = {
			leaves: simple ? 8 : 18,
			sand: simple ? 16 : 40,
			snow: simple ? 45 : 110,
			city: simple ? 6 : 14
		}[pal.weather];
		const leafCols = [
			"#e8a33a",
			"#d9672b",
			"#9ccc4a",
			"#f2c84b"
		];
		weather = Array.from({ length: n }, (_, i) => ({
			x: r() * cssW,
			y: r() * cssH,
			z: .4 + r() * .8,
			ph: r() * TAU,
			c: leafCols[i % 4]
		}));
		clouds = Array.from({ length: simple ? 4 : 6 }, (_, i) => ({
			x: r() * (cssW + 300) - 150,
			y: lerp(Math.min(L.oy, L.insets.top), L.oy + 150 * L.s, r()),
			sp: 5 + r() * 9,
			sc: .55 + r() * .65,
			i: i % 4
		}));
		clouds.sort((a, b) => a.sc - b.sc);
		birds = world === "forest" ? [
			0,
			1,
			2
		].map((i) => ({
			x: r() * cssW,
			y: L.oy + (70 + i * 14) * L.s,
			ph: i * 1.7,
			sp: 24 + i * 3
		})) : [];
		tumble = {
			x: r() * 960,
			rot: 0
		};
	}
	function computeTops(cells) {
		for (let c = 0; c < 320; c++) {
			let top = 180;
			for (let r = 0; r < 180; r++) if (cells[r * 320 + c] !== 0) {
				top = r;
				break;
			}
			tops[c] = top;
		}
	}
	const surfaceY = (x) => tops[clamp(Math.floor(x / 3), 0, 319)] * 3;
	function relayout() {
		layouts++;
		L = computeLayout(cssW, cssH, insets, pixelRatio());
		const w = Math.max(1, Math.round(cssW * L.ratio)), h = Math.max(1, Math.round(cssH * L.ratio));
		if (canvas.width !== w) canvas.width = w;
		if (canvas.height !== h) canvas.height = h;
		layers = null;
		rebuildLayers();
		if (land) land.relayout(L, simpleNow());
		fx.max = simpleNow() ? SIMPLE_PARTICLES : MAX_PARTICLES;
		quietUntil = t + 1.2;
	}
	function frame(now) {
		if (disposed) return;
		raf = requestAnimationFrame(frame);
		if (!last) last = now;
		const real = Math.min(.1, (now - last) / 1e3);
		const interval = now - last;
		last = now;
		acc += real;
		let n = 0;
		const s0 = performance.now();
		while (acc >= DT && n < 5) {
			step(DT);
			acc -= DT;
			n++;
		}
		if (n === 5) acc = 0;
		if (now - shownCheckAt > 200) {
			shownCheckAt = now;
			const c = canvas;
			shown = typeof c.checkVisibility === "function" ? c.checkVisibility({
				visibilityProperty: true,
				checkVisibilityCSS: true
			}) : true;
		}
		if (!shown) {
			windowFrames = 0;
			windowSlow = 0;
			return;
		}
		const t0 = performance.now();
		if (profOn) prof.step = (prof.step ?? 0) * .95 + (t0 - s0) * .05;
		try {
			draw(acc / DT);
		} catch {}
		measure(now, interval, performance.now() - t0);
	}
	function measure(now, interval, work) {
		fpsFrames++;
		workSum += work;
		workN++;
		if (now - fpsAt >= 1e3) {
			fps = Math.round(fpsFrames * 1e3 / (now - fpsAt || 1e3));
			frameMs = workN ? Math.round(workSum / workN * 10) / 10 : 0;
			fpsFrames = 0;
			workSum = 0;
			workN = 0;
			fpsAt = now;
		}
		if (typeof document !== "undefined" && document.hidden) {
			windowFrames = 0;
			windowSlow = 0;
			return;
		}
		if (t < quietUntil) return;
		if (!windowFrames) windowAt = now;
		windowFrames++;
		if (interval > 40 || work > 28) windowSlow++;
		if (windowFrames >= 60 || windowFrames >= 8 && now - windowAt >= 2e3) {
			if (windowSlow > windowFrames * .6 && autoLevel < 2) {
				autoLevel++;
				slowSwitches++;
				relayout();
			}
			windowFrames = 0;
			windowSlow = 0;
		}
	}
	function step(dt) {
		t += dt;
		cam.py = cam.y;
		cam.plook = cam.look;
		shake = Math.max(0, shake - dt * 2.6);
		fx.step(dt);
		stepAmbient(dt);
		for (let i = 0; i < 2; i++) stepArcher(archers[i], i, dt);
		if (celebrating !== null) {
			celebrateT += dt;
			const a = archers[celebrating];
			if (a.visible && celebrateT < 3.2 && Math.floor((celebrateT - dt) / .8) !== Math.floor(celebrateT / .8)) fx.confetti(a.x, a.y - 30, 16);
		}
		let camTarget = 0;
		let lookTarget = 0;
		if (show) {
			stepShow(show, dt);
			if (show && !show.impacted) {
				const [ax, ay] = leadAt(show, show.t);
				const topField = (L.insets.top - L.oy) / L.s;
				const margin = 46 / L.s;
				if (ay < topField + margin) camTarget = ay - margin - topField;
				const visible = (L.ch - L.insets.top - L.insets.bottom) / L.s;
				camTarget = Math.max(camTarget, -visible * .5);
				lookTarget = ax - 480;
			}
		}
		if (opts.lessMotion) {
			camTarget = 0;
			lookTarget = 0;
		}
		cam.y += (Math.min(0, camTarget) - cam.y) * (1 - Math.exp(-dt * (camTarget < cam.y ? 7 : 3)));
		cam.look += (lookTarget - cam.look) * (1 - Math.exp(-dt * 2));
		if (land && windsockCol >= 0) {
			const wy = surfaceY(windsockCol * 3 + 1.5);
			windsockY = windsockY < wy ? Math.min(wy, windsockY + 240 * dt) : wy;
		}
	}
	function stepAmbient(dt) {
		const moving = !opts.lessMotion;
		const ws = wind / Math.max(1, WORLD_WIND_MAX[world]);
		if (moving) {
			for (const c of clouds) {
				c.x += (c.sp + ws * 20) * c.sc * dt * L.s;
				const span = (layers?.clouds[c.i]?.w ?? 200) * c.sc;
				if (c.x > cssW + 40) c.x = -span - 40;
				if (c.x < -span - 60) c.x = cssW + 30;
			}
			for (const b of birds) {
				b.x += b.sp * dt * L.s;
				b.ph += dt * 9;
				if (b.x > cssW + 40) b.x = -40;
			}
			for (const p of weather) {
				if (pal.weather === "leaves") {
					p.x += (ws * 60 + 14 * Math.sin(p.ph + t)) * p.z * dt + 8 * dt;
					p.y += 30 * p.z * dt;
					p.ph += dt * 2;
				} else if (pal.weather === "snow") {
					p.x += (ws * 45 + 9 * Math.sin(t * 1.3 + p.ph)) * p.z * dt;
					p.y += (22 + 40 * p.z) * dt;
				} else if (pal.weather === "sand") {
					p.x += ((ws === 0 ? 20 : ws * 220) * p.z + Math.sign(ws || 1) * 25) * dt;
					p.y += Math.sin(t * 2 + p.ph) * 10 * dt;
				} else {
					p.x += (ws * 14 + Math.sin(t * .7 + p.ph) * 6) * dt;
					p.y += Math.cos(t * .9 + p.ph) * 5 * dt;
				}
				if (p.y > cssH + 12) {
					p.y = -12;
					p.x = Math.random() * cssW;
				}
				if (p.y < -14) p.y = cssH + 10;
				if (p.x > cssW + 30) p.x = -30;
				if (p.x < -30) p.x = cssW + 30;
			}
			if (world === "desert") {
				const d = Math.sign(wind) || 1;
				const sp = 26 + Math.abs(ws) * 50;
				tumble.x += d * sp * dt;
				tumble.rot += d * sp * dt / 7;
				if (tumble.x > 990) tumble.x = -30;
				if (tumble.x < -30) tumble.x = 990;
			}
		}
	}
	function setPose(a, angle, pull) {
		a.angle = angle;
		if (angle < 90) a.fig.dir = 1;
		else if (angle > 90) a.fig.dir = -1;
		a.fig.aim = a.fig.dir > 0 ? angle : 180 - angle;
		a.fig.draw = clamp(pull, 0, 1);
	}
	function stepArcher(a, i, dt) {
		const f = a.fig;
		a.px = a.x;
		a.py = a.y;
		a.blinkT -= dt;
		if (a.blinkT < 0) {
			f.blinkFor = .13;
			a.blinkT = 2.2 + Math.random() * 3;
		}
		if (f.blinkFor > 0) f.blinkFor -= dt;
		f.hitT = Math.max(0, f.hitT - dt * 1.3);
		f.squash = Math.max(0, f.squash - dt * 3.5);
		f.stringWob = Math.max(0, f.stringWob - dt * 2.6);
		if (f.dizzy > 0 && f.koT < 0) f.dizzy = Math.max(0, f.dizzy - dt * .8);
		a.shownHealth += (a.health - a.shownHealth) * (1 - Math.exp(-dt * 5));
		a.shownShield += (a.shield - a.shownShield) * (1 - Math.exp(-dt * 5));
		a.bubbleFlash = Math.max(0, a.bubbleFlash - dt * 2);
		if (a.umbrella && !a.path) a.umbrella = false;
		if (a.lift > 0) {
			if (a.liftDelay > 0) a.liftDelay -= dt;
			else {
				a.liftV += 1400 * dt;
				a.lift -= a.liftV * dt;
				if (a.lift <= 0) {
					a.lift = 0;
					f.squash = 1;
					fx.landingDust(a.x, a.y, pal.dust, 6);
				}
			}
		}
		if (a.aimAnim) {
			const an = a.aimAnim;
			an.t += dt;
			const k = an.dur > 0 ? clamp(an.t / an.dur, 0, 1) : 1;
			const e = ease(k);
			setPose(a, lerp(an.from, an.to, e), lerp(an.fromPull, an.toPull, e));
			if (k >= 1) {
				a.aimAnim = null;
				an.resolve();
			}
		}
		if (celebrating === i && a.visible) {
			f.cheer = 1;
			if (!a.aimAnim) setPose(a, f.dir > 0 ? 70 + Math.sin(t * 5) * 10 : 110 - Math.sin(t * 5) * 10, 0);
		}
		if (a.path) {
			if (a.seg >= a.path.length) a.path = null;
			else {
				const from = a.segFrom ?? {
					x: a.x,
					y: a.y,
					fall: false
				};
				const to = a.path[a.seg];
				a.segT += dt;
				if (a.segT < 0) return;
				if (to.fall) {
					const d = to.y - from.y;
					const y = from.y + .5 * FALL_G * a.segT * a.segT;
					if (y >= to.y || d <= 0) {
						a.y = to.y;
						a.x = to.x;
						if (d > 9) {
							f.squash = 1;
							fx.landingDust(a.x, a.y, pal.dust, 5);
						}
						a.segFrom = to;
						a.seg++;
						a.segT = 0;
					} else a.y = y;
				} else {
					const k = clamp(a.segT / (1 / 45), 0, 1);
					a.x = lerp(from.x, to.x, k);
					a.y = lerp(from.y, to.y, k);
					if (k >= 1) {
						a.segFrom = to;
						a.seg++;
						a.segT = 0;
						if (world === "snow" && Math.random() < .5) fx.landingDust(a.x, a.y, ["#ffffff", "#d5e6f8"], 1);
					}
				}
			}
		}
		if (!a.path && a.pendingPop && a.visible) {
			if (f.koT < 0) f.koT = 0;
			f.koT += dt;
			if (f.koT > .9) {
				a.visible = false;
				a.pendingPop = false;
				f.koT = -1;
				f.dizzy = 0;
				fx.poof(a.x, a.y - 16);
				fx.say("POOF!", a.x, a.y - 56, 40);
				if (!opts.lessMotion) shake = Math.max(shake, 1);
				if (show) {
					show.poofs++;
					show.poofAt = t;
				}
			}
		}
	}
	/** Where a track's head is at `time` (seconds from the shot), and which way it's heading. */
	function trackAt(tr, time) {
		const n = tr.path.length / 2;
		const ft = clamp((time - tr.t0) / tr.every, 0, n - 1);
		const i = Math.min(n - 2, Math.floor(ft));
		if (i < 0) return [
			tr.path[0],
			tr.path[1],
			0
		];
		const f = ft - i;
		const x0 = tr.path[i * 2], y0 = tr.path[i * 2 + 1], x1 = tr.path[i * 2 + 2], y1 = tr.path[i * 2 + 3];
		return [
			x0 + (x1 - x0) * f,
			y0 + (y1 - y0) * f,
			Math.atan2(y1 - y0, x1 - x0)
		];
	}
	/** What the camera follows: the newest part of the shot that has started. */
	function leadAt(s, time) {
		let best = null;
		for (const tr of s.tracks) if (tr.t0 <= time && (!best || tr.t0 >= best.t0)) best = tr;
		if (!best) return [s.rec.hit.x, s.rec.hit.y];
		const [x, y] = trackAt(best, time);
		return [x, y];
	}
	/** The tracks and effects of a shot, from its events (or, without them, its one flight and landing). */
	function timeline(rec, player) {
		const sec = (steps) => steps / 240;
		const per = 4 / 240;
		const tracks = [];
		const effects = [];
		const main = arrowLook(rec.shot.arrow, player, lookOf(player) === "bot");
		const events = rec.events ?? [{
			k: "fly",
			t: 0,
			path: rec.path && rec.path.length >= 4 ? rec.path : [
				rec.hit.x,
				rec.hit.y,
				rec.hit.x,
				rec.hit.y
			],
			part: "main"
		}, ...rec.hit.kind === "gone" || rec.hit.kind === "timeout" ? [] : [{
			k: "blast",
			t: rec.hit.steps,
			x: rec.hit.x,
			y: rec.hit.y,
			r: 18,
			carve: true
		}]];
		for (const e of events) if (e.k === "fly" || e.k === "roll" || e.k === "dig") {
			const path = e.path.length >= 4 ? e.path : [
				e.path[0] ?? 0,
				e.path[1] ?? 0,
				e.path[0] ?? 0,
				e.path[1] ?? 0
			];
			const every = e.k === "dig" && e.every ? sec(e.every) : per;
			const t0 = sec(e.t);
			const look = e.k === "roll" ? "roll" : e.k === "dig" ? "digger" : e.part === "child" ? "rain" : e.part === "hop" ? "skip" : main;
			tracks.push({
				kind: e.k,
				t0,
				every,
				path,
				end: t0 + (path.length / 2 - 1) * every,
				look,
				small: e.k === "fly" && e.part === "child",
				r: e.k === "dig" ? e.r : 0,
				quiet: e.k === "dig" && !!e.quiet,
				carved: 0
			});
		} else effects.push({
			t: sec(e.t),
			e,
			done: false
		});
		effects.sort((p, q) => p.t - q.t);
		let end = 0;
		for (const tr of tracks) end = Math.max(end, tr.end);
		for (const ef of effects) end = Math.max(end, ef.t);
		return {
			tracks,
			effects,
			end: Math.max(1 / 60, end)
		};
	}
	function stepShow(s, dt) {
		s.pt = s.t;
		if (!s.impacted) {
			s.t += dt;
			for (const ef of s.effects) {
				if (ef.done || ef.t > s.t) continue;
				ef.done = true;
				applyEffect(s, ef.e);
			}
			digAlong(s);
			if (s.t >= s.end) {
				s.t = s.end;
				finish(s);
			}
			return;
		}
		s.afterT += dt;
		if (!s.stripsDone && s.afterT > .12) {
			let all = true;
			for (const st of s.strips) {
				if (st.landed) continue;
				st.px = st.y;
				st.vy += FALL_G * dt;
				st.y += st.vy * dt;
				if (st.y >= st.drop * 3) {
					st.y = st.drop * 3;
					st.landed = true;
					if (st.drop > 3 && Math.random() < .35) fx.landingDust(st.col * 3 + 1.5, (st.srcRow + st.n) * 3 + st.y, pal.dust, 1);
				} else all = false;
			}
			if (all) {
				s.stripsDone = true;
				if (s.intermediate && land) {
					land.update(s.after.cells);
					computeTops(land.cells);
				}
			}
		}
		const moving = archers.some((a) => a.path || a.pendingPop);
		if (s.afterT > 1.25 && s.stripsDone && !moving && t - s.poofAt > .7) {
			show = null;
			const sh = archers[s.player];
			sh.fig.hasArrow = true;
			sh.fig.arrowLook = s.player === 0 ? "arrow" : "bot";
			s.resolve();
		}
	}
	/** Keeps the picture's land in step with the shot so far. */
	function syncLand(s) {
		if (!land) return;
		land.update(s.work.cells);
		computeTops(land.cells);
	}
	/** Digging tracks carve the land as their head moves along (a few points at a time). */
	function digAlong(s) {
		let changed = false;
		for (const tr of s.tracks) {
			if (tr.kind !== "dig" || s.t < tr.t0) continue;
			const n = tr.path.length / 2;
			const upTo = s.t >= tr.end ? n : Math.min(n, Math.floor((s.t - tr.t0) / tr.every) + 1);
			if (upTo - tr.carved < (s.t >= tr.end ? 1 : 4)) continue;
			for (let k = tr.carved; k < upTo; k++) carve(s.work, tr.path[k * 2], tr.path[k * 2 + 1], tr.r);
			const hx = tr.path[(upTo - 1) * 2], hy = tr.path[(upTo - 1) * 2 + 1];
			if (!tr.quiet) fx.landingDust(hx, hy, pal.dust, 2);
			tr.carved = upTo;
			changed = true;
		}
		if (changed) syncLand(s);
	}
	/** The word for a blast, from what it hit. */
	function hitWord(s, x, y) {
		const arrow = s.rec.shot.arrow;
		if (arrow === "giant") return "KA-BOOM!";
		if (arrow === "glass") return "CRASH!";
		if (arrow === "firework") return "POP!";
		if (arrow === "log") return "THUD!";
		if (arrow === "sneaky") return "SURPRISE!";
		const h = s.rec.hit;
		if (h.kind === "archer" && Math.abs(h.x - x) < 2 && Math.abs(h.y - y) < 2) return "BONK!";
		const c = Math.floor(x / 3), r = Math.floor(y / 3);
		let kind = 1;
		for (const [dc, dr] of [
			[0, 0],
			[0, 1],
			[1, 0],
			[-1, 0],
			[0, -1]
		]) {
			const cc = c + dc, rr2 = r + dr;
			if (cc < 0 || cc >= 320 || rr2 < 0 || rr2 >= 180) continue;
			const v = s.work.cells[rr2 * 320 + cc];
			if (v !== 0) {
				kind = v;
				break;
			}
		}
		if (kind === 2) return "THWACK!";
		if (kind === 3) return "CRACK!";
		if (kind === 4) return "CLANK!";
		return pal.hitWord;
	}
	let pendingBefore = null;
	const GOO = ["#7ee06a", "#c8ff9a"];
	/** Shows one thing that happened during the shot, at its moment. */
	function applyEffect(s, e) {
		const chunkCols = [
			pal.soil[0],
			pal.surf,
			pal.pebble[0]
		];
		const shakeBy = (n) => {
			if (!opts.lessMotion) shake = Math.max(shake, n);
		};
		switch (e.k) {
			case "blast": {
				const first = s.blasts++ === 0;
				const nearArcher = archers.some((a) => a.visible && Math.abs(a.x - e.x) < e.r + 8 && Math.abs(a.y - 12 - e.y) < e.r + 16);
				if (!e.carve) {
					fx.burst(e.x, e.y, Math.max(10, e.r * .7), GOO, ["#5fd35a", "#b6f59a"], false);
					if (first) fx.say("SPLAT!", e.x, e.y - 30, 22);
					break;
				}
				fx.burst(e.x, e.y, Math.max(10, e.r), pal.dust, chunkCols, nearArcher);
				if (s.rec.shot.arrow === "firework") {
					fx.confetti(e.x, e.y, 10);
					fx.sparkles(e.x, e.y, 8, [
						"#ff4fa3",
						"#ffd23f",
						"#36c2e0",
						"#9a4bd8",
						"#5fd35a"
					][s.blasts % 5], 1.1);
				} else if (s.rec.shot.arrow === "giant") {
					fx.confetti(e.x, e.y - 10, 30);
					fx.burst(e.x, e.y - 20, e.r * .8, ["#9ccc4a", "#e8a33a"], [
						"#5fd35a",
						"#e8a33a",
						"#d9672b"
					], true);
				} else if (s.rec.shot.arrow === "glass") {
					fx.sparkles(e.x, e.y - 6, 18, "#dffaff", 1.2);
					fx.sparkles(e.x, e.y - 6, 8, "#9fe8ff", .8);
				}
				if (first || s.rec.shot.arrow === "firework") fx.say(hitWord(s, e.x, e.y), e.x, e.y - 26 - e.r * .6, first ? clamp(14 + e.r * .45, 16, 44) : 15);
				shakeBy(clamp(e.r / 30, .4, 2));
				if (e.r > 0) {
					carve(s.work, e.x, e.y, e.r);
					syncLand(s);
				}
				break;
			}
			case "dirt":
				addDirt(s.work, e.x, e.y, e.r);
				syncLand(s);
				fx.burst(e.x, e.y, e.r * .6, pal.dust, [pal.soil[0], pal.soil[1] ?? pal.soil[0]], false);
				fx.say("SPLOT!", e.x, e.y - e.r - 14, 24);
				shakeBy(.8);
				break;
			case "goo":
				goo = [...goo, e.puddle];
				fx.sparkles((e.puddle.c0 + e.puddle.c1 + 1) * 3 / 2, e.puddle.level * 3, 10, "#b6f59a", .6);
				break;
			case "shake":
				shakeBy(2.4);
				fx.say("RUMBLE!", e.x, e.y - 40, 30);
				for (let k = -4; k <= 4; k++) {
					const x = e.x + k * e.reach / 4;
					if (x < 0 || x > 959) continue;
					fx.landingDust(x, surfaceY(x), pal.dust, 3);
				}
				break;
			case "bounce":
				if (e.what === "ice") {
					fx.sparkles(e.x, e.y, 14, "#c8f4ff", .8);
					fx.sparkles(e.x, e.y, 6, "#ffffff", .5);
					fx.say("PING!", e.x, e.y - 22, 16, "small");
				} else {
					fx.sparkles(e.x, e.y, 16, "#9ff3ff", .9);
					fx.say("BOING!", e.x, e.y - 22, 20);
					for (const a of archers) if (a.guard === "bubble" && Math.abs(a.x - e.x) < 40) {
						a.bubbleFlash = 1;
						a.bubble = false;
					}
				}
				break;
			case "shards": {
				const a = archers[e.archer];
				a.shards = true;
				fx.sparkles(a.x, a.y - 16, 16, "#dffaff", 1);
				fx.say("SHARDS!", a.x, a.y - 66, 20);
				break;
			}
		}
	}
	/** The timeline is over: the land settles, and the archers take their damage, fall and maybe pop. */
	function finish(s) {
		s.impacted = true;
		s.afterT = 0;
		const rec = s.rec;
		const before = pendingBefore;
		for (const ef of s.effects) if (!ef.done) {
			ef.done = true;
			applyEffect(s, ef.e);
		}
		for (const tr of s.tracks) if (tr.kind === "dig") tr.end = Math.min(tr.end, s.t);
		digAlong(s);
		if (s.rec.hit.kind === "gone" && s.blasts === 0) fx.sparkles(clamp(s.rec.hit.x, 2, 958), s.rec.hit.y, 5, "#ffffff", .5);
		if (land) {
			const after = s.after.cells, bl = s.work.cells;
			const inter = new Uint8Array(after.length);
			const strips = [];
			for (let c = 0; c < 320; c++) {
				const D = [], A = [];
				for (let r = 0; r < 180; r++) {
					const i = r * 320 + c;
					const a = after[i], b = bl[i];
					if (a !== 0 && b === 0) A.push(r);
					else if (b !== 0 && a === 0) D.push(r);
					inter[i] = a !== 0 && b === 0 ? 0 : a;
				}
				if (!A.length) continue;
				const pairs = [];
				if (D.length === A.length) for (let k = 0; k < A.length; k++) pairs.push([D[k], A[k]]);
				else for (const r of A) pairs.push([Math.max(0, r - 4), r]);
				let k = 0;
				while (k < pairs.length) {
					let e = k;
					const drop = pairs[k][1] - pairs[k][0];
					while (e + 1 < pairs.length && pairs[e + 1][0] === pairs[e][0] + 1 && pairs[e + 1][1] - pairs[e + 1][0] === drop) e++;
					strips.push({
						col: c,
						srcRow: pairs[k][0],
						n: e - k + 1,
						drop: Math.max(0, drop),
						kind: after[pairs[k][1] * 320 + c],
						y: 0,
						vy: 0,
						landed: false,
						px: 0
					});
					k = e + 1;
				}
			}
			if (strips.length) {
				s.strips = strips;
				s.intermediate = { cells: inter };
				land.update(inter);
			} else {
				s.stripsDone = true;
				land.update(after);
			}
			computeTops(land.cells);
		} else s.stripsDone = true;
		if (s.gooAfter) goo = s.gooAfter;
		for (let i = 0; i < 2; i++) {
			const a = archers[i];
			const b = before.archers[i], af = rec.after[i];
			if (b.popped) continue;
			a.health = af.health;
			a.shield = af.shield;
			a.bubble = !!af.bubble;
			a.shards = (af.shardsBy ?? -1) >= 0;
			const dmg = rec.damage[i];
			if (dmg > 0) {
				a.fig.hitT = 1;
				a.fig.dizzy = 1.4;
				fx.say(`−${dmg}`, a.x, a.y - 48, 15, "damage");
				if (b.shield > af.shield) fx.sparkles(a.x, a.y - 14, 12, a.guard === "wood" ? "#e9c38a" : "#9ff3ff", .7);
				if (rec.goo[i] > 0) fx.sparkles(a.x, a.y - 4, 8, "#b6f59a", .5);
			}
			if (rec.apple > 0 && i === rec.player) fx.say(`Apple +${rec.apple}`, a.x, a.y - 76, 15, "small");
			if (rec.glass && i === rec.player) {
				if (rec.glass === "broke") {
					fx.sparkles(a.x, a.y - 16, 14, "#dffaff", 1.1);
					fx.say("Shards out!", a.x, a.y - 66, 16, "small");
				} else fx.say("SHATTER!", a.x, a.y - 66, 26);
			}
			if (af.x !== b.x || af.y !== b.y) {
				a.path = fallPath(s.after, b, af);
				a.seg = 0;
				a.segT = -.15;
				a.segFrom = {
					x: b.x,
					y: b.y,
					fall: false
				};
				if (rec.umbrella[i]) {
					a.umbrella = true;
					fx.say("Umbrella!", a.x, a.y - 66, 15, "small");
				}
			}
			if (af.popped) a.pendingPop = true;
			a.popped = af.popped;
		}
	}
	/** The way an archer falls (and in the Snow slides) from before to after, cell by cell. */
	function fallPath(after, b, af) {
		const pts = [];
		const probe = { ...b };
		dropArcher(after, probe);
		if (probe.y !== b.y) pts.push({
			x: probe.x,
			y: probe.y,
			fall: true
		});
		let guard = 0;
		while (probe.x !== af.x && guard++ < 80) {
			probe.x += Math.sign(af.x - probe.x) * 3;
			pts.push({
				x: probe.x,
				y: probe.y,
				fall: false
			});
			const y0 = probe.y;
			dropArcher(after, probe);
			if (probe.y !== y0) pts.push({
				x: probe.x,
				y: probe.y,
				fall: true
			});
		}
		const lastP = pts[pts.length - 1];
		if (!lastP || lastP.x !== af.x || lastP.y !== af.y) pts.push({
			x: af.x,
			y: af.y,
			fall: af.y > (lastP?.y ?? b.y)
		});
		return pts;
	}
	function draw(alpha) {
		if (!layers) rebuildLayers();
		const Ly = layers;
		const R = L.ratio, s = L.s;
		const tt = t + alpha * DT;
		const camY = lerp(cam.py, cam.y, alpha);
		const sh = shake > 0 && !opts.lessMotion ? shake * 4 : 0;
		const shx = sh ? (Math.random() * 2 - 1) * sh : 0, shy = sh ? (Math.random() * 2 - 1) * sh : 0;
		const simple = simpleNow();
		g.setTransform(1, 0, 0, 1, 0, 0);
		g.globalAlpha = 1;
		g.globalCompositeOperation = "source-over";
		mark("");
		const backDy = Math.round(-camY * s * .3 * R) / R;
		const farDy = backDy;
		if (!Ly.back) Ly.back = buildBack();
		if (backDy > 0) {
			g.fillStyle = pal.sky[0];
			g.fillRect(0, 0, canvas.width, Math.ceil(backDy * R) + 1);
		}
		if (world === "desert" && !opts.lessMotion && !simple) shimmer(Ly.back, tt, backDy * R);
		else g.drawImage(Ly.back, 0, backDy * R);
		g.setTransform(R, 0, 0, R, 0, 0);
		mark("back");
		if (skyStars.length) {
			g.fillStyle = "#fffbe8";
			const top = L.oy + 90 * s;
			for (let i = 0; i < skyStars.length; i += 3) {
				const st = skyStars[i];
				if (st.y > top) continue;
				g.globalAlpha = Math.max(0, Math.sin(tt * 1.4 + st.p));
				g.fillRect(st.x - .3, st.y - .3 + farDy * .2, st.s + .6, st.s + .6);
			}
			g.globalAlpha = 1;
		}
		for (const c of clouds) {
			const sp = Ly.clouds[c.i];
			g.globalAlpha = pal.moon ? .7 : .95;
			g.drawImage(sp.c, c.x, c.y - camY * s * .08, sp.w * c.sc, sp.h * c.sc);
		}
		g.globalAlpha = 1;
		if (birds.length) {
			g.strokeStyle = "rgba(40,50,70,.7)";
			g.lineWidth = Math.max(1, 1.3 * s);
			g.beginPath();
			for (const b of birds) {
				const f = Math.sin(b.ph) * 3.5 * s, w = 6 * s;
				const by = b.y - camY * s * .1;
				g.moveTo(b.x - w, by + f);
				g.quadraticCurveTo(b.x - w / 2, by - 2.5 * s, b.x, by);
				g.quadraticCurveTo(b.x + w / 2, by - 2.5 * s, b.x + w, by + f);
			}
			g.stroke();
		}
		mark("far+mid");
		const fx0 = L.ox + shx, fy0 = L.oy - camY * s + shy;
		if (land && hasRound) {
			if (L.ox > 2) for (const [x, dir] of [[fx0, -1], [fx0 + 960 * s, 1]]) {
				const w = 14 * s + 6;
				const lg = g.createLinearGradient(x, 0, x + dir * w, 0);
				lg.addColorStop(0, "rgba(10,5,15,.35)");
				lg.addColorStop(1, "rgba(10,5,15,0)");
				g.fillStyle = lg;
				const top = fy0 + Math.min(surfaceY(dir < 0 ? 1 : 958), 540) * s;
				g.fillRect(dir < 0 ? x - w : x, top, w, cssH - top + 40);
			}
			g.drawImage(land.canvas, fx0, fy0, land.canvas.width / R, land.canvas.height / R);
		}
		mark("land");
		g.setTransform(R * s, 0, 0, R * s, R * fx0, R * fy0);
		if (land && hasRound) {
			if (world === "desert" && Ly.tumble && !opts.lessMotion) drawTumble(Ly.tumble, tt);
			drawStrips(alpha);
			drawGoo(tt);
			drawWindsock(tt);
		}
		mark("strips+sock");
		for (let i = 0; i < 2; i++) drawArcher(i, alpha, tt);
		if (show) drawFlight(show, alpha);
		mark("archers+flight");
		fx.draw(g, alpha, 13 / s);
		for (let i = 0; i < 2; i++) drawBars(i, alpha, tt);
		if (show && !show.impacted) offscreenMarker(show, alpha, camY);
		mark("fx+bars");
		g.setTransform(R, 0, 0, R, 0, 0);
		if (!opts.lessMotion) drawWeather(tt);
		mark("weather");
		g.setTransform(1, 0, 0, 1, 0, 0);
	}
	/** Optional timing of each drawing part (for the art harness only). */
	const prof = {};
	let profAt = 0;
	let profOn = false;
	function mark(name) {
		if (!profOn) return;
		const now = performance.now();
		if (name) prof[name] = (prof[name] ?? 0) * .95 + (now - profAt) * .05;
		profAt = now;
	}
	/** Draws the ready-made background with the Desert's heat shimmer low down (a gentle sideways ripple). */
	function shimmer(img, tt, dy) {
		const R = L.ratio;
		g.setTransform(1, 0, 0, 1, 0, dy);
		const y0 = Math.max(0, Math.floor((L.oy + 540 * L.s * .42) * R));
		const y1 = Math.min(img.height, Math.ceil((L.oy + 540 * L.s * .8) * R));
		if (y1 <= y0) {
			g.drawImage(img, 0, 0);
			return;
		}
		g.drawImage(img, 0, 0, img.width, y0, 0, 0, img.width, y0);
		g.drawImage(img, 0, y1, img.width, img.height - y1, 0, y1, img.width, img.height - y1);
		const bands = 10;
		const bh = Math.ceil((y1 - y0) / bands);
		for (let b = 0; b < bands; b++) {
			const sy = y0 + b * bh;
			const h = Math.min(bh, y1 - sy);
			if (h <= 0) break;
			const off = Math.sin(tt * 2.2 + b * .9) * 1.1 * R;
			g.drawImage(img, 0, sy, img.width, h, off, sy, img.width, h);
		}
		g.setTransform(1, 0, 0, 1, 0, 0);
	}
	/** The sky, sun, far and middle layers and the overlay, in CSS px, shifted for parallax. */
	function paintBack(farDx, farDy, midDx, midDy, target = g) {
		const Ly = layers;
		const R = L.ratio;
		Ly.sky(target);
		if (skyStars.length) {
			target.fillStyle = "#fff6e0";
			target.globalAlpha = .7;
			for (const st of skyStars) target.fillRect(st.x, st.y + farDy * .2, st.s, st.s);
			target.globalAlpha = 1;
		}
		if (pal.sun) drawSun(target, farDy * .2);
		if (Ly.far) target.drawImage(Ly.far, -50 + farDx, -40 + farDy, Ly.far.width / R, Ly.far.height / R);
		target.drawImage(Ly.mid, -50 + midDx, -40 + midDy, Ly.mid.width / R, Ly.mid.height / R);
		if (Ly.overlay) Ly.overlay(target);
	}
	function buildBack() {
		const c = document.createElement("canvas");
		c.width = Math.max(1, Math.round(cssW * L.ratio));
		c.height = Math.max(1, Math.round(cssH * L.ratio));
		const bg = c.getContext("2d");
		bg.setTransform(L.ratio, 0, 0, L.ratio, 0, 0);
		paintBack(0, 0, 0, 0, bg);
		return c;
	}
	function drawSun(gg, dy) {
		const sun = pal.sun;
		const s = L.s;
		const x = L.ox + sun.x * 960 * s, y = L.oy + sun.y * 540 * s + dy, r = sun.r * s;
		if (sun.rays && !simpleNow()) {
			gg.fillStyle = sun.rays;
			gg.beginPath();
			for (let i = 0; i < 12; i++) {
				const a = i * TAU / 12 + .1;
				gg.moveTo(x, y);
				gg.lineTo(x + Math.cos(a - .07) * r * 4.4, y + Math.sin(a - .07) * r * 4.4);
				gg.lineTo(x + Math.cos(a + .07) * r * 4.4, y + Math.sin(a + .07) * r * 4.4);
				gg.closePath();
			}
			gg.fill();
		}
		gg.beginPath();
		gg.arc(x, y, r, 0, TAU);
		gg.fillStyle = sun.c;
		gg.fill();
		gg.beginPath();
		gg.arc(x - r * .15, y - r * .15, r * .7, 0, TAU);
		gg.fillStyle = "rgba(255,255,255,.55)";
		gg.fill();
	}
	function drawTumble(sp, tt) {
		const R7 = 7;
		const x = tumble.x;
		if (x < -20 || x > 980) return;
		const hop = Math.abs(Math.sin(tt * 3.1)) * 5;
		const y = surfaceY(clamp(x, 0, 959)) - R7 + 1 - hop;
		g.save();
		g.translate(x, y);
		g.rotate(tumble.rot);
		g.drawImage(sp.c, -sp.w / L.s / 2, -sp.h / L.s / 2, sp.w / L.s, sp.h / L.s);
		g.restore();
	}
	function drawStrips(alpha) {
		if (!show || !show.impacted || show.stripsDone || !land) return;
		const k = land.k, tex = land.rockTex;
		for (const st of show.strips) {
			const y = st.landed ? st.y : lerp(st.px, st.y, alpha);
			const dx = st.col * 3, dy = st.srcRow * 3 + y, h = st.n * 3;
			if (st.kind === 2) {
				g.fillStyle = pal.treeA;
				g.fillRect(dx, dy, 3.2, h);
			} else if (st.kind === 1) {
				const destY = (st.srcRow + st.drop) * 3;
				g.drawImage(tex, dx * k, destY * k, 3 * k, h * k, dx, dy, 3.2, h);
			} else {
				g.fillStyle = "#9fd0f0";
				g.fillRect(dx, dy, 3, h);
			}
			g.fillStyle = "rgba(20,10,10,.35)";
			g.fillRect(dx, dy + h - .6, 3.2, .6);
		}
	}
	function drawWindsock(tt) {
		const x = windsockCol * 3 + 1.5, y = windsockY;
		const s = Math.sign(wind) || 1;
		const m = Math.min(1, Math.abs(wind) / Math.max(1, WORLD_WIND_MAX[world]));
		g.save();
		g.lineCap = "round";
		g.strokeStyle = OL;
		g.lineWidth = 2.6;
		g.beginPath();
		g.moveTo(x, y + 1);
		g.lineTo(x, y - 34);
		g.stroke();
		g.strokeStyle = "#d9d2c4";
		g.lineWidth = 1.4;
		g.stroke();
		g.beginPath();
		g.arc(x, y - 35, 1.8, 0, TAU);
		g.fillStyle = "#ffd23f";
		g.fill();
		g.lineWidth = .8;
		g.strokeStyle = OL;
		g.stroke();
		const droop = lerp(1.35, .08, m);
		const dx = s * Math.cos(droop), dy = Math.sin(droop);
		const px = -dy, py = dx;
		const bx = x + s * 1, by = y - 33;
		const wobA = opts.lessMotion ? 0 : 1;
		for (let k = 0; k < 4; k++) {
			const w0 = 6 - k * .8, w1 = 6 - (k + 1) * .8;
			const wv0 = Math.sin(tt * 9 - k) * .9 * (m + .25) * wobA, wv1 = Math.sin(tt * 9 - k - 1) * .9 * (m + .25) * wobA;
			const ax = bx + dx * 5.5 * k + px * wv0, ay = by + dy * 5.5 * k + py * wv0;
			const cx = bx + dx * 5.5 * (k + 1) + px * wv1, cy = by + dy * 5.5 * (k + 1) + py * wv1;
			g.beginPath();
			g.moveTo(ax + px * w0 / 2, ay + py * w0 / 2);
			g.lineTo(cx + px * w1 / 2, cy + py * w1 / 2);
			g.lineTo(cx - px * w1 / 2, cy - py * w1 / 2);
			g.lineTo(ax - px * w0 / 2, ay - py * w0 / 2);
			g.closePath();
			g.fillStyle = k % 2 ? "#ffffff" : "#ff6a2a";
			g.fill();
			g.lineWidth = .7;
			g.strokeStyle = OL;
			g.stroke();
		}
		g.restore();
	}
	function archerPos(a, alpha) {
		let y = lerp(a.py, a.y, alpha) - a.lift;
		if (celebrating !== null && archers[celebrating] === a && !opts.lessMotion) y -= Math.abs(Math.sin(t * 6)) * 7;
		return [lerp(a.px, a.x, alpha), y];
	}
	function drawArcher(i, alpha, tt) {
		const a = archers[i];
		if (!a.visible || !hasRound) return;
		const [x, y] = archerPos(a, alpha);
		g.save();
		g.translate(x, y);
		const up = a.shield > .5;
		if (a.guard === "bubble" && up) {
			const r = 22 + Math.sin(tt * 2) * .5 + a.bubbleFlash * 4;
			const cy = -16;
			const strong = a.bubble ? 1 : .55;
			if (!simpleNow()) {
				const rg = g.createRadialGradient(-r * .3, cy - r * .35, r * .1, 0, cy, r);
				rg.addColorStop(0, `rgba(255,255,255,${.12 * strong})`);
				rg.addColorStop(.72, `rgba(150,225,255,${.06 * strong})`);
				rg.addColorStop(1, `rgba(150,225,255,${.3 * strong + a.bubbleFlash * .4})`);
				g.beginPath();
				g.arc(0, cy, r, 0, TAU);
				g.fillStyle = rg;
				g.fill();
			}
			g.beginPath();
			g.arc(0, cy, r, 0, TAU);
			g.lineWidth = 1 + a.bubbleFlash;
			g.strokeStyle = `rgba(255,255,255,${.6 * strong})`;
			g.stroke();
		}
		if (a.guard === "charm" && up) {
			g.strokeStyle = "rgba(225,245,255,.85)";
			g.lineWidth = .9;
			g.lineCap = "round";
			for (let k = 0; k < 3; k++) {
				const an = (opts.lessMotion ? 0 : tt * 2.2) + k * TAU / 3;
				const cx = Math.cos(an) * 15, cy = -18 + Math.sin(an) * 6;
				g.beginPath();
				g.arc(cx, cy, 3.2, an, an + 4);
				g.stroke();
			}
		}
		if (a.guard === "wood" && up) {
			const bx = -a.fig.dir * 6, by = -15;
			g.beginPath();
			g.arc(bx, by, 6.2, 0, TAU);
			g.fillStyle = "#a8612a";
			g.fill();
			g.lineWidth = 1.1;
			g.strokeStyle = OL;
			g.stroke();
			g.beginPath();
			g.arc(bx, by, 4.2, 0, TAU);
			g.strokeStyle = "#e9a866";
			g.lineWidth = .7;
			g.stroke();
			g.beginPath();
			g.arc(bx, by, 1.4, 0, TAU);
			g.fillStyle = "#cfd8e6";
			g.fill();
		}
		if (a.umbrella) {
			g.beginPath();
			g.moveTo(0, -36);
			g.lineTo(0, -50);
			g.strokeStyle = OL;
			g.lineWidth = 1;
			g.stroke();
			g.beginPath();
			g.moveTo(-13, -48);
			g.quadraticCurveTo(0, -64, 13, -48);
			g.quadraticCurveTo(6.5, -51, 0, -48);
			g.quadraticCurveTo(-6.5, -51, -13, -48);
			g.fillStyle = "#ff4fa3";
			g.fill();
			g.stroke();
		}
		drawFigure(g, a.fig, tt, K, simpleNow(), i * 1.7);
		if (a.shards) for (let k = 0; k < 4; k++) {
			const gx = (k - 1.5) * 4, gy = -10 - k % 2 * 7;
			const glint = opts.lessMotion ? .8 : .55 + .45 * Math.sin(tt * 7 + k * 1.9);
			g.beginPath();
			g.moveTo(gx, gy - 3.4);
			g.lineTo(gx + 1.6, gy + 1.4);
			g.lineTo(gx - 1.4, gy + 1);
			g.closePath();
			g.fillStyle = `rgba(210,248,255,${glint.toFixed(2)})`;
			g.fill();
			g.lineWidth = .5;
			g.strokeStyle = "rgba(40,90,120,.9)";
			g.stroke();
		}
		g.restore();
	}
	function drawBars(i, alpha, tt) {
		const a = archers[i];
		if (!a.visible || !hasRound) return;
		const [x, y] = archerPos(a, alpha);
		const sc = Math.max(1, .85 / L.s);
		g.save();
		g.translate(x, y - 40);
		g.scale(sc, sc);
		const w = 26;
		rr(g, -14, -3, 28, 6, 3);
		g.fillStyle = "rgba(18,22,40,.7)";
		g.fill();
		const hp = clamp(a.shownHealth / 100, 0, 1);
		if (hp > .005) {
			rr(g, -13, -2, Math.max(2, w * hp), 4, 2);
			g.fillStyle = a.shownHealth < 35 ? "#ff9a4a" : "#6fe36a";
			g.fill();
			g.fillStyle = "rgba(255,255,255,.35)";
			g.fillRect(-12, -1.6, Math.max(1, w * hp - 2), 1.2);
		}
		if (a.shieldMax > 1 && a.shownShield > .5) {
			rr(g, -13, 3.6, w * clamp(a.shownShield / a.shieldMax, 0, 1), 2, 1);
			g.fillStyle = "#8fe8ff";
			g.fill();
		}
		const name = opts.names[i];
		if (name) badge(g, name, 0, -9, 5.2, i === 0 ? "#e9ffe4" : "#e6f4ff", "#22301e");
		if (turn === i && !show && celebrating === null) {
			const by = -22 + (opts.lessMotion ? 0 : Math.sin(tt * 6) * 2);
			g.beginPath();
			g.moveTo(-5, by - 6);
			g.lineTo(5, by - 6);
			g.lineTo(0, by);
			g.closePath();
			g.fillStyle = "#ffc83d";
			g.fill();
			g.lineWidth = 1.1;
			g.strokeStyle = OL;
			g.stroke();
		}
		g.restore();
	}
	function drawFlight(s, alpha) {
		const now = s.impacted ? s.t + s.afterT : lerp(s.pt, s.t, alpha);
		for (const tr of s.tracks) {
			if (now < tr.t0 || tr.quiet) continue;
			const head = Math.min(now, tr.end);
			if (tr.kind === "fly") {
				const from = Math.max(tr.t0, now - TRAIL_SECONDS);
				if (from < head) {
					const st = ARROW_STYLES[tr.look] ?? ARROW_STYLES.arrow;
					const n = tr.path.length / 2;
					const i0 = Math.floor((from - tr.t0) / tr.every), i1 = Math.min(n - 1, Math.ceil((head - tr.t0) / tr.every));
					g.lineCap = "round";
					let [lx, ly] = trackAt(tr, from);
					for (let i = i0 + 1; i <= i1; i++) {
						const ti = Math.min(tr.t0 + i * tr.every, head);
						const [x, y] = i === i1 ? trackAt(tr, head) : [tr.path[i * 2], tr.path[i * 2 + 1]];
						const k = clamp(1 - (now - ti) / TRAIL_SECONDS, 0, 1);
						g.strokeStyle = `rgba(${st.trail},${(k * .8).toFixed(3)})`;
						g.lineWidth = .5 + k * (tr.look === "giant" ? 4 : tr.small ? 1.4 : 2.4);
						g.beginPath();
						g.moveTo(lx, ly);
						g.lineTo(x, y);
						g.stroke();
						lx = x;
						ly = y;
					}
				}
				if (now >= tr.end) continue;
				const [x, y, ang] = trackAt(tr, now);
				g.save();
				g.translate(x, y);
				g.rotate(ang);
				g.scale(tr.small ? K * .7 : K, tr.small ? K * .7 : K);
				arrowShape(g, -arrowLength(tr.look) + 4, tr.look);
				g.restore();
			} else if (tr.kind === "roll") {
				if (now >= tr.end) continue;
				const [x, y] = trackAt(tr, now);
				drawLog(x, y - 6, (now - tr.t0) * 9 * (tr.path[tr.path.length - 2] >= tr.path[0] ? 1 : -1));
			} else if (now < tr.end) {
				const [x, y, ang] = trackAt(tr, now);
				g.save();
				g.translate(x, y);
				g.rotate(ang);
				g.scale(K * .8, K * .8);
				arrowShape(g, -arrowLength("digger") + 4, "digger");
				g.restore();
			}
		}
	}
	/** The Rolling Log: a log end-on, turning as it rolls. */
	function drawLog(x, y, rot) {
		g.save();
		g.translate(x, y);
		g.rotate(rot);
		g.beginPath();
		g.arc(0, 0, 6.5, 0, TAU);
		g.fillStyle = "#8a5a34";
		g.fill();
		g.lineWidth = 1.2;
		g.strokeStyle = OL;
		g.stroke();
		g.beginPath();
		g.arc(0, 0, 4.3, 0, TAU);
		g.fillStyle = "#e0b070";
		g.fill();
		g.strokeStyle = "#a8612a";
		g.lineWidth = .7;
		g.beginPath();
		g.arc(0, 0, 2.6, 0, TAU);
		g.moveTo(0, 0);
		g.lineTo(3.8, 0);
		g.stroke();
		g.restore();
	}
	/** Sticky Goo puddles: from each puddle's level down to the land, wobbling, with bubbles. */
	function drawGoo(tt) {
		if (!goo.length) return;
		for (const p of goo) {
			const lv = p.level * 3;
			g.beginPath();
			let any = false;
			for (let c = p.c0; c <= p.c1; c++) {
				const top = tops[c] * 3;
				if (top <= lv) continue;
				any = true;
				g.rect(c * 3 - .1, lv, 3.2, top - lv + .5);
			}
			if (!any) continue;
			g.fillStyle = "rgba(95,211,90,.78)";
			g.fill();
			g.beginPath();
			for (let c = p.c0; c <= p.c1; c++) {
				if (tops[c] * 3 <= lv) continue;
				const w = opts.lessMotion ? 0 : Math.sin(tt * 3 + c * .7) * .6;
				g.rect(c * 3 - .1, lv - 1 + w, 3.2, 1.4);
			}
			g.fillStyle = "#c8ff9a";
			g.fill();
			if (!opts.lessMotion && !simpleNow()) {
				const span = p.c1 - p.c0 + 1;
				for (let k = 0; k < Math.min(4, span); k++) {
					const ph = (tt * .6 + k * .37) % 1;
					const c = p.c0 + (k * 7 + 3) % span;
					if (tops[c] * 3 <= lv) continue;
					g.beginPath();
					g.arc(c * 3 + 1.5, lv + 3 - ph * 5, .8 + ph, 0, TAU);
					g.strokeStyle = `rgba(230,255,210,${(1 - ph).toFixed(2)})`;
					g.lineWidth = .6;
					g.stroke();
				}
			}
		}
	}
	function offscreenMarker(s, alpha, camY) {
		const [x, y] = leadAt(s, lerp(s.pt, s.t, alpha));
		const top = (L.insets.top - L.oy) / L.s + camY;
		if (y > top + 4) return;
		const sz = Math.max(5, 9 / L.s);
		const my = top + sz * 1.6;
		g.save();
		g.translate(clamp(x, sz, 960 - sz), my);
		g.beginPath();
		g.moveTo(0, -sz);
		g.lineTo(sz * .9, sz * .7);
		g.lineTo(-sz * .9, sz * .7);
		g.closePath();
		g.fillStyle = "#ffffff";
		g.fill();
		g.lineWidth = sz * .25;
		g.strokeStyle = OL;
		g.stroke();
		g.restore();
	}
	function drawWeather(tt) {
		const P = weather;
		const s = L.s;
		if (pal.weather === "leaves") for (const p of P) {
			g.save();
			g.translate(p.x, p.y);
			g.rotate(p.ph);
			g.scale(1, Math.sin(p.ph * 1.7));
			g.beginPath();
			g.ellipse(0, 0, (5 * p.z + 2) * s, (2.2 * p.z + .9) * s, 0, 0, TAU);
			g.fillStyle = p.c;
			g.fill();
			g.restore();
		}
		else if (pal.weather === "snow") {
			g.fillStyle = "rgba(255,255,255,.92)";
			g.beginPath();
			for (const p of P) {
				const r = (.8 + 1.7 * p.z) * s;
				g.moveTo(p.x + r, p.y);
				g.arc(p.x, p.y, r, 0, TAU);
			}
			g.fill();
		} else if (pal.weather === "sand") {
			g.strokeStyle = "rgba(255,236,196,.55)";
			g.lineWidth = Math.max(1, 1.2 * s);
			g.beginPath();
			const ws = wind / Math.max(1, WORLD_WIND_MAX[world]);
			for (const p of P) {
				const l = (8 + Math.abs(ws) * 18) * p.z * s * (Math.sign(ws) || 1);
				g.moveTo(p.x, p.y);
				g.lineTo(p.x - l, p.y);
			}
			g.stroke();
		} else for (const p of P) {
			g.fillStyle = `rgba(255,220,150,${(.35 + .35 * Math.sin(tt * 2 + p.ph)).toFixed(3)})`;
			g.beginPath();
			g.arc(p.x, p.y, (1 + p.z) * s, 0, TAU);
			g.fill();
		}
	}
	function finishShow() {
		if (!show) return;
		const s = show;
		show = null;
		s.resolve();
	}
	function finishAims() {
		for (const a of archers) if (a.aimAnim) {
			const an = a.aimAnim;
			a.aimAnim = null;
			setPose(a, an.to, an.toPull);
			an.resolve();
		}
	}
	const view = {
		setRound(round) {
			if (disposed) return;
			finishShow();
			finishAims();
			fx.clear();
			celebrating = null;
			celebrateT = 0;
			const worldChanged = round.world !== world || !hasRound;
			world = round.world;
			pal = WORLDS[world];
			wind = round.wind;
			hasRound = true;
			if (worldChanged) layers = null;
			rebuildLayers();
			land = new LandArt(L, world, pal, round.land.cells, simpleNow());
			goo = round.goo;
			computeTops(round.land.cells);
			let best = 160;
			const a0 = Math.floor(round.archers[0].x / 3) + 8, a1 = Math.floor(round.archers[1].x / 3) - 8;
			for (let c = Math.max(4, a0); c <= Math.min(315, a1); c++) if (tops[c] < tops[best]) best = c;
			windsockCol = best;
			windsockY = surfaceY(best * 3 + 1.5);
			initAmbient();
			cam.y = cam.py = 0;
			for (let i = 0; i < 2; i++) {
				const a = archers[i], src = round.archers[i];
				a.x = a.px = src.x;
				a.y = a.py = src.y;
				a.visible = !src.popped;
				a.popped = src.popped;
				a.health = a.shownHealth = src.health;
				a.shield = a.shownShield = src.shield;
				a.shieldMax = Math.max(1, src.guard ? shieldSoak(src.guard) : src.shield);
				a.guard = src.guard ?? null;
				a.bubble = !!src.bubble;
				a.bubbleFlash = 0;
				a.shards = false;
				a.umbrella = false;
				a.fig.bow = src.bow ?? "starter";
				a.fig.century = opts.century && lookOf(i) === "hero";
				a.path = null;
				a.pendingPop = false;
				const f = a.fig;
				f.hitT = 0;
				f.squash = 0;
				f.stringWob = 0;
				f.dizzy = 0;
				f.koT = -1;
				f.cheer = 0;
				f.hasArrow = true;
				f.arrowLook = i === 0 ? "arrow" : "bot";
				setPose(a, i === 0 ? 45 : 135, 0);
				if (opts.lessMotion) a.lift = 0;
				else {
					a.lift = 220;
					a.liftV = 0;
					a.liftDelay = .15 + i * .18;
				}
			}
			quietUntil = t + 1.5;
		},
		setAim(player, angle, pull) {
			const a = archers[player];
			if (!a) return;
			if (a.aimAnim) {
				const an = a.aimAnim;
				a.aimAnim = null;
				an.resolve();
			}
			setPose(a, angle, pull);
		},
		aimTo(player, angle, pull, ms) {
			const a = archers[player];
			if (!a || disposed) return Promise.resolve();
			if (a.aimAnim) {
				const an = a.aimAnim;
				a.aimAnim = null;
				an.resolve();
			}
			return new Promise((resolve) => {
				a.aimAnim = {
					from: a.angle,
					to: angle,
					fromPull: a.fig.draw,
					toPull: pull,
					t: 0,
					dur: Math.max(0, ms) / 1e3,
					resolve
				};
			});
		},
		setTurn(player) {
			turn = player;
		},
		playShot(sh) {
			if (disposed) return Promise.resolve();
			finishShow();
			finishAims();
			return new Promise((resolve) => {
				const rec = sh.record;
				const look = arrowLook(rec.shot.arrow, sh.player, lookOf(sh.player) === "bot");
				const shooter = archers[sh.player];
				if (!rec.shot.pass) {
					setPose(shooter, rec.shot.angle, 0);
					shooter.fig.hasArrow = false;
					shooter.fig.arrowLook = look;
					shooter.fig.stringWob = 1;
				}
				pendingBefore = {
					land: copyLand(sh.landBefore),
					archers: [{ ...sh.archersBefore[0] }, { ...sh.archersBefore[1] }]
				};
				if (land) {
					land.update(sh.landBefore.cells);
					computeTops(land.cells);
				}
				const { tracks, effects, end } = timeline(rec, sh.player);
				show = {
					rec,
					player: sh.player,
					look,
					tracks,
					effects,
					end,
					t: 0,
					pt: 0,
					impacted: false,
					afterT: 0,
					after: copyLand(sh.landAfter),
					work: copyLand(sh.landBefore),
					gooAfter: sh.gooAfter ?? null,
					blasts: 0,
					intermediate: null,
					strips: [],
					stripsDone: false,
					poofs: 0,
					poofAt: -10,
					resolve
				};
			});
		},
		celebrate(player) {
			if (!archers[player] || !archers[player].visible) return;
			celebrating = player;
			celebrateT = 0;
			fx.confetti(archers[player].x, archers[player].y - 30, 26);
		},
		resize(w, h, ins) {
			if (disposed) return;
			if (Math.max(1, w) === cssW && Math.max(1, h) === cssH && ins.top === insets.top && ins.bottom === insets.bottom && ins.left === insets.left && ins.right === insets.right && hasRound) return;
			cssW = Math.max(1, w);
			cssH = Math.max(1, h);
			insets = { ...ins };
			relayout();
			initAmbient();
		},
		setOptions(o) {
			const was = simpleNow();
			if (o.lessMotion !== void 0) opts.lessMotion = o.lessMotion;
			if (o.simple !== void 0) opts.simple = o.simple;
			if (o.century !== void 0) {
				opts.century = o.century;
				for (let i = 0; i < 2; i++) archers[i].fig.century = o.century && lookOf(i) === "hero";
			}
			if (o.names) opts.names = [...o.names];
			fx.gentle = opts.lessMotion;
			if (opts.lessMotion) {
				shake = 0;
				for (const a of archers) a.lift = 0;
			}
			if (simpleNow() !== was) {
				relayout();
				initAmbient();
			}
		},
		archerOnScreen(player) {
			const a = archers[player];
			if (!a || !hasRound || !a.visible) return null;
			return {
				x: L.ox + a.x * L.s,
				y: L.oy + (a.y - 15 - cam.y) * L.s
			};
		},
		stats() {
			return {
				fps,
				frameMs,
				quality: simpleNow() ? "simple" : "full",
				pixelRatio: L.ratio,
				particles: fx.parts.length,
				slowSwitches,
				layouts
			};
		},
		debugProfile() {
			profOn = true;
			const out = {};
			for (const k in prof) out[k] = Math.round(prof[k] * 100) / 100;
			return out;
		},
		dispose() {
			disposed = true;
			cancelAnimationFrame(raf);
			finishShow();
			finishAims();
			land = null;
			layers = null;
		}
	};
	fx.gentle = opts.lessMotion;
	fx.max = simpleNow() ? SIMPLE_PARTICLES : MAX_PARTICLES;
	relayout();
	initAmbient();
	raf = requestAnimationFrame(frame);
	return view;
}
//#endregion
export { createFightView };

import { o as keyName } from "./binds-K_6Dj2OC.js";
import { x as life, y as AWARD } from "./mount-BbIUjQ6O.js";
//#region src/games/boostball/engine/ui/glyphs.ts
var device = "keys";
var svg = (w, body, cls = "") => `<svg class="g ${cls}" viewBox="0 0 ${w} 32" style="aspect-ratio:${w}/32" aria-hidden="true">${body}</svg>`;
var RING = "<circle cx=\"16\" cy=\"16\" r=\"13.6\" fill=\"#0b0e16\" stroke=\"#fff\" stroke-width=\"1.9\"/>";
var face = (shape) => svg(32, RING + shape, "g-face");
var STROKE = "fill=\"none\" stroke=\"#fff\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"";
var PAD = {
	cross: face(`<path d="M10.6 10.6 21.4 21.4M21.4 10.6 10.6 21.4" ${STROKE}/>`),
	circle: face(`<circle cx="16" cy="16" r="6.3" ${STROKE}/>`),
	square: face(`<rect x="10.2" y="10.2" width="11.6" height="11.6" rx="0.8" ${STROKE}/>`),
	triangle: face(`<path d="M16 8.9 22.9 20.9H9.1Z" ${STROKE}/>`),
	l1: shoulder("L1", false),
	r1: shoulder("R1", false),
	l2: shoulder("L2", true),
	r2: shoulder("R2", true),
	ls: stick("L", ""),
	rs: stick("R", ""),
	lsX: stick("L", "x"),
	lsAll: stick("L", "all"),
	rsAll: stick("R", "all"),
	r3: stick("R", "press"),
	options: "<span class=\"g g-small\">OPTIONS</span>",
	share: "<span class=\"g g-small\">SHARE</span>",
	dpad: dpad("y"),
	dpadX: dpad("x"),
	dUp: dpad("up"),
	dDown: dpad("down"),
	dLeft: dpad("left"),
	dRight: dpad("right")
};
function shoulder(label, trigger) {
	return svg(40, `${trigger ? "<path d=\"M5 25.5V14.5C5 8.4 9.9 3.5 16 3.5h8c6.1 0 11 4.9 11 11v11a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3Z\" fill=\"#0b0e16\" stroke=\"#fff\" stroke-width=\"1.9\"/>" : "<rect x=\"3\" y=\"7.5\" width=\"34\" height=\"17\" rx=\"6.5\" fill=\"#0b0e16\" stroke=\"#fff\" stroke-width=\"1.9\"/>"}<text x="20" y="${trigger ? 22.6 : 21}" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">${label}</text>`, "g-shoulder");
}
function stick(label, mode) {
	const tri = (x, y, r) => `<path d="M0-2.3 2.5 1.5H-2.5Z" transform="translate(${x} ${y}) rotate(${r})" fill="#fff"/>`;
	let extra = "";
	let w = 32, cx = 16;
	const small = mode === "x" || mode === "all";
	if (small) {
		w = 44;
		cx = 22;
		extra += tri(4.4, 16, -90) + tri(39.6, 16, 90);
	}
	if (mode === "all") extra += tri(22, 2.3, 0) + tri(22, 29.7, 180);
	const r = small ? 11.6 : 13.6;
	const cap = small ? 8 : mode === "press" ? 9.6 : 8.8;
	const ring = `<circle cx="${cx}" cy="16" r="${r}" fill="#0b0e16" stroke="#fff" stroke-width="${mode === "press" ? 3.2 : 1.9}"/>`;
	const capEl = `<circle cx="${cx}" cy="16" r="${cap}" fill="#fff"/>`;
	const txt = `<text x="${cx}" y="${small ? 20.9 : 21}" text-anchor="middle" font-size="14" font-weight="700" fill="#0b0e16">${mode === "press" ? label + "3" : label}</text>`;
	return svg(w, ring + capEl + txt + extra, "g-stick");
}
function dpad(mode) {
	const arm = (r, lit) => `<path d="M-4.2-13.2h8.4a1.6 1.6 0 0 1 1.6 1.6v6.4L0-1.2-5.8-5.2v-6.4a1.6 1.6 0 0 1 1.6-1.6Z" transform="translate(16 16) rotate(${r})" fill="${lit ? "#fff" : "#0b0e16"}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>`;
	const y = mode === "y", x = mode === "x";
	return svg(32, arm(0, y || mode === "up") + arm(180, y || mode === "down") + arm(90, x || mode === "right") + arm(270, x || mode === "left"), "g-dpad");
}
var key = (label, wide = false) => `<span class="g g-key${wide ? " wide" : ""}">${label}</span>`;
var arrow = (r) => `<span class="g g-key"><svg viewBox="0 0 16 16" class="g-arrow" aria-hidden="true"><path d="M8 3.2 13 11H3Z" transform="rotate(${r} 8 8)" fill="currentColor"/></svg></span>`;
var mouse = (side) => {
	return svg(24, `<rect x="3" y="2.5" width="18" height="27" rx="9" fill="#0b0e16" stroke="#fff" stroke-width="1.9"/>
    <path d="${side === "left" ? "M12 3.4V14H3.9v-2.5a8.1 8.1 0 0 1 8.1-8.1Z" : "M12 3.4V14h8.1v-2.5A8.1 8.1 0 0 0 12 3.4Z"}" fill="#fff"/>
    <path d="M3.5 14h17" stroke="#fff" stroke-width="1.6"/>`, "g-mouse");
};
var or = "<span class=\"g-or\">/</span>";
var plus = "<span class=\"g-or\">+</span>";
var KEYS = {
	drive: key("W"),
	brake: key("S"),
	steer: key("A") + key("D"),
	jump: key("K") + or + mouse("right"),
	jumpShort: key("K"),
	boost: key("J") + or + mouse("left"),
	powerslide: key("Shift", true),
	ballCam: key("Space", true),
	airSteer: key("W") + key("A") + key("S") + key("D"),
	airRoll: key("Shift", true),
	airRollLeft: key("Q"),
	airRollRight: key("E"),
	dodge: key("W") + key("A") + key("S") + key("D") + plus + key("K"),
	doubleJump: key("K") + key("K"),
	look: arrow(-90) + arrow(90),
	rearView: key("C"),
	pause: key("Esc", true),
	resetBall: key("Backspace", true),
	skip: key("K") + or + mouse("right"),
	fullscreen: key("F"),
	accept: key("Enter", true),
	back: key("Esc", true),
	navigate: arrow(0) + arrow(180),
	adjust: arrow(-90) + arrow(90),
	tabPrev: key("Q"),
	tabNext: key("E"),
	erase: key("Backspace", true),
	confirm: key("Enter", true),
	ballFront: key("1"),
	ballCar: key("2"),
	ballPass: key("3"),
	ballPop: key("4"),
	ballShot: key("5")
};
var PADS = {
	drive: PAD.r2,
	brake: PAD.l2,
	steer: PAD.lsX,
	jump: PAD.cross,
	jumpShort: PAD.cross,
	boost: PAD.circle,
	powerslide: PAD.square,
	ballCam: PAD.triangle,
	airSteer: PAD.lsAll,
	airRoll: PAD.l2,
	airRollLeft: PAD.l1,
	airRollRight: PAD.r1,
	dodge: PAD.lsAll + plus + PAD.cross,
	doubleJump: PAD.cross + PAD.cross,
	look: PAD.rsAll,
	rearView: PAD.r3,
	pause: PAD.options,
	resetBall: PAD.dLeft,
	skip: PAD.cross,
	fullscreen: "",
	accept: PAD.cross,
	back: PAD.circle,
	navigate: PAD.dpad,
	adjust: PAD.dpadX,
	tabPrev: PAD.l1,
	tabNext: PAD.r1,
	erase: PAD.square,
	confirm: PAD.triangle,
	ballFront: PAD.dDown,
	ballCar: PAD.dUp,
	ballPass: PAD.dLeft,
	ballPop: PAD.dRight,
	ballShot: ""
};
var binds = null;
var padStyle = "ps";
function setBinds(b) {
	binds = b;
}
var xface = (letter, colour) => svg(32, `<circle cx="16" cy="16" r="13.6" fill="#0b0e16" stroke="${colour}" stroke-width="1.9"/><text x="16" y="21.4" text-anchor="middle" font-size="15" font-weight="700" fill="${colour}">${letter}</text>`, "g-face");
var XBOX = {
	0: xface("A", "#5ecf5e"),
	1: xface("B", "#f0524f"),
	2: xface("X", "#4f9df0"),
	3: xface("Y", "#f2c43c"),
	4: shoulder("LB", false),
	5: shoulder("RB", false),
	6: shoulder("LT", true),
	7: shoulder("RT", true),
	8: "<span class=\"g g-small\">VIEW</span>",
	9: "<span class=\"g g-small\">MENU</span>",
	10: stick("L", "press"),
	11: stick("R", "press")
};
var PSB = {
	0: PAD.cross,
	1: PAD.circle,
	2: PAD.square,
	3: PAD.triangle,
	4: PAD.l1,
	5: PAD.r1,
	6: PAD.l2,
	7: PAD.r2,
	8: PAD.share,
	9: PAD.options,
	10: stick("L", "press"),
	11: PAD.r3
};
var DPAD = {
	12: PAD.dUp,
	13: PAD.dDown,
	14: PAD.dLeft,
	15: PAD.dRight
};
function padButton(i, style = padStyle) {
	return DPAD[i] ?? (style === "xbox" ? XBOX : PSB)[i] ?? `<span class="g g-small">B${i}</span>`;
}
function keyCap(code) {
	if (code === "Mouse0") return mouse("left");
	if (code === "Mouse2") return mouse("right");
	const n = keyName(code);
	if (code === "ArrowUp") return arrow(0);
	if (code === "ArrowDown") return arrow(180);
	if (code === "ArrowLeft") return arrow(-90);
	if (code === "ArrowRight") return arrow(90);
	return key(n, n.length > 1);
}
function bound(a, d) {
	if (!binds) return "";
	return d === "pad" ? binds.pad[a].map((i) => padButton(i)).join(or) : binds.keys[a].map(keyCap).join(or);
}
var first = (a, d) => {
	if (!binds) return "";
	return d === "pad" ? binds.pad[a][0] !== void 0 ? padButton(binds.pad[a][0]) : "" : binds.keys[a][0] ? keyCap(binds.keys[a][0]) : "";
};
var FROM_BINDS = {
	drive: (d) => first("forward", d),
	brake: (d) => first("reverse", d),
	jump: (d) => bound("jump", d),
	jumpShort: (d) => first("jump", d),
	skip: (d) => bound("jump", d),
	boost: (d) => bound("boost", d),
	powerslide: (d) => first("powerslide", d),
	ballCam: (d) => first("ballCam", d),
	airRoll: (d) => first("airRoll", d),
	airRollLeft: (d) => first("airRollLeft", d),
	airRollRight: (d) => first("airRollRight", d),
	doubleJump: (d) => first("jump", d) + first("jump", d),
	rearView: (d) => first("rearView", d),
	resetBall: (d) => first("reset", d),
	ballFront: (d) => first("fpFront", d),
	ballCar: (d) => first("fpCar", d),
	ballPop: (d) => first("fpPop", d),
	ballShot: (d) => first("fpShot", d)
};
var FROM_BINDS_KEYS = {
	steer: () => first("steerLeft", "keys") + first("steerRight", "keys"),
	airSteer: () => first("pitchDown", "keys") + first("steerLeft", "keys") + first("pitchUp", "keys") + first("steerRight", "keys"),
	dodge: () => first("pitchDown", "keys") + first("steerLeft", "keys") + first("pitchUp", "keys") + first("steerRight", "keys") + plus + first("jump", "keys"),
	look: () => first("lookLeft", "keys") + first("lookRight", "keys")
};
function prompt(action, d = device) {
	if (binds) {
		if (d === "keys" && FROM_BINDS_KEYS[action]) return FROM_BINDS_KEYS[action]();
		if (d === "pad" && action === "dodge") return PAD.lsAll + plus + first("jump", "pad");
		const f = FROM_BINDS[action];
		if (f) return f(d);
	}
	if (d === "pad" && padStyle === "xbox") {
		const x = {
			accept: XBOX[0],
			back: XBOX[1],
			erase: XBOX[2],
			confirm: XBOX[3],
			tabPrev: XBOX[4],
			tabNext: XBOX[5],
			pause: XBOX[9]
		};
		if (x[action]) return x[action];
	}
	return (d === "pad" ? PADS : KEYS)[action];
}
function live(action, cls = "") {
	return `<span class="gp ${cls}" data-act="${action}">${prompt(action)}</span>`;
}
var ICON = {
	chevron: "<svg viewBox=\"0 0 16 16\" class=\"ic\" aria-hidden=\"true\"><path d=\"M10.2 3 5.2 8l5 5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
	check: "<svg viewBox=\"0 0 16 16\" class=\"ic\" aria-hidden=\"true\"><path d=\"M3 8.6 6.6 12 13 4.6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>",
	ballCam: "<svg viewBox=\"0 0 32 32\" class=\"ic\" aria-hidden=\"true\"><path d=\"M4 11V7a3 3 0 0 1 3-3h4M21 4h4a3 3 0 0 1 3 3v4M28 21v4a3 3 0 0 1-3 3h-4M11 28H7a3 3 0 0 1-3-3v-4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><circle cx=\"16\" cy=\"16\" r=\"5.6\" fill=\"currentColor\"/></svg>",
	infinity: "<svg viewBox=\"0 0 32 16\" class=\"ic\" aria-hidden=\"true\"><path d=\"M16 8c-2.4-3.2-4.4-5-7-5a5 5 0 0 0 0 10c2.6 0 4.6-1.800 7-5Zm0 0c2.400 3.200 4.400 5 7 5a5 5 0 0 0 0-10c-2.600 0-4.600 1.800-7 5Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linejoin=\"round\"/></svg>",
	note: "<svg viewBox=\"0 0 16 16\" class=\"ic\" aria-hidden=\"true\"><path d=\"M6 12.200V3.400l7-1.400v8.600\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><circle cx=\"4.200\" cy=\"12.200\" r=\"2\" fill=\"currentColor\"/><circle cx=\"11.200\" cy=\"10.600\" r=\"2\" fill=\"currentColor\"/></svg>",
	next: "<svg viewBox=\"0 0 16 16\" class=\"ic\" aria-hidden=\"true\"><path d=\"M3 3.200 10 8l-7 4.800Z\" fill=\"currentColor\"/><path d=\"M12.200 3v10\" stroke=\"currentColor\" stroke-width=\"2.200\" stroke-linecap=\"round\"/></svg>"
};
//#endregion
//#region src/games/boostball/engine/ui/dial.ts
var TAU = Math.PI * 2;
var rad$1 = (deg) => (deg - 90) * Math.PI / 180;
var css$1 = (c, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
var mixRGB = (a, b, t) => [
	a[0] + (b[0] - a[0]) * t,
	a[1] + (b[1] - a[1]) * t,
	a[2] + (b[2] - a[2]) * t
];
var WHITE$1 = [
	255,
	255,
	255
];
var Ring = class {
	cv;
	ctx;
	spec;
	face;
	lit = [];
	px = 0;
	a0;
	a1;
	stale = true;
	constructor(cv, spec) {
		this.cv = cv;
		this.ctx = cv.getContext("2d");
		this.spec = spec;
		this.a0 = rad$1(spec.start);
		this.a1 = rad$1(spec.start + spec.sweep);
		this.face = document.createElement("canvas");
		for (let i = 0; i < spec.palettes.length; i++) this.lit.push(document.createElement("canvas"));
	}
	invalidate() {
		this.stale = true;
	}
	sector(f) {
		const st = this.spec.steps;
		return st ? Math.min(st.r0.length - 1, Math.max(0, Math.floor(f * st.r0.length))) : 0;
	}
	rIn(f) {
		const st = this.spec.steps;
		return st ? st.r0[this.sector(f)] : this.spec.r0;
	}
	rOut(f) {
		const st = this.spec.steps;
		return st ? st.r1[this.sector(f)] : this.spec.r1;
	}
	rMax() {
		const st = this.spec.steps;
		return st ? Math.max(...st.r1) : this.spec.r1;
	}
	segPath(g, i, c, u) {
		const s = this.spec;
		const pitch = (this.a1 - this.a0) / s.segs;
		const a = this.a0 + (i + .5) * pitch;
		const ca = Math.cos(a), sa = Math.sin(a);
		const f = (i + .5) / s.segs;
		const r0 = this.rIn(f), r1 = this.rOut(f);
		const h0 = (pitch * r0 - s.gap) / 2, h1 = (pitch * r1 - s.gap) / 2;
		g.moveTo(c + (r0 * ca + h0 * sa) * u, c + (r0 * sa - h0 * ca) * u);
		g.lineTo(c + (r1 * ca + h1 * sa) * u, c + (r1 * sa - h1 * ca) * u);
		g.lineTo(c + (r1 * ca - h1 * sa) * u, c + (r1 * sa + h1 * ca) * u);
		g.lineTo(c + (r0 * ca - h0 * sa) * u, c + (r0 * sa + h0 * ca) * u);
		g.closePath();
	}
	build() {
		const size = this.cv.clientWidth;
		if (size < 8) return false;
		const px = Math.round(size * Math.min(2, window.devicePixelRatio || 1));
		this.stale = false;
		if (px === this.px) return true;
		this.px = px;
		const s = this.spec;
		const c = px / 2, u = px / 200;
		const closed = s.sweep >= 360;
		this.cv.width = px;
		this.cv.height = px;
		const f = this.face;
		f.width = px;
		f.height = px;
		const g = f.getContext("2d");
		const k0 = s.disc / 100;
		const grad = g.createRadialGradient(c, c, 0, c, c, 100 * u);
		grad.addColorStop(0, `rgba(11,17,32,${.9 * s.back})`);
		grad.addColorStop(k0 * .7, `rgba(6,9,16,${.86 * s.back})`);
		grad.addColorStop(k0, `rgba(4,6,11,${.66 * s.back})`);
		grad.addColorStop(k0 + (1 - k0) * .5, `rgba(3,5,9,${.24 * s.back})`);
		grad.addColorStop(1, "rgba(3,5,9,0)");
		g.fillStyle = grad;
		g.fillRect(0, 0, px, px);
		const guide = g.createLinearGradient(0, c - 100 * u, 0, c + 100 * u);
		guide.addColorStop(0, "rgba(255,255,255,0.42)");
		guide.addColorStop(.5, "rgba(255,255,255,0.2)");
		guide.addColorStop(1, "rgba(255,255,255,0.12)");
		g.strokeStyle = guide;
		g.lineWidth = .8 * u;
		g.beginPath();
		if (closed) g.arc(c, c, (this.rMax() + 3.1) * u, 0, TAU);
		else g.arc(c, c, (this.rMax() + 3.1) * u, this.a0, this.a1);
		g.stroke();
		if (!closed) for (const [a, f] of [[this.a0, 0], [this.a1, 1]]) {
			g.beginPath();
			g.moveTo(c + Math.cos(a) * (this.rIn(f) - 1) * u, c + Math.sin(a) * (this.rIn(f) - 1) * u);
			g.lineTo(c + Math.cos(a) * (this.rMax() + 5.6) * u, c + Math.sin(a) * (this.rMax() + 5.6) * u);
			g.stroke();
		}
		g.fillStyle = "rgba(255,255,255,0.12)";
		g.beginPath();
		for (let i = 0; i < s.segs; i++) this.segPath(g, i, c, u);
		g.fill();
		if (s.scale > 0) {
			g.strokeStyle = "rgba(255,255,255,0.2)";
			g.lineWidth = .9 * u;
			g.beginPath();
			g.arc(c, c, s.scale * u, this.a0, this.a1);
			g.stroke();
			for (let i = 0; i <= s.ticks; i++) {
				const big = i % s.major === 0;
				const a = this.a0 + (this.a1 - this.a0) * i / s.ticks;
				const ra = (s.scale - (big ? 5.2 : 2.4)) * u, rb = (s.scale + .45) * u;
				g.strokeStyle = big ? "rgba(255,255,255,0.62)" : "rgba(255,255,255,0.26)";
				g.lineWidth = (big ? 1.3 : .9) * u;
				g.beginPath();
				g.moveTo(c + Math.cos(a) * ra, c + Math.sin(a) * ra);
				g.lineTo(c + Math.cos(a) * rb, c + Math.sin(a) * rb);
				g.stroke();
			}
		}
		for (let p = 0; p < s.palettes.length; p++) {
			const pal = s.palettes[p];
			const l = this.lit[p];
			l.width = px;
			l.height = px;
			const k = l.getContext("2d");
			const pitch = (this.a1 - this.a0) / s.segs;
			k.shadowColor = css$1(pal.glow, .95);
			k.shadowBlur = 11 * u;
			for (let i = 0; i < s.segs; i++) {
				k.fillStyle = css$1(mixRGB(pal.from, pal.to, s.segs > 1 ? i / (s.segs - 1) : 1));
				k.beginPath();
				this.segPath(k, i, c, u);
				k.fill();
			}
			k.shadowColor = "transparent";
			k.shadowBlur = 0;
			for (let i = 0; i < s.segs; i++) {
				const col = mixRGB(pal.from, pal.to, s.segs > 1 ? i / (s.segs - 1) : 1);
				const a = this.a0 + (i + .5) * pitch;
				const f = (i + .5) / s.segs, r0 = this.rIn(f), r1 = this.rOut(f);
				const lg = k.createLinearGradient(c + Math.cos(a) * r0 * u, c + Math.sin(a) * r0 * u, c + Math.cos(a) * r1 * u, c + Math.sin(a) * r1 * u);
				lg.addColorStop(0, css$1(mixRGB(col, WHITE$1, .04)));
				lg.addColorStop(1, css$1(mixRGB(col, WHITE$1, .52)));
				k.fillStyle = lg;
				k.beginPath();
				this.segPath(k, i, c, u);
				k.fill();
			}
		}
		return true;
	}
	draw(v, o) {
		if (this.stale && !this.build()) return false;
		const g = this.ctx, px = this.px, c = px / 2, u = px / 200, s = this.spec;
		v = v < 0 ? 0 : v > 1 ? 1 : v;
		const av = this.a0 + (this.a1 - this.a0) * v;
		const closed = s.sweep >= 360;
		const pal = s.palettes[o.mix > .5 && s.palettes.length > 1 ? 1 : 0];
		g.clearRect(0, 0, px, px);
		g.drawImage(this.face, 0, 0);
		const high = o.high ?? 0;
		if (high > .01) {
			const rr = (this.rIn(0) - 2) * u;
			const hg = g.createRadialGradient(c, c, 0, c, c, rr);
			hg.addColorStop(0, "rgba(255,255,255," + (.3 * high).toFixed(3) + ")");
			hg.addColorStop(.55, "rgba(255,255,255," + (.12 * high).toFixed(3) + ")");
			hg.addColorStop(1, "rgba(255,255,255,0)");
			g.fillStyle = hg;
			g.beginPath();
			g.arc(c, c, rr, 0, TAU);
			g.fill();
		}
		if (v > 5e-4) {
			g.save();
			g.beginPath();
			g.moveTo(c, c);
			g.arc(c, c, 100 * u, closed ? this.a0 : this.a0 - .22, v > .9995 && !closed ? this.a1 + .22 : av);
			g.closePath();
			g.clip();
			if (o.mix < .995 || this.lit.length < 2) {
				g.globalAlpha = this.lit.length < 2 ? 1 : 1 - o.mix;
				g.drawImage(this.lit[0], 0, 0);
			}
			if (o.mix > .005 && this.lit.length > 1) {
				g.globalAlpha = o.mix;
				g.drawImage(this.lit[1], 0, 0);
			}
			const hot = this.lit[o.mix > .5 && this.lit.length > 1 ? 1 : 0];
			if (o.pulse > .01) {
				g.globalCompositeOperation = "lighter";
				g.globalAlpha = Math.min(1, o.pulse);
				g.drawImage(hot, 0, 0);
			}
			if (o.burn > .01) {
				g.beginPath();
				g.moveTo(c, c);
				g.arc(c, c, 100 * u, Math.max(this.a0 - .22, av - .5), av);
				g.closePath();
				g.clip();
				g.globalCompositeOperation = "lighter";
				g.globalAlpha = o.burn * .75;
				g.drawImage(hot, 0, 0);
			}
			g.restore();
			const st = s.steps;
			if (st) {
				g.save();
				g.strokeStyle = "rgba(255,255,255,0.92)";
				g.lineWidth = 1.05 * u;
				g.shadowColor = "rgba(255,255,255,0.5)";
				g.shadowBlur = 2.5 * u;
				const n = st.r0.length;
				for (let k = 0; k < n; k++) {
					const f0 = k / n, f1 = (k + 1) / n;
					if (v <= f0) break;
					const b0 = this.a0 + (this.a1 - this.a0) * f0, b1 = this.a0 + (this.a1 - this.a0) * Math.min(f1, v);
					const r = (st.r0[k] - .9) * u;
					g.beginPath();
					g.arc(c, c, r, b0, b1);
					g.stroke();
					if (v > f1 && k < n - 1) {
						const a = this.a0 + (this.a1 - this.a0) * f1, r2 = (st.r0[k + 1] - .9) * u;
						g.beginPath();
						g.moveTo(c + Math.cos(a) * r, c + Math.sin(a) * r);
						g.lineTo(c + Math.cos(a) * r2, c + Math.sin(a) * r2);
						g.stroke();
					}
				}
				g.restore();
			}
			if (s.scale > 0) {
				g.strokeStyle = css$1(mixRGB(mixRGB(pal.from, pal.to, v), WHITE$1, .25));
				g.lineWidth = 1.7 * u;
				g.beginPath();
				g.arc(c, c, s.scale * u, this.a0, av);
				g.stroke();
			}
		}
		if (o.rail > .01) {
			g.save();
			g.globalAlpha = o.rail;
			g.shadowColor = css$1(pal.glow, .9);
			g.shadowBlur = 5 * u;
			g.strokeStyle = css$1(mixRGB(pal.to, WHITE$1, .4));
			g.lineWidth = 1.1 * u;
			g.beginPath();
			if (closed) g.arc(c, c, (this.rMax() + 3.1) * u, 0, TAU);
			else g.arc(c, c, (this.rMax() + 3.1) * u, this.a0, this.a1);
			g.stroke();
			g.restore();
		}
		if (o.needle > .01) {
			const ra = (s.scale > 0 ? s.scale - 3.4 : s.r0 - 3) * u, rb = (this.rOut(Math.min(v, .9999)) + 2.6) * u;
			g.save();
			g.globalAlpha = o.needle;
			g.shadowColor = css$1(pal.glow, 1);
			g.shadowBlur = (5 + 5 * o.burn) * u;
			g.strokeStyle = "#fff";
			g.lineWidth = 1.5 * u;
			g.lineCap = "butt";
			g.beginPath();
			g.moveTo(c + Math.cos(av) * ra, c + Math.sin(av) * ra);
			g.lineTo(c + Math.cos(av) * rb, c + Math.sin(av) * rb);
			g.stroke();
			g.restore();
		}
		if (o.pulse > .01) {
			g.save();
			g.globalAlpha = o.pulse * .75;
			g.strokeStyle = "#fff";
			g.lineWidth = 1.3 * u;
			g.beginPath();
			g.arc(c, c, Math.min(99, this.rMax() + 4.5 + (1 - o.pulse) * 9) * u, 0, TAU);
			g.stroke();
			g.restore();
		}
		return true;
	}
};
//#endregion
//#region src/games/boostball/engine/ui/boostdial.ts
var START = 180;
var END = 405;
var EDGES = [
	180,
	220,
	265,
	315,
	360,
	405
];
var R_IN = [
	.9,
	.945,
	.985,
	1.005,
	1.075
];
var THICK = [
	.1,
	.135,
	.165,
	.195,
	.27
];
var BLOCK = [
	3.1,
	3.1,
	3.2,
	3.3,
	4.1
];
var PITCH = 5;
var O = 62.5;
var rad = (deg) => (deg - 90) * Math.PI / 180;
var css = (c, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
var mix = (a, b, t) => [
	a[0] + (b[0] - a[0]) * t,
	a[1] + (b[1] - a[1]) * t,
	a[2] + (b[2] - a[2]) * t
];
var WHITE = [
	255,
	255,
	255
];
var BLOCKS = (() => {
	const out = [];
	for (let t = 0; t < 5; t++) {
		const s0 = EDGES[t], s1 = EDGES[t + 1];
		const n = Math.round((s1 - s0) / PITCH), step = (s1 - s0) / n;
		for (let k = 0; k < n; k++) {
			const mid = s0 + step * (k + .5), w = BLOCK[t];
			out.push({
				a0: mid - w / 2,
				a1: mid + w / 2,
				seg: t,
				f0: (s0 + step * k - START) / 225,
				f1: (s0 + step * (k + 1) - START) / 225
			});
		}
	}
	return out;
})();
var BoostDial = class {
	cv;
	ctx;
	palettes;
	face;
	px = 0;
	stale = true;
	constructor(cv, palettes) {
		this.cv = cv;
		this.ctx = cv.getContext("2d");
		this.palettes = palettes;
		this.face = document.createElement("canvas");
	}
	invalidate() {
		this.stale = true;
	}
	build() {
		const size = this.cv.clientWidth;
		if (size < 8) return false;
		const px = Math.round(size * Math.min(2, window.devicePixelRatio || 1));
		this.stale = false;
		if (px === this.px) return true;
		this.px = px;
		this.cv.width = px;
		this.cv.height = px;
		const f = this.face;
		f.width = px;
		f.height = px;
		const g = f.getContext("2d");
		const c = px / 2, u = px / 200, o = O * u;
		const grad = g.createRadialGradient(c, c, 0, c, c, 100 * u);
		grad.addColorStop(0, "rgba(11,17,32,0.9)");
		grad.addColorStop(.62, "rgba(6,9,16,0.86)");
		grad.addColorStop(.88, "rgba(4,6,11,0.66)");
		grad.addColorStop(.94, "rgba(3,5,9,0.24)");
		grad.addColorStop(1, "rgba(3,5,9,0)");
		g.fillStyle = grad;
		g.fillRect(0, 0, px, px);
		g.strokeStyle = "rgba(190,206,235,0.62)";
		g.lineWidth = o * .018;
		g.lineCap = "butt";
		g.beginPath();
		g.arc(c, c, o, rad(START), rad(END));
		g.stroke();
		EDGES.forEach((e, i) => {
			const long = e === 360 || e === 405, first = i === 0;
			const r2 = o * (long ? 1.42 : first ? 1.22 : 1.13);
			const a = rad(e);
			g.beginPath();
			g.moveTo(c + Math.cos(a) * o, c + Math.sin(a) * o);
			g.lineTo(c + Math.cos(a) * r2, c + Math.sin(a) * r2);
			g.stroke();
			if (!first && e !== 405) {
				g.beginPath();
				g.arc(c + Math.cos(a) * o, c + Math.sin(a) * o, o * .022, 0, Math.PI * 2);
				g.fillStyle = "rgba(200,214,240,0.72)";
				g.fill();
			}
		});
		return true;
	}
	colour(p, blk) {
		if (blk.seg === 4) return {
			fill: WHITE,
			glow: mix(p.glow, WHITE, .6)
		};
		const a = Math.min(1, (blk.f0 + blk.f1) / 2 / .8);
		return {
			fill: mix(p.from, p.to, a),
			glow: mix(p.glow, p.to, a * .5)
		};
	}
	draw(v, o) {
		if (this.stale && !this.build()) return false;
		const g = this.ctx, px = this.px, c = px / 2, R = O * (px / 200);
		v = v < 0 ? 0 : v > 1 ? 1 : v;
		g.clearRect(0, 0, px, px);
		g.drawImage(this.face, 0, 0);
		const high = o.high ?? 0;
		if (high > .01) {
			const rr = R * .95;
			const hg = g.createRadialGradient(c, c, 0, c, c, rr);
			hg.addColorStop(0, "rgba(255,255,255," + (.3 * high).toFixed(3) + ")");
			hg.addColorStop(.5, "rgba(255,255,255," + (.13 * high).toFixed(3) + ")");
			hg.addColorStop(1, "rgba(255,255,255,0)");
			g.fillStyle = hg;
			g.beginPath();
			g.arc(c, c, rr, 0, Math.PI * 2);
			g.fill();
		}
		const p0 = this.palettes[0], p1 = this.palettes[1] ?? p0;
		const k = o.mix;
		const pal = {
			from: mix(p0.from, p1.from, k),
			to: mix(p0.to, p1.to, k),
			glow: mix(p0.glow, p1.glow, k)
		};
		for (const blk of BLOCKS) {
			const t = v <= blk.f0 ? 0 : v >= blk.f1 ? 1 : (v - blk.f0) / (blk.f1 - blk.f0);
			if (t <= 0) continue;
			const r0 = R * (R_IN[blk.seg] + .035), r1 = r0 + R * THICK[blk.seg];
			const col = this.colour(pal, blk);
			g.shadowColor = css(col.glow, .85);
			g.shadowBlur = R * .09;
			g.fillStyle = css(col.fill, t);
			g.beginPath();
			g.arc(c, c, r1, rad(blk.a0), rad(blk.a1));
			g.arc(c, c, r0, rad(blk.a1), rad(blk.a0), true);
			g.closePath();
			g.fill();
			if (o.pulse > .01) {
				g.globalCompositeOperation = "lighter";
				g.fillStyle = css(mix(col.fill, WHITE, .5), t * Math.min(1, o.pulse) * .8);
				g.fill();
				g.globalCompositeOperation = "source-over";
			}
		}
		g.shadowBlur = 0;
		if (v > 0) {
			const av = START + 225 * v;
			g.strokeStyle = "rgba(255,255,255,0.95)";
			g.lineWidth = R * .02;
			g.shadowColor = "rgba(255,255,255,0.5)";
			g.shadowBlur = R * .04;
			for (let t = 0; t < 5; t++) {
				const s0 = EDGES[t], s1 = Math.min(EDGES[t + 1], av);
				if (s1 <= s0) break;
				const r = R * R_IN[t];
				g.beginPath();
				g.arc(c, c, r, rad(s0), rad(s1));
				g.stroke();
				if (av > EDGES[t + 1] && t < 4) {
					const a = rad(EDGES[t + 1]), r2 = R * R_IN[t + 1];
					g.beginPath();
					g.moveTo(c + Math.cos(a) * r, c + Math.sin(a) * r);
					g.lineTo(c + Math.cos(a) * r2, c + Math.sin(a) * r2);
					g.stroke();
				}
			}
			g.shadowBlur = 0;
		}
		return true;
	}
};
//#endregion
//#region src/games/boostball/engine/ui/motion.ts
var clamp01 = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
var easeOut = (k) => 1 - (1 - k) * (1 - k) * (1 - k);
var approach = (v, t, dt, rate) => {
	const d = t - v;
	return Math.abs(d) < .004 ? t : v + d * (1 - Math.exp(-dt * rate));
};
var Style = class {
	last = "";
	node;
	prop;
	constructor(node, prop) {
		this.node = node;
		this.prop = prop;
	}
	set(v) {
		if (v === this.last) return;
		this.last = v;
		this.node.style[this.prop] = v;
	}
};
//#endregion
//#region src/games/boostball/engine/ui/hud.ts
var BOT_NAMES = [
	"Piston",
	"Nova",
	"Rivet",
	"Comet",
	"Axle",
	"Dynamo",
	"Sprocket",
	"Volt"
];
var TEAM_NAME = ["Blue", "Orange"];
var TEAM_CLASS = ["blue", "orange"];
var AWARD_DEFAULT = /* @__PURE__ */ new Set([
	"shot",
	"save",
	"epicSave",
	"goal",
	"assist"
]);
var AWARD_ALL = /* @__PURE__ */ new Set([
	...AWARD_DEFAULT,
	"clear",
	"centre"
]);
var escHtml = (s) => s.replace(/[&<>"]/g, (c) => ({
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;"
})[c]);
function statsTable(game, nameFor, mvp = -1, isBot = () => false) {
	const m = game.match, st = m.stats.players;
	const block = (team) => {
		const rows = game.world.cars.filter((c) => c.team === team).map((c) => ({
			c,
			s: st[c.id] ?? {
				score: 0,
				goals: 0,
				assists: 0,
				saves: 0,
				shots: 0,
				demos: 0
			}
		})).sort((a, b) => b.s.score - a.s.score).map(({ c, s }) => {
			const name = nameFor(c.id);
			const sub = c.id === mvp ? "<i class=\"st-mvp\">MVP</i>" : isBot(c.id) ? "<i class=\"st-sub\">Bot</i>" : "";
			return `<div class="st-r${c === game.player ? " you" : ""}"><span class="st-n"><i class="st-av">${escHtml(name.slice(0, 1))}</i><span class="st-nm"><span class="st-nn">${escHtml(name)}</span>${sub}</span></span><b>${s.score}</b><span>${s.goals}</span><span>${s.assists}</span><span>${s.saves}</span><span>${s.shots}</span></div>`;
		}).join("");
		return `<div class="st-t ${TEAM_CLASS[team]}"><div class="st-h"><span class="st-n"><em>${m.score[team]}</em>${TEAM_NAME[team]}</span><b>Score</b><span>Goals</span><span>Assists</span><span>Saves</span><span>Shots</span></div><div class="st-rows">${rows}</div></div>`;
	};
	const me = game.player.team;
	return `<div class="stats">${block(me)}${block(1 - me)}</div>`;
}
var botName = (id) => BOT_NAMES[id % BOT_NAMES.length];
var el = (root, sel) => root.querySelector(sel);
var Flag = class {
	on = null;
	node;
	name;
	constructor(node, name = "on") {
		this.node = node;
		this.name = name;
	}
	set(on) {
		if (on === this.on) return;
		this.on = on;
		this.node.classList.toggle(this.name, on);
	}
	get value() {
		return this.on === true;
	}
};
var Text = class {
	last = "\0";
	node;
	constructor(node) {
		this.node = node;
	}
	set(s) {
		if (s === this.last) return;
		this.last = s;
		this.node.textContent = s;
	}
};
var TRACK = [
	[.05, .19],
	[.95, .19],
	[.95, .54],
	[.69, .955],
	[.31, .955],
	[.05, .54]
];
var BOOST_RING = {
	segs: 50,
	start: 225,
	sweep: 270,
	r0: 70,
	r1: 84,
	gap: 2.5,
	disc: 88,
	back: 1,
	scale: 63.5,
	ticks: 20,
	major: 5,
	palettes: [{
		from: [
			26,
			104,
			255
		],
		to: [
			176,
			224,
			255
		],
		glow: [
			36,
			122,
			255
		]
	}, {
		from: [
			255,
			70,
			46
		],
		to: [
			255,
			178,
			76
		],
		glow: [
			255,
			84,
			40
		]
	}]
};
var COUNT_RING = {
	segs: 48,
	start: 0,
	sweep: 360,
	r0: 73,
	r1: 80,
	gap: 3.6,
	disc: 68,
	back: .86,
	scale: 0,
	ticks: 0,
	major: 1,
	palettes: [{
		from: [
			222,
			234,
			255
		],
		to: [
			255,
			255,
			255
		],
		glow: [
			110,
			165,
			255
		]
	}, {
		from: [
			255,
			255,
			255
		],
		to: [
			255,
			255,
			255
		],
		glow: [
			190,
			220,
			255
		]
	}]
};
var Hud = class {
	root;
	game;
	sb;
	sbOt;
	sbQuiet;
	sbLate;
	sbFinal;
	clock;
	sideL;
	sideR;
	sides = [];
	mins = [];
	minQ = [
		-1,
		-1,
		-1,
		-1,
		-1
	];
	lastSec = -999;
	leftTeam = 0;
	boost;
	boostLow;
	boostEmpty;
	boostHigh;
	boostRing;
	boostNum;
	boostShown = -1;
	lowMix = 0;
	fullMix = 0;
	burnMix = 0;
	highMix = 0;
	pulse = 0;
	pulseRate = 2;
	boostDraw = {
		mix: 0,
		needle: 1,
		rail: 0,
		pulse: 0,
		burn: 0
	};
	boostDrawn = [
		-1,
		-1,
		-1,
		-1,
		-1,
		-1
	];
	bc;
	bcLit;
	count;
	countEl;
	countText;
	countTime = 0;
	countRing;
	countN = 3;
	countLeft = 0;
	countAge = 9;
	countDrawn = -1;
	countTf;
	countOp;
	countDraw = {
		mix: 0,
		needle: 0,
		rail: 0,
		pulse: 0,
		burn: 0
	};
	banner;
	bannerEl;
	bannerT;
	bannerWho;
	bannerX;
	bannerSolo;
	bannerTime = 0;
	bannerAge = 9;
	bannerTeam = "";
	bannerWTf;
	bannerWOp;
	bannerLTf;
	bannerRTf;
	bannerSOp;
	toast;
	toastT;
	toastTime = 0;
	toastBig;
	arrow;
	arrowEl;
	marker;
	markerEl;
	markerT;
	platesEl;
	plates = [];
	respawn;
	respawnN;
	respawnRing;
	respawnDrawn = -1;
	respawnDraw = {
		mix: 0,
		needle: 0,
		rail: 0,
		pulse: 0,
		burn: 0
	};
	replay;
	replayLine;
	replaySpeed;
	replayTeam = "";
	replayEl;
	replayBlack;
	replayAge = 9;
	replayFade = .32;
	wasReplaying = false;
	strip;
	stripInf;
	W = 1280;
	H = 720;
	suppressStrip = false;
	nameOf = null;
	awEl;
	feedEl;
	boardEl;
	awSeq = -1;
	boardAt = 0;
	resultShown = false;
	constructor(parent) {
		const root = document.createElement("div");
		root.className = "hud";
		root.innerHTML = `
      <i class="rp-black"></i>
      <div class="plates"></div>
      <div class="marker"><span class="marker-t"></span><i></i></div>
      <div class="arrow"><svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M24 2.500 33.500 15h-19Z" fill="#fff"/>
        <circle cx="24" cy="28" r="11.500" fill="#0b0e16" stroke="#fff" stroke-width="2.400"/>
        <circle cx="24" cy="28" r="4.600" fill="#fff"/></svg></div>
      <div class="sb">
        <div class="sb-row">
          <div class="sb-side l"><i class="sb-flash"></i><b class="sb-prev"></b><span class="sb-score">0</span><i class="sb-you"></i></div>
          <div class="sb-clock"><span class="sb-time">5:00</span><span class="sb-mins"><i></i><i></i><i></i><i></i><i></i></span></div>
          <div class="sb-side r"><i class="sb-flash"></i><b class="sb-prev"></b><span class="sb-score">0</span></div>
        </div>
        <div class="sb-ot">Overtime</div>
      </div>
      <div class="toast"><span class="toast-t"></span></div>
      <div class="aw"></div>
      <div class="feed"></div>
      <div class="board"></div>
      <div class="stage">
        <div class="count"><canvas></canvas><span></span></div>
        <div class="banner">
          <div class="banner-t"><i class="banner-l"></i><span class="banner-w"></span><i class="banner-r"></i></div>
          <div class="banner-s"><span class="banner-who"></span><i></i><span class="banner-x"></span></div>
        </div>
      </div>
      <div class="respawn">
        <canvas></canvas>
        <div class="rs-n">3</div><div class="rs-l">Respawn</div>
      </div>
      <div class="replay">
        <div class="rp-tag"><i></i>Replay</div>
        <div class="rp-line"><span class="rp-who"></span><i></i><span class="rp-speed"></span></div>
        <div class="rp-skip">${live("skip")}<span>Skip</span></div>
      </div>
      <div class="strip">
        <div class="fp-grid">
          <div class="chip fp">${live("ballFront")}<span>Ball front</span></div>
          <div class="chip fp">${live("ballCar")}<span>Ball on car</span></div>
          <div class="chip fp">${live("ballPop")}<span>Pop up</span></div>
          <div class="chip fp keys-only">${live("ballShot")}<span>Shot</span></div>
          <div class="chip fp">${live("resetBall")}<span>Reset</span></div>
        </div>
        <div class="chip inf">${ICON.infinity}<span>Unlimited boost</span></div>
      </div>
      <div class="bc"><span class="bc-ic">${ICON.ballCam}</span><span class="bc-t">Ball cam</span>${live("ballCam")}</div>
      <div class="boost"><canvas></canvas><div class="b-num">100</div><div class="b-lab">Boost</div></div>`;
		parent.appendChild(root);
		this.root = root;
		this.awEl = el(root, ".aw");
		this.feedEl = el(root, ".feed");
		this.boardEl = el(root, ".board");
		this.sb = new Flag(el(root, ".sb"));
		this.sbOt = new Flag(el(root, ".sb"), "ot");
		this.sbQuiet = new Flag(el(root, ".sb"), "quiet");
		this.sbLate = new Flag(el(root, ".sb"), "late");
		this.sbFinal = new Flag(el(root, ".sb"), "final");
		this.sideL = el(root, ".sb-side.l");
		this.sideR = el(root, ".sb-side.r");
		for (const side of [this.sideL, this.sideR]) {
			const score = el(side, ".sb-score"), prev = el(side, ".sb-prev");
			this.sides.push({
				text: new Text(score),
				prev: new Text(prev),
				val: -1,
				age: -1,
				scoreTf: new Style(score, "transform"),
				scoreOp: new Style(score, "opacity"),
				prevTf: new Style(prev, "transform"),
				prevOp: new Style(prev, "opacity"),
				flashOp: new Style(el(side, ".sb-flash"), "opacity")
			});
		}
		this.mins = Array.from(root.querySelectorAll(".sb-mins i"));
		this.clock = new Text(el(root, ".sb-time"));
		this.boost = new Flag(el(root, ".boost"));
		this.boostLow = new Flag(el(root, ".boost"), "low");
		this.boostEmpty = new Flag(el(root, ".boost"), "empty");
		this.boostHigh = new Flag(el(root, ".boost"), "high");
		this.boostRing = new BoostDial(el(root, ".boost canvas"), BOOST_RING.palettes);
		this.boostNum = new Text(el(root, ".b-num"));
		this.bc = new Flag(el(root, ".bc"));
		this.bcLit = new Flag(el(root, ".bc"), "lit");
		this.countEl = el(root, ".count");
		this.count = new Flag(this.countEl);
		this.countText = new Text(el(this.countEl, "span"));
		this.countRing = new Ring(el(this.countEl, "canvas"), COUNT_RING);
		this.countTf = new Style(el(this.countEl, "span"), "transform");
		this.countOp = new Style(el(this.countEl, "span"), "opacity");
		this.bannerEl = el(root, ".banner");
		this.banner = new Flag(this.bannerEl);
		this.bannerT = new Text(el(root, ".banner-w"));
		this.bannerWho = new Text(el(root, ".banner-who"));
		this.bannerX = new Text(el(root, ".banner-x"));
		this.bannerSolo = new Flag(el(root, ".banner-s"), "solo");
		this.bannerWTf = new Style(el(root, ".banner-w"), "transform");
		this.bannerWOp = new Style(el(root, ".banner-w"), "opacity");
		this.bannerLTf = new Style(el(root, ".banner-l"), "transform");
		this.bannerRTf = new Style(el(root, ".banner-r"), "transform");
		this.bannerSOp = new Style(el(root, ".banner-s"), "opacity");
		this.toast = new Flag(el(root, ".toast"));
		this.toastBig = new Flag(el(root, ".toast"), "big");
		this.toastT = new Text(el(root, ".toast-t"));
		this.arrowEl = el(root, ".arrow");
		this.arrow = new Flag(this.arrowEl);
		this.markerEl = el(root, ".marker");
		this.marker = new Flag(this.markerEl);
		this.markerT = new Text(el(root, ".marker-t"));
		this.platesEl = el(root, ".plates");
		this.respawn = new Flag(el(root, ".respawn"));
		this.respawnN = new Text(el(root, ".rs-n"));
		this.respawnRing = new Ring(el(root, ".respawn canvas"), COUNT_RING);
		this.replayEl = el(root, ".replay");
		this.replay = new Flag(this.replayEl);
		this.replayLine = new Text(el(root, ".rp-who"));
		this.replaySpeed = new Text(el(root, ".rp-speed"));
		this.replayBlack = new Style(el(root, ".rp-black"), "opacity");
		this.strip = new Flag(el(root, ".strip"));
		this.stripInf = new Flag(el(root, ".chip.inf"));
		this.resize();
		window.addEventListener("resize", () => this.resize(), { signal: life.signal });
	}
	resize() {
		this.W = window.innerWidth;
		this.H = window.innerHeight;
		this.boostRing.invalidate();
		this.countRing.invalidate();
		this.respawnRing.invalidate();
		this.boostDrawn[0] = this.countDrawn = this.respawnDrawn = -1;
	}
	reset(game, fresh) {
		this.game = game;
		this.awSeq = -1;
		this.awEl.textContent = "";
		this.feedEl.textContent = "";
		this.leftTeam = game.player.team;
		const lt = this.leftTeam, rt = 1 - lt;
		this.sideL.className = `sb-side l ${TEAM_CLASS[lt]}`;
		this.sideR.className = `sb-side r ${TEAM_CLASS[rt]}`;
		this.platesEl.textContent = "";
		this.plates = [];
		for (const car of game.world.cars) {
			if (car === game.player) continue;
			const node = document.createElement("div");
			node.className = `plate ${TEAM_CLASS[car.team]}`;
			this.platesEl.appendChild(node);
			this.plates.push({
				car: car.id,
				node,
				shown: new Flag(node),
				x: -1,
				y: -1,
				s: -1,
				w: 0,
				h: 0,
				tx: 0,
				ty: 0,
				dist: 0,
				ok: false
			});
		}
		this.relabel();
		if (fresh) {
			this.lastSec = -999;
			this.minQ.fill(-1);
			this.boostShown = -1;
			this.pulse = 0;
			this.countTime = this.bannerTime = this.toastTime = 0;
			for (const sd of this.sides) {
				sd.val = -1;
				this.settle(sd);
			}
			this.count.set(false);
			this.banner.set(false);
			this.toast.set(false);
			this.resultShown = false;
		}
	}
	relabel() {
		for (const pl of this.plates) {
			const person = this.nameOf?.(pl.car) ?? null;
			const html = person !== null ? `<span class="plate-name">${person.replace(/[&<>"]/g, (c) => ({
				"&": "&amp;",
				"<": "&lt;",
				">": "&gt;",
				"\"": "&quot;"
			})[c])}</span>` : `<span class="plate-name">${botName(pl.car)}</span>`;
			if (pl.node.innerHTML === html) continue;
			pl.node.innerHTML = html;
			pl.w = pl.node.offsetWidth;
			pl.h = pl.node.offsetHeight;
		}
	}
	onWorldEvent(e, game) {
		if (game.replaying) return;
		if (e.type === "pad" && e.car === game.player.id) {
			this.pulse = 1;
			this.pulseRate = e.big ? 1 / .6 : 1 / .36;
		}
	}
	onCarEvent(_car, _e, _game) {}
	onMatchEvent(e, game) {
		if (game.replaying && e.type !== "replayEnd" && e.type !== "kickoffReset") return;
		switch (e.type) {
			case "countdown":
				this.bannerTime = 0;
				this.countText.set(e.n === 0 ? "GO" : String(e.n));
				this.countEl.classList.toggle("go", e.n === 0);
				this.countN = e.n;
				this.countTime = e.n === 0 ? .75 : 1.04;
				this.countLeft = 1;
				this.countAge = 0;
				break;
			case "goal": {
				this.toastTime = 0;
				for (const old of Array.from(this.awEl.children)) {
					if (old.classList.contains("low")) continue;
					old.classList.add("out");
					setTimeout(() => old.remove(), 250);
				}
				const ownGoal = e.scorer < 0 || game.world.cars[e.scorer]?.team !== e.team;
				const speed = `${Math.round(e.speedKph)} km/h`;
				const scorer = game.world.cars[e.scorer];
				const name = e.scorer === game.player.id ? "You" : scorer && scorer.team === e.team ? this.nameOf?.(e.scorer) ?? botName(e.scorer) : TEAM_NAME[e.team];
				const who = ownGoal ? "Own goal" : `${name} scored`;
				if (game.match.mode !== "freeplay") this.showBanner("Goal", who, speed, TEAM_CLASS[e.team], 2.7);
				this.replayLine.set(who);
				this.replaySpeed.set(speed);
				this.replayTeam = TEAM_CLASS[e.team];
				break;
			}
			case "kickoffReset":
				this.bannerTime = Math.min(this.bannerTime, 0);
				break;
			case "replayStart":
				this.bannerTime = 0;
				break;
			case "message": {
				const n = Number(e.text);
				if (Number.isFinite(n) && e.text.trim() !== "") {
					this.toastT.set(e.text);
					this.toastBig.set(true);
					this.toastTime = .95;
				} else {
					this.toastT.set(e.text.replace(/\s+remaining$/i, ""));
					this.toastBig.set(false);
					this.toastTime = 3;
				}
				break;
			}
			case "overtime":
				this.toastTime = 0;
				this.showBanner("Overtime", "Next goal wins", "", "neutral", 2.6);
				break;
			case "ended":
				this.toastTime = 0;
				if (e.winner === -1) this.showBanner("It’s a draw", "Full time", "", TEAM_CLASS[game.player.team], 3.2);
				else this.showBanner(`${TEAM_NAME[e.winner]} wins`, e.winner === game.player.team ? "You win!" : "Good try!", "", TEAM_CLASS[e.winner], 3.2);
				this.resultShown = true;
		}
	}
	stats(game, isMatch, board) {
		const st = game.match.stats;
		if (!isMatch) this.awSeq = -1;
		else if (this.awSeq < 0) this.awSeq = st.seq;
		else if (st.seq !== this.awSeq) {
			for (const a of st.awards) {
				const d = a.seq - this.awSeq & 65535;
				if (d > 0 && d < 32768) this.award(a, game);
			}
			this.awSeq = st.seq;
		}
		this.boardEl.classList.toggle("on", board);
		if (board && performance.now() - this.boardAt > 200) {
			this.boardAt = performance.now();
			this.boardEl.innerHTML = statsTable(game, (c) => this.nameFor(game, c), -1, (c) => this.isBot(game, c));
		}
	}
	isBot(game, car) {
		return car !== game.player.id && !this.nameOf?.(car);
	}
	nameFor(game, car) {
		if (car === game.player.id) return "You";
		return this.nameOf?.(car) ?? botName(car);
	}
	award(a, game) {
		const car = game.world.cars[a.car];
		if (!car) return;
		const def = AWARD[a.kind];
		const big = a.kind === "goal" || a.kind === "epicSave";
		const show = game.settings.video.awards ?? "default";
		const shown = show === "all" ? AWARD_ALL : show === "default" ? AWARD_DEFAULT : null;
		if (a.car === game.player.id && shown?.has(a.kind) && def.points > 0 && a.kind !== "goal") {
			for (const old of Array.from(this.awEl.children)) {
				old.classList.add("out");
				setTimeout(() => old.remove(), 250);
			}
			const n = document.createElement("div");
			n.className = `aw-i${big ? " big" : ""}${a.kind === "assist" ? " low" : ""}`;
			n.innerHTML = `<span class="aw-l">${def.label}</span><span class="aw-p">+${def.points}</span>`;
			this.awEl.append(n);
			setTimeout(() => n.classList.add("out"), 1900);
			setTimeout(() => n.remove(), 2300);
		}
		if (show !== "off" && (a.kind === "goal" || a.kind === "assist" || a.kind === "save" || a.kind === "epicSave")) {
			const f = document.createElement("div");
			f.className = `fd-i ${TEAM_CLASS[car.team]}`;
			f.innerHTML = `<span class="fd-n">${escHtml(this.nameFor(game, a.car))}</span><span class="fd-k">${def.label}</span>`;
			this.feedEl.prepend(f);
			while (this.feedEl.children.length > 5) this.feedEl.lastElementChild?.remove();
			setTimeout(() => f.classList.add("out"), 4500);
			setTimeout(() => f.remove(), 4900);
		}
	}
	showBanner(title, who, extra, team, time) {
		this.countTime = 0;
		this.bannerT.set(title);
		this.bannerWho.set(who);
		this.bannerX.set(extra);
		this.bannerSolo.set(extra === "");
		if (team !== this.bannerTeam) {
			this.bannerEl.className = `banner ${team}${this.banner.value ? " on" : ""}`;
			this.bannerTeam = team;
		}
		this.bannerTime = time;
		this.bannerAge = 0;
	}
	settle(sd) {
		sd.age = -1;
		sd.scoreTf.set("");
		sd.scoreOp.set("");
		sd.prevTf.set("");
		sd.prevOp.set("0");
		sd.flashOp.set("0");
	}
	frame(game, dt, inPlay) {
		const m = game.match;
		const p = game.player;
		const isMatch = m.mode === "match";
		const replaying = game.replaying;
		this.stats(game, isMatch, inPlay && isMatch && !replaying && !!game.lastInput?.scoreboardHeld && m.phase !== "ended");
		this.root.classList.toggle("calm", replaying || m.phase === "ended" || !inPlay);
		this.sb.set(inPlay && isMatch);
		if (isMatch) {
			for (let i = 0; i < 2; i++) {
				const sd = this.sides[i];
				const val = m.score[i === 0 ? this.leftTeam : 1 - this.leftTeam];
				if (val !== sd.val) {
					if (sd.val >= 0 && val > sd.val) {
						sd.prev.set(String(sd.val));
						sd.age = 0;
					}
					sd.val = val;
					sd.text.set(String(val));
				}
				if (sd.age >= 0) {
					sd.age += dt;
					const e = easeOut(clamp01(sd.age / .36));
					sd.scoreTf.set(`translateY(${((1 - e) * .4).toFixed(3)}rem)`);
					sd.scoreOp.set(e.toFixed(2));
					sd.prevTf.set(`translateY(${(-e * .4).toFixed(3)}rem)`);
					sd.prevOp.set((1 - e).toFixed(2));
					const f = sd.age < .14 ? 1 : clamp01(1 - (sd.age - .14) / 1.2);
					sd.flashOp.set((f * f * .92).toFixed(2));
					if (sd.age > 1.4) this.settle(sd);
				}
			}
			const sec = (m.overtime ? Math.floor(m.clock) : Math.ceil(m.clock - 1e-6)) + (m.overtime ? 1e5 : 0);
			if (sec !== this.lastSec) {
				this.lastSec = sec;
				this.clock.set(m.clockText());
				const left = m.overtime ? 0 : Math.max(0, sec);
				this.sbLate.set(!m.overtime && left <= 60);
				this.sbFinal.set(!m.overtime && left <= 10);
				for (let k = 0; k < 5; k++) {
					const q = Math.round(clamp01(left / 60 - k) * 60);
					if (q !== this.minQ[k]) {
						this.minQ[k] = q;
						this.mins[k].style.setProperty("--f", (q / 60).toFixed(3));
					}
				}
			}
			this.sbOt.set(m.overtime);
		}
		const boostOn = inPlay && !p.isDemoed && !replaying && m.phase !== "ended";
		this.boost.set(boostOn);
		const target = p.boost;
		if (this.boostShown < 0) this.boostShown = target;
		else {
			const d = target - this.boostShown;
			this.boostShown = Math.abs(d) < .05 ? target : this.boostShown + d * (1 - Math.exp(-dt * 16));
		}
		this.lowMix = approach(this.lowMix, this.boostShown <= 20.4 ? 1 : 0, dt, 12);
		this.fullMix = approach(this.fullMix, this.boostShown >= 99.6 ? 1 : 0, dt, 9);
		this.highMix = approach(this.highMix, this.boostShown >= 80.5 ? 1 : 0, dt, 10);
		this.burnMix = approach(this.burnMix, p.isBoosting && target > 0 ? 1 : 0, dt, 14);
		if (this.pulse > 0) this.pulse = Math.max(0, this.pulse - dt * this.pulseRate);
		if (boostOn) {
			const bd = this.boostDrawn;
			if (Math.abs(this.boostShown - bd[0]) > .04 || this.lowMix !== bd[1] || this.fullMix !== bd[2] || this.burnMix !== bd[3] || this.pulse !== bd[4] || this.highMix !== bd[5]) {
				const o = this.boostDraw;
				o.mix = this.lowMix;
				o.needle = 1 - this.fullMix;
				o.rail = this.fullMix;
				o.burn = this.burnMix;
				o.pulse = this.pulse * this.pulse;
				o.high = this.highMix;
				if (this.boostRing.draw(this.boostShown / 100, o)) {
					bd[0] = this.boostShown;
					bd[1] = this.lowMix;
					bd[2] = this.fullMix;
					bd[3] = this.burnMix;
					bd[4] = this.pulse;
					bd[5] = this.highMix;
				}
			}
		}
		this.boostNum.set(target <= 0 ? "0" : String(Math.max(1, Math.floor(this.boostShown + .001))));
		this.boostLow.set(this.boostShown <= 20.4);
		this.boostEmpty.set(target <= 0 && this.boostShown < .5);
		this.boostHigh.set(this.boostShown >= 80.5);
		this.bc.set(inPlay && !replaying && m.phase !== "ended");
		this.bcLit.set(game.ballCam);
		if (this.countTime > 0) {
			this.countTime -= dt;
			this.countLeft = Math.max(0, this.countLeft - dt);
			this.countAge += dt;
		}
		const counting = inPlay && this.countTime > 0;
		this.count.set(counting);
		if (counting) {
			const go = this.countN === 0;
			const v = go ? 1 : this.countLeft;
			if (v !== this.countDrawn) {
				const o = this.countDraw;
				o.mix = go ? 1 : 0;
				o.rail = go ? 1 : 0;
				if (this.countRing.draw(v, o)) this.countDrawn = v;
			}
			const e = easeOut(clamp01(this.countAge / .2));
			this.countTf.set(e >= 1 ? "" : `scale(${(1.3 - .3 * e).toFixed(3)})`);
			this.countOp.set(e >= 1 ? "" : e.toFixed(2));
		}
		if (this.bannerTime > 0) this.bannerTime -= dt;
		this.banner.set(inPlay && this.bannerTime > 0 && !replaying);
		if (this.bannerAge < .5) {
			this.bannerAge += dt;
			const a = easeOut(clamp01(this.bannerAge / .26));
			this.bannerWOp.set(a >= 1 ? "" : a.toFixed(2));
			this.bannerWTf.set(a >= 1 ? "" : `translateY(${((1 - a) * .9).toFixed(3)}rem)`);
			const b = easeOut(clamp01((this.bannerAge - .04) / .4)).toFixed(3);
			this.bannerLTf.set(`skewX(-12deg) scaleX(${b})`);
			this.bannerRTf.set(`skewX(-12deg) scaleX(${b})`);
			const c = easeOut(clamp01((this.bannerAge - .12) / .26));
			this.bannerSOp.set(c >= 1 ? "" : c.toFixed(2));
		}
		this.sbQuiet.set(this.banner.value);
		if (this.toastTime > 0) this.toastTime -= dt;
		this.toast.set(inPlay && this.toastTime > 0 && !replaying);
		const demo = inPlay && p.isDemoed && !replaying;
		this.respawn.set(demo);
		if (demo) {
			this.respawnN.set(String(Math.max(1, Math.ceil(p.demoRespawnTimer))));
			const v = Math.round(clamp01(1 - p.demoRespawnTimer / 3) * 500) / 500;
			if (v !== this.respawnDrawn && this.respawnRing.draw(v, this.respawnDraw)) this.respawnDrawn = v;
		}
		if (replaying !== this.wasReplaying) {
			this.replayAge = 0;
			this.replayFade = replaying ? .32 : .5;
		}
		this.wasReplaying = replaying;
		if (this.replayAge < 1) {
			this.replayAge += dt;
			const k = Math.min(1, Math.max(0, (this.replayAge - .06) / this.replayFade));
			this.replayBlack.set(k >= 1 ? "0" : (1 - k * k * (3 - 2 * k)).toFixed(3));
		}
		this.replay.set(inPlay && replaying);
		if (replaying && this.replayEl.dataset.team !== this.replayTeam) this.replayEl.dataset.team = this.replayTeam;
		this.strip.set(inPlay && !isMatch && !this.suppressStrip);
		this.stripInf.set(p.unlimitedBoost);
		this.ballPointer(game, inPlay && !replaying && !game.ballCam && !game.world.ballGone && m.phase !== "ended");
		this.placePlates(game, inPlay && !replaying);
	}
	px = 0;
	py = 0;
	pw = 0;
	pcx = 0;
	pcy = 0;
	project(game, x, y, z) {
		const cam = game.bundle.camera;
		const e = cam.matrixWorldInverse.elements, q = cam.projectionMatrix.elements;
		const wx = x * .5, wy = z * .5, wz = y * .5;
		const vx = e[0] * wx + e[4] * wy + e[8] * wz + e[12];
		const vy = e[1] * wx + e[5] * wy + e[9] * wz + e[13];
		const vz = e[2] * wx + e[6] * wy + e[10] * wz + e[14];
		const cx = q[0] * vx + q[8] * vz, cy = q[5] * vy + q[9] * vz, cw = -vz;
		this.pcx = q[0] * vx;
		this.pcy = q[5] * (vy - Math.max(0, vz) * 1.4);
		this.pw = cw;
		const iw = 1 / (Math.abs(cw) < 1e-6 ? 1e-6 : cw);
		this.px = (cx * iw * .5 + .5) * this.W;
		this.py = (.5 - cy * iw * .5) * this.H;
	}
	arrowX = -1;
	arrowY = -1;
	arrowA = 0;
	markX = -1;
	markY = -1;
	ballPointer(game, on) {
		if (!on || !game.view) {
			this.arrow.set(false);
			this.marker.set(false);
			return;
		}
		const b = game.ballPos;
		const W = this.W, H = this.H;
		this.project(game, b.x, b.y, b.z);
		const inFront = this.pw > .2;
		if (inFront && this.px > W * .03 && this.px < W * .97 && this.py > H * .04 && this.py < H * .96) {
			this.arrow.set(false);
			const v = game.view.pos;
			const dx = b.x * 50 - v.x, dy = b.y * 50 - v.y, dz = b.z * 50 - v.z;
			const dist = Math.sqrt(dx * dx + dy * dy + dz * dz) * .01;
			const far = dist > (this.marker.value ? 30 : 34);
			this.marker.set(far);
			if (far) {
				const sx = this.px;
				this.project(game, b.x, b.y, b.z + 2.6);
				const x = Math.round(sx * 2) / 2, y = Math.round(Math.max(H * .2, this.py) * 2) / 2;
				if (x !== this.markX || y !== this.markY) {
					this.markX = x;
					this.markY = y;
					this.markerEl.style.transform = `translate3d(${x}px,${y}px,0)`;
				}
				this.markerT.set(`${Math.round(dist)} m`);
			}
			return;
		}
		this.marker.set(false);
		let dx = this.pcx * W, dy = -this.pcy * H;
		if (!inFront && Math.abs(dx) < .001 && Math.abs(dy) < .001) dy = 1;
		const l = Math.hypot(dx, dy) || 1;
		dx /= l;
		dy /= l;
		let t = Infinity;
		const ox = .5 * W, oy = .5 * H;
		for (let i = 0; i < TRACK.length; i++) {
			const a = TRACK[i], c = TRACK[(i + 1) % TRACK.length];
			const ya = a[1] < .2 && this.suppressStrip ? .27 : a[1], yc = c[1] < .2 && this.suppressStrip ? .27 : c[1];
			const ax = a[0] * W - ox, ay = ya * H - oy, ex = (c[0] - a[0]) * W, ey = (yc - ya) * H;
			const den = dx * ey - dy * ex;
			if (Math.abs(den) < 1e-9) continue;
			const s = (ax * ey - ay * ex) / den;
			const u = (ax * dy - ay * dx) / den;
			if (s > 0 && u >= -1e-6 && u <= 1 + 1e-6 && s < t) t = s;
		}
		if (!Number.isFinite(t)) t = Math.min(W, H) * .4;
		const x = Math.round((ox + dx * t) * 2) / 2, y = Math.round((oy + dy * t) * 2) / 2;
		const ang = Math.round(Math.atan2(dx, -dy) * 180 / Math.PI);
		if (x !== this.arrowX || y !== this.arrowY || ang !== this.arrowA) {
			this.arrowX = x;
			this.arrowY = y;
			this.arrowA = ang;
			this.arrowEl.style.transform = `translate3d(${x}px,${y}px,0) rotate(${ang}deg)`;
		}
		this.arrow.set(true);
	}
	plateOrder = [];
	placePlates(game, on) {
		const view = game.view;
		for (let i = 0; i < this.plates.length; i++) {
			const pl = this.plates[i];
			const car = game.world.cars[pl.car];
			const vis = game.visuals[pl.car];
			if (!on || !car || !vis || !view || car.isDemoed) {
				pl.ok = false;
				pl.shown.set(false);
				continue;
			}
			const c = vis.pos;
			this.project(game, c.x, c.y, c.z + 2.1);
			const ok = this.pw > .5 && this.px > -80 && this.px < this.W + 80 && this.py > -40 && this.py < this.H + 40;
			pl.ok = ok;
			pl.shown.set(ok);
			if (!ok) continue;
			const x = Math.round(this.px * 2) / 2, y = Math.round(this.py * 2) / 2;
			if (x !== pl.x || y !== pl.y) {
				pl.x = x;
				pl.y = y;
				pl.node.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-100%)`;
			}
		}
	}
};
//#endregion
//#region src/games/boostball/engine/ui/hudSystem.ts
var HudSystem = class {
	hud = null;
	root = null;
	init(game) {
		setBinds(game.settings.binds);
		const root = document.createElement("div");
		root.className = "kui";
		game.hud.querySelector(".kui")?.remove();
		game.hud.appendChild(root);
		this.root = root;
		this.hud = new Hud(root);
		this.hud.nameOf = (car) => car === game.player.id ? "You" : null;
		this.hud.reset(game, true);
	}
	onReset(game) {
		this.hud?.reset(game, game.world.tick === 0);
	}
	onWorldEvent(e, game) {
		this.hud?.onWorldEvent(e, game);
	}
	onCarEvent(car, e, game) {
		this.hud?.onCarEvent(car, e, game);
	}
	onMatchEvent(e, game) {
		this.hud?.onMatchEvent(e, game);
	}
	frame(game, dt) {
		this.hud?.frame(game, dt, !game.menuOpen);
	}
	dispose() {
		this.root?.remove();
	}
};
//#endregion
export { HudSystem };

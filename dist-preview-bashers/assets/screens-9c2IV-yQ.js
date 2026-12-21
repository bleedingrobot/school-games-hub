import { an as SRGBColorSpace, j as DataTexture, kt as MeshBasicMaterial, rn as RepeatWrapping, v as CanvasTexture, w as Color } from "./index-BBKM3kX_.js";
import { S as ASSETS, n as redrawBanners } from "./mount-BbIUjQ6O.js";
//#region src/games/boostball/engine/render/screens.ts
var BLUE = "#2f7bff";
var ORANGE = "#ff8a1f";
var INK = "#f3f6fb";
var FONT = "\"Barlow Condensed\", \"Arial Narrow\", system-ui, sans-serif";
var font = (px, w = 700) => `${w} ${px}px ${FONT}`;
var NUM = "Bahnschrift, \"SF Pro Display\", \"Helvetica Neue\", \"Segoe UI\", Roboto, system-ui, sans-serif";
var thin = (px) => `300 ${px}px ${NUM}`;
var spaced = (g, px) => {
	g.letterSpacing = `${px}px`;
};
function slant(g, x, y, w, h, lean) {
	const d = h * lean;
	g.beginPath();
	g.moveTo(x + d, y);
	g.lineTo(x + w + d, y);
	g.lineTo(x + w - d, y + h);
	g.lineTo(x - d, y + h);
	g.closePath();
	g.fill();
}
var SCREEN_GAIN = 1.15;
var RIBBON_GAIN = 1;
var RIBBON_W = 4096;
var RIBBON_H = 128;
function chevrons(g, x0, w, dir, colour) {
	const H = RIBBON_H;
	g.strokeStyle = colour;
	g.lineWidth = 15;
	g.lineJoin = "miter";
	const n = Math.floor(w / 56);
	for (let i = 0; i < n; i++) {
		const x = x0 + (w - n * 56) / 2 + i * 56 + 28;
		g.globalAlpha = dir === 1 ? .3 + .7 * (i / (n - 1 || 1)) : 1 - .7 * (i / (n - 1 || 1));
		g.beginPath();
		g.moveTo(x - dir * 17, 22);
		g.lineTo(x + dir * 17, H / 2);
		g.lineTo(x - dir * 17, 106);
		g.stroke();
	}
	g.globalAlpha = 1;
}
function drawRibbon(g) {
	const W = RIBBON_W, H = RIBBON_H, BW = W / 10;
	g.fillStyle = "#05070c";
	g.fillRect(0, 0, W, H);
	g.textAlign = "center";
	g.textBaseline = "middle";
	const GREY = "#aab3c2";
	const word = (cx, text, colour, px) => {
		g.fillStyle = colour;
		g.font = font(px);
		g.fillText(text, cx, 69, 319.6);
	};
	const mark = (cx) => {
		g.font = font(86);
		const left = cx - (Math.min(g.measureText("BOOST BALL").width, 259.6) + 46) / 2;
		g.fillStyle = BLUE;
		g.fillRect(left, 34, 12, 60);
		g.fillStyle = ORANGE;
		g.fillRect(left + 19, 34, 12, 60);
		g.fillStyle = INK;
		g.textAlign = "left";
		g.fillText("BOOST BALL", left + 46, 69, 259.6);
		g.textAlign = "center";
	};
	const arrows = (cx, dir) => {
		g.strokeStyle = GREY;
		g.lineWidth = 9;
		for (let i = -2; i <= 2; i++) {
			g.globalAlpha = .35 + .16 * (dir * i + 2);
			g.beginPath();
			g.moveTo(cx + i * 44 - dir * 13, 38);
			g.lineTo(cx + i * 44 + dir * 13, H / 2);
			g.lineTo(cx + i * 44 - dir * 13, 90);
			g.stroke();
		}
		g.globalAlpha = 1;
	};
	[
		mark,
		() => void 0,
		(cx) => word(cx, "MATCH DAY", GREY, 70),
		(cx) => arrows(cx, 1),
		(cx) => word(cx, "BOOST BALL ARENA", INK, 70),
		() => void 0,
		mark,
		(cx) => word(cx, "FULL BOOST", GREY, 70),
		(cx) => arrows(cx, -1),
		(cx) => {
			g.fillStyle = "#e5484d";
			g.beginPath();
			g.arc(cx - 62, H / 2, 11, 0, Math.PI * 2);
			g.fill();
			g.textAlign = "left";
			g.fillStyle = INK;
			g.font = font(70);
			g.fillText("LIVE", cx - 38, 69);
			g.textAlign = "center";
		}
	].forEach((draw, i) => {
		const x = i * BW;
		g.fillStyle = "#0a0d14";
		g.fillRect(x + 14, 10, 381.6, 108);
		g.strokeStyle = "rgba(170,179,194,0.28)";
		g.lineWidth = 2;
		g.strokeRect(x + 15, 11, 379.6, 106);
		draw(x + BW / 2);
	});
}
function drawRibbonGoal(g, team) {
	const W = 1024, H = RIBBON_H;
	g.fillStyle = "#0a0d14";
	g.fillRect(0, 0, W, H);
	g.fillStyle = team === 0 ? BLUE : ORANGE;
	g.fillRect(0, 114, W, 5);
	g.textAlign = "center";
	g.textBaseline = "middle";
	g.fillStyle = "#ffffff";
	g.font = thin(104);
	spaced(g, 14);
	g.fillText("GOAL", 256, 70);
	spaced(g, 0);
	chevrons(g, 512, 512, 1, "#ffffff");
}
function ribbonTexture(w, draw) {
	const cv = document.createElement("canvas");
	cv.width = w;
	cv.height = RIBBON_H;
	draw(cv.getContext("2d"));
	const t = new CanvasTexture(cv);
	t.colorSpace = SRGBColorSpace;
	t.flipY = false;
	t.wrapS = RepeatWrapping;
	t.anisotropy = 8;
	return t;
}
function drawScreenGoal(g, team) {
	const W = 1024, H = 576;
	const field = g.createLinearGradient(0, 0, 0, H);
	field.addColorStop(0, "#0e121b");
	field.addColorStop(1, "#080a10");
	g.fillStyle = field;
	g.fillRect(0, 0, W, H);
	g.fillStyle = team === 0 ? BLUE : ORANGE;
	g.fillRect(0, 40, W, 6);
	g.fillRect(0, 530, W, 6);
	g.textAlign = "center";
	g.textBaseline = "middle";
	g.fillStyle = "#ffffff";
	g.font = font(330, 700);
	spaced(g, 10);
	g.fillText("GOAL", 517, H * .53, 820);
	spaced(g, 0);
}
var GOAL_WHITE = 0;
var GOAL_FALL = 0;
var GOAL_HOLD = 3;
var SCREEN_IN = .6;
var SCREEN_POP = .15;
var SCREEN_WIPE = 1.72;
var SCREEN_GONE = 1.95;
var WHITE_GAIN = 1.45;
var StadiumScreens = class {
	canvas = document.createElement("canvas");
	ctx = this.canvas.getContext("2d");
	tex = null;
	shown = new Float64Array([
		NaN,
		0,
		0,
		0,
		0
	]);
	found = false;
	tries = 0;
	goalAge = Infinity;
	goalTeam = 0;
	screen = null;
	screenGoal = [];
	white = null;
	ribbon = null;
	ribbonMaps = [];
	scroll = 0;
	wipe = { value: -1 };
	init() {
		this.canvas.width = 1024;
		this.canvas.height = 576;
		try {
			new FontFace("Barlow Condensed", `url(${ASSETS}ui/barlow-condensed-latin-700-normal.woff2)`, { weight: "700" }).load().then((f) => {
				document.fonts.add(f);
				this.shown[0] = NaN;
				this.redrawFixed();
				redrawBanners();
			}, () => void 0);
		} catch {}
	}
	redrawFixed() {
		const ribbon = [
			drawRibbon,
			(g) => drawRibbonGoal(g, 0),
			(g) => drawRibbonGoal(g, 1)
		];
		this.ribbonMaps.forEach((t, i) => {
			ribbon[i](t.image.getContext("2d"));
			t.needsUpdate = true;
		});
		this.screenGoal.forEach((t, i) => {
			drawScreenGoal(t.image.getContext("2d"), i);
			t.needsUpdate = true;
		});
	}
	attach(game) {
		const scene = game.bundle.scene;
		const renderer = game.bundle.renderer;
		const screens = ["screen_blue", "screen_orange"].map((n) => scene.getObjectByName(n));
		if (!screens[0] || !screens[1]) return;
		this.tex = new CanvasTexture(this.canvas);
		this.tex.colorSpace = SRGBColorSpace;
		this.tex.flipY = false;
		this.tex.anisotropy = 8;
		this.screen = new MeshBasicMaterial({
			map: this.tex,
			color: new Color(SCREEN_GAIN, SCREEN_GAIN, SCREEN_GAIN)
		});
		const wipe = this.wipe;
		this.screen.onBeforeCompile = (sh) => {
			sh.uniforms.uWipe = wipe;
			sh.fragmentShader = sh.fragmentShader.replace("void main() {", "uniform float uWipe;\nvoid main() {").replace("#include <map_fragment>", "#include <map_fragment>\n	diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.012), step(vMapUv.x, uWipe));");
		};
		this.screen.customProgramCacheKey = () => "screen-wipe";
		for (const s of screens) s.material = this.screen;
		this.white = new DataTexture(new Uint8Array([
			255,
			255,
			255,
			255
		]), 1, 1);
		this.white.needsUpdate = true;
		this.screenGoal = [0, 1].map((team) => {
			const cv = document.createElement("canvas");
			cv.width = 1024;
			cv.height = 576;
			drawScreenGoal(cv.getContext("2d"), team);
			const t = new CanvasTexture(cv);
			t.colorSpace = SRGBColorSpace;
			t.flipY = false;
			t.anisotropy = 8;
			return t;
		});
		const rib = scene.getObjectByName("led_ribbon");
		if (rib) {
			this.ribbonMaps = [
				ribbonTexture(RIBBON_W, drawRibbon),
				ribbonTexture(1024, (g) => drawRibbonGoal(g, 0)),
				ribbonTexture(1024, (g) => drawRibbonGoal(g, 1))
			];
			this.ribbonMaps[1].repeat.x = 4;
			this.ribbonMaps[2].repeat.x = 4;
			this.ribbon = new MeshBasicMaterial({
				map: this.ribbonMaps[0],
				color: new Color(RIBBON_GAIN, RIBBON_GAIN, RIBBON_GAIN)
			});
			rib.material = this.ribbon;
		}
		for (const t of [
			this.white,
			...this.screenGoal,
			...this.ribbonMaps
		]) renderer.initTexture(t);
		this.found = true;
	}
	onMatchEvent(e) {
		if (e.type === "goal") {
			this.goalAge = 0;
			this.goalTeam = e.team;
			this.scroll = 0;
		} else if (e.type === "kickoffReset" || e.type === "replayStart") this.goalAge = Infinity;
	}
	goalLook(mat, normal, picture, gain) {
		const age = this.goalAge;
		if (age >= GOAL_HOLD) {
			if (mat.map !== normal) mat.map = normal;
			mat.color.setScalar(gain);
			return;
		}
		if (age < 0) {
			if (mat.map !== this.white) mat.map = this.white;
			const k = Math.min(1, Math.max(0, (age - GOAL_WHITE) / GOAL_FALL));
			const f = 1 - (1 - k) * (1 - k) * (1 - k);
			mat.color.setScalar(WHITE_GAIN + -1.438 * f);
			return;
		}
		if (mat.map !== picture) mat.map = picture;
		mat.color.setScalar(gain * 1.1);
	}
	screenLook(mat, normal, picture) {
		const age = this.goalAge;
		this.wipe.value = -1;
		if (age >= GOAL_HOLD || age < 0) {
			this.goalLook(mat, normal, picture, SCREEN_GAIN);
			return;
		}
		if (age < SCREEN_IN || age >= SCREEN_GONE) {
			if (mat.map !== this.white) mat.map = this.white;
			mat.color.setScalar(.012);
			return;
		}
		if (mat.map !== picture) mat.map = picture;
		mat.color.setScalar(SCREEN_GAIN * 1.1);
		const k = Math.min(1, (age - SCREEN_IN) / SCREEN_POP);
		const r = 1 / (k >= 1 ? 1 : .55 + .45 * (1 - (1 - k) * (1 - k)) + .06 * Math.sin(k * Math.PI));
		picture.repeat.set(r, r);
		picture.offset.set((1 - r) / 2, (1 - r) / 2);
		if (age >= SCREEN_WIPE) this.wipe.value = .18 + .66 * ((age - SCREEN_WIPE) / .22999999999999998);
	}
	frame(game, dt) {
		if (!this.found) {
			if (game.drawHeld || this.tries++ % 30 === 0) this.attach(game);
			if (!this.found) return;
		}
		const gdt = dt * (game.paused ? 0 : game.replaying ? game.replay.speed : game.timeScale * game.match.timeScale);
		if (this.goalAge < GOAL_HOLD) this.goalAge += gdt;
		const goal = this.goalAge < GOAL_HOLD;
		if (this.ribbon) {
			this.goalLook(this.ribbon, this.ribbonMaps[0], this.ribbonMaps[1 + this.goalTeam], RIBBON_GAIN);
			if (goal) this.scroll = (this.scroll + gdt * .06) % 1;
			this.ribbonMaps[1 + this.goalTeam].offset.x = -this.scroll * 4;
		}
		this.screenLook(this.screen, this.tex, this.screenGoal[this.goalTeam]);
		const m = game.match;
		const free = m.mode === "freeplay";
		const s0 = free ? -1 : m.score[0], s1 = free ? -1 : m.score[1];
		const secs = free ? -1 : Math.max(0, Math.floor(m.overtime ? m.clock : Math.ceil(m.clock - 1e-6)));
		const ended = free ? -1 : m.phase === "ended" ? 1 : 0, ot = free ? -1 : m.overtime ? 1 : 0;
		const k = this.shown;
		if (k[0] === s0 && k[1] === s1 && k[2] === secs && k[3] === ended && k[4] === ot) return;
		k[0] = s0;
		k[1] = s1;
		k[2] = secs;
		k[3] = ended;
		k[4] = ot;
		this.draw(game);
		this.tex.needsUpdate = true;
	}
	draw(game) {
		const m = game.match;
		const g = this.ctx;
		const W = this.canvas.width, H = this.canvas.height;
		const bg = g.createLinearGradient(0, 0, 0, H);
		bg.addColorStop(0, "#0b1020");
		bg.addColorStop(1, "#05070d");
		g.fillStyle = bg;
		g.fillRect(0, 0, W, H);
		g.textAlign = "center";
		g.textBaseline = "middle";
		if (m.mode === "freeplay") {
			g.font = font(210);
			const left = (W - g.measureText("BOOST BALL").width - 96) / 2;
			g.fillStyle = BLUE;
			g.fillRect(left, H * .31, 26, H * .3);
			g.fillStyle = ORANGE;
			g.fillRect(left + 40, H * .31, 26, H * .3);
			g.fillStyle = INK;
			g.textAlign = "left";
			g.fillText("BOOST BALL", left + 96, H * .475);
			g.textAlign = "center";
			g.fillStyle = "#8f9bb3";
			g.font = font(58);
			g.fillText("FREE PLAY", W / 2, H * .78);
		} else {
			const left = m.overtime ? 0 : Math.max(0, Math.ceil(m.clock - 1e-6));
			const late = !m.overtime && left <= 60, final = !m.overtime && left <= 10;
			g.fillStyle = "#f4f7fc";
			g.font = thin(310);
			g.fillText(String(m.score[0]), W * .19, H * .44);
			g.fillText(String(m.score[1]), W * .81, H * .44);
			g.fillStyle = BLUE;
			slant(g, W * .08, H * .75, W * .22, 12, .21);
			g.fillStyle = ORANGE;
			slant(g, W * .7, H * .75, W * .22, 12, -.21);
			const kx0 = W * .345, kx1 = W * .655, ky0 = H * .2, ky1 = H * .66, cut = 40;
			const glass = g.createLinearGradient(0, ky0, 0, ky1);
			glass.addColorStop(0, "#1e2432");
			glass.addColorStop(.55, "#0a0d14");
			glass.addColorStop(1, "#04060a");
			g.fillStyle = glass;
			g.beginPath();
			g.moveTo(kx0, ky0);
			g.lineTo(kx1, ky0);
			g.lineTo(kx1 - cut, ky1);
			g.lineTo(kx0 + cut, ky1);
			g.closePath();
			g.fill();
			g.fillStyle = "rgba(255,255,255,0.3)";
			g.fillRect(kx0, ky0, kx1 - kx0, 3);
			g.fillStyle = final ? "#ffc0b2" : late || m.overtime ? "#ffe0a0" : "#ffffff";
			g.font = thin(m.phase === "ended" && !m.overtime ? 118 : 136);
			spaced(g, 4);
			g.fillText(m.clockText(), W * .5 + 2, H * (m.overtime ? .44 : .405), kx1 - kx0 - 80 - 10);
			spaced(g, 0);
			if (!m.overtime) {
				const mw = 46, mh = 10, x0 = W * .5 - 133, y0 = H * .565;
				for (let k = 0; k < 5; k++) {
					const f = Math.min(1, Math.max(0, left / 60 - k));
					g.fillStyle = "rgba(255,255,255,0.17)";
					slant(g, x0 + k * 55, y0, mw, mh, -.45);
					if (f > 0) {
						g.fillStyle = final ? "#ff3b5c" : late ? "#ffd166" : "#dbe8ff";
						slant(g, x0 + k * 55, y0, mw * f, mh, -.45);
					}
				}
			}
			if (m.overtime || m.phase === "ended") {
				g.fillStyle = m.overtime ? "#ffd166" : "#aab3c2";
				g.font = thin(40);
				spaced(g, 10);
				g.fillText(m.phase === "ended" ? "FULL TIME" : "OVERTIME", W * .5 + 5, H * .76);
				spaced(g, 0);
			}
		}
	}
	onReset() {
		this.shown[0] = NaN;
		this.goalAge = Infinity;
	}
};
//#endregion
export { StadiumScreens };

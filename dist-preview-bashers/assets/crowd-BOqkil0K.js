import { i as setStadiumDetail, r as setCrowdDetail, t as crowdUniforms } from "./mount-BbIUjQ6O.js";
//#region src/games/boostball/engine/render/crowd.ts
var QUIET = .04;
var CrowdLife = class {
	cheer = QUIET;
	target = QUIET;
	hold = 0;
	onMatchEvent(e, game) {
		if (e.type === "goal") {
			this.target = 1;
			this.hold = game.replaying ? 1.2 : 4.5;
			crowdUniforms.uEnd.value = e.team === 0 ? -1 : 1;
		} else if (e.type === "ended" || e.type === "overtime") {
			this.target = .8;
			this.hold = 4;
			crowdUniforms.uEnd.value = 0;
		} else if (e.type === "countdown" && e.n === 0) {
			this.target = .35;
			this.hold = 1.5;
			crowdUniforms.uEnd.value = 0;
		}
	}
	frame(game, dt) {
		setCrowdDetail(game.bundle.quality !== "low");
		setStadiumDetail(game.bundle.quality);
		if (game.paused) return;
		crowdUniforms.uTime.value += dt;
		crowdUniforms.uHalfH.value = game.bundle.renderer.getContext().drawingBufferHeight * .5;
		if (this.hold > 0) {
			this.hold -= dt;
			if (this.hold <= 0) {
				this.target = QUIET;
				crowdUniforms.uEnd.value = 0;
			}
		}
		const k = 1 - Math.exp(-(this.target > this.cheer ? 9 : 1.6) * dt);
		this.cheer += (this.target - this.cheer) * k;
		crowdUniforms.uCheer.value = this.cheer;
	}
};
//#endregion
export { CrowdLife };

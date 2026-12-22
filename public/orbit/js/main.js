'use strict';
/** Spellbound Orbit: the clock, the window size and starting up. */
let menuT = 0, lastT = performance.now(), acc = 0;
const STEP = 1 / 60;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.max(0, Math.min(0.1, (now - lastT) / 1000)); lastT = now;
  if (hubPause) return;
  if (G.on) {
    if (!G.paused) {
      acc += dt * G.speed; let n = 0;
      while (acc >= STEP && n < 12 && !G.paused) { update(STEP); acc -= STEP; n++; }
      if (n >= 12) acc = 0;
    }
    render(G.t); UI.hud();
  } else if ($('hud').hidden) { menuT += dt; updFx(dt); render(menuT); }
}
function fit() {
  const w = Math.max(200, innerWidth), h = Math.max(150, innerHeight), s = Math.min(w / (w < h ? 320 : W), h / H); // held upright: closer in, so foes come from just out of sight
  setView(w / s, h / s);
}
addEventListener('resize', fit);
fit(); soundLabel();
if (HUB.alone) openMap();
HUB.send({ type: 'ready' });
requestAnimationFrame(frame);
if (/[?&]debug\b/.test(location.search) || sessionStorage.getItem('orbit-test')) window.__orbit = { G, SAVE, PROG, NIGHTS, act, begin, openMap, update, castSpell, castUlt, bestSpot, startWave, collectPickup, die, dawn, earthHit, spawnBoss, BOSSES, UI, spendForMe };

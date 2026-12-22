// The one WebGL renderer and the frame loop. A screen sets W.scene / W.camera / W.update; a panel may also show a
// "stage" (a small 3D scene) inside an element of the page, drawn into that element's rectangle.
import * as THREE from 'three';
import { TIME } from './scenery.js';

export const W = { renderer: null, canvas: null, scene: null, camera: null, update: null, time: 0, frameMs: 16, slow: 0, pr: 1, stage: null, onResize: null, paused: false };
export function initWorld(canvas) {
  W.canvas = canvas;
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  W.renderer = r;
  W.pr = Math.min(1.75, window.devicePixelRatio || 1);
  r.setPixelRatio(W.pr);
  r.autoClear = false;
  resize();
  addEventListener('resize', resize);
  if (window.visualViewport) visualViewport.addEventListener('resize', resize);
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now;
    if (W.paused) { requestAnimationFrame(frame); return; }   // a maths question or a hub card is up
    W.time += dt; TIME.value = W.time; W.frameMs = W.frameMs * 0.95 + dt * 1000 * 0.05;
    adapt();
    try {
      if (W.update) W.update(dt, W.time);
      if (W.stage && W.stage.update) W.stage.update(dt, W.time);
      render();
    } catch (e) { console.error(e); W.update = null; }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
function render() {
  const r = W.renderer, c = W.canvas;
  const w = c.clientWidth, h = c.clientHeight;
  r.setScissorTest(false); r.setViewport(0, 0, w, h);
  r.setClearColor(0x000000, 0); r.clear();
  if (W.scene && W.camera) r.render(W.scene, W.camera);
  if (W.stage && W.stage.render) W.stage.render();
}
function adapt() {
  if (W.frameMs > 34) W.slow++; else W.slow = Math.max(0, W.slow - 1);
  if (W.slow > 120 && W.pr > 0.8) { W.pr = Math.max(0.75, W.pr * 0.8); W.renderer.setPixelRatio(W.pr); W.slow = 0; resize(); }
  // still slow at the lowest resolution: drop the shadows (every material has to be rebuilt without them)
  else if (W.slow > 120 && W.renderer.shadowMap.enabled) {
    W.renderer.shadowMap.enabled = false; W.slow = 0;
    if (W.scene) W.scene.traverse((o) => { if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true; });
  }
}
export function resize() {
  if (!W.renderer) return;
  const c = W.canvas, w = Math.max(1, c.clientWidth), h = Math.max(1, c.clientHeight);
  W.renderer.setSize(w, h, false);
  if (W.camera) { W.camera.aspect = w / h; W.camera.updateProjectionMatrix(); }
  if (W.onResize) W.onResize(w, h);
}
export function setScreen(scene, camera, update) {
  W.scene = scene; W.camera = camera; W.update = update;
  resize();
}
// the usual lights; scenes add their own sky colour through CSS (the canvas is transparent where nothing is drawn)
export function makeScene({ amb = 1.2, sun = 2.0, hemi = ['#ffffff', '#88aa77', 0.4] } = {}) {
  const s = new THREE.Scene();
  s.add(new THREE.AmbientLight('#ffffff', amb));
  s.add(new THREE.HemisphereLight(hemi[0], hemi[1], hemi[2]));
  const d = new THREE.DirectionalLight('#ffffff', sun); d.position.set(-5, 10, 8); s.add(d);
  s.userData.sun = d;
  return s;
}
export function setSky(a, b) { document.documentElement.style.setProperty('--sky1', a); document.documentElement.style.setProperty('--sky2', b); }
// dispose every geometry and material under a root that is not shared (marked userData.own)
export function disposeTree(root) {
  root.traverse((o) => { if (o.userData && o.userData.own) { o.geometry && o.geometry.dispose(); if (o.material && o.material.dispose) o.material.dispose(); } });
}

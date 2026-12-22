// Slime models (built with the gallery's generator, pooled by id so scenes reuse them) and small portraits rendered
// once per species for the menus.
import * as THREE from 'three';
import * as GEN from '../slimes/gen.js';
import { G } from '../slimes/toonkit.js';
import { BY_ID } from './rules.js';
import { W, makeScene } from './world.js';

const pools = new Map();
export const stats = { built: 0, live: 0 };
export const recipeOf = (sid) => BY_ID.get(sid).recipe;
// lod: fewer body segments and low-poly small spheres (map and battle); full detail for close-ups
export function getModel(sid, lod = true) {
  const key = sid + (lod ? ':lo' : ':hi');
  const p = pools.get(key);
  let s;
  if (p && p.length) s = p.pop();
  else {
    stats.built++;
    const keep = GEN.DETAIL ? GEN.DETAIL.body : null;
    if (lod && GEN.DETAIL) GEN.DETAIL.body = [32, 22];
    try { s = GEN.buildSlime(recipeOf(sid)); } finally { if (keep) GEN.DETAIL.body = keep; }
    if (lod) s.root.traverse((o) => { if (o.isMesh && o.geometry === G.ball) o.geometry = G.ballLo; });
    s.key = key; s.sid = sid;
    // a soft blob shadow under every slime
    const sh = new THREE.Mesh(SHADOW_GEO, SHADOW_MAT); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.02; sh.renderOrder = -1;
    sh.scale.setScalar((recipeOf(sid).size || 1) * 1.1); s.root.add(sh); s.shadow = sh;
    s.root.userData.slime = s;
  }
  stats.live++;
  s.root.visible = true;
  return s;
}
const SHADOW_GEO = new THREE.CircleGeometry(0.8, 24);
const SHADOW_MAT = new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.22, depthWrite: false });
export function releaseModel(s) {
  if (!s) return;
  stats.live--;
  if (s.root.parent) s.root.parent.remove(s.root);
  s.root.position.set(0, 0, 0); s.root.rotation.set(0, 0, 0); s.root.scale.set(1, 1, 1); s.root.visible = true;
  if (!pools.has(s.key)) pools.set(s.key, []);
  const p = pools.get(s.key);
  if (p.length < 3 && pooled() < 40) p.push(s); else s.dispose();
}
export function trimPools(keep = 1) { for (const p of pools.values()) while (p.length > keep) p.pop().dispose(); }
const pooled = () => { let n = 0; for (const p of pools.values()) n += p.length; return n; };

// ---- portraits ----
const SIZE = 128, SS = 2, cache = new Map(), queue = [], waiters = new Map();
let pScene = null, pCam = null, rt = null, cvs = null, c2 = null, buf = null;
function setup() {
  pScene = makeScene({ amb: 1.25, sun: 2.0 });
  pCam = new THREE.PerspectiveCamera(30, 1, 0.05, 50);
  rt = new THREE.WebGLRenderTarget(SIZE * SS, SIZE * SS);
  rt.texture.colorSpace = THREE.SRGBColorSpace;
  cvs = document.createElement('canvas'); cvs.width = cvs.height = SIZE * SS;
  c2 = cvs.getContext('2d');
  buf = new Uint8Array(SIZE * SS * SIZE * SS * 4);
}
const box = new THREE.Box3(), ctr = new THREE.Vector3(), sz = new THREE.Vector3();
function renderPortrait(sid) {
  if (!pScene) setup();
  const s = getModel(sid, true);
  s.update(0.3, false);
  s.shadow.visible = false;
  s.root.rotation.y = -0.35;
  pScene.add(s.root); s.root.updateMatrixWorld(true);
  box.setFromObject(s.root); box.getCenter(ctr); box.getSize(sz);
  const r = Math.max(sz.x, sz.y * 1.05, 0.6) * 0.5;
  const d = r / Math.tan((pCam.fov * Math.PI) / 360) * 1.15;
  pCam.position.set(ctr.x + d * 0.18, ctr.y + d * 0.22, ctr.z + d); pCam.lookAt(ctr);
  const R = W.renderer, prev = R.getRenderTarget();
  R.setRenderTarget(rt); R.setViewport(0, 0, SIZE * SS / W.pr, SIZE * SS / W.pr); R.setScissorTest(false);
  R.setClearColor(0x000000, 0); R.clear(); R.render(pScene, pCam);
  R.readRenderTargetPixels(rt, 0, 0, SIZE * SS, SIZE * SS, buf);
  R.setRenderTarget(prev);
  s.shadow.visible = true;
  releaseModel(s);
  const N = SIZE * SS, img = c2.createImageData(N, N);
  for (let y = 0; y < N; y++) img.data.set(buf.subarray((N - 1 - y) * N * 4, (N - y) * N * 4), y * N * 4);
  c2.putImageData(img, 0, 0);
  const out = document.createElement('canvas'); out.width = out.height = SIZE;
  const o2 = out.getContext('2d'); o2.imageSmoothingQuality = 'high'; o2.drawImage(cvs, 0, 0, SIZE, SIZE);
  return out.toDataURL('image/png');
}
export function portrait(sid, cb) {
  if (cache.has(sid)) return cache.get(sid);
  if (cb) { if (!waiters.has(sid)) waiters.set(sid, []); waiters.get(sid).push(cb); }
  if (!queue.includes(sid)) queue.push(sid);
  return null;
}
export function portraitImg(sid, cls = 'pic') {
  const img = document.createElement('img');
  img.className = cls; img.alt = ''; img.draggable = false;
  const u = portrait(sid, (url) => { img.src = url; img.classList.add('ready'); });
  if (u) { img.src = u; img.classList.add('ready'); }
  return img;
}
export function pumpPortraits(budget = 12) {
  if (!queue.length || !W.renderer) return;
  const t0 = performance.now();
  while (queue.length && performance.now() - t0 < budget) {
    const sid = queue.shift();
    if (cache.has(sid)) continue;
    let url = '';
    try { url = renderPortrait(sid); } catch (e) { console.warn('portrait failed', sid, e); }
    cache.set(sid, url);
    for (const cb of waiters.get(sid) || []) cb(url);
    waiters.delete(sid);
  }
  if (!queue.length) trimPools(1);
}
export const portraitsPending = () => queue.length;

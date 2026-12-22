/** Photographs a clay toy: many soft lights added up (so there are real soft shadows in the creases), cut out on clear. */
import { THREE } from './clay.js';
const S = 720;
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(S, S);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.setClearColor(0, 0);
const gl = renderer.getContext();

/** groups: toys that share one frame. o: el (camera height angle), h (picture height in px), anchor {p, fx, fy}, lights. */
export function photograph(groups, o) {
  const el = ((o.el ?? 50) * Math.PI) / 180, az = ((o.az ?? 0) * Math.PI) / 180;
  const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  cam.up.set(-Math.sin(az) * Math.sin(el), Math.cos(el), -Math.cos(az) * Math.sin(el));
  // frame: project every corner point
  const inv = new THREE.Matrix4(), v = new THREE.Vector3(); cam.position.copy(dir).multiplyScalar(60); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); inv.copy(cam.matrixWorld).invert();
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const g of groups) { g.updateMatrixWorld(true); g.traverse((m) => { if (!m.isMesh) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i += 2) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } }); }
  const pad = (y1 - y0) * 0.012; x0 -= pad; x1 += pad; y0 -= pad; y1 += pad;
  if (o.centre) { const m = Math.max(-x0, x1); x0 = -m; x1 = m; }
  if (o.anchor) { // stretch the frame with clear space until the point sits at (fx, fy) of it
    v.set(...o.anchor.p).applyMatrix4(inv); const { fx = 0.5, fy } = o.anchor;
    const up = y1 - v.y, down = v.y - y0; const hh = Math.max(up / fy, down / (1 - fy)); y1 = v.y + hh * fy; y0 = v.y - hh * (1 - fy);
    const w = Math.max((v.x - x0) / fx, (x1 - v.x) / (1 - fx)); x0 = v.x - w * fx; x1 = v.x + w * (1 - fx);
    if (o.anchor.halfW) { const s = y1 - y0; void s; }
  }
  const w = x1 - x0, h = y1 - y0, H = o.h, Wp = Math.max(2, Math.round((H * w) / h));
  const over = Math.min(S / H, S / Wp, 3), rw = Math.round(Wp * over), rh = Math.round(H * over);
  cam.left = x0; cam.right = x1; cam.bottom = y0; cam.top = y1; cam.updateProjectionMatrix();
  renderer.setViewport(0, 0, rw, rh);
  const span = Math.max(w, h) * 1.1, out = [], mid = new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, -60).applyMatrix4(cam.matrixWorld);
  const N = o.lights ?? 22;
  for (const g of groups) {
    const scene = new THREE.Scene(); scene.add(g);
    if (o.floor) { const f = new THREE.Mesh(new THREE.PlaneGeometry(99, 99), new THREE.ShadowMaterial({ opacity: 0.3 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; scene.add(f); }
    scene.add(new THREE.HemisphereLight('#fff6e6', '#b08a66', 0.55));
    const mk = (c, i) => { const l = new THREE.DirectionalLight(c, i); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); const q = l.shadow.camera; q.left = q.bottom = -span; q.right = q.top = span; q.near = 1; q.far = 120; l.shadow.bias = -0.0015; l.shadow.normalBias = span * 0.004; l.target.position.copy(mid); scene.add(l, l.target); return l; };
    const key = mk('#fff0d6', 2.5), dome = mk('#dfe9ff', 1.5);
    g.traverse((m) => { if (m.isMesh && m.material.userData) m.onBeforeRender = (r, s, c) => { const sh = m.material.userData.shader; if (sh) sh.uniforms.normalMatrix_c.value.getNormalMatrix(m.modelViewMatrix); }; });
    const sum = new Float32Array(rw * rh * 4), buf = new Uint8Array(rw * rh * 4);
    for (let i = 0; i < N; i++) {
      const a = i * 2.39996, r = Math.sqrt((i + 0.5) / N);
      const t = cam.up.clone().multiplyScalar(0.75).add(new THREE.Vector3(1, 0, 0).applyMatrix4(new THREE.Matrix4().extractRotation(cam.matrixWorld)).multiplyScalar(-0.7)).add(dir.clone().multiplyScalar(1.15));
      key.position.copy(mid).add(t.add(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r).multiplyScalar(0.28)).normalize().multiplyScalar(60));
      const cz = 1 - ((i + 0.5) / N) * 0.92, sr = Math.sqrt(1 - cz * cz), b = i * 2.39996 + 1;
      const d = dir.clone().multiplyScalar(cz).add(cam.up.clone().multiplyScalar(Math.cos(b) * sr)).add(new THREE.Vector3(1, 0, 0).transformDirection(cam.matrixWorld).multiplyScalar(Math.sin(b) * sr));
      dome.position.copy(mid).add(d.multiplyScalar(60));
      renderer.clear(); renderer.render(scene, cam);
      gl.readPixels(0, 0, rw, rh, gl.RGBA, gl.UNSIGNED_BYTE, buf);
      for (let k = 0; k < sum.length; k++) sum[k] += buf[k];
    }
    const c = document.createElement('canvas'); c.width = rw; c.height = rh; const x = c.getContext('2d'), im = x.createImageData(rw, rh);
    for (let y = 0; y < rh; y++) for (let q = 0; q < rw; q++) { const s = ((rh - 1 - y) * rw + q) * 4, t = (y * rw + q) * 4, al = sum[s + 3] / N; im.data[t + 3] = al; for (let k = 0; k < 3; k++) im.data[t + k] = al ? Math.min(255, ((sum[s + k] / N) * 255) / al) : 0; }
    x.putImageData(im, 0, 0);
    const f = document.createElement('canvas'); f.width = Wp; f.height = H; const y = f.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(c, 0, 0, Wp, H);
    out.push(f.toDataURL('image/png'));
    scene.clear();
  }
  return out;
}

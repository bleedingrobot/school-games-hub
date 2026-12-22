/**
 * The robot players, made from simple shapes: a body on a hover ring, a head with a screen face, a hat, and a floating hand
 * that holds the bat. They watch the ball, cheer when they win a point and droop when they lose one. `faceSvg` draws the same
 * robot flat, for the tour cards.
 */
import * as THREE from 'three';

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.38, metalness: 0.18, ...o });
const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; return o; };

export function makeRobot(look) {
  const [body, eye, shape, hat] = look;
  const g = new THREE.Group();
  const main = mat(body);
  const dark = mat(0x1d2436, { roughness: 0.25 });
  const trim = mat(new THREE.Color(body).lerp(new THREE.Color(0xffffff), 0.45).getHex());
  const glow = new THREE.MeshBasicMaterial({ color: eye });

  const torso = mesh(new THREE.SphereGeometry(0.24, 26, 18), main, 0, 0.78, 0);
  torso.scale.set(1, 1.1, 0.8);
  const belly = mesh(new THREE.SphereGeometry(0.15, 20, 14), trim, 0, 0.78, 0.105);
  belly.scale.set(1, 1.1, 0.62);
  const ring = mesh(new THREE.TorusGeometry(0.17, 0.035, 10, 28), glow, 0, 0.47, 0);
  ring.rotation.x = Math.PI / 2;
  g.add(torso, belly, ring);

  const head = new THREE.Group();
  head.position.y = 1.24;
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d, 1, 1, 1);
  if (shape === 'box' || shape === 'kettle' || shape === 'yeti') head.add(mesh(box(0.42, 0.34, 0.32), main));
  else if (shape === 'cone') { const c = mesh(new THREE.CylinderGeometry(0.15, 0.24, 0.38, 22), main); head.add(c); }
  else if (shape === 'crab') { const c = mesh(new THREE.SphereGeometry(0.22, 24, 18), main); c.scale.set(1.25, 0.85, 0.9); head.add(c); }
  else head.add(mesh(new THREE.SphereGeometry(shape === 'emperor' ? 0.25 : 0.22, 26, 20), main));
  if (shape === 'kettle') {
    const spout = mesh(new THREE.CylinderGeometry(0.025, 0.05, 0.2, 12), trim, 0.28, 0.02, 0);
    spout.rotation.z = -0.9;
    const handle = mesh(new THREE.TorusGeometry(0.13, 0.022, 10, 20, Math.PI), dark, 0, 0.17, 0);
    head.add(spout, handle);
  }
  if (shape === 'yeti') for (const x of [-0.2, 0.2]) head.add(mesh(new THREE.SphereGeometry(0.09, 14, 10), trim, x, -0.1, 0.05), mesh(new THREE.SphereGeometry(0.07, 14, 10), trim, x, 0.12, 0.02));
  if (shape === 'crab') for (const s of [-1, 1]) { const claw = mesh(new THREE.TorusGeometry(0.065, 0.032, 10, 18, 4.6), main, s * 0.34, 0.1, 0); claw.rotation.z = s > 0 ? 0.9 : 1.7; head.add(claw); }
  if (shape === 'ball') { const band = mesh(new THREE.TorusGeometry(0.222, 0.018, 8, 34), trim); band.rotation.x = Math.PI / 2; head.add(band); }

  // The screen sits just proud of the head, however deep that is.
  const out = shape === 'emperor' ? 0.07 : shape === 'round' || shape === 'ball' ? 0.042 : 0;
  const face = mesh(new THREE.SphereGeometry(0.17, 24, 16), dark, 0, 0, 0.115 + out);
  face.scale.set(1.05, 0.72, 0.52);
  face.castShadow = false;
  head.add(face);
  const eyes = [-0.065, 0.065].map((x) => { const e = mesh(new THREE.SphereGeometry(0.03, 14, 10), glow, x, 0.02, 0.196 + out); e.scale.set(1, 1.35, 0.5); e.castShadow = false; head.add(e); return e; });
  const mouth = mesh(new THREE.TorusGeometry(0.034, 0.008, 8, 16, Math.PI), glow, 0, -0.045, 0.2 + out);
  mouth.rotation.z = Math.PI;
  mouth.castShadow = false;
  head.add(mouth);

  const gold = mat(0xffd23f, { metalness: 0.7, roughness: 0.25 });
  const add = (...m) => head.add(...m);
  if (hat === 'bow') for (const s of [-1, 1]) { const b = mesh(new THREE.ConeGeometry(0.06, 0.11, 12), mat(0xffe066), s * 0.06, 0.24, 0.03); b.rotation.z = s * Math.PI / 2; add(b); }
  if (hat === 'toast') for (const x of [-0.08, 0.08]) add(mesh(box(0.11, 0.15, 0.04), mat(0xd99a52), x, 0.21, 0));
  if (hat === 'captain') add(mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.07, 22), mat(0x23346e), 0, 0.29, 0), mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.025, 22), mat(0xffffff), 0, 0.33, 0));
  if (hat === 'shell') { const s = mesh(new THREE.ConeGeometry(0.13, 0.2, 8), mat(0xffd9a8), 0.02, 0.27, 0); s.rotation.z = -0.3; add(s); }
  if (hat === 'cherry') add(mesh(new THREE.SphereGeometry(0.13, 18, 12), mat(0xfff3f9), 0, 0.23, 0), mesh(new THREE.SphereGeometry(0.05, 14, 10), mat(0xe2243f), 0, 0.38, 0));
  if (hat === 'snorkel') { const s = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.36, 10), mat(0xffb020), 0.25, 0.16, 0); add(s, mesh(new THREE.TorusGeometry(0.15, 0.02, 8, 24), mat(0xffb020), 0, 0.02, 0.17)); }
  if (hat === 'crown') { add(mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.07, 20), gold, 0, 0.24, 0)); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; add(mesh(new THREE.ConeGeometry(0.035, 0.11, 8), gold, Math.cos(a) * 0.13, 0.32, Math.sin(a) * 0.13)); } }
  if (hat === 'antenna') add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 8), dark, 0, 0.26, 0), mesh(new THREE.SphereGeometry(0.035, 12, 10), glow, 0, 0.36, 0));
  if (hat === 'bolt') for (const s of [-1, 1]) { const b = mesh(new THREE.ConeGeometry(0.035, 0.2, 4), mat(0xffe83a), s * 0.12, 0.24, 0); b.rotation.z = -s * 0.5; add(b); }
  if (hat === 'phones') { const band = mesh(new THREE.TorusGeometry(0.235, 0.018, 8, 26, Math.PI), dark, 0, 0.02, 0); add(band, ...[-1, 1].map((s) => { const c = mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 18), mat(0xfff27a), s * 0.235, 0, 0); c.rotation.z = Math.PI / 2; return c; })); }
  if (hat === 'beanie') add(mesh(new THREE.SphereGeometry(0.21, 22, 12, 0, 6.3, 0, 1.4), mat(0xe2463f), 0, 0.06, -0.02), mesh(new THREE.SphereGeometry(0.05, 12, 10), mat(0xffffff), 0, 0.29, 0));
  if (hat === 'goggles') { const b = mesh(box(0.4, 0.1, 0.05), mat(0xff7a1a), 0, 0.15, 0.15); add(b); }
  if (hat === 'horns') for (const s of [-1, 1]) { const h = mesh(new THREE.ConeGeometry(0.05, 0.2, 12), mat(0xc9d6e4), s * 0.17, 0.24, 0); h.rotation.z = -s * 0.5; add(h); }
  if (hat === 'ring') { const r = mesh(new THREE.TorusGeometry(0.33, 0.022, 8, 36), gold); r.rotation.x = 1.25; add(r); }
  if (hat === 'flame') { const f = mesh(new THREE.ConeGeometry(0.11, 0.3, 12), new THREE.MeshBasicMaterial({ color: 0xffd23f }), 0, 0.32, -0.02); f.rotation.x = -0.25; add(f); }
  if (hat === 'star') { const s = mesh(new THREE.OctahedronGeometry(0.1), new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, 0.34, 0); s.scale.set(1, 1.3, 0.5); add(s); }
  g.add(head);

  const hand = mesh(new THREE.SphereGeometry(0.052, 16, 12), trim);
  const free = mesh(new THREE.SphereGeometry(0.052, 16, 12), trim, -0.36, 0.82, 0.1);
  g.add(free);

  let mood = 0, moodFor = 0, t = Math.random() * 9, blink = 2;
  return {
    group: g,
    hand,
    /** 1: hooray, -1: oh no. */
    feel(m) { mood = m; moodFor = 1.3; },
    update(dt, foe, ball) {
      t += dt;
      moodFor -= dt;
      if (moodFor <= 0) mood = 0;
      const x = THREE.MathUtils.clamp(foe.x * 0.86 - 0.22, -1.2, 1.2);
      g.position.x += (x - g.position.x) * Math.min(1, dt * 7);
      g.position.z = -2.02;
      g.position.y = Math.sin(t * 2.2) * 0.018 + (mood > 0 ? Math.abs(Math.sin(t * 9)) * 0.14 : 0);
      g.rotation.z = THREE.MathUtils.clamp((g.position.x - x) * 0.6, -0.25, 0.25);
      const look = Math.atan2(ball.x - g.position.x, 2.6);
      head.rotation.y += (look - head.rotation.y) * Math.min(1, dt * 8);
      head.rotation.x += ((mood < 0 ? 0.45 : 0) - head.rotation.x) * Math.min(1, dt * 6);
      blink -= dt;
      const shut = blink < 0.12 || mood < 0;
      if (blink < 0) blink = 1.6 + Math.random() * 2.6;
      for (const e of eyes) e.scale.y = shut ? 0.25 : 1.35;
      mouth.rotation.z = mood < 0 ? 0 : Math.PI;
      free.position.y = 0.82 + (mood > 0 ? 0.45 : 0) + Math.sin(t * 3) * 0.02;
      hand.position.set(foe.x, foe.y - 0.16, foe.z - 0.01);
    },
    gone() { g.traverse((o) => { o.geometry?.dispose(); }); },
  };
}

/** The robot's face, flat, for cards. `grey`: not met yet. */
export function faceSvg([body, eye, shape, hat], grey = false) {
  const b = grey ? '#5b6788' : body, e = grey ? '#8d99ba' : eye;
  const head = shape === 'box' || shape === 'kettle' || shape === 'yeti' ? `<rect x="20" y="30" width="60" height="50" rx="12" fill="${b}"/>`
    : shape === 'cone' ? `<path d="M34 28h32l12 46q0 8-8 8H30q-8 0-8-8z" fill="${b}"/>`
    : shape === 'crab' ? `<ellipse cx="50" cy="56" rx="36" ry="25" fill="${b}"/><circle cx="12" cy="40" r="9" fill="${b}"/><circle cx="88" cy="40" r="9" fill="${b}"/>`
    : `<circle cx="50" cy="55" r="${shape === 'emperor' ? 33 : 29}" fill="${b}"/>`;
  const hats = {
    bow: '<path d="M50 24 32 14v20zM50 24l18-10v20z" fill="#ffe066"/>', toast: '<rect x="30" y="16" width="16" height="18" rx="4" fill="#d99a52"/><rect x="54" y="16" width="16" height="18" rx="4" fill="#d99a52"/>',
    captain: '<rect x="28" y="20" width="44" height="12" fill="#23346e"/><rect x="24" y="13" width="52" height="9" rx="4" fill="#fff"/>', shell: '<path d="M36 30 52 8l14 22z" fill="#ffd9a8"/>',
    cherry: '<circle cx="50" cy="26" r="15" fill="#fff3f9"/><circle cx="50" cy="10" r="6" fill="#e2243f"/>', snorkel: '<path d="M84 60V12" stroke="#ffb020" stroke-width="6"/>',
    crown: '<path d="M30 32V12l10 10 10-14 10 14 10-10v20z" fill="#ffd23f"/>', antenna: '<path d="M50 30V14" stroke="#1d2436" stroke-width="3"/><circle cx="50" cy="11" r="6" fill="' + e + '"/>',
    bolt: '<path d="M34 30 24 8l16 16zM66 30 76 8 60 24z" fill="#ffe83a"/>', phones: '<path d="M18 52a32 32 0 0 1 64 0" fill="none" stroke="#1d2436" stroke-width="5"/><circle cx="17" cy="56" r="9" fill="#fff27a"/><circle cx="83" cy="56" r="9" fill="#fff27a"/>',
    beanie: '<path d="M22 44a28 28 0 0 1 56 0z" fill="#e2463f"/><circle cx="50" cy="14" r="7" fill="#fff"/>', goggles: '<rect x="20" y="32" width="60" height="11" rx="5" fill="#ff7a1a"/>',
    horns: '<path d="M26 34 16 12l20 18zM74 34 84 12 64 30z" fill="#c9d6e4"/>', ring: '<ellipse cx="50" cy="56" rx="44" ry="11" fill="none" stroke="#ffd23f" stroke-width="4"/>',
    flame: '<path d="M36 32Q38 12 52 4q-2 12 8 16 6 6 4 14z" fill="#ffd23f"/>', star: '<path d="M50 4l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill="#fff"/>',
  };
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${head}<ellipse cx="50" cy="56" rx="24" ry="15" fill="#1d2436"/><ellipse cx="41" cy="53" rx="4" ry="5.5" fill="${e}"/><ellipse cx="59" cy="53" rx="4" ry="5.5" fill="${e}"/><path d="M44 63q6 5 12 0" fill="none" stroke="${e}" stroke-width="2.5" stroke-linecap="round"/>${grey ? '' : hats[hat] ?? ''}</svg>`;
}

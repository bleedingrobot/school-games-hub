/** The saucers as you see them: the pupil's (hull, dome, cockpit, Captain Quack and their hat) and the rivals', and the beam under each. */
import * as THREE from 'three';
import { join, model } from './models.js';
import { HATS, HULLS, PILOTS, RIVAL_HULLS } from './toys.js';

export const MATS = {
  Pal: new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
  Glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
  Gold: new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true, shininess: 70, specular: 0xffe9a0, emissive: 0x5a3400 }),
  Glass: new THREE.MeshPhongMaterial({ color: 0xbff4ff, transparent: true, opacity: 0.24, shininess: 120, specular: 0xffffff, depthWrite: false }),
};
const add = (to, m, y = 0) => { for (const p of m.parts) { const mesh = new THREE.Mesh(p.geometry, MATS[p.mat]); mesh.position.y = y; mesh.castShadow = p.mat !== 'Glass'; if (p.mat === 'Glass') mesh.renderOrder = 6; to.add(mesh); } };

const BEAM = `uniform vec3 color; uniform float t, k; varying float vY; varying vec2 vP;
  void main(){ float a = 0.5 + 0.5 * sin(vY * 34.0 + t * 9.0); float streak = 0.75 + 0.25 * sin(atan(vP.y, vP.x) * 9.0 + t * 1.7);
    gl_FragColor = vec4(color, k * (0.12 + 0.3 * vY * vY + 0.09 * a) * streak); }`;

/** One saucer with its beam: { root, body, beam, ring, … }; pose() moves it all. */
export class Craft {
  /** look: { ship, beam: colour, hat } or { rival: key }. */
  constructor(scene, look) {
    this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body);
    const { rival } = look;
    this.color = new THREE.Color(rival ? { honk: 0xffb0a0, bandit: 0xffe45a, claws: 0xff9a5a, flipper: 0x8fc8ff, zog: 0xe08aff }[rival] : look.beam);
    this.rainbow = !rival && look.rainbow;
    if (rival) add(this.body, join(RIVAL_HULLS[rival])); else if (look.ship === 'classic') { add(this.body, model('ufo_body')); add(this.body, model('ufo_lights')); } else add(this.body, join(HULLS[look.ship]));
    add(this.body, model('ufo_cockpit'));
    this.pilot = new THREE.Group();
    if (rival) add(this.pilot, join(PILOTS[rival])); else add(this.pilot, model('ufo_duck'));
    if (!rival && HATS[look.hat]) { const hat = new THREE.Group(); add(hat, join(HATS[look.hat])); hat.position.set(0, 2.2, -0.05); this.pilot.add(hat); }
    this.body.add(this.pilot);
    if (rival || !HATS[look.hat]) add(this.body, model('ufo_dome'));
    else { add(this.body, model('ufo_dome')); this.body.children.at(-1).scale.set(1, 1.28, 1); this.body.children.at(-1).position.y = -0.15; } // Room for the hat.
    const cone = new THREE.CylinderGeometry(0.26, 1, 1, 40, 1, true).translate(0, -0.5, 0);
    this.beamMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { color: { value: this.color }, t: { value: 0 }, k: { value: 0 } }, fragmentShader: BEAM, vertexShader: 'varying float vY; varying vec2 vP; void main(){ vY = position.y + 1.0; vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }' });
    this.beam = new THREE.Mesh(cone, this.beamMat); this.beam.renderOrder = 5; this.beam.frustumCulled = false;
    // The ring on the ground shows what the beam will reach; it is drawn over everything, so a barn can't hide it.
    this.disc = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: this.color, transparent: true, opacity: 0, depthTest: false, depthWrite: false }));
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.95, 1, 56).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: rival ? this.color : 0xffffff, transparent: true, opacity: 0.7, depthTest: false, depthWrite: false }));
    this.disc.renderOrder = 3; this.ring.renderOrder = 4;
    this.roll = { x: 0, z: 0 };
    scene.add(this.root, this.beam, this.disc, this.ring);
    this.scene = scene;
  }
  dispose() { this.scene.remove(this.root, this.beam, this.disc, this.ring); }
  pose(s, f, dt, t) {
    const reach = f.reach(s), floor = f.floor(s.pos.x, s.pos.z), k = Math.min(1, dt * 7), jam = s.jam > 0;
    this.roll.x += (s.lean.y * -0.32 - this.roll.x) * k; this.roll.z += (s.lean.x * -0.32 - this.roll.z) * k;
    this.root.position.copy(s.pos); this.root.position.y += Math.sin(t * 2.1) * 0.18;
    this.body.rotation.set(this.roll.x + (jam ? Math.sin(t * 31) * 0.09 : 0), 0, this.roll.z + (jam ? Math.cos(t * 27) * 0.09 : 0));
    const hop = 1 + 0.09 * Math.sin(s.hop * Math.PI); this.body.scale.set(hop, 2 - hop, hop);
    this.pilot.rotation.y = jam ? t * 14 : s.lean.x * 0.7; this.pilot.position.y = 0.1 * Math.abs(Math.sin(s.hop * Math.PI * 2));
    if (this.rainbow) this.color.setHSL((t * 0.25) % 1, 1, 0.68);
    const mega = s === f.you && f.mega > 0;
    this.beam.visible = s.beam > 0.02;
    this.beam.position.set(s.pos.x, this.root.position.y - 0.75, s.pos.z); this.beam.scale.set(reach * (0.5 + 0.5 * s.beam), this.beam.position.y - floor, reach * (0.5 + 0.5 * s.beam));
    this.beamMat.uniforms.t.value = t; this.beamMat.uniforms.k.value = s.beam * (mega ? 1.5 : 1);
    this.disc.position.set(s.pos.x, floor + 0.1, s.pos.z); this.disc.scale.setScalar(reach); this.disc.material.opacity = 0.05 + s.beam * 0.2;
    this.ring.position.copy(this.disc.position); this.ring.scale.setScalar(reach); this.ring.material.color.set(jam ? 0xff5a4a : s.beam > 0 ? this.color : 0xffffff); this.ring.material.opacity = s === f.you ? 0.85 : 0.5;
  }
}

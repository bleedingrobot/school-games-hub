import * as THREE from 'three';
import { U } from '../core/SharedUniforms.js';
import { Weather } from './Weather.js';

const sech = (v) => 1 / Math.cosh(THREE.MathUtils.clamp(v, -12, 12));

/**
 * CPU twin of solitonProfile() in OCEAN_SAMPLE_GLSL — see the comment there for
 * what the shape is and why. The two must agree: the shader draws the wave and
 * this is what the camera stands on, so any drift between them shows up as the
 * eye hovering above the water or sinking through it.
 */
function solitonProfile(x, w, steep) {
  const s = sech((x > 0 ? x * (1 + steep * 1.35) : x) / w);
  const d = sech((x - w * 1.6) / (w * 1.1));
  return s * s - d * d * 0.16 * steep;
}

/**
 * The weather and the big one-off seas (rogue waves, waterspouts). The original also ran a film with camera shots; the game doesn't use it.
 */
export class Director {
  constructor(app) {
    this.app = app;
    this.weather = new Weather(app);
    this._vortexSlots = [U.uVortex0, U.uVortex1, U.uVortex2, U.uVortex3];
    this._vortices = [];
    this._solitons = [];
    this._rogue = null;
    this._hurricane = null;
  }

  // ------------------------------------------------------------- one shots
  lightningBurst(count) {
    const w = this.weather.state;
    this.app.lightning?.burst(count, {
      cloudBase: w.cloudBottom,
      radius: 1200 + w.storm * 4200,
      window: 3.5,
    });
  }

  spawnWaterspout(x, z, strength = 30) {
    this._vortices.push({ x, z, radius: 34, strength, life: 0, maxLife: 34, ramp: 3 });
    this.app.waterspout?.spawn(x, z, strength);
  }

  /** A vortex on the water with no funnel above it. */
  spawnWhirlpool(x, z, strength = 34, radius = 70) {
    this._vortices.push({ x, z, radius, strength, life: 0, maxLife: 40, ramp: 4 });
    this.app.shake?.(0.5);
  }

  /**
   * @param opts.x,z where the group forms. Defaults to just beyond the camera.
   * @param opts.angle travel direction in radians; defaults to downwind.
   */
  spawnRogue(opts = {}) {
    const ang = opts.angle ?? this.weather.state.windAngle;
    const cam = this.app.camera.position;
    const dx = Math.cos(ang), dz = Math.sin(ang);
    // Start it upwind of the viewer so it sweeps through frame rather than
    // appearing on top of them.
    const back = opts.distance ?? 400;
    this._rogue = {
      x: opts.x ?? cam.x - dx * back,
      z: opts.z ?? cam.z - dz * back,
      radius: opts.radius ?? 240,
      amp: 0, ampTarget: opts.height ?? 27,
      // One dominant crest, not a wave train. Fitting roughly a single
      // wavelength inside the group envelope is what makes it read as the one
      // that should not have been there rather than as a patch of chop; and at
      // 420 m the deep-water phase speed really is about 26 m/s, so the two
      // agree instead of the group sliding through its own carrier.
      dir: [dx, dz], wavelength: opts.wavelength ?? 420, phase: 0, life: 0, maxLife: 26,
      speed: opts.speed ?? 26,
    };
    this.app.shake?.(1.6);
  }

  /**
   * A solitary wave crossing the whole domain. Direction defaults to travelling
   * toward the camera, because a tsunami you are not in the path of is just a
   * line on the horizon.
   */
  spawnTsunami(opts = {}) {
    const cam = this.app.camera.position;
    let dx = opts.dirX, dz = opts.dirZ;
    if (dx === undefined || dz === undefined) {
      const len = Math.hypot(cam.x, cam.z) || 1;
      dx = cam.x / len; dz = cam.z / len;
    }
    const amp = opts.height ?? 34;
    this._solitons.push({
      dir: [dx, dz],
      // measured along the travel direction, so it has to start ahead of the eye
      dist: opts.distance ?? -1000,
      amp: 0, ampTarget: amp,
      width: opts.width ?? 150, steep: opts.steep ?? 1.2,
      // The lateral envelope is measured from the world origin, so a narrow
      // front only exists near 0,0 and vanishes once the camera flies away. A
      // real tsunami front is hundreds of kilometres wide; treating it as
      // effectively unbounded is both more correct and free of that trap.
      lateral: opts.lateral ?? 9000,
      speed: opts.speed ?? 105, life: 0, maxLife: 40,
    });
    this.app.shake?.(2.2);
  }

  spawnHurricane(x, z, strength = 26) {
    this._hurricane = { x, z, eye: 900, intensity: 0, target: strength, life: 0, maxLife: 60 };
  }

  hasEvents() {
    return this._solitons.length > 0 || this._vortices.length > 0
      || !!this._rogue || !!this._hurricane;
  }

  /**
   * CPU mirror of the analytic disaster displacement in OCEAN_SAMPLE_GLSL.
   * The FFT cascades live on the GPU and are not readable cheaply, but the
   * event fields are plain maths — enough for the camera to ride a passing
   * tsunami instead of being swallowed by it.
   */
  eventHeight(x, z) {
    let h = 0;

    for (const s of this._solitons) {
      if (s.amp <= 0.001) continue;
      const len = Math.hypot(s.dir[0], s.dir[1]) || 1;
      const dx = s.dir[0] / len, dz = s.dir[1] / len;
      const along = x * dx + z * dz - s.dist;
      const lat = x * -dz + z * dx;
      const latEnv = Math.exp(-(lat * lat) / (s.lateral * s.lateral + 1));
      h += s.amp * solitonProfile(along, Math.max(s.width, 1), s.steep) * latEnv;
    }

    const r = this._rogue;
    if (r && r.amp > 0.001) {
      const dx = x - r.x, dz = z - r.z;
      const R = Math.max(r.radius, 1);
      const env = Math.exp(-(dx * dx + dz * dz) / (R * R));
      // Only the envelope matters here; the carrier oscillates about zero and
      // chasing its exact phase would make the camera judder.
      h += env * r.amp * 0.8;
    }

    const hur = this._hurricane;
    if (hur && hur.intensity > 0.001) {
      const dx = x - hur.x, dz = z - hur.z;
      const eye = Math.max(hur.eye, 50);
      const xr = (Math.hypot(dx, dz) + 1e-3) / eye;
      const ring = Math.exp(-Math.pow((xr - 1.25) * 1.4, 2));
      h += ring * hur.intensity * 3.0 - Math.exp(-xr * xr * 1.6) * hur.intensity * 0.4;
    }

    for (const v of this._vortices) {
      if (!v.current) continue;
      const dx = x - v.x, dz = z - v.z;
      const xr = (Math.hypot(dx, dz) + 1e-3) / Math.max(v.radius, 1);
      h -= v.current / (1 + xr * xr * 2.2);
    }

    return h;
  }

  clearEvents() {
    this._vortices.length = 0;
    this._solitons.length = 0;
    this._rogue = null;
    this._hurricane = null;
    // The funnel outlives its ocean vortex, so without this a spout follows the
    // camera into the next act and stands in the middle of a calm sea.
    this.app.waterspout?.clear();
  }

  // ------------------------------------------------------------------ tick
  update(dt) {
    this.weather.update(dt);
    this._updateFields(dt);
  }

  _updateFields(dt) {
    // ---- vortices
    for (let i = this._vortices.length - 1; i >= 0; i--) {
      const v = this._vortices[i];
      v.life += dt;
      if (v.life > v.maxLife) { this._vortices.splice(i, 1); continue; }
      const up = THREE.MathUtils.smoothstep(v.life, 0, v.ramp);
      const down = 1 - THREE.MathUtils.smoothstep(v.life, v.maxLife - 5, v.maxLife);
      v.current = v.strength * up * down;
      // drift with the wind
      const w = this.weather.state;
      v.x += Math.cos(w.windAngle) * w.windSpeed * 0.16 * dt;
      v.z += Math.sin(w.windAngle) * w.windSpeed * 0.16 * dt;
    }
    for (let i = 0; i < 4; i++) {
      const v = this._vortices[i];
      if (v) this._vortexSlots[i].value.set(v.x, v.z, v.radius, v.current || 0);
      else this._vortexSlots[i].value.set(0, 0, 1, 0);
    }

    // ---- solitons
    const solSlots = [[U.uSoliton0, U.uSoliton0b], [U.uSoliton1, U.uSoliton1b]];
    const cam = this.app.camera.position;
    for (let i = this._solitons.length - 1; i >= 0; i--) {
      const s = this._solitons[i];
      s.life += dt;
      s.dist += s.speed * dt;
      s.amp += (s.ampTarget - s.amp) * (1 - Math.exp(-dt * 0.8));
      // The instant the face reaches the eye is the beat the whole event is
      // built around. Without a kick there the wall just slides past, and the
      // camera rides up it as smoothly as an elevator.
      const along = cam.x * s.dir[0] + cam.z * s.dir[1] - s.dist;
      if (s.prevAlong > s.width * 0.6 && along <= s.width * 0.6) {
        this.app.shake?.(Math.min(3.2, 0.6 + s.amp * 0.07));
      }
      s.prevAlong = along;
      if (s.life > s.maxLife) { this._solitons.splice(i, 1); continue; }
    }
    for (let i = 0; i < 2; i++) {
      const s = this._solitons[i];
      if (s) {
        const fade = 1 - THREE.MathUtils.smoothstep(s.life, s.maxLife - 6, s.maxLife);
        solSlots[i][0].value.set(s.dir[0], s.dir[1], s.dist, s.amp * fade);
        solSlots[i][1].value.set(s.width, s.steep, s.lateral, s.speed);
      } else {
        solSlots[i][0].value.set(0, -1, 0, 0);
        solSlots[i][1].value.set(100, 0.5, 500, 20);
      }
    }

    // ---- rogue group
    if (this._rogue) {
      const r = this._rogue;
      r.life += dt;
      r.phase += dt * 1.6;
      r.x += r.dir[0] * r.speed * dt;
      r.z += r.dir[1] * r.speed * dt;
      const up = THREE.MathUtils.smoothstep(r.life, 0, 5);
      const down = 1 - THREE.MathUtils.smoothstep(r.life, r.maxLife - 6, r.maxLife);
      r.amp = r.ampTarget * up * down;
      // Same beat as the soliton: kick the camera as the group arrives.
      const reach = Math.hypot(cam.x - r.x, cam.z - r.z);
      if (r.prevReach > r.radius && reach <= r.radius) {
        this.app.shake?.(Math.min(2.8, 0.5 + r.amp * 0.06));
      }
      r.prevReach = reach;
      U.uRogue.value.set(r.x, r.z, r.radius, r.amp);
      U.uRogueB.value.set(r.dir[0], r.dir[1], r.wavelength, r.phase);
      if (r.life > r.maxLife) this._rogue = null;
    } else {
      U.uRogue.value.set(0, 0, 1, 0);
    }

    // ---- hurricane
    if (this._hurricane) {
      const h = this._hurricane;
      h.life += dt;
      const up = THREE.MathUtils.smoothstep(h.life, 0, 8);
      const down = 1 - THREE.MathUtils.smoothstep(h.life, h.maxLife - 6, h.maxLife);
      h.intensity = h.target * up * down;
      U.uHurricane.value.set(h.x, h.z, h.eye, h.intensity);
      if (h.life > h.maxLife) this._hurricane = null;
    } else {
      U.uHurricane.value.set(0, 0, 900, 0);
    }
  }
}

export function installDirector(app) {
  const director = new Director(app);
  app.director = director;
  app.weather = director.weather;
  return director;
}

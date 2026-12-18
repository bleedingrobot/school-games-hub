/**
 * The effects of a run in one place: it turns run events into little bursts.
 * Use: `const fx = createFx(scene, settings, reducedMotion)`, then every step `fx.onEvents(runEvents(prev, now))`,
 * every frame `fx.update(dt)`.
 */
import type * as THREE from 'three';
import { BALL_RADIUS } from '../../../../shared/marble/config';
import type { QualitySettings } from '../quality';
import type { RunEvent } from './events';
import { createParticles } from './particles';

export { runEvents, type RunEvent } from './events';
export { makeMarble, makeTrail, type MarbleKind, type MarbleObject, type MarbleOptions, type Trail } from './marbleLook';
export { makeSkyDome, makeSkyUniforms, type SkyDome, type SkyUniforms } from './sky';
export { createParticles, type Particles } from './particles';

/** A landing at least this fast (tiles per second, downwards) also throws sparks. */
const HARD_LAND_SPEED = 3.5;

export interface Fx {
  /** Events come from `runEvents`, in grid units (x, y, z = height in tiles). A `gem` event shows where `gemPos(id)` says (three.js space), if given. */
  onEvents(events: RunEvent[]): void;
  /** A puff where an answer-gate door opens (three.js space). */
  doorOpen(x: number, y: number, z: number): void;
  update(dt: number): void;
  setQuality(settings: QualitySettings): void;
  dispose(): void;
}

export function createFx(scene: THREE.Object3D, settings: QualitySettings, reducedMotion: boolean, gemPos?: (id: number) => { x: number; y: number; z: number } | undefined): Fx {
  const particles = createParticles(settings, reducedMotion);
  scene.add(particles.object);
  // The engine's z is already the height three.js uses (the renderer puts the marble at z + BALL_RADIUS), and its y is three.js z.
  const up = (z: number) => z;
  return {
    onEvents(events) {
      for (const e of events) {
        if (e.kind === 'land') {
          particles.dust(e.x, up(e.z), e.y, 0xe8d4a2, Math.min(2, e.speed / 5));
          // A hard landing throws a few sparks too.
          if (e.speed >= HARD_LAND_SPEED) particles.sparks(e.x, up(e.z), e.y, 0, 0.001, Math.min(1.2, e.speed / 8), Math.PI);
        } else if (e.kind === 'bump') {
          // Sparks leave from the marble's surface on the side it was hit, spraying the way it was pushed.
          const r = BALL_RADIUS * 0.9;
          particles.sparks(e.x - e.nx * r, up(e.z) + BALL_RADIUS, e.y - e.ny * r, e.nx, e.ny, Math.min(1.5, e.strength / 5));
        } else if (e.kind === 'fall') particles.splash(e.x, up(e.z), e.y);
        else if (e.kind === 'finish') {
          particles.confetti(e.x, up(e.z), e.y);
          particles.burst(e.x, up(e.z), e.y, undefined, 1.4);
        } else if (e.kind === 'checkpoint') particles.burst(e.x, up(e.z), e.y, [0xfde047, 0x67e8f9, 0xf9a8d4, 0xffffff], 1.2);
        else if (e.kind === 'bigair') particles.burst(e.x, up(e.z), e.y, [0x67e8f9, 0xffffff, 0xa5f3fc], 0.9);
        else if (e.kind === 'respawn') particles.sparkle(e.x, up(e.z), e.y);
        else if (e.kind === 'gem') {
          const at = gemPos?.(e.id);
          if (at) {
            particles.sparkle(at.x, at.y, at.z);
            particles.burst(at.x, at.y, at.z, [0x22d3ee, 0xa78bfa, 0xf472b6, 0xfde047], 0.7);
          }
        }
      }
    },
    doorOpen: (x, y, z) => particles.dust(x, y, z, 0xd6c7a1, 1.5),
    update: (dt) => particles.update(dt),
    setQuality: (s) => particles.setQuality(s),
    dispose() {
      particles.dispose();
    },
  };
}

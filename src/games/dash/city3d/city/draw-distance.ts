/** Re-pick in-range instances only after the camera has moved this far... */
export const RECULL_STEP = 20;

/** ...and no more often than this, so an orbiting City View camera does not repack every frame. */
export const RECULL_SECONDS = 0.35;

/** A range this wide already covers the whole island: draw everything and stop repacking. */
export const DRAW_EVERYTHING = 1500;

/** Games Hub: how much of each range this device draws (stage.tsx lowers it on a slow one). */
export const drawing = { share: 1 };

/** Camera-relative range for culled batches. */
export const drawRadius = (distance: number, cameraHeight: number) =>
  distance * drawing.share + Math.max(0, cameraHeight);

/** Past this everything is lost in the fog. */
export const FOG_END = 460;

/** Nearer than this a thing is kept even behind the camera, for its shadow and for a quick turn. */
export const KEEP_NEAR = 75;

/** Turning this far (radians) picks again; the view kept is wider than the screen by at least as much. */
const TURN = 0.26;

export type CullState = { x: number; z: number; radius: number; time: number; yaw?: number };

/** `shouldRecull` for batches that also leave out what is behind the camera. */
export function shouldReview(last: CullState, x: number, z: number, radius: number, time: number, yaw: number) {
  const turned = last.yaw === undefined || Math.cos(yaw - last.yaw) < Math.cos(TURN);

  if (!turned && Math.hypot(x - last.x, z - last.z) < RECULL_STEP && Math.abs(radius - last.radius) < RECULL_STEP) {
    return false;
  }

  if (time - last.time < 0.1) {
    return false;
  }

  Object.assign(last, { x, z, radius, time, yaw });

  return true;
}

/**
 * Whether a culled batch should re-pick its instances this frame. Updates `last` when it does.
 * Once a range covers the island, further moves change nothing until the camera comes back down.
 */
export function shouldRecull(last: CullState, x: number, z: number, radius: number, time: number) {
  const everything = radius >= DRAW_EVERYTHING;

  if (everything && last.radius >= DRAW_EVERYTHING) {
    return false;
  }

  const moved =
    !(Math.hypot(x - last.x, z - last.z) < RECULL_STEP) ||
    Math.abs(radius - last.radius) >= RECULL_STEP ||
    everything;

  if (!moved || time - last.time < RECULL_SECONDS) {
    return false;
  }

  last.x = x;
  last.z = z;
  last.radius = radius;
  last.time = time;

  return true;
}

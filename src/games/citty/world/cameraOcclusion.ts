export interface Vec3Like {
  x: number;
  y: number;
  z: number;
}

export interface CameraBlockerBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  minY: number;
  maxY: number;
  /** Ignored while the player is inside this enterable building (indoor cutaway handles it). */
  buildingIndex?: number;
  /** If true, does not pull camera zoom in — only fades/hides meshes blocking sightline (e.g. trees, arches). */
  cutawayOnly?: boolean;
  /** Scene objects hidden whenever this box still blocks the final [target -> camera] sightline. */
  occluderObjects?: { visible: boolean }[];
}

export interface CameraOcclusionOptions {
  /** Minimum allowed camera distance from target so the camera never clips inside the player. */
  minDistance?: number;
  /** Extra padding pushed forward in front of the hit wall to protect the camera near plane. */
  wallMargin?: number;
  /** Slight box inflation radius simulating a camera probe sphere against wall corners. */
  probeRadius?: number;
}

function isPointStrictlyInside(p: Vec3Like, b: CameraBlockerBox): boolean {
  return (
    p.x > b.minX &&
    p.x < b.maxX &&
    p.y > b.minY &&
    p.y < b.maxY &&
    p.z > b.minZ &&
    p.z < b.maxZ
  );
}

/**
 * Exact 3D slab ray-vs-AABB intersection returning the nearest entry distance `t`
 * along `origin + dir * t` (where `dir` is unit-length), or `null` if no hit within `[0, maxDist]`.
 *
 * Importantly, if `origin` is outside the unpadded wall box yet grazes inside the `pad` cushion
 * (e.g. kitty hugging a sidewalk wall 0.15 m away), returns `0` instead of `null` so the wall
 * is NEVER skipped!
 */
export function intersectRayAABB(
  origin: Vec3Like,
  dir: Vec3Like,
  maxDist: number,
  box: CameraBlockerBox,
  pad = 0,
): number | null {
  const minX = box.minX - pad;
  const maxX = box.maxX + pad;
  const minY = box.minY - pad;
  const maxY = box.maxY + pad;
  const minZ = box.minZ - pad;
  const maxZ = box.maxZ + pad;

  let tMin = 0;
  let tMax = maxDist;

  // X slab
  if (Math.abs(dir.x) < 1e-8) {
    if (origin.x < minX || origin.x > maxX) return null;
  } else {
    const inv = 1 / dir.x;
    let t1 = (minX - origin.x) * inv;
    let t2 = (maxX - origin.x) * inv;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }

  // Y slab
  if (Math.abs(dir.y) < 1e-8) {
    if (origin.y < minY || origin.y > maxY) return null;
  } else {
    const inv = 1 / dir.y;
    let t1 = (minY - origin.y) * inv;
    let t2 = (maxY - origin.y) * inv;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }

  // Z slab
  if (Math.abs(dir.z) < 1e-8) {
    if (origin.z < minZ || origin.z > maxZ) return null;
  } else {
    const inv = 1 / dir.z;
    let t1 = (minZ - origin.z) * inv;
    let t2 = (maxZ - origin.z) * inv;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }

  if (tMin > 0.001) return tMin;

  // Ray started inside the padded box: if origin is outside the real wall AND the ray travels
  // further into the wall (tMax > 0.05), treat it as an immediate hit (t = 0) instead of ignoring!
  if (!isPointStrictlyInside(origin, box) && tMax > 0.05) {
    // Verify the ray actually hits the unpadded wall ahead
    const exactHit = pad > 0 ? intersectRayAABB(origin, dir, maxDist, box, 0) : null;
    if (exactHit !== null) return exactHit;
    return 0;
  }

  return null;
}

/**
 * Spring-arm camera occlusion solver: casts a 3D ray from `target` toward the desired camera
 * position and pulls the camera smoothly in front of any city wall, tower, or building blocking
 * the player's view (while skipping the active shop interior handled by wall cutaway).
 */
export function computeOccludedCameraDistance(
  target: Vec3Like,
  unitDirToCamera: Vec3Like,
  desiredDistance: number,
  blockers: readonly CameraBlockerBox[],
  activeBuildingIndex = -1,
  options: CameraOcclusionOptions = {},
): number {
  const minDistance = options.minDistance ?? 1.65;
  const wallMargin = options.wallMargin ?? 0.35;
  const probeRadius = options.probeRadius ?? 0.2;

  let bestDist = desiredDistance;
  for (let i = 0; i < blockers.length; i++) {
    const b = blockers[i];
    if (b.cutawayOnly) continue;
    if (b.buildingIndex !== undefined && b.buildingIndex === activeBuildingIndex) {
      continue;
    }
    const hit = intersectRayAABB(target, unitDirToCamera, bestDist, b, probeRadius);
    if (hit !== null) {
      const pulled = Math.max(minDistance, hit - wallMargin);
      if (pulled < bestDist) {
        bestDist = pulled;
      }
    }
  }
  return bestDist;
}

/**
 * Returns the indices of every `CameraBlockerBox` that STILL blocks the final segment from
 * `target` to `cameraPos` (for example when kitty hugs a wall 0.4 m away where even `minDistance`
 * places the camera inside/behind the wall, or when passing under a tree canopy / archway).
 * Used to cleanly hide those specific obstructing meshes with anti-flicker hold hysteresis!
 */
export function findOccludingBlockerIndices(
  target: Vec3Like,
  cameraPos: Vec3Like,
  blockers: readonly CameraBlockerBox[],
  activeBuildingIndex = -1,
  pad = 0.22,
): number[] {
  const dx = cameraPos.x - target.x;
  const dy = cameraPos.y - target.y;
  const dz = cameraPos.z - target.z;
  const dist = Math.hypot(dx, dy, dz);
  if (dist < 1e-4) return [];

  const dir: Vec3Like = { x: dx / dist, y: dy / dist, z: dz / dist };
  const out: number[] = [];

  for (let i = 0; i < blockers.length; i++) {
    const b = blockers[i];
    if (b.buildingIndex !== undefined && b.buildingIndex === activeBuildingIndex) {
      continue;
    }
    // Check either the ray hits this box before cameraPos OR cameraPos itself lies inside this box!
    const camInside =
      cameraPos.x >= b.minX - pad &&
      cameraPos.x <= b.maxX + pad &&
      cameraPos.y >= b.minY - pad &&
      cameraPos.y <= b.maxY + pad &&
      cameraPos.z >= b.minZ - pad &&
      cameraPos.z <= b.maxZ + pad;
    if (camInside || intersectRayAABB(target, dir, dist, b, pad) !== null) {
      out.push(i);
    }
  }
  return out;
}

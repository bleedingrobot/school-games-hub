import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import type { AABB } from "../../../../../shared/dash/city/city";
import { FOG_END, KEEP_NEAR, drawRadius, shouldReview, type CullState } from "./draw-distance";

export type Instance = {
  pos: [number, number, number];
  scale?: number | [number, number, number];
  rotY?: number;
  rotX?: number;
  color?: string;
};

/** Draw distances for street-level props: past these they are a few pixels inside the fog. */
export const PROP_DRAW_DISTANCE = 340;

export const TREE_DRAW_DISTANCE = 460;

/** Full transform and colour tables, kept so a culled batch can be repacked without recomputing. */
export type InstanceTable = {
  matrices: Float32Array;
  colors: Float32Array | undefined;
  /** How far each instance reaches from its middle. */
  reach: Float32Array;
  last: CullState;
};

/** Remembers a batch that has just been uploaded whole. */
export function keepTable(mesh: THREE.InstancedMesh): InstanceTable {
  const matrices = Float32Array.from(mesh.instanceMatrix.array);
  mesh.geometry.computeBoundingSphere();
  const sphere = mesh.geometry.boundingSphere;
  const size = sphere ? sphere.radius + sphere.center.length() : 1;
  const reach = new Float32Array(mesh.count);

  for (let i = 0; i < reach.length; i++) {
    const at = i * 16;
    const long = (from: number) => Math.hypot(matrices[at + from], matrices[at + from + 1], matrices[at + from + 2]);
    reach[i] = size * Math.max(long(0), long(4), long(8));
  }

  return {
    matrices,
    colors: mesh.instanceColor ? Float32Array.from(mesh.instanceColor.array) : undefined,
    reach,
    last: { x: Number.NaN, z: Number.NaN, radius: 0, time: -Infinity },
  };
}

const facing = new THREE.Vector3();

/**
 * Draws only the instances near enough to see and not behind the camera (half the screen is wider than half the height by its shape,
 * so the kept view is worked out from both). Runs a few times a second at most.
 */
export function cull(mesh: THREE.InstancedMesh, full: InstanceTable, distance: number, camera: THREE.Camera, time: number, slots?: Int32Array) {
  const { x, y, z } = camera.position;
  const radius = drawRadius(distance, y);
  camera.getWorldDirection(facing);
  const yaw = Math.atan2(facing.x, facing.z);

  if (!shouldReview(full.last, x, z, radius, time, yaw)) {
    return;
  }

  const wide = camera instanceof THREE.PerspectiveCamera ? Math.atan(Math.tan(0.62) * camera.aspect) : 1;
  const least = Math.cos(Math.min(Math.PI, wide + 0.4));
  const sin = Math.sin(yaw);
  const cos = Math.cos(yaw);
  const matrices = mesh.instanceMatrix.array;
  const colors = mesh.instanceColor?.array;
  let drawn = 0;
  slots?.fill(-1);

  for (let index = 0; index < full.reach.length; index++) {
    const dx = full.matrices[index * 16 + 12] - x;
    const dz = full.matrices[index * 16 + 14] - z;
    const far = Math.hypot(dx, dz) - full.reach[index];

    if (far > radius || (far > KEEP_NEAR && dx * sin + dz * cos < least * far)) {
      continue;
    }

    matrices.set(full.matrices.subarray(index * 16, index * 16 + 16), drawn * 16);

    if (colors && full.colors) {
      colors.set(full.colors.subarray(index * 3, index * 3 + 3), drawn * 3);
    }

    if (slots) {
      slots[index] = drawn;
    }

    drawn++;
  }

  mesh.count = drawn;
  mesh.visible = drawn > 0;
  mesh.instanceMatrix.needsUpdate = true;

  if (mesh.instanceColor) {
    mesh.instanceColor.needsUpdate = true;
  }
}

/**
 * Upload a static batch. Only instances within `drawDistance` of the camera and in front of it are
 * drawn, so a large island's props do not all cost vertex and shadow work every frame.
 */
export function useInstances(
  ref: RefObject<THREE.InstancedMesh | null>,
  items: Instance[],
  drawDistance = FOG_END,
  trackSlots = false,
) {
  const slots = useRef<Int32Array | undefined>(undefined);
  const table = useRef<InstanceTable | undefined>(undefined);

  useLayoutEffect(() => {
    const mesh = ref.current;

    if (!mesh) {
      return;
    }

    const matrix = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const tilt = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3(1, 0, 0);
    const color = new THREE.Color();

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const s = it.scale ?? 1;
      const sv = Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s);
      q.setFromAxisAngle(up, it.rotY ?? 0);

      if (it.rotX) {
        q.multiply(tilt.setFromAxisAngle(right, it.rotX));
      }

      matrix.compose(new THREE.Vector3(...it.pos), q, sv);
      mesh.setMatrixAt(i, matrix);

      if (it.color) {
        mesh.setColorAt(i, color.set(it.color));
      }
    }

    slots.current = trackSlots ? Int32Array.from(items, (_, i) => i) : undefined;

    mesh.count = items.length;
    mesh.instanceMatrix.needsUpdate = true;

    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }

    // Bounds cover every instance, so they stay valid (if generous) whatever subset is drawn.
    mesh.computeBoundingBox();
    mesh.computeBoundingSphere();

    table.current = keepTable(mesh);
  }, [ref, items, trackSlots]);

  useFrame(({ camera, clock }) => {
    if (ref.current && table.current) {
      cull(ref.current, table.current, drawDistance, camera, clock.elapsedTime, slots.current);
    }
  });

  return slots;
}

/** Box instance that exactly fills a solid AABB, so visuals and collision never disagree. */
export const boxInstance = (box: AABB): Instance => ({
  pos: [(box.minX + box.maxX) / 2, (box.base + box.top) / 2, (box.minZ + box.maxZ) / 2],
  scale: [box.maxX - box.minX, box.top - box.base, box.maxZ - box.minZ],
});

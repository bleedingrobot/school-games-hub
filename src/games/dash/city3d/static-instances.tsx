import { useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { FOG_END } from "./city/draw-distance";
import { cull, keepTable, type InstanceTable } from "./city/instances";

export type StaticInstance = {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number];
  color?: string;
};

interface StaticInstancesProps {
  items: StaticInstance[];
  geometry?: THREE.BufferGeometry;
  material?: THREE.Material | THREE.Material[];
  localMatrix?: THREE.Matrix4;
  children?: ReactNode;
  shadows?: boolean;
}

/** Immutable scenery: only what is near and ahead is drawn. */
export function StaticInstances({
  items,
  geometry,
  material,
  localMatrix,
  children,
  shadows,
}: StaticInstancesProps) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const table = useRef<InstanceTable | null>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;

    if (!mesh) {
      return;
    }

    const transform = new THREE.Object3D();
    const color = new THREE.Color();

    for (let index = 0; index < items.length; index++) {
      const item = items[index];
      transform.position.set(...item.position);
      transform.rotation.set(...(item.rotation ?? [0, 0, 0]));
      transform.scale.set(...(item.scale ?? [1, 1, 1]));
      transform.updateMatrix();

      if (localMatrix) {
        transform.matrix.multiply(localMatrix);
      }

      mesh.setMatrixAt(index, transform.matrix);

      if (item.color) {
        mesh.setColorAt(index, color.set(item.color));
      }
    }

    mesh.count = items.length;
    mesh.instanceMatrix.needsUpdate = true;

    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }

    mesh.computeBoundingSphere();
    table.current = keepTable(mesh);
  }, [items, localMatrix]);
  useFrame(({ camera, clock }) => {
    if (ref.current && table.current) {
      cull(ref.current, table.current, FOG_END, camera, clock.elapsedTime);
    }
  });

  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, items.length]}
      castShadow={shadows}
      receiveShadow={shadows}
    >
      {children}
    </instancedMesh>
  );
}

interface GltfInstancesProps {
  scene: THREE.Object3D;
  items: StaticInstance[];
  shadows?: boolean;
  batchKey?: string;
}

/** Walk a GLB scene into instanced parts, sharing the cached model's buffers. */
export function GltfInstances({ scene, items, shadows, batchKey }: GltfInstancesProps) {
  const parts = useMemo(() => {
    scene.updateMatrixWorld(true);
    const meshes: THREE.Mesh[] = [];
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) {
        return;
      }

      if (shadows) {
        object.castShadow = true;
        object.receiveShadow = true;
      }

      // SAFETY: The Mesh guard identifies the standard GLTF geometry/material contract.
      meshes.push(object as THREE.Mesh);
    });

    return meshes;
  }, [scene, shadows]);

  return (
    <>
      {parts.map((part) => (
        <StaticInstances
          key={batchKey ? `${batchKey}-${part.uuid}` : part.uuid}
          items={items}
          geometry={part.geometry}
          material={part.material}
          localMatrix={part.matrixWorld}
          shadows={shadows}
        />
      ))}
    </>
  );
}

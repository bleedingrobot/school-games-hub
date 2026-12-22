/** One car, or one roof topper on its own, on nothing: scripts/dash-cars.mjs photographs these for the garage. `window.__show`. */
import { Canvas } from '@react-three/fiber';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { Material, Mesh, Object3D } from 'three';
import { PAINTS, type Car, type Paint, type Top } from '../../shared/dash/config';
import { CarModel } from '../../src/games/dash/city3d/car-model';
import { Topper } from '../../src/games/dash/city3d/toppers';

type Shot = { car: Car; paint?: Paint; top?: Top };
declare global {
  interface Window { __show?: (shot: Shot | null) => void }
}
/** Drawn only to hide what is behind it, so a topper's picture has the roof cut out of it. */
const hide = (o: Object3D | null) => o?.traverse((m) => {
  const mesh = m as Mesh;
  if (!mesh.material) return;
  mesh.material = (mesh.material as Material).clone();
  mesh.material.colorWrite = false;
});

function Studio() {
  const [shot, setShot] = useState<Shot | null>({ car: 'taxi', paint: 'yellow' });
  window.__show = setShot;
  const alone = !shot?.paint;
  return (
    <Canvas dpr={1} camera={{ position: [5.4, 3.5, 6.6], fov: 35 }} gl={{ alpha: true, preserveDrawingBuffer: true, antialias: true }} onCreated={({ camera }) => camera.lookAt(0, 0.62, 0)}>
      <hemisphereLight args={['#ffffff', '#a8b4c8', 2.4]} />
      <directionalLight position={[4, 8, 6]} intensity={2.6} />
      {shot && <group key={JSON.stringify(shot)}>
        <group ref={alone ? hide : undefined}>
          <CarModel kind={shot.car} color={PAINTS[shot.paint ?? 'yellow']} lod="full" animateWheels={false} sign={!shot.top} />
        </group>
        {shot.top && <Topper top={shot.top} car={shot.car} />}
      </group>}
    </Canvas>
  );
}
createRoot(document.getElementById('root') as HTMLElement).render(<Studio />);

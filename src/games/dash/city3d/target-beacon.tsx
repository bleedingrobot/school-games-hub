import { CAR_ORIGIN_HEIGHT } from "../../../../shared/dash/city/vehicle";
import { Float, Text } from "./drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { makeBeaconGlow } from "./textures";
import { LEG } from "../../../../shared/dash/config";
import { ownPose } from "./driving-state";
import { wayYaw } from "./live";

const TARGET_RADIUS = LEG.stopRadius;
const CHECKPOINT_COUNT = LEG.gates;

interface CheckpointGateProps {
  place: { x: number; z: number; yaw: number };
  number: number;
  /** The gate after this one: paler, so nobody drives at it first. */
  later?: boolean;
}

/** A holographic gate faces the road and stays passable from either direction. */
export function CheckpointGate({ place, number, later = false }: CheckpointGateProps) {
  const color = later ? "#8fa3b8" : number === CHECKPOINT_COUNT ? "#ffd400" : "#00dcff";

  return (
    <group position={[place.x, 0, place.z]} rotation-y={place.yaw}>
      {[-7, 7].map((x) => (
        <group position={[x, 0, 0]} key={x}>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.42, 0.75, 0.9, 8]} />
            <meshStandardMaterial color="#193440" metalness={0.32} />
          </mesh>
          <mesh position={[0, 8.6, 0]}>
            <boxGeometry args={[0.8, 1.95, 0.78]} />
            <meshBasicMaterial color={color} />
          </mesh>
          <mesh position={[0, 4.4, 0]}>
            <boxGeometry args={[0.5, 8.8, 0.5]} />
            <meshBasicMaterial color={color} transparent opacity={0.75} />
          </mesh>
          <mesh position={[0, 0.15, 0]} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[0.65, 1, 16]} />
            <meshBasicMaterial color={color} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 8.6, 0]}>
        <boxGeometry args={[14.5, 1.6, 0.5]} />
        <meshBasicMaterial color="#102632" />
      </mesh>
      {[-1, 1].map((side) => (
        <Text
          key={side}
          position={[0, 8.6, side * 0.27]}
          rotation-y={side === 1 ? 0 : Math.PI}
          fontSize={1.2}
          color={color}
        >
          {number === CHECKPOINT_COUNT ? "FINISH" : `GATE ${number}`}
        </Text>
      ))}
      <mesh position={[0, 0.18, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[14, 2.4]} />
        <meshBasicMaterial color={color} transparent opacity={0.34} depthWrite={false} />
      </mesh>
      <Float speed={2} floatIntensity={0.4} rotationIntensity={0}>
        <mesh position={[0, 12, 0]} rotation-x={Math.PI}>
          <coneGeometry args={[1.5, 2.5, 4]} />
          <meshBasicMaterial color={color} />
        </mesh>
      </Float>
    </group>
  );
}

interface TargetBeaconProps {
  pos: [number, number];
  dropoff: boolean;
}

/** Grounded delivery zone: pulsing ring + soft pillar + bobbing cone, sitting on the sidewalk plane. */
export function TargetBeacon({ pos, dropoff }: TargetBeaconProps) {
  const color = dropoff ? "#65f578" : "#ff7a00";
  const glow = useMemo(() => makeBeaconGlow(), []);
  useEffect(() => () => glow.dispose(), [glow]);
  const ring = useRef<THREE.Mesh>(null);
  const beam = useRef<THREE.Group>(null);
  useFrame(({ clock, camera }) => {
    if (beam.current) {
      beam.current.rotation.y = Math.atan2(camera.position.x - pos[0], camera.position.z - pos[1]);
    }

    const s = 1 + Math.sin(clock.elapsedTime * 2.5) * 0.1;
    ring.current?.scale.set(s, s, 1);
  });

  return (
    <group position={[pos[0], 0, pos[1]]}>
      <mesh ref={ring} rotation-x={-Math.PI / 2} position={[0, 0.34, 0]}>
        <ringGeometry args={[5.45, 6.12, 64]} />
        <meshBasicMaterial color={color} transparent opacity={0.96} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.32, 0]}>
        <circleGeometry args={[TARGET_RADIUS, 64]} />
        <meshBasicMaterial color={color} transparent opacity={0.24} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.35, 0]}>
        <ringGeometry args={[TARGET_RADIUS - 0.27, TARGET_RADIUS, 72]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <group ref={beam} position={[0, 13.3, 0]}>
        <mesh>
          <planeGeometry args={[23, 26]} />
          <meshBasicMaterial
            transparent
            map={glow}
            color={color}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh position-y={-4}>
          <planeGeometry args={[5, 18]} />
          <meshBasicMaterial
            transparent
            map={glow}
            color={dropoff ? "#eaffb6" : "#ffe65a"}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>
      <Float speed={3} floatIntensity={0.5} rotationIntensity={0}>
        <mesh position={[0, 17.35, 0]} rotation-x={-Math.PI / 2}>
          <torusGeometry args={[1.55, 0.12, 6, 16]} />
          <meshBasicMaterial color={color} />
        </mesh>
        <mesh position={[0, 15.5, 0]} rotation-x={Math.PI}>
          <coneGeometry args={[1.9, 3.2, 4]} />
          <meshBasicMaterial color={color} />
        </mesh>
      </Float>
    </group>
  );
}

const CHEVRON_COUNT = 3;

// Rotating the XY shape onto the road maps its negative Y tip to forward (+Z).
const chevronOutline = new THREE.Shape()
  .moveTo(0, -1.1)
  .lineTo(1.35, 0.1)
  .lineTo(1.35, 0.95)
  .lineTo(0, -0.15)
  .lineTo(-1.35, 0.95)
  .lineTo(-1.35, 0.1)
  .closePath();

interface TargetPointerProps {
  color: string;
}

/** Flowing chevrons immediately ahead of the car, aimed along the streets to the next goal. */
export function TargetPointer({ color }: TargetPointerProps) {
  const group = useRef<THREE.Group>(null);
  const marker = useMemo(() => new THREE.ShapeGeometry(chevronOutline), []);
  useEffect(() => () => marker.dispose(), [marker]);
  const chevrons = useRef<Array<THREE.Mesh | null>>([]);
  useFrame(({ clock }) => {
    const g = group.current;

    if (!g) {
      return;
    }

    g.position.set(ownPose.x, ownPose.y - CAR_ORIGIN_HEIGHT + 0.15, ownPose.z);
    const way = wayYaw();
    g.visible = way !== null;
    g.rotation.y = way ?? 0;

    for (let index = 0; index < chevrons.current.length; index++) {
      const chevron = chevrons.current[index];

      if (!chevron) {
        continue;
      }

      const phase = (clock.elapsedTime * 0.85 + index / CHEVRON_COUNT) % 1;
      chevron.position.z = 4 + phase * 7;

      if (chevron.material instanceof THREE.MeshBasicMaterial) {
        chevron.material.opacity = Math.sin(phase * Math.PI) * 0.75;
      }
    }
  });

  return (
    <group ref={group}>
      {Array.from({ length: CHEVRON_COUNT }, (_, index) => (
        <mesh
          key={index}
          geometry={marker}
          ref={(mesh) => {
            chevrons.current[index] = mesh;
          }}
          rotation-x={-Math.PI / 2}
        >
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

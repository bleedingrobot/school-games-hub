/** The race on the screen: the city, both cars, the next gate or stop, the sun and the camera. */
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { CITY_SEED, PAINTS, type Look } from "../../../../shared/dash/config";
import { theCity } from "../../../../shared/dash/course";
import { CAR_ORIGIN_HEIGHT } from "../../../../shared/dash/city/vehicle";
import { ChaseCamera } from "./chase-camera";
import { ChassisShadow, ImpactSparks } from "./car-effects";
import type { CarLod } from "./car-model";
import { CarVisual } from "./car-visual";
import { City } from "./city";
import { drawing } from "./city/draw-distance";
import { Billboard, Environment, Text } from "./drei";
import { ownPose } from "./driving-state";
import { drive, live, playRival } from "./live";
import { createOwnCar, type OwnCarHandle } from "./own-car";
import { CheckpointGate, TargetBeacon, TargetPointer } from "./target-beacon";
import { makeHarborSky, SUN_OFFSET } from "./textures";
import { updateTraffic } from "./traffic";

/** 2 everything, 1 no shadows, 0 no people or greenery either and a coarser picture. */
export type Quality = 0 | 1 | 2;
let quality: Quality | null = null;

/** Software WebGL can take seconds over a shadow map. */
function firstQuality(gl: THREE.WebGLRenderer): Quality {
  const asked = /[?&]quality=([012])/.exec(window.location.search);

  if (asked) {
    return Number(asked[1]) as Quality;
  }

  const context = gl.getContext();
  const info = context.getExtension("WEBGL_debug_renderer_info");
  const name = info ? String(context.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";

  if (/swiftshader|llvmpipe|softpipe|software/i.test(name)) {
    return 0;
  }

  return window.matchMedia("(pointer: coarse)").matches || (navigator.hardwareConcurrency || 4) <= 4 ? 1 : 2;
}

const SHADOW_SIZE = 2048;
const SHADOW_RADIUS = 88;
const TEXEL = (2 * SHADOW_RADIUS) / SHADOW_SIZE;
const sunAxis = SUN_OFFSET.clone().normalize();
const sunRight = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), sunAxis).normalize();
const sunUp = new THREE.Vector3().crossVectors(sunAxis, sunRight);

/** The sun rides along with the car, snapped to its own shadow map's dots so shadows don't crawl. */
function Sun({ shadows }: { shadows: boolean }) {
  const light = useRef<THREE.DirectionalLight>(null);
  const target = useMemo(() => new THREE.Object3D(), []);
  useFrame(() => {
    const center = target.position.set(ownPose.x, 0, ownPose.z);
    const u = center.dot(sunRight);
    const v = center.dot(sunUp);
    center.addScaledVector(sunRight, Math.round(u / TEXEL) * TEXEL - u);
    center.addScaledVector(sunUp, Math.round(v / TEXEL) * TEXEL - v);
    target.updateMatrixWorld();
    light.current?.position.copy(center).add(SUN_OFFSET);
  });

  return (
    <>
      <primitive object={target} />
      <directionalLight
        ref={light}
        target={target}
        position={SUN_OFFSET}
        intensity={4.25}
        color="#fff0d3"
        castShadow={shadows}
        shadow-mapSize={[SHADOW_SIZE, SHADOW_SIZE]}
        shadow-radius={1.55}
        shadow-bias={-0.00014}
        shadow-normalBias={0.055}
        shadow-camera-left={-SHADOW_RADIUS}
        shadow-camera-right={SHADOW_RADIUS}
        shadow-camera-top={SHADOW_RADIUS}
        shadow-camera-bottom={-SHADOW_RADIUS}
        shadow-camera-far={460}
      />
    </>
  );
}

function OwnCar({ car, look, carrying }: { car: OwnCarHandle; look: Look; carrying: boolean }) {
  return (
    <>
      <ImpactSparks />
      <group ref={car.group}>
        <ChassisShadow />
        <group ref={car.visual}>
          <CarVisual color={PAINTS[look.paint]} kind={look.car} top={look.top} carrying={carrying} own />
        </group>
      </group>
    </>
  );
}

function RivalCar({ look, name, carrying }: { look: Look; name: string; carrying: boolean }) {
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const flames = useRef<THREE.Group>(null);
  const [lod, setLod] = useState<CarLod>("full");
  useFrame(({ camera }) => {
    const node = root.current;

    if (!node || !body.current) {
      return;
    }

    const now = playRival(performance.now());
    node.position.set(now.x, now.y + CAR_ORIGIN_HEIGHT, now.z);
    node.rotation.y = now.yaw;
    body.current.rotation.x = (now.flip * Math.PI) / 180;
    body.current.rotation.z = (-now.roll * Math.PI) / 180;

    if (flames.current) {
      flames.current.visible = (now.f & 1) === 1 && now.v > 6;
    }

    const far = node.position.distanceToSquared(camera.position);
    const next: CarLod = far < 60 * 60 ? "full" : far < 120 * 120 ? "merged" : "distant";

    if (next !== lod) {
      setLod(next);
    }
  });

  return (
    <group ref={root}>
      <group ref={body}>
        <CarVisual color={PAINTS[look.paint]} kind={look.car} top={look.top} carrying={carrying} lod={lod} />
        <group ref={flames} position={[0, -0.5, -2.9]} visible={false}>
          {[-0.6, 0.6].map((x) => (
            <mesh key={x} position={[x, 0, -0.5]} rotation-x={-Math.PI / 2}>
              <coneGeometry args={[0.17, 1.4, 10]} />
              <meshBasicMaterial color="#ff8a1f" transparent opacity={0.75} depthWrite={false} />
            </mesh>
          ))}
        </group>
      </group>
      <Billboard position={[0, 4, 0]}>
        <Text fontSize={1.1} color="#ffffff" outlineWidth={0.09} outlineColor="#10213a" renderOrder={5}>{name}</Text>
      </Billboard>
    </group>
  );
}

/** The next gate or stop, or the ramp to jump. */
function Goals({ goal, leg }: { goal: number; leg: string }) {
  const [ramp, setRamp] = useState<{ x: number; z: number; yaw: number } | null>(null);
  useFrame(() => {
    if (live.ramp !== ramp) {
      setRamp(live.ramp);
    }
  });
  const { course } = live;

  if (!course || !leg) {
    return null;
  }

  const at = course.goals[goal];
  const after = course.goals[goal + 1];

  return (
    <>
      {course.kind === "gates" && at && <CheckpointGate key={goal} place={at} number={goal + 1} />}
      {course.kind === "gates" && after && <CheckpointGate key={goal + 1} place={after} number={goal + 2} later />}
      {course.kind === "parcels" && at && <TargetBeacon key={goal} pos={[at.x, at.z]} dropoff={goal % 2 === 1} />}
      {course.kind === "stunts" && ramp && (
        <Billboard position={[ramp.x, 11, ramp.z]}>
          <Text fontSize={2.4} color="#ffd400" outlineWidth={0.2} outlineColor="#152c40">JUMP!</Text>
          <mesh position-y={-2.6} rotation-x={Math.PI}><coneGeometry args={[1.1, 2, 4]} /><meshBasicMaterial color="#ffd400" /></mesh>
        </Billboard>
      )}
      <TargetPointer color={course.kind === "gates" ? "#00dcff" : course.kind === "stunts" ? "#ffd400" : goal % 2 ? "#38ff86" : "#ffb13d"} />
    </>
  );
}

/** Watches how long frames take and gives up shadows, then detail, on a device that can't keep up. */
function useQuality(): Quality {
  const gl = useThree((state) => state.gl);
  const setDpr = useThree((state) => state.setDpr);
  const [now, setNow] = useState<Quality>(() => (quality ??= firstQuality(gl)));
  const spent = useRef({ seconds: 0, frames: 0, warm: 0 });
  useEffect(() => {
    drawing.share = now === 2 ? 1 : now === 1 ? 0.8 : 0.55;
    setDpr(now === 2 ? Math.min(1.5, window.devicePixelRatio) : now === 1 ? Math.min(1.25, window.devicePixelRatio) : 0.8);
  }, [now, setDpr]);
  useFrame((_, dt) => {
    const s = spent.current;

    // A tab that was hidden, and the first seconds of loading, say nothing about the device.
    if (/[?&]quality=/.test(window.location.search) || dt > 0.5 || live.view?.p !== "go" || (s.warm += dt) < 2) {
      return;
    }

    s.seconds += dt;
    s.frames++;

    if (s.seconds < 3) {
      return;
    }

    const slow = s.seconds / s.frames > 1 / 34;
    s.seconds = s.frames = 0;

    if (slow && now > 0) {
      s.warm = 0;
      quality = (now - 1) as Quality;
      setNow(quality);
    }
  });

  return now;
}

/** Says the city is up, once a frame of it has been drawn. */
function Ready({ onReady }: { onReady: () => void }) {
  const frames = useRef(0);
  useFrame(() => {
    if (++frames.current === 3) {
      onReady();
    }
  });

  return null;
}

export interface StageProps {
  /** Mine, then theirs. */
  looks: [Look, Look];
  rival: string;
  /** Gates or stops done by me, and by them (to show who is carrying a parcel). */
  goal: number;
  theirs: number;
  /** Which leg is on (empty before the first). */
  leg: string;
  onCar: (car: OwnCarHandle | null) => void;
  onReady: () => void;
}

function Scene({ looks, rival, goal, theirs, leg, onCar, onReady }: StageProps) {
  const city = useMemo(() => theCity(), []);
  const car = useMemo(() => createOwnCar({ city, spawn: { x: 0, z: 0, yaw: 0 } }), [city]);
  const level = useQuality();
  const sky = useMemo(() => makeHarborSky(), []);
  useEffect(() => () => sky.dispose(), [sky]);
  useEffect(() => {
    onCar(car);

    return () => onCar(null);
  }, [car, onCar]);
  // Traffic, then the car, then everything that looks at them.
  useFrame(({ clock }, dt) => {
    updateTraffic(city, clock.elapsedTime);
    drive(car, dt, clock.elapsedTime);
  }, -1);
  const parcels = live.course?.kind === "parcels";

  return (
    <>
      <Environment map={sky} light={level > 0} environmentIntensity={0.51} />
      <fog attach="fog" args={["#a7cff4", 65, level === 2 ? 460 : level ? 380 : 260]} />
      <hemisphereLight intensity={level ? 1.49 : 2.3} color="#badbff" groundColor="#d8bdac" />
      <Sun shadows={level === 2} />
      <Suspense fallback={null}>
        <City city={city} seed={CITY_SEED} detail={level} />
        <OwnCar car={car} look={looks[0]} carrying={parcels && goal % 2 === 1} />
        <RivalCar look={looks[1]} name={rival} carrying={parcels && theirs % 2 === 1} />
        <Goals goal={goal} leg={leg} />
        <Ready onReady={onReady} />
      </Suspense>
      <ChaseCamera grid={city.collisionGrid} ramps={city.ramps} />
    </>
  );
}

export function DashStage(props: StageProps) {
  return (
    <Canvas
      shadows="percentage"
      onCreated={({ gl, scene, camera }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.toneMappingExposure = 1.12;

        if (new URLSearchParams(window.location.search).has("debug")) {
          (window as unknown as { __dashGl?: unknown }).__dashGl = { gl, scene, camera };
        }
      }}
      camera={{ position: [0, 5.4, -10], fov: 62, near: 0.35, far: 3000 }}
      dpr={1}
    >
      <Scene {...props} />
    </Canvas>
  );
}

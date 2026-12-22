/**
 * Stand-ins for the few helpers the original took from @react-three/drei, which the hub doesn't have: words on a sign, a sign that
 * faces the camera, a rounded box, a bob up and down, the sky, and loading a model.
 */
import { useFrame, useThree, type ThreeElements } from "@react-three/fiber";
import { use, useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

interface Model {
  scene: THREE.Group;
  nodes: Record<string, THREE.Object3D>;
}
const models = new Map<string, Promise<Model>>();

function loadModel(url: string): Promise<Model> {
  let model = models.get(url);

  if (!model) {
    const again = (left: number): Promise<Model> =>
      new GLTFLoader().loadAsync(url).then(
        ({ scene }) => {
          const nodes: Model["nodes"] = {};
          scene.traverse((node) => {
            nodes[node.name] = node;
          });

          return { scene, nodes };
        },
        (error: unknown) => {
          if (!left) {
            models.delete(url);
            throw error;
          }

          return new Promise((next) => {
            setTimeout(next, 900);
          }).then(() => again(left - 1));
        },
      );
    model = again(3);
    model.catch(() => {});
    models.set(url, model);
  }

  return model;
}

export const useGLTF = (url: string) => use(loadModel(url));
useGLTF.preload = (url: string) => {
  void loadModel(url);
};

const PIXELS = 64;

interface TextProps extends Omit<ThreeElements["mesh"], "children"> {
  children: ReactNode;
  fontSize: number;
  color: string;
  outlineWidth?: number;
  outlineColor?: string;
  maxWidth?: number;
  anchorX?: string;
  anchorY?: string;
  "material-side"?: THREE.Side;
}

/** Words painted on a flat sheet, in the middle of where it is put. */
export function Text({ children, fontSize, color, outlineWidth = 0, outlineColor = "#000", maxWidth, "material-side": side = THREE.DoubleSide, anchorX: _x, anchorY: _y, ...mesh }: TextProps) {
  const words = (Array.isArray(children) ? children : [children]).join("");
  const made = useMemo(() => {
    const canvas = document.createElement("canvas");
    const pen = canvas.getContext("2d");
    const font = `800 ${PIXELS}px "Trebuchet MS", system-ui, sans-serif`;
    const pad = PIXELS * 0.2;

    if (!pen) {
      return undefined;
    }

    pen.font = font;
    const wide = Math.ceil(pen.measureText(words).width + pad * 2);
    canvas.width = wide;
    canvas.height = Math.ceil(PIXELS * 1.4);
    pen.font = font;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.lineJoin = "round";

    if (outlineWidth) {
      pen.strokeStyle = outlineColor;
      pen.lineWidth = Math.max(4, (outlineWidth / fontSize) * PIXELS * 2);
      pen.strokeText(words, wide / 2, canvas.height / 2);
    }

    pen.fillStyle = color;
    pen.fillText(words, wide / 2, canvas.height / 2);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    const height = fontSize * 1.4;
    const width = (height * wide) / canvas.height;
    const fit = maxWidth && width > maxWidth ? maxWidth / width : 1;

    return { map, size: [width * fit, height * fit] as [number, number] };
  }, [words, fontSize, color, outlineWidth, outlineColor, maxWidth]);
  useEffect(() => () => made?.map.dispose(), [made]);

  return made ? (
    <mesh {...mesh}>
      <planeGeometry args={made.size} />
      <meshBasicMaterial map={made.map} transparent side={side} depthWrite={false} toneMapped={false} />
    </mesh>
  ) : null;
}

const parentTurn = new THREE.Quaternion();

export function Billboard({ children, ...group }: ThreeElements["group"]) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ camera }) => {
    if (ref.current?.parent) {
      ref.current.parent.getWorldQuaternion(parentTurn).invert();
      ref.current.quaternion.copy(parentTurn.multiply(camera.quaternion));
    }
  });

  return (
    <group ref={ref} {...group}>
      {children}
    </group>
  );
}

interface RoundedBoxProps extends Omit<ThreeElements["mesh"], "args"> {
  args: [number, number, number];
  radius: number;
  smoothness?: number;
}

export function RoundedBox({ args: [w, h, d], radius, smoothness = 2, children, ...mesh }: RoundedBoxProps) {
  const geometry = useMemo(() => new RoundedBoxGeometry(w, h, d, smoothness, radius), [w, h, d, smoothness, radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh {...mesh} geometry={geometry}>
      {children}
    </mesh>
  );
}

interface FloatProps {
  speed: number;
  floatIntensity: number;
  rotationIntensity?: number;
  children: ReactNode;
}

export function Float({ speed, floatIntensity, children }: FloatProps) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.y = Math.sin(clock.elapsedTime * speed) * floatIntensity;
    }
  });

  return <group ref={ref}>{children}</group>;
}

interface EnvironmentProps {
  map: THREE.Texture;
  /** False: only the picture behind, without its light on everything (slow devices). */
  light: boolean;
  environmentIntensity: number;
}

export function Environment({ map, light, environmentIntensity }: EnvironmentProps) {
  const scene = useThree((state) => state.scene);
  useEffect(() => {
    scene.background = map;
    scene.environment = light ? map : null;
    scene.environmentIntensity = environmentIntensity;

    return () => {
      scene.background = null;
      scene.environment = null;
    };
  }, [scene, map, light, environmentIntensity]);

  return null;
}

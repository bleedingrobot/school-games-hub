import type { Car, Top } from "../../../../shared/dash/config";

/** Where a car's roof is, above its middle. */
export const ROOF: Record<Car, [number, number, number]> = {
  taxi: [0, 1.02, -0.35],
  sedan: [0, 0.86, -0.35],
  sports: [0, 0.62, -0.45],
  hatch: [0, 1.0, -0.3],
  van: [0, 1.42, 0.2],
};
const RAINBOW = ["#e2463b", "#ff9a2e", "#f5d432", "#4daf4a", "#2f86e0", "#8e63d6"];

function Shape({ top }: { top: Top }) {
  switch (top) {
    case "cone":
      return (
        <>
          <mesh position-y={0.06} castShadow><boxGeometry args={[0.95, 0.12, 0.95]} /><meshStandardMaterial color="#ff6a13" /></mesh>
          <mesh position-y={0.62} castShadow><coneGeometry args={[0.36, 1.05, 14]} /><meshStandardMaterial color="#ff6a13" /></mesh>
          <mesh position-y={0.55}><cylinderGeometry args={[0.2, 0.28, 0.24, 14]} /><meshStandardMaterial color="#fff8ee" /></mesh>
        </>
      );
    case "duck":
      return (
        <>
          <mesh position={[0, 0.42, -0.1]} scale={[0.85, 0.72, 1.1]} castShadow><sphereGeometry args={[0.55, 16, 12]} /><meshStandardMaterial color="#ffd21f" /></mesh>
          <mesh position={[0, 0.98, 0.32]} castShadow><sphereGeometry args={[0.35, 16, 12]} /><meshStandardMaterial color="#ffd21f" /></mesh>
          <mesh position={[0, 0.93, 0.7]} scale={[1.3, 0.5, 1]}><sphereGeometry args={[0.15, 10, 8]} /><meshStandardMaterial color="#ff7a1a" /></mesh>
          {[-0.17, 0.17].map((x) => <mesh key={x} position={[x, 1.08, 0.61]}><sphereGeometry args={[0.055, 8, 8]} /><meshStandardMaterial color="#1b1b22" /></mesh>)}
          <mesh position={[0, 0.65, -0.68]} rotation-x={-0.7}><coneGeometry args={[0.2, 0.4, 8]} /><meshStandardMaterial color="#ffd21f" /></mesh>
        </>
      );
    case "star":
      return (
        <group position-y={0.75}>
          {[0, 1, 2, 3, 4].map((i) => (
            <group key={i} rotation-z={(i * Math.PI * 2) / 5}>
              <mesh position-y={0.38} scale={[1, 1, 0.42]} castShadow><coneGeometry args={[0.27, 0.62, 4]} /><meshStandardMaterial color="#ffcf24" emissive="#a86a00" emissiveIntensity={0.4} metalness={0.4} roughness={0.3} /></mesh>
            </group>
          ))}
          <mesh scale={[1, 1, 0.42]}><sphereGeometry args={[0.32, 12, 10]} /><meshStandardMaterial color="#ffcf24" emissive="#a86a00" emissiveIntensity={0.4} metalness={0.4} roughness={0.3} /></mesh>
        </group>
      );
    case "cactus":
      return (
        <>
          <mesh position-y={0.14} castShadow><cylinderGeometry args={[0.36, 0.26, 0.3, 12]} /><meshStandardMaterial color="#c46a3b" /></mesh>
          <mesh position-y={0.78} castShadow><capsuleGeometry args={[0.2, 0.8, 5, 10]} /><meshStandardMaterial color="#3f9d52" /></mesh>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.34, 0.8 + s * 0.1, 0]}>
              <mesh rotation-z={Math.PI / 2}><capsuleGeometry args={[0.1, 0.22, 4, 8]} /><meshStandardMaterial color="#3f9d52" /></mesh>
              <mesh position={[s * 0.14, 0.18, 0]}><capsuleGeometry args={[0.1, 0.26, 4, 8]} /><meshStandardMaterial color="#3f9d52" /></mesh>
            </group>
          ))}
          <mesh position-y={1.42}><sphereGeometry args={[0.12, 8, 8]} /><meshStandardMaterial color="#ff5fa2" /></mesh>
        </>
      );
    case "shark":
      return (
        <mesh position={[0, 0.5, -0.1]} rotation-x={-0.35} scale={[0.22, 1, 1]} castShadow><coneGeometry args={[0.7, 1.35, 4]} /><meshStandardMaterial color="#6d8aa3" roughness={0.45} /></mesh>
      );
    case "rainbow":
      return (
        <>
          {RAINBOW.map((color, i) => <mesh key={color} castShadow><torusGeometry args={[0.98 - i * 0.11, 0.065, 8, 22, Math.PI]} /><meshStandardMaterial color={color} /></mesh>)}
          {[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 0.1, 0]} scale={[1.2, 0.7, 1]}><sphereGeometry args={[0.32, 10, 8]} /><meshStandardMaterial color="#ffffff" /></mesh>)}
        </>
      );
    case "pizza":
      return (
        <group position-y={0.85} rotation-x={Math.PI / 2 - 0.25}>
          <mesh castShadow><cylinderGeometry args={[0.85, 0.85, 0.12, 24]} /><meshStandardMaterial color="#d9913a" /></mesh>
          {[-1, 1].map((s) => (
            <group key={s}>
              <mesh position-y={s * 0.05}><cylinderGeometry args={[0.73, 0.73, 0.06, 24]} /><meshStandardMaterial color="#ffd35c" /></mesh>
              {[[0.1, 0.4], [-0.42, 0.1], [0.38, -0.12], [-0.12, -0.42], [0, 0]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, s * 0.09, z]}><cylinderGeometry args={[0.14, 0.14, 0.03, 12]} /><meshStandardMaterial color="#d6392b" /></mesh>)}
            </group>
          ))}
        </group>
      );
    case "crown":
      return (
        <group position-y={0.28}>
          <mesh castShadow><cylinderGeometry args={[0.56, 0.5, 0.46, 20, 1, true]} /><meshStandardMaterial color="#ffc928" metalness={0.6} roughness={0.25} side={2} /></mesh>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <group key={i} rotation-y={(i * Math.PI) / 3}>
              <mesh position={[0, 0.4, 0.53]} castShadow><coneGeometry args={[0.17, 0.42, 6]} /><meshStandardMaterial color="#ffc928" metalness={0.6} roughness={0.25} /></mesh>
              <mesh position={[0, 0.64, 0.53]}><sphereGeometry args={[0.08, 8, 8]} /><meshStandardMaterial color={i % 2 ? "#e2463b" : "#2f86e0"} /></mesh>
            </group>
          ))}
        </group>
      );
    default:
      return null;
  }
}

export function Topper({ top, car }: { top: Top; car: Car }) {
  return top === "none" ? null : <group position={ROOF[car]}><Shape top={top} /></group>;
}

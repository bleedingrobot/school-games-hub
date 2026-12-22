import { Crowd } from "./city/crowd";
import { useEffect, useMemo } from "react";
import { WORLD_HALF, type City as CityData } from "../../../../shared/dash/city/city";
import { DeliveryAssets } from "./delivery-assets";
import { LandmarkCity } from "./landmark-city";
import { makeAsphaltTexture } from "./textures";
import {
  Blocks,
  BoostPads,
  Buildings,
  Crosswalks,
  Expressway,
  Ramps,
  RoadMarkings,
} from "./city/fabric";
import { FleetCars } from "./city/fleet";
import { Places } from "./city/places";
import {
  Greenery,
  PalmTrees,
  Rooftops,
  StreetFurniture,
  StreetLights,
  TrafficSignals,
} from "./city/scenery";

interface CityProps {
  city: CityData;
  seed: number;
  /** 0: a slow device, so no people, bushes or street furniture. */
  detail: number;
}

export function City({ city, seed, detail }: CityProps) {
  const asphalt = useMemo(() => makeAsphaltTexture(), []);
  useEffect(() => () => asphalt.dispose(), [asphalt]);

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow position={[0, 0, 0]}>
        <planeGeometry args={[WORLD_HALF * 2, WORLD_HALF * 2]} />
        <meshStandardMaterial map={asphalt} roughness={0.96} />
      </mesh>
      <Blocks city={city} />
      <RoadMarkings city={city} />
      <Crosswalks />
      <Buildings city={city} />
      <Rooftops city={city} seed={seed} />
      <Ramps city={city} />
      <Expressway city={city} />
      <BoostPads city={city} />
      <FleetCars city={city} />
      <PalmTrees city={city} seed={seed} />
      <TrafficSignals />
      {detail > 0 && (
        <>
          <Crowd city={city} seed={seed} />
          <StreetFurniture city={city} seed={seed} />
          <Greenery city={city} seed={seed} />
          <StreetLights city={city} />
        </>
      )}
      <LandmarkCity />
      <DeliveryAssets city={city} />
      <Places city={city} />
    </group>
  );
}

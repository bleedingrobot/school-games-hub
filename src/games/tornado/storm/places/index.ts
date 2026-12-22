import type { Plan } from "../world/plan";
import { city } from "./city";
import { docks } from "./docks";
import { fair } from "./fair";
import { farms } from "./farms";
import { park } from "./park";
import { town } from "./town";

export const PLACES = { farms, park, town, docks, fair, city } satisfies Record<string, Plan>;
export type PlaceId = keyof typeof PLACES;
export const PLACE_IDS = Object.keys(PLACES) as PlaceId[];
export const PLACE_NAME: Record<PlaceId, string> = {
  farms: "Farm Valley", park: "Lakeside Holiday Park", town: "Storm Town", docks: "The Docks", fair: "The Fun Fair", city: "Big City",
};

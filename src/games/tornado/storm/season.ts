// Games Hub: the Storm Season: 24 storms, four in each of six places, the fourth with a giant thing to bring down. Pure data and
// words, so the pretend pupils (scripts/tornado-play.mjs) and the tests can read it with no screen.
import type { PlaceId } from "./places";

export type Goal =
  | { k: "down"; what: string[]; n: number; one: string; many: string; icon: string }
  | { k: "spare"; what: string[]; one: string; icon: string }
  | { k: "golden"; n: number; icon: string }
  | { k: "score"; n: number; icon: string }
  | { k: "ef"; n: number; icon: string }
  | { k: "juggle"; n: number; icon: string };

export interface Storm {
  i: number;
  place: PlaceId;
  name: string;
  /** Read aloud on the storm's card. */
  say: string;
  goal: Goal;
  bonus: Goal;
  time: number;
  /** Destruction needed for full size, as a share of the Big Storm's. */
  grow: number;
  start?: { x: number; z: number; yaw: number };
  boss?: boolean;
  /** The golden utes' way round (they drive a loop). */
  route?: [number, number][];
}

const down = (n: number, one: string, icon: string, what: string[] = [one], many = `${one}s`): Goal => ({ k: "down", what, n, one, many, icon });
const spare = (one: string, icon: string): Goal => ({ k: "spare", what: [one], one, icon });
const ef = (n: number): Goal => ({ k: "ef", n, icon: "🌪️" });
const juggle = (n: number): Goal => ({ k: "juggle", n, icon: "🤹" });
const golden = (n: number): Goal => ({ k: "golden", n, icon: "🛻" });
export const HOUSES = ["House", "Two-storey house"];
export const SHOPS = ["Fish and chip shop", "Toy shop", "Chemist", "Dairy", "Bakery", "Cinema", "Library"];

const LIST: Omit<Storm, "i">[] = [
  { place: "farms", name: "First Breeze", say: "You are a brand new twister. Scoop up the hay bales!", goal: down(14, "Hay bale", "🌾"), bonus: down(3, "Shed", "🛖"), time: 80, grow: 0.3 },
  { place: "farms", name: "Barn Dance", say: "Grow big, then make the barns dance!", goal: down(3, "Barn", "🏚️"), bonus: down(5, "Tractor", "🚜"), time: 100, grow: 0.45, start: { x: -240, z: -60, yaw: 1.2 } },
  { place: "farms", name: "Farm Sweep", say: "Sweep the valley and grow to EF3.", goal: ef(3), bonus: juggle(150), time: 100, grow: 0.5, start: { x: 230, z: -100, yaw: -1.6 } },
  { place: "farms", name: "The Giant Pumpkin", say: "The biggest pumpkin in the country! Can you lift it?", goal: down(1, "Giant pumpkin", "🎃"), bonus: down(15, "Pumpkin", "🎃"), time: 120, grow: 0.5, start: { x: -150, z: 60, yaw: 0.6 }, boss: true },

  { place: "park", name: "Tents Away", say: "The tents are empty. Send them flying!", goal: down(24, "Tent", "⛺"), bonus: down(14, "Beach umbrella", "⛱️"), time: 90, grow: 0.4, start: { x: -276, z: -30, yaw: 0.7 } },
  { place: "park", name: "Caravan Carousel", say: "Give the caravans a spin!", goal: down(26, "Caravan", "🚐"), bonus: spare("Lighthouse", "🗼"), time: 105, grow: 0.6 },
  { place: "park", name: "Catch the Golden Utes", say: "Golden utes are racing round the park. Catch three!", goal: golden(3), bonus: down(4, "Ice cream kiosk", "🍦"), time: 90, grow: 0.5, start: { x: -40, z: -240, yaw: 0 }, route: [[-256, -170], [240, -170], [240, -80], [-256, -80]] },
  { place: "park", name: "The Giant Ice Cream", say: "An ice cream as tall as a house. Bring it down!", goal: down(1, "Giant ice cream", "🍨"), bonus: down(10, "Dinghy", "⛵", ["Dinghy"], "Dinghies"), time: 130, grow: 0.45, start: { x: -230, z: -120, yaw: 0.8 }, boss: true },

  { place: "town", name: "Main Street", say: "Grow in the fields, then blow down the main street.", goal: down(11, "shop", "🏪", SHOPS), bonus: down(35, "Car", "🚗"), time: 140, grow: 0.75, start: { x: -160, z: 60, yaw: 1.2 } },
  { place: "town", name: "House Party", say: "Lift the toy houses. But leave the town hall standing!", goal: down(18, "house", "🏠", HOUSES), bonus: spare("Town hall", "🏛️"), time: 135, grow: 0.8, start: { x: -180, z: 100, yaw: 1.5 } },
  { place: "town", name: "Junk Juggler", say: "How many pieces can you keep in the air at once?", goal: juggle(500), bonus: down(1, "Water tower", "💧"), time: 130, grow: 0.9, start: { x: 40, z: -230, yaw: 0.6 } },
  { place: "town", name: "The Giant Toy Robot", say: "The giant toy robot is guarding the town. Knock it to bits!", goal: down(1, "Giant toy robot", "🤖"), bonus: down(3, "Grain silo", "🌾"), time: 150, grow: 0.75, start: { x: -184, z: 40, yaw: 0.9 }, boss: true },

  { place: "docks", name: "Box Storm", say: "Boxes, boxes everywhere. Pick them up!", goal: down(25, "Shipping container", "📦"), bonus: down(10, "Dinghy", "⛵", ["Dinghy"], "Dinghies"), time: 140, grow: 0.42, start: { x: -280, z: 60, yaw: 1.4 } },
  { place: "docks", name: "Gold on the Wharf", say: "The golden utes are back, and they are faster. Catch four!", goal: golden(4), bonus: down(6, "Big truck", "🚚"), time: 100, grow: 0.55, start: { x: -160, z: -200, yaw: 0.5 }, route: [[-200, 2], [120, 2], [120, 128], [-200, 128]] },
  { place: "docks", name: "Crane Drain", say: "Bring down the cranes, but leave the lighthouse shining.", goal: down(3, "Dock crane", "🏗️"), bonus: spare("Lighthouse", "🗼"), time: 150, grow: 0.46, start: { x: -250, z: -240, yaw: 0.8 } },
  { place: "docks", name: "The Cargo Ship", say: "Can a twister lift a ship? Let’s find out!", goal: down(1, "Cargo ship", "🚢"), bonus: down(3, "Storage tank", "🛢️"), time: 155, grow: 0.55, start: { x: -280, z: 40, yaw: 1.4 }, boss: true },

  { place: "fair", name: "Stall Ball", say: "Roll up, roll up! Send the stalls up, up and away.", goal: down(24, "Fair stall", "🎪"), bonus: down(5, "Bouncy castle", "🏰"), time: 100, grow: 0.6 },
  { place: "fair", name: "Big Wheel Spin", say: "Make the big wheels spin right off!", goal: down(2, "Ferris wheel", "🎡"), bonus: down(3, "Circus tent", "🎪"), time: 135, grow: 0.6, start: { x: -230, z: -100, yaw: 1 } },
  { place: "fair", name: "Coaster Buster", say: "Unzip the roller coaster, piece by piece.", goal: down(24, "roller coaster piece", "🎢", ["Roller coaster"]), bonus: juggle(220), time: 125, grow: 0.65, start: { x: 230, z: -60, yaw: -0.4 } },
  { place: "fair", name: "The Giant Duck", say: "Quack! The giant duck wants a ride in the sky.", goal: down(1, "Giant duck", "🦆"), bonus: down(4, "Bus", "🚌", ["Bus"], "Buses"), time: 155, grow: 0.52, start: { x: 60, z: -220, yaw: 0 }, boss: true },

  { place: "city", name: "Rush Hour", say: "Beep beep! Clear the buses off the roads.", goal: down(8, "Bus", "🚌", ["Bus"], "Buses"), bonus: down(40, "Car", "🚗"), time: 135, grow: 0.58 },
  { place: "city", name: "Gold Rush", say: "Five golden utes are racing round the city. Catch them all!", goal: golden(5), bonus: ef(4), time: 120, grow: 0.5, start: { x: -160, z: -262, yaw: 0.4 }, route: [[-105, -105], [105, -105], [105, 105], [-105, 105]] },
  { place: "city", name: "Skyline", say: "Grow to full size and lift the skyscrapers.", goal: down(4, "Skyscraper", "🏙️"), bonus: spare("Ice cream kiosk", "🍦"), time: 155, grow: 0.7 },
  { place: "city", name: "The Sky Tower", say: "The last and tallest one. Save your Surge for the Sky Tower!", goal: down(1, "Sky Tower", "🗼"), bonus: down(10, "Office block", "🏢"), time: 170, grow: 0.7, boss: true },
];
export const STORMS: Storm[] = LIST.map((s, i) => ({ ...s, i }));

export const plural = (g: Extract<Goal, { k: "down" }>) => (g.n === 1 ? g.one : g.many);

/** The job in a few words. */
export function goalText(g: Goal): string {
  switch (g.k) {
    case "down": return g.n === 1 ? `Bring down the ${g.one.toLowerCase()}` : `Lift ${g.n} ${g.many.toLowerCase()}`;
    case "spare": return g.one === "Ice cream kiosk" ? "Leave the ice cream kiosks standing" : `Leave the ${g.one.toLowerCase()} standing`;
    case "golden": return `Catch ${g.n} golden utes`;
    case "score": return `Score ${g.n.toLocaleString("en-NZ")} storm points`;
    case "ef": return `Grow to EF${g.n}`;
    case "juggle": return `Keep ${g.n} pieces in the air at once`;
  }
}

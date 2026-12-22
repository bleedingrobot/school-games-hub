// Games Hub: every fixed line the game asks the hub to read aloud (src/games/tornado/voiceLines.ts makes a clip of each).
import { STORMS } from "./season";

export const CALL = {
  done: "Job done! Keep going for more coins, or finish now.",
  bonus: "Bonus job done!",
  big: "The Big Storm! Three minutes. How big can you get?",
  sandbox: "The Sandbox. Make any twister you like.",
  ef1: "EF one! Cars and trees can fly now.",
  ef2: "EF two! Barns can fly now.",
  ef3: "EF three! Houses can fly now.",
  ef4: "EF four! Warehouses can fly now.",
  ef5: "EF five! You are as big as a twister can be.",
  end: "Look! Everything is flying back home.",
  late: "Ten seconds left!",
} as const;
export const ALL_LINES: readonly string[] = [...Object.values(CALL), ...STORMS.map((s) => s.say)];

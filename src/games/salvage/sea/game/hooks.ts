/** What the sea asks of the hub around it (src/games/salvage/SalvageGame.tsx). */
export type MathsMoment = "upgrade" | "appraise" | "winch" | "recharge";

export type SeaState = "diving" | "docking" | "ship" | "menu" | "lost" | "ending";

export interface SeaHooks {
  /** The saved game from the server's stash (parsed), or null for a new player. */
  saved: unknown;
  /** Keep the game's own save (credits, upgrades, pages, cargo sold). */
  store(data: unknown): void;
  /** Ask the next maths question of the trip; true when it was answered right. The sea waits (paused) meanwhile. */
  ask(moment: MathsMoment): Promise<boolean>;
  /** The game moved to another state (the hub shows its buttons only off the dive). */
  state(state: SeaState): void;
  /** The hub's sound switch: returns the new setting. */
  toggleSound(): boolean;
  soundOn: boolean;
  /** Dives allowed today (shared/salvage/config.ts DIVES_A_DAY, doubled on a Double Turns Day); null = no limit. */
  turns: number | null;
  /** Today's NZ date, which the game's own count of dives is kept against. */
  today: string;
  /** Numbers from shared/salvage/config.ts. */
  appraiseBonus: number;
  rechargeAmount: number;
  rechargeBelow: number;
}

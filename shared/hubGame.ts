/**
 * A game's own line in every shared list (docs/game-guide/3-files-and-clashes.md "The hub file"). Each new game has one
 * `shared/<id>/hub.ts` that default-exports a HubGame; shared/hubGames.ts finds them all by folder, and the lists below are
 * worked out from them, so games built side by side never edit the same file:
 *   the teacher's switch column (src/data/games.ts), the "New" tag (src/data/newGames.ts), What's new (src/news/hubNews.ts),
 *   the Pulse tab's word for a go (src/teacher/pulse/games.ts), Unlimited today and Century Chests
 *   (shared/unlimitedGames.ts), the two class quests (shared/quests/kinds.ts) and the test cap (scripts/test-budget.test.ts).
 * Every page loads every hub file, so a hub file imports nothing but this type.
 */
export interface HubGame {
  /** The game's id: its folder, its address, and its row in public.hub_games. */
  id: string;
  /** Its name, as on the home card. */
  name: string;
  /** The NZ day it goes live, YYYY-MM-DD: its "New" tag starts here. */
  newFrom: string;
  /** What one go is on the Pulse tab ("maths sets", "runs"). */
  pulseUnit: string;
  /** What Unlimited today lifts ("new trays"), or left out if nothing in the game is limited to so many a day. */
  dailyLimit?: string;
  /** Which quest list its quests sit in: the same as the game's group. */
  maths: 'easy' | 'complex';
  /**
   * A two-player or co-op game played live on two devices (docs/game-guide/12-two-player-live.md): puts it in the Lobby and
   * lets friends challenge each other to it from anywhere in the hub. `blurb` is its Lobby tile's line, at most 40 letters.
   */
  duo?: { emoji: string; blurb: string };
  /** Its two class quests, matching its quest_kinds rows. */
  quests: [HubQuest, HubQuest];
  /** What's new lines about this game, newest first: the launch, then each later update. */
  news: HubNews[];
}

export interface HubQuest {
  /** `<id>-daily` or `<id>-total`. */
  id: string;
  name: string;
  /** 'days': `amount` on 5 of 7 days. 'total': `amount` in the week. */
  rule: 'days' | 'total';
  amount: number;
  /** What to do, as a command. */
  goal: string;
  unit: { one: string; many: string };
  /** What lights a played day-stone. */
  spark: string;
}

export interface HubNews {
  /** Never changes once live: it is how a device remembers what it has seen. */
  id: string;
  /** YYYY-MM-DD (NZ). */
  date: string;
  emoji: string;
  title: string;
  text: string;
  /** The last day it shows, for a line that stops being true. */
  until?: string;
}

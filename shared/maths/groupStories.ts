/**
 * Equal groups told as a little story (James, 5 Dec 2026: "4 runs of 6 what? Questions like this need context"):
 * "4 tubs with 6 shells in each", "Share 12 cakes between 3 plates". The picture draws the things in their holders.
 * Every groups question (Year 1 equal groups and sharing, the PAT number-sentence groups) reads its numbers back with
 * `readGroups` / `readShare`, so help, pictures and checks all follow the words.
 */
/** `prep`: things sit 'on' a plate, tray or shelf, 'in' a bag, box, row, basket or tub. */
export type GroupStory = { holders: string; holder: string; things: string; emoji: string; prep: 'in' | 'on' };

export const GROUP_STORIES: readonly GroupStory[] = [
  { holders: 'plates', prep: 'on', holder: 'plate', things: 'cakes', emoji: '🧁' },
  { holders: 'bags', prep: 'in', holder: 'bag', things: 'apples', emoji: '🍎' },
  { holders: 'boxes', prep: 'in', holder: 'box', things: 'crayons', emoji: '🖍️' },
  { holders: 'trays', prep: 'on', holder: 'tray', things: 'cookies', emoji: '🍪' },
  { holders: 'rows', prep: 'in', holder: 'row', things: 'chairs', emoji: '🪑' },
  { holders: 'shelves', prep: 'on', holder: 'shelf', things: 'books', emoji: '📚' },
  { holders: 'baskets', prep: 'in', holder: 'basket', things: 'eggs', emoji: '🥚' },
  { holders: 'tubs', prep: 'in', holder: 'tub', things: 'shells', emoji: '🐚' },
];

/** A story picked by the numbers, so a question's words never need an extra roll. */
export const storyFor = (a: number, b: number): GroupStory => GROUP_STORIES[(a * 7 + b) % GROUP_STORIES.length];

/** "4 tubs with 6 shells in each". */
export const groupsWords = (g: number, s: number, st: GroupStory) => `${g} ${st.holders} with ${s} ${st.things} ${st.prep} each`;

/** "Share 12 cakes between 3 plates". */
export const shareWords = (total: number, g: number, st: GroupStory) => `Share ${total} ${st.things} between ${g} ${st.holders}`;

const byHolders = (holders: string) => GROUP_STORIES.find((st) => st.holders === holders);

/** "4 tubs with 6 shells in each", "3 plates with 2 cakes on each" (a full stop allowed): the groups, the size and the story. */
export function readGroups(text: string): { g: number; s: number; story: GroupStory } | null {
  const m = /^(\d+) ([a-z]+) with (\d+) ([a-z]+) (?:in|on) each\.?$/.exec(text);
  const story = m ? byHolders(m[2]) : undefined;
  return m && story && story.things === m[4] ? { g: Number(m[1]), s: Number(m[3]), story } : null;
}

/** "Share 12 cakes between 3 plates": the total, the number of holders and the story. */
export function readShare(text: string): { total: number; g: number; story: GroupStory } | null {
  const m = /^Share (\d+) ([a-z]+) between (\d+) ([a-z]+)\.?$/.exec(text);
  const story = m ? byHolders(m[4]) : undefined;
  return m && story && story.things === m[2] ? { total: Number(m[1]), g: Number(m[3]), story } : null;
}

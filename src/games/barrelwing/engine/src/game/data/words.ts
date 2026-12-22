/**
 * The story and the calls. The hub reads these in its own voice (src/games/barrelwing/voiceLines.ts makes a clip of each), so
 * every line that is said out loud is here, and nowhere else.
 */

/** What is said on a stage's card, by stage id (data/levels). */
export const STORY: Record<number, string> = {
  1: 'Parcels are late, and the Storm Baron has pinched the Sky Seeds! Run through the forest and catch him.',
  2: 'The bridge workers left their barrels rolling. Climb up, and mind your head!',
  3: 'The ground stops here. Jump into the wind, and flap to fly.',
  19: 'Fern needs a parcel on the other side of the river. The ferry is slow, but the high planks are wobbly.',
  4: 'Welcome to the Copper Mill. The floors move, the pipes hiss, and nobody has cleaned up in years.',
  5: 'It is a long way up, and the furnace is waking. Climb quickly!',
  6: 'Every machine is running at once. Watch the timing, then go.',
  20: 'This parcel went the wrong way. Drop down, pull the lever, and send it to Iona.',
  7: 'Now we are above the clouds. The wind is on your side. The lightning is not.',
  8: 'One last tower before the flagship. The lift is broken, so it is stairs. Sort of.',
  21: 'Finch’s light has gone out. Switch it on, so we can find the Baron’s ship.',
  9: 'There it is, the Baron’s flagship! Dodge what he throws, and bounce on him when he is tired.',
  10: 'Sky Trial one. One long flight and no ground to land on. Flap softly.',
  11: 'Sky Trial two. Every machine in the mill, all in a row.',
  12: 'Sky Trial three. The Baron wants another go. He says last time did not count.',
  13: 'Sky Trial four. The very last house on the street is at the top of a tree.',
  14: 'Sky Trial five. Up the hot pipes with a parcel marked, keep cool.',
  15: 'Sky Trial six. Rush hour in the clouds. Even the birds are late.',
  16: 'Sky Trial seven. The floor is safe and slow. The belts are quick and cheeky.',
  17: 'Sky Trial eight. Grab the storm coat to run past the lightning, or climb over the top.',
  18: 'Sky Trial nine. Last ferry of the day. Catch it, and you have delivered everything!',
};

/** Called out while playing. */
export const CALLS = {
  power: 'Super courier!',
  rescue: 'Second wind! Keep going!',
  clear: 'Delivered!',
  gold: 'Gold star delivery!',
  over: 'Never mind. Dust off your tail and try again.',
  boss: 'You again? These seeds are mine!',
  tired: 'He is tired! Bounce on him!',
  beaten: 'The ship is going down. Run!',
  brawlWin: 'Special delivery! You win!',
  brawlLose: 'Good try! Have another go.',
  best: 'A new best!',
} as const;

/** The story at the start and the end, one card at a time. */
export const OPENING: readonly string[] = [
  'High in the sky grow the Sky Seeds. They keep the islands floating.',
  'One windy night the Storm Baron pinched the lot, and filled the sky with runaway barrels.',
  'Pip the squirrel has a red scarf, a brave heart, and a very full post bag. Off we go!',
];
export const ENDING: readonly string[] = [
  'You got the Sky Seeds back! The islands are floating again.',
  'The Baron said sorry, and now he drives the post ship. He is quite good at it.',
  'But there are still nine tricky parcels left. The Sky Trials are open!',
];

export const ALL_LINES: readonly string[] = [...OPENING, ...ENDING, ...Object.values(STORY), ...Object.values(CALLS)];

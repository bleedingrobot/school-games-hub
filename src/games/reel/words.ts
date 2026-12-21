/**
 * Every fixed line Reel Bay shows and Bella can say (docs/REEL-PLAN.md section 4.7): Gus the gull's guide and tips, How to play
 * (its numbers read from shared/reel config and gear), the trip's short lines and the fish stand's. The screens use these
 * words, and voiceLines.ts builds the clip list from the same functions, so text and clips can't drift. Maths questions,
 * fish names and changing numbers are never read aloud.
 */
import { FIGHT, FIRST_TRIP, GENTLE, POINT_TRIPS_A_DAY, SPOTS, type SpotId, type Time } from '../../../shared/reel/config';
import { FISH, FISH_IDS } from '../../../shared/reel/fish';
import { GEAR } from '../../../shared/reel/gear';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/reel/';

const pct = (x: number) => `${Math.round(x * 100)} percent`;

/** Gus's lines in the guided first trip and the first-time tips. */
export const GUS = {
  hello: 'Hi, I’m Gus! Welcome to Reel Bay. Let’s catch your first fish together!',
  dock: 'Tap Go fishing. The Wharf is all ready for you.',
  cast: 'Hold anywhere on the screen, then let go to cast.',
  castKeys: 'Hold the space bar, then let go to cast.',
  wait: 'Now wait. Watch the float for a bite!',
  bite: 'A bite! Answer the question to hook the fish.',
  fight: 'Hold to reel it in. Keep the line in the green zone!',
  fightKeys: 'Hold the space bar to reel it in. Keep the line in the green zone!',
  surge: 'It’s pulling hard! Let go for a moment and ease off.',
  slack: 'The line is going slack. Hold to reel!',
  snapped: 'Oh no, the line snapped! Ease off sooner next time.',
  escaped: 'It threw the hook! Keep the line tight next time.',
  missed: 'The fish stole the bait. Look at the answer, then try the next cast.',
  caught: 'You caught one! Into the chilly bin it goes.',
  stand: 'Aunty Moana buys your fish. Let’s sell them!',
  shed: 'Tama sells better tackle. Each buy has one quick question.',
  shedBuy: 'Better line, a faster reel and a bigger bait box all help you catch more.',
  night: 'It’s dark! Some fish only bite at night.',
  skipped: 'Guide skipped. You can replay it from How to play.',
} as const;

/** Short lines said or shown on a trip. */
export const SHORT = {
  bite: 'Bite!',
  strike: 'Strike!',
  fishOn: 'Fish on!',
  stolen: 'It stole the bait!',
  easeOff: 'Ease off!',
  reel: 'Reel!',
  caught: 'Caught!',
  newFish: 'New fish!',
  newRecord: 'New record!',
  tripDone: 'That’s your last cast. Off to the fish stand!',
  gumboot: 'An old gumboot! Funny.',
} as const;

export const STAND = {
  hello: 'Welcome to my fish stand!',
  noFish: 'No fish this time. Try again, you’ll get one!',
  notChecked: 'We couldn’t check that trip, so it wasn’t saved. Please try again.',
} as const;

export const TIME_NAME: Record<Time, string> = { morning: 'Morning', day: 'Day', evening: 'Evening', night: 'Night' };
export const TIME_ICON: Record<Time, string> = { morning: '🌅', day: '☀️', evening: '🌇', night: '🌙' };

/** What opens each locked spot. */
export const SPOT_LOCK: Record<SpotId, string> = {
  wharf: '',
  beach: '',
  rocks: 'Finish one trip to open',
  harbour: `Buy the ${GEAR.boat.levels[1].label} to open`,
  deep: `Buy the ${GEAR.boat.levels[2].label} to open`,
  river: `Buy the ${GEAR.boat.levels[1].label} to open`,
  wreck: `Buy the ${GEAR.boat.levels[2].label} to open`,
  pools: 'Get 10 kinds in your catch book, find the tide map, or buy reef boots',
};

export const SPOT_BLURB: Record<SpotId, string> = {
  wharf: 'Fish from the old wooden wharf.',
  beach: 'Cast from the golden sand.',
  rocks: 'Reef fish hide in the rocks.',
  harbour: 'Row out into the harbour.',
  deep: 'Deep water, giant fish.',
  river: 'Where the river meets the sea: eels and flounder.',
  wreck: 'An old shipwreck full of secrets.',
  pools: 'Lift rocks and scoop up crabs and critters.',
};

/** How to play, one block per heading. Every number comes from the game's settings. */
/** Said as each part of the crab team opens. */
export const CRAB_HELP = {
  race: 'Pick a cup, then tap your crab’s claws in time to the music.',
  train: 'Train your crab to make it faster and steadier.',
  hats: 'Win cups for special hats, or spend coins at the hat stand.',
};

export function howToPlay(): Array<{ id: string; title: string; text: string }> {
  return [
    { id: 'spots', title: 'Pick a spot and a time', text: `Tap a sign on the bay, then pick Morning, Day, Evening or Night. Different fish live in different water and bite best at different times. Night needs the lantern.` },
    { id: 'cast', title: 'Cast', text: 'Hold anywhere on the screen, or hold the space bar. A power ring fills up. Let go to cast the float out onto the water.' },
    { id: 'bite', title: 'Wait for a bite', text: 'Watch the float bob. When it dives, a fish has bitten! The game stops and asks one maths question. A right answer hooks the fish. A wrong answer means it steals the bait, and the right answer is shown.' },
    { id: 'fight', title: 'Reel it in', text: `Hold anywhere, hold the space bar, or hold the big Reel button to wind the line in. Watch the tension bar and keep the line in the green zone. In the zone the fish gets tired fastest.` },
    { id: 'tension', title: 'Too tight, too slack', text: `If the line stays too tight for ${FIGHT.snapSeconds} seconds it snaps. If it stays too slack for ${FIGHT.slackSeconds} seconds the fish throws the hook. When the fish surges and pulls hard, let go for a moment to ease off.` },
    { id: 'card', title: 'Catch card and fish log', text: 'Every fish you land shows its picture, name, length, weight and coins. A new kind goes in your fish log, and a heavier one is a new record. Bronze, silver and gold medals show how big it was.' },
    { id: 'stand', title: 'Aunty Moana’s fish stand', text: 'At the end of the trip, Aunty Moana buys everything in your chilly bin for coins. Bigger fish earn more.' },
    { id: 'shed', title: 'Tama’s tackle shed', text: `Spend coins on stronger line, a faster reel, a better rod and a bigger bait box. Buy the dinghy, the launch, a lantern and a fish finder. Each buy asks one quick question.` },
    { id: 'crabs', title: 'Crab races', text: 'After your first trip, take a crab to the beach races. Tap the left and right claws as the shells reach the rings. Ten hits in a row wins a treat to throw. Train your crab, win all five cups and collect every hat.' },
    { id: 'first', title: 'Your first trip', text: `Your first trip is at the Wharf in the morning with ${FIRST_TRIP.casts} casts. Gus guides you, and the fish can’t snap the line.` },
    { id: 'gentle', title: 'Gentle mode', text: `When your teacher turns on gentle mode, the green zone is much wider (from ${pct(GENTLE.band[0])} to ${pct(GENTLE.band[1])}) and the line never snaps.` },
    { id: 'points', title: 'Points', text: `Each finished trip earns points for the hub, and so does each new kind of fish, for your first ${POINT_TRIPS_A_DAY} trips each day.` },
  ];
}

/** Every next-step line the dock can say (collection.ts nextStep), except ones with a changing coin count. */
export function nextStepLines(): string[] {
  const boat = GEAR.boat.levels;
  const line = GEAR.line.levels;
  return [
    'Go fishing at the Wharf',
    ...[1, 2].map((i) => `Buy the ${boat[i].label} for ${boat[i].cost} coins to fish the ${i === 1 ? 'Harbour' : 'Deep'}`),
    ...[1, 2].map((i) => `Buy ${line[i].label.replace(/ line$/, '')} line for ${line[i].cost} coins so bigger fish can’t snap it`),
    'Try the Rocks: different fish live there',
    'Fish at night with the lantern to find the conger eel',
    'Your fish log is full! Go for gold size medals',
    'You have all 4 map pieces! Go fishing to find the treasure chest',
    'Your crab pot is in the water. Pull it up at the Rock Pools',
    'Keep fishing: something is floating in the bay…',
    'The Rock Pools are open! Go and scoop up a crab',
    'Read the clue board on the wharf and go after a legend',
    `Buy the lantern for ${GEAR.lantern.levels[1].cost} coins to fish at night`,
    ...FISH_IDS.filter((id) => (FISH[id].kind ?? 'fish') === 'fish').map((id) => `Find the ${FISH[id].name.toLowerCase()} to fill your catch book`),
    'Fish the Deep for a giant hāpuku',
  ];
}

/** Spot names for signs. */
export const spotName = (id: SpotId): string => SPOTS.find((s) => s.id === id)?.name ?? id;

export const TIDE_NAME: Record<'low' | 'rising' | 'high' | 'falling', string> = { low: 'Low tide', rising: 'The tide is rising', high: 'High tide', falling: 'The tide is going out' };
export const WEATHER_ICON: Record<'sun' | 'cloud' | 'rain' | 'wind' | 'fog', string> = { sun: '☀️', cloud: '☁️', rain: '🌧️', wind: '💨', fog: '🌫️' };

/** A time of day in New Zealand, like "3:05 pm". */
export function nzClock(ms: number): string {
  return new Intl.DateTimeFormat('en-NZ', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Pacific/Auckland' }).format(new Date(ms)).replace(/\s?([ap])\.?m\.?/i, (_, x: string) => ` ${x.toLowerCase()}m`);
}

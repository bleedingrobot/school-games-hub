/**
 * The courses as the picker shows them: the six New Zealand places (docs/MARBLE-PLAN.md, section 3), then the
 * practice courses the engine was built with. Only courses with a `playable` id (a course in shared/marble/courses.ts)
 * can be played; the rest say "coming soon" until stage M.3.
 *
 * The "Did you know?" lines are short and plain. James (or a colleague who knows te reo Māori) checks every one,
 * and the spelling of every place name, before go-live. Courses keep to public tracks and roads, never summits or sacred places.
 */
export interface CourseInfo {
  id: string;
  name: string;
  /** The real place it is inspired by. */
  place: string;
  /** What the course is like, in a few words. */
  blurb: string;
  /** 1 (gentle) to 6. */
  difficulty: number;
  didYouKnow?: string;
  /** The id in shared/marble/courses.ts, once the course is built. */
  playable?: string;
  practice?: boolean;
}

export const COURSE_INFO: readonly CourseInfo[] = [
  {
    id: 'boulder-beach', playable: 'boulder-beach', name: 'Boulder Beach', place: 'Moeraki Boulders, Otago', difficulty: 1,
    blurb: 'A wide sandy path with giant round boulders. Learn to steer.',
    didYouKnow: 'The Moeraki Boulders on Koekohe Beach are huge round stones that took millions of years to form, slowly, on the seabed.',
  },
  {
    id: 'crown-range', playable: 'crown-range', name: 'Crown Range Zig-Zag', place: 'Crown Range Road, Central Otago', difficulty: 2,
    blurb: 'Hairpin bends with rails all the way round, and a snow-pole slalom.',
    didYouKnow: 'The Crown Range Road is the highest main road in New Zealand, about 1,076 metres above sea level.',
  },
  {
    id: 'geyser-valley', playable: 'geyser-valley', name: 'Geyser Valley', place: 'Rotorua', difficulty: 3,
    blurb: 'Geysers that puff you into the air, and popping mud pots.',
    didYouKnow: 'Pōhutu Geyser at Te Puia, Rotorua, can shoot hot water as high as 30 metres.',
  },
  {
    id: 'glacier-run', playable: 'glacier-run', name: 'Glacier Run', place: 'Franz Josef Glacier, West Coast', difficulty: 4,
    blurb: 'Slippery ice at the top, then sticky mud and gravel at the bottom.',
    didYouKnow: 'Franz Josef Glacier also has a Māori name, Kā Roimata o Hine Hūkatere, which means the tears of Hine Hūkatere.',
  },
  {
    id: 'windy-welly', playable: 'windy-welly', name: 'Windy Welly', place: 'Wellington', difficulty: 5,
    blurb: 'Conveyor belts, sweeping crane arms and gusts of wind on a wide wharf.',
    didYouKnow: 'The Wellington Cable Car has carried people up the hill to Kelburn since 1902.',
  },
  {
    id: 'alpine-crossing', playable: 'alpine-crossing', name: 'Alpine Crossing', place: 'Tongariro Alpine Crossing', difficulty: 6,
    blurb: 'A railed mountain path, two crumbly rocks and a breeze, ending at the Emerald Lakes.',
    didYouKnow: 'The Emerald Lakes get their bright colour from minerals washed into the water from the volcanic rock around them.',
  },
  // The machine courses (ideas from the free game Marble Loco, Dec 2026: docs/plans/marble-loco/PLAN.md).
  {
    id: 'harbour-cranes', playable: 'harbour-cranes', name: 'Harbour Cranes', place: 'Port of Tauranga, Bay of Plenty', difficulty: 4,
    blurb: 'Boost strips, brake pads, wharf boards that crumble, and a crane platform to ride across the water.',
    didYouKnow: 'The Port of Tauranga is the biggest port in New Zealand: more cargo goes through it than any other port in the country.',
  },
  {
    id: 'steampunk-works', playable: 'steampunk-works', name: 'Steampunk Works', place: 'Steampunk HQ, Ōamaru', difficulty: 5,
    blurb: 'Spinning sweeper arms, a turning bridge, a crumbling floor and a sliding platform.',
    didYouKnow: 'Many of Ōamaru\'s old buildings are made of Ōamaru stone, a creamy white limestone dug from the ground near the town.',
  },
  // The practice courses (rebuilt 20 Oct 2026: the first ones were the engine's tiny test tracks, which stay in
  // shared/marble/courses.ts for the tests only and are not on the menu).
  {
    id: 'wide-hill', playable: 'wide-hill', name: 'Wide Hill', place: 'Practice course', difficulty: 1, practice: true,
    blurb: 'A wide, gentle track with rails all the way: a mud patch, a gate, a pit stop and two question stops.',
  },
  {
    id: 'gap-and-ice', playable: 'gap-and-ice', name: 'Gap and Ice', place: 'Practice course', difficulty: 2, practice: true,
    blurb: 'Jump a small gap, roll across the ice and dodge a bumper, with a gate, a pit stop and two question stops.',
  },
];

export const infoFor = (playableId: string) => COURSE_INFO.find((c) => c.playable === playableId);

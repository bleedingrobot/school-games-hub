/**
 * Bella reads the alien invasion news (docs/plans/trader-frontier/PLAN.md). The news lines name planets and ships that
 * differ in every galaxy, so each line is matched to a fixed spoken line with a recorded clip (public/voice/trader-news/,
 * Bella's voice, scripts/voice-clips.py trader-news). A line with no match is read by the device's own voice.
 */
import { ALIEN_SHIP, ALIEN_TECH } from '../../../shared/trader/alientech';
import { DECODE_STEPS, HIVE_PANELS, SCIENTIST } from '../../../shared/trader/invasion';
import { SHIPS } from '../../../shared/trader/config';

export const NEWS_VOICE_FOLDER = 'voice/trader-news/';

/** Said when Arrival day opens. */
export const ARRIVAL_LINE = 'Galaxy News. Breaking! A purple rift has torn open the edge of the galaxy! The aliens are here!';

const exact = (s: string): RegExp => new RegExp(`^${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);

/** [pattern for the shown news line, the line Bella says]. Fixed lines say the same words; others leave out the names. */
const RULES: [RegExp, string][] = [
  [/^Alien drones are raiding your Forge system!/, 'Alien drones are raiding your Forge system! Defend it from the Trade screen.'],
  [/^BREAKING: the Hive Queen is beaten!/, 'Breaking news! The Hive Queen is beaten! Your ship has saved the galaxy. Captain, you are a Galaxy Defender!'],
  [/ is free! The Hive's last shield panel fell/, "A planet is free! The Hive's last shield panel fell, and its people are cheering. Its market opens on your next visit."],
  ...Array.from({ length: HIVE_PANELS - 1 }, (_, k): [RegExp, string] => [new RegExp(`^Shield panel ${k + 1} of ${HIVE_PANELS} over `), `Shield panel ${k + 1} of ${HIVE_PANELS} over a Hive planet is broken.`]),
  [/^A refugee convoy is following you to /, 'A refugee convoy is following you. Keep them safe!'],
  [/ refugee ships? reached safety/, 'Refugee ships reached safety, thanks to a brave captain.'],
  ...Object.values(ALIEN_TECH).map((tech): [RegExp, string] => [exact(`The Resistance engineers fitted your ship with a ${tech.name}!`), `The Resistance engineers fitted your ship with a ${tech.name}!`]),
  [/^The Resistance rebuilt a captured Hive ship for you/, `The Resistance rebuilt a captured Hive ship for you: the ${SHIPS[ALIEN_SHIP].name}! It waits in your Hangar.`],
  [/^Your defence grid now guards /, "Your defence grid now guards that planet. The Hive can't take it back."],
  [/ picks up a crackly signal from beyond the stars/, `Your ship picks up a crackly signal from beyond the stars. ${SCIENTIST.name} wants to decode it.`],
  ...DECODE_STEPS.map((step, k): [RegExp, string] => [exact(`Fragment ${k + 1} of ${DECODE_STEPS.length}: ${step.found}`), `Fragment ${k + 1} of ${DECODE_STEPS.length}. ${step.found}`]),
  [/^BREAKING: a purple rift tears open/, 'Breaking news! A purple rift tears open at the edge of the galaxy. The aliens are here! Red alert!'],
  [/^The Hive took .+ back!/, 'The Hive took a planet back! A defence grid would keep a freed planet safe.'],
];

/** News lines said word for word. */
const SAME = [
  'A Glim called Pibbli has joined your crew! Alien goods now sell for more.',
  'Peace! The Hive lays down its drones and opens alien shops on every planet.',
  'Victory! The Rift is closed for good, and the whole galaxy holds a parade.',
  'A Mimic was caught pretending to be a trader. Well spotted, Captain!',
  'A crystal walker was shattered by a Sonic cannon. Its pieces still sing.',
  'The raid on your Forge system was beaten off. Your people are safe!',
  'A Hive mothership was driven off! Its whole swarm was zapped.',
];

/** Every line Bella records (the voice test writes public/voice/trader-news/lines.json from this). */
export const NEWS_VOICE_LINES: string[] = [ARRIVAL_LINE, ...RULES.map(([, say]) => say), ...SAME];

/** The line Bella says for a news line, or null when there is no clip for it (the device's voice reads it then). */
export function newsVoiceLine(text: string): string | null {
  if (SAME.includes(text)) return text;
  return RULES.find(([pattern]) => pattern.test(text))?.[1] ?? null;
}

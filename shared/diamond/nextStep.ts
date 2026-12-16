/**
 * The next-step line (docs/DIAMOND-PLAN.md, section 8): one short sentence with real names and numbers, and the button
 * it means, worked out fresh from the pupil's progress. Words a 9-year-old reads easily. Never about the maths itself.
 */
import { FIRST_ASTEROID, FIRST_BED, GEMS, LAST_LEVEL, levelSpec } from './config';
import { DIG_PAGES, bookKinds, goalWords } from './caverns';
import { asteroidsOpen, bedsOpen, bossesOpen, cavernsOpen, levelsOpen, nzDate, type Player } from './progress';
import { bossLevel, bossSpec } from './bosses';
import { spaceGoalWords } from './space';
import { bedGoalWords, waitingBones } from './fossils';
import { BUYABLE, priceOf, weekNumber, weeklySpecial } from './workshop';
import { activePet, eggsWaiting, petOf, treatOpen } from './pets';

export type StepButton = 'play' | 'replay' | 'workshop' | 'museum' | 'pet';

export interface NextStep {
  text: string;
  button: StepButton;
  /** The level the button starts, for Play and Replay. */
  level?: number;
}

function passLine(level: number): string {
  const spec = levelSpec(level);
  return level === LAST_LEVEL
    ? `Level ${level}: catch the Heart Diamond in ${spec.seconds} seconds`
    : `Pass level ${level}: bank ${spec.target} gem coins in ${spec.seconds} seconds`;
}

/** The first gem kind on a passed level that isn't in the Gem Book yet, and the level it's new on. */
function missingGem(p: Player): { name: string; level: number } | null {
  for (let i = 0; i < Math.min(p.deepest, GEMS.length); i++) {
    if (!p.gemBook[GEMS[i].id]) return { name: GEMS[i].name, level: i + 1 };
  }
  return null;
}

export function nextStep(p: Player, now: Date, unlimited = false, double = false): NextStep {
  const open = levelsOpen(p, now, unlimited, double);
  if (open.next !== null && open.nextOpen) {
    if (open.next === 1 && p.lifetime.plays === 0) return { text: `Press Play to start! ${passLine(1)}.`, button: 'play', level: 1 };
    return { text: `${passLine(open.next)}.`, button: 'play', level: open.next };
  }
  const first = open.next !== null ? `Level ${open.next} opens tomorrow. ` : '';
  // The Monster Dig, once the diamond is found: today's new cavern, then hunting for the book.
  const caves = cavernsOpen(p, now, unlimited, double);
  if (caves.next !== null && caves.nextOpen) {
    const spec = levelSpec(caves.next);
    const intro = caves.next === LAST_LEVEL + 1 ? 'The Monster Dig is open! ' : '';
    return { text: `${intro}Cavern ${caves.next - LAST_LEVEL}, ${spec.place}: ${goalWords(spec.cavern!.goal).toLowerCase()} in ${spec.seconds} seconds.`, button: 'play', level: caves.next };
  }
  // The Fossil Dig, once the last cavern is passed: today's new bed, then bones waiting to be fitted on.
  const beds = bedsOpen(p, now, unlimited, double);
  if (beds.next !== null && beds.nextOpen) {
    const spec = levelSpec(beds.next);
    const intro = beds.next === FIRST_BED ? 'The Fossil Dig is open! ' : '';
    return { text: `${intro}Bed ${beds.next - FIRST_BED + 1}, ${spec.place}: ${bedGoalWords(spec.bed!.goal).toLowerCase()} in ${spec.seconds} seconds.`, button: 'play', level: beds.next };
  }
  // The Asteroid Mine, once the last bed is passed: today's new asteroid.
  const rocks = asteroidsOpen(p, now, unlimited, double);
  if (rocks.next !== null && rocks.nextOpen) {
    const spec = levelSpec(rocks.next);
    const intro = rocks.next === FIRST_ASTEROID ? 'The Asteroid Mine is open! Low gravity: things reel up faster, but watch out, they move! ' : '';
    return { text: `${intro}Asteroid ${rocks.next - FIRST_ASTEROID + 1}, ${spec.place}: ${spaceGoalWords(spec.asteroid!.goal).toLowerCase()} in ${spec.seconds} seconds.`, button: 'play', level: rocks.next };
  }
  // A Burrow Boss that's awake and not beaten yet (Nugget's line for it).
  const waking = bossesOpen(p).find((id) => !(p.lifetime.bosses?.[id]?.wins));
  if (waking) {
    const b = bossSpec(waking);
    const where = b.after >= FIRST_ASTEROID ? 'Asteroid Mine' : b.after >= FIRST_BED ? 'Fossil Dig' : b.after > LAST_LEVEL ? 'Monster Dig' : 'Levels';
    return { text: `${first}${b.name} is awake at the bottom of the ${where}! Hit a glowing weak spot ${b.health} times to win the Boss Chest.`, button: 'play', level: bossLevel(waking) };
  }
  // Dig Pets: an egg waiting to hatch, then today's Treat Time.
  if (eggsWaiting(p) > 0) return { text: `${first}A Pet Egg is waiting for you! Open Pet to hatch it.`, button: 'pet' };
  const pet = activePet(p);
  if (pet && treatOpen(p, nzDate(now))) return { text: `${first}Treat Time! Feed your ${petOf(pet.kind).name} 5 treats to help it grow.`, button: 'pet' };
  const bones = waitingBones(p.lifetime.fossils ?? {}).length;
  if (bones > 0) return { text: `You have ${bones} ${bones === 1 ? 'bone' : 'bones'} to fit in the Fossil Museum.`, button: 'museum' };
  if (caves.replays.length && open.next === null) {
    const kinds = bookKinds(p.lifetime.monsters ?? {});
    if (kinds < DIG_PAGES) {
      const deepest = caves.replays[caves.replays.length - 1];
      return { text: `${caves.next !== null ? `Cavern ${caves.next - LAST_LEVEL} opens tomorrow. ` : ''}Your Monster Book has ${kinds} of ${DIG_PAGES}. Replay cavern ${deepest - LAST_LEVEL} to hunt for more!`, button: 'replay', level: deepest };
    }
  }
  const gap = missingGem(p);
  if (gap) return { text: `${first}Replay level ${gap.level} to find the ${gap.name} you're missing.`, button: 'replay', level: gap.level };
  const week = weekNumber(nzDate(now));
  const special = weeklySpecial(week);
  if (!p.owned.includes(special.id) && p.coins >= priceOf(special, week)) {
    return { text: `You have ${p.coins} coins, and ${special.name} is on special this week!`, button: 'workshop' };
  }
  const cheapest = BUYABLE.filter((it) => !p.owned.includes(it.id)).sort((a, b) => priceOf(a, week) - priceOf(b, week))[0];
  if (cheapest && p.coins >= priceOf(cheapest, week)) {
    return { text: `You have ${p.coins} coins: enough for ${cheapest.name} in the Shop.`, button: 'workshop' };
  }
  // The shallowest passed level without 3 stars.
  const starless = p.stars.findIndex((s, i) => i < p.deepest && s < 3);
  if (starless >= 0) {
    const has = p.stars[starless];
    const tip = has < 2 ? 'pass it with 15 seconds to spare' : 'catch every kind of gem and pass with 15 seconds to spare';
    return { text: `${first}Replay level ${starless + 1} for star ${has + 1}: ${tip}.`, button: 'replay', level: starless + 1 };
  }
  if (cheapest) {
    const need = priceOf(cheapest, week) - p.coins;
    return { text: `${first}Replay a level for coins: you need ${need} more for ${cheapest.name}.`, button: 'replay', level: p.deepest };
  }
  return { text: `${first}You have every upgrade! Replay any level to dig for more gems.`, button: 'replay', level: p.deepest };
}

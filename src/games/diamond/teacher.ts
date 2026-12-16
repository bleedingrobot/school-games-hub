import { LAST_LEVEL, POINTS, levelSpec } from '../../../shared/diamond/config';
import { fetchDiamondClass, fetchDiamondEnabled } from '../../data/diamond';
import { useSetting } from '../../teacher/useSetting';
import { useOtherGameCells } from '../../data/otherGames';

/**
 * Diamond Drop on the teacher's Games table (docs/DIAMOND-PLAN.md, section 6), for the header's class: the on/off switch
 * in the On column, and how far the class has dug in the Maths column. Its maths has no switch: every Hold on! question
 * follows the student's own maths focus. The server checks the switch on every request.
 */
export function useDiamondClassSwitch(classId: string) {
  return useSetting(() => fetchDiamondEnabled(classId), [classId]);
}

/** The Maths column: "Follows focus", and how far the class has got once anyone has played. Null while loading. */
export function useDiamondSummary(classId: string): string | null {
  const { value, failed } = useSetting(() => fetchDiamondClass(classId), [classId]);
  if (failed) return 'Follows focus';
  if (!value) return null;
  if (!value.players) return 'Follows focus · nobody yet';
  return `Follows focus · ${value.pastFive} past level 5 · ${value.found} found the diamond`;
}

export const DIAMOND_ABOUT = `Students swing a claw and drop it to grab gems, digging down ${LAST_LEVEL} levels to the Heart Diamond in ${levelSpec(LAST_LEVEL).place}. When a gem starts to slip, a maths question from the student’s own focus pops up: right, and they hold on; wrong, and the gem falls back (they can grab it again). One new level a day, unlimited tries and replays. Coins buy boosts and silly looks for the claw, never an advantage in maths. Nobody is ranked; the Hall of Diamond Finders shows who reached the bottom. Points: ${POINTS.firstPass} for passing a level for the first time, ${POINTS.newStar} for each new star, ${POINTS.diamond} for the diamond, inside the daily points cap. Catching the Heart Diamond opens the Monster Dig for good: 10 caverns where students catch Maths Monsters (each wriggling monster asks a question from their focus) to fill a Monster Book. New Season sends everyone back to level 1 and cavern 1 (upgrades, achievements, rare gems and the Monster Book stay). Passing the last cavern opens the Fossil Dig for good: 10 fossil beds where students dig up bones, each a fraction of a skeleton (a moa is halves, a T. rex eighths), and fill a Fossil Museum; a cracking bone asks a question from their focus, and the first time each bone is placed in the Museum there is one extra Fit the bone fraction question for their year, which never loses them the bone. Passing fossil bed 30 opens the Asteroid Mine for good: 10 asteroids where finds drift, orbit and get knocked about by meteor showers; students fill a Star Chart with 12 space finds (each with a real space fact), and a find that wobbles in low gravity asks a question from their focus, just like a slipping gem. Each part also ends in a Burrow Boss fight (opened for good by passing that part's last level): students drop the claw on the boss's weak spots, and each hit asks a Strike! question from their focus (at most 12 a fight); one win a day per boss pays a Boss Chest of coins, and rematches are unlimited. Off hides it from students.`;

/** The Progress tab's Diamond Drop column: the deepest level passed, of all of them. */
export const useDiamondCells = (classId: string) => useOtherGameCells(classId, 'diamond', LAST_LEVEL);

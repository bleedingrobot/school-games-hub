/**
 * Kea's Far Islands hints (words.ts): which wave first shows each new robot and hazard, and which hints a pupil has had.
 * Nothing is saved for this: a hint counts as seen once the wave that first shows its thing has been cleared (so an old save
 * works as it is), and during a session the screens remember what they showed (useSeenKinds). Keys: `robot-<kind>`
 * (`robot-below` for the first robot that flies up from below), `hazard-<kind>`, `story-<area>`.
 */
import { waveRecord, type Progress } from '../../../shared/falcon/collection';
import { buildCourse, FAR_FROM, WAVES, type Sector } from '../../../shared/falcon/waves';
import { KEA_HAZARD, KEA_ROBOT, KEA_STORY } from './words';

let firstWave: Map<string, number> | null = null;

/** The first wave (number) that shows each hint's thing. */
function firsts(): Map<string, number> {
  if (firstWave) return firstWave;
  const m = new Map<string, number>();
  const note = (key: string, n: number) => {
    if (!m.has(key)) m.set(key, n);
  };
  for (const def of WAVES) {
    if (def.n < FAR_FROM) continue;
    const course = buildCourse(def);
    for (const sp of course.spawns) {
      if (KEA_ROBOT[sp.kind]) note(`robot-${sp.kind}`, def.n);
      if (sp.below) note('robot-below', def.n);
    }
    for (const g of course.ground) if (KEA_ROBOT[g.kind]) note(`robot-${g.kind}`, def.n);
    for (const h of course.hazards) if (KEA_HAZARD[h.kind]) note(`hazard-${h.kind}`, def.n);
    if (def.boss?.kind === 'stormkite') note('hazard-lightning', def.n);
  }
  for (const sector of Object.keys(KEA_STORY).map(Number)) {
    const first = WAVES.find((w) => w.sector === (sector as Sector));
    if (first) m.set(`story-${sector}`, first.n);
  }
  firstWave = m;
  return m;
}

/** The hints already had, from what the pupil has cleared. */
export function hintsSeenFrom(p: Progress): string[] {
  const out: string[] = [];
  for (const [key, n] of firsts()) if (waveRecord(p, String(n)).clears > 0) out.push(key);
  return out;
}

/** The area story line this wave opens (its first wave), or null. */
export const storyKey = (wave: number, sector: number): string | null => (firsts().get(`story-${sector}`) === wave ? `story-${sector}` : null);

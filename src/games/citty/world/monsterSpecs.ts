import { MONSTER_SPEC_DATA } from './city';
import type { MonsterArchetype } from './creatures';

export interface MonsterInfo {
  id: string;
  archetype: MonsterArchetype;
  name: string;
  baseLife: number;
  district: string;
}

function districtOf(id: string): string {
  if (id.startsWith('m-north') || id.startsWith('m-hamlet')) return 'North Hamlet';
  if (id.startsWith('m-citadel')) return 'Citadel Square';
  if (id.startsWith('m-dock')) return 'Whispering Docks';
  if (id.startsWith('m-west')) return 'West Old Town';
  if (id.startsWith('m-grave')) return 'Old Graveyard';
  return '';
}

/** The 14 roaming monsters (ids and base lives exactly as in the original), for the hub to decide their lives. */
export const MONSTER_SPECS: readonly MonsterInfo[] = MONSTER_SPEC_DATA.map((s) => ({
  id: s.id,
  archetype: s.archetype,
  name: s.name.en,
  baseLife: s.baseLife,
  district: districtOf(s.id),
}));

/**
 * The six spell schools. In the original game monsters were weak to maths "skill tracks"; in the hub
 * those became these schools. 'spark' is the first spell, so nothing is ever immune to it.
 */
export type SchoolId = 'spark' | 'frost' | 'moon' | 'twin' | 'lantern' | 'storm';

export interface School {
  id: SchoolId;
  icon: string;
  name: string;
  color: string;
}

export const SCHOOLS: readonly School[] = [
  { id: 'spark', icon: '✨', name: 'Spark', color: '#ffb347' },
  { id: 'frost', icon: '❄️', name: 'Frost', color: '#60a5fa' },
  { id: 'moon', icon: '🌙', name: 'Moon', color: '#c084fc' },
  { id: 'twin', icon: '👯', name: 'Twin', color: '#f472b6' },
  { id: 'lantern', icon: '🏮', name: 'Lantern', color: '#fbbf24' },
  { id: 'storm', icon: '⚡', name: 'Storm', color: '#38bdf8' },
];

export interface MonsterAffinity {
  weakSchools: SchoolId[];
  immuneSchools: SchoolId[];
}

/** Each school is weak-spot for 3 of the 9 roaming archetypes (+ bosses), and immune for at most 1-2. */
const AFFINITIES: Record<string, MonsterAffinity> = {
  slime: { weakSchools: ['spark', 'frost'], immuneSchools: ['storm'] },
  bat: { weakSchools: ['storm', 'lantern'], immuneSchools: ['moon'] },
  lantern: { weakSchools: ['frost', 'moon'], immuneSchools: ['lantern'] },
  rat: { weakSchools: ['twin', 'spark'], immuneSchools: ['frost'] },
  crab: { weakSchools: ['storm', 'twin'], immuneSchools: ['lantern'] },
  spider: { weakSchools: ['lantern', 'spark'], immuneSchools: ['twin'] },
  imp: { weakSchools: ['frost', 'twin'], immuneSchools: ['storm'] },
  pumpkin: { weakSchools: ['moon', 'storm'], immuneSchools: [] },
  gargoyle: { weakSchools: ['lantern', 'moon'], immuneSchools: ['twin'] },
  gremlin: { weakSchools: ['spark', 'moon'], immuneSchools: [] },
  'king-crab': { weakSchools: ['frost', 'storm'], immuneSchools: [] },
  scarecrow: { weakSchools: ['lantern', 'twin'], immuneSchools: [] },
};

const DEFAULT_AFFINITY: MonsterAffinity = { weakSchools: ['spark', 'frost'], immuneSchools: [] };

function copy(a: MonsterAffinity): MonsterAffinity {
  return { weakSchools: [...a.weakSchools], immuneSchools: [...a.immuneSchools] };
}

export function getMonsterAffinity(archetypeOrId: string): MonsterAffinity {
  const exact = AFFINITIES[archetypeOrId];
  if (exact) return copy(exact);
  const lower = archetypeOrId.toLowerCase();
  // Longest key first so 'king-crab' wins over 'crab'.
  const keys = Object.keys(AFFINITIES).sort((a, b) => b.length - a.length);
  for (const key of keys) if (lower.includes(key)) return copy(AFFINITIES[key]);
  return copy(DEFAULT_AFFINITY);
}

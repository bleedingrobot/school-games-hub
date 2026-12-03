/** Year 1 patterns, time and shape card: every type is a tap; the checks are in other.picks.ts. */
export function oracle(key: string, parts: string[], _prompt: string | undefined): number | null {
  if (key === 'shp1:sides') {
    const sides: Record<string, number> = { 'A triangle': 3, 'A square': 4, 'A rectangle': 4 };
    return sides[parts[0]];
  }
  return null;
}

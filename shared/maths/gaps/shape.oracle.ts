/** Shape gap card: the typed answers from what the screen shows, by plain arithmetic. The picks are in shape.picks.ts. */
export function oracle(key: string, parts: string[], _prompt: string | undefined, figure?: unknown): number | null {
  const text = parts.join(' ');
  if (key === 'arearec:find') {
    const m = /(\d+) cm long and (\d+) cm wide/.exec(text);
    return m ? Number(m[1]) * Number(m[2]) : NaN;
  }
  if (key === 'arearec:side') {
    const m = /area is (\d+) cm²\. One side is (\d+) cm/.exec(text);
    return m ? Number(m[1]) / Number(m[2]) : NaN;
  }
  if (key === 'nets:faces') {
    // Faces of each solid as drawn: a cylinder's net is its curved side and two circles.
    const faces: Record<string, number> = { cube: 6, cuboid: 6, 'triangular-prism': 5, 'square-pyramid': 5, cylinder: 3 };
    return faces[(figure as { solid?: string } | undefined)?.solid ?? ''] ?? NaN;
  }
  return null;
}

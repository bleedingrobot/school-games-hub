/** Year 5 Measure card: the right answer from the screen text alone (not the generators). */
const MM: Record<string, number> = { mm: 1, cm: 10, m: 1000, km: 1000000 };
const SIDES: Record<string, number> = { 'equilateral triangle': 3, 'regular pentagon': 5, 'regular hexagon': 6, 'regular octagon': 8 };
const tidy = (n: number) => Math.round(n * 1e6) / 1e6;
const nums = (text: string) => (text.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);

export function oracle(key: string, parts: string[], prompt: string | undefined): number | null {
  // The shape is in the prompt ("A rectangle 8 cm by 4 cm"); the question line is "Perimeter = ? cm" (Years 4-6 review).
  const shape = prompt ?? '';
  if (key === 'per5:sq') return 4 * nums(shape)[0];
  if (key === 'per5:rect') {
    const [w, h] = nums(shape);
    return 2 * (w + h);
  }
  if (key === 'per5:reg') return SIDES[/^An? (.+) with sides/.exec(shape)![1]] * nums(shape)[0];
  if (key.startsWith('mmkm5:')) {
    const [value, from] = parts[0].split(' ');
    return tidy((Number(value) * MM[from]) / MM[parts[3]]);
  }
  return null;
}

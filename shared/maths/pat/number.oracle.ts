/** PAT number card: the right answer from the screen text alone, with plain arithmetic (not the generators). */
const read = (text: string) => Number(text.replace(/[^\d]/g, ''));
const nums = (text: string) => (text.match(/\d+/g) ?? []).map(Number);

export function oracle(key: string, parts: string[], prompt: string | undefined): number | null {
  if (key === 'tensin:tens' || key === 'tensin:money') return Math.floor(read(parts[0]) / 10);
  if (key === 'tensin:hundreds') return Math.floor(read(parts[0]) / 100);
  if (key === 'add2d:add') return read(parts[0]) + read(parts[2]);
  if (key === 'add2d:take' || key === 'add2d:take1') return read(parts[0]) - read(parts[2]);
  if (key === 'tidy:minus99') return read(parts[0]) - 99;
  if (key === 'tidy:plus98') return read(parts[0]) + read(parts[2]);
  const p = prompt ?? '';
  if (key === 'sty3:add') {
    const [a, b] = nums(p);
    return a + b;
  }
  if (key === 'sty3:three') {
    const [a, b, c] = nums(p);
    return a + b + c;
  }
  if (key === 'sty3:take') {
    const [a, b] = nums(p);
    return a - b;
  }
  if (key === 'sty3:times') {
    const [a, b] = nums(p);
    return a * b;
  }
  if (key === 'sty3:share') {
    const [a, b] = nums(p);
    return a / b;
  }
  return null; // the pick questions are checked against their choices in number.picks.ts
}

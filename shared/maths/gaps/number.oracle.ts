/**
 * Year 6 number gap card: the right answer from what the screen shows, by plain arithmetic. The pick types are checked in
 * number.picks.ts.
 */
const n = (t: string) => Number(t.replace(/[\s,]/g, ''));
const NUM = String.raw`\d[\d\s]*`;
const UNIT: Record<string, number> = { thousands: 1000, 'ten thousands': 10000, 'hundred thousands': 100000 };

export function oracle(key: string, parts: string[], prompt: string | undefined): number | null {
  const p = prompt ?? '';
  if (key === 'tenany:bigger' || key === 'tenany:smaller') {
    const m = new RegExp(`^10 times (bigger|smaller) than (${NUM}) is$`).exec(parts[0]);
    return m ? (m[1] === 'bigger' ? n(m[2]) * 10 : n(m[2]) / 10) : NaN;
  }
  if (key === 'tenany:howmany') {
    const m = /^(.+) make (\d+) million$/.exec(parts[1]);
    return m ? (Number(m[2]) * 1000000) / UNIT[m[1]] : NaN;
  }
  if (key.startsWith('rndany:')) {
    const m = new RegExp(`^(${NUM}) to the nearest (${NUM}|million) is$`).exec(parts[0]);
    if (!m) return NaN;
    const unit = m[2] === 'million' ? 1000000 : n(m[2]);
    return Math.floor(n(m[1]) / unit + 0.5) * unit;
  }
  if (key.startsWith('mentany:')) return parts[1] === '+' ? n(parts[0]) + n(parts[2]) : n(parts[0]) - n(parts[2]);
  if (key === 'million:add') return n(parts[4]) - n(parts[0]);
  if (key === 'million:take') return n(parts[0]) - n(parts[4]);
  if (key.startsWith('estany:')) {
    const [a, b] = [parts[0], parts[2]].map((t) => Math.round(n(t) / 1000) * 1000);
    return parts[1] === '+' ? a + b : a - b;
  }
  if (key === 'colstep:ones') {
    const m = /^In (\d+) \+ (\d+),/.exec(p);
    return m ? ((Number(m[1]) % 10) + (Number(m[2]) % 10)) % 10 : NaN;
  }
  if (key === 'colstep:swap') {
    const m = /^In (\d+) − (\d+),/.exec(p);
    return m ? (Number(m[1]) % 10) + 10 : NaN;
  }
  if (key === 'tim2d:tens') return n(parts[0]) * n(parts[2]);
  if (key === 'tim2d:next') {
    const m = /^So (\d+) × (\d+) is$/.exec(parts[0]);
    return m ? Number(m[1]) * Number(m[2]) : NaN;
  }
  return null;
}

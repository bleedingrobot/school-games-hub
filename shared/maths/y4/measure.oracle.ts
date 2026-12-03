/** Year 4 Measure card: the right answer from the screen text alone, with plain arithmetic (not the generators). */
const first = (text: string) => Number(text.split(' ')[0]);
const PER: Record<string, number> = { m: 100, L: 1000, kg: 1000 };
const SIDES: Record<string, number> = {
  triangle: 3, quadrilateral: 4, pentagon: 5, hexagon: 6, heptagon: 7, octagon: 8, nonagon: 9, decagon: 10, dodecagon: 12,
};
const TURN: Record<string, number> = { quarter: 90, half: 180, 'three-quarter': 270, whole: 360 };
const minutesOf = (time: string) => Number(time.split(':')[1]);

export function oracle(key: string, parts: string[], _prompt: string | undefined): number | null {
  if (key === 'days4:weeks') return first(parts[0]) * 7;
  if (key === 'days4:hours') return parts[3] === 'hours' ? first(parts[0]) * 24 : first(parts[0]) / 24;
  if (key === 'days4:minutes') return parts[3] === 'seconds' ? first(parts[0]) * 60 : first(parts[0]) / 60;
  if (key.startsWith('mix4:')) {
    const m = /^(\d+) (m|L|kg)(?: (\d+) (?:cm|mL|g))?$/.exec(parts[0])!;
    return Number(m[1]) * PER[m[2]] + Number(m[3] ?? 0);
  }
  if (key === 'turn4:deg') return TURN[/^A (\S+) turn$/.exec(parts[0])![1]];
  if (key === 'poly4:sides') return SIDES[/^An? (\w+)$/.exec(parts[0])![1]];
  if (key === 'pt4:to') {
    const [h] = parts[0].split(':').map(Number);
    const next = Number(/^minutes to (\d+)$/.exec(parts[3])![1]);
    if ((h % 12) + 1 !== next) throw new Error(`${parts.join(' ')}: ${next} is not the hour after ${h}`);
    return 60 - minutesOf(parts[0]);
  }
  if (key === 'pt4:quarter') {
    const minutes = { 'Quarter to': 45, 'Quarter past': 15, 'Half past': 30 }[/^(Quarter to|Quarter past|Half past) \d+$/.exec(parts[0])![1]]!;
    const hour = Number(parts[2].replace(':', ''));
    const said = Number(parts[0].split(' ').at(-1));
    const expectedHour = parts[0].startsWith('Quarter to') ? ((said + 10) % 12) + 1 : said;
    if (hour !== expectedHour) throw new Error(`${parts.join(' ')}: hour ${hour}`);
    return minutes;
  }
  return null; // turn4:name, poly4:name, clk4:read and pt4:words are checked in measure.picks.ts
}

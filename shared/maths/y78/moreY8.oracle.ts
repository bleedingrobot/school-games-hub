/** More Year 8 (skillPacks/moreY8Skills.ts): the right answer from the screen alone, with plain arithmetic (not the generators). */
const all = (text: string) => (text.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
interface Grid { points: { x: number; y: number; label?: string }[] }

export function oracle(key: string, parts: string[], prompt: string | undefined, figure?: unknown): number | null {
  const n = all(prompt ?? '');
  switch (key) {
    case 'exp8:out': {
      const [k, c] = all(parts[0]);
      return k * c;
    }
    case 'exp8:factor': {
      const [k, total] = all(parts[0]);
      return total / k;
    }
    case 'area8:para': return n[0] * n[1];
    case 'area8:trap': return ((n[0] + n[1]) * n[2]) / 2;
    case 'prism8:end': return n[0] * n[1];
    case 'prism8:tri': return (n[0] * n[1] * n[2]) / 2;
    case 'dect8:tenths':
    case 'dect8:over': return Math.round(Number(parts[0]) * Number(parts[2]) * 100) / 100;
    case 'fdp8:dec':
    case 'fdp8:pct': {
      const [a, b] = all(parts[0]);
      return a / b;
    }
    case 'fdp8:third': {
      const [a, b] = all(parts[0]);
      return Math.round((a * 100) / b) / 100;
    }
    case 'rate8:speed': return n[0] / n[1];
    case 'rate8:price': return n[1] / n[0];
    case 'rate8:scale': return (n[0] / n[1]) * all(parts[0])[0];
    case 'cross8:opposite': return n[0];
    case 'cross8:next': return 180 - n[0];
    case 'quad8:read': {
      const [p] = (figure as Grid).points;
      return parts[0] === 'x' ? p.x : p.y;
    }
    case 'mean8:total': return n[0] * n[1];
    case 'mean8:missing': return 3 * n[0] - n[1] - n[2];
    default: return null;
  }
}


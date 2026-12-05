/** PAT picture card: the typed answers from the screen text alone (the tap questions are in picture.picks.ts). */
export function oracle(key: string, _parts: string[], prompt: string | undefined): number | null {
  if (key === 'cube4:stack') {
    const m = /(\d+) long, (\d+) wide, (\d+) high/.exec(prompt ?? '');
    return m ? Number(m[1]) * Number(m[2]) * Number(m[3]) : NaN;
  }
  if (key === 'cube4:layers') {
    const m = /(\d+) layers\. Each layer has (\d+) cubes/.exec(prompt ?? '');
    return m ? Number(m[1]) * Number(m[2]) : NaN;
  }
  return null;
}

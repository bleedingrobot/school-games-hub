// Chooses the drawings rivals make and Peek shows: for each word, clear ones that Nib is sure of, from Quick, Draw!.
// Usage: node scripts/doodledash/samples.mjs <folder> <words.json> <out.json> [part/parts]   (words.json: Quick, Draw! names in the order of words.ts)
// Look at every one before it goes in shared/doodledash/samples.ts: some doodles aren't what they say they are.
import { readFileSync, writeFileSync } from 'node:fs';
import { rolldown } from 'rolldown';

const [dir, wordsFile, outFile, share = '0/1'] = process.argv.slice(2);
const [part, parts] = share.split('/').map(Number);
const WANT = 14;
const CHECK = 60;
const input = 'virtual:nib';
const bundle = await rolldown({ input, plugins: [{ name: 'nib', resolveId: (id) => (id === input ? id : null), load: (id) => (id === input ? "export { look } from '/shared/doodledash/brain.ts'; export { inkText, pointCount } from '/shared/doodledash/ink.ts';".replaceAll("'/", `'${process.cwd()}/`) : null) }] });
const { output } = await bundle.generate({ format: 'esm' });
const { look, inkText, pointCount } = await import(`data:text/javascript;base64,${Buffer.from(output[0].code).toString('base64')}`);
// In the middle of the page with a margin, as a pupil would draw it.
const fit = (ink) => {
  const [xs, ys] = [0, 1].map((k) => ink.flatMap((s) => s.map((p) => p[k])));
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = 390 / Math.max(x1 - x0, y1 - y0, 1);
  return ink.map((s) => s.map(([x, y]) => [Math.round(256 + (x - (x0 + x1) / 2) * k), Math.round(256 + (y - (y0 + y1) / 2) * k)]));
};
const out = {};
const score = [];
JSON.parse(readFileSync(wordsFile, 'utf8')).forEach((word, w) => {
  if (w % parts !== part) return;
  // The end of the file: drawings Nib never learnt from.
  const lines = readFileSync(`${dir}/data/${word.replaceAll(' ', '_')}.ndjson`, 'utf8').trim().split('\n').slice(-1200);
  let [right, seen] = [0, 0];
  const good = [];
  for (const line of lines) {
    const d = JSON.parse(line);
    if (!d.recognized) continue;
    const ink = d.drawing.map(([xs, ys]) => xs.map((x, i) => [x * 2, ys[i] * 2]));
    const n = pointCount(ink);
    if (seen >= CHECK && (n < 14 || n > 80 || ink.length > 14)) continue;
    const sure = look(ink);
    if (seen < CHECK) {
      seen++;
      if (sure && sure.indexOf(Math.max(...sure)) === w) right++;
    }
    if (sure && sure[w] > 0.93 && n >= 14 && n <= 80 && ink.length <= 14) good.push(inkText(fit(ink)));
    if (seen >= CHECK && good.length >= WANT) break;
  }
  out[w] = good.slice(0, WANT);
  score.push([word, right / seen, good.length]);
});
writeFileSync(outFile, JSON.stringify(out));
console.log(score.map(([w, r, n]) => `${w} ${(r * 100).toFixed(0)}% ${n}`).join('\n'));

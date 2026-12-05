/**
 * An open number line with jumps (Help me "Make 100 first", "Add 100, then take back", and the same line in the question).
 * Not to scale: points keep their order but sit at least a label's width apart, so a jump of 2 after a jump of 100 still
 * shows (James, 5 Dec 2026: "Number line for question and help").
 */
import { useId } from 'react';
import { BLUE_EDGE, INK, Mat, RED, T } from './materialKit';

export type JumpsLineProps = { points: { at: number; label: string }[]; jumps: { from: number; to: number; label: string }[] };

/** x for each value: in proportion, then pushed apart to `gap`, then fitted back into the width. */
function placeAll(values: number[], left: number, width: number, gap: number): Map<number, number> {
  const vs = [...new Set(values)].sort((a, b) => a - b);
  const span = Math.max(1, vs[vs.length - 1] - vs[0]);
  const xs = vs.map((v) => ((v - vs[0]) / span) * width);
  for (let i = 1; i < xs.length; i++) xs[i] = Math.max(xs[i], xs[i - 1] + gap);
  const scale = xs[xs.length - 1] > width ? width / xs[xs.length - 1] : 1;
  return new Map(vs.map((v, i) => [v, left + xs[i] * scale]));
}

export function JumpsLine({ points, jumps }: JumpsLineProps) {
  const id = `jump-${useId().replace(/:/g, '')}`;
  const W = 320;
  const gap = jumps.some((j, i) => i > 0 && Math.sign(j.to - j.from) !== Math.sign(jumps[i - 1].to - jumps[i - 1].from)) ? 84 : 56;
  const at = placeAll([...points.map((p) => p.at), ...jumps.flatMap((j) => [j.from, j.to])], 28, W - 56, gap);
  const X = (v: number) => at.get(v) ?? 28;
  const y = 96;
  return (
    <Mat w={W} h={124} label={`Number line with jumps: ${jumps.map((j) => `from ${j.from} jump ${j.label}`).join(', then ')}`}>
      <defs>
        <marker id={id} markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto">
          <path d="M0 0L8 4L0 8z" fill={BLUE_EDGE} />
        </marker>
      </defs>
      <path d={`M8 ${y}H${W - 8}`} stroke={INK} strokeWidth={2.5} />
      {jumps.map((j, i) => {
        const x1 = X(j.from);
        const x2 = X(j.to);
        const prev = jumps[i - 1];
        // A jump back after a jump on (+100 then −2) is a low hump with its label under the line, between the two
        // points, so it never tangles with the big arc landing beside it.
        const back = !!prev && Math.sign(j.to - j.from) !== Math.sign(prev.to - prev.from);
        const h = back ? 12 : Math.max(16, Math.min(38 + 8 * (i % 2), Math.abs(x2 - x1) * 0.4));
        return (
          <g key={i}>
            <path d={`M${x1} ${y - 4} Q${(x1 + x2) / 2} ${y - h * 2} ${x2} ${y - 6}`} fill="none" stroke={BLUE_EDGE} strokeWidth={2.5} markerEnd={`url(#${id})`} />
            <T x={(x1 + x2) / 2} y={back ? y + 22 : y - h - 10} size={15} fill={BLUE_EDGE}>{j.label}</T>
          </g>
        );
      })}
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={X(p.at)} cy={y} r={5} fill={p.label === '?' ? '#f5b800' : RED} />
          <T x={X(p.at)} y={y + 22} size={14}>{p.label}</T>
        </g>
      ))}
    </Mat>
  );
}

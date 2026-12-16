/**
 * The strong and weak chart, shown in How to play and from Settings. The picture is made by
 * scripts/monsters-type-chart.py from the type wheel in shared/monsters/types.ts; if the wheel changes,
 * run it again. The words for screen readers come from the rules themselves.
 */
import { ALIEN_TYPES, BUDDY, STRONG_MULTIPLIER, TYPE_LABEL, TYPES, WEAK_MULTIPLIER, strongAgainst, type TypeId } from '../../../shared/monsters/types';
import chart from './art/type-chart.webp';

export const TYPE_CHART_WORDS = `${TYPES.map((t) => `${TYPE_LABEL[t]} is strong against ${TYPE_LABEL[strongAgainst(t)]}.`).join(' ')} A strong attack does ${STRONG_MULTIPLIER} times the damage. A weak attack, going the other way, does ${WEAK_MULTIPLIER} times the damage. Other attacks are normal.`;

export function TypeChart() {
  return <img className="mm-typechart" src={chart} width={1200} height={1200} alt={TYPE_CHART_WORDS} />;
}

/** The words for the two-ring chart on Planet Numora. */
export const ALIEN_CHART_WORDS = `On Planet Numora the aliens have their own wheel. ${ALIEN_TYPES.map((t) => `${TYPE_LABEL[t]} is strong against ${TYPE_LABEL[strongAgainst(t)]}.`).join(' ')} Earth and alien monsters hit each other normally, except that each Earth type is strong against one alien buddy type: ${TYPES.map((t) => `${TYPE_LABEL[t]} beats ${TYPE_LABEL[BUDDY[t]]}`).join(', ')}.`;

const RING_COLOUR: Record<TypeId, string> = {
  leaf: '#4ade80', water: '#38bdf8', fire: '#fb923c', ice: '#a5f3fc', spark: '#fde047', stone: '#a8a29e',
  goo: '#a3e635', plasma: '#f472b6', crystal: '#c4b5fd', gravity: '#818cf8', spore: '#2dd4bf', void: '#64748b',
};

/**
 * Two rings (alien world plan, idea 15): the Earth wheel inside, the alien wheel outside, and a dashed line from each
 * Earth type out to the alien buddy type it is strong against. Drawn in SVG, so it needs no painted picture.
 */
export function TwoWorldChart() {
  const at = (r: number, i: number, n: number) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    return [200 + r * Math.cos(a), 200 + r * Math.sin(a)] as const;
  };
  const earthAt = (t: TypeId) => at(78, TYPES.indexOf(t as never), TYPES.length);
  const alienAt = (t: TypeId) => at(165, ALIEN_TYPES.indexOf(t as never), ALIEN_TYPES.length);
  const ring = (list: readonly TypeId[], pos: (t: TypeId) => readonly [number, number], r: number) => (
    <>
      {list.map((t) => {
        const [x1, y1] = pos(t);
        const [x2, y2] = pos(strongAgainst(t));
        const k = (r - 26) / r;
        return <line key={`w-${t}`} x1={x1} y1={y1} x2={200 + (x2 - 200) * k + (x1 - x2) * 0.18} y2={200 + (y2 - 200) * k + (y1 - y2) * 0.18} stroke="#334155" strokeWidth="3" markerEnd="url(#tw-arrow)" />;
      })}
      {list.map((t) => {
        const [x, y] = pos(t);
        return (
          <g key={t}>
            <circle cx={x} cy={y} r="26" fill={RING_COLOUR[t]} stroke="#1e293b" strokeWidth="2.5" />
            <text x={x} y={y + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#0f172a">{TYPE_LABEL[t]}</text>
          </g>
        );
      })}
    </>
  );
  return (
    <svg className="mm-typechart mm-typechart--two" viewBox="0 0 400 400" role="img" aria-label={ALIEN_CHART_WORDS}>
      <defs>
        <marker id="tw-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill="#334155" />
        </marker>
      </defs>
      <circle cx="200" cy="200" r="196" fill="#1e1b4b" />
      <circle cx="200" cy="200" r="110" fill="#ecfdf5" />
      {TYPES.map((t) => {
        const [x1, y1] = earthAt(t);
        const [x2, y2] = alienAt(BUDDY[t]);
        return <line key={`b-${t}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="6 5" />;
      })}
      {ring(TYPES, earthAt, 78)}
      {ring(ALIEN_TYPES, alienAt, 165)}
    </svg>
  );
}

/**
 * A monster or hero: its painting if there is one (art/<id>.webp), else a drawn one, kept for good so a picture that is
 * still downloading or not painted yet never leaves a hole.
 */
const ART = import.meta.glob<string>('./art/*.webp', { eager: true, query: '?url', import: 'default' });
export const artFor = (id: string): string | undefined => ART[`./art/${id}.webp`];

type Body = 'blob' | 'round' | 'square' | 'bird' | 'tall';
interface Look {
  body: Body;
  colour: string;
  dark: string;
  eyes: 1 | 2 | 3;
  horns?: true;
  wings?: true;
  teeth?: true;
  spikes?: true;
  helmet?: true;
  beak?: true;
  crown?: true;
}
const LOOKS: Record<string, Look> = {
  'bog-blob': { body: 'blob', colour: '#7bc043', dark: '#3f7d20', eyes: 3 },
  'toad-knight': { body: 'round', colour: '#5aa469', dark: '#2f6b3f', eyes: 2, helmet: true },
  'buzz-pirate': { body: 'round', colour: '#f2b134', dark: '#6b3f12', eyes: 2, wings: true },
  'mush-bandit': { body: 'tall', colour: '#f4e3c8', dark: '#c0392b', eyes: 2, helmet: true },
  'croc-chef': { body: 'tall', colour: '#3fa34d', dark: '#1d5c2b', eyes: 2, teeth: true, spikes: true },
  gobblesaurus: { body: 'blob', colour: '#4caf7d', dark: '#14532d', eyes: 2, teeth: true, spikes: true, crown: true },
  'lava-slug': { body: 'blob', colour: '#ff7043', dark: '#9f1f0a', eyes: 2, horns: true },
  'cinder-bat': { body: 'round', colour: '#5b3a5e', dark: '#ff8a3d', eyes: 2, wings: true, teeth: true },
  'magma-crab': { body: 'round', colour: '#e53935', dark: '#7f1010', eyes: 2, horns: true, spikes: true },
  'ash-ghost': { body: 'tall', colour: '#d7d3de', dark: '#6d6875', eyes: 2 },
  'rock-golem': { body: 'square', colour: '#a1887f', dark: '#4e342e', eyes: 1, teeth: true },
  scorchwing: { body: 'tall', colour: '#ff5722', dark: '#7a0f00', eyes: 2, wings: true, horns: true, teeth: true, crown: true },
  'thunder-goose': { body: 'bird', colour: '#eef3ff', dark: '#5470c6', eyes: 2, wings: true, beak: true },
  'storm-ninja': { body: 'round', colour: '#37409a', dark: '#141a4d', eyes: 2, helmet: true },
  'cloud-shark': { body: 'blob', colour: '#90b7e8', dark: '#2f5597', eyes: 2, teeth: true, spikes: true },
  'ice-knight': { body: 'square', colour: '#a5e3f7', dark: '#1c7fa6', eyes: 2, helmet: true, horns: true },
  'robo-owl': { body: 'bird', colour: '#b0bec5', dark: '#455a64', eyes: 2, wings: true, beak: true, horns: true },
  'word-eater': { body: 'blob', colour: '#7e3ff2', dark: '#2a0a66', eyes: 3, teeth: true, horns: true, crown: true },
  blaze: { body: 'tall', colour: '#fb923c', dark: '#b91c1c', eyes: 2, horns: true },
  shelly: { body: 'round', colour: '#2dd4bf', dark: '#0f766e', eyes: 2, helmet: true },
  sprout: { body: 'round', colour: '#a3e635', dark: '#3f6212', eyes: 2, horns: true },
  volt: { body: 'bird', colour: '#c084fc', dark: '#6b21a8', eyes: 2, wings: true },
  gizmo: { body: 'square', colour: '#60a5fa', dark: '#1e3a8a', eyes: 1, helmet: true },
};
const BODIES: Record<Body, string> = {
  blob: 'M22 168 C8 120 30 58 100 56 C170 58 192 120 178 168 C160 184 146 164 128 178 C110 188 92 166 74 178 C56 186 40 166 22 168 Z',
  round: 'M100 44 C150 44 176 80 176 118 C176 158 146 182 100 182 C54 182 24 158 24 118 C24 80 50 44 100 44 Z',
  square: 'M44 56 H156 Q174 56 174 74 V164 Q174 182 156 182 H44 Q26 182 26 164 V74 Q26 56 44 56 Z',
  bird: 'M100 36 C136 36 146 66 146 88 C176 108 170 182 100 182 C30 182 24 108 54 88 C54 66 64 36 100 36 Z',
  tall: 'M100 30 C146 30 156 74 156 112 V182 H132 L120 170 L100 182 L80 170 L68 182 H44 V112 C44 74 54 30 100 30 Z',
};

export function Beast({ id, className }: { id: string; className?: string }) {
  const art = artFor(id);
  if (art) return <img className={className} src={art} alt="" draggable={false} />;
  const look = LOOKS[id] ?? LOOKS['bog-blob'];
  const eyes = look.eyes === 1 ? [100] : look.eyes === 2 ? [76, 124] : [62, 100, 138];
  const line = { stroke: '#1c1233', strokeWidth: 6, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
  return (
    <svg className={className} viewBox="0 0 200 200" aria-hidden="true">
      {look.wings && <path d="M34 110 C-6 70 0 50 6 38 C20 56 34 54 52 78 Z M166 110 C206 70 200 50 194 38 C180 56 166 54 148 78 Z" fill={look.dark} {...line} />}
      {look.spikes && <path d="M44 74 L30 44 L64 56 L74 24 L100 52 L126 24 L136 56 L170 44 L156 74 Z" fill={look.dark} {...line} />}
      {look.horns && <path d="M56 66 C40 50 38 32 44 18 C54 32 66 40 78 48 Z M144 66 C160 50 162 32 156 18 C146 32 134 40 122 48 Z" fill={look.dark} {...line} />}
      <path d={BODIES[look.body]} fill={look.colour} {...line} />
      <ellipse cx="100" cy="152" rx="38" ry="20" fill="#fff" opacity="0.28" />
      {look.helmet && <path d="M40 88 C42 46 70 34 100 34 C130 34 158 46 160 88 Z" fill={look.dark} {...line} />}
      {eyes.map((x) => (
        <g key={x}>
          <circle cx={x} cy="100" r={look.eyes === 1 ? 26 : 18} fill="#fff" {...line} />
          <circle cx={x + (100 - x) * 0.12} cy="103" r={look.eyes === 1 ? 12 : 8} fill="#1c1233" />
        </g>
      ))}
      {look.beak ? (
        <path d="M84 122 H116 L100 146 Z" fill="#ffb300" {...line} />
      ) : look.teeth ? (
        <g>
          <path d="M62 130 H138 C134 164 66 164 62 130 Z" fill="#5b0f2b" {...line} />
          <path d="M70 132 L78 146 L86 132 Z M92 132 L100 146 L108 132 Z M114 132 L122 146 L130 132 Z" fill="#fff" />
        </g>
      ) : (
        <path d="M78 134 C90 148 110 148 122 134" fill="none" {...line} />
      )}
      {look.crown && <path d="M66 40 L62 6 L84 24 L100 0 L116 24 L138 6 L134 40 Z" fill="#ffd23f" {...line} />}
    </svg>
  );
}

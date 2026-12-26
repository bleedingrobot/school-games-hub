/** The customers and the Jam Monster: a painting if there is one (art/<id>.webp), else a drawn one, kept for good. */
const ART = import.meta.glob<string>('./art/*.webp', { eager: true, query: '?url', import: 'default' });
export const artFor = (id: string): string | undefined => ART[`./art/${id}.webp`];

export const CUSTOMERS = ['robo-chef', 'alien', 'yeti', 'octopus', 'pirate-parrot', 'wizard-frog'];
const COLOURS: Record<string, [body: string, dark: string]> = {
  'robo-chef': ['#9fb4c7', '#3d5266'],
  alien: ['#8fe36b', '#35751a'],
  yeti: ['#d9ecff', '#5b86b5'],
  octopus: ['#ff8fb8', '#a82b5e'],
  'pirate-parrot': ['#ff6b4a', '#1d7d6e'],
  'wizard-frog': ['#5cc98a', '#5b34a8'],
};
const LINE = { stroke: '#241a3a', strokeWidth: 6, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

export function Picture({ id, className }: { id: string; className?: string }) {
  const art = artFor(id);
  if (art) return <img className={className} src={art} alt="" draggable={false} />;
  if (id === 'jam-monster') {
    return (
      <svg className={className} viewBox="0 0 200 200" aria-hidden="true">
        <path d="M18 176 C0 90 40 30 100 30 C160 30 200 90 182 176 C168 192 158 160 142 178 C128 194 116 162 100 180 C84 194 74 162 58 178 C42 192 30 162 18 176 Z" fill="#c2185b" {...LINE} />
        <circle cx="66" cy="84" r="22" fill="#fff" {...LINE} />
        <circle cx="136" cy="80" r="28" fill="#fff" {...LINE} />
        <circle cx="70" cy="88" r="9" fill="#241a3a" />
        <circle cx="132" cy="84" r="11" fill="#241a3a" />
        <path d="M44 122 H156 C152 162 48 162 44 122 Z" fill="#5a0b2c" {...LINE} />
        <path d="M56 124 L66 140 L76 124 Z M88 124 L98 140 L108 124 Z M120 124 L130 140 L140 124 Z" fill="#fff" />
        <path d="M72 30 C70 12 82 6 100 6 C118 6 130 12 128 30 Z" fill="#ffd23f" {...LINE} />
      </svg>
    );
  }
  const [body, dark] = COLOURS[id] ?? COLOURS.alien;
  return (
    <svg className={className} viewBox="0 0 200 200" aria-hidden="true">
      <path d="M60 52 L48 16 M140 52 L152 16" {...LINE} />
      <circle cx="48" cy="16" r="9" fill={dark} {...LINE} />
      <circle cx="152" cy="16" r="9" fill={dark} {...LINE} />
      <path d="M100 40 C150 40 170 74 170 112 C170 160 146 184 100 184 C54 184 30 160 30 112 C30 74 50 40 100 40 Z" fill={body} {...LINE} />
      <path d="M46 150 C70 168 130 168 154 150 C146 176 126 184 100 184 C74 184 54 176 46 150 Z" fill={dark} />
      <circle cx="76" cy="94" r="19" fill="#fff" {...LINE} />
      <circle cx="124" cy="94" r="19" fill="#fff" {...LINE} />
      <circle cx="79" cy="97" r="8" fill="#241a3a" />
      <circle cx="121" cy="97" r="8" fill="#241a3a" />
      <path d="M78 126 C90 142 110 142 122 126" fill="none" {...LINE} />
    </svg>
  );
}

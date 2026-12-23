/** One card of Tower Tussle (docs/TUSSLE-PLAN.md): its painting (or its drawn stand-in), its price and what it does in small pictures. */
import { CARDS, fxLines, cardWords, STUFF, type Kind } from '../../../shared/tussle/config';

const paintings = import.meta.glob<string>('./art/cards/*.webp', { eager: true, import: 'default', query: '?url' });
const painting = (id: string): string | undefined => paintings[`./art/cards/${id}-800.webp`] ?? paintings[`./art/cards/${id}.webp`];

const SHAPES = {
  tower: <><path d="M5 9 L12 2 L19 9 Z" fill="#e5484d" /><rect x="7" y="9" width="10" height="13" fill="#f0c987" stroke="#7a4a1c" /><rect x="10.5" y="16" width="3" height="6" fill="#7a4a1c" /></>,
  wall: <><path d="M2 22 V8 h4 v3 h4 V8 h4 v3 h4 V8 h4 v14 Z" fill="#d9694f" stroke="#7d2f1f" /><path d="M2 16 h20 M8 11 v5 M16 11 v5 M12 16 v6" stroke="#7d2f1f" /></>,
  bump: <><path d="M12 1 L14.700 7.300 L21.500 5 L18.600 11.300 L23 16 L16.400 16.300 L15 23 L11 17.700 L4.500 20.500 L6.500 14 L1 10 L7.800 9 Z" fill="#ff9a2e" stroke="#9c4a00" /></>,
  zap: <><path d="M13 1 L4 14 h6 L8 23 L20 9 h-7 Z" fill="#ffe14d" stroke="#8a6500" /></>,
  crack: <><path d="M2 22 V8 h20 v14 Z" fill="#d9694f" stroke="#7d2f1f" /><path d="M13 5 L10 12 L14 14 L10 23" fill="none" stroke="#fff" strokeWidth="2.500" /></>,
} as const;
export function Sign({ is, size = 20 }: { is: keyof typeof SHAPES; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth="1.300" strokeLinejoin="round" aria-hidden="true">{SHAPES[is]}</svg>;
}
export const Stuff = ({ kind }: { kind: Kind }) => <span className="tus-stuff" aria-hidden="true">{STUFF[kind].emoji}</span>;

/** What the card does, in signs: "🏰 +5". */
export function Does({ n, twice }: { n: number; twice?: boolean }) {
  const c = CARDS[n];
  const x = twice ? 2 : 1;
  return (
    <span className="tus-does" aria-hidden="true">
      {fxLines(c.fx).filter((l, i, all) => (l.icon !== 'gain' && l.icon !== 'take') || all.findIndex((o) => o.icon === l.icon) === i || c.id === 'magpie' || c.id === 'crate').map((l, i) => (
        <i key={i} className={`tus-do tus-do--${l.icon}`}>
          {l.icon === 'maker' || l.icon === 'gain' || l.icon === 'take' || l.icon === 'slow' ? <Stuff kind={l.kind ?? 0} /> : <Sign is={l.icon} />}
          {l.icon === 'maker' ? `+${l.n * x}⟳` : l.icon === 'slow' ? `−${l.n * x}⟳` : l.icon === 'tower' || l.icon === 'wall' || l.icon === 'gain' || l.icon === 'take' ? `+${l.n * x}` : `${l.n * x}`}
        </i>
      ))}
      {c.bonus && <i className="tus-do tus-do--bonus">＋?</i>}
    </span>
  );
}

export function CardFace({ n, twice, className = '' }: { n: number; twice?: boolean; className?: string }) {
  const c = CARDS[n];
  const art = painting(c.id);
  return (
    <span className={`tus-face tus-face--${c.kind}${c.quick ? ' tus-face--quick' : ''} ${className}`}>
      <span className="tus-face__art" style={art ? { backgroundImage: `url("${art}")` } : undefined}>{!art && <span aria-hidden="true">{c.emoji}</span>}</span>
      <span className="tus-face__cost">{c.cost}<Stuff kind={c.kind} /></span>
      {c.quick && <span className="tus-face__quick">Quick</span>}
      <b className="tus-face__name">{c.name}</b>
      <Does n={n} twice={twice} />
      {twice && <span className="tus-face__twice">×2</span>}
    </span>
  );
}
export const cardLabel = (n: number) => `${CARDS[n].name}, costs ${CARDS[n].cost} ${CARDS[n].cost === 1 ? STUFF[CARDS[n].kind].one : STUFF[CARDS[n].kind].many}. ${cardWords(CARDS[n])}`;

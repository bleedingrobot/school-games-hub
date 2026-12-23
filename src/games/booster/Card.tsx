import { palBump, palHearts, type Pal } from '../../../shared/booster/battle';
import { CARDS, cardShort, cardWords, TEAMS } from '../../../shared/booster/cards';
import { WRAPPERS } from '../../../shared/booster/config';

const art = import.meta.glob<string>('./art/cards/*.webp', { eager: true, import: 'default', query: '?url' });
/** A creature's painting, where there is one (docs/BOOSTER-ART-PLAN.md); without one its emoji shows. */
export const cardPicture = (n: number): string | undefined => art[`./art/cards/${CARDS[n].id}.webp`];
export const teamStyle = (team: number) => ({ '--k': TEAMS[team].colour, '--l': TEAMS[team].pale }) as React.CSSProperties;

export function Creature({ n, className }: { n: number; className?: string }) {
  const src = cardPicture(n);
  return <span className={`bst-pic${className ? ` ${className}` : ''}`} style={teamStyle(CARDS[n].team)} aria-hidden="true">{src ? <img src={src} alt="" draggable={false} /> : <i>{CARDS[n].emoji}</i>}</span>;
}

/** A whole card. Everything on it is sized by its font size. */
export function CardFace({ pal, joins }: { pal: Pal; joins?: boolean }) {
  const x = CARDS[pal.c];
  return (
    <span className={`bst-face bst-face--t${x.tier}`} style={teamStyle(x.team)}>
      <span className="bst-face__top"><b>{x.name}</b></span>
      <Creature n={pal.c} />
      {pal.l > 1 && <span className="bst-face__level" aria-label={`Level ${pal.l}`}>{'★'.repeat(pal.l)}</span>}
      {joins && <span className="bst-face__joins">Level up!</span>}
      <span className="bst-face__does">{cardShort(pal.c, pal.l) || 'Just bumps'}</span>
      <span className="bst-face__foot">
        <span className="bst-num bst-num--bump" aria-label={`${palBump(pal)} bump`}>{palBump(pal)}</span>
        <small>{TEAMS[x.team].emoji} {TEAMS[x.team].name}</small>
        <span className="bst-num bst-num--hearts" aria-label={`${palHearts(pal)} hearts`}>{palHearts(pal)}</span>
      </span>
    </span>
  );
}
/** A creature in a line: its picture and two numbers. */
export function PalFace({ pal }: { pal: Pal }) {
  return (
    <span className="bst-pal">
      <Creature n={pal.c} />
      {pal.l > 1 && <span className="bst-pal__level">{'★'.repeat(pal.l)}</span>}
      <span className="bst-num bst-num--bump">{palBump(pal)}</span>
      <span className="bst-num bst-num--hearts">{palHearts(pal)}</span>
    </span>
  );
}
/** What the chosen card does, in a full sentence. */
export function CardSays({ pal }: { pal: Pal }) {
  const x = CARDS[pal.c];
  return <span><b>{x.name}</b>{pal.l > 1 ? ` (level ${pal.l})` : ''}: {cardWords(pal.c, pal.l)}</span>;
}
export function Wrapper({ n, className }: { n: number; className?: string }) {
  const w = WRAPPERS[n] ?? WRAPPERS[0];
  return (
    <span className={`bst-wrap${className ? ` ${className}` : ''}`} style={{ '--a': w.a, '--b': w.b } as React.CSSProperties} aria-hidden="true">
      <span>{w.mark}</span>
    </span>
  );
}

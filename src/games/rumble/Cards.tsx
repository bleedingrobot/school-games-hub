/** Rumblewild's cards and faces: a painting when there is one, and the critter's emoji until then. */
import { CARDS, CREWS, KEYWORDS, keysOf } from '../../../shared/rumble/cards';

const pictures = import.meta.glob<string>('./art/{cards,champions}/*.webp', { eager: true, import: 'default', query: '?url' });
const lands = import.meta.glob<string>('./art/lands/*.webp', { eager: true, import: 'default', query: '?url' });
export const cardPicture = (card: number): string | undefined => pictures[`./art/cards/${CARDS[card].id}.webp`];
export const championPicture = (crew: number): string | undefined => pictures[`./art/champions/${CREWS[crew].champion.id}.webp`];
export const landPicture = (id: string, small = false): string | undefined => (small && lands[`./art/lands/${id}-800.webp`]) || lands[`./art/lands/${id}.webp`];

/** A critter, trick or champion on its own. */
export function Picture({ card, crew }: { card?: number; crew?: number }) {
  const src = card !== undefined && card >= 0 ? cardPicture(card) : championPicture(crew ?? 0);
  const emoji = card !== undefined && card >= 0 ? CARDS[card].emoji : CREWS[crew ?? 0].champion.emoji;
  return src ? <img className="rmb-pic" src={src} alt="" draggable={false} /> : <span className="rmb-pic rmb-pic--emoji" aria-hidden="true">{emoji}</span>;
}

/** Every keyword a card has, and what it does when it arrives, as lines of words. */
export function Words({ card, keys = CARDS[card].keys, full }: { card: number; keys?: number; full?: boolean }) {
  const c = CARDS[card];
  return (
    <>
      {keysOf(keys).map((k) => <span key={k} className="rmb-key"><i aria-hidden="true">{KEYWORDS[k].emoji}</i> <b>{KEYWORDS[k].name}</b>{full && <em>{KEYWORDS[k].about}</em>}</span>)}
      {c.words && <span className="rmb-words">{c.words}</span>}
      {full && !keys && !c.words && <span className="rmb-words">Plain and strong.</span>}
    </>
  );
}

const crewStyle = (crew: number | null): React.CSSProperties => ({ '--crew': crew === null ? '#c9a86a' : CREWS[crew].colour, '--crew-dark': crew === null ? '#6b4f22' : CREWS[crew].dark }) as React.CSSProperties;

/** A whole card. `small`: in a hand (no words). */
export function CardFace({ card, small, dim }: { card: number; small?: boolean; dim?: boolean }) {
  const c = CARDS[card];
  return (
    <span className={`rmb-card${small ? ' rmb-card--small' : ''}${c.kind === 'trick' ? ' rmb-card--trick' : ''}${dim ? ' rmb-card--dim' : ''}`} style={crewStyle(c.crew)}>
      <span className="rmb-card__cost">{c.cost}</span>
      <span className="rmb-card__art"><Picture card={card} /></span>
      <span className="rmb-card__name">{c.name}</span>
      {!small && <span className="rmb-card__words"><Words card={card} /></span>}
      {small && c.keys > 0 && <span className="rmb-card__keys" aria-hidden="true">{keysOf(c.keys).map((k) => KEYWORDS[k].emoji).join('')}</span>}
      {c.kind === 'critter' ? <><span className="rmb-card__power">{c.power}</span><span className="rmb-card__hearts">{c.hearts}</span></> : <span className="rmb-card__trick">Trick</span>}
    </span>
  );
}

/** What a screen reader says for a card. */
export const cardSaid = (card: number): string => {
  const c = CARDS[card];
  return `${c.name}, ${c.cost} ${c.cost === 1 ? 'spark' : 'sparks'}${c.kind === 'critter' ? `, ${c.power} power, ${c.hearts} hearts` : ', a trick'}. ${keysOf(c.keys).map((k) => KEYWORDS[k].name).join('. ')} ${c.words}`;
};

/** A rival or champion in a round frame. */
export function Face({ card, crew, size, boss }: { card?: number; crew: number; size: number; boss?: boolean }) {
  return <span className={`rmb-face${boss ? ' rmb-face--boss' : ''}`} style={{ ...crewStyle(crew), width: size, height: size, fontSize: size * 0.6 }} aria-hidden="true"><Picture card={card} crew={crew} /></span>;
}

/** Five Lands' cards, creatures and wizards on the screen: a painting where there is one, else the land's colour and an emoji. */
import { BUBBLE, CARDS, cardText, FLIES, GUARD, isCreature, KEYS, LANDS, QUICK, THROWS, WIZARDS } from '../../../shared/lands/config';
import { isLand, LAND, NAPS, READY, type CreatureView } from '../../../shared/lands/duo';

const pictures = import.meta.glob<string>('./art/{cards,lands,wizards}/*.webp', { eager: true, import: 'default', query: '?url' });
/** A wizard's painting is named after the last word of their name. */
const wizardFile = (w: number) => (WIZARDS[w].name.split(' ').pop() as string).toLowerCase();
export const landPicture = (land: number, small = false): string | undefined => (small ? pictures[`./art/lands/${LANDS[land].id}-800.webp`] : undefined) ?? pictures[`./art/lands/${LANDS[land].id}.webp`];
const cardPicture = (card: number) => (isLand(card) ? landPicture(card - LAND, true) : pictures[`./art/cards/${CARDS[card].id}.webp`]);

/** What stands in for a card with no painting yet, in the order of CARDS. */
const STAND_INS = [...'🐷🐇🐻🐿🦌🍲🧺🍯🌧🦍🎉🌳', ...'🦎🐔🦊🐐🐏🔥🎆🐒👣🐗☄🐉', ...'🐸🦦🦀🦭🐢🌊🍾🦩🫧🦄🎵🐋', ...'🐶🦔🐓🦡🦏📦🪨🐂🎺🚪🏰🗿', ...'🦋🐱🐰🦉🐴🌠🦆🐑🪄🐘🌟🫎', ...'🪨🐥'];
const cardEmoji = (card: number) => (isLand(card) ? LANDS[card - LAND].emoji : `${STAND_INS[card]}\uFE0F`);
export const cardName = (card: number) => (isLand(card) ? LANDS[card - LAND].name : CARDS[card].name);
export const landOfCard = (card: number) => (isLand(card) ? card - LAND : CARDS[card].land);
export const cardWords = (card: number) => (isLand(card) ? 'Gives you one magic every turn.' : cardText(CARDS[card]));

function Picture({ card }: { card: number }) {
  const src = cardPicture(card);
  return src ? <img src={src} alt="" draggable={false} /> : <span className="lands-pic-emoji" aria-hidden="true">{cardEmoji(card)}</span>;
}

const colours = (land: number) => ({ '--land': LANDS[land].colour, '--dark': LANDS[land].dark }) as React.CSSProperties;

/** A whole card: cost, picture, name, words (when `words`) and a creature's hit and hearts. */
export function CardFace({ card, words }: { card: number; words?: boolean }) {
  const land = isLand(card);
  const k = land ? null : CARDS[card];
  return (
    <span className={`lands-card${land ? ' lands-card--land' : ''}${words ? ' lands-card--words' : ''}`} style={colours(landOfCard(card))}>
      <Picture card={card} />
      {k ? <i className="lands-card__cost">{k.cost}</i> : <i className="lands-card__cost lands-card__cost--land" aria-hidden="true">{LANDS[card - LAND].emoji}</i>}
      {k && <i className="lands-card__own" aria-hidden="true">{LANDS[k.land].emoji.repeat(k.own)}</i>}
      <b className="lands-card__name">{cardName(card)}</b>
      {words && <span className="lands-card__words">{cardWords(card)}</span>}
      {k && isCreature(k) && <><i className="lands-hit">{k.a}</i><i className="lands-hearts">{k.h}</i></>}
    </span>
  );
}

export const cardLabel = (card: number) => {
  if (isLand(card)) return `${cardName(card)}, a land card.`;
  const k = CARDS[card];
  return `${k.name}, costs ${k.cost}, with ${k.own} from ${LANDS[k.land].name}. ${isCreature(k) ? `Hits for ${k.a}, ${k.h} ${k.h === 1 ? 'heart' : 'hearts'}. ` : 'A spell. '}${cardText(k)}`;
};

const MARKS = [[GUARD, '🛡️'], [FLIES, '🪽'], [THROWS, '🎯'], [QUICK, '⚡']] as const;
/** A creature on the table. */
export function CreatureFace({ it }: { it: CreatureView }) {
  const [, card, hit, hearts, most, flags] = it;
  const k = CARDS[card];
  return (
    <span className={`lands-beast${flags & GUARD ? ' lands-beast--guard' : ''}${flags & BUBBLE ? ' lands-beast--bubble' : ''}${flags & NAPS ? ' lands-beast--naps' : ''}`} style={colours(k.land)}>
      <Picture card={card} />
      <span className="lands-beast__marks" aria-hidden="true">{MARKS.filter(([bit]) => flags & bit && !(bit === QUICK && !(flags & READY))).map(([, e]) => e).join('')}</span>
      <i className={`lands-hit${hit > (k.a ?? 0) ? ' lands-up' : ''}`}>{hit}</i>
      <i className={`lands-hearts${hearts < most ? ' lands-down' : most > (k.h ?? 0) ? ' lands-up' : ''}`}>{hearts}</i>
      {!!(flags & NAPS) && <span className="lands-beast__nap" aria-hidden="true">💤</span>}
    </span>
  );
}
export const creatureLabel = (it: CreatureView) => {
  const [, card, hit, hearts, , flags] = it;
  const keys = KEYS.filter((x) => flags & x.bit).map((x) => x.name.toLowerCase());
  return `${CARDS[card].name}. Hits for ${hit}, ${hearts} ${hearts === 1 ? 'heart' : 'hearts'}${keys.length ? `. ${keys.join(', ')}` : ''}${flags & NAPS ? '. Having a nap' : ''}`;
};

/** A wizard in a round window; `lands` colours it for a pupil. */
export function Face({ wizard, lands, size }: { wizard?: number; lands?: readonly number[]; size?: number }) {
  const land = wizard === undefined ? (lands?.[0] ?? 0) : WIZARDS[wizard].land;
  const src = wizard === undefined ? undefined : pictures[`./art/wizards/${wizardFile(wizard)}.webp`];
  return (
    <span className="lands-face" style={{ ...colours(land), ...(size ? { width: size, height: size, fontSize: size * 0.56 } : {}) }} aria-hidden="true">
      {src ? <img src={src} alt="" draggable={false} /> : wizard === undefined ? '🧙' : WIZARDS[wizard].emoji}
    </span>
  );
}

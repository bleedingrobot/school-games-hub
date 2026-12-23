/** Cuttle Cove's cards (docs/CUTTLE-PLAN.md): an ordinary pack with a sea creature on each rank, card backs, and the rivals' faces. */
import { BACKS, RANKS, rankOf, RIVALS, SEAS, suitOf, SUITS } from '../../../shared/cuttle/config';

const ranks = import.meta.glob<string>('./art/ranks/*.webp', { eager: true, import: 'default', query: '?url' });
const faces = import.meta.glob<string>('./art/rivals/*.webp', { eager: true, import: 'default', query: '?url' });
const seas = import.meta.glob<string>('./art/seas/*.webp', { eager: true, import: 'default', query: '?url' });
/** File names of the rivals' portraits, in order (docs/cuttle-art/config.json). */
const PORTRAITS = ['pippa', 'clicky', 'otto', 'puff', 'gulpy', 'turbo', 'splash', 'lobster', 'finn', 'coco', 'stretch', 'professor', 'polly', 'barnaby', 'jelly', 'snapper', 'penny', 'bruno', 'hoot', 'bigblue', 'lumi', 'sharky', 'nessie', 'inkwell'];
export const seaPicture = (sea: number, small = false): string | undefined =>
  (small ? seas[`./art/seas/${SEAS[sea].id}-800.webp`] : undefined) ?? seas[`./art/seas/${SEAS[sea].id}.webp`];

/** `power`: show what the card is called when its power is on. */
export function CardFace({ c, power = false }: { c: number; power?: boolean }) {
  const rank = RANKS[rankOf(c)];
  const suit = SUITS[suitOf(c)];
  const art = ranks[`./art/ranks/${rank.id}.webp`];
  return (
    <span className={`cuttle-face cuttle-face--${suit.id}`} aria-hidden="true">
      <span className="cuttle-face__pic" style={art ? { backgroundImage: `url("${art}")` } : undefined}>{!art && rank.emoji}</span>
      <span className="cuttle-face__corner"><b>{rank.sign}</b><i>{suit.sign}</i></span>
      <span className="cuttle-face__suit">{suit.sign}</span>
      {power && rank.power && <span className="cuttle-face__power">{rank.power}</span>}
    </span>
  );
}

export function CardBack({ back }: { back: number }) {
  const b = BACKS[back] ?? BACKS[0];
  return <span className="cuttle-back" style={{ '--a': b.a, '--b': b.b } as React.CSSProperties} aria-hidden="true"><span>{b.emoji}</span></span>;
}

const DISCS = ['#ffd98a', '#9fe3ee', '#ffb3a3', '#b8ea9e'];
/** A rival in a round window (gold for the last of each sea), or an emoji for anybody else. */
export function Face({ rival, emoji, size = 64 }: { rival?: number; emoji?: string; size?: number }) {
  const art = rival === undefined ? undefined : faces[`./art/rivals/${PORTRAITS[rival]}.webp`];
  return (
    <span className={`cuttle-who${rival !== undefined && rival % 4 === 3 ? ' cuttle-who--boss' : ''}`} style={{ width: size, height: size, fontSize: size * 0.58, background: DISCS[(rival ?? 1) % 4] }} aria-hidden="true">
      {art ? <img src={art} alt="" draggable={false} /> : <span className="cuttle-who__is">{rival === undefined ? emoji : RIVALS[rival].emoji}</span>}
    </span>
  );
}

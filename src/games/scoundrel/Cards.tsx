/** Dungeon Scoundrel's pictures (docs/SCOUNDREL-ART-PLAN.md; an emoji stands in for any not painted) and its cards. */
import { SPECIALS, WEAPON_USES, monsterOf, potionOf, weaponOf } from '../../../shared/scoundrel/config';
import { bossOf, potionsARoom, preview, sum, type Card, type State } from '../../../shared/scoundrel/rules';

const pictures = import.meta.glob<string>('./art/*/*.webp', { eager: true, import: 'default', query: '?url' });
export const picture = (folder: string, id: string): string | undefined => pictures[`./art/${folder}/${id}.webp`];
/** A wide picture, the small copy if there is one. */
export const scene = (folder: string, id: string) => picture(folder, `${id}-800`) ?? picture(folder, id);

export function Pic({ folder, id, emoji, className }: { folder: string; id: string; emoji: string; className?: string }) {
  const src = picture(folder, id);
  return <span className={`scn-pic${className ? ` ${className}` : ''}`} aria-hidden="true">{src ? <img src={src} alt="" draggable={false} /> : <span>{emoji}</span>}</span>;
}

interface Look { name: string; id: string; emoji: string; folder?: string; tone: string }
export function lookOf(s: State, c: Card): Look {
  if (c.kind === 'boss') { const { boss } = bossOf(s); return { name: boss.name, id: boss.id, emoji: boss.emoji, folder: 'bosses', tone: 'boss' }; }
  if (c.kind === 'monster') { const m = monsterOf(c.base ?? c.v); return { ...m, id: `monster-${m.id}`, tone: 'monster' }; }
  if (c.kind === 'weapon') { const w = weaponOf(c.v); return { ...w, id: `weapon-${w.id}`, tone: 'weapon' }; }
  if (c.kind === 'potion') { const p = potionOf(c.v); return { ...p, id: `potion-${p.id}`, tone: 'potion' }; }
  const x = SPECIALS[c.v];
  return { ...x, id: `special-${x.id}`, tone: 'special' };
}

/** What using this card would do now, in a few words. */
export function outcomeOf(s: State, c: Card): { words: string; good: boolean | null } {
  if (c.kind === 'boss') return s.weapon ? { words: `Hit for ${preview(s, c).attack}`, good: true } : { words: 'Needs a weapon', good: null };
  if (c.kind === 'monster') { const { hurt } = preview(s, c); return hurt ? { words: `−${hurt} ❤️`, good: false } : { words: 'Free bop!', good: true }; }
  if (c.kind === 'weapon') return { words: `${WEAPON_USES + sum(s, 'uses')} bops`, good: null };
  if (c.kind === 'potion') {
    if (s.drunk >= potionsARoom(s)) return { words: 'You’re full', good: null };
    const n = Math.min(s.most - s.hearts, c.v + sum(s, 'potion'));
    return n ? { words: `+${n} ❤️`, good: true } : { words: 'Hearts are full', good: null };
  }
  return { words: SPECIALS[c.v].about, good: null };
}

export function CardFace({ s, card }: { s: State; card: Card }) {
  const look = lookOf(s, card);
  const out = outcomeOf(s, card);
  return (
    <span className={`scn-card scn-card--${look.tone}`}>
      <Pic folder={look.folder ?? 'cards'} id={look.id} emoji={look.emoji} />
      {card.kind !== 'special' && <b className="scn-card__n">{card.v}</b>}
      <span className="scn-card__words">
        <strong>{look.name}</strong>
        <em className={out.good === null ? undefined : out.good ? 'good' : 'bad'}>{out.words}</em>
      </span>
    </span>
  );
}
/** A card, for a screen reader. */
export const cardLabel = (s: State, c: Card) => `${lookOf(s, c).name}${c.kind === 'special' ? '' : ` ${c.v}`}. ${outcomeOf(s, c).words.replace('−', 'Costs ').replace('❤️', 'hearts')}`;

/** A crop's painting (the same one that grows in the field), or an emoji for goods and anything not painted yet. */
import { PRODUCTS } from '../../../shared/hollow/config';
import { paintUrl } from './ground';

const ITEM_EMOJI: Record<string, string> = {
  coins: '🪙', wheat: '🌾', carrot: '🥕', corn: '🌽', tomato: '🍅', strawberry: '🍓', potato: '🥔', sunflower: '🌻', pumpkin: '🎃',
  blueberry: '🫐', cabbage: '🥬', watermelon: '🍉', rose: '🌹', lavender: '💐', pineapple: '🍍', grape: '🍇', kumara: '🍠',
  kiwifruit: '🥝', cocoa: '🌰', vanilla: '🌼', starfruit: '🌟',
  ...Object.fromEntries(PRODUCTS.map((p) => [p.id, p.emoji])),
};

/** Emoji for the crops that have a clear one; the rest show their painting. */
const PAINTED_ONLY = new Set(['lavender', 'cocoa', 'vanilla', 'starfruit', 'kumara']);

export function ItemPic({ id }: { id: string }) {
  const url = PAINTED_ONLY.has(id) ? paintUrl(`crops/${id}-3`) : undefined;
  return url
    ? <img className="hh-pic" src={url} alt="" aria-hidden="true" />
    : <span aria-hidden="true">{ITEM_EMOJI[id] ?? '📦'}</span>;
}

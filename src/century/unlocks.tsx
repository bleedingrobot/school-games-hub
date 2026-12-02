/**
 * Ladder-only looks in other games (shared/century/unlocks.ts). A game calls useCenturyDays() once, then hasUnlock(id,
 * days) to show the look, and puts <CenturyLock> on the card of one it hasn't opened yet. Days load once a page load.
 */
import { useEffect, useState } from 'react';
import { centuryUnlock, lockWords, type CenturyUnlock } from '../../shared/century/unlocks';
import { fetchCenturyDays } from '../data/century';
import './unlocks.css';

let loading: Promise<number> | null = null;

/** Forget the loaded days (tests, or after a daily 100). */
export function resetCenturyDays() {
  loading = null;
}

/** The pupil's daily 100s, or null while loading. Teachers and failures read 0. */
export function useCenturyDays(): number | null {
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    let live = true;
    loading ??= fetchCenturyDays().catch(() => 0);
    void loading.then((n) => live && setDays(n));
    return () => {
      live = false;
    };
  }, []);
  return days;
}

// Each look's painted picture, for a preview on its locked card (docs/century-looks-art/config.json).
const PICS = import.meta.glob<string>('../games/**/century-*.webp', { eager: true, query: '?url', import: 'default' });
const PIC_OF: Record<string, string> = {
  'monsters-rungo': 'century-rungo-small',
  'monsters-rungo-gold': 'century-rungo-gold-small',
  'diamond-ladder-rope': 'century-ladder-rope',
  'diamond-party-hat': 'century-party-hat',
  'potion-lantern': 'century-lantern',
  'potion-tower': 'century-tower-800',
  'toonflap-trail': 'century-trail',
  'toonflap-lark': 'century-lark-glide',
  'neonjump-abacus': 'century-abacus',
  'card101-back': 'century-100',
  'isles-lookout': 'century-lookout',
  'trader-comet': 'century-comet',
  'dragon-rung-knight': 'century-rung-knight',
  'clan-banner': 'century-banner',
  'archery-bow': 'century-bow',
  'goblin-golden-rung': 'century-golden-rung-stand',
  'marble-hundred': 'century-hundred',
  'iron-stripe': 'century-stripe',
  'circuit-rung-racer': 'century-rung-racer-small',
  'mine-lamp': 'century-lamp',
  'bonkers-sticker': 'century-sticker',
};

/** A look's painted picture, if it has one. */
export function centuryPicture(id: string): string | undefined {
  const file = PIC_OF[id];
  if (!file) return undefined;
  return Object.entries(PICS).find(([path]) => path.endsWith(`/${file}.webp`))?.[1];
}

/**
 * The "Century Club reward" line on a locked look's card: a small picture of the look, what it is, and how to open it.
 * It opens the Century Club page (the hub runs on a hash address, #/century: a plain "/century" link went to a broken GitHub page).
 */
export function CenturyLock({ unlock }: { unlock: CenturyUnlock | string }) {
  const u = typeof unlock === 'string' ? centuryUnlock(unlock) : unlock;
  if (!u) return null;
  const pic = centuryPicture(u.id);
  return (
    <a className="century-lock" href="#/century" title={`${u.name}: ${u.what}. Looks only, it doesn't change the game.`}>
      {pic ? <img className="century-lock__pic" src={pic} alt="" width={28} height={28} loading="lazy" /> : <span aria-hidden="true">🔒</span>}
      <span>
        <strong>{u.name}</strong> ({u.what}). {lockWords(u)}
      </span>
    </a>
  );
}

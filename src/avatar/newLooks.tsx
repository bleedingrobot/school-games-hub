/**
 * Telling a pupil there is something new for their avatar: a line on the "New achievement!" and "New trophy!" moments when one
 * unlocked a piece, and a "New" tag on the top bar's avatar until the big avatar update (24 Dec 2026) has been opened once.
 */
import { useEffect, useState, useSyncExternalStore } from 'react';
import { avatarItem, type AvatarItem } from '../../shared/avatar/items';
import { fetchMyAvatarItems } from '../data/avatarItems';
import { AvatarImage } from './AvatarImage';
import { DEFAULT_AVATAR } from './avatarParts';
import './newLooks.css';

const OPENED = 'avatar-update-opened';
const listeners = new Set<() => void>();

const opened = () => {
  try {
    return localStorage.getItem(OPENED) === '1';
  } catch {
    return true;
  }
};

/** The avatar maker was opened on this device: the "New" tag goes. */
export function markLooksOpened() {
  try {
    localStorage.setItem(OPENED, '1');
  } catch {
    // Private browsing: the tag isn't shown there anyway.
  }
  listeners.forEach((l) => l());
}

export function useNewLooksTag(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => !opened(),
    () => false,
  );
}

/** "3 new pieces for your avatar": asked for once, when a moment shows. Nothing when there are none. */
export function UnlockedLooks({ onTry }: { onTry: () => void }) {
  const [items, setItems] = useState<AvatarItem[]>([]);
  useEffect(() => {
    let live = true;
    void fetchMyAvatarItems().then((mine) => {
      if (live && mine) setItems(mine.fresh.map((key) => avatarItem(key.split(':')[0], key.split(':')[1])).filter((i) => i !== undefined));
    });
    return () => {
      live = false;
    };
  }, []);
  if (items.length === 0) return null;
  return (
    <div className="unlocked-looks">
      <p>
        🎁 Unlocked for your avatar: <strong>{items[0].name}</strong>
        {items.length > 1 && ` and ${items.length - 1} more`}
      </p>
      <div className="unlocked-looks__row">
        {items.slice(0, 4).map((i) => (
          <AvatarImage key={`${i.part}:${i.id}`} avatar={{ ...DEFAULT_AVATAR, [i.part]: i.id }} size={52} label={i.name} />
        ))}
        <button type="button" className="unlocked-looks__try" onClick={onTry}>
          Try it on
        </button>
      </div>
    </div>
  );
}

/** Picks the bait for the next trip: Pipi bait plus any baits and lures owned. The last pick is remembered on this device. */
import { BAIT_IDS, BAITS } from '../../../shared/reel/extras';
import type { BaitId } from '../../../shared/reel/fish';
import type { GearId, GearState } from '../../../shared/reel/gear';

const KEY = 'reel-bait';

export const ownedBaits = (gear: GearState): BaitId[] => BAIT_IDS.filter((b) => b === 'plain' || gear[b as GearId] > 0);

export function savedBait(gear: GearState): BaitId {
  try {
    const v = localStorage.getItem(KEY);
    const found = ownedBaits(gear).find((b) => b === v);
    if (found) return found;
  } catch {
    /* no storage */
  }
  return 'plain';
}

export function rememberBait(b: BaitId): void {
  try {
    localStorage.setItem(KEY, b);
  } catch {
    /* no storage */
  }
}

export function BaitPicker({ gear, value, onPick, disabled }: { gear: GearState; value: BaitId; onPick: (b: BaitId) => void; disabled?: boolean }) {
  const list = ownedBaits(gear);
  return (
    <div className="rb-baits" role="group" aria-label="Bait for this trip">
      {list.map((b) => (
        <button key={b} type="button" className="rb-baitbtn" aria-pressed={value === b} disabled={disabled} onClick={() => onPick(b)} title={BAITS[b].what}>
          <strong>{BAITS[b].name}</strong>
          <small>{BAITS[b].what}</small>
        </button>
      ))}
    </div>
  );
}

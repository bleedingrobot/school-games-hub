/**
 * Real pictures of New Zealand coins and notes for money question pictures (James, 4 Dec 2026: "actual pictures of the
 * currency"), from the Reserve Bank of New Zealand (sources in ./real/SOURCES.md). Its rules for currency images
 * (rbnz.govt.nz, "How you may use images of currency"): whole, one side only, unchanged, 72 dpi or lower, shown under
 * 75% of real size, Reserve Bank named as the source. So the files are small, nothing is drawn over them, the picture
 * sizes them under 75%, and it says "Images: Reserve Bank of New Zealand". A coin or note without a file is drawn plainly.
 */
import type { Cash } from '../../../shared/maths/pictures/types';

const FILES = import.meta.glob('./real/*.{webp,png}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

const NAME: Record<Cash, string> = {
  '10c': 'coin-10c', '20c': 'coin-20c', '50c': 'coin-50c', '$1': 'coin-1', '$2': 'coin-2',
  '$5': 'note-5', '$10': 'note-10', '$20': 'note-20', '$50': 'note-50', '$100': 'note-100',
};

export const moneyArt = (cash: Cash): string | undefined => FILES[`./real/${NAME[cash]}.webp`] ?? FILES[`./real/${NAME[cash]}.png`];

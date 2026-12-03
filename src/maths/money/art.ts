/**
 * The painted New Zealand coins and notes for money question pictures (James, 4 Dec 2026: "actual images for the
 * currency"). Painted with ComfyUI as clearly stylised storybook art (no portraits, no real designs or wording), so they
 * aren't copies of the real money; the value is written over each one in the picture so it is always crisp.
 * A coin or note without a painting is drawn plainly in its colour instead.
 */
import type { Cash } from '../../../shared/maths/pictures/types';

const FILES = import.meta.glob('./paint/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

const NAME: Record<Cash, string> = {
  '10c': 'coin-10c', '20c': 'coin-20c', '50c': 'coin-50c', '$1': 'coin-1', '$2': 'coin-2',
  '$5': 'note-5', '$10': 'note-10', '$20': 'note-20', '$50': 'note-50', '$100': 'note-100',
};

export const moneyArt = (cash: Cash): string | undefined => FILES[`./paint/${NAME[cash]}.webp`];

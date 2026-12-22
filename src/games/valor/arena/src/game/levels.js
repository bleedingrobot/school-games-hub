import { XP_BASE, XP_PER_LEVEL } from '../data/progression.js';

export const xpToNext = (level) => XP_BASE + XP_PER_LEVEL * (level - 1);

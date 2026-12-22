import type { CharacterId } from './characters';
import type { ThemeId } from './levels/types';

export type BrawlDifficulty = 'easy' | 'normal' | 'hard';
export type BrawlRules = 'stock' | 'timed';
export interface BrawlOptions {
  arena: ThemeId;
  difficulty: BrawlDifficulty;
  player: CharacterId;
  cpu: CharacterId;
  rules?: BrawlRules;
}
export type BrawlPreset = Required<BrawlOptions>;
export interface BrawlRecord { wins: number; losses: number; streak: number; bestStreak: number; knockouts: number }
export const emptyBrawlRecord = (): BrawlRecord => ({ wins: 0, losses: 0, streak: 0, bestStreak: 0, knockouts: 0 });
export const MATCH_LENGTH = { stock: 180000, timed: 90000 };
export const ARENA_NAMES: Record<ThemeId, string> = { forest: 'Treetop Court', factory: 'Copper Corner', storm: 'Thunder Deck' };
export const ARENA_PLATFORMS: Record<ThemeId, [center: number, lift: number, width: number][]> = {
  forest: [[0.5, 0, 0.78], [0.28, 72, 0.23], [0.72, 72, 0.23], [0.5, 140, 0.22]],
  factory: [[0.5, 0, 0.72], [0.19, 48, 0.17], [0.81, 48, 0.17], [0.5, 98, 0.32]],
  storm: [[0.5, 0, 0.68], [0.28, 62, 0.21], [0.72, 96, 0.21]],
};

export const FIGHT_STYLES = {
  pip: { move: 'Tail sweep', color: 0xffc863,
    damage: 10, weight: 1, cooldown: 450, reach: 39, radius: 52, activeMs: 125, frames: [20, 8, 11, 16] },
  fenn: { move: 'Express lunge', color: 0xff956b,
    damage: 8, weight: 0.92, cooldown: 360, reach: 31, radius: 42, activeMs: 95, frames: [21, 9, 12, 13] },
  mallow: { move: 'Parcel slam', color: 0x9fb7ff,
    damage: 13, weight: 1.18, cooldown: 570, reach: 32, radius: 52, activeMs: 145, frames: [22, 23, 24, 25] },
  clover: { move: 'Vault kick', color: 0xa8e6a5,
    damage: 9, weight: 0.96, cooldown: 420, reach: 36, radius: 45, activeMs: 115, frames: [21, 14, 15, 17] },
  reed: { move: 'Skipping kick', color: 0x9ce69e,
    damage: 8, weight: 0.98, cooldown: 460, reach: 45, radius: 35, activeMs: 135, frames: [22, 23, 24, 25] },
} as const satisfies Record<CharacterId, { move: string; color: number;
  damage: number; weight: number; cooldown: number; reach: number; radius: number; activeMs: number; frames: readonly number[] }>;

/** Frame indices match the wind-up, two contact poses and recovery in each courier sheet. */
export function attackPose(id: CharacterId, progress: number): number {
  return FIGHT_STYLES[id].frames[progress < 0 ? 0 : progress < 0.48 ? 1 : progress < 1 ? 2 : 3];
}

export function swipeFrame(id: CharacterId, aim: number, progress: number) {
  const key = aim !== 0 || id === 'clover' ? 'slash-upward' : id === 'fenn' || id === 'reed' ? 'slash-horizontal' : 'slash-circular';
  const count = key === 'slash-circular' ? 6 : 5;
  return { key, frame: Math.min(count - 1, Math.max(0, Math.floor(progress * count))) };
}

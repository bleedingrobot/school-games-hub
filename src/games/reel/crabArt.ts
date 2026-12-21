/** Where a hat sits on each painted crab: the middle of the hat's brim and the hat's width, as shares of the crab's picture. */
import type { FishId } from '../../../shared/reel/fish';
import type { HatId } from '../../../shared/reel/team';

export const HAT_SPOT: Partial<Record<FishId, [x: number, y: number, w: number]>> = {
  hermit: [0.72, 0.16, 0.36], paddlecrab: [0.5, 0.36, 0.3], purplecrab: [0.5, 0.26, 0.34], hairycrab: [0.5, 0.25, 0.34], halfcrab: [0.5, 0.36, 0.32],
  spidercrab: [0.53, 0.24, 0.26], mudcrab: [0.5, 0.12, 0.34], redcrab: [0.47, 0.24, 0.34], pumpkincrab: [0.54, 0.22, 0.42],
};
export const hatSpot = (id: FishId): [number, number, number] => HAT_SPOT[id] ?? [0.5, 0.2, 0.34];

/** Shown until (or if) the painting is missing. */
export const HAT_EMOJI: Record<HatId, string> = {
  party: '🥳', beanie: '🧶', cap: '🧢', pirate: '🏴‍☠️', wizard: '🧙', sunhat: '👒', flower: '🌺', feather: '🪶', captain: '⚓', crown: '👑',
};
export const hatArt = (hat: HatId | ''): string => `hat-${hat}`;

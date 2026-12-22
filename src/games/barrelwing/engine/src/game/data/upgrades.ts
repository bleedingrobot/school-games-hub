export const UPGRADES = {
  vitality: { label: 'More hearts', description: 'One more heart', tex: 'heart_gold' },
  reserves: { label: 'More lives', description: 'Start with one more life', tex: 'wing' },
  dash: { label: 'Faster dash', description: 'Your dash is ready sooner', tex: 'power_swift' },
  duration: { label: 'Longer powers', description: 'Powers last longer', tex: 'power_triple' },
  rhythm: { label: 'Acorn rhythm', description: 'More time to keep a combo going', tex: 'paw' },
} as const;

export type UpgradeKind = keyof typeof UPGRADES;
export type Upgrades = Record<UpgradeKind, number>;
/** Sky shards for each level of an upgrade. */
export const UPGRADE_COSTS = [4, 8, 14] as const;
export const emptyUpgrades = (): Upgrades => ({ vitality: 0, reserves: 0, dash: 0, duration: 0, rhythm: 0 });

export function upgradeStats(u: Upgrades) {
  return {
    comboWindowMs: 1500 + u.rhythm * 400,
    maxHearts: 3 + u.vitality,
    startingLives: 3 + u.reserves,
    dashCooldown: 1 - u.dash * 0.15,
    powerDuration: 1 + u.duration * 0.25,
  };
}

/** Wind trails: the colour of your flaps and dashes. The first is free. */
export const TRAILS = {
  breeze: { label: 'Breeze', cost: 0, tints: [0xdff8ff, 0xa8f0ff] },
  sunny: { label: 'Sunny', cost: 6, tints: [0xffe27a, 0xffb23c] },
  mint: { label: 'Mint', cost: 6, tints: [0xa8ffcf, 0x4edac5] },
  berry: { label: 'Berry', cost: 8, tints: [0xffa3d1, 0xff5fa2] },
  grape: { label: 'Grape', cost: 8, tints: [0xcbb0ff, 0x8f6bff] },
  ember: { label: 'Ember', cost: 10, tints: [0xffb08a, 0xff5a36] },
  rainbow: { label: 'Rainbow', cost: 15, tints: [0xff6b6b, 0xffc65c, 0x7ef08a, 0x6bc8ff, 0xc08bff] },
} as const;
export type TrailId = keyof typeof TRAILS;

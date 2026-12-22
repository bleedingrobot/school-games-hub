import type { PowerKind } from './levels/types';

export interface PowerMeta {
  label: string;
  tex: string;
  color: number;
  hex: string;
  durationMs: number;
  blurb: string;
}

export const POWER_META: Record<PowerKind, PowerMeta> = {
  stormcoat: { label: 'Storm coat', tex: 'power_stormcoat', color: 0x80dfba, hex: '#a1ffdc', durationMs: 6000, blurb: 'steam and lightning can’t hurt you' },
  priority: { label: 'Gold paw', tex: 'ui_paw', color: 0xf5bf68, hex: '#ffda95', durationMs: 10000, blurb: 'double acorn points' },
  nova: { label: 'Acorn boom', tex: 'power_nova', color: 0xffdf78, hex: '#ffe9a0', durationMs: 0, blurb: 'clears everything near you' },
  life: { label: 'Extra life', tex: 'ui_heart_gold', color: 0xffd65a, hex: '#ffe08a', durationMs: 0, blurb: 'one more life and full hearts' },
  shield: {
    label: 'Shield', tex: 'power_shield', color: 0x59a8e8, hex: '#8fd0ff',
    durationMs: 0, blurb: 'stops one hit',
  },
  swift: {
    label: 'Speedy boots', tex: 'power_swift', color: 0xffd65a, hex: '#ffe08a',
    durationMs: 12000, blurb: 'run faster',
  },
  magnet: {
    label: 'Magnet', tex: 'power_magnet', color: 0xe4546a, hex: '#ff9aa8',
    durationMs: 12000, blurb: 'acorns fly to you',
  },
  triple: {
    label: 'Extra flap', tex: 'power_triple', color: 0x78f0ff, hex: '#9ff5ff',
    durationMs: 15000, blurb: 'three flaps in the air',
  },
  heart: {
    label: 'Heart', tex: 'ui_heart', color: 0xe4546a, hex: '#ff9aa8',
    durationMs: 0, blurb: 'one heart back',
  },
};

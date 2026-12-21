/** Games Hub: the kaiju's colours. The first is the original's own green and is free; each other needs one right
 *  maths answer the first time it's picked (the hub asks; shared/kaiju/config.ts COLOURS_TO_UNLOCK). */
export interface KaijuColour {
  name: string;
  skin: number;
  dark: number;
  belly: number;
  glow: number;
  /** The swatch on the title screen. */
  swatch: string;
}

export const KAIJU_COLOURS: readonly KaijuColour[] = [
  { name: 'Swamp green', skin: 0x55604f, dark: 0x3a4038, belly: 0x8f7458, glow: 0xff5a1a, swatch: '#55604f' },
  { name: 'Ocean blue', skin: 0x3d6f9e, dark: 0x274a6b, belly: 0x9fc4d8, glow: 0x3ad0ff, swatch: '#3d6f9e' },
  { name: 'Lava red', skin: 0x9c3b2c, dark: 0x5e231b, belly: 0xd9a066, glow: 0xffc21a, swatch: '#9c3b2c' },
  { name: 'Royal purple', skin: 0x6c4a9e, dark: 0x432d63, belly: 0xc6a8e0, glow: 0xff4fd8, swatch: '#6c4a9e' },
  { name: 'Golden', skin: 0xc19a2e, dark: 0x7d6218, belly: 0xf1dc9a, glow: 0xffffff, swatch: '#c19a2e' },
  { name: 'Ice white', skin: 0xc9d6de, dark: 0x8797a3, belly: 0xeef4f7, glow: 0x6fd8ff, swatch: '#c9d6de' },
  { name: 'Shadow black', skin: 0x2b2b33, dark: 0x16161b, belly: 0x55505e, glow: 0x7cff4f, swatch: '#2b2b33' },
];

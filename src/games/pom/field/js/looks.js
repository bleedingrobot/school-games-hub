/** How each of the five places looks: its light, sky, ground and leaves. world.js builds the same kind of country out of each. */
const JUNGLE = {
  id: 'jungle', leaf: (h, s, l) => [h - 6, s * 1.25, l * 1.3 + 3], fog: 0x9cc7a8, haze: 0.0042, sky: 0xf0ffe4, earth: 0x5c7a42, fill: 2.1, sun: 0xffe2a8, bright: 3.1, from: [-0.55, 0.72, -0.5],
  top: 0x59a9c9, glow: 0xffe0a0, mist: 0xd9f0dd, spark: 0xfff08a, spark2: 0xffd27a, far: [0x4f8a5c, 0x7fb48c], deep: 0x1f6f78, shallow: 0x4fae9c, sheen: 0xc8ecdf,
  ground: { mossA: 0x4f7f34, mossB: 0x66953a, olive: 0x86974a, dirt: 0x7d6440, clear: 0x86b04a, clear2: 0x9db655, trampled: 0x8a6c46, mud: 0x6a5439, bed: 0x3a5a50, under: 0x35563a, rock: 0x7b7260, den: 0x9a7d54, litter: 0x7c7844 },
};
export const LOOKS = [
  JUNGLE,
  {
    ...JUNGLE, id: 'autumn', fog: 0xf0c890, sky: 0xffeccc, earth: 0x8a5a34, sun: 0xffc27a, bright: 3.2, from: [-0.7, 0.55, -0.4], top: 0x8cb8d8, glow: 0xffb45a, mist: 0xffe6c2,
    spark: 0xffc45a, spark2: 0xff8a3a, far: [0xb8703a, 0xd99c5c], deep: 0x2a5f7a, shallow: 0x5a9aa8, sheen: 0xffe2ba, warm: 0xffd890, cool: 0xffb0a0, leafTint: 0xffe2b0, leafKeep: 0.15,
    leaf: (h, s, l) => [h < 100 ? 12 + (h - 70) * 1.05 : 4 + (h - 100) * 0.9, 82, l * 1.35 + 10],
    ground: { mossA: 0xa5713a, mossB: 0xb98a42, olive: 0xc99a48, dirt: 0x8a5a34, clear: 0xb9a04e, clear2: 0xcfae58, trampled: 0x94683e, mud: 0x6e4c30, bed: 0x3f5a5a, under: 0x7a4a2a, rock: 0x857260, den: 0xa8784a, litter: 0xc46a30 },
  },
  {
    ...JUNGLE, id: 'blossom', fog: 0xf6d3e2, sky: 0xfff2fa, earth: 0x7f9a5a, fill: 2.3, sun: 0xfff0d8, bright: 2.9, from: [-0.45, 0.8, -0.4], top: 0x82c4ee, glow: 0xffe4ee, mist: 0xffeef6,
    spark: 0xffd2e6, spark2: 0xffffff, far: [0xd58fb2, 0xecb8cf], deep: 0x2f7fa8, shallow: 0x7ccbd6, sheen: 0xffe9f4, warm: 0xffe4ee, cool: 0xffd0e4, leafTint: 0xffffff, leafKeep: 0,
    leaf: (h, s, l) => [332 + (h - 100) * 0.3, 88, l * 0.8 + 56],
    ground: { mossA: 0x74a24a, mossB: 0x8ab856, olive: 0xa3c268, dirt: 0xa88a66, clear: 0x9cc85e, clear2: 0xb4d472, trampled: 0xb08e68, mud: 0x8a6e52, bed: 0x4f7f80, under: 0x6a9a58, rock: 0x9a8f8a, den: 0xc09a70, litter: 0xecb4ce },
  },
  {
    ...JUNGLE, id: 'snow', fog: 0xd6e8f6, haze: 0.0046, sky: 0xffffff, earth: 0x9ab0c8, fill: 2.5, sun: 0xfff2e0, bright: 3.2, from: [-0.6, 0.6, -0.5], top: 0x7db4e4, glow: 0xffe6c8, mist: 0xffffff,
    spark: 0xffffff, spark2: 0xd8f0ff, far: [0x88a8c4, 0xb4cce0], deep: 0x2d6f9c, shallow: 0x84c4de, sheen: 0xffffff, road: '#b99b80', warm: 0xffffff, cool: 0xd0e6f4, leafTint: 0xffffff, leafKeep: 0,
    leaf: (h, s, l) => (l > 20 ? [205, 40, l * 0.3 + 86] : [178, 34, l + 34]),
    ground: { mossA: 0xe2edf6, mossB: 0xf2f8fc, olive: 0xd8e6f0, dirt: 0xb8c0c8, clear: 0xf4f9fd, clear2: 0xe8f2fa, trampled: 0xc4b8a8, mud: 0x9aa4ac, bed: 0x5a7f94, under: 0xb8ccdc, rock: 0x98a2ac, den: 0xc8b494, litter: 0xdce8f0 },
  },
  {
    ...JUNGLE, id: 'moon', fog: 0x3c3f78, haze: 0.0044, sky: 0xaab4ff, earth: 0x2f3a66, fill: 1.9, sun: 0xc8d4ff, bright: 2.3, from: [-0.5, 0.7, -0.5], top: 0x1c1b4a, glow: 0x9a86ff, mist: 0x9aa4ea,
    spark: 0x9affc8, spark2: 0xc49aff, far: [0x2c2d62, 0x4a4a8c], deep: 0x1c2f72, shallow: 0x4678c4, sheen: 0xc4d0ff, road: '#a08fa8', warm: 0xd8c8ff, cool: 0xa8d8ff, leafTint: 0xe0e4ff, leafKeep: 0.15,
    leaf: (h, s, l) => [h < 100 ? 258 - (100 - h) : 178 + (h - 100) * 0.5, 44, l * 1.15 + 8],
    ground: { mossA: 0x3f5a78, mossB: 0x4a6f84, olive: 0x5a7a8c, dirt: 0x5c5474, clear: 0x5a8890, clear2: 0x6c9a9c, trampled: 0x746884, mud: 0x4a4668, bed: 0x2a3a66, under: 0x34406c, rock: 0x6c6a90, den: 0x8a7a90, litter: 0x584a80 },
  },
];

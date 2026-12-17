// Games Hub: 15 more lands (docs/CINDERWATCH-PLAN.md, "More lands"), each a copy of one of the five original biomes with its
// own colours, light, weather, monsters, trees and a renamed, recoloured boss. `base` names the original biome whose ground
// dressing and special effects it borrows (see biomeBase()).
function biomeBase(b) { return b.base || b.key; }
function deriveBiome(baseKey, o) {
  const b = BIOMES.find(x => x.key === baseKey);
  return Object.assign({}, b, o, { base: baseKey, col: Object.assign({}, b.col, o.col || {}), wx: Object.assign({}, b.wx, o.wx || {}), tints: Object.assign({}, b.tints, o.tints || {}) });
}
/** The boss's name and tip in this land (a land can rename its boss). */
function bossName(type) { const d = MON[type], b = G.B && G.B.bio; return d.boss && b && b.bossName ? b.bossName : d.name; }
function bossTip(type) { const d = MON[type], b = G.B && G.B.bio; return d.boss && b && b.bossTip ? b.bossTip : d.tip; }

BIOMES.push(
  // 6. Mossvale: a bright green forest of mossy oaks, a lazy stream, fireflies.
  deriveBiome('ashen', {
    key: 'moss', name: 'Mossvale',
    col: { stone: 0x6c7a62, stoneD: 0x45503e, stoneL: 0x93a286, earth: 0x4a4430, earthD: 0x2e2b1e, grass: 0x4f7a34, grassD: 0x355a24, moss: 0x5c8a34, road: 0x8a7e62, roadD: 0x5e5642, mud: 0x3e3424, bark: 0x3a2e22, tuftA: 0x4c7a2c, tuftB: 0x8aa83c, leaf: 0x2c5a22, leafL: 0x6a9a34 },
    strata: [0x6a7a5a, 0x3c4834, 0x5a5440, 0x7c8a6a, 0x4e4632, 0x56644a, 0x8a9a74, 0x3e4a32],
    hemi: [0x8ac0a0, 0x22301c, 1.3], moon: [0xd6f0c0, 1.6], fill: [0x4f8a5a, .32],
    clear: [.006, .012, .008], mistAmb: [.06, .12, .07], mist: [-.3, .45, .8, .1], sky: [.02, .045, .03], lift: [.012, .022, .014], sat: 1.0, expo: 1.08, sprAmb: [.07, .1, .07],
    cover: [0, .55, .3, .5], coverP: [.7, .6, 0, 0],
    wx: { n: [.05, 0], colA: [1.3, 1.9, .4, 0], alA: [1, 1.3, 0], sizeA: [.04, .07], yA: [.3, 3.4], velA: [.12, .02, .08], swayA: [1.3, .45], amb: [.12, .2, .12] },
    mobs: { toad: 2, slime: 2, spider: 1.4, wolf: 1 }, early: { slime: 2, toad: 3 }, boss: ['giant'], tints: { giant: [.7, 1.5, .6], wolf: [.8, .7, .5], wisp: [.6, 1.5, .5] }, wispHex: 0x9aff70,
    bossName: 'The Moss Giant', bossTip: 'Covered in moss and very slow. Hit it with everything.',
    trees: [['willow', 11, 3.0, 4.8], ['tree', 6, 2.6, 4.4]], stumps: 8, rocks: 50, tufts: 420, webs: 0,
  }),
  // 7. Amberwood: an autumn wood of orange and red leaves.
  deriveBiome('ashen', {
    key: 'amber', name: 'Amberwood',
    col: { grass: 0x7a5a2c, grassD: 0x5a4020, moss: 0x7a6a2c, earth: 0x5a4030, earthD: 0x3a2a1e, road: 0x8e7a5c, roadD: 0x5e5040, tuftA: 0x9a6a24, tuftB: 0xc08a30, leaf: 0x9a3a14, leafL: 0xe08a24, bark: 0x3a2a1e },
    strata: [0x8a6a4a, 0x4a3a2c, 0x7a5030, 0x9a7a5a, 0x6a4028, 0x5a4a3a, 0xa48a64, 0x4c3a2a],
    hemi: [0xc08a6a, 0x2a1c14, 1.25], moon: [0xffd0a0, 1.5], fill: [0xb0603a, .26],
    clear: [.012, .007, .004], mistAmb: [.12, .08, .05], mist: [-.3, .45, .8, .1], sky: [.05, .03, .015], lift: [.022, .014, .008], sat: 1.0, expo: 1.02, sprAmb: [.1, .07, .05],
    wx: { n: [.2, 0], colA: [1.6, .7, .2, 1], alA: [.9, 0, 0], sizeA: [.05, .08], velA: [.4, -.5, .2], swayA: [.9, 1.1], yA: [-1, 9], amb: [.24, .15, .1] },
    mobs: { ghoul: 2, wolf: 1.8, rat: 1, necro: .8 }, early: { wolf: 2, necro: 5 }, boss: ['ogre'], tints: { ogre: [1.6, .9, .4], wolf: [1.3, .8, .5], ghoul: [1.4, 1.0, .6], wisp: [1.5, .8, .3] }, wispHex: 0xffa040,
    bossName: 'The Pumpkin Ogre', bossTip: 'Smashes footmen aside. Keep your towers firing.',
    trees: [['willow', 10, 3.0, 4.6], ['tree', 8, 2.6, 4.4]], stumps: 8, rocks: 60, tufts: 260, webs: 1,
  }),
  // 8. Crystal Peaks: violet snow and glowing crystals.
  deriveBiome('frost', {
    key: 'crystal', name: 'Crystal Peaks',
    col: { stone: 0x7a6a9a, stoneD: 0x4a3e66, stoneL: 0xa898c8, grass: 0x6a6080, grassD: 0x4a4260, road: 0x8a80a0, roadD: 0x5a5274, ice: 0xc8a0ff, leaf: 0x3a2a5a, leafL: 0x6a4a9a, tuftA: 0x8a7aaa, tuftB: 0xc0b0e0 },
    strata: [0x8a7aa8, 0x4a3e66, 0x6a5a88, 0xb0a0d0, 0x5a4a78, 0x7a6a98, 0xcab8e8, 0x4e4270],
    hemi: [0xa890e0, 0x3a3050, 1.15], moon: [0xe0c8ff, 1.45], fill: [0x8a5ad0, .3],
    clear: [.008, .005, .016], mistAmb: [.13, .1, .2], sky: [.05, .035, .09], lift: [.02, .014, .036],
    coverCol: [.62, .52, .78],
    wx: { colA: [1.2, 1, 1.4, 1], colB: [1.2, .9, 1.5, 1], amb: [.48, .4, .62] },
    mobs: { golem: 2, gargoyle: 1.6, wisp: 1.4, slime: .6 }, early: { gargoyle: 3, golem: 5 }, boss: ['colossus'], tints: { colossus: [.9, .6, 1.8], golem: [1.0, .75, 1.6], gargoyle: [1.0, .8, 1.5], wisp: [1.2, .7, 1.6] }, wispHex: 0xd090ff,
    bossName: 'The Crystal Colossus', bossTip: 'Made of crystal: arrows bounce off. Speeds up when nearly beaten.',
    trees: [['pine', 10, 2.6, 5.0]], stumps: 2, rocks: 70, tufts: 80, webs: 0,
  }),
  // 9. Glowshroom Glade: a dark blue swamp lit by glowing mushrooms.
  deriveBiome('fen', {
    key: 'glow', name: 'Glowshroom Glade',
    col: { grass: 0x2a4a5a, grassD: 0x1c3240, moss: 0x2a5a6a, earth: 0x2a3038, earthD: 0x1a1e24, road: 0x5a6a78, roadD: 0x3a4652, tuftA: 0x2a6a7a, tuftB: 0x4aaab0, leaf: 0x1a3a5a, leafL: 0x2a7a9a },
    strata: [0x3a4a5a, 0x1e2a36, 0x34404e, 0x4e6070, 0x26323e, 0x3a5060, 0x5a7080, 0x22303c],
    hemi: [0x3a7ab0, 0x101a24, 1.1], moon: [0x90e0ff, 1.35], fill: [0x2a8ab0, .34],
    clear: [.002, .006, .012], mistAmb: [.03, .08, .12], sky: [.01, .035, .06], lift: [.006, .016, .026],
    coverCol: [.05, .1, .14], watA: [.01, .03, .05], watB: [.05, .2, .25],
    wx: { colA: [.4, 1.6, 2.0, 0], amb: [.08, .18, .24] },
    mobs: { spider: 2.2, brood: 1.6, slime: 1.6, wisp: 2 }, early: { spider: 2, brood: 5 }, boss: ['queen'], tints: { queen: [.5, 1.1, 1.6], spider: [.5, .9, 1.2], brood: [.5, .9, 1.3], wisp: [.4, 1.2, 1.6], slime: [.5, 1.1, 1.5] }, wispHex: 0x50e0ff,
    bossName: 'The Glow Queen', bossTip: 'Keeps hatching glowing spiders.',
    trees: [['willow', 8, 3.0, 4.6]], stumps: 6, rocks: 40, tufts: 380, webs: 4,
  }),
  // 10. Redrock Canyon: red cliffs under a bright sky.
  deriveBiome('dunes', {
    key: 'canyon', name: 'Redrock Canyon',
    col: { stone: 0xa45a3c, stoneD: 0x6e3624, stoneL: 0xc8805a, earth: 0x9a5a3a, earthD: 0x6a3a26, grass: 0xa86a44, grassD: 0x7a4a30, road: 0xb08a6a, roadD: 0x7a5e48, tuftA: 0x8a7040, tuftB: 0xb09050 },
    strata: [0xb05a3a, 0x7a3624, 0xd0805a, 0x8a4430, 0xc06a44, 0x9a4a32, 0xe09a70, 0x6e3222],
    hemi: [0x8aa0d0, 0x40241c, 1.2], moon: [0xffe0c0, 1.6], fill: [0xd07040, .24],
    clear: [.012, .008, .014], mistAmb: [.12, .07, .06], sky: [.05, .03, .04], lift: [.02, .012, .012], expo: .95,
    coverCol: [.48, .26, .16],
    mobs: { scarab: 2, wolf: 2, bomber: 1.6, ghoul: 1 }, early: { wolf: 2, bomber: 4 }, boss: ['jotun'], tints: { jotun: [1.7, .7, .45], wolf: [1.5, .9, .6], golem: [1.5, .8, .6] }, wispHex: 0xff9050,
    bossName: 'The Rock Jotun', bossTip: 'Its stomp shakes nearby towers still for a moment.',
    trees: [['palm', 3, 2.8, 4.0], ['tree', 3, 2.2, 3.2]], stumps: 3, rocks: 90, tufts: 90, webs: 0,
  }),
  // 11. Icefang Glacier: deep blue ice in a blizzard.
  deriveBiome('frost', {
    key: 'glacier', name: 'Icefang Glacier',
    col: { stone: 0x5a7aa0, stoneD: 0x384e6e, stoneL: 0x8ab0d8, grass: 0x6a8aa8, grassD: 0x4a6a88, road: 0x8aa0b8, roadD: 0x5a7088, ice: 0x80d8ff },
    hemi: [0x90c0ff, 0x2a3c58, 1.15], moon: [0xd0eaff, 1.4], fill: [0x4f8fd4, .3],
    clear: [.005, .01, .02], mistAmb: [.12, .17, .26], sky: [.035, .06, .1],
    coverCol: [.6, .7, .84],
    wx: { n: [1.0, .4], amb: [.45, .55, .72] },
    mobs: { wolf: 2.6, slime: 1, wisp: 1.4, golem: 1 }, early: { wolf: 2, golem: 6 }, boss: ['queen'], tints: { queen: [1.6, 1.9, 2.4], wolf: [2.0, 2.1, 2.3], slime: [.8, 1.2, 1.8] }, wispHex: 0x90d8ff,
    bossName: 'The Ice Spider Queen', bossTip: 'Keeps hatching icy spiders.',
    trees: [['pine', 12, 2.8, 5.4]], stumps: 2, rocks: 60, tufts: 60, webs: 0,
  }),
  // 12. Obsidian Rift: black glass rocks and purple lava.
  deriveBiome('ember', {
    key: 'rift', name: 'Obsidian Rift',
    col: { stone: 0x3a3448, stoneD: 0x1e1a28, stoneL: 0x5a5070, grass: 0x2e2838, grassD: 0x1e1a26 },
    strata: [0x3a3448, 0x1c1826, 0x4a2a5a, 0x2a2436, 0x5a3070, 0x221e2e, 0x4a4460, 0x2a1a34],
    hemi: [0x6a5a90, 0x1e1028, 1.18], moon: [0xd0b0ff, 1.3], fill: [0x9a40e0, .24],
    clear: [.006, .003, .01], mistAmb: [.07, .04, .1], sky: [.02, .008, .03], lift: [.016, .008, .02],
    watA: [.15, .02, .28], fallA: [1.2, .4, 2.2], fallB: [.12, .02, .2],
    wx: { colB: [1.6, .6, 2.6, 0], amb: [.4, .26, .5] },
    mobs: { gargoyle: 2, bomber: 1.6, wraith: 1.6, golem: 1.2 }, early: { gargoyle: 3, wraith: 3 }, boss: ['colossus'], tints: { colossus: [.6, .35, .9], golem: [.7, .45, 1.0], gargoyle: [.8, .6, 1.1], wisp: [1.2, .6, 1.8] }, wispHex: 0xc060ff,
    bossName: 'The Shadow Colossus', bossTip: 'Hard as glass, and faster when nearly beaten.',
    trees: [['charred', 8, 2.6, 4.4]], stumps: 3, rocks: 80, tufts: 30, webs: 0,
  }),
  // 13. Bramble Downs: rolling green hills on a sunny afternoon.
  deriveBiome('ashen', {
    key: 'downs', name: 'Bramble Downs',
    col: { stone: 0x8a8a7a, stoneD: 0x5a5a4c, stoneL: 0xb0b0a0, earth: 0x5a4a32, earthD: 0x3a3022, grass: 0x6a9a3a, grassD: 0x4a7a2c, moss: 0x5a8a30, road: 0xa8946c, roadD: 0x786a4e, tuftA: 0x5a8a2c, tuftB: 0xa0b844, leaf: 0x2e6a26, leafL: 0x7aaa3a },
    strata: [0x8a8a6a, 0x5a5a44, 0x7a6a4a, 0x9a9a7a, 0x6a5a3a, 0x7a7a5a, 0xaaa88a, 0x50503c],
    hemi: [0xa0c8f0, 0x34401c, 1.45], moon: [0xfff0c8, 1.8], fill: [0x6a9ad0, .32],
    clear: [.02, .03, .045], mistAmb: [.12, .16, .2], mist: [-.3, .35, .6, .08], sky: [.07, .1, .15], lift: [.022, .03, .036], sat: 1.02, expo: 1.1, sprAmb: [.14, .16, .16],
    wx: { n: [.04, 0], colA: [1, 1, 1, 1], alA: [.4, 0, 0], amb: [.3, .34, .3] },
    mobs: { ghoul: 1.6, wolf: 1.6, toad: 1.6, rat: 1 }, early: { toad: 2, wolf: 3 }, boss: ['ogre'], tints: { ogre: [.7, 1.4, .6], ghoul: [.8, 1.2, .7], wolf: [1.2, 1.0, .8] }, wispHex: 0xc0ff80,
    bossName: 'The Bramble Ogre', bossTip: 'Smashes footmen aside. Thorny and tough.',
    trees: [['willow', 7, 2.8, 4.6], ['tree', 5, 2.6, 4.4]], stumps: 4, rocks: 40, tufts: 420, webs: 0,
  }),
  // 14. Ghostlight Moor: a misty teal moor where wraiths drift.
  deriveBiome('ashen', {
    key: 'moor', name: 'Ghostlight Moor',
    col: { grass: 0x3a5048, grassD: 0x283a34, moss: 0x3a5a4e, earth: 0x34362e, earthD: 0x22241e, road: 0x6a7470, roadD: 0x48504c, tuftA: 0x4a6a5a, tuftB: 0x7a9a8a, leaf: 0x203a30, leafL: 0x3a6a54 },
    hemi: [0x5aa0a0, 0x141e1e, 1.1], moon: [0xa0fff0, 1.4], fill: [0x2a8a80, .32],
    clear: [.003, .01, .01], mistAmb: [.06, .14, .13], mist: [-.1, .7, 1.2, .14], sky: [.012, .04, .04], lift: [.008, .022, .02],
    wx: { n: [.1, 0], colA: [.6, 1.6, 1.4, 0], alA: [1, 1.2, 0], amb: [.1, .22, .2] },
    mobs: { wraith: 2.4, necro: 1.6, ghoul: 1.4, wisp: 1.2 }, early: { wraith: 2, necro: 4 }, boss: ['giant'], tints: { giant: [.7, 1.5, 1.4], wraith: [.6, 1.4, 1.3], wisp: [.5, 1.5, 1.3], ghoul: [.8, 1.3, 1.2] }, wispHex: 0x70ffe0,
    bossName: 'The Phantom Giant', bossTip: 'A huge ghostly skeleton. Hit it with everything.',
    trees: [['tree', 7, 2.4, 4.0], ['charred', 4, 2.4, 3.8]], stumps: 8, rocks: 70, tufts: 260, webs: 3,
  }),
  // 15. Golden Savanna: tall golden grass and flat-topped trees.
  deriveBiome('dunes', {
    key: 'savanna', name: 'Golden Savanna',
    col: { grass: 0xc0a04a, grassD: 0x9a7a34, moss: 0x8a8a3a, earth: 0x9a7a4a, earthD: 0x6a5232, road: 0xb09a70, roadD: 0x7a6a4e, tuftA: 0xb0943a, tuftB: 0xe0c060, leaf: 0x4a6a24, leafL: 0x8aa23a },
    hemi: [0xa0b8e0, 0x4a3820, 1.3], moon: [0xfff0c0, 1.7], fill: [0xc09040, .26],
    clear: [.02, .016, .014], mistAmb: [.14, .12, .1], sky: [.08, .06, .05], lift: [.026, .02, .014], expo: 1.0,
    coverCol: [.55, .44, .22],
    mobs: { wolf: 2, scarab: 1.6, mummy: 1.4, toad: 1 }, early: { wolf: 2, mummy: 5 }, boss: ['king'], tints: { king: [1.8, 1.5, .5], wolf: [1.6, 1.3, .7], toad: [1.4, 1.2, .6] }, wispHex: 0xffe070,
    bossName: 'The Sun King', bossTip: 'Calls mummies to walk with him.',
    trees: [['tree', 9, 2.4, 3.6], ['palm', 2, 3.0, 4.2]], stumps: 2, rocks: 30, tufts: 420, webs: 0,
  }),
  // 16. Blossom Vale: pink blossom trees and petals in the air.
  deriveBiome('ashen', {
    key: 'blossom', name: 'Blossom Vale',
    col: { grass: 0x5a8a44, grassD: 0x3e6a30, moss: 0x6a8a4a, road: 0xb0a090, roadD: 0x807060, tuftA: 0x6a9a4a, tuftB: 0xe0a0c0, leaf: 0xc0507a, leafL: 0xffb0d0, bark: 0x4a3030 },
    hemi: [0xe0b0d0, 0x2a2420, 1.35], moon: [0xffe0f0, 1.65], fill: [0xc070a0, .28],
    clear: [.016, .01, .016], mistAmb: [.16, .11, .15], mist: [-.3, .4, .7, .1], sky: [.07, .045, .065], lift: [.026, .016, .022], sat: 1.0, expo: 1.08, sprAmb: [.13, .1, .12],
    wx: { n: [.3, 0], colA: [1.8, .9, 1.2, 1], alA: [.9, 0, 0], sizeA: [.04, .07], velA: [.35, -.35, .2], swayA: [.9, 1.0], yA: [-1, 9], amb: [.3, .22, .28] },
    mobs: { toad: 1.8, slime: 1.8, spider: 1.2, wolf: 1 }, early: { slime: 2, toad: 3 }, boss: ['queen'], tints: { queen: [1.8, .8, 1.4], spider: [1.4, .8, 1.2], slime: [1.6, .8, 1.3], toad: [1.3, 1.0, 1.1] }, wispHex: 0xff90d0,
    bossName: 'The Petal Queen', bossTip: 'Keeps hatching little pink spiders.',
    trees: [['willow', 12, 2.8, 4.4], ['tree', 4, 2.4, 4.0]], stumps: 3, rocks: 40, tufts: 340, webs: 0,
  }),
  // 17. Stormcrag: grey crags under thunder clouds and driving rain.
  deriveBiome('frost', {
    key: 'storm', name: 'Stormcrag',
    col: { stone: 0x5a6068, stoneD: 0x363a42, stoneL: 0x80868e, grass: 0x4a5a48, grassD: 0x34402e, moss: 0x4a5a44, road: 0x6a6e70, roadD: 0x4a4e52 },
    hemi: [0x7a8aa0, 0x1c2026, 1.1], moon: [0xe0f0ff, 1.5], fill: [0x5a7aa0, .3],
    clear: [.006, .008, .012], mistAmb: [.08, .1, .13], sky: [.025, .03, .04],
    cover: [0, .5, .34, .8], coverCol: [.3, .34, .38],
    wx: { n: [.9, .3], velA: [.6, -9, .3], swayA: [.05, .1], sizeA: [.012, .02], colA: [.75, .85, 1.0, 1], alA: [.6, 0, 0], yA: [-3, 15], amb: [.22, .26, .32] },
    mobs: { gargoyle: 2, golem: 1.6, wolf: 1.6, bomber: 1 }, early: { wolf: 2, gargoyle: 3 }, boss: ['jotun'], tints: { jotun: [1.6, 1.6, .6], golem: [.8, .9, 1.1], wolf: [.8, .85, .9] }, wispHex: 0xc0e0ff,
    bossName: 'The Storm Jotun', bossTip: 'Its thunder stomp stops nearby towers for a moment.',
    trees: [['pine', 9, 2.6, 4.8], ['charred', 3, 2.4, 3.8]], stumps: 4, rocks: 80, tufts: 120, webs: 0,
  }),
  // 18. Gloopmire: a lime-green bubbling bog.
  deriveBiome('fen', {
    key: 'gloop', name: 'Gloopmire',
    col: { grass: 0x5a7a20, grassD: 0x3e5a18, moss: 0x7a9a20, tuftA: 0x6a9a1c, tuftB: 0xb0d040, leaf: 0x3a5a14, leafL: 0x8ab424 },
    hemi: [0x8ac050, 0x1c2410, 1.1], moon: [0xe0ffa0, 1.35], fill: [0x6aa020, .3],
    clear: [.006, .01, .003], mistAmb: [.08, .13, .04], sky: [.03, .055, .015], lift: [.014, .022, .006],
    coverCol: [.12, .2, .03], watA: [.05, .1, .005], watB: [.3, .55, .05],
    wx: { colA: [1.2, 2.0, .3, 0], amb: [.14, .22, .08] },
    mobs: { slime: 3, toad: 2.2, brood: 1.2, bomber: .8 }, early: { slime: 2, toad: 3 }, boss: ['ogre'], tints: { ogre: [.9, 1.6, .4], slime: [1.0, 1.7, .4], toad: [1.0, 1.5, .5] }, wispHex: 0xc0ff40,
    bossName: 'The Gloop Ogre', bossTip: 'Smashes footmen aside, dripping with goo.',
    trees: [['willow', 10, 3.0, 4.6]], stumps: 8, rocks: 40, tufts: 420, webs: 2,
  }),
  // 19. Starfall Plain: a purple night plain under shooting stars.
  deriveBiome('ashen', {
    key: 'star', name: 'Starfall Plain',
    col: { grass: 0x3a3a6a, grassD: 0x28284a, moss: 0x3a3a70, earth: 0x2e2a44, earthD: 0x1e1a30, road: 0x6a6a8a, roadD: 0x4a4a66, tuftA: 0x4a4a8a, tuftB: 0x8a8ad0, leaf: 0x2a2a5a, leafL: 0x5a5aa0, stone: 0x5a5a7a, stoneD: 0x36364e, stoneL: 0x8484a4 },
    hemi: [0x7a6ad0, 0x141028, 1.15], moon: [0xe0d8ff, 1.6], fill: [0x5a4ad0, .32],
    clear: [.006, .004, .02], mistAmb: [.07, .06, .16], sky: [.025, .02, .07], lift: [.014, .01, .03],
    wx: { n: [.12, 0], colA: [1.8, 1.7, 2.2, 0], alA: [1, 1.5, 0], sizeA: [.03, .05], velA: [.1, -.8, .05], yA: [-1, 12], amb: [.16, .14, .3] },
    mobs: { wraith: 1.6, gargoyle: 1.6, wisp: 1.8, golem: 1.2, necro: 1 }, early: { wisp: 2, golem: 5 }, boss: ['colossus'], tints: { colossus: [.6, .7, 1.8], golem: [.7, .8, 1.6], gargoyle: [.8, .8, 1.5], wisp: [1.2, 1.2, 2.0] }, wispHex: 0xb0b0ff,
    bossName: 'The Star Golem', bossTip: 'Hard as rock, and faster when nearly beaten.',
    trees: [['tree', 6, 2.4, 4.0], ['pine', 5, 2.6, 4.4]], stumps: 4, rocks: 60, tufts: 260, webs: 0,
  }),
  // 20. Embercrown: the last land, a golden-red volcano crown.
  deriveBiome('ember', {
    key: 'crown', name: 'Embercrown',
    col: { stone: 0x5a4030, stoneD: 0x30221a, stoneL: 0x7a5a44, grass: 0x4a3020, grassD: 0x30201a },
    strata: [0x5a4030, 0x2a1c16, 0x8a4a20, 0x3e2c22, 0xa0602a, 0x30221c, 0x6a5040, 0x401c14],
    hemi: [0x8a6a5a, 0x3a1a0a, 1.2], moon: [0xffd8a0, 1.4], fill: [0xff8a20, .26],
    clear: [.014, .006, .003], mistAmb: [.14, .07, .03], sky: [.04, .015, .004], lift: [.026, .014, .006],
    watA: [.3, .12, 0], fallA: [2.4, 1.0, .1],
    wx: { colB: [2.8, 1.6, .2, 0], amb: [.6, .38, .2] },
    mobs: { bomber: 2, gargoyle: 1.6, golem: 1.6, mummy: 1, wraith: 1 }, early: { bomber: 2, gargoyle: 3, golem: 5 }, boss: ['king'], tints: { king: [2.0, 1.2, .4], golem: [1.6, .8, .3], gargoyle: [1.4, .8, .5] }, wispHex: 0xffb040,
    bossName: 'The Ember King', bossTip: 'The last boss. Calls mummies to walk with him.',
    trees: [['charred', 9, 2.6, 4.4]], stumps: 4, rocks: 80, tufts: 40, webs: 0,
  }),
);

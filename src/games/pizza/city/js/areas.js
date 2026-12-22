/**
 * The five areas of Block City (Trevor Banks's one city, grown into five by the hub): how the lots are laid out, the colours,
 * and how each one drives. Numbers only, no page, so the bot (scripts/pizza-play.mjs) can use them too.
 *
 * Lots: T towers, H a house, S the pizza shop, P the plaza, G trees, O an open lot with a ramp. Every row has five.
 */
export const AREAS = [
  {
    id: 'town', name: 'Block City', emoji: '🏙️', layout: ['THOTH', 'HTSTH', 'OHPHT', 'GTHTO', 'HTOHT'],
    sky: ['#3fa9f5', '#9fdcff', '#e6f7ff'], fog: 0xd8f1ff, outer: 0x7fd36b, road: 0x5b6270, lot: 0xd9d4c7, grass: 0x8ee07a, hedge: 0x3ea34a, dash: 0xfff7d6,
    walls: [0xff7b7b, 0x7bc8ff, 0xffd166, 0x9be15d, 0xc39bff, 0xff9f68, 0x6ee7d8], roofTrim: 0xffffff, window: 0x9fd4ff, leaf: [0x43b649, 0x5cc85a, 0x2f9e44], trunk: 0x8b5a2b,
    sun: 0xfff4d6, light: 1.7, tall: 6, traffic: 6, grip: 7.5, gravity: 22, patch: null, patches: 0, walker: null,
  },
  {
    id: 'beach', name: 'Sunny Beach', emoji: '🏖️', layout: ['HOTHO', 'THGTH', 'HOPHT', 'THSOH', 'GHTHO'],
    sky: ['#16a4e8', '#8fe3ff', '#fff3d6'], fog: 0xd9f6ff, outer: 0x35c3dd, road: 0x8a7f78, lot: 0xffe9b8, grass: 0xffdf94, hedge: 0xfff1c9, dash: 0xffffff,
    walls: [0xffb3c7, 0xa8e6ff, 0xfff0a3, 0xb9f2c5, 0xffc9a3, 0xd9c7ff], roofTrim: 0xffffff, window: 0x6cc7e8, leaf: [0x3fbf6b, 0x58d07a, 0x2ea85b], trunk: 0xb98b5a,
    sun: 0xfff0c2, light: 1.9, tall: 3, traffic: 7, grip: 7, gravity: 22, patch: 'puddle', patches: 7, walker: null,
  },
  {
    id: 'snow', name: 'Snowy Peak', emoji: '⛄', layout: ['HTGHO', 'OHTHT', 'THPTH', 'HSTOH', 'TOHTH'],
    sky: ['#27356f', '#6d7fc4', '#ffc9d6'], fog: 0xb9c4ea, outer: 0xeef5ff, road: 0x6d7a94, lot: 0xe3ecf8, grass: 0xfafdff, hedge: 0xd3e3f7, dash: 0xffffff,
    walls: [0xa8623c, 0xc47a4a, 0x8f4f38, 0xb5543f, 0x7c6a9c], roofTrim: 0xffffff, window: 0xffd56b, leaf: [0x2f7d5a, 0x3a9068, 0xe8f3ff], trunk: 0x6b4a34,
    sun: 0xffe3ea, light: 1.5, tall: 3, traffic: 7, grip: 5.2, gravity: 22, patch: 'ice', patches: 12, walker: null,
  },
  {
    id: 'dino', name: 'Dino Valley', emoji: '🦕', layout: ['GHTOH', 'HTHGT', 'OSPHG', 'TGHTH', 'HOTHG'],
    sky: ['#ff9d5c', '#ffd08a', '#fff0c9'], fog: 0xffe6bd, outer: 0x5da84a, road: 0x9b6b4a, lot: 0x7cc25a, grass: 0x6fbe52, hedge: 0x2f8a3f, dash: 0xf2d3a4,
    walls: [0xd9a05b, 0xc9874a, 0xe3b877, 0xb87444], roofTrim: 0x4f9e3c, window: 0x5a3a24, leaf: [0x2f9e44, 0x57b83a, 0x86cf3c], trunk: 0x7a4b28,
    sun: 0xffe0b0, light: 1.8, tall: 3, traffic: 6, grip: 6.4, gravity: 21, patch: 'puddle', patches: 8, walker: 'dino',
  },
  {
    id: 'moon', name: 'Moon Base', emoji: '🌙', layout: ['OHTHO', 'HTOTH', 'TOPHT', 'HTSOH', 'OHTHO'],
    sky: ['#0b0726', '#2a1a5e', '#5b3a94'], fog: 0x33245f, outer: 0x9a9bb0, road: 0x5a5c78, lot: 0xb9bad0, grass: 0xa9aac2, hedge: 0x6fd3ff, dash: 0x8ff0ff,
    walls: [0xf2f5ff, 0xd4ddff, 0xbfe6ff, 0xe3d4ff], roofTrim: 0x5fd0ff, window: 0x4fe0ff, leaf: [0x8a8ba3, 0x77788f, 0x9c9db5], trunk: 0x77788f,
    sun: 0xe8ecff, light: 1.7, tall: 4, traffic: 7, grip: 6, gravity: 10, patch: null, patches: 0, walker: 'rover',
  },
];

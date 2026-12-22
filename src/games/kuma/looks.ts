/** What the five worlds of Kuma & Tora are painted with. */
export interface World {
  sky: [string, string];
  /** Hills from far to near. */
  hills: [string, string, string];
  soil: string; soilDark: string; soilLight: string;
  /** What grows (or lies) on the ground, and its edge. */
  top: string; topDark: string;
  rock: string; rockDark: string; rockLight: string;
  water: string;
  wood: string; woodDark: string;
  air: 'petals' | 'fireflies' | 'leaves' | 'snow' | 'none';
  /** Leaves of a tree, and its shape. */
  tree: [string, string]; pine?: boolean;
  /** A soft cover over the painted backdrop, so the way ahead is easy to see. */
  veil: string;
}

export const WORLD_LOOKS: readonly World[] = [
  { sky: ['#7cc8f5', '#fdf1d7'], hills: ['#b9dcc0', '#92cb94', '#6db36b'], soil: '#a8703f', soilDark: '#8a5730', soilLight: '#c08a55', top: '#79c74a', topDark: '#559a31', rock: '#9c8f85', rockDark: '#7a6e67', rockLight: '#bdb2a7', water: '#4fb4e6', wood: '#d79a55', woodDark: '#8c5627', air: 'petals', tree: ['#ffb7cf', '#f48fb1'], veil: 'rgba(255,250,235,.18)' },
  { sky: ['#1d2b5e', '#4f6f92'], hills: ['#3b5a80', '#2c4a66', '#203a4c'], soil: '#6b4a3a', soilDark: '#50362b', soilLight: '#86604c', top: '#4c9a5e', topDark: '#2f6f46', rock: '#6d7391', rockDark: '#4d5270', rockLight: '#8f96b5', water: '#3a78b8', wood: '#c08a50', woodDark: '#6f4522', air: 'fireflies', tree: ['#3f7d5e', '#2c5d4a'], pine: true, veil: 'rgba(24,32,74,.12)' },
  { sky: ['#8fc3ee', '#ffe3bf'], hills: ['#c9c0cf', '#b39aa6', '#a07f80'], soil: '#b77d57', soilDark: '#94603f', soilLight: '#d09a72', top: '#d6b24a', topDark: '#a8842c', rock: '#a98d84', rockDark: '#856a63', rockLight: '#cab0a5', water: '#4fa6d8', wood: '#d4a064', woodDark: '#87592e', air: 'leaves', tree: ['#ef9a3c', '#d6762a'], veil: 'rgba(255,240,220,.18)' },
  { sky: ['#8fb4e8', '#eef4ff'], hills: ['#ccdcf5', '#aec6ea', '#92aeda'], soil: '#6f8fbf', soilDark: '#5673a2', soilLight: '#8daad4', top: '#ffffff', topDark: '#c9dcf4', rock: '#8c9dbd', rockDark: '#6b7c9f', rockLight: '#b1c0da', water: '#4e94d6', wood: '#c98f5a', woodDark: '#7b4f2b', air: 'snow', tree: ['#4b8a80', '#38706a'], pine: true, veil: 'rgba(240,246,255,.2)' },
  { sky: ['#f8a98c', '#ffe9c4'], hills: ['#e5b3a6', '#c79aa0', '#9c8a8f'], soil: '#8f6a5a', soilDark: '#725043', soilLight: '#ab8573', top: '#62b87a', topDark: '#3f8c58', rock: '#8f8791', rockDark: '#6e6672', rockLight: '#b0a8b2', water: '#3f9fb8', wood: '#d08d4f', woodDark: '#7d4c24', air: 'petals', tree: ['#7cc07a', '#549a5e'], veil: 'rgba(255,238,220,.16)' },
];

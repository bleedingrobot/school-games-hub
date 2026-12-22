/** What the five worlds are drawn with: ground colours, and a far-off view for when the painting isn't there. */
export interface Look {
  /** Sky from top to bottom. */
  sky: readonly [string, string];
  /** Two rows of far shapes, further one first, and their kind. */
  hills: readonly [string, string];
  far: 'round' | 'boxes' | 'peaks' | 'trees' | 'tents';
  /** The ground: its top strip, that strip's edge, and the body with its marks. */
  top: string; edge: string; body: string; mark: string; dark: string;
  /** Planks, and words over the sky. */
  wood: string;
}

export const LOOKS: readonly Look[] = [
  { sky: ['#6cc4f5', '#e6f7ff'], hills: ['#a9dda0', '#7cc873'], far: 'round', top: '#63c23f', edge: '#3d8f27', body: '#b67a4a', mark: '#a16639', dark: '#6f4424', wood: '#e2a457' },
  { sky: ['#ffd9a0', '#fff1d8'], hills: ['#eebd86', '#dd9c62'], far: 'boxes', top: '#e8574a', edge: '#a82f27', body: '#d99a55', mark: '#c78540', dark: '#7d4c1d', wood: '#f0c070' },
  { sky: ['#8fb8ef', '#fbe3ee'], hills: ['#c9dbf6', '#a5c3ec'], far: 'peaks', top: '#ffffff', edge: '#bcd9f5', body: '#6f9bd1', mark: '#5f8bc2', dark: '#32558a', wood: '#c98f63' },
  { sky: ['#ffc58a', '#fff0c4'], hills: ['#a8bf6b', '#7a9f4b'], far: 'trees', top: '#8ec63f', edge: '#567f1f', body: '#8f6238', mark: '#7d5430', dark: '#4a2f17', wood: '#d99a4e' },
  { sky: ['#2a1f5c', '#7b4a94'], hills: ['#4b3580', '#392868'], far: 'tents', top: '#f2b632', edge: '#a86f0c', body: '#5a4a9c', mark: '#6a5ab0', dark: '#2a2058', wood: '#c77ad0' },
];

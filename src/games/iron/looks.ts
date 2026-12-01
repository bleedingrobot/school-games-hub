/**
 * How each track looks (docs/IRON-PLAN.md, section 5; docs/IRON-ART-PLAN.md): its painted sky, light, fog, ground and
 * scenery theme, and its paintings on the menu and the loading screen. The paintings are only fetched once a track is
 * picked: the picker shows the small copies, the loading screen the big one while the sky and the track's music load.
 */
import scrapyardSky from './art/paint/skies/scrapyard.webp';
import foundrySky from './art/paint/skies/foundry.webp';
import canyonSky from './art/paint/skies/canyon.webp';
import docksSky from './art/paint/skies/docks.webp';
import scrapyardLoad from './art/paint/loading/scrapyard.webp';
import foundryLoad from './art/paint/loading/foundry.webp';
import canyonLoad from './art/paint/loading/canyon.webp';
import docksLoad from './art/paint/loading/docks.webp';
import scrapyardPic from './art/paint/tracks/scrapyard-800.webp';
import foundryPic from './art/paint/tracks/foundry-800.webp';
import canyonPic from './art/paint/tracks/canyon-800.webp';
import docksPic from './art/paint/tracks/docks-800.webp';

export type Theme = 'scrapyard' | 'foundry' | 'canyon' | 'docks';

export interface Look {
  theme: Theme;
  /** The painted sky (a wide strip wrapped round the world) and how far down it the horizon sits (0 top, 1 bottom). */
  sky: string;
  horizon: number;
  /** The loading screen and the track picker's painting. */
  loading: string;
  picture: string;
  /** One line for the picker. */
  about: string;
  fog: string;
  fogNear: number;
  fogFar: number;
  /** Sky light, ground light and how strong. */
  hemi: [string, string, number];
  /** The sun (or the docks' moon and lamps): colour and strength. */
  sun: [string, number];
  exposure: number;
  /** The ground: base colour and speckles. */
  ground: string;
  dots: string[];
  /** Night: lamps glow brighter, scenery darker. */
  night?: boolean;
}

export const LOOKS: Record<Theme, Look> = {
  scrapyard: {
    theme: 'scrapyard', sky: scrapyardSky, horizon: 0.83, loading: scrapyardLoad, picture: scrapyardPic,
    about: 'Crushers slam down · magnet crane · car-carrier jump',
    fog: '#d9764f', fogNear: 120, fogFar: 640, hemi: ['#ffd0a0', '#4a2d3a', 1.3], sun: ['#ffd9a0', 2.2], exposure: 1.05,
    ground: '#7b5a3c', dots: ['#946c48', '#5e4430', '#a27a52', '#6d7040'],
  },
  foundry: {
    theme: 'foundry', sky: foundrySky, horizon: 0.93, loading: foundryLoad, picture: foundryPic,
    about: 'Molten metal pours · conveyor belts · slag-pit jump',
    fog: '#7c2c1e', fogNear: 90, fogFar: 560, hemi: ['#ffa070', '#2a1410', 1.15], sun: ['#ff9050', 2], exposure: 1.1,
    ground: '#3b3533', dots: ['#4a4240', '#2a2524', '#5a3a2a', '#61504a'],
  },
  canyon: {
    theme: 'canyon', sky: canyonSky, horizon: 0.86, loading: canyonLoad, picture: canyonPic,
    about: 'Rockfalls · dust storms · broken-bridge jump',
    fog: '#e3a06a', fogNear: 140, fogFar: 720, hemi: ['#ffe2b8', '#6a3a20', 1.4], sun: ['#ffd28a', 2.5], exposure: 1.05,
    ground: '#c48452', dots: ['#d89a62', '#a86a3e', '#e0b080', '#9a6a40'],
  },
  docks: {
    theme: 'docks', sky: docksSky, horizon: 0.93, loading: docksLoad, picture: docksPic,
    about: 'Rain all night · swinging container · loading-ramp jump',
    fog: '#3a2c48', fogNear: 80, fogFar: 520, hemi: ['#a6a6d8', '#1e1e2a', 1.0], sun: ['#ffb890', 1.2], exposure: 1.15,
    ground: '#3a3d42', dots: ['#45484e', '#2e3034', '#52555a', '#3d3a36'], night: true,
  },
};

/** The look for a track (the Test Yard borrows the Scrapyard's). */
export const lookFor = (trackId: string): Look => LOOKS[trackId as Theme] ?? LOOKS.scrapyard;

/** A look with its sky painting loaded, and the colour of the sky's top edge (above the strip the sky fades to it). */
export interface LoadedLook {
  look: Look;
  sky: HTMLImageElement | null;
  top: string;
}

const loaded = new Map<string, Promise<LoadedLook>>();
/** Fetches a track's sky painting once (never fails: no picture, the sky is plain). */
export function loadLook(trackId: string): Promise<LoadedLook> {
  const look = lookFor(trackId);
  let p = loaded.get(look.theme);
  if (!p) {
    p = new Promise<LoadedLook>((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve({ look, sky: img, top: topColour(img) });
      img.onerror = () => resolve({ look, sky: null, top: look.fog });
      img.src = look.sky;
    });
    loaded.set(look.theme, p);
  }
  return p;
}

function topColour(img: HTMLImageElement): string {
  try {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 4;
    const g = c.getContext('2d');
    if (!g) return '#2b1d3a';
    g.drawImage(img, 0, 0, img.naturalWidth, Math.max(1, img.naturalHeight * 0.04), 0, 0, 32, 4);
    const d = g.getImageData(0, 0, 32, 4).data;
    let r = 0, gg = 0, b = 0;
    for (let i = 0; i < d.length; i += 4) {
      r += d[i];
      gg += d[i + 1];
      b += d[i + 2];
    }
    const n = d.length / 4;
    const hex = (v: number) => Math.round(v / n).toString(16).padStart(2, '0');
    return `#${hex(r)}${hex(gg)}${hex(b)}`;
  } catch {
    return '#2b1d3a';
  }
}

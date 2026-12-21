/**
 * What each part of Reel Bay sounds like (James, 22 Dec 2026 NZ: different music and sounds for each area, very chill):
 * its own slow track (`game-reel-<spot>` in classlive/music, played by `useSpotMusic`) and a quiet bed of nature sounds
 * under it: loops that never stop (surf, a stream, the reef) and calls now and then (a tern, a buoy bell, a whale). The
 * time of day adds dawn birds, crickets and a ruru; the weather adds rain, a breeze or a far fog horn.
 *
 * Everything here is background: levels are low, sounds fade in and out over a second or two, and calls are 6 seconds or
 * more apart. The game's sound switch turns it off; the 🎵 switch is only the music. It drops to a hush while a question,
 * a card or the pause box is open, and goes silent while the page is hidden.
 */
import { useEffect } from 'react';
import type { SpotId, Time } from '../../../shared/reel/config';
import type { Weather } from '../../../shared/reel/extras';
import { useSound } from '../../sound';
import { trackUrl, useMusic, type Track } from '../classlive/music';
import { dropLoop, playSlice, preloadSlices, setLoop, type LoopName, type SliceName } from './sounds';

export interface Soundscape {
  /** Loops and their levels. */
  beds: Partial<Record<LoopName, number>>;
  /** Calls picked from at random, and how loud each is. */
  calls: Array<[SliceName, number]>;
}

const SPOTS: Record<SpotId, Soundscape> = {
  wharf: { beds: { 'pier-lap': 0.4 }, calls: [['gull', 0.12], ['hull-knock', 0.2]] },
  beach: { beds: { 'surf-far': 0.16, palms: 0.1 }, calls: [['beach-wave', 0.2], ['beach-wave', 0.2], ['gull', 0.1]] },
  rocks: { beds: { 'surf-far': 0.26 }, calls: [['rock-wave', 0.2], ['rock-wave', 0.2], ['tern', 0.07]] },
  harbour: { beds: { 'boat-lap': 0.26 }, calls: [['buoy-bell', 0.09], ['hull-knock', 0.2], ['gull', 0.09]] },
  deep: { beds: { 'boat-lap': 0.14, breeze: 0.12, 'whale-song': 0.07 }, calls: [['whale-blow', 0.13], ['hull-knock', 0.14]] },
  river: { beds: { stream: 0.24 }, calls: [['forest-bird', 0.1], ['forest-bird', 0.1], ['drip', 0.08]] },
  wreck: { beds: { reef: 0.16, 'whale-song': 0.14 }, calls: [['glass-chime', 0.08], ['buoy-bell', 0.05]] },
  pools: { beds: { 'pier-lap': 0.26, 'surf-far': 0.09 }, calls: [['drip', 0.13], ['drip', 0.13], ['tern', 0.05]] },
};
/** Birds that sleep at night. */
const DAY_BIRDS: readonly SliceName[] = ['gull', 'tern', 'forest-bird'];
/** Too far out to hear anything on land. */
const AT_SEA: readonly SpotId[] = ['deep', 'wreck'];

export function soundscape(spot: SpotId, time: Time, weather: Weather): Soundscape {
  const s = SPOTS[spot];
  const beds = { ...s.beds };
  let calls = [...s.calls];
  const land = !AT_SEA.includes(spot);
  if (time === 'night') calls = calls.filter(([c]) => !DAY_BIRDS.includes(c));
  if (land) {
    if (time === 'morning') beds['dawn-birds'] = 0.07;
    if (time === 'evening') beds.crickets = 0.05;
    if (time === 'night') {
      beds.crickets = 0.1;
      calls.push(['ruru', 0.09]);
    }
  }
  if (weather === 'rain') beds.rain = 0.2;
  if (weather === 'wind') beds.breeze = (beds.breeze ?? 0) + 0.14;
  if (weather === 'fog') calls.push(['fog-horn', 0.09]);
  return { beds, calls };
}

/** The spot's own track, or none until it is made (the game's own tune then carries on). */
export const spotTrack = (spot: SpotId): Track | null => (trackUrl(`game-reel-${spot}`) ? `game-reel-${spot}` : null);
export const useSpotMusic = (spot: SpotId): void => useMusic(spotTrack(spot), true);

const HUSH = 0.45;

/** Plays the soundscape while the calling screen is shown. `hush`: something is open that needs quiet. */
export function useAmbience(spot: SpotId, time: Time, weather: Weather, hush = false): void {
  const { soundOn } = useSound();
  useEffect(() => {
    if (!soundOn) return;
    const { beds } = soundscape(spot, time, weather);
    const names = Object.keys(beds) as LoopName[];
    // Asked for again every second: a loop whose file is still on its way starts at the next ask.
    const level = () => {
      for (const n of names) setLoop(n, document.hidden ? 0 : (beds[n] ?? 0) * (hush ? HUSH : 1), 1, document.hidden ? 0.05 : 0.8);
    };
    level();
    const id = setInterval(level, 1000);
    document.addEventListener('visibilitychange', level);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', level);
    };
  }, [soundOn, spot, time, weather, hush]);
  // Loops the next screen doesn't want fade away and let go of their memory.
  useEffect(() => {
    if (!soundOn) return;
    const names = Object.keys(soundscape(spot, time, weather).beds) as LoopName[];
    return () => names.forEach(dropLoop);
  }, [soundOn, spot, time, weather]);
  useEffect(() => {
    if (!soundOn || hush) return;
    const { calls } = soundscape(spot, time, weather);
    preloadSlices(calls.map(([c]) => c));
    let id: ReturnType<typeof setTimeout>;
    const later = () => {
      id = setTimeout(() => {
        const [name, vol] = calls[Math.floor(Math.random() * calls.length)];
        if (!document.hidden) playSlice(name, { vol: vol * (0.7 + Math.random() * 0.3), rate: 0.96 + Math.random() * 0.08 });
        later();
      }, 6000 + Math.random() * 9000);
    };
    later();
    return () => clearTimeout(id);
  }, [soundOn, spot, time, weather, hush]);
}

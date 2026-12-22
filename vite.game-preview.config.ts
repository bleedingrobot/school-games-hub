import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Builds one game's stand-alone preview (preview/<name>: the game on a pretend server in the browser) into
 * dist-preview-<name>/. Pick the game with PREVIEW:
 *
 *   PREVIEW=weka npx vite --config vite.game-preview.config.ts         (try it locally)
 *   PREVIEW=weka npx vite build --config vite.game-preview.config.ts   (build it)
 *
 * With PREVIEW_INLINE=1 every picture goes inside the script and the script stays in one piece, so
 * scripts/inline-monsters-preview.mjs can wrap the page into one HTML file (`npm run <name>:single`).
 *
 * Previews that need their own plugins (stand-in files, smaller pictures) keep their own vite.<name>-preview.config.ts.
 * A new game's preview needs nothing here unless it is unusual: add it to SPECIAL below.
 */
const SPECIAL: Record<string, { outDir?: string; voice?: boolean; inlineAlways?: boolean; inlineKeepsParts?: boolean }> = {
  space: { outDir: 'dist-preview' }, // the first preview, before the -<name> folders
  beanstalk: { voice: true }, // the recorded voice clips (public/voice/beanstalk)
  subitising: { voice: true }, // the recorded voice clips (public/voice/quick-looks)
  clans: { inlineAlways: true }, // every painting built in
  monsters: { inlineKeepsParts: true }, // its one-file wrapper loads the parts itself
  boostball: { voice: true }, // the stadium, cars and sounds (public/boostball) and the voice clips
  cinderwatch: { voice: true }, // the 3D battle (public/cinderwatch) and the voice clips
  citty: { voice: true }, // the Kenney models (public/citty/kenney)
  hearthlight: { voice: true }, // the game itself (public/hearthlight) and the voice clips
  salvage: { voice: true }, // the 3D sea (public/salvage) and the voice clips
  golf: { voice: true }, // the course (public/golf) and the voice clips
  squirm: { voice: true }, // the garden (public/squirm) and the voice clips
  skyway: { voice: true }, // the monster truck game (public/skyway) and the voice clips
  overdrive: { voice: true }, // the race (public/overdrive) and the voice clips
  tornado: { voice: true }, // the storm (public/tornado) and the voice clips
  pulsegrid: { voice: true }, // the rhythm game itself (public/pulsegrid) and the voice clips
  thrill: { voice: true }, // the theme park itself (public/thrill) and the voice clips
  merry: { voice: true }, // the game itself (public/merry) and the voice clips
  attic: { voice: true }, // the rooms (public/attic) and the voice clips
  catduck: { voice: true }, // the pinball table (public/catduck) and the voice clips
  cranky: { voice: true }, // the farmyard (public/cranky) and the voice clips
  safari: { voice: true }, // the jigsaw (public/safari) and the voice clips
  snowdrift: { voice: true }, // the valley (public/snowdrift) and the voice clips
  match: { voice: true }, // the board (public/match) and the voice clips
  halfpipe: { voice: true }, // the skate park (public/halfpipe) and the voice clips
  quimble: { voice: true }, // the ballroom (public/quimble) and the voice clips
  whisker: { voice: true }, // the crate puzzle (public/whisker) and the voice clips
  hockey: { voice: true }, // the air hockey table (public/hockey) and the voice clips
  fruit: { voice: true }, // the fruit slicing game (public/fruit) and the voice clips
  rails: { voice: true }, // the railway (public/rails) and the voice clips
  moon: { voice: true }, // the lander (public/moon) and the voice clips
  rugby: { voice: true }, // the kicking game (public/rugby) and the voice clips
  discdogs: { voice: true }, // the frisbee game (public/discdogs) and the voice clips
  hotair: { voice: true }, // the balloon game (public/hotair) and the voice clips
  parkour: { voice: true }, // the parkour game (public/parkour) and the voice clips
  derby: { voice: true }, // the car game (public/derby) and the voice clips
  clay: { voice: true }, // the toy army march (public/clay) and the voice clips
  skybreak: { voice: true }, // the plane game (public/skybreak) and the voice clips
  mist: { voice: true }, // the marble game (public/mist) and the voice clips
  pingpong: { voice: true }, // the table (public/pingpong) and the voice clips
  hyperforge: { voice: true }, // the race (public/hyperforge) and the voice clips
  skijump: { voice: true }, // the hill (public/skijump) and the voice clips
  blob: { voice: true }, // the game (public/blob) and the voice clips
  pelico: { voice: true }, // the ride (public/pelico) and the voice clips
  bite: { voice: true }, // the tray (public/bite) and the voice clips
  waveriders: { voice: true }, // the sea (public/waveriders) and the voice clips
  pizza: { voice: true }, // the city (public/pizza) and the voice clips
  kaiju: { voice: true }, // the monster game (public/kaiju) and the voice clips
  magicstar: { voice: true }, // the star platformer (public/magicstar) and the voice clips
  slime: { voice: true }, // the slime game (public/slime) and the voice clips
  fluff: { voice: true }, // the toy rescue (public/fluff) and the voice clips
  roadster: { voice: true }, // the stunt game (public/roadster) and the voice clips
  wobble: { voice: true }, // the obstacle course (public/wobble) and the voice clips
  tanks: { voice: true }, // the tank game (public/tanks) and the voice clips
  wand: { voice: true }, // the duel game (public/wand) and the voice clips
  bashers: { voice: true }, // the voice clips
  doodle: { voice: true }, // the game (public/doodle) and the voice clips
  hivebound: { voice: true }, // the game (public/hivebound) and the voice clips
  plane: { voice: true }, // the game (public/plane) and the voice clips
  crayon: { voice: true }, // the game (public/crayon) and the voice clips
  blocky: { voice: true }, // the game itself (public/blocky) and the voice clips
  menagerie: { voice: true }, // the voice clips (public/voice/menagerie)
  claw: { voice: true }, // the voice clips (public/voice/claw)
};

const name = process.env.PREVIEW ?? '';
if (!/^[a-z0-9-]+$/.test(name)) {
  throw new Error('Say which preview to build: PREVIEW=<name> (a folder in preview/), e.g. PREVIEW=weka npx vite --config vite.game-preview.config.ts');
}
const special = SPECIAL[name] ?? {};
const inline = !!process.env.PREVIEW_INLINE;

export default defineConfig({
  root: `preview/${name}`,
  ...(special.voice ? { publicDir: '../../public' } : {}),
  base: './',
  plugins: [react()],
  build: {
    outDir: `../../${special.outDir ?? `dist-preview-${name}`}`,
    emptyOutDir: true,
    assetsInlineLimit: special.inlineAlways || inline ? 100_000_000 : 4096,
    // One file can't load parts of itself later, so the inline build keeps every part in the one script.
    ...(inline && !special.inlineKeepsParts ? { rolldownOptions: { output: { codeSplitting: false } } } : {}),
  },
});

import { existsSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Builds one game's stand-alone preview (preview/<name>: the game on a pretend server in the browser) into
 * dist-preview-<name>/. Pick the game with PREVIEW:
 *
 *   PREVIEW=weka npx vite --config vite.game-preview.config.ts         (try it locally)
 *   PREVIEW=weka npx vite build --config vite.game-preview.config.ts   (build it)
 *
 * With PREVIEW_LITERACY=1 the pretend pupil has picked Literacy, so the game asks from the literacy ladder.
 *
 * With PREVIEW_INLINE=1 every picture goes inside the script and the script stays in one piece, so
 * scripts/inline-monsters-preview.mjs can wrap the page into one HTML file (`npm run <name>:single`).
 *
 * Previews that need their own plugins (stand-in files, smaller pictures) keep their own vite.<name>-preview.config.ts.
 * A new game's preview needs nothing here unless it is unusual (then add it to SPECIAL below).
 */
const SPECIAL: Record<string, { outDir?: string; voice?: boolean; inlineAlways?: boolean; inlineKeepsParts?: boolean }> = {
  space: { outDir: 'dist-preview' }, // the first preview, before the -<name> folders
  subitising: { voice: true }, // the recorded voice clips (public/voice/quick-looks)
  century: { voice: true }, // its literacy questions' voice clips and pictures
  clans: { inlineAlways: true }, // every painting built in
  monsters: { inlineKeepsParts: true }, // its one-file wrapper loads the parts itself
};

/**
 * A game with recorded voice clips (public/voice/<name>) gets the whole public folder (its clips, sounds and engine), so a new
 * game needs no line here. These older previews are built without it.
 */
const WITHOUT_PUBLIC = [
  'boat', 'bond-match', 'bonkers', 'brawl', 'circuit', 'classlive', 'cozy', 'decree', 'deepglow', 'falcon', 'glyph',
  'goblinstorm', 'holidays', 'hollow', 'hop', 'iron', 'isles', 'klepto', 'korora', 'lizard', 'neonjump', 'parrot',
  'pigeon', 'pipi', 'potion', 'reel', 'robin', 'showdown', 'snack', 'spout', 'starweb', 'swamphen', 'tinytown',
  'toonflap', 'tui', 'weka', 'xmas',
];

const name = process.env.PREVIEW ?? '';
if (!/^[a-z0-9-]+$/.test(name)) {
  throw new Error('Say which preview to build: PREVIEW=<name> (a folder in preview/), e.g. PREVIEW=weka npx vite --config vite.game-preview.config.ts');
}
const special = SPECIAL[name] ?? {};
const withPublic = special.voice ?? (existsSync(`public/voice/${name}`) && !WITHOUT_PUBLIC.includes(name));
const inline = !!process.env.PREVIEW_INLINE;

/** The pretend server's questions (shared/<game>/memoryServices.ts) from the literacy ladder instead of maths. */
const askLiteracy = {
  name: 'ask-literacy',
  transform: (code: string, id: string) =>
    /\/shared\/[a-z0-9-]+\/memoryServices\.ts$/.test(id) ? `import { literacyFocus } from '../literacy/pack';\n${code.replace('focus: null', 'focus: literacyFocus()')}` : undefined,
};

export default defineConfig({
  root: `preview/${name}`,
  ...(withPublic ? { publicDir: '../../public' } : {}),
  base: './',
  plugins: [react(), ...(process.env.PREVIEW_LITERACY ? [askLiteracy] : [])],
  build: {
    outDir: `../../${special.outDir ?? `dist-preview-${name}`}`,
    emptyOutDir: true,
    assetsInlineLimit: special.inlineAlways || inline ? 100_000_000 : 4096,
    // One file can't load parts of itself later, so the inline build keeps every part in the one script.
    ...(inline && !special.inlineKeepsParts ? { rolldownOptions: { output: { codeSplitting: false } } } : {}),
  },
});

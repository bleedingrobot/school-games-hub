import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Builds the Neon Jump preview (preview/neonjump: the whole game on a pretend server in the browser) into
// dist-preview-neonjump/. Run it: npx vite --config vite.neonjump-preview.config.ts
// With NEONJUMP_INLINE=1 everything goes inside the script, so `npm run neonjump:preview` can make one HTML file.
export default defineConfig({
  root: 'preview/neonjump',
  base: './',
  plugins: [react()],
  build: { outDir: '../../dist-preview-neonjump', emptyOutDir: true, assetsInlineLimit: process.env.NEONJUMP_INLINE ? 100_000_000 : 4096,
    ...(process.env.NEONJUMP_INLINE ? { rolldownOptions: { output: { codeSplitting: false } } } : {}),
  },
});

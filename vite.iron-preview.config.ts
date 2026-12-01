import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Builds the Iron Thunder preview (preview/iron: the whole game in the browser on a pretend server) into
// dist-preview-iron/. Run it: npx vite --config vite.iron-preview.config.ts
export default defineConfig(({ command }) => ({
  root: 'preview/iron',
  base: './',
  // Running it serves the hub's public files (Bella's clips in public/voice/iron); a build leaves them out.
  publicDir: command === 'serve' ? '../../public' : false,
  plugins: [react()],
  build: { outDir: '../../dist-preview-iron', emptyOutDir: true, cssMinify: false },
}));

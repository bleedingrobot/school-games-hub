import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Builds the Potion Shop preview (preview/potion: the whole game on a pretend server in the browser) into
// dist-preview-potion/. Run it: npx vite --config vite.potion-preview.config.ts
export default defineConfig({
  root: 'preview/potion',
  base: './',
  plugins: [react()],
  build: { outDir: '../../dist-preview-potion', emptyOutDir: true },
});

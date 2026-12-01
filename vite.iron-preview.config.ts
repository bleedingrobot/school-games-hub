import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Builds the Iron Thunder preview (preview/iron: the engine on Test Yard in the browser, no server) into
// dist-preview-iron/. Run it: npx vite --config vite.iron-preview.config.ts
export default defineConfig({
  root: 'preview/iron',
  base: './',
  plugins: [react()],
  build: { outDir: '../../dist-preview-iron', emptyOutDir: true },
});

import { defineConfig } from 'vite';

// Builds Rail Builder's railway (vendor/rail-builder: the engine plus the hub's game page) into public/rails/, which is
// committed. Run `npm run rails:frame` after changing anything in vendor/rail-builder/, then commit public/rails/.
export default defineConfig({
  root: 'vendor/rail-builder/game',
  base: './',
  publicDir: false,
  build: { outDir: '../../../public/rails', emptyOutDir: true, target: 'es2022', reportCompressedSize: false },
});

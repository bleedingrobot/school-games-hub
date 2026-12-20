import { defineConfig } from 'vitest/config';
import canvasengine from '@canvasengine/compiler';

export default defineConfig({
  plugins: [canvasengine()],
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'jsdom',
    environmentOptions: { jsdom: { url: 'http://localhost/' } },
    setupFiles: ['@rpgjs/testing/dist/setup.js'],
    globals: true,
    fileParallelism: false,
    hookTimeout: 15000,
    testTimeout: 15000,
  },
});

/**
 * The garage pictures of Delivery Dash: photographs the game's own 3D cars into public/dash/cars/ (every car in every paint, and
 * every roof topper as it sits on each car, laid over it by src/games/dash/CarPicture.tsx).
 *   PREVIEW=dash npx vite --config vite.game-preview.config.ts --port 5199      then: node scripts/dash-cars.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const url = process.env.URL ?? 'http://localhost:5199/cars.html';
const cars = ['taxi', 'hatch', 'sedan', 'van', 'sports'];
const paints = ['yellow', 'red', 'blue', 'green', 'pink', 'orange', 'purple', 'mint', 'white', 'black'];
const tops = ['cone', 'duck', 'star', 'cactus', 'shark', 'rainbow', 'pizza', 'crown'];

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 320, height: 240 } });
page.on('pageerror', (e) => console.log('ERR', e.message));
await page.goto(url);
await page.waitForFunction(() => window.__show && document.querySelector('canvas'));
mkdirSync('public/dash/cars', { recursive: true });
const shoot = async (name, shot) => {
  const data = await page.evaluate(async (s) => {
    const frame = () => new Promise((done) => requestAnimationFrame(done));
    const canvas = document.querySelector('canvas');
    const small = Object.assign(document.createElement('canvas'), { width: 40, height: 30 }).getContext('2d', { willReadFrequently: true });
    window.__show(null);
    await frame(); await frame(); await frame();
    window.__show(s);
    for (let i = 0; i < 200; i++) {
      await frame();
      small.clearRect(0, 0, 40, 30);
      small.drawImage(canvas, 0, 0, 40, 30);
      if (small.getImageData(0, 0, 40, 30).data.some((v) => v)) break;
    }
    await frame(); await frame(); await frame();
    return canvas.toDataURL('image/webp', 0.86);
  }, shot);
  writeFileSync(`public/dash/cars/${name}.webp`, Buffer.from(data.split(',')[1], 'base64'));
};
await shoot('taxi-yellow', { car: 'taxi', paint: 'yellow' });
for (const car of cars) {
  for (const paint of paints) await shoot(`${car}-${paint}`, { car, paint });
  for (const top of tops) await shoot(`${car}-top-${top}`, { car, top });
}
await browser.close();

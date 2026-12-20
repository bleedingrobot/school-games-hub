import '@rpgjs/ui-css/reset.css';
import '@rpgjs/ui-css/index.css';
import '@rpgjs/ui-css/theme-default.css';
import { provideClientGlobalConfig, provideClientModules, provideMmorpg, Presets, startGame } from '@rpgjs/client';
import { provideTiledMap } from '@rpgjs/tiledmap/client';

const sheet = (id: string) => ({ id, image: `spritesheets/${id}.png`, ...Presets.RMSpritesheet(3, 4) });

startGame({
  providers: [
    provideTiledMap({ basePath: 'map' }),
    provideClientGlobalConfig(),
    provideClientModules([
      { spritesheets: ['hero-blue', 'hero-teal', 'hero-green', 'guide', 'stone', 'stone-lit', 'gate-shut', 'gate-open'].map(sheet) },
    ]),
    provideMmorpg({ connectionIdScope: 'session', connectionAcceptanceTimeoutMs: 30_000, socketOptions: { connectionTimeout: 30_000 } }),
  ],
});

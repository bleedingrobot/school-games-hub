import { createServer, provideServerModules } from '@rpgjs/server';
import { provideTiledMap } from '@rpgjs/tiledmap/server';
import { player, plazaMap } from './plaza';

export default createServer({
  providers: [
    ...provideTiledMap({ basePath: '/map', streaming: { chunkSize: 16, loadRadius: 2, retainRadius: 3 } }),
    provideServerModules([{ player, maps: [plazaMap] }]),
  ],
});

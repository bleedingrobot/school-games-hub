import { defineConfig, loadEnv } from 'vite';
import { rpgjs, tiledMapFolderPlugin } from '@rpgjs/vite';
import serverModule from './src/server';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const token = env.RPGJS_MAP_UPDATE_TOKEN || 'local-development-secret';
  return {
    optimizeDeps: { include: ['pixi.js > @xmldom/xmldom'] },
    plugins: [
      tiledMapFolderPlugin({
        sourceFolder: './src/tiled',
        publicPath: '/map',
        buildOutputPath: 'map',
        // The Worker compiles TMX/TSX privately; browsers only get images and the nearby chunks the room sends.
        allowedExtensions: ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg'],
      }),
      ...rpgjs({
        server: serverModule,
        devServer: { target: 'http://127.0.0.1:8787', mapIds: ['plaza'], mapUpdateToken: token, tiledBasePaths: ['src/tiled'] },
        entryPoints: { mmorpg: { client: './src/client.ts', server: './src/server.ts' } },
      }),
    ],
  };
});

// Thrill Park: packs the 1x sprites (half.mjs) into atlas pages with OpenCoaster's own packer. Copied into the OpenCoaster
// folder's tools/art/ by build.sh and run there: npx tsx tools/art/pack1x.ts <1x sprites folder>
import { resolve } from 'node:path';
import { packSprites } from './pack';
import { bakeRideThumbnails } from './ride-thumbs';

const dir = resolve(process.argv[2] ?? 'sprites1x');
const manifest = await packSprites(dir, dir);
await bakeRideThumbnails(dir, manifest);
console.log(`packed ${manifest.pages.length} pages`);
